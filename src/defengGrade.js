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
export const bridgeLift=(x,z)=>onDeck(x,z)?ordinate(z):0;
// Elevations add, so combine their directional derivatives before converting
// back to a rotation. A measured wheel slope already includes the deck: use
// it IN PLACE of the analytic bridge slope, never in addition to it.
const deckSlope=z=>(crown*Math.PI/length)*Math.sin(2*Math.PI*(z-northEnd)/length);
const tilt=(angle,slope)=>slope?Math.atan(Math.tan(angle)+slope):angle;
export function roadPitch(x,z,yaw,localSlope=onDeck(x,z)?-Math.cos(yaw)*deckSlope(z):0){
 return tilt(terrainPitch(x,z,yaw),localSlope)
}
export function roadRoll(x,z,yaw){
 return tilt(terrainRoll(x,z,yaw),onDeck(x,z)?Math.sin(yaw)*deckSlope(z):0)
}
// The 811 road stub stops outside the eastern wall. There is no accidental
// portal from that lower road onto the bridge or through the sidewall.
export function deckRail(x,z,r){
 if(z<northEnd-r||z>southEnd+r||x<230||x>283)return false;
 const u=Math.abs(x-axis(z));
 return u<.57+r||Math.abs(u-10.79)<.267+r
}
