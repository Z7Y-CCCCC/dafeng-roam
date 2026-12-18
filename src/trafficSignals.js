// A cabinet, its painted approach and traffic logic all share one plan.
// Phase durations are gameplay timings, not measured signals in Dafeng.
import {bxT} from './beixingPlan.js';
import {xfZebra,xfLight} from './xfApproachPlan.js';
import {cxPole} from './changxinShadesPlan.js';
import {onDeck} from './defengGrade.js';
import {onRoad,siteAt} from './town.js';
const hardware=new WeakMap(),routeCache=new WeakMap();
export const phaseDuration=17,amberAt=14.6;
export function lightAt(t,axis,node,left=false){
 if(node===32&&axis===1)return xfLight(t,left);
 const elapsed=((t%34)+34)%34;
 return Math.floor(elapsed/phaseDuration)!==axis?'red':elapsed%phaseDuration<amberAt?'green':'amber'
}
// The narrow side entrances along the old tiled shops are not seven
// consecutive signalised intersections. Neither are merge tapers.
export function unmarkedMouth(v){
 if(xfZebra(v))return true;
 if(v.merge||v.frontage||v.serviceAccess)return true;
 if(v.links.length!==3||bxT(v)||v.i===458)return false;
 if(v.i>=168&&v.i<=176&&v.links.some(({e})=>e.k===10))return true;
 const lane=v.links.find(({e})=>e.w<8.75&&(!e.id||e.profile.type==='lane'));
 if(!lane)return false;
 const pair=v.links.filter(l=>l!==lane);
 return pair[0].e.k===pair[1].e.k&&pair.every(({e})=>e.w>=13)
}
// A plain two-valent tile boundary is not the end of an approach.
// Restrict the exception to reviewed crossings; never add a lamp at an
// unconfirmed mouth just because two short pieces happen to be collinear.
// shortArms/{a318,a385,a405,a427,a512,a522,a576,a1187} and
// flowerLinks/bxR1,bxR2 all show the line on this side of the split.
const continuousArms=new Set([215,318,350,385,405,427,512,522,576,1187]);
export function approachSpan(e,v){
 if(e.axis)return e.axis.L;
 if(!continuousArms.has(e.index)||e.L<v.w*.52+10.4)return e.L;
 const next=e.a===v?e.b:e.a;
 if(next.links.length!==2||next.merge||next.frontage||next.serviceAccess)return e.L;
 const forward=next.links.find(l=>l.e!==e);
 if(!forward||forward.e.w!==e.w||forward.e.k!==e.k||forward.e.oneWay)return e.L;
 const sx=(next.x-v.x)/e.L,sz=(next.z-v.z)/e.L;
 const c=((forward.to.x-next.x)*sx+(forward.to.z-next.z)*sz)/forward.e.L;
 // The eastern arm of Yimin West bends by seven degrees at the seam.
 return c>(e.index===215?.99:.995)?e.L+forward.e.L:e.L
}
export function junctionFurniture(v){
 if(hardware.has(v))return hardware.get(v);
 const {x,z,w,links}=v,items=[];
 hardware.set(v,items);
 // Single zebra, not a signal: compare the opposite views in shortArms.
 if(v.i===3||v.i===22||v.i===30||bxT(v)||onDeck(x,z)||v.rightOnly!=null||unmarkedMouth(v)||links.length<3||w<11||
  links.every(({e})=>e.profile.softShoulder)||links.some(({e})=>e.k===70))return items;
 for(const {e,to}of links){
  if((e.axis?.L??e.L)<w*.77+9)continue;
  const sg=to===e.a?-1:1,u=e.u*sg,d=e.v*sg;
  const [right,forward]=cxPole(e,v)||[e.w/2+1.5,w*.5+2.39];
  const X=x+u*forward-d*right,Z=z+d*forward+u*right;
  if(onRoad(X,Z,-.45)||siteAt(X,Z,0))continue;
  const portal=x>2638&&x<2643&&Math.abs(z-904)<1.1&&d<-.8;
  items.push({e,u,d,X,Z,right,a:Math.atan2(-u,-d),nt:Math.abs(u)>.72?1:0,portal,lamp:portal||(w>=16||v.i===213)&&e.w>=10})
 }
 return items
}
// A head mounted on the far arm faces the incoming driver. A lamp around
// the corner is NOT, on its own, a reason to stop on an unmarked street.
export function gateFor(e,v){
 if(e.walkStreet)return null;
 if(e.westSignal&&v===e.a)return {node:v.i,axis:e.westSignal.axis,bar:e.westSignal.bar,road:e.index,pole:e.index};
 if(e.oneWay||e.w<10||e.profile.softShoulder||approachSpan(e,v)<v.w+22.33||e.profile.type==='lane')return null;
 const sg=e.b===v?1:-1,dx=e.u*sg,dz=e.v*sg;
 const far=junctionFurniture(v).find(f=>f.lamp&&f.u*dx+f.d*dz>.825);
 if(!far)return null;
 let bar=v.w*.52+7.34;
 if(e.profile.renmin){
  const az=[61.03,455.37,490.64].filter(z=>(v.z-z)*dz>0&&Math.abs(v.z-z)<26).sort((a,b)=>Math.abs(a-v.z)-Math.abs(b-v.z))[0];
  if(az==null)return null;
  bar=Math.abs((v.z-az)/dz)
 }
 return {node:v.i,axis:far.nt,bar,road:e.index,pole:far.e.index}
}
export function routeSignals(nav,driver){
 if(routeCache.has(nav))return routeCache.get(nav);
 const list=[],segs=nav.segments;
 for(let i=0;i<segs.length-1;i++){
  const s=segs[i],e=s.road,v=s.u*e.u+s.v*e.v>0?e.b:e.a;
  if(Math.hypot(s.b.x-v.x,s.b.z-v.z)>.15)continue;
  const gate=gateFor(e,v);if(!gate)continue;
  // A few stop lines lie just before a graph split on the same road.
  // A start that is already beyond the line is not moved backwards.
  let approach=s.L;
  if(e.axis)for(let j=i-1;j>=0&&approach<gate.bar;j--){
   if(segs[j].road.axis!==e.axis)break;
   approach+=segs[j].L
  }
  if(approach<gate.bar-.015)continue;
  const mark=driver.metres(s.end-gate.bar);
  const next=segs[i+1];
  if(gate.node===32&&gate.axis===1)gate.left=s.u*next.v-s.v*next.u<-.5;
  if(mark>=.1)list.push({...gate,mark,seq:i})
 }
 routeCache.set(nav,list);return list
}
export function clearSignal(q){
 q.signalStop=null;q.signalPermit=null;q.signalSeen=null;q.signalRelease=0;
 q.autoBrake=false;q.signalInfo=null;q.signalIndex=0;q.signalNav=null
}
export const frontMargin=mode=>mode===3?5.91:mode===2?2.88:1.27;
export function signalConstraint(q,nav,driver,m,t){
 const gates=routeSignals(nav,driver),mode=q.mode,v=Math.max(0,q.speed),bus=mode===3,bike=mode===1;
 const margin=frontMargin(mode),decel=bus?2.25:bike?2.24:3.36;
 if(q.signalNav!==nav){clearSignal(q);q.signalNav=nav}
 q.autoBrake=false;q.signalInfo=null;
 while(q.signalIndex<gates.length&&gates[q.signalIndex].mark<m-.025)q.signalIndex++;
 const g=gates[q.signalIndex];if(!g)return null;
 const gap=g.mark-m-margin;
 if(gap>Math.max(150,v*v/(2*decel)+10))return null;
 const light=lightAt(t,g.axis,g.node,g.left);
 if(q.signalSeen!==g){
  q.signalSeen=g;q.signalPermit=null;q.signalStop=null;q.signalRelease=0;
  // A route starting beyond the stop bar cannot teleport backwards.
  if(gap<-.05)q.signalPermit=g
 }
 if(light==='green'){
  if(q.signalStop===g&&v<.16&&!q.signalRelease)q.signalRelease=t+(bus?.53:bike?.29:.38);
  if(!q.signalRelease||t>=q.signalRelease){q.signalStop=null;q.signalRelease=0}
 }else if(q.signalStop!==g&&q.signalPermit!==g){
  // Make a single, stable decision at amber. If stopping would require
  // a hard jab and we can clear the line, continue instead of pitching.
  const comfortable=v*v/(2*decel)+v*.126+.08;
  if((light==='amber'&&gap<comfortable&&v>.3&&gap+margin<v*2.55)||gap<-.03)
   q.signalPermit=g;
  else q.signalStop=g
 }
 const hold=q.signalStop===g,remaining=Math.max(gap,0);
 const target=hold?Math.min(Math.sqrt(2*decel*remaining),remaining*2.86+.085):Infinity;
 const braking=hold&&(target<=v+.035||remaining<.3);
 const waiting=hold&&gap<=.135&&v<.23;
 q.autoBrake=braking;
 q.signalInfo={node:g.node,road:g.road,pole:g.pole,axis:g.axis,phase:light,gap:+gap.toFixed(3),waiting,braking,committed:q.signalPermit===g};
 if(!hold)return null;
 return {target,remaining,waiting}
}
