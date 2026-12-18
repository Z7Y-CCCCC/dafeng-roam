// Shared between the game, its minimap, walking verification and offline atlas.
// These are paths *through the game*, not a real pedestrian navigation service.
import D from './district.json';
import {eastWay,westAxis,bridgeZ,southStopZ} from './homePlan.js';
const school=[
 [1978,269,'三中东门'],[1991,271,'金丰南大街'],[2026,275.6,'幸福西巷'],
 [2099.6,278.78,'文具店'],[2133.8,280.16,'西巷路口'],[2133.41,303.83,'中央环路西侧']
];
const gate=[
 [2203.18,91.7,'幸福小区北门'],[2202,112.6],[2201.3,163.7,'南北巷'],
 [2200.78,241.3],[2200.54,284.22,'东西巷口'],[2200.25,305.48],[2197.15,309.16],[2168.31,308.39,'中央环路南侧']
];
const common=[
 [2133.14,307.13,'西巷南口'],[2130.55,379,'小区南排'],[2127.41,464.15,'健康东路'],
 [2125.45,517.65],[2124.47,541.65],[2133.49,541.65,'恒生农贸市场'],
 [2143.69,541.65,'时蔬摊'],[2143.69,560.49],[2124.4,560.64],[2122.95,582.2]
];
const coats=[[2088,582.2,'针织童装巷'],[2036.53,582.2]];
const fabric=[
 [2122.64,615.7],[2109.33,615.7,'服饰巷东口'],[2074.63,615.7,'服饰巷'],[2036.56,615.71]
];
const end=[[2036.56,597.92],[2020.44,597.92,'蓝色拱门'],[2007.86,597.92,'恒生商城西门']];
// East opening to west arcade, on foot. The optional fourth value is a
// sightline at a stall (radians), never an instruction to turn the player
// on a free walk. These points are also used by the standalone street atlas.
const market=[
 [2305.21,282.93,'幸福东口'],[2301.81,282.65,'随缘早餐店',-.383],
 [2285.41,283.3],[2255.98,283.3,'建业南路口'],[2200.54,284.22,'南北巷口'],
 [2200.25,305.48],[2197.15,309.16],[2168.31,308.39,'幸福小区 · 南侧环路',.026],
 ...common.slice(0,4),
 [2124.82,528.66],[2120.68,537.81,'海俊板栗',-1.19],[2124.47,541.65],
 [2133.49,541.65,'恒生农贸市场'],[2143.69,541.65,'四季鲜果',1.025],
 [2143.69,560.49],[2124.4,560.64],[2122.95,582.2,'针织童装巷口'],
 [2122.64,615.7,'服饰巷东口'],[2122.59,648.7,'鞋帽箱包巷口'],
 [2122.1,682.44,'布艺巷东口',-1.56],[2121.89,716.5],
 [2074.1,716.18,'家纺床品巷'],[2044.43,718.62,'好乐多日杂百货',3.1],
 [2036.6,715.8],[2036.56,695.58,'西侧通道'],[2036.56,682.22,'窗帘布艺巷',1.55],
 [2036.56,648.41],[2036.56,615.7,'服饰巷西口'],...end
];
// The south bridge is on the *other* axis. Follow the actual bend of the
// eastern road before crossing the estate, instead of walking through a block.
// Look directions are entered in the very same local frame as the buildings.
const [originX,originZ]=D.hd.origin;
const promenade=[
 [-1.28,9.08,'黄海东路 · 北门'],[-1.16,-4.18,'北门商铺之间'],
 [-.32,-16.42], [...eastWay[1],'北排商铺',-1.163],
 [...eastWay[2],'东侧主路'],eastWay[3],[.89,-86.32,'东排 · 10 号楼',2.162],
 eastWay[4],[1.47,-99.26,'园路弯道'],[...eastWay[5],'园路口'],
 eastWay[6],[3.05,-153.79,'红墙与阳台',-1.017],eastWay[7],
 [...eastWay[8],'南侧转弯'],...eastWay.slice(9,13),
 [...eastWay[13],'南排横巷'],[76.92,-188.96,'楼间小路'],
 [125.38,-188.96,'西院路口',.885],eastWay[14],[westAxis,-204.18,'西侧园路'],
 [westAxis,-220.8,'南门'],[westAxis,-227.78,'白栏桥北端'],
 [westAxis,bridgeZ,'桥上看河',1.79],[westAxis,southStopZ,'育红东路 · 白栏桥',-3.076]
].map(([x,z,title,bearing])=>[originX-x,originZ-z,title,Number.isFinite(bearing)?Math.atan2(-Math.sin(bearing),-Math.cos(bearing)):undefined]);
export const alleyPlans={
 jf:[...school,...common,...coats,...end],
 xq:[...gate,...common,...fabric,...end],
 hs:[...school,...common,...coats,...end].reverse(),
 market,hd:promenade
};
export function alleyRoute(id,prebuilt=null){
 const points=prebuilt||alleyPlans[id];if(!Array.isArray(points))return null;
 const nodes=prebuilt||points.map(([x,z,name,look])=>({x,z,name,look,h:0}));
 let length=0;const segments=[];
 for(let j=1;j<nodes.length;j++){
  const a=nodes[j-1],b=nodes[j],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),u=dx/L,v=dz/L;
  const start=length;length+=L;
  segments.push({a,b,u,v,L,start,end:length,name:b.name||'街巷',yaw:Math.atan2(u,-v),
   point:(s,off=0)=>({x:a.x+u*s-v*off,z:a.z+v*s+u*off})});
  b.distance=length
 }
 nodes[0].distance=0;
 return {stroll:id,nodes,segments,length,stop:nodes.at(-1),name:nodes.at(-1).name,
  sights:nodes.filter(p=>Number.isFinite(p.look)),seen:new Set(),watch:null}
}
