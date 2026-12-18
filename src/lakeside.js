// Yinxing Lake. Local X points west and local -Z south; the game and its
// map share the same simplified, irregular shoreline from OpenStreetMap.
import {T,sim,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,ao,PI,TAU,clamp,seeded,inPoly,atlas,nightPaint,labelFace,F,sign,placard,railing,hip,planter,timber,chunkGroup} from './siteKit.js';
import {poly} from './gfx.js';
import {marshPaint,sedge} from './blueHours.js';
import {lakeCraft,bookLamp,shadeMast,activityMark,softBank} from './parkCraft.js';
import {lakeEvening} from './silverLights.js';
import {fuminShore,fuminSetback} from './fuminShore.js';
import {D} from './town.js';
import {pointOn,nearPath,smoothPath,riverbank,trail,bridge,ginkgoMaterials,gingko,willow,trailLamp} from './outdoors.js';
import {bikeRow,sail} from './streetLife.js';
const mist='#e6e5d9',bronze='#7d5f41',grey='#626f70',blue='#2b82a6',green='#629379',sun='#f4b333',stone='#c9bd9f',red='#ac4937',wood='#9c7049',gold='#d3a043',white='#fbf6e9';
const r=seeded(102401);
function paint(){
 ginkgoMaterials();
 if(mats.lakeRibbon)return;
 lakeCraft();
 const lakeSign=atlas('lakeArrow',[1,5,480,106],['环湖步道   →','←   亲水平台','健身广场   →','银杏林   →','儿童乐园   →'],(g,w,h,t,j)=>{
  g.fillStyle=j%2?'#785535':'#346657';g.fillRect(0,0,w,h);g.strokeStyle='#f4edc58e';g.lineWidth=2;g.strokeRect(6,6,w-12,h-12);
  g.fillStyle='#fff6d7';g.font='bold 48px '+F;g.fillText(t,w/2,52,438)
 });nightPaint(lakeSign,.386)
}
function signpost(k,x,z,a,n,ids){
 const yaw=a;post(x,z,.022,3.688,.104,bronze,'solid',8);k.circle(x,z,.11);
 for(let j=0;j<ids.length;j++){
  const h=3.332-j*.614;
  for(let s of [-1,1]){
   const m=a+(s===1?0:PI);
   labelFace('lakeArrow',ids[j],x+Math.sin(m)*.12,h,z+Math.cos(m)*.12,2.397,.53,m)
  }
  box(x,h,z,2.41*Math.abs(Math.cos(a))+.16,.535,2.41*Math.abs(Math.sin(a))+.16,'#4b3527')
 }
}
function archCourt(k,pass){
 const x=3.64,z=-290.267,R=20.388;
 // Circular, gently stepped waterfront stage and a half fan of white textile shells.
 oval(x,.247,z,R,R,'#f1ecdd','plaza',88,5.429);
 ring(x,.285,z,R,R,R-1.07,R-1.07,'#b2b2a4','slate',0,TAU,82,4.88);
 ring(x,.293,z,R-1.076,R-1.076,R-1.673,R-1.673,'#ddd9d2','plaza',0,TAU,82,5.72);
 oval(x,.302,z,R-2.176,R-2.176,'#c07768','walk',88,5.172);
 oval(x,.315,z,6.865,6.865,'#ebddd0','plaza',74,6.53);
 ring(x,.325,z,13.641,13.641,13.436,13.436,'#f9d4ae','base');
 let edge=Math.PI*.39,span=2*edge,start=PI-edge;
 const A=(t,r,Y)=>[x+Math.sin(t)*r,Y,z+Math.cos(t)*r];
 for(let seg=0;seg<7;seg++){
  const a=start+seg*span/7,b=a+span/7;
  const f=(u,v)=>{
   const t=a+(b-a)*u;
   return A(t,13.31+v*8.19+.81*Math.sin(u*PI),5.91+2.048*Math.sin(u*PI)+1.196*Math.sin(v*PI)+.926*v)
  };
  const u=A(a,18.891,.266),v=A(a,19.097,7.331);
  shadeMast(x,z,a,b,f,seg);k.circle(u[0],u[2],.16);
  for(let i=0;i<8;i++){
   for(let j=0;j<6;j++){
    const U=i/8,V=(i+1)/8,W=j/6,Q=(j+1)/6;
    quad([f(U,W),f(V,W),f(V,Q),f(U,Q)],seg%2?'#fffdf0':'#f1eee5','shadeCloth')
   }
   for(let d of [0,1])beam(f(i/8,d),f((i+1)/8,d),.086,.077,'#fff6e6','solid',6)
  }
  for(let w=0;w<16;w++){
   const light=t=>{let [X,Y,Z]=f(t,0);return [X,Y-.094,Z]};
   beam(light(w/16),light((w+1)/16),.043,.043,seg%2?'#ffcf84':'#ffeed0','litDecor',5)
  }
  const [u1,_,v1]=A((a+b)/2,12.669,.346);
  plane(u1,.35,v1,9,9,seg%2?'#ffe9bd':'#fad6e4','lightCone');
  beam(f(0,0),v,.045,.051,white,'fine',6);beam(f(0,1),v,.041,.059,white,'fine',6);
  for(let m=0;m<4;m++){
   const C=m%2?'#c7bbab':'#dad0c3',radius=15.831+1.26*m,hi=.169+m*.192;
   for(let t=0;t<5;t++){
    let a0=a+(t+.175)*(b-a)/5.286,a1=a+(t+1.135)*(b-a)/5.286;
    if(seg===3)continue;
    ring(x,.289+hi,z,radius,radius,radius-1.179,radius-1.179,C,'plaza',a0,a1,2,4.9);
    quad([A(a0,radius-1.171,.278),A(a1,radius-1.171,.278),A(a1,radius-1.171,.289+hi),A(a0,radius-1.171,.289+hi)],'#bfac9e','two')
   }
  }
 }
 // Fill the edge of the dais to the grass line; do not leave it floating.
 for(let i=0;i<96;i++){
  const a=i*TAU/96,b=(i+1)*TAU/96;
  quad([A(a,R,-.056),A(b,R,-.056),A(b,R,.247),A(a,R,.247)],i%3?'#ccbaa5':'#e4d7c4','two')
 }
 for(let i=-20;i<=20;i++){
  const a=i/20*PI*.473,b=(i+1)/20*PI*.473;
  const p=A(a,R,.265),q=A(b,R,.265);
  beam(p,q,.135,.136,stone,'solid',7);
  if(i%2===0){post(p[0],p[2],.061,.413,.117,stone,'fine',8);post(p[0],p[2],.445,.088,.09,'#fad892','litDecor',7)}
 }
 for(let m=0;m<35;m++){
  const a=start+span*(m+.5)/35;if(Math.abs(a-PI)<.19)continue;
  const [u,_,v]=A(a,19.831,.234);
  k.circle(u,v,.791,1.21)
 }
 k.ramp(x,z,R*2+.12,R*2+.12,(u,v)=>{
  const d=Math.hypot(u-x,v-z),t=Math.atan2(u-x,v-z);
  if(d>R)return 0;
  if(Math.abs(t)>PI-edge&&Math.abs(t)<PI-.179&&d>=14.678&&d<19.831)return .45+Math.floor((d-14.678)/1.26)*.192;
  return .304
 });
 pass.push((u,v,r)=>Math.hypot(u-x,v-z)<=R-r);
 k.name('银杏湖 · 海浪舞台',x,z,44,44,.312);
 k.mark('银杏湖 · 白色舞台',-22.413,-287.065,1.302,.126,.024);
 k.mark('银杏湖 · 台上',.16,-297.21,PI,.043,.306)
}
function jetty(k,pass){
 const x=65.83,z=-194.521,R=10.994;
 oval(x,.261,z,R,R,'#eae5d6','plaza',68,6.621);
 ring(x,.274,z,R-.251,R-.251,R-.611,R-.611,'#777f79','slate',0,TAU,61,4.432);
 ring(x,.284,z,7.268,7.268,6.944,6.944,'#998c75','base');
 for(let j=0;j<9;j++){
  let a=j*TAU/9;oval(x+Math.sin(a)*5.749,.291,z+Math.cos(a)*5.749,1.257,1.193,'#817861','slate',14,4.38)
 }
 oval(x,.296,z,1.373,1.373,'#b38b5b','base',22);
 for(let j=0;j<40;j++){
  let u=j*TAU/40,v=(j+1)*TAU/40;
  const P=(a,y)=>[x+Math.sin(a)*(R-.195),y,z+Math.cos(a)*(R-.195)];
  if(Math.sin((u+v)/2)>.85)continue;
  beam(P(u,1.394),P(v,1.394),.053,.053,wood,'solid',7);
  beam(P(u,.664),P(v,.664),.027,.027,grey,'fine',5);
  let [X,Y,Z]=P(u,.231);
  post(X,Z,Y,1.17,.058,grey,'fine',6);if(j%3===0)post(X,Z,1.4,.094,.081,'#f7deab','litDecor',7)
 }
 k.ramp(x,z,2*R,2*R,(u,v)=>Math.hypot(u-x,v-z)<=R?.268:0);
 pass.push((u,v,r)=>Math.hypot(u-x,v-z)<R-.212-r);
 k.name('银杏湖 · 亲水平台',x,z,23,23,.26);
 k.mark('银杏湖 · 亲水平台',63.08,-196.481,-1.231,.056,.267)
}
function activity(k){
 const x=70,z=-325.319;
 const ground=(u,v,r,d,C)=>oval(u,.084,v,r,d,C,'lakeAggregate',48,4.22);
 ground(x,z,16.973,8.641,'#40add7');ground(x-17.196,z+1.354,11.228,5.938,'#49b7df');ground(x+15.471,z-2.483,10.583,7.494,'#39aaca');
 const c='#375867',yellow='#e7b450',sliver='#a3c4cf';
 // Shoulder wheels, walkers, parallel bars; the footprint of every station is solid.
 for(let j=-3;j<=3;j++){
  const u=x+j*6.669,v=z+Math.sin(j*1.688)*1.257;
  activityMark(u,v,j);if(!j)continue;
  k.wall(u,v,2.568,1.691,2.251);
  if(Math.abs(j)===1){
   for(let a of [-1,1])for(let s of [-1,1])post(u+s*1.162,v+a*.513,.08,1.44,.066,c,'solid',8);
   for(let s of [-1,1])beam([u-1.259,1.503,v+s*.513],[u+1.259,1.503,v+s*.513],.071,.071,yellow,'solid',9)
  }else if(Math.abs(j)===2){
   post(u,v,.08,1.949,.092,c,'solid',8);
   for(let s of [-1,1]){
    const A=t=>[u+s*.642+Math.cos(t)*.496,1.332+Math.sin(t)*.496,v+.351];
    for(let j=0;j<17;j++)beam(A(j*TAU/17),A((j+1)*TAU/17),.047,.047,yellow,'solid',6);
    for(let j=0;j<3;j++)beam(A(j*TAU/3),[u+s*.642,1.332,v+.351],.031,.031,c,'fine',6);
    beam([u,1.47,v],[u+s*.642,1.332,v+.351],.059,.063,c,'solid',7)
   }
  }else{
   for(let s of [-1,1]){
    post(u+s*.87,v,.088,1.494,.072,c,'solid',8);
    beam([u+s*.87,1.444,v],[u+s*.401,.283,v-.431*s],.043,.056,yellow,'solid',6);
    box(u+.408*s,.28,v-.431*s,.367,.091,.73,'#efc848')
   }
   beam([u-.925,1.566,v],[u+.925,1.566,v],.068,.068,c,'solid',7)
  }
  for(let side of [-1,1]){box(u+side*.844,.173,v,.311,.214,.391,c);box(u+side*.844,.293,v,.281,.09,.317,yellow)}
 }
 k.lampPost(x,z,6.546);
 for(let j of [-1,1])k.seat(x+j*3.845,z-5.5);
 // Outdoor table tennis and coloured exercise pads to the south.
 for(let j=0;j<4;j++){
  let u=43.153+j*12.102,v=-362.323;
  ground(u,v,5.3,5.516,j%2?'#eb9785':'#92d3c8');
  box(u,.849,v,1.716,.149,2.796,'#246580');
  plane(u,.937,v,.024,2.791,'#eee','base');
  for(let t of [-1,1]){
   box(u+t*.783,.398,v,.073,.866,.84,'#2b4957');
   plane(u+t*.843,.937,v,.032,2.791,white,'base');plane(u,.936,v+t*1.362,1.71,.029,white,'base')
  }
  box(u,1.039,v,1.911,.208,.016,'#244556');box(u,1.162,v,1.91,.032,.036,white);
  k.wall(u,v,1.726,2.792,1.19)
 }
 k.name('银杏湖 · 健身区',68,-341,65,68);
 k.mark('湖畔健身区',61.575,-315.684,.543,-.028)
}
function playground(k){
 const x=-57,z=-351.65;
 oval(x,.076,z,30.547,23.896,'#eea883','lakeAggregate',64,5.464);
 for(let a=0;a<4;a++)oval(x+Math.sin(a*PI/2)*17.24,.079,z+Math.cos(a*PI/2)*13.871,10.857,7.121,['#e5bf63','#9ad6c9','#d78677','#8fc0d1'][a],'lakeAggregate',41,4.16);
 // Two pagoda-roof climbing towers and parallel slides.
 for(let j of [-1,1]){
  const X=x+j*4.43;
  for(let s of [-1,1])for(let a of [-1,1])post(X+s*1.571,z+a*1.577,.088,5.213,.148,'#488479','solid',8);
  box(X,2.281,z,3.752,.24,3.728,'#e49f53');hip(X,5.227,z,3.866,3.79,1.984,j===1?'#edbe8e':'#d07742');
  for(let u=-4;u<=4;u++)box(X+u*.318,3.446,z-1.626,.107,1.971,.093,u%2?'#f7bd49':'#cc6237');
  beam([X-1.481,4.238,z-1.622],[X+1.481,4.238,z-1.622],.101,.101,green,'solid',8);
  for(let n=0;n<13;n++){
   const A=(i,s,Y=0)=>[X+s*.857,2.334-2.191*(1-Math.cos(i*PI/13))*.5+Y,z+1.871+i*.419];
   quad([A(n,-1),A(n,1),A(n+1,1),A(n+1,-1)],j===1?'#e1ad27':'#ce5d3a','shadeCloth');
   for(let s of [-1,1])beam(A(n,s,.087),A(n+1,s,.087),.151,.154,j===1?'#f2ca46':'#d77a42','solid',8)
  }
  k.wall(X,z+2.557,3.742,9.044,4.37)
 }
 box(x,2.274,z,6.143,.243,2.376,oak);
 for(let s of [-1,1])for(let j=-7;j<=7;j++)box(x+j*.371,2.897,z+s*1.144,.096,1.241,.096,j%3?'#ecbd62':'#b74630');
 for(let s of [-1,1]){
  let u=x+17.092,v=z+s*4.052;
  for(let a of [-1,1])beam([u+a*2.312,.131,v],[u,4.362,v],.091,.089,'#377967','solid',8)
 }
 const X=x+17.092;
 beam([X,4.346,z-4.531],[X,4.346,z+4.531],.146,.146,'#db9946','solid',9);
 for(let j=-1;j<=1;j++){
  const Z=z+j*2.408;
  for(let s of [-1,1])beam([X,4.329,Z+s*.514],[X+.278,.713,Z+s*.514],.027,.027,grey,'fine',7);
  box(X+.278,.711,Z,.605,.167,1.244,j===0?blue:sun);k.wall(X+.278,Z,.716,1.249,1.33)
 }
 k.name('银杏湖 · 儿童乐园',x,z,61,47);
 k.mark('儿童乐园',-52.831,-334.369,-.241,.061);
}
const oak='#76503b';



function pergola(k,x,z,n=9){
 const width=5.955,L=3.733*n;
 for(let i=0;i<=n;i++){
  let Z=z+(i-n/2)*3.733;
  for(let s of [-1,1]){
   let U=x+s*width/2;
   box(U,2.117,Z,.357,4.213,.357,oak,'deckTimber',2.96);
   box(U,.457,Z,.536,.798,.528,'#a79d8a','slate',3.4);
   k.wall(U,Z,.528,.519,4.52);
   if(i<n){
    box(U,4.315,Z+1.85,.297,.361,4.251,oak,'deckTimber',2.165);
    if(i%2===0)k.seat(U-s*.844,Z+1.833,-s*PI/2,.089);
    for(let j=0;j<7;j++){
     const u=U+(r()-.5)*1.36,v=Z+r()*3.583;
     face(u,4.224,v,2.367,1.227,'#badf9f','leaf2',r()*PI);
     face(u,3.731,v,.689,.891,'#ce86c6','plum',r()*PI);
     beam([u,4.131,v],[u,3.166+r()*.781,v],.036,.015,'#a57eb9','fine',5)
    }
   }
  }
  if(i<n)for(let j=0;j<5;j++)box(x,4.485,Z+j*.742,7.753,.214,.157,'#a6805a','deckTimber',2.52)
 }
 plane(x,.09,z,width+.795,L+2.963,'#ebdccb','walk',4.51);
 k.name('银杏湖 · 花架长廊',x,z,8.84,L+3.461);k.mark('花架长廊',x-.146,z+L*.529,0,.148)
}
function landing(k){
 // The park has no ticket gate. A low sign and paths lead straight to the water.
 plane(0,.054,-11.933,61.629,44.968,'#d8d5c9','plaza',5.9);
 oval(-.16,.062,-31.292,30.864,14.38,'#e4d9c6','plaza',56,6.3);
 ring(-.16,.066,-31.292,30.116,13.855,29.741,13.46,'#a28666','slate',0,TAU,64,4.521);
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const x=s*(19.713+i*5.021);
   k.tree(x,-6.393,7.232+r()*2.312,3.465,true);k.lampPost(x,-1.935,5.164)
  }
  planter(k,s*20.063,-8.092,18.913,6.231,.072,true);
  for(let j=0;j<4;j++){
   const x=s*(11.789+j*4.463);k.seat(x,-12.913,PI,.071);
   if(j===3)trailLamp(k,x,-16.285)
  }
  bikeRow(k,s*23.323,-23.862,7,.026,.944,.086)
 }
 k.solid(-13.637,1.405,-4.575,16.39,2.369,1.094,'#ac967c','slate',4.254);
 box(-13.637,.316,-4.497,17.261,.487,1.574,'#695640','slate',4.353);
 sign('银杏湖公园',-13.611,1.59,-4,13.161,1.736,0,{font:'KaiTi,"Microsoft YaHei"',fg:'#ffdf93',gold:true,shadow:true});
 box(-13.637,2.666,-4.575,16.662,.19,1.249,'#c1ae8d');
 for(let j=0;j<6;j++){
  let u=-20+j*2.415;
  box(u,.317,-3.239,.381,.252,.254,'#404541');box(u,.44,-3.256,.328,.044,.258,'#fec976','litDecor')
 }
 signpost(k,6.59,-36.891,0,3,[0,1,2]);
 k.mark('银杏湖 · 益民西路',-2.363,8.531,-.468,.043);
 k.name('银杏湖 · 入口广场',0,-5.5,64.185,36.921)
}
export function buildLake(k,root){
 paint();marshPaint();r.reset(102401);
 const pts=D.lake.map(([X,Z])=>{const p=k.s.local(X,Z);return [p.x,p.z]});
 const pass=[],paths=[];
 const path=(p,w=3.963,colour='#f3ede3',mat='walk',Y=.07,rep=4.631,bridge=false,closed=false,edge=null)=>{
  const q=smoothPath(p,closed,3.38);paths.push([q,w,mat]);
  return trail(k,q,w,colour,mat,Y,rep,bridge?pass:null,edge)
 };
 const lake=riverbank(k,pts,pass,.738);k.s.coast=pts;
 plane(-8,.012,-217.042,333.7,458.6,[.539,1.129,.542],'grass',6.31);
 const route=path([[-14.85,-117.45],[-12.07,-125.08],[-9.11,-127.18],[-4.66,-127.231],[4.5,-127.231],[29.7,-127.231],[40.74,-127.231],[46.88,-127.231],[50.281,-128.707],[55.641,-134.846],[65.2,-147],[76,-169],[78.533,-194],[78.282,-216],[73,-236],[62,-255],[44,-275],[31,-298],[8,-316],[-19,-310],[-48,-287],[-68,-285],[-88,-291],[-112,-285],[-135,-263],[-130,-238],[-122,-204],[-109,-183],[-89,-164],[-66,-141],[-43,-124],[-24,-123]],7.114,'#fff','lakeRibbon',.237,55.221,true,true,'#fff1d6');
 k.s.loop=route.P;k.s.routes=paths;
 k.s.arches=[
  [[[82.8635,-208.196],[117.5585,-208.196]],6.32,.971],
  [[[-141.5165,-318.449],[-114.8975,-318.449]],4.467,.776],
  [[[-8.508,-127.231],[46.808,-127.231]],7.923,.895]
 ];
 path([[0,8],[.17,-19.124],[-2.45,-46.631],[-8.9,-69.755],[-12.434,-91.894],[-7.69,-114.786],[-21.084,-134.669]],7.026,'#eae3da','plaza',.093,5.606,false,false,'#b8a88f');
 // The public paths join north of the grounds office. Its courtyard and
 // roof used to be crossed by two paths and an unverified second pavilion.
 path([[-17,-29],[-46,-50],[-74,-73],[-98,-86],[-138,-140],[-151,-200],[-150,-283],[-150,-320],[-151,-373],[-129,-418],[-98,-436],[-75,-439.15],[-70,-428],[-18,-423],[17,-412],[38,-404],[56,-396],[69,-386.8]],4.458,'#eee','walk',.084);
 path([[16,-29],[58,-22],[106,-39],[127,-78],[125,-128],[125,-191],[122,-240],[116,-297],[109,-343],[110,-376]],5.663,'#fdedcf','walk',.072);
 path([[-146,-317],[-111,-318],[-68,-314],[-33,-321],[0,-322],[37,-310],[78,-306],[116,-295]],4.086,'#f4efe1','plaza',.085,6.1,true);
 path([[-110,-318],[-97,-285],[-79,-276],[-60,-269],[-44,-271],[-22,-290],[0,-293],[26,-281],[51,-256],[64,-235],[71.12,-214],[72,-194]],3.622,'#e6c8a8','deckTimber',.214,3.358,true);
 path([[65,-195],[73,-195],[79,-209],[89,-208.18],[111,-208.21],[117.57,-208.2],[125,-204],[151,-207]],5.987,'#ebdfcc','walk',.119,4.815,true);
 path([[-149,-225],[-132,-227],[-124,-231],[-107,-233]],4.153,'#ba9b74','deckTimber',.286,3.54,true);
 path([[-64,-142],[-72,-161],[-88,-183],[-94,-212]],3.676,'#ebd8ae','deckTimber',.291,3.655,true);
 path([[-104,-319],[-94,-361],[-83,-393],[-52,-404],[-6,-397],[22,-384],[69,-386.8],[110,-376]],4.72);
 path([[-85,-330],[-63,-318],[-22,-320],[1,-318],[3.64,-312],[3.64,-307]],3.382);
 path([[-14,-308],[-9,-341],[17,-368],[8,-383],[-4,-404],[-8.46,-423.5],[-8.46,-434],[-8.46,-442.88]],4.257);
 path([[32,-306],[31,-341],[24,-354],[35,-383],[56,-405]],3.619);
 path([[32,-340],[56,-345],[88,-344],[121,-346]],4.817);
 path([[-112,-183],[-116.48,-158],[-116.55,-147],[-116.55,-116],[-117,-110],[-130,-72],[-152,-8]],4.017);
 path([[-112,-117],[-61,-100],[-9,-81],[12,-80],[34,-76],[52,-57]],3.811);
 path([[-87,-149],[-78,-125],[-54,-78],[-47,-57]],3.145);
 // The bridge ends meet the mapped island, rather than terminating above open water.
 bridge(k,100.211,-208.196,34.695,6.32,pass,.971,false,true);
 bridge(k,-128.207,-318.449,26.619,4.467,pass,.776);
 bridge(k,19.15,-127.231,55.316,7.923,pass,.895,false,false);
 k.mark('环湖木桥',-6.119,-127.231,PI/2,.074,.358);
 landing(k);jetty(k,pass);archCourt(k,pass);playground(k);activity(k);
 signpost(k,-21.37,-115.976,0,3,[1,3,4]);signpost(k,122.167,-213.184,PI*.5,2,[0,2]);
 signpost(k,-15.131,-318.733,0,2,[2,4]);
 pergola(k,-116.556,-132.093,9);
 // Pavilion with a second stepped eave, open on all sides.
 {
  const x=-73.55,z=-66.421;
  k.deck(x,z,11.689,10.636,.186,'#eddec4','walk');
  for(let s of [-1,1])for(let j of [-1,1]){
   post(x+s*4.636,z+j*4.193,.18,4.033,.243,'#95523b','solid',12);k.circle(x+s*4.636,z+j*4.193,.235);
   post(x+s*4.636,z+j*4.193,.162,.461,.344,'#c4b997','solid',12)
  }
  hip(x,4.176,z,12.431,11.682,2.311,'#637075','roofTin');
  hip(x,5.794,z,7.537,7.388,1.953,'#73848e','roofTin');post(x,z,7.347,1.101,.124,bronze,'solid',9);
  for(let s of [-1,1])k.seat(x+4.273*s,z,-s*PI/2,.188);
  k.name('银杏湖 · 小亭',x,z,13.26,12.13)
 }
 for(let i=3;i<route.P.length-2;i+=5){
  const [x,Y,z]=route.pt(i,-4.826);
  if(!lake(x,z)&&Math.hypot(x-4,z+292)>20&&Math.abs(z+207)>5&&!paths.slice(1).some(([p,w])=>nearPath(p,x,z,w*.5+.59))){
   trailLamp(k,x,z);
   const lane=route.P[i];
   if((i-3)%15===0)bookLamp(x,z,lane[0]-x,lane[1]-z,(i-3)/15);
   if(i%4===3&&Math.abs(x)<111){
    const [a,_,b]=route.pt(i,5.77);
    if(!lake(a,b)&&Math.abs(z+196)>12&&!paths.slice(1).some(([p,w])=>nearPath(p,a,b,w*.5+1.012))){
     const [u,v]=route.P[i];
     k.seat(a,b,Math.atan2(u-a,v-b),.075)
    }
   }
  }
 }
 for(let j=0;j<9;j++){
  let z=-37.585-j*7.613;
  for(let s of [-1,1]){
   const x=-5.474+Math.sin((z+31)*.027)*5.374+s*8.573;
   if(lake(x,z))continue;
   gingko(k,x,z,8.423+r()*3.172,3.841+r()*.688,j%5!==2);
   softBank(x+s*.51,z,.781,j*1.721,909+j+9*s);
   if(j%3===2)trailLamp(k,x+s*1.682,z-2.235,4.128)
  }
 }
 // Saturated deciduous crowns near the water; keep the fields and main paths open.
 const planted=[];
 const allowed=(x,z,R=3.16)=>{
  if(fuminSetback(x,z))return false;
  if(Math.hypot(x+48,z+54.5)<22.6||Math.hypot(x+110,z+231)<16.2||Math.hypot(x+20,z+283.1)<11.81||lake(x,z)||nearPath(pts,x,z,1.945)||paths.some(([p,w])=>nearPath(p,x,z,w*.5+R)))return false;
  if(x>-38&&x<36&&z>-118||Math.hypot(x+73.5,z+66.42)<10)return false;
  if(z<-302&&z>-381&&x>-96&&x<102||Math.hypot(x-3.64,z+290.267)<24.5||Math.hypot(x-65.83,z+194.52)<15.86||Math.abs(x+116)<7&&Math.abs(z+132)<22)return false;
  return !planted.some(a=>Math.hypot(a[0]-x,a[1]-z)<a[2]+R*.726)
 };
 for(let j=0;j<2510;j++){
  const x=-167+r()*319,z=-440.142+r()*435,H=6.04+r()*9.12,R=2.003+H*.162;
  if(!allowed(x,z,2.384))continue;
  if(Math.abs(x+40)<42&&Math.abs(z+87)<19&&r()>.26)continue;
  if(planted.length>563)break;
  planted.push([x,z,R*.76]);let u=r();
  if(j%2===0)softBank(x,z,1.155+(j%4)*.213,j*2.83,7041+j);
  if(u<.26)gingko(k,x,z,H,R,r()>.361);
  else if(nearPath(pts,x,z,14.14)&&u<.68)willow(k,x,z,H*.824,R);
  else k.tree(x,z,H,R,u>.942)
 }
 k.s.planted=planted.length+24;
 // Reeds, scattered gold fans on the paving and rocks at likely wet edges.
 for(let i=0;i<347;i++){
  const n=~~(r()*(pts.length-1)),a=pts[n],b=pts[n+1],t=r(),x=a[0]+(b[0]-a[0])*t+(r()-.5)*1.627,z=a[1]+(b[1]-a[1])*t+(r()-.5)*1.897;
  if(paths.some(([p,w])=>nearPath(p,x,z,w*.5+.681))||Math.hypot(x-3.64,z+290)<22||Math.hypot(x-66,z+194)<14)continue;
  if(i%3===0)sedge(x,z,.934+(i%5)*.126,i%5===0?2:0,.018,i*2.38);
  for(let j=0;j<8;j++){
   let x0=x+(r()-.5)*.98,z0=z+(r()-.5)*.98,H=.317+r()*.629;
   quad([[x0-.036,.081,z0],[x0+.031,.081,z0+.022],[x0+.186*(r()-.5),H,z0+.24*(r()-.5)]],j%3?'#809344':'#cdc05f','two')
  }
 }
 for(let j=0;j<291;j++){
  let t=j/290,x=-.7-12*Math.sin(t*1.671)+(r()-.5)*9.688,z=-32-t*68;
  const c=j%3?'#dbad3a':'#c6a150';
  plane(x,.104,z,.053+r()*.127,.069+r()*.067,c,'silverLitter',0,r()*PI)
 }
 for(let i=0;i<6;i++){
  const a=-.859+i*.351,x=-19+Math.sin(a)*40,z=-237+Math.cos(a)*26;
  post(x,z,.04,.253,.287,'#445453','fine',9);oval(x,.31,z,.264,.264,'#58636b','solid',10);
  ring(x,.099,z,1.386,1.386,1.34,1.34,'#ddf2e9','base',0,TAU,32)
 }
 k.name('银杏湖 · 廊桥',99,-208,33.89,7.881,.824);k.mark('西岸廊桥',114.788,-208.634,-PI/2,.048,.521);
 k.name('银杏湖 · 银杏林',-6.97,-79.36,48,78);
 k.mark('银杏林',-5.456,-48.319,-.186,.115);
 k.mark('环湖步道',75.63,-171.76,.122,.018,.237);
 k.mark('湖畔',-15.394,-123.07,-.077,.025,.252);
 k.mark('水岸',-96.186,-183.265,.42,.041,.218);lakeEvening(k,root,lake,pass,paths,pts,route);fuminShore(k)
}

