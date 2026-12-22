import {terrainY} from './terrain.js';
// Single simulation, two camera rigs. A short swept boom folds in before
// walls, door lintels or a low ceiling, without moving the player's feet.
import {T,cam,sim} from './gfx.js';
import {clamp,groundHeight} from './layout.js';
import {wallBoom} from './climb.js';
import {createActor,hideActor,poseActor} from './character.js';
import {sites,siteAt} from './town.js';
const $=id=>document.getElementById(id);
const view={third:false,chase:false,distance:0,target:0,reason:'',weight:0,body:false,mode:-1};
let hit,notice,dirty,schoolOrbit,stamp='',photoCam=null;
const bend=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function setPhotoCamera(fn){
 photoCam=typeof fn==='function'?fn:null;
 dirty?.()
}
export const photoCameraActive=()=>!!photoCam;
export function initViewRig(opts){
 hit=opts.collides;notice=opts.toast;dirty=opts.dirty;schoolOrbit=opts.schoolOrbit;
 createActor();$('viewBtn').onclick=()=>toggleView();
 $('firstMode').onclick=()=>toggleView(false);$('thirdMode').onclick=()=>toggleView(true);
 updateLabel()
}
function updateLabel(){
 const name=view.third?'第三人称':'第一人称',btn=$('viewBtn');
 const key=[name,view.reason,view.chase].join('/');if(key===stamp)return;stamp=key;
 $('hud').classList.toggle('inChase',view.chase);
 btn.setAttribute('aria-pressed',String(view.third));
 btn.setAttribute('aria-label','切换到'+(view.third?'第一人称':'第三人称'));
 btn.title=name+(view.reason?' · '+view.reason:'')+'，按 I 切换';
 btn.querySelector('span').textContent=view.reason?'近景':view.third?'第三视角':'第一视角';
 btn.querySelector('use').setAttribute('href',view.third?'#i-follow':'#i-eye');
 $('firstMode').setAttribute('aria-pressed',String(!view.third));
 $('thirdMode').setAttribute('aria-pressed',String(view.third))
}
export function toggleView(target=!view.third,quiet=false){
 view.third=!!target;
 view.distance=0;view.reason='';view.mode=-1;
 updateLabel();dirty();
 if(!quiet&&!$('helpPanel').open)notice(view.third?'第三人称 · 狭窄处自动贴近':'第一人称 · 低头看脚下',1450);
 return view.third
}
export function cameraState(){
 return {preferred:view.third?'third':'first',active:view.chase?'third':'first',
  distance:+view.distance.toFixed(2),body:view.body,close:view.reason||null}
}
export const chaseActive=()=>view.chase;
export const wantsChase=()=>view.third;
function blocked(x,y,z,p,mode,r){
 y+=terrainY(p.x,p.z)-terrainY(x,z);
 const floor=groundHeight(x,z,p.h);
 if(mode===5)return y<floor+.29;
 if(y<floor+.29||Math.abs(floor-p.h)>.94&&p.h>.6&&!p.air)return true;
 // During a mantle it is the elevated camera, not a second full-height
 // pedestrian, that crosses the rail. A solid wall still stops the boom.
 if(!mode&&hit(x,z,Math.max(floor,y-((p.climbing||p.lastWall) ? .188 : 1.42)),r))return true;
 // Temporary low roadside fences don't obstruct an elevated car camera.
 if(mode&&hit(x,z,Math.max(.05,y-.61),r)){
  if(siteAt(x,z))return true;
  return hit(x,z,Math.max(.03,y-.63),.02)&&hit(x+r*.98,z,Math.max(.03,y-.63),.02)&&hit(x-r*.98,z,Math.max(.03,y-.63),.02)&&hit(x,z+r*.98,Math.max(.03,y-.63),.02)&&hit(x,z-r*.98,Math.max(.03,y-.63),.02)
 }
 return false
}
export function cameraRig(p,q,seat,dt,reduced,visible){
 if(photoCam){
  view.chase=false;view.distance=0;view.reason='';view.body=false;
  photoCam(cam,p,q,dt);
  return
 }
 const mode=q.mode,prev=view.distance,old=view.chase;
 const indoors=!mode&&(p.h< -1.35);
 const normal=!!(p.walking&&!p.air),w=normal?(p.walkBlend??1):0;
 view.weight=dt?view.weight+(w-view.weight)*(1-Math.exp(-dt*(w?12:15))):w;
 if(Math.abs(view.weight-w)<.005)view.weight=w;
 view.chase=false;view.distance=0;view.reason='';
 if(view.third&&seat)view.reason='座位视角';
 else if(view.third){
  const scenic=mode===3&&!!q.scenic?.boarded,moto=mode===4,jet=mode===5;
  const jpBoost=jet?(q.jetpack?.boostBlend||0):0;
  const wide=jet?4.9+jpBoost*1.1:scenic?5.2:mode===3?12.24:mode===2?7.25:moto?4.85:mode===1?4.22:indoors?2.31:3.64;
  const clearance=mode?Infinity:schoolOrbit(p);
  const t=mode?0:p.tight||0;
  // Ease into a fixed close view before a switchback. Looking back at the
  // other flight must never repeatedly retract and extend the camera.
  const goal=mode?wide:Math.min(wide*(1-t),Math.max(0,clearance-.29)*bend((clearance-.61)/.93));
  const min=jet?1.8:scenic?2.2:mode===3?5.77:mode===2?3.03:moto?2.0:mode===1?1.69:1.19;
  const focus=jet?1.35:scenic?1.42:mode===3?2.06:mode===2?1.24:moto?1.15:mode===1?1.17:1.236;
  const baseline=jet?clamp(p.pitch*.92-.14,-1.15,.65):clamp(p.pitch*(mode?.76:.83)-(scenic?.175:mode===3?.248:mode===2?.223:moto?.155:mode===1?.137:.222),indoors?-.493:-1.03,.255);
  const wall=mode?null:wallBoom(p,baseline,p.eye-1.72+focus);
  const pitch=wall?.pitch??baseline;
  // Sweep along the actual damped boom. The body begins the bend just
  // before the chase camera, while the player's manual look remains instant.
  const yaw=mode===2&&!reduced?p.yaw-q.car.chase*Math.cos(q.look):p.yaw;
  const c=Math.cos(pitch),s=Math.sin(pitch),dx=-Math.sin(yaw)*c,dz=Math.cos(yaw)*c;
  const targetY=mode?p.h+focus:(wall?.y??p.eye-1.72+focus),ceil=indoors?p.h+(p.h< -1.35?3.07:2.29):p.h+18;
  const radius=mode>.5?.19:.171;
  let allowed=goal;
  for(let d=.12;d<=goal+.14;d+=mode>.5?.216:.108){
   const dist=Math.min(d,goal),Y=targetY-s*dist;
   if(Y>ceil||blocked(p.x+dx*dist,Y,p.z+dz*dist,p,mode,radius)){
    allowed=Math.max(0,dist-.206);break
   }
  }
  if(!mode){
   // Short distances blend continuously to eye height and pitch. Only
   // body visibility switches; the optical centre never jumps to the feet.
   const limit=allowed*bend((allowed-.44)/.62);
   const d=dt&&view.mode===mode&&limit>prev?prev+(limit-prev)*(1-Math.exp(-dt*5.8)):limit;
   const blend=bend(d/1.67);
   view.distance=d;view.chase=d>(old?.78:.922);
   if(!view.chase)view.reason=t>.5?'楼梯近景':'空间不足，暂用第一视角';
   const angle=p.pitch+(pitch-p.pitch)*blend;
   const reach=Math.cos(angle)*d;
   cam.position.set(p.x-Math.sin(p.yaw)*reach,p.eye+(targetY-p.eye)*blend-Math.sin(angle)*d,p.z+Math.cos(p.yaw)*reach);
   cam.rotation.set(angle,-p.yaw,0,'YXZ')
  }else if(allowed>min+(old||!dt?0:.19)){
   const damp=dt&&!reduced&&view.mode===mode&&prev>0?1-Math.exp(-dt*6.5):1;
   const blockedNow=allowed<goal-.05;
   const d=prev>0&&(allowed>prev||(jet&&!blockedNow))?prev+(allowed-prev)*damp:allowed;
   view.chase=true;view.distance=d;
   cam.position.set(p.x+dx*d,targetY-s*d,p.z+dz*d);
   cam.rotation.set(pitch,-yaw,0,'YXZ')
  }else view.reason='空间不足，暂用第一视角'
 }
 view.mode=mode;
 if(view.chase!==old||Math.abs(view.distance-prev)>.002||Math.abs(view.weight-w)>.01)dirty();
 view.body=(mode<2||mode===4||mode===5)&&!seat&&(view.chase||mode<2&&visible&&view.distance<.24);
 updateLabel()
}
export function hideTraveller(){hideActor()}
export function travellerFrame(p,q,t,reduced){
 if(photoCam)return;
 poseActor(p,q,view.chase,view.body,t,view.weight,reduced)
}
