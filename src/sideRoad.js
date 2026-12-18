// Smaller streets do not share the trunk road's asphalt material. These
// original textures keep longitudinal UV alignment between pieces of a link.
import {seeded,PI} from './layout.js';
import {T,canvas,material,grain,quad} from './gfx.js';
export function sideMaterials(){
 const r=seeded(327848);
 material('laneSlab',canvas(768,768,(g,w,h)=>{
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   const x=i*384,y=j*256;
   g.fillStyle=['#b1b0a9','#aaa9a4','#b0aca6','#b9b6ad','#b2aea4','#aaa8a1'][i*3+j];
   g.fillRect(x,y,384,256);
   for(let k=0;k<460;k++){
    g.fillStyle=r()>.54?'#76695a13':'#f7f3ea13';
    g.fillRect(x+r()*384,y+r()*256,.59+r()*2,6+22*r())
   }
   g.fillStyle='#67655c';g.fillRect(x,y,384,1.09);g.fillRect(x,y,1.36,256);
   g.fillStyle='#c4c1ba';g.fillRect(x+2,y+1.2,381,1.59);g.fillRect(x+1.47,y+2,1.45,253);
   for(let k=0;k<89;k++){
    g.fillStyle='#685d5155';g.fillRect(x+r()*2,y+r()*253,r()*3,r()*5)
   }
  }
  grain(g,w,h,33,r)
 }),{shadow:false});
 material('roughTrack',canvas(768,768,(g,w,h)=>{
  g.fillStyle='#a99373';g.fillRect(0,0,w,h);
  for(let i=0;i<16670;i++){
   const x=r()*w,y=r()*h,d=r()**7;
   g.fillStyle=['#856a4c51','#cbbda452','#77645338','#e0d9c051','#886f5182'][Math.floor(r()*5)];
   g.beginPath();g.ellipse(x,y,1.24+r()*4.3+d*22,.57+r()*1.38+d*6,r()*.46-.23,0,2*PI);g.fill()
  }
  for(let i=0;i<1235;i++){
   const x=r()*w,y=r()*h;
   g.fillStyle='#584f444f';g.fillRect(x,y,1.3+5*r(),2.1+r());g.fillStyle='#f0e2c380';g.fillRect(x,y-1,1+3*r(),1.3)
  }
  grain(g,w,h,46,r)
 }),{shadow:false});
 material('rustPavers',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#63584d';g.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
   const x=i*64+(j%2)*32,y=j*32;
   g.fillStyle=['#b4745d','#b26e58','#bb7a68','#b5705f','#a96c5c'][Math.floor(r()*5)];
   g.fillRect(x+.61,y+.55,62.62,30.73);
   g.fillStyle='#f9dbbb56';g.fillRect(x+1,y+1,61,1.23);g.fillRect(x+1,y+1,1.29,29);
   g.fillStyle='#3b312e54';g.fillRect(x+1,y+30,62,1.13);g.fillRect(x+62,y+1,1.29,29)
  }
  grain(g,w,h,29,r)
 }),{side:T.DoubleSide,shadow:false});
}
export function drawSideRoad(e,l,h,y){
 // Stop concrete at the edge of each asphalt carriageway. Do not paste
 // the farm road over its main-road turning lanes or across the river.
 if(e.index===793||e.index===796)l=Math.max(l,e.a.w*.5+.13);
 if(e.index===795)h=Math.min(h,e.L-e.b.w*.5-.13);
 if(e.a.rightOnly!=null&&e.a.rightOnly!==e.k)l=Math.max(l,e.a.w*.5);
 if(e.b.rightOnly!=null&&e.b.rightOnly!==e.k)h=Math.min(h,e.L-e.b.w*.5);
 if(l>=h)return;
 const local=e.index>=793&&e.index<=799||e.index===991,slab=e.profile.surface==='slab',rep=local?14.8:slab?8.21:6.78,V=local?1:e.w/rep;
 const A=l-.17,B=h+.17,U=(e.chainage+A)/rep,F=(e.chainage+B)/rep;
 const pt=(t,q)=>{const v=e.point(t,e.w*.5*q);return [v.x,y,v.z]};
 quad([pt(A,1),pt(B,1),pt(B,-1),pt(A,-1)],local?'#fffaf1':slab?'#e5e5e3':'#dfdcd4',local?'chConcrete':slab?'laneSlab':'roughTrack',[U,0,F,0,F,V,U,V],[0,1,0])
}
