// West end of 大华路: a fine-strand quay, not a continuation of the stone
// three-rail balustrade on the east. See research/civic/rainbowReview/README.md.
import {PI,TAU,slope} from './layout.js';
import {quad,beam,post,plane,box} from './gfx.js';
import {register} from './town.js';
import {pavementHeight} from './kerbs.js';
import {planar} from './streetLife.js';
import {commuter} from './middleQuay.js';
import {livingTree} from './foliage.js';
import {linkBox} from './centralLinksPlan.js';
import {riverCornerPaint,shopEntrance,cornerTower} from './rainbowReviewSurface.js';
import {initRainbowReviewSouth} from './rainbowReviewSouth.js';
import {bankZ,center,quaySegments,walkX as X,footN as N,rampTop,rTurn,northBeds,shopLamps,riverLamps,balls,twoWheel,northTower as R,board,postWest,kiosk,bins,cornerSign} from './rainbowReviewPlan.js';
const iron='#303633',rim='#d8d3c7',sides=[-1,1];
const base=p=>Math.max(.021,pavementHeight(p.x,p.z)),pose=p=>planar(p.x,p.z,-p.a,base(p));
function thinRail(o,close){
 const {x,z,a,len,id}=o,n=Math.max(1,Math.round(len/1.706)),L=len/2;
 const {L:line,B}=planar(x,z,-a);
 if(!close){
  // A thin run kept in the shell LOD; walking up to the bridge does not
  // cause the curb or the protection on the water side to materialise.
  B(0,.059,.002,len+.008,.397,.334,'#a69b87');
  B(0,.265,.004,len+.014,.054,.367,'#e1d5be');
  B(0,.119,-.248,len+.011,.209,.245,'#bbac96');
  B(0,.296,.008,len,.044,.189,'#c7b7a0');
  line(-L,1.341,0,L,1.341,0,.048,'#c9cbc3','fine',8);
  line(-L,1.288,.006,L,1.288,.006,.021,'#707b76');
  for(let j=0;j<8;j++){
   const y=.401+j*.107;
   line(-L,y,.012,L,y,.012,.0127,j%2?'#959a93':'#8a9693','fine',4);
  }
  for(let i=0;i<=n;i++){
   if(i===n&&id<2)continue;
   let u=-L+i*len/n;
   B(u,.796,.011,.045,1.026,.075,'#a2a49c');
   B(u,.337,.007,.129,.063,.164,'#777e77');
   if(i%2===0)B(u+.073,.792,.011,.023,1.039,.065,'#929b99')
  }
 }else{
  for(let i=0;i<n;i++){
   const u=-L+i*len/n;
   B(u,1.274,-.006,.093,.077,.095,'#babdb6');
   B(u+.068,.355,-.052,.019,.033,.024,'#504f4a');
   B(u,.27,-.178,.019,.053,.029,'#877b6b')
  }
 }
}
function lantern(p,close){
 const {x,z}=p,y=base(p);
 if(!close){
  for(let [h,H,r,c]of [[-.061,.125,.163,iron],[.058,.073,.134,iron],[.119,.416,.082,iron],[.516,2.716,.052,'#313834'],[3.193,.116,.13,iron],[3.309,.062,.169,'#4c5047']])post(x,z,y+h,H,r,c,'fine',9);
  const cone=(a,b,r,t,c,m='fine')=>beam([x,y+a,z],[x,y+b,z],r,t,c,m,9);
  cone(.487,.662,.092,.051,iron);cone(3.077,3.227,.049,.144,iron);
  cone(3.337,3.618,.127,.212,'#f2e7ca','litDecor');cone(3.618,3.732,.212,.199,'#f1dab3','litDecor');
  cone(3.731,3.778,.25,.217,iron);cone(3.777,3.94,.217,.082,'#424542');cone(3.938,4.06,.085,.018,iron);
  for(let j=0;j<6;j++){
   let a=j*TAU/6,c=Math.cos(a),s=Math.sin(a);
   beam([x+c*.125,y+3.303,z+s*.125],[x+c*.232,y+3.763,z+s*.232],.019,.016,'#454741','fine',4)
  }
 }else{
  for(let h of [.137,.442,.526,2.963,3.056,3.131,3.268])post(x,z,y+h,.039,h<.55?.102:h<3.131?.077:.112,'#686154','fine',9);
  post(x,z,y+3.749,.019,.225,'#87785a','fine',10)
 }
}
function bed(p,close){
 const {x,z,i}=p,{B}=pose(p),y=base(p);
 if(!close){
  // The double lip doubles as a seat and stands on the footway, in front
  // of, not on top of, the north-side line of parked cars.
  B(0,.094,0,3.272,.313,2.843,'#b6a17f');
  B(0,.254,0,3.33,.078,2.907,'#cfbfa7');
  B(0,.405,0,2.761,.327,2.83,'#ccb395');
  B(0,.59,0,2.846,.091,2.917,'#d8c7af');
  B(0,.64,0,2.299,.034,2.319,'#b9a77c','slate');
  livingTree(x,z,[10.48,11.34,11.171,10.52][i],3.363+i%2*.37,i*1.48,'#afb885','street',y+.575);
  post(x,z,y+.65,1.121,.185,'#ded8c7','fine',10);
 }else{
  for(let s of sides){
   B(s*1.394,.329,0,.017,.062,2.789,'#ad9175');
   for(let u of [-1.114,-.3,.681])B(u,.432,s*1.419,.014,.244,.009,'#98846b');
   B(0,.189,s*1.423,3.221,.017,.018,'#a48d72')
  }
  for(let i=0;i<17;i++)B(Math.sin(i*4.736)*.972,.665,Math.sin(i*2.993)*1.024,.132,.012,.042,i%3?'#bc9955':'#695436')
 }
}
function ball(p){
 const {x,z}=p,y=base(p);
 post(x,z,y-.026,.137,.195,'#a69c87','fine',10);
 post(x,z,y+.091,.042,.166,'#cfbaa0','fine',10);
 const rad=t=>.217*Math.cos(t);
 for(let j=-3;j<4;j++){
  const a=j*PI/8,b=a+PI/8;
  beam([x,y+.308+.217*Math.sin(a),z],[x,y+.308+.217*Math.sin(b),z],rad(a),rad(b),'#cbbba3','fine',10)
 }
}
function quarterKiosk(p,close){
 const q=pose(p),{B}=q;
 if(!close){
  B(0,1.292,0,2.948,2.689,1.951,'#dfddd3');
  B(0,2.676,0,3.27,.24,2.246,'#242e42');
  B(0,2.877,0,3.167,.282,2.183,'#e0dfd4');
  B(0,3.015,0,3.248,.069,2.283,'#22283a');
  B(0,.208,0,2.993,.119,2.014,'#283143')
 }
 for(let j=0;j<4;j++){
  const h=j%2?.98:1.48,w=j%2?2.968:1.962;
  const P=planar(p.x,p.z,PI*.5*(j-1)-p.a,base(p));
  if(!close){
   P.A('rvBay',2,0,1.487,h+.012,w-.322,1.093);
   P.B(0,.915,h+.023,w-.168,.12,.092,'#272f41');
   P.B(0,2.068,h+.039,w-.107,.076,.117,'#c6c5bb');
   if(j===0||j===3)P.A('rvTrim',1,0,2.294,h+.022,w-.291,.425);
  }else{
   for(let u of [-.5,0,.5])P.B((w-.297)*u,1.486,h+.031,.063,1.116,.082,'#e2e2db');
   for(let u of [-1,1])P.B(u*(w*.5-.055),1.26,h+.044,.085,2.634,.098,'#f0eee6')
  }
 }
}
function litter(p,close){
 const {B}=pose(p);
 if(!close){
  B(0,.053,0,1.353,.119,.59,'#343c3e');
  for(let j=-1;j<=1;j++){
   let x=.42*j;
   B(x,.484,0,.392,.817,.51,['#415a83','#934644','#515951'][j+1]);
   B(x,.698,-.26,.291,.178,.031,'#202425');
   B(x,.937,0,.422,.111,.579,'#757b79')
  }
 }else for(let j=-1;j<=1;j++)for(let s of sides)B(j*.42+s*.193,.469,-.274,.023,.823,.026,'#b7b8b2')
}
function noParking(p,close){
 const {x,z}=p,y=base(p);
 if(!close){
  post(x,z,y-.053,2.159,.038,'#463e37','fine',6);
  for(const [d,r,c]of [[0,.291,'#e2d9be'],[.011,.277,'#a03c38'],[.02,.236,'#2d456a']]){
   beam([x,y+2.143,z-d],[x,y+2.143,z-d-.023],r,r,c,'fine',20);
   for(let j=0;j<20;j++){
    const Q=(u,R)=>[x+R*Math.sin(u*PI/10),y+2.143+R*Math.cos(u*PI/10),z-d-.024];
    quad([Q(j,0),Q(j,r),Q(j+1,r)],c,'two')
   }
  }
  for(let s of sides)beam([x-.17,y+2.143-.167*s,z-.052],[x+.17,y+2.143+.167*s,z-.052],.023,.023,'#b8403f','fine',5)
 }
}
function noticeBoard(p,d){
 const q=planar(p.x,p.z,PI*.5,base(p));
 if(!d){
  for(let k=-1;k<=1;k++)q.B(1.887*k,1.053,0,.105,2.161,.138,'#337254');
  for(let s of sides){
   q.B(.932*s,1.387,0,1.822,1.067,.153,'#256342');
   q.A('rvTrim',2,.932*s,1.387,.081,1.721,.902)
  }
  q.B(0,2.113,0,4.111,.146,.178,'#2f684d');
  for(let j=-2;j<=2;j++)beam(q.P(j*.631,2.191,-.065),q.P(j*.631,2.191,.061),.177,.177,['#397457','#c64b3e','#e0b84e','#3b7180','#a85b52'][j+2],'fine',10)
 }else for(let s of sides)q.L(s*1.992,.073,0,s*1.821,1.798,0,.056,'#26674d')
}
function crossing(detail){
 if(!detail){
  // The northern landing formerly extended well into the moving lane.
  // Start the ramp only beyond its physical south kerb.
  const P=(s,n)=>{const x=X+s*2.909,z=n?N+.032:rTurn(x);return [x,rampTop(x,z)+.004,z]};
  quad([P(-1,1),P(1,1),P(1,0),P(-1,0)],'#c3beb4','plaza',[0,0,2.128,0,2.128,.373,0,.373]);
  for(let i=-5;i<=5;i++){
   let z=center(X)+.857*i;
   plane(X-.009*i,.0617,z,3.881,.385,'#e0ddd1','linePaint',0,.0104)
  }
  // Only the photographed mouth: the paving does not imply that the
  // rest of 大新南路 was surveyed or change the lane graph.
  const Pn=(x,z)=>[x,.053,z];
  quad([Pn(2700.33,812.548),Pn(2712.51,812.548),Pn(2712.63,797.465),Pn(2700.63,797.465)],'#c9b09b','rustPavers',[0,0,4,0,4,5,0,5]);
  for(let s of sides)plane(X+1.63*s,.064,805.674,.052,12.183,'#ece6d7','linePaint',0,-.01265);
  for(let j=0;j<14;j++)plane(X+(6.5-j)*.011,.0647,800.067+.866*j,3.31,.051,'#ede6d5','linePaint',0,-.01265);
  plane(2705.992,.065,812.411,10.068,.174,'#c29c47','linePaint',0,.01)
 }
}
function wingWall(s,close){
 const a=N+3.33,x=X+s*3.046;
 const H=z=>1.505+2.6*Math.sin(PI*(z-a)/(878.2-N-6.66));
 const wall=(u,v,h,d,r,c,m)=>{
  let l=x-d/2,b=x+d/2;
  const Y=z=>H(z)+r;
  const p=(t,z,o)=>[t,Y(z)+o,z];
  const len=v-u;
  quad([p(l,u,0),p(l,v,0),p(l,v,h),p(l,u,h)],c,m,[0,0,len/2.11,0,len/2.11,h/1.28,0,h/1.28]);
  quad([p(b,v,0),p(b,u,0),p(b,u,h),p(b,v,h)],c,m,[0,0,len/2.11,0,len/2.11,h/1.28,0,h/1.28]);
  quad([p(l,v,h),p(b,v,h),p(b,u,h),p(l,u,h)],c,'fine')
 };
 if(!close){
  // The lighter first pair of panels step up to the tall inset walls.
  // The supports on the stairs and the tubular rail are separate geometry.
  for(const [u,v,h]of [[a+.141,a+1.374,.968],[a+1.384,a+4.264,1.697]]){
   wall(u,v,.162,.42,.003,'#b5ab9c','fine');
   wall(u,v,h,.308,.146,'#f9ebdc','rvRubble');
   wall(u,v,.102,.412,h+.131,'#d5cec0','fine');
   wall(u,v,.041,.405,h+.227,'#f3ebd5','fine')
  }
  for(let [z,h]of [[a+.121,1.397],[a+1.374,2.023],[a+4.244,2.042]]){
   const y=H(z);
   box(x,y+h*.5-.012,z,.397,h+.108,.282,'#d4cbb9','wall',1.282);
   box(x,y+h+.054,z,.451,.117,.349,rim);
   box(x,y+h+.126,z,.417,.062,.323,'#9d978c')
  }
  // Edge stones follow the original nine treads; leave the full walking
  // width untouched. Face both sides so the view from the river is solid.
  for(let i=0;i<9;i++){
   let z=N+(i+.5)*3.33/9,h=.155+(i+1)*.15;
   box(x,h*.5+.133,z,.405,h+.283,.373,'#817b70','slate',1.08);
   box(x,h+.291,z,.433,.058,.38,'#c2bdaf','fine')
  }
  const S=(dy,z=N)=>[x,.155+(z-N)*1.35/3.33+dy,z];
  for(let h of [.376,.903])beam(S(h),S(h,a),.078,.078,'#d3cbb8','fine',6)
 }else{
  for(const z of [a+.115,a+1.376,a+4.25]){
   const h=H(z),r=z<a+.64?1.397:2.043;
   for(let t of sides)box(x+.202*t,h+r*.5,z,.026,r-.207,.122,'#f0e1cf');
   if(z>a+1&&z<a+2){
    post(x,z,h+r+.124,.115,.149,'#535550','fine',7);
    beam([x,h+r+.23,z],[x+s*.021,h+r+.558,z+.068],.087,.134,'#3e413f','fine',8)
   }
  }
  for(let j=0;j<3;j++)box(x-s*.165,H(a+4.385)+.273+j*.229,a+4.371,.223,.102,.047,j%2?'#eaebdd':'#b04333','fine')
 }
}
export function initRainbowReview(entry){
 initRainbowReviewSouth(entry,lantern);
 const put=(p,f)=>{const cell=entry(p.x,p.z);(cell.rainbowReview??=[]).push(f)};
 const solid=(p,w,d,h,object)=>{const b={...linkBox(p,w,d,h),object};register('buildings',b,p.x,p.z,b.w*.5+1.92,b.d*.5+1.92)};
 const disk=(p,r,object)=>register('trees',{x:p.x,z:p.z,r,object},p.x,p.z,r+1.68,r+1.68);
 for(let p of quaySegments){put(p,d=>thinRail(p,d));solid(p,p.len,.318,1.351,'cable rail')}
 const north={x:X,z:N};
 put(north,crossing);for(const s of sides)put(north,d=>wingWall(s,d));
 slope(X,N-.481,5.841,1.042,(x,z)=>z<rTurn(x)?0:rampTop(x,z));
 for(let p of northBeds){put(p,d=>bed(p,d));solid(p,3.33,2.907,.644,'tree seat')}
 for(let p of [...shopLamps,...riverLamps]){
  disk(p,.15,'quay lamp');put(p,d=>lantern(p,d))
 }
 for(let p of balls){disk(p,.216,'street ball');put(p,d=>{if(!d)ball(p)})}
 for(let p of twoWheel){
  solid(p,.633,1.597,1.252,'short stay');put(p,d=>{if(d)commuter(p.x,p.z,PI-p.a+(p.i%4-1.5)*.067,241+p.i)})
 }
 put(R,cornerTower);
 put({x:2682,z:800},shopEntrance);
 put(kiosk,d=>quarterKiosk(kiosk,d));
 solid(bins,1.373,.647,1.019,'litter');put(bins,d=>litter(bins,d));
 solid(board,.255,4.085,2.389,'notice');put(board,d=>noticeBoard(board,d));
 disk(cornerSign,.049,'no parking');put(cornerSign,d=>noParking(cornerSign,d));
 disk(postWest,.139,'street post');put(postWest,d=>{
  if(!d){const {x,z}=postWest;post(x,z,base(postWest),5.585,.102,'#b4b4ab','fine',8);
   box(x,3.091,z,.396,.673,.346,'#c9c5b9');
   pose(postWest).L(0,5.48,0,1.696,5.48,0,.063,'#9b9e96');
   for(const t of [.433,1.34])pose(postWest).B(t,5.615,0,.315,.127,.233,'#ccccba')
  }
 });
}
export function* drawRainbowReview(items,detail){
 riverCornerPaint();for(let draw of items){draw(detail);yield}
}
