// 黄海路北立面：faces the player approaching from the canal; local +x is
// geographic west. See mlEastS, mlEastSW, mlFaceSE, mlFaceS and mlFaceSW.
// Merchant order is historical. Distances and the playable central passage
// are fits to the existing game layout, not shop survey data.
import {T,box,beam,post,face,plane,quad,material,canvas,mats,grain,seeded,TAU,PI,doors,nightPaint,atlas,labelFace,F} from './siteKit.js';
import {elevationPaint,glassBay,streetBay,shopLetter} from './retailElevation.js';
import {retailForecourt} from './retailForecourt.js';
const champagne='#c7b6a1',milk='#f0ece3',grey='#596469',sky='#bed4e6',dark='#253039';
function ribsPaint(){
 elevationPaint();if(mats.mlFins)return;
 const r=seeded(7615);
 nightPaint(material('mlFins',canvas(512,512,(g,w,h)=>{
  for(let i=0;i<32;i++){
   const x=i*16,v=g.createLinearGradient(x,0,x+16,0);
   v.addColorStop(0,'#675b4f');v.addColorStop(.16,'#8d7c68');v.addColorStop(.32,'#d6c7b1');v.addColorStop(.47,'#e0d2bf');
   v.addColorStop(.56,'#c3af98');v.addColorStop(.75,'#b4a38f');v.addColorStop(.83,'#665a4f');v.addColorStop(1,'#483f3a');
   g.fillStyle=v;g.fillRect(x,0,16,h);
   for(let j=0;j<64;j++){
    g.fillStyle='#574a4169';g.fillRect(x+7,8*j+3,4.72,2.25)
   }
   if(i%8===0){g.fillStyle='#51473d5e';g.fillRect(x,0,2.411,h)}
  }
  for(let j=0;j<5;j++){g.fillStyle='#4a433d76';g.fillRect(0,j*102.4,w,2);g.fillStyle='#dfd5c892';g.fillRect(0,j*102.4+2,w,1)}
  grain(g,w,h,7,r)
 })),.294);
 // Original simplified illustrations for the photographed olive-green
 // triptych, the blue/gold side panel and a pair of unreadable poster wells.
 nightPaint(atlas('mlStreetPanels',[2,2,512,384],[0,1,2,3],(g,w,h,i)=>{
  const v=g.createLinearGradient(0,0,w,h);
  v.addColorStop(0,['#f0f0da','#243768','#bac0b9','#b8b6b7'][i]);
  v.addColorStop(.66,['#80b596','#252e77','#4d6b72','#7e6a64'][i]);
  v.addColorStop(1,['#407660','#d19741','#283c4d','#403535'][i]);
  g.fillStyle=v;g.fillRect(0,0,w,h);
  if(!i){
   g.fillStyle='#faf4ce59';g.beginPath();g.moveTo(0,45);g.quadraticCurveTo(280,411,512,178);g.lineTo(w,h);g.lineTo(0,h);g.fill();
   g.fillStyle='#263e35';g.font='bold 109px KaiTi,'+F;g.fillText('绵柔 · 绿苏',202,162,283);
   g.fillStyle='#435344';for(let j=0;j<10;j++)g.fillRect(76+j*25,246,14,5)
  }else if(i===1){
   g.fillStyle='#d8b662';g.font='bold 48px '+F;g.fillText('中国牛',w/2,95,396);
   g.fillStyle='#d9aa416b';g.fillRect(70,134,372,2)
  }else{
   g.fillStyle='#e7e1d72d';for(let n=0;n<4;n++){g.beginPath();g.ellipse(204+n*37,205,39+n*14,128,.31*(n+1),0,TAU);g.fill()}
   g.fillStyle='#d6cfbc';g.fillRect(59,334,394,3.8);g.fillRect(141,347,231,2)
  }
  if(i<2){
   g.save();g.translate(i?250:414,i?256:185);g.scale(i?2.21:1,i?.655:1);
   const c=g.createLinearGradient(-61,0,61,0);c.addColorStop(0,i?'#ae6b1c':'#355947');c.addColorStop(.41,i?'#f2cb7a':'#d1dfb7');
   c.addColorStop(.68,i?'#dfaa54':'#658e70');c.addColorStop(1,i?'#9c6325':'#224c40');g.fillStyle=c;
   g.beginPath();g.moveTo(-11,-100);g.lineTo(-11,-55);g.bezierCurveTo(-59,-22,-28,93,-16,115);g.lineTo(18,115);g.bezierCurveTo(33,58,56,-33,11,-55);g.lineTo(11,-100);g.closePath();g.fill();
   g.fillStyle='#c3a66e';g.fillRect(-14,-127,28,33);g.beginPath();g.ellipse(0,12,11,22,0,0,TAU);g.fill();g.restore()
  }
  grain(g,w,h,6,r)
 }),.414)
}
function gauze(a,b,low,high,z){
 const X=(a+b)*.5,W=b-a,H=high-low;
 box(X,(low+high)*.5,z-.53,W,H,1.036,milk,'mlFins',5.11);
 for(let i=0;i<2;i++)box(X,i?high:low,z-.116,W+.018,.097,.309,i?'#cabba7':'#796f61','litWall');
 for(let j=a+.096;j<b-.046;j+=1.944)box(j,(low+high)*.5,z+.009,.035,H,.163,'#ccbba5','fine')
}
function panel(id,x,y,z,w,h){
 box(x,y,z,w+.217,h+.221,.221,'#b4ac9d','litWall');
 box(x,y,z+.132,w+.116,h+.133,.062,'#635c50','litWall');
 labelFace('mlStreetPanels',id,x,y,z+.176,w,h)
}
function discLamp(k,x,z){
 const brass='#878d8f',c=['#6280ad','#685987','#ae5d67','#b88a82'];
 post(x,z,.044,6.438,.072,brass,'litWall',8);k.circle(x,z,.097,6.52);
 post(x,z,.044,.242,.155,grey,'litWall',9);
 for(let s of [-1,1])beam([x-2.491*s,4.53,z],[x,6.811,z],.054,.054,'#a6a4a3','litWall',6);
 for(let j=0;j<4;j++){
  const n=4-j;
  for(let i=0;i<n;i++){
   const X=x+(i-(n-1)*.5)*1.273,Z=z+.481*Math.sin(2.37*i+j),h=3.354+.757*j;
   beam([x,h-1.344,z],[X,h,Z],.026,.021,brass,'fine',5);
   beam([X,h-.094,Z],[X,h+.021,Z],.282,.466,c[j],'litWall',12);
   beam([X,h+.021,Z],[X,h+.159,Z],.466,.236,c[j],'litWall',12);
   beam([X,h-.127,Z],[X,h-.092,Z],.261,.319,['#aac6ed','#cdafea','#edb4bc','#ffe0be'][j],'litDecor',12)
  }
 }
}
export function meiluElevation(k){
 ribsPaint();
 // Fins step forward twice, with a band of recessed glazing between the two
 // decks. The east end retains its actual curtain-wall and horizontal shades.
 glassBay(-65.048,64.995,4.164,20.747,-24.451,1.338,2.186,sky,dark);
 for(let j of [8.925,13.951,18.922])for(let i=0;i<3;i++){
  box(-55.314,j+i*.481,-23.865,20.195,.117,1.282,'#908979','litWall');
  box(-55.314,j+i*.481,-23.195,20.236,.063,.082,'#cec3b0','litWall')
 }
 for(let i=0;i<17;i++)box(-64.851+i*1.197,21.815,-24.137,.073,2.407,.093,'#6a7476','fine');
 for(let h of [20.736,21.802,22.997])box(-55.271,h,-24.146,19.41,.103,.103,'#616869','fine');
 shopLetter('中交美庐城',-55.105,19.66,-23.049,12.208,1.844);
 gauze(-45.346,-35.17,4.355,20.857,-23.703);
 glassBay(-35.179,-22.721,10.8,20.864,-22.629,1.214,2.033,'#c0d8eb','#23303a');
 face(-35.191,15.859,-23.487,1.909,10.081,sky,'retailLowE',-PI/2);
 gauze(-35.326,-5.148,4.373,10.624,-22.011);
 gauze(-22.794,-3.154,12.468,20.893,-22.909);
 gauze(-3.428,65.391,4.422,20.783,-23.497);
 for(let i=0;i<3;i++)panel(0,-29.932+9.731*i,7.332,-21.807,9.508,3.678);
 // Black video board, as photographed. The unlit screen is intentional;
 // don't invent a permanent film advert where the source is blank.
 const sx=-12.202;
 box(sx,17.045,-22.512,19.643,9.597,1.614,'#9f9a8d','litWall');
 box(sx,17.057,-21.689,19.126,9.127,.069,'#181f25','litWall');
 for(let j=1;j<12;j++)box(sx-9.563+j*19.126/12,17.061,-21.644,.013,9.087,.024,'#202529','fine');
 for(let i=0;i<4;i++)panel(i===0?1:2+(i%2),8.834+9.599*i,12.297,-23.288,7.411,11.992);
 glassBay(43.717,57.979,4.631,16.989,-23.161,1.359,3.11,'#b9c9cf','#39414a');
 box(52.759,18.01,-23.196,21.189,3.932,.641,milk,'mlFins',4.674);
 shopLetter('中交美庐城',52.811,18.423,-22.779,15.477,2.153);
 // Red/white food fascia and the white handset storefront sit in exactly
 // the observed order as one looks south from the north side of the street.
 for(let [a,b,c,l,w] of [[-65,-55,'#6c675e'],[-55,-44,'#534942'],[-44,-35.62,'#9c4242'],[-35.62,-30.584,'#4e4740'],
  [-30.584,-23.252,'#242629','luckin coffee',5.843],[-23.252,-19.314,'#9d3630','正新鸡排',3.446],
  [-19.314,-11.84,'#d1d1cc','塔斯汀',4.313],[-11.84,-3.574,'#e5e5df'],[3.574,11.001,'#40454a'],
  [11.001,22.569,'#514039'],[22.569,37.358,'#403b3b'],[37.358,49.27,'#d4cec0'],[49.27,56.939,'#5d5149'],[56.939,65.099,'#3e484d']]){
  streetBay(a,b,-24.371,4.359,c,l,w,'#a2a7b3');
  k.wall((a+b)/2,-24.276,b-a,.21,3.285)
 }
 box(-7.707,3.835,-23.769,1.134,.941,.117,'#df5a24','litWall');shopLetter('mi',-7.707,3.804,-23.679,.883,.743);
 for(let u of [-2.124,2.124])box(-7.707+u,1.702,-24.139,.134,3.097,.475,'#d9dbda','litWall');
 // Coffee, snack counter, red doorway and handset window. Retain the
 // poster shapes, counter and edging while leaving small print unreadable.
 box(-26.375,1.631,-24.175,1.332,2.605,.093,'#dfded9','litWall');
 box(-28.911,1.639,-24.177,1.522,2.548,.091,'#2b5276','litWall');
 for(const y of [.902,1.026,1.195])box(-28.911,y,-24.125,1.15,.052,.019,'#b8d3dc','litDecor');
 box(-21.326,.56,-24.104,3.631,.784,.381,'#8c2c29','litWall');
 box(-21.33,.969,-24.055,3.703,.079,.542,'#a2a4a3','litWall');
 k.wall(-21.33,-24.055,3.703,.542,1.01);
 for(let j=0;j<7;j++){
  const x=-22.801+j*.49;
  box(x,.616,-23.901,.437,.307,.023,j%3?'#f6e6ce':'#e6d8c1','litDecor');
  box(x,2.811,-24.185,.425,.367,.029,j%3?'#f4e4d2':'#f1d3b7','litDecor');
  for(let n=0;n<2;n++)box(x,2.76+n*.085,-24.163,.316-n*.096,.025,.014,'#884e3d','fine')
 }
 for(const u of [-18.57,-17.444,-16.314])box(u,1.677,-24.172,.102,2.94,.142,'#97362e','litWall');
 box(-17.442,3.098,-24.171,2.374,.145,.145,'#97362e','litWall');
 for(const u of [-11.048,-4.482])box(u,1.727,-24.137,1.356,3.226,.17,'#e0e0de','litWall');
 // Folded sheltered threshold; no generic monumental gold frame or lantern
 // gates on this street. The existing aisle and shop-floor collision remain.
 doors(k,0,-24.94,22.014,4.558,7.061,.051,'#465155');
 box(0,12.449,-24.914,22.013,15.848,.216,'#b9c9cd','screenGlass');
 box(0,4.434,-23.91,11.976,.227,2.236,'#494d50','litWall');
 box(0,4.273,-22.83,11.959,.067,.137,'#ffeec9','litDecor');
 for(let x of [-3.413,3.413])box(x,2.046,-24.508,.1,4.033,.163,'#a79d88','litWall');
 for(let a of [-1,1])for(let i=0;i<8;i++){
  const x=a*(5.224+i*2.449);
  plane(x,.049,-7.34,.064,5.578,'#d9d9cf','base')
 }
 for(let a of [-1,1])plane(a*13.816,.052,-4.551,17.192,.063,'#d6d4c8','base');
 discLamp(k,-11.756,-10.24);discLamp(k,8.872,-10.24);
 retailForecourt(k)
}
