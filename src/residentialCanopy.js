// Public canopy masses only; no inference of lawns, rockeries or gazebos.
// Read the pairing with the surrounding roads in research/civic/estates.
// XQ uses world metres. HD uses the local frame seen from the north gate.
// [x,z,crown radius,height] describes a representative stand, not a
// surveyed trunk position, species or ownership.
import {livingTree} from './foliage.js';
import {oval,plane,PI,shade} from './siteKit.js';
import {parked} from './streetLife.js';
export const xqCrowns=[
 [2145.3,261.2,3.35,6.99],[2152.2,259.45,3.41,7.65],[2157.4,259.66,3.42,8.33],
 [2166.4,260.45,3.78,8.11],[2174.9,259.08,3.53,7.58],
 [2143.6,267.93,3.07,7.07],[2144.7,274.67,3.71,8.31],
 [2160.77,267.08,4.66,9.13],[2166.1,269.73,5.03,9.75],
 [2154.21,275.3,3.37,7.39],[2179.49,278.11,3.63,7.45],
 [2189.29,262.31,2.94,7.03],[2190.3,271.15,3.14,7.97],[2190.13,280.31,3.19,7.42],
 [2144.33,289.47,4.38,8.27],[2151.92,288.31,4.59,9.21],[2158.41,288.61,4.7,10.67],
 [2166.51,290.72,5.37,10.13],[2174.41,287.63,4.89,9.42],[2182.44,286.88,4.76,10.61],
 [2189.21,289.33,4.82,9.16],[2147.67,295.01,4.24,9.93],[2155.22,295.57,4.58,9.82],
 [2162.11,295.61,4.71,9.89],[2172.84,295.62,4.38,10.43],[2181.07,294.44,4.67,10.92],
 [2188.11,296.23,3.43,8.25]
];
export const hdCrowns=[
 [24.12,-84.64,2.83,6.53],[30.56,-83.91,3.15,7.05],[36.12,-84.53,3.46,7.41],
 [44.13,-85.04,3.43,6.94],[50.93,-84.27,3.81,7.58],[56.37,-83.74,3.19,7.22],
 [86.71,-154.18,3.25,7.41],[92.92,-153.53,3.47,7.34],[99.89,-154.87,3.88,8.29],
 [105.48,-153.74,3.48,7.04],[112.44,-154.28,3.06,6.66],
 [108.81,-218.71,4.09,8.7],[116.12,-218.42,4.43,8.35],[124.33,-218.67,4.28,9.27],
 [130.54,-216.39,3.33,7.66],[137.89,-215.73,3.77,8.47]
];
// Cars are illustrative; their grouping is visible at the south cross-lane.
// Do not place a vehicle over a porch, the promenade axis or the canal path.
const southernBays=[[10.51,4],[20.85,3],[24.06,1],[33.74,0],[37.75,2],[41.21,10],[51.84,4],[55.13,1],[65.24,8],[79.63,1],[90.24,3],[94.11,2],[101.63,4],[105.02,5],[117.99,0],[124.21,2],[134.11,8]];
const tint=['#c2d799','#ccd89e','#cbd498','#a8bc82','#bdd694','#d4dda0'];
export function alignedCrowns(k,P=null){
 const {s}=k,data=P?xqCrowns:hdCrowns,Y=P?.008:.021;
 const restored=s.observedCanopies=[];
 for(let [j,[a,b,r,h]]of data.entries()){
  const [x,z]=P?P(a,b):[a,b];
  const t=j*2.39996;
  // The pale patches inside the loop stay traversable. The image resolves
  // overhead foliage, not the material or shape of the ground beneath it.
  oval(x,Y+.008,z,.82+r*.059,.747+r*.046,'#766b5a','slate',13,1.36);
  livingTree(x,z,h,r,t,tint[(j*5+1)%6],'park',Y);
  k.circle(x,z,Math.max(.14,h*.019),h*.68);
  const w=s.world(x,z);restored.push([w.x,w.z,r])
 }
 if(P)return;
 const access=[];
 for(let a of s.houses)if(a.number===2||a.number===3)
  for(let j=0;j<a.n;j++)access.push(a.x+(j+.5)*a.w/a.n-a.w*.5);
 const parkedHere=s.southernBays=[];
 for(let [i,[x,paint]]of southernBays.entries()){
  if(access.some(u=>Math.abs(u-x)<2.91))continue;
  const z=-194.26+(i%3-1)*.13,a=(i%4===1?PI:0)+.016*Math.sin(i*6.25);
  parked(x,z,a,paint,{estate:s},false);
  const spots=[];
  for(let q of [-1.29,0,1.29]){
   const u=x+Math.sin(a)*q,v=z+Math.cos(a)*q;
   k.circle(u,v,.922,1.68);spots.push([u,v])
  }
  parkedHere.push({x,z,spots})
 }
}
