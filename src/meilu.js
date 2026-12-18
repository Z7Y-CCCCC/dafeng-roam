import {meiluSouth} from './meiluSouth.js';
import {meiluElevation} from './meiluElevation.js';
import {retailInside} from './retailElevation.js';
import {finishDeck} from './retailFinish.js';
import {islandPaint,plinth,book,wrapping,caseTrim,finishTravel} from './retailIslands.js';
import {topArt} from './retailStock.js';
import {attract} from './retailIdentity.js';
import {restaurant} from './anchorShops.js';
import {mallFair} from './fair.js';
// Meilu: a trading-street plan with five light wells, an outdoor Jin Jie,
// food carts at the far end and an upstairs cinema. A game interpretation.
import {T,sim,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,PI,TAU,clamp,seeded,atlas,nightPaint,labelFace,F,sign,placard,railing,stair,planter,doors,timber,chunkGroup} from './siteKit.js';
import {floorTile,retailPaint,stallBay,shopModels,table,diskTop,pot,screenRoom} from './retail.js';
import {quickMeal} from './quickMeals.js';
import {residences} from './residential.js';
import {scooter,parked,bikeRow,sail} from './streetLife.js';
const base=.127,H=4.87,cream='#f3ebdd',champagne='#d1b08e',blue='#476074',red='#af3926',glow='#ffda85',steel='#52606a',ink='#253138',brown='#735136',gold='#d4a054',stone='#b9906f';
const wells=[ [0,-67,20,33],[-35,-46,14,15],[35,-46,14,15],[-35,-87,14,15],[35,-87,14,15] ];
const foods=['盐酥鸡','章鱼小丸子','梅花糕','豆花','炸串','鸡蛋饼','小馄饨','冰粉','烤鱿鱼','桂花藕粉','鲜榨果汁','手作灯笼'];
function illumination(){
 if(mats.mlBrick)return;
 const r=seeded(551123);
 const metal=material('mlMetal',canvas(1024,512,(g,w,h)=>{
  let R=seeded(4791);
  const colors=['#766f66','#7a7269','#857e73','#736b61','#8f897d','#69655f'];
  g.fillStyle='#534e47';g.fillRect(0,0,w,h);
  for(let j=0;j<26;j++)for(let i=-1;i<5;i++){
   let x=256*i+j%2*128,y=j*20;
   g.fillStyle=colors[~~(R()*6)];g.fillRect(x+1.3,y+1.45,254.5,18.2);
   g.fillStyle='#e0d7bb66';g.fillRect(x+2,y+1.1,253,.9)
  }
  grain(g,w,h,10,R)
 }));nightPaint(metal,.17);
 const tile=material('mlBrick',canvas(768,768,(g,w,h)=>{
  g.fillStyle='#815035';g.fillRect(0,0,w,h);
  for(let y=0;y<24;y++)for(let j=-1;j<8;j++){
   let x=j*96+y%2*48;
   g.fillStyle=['#b67654','#a56746','#995a3e','#ce9068','#b1765c'][~~(r()*5)];
   g.fillRect(x+1.6,y*32+1.5,94.7,30.6);g.fillStyle='#f0cf9f5c';g.fillRect(x+1,y*32+1,95,1.3)
  }grain(g,w,h,15,r)
 }));nightPaint(tile,.18);
 placard('foodSigns',foods,['#aa3324','#266253','#ab562d','#a8723d','#783338','#183f50'],'#fff3bc',3,401,104);
 placard('mlAreas',['中央大厅','花园休息区','亲子游乐区','图书展陈','画廊展陈','金 街','南门小吃区','中影·环球影城'],['#9c5f37','#48685d','#377b8f','#804f3e','#496276'],'#fff3d8',4,426,90);
}
function redLantern(x,y,z,u=1,alt=0){
 const C=alt?'#eaa346':'#d44828',r=.315*u;
 const point=v=>[x,y+v*u,z];
 beam(point(-.347),point(-.195),r*.725,r*1.052,C,'litDecor',10);
 beam(point(-.195),point(.17),r*1.052,r*1.052,C,'litDecor',10);
 beam(point(.17),point(.327),r*1.052,r*.73,C,'litDecor',10);
 for(let t of [-.353,.327])post(x,z,y+t*u,.061*u,r*.763,'#edbf64','litDecor',10);
 post(x,z,y-.568*u,.24*u,r*.169,'#d69337','litDecor',5);
 for(let t of [-1,1])face(x,y,z,.769*u,1.08*u,'#eb9f54','shine0',t<0?PI/2:0)
}
function cart(k,x,z,n,H=.065){
 const C=['#b4452e','#39715e','#ae602d','#b36541','#913d43','#2a5a6b'][n%6];
 box(x,H+.53,z,3.28,1.017,1.384,C,'litWall');
 box(x,H+1.04,z,3.421,.092,1.56,'#bfaf93','litWall');
 for(let t of [-1,1]){
  box(x+1.512*t,H+1.794,z,.081,1.538,.11,steel);
  labelFace('foodSigns',n%foods.length,x,H+2.388,z+.681*t,3.608,.731,t>0?0:PI);
  box(x,H+2.393,z+.63*t,3.637,.756,.084,C,'litWall');
  for(let u of [-1,1])post(x+u*1.368,z+t*.513,H,.188,.123,'#3b3930','fine',7)
 }
 box(x,H+2.822,z,3.931,.195,2.127,C,'litWall');
 for(let j=-4;j<=4;j++)box(x+j*.413,H+2.858,z,.195,.198,2.161,cream,'litWall');
 box(x,H+2.043,z,2.849,.071,.149,'#fff2b7','litDecor');
 const r=seeded(n*357+21);
 if(n%3===0){
  for(let j=-3;j<=3;j++){
   let u=x+j*.36;
   post(u,z,H+1.08,.244,.13,'#f4dfa3','litWall',7);oval(u,H+1.327,z,.124,.128,j%2?'#693f2c':'#97693c','fine',9);
   post(u,z,H+1.309,.128,.014,'#e26e39','fine',4)
  }
 }else if(n%3===1){
  for(let j of [-.936,-.192,.625])diskTop(x+j,H+1.062,z,.342,.316,'#969792','litWall',11);
  for(let j of [-.936,.625])diskTop(x+j,H+1.372,z,.343,.053,'#b6b6ac','litWall',11)
 }else{
  box(x,H+1.166,z,2.096,.134,1.096,'#333432','litWall');
  for(let j=-5;j<=5;j++){
   const X=x+j*.169;beam([X,H+1.262,z-.704],[X,H+1.279,z+.457],.021,.015,'#c49c61','fine',5);
   for(let a=-1;a<=1;a++)box(X,H+1.294,z+a*.19,.124,.108,.167,r()>.47?'#bc602e':'#7b4d2d','litWall')
  }
 }
 redLantern(x+1.532,H+1.762,z+.61,.726,n%2);plane(x,H+.011,z,6.648,5.447,'#fff','lightCone');
 k.wall(x,z,3.363,1.455,H+1.402);k.name(foods[n%foods.length]+' · 南门小吃',x,z,4.81,5.691,H)
}
function street(k,models,fittings){
 const r=seeded(491);plane(0,.008,-83,235.8,181.4,'#dbd8cc','plaza',6.8);
 for(let n=-12;n<=12;n++)plane(n*8.193,.025,-10.597,.14,35.833,'#aca399','base');
 for(let s of [-1,1]){
  // two outside streets flanking the enclosed galleria
  const X=s*80;
  plane(X,.033,-75,27.423,100.316,'#dbd2c0','walk',6.19);
  for(let a of [-1,1]){
   plane(X+a*10.582,.046,-77,.142,102.859,'#958779','base');
   for(let f=-38;f>=-116;f-=14)plane(X+a*8.494,.054,f,4.71,.342,'#9f917e','base')
  }
  const nx=s*104.93;
  for(let j=0;j<10;j++){
   const z=-31.7-j*12.955;
   const C=j%3===1?'#cca87b':j%2?'#d7c7b2':'#d7b995';
   let h=10.36+(j%3)*.921;
   if(j===1&&s>0)quickMeal(k,nx-s*2.711,z,.061,12.694,11.166,-s*PI*.5,2);
   else stallBay(k,nx-s*2.711,z,12.694,11.166,.061,-s*PI*.5,32+(j+(s===1?7:0))%24,models,true,fittings);
   k.solid(s*111.08,2.484,z,6.486,4.927,12.894,C);
   box(nx,7.322,z,19.191,6.432,12.936,C,'wall',4.16);
   box(nx,10.714,z,20.01,.493,13.115,cream);
   box(nx,4.263,z,20.763,.265,13.19,'#b28a64','litWall');
   box(nx-s*10.32,4.211,z,.191,.096,12.912,glow,'litDecor');
   for(let a of [-1,1]){
    face(nx-s*9.644,7.266,z+a*3.174,5.886,3.991,'#e2e7de','screenGlass',-s*PI/2,1,1);
    box(nx-s*9.673,7.184,z+a*6.102,.676,5.797,.465,cream)
   }
   if(j===2||j===7){
    box(nx,13.114,z,16.741,4.88,12.643,'#cfb89c','wall',4.18);
    box(nx,15.736,z,17.04,.341,12.84,cream);
    for(let a of [-1,1])face(nx-s*8.406,12.987,z+a*2.992,5.472,3.074,'#d6e1ea','screenGlass',-s*PI/2)
   }
  }
  // Return the glazed shopfront around both end walls of the street.
  for(let [v,j] of [[-25.076,1],[-154.989,-1]]){
   let a=j===1?0:PI;
   for(let d of [-1,1]){
    let u=nx+d*4.63;
    labelFace('shoprow',(17+(d+s+j)*3+32)%32,u,2.031,v+j*.291,9.151,3.916,a);
    face(u,7.263,v+j*.195,8.553,4.222,'#d4e6e1','screenGlass',a,2,1)
   }
   for(let h of [4.216,10.486]){
    box(nx,h,v,20.447,.269,1.645,'#8e653f','litWall');
    box(nx,h-.109,v+j*.841,20.472,.105,.067,'#ffe5a5','litDecor')
   }
   box(nx,6.884,v+j*.468,3.179,5.607,.161,'#5f4431','litWall');
   labelFace('mallCards',j===1?9:6,nx,6.883,v+j*.567,2.966,5.399,a)
  }
  // A free central aisle; tables, carts and parked electric bicycles offset from it.
  for(let j=0;j<9;j++){
   const z=-29.126-j*11.249;
   if(j===3||j===7)continue;
   if(j%3===2){bikeRow(k,X+s*9.393,z,5,-s*PI/2,.962);continue}
   const t=X+s*9.916;
   table(t,.069,z,1,PI/2);k.wall(t,z,1.31,2.785,1.251);
   post(t,z,.082,2.883,.049,brown,'solid',6);
   let color=j%2?'#b14528':'#487361';
   for(let m=0;m<10;m++){
    let A=m*PI/5,B=(m+1)*PI/5;
    quad([[t,3.293,z],[t+Math.sin(A)*1.89,2.371,z+Math.cos(A)*1.89],[t+Math.sin(B)*1.89,2.371,z+Math.cos(B)*1.89]],m%2?cream:color,'shadeCloth')
   }
   planter(k,X-s*8.091,z,2.712,4.701,.058);k.tree(X-s*8.091,z,6.31+r()*1.635,3.012);
   k.lampPost(X-s*7.938,z-3.461,5.21,s*PI/2)
  }
  for(let n=0;n<7;n++){
   let z=-33-n*14.72;
   for(let j=0;j<9;j++){
    const at=j=>[X+(j/9-.5)*32,6.481-1.231*Math.sin(j*PI/9),z];
    beam(at(j),at(j+1),.028,.028,'#554339','fine',4);
    const [u,h,v]=at(j+.5);
    if(n%2===0)redLantern(u,h-.559,v,1.02,j%4===2);
    else diskTop(u,h-.231,v,.092,.18,glow,'litDecor',7)
   }
   plane(X,.069,z,19.996,14.23,'#ffe8ba','lightCone')
  }
  // Pedestrian gateways and projecting signs take their cues from Jin Jie.
  for(let j of [-1,1]){
   k.solid(X+j*12.635,4.264,-22.138,1.885,8.422,1.851,'#c9a276','mlBrick',4.7);
   box(X+j*12.63,3.812,-21.137,.149,7.6,.136,'#ffe2a5','litDecor')
  }
  box(X,8.122,-22.116,29.31,1.943,2.214,'#75543d','litWall');
  box(X,9.206,-22.109,30.193,.437,2.76,'#c4a373','litWall');box(X,7.132,-21.011,29.331,.148,.166,'#ffe3a4','litDecor');
  sign('中 交 金 街',X,8.27,-20.928,11.231,1.636,0,{gold:true});
  for(let n of [-2,-1,1,2])redLantern(X+n*4.949,6.128,-21.349,1.586);
  for(let n=0;n<4;n++){
   const x=s*(16.643+n*14.594);
   planter(k,x,-10.168,5.613,3.43,.036);
   k.tree(x,-10.168,6.948+n%3,2.98+.4*r());k.lampPost(x+s*4.119,-10.267,5.2);
   k.seat(x,-7.855);if(n===1||n===3)bikeRow(k,x,-15.676,5,-.036,.974)
  }
  k.name('中交金街',X,-75.31,29.974,110);
  k.mark('中交金街',X-3,-27.271,.083,.135)
 }
 for(let j=0;j<9;j++){
  const x=(j-4)*13.542;
  if(j===4)continue;
  for(let s of [-1,1]){
   let z=-142.75+s*10.217;
   cart(k,x,z,(j+(s===1?0:6))%12);
   if(s===-1){table(x+4.313,.074,z,0);k.wall(x+4.313,z,2.396,1.041,1.2)}
   else if(j%2===0)bikeRow(k,x+4.937,z-1.121,3,.22,.963)
  }
 }
 for(let j=-6;j<=6;j++){
  let x=j*11.49;
  if(j%2===0&&j!==0){
   post(x,-143,.023,6.8,.082,'#795136','solid',7);k.circle(x,-143,.101)
  }
  if(j<6)for(let m=0;m<7;m++){
   const at=m=>[x+11.49*m/7,6.6-1.3*Math.sin(PI*((j+6)%2+m/7)/2),-143];
   beam(at(m),at(m+1),.018,.018,'#49372b','fine',4);
   const p=at(m+.5);diskTop(p[0],p[1]-.16,p[2],.116,.151,glow,'litDecor',6)
  }
 }
 for(let s of [-1,1])for(let j=0;j<12;j++){
  const x=s*(10+j*7.164),z=-164;
  if(j%3===0){k.tree(x,z,8.202,3.254);k.lampPost(x+s*2.186,z,6);continue}
  parked(x,z,.253*s,j+(s+1)*2,x>0&&x<20?(u=>u<16.63?.028:.008):.008,false);k.wall(x,z,2.277,4.327,1.58)
 }
 k.name('南门 · 小吃区示意',0,-142,193,36);
 k.mark('南门小吃',-32,-137.12,1.833,.015)
}
function outer(k){
 const f=-24.94,b=-119.48,h=20.64;residences();meiluElevation(k);
 // Tall stone bays framing the front and rear portals.
 for(let s of [-1,1]){
  for(let [z,dir]of [[f,1],[b,-1]]){
   const X=s*38;
   k.solid(X,h*.5,z,54.162,h,.561,'#f3e4cf','wall',7.33);
   if(dir>0)continue; // north has its own observed screen, shop line and glazing
   for(let j=0;j<5;j++){
    let u=s*(16.54+j*10.804),a=dir<0?PI:0;
    const y=12.067;
    box(u,10.424,z+.55*dir,10.814,20.469,.713,'#fff6e2','mlMetal',8.683);
    if(j===0||j===2||j===1&&s===1){
     box(u,12.125,z+dir*1.038,8.08,12.243,.34,'#ad9772','litWall');
     labelFace('cinemaPics',(j+(s+dir+4))%6,u,12.129,z+dir*1.236,7.84,11.946,a);
    }else{
     face(u,11.366,z+dir*1.021,j>=3?10.777:8.644,j>=3?13.952:12.934,'#b8d6db','screenGlass',a,1,2);
     for(let n=-2;n<=2;n++)box(u+n*2.147,11.364,z+dir*1.075,.063,13.919,.12,'#36474b');
     for(let Y of [4.477,8.982,13.605,18.3]){
      box(u,Y,z+dir*1.142,10.754,.262,.316,'#574e43','litWall');
      box(u,Y-.15,z+dir*1.306,10.761,.067,.091,'#ffedb9','litDecor')
     }
    }
    labelFace('shoprow',(j*11+Math.abs(11*s+dir))%32,u,2.168,z+dir*.941,10.298,4.017,a);
    for(let v of [-1,1]){
     if(j===2&&v===1||j===4&&v===1){
      box(u+v*5.278,10.363,z+dir*1.083,.276,20.578,.55,'#9d8a77','litWall');
      box(u+v*5.311,10.946,z+dir*1.388,.087,18.901,.071,glow,'litDecor')
     }
     for(let l=0;l<6;l++){
      let y=5.348+l*2.844;
      box(u+v*4.639,y,z+dir*.947,1.48,.052,.074,((l+j)%4===1)?'#f6dbaa':'#b5a68d',l%3===0?'litDecor':'litWall')
     }
    }
   }
  }
  for(let [z,dir]of [[b,-1]]){
   for(let y of [4.377,19.967,20.491]){
    box(s*38.72,y,z+dir*1.085,53.778,.293,1.101,'#534e48','litWall');
    box(s*38.72,y+.018,z+dir*1.683,53.778,.086,.128,y>6?'#fff2cb':glow,'litDecor')
   }
  }
  // Glazed outside doors at midblock connect all three promenades.
  for(let t of [-1,1]){
   let z=-72.13+t*25.828;
   k.solid(s*64.981,9.956,z,.425,19.997,42.94,'#ded1bb','wall',6.076);
   for(let j=-1;j<=1;j++){
    face(s*65.331,12.35,z+j*13.971,13.41,13.784,'#f3eddf','screenGlass',s*PI/2,2,3);
    labelFace('shoprow',(24+t*3+j*2+s)%32,s*65.331,2.265,z+j*13.971,13.723,4.419,s*PI/2)
   }
  }
  box(s*64.95,12.725,-72.128,.61,15.833,9.489,'#cab595','litWall');
  for(let y of [4.746,10.151,15.44,20.464]){
   box(s*65.24,y,-72.12,2.248,.447,96.402,'#8b6746','litWall');box(s*66.406,y-.088,-72.132,.094,.127,96.344,glow,'litDecor')
  }
  for(let t of [-1,1]){
   k.solid(s*65.275,2.402,-72.17+t*3.64,1.024,4.729,1.604,'#be9d74','litWall')
  }
  labelFace('mlAreas',5,s*65.37,6.493,-72.117,6.52,1.379,s*PI/2);
  box(s*64.972,4.452,-72.156,7.775,.418,9.131,'#89633d','litWall')
 }
 for(let [z,d] of [[b,-1]]){
  doors(k,0,z,22.014,4.558,7.061,.051,'#6c553b');
  box(0,12.431,z,22.501,15.734,.238,'#d0dfe0','screenGlass');
  for(let u=-6;u<=6;u++)box(u*1.73,11.68,z+.298*d,.119,14.634,.457,'#aa845c','litWall');
  for(let j=0;j<4;j++)box(0,6.943+j*3.107,z+.325*d,22.479,.112,.391,'#c39b70','litWall');
  box(0,19.745,z+1.21*d,26.173,5.494,2.418,'#e9d9c7','mlMetal',7.981);
  for(let y of [16.991,22.513]){
   box(0,y,z+d*1.755,27.069,.461,2.555,champagne,'litWall');
   box(0,y-.138,z+d*3.078,27.069,.185,.085,glow,'litDecor')
  }
  sign('中交美庐城',0,20.088,z+d*2.529,17.86,2.732,d===1?0:PI,{gold:true});
  sign('M E I L U    C I T Y',0,17.997,z+d*2.557,9.812,.569,d===1?0:PI,{fg:'#ffe9c1',font:'Arial'});
  box(0,4.671,z+d*3.873,25.852,.416,8.79,ink,'litWall');
  box(0,4.492,z+d*7.815,25.919,.084,.59,glow,'litDecor');
  for(let s of [-1,1]){
   const X=s*10.477;
   post(X,z+d*7.728,.09,4.538,.196,stone,'solid',9);k.circle(X,z+7.728*d,.2);
   box(s*11.92,11.526,z+d*1.033,1.884,22.84,2.276,'#dcc39a','litWall');
   for(let j=0;j<5;j++)redLantern(s*(1.378+j*2.121),3.892,z+d*7.75,1.181,j%3===0)
  }
 }
 k.mark('美庐城 · 外广场',-21.322,4.927,.59,.19)
}


function footplate(k,level,y,roof=false){
 // A sweep along the X axis leaves real holes for every atrium; no overlapping
 // decals and no hidden floor under a stair.
 const xs=[-64.92,-42,-28,-10,10,28,42,64.92];
 const slab=(x,z,w,d)=>{
  if(!roof)floorTile(k,x,z,w+.002,d+.002,y,level%2?'#fef2e7':'#fffdf6');
  else box(x,y-.116,z,w+.037,.365,d+.04,cream,'litWall')
 };
 if(!level){slab(0,-72.18,129.881,94.633);return}
 for(let i=0;i<xs.length-1;i++){
  const x=(xs[i]+xs[i+1])/2,W=xs[i+1]-xs[i];
  let z=-119.487;
  for(let hole of wells.filter(q=>Math.abs(q[0]-x)<q[2]*.5).sort((a,b)=>a[1]-b[1])){
   const min=hole[1]-hole[3]/2;
   slab(x,(z+min)/2,W,min-z);z=min+hole[3]
  }
  slab(x,(z-24.88)/2,W,-24.88-z)
 }
}
function courtRoof(index,x,z,W,D){
 const top=base+H*4,w=W/2,d=D/2;
 for(let s of [-1,1]){
  box(x+s*w,top+.167,z,.366,.855,D+.357,'#dccab6');
  box(x,top+.167,z+s*d,W+.341,.849,.38,'#dccab6')
 }
 const peak=index?1.75:2.81;
 for(let j=-3;j<=3;j++){
  const t=j/4;
  box(x+w*t,top+peak-(peak-.49)*Math.abs(t)-.045,z,.067,.097,D,'#665c54','litWall')
 }
 for(let s of [-1,1])for(let j=0;j<7;j++){
  let v=z-d+D*j/6;
  beam([x+s*w,top+.491,v],[x,top+peak,v],.134,.093,'#eddfce','solid',8);
  if(j<6)quad([[x+s*w,top+.49,v],[x,top+peak,v],[x,top+peak,v+D/6],[x+s*w,top+.49,v+D/6]],'#bae0dd','clearPane')
 }
}
function lightCourt(k,index,x,z,W,D){
 const top=base+H*4,w=W/2,d=D/2;
 const C=[gold,'#708963','#518294','#b77a51','#6e6781'][index];
 for(let f=0;f<4;f++){
  let y=base+H*f;
  for(let s of [-1,1]){
   const U=x+s*w,Z=z+s*d;
   for(let t of [-1,1]){
    let px=x+s*(w+.497),pz=z+t*(d+.52);
    post(px,pz,y,H,.287,'#dac4b1','litWall',12);k.circle(px,pz,.287,y+H,y);
    post(px,pz,y+H-.765,.384,.362,C,'litWall',12);
    post(px,pz,y+H-.381,.119,.385,glow,'coveLamp',12)
   }
   if(f){
    railing(k,U,z-d,U,z+d,y,true,1.17,'#9f7143');
    if(index)railing(k,x-w,Z,x+w,Z,y,true,1.143,'#926840');
    else{
     for(let a of [-1,1]){
      if(s===1&&f===3)railing(k,x+a*w,Z,x,Z,y);
      else{railing(k,x+a*w,Z,x+a*7.704,Z,y);railing(k,x+a*4.756,Z,x,Z,y)}
     }
    }
    for(let h of [-.771,-.368,-.161]){
     const c=h===-.368?glow:h===-.161?champagne:C,m=h===-.368?'coveLamp':'litWall';
     box(U,y+h,z,h===-.368?.409:.378,h===-.368?.095:.361,D+.246,c,m);
     box(x,y+h,Z,W+.289,h===-.368?.095:.361,h===-.368?.41:.381,c,m)
    }
    labelFace('mlAreas',index,x,y-.444,Z-s*.229,5.023,.765,s<0?0:PI)
   }
   if(!index&&f<3){
    stair(k,s*6.23,z+d+.27,z-d-.31,y,y+H,2.672,'#788a91','#31383d',true);
    finishTravel(s*6.23,z+d+.27,z-d-.31,y,y+H,2.672,false)
   }
  }
 }
 if(index){
  // Suspended circular luminaires over the themed retail islands.
  for(let m=0;m<3;m++){
   let R=2.35+m*.916,Y=top-2.243-2.926*m;
   ring(x,Y,z,R,R,R-.195,R-.195,C,'two',0,TAU,32);
   const A=n=>[x+Math.cos(n*TAU/28)*R,Y+.18*Math.sin(.5*m)*Math.sin(n*TAU/14),z+Math.sin(n*TAU/28)*R];
   for(let n=0;n<28;n++)beam(A(n),A(n+1),.086,.086,glow,'coveLamp',6);
   for(let n of [0,7,14,21]){let [u,y,v]=A(n);post(u,v,y,top-y,.014,'#bf9556','fine',4)}
  }
  ring(x,base+.018,z,6.2,6.2,5.94,5.94,C,'base');
  if(index===1){
   for(let j=0;j<9;j++){let a=j*TAU/9;pot(x+Math.sin(a)*3,base,z+Math.cos(a)*3,1.9+(j%3)*.462,'#bf9057')}
   diskTop(x,base,z,2.36,.584,'#b69677');k.circle(x,z,3.44,.78);
   for(let j=-1;j<=1;j++)pot(x+j,base+.601,z,3.591-Math.abs(j)*.67,'#e1bd97')
  }else if(index===2){
   diskTop(x,base,z,3.8,.28,'#b87954');k.circle(x,z,3.812,.667);
   post(x,z,.386,3.214,.138,'#dbb566','litDecor',9);
   for(let j=0;j<12;j++){
    const a=j*TAU/12,b=(j+1)*TAU/12,F=t=>[x+Math.cos(t)*3.966,3.317,z+Math.sin(t)*3.966];
    quad([[x,4.63,z],F(a),F(b)],j%2?'#d77557':'#f8e8bd','shadeCloth');
    beam(F(a),F(b),.089,.089,'#ffe5ab','litDecor',6);
    if(j%2===1)continue;let X=x+Math.cos(a)*2.866,Z=z+Math.sin(a)*2.866;
    post(X,Z,.412,3.243,.037,'#cba868','litDecor',7);
    beam([X-.501,1.075,Z],[X+.441,1.146,Z],.245,.193,j%4?cream:gold,'litWall',9);
    beam([X+.33,1.169,Z],[X+.528,1.692,Z],.185,.147,cream,'litWall',8);
    beam([X+.433,1.742,Z],[X+.771,1.621,Z],.171,.096,cream,'litWall',8);
    for(let u of [-1,1])beam([X+u*.34,1.06,Z],[X+u*.536,.605,Z],.067,.052,'#ead4ac','litWall',6)
   }
  }else if(index===3){
   for(let j of [-1,0,1]){
    k.solid(x+j*3.82,.577,z,1.828,.972,5.688,'#986b47','litWall');
    box(x+j*3.82,1.059,z,2.08,.098,5.74,cream);
    plinth(x+j*3.82,base,z,1.828,5.688,.873);
    for(let i=0;i<22;i++){
     const u=x+j*3.82+.47*(i%2?1:-1),v=z+(~~(i/2)-5)*.478;
     box(u,1.225,v,.624,.18,.369,'#f6eacd','litWall');
     box(u,1.324,v,.642,.034,.366,['#468485','#b05c45','#d7b56f','#557390'][i%4],'litWall');
     book(u,v,(i*5+(j+1)*4)%12,i%2?1:-1)
    }
   }
  }else for(let j=0;j<5;j++){
   const v=z+(j-2)*2.224;
   k.solid(x,1.941,v,1.768,3.505,.145,'#453627');
   for(let a of [-1,1])labelFace('cinemaPics',j,x,1.957,v+a*.086,1.684,3.207,a===1?0:PI)
  }
  k.mark(['','美庐 · 花园','美庐 · 旋转木马','美庐 · 书市','美庐 · 画廊'][index],x-4.993,z+6.65,.641,.118,base)
 }else{
  // A long suspended cascade of local ginkgo-leaf shapes, not a stock light map.
  let r=seeded(3561);
  for(let j=0;j<117;j++){
   const a=j*2.399,u=x+Math.sin(a)*(1.123+r()*2.287),v=z+Math.cos(a)*9.213;
   const Y=top-2.43-9.413*r()+1.326*Math.sin(j*.63),R=.197+r()*.314;
   post(u,v,Y,top-Y+.891,.006,'#987451','fine',4);
   for(let m=0;m<6;m++){
    const A=k=>[u+R*Math.sin(-1.02+k*.34),Y+R*Math.cos(-1.02+k*.34),v+.16*Math.sin(k*.53)];
    quad([[u,Y,v],A(m),A(m+1)],j%3?'#f6bd65':'#ed996e','shadeCloth')
   }
   diskTop(u,Y-.039,v,.061,.104,glow,'coveLamp',5)
  }
  ring(x,base+.019,z,4.154,8.297,3.995,8.012,'#b68047','base');
  for(let j=0;j<5;j++)plane(x,base+.024,z+(j-2)*2.131,3.3,.063,'#cdab71','base');
  k.mark('美庐 · 中庭',.174,-43.258,0,.246,base)
 }
}
function inside(k,models){
 for(let f=0;f<4;f++){
  const y=base+H*f;
  if(f)for(let z of [-24.91,-119.345])k.wall(0,z,22.231,.352,y+H,y-.008);
  if(f)for(let s of [-1,1])k.wall(s*64.923,-72,1.294,9.809,y+H,y-.008);
  for(let s of [-1,1]){
   for(let j=0;j<7;j++){
    let z=-38.913-j*11.033;if(j===3)continue;
    if(!f&&!j&&s<0){quickMeal(k,s*59.235,z,y,10.877,10.667,-s*PI/2);continue}
    const id=(j*5+f*6+(s>0?6:0))%24+32;
    stallBay(k,s*59.235,z,10.877,10.667,y,-s*PI/2,id,models)
   }
   for(let j=0;j<4;j++){
    let x=s*(17.301+j*11.249);
    for(let side of [-1,1]){
     let id=32+((side+1)*3+j*5+f*6+(s>0?1:5))%24;
     if(f===2&&side===-1&&s>0&&j>0)continue;
     stallBay(k,x,side===1?-30.072:-114.211,11.078,9.839,y,side===1?PI:0,id,models)
    }
   }
   for(let j=0;j<3;j++){
    const z=-40.41-j*27.966-(j===0?2.24:0),X=s*19.65;
    k.solid(X,y+.478,z,5.647,.914,9.363,j===1?'#a57e5b':'#c8b796','litWall');
    box(X,y+.964,z,5.967,.131,9.493,cream,'litWall');
    plinth(X,y,z,5.647,9.363,.91,(j+f)%3===0);
    if((j+f)%3===0){
     box(X,y+1.26,z,5.58,.458,9.124,'#cee0e5','frontPane');caseTrim(X,y+1.032,z,5.58,9.124,.458)
    }
    for(let i=0;i<14;i++){
     const u=X+(i%2?1:-1)*1.752,v=z+(~~(i/2)-3)*1.251;
     if((j+f)%3===0){
      diskTop(u,y+1.039,v,.355,.211,i%3?'#b07a42':'#ab5430','litWall',9);
      topArt('islandArt',i%6+12,u,y+1.255,v,.434,.454,i%2?PI*.5:-PI*.5)
     }
     else{
      box(u,y+1.314,v,.911,.555,.898,['#c55d4d','#edbd7a','#4b8a87','#7b99b4'][i%4],'litWall');
      box(u,y+1.601,v,.967,.089,.91,cream,'litWall');
      wrapping(u,y+1.348,v,.911,.6,.898,i+j+f+s+2)
     }
    }
    // A suspended twin rail is wholly above the case, not in the aisle.
    for(let r of [-1,1]){
     for(let v of [-3.91,3.91])box(X+r*1.58,y+4.091,z+v,.019,1.258,.019,'#806c56','litWall');
     box(X+r*1.58,y+3.482,z,.112,.118,8.995,'#8b7455','litWall');
     box(X+r*1.58,y+3.414,z,.089,.029,8.95,'#ffedc9','coveLamp')
    }
   }
   for(let i=0;i<3;i++){
    const X=s*(28.756+i*6.713);
    table(X,y,-64,0);table(X,y,-69.23,1,PI/2);
    k.wall(X,-64,2.516,1.15,y+1.022,y);k.wall(X,-69.23,1.32,2.521,y+1.022,y)
   }
   for(let z of [-42.413,-63.441,-88.901,-104.41]){
    pot(s*48.08,y,z,2.196,'#8f6650');k.seat(s*48.1,z+1.968,-s*PI*.5,y+.012)
   }
   for(let t=0;t<11;t++){
    const v=-31.779-t*8.174;
    for(let x of [13.653,24.868,46.271,51.776]){
     box(x*s,y+H-.434,v,.177,.107,5.85,'#ffeaca','coveLamp');
     box((x+.422)*s,y+H-.433,v,.071,.094,5.845,'#fff2dd','coveLamp')
    }
    if(t%2===0)for(let x of [24.529,46.243]){
     // Inside the joined restaurant bay, keep the post in the slatted
     // divider rather than in the approach to the left-hand booth.
     const u=f===2&&s>0&&t===10&&x===46.243?47.086:x*s;
     post(u,v,y,H,.269,champagne,'litWall',9);k.circle(u,v,.284,y+H,y)
    }
   }
   for(let z of [-38.81,-45,-89.628,-98.051]){
    box(s*5.24,y+H-.409,z,9.494,.127,.223,'#fff0cf','coveLamp')
   }
  }
  if(f===2)restaurant(k,y);
  if(f===3){
   screenRoom(k,0,-108.971,y)
  }else{
   for(let s of [-1,1]){
    pot(s*5.23,y,-111.812,2.3);
    labelFace('cinemaPics',f+(s+1),s*7.911,y+2.264,-118.587,3.411,4.217)
   }
  }
  for(let z of [-45.686,-88.911]){
   box(0,y+3.923,z,7.176,1.026,.267,'#543a32','litWall');
   labelFace('mlAreas',f===3?7:f===2?4:f===1?3:0,0,y+3.929,z+.157,5.712,.976);
   labelFace('floorsRetail',f,-3.022,y+3.93,z+.182,.884,.744)
  }
  k.name(['美庐城 · 一层','美庐城 · 二层','美庐城 · 三层','美庐城 · 四层影城'][f],0,-72.227,130,95.176,y);
  k.mark('美庐城 · '+(f+1)+' 层',13.362,-43.838,-.417,.087,y)
 }
 wells.forEach(([x,z,w,d],id)=>lightCourt(k,id,x,z,w,d))
}
// Only fittings are deferred. Glass, full back walls and roof lines stay in
// the public street batch. One bounds-based group per promenade, never one
// draw list per tenant. All blocks and names are registered before finishDeck.
function fitPromenades(k,bays){
 const sections=new Map();
 for(const q of bays){
  const edge=q.z<-165?(q.z<-250?'south':'middle'):(q.x<0?'left':'right');
  if(!sections.has(edge))sections.set(edge,[]);
  sections.get(edge).push(q)
 }
 for(const [edge,list] of sections){
  const x0=Math.min(...list.map(q=>q.x-q.w/2)),x1=Math.max(...list.map(q=>q.x+q.w/2));
  const z0=Math.min(...list.map(q=>q.z-q.d/2)),z1=Math.max(...list.map(q=>q.z+q.d/2));
  const range=Math.max(x1-x0,z1-z0)*.5+87;
  const g=retailInside(k,(x0+x1)*.5,(z0+z1)*.5,2,range,32,()=>{for(const q of list)q.fittings()});
  g.name='ml:promenade:'+edge
 }
}
export function buildMeilu(k){
 retailPaint();illumination();islandPaint();attract(mats.mlAreas,.353);
 const models=shopModels(),fittings=[];
 mallFair(k,false);street(k,models,fittings);outer(k);
 for(let f=0;f<=4;f++)footplate(k,f,base+H*f,f===4);
 wells.forEach(([x,z,w,d],id)=>courtRoof(id,x,z,w,d));
 retailInside(k,0,-72,9.6,154,37,()=>inside(k,models));
 meiluSouth(k,models,fittings);fitPromenades(k,fittings);finishDeck(k)
}

