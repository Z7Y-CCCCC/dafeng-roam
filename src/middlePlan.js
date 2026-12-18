// The two public frontages of the old hospital compound. Mirror the drawn
// roofs into the map and collision grid; the overhead gallery is NOT a wall.
// Sources, control points and dating: research/civic/westAudit/middle.md.
const removed=new Set([28980430,29560281,28970277,28590280,28750309]);
export const middleReplaced=(x,z)=>x>2850&&x<2960&&z>=270&&z<440&&removed.has(x*10000+z);
// Keep roadside planting clear of the two mouths, not the whole length of
// either pavement. These cuts lower a kerb, they do not add a routing edge.
export const middleApproaches=[
 {x:2927.8,z:470.4,r:5.53},{x:2928.3,z:459.7,r:5.8},
 {x:2928.75,z:451.6,r:4.27},{x:2927.7,z:249.58,r:4.24},
 {x:2927.7,z:258.17,r:4.38},{x:2927.7,z:269.6,r:6.22},
 {x:2927.7,z:282.3,r:6.64}
];
export const middleBlocks=[];
function shell(type,x0,z0,x1,z1,h){
 const i=43500+middleBlocks.length;
 middleBlocks.push({x:(x0+x1)*.5,z:(z0+z1)*.5,w:x1-x0,d:z1-z0,h,k:0,i,type,middle:true})
}
// Front garage, small booth and low granite name wall, south of the yard.
shell('silo',2882.3,416.7,2921.62,452.2,15.74);
shell('guard',2933.75,456.13,2941.08,461.59,3.93);
shell('name',2899.16,460.29,2921.7,461.4,2.25);
// Five-storey street wing and stepped return. The former extraction had
// three isolated 55–60 m towers in place of the connected lower roofs.
shell('west',2854.22,265.89,2908.38,283.63,17.2);
shell('return',2908.38,263.51,2921.22,296.18,16.64);
shell('rear',2846.3,299.21,2910.5,318.31,23.89);
shell('canteen',2934.17,261.59,2974.82,296.25,19.78);
shell('northBox',2931.7,252.34,2936.34,255.7,2.88);

// Junzheng Lane, looking north from Dahua Rd. The east row was missing
// altogether on the coarse layer. These are street wings in front of the
// existing blocks, not replacements for the red roofs behind them.
// The public passage at 753.2 m runs between two facing return walls.
export const laneShops=[
 ['cream',2897,773,13.2,35.92,6.37,13],
 ['pink',2898,746.25,15.8,10.3,17.01,3],
 ['short',2895.25,731.8,9.5,18.5,6.54,5],
 ['eggs',2894.6,712.1,7.8,20.8,16.42,5]
].map(([type,x,z,w,d,h,n])=>{
 const b={x,z,w,d,h,k:0,i:43500+middleBlocks.length,type,middle:true,n};
 middleBlocks.push(b);return b
});
// Consecutive shop fronts span the original columns; no nearest-roof
// guessing. Bays are counted from south to north on both sides of the road.
export const laneElevations=[
 ['arcSouth',2858,741,21,53,15],
 ['arcNorth',2850,674,40,63,16],
 ['podium',2831,781,70,19,0],
 ['dry',2839,631,64,12,3],
 ['round',2839,611,63,18,0],
 ['market',2907,638,27,81,0]
].map(([type,x,z,w,d,n])=>({type,x,z,w,d,n}));
// The glazed lobby interrupts the rhythm between 22 and 23; the furniture
// hall's stair below the black panel is another blank bay between 13 and 14.
export const marketPitch=n=>n>=14&&n<=22?2.86:3.25;
export const marketDoor=n=>n>=14&&n<=22?622.24+(n-13.5)*2.86:678.46-(30.5-n)*3.25-(n<14?5.59:0);
// Flush only the narrow passage, and the already paved openings south of
// the market and to the west. These do NOT create vehicle routing edges.
middleApproaches.push({x:2887.3,z:753.2,r:2.23},{x:2887.85,z:692.8,r:4.76},
 {x:2877.54,z:769.64,r:2.32},{x:2877.91,z:639.84,r:2.35},
 {x:2878.04,z:622.53,r:2.01});
