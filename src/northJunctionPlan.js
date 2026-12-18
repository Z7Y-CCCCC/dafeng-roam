// 淮海路 → 淮海大道. Distances are fitted to the local road frame,
// not GPS fixes. In particular the two end streets on the satellite map
// are skewed relative to the generalised junctions. See northReview.
import D from './district.json';
const PI=Math.PI;
export const northBlocks=[],northApproaches=[];
export function shift(o,t,v=0,a=0){
 const c=Math.cos(o.a),s=Math.sin(o.a);
 return {x:o.x+c*t-s*v,z:o.z+s*t+c*v,a:o.a+a}
}
export function at(i,t=0,v=0,a=0){
 const [n,m]=D.edges[i],[x,z]=D.verts[n],[X,Z]=D.verts[m];
 return shift({x,z,a:Math.atan2(Z-z,X-x)},t,v,a)
}
export function dims(o,W,D,h){
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const p=shift(o,i*W/2,j*D/2);return [p.x,p.z]});
 const c=Math.abs(Math.cos(o.a)),s=Math.abs(Math.sin(o.a));
 return {...o,W,D,w:W*c+D*s,d:W*s+D*c,h,outline}
}
function part(type,o,W,D,h,opts){
 const b={...dims(o,W,D,h),northJunction:true,type,i:49600+northBlocks.length,k:0,...opts};
 northBlocks.push(b);return b
}
const access=(o,r)=>northApproaches.push({x:o.x,z:o.z,r});
// Never use a single rectangular building for a gateway: the full roadway
// and the footway on either side remain open between the two stone shoes.
export const gate=at(670,65.83,0,PI/2);
for(const s of [-1,1]){
 part('shoe',shift(gate,s*15.34,0),4.03,9.74,6.28,{s});
 part('wingPost',shift(gate,s*25.46,-.82),.64,1.16,10.9,{s})
}
export const screen=part('screen',at(670,50.41,32.86,2.447),23.81,1.21,10.18);
export const refuge=part('refuge',at(668,32.5),23,5.2,.53);
export const portal=at(674,214,-57,-PI/4);
export const archHalf=4.19;
const terrace=(u,v,a,W,D,h=18.49)=>part('terrace',at(674,u,v,a),W,D,h);
const ends=21.23-archHalf;
for(const s of [-1,1])part('portal',shift(portal,s*(archHalf+ends/2),-9.23),ends,18.46,18.48,{s});
// Three faces meet at a 45° angle, enclosing a small open courtyard.
terrace(178.14,-51.25,0,41.79,18.52).gable=true;
terrace(219.81,-102.71,-PI/2,61.48,18.4).eastGable=true;
terrace(163.65,-103.93,PI/2,49.13,15.53,16.02);
terrace(187.12,-147.43,0,74.6,19.8,18.43);
const curbside=(u,v,w,d,h,t='annex')=>part(t,at(674,u,v),w,d,h);
curbside(60.22,-40.87,50.11,8.63,5.29,'gallery');
curbside(119.83,-40.84,49.21,8.62,5.28,'gallery');
curbside(88.24,-84.63,41.75,16.2,13.33);
curbside(46.56,-106.3,40.81,15.78,15.37);
curbside(126.76,-104.11,43.08,15.67,15.61);
access(at(674,89.8,-13.7),6.1);
// The red roof of the spire building is visible to the west of the next
// intersection. It is not the church mesh inside the flower park (x<925).
for(const [u,v,w,d,h]of [[-57,-61,29.85,43.28,16.22],[-87.48,-47.2,31.27,14.33,15.23],[-94.51,-102,55.22,20.07,17.52],[-132.9,-49.2,16.25,24.01,18.27],[-165,-42.7,47.95,12.38,14.73],[-188.4,-73.85,13.29,49.86,15.4],[-176,-107.09,52.39,16.93,17.9]])curbside(u,v,w,d,h,'gable');
const eastHall=part('palace',at(675,124.4,-143.6),109.4,25.09,48.21);
for(const s of [-1,1])part('pavilion',shift(eastHall,s*58.96,0),23.84,38.37,46.87,{s});
for(const t of [74.15,169.94])access(at(675,t,-13.8),5.12);
// Roof clusters visible behind the verges. Keep the spaces between houses,
// and distinguish the solitary north hall from the south tiled gables.
part('hall',at(667,70.7,-71.15),42.05,27.52,10.2);
access(at(667,75.37,-13.6),6.34);
const roofs=[
 [667,97.1,87.22,26.09,15.8,10.42],[667,129.15,87.9,17,13.16,6.76],
 [667,174.29,87.12,16.7,9.41,6.39],[667,192.67,86.54,15.8,13.2,6.88],
 [667,225.6,86.79,16.34,11.3,6.66],[667,276.01,83.4,17.9,11.22,6.89],
 [668,34.6,84.74,12.4,9.6,6.25],[668,53.8,84.2,13.5,10.4,6.48],
 [670,115.6,67.41,23.76,10.42,6.37],[670,142,67.11,17.16,10.18,6.95],
 [670,162,64.6,15.93,10.1,6.21],[670,180.6,64.89,17.71,16.21,7.12],
 [670,214.63,63.65,16.14,16.81,6.38],[670,248.6,62.39,14.89,11.53,6.28],
 [670,277,61.88,15.09,9.94,6.42],[670,301.3,61.89,14.58,11.14,6.22],
 [670,327.11,61.79,12.44,10.7,6.08],[670,350.3,60.84,13.95,9.6,6.52],
 [670,371.9,60.08,17.1,9.61,6.82],[670,393.17,60.58,13.87,10.42,6.5]
];
for(const [i,u,v,w,d,h]of roofs)part('house',at(i,u,v,h>9?PI-.016:-.016),w,d,h);
// E883 is already modelled in nursery.js. Its two additional viewpoints in
// northReview are for corroboration only; never register a second factory.
const former=new Set([
 [-595,-6652],[-559,-6658],[-505,-6656],[-468,-6655],[-188,-6665],[-152,-6669],[-44,-6668],
 [1258,-6772],[1348,-6848],[1321,-6802],[1360,-6770],[1325,-6762],[1371,-6809],[1199,-6811],[1288,-6844],[1525,-6844],
 [994,-6798],[1082,-6771],[1090,-6829]
].map(([x,z])=>x*1e4+z));
export function northReplaced(x,z){return z< -6560&&former.has(x*1e4+z)}
export function northZone(x,z){
 return z< -6600&&(x> -698&&x<117&&z> -6826&&z< -6671||x>936&&x<1629&&z>=-6859&&z< -6662)
}
