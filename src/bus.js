// Original sightseeing & double-decker city bus interior.
// Coordinates are relative to the passenger's eye on the first row (facing -Z).
// All windows and the 2nd-floor panoramic viewing deck open directly to the live city.
import {T,scene,sim,mats,canvas,material,box,beam,quad,face,chunkGroup,shade} from './gfx.js';
import {PI,TAU,clamp} from './layout.js';
import {F,nightPaint} from './urbanPaint.js';
import {busLineById} from './busRoutes.js';
import {person} from './peopleRig.js';
import {roadPitch} from './defengGrade.js';
import {setBusExitRequest} from './busFleet.js';
import {chime} from './audio.js';

let cabin,screen,displayKey='';
let lowerRoofHatch,lowerRearRightSeats,upperDeckBase,upperCanopy,upperOpenAir;
let steeringRig=null,driverActor=null,passengerActors=[];
let cardLedMat=null,bellLedMats=[];
let validatorRig=null,validatorLcdCtx=null,validatorLcdTex=null,validatorLcdKey='';
let validatorScreenMode='idle',validatorScreenTimer=0,validatorLastDelta=0;
let cardAnimTimer=0,cardFlashTimer=0,bellFlashTimer=0;
let validatorAudioCtx=null;
let lastFrameTime=0,prevHeading=null,prevSpeed=0,smoothSteer=0,smoothAccel=0;
let busPromptEl=null,busToastEl=null,busToastTimer=null,lastPromptKey='',activePromptTarget=null,activeHook=null,activeQ=null;

// =========================================================================
// Persistent 「大丰市民交通卡」 Fare State & Authentic Validator Audio
// =========================================================================
const CARD_STORAGE_KEY='df.citizencard.v1';
const BUS_FARE=2.00;
const CARD_TOPUP_AMOUNT=20.00;
const CARD_ANIM_DUR=0.65;
let boardingSeq=0,tourBoardingSeq=1;

const roundYuan=v=>Math.round((Number(v)||0)*100)/100;
const formatYuan=v=>roundYuan(v).toFixed(2);

function defaultCitizenCard(){
 return {balance:30.00,rides:0,totalSpent:0,lastPaidTripKey:'',history:[]};
}

function loadCitizenCard(){
 const base=defaultCitizenCard();
 try{
  if(typeof localStorage==='undefined')return base;
  const raw=localStorage.getItem(CARD_STORAGE_KEY);
  if(!raw)return base;
  const parsed=JSON.parse(raw);
  if(!parsed||typeof parsed!=='object')return base;
  return {
   balance:Number.isFinite(Number(parsed.balance))&&Number(parsed.balance)>=0?roundYuan(parsed.balance):base.balance,
   rides:Number.isInteger(parsed.rides)&&parsed.rides>=0?parsed.rides:0,
   totalSpent:Number.isFinite(Number(parsed.totalSpent))&&Number(parsed.totalSpent)>=0?roundYuan(parsed.totalSpent):0,
   lastPaidTripKey:typeof parsed.lastPaidTripKey==='string'?parsed.lastPaidTripKey:'',
   history:Array.isArray(parsed.history)?parsed.history.slice(0,30):[]
  };
 }catch{
  return base;
 }
}

function saveCitizenCard(state){
 try{
  if(typeof localStorage==='undefined')return;
  localStorage.setItem(CARD_STORAGE_KEY,JSON.stringify({
   balance:roundYuan(state.balance),
   rides:Math.max(0,Math.floor(state.rides||0)),
   totalSpent:roundYuan(state.totalSpent),
   lastPaidTripKey:String(state.lastPaidTripKey||''),
   history:Array.isArray(state.history)?state.history.slice(0,30):[]
  }));
 }catch{}
}

const citizenCard=loadCitizenCard();

export function getCitizenCardState(){
 return {
  balance:roundYuan(citizenCard.balance),
  rides:citizenCard.rides,
  totalSpent:roundYuan(citizenCard.totalSpent),
  lastPaidTripKey:citizenCard.lastPaidTripKey,
  history:citizenCard.history.slice()
 };
}

function getTripKey(q){
 if(q?.busLine){
  if(!q.busLine._cardTripKey){
   boardingSeq+=1;
   const id=q.busLine.id||'city';
   const vid=q.busLine.vehicleId||'coach';
   const sm=Math.round(q.busLine.startMetres||0);
   q.busLine._cardTripKey=`${id}:${vid}:${sm}:${boardingSeq}`;
  }
  return q.busLine._cardTripKey;
 }
 return `tour:${tourBoardingSeq}:${q?.dest?.id||q?.dest?.name||'roam'}`;
}

function isTripPaid(q){
 const key=getTripKey(q);
 return !!key&&citizenCard.lastPaidTripKey===key;
}

function currentRouteMeta(q){
 const line=q?.busLine?busLineById(q.busLine.id):null;
 const route=line?(line.short||line.name.split('·')[0].trim()):'大丰观光专车';
 const stop=q?.dest?.name||(line&&line.stops?.[q.busLine?.index||0])||'大丰城区';
 return {route,stop};
}

function playValidatorBeep(kind='ok'){
 try{
  if(typeof document!=='undefined'&&document.hidden)return;
  const AC=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
  if(!AC){chime(kind==='low'?2:1);return}
  if(!validatorAudioCtx)validatorAudioCtx=new AC();
  if(validatorAudioCtx.state==='suspended')validatorAudioCtx.resume().catch(()=>{});
  const ctx=validatorAudioCtx;
  const t=ctx.currentTime+0.005;
  // Authentic municipal transit IC card validator dual-tone patterns.
  const seq=kind==='ok'
   ?[[2080,0,0.085,0.11,'triangle'],[2640,0.092,0.135,0.12,'sine']]
   :kind==='repeat'
    ?[[1760,0,0.095,0.085,'sine']]
    :kind==='low'
     ?[[620,0,0.12,0.11,'sawtooth'],[460,0.14,0.18,0.11,'sawtooth']]
     :[[880,0,0.08,0.09,'sine'],[1174.66,0.085,0.09,0.095,'sine'],[1567.98,0.175,0.16,0.10,'sine']];
  for(const [freq,delay,dur,vol,type] of seq){
   const osc=ctx.createOscillator();
   const gain=ctx.createGain();
   osc.type=type;
   osc.frequency.setValueAtTime(freq,t+delay);
   gain.gain.setValueAtTime(0.0001,t+delay);
   gain.gain.linearRampToValueAtTime(vol,t+delay+0.006);
   gain.gain.exponentialRampToValueAtTime(0.0001,t+delay+dur);
   osc.connect(gain);
   gain.connect(ctx.destination);
   osc.start(t+delay);
   osc.stop(t+delay+dur+0.015);
  }
 }catch{
  chime(1);
 }
}

export function topUpCitizenCard(amount=CARD_TOPUP_AMOUNT,hook=activeHook,q=activeQ){
 const add=roundYuan(Math.max(1,Number(amount)||CARD_TOPUP_AMOUNT));
 citizenCard.balance=roundYuan(citizenCard.balance+add);
 const {route,stop}=currentRouteMeta(q);
 citizenCard.history.unshift({
  type:'topup',
  amount:add,
  balanceAfter:citizenCard.balance,
  route,
  stop,
  time:Date.now()
 });
 if(citizenCard.history.length>30)citizenCard.history.length=30;
 saveCitizenCard(citizenCard);
 validatorScreenMode='topup';
 validatorScreenTimer=2.2;
 validatorLastDelta=add;
 cardFlashTimer=1.8;
 playValidatorBeep('topup');
 showBusFeedback(hook,`大丰市民卡充值成功 +¥${formatYuan(add)} · 当前余额 ¥${formatYuan(citizenCard.balance)}`,2400);
 if(q)updateBusPromptUi(q);
 return citizenCard.balance;
}

function tapCitizenCard(q,hook){
 const tripKey=getTripKey(q);
 const {route,stop}=currentRouteMeta(q);
 cardAnimTimer=CARD_ANIM_DUR;
 cardFlashTimer=1.9;

 if(citizenCard.lastPaidTripKey===tripKey){
  validatorScreenMode='repeat';
  validatorScreenTimer=2.0;
  playValidatorBeep('repeat');
  showBusFeedback(hook,`本趟已刷卡扣费（余额 ¥${formatYuan(citizenCard.balance)}）`,2200);
  updateBusPromptUi(q);
  return true;
 }

 if(citizenCard.balance<BUS_FARE){
  validatorScreenMode='low';
  validatorScreenTimer=2.5;
  playValidatorBeep('low');
  showBusFeedback(hook,`大丰市民卡余额不足（当前 ¥${formatYuan(citizenCard.balance)}，票价 ¥${formatYuan(BUS_FARE)}），请点击「充值 ¥20」`,2800);
  updateBusPromptUi(q);
  return true;
 }

 citizenCard.balance=roundYuan(citizenCard.balance-BUS_FARE);
 citizenCard.rides+=1;
 citizenCard.totalSpent=roundYuan(citizenCard.totalSpent+BUS_FARE);
 citizenCard.lastPaidTripKey=tripKey;
 citizenCard.history.unshift({
  type:'fare',
  amount:-BUS_FARE,
  balanceAfter:citizenCard.balance,
  route,
  stop,
  tripKey,
  time:Date.now()
 });
 if(citizenCard.history.length>30)citizenCard.history.length=30;
 saveCitizenCard(citizenCard);

 validatorScreenMode='paid';
 validatorScreenTimer=2.5;
 validatorLastDelta=-BUS_FARE;
 playValidatorBeep('ok');
 showBusFeedback(hook,`嘀！刷卡成功 -¥${formatYuan(BUS_FARE)} · ${route} · 余额 ¥${formatYuan(citizenCard.balance)}`,2500);
 updateBusPromptUi(q);
 return true;
}

// Lower & upper deck seated camera anchors (cabin local x, z).
const BUS_SEATS=[[-.72,-.15],[-.72,.62],[-.72,1.39],[-.72,2.16],[-.72,5.35],[.02,5.35]];
const UPPER_SEATS=[[-1.18,-1.18],[-.26,-1.18],[-1.18,-.22],[-.26,-.22],[-1.18,.74],[-.26,.74],[-1.18,1.70],[-.72,5.24]];
const UPPER_DECK_Y=1.95;
const STAND_LIFT=.24;
const FLOOR_Y=-1.165;
const WHEEL_POS=new T.Vector3(-1.40,-0.31,-1.46);
const WHEEL_TILT=-0.68;
const WHEEL_RADIUS=0.205;

export const busSeatList=BUS_SEATS;
export const busUpperSeatList=UPPER_SEATS;

export function isDoubleDecker(q){
 const id=q?.busLine?.id||'';
 return id==='park-flower'||id==='grand-tour';
}
function isOpenTopBus(q){
 return (q?.busLine?.id||'')==='grand-tour';
}

function ensureCabinState(q){
 if(!q?.busCabin)return null;
 const b=q.busCabin;
 if(typeof b.deck!=='number')b.deck=0;
 if(typeof b.vx!=='number')b.vx=0;
 if(typeof b.vz!=='number')b.vz=0;
 if(typeof b.walkPhase!=='number')b.walkPhase=0;
 if(typeof b.leanX!=='number')b.leanX=0;
 if(typeof b.leanZ!=='number')b.leanZ=0;
 if(typeof b.targetY!=='number')b.targetY=(b.deck?UPPER_DECK_Y:0)+(b.seated?0:STAND_LIFT);
 if(typeof b.targetX!=='number')b.targetX=b.x||0;
 if(typeof b.targetZ!=='number')b.targetZ=b.z||0;
 if(typeof b.gliding!=='boolean')b.gliding=false;
 if(typeof b._stepStamp!=='number')b._stepStamp=-1;
 return b;
}

function deckTargetY(b){
 return (b.deck?UPPER_DECK_Y:0)+(b.seated?0:STAND_LIFT);
}

function seatsForDeck(deck){
 return deck?UPPER_SEATS:BUS_SEATS;
}

function clampCabinPos(x,z,deck,doubleDecker){
 if(deck){
  // Airy 2nd-floor panoramic viewing deck; keep clear of stairwell void on right rear.
  let nx=clamp(x,-1.52,.14);
  let nz=clamp(z,-1.55,5.32);
  if(nz>2.88&&nz<5.02&&nx>-.36){
   if(nz<3.12)nz=2.88;
   else nx=-.36;
  }
  return [nx,nz];
 }
 // Lower deck walkable aisle + front card validator + middle-door standing bay.
 let maxX=doubleDecker&&z>2.92?-.32:.22;
 let nx=clamp(x,-1.04,maxX);
 let nz=clamp(z,-.52,5.52);
 if(nz<-.15&&nx<-.74)nx=-.74;
 return [nx,nz];
}

function showBusFeedback(hook,msg,ms=2400){
 if(hook?.toast){hook.toast(msg,ms);return}
 ensureBusUi();
 if(busToastEl){
  busToastEl.textContent=msg;
  busToastEl.hidden=false;
  busToastEl.dataset.open='1';
  if(busToastTimer)clearTimeout(busToastTimer);
  busToastTimer=setTimeout(()=>{
   if(busToastEl){busToastEl.dataset.open='0';busToastEl.hidden=true}
  },ms);
 }
}

export function busCabinToggle(q,hook){
 const b=ensureCabinState(q);if(!b)return false;
 if(hook)activeHook=hook;
 if(b.seated){
  b.seated=false;b.seatId=-1;b.targetY=deckTargetY(b);b.gliding=false;
  const msg=b.deck?'已起身 · 二层观景台自由走动 · Q 坐下':'已起身 · WASD 车厢内走动 · Q 坐下';
  showBusFeedback(hook,msg,1400);
 }else{
  const list=seatsForDeck(b.deck);
  let best=0,bd=Infinity;
  list.forEach((s,i)=>{const d=(s[0]-b.x)**2+(s[1]-b.z)**2;if(d<bd){bd=d;best=i}});
  b.seatId=best;b.seated=true;b.targetX=list[best][0];b.targetZ=list[best][1];
  b.targetY=deckTargetY(b);b.gliding=true;b.vx=0;b.vz=0;
  showBusFeedback(hook,b.deck?'已在二层全景观景座就座 · 按 Q 起身':'已就座 · 按 Q 起身或 WASD 走动',1500);
 }
 return true;
}

export function busSeatCycle(q,hook){
 const b=ensureCabinState(q);if(!b)return false;
 if(hook)activeHook=hook;
 const list=seatsForDeck(b.deck);
 const i=((b.seatId??-1)+1+list.length)%list.length,s=list[i];
 b.seated=true;b.seatId=i;b.targetX=s[0];b.targetZ=s[1];b.targetY=deckTargetY(b);
 b.gliding=true;b.vx=0;b.vz=0;
 showBusFeedback(hook,b.deck?'已切换二层观景座 · E 再换位':'已切换观景座 · E 再换位',950);
 return true;
}

export function busDeckToggle(q,hook){
 const b=ensureCabinState(q);if(!b)return false;
 if(hook)activeHook=hook;
 if(!isDoubleDecker(q)){
  showBusFeedback(hook,'当前为单层公交 · 乘坐 3路 / 5路 可登双层全景观景台',1700);
  return false;
 }
 b.deck=b.deck?0:1;
 b.vx=0;b.vz=0;
 if(b.deck){
  // Glide smoothly onto the panoramic upper deck front viewing zone.
  if(b.seated){
   b.seatId=0;b.targetX=UPPER_SEATS[0][0];b.targetZ=UPPER_SEATS[0][1];
  }else{
   b.seatId=-1;b.targetX=-.72;b.targetZ=.45;
  }
  b.targetY=deckTargetY(b);b.gliding=true;
  chime(2);
  showBusFeedback(hook,'已登上双层巴士二层全景观景台 · 视野开阔',2000);
 }else{
  if(b.seated){
   b.seatId=0;b.targetX=BUS_SEATS[0][0];b.targetZ=BUS_SEATS[0][1];
  }else{
   b.seatId=-1;b.targetX=-.66;b.targetZ=2.55;
  }
  b.targetY=deckTargetY(b);b.gliding=true;
  chime(1);
  showBusFeedback(hook,'已回到一层车厢',1500);
 }
 return true;
}

export function busCabinStep(q,dt,ax,az,hook){
 const b=ensureCabinState(q);if(!b)return;
 if(hook)activeHook=hook;
 const stepDt=clamp(Number(dt)||0,0,.08);
 if(stepDt<=0)return;
 b._stepStamp=sim.time;
 const dd=isDoubleDecker(q);
 if(!dd&&b.deck){b.deck=0;b.targetY=deckTargetY(b)}

 const hasInput=Math.abs(ax)>.02||Math.abs(az)>.02;
 if(hasInput){
  if(b.seated){
   b.seated=false;b.seatId=-1;b.targetY=deckTargetY(b);b.gliding=false;
   showBusFeedback(hook,b.deck?'已起身 · 二层观景台自由走动':'已起身 · WASD 车厢内走动',1000);
  }
  b.gliding=false;
  const look=q.look||0;
  const si=Math.sin(look),co=Math.cos(look);
  // Camera-relative horizontal movement inside the bus cabin (cabin forward is -Z, right is +X).
  let ix=ax*co+az*si;
  let iz=ax*si-az*co;
  const mag=Math.hypot(ix,iz)||1;
  const walkSpeed=b.deck?1.95:1.85;
  const tvx=(ix/mag)*walkSpeed*Math.min(1,Math.hypot(ax,az));
  const tvz=(iz/mag)*walkSpeed*Math.min(1,Math.hypot(ax,az));
  const accelRate=1-Math.exp(-stepDt*12.5);
  b.vx+=(tvx-b.vx)*accelRate;
  b.vz+=(tvz-b.vz)*accelRate;
 }else{
  const damp=Math.exp(-stepDt*10.5);
  b.vx*=damp;b.vz*=damp;
  if(Math.hypot(b.vx,b.vz)<.008){b.vx=0;b.vz=0}
 }

 // Smooth glide when taking a seat, cycling seats, or climbing between decks.
 if(b.gliding){
  const gw=1-Math.exp(-stepDt*7.5);
  b.x+=(b.targetX-b.x)*gw;
  b.z+=(b.targetZ-b.z)*gw;
  if(Math.hypot(b.targetX-b.x,b.targetZ-b.z)<.006){
   b.x=b.targetX;b.z=b.targetZ;b.gliding=false;
  }
 }else{
  const [nx,nz]=clampCabinPos(b.x+b.vx*stepDt,b.z+b.vz*stepDt,b.deck,dd);
  if(Math.abs(nx-(b.x+b.vx*stepDt))>.0005)b.vx*=.2;
  if(Math.abs(nz-(b.z+b.vz*stepDt))>.0005)b.vz*=.2;
  b.x=nx;b.z=nz;
 }

 // Subtle inertial body lean from bus steering & longitudinal acceleration/braking.
 const inertiaScale=b.seated?.32:1;
 const targetLeanX=clamp(-smoothSteer*.042*inertiaScale,-.05,.05);
 const targetLeanZ=clamp(smoothAccel*.014*inertiaScale,-.04,.04);
 const lw=1-Math.exp(-stepDt*6.5);
 b.leanX+=(targetLeanX-b.leanX)*lw;
 b.leanZ+=(targetLeanZ-b.leanZ)*lw;

 // Silky height interpolation (sitting <-> standing <-> upper panoramic deck).
 b.targetY=deckTargetY(b);
 const yRate=Math.abs(b.targetY-b.y)>.6?5.4:9.2;
 b.y+=(b.targetY-b.y)*(1-Math.exp(-stepDt*yRate));
 if(Math.abs(b.targetY-b.y)<.001)b.y=b.targetY;

 // Natural walking head-bob + gentle bus ride sway.
 const moveSpeed=Math.hypot(b.vx,b.vz);
 if(moveSpeed>.04&&!b.seated){
  b.walkPhase+=stepDt*(5.6+moveSpeed*3.1);
  const strideBob=Math.sin(b.walkPhase*2)*.017*clamp(moveSpeed/1.6,0,1);
  const breathBob=Math.sin(sim.time*2.1)*.0025;
  b.bob+=(strideBob+breathBob-b.bob)*(1-Math.exp(-stepDt*14));
 }else{
  const rideVibe=clamp(Math.abs(q.speed||0)*.08,0,1)*Math.sin(sim.time*5.8)*.0022;
  const idleBob=Math.sin(sim.time*1.9)*.002+rideVibe+Math.abs(b.leanX)*.06;
  b.bob+=(idleBob-b.bob)*(1-Math.exp(-stepDt*8));
 }
}

// Authentic warm & witty Dafeng bus passenger lines (18 lines across 3 local passengers).
const PASSENGER_ROSTER=[
 {
  id:'auntie-wang',name:'王阿姨',role:'买菜归来的热心邻里',female:true,
  seatX:-1.66,seatZ:1.06,palette:['#c86d51','#384b61'],faceSlot:0,scale:.98,
  poseStyle:'windowLeft',
  lines:[
   '王阿姨：小伙子站稳扶好哦，前面转弯师傅开得稳当得很！',
   '王阿姨：刚从大润发买了点鲜虾和青菜，晚饭烧个大丰老味道。',
   '王阿姨：你要去荷兰花海啊？郁金香开起来那叫一个好看，记得多拍两张！',
   '王阿姨：这几年大丰公交越来越干净了，空调足，坐着比开车还舒服。',
   '王阿姨：恒达那边新开了家早茶店，鱼汤面鲜得眉毛都要掉下来啦！',
   '王阿姨：刷卡机就在前门旁边，市民卡一嘀就行，方便得很咧。'
  ]
 },
 {
  id:'xiao-chen',name:'小陈',role:'爱拍照的大丰青年',female:false,
  seatX:.18,seatZ:1.83,palette:['#3c7a72','#2f3d4d'],faceSlot:0,scale:.95,
  poseStyle:'windowRight',
  lines:[
   '小陈：靠窗这排光线绝了！等下经过人民桥和银杏湖，随手一拍都是大片。',
   '小陈：坐 3 路或者 5 路一定要上二层前排，俯瞰大丰街景简直像开宽屏！',
   '小陈：刚才在吾悦广场喝了杯海盐拿铁，准备去图书馆二楼吹空调看书。',
   '小陈：我跟你说，黄昏时候坐公交穿过幸福西大街，晚霞打在车窗上超治愈。',
   '小陈：听说麋鹿园那边最近小鹿特别亲人，周末我也打算坐 5 路去逛一圈。',
   '小陈：前面那站要下车记得提前按一下扶手上的下车铃，叮咚一声特别解压。'
  ]
 },
 {
  id:'uncle-lin',name:'林大爷',role:'熟门熟路的老大丰',female:false,
  seatX:-1.66,seatZ:3.38,palette:['#5f6f52','#3c4149'],faceSlot:1,scale:.95,
  poseStyle:'relaxed',
  lines:[
   '林大爷：哈哈，我在这条线上坐了二十来年公交，哪棵银杏树啥时候黄我都门儿清！',
   '林大爷：丰中门口放学那会儿最热闹，一帮孩子笑嘻嘻的，看着就精神。',
   '林大爷：大丰这地方空气好、水土养人，连公交车开过湿地公园都带着青草味。',
   '林大爷：别光低头看手机呀，抬头瞧瞧外面施耐庵公园和水浒街，老有韵味了！',
   '林大爷：以前哪有这么宽敞的新能源双层大巴，现在老年人坐车还能看风景，美滋滋！',
   '林大爷：要是坐过站也别急，大丰城里转一圈都是风景，当免费兜风啦！'
  ]
 }
];

const BELL_SPOTS=[
 {x:-.56,z:.83,deck:0},{x:.35,z:1.48,deck:0},{x:-.56,z:2.99,deck:0},
 {x:.35,z:3.72,deck:0},{x:-.56,z:5.02,deck:0},
 {x:-.74,z:-1.62,deck:1},{x:-.30,z:2.88,deck:1}
];
const CARD_SPOT={x:-.24,z:-1.05,deck:0};
const STAIR_SPOTS=[{x:.06,z:3.18,deck:0},{x:-.12,z:4.65,deck:1}];

export function busCabinPromptState(q){
 const b=q?.busCabin;if(!b)return null;
 const deck=b.deck?1:0;
 const dd=isDoubleDecker(q);
 const px=b.x||0,pz=b.z||0;
 const candidates=[];

 if(deck===0){
  const dCard=Math.hypot(px-CARD_SPOT.x,pz-CARD_SPOT.z);
  if(dCard<1.48){
   const paid=isTripPaid(q);
   const balStr=formatYuan(citizenCard.balance);
   const low=!paid&&citizenCard.balance<BUS_FARE;
   candidates.push({
    kind:'card',
    dist:dCard-.18,
    paid,
    low,
    title:low?'大丰市民卡 · 余额不足':'大丰市民卡刷卡机',
    sub:paid?`本趟已支付 · 余额 ¥${balStr}`:`票价 ¥${formatYuan(BUS_FARE)} · 市民卡余额 ¥${balStr}`,
    action:paid?'轻触查验':`刷卡 ¥${formatYuan(BUS_FARE)}`
   });
  }

  for(let i=0;i<PASSENGER_ROSTER.length;i++){
   const p=PASSENGER_ROSTER[i];
   const d=Math.hypot(px-p.seatX,pz-p.seatZ);
   if(d<1.52)candidates.push({kind:'passenger',idx:i,dist:d-.06,title:'车厢乘客 · '+p.name,sub:p.role,action:'聊两句'});
  }
 }

 let bestBell=Infinity;
 for(const bell of BELL_SPOTS){
  if(bell.deck!==deck)continue;
  const d=Math.hypot(px-bell.x,pz-bell.z);
  if(d<bestBell)bestBell=d;
 }
 if(bestBell<1.12){
  candidates.push({kind:'bell',dist:bestBell,title:'下车铃',sub:q.busLine?.exitRequested?'已预约下站停靠':'按响提示司机靠边停靠',action:'按下车铃'});
 }

 if(dd){
  const st=STAIR_SPOTS[deck];
  const dStair=Math.hypot(px-st.x,pz-st.z);
  if(dStair<1.55){
   candidates.push({
    kind:'deck',dist:dStair-.12,
    title:deck?'返回一层车厢':'双层巴士二层全景观景台',
    sub:deck?'经楼梯回到一层':'上楼俯瞰大丰全景街景',
    action:deck?'回到一层':'登上二层'
   });
  }
 }

 if(!candidates.length)return null;
 candidates.sort((a,c)=>a.dist-c.dist);
 return candidates[0];
}

export function busCabinInteract(q,hook){
 const b=ensureCabinState(q);if(!b)return false;
 if(hook)activeHook=hook;
 const target=busCabinPromptState(q);

 if(target?.kind==='card'){
  return tapCitizenCard(q,hook);
 }
 if(target?.kind==='bell'){
  bellFlashTimer=2.8;
  chime(3);
  if(q.busLine){
   q.busLine.exitRequested=true;
   if(q.busLine.vehicleId)setBusExitRequest(q.busLine.vehicleId,true);
  }
  showBusFeedback(hook,'叮咚！已按响下车铃，下站靠边停靠',2200);
  return true;
 }
 if(target?.kind==='passenger'){
  const idx=target.idx;
  const p=PASSENGER_ROSTER[idx];
  const actor=passengerActors[idx];
  if(actor){
   actor.talkTimer=4.2;
   actor.lineIndex=((actor.lineIndex??-1)+1)%p.lines.length;
  }
  const line=p.lines[actor?actor.lineIndex:0];
  chime(2);
  showBusFeedback(hook,line,3200);
  return true;
 }
 if(target?.kind==='deck'){
  return busDeckToggle(q,hook);
 }

 // Generous fallback: if on lower deck near front door, tap the citizen card validator directly.
 if(!b.deck&&(b.z||0)<.35){
  return tapCitizenCard(q,hook);
 }
 showBusFeedback(hook,'走近刷卡机、下车铃或车厢乘客即可互动',1500);
 return false;
}

// Apple DESIGN.md frosted light glass contextual pill & fallback toast (zero dark panels, zero emojis).
function ensureBusUi(){
 if(typeof document==='undefined')return;
 if(!document.getElementById('ap-bus-cabin-styles')){
  const style=document.createElement('style');
  style.id='ap-bus-cabin-styles';
  style.textContent=`
   #apBusInteractPill{
    position:fixed;left:50%;bottom:calc(226px + env(safe-area-inset-bottom,0px));
    transform:translateX(-50%);z-index:7;pointer-events:auto;user-select:none;-webkit-user-select:none;
    display:inline-flex;align-items:center;gap:10px;padding:6px 8px 6px 14px;
    max-width:calc(100vw - 32px);
    background:rgba(255,255,255,0.88);color:#1d1d1f;
    border:1px solid rgba(0,0,0,0.08);border-radius:999px;
    box-shadow:0 8px 26px rgba(0,0,0,0.10);
    backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
    font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
   }
   #apBusInteractPill[hidden]{display:none!important}
   #hud.photoHidden #apBusInteractPill,#hud.photoHidden #apBusCabinToast{display:none!important}
   .ap-bus-pill-copy{display:flex;align-items:baseline;gap:8px;min-width:0}
   .ap-bus-pill-title{font-size:13px;font-weight:600;color:#1d1d1f;white-space:nowrap}
   .ap-bus-pill-sub{font-size:12px;font-weight:500;color:#6e6e73;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px;font-variant-numeric:tabular-nums}
   .ap-bus-pill-btn{
    display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 13px;
    border:none;border-radius:999px;background:#0066cc;color:#ffffff;
    font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;
    transition:background .15s ease,transform .12s ease;font-family:inherit;
   }
   .ap-bus-pill-btn:hover{background:#0052a3}
   .ap-bus-pill-btn:active{transform:scale(0.97)}
   .ap-bus-pill-btn[hidden]{display:none!important}
   .ap-bus-pill-topup{
    display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 13px;
    border:none;border-radius:999px;background:#10b981;color:#ffffff;
    font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;
    transition:background .15s ease,transform .12s ease;font-family:inherit;
   }
   .ap-bus-pill-topup:hover{background:#059669}
   .ap-bus-pill-topup:active{transform:scale(0.97)}
   .ap-bus-pill-topup[hidden]{display:none!important}
   .ap-bus-pill-sec{
    display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 11px;
    border:1px solid rgba(0,0,0,0.09);border-radius:999px;background:rgba(245,245,247,0.92);color:#1d1d1f;
    font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;
    transition:background .15s ease,border-color .15s ease,color .15s ease;font-family:inherit;
   }
   .ap-bus-pill-sec:hover{background:#ffffff;border-color:rgba(0,102,204,0.35);color:#0066cc}
   .ap-bus-pill-sec[hidden]{display:none!important}
   #hud:has(#busRouteStrip:not([hidden]))~#toast{bottom:auto;top:156px}
   #apBusCabinToast{
    position:fixed;left:50%;top:156px;transform:translateX(-50%);z-index:46;pointer-events:none;
    padding:9px 18px;max-width:min(520px,calc(100vw - 32px));
    background:rgba(255,255,255,0.94);color:#1d1d1f;
    border:1px solid rgba(0,0,0,0.08);border-radius:999px;
    box-shadow:0 8px 28px rgba(0,0,0,0.12);
    backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
    font-size:13px;font-weight:600;letter-spacing:-0.01em;text-align:center;
    font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
   }
   #apBusCabinToast[hidden]{display:none!important}
  `;
  document.head.appendChild(style);
 }
 const host=document.getElementById('hud')||document.body;
 if(!busPromptEl&&host){
  const el=document.createElement('div');
  el.id='apBusInteractPill';
  el.hidden=true;
  el.innerHTML=`
   <div class="ap-bus-pill-copy">
    <span class="ap-bus-pill-title" data-role="title"></span>
    <span class="ap-bus-pill-sub" data-role="sub"></span>
   </div>
   <button type="button" class="ap-bus-pill-topup" data-role="topup" hidden>充值 ¥20</button>
   <button type="button" class="ap-bus-pill-btn" data-role="act"></button>
   <button type="button" class="ap-bus-pill-sec" data-role="deck" hidden></button>
  `;
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  el.querySelector('[data-role="topup"]').addEventListener('click',e=>{
   e.stopPropagation();e.currentTarget.blur();
   topUpCitizenCard(CARD_TOPUP_AMOUNT,activeHook,activeQ);
  });
  el.querySelector('[data-role="act"]').addEventListener('click',e=>{
   e.stopPropagation();e.currentTarget.blur();
   if(activeQ)busCabinInteract(activeQ,activeHook);
  });
  el.querySelector('[data-role="deck"]').addEventListener('click',e=>{
   e.stopPropagation();e.currentTarget.blur();
   if(activeQ)busDeckToggle(activeQ,activeHook);
  });
  host.appendChild(el);
  busPromptEl=el;
 }
 if(!busToastEl&&host){
  const t=document.createElement('div');
  t.id='apBusCabinToast';
  t.hidden=true;
  host.appendChild(t);
  busToastEl=t;
 }
}

function updateBusPromptUi(q){
 ensureBusUi();
 if(!busPromptEl)return;
 activeQ=q;
 const dd=isDoubleDecker(q);
 const deck=q?.busCabin?.deck?1:0;
 const target=busCabinPromptState(q);
 activePromptTarget=target;

 if(!target&&!dd){
  if(!busPromptEl.hidden)busPromptEl.hidden=true;
  lastPromptKey='';
  return;
 }
 const title=target?target.title:(deck?'双层巴士 · 二层全景观景台':'双层巴士 · 一层车厢');
 const sub=target?target.sub:(isOpenTopBus(q)?'露天观景层已开放':'3路全景双层巴士');
 const showTopUp=target?.kind==='card'&&citizenCard.balance<BUS_FARE;
 const actLabel=target?target.action:'';
 const showDeckBtn=dd&&target?.kind!=='deck';
 const deckLabel=deck?'回到一层':'上二层观景';
 if(busPromptEl.hidden)busPromptEl.hidden=false;

 // Keep the contextual pill cleanly above #busRouteStrip (bottom >= 226px with crisp 14px breathing room).
 const strip=typeof document!=='undefined'?document.getElementById('busRouteStrip'):null;
 let targetBottom=226;
 if(strip&&!strip.hidden){
  const r=strip.getBoundingClientRect();
  if(r.height>0&&typeof window!=='undefined'){
   targetBottom=Math.max(226,Math.ceil(window.innerHeight-r.top+14));
  }
 }
 const bottomCss=`calc(${targetBottom}px + env(safe-area-inset-bottom,0px))`;
 if(busPromptEl.style.bottom!==bottomCss)busPromptEl.style.bottom=bottomCss;

 const key=[title,sub,actLabel,showTopUp?1:0,showDeckBtn?deckLabel:''].join('|');
 if(key===lastPromptKey)return;
 lastPromptKey=key;
 busPromptEl.querySelector('[data-role="title"]').textContent=title;
 busPromptEl.querySelector('[data-role="sub"]').textContent=sub;
 const topupBtn=busPromptEl.querySelector('[data-role="topup"]');
 if(topupBtn)topupBtn.hidden=!showTopUp;
 const actBtn=busPromptEl.querySelector('[data-role="act"]');
 if(actLabel){
  actBtn.textContent=actLabel;
  actBtn.hidden=false;
  actBtn.className=showTopUp?'ap-bus-pill-sec':'ap-bus-pill-btn';
 }else actBtn.hidden=true;
 const deckBtn=busPromptEl.querySelector('[data-role="deck"]');
 if(showDeckBtn){deckBtn.textContent=deckLabel;deckBtn.hidden=false}else deckBtn.hidden=true;
}

// =========================================================================
// Skeletal Seated Posing Engine (two-link IK in model space; +Z front, +X left)
// =========================================================================
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const Q4=()=>new T.Quaternion();
const AX=V3(1,0,0),AY=V3(0,1,0),AZ=V3(0,0,1);
const _u=V3(),_n=V3(),_e=V3(),_from=V3(),_to=V3(),_goal=V3(),_pole=V3(),_tmp=V3();
const _qa=Q4(),_qb=Q4();

function createSeatedRig({female=false,palette=['#2c5978','#253241'],faceSlot=1,scale=1,cap=false}){
 const rig=person(female,false,palette);
 rig.dress(palette,faceSlot);
 const mesh=rig.mesh;
 mesh.castShadow=false;mesh.receiveShadow=true;mesh.frustumCulled=false;
 const bones=mesh.skeleton.bones;
 const rest=bones.map(b=>({
  parent:bones.indexOf(b.parent),
  p:b.position.clone(),
  q:b.quaternion.clone(),
  P:V3(),
  R:Q4()
 }));
 for(let i=0;i<rest.length;i++){
  const b=rest[i],r=b.parent>=0?rest[b.parent]:null;
  b.P.copy(b.p);b.R.copy(b.q);
  if(r){b.P.applyQuaternion(r.R).add(r.P);b.R.premultiply(r.R)}
 }
 if(cap&&bones[17]){
  // Crisp Dafeng Transit driver cap mounted onto the Head bone (17).
  const capGroup=new T.Group();
  capGroup.name='driver cap';
  const navyMat=new T.MeshStandardMaterial({color:'#1d354c',roughness:.72,metalness:.06});
  const bandMat=new T.MeshStandardMaterial({color:'#e8b84b',roughness:.42,metalness:.35});
  const visorMat=new T.MeshStandardMaterial({color:'#121c26',roughness:.35,metalness:.12});
  const crown=new T.Mesh(new T.CylinderGeometry(.096,.106,.068,18),navyMat);
  crown.position.set(0,.145,-.006);
  const top=new T.Mesh(new T.CylinderGeometry(.108,.098,.024,18),navyMat);
  top.position.set(0,.182,.002);
  const band=new T.Mesh(new T.CylinderGeometry(.1065,.1075,.014,18),bandMat);
  band.position.set(0,.118,-.004);
  const brim=new T.Mesh(new T.CylinderGeometry(.112,.112,.010,16,1,false,-Math.PI*.36,Math.PI*.72),visorMat);
  brim.scale.set(1,1,1.35);
  brim.position.set(0,.110,.056);
  brim.rotation.x=.16;
  capGroup.add(crown,top,band,brim);
  bones[17].add(capGroup);
 }
 const root=new T.Group();
 root.scale.setScalar(scale);
 root.add(mesh);
 const P=rest.map(()=>V3()),R=rest.map(()=>Q4());
 return {rig,mesh,bones,rest,root,P,R,female,scale,talkTimer:0,lineIndex:-1,headYaw:0,headPitch:0};
}

function poseSeatedActor(actor,cfg){
 const {bones,rest,P,R}=actor;
 const update=i=>{
  const b=bones[i],k=rest[i].parent;
  P[i].copy(b.position);R[i].copy(b.quaternion);
  if(k>=0){P[i].applyQuaternion(R[k]).add(P[k]);R[i].premultiply(R[k])}
 };
 const updateRange=(a,z)=>{for(let i=a;i<=z;i++)update(i)};
 const orient=(i,q)=>{
  const k=rest[i].parent;
  bones[i].quaternion.copy(q);
  if(k>=0)bones[i].quaternion.premultiply(_qb.copy(R[k]).invert());
  update(i);
 };
 const turnWorld=(i,axis,ang)=>{
  if(Math.abs(ang)<1e-5)return;
  update(i);
  orient(i,_qa.setFromAxisAngle(axis,ang).multiply(R[i]));
 };
 const point=(i,end)=>{
  _from.subVectors(rest[i+1].P,rest[i].P).normalize();
  _to.subVectors(end,P[i]).normalize();
  orient(i,_qa.setFromUnitVectors(_from,_to).multiply(rest[i].R));
 };
 const chain=(i,target,pole,limit=1.09)=>{
  update(i);
  const delta=_u.subVectors(target,P[i]);
  const length=Math.max(.001,delta.length());
  delta.divideScalar(length);
  const l1=rest[i+1].p.length(),l2=rest[i+2].p.length();
  const stretch=Math.min(limit,Math.max(1,length/(l1+l2-.0006)));
  bones[i+1].position.copy(rest[i+1].p).multiplyScalar(stretch);
  bones[i+2].position.copy(rest[i+2].p).multiplyScalar(stretch);
  const dx=Math.min(length,(l1+l2)*stretch-.0003);
  const a=l1*stretch,b=l2*stretch;
  const along=(a*a-b*b+dx*dx)/(2*dx);
  const bend=Math.sqrt(Math.max(1e-6,a*a-along*along));
  _n.copy(pole).addScaledVector(delta,-delta.dot(pole));
  if(_n.lengthSq()<1e-6)_n.set(0,1,0);
  _n.normalize();
  _e.copy(P[i]).addScaledVector(delta,along).addScaledVector(_n,bend);
  point(i,_e);update(i+1);point(i+1,target);update(i+2);
 };

 // Reset every frame from immutable bind pose so rotations never drift.
 for(let i=0;i<bones.length;i++){
  bones[i].position.copy(rest[i].p);
  bones[i].quaternion.copy(rest[i].q);
 }
 bones[0].position.set(cfg.hipX||0,cfg.hipY,cfg.hipZ||-.02);

 const pitch=cfg.torsoPitch||0,roll=cfg.torsoRoll||0,yaw=cfg.torsoYaw||0,breath=cfg.breath||0;
 turnWorld(0,AX,pitch*.22);
 turnWorld(9,AX,pitch*.34+breath*.008);
 turnWorld(10,AX,pitch*.26+breath*.012);
 turnWorld(11,AX,pitch*.18+breath*.008);
 turnWorld(9,AZ,roll*.38);turnWorld(10,AZ,roll*.36);turnWorld(11,AZ,roll*.26);
 turnWorld(9,AY,yaw*.4);turnWorld(10,AY,yaw*.35);turnWorld(11,AY,yaw*.25);

 const hy=cfg.headYaw||0,hp=cfg.headPitch||0,hr=cfg.headRoll||0;
 turnWorld(16,AY,hy*.38);turnWorld(17,AY,hy*.62);
 turnWorld(16,AX,hp*.35);turnWorld(17,AX,hp*.65);
 turnWorld(17,AZ,hr);

 updateRange(0,23);
 const hipP=P[0];

 // Legs: seated knees bent forward cleanly onto the floor/pedals.
 for(let j=0;j<2;j++){
  const s=j?-1:1,i=j?5:1;
  const f=j?cfg.rightFoot:cfg.leftFoot;
  _goal.set(hipP.x+f[0],f[1],hipP.z+f[2]);
  _pole.set(s*.14,.22,1);
  chain(i,_goal,_pole,1.08);
  orient(i+2,_qa.setFromAxisAngle(AX,f[3]||0).multiply(rest[i+2].R));
  update(i+3);
 }

 // Arms: two-link IK to steering wheel grips or comfortable lap/window targets.
 for(let j=0;j<2;j++){
  const s=j?-1:1,h=j?21:13;
  const tgt=j?cfg.rightHand:cfg.leftHand;
  const pl=j?cfg.rightPole:cfg.leftPole;
  _goal.set(tgt[0],tgt[1],tgt[2]);
  _pole.set(pl[0],pl[1],pl[2]);
  chain(h,_goal,_pole,1.10);
  orient(h+2,rest[h+2].R);
 }
}

function buildSteeringRig(){
 const group=new T.Group();
 group.name='driver steering wheel';
 group.position.copy(WHEEL_POS);
 group.rotation.x=WHEEL_TILT;

 const colMat=new T.MeshStandardMaterial({color:'#3c4a52',roughness:.55,metalness:.45});
 const rimMat=new T.MeshStandardMaterial({color:'#1b2329',roughness:.46,metalness:.14});
 const hubMat=new T.MeshStandardMaterial({color:'#28343d',roughness:.52,metalness:.22});
 const accentMat=new T.MeshStandardMaterial({color:'#c9d4d8',roughness:.35,metalness:.65});

 // Steering column shaft descending into the dashboard console.
 const col=new T.Mesh(new T.CylinderGeometry(.032,.038,.44,12),colMat);
 col.rotation.x=PI/2;
 col.position.set(0,0,-.22);
 group.add(col);

 // Rotating wheel assembly.
 const rimGroup=new T.Group();
 rimGroup.name='steering wheel rim';
 const torus=new T.Mesh(new T.TorusGeometry(WHEEL_RADIUS,.021,12,32),rimMat);
 const hub=new T.Mesh(new T.CylinderGeometry(.062,.068,.044,18),hubMat);
 hub.rotation.x=PI/2;
 const badge=new T.Mesh(new T.CylinderGeometry(.024,.024,.048,14),accentMat);
 badge.rotation.x=PI/2;
 rimGroup.add(torus,hub,badge);

 // Three ergonomic spokes (left, right, lower center).
 for(const ang of [0,PI,-PI/2]){
  const spoke=new T.Mesh(new T.BoxGeometry(WHEEL_RADIUS*.86,.026,.020),hubMat);
  spoke.position.set(Math.cos(ang)*WHEEL_RADIUS*.46,Math.sin(ang)*WHEEL_RADIUS*.46,-.004);
  spoke.rotation.z=ang;
  rimGroup.add(spoke);
 }

 // Exact 9:30 & 2:30 grip anchors attached to the rotating wheel rim.
 const leftGrip=new T.Object3D();
 leftGrip.position.set(-WHEEL_RADIUS*.97,WHEEL_RADIUS*.18,.014);
 const rightGrip=new T.Object3D();
 rightGrip.position.set(WHEEL_RADIUS*.97,WHEEL_RADIUS*.18,.014);
 rimGroup.add(leftGrip,rightGrip);
 group.add(rimGroup);

 return {group,rimGroup,leftGrip,rightGrip};
}

function makeCitizenCardTexture(back=false){
 const c=canvas(512,320,(g,w,h)=>{
  if(back){
   g.fillStyle='#f4f8fc';g.fillRect(0,0,w,h);
   g.fillStyle='#1f2937';g.fillRect(0,36,w,52);
   g.fillStyle='#e2e8f0';g.fillRect(28,118,260,44);
   g.fillStyle='#0f4c81';g.font='600 22px '+F;g.textAlign='left';
   g.fillText('大丰市民交通一卡通',28,214);
   g.fillStyle='#475569';g.font='500 17px '+F;
   g.fillText('盐城大丰公共交通 · 全国交通一卡通互联互通',28,248);
   g.fillText('服务热线：0515-8351 0000',28,278);
   return;
  }
  // Authentic crisp blue-and-white 「大丰市民卡」 face.
  g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
  const gr=g.createLinearGradient(0,0,w,156);
  gr.addColorStop(0,'#0052b4');
  gr.addColorStop(0.55,'#0077e6');
  gr.addColorStop(1,'#38bdf8');
  g.fillStyle=gr;g.fillRect(0,0,w,156);
  // Subtle sweeping wave separating blue upper band and crisp white lower half.
  g.fillStyle='#ffffff';
  g.beginPath();
  g.moveTo(0,148);
  g.quadraticCurveTo(w*0.32,120,w*0.64,148);
  g.quadraticCurveTo(w*0.86,166,w,138);
  g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill();
  // Subtle accent stripe.
  g.strokeStyle='rgba(56,189,248,0.45)';g.lineWidth=4;
  g.beginPath();
  g.moveTo(0,154);
  g.quadraticCurveTo(w*0.32,126,w*0.64,154);
  g.quadraticCurveTo(w*0.86,172,w,144);
  g.stroke();
  // Title & subtitle on blue header.
  g.textAlign='left';g.textBaseline='alphabetic';
  g.fillStyle='#ffffff';g.font='700 38px '+F;
  g.fillText('大丰市民卡',30,66);
  g.fillStyle='rgba(255,255,255,0.88)';g.font='600 18px Arial';
  g.fillText('DAFENG CITIZEN CARD · TRANSIT',32,96);
  // Contactless NFC waves on upper-right.
  g.strokeStyle='rgba(255,255,255,0.92)';g.lineWidth=4.5;g.lineCap='round';
  for(let r=12;r<=32;r+=10){
   g.beginPath();g.arc(w-58,64,r,-0.65,0.65);g.stroke();
  }
  // Gold EMV IC smart chip.
  const cx=36,cy=168,cw=68,ch=50;
  const cg=g.createLinearGradient(cx,cy,cx+cw,cy+ch);
  cg.addColorStop(0,'#f6d365');cg.addColorStop(0.5,'#e8b84b');cg.addColorStop(1,'#c9932c');
  g.fillStyle=cg;g.fillRect(cx,cy,cw,ch);
  g.strokeStyle='#92671a';g.lineWidth=2;g.strokeRect(cx+1,cy+1,cw-2,ch-2);
  g.beginPath();
  g.moveTo(cx+22,cy);g.lineTo(cx+22,cy+ch);
  g.moveTo(cx+46,cy);g.lineTo(cx+46,cy+ch);
  g.moveTo(cx,cy+17);g.lineTo(cx+22,cy+17);
  g.moveTo(cx,cy+33);g.lineTo(cx+22,cy+33);
  g.moveTo(cx+46,cy+17);g.lineTo(cx+cw,cy+17);
  g.moveTo(cx+46,cy+33);g.lineTo(cx+cw,cy+33);
  g.stroke();
  // Card metadata & serial on crisp white lower section.
  g.fillStyle='#0f4c81';g.font='700 22px '+F;
  g.fillText('大丰公共交通 · 一卡通',124,192);
  g.fillStyle='#64748b';g.font='600 17px Arial';
  g.fillText('CHINA T-UNION · NFC',124,218);
  g.fillStyle='#1e293b';g.font='700 23px monospace';
  g.fillText('3209  8201  0515  8860',34,282);
  // Small blue transit badge bottom-right.
  g.fillStyle='#0066cc';g.beginPath();g.arc(w-50,270,22,0,TAU);g.fill();
  g.fillStyle='#ffffff';g.font='700 20px '+F;g.textAlign='center';g.textBaseline='middle';
  g.fillText('丰',w-50,271);
 });
 const tex=new T.CanvasTexture(c);
 if('colorSpace'in tex&&T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;
 tex.anisotropy=4;
 return tex;
}

function makeNfcPadTexture(){
 const c=canvas(256,144,(g,w,h)=>{
  g.fillStyle='#13232c';g.fillRect(0,0,w,h);
  g.strokeStyle='#2b4c5c';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);
  // Subtle glowing concentric NFC target rings + contactless symbol.
  const cx=w*0.5,cy=h*0.44;
  g.strokeStyle='rgba(56,189,248,0.55)';g.lineWidth=3.5;g.lineCap='round';
  g.beginPath();g.arc(cx,cy,32,0,TAU);g.stroke();
  g.strokeStyle='#38bdf8';g.lineWidth=4;
  for(let r=9;r<=23;r+=7){
   g.beginPath();g.arc(cx-6,cy,r,-0.7,0.7);g.stroke();
  }
  g.fillStyle='#94d6e8';g.font='700 19px '+F;g.textAlign='center';g.textBaseline='middle';
  g.fillText('市民卡感应区  ·  NFC',w*0.5,h-23);
 });
 const tex=new T.CanvasTexture(c);
 if('colorSpace'in tex&&T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;
 return tex;
}

function buildCardValidator(){
 const group=new T.Group();
 group.name='citizen card validator';
 // Mounted atop the front-door right pedestal at (0.06, -0.345, -1.275), tilted slightly upward toward passenger eye.
 group.position.set(0.06,-0.345,-1.275);
 group.rotation.x=-0.22;

 const bodyMat=new T.MeshStandardMaterial({color:'#192b33',roughness:.44,metalness:.26});
 const trimMat=new T.MeshStandardMaterial({color:'#9eb3bc',roughness:.32,metalness:.55});
 const housing=new T.Mesh(new T.BoxGeometry(0.23,0.27,0.072),bodyMat);
 const rim=new T.Mesh(new T.BoxGeometry(0.242,0.282,0.016),trimMat);
 rim.position.set(0,0,0.026);
 group.add(housing,rim);

 // Live dynamic Canvas LCD screen texture.
 const lcdCanvas=canvas(512,320,()=>{});
 validatorLcdCtx=lcdCanvas.getContext('2d');
 validatorLcdTex=new T.CanvasTexture(lcdCanvas);
 if('colorSpace'in validatorLcdTex&&T.SRGBColorSpace)validatorLcdTex.colorSpace=T.SRGBColorSpace;
 validatorLcdTex.anisotropy=4;
 const lcdMat=new T.MeshBasicMaterial({map:validatorLcdTex});
 const lcdMesh=new T.Mesh(new T.PlaneGeometry(0.198,0.124),lcdMat);
 lcdMesh.position.set(0,0.052,0.038);
 lcdMesh.name='validator lcd';
 group.add(lcdMesh);

 // Status LED bar between LCD and NFC sensor pad.
 const ledBar=new T.Mesh(new T.BoxGeometry(0.176,0.012,0.008),cardLedMat);
 ledBar.position.set(0,-0.018,0.039);
 group.add(ledBar);

 // Contactless NFC sensor pad + expanding confirmation ripple ring.
 const nfcMat=new T.MeshBasicMaterial({map:makeNfcPadTexture()});
 const nfcPad=new T.Mesh(new T.PlaneGeometry(0.172,0.092),nfcMat);
 nfcPad.position.set(0,-0.076,0.038);
 group.add(nfcPad);

 const rippleMat=new T.MeshBasicMaterial({color:'#34d399',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 const rippleMesh=new T.Mesh(new T.RingGeometry(0.020,0.028,28),rippleMat);
 rippleMesh.position.set(0,-0.076,0.041);
 rippleMesh.visible=false;
 group.add(rippleMesh);

 // Real 3D animated blue-white 「大丰市民卡」 card mesh.
 const edgeMat=new T.MeshStandardMaterial({color:'#eef4f8',roughness:.32,metalness:.06});
 const frontMat=new T.MeshStandardMaterial({map:makeCitizenCardTexture(false),roughness:.24,metalness:.08,emissive:'#0c2a44',emissiveIntensity:0.18});
 const backMat=new T.MeshStandardMaterial({map:makeCitizenCardTexture(true),roughness:.28,metalness:.06});
 const cardMesh=new T.Mesh(
  new T.BoxGeometry(0.132,0.084,0.0032),
  [edgeMat,edgeMat,edgeMat,edgeMat,frontMat,backMat]
 );
 cardMesh.name='dafeng citizen card';
 cardMesh.visible=false;
 group.add(cardMesh);

 return {group,lcdMesh,rippleMesh,rippleMat,cardMesh};
}

function drawValidatorLcd(q){
 if(!validatorLcdCtx||!validatorLcdTex)return;
 const paid=isTripPaid(q);
 const bal=formatYuan(citizenCard.balance);
 const mode=validatorScreenTimer>0?validatorScreenMode:'idle';
 const {route}=currentRouteMeta(q);
 const key=[mode,paid?1:0,bal,route,formatYuan(validatorLastDelta)].join('|');
 if(key===validatorLcdKey)return;
 validatorLcdKey=key;

 const g=validatorLcdCtx,w=512,h=320;
 g.clearRect(0,0,w,h);

 if(mode==='paid'){
  const bg=g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#065f46');bg.addColorStop(1,'#047857');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.fillStyle='#34d399';g.fillRect(0,0,w,14);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#d1fae5';g.font='600 28px '+F;
  g.fillText('大丰市民交通卡 · 扣费完成',w/2,54);
  g.fillStyle='#ffffff';g.font='700 50px '+F;
  g.fillText(`刷卡成功 · -¥${formatYuan(BUS_FARE)}`,w/2,138,476);
  g.fillStyle='#ecfdf5';g.font='700 44px '+F;
  g.fillText(`余额 ¥${bal}`,w/2,218,460);
  g.fillStyle='rgba(255,255,255,0.84)';g.font='500 22px '+F;
  g.fillText(`${route} · 祝您旅途愉快`,w/2,282,460);
 }else if(mode==='repeat'){
  const bg=g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#0c4a6e');bg.addColorStop(1,'#0369a1');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.fillStyle='#38bdf8';g.fillRect(0,0,w,14);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#bae6fd';g.font='600 26px '+F;
  g.fillText('大丰公交 · 重复刷卡保护',w/2,54);
  g.fillStyle='#ffffff';g.font='700 46px '+F;
  g.fillText('本趟已刷卡扣费',w/2,138,468);
  g.fillStyle='#e0f2fe';g.font='700 42px '+F;
  g.fillText(`余额 ¥${bal}`,w/2,216,460);
  g.fillStyle='rgba(255,255,255,0.85)';g.font='500 22px '+F;
  g.fillText('无需再次扣费 · 请站稳扶好',w/2,282,460);
 }else if(mode==='low'){
  const bg=g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#7f1d1d');bg.addColorStop(1,'#b91c1c');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.fillStyle='#fb7185';g.fillRect(0,0,w,14);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#fecdd3';g.font='600 26px '+F;
  g.fillText(`票价 ¥${formatYuan(BUS_FARE)} · 请及时充值`,w/2,54);
  g.fillStyle='#ffffff';g.font='700 48px '+F;
  g.fillText('余额不足 · 请充值',w/2,138,468);
  g.fillStyle='#ffe4e6';g.font='700 40px '+F;
  g.fillText(`当前余额 ¥${bal}`,w/2,216,460);
  g.fillStyle='rgba(255,255,255,0.88)';g.font='500 22px '+F;
  g.fillText('点击下方「充值 ¥20」即可续费',w/2,282,460);
 }else if(mode==='topup'){
  const bg=g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#115e59');bg.addColorStop(1,'#0d9488');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.fillStyle='#5eead4';g.fillRect(0,0,w,14);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ccfbf1';g.font='600 26px '+F;
  g.fillText('大丰市民卡 · 在线充值',w/2,54);
  g.fillStyle='#ffffff';g.font='700 48px '+F;
  g.fillText(`充值成功 · +¥${formatYuan(validatorLastDelta||CARD_TOPUP_AMOUNT)}`,w/2,138,476);
  g.fillStyle='#f0fdfa';g.font='700 42px '+F;
  g.fillText(`最新余额 ¥${bal}`,w/2,216,460);
  g.fillStyle='rgba(255,255,255,0.86)';g.font='500 22px '+F;
  g.fillText('请轻触感应区刷卡乘车',w/2,282,460);
 }else{
  // Idle live LCD screen: "大丰公交 · 票价 ¥2.00 / 请刷市民卡" (or paid status).
  const bg=g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#0b222a');bg.addColorStop(1,'#11323d');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.fillStyle=paid?'#10b981':'#14b8a6';g.fillRect(0,0,w,52);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ffffff';g.font='700 26px '+F;
  g.fillText(`大丰公交 · 票价 ¥${formatYuan(BUS_FARE)}`,w/2,27,480);
  g.fillStyle=paid?'#6ee7b7':'#f8fafc';g.font='700 54px '+F;
  g.fillText(paid?'本趟已支付':'请刷市民卡',w/2,138,468);
  g.fillStyle=citizenCard.balance<BUS_FARE&&!paid?'#fda4af':'#7dd3fc';g.font='700 34px '+F;
  g.fillText(`市民卡余额 ¥${bal}`,w/2,216,460);
  g.fillStyle='rgba(226,232,240,0.78)';g.font='500 21px '+F;
  g.fillText(`${route} · 累计乘车 ${citizenCard.rides} 次`,w/2,280,460);
 }
 // Subtle horizontal LCD scanline sheen for realism.
 g.fillStyle='rgba(255,255,255,0.03)';
 for(let y=16;y<h;y+=6)g.fillRect(0,y,w,1);
 validatorLcdTex.needsUpdate=true;
}

function animateCardValidator(q,time,dt){
 if(validatorScreenTimer>0){
  validatorScreenTimer=Math.max(0,validatorScreenTimer-dt);
  if(validatorScreenTimer===0)validatorScreenMode='idle';
 }
 if(cardAnimTimer>0)cardAnimTimer=Math.max(0,cardAnimTimer-dt);

 if(validatorRig){
  const {cardMesh,rippleMesh,rippleMat}=validatorRig;
  if(cardAnimTimer>0){
   const u=1-cardAnimTimer/CARD_ANIM_DUR;
   cardMesh.visible=true;
   // Smooth 0.65s card-tap arc: slide down to NFC reader pad, hold briefly for read pulse, then retract cleanly.
   let px=0,py=0,pz=0,rx=0,ry=0,rz=0;
   if(u<0.32){
    const k=u/0.32;
    const e=1-(1-k)*(1-k)*(1-k);
    px=0.055*(1-e);
    py=0.19*(1-e)-0.076*e;
    pz=0.23*(1-e)+0.054*e;
    rx=-0.42*(1-e)+0.04*e;
    ry=-0.26*(1-e);
    rz=0.18*(1-e)-0.04*e;
   }else if(u<0.68){
    const k=(u-0.32)/0.36;
    const press=Math.sin(k*PI)*0.004;
    px=0;
    py=-0.076-press*0.5;
    pz=0.054-press;
    rx=0.04;
    ry=0;
    rz=-0.04;
   }else{
    const k=(u-0.68)/0.32;
    const e=k*k;
    px=0.06*e;
    py=-0.076*(1-e)+0.17*e;
    pz=0.054*(1-e)+0.24*e;
    rx=0.04*(1-e)-0.38*e;
    ry=-0.24*e;
    rz=-0.04*(1-e)+0.16*e;
   }
   cardMesh.position.set(px,py,pz);
   cardMesh.rotation.set(rx,ry,rz);

   // Contactless NFC ripple ring expands on the sensor pad during read phase.
   if(u>0.26&&u<0.88){
    const rk=(u-0.26)/0.62;
    rippleMesh.visible=true;
    rippleMesh.scale.setScalar(1+rk*2.3);
    rippleMat.color.set(
     validatorScreenMode==='low'?'#fb7185':
     validatorScreenMode==='repeat'?'#38bdf8':'#34d399'
    );
    rippleMat.opacity=(1-rk)*0.85;
   }else{
    rippleMesh.visible=false;
   }
  }else{
   cardMesh.visible=false;
   rippleMesh.visible=false;
  }
 }
 drawValidatorLcd(q);
}

function buildInteractiveLeds(){
 const g=new T.Group();
 g.name='cabin interactive leds';

 cardLedMat=new T.MeshBasicMaterial({color:'#3ad6c0'});
 const cardLed=new T.Mesh(new T.BoxGeometry(.16,.022,.012),cardLedMat);
 cardLed.position.set(-.45,-.42,-1.27);
 g.add(cardLed);

 validatorRig=buildCardValidator();
 g.add(validatorRig.group);

 bellLedMats=[];
 const bellGeo=new T.BoxGeometry(.034,.052,.034);
 for(const spot of BELL_SPOTS){
  const m=new T.MeshBasicMaterial({color:'#e55347'});
  bellLedMats.push(m);
  const mesh=new T.Mesh(bellGeo,m);
  const y=spot.deck?1.76:.06;
  mesh.position.set(spot.x,y,spot.z);
  g.add(mesh);
 }
 return g;
}

function buildCabinActors(){
 steeringRig=buildSteeringRig();
 cabin.add(steeringRig.group);
 cabin.add(buildInteractiveLeds());

 // Task 1: Real dressed skeletal adult driver seated naturally at x = -1.40, z = -1.08 facing -Z.
 driverActor=createSeatedRig({
  female:false,
  palette:['#2c5978','#253241'],
  faceSlot:8, // male portrait + gripping commuterHands
  scale:.98,
  cap:true
 });
 driverActor.root.name='bus driver';
 driverActor.root.position.set(-1.40,FLOOR_Y,-1.08);
 driverActor.root.rotation.y=PI;
 cabin.add(driverActor.root);

 // Task 2: 3 friendly animated skeletal passengers sitting on distinct seats.
 passengerActors=PASSENGER_ROSTER.map((spec,idx)=>{
  const actor=createSeatedRig({
   female:spec.female,
   palette:spec.palette,
   faceSlot:spec.faceSlot,
   scale:spec.scale,
   cap:false
  });
  actor.spec=spec;
  actor.seed=idx*2.37+.8;
  actor.root.name='bus passenger · '+spec.name;
  actor.root.position.set(spec.seatX,FLOOR_Y,spec.seatZ+.02);
  actor.root.rotation.y=PI;
  cabin.add(actor.root);
  return actor;
 });
}

function animateCabinActors(q,time,dt){
 if(!driverActor||!steeringRig)return;

 // Smoothly animate steering wheel with q.steer / live turning rate.
 const spin=-clamp(smoothSteer,-1,1)*.78;
 steeringRig.rimGroup.rotation.z=spin;
 steeringRig.group.updateMatrix();
 steeringRig.rimGroup.updateMatrix();
 steeringRig.group.updateMatrixWorld(true);

 // Compute exact left/right steering wheel grip points in driver's local model space.
 const invScale=1/driverActor.scale;
 const toDriverLocal=(obj,out)=>{
  out.set(0,0,0).applyMatrix4(obj.matrixWorld);
  // obj.matrixWorld is in world space if cabin is in scene; convert via cabin inverse to be exact!
  cabin.worldToLocal(out);
  // driverRoot is at (-1.40, FLOOR_Y, -1.08) with rotation.y = PI and uniform scale.
  out.set(
   (-1.40-out.x)*invScale,
   (out.y-FLOOR_Y)*invScale,
   (-1.08-out.z)*invScale
  );
  return out;
 };
 const lh=toDriverLocal(steeringRig.leftGrip,V3());
 const rh=toDriverLocal(steeringRig.rightGrip,V3());

 // Driver breathing, periodic mirror checks, and welcoming glance toward front door at stations.
 const dwelling=(q.busDwell||0)>0;
 const moving=Math.abs(q.speed||0)>.35;
 const mirrorCycle=Math.sin(time*.42);
 const mirrorGlance=mirrorCycle>.84?(mirrorCycle-.84)/.16*.32:mirrorCycle<-.86?(mirrorCycle+.86)/.14*.24:0;
 const targetHeadYaw=dwelling?-.46+Math.sin(time*1.3)*.06:(-smoothSteer*.22+mirrorGlance);
 const targetHeadPitch=dwelling?.06+Math.sin(time*2.2)*.03:(-.02+Math.sin(time*.9)*.018);
 const hw=1-Math.exp(-dt*4.5);
 driverActor.headYaw+=(targetHeadYaw-driverActor.headYaw)*hw;
 driverActor.headPitch+=(targetHeadPitch-driverActor.headPitch)*hw;

 const gasFootZ=dwelling||q.busPause?.39:.44;
 poseSeatedActor(driverActor,{
  hipY:.68,
  hipZ:-.02,
  torsoPitch:.03+clamp(smoothAccel*.015,-.04,.05),
  torsoRoll:clamp(-smoothSteer*.045,-.06,.06),
  torsoYaw:dwelling?-.08:-smoothSteer*.04,
  breath:Math.sin(time*1.85),
  headYaw:driverActor.headYaw,
  headPitch:driverActor.headPitch,
  headRoll:clamp(-smoothSteer*.04,-.05,.05),
  leftFoot:[.13,.13,.40,.08],
  rightFoot:[-.12,.14,gasFootZ,moving?.18:.05],
  leftHand:[lh.x,lh.y,lh.z],
  rightHand:[rh.x,rh.y,rh.z],
  leftPole:[.44,-.78,-.48],
  rightPole:[-.44,-.78,-.48]
 });

 // Animate 3 friendly passengers: gentle sway with acceleration/turns, natural idle, & look at player when chatting.
 const b=q?.busCabin;
 const px=b?.x||0,pz=b?.z||0,onLower=!b?.deck;
 for(let i=0;i<passengerActors.length;i++){
  const a=passengerActors[i],spec=a.spec,sc=a.female?.90:1;
  if(a.talkTimer>0)a.talkTimer=Math.max(0,a.talkTimer-dt);

  const dPlayer=onLower?Math.hypot(px-spec.seatX,pz-spec.seatZ):99;
  const lookingAtPlayer=a.talkTimer>0||(dPlayer<1.38&&!b?.seated);
  let aimYaw=0,aimPitch=0;
  if(lookingAtPlayer){
   // Direction from passenger seat to player in cabin space, transformed into passenger model space (facing -Z).
   const dx=-(px-spec.seatX),dz=-(pz-spec.seatZ);
   aimYaw=clamp(Math.atan2(dx,Math.max(.15,dz)),-.82,.82);
   aimPitch=b?.seated?-.02:-.18;
  }else if(spec.poseStyle==='windowLeft'){
   aimYaw=.34+Math.sin(time*.55+a.seed)*.18;
   aimPitch=.02+Math.cos(time*.42+a.seed)*.05;
  }else if(spec.poseStyle==='windowRight'){
   aimYaw=-.30+Math.sin(time*.62+a.seed)*.18;
   aimPitch=.03+Math.sin(time*.48+a.seed)*.05;
  }else{
   aimYaw=Math.sin(time*.44+a.seed)*.22;
   aimPitch=.04+Math.cos(time*.52+a.seed)*.05;
  }
  const pw=1-Math.exp(-dt*4.2);
  a.headYaw+=(aimYaw-a.headYaw)*pw;
  a.headPitch+=(aimPitch-a.headPitch)*pw;

  const nod=a.talkTimer>0?Math.sin(time*5.2)*.065:0;
  const swayRoll=clamp(-smoothSteer*.072,-.09,.09)+Math.sin(time*1.35+a.seed)*.012;
  const swayPitch=clamp(smoothAccel*.022,-.055,.065)+Math.sin(time*1.9+a.seed)*.01;
  const hipY=a.female?.60:.63;

  // Varied natural hand placement per passenger.
  let lHand,rHand;
  if(spec.poseStyle==='windowLeft'){
   lHand=[.16*sc,hipY+.16*sc,.14*sc];
   rHand=[-.09*sc,hipY+.07*sc,.25*sc];
  }else if(spec.poseStyle==='windowRight'){
   lHand=[.10*sc,hipY+.11*sc,.26*sc];
   rHand=[-.14*sc,hipY+.15*sc,.22*sc];
  }else{
   lHand=[.15*sc,hipY+.07*sc,.27*sc];
   rHand=[-.15*sc,hipY+.07*sc,.27*sc];
  }

  poseSeatedActor(a,{
   hipY,
   hipZ:-.02,
   torsoPitch:-.04+swayPitch,
   torsoRoll:swayRoll,
   torsoYaw:a.headYaw*.16,
   breath:Math.sin(time*1.7+a.seed),
   headYaw:a.headYaw,
   headPitch:a.headPitch+nod,
   headRoll:swayRoll*.45,
   leftFoot:[.11*sc,.11,.35*sc,.04],
   rightFoot:[-.11*sc,.11,.36*sc,.04],
   leftHand:lHand,
   rightHand:rHand,
   leftPole:[.48,-.76,-.44],
   rightPole:[-.48,-.76,-.44]
  });
 }

 // Update interactive LED flashes, 3D card-tap animation, live LCD validator & stop request bells.
 if(cardFlashTimer>0)cardFlashTimer=Math.max(0,cardFlashTimer-dt);
 if(bellFlashTimer>0)bellFlashTimer=Math.max(0,bellFlashTimer-dt);
 animateCardValidator(q,time,dt);
 if(cardLedMat){
  if(cardFlashTimer>0){
   cardLedMat.color.set(
    validatorScreenMode==='low'?'#fb7185':
    validatorScreenMode==='repeat'||validatorScreenMode==='topup'?'#38bdf8':
    '#10b981'
   );
  }else{
   cardLedMat.color.set(isTripPaid(q)?'#34d399':'#3ad6c0');
  }
 }
 const bellLit=bellFlashTimer>0||!!q.busLine?.exitRequested;
 const bellCol=bellLit?(Math.sin(time*10)>0?'#ffdf6b':'#ff5a3c'):'#b53b32';
 for(const m of bellLedMats)m.color.set(bellCol);
}

// =========================================================================
// Cabin & Double-Decker Panoramic Upper Deck Geometry
// =========================================================================
const ivory='#dbdacf',frame='#283a40',coal='#18272d',warm='#d4cbb1',yellow='#efaf35',teal='#227877',cobalt='#22678f',steel='#9baeb3',gunMetal='#415463';
const B=(x,y,z,w,h,d,c,m='cockpit')=>{
 box(x,y,z,w,h,d,c,m);
 if(y-h/2<=.09&&y>-.52){
  const p=x-w*.5,q=x+w*.5,k=y-h*.5,a=z-d*.5,b=z+d*.5;
  quad([[p,k,a],[q,k,a],[q,k,b],[p,k,b]],shade(c,.76),m);
 }
};
const rod=(a,b,r=.018,c=yellow,m='cockpitMetal')=>beam(a,b,r,r,c,m,11);

function makeArt(){
 const led=canvas(1152,186,()=>{});screen=led.getContext('2d');
 material('coachLED',led,{wrap:false,flat:true,shadow:false});
 const mat=material('coachCard',canvas(1200,228,(g,w,h)=>{
  g.fillStyle='#fcf7ea';g.fillRect(0,0,w,h);g.fillStyle='#127774';g.fillRect(0,0,w,42);
  g.textAlign='left';g.fillStyle='#fff7e6';g.font='600 25px '+F;g.fillText('大 丰 观 光   /   自 由 漫 游',30,31);
  g.font='bold 20px Arial';g.fillText('DAFENG   ·   CITY TOUR',913,29);
  g.strokeStyle='#127774';g.lineWidth=7;g.beginPath();g.moveTo(81,110);g.lineTo(1114,110);g.stroke();
  const names=['丰中','三中','二小','大润发','恒达世纪新城','美庐城','银杏湖','吾悦广场','荷兰花海'];
  for(let j=0;j<names.length;j++){
   let x=81+1033*j/(names.length-1);g.fillStyle=j===names.length-1?'#f5b253':'#f5f9f2';g.beginPath();g.arc(x,110,10,0,TAU);g.stroke();g.fill();
   g.fillStyle='#23484b';g.textAlign='center';g.font='600 25px '+F;g.fillText(names[j],x,j%2?158:87,127);
  }
  g.font='20px '+F;g.fillStyle='#52716f';g.fillText('游览地点示意   ·   可自由选择目的地',600,207);
 }),{shadow:false,wrap:false});nightPaint(mat,.8);
 const sticker=material('coachSticker',canvas(704,114,(g,w,h)=>{
  g.fillStyle='#056c68';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 48px '+F;g.textAlign='center';g.fillText('站 稳 扶 好    ·    文 明 乘 车',352,74,650);
 }),{shadow:false,wrap:false});nightPaint(sticker,.6);
 const stairSign=material('coachStairSign',canvas(640,128,(g,w,h)=>{
  g.fillStyle='#f5f7fa';g.fillRect(0,0,w,h);
  g.fillStyle='#0066cc';g.fillRect(0,0,w,16);
  g.fillStyle='#1d1d1f';g.font='bold 42px '+F;g.textAlign='center';g.fillText('二层全景观景台  ↑',320,76,580);
  g.fillStyle='#6e6e73';g.font='600 22px Arial';g.fillText('PANORAMIC UPPER DECK',320,110,560);
 }),{shadow:false,wrap:false});nightPaint(stairSign,.7);
 const floor=canvas(256,256,(g,w,h)=>{g.fillStyle='#35464a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=9)for(let x=0;x<w;x+=9){g.fillStyle=(x+y)%18?'#5b6d6b':'#182a2f';g.fillRect(x,y,2,2)}});
 material('coachFloor',floor,{shadow:false});
 const deckFloor=canvas(256,256,(g,w,h)=>{
  g.fillStyle='#6b787d';g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=32){
   g.fillStyle=x%64?'#748287':'#667378';g.fillRect(x,0,30,h);
   g.fillStyle='#4b575c';g.fillRect(x+30,0,2,h);
  }
  for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
   g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+4,y+4,2,2);
  }
 });
 material('coachDeckFloor',deckFloor,{shadow:false});
 const pad=material('coachSeat',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#155781';g.fillRect(0,0,w,h);
  for(let j=0;j<13;j++)for(let i=-1;i<12;i++){
   g.strokeStyle=['#40849c','#517fa4','#418598','#b49861'][Math.abs(i*3+j*5)%4];g.lineWidth=3.27;g.beginPath();
   let x=i*23+(j%2?13:0),y=j*22;g.moveTo(x,y);g.lineTo(x+6,y+5);g.lineTo(x+12,y);g.stroke();
  }
 }),{shadow:false});nightPaint(pad,.21);
 material('coachShade',null,{transparent:true,depthWrite:false,opacity:.28,shadow:false,flat:true});
}

function loop(x,y,z){
 rod([x,y,z],[x,y-.114,z],.012,frame);B(x,y-.133,z,.056,.048,.039,frame);
 const p=[[0,-.146],[-.064,-.238],[-.057,-.264],[.057,-.264],[.064,-.238],[0,-.146]];
 for(let i=1;i<p.length;i++)rod([x+p[i-1][0],y+p[i-1][1],z],[x+p[i][0],y+p[i][1],z],.0118,'#ed9143');
}

function seat(x,z,priority,baseY=0){
 const col=priority?'#e3923c':cobalt;
 B(x,-.948+baseY,z,.38,.47,.25,steel);
 B(x,-.68+baseY,z,.427,.124,.439,col);
 B(x,-.467+baseY,z+.172,.431,.565,.116,col);
 B(x,-.485+baseY,z+.237,.36,.438,.018,priority?'#ecae58':'#eeeeee',priority?'cockpit':'coachSeat');
 for(let a of [-1,1])rod([x+a*.139,-.23+baseY,z+.17],[x+a*.144,-.094+baseY,z+.181],.017,steel);
 rod([x-.144,-.098+baseY,z+.181],[x+.144,-.098+baseY,z+.181],.0187,steel);
}

function cabinGeometry(){
 // Lower deck floor & ceiling (with stairwell opening split cleanly into lowerRoofHatch).
 B(-.743,-1.214,1.824,2.489,.098,7.956,'#537474');
 // Ceiling front section (z: -2.154 .. 2.90)
 B(-.743,.977,.373,2.489,.116,5.054,ivory);
 // Ceiling left-rear section beside stairwell (z: 2.90 .. 5.05, x: -1.988 .. -0.26)
 B(-1.124,.977,3.975,1.728,.116,2.15,ivory);
 // Ceiling rear cap (z: 5.05 .. 5.802)
 B(-.743,.977,5.426,2.489,.116,.752,ivory);

 for(let s of [-1,1]){
  const x=s===1?.464:-1.946,H=s===1?-.273:-.318;
  B(x,.843,1.852,.084,.32,7.928,ivory);
  B(x,.662,1.852,.089,.044,7.928,frame);
  B(x,-.755,2.504,.074,.866,6.518,ivory);
  B(x,H,2.502,.107,.063,6.514,frame);
  if(s<0){B(x,-.876,-1.416,.057,.751,1.503,steel);B(x,-.489,-1.402,.071,.067,1.503,frame)}
  for(let z of [-2.07,-.741,.785,2.403,4.034,5.674]){
   const y=z<-.7?-.189:.174;
   B(x,y,z,.086,z<-.7?1.928:1.046,.083,coal);
   B(x-s*.025,y,z,.068,z<-.7?1.916:1.025,.048,warm);
   if(z>-.5)rod([x-s*.083,-.302,z],[x-s*.083,.681,z],.016);
  }
  B(x,.535,2.479,.034,.031,6.42,frame);
  B(x,.581,2.479,.018,.114,6.42,'#2f646a','coachShade');
  rod([x-s*.064,-.219,-.722],[x-s*.064,-.219,5.721],.02,steel);
  B(x-s*.235,.859,1.84,.447,.114,7.794,'#b8c4c2');
  B(x-s*.379,.794,1.84,.083,.019,7.751,'#f8fff3','litDecor');
  for(let z=-1.84;z<5.6;z+=.71)B(x-s*.18,.788,z,.096,.021,.504,'#536870');
 }
 // Front windshield frame & sun strip.
 B(-.733,.824,-2.09,2.421,.361,.128,ivory);
 B(-.733,.623,-2.079,2.432,.079,.12,coal);
 B(-.733,.578,-2.064,2.314,.076,.026,'#35556b','coachShade');
 B(-.733,-.892,-2.08,2.433,.749,.193,frame);
 B(-.742,-.508,-2.026,2.401,.06,.22,coal);
 B(-.745,-.44,-2.111,2.398,.048,.047,frame);
 for(let s of [-1,1]){
  B(-.739+s*1.16,-.029,-2.068,.127,1.451,.121,frame);
  rod([-.73+s*.283,-.503,-2.032],[-.73+s*.654,-.426,-2.067],.009,coal);
  rod([-.73+s*.16,-.436,-2.05],[-.73+s*.992,-.427,-2.059],.011,coal);
 }
 // Front door frame & entry steps.
 B(.438,-.598,-1.394,.047,.11,1.289,frame);B(.439,-1.039,-1.394,.061,.215,1.285,frame);
 for(let z of [-1.409,-1.37,-.812,-1.988])B(.446,-.197,z,.066,1.924,.028,coal);
 for(let z of [-1.681,-1.099]){
  B(.434,.111,z,.026,.076,.551,'#dfb341');
  B(.432,-.966,z,.041,.05,.568,yellow);
 }
 B(.203,-1.145,-1.4,.467,.072,1.336,'#929e9d');B(-.028,-1.094,-1.398,.04,.015,1.277,yellow);
 rod([.292,-1.142,-.757],[.292,.85,-.757],.022);
 rod([.292,-.285,-.757],[-.231,-.285,-.757],.021);
 rod([-.231,-1.179,-.757],[-.231,-.283,-.757],.022);
 B(.031,-.742,-.763,.482,.729,.042,'#bac9c7');
 B(.035,-.488,-.729,.419,.144,.025,teal);face(.035,-.487,-.712,.406,.075,'#fff','coachSticker');

 // Enclosed driver's cab & contoured ergonomic driver seat (real skeletal driver is mounted dynamically).
 B(-1.421,-.734,-1.779,.952,.571,.471,gunMetal);
 B(-1.389,-.454,-1.737,.971,.062,.445,coal);
 B(-1.393,-.863,-1.093,.48,.616,.444,frame);
 B(-1.403,-.49,-.895,.504,.79,.123,frame);B(-1.403,-.092,-.895,.279,.18,.124,coal);
 // Driver instrument cluster aligned cleanly in front of driver at x = -1.40.
 B(-1.40,-.41,-1.60,.46,.14,.10,'#23383d');
 face(-1.40,-.40,-1.545,.38,.085,'#70f0c8','litDecor');
 // Cab glass partition & route map card.
 B(-1.388,-.839,-.632,1.048,.686,.053,ivory);
 B(-1.388,.064,-.635,1.008,1.105,.027,'#7ba3b4','coachShade');
 B(-1.383,.55,-.637,1.087,.17,.049,ivory);
 face(-1.393,.552,-.603,.967,.162,'#fff','coachCard');
 B(-.896,.014,-1.355,.029,1.135,1.455,'#5f9ba4','coachShade');
 for(let x of [-1.921,-.886])rod([x,-1.184,-.611],[x,.864,-.611],.025,steel);
 rod([-.89,-.461,-.617],[-.89,-.461,-1.933],.019,frame);
 B(-.79,-.785,-1.601,.204,.763,.284,steel);
 B(-.79,-.328,-1.598,.271,.193,.243,teal);
 B(-.784,-.317,-1.466,.227,.138,.032,coal);
 B(-.784,-.312,-1.444,.143,.098,.032,'#71959d','litDecor');

 // Real-time destination LED display above the front glass.
 B(-.516,.718,-1.968,1.413,.255,.163,coal);
 face(-.517,.719,-1.88,1.356,.223,'#fff','coachLED');

 // Overhead handrails, grab straps & vertical stanchions.
 for(let x of [-.609,-.92]){
  rod([x,.787,-.76],[x,.787,5.588],.019);
  for(let j=0;j<12;j++)loop(x,.792,-.507+.49*j);
 }
 for(let z of [-.632,.828,2.995,5.021]){
  for(let x of [-.566,-.924])rod([x,-1.175,z],[x,.898,z],.0185);
 }

 // Lower-deck passenger seats (right-rear rows 4..6 are split out for double-decker stairwell).
 for(let i=0;i<7;i++){
  const z=.292+i*.771;
  for(let x of [-1.665,-1.196,-.265,.182]){
   if(i===0&&x>-.544)continue;
   if(i>=4&&x>-.544)continue;
   seat(x,z,i===0&&x<-.55);
  }
 }
 B(-.745,-.127,5.751,2.461,2.018,.114,ivory);

 // Non-slip floor, safety strip, fare box & Dafeng citizen card validator.
 quad([[-1.93,-1.272,-1.98],[.44,-1.272,-1.98],[.44,-1.272,5.76],[-1.93,-1.272,5.76]],'#35464a','coachFloor');
 B(-.97,-1.255,1.95,.07,.018,7.3,yellow,'litDecor');
 B(.30,-1.245,-1.52,.55,.12,.62,steel);B(.30,-1.19,-1.88,.55,.045,.055,yellow);
 B(.31,-1.18,2.22,.08,.06,1.08,yellow);B(.31,-1.12,2.22,.06,.12,.98,'#4e5d5e');

 // Double glass middle door & standing bay.
 for(let x of [-.02,.34]){B(x,-.35,2.66,.035,1.37,.08,frame);B(x,-.35,2.66,.018,1.18,.025,'#b9d7d1','coachShade');B(x,-1.01,2.66,.045,.055,.12,yellow)}
 B(.16,.34,2.66,.78,.05,.08,frame);B(.16,-1.05,2.66,.78,.045,.08,yellow);

 // Fare box & Citizen Card Validator pedestal near the front entry (live LCD & animated 3D card terminal mounts atop right pedestal).
 B(-.45,-.73,-1.47,.31,.45,.29,steel);B(-.45,-.51,-1.31,.26,.15,.05,'#163038');face(-.45,-.50,-1.278,.22,.09,'#8af5d0','litDecor');
 B(.06,-.79,-1.42,.25,.65,.3,steel);
 B(-.76,.72,-1.71,.82,.08,.08,warm);B(-.76,.64,-1.69,.82,.05,.05,frame);

 // Safety hardware, stop request bell housings, ceiling lights & vents.
 B(-1.02,-.22,-.58,.12,.58,.12,'#d94b3b');B(-1.02,-.18,-.50,.16,.08,.03,'#ffdf83','litDecor');
 for(let z of [-.74,1.48,3.72]){B(.39,.18,z,.045,.18,.04,'#d84a42');B(.39,.18,z,.065,.05,.03,'#ffd875','litDecor')}
 for(let z of [.828,2.995,5.021]){B(-.566,.06,z,.046,.11,.046,'#24353c')}
 for(let x of [-1.52,-1.05,-.58,-.11,.36]){B(x,.91,1.85,.23,.035,.12,'#d8f5ea','litDecor');B(x,.885,1.85,.12,.025,.16,'#243a3f')}
 for(let z of [-.3,1.05,2.4,3.75,5.1])B(-1.62,.89,z,.3,.025,.13,'#b6cbc3');
 B(-.73,.92,4.42,.72,.03,.85,frame);B(-.73,.94,4.42,.58,.018,.69,'#a9d8d0','coachShade');
 for(let z of [-.25,1.1,2.45,3.8,5.15]){rod([.08,.78,z],[.08,.23,z],.012,'#e5a548');loop(.08,.78,z)}

 // Elevated five-seat rear bench & rear observation glass.
 for(let x of [-1.55,-1.08,-.61,-.14,.33]){B(x,-.80,5.35,.40,.18,.48,steel);B(x,-.55,5.45,.39,.56,.12,cobalt);B(x,-.26,5.37,.38,.10,.12,'#e3923c')}
 B(-.73,.12,5.72,2.42,1.72,.09,ivory);B(-.73,.25,5.66,2.12,1.30,.03,'#8fc6c6','coachShade');
}

function lowerRoofHatchGeometry(){
 // Closes the stairwell cutout cleanly on single-decker buses (1路/2路/4路).
 B(.121,.977,3.975,.762,.116,2.15,ivory);
}

function lowerRearRightSeatsGeometry(){
 // Present on single-decker buses; swapped out for the stairwell on double-deckers.
 for(let i=4;i<7;i++){
  const z=.292+i*.771;
  for(let x of [-.265,.182])seat(x,z,false);
 }
}

function upperDeckBaseGeometry(){
 // Crisp angled stairwell climbing from lower right rear (z=2.98, y=-1.16) to upper deck (z=4.98, y=+1.04).
 const steps=10;
 for(let i=0;i<steps;i++){
  const sy=-1.06+i*.21;
  const sz=3.06+i*.192;
  B(.10,sy,sz,.64,.055,.21,'#495b62');
  B(.10,sy+.032,sz-.095,.64,.016,.028,yellow,'litDecor');
 }
 // Stairwell side stringers, glass guard & dual yellow/steel diagonal handrails.
 B(-.24,-.06,4.02,.042,2.24,2.04,'#93b6bc','coachShade');
 rod([-.24,-.72,3.00],[-.24,1.38,4.96],.022,yellow);
 rod([.40,-.72,3.00],[.40,1.38,4.96],.022,steel);
 rod([-.24,-1.16,3.00],[-.24,1.88,3.00],.022,steel);
 rod([-.24,.98,4.96],[-.24,1.88,4.96],.022,steel);
 // Overhead stairwell sign facing the lower aisle.
 B(.08,.62,2.96,.68,.16,.04,coal);
 face(.08,.62,2.936,.64,.13,'#fff','coachStairSign');

 // Upper Deck floor at y = +1.04 with clean open cutout around the stairwell (x > -0.26, z: 2.90..5.05).
 const fy=1.04;
 quad([[-1.94,fy,-2.04],[.44,fy,-2.04],[.44,fy,2.92],[-1.94,fy,2.92]],'#839298','coachDeckFloor');
 quad([[-1.94,fy,2.92],[-.26,fy,2.92],[-.26,fy,5.02],[-1.94,fy,5.02]],'#839298','coachDeckFloor');
 quad([[-1.94,fy,5.02],[.44,fy,5.02],[.44,fy,5.70],[-1.94,fy,5.70]],'#839298','coachDeckFloor');
 // Upper deck center aisle runner strip.
 B(-.74,fy+.012,.85,.42,.014,5.4,'#536770');
 B(-.74,fy+.016,-1.84,2.26,.016,.05,yellow,'litDecor');

 // Stairwell safety glass balustrade on the upper deck.
 B(-.25,fy+.44,3.96,.032,.86,2.06,'#8fc2cc','coachShade');
 B(.09,fy+.44,2.94,.68,.86,.032,'#8fc2cc','coachShade');
 rod([-.25,fy+.88,2.94],[-.25,fy+.88,4.98],.020,steel);
 rod([-.25,fy+.88,2.94],[.44,fy+.88,2.94],.020,steel);
 // Upper deck stop bell housing on stairwell post.
 B(-.30,fy+.72,2.88,.048,.11,.048,'#24353c');

 // Waist-high body skirt + full 360 panoramic glass safety railings + brushed steel grab rail.
 for(let s of [-1,1]){
  const x=s===1?.45:-1.93;
  B(x,fy+.20,1.83,.076,.40,7.78,ivory);
  B(x,fy+.41,1.83,.088,.044,7.78,frame);
  B(x,fy+.70,1.83,.024,.56,7.68,'#91c5d0','coachShade');
  rod([x-s*.02,fy+.96,-2.04],[x-s*.02,fy+.96,5.68],.022,steel);
  for(let z of [-2.02,-.55,.95,2.45,3.95,5.66]){
   rod([x-s*.01,fy+.38,z],[x-s*.01,fy+.96,z],.018,frame);
  }
 }
 // Front panoramic viewing rail & wide unobstructed curved-style glass header.
 B(-.74,fy+.21,-2.05,2.44,.42,.10,ivory);
 B(-.74,fy+.44,-2.04,2.44,.055,.11,frame);
 B(-.74,fy+.73,-2.04,2.34,.56,.028,'#8dc1cc','coachShade');
 rod([-1.92,fy+1.00,-2.02],[.44,fy+1.00,-2.02],.024,steel);
 // Front panoramic handrail & upper stop bell housing.
 rod([-1.84,fy+.82,-1.68],[.36,fy+.82,-1.68],.019,yellow);
 rod([-.74,fy+.02,-1.68],[-.74,fy+.82,-1.68],.019,steel);
 B(-.74,fy+.72,-1.62,.052,.11,.048,'#24353c');

 // Rear safety glass & backrest rail.
 B(-.74,fy+.24,5.71,2.44,.48,.10,ivory);
 B(-.74,fy+.72,5.70,2.32,.52,.028,'#8dc1cc','coachShade');
 rod([-1.92,fy+.98,5.68],[.44,fy+.98,5.68],.022,steel);

 // Upper Deck Panoramic Seats (raised by baseY = +2.20 so cushion sits cleanly above fy = 1.04).
 const upperBaseY=2.20;
 // Front-row VIP panoramic seats (priority ochre trim!).
 for(let x of [-1.62,-1.16,-.26,.18])seat(x,-1.05,true,upperBaseY);
 // Mid panoramic rows.
 for(let z of [-.12,.80,1.72]){
  for(let x of [-1.62,-1.16,-.26,.18])seat(x,z,false,upperBaseY);
 }
 // Left-side rows beside stairwell.
 for(let z of [2.66,3.58,4.48]){
  for(let x of [-1.62,-1.16])seat(x,z,false,upperBaseY);
 }
 // Rear upper sky-view 5-seat bench.
 for(let x of [-1.55,-1.08,-.61,-.14,.33]){
  B(x,fy+.34,5.32,.40,.14,.46,steel);
  B(x,fy+.58,5.46,.39,.52,.10,cobalt);
  B(x,fy+.84,5.42,.38,.09,.11,'#e3923c');
 }
}

function upperCanopyGeometry(){
 // 3路 · 公园花海: sleek panoramic glass-roofed upper deck with slim arches & soft LED coves.
 const ry=2.84;
 for(let s of [-1,1]){
  const x=s===1?.45:-1.93;
  B(x,ry-.08,1.83,.09,.14,7.76,ivory);
  B(x-s*.14,ry-.13,1.83,.06,.022,7.52,'#f6fff8','litDecor');
  for(let z of [-2.02,-.55,.95,2.45,3.95,5.66]){
   B(x,2.40,z,.052,.86,.056,coal);
  }
 }
 // Slim cross roof bows & panoramic tinted sky skylight panels.
 for(let z of [-2.02,-.55,.95,2.45,3.95,5.66]){
  B(-.74,ry-.02,z,2.44,.07,.09,ivory);
 }
 B(-.74,ry+.03,1.83,2.24,.026,7.48,'#a3d4df','coachShade');
}

function upperOpenAirGeometry(){
 // 5路 · 全域湿地: 100% open-air sky viewing deck with sleek aerodynamic front wind deflector & rear safety arch.
 // Aerodynamic curved-feel front glass wind deflector lip.
 B(-.74,2.14,-2.00,2.36,.24,.026,'#9bd2de','coachShade');
 rod([-1.92,2.26,-1.98],[.44,2.26,-1.98],.018,steel);
 // Rear sky-tour brushed steel rollbar arch (open sky everywhere overhead!).
 rod([-1.91,2.00,5.64],[-1.91,2.62,5.56],.028,steel);
 rod([.43,2.00,5.64],[.43,2.62,5.56],.028,steel);
 rod([-1.91,2.62,5.56],[.43,2.62,5.56],.030,steel);
 // Subtle warm deck perimeter accents along side rails.
 for(let s of [-1,1]){
  const x=s===1?.41:-1.89;
  B(x,1.46,1.83,.024,.026,7.4,'#fff6dc','litDecor');
 }
}

function drawLED(q){
 const line=q.busLine?busLineById(q.busLine.id):null;
 const dwell=q.busDwell>0?Math.ceil(q.busDwell):0;
 const stopPos=line?`${(q.busLine.index||0)+1}/${line.stops.length}站`:'';
 const label=(dwell?'本站 · ':line?'开往 · ':'')+(q.dest?.name||'大丰漫游'),near=q.remaining<170&&q.nav;
 const sub=dwell?`停靠 ${dwell}s`:q.busPause?'暂停观景':near?'即将到达':line?(line.short||line.name.split('·')[0].trim()):q.nav?'观光专车':'车窗留影';
 const distVal=q.nav?(q.remaining>999?(q.remaining/1000).toFixed(1)+' km':Math.max(0,Math.round(q.remaining/10)*10)+' m'):'';
 const val=dwell?(stopPos||'Y 发车'):stopPos?(stopPos+' '+distVal).trim():distVal;
 const accent=line?.color||'#127774';
 const key=label+sub+val+accent;if(key===displayKey)return;displayKey=key;
 const g=screen;g.fillStyle='#0a181b';g.fillRect(0,0,1152,186);
 g.fillStyle=accent;g.fillRect(0,0,1152,14);
 g.textBaseline='middle';g.textAlign='left';
 g.fillStyle=dwell?'#7cf2c8':'#ffbd5e';g.font='bold 58px '+F;g.fillText(sub,30,100,286);
 g.strokeStyle='#b3975d';g.lineWidth=2;g.beginPath();g.moveTo(323,36);g.lineTo(323,156);g.stroke();
 g.textAlign='center';g.font='bold 68px '+F;g.fillStyle='#ffc566';g.fillText(label,618,100,520);
 g.textAlign='right';g.font='bold 46px '+F;g.fillStyle='#c6ebb3';g.fillText(val,1116,102,240);
 for(let j=14;j<186;j+=5){g.fillStyle='#09191830';g.fillRect(0,j,1152,1.21)}
 mats.coachLED.map.needsUpdate=true;
}

export function hideBus(){
 if(cabin)cabin.visible=false;
 if(busPromptEl)busPromptEl.hidden=true;
 if(busToastEl)busToastEl.hidden=true;
 if(validatorRig){validatorRig.cardMesh.visible=false;validatorRig.rippleMesh.visible=false}
 cardAnimTimer=0;
 validatorScreenTimer=0;
 validatorScreenMode='idle';
 validatorLcdKey='';
 tourBoardingSeq+=1;
 lastPromptKey='';
 prevHeading=null;
}

export function busFrame(q,cam,time){
 if(!cabin){
  makeArt();
  cabin=chunkGroup(cabinGeometry,false);
  cabin.name='观光公交 · 车厢';
  lowerRoofHatch=chunkGroup(lowerRoofHatchGeometry,false);
  lowerRearRightSeats=chunkGroup(lowerRearRightSeatsGeometry,false);
  upperDeckBase=chunkGroup(upperDeckBaseGeometry,false);
  upperCanopy=chunkGroup(upperCanopyGeometry,false);
  upperOpenAir=chunkGroup(upperOpenAirGeometry,false);
  upperDeckBase.visible=upperCanopy.visible=upperOpenAir.visible=false;
  cabin.add(lowerRoofHatch,lowerRearRightSeats,upperDeckBase,upperCanopy,upperOpenAir);
  buildCabinActors();
  scene.add(cabin);
 }

 const dt=clamp(lastFrameTime?time-lastFrameTime:1/60,.001,.08);
 lastFrameTime=time;

 // Derive smooth steering & longitudinal acceleration (works for both auto-drive and live fleet buses).
 const h=q.heading||0;
 let rawSteer=Number.isFinite(q.steer)&&Math.abs(q.steer)>.005?q.steer:0;
 if(prevHeading!==null&&Math.abs(rawSteer)<.005){
  let dh=h-prevHeading;
  while(dh>PI)dh-=TAU;
  while(dh<-PI)dh+=TAU;
  rawSteer=clamp((dh/dt)*1.45,-1,1);
 }
 prevHeading=h;
 const spd=q.speed||0;
 const rawAccel=clamp((spd-prevSpeed)/dt,-6,6);
 prevSpeed=spd;
 smoothSteer+=(rawSteer-smoothSteer)*(1-Math.exp(-dt*7.5));
 smoothAccel+=(rawAccel-smoothAccel)*(1-Math.exp(-dt*6.0));

 // Toggle Double-Decker 2nd-floor panoramic viewing deck automatically for 3路 & 5路.
 const dd=isDoubleDecker(q);
 const openTop=isOpenTopBus(q);
 lowerRoofHatch.visible=!dd;
 lowerRearRightSeats.visible=!dd;
 upperDeckBase.visible=dd;
 upperCanopy.visible=dd&&!openTop;
 upperOpenAir.visible=dd&&openTop;

 // Keep cabin height/glide silky-smooth even if external loop did not invoke busCabinStep this frame.
 const b=ensureCabinState(q);
 if(b){
  if(!dd&&b.deck){b.deck=0;b.targetY=deckTargetY(b)}
  if(b._stepStamp!==sim.time){
   b.targetY=deckTargetY(b);
   const yRate=Math.abs(b.targetY-b.y)>.6?5.4:9.2;
   b.y+=(b.targetY-b.y)*(1-Math.exp(-dt*yRate));
   if(Math.abs(b.targetY-b.y)<.001)b.y=b.targetY;
   if(b.gliding){
    const gw=1-Math.exp(-dt*7.5);
    b.x+=(b.targetX-b.x)*gw;b.z+=(b.targetZ-b.z)*gw;
    if(Math.hypot(b.targetX-b.x,b.targetZ-b.z)<.006){b.x=b.targetX;b.z=b.targetZ;b.gliding=false}
   }
  }
 }

 const f=clamp(Math.abs(spd)*.11,0,1);
 const a=q.busAnchor||{x:cam.position.x,y:cam.position.y,z:cam.position.z};
 cabin.visible=true;
 cabin.position.set(a.x,a.y??cam.position.y,a.z);
 cabin.position.y+=f*Math.sin(time*8.32)*.002;
 cabin.rotation.set(roadPitch(a.x,a.z,h),-h,-smoothSteer*f*.012,'YXZ');
 cabin.updateMatrixWorld(true);

 animateCabinActors(q,time,dt);
 drawLED(q);
 updateBusPromptUi(q);
}
