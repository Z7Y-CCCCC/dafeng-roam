// The old east lane by the department store, two distinct corners, an
// overbuilding and the canal walk. References, years and limits live in
// research/civic/southAudit/branch/huanghaiReturnSurvey.cjs.
import {PI,TAU,seeded} from './layout.js';
import {T,canvas,material,mats,grain,quad,box,plane,face,beam,post,shade,poly} from './gfx.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {planar,parked,scooter} from './streetLife.js';
import {pavementHeight} from './kerbs.js';
import {register} from './town.js';
import {paintFronts} from './civicPlaces.js';
import {livingTree} from './foliage.js';
import {willow} from './outdoors.js';
import {departmentAprons} from './huanghaiDrive.js';
import {returnHeader as header} from './huanghaiReturnPlan.js';
const ink='#343a3c',alum='#a99e8a',pearl='#ded9cc',clay='#9a846f',bronze='#735b49',slate='#5c6160',white='#ffffff';
const front=(q)=>planar(q.x,q.t,PI),east=q=>planar(q.r,q.z,PI/2),west=q=>planar(q.l,q.z,-PI/2);
const tall='hrLong',metal='hrNickel',shops='hrLocal',night='litDecor';
export function surface(){
 if(mats.hrNickel)return;
 const r=seeded(72471);
 // Folded sheet metal. Reflect an abstract skyline, the shadow of old trees
 // and thin overhead lines. These are drawn, not samples from the photograph.
 nightPaint(material(metal,canvas(832,642,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  for(let [t,c]of [[0,'#a0afa9'],[.21,'#bba67c'],[.37,'#716355'],[.64,'#323332'],[.78,'#3e4446'],[1,'#656053']])sky.addColorStop(t,c);
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let n=-1;n<18;n++){
   const x=53*n,y=65+r()*142;
   g.fillStyle=['#6a6255','#655e57','#958373','#8c8b7e','#716358'][n%5+1]||'#656157';
   g.fillRect(x,y,53,h*.63-y);
   for(let k=0;k<3;k++)for(let j=0;j<7;j++){
    const top=y+9+j*29;
    if(top>h*.61)continue;
    g.fillStyle=r()>.38?'#282a2a':'#a29d87';g.fillRect(x+3+16.1*k,top,11,17);
    g.fillStyle='#cac4ac5a';g.fillRect(x+3+16.1*k,top,10,3)
   }
  }
  for(let j=0;j<8;j++){
   const x=r()*w,y=125+r()*234;
   g.fillStyle='#252b25cc';g.fillRect(x-2,y,7,h*.76-y);
   for(let k=0;k<51;k++){
    g.fillStyle=['#262a23cd','#303929ca','#38392acd','#454937ae'][k%4];g.beginPath();
    g.ellipse(x+(r()-.5)*89,y+(r()-.5)*117,8+r()*11,4+r()*12,r()*PI,0,TAU);g.fill()
   }
  }
  for(let j=0;j<17;j++){
   const x=r()*w,y=410+r()*83;
   g.fillStyle=['#978e79','#3b3632','#484743','#948675'][j%4];g.fillRect(x,y,54,11);
   g.fillStyle='#aa9f8231';g.fillRect(x+9,y-9,30,9)
  }
  for(let j=0;j<10;j++){
   const x=j*w/10;
   g.fillStyle=j%3===1?'#22272a4f':j%2?'#7f715841':'#2627262a';g.fillRect(x,0,w/10,h);
   g.fillStyle='#171d20d1';g.fillRect(x,0,2,h);g.fillStyle='#d4c2a54e';g.fillRect(x+2,0,1.7,h)
  }
  for(let j=1;j<6;j++){
   const y=j*h/6;g.fillStyle='#292f30cc';g.fillRect(0,y,w,1.94);
   g.strokeStyle='#121b1b7c';g.beginPath();g.moveTo(0,404+j*11);g.quadraticCurveTo(391,520+j,832,355+j*9);g.stroke()
  }
  grain(g,w,h,8,r)
 }),{shadow:false}),.089,true);
 nightPaint(atlas(tall,[2,2,536,237],[0,1,2,3],(g,w,h,i)=>{
  const C=g.createLinearGradient(0,0,0,h);
  for(const [t,c]of [[0,'#304043'],[.39,i===1?'#777669':'#74909b'],[.51,'#4d605f'],[.8,'#394343'],[1,'#283337']])C.addColorStop(t,c);
  g.fillStyle=C;g.fillRect(0,0,w,h);
  for(let j=0;j<8;j++){
   let x=j*67,W=19+r()*42;
   if(i===0||i===3||r()>.5){
    g.fillStyle=i===0?'#b7b2a59a':'#90918565';g.fillRect(x,49,W,h-49);
    for(let k=0;k<W;k+=6){g.fillStyle=k%4?'#33362f41':'#f0e3c33d';g.fillRect(x+k,48,2,h-51)}
   }
   g.fillStyle=i===0?'#293438':'#272f30';g.fillRect(x,0,5.75,h);g.fillStyle='#d2c9b168';g.fillRect(x+5,0,1.07,h)
  }
  for(let y of [0,46,h-11]){g.fillStyle='#283333';g.fillRect(0,y,w,8);g.fillStyle='#c7b7a2a2';g.fillRect(0,y+8,w,2.16)}
  if(i===2)for(let j=0;j<18;j++){
   const y=109+j*6;g.fillStyle=j%3?'#8c837043':'#171f2232';g.fillRect(0,y,w,2)
  }
  grain(g,w,h,6,r)
 }),.26,true);
 nightPaint(atlas(shops,[2,3,642,171],['沙县小吃','百盛文化用品城','美的 Midea','三联商行','SANYOU','阅读新空间 · 万芳'],(g,w,h,t,i)=>{
  g.fillStyle=['#8c2824','#8d2836','#4676a0','#742623','#d8ac32','#45433c'][i];g.fillRect(0,0,w,h);
  g.strokeStyle=i===2?'#163448':'#be9b638c';g.lineWidth=3;g.strokeRect(3,3,w-6,h-6);
  g.fillStyle=['#e3b44a','#ecdfce','#e2dac3','#d3a350','#8b3020','#d7ad45'][i];
  g.shadowColor='#17131599';g.shadowOffsetX=3;g.shadowOffsetY=4;g.shadowBlur=3;
  g.font='bold '+(i===0?'115px KaiTi,STKaiti,':i===4?'94px Arial,':'87px ')+F;
  g.fillText(t,w*.5,h*(i===0?.443:.54),w*(i===0?.535:.893));
  if(!i){g.fillStyle='#e3cead';g.font='bold 27px '+F;g.fillText('炖 罐     套 餐     牛 排     馄 饨     蒸 饺',w*.5,h*.842,w*.827)}
  grain(g,w,h,7,r)
 }),.54);
 material('hrLedger',canvas(256,128,(g,w,h)=>{
  g.fillStyle='#786452';g.fillRect(0,0,w,h);
  for(let k=0;k<32;k++){
   const x=k*8;
   g.fillStyle=k%3?'#a18869':'#927253';g.fillRect(x,0,5,h);
   g.fillStyle='#392b2494';g.fillRect(x+6,0,2,h)
  }
  grain(g,w,h,9,r)
 }),{shadow:false});
 // Brushwork at the two outer edges of the faded enamel bathhouse sign.
 // Use an alpha cutout, not an opaque second board over the civic lettering.
 material('hrBamboo',canvas(180,408,(g,w,h)=>{
  for(let i=0;i<3;i++){
   const x=24+i*37,u=10+i*35;
   g.lineWidth=6-i;g.strokeStyle=['#537f86','#58818b','#779396'][i];g.beginPath();
   g.moveTo(x,398);g.quadraticCurveTo(x+60-i*31,248,u,23+65*i);g.stroke();
   for(let j=0;j<5;j++){
    const y=78+58*j+21*i,S=x+20-11*i,Y=30+r()*43;
    g.strokeStyle='#386574';g.lineWidth=2.6;g.beginPath();g.moveTo(S-11,y+2);g.lineTo(S+7,y-1);g.stroke();
    for(let a of [-.79,.28,.91]){
     g.save();g.translate(S,y);g.rotate(a+(r()-.5)*.47);
     g.fillStyle=['#285c70','#517c87','#356679','#769496'][Math.floor(r()*4)];
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(20,-Y*.46,0,-Y);g.quadraticCurveTo(-4,-Y*.82,0,0);g.fill();g.restore()
    }
   }
  }
 }),{shadow:false,side:T.DoubleSide,alphaTest:.32})
}
function wallFace(q,c){
 const L=q.outline;
 for(let j=0;j<L.length;j++){
  const a=L[j],b=L[(j+1)%L.length],dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
  // Faces follow the clockwise outline as seen from the sky.
  const v=[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],q.h,b[1]],[a[0],q.h,a[1]]];
  const centre=[(a[0]+b[0])*.5-q.x,(a[1]+b[1])*.5-q.z];
  if(-dz*centre[0]+dx*centre[1]<0)v.reverse();
  quad(v,c,'xpRender',[0,0,w/6.3,0,w/6.3,q.h/6.3,0,q.h/6.3]);
  beam([a[0],q.h+.016,a[1]],[b[0],q.h+.016,b[1]],.098,.098,'#837b70','fine',5)
 }
 poly(L,q.h+.027,'#aba696','slate',4.855)
}
function arc(q,sign){
 const pt=(f,y,off=0)=>[q.cx+sign*(q.R+off)*Math.sin(f*PI/2),y,q.cz-(q.R+off)*Math.cos(f*PI/2)];
 const count=12;
 function band(bottom,top,from,to,color,m='solid',start=0,end=1){
  for(let j=0;j<count;j++){
   const a=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count;
   const row=[pt(a,bottom,from),pt(b,bottom,from),pt(b,top,to),pt(a,top,to)];
   const uv=[a,0,b,0,b,1,a,1];
   if(sign>0){row.reverse();uv.splice(0,8,a,1,b,1,b,0,a,0)}
   quad(row,color,m,uv)
  }
 }
 function slab(y,d,h,c){
  band(y,y+h,d,d,c);
  for(let j=0;j<count;j++){
   const a=j/count,b=(j+1)/count;
   for(let s of [0,h]){
    const v=[pt(a,y+s,-.05),pt(b,y+s,-.05),pt(b,y+s,d),pt(a,y+s,d)];
    if((s===0)===(sign<0))v.reverse();
    quad(v,c,'solid')
   }
  }
 }
 function rib(f,y,Y,d,D,r,c){beam(pt(f,y,d),pt(f,Y,D),r,r,c,'fine',5)}
 function rail(y,reach,r,c){
  for(let j=0;j<count;j++)beam(pt(j/count,y,reach),pt((j+1)/count,y,reach),r,r,c,'fine',5)
 }
 return {pt,band,slab,rib,rail}
}
function stationery(q,detail,{streetDoor,outsideFan,flank}){
 const P=front(q),W=west(q),E=east(q),S=planar(q.x,q.b);
 const a=arc(q,-1),C='#bbad9d',span=q.r-q.cx,unit=span/3,mid=q.x-(q.cx+q.r)/2;
 if(!detail){
  wallFace(q,'#beb7ac');
  // The curved corner has a flare of highly reflective dark metal above
  // the small red shop. The top ribbon is a clerestory, not another floor.
  a.band(.111,3.12,.091,.091,'#676257',metal);
  a.band(3.12,4.544,.332,.332,'#8c2824');
  a.band(4.544,12.914,.019,.717,'#a4937e',metal);
  a.band(12.906,14.248,.717,.706,'#bfb9af');
  a.slab(14.28,1.351,.28,'#716d65');
  a.band(14.556,16.923,.526,.11,'#9ea8a7','jnCurtain');
  a.slab(16.9,.28,.144,slate);
  for(let j=0;j<=12;j++){
   a.rib(j/12,4.552,12.922,.034,.732,.036,'#554b3e');
   a.rib(j/12,14.569,16.945,.539,.123,.048,ink)
  }
  for(let j=0;j<5;j++)a.rib(j/4,.052,3.182,.18,.18,.119,'#792c25');
  a.rail(3.092,.345,.044,'#d09a5c');a.rail(4.543,.349,.047,'#dfb77a');
  a.rail(15.988,.287,.038,ink);
  // Align each strip of lettering to its tangent. This avoids a rectangular
  // billboard bridging the corner, especially from the adjacent alley.
  for(let j=0;j<12;j++){
   const A=j/12,B=(j+1)/12,uv=val=>(.5+val*641)/1284;
   const v=[a.pt(A,3.154,.373),a.pt(B,3.154,.373),a.pt(B,4.516,.373),a.pt(A,4.516,.373)];
   quad(v,white,shops,[uv(A),2/3+.003,uv(B),2/3+.003,uv(B),.997,uv(A),.997])
  }
  for(const [p,l,u]of [[P,span,mid],[W,q.b-q.cz,(q.cz+q.b)/2-q.z]]){
   p.B(u,14.407,.631,l,.292,1.449,slate,'solid',true);
   p.B(u,14.237,.248,l,.071,.806,pearl,'solid',true)
  }
  for(const [p,n,l,u]of [[P,2,span*.548,(q.x-q.cx)-span*.274],[W,1,(q.b-q.cz)*.684,q.cz-q.z+(q.b-q.cz)*.342]]){
   p.B(u,15.704,.048,l,2.367,.305,ink,'solid',true);
   for(let j=0;j<n;j++){
    const x=u+l*((j+.5)/n-.5);p.A(tall,1,x,15.71,.206,l/n-.015,2.227)
   }
   p.B(u,16.939,.149,l+.147,.143,.411,slate,'solid',true)
  }
  W.A(tall,0,3.953,10.895,.07,8.779,3.122);W.A(tall,3,3.953,6.67,.07,8.779,2.513);
  W.B(3.95,3.887,.132,9.421,1.346,.356,bronze,'fine',true);
  flank(q,S,q.w,3,2.52,4.154);
  for(let j=0;j<3;j++)E.A(tall,1,2.02,6.64+j*3.011,.077,12.36,2.027);
  P.B(mid,8.39,.183,span,1.939,.421,'#892836','solid',true)
 }
 for(let j=0;j<3;j++){
  const u=q.x-q.cx-(j+.5)*unit;
  if(!detail){
   P.A(tall,j===1?2:0,u,11.154,.077,unit-.294,3.315);
   P.A(tall,j?1:3,u,5.974,.074,unit-.274,2.397);
   P.B(u,4.125,.063,unit-.22,1.928,.159,j===0?'#825333':j===1?'#aa7922':'#999488','solid');
   P.B(u-unit/2+.069,7.063,.142,.235,14.102,.317,'#a39b8d');
   for(let y of [3.202,7.362,9.371,13.105])P.B(u,y,.096,unit,.118,.291,'#ddd2b9','fine',true)
  }else{
   for(let k=0;k<2;k++)outsideFan(P,u+(k-.5)*1.11,9.798,.109);
   P.B(u,13.699,.182,unit-.414,.097,.018,'#928b80')
  }
  if(j===2)streetDoor(P,u,unit-.134,3.338,false,detail,j,3);
  else for(let k of [-1,1])streetDoor(P,u+k*unit*.247,unit*.492,3.208,false,detail,j,j?2:5);
  streetDoor(W,1.078+3.313*j,3.31,3.189,false,detail,j,j+2)
 }
 if(detail){
  for(let j=0;j<=8;j++){
   const f=j/8,d=.025+.692*f;a.rail(4.548+8.346*f,d,.018,'#625340')
  }
  for(let j=0;j<12;j++){
   const v=(j+.5)/12;
   a.rib(v,13.611,14.216,.733,1.14,.043,'#e6ded4')
  }
  P.L(mid+span*.5,14.263,.928,mid-span*.5,14.263,.928,.025,'#a89d88');
  for(let k=0;k<3;k++)S.L(-11.55+10.165*k,13.89,.122,-11.55+10.165*k,.16,.122,.052,'#878878')
 }
}
function roundWindow(x,z){
 // The east parapet has a circular opening with a horizontal grille. Build
 // the masonry around the aperture, so sky can show through from the river.
 const p=planar(x,z,PI/2),U=3.204,H=26.572,R=1.054,D=.207;
 const c='#d1c8b5';
 p.B(0,(H-R+20.445)/2,0,10.483,H-R-20.445,2*D,c,'solid',true);
 p.B(0,(H+R+28.313)/2,0,10.483,28.313-H-R,2*D,c,'solid',true);
 for(let s of [-1,1]){
  const k=U+s*R,l=5.2415*s;
  p.B((l+k)*.5,H,0,Math.abs(l-k),2*R,2*D,c,'solid',true)
 }
 const point=(j,off,outer=false)=>{
  const a=j*PI/12,cs=Math.cos(a),sn=Math.sin(a),r=outer?R/Math.max(Math.abs(cs),Math.abs(sn)):R;
  return p.P(U+cs*r,H+sn*r,off)
 };
 for(let j=0;j<24;j++){
  for(let d of [D,-D]){
   const f=[point(j,d),point(j,d,true),point(j+1,d,true),point(j+1,d)];
   if(d<0)f.reverse();
   quad(f,c,'two')
  }
  quad([point(j,D),point(j+1,D),point(j+1,-D),point(j,-D)],'#8b7765','two');
  beam(point(j,D),point(j+1,D),.053,.053,'#ae9c85','fine',5)
 }
 for(let i=-2;i<=2;i++){
  const y=.337*i,r=Math.sqrt(R*R-y*y);
  p.L(U-r,H+y,.017,U+r,H+y,.017,.051,'#666c66')
 }
}
function reading(q,detail,{streetDoor,outsideFan,flank}){
 const F=front(q),E=east(q),W=west(q),S=planar(q.x,q.b),a=arc(q,1);
 const {B,A,L}=F,unit=(q.cx-4.316-q.l)/4,off=q.x-q.l,part=q.cx-q.l;
 const u=x=>q.x-x,core=u(q.cx-2.156);
 const top='#aaa090',railing='#756e62';
 if(!detail){
  wallFace(q,'#c8bda9');
  // Lower brown tea-room cladding, silver/grey vertical sheet and ochre sign.
  B(off-part/2,10.441,.129,part,4.537,.474,'#987957','solid');
  for(let j=0;j<5;j++)A(tall,j%2?1:0,u(q.l+(j+.5)*7.298),9.941,.374,6.207,2.693);
  B(u(2778.83),6.458,.137,17.956,3.585,.355,'#b3bab5','solid');
  B(u(2758.976),6.511,.206,21.886,3.633,.456,'#d8ab33','solid');
  B(u(2759.09),3.903,.263,22.027,1.575,.58,'#aaa7a1','solid',true);
  B(u(2778.97),3.904,.253,17.687,1.547,.578,'#575751','solid',true);
  const eave=part-4.316,U=off-eave*.5;
  B(U,12.712,.743,eave+.104,.287,1.702,bronze,'solid',true);
  B(U,12.862,.733,eave+.176,.062,1.809,alum,'solid',true);
  A(shops,4,u(2751.092),7.858,.823,4.36,.76);
  for(let j=0;j<4;j++){
   const x=off-(j+.5)*unit;
   for(let k=0;k<3;k++){
    const H=14.092+3.582*k;
    A(tall,(j+k)%3===1?3:1,x,H,.086,unit-.366,2.119);
    B(x,H-1.176,.491,unit,.279,1.196,top,'solid',true);
    for(let h of [.194,.929])B(x,H-1.023+h,1.073,unit,.046,.061,railing,'fine')
   }
   B(x-unit*.5,18.911,.158,.493,11.734,.393,'#a18b73');
   B(x,23.473,.074,unit-.47,2.307,.097,'#dad3bf')
  }
  B(off-.107,18.902,.163,.293,11.723,.427,'#a8937c');
  // Continuous east bend: the different parapet depths cast real shadows.
  for(let k=0;k<5;k++){
   const H=7.013+k*3.559;
   a.band(H-1.124,H+1.096,.031,.031,'#c2c8c3','jnCurtain');
   a.slab(H-1.403,.977,.265,'#b5a893');a.rail(H-.298,.937,.043,railing);
   for(let j=0;j<=12;j+=2)a.rib(j/12,H-1.19,H-.274,.939,.939,.03,railing)
  }
  a.slab(24.768,.269,.137,top);
  B(core,17.407,.554,4.362,18.781,1.319,'#99896f','solid',true);
  for(let j=1;j<6;j++){
   const Y=6.596+3.417*j;
   A(tall,2,core,Y,1.225,3.911,2.761);
   B(core,Y-1.386,1.259,4.353,.227,.227,clay,'fine',true)
  }
  B(core,26.437,1.237,4.346,1.651,.222,'#987d65','solid',true);
  B(core,27.28,.366,4.664,.171,2.115,alum,'solid',true);
  roundWindow(q.cx-.119,q.t+4.241);
  for(let s of [-1,1]){
   const x=core+s*1.35;
   L(x,27.314,.109,x,30.63,.109,.069,slate);
   B(x,29.467,.087,.246,1.085,.33,'#a5a399');
   L(x,27.708,.073,core,29.092,.073,.026,'#6c6b65')
  }
  const ED=q.b-q.cz,ev=(q.d*.5-ED*.5)*-1;
  E.B(ev,13.226,.087,ED,23.068,.197,'#d4c9b1');
  E.B(ev,12.362,.221,3.11,24.718,.369,'#c3a67d');
  for(let j=0;j<6;j++){
   const Y=3.279+3.548*j;
   for(let s of [-1,1])E.A(tall,j%3,ev+s*3.479,Y,.216,3.281,2.177);
   E.A('xpWindow',j%8,ev,Y,.41,1.157,1.562);
   for(let s of [-1,1])E.B(ev+s*3.725,Y-1.202,.371,4.122,.176,.946,alum,'solid',true)
  }
  // The low storey faces the side lane rather than continuing the avenue's signs.
  // The corner itself is light render between windows and a deep grey porch.
  for(let j=0;j<3;j++){
   const f=.118+.302*j,t=f*PI/2;
   const p=planar(q.cx+q.R*Math.sin(t),q.cz-q.R*Math.cos(t),PI-t);
   p.B(0,1.515,-.063,3.047,3.024,.31,'#827360','solid',true);
   if(j===1){
    p.A('xpRetail',7,0,1.519,.106,2.786,2.824);
    for(let s of [-1,1]){
     p.B(s*1.41,1.516,.138,.177,3.025,.298,'#7b6958','solid');
     p.B(s*.065,1.304,.19,.032,.413,.079,'#b5a58d')
    }
    p.B(0,.129,.446,3.058,.211,1.012,'#988674','solid')
   }else{
    p.A(tall,0,0,1.755,.11,2.522,1.982);
    p.B(0,.757,.177,2.751,.104,.341,alum,'fine',true)
   }
   p.A('xpWindow',j+1,0,4.277,.135,2.218,1.824);
   for(let s of [-1,1])p.B(s*1.522,2.724,.097,.221,5.51,.213,'#b89672','solid')
  }
  a.slab(3.06,1.308,.148,'#7c735e');a.rail(3.268,1.282,.085,ink);
  a.rail(3.373,1.311,.028,'#b3b3a5');
  for(let j=0;j<=6;j++)a.rib(j/6,3.265,3.893,1.282,.101,.029,slate);
  for(let j=0;j<3;j++){
   const u=ev+(j-1)*3.778;
   E.B(u,.849,.24,3.755,1.69,.487,'#d0c3ad','solid');
   E.F(u,1.119,.497,1.431,.88,'#ced6cc','jnCurtain');
   E.B(u,.616,.53,1.637,.115,.286,'#a39985','fine',true)
  }
  E.L(ev-5.586,21.997,.368,ev-5.586,.174,.368,.069,'#968a77');
  flank(q,W,q.d,5,6.725,3.582);flank(q,S,q.w,6,3.161,3.582);
  box(q.x+3,q.h+1.018,q.z+2.62,11.698,1.97,4.79,'#a2998c','xpRender',5.721)
 }
 for(let k=0;k<10;k++){
  const w=part/10,x=off-(k+.5)*w;
  streetDoor(F,x,w,3.117,k===8,detail,k,k>=6?5:k%2?6:0)
 }
 if(!detail)return;
 outsideFan(E,-1.155,4.887,.213);
 outsideFan(E,-7.851,11.846,.213);
 for(let j of [1,3,5]){
  const [x,y,z]=a.pt(j/6,3.029,.778);
  box(x,y,z,.262,.061,.255,'#f8e7b8',night)
 }
 for(let j=0;j<4;j++){
  const x=off-(j+.5)*unit;
  for(let k=0;k<3;k++){
   const y=13.059+3.582*k;
   for(let n=0;n<8;n++)B(x+(n-3.5)*unit/8,y+.492,1.076,.036,.904,.034,railing);
   for(let n=1;n<=3;n++)B(x,y+.185*n+.157,1.078,unit,.025,.025,railing)
  }
  for(let n=0;n<6;n++)for(let k=0;k<3;k++)B(x+(n-2.5)*1.2,22.848+k*.551,.136,.126,.124,.02,'#998d7e')
 }
 for(let k=0;k<5;k++){
  const H=7.013+k*3.559;
  for(let y of [.274,.47,.662])a.rail(H-1.167+y,.931,.017,railing);
  for(let j=0;j<12;j++)a.rib(j/12,H-1.136,H+1.103,.068,.068,.038,ink)
 }
 for(let j=0;j<58;j++)B(u(2770.033+j*.305),6.462,.335,.031,3.592,.037,'#6f7777');
 for(let j=0;j<14;j++)B(off-(j+.45)*(part-4.316)/14,12.495,1.504,.187,.093,.122,'#e1d1af',night,true);
 for(let k=0;k<4;k++)outsideFan(S,-17.7+k*9.271,5.135+3.54*(k%2));
 for(let k of [-8,7.941])W.L(k,23.72,.159,k,.179,.159,.07,'#959284')
}
function passage(detail,kit){
 const q=header,{B,A}=front(q),{x,t,w}=q;
 // The canopy has no bottom-storey box. The lane continues past the two
 // shop backs underneath it and into the cross alley. Neither shop claims
 // the full width of the raised sign armature as a ground footprint.
 if(!detail){
  paintFronts(q);
  B(0,7.219,-.965,w-.05,6.939,1.943,'#a9a398','solid',true);
  B(0,3.765,-.853,w+.15,.273,2.334,'#573932','solid',true);
  B(0,4.724,.083,w-.08,1.904,.24,'#d5d4c9','solid',true);
  for(let s of [-1,1])front(q).F(s*3.492,9.497,.433,s*.372,2.014,white,'hrBamboo');
  A(shops,1,0,6.949,.387,w-.029,2.299);
  A(shops,2,0,4.835,.335,w*.792,1.467);A(shops,3,0,3.709,.419,w-.03,.479);
  B(0,10.732,.032,w+.126,.124,.708,'#777367','fine',true);
  for(let a of [-1,1]){
   B(a*(w*.5-.105),1.843,-.767,.174,3.673,1.898,pearl,'solid',true);
   B(a*(w*.5-.101),5.459,.293,.081,10.659,.125,'#775f4a','fine',true)
  }
  // The east flight needs a real stairwell: the former single slab and
  // conduit cut straight through the handrails above the tenth riser.
  const ledge=2745.882;
  box((q.l+ledge)*.5,3.647,939.889,ledge-q.l,.241,16.693,'#a99d85','solid');
  for(let [z,Z]of [[931.542,932.166],[940.358,948.236]]){
   box((q.r+ledge)*.5,3.647,(z+Z)*.5,q.r-ledge,.241,Z-z,'#a99d85','solid')
  }
  box((q.r+ledge)*.5,6.251,936.26,q.r-ledge,.172,8.208,'#a87e60','solid');
  box(ledge-.025,4.975,936.26,.111,2.478,8.208,'#bdac94','solid');
  box((q.r+ledge)*.5,5.019,940.357,q.r-ledge,2.518,.165,'#b6a38f','solid');
  for(let z of [932.04,936.1,940.38,944.31,948.174]){
   const r=z>932.1&&z<940.5?ledge:q.r;
   box((q.l+r)*.5,3.448,z,r-q.l,.226,.218,'#867362');
   box(x-.49,3.316,z,1.224,.061,.186,'#edd8ab',night)
  }
  for(let j=0;j<4;j++){
   const p=planar(2740.38,934.162+j*3.967,PI/2);
   kit.streetDoor(p,0,3.85,2.982,j===3,false,j,(j+3)%8);
   p.B(0,3.152,.156,3.886,.326,.311,j%2?'#863331':'#604633','fine',true)
  }
  for(let z of [942.667,946.706])kit.streetDoor(planar(2748.04,z,-PI/2),0,3.934,3.11,z>945,false,4,6);
  return
 }
 for(let j=0;j<4;j++)kit.streetDoor(planar(2740.38,934.162+j*3.967,PI/2),0,3.85,2.982,j===3,true,j,(j+3)%8);
 for(let z of [942.667,946.706])kit.streetDoor(planar(2748.04,z,-PI/2),0,3.934,3.11,z>945,true,4,6);
 for(let z of [933.75,937.885,942.128,946.45]){
  const r=z<940?2745.82:x+3.495,l=x-3.495;
  box((l+r)*.5,3.492,z,r-l,.051,.055,'#5d574b');
  for(let X of [l+.695,r-.71])post(X,z,3.309,.28,.041,'#9c9588','fine',5)
 }
}
function steps(q,detail){
 const count=20,L=6.189;
 if(!detail){
  for(let j=0;j<count;j++){
   const top=(j+1)*.175,z=q.t+(j+.5)*L/count;
   box(q.x,top*.5,z,q.w,top,L/count+.004,'#948a79');
   box(q.x,top-.01,z-L/(2*count),q.w+.026,.042,.058,'#cfc1a5')
  }
  box(q.x,1.754,q.t+(q.d+L)/2,q.w,3.508,q.d-L,'#8e7965');
  box(q.x,4.711,q.b-.357,q.w,2.4,.716,'#806e61');
  return
 }
 for(let s of [-1,1]){
  const x=q.x+s*(q.w*.5-.081);
  for(let j=0;j<=10;j++)post(x,q.t+j*.1*L,.175+3.5*j*.1,.814,.027,'#787d78','fine',6);
  beam([x,.983,q.t],[x,4.483,q.t+L],.041,.041,'#c0baaa','fine',7)
 }
}
function rear(q,d,kit){
 const t=q.type,P=front(q),S=planar(q.x,q.b),W=west(q),E=east(q),n=Math.floor(q.w/4.23);
 if(!d){
  box(q.x,q.h*.5,q.z,q.w,q.h,q.d,t==='rearWest'?'#aa907a':'#bfb6a2','xpRender',5.17);
  box(q.x,q.h-.079,q.z,q.w+.318,.243,q.d+.337,'#897f71');
  kit.flank(q,P,q.w,t==='rearWest'?3:2,4.632,3.084);
  kit.flank(q,S,q.w,t==='rearWest'?3:2,4.711,3.096);
  if(t==='rearWest'||t==='rearStone')kit.flank(q,W,q.d,t==='rearWest'?3:2,4.671,3.129);
  if(t==='rearWest'||t==='rearBlue')kit.flank(q,E,q.d,t==='rearWest'?3:2,4.671,3.129);
  if(t==='rearBlue')box(q.x,q.h+.036,q.z,q.w*.737,.239,q.d*.919,'#6886a5');
  if(t==='rearRound'){
   for(let k=0;k<8;k++){
    const ang=(k-3.5)*.284,x=q.x+4.27*Math.sin(ang),z=q.t+2.84-4.27*Math.cos(ang),p=planar(x,z,PI-ang);
    p.B(0,5.294,-.606,1.255,10.276,1.294,'#ad9d82','solid',true);
    for(let H of [4.651,7.694])p.A('xpWindow',4,0,H,.08,1.097,1.76)
   }
  }
  for(let Z of [q.b-.567,q.t+.567])box(q.x,q.h+.293,Z,q.w-.875,.589,.187,'#9e9280')
 }
 if(t==='rearBlue'){
  const w=q.d/4;
  for(let j=0;j<4;j++){
   const u=w*(j-1.5);
   kit.streetDoor(E,u,w,2.967,j===2,d,j,j===1?0:6);
   if(!d){
    E.B(u,3.219,.232,w-.052,.392,.469,j%2?'#7f685b':'#a69d8f','solid',true);
    E.B(u,6.236,.178,w,.144,.587,'#a78f7d','fine',true);
    E.B(u,8.627,.912,w+.035,.119,1.984,'#618092','solid',true)
   }else{
    if(j!==1)kit.outsideFan(E,u+w*.307,4.225);
    E.L(u+w*.411,8.495,.36,u+w*.411,3.113,.36,.037,alum);
    E.L(u+w*.411,8.468,1.826,u+w*.411,7.416,.159,.035,slate)
   }
  }
 }
 for(let j=0;j<n;j++)kit.streetDoor(P,(j+.5-n*.5)*q.w/n,q.w/n,2.888,j%3===0,d,j,(j+2)%8);
 if(d)for(let j=0;j<3;j++)kit.outsideFan(S,(j-1)*q.w/3,3.697+j%2*3.119)
}
export function returnShell(q,d,kit){
 surface();
 if(q.type==='baisheng')stationery(q,d,kit);
 else if(q.type==='sanyou')reading(q,d,kit);
 else if(q.type==='stair')steps(q,d);
 else rear(q,d,kit)
}
const solid=(x,z,r)=>register('trees',{x,z,r,streetFixture:'hhReturn'},x,z,1.464+r,1.464+r);
function pilot(x,z,H){
 const P=planar(x,z),{L,B}=P;
 post(x,z,H,12.04,.086,'#aaa9a4','solid',7);
 post(x,z,H,.703,.166,'#73746b','fine',7);
 for(let y of [.821,1.18,1.543])post(x,z,H+y,.129,.093,'#b44834','fine',7);
 B(0,11.92+H,0,2.074,.11,.132,'#858883');
 for(let j of [-.834,0,.834]){
  L(j,11.924+H,0,j,12.202+H,.086,.034,ink);
  B(j,12.314+H,.067,.511,.31,.238,slate,'fine',true);B(j,12.299+H,-.06,.447,.249,.023,'#f7e8bb',night)
 }
}
function marketKiosk(d){
 const M=planar(2696.67,925.36,PI/2),{B,F,L,A}=M;
 if(!d){
  B(0,1.059,0,4.117,2.118,1.644,'#5d605e','solid',true);
  A('xpRetail',4,0,1.267,.829,3.92,1.291);
  B(0,.74,.958,4.178,.118,.611,'#946d59','solid',true);
  B(0,2.212,.371,4.371,.214,2.684,'#9d5140','fine',true);
  B(2.343,1.149,.094,.366,2.256,1.314,'#343f43','solid',true);
  F(2.541,1.3,.104,.952,1.259,'#86a2a1','jnCurtain',PI/2);
  for(let i=0;i<5;i++){
   const u=(i-2)*.77;
   B(u,.263,1.219,.711,.407,.529,i%3?'#bd8448':'#d9c7a1');
   B(u,.497,1.224,.652,.084,.468,i%2?'#a93a26':'#91834f')
  }
  return
 }
 for(let i=0;i<25;i++)B((i-12)*.172,2.162,1.723,.172,.229,.056,i%2?'#ccac85':'#9e5340');
 for(let i=0;i<11;i++)for(let j=0;j<3;j++)B((i-5)*.342,1.047+j*.273,.884,.271,.219,.112,['#b15f46','#aa9550','#a38a6d','#a67754','#787763'][(i+3*j)%5]);
 for(let s of [-1,1])L(s*2.052,.021,1.357,s*2.052,2.162,1.357,.032,'#715948')
}
const poles=[[2706.61,930.093,9.77],[2706.503,948.304,9.597],[2706.143,975.326,9.322]];
function wires(d){
 const nodes=poles;
 if(!d)for(let [x,z,h]of nodes){
  beam([x,.07,z],[x,h,z],.157,.096,'#83837c','solid',7);
  for(let k of [0,1]){
   const y=h-.253-k*1.133;box(x,y,z,1.645,.126,.094,slate);
   for(let i of [-1,0,1])post(x+.61*i,z,y+.057,.188,.057,'#574339','fine',6)
  }
 }
 for(let j=1;j<nodes.length;j++){
  let [x,z,h]=nodes[j-1],[X,Z,H]=nodes[j];
  for(let i of d?[3,4]:[0,1,2]){
   const T=t=>[x+(X-x)*t+((i%3)-1)*.609,h+(H-h)*t-.057-(i>2?1.132:0)-4*t*(1-t)*(.442+i*.089),z+(Z-z)*t];
   for(let s=0;s<9;s++)beam(T(s/9),T((s+1)/9),.014,.014,'#343332','fine',3)
  }
 }
}
function canopy(d){
 const X=2807.022;
 if(!d){
  for(let j=0;j<=6;j++){
   const z=930.888+3.279*j;post(X+1.455,z,.044,2.501,.055,'#687270','fine',6);
   beam([X+1.46,2.227,z],[X-.985,2.624,z],.043,.043,slate,'fine',5)
  }
  // One sloped skin over the frames (the former horizontal halves looked
  // disconnected along their ridge and hid the top of the ironwork).
  const v=[[X-1.804,2.768,950.646],[X+1.81,2.579,950.646],[X+1.81,2.579,930.8],[X-1.804,2.768,930.8]];
  quad(v,'#386da1','solid');quad(v.map(([x,y,z])=>[x,y-.089,z]).reverse(),'#435e71','solid');
  for(let j=0;j<4;j++){
   const a=v[j],b=v[(j+1)%4],low=([x,y,z])=>[x,y-.092,z];
   quad([low(a),low(b),b,a],'#476d8f','two')
  }
  for(let i of [-1.792,1.785])beam([X+i,2.584-i*.051,930.89],[X+i,2.584-i*.051,950.583],.054,.054,slate,'fine',5);
  for(let j=0;j<12;j++){
   const z=931.883+1.367*j;
   if(j===4||j===7||j===10)continue;
   scooter(X-.118,z,-PI/2+(j%3-1)*.157,j,.052)
  }
  return
 }
 for(let j=0;j<55;j++)beam([X-1.804,2.771,930.82+.366*j],[X+1.81,2.582,930.82+.366*j],.018,.018,'#4979a1','fine',4)
}
const bankX=z=>2817.8-(z-851)*3.2/317.4-6.099;
const railingStart=921.827,railingEnd=976.055;
function westBank(d){
 // This small unnamed tributary has no automatic quay. The rail meets the
 // end of the bridge without extending onto the bridge deck or into traffic.
 if(d)return;
 const n=17,h=(railingEnd-railingStart)/n;
 for(let k=0;k<=n;k++){
  const z=railingStart+k*h,x=bankX(z),X=bankX(z+h),H=.996;
  post(x,z,.042,H,.053,'#333d3a','fine',7);post(x,z,1.033,.079,.081,'#535f5a','fine',7);
  if(k===n)break;
  const mid=(x+X)*.5,depth=h+.002;
  plane(mid-.4,.028,z+h*.5,.941,depth,'#ada99a','walk',3.15);
  box(mid,.092,z+h*.5,.151,.148,depth,'#959589');
  face(mid,.56,z+h*.5,depth,.772,'#4d5655','quayRail',-PI/2+.01008);
  for(let y of [.196,.975])beam([x,y,z],[X,y,z+h],.034,.034,'#434b48','solid',5)
 }
}
function apronSurface(){
 // E61 is not axis aligned. Stop at the real lip of the cross street,
 // cover the flush tactile tile, then tie into the alley at-grade.
 const k=4.166/239.71,edge=x=>904+(x-2640.9)*k+9.5*Math.hypot(1,k)-.06;
 for(const lane of departmentAprons){
  const pair=(a,i)=>{
   const p=s=>{const x=a[1]+s*a[2];return [x,.049,i===0?edge(x):a[0]]};
   return [p(-1),p(1)]
  };
  const rows=lane.map(pair),end=lane[2];
  rows.push([[end[1]-end[2],.0372,921.12],[end[1]+end[2],.0372,921.12]]);
  for(let j=1;j<rows.length;j++){
   const [l,r]=rows[j-1],[a,b]=rows[j],points=[a,b,r,l];
   quad(points,'#b3ada3','street',points.flatMap(([x,y,z])=>[(x-end[1])/5.687,(921.12-z)/5.687]),[0,1,0])
  }
 }
}
function ground(d){
 if(!d){
  apronSurface();
  plane(2752.83,.027,925.251,114.39,10.758,'#c6bbac','plaza',5.723);
  plane(2752.83,.018,950.26,114.39,49.477,'#c7b8a8','walk',5.436);
  plane(2701.93,.038,948.386,7.22,55.428,'#aca8a1','street',6.613);
  plane(2752.89,.039,951.589,109.251,4.866,'#b8b2aa','street',5.897);
  plane(2743.376,.042,950.236,5.669,48.958,'#a6a195','street',5.194);
  plane(2800.665,.037,948.395,7.929,55.41,'#b6afa6','street',5.687);
  plane(2807.55,.032,947.832,5.451,54.071,'#ccbfae','plaza',4.778);
  for(let i=0;i<7;i++){
   const x=2699.175+i*.911;
   plane(x,.057,920.349,.463,2.189,'#e9dec5','linePaint')
  }
  for(let s of [-1,1]){
   plane(2701.93+s*3.52,.054,947.162,.093,53.322,'#d8c390','linePaint');
   plane(2800.665+s*3.541,.054,949.671,.089,47.892,'#e7ddbf','linePaint')
  }
  for(let [l,r]of [[2717.67,2739.29],[2749.15,2793.055]]){
   const n=Math.round((r-l)/1.036);
   for(let j=0;j<=n;j++){
    let x=l+(r-l)*j/n;
    plane(x,.059,925.736,.06,2.49,'#dfdcc8','linePaint')
   }
   for(let k of [-1,1])plane((l+r)*.5,.058,925.736+k*1.209,r-l,.079,'#e9e1ca','linePaint')
  }
  for(let z of [923.08,928.3,948.69,954.245])plane(2752.11,.049,z,85.839,.128,'#82786c','slate',2.36);
  for(let j=0;j<8;j++)plane(2806.774,.053,954.36+j*2.564,4.826,.092,'#dddace','linePaint');
  return
 }
 for(let [x,z]of [[2704.798,923.836],[2704.43,943.46],[2699.186,957.04],[2797.948,925.16],[2803.31,946.621],[2741.2,942.51],[2780.59,952.865]]){
  plane(x,.064,z,.416,.73,'#655e53');
  for(let j=0;j<7;j++)plane(x,.068,z+(j-3)*.094,.36,.043,'#343434')
 }
}
export function initReturn(put,kit){
 const add=(x,z,fn)=>put(x,z,d=>{surface();fn(d)});
 add(header.x,header.z,d=>passage(d,kit));
 add(2753.1,940.12,ground);add(2696.67,925.36,marketKiosk);add(2706.61,950.096,wires);add(2807.012,940.74,canopy);
 add(2810.632,948.941,westBank);
 for(let i=0;i<=17;i++){
  const z=railingStart+(railingEnd-railingStart)*i/17;solid(bankX(z),z,.087)
 }
 for(let [z,h,r]of [[953.011,8.604,2.678],[959.721,7.349,2.381],[972.516,8.294,2.754]]){
  const x=bankX(z)-.856;solid(x,z,.219);
  add(x,z,d=>{
   if(d)return;
   box(x,.067,z,1.269,.083,1.324,'#9b907a');
   plane(x,.113,z,1.095,1.148,'#818359','grass',2.304);
   willow({circle(){}},x,z,h,r)
  })
 }
 for(let z=923.33;z<927.758;z+=.521)solid(2696.985,z,1.021);
 for(let [x,z]of poles)solid(x,z,.168);
 for(let n=0;n<7;n++)solid(2808.477,930.888+n*3.279,.074);
 for(let j=0;j<12;j++){
  if(j===4||j===7||j===10)continue;
  for(let u of [-.582,.022,.588])solid(2806.904+u,931.883+1.367*j,.354)
 }
 for(let [i,x]of [2719.69,2727.495,2735.93,2751.451,2762.173,2774.498,2785.517,2794.859,2806.172].entries()){
  const z=920.368+(x-2719.69)*.01737,H=Math.max(.047,pavementHeight(x,z));
  solid(x,z,.169);
  add(x,z,d=>{
   if(d)return;
   box(x,H+.019,z,1.699,.058,1.719,'#a39780','solid');
   plane(x,H+.058,z,1.51,1.526,'#817e4d','grass',2.216);
   livingTree(x,z,i===8?6.281:5.713+.722*Math.sin(i),i===8?1.97:1.965+.204*Math.sin(i),x*.892,'#afc483','street',H,true,0)
  })
 }
 for(let x of [2738.242,2804.966]){
  const z=920.249+(x-2719.69)*.01737;solid(x,z,.176);add(x,z,d=>{if(!d)pilot(x,z,pavementHeight(x,z))})
 }
 for(let [x,z,angle,c]of [[2709.552,924.788,-.293,1],[2712.487,924.891,.043,7],[2715.316,924.829,.248,3],[2806.804,955.66,-PI/2,4],[2806.804,963.267,PI/2,7],[2806.804,968.422,PI/2,2]]){
  for(let a of [-1.529,-.52,.52,1.529])solid(x+Math.sin(angle)*a,z+Math.cos(angle)*a,.857);
  add(x,z,d=>{if(!d)parked(x,z,angle,c,{street:.041},false)})
 }
 for(let [j,x]of [2717.975,2719.195,2732.931,2734.115,2750.447,2764.194,2765.257,2783.422,2791.794].entries()){
  const z=925.688+.156*Math.sin(x),a=PI+(j%3-1)*.23;
  for(let k of [-.487,.045,.53])solid(x,z+k,.364);
  add(x,z,d=>{if(!d)scooter(x,z,a,j%5,.044)})
 }
 for(let [i,x]of [2805.81,2806.494,2807.178,2807.861].entries()){
  const z=925.33;solid(x,z,.354);
  add(x,z,d=>{
   if(d)return;
   const c=['#48514c','#3e4753','#4c685c','#9b5044'][i];
   box(x,.531,z,.597,.988,.76,c);box(x,1.066,z,.671,.12,.797,shade(c,1.23));
   box(x,.782,z-.383,.295,.227,.02,'#ded8be')
  })
 }
}
