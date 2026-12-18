import jyWings from './jinyuWings.json';
// Measured on the same rotated, metric grid as district.json.
// Bounds are streaming envelopes, not parcel claims. See research/east/NOTES.md.
export const eastPlaces=[
 ['lib','大丰图书馆','环湖南路 6 号 · 三层阅览空间示意','环湖南路',5778,390,-90,-43,-118,85,48],
 ['jy','金宇景苑','育红西路 · 沿街拱门与住宅外景示意','育红西路',1758,1210,0,-72,-258,176,6.9]
];
export const eastJumps={
 lib:{x:5751,z:387.5,yaw:1.661,pitch:.143},
 jy:{x:1757.2,z:1216.1,yaw:.102,pitch:.249}
};
export const libLevels=[.36,5.16,9.96];
export const libFloor=h=>Math.max(1,Math.min(3,1+Math.round(((h||0)-libLevels[0])/4.8)));
// The boxed-out stair landing and its side aisle share the same west end
// wall on all floors. Leave a usable shoulder beyond the landing centreline.
export const libOuter=[[-14.86,0],[-14.86,-26],[-17,-45],[-14,-64],[-5,-81],[9,-94],[26,-98],[44,-94],[58,-82],[68,-63],[72,-46],[68,-25],[62,-8],[59,15]];
export const libInner=[[14,0],[14,-26],[10,-45],[11,-57],[15,-62],[20,-66],[26,-67],[32,-65],[37,-59],[41,-50],[42,-41],[40,-29],[37,-11],[36,13]];
// Ring Lake Road: two planted edges, a pedestrian fan and the two vehicle
// aisles visible in the oblique before the separate round reading house.
export const libApproach=[[0,12],[-1.9,27],[-3.1,35.6],[-5,44.7],[-8.7,54.4],[-13.5,65.5],[-16.6,71.8],[-21.7,75.6]];
export const libSquare=[[-16.6,.1],[14.5,.1],[14.5,15.5],[11.7,21.9],[8.1,27.4],[4.8,34.9],[-1.6,49.7],[-8.4,65.5],[-11.7,73.6],[-16.4,78.7],[-25.4,71.1],[-19.6,59.6],[-14.5,45.5],[-11.2,36.6],[-10.9,27.4],[-12.1,18.1],[-16.6,11.3]];
export const libTrees=[
 [[-18.77,60.16],[-17.07,54.78],[-15.17,49.92],[-13.69,44.56],[-11.89,38.49],[-11.16,31.65],[-11.7,25.81],[-13.53,20.06]],
 [[-7.76,66.3],[-5.57,60.7],[-3.58,55.2],[-.89,49.58],[1.77,43.94],[4.26,38.32],[6.98,32.92]]
];
export const libStone=[-10.48,70.95,-.49];
// Corresponding sections of the bowed exhibition block: north wall, roof
// break and edge of the low rear wing. The east seam meets the library.
export const libGallery=[
 [[36,13],[59,15],[59,15]],
 [[34.5,23.8],[56.4,26],[56.4,26]],
 [[33.1,35.8],[55.1,37.5],[55.1,37.5]],
 [[32.6,44.7],[54.8,45.1],[66.8,45.3]],
 [[32.65,52.2],[54.9,51.6],[67.8,52.2]],
 [[33.24,61.5],[55.7,59.4],[69.3,60.8]],
 [[34.56,70.2],[57.78,67.6],[71.33,68.8]],
 [[36.47,78.9],[60.59,75.6],[73.48,76.3]],
 [[39.17,87.5],[63.76,83.7],[76.1,84.6]],
 [[42.49,95.8],[67.49,91.6],[79.29,92.2]],
 [[46.1,103.7],[71.44,99.6],[82.29,99.8]],
 [[50.78,111.35],[75.42,106.8],[85.25,106.63]],
 [[56.34,119.4],[77.42,113.5],[77.42,113.5]],
 [[64.38,129.45],[79.74,120.4],[79.74,120.4]]
];
export const bookDrum=[-63.2,1.46,26.22],bookDoor=[-48.05,26.52,1.172,13.48,11.26];
export const bookOutline=Array.from({length:52},(_,i)=>{
 const a=i*Math.PI/26;
 return [bookDrum[0]+bookDrum[2]*Math.sin(a),bookDrum[1]+bookDrum[2]*Math.cos(a)]
});
const [bx,bz,ba,bw,bd]=bookDoor;
export const bookVestibule=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[
 bx+(u*bw*Math.cos(ba)+v*bd*Math.sin(ba))/2,bz+(-u*bw*Math.sin(ba)+v*bd*Math.cos(ba))/2
]);
export const galleryOutline=[...libGallery.map(f=>f[0]),...libGallery.slice().reverse().map(f=>f[2])];
export const jyLanes=[
 [[1758,1216.5],[1758,1172],[1759,1105],[1758,1060],[1753,1027],[1753,974]],
 [[1832,948],[1833,995],[1834,1040],[1835,1081],[1832,1127],[1827,1151],[1828,1179]],
 [[1690,1089],[1758,1089],[1835,1093],[1929,1097]],
 [[1758,1123],[1799,1121]],[[1758,1044],[1834,1033],[1909,1037]],
 [[1720,1182],[1758,1182],[1828,1186],[1866,1186]],
 [[1834,1127],[1916,1131],[1949,1133],[1966,1139]]
];
// Remove only the traced replacement masses. Neighbouring blocks and shops stay intact.
export const jyRoofs=[
 [1792,968,60,21],[1775,996,31,16],[1811,994,32,24],[1789,1030,60,17],
 [1794,1070,47,22],[1880,979,72,32],[1865,1019,40,16],[1910,1024,40,16],
 [1860,1049,26,16],[1905,1054,44,16],[1858,1082,26,21],[1904,1084,47,16],
 [1888,1115,69,17],[1722,1071,63,32],[1724,1102,58,21],[1782,1104,30,19],
 [1782,1139,31,16],[1848,1140,26,17],[1700,1136,18,39],[1720,1138,18,14],
 [1742,1138,22,14],[1710,1170,30,21],[1741,1168,25,14],[1779,1168,24,14],
 [1811,1170,20,14],[1851,1171,33,19],jyWings.west.slice(0,4),[1786,1201,43,16],[1839,1205,45,16]
];
const libRoofs=[[5841,442],[5798,386],[5845,381],[5785,444],[5862,409],[5736,436],[5681,450],[5782,321],[5750,351]];
const replaced=new Set([...jyRoofs,[1722,1196],...libRoofs].map(([x,z])=>x*10000+z));
export const excludeEast=(x,z,w,d)=>replaced.has(x*10000+z);
