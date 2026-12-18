// Public approach points. World x is east; the two street centre lines are
// not parallel. Never substitute a station on one for a station on the other.
// See research/civic/hengdaEdges for the overhead tie and panorama readings.
export const northRoad=1302,canalRoad=206,schoolX=3010.6,bridgeX=2891.6;
const paveLimits=[2880.4,3103.1];
const southLimits=[2981.3,3048.6];
export const station=(e,x,d=0)=>(x-e.a.x+e.v*d)/e.u;
export function hengdaCrossing(e){
 if(e.index!==canalRoad)return;
 const t=station(e,schoolX);
 if(t>0&&t<e.L&&!e.crossings.some(u=>Math.abs(u-t)<1.4))e.crossings.push(t)
}
// The bridge cuts the canal-side kerb only. It is not a second zebra, nor
// grounds for lowering the kerb by the opposite building.
export function sideAprons(e,side){
 return e.index===canalRoad&&side<0?[...e.aprons,[station(e,bridgeX,-e.w*.5),4.47]]:e.aprons
}
export function canalCuts(e,side,a,b,cuts){
 if(e.index!==canalRoad)return;
 for(const x of side<0?paveLimits:southLimits){
  const t=station(e,x,side*e.w*.5);
  if(t>a&&t<b)cuts.push(t)
 }
}
export function canalBrick(e,side,t){
 if(e.index!==canalRoad)return false;
 const x=e.a.x+e.u*t-e.v*e.w*.5*side,[lo,hi]=side<0?paveLimits:southLimits;
 return x>=lo&&x<hi
}
