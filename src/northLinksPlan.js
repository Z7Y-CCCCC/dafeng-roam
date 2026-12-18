// Beixing: Xikang → Chunliu, not the pre-construction track visible in the
// older photographs. Local measurements are fitted *between junctions* (see
// research/civic/northLinks). Do not register businesses from offset labels.
const line=[[215.5,-1452.9],[573,-1446.9],[871.4,-1441.896],[1348.2,-1433.9],
 [1694.6,-1428.1],[2017.2,-1422.7],[2669.9,-1406.7],[3404.4,-1393.1],
 [3998.1,-1388.8],[4798.1,-1383.2]];
const slopes=line.slice(1).map(([x,z],i)=>(z-line[i][1])/(x-line[i][0]));
export function bxAt(x,v=0,turn=0){
 let i=0;while(i<slopes.length-1&&x>line[i+1][0])i++;
 return {x,z:line[i][1]+(x-line[i][0])*slopes[i]+v*Math.hypot(1,slopes[i]),a:Math.atan(slopes[i])+turn}
}
export function bxMove(o,u,v=0,a=0){
 const c=Math.cos(o.a),s=Math.sin(o.a);
 return {x:o.x+u*c-v*s,z:o.z+u*s+v*c,a:o.a+a}
}
export function bxRect(o,W,D,h){
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
  const {x,z}=bxMove(o,i*W/2,j*D/2);return [x,z]
 });
 const c=Math.abs(Math.cos(o.a)),s=Math.abs(Math.sin(o.a));
 return {...o,W,D,w:W*c+D*s,d:D*c+W*s,h,outline}
}
export const northLinksBlocks=[],northLinksApproaches=[];
function part(type,x,v,W,D,h,attrs={},turn=0){
 const b={...bxRect(bxAt(x,v,turn),W,D,h),type,k:0,i:54000+northLinksBlocks.length,northLinks:true,...attrs};
 northLinksBlocks.push(b);return b
}
// New canal pieces join the endpoints already in district.json. Unnamed
// water: do not invent waterfront promenades or an official river name.
export const northLinksCanals=[
 ['',12,[[1314.2,-1404.1],[1390.5,-1402.9]]],
 ['',12,[[2653.6,-1383.1],[2686.7,-1382.6]]],
 ['',11.6,[[3388.4,-1373.3],[3448,-1370.1],[3668.2,-1367.7],[3887,-1366.8],[3969.1,-1366.4]]],
 ['',11.6,[[3969.1,-1366.4],[4016.2,-1365]]],
 ['',11.8,[[4776.2,-1354.6],[4829.2,-1354.1]]],
 // A slim open farm drain at the halfway point of Chaoyang. The pavement
 // continues straight over a buried culvert, not an ornamental road bridge.
 ['',5.19,[[239.7,-1195.6],[442.6,-1192.1],[558.3,-1190.2]]],
 ['',5.19,[[583.5,-1189.9],[716.4,-1187.5],[853.9,-1185.3]]],
 // Only the clearly open stretches between the plots, within the window
 // visible in paddyGate / paddyBend. Never run a canal onto a carriageway.
 ...[[4308.6,19.18,80.3,4.09],[4440.1,19.5,177,4.87],[4500.8,19.91,61.3,3.37],
     [4566.81,19.23,154.18,4.56],[4628.51,22.73,177,4.89]].map(([x,a,b,w])=>{
   const A=bxAt(x,-a),B=bxAt(x+1.3,-b);
   return ['',w,[[A.x,A.z],[B.x,B.z]]]
 })
];
// The main motor roads retain their own bridge deck and stop controls.
// These are the short, separate apron / towpath links seen in the imagery.
// No new car route, traffic signal or access into a house is inferred.
export const northLinksSpans=[
 [1210.36,5.79,19.7,43.72,'school'],[2227.91,2.69,18.07,38.52,'works'],
 [2353.54,8.34,16.24,38.28,'fork'],[3019.77,3.39,15.35,34.51,'rows'],
 [3333.14,3.23,12.38,30.86,'village'],[3879.44,6.52,13.13,32.87,'east']
].map(([x,width,lo,hi,kind])=>{
 const start=bxAt(x),p=bxMove(start,0,lo),q=bxMove(start,0,hi),L=hi-lo;
 const a=[p.x,p.z],b=[q.x,q.z],c=Math.cos(p.a),s=Math.sin(p.a);
 northLinksApproaches.push({...bxMove(start,0,9.7),r:width*.5+1.14});
 return {x,width,lo,hi,kind,start,p,q,L,a,b,c,s}
});
export const northLinksFootprint=northLinksSpans.map(({width,a,b})=>({road:'',near:'北兴路南侧',width,ends:[a,b],type:'walk'}));
export function northLinksOnBridge(x,z,pad=0){
 if(z< -1435||z> -1346||x<1198||x>3890)return false;
 for(const b of northLinksSpans){
  const u=x-b.p.x,v=z-b.p.z;
  if(Math.abs(u)>b.width*.5+1+Math.abs(pad))continue;
  const t=v*b.c-u*b.s;
  if(t>=-pad&&t<=b.L+pad&&Math.abs(u*b.c+v*b.s)<b.width*.5+pad)return true
 }
 return false
}
// Two separate zebra stripes either side of each broad apron are visible
// on footA / bxNarrow. These are not signal-controlled crossroads.
export const northLinksStripes=[[539,2345.71],[539,2361.53],[540,2990.41],[540,3027.87]];
// In each of the three T mouths a third crossing runs across the south
// approach. The bridges in cyCourt, schoolWest and ridgeNorth are distinct
// from the short pedestrian links. No fourth leg across the north kerb.
export const northLinksT=[[1271,469],[1279,1013],[856,470]];
for(const [x,w] of [[579,4.69],[1141,12.4],[1488,5.09],[1668,6.32],[2111,7.3],[2228,4.24],
 [2449,3.5],[2533,7.3],[2770.6,5.48],[2831.7,4.08],[2887,4.3],[2941.2,2.5],[2989.3,2.3],
 [3064.87,4.14],[3187.9,2.3],[3270,4.61],[3638.6,11.24],[3880.45,5.74]]){
 northLinksApproaches.push({...bxAt(x,-9.77),r:w})
}
// The coarse box at Chaoyang covered both the old roofed yard and the gap
// through it. The street is a T here, not a motorway continuing to the north.
const rust='#865043',slate='#626266',blue='#6e849e',cool='#8e918b',tan='#a07955';
const shed=(x,v,w,d,h,c,style=0)=>part('shed',x,v,w,d,h,{paint:c,style,k:3});
const tile=(x,v,w,d,h,c,turn=0)=>part('tile',x,v,w,d,h,{paint:c},turn);
tile(563.1,-29.41,22.37,9.04,5.96,rust);
tile(591.64,-30.74,16.96,10.03,5.93,rust);
shed(607.48,-51.95,13.24,38.01,5.51,tan);
tile(565.82,-47,24.89,18.68,6.35,slate);
tile(590.62,-47.92,17.84,16.39,6.11,rust);
shed(566.83,-66.05,25.78,15.61,5.11,rust);
shed(574.02,-84.49,42.65,14.46,6.47,rust);
shed(630.48,-81.18,25.82,17.19,5.92,cool);
shed(630.01,-36.53,30.06,10.75,5.15,cool);
// Tall slabs appear laterally displaced in oblique satellite tiles. Use
// gaps at grade, their rough shadow class and the unbroken walkway instead
// of tracing the top of a tower across a road. Heights/styles are estimates.
function towers(v,arr,lo=0){
 for(const [x,w,h,d=16.3,variant=lo] of arr)part('slab',x,v,w,d,h,{k:1,variant})
}
towers(-31.73,[[939,38.53,51.4],[1016,51.14,51.4],[1092,75.4,51.4],[1185,50.83,51.4]]);
towers(-98.24,[[934,38.61,53.1],[1018,53.11,50.44],[1095,78.17,50.44]],1);
towers(-168,[[957,83.11,51.44],[1051,82.2,51.44]],1);
for(const [x,w] of [[948,41.6],[1016,56.15],[1083.85,72.54],[1180.26,41.31]]){
 shed(x,-15.48,w,6.43,3.21,blue,2)
}
// School side: separate court wings, open centres, athletics track to the
// east. This is an exterior massing study; it is not one of the 3 interiors.
for(const x of [925.45,1086.34]){
 part('court',x===925.45?930.26:x,67,x===925.45?83.26:92.13,13.03,18.52,{face:1});
 part('court',x,102,70.72,13.05,17.03,{face:0});
 part('court',x,141.27,70.72,13.04,17.03,{face:1});
 for(const k of [-1,1])part('court',x+k*30.56,121.61,9.6,26.18,16.99,{face:2});
}
part('court',1006.1,76.06,48.69,29.57,15.77,{face:3});
part('court',1006.1,120,84.72,19.1,14.37,{face:0});
for(const x of [927.42,1084.6])part('court',x,191.1,83.01,35.59,15.96,{face:1,hip:true});
// Long setback blocks around the two approaches. No shop labels are inferred.
towers(-63.84,[[1504.2,77.84,53.04],[1591.33,76.23,53.04],[1677.86,74.02,53.04],[1760.9,74.21,53.04]],1);
towers(-111.13,[[1416.63,40.11,52.78],[1504.2,78.9,52.78],[1591.33,74.26,52.78],[1677.86,74.22,52.78],[1760.9,74.27,52.78]],1);
towers(-170.3,[[1418.74,80.17,53.76],[1511.62,82.2,53.6],[1608.96,81.61,53.92],[1701.11,81.01,53.64],[1781.25,70.22,53.21]],1);
part('plinth',1555.2,-27.48,169,13.4,9.04,{k:2});
part('plinth',1663.1,-27.48,41.56,13.53,8.97,{k:2});
part('plinth',1768.45,-27.48,52.31,13.33,8.98,{k:2});
towers(70.94,[[1464.95,60.71,55.7],[1631.61,56.47,55.76],[1742,58.17,55.13],[1850.84,56.1,54.43],[1957.5,56.21,53.73]],2);
towers(92.3,[[1533.51,55.47,51.8],[1814.63,45.5,50.76]],2);
towers(144.83,[[1464.95,60.7,55.7],[1631.63,56.47,55.76],[1742,58.17,55.13]],2);
// The shed roofs on the east of Jinfeng are not apartment towers. Maintain
// the sawtooth rows on the large north hall and the smaller apron to its west.
shed(2116,-55.77,28.68,67.64,7.11,slate,1);
shed(2117,-115.67,27.54,47.41,6.94,slate,1);
shed(2173.6,-96.2,76.63,93.41,10.07,'#7b7370',1);
shed(2151.7,-25.8,31.7,14.27,5.99,slate);
shed(2184,-25.8,32.74,14.27,6.03,cool);
shed(2209.48,-25.8,17.69,14.26,5.82,rust);
shed(2244.42,-63.11,45.07,19.78,6.13,slate);
shed(2261.7,-32.78,11.43,38.23,5.27,tan);
tile(2235.87,-43.83,14.4,11.3,6.31,cool);
tile(2259.32,-130.69,44.73,12.8,10.65,rust);
tile(2329.14,-100.12,59.16,14.92,7.47,slate);
tile(2378.56,-100.08,37.51,14.86,7.31,slate);
// Low red/blue roofs behind the tree line, with gaps between the rows.
for(const [x,v,w,d,h,c] of [
 [2910,-33,17,11,6.66,rust],[2932,-32,22,12,6.78,slate],[2967,-56,21,12,6.99,rust],[2996,-56,16,11,6.75,blue],
 [3039,-31,15,11,6.35,slate],[3066,-24,23,9,6.3,rust],[3109,-28,17,9,6.37,blue],[3140,-23,25,12,6.18,rust],[3169,-29,20,11,6.46,slate],
 [3183,-50,18,12,6.48,rust],[3197,-25,16,11,6.41,rust],[3228,-29,17,9,6.39,rust],[3256,-26,17,10,6.43,blue],
 [3285,-42,26,12,6.94,slate],[3290,-32,19,7.6,5.34,rust],[3354,-37,20,13,5.3,slate],
 [3246,54,19,10,6.8,rust],[3270,54,18,11,6.58,rust],[3294,53,14,10,6.61,rust],[3313,52,16,10,6.27,rust],
 [3361,53,18,13,7.09,'#9d5333'],[3380,46,15.15,12.55,6.11,cool]
])tile(x,v,w,d,h,c);
towers(-34.21,[[3471,39.55,48.44],[3643,38.8,48.87]]);
towers(-55.44,[[3550.19,75.1,49.01]],1);
towers(-88.36,[[3456.72,69.44,51.48],[3641.93,44.07,50.61]]);
towers(-160.77,[[3475.7,78.41,50.69],[3573.6,79.38,51.31],[3665.06,64.74,51.35]],1);
part('plinth',3433.23,-53.11,19.08,52.91,9.47,{k:2});
part('plinth',3450.7,-21.03,52.09,9.86,9.35,{k:2});
part('plinth',3593.14,-21.28,38.81,10.7,9.12,{k:2});
// Only the large, distinguishable blue roofs beyond Dongning. The rest of
// the long northern edge by the park is trees and farmland, not retail.
shed(4060.52,-87.56,30.77,36.56,7.08,'#7199c0',1);
shed(4060.52,-57.01,30.77,21.64,5.77,'#a39c85',1);
// A second look from each bank is important here: the older building mask
// still contains a block of flats across the open ground south of the mill.
// Keep the long footpath clear and the orange/grey roof rows EAST of Malu.
for(let j=0;j<6;j++)shed(2534.74,89.84+j*8.05,52.17,7.26,4.68,j===0||j===5?slate:'#b57348');
shed(2489.76,88.27,10.2,48.43,5.26,rust);
shed(2530.29,66.5,39,13,4.48,'#807b72');
shed(2564.22,69.7,18.72,11.86,4.86,cool);
// The west side of Renmin has three nearly parallel rows, looking across
// the bridge. Use short, shallow angles at the end of each long wing.
for(const [v,h] of [[-27.7,53.8],[-82.22,54.4],[-155.1,55.12]]){
 for(const [x,w] of [[2497.36,73.18],[2578.1,74.66]]){
  part('slab',x,v,w,16.37,h,{k:1,variant:2},.061)
 }
}
part('plinth',2636.85,-36.88,29.17,41.02,14.55,{k:2});
part('plinth',2634.23,-73.49,33.04,26.21,17.37,{k:2});
part('plinth',2634.76,-146.11,30.61,37.26,16.85,{k:2});
// Long roofs run up the side of and across the back of the parking court.
part('plinth',2704.5,-60.42,18.15,90.47,12.77,{k:2});
part('plinth',2741.61,-23.31,55.18,15.96,11.69,{k:2});
part('plinth',2839.75,-54.4,103.6,17.98,11.54,{k:2});
part('slab',2742.7,-66.04,54.24,17.75,37.19,{k:1,variant:2},.066);
// More of the close-set short houses on the south bank than in the old
// mask. The gap east of the last red roofs is a grove, not another row.
for(const [x,v,w,d,c] of [
 [2891.2,48.7,10.14,13.24,slate],[2908.55,52.17,18.04,13.35,rust],[2933.2,52.1,19.31,14.66,rust],
 [2957.54,52.43,19.93,14.72,rust],[2980.29,50.74,16.8,13.37,slate],[3001.62,52.66,19.89,15.51,rust],
 [3043.57,48.9,21.51,11.17,slate],[3044.75,66.57,21.72,13.43,blue],
 [2906,77.06,18.64,10.62,slate],[2934.11,74.9,19.8,12.38,rust],[2957.3,75.64,16.83,11.3,rust],
 [2979.17,74.46,18.3,11.43,slate],[3002.7,74.55,18.26,10.52,rust]
])tile(x,v,w,d,6.25+(x%4)*.137,c);
shed(4215.14,-133.1,42.93,25.36,6.01,'#646973',1);
shed(4201.87,-162.44,17.57,18.99,5.3,'#5076a1');
tile(4231.88,-168.16,11.55,29.26,6.19,rust);
const replaced=new Set([
 [609,-1510],[1945,-1349],[2114,-1482],[2116,-1538],[2124,-1452],[2175,-1491],[2175,-1539],[2184,-1446],[2251,-1460],[2254,-1548],[2254,-1512],
 [2325,-1455],[2373,-1455],[2341,-1500],[2395,-1482],
 [2925,-1459],[2974,-1441],[3005,-1458],[3038,-1446],[3068,-1442],[3100,-1426],[3152,-1441],[3196,-1445],
 [3290,-1426],[3318,-1442],[3356,-1448],[4072,-1494],
 [818,-1344],[815,-1328],[4219,-1538],
 [2128,-1366],[2171,-1352],[2196,-1376],[2204,-1344],[2256,-1352],[2315,-1361],[2380,-1366],[2382,-1339],
 [2125,-1320],[2196,-1319],[2194,-1276],[2258,-1291],[2315,-1298],[2378,-1309],[2378,-1284],[2378,-1255],
 [2515,-1320],[2530,-1286],
 [2731,-1432],[2710,-1500],[2709,-1461],[2741,-1478],[2828,-1455],
 [2875,-1346],[2910,-1335],[2941,-1336],[2968,-1348],[2994,-1348],[3044,-1334],[2974,-1296],[2995,-1320]
].map(([x,z])=>x*10000+z));
export const northLinksReplaced=(x,z)=>z< -1240&&z> -1610&&replaced.has(x*10000+z);
export function northLinksZone(x,z){
 if(x<227||x>4787||z< -1665||z> -949)return false;
 if(Math.abs(x-572)<23&&z> -1442&&z< -954)return true;
 if(z> -1173)return false;
 const v=z-bxAt(x).z;
 return v> -20&&v<37.85||x>884&&x<1304&&v> -181&&v<220||
  x>1377&&x<1839&&v> -178&&v<184||x>3424&&x<3708&&v> -177&&v< -16||
  x>2100&&x<2281&&v> -137&&v<0||x>2890&&x<3386&&v> -66&&v<85||
  x>2049&&x<2410&&v>=35&&v<185||x>2450&&x<2650&&v> -183&&v< -19||
  x>4120&&x<4777&&v> -188&&v< -9
}
