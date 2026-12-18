// Holland Flower Park, the northern end of the explorable corridor.
// Original meshes based on public views. The winding beds, canals and footpaths
// are a visitable interpretation, not a survey or a reproduction of a guide map.
import {T,sim,chunkGroup,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,ao,PI,TAU,clamp,seeded,inPoly,atlas,nightPaint,labelFace,F,sign,siteText,planter,timber} from './siteKit.js';
import {smoothPath,nearPath,riverbank,trail,bridge,willow,trailLamp} from './outdoors.js';
import {tulips} from './tulipField.js';
const iron='#273742',cream='#fff3d6',white='#f8f5eb',sea='#04867c',roof='#354757',brick='#ad5a42',gold='#dda959',beamCol='#384945',light='#ffdf94';
function art(){
 timber();
 const A=material('hhArch',canvas(512,672,(g,w,h)=>{
  let r=seeded(41),d=g.createLinearGradient(0,0,0,h);
  d.addColorStop(0,'#466987');d.addColorStop(.4,'#67829b');d.addColorStop(1,'#182d39');
  g.fillStyle=d;g.beginPath();g.moveTo(5,h);g.lineTo(5,230);g.quadraticCurveTo(12,87,256,3);g.quadraticCurveTo(500,87,507,230);g.lineTo(507,h);g.closePath();g.fill();g.clip();
  for(let i=0;i<17;i++)for(let j=0;j<21;j++){
   g.fillStyle=['#ffdfa42e','#ffffff14','#9ce4ee14','#d3421536','#16265231','#011b2c40'][~~(r()*6)];
   g.fillRect(i*32+2,j*32+2,29,29)
  }
  function ln(x,y,a,b,w=8,c='#312f28'){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  function loop(x,y,R,L,col){g.beginPath();g.arc(x,y,R,0,TAU);g.lineWidth=L;g.strokeStyle=col;g.stroke()}
  for(let R of [148,117,48])loop(256,258,R,13,'#d1bb89');
  for(let i=0;i<14;i++){
   let t=i*TAU/14,x=256+Math.sin(t)*82,y=258+Math.cos(t)*82;loop(x,y,32,7,'#f1dfae');
   ln(256+Math.sin(t)*148,258+Math.cos(t)*148,256+Math.sin(t)*362,258+Math.cos(t)*362,6,'#b6a681')
  }
  ln(0,437,w,437,17,'#ead9b5');
  for(let j=0;j<9;j++)ln(j*64,440,j*64,h,13,'#dbceb7');
  for(let i=0;i<4;i++)ln(0,488+i*49,w,488+i*49,5);
  grain(g,w,h,15,r)
 }),{alphaTest:.4,wrap:false,shadow:false});nightPaint(A,.894);
 const C=material('hhClock',canvas(384,384,(g,w,h)=>{
  g.translate(192,192);g.fillStyle='#eee6ce';g.beginPath();g.arc(0,0,185,0,TAU);g.fill();g.lineWidth=14;g.strokeStyle='#56503d';g.stroke();
  for(let i=0;i<60;i++){
   g.fillStyle='#333d3a';g.fillRect(-2,-175,i%5?3:6,i%5?10:19);g.rotate(TAU/60)
  }
  g.textAlign='center';g.textBaseline='middle';g.font='bold 35px Georgia';
  for(let i=0;i<12;i++){g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],0,-126);g.rotate(TAU/12)}
  g.save();g.rotate(-1.05);g.fillRect(-7,-94,14,124);g.restore();g.rotate(1.011);g.fillRect(-5,-142,10,180)
 }),{wrap:false,alphaTest:.4,shadow:false});nightPaint(C,.92);
 const H=material('hhEntry',canvas(1800,440,(g,w,h)=>{
  let d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,'#2bb8a7');d.addColorStop(1,'#05736c');
  g.beginPath();g.moveTo(10,402);g.lineTo(10,148);g.quadraticCurveTo(902,-120,1790,148);g.lineTo(1790,402);g.quadraticCurveTo(900,460,10,402);
  g.fillStyle=d;g.fill();g.strokeStyle='#eff1cd';g.lineWidth=8;g.stroke();
  g.textAlign='center';g.textBaseline='middle';g.font='bold 185px KaiTi,STKaiti,'+F;
  g.shadowColor='#0d4f46';g.shadowOffsetX=4;g.shadowOffsetY=5;g.shadowBlur=3;g.fillStyle='#fff2ad';
  for(let i=0;i<4;i++)g.fillText('荷兰花海'[i],426+i*315,188);
  g.shadowBlur=0;g.font='600 45px Georgia';g.fillStyle='#fff7d3';g.fillText('H O L L A N D    F L O W E R    P A R K',900,344);
  for(let s of [-1,1]){
   g.save();g.translate(900+s*691,223);g.rotate(s*.32);
   for(let i=-1;i<=1;i++){g.save();g.rotate(i*.52);g.beginPath();g.ellipse(0,-30,22,54,0,0,TAU);g.fillStyle=i===0?'#ffbb36':'#f47063';g.fill();g.restore()}
   g.beginPath();g.ellipse(-11,63,13,46,.39,0,TAU);g.fillStyle='#b9dc9e';g.fill();g.restore()
  }
 }),{shadow:false,wrap:false,alphaTest:.37,side:T.DoubleSide});nightPaint(H,.928);
 const pins=atlas('hhPins',[2,3,512,107],['圣劳伦斯文化中心   ↑','风车花田   ←','水岸花径   →','景区出口   ↓','花园小屋   →','观花长廊   ←'],(g,w,h,t)=>{
  g.fillStyle='#174f47';g.fillRect(0,0,w,h);g.strokeStyle='#c3cab0';g.lineWidth=2;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#f7f1d7';g.font='600 47px '+F;g.fillText(t,w*.504,h*.528,w-25)
 });nightPaint(pins,.43);
}
function gate(k){
 const teal='#068779';
 k.deck(0,1.62,53.6,39,.081,'#eee3d4','plaza');
 for(let u of [-1,1]){
  let X=u*15.8;
  for(let s of [-1,1]){
   const x=X+s*7.12;
   for(let z of [1.2,-5.4]){
    k.circle(x,z,.285);post(x,z,.02,7.18,.27,teal,'solid',12);post(x,z,.11,.685,.423,'#475c56');
    for(let y of [1.08,6.01,6.26,6.54])post(x,z,y,.128,.319,cream,'fine',9);
    beam([x,6.827,z],[x,7.463,z],.35,.061,cream,'solid',9)
   }
   beam([x,5.83,1.2],[x,5.83,-5.4],.12,.12,teal)
  }
  for(let z of [1.3,-2.1,-5.5]){
   for(let t of [-1,1]){
    const A=i=>[X+i*t,7.32-i*.189,z],B=i=>[X+i*t,5.618,z];
    for(let j=0;j<8;j++){
     beam(j%2?A(j):B(j),j%2?B(j+1):A(j+1),.062,.062,cream,'fine');
     if(z===1.3)beam([X+t*j,5.55,z],[X+t*(j+1),5.55,z],.04,.04,light,'litDecor',5)
    }
    beam(A(0),A(8.28),.117,.117,cream);beam(B(0),B(7.24),.133,.133,teal)
   }
  }
  for(let u of [-1,1]){
   quad([[X,7.378,1.789],[X+u*8.376,5.815,1.789],[X+u*8.376,5.815,-6.469],[X,7.378,-6.469]],'#4a9990','two');
   beam([X+u*8.376,5.846,1.79],[X,7.38,1.79],.09,.09,white)
  }
  for(let i=0;i<6;i++){
   let x=X+(i-2.5)*2.23;
   k.solid(x,.618,-1.075,.347,1.124,1.993,'#697e79');
   box(x,1.201,-1.067,.369,.113,2.091,'#b2c2b6');box(x,1.18,-.031,.225,.146,.039,'#92df89','litDecor');
   if(i%2===0){post(x,-1.03,1.29,.5,.028,iron);box(x,1.893,-1.03,.258,.24,.149,iron);face(x,1.905,-.95,.137,.16,'#74c2bc','litDecor')}
  }
  planter(k,u*17.03,8.453,12.7,1.652,.036);
  k.tree(u*26.363,-3.29,10.17,4.032);k.tree(u*25.39,6.926,9.286,3.656)
 }
 for(let z of [1.18,-5.5]){
  beam([-8.66,5.844,z],[8.66,5.844,z],.173,.173,teal);
  for(let i=0;i<32;i++){
   const pt=j=>[-8.75+17.5*j/32,6.003+1.059*Math.sin(PI*j/32),z];beam(pt(i),pt(i+1),.104,.104,cream)
  }
 }
 face(0,6.11,1.522,18.084,4.42,white,'hhEntry');
 sign('一 路  花 开     ·     再 会 大 丰',0,5.845,-5.796,15.472,1.423,PI,{bg:'#126e65',fg:'#fff4ce'});
 for(let s of [-1,1]){
  for(let z of [6,-11.76,-27,-43.3])trailLamp(k,s*7.2,z,4.68);
  for(let i=0;i<8;i++){
   const x=s*(4.21+i*.516);post(x,-.2,.071,.996,.062,iron,'fine',6);post(x,-.2,1.057,.093,.088,gold,'fine',6)
  }
  for(let z of [-13,-22.6,-33.7,-47]){
   for(let x of [11.74,19.74])k.tree(x*s,z,8.497+(x%2),3.82)
  }
  k.seat(s*8.47,-24.5,-s*PI/2)
 }
 for(let x of [-4.3,-3.91,3.91,4.3])plane(x,.089,-12,.128,42,'#9b6e59','base');
 k.name('荷兰花海 · 南广场',0,-3.5,55,40)
}
function blades(k,root,x,y,z,R,yaw,idx){
 const blades=chunkGroup(()=>{
  for(let j=0;j<4;j++){
   const a=j*PI/2,c=Math.cos(a),s=Math.sin(a),pt=(l,u,d=0)=>[l*c-u*s,l*s+u*c,d];
   const W=R*.162,frame=idx%2?'#412f20':'#293744',grid=idx%2?'#f5d38d':'#ece5ca';
   beam(pt(.03,0),pt(R,0),R*.0125,R*.0072,frame,'solid',7);
   beam(pt(R*.126,0,.043),pt(R,0,.043),R*.0046,R*.0039,grid,'fine',6);
   for(let m=1;m<5;m++)beam(pt(R*.266,W*m/4),pt(R,W*m/4),.034,.031,m===4?frame:grid,'solid',5);
   for(let i=0;i<=15;i++){
    let t=R*(.266+.734*i/15);
    beam(pt(t,-.083),pt(t,W+.041),.036,.036,i%5===0?frame:grid,'solid',5)
   }
   if(idx%2)quad([pt(.306*R,.041,-.052),pt(.97*R,.041,-.052),pt(.97*R,W*.429,-.052),pt(.306*R,W*.429,-.052)],'#ffe4a6','two');
   beam(pt(.386*R,W*.977,.024),pt(.986*R,W*.977,.024),.034,.038,light,'litDecor',5)
  }
  beam([0,0,-.18],[0,0,.237],.526,.439,brick,'solid',15);
  beam([0,0,.244],[0,0,.331],.424,.023,gold,'solid',15)
 });
 let parent=new T.Group();parent.position.set(x,y,z);parent.rotation.y=yaw;parent.add(blades);root.add(parent);
 k.tick(t=>{blades.rotation.z=.361+.967*idx-t*(.153+.031*idx)+.062*Math.sin(t*.32)})
}
function mill(k,root,x,z,a,idx){
 const H=idx===0?17.343:idx===1?14.33:16.292;
 const f=(u,h,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,h,z-Math.sin(a)*u+Math.cos(a)*v];
 const C=idx%2?'#e7d9ae':'#47a8d4';
 k.circle(x,z,4.525);ao(x,z,17.17,14.1,.125);
 beam(f(0,.091,0),f(0,H-4.323,0),4.429,2.265,C,'solid',12);
 for(let i=0;i<14;i++){
  const t=i/14,d=4.437-2.16*t,y=.19+(H-4.513)*t;
  beam(f(0,y,0),f(0,y+.085,0),d+.047,d+.035,i%5===0?white:shade(C,.754),'fine',12)
 }
 for(let i=0;i<12;i++){
  const t=(i+.5)*TAU/12;beam(f(Math.cos(t)*4.317,.202,Math.sin(t)*4.317),f(Math.cos(t)*2.234,H-4.153,Math.sin(t)*2.234),.046,.044,white,'solid',6)
 }
 const point=(u,d,y)=>f(u,y,d);
 for(let u of [-1,1]){
  for(let d of [-1,1]){
   let q=point(u*3.45,d*2.72,0);post(q[0],q[2],.079,H-4.06,.157,iron);k.circle(q[0],q[2],.146)
  }
 }
 beam(f(0,H-4.315,0),f(0,H-4.09,0),4.95,4.94,white,'solid',12);
 for(let j=0;j<12;j++){
  const a=(j+.0)*TAU/12,b=(j+1)*TAU/12;
  const at=t=>f(Math.cos(t)*4.95,H-4.32,Math.sin(t)*4.95);
  quad([f(0,H-4.32,0),at(a),at(b)],'#3d4547','two')
 }
 beam(f(0,H-4.086,0),f(0,H+.629,0),3.913,3.719,'#2b3239','solid',12);
 beam(f(0,H+.608,0),f(0,H+2.564,0),3.878,2.061,'#232931','solid',12);
 beam(f(0,H+2.564,0),f(0,H+3.09,0),2.061,.011,'#2f3539','solid',12);
 for(let y of [H-4.12,H-3.833,H+.512]){
  beam(f(0,y,0),f(0,y+.097,0),3.978,3.978,y>H?cream:iron,'solid',12)
 }
 for(let i=0;i<12;i++){
  const t=i*TAU/12;beam(f(Math.cos(t)*3.85,H-4.12,Math.sin(t)*3.85),f(Math.cos(t)*3.735,H+.544,Math.sin(t)*3.735),.049,.05,'#667074','fine',6)
 }
 beam(f(0,H,2),f(0,H,5.32),.565,.427,'#5d4f38','solid',12);
 const P=f(0,H,5.405);blades(k,root,...P,H*.835,a,idx);
 const door=f(0,1.923,4.39);
 face(door[0],door[1],door[2],2.26,3.703,cream,'solid',a);
 face(door[0]+Math.sin(a)*.03,door[1]-.092,door[2]+Math.cos(a)*.03,1.982,3.484,'#425046','fine',a);
 for(let u of [-1,1])for(let j=0;j<=14;j++){
  let t=.156+j*.127,xx=u*Math.sin(t)*9.25+x,zz=Math.cos(t)*9.25+z;
  post(xx,zz,.075,1.081,.052,white,'fine',5);
  if(j<14)for(let h of [.359,.832])beam([xx,h,zz],[u*Math.sin(t+.127)*9.25+x,h,Math.cos(t+.127)*9.25+z],.042,.042,white,'fine',5)
 }
 k.tests.push((X,Z,r)=>Math.abs(Math.hypot(x-X,z-Z)-9.25)<.058+r&&Math.abs(x-X)>1.3&&Z>z-3.6);
 k.name('荷兰花海 · 风车花田',x,z+7,51,48)
}


function gable(x,z,w,d,h,top,wall,tiles,tileMat='two',edge=white){
 for(let s of [-1,1]){
  let X=x+s*(w*.5+.397),D=d/2+.613;
  const a=[X,h,z+D],b=[X,h,z-D],c=[x,h+top,z-D],e=[x,h+top,z+D];
  quad([a,b,c,e],tiles,tileMat,[0,0,d/4,0,d/4,top/3.1,0,top/3.1]);
  beam(a,e,.174,.171,edge,'solid',7);beam(b,c,.135,.135,edge,'solid',7);
  beam(a,b,.097,.097,edge,'fine',6);
  const front=z+d*.5*s;
  quad([[x-w*.5,h-.06,front],[x+w*.5,h-.06,front],[x,h+top-.06,front]],wall,'two')
 }
 beam([x,h+top,z-d*.5-.68],[x,h+top,z+d*.5+.68],.149,.149,tiles,'solid',8)
}
function cottage(k,x,z,c){
 const fill=c||'#3c9857';
 k.solid(x,2.614,z,14.283,5.28,16.61,fill);
 gable(x,z,14.276,16.61,5.24,6.69,fill,'#ce8876','tile');
 for(let s of [-1,1]){
  let Z=z+s*8.36;
  for(let i=-3;i<=3;i++){
   const X=x+2.047*i,Y=10.99-1.905*Math.abs(i);
   if(i!==0)face(X,2.696,Z,1.81,3.51,'#b4d0d1','screenGlass',s===1?0:PI);
   if(Math.abs(i)<3)face(X,(Y+5.233)*.5,Z,1.828,Y-5.236,'#e3edee','screenGlass',s===1?0:PI);
   box(X-1.024,Math.max(Y,5.2)*.5,Z,.134,Math.max(Y,5.2),.148,white)
  }
  for(let Y of [.864,4.556,5.06])box(x,Y,Z,14.454,.145,.199,white);
  box(x,1.988,Z+.148*s,1.827,3.928,.214,'#25423b');
  box(x,2.507,Z+.269*s,1.5,2.416,.12,'#b3d4cf','screenGlass');
  box(x,4.186,Z+.35*s,3.218,.232,1.295,cream);
  for(let i=0;i<5;i++){
   let v=z-6.56+i*3.248;box(x+s*7.169,2.581,v,.231,3.338,2.428,white);
   box(x+s*7.234,2.586,v,.184,3.117,2.258,'#bfdfd7','glass');
   box(x+s*7.349,2.586,v,.031,3.123,.133,white)
  }
  k.tree(x+s*10.03,z+4.79,8.9,3.61);
  for(let v of [-3.29,3.29])planter(k,x+v,z+9.586,3.429,1.107)
 }
 sign('花 园 小 屋',x,4.546,z+9.379,3.972,.915,0,{bg:'#146441',fg:'#ffe6a4'});
 k.name('荷兰花海 · 花园小屋',x,z+12,29,21)
}
function chapel(k,x,z){
 // The tall clock tower, broken gables and white buttresses are visible across the beds.
 const X=x,Z=z+27,W=43.74,D=54.2;
 k.solid(x,9.05,z,W,18.149,D,white,'wall',5.5);
 k.solid(x,4.454,z,51.53,8.93,49.9,'#f2e0d0','wall',4.5);
 gable(x,z,W,D,18.136,12.872,white,roof,'two','#6b7980');
 for(let s of [-1,1]){
  for(let j of [-1,1]){
   let u=x+21.893*s,v=z+26.915*j;
   box(u,9.711,v,1.683,19.36,1.684,white,'wall',3);
   for(let y of [2.836,7.822,12.112,17.781,19.21])box(u,y,v,2.026,.372,2.028,'#d2cab6');
   beam([u,19.391,v],[u,24.783,v],1.32,.033,roof,'solid',7)
  }
  for(let i=-4;i<=4;i++){
   const v=z+i*5.444;
   const X=x+s*25.841;
   face(X,4.035,v,3.657,5.811,white,'hhArch',s*PI/2);
   face(x+s*21.978,14.059,v,2.714,4.483,white,'hhArch',s*PI/2);
   if(i<4){
    let V=v+2.74;
    box(x+s*25.774,4.689,V,1.448,9.367,.768,white);
    box(x+s*21.881,13.502,V,1.065,9.442,.597,white);
    beam([x+s*22.1,18.067,V],[x+s*22.1,20.361,V],.514,.02,cream,'solid',5);
    box(x+s*25.8,8.498,V,1.772,.253,1.382,'#d0bea7')
   }
  }
  box(x+s*22,17.961,z,.623,.618,54.662,'#e6dfd0');
  box(x+s*22,17.598,z,.697,.148,54.665,light,'litDecor');
  const A=x+s*26.957,B=x+s*21.646;
  quad([[A,8.931,z+25.47],[A,8.931,z-25.47],[B,12.064,z-25.47],[B,12.064,z+25.47]],roof,'two');
  beam([A,8.977,z+25.48],[A,8.977,z-25.48],.124,.124,light,'litDecor',6)
 }
 for(let s of [-1,1]){
  const front=z+s*(D/2+.14),a=s===1?0:PI;
  let u=x;
  k.solid(x,9.883,front+s*1.583,23.584,19.689,3.521,white,'wall',3.419);
  gable(x,front+s*1.593,23.62,3.53,19.712,12.351,white,roof,'two','#e4dbc7');
  const v=front+s*3.428;
  face(x,12.634,v,12.371,9.704,white,'hhArch',a);
  box(x,7.624,v,13.832,.632,.741,'#d3c5ac');
  box(x,7.306,v+s*.391,14.084,.117,.117,light,'litDecor');
  box(x,18.814,v,23.083,.51,.581,'#dacbb3');
  for(let t of [-1,1]){
   for(let d of [8.972,11.822]){
    let X=x+t*d;
    box(X,10.133,v,1.041,20.243,.91,'#f5eddf');box(X,18.447,v,1.494,.296,1.293,'#c9bca2');
    box(X,7.71,v,1.517,.476,1.277,'#c9bca2');box(X,1.339,v,1.301,2.69,1.355,'#e2d9c4');
    beam([X,20.112,v],[X,24.239,v],.896,.013,roof,'solid',5)
   }
   face(x+t*4.56,21.493,v,3.728,3.606,white,'hhClock',a);
   face(x+t*9.958,12.631,v,1.439,4.621,white,'hhArch',a);
   for(let d of [14.801,19.056]){
    face(x+t*d,12.859,front,2.813,5.792,white,'hhArch',a);
    face(x+t*d,4.556,front,2.948,5.891,white,'hhArch',a);
    box(x+t*d,8.495,front,5.371,.385,.643,'#e0d8c3')
   }
  }
  for(let i=-1;i<=1;i++){
   let X=x+i*4.462;face(X,3.861,v+s*.012,3.716,6.396,white,'hhArch',a);
   box(X,2.248,v+s*.049,3.117,4.422,.22,'#6c4431');
   for(let t of [-1,1]){
    box(X+.761*t,2.103,v+s*.189,1.348,3.86,.092,'#866144');
    box(X+.761*t,3.016,v+s*.237,1.109,1.712,.063,'#435969','screenGlass')
   }
  }
  face(x,25.379,v+s*.016,1.591,3.223,cream,'hhArch',a);
  for(let u of [-1,1])box(x+u*14.582,1.21,front+s*.1,13.68,2.43,.378,'#ede3cc','wall',4.95);
  // Keep the three double door leaves unobscured by the low wall.
  for(let i=-1;i<=1;i++)for(let t of [-1,1])box(x+i*4.462+.766*t,1.195,v+s*.315,1.427,2.185,.123,'#795235');
  for(let t of [-1,1])k.wall(x+14.582*t,front,13.68,.41,2.57)
 }
 // Three narrowing octagonal stages with an open lantern and clock faces.
 const tx=x+2.701,tz=z+8.61;
 box(tx,29.889,tz,9.305,12.153,9.295,'#455362');
 for(let i=0;i<4;i++){
  const a=i*PI*.5;
  face(tx+4.729*Math.sin(a),33.135,tz+4.729*Math.cos(a),3.346,3.346,white,'hhClock',a);
  let ux=tx+Math.sin(a+PI/4)*6.45,v=tz+Math.cos(a+PI/4)*6.45;
  beam([ux,29.69,v],[ux,38.901,v],.343,.019,iron,'solid',6)
 }
 for(let [y,y1,r]of [[35.912,40.092,4.382],[40.13,44.106,2.781],[44.188,48.071,1.573]]){
  beam([tx,y-.36,tz],[tx,y+.22,tz],1.23*r,1.174*r,'#344252','solid',8);
  beam([tx,y+.22,tz],[tx,y1,tz],.82*r,.814*r,'#8eb4c5','screenGlass',8);
  for(let j=0;j<8;j++){
   const a=TAU*j/8,X=tx+r*Math.sin(a),Z=tz+r*Math.cos(a);
   post(X,Z,y,y1-y,.217,iron,'solid',7);
   beam([X,y1,Z],[X,y1+1.023,Z],.2,.02,gold,'solid',5)
  }
  beam([tx,y1-.081,tz],[tx,y1+.143,tz],r*1.12,r*1.15,light,'litDecor',8)
 }
 beam([tx,48.13,tz],[tx,50.762,tz],2.023,.036,iron,'solid',8);post(tx,tz,50.527,1.377,.085,gold);
 for(let s of [-1,1]){
  for(let i=0;i<7;i++)k.tree(x+s*(32.613+i*1.92),z-20.211+i*7.465,7.088+i*.395,3.576);
  for(let i=0;i<4;i++)trailLamp(k,x+s*(8.911+i*6.693),Z+9.106,4.141);
  for(let j=0;j<4;j++)planter(k,x+s*(10.311+j*5.68),Z+6.109,5.036,1.896,.096)
 }
 k.name('圣劳伦斯文化中心',x,z+25,65,54)
}
function orange(k,x,z,L,w,pass,high,vert=false){
 bridge(k,x,z,L,w,pass,high,vert,false);
 for(let s of [-1,1])for(let i=0;i<48;i++){
  const P=(j,h=0)=>{
   let t=2*j/48-1,r=t*L/2,deck=.216+high*(1-t*t);
   let y=h===1?deck+.13:h===0?Math.max(.006,(1-(t/.628)**2)*(high-.191)):.5*deck;
   const d=s*(w*.5+.086);return vert?[x+d,y,z-r]:[x+r,y,z+d]
  };
  quad([P(i),P(i+1),P(i+1,1),P(i,1)],i%2?'#c8562c':'#d55d32','two');
  beam(P(i,1),P(i+1,1),.081,.081,light,'litDecor',5);
  beam(P(i),P(i+1),.061,.061,'#f9b575','fine',5)
 }
}
function signpost(k,x,z,ls=[0,1,2]){
 post(x,z,.069,3.34,.087,beamCol,'solid',8);k.circle(x,z,.139);
 for(let [j,i]of ls.entries()){
  box(x,3.166-j*.471,z,2.103,.422,.09,beamCol);
  labelFace('hhPins',i,x,3.166-j*.471,z+.051,2.092,.413);
  labelFace('hhPins',j===0?3:i,x,3.166-j*.471,z-.051,2.092,.413,PI)
 }
}
function festival(k,root,paths,water,gaps){
 const rows=[],r=seeded(3435);
 for(const [P,width] of paths){
  if(width<4.41)continue;
  let next=r()*18;
  for(let j=1;j<P.length;j++){
   let a=P[j-1],b=P[j],len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
   while(next<len){
    let s=r()>.49?1:-1,R=width/2+.65;
    let x=a[0]+next*dx+dz*s*R,z=a[1]+next*dz-dx*s*R;
    next+=15.8+r()*8.74;
    if(z>-49||Math.abs(x)<5.3&&Math.abs(z+104)<34||Math.abs(x+78)<21&&Math.abs(z+192)<6||Math.abs(x+210)<23&&Math.abs(z+395)<6||Math.abs(x-30)<19&&Math.abs(z+57)<6)continue;
    if(water.some(p=>inPoly(x,z,p)||nearPath(p,x,z,2.8))||paths.some(([a,w])=>nearPath(a,x,z,w*.5+.251))||rows.some(([u,v])=>Math.hypot(x-u,z-v)<9.48))continue;
    rows.push([x,z]);
    if(r()<.686)trailLamp(k,x,z,3.849+r()*.427);
    else if(r()>.471){k.seat(x,z,Math.atan2(-dz*s,dx*s),.07);gaps.push([x,z,2.1,1.31])}
    else{k.tree(x,z,6.126+r()*4.507,3.217);gaps.push([x,z,1.429,1.37])}
   }
   next-=len
  }
 }
 // Decorative hoops, referencing the evening walk. They are real arch gaps.
 const hues=['#ffcf83','#ff97a8','#87dce6','#fbefe5'];
 for(let i=0;i<12;i++){
  const x=123.6+i*3.1416,z=-161;
  for(let s of [-1,1]){
   post(x,z+s*3.283,.079,1.651,.068,beamCol,'fine');k.circle(x,z+s*3.283,.078)
  }
  const pt=m=>[x,1.714+3.283*Math.sin(PI*m/24),z+3.283*Math.cos(PI*m/24)];
  for(let j=0;j<24;j++)beam(pt(j),pt(j+1),.057,.057,hues[i%4],'litDecor',6);
  plane(x,.093,z,7.84,8.42,'#fff','lightCone')
 }
 k.name('荷兰花海 · 流光长廊',141,-161,48,10);
 k.mark('流光长廊',115.16,-161,PI/2,.019)
}

export function buildTulips(k,root){
 art();
 const paths=[],water=[],pass=[],gaps=[],r=seeded(13611),loop=[];
 const plant=(x,z,h=8.4,d=3.721)=>{k.tree(x,z,h,d);gaps.push([x,z,1.41,1.57])};
 const route=(a,w=4.563,round=true,main=false,ring=false)=>{
  const P=round?smoothPath(a,false,4.1):a;
  if(ring)loop.push(...(loop.length?P.slice(1):P));
  const along=trail(k,P,w,main?'#e0b599':'#eee5ce',main?'walk':'plaza',main?.088:.072,4.22,null,main?'#f1e3c5':'#b68a66');
  paths.push([P,w]);return along
 };
 // Hide the map's low-detail canal underneath the site-specific banks and grass.
 plane(-35,.018,-240,863,514,[.552,1.132,.476],'grass',7.35);
 const canal=smoothPath([[33,16.9],[36,-38],[26,-62],[10,-94],[-48,-155],[-93,-212],[-128,-274],[-173,-315],[-224,-420],[-248,-496.9]],false,4.177);
 const left=[],right=[];
 for(let i=0;i<canal.length;i++){
  let a=canal[Math.max(0,i-1)],b=canal[Math.min(i+1,canal.length-1)],p=canal[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),w=8.71+Math.sin(i*.141)+Math.sin(i*.307)*.46;
  left.push([p[0]+dz/L*w,p[1]-dx/L*w]);right.unshift([p[0]-dz/L*w,p[1]+dx/L*w])
 }
 const edge=[...left,...right],pond=Array.from({length:92},(_,j)=>{
  const a=TAU*j/92;return [47.17+Math.sin(a)*(61.136+3.125*Math.sin(a*5)), -252.334+Math.cos(a)*(33.127+2.664*Math.cos(a*4))]
 });
 water.push(edge,pond);riverbank(k,edge,pass,.76);riverbank(k,pond,pass,1.156);
 orange(k,0,-104,65,8.134,pass,2.989,true);
 orange(k,-78,-192,43.7,6.347,pass,2.68);
 bridge(k,-211,-395,44,5.5,pass,1.916,false,false);
 bridge(k,30,-57,38.8,6.424,pass,1.53,false,false);
 gate(k);gaps.push([0,-10,27,-26]);
 // Trace a single continuous, user-walkable loop, including four bridges.
 route([[0,20.63],[0,-57]],9.02,false,true);
 route([[0,-57],[0,-141.2]],7.926,false,true,true);
 route([[0,-141.2],[-2.86,-166.2],[-21.66,-190],[-52,-192]],7.166,true,true,true);
 route([[-52,-192],[-106,-192]],6.285,false,true,true);
 route([[-106,-192],[-140,-190],[-177,-168],[-208,-163],[-282,-197],[-323,-252],[-299,-315],[-241,-366],[-237,-395]],5.331,true,true,true);
 route([[-237,-395],[-182,-395]],5.359,false,true,true);
 route([[-182,-395],[-101,-423],[6,-403],[161,-425],[268,-398],[314,-321],[292,-253],[242,-214],[197,-145],[225,-97],[153,-51],[87,-65],[53,-57]],5.097,true,true,true);
 route([[53,-57],[0,-57]],6.308,false,true,true);
 k.s.loop=loop;
 route([[0,-141.2],[13,-178],[3.162,-204],[-20.47,-228.8],[-25.36,-267.79],[-7,-292],[47,-298.2],[100,-291],[121.5,-266.741],[118.47,-222],[94,-208.216],[53,-202.118],[23.92,-194.551],[13,-178]],5.978,true,true);
 route([[-33.56,-191.64],[-36.713,-239],[-49.82,-288.72],[-24,-346],[-53,-392],[-101,-423]],4.62);
 route([[47,-298.2],[47,-305]],7.732,false,true);
 route([[-127.25,-190.8],[-150,-246],[-213,-284],[-241,-366]],4.422);
 route([[-127.25,-190.8],[-121,-116],[-155,-76],[-212,-91],[-208,-163]],4.82);
 route([[-125.42,-150.802],[-94,-111],[-51,-101],[-15,-62],[0,-57]],4.816);
 route([[-282,-197],[-363,-107],[-415,-148],[-383,-269],[-395,-377],[-312,-433],[-237,-395]],4.217);
 route([[13,-178],[57.5,-155],[93.554,-161],[117.513,-161]],5.632);
 route([[117.513,-161],[166.001,-161]],5.76,false);
 route([[166.001,-161],[182,-161],[197,-145]],5.631);
 route([[94,-208.216],[109,-181],[93.554,-161],[104,-127],[86,-88],[87,-65]],4.764);
 route([[100,-291],[129,-317],[142,-359],[161,-425]],4.61);
 route([[121.5,-266.741],[179,-241],[230,-269],[256,-352],[268,-398]],4.721);
 route([[166.001,-161],[156,-129],[110,-101],[86,-88]],3.551);
 route([[-140,-190],[-198,-219],[-246,-216],[-282,-197]],3.418);
 route([[-353,-123],[-288,-66],[-202,-66],[-155,-76]],3.83);
 route([[-25.36,-267.79],[-69.529,-258.97],[-49.82,-288.72]],3.449);
 for(let [x,z,u,v] of [[0,-57,8,8],[0,-141.2,7,6],[-129,-190.19,12,9],[13,-178,7,7],[47,-298.2,17,7],[118,-161,6,5],[-237,-395,6,6]]){
  oval(x,.095,z,u,v,'#e8d7be','walk',42,4.54);gaps.push([x,z,u+.1,v+.1])
 }
 k.deck(47,-307.2,62.71,17.2,.146,'#eee7d3','plaza');gaps.push([47,-333,35,-35]);
 chapel(k,47,-337);
 for(const [idx,x,z,dir] of [[0,-113,-165,.225],[1,142.63,-183.97,-.48],[2,-263.4,-364.6,-.15],[3,234,-303,.65]]){
  oval(x,.085,z,14.642,13.512,'#e8dbc1','walk',56,5.72);gaps.push([x,z,14.732,13.7]);mill(k,root,x,z,dir,idx)
 }
 for(let [x,z]of [[-78.1,-138],[82.916,-115.512],[-303.401,-243.6],[200,-290.2]]){
  cottage(k,x,z);gaps.push([x,z,13.51,-14.724]);
  plane(x,.12,z+10.647,24.213,8.34,'#e2d6ba','plaza',4.435)
 }
 for(let [x,z,I]of [[-5.991,-41.3,[0,1,2]],[-6.27,-147.44,[1,0,4]],[17.1,-186.478,[0,5]],[89.72,-168.65,[5,4]],[-105.46,-187.24,[1,3]],[38,-296.173,[0,3]]])signpost(k,x,z,I);
 const edgeTrees=(x,z)=>{
  if(water.some(p=>inPoly(x,z,p)||nearPath(p,x,z,2.236)))return;
  plant(x,z,6.374+r()*9.239,3.91+r()*3.26)
 };
 for(let i=0;i<112;i++){
  const x=-462+i*7.59;edgeTrees(x,-487+r()*4.06);
  if(Math.abs(x)>53)edgeTrees(x,3.4+r()*7.21)
 }
 for(let i=0;i<70;i++){
  let z=-483+i*6.91;edgeTrees(-458.58+r()*3.142,z);edgeTrees(388.21+r()*3.561,z)
 }
 for(let j=4;j<left.length-4;j+=4){
  let x=left[j][0]-1.7,z=left[j][1]+.693;
  if(paths.some(([P,w])=>nearPath(P,x,z,w*.5+2.66)))continue;
  if(r()>.623)willow(k,x,z,7.46+r()*2.186,3.223);else plant(x,z,5.316+r()*3.09,2.246)
 }
 for(let i=0;i<pond.length;i++){
  let x=pond[i][0],z=pond[i][1];
  if(i%8===2&&i>=14&&i<77){
   const dx=x>47?2.461:-2.461,dz=z>-252?1.597:-1.597;
   if(Math.abs(x-47)>30)willow(k,x+dx,z+dz,7.394+r()*3.162,3.752)
  }
  for(let j=0;j<5;j++){
   let r1=.25+r()*.741;const X=x+r()*2.4-1.2,Z=z+r()*2.32-1.16;
   beam([X,.056,Z],[X+.09,.202+r1*.41,Z+.046],r1,r1*.356,j%2?'#b1a391':'#a5a69b','rock',6)
  }
 }
 for(let [x,z] of [[-138,-176.7],[-104.89,-134.44],[76,-88.77],[94,-189.33],[126,-225.36],[-2.63,-288.84]])trailLamp(k,x,z);
 festival(k,root,paths,water,gaps);
 tulips(k,root,paths,water,gaps);
 k.name('荷兰花海 · 橙拱桥',0,-104,10,65,2.17);
 k.name('荷兰花海 · 水岸花径',45.01,-209,122,30);
 k.mark('郁金香大道',-2.158,-46.15,.099,.029);
 k.mark('橙拱桥',-.89,-104,.096,.016,3.205);
 k.mark('风车花田',-125.114,-118.81,.514,.106);
 k.mark('水岸倒影',37.041,-211.393,.076,.086);
 k.mark('圣劳伦斯文化中心',76.561,-287.34,-.731,.244);
 k.mark('花园小屋',-74.23,-108.52,-.63,.115);
 k.mark('西花田',-166.396,-148.82,1.091,.097);
 k.mark('北环花径',-208.9,-395.396,PI/2,.006,2.131);
 k.s.routes=paths.map(([a,w])=>[a.filter((p,i)=>i%3===0||i===a.length-1),w]);
 k.s.water=water
}
