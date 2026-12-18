import {retailCards,counterArt} from './merchandise.js';
import {storeDeck} from './retailFinish.js';
import {paintedName,identity,retailLight,attract} from './retailIdentity.js';
import {departments,displays,dine} from './display.js';
import {T,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,PI,TAU,clamp,seeded,sites,atlas,nightPaint,labelFace,F,sign,placard,railing,stair,hip,planter,doors,timber,chunkGroup} from './siteKit.js';
const oak='#b57f52',walnut='#764d34',cream='#fff4df',linen='#e1dacb',gold='#c7954c',ink='#293840',mist='#b8c9cb',bronze='#856444',tan='#d7ae83',glint='#fff4cf',copper='#ad785a';
// The generic bays describe their props, never an inferred real tenant.
// Anchors documented independently use anchorShops.js / quickMeals.js.
const categories=['珠宝首饰','钟表眼镜','时装服饰','棉麻服饰','图书文具','玩具手作','茶饮甜品','餐食小吃','花艺绿植','咖啡饮品','音像唱片','烘焙糕点','香氛护理'];
export const shopList=departments.map(i=>categories[i]);
const accents=['#ae513e','#316659','#b98647','#4b6377','#ba956d','#674650','#43817d','#973e3a','#455062','#886649'];
const colors=['#f6e2ac','#c4774d','#456e72','#e0bd7a','#af4357','#e8e4d7','#4e596f','#7594b0','#679483','#c4904f','#d8d7c1'];
const frontages=['连 心 庭','繁 花 似 锦','麋 鹿 星 空','悦 享 美 食'];
const screens=['海 岸 线','一 城 灯 火','八 月 晴 空','回 到 春 天','远 方 的 信','鹿 的 夏 天'];
export function retailPaint(){
 if(mats.mallTile)return;
 timber();retailCards();counterArt();retailLight();
 const r=seeded(39963);
 const floor=material('mallTile',canvas(1024,1024,(g,w,h)=>{
  g.fillStyle='#bcb9b2';g.fillRect(0,0,w,h);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   let k=['#eeeae2','#eeede8','#ede9df','#edece6','#e6e5de'][~~(r()*5)];g.fillStyle=k;g.fillRect(i*128+1,j*128+1,126.6,126.6);
   g.strokeStyle='#cecac366';g.lineWidth=.82;
   for(let t=0;t<3;t++){
    let x=i*128+r()*128,y=j*128+r()*128;g.beginPath();g.moveTo(x,y);
    for(let a=0;a<12;a++){x+=3+r()*12;y+=(r()-.53)*9;g.lineTo(x,y)}g.stroke()
   }
  }grain(g,w,h,6,r)
 }),{shadow:false});
 // Lift floor keeps the base tile; stationary decks get dedicated light fields.
 const m=atlas('storefront',[4,14,600,120],shopList,(g,w,h,t,j)=>paintedName(g,w,h,t,j,departments[j]));
 nightPaint(m,.65);attract(m,.512);
 for(let [n,v] of [['mallCounter',.311],['shopPrints',.459],['mallCards',.393]])attract(mats[n],v);
 const poster=atlas('cinemaPics',[3,2,338,510],screens,(g,w,h,t,j)=>{
  const colors=[['#2c7392','#b5e2cd','#edb254'],['#111933','#9a4961','#fdd885'],['#2f719c','#e6aba0','#ffdd9d'],['#4d8d8d','#84b9a6','#fbda86'],['#4d3447','#a15543','#e8925f'],['#265840','#62865a','#f1c983']][j];
  let d=g.createLinearGradient(10,0,w*.4,h);d.addColorStop(0,colors[0]);d.addColorStop(.69,colors[1]);d.addColorStop(1,colors[0]);
  g.fillStyle=d;g.fillRect(0,0,w,h);g.fillStyle=colors[2];g.beginPath();g.arc(125+j%3*41,178,74+j*3,0,TAU);g.fill();
  for(let k=0;k<4;k++){
   g.fillStyle=['#18364251','#102b3752','#1e2f378d','#182632'][k];g.beginPath();g.moveTo(0,h);
   for(let i=0;i<=40;i++){let x=i*w/40;g.lineTo(x,260+k*41+Math.sin(i*.14+k*2)*46-r()*17)}g.lineTo(w,h);g.fill()
  }
  g.fillStyle='#fff6d6';g.font='bold 39px KaiTi,'+F;g.fillText(t,w/2,353,288);
  g.font='15px Arial';g.fillText('D A F E N G     C I N E M A',w/2,393);g.font='600 18px '+F;g.fillText('即 日 上 映',w/2,465);
  g.strokeStyle='#fff9d995';g.strokeRect(8,8,w-16,h-16)
 });nightPaint(poster,.83);
 placard('themes',frontages,['#956633','#945465','#356482','#924e35'],'#ffefd2',2,512,112);
 placard('floorsRetail',['1F','2F','3F','4F'],['#9e724d','#aa796f','#396b8d','#91553d'],'#fff6d9',2,150,117);
 for(let j=0;j<3;j++){
  let mat=material('shine'+j,canvas(256,256,(g,w,h)=>{
   let c=['#ffbb58','#84f5da','#f5775b'][j],d=g.createRadialGradient(128,128,0,128,128,128);
   d.addColorStop(0,c+'b0');d.addColorStop(.29,c+'57');d.addColorStop(1,c+'00');g.fillStyle=d;g.fillRect(0,0,w,h)
  }),{flat:true,transparent:true,blending:T.AdditiveBlending,shadow:false,depthWrite:false,wrap:false,side:T.DoubleSide,opacity:.53})
 }
}
export function floorTile(k,x,z,w,d,y=.126,f='#fff'){
 k.deck(x,z,w,d,y,f,storeDeck(k),.257,7.2)
}
export function diskTop(x,y,z,r,h,c,m='litWall',n=22){
 post(x,z,y,h,r,c,m,n);oval(x,y+h+.002,z,r,r,c,m,n)
}
export function pot(x,y,z,h=1.57,base='#b89874'){
 let r=h*.17;
 beam([x,y,z],[x,y+h*.286,z],r*.75,r,base,'litWall',12);
 diskTop(x,y+h*.26,z,r*1.057,.059,base,'litWall',14);oval(x,y+h*.26+.064,z,r*.92,r*.92,'#514030','fine',14);
 const rng=seeded(Math.abs(x*713.3+z*129.1));
 for(let i=0;i<10;i++){
  let t=i*2.416,a=Math.cos(t),b=Math.sin(t),u=h*(.172+rng()*.172),H=y+h*(.544+rng()*.46);
  const root=[x,y+h*.284,z],peak=[x+a*u,H,z+b*u],s=h*.054;
  const at=v=>[x+a*u*.43+b*v,H-.18*h,z+b*u*.43-a*v];
  quad([root,at(s),peak,at(-s)],['#2d6d4b','#5b863e','#9fac52','#4c834e'][i%4],'two')
 }
}
export function table(x,y,z,kind=0,a=0){
 post(x,z,y,.739,.054,bronze,'fine',8);diskTop(x,y+.73,z,.678,.065,kind?'#edddc8':'#b67f51','litWall',18);
 diskTop(x,y+.032,z,.35,.036,'#665c4b','fine',12);
 for(let j of [1,-1]){
  const X=x+j*Math.cos(a)*1.015,Z=z+j*Math.sin(a)*1.015;
  diskTop(X,y+.413,Z,.284,.115,kind?'#be8460':'#5e8678','litWall',10);
  for(let s of [-1,1])box(X+s*.164,y+.227,Z,.04,.411,.129,'#665347','fine');
  box(X+.23*j*Math.cos(a),y+.705,Z+.23*j*Math.sin(a),.083+.365*Math.abs(Math.sin(a)),.38,.083+.365*Math.abs(Math.cos(a)),kind?'#ad6b4c':'#3a655d','litWall')
 }
 post(x,z,y+.79,.132,.089,'#f1ecdb','litWall',8);oval(x,y+.927,z,.084,.084,'#5b3222','fine',12)
}
export function stallBay(k,x,z,w,d,y,angle,id,models,opening=true,fitLater=null){
 const c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle)),ww=Math.abs(c)*w+Math.abs(s)*d,dd=Math.abs(s)*w+Math.abs(c)*d;
 const P=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
 const b=(u,v,H,W,h,D,C,M='litWall',block=false)=>{
  const [a,b]=P(u,v),W0=Math.abs(c)*W+Math.abs(s)*D,D0=Math.abs(s)*W+Math.abs(c)*D;
  box(a,y+H,b,W0,h,D0,C,M);
  if(block)k.wall(a,b,W0,D0,y+H+h*.5,y+H-h*.5)
 };
 b(0,-d*.47,1.96,w,3.99,.19,id%2?'#d9c9ae':'#d8d8d3','litWall',true);
 b(-w*.495,0,1.956,.18,3.967,d,linen,'litWall',true);
 b(w*.495,0,1.956,.18,3.967,d,linen,'litWall',true);
 const category=departments[id],pal=identity(id,category),street=!!fitLater;
 const code=String((k.s.streetRoofs?.length||0)+1).padStart(2,'0');
 const name=street?'金街 · 示意铺位 '+code:shopList[id]+' · 示意';
 b(0,d*.499,3.565,w,.932,.43,pal);
 b(0,d*.5-.14,3.036,w-.08,.124,.762,id%3?'#49392b':'#2a2929');
 b(0,d*.5+.173,3.006,w-.34,.039,.051,id%4?'#ffdfa4':'#e5f9ff','coveLamp');
 b(0,d*.5+.182,3.096,w,.034,.146,'#ffedb3','litDecor');
 b(0,d*.498,4.037,w,.06,.36,'#e5c38a','litDecor');
 const [a0,z0]=P(0,d*.5+.237);
 // No name or inferred category on a street fascia without street evidence.
 if(!street)labelFace('storefront',id,a0,y+3.583,z0,Math.min(w-.21,6.25),.868,angle);
 else for(let side of [-1,1])b(side*w*.415,d*.5+.217,3.57,.068,.721,.049,'#ccac76');
 for(let side of [-1,1]){
  const half=w*.25-.865;
  b(side*(w*.25+.839),d*.5,1.562,half*2,3.104,.074,'#d5e9ed','frontPane',true);
  for(let p of [1.72,w*.5-.09])b(side*p,d*.5,1.541,.088,3.085,.126,id%2?bronze:ink);
  b(side*(w*.25+.838),d*.5,.184,half*2,.368,.218,pal);
  b(side*(w*.25+.838),d*.5+.109,.09,half*2-.04,.047,.044,'#877765');
  b(side*(w*.25+.858),d*.5,1.15,half*2,.046,.1,'#b59e71');
 }
 if(!opening)b(0,d*.5,1.532,3.57,3.061,.036,'#a7bec1','screenGlass',true);
 b(0,0,4.039,w,.155,d,cream);
 // All walls, glazing, lights in the transom and the roof stay in the
 // landmark's main draw group. Batch shelving by lane rather than by shop.
 const fittings=()=>{
 b(0,-d*.37,1.21,w*.817,2.322,.86,id%2?'#8d6242':'#b29271','litWall',true);
 b(0,-d*.314,2.413,w*.858,.117,.324,'#fff3ce','litDecor');
 for(let j=0;j<4;j++)b(0,-d*.31,.47+.462*j,w*.836,.057,.356,'#c6ae84');
 for(let side of [-1,1]){
  b(side*w*.296,.78,.529,w*.186,1.042,1.536,id%3?'#d3c3ab':'#7a6358','litWall',true);
  b(side*w*.296,.779,1.069,w*.198,.052,1.63,'#fffde4','litDecor')
 }
 for(let s of [-1,1])b(0,s*d*.21,3.939,w*.745,.042,.09,'#ffefbe','litDecor');
 // Window boxes, backlit package panels and display niches remain readable
 // outside the 3D prop LOD. Keep the centre opening free even on narrow bays.
 const corner=category;
 const faceAt=(key,index,u,v,h,W,H,dir=0)=>{
  const [X,Z]=P(u,v);labelFace(key,index,X,y+h,Z,W,H,angle+dir)
 };
 faceAt('mallCounter',corner,0,-d*.37+.442,1.313,w*.811,2.083);
 const C=category;
 const back=[-d*.37+.471,2.93],dark=C===9?'#52352d':C===7?'#904a33':C===4?'#25473e':'#614c40';
 b(0,back[0]-.087,3.067,6.051,1.096,.147,dark);
 faceAt('shopPrints',C,0,back[0],3.077,5.954,1.035);
 for(let v of [-1,1])b(0,back[0]+.018,3.068+v*.543,6.13,.053,.08,'#f2deb4','litDecor');
 const food=dine(C);
 if(food){
  b(0,-1.872,.493,w*.722,.943,1.033,C===9?'#785140':C===7?'#bc7046':'#9d714c','litWall',true);
  b(0,-1.872,1.01,w*.738,.125,1.098,'#eee0c7','litWall');
  b(0,-1.345,.862,w*.71,.056,.039,'#ffce80','litDecor');
  b(-w*.198,-1.801,1.265,.082,.34,.095,ink);b(-w*.198,-1.753,1.517,.809,.524,.085,ink);
  faceAt('storefront',id,-w*.198,-1.702,1.508,.767,.289);
  for(let i=0;i<9;i++){
   let [u,v]=P(-.33+i*.326,-1.733);
   diskTop(u,y+1.079,v,.101,.18+(i%3)*.077,i%3===0?'#a5723b':i%3===1?'#c6875b':'#f5ddae','litWall',8)
  }
  for(let a of [-1,1]){
   let [u,v]=P(a*1.023,-.339);k.wall(u,v,.6,.6,y+1.003,y)
  }
  k.wall(x,z,1.32,1.268,y+.846,y-.03)
 }else if([8,4,10].includes(C)){
  let [u,v]=P(1.948,-1.303);k.circle(u,v,.288,y+1.63,y-.03)
 }
 for(let side of [-1,1]){
  const centre=side*(w*.25+.841),window=w*.5-1.769;
  if(window<1.214)continue;
  let n=side*(w*.5-.642);
  // Slim lightboxes face the gallery on one side of each window.
  if(side===1||w>10.5){
   const W=Math.min(1.46,window*.411);
   n=side*(w*.5-.213-W*.5);
   b(n,d*.5-.199,1.644,W+.117,2.307,.117,id%2?'#644a36':'#243b3e');
   faceAt('mallCards',category,n,d*.5-.131,1.644,W,2.225);
   b(n,d*.5-.126,2.786,W+.098,.069,.114,'#ffe2a2','litDecor')
  }
  const U=side*(1.785+Math.min(1.162,window*.273));
  const span=Math.min(2.091,window*.526);
  b(U,d*.5-.527,.55,span,.847,.572,id%3===1?'#aa865c':'#a98e78','litWall',true);
  b(U,d*.5-.556,1.001,span+.019,.083,.679,'#ffe8ca','litDecor');
  faceAt('mallCounter',corner,U,d*.5-.211,1.525,span,1.033);
  b(U,d*.5-.246,2.073,span+.021,.073,.173,'#e5c481','coveLamp');
  for(let dir of [-1,1])b(U+dir*span*.49,d*.5-.368,1.51,.042,1.067,.338,id%2?bronze:ink);
  b(side*1.755,d*.5+.137,1.37,.052,.84,.141,'#e3c47e','fine');
  faceAt('mallCards',category,side*w*.481,-d*.058,1.986,Math.min(1.42,d*.35),1.933,-side*PI/2);
  if(w>8.55){
   b(side*(w*.5-.17),d*.5+.156,1.711,.228,2.793,.272,pal);
   b(side*(w*.5-.144),d*.5+.305,1.69,.049,2.666,.087,id%3?'#ffdd97':'#def5ff','coveLamp')
  }
 }
 };
 if(fitLater)fitLater.push({x,z,w:ww,d:dd,fittings});else fittings();
 k.name(name,x,z,ww,dd,y);
 // Pin one metre inside each doorway. Use the same normal for the entry
 // test, minimap marker and first-person view up to the back display.
 if(opening){
  if(street)(k.s.streetRoofs??=[]).push({x,z,w:ww,d:dd});
  let [ax,az]=P(0,d*.5-1.035),[tx,tz]=P(0,d*.5),[bx,bz]=P(0,d*.5+1.143);
  let q={site:k.s.id,name,category:shopList[id],level:y,yaw:-angle-k.s.rot,pitch:-.056,
   ...k.s.world(ax,az),street,door:k.s.world(tx,tz),outside:k.s.world(bx,bz),
   storey:street?0:1+Math.round(y/(k.s.id==='ml'?4.87:5.31)),cx:x,cz:z,id};
  (k.s.stores??=[]).push(q)
 }
 k.instance(models[category],x,z,y,35,5.106,angle)
}
export function shopModels(){return displays(pot,table)}
export {movieHall as screenRoom} from './screenings.js';

