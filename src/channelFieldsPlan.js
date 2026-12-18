// E991, the west lane. Refit at road junctions, NOT the displaced place
// labels. Geometry notes and the limits of the source are in
// research/civic/flowerLinks/西横巷.md. Nothing here is a shop or a unit.
import {rect,move} from './nanxiangSouthPlan.js';
const origin={x:1702.3,z:2559.5,a:Math.atan2(2.9,251.2)};
export const fieldAt=(u,v,rot=0)=>move(origin,u,v,rot);
export const fieldRoofs=[];
const red=0,grey=1,blue=2,coal=3;
function group(u,v,w,d,paint=red,turn=0,low=false){
 const p=fieldAt(u,v,turn),h=low?3.21:paint===blue?3.74:4.26;
 fieldRoofs.push({...rect(p,w,d,h),type:'home',channel:true,branch:true,i:52800+fieldRoofs.length,
  f:1,paint,station:Math.round(p.z*10)/10,off:u<105?-1:1,k:paint===blue?3:0,u,v})
}
// redBranchW. Several *pairs* of offset ridge lines, plus two gaps of
// open land between groups. Leave backyard intervals and the tree belt.
for(const f of [
 [25.04,-15.01,17.4,6.38,grey],[26.93,-28.85,14.8,6.75,coal],
 [25.1,-43.76,21.2,7.87,red],[26.28,-51.41,19.71,5.21,coal],
 [48.52,-14.97,15.1,7.42],[48.81,-23.05,16.52,5.19,coal],[55.09,-31.18,29.14,5.63,grey],
 [49.45,-42.5,13.39,8.19],[54.28,-55.13,21.27,5.77,grey],[56.76,-64.73,17.61,5.98],
 [86.04,-25.71,23.8,6.75,coal],[88.61,-15.83,16.86,5.44,grey],
 [114.77,-16.46,13.93,5.67,coal],[113.21,-45.56,12.3,6.47],[111.18,-53.91,15.12,6.76],
 // redBranchE, up to the first pitch of the north-south frontage.
 [146.18,-12.43,14.76,6.05],[166.81,-12.24,15.46,5.89],[184.14,-11.85,12.73,5.81,grey],
 [151.25,-30.71,13.44,6.81,blue],[167.31,-26.13,18.17,4.97],[168.38,-20.58,15.39,4.71,red],
 [185.41,-19.18,16.31,4.89,grey],[202.33,-20.35,9.37,6.86,grey],
 [156.35,-45.52,13.93,7.56],[154.55,-61.86,14.49,6.38],
 // South: the pair of dark, skew ridges above the open yard, tin sheds
 // at the narrow drain and smaller roofs near the old transverse channel.
 [48.81,99.42,24.02,6.32,coal,-.217],[49.9,107.26,23.9,6.91,grey,-.217],
 [164.6,28.63,9.93,5.31,grey,-.126,true],[162.8,39.46,8.37,6.19,red,-.139,true],
 [117.51,128.74,7.28,4.73,red,-.15,true],[115.58,149.86,17.73,5.25,coal,-.046,true],
 [118.78,158.43,14.11,5.77,grey,-.086,true],[82.98,197.42,17.83,6.62,grey],
 [88.17,205.31,12.6,5.47,blue],[115.48,194.76,18.38,5.37,grey],
 [115.41,203.79,21.41,5.45,coal],[155.43,219.08,20.26,8.43,red]
])group(...f);
// Replace exact coarse roofs, never unrelated objects inside a bbox.
const removed=new Set(['1748/2541','1792/2541','1868/2536','1746/2515','1825/2518',
 '1784/2731','1786/2770','1821/2710','1818/2736','1821/2760','1852/2784','1758/2675']);
export const fieldReplace=(x,z)=>x>1710&&x<1915&&z>2479&&z<2792&&removed.has(x+'/'+z);
export const fieldZone=(x,z)=>x>1704.8&&x<1913.92&&z>2495&&z<2795;
export const fieldDrains=[];
// Do not join two stretches where an embankment, yard or tree cover
// hides the surface. No through-road, stone promenade or bridge is inferred.
function drain(w,...pairs){
 fieldDrains.push(['',w,pairs.map(([u,v])=>{const p=fieldAt(u,v);return [+p.x.toFixed(3),+p.z.toFixed(3)]})])
}
drain(4.97,[71.04,17.8],[70.96,53.12],[69.55,92.88],[69.29,105.68]);
drain(4.33,[68.98,141.34],[68.71,187.25],[68.03,221.17]);
drain(8.15,[139.53,22.05],[139.86,72.14],[139.14,122.78],[138.81,164.27],[137.73,203.84]);
// In redBranchSouth2 the cross-drain sits to the SOUTH of the road;
// it stops short of the mapped north-south links at the ends.
drain(6.53,[6.71,247.21],[61.57,247.39],[118.37,247.31],[185.71,247.91],[239.18,247.87]);
export const fieldPlot=[
 // [limits along road, depths from road, texture, hue, row spacing].
 [9,28,6,28,0,'#ece1c6',1.18],[30,65,6.82,26.34,0,'#d6ccac',1.62],
 [72.44,103.26,4.51,23.77,1,'#d4d38f',1.43],[106.12,133.12,5.8,39.5,0,'#e9dbc4',1.53],
 [74.88,99.58,26.3,52.79,1,'#dddeac',1.25],[103.64,133.55,42.14,80.93,0,'#d1c4a5',1.43],
 [74.79,100.04,55.28,82.07,0,'#e4d7bf',1.81],
 [144.72,190.04,4.67,17.19,0,'#e4d6c0',1.69],[174.33,203.58,18.25,46.7,2,'#ced398',1.49],
 [145.48,192.6,47.57,79.23,1,'#dcdaa1',1.37],[145.65,192.75,81.32,119.05,0,'#daccb5',1.72],
 [144.26,191.66,122,150.2,1,'#cecb8c',1.41],[145.2,191.09,151.89,178.55,2,'#b8c685',1.63],
 [145.27,191.87,180.16,211.59,0,'#e2d3b4',1.98],[168.38,192.11,214.48,230.6,1,'#b5bd76',1.68],
 [106.69,132.02,82.84,118.57,0,'#c6bb99',1.76],
 [10.27,33.07,87.91,128.51,1,'#cbc893',1.33],[9.53,61.09,130.22,155.1,0,'#cbbf9a',1.53],
 [10.87,59.93,156.82,180.87,1,'#ccc88c',1.62],[7.23,34.37,184.02,222.42,2,'#c1cb8f',1.45],
 [40.38,61.04,185.49,221.74,0,'#dec7a2',1.712]
];
export const groves=[
 // The much darker rectangle on the west and three small tree clumps.
 [17,62,30,82,7.87],[143.8,157.33,21.9,45.41,5.52],[73.41,96.34,14.95,25.12,9.81],
 [120.1,134.86,95.34,122.43,6.21],[37.68,57.27,198.7,225.29,8.13],
 [167.73,185.21,-62.11,-28.44,6.13],[127.37,137,-44.41,-15.17,6.67],
 [80.66,89.73,-58.31,-38.13,5.83]
];
