// 黄海东路南岸，从百货大楼东巷到沿河支路。See huanghaiReturnSurvey.cjs.
// These are independent from the existing Ping An Bank / Hengda compound.
// Two former slabs spanned the centre alley. Only these two are removed.
export const returnReplaced=(x,z)=>x===2747&&z===940||x===2746&&z===963;
export const returnZone=(x,z)=>x>2695.06&&x<2811.19&&z>915.09&&z<978.28;
export const returnApproaches=[
 {x:2701.84,z:915.48,r:3.763},{x:2744.2,z:916.74,r:2.584},
 {x:2800.16,z:917.27,r:3.944}
];
export const returnBlocks=[];
const round=n=>+n.toFixed(3);
function wall(type,l,t,r,b,h,radius=0){
 const a=radius>0?1:-1,R=Math.abs(radius),cx=a>0?r-R:l+R,cz=t+R;
 const outline=R?Array.from({length:13},(_,j)=>{
  const f=Math.PI*.5*j/12;
  return [round(cx+a*R*Math.sin(f)),round(cz-R*Math.cos(f))]
 }):[];
 if(R)outline.push([a>0?r:l,b],[a>0?l:r,b],[a>0?l:r,t]);
 else outline.push([l,t],[r,t],[r,b],[l,b]);
 if(a>0&&R)outline.reverse();
 return {type,x:round((l+r)/2),z:round((b+t)/2),w:round(r-l),d:round(b-t),h,k:2,l,t,r,b,R,cx,cz,outline,returnShell:true}
}
function shell(...params){
 const q=wall(...params);q.i=50200+returnBlocks.length;returnBlocks.push(q)
}
// The glazed corner is the NW return. Three main bays between it and the
// actual void beneath the stacked signs. The tall building curves at the NE.
shell('baisheng',2708.69,929.68,2740.38,948.96,14.32,-7.91);
shell('sanyou',2748.04,930.14,2794.36,948.48,24.82,6.63);
// Only the small stair at the easterly wall is solid. The overhead board
// is drawn from the same coordinates as its search record WITHOUT becoming
// a building in the collision grid or an impassable rectangle on the map.
export const returnHeader=wall('passage',2740.38,929.914,2748.04,931.762,10.762);
shell('stair',2745.947,932.176,2748.04,940.286,3.738);
// Low rear bars separated from the commercial street wall by a cross lane.
// Only the roof rhythm is visible; avoid fictitious signs facing the yard.
shell('rearWest',2709.48,954.37,2739.91,973.212,12.72);
shell('rearStone',2747.23,953.94,2766.24,971.82,9.436);
shell('rearRound',2766.24,953.94,2783.62,971.82,10.35);
shell('rearBlue',2783.62,953.94,2793.46,971.82,8.927);
