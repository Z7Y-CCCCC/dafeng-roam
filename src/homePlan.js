// The red bars on the north-up plan are indexed by actual building number,
// never by a guessed "row × column" address. Coordinates come from the very
// same OSM/roof compilation as the city, not a second hand-drawn estate.
// Local -z faces south. Local -x is east: on the left as you enter.
import D from './district.json';
export const westAxis=154.7,bridgeZ=-240.25,southStopZ=-252.5;
export const lanes=[-24.55,-51.72,-84.28,-118.94,-154.18,-188.96,-220.8];
export const homesByRow=[[],[],[],[],[],[],[]];
export const houses=D.hd.footprints.map(q=>{
 const w=q.w-.92,d=Math.max(8.82,q.d-(q.row?2.06:1.89));
 // The two street bars have one retail band and three rows of windows
 // (w21, g21, e21 and newSuper). Stair spacing and heights are estimates.
 const n=Math.max(2,Math.min(7,Math.round(q.w/16.76)));
 const b={...q,w,d,n,levels:q.row?6:4,access:q.row?lanes[q.row-1]:2.59};
 if(q.number===20)b.access=-43.59;
 if(q.number===17)b.access=-25.069;
 if(q.number===11)b.access=-90.31;
 if(q.number===12)b.access=-84.28;
 if(q.number===21)b.access=-85.12;
 homesByRow[q.row].push(b);return b
});
export const byNumber=Object.fromEntries(houses.map(q=>[q.number,q]));
export const eastWay=[[0,9.5],[0,-24.55],[0,-51.72],[.19,-75.66],[1.234,-89.44],[1.95,-118.94],[2.78,-146.4],[3.2,-164.12],[3.884,-177.46],[5.234,-181.25],[7.712,-184.181],[11.622,-186.674],[16.123,-188.413],[22.331,-188.96],[westAxis,-188.96]];
export const westWay=[[137.52,9.5],[137.52,-22.54],[138.36,-32.6],[141.92,-48.6],[142.42,-65.11],[143.95,-72.31],[148.97,-82.435],[153.37,-89.33],[westAxis,-95.506],[westAxis,-220.8],[westAxis,-261.5]];
export const gardenWay=[[1.5,-111.21],[6.92,-114.61],[13.06,-116.89],[18.715,-118.38],[25.54,-118.94],[westAxis,-118.94]];
export const estatePaths=[
 [8.69,eastWay],[7.64,westWay],[6.22,gardenWay],
 [4.37,[[-51.61,-24.55],[0,-24.55],[68,-24.55],[137.69,-24.55]]],
 [5.75,[[-52.18,-51.72],[0,-51.72],[77,-51.72],[114.56,-53.75],[126.94,-55.46],[142.32,-61.64]]],
 [5.16,[[-51.68,-84.28],[.9,-84.28],[6.87,-84.28]]],
 [4.24,[[81.19,-84.28],[148.7,-84.28],[209.39,-85.12]]],
 [4.23,[[1.4,-94.42],[7.38,-93.774],[15.6,-90.96],[23.433,-90.31],[70.3,-90.31]]],
 [5.31,[[1.919,-118.94],[-49.88,-118.94]]],
 [5.83,[[westAxis,-118.94],[219.4,-118.94]]],
 [5.24,[[-50.94,-154.18],[3.02,-154.18],[79,-154.18]]],
 [4.86,[[137,-154.18],[westAxis,-154.18],[210.4,-154.18]]],
 [4.42,[[3.34,-181.77],[-2.19,-185.55],[-11.27,-188.72],[-49.13,-188.96]]],
 [5.63,[[westAxis,-188.96],[209.3,-188.96]]]
];
export const estateStops=[
 ['黄海东路 · 北门商铺',.23,8.56,-.01,.184],
 ['世纪新城 · 东侧主路',1.31,-64.85,.014,.142],
 ['东排 · 10 号楼',.98,-84.28,-.856,.229],
 ['中排 · 11 号楼',28.78,-90.31,.872,.236],
 ['西院 · 23 号楼',154.74,-154.71,.757,.211],
 ['南门 · 河边',westAxis,-220.04,-.049,.029],
 ['育红东路 · 白栏桥',westAxis,-253.13,3.139,.115],
 ['黄海东路 · 公交站',20.84,8.93,1.116,.033]
];
export function buildingView(s,b){
 const front=b.z+b.d*.5,dist=b.row?4.2:6.8;
 const x=b.x+(b.n%2===0?b.w/b.n*.5:0),z=front+dist;
 return {name:b.number+'号楼',caption:b.number+'号楼',site:'hd',building:b.number,storey:1,
  detail:!b.way?'屋顶估形':b.row?'楼前':'沿街',...s.world(x,z),yaw:-s.rot,pitch:.107,level:0}
}
