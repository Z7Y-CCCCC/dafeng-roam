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
  impulse:0,chain:0,grip:0,coast:0,impact:0,travel:0,plant:1,scoot:0,road:0,hand:0};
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
export function pedalStep(q,dt,throttle,boost,brake,yard){
 const c=q.cycle,v=Math.abs(q.speed),reverse=q.speed<0;
 const stop=brake||throttle<0&&!reverse&&q.speed>.01||throttle>0&&reverse;
 const cap=yard?5.93:boost?13.13:8.52;
 // Relaxed city riding vs standing effort. One short peak at each downstroke.
 const push=Math.max(0,throttle),target=cap*push;
 const effort=stop?0:push*(.38+.62*clamp((target-q.speed)/2.15,0,1));
 c.load=ease(c.load,effort,effort>c.load?10:15,dt);
 const pulse=.924-.144*Math.cos(c.crank*2-.35);
 const accel=(boost?3.94:3.52)*pulse*(1-.52*clamp(v/cap,0,1));
 const gradeResistance=clamp(9.81*Math.sin(c.grade),-1.5,1.5);
 const drag=.19+.0093*v*v+.025*v;
 if(brake)q.speed=Math.sign(q.speed)*Math.max(0,v-dt*(v>1?7.89:6.07));
 else if(stop)q.speed=Math.sign(q.speed)*Math.max(0,v-dt*5.36);
 else if(throttle<0){
  // S brakes first, then lets the rider scoot the bike backwards on foot.
  q.speed=Math.max(q.speed-2.53*dt,Math.min(q.speed+3.51*dt,throttle*1.87))
 }else if(push>.003){
  const maxPush=Math.max(.4,accel*(.35+.65*c.load)-gradeResistance);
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
 const steerLimit=Math.atan(wheelbase*4.74/(v*v+7.12));
 const yawRate=q.speed*Math.tan(q.steer*steerLimit)/wheelbase;
 c.bar=ease(c.bar,q.steer*steerLimit,19,dt);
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
 // Three gear ranges, blending the effective ratio rather than jumping the
 // crank when speed crosses a gear boundary. A freewheel decouples the pedals.
 if(c.gear===1&&v>3.55)c.gear=2;
 if(c.gear===2&&v>6.87)c.gear=3;
 if(c.gear===3&&v<5.73)c.gear=2;
 if(c.gear===2&&v<2.94)c.gear=1;
 const desired=underLoad?clamp(v*[0,25.3,15.3,10.8][c.gear],17,110):0;
 c.rpm=ease(c.rpm,desired,underLoad?7.35:17.3,dt);
 if(c.rpm<.25)c.rpm=0;
 c.crank=(c.crank+dt*c.rpm*tau/60)%tau;
 c.wheel=(c.wheel+dir*travel/.353)%tau;
 c.travel+=dir*travel;
 const lateral=clamp(Math.atan2(v*c.spin,9.81),-.395,.395);
 const leanTarget=-lateral*clamp(v*.61,0,1)*.79;
 c.lean=ease(c.lean,leanTarget,8.3,dt);
 c.hand=Math.sin(c.crank-.56)*c.power*(.34+.66*c.load);
 c.roll=c.lean+c.hand*.019+c.plant*(1-c.scoot)*.023;
 c.chain=ease(c.chain,clamp(acceleration/6.9,-1,.49),10.7,dt);
 c.fov=ease(c.fov,clamp((v-.15)*.241,0,2.77),4.9,dt);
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
 c.heave=-.0051*Math.cos(c.crank*2-.29)*c.power*(.46+.54*c.load)+.263*c.shake;
 p.h=ground
}
export function rideCamera(cam,p,q,chase,reduced){
 if(q.mode>=2&&!chase)cam.rotation.x+=roadPitch(p.x,p.z,p.yaw)*(reduced?.52:.72);
 if(q.mode===2&&!chase){carEye(cam,p,q,reduced);return}
 const c=q.cycle;
 if((q.mode!==1&&q.mode!==4)||!c||reduced)return;
 if(chase)return;
 const x=-c.lean*.61+c.hand*.0148;
 const z=c.chain*.033-.0059*c.power*Math.sin(c.crank*2+.29);
 const co=Math.cos(q.heading),si=Math.sin(q.heading);
 cam.position.x+=x*co-z*si;cam.position.z+=x*si+z*co;
 cam.position.y+=c.heave-.123*c.lean*c.lean+.006*c.chain;
 // Human vestibular stabilisation: most lean belongs to the bicycle. The
 // world remains almost level, very little pitching, and no induced yaw.
 const forward=Math.cos(q.look);
 cam.rotation.x+=(.019*c.chain+.109*c.grade+.022*c.shake)*forward;
 cam.rotation.x-=c.wheelieBlend*.12*forward;
 cam.rotation.z=(.122*c.lean+.0019*c.hand)*forward
}
export function cyclingState(q){
 const c=q.cycle;if((q.mode!==1&&q.mode!==4)||!c)return null;
 return {rpm:+c.rpm.toFixed(1),gear:c.gear,coasting:c.coast>.5,brake:c.grip>.25,
  lean:+(c.lean*180/Math.PI).toFixed(2),wheel:+c.wheel.toFixed(3),crank:+c.crank.toFixed(3),
  front:+c.front.toFixed(3),rear:+c.rear.toFixed(3)}
}

