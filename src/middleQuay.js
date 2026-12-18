// Street-level detail at the hospital gates and the Junzheng Lane crossing.
// No panoramas, map tiles or photos are shipped as textures. See the audit.
import {PI,TAU,seeded} from './layout.js';
import {T,canvas,material,mats,grain,box,post,beam,quad,plane,face,oval,strip,poly,shade} from './gfx.js';
import {streets,blocks,register} from './town.js';
import {middleBlocks,laneShops,laneElevations,marketDoor,marketPitch} from './middlePlan.js';
import {pavementHeight} from './kerbs.js';
import {atlas,labelFace,F,nightPaint} from './urbanPaint.js';
import {livingTree} from './foliage.js';
import {planar} from './streetLife.js';
import {cooler,sash} from './oldJunction.js';
import {paintFronts} from './civicPlaces.js';

const chromium='#aeb7b8',stone='#d5d0c0';
const bodies=Object.fromEntries(middleBlocks.map(b=>[b.type,b]));
const shots=['盐城市大丰中医院','到家到味','消防通道','大丰区公安局城北派出所大丰中医院警务室','P','出口','中医院','大','食','堂','禁止停车'];
export function paint(){
 if(mats.mqWall)return;
 const random=seeded(47873);
 material('mqWall',canvas(512,512,(g,w,h)=>{
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const x=i*w/5,y=j*h/4,c=232+~~(random()*11);
   const grad=g.createLinearGradient(0,y,0,y+h/4);
   grad.addColorStop(0,'rgb('+c+','+(c+1)+','+(c+1)+')');
   grad.addColorStop(1,'rgb('+(c-5)+','+(c-5)+','+(c-7)+')');
   g.fillStyle=grad;g.fillRect(x,y,w/5+1,h/4);
   g.fillStyle='#a4a9a9';g.fillRect(x,y,1.11,h/4);g.fillRect(x,y,w/5,1.28);
   g.fillStyle='#faf9f4';g.fillRect(x+1.3,y+1.5,w/5-2.6,.94);g.fillRect(x+1.4,y+1.4,.91,h/4-2.8)
  }grain(g,w,h,9,random)
 }));
 material('mqStone',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#f2f0e9';g.fillRect(0,0,w,h);
  for(let j=0;j<680;j++){
   const u=random()*w,v=random()*h;
   g.fillStyle='rgba(105,97,86,'+(.021+random()*.105)+')';g.beginPath();g.ellipse(u,v,.3+random()*1.2,.31+random()*1.18,random()*2,0,TAU);g.fill()
  }grain(g,w,h,17,random)
 }),{shadow:false});
 // Shared sign sheet. Letters and gradients are drawn here, not extracted
 // from photographs. Tiny illegible sponsor logos are deliberately omitted.
 nightPaint(atlas('mqLetter',[2,6,768,126],shots,(g,w,h,name,id)=>{
  if(id===2||id===10){
   g.fillStyle=id===2?'#d8bc69':'#d2b761';g.font='700 91px '+F;
   [...name].forEach((l,i)=>g.fillText(l,w*(i+.5)/4,h*.537));return
  }
  if(id===3||id===5){
   g.fillStyle=id===3?'#2c3b65':'#235998';g.fillRect(0,0,w,h);g.strokeStyle='#c6d1d2';g.lineWidth=3;g.strokeRect(9,6,w-18,h-12);
   g.fillStyle='#f6f4e7';g.font='700 '+(id===3?51:96)+'px '+F;
   if(id===5)g.scale(3.28,1);
   g.fillText(name,w/2/(id===5?3.28:1),h*.535,w-36);return
  }
  if(id===4){
   g.save();g.scale(w/h,1);g.beginPath();g.arc(63,63,51,0,TAU);g.lineWidth=7;g.strokeStyle='#3567a9';g.stroke();
   g.fillStyle='#4066a0';g.font='bold 79px Arial';g.fillText('P',64,68);g.restore();return
  }
  const mono=id>6;
  g.save();if(mono)g.scale(w/h,1);
   const W=mono?h:w,chars=[...name],pt=mono?104:id===0?93:101;
  g.font='bold '+pt+'px "STKaiti","KaiTi","楷体",serif';
  if(!mono&&name.length<=4)g.scale(1.43,1);
  const shine=g.createLinearGradient(0,7,0,h-11);
  shine.addColorStop(0,'#ffecae');shine.addColorStop(.44,'#f9cd70');shine.addColorStop(.66,'#df9d44');shine.addColorStop(1,'#edc679');
  for(const [i,c]of chars.entries()){
   const X=W*(i+.5)/chars.length/(!mono&&name.length<=4?1.43:1),Y=h*.542;
   g.fillStyle='#563721';g.strokeStyle='#59371b';g.lineWidth=3;g.strokeText(c,X+1.6,Y+3);g.fillText(c,X+1.5,Y+3);
   g.fillStyle=shine;g.fillText(c,X,Y)
  }g.restore()
 },{alphaTest:.38,side:T.DoubleSide}),.29);
 // Hexagonal environmental graphics on the upper car-park wall. Preserve
 // the silhouette and the wave motif, not unverified fine print.
 atlas('mqHex',[2,1,384,336],['air','water'],(g,w,h,name,n)=>{
  const rim=(k,col)=>{
   g.beginPath();for(let i=0;i<6;i++){let a=TAU*i/6;g.lineTo(w/2+(w/2-7)*Math.cos(a)*k,h/2+(h/2-7)*Math.sin(a)*k/.866)}
   g.closePath();g.fillStyle=col;g.fill()
  };
  rim(1,'#777c79');rim(.985,'#d6d1be');rim(.955,'#adb6b3');rim(.943,'#fbf5e5');g.clip();
  for(let j=0;j<3;j++){
   g.fillStyle=n?['#d7e9e6','#b6dde0','#83bdcd'][j]:['#f4dac9','#daa294','#bf725d'][j];
   g.beginPath();g.moveTo(0,h);for(let x=0;x<w;x+=2)g.lineTo(x,h*(.83+.041*j+.048*Math.sin(x/52+j*.47)));g.lineTo(w,h);g.fill()
  }
  if(n)for(let [k,x,y]of [[0,139,98],[1,233,98],[2,139,211],[3,233,211]]){
   g.save();g.translate(x,y);g.strokeStyle=['#839b8b','#78bba8','#4eafbf','#8ebbc6'][k];g.lineWidth=4;
   for(let p=0;p<3;p++){g.rotate(TAU/3);g.beginPath();g.ellipse(0,-11,6.3,15.2,.21,0,TAU);g.stroke()}
   g.restore()
  }else{
   g.strokeStyle='#7a9e96';g.lineWidth=4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(87+i*24,99+i*10);g.lineTo(182+i*24,99+i*10);g.bezierCurveTo(222+i*24,99+i*10,196+i*24,66+i*10,185+i*24,85+i*10);g.stroke()}
   g.fillStyle='#c06a64';for(let i=0;i<21;i++){const H=12+random()*63;g.fillRect(92+i*10,238-H,6+random()*8,H)}
  }
 },{alphaTest:.42});
 material('mqBox',canvas(768,480,(g,w,h)=>{
  g.lineWidth=8.7;g.strokeStyle='#e0be65';g.strokeRect(6,6,w-12,h-12);
  g.beginPath();g.rect(0,0,w,h);g.rect(.31*w,.22*h,.38*w,.56*h);g.clip('evenodd');
  for(let d=-h;d<w+h;d+=107)for(let s of [-1,1]){g.beginPath();g.moveTo(d,0);g.lineTo(d+s*h,h);g.stroke()}
  g.strokeRect(.31*w,.22*h,.38*w,.56*h)
 }),{alphaTest:.29,shadow:false,wrap:false});
}
const gateTrees=[
 [2893.31,466.68,8.45,3.08],[2902.06,466.08,9.53,3.66],[2918.67,466.35,8.83,3.28],
 [2934.01,452.83,9.37,3.75],[2934.75,444.64,10.76,4.01],[2934.63,435.72,10.43,3.79],[2934.33,426.94,10.36,3.88],[2933.96,418.69,10.31,3.67],
 [2889.61,255.9,7.4,2.62],[2898.27,256.81,7.88,2.78],[2906.69,256.03,8.64,3.3],[2915.55,256.3,7.6,2.8]
];
const balls=[[2933.64,462.27],[2933.81,463.47],[2934.32,464.88],[2935.28,466.16],[2936.71,467.05],[2938.33,467.53],[2939.98,467.65],[2941.67,467.68]];
const parking=[
 // first, second pair of rows are at the south gate. Last two face Wujin.
 [2897.87,464.89,8,PI,.888],[2911.61,464.82,10,PI,.882],[2946.89,458.42,9,PI,.935],
 [2918.36,250.76,4,.024,1.09],[2942.42,251.26,4,.09,1.08]
];
const bridge=()=>streets[1251],start=-2.78,end=46.21,count=24;
function collider(x,z,w,d,h=1.84,outline){
 register('buildings',{x,z,w,d,h,outline},x,z,w*.5+2.24,d*.5+2.24)
}
function disc(x,z,r=.155,reserve=false){register('trees',{x,z,r,reserve},x,z,2.7,2.7)}
function railLimits(e){
 return e.w*.5+e.profile.sidewalk-.164
}
export function initMiddleQuay(entry){
 const add=(x,z,kind)=>{const chunk=entry(x,z);(chunk.middleQuay??=[]).push(kind)};
 add(2928,458,'south');add(2927,266,'north');add(2881,852,'crossing');
 // The apartment tower rises from the rear of an existing commercial
 // podium. It shares its footprint; no second obstacle or extra route.
 const base=blocks.find(b=>b.x===2831&&b.z===781);
 if(base){base.skylineH=52.3;add(base.x,base.z,'tower')}
 registerLane(add);
 registerQuays(add);
 const e=bridge();if(e.id!=='军政巷')throw Error('Check the Junzheng Lane span before changing its edge index');
 for(const s of [-1,1]){
  const t=s*railLimits(e);
  const p=[[start-.13,t-.105],[end+.13,t-.105],[end+.13,t+.105],[start-.13,t+.105]].map(([l,u])=>{const q=e.point(l,u);return [q.x,q.z]});
  const q=e.point((start+end)*.5,t);
  collider(q.x,q.z,Math.abs(e.u)*(end-start)+.25,end-start+.34,1.41,p)
 }
 // Fixed objects on both public forecourts. Only the north gate is closed.
 collider(2927.48,252.74,8.57,.41,1.33);
 collider(2905.7,252.78,35.21,.5,1.93);collider(2954.78,253.59,36.93,.6,1.39);
 collider(2948.53,461.17,14.91,.43,1.55);collider(2941.23,446.72,.27,28.75,1.55);
 collider(2905.69,469.39,28.12,.58,.61);
 collider(2936.54,260.87,4.753,1.54,20.42);
 collider(2941.33,260.77,4.21,1.74,4.01);
 for(const x of [2866.57,2897.38])collider(x,265.07,6.94,1.74,18.43);
 for(const [x,z]of gateTrees)disc(x,z,.19);
 for(const [x,z]of balls)disc(x,z,.162);
 for(const [x,z,n,a,s]of parking)for(let i=0;i<n;i++)disc(x+s*(i-(n-1)*.5)*Math.cos(a),z-s*(i-(n-1)*.5)*Math.sin(a),.411);
 for(const [x0,x1,z]of [[2882,2923,467.1],[2932,2952,467.3],[2891,2923,250.6],[2932,2963,251]])for(let x=x0;x<x1;x+=2.43)disc(x,z,.33,true)
}

// A real opening, not a dark decal. Two chamfered, lobed apertures in each
// stone baluster, with a 105 mm reveal on both the water and pavement sides.
const cloud=[
 [-.221,0],[-.212,.044],[-.192,.071],[-.153,.082],[-.105,.082],[-.079,.101],[-.045,.115],[0,.12],
 [.045,.115],[.079,.101],[.105,.082],[.153,.082],[.192,.071],[.212,.044],[.221,0]
];
function stonePanel(P,w){
 const y=.511,lo=.212,hi=.81,half=.052;
 // Strip above and below the aperture; split vertices keep the front
 // coplanar and UV-continuous, with unbroken solid edges to each post.
 for(let cx of [-w*.25,w*.25]){
  const h=w*.25,profile=[[-h,0],...cloud,[h,0]];
  for(let i=1;i<profile.length;i++){
   let [a,Y]=profile[i-1],[b,Z]=profile[i];a+=cx;b+=cx;
   for(let s of [-1,1]){
    const atop=y+s*Y,btop=y+s*Z,H=s>0?hi:lo;
    for(let f of [-1,1]){
     const v=f*half;
     let q=[[a,atop],[b,btop],[b,H],[a,H]];
     if(f*s<0)q.reverse();
     quad(q.map(([x,y])=>P(x,y,v)),stone,'mqStone',q.flatMap(([x,y])=>[x+.51,y+.13]))
    }
    if(i>1&&i<profile.length-1){
     const wall=[P(a,atop,-half),P(b,btop,-half),P(b,btop,half),P(a,atop,half)];
     if(s<0)wall.reverse();quad(wall,s>0?'#a39b8a':'#c7bcac','mqStone')
    }
   }
  }
 }
 const edge=(h,s)=>{const a=w*.5,b=s*half;quad([P(-a,h,b),P(a,h,b),P(a,h,-b),P(-a,h,-b)],stone,'mqStone')};
 edge(hi,1);edge(lo,-1)
}
function crossing(detail){
 if(detail)return;
 const e=bridge(),pitch=(end-start)/count;
 for(const s of [-1,1]){
  const off=s*railLimits(e),a=-e.angle;
  const A=e.point((start+end)*.5,off),base=planar(A.x,A.z,a,.13);
  // The public sidewalk's crossfall tapers towards zero over the last
  // 84 cm. Anchor the posts and short stone feet in a raised sill.
  base.B(0,-.079,0,end-start+.28,.211,.358,'#a19a86','mqStone');
  base.B(0,.015,0,end-start+.32,.047,.375,'#c6bdac','mqStone');
  base.B(0,.981,0,end-start,.134,.16,'#e5dfd1','mqStone',true);
  for(let i=0;i<=count;i++){
   const t=start+i*pitch,q=e.point(t,off),{B,P}=planar(q.x,q.z,a,.13);
   const postW=i===count||!i?.291:.216;
   B(0,.517,0,postW,1.118,postW,stone,'mqStone');
   B(0,1.068,0,postW+.025,.058,postW+.025,'#c3bbaa','mqStone');
   beam(P(0,1.098,0),P(0,1.255,0),postW*.517,postW*.521,'#e7e0cf','mqStone',8);
   beam(P(0,1.255,0),P(0,1.292,0),postW*.521,postW*.433,'#e0d7c6','mqStone',8);
   oval(q.x,1.422,q.z,postW*.433,postW*.433,'#e6decc','mqStone',8);
   if(i===count)break;
   const ctr=e.point(t+pitch*.5,off),o=planar(ctr.x,ctr.z,a,.13);
   stonePanel(o.P,pitch-.172);
   for(const u of [-.432,.432])o.B(u,.125,0,.153,.197,.127,'#cfc6b5','mqStone');
   o.B(0,.858,0,.142,.111,.109,stone,'mqStone');
   o.B(0,.794,0,pitch-.174,.048,.135,'#ece6d6','mqStone',true);
   o.B(0,.249,0,pitch-.174,.038,.125,'#cfc7b8','mqStone');
  }
 }
 // Southbound split arrows, upstream and before the zebra. A single
 // graphic points to both turns – no invented second northbound lane.
 for(const t of [18.48,-14.41]){
  const p=e.point(t,-1.885),q=e.point(t+2.38,-1.885);
  strip(p.x,p.z,q.x,q.z,.188,'#ece8d8','linePaint',.054);
  for(let s of [-1,1]){
   const tip=e.point(t-.84,-1.885+s*1.091),b=e.point(t-.51,-1.885+s*.69);
   strip(p.x,p.z,b.x,b.z,.188,'#ece8d8','linePaint',.055);
   const P=[[0,0],[-.55,.125],[-.348,-.162],[-.43,-.44]].map(([u,v])=>[tip.x+s*u,tip.z+v]);
   poly(P,.0554,'#ece8d8','linePaint')
  }
 }
 const zebra=e.point(-21.03),stop=e.point(-18.44,-1.872);
 plane(zebra.x,.061,zebra.z,3.835,e.w-.459,'#ebe7d9','stripes',.907,e.angle);
 plane(stop.x,.059,stop.z,.265,3.588,'#eee9da','linePaint',0,e.angle);
 for(let side of [-1,1])for(const t of [-4.47,46.55])curvedLamp(e,t,side);
}
function mass(b,col='#deded9'){
 const {x,z,w,d,h}=b;
 box(x,h*.5,z,w,h,d,col,'mqWall',5.41);
 box(x,h+.037,z,w+.158,.11,d+.158,'#bfbbb0');
 box(x,h+.125,z,w-.46,.095,d-.46,'#9c9c8e');
 box(x,.248,z,w+.087,.495,d+.087,'#858680','mqStone',1.6);
 plane(x,.031,z,w+4.06,d+3.7,'#fff','lowAO')
}
function band(x,y,z,width,height,angle=0,scale=4.3,tint='#b0cbda'){
 face(x,y,z,width+.128,height+.178,'#42515a','fine',angle);
 face(x+Math.sin(angle)*.024,y,z+Math.cos(angle)*.024,width,height,tint,'screenGlass',angle,Math.max(1,Math.round(width/scale)),1)
}
function wing(b,floors,front=true){
 const {x,z,w,d,h}=b;
 mass(b);
 for(let i=0;i<floors;i++){
  const H=1.97+i*(h-1.83)/floors;
  if(front)band(x,H,z-d/2-.022,w-3.29,1.77,PI,4.95,i%2?'#ccdfdf':'#b9ced8');
  band(x,H,z+d/2+.022,w-2.58,1.85,0,4.52,'#b6ced5');
  for(let s of [-1,1])band(x+(w/2+.019)*s,H,z,d-2.49,1.91,s*PI/2,4.46,'#b8cdd5')
 }
 if(!front)return;
 for(let i=1,n=Math.ceil(w/5.24);i<n;i++){
  const X=x-w/2+w*i/n;
  box(X,h*.5,z-d/2-.107,.63,h-.34,.226,'#d7d6cd','mqWall',4.17)
 }
}
function southernShell(){
 const {silo:b,name,guard}=bodies,{x,z,w,d,h}=b;
 mass(b,'#eaeae5');
 // Two black ribbons turn across the face with a pair of slant ends.
 const Z=z+d*.5;
 for(const [X,Y,W]of [[2890.2,6.17,14.39],[2897.79,9.88,26.53],[2910.65,4.17,10.72]]){
  band(X,Y,Z+.029,W,1.83,0,6.1,'#6d7979');
  for(let n=-1;n<2;n+=2){
   const a=X+n*W/2;
   quad([[a-.01*n,Y-.99,Z+.032],[a+1.15*n,Y-.99,Z+.032],[a+.025*n,Y+.99,Z+.032]],'#394748','two')
  }
 }
 for(const [id,X,Y,W]of [[0,2906.54,11.63,8.81],[1,2913.11,8.07,7.07]]){
  labelFace('mqHex',id,X,Y,Z+.188,W,W*.872)
 }
 labelFace('mqHex',0,x+w/2+.09,10.1,z+10.36,8.84,7.42,PI/2);
 labelFace('mqLetter',4,2918.17,14.01,Z+.075,1.64,1.64);
 labelFace('mqLetter',5,2920.58,1.268,Z+.072,.83,.581);
 const end=x+w/2+.025;
 for(const H of [2.27,5.47]){
  band(end,H,z+5.17,13.85,H===2.27?3.2:1.24,PI/2,7.9,'#697777')
 }
 // Parked cars visible from above, grouped into strips with a service gap.
 for(let row=0;row<3;row++)for(let n=0;n<11;n++){
  if((row*2+n)%8===0)continue;
  let u=x-15+n*2.84,v=z-12+row*11;
  box(u,h+.57,v,1.82,.86,4.32,n%3?'#dddcd3':'#656b6e','fine');
  box(u,h+1.088,v-.17,1.635,.486,2.36,'#586b70','fine');box(u,h+1.349,v-.1,1.56,.061,1.63,n%3?'#ecebe6':'#73777b','fine')
 }
 const g=name.z+name.d/2;
 box(name.x,1.116,name.z,name.w,2.255,name.d,'#824d42','granite',2.68);
 box(name.x,2.255,name.z,name.w+.04,.065,name.d+.066,'#643c32');
 box(name.x,.237,name.z,name.w+.22,.474,name.d+.28,'#735149','mqStone',1.82);
 labelFace('mqLetter',0,name.x,1.555,g+.058,17.42,1.403);
 box(name.x,.41,g+.423,name.w-.59,.765,.702,'#bac789','hedge',1.53);
 for(const X of [name.x-name.w/2+.184,name.x+name.w/2-.184])box(X,1.2,name.z,.412,2.397,name.d+.081,'#644136','granite',1.51);
 const sx=guard.x,sz=guard.z,f=sz+guard.d/2;
 mass(guard,'#c5c3ba');
 box(sx,3.8,sz,guard.w+.46,.264,guard.d+.53,'#d9d6cd','mqWall',4.16);
 box(sx,2.93,sz,guard.w+.39,.111,guard.d+.441,'#9d9b92');
 box(sx+1.325,1.331,f+.03,2.19,2.57,.104,'#303a3d');
 for(let dx of [-.527,.527]){
  const X=sx+1.322+dx;
  face(X,1.286,f+.092,1.006,2.31,'#525d5c','screenGlass');
  post(sx+1.322+dx*.21,f+.176,.989,.601,.018,chromium,'fine',5)
 }
 band(sx-2.101,1.727,f+.063,1.507,1.361);band(sx-guard.w*.5-.024,1.759,sz,3.12,1.278,-PI/2);
 labelFace('mqLetter',3,sx+1.025,3.359,f+.128,4.957,.559);
 for(let X of [sx-.357,sx+2.988]){
  box(X,1.713,f+.047,.563,.852,.041,'#bfd0bc','fine');
  for(let j=0;j<4;j++)face(X,1.909-.088*j,f+.074,.357,.016,'#648b77','fine')
 }
}

function fence(x,z,len,h,a,spacing=4.39,columns=true){
 const {P,B,L}=planar(x,z,a);
 B(0,.171,0,len,.332,.32,'#c3c3b8','mqStone');
 for(let H of [.392,h-.139,h-.035])B(0,H,0,len,.05,.057,'#435653');
 for(let i=0,n=Math.round(len/.178);i<=n;i++){
  const u=len*(i/n-.5);
  L(u,.307,0,u,h,0,.0165,'#354644','fine',4)
 }
 for(let i=0,n=Math.ceil(len/spacing);i<=n;i++){
  const u=len*(i/n-.5);
  if(columns){
   const [X,,Z]=P(u,0,0);box(X,h*.516,Z,.391,h*1.032,.391,'#c9c4b6','mqWall',3.81);
   box(X,h*1.032,Z,.491,.11,.491,'#a4a299','mqStone',.58)
  }else B(u,h*.5,0,.067,h+.094,.067,'#354745')
 }
}
function shelter(){
 const x0=2941.36,x1=2955.03,z0=435.65,z1=460.99,n=4,step=(z1-z0)/n;
 const span=(v,i)=>[z0+step*(i+v),2.634+.647*Math.sin(v*PI)];
 for(let i=0;i<n;i++){
  for(const x of [x0,(x0+x1)/2,x1]){
   post(x,z0+i*step,0,2.693,.059,'#496065','solid',6);
   if(i===n-1)post(x,z1,0,2.68,.059,'#405462','solid',6)
  }
  for(let j=0;j<6;j++){
   const [z,y]=span(j/6,i),[Z,Y]=span((j+1)/6,i);
   quad([[x0,y,z],[x0,Y,Z],[x1,Y,Z],[x1,y,z]],j%2?'#458a94':'#5298a3','two');
   for(let k=0;k<7;k++){const x=x0+(x1-x0)*k/6;beam([x,y+.031,z],[x,Y+.031,Z],.029,.029,'#637f84','fine',4)}
  }
  beam([x0,2.625,z0+i*step],[x1,2.625,z0+i*step],.054,.054,'#374f4f','fine',5)
 }
 beam([x0,2.615,z1],[x1,2.615,z1],.073,.073,'#3d5c60','fine',5);
 fence(2948.53,461.17,14.91,1.54,0,3.02,false);
 fence(2941.23,446.72,28.75,1.54,PI/2,3.14,false)
}
function stoneBall(x,z){
 const H=Math.max(.029,pavementHeight(x,z));
 post(x,z,H,.071,.154,'#a5a29a','mqStone',9);oval(x,H+.069,z,.154,.154,'#bbb8b2','mqStone',9);
 for(let j=0;j<6;j++){
  const a=PI*(j/6-.5),b=PI*((j+1)/6-.5);
  beam([x,H+.218+Math.sin(a)*.165,z],[x,H+.218+Math.sin(b)*.165,z],.165*Math.cos(a),.165*Math.cos(b),'#d5d2c6','mqStone',10)
 }
 plane(x,H+.005,z,.631,.631,'#fff','lowAO')
}
function fireZone(){
 // The box is on the level asphalt BETWEEN the two paved ends, not on the
 // raised pavement strip. Paint the lettering south-facing for arrivals.
 plane(2927.62,.046,465.28,10.76,6.338,'#dfd6be','mqBox');
 for(const [i,z]of [[2,464.57],[10,465.97]]){
  const [cols,rows]=mats.mqLetter.userData.grid;
  const u=(i%cols+.006)/cols,v=1-(~~(i/cols)+.021)/rows,U=u+.988/cols,V=v-.958/rows;
  quad([[2925.8,.048,z+.339],[2929.45,.048,z+.339],[2929.45,.048,z-.339],[2925.8,.048,z-.339]],'#e7dcc1','mqLetter',[u,V,U,V,U,v,u,v])
 }
 for(const [a,b,A,B]of [[2934.97,462.15,2941.82,462.15],[2941.82,462.15,2941.82,465.48],[2941.82,465.48,2935.48,465.48],[2935.48,465.48,2934.97,462.15]])strip(a,b,A,B,.085,'#cdb472','linePaint',.047)
}
function trees(south){
 for(const [i,[x,z,h,r]]of gateTrees.entries()){
  if(south!==(z>390))continue;
  const y=Math.max(pavementHeight(x,z),.027);
  livingTree(x,z,h,r,i*.837,i%2?'#c8d99b':'#a9c698','street',y,false,i<3?0:null)
 }
}
// Staggered parked scooters. Interpolate the two actual tyre contact
// heights on the pavement crossfall instead of floating the back wheel.
// All wheels and panels are batched with their host tile.
export function commuter(x,z,a,index){
 const {P:origin}=planar(x,z,a),r=seeded(index*7123+1939);
 const tire='#252728',black='#293136',rim='#989d99',pale='#d6d9d0';
 const paint=['#982c2e','#6e8886','#dbd0b9','#b8c0bf','#913735','#465357','#283a43','#6a382e','#d7d7ce','#294b61'][index%10];
 const floor=v=>{const [X,,Z]=origin(0,0,v);return Math.max(.024,pavementHeight(X,Z))};
 const A=floor(-.566),B=floor(.566),Y=v=>A+(v+.566)*(B-A)/1.132;
 const P=(u,y,v)=>origin(u,y+Y(v),v);
 const rod=(u,y,v,U,H,V,t,c,m='fine',s=5)=>beam(P(u,y,v),P(U,H,V),t,t,c,m,s);
 // A soft octagonal skin, not a rectangular block. Profiles are listed
 // from the bottom up as (y, z, half width, half length).
 function skin(rows,c,segments=8,shadow=false){
  const pt=(d,j)=>P(d[2]*Math.sin(j*TAU/segments),d[0],d[1]+d[3]*Math.cos(j*TAU/segments));
  const top=rows[rows.length-1];
  for(let j=0;j<segments;j++){
   for(let k=1;k<rows.length;k++){
    const lo=rows[k-1],hi=rows[k];
    quad([pt(lo,j),pt(lo,j+1),pt(hi,j+1),pt(hi,j)],c,shadow?'solid':'fine')
   }
   quad([pt(top,j),pt(top,j+1),P(0,top[0]+.002,top[1])],shade(c,1.07),'fine')
  }
 }
 for(let v of [-.566,.566]){
  rod(-.054,.216,v,.054,.216,v,.216,tire,'fine',12);
  for(let side of [-1,1]){
   const q=(radius,k)=>P(.055*side,.216+Math.cos(k*TAU/12)*radius,v+Math.sin(k*TAU/12)*radius);
   for(let j=0;j<12;j++){
    const i=side===1?j:12-j,k=i+side;
    quad([q(.216,i),q(.216,k),q(.127,k),q(.127,i)],tire,'fine');
    quad([q(.127,i),q(.127,k),q(.098,k),q(.098,i)],rim,'fine');
    quad([q(.098,i),q(.098,k),P(.058*side,.216,v)],j%3===0?'#a0a6a3':'#4d5757','fine')
   }
   rod(side*.065,.21,v,side*.087,.514,v+(v<0?.121:-.185),.024,black)
  }
 }
 skin([[.218,.063,.166,.429],[.298,.072,.209,.517],[.325,.064,.203,.503]],black,8,true);
 skin([[.306,.334,.142,.267],[.413,.346,.209,.363],[.558,.378,.223,.4],[.647,.351,.193,.369]],paint,8,true);
 skin([[.625,.318,.204,.387],[.707,.329,.214,.395],[.755,.329,.183,.365]],'#393b3a',10);
 // Sloping apron, front mudguard and fork. Headlamp under the handlebar.
 skin([[.29,-.349,.129,.113],[.496,-.441,.195,.123],[.696,-.492,.221,.131],[.81,-.483,.155,.113]],paint,8,true);
 skin([[.388,-.568,.092,.222],[.463,-.561,.073,.168]],paint);
 rod(0,.677,-.489,0,.943,-.45,.04,chromium);
 const H=.918+.038*r();
 skin([[H-.134,-.499,.13,.098],[H-.026,-.49,.189,.115],[H+.011,-.479,.162,.094]],paint);
 rod(0,H-.056,-.572,0,H-.054,-.621,.064,'#cccec6','fine',9);
 for(let j=0;j<9;j++){
  const lamp=k=>P(.088*Math.sin(k*TAU/9),H-.057+.057*Math.cos(k*TAU/9),-.63);
  quad([lamp(j),lamp(j+1),P(0,H-.052,-.639)],'#eae4cc','two')
 }
 for(const s of [-1,1]){
  rod(s*.137,H-.037,-.473,s*.302,H+.013,-.39,.019,chromium);
  rod(s*.23,H+.01,-.431,s*.331,H+.013,-.38,.022,black);
  const top=H+.183+.069*r();
  rod(s*.187,H,-.465,s*.308,top,-.508,.009,black);
  rod(s*.309,top,-.527,s*.309,top,-.482,.056,black,'fine',6);
  rod(s*.303,top,-.479,s*.309,top,-.473,.047,'#9baeb0','fine',6);
  rod(s*.166,.512,.604,s*.176,.536,.28,.012,'#d4cdbd')
 }
 if(index%3===0){
  skin([[.727,.681,.164,.129],[.812,.699,.215,.162],[.965,.71,.21,.148],[.983,.712,.167,.131]],paint);
  rod(-.136,.868,.865,.136,.868,.865,.022,'#a73832')
 }else{
  rod(-.126,.544,.748,.126,.544,.748,.028,'#b54538');
  if(index%4!==3){
   // Open wire basket with a lip; leave the spaces between the wires.
   for(const s of [-1,1]){
    rod(s*.175,.785,-.804,s*.175,.785,-.565,.012,black);
    rod(s*.145,.611,-.774,s*.175,.785,-.804,.011,black);
    for(let j=0;j<5;j++)rod(s*.145,.611,-.768+j*.044,s*.175,.785,-.8+j*.049,.005,black,'fine',3)
   }
   for(const j of [0,1,2])rod(-.174,.621+j*.082,-.785-j*.009,.174,.621+j*.082,-.785-j*.009,.01,black);
   for(let j=-3;j<4;j++)rod(j*.047,.621,-.785,j*.054,.785,-.806,.006,black,'fine',3)
  }
 }
 plane(x,(A+B)*.5+.014,z,1.38,2.37,'#fff','lowAO',0,-a)
}
function scooters(north){
 for(let i=0;i<parking.length;i++){
  if((i>=3)!==north)continue;
  const [x,z,n,a,spacing]=parking[i];
  const r=seeded(i*3579+907);
  for(let j=0;j<n;j++){
   const d=(j-(n-1)*.5)*spacing,off=(r()-.5)*.31;
   commuter(x+d*Math.cos(a),z-d*Math.sin(a)+off,a+(r()-.5)*.442+(j%4===2?PI:0),i*37+j*13+1)
  }
 }
}
function south(detail){
 if(detail){
  for(let i=0;i<16;i++){
   const x=2892.5+i*1.76,z=469.39,y=pavementHeight(x,z);
   for(let s of [-1,1])box(x+s*.835,y+.304,z,.074,.604,.562,'#a99889','mqStone');
   for(let j=0;j<4;j++)box(x,y+.121+j*.114,z+.271,1.601,.088,.044,'#c2b3a1','fine')
  }
  return
 }
 // The gently splayed apron meets the existing street and service lane;
 // it does not modify the drive graph and cannot be a through-road.
 plane(2914.64,.021,459.31,67.16,16.21,'#d4d4cd','slate',4.7);
 plane(2943.1,.021,433.75,21.85,36.95,'#d1d0c8','slate',4.95);
 poly([[2922.04,447.37],[2933.87,447.37],[2933.87,460.78],[2942.24,461.67],[2942.24,466.32],[2935.28,466.32],[2933.08,470.28],[2922.21,470.15],[2921.84,460.12],[2919.51,453.23]],.033,'#babec0','street',6.28);
 plane(2927.63,.043,467.633,10.803,4.82,'#babec0','street',6.28,.01078);
 southernShell();fireZone();shelter();trees(true);scooters(false);
 for(const [x,z]of balls)stoneBall(x,z);
 for(let i=0;i<16;i++){
  const x=2892.5+i*1.76,z=469.39,y=pavementHeight(x,z);
  box(x,y+.294,z,1.728,.451,.534,'#a59384','fine');
  box(x,y+.54,z,1.751,.051,.561,'#c6b7a7','fine');
  box(x,y+.571,z,1.56,.067,.44,'#747a4a','hedge')
 }
 // Short line of blue traffic cones beside the garage exit.
 for(let i=0;i<6;i++){
  const x=2922.53,z=453.18+i*1.259;
  box(x,.064,z,.285,.056,.279,'#27303b','fine');
  beam([x,.086,z],[x,.58,z],.122,.037,'#335d94','fine',6);
  beam([x,.358,z],[x,.435,z],.079,.064,'#e0e2d9','fine',6)
 }
}
function foodHall(){
 const {canteen:b}=bodies,{x,z,w,d,h}=b,N=z-d/2;
 wing(b,5,false);
 // The deep first-floor reveal and closely spaced twin slits are not retail
 // shop modules. Preserve the asymmetric solid stair tower at the gate.
 const l=x-w/2;
 box(l+2.373,h/2+.317,N-.74,4.753,h+.63,1.54,'#dedcd7','mqWall',4.36);
 for(let j=0;j<5;j++){
  const y=2.36+j*3.69;
  band(l+1.41,y,N-1.536,.728,2.731,PI,3.14,'#9caeb4')
 }
 band(x+5,2.73,N-.048,w-11.8,4.28,PI,4.87,'#99abb0');
 band(x+5,16.824,N-.037,w-12.06,2.24,PI,4.34,'#98aab4');
 box(x+4.704,14.778,N-.57,w-11.119,.205,1.38,'#cac9bd','mqWall',4.7);
 for(let i=0;i<8;i++){
  const X=l+11.33+i*3.71;
  for(const s of [-1,1]){
   const xx=X+s*.553;
   box(xx,9.78,N-.077,.776,8.05,.188,'#57636c');
   for(let j=0;j<4;j++)face(xx,6.855+j*1.946,N-.183,.615,1.847,j%2?'#abbfc7':'#a3b8c4','screenGlass',PI)
  }
 }
 const X=l+7.159;
 box(X,9.73,N-.438,4.217,9.27,.89,'#51463d');
 for(let i=0;i<37;i++)box(X-2.035+i*.113,9.73,N-.922,.052,9.19,.134,'#918475','fine');
 labelFace('mqLetter',6,X,13.273,N-1.033,3.81,1.1,PI);
 for(let j=0;j<3;j++)labelFace('mqLetter',7+j,X,11.221-j*2.112,N-1.042,1.783,1.77,PI);
 box(X,4.741,N-1.207,5.31,1.487,2.68,'#3f312c','mqStone',1.15);
 labelFace('mqLetter',1,X,4.813,N-2.616,4.605,1.098,PI);
 box(X,2.021,N-.227,4.169,4.03,.511,'#343d40');
 for(let s of [-1,1])face(X+s*.854,1.993,N-.512,1.59,3.311,'#708285','screenGlass',PI);
 for(let i=0;i<3;i++)box(X,.077+i*.154,N-1.427+i*.307,4.68,.147,1.478-i*.45,'#c2beb1','mqStone',1.01)
}
function gallery(){
 const b=bodies.return,{x,z,w,d,h}=b;
 wing(b,4,false);
 for(let j=0;j<4;j++)band(x-.468,2.237+j*3.696,z-d/2-.038,2.962,j<2?2.177:1.59,PI,4.5,'#93a7af');
 box(x,h+1.073,z+1.468,w-1.779,1.854,d-4.46,'#cccac1','mqWall',5.48);
 const center=2927.69;
 box(center,9.34,279.14,13.12,7.949,4.927,'#c9c8bd','mqWall',4.31);
 for(const s of [-1,1]){
  for(const [Y,H]of [[6.876,1.286],[10.759,2.483]])
   for(let j=-1;j<2;j++)band(center+j*3.97,Y,279.14+s*2.503,3.44,H,s<0?PI:0,4.74,'#a2b4b2');
  box(center,5.365,279.14+s*2.334,13.411,.256,.311,'#abaea8')
 }
 // Two glazed stair and daylight cores seen past the fence.
 for(const X of [2866.57,2897.38]){
  box(X,9.23,265.07,6.94,18.43,1.74,'#a9aba4','mqWall',5.176);
  for(let j=0;j<5;j++)band(X,2.115+j*3.445,264.17,6.41,2.96,PI,4.762,'#98b2b9')
 }
}

function scissors(){
 const x0=2923.2,x1=2931.68,z=252.74,n=25;
 for(let i=0;i<=n;i++){
  const x=x0+(x1-x0)*i/n;
  box(x,.712,z,.052,1.227,.092,'#b8c2c1','fine');
  box(x,1.346,z,.078,.063,.112,'#dde0d3','fine');
  box(x,.109,z,.061,.098,.311,'#697579','fine');
  for(let s of [-1,1])beam([x-.027,.083,z+s*.138],[x+.027,.083,z+s*.138],.063,.063,'#393f3c','fine',6);
  if(i===n)break;
  const X=x0+(x1-x0)*(i+1)/n;
  for(let j=0;j<2;j++){
   const h=.231+.446*j;
   beam([x,h,z+.037],[X,h+.446,z+.037],.021,.021,'#b2b9b7','fine',4);
   beam([x,h+.446,z-.037],[X,h,z-.037],.021,.021,'#9ea9a6','fine',4)
  }
 }
 box(x1-.143,.727,z,.306,1.32,.431,'#667677');
 box(x1-.143,.705,z-.226,.265,1.154,.032,'#b34f3d');
 for(let j=0;j<5;j++)for(let s of [-1,1])beam([x1-.143,.204+j*.191,z-.249],[x1-.143+s*.122,.324+j*.191,z-.249],.037,.037,'#ebd9a9','fine',4);
 box(x1-.143,1.268,z-.257,.24,.128,.032,'#ddc384','litDecor')
}
function stripedBays(){
 for(let [l,r]of [[2891.5,2921.52],[2937.5,2966.49]]){
  // Match the skew of Wujin Lane; one short painted bay per two-wheeler.
  const e=streets[922],streetZ=x=>e.a.z+(x-e.a.x)*e.v/e.u;
  for(let x=l;x<r;x+=.97){
   const z=streetZ(x)+3.71;
   let y=pavementHeight(x,z)+.006;
   if(y<.08)continue;
   plane(x,y,z,.047,.98,'#e8e4d5','linePaint');
   if(x<2916&&x>2898&&Math.floor(x)%3===0){
    post(x,z-.22,y,.492,.027,'#485052','fine',5);post(x,z-.22,y+.262,.106,.029,'#e1ddd0','fine',5)
   }
  }
 }
}
function north(detail){
 if(detail){stripedBays();return}
 plane(2919.83,.019,257.751,118.72,14.41,'#e5e3db','plaza',4.76);
 plane(2927.62,.018,275.11,14.139,29.91,'#c9c9bc','slate',6.589);
 plane(2927.61,.029,272.66,8.54,38.456,'#d8d6d1','plaza',6.38);
 wing(bodies.west,5);wing(bodies.rear,6);gallery();foodHall();
 const b=bodies.northBox,x=b.x,z=b.z-b.d/2;
 mass(b,'#b9b6ab');
 box(x,b.h+.068,b.z,b.w+.578,.223,b.d+.61,'#827e74','mqStone',1.8);
 box(x-.842,1.284,z-.041,1.486,2.49,.108,'#bcbfbe');
 for(let i=0;i<29;i++)face(x-.842,.105+i*.083,z-.101,1.42,.015,'#81898a','fine',PI);
 band(x-b.w/2-.024,1.698,b.z,2.12,1.375,-PI/2,3.64,'#a7bcbd');
 fence(2905.7,252.78,35.21,1.932,0);fence(2954.78,253.59,36.93,1.404,0,4.38,false);
 for(const [X,Z,W,H]of [[2905.7,253.83,34.26,.956],[2954.9,254.23,36.67,.701]]){
  box(X,H/2,Z,W,H,1.018,'#b3c18d','hedge',1.51);
  box(X,.198,Z-.51,W,.396,.23,'#c1c1b7','mqWall',3.12)
 }
 scissors();trees(false);scooters(true)
}
// Above the pink street wall the 2022 view shows tall glazed bays in a
// shallow fan, subtly stepped returns and unmatched equipment on the sides.
// The projected roof edge is narrower than the 70 m shared rear podium.
// This is just the visible mass; retain the existing ground-level frontages.
function tower(detail){
 const left=2803.59,right=2865.02,depth=14.04,n=16,h=52.3,bottom=20.05;
 const rise=(h-bottom)/10,u=(right-left)/n;
 const y=(h+bottom)*.5,mid=(left+right)*.5;
 if(!detail){
  box(mid,y,780.38,right-left,h-bottom,depth,'#979990','mqWall',5.8);
  box(mid,h+.038,780.38,right-left+.22,.202,depth+.08,'#929187');
  box(mid-.97,h+.615,778.67,29.62,1.17,6.05,'#a9a99e','mqWall',4.9);
  for(const x of [left+.139,right-.139])for(let j=0;j<10;j++)band(x+(x<mid?-.17:.17),bottom+rise*(j+.536),780.17,11.46,2.143,x<mid?-PI/2:PI/2,4.03,'#c1c8c5');
  for(let j=0;j<10;j++)band(mid,bottom+rise*(j+.53),773.312,right-left-2.564,1.811,PI,4.02,'#a4b5b5')
 }
 const random=seeded(2212803);
 for(let i=0;i<n;i++){
  const m=left+u*(i+.5),bay=planar(m,787.4),scale=i===0||i===n-1?.694:i%4===0?.58:1.021;
  const depth=.67+1.19*scale,shade=i%5===2?'#c3c4b6':i%3===0?'#b3b6ae':'#cccbbf';
  const faceScale=i%4===0?.81:.976,W=u*faceScale;
  if(!detail){
   bay.B(0,y,depth*.5,W,h-bottom+.14,depth,shade,'solid');
   bay.B(0,h+.211+(i%3===1?.46:0),depth*.53,W+.123,.327,depth+.08,'#abaeaa','solid',true);
   if(i%3===1)for(let k of [-1,1])bay.B(k*W*.44,h+.21,depth-.183,.137,1.14,.152,'#a2a49f');
   for(let s of [-1,1])bay.B(s*(W*.5-.087),y,depth+.036,.157,h-bottom,.22,'#acafa5');
   if(i%4===0)bay.B(-u*.475,y,.64,.223,h-bottom+.953,1.661,'#858d8c','solid')
  }
  for(let j=0;j<10;j++){
   const center=bottom+rise*(j+.513),which=~~(random()*8),hasAc=random()<.149;
   if(!detail){
    bay.A('jnSash',which,0,center,depth+.022,W-.337,2.527);
    bay.B(0,center-1.315,depth+.057,W-.208,.136,.196,'#c3c3b7');
    if(i%4===2||i%5===3)bay.B(0,center+.293,depth+.081,W-.287,.083,.105,'#a9aca8');
    if(hasAc)cooler(bay,W*.298,center-.989,depth+.296)
   }else if((which===1||which===7||which===3)&&!hasAc){
    bay.B(0,center-.378,depth+.29,W-.473,.043,.048,'#7c837e');
    for(let s of [-1,1])bay.L(s*W*.345,center-.375,depth+.29,s*W*.345,center-1.034,depth+.039,.024,'#85847e')
   }
  }
 }
}
// Stone posts and three horizontal steel tubes on the north bank, distinct
// from the carved stone balusters ON the bridge. Leave the footbridge mouth
// open at x=2706.65, and start the eastern run after the vehicular crossing.
const bankZ=x=>845.7+(x-2403.7)*(882.3-845.7)/(5406.9-2403.7)-22.54;
const treesAtBridge=[
 [2875.05,877.83,8.07,3.14],[2874.91,885.67,8.61,3.5],[2873.78,892.11,8.64,3.51],
 [2887.4,877.93,8.43,3.23],[2887.21,885.77,8.51,3.43],[2888.08,891.73,8.23,3.41],
 [2868.6,880.53,8.63,3.68],[2865.5,888.13,8.83,4.12],[2858.06,879.62,9.75,3.77],
 [2893.24,880.42,9.31,3.85],[2897.65,887.86,8.34,3.53],[2902.14,879.71,9.7,4.07],
 [2898.46,827.32,7.48,2.81],[2907.15,827.38,7.81,3.05],[2915.03,827.58,8.29,3.3],
 [2927.56,827.56,8.62,3.26],[2936.33,827.69,8.33,3.35],[2945.42,827.75,8.46,3.23],
 [2954.85,828.13,8.4,3.25],[2962.33,828.22,7.79,3.21],[2972.34,828.47,7.5,3.17]
];
const quayRuns=[[2711.85,2767.73],[2767.73,2821.11],[2821.11,2876.4],[2887.5,2939.21],[2939.21,2984.37]];
function registerQuays(add){
 for(const [i,[l,r]]of quayRuns.entries()){
  const x=(l+r)*.5,z=bankZ(x);
  const outline=[[l,bankZ(l)-.19],[r,bankZ(r)-.19],[r,bankZ(r)+.19],[l,bankZ(l)+.19]];
  collider(x,z,r-l,bankZ(r)-bankZ(l)+.43,1.18,outline);
  add(x,z,'bank'+i)
 }
 for(const [i,[x,z]]of treesAtBridge.entries()){
  disc(x,z,.165);add(x,z,'tree'+i)
 }
 for(const s of [-1,1])for(const t of [-4.47,46.55]){
  const {x,z}=bridge().point(t,s*5.5);disc(x,z,.095)
 }
}
function northQuay(i){
 const [l,r]=quayRuns[i],n=Math.round((r-l)/3.769),Z=bankZ;
 const p=planar((l+r)*.5,Z((l+r)*.5),-Math.atan((Z(r)-Z(l))/(r-l))),len=Math.hypot(r-l,Z(r)-Z(l));
 p.B(0,.093,-.015,len+.011,.31,.386,'#a59a88','mqStone');
 p.B(0,.233,-.026,len+.014,.081,.412,'#ded4bd','mqStone');
 p.B(0,.046,-.43,len+.009,.096,.734,'#bdafa1','mqStone');
 for(const y of [.44,.742,1.007]){
  beam(p.P(-len*.5,y,0),p.P(len*.5,y,0),.041,.041,y>.9?'#c8c9bc':'#a9aca6','fine',7);
  beam(p.P(-len*.5,y+.028,.018),p.P(len*.5,y+.028,.018),.015,.015,'#e6e6db','fine',5)
 }
 for(let j=0;j<=n;j++){
  if(j===n&&i!==2&&i!==4)break;
  const u=(j/n-.5)*len;
  p.B(u,.646,-.028,.383,.866,.353,'#cec0a8','mqStone');
  p.B(u,.296,-.028,.439,.122,.414,'#aa9c88','mqStone');
  p.B(u,1.086,-.028,.389,.098,.361,'#d9cebc','mqStone');
  // Rounded shoulders: a pierced escutcheon at each head.
  for(let s of [-1,1]){
   p.L(u+s*.159,1.105,-.032,u+s*.081,1.174,-.032,.084,'#d2c6af','mqStone',6);
   p.L(u+s*.081,1.174,-.032,u,1.197,-.032,.082,'#dad0bb','mqStone',6)
  }
 }
}
function curvedLamp(e,t,s){
 const {x,z}=e.point(t,s*5.5),y=Math.max(.043,pavementHeight(x,z));
 const lamp=planar(x,z,.018,y);
 lamp.L(0,0,0,0,4.988,0,.063,'#e3e2d9','solid',7);
 lamp.L(0,0,0,0,.284,0,.096,'#bbbbad','solid',7);
 let prev=lamp.P(0,4.98,0),prevArc=lamp.P(0,4.323,0);
 for(let j=1;j<=10;j++){
  const a=j/10*PI*.5,Y=4.976+1.22*Math.sin(a),u=-s*(1-Math.cos(a))*1.28;
  const next=lamp.P(u,Y,0),q=lamp.P(u+s*.263*Math.sin(2*a),Y-.64*(1-Math.sin(a)),0);
  beam(prev,next,.046,.046,'#e4e4de','solid',6);
  beam(prevArc,q,.021,.021,'#d6d7ce','fine',5);prev=next;prevArc=q
 }
 lamp.L(-s*1.278,6.197,0,-s*1.735,6.281,0,.045,'#d9dbd4');
 lamp.B(-s*1.814,6.291,0,.563,.089,.201,'#babeb7','fine',true);
 lamp.B(-s*1.814,6.248,0,.461,.031,.166,'#fff2cc','litDecor',true)
}
function abutment(){
 for(const s of [-1,1]){
  // Narrow brick path turning out to the riverside walk at the shaded
  // south approach. Preserve a central walking line between the trees.
  const pts=s<0?[[2876.66,878.1],[2876.17,883.36],[2874.93,886.93],[2872.36,889.75],[2867.07,891.61],[2855.07,891.87]]:[[2885.61,878.57],[2886.26,883.86],[2887.29,887.18],[2891.26,890.46],[2896.94,891.95],[2907.19,892.38]];
  for(let j=1;j<pts.length;j++){
   const [x,z]=pts[j-1],[X,Z]=pts[j];
   strip(x,z,X,Z,2.84,'#c7b29c','walk',.024,3.914);oval(x,.024,z,1.428,1.429,'#c7b29c','walk',12,3.914)
  }
  for(const [x,z,W,D]of s<0?[[2864.53,884.5,15.2,3.76],[2859.31,888.07,6.84,1.58]]:[[2897.26,884.37,15.67,3.16],[2903.81,888.53,7.43,2.11]]){
   plane(x,.02,z,W,D,'#c5c690','hedge',2.28);
   for(let j=0;j<4;j++)face(x-W*.344+j*W*.224,.24,z+(j%2)*.76,W*.29,.466,'#afc180','rosetteGrass',0)
  }
 }
}
export function drawMiddleQuay(items,detail){
 paint();
 for(const kind of items){
  if(kind==='south')south(detail);
  else if(kind==='north')north(detail);
  else if(kind==='tower')tower(detail);
  else if(kind.startsWith('row:'))laneArcade(+kind.slice(4),detail);
  else if(kind.startsWith('lane:'))laneStreet(+kind.slice(5),detail);
  else if(kind.startsWith('shop:')){
   const b=laneShops[+kind.slice(5)];
   laneHouse(b,detail);if(!detail)paintFronts(b)
  }
  else if(kind==='crossing'){crossing(detail);if(!detail)abutment()}
  else if(!detail&&kind.startsWith('bank'))northQuay(+kind.slice(4));
  else if(!detail&&kind.startsWith('tree')){
   const i=+kind.slice(4),[x,z,h,r]=treesAtBridge[i];
   livingTree(x,z,h,r,i*.621,i%3===0?'#c3d696':'#a8c682','street',Math.max(.027,pavementHeight(x,z)),false,i<6||i>11?.012:null)
  }
 }
}

// Junzheng Lane · first row north of the crossing. Index and capture dates
// in westAudit/middleSources.json. The following ornaments are procedural:
// no survey frames, contact details or individually identifiable shoppers.
const laneX=z=>2882.1+(819.3-z)*1.5/245.9;
const laneSets=[
 // west, south to north: residential lobby, petal gables, hub entrances
 [786,809,[]],
 [765,786,[774.35]],
 [742,765,[747.7,759.21]],
 [714,742,[719.55,732.13]],
 [683,714,[689.55,699.14]],
 [657,683,[662.3,674.71]],
 [633,657,[644.27]],
 [610,633,[619.57,631.61]]
];
const laneTrees=[
 [1,783.39],[1,770.96],[1,748.49],[1,737.94],[1,721.36],[1,702.55],
 [1,675.3],[1,658.99],[1,651.2],[1,639.75],[1,625.12],[1,614.19]
];
const laneLights=[[-1,768.31],[1,766.15],[-1,743.17],[1,747.2],[-1,711.43],[1,708.82],[-1,679.22],[1,673.24],[-1,641.86],[1,639.08],[-1,610.5],[1,613.91]];
const linen=[
 // Centre, canopy radius and colours. Leave both public through lines
 // and the junctions with the passage and the arcade entirely open.
 [2871.92,758.47,1.36,'#732638','#a9d1dc'],
 [2889.16,762.593,1.274,'#343b88','#cbdc78'],
 [2889.15,724.66,1.42,'#95403a','#c2b39d'],
 [2872.35,704.24,1.435,'#ba4b3a','#c65a42']
];
const crates=[
 // [x,z,stack count,stock variant] – the plasticwares are at the two
 // wholesale gateways. Green produce is only at the photographed stalls.
 [2869.43,762.6,3,1],[2870.32,760.85,2,2],[2871.7,758.31,4,3],
 [2871.93,756.89,3,0],[2869.4,747.16,3,1],[2870.26,743.51,3,0],
 [2869.64,735.18,2,0],[2869.66,720.13,4,2],[2870.47,717.52,4,2],
 [2871.8,716.46,3,2],[2871.21,703.92,3,2],[2872.08,702.17,3,2],
 [2871.23,695.6,3,0],[2871.66,691.12,3,0],[2871.13,678.23,2,0],
 [2871.51,673.72,3,0],[2871.56,666.12,3,1],[2871.48,650.55,3,0],
 [2871.99,632.82,2,0],[2871.83,615.12,2,0],
 [2889.46,774.6,2,0],[2889.52,768.66,3,2],[2889.23,762.38,3,3],
 [2889.1,760.43,2,1],[2889.07,747.34,3,2],[2889.42,739.25,2,1],
 [2889.36,736.61,2,1],[2889.61,724.53,3,1],[2889.47,721.54,3,3],
 [2889.53,718.47,3,3],[2889.34,716.84,3,3],[2889.34,714.55,2,3],
 [2892.34,676.23,3,0],[2892.41,672.93,3,0],[2892.32,656.41,3,1],
 [2892.24,642.67,3,3],[2892.21,633.11,2,3],[2892.51,625.92,3,1],
 [2892.29,616.13,2,0]
];
// Non-branded working tricycles. Front fork, single glazed cab and a
// shallow folding load bed on a two-wheel axle, as in the four road views.
const freight=[
 [2871.1,786.12,-1.41,'#286593',1],[2871.49,773.494,-1.482,'#1f527f',2],
 [2872.81,764.25,1.321,'#863b32',1],[2870.99,738.08,1.297,'#337371',0],
 [2872.26,721.81,-1.47,'#286d81',1],[2872.65,697.73,1.39,'#1e6d65',1],
 [2872.728,687.76,-1.28,'#307c83',0],[2872.44,675.54,1.449,'#4d7775',1],
 [2872.711,632.08,-1.4,'#265367',0],[2891.13,674.46,1.568,'#284676',0],
 [2890.61,654.15,1.562,'#7b302d',0],[2890.76,640.41,1.597,'#146266',0],
 [2891.28,622.38,-1.579,'#1a695f',1],[2892.8,698.76,.164,'#22669d',2]
];
function cargoBike([x,z,a,body,style],id){
 const O=planar(x,z,a);
 const floor=(t)=>{let [X,,Z]=O.P(0,0,t);return Math.max(.025,pavementHeight(X,Z))};
 const h=floor(-1.04),j=floor(.721),chassis='#353633',trim='#a1a39f',light=shade(body,1.219);
 const {B,L,P,F}=planar(x,z,a,Math.max(.026,Math.min(h,j)));
 const rod=(u,y,v,U,Y,V,r,c=chassis,m='fine',s=5)=>L(u,y,v,U,Y,V,r,c,m,s);
 function wheel(u,v){
  rod(u-.069,.25,v,u+.069,.25,v,.25,'#272927','fine',12);
  for(let s of [-1,1]){
   const Q=(rad,n,k=0)=>P(u+s*(.071+k),.25+Math.sin(n*PI/6)*rad,v+Math.cos(n*PI/6)*rad);
   for(let i=0;i<12;i++){
    const n=s>0?12-i:i,t=n-s;
    quad([Q(.251,n),Q(.251,t),Q(.168,t),Q(.168,n)],'#2a2b29','two');
    quad([Q(.167,n),Q(.167,t),Q(.123,t),Q(.123,n)],'#989a93','two');
    quad([Q(.123,n),Q(.123,t),Q(.002,n,.024)],i%3===0?'#818682':'#494e4c','two')
   }
  }
 }
 wheel(0,-1.027);wheel(-.45,.741);wheel(.45,.741);
 rod(-.466,.24,.749,.466,.24,.749,.041);
 for(let s of [-1,1]){
  rod(s*.091,.223,-1.019,s*.169,.651,-.917,.024);
  rod(s*.347,.31,-.772,s*.347,.317,1.227,.038);
  rod(s*.345,.319,.42,s*.345,.471,.38,.035)
 }
 B(0,.352,-.617,.858,.149,.914,body,'solid',true);
 B(0,.537,-.44,.774,.304,.381,chassis);
 B(0,.727,-.437,.86,.152,.468,'#393939');
 B(0,.968,-.231,.81,.506,.108,'#3a4242');
 B(0,.554,-.965,.729,.65,.139,body);
 B(0,.782,-1.041,.357,.167,.058,'#dad8b7');
 B(0,.683,-1.081,.485,.057,.053,trim);
 B(0,.428,.583,1.05,.106,1.457,'#4f5854','fine',true);
 B(0,.489,.583,1.019,.076,1.452,'#7e8177');
 B(0,.678,1.275,1.082,.359,.067,body);
 B(0,.531,1.325,.463,.038,.027,'#d8b069');
 B(0,.336,1.247,.978,.092,.066,'#4c5452');
 B(0,.71,-.145,1.031,.446,.068,body);
 for(let s of [-1,1]){
  const u=s*.504;
  B(u,.672,.571,.072,.364,1.454,body);
  for(let k=0;k<3;k++)B(u+s*.038,.559+.091*k,.567,.014,.029,1.361,light);
  for(let k=0;k<=3;k++)rod(u,.847,-.124+.456*k,u,.998,-.124+.456*k,.016,body);
  rod(u,1.004,-.121,u,1.004,1.247,.024,body);
  B(u*.799,.43,1.292,.114,.099,.072,'#ac3128');
  rod(u*.876,.849,-1.003,u*1.113,1.147,-1.011,.019);
  B(u*1.116,1.182,-1.021,.109,.154,.057,'#363836');
  rod(s*.418,.32,-.207,s*.418,1.529,-.207,.031,body);
  rod(s*.397,.772,-1.061,s*.429,1.556,-.865,.031,body);
  rod(s*.417,1.534,-.204,s*.429,1.556,-.866,.036,body);
  B(s*.417,.605,-.607,.04,.389,.783,body);
  B(s*.417,.833,-.562,.066,.083,.841,light)
 }
 const glass=(u,y)=>P(u,y,-1.088+.242*(y-.866));
 quad([glass(.376,.876),glass(-.376,.876),glass(-.411,1.533),glass(.411,1.533)],'#788e94','screenGlass');
 rod(.28,.896,-1.085,-.113,1.114,-1.034,.012);
 B(0,1.556,-.55,.954,.112,.888,light,'solid',true);
 B(0,1.602,-.55,.842,.067,.797,body);
 B(0,1.112,-.199,.835,.419,.038,body);
 F(0,1.291,-.17,.764,.339,'#798387','screenGlass');
 if(style===1)for(let k=0;k<3;k++){
  const V=.126+k*.426,clr=k%2?'#986742':'#c09261';
  B(0,.701,V,.779,.361,.412,clr);B(0,.881,V,.048,.013,.401,'#d3b589')
 }else if(style===2)for(let k=0;k<3;k++){
  const V=.13+k*.426,clr=k%2?'#596c5c':'#828687';
  B(0,.729,V,.784,.424,.406,clr);
  for(let j=0;j<5;j++)B(0,.551+j*.092,V,.826,.029,.423,'#c3c5bb')
 }
 plane(x,Math.max(.029,Math.min(h,j)+.008),z,1.788,3.463,'#fff','lowAO',0,-a)
}
const twoWheels=[
 [2868.81,778.71,.81],[2869.65,780.37,-.91],[2870.28,752.56,1.38],
 [2870.74,751.23,1.53],[2871.14,745.32,-1.44],[2871.79,741.35,1.55],
 [2871.33,715.12,1.33],[2872.11,717.66,1.41],[2872.68,714.67,-1.67],
 [2872.53,693.12,1.56],[2872.8,661.73,-1.49],[2872.25,642.08,.29],
 [2872.68,629.83,-1.44],[2889.22,784.35,-.29],[2889.2,771.44,1.1],
 [2889.12,756.95,.57],[2889.26,741.38,-.29],[2889.31,732.75,-.21],
 [2889.34,710.61,.26],[2889.49,708.64,-.19],[2889.17,705.6,.12],
 [2891.56,668.93,1.37],[2891.41,659.27,1.21],[2891.27,634.91,-1.91],
 [2891.22,618.18,1.14]
];
const streetBalls=[[2889.83,755.04],[2887.39,755.22],[2870.45,712.26],[2871.48,712.26],[2872.54,712.26],[2871.54,641.97],[2871.54,640.81],[2871.54,638.09]];
function registerLane(add){
 // Town registers the four custom roofs for collision, the map and the
 // skyline. Only their own street renderer paints their window fronts.
 for(const [i,b]of laneShops.entries())add(b.x,b.z,'shop:'+i);
 for(const [i,q]of laneElevations.entries()){
  const b=blocks.find(o=>o.x===q.x&&o.z===q.z);
  if(!b||b.w!==q.w||b.d!==q.d)throw Error('Review Junzheng elevation '+q.type);
  if(i<2){add(q.x,q.z,'row:'+i);continue}
  if(q.type==='market'){
   // First-floor bow window is above a recessed public lobby. Keep the
   // overhang in the roof set, but collide with the wall at the back of
   // the recess. There is no surveyed public route through the hall.
   const L=q.x-q.w/2,R=q.x+q.w/2,N=q.z-q.d/2,S=q.z+q.d/2;
   b.outline=[[L,N],[R,N],[R,S],[L,S],[L,652.46],[L+3.47,652.46],
    [L+3.47,647.98],[L,647.98],[L,622.24],[L+2.92,622.24],[L+2.92,617.62],[L,617.62]];
   collider(L+.876,620.941,1.809,1.882,1.11)
  }
  b.middleFront=(body,detail)=>laneHouse(body,detail,q.type)
 }
 for(let [i,[l,h,west]] of laneSets.entries()){
  add(2882.7,(l+h)/2,'lane:'+i);
  for(const z of west)laneTrees.push([-1,z])
 }
 for(const [s,z]of laneTrees){
  const x=laneX(z)+s*4.715;collider(x,z,1.095,1.21,.388)
 }
 for(const [s,z]of laneLights)disc(laneX(z)+s*4.433,z,.081);
 for(const [x,z]of linen)disc(x,z,.096);
 for(const [x,z,n]of crates)collider(x,z,.659,n*.517,.931);
 for(const [x,z,a]of twoWheels){
  const c=Math.cos(a),s=Math.sin(a);
  for(const v of [-.445,.445])disc(x+s*v,z+c*v,.319)
 }
 for(const [x,z]of streetBalls)disc(x,z,.176);
 for(const [x,z,a]of freight){
  const c=Math.cos(a),s=Math.sin(a),outline=[[-.542,-1.345],[.542,-1.345],[.542,1.284],[-.542,1.284]].map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]);
  collider(x,z,1.084*Math.abs(c)+2.699*Math.abs(s),2.699*Math.abs(c)+1.084*Math.abs(s),1.72,outline)
 }
 // Keep generic lamps, kiosks, vegetation and random planters out of the
 // photographed pavement without laying a collision wall along the road.
 for(let s of [-1,1])for(let z=610;z<804;z+=2.68)for(let off of [5.23,7.89])disc(laneX(z)+s*off,z,.1,true)
}
export function marketPaint(){
 if(mats.mqMerch)return;
 const r=seeded(667011);
 // Interior glimpses painted on a dark sheet behind the aluminium mullions.
 // Only many small hand-coloured boxes and containers; no stock store logos.
 nightPaint(atlas('mqMerch',[4,2,340,264],['clear','boxes','crates','dry','milk','water','coat','metal'],(g,w,h,kind,n)=>{
  const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const grad=g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#30383d');grad.addColorStop(.28,'#1e2020');grad.addColorStop(.63,'#232524');grad.addColorStop(1,'#51504b');
  rect(0,0,w,h,grad);
  g.fillStyle='#222729';g.beginPath();g.moveTo(0,0);g.lineTo(101,67);g.lineTo(101,216);g.lineTo(0,h);g.fill();
  for(const x of [34,217])rect(x,33,78,3,'#9d9e86');
  rect(125,58,87,2,'#898c78');
  if(n===5){
   const water=g.createLinearGradient(0,13,0,h);water.addColorStop(0,'#0c2535');water.addColorStop(.41,'#19445a');water.addColorStop(.88,'#15343f');water.addColorStop(1,'#414849');rect(0,0,w,h,water);
   for(let j=0;j<132;j++){const x=r()*w;g.fillStyle=j%2?'#697575':'#998875';g.beginPath();g.ellipse(x,h-r()*31,3+r()*11,2+r()*6,r(),0,TAU);g.fill()}
   for(let j=0;j<56;j++){let x=r()*w,y=h-r()*45;g.fillStyle=j%3?'#374f44':'#677354';g.beginPath();g.ellipse(x,y,2+r()*4,9+r()*31,r()-.5,0,TAU);g.fill()}
   for(let j=0;j<7;j++){
    g.save();g.translate(48+r()*(w-91),38+r()*146);g.scale(j%2?-1:1,.66+r()*.47);g.rotate((r()-.5)*.64);
    g.fillStyle=j%3?'#94aaab':'#c3bdb1';g.beginPath();g.ellipse(0,0,18+j*2.1,7+j*1.06,0,0,TAU);g.fill();
    g.beginPath();g.moveTo(-13-j*2,0);g.lineTo(-31-j*2,-10);g.lineTo(-30-j*2,9);g.fill();
    rect(10+j*2,-3,3,3,'#222a32');g.restore()
   }
  }else if(n===6){
   rect(20,69,316,5,'#9a9285');
   for(let j=0;j<12;j++){
    let x=27+j*25,y=80+r()*10;rect(x+7,72,1,23,'#ae9983');
    let c=['#5b3026','#2c2825','#584438','#7d3e32'][j%4];
    rect(x,y,18,76+r()*41,c);rect(x-4,y+6,25,60,c);rect(x+8,y,1,83,'#c4b5a467')
   }
  }else if(n){
   let colors=[['#a18d70','#bfb1a0','#765345','#988066'],['#ad5c34','#947545','#b09e70','#b89b5d'],['#6b4737','#905243','#60717c','#a48f72'],['#b3a687','#884033','#b57547','#6c7456']][n%4];
   for(let j=0;j<4;j++){
    const y=93+j*37,edge=n===1?68:102;
    for(let s of [0,w-edge]){
     rect(s,y+3,edge,3,'#756d60');
     for(let i=1;i<edge-5;){
      const a=7+r()*18,b=8+r()*19;
      rect(s+i,y-b,a,b,colors[~~(r()*4)]);rect(s+i+2,y-b+2,a*.56,2,'#e0d5ae89');if(j%2)rect(s+i+2,y-6,a*.6,3,'#30302a67');i+=a+2
     }
    }
   }
   for(let j=0;j<13;j++){let X=Math.round(r()*308),Y=202+r()*45;rect(X,Y,21+r()*24,8+r()*18,j%3?'#8a7860':'#5e5650')}
  }
  const glaze=g.createLinearGradient(0,0,100,h);glaze.addColorStop(0,'#b8cddb49');glaze.addColorStop(.54,'#c1d6e815');glaze.addColorStop(.558,'#92acc310');glaze.addColorStop(1,'#21272117');
  rect(0,0,w,h,glaze);grain(g,w,h,8,r)
 }),.237,true);
 atlas('mqBars',[1,1,216,144],['bars'],(g,w,h)=>{
  for(let i=0;i<18;i++){
   const x=7+i*12;g.fillStyle='#4f5655';g.fillRect(x,0,2.9,h);g.fillStyle='#d6d8cf';g.fillRect(x+1,0,1.9,h)
  }
  for(const y of [4,47,118,138]){g.fillStyle='#565c5b';g.fillRect(0,y,w,4);g.fillStyle='#caccbe';g.fillRect(0,y,w,2.3)}
 },{alphaTest:.39,side:T.DoubleSide});
 atlas('mqName',[2,2,768,117],['丰诚一品特产','大丰城中市场','海鲜  螃蟹  河鲜','豆腐商店'],(g,w,h,name,i)=>{
  g.font='bold 95px '+F;g.fillStyle='#3c3026';g.fillText(name,w*.5+1,h*.556,w-35);
  g.fillStyle=i===0?'#e0b24b':i===1?'#a05533':'#edeada';g.fillText(name,w*.5,h*.511,w-35)
 },{alphaTest:.371,side:T.DoubleSide});
 material('mqPan',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#eee9df';g.fillRect(0,0,w,h);
  for(let i=0;i<82;i++){
   const u=Math.pow(r(),2),L=10+r()*167;
   const a=g.createLinearGradient(0,0,0,L);a.addColorStop(0,'rgba(83,66,46,'+(.043+u*.136)+')');a.addColorStop(1,'#6a563900');
   g.fillStyle=a;g.fillRect(r()*w,0,1+r()*11,L)
  }grain(g,w,h,17,r)
 }),{shadow:false});
 material('mqRoll',canvas(160,288,(g,w,h)=>{
  for(let j=0;j<36;j++){const y=j*8;
   for(const [k,n,color]of [[0,8,'#dad9d1'],[0,1,'#8b8e89'],[1,1,'#b1b2aa'],[2,1,'#edece1'],[7,1,'#cbc9be']]){g.fillStyle=color;g.fillRect(0,y+k,w,n)}
  }grain(g,w,h,7,r)
 }),{shadow:false})
}
function grille(P,u,y,v,w,h){
 P.A('mqBars',0,u,y,v,w,h);
 P.B(u,y+h*.5,v-.17,w+.061,.051,.433,'#787c78','fine',true);
 for(let s of [-1,1]){
  P.B(u+s*w*.499,y,v-.143,.043,h,.323,'#989c95');
  P.B(u,y+s*h*.5,v,w+.061,.041,.04,'#9fa59c')
 }
}
function bayShop(P,u,w,index,stock,detail,top=2.895){
 const span=w-.154,h=top-.149,y=h*.5+.149,alum=index%3===1?'#a6a8a2':index%3===0?'#776553':'#5b6162';
 if(!detail){
  P.B(u,.083,.18,w+.037,.173,.422,'#a39688');
  P.B(u,.157,.279,w-.002,.045,.549,'#bfb7a6');
  P.B(u,top+.56,.041,w+.015,1.23,.096,'#5b5550','solid');
  for(let s of [-1,1])P.B(u+s*(w/2-.041),top*.51,.078,.085,top+.01,.231,index%4===0?'#836457':'#c4b69f');
  if(stock===-1)P.F(u,y,.103,span,h,'#d2d3cc','mqRoll');
  else{
   P.A('mqMerch',stock,u,y,.106,span,h);
   const spaced=w>2.9?.811:.658;
   for(const t of [-spaced,spaced])P.B(u+t,y,.133,.045,h,.052,alum);
   P.B(u,y,.127,.047,h,.041,alum);
   P.B(u,top-.374,.152,span,.063,.07,alum);
   if(index%3===2)P.B(u,1.218,.144,span-.06,.071,.063,'#954239')
  }
  P.B(u,top-.019,.2,w-.044,.078,.429,'#534d49','fine',true);
  return
 }
 if(stock===-1){
  P.B(u,.217,.136,w-.122,.099,.093,'#767872');
  P.B(u+.25,.377,.168,.237,.061,.064,'#6e716d');
  return
 }
 for(const s of [-1,1]){
  P.B(u+s*.091,1.199,.208,.022,.659,.029,chromeTint);
  for(let H of [.914,1.492])P.B(u+s*.091,H,.167,.024,.027,.09,'#868985')
 }
 P.B(u,top-.154,.246,span*.74,.035,.046,index%4===1?'#eddda1':'#cec4b5',index%4===1?'litDecor':'fine')
}
const chromeTint='#c5c6bb';
function sheeting(P,u,w,H,length,col,striped=false){
 const path=[[.105,H],[length*.47,H-.059],[length*.749,H-.119],[length*.928,H-.253],[length,H-.489],[length,H-.631]];
 const steps=striped?17:1,half=w/2;
 for(let i=0;i<steps;i++){
  const x=u-half+w*i/steps,X=u-half+w*(i+1)/steps;
  for(let j=1;j<path.length;j++){
   const [v,y]=path[j-1],[V,Y]=path[j];
   quad([P.P(x,Y,V),P.P(X,Y,V),P.P(X,y,v),P.P(x,y,v)],striped&&i%2?'#d9d9c7':col,'two')
  }
 }
 for(let j=0;j<path.length;j++){
  const [v,y]=path[j];P.L(u-half,y+.008,v,u+half,y+.008,v,.011,j===3?'#8d8980':'#b1afa0','fine',4)
 }
 for(let s of [-1,1])P.L(u+s*(half-.064),H-.743,.087,u+s*(half-.064),H-.343,length*.953,.021,'#7d8075')
}
function mantle(b,color,story=0){
 const {x,z,w,d,h}=b;
 box(x,h/2-.026,z,w,h+.052,d,color,'wall',4.88);
 box(x,h+.053,z,w+.22,.172,d+.21,'#b7ae9f');
 box(x,h+.155,z,w-.434,.076,d-.424,'#979284');
 box(x,.232,z,w+.105,.453,d+.113,'#9d9281','mqStone',1.58);
 plane(x,.023,z,w+4.4,d+4.47,'#fff','lowAO');
 if(story){
  let inc=(h-4.02)/story;
  for(let i=0;i<story;i++){
   const y=4.02+inc*(i+.5);
   for(let s of [-1,1])if(w>9.08)band(x,y,z+s*(d/2+.032),w-3.2,inc*.481,s<0?PI:0,4.22,'#b7c4c6')
  }
 }
}
// Two cream plaster roofs interleaved with the taller ends of red-tile
// housing. The shallow upper windows are partly hidden behind tall signs.
function eastWing(b,detail){
 const {x,z,w,d,h,n,type}=b,f=x-w/2,P=planar(f,z,-PI/2),unit=d/n;
 const high=type==='pink'||type==='eggs',story=high?4:1;
 const stock=type==='cream'?[2,1,1,6,6,2,-1,3,2,1,3,1,4]:type==='pink'?[-1,2,3]:type==='short'?[4,1,-1,-1,1]:[3,3,2,4,-1];
 const step=(h-4.08)/story;
 if(!detail){
  mantle(b,high?'#ded4bb':'#efe4d0');
  P.F(0,h*.5+.005,.016,d,h-.049,high?'#e8dfce':'#eee4d0','mqPan');
  P.B(0,3.165,.13,d+.084,type==='cream'?.442:.645,.49,type==='cream'?'#a15d56':'#ab8a78','fine',true);
  P.B(0,h-.041,.078,d+.178,.099,.212,'#bbb29d');
  if(type==='cream'){
   box(x+1.65,h+.604,z+4.41,5.22,1.208,3.59,'#eee3ce','wall',3);
   box(x+1.65,h+1.24,z+4.41,5.497,.095,3.851,'#a7a495');
   P.B(6.89,3.747,.674,5.47,.091,.121,'#a9a495')
  }
  if(high){
   const a=type==='pink'?1:-1;
   const Z=z+a*d*.5;
   for(let j=0;j<story;j++){
    const Y=4.09+(j+.5)*step;
    band(x,Y,Z+a*.04,w-1.13,1.866,a<0?PI:0,2.85,'#b3c4cb');
    box(x-.06,Y-1.266,Z+a*.123,w-.46,.679,.277,'#bc9481','mqWall',5.15)
   }
   for(let s of [-1,1]){
    const z0=z+s*d*.5;
    box(f-.096,h*.5+2.01,z0-s*.52,.2,h-4.02,1.02,'#cbab9a','wall',3.93);
    post(f-.197,z0-s*.152,3.91,h-3.71,.045,'#c6bfb0','fine',5)
   }
  }
  if(type==='pink'){
   const side=planar(f+1.37,z+d*.5);
   side.F(0,3.565,.094,2.89,1.319,'#1d6150');side.A('mqName',3,0,3.601,.113,2.74,.75)
  }
  for(let i=0;i<story;i++){
   band(x+w/2+.02,4.04+(i+.51)*step,z,d*.809,step*.45,PI/2,4.67,'#aabfc8')
  }
 }
 for(let i=0;i<n;i++){
  const u=d*.5-(i+.5)*unit;
  bayShop(P,u,unit,i,stock[i],detail,type==='cream'?2.966:2.877);
  if(!detail){
   for(let j=0;j<story;j++){
    if(high&&(i+3*j+2*n)%5===1)continue;
    const Y=high?4.145+(j+.5)*step:4.929;
    const W=high?(i%3===1?1.051:1.39):unit*.576,H=high?1.717:1.159;
    sash(P,i+j*5,u,Y,W,H,.053);
    if(high&&((j+i)%4===1||!j&&i===n-1)||!high&&i%4===2)grille(P,u,Y,.393,W+.249,H+.185);
    if(high&&j<2&&(i===0||i===n-2))cooler(P,u+unit*.296,Y-1.031)
   }
   if(type==='short'&&i===n-1)sheeting(P,u,unit-.045,2.913,1.267,'#576f87',true);
   if(type==='eggs'&&i>=2)sheeting(P,u,unit-.096,2.947,1.218,i===2?'#45739a':'#595288');
   if(type==='cream'&&i>=1&&i<=4)for(let k=0;k<2;k++){
    const at=u+(k-.5)*unit*.45;
    P.B(at,1.853,.168,.224,.235,.013,'#ad382c');
    P.F(at,1.853,.178,.085,.092,'#d4a94d')
   }
  }
 }
 if(type==='eggs'&&!detail){
  // White cloth hung between the vegetable stalls. Unequal corner
  // heights and sag give it a proper silhouette from the crossing.
  for(let j=0;j<8;j++){
   const edge=(i,n)=>P.P(i/8*6.71+.077,2.722-.167*n-.368*Math.sin(i*PI/8)-.031*i, .198+n*(1.859+.047*i));
   quad([edge(j,1),edge(j+1,1),edge(j+1,0),edge(j,0)],'#d2d1c5','two')
  }
 }
}
function laneArcade(i,detail){
 const q=laneElevations[i],{x,z,w,d,n}=q,P=planar(x+w/2,z,PI/2),h=14.3,unit=d/n;
 marketPaint();
 const stocks=i?[2,1,3,1,1,1,2,4,2,2,2,1,-1,4,1,1]:[2,3,2,4,4,1,2,1,4,1,1,0,4,2,2];
 if(!detail){
  P.B(0,9.153,.018,d-.024,10.273,.099,'#eee8e0','solid');
  P.F(0,9.153,.072,d-.024,10.273,'#f7f7ed','mqPan');
  P.B(0,4.106,.062,d+.15,.29,.293,'#846d56');
  P.B(0,4.251,.12,d+.07,.056,.329,'#d4d0c2');
  P.B(0,14.261,.114,d+.446,.173,.345,'#e4ddce');
  for(let s of [-1,1])P.B(s*(d*.5-.119),9.226,.116,.263,10.056,.276,'#deb879')
 }
 for(let k=0;k<n;k++){
  const u=unit*(k+.5)-d*.5;
  bayShop(P,u,unit,k,stocks[k],detail);
  if(!detail){
   for(let j=0;j<3;j++){
    const y=5.494+3.346*j,ww=unit*.59;
    sash(P,(k+j*3+6)%8,u,y,ww,1.807,.101);
    if(j===0&&((k+i)%4===1||(k+i)%5===2))grille(P,u,y,.506,ww+.153,1.865)
   }
   if(k%3===2||k%6===0)cooler(P,u-unit*.328,(i&&k===7)?5.746:4.719,.336);
   if(k===2&&!i)sheeting(P,u,unit-.084,2.97,1.061,'#4a726b',true);
   const t=u+unit*.5;
   if(k<n-1){
    P.B(t,9.21,.121,.267,10.029,.175,'#d5ad70');
    P.B(t+.128,9.21,.21,.043,10.05,.094,'#f1dfb2');
    if(k%2===1){
     P.L(t-.163,4.12,.251,t-.163,14.13,.251,.043,'#d6caba');
     const A=P.P(t-.152,14.25,.033),B=P.P(t-.152,14.992,.747),C=P.P(t-.152,14.25,1.028);
     quad([A,B,C],k%3?'#d4b171':'#e5c481','two');
     P.L(t-.152,14.231,.005,t-.152,14.264,1.052,.067,'#aa8857')
    }
   }
  }else if(k%6===2||k%7===5){
   // Small, irregular clothes rails behind and above the shop signs.
   P.L(u-unit*.279,5.838,.594,u+unit*.279,5.838,.594,.02,'#737b7a');
   for(let s of [-1,1])P.L(u+s*unit*.279,5.838,.594,u+s*unit*.279,5.838,.066,.018,'#787875');
   for(let j=0;j<4;j++){
    const tint=['#dedccd','#767482','#385165','#984b4c'][(k+j)%4],a=u+(j-1.5)*.342;
    P.B(a,5.498,.611,.283,.652-(j%3)*.065,.057,tint);
    if(j%3===1)P.B(a,5.71,.61,.414,.161,.061,tint)
   }
  }
 }
}
// White clad market with green-tinted curtain wall, a shallow bow above
// the older recessed lobby and the metal railing along the upper gallery.
function marketFront(b,detail){
 const {x,z,w,d}=b,P=planar(x-w/2,z,-PI/2);
 if(!detail){
  // Continuous upper shell, three full-depth ground runs and two returns.
  // The roof extends across the recesses; no black rectangle on a flat wall.
  const F=x-w/2;
  box(x,7.074,z,w,5.852,d,'#e4e5dc','wall',4.88);
  box(x,10.068,z,w+.211,.177,d+.216,'#c6beb1');
  box(x,10.166,z,w-.462,.055,d-.432,'#94958c');
  plane(x,.023,z,w+4.38,d+4.319,'#fff','lowAO');
  for(const [N,S,cut]of [[597.5,617.62,0],[617.62,622.24,2.92],[622.24,647.98,0],[647.98,652.46,3.47],[652.46,678.5,0]]){
   box(x+cut*.5,2.041,(S+N)*.5,w-cut,4.213,S-N,cut?'#767269':'#c7c3b5','wall',4.64);
   if(!cut)continue;
   const a=(N+S)/2-z;
   plane(F+cut*.5,.037,(N+S)/2,cut+.125,S-N,'#9f9a8d','slate',2.77);
   plane(F+cut*.5,.046,(N+S)/2,cut*1.772,S-N+1.059,'#fff','lowAO');
   P.B(a,4.102,-cut*.473,S-N,.164,cut+.18,'#a9a8a1','solid',true);
   for(let j=0;j<3;j++){
    const V=-.491-.915*j;
    P.B(a,3.968,V,1.563,.046,.168,'#777d7a','fine',true);
    P.B(a,3.933,V,1.475,.019,.119,'#e0dfbd','litDecor',true)
   }
   for(let s of [-1,1]){
    P.B(a+s*((S-N)*.5-.134),2.05,-.055,.262,4.103,.256,'#cdcabf','mqWall');
    P.B(a+s*((S-N)*.5-.143),1.084,-.049,.288,2.069,.296,'#667e83');
    P.B(a+s*((S-N)*.5-.114),3.04,-cut*.5,.163,.264,cut,'#a4a49a');
    const G=planar(F+cut*.5,s>0?S-.016:N+.016,s>0?PI:0);
    G.F(0,1.5,.031,cut-.053,2.869,'#5b6260','screenGlass');
    for(let j=-1;j<=1;j++)G.B(cut*.303*j,1.477,.077,.047,2.845,.052,'#a39f92');
    G.B(0,.419,.069,cut,.763,.107,'#827d70')
   }
   P.A('mqMerch',0,a,1.854,-cut+.032,S-N-.26,3.674);
   for(let j=-2;j<=2;j++)P.B(a+j*.788,1.628,-cut+.079,.06,3.268,.075,'#999888');
   P.B(a,2.777,-cut+.094,S-N-.13,.072,.109,'#928f81');
   P.B(a,1.172,-cut+.125,S-N-.174,.066,.031,'#86483a');
   P.B(a,.084,-cut+.109,S-N-.153,.171,.178,'#a9a396');
   P.B(a,3.48,-.173,S-N-.064,.604,.286,'#54534b');
   P.B(a,3.483,-.021,S-N-.263,.127,.032,'#767b6c')
  }
  P.B(0,7.108,.063,d,5.765,.135,'#eaeae2','solid');
  P.B(0,9.886,.264,d+.11,.366,.714,'#d0d1c8');
  P.B(0,4.288,.143,d+.098,.381,.363,'#d1d0c5');
  for(const [a,b]of [[597.69,635.838],[636.19,644.32],[655.77,669.23]]){
   const count=a===597.69?5:Math.round((b-a)/4.34),unit=(b-a)/count;
   if(a===597.69){
    P.B((a+b)*.5-z,4.405,.522,b-a+.331,.227,1.139,'#cacdc6','solid',true);
    P.B((a+b)*.5-z,9.268,.498,b-a+.167,1.175,1.021,'#e3e7e0','solid',true)
   }
   for(let j=0;j<count;j++){
    const u=(j+.5)*unit+a-z;
    if(a===597.69){
     P.F(u,6.704,1.005,unit-.127,4.447,'#9fced2','screenGlass');
     P.B(u-unit*.5,6.773,1.009,.169,4.796,.293,'#e7e8df');
     for(let n=-1;n<=1;n++)P.B(u+n*unit*.25,6.764,1.046,.036,4.527,.061,'#647a7b');
     for(let Y of [5.936,6.372,7.832])P.B(u,Y,1.051,unit-.136,.042,.074,'#738d8e');
     if(j===count-1)P.B(u+unit*.5,6.853,.518,.252,4.89,1.128,'#dadcd3')
    }else{
     P.B(u,6.941,.153,unit-.092,4.367,.083,'#807f76');
     P.A('jnSash',(j+5)%8,u,6.627,.206,unit-.39,3.114);
     P.B(u,4.653,.347,unit,.555,.636,'#e2e4dc');
     P.B(u-unit*.5,6.942,.443,.183,4.541,.785,'#eeeae3');
     P.B(u,5.92,.788,unit,.063,.056,'#adb3ae');P.B(u,5.798,.788,unit,.035,.032,'#ced1c8');
     for(let i=0;i<14;i++)P.B(u+((i+.5)/14-.5)*unit,5.4,.777,.023,.992,.029,'#abaea8')
    }
   }
  }
  for(let j=0;j<18;j++){
   const pt=(k,y,v=0)=>{
    const a=-PI*.5+k*PI/18;return P.P(12.01+5.81*Math.sin(a),y,.126+Math.cos(a)*(2.749+v))
   };
   const band=(l,h,col,m='solid',v=0)=>{
    quad([pt(j,l,v),pt(j+1,l,v),pt(j+1,h,v),pt(j,h,v)],col,m)
   };
   band(4.318,4.656,'#c4c9bf');band(4.663,9.825,'#a0c8c6','screenGlass');band(9.823,10.191,'#dadbd0');
   for(const y of [4.29,4.677,6.123,7.997,9.824])band(y,y+.048,'#777d78','fine',.046);
   beam(pt(j,4.618,.029),pt(j,9.839,.029),.025,.025,'#929893','fine',4);
   quad([pt(j,4.313),P.P(12.01,4.313,.076),pt(j+1,4.313)],'#abaea6','two')
  }
  const stair=619.93-z;
  P.B(stair,3.327,.179,4.447,1.463,.31,'#bcb39e');
  P.B(stair,3.327,.354,4.284,1.289,.057,'#302d2a');
  for(let i=0;i<8;i++){
   const Y=.205+i*.158,V=-.096-i*.237;
   P.B(stair+1.011,Y*.5,V,1.77,Y,.243,'#8b8276');
   P.B(stair+1.011,Y+.017,V,1.787,.036,.251,'#b8ac99')
  }
  for(let s of [-1,1]){
   const u=stair+1.011+s*.846;
   P.L(u,1.024,-.109,u,2.159,-1.855,.036,'#aeb3ac');
   for(let k=0;k<4;k++)P.L(u,.183+.359*k,-.121-.541*k,u,1.033+.351*k,-.121-.541*k,.024,'#b3b7b7')
  }
  for(let a of [648.234,652.231])cooler(P,a-z,2.974,.353);
  // South return shown in the two oblique views across the open lane.
  const Z=z+d*.5,S=planar(x,Z);
  S.B(0,4.286,.24,w+.156,.424,.612,'#d1d2c7');
  for(let i=0;i<6;i++){
   const u=w*((i+.5)/6-.5);
   S.B(u-2.25,2.224,.175,.417,4.441,.438,'#bebcb1');
   S.F(u,2.066,.063,4.03,3.951,'#393e3d','screenGlass');
   S.B(u-.064,5.316,.13,4.519,1.617,.292,'#d2d5cd');
   if(i<2||i>3)S.A('jnSash',i+1,u,7.308,.093,3.59,2.321)
  }
  S.B(0,7.016,.471,9.743,5.441,.975,'#e3e3d6');
  S.F(0,7.012,.982,9.333,5.129,'#94b6b0','screenGlass');
  for(let j=-3;j<=3;j++)S.B(j*1.28,7.024,1.051,.044,5.184,.084,'#7a837f');
  S.B(0,3.898,.635,9.319,.974,.612,'#82a7af');
  for(let i=0;i<4;i++)S.B(i*2.296-3.43,3.91,.967,2.213,.043,.049,'#cedeae');
  // East end closes against the existing rear buildings, no fabricated
  // row of businesses behind the public west front.
  band(x+w/2+.063,7.319,z,d-4.968,2.177,PI/2,4.62,'#a0b5b7');
 }
 for(let n=9;n<=30;n++){
  const u=marketDoor(n)-z,shutter=[13,14,24,25,27,28].includes(n);
  bayShop(P,u,marketPitch(n),n,shutter?-1:n%4,detail,2.645)
 }
 if(detail)for(let n of [12,16,19,20,21,25,29]){
  const u=marketDoor(n)-z;
  P.B(u,3.99,.406,.255,.06,.203,'#5a5850');
  P.L(u,3.966,.325,u,4.227,.694,.022,'#51534e');
  P.B(u,4.212,.749,.266,.105,.154,'#646765');
  P.B(u,4.157,.712,.181,.018,.095,'#eee7ce','litDecor',true)
 }
}
function podium(b,detail){
 if(detail)return;
 const {x,z,w,d,h}=b,P=planar(x+w/2,z,PI/2);
 box(x,h*.5,z,w,h,d,'#ae8e87','mqWall',4.62);
 box(x,h+.049,z,w+.153,.151,d+.166,'#917c73');
 for(let side of [-1,1]){
  const Z=z+side*d/2;
  for(let j=0;j<4;j++)band(x,5.831+j*3.65,Z+side*.044,w-3.17,1.856,side>0?0:PI,4.463,'#92adba');
  for(let j=0;j<6;j++)box(x-w/2+4.1+11.8*j,9.88,Z+side*.05,.679,19.771,.131,'#b8998a','mqWall',4.75);
 }
 for(let j=0;j<5;j++){
  const H=2.56+j*3.56;
  for(let [u,W]of [[-7.5,1.556],[-2.799,1.101],[-.547,1.217],[2.17,1.117],[5.39,.937],[7.483,.94]]){
   if(!j&&u>-.64)continue;
   if(u===-7.5&&j===2)continue;
   const small=u===-2.799,Y=H+(small?.452:0);
   P.B(u,Y,.032,W+.117,small?1.148:1.73,.101,'#725f59');
   P.A('jnSash',(j+2+~~(u+8))%8,u,Y,.099,W,small?.928:1.523);
   if(u>4&&j===1)grille(P,u,Y,.313,W+.077,1.59)
  }
 }
 P.B(-7.683,1.288,.115,2.38,2.588,.257,'#878883');
 P.B(-7.683,1.28,.272,.053,2.583,.028,'#55534d');
 for(let u of [-7.652,-1.721]){
  P.B(u,3.292,.371,4.47,.126,.81,'#7f746c','fine',true);
  for(let k of [-1,0,1])if(k||u>-6)cooler(P,u+k*1.407,3.714,.353)
 }
 for(let [u,Y]of [[-3.47,8.068],[.485,12.341],[-.177,15.645],[-5.703,11.813]])cooler(P,u,Y,.289);
 P.B(-1.82,1.227,.023,3.957,2.46,.199,'#46352b');
 P.A('mqMerch',0,-1.82,1.245,.129,3.671,2.343);
 P.B(-1.82,1.897,.138,3.673,.041,.04,'#806753');
 for(let s of [-1,1])P.B(-1.82+s*.087,1.086,.202,.034,.551,.031,'#cac1a9');
 // Cobalt side shop, dark fish display and sign scaffolding facing east.
 const c=5.008,blue='#1d447d';
 P.B(c,1.513,.178,8.66,3.026,.628,blue);
 P.B(c,3.867,.306,8.719,1.821,.677,blue,'fine',true);
 P.B(c,1.358,.506,1.903,2.708,.058,'#192635');
 P.A('mqMerch',0,c,1.241,.57,1.847,2.411);
 P.B(c,.132,.584,2.15,.227,.439,'#5f5c51');
 for(let s of [-1,1]){
  P.A('mqMerch',5,c+s*2.598,1.813,.516,2.369,1.562);
  P.B(c+s*2.598,1.036,.508,2.376,.057,.064,'#2c3435');
  P.B(c+s*2.598,2.607,.51,2.41,.067,.067,'#1e374d')
 }
 P.B(c,2.738,.538,2.878,.245,.103,'#271a18');P.B(c,2.739,.597,2.833,.033,.014,'#e54232','litDecor');
 for(let i=0;i<=5;i++){
  const u=c-3.128+i*1.226;
  P.L(u,4.725,.455,u,5.83,.466,.019,'#494c49');P.L(u,5.35,.453,u,4.748,.054,.023,'#454a49')
 }
 P.A('mqName',0,c,5.489,.589,7.257,.991)
}
function finalWest(b,detail,type){
 const {x,z,w,d,h}=b,P=planar(x+w/2,z,PI/2);
 if(!detail){
  mantle(b,type==='dry'?'#d9d8cf':'#e2dac7',2);
  if(type==='dry'){
   for(let j=0;j<3;j++){
    for(let i=0;i<2;i++)sash(P,j*2+i,4*(j-1),5.516+i*3.49,1.984,1.798,.095);
    if(j===0||j===2)grille(P,4*(j-1),8.99,.359,2.133,1.912)
   }
   for(let s of [-1,1])P.B(s*5.755,7.572,.185,.474,7.315,.392,'#d0ba81');
   P.B(0,6.859,.14,d,.139,.259,'#cba36a')
  }else{
   // Suspended curved glass ribbon. Only the overhanging upper storey
   // bows out into the street. The ground edge stays on the mapped wall.
   for(let j=0;j<15;j++){
    const pt=(k,y,v=0)=>P.P(-9+d*k/15,y,.075+Math.sin(PI*k/15)*1.188+v);
    for(const [l,H,t,c,m]of [[3.367,5.16,.028,'#e0d5c4','mqWall'],[5.16,7.425,.033,'#a5b9c4','screenGlass'],[7.425,8.85,.05,'#e4e3da','solid']]){
     quad([pt(j,l,t),pt(j+1,l,t),pt(j+1,H,t),pt(j,H,t)],c,m)
    }
    P.B(-9+d*j/15,6.34,.144+Math.sin(PI*j/15)*1.188,.047,2.418,.079,'#856e54');
    if(j>7){
     const Y=4.129,v=.239+Math.sin(PI*j/15)*1.188;
     P.B(-9+d*j/15,Y,v,.059,1.832,.103,'#7e6654');
     P.L(-9+d*j/15,Y+.882,v,-9+d*(j+1)/15,Y-.854,.239+Math.sin(PI*(j+1)/15)*1.188,.017,'#776054')
    }
   }
   for(let s of [-1,1])P.B(-4.45+s*3.43,1.475,.299,.338,2.96,.495,'#973735')
  }
 }
 if(type==='dry')for(let k=0;k<3;k++)bayShop(P,4*(k-1),4,k,k+1,detail);
 else for(let k=0;k<5;k++)bayShop(P,3.6*(k-2),3.6,2+k,k===4?-1:k<2?1:0,detail)
}
function laneHouse(b,detail,type=b.type){
 paint();marketPaint();
 if(type==='podium')podium(b,detail);
 else if(type==='market')marketFront(b,detail);
 else if(type==='dry'||type==='round')finalWest(b,detail,type);
 else eastWing(b,detail)
}
function canopy(x,z,r,C,D){
 const H=.017+Math.max(.019,pavementHeight(x,z)),Y=2.406+H;
 post(x,z,H,Y-H,.026,'#787c7d','fine',6);post(x,z,H,.084,.178,'#8a8a80','fine',7);
 for(let j=0;j<8;j++){
  const A=j*PI/4+.067,B=A+PI/4;
  const pt=(a,u,h)=>[x+r*u*Math.cos(a),Y+h,z+r*u*Math.sin(a)],t=j%2?C:D;
  quad([pt(A,1,-.461),pt(B,1,-.461),pt(B,.693,-.215),pt(A,.693,-.215)],t,'two');
  quad([pt(A,.693,-.215),pt(B,.693,-.215),[x,Y,z]],t,'two');
  const mid=[(Math.cos(A)+Math.cos(B))*.5*r+x,Y-.604,(Math.sin(A)+Math.sin(B))*.5*r+z];
  quad([pt(A,1,-.461),pt(A,1,-.557),mid,pt(B,1,-.461)],t,'two');
  quad([pt(B,1,-.461),mid,pt(B,1,-.557)],t,'two');
  beam(pt(A,1,-.479),pt(A,.69,-.229),.009,.009,'#ada791','fine',4);
  beam(pt(A,.69,-.229),[x,Y-.016,z],.009,.009,'#a39b86','fine',4)
 }
 post(x,z,Y-.013,.109,.041,'#6a675e','fine',6);
 oval(x,H-.012,z,r*1.161,r*1.164,'#fff','lowAO',10)
}
const totePaint=['#41687a','#a84134','#62714b','#ab8560','#ad875c','#638b92','#d1ccc0','#987951'];
function stockpile([x,z,n,style],i,detail){
 const r=seeded(14883+i*377),H=Math.max(.026,pavementHeight(x,z));
 const east=x>2882;
 for(let k=0;k<n;k++){
  const Z=z+(k-(n-1)*.5)*.517;
  let base=H+.01,count=1+~~(r()*(style===2?4:3)),paint=totePaint[(3*i+2*k)%8];
  for(let j=0;j<count;j++){
   const X=x+r()*.05-.025,Y=style===2?.175:.247+r()*.097,w=.598+r()*.055,d=.437+r()*.062;
   const fill=style===0||style===1&&j===0,clr=fill?j%2?'#af8558':'#c39b6f':paint;
   if(!detail){
    box(X,base+Y*.5,Z,w,Y,d,clr,'fine');
    box(X,base+Y-.025,Z,w+.027,.04,d+.026,shade(clr,1.085),'fine');
    if(fill){
     box(X,base+Y+.002,Z,.067,.009,d+.013,'#e3c798','fine');
     face(X+(east?-.505:.505)*w,base+Y*.58,Z,d*.303,Y*.37,'#eee3cb','fine',east?-PI/2:PI/2)
    }else{
     box(X,base+Y+.001,Z,w-.042,.01,d-.044,shade(clr,.569),'fine');
     if(j===count-1&&style===3){
      const green=['#527337','#7c944c','#a2b757','#788c47','#bea253','#8d9d51'];
      for(let a=0;a<12;a++){
       const X0=X+(a%4-1.5)*.137,Z0=Z+(~~(a/4)-1)*.134,c=green[(a+i)%6];
       beam([X0,base+Y-.015,Z0],[X0+.011,base+Y+.077,Z0],.062,.049,c,'fine',5);
       oval(X0+.011,base+Y+.079,Z0,.049,.05,shade(c,1.26),'fine',5)
      }
     }
    }
   }else if(!fill){
    let edge=X+w*.505*(east?-1:1);
    for(let n=-2;n<=2;n++)face(edge,base+Y*.492,Z+.069*n,.039,.067,shade(clr,.48),'fine',east?-PI/2:PI/2)
   }
   base+=Y+.01
  }
  if(!detail){
   plane(x,H+.003,Z,.885,.71,'#fff','lowAO');
   if(style===2&&k===1){
    // The tall piles of stacked plastic basins are conspicuous in both
    // views of the commercial street mouth.
    for(let l=0;l<6;l++){
     const y=base+l*.054;
     beam([x,y,Z],[x,y+.089,Z],.136,.174,l>3?'#d9d3c7':'#41768e','fine',9)
    }
    oval(x,base+.359,Z,.175,.175,'#dbd9c9','fine',9);oval(x,base+.361,Z,.151,.151,'#787c75','fine',9)
   }
  }
 }
}
function treeBox(s,z){
 const x=laneX(z)+s*4.715,h=pavementHeight(x,z),seed=Math.round(z*13);
 box(x,h+.143,z,1.087,.291,1.193,'#3a3a37','mqStone',1.88);
 box(x,h+.291,z,1.134,.038,1.237,'#4f4e4a','fine');
 plane(x,h+.312,z,.961,1.051,'#77654f','slate',1.14);
 livingTree(x,z,5.83+(seed%4)*.197,1.649+(seed%3)*.137,seed%8,seed%3?'#bdd08d':'#a9c88b','street',h+.314,false,.012);
 post(x,z,h+.312,1.059,.118,'#c6c6bb','fine',7)
}
function laneLamp(s,z){
 const x=laneX(z)+s*4.433,h=pavementHeight(x,z),C='#32504a';
 post(x,z,h,4.905,.066,C,'fine',7);
 post(x,z,h,.319,.093,'#555952','fine',7);
 let prev=[x,h+4.881,z];
 for(let j=1;j<=12;j++){
  const a=j*PI*.714/12,now=[x-s*(1-Math.cos(a))*.797,h+4.88+.782*Math.sin(a),z];
  beam(prev,now,.043,.043,C,'fine',5);prev=now
 }
 const X=prev[0],Y=prev[1];
 beam(prev,[X,Y-.128,z],.078,.258,C,'fine',10);
 beam([X,Y-.128,z],[X,Y-.174,z],.257,.21,'#556663','fine',10);
 beam([X,Y-.17,z],[X,Y-.211,z],.192,.136,'#f2e5bd','litDecor',8)
}
function laneStreet(i,detail){
 const [lo,hi]=laneSets[i],inside=z=>z>=lo&&z<hi;
 marketPaint();
 if(!detail){
  for(const [s,z]of laneTrees)if(inside(z))treeBox(s,z);
  for(const [s,z]of laneLights)if(inside(z))laneLamp(s,z);
  for(const [x,z]of streetBalls)if(inside(z))stoneBall(x,z);
  for(let [j,[x,z,a]]of twoWheels.entries())if(inside(z))commuter(x,z,a,392+j*7);
  for(const [j,q]of freight.entries())if(inside(q[1]))cargoBike(q,j);
  for(const q of linen)if(inside(q[1]))canopy(...q);
  // Paved aprons extend only to the toe of the raised kerb. The two narrow
  // eastward openings and western entrances are not vehicle links.
  for(let s of [-1,1]){
   const z=(lo+hi)*.5,w=s<0?(i===0?13.84:i===1?10.78:8.358):i>=5?5.824:3.125;
   const x=laneX(z)+s*(5.682+w/2);
   plane(x,.016,z,w,hi-lo+.011,'#cec9bd','walk',5.81);
   for(let j=0;j<(hi-lo)/.975;j++){
    const z1=lo+j*.975;
    if(z1>hi-.49||z1<617||z1>791||Math.abs(z1-753.21)<2.3||Math.abs(z1-711.11)<3.34||Math.abs(z1-639.74)<3.46||z1>676.31&&z1<701.651)continue;
    const X=laneX(z1)+s*6.26;
    plane(X+s*.423,.025,z1,1.244,.041,'#d6d3c0','linePaint')
   }
  }
  if(inside(753.2)){
   plane(2913.18,.031,753.2,51.42,3.547,'#aeaea7','street',5.52);
   plane(2888.32,.026,753.22,3.236,3.40,'#aaaba2','street',5.51)
  }
  if(inside(692.87)){
   plane(2905.66,.022,690.07,36.976,23.18,'#d2cfc1','walk',5.51);
   plane(2906.42,.032,690.47,38.38,7.74,'#b9b6af','street',5.7)
  }
  if(inside(769.59))plane(2861.86,.026,769.55,31.696,3.989,'#beb8ab','walk',5.04);
  if(inside(639.74))plane(2842.51,.026,639.75,71.184,5.483,'#bebbb4','walk',4.956);
  if(inside(622.57))plane(2842.37,.027,622.51,70.124,4.975,'#bebbb4','walk',4.856)
 }
 for(let [j,q]of crates.entries())if(inside(q[1]))stockpile(q,j,detail)
}
