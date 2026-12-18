// Qinzheng S / Huanhu S. See research/civic/lakeIslands/sources.json.
// 2022-12: the two ramps are one-way, not two crossings of a split avenue.
// Coordinates are a local artistic fit. Source images are not runtime assets.
const revised=[
 [656,5157.42,343.8],[657,5185.6,361.8],
 [954,5143.15,361.8],[955,5144.28,412.3],[956,5148.6,436.6],
 [957,5155.81,416],[958,5162.9,397.2],[959,5174.8,379.8]
];
export const lakeOneWayEdges=[1177,1178,1179,1180,1181,1182,1183];
export function prepareLakeFork(D){
 const chain=[655,954,955,956,957,958,959,657];
 for(let i=0;i<chain.length-1;i++){
  const [a,b]=D.edges[1177+i];
  if(a!==chain[i]||b!==chain[i+1])throw Error('Recheck lake branch '+i)
 }
 if(D.edges[762][1]!==655||D.edges[765][0]!==657||D.edges[1184][1]!==956)
  throw Error('Lake tie-ins changed');
 for(const [i,x,z] of revised)D.verts[i]=[x,z]
}
export function configureLakeFork(D,V,E,register){
 // E763 cannot turn across the hedge onto E1177. After travelling up
 // to the open junction with Xingfu E, the returning lane passes the
 // same three curve knots. Keep their incoming directions distinct.
 for(const i of [652,653,654])V[i].throughApproach=true;
 // ServiceTurn already understands a forward-only edge. At the southern
 // nose only split/join movements are allowed, never a U-turn across paint.
 V[956].merge=true;
 for(const i of [655,657]){
  V[i].rightOnly=69;
  D.rightOnly.push({v:i,k:69})
 }
 for(const i of lakeOneWayEdges){
  const e=E[i];e.lakeArm=i<1180?'depart':'join';e.oneWay=true;
  e.w=i<1180?7.74:7.63;
  // The outer lane of both ribbons converges on the first lane of the
  // undivided two-way road at the southern tie-in.
  e.lakeOffset=1.835
 }
 // A skew crossing can reach the outside kerb well before its midpoint.
 // Lower the actual walking plane AND the kerb, not just the paint.
 E[1177].lakeApron=[21.44,4.21];
 E[1182].lakeApron=[E[1182].L-.16,2.68];
 E[1183].lakeApron=[.13,5.42];
 // The navigation axes join at the CENTRE of the four-lane road. The
 // built-in one-sided flare extends both outer kerbs all the way to the
 // undivided roadway, including the street surface and tyre contact.
 for(const i of [1179,1180]){
  const e=E[i],south=i===1179,main=E[1184],c=Math.abs(e.u*main.u+e.v*main.v);
  const gain=main.w*.5*c-e.w*.5,tie=main.w*.5*Math.sqrt(1-c*c);
  const l=south?0:tie,h=south?e.L-tie:e.L;
  e.flares=[{side:1,l,h,start:south?0:gain,rate:(south?gain:-gain)/(h-l)},
   {side:1,l:south?h:0,h:south?e.L:l,start:gain,rate:0}]
 }
 for(let i=954;i<=959;i++)V[i].w=Math.max(...V[i].links.map(({e})=>e.w))
 if(register)lakeFurniture(register)
}
// The real island has rounded chamfers, not a pointed kerb or a pile of
// procedural trees. This SAME boundary drives mesh, tyre exclusion and feet.
export const lakeOutline=[
 [5147.24,363.03],[5147.39,362.18],[5147.82,361.62],[5148.48,361.46],
 [5149.24,361.67],[5156.52,366.73],[5163.34,371.24],[5169.68,375.31],
 [5170.15,375.91],[5170.24,376.72],[5169.97,377.49],[5159.72,394.14],
 [5156.32,400.75],[5154.29,404.93],[5153.66,405.76],[5152.82,406.27],
 [5151.75,406.46],[5149.97,406.3],[5149.12,405.95],[5148.5,405.21],
 [5148.23,404.32]
];
const sides=lakeOutline.map(([x,z],i)=>{
 const [u,v]=lakeOutline[(i+1)%lakeOutline.length],dx=u-x,dz=v-z;
 return {x,z,dx,dz,length2:dx*dx+dz*dz}
});
function inside(x,z,r){
 if(x<5147.2-r||x>5170.25+r||z<361.45-r||z>406.47+r)return false;
 let value=false;
 for(const a of sides){
  const dx=x-a.x,dz=z-a.z;
  if((dz<0)!==(dz<a.dz)&&dx<dz*a.dx/a.dz)value=!value;
  if(r>0){
   const t=Math.min(1,Math.max(0,(a.dx*dx+a.dz*dz)/a.length2));
   if((dx-t*a.dx)**2+(dz-t*a.dz)**2<r*r)return true
  }
 }
 return value
}
export const lakeReserve=(x,z,r=.12)=>inside(x,z,r);
export const lakeHeight=(x,z)=>inside(x,z,0)?.166:0;

// The same set of feet belongs to the spatial index and the persistent
// mesh. The collision shells stop at the trunks, not the foliage tips.
export const lakeTreeWells=[
 [5137.03,363.9],[5137.21,375.3],[5137.42,386.6],[5137.77,398.1],[5138.22,409.25],
 [5179.6,384.61],[5173.73,393.56],[5167.27,402.73],[5162.27,412.61],[5160.35,421.56]
];
export const lakeLamps=[[5138.08,359.88,.998,-.035],[5138.77,391.72,.998,-.022],
 [5139.78,423.63,.998,-.03],[5170.22,396.81,-.859,-.512],[5157.92,429.36,-.988,-.153]];
export const lakeStones=[];
// Keep the clear slot on the crossing axis, not on an arm tangent. Even
// a half-metre offset clipped one side of the east exit during a walk.
export const lakeLandings=[[5137.42,352.31,-1,.54],[5181.733,380.441,1,.531]];
for(const [x,z,side,a] of lakeLandings){
 const u=Math.cos(a),v=Math.sin(a);
 for(const i of [.54,2.21])for(const j of [-1.07,1.07])
  lakeStones.push([x+side*i*u-j*v,z+side*i*v+j*u])
}
export const lakeBushes=[[5151.2,368.1,1.04],[5154.2,370.6,1.1],[5150.5,372.8,.93],
 [5160.8,376.6,.88],[5164.2,377.2,1.11],[5162.8,380.3,.97],
 [5151.15,395.6,1.1],[5154.28,395.4,.91],[5152.01,399.07,.95]];
export const lakeBins=[[5135.21,'#37514d'],[5134.59,'#456582']];
export const lakeBoxes=[5133.96,5134.676,5135.392,5136.108];

// The two strips outside the ramps are NOT symmetrical. In afork/asouth
// there are tilled rows and a screen of trees to the west. The east strip
// has a walking loop, broken groves and a narrow path round the curved edge.
// Point spacing and individual trees are estimates; no POIs or shops here.
export const lakeWalks=[
 [1.64,[[5187.95,383.13],[5185.51,384.67],[5183.86,386.27],[5181.71,389.22],
  [5177.11,395.73],[5171.83,403.56],[5169.47,408.39],[5166.42,417.3],[5163.96,425.52],
  [5161.97,434.23],[5161.37,440.73],[5161.21,451.27],[5161.08,464.65]]],
 [2.13,[[5215.29,399.1],[5213.94,402.46],[5212.82,406.67],[5212.48,410.22],[5212.86,415.11],
  [5213.84,423.88],[5215.34,435.19],[5217.32,447.24],[5219.05,453.1],[5223.23,462.86],
  [5227.52,472.08],[5229.57,478.68],[5230.18,485.82]]],
 [2.31,[[5158.32,464.82],[5167.8,464.62],[5179,464.17],[5185.38,463.21],[5189.81,461.73],
  [5196.33,457.64],[5200.66,455.22],[5206.26,452.24],[5210.62,450.13],[5217.38,447.29]]]
];
export const lakeGroves=[
 // Open-sided crown groups match the gaps between the paths.
 [5188.56,390.8,7.2,3.31],[5196.62,393.76,8.21,3.88],[5186.03,398.34,9.17,3.71],
 [5189.03,406.23,10.38,4.81],[5184.67,410.76,7.74,3.23],[5193.02,413.42,8.51,3.71],
 [5181.36,417.25,8.39,4.35],[5188.18,420.49,10.35,5.14],[5195.87,425.56,8.18,4.29],
 [5183.13,430,10.76,4.88],[5177.54,434.65,8.55,3.94],[5189.88,435.42,10.4,5.21],
 [5182.34,439.91,9.61,4.31],[5172.21,446.8,7.3,3.5],[5195.82,441.55,8.63,3.97],
 [5185.75,447.29,9.52,4.69],[5179.46,452.38,7.84,3.59],[5168.48,456.17,7.73,3.85],
 [5204.6,408.35,9.22,4.21],[5201.65,402.8,8.31,4.32],[5206.79,400.43,7.64,3.46],
 [5226.41,421.78,8.18,4.05],[5231.32,427.85,9.06,4.43],[5237.06,425.35,7.2,4.06],
 [5237.6,436.33,9.43,4.36],[5243.28,441.06,7.38,3.95],[5229.41,443.72,8.43,4.43],
 [5201.63,468.67,9.83,4.45],[5208.38,462.42,8.94,3.96],[5215.1,470.62,10.55,4.19],
 [5198.7,478.59,7.97,4.72],[5174.71,474.67,9.7,4.42],[5183.07,469.92,7.67,3.7],
 // A smaller clump at the north-west corner; keep the field edge open.
 [5116.65,351.46,6.09,2.62],[5120.28,358.42,7.12,3.426],[5126.14,363.23,6.41,3.05],
 [5116.01,367.25,7.25,3.39],[5124.39,375.1,9.51,4.42],[5118.89,379.44,9.03,3.82],
 [5124.67,386.06,8.37,3.55],[5120.53,390.48,8.68,3.64]
];
for(let i=0;i<20;i++){
 const a=i*4.327;
 lakeGroves.push([5105.36+.061*i*6.9+1.24*Math.cos(a),348.71+i*6.9+1.06*Math.sin(a),
  7.74+1.32*Math.cos(i*1.3),3.87+.67*Math.sin(a)])
}
export const lakeWestBushes=[];
for(const [x,z] of [[5130.8,385],[5131.9,420.3],[5131.5,449.1],[5132.67,476.34]]){
 for(let i=0;i<6;i++)lakeWestBushes.push([x+1.66*Math.sin(i*2.12+z),z+i*1.52,.73+.137*Math.cos(i*4.86)])
}
function lakeFurniture(register){
 const foot=([x,z],r,lakePart)=>register('trees',{x,z,r,lakePart},x,z,r+1.26,r+1.26);
 for(const q of lakeStones)foot(q,.153,'stone');
 for(const q of lakeTreeWells)foot(q,.151,'tree');
 for(const q of lakeGroves)foot(q,Math.min(.226,q[2]*.0198),'grove');
 for(const q of lakeLamps)foot(q,.168,'lamp');
 for(const q of lakeBushes.concat(lakeWestBushes))foot(q,.38*q[2],'shrub');
 const box=(x,z,w,d,lakePart)=>register('buildings',{x,z,w,d,lakePart},x,z,w*.5+1.26,d*.5+1.26);
 for(const [x]of lakeBins)box(x,357.4,.55,.582,'bin');
 for(const x of lakeBoxes)box(x,358.31,.715,.576,'cabinet')
}
