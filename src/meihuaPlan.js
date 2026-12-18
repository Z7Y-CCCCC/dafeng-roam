// Local survey frame, metres: u is across the road (+east), s is the
// distance north of the Tonggang junction. See research/civic/southAudit/branch.
// Keep the opening under each arch clear: the lintels are not walls.
export const meihuaAngle=-Math.atan2(35.3,449.9);
const C=Math.cos(meihuaAngle),S=Math.sin(meihuaAngle);
export const meihuaPoint=(u,s)=>[-596.2+u*C-s*S,-1734.1-u*S-s*C];
export function meihuaZone(x,z){
 if(x< -731||x> -400||z> -1742||z< -2382)return false;
 const u=(x+596.2)*C-(z+1734.1)*S,s=-(x+596.2)*S-(z+1734.1)*C;
 if(s<15)return u> -85&&u< -52&&s>9;
 if(s<399)return u> -96&&u<48;
 if(s<506)return u> -113&&u<124;
 return s<631&&Math.abs(u)<12.3
}
// The foreground inlet wraps around a peninsula. Survey 2 banks separately
// so the stone bridge is a real strip of dry land, also in the collision grid.
// At the west and north ends stop at the map boundary / next bridge.
const line=p=>p.map(([u,s])=>meihuaPoint(u,s));
export const meihuaPonds=[
 ['',line([
  [-9.48,511.8],[-17,514],[-39,524],[-54,532],[-73,539],[-90,546],[-107,555],
  [-129,573],[-151,592],[-169,613],[-183,635],[-196,666],[-205,704],[-209,744],
  [-215,783],[-229,818],[-250,851],[-278,890],[-241,925],[-216,889],[-194,859],
  [-180,827],[-166,778],[-158,737],[-150,704],[-140,680],[-125,655],[-107,635],
  [-90,621],[-74,614],[-56,610],[-37,611],[-22,614],[-9.48,617.3]
 ]),[]],
 ['梅花湾',line([
  [9.48,511.8],[23,515],[43,525],[54,536],[80,550],[104,561],[121,570],
  [140,581],[161,598],[178,612],[190,627],[204,636],[225,637],[250,633],
  [279,625],[318,618],[354,612],[380,610],[397,614],[414,627],[423,643],
  [427,675],[429,715],[426,755],[418,785],[410,817],[407,844],[408,880],
  [414,918],[425,961],[433,987],[436,1013],[430,1041],[411,1050],[394,1055],
  [383,1071],[367,1102],[356,1144],[352,1189],[349,1232],[347,1270],
  [320,1285],[293,1297],[276,1309],[269,1330],[234,1330],[234,1311],
  [229,1289],[222,1276],[201,1272],[178,1274],[148,1272],[130,1265],
  [120,1253],[109,1230],[87,1203],[64,1179],[45,1162],[29,1136],[9,1122],
  [-1,1104],[-8,1072],[-10,1038],[-3,1012],[8,994],[14,978],[7,962],
  [14,957],[31,964],[58,960],[77,951],[94,931],[110,901],[121,862],[131,827],
  [135,792],[133,761],[130,729],[123,694],[111,669],[96,650],[78,635],[59,622],
  [38,619],[21,618],[9.48,617.3]
 ]),[
  line([[17,1033],[31,1032],[45,1039],[52,1057],[51,1084],[42,1096],[29,1098],[15,1089],[9,1071],[9,1046]]),
  line([[231,1077],[246,1075],[258,1082],[263,1100],[261,1127],[251,1143],[235,1147],[226,1136],[220,1112],[221,1091]])
 ]]
];
export const meihuaReplaced=(x,z)=>x===-640&&(z===-1989||z===-1974)||
 Math.abs(x+622.35)<.06&&Math.abs(z+2161.85)<.06;
export const meihuaApproaches=[[-74.5,11.8,3.48],[-57.9,12.65,3.12]].map(([u,s,r])=>{
 const [x,z]=meihuaPoint(u,s);return {x,z,r}
});
export const meihuaBlocks=[];
function footprint(type,u,s,W,D,h){
 const [x,z]=meihuaPoint(u,s);
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>meihuaPoint(u+a*W/2,s+b*D/2));
 meihuaBlocks.push({type,u,s,W,D,x,z,h,outline,w:W*C-D*S,d:D*C-W*S,k:0,i:46200+meihuaBlocks.length,meihuaShell:true})
}
for(const side of [-1,1]){
 footprint('post',11.33*side,100,1.46,3.13,9.2);
 footprint('wing',16.89*side,100,1.41,3.36,5.86)
}
footprint('booth',-14.97,95.78,2.12,2.42,2.8);
// Close aerial: the outer wings have several offsets at the ends. The dark
// ring is made of individual ridges, enclosing an unroofed inner yard.
// The height, elevations and materials are interpretations, not a floor plan.
footprint('hallS',-72.36,405.98,39.6,9.82,7.34);
footprint('hallW',-81.87,428.47,12.57,35.16,8.38);
footprint('hallN',-70.34,450.77,42.56,9.62,7.66);
footprint('hallX',-70.06,438.87,11.08,10.64,7.89);
footprint('hallE',-56.93,424.17,15.23,43.73,8.86);
footprint('porchE',-47.47,423.49,3.69,12.92,5.18);
footprint('cornerNE',-52.83,456.63,10.08,4.12,6.46);
footprint('cornerNW',-81.06,456.57,11.04,4.18,6.46);
