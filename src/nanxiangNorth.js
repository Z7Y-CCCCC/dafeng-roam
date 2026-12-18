// Nanxiang E, the cinema lane and the north frontage. No panorama textures.
import {T,canvas,material,mats,quad,face,beam,post,plane,poly,strip,oval,ao,grain,shade} from './gfx.js';
import {PI,TAU,seeded,slope} from './layout.js';
import {cup} from './nanxiangBend.js';
import {scentLetters} from './cinemaCourt.js';
import {filmShell,filmExtras} from './cinemaStreet.js';
import {planar,parked,scooter} from './streetLife.js';
import {alleyMaterials,streetDoor,outsideFan,cage,flank} from './trafficAlley.js';
import {customFronts} from './civicPlaces.js';
import {streetN,shiftN,outlineN,nanxiangNorthBlocks as blocks,cove} from './nanxiangNorthPlan.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {livingTree} from './foliage.js';
import {register,bin,onRoad,wet,touchesOutline} from './town.js';
import {pavementHeight} from './kerbs.js';
const W='#fff',pale='#dfdfd8',soot='#343a3b',cream='#e5decf',silver='#a8a9a4',sand='#c7b9a1',red='#904335',sides=[-1,1];
const ctx=(o,u=0,v=0,a=0,h=0)=>{let t=shiftN(o,u,v,a);return planar(t.x,t.z,-t.a,h)};
const front=b=>ctx(b,0,b.D/2);
export function paints(){
 if(mats.nxnWall)return;
 alleyMaterials();
 const rng=seeded(113833),ramp=(g,H,...col)=>{let k=g.createLinearGradient(0,0,0,H);col.forEach((c,i)=>k.addColorStop(i/(col.length-1),c));return k};
 material('nxnWall',canvas(384,384,(g,w,h)=>{
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  R(0,0,w,h,'#c2c2bf');
  for(let j=0;j<16;j++)for(let i=0;i<6;i++){const n=Math.round(232+20*rng()),x=i*64,y=j*24;
   R(x+.45,y+.69,63.05,23.15,'rgb('+n+','+(n-1)+','+(n-3)+')');R(x+2,y+1,59,.61,'#fff9f6cc');R(x,y+23.1,63,1.16,'#94775f28')
  }
  for(let i=0;i<46;i++){const xx=rng()*w,yy=rng()*h;R(xx,yy,rng()*4+.49,5+rng()*51,'#65462d0a')}
  grain(g,w,h,10,rng)
 }));
 nightPaint(atlas('nxnSash',[4,3,252,207],Array.from({length:12},(_,i)=>i),(g,w,h,i)=>{
  const R=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const f=i===10?'#763f31':i<4?'#d8d7ca':'#43484c';
  R(0,0,w,h,'#555955');R(4,4,w-8,h-9,ramp(g,h,'#31404a',i<4?'#718a81':'#73838c','#40545b','#29373d'));
  const n=i===10?4:i<4?4:3,a=(w-12)/n;
  for(let j=0;j<n;j++){
   let x=j*a+7;
   if((i+j)%5===2){R(x,52,a-1,145,'#19272890');R(x+3,102,a-4,96,'#17202a4d')}
   if((i+j)%3===0||i===5||i===8){
    const linen=['#e6dabe9b','#bbbea0a1','#b5c7af89','#b6cbb687','#a7998273'][i%5];
    let lo=(i+j)%2?12:19;R(x,lo,a*.86,h-lo-9,linen);
    for(let k=x+2;k<x+a*.84;k+=4.76){R(k,lo,1.68,h-13,'#2e363529');R(k+1,lo,.93,h-22,'#fbe8c33b')}
   }
   if(i===6||i===3)for(let y=56;y<h-9;y+=6.81)R(x,y,a,2.71,'#a8acab60');
   if(i===10)for(let x1=x;x1<x+a;x1+=12.5){R(x1,4,1.87,h-8,'#6b382b');for(let j=7;j<h;j+=21)R(x1,j,12,1.81,'#503229')}
   R(x-2,3,4.27,h-6,f);R(x-2,6,.766,h-15,'#f4f4eac9');
   for(let z=0;z<4;z++){R(x+rng()*a,161+rng()*29,1+rng()*11,6+rng()*9,'#292c3052')}
  }
  for(let y of [3,46,h-8]){R(3,y,w-6,5.9,f);R(6,y+5.94,w-10,1.1,'#363b3d')}
  R(7,6,w-16,12,'#1e2b3036');R(w-6,4,5,h-7,f);
  grain(g,w,h,11,rng)
 }),.566,true);
 nightPaint(atlas('nxnText',[2,3,432,136],['鸿','达','建','筑','影视巷','P'],(g,w,h,t,i)=>{
  if(i>=4){g.fillStyle=i===5?'#1f5696':'#6d427f';g.fillRect(0,0,w,h);g.strokeStyle='#eae9d9';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10)}
  g.fillStyle=i<4?'#922722':'#f5f5eb';
  g.font=i<4?'bold 124px KaiTi,STKaiti,'+F:i===4?'bold 82px '+F:'bold 118px Arial';
  if(i===5){g.save();g.scale(3,1);g.fillText(t,w/6,h*.54);g.restore()}
  else{g.save();if(i<4)g.scale(2.85,1);g.fillText(t,w/(i<4?5.7:2),h*.54);g.restore()}
 },{alphaTest:.39,side:T.DoubleSide}),.41);
 material('nxnNotice',canvas(896,256,(g,w,h)=>{
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  R(0,0,w,h,'#243b37');for(let j=0;j<3;j++){
   const x=j*294+9;R(x,12,286,h-25,['#debf79','#e2d8bc','#ba7160'][j]);R(x+5,21,276,43,['#926235','#488379','#983a37'][j]);
   for(let k=0;k<3;k++){R(x+k*91+10,74,84,63,['#648e76','#85a8aa','#d28a57'][k]);for(let y=142;y<231;y+=9.39)R(x+k*91+10,y,57+rng()*23,2.7,'#403e3379')}
  }grain(g,w,h,12,rng)
 }),{shadow:false});
 material('nxnLinen',canvas(192,252,(g,w,h)=>{
  g.fillStyle=ramp(g,h,'#f9f4e7','#efede4','#ccc9bf');g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){const x=12*i;g.fillStyle=i%2?'#dcd6d42d':'#4d435118';g.fillRect(x,0,4+rng()*7,h)}
  for(let a of [6,11,228,236]){g.fillStyle='#81645e80';g.fillRect(0,a,w,3)}grain(g,w,h,12,rng)
 }),{side:T.DoubleSide,shadow:false});
}
function paintBoard(q,near){
 if(q.name==='香颂园')return scentLetters(q,near);
 const {A,B}=planar(q.fx,q.fz,q.angle);
 if(!near){
  B(0,q.y,-.139,q.w,q.height+.048,.261,q.bg,'fine',true);
  A(q.tint,q.number,0,q.y,0,q.w-.013,q.height);
  B(0,q.y+q.height*.5+.029,-.082,q.w+.009,.048,.19,'#b4ae9e')
 }else{
  B(0,q.y-q.height*.5-.039,-.12,q.w+.03,.048,.25,'#4c4944','fine',true);
  if(!q.vertical&&q.y<6&&q.w>4)for(let j=0;j<Math.round(q.w/3.5);j++){
   const x=q.w*((j+.5)/Math.round(q.w/3.5)-.5);
   B(x,q.y+q.height*.5+.074,.062,.046,.052,.391,soot);
   B(x,q.y+q.height*.5+.04,.245,.289,.089,.178,'#514d49','fine',true);
   B(x,q.y+q.height*.5-.014,.243,.216,.021,.139,'#fff2c9','litDecor',true)
  }
 }
}
// Deliberate angled returns: the hotel corner and its collision hull share
// the same eight chords. The shadow-facing flank needs outward normals too.
function envelope(b,col,mat='nxnWall',pitch=3.147){
 const L=b.outline,h=b.h;
 for(let i=0;i<L.length;i++){
  const [X,Z]=L[i],[x,z]=L[(i+1)%L.length],U=Math.hypot(X-x,Z-z)/pitch;
  quad([[x,-.09,z],[X,-.09,Z],[X,h,Z],[x,h,z]],col,mat,[0,0,U,0,U,h/pitch,0,h/pitch])
 }
 poly(L,h,'#8b8984','walk',4.17)
}
function flange(b,n,base=5.64,dy=3.12){
 const w=b.W,r=b.D*.5;
 flank(b,ctx(b,0,-r,PI),w,n,base,dy);
 for(let k of sides)flank(b,ctx(b,k*w/2,0,-k*PI/2),b.D,n,base,dy)
}
function house(b,d){
 const amber=b.type==='amber',r=b.D/2,n=b.n,w=b.W,k=Math.round(w/4.26),unit=w/k;
 const p=front(b),{B,A,F}=p,tone=amber?'#d4bb86':'#d6cebf',trim=amber?'#e4cb94':'#ebe8e0',brick=amber?'#9b784f':'#827264';
 if(!d){
  envelope(b,tone);const top=ctx(b);
  top.B(0,b.h-.03,0,w+.39,.247,b.D+.44,trim,'solid',true);
  top.B(0,b.h+.38,-.68,w*.82,.584,b.D*.49,amber?'#b59f77':'#847c70');
  B(0,2.98,.045,w,.0+5.94,.146,brick);
  B(0,6.33,.112,w+.115,.279,.384,trim,'solid',true);
  for(let side of sides){
   const wall=ctx(b,w*side*.5,0,-side*PI*.5);
   wall.F(0,b.h*.477,.018,b.D*.64,b.h*.935,amber?'#c9bb9d':'#d3cdbe','tenement1',0);
   wall.B(-side*(b.D*.5-.66),b.h*.49,.06,.967,b.h*.978,.18,trim,'solid')
  }
  const rear=shiftN(b,0,-r-.061);face(rear.x,b.h*.49,rear.z,w-.2,b.h*.96,amber?'#e2c9a1':'#e2ddd2','tenement0',PI-b.a,w/20,n/6);
  for(let i=0;i<k;i++){
   const x=(i+.5-k*.5)*unit,pop=(i===0||i===k-1||i%4===2||i%4===3),out=pop?.731:.084;
   if(pop){
    B(x,b.h*.499,.327,unit-.082,b.h,.695,tone,'solid');
    B(x,b.h+.33,.311,unit+.13,.711,1.081,trim,'solid',true);
    if(!amber&&i%4===2){
     for(const s of sides)quad([p.P(x,b.h+1.926,.896),p.P(x+s*unit*.521,b.h+.564,.892),p.P(x+s*unit*.521,b.h+.564,-1.42),p.P(x,b.h+1.926,-1.42)],'#625943','two');
     quad([p.P(x-unit*.505,b.h+.53,.886),p.P(x+unit*.505,b.h+.53,.886),p.P(x,b.h+1.938,.886)],trim)
    }
   }
   B(x-unit*.5+.083,b.h*.49,out+.009,.203,b.h*.982,.243,trim,'solid');
   for(let j=0;j<n;j++){
    const y=1.874+j*3.036,z=out+.049,N=(i*37+j*31+b.i)%10;
    A('nxnSash',N,x,y,z,unit*(pop?.805:.683),pop?2.238:1.964);
    B(x,y-1.137,z+.037,unit-.042,.119,pop?.382:.149,j===0?brick:trim,'solid',true)
   }
  }
 }else if(b.v<100){
  for(let i=0;i<k;i++)for(let j=0;j<n;j++){
   const x=(i+.5-k*.5)*unit,y=1.874+j*3.036,out=(i===0||i===k-1||i%4===2||i%4===3)?.789:.149;
   if((i+2*j+b.i)%7===1)outsideFan(p,x+unit*.296,y-1.047,out);
   if((i*13+7*j+b.i)%12===0)cage(p,x,y-.557,unit*.72,1.08,out+.022);
   if((i*3+j*7+b.i)%17===4)laundry(p,x,y-.016,out+.316,i+j+b.i)
  }
 }
}
function laundry({B,F,L},x,y,z,k){
 B(x,y,z,2.186,.034,.041,'#615953');L(x-.911,y,z,x-.94,y-.178,z-.334,.024,soot);L(x+.911,y,z,x+.94,y-.178,z-.334,.024,soot);
 for(let i=0;i<2;i++){
  const tint=['#9abcd1','#cad4ce','#d69f92','#8e7082','#dcb37d','#8b9cac','#dec7c7'][(i*3+k)%7],h=.79+(k+i)%4*.141;
  F(x+(i-.5)*.885,y-h*.485,z+.04,.827,h,tint,'nxnLinen')
 }
}
function hotel(b,d){
 const h=b.h,w=b.W,r=b.D/2,p=front(b),{B,A}=p;
 if(!d){
  envelope(b,'#ded4c4','nxnWall',4.41);
  const L=b.outline;
  for(let i=3;i<L.length-1;i++){
   const [x,z]=L[i],[X,Z]=L[i+1],dx=X-x,dz=Z-z,L0=Math.hypot(dx,dz),s=planar((x+X)/2,(z+Z)/2,Math.atan2(dz,-dx));
   for(let j=0;j<5;j++)s.A('nxnSash',4+(j*3+i)%5,0,6.728+j*3.114,.038,L0+.026,1.596);
   s.B(0,2.02,.089,L0+.038,4.001,.215,'#423c36','solid');s.A('xpRetail',2,0,1.967,.224,L0-.053,3.756);
   for(let t of [4.269,h-.085])s.B(0,t,.182,L0+.29,t>5?.348:.621,.691,t>5?'#c3b6a1':'#373333','solid',true)
  }
  const side=ctx(b,-w/2,-cove.r*.5,PI*.5);flank(b,side,b.D-cove.r,5,6.723,3.107);
  flank(b,ctx(b,w/2,0,-PI/2),b.D,5,6.723,3.107);
  flank(b,ctx(b,0,-r,PI),w,5,6.723,3.107);
  B(cove.r*.5,h-.027,0,w-cove.r+.32,.321,.62,'#cebfa6','solid');
  const top=ctx(b);top.B(1.624,h+.897,-1.18,27.29,1.824,8.841,'#b8ad9e','solid');
  B(cove.r*.5,2.378,.04,w-cove.r,4.67,.15,'#837467','solid');
 }
 const count=11,S=(w-cove.r)/count;
 for(let i=0;i<count;i++){
  const x=cove.u+(i+.5)*S;
  streetDoor(p,x,S,3.841,i===2||i===8,d,i,i%4);
  if(!d){B(x-S*.5,h*.602,.073,.284,h*.774,.361,'#e6ded3','solid');B(x,h-.04,.18,S+.012,.234,.513,cream,'solid')}
  for(let j=0;j<5;j++){
   const y=6.741+j*3.114;
   if(!d){
    B(x,y-.079,.026,S-.35,2.957,.087,j===0?'#ae9080':'#a78977');A('nxnSash',4+(j+i*3)%5,x,y,.091,S-.786,1.88);
    B(x,y-1.376,.141,S-.071,.188,.456,pale,'solid',true)
   }else if((i+j*3)%5!==0)outsideFan(p,x-S*.282,y-.963,.16)
  }
 }
}
function row(b,d){
 const {W:w,h,type:t}=b,p=front(b),{B,A,F,L}=p;
 const count=t==='clinic'?14:t==='moto'?5:t==='logistics'?10:Math.max(1,Math.round(w/3.98)),u=w/count;
 const clinic=t==='clinic',log=t==='logistics',court=t==='court',old=t==='steps',terrace=log?1.337:0;
 let levels=clinic?5:log?4:court?4:t==='officeEast'?3:t==='office'?1:t==='hotelWing'?5:old?Math.floor((h-4.9)/3.002):0;
 if(!d){
  envelope(b,court?'#b9b6ac':t==='carKiosk'?'#dec697':clinic?'#ece8de':log?'#e6e4db':t==='bath'?'#aba9a1':'#d1cbbf','nxnWall',clinic?2.356:log?1.667:3.43);
  ctx(b).B(0,h-.06,0,w+.331,.205,b.D+.447,t==='booth'?'#3871a7':t==='divider'?'#9b4d41':'#b9b9b1','solid',true);
  if(levels)flange(b,levels,log?7.54:clinic?5.393:5.55,log?3.077:clinic?2.98:3.028);
  B(0,.196,.044,w,.352,.124,'#756f61');
  if(clinic){
   B(0,3.222,.12,w+.33,.195,.493,'#868784','solid',true);
   B(w/2+.119,3.674,-.874,.476,1.344,2.292,'#b48a49','solid',true);
   for(let j=0;j<5;j++)B(0,4.15+j*2.976,.099,w+.048,.079,.263,cream,'solid',true)
  }
  if(log){
   for(const y of [1.385,6.669,13.624,h-.56]){B(0,y,.025,w+.073,.181,.14,'#648f9d');for(let s of sides)ctx(b,s*w*.5,0,-s*PI*.5).B(0,y,.048,b.D,.185,.116,'#638d9d')}
   B(0,.667,1.26,w,1.325,2.61,'#958271','solid');
   // The small returns stop a player at both real edges, not an invisible wall.
   for(const s of sides){
    for(let j=0;j<=6;j++)B(s*(w/2-.028),1.87,.119+j*.424,.042,1.023,.051,soot);
    B(s*(w/2-.028),2.371,1.389,.064,.047,2.681,soot)
   }
   B(0,1.362,1.31,w+.075,.1,2.839,'#bbb5a5','solid',true);
   for(const s of sides)for(let j=0;j<2;j++)B(s*(6.644+j*8.533),1.911,2.726,7.827,.758,.04,j?s>0?'#987360':'#316975':s>0?'#4279a0':'#448772','fine');
   for(const s of sides)for(let j=0;j<12;j++){
    const x=s*((j+.5)*(w*.5-2.84)/12+2.84);
    B(x,1.919,2.693,.043,1.063,.053,soot);
    for(let n=1;n<=4;n++)B(x+((n-2.5)*.263),1.88,2.686,.017,.933,.021,soot);
    B(x,2.38,2.693,(w*.5-2.84)/12+.007,.056,.05,soot);
    A('nxnSash',9,x,.624,2.586,1.07,.815)
   }
   for(let j=0;j<8;j++)for(let k of sides){
    const v=5.066-j*.326;
    B(k*1.941,(j+.5)*.17,v,1.874,.174,.363,'#aaa89d','solid');
    B(k*1.941,(j+.94)*.17,v+.163,1.89,.033,.063,'#cec6bb','solid')
   }
   // A concrete cart ramp divides the stairs in the 2020 and 2022 views.
   quad([p.P(-1.034,.044,5.468),p.P(1.034,.044,5.468),p.P(1.034,1.418,2.678),p.P(-1.034,1.418,2.678)],'#b8b4aa','two');
   for(let k of sides)quad([p.P(k*1.034,.033,5.468),p.P(k*1.034,.033,2.656),p.P(k*1.034,1.418,2.656)],'#978e7f','two');
   for(const s of sides){
    L(s*2.778,1.105,5.382,s*2.778,2.444,2.739,.044,silver);
    for(let j=0;j<=5;j++)B(s*2.778,.592+.268*j,5.29-.501*j,.044,1.068,.049,silver)
   }
  }
 }
 for(let i=0;i<count;i++){
  const x=(i+.5-count/2)*u,door=ctx(b,0,b.D/2,0,terrace);
  if(!court)streetDoor(door,x,u,log?3.259:t==='small'||t==='divider'?2.579:3.127,['small','shutter','booth','divider'].includes(t)||clinic&&i===1||t==='moto'&&i===0,d,i,clinic&&i>=7&&i<=9?2:(b.i+i)%5);
  else if(!d)A('nxnSash',10,x,1.69,.073,u*.651,1.956);
  for(let j=0;j<levels;j++){
   const y=log?7.474+j*3.102:clinic?5.467+j*2.976:court?4.445+j*2.922:5.522+j*3.034;
   const ww=u*(court?.617:clinic?.944:log&&j<2?.943:.732);
   if(!d){
    A('nxnSash',court?10:clinic||log?(i+j*7)%4:(i*5+j)%10,x,y,.046,ww,court?1.822:clinic?1.598:1.647);
    B(x,y-.879,.066,ww+.17,.125,.243,cream,'solid',true);
    if(court)B(x,y+.973,.157,ww+.19,.093,.509,'#62615a','solid',true);
    if(clinic&&j===4&&i%2===0)B(x,h+.218,-1.16,u-.369,.465,2.534,'#aea397','solid')
   }else{
    if((b.i+i*4+j*7)%5===2&&!(log&&j===2&&x>5.7))outsideFan(p,x-u*.327,y-1.114,.069);
    if(clinic){
     if((i+j*3)%7===0||(j<2&&i===2))cage(p,x,y+.06,ww-.159,1.782,.085);
     else if((i*5+j)%7===1||j===2&&i===9)laundry(p,x,y-.129,.511,i+j*3);
     if((i+j)%4===1)B(x,y+1.144,.243,ww,.061,.557,'#939490','fine',true)
    }
   }
  }
 }
 if(court)courtyard(p,b,d);
 if(t==='officeEast'&&!d)for(let j=0;j<4;j++){
  const u=(j-1.5)*5.234;
  A('nxnText',j,u,h+1.58,-.331,2.478,2.778);
  for(let v of [-.566,.566])L(u+v,h,-.361,u+v,h+1.268,-.361,.047,soot)
 }
 if(t==='clinic'&&!d){
  B(6.13,3.163,.899,11.842,.16,1.867,'#6db8ba','fine',true);
  for(const u of [2.758,5.321,7.89,10.41]){
   B(u,1.358,2.371,.045,2.476,.056,'#858e91');B(u,2.61,2.147,.085,.081,1.187,'#808684')
  }
  B(6.575,2.675,2.178,8.136,.095,1.373,'#bdc8c4','fine',true);
  B(6.575,1.456,2.068,7.985,.965,.089,'#bbc9c5');
  for(let j=0;j<3;j++)F(3.937+j*2.64,1.456,2.125,2.478,.886,'#dae5de','nxnNotice');
 }
 if(log&&d){
  const q=ctx(b);
  for(const x of [-3.38,3.38])q.L(x,h-1.7,1.51,x*.58,h+5.487,1.51,.077,soot);
  for(let j=0;j<6;j++)q.L(-3.148+j*.274,h-.26+j*.964,1.511,2.823-j*.296,h+.66+j*.964,1.511,.057,silver)
 }
}
function courtyard(p,b,d){
 const {B,L,P,A}=p;
 if(!d){
  B(-.32,2.11,.193,5.996,4.211,.459,'#493127','solid');
  A('xpRetail',4,-.32,1.852,.444,4.733,3.43);
  for(let s of sides){
   B(s*3.377-.318,1.997,1.449,.324,3.895,.363,'#5b322b','solid');
   B(s*3.377-.318,.284,1.449,.532,.669,.629,'#ad9f91','solid');
   B(s*2.781-.318,3.467,1.916,.474,.592,.449,'#922e27')
  }
  B(-.32,4.115,1.014,8.348,.353,2.157,'#473f37','solid',true);
  B(-.29,7.1,.209,13.04,.79,.375,'#412b24','solid');
  for(let s of sides){
   B(-.29+s*2.489,11.314,.187,1.428,7.191,.357,'#765043','solid');
   A('nxnSash',10,-.29+s*2.489,11.314,.389,1.389,6.984)
  }
 }
 function roof(cx,y,z,w,depth,high){
  const pts=(i,t)=>P(cx+w*(i-.5),y+high*(1-t)**2+.506*(2*i-1)**8+t*.034,z+t*depth);
  if(!d)for(let j=0;j<14;j++)for(let m=0;m<4;m++){
   const l=j/14,r=(j+1)/14,u=m/4,v=(m+1)/4;
   quad([pts(l,v),pts(r,v),pts(r,u),pts(l,u)],j%2?'#686663':'#696862','two')
  }
  const n=d?Math.floor(w/.183):0;
  for(let j=0;j<=n&&n;j++)for(let m=0;m<4;m++)beam(pts(j/n,m/4),pts(j/n,(m+1)/4),.048,.055,'#847d73','fine',5);
  if(!d)for(let i=0;i<14;i++)for(let t of [0,1])beam(pts(i/14,t),pts((i+1)/14,t),.079,.079,'#585344','fine',5)
 }
 roof(-.32,4.059,-.14,9.41,2.949,1.052);roof(-.29,b.h+.089,-.899,7.834,1.667,.81);
 if(d)for(let x=-5.73;x<5.7;x+=.216)B(x,7.077,.411,.105,.24+.074*Math.sin(x*14),.063,'#a44739')
}
function low(b,d){
 const {W:w,D:t,h}=b;
 if(!d){
  envelope(b,b.i%3===0?'#d6c9ad':b.i%3===2?'#c3bbae':'#c5c4bc');
  const {P}=ctx(b);
  const rise=b.paint==='#698bb5'?.74:1.142,wide=w>t,X=w*.5+.28,Z=t*.5+.28;
  for(let s of sides){
   const poly=wide?[P(-X*s,h,Z*s),P(X*s,h,Z*s),P(X*s,h+rise,0),P(-X*s,h+rise,0)]:[P(X*s,h,Z*s),P(X*s,h,-Z*s),P(0,h+rise,-Z*s),P(0,h+rise,Z*s)];
   quad(poly,b.paint||silver,'two',[0,0,1,0,1,1,0,1]);
   if(wide)quad([P(X*s,h,-Z*s),P(X*s,h,Z*s),P(X*s,h+rise,0)],'#b4ab96','two');
   else quad([P(-X*s,h,Z*s),P(X*s,h,Z*s),P(0,h+rise,Z*s)],'#c3bda9','two')
  }
  const p=front(b);for(let i=0;i<Math.floor(w/5.49);i++)p.A('nxnSash',(b.i+i)%8,(i+.5)*w/Math.floor(w/5.49)-w/2,2.736,.03,2.174,1.495)
 }
}
function drawShell(b,detail){
 if(b.lane)return filmShell(b,detail,envelope);
 if(b.type==='garden'||b.type==='amber')return house(b,detail);
 if(b.type==='hotel')return hotel(b,detail);
 if(b.type==='shed'||b.type==='low')return low(b,detail);
 if(b.type==='stone'){
  if(!detail){envelope(b,'#e8e3da');ctx(b).B(0,1.91,0,b.W+.086,.111,b.D+.078,cream,'solid')}
  return
 }
 if(b.type==='keeper'||b.type==='gate'){
  if(!detail){
   envelope(b,'#c8c4b8');const P=front(b);P.A('nxnSash',4,.052,1.824,.089,b.W*.74,1.366);
   ctx(b).B(0,b.h+.048,0,b.W+.431,.329,b.D+.677,'#7f7d78','solid',true);
   if(b.type==='gate'){P.B(-b.W/2-1.583,b.h+.042,-1.104,3.516,.339,3.816,cream,'solid',true);P.B(-b.W/2-3.091,1.768,-.02,.439,3.494,.413,cream,'solid')}
  }
  return
 }
 row(b,detail)
}
export function initNanxiangNorth(entry){
 const put=(o,f)=>{const c=entry(o.x,o.z);(c.nanxiangNorth??=[]).push(f)};
 for(const b of blocks)put(b,d=>drawShell(b,d));
 for(const q of customFronts('nanxiangNorth'))put({x:q.fx,z:q.fz},d=>paintBoard(q,d));
 fixtures(put)
}
export function* drawNanxiangNorth(tasks,detail){
 paints();for(const draw of tasks){draw(detail);yield}
}
// Work in metres from the northern edge of the main carriageway axis.
// Signboards are georeferenced separately; parked vehicles, linens, tree
// spacing and colours are a reconstruction, not a survey of private property.
function crateBike(o,index,detail){
 const {P,B,L,F}=ctx(o,0,0,0,.046),col=['#237582','#2e667b','#e6e1d5','#265563','#1e5259'][index%5];
 const tyre=(u,v)=>{
  const r=.284;
  beam(P(u-.082,r,v),P(u+.082,r,v),r,r,'#212729','fine',10);
  for(const side of sides)for(let z=0;z<2;z++){
   const p=(t)=>P(u+side*(.084+z*.004),r+Math.cos(t)*r*(z?.626:1),v+Math.sin(t)*r*(z?.626:1));
   for(let j=0;j<5;j++)quad([P(u+side*(.084+z*.004),r,v),p(j*TAU/5),p((j+.5)*TAU/5),p((j+1)*TAU/5)],z?'#b4b4af':'#313332','two')
  }
 };
 if(!detail){
  tyre(0,-1.167);for(const s of sides)tyre(.591*s,.861);
  B(0,.407,0,1.122,.114,2.612,'#373a39');B(0,.709,-.873,1.206,.655,.863,col,'solid');
  B(0,.877,.681,1.299,.637,1.784,col,'solid');B(0,1.199,.681,1.279,.029,1.749,'#343c3c');
  B(0,1.224,-.814,1.178,.684,.927,'#3e565b','solid');B(0,1.879,-.82,1.337,.129,1.21,col,'solid',true);
  for(const s of sides){
   for(const v of [-1.315,-.316])L(s*.578,.99,v,s*.581,1.875,v+.025,.046,col);
   B(.392*s,.776,-1.322,.223,.175,.039,cream);
  }
 }else{
  for(let s of sides){
   for(let k=-1;k<=1;k++)B(.674*s,.838+k*.158,.683,.024,.044,1.834,'#9ba7a4');
   B(.595*s,1.545,-.837,.042,.522,.818,'#526877');
   L(.592*s,1.272,-1.374,.782*s,1.504,-1.502,.012,soot);B(.794*s,1.528,-1.502,.107,.151,.056,soot)
  }
  F(0,1.487,-1.296,1.084,.587,'#455860','fine',PI);
  B(0,1.81,-1.334,1.221,.057,.043,silver);
  plane(o.x,.054,o.z,2.154,4.162,W,'lowAO',0,o.a)
 }
}
function rail(o,w,d,kind){
 const {B,L}=ctx(o),fold=kind==='fold',yard=kind==='yard',green=kind==='green';
 const col=fold?'#646b69':yard?'#6a716e':green?'#405950':'#303438';
 const h=fold?1.41:yard?1.44:green?1.694:1.647,n=Math.max(1,Math.round(w/(fold?.273:yard?3.57:3.11)));
 if(!d){
  if(!fold){B(0,.16,0,w,.312,.357,'#a59c8e','solid');B(0,.331,0,w+.063,.061,.394,'#c6c1b6')}
  for(let j=0;j<=n;j++){
   let x=(j/n-.5)*w;
   B(x,h*.5,0,fold?.061:yard?.114:.144,h+.093,fold?.16:yard?.118:.17,col);
   if(!fold)B(x,h+.074,0,.185,.09,.18,'#929489')
  }
  for(let y of [.42,h-.14,h])B(0,y,0,w,.041,.063,col);
  if(!yard&&!fold)for(let x=-w/2+.132;x<w/2;x+=.236)B(x,h*.5+.248,0,.021,h-.305,.033,col)
 }else{
  if(fold){
   for(let j=0;j<n;j++){
    let x=(j/n-.5)*w;
    for(let k of sides)L(x,k>0?.213:h-.069,.089,x+w/n,k<0?.213:h-.069,.089,.022,'#777f7b')
   }
  }else if(yard)for(let x=-w*.5+.107;x<w*.5;x+=.219)B(x,h*.5+.179,0,.022,h-.411,.026,col);
  else for(let x=-w*.5+.246;x<w*.5-.243;x+=.477){
   L(x-.195,h-.29,.029,x,h-.52,.029,.013,'#81786a');L(x+.195,h-.29,.029,x,h-.52,.029,.013,'#83887e')
  }
 }
}
function cable(a,b,detail){
 const h=9.417,{B,L,P}=ctx(a),top=ctx(b);
 if(!detail){
  beam(P(0,-.041,0),P(0,h+.59,0),.169,.105,'#bcb7a9','fine',9);
  for(let j=0;j<6;j++)post(a.x,a.z,.198+j*.183,.185,.173,j%2?'#e7b325':'#2b3030','fine',10);
  B(0,h-.079,0,.147,.072,1.26,'#626664')
 }
 if(a===b)return;
 const range=Math.hypot(b.x-a.x,b.z-a.z);
 for(const z of (detail?[.482]:[-.451,0])){
  const p=P(0,h,z),q=top.P(0,h,z),at=k=>[p[0]+k*(q[0]-p[0]),h-range*.042*k*(1-k),p[2]+k*(q[2]-p[2])];
  for(let k=0;k<8;k++)beam(at(k/8),at((k+1)/8),.012,.012,'#484448','fine',3)
 }
}
function floorN(o,w,d,mat='plaza',color='#c2bdaf',y=.029,tile=6.1){
 plane(o.x,y,o.z,w,d,color,mat,tile,o.a)
}
function gardenNotice(o,d){
 const {P,L,F,B}=ctx(o),pine='#244b43';
 if(!d){
  for(let i=0;i<=3;i++){let x=(i-1.5)*2.992;B(x,1.362,0,.103,2.719,.095,pine);B(x,.112,0,.183,.179,.163,'#b0a89d')}
  for(let i=-1;i<=1;i++)B(i*2.997,1.47,.003,2.887,1.487,.121,pine);
  F(0,1.472,.081,8.836,1.328,W,'nxnNotice');
  B(0,2.611,.027,9.672,.128,1.271,pine,'solid',true);
  B(0,.593,.272,9.575,.078,.115,'#97523b')
 }else{
  for(let x=-4.462;x<4.53;x+=.501){
   L(x,2.563,.509,x,2.857,0,.039,pine);L(x,2.857,0,x,2.563,-.497,.039,pine)
  }
  for(let i=-1;i<=1;i++)B(i*3,2.57,.402,1.921,.033,.043,'#f0e7c2','litDecor');
  quad([P(-4.81,2.636,.641),P(4.81,2.636,.641),P(4.81,2.895,.014),P(-4.81,2.895,.014)],'#2d544b','two')
 }
}
function towerApron(b,solid){
 // The dark lower-storey windows are not an entrance. Cross the stone
 // nosing only at the 5.5 m open staircase, with a rail to either side.
 const pos=(x,z)=>shiftN(b,x,b.D/2+z),c=Math.cos(b.a),s=Math.sin(b.a),w=b.W/2;
 const r=outlineN(pos(0,2.735),b.W,5.575,1.412);
 slope(r.x,r.z,r.w+.6,r.d+.6,(x,z)=>{
  const u=Math.abs((x-b.x)*c+(z-b.z)*s),v=-(x-b.x)*s+(z-b.z)*c-b.D/2;
  if(u>w+.08||v<-.044||v>5.51)return 0;
  if(v<2.71)return 1.406;
  if(u>2.805)return 0;
  return Math.max(0,Math.min(1.406,(5.51-v)*.502143))
 });
 for(let k of sides){
  solid(pos(k*((w+2.796)*.5),2.685),w-2.792,.11,2.38,'terrace');
  solid(pos(k*2.798,4.041),.089,2.732,2.33,'stairRail');
  solid(pos(k*(w-.02),1.36),.091,2.735,2.33,'terrace');
 }
}
function fixtures(put){
 const random=seeded(328166),solid=(o,w,d,h,name)=>{
  const q=outlineN(o,w,d,h);q.northFixture=name;
  register('buildings',q,o.x,o.z,q.w/2+1.5,q.d/2+1.5)
 };
 const pin=(o,r,kind)=>{
  const {x,z}=o;register('trees',{x,z,r,northFixture:kind},x,z,r+1.57,r+1.57)
 };
 const plant=(o,h,w,k='street',tint)=>{
  const {x,z}=o,group=bin(x,z);
  if(wet(x,z,.39)||onRoad(x,z,.43)||group.buildings.some(q=>q.outline?touchesOutline(x,z,.424,q.outline):Math.abs(x-q.x)<.424+q.w/2&&Math.abs(z-q.z)<.424+q.d/2))return;
  if(group.trees.some(p=>!p.reserve&&Math.hypot(p.x-x,p.z-z)<1.127))return;
  const col=tint||['#aabb81','#9ea974','#abc280','#9fb683'][Math.floor(random()*4)],a=random()*PI;
  pin(o,.127,'tree');put(o,d=>{if(!d)livingTree(x,z,h,w,a,col,k,Math.max(pavementHeight(x,z),.033),false,k==='street'?o.a:null)})
 };
 for(const b of blocks){
  if(b.type==='logistics')towerApron(b,solid);
  if(b.type==='court')for(let k of sides)solid(shiftN(b,k*3.377-.318,b.D/2+1.449),.646,.639,4.061,'portico');
  if(b.type==='clinic')solid(shiftN(b,6.575,b.D/2+2.112),8.035,.137,1.95,'notice');
  if(b.type==='gate')solid(shiftN(b,-b.W/2-3.091,b.D/2),.439,.413,3.47,'gate');
  if(b.type==='amber'||b.type==='garden'){
   const n=Math.round(b.W/4.26),a=b.W/n;
   for(let i=0;i<n;i++)if(i===0||i===n-1||i%4===2||i%4===3)solid(shiftN(b,(i+.5-n*.5)*a,b.D/2+.339),a-.096,.677,b.h,'balcony')
  }
 }
 // No textured ground crosses the cinema lane or the canal. The slightly
 // offset station at 2447.6 aligns the two adjoining road tangents.
 filmExtras({put,solid,pin,plant,crateBike,rail,floorN});
 for(const [left,right,front,back,tone,tile]of [
  [2002.12,2050.61,23.964,73.057,'#c8c2b5','plaza'],[2050.61,2099.2,23.963,72.654,'#c1b9ab','plaza'],
  [2099.2,2151.25,24.047,31.972,'#bfb6a8','slate'],[2151.25,2216.07,23.946,46.33,'#c4bbad','slate'],
  [2227.376,2288.92,24.033,48.65,'#c4bba9','slate'],[2288.92,2348.46,24.026,44.39,'#c3b9a6','slate'],
  [2348.46,2405.72,24.024,38.49,'#bfb6a7','slate'],[2405.72,2447.63,23.885,53.836,'#bdb5a7','plaza'],
  [2447.58,2481.19,23.944,51.11,'#bcb8ad','plaza'],[2481.19,2555.73,24.037,39.12,'#c9bfae','slate']
 ]){
  const v=(front+back)/2,o=streetN((left+right)/2,v),L=left===2447.58?1.629:0;
  put(o,d=>{if(d)return;floorN(shiftN(o,-L*.5,0),(right-left)/Math.cos(o.a)+L+.031,back-front,tile,tone,L?.03:.029,tile==='slate'?5.36:6.178)})
 }
 for(const [x,v,w,l]of [[2046.6,34.7,7.24,24],[2089.42,44.9,6.16,44.6],[2155.5,37.6,8.541,29],[2285.54,53.1,6.83,59.97],[2344.24,49.79,9.25,54.04],[2419.43,37.37,6.368,27.354],[2434.87,37.28,6.154,27.29],[2469.79,36.424,13.468,25.73],[2559.27,54.86,7.218,63.31]]){
  const o=streetN(x,v);put(o,d=>{if(!d)floorN(o,w,l,'walk','#b6b3aa',.033,4.471)})
 }
 const fence=(x,X,v,typ)=>{
  const o=streetN(.5*(x+X),v),w=(X-x)/Math.cos(o.a);solid(o,w,.213,1.527,'fence');put(o,d=>rail(o,w,d,typ))
 };
 for(const a of [[2101.09,2150.95,36.033,'green'],[2237.07,2258.04,28.637,'dark'],[2258.04,2259.237,28.637,'fold'],[2266.309,2268.09,28.637,'fold'],[2268.09,2281.36,28.637,'dark'],[2295.24,2323.27,37.497,'green'],[2323.27,2338.4,37.497,'green'],[2355.28,2386.88,36.837,'green'],[2386.88,2405.91,36.837,'green'],[2413.416,2415.954,29.064,'yard'],[2416.043,2416.66,29.064,'fold'],[2423.18,2430.97,29.064,'yard'],[2438.096,2439.713,29.064,'fold']])fence(...a);
 for(const [x,X,v0,v1]of [[2100.35,2150.947,28.016,38.419],[2295.19,2338.018,29.378,38.714],[2356.01,2404.583,29.271,37.032],[2563.28,2585.21,25.66,46.97]]){
  const o=streetN((x+X)/2,(v0+v1)/2),w=X-x,t=v1-v0;
  put(o,d=>{
   if(d)return;floorN(o,w,t,'hedge',x<2200?'#98ad7d':x>2500?'#cabd90':'#acc087',.036,4.861);
   if(x<2500){const p=ctx(o);p.B(0,.192,t/2,w,.324,.592,'#84965b','hedge');p.B(0,.076,t/2+.366,w,.152,.194,'#b4aca1')}
  });
  if(x>=2500)continue;
  const n=Math.ceil(w/2.17);
  for(let j=0;j<n;j++){
   const u=(j+.5)*w/n-w/2,a=shiftN(o,u,t*.5-(x<2200?3.1:4.46)+random()*.502),h=x<2200?2.43+random()*.45:1.18+random()*.81;
   const c=j%3?'#819961':j%2?'#a48157':'#7a955b';
   put(a,d=>{
    if(d)return;
    for(let i=0;i<3;i++)face(a.x,h*.508,a.z,4.23,h*1.068,c,'urbanLeaf',-o.a+PI*i/3);
    plane(a.x,.042,a.z,4.79,2.931,W,'lowAO')
   })
  }
  solid(shiftN(o,0,t*.5-(x<2200?3.1:4.46)),w,1.746,1.51,'hedge')
 }
 const publicBoard=streetN(2324.83,27.461);
 solid(publicBoard,9.23,.282,2.51,'notice');put(publicBoard,d=>gardenNotice(publicBoard,d));
 // Retracted gates and card readers remain on the sides of the passage.
 for(let [x,v]of [[2339.327,34.452],[2348.42,34.471],[2416.52,30.136],[2438.202,30.119]]){
  const o=streetN(x,v);solid(o,.371,.516,1.17,'barrier');
  put(o,d=>{if(d)return;const {B,L}=ctx(o);B(0,.591,0,.365,1.151,.512,'#ae6a38','solid');B(0,1.043,.228,.287,.223,.127,soot);
   B(0,1.186,-.157,.106,.146,.238,'#ddd2bc');L(0,1.195,-.248,.139,4.113,-.248,.053,pale);
   for(let j=0;j<5;j++)B(.0229*j+.018,1.426+j*.523,-.188,.104,.26,.015,'#c84433')
  })
 }
 for(let x of [2340.25,2342.09,2346.1,2347.93]){
  let a=streetN(x,30.074);pin(a,.168,'bollard');put(a,d=>{if(d)return;post(a.x,a.z,.031,.257,.171,soot);post(a.x,a.z,.281,.174,.108,silver);post(a.x,a.z,.381,.08,.135,'#333631')})
 }
 for(const [x,v]of [[2176.37,23.921],[2214.482,24.13],[2229.037,24.162]]){
  const a=streetN(x,v);pin(a,.063,'parking');put(a,d=>{
   if(d)return;
   let h=pavementHeight(a.x,a.z);const {A,B}=ctx(a,0,0,0,h);
   B(0,1.254,0,.065,2.577,.062,silver);B(0,2.565,0,.609,.784,.065,pale);
   A('nxnText',5,0,2.677,.042,.566,.538);A('nxnText',5,0,2.677,-.042,.566,.538,PI)
  })
 }
 for(const [i,c]of ['#383d3c','#373a37','#af4038','#256492'].entries()){
  const o=streetN(2228.57+i*.787,26.231,.08);
  solid(o,.657,.64,1.06,'bin');put(o,d=>{if(d)return;const {B}=ctx(o);
   B(0,.561,0,.623,.951,.643,c);B(0,1.051,0,.682,.089,.69,c);B(0,.617,.331,.239,.142,.014,pale);
   B(0,.157,-.254,.666,.219,.168,soot)
  })
 }
 const cars=[
  [2012.07,31.16,.061,0],[2015.19,31.09,3.18,11],[2018.09,31.16,.058,2],[2026.83,31.19,3.182,7],[2029.919,31.191,.044,5],[2033.073,31.231,.01,8],[2036.13,31.062,.015,2],
  [2054.373,28.314,3.166,7],[2057.34,28.308,3.128,11],[2060.37,28.274,-.018,2],[2063.358,28.316,3.13,7],[2066.37,28.407,.053,5],[2069.374,28.322,3.135,3],[2075.354,28.359,.016,0],[2081.427,28.348,3.092,11],
  [2071.18,39.53,3.103,0],[2082.24,39.57,.059,7],[2096.128,26.261,.043,11],
  [2164.321,27.2,.034,2],[2167.54,27.19,.025,0],[2184.934,25.848,1.564,11],[2192.09,25.443,1.58,5],[2203.182,25.819,1.56,1],[2210.473,25.682,1.592,0],
  [2248.57,35.162,3.128,5],[2251.751,35.262,.041,7],[2275.386,36.472,.086,8],
  [2306.07,26.093,1.54,2],[2312.48,26.121,-1.564,5],[2319.147,25.422,1.56,11],[2335.48,25.636,1.585,0],[2367.417,26.205,1.572,7],
  [2428.32,42.49,.035,5],[2432.54,42.41,3.128,7],[2477.51,39.42,3.139,5],
  [2517.41,27.312,-.134,7],[2520.819,27.09,-.162,11],[2561.787,40.026,-.243,5]
 ];
 for(let [x,v,t,i] of cars){
  const p=streetN(x,v,t);
  solid(p,1.866,4.382,1.539,'parked');
  put(p,d=>{if(!d)parked(p.x,p.z,-p.a,i,{street:.035},x<2090&&v<35)})
 }
 for(let [i,[x,v,n,t]]of [[2021.53,29.057,3,.235],[2077.63,41.198,3,2.874],[2173.083,28.865,3,.184],[2179.169,28.348,3,.218],[2189.542,28.623,1,.127],[2200.062,28.148,2,.14],[2206.504,28.316,3,.189],[2213.213,28.231,2,.111],[2241.53,26.245,3,.591],[2277.467,26.087,2,.095],[2407.621,25.791,2,.219],[2428.638,26.349,3,.341],[2442.549,26.147,3,.389],[2448.373,26.193,2,.462],[2454.37,26.391,3,.299],[2492.79,26.218,2,-.28],[2509.12,27.03,1,.357],[2542.53,30.861,2,.582]].entries()){
  for(let j=0;j<n;j++){
   const a=streetN(x+(j-(n-1)*.5)*1.068,v+random()*.236,t+random()*.304-.148);
   solid(a,.553,1.511,1.154,'scooter');put(a,d=>{if(!d)scooter(a.x,a.z,-a.a,j+i*3,.04)})
  }
 }
 for(let j=0;j<10;j++){
  let a=streetN(2460.971+1.967*j,32.968+random()*.25,PI+.022+random()*.12);
  solid(a,1.331,2.921,1.972,'tricycle');put(a,d=>crateBike(a,j,d))
 }
 const masts=[2064.54,2104.19,2144.33,2196.61,2227.596,2274.12,2331.19,2373.65,2412.734,2457.78,2500.78,2549.16]
  .map(x=>streetN(x,23.369)).filter(o=>!onRoad(o.x,o.z,.341));
 for(let [i,a]of masts.entries()){
  pin(a,.159,'power');put(a,d=>cable(a,masts[i+1]||a,d))
 }
 for(let x of [2050.743,2092.928,2126.293,2169.315,2191.507,2238.137,2278.454,2314.983,2359.47,2402.193,2444.38,2462.714,2506.275,2541.34,2574.571]){
  const a=streetN(x,23.058);
  if(wet(a.x,a.z,.43)||onRoad(a.x,a.z,.36))continue;
  pin(a,.207,'lamp');put(a,d=>cup(a,Math.max(.026,pavementHeight(a.x,a.z)),d))
 }
 for(let x of [2038.16,2052.54,2061.13,2071.62,2081.09,2094.98,2103.09,2112.43,2121.79,2131.01,2140.601,2149.047,2161.98,2170.703,2180.31,2189.12,2198.62,2207.74,2232.7,2242.341,2251.53,2269.34,2279.924,2298.27,2306.99,2316.57,2325.87,2335.53,2355.276,2364.72,2374.98,2384.926,2394.73,2404.99,2425.23,2440.99,2450.77,2460.086,2478.597,2487.77,2497.15,2508.84,2518.62,2537.4,2547.28,2567.57,2578.212]){
  const o=streetN(x,23.396);
  plant(o,5.516+random()*1.628,1.566+.611*random())
 }
 for(let [x,v]of [[2115.687,34.623],[2138.764,34.39],[2298.77,33.52],[2316.57,33.67],[2335.87,31.341],[2361.74,32.606],[2378.46,32.779],[2396.73,32.99],[2567.68,32.37],[2571.61,35.52],[2577.37,31.683],[2581.16,35.714],[2583.34,43.683],[2577.98,44.768],[2570.48,42.131],[2567.816,54.39],[2579.017,56.288]]){
  plant(streetN(x,v),6.21+random()*2.11,2.37+.562*random(),'park')
 }
}


