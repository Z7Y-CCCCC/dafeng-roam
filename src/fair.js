// The outdoors are separate from both mall interiors. Summer 2022 street
// reference: wooden A-frames, small handmade goods, canopy lights and carousel.
// Meshes, fabric patterns, graphics and stalls are drawn for this game.
import {T,sim,mats,material,canvas,box,beam,quad,post,plane,face,oval,ring,PI,TAU,seeded,atlas,nightPaint,labelFace,F,sign,chunkGroup} from './siteKit.js';
const cream='#fff3d8',bulb='#ffecac',oak='#ba8053',cherry='#8f3d3e',choc='#593934',ink='#273e48',brass='#e3ac55';
const colors=['#ed6261','#78c6b1','#f8b435','#f795bd','#509cc0','#ffdd92','#d4775e','#89a864'];
const counters=['花漾风车','薄荷冰粉','手作花束','星光发饰','海盐柠檬茶','鹿角小物','麦秆画铺','夏日果杯'];
const cloth=['#385670','#476755','#974855','#564677','#a05631','#508d82','#9b5432','#bb4943'];
function fairPaint(){
 if(mats.fairHeader)return;
 nightPaint(atlas('fairHeader',[2,4,496,125],counters,(g,w,h,n,i)=>{
  g.fillStyle=cloth[i];g.fillRect(0,0,w,h);
  g.strokeStyle='#f9cc8e';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16);
  g.fillStyle='#fff2c8';g.font='bold 54px '+F;g.fillText(n,w/2,55,353);
  g.font='600 15px Georgia';g.fillText('S U M M E R     •     D A F E N G',w/2,99);
  for(let x of [42,454]){g.beginPath();g.moveTo(x,39);g.lineTo(x+9,60);g.lineTo(x,81);g.lineTo(x-9,60);g.fill()}
 }),.985);
 nightPaint(atlas('craftFrames',[2,2,320,288],['帆','荷','花','鹿'],(g,w,h,n,i)=>{
  g.fillStyle=['#643a2f','#832c2f','#513927','#454545'][i];g.fillRect(0,0,w,h);
  g.strokeStyle='#e1b76d';g.lineWidth=5;g.strokeRect(11,11,298,266);
  g.lineWidth=3;g.fillStyle='#f2d89b';
  if(i===0){
   for(let j=0;j<10;j++){g.beginPath();g.moveTo(44+j*20,217);g.lineTo(136+j*12,244);g.stroke()}
   g.beginPath();g.moveTo(156,31);g.lineTo(78,188);g.lineTo(158,171);g.fill();
   g.beginPath();g.moveTo(174,38);g.lineTo(176,174);g.lineTo(263,194);g.fill()
  }else if(i===3){
   g.beginPath();g.moveTo(160,253);g.lineTo(112,187);g.lineTo(130,131);g.lineTo(190,131);g.lineTo(209,187);g.closePath();g.fill();
   for(let s of [-1,1])for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(160+s*17,160);g.lineTo(160+s*(63+j*17),95-j*11);g.lineTo(160+s*(61+j*24),40-j*6);g.stroke()
   }
  }else{
   for(let j=0;j<(i===1?7:18);j++){
    const q=i===1?(j-3)*.466:TAU*j/18;g.fillStyle=j%3?'#f3ce82':'#d09448';
    g.beginPath();g.ellipse(160+Math.sin(q)*51,158-Math.cos(q)*48,17,51,q,0,TAU);g.fill()
   }
  }
 }),.87);
 const shade=canvas(1024,1024,(g,w,h)=>{
  const r=seeded(72022);
  for(let i=0;i<55;i++){
   let x=i*19.1-1;
   g.fillStyle='#311e2980';g.fillRect(x-.445,0,.94,h);
   for(let j=0;j<55;j++){
    let y=j*18.86+r()*3.36;
    const u=(x-511)/512,v=(y-512)/512;
    const a=Math.atan2(v,u),d=Math.hypot(u,v);
    const star=Math.cos(d*30-a*2.0+Math.cos(a*3)*.87),s=star>.21;
    let size=2.55+r()*1.1;
    g.fillStyle=s?'#ffb62f62':'#886af952';g.beginPath();g.arc(x,y,size*2.4,0,TAU);g.fill();
    g.fillStyle=s?(r()<.45?'#fff5af':'#ffbd51'):r()<.57?'#c4acff':'#95daff';g.beginPath();g.arc(x,y,size,0,TAU);g.fill()
   }
  }
 });
 material('summerLights',shade,{flat:true,transparent:true,depthWrite:false,opacity:.95,side:T.DoubleSide,shadow:false,receive:false});
 const panels=canvas(416,416,(g,w,h)=>{
  g.fillStyle='#10202b';g.fillRect(0,0,w,h);
  for(let i=0;i<26;i++)for(let j=0;j<26;j++){
   const x=(i+.5)*16,y=(j+.5)*16;g.fillStyle='#b5faef';g.beginPath();g.arc(x,y,5.8,0,TAU);g.fill()
  }
 });
 const m=material('wyLED',panels,{flat:true,transparent:true,depthWrite:false,opacity:.1,shadow:false,receive:false});
 m.onBeforeCompile=shader=>{
  shader.uniforms.dfWave={value:0};m.userData.wave=shader.uniforms.dfWave;
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float dfWave;').replace('#include <opaque_fragment>',`
   float h=vMapUv.y*.55+dfWave*.18+.065*sin(dfWave*.48+vMapUv.x*1.31);
   vec3 tint=mix(vec3(.066,.44,.91),vec3(.072,.96,.84),.5+.5*sin(h*4.67));
   outgoingLight*=tint*1.54;
   #include <opaque_fragment>
  `)
 };
 m.customProgramCacheKey=()=> 'wy-woven-light'
}
function globe(x,y,z,s,c,m='litWall'){
 beam([x,y-s,z],[x,y-s*.55,z],s*.3,s*.835,c,m,7);
 beam([x,y-s*.55,z],[x,y+s*.47,z],s*.835,s*.86,c,m,7);
 beam([x,y+s*.47,z],[x,y+s,z],s*.86,s*.23,c,m,7)
}
function goods(n){
 const r=seeded(21012+n);
 if(n===0||n===5){
  // Little pinwheels and hanging painted animal charms.
  for(let i=0;i<7;i++){
   const X=-1.109+i*.368,Y=1.736+.186*Math.cos(i*2.3),Z=.519;
   if(n===0){
    beam([X,1.021,.181],[X,Y,Z],.014,.015,cream,'fine',4);
    for(let j=0;j<5;j++){
     const at=(a,d,h=0)=>[X+Math.sin(a)*d,Y+Math.cos(a)*d,Z+h],a=TAU*j/5+i;
     quad([at(a,.011),at(a-.226,.109,.014),at(a+.34,.201,.014),at(a+.959,.152,.044)],colors[(i+j*3)%8],'shadeCloth')
    }
    globe(X,Y,Z+.04,.028,bulb,'litDecor')
   }else{
    post(X,Z,Y+.096,2.274-Y,.006,brass,'fine',4);
    globe(X,Y,Z,.135,colors[i]);
    for(let s of [-1,1]){
     globe(X+s*.054,Y+.118,Z,.048,colors[i]);box(X+s*.044,Y+.021,Z+.106,.031,.025,.016,ink,'fine');
     box(X+s*.041,Y-.139,Z,.042,.092,.048,cream,'litWall')
    }
    box(X,Y-.017,Z+.113,.022,.017,.016,cream,'litWall')
   }
  }
 }
 if(n===6){
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.59;
   box(x,1.596,.174,.562,.635,.062,oak,'litWall');labelFace('craftFrames',j,x,1.596,.212,.516,.581);
   for(let u=-1;u<=1;u++)box(x+u*.126,1.049,.534,.111,.074,.337,brass,'litWall')
  }return
 }
 for(let column=0;column<6;column++)for(let j=0;j<2;j++){
  const x=(column-2.5)*.376,z=.18+j*.392,c=colors[(j*3+column+n)%8],Y=1.009;
  if(n===2){
   beam([x,Y,z],[x,Y+.196,z],.079,.131,cream,'litWall',7);
   for(let a=0;a<4;a++){
    let X=x+Math.sin(a*1.799)*.091,Z=z+Math.cos(a*1.799)*.093,H=Y+.297+r()*.248;
    beam([x,Y+.17,z],[X,H,Z],.008,.006,'#789146','fine',4);globe(X,H,Z,.077,c);globe(X,H+.048,Z+.027,.039,'#ffdb62')
   }
  }else if(n===3||n===5){
   box(x,Y+.023,z,.319,.054,.318,choc,'litWall');
   for(let k=-1;k<=1;k++){
    const u=x+k*.094;
    box(u,Y+.08,z,.047,.039,.215,c,'litWall');box(u,Y+.115,z-.067,.075,.037,.065,cream,'litWall')
   }
  }else if(n===1||n===7){
   beam([x,Y,z],[x,Y+.137,z],.092,.162,'#e9dee1','litWall',9);oval(x,Y+.14,z,.152,.152,n===1?'#e3b06e':'#f4d685','litWall',9);
   for(let a=0;a<6;a++)box(x+r()*.167-.082,Y+.161+r()*.024,z+r()*.162-.08,.054,.039,.049,colors[(a*3+column)%8],'litWall')
  }else{
   const h=n===4?.31:.202;
   beam([x,Y,z],[x,Y+h,z],.073,.103,n===4?(column%2?'#edbd53':'#94b871'):c,'litWall',8);
   post(x,z,Y+h,.024,.108,cream,'litWall',8);oval(x,Y+h+.025,z,.106,.106,cream,'litWall',8);
   box(x,Y+.146,z+.092,.096,.083,.014,cream,'litWall');
   if(n===4)beam([x,Y+h,z],[x+.025,Y+h+.142,z],.011,.012,c,'fine',4)
  }
 }
}
let frames;
function boothModels(){
 if(frames)return frames;
 frames=counters.map((name,n)=>chunkGroup(()=>{
  const c=cloth[n],top=2.292;
  box(0,.523,.367,2.855,.873,.81,c,'litWall');
  box(0,.946,.367,2.945,.115,.929,cream,'litWall');
  for(let s of [-1,1]){
   const x=s*1.379;
   for(let d of [-1,1]){
    const z=d*.764;
    beam([x,.025,z],[x,top,z*.74],.061,.056,oak,'litWall',6);
    beam([x,top-.37,z*.786],[x-.399*s,top,z*.786],.052,.054,oak,'litWall',5);
    beam([x,top,z*1.337],[x,top+.573,0],.051,.048,oak,'litWall',5);
    beam([x,.138,z],[x-.458*s,.04,z],.042,.039,oak,'litWall',5)
   }
   for(let j=0;j<12;j++){
    let a=j*.276-1.656,b=a+.281;
    quad([[a,2.91,0],[b,2.91,0],[b,2.33,s*1.154],[a,2.33,s*1.154]],j%2?c:cream,'shadeCloth');
    box((a+b)*.5,2.282,s*1.143,.283,.114,.038,j%2?c:cream,'litWall')
   }
   for(let v of [0,1])box(0,top+v*.53,.628*s*(1-v),2.907,.084,.082,oak,'litWall')
  }
  box(0,2.217,.613,2.783,.079,.082,'#ffffd5','litDecor');
  for(let i=-4;i<=4;i++)globe(i*.32,2.137-.038*Math.cos(i),.672,.044,bulb,'litDecor');
  box(0,.589,.805,1.924,.528,.092,brass,'litWall');labelFace('fairHeader',n,0,.589,.862,1.883,.493);
  box(0,2.493,1.185,2.247,.548,.067,oak,'litWall');labelFace('fairHeader',n,0,2.493,1.223,2.194,.516);
  goods(n)
 },false));
 return frames
}
function booth(k,x,z,s,n){
 const rot=-s*PI/2;
 k.instance(boothModels()[n],x,z,0,70,24,rot);
 k.wall(x,z,1.623,2.844,2.33);
 plane(x-s*.796,.083,z,5.391,5.033,'#ffdfa9','lightCone');
 (k.s.standers??=[]).push({x:x+s*.395,z:z-.162,angle:-s*PI/2,idx:(n*3+(s>0?1:2))%8});
 if(n%3!==0)(k.s.standers??=[]).push({x:x-s*1.728,z:z-.614,angle:s*PI/2+.254,idx:(n*3+(s>0?4:6))%8})
}
function bulbWire(x,z,X,Z,h,sag,num){
 const at=k=>[x+(X-x)*k/num,h-Math.sin(PI*k/num)*sag,z+(Z-z)*k/num];
 for(let j=0;j<num;j++){
  beam(at(j),at(j+1),.021,.023,'#654836','fine',4);
  let [u,y,v]=at(j+.5);post(u,v,y-.124,.123,.017,ink,'fine',5);
  globe(u,y-.197,v,.088,bulb,'litDecor')
 }
}

function merry(k,x,z){
 const R=4.744;
 k.circle(x,z,R+.15,3.01);post(x,z,.038,.393,R,'#a34a41','litWall',36);
 oval(x,.436,z,R,R,'#efbd78','litWall',48);ring(x,.451,z,R,R,4.448,4.448,'#ffeea8','litDecor');
 post(x,z,.406,4.032,.595,brass,'litWall',14);
 for(let i=0;i<16;i++){
  const A=n=>[x+Math.sin(n*PI/8)*5.139,3.836,z+Math.cos(n*PI/8)*5.139];
  const W=n=>[x+Math.sin(n*PI/8)*5.139,3.159,z+Math.cos(n*PI/8)*5.139];
  const a=i*PI/8;
  quad([[x,6.212,z],A(i),A(i+1)],i%2?'#474c98':cream,'shadeCloth');
  quad([W(i),W(i+1),A(i+1),A(i)],i%2?cherry:'#724961','two');
  beam(A(i),A(i+1),.1,.1,brass,'litWall',6);beam(W(i),W(i+1),.064,.064,bulb,'litDecor',6);
  beam(A(i),[x,6.221,z],.038,.036,bulb,'litDecor',6);
  for(let j=0;j<6;j++){
   let t=(j+.45)/6,q=A(i),r=A(i+1),U=q[0]*(1-t)+r[0]*t,V=q[2]*(1-t)+r[2]*t;
   globe(U,3.711-.373*Math.sin(PI*t),V,.071,'#fff1ca','litDecor')
  }
  if(i%2===0)globe(x+Math.sin(a)*5.11,3.99,z+Math.cos(a)*5.11,.173,brass,'litDecor')
 }
 post(x,z,5.788,1.282,.45,'#495991','litWall',14);
 for(let h of [5.838,6.314,6.88])post(x,z,h,.106,.533,bulb,'litDecor',16);
 globe(x,7.118,z,.428,brass,'litDecor');
 const g=k.detail(x,z,1,195,41,()=>{
  for(let i=0;i<10;i++){
   const a=i/10*TAU,r=i%2?2.43:3.764,up=i%2?.26:0,C=i%3===1?'#e29975':cream;
   const pt=(u,h,d=0)=>[Math.sin(a)*(r+d)+Math.cos(a)*u,h+up,Math.cos(a)*(r+d)-Math.sin(a)*u];
   const node=pt(0,0);
   post(node[0],node[2],.44,3.223,.043,brass,'litDecor',7);
   beam(pt(-.56,1.253),pt(.416,1.338),.245,.211,C,'litWall',9);
   beam(pt(.3,1.307),pt(.536,1.924),.191,.143,C,'litWall',8);
   beam(pt(.475,1.923),pt(.899,1.797),.17,.1,C,'litWall',8);
   beam(pt(-.38,1.408),pt(.186,1.453),.133,.157,i%2?'#a43e41':'#45928a','litWall',9);
   beam(pt(-.417,1.312),pt(-.857,.961),.092,.067,brass,'litWall',6);
   for(let v of [-1,1]){
    beam(pt(.493,1.958,v*.085),pt(.383,2.135,v*.121),.046,.007,C,'litWall',5);
    for(let u of [-1,1]){
     const l=pt(u*.393,1.271,v*.105),m=pt(u*.564,.942,v*.137),n=pt(u*.501+v*.106,.728,v*.133);
     beam(l,m,.086,.056,C,'litWall',6);beam(m,n,.057,.045,C,'litWall',6)
    }
    const q=pt(.646,1.917,v*.144);globe(...q,.021,ink)
   }
  }
 });
 g.position.set(x,0,z);k.tick(t=>{g.rotation.y=t*.258});
 for(let i=0;i<7;i++){
  let a=i*TAU/7;
  plane(x+Math.sin(a)*3.76,.078,z+Math.cos(a)*3.76,12,12,'#ffc68d','lightCone')
 }
 k.name('吾悦 · 旋转木马',x,z,24,23);k.mark('旋转木马',x+8.918,z+8.315,-.872,.157)
}
function deerGate(k,x,z){
 for(let s of [-1,1]){
  const X=x+s*4.661;
  k.solid(X,2.957,z,.431,5.913,.684,ink,'litWall');
  k.solid(X,.582,z,.865,1.16,1.051,'#7e5d44','litWall');
  box(X,3.448,z+.363,.128,4.481,.072,bulb,'litDecor');
  for(let t of [0,.466])beam([X,4.872,z-t],[x+s*3.074,5.968,z-t],.094,.099,brass,'litWall',5);
  // Antler silhouette frames the sign, not a copied corporate mark.
  const pt=(u,h)=>[x+s*u,h,z+.242];
  for(let [u,v,a,b]of [[.7,6.924,1.943,7.557],[1.943,7.557,3.54,7.853],[3.54,7.853,4.436,8.562],[3.51,7.878,3.46,8.767],[1.974,7.547,2.38,8.653],[1.945,7.547,1.605,8.234]]){
   beam(pt(u,v),pt(a,b),.093,.049,'#ffd18a','litDecor',8)
  }
 }
 box(x,6.384,z,10.413,1.367,.714,'#4b3435','litWall');
 for(let v of [-1,1]){
  box(x,6.384+v*.73,z,10.786,.109,.899,brass,'litDecor');
  sign('金 丰 鹿 角 巷',x,6.389,z+v*.401,6.916,1.037,v>0?0:PI,{gold:true})
 }
 for(let j=-11;j<=11;j++)globe(x+j*.439,5.621,z+.326,.055,bulb,'litDecor')
}
export function mallFair(k,wy){
 fairPaint();
 if(!wy){
  // On the west side of the arcade, keep shops, central path, benches and
  // original Jin Jie gateways clear. A separate row of snack carts is south.
  for(let i=0;i<11;i++){
   const z=-34.7-i*7.68;
   booth(k,-76.368,z,1,(i*3+1)%8);
   if(i%4!==1)booth(k,-85.016,z-1.36,-1,(i*5+6)%8)
  }
  k.name('中交夜市',-80.39,-74.12,13.04,86);
  k.mark('中交夜市',-80.79,-34.324,.215,.033);return
 }
 // The night surface follows the actual south cladding in wuyueElevation.
 const x=77.623;
 deerGate(k,x,-16.25);
 plane(x,.068,-78,10.347,121.637,'#eee1dd','walk',4.831);
 for(let u of [-1,1])plane(x+4.135*u,.073,-74,.181,115.668,'#c79e80','base');
 for(let i=0;i<13;i++){
  const z=-26-i*7.9;
  // A shared twinkle canvas covers the light net. Wires cast no solid shadow.
  bulbWire(x-4.38,z,x+4.491,z,6.512,.724,13);
  if(i!==12){
   plane(x,6.497,z-3.958,8.612,7.907,'#ffeddf','summerLights');
   plane(x,.078,z-3.9,11.1,11.7,'#f29edd','lightCone');
   for(let s of [-1,1]){
    let y=z-3.944;
    if(i%4===2&&s===-1)continue;
    booth(k,x+s*3.806,y,s,(3*i+(s===1?0:5))%8)
   }
  }
  if(i%2===0){
   post(x+4.442,z,.046,6.5,.078,ink,'fine',7);
   box(x+4.444,4.666,z,.088,3.42,.11,bulb,'litDecor')
  }
 }
 for(let s of [-1,1])beam([x+s*4.363,6.48,-26],[x+s*4.363,6.48,-120.8],.043,.043,ink,'fine',5);
 k.tick(t=>{const l=mats.summerLights,m=mats.wyLED;
  l.opacity=sim.night?.98:sim.sunset?.76:.152;
  m.opacity=sim.night?.314:sim.sunset?.11:0;
  if(m.userData.wave)m.userData.wave.value=t
 });
 k.name('金丰鹿角巷',x,-63.524,19.338,132.491);
 k.mark('金丰鹿角巷',x+.189,-4.803,-.061,.213);
 k.mark('夏夜市集',x+.273,-35.088,-.109,.103);
 merry(k,-77.18,-7.12);
 const X=-95.5,Z=-8.474;
 k.solid(X,9.673,Z,2.33,19.32,2.423,ink,'litWall');
 for(let i=0;i<4;i++){
  let a=i*PI/2;
  sign('吾悦广场',X+Math.sin(a)*1.231,12.237,Z+Math.cos(a)*1.231,1.687,7.049,a,{vertical:true,fg:'#fff',font:F});
  for(let j=0;j<5;j++){
   const t=(j-2)*.626;
   box(X+Math.sin(a)*1.423+Math.cos(a)*t,17.817,Z+Math.cos(a)*1.423-Math.sin(a)*t,.622,1.65,.622,['#ffac33','#ed6246','#49a776','#2e77cc','#9553b6'][j],'litDecor')
  }
 }
 box(X,19.466,Z,2.847,.171,2.867,bulb,'litDecor')
}
