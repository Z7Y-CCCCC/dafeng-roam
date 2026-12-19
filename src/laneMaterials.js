// Original, repeatable detail passes. No photographic pixels or private
// shop information are embedded. The painted inventory is illustrative.
import {T,mats,material,grain,canvas} from './gfx.js';
import {seeded,TAU} from './layout.js';
import {nightPaint,atlas} from './urbanPaint.js';
export function laneMaterials(){
 if(mats.laneWall)return;
 const r=seeded(611897);
 material('laneWall',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#f1efeb';g.fillRect(0,0,w,h);
  for(let i=0;i<730;i++){
   let x=r()*w,y=r()*h,rx=2+r()**3*89,ry=rx*(.18+r()*1.8);
   g.fillStyle='rgba(76,66,48,'+r()*.038+')';g.beginPath();g.ellipse(x,y,rx,ry,.12*r(),0,TAU);g.fill()
  }
  for(let i=0;i<218;i++){
   let x=r()*w,y=r()*h,d=.4+r()*4,H=6+r()*107;
   const col=g.createLinearGradient(0,y,0,y+H);
   col.addColorStop(0,'#3e423816');col.addColorStop(1,'#59544300');
   g.fillStyle=col;g.fillRect(x,y,d,H)
  }
  for(let j=0;j<7;j++){
   let x=r()*w,y=r()*h;g.strokeStyle='#493e3231';g.lineWidth=.63+r()*.42;
   g.beginPath();g.moveTo(x,y);
   for(let k=0;k<15;k++){x+=(r()-.47)*8;y+=1+r()*7;g.lineTo(x,y)}g.stroke()
  }
  grain(g,w,h,24,r)
 }));
 material('laneStone',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#d6cfc3';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=128){
   g.fillStyle='#a39785';g.fillRect(x,y,128,64);
   g.fillStyle='#faf5ec';g.fillRect(x+1.4,y+1.5,126.3,62.4);
   g.fillStyle='#e6e1d9';g.fillRect(x+2.5,y+2.44,125,61);
   g.fillStyle='rgba(70,61,49,'+(.017+r()*.095)+')';g.fillRect(x+2.5,y+2.44,125,61);
    for(let i=0;i<117;i++){g.fillStyle=r()>.54?'#332c2523':'#fffbf498';g.fillRect(x+r()*124+1,y+r()*61+1,r()*1.85,.61+r())}
    // Fine grout and a soft damp line keep close walls from reading as a
    // single untextured beige plane when the player turns beside a shop.
    g.fillStyle='rgba(54,48,41,.16)';g.fillRect(x+124.8,y+2,1.2,60.5);g.fillRect(x+2,y+60.3,124,1.1);
    g.fillStyle='rgba(255,251,238,.34)';g.fillRect(x+3,y+3,121,1.15);
  }
  g.fillStyle='rgba(58,51,42,.09)';g.fillRect(0,h-4,w,4);
  grain(g,w,h,12,r)
 }));
 material('laneTiles',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#433e37';g.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let i=0;i<24;i++){
   const x=i*w/24,y=j*h/16;
   const k=g.createLinearGradient(x,0,x+w/24,0);
   k.addColorStop(0,'#514b46');k.addColorStop(.21,'#8a8983');k.addColorStop(.55,'#8e8a7e');k.addColorStop(.79,'#7b786c');k.addColorStop(1,'#524e47');
   g.fillStyle=k;g.fillRect(x,y,w/24-.25,29.7);
   g.fillStyle='rgba(22,20,15,'+r()*.37+')';g.fillRect(x,y,w/24-.25,30.3);
   g.fillStyle='#e8ecd827';g.fillRect(x+1,y+28,w/24-2,1.2)
   }
   // Break up the perfect slat grid with low-contrast joint highlights.
   g.fillStyle='rgba(225,222,208,.16)';
   for(let i=1;i<24;i++)g.fillRect(i*w/24-.45,0,.9,h);
   for(let j=1;j<16;j++)g.fillRect(0,j*h/16-.45,w,.9);
   grain(g,w,h,19,r)
 }),{side:T.DoubleSide});
 material('laneLock',canvas(256,256,(g,w,h)=>{
  for(let y=0;y<h;y+=8){
   const t=g.createLinearGradient(0,y,0,y+8);
   for(const [s,c] of [[0,'#837f75'],[.16,'#efebe0'],[.3,'#b8b7b0'],[.83,'#cbc9c2'],[1,'#86857c']])t.addColorStop(s,c);
   g.fillStyle=t;g.fillRect(0,y,w,8)
  }
  for(let j=0;j<54;j++){g.fillStyle='#524e411c';g.fillRect(r()*w,r()*h,1.4,r()*24)}
  grain(g,w,h,11,r)
 }));
 material('laneAC',canvas(196,128,(g,w,h)=>{
  g.fillStyle='#c9c6bc';g.fillRect(0,0,w,h);
  g.fillStyle='#4e5150';g.beginPath();g.arc(75,64,55,0,TAU);g.fill();
  for(let j=0;j<5;j++){
   g.save();g.translate(75,64);g.rotate(j*TAU/5);g.fillStyle='#222925';g.beginPath();g.ellipse(9,27,10,21,-.48,0,TAU);g.fill();g.restore()
  }
  g.strokeStyle='#c4c1ae';g.lineWidth=1.7;
  for(let k=5;k<=53;k+=5){g.beginPath();g.arc(75,64,k,0,TAU);g.stroke()}
  for(let k=0;k<8;k++){g.beginPath();g.moveTo(75,64);g.lineTo(75+55*Math.sin(k*.7854),64+55*Math.cos(k*.7854));g.stroke()}
  g.fillStyle='#b1aea7';g.fillRect(144,2,2,120);g.fillRect(149,32,40,8);
  g.fillStyle='#763d31';g.fillRect(153,21,26,5);grain(g,w,h,16,r)
 }));
 // Six recessed shop interiors, made from painted shelving, rolled goods,
 // baskets and mottled reflections. They sit behind the physical door frame.
 nightPaint(atlas('laneInside',[3,2,416,304],[0,1,2,3,4,5],(g,w,h,id)=>{
  const bg=g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#161818');bg.addColorStop(.67,'#313332');bg.addColorStop(1,'#676059');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  let goods=['#cb8f30','#a6482f','#a34538','#c2a367','#ebe0ba','#65783d','#663624','#237165','#8a856c','#c6bdb2'];
  for(const a of [0,1]){
   const x=a?260:7,W=a?153:126;
   g.fillStyle='#292824';g.fillRect(x,64,W,194);
   for(let i=0;i<5;i++){
    let y=99+i*32;
    for(let t=0;t<W-5;){
     let d=5+r()*(id%2?8:20),H=10+r()*18;
     g.fillStyle=goods[Math.floor(r()*goods.length)];g.fillRect(x+t,y-H,d-1,H);
     g.fillStyle='#26291f4f';g.fillRect(x+t+d*.7,y-H,d*.29,H);
     g.fillStyle='#e5dfc678';g.fillRect(x+t+1,y-H*.66,d*.56,H*.31);t+=d
    }
    g.fillStyle='#726553';g.fillRect(x,y,W,4);g.fillStyle='#171713';g.fillRect(x,y+4,W,3)
   }
   for(let t of [x,x+W-3]){g.fillStyle='#978363';g.fillRect(t,62,3,193)}
  }
  g.fillStyle='#a3a394';g.fillRect(140,52,79,3);g.fillStyle='#e7dfba';g.fillRect(142,55,74,2);
  for(let i=0;i<(id%2?4:12);i++){
   const x=r()*w,y=h-32-r()*45,W=21+r()*39,H=17+r()*23;
   g.fillStyle='#221e1a';g.fillRect(x+2,y+4,W+4,H);g.fillStyle=goods[~~(r()*goods.length)];g.fillRect(x,y,W,H);
   g.fillStyle='#e7d3a797';g.fillRect(x+W*.31,y,W*.13,H);g.fillStyle='#faf0e081';g.fillRect(x+2,y+2,W*.19,H*.36)
  }
  const glare=g.createLinearGradient(0,0,w,h);
  glare.addColorStop(0,'#8abad336');glare.addColorStop(.5,'#3644400a');glare.addColorStop(.56,'#b6d5d61e');glare.addColorStop(1,'#02070817');
  g.fillStyle=glare;g.fillRect(0,0,w,h);g.fillStyle='#140c0852';g.fillRect(0,0,w,h);grain(g,w,h,9,r)
 }),.68)
}
