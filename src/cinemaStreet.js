// 影视巷 • E982 • notes and original references in civic/nanxiangNorth.
// Positive chainage goes north. The shops face their surveyed pavement;
// neither the side names nor the parcels are transferred across the alley.
import {T,canvas,grain,mats,material,quad,plane,beam,post,oval,strip,face,shade} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
import {planar,parked,scooter} from './streetLife.js';
import {streetDoor,outsideFan,cage} from './trafficAlley.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {cinema as at,northFaces,shiftN,scentGate} from './nanxiangNorthPlan.js';
import {oldStair,tiledPortal,archFinish,courtKit} from './cinemaCourt.js';
import {pavementHeight} from './kerbs.js';
const W='#fff',cream='#e4d9c5',ink='#252c2f',nickel='#838583',dark='#534c44',pale='#e6e4da',metal='#495359',blue='#466f98',dust='#b5afa3',red='#b7312b',old='#a99c89';
const signs=[-1,1],P=(o,x=0,z=0,a=0,y=0)=>{let q=shiftN(o,x,z,a);return planar(q.x,q.z,-q.a,y)};
const outside=b=>P(b,0,b.D*.5);
function materials(){
 if(mats.ysPatina)return;
 const r=seeded(374411);
 material('ysPatina',canvas(512,512,(g,w,h)=>{
  const R=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  R(0,0,w,h,'#eeeae2');
  for(let j=0;j<346;j++){
   const x=w*r(),y=h*r(),dx=3+11*r(),dy=12+r()*44;
   R(x,y,dx,dy,r()<.52?'#5a453507':'#fffffd26');
   if(j%4===0)R(x,y,1.25,dy*1.94,'#544e4413')
  }
  for(let i=0;i<58;i++){
   const x=w*r(),y=h*r(),n=12+r()*69,Rr=5+21*r();
   for(let j=0;j<n;j++){
    const k=r()*TAU,l=r()*Rr;R(x+l*Math.sin(k),y+Math.cos(k)*l*1.773,.66+r()*5,1.4+r()*4.4,r()>.64?'#fffdf46f':'#584e4221')
   }
  }grain(g,w,h,15,r)
 }));
 material('ysBrick',canvas(512,384,(g,w,h)=>{
  g.fillStyle='#704e48';g.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let i=-1;i<10;i++){
   let x=(i+.5*(j%2))*51.2,y=24*j,n=~~(107+41*r());
   g.fillStyle='rgb('+n+','+~~(n*.52)+','+~~(n*.423)+')';g.fillRect(x+.41,y+.6,50.2,22.89);
   g.fillStyle='#eecfb331';g.fillRect(x+1,y+.736,50,1.25);g.fillStyle='#361d1a45';g.fillRect(x,y+22.56,51,1.25)
  }grain(g,w,h,18,r)
 }));
 material('ysBrown',canvas(448,448,(g,w,h)=>{
  g.fillStyle='#534d45';g.fillRect(0,0,w,h);
  for(let j=0;j<7;j++)for(let i=0;i<4;i++){
   let x=i*112,y=j*64,n=~~(125+r()*13);
   g.fillStyle='rgb('+n+','+(n-13)+','+(n-29)+')';g.fillRect(x+.753,y+.96,110.8,62.6);g.fillStyle='#fff4e442';g.fillRect(x+1.13,y+1.1,110,1.1)
  }grain(g,w,h,8,r)
 }));
 material('ysTin',canvas(192,192,(g,w,h)=>{
  g.fillStyle='#bbc7d2';g.fillRect(0,0,w,h);
  for(let k=0;k<16;k++){
   let x=k*12;g.fillStyle='#6d8390';g.fillRect(x,0,5,h);g.fillStyle='#efefe9';g.fillRect(x+5,0,2,h);
   for(let i=0;i<13;i++){
    g.fillStyle='#603c242a';g.fillRect(x+r()*11,r()*h,1.3+r(),2+r()*22)
   }
  }grain(g,w,h,12,r)
 }),{side:T.DoubleSide});
 nightPaint(atlas('ysLaneSigns',[2,3,624,143],['南翔东路','香颂园','阿冯餐厅','大丰特色 羊头汤','足  道     美  容','怡卤热拌'],(g,w,h,t,i)=>{
  if(i!==4){
   g.fillStyle=['#353660','#4b3f34','#4c2d28','#f2cf45','','#e7e4db'][i];g.fillRect(0,0,w,h)
  }
  g.fillStyle=i===0||i===4?'#f4f4eb':i===3||i===5?'#a13021':'#debb78';g.font='bold '+(i===0?88:i===3?69:92)+'px '+(i===1||i===2?'KaiTi,STKaiti,':'')+F;
  g.fillText(t,w*.5,h*.519,w*(i===0?.677:.921));
  if(i===0){g.lineWidth=4;g.strokeStyle='#888baa';g.strokeRect(4,4,w-8,h-8);g.font='bold 47px '+F;g.fillText('西',44,72);g.fillText('东',w-44,72)}
 },{alphaTest:.43}),.43);
 material('ysLeaflet',canvas(256,336,(g,w,h)=>{
  g.fillStyle='#e9e0b8';g.fillRect(0,0,w,h);g.fillStyle='#873d2d';g.fillRect(14,20,w-28,31);
  for(let j=0;j<16;j++){g.fillStyle=j%4?'#57584ca3':'#9e4830a3';g.fillRect(18,61+j*14,152+r()*68,3.44)}
  g.fillStyle='#678688';g.fillRect(87,283,149,32);grain(g,w,h,12,r)
 }),{shadow:false})
}
function arcade(b,d,envelope){
 const w=b.W,h=b.h,maroon=b.type==='maroon',S=maroon?'ysBrick':'ysBrown',p=outside(b),{A,B,L,F}=p,band=maroon?'#d8b78b':'#52463c',n=Math.round(w/3.628),unit=w/n;
 if(!d){
  envelope(b,maroon?'#edebe7':'#dad8d3',S,maroon?3.193:5.382);
  const q=P(b);
  q.B(0,h+.039,0,w+.394,.251,b.D+.451,band,'solid',true);
  for(let v of [h-.694,h-.087])B(0,v,.118,w+.106,.147,.336,band,'solid',true);
  B(0,3.32,.138,w+.048,.272,.466,band,'solid',true);
  for(let k of signs){
   const edge=P(b,k*w/2,0,-k*PI*.5);
   for(let t of [3.32,h-.694,h-.087])edge.B(0,t,.071,b.D+.256,.098,.229,band,'fine',true);
   if(!maroon&&b.key==='amberNorth'&&k===1){
    edge.B(0,4.269,.124,b.D,1.649,.28,pale,'solid',true);
    edge.A('ysLaneSigns',5,0,4.268,.273,b.D-.03,1.609)
   }
  }
 }
 const lights=[];
 for(let i=0;i<n;i++){
  let x=(i+.5-n/2)*unit,vent=maroon&&(i===0||i%4===3),blank=b.key==='amberNorth'&&i===0;
  streetDoor(p,x,unit,3.107,maroon&&i===n-1||blank&&i===0,d,i,(b.i+2*i)%6);
  if(!d){
   B(x-unit*.5+.127,1.622,.188,.286,3.229,.43,'#5f564d','solid');
   if(vent){
    B(x,5.673,.013,unit-.37,2.866,.067,'#383431');
    for(let j=0;j<21;j++)B(x,4.383+j*.131,.068,unit-.425,.034,.092,'#6a6559')
   }else{
    A('nxnSash',5+(i*5+b.i)%5,x,5.876,.038,unit-.36,2.152);
    B(x,4.795,.15,unit,.129,.334,band,'solid',true)
   }
   if(b.key==='amberBeyond'&&i<3)B(x,3.038,.586,unit+.012,.132,1.15,blue,'fine',true);
   if(b.key==='afeng'&&i<7||b.key==='amberSouth'&&(i===3||i===4))lights.push(x)
  }else if(!vent){
   if((i+b.i)%3!==0&&!(b.key==='amberBeyond'&&x>5))outsideFan(p,x+unit*.24,5.439,.115);
   if(b.key==='amberNorth'&&i%5===3)cage(p,x,5.97,unit-.39,1.876,.084)
  }
 }
 if(!d&&b.key==='amberSouth'){
  A('ysLaneSigns',4,2.83,7.611,.179,7.88,.856);
  for(const x of [-.817,2.56,6.494])B(x,7.121,.122,.051,.68,.055,metal)
 }
 for(let x of lights){
  const bulb=(y,Y,l,r,c)=>beam(p.P(x,y,.786),p.P(x,Y,.786),l,r,c,'litWall',10);
  L(x,3.192,.102,x,3.173,.81,.023,dark);L(x,3.173,.788,x,3.03,.788,.016,ink);
  bulb(3.04,2.98,.065,.176,'#db9946');bulb(2.986,2.793,.209,.294,'#bf2823');bulb(2.793,2.642,.294,.163,'#b61f21');bulb(2.642,2.594,.163,.082,'#d48527');
  L(x,2.594,.785,x,2.416,.785,.034,'#b83024')
 }
}
function service(b,d,envelope){
 const {W:w,h,type:t}=b,p=outside(b),{A,B,F,L}=p;
 const house=t==='oldFlat',tea=t==='teaSide',tin=['tanks','workshop','storeRow'].includes(t),white=t==='teaSide'||t==='maomao';
 if(!d){
  envelope(b,white?'#cfcbc0':house?'#a29586':t==='afengCorner'?'#874a3e':'#aaa090','ysPatina',4.23);
  const q=P(b);q.B(0,h-.016,0,w+.175,.164,b.D+.176,white?'#7d766a':old,'solid',true);
  if(tin){
   const halfW=w/2+.202,depth=b.D+.56,c=t==='storeRow'?'#665d54':t==='workshop'?'#7196a7':'#698fbf';
   quad([p.P(-halfW,h+.066,.479),p.P(halfW,h+.066,.479),p.P(halfW,h+.693,.479-depth),p.P(-halfW,h+.693,.479-depth)],c,'ysTin',[0,0,w/2.18,0,w/2.18,b.D/3.9,0,b.D/3.9]);
   B(0,h+.04,.393,w+.431,.137,.123,'#63696d');
   for(let v of signs)L(v*(w/2-.36),.05,.102,v*(w/2-.36),h,.102,.061,'#888479')
  }
  if(house||tea){
   const n=house?7:3,k=house?5:2;
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    const u=(i+.5-n/2)*w/n,y=1.69+(house?3.004:3.16)*j;
    if(!j&&(house||tea&&i<2))continue;
    A('nxnSash',tea?6:4+(i+2*j)%5,u,y,.032,tea?1.797:1.891,tea?1.84:1.487);
    B(u,y-(tea?.974:.8),.092,2.11,.096,.217,'#95958e')
   }
   B(0,h-.23,.18,w+.425,.364,.587,house?'#958579':'#767366','solid',true);
   if(house){
    B(0,1.343,.1,w,2.684,.223,'#817668','ysPatina');
    for(let i=0;i<4;i++)F(-8.748+i*.673,1.21,.233,.54,.823,pale,'ysLeaflet');
    for(let k of signs){
     let wall=P(b,w*k/2,0,-k*PI/2);
     for(let i=0;i<4;i++)for(let j=0;j<5;j++)wall.A('nxnSash',(j+i*3)%7,(i-1.5)*2.84,j*3.014+1.86,.047,1.849,1.692)
    }
   }
  }else if(t==='garage'||t==='maomao'){
   const n=t==='garage'?3:1;
   for(let j=0;j<n;j++)streetDoor(p,(j+.5-n/2)*w/n,w/n,2.687,true,d,j)
  }else if(t==='bathWest'){
   B(0,1.358,.081,3.663,2.65,.19,ink);
   for(let j=-4;j<=4;j++)F(j*.357,1.329,.196,.399,2.516,j%2?'#696754':'#7e8060','nxnLinen');
   for(let i of signs){B(i*1.721,1.467,.184,.102,2.934,.161,dust);B(i*3.78,1.46,.126,1.109,2.73,.302,old,'ysPatina')}
   B(0,3.977,.396,w+.049,.075,.194,'#b08142');
   B(0,2.6,.397,w+.043,.056,.187,'#c79e58')
  }else if(t==='afengCorner'){
   B(0,1.36,.066,w-.124,2.629,.189,'#8e4738','ysPatina');
   const side=P(b,-w/2,0,PI/2);
   side.B(0,3.22,.116,b.D,1.346,.258,'#452824','solid',true);side.A('ysLaneSigns',2,0,3.226,.267,b.D-.097,1.298)
  }else if(t==='storeRow'){
   const n=4;for(let i=0;i<n;i++)A('xpWindow',(b.i+i)%6,(i+.5-n/2)*w/n,1.661,.043,1.068,1.079)
  }
  if(t==='tanks'){
   for(let side of signs){
    const X=side*4.164;B(X,h+.229,-2.431,2.349,.714,2.336,'#86705e','xpStain');
    const cylinder=(y,v,r,R,col)=>beam(p.P(X,y,-2.37),p.P(X,v,-2.37),r,R,col,'fine',16);
    cylinder(h+.5,h+2.895,1.035,1.022,'#416691');cylinder(h+2.89,h+3.271,1.024,.362,'#6281ad');
    cylinder(h+3.256,h+3.39,.381,.381,metal);for(let j=0;j<3;j++)cylinder(h+.771+j*.911,h+.833+j*.911,1.053,1.053,'#405d7b');
    L(X,h+3.319,-2.372,X+.391,h+3.448,-2.368,.046,metal);L(X+1.093,h+2.39,-1.386,X+1.093,.064,-1.386,.067,blue)
   }
  }
 }else{
  if(house||tea)for(let j=0;j<(house?4:1);j++)for(let i=0;i<(house?7:3);i++){
   const u=(i+.5-(house?3.5:1.5))*w/(house?7:3);
   if(house&&i%2===0)cage(p,u,4.716+j*3.006,1.979,1.651);
   if(house&&(i*7+j)%5===1)outsideFan(p,u+1.136,3.947+j*3.007)
  }
  if(t==='bathWest')outsideFan(p,3.627,2.138,.238);
  if(t==='workshop')for(let i=-1;i<2;i++)outsideFan(p,5.24*i,2.297,.164)
 }
}
function eastClinic(o,d){
 const {P:pt,B,F,L,A}=o;
 if(!d){
  for(let x of [-4.02,1.486,5.842]){A('nxnSash',5,x,1.659,.076,1.272,1.641);cage(o,x,1.672,1.359,1.652,.013)}
  B(-1.149,1.251,.066,1.295,2.49,.119,'#372f2a','solid');B(-1.149,2.466,.164,1.57,.097,.34,cream,'fine',true);
  for(let j=0;j<13;j++)B(-1.149,.224+j*.166,.135,1.108,.023,.041,'#6b7370');
  B(-.682,1.063,.158,.06,.413,.073,'#af8f54');
  for(let z of [3.61,12.875,18.531])B(.186,z,.101,15.504,.241,.051,'#8495a2');
  for(let x of [-6.767,6.85])B(x,9.144,.116,.103,18.332,.142,'#777a75');
  for(let j=0;j<3;j++)F(2.653+.47*j,1.571,.115,.391,.618,cream,'ysLeaflet');
  for(let x of [-7.05,2.486,5.035])B(x,3.841,.229,.428,.756,.316,'#998e74');
  for(let j=0;j<6;j++){
   const k=j*.082,h=4.371-j*.109;
   for(let m=0;m<6;m++){
    const dot=a=>pt(-7.63+a*15.267,h+k-2.586*a*(1-a)-.27*a,.41+(j%3)*.038);
    beam(dot(m/6),dot((m+1)/6),.014,.014,'#363537','fine',4)
   }
  }
  for(let [x,y]of [[-6.41,2.501],[1.422,3.367],[5.082,6.776],[-2.775,6.679],[4.85,9.811]])outsideFan(o,x,y,.143)
 }else{
  for(let [x,y]of [[-6.322,3.516],[2.173,3.483],[5.141,5.625]]){
   for(let j=0;j<15;j++)L(x+.229*Math.sin(j*TAU/15),y+.24*Math.cos(j*TAU/15),.519,x+.229*Math.sin((j+1)*TAU/15),y+.24*Math.cos((j+1)*TAU/15),.519,.038,ink)
  }
  for(let h of [5.41,8.421,11.472,14.458])for(let x of [-5.94,-2.02,1.973,5.923])if((Math.floor(h+x*3)&3)!==2)cage(o,x,h,2.147,1.687,.071)
 }
}
function shell(b,d,envelope){
 materials();if(b.type==='plinth'||b.type==='maroon')arcade(b,d,envelope);else service(b,d,envelope)
}
function arch(o,d){
 archFinish(o,d);
 const {B,L,P:pt}=P(o),w=6.057;
 if(!d){
  for(const s of signs){
   B(s*w,2.953,0,1.075,5.91,1.154,'#463d33','solid');
   B(s*w,.384,0,1.228,.768,1.382,'#6b5842','solid');
   B(s*w,5.906,0,1.149,.133,1.391,'#75634c','solid',true);
   B(s*w,2.889,.609,.651,4.164,.073,'#93692e');
   B(s*9.546,3.817,0,6.303,.628,.594,'#574534','solid',true);
   B(s*12.261,1.968,0,.738,4.023,.773,'#473b2c','solid');
   for(let j=0;j<4;j++)B(s*(7.083+j*1.323),1.911,0,.151,3.75,.214,'#5c4f3d')
  }
  for(let j=0;j<22;j++){
   const f=(v,r,y=0)=>pt(w*(v-11)/11,5.831-1.276*((v-11)/11)**2+y,r);
   quad([f(j,.464,-1.283),f(j+1,.464,-1.283),f(j+1,.464),f(j,.464)],'#4d3f32','two');
   quad([f(j+1,-.437,-1.283),f(j,-.437,-1.283),f(j,-.437),f(j+1,-.437)],'#4b3d33','two');
   quad([f(j,-.437,-1.283),f(j+1,-.437,-1.283),f(j+1,.464,-1.283),f(j,.464,-1.283)],'#77664f','two');
   quad([f(j,.464),f(j+1,.464),f(j+1,-.437),f(j,-.437)],'#7e715b','two');
   beam(f(j,.491,.01),f(j+1,.491,.01),.038,.038,'#a47843','fine',5)
  }
 }else for(let s of signs){
  for(let x of [w,12.261])B(s*x,.096,1.037,.501,.165,.278,'#494641');
 }
}
function foodCart(o,d){
 const {B,A,F,L}=P(o,0,0,0,.038),c='#255aa6';
 if(!d){
  for(let s of signs)for(let x of [-1,1])L(x*1.242,.26,s*.471,x*1.242,.26,s*.611,.231,ink);
  B(0,.623,0,3.24,.806,1.213,c,'solid');B(0,1.023,0,3.271,.097,1.318,pale,'fine',true);
  B(0,1.525,-.539,3.167,.968,.119,'#5c6c6d','solid');
  for(let x of [-1.584,0,1.584])for(const s of signs)B(x,1.484,.57*s,.061,.997,.069,pale);
  B(0,2.065,.017,3.261,.331,1.305,c,'fine',true);A('ysLaneSigns',3,0,2.082,.691,1.977,.297)
 }else{
  for(let j=0;j<4;j++)B(-1.19+j*.441,1.152,.017,.347,.193,.461,[cream,dust,metal,red][j]);
  F(0,1.472,.536,3.173,.806,'#9aabb2','clearPane')
 }
}
function slimLamp(o,d){
 const {P:pt,B,L}=P(o),h=7.126,c='#373d3d';
 if(!d){
  beam(pt(0,.011,0),pt(0,h,0),.1,.051,c,'fine',7);
  B(0,.147,0,.238,.294,.271,'#525652');
  L(0,h,0,0,h+.443,1.848,.039,c);
  L(0,h-.896,0,0,h+.062,.512,.032,c);
  B(0,h+.476,1.984,.232,.098,.562,c,'fine',true);
  B(0,h+.418,1.984,.191,.034,.493,'#fff2c6','litDecor',true)
 }else{
  for(let j=0;j<8;j++){
   const p=v=>pt(0,h-.5-.501*Math.cos(v*PI/8),-.288*Math.sin(v*PI/8));
   beam(p(j),p(j+1),.026,.026,c,'fine',4)
  }
  const [x,,z]=pt(0,.063,1.848);plane(x,.095,z,7.2,6.9,W,'lightCone')
 }
}
function foldRail(o,n,d){
 const {B,L}=P(o),s=n*.5,c='#5c5f5a';
 if(!d){
  for(let j=0;j<8;j++)B(n*(j/7-.5),.726,0,.046,1.412,.151,c);
  for(let h of [.25,1.34])B(0,h,0,n,.035,.123,metal)
 }else for(let j=0;j<7;j++)for(let z of signs)L(n*(j/7-.5),z>0?.21:1.311,.112,n*((j+1)/7-.5),z>0?1.31:.211,.112,.021,nickel)
}
export function filmShell(b,d,envelope){shell(b,d,envelope)}
export function filmExtras({put,solid,pin,plant,crateBike,rail,floorN}){
 const add=(o,f)=>put(o,d=>{materials();f(o,d)});
 const east=P(northFaces.clinic,northFaces.clinic.W/2,0,-PI/2);
 add(northFaces.clinic,(o,d)=>eastClinic(east,d));
 add(scentGate,arch);
 for(let s of signs)for(let a of [6.057,12.261])solid(shiftN(scentGate,s*a,0),a<7?1.13:.744,a<7?1.21:.769,5.92,'gatepost');
 const sp=at(155.919,7.574,PI/2);
 add(sp,tiledPortal);for(const s of signs)solid(shiftN(sp,s*4.331,-.158),.624,.737,5.39,'gatepost');
 const cart=at(178.816,-5.566,-PI/2);solid(cart,3.224,1.213,2.28,'foodCart');add(cart,foodCart);
 const p=at(101.458,10.531,PI/2);solid(p,6.886,1.225,6.55,'serviceStair');add(p,oldStair);
 courtKit({put,solid,pin,plant,rail,floorN});
 // Small diameter returns of the restaurant and tank wall end at grey
 // aluminium doors. The brick on the underside remains visible in the lane.
 for(let [a,b,d,h]of [[59.117,79.212,4.867,2.426],[148.552,163.953,-10.121,2.457],[188.992,201.795,8.661,2.823]]){
  const o=at((a+b)/2,d,d>0?PI/2:-PI/2),w=b-a;
  solid(o,w,.227,h,'returnWall');add(o,(o,k)=>{
   const {B,F,L}=P(o);
   if(!k){
    B(0,h*.5,0,w,h,.229,'#967e68','xpStain');B(0,h+.03,0,w+.092,.099,.377,'#7d7265');
    for(let x=-w*.5+.157;x<w*.5;x+=3.977)B(x,h*.48,.063,.228,h,.281,'#ab9280','ysBrick');
    if(d>7)for(let j=0;j<4;j++)F(-4.193+1.736*j,1.663,.157,1.51,1.522,pale,'ysLeaflet')
   }else if(d>0)for(let j=0;j<4;j++)F(w*.33-.59*j,1.39,.167,.417,.567,cream,'ysLeaflet')
  })
 }
 for(let [t0,t1,d0,d1]of [
  [10.285,39.04,-6.67,-3.912],[39.045,99.892,-11.76,-4.215],
  [99.89,125.52,-40.905,-4.175],[125.52,148.593,-11.798,-4.341],
  [148.62,201.8,-7.031,-4.149],[9.226,59.07,4.078,6.116],[59.085,119.884,4.129,5.655],
  [115.038,150.234,4.095,7.113],[150.24,161.761,4.11,33.92],[161.766,204.24,4.202,8.744]
 ]){
  const o=at(.5*(t0+t1),.5*(d0+d1));
  put(o,d=>{if(!d)floorN(o,d1-d0,t1-t0,d0<0?'slate':'walk',d0<0?'#b8ad9d':'#b9b2a6',t0>115?.026:.023,4.81)})
 }
 // Discrete entrances at the two developments, and inside their visible
 // thresholds. Do not connect an imaginary driveway to the street graph.
 for(let t of [104.231,121.147]){
  const o=at(t,-16.51,-PI/2);solid(o,2.881,9.77,.591,'planter');
  put(o,d=>{if(!d){const p=P(o);p.B(0,.186,0,2.97,.356,9.912,'#9d8d78');p.B(0,.465,0,2.743,.411,9.72,'#829353','hedge')}});
  for(let x of [-19.27,-13.438])plant(at(t,x),5.4,1.671,'park')
 }
 for(let [t,d,w]of [[108.88,-23.942,1.76],[116.45,-23.942,1.76],[153.102,8.356,1.168],[158.769,8.356,1.168]]){
  const o=at(t,d,-PI/2);solid(o,w,.255,1.487,'foldPost');put(o,k=>foldRail(o,w,k))
 }
 // Parked cars sit along the actual edge, not along the centreline.
 for(let [i,[t,d,a,c]]of [
  [16.744,-4.872,.035,5],[33.387,-5.163,.044,11],[45.484,-5.369,.031,5],
  [64.841,-5.516,-.021,11],[69.937,-5.663,.073,7],[85.213,-5.362,.044,11],
  [99.973,-7.361,1.428,7],[103.521,-7.737,1.542,5],[122.372,-7.741,1.618,0],
  [126.092,-7.498,1.579,7],[153.468,-5.611,.033,7],[159.572,-5.406,.072,5],
  [174.773,-5.029,.017,6],[191.269,-4.929,.026,11],[201.01,-5.059,.049,5],
  [65.74,3.736,3.178,2],[74.094,3.683,3.128,5],[123.665,5.297,3.14,7],
  [146.47,5.265,3.111,8],[169.716,5.491,3.156,5],[182.421,5.528,3.185,11]
 ].entries()){
  const o=at(t,d,a);solid(o,1.853,4.369,1.534,'filmCar');
  put(o,k=>{if(!k)parked(o.x,o.z,-o.a,c,{street:.038},false)})
 }
 for(let [i,[t,x,n]]of [[20.177,3.934,2],[30.314,3.957,2],[37.317,3.936,3],[44.724,-9.962,2],[54.831,-9.728,3],[68.728,-10.006,2],[77.721,-9.778,2],[95.744,-9.792,3],[138.75,-9.693,2],[151.777,4.978,2],[163.56,5.654,2]].entries()){
  for(let j=0;j<n;j++){
   const o=at(t+(j-(n-1)*.5)*.936,x,(x>0?PI/2:-PI/2)+.12*Math.cos(i*7+j));
   solid(o,.54,1.572,1.155,'filmBike');put(o,d=>{if(!d)scooter(o.x,o.z,-o.a,11*i+j,Math.max(.036,pavementHeight(o.x,o.z)))})
  }
 }
 for(let [t,x,a]of [[60.53,-8.472,-PI/2],[141.922,-8.757,PI/2]]){
  const o=at(t,x,a);solid(o,1.33,2.974,1.953,'filmThree');put(o,d=>crateBike(o,3,d))
 }
 for(let t of [12.99,46.53,80.972,117.913,148.91,189.933]){
  const o=at(t,t<82?4.15:4.469,PI/2);pin(o,.122,'filmLamp');add(o,slimLamp)
 }
 // At the south end two crossing cable spans terminate on the white
 // building. At the old end the wires disappear behind the bent street.
 for(const [a,b,h,d,e]of [[13.937,15.633,5.52,-7.224,6.523],[19.317,24.55,5.739,-7.203,4.937],[42.344,34.832,6.219,-11.824,6.97],[172.779,171.293,7.262,-7.174,7.116],[182.27,185.66,7.163,-7.194,7.079]]){
  const u=at(a,d),v=at(b,e);put(u,k=>{if(k)return;
   if(b>19&&b<38)post(v.x,v.z,.032,h+.134,.061,metal,'fine',6);
   for(let j=0;j<3;j++){
    const point=t=>[u.x+t*(v.x-u.x),h-j*.156-t*(1-t)*(j*.447+2.366),u.z+t*(v.z-u.z)+j*.092];
    for(let n=0;n<6;n++)beam(point(n/6),point((n+1)/6),.0159,.0159,'#3f3c38','fine',3)
   }
  })
 }
 for(let t of [36.731,72.59,90.183,134.524,145.872])plant(at(t,t===36.731?-6.811:-7.74),5.142,1.536,'street');
 for(let t of [197.082,202.444,207.663])plant(at(t,-7.762),6.92,2.266,'park');
 const plate=at(9.513,5.112);pin(plate,.086,'laneMarker');
 add(plate,(o,d)=>{
  const {B,A,L}=P(o);
  if(!d){
   B(0,1.428,0,.062,2.832,.06,'#91928b');
   B(0,2.584,0,1.238,.299,.066,metal);A('ysLaneSigns',0,0,2.586,.042,1.213,.281);
   // The other face is bare aluminium in plateSide (not a second street name).
   B(0,2.586,-.042,1.213,.281,.014,'#bebbb2');
   B(.937,1.52,-.589,.811,3.051,.692,'#9b241f','solid');B(.937,3.059,-.589,.847,.144,.751,pale);
   B(.937,2.423,-.224,.499,.277,.033,'#dbcac1')
  }else for(let j=0;j<12;j++)B(.94,1.927-j*.102,-.232,.38-.047*Math.sin(3*j),.027,.011,'#e4c5b8')
 });
 solid(shiftN(plate,.937,-.589),.807,.689,3.051,'redPost')
}

