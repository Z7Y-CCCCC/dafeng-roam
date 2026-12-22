import {centralSouthZone} from './centralSouthPlan.js';
// Public right of way only. The boulevard profile is referenced to Xingfu
// West and East. This is not a survey of individual planting beds or trees.
import {PI,TAU,clamp,seeded} from './layout.js';
import {T,canvas,mats,material,grain,quad,face,plane,shade,beam,box,oval} from './gfx.js';
import {bin,onRoad,acrossApproach,siteAt,wet,d2,sites,landAt} from './town.js';
import {pavementHeight} from './kerbs.js';
import {planar} from './streetLife.js';
import {lanePosition,vergeAt} from './roadProfiles.js';
import {overCanal} from './defengGrade.js';

const colours=['#d1d4b0','#e4e5cc','#bcc9ac','#d6deb7','#d5d2af','#e0deba'];
const boulevard=e=>['avenue','belt','lake','works'].includes(e.profile.plant)&&e.L>=39;
const entrance=(x,z)=>x>-36&&x<36&&z>-10&&z<55;
const schoolEdge=(e,x,z)=>e.k===0&&z>13.65&&z<20.9&&x>-358&&x<119&&Math.abs(x)>35;
import {nanxiangSouthZone} from './nanxiangSouthPlan.js';
import {northLinksZone} from './northLinksPlan.js';
import {chZone} from './channelPlan.js';
import {yongweiZone} from './yongweiPlan.js';
import {centralLinksZone} from './centralLinksPlan.js';
import {nanxiangNorthZone} from './nanxiangNorthPlan.js';
import {nanxiangBendZone} from './nanxiangBendPlan.js';
import {northZone} from './northJunctionPlan.js';
import {westBranchZone} from './westBranchPlan.js';
import {trafficAlleyZone} from './trafficAlleyPlan.js';
import {cxZone} from './changxinShadesPlan.js';
function publicStrip(e,x,z,pad=1.6){
 if(cxZone(x,z))return false;
 if(trafficAlleyZone(x,z)||westBranchZone(x,z)||northZone(x,z)||nanxiangBendZone(x,z)||nanxiangSouthZone(x,z)||nanxiangNorthZone(x,z)||northLinksZone(x,z)||chZone(x,z)||yongweiZone(x,z)||centralLinksZone(x,z)||centralSouthZone(x,z))return false;
 // 2016 Renmin retail frontages have intermittent street trees, bike bays
 // and open paved approaches rather than a continuous planted strip.
 if(x>2649&&x<2663&&z>=542&&z<=603||x>2623&&x<2637&&z>320&&z<463||x>2622&&x<2635&&z>490&&z<641)return false;
 if(x>2649&&x<2662&&z>=633&&z<=660)return false;
 if(x>2606&&x<2715&&z>812&&z<930||x>2647&&x<2658&&z>=928&&z<965)return false;
 if(entrance(x,z)||acrossApproach(x,z,Math.max(.69,pad)))return false;
 if(schoolEdge(e,x,z))return true;
 return !siteAt(x,z,pad)
}
export function vergePaint(){
 const r=seeded(740238);
 // Rubber tracks, longitudinal grit, the low edge shadow on either side
 // of a wheel path. This is intentionally not a bright stripe.
 material('wheelTrack',canvas(512,256,(g,w,h)=>{
  const q=g.createLinearGradient(0,0,0,h);
  for(const [t,a]of [[0,0],[.14,.016],[.31,.052],[.5,.105],[.7,.068],[.84,.022],[1,0]])q.addColorStop(t,'rgba(18,20,22,'+a+')');
  g.fillStyle=q;g.fillRect(0,0,w,h);
  for(let i=0;i<310;i++){
   let y=(r()+r())*.5*h;
   g.fillStyle=r()>.59?'rgba(32,34,36,.048)':'rgba(176,180,184,.014)';
   g.fillRect(r()*w,y,22+r()*143,.41+r()*1.62)
  }
 }),{flat:true,transparent:true,depthWrite:false,shadow:false,receive:false});
 material('finePatch',canvas(512,256,(g,w,h)=>{
  g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#797c7b';g.fillRect(3,2,w-8,h-6);
  for(let j=0;j<1900;j++){g.fillStyle=r()>.5?'#1a171414':'#c1c2c211';g.fillRect(r()*w,r()*h,r()*12+2,r()*6+1)}
  for(let x=0;x<w;x+=1+r()*6)for(const z of [0,h-4]){
   g.fillStyle='#313234b0';g.fillRect(x,z-r()*4,3+r()*8,1+r()*3)
  }
  grain(g,w,h,31,r)
 }),{transparent:true,opacity:.277,depthWrite:false,shadow:false});
 material('stipple',canvas(512,256,(g,w,h)=>{
  const a=g.createRadialGradient(256,128,4,256,128,254);
  a.addColorStop(0,'#27221b68');a.addColorStop(.63,'#24221e3d');a.addColorStop(1,'#32322d00');
  g.scale(1,.5);g.fillStyle=a;g.fillRect(0,0,w,512)
 }),{flat:true,transparent:true,depthWrite:false,shadow:false,wrap:false});
}
// No extra fences, garden props or new streets. A denser row in the public
// setback, with deliberate gaps at bus bays, school gates, ramps and crossings.
export function plantVerge(e,entry,register){
 if(!boulevard(e))return;
 const r=seeded(82153+e.index*11373);
 for(const side of [-1,1]){
  const west=e.k===0&&e.x<1220;
  for(let d=18+r()*6;d<e.L-16;d+=west?8.9+r()*3.4:11.9+r()*3.6){
   if(e.aprons.some(([t,w])=>Math.abs(d-t)<w+4.2))continue;
   const section=vergeAt(e,d,side);
   if(!section.beds&&e.profile.plant!=='belt'||section.waterside||overCanal(e,d,8))continue;
   const distance=west&&side<0&&e.index===12?2.81:2.78+r()*.47;
   const {x,z}=e.point(d,side*(e.w*.5+distance)),cell=bin(x,z);
   if(!publicStrip(e,x,z,1.14)||onRoad(x,z,1.79)||wet(x,z,1.08))continue;
   if(cell.trees.some(t=>(t.x-x)**2+(t.z-z)**2<(t.reserve?5.98:4.84)**2))continue;
   if(cell.buildings.some(b=>Math.abs(b.x-x)<b.w*.5+1.81&&Math.abs(b.z-z)<b.d*.5+1.81))continue;
   let h=(west?7.99:6.67)+r()*3.84;
   const o={x,z,h,u:h*(.341+r()*.097),a:r()*PI,color:colours[~~(r()*colours.length)],r:.178,park:false,verge:true};
   entry(x,z).trees.push(o);register('trees',o,x,z,1.5,1.5)
  }
  // Where a long gap remains between the mapped roof line and the street,
  // carry the second, taller row behind the public path. Leave frontages open.
  if(!west&&![1,2,3].includes(e.k)&&!['lake','belt'].includes(e.profile.plant))continue;
  for(let t=15+r()*4;t<e.L-17;t+=5.8+r()*6){
   if(e.aprons.some(([a,w])=>Math.abs(t-a)<w+5.8)||!west&&!vergeAt(e,t,side).second)continue;
   const gap=7.84+r()*3.35,p=e.point(t,side*(e.w*.5+gap)),{x,z}=p,cell=bin(x,z);
   if(!publicStrip(e,x,z,3.23)||onRoad(x,z,5.2)||wet(x,z,2.6))continue;
   if(cell.buildings.some(b=>Math.abs(b.x-x)<b.w/2+8&&Math.abs(b.z-z)<b.d/2+8))continue;
   if(cell.trees.some(b=>Math.hypot(b.x-x,b.z-z)<4.28))continue;
   // Low, permeable green verge, not an invented park inside an estate.
   const h=(west?7.9:6.37)+r()*5.47;
   const o={x,z,h,u:h*(.327+r()*.124),a:r()*PI,color:colours[~~(r()*colours.length)],r:.146,park:true,verge:true};
   entry(x,z).trees.push(o);register('trees',o,x,z,1.5,1.5)
  }
 }
}
export function pavementWear({start,end,e}){
 if(e.w<9)return;
 const a=Math.max(start,e.a.links.length>2?e.a.w*.52+4:0),b=Math.min(end,e.L-(e.b.links.length>2?e.b.w*.52+4:0));
 if(a>=b)return;
 const lanes=e.profile.lanes;
 for(let s of [-1,1])for(let n=0;n<lanes;n++){
  const mid=s*lanePosition(e,n);
  for(let side of [-1,1]){
   let p=e.point((a+b)*.5,mid+side*.78);
   plane(p.x,.0411,p.z,b-a,.754,'#fff','wheelTrack',0,e.angle)
  }
 }
 const r=seeded(4411+e.index*173+Math.floor(start)*31);
 for(let t=a+12+r()*16;t<b-3;t+=16+r()*34){
  if(e.aprons.some(([d,w])=>Math.abs(t-d)<w+4))continue;
  let v=r()>.5?1:-1,p=e.point(t,v*(.12+r()*.253)*e.w);
  plane(p.x,.0417,p.z,1.34+r()*4.9,.54+r()*1.39,r()>.86?'#989a96':'#484b4e','finePatch',0,e.angle+(r()-.5)*.082)
 }
 if(e.profile.softShoulder||e.profile.surface==='earth')return;
 // Batched roadside storm-drain grates (staggered cleanly between kerb grates)
 // and occasional cast-iron circular manhole covers along carriageway lanes.
 for(const s of [-1,1]){
  const spans=e.paving?.[s<0?0:1];
  if(!spans?.length)continue;
  for(let n=Math.ceil((a-21.45)/28.7);n*28.7+21.45<b;n++){
   const v=n*28.7+21.45;
   if(v<start||v>=end||overCanal(e,v,2)||e.crossings.some(f=>Math.abs(f-v)<4.5))continue;
   if(e.flares?.some(f=>f.side===s&&v>=f.l-1&&v<=f.h+1))continue;
   let raised=false;
   for(const sp of spans)if(v>=sp.a&&v<=sp.b){
    const k=sp.b>sp.a?clamp((v-sp.a)/(sp.b-sp.a),0,1):0;
    raised=sp.A+(sp.B-sp.A)*k>=.85;break
   }
   if(!raised)continue;
   const p=e.point(v,s*(e.w*.5-.21));
   plane(p.x,.052,p.z,.74,.34,'#c0c4bf','ironGrille',0,e.angle)
  }
 }
 const mStep=38.5;
 for(let n=Math.ceil((a-5)/mStep);n*mStep<b+5;n++){
  const hr=seeded(9187+e.index*521+n*97);
  if(hr()<.35)continue;
  const v=n*mStep+(hr()-.5)*9.5;
  if(v<a||v>=b||v<start||v>=end)continue;
  if(overCanal(e,v,3)||e.crossings.some(f=>Math.abs(f-v)<5.5)||e.aprons.some(([d,w])=>Math.abs(v-d)<w+3.5))continue;
  const ms=hr()>.5?1:-1,ml=Math.floor(hr()*lanes);
  const lat=ms*(lanePosition(e,ml)+(hr()-.5)*.65);
  if(Math.abs(lat)<Math.max(.7,e.profile.lane0+.45)||Math.abs(lat)>e.profile.lane1-.48)continue;
  const q=e.point(v,lat),rot=e.angle+hr()*TAU;
  plane(q.x,.0485,q.z,1.12,1.12,'#fff','stipple',0,rot);
  plane(q.x,.0515,q.z,.74,.74,hr()>.5?'#c2c4c0':'#b4b7b3','serviceLid',0,rot)
 }
}
// A clipped wintergreen mass with separate interior, crown and loose tips.
// No trees or shrubs are planted by this code inside a landmark's grounds.
// Fixed-world geometry keeps the silhouette still when a driver turns.
function topiary(P,u,R,H,tint,r){
 const angle=r()*TAU,base=P(u,.09,0),N=7;
 const rings=[],colours=[.51,.82,.999,1.16],lift=[.072,.395,.814,1.008];
 const profile=[.61,1.032,.81,.273],norm=[-.49,.063,.67,.98];
 const phase=r(),perimeter=TAU*R/1.64;
 for(let k=0;k<4;k++){
  const next=[];
  for(let i=0;i<N;i++){
   const a=angle+TAU*i/N,cs=Math.cos(a),sn=Math.sin(a),rad=R*profile[k]*(.92+.15*r());
   const ny=norm[k],nxz=Math.sqrt(1-ny*ny);
   next.push({p:[base[0]+cs*rad,base[1]+H*(lift[k]+(r()-.5)*.053),base[2]+sn*rad],
    n:[cs*nxz,ny,sn*nxz],t:shade(tint,colours[k]*(.92+.147*r()))})
  }
  rings.push(next)
 }
 const tip=[base[0],base[1]+H*1.057,base[2]];
 for(let j=0;j<N;j++){
  const a=(j+1)%N,x=phase+perimeter*j/N,X=phase+perimeter*(j+1)/N;
  for(let k=0;k<3;k++){
   const q=[rings[k][j],rings[k+1][j],rings[k+1][a],rings[k][a]],v=lift[k]*H,V=lift[k+1]*H;
   quad(q.map(p=>p.p),q.map(p=>p.t),'hedge',[x,v,x,V,X,V,X,v],q.map(p=>p.n))
  }
  const A=rings[3][j],B=rings[3][a];
  quad([A.p,tip,B.p],[A.t,shade(tint,1.17),B.t],'hedge',[x,H,(x+X)*.5,H+.209,X,H],[A.n,[0,1,0],B.n])
 }
 for(let i=0;i<4;i++){
  const a=angle+i*1.576,off=R*(.51+r()*.15);
  face(base[0]+Math.cos(a)*off,base[1]+H*(.63+r()*.158),base[2]+Math.sin(a)*off,
    R*(1.13+r()*.494),H*.761,shade(tint,1.43),'planeTree',-a+1.49)
 }
 plane(base[0],base[1]-.033,base[2],R*3.23,R*3.31,'#fff','lowAO')
}
function bed(e,s,start,end,r){
 const length=end-start,mid=(start+end)*.5;
 const width=.82+r()*.26,shift=.297+width*.5;
 const point=e.point(mid,s*(e.w*.5+shift)),x=point.x,z=point.z;
 const y=pavementHeight(x,z);
 if(y<.126)return;
 const f=-e.angle+(s===1?0:PI),{P,B,L,F}=planar(x,z,f,y);
 const H=.291+r()*.205,col=colours[~~(r()*colours.length)];
 const nursery=e.profile.balls&&length>3.25;
 // Two chamfered shoulders enclose a dark soil bed, rather than a green cube.
 B(0,.016,0,length,.064,width,'#766f58','fine');
 for(let q of [-1,1]){
  B(0,.051,q*(width*.5-.033),length,.115,.066,'#a5a297','fine');
  B(q*(length*.5-.034),.046,0,.069,.10,width,'#bcb5a5','fine')
 }
 const count=Math.max(2,Math.floor(length/.92));
 for(let n=0;n<count;n++){
  let d=length/count,u=-length*.5+d*(n+.5),high=H*(.74+r()*.51),h=high+.076;
  const a=P(u,h*.64,(r()-.5)*.247);
  for(let k=0;k<2;k++){
   const X=a[0]+(r()-.5)*.35,Z=a[2]+(r()-.5)*.38;
   const rot=f+(k===0?.169:1.48)+(r()-.5)*.48;
   face(X,a[1],Z,k===0?d*1.86:width*1.29,h*1.55,shade(col,.86+r()*.39),'planeTree',rot);
  }
  const t=P(u,h*.28,0);
  plane(t[0],y+.058,t[2],d*1.86,width*1.39,'#fff','lowAO',0,e.angle)
 }
 if(nursery){
  // Dense isolated clips on the factory reach; wider intervals interleaved
  // with the lower hedge along the residential boulevards.
  const close=e.source===70||e.source===151||e.source===171;
  const count=Math.max(1,Math.round(length/(close?2.53:5.82)));
  for(let j=0;j<count;j++){
   const u=length*((j+.5)/count-.5)+(r()-.5)*.261,R=Math.min(width*.63,.457+r()*.21);
   const tint=e.source===171&&r()>.67?'#be8173':r()>.55?'#bfcc96':'#b6be86';
   topiary(P,u,R,(.79+r()*.362)*(close?1.052:.898),tint,r)
  }
 }
}
// Station approaches, car and scooter bays remain completely open.
export function vergeBeds({start,end,e}){
 if(!boulevard(e)&&!(e.profile.balls&&e.profile.plant==='row'&&e.L>=39))return;
 if(e.profile.sidewalk<2.04)return;
 for(const s of [-1,1]){
  const r=seeded(147154+e.index*327+s*755+Math.floor(start)*67);
  for(let t=Math.max(start+.6,e.a.w*.57+7.2);t<Math.min(end,e.L-e.b.w*.57-7.2)-3;t+=.75+r()*3.09){
   const check=u=>{
    if(overCanal(e,u,10)||e.aprons.some(([v,w])=>Math.abs(v-u)<w+2.87))return false;
    const edge=vergeAt(e,u,s);
    if(!edge.beds||edge.field||edge.waterside)return false;
    const p=e.point(u,s*(e.w*.5+.764)),{x,z}=p;
    if(!publicStrip(e,x,z,.48)||pavementHeight(x,z)<.155||wet(x,z,.527))return false;
    if(e.profile.balls&&bin(x,z).buildings.some(b=>Math.abs(b.x-x)<b.w*.5+3.7&&Math.abs(b.z-z)<b.d*.5+3.7))return false;
    for(const o of bin(x,z).trees){
     if(o.r<.15&&!o.reserve)continue;
     if((o.x-x)**2+(o.z-z)**2<(o.reserve?3.28:o.r+.79)**2)return false
    }
    return true
   };
   if(!check(t))continue;
   let v=t,l=5.9+r()*13.32;
   while(v+.661<Math.min(end,e.L-e.b.w*.57-7.2)&&v<t+l&&check(v+.66))v+=.66;
   if(v-t>2.44)bed(e,s,t,v,r);t=v
  }
 }
}

