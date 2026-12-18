import {PI,TAU,block,disk,slope,footprints,rand,between,choose,seeded} from './layout.js';
import {T,box,face,plane,beam,post,quad,normal,ao,strip,shade,canvas,grain,material,mats,textMat,scene,sim} from './gfx.js';
const cream='#fff8e9',warm='#efdbc0',white='#fffefa',trim='#e5be99',ridge='#a64130',brass='#dfae5b',ink='#526473';
import {rearBay,tower,cornerRailing} from './accents.js';
import {lodgeArch,lodgeDetail,schoolMaterials} from './facadeMasonry.js';
import {courts} from './courts.js';
import {schoolWing} from './teaching.js';
import {bay,balustrade,porch,gallery,frontHall,flagRail} from './details.js';
export const flags=[];
function rectSign(x,y,z,w,h,id,text,a=0,opts={}){
 const mat=textMat(id,text,opts);face(x,y,z,w,h,'#ffffff',mat,a)
}
export function hip(x,y,z,w,d,rise,roofColor='#fffdfb'){
 const W=w/2,D=d/2,L=x-W,R=x+W,N=z-D,S=z+D;
 const inset=Math.min(W,D)*.83;
 const a=[L,y,S],b=[R,y,S],c=[R,y,N],e=[L,y,N];
 let f,g;
 if(w>=d){
  f=[L+inset,y+rise,z];g=[R-inset,y+rise,z];
  quad([a,b,g,f],roofColor,'tile',[0,0,w/3.5,0,(w-inset)/3.5,D/3.4,inset/3.5,D/3.4]);
  quad([c,e,f,g],roofColor,'tile',[0,0,w/3.5,0,(w-inset)/3.5,D/3.4,inset/3.5,D/3.4]);
  quad([e,a,f],roofColor,'tile',[0,0,d/3.5,0,D/3.5,inset/3.4]);quad([b,c,g],roofColor,'tile',[0,0,d/3.5,0,D/3.5,inset/3.4]);
  for(let [p,q]of[[a,f],[b,g],[c,g],[e,f]])beam(p,q,.103,.103,'#a75745','fine',6);
 }else{
  f=[x,y+rise,N+inset];g=[x,y+rise,S-inset];
  quad([b,c,f,g],roofColor,'tile',[0,0,d/3.5,0,(d-inset)/3.5,W/3.4,inset/3.5,W/3.4]);
  quad([e,a,g,f],roofColor,'tile',[0,0,d/3.5,0,(d-inset)/3.5,W/3.4,inset/3.5,W/3.4]);
  quad([a,b,g],roofColor,'tile',[0,0,w/3.5,0,W/3.5,inset/3.4]);quad([c,e,f],roofColor,'tile',[0,0,w/3.5,0,W/3.5,inset/3.4]);
  for(let [p,q]of[[a,g],[b,g],[c,f],[e,f]])beam(p,q,.103,.103,'#a75745','fine',6);
 }
 beam(f,g,.146,.146,'#a75546','solid',8);
 box(x,y-.005,z,w+.132,.059,d+.132,'#744039','fine');
 box(x,y-.115,z,w+.08,.23,d+.08,white);box(x,y-.28,z,w-.38,.14,d-.38,'#d9b18e');
 box(x,y-.42,z,w-.69,.17,d-.69,'#ece4d7');
 box(x,y-.244,z,w-.114,.047,d-.11,'#9e826c','fine');
}
function makeAC(){
 if(mats.ac)return;
 material('ac',canvas(192,144,(g,w,h)=>{
  g.fillStyle='#e7e6df';g.fillRect(0,0,w,h);g.fillStyle='#444f52';g.beginPath();g.arc(68,72,57,0,TAU);g.fill();
  for(let i=0;i<20;i++){g.strokeStyle='#9ba7a8';g.lineWidth=1.9;g.beginPath();g.arc(68,72,i*2.8,0,TAU);g.stroke()}
  for(let i=0;i<15;i++){g.strokeStyle='#b1b4b1';g.beginPath();g.moveTo(68,72);g.lineTo(68+Math.cos(i*.419)*57,72+Math.sin(i*.419)*57);g.stroke()}
  g.fillStyle='#bdbebd';g.fillRect(132,8,2,127);g.fillStyle='#a73932';g.fillRect(141,20,38,10);g.fillStyle='#7c858b';g.fillRect(145,37,30,3)
 }),{wrap:false,shadow:false});
 material('led',canvas(1024,96,(g,w,h)=>{
  g.fillStyle='#271e1e';g.fillRect(0,0,w,h);g.font='bold 57px "KaiTi","STKaiti",serif';g.fillStyle='#ff6444';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#f4341e';g.shadowBlur=7;
  g.fillText('明 德 至 善　　求 实 创 新',512,51);g.shadowBlur=0;g.fillStyle='rgba(30,9,9,.29)';for(let x=0;x<1024;x+=4)g.fillRect(x,0,1,h);for(let y=0;y<96;y+=4)g.fillRect(0,y,w,1);
 }),{flat:true,shadow:false});
}
function ac(x,y,z){
 box(x,y,z,.93,.68,.41,'#deded8','fine');face(x,y,z+.21,.9,.65,'#fff','ac');
 box(x,y-.371,z,.886,.049,.54,'#879394','fine');
 if(z< -190||Math.abs(x)>105)return;
 for(let t of [-1,1]){
  const xx=x+t*.314;
  box(xx,y-.42,z,.041,.063,.587,'#6d7776','fine');
  beam([xx,y-.57,z-.297],[xx,y-.418,z+.079],.021,.021,'#777e79','fine',4)
 }
 beam([x+.462,y-.11,z],[x+.565,y-.162,z-.036],.032,.031,'#bdb9b1','fine',5);
 beam([x+.565,y-.162,z-.036],[x+.56,y-.26,z-.37],.033,.033,'#cbc7bf','fine',5)
}
function mainPiers(x,z,w,ht,fh){
 // Keep the broad central undercroft open. Upper classroom stacks have
 // continuous white piers interrupting the pink spandrel, not floating fins.
 const span=w-2.1,n=Math.round(span/4.75),bay=span/n;
 for(let j=1;j<n;j++){
  const dx=(j-n*.5)*bay,X=x+dx,lo=Math.abs(dx)<13?2*fh+.316:Math.abs(dx)<24?4.38:.21;
  box(X,(ht+lo)*.5,z+.185,.381,ht-lo,.431,'#fffdf3','wall',3.79);
  box(X+.154,(ht+lo)*.5,z+.415,.051,ht-lo,.041,'#d2c3b2','fine');
  box(X,ht-.28,z+.281,.672,.443,.663,'#eddac6','fine');
  if(Math.abs(dx)>12){
   post(X-.23,z+.384,lo,ht-lo,.046,'#c5b9ad','fine',6);
   for(let k=1;k<5;k++)if(k*fh+.547>lo)post(X-.23,z+.384,k*fh+.547,.09,.066,'#907e70','fine',6)
  }
 }
 for(let s of [-1,1])for(let j=1;j<5;j++){
  const y=.22+fh*j;
  if(j>1)ac(x+s*(bay*2+.865),y+.704,z+.34);
  ac(x+s*(bay*4+.812),y+.703,z+.34)
 }
}
function windowBay(x,y,z,w,h,side,a,detail,dx,dz){
 const c=choose(['#f6fcff','#d4e2ea','#dfdad0','#dce6ee','#d3dddf','#fff','#b5cacd']);
 bay(x,y,z,w,h,c,a);
 if(detail){
  box(x+dx*.07,y-h/2-.04,z+dz*.07,side?.28:w+.22,.112,side?w+.22:.28,'#fffaf1','fine');
  box(x+dx*.043,y+h/2+.045,z+dz*.043,side?.18:w+.18,.12,side?w+.18:.18,'#efe7d9','fine');
  if(!side)box(x,y,z+dz*.045,.075,h,.112,'#e1e8e9','fine')
 }
}
import {eyeFlight} from './motion.js';
function staircase(x,z,wide,depth,maxh,n=14){
 eyeFlight({x,z:z+depth},{x,z},wide,0,maxh);
 const dh=maxh/n,dd=depth/n;
 for(let i=0;i<n;i++){
  const h=(i+1)*dh,Z=z+depth-(i+.5)*dd;
  box(x,h/2,Z,wide,h,dd+.008,i%2?'#b3b0aa':'#b7b5af','solid');
  box(x,h-.022,Z+dd/2,wide,.052,.056,'#dfdfd7','fine')
 }
 for(let s of [-1,1]){
  const X=x+s*(wide/2+.2);
  for(let i=0;i<n;i++){const h=(i+1)*dh+.24;box(X,h/2,z+depth-(i+.5)*dd,.42,h,dd+.02,'#d2cec7')}
  balustrade(X,maxh+.13,z,X,.22,z+depth);
  
  block(X,z+depth*.5,.44,depth,maxh+1.08)
 }
 slope(x,z+depth/2,wide,depth,(_,zz)=>maxh*Math.ceil(Math.max(0,(z+depth-zz)/depth)*n-.00001)/n);
}
export function building(x,z,w,d,floors,opts={}){
 makeAC();
 const {name,main=false,wing=false,dorm=false,service=false,detail=true,open=false,flat=false,altRoof=false,fh=3.82}=opts;
 const ground=.22,ht=floors*fh+ground,f=z+d/2,b=z-d/2;
 if(wing)return schoolWing(x,z,w,d,name,hip,ac);
 const demo=false,cut=open||main, gap=main?18:open?10:0, tint=service?'#e5dcce':dorm?'#f2eadd':'#fff7ef';
 footprints.push({x,z,w,d,style:altRoof?'blue':flat?'service':'main',name});
 ao(x,z,w*1.34,d*1.72);
 if(!cut){box(x,ht/2,z,w,ht,d,tint,'wall',7.5);block(x,z,w,d,ht)}
 else{
  const ww=(w-gap)/2;
  for(let s of [-1,1]){
   const cx=x+s*(gap+ww)/2;box(cx,fh*.5+.11,z,ww,fh+ground,d,tint,'wall',7.5);block(cx,z,ww,d)
  }
  // The 2022/23 graduation and opening-ceremony footage shows a recessed
  // upper portico behind the two flights of stairs, not a flush glass wall.
  if(main){
   const level=fh+ground,top=level+fh,recess=8.4;
   box(x,(ht+top)/2,z,w,ht-top,d,tint,'wall',7.5);
   for(let s of [-1,1])box(x+s*(ww+gap)*.5,level+fh*.5,z,ww,fh,d,tint,'wall',7.5);
   box(x,level+fh*.5,z-recess*.5,gap,fh,d-recess,tint,'wall',6.5);
   block(x,z,gap,d,ht,top-.24);block(x,z-recess*.5,gap,d-recess,top,level-.1);
   box(x,level-.118,z,w+.46,.236,d+.49,'#e6c5a7');
   for(let s of [-1,1]){
    const X=x+s*(gap+ww)*.5;
    box(X,level+.087,z,ww,.35,d+.51,'#f1d8bc');box(X,level+.271,z,ww+.02,.103,d+.62,'#e6ba93','fine');
   }
  }else{
   box(x,(ht+fh+ground)/2,z,w,ht-fh-ground,d,tint,'wall',7.5);
   block(x,z,gap,d,ht,fh-.03);
  }
  box(x,fh+.09,z,gap,.22,d,'#b4a999');plane(x,.062,z,gap-.04,d+2,'#dbd8d2','plaza',7.2);
  for(let s of [-1,1])for(let i of [-1,0,1]){
   let xx=x+s*(gap/2-.54),zz=z+i*(d*.5-.45);
   box(xx,fh*.5,zz,.8,fh,.8,warm);box(xx,.35,zz,1.02,.7,1.02,'#979898');block(xx,zz,.99,.99);
  }
 }
 for(let j=0;j<floors;j++){
  const y=j*fh+ground;
  if((j||!cut&&!demo)&&!(main&&j===1)){
   box(x,y+.05,z,w+.41,.38,d+.41,j?warm:'#8d9290');
   box(x,y+.255,z,w+.57,.102,d+.57,j?'#e2b990':'#abaab0','fine');
   if(j)box(x,y-.20,z,w+.62,.14,d+.62,'#fff7ea','fine')
  }
  for(let k=0;k<4;k++){
   const side=k>1,s=(k%2)?-1:1,dx=side?s:0,dz=side?0:s,a=side?s*PI/2:s===1?0:PI;
   const span=side?d:w,depth=side?w:d;
   const len=span-2.1,n=Math.max(2,Math.round(len/(dorm?3.8:4.75))),unit=len/n;
   for(let i=0;i<n;i++){
    const off=-len/2+unit*(i+.5);
    let wx=x+dx*(depth/2+.035)+(side?0:off),wz=z+dz*(depth/2+.035)+(side?off:0);
    if(!j&&cut&&!side&&Math.abs(off)<gap*.5+1)continue;
    if(demo&&!j&&!side&&wx>61.45&&wx<80.55)continue;
    if(name&&k===0&&i===(wing?0:n-1)&&j>=floors-3)continue;
    if(main&&k===0&&i===0&&j>=floors-3){rand();rand();continue}
    if(main&&k===0&&j===1&&Math.abs(off)<10)continue;
    if(wing&&side&&k===2&&j===floors-1&&i===0)continue;
    const panoramic=wing&&(i===0||i===n-1)&&!dorm;
    let ww=unit*(panoramic?.947:(main?.87:side?.68:dorm?.67:.78)),hh=panoramic?fh*.78:fh*.545;
    windowBay(wx,y+fh*.555,wz,ww,hh,side,a,detail&&k!==1,dx,dz);
    if(wing&&j>=1&&!side&&k===0&&i%2===1&&i<n-1&&detail)ac(wx+ww*.31,y+.86,wz+.35);
    if(!side&&k===0&&dorm&&j>0&&i%3===0)ac(wx-ww*.24,y+.67,wz+.3);
    if(!main&&k===0&&(j===0||j===1&&cut)&&i%2===0&&!dorm&&(!cut||Math.abs(off)>gap*.5+unit)){
     const X=wx+unit*.5,hi=(j?ht-fh:ht)-.1;
     box(X,j*fh+hi/2,f+.157,.36,hi,.34,white);
     box(X,ht-.3,f+.27,.78,.42,.69,warm)
    }
   }
  }
 }
 for(let s of [-1,1])for(let t of [-1,1]){
  box(x+s*(w/2-.4),ht/2,z+t*(d/2-.15),.87,ht,.62,cream)
 }
 if(name)for(let side of main?[-1,1]:[wing?-1:1]){
  const X=x+side*(w/2-2.73);
  box(X,ht*.61,f+.193,3.32,ht*.775,.39,cream);
  const signH=Math.min(5.8,ht*.55);
  rectSign(X,ht-signH*.6-1,f+.409,1.68,signH,'building-'+name,name,0,{w:256,h:1024,vertical:true,fg:'#17665e',shadow:true})
  box(X-.59,ht-signH*1.1-1.48,f+.411,.34,.83,.043,'#22726b','fine');
  for(let j=0;j<3;j++)box(X-.59,ht-signH*1.1-1.7+j*.216,f+.437,.188,.066,.015,'#acc5ad','fine')
 }
 if(!flat){
  box(x,ht-.065,z,w+.6,.41,d+.55,warm);
  hip(x,ht+.66,z,w+2.4,d+2.38,main?4.25:Math.min(3.2,d*.2),altRoof?'#dda490':'#fff9f2');
 }else{
  box(x,ht+.17,z,w+.9,.48,d+.9,cream);
  for(let j=-1;j<=1;j++)box(x+j*w*.25,ht+.72,z,4.5,1.05,3.6,'#bbc3c6')
 }
 if(wing&&(z===-286||z===-175))gallery(x,b,w,floors,fh);
 if(!cut&&z!==-286&&z!==-175){if(!demo)porch(x,f,dorm?5.1:6.8);if(wing)porch(x-14.1,f,4.65)}
 if(main){
  mainPiers(x,f,w,ht,fh);
  const deck=fh+ground,depth=5.15;
  box(x,deck-.13,f+depth*.5,27,.36,depth+.15,cream);
  box(x,deck-.37,f+depth*.5,27,.125,depth+.24,'#b3a799');
  for(let s of [-1,1]){
   staircase(x+s*11.42,f+depth,4.1,7.95,deck,23);
   block(x+s*11.43,f+depth/2,4.05,depth,deck-.27);
   slope(x+s*11.43,f+depth/2,4.15,depth+.1,deck);
   for(let j of [0,1,2]){
    let xx=x+s*(8.84+2.18*j);
    box(xx,deck/2,f+depth-.44,.61,deck,.64,'#e1c49e');block(xx,f+depth-.44,.66,.68,deck-.07)
   }
   const sideX=x+s*19.55;box(sideX,2.48,f+.26,7.6,4.22,.33,'#8a5340');
   box(sideX,2.45,f+.46,7.3,4.01,.16,'#c32728');
   rectSign(sideX,2.48,f+.55,6.3,1.26,'corner'+s,s>0?'求实创新':'明德至善',0,{fg:'#ffe7a0',size:170});
  }
  frontHall(x,f,deck,depth);
  
  
  
  for(let j=0;j<6;j++)box(x,deck-.18,f-1.8-j*3.25,14,.05,.42,'#fff4cd','glow');
 }
}
function corridor(x,a,b,h=4,w=5.5){
 let z=(a+b)*.5,d=Math.abs(a-b),n=Math.ceil(d/5.5);
 footprints.push({x,z,w,d,style:'pass'});
 plane(x,.071,z,w+.25,d,'#fff','walk',5.8);
 for(let j=1;j<h;j++){
  let y=.2+3.82*j;
  box(x,y-.123,z,w+.36,.375,d,'#e7c9ac');
  box(x,y+.078,z,w+.5,.095,d,cream,'fine');
  for(let s of [-1,1]){
   box(x+s*(w*.5-.035),y+.537,z,.187,.94,d,'#ede1d1');
   box(x+s*(w*.5-.035),y+1.106,z,.112,.082,d,ink,'fine');
  }
 }
 for(let i=0;i<=n;i++)for(let s of [-1,1]){
  let xx=x+s*(w*.5-.2),zz=z-d/2+d*i/n;box(xx,1.91*h,zz,.47,3.82*h,.47,cream);
  box(xx,.39,zz,.56,.78,.57,'#9c9b93');block(xx,zz,.57,.57)
 }
 hip(x,3.82*h+.49,z,w+.93,d+1.45,1.18);
}
export function academics(){
 building(0,-149,62,22.3,5,{main:true,name:'明德楼'});
 for(let s of [-1,1]){
  building(s*64,-128,55.5,16,4,{wing:true,name:s===1?'弘德楼':null});
  building(s*64,-175,55.5,16.4,4,{wing:true});
  corridor(s*33,-126,-143.2,4,5.35);
  building(s*64,-240,55.6,15.7,4,{wing:true});
  building(s*64,-286,55.6,15.6,4,{wing:true,detail:false});
  corridor(s*33,-236,-254.8,4,5.32);
 }
 building(0,-267,62,19.4,5,{open:true});
 for(let s of [-1,1])for(let a of [-155,-274])tower(s*34.2,a,hip);
 rearBay(0,-160.15,-1);rearBay(0,-257.3,1);
 for(let s of [-1,1])cornerRailing(s*36.25,-120,s);
 building(74,-92,26,36,2,{service:true,fh:4.08});
 building(51.5,-105,18,10,2,{service:true,fh:4.08});
 blueHall(-83,-102);
 // Preserve the garden seed independently of the interior furniture count.
 rand.reset(3912164044);courts(hip,staircase);
 // Life quarter in the north-west: six separate residence bars and their courtyards.
 for(let j=0;j<6;j++)building(-301,-212-26.95*j,59,12.7,5,{dorm:true,fh:3.22,detail:false});
 building(-231,-311,54.2,36.2,3,{flat:true,service:true,fh:4.1,detail:false});
 building(-221,-357,74,13.8,4,{service:true,detail:false});
 building(-254,-269,15.6,33,2,{service:true,detail:false});
 building(-173,-231,13,27,2,{service:true,detail:false});
}
function blueHall(x,z){
 const w=36,d=26;
 block(x,z,w,d);footprints.push({x,z,w,d,style:'blue'});box(x,4.93,z,w,9.86,d,'#d8d9d2','wall',5.5);
 for(let s of [-1,1]){
  for(let j=0;j<10;j++){
   let xx=x-16.2+j*3.6,zz=z+s*(d/2+.08);
   face(xx,4.71,zz,2.34,6.62,'#c4dde3','glass',s>0?0:PI,1,2);
   box(xx-1.52,4.75,zz,.52,9.55,.53,'#cfcfcb')
  }
  for(let j=0;j<6;j++)face(x+s*(w/2+.08),4.65,z-10+j*4,2.8,6.8,'#e8f1fa','glass',s*PI/2,1,2)
 }
 const curve=u=>10.1+2.04*(1-u*u);
 for(let i=0;i<24;i++){
  const a=i/12-1,b=(i+1)/12-1,hi=curve(a),lo=curve(b);
  const W=w/2+.88,D=d/2+.92;
  quad([[x+a*W,hi,z+D],[x+b*W,lo,z+D],[x+b*W,lo,z-D],[x+a*W,hi,z-D]],i%2?'#70bed6':'#78c5dc','two');
  for(let s of [1,-1]){
   quad([[x+a*W,9.7,z+s*D],[x+b*W,9.7,z+s*D],[x+b*W,lo,z+s*D],[x+a*W,hi,z+s*D]],'#b2cdd0','two')
  }
 }
 box(x,9.7,z,w+2,.25,d+2,'#e4e6db');box(x,3.26,z+d/2+1.12,13.45,.34,2.7,'#7796a3');
}
export function fence(x1,z1,x2,z2,tall=1.75){
 const len=Math.hypot(x2-x1,z2-z1),u=(x2-x1)/len,v=(z2-z1)/len;
 const horizontal=Math.abs(u)>.6,dist=Math.max(1,Math.ceil(len/4.65));
 for(let i=0;i<=dist;i++){
  const x=x1+(x2-x1)*i/dist,z=z1+(z2-z1)*i/dist;
  box(x,tall/2,z,.41,tall,.41,'#e5dbcf');
  box(x,tall,z,.53,.15,.53,cream);
  box(x,.27,z,.53,.54,.53,'#958d83')
 }
 const x=(x1+x2)/2,z=(z1+z2)/2;
 box(x,.24,z,horizontal?len:.21,.48,horizontal?.21:len,'#a2a298');
 for(let h of [.56,tall-.14,tall+.034])box(x,h,z,horizontal?len:.072,.088,horizontal?.072:len,'#384947','fine');
 const n=Math.ceil(len/(z1===0&&z2===0?.225:.41));
 for(let i=0;i<n;i++){
  const X=x1+(x2-x1)*(i+.5)/n,Z=z1+(z2-z1)*(i+.5)/n;
  if(i%2===0||z1===0&&z2===0)face(X,tall*.5+.23,Z,.06,tall-.26,'#344841','two',horizontal?0:PI/2)
 }
 block(x,z,horizontal?len:.33,horizontal?.33:len,tall+.075,-1,'rail')
}
function lodge(s){
 const cx=s*22.2,x=s*24.34,z=-.6;
 footprints.push({x:cx,z,w:13.8,d:6.75,style:'main'});
 block(x,z,8.2,5.67);
 box(x,1.95,z,8.2,3.9,5.68,'#f7f1e6','wall',3.8);
 box(x,.52,z,8.43,1.04,5.85,'#fbf7f5','lodgeCourse',1.048);
 box(x,.131,z,8.496,.173,5.904,'#897b70');
 box(x,1.06,z,8.49,.18,5.96,'#d7d4ca');
 for(let a of [-1,1]){
  face(x,2.17,z+a*2.885,7.48,2.14,'#ecf2f4','lodgePane',a>0?0:PI,1,1);
  face(x+a*4.14,2.18,z,4.85,2.09,'#e6e9ec','lodgePane',a*PI/2,.75,1);
  for(let b of [-1,1]){
   box(x+a*4,2.0,z+b*2.85,.43,4,.46,white,'lodgeLime',2.25);
   box(x+a*4,3.64,z+b*2.85,.62,.23,.61,warm);
   box(x+a*4,.54,z+b*2.85,.54,1.08,.53,'#fff','lodgeCourse',1.08)
  }
  box(x,3.29,z+a*2.98,8.16,.18,.22,trim)
 }
 const inner=s*15.95;
 for(let v of [-1,1]){
  const Z=z+v*2.61;
  box(inner,1.98,Z,.48,3.96,.48,'#fffefd','lodgeLime');block(inner,Z,.52,.52);
  box(inner,.56,Z,.67,1.12,.67,'#f5ebe1','lodgeCourse',1.095);box(inner,1.11,Z,.7,.13,.7,'#cbb9a0');
  box(inner,3.52,Z,.74,.28,.74,warm);
  lodgeArch(s*18.115,Z,4.254,2.561,1.073,.44)
 }
 lodgeArch(inner,z,5.179,2.561,1.074,.42,true);
 lodgeDetail(x,z,cx,s);
 box(cx,3.91,z,13.1,.33,6.5,warm);box(cx,4.06,z,13.5,.24,6.88,cream);
 hip(cx,4.58,z,14.85,8.04,1.51);
 for(let j=0;j<11;j++){
  let X=cx-6.2+1.24*j;
  for(let v of [-1,1])box(X,3.923,z+v*3.28,.22,.178,.66,'#c3af97','fine')
 }
 // Folded, decorative lattice outside the pedestrian lane.
 for(let v=0;v<2;v++){
  const p=s*(v?14.08:7.16),N=5;
  for(let j=0;j<=N;j++){
   const xx=p+s*j*.21;
   box(xx,.83,.05,.075,1.49,.13,'#364449','fine');
   box(xx,.13,.04,.14,.25,.28,'#343b40','fine');
   if(j!==N)for(let d of [0,1])beam([xx,d?1.32:.39,.10],[xx+s*.21,d?.39:1.32,.10],.025,.025,'#5a6b70','fine',5);
  }
  box(p+s*.52,1.44,.04,1.17,.083,.14,'#47545b');block(p+s*.52,.04,1.22,.36,1.5)
 }
 for(let v=0;v<3;v++){
  const X=s*(8.77+2.26*v);post(X,2.32,.08,.69,.086,'#757981','solid',10);
  post(X,2.32,.59,.092,.09,'#f6c342','solid',10);box(X,.77,2.32,.17,.034,.17,'#dedbd0');disk(X,2.32,.12,.81)
 }
}
export function entrance(){
 schoolMaterials();
 for(let s of [-1,1])lodge(s);
 // Spherical stone separators at the road edge, staggered away from
 // the two open foot lanes. See the Baidu December 2022 south entrance.
 for(let s of [-1,1])for(let u of [1.43,4.36,7.29,15.71,18.72,21.73,24.74,27.75]){
  const x=s*u,z=13.31,r=.307;
  post(x,z,.043,.139,.195,'#aca08f','solid',12);
  for(let i=0;i<8;i++){
   const a=PI*i/8,b=PI*(i+1)/8;
   beam([x,.431-r*Math.cos(a),z],[x,.431-r*Math.cos(b),z],Math.max(.009,r*Math.sin(a)),Math.max(.009,r*Math.sin(b)),i===3?'#ad8a70':'#d1bea6','solid',12)
  }
  post(x,z,.407,.054,r+.003,'#b99177','fine',12);disk(x,z,.315,.75);ao(x,z,1.56,1.27,.067)
 }
 for(let s of [-1,1])for(let x of [8.51,14.56])strip(x*s,7.9,x*s,13.16,.089,'#d9b56a','base',.062);
 // Low, separated accent blocks under the gold lettering.
 for(let i=-4;i<=4;i++){
  box(i*1.396,.515,.673,.266,.201,.196,'#cfb399','fine');
  box(i*1.396,.604,.782,.203,.046,.067,'#ffebbd','glow')
 }
 const w=13.82;
 block(0,0,w+.46,1.92,2.28);ao(0,0,19.6,5.45);
 box(0,.145,.0,w+.87,.29,2.06,'#d4c8c2','lodgeCourse',1.384);
 box(0,.285,0,w+.927,.061,2.094,'#64574d','fine');
 box(0,.386,0,w+.58,.069,1.683,'#b88c72','fine');
 box(0,.32,.0,w+.5,.145,1.61,'#b9a08e');
 box(0,1.19,0,w,1.62,1.14,'#fff','granite',1.92);
 // Slightly swept upper rim of the name wall, visible in the 2023 gate photograph.
 const crest=u=>2.129+.079*Math.cos(TAU*2.59*u+.42)+.027*Math.sin(u*TAU);
 for(let k=0;k<54;k++){
  const a=k/54,b=(k+1)/54,x=w*(a-.5),X=w*(b-.5),y=crest(a),Y=crest(b);
  for(let sign of [-1,1]){
   let z=sign*.574;
   const P=[[x,1.974,z],[X,1.974,z],[X,Y,z],[x,y,z]];
   if(sign<0)P.reverse();
   quad(P,'#eee6e5','granite',[x*.52,0,X*.52,0,X*.52,.083,x*.52,.083]);
   beam([x,y-.009,z],[X,Y-.009,z],.024,.024,'#bc7564','fine',5)
  }
  quad([[x,y,.574],[X,Y,.574],[X,Y,-.574],[x,y,-.574]],'#ab6651','solid')
 }
 box(0,.46,.589,w,.037,.042,'#cc8c71','fine');
 for(let i=1;i<7;i++)box(-w*.5+i*w/7,1.19,.576,.012,1.57,.008,'#673129','fine');
 rectSign(0,1.24,.649,12.65,1.30,'schoolName','江苏省大丰高级中学',0,{w:3072,h:322,weight:700,gold:true,size:272});
 for(let k=0;k<5;k++)face(.008-.0016*k,1.227+k*.0021,.59+k*.012,12.65,1.30,['#60290f','#7c4925','#925c2a','#a9783a','#c19653'][k],'schoolName');
 rectSign(0,1.25,-.601,8.4,1.24,'schoolMotto','明德至善',PI,{w:1536,h:240,gold:true,size:196});
 for(let s of [-1,1]){
  box(s*6.97,1.036,0,.295,1.85,1.32,'#f1ded1','granite',1.92);
  box(s*6.97,2.014,0,.43,.135,1.41,'#944538');
  box(s*6.97,2.087,0,.385,.034,1.365,'#bc7464','fine');
  // Inlaid sliding-gate runner, drainage slots and painted rail caps.
  for(let d of [-.117,.117]){
   box(s*11.41,.067,d,8.76,.034,.049,'#737a76','fine');
   box(s*11.41,.086,d,8.74,.012,.031,'#b8bdb6','fine')
  }
  for(let x of [8.48,14.56])for(let i=0;i<4;i++){
   let z=2.12+1.92*i;
   box(x*s,1.076,z,.129,.032,.144,'#c9352a','fine');
   box(x*s,.692,z+.055,.087,.272,.012,'#d84c39','fine');
   box(x*s,.69,z+.063,.089,.147,.007,'#f9c553','fine')
  }
  for(let sign of [-1,1]){
   const X=s*11.463+sign*3.962;
   box(X,.062,6.487,.24,.023,8.209,'#6b6f69','fine');
   for(let j=0;j<74;j++)box(X,.081,2.492+j*.109,.193,.021,.058,'#394746','fine')
  }
 }
 fence(-360,0,-28.38,0);fence(28.38,0,121,0);fence(-360,-387,121,-387);
 fence(121,-387,121,0);fence(-360,-387,-360,0)
}
export function flagpole(x,z){
 // Custom waving cloth, including five stars drawn into its material.
 const flagCanvas=canvas(768,512,(g,w,h)=>{
  g.fillStyle='#e7241c';g.fillRect(0,0,w,h);
  function star(cx,cy,r,a){g.fillStyle='#ffe052';g.beginPath();
   for(let i=0;i<10;i++){let t=a+PI*i/5,R=i%2?r*.381966:r;g.lineTo(cx+R*Math.sin(t),cy-R*Math.cos(t))}g.closePath();g.fill()}
  const k=w/30;star(5*k,5*k,3*k,0);
  for(let [X,Y] of [[10,2],[12,4],[12,7],[10,9]])star(X*k,Y*k,k,Math.atan2(5-X,Y-5))
 });
 for(let i=0;i<3;i++)box(x,.11+i*.182,z,6.4-i*.63,.204,3.48-i*.48,'#d2c6b7');
 block(x,z,5.68,2.8,1.62);flagRail(x,z);
 post(x,z,.32,16.9,.093,'#e6e5e2','solid',14);
 const geo=new T.PlaneGeometry(4.4,2.93,24,9);geo.translate(2.2,-1.465,0);
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:material('flagArt',flagCanvas,{wrap:false}).map});
 const m=new T.Mesh(geo,mat);m.position.set(x+.08,17.05,z);m.rotation.y=-.26;scene.add(m);flags.push(m)
}
export function updateFlags(t){
 for(const m of flags){
  const p=m.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   let a=p.getX(i),v=-Math.floor(i/25)*2.93/9;
   p.setZ(i,(Math.sin(a*2.42-t*2.65+v*.32)*.27+Math.sin(a*4.2-t*3.7+v*.55)*.056)*Math.min(1,a));
   p.setY(i,v-a*.067+Math.sin(a*2.1-t*2.43+v*.6)*.045*a)
  }
  p.needsUpdate=true;m.geometry.computeVertexNormals()
 }
}
