import {parked,pose,nearSeat,exitPlace,curbFor,parkedInfo,clearParking} from './parking.js';
import {driverPath,roadPace,bendPace} from './drivePath.js';
import {signalConstraint,clearSignal} from './trafficSignals.js';
import {rejoinRoute,rejoinAt,directedProgress} from './rejoin.js';
import {PI,clamp,groundHeight} from './layout.js';
import {onDeck,bridgeLift} from './defengGrade.js';
import {nanxiangSouthDrive} from './nanxiangSouthPlan.js';
import {departmentsDrive} from './huanghaiDrive.js';
import {chWalk} from './channelPlan.js';
import {freshSport,sportStep,sportState,triggerNitro,triggerMiniBoost,toggleWheelie} from './rideSport.js';
import {initSpeedHud,updateSpeedHud,hideSpeedHud} from './qqSpeedHud.js';
// These driveways have real asphalt and dropped kerbs, but they do not
// connect two streets. Never feed them to auto-routing as a shortcut.
const tyreSurface=(x,z,pad)=>onRoad(x,z,pad,true)||nanxiangSouthDrive(x,z,pad)||departmentsDrive(x,z,pad)||chWalk(x,z,pad);
import {freshCar,resetCar,carStep,carFeedback,carState,stopAtKerb,setSignal,axleFront,axleRear,halfTrack} from './carDynamics.js';
import {sim} from './gfx.js';
import {freshCycle,seatCycle,stopCycle,cycleStep,pedalStep,cyclingState} from './cycling.js';
import {sites,places,departureAt,dist,norm,angle,driveRoute,closestRoad,routeSample,routeProgress,onRoad,pedestrianReserve,onFootbridge,siteAt,withinSchool,meters} from './town.js';
import {vehicleFrame,initVehicles,hideRigs} from './vehicles.js';
import {motorSound,chime,edgeSound,nitroCue,busArriveCue,busDepartCue} from './audio.js';
import {drawMini} from './cityMap.js';
import {alleyTrail} from './guide.js';
import {alleyRoute} from './walkPlan.js';
import {xfWalk,xfWalkZone} from './xfWalk.js';
import {busLines,busLineById,nextBusStop} from './busRoutes.js';
import {civicStops} from './civicStops.js';
import {busCabinToggle,busSeatCycle} from './bus.js';
import {nearestBusStopStatus,boardNearbyBus} from './busFleet.js';
import {createScenicRide,scenicBoard,scenicPause,scenicWindow,scenicDisembark,scenicStep,scenicState,isScenicSite,scenicPrompt} from './scenicTransit.js';
const $=s=>document.getElementById(s),modes=['步行','自行车','汽车','公交','摩托车'];
export const drive={parked,beacon:0,pickup:null,afterPark:null,busLine:null,busDwell:0,busNext:null,scenic:null,car:freshCar(),cycle:freshCycle(),sport:freshSport(),tyrePhase:0,wheelAngle:0,stopLights:false,mode:0,heading:0,look:0,speed:0,steer:0,trip:0,auto:false,nav:null,dest:null,progress:0,
 action:'',remaining:0,sign:'',next:'',lastCheck:-10,lastRoute:-10,brake:false,starting:false,arrival:0,
 busPause:false,window:0,approach:false,pan:null,busCabin:{x:0,z:0,y:0,seated:true,seatId:0,bob:0},busAnchor:null};
let hook,player,lastTick=-10,lastProjection=-10,lastMessage=-50,prevStatus='',prevMini=-5,lastSpeed=-99;
let lastScenicHint=-99,lastCardEvent=0,lastHudTime=0;
export function fireNitroAction(){
 const res=triggerNitro(drive);
 if(res){
  nitroCue(res==='cww'?'cww':'n2o');
  hook.dirty();return res
 }
 hook.toast('先漂移集气攒满 N2O 氮气卡',1050);return false
}
export function fireMiniAction(){
 const res=triggerMiniBoost(drive);
 if(res){
  nitroCue(res==='cww'?'cww':res==='double'?'double':'mini');
  hook.dirty();return res
 }
 return false
}
export function scenicHere(){
 if(!player)return null;
 const site=siteAt(player.x,player.z);
 if(!isScenicSite(site))return null;
 if(!drive.scenic||drive.scenic.siteId!==site.id)drive.scenic=createScenicRide(site);
 return drive.scenic
}
export function boardScenic(){
 if(drive.mode||player.air||player.climbing||hook.seated())return false;
 const s=scenicHere();
 if(!s?.position)return false;
 if(!scenicBoard(s,player)){hook.toast('走到景区敞篷游览车或站牌旁，再按 E 上车',1550);return false}
 setMode(3,s.position.yaw||player.yaw);drive.scenic=s;drive.auto=true;drive.nav=null;drive.dest=null;
 player.x=s.position.x;player.z=s.position.z;player.h=groundHeight(player.x,player.z,player.h);drive.speed=s.speed;
 chime(3);updateMode();hook.dirty();
 hook.toast('已登上'+s.siteName+'敞篷游览车 · Y暂停/发车 · E换视角 · Z下车',2400);return true
}
const hint=(s,ms=1900)=>{if(sim.time-lastMessage<1.7)return;hook.toast(s,ms);lastMessage=sim.time};
const basePitch=n=>n===1?-.186:n===4?-.115:n===2?-.043:n===3?-.032:0;
export const modeName=()=>modes[drive.mode];
export const rideEye=()=>drive.mode===3?(drive.scenic?.boarded?1.44:2.016):drive.mode===2?1.326:drive.mode===4?1.47:drive.mode===1?1.604:1.72;
export const rideFov=()=>drive.mode===3?74:drive.mode===2?72:drive.mode===4?75:drive.mode===1?73:65;
export const rideHeading=()=>drive.mode?drive.heading:player.yaw;
export function transitSetup(h){
 hook=h;player=h.p;initVehicles();
 $('rideCycle').onclick=()=>changeRide();
 $('callBike').onclick=()=>changeRide(1);
 $('callCar').onclick=()=>changeRide(2);
 $('callMoto').onclick=()=>changeRide(4);
 $('closeCall').onclick=()=>callMenu(false);
 $('mountRide').onclick=boardRide;
 $('ignoreRide').onclick=ignorePickup;
 $('cityCancel').onclick=stopRoute;$('cruiseBtn').onclick=cruise;
 $('rideBell').onclick=horn;
 $('rideNitro').onclick=()=>fireNitroAction();
 initSpeedHud({onNitro:()=>fireNitroAction(),onMiniBoost:()=>fireMiniAction()});
 $('driveBrake').onpointerdown=e=>{drive.brake=true;e.target.setPointerCapture(e.pointerId)};
 $('driveBrake').onpointerup=$('driveBrake').onlostpointercapture=$('driveBrake').onpointercancel=()=>drive.brake=false;
 $('getOff').onclick=()=>changeRide(0);
 $('rideMap').onclick=h.map;
 updateMode()
}
function updateMode(){
 const n=drive.mode,bus=n===3,stroll=drive.nav?.stroll,boarding=drive.nav?.boarding;
 $('rideCycle').querySelector('use').setAttribute('href','#i-'+['walk','bike','auto','coach','bike'][n]);
 $('rideName').textContent=drive.scenic?.boarded?'景区观光车':n?modes[n]:'叫车';$('rideCycle').title=drive.scenic?.boarded?'景区观光车 · Z下车':n?'停车后下车 (X / Z)':'在路边叫车 (X)';
 $('rideCycle').setAttribute('aria-label',$('rideCycle').title);
 $('rideInfo').hidden=!n;$('cityRoute').hidden=!drive.nav&&!drive.scenic?.boarded;
 $('rideNitro').hidden=!n||n===3;
 $('getOff').hidden=!n;
 $('rideBar').classList.toggle('motoring',!!n);
 $('hud').classList.toggle('inVehicle',!!n);$('hud').classList.toggle('withRoute',!!drive.nav);
 $('hud').classList.toggle('passenger',bus);
 $('rideBell').querySelector('use').setAttribute('href',bus?'#i-window':'#i-ring');
 $('rideBell').setAttribute('aria-label',bus?'切换车窗视角':n===4?'摩托车喇叭':'车铃或喇叭');
 $('rideBell').title=bus?'切换车窗视角 (E)':n===4?'摩托车喇叭 (E)':'车铃或喇叭 (E)';
 $('cruiseBtn').hidden=!!boarding?.vehicle||!n&&!stroll&&!boarding;
 $('wayBearing').hidden=!!(n||stroll||!drive.nav);$('navSign').hidden=!$('wayBearing').hidden;
 $('cruiseBtn').setAttribute('aria-pressed',String(drive.auto&&!drive.busPause));
 $('cruiseBtn').querySelector('span').textContent=boarding?'上车':stroll?(drive.auto?'停一停':'继续走'):bus?(drive.busDwell>0||drive.scenic?.dwell>0?'发车':drive.busPause?'继续':'暂停'):drive.auto?'接管':'巡游';
 $('cruiseBtn').title=boarding?'走到路口后上车 (Y)':stroll?'暂停或继续沿巷散步 (Y)':bus?(drive.busDwell>0||drive.scenic?.dwell>0?'跳过停靠立即发车 (Y)':'暂停或继续乘车 (Y)'):drive.auto?'接管方向 (Y)':'自动沿路线骑行或驾驶 (Y)';
 $('driveBrake').hidden=!n||bus;prevMini=-5;lastTick=lastProjection=-10;
 if(drive.scenic?.boarded){
  const sc=drive.scenic,sn=sc.stops?.[sc.stopIndex]?.name||sc.siteName;
  $('navSign').textContent='景';$('navTurn').textContent=sn+'（'+(sc.stopIndex+1)+'/'+Math.max(1,sc.stops.length)+'站）';
  $('navSub').textContent=drive.busPause?'暂停观景 · Y继续':sc.dwell>0?'站点停靠 · Y发车':'敞篷观光车巡游中 · Z下车'
 }
 if(!n||n===3)hideSpeedHud();
 if(!n){motorSound(0,0);hideRigs()}
}
export function halt(){clearSignal(drive);drive.speed=drive.steer=drive.wheelAngle=0;drive.brake=drive.stopLights=false;stopCycle(drive);resetCar(drive);motorSound(0,0)}
export function stopRoute(silent=false){
 if(drive.pickup||drive.beacon){
  drive.beacon=0;drive.pickup=null;
  if(silent!==true)hook.toast('已取消寻车 · 车辆仍停在原处',1460)
 }
 if(drive.mode===3&&silent!==true){leaveCoach(false);return}
 if(!drive.nav&&!drive.auto&&!drive.busDwell)return;
 clearSignal(drive);drive.rejoin=null;
 if(drive.nav?.stroll){
  alleyTrail(null);player.vx=player.vz=0;player.walking=player.run=false;
  drive.speed=0;drive.join=null
 }
 drive.nav=drive.dest=null;drive.auto=false;drive.action='';drive.remaining=drive.progress=0;drive.sign='';
 if(silent!==true){drive.busLine=null;drive.busDwell=0;drive.busNext=null;hook.toast('已结束城区导航',1200)}
 updateMode();hook.dirty()
}
export function resetRide(){
 clearParking();drive.afterPark=drive.pickup=hiddenNear=null;drive.beacon=0;
 callMenu(false);$('findRide').hidden=true;
 halt();stopRoute(true);drive.scenic=null;drive.busLine=null;drive.busDwell=0;drive.busNext=null;drive.mode=0;drive.look=0;drive.trip=0;drive.sport=freshSport();drive.busPause=false;drive.pan=null;drive.window=0;updateMode()
}
function resetBusCabin(){drive.busCabin={x:0,z:0,y:0,seated:true,seatId:0,bob:0};drive.busAnchor=null}
function busCabinStep(dt,ax,az){
 const b=drive.busCabin;if(!b)return;
 if(ax||az){if(b.seated){b.seated=false;b.seatId=-1;b.y=.24;hook.toast('已起身 · WASD 车厢内走动',900)}
  const mag=Math.max(1,Math.hypot(ax,az));const speed=1.8;let dx=ax/mag*speed*dt,dz=az/mag*speed*dt;
  const nx=clamp(b.x+dx,-1.02,.22),nz=clamp(b.z+dz,-.45,5.58);
  // Keep the driver/door hardware out of the walkable envelope while allowing the middle-door bay.
  b.x=nx;b.z=nz;b.bob=Math.sin(sim.time*10.5)*.018;b.y=.24;
 }else b.bob*=Math.exp(-dt*8);
}
export function toggleBusSeat(){return drive.mode===3&&!drive.scenic?.boarded?busCabinToggle(drive,hook):false}
export function cycleBusSeat(){return drive.mode===3&&!drive.scenic?.boarded?busSeatCycle(drive,hook):false}

function setMode(mode,heading){
 const p=player;
 resetBusCabin();
 drive.busPause=false;drive.busDwell=0;drive.busNext=null;drive.pan=null;drive.window=0;drive.approach=false;drive.rejoin=null;
 if(drive.sport)Object.assign(drive.sport,{drift:0,slipAngle:0,lean:0,wheelie:false,wheelieBlend:0,nitroTime:0,nitroPulse:0,miniReady:0,miniCharges:0,miniBoostTime:0,miniCombo:0,doubleMini:false,cww:0,comboTag:'',comboTimer:0,driftGain:0,driftPeak:0,wasDrifting:false,wasWheelie:false,screech:0,fovBoost:0,handbrake:0});
 halt();drive.mode=mode;drive.auto=false;drive.look=0;drive.heading=p.yaw=heading;p.pitch=basePitch(mode);
 p.walking=p.run=p.air=false;p.vx=p.vz=p.vy=0;p.h=groundHeight(p.x,p.z,p.h);
 if(mode===1||mode===4)seatCycle(p,drive);
 updateMode();hook.dirty()
}
function inShop(site,p){
  if(!site?.district)return false;
  return site.district.footprints.some(b=>Math.abs(b.x-p.x)<b.w*.5&&Math.abs(b.z-p.z)<b.d*.5)
}
function leaveCoach(quiet){
 resetBusCabin();
 if(drive.scenic?.boarded){
  const s=drive.scenic;scenicPause(s,true);
  if(!scenicDisembark(s,player,{collides:hook.collides})){if(!quiet)hook.toast('请先靠近观景车门再下车',1450);return false}
  drive.scenic=null;drive.nav=null;drive.dest=null;drive.auto=false;setMode(0,player.yaw);
  if(!quiet){chime(3);hook.toast('已下车 · '+s.siteName,1500)}
  return true
 }
 const a=closestRoad(player.x,player.z),{e,t}=a;
 const s=Math.cos(angle(e.a,e.b)-drive.heading)>=0?1:-1;
 let found=false;
 for(let drop of (onDeck(player.x,player.z)?[-1.55,-2.07,-2.58]:[1.3,2.18,.46,-.72,-1.36])){
  for(let offset of [0,1.43,-1.43,3.5,-3.5]){
   const u=e.point(clamp(t+offset,0,e.L),s*(e.w*.5+drop));
   if(!hook.collides(u.x,u.z,0,.41)){
    player.x=u.x;player.z=u.z;found=true;break
   }
  }
  if(found)break
 }
 stopRoute(true);drive.busLine=null;drive.busDwell=0;drive.busNext=null;setMode(0,player.yaw);if(!quiet){chime(3);hook.toast('已下车 · '+e.name,1500)}
 return true
}
export function callMenu(open=$('callRide').hidden){
 if(open&&(drive.mode||player.air||player.climbing||hook.seated())){
  hook.toast(drive.mode?'请先停车下车':'请先站稳再叫车',1450);return false
 }
 $('callRide').hidden=!open;
 $('rideCycle').setAttribute('aria-expanded',String(open));
 if(open){hook.played();$('findRide').hidden=true}
 hook.dirty();return true
}
export function callKey(k){
 if($('callRide').hidden)return false;
 if(k==='Digit1'||k==='Numpad1'||k==='Digit2'||k==='Numpad2'||k==='Digit4'||k==='Numpad4'){
  changeRide(Number(k.slice(-1)));return true
 }
 if(k==='Escape'||k==='KeyX'||k==='KeyZ'){callMenu(false);return true}
 // The number row normally fast-travels to school. Never let it do that
 // while the curb picker is open, including a mistaken third option.
 return k.startsWith('Digit')||k.startsWith('Numpad')
}
export function ignorePickup(){
 drive.beacon=0;drive.pickup=null;
 if(drive.nav?.boarding?.vehicle)stopRoute(true);
 hiddenNear=nearestVehicle();$('findRide').hidden=true;hook.dirty()
}
function nearestVehicle(){
 if(drive.mode||player.air||player.climbing||hook.seated())return null;
 let near=null;
 for(const v of parked)if(v&&(!near||dist(player,v)<dist(player,near))&&nearSeat(player,v,hook.collides))near=v;
 return near
}
let hiddenNear=null;
function pickupFrame(hud){
 const panel=$('findRide');
 if(!hud||drive.mode||!$('callRide').hidden||player.climbing||hook.seated()){
  panel.hidden=true;return
 }
 const near=nearestVehicle();
 if(near!==hiddenNear)hiddenNear=null;
 const slot=near||parked[drive.beacon];
 if(slot&&hiddenNear!==slot){
  const n=slot.mode;
  panel.hidden=false;panel.classList.toggle('boardable',!!near);
  $('mountRide').hidden=!near;$('rideRange').hidden=$('ridePointer').hidden=!!near;
  if(near){
   const text=n===1?'骑上自行车':n===4?'骑上摩托车':'上车驾驶';
   if($('mountRide').querySelector('span').textContent!==text){
    $('mountRide').querySelector('span').textContent=text;
    $('mountRide').querySelector('use').setAttribute('href',n===1||n===4?'#i-bike':'#i-auto')
   }
  }else{
   const d=dist(slot,player);
   $('ridePointer').firstElementChild.style.transform='rotate('+norm(angle(player,slot)-player.yaw)+'rad)';
   const prefix=d<3.8&&n===2?'走到车门旁':d<2.2&&(n===1||n===4)?'走到车旁':modes[n]+' · '+slot.road;
   const text=prefix+'　'+(d<10?d.toFixed(1)+' 米':meters(d));
   if($('rideRange').textContent!==text)$('rideRange').textContent=text
  }
  return
 }
 const sc=scenicHere();
 if(sc?.position){
  const d=dist(sc.position,player);
  if(d<=48){
   const close=d<=5.2;
   panel.hidden=false;panel.classList.toggle('boardable',close);
   $('mountRide').hidden=!close;$('rideRange').hidden=$('ridePointer').hidden=close;
   if(close){
    const text='乘坐景区游览车';
    if($('mountRide').querySelector('span').textContent!==text){
     $('mountRide').querySelector('span').textContent=text;
     $('mountRide').querySelector('use').setAttribute('href','#i-coach')
    }
   }else{
    $('ridePointer').firstElementChild.style.transform='rotate('+norm(angle(player,sc.position)-player.yaw)+'rad)';
    const text=sc.siteName+'游览车　'+(d<10?d.toFixed(1)+' 米':meters(d));
    if($('rideRange').textContent!==text)$('rideRange').textContent=text
   }
   return
  }
 }
 const bus=nearestBusStopStatus(player);
 if(bus){
  panel.hidden=false;panel.classList.remove('boardable');$('mountRide').hidden=true;$('rideRange').hidden=false;$('ridePointer').hidden=true;
  const state=bus.busDwelling?'已进站 · 按 E 上车':bus.busArriving?'即将到站':'暂无进站车辆';
  const text=bus.stopName+'　'+bus.lineNames.join(' / ')+'　'+state+(Number.isFinite(bus.busDistance)?' · '+bus.busDistance.toFixed(0)+' 米':'');
  if($('rideRange').textContent!==text)$('rideRange').textContent=text;return
 }
 panel.hidden=true
}
function summon(mode,goal=null,auto=false,stage=null){
 const p=player,q=drive;
 if(q.mode||p.air||p.climbing||hook.seated()){
  hook.toast(q.mode?'请先停车下车，再叫另一辆车':'请先起身，站稳后再叫车',1650);return false
 }
 if(onFootbridge(p.x,p.z,.14)||onDeck(p.x,p.z)){
  hook.toast('桥上不停车，请走到桥头再叫车',1950);return false
 }
 const existing=parked[mode];
 const slot=existing&&dist(existing,p)<11&&Math.abs(p.h-existing.h)<.48?existing:
  curbFor(p,mode,hook.collides,wheelPenalty,stage?.stop);
 if(!slot){hook.toast('附近没有合适的路边空位，走近路口再试',2400);return false}
 // Nothing above this line is allowed to alter a trip or an old vehicle
 // if no usable new bay was found. The caller's pose is never assigned.
 const retain=!goal&&!q.nav?.stroll&&!q.nav?.boarding?q.dest:null;
 if(q.nav)stopRoute(true);
 hook.end();hook.played();
 parked[mode]=slot;q.beacon=mode;hiddenNear=null;
 q.pickup={mode,goal:goal||retain,auto};
 if(stage){
  stage.boarding={mode,auto,vehicle:true,port:stage.stop};
  stage.marker=slot;beginTransfer(stage,goal)
 }
 q.afterPark=null;prevMini=-5;hook.dirty();
 hook.toast(modes[mode]+(slot===existing?'还在':'已停在')+slot.road+' · 走近后按 E 上车',2420);
 return true
}
export function boardRide(){
 const q=drive,p=player;
 if(q.mode||p.climbing||p.air||hook.seated())return false;
 const slot=nearestVehicle();
 if(!slot){
  const sc=scenicHere();
  if(sc?.position&&dist(p,sc.position)<=5.2)return boardScenic();
  if(q.beacon)hook.toast(q.beacon===2?'请走到车门旁，再按 E 上车':q.beacon===4?'请走到摩托车旁，再按 E 骑行':'请走到自行车旁，再按 E 骑车',1420);
  return false
 }
 const mode=slot.mode,trip=q.pickup?.mode===mode?q.pickup:null;
 const goal=trip?.goal||(!q.nav?.stroll&&!q.nav?.boarding?q.dest:null);
 callMenu(false);if(q.nav)stopRoute(true);
 hook.end();hook.release();hook.played();
 parked[mode]=null;q.beacon=0;q.pickup=q.afterPark=hiddenNear=null;
 p.x=slot.x;p.z=slot.z;p.h=slot.h;
 setMode(mode,slot.heading);
 $('findRide').hidden=true;
 if(goal&&startRoute(goal,mode,!!trip?.auto))return true;
 hook.toast(mode===1?'骑上自行车 · W 踩踏，高速转向漂移积氮气，N 喷射氮气，R 翘头':mode===4?'骑上摩托车 · W 加速，高速转向/空格轻点漂移，N 喷射氮气，R 翘头':'已上车 · W 加速，高速转向/空格轻点漂移，N 喷射氮气，停稳后 Z 下车',2480);
 return true
}
function leaveRide(quiet=false,keep=true){
 const p=player,q=drive;
 if(!q.mode)return true;
 if(q.mode===3)return leaveCoach(quiet);
 if(Math.abs(q.speed)>.28){hook.toast('请先按住空格刹车，停稳后再下车',1680);return false}
 const v=pose(q.mode,p,q.heading),landing=exitPlace(v,hook.collides);
 if(!landing){hook.toast('两侧没有落脚点，请挪开一点再下车',2050);return false}
 const goal=keep&&(q.dest||(q.afterPark&&dist(q.afterPark,p)<5?q.afterPark.goal:null));
 const yaw=p.yaw,pitch=p.pitch,road=closestRoad(v.x,v.z);
 v.road=road.e.name;v.edge=road.e.index;
 if(q.mode===1||q.mode===4)v.grade=q.cycle.grade;
 hook.release();stopRoute(true);q.afterPark=q.pickup=null;q.beacon=0;
 parked[v.mode]=v;hiddenNear=null;
 Object.assign(p,landing);setMode(0,yaw);p.pitch=pitch;
 if(goal)startRoute(goal,0,false);
 if(!quiet)hook.toast(goal?'已在车旁下车 · 步行前往'+goal.name:'已下车 · 车留在原处',1490);
 return true
}
export function changeRide(mode,quiet=false){
 if(player.climbing)return false;
 if(mode===undefined)return drive.mode?leaveRide(quiet):callMenu();
 if(mode===0&&drive.scenic?.boarded)return leaveCoach(quiet);
 if(!Number.isInteger(mode)||mode<0||mode>4||mode===3)return false;
 callMenu(false);
 if(!mode)return leaveRide(quiet);
 return summon(mode)
}
function beginTransfer(nav,goal){
 // Keep feet, floor and head exactly where the player left them.
 const pitch=player.pitch,h=player.h;
 Object.assign(drive,{nav,dest:goal,progress:0,remaining:nav.length,lastRoute:sim.time,action:'',auto:false});
 setMode(0,player.yaw);player.pitch=pitch;player.h=h;prevStatus='';lastTick=-10
}
export function startRoute(dest,mode=0,auto=false,port=null){
 if(!dest||!Number.isInteger(mode)||mode<0||mode>4||player.climbing)return false;
 const p=player,q=drive;
 if(mode===3)auto=true;
 if(q.mode&&mode!==q.mode){
  if(mode){hook.toast('请先下车，再选择另一种出行方式',1850);return false}
  if(!leaveRide(true,false))return false
 }
 const driving=mode===1||mode===2||mode===4;
 if(driving&&!q.mode&&(p.air||hook.seated())){hook.toast('请先起身站稳再叫车');return false}
 // departureAt() describes an entrance for pedestrians. It must never
 // project a driver who is already on a road back to a site's front gate.
 const from=port||(q.mode?closestRoad(p.x,p.z):departureAt(p.x,p.z));
 if(mode>=2&&from.e?.walkStreet&&dest.stop?.e?.walkStreet){
  startRoute(dest,0,false);hook.toast('起点和终点都在步行街内，请步行或骑车',2200);return true
 }
 if(driving&&q.mode&&!port){
  const forward=Math.cos(angle(from.e.a,from.e.b)-q.heading);
  if(Math.abs(forward)>.59&&!from.e.oneWay)from.facing=forward<0?-1:1
 }
 const nav=(!mode&&xfWalk(p,dest,hook.collides))||driveRoute(from,dest,mode);
 if(!nav){hook.toast('这段道路暂未连通');return false}
 if(mode&&nav.length<3){
  if(nav.walkFrom&&!q.mode){startRoute(dest,0,false);hook.toast('已在商业步行街附近，请步行或骑车前往',1800);return true}
  hook.toast('已在'+dest.name+'附近',1250);return false
 }
 if(driving&&!q.mode)return summon(mode,dest,auto,nav.toRide);
 if(!q.mode)hook.stand();
 hook.end();hook.played();
 if(q.nav)stopRoute(true);
 q.beacon=0;q.pickup=q.afterPark=null;
 if(mode===3&&nav.toRide){
  const stage=nav.toRide,{e,t}=stage.stop;
  stage.boarding={mode,auto,port:{...e.point(t),e,t}};
  beginTransfer(stage,dest);hook.toast('请步行至'+e.name+'路边，按 Y 乘公交',2550);return true
 }
 Object.assign(q,{nav,dest,auto:false,progress:0,remaining:nav.length,lastRoute:sim.time,rejoin:null});
 prevStatus='';lastTick=-10;
 if(mode===3){
  busDepartCue(dest.name,busLineById(q.busLine?.id)?.short);
  const stop=driverPath(nav).at(0);
  p.x=stop.x;p.z=stop.z;p.h=0;setMode(3,nav.segments[0]?.yaw??p.yaw);
  q.auto=true;q.look=.112;p.yaw=q.heading+q.look;chime(3)
 }else if(driving){
  q.auto=!!auto&&rejoinRoute(q,p,hook.collides);
  if(q.auto){q.speed=Math.max(0,q.speed);q.turnTime=sim.time}
  else if(auto){
   updateMode();hook.dirty();hook.toast('已标好路线 · 顺着导航驶入车道，按 Y 开始巡游',2450);return true
  }
 }else{
  // Marking a destination on foot is not a fast-travel operation.
  const oldPitch=p.pitch,oldH=p.h;
  setMode(0,p.yaw);p.pitch=oldPitch;p.h=oldH;nav.marker=dest.jump||dest;
  if(!nav.segments.length)nav.footOnly=true
 }
 updateMode();hook.dirty();
 hook.toast(mode===3?'开往'+dest.name+' · E 看窗外，Y 暂停，Z 下车':auto?'巡游前往'+dest.name+' · Y 接管':modes[mode]+'导航 · '+dest.name+'  '+meters(nav.length),2250);
 return true
}
function busDestination(id){return places.find(q=>q.id===id)||civicStops.find(q=>q.civic===id)}
export function boardFleetBusAction(){
 if(drive.mode||player.air||player.climbing||hook.seated())return false;
 const hit=boardNearbyBus(player);
 if(!hit)return false;
 const line=busLineById(hit.lineId), nextIdx=(hit.stopIndex+1)%line.stops.length, dest=busDestination(line.stops[nextIdx]);
 if(!dest)return false;
 player.x=hit.x;player.z=hit.z;player.h=groundHeight(player.x,player.z,player.h);
 drive.busLine={id:line.id,index:hit.stopIndex};drive.busDwell=0;drive.busNext=null;
 const nav=driveRoute({x:player.x,z:player.z},dest,3);
 if(!nav){hook.toast('公交暂未接入此路段');return false}
 drive.nav=nav;drive.dest=dest;drive.progress=0;drive.remaining=nav.length;drive.auto=true;drive.lastRoute=sim.time;
 setMode(3,hit.yaw);drive.auto=true;drive.nav=nav;drive.dest=dest;drive.remaining=nav.length;
 hook.toast('已刷卡上车 · '+line.short+' 开往'+dest.name,1800);hook.dirty();return true
}export function startBusLine(id='city-ring'){
 const line=busLineById(id),resolved=line.stops.map((stop,index)=>({stop,index,dest:busDestination(stop)})).filter(q=>q.dest);
 const ordered=resolved.map(q=>({...q,d:dist(player,q.dest)})).sort((a,b)=>a.d-b.d);
 if(!ordered.length){hook.toast('公交线路资料不完整');return false}
 if(drive.mode&&drive.mode!==3){hook.toast('请先下车再乘公交');return false}
 const startOrder=[];
 if(ordered[0].d<65&&resolved.length>1){
  const nextIdx=(ordered[0].index+1)%line.stops.length;
  const nextItem=ordered.find(q=>q.index===nextIdx);
  if(nextItem)startOrder.push(nextItem);
 }
 for(const q of ordered)if(!startOrder.includes(q))startOrder.push(q);
 for(const q of startOrder){
  drive.busLine={id:line.id,index:q.index};drive.busDwell=0;drive.busNext=null;
  const ok=startRoute(q.dest,3,true);
  if(ok){hook.toast(line.name+' · '+line.description+'　Y暂停/发车，E看窗外，Z下车',3200);return true}
 }
 drive.busLine=null;hook.toast('当前道路暂未接入公交线路，请走到主干道再试',2200);return false
}
// This route crosses the garden and the market floor. It is deliberately
// independent of the driving graph, which only runs on the mapped roads.
export function startStroll(id){
 if(player.climbing||drive.mode){hook.toast('请先回到地面步行');return false}
 const nav=alleyRoute(id);if(!nav)return false;
 const estate=id==='hd',yaw=nav.segments[0].yaw;
 hook.snap({...nav.nodes[0],yaw,pitch:estate?.128:.044,savedPhase:id==='market'?0:estate?1:undefined});
 hook.played();
 Object.assign(drive,{mode:0,nav,auto:true,join:null,dest:estate?sites.hd:id==='hs'?sites.jf:sites.hs,
  action:'',heading:player.yaw,progress:0,remaining:nav.length,trip:0,lastRoute:sim.time});
 prevStatus='';updateMode();hook.dirty();
 hook.toast(id==='market'?'逛早市 · 到摊前会停一停，按住 Shift 快走':id==='hd'?'恒达晚风 · 穿过小区走到白栏桥，按 Y 停一停':'沿巷散步 · 随时转头看，移动或按 Y 停下',2450);
 return true
}
function pauseStroll(){
 const q=drive;
 q.auto=false;q.join=null;q.speed=0;player.vx=player.vz=0;player.walking=player.run=false;
 alleyTrail(q.nav.nodes);updateMode();hook.dirty()
}
function resumeStroll(){
 const q=drive,p=player;
 const near=routeProgress(q.nav,p.x,p.z),aim=routeSample(q.nav,near.progress);
 if(p.air||Math.abs(p.h)>.34||near.d>8.5)return hook.toast('请先回到地面箭头附近，再继续散步');
 const steps=Math.ceil(near.d/.14);
 for(let i=1;i<=steps;i++){
  if(hook.collides(p.x+(aim.x-p.x)*i/steps,p.z+(aim.z-p.z)*i/steps,0,.334))
   return hook.toast('前面有遮挡，请先走到地面箭头旁')
 }
 q.progress=near.progress;q.join=near.d>.01?aim:null;q.auto=true;
 if(q.nav.watch&&dist(q.nav.watch,p)>.55)q.nav.watch=null;
 q.heading=p.yaw;p.vx=p.vz=0;
 alleyTrail(null);updateMode();hook.dirty()
}
function endWalk(route){
 stopRoute(true);
 hook.toast('散步结束 · '+route.name,2100)
}
export function strollStep(dt,manual,boost){
 const q=drive,route=q.nav,p=player;
 if(!route?.stroll||!q.auto)return false;
 if(manual||p.air){pauseStroll();return false}
 // At a market stall the route pauses briefly. Offset, rather than replace,
 // the view so the visitor is always free to look around or walk away.
 if(route.watch&&!q.join){
  const a=route.watch;
  if((!boost||a.pivot)&&a.seconds>0){
   const turn=clamp(norm(a.look-q.heading)*(1-Math.exp(-dt*4.08)),-1.45*dt,1.45*dt);
   q.heading+=turn;p.yaw+=turn;a.seconds-=dt;
   q.speed=p.vx=p.vz=0;p.walking=p.run=false;return true
  }
  route.watch=null;
  if(q.remaining<.008){
   endWalk(route);
   return true
  }
 }
 const near=routeSample(route,q.progress),ahead=routeSample(route,q.progress+2.36);
 const curve=Math.abs(norm(ahead.yaw-near.yaw));
 const pace=boost?7.4:near.x>2128&&near.z>526&&near.z<557?1.72:2.52;
 const stop=route.sights.find(a=>!route.seen.has(a)&&a.distance>q.progress+.00001);
 const aheadStop=stop&&!q.join&&!boost?stop.distance-q.progress:Infinity;
 const desired=q.join?Math.min(pace,2.05):Math.min(pace,curve>.59?2.04:pace,Math.max(.46,Math.sqrt(aheadStop*3.95)));
 q.speed+=clamp(desired-q.speed,-dt*7.23,dt*4.33);
 const delta=q.speed*dt;let f=q.progress,to;
 if(q.join){
  let r=dist(p,q.join),s=r<.0001?1:Math.min(delta/r,1);
  to={x:p.x+(q.join.x-p.x)*s,z:p.z+(q.join.z-p.z)*s};
  if(s>=1)q.join=null
 }else{
  f=Math.min(route.length,q.progress+delta,boost?Infinity:stop?.distance??Infinity);to=routeSample(route,f)
 }
 if(hook.collides(to.x,to.z,0,.327)){
  pauseStroll();hook.toast('先绕过前方障碍，再按 Y 继续');return false
 }
 // Look ahead through corners while retaining any manual head movement.
 const back=routeSample(route,Math.max(0,f-1.09)),front=routeSample(route,Math.min(f+2.65,route.length));
 const view=Number.isFinite(aheadStop)&&aheadStop<2.83;
 const heading=view?stop.look:angle(back,front),limit=view?1.32:route.sights.length?1.85:2.42;
 const turn=clamp(norm(heading-q.heading)*(1-Math.exp(-dt*6.83)),-limit*dt,limit*dt);
 q.heading+=turn;p.yaw+=turn;
 p.vx=(to.x-p.x)/dt;p.vz=(to.z-p.z)/dt;
 const moved=dist(p,to);p.x=to.x;p.z=to.z;p.h=groundHeight(p.x,p.z,0);
 p.walking=!!moved;p.run=q.speed>5;p.walk+=moved*(p.run?2.53:3.7);
 q.progress=f;q.trip+=moved;q.remaining=route.length-f;
 if(stop&&f>=stop.distance-.00001&&!q.join){
  route.seen.add(stop);
  if(!boost)route.watch={...stop,seconds:2.78}
 }
 // Don't end a few millimetres before the last viewpoint, or its turn to
 // look back across the bridge will be skipped at certain frame rates.
 if(!q.join&&!route.watch&&q.remaining<.008&&(boost||!stop||route.seen.has(stop))){
  endWalk(route)
 }
 return true
}
const nextOnFoot=(nav,progress)=>nav.watch||nav.nodes.find(b=>b.name&&b.distance>progress+(Number.isFinite(b.look)?.00001:1.45))||nav.stop;
function strollHud(){
 const q=drive,nav=q.nav;
 if(!q.auto&&!nav.indoor){
  const near=routeProgress(nav,player.x,player.z);
  q.progress=near.progress;q.remaining=nav.length-near.progress;
  if(!nav.watch&&dist(player,nav.stop)<.85){let name=nav.name;stopRoute(true);hook.toast('已到达 · '+name);return}
 }
 const point=nextOnFoot(nav,q.progress);
 const action=(q.auto?(nav.watch?'停留':'前往'):'散步暂停')+' · '+point.name,txt=action+meters(q.remaining);
 if(txt!==prevStatus){
  q.action=action;prevStatus=txt;
  $('navSign').textContent=q.auto?'↑':'Ⅱ';$('navTurn').textContent=action;
  $('navSub').textContent=nav.name+'  ·  余 '+meters(q.remaining)
 }
 lastTick=sim.time
}
export function cruise(){
 if(player.climbing)return;
 if(drive.scenic?.boarded){
  if(drive.scenic.dwell>0){drive.scenic.dwell=0;drive.busPause=false;scenicPause(drive.scenic,false);drive.auto=true;updateMode();hook.toast('立即发车 · 景区观光车',1000);hook.dirty();return}
  drive.busPause=!drive.busPause;scenicPause(drive.scenic,drive.busPause);drive.auto=!drive.busPause;updateMode();
  hook.toast(drive.busPause?'暂停观景 · Y继续':'继续观景车巡游',1010);hook.dirty();return
 }
 if(drive.nav?.boarding?.vehicle){boardRide();return}
 if(drive.nav?.boarding){
  const nav=drive.nav,{mode,auto,port}=nav.boarding;
  if(dist(player,nav.marker)>2.35||player.air){hook.toast('请先走到'+port.e.name+'的上车点',1600);return}
  startRoute(drive.dest,mode,auto,port);return
 }
 if(drive.nav?.stroll){if(drive.auto)pauseStroll();else resumeStroll();return}
 if(drive.mode===3){
  if(drive.busDwell>0&&drive.busNext){
   const next=drive.busNext;drive.busDwell=0;drive.busNext=null;drive.busPause=false;
   if(drive.busLine)drive.busLine.index=next.index;
   startRoute(next.dest,3,true);hook.toast('发车前往 · '+next.dest.name,1200);hook.dirty();return
  }
  if(!drive.nav){hook.map();return}
  drive.busPause=!drive.busPause;
  if(drive.busPause){halt();player.vx=player.vz=0}
  updateMode();hook.toast(drive.busPause?'暂停观景 · Y 继续':'继续乘车',1010);hook.dirty();return
 }
 if(!drive.nav){hook.map();return}
 if(drive.auto){drive.auto=false;clearSignal(drive);drive.rejoin=null;hook.toast('已接管 · W 加速，空格刹车');updateMode();return}
 if(!drive.mode){hook.toast('步行标记中 · WASD 移动，X 叫车');return}
 if(!rejoinRoute(drive,player,hook.collides)){hook.toast('请顺着导航方向回到车道，再按 Y 继续巡游',2100);return}
 clearSignal(drive);drive.auto=true;drive.speed=Math.max(0,drive.speed);
 drive.lastRoute=sim.time;drive.turnTime=sim.time;updateMode();hook.dirty();hook.toast('继续巡游 · '+drive.dest.name,1150)
}
export function lookAtRoad(dx,dy,k){
 const p=player;
 drive.pan=null;
 const limit=drive.mode===3?2.51:2.04;
 drive.look=clamp(drive.look+dx*k,-limit,limit);drive.turnTime=sim.time;
 p.pitch=clamp(p.pitch-dy*k,drive.mode>=2?-.936:-1.26,.806);
 p.yaw=drive.heading+drive.look
}
export function horn(){
 if(drive.scenic?.boarded){
  const view=scenicWindow(drive.scenic);drive.window=view;drive.pan=[.112,1.372,-1.485][view];
  hook.toast(['前排景观','右侧车窗','左侧车窗'][view],670);hook.dirty();return true
 }
 if(drive.mode===3){
  drive.window=(drive.window+1)%3;
  drive.pan=[.112,1.372,-1.485][drive.window];
  hook.toast(['前排','右侧车窗','左侧车窗'][drive.window],670);hook.dirty();return true
 }
 if(drive.mode){chime(drive.mode);hook.toast(drive.mode===1?'叮铃 · 自行车铃':'轻按喇叭',650);return true}return false
}
export function restoreView(){
 if(drive.nav?.stroll){
  player.yaw=drive.auto?drive.heading:routeSample(drive.nav,drive.progress).yaw;
  player.pitch=.024;hook.dirty();return
 }
 if(!drive.mode)return;
 drive.pan=null;drive.window=0;drive.look=drive.mode===3?.112:0;player.pitch=basePitch(drive.mode);player.yaw=drive.heading+drive.look;hook.dirty()
}
// A saved drive is a stationary composition, not a resumed cruise. Preserve
// the separate vehicle heading and camera bearing without snapping lanes.
export function parkedView(q){
 if(![1,2,3,4].includes(q.ride)||!Number.isFinite(q.heading))return;
 const p=player,site=siteAt(p.x,p.z);
 if(onFootbridge(p.x,p.z,.15)||site?.district&&inShop(site,p))return;
 if(q.ride>=2&&closestRoad(p.x,p.z)?.e.walkStreet&&!onRoad(p.x,p.z,-.12,true))return;
 if(!(q.ride===1&&site?.id==='hd')&&(site&&!site.district&&site.local(p.x,p.z).z<-.36||p.h>.37&&closestRoad(p.x,p.z).d>6&&!onDeck(p.x,p.z)))return;
 setMode(q.ride,norm(q.heading));
 const max=q.ride===3?2.51:2.04;
 drive.look=clamp(norm(q.yaw-drive.heading),-max,max);drive.turnTime=sim.time;
 p.yaw=drive.heading+drive.look;p.pitch=clamp(q.pitch,q.ride>=2?-.936:-1.26,.806)
}
function arrive(){
 const p=player,goal=drive.dest;
 if(!goal||drive.nav?.boarding)return;
 if(drive.mode===3&&drive.busLine){
  const line=busLineById(drive.busLine.id),nextIdx=(drive.busLine.index+1)%line.stops.length,next=line.stops[nextIdx];
  const destination=busDestination(next);
  if(destination){
   const stopNum=(drive.busLine.index||0)+1;
   drive.approach=false;drive.arrival=sim.time;
   drive.busDwell=3.0;drive.busNext={dest:destination,index:nextIdx};drive.speed=0;p.vx=p.vz=0;
   chime(3);busArriveCue(goal.name,line.short);prevStatus='';updateMode();
   hook.toast('到站 · '+goal.name+'（第 '+stopNum+'/'+line.stops.length+' 站）· 停靠 3 秒后前往'+destination.name+'，Y 发车 / Z 下车',2600);hook.dirty();return
  }
  drive.busLine=null;
 }
 if(drive.mode===1||drive.mode===2||drive.mode===4){
  // Arrival ends the navigator, not the physical ride. The player decides
  // whether to leave the seat; never warp to the pavement or through a rail.
  const walk=drive.nav.walkFrom||xfWalkZone(p,goal);
  drive.afterPark=walk?{x:p.x,z:p.z,goal}:null;
  drive.arrival=sim.time;halt();stopRoute(true);p.vx=p.vz=0;
  hook.toast(walk?'已到路口 · 按 Z 下车，步行前往'+goal.name:'已到达 · '+goal.name+'　Z 下车',2680);
  hook.dirty();return
 }
 const foot=!drive.mode,tail=!foot&&drive.nav.onFoot;
 if(!foot){
  const {e,t}=drive.nav.stop;
  // Pull up on the entrance side of the street instead of leaving the
  // pedestrian on a dividing fence. Keep the prior lane if a kerb is occupied.
  const side=Math.sign((goal.x-e.a.x)*-e.v+(goal.z-e.a.z)*e.u)||Math.sign((p.x-e.a.x)*-e.v+(p.z-e.a.z)*e.u)||1;
  if(tail){
   const {x,z}=tail.nodes[0];
   if(!hook.collides(x,z,0,.38)){p.x=x;p.z=z}
  }
  for(const d of (e.walkStreet||tail?[]:[1.048,.679,.113,-.763])){
   const stop=e.point(t,side*(e.w*.5+d));
   if(!hook.collides(stop.x,stop.z,0,.38)){p.x=stop.x;p.z=stop.z;break}
  }
  if(drive.mode===3)chime(3);
  setMode(0,p.yaw)
 }
 const target=goal.jump||goal;
 if(!foot){if(dist(p,target)>.65)p.yaw=angle(p,tail?.nodes[1]||target);p.pitch=.035}
 const finalWalk=!foot&&drive.nav.walkFrom;
 drive.arrival=sim.time;stopRoute(true);
 if(finalWalk){
  beginTransfer(tail,goal);
  hook.toast('已在'+(finalWalk.t>finalWalk.e.L*.5?'健康东路':'大华路')+'下车，步行至'+goal.name,3100)
 }else hook.toast('已到达 · '+goal.name+(foot?'':'　已下车'),2550);
 hook.dirty()
}
// Navigator distances stay on the map; chassis speed stays in lane metres.
function selfdrive(dt,boost){
 const p=player,q=drive,path=q.nav,car=q.mode===2,moto=q.mode===4,bus=q.mode===3;
 const driver=driverPath(path),m=driver.metres(q.progress),distLeft=driver.total-m;
 let speed=bus?(boost?30:(path.remote||p.z<-2460)?24.5:13.68):car?(boost?36:21.8):moto?(boost?22.8:16.4):(boost?13.4:8.66);
 if(bus&&distLeft<125&&!q.approach){q.approach=true;chime(3);hook.toast('即将到达 · '+q.dest.name,1910)}
 const turns=path.segments,s=turns.findIndex(s=>s.end>q.progress);
 if(s>=0){
  const e=turns[s],decel=bus?2.53:car?4.13:2.75;
  speed=Math.min(speed,roadPace(e.road,q.mode,boost));
  for(let i=s+1;i<turns.length;i++){
   const d=Math.max(0,driver.metres(turns[i].start)-m-3.42);
   if(2*decel*d>speed*speed)break;
   speed=Math.min(speed,Math.sqrt(roadPace(turns[i].road,q.mode,boost)**2+2*decel*d))
  }
  if(q.mode===2&&s+1<turns.length&&!q.car.signal){
   const slip=turns[s+1].road.slip,turn=norm(turns[s+1].yaw-e.yaw),left=driver.metres(e.end)-m;
   if(!e.road.slip&&(slip||Math.abs(turn)>.47)&&left<Math.max(15,q.speed*2.55)&&left>2.7)
    setSignal(q,slip?(slip.entering?1:-1):Math.abs(turn)>2.82?-1:Math.sign(turn),true)
  }
 }
 speed=bendPace(driver,m,q.mode,speed);
 const light=signalConstraint(q,path,driver,m,sim.time);
 if(light)speed=Math.min(speed,light.target);
 speed=Math.min(speed,Math.sqrt(1.8+Math.max(0,distLeft)*(bus?5.2:car?9.55:5.88)));
 const oldSpeed=q.speed;
 q.speed+=clamp(speed-q.speed,-dt*(bus?3.25:car?5.8:3.7),dt*(bus?2.46:car?4.63:2.58));
 let advance=Math.max(0,.5*(oldSpeed+q.speed))*dt;
 if(light&&advance>=light.remaining){advance=light.remaining;q.speed=0}
 const at=Math.min(driver.total,m+advance);
 q.progress=Math.min(path.length,driver.raw(at));
 const prev=rejoinAt(driver,Math.max(q.rejoin?.start??0,at-.94),q.rejoin),now=rejoinAt(driver,at,q.rejoin),
       next=rejoinAt(driver,at+1.12+Math.min(1.36,q.speed*.106),q.rejoin);
 if(q.rejoin&&at>q.rejoin.end+1)q.rejoin=null;
 const delta=norm(angle(prev,next)-q.heading);
 q.steer+=(clamp(delta*2.42,-1,1)-q.steer)*(1-Math.exp(-8*dt));
 q.heading+=delta*(1-Math.exp(-dt*11.6));
 const dx=now.x-p.x,dz=now.z-p.z;
 p.x=now.x;p.z=now.z;q.trip+=Math.hypot(dx,dz);p.vx=dx/dt;p.vz=dz/dt;
 if(at>=driver.total-.18)arrive()
}
// The envelope follows the actual player wagon (same axles as motorBody).
// A single centre probe lets half the car travel through roadside stones.
// Return negative only if every contact patch has pavement to roll on.
function wheelPenalty(x,z,head,ignore=0){
 const co=Math.cos(head),si=Math.sin(head);
 let cost=0;
 for(const u of [-halfTrack,halfTrack])for(const v of [-axleFront,axleRear]){
  const X=x+co*u-si*v,Z=z+si*u+co*v;
  if(!tyreSurface(X,Z,-.116)){
   // Loss measures the actual depth of an inherited overlap. It allows a
   // parked, saved or auto-driven car to steer OUT, not further onto a kerb.
   const a=closestRoad(X,Z,false);
   cost+=.001+Math.max(0,(a?.d??10)-(a?.e.w??0)*.5+.116)
  }
  if(hook.collides(X,Z,0,.123,ignore)||pedestrianReserve(X,Z))cost+=2
 }
 return cost
}
function wheelBlocked(p,x,z,head,last){
 const penalty=wheelPenalty(x,z,head);
 return penalty>0&&penalty>=wheelPenalty(p.x,p.z,last)-.000001
}
export function driveStep(dt,ax,az,boost,brake,lookX,lookY,driftKey=false){
 ax=clamp(ax,-1,1);az=clamp(az,-1,1);
 const p=player,q=drive,car=q.mode===2,moto=q.mode===4,bike=!car&&(q.mode===1||moto);
 const lastSpeed=q.speed,lastHeading=q.heading,prevX=p.x,prevZ=p.z;
 if(lookX||lookY)lookAtRoad(lookX*1.62,-lookY*1.056,dt);
 if(q.mode===3){
  if(!q.scenic?.boarded)busCabinStep(dt,ax,az);
  if(q.scenic?.boarded){
   if(q.auto&&!q.busPause){
    const pos=scenicStep(q.scenic,dt,{brake,look:q.window});
    if(pos){p.x=pos.x;p.z=pos.z;p.h=groundHeight(p.x,p.z,p.h);q.heading=pos.yaw??q.heading;q.speed=q.scenic.speed;p.vx=0;p.vz=0}
   }else q.speed=0;
   p.yaw=q.heading+q.look;p.air=p.walking=p.run=false;
   return
  }
  if(ax||az)lookAtRoad(ax*1.68,-az,dt);
  if(q.pan!==null){
   const w=1-Math.exp(-dt*7.86);q.look+=(q.pan-q.look)*w;p.pitch+=(basePitch(3)-p.pitch)*w;
   if(Math.abs(q.look-q.pan)<.0005){q.look=q.pan;q.pan=null}
  }
  if(q.busDwell>0&&!q.busPause){
   q.busDwell=Math.max(0,q.busDwell-dt);q.speed=0;p.vx=p.vz=0;
   if(q.busDwell===0&&q.busNext){
    const next=q.busNext;q.busNext=null;
    if(q.busLine)q.busLine.index=next.index;
    startRoute(next.dest,3,true)
   }
  }else if(q.auto&&!q.busPause&&q.nav)selfdrive(dt,boost);
  if(q.mode===3){p.yaw=q.heading+q.look;p.h=bridgeLift(p.x,p.z);p.air=p.walking=p.run=false}
  return
 }
 if(q.auto&&(Math.abs(ax)+Math.abs(az)>.1||brake||q.brake||driftKey)){
  q.auto=false;clearSignal(q);q.rejoin=null;updateMode();hint('已接管',850)
 }
 if(q.auto&&q.nav)selfdrive(dt,boost);
 else{
  const home=!car&&['hd','xq','hs'].includes(siteAt(p.x,p.z)?.id);
  const braking=brake||q.brake;
  if(!car)q.steer+=(ax-q.steer)*(1-Math.exp(-dt*(ax?9.15:11.75)));
  const sportMul=sportStep(q,dt,ax,az,braking||driftKey);
  const spin=car?carStep(q,dt,ax,az,boost||sportMul>1,braking,p):pedalStep(q,dt,az,boost||sportMul>1,braking,home);
  const heading=lastHeading+spin*dt;
  // Move the rear axle around an arc, then translate back to the chassis
  // origin. A locked front wheel never turns the rear axle in place.
  const middle=lastHeading+spin*dt*.5;
  const forward=car?(q.speed+lastSpeed)*.5:q.speed;
  // During a controlled drift the chassis keeps rotating while the contact
  // patch slides sideways. This is bounded so it cannot bypass kerbs or
  // collision checks, but makes the car/motorcycle visibly arc instead of turn rigidly.
  const slip=q.sport?.slipAngle||0;
  const driftSide=car?slip*q.speed*.55:moto?slip*q.speed*.28:0;
  const lateral=car?2*axleRear*Math.sin(spin*dt*.5)/dt+driftSide:(.563*spin+driftSide);
  const vx=Math.sin(middle)*forward+Math.cos(middle)*lateral;
  const vz=-Math.cos(middle)*forward+Math.sin(middle)*lateral;
  const checkBlocked=(tx,tz,th)=>{
   const ns=siteAt(tx,tz);
   const obs=onFootbridge(tx,tz,car?1.62:.54)||hook.collides(tx,tz,0,car?.86:.36)||car&&(!tyreSurface(tx,tz,.01)||pedestrianReserve(tx,tz,.8))||(ns?.district?inShop(ns,{x:tx,z:tz}):ns?.local(tx,tz).z<-.3&&(car||ns.id!=='hd'));
   return obs||car&&(forward!==0||spin!==0)&&wheelBlocked(p,tx,tz,th,lastHeading)
  };
  let x=p.x+vx*dt,z=p.z+vz*dt;
  let blocked=checkBlocked(x,z,heading);
  if(blocked){
   // Project velocity along the nearest road tangent for smooth kerb grazing
   // while strictly preserving all four-wheel and obstacle collision invariants.
   let slid=false;
   const r=closestRoad(p.x,p.z);
   if(r&&Math.hypot(vx,vz)>.15){
    const vTan=vx*r.e.u+vz*r.e.v;
    const sx=p.x+r.e.u*vTan*dt*.76,sz=p.z+r.e.v*vTan*dt*.76;
    const roadYaw=angle(r.e.a,r.e.b)+(vTan<0?PI:0);
    const sHead=lastHeading+clamp(norm(roadYaw-lastHeading),-.14,.14)*Math.min(1,dt*8);
    if(Math.abs(vTan)>.25&&!checkBlocked(sx,sz,sHead)){
     const slidDist=Math.hypot(sx-p.x,sz-p.z);
     q.heading=sHead;p.x=sx;p.z=sz;q.speed*=Math.pow(.48,dt);
     q.trip+=slidDist;p.vx=r.e.u*vTan*.76;p.vz=r.e.v*vTan*.76;
     if(Math.abs(q.speed)>2.2)edgeSound(car,Math.abs(q.speed)*.45);
     slid=true
    }
   }
   if(!slid){
    const impact=Math.abs(q.speed);if(car&&impact>0)stopAtKerb(q,impact);q.speed=0;p.vx=p.vz=0;
    if(impact>.64)edgeSound(car,impact);
    if(impact>.28||az)hint(car?'已到路边 · 倒车转向，或按 X 下车':'前方步行区 · 按 Z 下车',1450)
   }
  }else{
   q.heading=heading;p.x=x;p.z=z;q.trip+=Math.hypot(vx,vz)*dt;p.vx=vx;p.vz=vz
  }
 }
 if(q.mode===2)carFeedback(q,dt,lastSpeed,lastHeading,p.x-prevX,p.z-prevZ,brake||q.brake||q.autoBrake);
 if(bike)cycleStep(p,q,dt,lastSpeed,lastHeading,p.x-prevX,p.z-prevZ,az,brake||q.brake);
 if(!q.mode)return;
 if(sim.time-(q.turnTime||-10)>1.34&&Math.abs(q.speed)>1){
  q.look*=Math.exp(-dt*2.68);p.pitch+=(basePitch(q.mode)-p.pitch)*(1-Math.exp(-dt*1.47))
 }
 p.yaw=q.heading+q.look;if(car)p.h=bridgeLift(p.x,p.z);p.air=false;p.walking=false;p.run=false;
 if(q.speed!==0)hook.played();
}
export function transitFrame(hud){
 pickupFrame(hud);
 const q=drive,p=player;
 if(!q.mode&&!q.scenic?.boarded){
  const s=scenicHere();
  if(s?.position&&dist(p,s.position)<8&&sim.time-lastScenicHint>8){lastScenicHint=sim.time;hook.toast(scenicPrompt(s),2200)}
 }
 if(q.nav?.stroll){
  if(sim.time-lastTick>.111)strollHud()
 }else if(q.mode===3&&q.busDwell>0&&q.busLine){
  if(sim.time-lastTick>.11||sim.time<lastTick){
   const line=busLineById(q.busLine.id),sec=Math.ceil(q.busDwell);
   const key='dwell:'+q.dest?.name+sec;
   if(key!==prevStatus){
    prevStatus=key;$('navSign').textContent='停';
    $('navTurn').textContent='到站停靠 '+sec+'s · '+(q.dest?.name||'');
    $('navSub').textContent=line.name+' · 下一站 '+(q.busNext?.dest?.name||'')+' · Y发车'
   }
   lastTick=sim.time
  }
 }else if(q.nav){
  // Do not gate arrival/progress on the HUD's timestamp: at normal frame
  // rates the 110 ms redraw kept resetting the old 178 ms check forever.
  if(!q.auto&&(sim.time-lastProjection>.069||sim.time<lastProjection)){
   lastProjection=sim.time;
   let info=routeProgress(q.nav,p.x,p.z);
   if(!q.mode&&q.dest?.id==='xf'&&sim.time-q.lastRoute>.55){
    const local=xfWalkZone(p,q.dest);
    if(local&&(!q.nav.xfWalk||info.d>2.6)||!local&&q.nav.xfWalk&&info.d>5.8){
     const path=local?xfWalk(p,q.dest,hook.collides):driveRoute(p,q.dest,0);
     q.lastRoute=sim.time;
     if(path){q.nav=path;info=routeProgress(path,p.x,p.z)}
    }
   }
   if(info.d>25&&!q.nav.transfer&&sim.time-q.lastRoute>1.95&&onRoad(p.x,p.z,4)){
    const path=driveRoute(p,q.dest,q.mode);
    if(path&&path.length>1){q.nav=path;q.progress=0;q.lastRoute=sim.time}
   }else q.progress=q.mode?directedProgress(q.nav,p,q.heading,info):info.progress;
   if(!q.nav.boarding&&(q.mode?dist(p,q.nav.stop)<5.48&&Math.abs(q.speed)<2.8:dist(p,q.dest.jump||q.dest)<(q.nav.transfer?1.28:3.6)&&Math.abs(p.h-(q.dest.jump?.level||0))<1.9)){arrive();return}
  }
  if(sim.time-lastTick>.11){
   const path=q.nav;
   const travel=q.mode?driverPath(path):null;
   const remaining=t=>Math.max(0,travel?travel.metres(t)-travel.metres(q.progress):t-q.progress);
   q.remaining=remaining(path.length);
   const seg=path.segments;let turn=null,first=seg.findIndex(s=>s.end>q.progress);
   let text='直行',symbol='↑',d=q.remaining;
   for(let i=Math.max(0,first);i<seg.length-1;i++){
    // A slip connector is a single manoeuvre, not a pair of sharp turns.
    if(seg[i].road.slip){
     if(i!==first)continue;
     const entering=seg[i].road.slip.entering;
     text=entering?'驶入辅路':'汇入主路';symbol=entering?'↗':'↖';turn=seg[i];d=0;break
    }
    if(seg[i+1].road.slip){
     const entering=seg[i+1].road.slip.entering;
     text=entering?'驶入辅路':'汇入主路';symbol=entering?'↗':'↖';turn=seg[i+1];d=remaining(seg[i].end);break
    }
    const a=norm(seg[i+1].yaw-seg[i].yaw);
    if(Math.abs(a)<.33)continue;
    text=(Math.abs(a)>2.82?'掉头':a>0?'右转':'左转')+' · '+seg[i+1].name;
    symbol=Math.abs(a)>2.82?'↶':a>0?'↱':'↰';d=remaining(seg[i].end);turn=seg[i+1];break
   }
   if(first>=0&&!seg[first].road.slip&&Math.abs(norm(seg[first].yaw-rideHeading()))>1.95){text='调头';symbol='↶';d=0}
   if(!turn&&text==='直行'){
    text=q.remaining>125?'沿路直行':'即将到达';
    if(path.walkFrom&&q.remaining<=125)text='路口下车 · 换步行';
    if(q.remaining<=125)symbol='◎'
   }
   if(q.auto&&q.signalInfo?.waiting&&!q.busPause){
    text=q.signalInfo.phase==='green'?'绿灯起步':'等候绿灯';symbol='●';d=0
   }
   q.action=text;q.sign=symbol;q.next=meters(d);
   if(!q.mode){
    const target=path.marker||q.dest.jump||q.dest,residual=dist(p,target);
    if(path.boarding){
     const vehicle=path.boarding.vehicle;
     const here=vehicle?!!nearestVehicle():residual<=2.35&&!p.air;
     q.remaining=here?0:Math.max(residual,q.remaining);d=0;
     q.action=text=here?(vehicle?'已到车旁 · 按 E 上车':'已到路边 · 按 Y 上车'):'步行至'+path.stop.e.name+'上车点';
     q.next=meters(q.remaining)
    }else if(residual<(path.transfer?4.2:44)||q.remaining<(path.transfer?4:8)||!seg.length){
     q.remaining=residual;q.action='靠近标记';q.next=meters(residual);text=q.dest.name;d=0
    }
   }
   let txt=symbol+text+q.next+meters(q.remaining)+q.dest.name;
   if(txt!==prevStatus){
    $('navSign').textContent=symbol;$('navTurn').textContent=(d>1?q.next+'  ':'')+text;
    $('navSub').textContent=path.boarding?(q.remaining>0?'距上车点 '+meters(q.remaining)+'  ·  ':'')+'前往'+q.dest.name:
     !q.mode&&q.action==='靠近标记'?'目的地  ·  '+meters(q.remaining):q.dest.name+'  ·  '+meters(q.remaining);prevStatus=txt
   }lastTick=sim.time
  }
 }
 if(q.nav&&!q.mode&&!q.nav.stroll){
  const f=q.nav.boarding?q.nav.marker:q.dest.jump||q.dest;
  // Near an opening use a short look-ahead instead of pointing straight
  // through the flower boxes or parked scooters to a marker behind them.
  const guided=q.nav.transfer||q.nav.segments.some(s=>s.road.returnPath);
  const aim=guided&&q.nav.length-q.progress>2?routeSample(q.nav,q.progress+1.57):f;
  const heading=norm(angle(p,aim)-p.yaw);
  $('wayBearing').firstElementChild.style.transform='rotate('+heading+'rad)';
  if(q.nav.marker!==f)q.nav.marker=f
 }
 const mini=hud&&!q.nav?.indoor&&(!!q.beacon||!!q.mode||!!q.nav||!siteAt(p.x,p.z,11)||sites.fz.gap(p.x,p.z)<=0&&p.z>1.2);
 if($('rideMap').hidden===mini)$('rideMap').hidden=!mini;
 if(mini&&(sim.time-prevMini>.068||sim.time<prevMini)){drawMini(p,q);prevMini=sim.time}
 if(q.mode){
  const v=Math.round(Math.abs(q.speed)*3.6);
  if(v!==lastSpeed){$('kmh').textContent=v;lastSpeed=v}
  if(q.scenic?.boarded&&sim.time-lastTick>.15){
   const sc=q.scenic,sn=sc.stops?.[sc.stopIndex]?.name||sc.siteName;
   const st=q.busPause?'暂停观景 · Y继续':sc.dwell>0?`站点停靠 ${Math.ceil(sc.dwell)}s · Y发车`:'敞篷观光车巡游中 · Z下车';
   const key=sn+st+sc.stopIndex;
   if(key!==prevStatus){
    prevStatus=key;$('navSign').textContent='景';
    $('navTurn').textContent=sn+'（'+(sc.stopIndex+1)+'/'+Math.max(1,sc.stops.length)+'站）';
    $('navSub').textContent=st
   }
   lastTick=sim.time
  }
  const sport=q.sport||freshSport(),meter=Math.round((sport.nitro||0)*100),cards=sport.n2oCards||0;
  if((sport.cardEvent||0)>lastCardEvent){
   lastCardEvent=sport.cardEvent;
   nitroCue('card');
   hook.toast('集气满格 · 获得 N2O 大喷卡（按 N 释放）',1350)
  }
  const nitroBtn=$('rideNitro');
  nitroBtn.style.setProperty('--nitro',(cards>0?100:meter)+'%');
  nitroBtn.dataset.ready=String(cards>0||meter>=18);
  nitroBtn.dataset.boost=String(sport.nitroTime>0||(sport.miniBoostTime||0)>0);
  const meterTxt=cards>0?`N2O×${cards}`:meter+'%';
  if($('nitroMeter').textContent!==meterTxt)$('nitroMeter').textContent=meterTxt;
  const trickKind=q.mode===3?'':q.mode===1||q.mode===4?(sport.wheelie?'wheelie':Math.abs(sport.lean)>.24?'lean':sport.drift>.18?'drift':''):sport.drift>.18?'drift':'';
  const trick=trickKind==='wheelie'?'翘头':trickKind==='lean'?'压弯':trickKind==='drift'?'漂移':'';
  const sportEl=$('rideSportState');
  if(sportEl.textContent!==trick)sportEl.textContent=trick;
  if((sportEl.dataset.kind||'')!==trickKind)sportEl.dataset.kind=trickKind;
  const hudDt=sim.time>lastHudTime?Math.min(.1,sim.time-lastHudTime):.016;
  lastHudTime=sim.time;
  if(hud&&(q.mode===1||q.mode===2||q.mode===4))updateSpeedHud(q,hudDt,sim.time);
  else hideSpeedHud();
  motorSound(q.mode,q.speed,q.mode===2?q.car:q.cycle,{...sport,scenic:!!q.scenic?.boarded})
 }else hideSpeedHud();
}
export function transitState(){
 const q=drive;
 const signal=q.auto&&q.signalInfo?{...q.signalInfo}:null;
 const bLine=q.busLine?busLineById(q.busLine.id):null;
 return {mode:modeName(),picker:!$('callRide').hidden,parked:parked.filter(Boolean).map(v=>parkedInfo(player,v,hook.collides)),pickup:q.pickup?{mode:q.pickup.mode,destination:q.pickup.goal?.name||null,auto:q.pickup.auto}:null,signal,...(q.mode===1||q.mode===4?{cycling:cyclingState(q)}:q.mode===2?{car:carState(q)}:{}),sport:sportState(q),kmh:+(q.speed*3.6).toFixed(2),trip:+q.trip.toFixed(1),heading:+(norm(q.heading)*180/PI).toFixed(1),steer:+q.steer.toFixed(2),cruise:q.auto&&!q.busPause,busLine:q.busLine&&bLine?{id:q.busLine.id,index:q.busLine.index,name:bLine.name,color:bLine.color,stopCount:bLine.stops.length,dwell:+q.busDwell.toFixed(2),nextStop:q.busNext?.dest?.name||null}:null,scenic:q.scenic?scenicState(q.scenic):null,passenger:q.mode===3?{paused:q.busPause,window:q.window,look:+q.look.toFixed(3),x:+q.busCabin.x.toFixed(3),z:+q.busCabin.z.toFixed(3),seated:!!q.busCabin.seated}:null,route:q.nav?{name:q.dest.name,total:Math.round(q.nav.length),remaining:Math.max(0,Math.round(q.remaining)),action:q.action,...(q.nav.stroll?{stroll:q.nav.stroll,next:nextOnFoot(q.nav,q.progress).name,paused:!q.auto}:{})}:null}
}






