// Shared driving sport layer.  It is deliberately simulation-only: no
// teleporting, no route edits and no collision bypass.  Drift builds nitro;
// the rider spends it with N or the HUD button.  R toggles a bicycle/motorcycle
// wheelie and the steering lean is exposed as a separate, inspectable state.
import {clamp} from './layout.js';

export function freshSport(){
 return {drift:0,nitro:0,nitroPulse:0,nitroTime:0,lean:0,wheelie:false,wheelieBlend:0,airTime:0,trick:0};
}
export function triggerNitro(q){
 const s=q.sport||(q.sport=freshSport());
 if(s.nitro<.18)return false;
 s.nitro-=.18;s.nitroPulse=Math.min(1,s.nitroPulse+1);s.nitroTime=Math.max(s.nitroTime,1.12);return true
}
export function toggleWheelie(q){
 if(q.mode!==1&&q.mode!==4)return false;
 const s=q.sport||(q.sport=freshSport());s.wheelie=!s.wheelie;return s.wheelie
}
export function sportStep(q,dt,steer,throttle,braking){
 const s=q.sport||(q.sport=freshSport()),bike=q.mode===1||q.mode===4,v=Math.abs(q.speed);
 const slipping=(bike||q.mode===2)&&v>3.1&&Math.abs(steer)>.2&&!braking;
 s.drift=clamp(s.drift+(slipping?dt*(.29+v*.024):-dt*.19),0,1);
 if(slipping)s.nitro=clamp(s.nitro+dt*(.085+s.drift*.23),0,1);
 if(slipping)s.trick=Math.min(1,s.trick+dt*.5);
 s.lean+=(clamp(-steer*(.21+v*.017),-.72,.72)-s.lean)*(1-Math.exp(-dt*8.5));
 if(s.nitroTime>0){s.nitroTime=Math.max(0,s.nitroTime-dt);s.nitroPulse=Math.max(0,s.nitroPulse-dt*1.4)}
 const wheel=s.wheelie&&bike&&v>1.2&&!braking;
 s.wheelieBlend+=(Number(wheel)-s.wheelieBlend)*(1-Math.exp(-dt*7));
 s.airTime=wheel?Math.min(9,s.airTime+dt):Math.max(0,s.airTime-dt*2);
 s.trick=Math.max(0,s.trick-dt*.12);
 return s.nitroTime>0?(bike?1.34:1.26):1
}
export function sportState(q){
 const s=q.sport||freshSport();return {drift:+s.drift.toFixed(3),nitro:+s.nitro.toFixed(3),boosting:s.nitroTime>0,lean:+s.lean.toFixed(3),wheelie:s.wheelie,wheelieBlend:+s.wheelieBlend.toFixed(3),airTime:+s.airTime.toFixed(2)}
}
