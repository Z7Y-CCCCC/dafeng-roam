// Bicycle dynamics are sampled on the same clock as locomotion.  No wall-clock
// noise or sprite bob: a stationary rider is still, and a coasting rider stops
// pedalling even while the wheels continue to turn.
import {clamp,groundHeight,TAU} from './layout.js';
import {onRoad} from './town.js';
import {carEye} from './carDynamics.js';
import {bridgeLift,roadPitch} from './defengGrade.js';
const tau=TAU,base=.036,wheelbase=1.126;
const ease=(x,y,k,dt)=>x+(y-x)*(1-Math.exp(-dt*k));
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function freshCycle(){
 return {crank:.96,wheel:0,bar:0,lean:0,power:0,rpm:0,spin:0,brake:0,gear:1,
  load:0,grade:0,heave:0,shake:0,roll:0,fov:0,front:base,rear:base,ground:base,
  impulse:0,chain:0,grip:0,coast:0,impact:0,travel:0,plant:1,scoot:0,road:0,hand:0,wheelieBlend:0};
}
export function stopCycle(q){
 if(!q.cycle)return;
 const {crank,wheel,ground,front,rear,grade}=q.cycle;
 Object.assign(q.cycle,freshCycle(),{crank,wheel,ground,front,rear,grade})
}
// Only the footprint under a tire counts.  The original road strip starts
// several cm above the world plane.  Never sample an upstairs room from below.
function wheelHeight(x,z){
 const h=bridgeLift(x,z);if(h)return h+base;
 const y=groundHeight(x,z,0);
 return y>base?Math.min(.32,y):onRoad(x,z,.008)?base:Math.max(.022,y)
}
function axle(p,q,d){
 const x=p.x+Math.sin(q.heading)*d,z=p.z-Math.cos(q.heading)*d;
 // Route samples describe the carriageway. Follow its bridge profile,
 // without picking up nearby curbs when the route smooths a corner.
 if(q.auto)return base+bridgeLift(x,z);
 const y=wheelHeight(x,z);
 if(y>.158)return y;
 // A 353 mm wheel meets a lip before its hub crosses it.  A short rounded
 // support envelope avoids a discontinuous pop, for both riding directions.
 const u=Math.sin(q.heading),v=-Math.cos(q.heading);
 let best=y;
 for(const a of [-.247,-.128,.128,.247]){
  const h=wheelHeight(x+u*a,z+v*a);
  best=Math.max(best,h-(Math.abs(a)>.2?.1008:.024))
 }
 return best
}
export function seatCycle(p,q){
 q.cycle=freshCycle();
 const c=q.cycle;
 c.front=axle(p,q,wheelbase*.5);c.rear=axle(p,q,-wheelbase*.5);
 c.ground=(c.front+c.rear)*.5;
 c.grade=roadPitch(p.x,p.z,q.heading,(c.front-c.rear)/wheelbase);
 p.h=c.ground
}
export function pedalStep(q,dt,throttle,boost,brake,yard,handbrake=false){
 const c=q.cycle,v=Math.abs(q.speed),reverse=q.speed<0,moto=q.mode===4,nitroOn=(q.sport?.nitroTime||0)>0,miniOn=(q.sport?.miniBoostTime||0)>0,cwwOn=!!q.sport?.cww,driftLevel=q.sport?.drift||0;
 const effectiveThrottle=(nitroOn||miniOn)&&throttle>=0&&!brake?Math.max(throttle,.85):throttle;
 const stop=brake||effectiveThrottle<0&&!reverse&&q.speed>.01||effectiveThrottle>0&&reverse;
 const handbrakeInput=!!handbrake||(q.sport?.handbrake||0)>.05;
 const shiftDrift=handbrakeInput&&Math.abs(q.steer)>.2&&v>3.1&&throttle>=0;
 const brakeDrift=moto&&brake&&Math.abs(q.steer)>.32&&v>5.2&&throttle>=0;
 const handbrakeDrift=shiftDrift||brakeDrift;
 const cap=moto?(yard?9.4:cwwOn?32.5:nitroOn?28.5:miniOn?24.5:boost?22.8:18.5):(yard?5.93:cwwOn?17.5:nitroOn?15.5:miniOn?13.6:boost?13.13:8.52);
 // Relaxed city riding vs standing effort. One short peak at each downstroke (smooth engine torque on motorcycle).
 const push=Math.max(0,effectiveThrottle),target=cap*push;
 const effort=stop?0:push*(.38+.62*clamp((target-q.speed)/(moto?3.6:2.15),0,1));
 c.load=ease(c.load,effort,effort>c.load?10:15,dt);
 const pulse=moto?1:.924-.144*Math.cos(c.crank*2-.35);
 const baseAccel=moto?(cwwOn?9.4:nitroOn?7.6:miniOn?7.0:boost?6.15:5.25):(cwwOn?6.2:nitroOn?5.2:miniOn?4.8:boost?3.94:3.52);
 const accel=baseAccel*pulse*(1-(moto?.42:.52)*clamp(v/cap,0,1));
 const gradeResistance=clamp(9.81*Math.sin(c.grade),-1.5,1.5);
 const driftDrag=shiftDrift?(moto?1.35:.85)*(.35+.65*driftLevel)*Math.min(1,v/9):0;
 const drag=(moto?(.24+.0056*v*v+.022*v):(.19+.0093*v*v+.025*v))+driftDrag;
 if(brake)q.speed=Math.sign(q.speed)*Math.max(0,v-dt*(handbrakeDrift?4.4:moto?(v>1?9.8:7.2):(v>1?7.89:6.07)));
 else if(stop)q.speed=Math.sign(q.speed)*Math.max(0,v-dt*(moto?6.8:5.36));
 else if(effectiveThrottle<0){
  // S brakes first, then lets the rider scoot the bike backwards on foot.
  q.speed=Math.max(q.speed-(moto?2.9:2.53)*dt,Math.min(q.speed+3.51*dt,effectiveThrottle*(moto?2.35:1.87)))
 }else if(push>.003){
  const maxPush=Math.max(shiftDrift?-driftDrag:.4,accel*(.35+.65*c.load)-gradeResistance-driftDrag);
  q.speed+=clamp(target-q.speed,-dt*(v>cap+.01?1.43:drag),maxPush*dt);
 }else{
  // A freewheel can gain speed downhill. Ease gravity out at walking
  // speed as the rider puts a foot down; never roll away from a stop.
  const coast=reverse?Math.max(.06,drag-gradeResistance):drag+gradeResistance*Math.min(1,v/.65);
  q.speed=Math.sign(q.speed)*Math.max(0,v-coast*dt)
 }
 if(Math.abs(q.speed)<.0006)q.speed=0;
 // Low speed steering can turn into an alley.  At road speed bound the
 // available steering angle by a comfortable lateral acceleration.
 const steerLimit=moto?Math.atan(wheelbase*5.8/(v*v+10.5)):Math.atan(wheelbase*4.74/(v*v+7.12));
 const driftYaw=handbrakeDrift?Math.max(driftLevel,.24):driftLevel>.15?driftLevel:0;
 const yawRate=q.speed*Math.tan(q.steer*steerLimit)/wheelbase*(1+(v>3.1?driftYaw*(moto?.22:.16):0));
 c.bar=ease(c.bar,q.steer*steerLimit,moto?17:19,dt);
 return yawRate
}
export function cycleStep(p,q,dt,lastSpeed,lastHeading,dx,dz,push,braking){
 const c=q.cycle,travel=Math.hypot(dx,dz),v=Math.abs(q.speed);
 const dir=q.speed<0?-1:1;
 const rate=norm(q.heading-lastHeading)/dt;
 const acceleration=clamp((q.speed-lastSpeed)/dt,-7.9,4);
 const slowing=braking||push<0&&lastSpeed>0||q.auto&&acceleration<-.96;
 if(q.auto)c.load=ease(c.load,slowing?0:clamp(.48+acceleration*.21,.15,1),9,dt);
 const underLoad=push>0&&q.speed>.018&&!slowing||q.auto&&v>.1&&!slowing;
 c.power=ease(c.power,underLoad?1:0,underLoad?10.8:17,dt);
 c.brake=ease(c.brake,slowing&&v>.01?1:0,slowing?14:9,dt);
 c.grip=ease(c.grip,braking?1:slowing?.74:0,15,dt);
 c.coast=ease(c.coast,!underLoad&&v>.39?1:0,12,dt);
 // The left foot comes off the pedal at a stop. Both feet alternate on
 // the ground while backing the bike out; the freewheel does not drive them.
 c.scoot=ease(c.scoot,q.speed<-.04?1:0,13,dt);
 c.plant=ease(c.plant,1-clamp((q.speed-.018)/.495,0,1),13,dt);
 if(c.plant<.0001)c.plant=0;
 if(c.plant>.9999)c.plant=1;
 c.spin=ease(c.spin,rate,11,dt);
 if(q.auto)c.bar=ease(c.bar,clamp(Math.atan(wheelbase*rate/Math.max(v,1)),-.42,.42),15,dt);
 // Three gear ranges on bicycle; five-speed transmission and engine RPM on motorcycle.
 const moto=q.mode===4;
 if(moto){
  const up=[0,5.5,10.2,15.0,20.5,99];
  if(c.gear<1)c.gear=1;
  else if(c.gear<5&&v>up[c.gear])c.gear++;
  else if(c.gear>1&&v<up[c.gear-1]-1.2)c.gear--;
  const ratios=[0,760,480,340,260,210];
  const desired=clamp(1400+v*ratios[c.gear]+(underLoad?1150*c.load:0)+(q.sport?.nitroTime>0?950:0),1400,8600);
  c.rpm=ease(c.rpm,desired,underLoad?8.6:10.5,dt);
 }else{
  if(c.gear===1&&v>3.55)c.gear=2;
  if(c.gear===2&&v>6.87)c.gear=3;
  if(c.gear===3&&v<5.73)c.gear=2;
  if(c.gear===2&&v<2.94)c.gear=1;
  const desired=underLoad?clamp(v*[0,25.3,15.3,10.8][c.gear],17,110):0;
  c.rpm=ease(c.rpm,desired,underLoad?7.35:17.3,dt);
  if(c.rpm<.25)c.rpm=0;
  c.crank=(c.crank+dt*c.rpm*tau/60)%tau;
 }
 c.wheel=(c.wheel+dir*travel/(moto?.29:.353))%tau;
 c.travel+=dir*travel;
 const maxLat=moto?.56:.395;
 const lateral=clamp(Math.atan2(v*c.spin,9.81),-maxLat,maxLat);
 const leanTarget=-lateral*clamp(v*(moto?.52:.61),0,1)*(moto?.92:.79);
 c.lean=ease(c.lean,leanTarget,moto?9.2:8.3,dt);
 c.hand=moto?0:Math.sin(c.crank-.56)*c.power*(.34+.66*c.load);
 c.roll=c.lean+c.hand*.019+c.plant*(1-c.scoot)*.023;
 c.wheelieBlend=q.sport?.wheelieBlend||0;
 c.chain=ease(c.chain,clamp(acceleration/6.9,-1,.49),10.7,dt);
 c.fov=ease(c.fov,clamp((v-.15)*(moto?.22:.241),0,moto?4.8:2.77)+(q.sport?.fovBoost||0),4.9,dt);
 // Contact heights stay relative to the terrain. Only pitch combines both
 // slopes, so a long climb doesn't generate a series of kerb impacts.
 const front=axle(p,q,wheelbase*.5),rear=axle(p,q,-wheelbase*.5);
 const ground=(front+rear)*.5,delta=ground-c.ground,travelRate=clamp(v/5.45,0,1);
 c.front=front;c.rear=rear;c.ground=ground;
 c.grade=ease(c.grade,roadPitch(p.x,p.z,q.heading,(front-rear)/wheelbase),21,dt);
 c.impulse=ease(c.impulse,clamp(delta/dt,-2,2),19,dt);
 c.impact=Math.max(c.impact*Math.exp(-dt*9.6),Math.min(1,Math.abs(delta/dt)*.48));
 const d=c.travel;
 // Millimetre-scale road buzz is integrated by distance, not by a random
 // shake timer. The rider and basket respond at different frequencies.
 c.road=(Math.sin(3.227*d)+.36*Math.sin(9.148*d+.057)+.22*Math.sin(14.53*d+.48))*travelRate;
 c.shake=ease(c.shake,c.road*.00228+.008*c.impulse,31,dt);
 c.heave=moto?.24*c.shake:-.0051*Math.cos(c.crank*2-.29)*c.power*(.46+.54*c.load)+.263*c.shake;
 p.h=ground
}
export function rideCamera(cam,p,q,chase,reduced){
 if((q.mode===2||q.mode===3)&&!chase)cam.rotation.x+=roadPitch(p.x,p.z,p.yaw)*(reduced?.52:.72);
 if(q.mode===2&&!chase){carEye(cam,p,q,reduced);return}
 const c=q.cycle;
 if((q.mode!==1&&q.mode!==4)||!c||reduced)return;
 if(chase)return;
 const x=-c.lean*.61+c.hand*.0148;
 const z=c.chain*.033-(q.mode===4?0:.0059*c.power*Math.sin(c.crank*2+.29));
 const co=Math.cos(q.heading),si=Math.sin(q.heading);
 cam.position.x+=x*co-z*si;cam.position.z+=x*si+z*co;
 cam.position.y+=c.heave-.123*c.lean*c.lean+.006*c.chain;
 // Human vestibular stabilisation: most lean belongs to the bicycle. The
 // world remains almost level, very little pitching, and no induced yaw.
 const forward=Math.cos(q.look);
 const wheelie=q.sport?.wheelieBlend??c.wheelieBlend??0;
 cam.rotation.x+=(.019*c.chain+.109*c.grade+.022*c.shake)*forward;
 cam.rotation.x+=wheelie*(q.mode===4?.14:.11)*forward;
 cam.rotation.z=((q.mode===4?.16:.122)*c.lean+.0019*c.hand)*forward
}
export function cyclingState(q){
 const c=q.cycle;if((q.mode!==1&&q.mode!==4)||!c)return null;
 return {rpm:+c.rpm.toFixed(1),gear:c.gear,coasting:c.coast>.5,brake:c.grip>.25,
  lean:+(c.lean*180/Math.PI).toFixed(2),wheel:+c.wheel.toFixed(3),crank:+c.crank.toFixed(3),
  front:+c.front.toFixed(3),rear:+c.rear.toFixed(3)}
}

