// Public exteriors only — no reconstructed rooms, residents or registration
// numbers. Reference angles, control points and dating: research/civic/parkRoad.
import {T,mats,material,canvas,textMat,grain,box,plane,face,quad,post,beam} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
import {nightPaint,atlas,labelFace,F} from './urbanPaint.js';
import {parked,scooter} from './streetLife.js';
import {livingTree} from './foliage.js';
import {register,streets} from './town.js';
import {pavementHeight} from './kerbs.js';
import {parkRoadBlocks} from './parkRoadPlan.js';

const white='#ffffff',chalk='#f1f3ed',black='#29343b',alum='#b8c1c5',pine='#2d4f56';
const signs=['丰华社区医院','门诊部','城东农贸市场','市场出入口','折扣仓','炸鸡','公交站区','P'];
const letters=(id,x,y,z,w,h,rot=PI,c=white)=>labelFace('prLetter',id,x,y,z,w,h,rot,c);
const rail=(a,b,r,c,m='fine',n=5)=>beam(a,b,r,r,c,m,n);
const flat=(x,y,z,w,h,d,c=chalk)=>box(x,y,z,w,h,d,c,'prStone',4.46);
const front=(x,y,z,w,h,c,m='prBlue',u=1,v=1)=>face(x,y,z,w,h,c,m,PI,u,v);
const pane=(x,y,z,w,h,c=white,u=1,v=1)=>front(x,y,z,w,h,c,'prBlue',u,v);
const sides=[-1,1];
function wash(g,w,h,stops){
 const t=g.createLinearGradient(0,0,0,h);
 for(const [p,c]of stops)t.addColorStop(p,c);
 g.fillStyle=t;g.fillRect(0,0,w,h)
}
export function paint(){
 if(mats.prStone)return;
 const R=seeded(834501),faceMat={shadow:false};
 material('prStone',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#868888';g.fillRect(0,0,w,h);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
   let x=i*128,y=j*h/5,k=220+Math.floor(12*R());
   g.fillStyle='rgb('+k+','+k+','+(k+1)+')';g.fillRect(x+.72,y+.73,126.59,h/5-1.36);
   g.fillStyle='#ffffffa8';g.fillRect(x+.7,y+1,126.5,1.38);
   g.fillStyle='#51606e28';g.fillRect(x+126,y+1,1.11,h/5-1.36)
  }grain(g,w,h,6.5,R)
 }));
 // Two sections of glazing. Their sealant, partially-open hopper windows,
 // handrails and shades are part of the mats, not drawn over the reflections.
 for(const [i,m]of ['prBlue','prLobby','prSolar'].entries()){
  const pane=material(m,canvas(512,384,(g,w,h)=>{
   const rc=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
   if(i===2){
    wash(g,w,h,[[0,'#30374f'],[.5,'#444f6c'],[1,'#283247']]);
    for(let n=0;n<=16;n++)rc(n*32-.85,0,1.7,h,'#8294a8');
    for(let n=0;n<=8;n++)rc(0,n*48-.82,w,1.64,'#72839b');
    for(let n=0;n<=4;n++)rc(n*128-1.34,0,2.68,h,'#b3bbbd');
    rc(0,0,w,4,'#b8bbbe');rc(0,h-6,w,6,'#878f9a');return
   }
   wash(g,w,h,i?[[0,'#15212c'],[.14,'#354951'],[.56,'#293e42'],[.91,'#323d3c'],[1,'#181f26']]:
    [[0,'#273743'],[.17,'#436177'],[.43,'#435d72'],[.81,'#354c62'],[1,'#243340']]);
   for(let j=0;j<4;j++){
    const x=j*128;
    rc(x,0,127,h,['#7994a014','#0a162724','#70949522','#b4c6cf0a'][j]);
    if(!i&&j!==2){
     let k=[86,53,52,101][j];
     rc(x+6,k,116,224-k,'#a8b4b225');
     for(let n=x+8;n<x+125;n+=4.838)rc(n,k,1.55,221-k,'#152b3d35')
    }
    if(!i){
     for(let t=x+5;t<x+124;t+=9.8)rc(t,284,1.75,98,'#192734ad');
     rc(x,282,128,4,'#82919bbb')
    }else{
     for(let n=0;n<4;n++)rc(x+7+n*31,126+R()*90,11+R()*13,132,'#bba8810b');
     rc(x+14,59,71,2,'#d5dfdc62');rc(x+8,75,72,2,'#d5dfdc36')
    }
    rc(x-2,0,5.1,h,'#111f29');rc(x+3.1,0,1.45,h,'#677785');
    if(!i&&!(j%2)){
     rc(x+4,77,119,3,'#344250');rc(x+4,207,120,5,'#152631');rc(x+6,212,116,1.65,'#88969e')
    }
   }
   for(const yy of i?[1,74,h-4]:[1,76,281,h-5]){
    rc(0,yy,w,4.7,'#1a2833');rc(0,yy+4,w,1.59,'#6b7a83')
   }
   rc(0,h-10,w,10,'#121d267a');grain(g,w,h,4,R)
  }),faceMat);
  if(i<2)nightPaint(pane,i?.245:.17,true)
 }
 nightPaint(atlas('prLetter',[1,signs.length,896,128],signs,(g,w,h,name,j)=>{
  const pt=[94,81,93,80,69,67,99,99][j];
  g.font=(j===0||j===1?'900 '+pt+'px KaiTi,STKaiti,serif':'bold '+pt+'px '+F);
  const span=j===7?.115:j===6?.61:j===1?.63:j===4?.63:j===5?.39:.942;
  for(const [k,c]of Array.from(name).entries()){
   const x=w*(.5+span*((k+.5)/name.length-.5)),y=h*.518;
   g.fillStyle=j<3?'#111c29':'#34332b';g.fillText(c,x+2.17,y+3.4);
   g.fillStyle=[pine,'#184c58','#254347','#cde7aa','#fff3d5','#fff3d5','#352c21','#fff'][j];
   g.lineWidth=j===0?2.74:1.41;g.strokeStyle=g.fillStyle;g.strokeText(c,x,y);g.fillText(c,x,y)
  }
 },{alphaTest:.35,side:T.DoubleSide}),.88);
 textMat('prClinicLabel','盐城市大丰区丰华社区卫生服务中心',{w:114,h:1680,fg:'#1d4651',weight:900,size:79,vertical:true,shadow:true});
 textMat('prStandName','城东农贸市场',{w:448,h:64,font:F,weight:600,size:49,fg:'#fff'});
 // Community health mark: open centre, paired eaves and three high squares.
 material('prHealth',canvas(192,192,(g,w,h)=>{
  g.fillStyle='#244b55';g.translate(96,98);
  for(const s of sides){
   g.save();g.scale(s,1);g.beginPath();g.moveTo(0,61);g.lineTo(50,61);g.lineTo(50,-10);g.lineTo(21,-38);
   g.lineTo(36,-49);g.lineTo(84,-13);g.lineTo(72,-13);g.lineTo(72,83);g.lineTo(0,83);g.fill();g.restore()
  }
  for(let j=-1;j<=1;j++)g.fillRect(j*40-10,-80,20,21);
  g.rotate(PI/4);g.fillRect(-9,-12,18,54);g.fillRect(-27,6,54,18)
 }),{wrap:false,alphaTest:.35,side:T.DoubleSide,shadow:false});
 material('prLed',canvas(672,208,(g,w,h)=>{
  g.fillStyle='#16171e';g.fillRect(0,0,w,h);
  g.fillStyle='#f34732';g.shadowBlur=10;g.shadowColor='#db3a25';g.font='bold 55px '+F;g.textAlign='center';
  for(let [k,s]of ['免费基本公共卫生服务','就在身边'].entries())g.fillText(s,336,81+k*79,602);
  g.shadowBlur=0;g.fillStyle='#0c182259';
  for(let k=0;k<w;k+=5)g.fillRect(k,0,1.45,h);for(let k=0;k<h;k+=5)g.fillRect(0,k,w,1.6)
 }),{flat:true,shadow:false,wrap:false});
 // Abstract printed panels preserve the large-format colours, not tiny
 // captions or invented traders. The four images are hand drawn here.
 atlas('prPanels',[4,1,192,320],['red','ink','vegetable','roof'],(g,w,h,id,j)=>{
  wash(g,w,h,[[0,['#f8f8e6','#edeee8','#dcd7b1','#e5dfbe'][j]],[1,['#e8cfb9','#d0d4cc','#c5be98','#c4b680'][j]]]);
  const tone=['#ae3d31','#3b4540','#845441','#9b5546'][j];g.fillStyle=tone;
  g.fillRect(15,19,3,88);g.fillRect(22,19,1.4,78);
  g.beginPath();g.arc(j===1?127:58,75,j>1?29:15,0,TAU);g.fill();
  for(let t=0;t<5;t++){
   g.fillStyle=[tone+'7a',tone+'99',tone+'e5',tone][t%4];
   g.beginPath();g.moveTo(0,212+t*23);
   for(let k=0;k<w+5;k+=5)g.lineTo(k,214+19*t+Math.cos(k*.029+t*.85)*17-R()*7);
   g.lineTo(w,h);g.lineTo(0,h);g.fill()
  }
  g.strokeStyle='#5a493e';g.lineWidth=j===1?3.86:1.75;
  if(j===1)for(let i=0;i<9;i++){
   let x=89+(i-4)*8.4;g.beginPath();g.moveTo(x,235);g.quadraticCurveTo(x+R()*32,163+i*8,148-i*10,88+i*12);g.stroke()
  }else if(j===2){
   for(let i=0;i<41;i++){
    let a=i*2.4,r=Math.sqrt(i)*9.52;g.fillStyle=['#814135','#ad6a38','#718659','#5c6d3c','#9f4137'][i%5];
    g.beginPath();g.ellipse(w*.53+Math.cos(a)*r,170+Math.sin(a)*r,14,9,a,0,TAU);g.fill()
   }
  }else if(j===3){
   for(let row=0;row<3;row++){
    const x=24+row*8,y=114+41*row;
    g.fillStyle='#793e2e';g.fillRect(x,y,132-row*11,29);g.fillStyle='#d1b17f';
    for(let k=0;k<5;k++)g.fillRect(x+6+k*22,y+5,13,16);
    g.fillStyle='#704237';g.beginPath();g.moveTo(x-9,y+2);g.lineTo(91,y-24);g.lineTo(166,y+2);g.fill()
   }
  }else{
   for(let j=0;j<8;j++){g.fillStyle=j%3?'#94373177':'#d2ad70';g.fillRect(111+j*7,34,1.84,48+R()*106)}
  }
  g.fillStyle='#ece4d9';g.fillRect(31,293,132,1.77);grain(g,w,h,8,R)
 },{shadow:false});
}

// The camera looks south: higher world X is the left side of the façade.
function letterFrame(id,x,y,z,w,h){
 const n=6;
 for(let k=0;k<=n;k++){
  const u=x+(k/n-.5)*w*.942;
  box(u,y-.119,z+.164,.049,h*1.026,.052,'#647279','fine');
  rail([u,y+.28*h,z+.164],[u,y-.57*h,z+1.062],.029,'#788185','fine',4)
 }
 for(let t of [-.376,.23])box(x,y+t*h,z+.16,w*.955,.049,.066,'#727d80','fine');
 letters(id,x,y,z,w,h);
}
function autoslide(x,z,w,h){
 box(x,h*.5,z+.113,w+.252,h+.154,.382,black);
 front(x,h*.5,z-.089,w,h,'#abaeb2','prLobby',1,1);
 for(const s of sides){
  box(x+s*w*.252,h*.497,z-.113,w*.494,.079,.048,'#ccd7d8','fine');
  box(x+s*w*.283,h-.112,z-.127,w*.463,.181,.153,black);
  for(const t of [.095,1.08])
   box(x+s*w*.443*t,h*.446,z-.144,.043,h*.886,.075,alum,'fine');
  box(x+s*w*.227,1.291,z-.167,w*.447,.099,.052,'#cbdad4','fine');
  box(x+s*w*.227,1.256,z-.193,w*.447,.041,.011,'#38777d','fine');
  box(x+s*.089,1.279,z-.236,.026,.666,.041,'#cccece','fine')
 }
 box(x,h-.041,z-.157,w,.156,.173,'#768589','fine')
}
function upperGrid(lo,hi,at,side,n,detail){
 // side=0 north face; ±1 are the silver-clad east and west returns.
 const W=hi-lo,mid=(lo+hi)*.5;
 const B=(u,y,v,w,h,d,c,m='solid',t=0)=>side?box(at+v*side,y,u,d,h,w,c,m,t):box(u,y,at-v,w,h,d,c,m,t);
 const G=(y,v,h,c,u,m)=>side?face(at+v*side,y,mid,W,h,c,m,side*PI/2,u,1):front(mid,y,at-v,W,h,c,m,u,1);
 if(!detail){
  G(4.12,.082,8.09,'#c3d2d9',n*.5,'prBlue');
  for(let [y,h] of [[10.81,3.89],[15.232,3.87],[18.665,1.39]])G(y,.139,h,white,n*.5,'prBlue');
  for(let y of [8.435,12.98,17.451,19.551])B(mid,y,.173,W,.726,.389,chalk,'prStone',4.46);
  for(let j=0;j<=n;j++){
   let u=lo+j*W/n;
   B(u,13.911,.334,j%3===0?.248:.145,12.088,j%3===0?.853:.614,j%3===0?chalk:'#dddeda');
   if(j%3===0)B(u,20.179,.142,.269,1.766,.734,'#ccceca')
  }
  B(mid,21.036,.244,W+.56,1.237,2.981,'#eef0ef','prStone',4.46);
  B(mid,20.392,.253,W+.536,.114,2.98,'#808993');
  B(mid,21.769,.209,W+.515,.184,3.095,'#c6c8c9');
 }else{
  for(let j=0;j<n;j++){
   let u=lo+(j+.5)*W/n,k=j%5;
   B(u,3.938,.144,.048,7.83,.121,black,'fine');
   if(j%3===1)B(u,13.882,.561,.04,11.582,.076,'#848f93','fine');
   for(let Y of [10.81,15.232]){
    B(u,Y,.172,.049,3.875,.061,'#243540','fine');
    for(let d of [-1.136,1.074])B(u,Y+d,.179,W/n+.008,.052,.052,'#273946','fine')
   }
   if(k===1||k===3){
    const high=k===3?15.51:11.14;
    B(u+.23,high,.201,.95,.037,.203,'#202f37','fine');
    B(u+.23,high-.71,.248,.953,.04,.323,'#657583','fine')
   }
  }
  for(let y of [4.08,6.56,7.29,8.029])B(mid,y,.171,W,.085,.13,black,'fine')
 }
}
function clinic(q,detail){
 const {l,n,r,s,x,z,w,d,h}=q,c=6057.78;
 if(!detail){
  flat(x,10.29,z,w,20.68,d,'#f2f2ef');
  flat(x,21.047,z,w+.142,1.422,d+.181);
  box(x,h+.076,z,w+.279,.217,d+.249,'#aeb4b6');
  // Upper profile and the two tall slot windows belong to a solid tower.
  flat(r-5.682,10.882,n-.614,11.384,21.864,1.382);
  for(const [u,y,H]of [[r-2.74,10.21,20.227],[r-5.962,11.918,16.704]]){
   pane(u,y,n-1.312,1.158,H,'#a6b7c5',.25,4.5);
   for(const t of sides)box(u+t*.586,y,n-1.343,.075,H+.11,.123,'#8c969a','fine')
  }
  front(r-9.187,11.406,n-1.351,1.049,13.665,white,'prClinicLabel');
  front(r-9.208,18.888,n-1.356,1.246,1.181,white,'prHealth');
  letterFrame(0,x-1.9,23.35,n-1.339,20.923,2.991);
  front(x+10.313,23.434,n-1.339,2.549,2.632,white,'prHealth');
  for(let k of sides)box(x+10.31+k*.772,23.328,n-1.136,.05,2.844,.055,'#63717a','fine');
  // Narrow paired slots and a central curtain wall on the east end.
  for(let [u,W]of [[2.17,.934],[4.782,.936],[9.39,4.044],[14.68,1.007],[17.63,.893]]){
   for(let i=0;i<5;i++){
    const H=i===4?1.74:3.501,y=i===4?19.349:2.801+i*4.278;
    face(r+.042,y,n+u,W,H,'#bdc8ce','prBlue',PI/2,Math.max(.25,W/5.25),1);
    box(r+.055,y-H/2-.035,n+u,.151,.113,W+.12,'#adb3b2','fine')
   }
  }
  for(let i=0;i<4;i++)face(x,2.71+i*4.52,s+.038,w-3.29,3.09,'#bbcbd1','prBlue',0,11,1);
  plane(x,h+.236,z,w-.923,d-.861,'#ddd8c8','slate',5.6);
  for(let j=0;j<3;j++)box(x-4,22.133,n+4.79+j*4.46,w-11.28,.311,4.13,'#eeeef3','prSolar',5.334)
 }
 upperGrid(l+.045,r-11.43,n,0,19,detail);
 upperGrid(n+.072,s-.061,l,-1,7,detail);
 const a=n-5.72;
 if(!detail){
  // The passage under the portal stays clear all the way to the glass.
  flat(c,5.358,n-2.814,19.221,1.894,5.923,'#d5d3cb');
  box(c,6.376,n-2.862,19.426,.122,6.02,'#657075');
  for(const k of sides)flat(c+k*8.851,2.361,n-2.99,1.493,4.777,5.713,'#d4d1c9');
  letters(1,c,5.405,a-.114,11.324,1.45);
  // Lower west return with timber screen and public information display.
  flat(c-21.486,5.184,n-2.26,24.658,1.693,4.66,'#dad8ce');
  flat(c-27.31,2.219,n-2.238,12.93,4.541,4.63,'#d6d5d0');
  box(c-27.393,3.353,n-4.617,10.741,2.987,.283,'#272b31');
  front(c-27.393,3.352,n-4.783,10.43,2.701,white,'prLed');
  for(let j=0;j<32;j++)box(c-20.821+j*.355,2.286,n-4.478,.145,4.522,.462,'#644d39');
  for(let k of sides)for(let j=0;j<5;j++)box(c+k*(6.214+j*.366),2.225,a+.67,.114,4.44,.382,'#634532');
  autoslide(c,n-.297,7.216,3.481);
  // The small glazed shelter with canted white jambs is not the main gate.
  const X=6082.19;
  box(X,1.761,n-3.431,7.578,3.458,3.871,'#39484b');
  front(X,1.884,n-5.398,7.42,3.037,'#c8d4ce','prLobby',1.5);
  for(let k of sides){
   face(X+k*3.81,1.854,n-3.439,3.788,3.065,'#c5d2d8','prLobby',k*PI/2,1,1);
   for(let i=0;i<3;i++)rail([X+k*3.219,.093,n-5.657+i*.594],[X+k*4.117,3.893,n-5.657+i*.594],.242,'#e0e5e3','solid',4)
  }
  box(X,3.848,n-4.611,8.604,.342,2.846,'#d9e0df');
  box(X,3.588,n-5.424,8.254,.14,.731,'#8a959b');
 }else{
  for(let k of sides)for(let j=0;j<4;j++){
   let X=c+k*(3.03+j*1.233);
   box(X,4.369,n-4.261,.208,.087,.819,'#fff5d3','glow');
   box(X,4.352,n-4.253,.081,.068,.625,'#fff9de','glow')
  }
  for(let s of sides)for(let j=0;j<3;j++){
   const X=c+s*8.875;
   box(X,1.873+j*.381,a-.157,1.11,.339,.045,j===2?'#af9356':'#b4aa89','fine');
   box(X-.019,1.94+j*.381,a-.184,.84,.013,.011,'#695136','fine')
  }
  for(let k=0;k<8;k++)box(6078.769+.965*k,3.917,n-4.917,.057,.12,2.297,'#9ea7a3','fine');
  for(let k=0;k<5;k++)box(6078.88+k*1.64,1.811,n-5.421,.042,3.151,.089,'#899795','fine')
 }
}

function rear(q,detail){
 const {l,r,n,s,w,d,h,x,z,type}=q;
 if(type==='return')upperGrid(n+.057,s-4.157,l,-1,11,detail);
 if(detail)return;
 const floors=h>18?4:h>14?3:h>9?2:1,cap=type==='return';
 flat(x,h*.5-.041,z,w,h+.103,d,cap?'#f0f1ed':'#e1e2db');
 flat(x,h-.332,z,w+.353,.811,d+.276,'#f3f1eb');
 box(x,h+.109,z,w+.427,.164,d+.401,'#b9c1c0');
 const Y=(h-1.25)/floors;
 for(let k=0;k<floors;k++){
  const y=Y*(k+.54),H=Y*.678;
  for(const a of sides){
   if(!cap&&w>6)face(x,y,z+a*(d*.5+.044),w-2.343,H,'#c0cccd','prBlue',a>0?0:PI,Math.round(w/5.64),1);
   if(d>10&&!(a<0&&(cap||type==='south')))face(x+a*(w*.5+.047),y,z,d-2.3,H,'#c3d0d3','prBlue',a*PI/2,Math.max(1,Math.round(d/5.64)),1)
  }
 }
 if(cap){
  for(let j=0;j<12;j++)box(l-.22,4.26+j*1.257,s-2.164,.395,.81,4.327,'#d0d5d6');
  for(let j=0;j<6;j++)box(x,h+.35,n+3.166+j*5.137,w-3.517,.234,4.82,white,'prSolar',5.17);
  for(let j=0;j<3;j++)face(x,3.3+4.1*j,s+.041,w-3,3.29,'#acbccc','prBlue',0,3,1)
 }
 if(type==='south'){
  // West end: deep, dark screen set in a pale rectangle.
  box(l-.117,9.562,z,.272,13.384,d-4.42,'#473b35');
  for(let j=0;j<38;j++)box(l-.307,9.534,n+2.37+.448*j,.272,13.18,.143,'#674c3b');
  for(let a of sides)flat(l-.472,9.578,z+a*(d/2-1.31),1.231,14.41,1.932);
  flat(l-.424,16.768,z,1.281,1.344,d);
  for(let j=0;j<19;j++){
   const X=l+3.448+j*4.1;
   box(X,9.23,s+.3,.139,15.352,.693,'#d4d8d4');
   box(X,h+.499,z-1.553,2.697,.924,7.321,'#c8c5b9')
  }
 }
 if(type==='podium'){
  box(x,h+1.911,z,w-3.3,3.918,d-3.911,'#74584b');
  for(let j=0;j<46;j++)box(l+1.882+j*.349,h+1.911,n+1.77,.112,3.983,.434,'#8c6e58')
 }
}
function marketGrid(lo,hi,at,side,count,detail){
 const span=hi-lo,u=(lo+hi)*.5;
 const B=(X,Y,V,W,H,D,c,m='solid')=>side?box(at+V*side,Y,X,D,H,W,c,m):box(X,Y,at-V,W,H,D,c,m);
 const G=(Y,V,H,M,U,K,c)=>side?face(at+V*side,Y,u,span,H,c,M,side*PI/2,U,K):front(u,Y,at-V,span,H,c,M,U,K);
 if(!detail){
  G(9.441,.088,9.896,'prBlue',count/2,1,'#b8bfc0');
  G(1.831,.106,3.665,'prLobby',count/2,1,'#afb5af');
  for(let j=0;j<=count;j++){
   const t=lo+span*j/count;
   B(t,9.599,.384,.219,10.122,.702,'#384044');
   B(t,1.824,.248,.187,3.67,.438,'#343b3c');
  }
  for(let y of [4.86,6.01,10.286,11.39,13.094,14.53])B(u,y,.217,span,.126,.44,'#394044');
  B(u,4.064,.416,span+.42,1.57,.946,'#cf9645');
  for(let y of [3.218,4.884])B(u,y,.432,span+.416,.121,1.066,'#6d553a');
 }else{
  for(let j=0;j<count;j++){
   const t=lo+span*(j+.5)/count;
   B(t,1.707,.182,.048,3.14,.127,'#2a343a','fine');
   B(t,9.18,.133,.044,8.25,.061,'#263039','fine');
   B(t,2.836,.217,span/count,.052,.076,'#4c5252','fine');
   B(t+span/count*.5,9.625,.748,.031,9.934,.033,'#84908f','fine');
   if(j%4===1||j%4===2)B(t,3.15,.51,.788,.054,.14,'#d7d0aa','fine')
  }
 }
}
function market(q,detail){
 const {l,n,r,s,x,z,w,d,h}=q,A=6178.16,X=6163.44;
 marketGrid(l,r,n,0,34,detail);
 marketGrid(n,s-6.75,r,1,24,detail);
 marketGrid(n,s,l,-1,27,detail);
 if(!detail){
  box(x,7.225,z,w,14.62,d,'#292f31');
  box(x,14.513,z,w+.255,.283,d+.303,'#545451');
  face(x,9.296,s+.028,w-1.48,9.221,'#acb6ba','prBlue',0,15,1);
  face(x,1.888,s+.03,w-1.47,3.623,'#9facb5','prLobby',0,15,1);
  for(let j=0;j<30;j++)box(l+1.19+j*2.658,7.38,s+.148,.181,14.406,.414,'#393e42');
  // Flat roof, central strip-light, upper parking stripes, no roof access.
  plane(x,14.681,z,w-.612,d-.441,'#d4cfb7','plaza',7.87);
  for(const a of sides){
   box(x,15.084,z+a*(d*.5-.302),w-.536,.806,.271,'#aaa9a1');
   box(x+a*(w*.5-.21),15.039,z,.246,.819,d-.418,'#acaaa1')
  }
  box(x+1.978,15.227,z+.16,9.877,1.296,37.144,'#a4a59b');
  box(x+1.978,15.959,z+.16,8.982,.32,36.784,'#5a7380','prBlue',5.13);
  for(let t=-7;t<=7;t++)box(x+1.978,16.193,z+.16+t*2.42,9.205,.096,.106,'#ced4cf','fine');
  for(const [X,Z,W]of [[l+5.892,n+5.05,8.91],[r-7.89,n+4.98,7.84],[x-2.627,s-4.332,14.993]])flat(X,15.857,Z,W,2.468,5.86,'#bbb9ae');
  // Projecting central screen, the bronze blade cladding runs up past the roof.
  box(A,10.531,n-.718,24.289,11.467,1.413,'#684e3b');
  for(let j=0;j<66;j++)box(A-11.906+j*.366,10.54,n-1.583,.153,11.666,.412,j%5===0?'#805d42':'#865f47');
  box(A,10.957,n-1.913,14.104,6.598,.587,'#514c46');
  box(A,10.958,n-2.303,13.654,6.121,.207,'#1a2026');
  front(A,10.972,n-2.414,13.388,5.937,'#20252b','fine');
  letterFrame(2,A,18.209,n-1.143,21.876,3.297);
  // Photo shows the portal offset west, not centered under the dark screen.
  box(X,5.452,n-2.346,18.194,2.113,4.99,'#474c4d');
  for(let k of sides)box(X+k*8.382,2.236,n-2.454,1.453,4.59,4.847,'#4b5355');
  box(X,6.583,n-2.288,18.477,.16,5.266,'#697273');
  for(let j=0;j<34;j++)box(X-8.855+j*.536,5.457,n-4.884,.109,2.094,.147,'#737975','fine');
  letters(3,X,5.522,n-4.998,12.678,1.783);
  autoslide(X,n-.461,8.226,3.08);
  for(const [j,u]of [[0,r-6.661],[1,r-15.456],[2,l+6.11],[3,l+14.391]]){
   box(u,8.878,n-.833,4.384,6.85,.224,'#394043');
   labelFace('prPanels',j,u,8.881,n-.968,4.102,6.633,PI)
  }
  // End return visible from 大中北路. The retail fascia was yellow on both
  // visits. Unreadable shop and poster names are deliberately not supplied.
  box(r+.224,7.453,s-3.34,1.02,14.87,6.673,'#6e5245');
  for(let j=0;j<19;j++)box(r+.83,7.536,s-6.617+.357*j,.292,14.824,.176,'#896849');
  for(let [j,a]of [[4,r-6.74],[5,r-14.88]])letters(j,a,4.091,n-.941,j===4?11.966:8.355,1.674);
  letters(4,r+.96,4.062,n+8.425,13.25,1.727,PI*.5);
 }else{
  for(let j=0;j<18;j++)box(l+3.288+j*4.327,14.691,n+4.055,.12,.017,5.463,'#fffcec','fine');
  for(let a of [-1,1])for(let i=0;i<13;i++){
   box(x+a*17.6,14.695,z-16.131+2.694*i,5.697,.018,.109,'#f5f2e2','fine');
   box(x+a*32.44,14.695,z-16.131+2.694*i,5.697,.018,.109,'#f5f2e2','fine')
  }
  for(let k of sides){
   for(let j=0;j<4;j++)box(X+k*(1.01+1.767*j),4.351,n-3.891,.727,.073,.194,'#fff2d1','glow');
   box(X+k*8.374,2.245,n-4.893,.564,4.335,.061,'#596467','fine')
  }
 }
}
function ramp(q,detail){
 const {l,n,s,r,w,x}=q,a=n+2.683,b=s-3.311,u=(b-a),H=10.482;
 if(!detail){
  box(x,.503,(s+a)*.5,w,1.091,s-a,'#a4a59d');
  for(const k of sides){
   let X=x+k*w*.475;
   // The covered slope visible between the buildings, not driveable.
   for(let j=0;j<12;j++){
    const z=a+u*j/11,h=3.28+H*j/11;
    box(X,h*.5,z,.244,h,.298,'#495052');
    if(j%3===0)box(X,.549*h,z,.455,1.109*h,.518,'#d2d0c5')
   }
   rail([X,1.6,a],[X,H+1.6,b],.167,'#c8c8bd','solid',4);
   rail([X,3.471,a],[X,H+3.471,b],.152,'#7e8580','solid',4);
   quad([[X,.93,a],[X,.93,b],[X,H+1.62,b],[X,1.61,a]],'#c6c7bf','two')
  }
  quad([[l-.27,3.506,a-.69],[l-.27,H+3.516,b+.65],[r+.057,H+3.516,b+.65],[r+.057,3.506,a-.69]],'#c3c8c5','two');
  for(let j=0;j<13;j++)box(x,3.536+H*j/12,a+u*j/12,w+.47,.106,.126,'#878c8c','fine');
  for(let j=0;j<6;j++)box(x,.082+j*.0782,n+.23+j*.451,w-.16,.169+j*.157,.481,'#a69f90');
  for(let j=0;j<3;j++)rail([l+.578+j*2.74,.89,n],[l+.578+j*2.74,1.973,n+2.68],.048,'#a8a6a0','fine')
 }
}

// Forecourt surfaces and open passages are separate from solid roof cells.
const grassPatches=[
 [5984,-962.6,6004,-922.5],[5983.2,-922.5,5992.6,-861.4],
 [6098.15,-962.67,6114.48,-854.22],[6002.6,-939.9,6021.2,-924.81],
 [6003.5,-896.23,6019.49,-883.73],[6049.71,-905.63,6063.81,-885.6],
 [6228.93,-963.52,6280.038,-912.47]
];
const hedgeRows=[
 [6003.65,6047.04,-962.09,.586],[6067.81,6093.99,-962.25,.575],
 [6133.18,6156.38,-961.755,1.075],[6170.97,6208.38,-961.272,1.146],
 [6086.67,6094.98,-951.66,.784],[6023.51,6036.096,-953.69,.57]
];
const clinics=[[6048.917,-949.415,1.512,5.874],[6066.623,-949.415,1.514,5.874],
 [6035.712,-948.685,23.773,4.614],[6082.19,-949.881,7.633,3.922]];
const portals=[[6155.058,-944.605,1.46,4.846],[6171.822,-944.605,1.46,4.846]];
const arrays=[
 // These figures describe parked props. They are not claims about capacity.
 [6010.76,-958.08,14,[0,1,3,4,7,8,10,12]],
 [6134.78,-957.39,9,[0,2,3,6,7,8]],
 [6174.76,-956.79,14,[0,2,5,6,8,11,12]]
];
const signPost=[5997.15,-952.39];
const scooterRows=[[6071.72,-958.35,11,.915],[6083.229,-958.22,8,.964]];
const treeData=[
 [6002.57,-956.05,6.55,2.67],[5992.6,-947.652,5.32,2.14],[6008.4,-941.61,6.793,2.43],
 [6023.76,-951.46,5.494,1.98],[6035.47,-953.61,5.103,1.771],[6043.71,-953.753,4.367,1.773],
 [6088.891,-954.336,5.368,2.045],[6096.937,-957.104,5.091,1.936],[6104.323,-947.263,5.117,1.927],
 [6133.207,-962.43,4.877,1.737],[6152.18,-961.764,5.168,1.895],[6176.77,-961.11,5.212,2.016],
 [6199.89,-961.467,4.685,1.619],[6208.77,-961.602,5.103,1.543],[6212.93,-955.43,4.511,1.735]
];
const extraTrees=(()=>{
 const J=seeded(504772),q=[];
 for(const [L,F,r,s,num,h]of [[5986,-939,5985,-866,11,6.536],[6102,-940,6102,-867,10,5.66],[6110,-956,6109,-866,12,5.269],
  [6233,-959,6273,-959,6,4.96],[6277,-949,6276,-916,5,5.56],[6238,-948,6275,-945,6,4.18]]){
  for(let i=0;i<num;i++){
   const d=i/(num-1),H=h*(.795+J()*.422);
   q.push([L+(r-L)*d+J()*1.091-.5,F+(s-F)*d+J()*1.17-.5,H,H*(.315+.124*J())])
  }
 }
 return q
})();
const bollards=[[6114.98,-963.58],[6114.98,-961.97],[6128.35,-963.22],[6128.35,-961.36],[6214.45,-961.78],[6214.45,-963.18],[6229.11,-963.15],[6229.11,-961.37]];
const forecourtY=.028;
function paving(detail){
 if(!detail){
  // Aprons butt against the back edge of the visible kerb; no screen-wide
  // strip crossing the carriageway, no raised invisible road obstacle.
  for(const [l,n,r,s]of [[5993.68,-965.71,6097.33,-853.32],[6115.56,-965.04,6228.77,-862.22],[5976.13,-858.43,6095.51,-849.34]]){
   plane((l+r)/2,.017,(n+s)/2,r-l,s-n,'#d2d1ce','street',7.32)
  }
  for(const [l,n,r,s]of [[6007.54,-961.84,6094.96,-954.711],[6131.53,-960.7,6210.6,-952.91],
   [6019.71,-954.23,6090.28,-943.43],[6130.32,-948.37,6218.4,-940.54]]){
   plane((l+r)/2,forecourtY,(n+s)/2,r-l,s-n,'#bebdb5','plaza',5.54)
  }
  for(const [a,b,w,d]of [[6057.76,-954.039,15.06,15.413],[6163.51,-946.311,20.347,8.25]]){
   plane(a,.034,b,w,d,'#d2d3cf','slate',6.68);
   for(let k of sides)plane(a+k*w*.388,.038,b,.215,d,'#cdc8b7','base')
  }
  for(const [l,n,r,s]of grassPatches){
   plane((l+r)/2,.019,(n+s)/2,r-l,s-n,'#b3bb89','grass',8.27);
   for(const [a,b,A,B]of [[l,n,r,n],[l,s,r,s],[l,n,l,s],[r,n,r,s]]){
    box((a+A)/2,.036,(b+B)/2,Math.abs(a-A)+.127,.137,Math.abs(b-B)+.129,'#b1b1a6','fine')
   }
  }
  for(let [l,r,z,h]of hedgeRows){
   box((l+r)/2,.104,z,r-l,.261,1.338,'#acab9e','fine');
   box((l+r)/2,.119+h*.5,z,r-l-.22,h,1.122,'#abb98c','hedge',1.896);
   for(let k of sides)face((r+l)/2,h*.665+.114,z+k*.564,r-l,h*.827,'#c1ce97','dfLeafBank',k<0?PI:0,(r-l)*.29,1)
  }
  for(const [x,z]of bollards){
   post(x,z,.015,.737,.095,'#a8afac','solid',9);
   for(let n=0;n<2;n++)post(x,z,.528+.113*n,.054,.097,'#ddd7b6','fine',9)
  }
  for(const [x,z,n]of arrays){
   for(let i=0;i<=n;i++)plane(x+(i-.5)*2.676,.032,z,.088,5.283,'#ebe8d9');
   plane(x+(n-1)*1.338,.033,z-2.599,n*2.676,.089,'#dad9ce')
  }
  for(const [x,z,w,d]of [[6057.7,-949.14,30.41,9.39],[6034.74,-950.44,27.18,8.14],[6162.87,-944.393,28.455,11.447],[6081.65,-949.154,14.892,10.17]])plane(x,.044,z,w,d,white,'lowAO')
 }else{
  for(let [x,z,n]of arrays)for(let i=0;i<n;i++){
   let a=x+2.676*i;
   for(let s of sides)box(a+s*.715,.083,z-1.742,.562,.131,.173,'#5b5c53','fine')
  }
  for(let [x,z]of [[6058.1,-947.42],[6163.508,-943.12]])for(let j=-3;j<=3;j++){
   plane(x+j*.647,.043,z,.622,1.23,'#484e4e','base');
   for(let i=0;i<8;i++)plane(x+j*.647,.046,z-.536+i*.15,.611,.025,'#788080','fine')
  }
 }
}
function marker(detail){
 const [x,z]=signPost;
 if(!detail){
  for(let j=0;j<3;j++)box(x,.065+j*.151,z,7.165-j*.737,.193,4.922-j*.705,'#7d7c70');
  flat(x,4.611,z,3.37,8.682,.818,'#dddcd4');
  for(const s of sides)box(x+s*1.585,6.657,z,.308,12.61,1.22,'#4c524f');
  flat(x,12.531,z,3.371,1.21,1.039);
  front(x,7.954,z-.436,1.035,1.035,white,'prHealth');
  for(let j=0;j<4;j++)box(x,2.735+j*1.045,z-.432,2.875,.057,.063,'#76878b','fine')
 }else{
  for(let j=0;j<4;j++)for(let k=0;k<2;k++)front(x+.276,2.163+j*1.045+k*.174,z-.458,1.81-.627*k,.075,'#637173','fine')
 }
}
// Staggered bus shelters. South stand is close to the WEST edge of the
// market; on the opposite pavement the stop is near the east parking cut.
// This models the streetscape, not an invented line number or timetable.
function shelter(x,z,side,detail){
 const y=Math.max(.066,pavementHeight(x,z)),a=side>0?PI:0;
 const B=(u,h,v,w,H,d,c,m='solid')=>box(x+u,h+y,z+side*v,w,H,d,c,m);
 const ink='#343b3b';
 if(!detail){
  for(const u of [-4.69,-3.01,0,3.01,4.69]){
   B(u,1.455,.191,.109,3.025,.132,ink);
   B(u,.14,.189,.255,.316,.233,'#666c68')
  }
  B(0,2.972,-.422,9.86,.158,2.146,'#3f4b4a');
  B(0,2.805,-1.456,9.851,.267,.185,'#414c4b');
  B(0,2.681,-1.477,9.716,.044,.143,'#dadbc1','litDecor');
  B(0,1.511,.15,5.886,1.993,.058,'#afc7c5','screenGlass');
  for(let k of sides){
   B(k*3.848,1.507,.133,1.684,2.239,.209,ink);
   B(k*4.75,1.522,-.404,.145,2.268,1.339,ink);
   for(let i of sides){
    labelFace('stopBoards',k<0?1:4,x+k*3.85,y+1.508,z+side*(.133+.113*i),1.533,2.116,i<0?a:PI+a);
    labelFace('stopBoards',k<0?3:5,x+k*4.75+.079*i,y+1.508,z-.404*side,1.21,2.131,i*PI/2)
   }
   B(k*1.63,.262,-.232,.16,.551,.418,'#5d6767');
  }
  B(0,.507,-.241,4.59,.111,.492,'#727977');
  for(let i=0;i<3;i++)B(0,.583,-.405+.141*i,4.502,.051,.117,'#96755c','fine');
  face(x,y+2.799,z-1.561*side,2.154,.252,'#e8eece','prStandName',a);
 }else{
  for(let u of [-4.6,-3.05,-1.55,0,1.55,3.05,4.6])B(u,2.824,-.451,.066,.118,1.818,'#717975','fine');
  for(let v of [-.59,.213])B(0,2.491,v,5.928,.076,.068,ink,'fine');
  for(let u of [-2.28,0,2.28])B(u,.684,-.249,.075,.235,.577,'#5c696c','fine')
 }
}
function guideposts(detail){
 if(!detail)return;
 // The display boards are identifiable in the forecourt; their small print
 // is not. Preserve the silhouettes, white border and dark aluminium feet.
 for(let j=0;j<5;j++){
  const x=6041.921+j*1.106,z=-952.662;
  box(x,1.024,z,.942,1.488,.072,'#f1efe5','fine');
  labelFace('prPanels',j%4,x,1.027,z-.043,.844,1.372,PI);
  for(let k of sides){
   post(x+k*.395,z,.028,.387,.022,'#565e61','fine',5);
   box(x+k*.39,.043,z,.104,.052,.572,'#626665','fine')
  }
 }
 post(6048.325,-953.607,.041,2.358,.043,'#738383','fine',7);
 box(6048.325,2.144,-953.607,.713,.719,.056,'#224f84','fine');
 letters(7,6048.325,2.142,-953.648,4.291,.656);
}
export function initParkRoad(entry){
 function put(x,z,fn){const c=entry(x,z);(c.parkRoad??=[]).push(fn)}
 const occupied=(x,z,w,d,h=2)=>register('buildings',{x,z,w,d,h,parkRoadDetail:true},x,z,w*.5+2.217,d*.5+2.217);
 const mark=(x,z,r,reserve=false)=>register('trees',{x,z,r,reserve},x,z,r+2.718,r+2.718);
 for(const b of parkRoadBlocks){
  const fn=b.type==='clinic'?clinic:b.type==='market'?market:b.type==='incline'?ramp:rear;
  put(b.x,b.z,detail=>fn(b,detail))
 }
 put(6115,-941,paving);
 put(...signPost,marker);put(6047,-952,guideposts);
 const road=streets[834],at=(x,s,d)=>road.point((x-road.a.x)/road.u,s*(road.w*.5+d));
 for(const [X,s]of [[6136.53,1],[6211.47,-1]]){
  const {x,z}=at(X,s,2.495);
  put(x,z,detail=>shelter(x,z,s,detail));
  occupied(x,z+.16*s,9.498,.191,2.58);
  occupied(x,z-.241*s,4.596,.478,.611);
  for(let k of sides)occupied(x+4.747*k,z-.406*s,.162,1.347,2.63);
  for(let t=-5.72;t<=5.9;t+=.97)for(let u of [-1.07,.47])mark(x+t,z+u,.68,true)
 }
 // Pairs of staked saplings in the unobstructed strips, not a dense row
 // of mature trees in front of the roof lettering.
 for(let X=6005;X<6233;X+=2.174){
  let q=at(X,1,3.19);mark(q.x,q.z,.114,true)
 }
 for(let X of [6008.49,6022.81,6041.27,6072.36,6086.75,6101.73,6149.16,6184.33,6201.94]){
  const {x,z}=at(X,1,2.981),Y=pavementHeight(x,z);
  mark(x,z,.084);
  put(x,z,detail=>{
   if(!detail)livingTree(x,z,4.162+.432*Math.sin(X),1.452,X,'#b8cc97','street',Y,true,road.angle);
   else for(let t=0;t<3;t++){
    let A=t*TAU/3+X;
    rail([x+.71*Math.sin(A),Y,z+.71*Math.cos(A)],[x,Y+1.663,z],.022,'#7d7462','fine',4)
   }
  })
 }
 // The west strip of the market borders a line of cars beneath the slope.
 for(let j of [0,1,3,4,6,7,8]){
  const x=6128.039,z=-924.352+j*5.417;
  occupied(x,z,1.809,4.388,1.641);
  put(x,z,detail=>{if(!detail)parked(x,z,j%4?0:PI,([0,2,6,9,7,4,1,5,0])[j],.017,false)})
 }
 for(let [x,z,w,d]of [...clinics,...portals])occupied(x,z,w,d,4.4);
 occupied(...signPost,3.374,1.18,13.31);
 for(const [x,z]of bollards)mark(x,z,.109);
 for(const [l,r,z,h]of hedgeRows)occupied((l+r)/2,z,r-l,1.289,h+.083);
 occupied(6044.137,-952.662,5.359,.165,1.799);mark(6048.325,-953.607,.078);
 for(let [j,[x,z,h,r]]of [...treeData,...extraTrees].entries()){
  mark(x,z,.133);
  put(x,z,detail=>{if(!detail)livingTree(x,z,h,r,j*.627,j%3===2?'#c8ce97':'#b1cb88',j<treeData.length?'setback':'back',.021,j%3===0)})
 }
 for(const [x,z,n,picks]of arrays){
  for(let i of picks){
   let a=x+i*2.676,t=(i%3===0?PI:0)+Math.sin(a*71.41)*.039;
   occupied(a,z,1.832,4.178,1.578);
   put(a,z,detail=>{if(!detail)parked(a,z,t,[0,5,7,6,11,8,2,7,4,11,10][Math.floor(a)%11],forecourtY,false)})
  }
 }
 for(const [x,z,n,step]of scooterRows)for(let i=0;i<n;i++){
  let a=x+i*step,T=.135*Math.sin(a*.83);
  occupied(a,z,.603,1.374,1.14);
  put(a,z,detail=>{if(!detail)scooter(a,z,T,(i*17+4)%25,forecourtY)})
 }
 // Suppress automatic roadside furniture only around the confirmed mouths.
 for(let [cx,l]of [[6057.78,8.37],[6121.73,7.42],[6221.74,6.327]]){
  for(let x=cx-l;x<=cx+l;x+=2.2)for(let z=-967.6;z<=-961.4;z+=2.1)mark(x,z,.22,true)
 }
}
export function* drawParkRoad(tasks,detail){
 paint();yield;
 for(const fn of tasks){fn(detail);yield}
}
