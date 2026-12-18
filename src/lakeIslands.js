// Junction landscape from the two oblique crossings, not a generic T.
// The island and the visible gutter/stone share the gameplay perimeter.
import {quad,strip,plane,post,beam,oval,box,shade,poly} from './gfx.js';
import {lakeOutline,lakeBushes,lakeLamps,lakeTreeWells,lakeBins,lakeBoxes,lakeStones,
 lakeGroves,lakeWestBushes,lakeWalks,lakeLandings} from './lakeIslandsPlan.js';
import {roadBand} from './avenueSections.js';
import {roadPoint} from './roadProfiles.js';
import {topiary} from './gardenBeds.js';
import {livingTree} from './foliage.js';
const white='#f2f1e8',rim='#d8d8cc',grey='#8b8b7e',half=Math.PI/2;
const paint=(a,b,w=.15,y=.072)=>strip(...a,...b,w,white,'linePaint',y);
// Edge lines and two parallel lane directions. At the curved ends keep the
// centre dashed rather than drawing a double yellow through the grass island.
export function paintLakeArm(e,l,h){
 const n=e.index,w=e.w*.5;
 if(n===1179||n===1180){
  // The paved edge and its dash line must diverge from the map axis.
  // Draw once on the chunk that owns the southern node.
  if(n===1179?h>=e.L-.001:l<=.001)mergeLines(e,n===1179);
  return
 }
 const lo=Math.max(l,n===1177?27.3:0);
 const hi=Math.min(h,n===1183?e.L-20.7:e.L);
 if(hi>lo){
  roadBand(e,lo,hi,0,.144,.059,white,'laneDash',8.45);
  roadBand(e,lo,hi,w-.255,.127,.057,white);
  roadBand(e,n===1181?Math.max(lo,11.88):lo,n===1178?Math.min(hi,e.L-7.16):hi,-w+.255,.127,.057,white)
 }
 const arrow=(t,side,right)=>{
  if(t<l||t>=h)return;
  const p=e.point(t,side*1.85);
  plane(p.x,.069,p.z,right?1.64:1.16,4.36,white,right?'rnArrow162':'rnArrow161',0,e.angle+half)
 };
 for(const side of [-1,1]){
  if(n===1178)arrow(2.84,side,false);
  if(n===1181)arrow(e.L-4.12,side,true);
  if(n===1182)arrow(e.L-7.57,side,true)
 }
}
function mergeLines(e,south){
 const from=south?0:e.L,q=south?-1:1;
 const tie=d=>[5148.6+.999677*q*d,436.6+.02541*q*d];
 const a=roadPoint(e,from,e.w*.5-.255);
 paint([a.x,a.z],tie(6.698),.129,.058);
 const p=roadPoint(e,from),[x,z]=tie(3.472),len=Math.hypot(x-p.x,z-p.z);
 const at=t=>[p.x+t*(x-p.x)/len,p.z+t*(z-p.z)/len];
 for(let d=1.71;d<len-1.36;d+=8.48)paint(at(d),at(Math.min(len-.384,d+3.77)),.144,.059)
}
function flat(P,y,color,m,tile){
 const [x,z]=P.reduce(([a,b],[c,d])=>[a+c/P.length,b+d/P.length],[0,0]);
 for(let i=0;i<P.length;i++){
  const [X,Z]=P[i],[u,v]=P[(i+1)%P.length];
  const A=[[x,y,z],[u,y,v],[X,y,Z]];
  if((X-x)*(v-z)<(Z-z)*(u-x))A.reverse();
  quad(A,color,m,A.flatMap(([a,,b])=>[a/tile,-b/tile]),[0,1,0])
 }
}
function field(){
 flat(lakeOutline,.166,[.391,1.061,.367],'grass',6.15);
 let u=0;
 for(let i=0;i<lakeOutline.length;i++){
  const [x,z]=lakeOutline[i],[X,Z]=lakeOutline[(i+1)%lakeOutline.length],L=Math.hypot(X-x,Z-z);
  const a=(z-Z)/L,b=(X-x)/L;
  // Cut stone, chamfer and dark contact line at the foot. The kerb is
  // inside the perimeter so overhangs do not reduce the driven width.
  const r=u+L/5.54,uv=[u,0,r,0,r,1,u,1];
  const P=(p,h)=>[x+a*p,h,z+b*p],Q=(p,h)=>[X+a*p,h,Z+b*p];
  quad([P(0,.022),Q(0,.022),Q(0,.152),P(0,.152)],grey,'edgeStone',uv);
  quad([P(0,.152),Q(0,.152),Q(.026,.184),P(.026,.184)],rim,'edgeStone',uv);
  quad([P(.026,.184),Q(.026,.184),Q(.238,.184),P(.238,.184)].reverse(),rim,'edgeStone',uv,[0,1,0]);
  strip(x-.077*a,z-.077*b,X-.077*a,Z-.077*b,.163,'#675f59','solid',.047);
  u=r
 }
 // Three staggered groups of clipped shrubs, as seen across the two
 // junctions. Keep the low grass in the middle open, not a forest canopy.
 for(const [j,[x,z,r]] of lakeBushes.entries()){
  post(x,z,.165,.54,.087,'#756351','bark',7);
  topiary(x,z,r*1.09,1.41+r*.33,j%4===2?'#b4bc75':'#91b473',j*.915);
  oval(x,.171,z,r*1.2,r*1.134,'#fff','lowAO',12)
 }
}
function nose(){
 // The taper is FLUSH. It is not a third, invisible traffic island.
 const a=[5147.98,405.2],b=[5155.44,405.2],o=[5148.6,436.6];
 flat([a,b,o],.044,'#c9c7c1','street',7.72);
 paint(a,o,.157);paint(b,o,.157);
 // Clip oblique stripes to both sides of the taper. Do not run a slash
 // across the southbound through lane or into the grass.
 const cross=(p,h)=>{
  const f=(h-p[1]-.98*(p[0]-5148))/((o[1]-p[1])+.98*(o[0]-p[0]));
  return [p[0]+(o[0]-p[0])*f,p[1]+(o[1]-p[1])*f]
 };
 for(let h=412.89;h<436.12;h+=1.68)paint(cross(a,h),cross(b,h),.399,.073)
}
const stripes=[
 // Crossing angle is tied to the verge, not to the arm centreline.
 [5142.83,355.84,10.46,.572],[5176.24,377.22,9.47,.531]
];
function mouth(){
 // Tarmac aprons meet the two pedestrian routes. Do not paint across
 // the three lanes of Huanhu S or through its centre hedge.
 for(const [x,z,w,a] of stripes){
  plane(x,.043,z,w+.52,5.33,'#c4c3bd','street',7.74,a);
  plane(x,.068,z,4.79,w,white,'stripes',1.033,a-half)
 }
 const [x,z,w,a]=stripes[1];
 plane(x-3.12*Math.sin(a),.066,z+3.12*Math.cos(a),.31,7.21,white,'linePaint',0,a-half)
}
function furniture(){
 // In the reverse views rw/re, the outside of both dropped crossings is
 // paved with grey flags and guarded by short, round stone bollards.
 for(const [x,z,s,a]of lakeLandings){
  const X=x+1.19*s*Math.cos(a),Z=z+1.19*s*Math.sin(a);
  plane(X,.021,Z,4.17,4.69,'#cacbc1','edgeStone',5.75,a);
  plane(X,.027,Z,3.954,4.49,'#bcbfb9','plaza',4.37,a)
 }
 for(const [X,Z]of lakeStones){
  post(X,Z,-.029,.549,.153,'#99998e','fine',10);
  beam([X,.52,Z],[X,.555,Z],.153,.114,rim,'fine',10);
  oval(X,.555,Z,.114,.114,rim,'fine',10);
  oval(X,.051,Z,.289,.283,'#fff','lowAO',9)
 }
 for(const [x,c] of lakeBins){
  box(x,.55,357.4,.55,.861,.582,c,'fine');box(x,.994,357.4,.6,.102,.646,shade(c,1.3),'fine');
  for(const s of [-1,1])post(x+.196*s,357.2,.058,.121,.066,'#3c4141','fine',7)
 }
 // Cabinet bank behind the bins in rw. No invented business signs.
 for(const x of lakeBoxes){
  const z=358.31;
  box(x,.882,z,.697,1.38,.466,'#4b5655','fine');
  box(x,.143,z,.715,.27,.576,'#9d9d96','fine');
  box(x,1.608,z,.716,.086,.543,'#6b7670','fine');
  box(x,1.351,z-.241,.477,.162,.019,'#d4d4c9','solid');
  box(x+.207,.97,z-.247,.06,.098,.041,'#20292d','solid')
 }
}
// Offset the two edges together at each turn. Independent rectangles on
// the curve leave a triangular hole every few metres at eye height.
function walkStrip(points,w,y,c,m,scale){
 const tangent=points.slice(1).map(([x,z],i)=>{
  const u=x-points[i][0],v=z-points[i][1],d=Math.hypot(u,v);return [u/d,v/d,d]
 });
 let prior,d=0;
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i],a=tangent[Math.max(0,i-1)],b=tangent[Math.min(i,tangent.length-1)];
  const f=.5*w/(1+a[0]*b[0]+a[1]*b[1]),u=(a[0]+b[0])*f,v=(a[1]+b[1])*f;
  const next=[[x-v,y,z+u],[x+v,y,z-u]];
  if(prior){
   const h=d+a[2]/scale;
   quad([prior[0],next[0],next[1],prior[1]],c,m,[d,0,h,0,h,w/scale,d,w/scale],[0,1,0]);
   d=h
  }
  prior=next
 }
}
function landscape(){
 // Local surface patches replace the ten-metre satellite-class blend at
 // the grove. They are below the engineered footway and above the coarse
 // terrain, never a square painted on top of the road or the canal.
 poly([[5181,379.42],[5187,383.04],[5198.77,390.25],[5213.02,398.6],
  [5235,412.15],[5247.34,419.4],[5248.84,425.7],[5246.9,444.15],
  [5237.8,470.38],[5232.81,488.3],[5206.6,483.51],[5193.37,486.6],[5164.61,482.68],
  [5158.35,472.12],[5159.26,439.21],[5162.88,423.24],[5167.19,410.62],[5171.9,401.81],
  [5179.61,390.52]],-.021,[.371,1.013,.369],'grass',8.36);
 poly([[5099.24,337.31],[5109.8,342.56],[5124.52,349.06],[5133.77,364.22],
  [5136.49,376.69],[5137.81,414.32],[5137.43,479.84],[5122.05,485.86],[5108.44,481.75]],
  -.026,[.458,.967,.393],'grass',9.31);
 for(const [i,[w,P]]of lakeWalks.entries()){
  walkStrip(P,w+.31,-.011,'#b1ada3','edgeStone',4.54);
  walkStrip(P,w,-.003+i*.0038,'#96b0b5','rustPavers',3.31)
 }
 // Tree rows separated from the clipped west verge by a long cultivated
 // strip. The furrows stop before the cross path at the north-west corner.
 const warp=(x,z)=>[x+.065*(z-346),z];
 const rows=(u,v,l,h,y,tint,m,tile)=>{
  poly([warp(u,l),warp(v,l),warp(v,h),warp(u,h)],y,tint,m,tile)
 };
 rows(5057.7,5101.24,345.9,482.66,-.031,'#ba9d7d','roughTrack',6.69);
 for(let i=0;i<9;i++){
  const u=5058.62+4.893*i,w=3.07+.37*Math.sin(i*4.45),v=u+w;
  for(const [l,h]of [[347.91+.48*Math.sin(i*2.3),425.21],[427.22,481.53+.57*Math.cos(i*4.1)]]){
   rows(u,v,l,h,-.019,i%3===0?'#9f8f6a':'#9b8a61','grainRows',8.88);
   rows(u-.19,u+.021,l,h,-.014,'#6c624a','roughTrack',3.91);
   const ridge=(a,b,H,K,tint)=>{
    const pt=(x,z,y)=>{const [X,Z]=warp(x,z);return [X,y,Z]};
    const p=[pt(a,l,H),pt(a,h,H),pt(b,h,K),pt(b,l,K)];
    quad(p,tint,'grainRows',p.flatMap(([x,,z])=>[x/6.7,-z/6.7]))
   };
   for(let j=0;j<3;j++){
    const x=u+j*w/3,top=.047+.012*Math.sin(i*3+j);
    ridge(x,x+w*.16,-.018,top,'#b0a077');ridge(x+w*.16,x+w*.333,top,-.018,'#9b8e6a')
   }
  }
 }
 for(const [j,[x,z,r]]of lakeWestBushes.entries()){
  topiary(x,z,r,1.67*r,j%3===0?'#c1c383':'#96b67b',j*2.512);
  oval(x,.008,z,r*1.26,r*1.18,'#fff','lowAO',10)
 }
 const shades=['#c6d998','#bbd498','#bdd49b','#bfd08e','#dae1a1','#abc790'];
 for(const [i,[x,z,h,r]]of lakeGroves.entries()){
  const distant=i>=41||i%3===1;
  livingTree(x,z,h,r,i*2.399,shades[(13*i+5)%shades.length],distant?'back':'park',-.031);
  if(distant)oval(x,.012,z,r*.91,r*.709,'#fff','lowAO',10)
 }
}
// White, single-arm lamps with a return curl, photographed on both
// approaches. Preserve the stagger instead of adding another centre row.
function branchLamp(x,z,u,v){
 const pos=(s,h)=>[x+u*s,h,z+v*s],metal='#dadbd5';
 beam(pos(0,.057),pos(0,8.76),.118,.061,metal,'fine',8);
 beam(pos(0,.035),pos(0,.542),.183,.141,'#adb2ae','fine',8);
 const shape=[[0,7.19],[-.29,7.32],[-.388,7.53],[-.355,7.71],[0,7.96],[1.533,8.565]];
 for(let i=1;i<shape.length;i++)beam(pos(...shape[i-1]),pos(...shape[i]),.035,.035,metal,'fine',6);
 beam(pos(1.464,8.532),pos(2.157,8.758),.131,.093,'#77848a','fine',8);
 beam(pos(1.519,8.477),pos(2.052,8.671),.101,.075,'#f7ede1','litDecor',8)
}
export function drawLakeFork(detail){
 if(detail)return;
 field();nose();mouth();landscape();furniture();
 // Only the outside of each arm has a row of full-sized trees. The
 // trunks and silhouettes are emitted together in the persistent layer.
 for(const [j,[x,z]] of lakeTreeWells.entries()){
  livingTree(x,z,6.6+.81*Math.sin(j*4.22),2.44+.27*Math.cos(j),j*2.88,'#cfdfa6','setback',.141,false,j<5?-.025:.538);
 }
 for(const p of lakeLamps)branchLamp(...p)
}
