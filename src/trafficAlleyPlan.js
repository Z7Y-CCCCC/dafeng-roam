// 黄海东路南侧、交通小区西巷。World coordinates, not overlaid POI text.
import {returnReplaced,returnZone,returnApproaches,returnBlocks} from './huanghaiReturnPlan.js';
export const trafficAxis=z=>2054.1-(z-893.8)*5.4/249.2;
const taken=new Set(['2025,925','2088,921','2035,948','2032,982','2031,1011','2030,1041','2030,1069','2029,1099','2086,949','2085,975','2086,1004','2073,1046','2150,923']);
export const trafficAlleyReplaced=(x,z)=>returnReplaced(x,z)||taken.has(x+','+z);
export const jiangongAxis=z=>z<999.6?2249.95-(z-908.81)*2.45/90.79:2247.5-(z-999.6)*3.8/146.3;
export const trafficAlleyZone=(x,z)=>returnZone(x,z)||z>894&&z<1140&&(
 (z<940?x>2002&&x<2189:Math.abs(x-trafficAxis(z))<9)||
 (z>904&&z<946&&x>=2189&&x<2303)||(z>=946&&z<1138&&Math.abs(x-jiangongAxis(z))<9));
// Crossings of the raised walk confirmed in h2South, h3 and h4.
export const trafficAlleyApproaches=[947.6,963.82,987.56].map((z,i)=>({x:trafficAxis(z)-3,z,r:[1.64,2.2,1.9][i]}));
trafficAlleyApproaches.push({x:2219.025,z:911.312,r:2.796},{x:2190.83,z:910.963,r:2.095},{x:2252.781,z:939.277,r:2.935},{x:2249.774,z:1034.414,r:3.818});
export const trafficAlleyBlocks=[];
function shell(type,x,z,w,d,h,k=0){
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*d/2]);
 trafficAlleyBlocks.push({type,x,z,w,d,h,k,outline,i:49000+trafficAlleyBlocks.length,trafficAlleyShell:true})
}
shell('magnolia',2027.6,925.4,42.8,22,24.45,2);
shell('ribbon',2086.8,920.7,56.6,15.6,14.95,2);
trafficAlleyBlocks.at(-1).outline=[[2058.5,912.9],[2115.1,912.9],[2115.1,928.5],[2063.99,928.5],[2063.99,919.29],[2058.5,919.29]];
// The first-floor fascia extends west underneath the return of the upper
// floors. Exterior walls of the two adjoining volumes touch, not overlap.
shell('kitchen',2061.24,929.35,5.48,20.1,14.7,2);
shell('return',2067.78,933.95,7.6,10.9,13.6,2);
shell('inn',2034,950.8,29.1,20.8,17.62);
shell('morning',2033.55,975.1,29,17.4,17.42);
shell('rotisserie',2033.45,1001.2,28.7,20.6,17.42);
shell('twelve',2086.5,949.7,50.3,14,16.87);
shell('eleven',2086,976.5,50.4,13.7,16.25);
shell('east',2085.6,1003.2,50.5,13.8,16.35);
// h21S / h22S: an open undercroft splits this frontage into two solids.
shell('junyi',2134.54,923.7,17.12,15.2,21.95,2);
shell('arcadeW',2149.4,923.45,12.6,14.7,15.49,2);
shell('arcadeE',2174.56,923.45,26.56,14.7,15.49,2);
for(const key of ['2098,1078','2096,1102','2082,1127','2101,1128'])taken.add(key);
for(const [x,z,w,d,h]of [
 [2031.7,1037.25,30.9,13.4],[2031.4,1066.8,30.35,13.7],[2031,1096.6,29.9,13.5],[2030.65,1125.9,29.3,13.6],
 // Roofs on ghEastM and ghSouthEnd. Two short orange roofs embrace a
 // hardstand, not one long residential bar along the lane.
 [2072.11,1026.56,26.95,8.05,6.28],[2071.75,1038.02,26.4,7.73,6.45],
 [2084.67,1054.3,52.22,11.14],[2071.09,1069.05,25.75,7.69,5.96],
 [2084.36,1080.42,52.31,9.67],[2097.6,1104.82,25.64,11.95],
 [2066.72,1126.31,16.92,10.07,13.81],[2084.17,1126.3,16.89,10.12,14.24],
 [2101.41,1125.93,15.68,10.37,6.85]
])shell(h&&h<8?'low':'court',x,z,w,d,h||16.08);
// Individual roof strips read between E1206 and E1216. Preserve the
// narrow lanes on either side. No interpolation of businesses or doors.
for(const [z,w,d,h,v]of [
 [948.97,20.73,12.44,15.32,0],[964.27,17.26,7.14,5.62,2],[973.36,19.45,6.67,5.92,1],
 [982.95,19.86,7.48,6.11,1],[996.62,20.34,7.95,6.03,2],[1010.27,18.74,8.08,5.99,1],
 [1025.31,18.96,8.15,6.46,2],[1037.62,20.16,8.28,6.12,1],[1050.49,20.59,7.88,6.31,1],
 [1063.82,20.24,7.71,6.14,2],[1076.07,19.45,8.65,6.13,1],[1088.73,19.71,7.8,6.05,2],
 [1102.72,20.19,7.72,6.37,1],[1115.36,20.16,7.97,6.01,1],[1128.22,19.25,7.38,5.94,2]
]){
 const x=+(2136.45-(z-949)*.0259).toFixed(2);
 shell(v?'low':'court',x,z,w,d,h);trafficAlleyBlocks.at(-1).roofTone=v
}
// Roof-return and steel sheds between the long east-west rows. Different
// eave heights, and omissions where the blue roof stops, are intentional.
for(const [x,z,w,d,h]of [[2080.1,990.28,41.98,6.1,3.078],[2105.55,990.27,8.08,6.05,3.03],[2099.87,1020.6,19.76,5.674,3.24],[2098.66,1040.68,22.21,6.16,3.11],[2098.27,1068.98,21.18,5.22,3.25],[2085.36,1134.25,45.25,4.294,2.994]])shell('shed',x,z,w,d,h);
// Eastern survey, h24–h55. The old clinic's northern frontage is a
// two-storey bridge above an open passage; neither the paving nor the
// passage is a solid. The 2022 wall is not a new emergency department.
for(const k of ['2205,929','2235,930','2215,946','2196,960','2224,967','2235,986','2202,988','2276,926','2278,954','2278,987','2278,1022','2277,1058'])taken.add(k);
shell('wardLeft',2205.305,922.395,21.622,9.87,7.756);
shell('wardRight',2233.883,922.395,23.454,9.87,7.756);
shell('wardWing',2241.596,939.532,6.732,24.335,7.318);
shell('wardRear',2215.828,946.224,40.582,10.927,16.887);
shell('wardSide',2198.434,960.663,9.279,14.786,6.387);
shell('wardEast',2225.656,966.685,36.491,21.844,7.191);
shell('wardSouth',2234.019,988.715,18.944,12.054,7.138);
shell('low',2205.635,988.913,26.587,10.263,6.392);trafficAlleyBlocks.at(-1).roofTone=1;
shell('seven',2277.924,928.591,45.668,14.054,20.598,2);
// h51E and h47E reveal two very different entrances. Preserve both:
// the narrow hotel service yard and the later opening into the compound.
shell('guotai',2256.091,950.974,6.031,17.624,7.927,2);
shell('workshop',2255.689,970.978,6.284,22.328,7.718,2);
shell('massage',2255.083,996.336,6.611,28.327,7.604,2);
shell('bfm',2254.689,1017.082,6.959,13.101,7.716,2);
shell('keeper',2255.608,1043.167,7.145,8.446,3.829);
for(const [x,z,w,d,h]of [
 [2279.288,953.035,39.681,11.798,18.671],[2278.882,986.516,39.14,11.993,18.425],
 [2278.688,1020.69,40.205,11.668,18.701],[2277.142,1057.95,41.026,14.644,18.424]
])shell('courtyardRed',x,z,w,d,h);
for(const [x,z,w,d,h]of [[2216.689,1006.307,51.397,8.714,6.153],[2228.738,1019.938,20.381,7.183,5.741],[2228.186,1032.39,19.817,8.573,5.845],[2227.688,1045.631,19.995,8.317,5.94]]){
 shell('low',x,z,w,d,h);trafficAlleyBlocks.at(-1).roofTone=2
}
// South of the garden entrance only the first shop is readable in
// Dec 2022 (h47far). Older views give long-term massing, never a licence
// to repaint the surrounding 2016 stores as current tenants.
taken.add('2276,1092');taken.add('2275,1126');
shell('courtyardRed',2277.05,1091.817,41.835,12.318,18.693);
shell('courtyardRed',2276.774,1125.611,42.439,13.492,18.809);
shell('kitchenSouth',2253.588,1059.496,5.811,22.964,7.188,2);
shell('stripSouth',2252.986,1083.547,5.869,25.066,7.353,2);
shell('stripSouth',2252.346,1108.739,5.862,25.222,7.306,2);
// The low, interrupted roofs west of the garden, west-side side streets,
// and their opposite backs, ghJgStrip/ghJgEnd. Distinct rows rather than
// one opaque slab. Leave through passages at all mapped road centrelines.
for(const [x,z,w,d,h,tone] of [
 [2228.383,1058.834,19.344,7.961,5.688,1],[2228.36,1070.951,20.507,7.292,4.911,1],
 [2228.122,1083.173,19.773,7.809,5.519,2],[2228.131,1095.574,19.825,7.854,5.693,1],
 [2227.93,1107.847,20.566,7.27,5.761,1],[2227.792,1120.177,20.335,8.233,6.185,0],
 [2227.517,1132.235,20.776,7.643,5.733,1],
 [2198.911,1019.173,15.989,7.957,5.697,2],[2198.85,1032.123,16.065,8.164,5.832,1],
 [2198.025,1045.437,16.999,7.614,5.798,0],[2197.977,1058.279,17.063,7.888,5.906,2],
 [2197.477,1070.25,17.726,8.268,5.733,1],[2196.944,1082.675,17.665,7.837,5.804,1],
 [2196.879,1095.085,18.147,7.512,5.746,1],[2196.755,1107.257,18.736,7.839,5.943,2],
 [2196.904,1119.041,18.775,7.475,5.692,0],[2196.171,1130.664,19.65,7.686,5.986,2],
 [2167.756,1012.328,20.215,7.737,5.832,1],[2166.997,1026.592,19.724,7.44,5.913,1],
 [2166.516,1039.439,19.547,7.594,5.771,0],[2165.953,1051.834,19.269,7.715,5.716,1],
 [2165.671,1063.626,19.326,8.063,6.096,1],[2165.178,1076.326,19.552,7.641,5.911,2],
 [2164.56,1088.922,19.623,7.732,5.899,1],[2164.174,1101.262,19.176,7.867,6.091,2],
 [2163.893,1114.041,18.613,7.397,5.696,1],[2163.657,1126.809,18.809,8.144,5.842,1]
]){
 shell('low',x,z,w,d,h);trafficAlleyBlocks.at(-1).roofTone=tone
}
// Preserve the old building seeds when adding a new street section.
trafficAlleyApproaches.push(...returnApproaches);
trafficAlleyBlocks.push(...returnBlocks);
