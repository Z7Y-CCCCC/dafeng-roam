// 幸福东大街：rtcN / rtFace / mallRTN. Left in these views is west.
// Distances are fitted to the existing playable footprint, not a survey.
import {T,box,beam,face,post,quad,plane,material,canvas,nightPaint,grain,seeded,doors,PI,TAU,mats} from './siteKit.js';
import {elevationPaint,shopLetter,glassBay,streetBay,steelLoop} from './retailElevation.js';
import {retailForecourt} from './retailForecourt.js';
const red='#ba3033',ivory='#fff8ee',slate='#30393b',navy='#193549',steel='#b1b7b9',beige='#e0c7aa';
function paint(){
 elevationPaint();if(mats.martLouvre)return;
 const r=seeded(1935);
 nightPaint(material('martLouvre',canvas(512,512,(g,w,h)=>{
  for(let j=0;j<32;j++){
   const y=j*16,v=g.createLinearGradient(0,y,0,y+16);
   v.addColorStop(0,'#241e1b');v.addColorStop(.39,'#473f3a');v.addColorStop(.45,'#a49687');v.addColorStop(.54,'#756659');v.addColorStop(.78,'#38302a');v.addColorStop(1,'#1f1d1e');
   g.fillStyle=v;g.fillRect(0,y,w,16)
  }
  for(let i=0;i<8;i++){g.fillStyle='#201f20a6';g.fillRect(64*i,0,2.5,h)}
  grain(g,w,h,7,r)
 })),.26);
 const skin=material('martVault',canvas(384,128,(g,w,h)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#214459');t.addColorStop(.37,'#5787a6');t.addColorStop(.54,'#7ca5b7');t.addColorStop(1,'#173951');
  g.fillStyle=t;g.fillRect(0,0,w,h);
  for(let i=0;i<40;i++){g.fillStyle=i%4?'#b8d9e21f':'#16374c36';g.fillRect(i*9.6,0,1.22,h)}
  grain(g,w,h,5,r)
 }),{side:T.DoubleSide,transparent:true,opacity:.735,depthWrite:false,shadow:false});
 nightPaint(skin,.41)
}
function vault(k,x,w,z0,z1){
 // The dark steel ribs run out from the shopfront. The two canopies are
 // separate curved roofs; no flat billboard is placed across their entrances.
 const P=(t,u)=>[u,3.84+1.572*Math.sin(t*PI*.84+.065),z0+(z1-z0)*t];
 const segments=11,n=Math.round(w/2.39);
 for(let i=0;i<segments;i++){
  const a=i/segments,b=(i+1)/segments;
  quad([P(a,x-w*.5),P(b,x-w*.5),P(b,x+w*.5),P(a,x+w*.5)],'#fff','martVault',[0,a,0,b,n*.54,b,n*.54,a]);
  for(let j=0;j<=n;j++){
   const X=x+w*(j/n-.5);
   beam(P(a,X),P(b,X),.073,.073,navy,'litWall',5)
  }
 }
 for(const i of [0,.35,.72,1]){
  const [,h,z]=P(i,x);
  box(x,h,z,w+.16,.097,.104,navy,'litWall');
  if(i===1)box(x,h-.064,z,w,.042,.078,'#d6eeef','litDecor')
 }
 for(let s of [-1,1]){
  const u=x+s*(w*.5-.028),z=z1-.132;
  post(u,z,.051,4.631,.108,navy,'litWall',8);k.circle(u,z,.121,4.69);
  post(u,z,.07,.238,.189,slate,'litWall',8);
  for(let t of [.63,.88])box(u,t,z,.229,.076,.23,'#e1aa58','litDecor')
 }
}
function crown(){
 const X=-31.16,Z=-27.012;
 box(X,16.422,Z,11.02,6.753,8.131,ivory,'streetStone',7.51);
 for(let s of [-1,1])box(X+s*5.353,16.42,Z+4.101,.249,6.75,.305,beige,'litWall');
 box(X,19.742,Z,11.432,.212,8.773,'#c9b194','litWall');
 // Tilted outer rim, fine stepped annular cage, radial tie bars.
 for(let i=0;i<11;i++){
  const f=i/10;
  steelLoop(X,19.88+2.785*f,Z,4.987+1.288*f,3.665+1.008*f,-.24*f,.081,'#878e92',40)
 }
 steelLoop(X,23.883,Z,8.521,5.938,-.57,.215,'#a0a7a9');
 steelLoop(X,24.632,Z,8.487,5.923,-.57,.078,steel);
 const P=(a,rx,y,ry,t)=>[X+rx*Math.sin(a),y-t*Math.sin(a),Z+ry*Math.cos(a)];
 for(let j=0;j<28;j++){
  const a=j*TAU/28,U=P(a,6.254,22.784,4.662,.24),V=P(a,8.5,23.95,5.91,.57);
  beam(P(a,4.974,19.75,3.668,0),U,.038,.047,'#727c82','fine',5);
  if(j%2===0)beam(U,V,.071,.059,'#808b93','litWall',5);
  beam(V,P(a,8.48,24.633,5.928,.57),.03,.03,steel,'fine',4)
 }
}
function slats(a,b){
 const X=(a+b)*.5,W=b-a;
 box(X,9.34,-22.324,W,8.412,.584,'#423c36');
 face(X,9.355,-22.004,W,8.361,'#fbf9f6','martLouvre',0,W/9.2,1.46);
 for(let i=0;i<10;i++)box(X,5.318+i*.89,-21.98,W,.049,.123,'#6d6052','fine');
 for(let edge of [a,b])box(edge,9.4,-22.04,.144,8.46,.31,'#322c27','litWall')
}
export function marketElevation(k){
 paint();
 // Thin coloured stone surrounds recess the dark second-storey glass.
 box(0,9.443,-23.047,122.398,9.982,.605,ivory,'streetStone',8.31);
 box(0,13.819,-22.472,122.621,.995,1.015,ivory,'streetStone',8.24);
 box(-1.151,15.347,-24.439,67.432,3.716,4.102,ivory,'streetStone',8.27);
 box(-1.151,17.261,-23.785,68.029,.259,5.191,'#e2ccae','litWall');
 glassBay(-29.8,31.943,14.12,17.096,-22.298,2.19,1.17,'#b8bcc3','#55483e');
 box(-1.151,14.045,-22.044,68.519,.355,.794,'#b9a68d','litWall');
 box(-1.151,17.258,-21.977,68.613,.202,1.619,'#deceb5','litWall');
 for(let [a,b] of [[-60.79,-34.12],[-29.24,-13.35],[10.65,42.03]])slats(a,b);
 for(let [a,b] of [[-33.37,-30.17],[-12.73,10.012],[42.76,60.188]])glassBay(a,b,5.043,13.455,-22.353,1.472,2.912,'#bac9d3','#343735');
 for(let x of [-60.91,-33.714,-29.731,-13.047,10.348,42.41,60.805]){
  box(x,9.293,-22.183,.629,8.633,1.183,ivory,'streetStone',7.4);
  box(x-.292,9.29,-21.578,.038,8.612,.051,'#9c876b','fine')
 }
 box(.04,13.919,-21.92,122.408,.159,.747,'#c6ae8e','litWall');
 box(.04,13.787,-22.003,122.413,.077,.47,'#817061','litWall');
 crown();
 // Same red line of lettering across the dark clerestory, not a giant
 // red/white square suspended over the opening.
 shopLetter('大润发',-5.248,15.764,-21.503,11.38,3.787);
 shopLetter('RT-Mart',7.609,15.418,-21.487,14.242,2.953);
 for(let i=0;i<15;i++)box(-11.06+i*1.84,15.658,-21.876,.052,3.091,.081,'#564b46','fine');
 // The two upper west fasciae are partly obstructed by the tree canopy.
 // Retain the coloured surround and divider, not an inferred shop name.
 box(-21.293,9.641,-21.866,9.11,.556,.18,'#deb5b1','litWall');
 shopLetter('大娘水饺',16.643,11.672,-21.794,6.354,1.47);
 shopLetter('植物医生',16.643,9.398,-21.794,6.061,1.379);
 shopLetter('中国黄金',26.236,9.376,-21.793,6.362,1.389);
 // Shop names only where the sign can be read across more than one view.
 for(let [a,b,c,l,w] of [[-61,-51.1,red],[-39.9,-24.674,'#b43e38','中福华晓药房',8.632],[-24.674,-11.55,'#a72429'],[11.55,41.908,red,'大 娘 水 饺',9.284],[41.908,60.992,'#932a2a','P   停车入口  ↑',10.71]]){
  streetBay(a,b,-22.631,4.998,c,l,w);
  k.wall((a+b)/2,-22.558,b-a,.224,3.942)
 }
 box(-18.186,4.49,-22.013,13.11,.992,.227,'#b72629','litWall');
 for(let i=0;i<42;i++)box(-24.431+i*.306,4.49,-21.891,.078,.968,.04,'#99232b','fine');
 shopLetter('KFC',-20.764,4.493,-21.812,3.843,1.085);shopLetter('肯 德 基',-15.19,4.5,-21.816,4.931,.872);
 box(-38.022,4.5,-22.035,.82,.816,.089,'#256a54','litWall');
 for(let u of [0,1])box(-38.022,4.495,-21.968,u?.639:.182,u?.182:.639,.028,ivory,'litDecor');
 // The narrow yellow jambs and pharmacy window are visible in rtcN.
 // Avoid transcribing partly hidden posters or fabricating medical claims.
 for(const x of [-35.859,-31.596]){
  box(x,2.098,-22.415,1.378,3.321,.201,'#d2963c','litWall');
  box(x,1.536,-22.302,1.268,1.905,.056,'#e6ded2','litWall')
 }
 box(-33.712,1.775,-22.431,2.618,2.076,.212,'#e7e6cf','litWall');
 for(let n=0;n<4;n++)box(-33.695,1.145+n*.428,-22.311,2.582,.118,.062,n===3?'#61967b':'#bd6859','litWall');
 for(const x of [-22.616,-20.094,-17.58,-14.579]){
  box(x,1.67,-22.421,.084,2.89,.2,'#48413a','litWall');
  box(x,1.37,-22.304,.088,.465,.067,'#b4aba0','fine')
 }
 for(const x of [-22.914,-12.971])box(x,1.437,-22.382,1.099,1.983,.09,'#963135','litWall');
 for(let s of [-1,1]){
  box(s*8.478,4.478,-22.021,6.244,1.115,1.531,red,'litWall');
  box(s*8.397,4.992,-21.847,6.442,.09,1.437,'#e3b195','litWall')
 }
 box(-45.5,4.46,-22.087,11.231,1.145,1.421,red,'litWall');
 doors(k,-45.5,-23.042,11.32,4.251,5.57,.133,'#43545a');
 doors(k,0,-23.042,23.292,4.287,7.825,.133,'#465865');
 vault(k,0,10.628,-22.554,-15.27);vault(k,-45.501,11.031,-22.552,-16.037);
 retailForecourt(k);
 k.mark('南面西侧雨篷',-45.5,-10.45,0,.087);
 for(let [x,w] of [[0,7.421],[-45.5,5.13]]){
  plane(x,.151,-23.441,w,2.289,'#823939','walk',1.043);
  for(let s of [-1,1])plane(x,.155,-23.44+s*.999,w-.265,.03,'#cf9261','base');
  box(x,4.325,-22.522,w+.272,.564,.492,'#9d2b2d','litWall');
  shopLetter('入口',x,4.311,-22.25,1.18,.528)
 }
}
