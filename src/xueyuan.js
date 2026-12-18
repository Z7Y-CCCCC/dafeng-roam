// 健康西路。临街的两个屋面沿用 CBRA 本地中心，入口外观参看小区
// 图集。楼梯、转角、层高和无号样间均为示意，不重建住户身份与门牌。
import {mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,ao,PI,TAU,seeded,atlas,nightPaint,labelFace,F,sign,stair,timber,chunkGroup,railing} from './siteKit.js';
import {scooter,parked,bikeRow} from './streetLife.js';
const silver='#d2d4ce',pole='#dbdbd2',rust='#914232',plinth='#954f43',iron='#50585b',grey='#8b9196',base=.095,L=3.77,H=3.14,cap=L+H*4,west=7.4,step=3.83;
const bay=i=>west+i*step,greywall='#909397',cream='#f4edda';
function surface(){
 if(mats.xyMottle)return;timber();
 const r=seeded(45287);
 const plaster=material('xyMottle',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#e6e5e2';g.fillRect(0,0,w,h);
  for(let j=0;j<990;j++){
   g.fillStyle=j%2?'#6d635616':'#fffff428';
   const x=r()*w,y=r()*h;g.fillRect(x,y,.25+r()*2.1,r()*19+.5)
  }
  for(let i=0;i<40;i++){
   let x=r()*512,y=r()*512;g.strokeStyle='#5f523616';g.lineWidth=.4+r();
   g.beginPath();g.moveTo(x,y);for(let j=0;j<10;j++){x+=r()*7-3;y+=r()*4;g.lineTo(x,y)}g.stroke()
  }
  grain(g,w,h,14,r)
 }));nightPaint(plaster,.115);
 const tile=material('xyTiles',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#dab5a7';g.fillRect(0,0,w,h);
  for(let i=0;i<8;i++)for(let j=0;j<16;j++){g.fillStyle=['#834134','#8e4838','#984f40','#8a4637'][~~(r()*4)];g.fillRect(i*64+1,j*32+1,62.8,30.95)}
  grain(g,w,h,15,r)
 }));nightPaint(tile,.12);
 const panes=atlas('xyWindow',[4,2,312,310],Array.from({length:8},(_,i)=>i),(g,w,h,j)=>{
  let bg=g.createLinearGradient(0,0,w*.23,h);let colors=['#54636a','#627477','#46585f','#747f7b','#40555d','#556662','#8e8376','#466370'];
  bg.addColorStop(0,colors[j]);bg.addColorStop(.73,'#334449');bg.addColorStop(1,'#62675f');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  for(let x of [0,229-j%3*44]){g.fillStyle=j%3?'#eee5d361':'#9bb1ba74';g.fillRect(x,45,61,261)}
  g.fillStyle='#f1e7d4a3';g.fillRect(0,281,w,3);
  if(j%3===0){g.fillStyle='#152529';g.fillRect(102,55,93,241)}
  for(let y of [5,51,305]){g.fillStyle='#d3dcda';g.fillRect(0,y,w,5)}
  for(let x of [3,100,201,304]){g.fillStyle='#c6cdcb';g.fillRect(x,0,5,h)}
  if(j!==3&&j!==6){
   for(let i=0;i<21;i++){let x=6+i*15;g.fillStyle='#333a3c66';g.fillRect(x+2,4,2,h-5);g.fillStyle='#d6d8d2';g.fillRect(x,4,1.9,h-5)}
   for(let y of [4,116,194,305]){g.fillStyle='#c9cdca';g.fillRect(2,y,309,3.1)}
  }
  grain(g,w,h,10,r)
 });nightPaint(panes,.58,true);
 const fan=material('xyFan',canvas(196,144,(g,w,h)=>{
  g.fillStyle='#deded2';g.fillRect(0,0,w,h);g.translate(72,71);
  for(let i=59;i>=0;i-=2){g.beginPath();g.arc(0,0,i,0,TAU);g.fillStyle=i%4===3?'#647070':'#a7b2ab';g.fill()}
  for(let i=0;i<7;i++){g.rotate(TAU/7);g.fillStyle='#2c3d4040';g.beginPath();g.ellipse(20,3,32,11,.37,0,TAU);g.fill()}
  g.fillStyle='#ad4931';g.fillRect(78,-43,33,9);g.fillStyle='#899592';g.fillRect(81,-29,28,4)
 }));nightPaint(fan,.25);
 const doors=atlas('xyDoors',[3,1,196,406],[0,1,2],(g,w,h,i)=>{
  g.fillStyle=['#485c5b','#6a4435','#586366'][i];g.fillRect(0,0,w,h);g.lineWidth=4;
  for(let j=0;j<2;j++){
   g.strokeStyle='#e3cfaa68';g.strokeRect(15,16+j*193,166,172);g.strokeStyle='#160c0855';g.strokeRect(26,29+j*193,145,149)
  }
  g.fillStyle='#dfc9a4';g.fillRect(157,188,6,36);g.fillRect(132,194,29,6);
  g.fillStyle='#393635';g.fillRect(88,108,7,7);grain(g,w,h,13,r)
 });nightPaint(doors,.19)
}
function condenser(x,y,z,s=1){
 box(x,y,z,.845,.582,.393,'#d0cdbd','fine');labelFaceSafe(x,y,z+.201*s,s);
 for(let u of [-.31,.31])box(x+u,y-.315,z,.05,.052,.483,iron,'fine')
}
function labelFaceSafe(x,y,z,s){face(x,y,z,.805,.551,'#fff','xyFan',s<0?PI:0)}
function windowBay(x,y,z,num,s=1,grille=true){
 const w=2.08,h=1.812;
 box(x,y+.01,z,w+.25,h+.26,.14,'#9da19c','xyMottle',3.41);
 labelFace('xyWindow',num%8,x,y,z+s*.11,w,h,s<0?PI:0);
 box(x,y-.967,z+.094*s,w+.16,.107,.377,'#c9cdca','fine');
 if(grille){
  for(let u of [-1,1])box(x+1.037*u,y,z+.192*s,.034,1.904,.227,'#c7c9c4','fine');
  for(let v of [-.88,.11,.893])box(x,y+v,z+.304*s,2.132,.027,.029,silver,'fine');
 }
}
function exterior(k,side){
 const right=side>0,A=right?west:7,span=right?step*18:70,D=right?-7.83:-9.86,B=right?-21.66:-24.1;
 const C=side*(A+span*.5),near=side*A,E=side*(A+span);
 // Dark ceramic plinth, old grey concrete and two different end-wall paints.
 if(right){
  k.solid((bay(2)+bay(18))/2,L*.5,(D+B)/2,16*step,L,Math.abs(B-D),'#92979b','xyMottle',4.99);
  for(let interval of [[2,4],[6,18]]){
   let [a,b]=interval;
   k.solid((bay(a)+bay(b))*.5,L+H*.5,-13.19,(b-a)*step,H,10.54,'#a7aba9','xyMottle',5)
  }
  k.solid(C,L+2.5*H,-13.19,span,3*H,10.54,'#a5a7a8','xyMottle',5)
 }else k.solid(C,cap*.5,(D+B+2.94)/2,span,cap,Math.abs(B+2.94-D),'#9ca2a6','xyMottle',5);
 for(let v of [0,1,2,3]){
  const y=L+v*H;
  const fg=right?-7.91:D,back=right?-18.46:B+2.94;
  box(C,y-.071,back-1.555,span+.3,.19,3.2,'#e4e4dc','xyMottle',3.68);
  if(right){
   k.ramp(C,back-1.553,span-.02,3.189,y+.024,true);
   k.wall(C,B+.077,span,.14,y+1.06,y-.18);
   for(let X of [near+.054,E-.04])k.wall(X,back-1.491,.12,3.17,y+1.12,y-.15)
  }
  const railZ=back-3.034;
  box(C,y+.36,railZ,span+.148,.795,.178,'#aeb2b1','xyMottle',4);
  box(C,y+.792,railZ,span+.196,.105,.247,'#e2e5e0');
  box(C,y+1.109,railZ,span+.08,.036,.043,'#d3dddc','fine');
  for(let s of [-1,1])box(C+s*(span/2-.041),y+.51,railZ+1.45,.161,1.101,3.031,'#a8aca8');
  for(let i=0;i<18;i++){
   const X=side*(A+(i+.5)*span/18),shade=(i*13+v*23+(right?9:0))%8;
   if(!(right&&v===0&&(i===4||i===5))){
    windowBay(X,y+1.634,fg,shade);
    if((i*5+v+3)%5!==1&&i%3!==0)condenser(X+.98*side,y+.516,fg+.277)
   }
   if(i%2===0){
    const col=X-side*(span/36-.109);
    box(col,y+H*.5,railZ+.105,.261,H,.243,'#eae9e2');
    box(col,y+1.532,railZ+.18,.081,3.118,.152,'#f3f1eb');
    if(i%4===0)post(col+.061,fg+.319,y-.113,H+.222,.062,'#e5e5d9','fine',6)
   }
   for(let j=-2;j<=2;j++)box(X+j*.73,y+.94,railZ,.025,.34,.028,silver,'fine');
   if((i+v)%3===2)condenser(X,y+.412,railZ-.264,-1);
   if(!(right&&!v&&(i<2||i===4||i===5))){
    if(i%2===0){
     box(X,y+1.104,back-.012,1.117,2.224,.135,'#525452');
     labelFace('xyDoors',(i+v)%3,X,y+1.107,back-.088,1.011,2.141,PI)
    }else windowBay(X,y+1.572,back-.055,shade,-1,false)
   }
   if((v+2*i)%5===0){
    const z=railZ-.31;
    box(X,y+2.482,z,3.38,.029,.033,pole,'fine');
    for(const side0 of [-1,1])box(X+side0*1.571,y+2.479,z+.211,.049,.045,.593,pole,'fine');
    for(let n=0;n<3;n++){
     const t=X+(n-1)*.7,hh=.77+.151*((i+n+v)%4);
     box(t,y+2.45-hh/2,z,.53,hh,.039,['#c5d3cd','#8ea5af','#f5eee2','#d0998e','#e0bd82'][(i+n+v)%5],'two');
     box(t,y+2.584-hh,z-.026,.52,.043,.017,'#eae3d3','fine')
    }
   }
  }
  for(let j=0;j<9;j++)box(side*(A+span*(j+.5)/9),y+H-.21,back-1.34,1.095,.061,.144,'#fff1d6','litDecor');
 }
 box(C,cap+.125,(B+D)/2,span+1.06,.32,D-B+1.37,'#d3d6cf','xyMottle',4.1);
 box(C,cap+.377,(B+D)/2,span+.438,.197,D-B+.66,'#a7b1ac','solid');
 const tint=right?'#a5847f':'#93999e',X=near-side*.074;
 box(X,L+H*2,(D+B)/2,.19,H*4,D-B,tint,'xyMottle',4);
 for(let i=0;i<4;i++){
  let y=L+H*i,z=D-3.05;
  labelFace('xyWindow',i%2?2:4,X-side*.115,y+1.66,z,1.71,1.853,-side*PI/2);
  for(let a of [-1,1])box(X-side*.123,y+1.66,z+a*.876,.146,1.899,.051,'#dbd9cf');
  if(i===0||i===2)box(X-side*.05,y-.064,(D+B)/2,.091,.119,D-B,pole)
 }
 for(let [z,h]of [[D-.41,cap-.03],[B+1.06,L+H*3.78]]){
  post(X-side*.184,z,.119,h,.069,pole,'fine',8);
  for(let j=0;j<7;j++)post(X-side*.184,z,1.69+j*2.13,.068,.085,iron,'fine',6)
 }
 let bot=right?[[D,-8.25],[-11.242,B]]:[[D,B]];
 for(let [a,b]of bot){
  let m=(a+b)/2;
  k.solid(X,1.91,m,.23,3.82,a-b,'#69757b','xyMottle',5);
  box(X-side*.13,.532,m,.086,.942,a-b,'#fff','xyTiles',2.21)
 }
 box(X-side*.256,3.262,(B+D)/2,.084,.079,D-B,'#caac72','fine');
 // Side-wall lettering, not a marker over a private dwelling.
 const y=7.418,z=D-6.654,turn=-side*PI*.5;
 sign(right?'②':'①',X-side*.194,y+.916,z,1.227,1.147,turn,{fg:'#6a492e',shadow:false});
 sign('学 苑 公 寓',X-side*.198,y-.284,z,3.824,.822,turn,{fg:'#573c28',shadow:false});
 const a=side*(A+span*.5);
 box(a,.57,D+.06,span,1.003,.132,'#fff','xyTiles',2.08);
 for(let j=0;j<2;j++)box(a,L-.206-j*.144,D+.08,span+.244,.111,.171,j?'#625f58':'#ddded6');
}

function hall(k){
 const u=11.11,lo=-11.27,hi=-18.63,W=2.28;
 k.solid(11.23,1.916,-7.854,7.72,3.751,.247,'#797e7d','xyMottle',3.2);
 k.solid(11.23,L+H*.5,-9.506,7.698,H,3.196,greywall,'xyMottle',3);
 for(let x of [8.648,13.594]){
  k.solid(x,2.221,-14.918,2.43,4.371,7.356,'#d6d2bf','xyMottle',3.652);
  box(x,1.132,-11.221,2.4,1.23,.042,'#93a5a0')
 }
 k.solid(11.23,1.311,-20.146,7.51,2.511,.168,'#c5c6bc');
 box(11.18,2.764,-20.145,7.3,.541,.134,'#87979b');
 for(let side of [-1,1]){
  let z=side>0?-8.36:-11.128;
  box(7.183,1.37,z,.236,2.63,.152,'#415b5d');
  box(7.106,.67,z,.101,1.252,.164,'#b0a998');
  box(7.164,1.501,z,.064,.472,.19,'#cfbd91','fine')
 }
 box(7.296,3.112,-9.738,.402,1.033,3.313,'#596668');
 box(6.688,2.784,-9.738,1.899,.172,3.68,'#556369');
 box(6.631,2.668,-9.738,1.38,.048,.081,'#fff0c8','litDecor');
 sign('学苑公寓',7.058,3.042,-9.744,2.349,.46,-PI/2,{fg:'#ffe8bd',bg:'#344e50',shadow:false});
 stair(k,u,lo,hi,base,L+.024,W,'#c8c5b9','#865331');
 k.wall(11.169,-11.142,7.462,.16,L+H-.214,L+.023);
 // Upper-floor stairwell throat and return rails; open landing at the back.
 for(let x of [9.833,12.386]){
  k.wall(x,-14.916,.129,7.357,L+H-.133,L+.026);
  box(x,L+1.471,-14.875,.132,3.052,7.39,'#dfdfd6','xyMottle',4.4);
  box(x+(x>u?-.07:.07),L+.595,-14.865,.025,1.184,7.38,'#adc4be')
 }
 box(11.11,6.661,-15.042,1.096,.082,.126,'#fff5cd','litDecor');
 box(11.1,L-.075,-9.413,7.71,.16,3.605,'#ebe6d6');
 box(11.152,L-.193,-9.727,1.233,.051,.162,'#fff9d8','litDecor');
 sign('外廊  ↑',11.116,3.289,-11.08,1.361,.422,0,{bg:'#365d5c',fg:'#f3eddb',shadow:false});
 // Ground level closes at the back. No block underneath carries a private address.
 for(let s of [-1,1])for(let j=0;j<13;j++){
  const x=s*(9.252+j*5.407),z=s>0?-21.636:-24.052;
  if(s<0)box(x,1.857,z+1.48,5.432,3.73,2.996,'#9ea4a5','xyMottle',5.6);
  box(x,1.437,z-.082,4.995,2.569,.155,j%4?'#586467':'#736e63','xyMottle',3.4);
  for(let i=0;i<9;i++)box(x,.294+i*.269,z-.166,4.96,.035,.033,'#afb5ae','fine')
 }
 k.wall(-41.961,-22.716,69.97,3.014,3.77);
 k.wall(42.151,-21.691,69.54,.201,3.771);
 k.name('学苑公寓 · 侧门楼梯（示意）',11.21,-13.65,8.1,9.879,1.921);
 k.name('学苑公寓 · 二层外廊',42,-20.06,69.94,3.171,L);
 k.mark('学苑公寓 · 侧门',4.329,-9.768,PI/2,.093,base);
 k.mark('学苑公寓 · 楼梯口',u,-9.189,0,.245,base);
 k.mark('学苑公寓 · 二层外廊',11.358,-19.995,PI*.486,.018,L+.024)
}
const left=bay(4),right=bay(6),center=bay(5);
function sample(k){
 // A single unnumbered, reversible cutaway. Two neighbouring openings
 // and the wall scars make the original pair of dormitory bays legible.
 const front=-7.928,back=-18.483,C=center,W=step*2,f=L+.024;
 const solid=(x,y,z,w,h,d,col,mat='solid')=>k.solid(x,f+y,z,w,h,d,col,mat,3.49);
 k.deck(C,-13.177,W,10.752,f,'#fff8de','deckTimber',.175,3.86);
 box(C,f+3.011,-13.146,W,.139,10.676,'#f3f0e4','xyMottle',4);
 for(const x of [left+.064,right-.064]){
  solid(x,1.493,-13.145,.145,2.984,10.548,'#f9f5e8','xyMottle');
  box(x+(x<C?.087:-.087),f+.074,-13.15,.059,.148,10.52,'#71564b')
 }
 for(let z of [front-.553,back+.496]){
  solid(C,1.449,z,.149,2.93,.936,'#ded7c6','xyMottle');
  box(C,f+.085,z,.204,.156,.938,'#796455')
 }
 box(C,f+2.828,-13.18,.196,.217,10.398,'#ded5be','xyMottle',2.9);
 box(C,f+.005,-13.2,.101,.008,8.514,'#a48a73');
 for(let j=0;j<2;j++){
  const x=bay(j+4.5),wd=2.67,part=(step-wd)/2,op=j===0?1.618:0;
  solid(x,.412,front,step,.824,.194,'#efebdf','xyMottle');
  solid(x,2.78,front,step,.475,.221,'#e1e1d8','xyMottle');
  for(let s of [-1,1])solid(x+(wd+part)/2*s,1.68,front,part,1.791,.21,'#d8d9cf','xyMottle');
  // Through windows use actual street geometry, including the other side of Jiankang Road.
  k.wall(x,front,wd,.122,f+2.722,f+.21);
  for(let m of [-1,-.34,.34,1])box(x+wd*.5*m,f+1.668,front,.047,1.72,.155,'#bfcac9','fine');
  for(let h of [.836,2.106,2.503])box(x,f+h,front,wd+.04,.054,.136,silver);
  for(let m=-7;m<8;m++)box(x+m*.168,f+1.658,front+.325,.018,1.824,.026,'#a5aeb1','fine');
  for(let h of [.768,1.094,2.497])box(x,f+h,front+.325,2.742,.032,.035,'#bfcac6','fine');
  box(x,f+.829,front-.036,2.88,.085,.597,'#d4cdc0');
  for(let side of [-1,1])for(let n=0;n<7;n++){
   const u=x+side*(1.538-n*.047);
   box(u,f+1.584,front-.343-(n%2)*.045,.051,2.404+.012*n,.087,j?'#8badaf':'#d1b585','fine')
  }
  box(x,f+2.831,front-.312,3.453,.044,.043,iron,'fine');
  if(!op){
   solid(x,1.49,back,step,2.98,.182,'#e8e3d6','xyMottle');
   // The second door has been sealed in this sample; no invented unit number.
   box(x,f+1.073,back+.104,1.103,2.146,.019,'#d9d7ca','xyMottle',3.2);
   windowBay(x,f+1.621,back-.083,3,-1,false)
  }else{
   for(let s of [-1,1]){
    solid(x+s*(op+step)*.25,1.49,back,(step-op)/2,2.982,.186,'#f1ecde','xyMottle');
    box(x+s*(op/2+.016),f+1.121,back,.116,2.237,.239,'#6a5041')
   }
   solid(x,2.594,back,op,.818,.196,'#ddd7c5','xyMottle');
   box(x,f+2.234,back,op+.125,.103,.243,'#66503e');
   box(x-.751,f+1.101,back+.69,.083,2.187,1.513,'#765239','deckTimber',2.54);
   box(x-.66,f+1.048,back+1.317,.139,.057,.046,'#c5a665','fine');
   k.wall(x-.75,back+.69,.09,1.52,f+2.21,f);
   sign('双间合并  ·  示意',x+1.333,f+1.53,back-.125,.86,.236,PI,{bg:'#35615b',fg:'#f6ecd1',shadow:false})
  }
  box(x,f+2.866,-13.32,1.273,.096,.245,'#868b80');
  for(let t of [-1,1])box(x,f+2.796,-13.32+t*.063,1.166,.046,.041,'#fff3d6','litDecor')
 }
 // A few loose study props, not an assertion about the original furnishing.
 const desk=bay(5.727),z=-8.977;
 solid(desk,.787,z,1.853,.081,.829,'#b08659','deckTimber');
 for(let a of [-.827,.827])for(let b of [-.338,.338])box(desk+a,f+.385,z+b,.045,.77,.045,'#596b66');
 solid(desk,.419,z-.935,.448,.063,.438,'#81583c');
 for(let a of [-.18,.18])for(let b of [-.174,.174])box(desk+a,f+.192,z-.935+b,.036,.383,.035,iron);
 for(let i=0;i<6;i++){
  const x=desk+.562+Math.sin(i)*.021;
  box(x,f+.843+i*.054,z,.335,.056,.253,['#4a685e','#983d33','#968156'][i%3]);
  box(x,f+.843+i*.054,z-.002,.337,.042,.244,'#f5ead0')
 }
 for(let a of [-1,1])box(desk+a*.112,f+.832,z-.051,.219,.007,.308,'#fff2d4');
 for(let j=0;j<10;j++)box(desk+.109,f+.837,z-.154+j*.02,.175,.001,.002,'#687f8c','fine');
 post(desk-.592,z+.091,f+.838,.187,.073,'#668e94','fine',12);
 for(let i=-1;i<=1;i++)beam([desk-.59,f+.95,z+.089],[desk-.59+i*.063,f+1.141,z+.089+i*.025],.005,.006,i?'#86492d':'#263a47','fine',6);
 k.name('学苑公寓 · 两间打通（示意）',C,-13.247,W,10.582,f);
 k.mark('两间打通 · 示意',bay(4.473),-16.926,2.758,-.036,f);
 k.mark('旧宿舍 · 窗前',C+.446,-10.993,-2.862,-.067,f)
}

function frontage(k){
 const r=seeded(90181);
 // North elevation, December 2022: from the alley westwards. The other
 // wing had grey shutters; do not assign it any imaginary tenants.
 const rows=['状元奶茶','阳光文体','艺术琴行','易视康'];
 const ink=['#272e32','#a23730','#2e6261','#354d63','#ad4431','#55473e','#825239','#506d67'];
 for(const side of [1,-1]){
  const front=side>0?-7.65:-9.67;
  for(let i=0;i<9;i++){
   let x=side*((side>0?west:7)+(i+.5)*step*2),z=front+.059,c=i?ink[(i+(side>0?0:2))%ink.length]:side>0?'#23282b':'#276859';
   if(side<0){
    box(x,1.531,z,7.48,2.97,.177,'#989791');
    for(let l=0;l<23;l++)box(x,.224+l*.119,z+.102,7.29,.021,.031,'#747770','fine');
    box(x,3.212,z+.146,7.664,.5,.317,'#e1dfd7');
    box(x-3.686,1.446,z+.101,.146,2.87,.155,'#606463');k.wall(x,z+.08,step*2,.447,3.71);continue
   }
   if(i>=rows.length)c='#747370';
   box(x,1.514,z,7.383,2.786,.126,'#475558','screenGlass');
   if(side>0&&i<2)for(let a of [-1,1]){
    const u=x+2.167*a;
    for(let m=0;m<4;m++){
     const y=.392+.422*m;
     box(u,y,z+.12,2.699,.052,.166,'#b8aa91');
     for(let v=0;v<11;v++){
      const X=u+(v-5)*.222,b=.16+r()*.202;
      box(X,y+b/2+.028,z+.112,.132+r()*.073,b,.107,['#968267','#ab5842','#dccd96','#8ba4a4','#64746d','#e4e2d7'][~~(r()*6)],'fine')
     }
    }
   }
   for(let a of [-3.701,-.87,0,.87,3.701])box(x+a,1.44,z+.234,.081,2.734,.108,silver);
   for(let a of [-1,1])box(x+.171*a,1.326,z+.342,.036,.441,.065,'#b5b9b4','fine');
   box(x,3.181,z+.132,7.557,1.066,.339,c,'litWall');
   if(side>0&&i<rows.length)sign(rows[i],x,3.21,z+.31,5.65,.814,0,{fg:'#fff5d7',shadow:false});
   box(x,2.631,z+.38,7.604,.102,.486,'#dad9ce');
   box(x,2.569,z+.468,7.337,.033,.104,'#fff1cd','litDecor');
   k.wall(x,z+.11,step*2,.496,3.729);
  }
 }
 // The north elevation is shuttered in the photograph; leave the pavement open.
 for(let s of [-1,1]){
  const X=s*(s===1?6.954:6.627),z=-7.112;
  k.solid(X,.711,z,.449,1.422,.571,'#4e5655');box(X,1.476,z,.481,.067,.583,iron);
  box(X,1.113,z+.29,.333,.504,.092,'#debe7d');
  if(s===1){
   for(let n=0;n<10;n++){
    const x=X-.267-n*.134;
    box(x,.586,z,.061,1.058,.09,'#394a49','fine');
    for(let sign0 of [-1,1])beam([x,.074,z+.071],[x+sign0*.184,1.062,z+.071],.011,.011,iron,'fine',5)
   }
   k.wall(X-.889,z,1.71,.193,1.22,-1,'rail')
  }
 }
 for(let t of [-5.24,-5.55,-5.891])beam([-7.24,7.203,t],[7.44,6.773,t-.33],.011,.011,'#353d3f','fine',5);
 for(let j=0;j<3;j++){
  let x=-6.274+j*.805,z=-16.75;
  k.solid(x,.496,z,.668,.957,.848,j?'#41695b':'#275274','solid');
  box(x,1.017,z,.719,.103,.932,'#31494c')
 }
 for(let i=0;i<6;i++){
  let x=5.766-(i%2)*.25,z=-13.36-i*1.263;
  scooter(x,z,-1.256+.21*r(),i%4,base);
  k.wall(x,z,1.789,1.12,1.273)
 }
 bikeRow(k,-24.34,-6.618,8,0,.969,base);
 for(let [x,z,a,i]of [[-36,2.8,3.1,4],[-22,2.1,.02,1],[38,3.6,3.11,3],[49,3.47,.02,2]]){
  parked(x,z,a,i,base);k.wall(x,z,2.076,4.67,1.76)
 }
 k.name('学苑公寓 · 临街铺面',0,-4.21,154,5.762,base);
 k.mark('学苑公寓 · 临街铺面',17.93,1.523,-.677,.133,base);
 k.mark('学苑公寓 · 巷口',-.079,-3.32,.359,.172,base);
 k.mark('学苑公寓 · 楼后外廊',22.873,-31.713,-2.93,.494,base)
}
export function buildXueyuan(k){
 surface();
 // Open front hardstanding, not an imagined second court or garden.
 k.deck(0,-7.176,161.87,50.356,base,'#d3d1c9','walk',.142,4.237);
 for(let i=-15;i<=15;i++)plane(i*5.12,base+.002,-7.12,.024,49.952,'#8b8b83','base');
 for(let i=-5;i<=3;i++)plane(0,base+.003,i*5.113,161.21,.028,'#8a8c89','base');
 for(let x of [-3.792,3.796])for(let j=0;j<42;j++){
  const z=9-j*.958;plane(x,base+.007,z,.327,.946,'#6b726f','base');
  for(let n=-2;n<=2;n++)plane(x,base+.009,z+n*.172,.271,.034,'#454e4b','base')
 }
 exterior(k,1);exterior(k,-1);hall(k);sample(k);frontage(k);
 k.name('学苑公寓 · 健康西路',0,7.69,162,20.253,base);
 k.mark('学苑公寓 · 健康西路',.29,12.76,.083,.16,base);
 k.s.footTraffic=[[[[-3.1,13],[-3.1,-25.6]],2],[[[1.47,12],[1.47,-24.23]],2],[[[-56,-2.96],[57,-2.96]],4]];
 k.s.xyBays=[{x:42,z:-14.745,w:step*18,d:13.83},{x:-42,z:-16.982,w:70,d:14.24}];
}
