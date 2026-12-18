// Film Lane • facade details read from innerArch / innerCourt / outerRoof.
// All labels are newly drawn glyphs. No bitmap from a map goes into a material.
import {T,material,canvas,mats,quad,plane,beam,grain,face} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {planar,parked,scooter} from './streetLife.js';
import {cinema as at,shiftN,scentGate,nanxiangNorthBlocks as blocks} from './nanxiangNorthPlan.js';
const signs=[-1,1],clay='#673c32',ash='#988e80',coal='#353638',silver='#b1b1a6',sand='#d3c5b3',light='#e7e2d4';
const ctx=(o,u=0,v=0,a=0,y=0)=>{const p=shiftN(o,u,v,a);return planar(p.x,p.z,-p.a,y)};
export function courtPaint(){
 if(mats.ysGilt)return;
 const rng=seeded(22362);
 nightPaint(atlas('ysGilt',[4,2,224,224],Array.from('香颂园东盛花园'),(g,w,h,t,i)=>{
  const gold=i<3;
  g.font='bold '+(gold?183:194)+'px '+(gold?'KaiTi,STKaiti,':'')+F;
  g.lineJoin='round';g.lineWidth=6;g.strokeStyle=gold?'#553614':'#46241c';
  g.strokeText(t,115,122,209);
  const gradient=g.createLinearGradient(0,25,21,212);
  for(const [k,c]of (gold?[[0,'#fbe3a8'],[.39,'#cd9e58'],[.56,'#f9d987'],[1,'#bf833c']]:[[0,'#b65847'],[.25,'#934437'],[1,'#713122']]))gradient.addColorStop(k,c);
  g.lineWidth=1.84;g.strokeStyle=gold?'#ffeab7':'#bf6757';g.strokeText(t,110,113,207);
  g.fillStyle=gradient;g.fillText(t,110,113,207)
 },{alphaTest:.34,side:T.DoubleSide}),.43);
 material('ysScreen',canvas(236,512,(g,w,h)=>{
  g.fillStyle='#392d24';g.fillRect(0,0,w,h);
  const grad=g.createLinearGradient(0,0,w,0);
  grad.addColorStop(0,'#90602b');grad.addColorStop(.38,'#e0b461');grad.addColorStop(.7,'#ae8043');grad.addColorStop(1,'#745125');
  for(let j=-1;j<=10;j++)for(let k=-1;k<=4;k++){
   const x=59*k+(j%2?29.5:0),y=j*51.2;
   g.strokeStyle=grad;g.lineWidth=5.62;g.beginPath();
   for(let l=0;l<7;l++)g.lineTo(x+34.04*Math.sin(l*PI/3),y+34.04*Math.cos(l*PI/3));g.stroke();
   g.fillStyle=grad;for(let l=0;l<6;l++){const a=l*PI/3;g.beginPath();g.ellipse(x+9.3*Math.sin(a),y+9.3*Math.cos(a),2.4,7.24,-a,0,TAU);g.fill()}
  }grain(g,w,h,16,rng)
 }));
 material('ysSmallBrick',canvas(464,400,(g,w,h)=>{
  g.fillStyle='#805c4c';g.fillRect(0,0,w,h);
  for(let j=0;j<20;j++)for(let i=0;i<7;i++){
   const x=i*w/7,y=20*j;
   const v=82+~~(rng()*16);g.fillStyle='rgb('+v+','+~~(v*.56)+','+~~(v*.45)+')';g.fillRect(x+.6,y+.6,w/7-1.3,18.9);
   g.fillStyle='#ffeed21a';g.fillRect(x+1.32,y+.79,w/7-2.49,1.2);g.fillStyle='#24181136';g.fillRect(x+1.41,y+18.31,w/7-1.47,1.01)
  }
  for(let j=0;j<45;j++){g.fillStyle='#34221c14';g.fillRect(~~(w*rng()),0,1+6*rng(),rng()*h)}grain(g,w,h,13,rng)
 }));
 material('ysRule',canvas(206,282,(g,w,h)=>{
  g.fillStyle='#d5c7aa';g.fillRect(0,0,w,h);g.fillStyle='#a63628';g.fillRect(12,13,w-24,h-26);
  g.fillStyle='#ffda9a';g.textAlign='center';g.font='bold 20px '+F;g.fillText('出 入 提 示',103,49);
  for(let i=0;i<13;i++){g.fillStyle=i%4?'#f8dcc7b0':'#ffd489';g.fillRect(27,68+i*13,i%3?152:113,4.34)}
  grain(g,w,h,10,rng)
 }),{shadow:false})
}
// Only the three individual letters sit proud of the existing curved lintel.
// Do not cover the curved underside with a rectangular shop sign.
export function scentLetters(q,near){
 courtPaint();const {A,B}=ctx(scentGate);
 for(let j=0;j<3;j++){
  const u=(j-1)*2.193,h=5.163-1.276*(u/6.057)**2;
  if(!near)A('ysGilt',j,u,h,.537,1.119,1.063);
  else for(let v of [-.239,.239])B(u+v,h,.492,.066,.142,.054,'#83694a')
 }
}
export function archFinish(o,d){
 courtPaint();
 const {F,B,L,P}=ctx(o);
 if(!d){
  for(let s of signs){
   for(let u of [6.057,8.527,10.704,12.261]){
    const tall=u===6.057,top=tall?5.413:3.987,wide=tall?.767:u===12.261?.567:.415;
    const z=tall?.664:u===12.261?.412:.263;
    B(s*u,top*.501,-.023,wide+.134,top,tall?1.164:.488,'#493a30','solid');
    F(s*u,(top+.717)*.5,z,wide,top-.723,'#fff','ysScreen');
    for(let k of signs)B(s*u+k*wide*.51,(top+.71)*.5,z+.018,.037,top-.657,.058,'#986d3a')
   }
   for(let i=0;i<9;i++){
    const u=s*(6.6+i*.695);
    B(u,4.253,-.061,.128,.209,1.16,'#342b23','fine',true)
   }
   B(9.38*s,4.152,0,6.438,.091,.964,'#957654','fine',true)
  }
  for(let j=0;j<22;j++){
   const p=(k,y)=>P(6.057*(k-11)/11,5.831-1.276*((k-11)/11)**2+y,.483);
   beam(p(j,-1.25),p(j+1,-1.25),.035,.035,'#8f693e','fine',5);
   if(j%2===0)beam(p(j,-.072),p(j,-1.218),.018,.018,'#392b23','fine',4)
  }
 }else{
  for(let s of signs)for(let u of [6.057,12.261])for(let j=0;j<3;j++)B(s*u,.124+.225*j,.649,.864,.046,.049,'#897153');
  for(let s of signs)L(6.02*s,.71,-.093,6.02*s,5.749,-.093,.091,'#312923')
 }
}
function beamGate(p,u,v,side,d){
 const {B,L}=p;
 if(!d){
  B(u,.578,v,.39,1.139,.481,'#a0753f','solid');
  B(u,1.145,v,.426,.082,.525,coal,'fine',true);
  B(u,.91,v+.247,.276,.214,.035,'#252c2e');
  B(u,.969,v+.271,.171,.042,.007,'#72a77d','litDecor');
  const x=u+.22*side;
  L(x,1.058,v,x+side*.389,4.142,v,.061,'#ddd9cc','fine',6);
  for(let j=0;j<6;j++){
   let y=1.182+j*.507;
   L(x+(y-1.058)*side*.126,y,v,x+(y-1.058+.229)*side*.126,y+.229,v,.064,'#ac3d30','fine',6)
  }
 }else{
  B(u,1.112,v-.204,.307,.434,.203,coal);
  for(let j=0;j<6;j++)B(u,.296+.049*j,v+.242,.217,.015,.017,'#775834')
 }
}
export function tiledPortal(o,d){
 courtPaint();
 const p=ctx(o),{B,L,A,F,P}=p;
 if(!d){
  B(0,6.275,-2.063,11.724,1.767,5.354,'#b69983','solid',true);
  // Tile density is constant, including the two deep returns into the gate.
  face(...P(0,6.264,.62),11.736,1.583,'#fff','ysSmallBrick',-o.a,6.37,1);
  B(0,7.173,-2.103,11.84,.18,5.564,'#d0b99e','fine',true);
  B(0,5.394,-2.069,11.826,.187,5.503,'#d3ba9c','fine',true);
  for(let s of signs){
   const end=ctx(o,s*5.741,-2.094,s*PI/2);
   face(...end.P(0,2.726,.023),5.484,5.472,'#fff','ysSmallBrick',-o.a-s*PI/2,2.814,3.304);
   end.B(0,5.091,.06,5.436,.15,.09,'#c8ac91');
   end.B(0,.287,.041,5.52,.53,.076,'#634237');
   for(let z of [-.154,-4.117]){
    B(s*4.331,2.694,z,.629,5.399,.71,'#dbd0be','solid');
    B(s*4.331,.329,z,.734,.697,.797,'#6d3f31','solid');
    B(s*4.331,5.17,z,.714,.368,.803,'#cbb8a4','solid')
   }
   B(s*2.324,5.267,-2.133,.188,.103,5.018,'#a89985','fine',true);
   B(s*2.324,5.191,-2.363,.182,.062,1.392,'#eee2bc','litDecor',true)
  }
  for(let j=0;j<4;j++){
   const x=(j-1.5)*1.932;
   A('ysGilt',3+j,x,7.938,.279,1.056,1.185);
   for(let s of signs){
    B(x+s*.269,7.664,.226,.034,.893,.039,'#684738');
    L(x+s*.269,7.865,.205,x+s*.269,7.26,-.254,.03,coal)
   }
  }
  // One small booth left of the opening and a freestanding information board.
  const u=-1.614,v=-1.634;
  B(u,.547,v,1.354,1.061,2.251,'#615043','solid');
  B(u,1.55,v,1.322,.972,2.17,'#3d4d4e','solid');A('nxnSash',4,u,1.505,v+1.103,1.22,.871);
  B(u,2.101,v,1.617,.209,2.539,'#75604a','solid',true);
  for(let k of signs)for(let j of signs)B(u+k*.65,1.538,v+j*1.095,.081,1.113,.087,'#996c47');
  B(u,.564,.051,.842,1.07,.123,ash,'fine',true);F(u,.572,.119,.822,1.031,'#fff','ysRule');
  L(u-.304,1.013,-.021,u-.304,.046,-.393,.033,coal);L(u+.304,1.013,-.021,u+.304,.046,-.393,.033,coal);
  for(let s of signs){
   for(let j=0;j<6;j++)B(s*(2.71+j*.242),.491,-3.207,.03,.895,.05,'#5d5041');
   for(let y of [.137,.921])B(s*3.314,y,-3.207,1.292,.042,.073,'#775043')
  }
  for(let j=0;j<24;j++)B((j-11.5)*.428,.054,1.547,.43,.04,.274,j%2?'#b3913b':'#403932');
  for(let j=0;j<3;j++){
   const z=1.077+j*.719,x=-1.632;
   B(x,.083,z,.302,.108,.317,'#333331');
   for(let k=0;k<5;k++)L(x,.138+.112*k,z,x,.25+.112*k,z,.061,k%2?'#e1e0d7':'#373b38','fine',7)
  }
  const a=shiftN(o,0,-2.164);plane(a.x,.087,a.z,12.651,9.437,'#fff','lowAO',0,a.a);
 }else{
  // The small column inscription is not legible in the side view.
  // Leave the stone clean rather than printing fake red characters.
  for(let x of [-1.94,-1.67,-1.364])B(x,1.573,-.479,.211,.302,.026,x< -1.75?'#bfb495':'#c2c9c2')
 }
 beamGate(p,2.271,-3.183,-1,d)
}
// Two flights read on the side of the old building. This is a service
// staircase behind a closed gate, not a second public school entrance.
export function oldStair(o,d){
 const p=ctx(o),{P,B,L}=p;
 const w=2.068,n=16,h=3.11;
 if(!d){
  // Shadow at the masonry and the two continuous supports.
  for(let x of [-2.268,2.253])for(let z of [-.489,.486]){
   B(x,3.163,z,.216,6.419,.228,'#9e9484','solid');B(x,.187,z,.318,.378,.309,'#777269','solid')
  }
  for(let s of signs){
   B(s*2.773,1.49,-.591,1.356,2.977,.102,'#aba094','ysPatina');
   B(s*2.75,.839,.502,1.326,1.635,.095,'#afa38c','ysPatina');
   B(s*2.75,1.766,.501,1.342,.231,.117,'#8c5242','ysBrick')
  }
  for(let j=0;j<2;j++){
   const s=j? -1:1,Y=j*h,atX=t=>s*(2*t-1)*w;
   for(let i=0;i<n;i++){
    const x=atX((i+.5)/n),y=Y+h*(i+1)/n;
    B(x,y-.112,0,2*w/n+.014,.237,1.178,'#978e7f','solid',true);
    B(x-s*.121,y-.016,0,.041,.033,1.212,'#c0b7a7')
   }
   for(const z of [-.591,.591]){
    const a=P(atX(0),Y-.117,z),b=P(atX(1),Y+h-.117,z);
    quad([a,b,[b[0],b[1]-.211,b[2]],[a[0],a[1]-.211,a[2]]],'#867d6e','two');
    L(atX(0),Y+.951,z,atX(1),Y+h+.951,z,.031,'#6e3930');
    L(atX(0),Y+.384,z,atX(1),Y+h+.384,z,.019,'#383734');
    for(let i=0;i<=n;i+=2)L(atX(i/n),Y+i/n*h,z,atX(i/n),Y+i/n*h+.942,z,.022,'#464340')
   }
   quad([P(atX(0),Y-.326,-.591),P(atX(1),Y+h-.326,-.591),P(atX(1),Y+h-.326,.591),P(atX(0),Y-.326,.591)],'#837b6d','two');
   const top=Y+h,X=2.748*s;
   B(X,top-.123,0,1.389,.253,1.369,'#8e8476','solid',true);
   B(X,top-.017,0,1.418,.073,1.415,'#b1a290','fine',true);
   B(X,top+1.151,-.585,1.208,2.329,.098,'#372e28','solid');
   B(X,top+1.116,-.514,.997,2.161,.084,'#493931');
   for(let v of [.235,.897,.967,1.965])B(X,top+v,-.461,.901,.034,.033,'#322924');
   for(let y of [.19,.519,.913]){
    L(w*s,top+y,.631,3.417*s,top+y,.631,y>.8?.034:.019,y>.8?'#793f39':coal);
    L(3.417*s,top+y,.631,3.417*s,top+y,-.491,y>.8?.034:.019,y>.8?'#793f39':coal)
   }
   for(let i=0;i<6;i++)L((2.113+i*.26)*s,top,.631,(2.113+i*.26)*s,top+.911,.631,.021,coal);
   L(s*3.411,top,-.459,s*3.411,top+.91,-.459,.023,coal)
  }
 }else{
  for(let j=0;j<=16;j++){
   const k=j/16;
   for(let i=0;i<2;i++){const x=(i?-1:1)*(2*k-1)*w,y=(i+k)*h;L(x,y+.191,.606,x+.092,y+.842,.606,.012,coal)}
  }
  for(let s of signs){
   const y=s>0?h:h*2;
   B(2.716*s+.387,y+1.093,-.414,.065,.147,.087,'#ae925e');
   for(let i=0;i<6;i++)B(2.758*s,.202+i*.175,.558,1.3,.021,.033,'#847b66')
  }
 }
}
export function courtKit({put,solid,pin,plant,rail,floorN}){
 const add=(o,f)=>put(o,d=>{courtPaint();f(o,d)});
 const sp=at(155.919,7.574,PI/2);
 // The side booth and folded boom leave a clear pedestrian line through
 // the threshold instead of a decorative gate blocking the whole pavement.
 solid(shiftN(sp,-1.614,-1.207),1.433,3.035,2.178,'entryDesk');
 solid(shiftN(sp,2.271,-3.183),.423,.509,1.214,'gateReader');
 for(let s of signs){
  solid(shiftN(sp,s*4.331,-4.117),.658,.767,5.336,'innerPier');
  solid(shiftN(sp,s*3.314,-3.207),1.283,.107,.987,'pocketRail')
 }
 for(let j=0;j<3;j++)pin(shiftN(sp,-1.632,1.077+j*.719),.112,'gatePin');
 const wall=at(101.394,6.284,PI/2);
 solid(wall,9.404,.175,1.956,'blueGate');
 add(wall,(o,d)=>{
  const {B}=ctx(o);
  if(!d){
   B(0,.985,0,9.378,1.96,.168,'#325e90','solid');
   for(let x of [-4.537,.171,4.577])B(x,1.024,0,.137,2.086,.241,'#28466c','solid');
   for(let y of [.138,1.912])B(0,y,.074,9.39,.062,.089,'#7491ad')
  }else for(let j=0;j<65;j++)B(-4.609+j*.144,.997,.09,.011,1.773,.016,'#456b98')
 });
 // The west court has a long paved strip and a tree belt at the far end.
 // The east gate instead has one-sided parked cars and a north-south belt.
 // Geometry beyond the photographed gate is approximate and anonymised.
 const xwalk=(t0,t1,d0,d1,mat,col,h=.034,tile=5.86)=>{
  const o=at((t0+t1)/2,(d0+d1)/2);
  put(o,d=>{if(!d)floorN(o,d1-d0,t1-t0,mat,col,h,tile)})
 };
 xwalk(96.94,125.638,-76.926,-24.87,'walk','#afa797',.032);
 xwalk(107.697,117.565,-79.431,-22.04,'slate','#9c9182',.042,4.561);
 xwalk(97.436,124.436,-87.141,-75.756,'walk','#b0a797',.035);
 xwalk(95.607,184.49,-83.199,-76.834,'slate','#a29785',.046);
 xwalk(146.641,175.716,12.04,67.774,'walk','#b8ad9c',.034);
 xwalk(152.321,161.409,9.871,67.833,'slate','#aaa296',.04);
 xwalk(118.446,175.215,55.576,68.242,'walk','#b7ad9f',.037);
 // Faint transversal strips, lateral drains, and tyre stops use the
 // physical forecourt, not an abstract plane above the player's feet.
 for(let d0 of [-8.782,-11.67,-21.964,-27.986,-31.68,-67.72]){
  const o=at(112.63,d0,-PI/2);
  add(o,(o,d)=>{
   if(d)return;const {B}=ctx(o);
   B(0,.051,0,10.218,.016,.278,'#776959');B(0,.052,.238,10.218,.016,.084,'#766a5b')
  })
 }
 for(let d0 of [-30.461,-68.627,12.697,46.624]){
  const t=d0<0?112.63:155.917;
  const o=at(t,d0,-PI/2);add(o,(o,d)=>{
   const {B}=ctx(o);
   for(let s of signs){
    if(!d)B(s*3.293,.057,0,1.974,.022,.277,coal);
    else for(let j=0;j<18;j++)B(s*3.293-.903+j*.106,.071,0,.041,.015,.253,'#706c5e')
   }
  })
 }
 const rows=[
  // perpendicular stalls [centre t, starting offset, count, omitted, reversed]
  [99.812,-32.583,12,[1,5,8],false],[121.637,-34.892,10,[0,4,5,9],true],
  [148.941,17.622,12,[0,2,8],false],[171.284,20.335,11,[1,3,4,8,10],true]
 ];
 for(const [t,start,n,blank,flip]of rows){
  for(let j=0;j<n;j++){
   const v=start+Math.sign(start)*2.728*j;
   const o=at(t,v,flip?PI:0);
   if(!blank.includes(j)){
    solid(o,1.874,4.369,1.53,'courtCar');
    put(o,d=>{if(!d)parked(o.x,o.z,-o.a+.031*Math.cos(4*j+t),[1,7,5,11,6,5,0,11,7,5,1,6][(j+~~t)%12],.052,false)})
   }
   add(o,(o,d)=>{
    const {B}=ctx(o);
    if(!d){
     for(let s of signs)B(s*1.339,.054,0,.068,.011,5.213,'#cec9b8');
     B(0,.053,2.538,2.702,.014,.084,'#cec9b8');
     for(let s of signs)B(s*.647,.108,1.863,.726,.133,.137,'#635b4b')
    }else for(let s of signs)for(let k of signs)B(s*.647+k*.19,.175,1.863,.147,.026,.13,'#e5c36d')
   })
  }
 }
 for(let [t,d,n]of [[104.14,-34.3,6],[118.77,-35.27,5],[164.573,17.559,6],[114.07,63.617,8],[68.11,-85.49,10]]){
  for(let j=0;j<n;j++){
   const along=t<103||t===114.07;
   const A=t+(along?j*7.267:.267*Math.sin(j*5)),v=d+(along?Math.sin(j)*.674:Math.sign(d)*j*6.318);
   const o=at(A,v);
   plant(o,5.75+1.68*Math.sin(4.15*j+t),2.06+.311*Math.cos(j*5.42),'park');
   if(!along)add(o,(p,d)=>{
    if(!d){
     const {B}=ctx(p);B(0,.061,0,1.749,.084,1.66,'#8a7f6b');
     B(0,.112,0,1.419,.047,1.396,'#6d6749','hedge')
    }
   })
  }
 }
 // Recess-like opaque doors at the public side only; no apartment
 // numbers, inaccessible invented rooms or borrowed private floor plan.
 for(const [id,u] of [[53819,12.26],[53819,-11.32],[53830,9.19],[53830,-11.69]]){
  const b=blocks.find(r=>r.i===id),o=shiftN(b,u,-b.D/2-.068,PI);
  solid(shiftN(o,0,.107),2.557,.196,2.852,'courtDoor');
  add(o,(o,d)=>{
   const {B,A}=ctx(o);
   if(!d){
    B(0,1.404,0,2.498,2.792,.181,'#676153','solid');
    A('nxnSash',6,0,1.385,.11,2.216,2.664);
    for(let s of signs){B(s*1.218,1.418,.125,.181,2.888,.281,sand);B(s*.144,1.217,.147,.048,.448,.067,silver)}
    B(0,2.848,.618,3.126,.213,1.555,ash,'solid',true);
    B(0,2.721,.922,1.61,.052,.127,'#f3deb0','litDecor',true)
   }else for(let s of signs)B(s*1.201,1.778,.282,.081,.696,.038,'#8b7862')
  })
 }
 for(let [t,d,a]of [[104.663,-27.897,1.471],[119.951,-27.526,1.486],[161.161,17.762,3.133],[161.666,19.411,3.146]]){
  const o=at(t,d,a);solid(o,.566,1.497,1.247,'courtBike');put(o,k=>{if(!k)scooter(o.x,o.z,-o.a,Math.floor(t),.048)})
 }
 for(let s of signs){
  const o=shiftN(scentGate,s*2.66,-4.968);
  solid(o,.401,.553,1.21,'readerPost');
  add(o,(o,d)=>beamGate(ctx(o),0,0,-s,d))
 }
}
