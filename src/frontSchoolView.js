// Opposite the high school on Xingfu West Street. All lettering, tile,
// planting, railwork and glazing below are built locally. No photo textures.
// See research/civic/schoolGate/README.md for views and limitations.
import {PI,seeded} from './layout.js';
import {T,box,face,quad,plane,post,beam,strip,material,canvas,grain,mats,shade,textMat} from './gfx.js';
import {streets,register} from './town.js';
import {frontSchoolBlocks,frontSchoolPonds,frontSchoolCrossings} from './frontSchoolPlan.js';
import {livingTree} from './foliage.js';
import {motorBody} from './motors.js';
import {planar} from './streetLife.js';
import {pavementHeight} from './kerbs.js';
const chalk='#e6deca',iron='#40413e',gold='#b19051',line='#e8e1cb';
const balls=[39.58,41.54,43.52,45.52,47.49,49.46,56.33,58.31,60.28,62.25,64.22,66.19,68.16,70.13,72.1,74.07,76.04,78.01];
const lampX=[-123.61,-80.3,-34.27,13.27,86.84,127.86];
const lampZ=[72.82,111.51,150.21,188.92,227.59];
const colors=['#eeede8','#f0f1f0','#303945','#d2d5ce','#933c34','#434948'];
const cars=[[25.5,81.2,0],[28.3,81.2,0],[36.52,81.2,0],[45.1,87.4,PI],[78.2,86.3,PI],[92.13,86.3,PI]];
for(let i=0;i<13;i++)if(i!==3&&i!==8)cars.push([50.24,98.82+3.26*i,1.195]);
const shelterRows=[[-3.47,79.82,46.68,7.12,0],[-3.47,90.08,46.68,7.12,0],[36.67,117.81,37.95,6.05,PI/2],[113.71,79.26,35.26,6.43,0]];
function obstacle(x,z,w,d,h=2,outline){register('buildings',{x,z,w,d,h,outline},x,z,w*.5+2,d*.5+2)}
function disc(x,z,r=.159,reserve=false){register('trees',{x,z,r,reserve},x,z,2.59,2.59)}
// Keep these samples strictly on the two local walkways. Reservations
// suppress random street planting only. They do not close a walking path.
function reserve(x,z){disc(x,z,.1,true)}
function preparePaint(){
 if(mats.fsgName)return;
 textMat('fsgName','大丰区实验初级中学',{w:1536,h:184,size:133,fg:'#edc986',stroke:'#805026',font:'KaiTi,STKaiti,"楷体",serif',weight:700});
 const r=seeded(864013);
 material('fsgStone',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#8c4d43';g.fillRect(0,0,w,h);
  for(let i=0;i<4400;i++){
   const k=r();g.fillStyle=k<.43?'#3128244d':k<.81?'#dbb3902d':'#49271d34';g.fillRect(r()*w,r()*h,1.5+r()*1.8,1.2+r()*2)
  }grain(g,w,h,21,r)
 }));
 material('fsgRail',canvas(384,152,(g,w,h)=>{
  for(let i=0;i<23;i++){
   const u=8+i*w/23;g.fillStyle='#242b2d';g.fillRect(u-1.5,5,3.5,h-5);
   g.fillStyle='#797c72';g.fillRect(u-1.5,6,1,h-7);
   g.fillStyle='#282f30';g.beginPath();g.moveTo(u,0);g.lineTo(u+4,11);g.lineTo(u-4,11);g.fill()
  }
  for(const y of [14,34,131,148]){g.fillStyle='#2c3333';g.fillRect(0,y,w,4);g.fillStyle='#767e75';g.fillRect(0,y,w,1)}
 }),{side:T.DoubleSide,shadow:false,alphaTest:.34});
 material('fsgPoster',canvas(632,248,(g,w,h)=>{
  const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#86b1c8');k.addColorStop(.61,'#eae9d2');k.addColorStop(1,'#9fb387');
  g.fillStyle=k;g.fillRect(0,0,w,h);
  for(let j=0;j<3;j++){
   g.fillStyle=['#819c93','#668d76','#397866'][j];g.beginPath();g.moveTo(0,h);
   for(let i=0;i<10;i++)g.lineTo(i*76,134+j*28+22*r());g.lineTo(w,h);g.fill()
  }
  for(let j=0;j<90;j++){g.fillStyle=j%2?'#c66f51':'#f5d491';g.fillRect(w*r(),h-20-24*r(),2+r()*6,2+r()*3)}
  grain(g,w,h,8,r)
 }),{wrap:false,shadow:false});
 material('fsgPanels',canvas(384,256,(g,w,h)=>{
  g.fillStyle='#53697a';g.fillRect(0,0,w,h);
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   const x=i*64,y=j*128;g.fillStyle=r()<.4?'#263b50':'#213349';g.fillRect(x+1,y+1,62,126);
   g.fillStyle='#94b5cb39';for(let a=0;a<6;a++)g.fillRect(x+5+a*11,y+2,.6,123);
   for(let a=0;a<10;a++)g.fillRect(x+1,y+7+a*12,62,.65)
  }grain(g,w,h,7,r)
 }),{side:T.DoubleSide});
}
const fences=[[-145.39,73.78,41.71,73.78],[76.29,73.78,155.53,73.78],[155.53,73.78,158.38,77.91],[158.38,77.91,155.81,251.14]];
function logLine(a,b,X,Z,width,height){
 const L=Math.hypot(X-a,Z-b),u=(Z-b)*width/(2*L),v=(a-X)*width/(2*L);
 const corners=[[a+u,b+v],[X+u,Z+v],[X-u,Z-v],[a-u,b-v]];
 const x=(a+X)/2,z=(b+Z)/2,w=Math.abs(X-a)+Math.abs(2*u),d=Math.abs(Z-b)+Math.abs(2*v);
 register('buildings',{x,z,w,d,h:height,outline:corners,climbSurface:'rail',crest:2.06},x,z,w*.5+2,d*.5+2)
}
export function initFrontSchool(entry){
 const e=streets[12];if(e?.id!=='幸福西大街')throw Error('Check Xingfu West Street before moving the school apron');
 const t=x=>(x-e.a.x)/e.u;
 const [west,east]=frontSchoolCrossings;
 // Both end cuts are a geometric match for the rail collision. Maintain a
 // passable middle for old save positions and keep all unrelated cuts.
 e.crossings=e.crossings.filter(v=>Math.abs(e.point(v).x)>1.1&&!frontSchoolCrossings.some(x=>Math.abs(e.point(v).x-x)<.1));
 e.crossings.push(t(west),t(east));
 const left=t(west-5.2),right=t(east+5.2);
 e.medians=e.medians.flatMap(([a,b])=>{
  if(b<=left||a>=right)return [[a,b]];
  const parts=[];
  if(a<left)parts.push([a,left]);
  if(b>right)parts.push([right,b]);
  return parts
 });
 e.medians.push([t(west+4.96),t(-6.1)],[t(6.1),t(east-4.94)]);
 e.medians.sort((a,b)=>a[0]-b[0]);
 const add=(x,z,type,v)=>{const c=entry(x,z);(c.frontSchool??=[]).push({type,v})};
 for(const b of frontSchoolBlocks)add(b.x,b.z,'building',b);
 add(55,54,'entrance');add(40,25,'paint');add(60,113,'forecourt');add(-157,58,'channel');
 for(const [x,z,w,d,a]of shelterRows){
  const {P}=planar(x,z,a),count=Math.round(w/4.45);
  add(x,z,'shelter',{x,z,w,d,a,count});
  // Keep the open aisle between the posts; the roof is above eye level.
  for(let i=0;i<=count;i++)for(let s of [-1,1]){
   const [X,,Z]=P(w*(i/count-.5),0,s*(d*.5-.26));disc(X,Z,.093)
  }
 }
 for(let i=0;i<cars.length;i++){
  const [x,z,a]=cars[i],u=1.94*Math.abs(Math.cos(a))+4.42*Math.abs(Math.sin(a)),d=1.94*Math.abs(Math.sin(a))+4.42*Math.abs(Math.cos(a));
  obstacle(x,z,u,d,1.61);add(x,z,'car',i)
 }
 for(const f of fences){logLine(...f,.35,1.91);add(f[0]*.5+f[2]*.5,f[1]*.5+f[3]*.5,'fence',f)}
 for(const x of balls)disc(x,55.71,.303);
 for(const [x,z,w,d,h]of [[58.76,74.29,13.72,.41,1.64],[56.22,67.69,.223,12.76,.76],[41.97,64.14,1.12,16.44,.55],[77.37,64.14,1.12,16.44,.55],[-157.28,54.22,16.72,.41,.96]])obstacle(x,z,w,d,h);
 for(let x=-176.02;x<=160.12;x+=2.53)for(const z of [41.22,43.14,46.18,48.88,51.43,54.01])reserve(x,z);
 for(let z=69;z<237;z+=2.74)for(const x of [160.72,164.15,166.89,169.42,171.78,174.2])reserve(x,z);
 for(let x=35;x<80;x+=2.5)for(let z=55;z<75;z+=2.71)reserve(x,z);
 for(let i=0;i<2;i++)add(i?116:-55,47,'green',i);
 for(let i=0;i<3;i++)add(167,90+i*57,'east',i);
 for(const x of lampX)disc(x,51.79,.165);
 for(const z of lampZ)disc(168.27,z,.188);
 for(let k=0;k<frontSchoolPonds.length;k++)add(k?-158:-72,164,'pond',k);
 const rng=seeded(9523),colors=['#b6bd97','#afbf94','#c2cba6','#b7c995','#bacb9f','#a9b19c'];
 function tree(x,z,h,R,kind='back',y=0,slim=false){
  disc(x,z,.174);add(x,z,'tree',[x,z,h,R,rng()*PI,colors[~~(colors.length*rng())],kind,y,slim])
 }
 // Openings track the two crossings. Leave a continuous pedestrian route
 // on the south service path, separate from the main kerb and the tree beds.
 for(const [a,b]of [[-144.1,-25.58],[-15.68,29.04],[82.52,149.6]]){
  for(let x=a+2.71;x<b;x+=8.51+rng()*1.5){
   const h=6.95+rng()*2.41;
   tree(x,41.26,h,h*.388,'setback',pavementHeight(x,41.26))
  }
 }
 for(const [a,b]of [[-143.71,36.5],[81.83,151.57]])for(let x=a+1;x<b;x+=6.42+1.51*rng()){
  const h=8.66+rng()*3.427;
  tree(x,56.42+rng()*1.33,h,h*.408,'setback',.09);
  tree(x+1.94,63.64+rng()*2.73,h+2.76,5.89,'back');
  if(x<15||x>84)tree(x+1.1,70.02+rng()*1.28,h+1.55,5.53,'back')
 }
 for(let z=68.3;z<240;z+=7.412+rng()*2.32){
  const h=9+rng()*3.58;
  tree(162.67+rng()*2.74,z,h,h*.416,'setback',.07,z<73);
  tree(155.81-rng()*3.82,z+3,h+2.23,h*.424);
  tree(147.47-rng()*3.18,z+5.27,h+1.17,4.31)
 }
 for(const s of [-1,1])for(let j=0;j<8;j++)tree(59.48+s*5.66,90.4+j*7.35,7.16+rng()*1.49,3.11,'setback');
 for(let x=74;x<140;x+=8.2)for(let z=96;z<143;z+=9.13)tree(x+1.31*rng(),z+rng(),4.6+rng()*2.19,1.77+rng()*.61);
 for(let z=106;z<235;z+=9.46)tree(-3.83+rng()*4.4,z,9+rng()*4,4.7);
 for(let i=0;i<22;i++)tree(-144.54+1.98*rng(),83.05+i*8.917,10.11+2.12*rng(),3.1,'back',0,true)
}
function hip(x,z,w,d,y,R,tag=false){
 const side=Math.max(.14,(w-d)*.5),a=w/2,b=d/2;
 const col=tag?'#d1ac9d':'#ead0b4';
 for(let s of [-1,1]){
  const p=[x-a,y,z+b*s],q=[x+a,y,z+b*s],r=[x+side,y+R,z],t=[x-side,y+R,z];
  quad([p,q,r,t],col,'tile',[0,0,w/3.74,0,(a+side)/3.74,b/2.58,(a-side)/3.74,b/2.58],[0,.93,s*.379]);
  quad([[x+s*a,y,z-b],[x+s*a,y,z+b],[x+s*side,y+R,z]],col,'tile',[0,0,d/3.74,0,b/3.74,b/2.58],[s*.368,.93,0]);
  for(let k of [-1,1])beam([x+s*side,y+R+.045,z],[x+s*a,y+.046,z+b*k],.093,.091,'#a45841','fine',6);
  box(x,y-.058,z+b*s,w+.047,.155,.208,'#adaba2','fine');
  box(x+s*a,y-.058,z,.184,.155,d+.064,'#aeafa5','fine')
 }
 box(x,y+R+.038,z,side*2+.115,.137,.215,'#a45641','fine');
 box(x,y-.171,z,w-.02,.178,d-.04,'#ece1c8')
}
function glazing(x,y,z,w,h,a,n,detail=false){
 const {F,B}=planar(x,z,a);
 if(!detail){
  F(0,y,.028,w+.16,h+.157,'#777a76');
  face(x+Math.sin(a)*.053,y,z+Math.cos(a)*.053,w,h,'#bbd1d8','screenGlass',a,n,1);
  B(0,y-h*.5-.036,.093,w+.26,.069,.26,'#d3c8b5')
 }else{
  for(let j=0;j<=n;j++)B(w*(j/n-.5),y,.084,.064,h+.061,.089,'#dcd7c7');
  B(0,y+h*.319,.076,w,.041,.069,'#dbd6c7')
 }
}
function schoolShell(b,detail){
 const {type,x,z,w,d,h,hip:R,stories:n}=b;
 if(type==='wall'){
  if(!detail){
   box(x,.256,z,w+.37,.54,d+.342,'#493834');
   box(x,1.384,z,w,2.127,d,'#b68773','fsgStone',1.648);
   box(x,2.467,z,w+.027,.052,d+.077,'#8e5949');
   face(x,1.574,z-d*.5-.016,w-.896,1.017,'#fff','fsgName',PI);
   box(x,.471,z-.871,w+.32,.458,.584,'#8a9b68','hedge',1.04);
   box(x,.166,z-.873,w+.437,.328,.638,'#665444');
   plane(x,.049,z,w+2.47,3.643,'#fff','lowAO')
  }else{
   for(let i=1;i<9;i++)box(x-w*.5+i*w/9,1.403,z-.531,.009,1.992,.008,'#4c3833','fine');
   box(x,.692,z-.865,w+.37,.089,.588,'#788359','hedge',1.12)
  }
  return
 }
 const H=h-R,office=type==='porter',service=type==='service',main=type==='west',f=z-d/2;
 const y0=n<=1?.43:.39,inc=(H-y0)/n;
 if(!detail){
  box(x,H*.5-.029,z,w,H+.06,d,office||service?'#d2af73':'#e2dbc1','wall',3.82);
  box(x,.315,z,w+.121,.644,d+.125,office?'#6a5648':'#988d7a','wall',1.882);
  box(x,H-.297,z,w+.53,.228,d+.59,'#d0c6af');
  hip(x,z,w+(office?2.076:1.27),d+(office?2.073:1.39),H,R,office);
  plane(x,.042,z,w+4.35,d+4.32,'#fff','lowAO')
 }
 if(office){
  glazing(x-1.682,1.945,f,4.238,1.457,PI,3,detail);
  glazing(x-w/2,1.945,z-.671,4.138,1.54,-PI/2,3,detail);
  if(!detail){
   face(x+3.316,1.967,f-.065,3.003,1.243,'#fff','fsgPoster',PI);
   box(x-1.711,1.041,f-.213,4.655,.171,.513,'#938775');
   box(x-2.77,H-.485,f-.342,6.097,.287,.572,'#f2ddad');
   for(const u of [-4.726,.095])box(x+u,1.802,f-.43,.263,3.646,.383,'#f1e1b7')
  }else{
   for(let j=0;j<9;j++)box(x-4.7+j*.587,H-.443,f-.49,.117,.153,.872,'#93856b','fine');
   for(let s of [-1,1])post(x+s*(w*.5-.169),f-.184,.273,H-.26,.045,'#d0bd93','fine',6);
   for(let j=0;j<3;j++)box(x+.612+j*.386,2.236,f-.061,.301,.434,.031,'#d6d5c8','fine')
  }
  return
 }
 for(let i=0;i<n;i++){
  const Y=y0+inc*(i+.478),sh=n>1?1.92:1.526;
  const bays=Math.max(2,Math.round((w-2)/5.16));
  glazing(x,Y,f,w-2.37,sh,PI,bays,detail);
  if(!detail){
   glazing(x,Y,z+d/2,w-3.12,sh,0,bays);
   for(let s of [-1,1])glazing(x+s*w/2,Y,z,d-2.871,sh,s*PI/2,Math.max(1,Math.round(d/5)));
   box(x,Y+sh*.65,f-.134,w+.104,.163,.432,chalk);
   if(n>1)for(let j=0;j<=bays;j++)box(x+(w-2.37)*(j/bays-.5),Y,f-.159,.386,inc,.363,'#e1d9be')
  }
 }
 if(main&&!detail){
  box(x,3.382,f-.359,17.26,6.642,1.144,'#b8c1c3','screenGlass');
  box(x,4.452,f-1.803,18.657,.426,3.289,'#dbd4be');
  box(x,4.412,f-3.47,16.698,.69,.106,'#8d3530');
  for(const s of [-1,1])for(let j=0;j<2;j++)box(x+s*(5.96+2.643*j),2.296,f-2.532,.494,4.417,.527,'#eee4ce')
 }
 if(type==='lake'&&!detail){
  box(x,H+R+.011,z,w-11.08,.077,d-12.75,'#b6b3a5','wall',3.14);
  for(const s of [-1,1])box(x+s*(w/2-4.7),H+R+.089,z,5.64,.156,d-8.19,'#ded8c9','fsgPanels',5.796)
 }
}
function grid(x,z,w,d,y,col,space){
 for(let s of [-1,1]){
  plane(x,y,z+s*d*.5,w+.12,.112,col,'linePaint');
  plane(x+s*w*.5,y,z,.112,d,col,'linePaint');
  for(let i=-w/2-d+space*.22;i<w/2;i+=space){
   const a=Math.max(0,-w/2-i),b=Math.min(d,w/2-i);
   if(b-a>.103)strip(x+s*(i+a),z-d/2+a,x+s*(i+b),z-d/2+b,.101,col,'linePaint',y+.0008)
  }
 }
}
function paintLane(){
 // One grid for each entrance, one in the northern half, one on the
 // southern approach. Existing road markings outside those boxes remain.
 grid(1.61,25.571,28.4,8.314,.077,'#c9a457',3.921);
 grid(63.12,44.593,22.72,19.601,.074,'#dfba64',3.16);
 for(const [x,z]of [[-42.18,35.04],[8.074,35.04],[52.68,25.41],[72.41,25.41]]){
  for(let j=-1;j<=1;j++){
   const Z=z+j*2.87;
   for(let s of [-1,1])for(let t of [-1,1])strip(x-1.23*t,Z,x,Z+.565*s,.122,'#e2ddcf','linePaint',.071)
  }
 }
 for(const x of [-20.86,34.72])for(let i=0;i<7;i++)plane(x,.079,40.329+i*1.052,5.613,.434,'#e5dfd0','linePaint')
}
function sphere(x,z){
 const c='#b7b09f',r=.297;
 for(let i=0;i<6;i++){
  const t=i/6*PI,u=(i+1)/6*PI;
  beam([x,.368-r*Math.cos(t),z],[x,.368-r*Math.cos(u),z],Math.max(.009,r*Math.sin(t)),Math.max(.009,r*Math.sin(u)),c,'solid',9)
 }
 post(x,z,.035,.119,.209,'#817c72','solid',9);
 plane(x,.048,z,.972,.971,'#fff','lowAO')
}
function entrance(detail){
 if(!detail){
  plane(58.94,.031,60.413,40.19,31.87,'#929295','street',7.89);
  plane(58.86,.045,42.604,39.12,5.692,'#9c9a96','street',7.58);
  plane(56.24,.041,64.633,2.264,18.23,'#e1d0a4','tactile',.743);
  for(let i=0;i<5;i++){
   const x=60.26+3.753*i;
   plane(x,.051,64.224,.104,16.741,line,'linePaint')
  }
  for(let j=0;j<3;j++)plane(72.494,.055,60.112+j*3.487,9.353,.096,line,'linePaint');
  for(let x of balls)sphere(x,55.71);
  for(const x of [41.97,77.37]){
   box(x,.238,64.248,1.12,.485,16.445,'#aea897','wall',1.28);
   box(x,.678,64.23,1.104,.47,16.391,'#9fa975','hedge',1.22)
  }
  const z=74.256;
  for(const [a,b,h,c]of [[52.132,56.09,.967,gold],[56.09,65.659,1.565,'#343734']]){
   for(const H of [.212,h-.051])box((a+b)/2,H,z,b-a,.074,.101,c,'fine');
   const n=Math.round((b-a)/(h>1?.392:.165));
   for(let i=0;i<=n;i++){
    const X=a+(b-a)*i/n;
    box(X,h*.5+.039,z,.051,h-.022,.089,c,'fine');
    if(h>1&&i<n){
     const X1=a+(b-a)*(i+1)/n;
     for(let j=0;j<2;j++)for(let s of [0,1])beam([X,.242+.58*(j+s),z+.021*s],[X1,.242+.58*(j+1-s),z+.021*s],.017,.017,'#5b6059','fine',4);
     box(X,.103,z,.083,.162,.263,'#303430','fine')
    }
   }
  }
  box(56.076,.859,z,.334,1.633,.418,'#555957');
  box(56.175,.448,67.63,.088,.118,12.67,'#e2e6d8');
  for(let n=0;n<=12;n++)box(56.183,.32,61.4+n*1.027,.064,.58,.073,'#f4f2e8','fine');
  for(let i=0;i<3;i++){
   if(i===0)box(40.54,1.313,73.664,2.11,1.172,.139,'#5c6058');
   if(i===0)face(40.54,1.32,73.578,1.98,1.037,'#f2e8cd','fsgPoster',PI);
   post(39.638+i*.953,73.672,.019,.775,.031,'#757573','fine',5)
  }
 }else{
  for(const x of balls)plane(x+.13,.051,55.881,.814,.812,'#fff','lowAO');
  for(let i=0;i<7;i++)box(56.175,.533,61.395+i*2.055,.134,.072,.133,'#9d9d93','fine');
  for(const x of [41.97,77.37])for(let j=0;j<16;j++){
   const z=56.75+j*.976;
   face(x,.813,z,1.361,.834,'#99a46d','planeTree',.51+j*1.744)
  }
 }
}
function fence([x,z,X,Z],detail){
 const a=Math.atan2(z-Z,X-x),l=Math.hypot(X-x,Z-z),n=Math.round(l/4.265),P=planar(x,z,a);
 if(!detail){
  P.B(l*.5,.211,0,l,.426,.351,'#8d8b7b','solid');
  face(...P.P(l/2,1.178,0),l,1.574,'#fff','fsgRail',a,n,1);
  P.B(l*.5,1.827,0,l,.064,.093,iron);
  for(let i=0;i<=n;i++){
   const u=i*l/n,big=i%4===0;
   P.B(u,1.029,0,big?.351:.104,2.056,big?.339:.111,big?'#cdc7ae':iron);
   if(big)P.B(u,2.076,0,.437,.122,.45,'#a99b80')
  }
 }else{
  for(let i=0;i<=n;i+=4)P.B(i*l/n,1.95,0,.374,.073,.408,'#c8bda8')
 }
}
function shelter({x,z,w,d,a,count},detail){
 const {P,L,B}=planar(x,z,a),n=8;
 const top=i=>2.471+.774*Math.sin(PI*i/n),at=i=>i*d/n-d*.5;
 if(!detail){
  for(let i=0;i<n;i++){
   const u=at(i),v=at(i+1),j=top(i),k=top(i+1);
   const slope=(j-k)/(v-u),f=1/Math.hypot(1,slope);
   quad([P(-w/2,k,v),P(w/2,k,v),P(w/2,j,u),P(-w/2,j,u)],'#e6e7e4',x>90?'two':'fsgPanels',[0,(i+1)/n,w/6.47,(i+1)/n,w/6.47,i/n,0,i/n],[Math.sin(a)*slope*f,f,Math.cos(a)*slope*f]);
  }
  for(const s of [-1,1])B(0,2.421,s*d*.5,w+.24,.139,.115,'#b8bcaf');
  for(let i=0;i<=count;i++){
   const u=w*(i/count-.5);
   for(const s of [-1,1])B(u,1.252,s*(d*.5-.26),.135,2.49,.128,'#787c78');
   B(u,2.423,0,.114,.119,d,'#bfc1b8')
  }
  plane(x,.026,z,w,d,'#b9b9b4','slate',4.2,-a);
  plane(x,.043,z,w+2,d+2,'#fff','lowAO',0,-a)
 }else{
  for(let i=0;i<=count;i++){
   const u=w*(i/count-.5);
   for(let j=0;j<n;j++)L(u,top(j)-.035,at(j),u,top(j+1)-.035,at(j+1),.036,'#a8ada9','fine',4)
  }
 }
}
function lamp(x,z,detail){
 if(detail){
  for(let i=0;i<6;i++){
   const h=1.126+i*.47;
   box(x,h,z,.367,.036,.365,iron,'fine');
   for(let s of [-1,1]){
    box(x,h+.24,z+s*.166,.043,.297,.041,iron,'fine');
    box(x+s*.166,h+.24,z,.041,.299,.043,iron,'fine')
   }
  }
 }else{
  box(x,1.961,z,.394,3.863,.394,iron);box(x,2.565,z,.353,2.922,.356,'#e9cd94','litWall');
  for(let s of [-1,1])for(let t of [-1,1])box(x+s*.174,2.487,z+t*.171,.045,2.97,.045,iron,'fine');
  for(let i=0;i<3;i++)box(x,4.08+i*.127,z,.493+i*.214,.13,.493+i*.214,i===2?iron:'#dcca97','litWall');
  box(x,4.431,z,1.035,.087,1.035,iron)
 }
}
function hedge(x,z,l,d,y,H,a=0){
 const {P,B}=planar(x,z,a),n=Math.ceil(l/1.91),r=seeded(90772+Math.floor(127*x+z*87));
 B(0,y-.028,0,l,.145,d,'#786d54');
 for(let s of [-1,1])B(0,y,s*(d*.5-.083),l,.176,.159,'#a7a08f');
 for(let s of [-1,1])B(s*(l*.5-.064),y,0,.123,.171,d,'#9b9382');
 for(let i=0;i<n;i++){
  const u=l*((i+.5)/n-.5),h=H*(.836+r()*.31),c=shade(i%5===1?'#9aa36c':'#a2af81',.746+r()*.444);
  const f=P(u,y+h*.531,(r()-.5)*d*.31);
  face(...f,2.88,h*1.47,c,'urbanLeaf',a+(r()-.5)*.6);
  face(...f,2.143,h*1.209,c,'planeTree',a+1.31+r()*.51);
  if(i%4===1){
   const t=P(u+.246,y+h*.854,.12);face(...t,d*1.26,h*1.96,c,'urbanLeaf',a+.52);face(...t,d*1.32,h*1.91,c,'urbanLeaf',a+1.922)
  }
 }
}
function green(k,detail){
 const seg=k?[[80.263,149.86]]:[[-146.369,-25.971],[-15.993,29.566]];
 for(let x of lampX)if((x>77)===!!k)lamp(x,51.79,detail);
 if(detail)return;
 const start=k?79.67:-146.66,end=k?149.89:39.58,mid=(start+end)/2;
 plane(mid,.016,49.552,end-start,9.34,'#bcb9ac','street',7.6);
 plane(mid,.018,52.808,end-start,3.19,'#b8ab98','walk',4.86);
 for(const [a,b]of seg)hedge((a+b)/2,41.249,b-a,1.631,.197,.623);
 hedge(mid,55.279,end-start,1.962,.204,.87);
 plane(mid,.009,64.625,end-start,18.971,'#879560','grass',6.69);
 plane(mid,.021,56.496,end-start,3.347,'#fff','lowAO');
 for(const x of lampX)if((x>77)===!!k)plane(x,.028,51.751,1.69,1.66,'#fff','lowAO')
}
function east(k,detail){
 const z=90.11+k*57.14;
 for(const Z of lampZ)if(Math.abs(Z-z)<28.57)lamp(168.27,Z,detail);
 if(detail)return;
 plane(160.29,.005,z,14.78,57.141,'#889867','grass',6.61);
 plane(170.95,.012,z,8.13,57.14,'#c2b4a6','walk',4.78);
 hedge(165.7,z,56.96,1.638,.156,.853,PI/2);
 if(k===0){
  for(let i=0;i<4;i++){
   const Z=96.01+.85*i;
   box(167.09,.642,Z,.638,1.298,.765,i%2?'#415955':'#2d6553');
   box(167.09,1.274,Z,.711,.121,.811,'#44504d')
  }
 }
}
function forecourt(detail){
 if(detail)return;
 plane(59.22,.009,116.58,9.28,85.36,'#a9a69f','street',7.2);
 plane(54.36,.012,86.98,120.9,13.62,'#a6a296','street',7.9);
 plane(99.16,.004,121.65,81.75,56.89,'#97a769','grass',6.86);
 plane(47.57,.014,116.61,12.41,54.04,'#9e9c95','street',7.61);
 plane(18.28,.004,125.42,64.13,57,'#a4ae85','grass',6.973);
 for(let x=21.25;x<40.4;x+=2.816)plane(x,.031,81.372,.081,5.04,line,'linePaint');
 for(let x=75.59;x<95.74;x+=2.805)plane(x,.031,86.12,.092,5.25,line,'linePaint');
 for(let j=0;j<=13;j++)strip(47.575,98.75+j*3.26,53.881,96.31+j*3.26,.078,line,'linePaint',.034);
 for(let z of [181.55,227.03]){
  plane(104.28,.011,z+3.3,56.331,29.22,'#a4af76','grass',6.9);
  for(let k=0;k<7;k++)box(81.664,1.91,z-4.033+4.89*k,.42,3.943,.42,'#d3c6aa');
  box(81.684,3.95,z+10.31,4.48,.289,31.42,chalk)
 }
}
function channel(detail){
 if(detail)return;
 const l=-165.74,w=16.87,z=54.23;
 plane(-157.24,.017,49.527,21.19,9.841,'#c7af92','walk',4.75);
 box(l+w*.5,.133,z,w,.326,.539,'#aaa38b');box(l+w*.5,.96,z,w,.16,.389,'#c4bea9');
 for(let j=0;j<=9;j++){
  const x=l+w*j/9;
  box(x,.577,z,.223,1.119,.391,'#bab399');
  box(x,1.144,z,.266,.109,.437,'#d7ccb5');
  if(j!==9)for(let s of [-1,1])beam([x+.935,.33,z],[x+.935+s*.457,.887,z],.081,.074,'#c1b8a1','fine',5)
 }
}
function pond(k,detail){
 const P=frontSchoolPonds[k][1];
 if(detail)return;
 for(let i=0;i<P.length;i++){
  const [x,z]=P[i],[X,Z]=P[(i+1)%P.length],d=Math.hypot(X-x,Z-z),n=Math.ceil(d/3.61);
  strip(x,z,X,Z,.893,'#6e7954','grass',.003,1.68);
  if(k&&i!==0||!k&&x< -60&&z>185)continue;
  for(let j=0;j<n;j++){
   const t=(j+.45)/n;
   face(x+(X-x)*t,.447,z+(Z-z)*t,3.229,1.474,'#819565','urbanLeaf',Math.atan2(z-Z,X-x)+.227)
  }
 }
}
export function* drawFrontSchool(tasks,detail){
 preparePaint();
 for(const {type,v}of tasks){
  switch(type){
   case 'building':schoolShell(v,detail);break;
   case 'entrance':entrance(detail);break;
   case 'paint':if(!detail)paintLane();break;
   case 'shelter':shelter(v,detail);break;
   case 'car':if(!detail){const [x,z,a]=cars[v];motorBody(x,z,a,.026,colors[v%colors.length],v+127)}break;
   case 'tree':if(!detail)livingTree(...v);break;
   case 'green':green(v,detail);break;
   case 'east':east(v,detail);break;
   case 'fence':fence(v,detail);break;
   case 'forecourt':forecourt(detail);break;
   case 'channel':channel(detail);break;
   case 'pond':pond(v,detail);break
  }
  yield
 }
}
