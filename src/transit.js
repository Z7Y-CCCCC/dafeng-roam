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
import {createJetpackState,resetJetpack,jetpackStep} from './jetpack.js';
import {toggleView,wantsChase,photoCameraActive} from './viewRig.js';
// These driveways have real asphalt and dropped kerbs, but they do not
// connect two streets. Never feed them to auto-routing as a shortcut.
const tyreSurface=(x,z,pad)=>onRoad(x,z,pad,true)||nanxiangSouthDrive(x,z,pad)||departmentsDrive(x,z,pad)||chWalk(x,z,pad);
import {freshCar,resetCar,carStep,carFeedback,carState,stopAtKerb,setSignal,axleFront,axleRear,halfTrack} from './carDynamics.js';
import {sim,cam} from './gfx.js';
import {freshCycle,seatCycle,stopCycle,cycleStep,pedalStep,cyclingState} from './cycling.js';
import {sites,places,departureAt,dist,norm,angle,driveRoute,closestRoad,routeSample,routeProgress,onRoad,pedestrianReserve,onFootbridge,siteAt,withinSchool,meters} from './town.js';
import {vehicleFrame,initVehicles,hideRigs} from './vehicles.js';
import {motorSound,jetpackSound,chime,edgeSound,nitroCue,busArriveCue,busDepartCue,busDoorCue} from './audio.js';
import {drawMini} from './cityMap.js';
import {alleyTrail} from './guide.js';
import {alleyRoute} from './walkPlan.js';
import {xfWalk,xfWalkZone} from './xfWalk.js';
import {busLineById} from './busRoutes.js';
import {civicStops} from './civicStops.js';
import {busCabinToggle,busSeatCycle,busCabinStep as busCabinMove,busDeckToggle,busCabinInteract,isDoubleDecker} from './bus.js';
import {nearestBusStopStatus,boardNearbyBus,busServiceLines,requestBusDispatch,fastForwardBus,cancelBusDispatch,markBusStop,passengerBus,departBus,revealBus,setBusExitRequest,busCollides} from './busFleet.js';
import {createScenicRide,scenicBoard,scenicPause,scenicWindow,scenicDisembark,scenicStep,scenicState,scenicCommentary,isScenicSite,scenicPrompt} from './scenicTransit.js';
import {nearestRoadsideScooter,takeRoadsideScooter,restoreRoadsideScooter} from './scooterBody.js';
import {nearestHijackableCar,hijackTrafficCar} from './flow.js';
import {STREET_CAR_META} from './fleetRig.js';
import {initGtaTraffic,gtaTrafficFrame,onCarHijacked,resetGtaTraffic,gtaHeatState} from './gtaTraffic.js';
const $=s=>document.getElementById(s),modes=['步行','自行车','汽车','公交','摩托车','火箭背包'];
const jetHeld=new Set();
let jetKeysBound=false;
export const drive={parked,beacon:0,pickup:null,afterPark:null,roadsideScooter:null,carStyle:'suv',carColor:'#354f68',carLabel:'城市SUV',sirenOn:false,busLine:null,busLineColor:null,busWait:null,busDwell:0,busNext:null,scenic:null,car:freshCar(),cycle:freshCycle(),sport:freshSport(),jetpack:createJetpackState(),tyrePhase:0,wheelAngle:0,stopLights:false,mode:0,heading:0,look:0,speed:0,steer:0,trip:0,auto:false,nav:null,dest:null,progress:0,
 action:'',remaining:0,sign:'',next:'',lastCheck:-10,lastRoute:-10,brake:false,starting:false,arrival:0,
 busPause:false,window:0,approach:false,pan:null,busCabin:{x:0,z:0,y:0,seated:true,seatId:0,bob:0,deck:0,vx:0,vz:0,targetX:0,targetZ:0,targetY:0,gliding:false},busAnchor:null};
let hook,player,lastTick=-10,lastProjection=-10,lastMessage=-50,prevStatus='',prevMini=-5,lastSpeed=-99;
let lastScenicHint=-99,lastScooterHint=-99,lastCardEvent=0,lastHudTime=0,lastGtaTickTime=-1;
let busRouteStripEl=null,scenicGuideEl=null,busFfBtnEl=null,lastBusStripKey='',lastScenicGuideKey='',lastScenicCommentText='';
function ensureAppleTransitUi(){
 if(!document.getElementById('apple-transit-ui-styles')){
  const style=document.createElement('style');
  style.id='apple-transit-ui-styles';
  style.textContent=`
   #findRide.ap-bus-wait{
    background:rgba(255,255,255,0.86)!important;
    color:#1d1d1f!important;
    border:1px solid rgba(0,0,0,0.08)!important;
    box-shadow:0 8px 28px rgba(0,0,0,0.10)!important;
    backdrop-filter:saturate(180%) blur(20px)!important;
    -webkit-backdrop-filter:saturate(180%) blur(20px)!important;
    border-radius:999px!important;
    padding:6px 10px 6px 16px!important;
    gap:10px!important;
    font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif!important;
   }
   #findRide.ap-bus-wait #rideRange{color:#1d1d1f!important;font-weight:500;font-variant-numeric:tabular-nums;letter-spacing:-0.01em}
   #findRide.ap-bus-wait #mountRide{
    background:#0066cc!important;color:#ffffff!important;border:none!important;
    border-radius:999px!important;padding:6px 14px!important;font-weight:600!important;
   }
   #findRide.ap-bus-wait #mountRide kbd{background:rgba(255,255,255,0.22)!important;color:#ffffff!important;border:none!important}
   #findRide.ap-bus-wait #ignoreRide{color:#6e6e73!important;background:rgba(0,0,0,0.04)!important;border-radius:999px!important}
   #findRide.ap-bus-wait #ignoreRide:hover{color:#1d1d1f!important;background:rgba(0,0,0,0.08)!important}
   .ap-bus-ff-btn{
    display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 12px;
    border:1px solid rgba(0,102,204,0.22);border-radius:999px;
    background:#0066cc;color:#ffffff;font-size:12.5px;font-weight:600;
    cursor:pointer;white-space:nowrap;transition:background .15s ease,transform .12s ease;
    font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
   }
   .ap-bus-ff-btn:hover{background:#0052a3}
   .ap-bus-ff-btn:active{transform:scale(0.97)}
   .ap-bus-ff-btn[hidden]{display:none!important}

   #busRouteStrip,#scenicGuideBar{
    position:absolute;left:50%;bottom:calc(var(--pad,18px) + 54px + env(safe-area-inset-bottom,0px));
    transform:translateX(-50%);z-index:6;pointer-events:auto;user-select:none;-webkit-user-select:none;
    width:min(610px,calc(100vw - 380px));min-width:320px;
    background:rgba(255,255,255,0.86);color:#1d1d1f;
    border:1px solid rgba(0,0,0,0.08);border-radius:18px;
    box-shadow:0 10px 32px rgba(0,0,0,0.09);
    backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
    padding:11px 15px 11px;display:flex;flex-direction:column;gap:9px;
    font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
   }
   #busRouteStrip[hidden],#scenicGuideBar[hidden]{display:none!important}
   #hud.photoHidden #busRouteStrip,#hud.photoHidden #scenicGuideBar{display:none!important}
   .ap-strip-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
   .ap-strip-left{display:flex;align-items:center;gap:8px;min-width:0}
   .ap-line-pill{
    display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;
    background:rgba(0,102,204,0.10);color:#0066cc;font-size:12px;font-weight:700;letter-spacing:0.01em;flex:none;
   }
   .ap-strip-title{font-size:13px;font-weight:600;color:#1d1d1f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
   .ap-strip-meta{font-size:12px;font-weight:500;color:#6e6e73;font-variant-numeric:tabular-nums;white-space:nowrap;flex:none}
   .ap-stops-row{
    display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:start;gap:4px;
    position:relative;padding-top:2px;
   }
   .ap-stop-node{display:flex;flex-direction:column;align-items:center;gap:4px;position:relative;min-width:0}
   .ap-stop-rail{
    position:absolute;top:7px;left:12.5%;right:12.5%;height:2px;background:rgba(0,0,0,0.08);border-radius:999px;overflow:hidden;
   }
   .ap-stop-rail-fill{height:100%;width:0%;background:#0066cc;border-radius:999px;transition:width .25s ease}
   .ap-stop-dot{
    position:relative;z-index:1;width:10px;height:10px;border-radius:50%;
    background:#ffffff;border:2px solid rgba(0,0,0,0.18);box-sizing:border-box;
    transition:all .2s ease;
   }
   .ap-stop-node[data-state="prev"] .ap-stop-dot{background:#86868b;border-color:#86868b}
   .ap-stop-node[data-state="next"] .ap-stop-dot{
    width:12px;height:12px;margin-top:-1px;background:#0066cc;border-color:#0066cc;
    box-shadow:0 0 0 3px rgba(0,102,204,0.18);
   }
   .ap-stop-label{
    font-size:11px;line-height:1.25;color:#6e6e73;text-align:center;max-width:100%;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 2px;
   }
   .ap-stop-node[data-state="next"] .ap-stop-label{color:#1d1d1f;font-weight:600}
   .ap-stop-tag{font-size:9.5px;color:#86868b;line-height:1;letter-spacing:0.02em}
   .ap-stop-node[data-state="next"] .ap-stop-tag{color:#0066cc;font-weight:600}

   .ap-actions-row{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;padding-top:2px;border-top:1px solid rgba(0,0,0,0.06)}
   .ap-pill-btn{
    display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 11px;
    border-radius:999px;border:1px solid rgba(0,0,0,0.09);
    background:rgba(245,245,247,0.92);color:#1d1d1f;font-size:12px;font-weight:500;
    cursor:pointer;white-space:nowrap;transition:background .15s ease,border-color .15s ease,color .15s ease,transform .12s ease;
    font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
   }
   .ap-pill-btn:hover{background:#ffffff;border-color:rgba(0,102,204,0.35);color:#0066cc}
   .ap-pill-btn:active{transform:scale(0.97)}
   .ap-pill-btn[data-active="1"]{background:#0066cc;border-color:#0066cc;color:#ffffff}
   .ap-pill-btn[data-active="1"]:hover{background:#0052a3;color:#ffffff}
   .ap-pill-btn kbd{
    font-size:10px;line-height:15px;padding:0 4px;border-radius:4px;
    background:rgba(0,0,0,0.06);color:#6e6e73;border:none;font-family:inherit;font-weight:600;
   }
   .ap-pill-btn[data-active="1"] kbd{background:rgba(255,255,255,0.22);color:#ffffff}

   .ap-scenic-progress{height:3px;width:100%;border-radius:999px;background:rgba(0,0,0,0.07);overflow:hidden}
   .ap-scenic-progress-fill{height:100%;width:0%;background:#0066cc;border-radius:999px;transition:width .3s ease}
   .ap-scenic-caption{
    font-size:13px;line-height:1.48;color:#1d1d1f;font-weight:500;letter-spacing:-0.005em;
    transition:opacity .25s ease;
   }
   .ap-scenic-caption.is-fading{opacity:0.25}

   @media(max-width:960px){
    #busRouteStrip,#scenicGuideBar{width:calc(100vw - 32px);min-width:0;bottom:calc(var(--pad,14px) + 64px)}
   }
  `;
  document.head.appendChild(style);
 }
 const findRide=$('findRide');
 if(findRide&&!$('busFastForwardBtn')){
  const btn=document.createElement('button');
  btn.id='busFastForwardBtn';
  btn.type='button';
  btn.className='ap-bus-ff-btn';
  btn.hidden=true;
  btn.textContent='加速进站';
  btn.title='将即将到站的公交加速推进至站前';
  btn.addEventListener('pointerdown',e=>e.stopPropagation());
  btn.addEventListener('click',e=>{
   e.stopPropagation();btn.blur();fastForwardBusAction();
  });
  const ign=$('ignoreRide');
  if(ign&&ign.parentElement===findRide)findRide.insertBefore(btn,ign);
  else findRide.appendChild(btn);
  busFfBtnEl=btn;
 }else busFfBtnEl=$('busFastForwardBtn');

 const hudRoot=$('hud')||document.body;
 if(hudRoot&&!$('busRouteStrip')){
  const el=document.createElement('div');
  el.id='busRouteStrip';
  el.hidden=true;
  el.setAttribute('aria-label','公交线路进度与乘车控制');
  el.innerHTML=`
   <div class="ap-strip-head">
    <div class="ap-strip-left">
     <span class="ap-line-pill" data-role="line">1路</span>
     <span class="ap-strip-title" data-role="status">行驶中</span>
    </div>
    <span class="ap-strip-meta" data-role="meta"></span>
   </div>
   <div class="ap-stops-row">
    <div class="ap-stop-rail"><div class="ap-stop-rail-fill" data-role="fill"></div></div>
    <div class="ap-stop-node" data-slot="0" data-state="prev"><span class="ap-stop-dot"></span><span class="ap-stop-label"></span><span class="ap-stop-tag">上一站</span></div>
    <div class="ap-stop-node" data-slot="1" data-state="next"><span class="ap-stop-dot"></span><span class="ap-stop-label"></span><span class="ap-stop-tag">下一站</span></div>
    <div class="ap-stop-node" data-slot="2" data-state="later"><span class="ap-stop-dot"></span><span class="ap-stop-label"></span><span class="ap-stop-tag">后续</span></div>
    <div class="ap-stop-node" data-slot="3" data-state="later"><span class="ap-stop-dot"></span><span class="ap-stop-label"></span><span class="ap-stop-tag">后续</span></div>
   </div>
   <div class="ap-actions-row">
    <button type="button" class="ap-pill-btn" data-act="exit" data-active="0"><span data-txt>预约下车</span><kbd>Z</kbd></button>
    <button type="button" class="ap-pill-btn" data-act="seat" data-active="0"><span data-txt>切换站姿</span><kbd>Q</kbd></button>
    <button type="button" class="ap-pill-btn" data-act="deck" data-active="0" hidden><span data-txt>上二层观景台</span><kbd>U</kbd></button>
    <button type="button" class="ap-pill-btn" data-act="interact" data-active="0"><span data-txt>车厢互动</span><kbd>F</kbd></button>
    <button type="button" class="ap-pill-btn" data-act="window" data-active="0"><span data-txt>靠窗观景</span><kbd>E</kbd></button>
    <button type="button" class="ap-pill-btn" data-act="pause" data-active="0"><span data-txt>暂停观景</span><kbd>Y</kbd></button>
   </div>
  `;
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  el.querySelectorAll('.ap-pill-btn').forEach(btn=>{
   btn.addEventListener('click',e=>{
    e.stopPropagation();btn.blur();
    const act=btn.dataset.act;
    if(act==='exit'){
     const r=drive.busLine,bus=r?.vehicleId?passengerBus(r.vehicleId):null;
     if(r&&bus&&!bus.here&&r.exitRequested){
      r.exitRequested=false;setBusExitRequest(r.vehicleId,false);
      hook.toast('已取消预约下车',1300);updateMode();hook.dirty();
     }else leaveCoach(false);
    }else if(act==='seat'){
     toggleBusSeat();hook.dirty();
    }else if(act==='deck'){
     toggleBusDeck();hook.dirty();
    }else if(act==='interact'){
     interactBusCabin();hook.dirty();
    }else if(act==='window'){
     horn();
    }else if(act==='pause'){
     cruise();
    }
   });
  });
  hudRoot.appendChild(el);
  busRouteStripEl=el;
 }else busRouteStripEl=$('busRouteStrip');

 if(hudRoot&&!$('scenicGuideBar')){
  const el=document.createElement('div');
  el.id='scenicGuideBar';
  el.hidden=true;
  el.setAttribute('aria-label','景区观光导览与控制');
  el.innerHTML=`
   <div class="ap-strip-head">
    <div class="ap-strip-left">
     <span class="ap-line-pill" data-role="site">景区导览</span>
     <span class="ap-strip-title" data-role="stop">环线巡游</span>
    </div>
    <span class="ap-strip-meta" data-role="meta"></span>
   </div>
   <div class="ap-scenic-progress"><div class="ap-scenic-progress-fill" data-role="fill"></div></div>
   <div class="ap-scenic-caption" data-role="caption"></div>
   <div class="ap-actions-row">
    <button type="button" class="ap-pill-btn" data-act="pause" data-active="0"><span data-txt>暂停车观景</span><kbd>Y</kbd></button>
    <button type="button" class="ap-pill-btn" data-act="window" data-active="0"><span data-txt>切换视角</span><kbd>E</kbd></button>
    <button type="button" class="ap-pill-btn" data-act="exit" data-active="0"><span data-txt>下车漫步</span><kbd>Z</kbd></button>
   </div>
  `;
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  el.querySelectorAll('.ap-pill-btn').forEach(btn=>{
   btn.addEventListener('click',e=>{
    e.stopPropagation();btn.blur();
    const act=btn.dataset.act;
    if(act==='pause')cruise();
    else if(act==='window')horn();
    else if(act==='exit')changeRide(0);
   });
  });
  hudRoot.appendChild(el);
  scenicGuideEl=el;
 }else scenicGuideEl=$('scenicGuideBar');
}
export function fastForwardBusAction(){
 if(drive.mode||player.air||player.climbing||hook.seated())return false;
 const wait=drive.busWait;
 const st=wait?nearestBusStopStatus(player,wait):nearestBusStopStatus(player);
 const lineId=wait?.lineId||st?.busLineId||st?.lines?.[0]?.id;
 const stopId=wait?.stopId||st?.stopId;
 if(!lineId||!stopId){hook.toast('请先走近公交站牌',1400);return false}
 const res=fastForwardBus(lineId,stopId,player);
 if(!res){hook.toast('请走近公交站台后再加速进站',1500);return false}
 if(wait){wait.dispatch=res;wait.state='waiting'}
 const line=busLineById(lineId);
 chime(3);
 hook.toast(res.etaSec===0?(line?.short||'公交')+'已停靠本站 · 请靠近右侧车门按 E 上车':(line?.short||'公交')+'已加速进站 · 约 '+res.etaSec+' 秒后停靠开门',2000);
 prevStatus='';hook.dirty();return true
}
function updateBusRouteStrip(hud,bus){
 if(!busRouteStripEl)return;
 const show=Boolean(hud&&drive.mode===3&&drive.busLine&&bus);
 if(busRouteStripEl.hidden===show)busRouteStripEl.hidden=!show;
 if(!show)return;
 const stops=bus.stops||[];
 const n=stops.length;
 const prevIdx=bus.fromIndex??0;
 const nextIdx=bus.toIndex??(n>1?(prevIdx+1)%n:0);
 const later1=n>2?(nextIdx+1)%n:nextIdx;
 const later2=n>3?(nextIdx+2)%n:later1;
 const legTotal=Math.max(1,bus.legTotal||1);
 const legFrac=bus.here?1:clamp(1-(bus.remaining||0)/legTotal,0,1);
 const railPct=Math.round((legFrac*(1/3))*1000)/10;
 const sec=Math.ceil(drive.busDwell||0);
 const lineShort=bus.lineShort||busLineById(drive.busLine.id)?.short||'公交';
 const statusTxt=bus.here?(sec?'已停靠 · '+bus.leg.toStop.name+'（'+sec+'秒）':'已停靠 · '+bus.leg.toStop.name):
  drive.busLine.exitRequested?'已预约下车 · 下一站 '+bus.leg.toStop.name:
  drive.busPause?'暂停观景 · 按 Y 继续':'开往 '+bus.leg.toStop.name;
 const metaTxt=bus.here?'车门开启':(Math.round(bus.remaining||0)+'m · 约 '+(bus.etaSec||1)+' 秒');
 const exitLabel=bus.here?'立即下车':drive.busLine.exitRequested?'已预约下车':'预约下车';
 const seatLabel=drive.busCabin?.seated?'切换站姿':'坐下休息';
 const winLabels=['靠窗观景','右侧车窗','左侧车窗'];
 const winLabel=winLabels[drive.window||0]||'靠窗观景';
 const pauseLabel=sec?'立即发车':drive.busPause?'继续行驶':'暂停观景';
 const dd=isDoubleDecker(drive);
 const onUpper=!!drive.busCabin?.deck;
 const deckLabel=onUpper?'回到一层车厢':'上二层观景台';
 const key=[lineShort,statusTxt,metaTxt,Math.round(railPct),prevIdx,nextIdx,exitLabel,seatLabel,winLabel,pauseLabel,dd?1:0,onUpper?1:0,drive.busLine.exitRequested?1:0,drive.busPause?1:0].join('|');
 if(key===lastBusStripKey)return;
 lastBusStripKey=key;
 busRouteStripEl.querySelector('[data-role="line"]').textContent=lineShort;
 busRouteStripEl.querySelector('[data-role="status"]').textContent=statusTxt;
 busRouteStripEl.querySelector('[data-role="meta"]').textContent=metaTxt;
 busRouteStripEl.querySelector('[data-role="fill"]').style.width=railPct+'%';
 const slotData=[
  {name:stops[prevIdx]?.name||'上一站',state:'prev',tag:'上一站'},
  {name:stops[nextIdx]?.name||bus.leg.toStop.name,state:'next',tag:bus.here?'本站':'下一站'},
  {name:stops[later1]?.name||'',state:'later',tag:'后续'},
  {name:stops[later2]?.name||'',state:'later',tag:'后续'}
 ];
 for(let i=0;i<4;i++){
  const node=busRouteStripEl.querySelector(`[data-slot="${i}"]`);
  if(!node)continue;
  const d=slotData[i];
  node.dataset.state=d.state;
  node.querySelector('.ap-stop-label').textContent=d.name;
  node.querySelector('.ap-stop-tag').textContent=d.tag;
 }
 const setBtn=(act,txt,active)=>{
  const b=busRouteStripEl.querySelector(`[data-act="${act}"]`);
  if(!b)return;
  b.dataset.active=active?'1':'0';
  b.querySelector('[data-txt]').textContent=txt;
 };
 setBtn('exit',exitLabel,bus.here||drive.busLine.exitRequested);
 setBtn('seat',seatLabel,!drive.busCabin?.seated);
 const deckBtn=busRouteStripEl.querySelector('[data-act="deck"]');
 if(deckBtn){
  deckBtn.hidden=!dd;
  deckBtn.dataset.active=onUpper?'1':'0';
  deckBtn.querySelector('[data-txt]').textContent=deckLabel;
 }
 setBtn('window',winLabel,(drive.window||0)!==0);
 setBtn('pause',pauseLabel,drive.busPause);
}
function updateScenicGuideBar(hud){
 if(!scenicGuideEl)return;
 const sc=drive.scenic;
 const show=Boolean(hud&&drive.mode===3&&sc?.boarded);
 if(scenicGuideEl.hidden===show)scenicGuideEl.hidden=!show;
 if(!show)return;
 const c=scenicCommentary(sc);
 const stopName=sc.stops?.[sc.stopIndex]?.name||sc.siteName;
 const stopCount=Math.max(1,sc.stops?.length||1);
 const statusTxt=drive.busPause?'已暂停观景':sc.dwell>0?`站点停靠 ${Math.ceil(sc.dwell)} 秒`:`第 ${(sc.stopIndex||0)+1}/${stopCount} 站`;
 const pauseLabel=sc.dwell>0?'立即发车':drive.busPause?'继续巡游':'暂停车观景';
 const winLabel=['前排景观','右侧景观','左侧景观'][drive.window||0]||'切换视角';
 const pct=Math.round((c?.progress||0)*100);
 const key=[sc.siteName,stopName,statusTxt,pauseLabel,winLabel,pct,c?.text||''].join('|');
 if(key===lastScenicGuideKey)return;
 lastScenicGuideKey=key;
 scenicGuideEl.querySelector('[data-role="site"]').textContent=sc.siteName||'景区导览';
 scenicGuideEl.querySelector('[data-role="stop"]').textContent=stopName;
 scenicGuideEl.querySelector('[data-role="meta"]').textContent=statusTxt;
 scenicGuideEl.querySelector('[data-role="fill"]').style.width=pct+'%';
 const capEl=scenicGuideEl.querySelector('[data-role="caption"]');
 const nextText=c?.text||'';
 if(nextText!==lastScenicCommentText){
  lastScenicCommentText=nextText;
  capEl.classList.add('is-fading');
  capEl.textContent=nextText;
  requestAnimationFrame(()=>capEl.classList.remove('is-fading'));
 }
 const pBtn=scenicGuideEl.querySelector('[data-act="pause"]');
 if(pBtn){pBtn.dataset.active=drive.busPause?'1':'0';pBtn.querySelector('[data-txt]').textContent=pauseLabel}
 const wBtn=scenicGuideEl.querySelector('[data-act="window"]');
 if(wBtn){wBtn.dataset.active=(drive.window||0)!==0?'1':'0';wBtn.querySelector('[data-txt]').textContent=winLabel}
}
export function fireNitroAction(){
 if(drive.mode===5){
  const jp=drive.jetpack;
  if(jp&&jp.fuel>=10){
   jp.surgeTime=1.4;jp.fuel=Math.max(0,jp.fuel-12);
   nitroCue('n2o');hook.dirty();return 'jet'
  }
  return false
 }
 const res=triggerNitro(drive);
 if(res){
  nitroCue(res==='cww'?'cww':'n2o');
  hook.dirty();return res
 }
 hook.toast('先漂移集气攒满 N2O 氮气卡',1050);return false
}
export function fireMiniAction(){
 if(drive.mode===5)return false;
 const res=triggerMiniBoost(drive);
 if(res){
  nitroCue(res==='cww'?'cww':res==='double'?'double':'mini');
  hook.dirty();return res
 }
 return false
}
export function roadsideScooterHere(maxDist=2.9){
 if(!player||drive.mode||player.climbing||player.air)return null;
 return nearestRoadsideScooter(player.x,player.z,maxDist)
}
export function scenicHere(){
 if(!player)return null;
 if(drive.scenic?.boarded)return drive.scenic;
 const site=siteAt(player.x,player.z);
 if(!isScenicSite(site))return null;
 if(!drive.scenic||drive.scenic.siteId!==site.id)drive.scenic=createScenicRide(site,{collides:hook.collides});
 return drive.scenic
}
export function boardScenic(){
 if(drive.mode||player.air||player.climbing||hook.seated())return false;
 const s=scenicHere();
 if(!s?.position)return false;
 if(!scenicBoard(s,player)){hook.toast('走到景区敞篷游览车或站牌旁，再按 E 上车',1550);return false}
 stopRoute(true);callMenu(false);hook.end();hook.release();hook.played();drive.roadsideScooter=null;
 setMode(3,s.position.yaw??player.yaw);drive.scenic=s;drive.auto=true;drive.nav=null;drive.dest=null;
 player.x=s.position.x;player.z=s.position.z;player.h=groundHeight(player.x,player.z,player.h);drive.speed=s.speed;
 chime(3);updateMode();hook.dirty();
 hook.toast('已登上'+s.siteName+'敞篷游览车 · Y暂停/发车 · E换视角 · Z下车',2400);return true
}
const hint=(s,ms=1900)=>{if(sim.time-lastMessage<1.7)return;hook.toast(s,ms);lastMessage=sim.time};
const basePitch=n=>n===5?-.08:n===1?-.186:n===4?-.115:n===2?-.043:n===3?-.032:0;
export const modeName=()=>modes[drive.mode];
export const rideEye=()=>drive.mode===5?1.68:drive.mode===3?(drive.scenic?.boarded?1.44:2.016):drive.mode===2?1.326:drive.mode===4?1.47:drive.mode===1?1.604:1.72;
export const rideFov=()=>drive.mode===5?74+(drive.jetpack?.fovBoost||0):drive.mode===3?74:drive.mode===2?72:drive.mode===4?75:drive.mode===1?73:65;
export const rideHeading=()=>drive.mode?drive.heading:player.yaw;
function bindJetpackKeys(){
 if(jetKeysBound)return;jetKeysBound=true;
 window.addEventListener('keydown',e=>{
  if(drive.mode!==5||e.metaKey||e.altKey||e.isComposing)return;
  const tag=e.target?.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA')return;
  if(document.querySelector('dialog[open]')||photoCameraActive()||($('callRide')&&!$('callRide').hidden))return;
  if(e.code==='KeyC'||e.code==='KeyQ'){
   jetHeld.add(e.code);e.preventDefault();e.stopImmediatePropagation();return
  }
  if(e.code==='ControlLeft'||e.code==='ControlRight'){
   jetHeld.add(e.code);e.preventDefault()
  }
 },true);
 window.addEventListener('keyup',e=>{jetHeld.delete(e.code)},true);
 window.addEventListener('blur',()=>jetHeld.clear());
 document.addEventListener('visibilitychange',()=>jetHeld.clear())
}
export function hijackPrompt(p){
 const target=p||player;
 if(!target||drive.mode||target.climbing||target.air||hook?.seated?.())return null;
 const car=nearestHijackableCar(target.x,target.z,4.2);
 if(!car)return null;
 return {label:'拦车借开 · '+(car.label||'汽车'),car}
}
export function toggleBusDeck(){return drive.mode===3&&!drive.scenic?.boarded?busDeckToggle(drive,hook):false}
export function interactBusCabin(){return drive.mode===3&&!drive.scenic?.boarded?busCabinInteract(drive,hook):false}
export function transitSetup(h){
 hook=h;player=h.p;initVehicles();initGtaTraffic({toast:h.toast,collides:h.collides,cam});bindJetpackKeys();ensureAppleTransitUi();
 $('rideCycle').onclick=()=>changeRide();
 $('callBike').onclick=()=>changeRide(1);
 $('callCar').onclick=()=>changeRide(2);
 $('callMoto').onclick=()=>changeRide(4);
 const callJp=$('callJetpack');if(callJp)callJp.onclick=()=>changeRide(5);
 $('closeCall').onclick=()=>callMenu(false);
 $('mountRide').onclick=()=>boardFleetBusAction()||boardRide();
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
 const n=drive.mode,bus=n===3,jet=n===5,stroll=drive.nav?.stroll,boarding=drive.nav?.boarding;
 const jetIcon=document.getElementById('i-jetpack')?'jetpack':'run';
 $('rideCycle').querySelector('use').setAttribute('href','#i-'+['walk','bike','auto','coach','bike',jetIcon][n]);
 $('rideName').textContent=drive.scenic?.boarded?'景区观光车':n===2?(drive.carLabel||modes[2]):n?modes[n]:'叫车';$('rideCycle').title=drive.scenic?.boarded?'景区观光车 · Z下车':jet?'火箭背包 · Z 收起降落':n?'停车后下车 (X / Z)':'在路边叫车 (X)';
 $('rideCycle').setAttribute('aria-label',$('rideCycle').title);
 $('rideInfo').hidden=!n;$('cityRoute').hidden=!drive.nav&&!drive.scenic?.boarded;
 $('rideNitro').hidden=!n||n===3;
 $('getOff').hidden=!n;
 $('rideBar').classList.toggle('motoring',!!n);
 $('hud').classList.toggle('inVehicle',!!n);$('hud').classList.toggle('withRoute',!!drive.nav);
 $('hud').classList.toggle('passenger',bus);
 $('rideBell').querySelector('use').setAttribute('href',bus?'#i-window':'#i-ring');
 const isPoliceCar=n===2&&drive.carStyle==='police';
 $('rideBell').setAttribute('aria-label',bus?'切换车窗视角':jet?'推进脉冲':isPoliceCar?'警灯警笛开关':n===4?'摩托车喇叭':'车铃或喇叭');
 $('rideBell').title=bus?'切换车窗视角 (E)':jet?'推进脉冲 (E)':isPoliceCar?'开关警灯警笛 (E)':n===4?'摩托车喇叭 (E)':'车铃或喇叭 (E)';
 $('cruiseBtn').hidden=jet||!!boarding?.vehicle||!n&&!stroll&&!boarding&&!drive.busWait;
 $('wayBearing').hidden=!!(n||stroll||!drive.nav);$('navSign').hidden=!$('wayBearing').hidden;
 $('cruiseBtn').setAttribute('aria-pressed',String(drive.auto&&!drive.busPause));
 $('cruiseBtn').querySelector('span').textContent=drive.busWait?'短候车':boarding?'上车':stroll?(drive.auto?'停一停':'继续走'):bus?(drive.busDwell>0||drive.scenic?.dwell>0?'发车':drive.busPause?'继续':'暂停'):drive.auto?'接管':'巡游';
 $('cruiseBtn').title=drive.busWait?'站牌旁短候车 (Y)':boarding?'走到路口后上车 (Y)':stroll?'暂停或继续沿巷散步 (Y)':bus?(drive.busDwell>0||drive.scenic?.dwell>0?'跳过停靠立即发车 (Y)':'暂停或继续乘车 (Y)'):drive.auto?'接管方向 (Y)':'自动沿路线骑行或驾驶 (Y)';
 $('driveBrake').hidden=!n||bus||jet;prevMini=-5;lastTick=lastProjection=-10;
 if(drive.scenic?.boarded){
  const sc=drive.scenic,sn=sc.stops?.[sc.stopIndex]?.name||sc.siteName;
  $('navSign').textContent='景';$('navTurn').textContent=sn+'（'+(sc.stopIndex+1)+'/'+Math.max(1,sc.stops.length)+'站）';
  $('navSub').textContent=drive.busPause?'暂停观景 · Y继续':sc.dwell>0?'站点停靠 · Y发车':'敞篷观光车巡游中 · Z下车'
 }
 if(!n||n===3)hideSpeedHud();
 if(!bus||!drive.busLine){if(busRouteStripEl)busRouteStripEl.hidden=true;lastBusStripKey=''}
 if(!drive.scenic?.boarded){if(scenicGuideEl)scenicGuideEl.hidden=true;lastScenicGuideKey='';lastScenicCommentText=''}
 if(!jet)jetpackSound(false,0,0,0);
 if(!n){motorSound(0,0);jetpackSound(false,0,0,0);hideRigs()}
}
export function halt(){jetHeld.clear();clearSignal(drive);drive.speed=drive.steer=drive.wheelAngle=0;drive.brake=drive.stopLights=false;stopCycle(drive);resetCar(drive);if(drive.mode===5&&drive.jetpack){drive.jetpack.vx=drive.jetpack.vy=drive.jetpack.vz=drive.jetpack.speed=drive.jetpack.hSpeed=0}motorSound(0,0);jetpackSound(false,0,0,0)}
export function stopRoute(silent=false){
 const wait=drive.busWait;
 if(wait){
  cancelBusDispatch(wait.lineId,wait.stopId);markBusStop(null);drive.busWait=null;
  $('findRide').hidden=true;$('findRide').classList.remove('ap-bus-wait');
  if(busFfBtnEl)busFfBtnEl.hidden=true;
 }
 if(drive.pickup||drive.beacon){
  drive.beacon=0;drive.pickup=null;
  if(silent!==true)hook.toast('已取消寻车 · 车辆仍停在原处',1460)
 }
 if(drive.mode===3&&silent!==true){leaveCoach(false);return}
 if(!wait&&!drive.nav&&!drive.auto&&!drive.busDwell)return;
 clearSignal(drive);drive.rejoin=null;
 if(drive.nav?.stroll){
  alleyTrail(null);player.vx=player.vz=0;player.walking=player.run=false;
  drive.speed=0;drive.join=null
 }
 drive.nav=drive.dest=null;drive.auto=false;drive.action='';drive.remaining=drive.progress=0;drive.sign='';
 if(silent!==true){drive.busLine=null;drive.busLineColor=null;drive.busWait=null;drive.busDwell=0;drive.busNext=null;hook.toast(wait?'已取消公交候车':'已结束城区导航',1200)}
 updateMode();hook.dirty()
}
export function resetRide(){
 clearParking();drive.afterPark=drive.pickup=hiddenNear=null;drive.beacon=0;
 callMenu(false);$('findRide').hidden=true;$('findRide').classList.remove('ap-bus-wait');
 if(busFfBtnEl)busFfBtnEl.hidden=true;
 if(busRouteStripEl)busRouteStripEl.hidden=true;
 if(scenicGuideEl)scenicGuideEl.hidden=true;
 if(drive.roadsideScooter?.id){restoreRoadsideScooter(drive.roadsideScooter.id);drive.roadsideScooter=null}
 if(drive.busLine?.vehicleId){setBusExitRequest(drive.busLine.vehicleId,false);revealBus(drive.busLine.vehicleId);}
 resetGtaTraffic();
 halt();stopRoute(true);resetJetpack(drive.jetpack);drive.scenic=null;drive.busLine=null;drive.busLineColor=null;drive.busWait=null;drive.busDwell=0;drive.busNext=null;drive.carStyle='suv';drive.carColor='#354f68';drive.carLabel='城市SUV';drive.sirenOn=false;drive.mode=0;drive.look=0;drive.trip=0;drive.sport=freshSport();drive.busPause=false;drive.pan=null;drive.window=0;updateMode()
}
function resetBusCabin(){drive.busCabin={x:0,z:0,y:0,seated:true,seatId:0,bob:0,deck:0,vx:0,vz:0,targetX:0,targetZ:0,targetY:0,gliding:false};drive.busAnchor=null}
function busCabinStep(dt,ax,az){
 busCabinMove(drive,dt,ax,az,hook)
}
export function toggleBusSeat(){return drive.mode===3&&!drive.scenic?.boarded?busCabinToggle(drive,hook):false}
export function cycleBusSeat(){return drive.mode===3&&!drive.scenic?.boarded?busSeatCycle(drive,hook):false}

function setMode(mode,heading){
 const p=player;
 resetBusCabin();
 drive.busPause=false;drive.busDwell=0;drive.busNext=null;drive.pan=null;drive.window=0;drive.approach=false;drive.rejoin=null;
 if(mode!==3)drive.busLineColor=null;
 if(mode!==2)drive.sirenOn=false;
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
function leaveFleet(quiet){
 const q=drive,r=q.busLine,bus=passengerBus(r.vehicleId);
 if(!bus)return false;
 // Z in motion is a request, never an ejection into traffic. If paused,
 // resume the same bus so that a pending stop can actually be reached.
 const readyToExit=bus.here&&(bus.doors||(bus.doorOpen||0)>=.35);
 if(!readyToExit){
  r.exitRequested=true;q.busPause=false;setBusExitRequest(r.vehicleId,true);
  if(!quiet)hook.toast(bus.here?'已登记下车 · '+bus.leg.toStop.name+'（正在停靠开门）':'已预约下一站下车 · '+bus.next.toStop.name+'（到站将自动停靠开门）',2100);
  updateMode();hook.dirty();return false
 }
 const st=bus.leg.toStop;
 const fx=Number.isFinite(st.fx)?st.fx:Math.sin(bus.yaw);
 const fz=Number.isFinite(st.fz)?st.fz:-Math.cos(bus.yaw);
 const overlapsOwnBus=(x,z)=>{
  const dx=x-bus.x,dz=z-bus.z;
  const along=dx*fx+dz*fz,curb=-dx*fz+dz*fx;
  return Math.abs(along)<5.45&&Math.abs(curb)<1.68
 };
 const trySpot=(x,z,avoidBus=true)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return null;
  const h=groundHeight(x,z,0);
  if(hook.collides(x,z,h,.34))return null;
  if(avoidBus&&(overlapsOwnBus(x,z)||busCollides(x,z,h,.34,r.vehicleId)))return null;
  return {x,z,h}
 };
 const findLanding=(avoidBus)=>{
  // 1. Pre-verified waiting platform and 4 small jitter points around it
  if(Number.isFinite(st.waitX)&&Number.isFinite(st.waitZ)){
   const waitPts=[
    [st.waitX,st.waitZ],
    [st.waitX+fx*.65,st.waitZ+fz*.65],
    [st.waitX-fx*.65,st.waitZ-fz*.65],
    [st.waitX-fz*.55,st.waitZ+fx*.55],
    [st.waitX+fz*.55,st.waitZ-fx*.55]
   ];
   for(const [wx,wz] of waitPts){
    const hit=trySpot(wx,wz,avoidBus);
    if(hit)return hit
   }
  }
  // 2. Bus right-hand curb side
  for(const side of [2.25,2.75,3.3,3.9,1.9]){
   for(const along of [2.6,.3,-1.2,4.0,-2.8]){
    const hit=trySpot(bus.x+fx*along-fz*side,bus.z+fz*along+fx*side,avoidBus);
    if(hit)return hit
   }
  }
  // 3. Bus left side or behind/ahead
  for(const side of [-2.4,-3.1]){
   for(const along of [0,2.2,-2.2]){
    const hit=trySpot(bus.x+fx*along-fz*side,bus.z+fz*along+fx*side,avoidBus);
    if(hit)return hit
   }
  }
  for(const along of [-5.8,5.8]){
   for(const side of [0,1.6,-1.6]){
    const hit=trySpot(bus.x+fx*along-fz*side,bus.z+fz*along+fx*side,avoidBus);
    if(hit)return hit
   }
  }
  return null
 };
 let landing=findLanding(true)||findLanding(false);
 // 4. Guaranteed final fallback to the station platform so a reserved stop ALWAYS lets the player alight safely.
 if(!landing){
  const gx=Number.isFinite(st.waitX)?st.waitX:st.x;
  const gz=Number.isFinite(st.waitZ)?st.waitZ:st.z;
  landing={x:gx,z:gz,h:groundHeight(gx,gz,0)}
 }
 const id=r.vehicleId;
 setBusExitRequest(id,false);
 stopRoute(true);q.busLine=null;q.busLineColor=null;q.busWait=null;q.busDwell=0;q.busNext=null;
 Object.assign(player,landing);player.air=false;player.vx=0;player.vz=0;setMode(0,player.yaw);
 revealBus(id,true);q.arrival=sim.time;
 if(!quiet){chime(3);busDoorCue(true);hook.toast('已安全下车 · '+st.name+'站',1800)}
 return true
}
function leaveCoach(quiet){
 if(drive.busLine?.vehicleId){
  const left=leaveFleet(quiet);
  if(left)drive.busWait=null;
  return left
 }
 if(drive.scenic?.boarded){
  const s=drive.scenic;
  if(!scenicDisembark(s,player,{collides:hook.collides,immediate:true})){
   if(!quiet)hook.toast('车旁没有安全落脚点，请继续至下一站',1750);
   return false
  }
  drive.nav=null;drive.dest=null;drive.auto=false;drive.busWait=null;drive.busLineColor=null;setMode(0,player.yaw);
  if(!quiet){chime(3);hook.toast('已下车漫步 · '+s.siteName,1600)}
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
 stopRoute(true);drive.busLine=null;drive.busLineColor=null;drive.busWait=null;drive.busDwell=0;drive.busNext=null;setMode(0,player.yaw);if(!quiet){chime(3);hook.toast('已下车 · '+e.name,1500)}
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
 if(k==='Digit1'||k==='Numpad1'||k==='Digit2'||k==='Numpad2'||k==='Digit4'||k==='Numpad4'||k==='Digit5'||k==='Numpad5'){
  changeRide(Number(k.slice(-1)));return true
 }
 if(k==='Escape'||k==='KeyX'||k==='KeyZ'){callMenu(false);return true}
 // The number row normally fast-travels to school. Never let it do that
 // while the curb picker is open, including a mistaken third option.
 return k.startsWith('Digit')||k.startsWith('Numpad')
}
export function ignorePickup(){
 if(drive.busWait){stopRoute();return}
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
  panel.hidden=true;panel.classList.remove('ap-bus-wait');if(busFfBtnEl)busFfBtnEl.hidden=true;return
 }
 const bus=nearestBusStopStatus(player);
 if(bus&&(drive.busWait||bus.boardable)){pickupBus(bus);return}
 panel.classList.remove('ap-bus-wait');
 if(busFfBtnEl)busFfBtnEl.hidden=true;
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
 const hp=hijackPrompt(player);
 if(hp){
  panel.hidden=false;panel.classList.add('boardable','ap-bus-wait');
  $('mountRide').hidden=false;$('rideRange').hidden=$('ridePointer').hidden=true;
  if($('mountRide').querySelector('span').textContent!==hp.label){
   $('mountRide').querySelector('span').textContent=hp.label;
   $('mountRide').querySelector('use').setAttribute('href','#i-auto')
  }
  return
 }
 if(bus){pickupBus(bus);return}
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
 const retain=!goal&&!q.busWait&&!q.nav?.stroll&&!q.nav?.boarding?q.dest:null;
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
  const rs=nearestRoadsideScooter(p.x,p.z,2.9);
  if(rs){
   const taken=takeRoadsideScooter(rs.id);
   if(taken){
    callMenu(false);if(q.nav)stopRoute(true);
    hook.end();hook.release();hook.played();
    q.beacon=0;q.pickup=q.afterPark=hiddenNear=null;
    p.x=rs.x;p.z=rs.z;p.h=groundHeight(rs.x,rs.z,p.h);
    const heading=norm(-(rs.yaw||0));
    q.roadsideScooter={id:rs.id,color:rs.color,kind:rs.kind};
    setMode(4,heading);
    $('findRide').hidden=true;
    hook.toast('骑上路边电瓶车 · W 加速 · 高速转向漂移 · 停稳按 Z 下车',2480);
    return true
   }
  }
  const nearCar=nearestHijackableCar(p.x,p.z,4.2);
  if(nearCar){
   const stolen=hijackTrafficCar(nearCar.id);
   if(stolen){
    callMenu(false);if(q.nav)stopRoute(true);
    hook.end();hook.release();hook.played();
    q.beacon=0;q.pickup=q.afterPark=hiddenNear=null;q.roadsideScooter=null;
    q.carStyle=stolen.type||'saloon';
    q.carColor=stolen.color||STREET_CAR_META[q.carStyle]?.defaultColor||'#f7f4ee';
    q.carLabel=stolen.label||STREET_CAR_META[q.carStyle]?.label||'汽车';
    q.sirenOn=false;
    p.x=stolen.x;p.z=stolen.z;p.h=bridgeLift(p.x,p.z);
    setMode(2,norm(stolen.yaw||p.yaw));
    $('findRide').hidden=true;
    chime(2);
    onCarHijacked(stolen,p,hook.toast);
    return true
   }
  }
  if(q.beacon)hook.toast(q.beacon===2?'请走到车门旁，再按 E 上车':q.beacon===4?'请走到摩托车旁，再按 E 骑行':'请走到自行车旁，再按 E 骑车',1420);
  return false
 }
 const mode=slot.mode,trip=q.pickup?.mode===mode?q.pickup:null;
 const goal=trip?.goal||(!q.busWait&&!q.nav?.stroll&&!q.nav?.boarding?q.dest:null);
 callMenu(false);if(q.nav)stopRoute(true);
 hook.end();hook.release();hook.played();
 parked[mode]=null;q.beacon=0;q.pickup=q.afterPark=hiddenNear=null;
 q.roadsideScooter=mode===4?(slot.roadsideScooter?{...slot.roadsideScooter}:slot.color?{color:slot.color}:null):null;
 if(mode===2){
  const st=slot.carStyle||'suv';
  const meta=STREET_CAR_META[st]||STREET_CAR_META.suv;
  q.carStyle=st;q.carColor=slot.carColor||meta.defaultColor;q.carLabel=slot.carLabel||meta.label;q.sirenOn=false;
 }
 p.x=slot.x;p.z=slot.z;p.h=slot.h;
 setMode(mode,slot.heading);
 $('findRide').hidden=true;
 if(goal&&startRoute(goal,mode,!!trip?.auto))return true;
 hook.toast(mode===1?'骑上自行车 · W 踩踏，高速转向漂移积氮气，N 喷射氮气，R 翘头':mode===4?'骑上摩托车 · W 加速，高速转向/空格轻点漂移，N 喷射氮气，R 翘头':'已上车 · W 加速，高速转向/空格轻点漂移，N 喷射氮气，停稳后 Z 下车',2480);
 return true
}
function equipJetpack(quiet=false){
 const p=player,q=drive;
 if(p.climbing)return false;
 if(q.mode===5)return true;
 if(q.mode){
  if(!leaveRide(true,false)){
   if(!quiet)hook.toast('请先停车下车，再装备火箭背包',1650);
   return false
  }
 }
 if(hook.seated())hook.stand();
 if(q.nav?.stroll||q.nav?.boarding||q.busWait)stopRoute(true);
 callMenu(false);hook.end();hook.played();
 q.pickup=q.afterPark=hiddenNear=null;q.roadsideScooter=null;q.beacon=0;$('findRide').hidden=true;
 const startYaw=p.yaw;
 setMode(5,startYaw);
 resetJetpack(q.jetpack);
 const floor=groundHeight(p.x,p.z,p.h);
 p.h=floor+.35;p.air=true;
 q.jetpack.floor=floor;q.jetpack.altitude=.35;q.jetpack.airborne=true;q.jetpack.vy=2.6;q.jetpack.throttle=.65;
 if(!wantsChase())toggleView(true,true);
 chime(5);
 if(!quiet)hook.toast('已装备火箭背包 · Space 爬升 · C 下降 · Shift 加力 · Z 收起',2800);
 hook.dirty();return true
}
function completeJetpackDismount(quiet=false){
 const p=player,q=drive;
 let floor=groundHeight(p.x,p.z,p.h);
 // If landing directly over water/wall, shift gently to nearest clear ground spot
 if(hook.collides(p.x,p.z,floor,.34)){
  findSpot:for(let r=.6;r<=10;r+=.7)for(let k=0;k<16;k++){
   const tx=p.x+Math.sin(k*PI/8)*r,tz=p.z+Math.cos(k*PI/8)*r;
   const tf=groundHeight(tx,tz,floor);
   if(!hook.collides(tx,tz,tf,.34)){p.x=tx;p.z=tz;floor=tf;break findSpot}
  }
 }
 const yaw=p.yaw,pitch=clamp(p.pitch,-.95,.75);
 jetHeld.clear();
 resetJetpack(q.jetpack);
 jetpackSound(false,0,0,0);
 p.h=floor;p.vy=0;p.vx=0;p.vz=0;p.air=false;
 setMode(0,yaw);p.pitch=pitch;p.h=floor;
 if(!quiet)hook.toast('已收起火箭背包',1450);
 hook.dirty();return true
}
function dismountJetpack(quiet=false){
 const p=player,q=drive;
 const floor=groundHeight(p.x,p.z,p.h);
 const alt=Math.max(0,p.h-floor);
 if(alt<=2.2)return completeJetpackDismount(quiet);
 q.jetpack.landing=true;
 if(!quiet)hook.toast('正在安全降落…',1800);
 hook.dirty();return true
}
function leaveRide(quiet=false,keep=true){
 const p=player,q=drive;
 if(!q.mode)return true;
 if(q.mode===5)return dismountJetpack(quiet);
 if(q.mode===3)return leaveCoach(quiet);
 if(Math.abs(q.speed)>.28){hook.toast('请先按住空格刹车，停稳后再下车',1680);return false}
 const v=pose(q.mode,p,q.heading),landing=exitPlace(v,hook.collides);
 if(!landing){hook.toast('两侧没有落脚点，请挪开一点再下车',2050);return false}
 const goal=keep&&(q.dest||(q.afterPark&&dist(q.afterPark,p)<5?q.afterPark.goal:null));
 const yaw=p.yaw,pitch=p.pitch,road=closestRoad(v.x,v.z);
 v.road=road.e.name;v.edge=road.e.index;
 if(q.mode===1||q.mode===4)v.grade=q.cycle.grade;
 if(q.mode===2){v.carStyle=q.carStyle||'suv';v.carColor=q.carColor||'#354f68';v.carLabel=q.carLabel||'城市SUV';q.sirenOn=false}
 if(q.mode===4&&q.roadsideScooter){v.color=q.roadsideScooter.color;v.roadsideScooter={...q.roadsideScooter}}
 hook.release();stopRoute(true);q.afterPark=q.pickup=null;q.beacon=0;q.roadsideScooter=null;
 parked[v.mode]=v;hiddenNear=null;
 Object.assign(p,landing);setMode(0,yaw);p.pitch=pitch;
 if(goal)startRoute(goal,0,false);
 if(!quiet)hook.toast(goal?'已在车旁下车 · 步行前往'+goal.name:'已下车 · 车留在原处',1490);
 return true
}
export function changeRide(mode,quiet=false){
 if(player.climbing)return false;
 if(mode===undefined)return Boolean(drive.mode?leaveRide(quiet):callMenu());
 if(mode===0&&drive.scenic?.boarded)return Boolean(leaveCoach(quiet));
 if(!Number.isInteger(mode)||mode<0||mode>5||mode===3)return false;
 callMenu(false);
 if(!mode)return Boolean(leaveRide(quiet));
 if(mode===5)return Boolean(equipJetpack(quiet));
 return Boolean(summon(mode))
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
 if(q.mode===3&&(q.busLine||q.scenic?.boarded)){
  hook.toast('请先在站点下车，再选择新路线',1800);return false
 }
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
function busStopDestination(st){
 if(!st||!Number.isFinite(st.waitX)||!Number.isFinite(st.waitZ))return null;
 const x=st.waitX,z=st.waitZ;
 return {id:'bus-stop:'+st.id,name:st.name+'公交站',x,z,jump:{x,z},stop:st.remote?null:closestRoad(st.bayX,st.bayZ)}
}
function dispatchWait(wait,notify=false){
 const requested=requestBusDispatch(wait.lineId,wait.stopId,player);
 if(requested){
  wait.dispatch=requested;wait.state='waiting';
  if(notify)hook.toast('短候车 · '+busLineById(wait.lineId).short+' 进站停稳开门后按 E 上车',2050)
 }else if(notify)hook.toast('走到'+wait.stopName+'站牌旁，再按 Y 短候车',1700);
 return !!requested
}
function beginBusWait(line,st){
 const dest=busStopDestination(st);
 if(!dest)return false;
 const q=drive,p=player,d=dist(p,dest);
 const approach=!st.remote&&closestRoad(p.x,p.z).d<380&&
  (xfWalk(p,dest,hook.collides)||driveRoute(p,dest,0));
 // A distant or off-graph stop is a bearing only. Do not draw an invented
 // straight walking segment across buildings or water.
 const nav=approach&&!approach.remote?approach:
  {nodes:[],segments:[],length:d,stop:dest,footOnly:true};
 if(q.nav||q.busWait||q.beacon)stopRoute(true);
 hook.end();hook.played();callMenu(false);
 q.busLine=null;q.busDwell=0;q.busNext=null;q.beacon=0;q.pickup=q.afterPark=null;
 q.busWait={id:line.id,lineId:line.id,stopId:st.id,stopName:st.name,state:'walking',
  dispatch:null,simulated:true,markedAt:sim.time};
 markBusStop(q.busWait);
 nav.marker=dest.jump;
 Object.assign(q,{nav,dest,progress:0,remaining:Math.max(d,nav.length),auto:false,
  action:'步行至站牌',sign:'站',lastRoute:sim.time});
 const here=nearestBusStopStatus(p,q.busWait)?.waiting;
 if(here)dispatchWait(q.busWait);
 prevStatus='';updateMode();hook.dirty();
 hook.toast(here?'正在候车 · '+line.short+' 停稳开门后按 E 上车':
  '已标记'+line.short+' · 步行至'+st.name+'站牌，Y 短候车',2250);
 return true
}
function waitHud(){
 const q=drive,wait=q.busWait,p=player,line=busLineById(wait.lineId);
 const status=nearestBusStopStatus(p,wait),d=dist(p,q.dest);
 const here=status?.waiting&&!p.air&&!p.climbing&&Math.abs(p.h||0)<1.15;
 if(here&&wait.state!=='waiting'){
  if(dispatchWait(wait))hook.toast('已到'+wait.stopName+'站 · '+line.short+' 停稳开门后按 E 上车',2200)
 }else if(!here&&wait.state==='waiting'){
  cancelBusDispatch(wait.lineId,wait.stopId);
  wait.state='walking';wait.dispatch=null
 }
 const liveDist=status?.busDistance!=null?Math.round(status.busDistance):null;
 const liveEta=status?.busEtaSec!=null?status.busEtaSec:null;
 const txt=here?(status.boardable?'停稳开门 · E 上车':status.busDwelling?'已停靠 · 请靠近右侧车门':
   liveDist!=null?`${line.short}公交距本站 ${liveDist}m · 约 ${liveEta} 秒进站`:'Y 短候车'):'步行至站牌 · '+meters(d);
 const key=wait.lineId+wait.stopId+txt;
 if(key!==prevStatus){
  prevStatus=key;
  $('navTurn').textContent=here?txt:(wait.stopName+' · '+txt);
  $('navSub').textContent=here?(wait.stopName+'站 · '+line.name+' · 可点击加速进站'):(line.name+' · 到达站台后自动候车 · N 取消')
 }
 q.action=txt;q.remaining=here?0:d;
 if(q.nav.segments.length)q.progress=routeProgress(q.nav,p.x,p.z).progress;
 lastTick=sim.time
}
function pickupBus(bus){
 const panel=$('findRide'),mount=$('mountRide');
 panel.hidden=false;panel.classList.toggle('boardable',bus.boardable);
 panel.classList.add('ap-bus-wait');
 mount.hidden=!bus.boardable;$('rideRange').hidden=bus.boardable;$('ridePointer').hidden=true;
 if(bus.boardable){
  if(busFfBtnEl)busFfBtnEl.hidden=true;
  const text='乘坐'+bus.busLineShort+' · E 上车';
  if(mount.querySelector('span').textContent!==text){
   mount.querySelector('span').textContent=text;
   mount.querySelector('use').setAttribute('href','#i-coach')
  }
 }else{
  const lineShort=drive.busWait?(bus.busLineShort||busLineById(drive.busWait.lineId)?.short||'公交'):bus.lineNames.join(' / ');
  const canFf=Boolean((drive.busWait||bus.waiting)&&!bus.busDwelling&&bus.distance<=24);
  if(busFfBtnEl)busFfBtnEl.hidden=!canFf;
  let text;
  if(bus.busDwelling){
   text=`${bus.stopName} · ${lineShort} 已进站停靠 · 请靠近右侧车门`;
  }else if(bus.busDistance!=null&&(drive.busWait||bus.waiting)){
   const eta=bus.busEtaSec!=null?bus.busEtaSec:Math.max(1,Math.round(bus.busDistance/7));
   text=`${bus.busLineShort||lineShort}公交距本站 ${Math.round(bus.busDistance)}m · 约 ${eta} 秒进站`;
  }else{
   text=`${bus.stopName} · ${lineShort} · 选线候车`;
  }
  if($('rideRange').textContent!==text)$('rideRange').textContent=text
 }
}
function followFleet(bus){
 const q=drive,p=player,ride=q.busLine;
 if(!ride||!bus)return;
 const line=busLineById(ride.id),arrived=bus.here&&q.busDwell<=0;
 if(line&&!q.busLineColor)q.busLineColor=bus.color||line.color;
 const changed=q.nav!==bus.leg.nav;
 q.nav=bus.leg.nav;q.dest=bus.leg.toStop;
 q.busDwell=bus.dwell;q.busNext={dest:bus.next.toStop,index:bus.next.toIndex};
 q.progress=bus.progress;q.remaining=bus.remaining;
 q.signalInfo=bus.signal;q.heading=bus.yaw;q.speed=q.busPause?0:bus.speed;
 q.trip=Math.max(0,bus.odometer-ride.startMetres);
 ride.index=bus.here?bus.leg.toIndex:bus.leg.fromIndex;
 ride.stopId=bus.here?bus.leg.toStop.id:null;ride.doors=bus.doors;
 Object.assign(p,{x:bus.x,z:bus.z,h:bridgeLift(bus.x,bus.z),yaw:q.heading+q.look,
  vx:Math.sin(q.heading)*q.speed,vz:-Math.cos(q.heading)*q.speed,air:false,walking:false,run:false});
 if(ride.exitRequested&&!bus.exitRequested)setBusExitRequest(ride.vehicleId,true);
 if(arrived){
  q.approach=false;q.arrival=sim.time;
  if(!changed){
   chime(3);busArriveCue(q.dest.name,line.short);
   if(!ride.exitRequested)hook.toast('到站 · '+q.dest.name+' · Z 下车 / Y 发车',2200)
  }
 }else if(changed){
  q.approach=false;q.lastRoute=sim.time;busDepartCue(q.dest.name,line.short)
 }else if(!bus.here&&!q.approach&&bus.remaining<125){
  q.approach=true;chime(3);hook.toast('前方到站：'+q.dest.name+'，请下车的乘客提前做好准备',2600)
 }
 if(changed||arrived){prevStatus='';updateMode();hook.dirty()}
 if(ride.exitRequested&&bus.here&&(bus.doors||(bus.doorOpen||0)>=.42)){leaveCoach(false);return}
}
export function boardFleetBusAction(){
 if(drive.mode||player.air||player.climbing||hook.seated())return false;
 const q=drive,wait=q.busWait;
 const hit=boardNearbyBus(player,wait||{});
 if(!hit){if(wait?.state==='waiting')hook.toast('请在站牌旁等候，停稳开门后再按 E',1300);return false}
 const line=busLineById(hit.lineId),bus=passengerBus(hit.vehicleId);
 if(!line||!bus?.doors)return false;
 stopRoute(true);callMenu(false);hook.end();hook.release();hook.played();
 q.pickup=q.afterPark=hiddenNear=null;q.roadsideScooter=null;q.beacon=0;$('findRide').hidden=true;
 setMode(3,hit.yaw);q.auto=true;q.look=.112;
 q.busLine={id:line.id,vehicleId:hit.vehicleId,index:hit.stopIndex,startMetres:bus.odometer,exitRequested:false};
 q.busLineColor=bus.color||line.color;
 revealBus(hit.vehicleId,false);followFleet(bus);
 hook.toast('已登上'+line.short+' · 下一站 '+bus.next.toStop.name+' · Y 发车，E 看窗外',2050);
 hook.dirty();return true
}
export function startBusLine(id='city-ring',stopId=null){
 if(drive.mode||drive.scenic?.boarded||player.climbing||player.air||hook.seated()){
  hook.toast('请先下车或起身站稳，再选择公交线路');return false
 }
 const line=busServiceLines(player).find(q=>q.id===id);
 if(!line){hook.toast('这条线路暂未接入');return false}
 const st=stopId?line.stops.find(q=>q.id===stopId):line.nearest;
 if(!st){hook.toast('这条线路不经过该站');return false}
 return Boolean(beginBusWait(line,st))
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
 if(drive.busWait){dispatchWait(drive.busWait,true);hook.dirty();return}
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
  if(drive.busDwell>0&&drive.busLine){
   if(drive.busLine.exitRequested){hook.toast('已预约本站下车，请等车门打开',1300);return}
   departBus(drive.busLine.vehicleId);drive.busPause=false;
   hook.toast('发车前往 · '+drive.busNext.dest.name,1200);hook.dirty();return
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
 if(drive.mode===5){
  p.yaw=norm(p.yaw+dx*k);
  p.pitch=clamp(p.pitch-dy*k,-1.15,.65);
  drive.look=0;drive.turnTime=sim.time;
  return
 }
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
 if(drive.mode===5){
  chime(5);hook.toast('推进脉冲',650);return true
 }
 if(drive.mode===2&&drive.carStyle==='police'){
  drive.sirenOn=!drive.sirenOn;
  chime(2);
  hook.toast(drive.sirenOn?'巡逻警灯警笛已开启 · 周边车辆主动避让':'已关闭巡逻警灯警笛',1500);
  hook.dirty();return true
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
 if(drive.busWait||drive.busLine?.vehicleId)return;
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
 if(bus&&distLeft<125&&!q.approach){q.approach=true;chime(3);hook.toast('前方到站：'+q.dest.name+'，请下车的乘客提前做好准备',2500)}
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
export function driveStep(dt,ax,az,boost,brake,lookX,lookY,driftKey=false,jetInput=null){
 ax=clamp(ax,-1,1);az=clamp(az,-1,1);
 const p=player,q=drive,car=q.mode===2,moto=q.mode===4,bike=!car&&(q.mode===1||moto);
 const lastSpeed=q.speed,lastHeading=q.heading,prevX=p.x,prevZ=p.z;
 if(lookX||lookY)lookAtRoad(lookX*1.62,-lookY*1.056,dt);
 if(q.mode===5){
  const ascend=Boolean(jetInput?.ascend||brake);
  const descend=Boolean(jetInput?.descend||jetHeld.has('KeyC')||jetHeld.has('KeyQ'));
  const jetBoost=Boolean(jetInput?.boost||driftKey||boost||jetHeld.has('ControlLeft')||jetHeld.has('ControlRight'));
  const jp=jetpackStep(p,q,dt,{
   fwd:az,right:ax,ascend,descend,boost:jetBoost,lookYaw:p.yaw,lookPitch:p.pitch
  },groundHeight,hook.collides);
  q.speed=jp.speed;
  q.steer=ax;
  q.trip+=jp.stepDist||0;
  if(q.sport)q.sport.fovBoost=jp.fovBoost||0;
  motorSound(0,0);
  jetpackSound(true,jp.throttle,jp.boostBlend,jp.climb);
  if(jp.landedJustNow){completeJetpackDismount(false);return}
  if(jp.speed>.05||jp.airborne)hook.played();
  return
 }
 if(q.mode===3){
  if(!q.scenic?.boarded)busCabinStep(dt,ax,az);
  else if(ax||az)lookAtRoad(ax*1.68,-az,dt);
  if(q.pan!==null){
   const w=1-Math.exp(-dt*7.86);q.look+=(q.pan-q.look)*w;p.pitch+=(basePitch(3)-p.pitch)*w;
   if(Math.abs(q.look-q.pan)<.0005){q.look=q.pan;q.pan=null}
  }
  if(q.scenic?.boarded){
   if(q.auto&&!q.busPause){
    const dwelling=q.scenic.dwell>0;
    const pos=scenicStep(q.scenic,dt,{brake,look:q.window});
    if(pos){
     q.trip+=Math.hypot(pos.x-p.x,pos.z-p.z);
     p.x=pos.x;p.z=pos.z;p.h=groundHeight(p.x,p.z,p.h);
     q.heading=pos.yaw??q.heading;q.speed=q.scenic.speed;p.vx=0;p.vz=0
    }
    if(dwelling!==(q.scenic.dwell>0))updateMode()
   }else q.speed=0;
   p.yaw=q.heading+q.look;p.air=p.walking=p.run=false;
   return
  }
  if(q.busLine?.vehicleId){followFleet(passengerBus(q.busLine.vehicleId));return}
  if(q.auto&&!q.busPause&&q.nav)selfdrive(dt,boost);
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
  const sportMul=sportStep(q,dt,ax,az,braking,driftKey);
  const preCarSpeed=q.speed;
  const spin=car?carStep(q,dt,ax,az,boost||sportMul>1,braking,p,driftKey):pedalStep(q,dt,az,boost||sportMul>1,braking,home,driftKey);
  if(car&&!braking&&az>.05){
   const st=q.carStyle||'suv';
   if(st==='sports'){
    // Punchy supercar acceleration & higher top speed
    const extraTop=(boost||sportMul>1)?46:35.5;
    if(q.speed>0&&q.speed<extraTop){
     const dv=Math.max(0,q.speed-preCarSpeed);
     q.speed=Math.min(extraTop,q.speed+dv*.48+dt*2.4*az)
    }
   }else if(st==='police'){
    // Patrol pursuit tuning
    const extraTop=(boost||sportMul>1)?41:30.5;
    if(q.speed>0&&q.speed<extraTop){
     const dv=Math.max(0,q.speed-preCarSpeed);
     q.speed=Math.min(extraTop,q.speed+dv*.24+dt*1.15*az)
    }
   }else if(st==='pickup'||st==='van'){
    // Weighty torquey feel: strong low-end pull, modest top speed
    const heavyTop=st==='van'?21.5:25.0;
    if(q.speed>0&&q.speed<10){
     q.speed+=dt*(st==='pickup'?.95:.55)*az
    }else if(q.speed>heavyTop&&!((q.sport?.nitroTime||0)>0||(q.sport?.miniBoostTime||0)>0)){
     q.speed=Math.max(heavyTop,q.speed-dt*2.8)
    }
   }
  }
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
 if(q.mode===2){
  carFeedback(q,dt,lastSpeed,lastHeading,p.x-prevX,p.z-prevZ,brake||q.brake||q.autoBrake);
  q.stopLights=Boolean(q.stopLights||brake||q.brake||q.autoBrake);
 }
 if(bike){
  cycleStep(p,q,dt,lastSpeed,lastHeading,p.x-prevX,p.z-prevZ,az,brake||q.brake);
  q.stopLights=Boolean(brake||q.brake||(az<-.1&&q.speed>.2)||(q.cycle?.grip||0)>.22);
 }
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
 const gtaDt=lastGtaTickTime>=0&&sim.time>=lastGtaTickTime?clamp(sim.time-lastGtaTickTime,0,.08):.016;
 lastGtaTickTime=sim.time;
 gtaTrafficFrame(gtaDt,p,cam,q,sim,!hud||photoCameraActive());
 const activeFleetBus=q.mode===3&&q.busLine?.vehicleId?passengerBus(q.busLine.vehicleId):null;
 updateBusRouteStrip(hud,activeFleetBus);
 updateScenicGuideBar(hud);
 if(!q.mode&&!q.scenic?.boarded){
  const s=scenicHere();
  if(s?.position&&dist(p,s.position)<8&&sim.time-lastScenicHint>8){lastScenicHint=sim.time;hook.toast(scenicPrompt(s),2200)}
 }
 if(!q.mode&&!q.scenic?.boarded&&!q.nav&&!q.busWait&&!hook.seated()){
  if(roadsideScooterHere(2.9)&&sim.time-lastScooterHint>7){
   lastScooterHint=sim.time;hook.toast('靠近路边电瓶车 · 按 E 骑走',1900)
  }
 }
 if(q.nav?.stroll){
  if(sim.time-lastTick>.111)strollHud()
 }else if(!q.mode&&q.busWait){
  if(sim.time-lastTick>.11||sim.time<lastTick)waitHud()
 }else if(q.mode===3&&q.busLine){
  if(sim.time-lastTick>.11||sim.time<lastTick){
   const line=busLineById(q.busLine.id),sec=Math.ceil(q.busDwell);
   const txt=sec?'到站 · '+q.dest.name+' · '+sec+' 秒':
    '下一站 · '+q.dest.name+' · '+meters(q.remaining);
   const sub=sec?'下一站 '+q.busNext.dest.name+' · Z 下车 / Y 发车':
    q.busLine.exitRequested?'已预约下车 · 到站自动停靠开门':q.busPause?'暂停观景 · Y 继续':
    q.signalInfo?.waiting?'等候绿灯':'E 车窗 · Y 暂停 · Z 预约下车';
   const key=line.id+txt+sub;
   if(key!==prevStatus){
    prevStatus=key;$('navSign').textContent=sec?'停':'车';q.action=txt;
    $('navTurn').textContent=txt;$('navSub').textContent=line.short+' · '+sub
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
  const guided=q.nav.transfer||!!q.busWait&&q.nav.segments.length&&dist(p,q.dest)>15&&routeProgress(q.nav,p.x,p.z).d<7||q.nav.segments.some(s=>s.road.returnPath);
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
  const hudDt=sim.time>lastHudTime?Math.min(.1,sim.time-lastHudTime):.016;
  lastHudTime=sim.time;
  if(q.mode===5){
   const jp=q.jetpack||createJetpackState();
   const fuelPct=Math.round(clamp(jp.fuel??100,0,100));
   const altM=Math.round(Math.max(0,jp.altitude||0));
   const nitroBtn=$('rideNitro');
   nitroBtn.style.setProperty('--nitro',fuelPct+'%');
   nitroBtn.dataset.ready=String(fuelPct>=15);
   nitroBtn.dataset.boost=String(jp.boostBlend>.18);
   const meterTxt=fuelPct+'%';
   if($('nitroMeter').textContent!==meterTxt)$('nitroMeter').textContent=meterTxt;
   const altLabel=jp.landing?`降落 ${altM}m`:jp.boostBlend>.2?`加力 · ALT ${altM}m`:`ALT ${altM}m`;
   const altKind=jp.boostBlend>.2?'boost':jp.landing?'lean':'';
   const sportEl=$('rideSportState');
   if(sportEl.textContent!==altLabel)sportEl.textContent=altLabel;
   if((sportEl.dataset.kind||'')!==altKind)sportEl.dataset.kind=altKind;
   if(hud)updateSpeedHud(q,hudDt,sim.time);else hideSpeedHud();
   jetpackSound(true,jp.throttle,jp.boostBlend,jp.climb);
   return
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
  if(hud&&(q.mode===1||q.mode===2||q.mode===4))updateSpeedHud(q,hudDt,sim.time);
  else hideSpeedHud();
  motorSound(q.mode,q.speed,q.mode===2?q.car:q.cycle,{...sport,scenic:!!q.scenic?.boarded})
 }else{hideSpeedHud();jetpackSound(false,0,0,0)}
}
export function transitState(){
 const q=drive;
 const signal=q.auto&&q.signalInfo?{...q.signalInfo}:null;
 const bLine=q.busLine?busLineById(q.busLine.id):null;
 const isJet=q.mode===5;
 const jp=q.jetpack;
 return {mode:isJet?'jetpack':modeName(),...(q.mode===2?{carStyle:q.carStyle||'suv',carLabel:q.carLabel||'城市SUV',sirenOn:!!q.sirenOn}:{}),gtaHeat:gtaHeatState(),...(isJet?{altitude:+(jp?.altitude||0).toFixed(2),jetpack:{altitude:+(jp?.altitude||0).toFixed(2),fuel:Math.round(jp?.fuel??100),airborne:!!jp?.airborne,boosting:!!jp?.boosting,landing:!!jp?.landing,throttle:+(jp?.throttle||0).toFixed(2)}}:{}),picker:!$('callRide').hidden,parked:parked.filter(Boolean).map(v=>parkedInfo(player,v,hook.collides)),pickup:q.pickup?{mode:q.pickup.mode,destination:q.pickup.goal?.name||null,auto:q.pickup.auto}:null,signal,...(q.mode===1||q.mode===4?{cycling:cyclingState(q)}:q.mode===2?{car:carState(q)}:{}),sport:sportState(q),kmh:+(q.speed*3.6).toFixed(2),trip:+q.trip.toFixed(1),heading:+(norm(q.heading)*180/PI).toFixed(1),steer:+q.steer.toFixed(2),cruise:q.auto&&!q.busPause,busLine:q.busLine&&bLine?{id:q.busLine.id,vehicleId:q.busLine.vehicleId,index:q.busLine.index,stopId:q.busLine.stopId,doors:q.busLine.doors,exitRequested:q.busLine.exitRequested,name:bLine.name,color:bLine.color,stopCount:bLine.stops.length,dwell:+q.busDwell.toFixed(2),nextStop:q.busNext?.dest?.name||null,simulated:true}:null,busWait:q.busWait?{...q.busWait,status:nearestBusStopStatus(player,{lineId:q.busWait.lineId,stopId:q.busWait.stopId}),simulated:true}:null,busServices:busServiceLines(player),gameClock:{source:'game-simulation',minutes:Number.isFinite(sim.clockMinutes)?sim.clockMinutes:560},scenic:q.scenic?scenicState(q.scenic):null,passenger:q.mode===3?{paused:q.busPause,window:q.window,look:+q.look.toFixed(3),x:+q.busCabin.x.toFixed(3),z:+q.busCabin.z.toFixed(3),seated:!!q.busCabin.seated,deck:q.busCabin.deck||0}:null,route:q.nav?{name:q.dest.name,total:Math.round(q.nav.length),remaining:Math.max(0,Math.round(q.remaining)),action:q.action,...(q.nav.stroll?{stroll:q.nav.stroll,next:nextOnFoot(q.nav,q.progress).name,paused:!q.auto}:{})}:null}
}






