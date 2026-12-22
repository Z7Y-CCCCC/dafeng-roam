// Player touring car. SI units. +yaw = right, +pitch = nose up, +roll =
// weight on the left. The world transform is at the model origin, not an axle.
// Nothing here depends on requestAnimationFrame or a wall-clock audio buffer.
import {roadPitch} from './defengGrade.js';
export const axleFront=1.356,axleRear=1.383,halfTrack=.837,radius=.348;
const L=axleRear+axleFront,TAU=2*Math.PI;
const clip=(v,a,b)=>v<a?a:v>b?b:v;
const approach=(x,y,k,dt)=>x+(y-x)*(-Math.expm1(-dt*k));
const norm=x=>Math.atan2(Math.sin(x),Math.cos(x));
const deg=180/Math.PI;
export const steeringLock=v=>Math.atan2(L,Math.hypot(4.22,v*v/6.82));
export function freshCar(){
 return {gas:0,brake:0,rackSpeed:0,curvature:0,spin:0,lat:0,acc:0,
  roll:0,rollV:0,pitch:0,pitchV:0,heave:0,heaveV:0,head:0,chase:0,fov:0,
  wheel:[0,0,0,0],distance:[0,0,0,0],rim:0,gear:1,rpm:815,shift:0,load:0,
  rubber:0,bump:0,hold:0,contact:0,signal:0,blink:false,flasher:0,cancel:false,signalTurn:0,automatic:false}
}
export function resetCar(q){q.car=freshCar();q.tyrePhase=0}
// Analytic damped response to a constant input over one physics step.
// Allows the chassis to settle after release, without a frame-dependent kick.
function suspension(c,key,vkey,target,dt,w,zeta){
 const b=w*Math.sqrt(1-zeta*zeta),a=w*zeta,t=b*dt,
  k=Math.exp(-a*dt),S=k*Math.sin(t)/b,C=k*Math.cos(t),x=c[key]-target,v=c[vkey];
 c[key]=target+x*C+(v+a*x)*S;
 c[vkey]=v*C-(a*v+w*w*x)*S
}
export function setSignal(q,side,automatic=false){
 const c=q.car;
 if(!automatic&&c.signal===side)side=0;
 if(c.signal===side&&c.automatic===automatic)return;
 c.signal=side;c.flasher=c.signalTurn=0;c.cancel=false;c.automatic=automatic;c.blink=side!==0
}
function signals(q,dt,turn){
 const c=q.car;
 if(!c.signal)return;
 c.signalTurn+=turn*c.signal;
 if(c.signalTurn>.29||q.wheelAngle*c.signal>.18&&Math.abs(q.speed)>.8)c.cancel=true;
 c.flasher+=dt;
 if(c.cancel&&Math.abs(q.wheelAngle)<.029&&Math.abs(c.spin)<.15||
     c.signalTurn<-.33||c.automatic&&(!q.auto||c.flasher>12))setSignal(q,0);
 c.blink=!!c.signal&&c.flasher%.755<.374
}
// A short push gives a small course correction. Holding the key winds the
// rack farther; counter-steering takes up slack sooner than a fresh input.
// Steering at rest turns the rack only. Rolling radius comes from the axle.
function rack(q,dt,axis,v){
 const c=q.car,lock=steeringLock(v);
 const goal=axis*(.77+.23*Math.abs(axis))*lock,old=q.wheelAngle;
 const release=Math.abs(axis)<.003,reverse=goal*old<0;
 const natural=release?13.1+Math.min(10,v*.95):reverse?18:12.4+Math.min(7,v*.46);
 const delta=goal-old,d=c.rackSpeed-natural*delta,k=Math.exp(-natural*dt);
 const step=delta+(-delta+d*dt)*k;
 const speedLimit=(reverse?2.64:release?2.04:1.76)+Math.min(v,6)*.055;
 c.rackSpeed=clip((c.rackSpeed-natural*d*dt)*k,-speedLimit,speedLimit);
 q.wheelAngle=old+clip(step,-dt*speedLimit,dt*speedLimit);
 if(Math.abs(q.wheelAngle-goal)<.000035&&Math.abs(c.rackSpeed)<.003){q.wheelAngle=goal;c.rackSpeed=0}
 q.steer=clip(q.wheelAngle/lock,-1,1)
}
// Explicit pedal state prevents a single S frame from jumping into reverse.
// Opposing pedal = brake, release = engine drag, space = hold at zero.
export function carStep(q,dt,axis,pedal,boost,braking,p,handbrake=false){
 const c=q.car,v=Math.abs(q.speed),sign=Math.sign(q.speed);
 const nitroOn=(q.sport?.nitroTime||0)>0,miniOn=(q.sport?.miniBoostTime||0)>0,cwwOn=!!q.sport?.cww,driftLevel=q.sport?.drift||0;
 const effectivePedal=(nitroOn||miniOn)&&pedal>=0&&!braking?Math.max(pedal,.82):pedal;
 const wanted=Math.sign(effectivePedal);
 const opposing=wanted&&sign&&wanted!==sign,reverse=effectivePedal<0;
 const handbrakeInput=!!handbrake||(q.sport?.handbrake||0)>.05;
 const shiftDrift=handbrakeInput&&Math.abs(axis)>.2&&v>3.1&&pedal>=0;
 const brakeDrift=braking&&Math.abs(axis)>.32&&v>5.2&&pedal>=0;
 const handbrakeDrift=shiftDrift||brakeDrift;
 if(c.contact&&wanted!==c.contact)c.contact=0;
 const stop=braking||opposing;
 c.hold=Math.max(0,c.hold-dt);
 const brakeTarget=braking?1:opposing?Math.abs(effectivePedal)*.81:0;
 c.brake=approach(c.brake,brakeTarget,brakeTarget?20:18,dt);
 const gas=stop||c.hold>0||c.contact?0:Math.abs(effectivePedal);
 c.gas=approach(c.gas,gas,gas>c.gas?9.6:16,dt);
 if(!gas&&c.gas<.003)c.gas=0;
 const loss=.43+.039*v+.00132*v*v;
 // Gravity is signed along the car's nose. Resolve it along actual travel
 // when backing up. Brakes and the standstill hold always take precedence.
 const grade=p&&!q.auto&&!stop&&(v||wanted)?clip(9.81*Math.sin(roadPitch(p.x,p.z,q.heading)),-1.5,1.5):0;
 if(stop){
  const decel=handbrakeDrift?(.65+4.2*c.brake):(.65+10.23*c.brake);
  q.speed=sign*Math.max(0,v-dt*decel);
  if(opposing&&q.speed===0)c.hold=.154
 }else if(wanted&&!c.contact&&!c.hold){
  const top=reverse?5.64:cwwOn?46.5:nitroOn?41.5:miniOn?34.5:boost?36:24.55;
  const cap=top*Math.abs(effectivePedal);
  const thrust=(reverse?4.06:cwwOn?13.2:nitroOn?10.8:miniOn?8.6:boost?6.02:5.24)/(1+(v/(cwwOn?40:nitroOn?36:miniOn?30:boost?26:20))**1.74);
  const torque=thrust*(.11+.89*c.gas)*(1-.27*Math.sin(Math.PI*c.shift/.24));
  const driftLoss=shiftDrift?(1.1+1.5*driftLevel)*Math.min(1,v/10):0;
  const dv=clip(cap-v,-Math.max(.06,loss+driftLoss+.32+wanted*grade)*dt,Math.max(shiftDrift?-driftLoss:.06,torque-.21*loss-driftLoss-wanted*grade)*dt);
  q.speed=wanted*Math.max(0,v+dv)
 }else q.speed=sign*Math.max(0,v-dt*(loss+(shiftDrift?(1.15+1.4*driftLevel):0)+Math.max(0,1-v)*.72+sign*grade*Math.min(1,v)));
 if(Math.abs(q.speed)<.00003)q.speed=0;
 const speed=Math.abs(q.speed);
 rack(q,dt,axis,speed);
 const driftYaw=handbrakeDrift?Math.max(driftLevel,.25):driftLevel>.15?driftLevel:0;
 const k=Math.tan(q.wheelAngle)/L*(1+(speed>3.1?driftYaw*.22:0));
 // Combined slip: less lateral force is available during heavy braking.
 // A smooth saturation is used instead of a hard high-speed steering cut.
 const brakeGrip=Math.max(c.brake,shiftDrift?.38+.25*driftLevel:0);
 const side=speed*speed*k,limit=7.75-2.02*brakeGrip*(handbrakeDrift?.55:1);
 const tire=k/Math.pow(1+(side/limit)**4,.25);
 c.curvature=approach(c.curvature,tire,13.6+19/(1+speed*.42),dt);
 if(speed<.03)c.curvature=tire;
 c.spin=q.speed*c.curvature;
 q.stopLights=!!(braking||opposing||c.brake>.32&&q.speed>=0);
 return c.spin
}
export function stopAtKerb(q,impact){
 const c=q.car;
 if(impact>.38)c.bump=clip(-q.speed*.041,-.32,.19);
 c.contact=Math.sign(q.speed);c.spin=c.gas=0;c.curvature=Math.tan(q.wheelAngle)/L
}
const up=[0,7.4,12.7,18.5,24.3,30.25,99],ratios=[0,440,275,201,153,119,98];
function gearbox(q,dt,v){
 const c=q.car,old=c.gear;
 c.shift=Math.max(0,c.shift-dt);
 if(q.speed<-.015)c.gear=-1;
 else if(!c.shift||v<.18){
  if(old<1)c.gear=1;
  else if(v>up[old])c.gear++;
  else if(old>1&&v<up[old-1]-.93)c.gear--
 }
 if(c.gear!==old&&old>0&&c.gear>0)c.shift=.24;
 const throttle=c.gas;
 c.load=approach(c.load,q.stopLights?0:throttle*(1-c.shift*2.73),12.8,dt);
 const rpm=Math.max(815+Math.min(830,860*c.load),v*(c.gear===-1?403:ratios[c.gear])+175*c.load);
 c.rpm=approach(c.rpm,rpm,c.shift?12.2:9.45,dt)
}
// Called AFTER collision and autopilot. Each contact patch accumulates its
// own signed path length, even when backing out or taking over mid-bend.
export function carFeedback(q,dt,lastSpeed,lastHeading,dx,dz,braking){
 const c=q.car,v=Math.abs(q.speed),change=norm(q.heading-lastHeading),mid=lastHeading+change*.5;
 const co=Math.cos(mid),si=Math.sin(mid),along=si*dx-co*dz,across=co*dx+si*dz;
 const travel=Math.hypot(dx,dz)*Math.sign(along);
 q.tyrePhase=(q.tyrePhase+travel/radius)%TAU;
 for(let i=0;i<4;i++){
  const x=i<2?-halfTrack:halfTrack,z=i%2?axleRear:-axleFront;
  const dist=travel?Math.sign(along)*Math.hypot(along-change*x,across-change*z):0;
  c.distance[i]+=dist;c.wheel[i]=(c.wheel[i]+dist/radius)%TAU
 }
 const a=clip((q.speed-lastSpeed)/dt,-10.3,6.6);
 if(q.auto){
  c.spin=change/dt;c.curvature=clip(change/Math.max(.0001,along),-.228,.228);
  const goal=Math.atan(L*c.curvature);
  q.wheelAngle=approach(q.wheelAngle,goal,17,dt);q.steer=clip(q.wheelAngle/steeringLock(v),-1,1);
  const stop=!!braking||a< -1.2,hold=braking&&v<.25;
  c.rackSpeed=0;c.brake=approach(c.brake,Math.max(hold?.38:stop?.124:0,clip(-a*.16,0,1)),14,dt);
  c.gas=stop?0:approach(c.gas,clip(.19+a*.18,0,1),10,dt);q.stopLights=stop
 }
 c.acc=approach(c.acc,a,13.6,dt);
 c.lat=approach(c.lat,clip(q.speed*change/dt,-7.4,7.4),14.6,dt);
 c.bump*=Math.exp(-dt*10);
 const surface=(Math.sin(q.trip*.82)+.38*Math.sin(q.trip*2.42+.36))*.00187*Math.min(1,v*.21);
 suspension(c,'roll','rollV',.00645*c.lat,dt,10.85,.78);
 suspension(c,'pitch','pitchV',.00356*c.acc+.095*c.bump,dt,12.45,.76);
 suspension(c,'heave','heaveV',surface-.00062*Math.abs(c.lat)+.031*c.bump,dt,17.2,.71);
 c.head=approach(c.head,clip(c.spin*.099,-.058,.058)*Math.min(1,v*.33),8.7,dt);
 c.chase=approach(c.chase,clip(c.spin*.139+(q.sport?.slipAngle||0)*.34,-.18,.18),8.1,dt);
 c.fov=approach(c.fov,clip((v-3)*.145,0,4.15)+(q.sport?.fovBoost||0),4.4,dt);
 c.rim=-q.wheelAngle*(10.6-3.1*Math.abs(q.wheelAngle));
 const sportScrub=q.sport?.screech||0;
 c.rubber=approach(c.rubber,Math.max(Math.min(1,v*.19)*clip((Math.abs(c.lat)-1.65)/5.9,0,1),sportScrub*.95),8.6,dt);
 gearbox(q,dt,v);signals(q,dt,change)
}
// Seat and horizon are distinct: the cabin is attached to the sprung mass;
// the driver's head stabilises most of the pitch and roll. No random noise.
export function carEye(cam,p,q,reduced){
 const c=q.car,co=Math.cos(q.heading),si=Math.sin(q.heading),f=Math.cos(q.look);
 const u=-.333-(reduced?0:c.roll*.57+c.lat*.0021),z=reduced?0:c.pitch*.65;
 cam.position.set(p.x+u*co-z*si,p.eye+(reduced?0:c.heave*.56-.21*c.roll),p.z+u*si+z*co);
 if(reduced)return;
 cam.rotation.y-=c.head*f*f;
 cam.rotation.x+=c.pitch*.27*f;
 cam.rotation.z=c.roll*.18*f
}
export function carState(q){
 const c=q.car,r=(x,k=3)=>+x.toFixed(k);
 return {angle:r(q.wheelAngle),tyre:r(q.tyrePhase),braking:q.stopLights,reverse:q.speed<-.02,
  rpm:Math.round(c.rpm),gear:c.gear<0?'R':'D'+c.gear,turn:r(c.spin),roll:r(c.roll*deg,2),pitch:r(c.pitch*deg,2),
  steering:r(-c.rim*deg,1),lateral:r(c.lat,2),longitudinal:r(c.acc,2),pedal:r(c.gas,2),
  tyres:c.wheel.map(a=>r(a)),signal:c.signal<0?'left':c.signal>0?'right':null,blink:c.blink}
}
