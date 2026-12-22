// S226, the newer pair of carriageways, not the earlier crossing farther
// east. Extents follow OSM ways 765519762 / 765519764. The vertical curve,
// clearances and transverse dimensions are game approximations, not a survey.
// A single road ordinate drives the tessellated deck, wheels and cameras.
import {terrainPitch,terrainRoll} from './terrain.js';
export const northEnd=-3893,southEnd=-3283;
const crown=8.13,length=southEnd-northEnd;
const axis=z=>z< -3691.4?257.3-(z+3691.4)*(1.1/406.2):
 z< -3527?257.3-(z+3691.4)*(.4/164.4):256.9-(z+3527)*(17/532.7);
export function deckSpan(e){
 if(e.index<661||e.index>663||e.k!==59)return null;
 return [Math.max(0,(northEnd-e.a.z)/e.v),Math.min(e.L,(southEnd-e.a.z)/e.v)]
}
export const overCanal=(e,t,r=0)=>!!e.deck&&t>=e.deck[0]-r&&t<=e.deck[1]+r;
export const onDeck=(x,z,pad=0)=>z>=northEnd&&z<=southEnd&&x>232&&x<282&&Math.abs(x-axis(z))<=11.11+pad;
export const ordinate=z=>z<=northEnd||z>=southEnd?0:crown*.5*(1-Math.cos(2*Math.PI*(z-northEnd)/length));
export const bridgeLift=(x,z)=>{
 if(onDeck(x,z))return ordinate(z);
 return activeArchLift(x,z)
};
// Verified 二卯酉河 road-bridge arch profiles (district.json crossings + 34 m
// approach ramps, >=69 m clear of all 16 flat landmark pads, max grade <=0.032).
// deckFollowsGrade stays false until streets.js / bridgePlace.js / canals.js
// lift their bridge-deck meshes with canalArchLift (currently those decks only
// follow terrainY via meshPages.js; lifting bridgeLift alone would float traffic).
export const canalArchBridges=[
 {id:'xikang',name:'西康中路桥',edge:291,cx:177.84,cz:806.16,u:-0.01757,v:0.99985,halfW:15.5,halfLen:56.5,crown:1.10,deckFollowsGrade:false},
 {id:'changxin',name:'常新北路桥',edge:310,cx:1316.24,cz:826.38,u:-0.02010,v:0.99980,halfW:17.5,halfLen:56.5,crown:1.15,deckFollowsGrade:false},
 {id:'renmin',name:'人民桥',edge:360,cx:2640.26,cz:848.58,u:0.01147,v:0.99993,halfW:15.6,halfLen:56.51,crown:1.05,deckFollowsGrade:false},
 {id:'kangping',name:'康平南路桥',edge:383,cx:3371.92,cz:857.50,u:-0.01746,v:0.99985,halfW:12.0,halfLen:56.5,crown:1.05,deckFollowsGrade:false},
 {id:'dongning',name:'东宁南路桥',edge:404,cx:3968.94,cz:864.78,u:-0.02429,v:0.99970,halfW:14.5,halfLen:56.5,crown:1.10,deckFollowsGrade:false},
 {id:'chunliu',name:'春柳南路桥',edge:426,cx:4745.97,cz:874.25,u:-0.01837,v:0.99983,halfW:15.5,halfLen:56.5,crown:1.15,deckFollowsGrade:false},
 {id:'fenghua',name:'丰华路桥',edge:462,cx:5918.28,cz:886.69,u:-0.03446,v:0.99941,halfW:17.0,halfLen:56.51,crown:1.15,deckFollowsGrade:false}
];
function evalArch(b,x,z,pad=0){
 const dx=x-b.cx,dz=z-b.cz;
 const s=dx*b.u+dz*b.v;
 if(Math.abs(s)>=b.halfLen)return null;
 const lat=Math.abs(-dx*b.v+dz*b.u);
 if(lat>b.halfW+pad)return null;
 const phase=Math.PI*s/b.halfLen;
 const lift=b.crown*.5*(1+Math.cos(phase));
 const ds=-(b.crown*Math.PI/(2*b.halfLen))*Math.sin(phase);
 return {lift,gx:ds*b.u,gz:ds*b.v}
}
export function canalArchLift(x,z,pad=0){
 for(const b of canalArchBridges){
  const r=evalArch(b,x,z,pad);
  if(r)return r.lift
 }
 return 0
}
export function canalArchGradient(x,z,pad=0){
 for(const b of canalArchBridges){
  const r=evalArch(b,x,z,pad);
  if(r)return [r.gx,r.gz]
 }
 return [0,0]
}
function activeArchLift(x,z){
 for(const b of canalArchBridges){
  if(!b.deckFollowsGrade)continue;
  const r=evalArch(b,x,z);
  if(r)return r.lift
 }
 return 0
}
function activeBridgeGradient(x,z){
 if(onDeck(x,z))return [0,deckSlope(z)];
 for(const b of canalArchBridges){
  if(!b.deckFollowsGrade)continue;
  const r=evalArch(b,x,z);
  if(r)return [r.gx,r.gz]
 }
 return [0,0]
}
// Elevations add, so combine their directional derivatives before converting
// back to a rotation. A measured wheel slope already includes the deck: use
// it IN PLACE of the analytic bridge slope, never in addition to it.
const deckSlope=z=>(crown*Math.PI/length)*Math.sin(2*Math.PI*(z-northEnd)/length);
const tilt=(angle,slope)=>slope?Math.atan(Math.tan(angle)+slope):angle;
export function roadPitch(x,z,yaw,localSlope){
 if(localSlope===undefined){
  const [gx,gz]=activeBridgeGradient(x,z);
  localSlope=Math.sin(yaw)*gx-Math.cos(yaw)*gz
 }
 return tilt(terrainPitch(x,z,yaw),localSlope)
}
export function roadRoll(x,z,yaw){
 const [gx,gz]=activeBridgeGradient(x,z);
 return tilt(terrainRoll(x,z,yaw),Math.cos(yaw)*gx+Math.sin(yaw)*gz)
}
// The 811 road stub stops outside the eastern wall. There is no accidental
// portal from that lower road onto the bridge or through the sidewall.
export function deckRail(x,z,r){
 if(z<northEnd-r||z>southEnd+r||x<230||x>283)return false;
 const u=Math.abs(x-axis(z));
 return u<.57+r||Math.abs(u-10.79)<.267+r
}
