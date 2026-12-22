// Shared driving sport layer.  It is deliberately simulation-only: no
// teleporting, no route edits and no collision bypass.  Drift builds nitro;
// the rider spends it with N or the HUD button.  R toggles a bicycle/motorcycle
// wheelie and the steering lean is exposed as a separate, inspectable state.
import {clamp} from './layout.js';

function addNitro(s,gain){
 s.n2oCards=s.n2oCards||0;
 s.nitro=(s.nitro||0)+gain;
 while(s.nitro>=1&&s.n2oCards<2){
  s.n2oCards++;
  s.nitro-=1;
  s.cardFlash=.85;
  s.cardEvent=(s.cardEvent||0)+1;
 }
 s.nitro=clamp(s.nitro,0,1);
}
export function freshSport(){
 return {
  drift:0,nitro:0,nitroPulse:0,nitroTime:0,lean:0,wheelie:false,wheelieBlend:0,airTime:0,trick:0,slipAngle:0,handbrake:0,fovBoost:0,screech:0,
  n2oCards:0,cardFlash:0,cardEvent:0,miniReady:0,miniCharges:0,miniBoostTime:0,comboTag:'',comboTimer:0,driftGain:0,driftPeak:0,wasDrifting:false,doubleCount:0,doubleWindow:0,wasWheelie:false,cww:0
 };
}
export function triggerNitro(q){
 if(![1,2,4].includes(q.mode))return false;
 const s=q.sport||(q.sport=freshSport());
 if((s.n2oCards||0)>0){
  s.n2oCards--;
  const isCww=(s.miniBoostTime||0)>0||(s.miniReady||0)>0;
  if((s.miniReady||0)>0)s.miniReady=0;
  s.nitroPulse=Math.min(1,(s.nitroPulse||0)+1);
  s.nitroTime=Math.max(s.nitroTime||0,2.85)+(isCww?.25:0);
  s.cww=isCww?1:0;
  s.comboTag=isCww?'CWW 氮气大喷!':'N2O 氮气大喷!';
  s.comboTimer=isCww?1.65:1.45;
  return isCww?'cww':'n2o'
 }
 if(s.nitro<.18)return false;
 s.nitro-=.18;
 const isCww=(s.miniBoostTime||0)>0||(s.miniReady||0)>0;
 if((s.miniReady||0)>0)s.miniReady=0;
 s.nitroPulse=Math.min(1,(s.nitroPulse||0)+1);
 s.nitroTime=Math.max(s.nitroTime||0,1.45)+(isCww?.25:0);
 s.cww=isCww?1:0;
 s.comboTag=isCww?'CWW 氮气大喷!':'N2O 氮气喷射!';
 s.comboTimer=1.35;
 return isCww?'cww':true
}
export function triggerMiniBoost(q){
 if(q.mode!==1&&q.mode!==2&&q.mode!==4)return false;
 const s=q.sport||(q.sport=freshSport());
 if((s.miniReady||0)<=0)return false;
 if((s.miniCharges||1)>1){
  s.miniCharges--;
  s.miniReady=Math.min(1.35,Math.max(s.miniReady,.92));
 }else{
  s.miniCharges=0;
  s.miniReady=0;
 }
 s.miniBoostTime=Math.max(s.miniBoostTime||0,.68);
 if((s.nitroTime||0)>0){
  s.cww=1;s.nitroTime+=.25;s.comboTag='CWW 氮气大喷!';s.comboTimer=1.6;
  return 'cww'
 }
 if((s.doubleWindow||0)>0){
  s.doubleCount=(s.doubleCount||1)+1;s.doubleWindow=1.85;s.comboTag='双喷!';s.comboTimer=1.45;
  return 'double'
 }
 s.doubleCount=1;s.doubleWindow=1.85;s.comboTag='小喷!';s.comboTimer=1.25;
 return 'mini'
}
export function toggleWheelie(q){
 if(q.mode!==1&&q.mode!==4)return false;
 const s=q.sport||(q.sport=freshSport());s.wheelie=!s.wheelie;return s.wheelie
}
export function sportStep(q,dt,steer,throttle,braking,handbrake=false){
 const s=q.sport||(q.sport=freshSport()),bike=q.mode===1||q.mode===4,moto=q.mode===4,car=q.mode===2,v=Math.abs(q.speed);
 // QQ 飞车式漂移由 Shift 单独决定；普通 Space/S 刹车不能偷偷积氮气。
 const driftIntent=!!handbrake&&throttle>.05;
 const cornerDrift=(bike||car)&&driftIntent&&v>3.1&&Math.abs(steer)>.2;
 // QQ 飞车式手感：Shift/手刹 + 方向键在高速时进入漂移；自行车也
 // 允许轻微侧滑，但不把普通刹车误判成漂移。
 const tapDrift=(car||moto||bike)&&driftIntent&&v>5.2&&Math.abs(steer)>.32;
 const slipping=cornerDrift||tapDrift;
 s.handbrake=tapDrift?clamp((s.handbrake||0)+dt*5,0,1):Math.max(0,(s.handbrake||0)-dt*6);
 s.drift=clamp(s.drift+(slipping?dt*((tapDrift?.68:.34)+v*.026):-dt*.24),0,1);
 if(slipping){
  const gain=dt*((tapDrift?.24:.135)+s.drift*.32);
  addNitro(s,gain);
  s.driftGain=(s.driftGain||0)+gain;
  s.driftPeak=Math.max(s.driftPeak||0,s.drift);
  s.trick=Math.min(1,s.trick+dt*.55);
 }else{
  if(s.wasDrifting&&(s.driftGain||0)>=.05&&v>3.0){
   s.miniReady=Math.max(s.miniReady||0,1.35);
   s.miniCharges=Math.max(s.miniCharges||0,(s.driftPeak||0)>=.32?2:1);
  }
  s.driftGain=0;s.driftPeak=0;
 }
 s.wasDrifting=slipping;
 const maxSlip=car?.21:moto?.26:.32;
 const slipTarget=slipping?clamp(Math.sign(steer)*s.drift*maxSlip*(.45+.55*Math.min(1,v/14)),-maxSlip,maxSlip):0;
 s.slipAngle=(s.slipAngle||0)+(slipTarget-(s.slipAngle||0))*(1-Math.exp(-dt*(slipping?7.5:6.2)));
 const maxLean=moto?.62:bike?.46:.22;
 const leanTarget=car?clamp(-steer*(.09+v*.008),-maxLean,maxLean):clamp(-steer*(moto?.28+v*.019:.21+v*.017),-maxLean,maxLean);
 s.lean+=(leanTarget-s.lean)*(1-Math.exp(-dt*(moto?9.5:8.5)));
 if(s.nitroTime>0){s.nitroTime=Math.max(0,s.nitroTime-dt);s.nitroPulse=Math.max(0,s.nitroPulse-dt*1.15)}
 if((s.miniBoostTime||0)>0)s.miniBoostTime=Math.max(0,s.miniBoostTime-dt);
 if((s.miniReady||0)>0){s.miniReady=Math.max(0,s.miniReady-dt);if(s.miniReady===0)s.miniCharges=0}
 if((s.cardFlash||0)>0)s.cardFlash=Math.max(0,s.cardFlash-dt);
 if((s.comboTimer||0)>0)s.comboTimer=Math.max(0,s.comboTimer-dt);
 if((s.doubleWindow||0)>0)s.doubleWindow=Math.max(0,s.doubleWindow-dt);
 if(s.nitroTime<=0&&(s.miniBoostTime||0)<=0)s.cww=0;
 const fovTarget=s.cww?(car?7.2:moto?7.8:6.0):s.nitroTime>0?(car?5.4:moto?6.0:4.6):(s.miniBoostTime||0)>0?(car?3.2:moto?3.6:2.6):0;
 s.fovBoost=(s.fovBoost||0)+(fovTarget-(s.fovBoost||0))*(1-Math.exp(-dt*7.5));
 const screechTarget=slipping&&v>4.5?clamp(s.drift*(.5+.5*Math.min(1,v/15)),0,1):0;
 s.screech=(s.screech||0)+(screechTarget-(s.screech||0))*(1-Math.exp(-dt*10));
 const wheel=s.wheelie&&bike&&v>1.2&&!braking;
 s.wheelieBlend+=(Number(wheel)-s.wheelieBlend)*(1-Math.exp(-dt*7.2));
 if(wheel&&v>3.2)addNitro(s,dt*.095);
 if(s.wasWheelie&&!wheel&&v>3.0){s.miniReady=Math.max(s.miniReady||0,1.15);s.miniCharges=Math.max(s.miniCharges||0,1)}
 s.wasWheelie=wheel;
 if(q.cycle)q.cycle.wheelieBlend=s.wheelieBlend;
 s.airTime=wheel?Math.min(9,s.airTime+dt):Math.max(0,s.airTime-dt*2);
 s.trick=Math.max(0,s.trick-dt*.12);
 if(s.cww)return moto?1.46:bike?1.40:1.38;
 if(s.nitroTime>0)return moto?1.38:bike?1.34:1.30;
 if((s.miniBoostTime||0)>0)return moto?1.24:bike?1.22:1.18;
 return 1
}
export function sportState(q){
 const s=q.sport||freshSport();return {drift:+s.drift.toFixed(3),nitro:+s.nitro.toFixed(3),n2oCards:s.n2oCards||0,boosting:s.nitroTime>0,miniBoosting:(s.miniBoostTime||0)>0,miniReady:+(s.miniReady||0).toFixed(2),cww:!!s.cww,comboTag:(s.comboTimer||0)>0?s.comboTag:'',lean:+s.lean.toFixed(3),wheelie:s.wheelie,wheelieBlend:+s.wheelieBlend.toFixed(3),airTime:+s.airTime.toFixed(2),slipAngle:+(s.slipAngle||0).toFixed(3),screech:+(s.screech||0).toFixed(3),fovBoost:+(s.fovBoost||0).toFixed(2)}
}
