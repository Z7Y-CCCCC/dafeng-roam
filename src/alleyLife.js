// The shop signs and street furniture are game artwork. They describe the
// kinds of shops here rather than identifying individual tenants or doors.
import {PI,TAU,box,beam,post,quad,plane,face,sign,oval,ring,ao,atlas,nightPaint,mats,grain,F,seeded,chunkGroup,labelFace} from './siteKit.js';
import {planar,scooter} from './streetLife.js';
import {breakfast} from './streetFlavours.js';
const ink='#344f53',milk='#f4e8ce',gold='#efc370',jade='#226154',rust='#ac492f',lamp='#fcebc6',oak='#a87a54';
const boards=[
 ['针织 · 童装','前往农贸市场','窗帘 · 家纺','工农东路出口'],
 ['鞋帽 · 服饰','前往西门','家居 · 床品','工农东路出口'],
 ['健康东路','沿街小铺','幸福东大街','北门方向'],
 ['东西巷','幸福小区','建业南路','沿街商铺'],
 ['金丰南大街','西门公交站','恒生菜场','时蔬与鲜果'],
 ['幸福小区','东西巷','金丰南大街','三中对面']
];
const ads=[
 ['做 窗 帘','来样定做','窗纱  /  轨道',jade,'curtain'],['手 工 棉 被','蓬松暖和','弹棉花  /  做被套','#a54337','cloth'],
 ['缝 纫 铺','衣裤改短','锁边  /  换拉链','#355590','thread'],['童 装','夏日新款','纯棉  /  亲肤','#b96d39','shirt'],
 ['乒乓球','同好交流','欢迎来切磋','#295782','ping'],['花 艺','时令鲜花','绿植  /  盆栽','#395d44','flower'],
 ['鱼 汤 面','每天早市','馄饨  /  汤包','#a63e28','bowl'],['文 具','新学期','本册  /  笔袋','#236d7a','book'],
 ['修 车','自行车修理','补胎  /  打气','#265661','bike'],['现 烤 烧 饼','层层酥香','甜馅  /  咸馅','#94502a','cake'],
 ['缝 纫 机','配件维修','梭芯  /  车针','#785440','thread'],['配 钥 匙','五金杂件','锁具  /  维修','#374961','key']
];
export function alleyPaint(){
 if(mats.alleyWay)return;
 const r=seeded(851284);
 const edge=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const word=(g,t,x,y,N,color,w,bold=650)=>{g.font=bold+' '+N+'px '+F;g.fillStyle=color;g.fillText(t,x,y,w)};
 const dot=(g,c,x,y,d)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,d,0,TAU);g.fill()};
 nightPaint(atlas('alleyWay',[2,3,750,220],boards,(g,w,h,[a,b,c,d],i)=>{
  const bg=i===2||i===3||i===5?'#236453':'#1d516a';
  edge(g,bg,0,0,w,h);g.strokeStyle='#f2f0d4';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16);
  edge(g,'#f3efd79a',w/2-1,28,2,h-56);
  for(let s of [-1,1]){
   const x=375+s*151,u=375+s*314;
   word(g,s<0?a:c,x,77,48,'#fff7e3',250);
   word(g,s<0?b:d,x,155,30,'#f9da85',238,500);
   g.beginPath();g.moveTo(u-29*s,105);g.lineTo(u+28*s,105);g.moveTo(u+4*s,80);g.lineTo(u+30*s,105);g.lineTo(u+4*s,130);
   g.lineWidth=10;g.lineJoin=g.lineCap='round';g.stroke()
  }
 }),.67);
 nightPaint(atlas('alleyAd',[4,3,248,345],ads,(g,w,h,[a,b,c,color,kind],i)=>{
  edge(g,milk,0,0,w,h);edge(g,color,4,4,w-8,h-8);edge(g,'#faedd6',8,8,w-16,h-16);
  edge(g,color,14,15,w-28,66);word(g,a,124,48,36,'#fff3d1',193,800);
  dot(g,'#efc3798a',124,166,71);g.save();g.translate(124,163);g.lineJoin=g.lineCap='round';g.strokeStyle=color;g.lineWidth=7;
  let line=(...p)=>{g.beginPath();for(let v of p)g.lineTo(...v);g.stroke()};
  let rect=(x,y,u,v,c=color)=>edge(g,c,x,y,u,v);
  if(kind==='bowl'){
   g.fillStyle=color;g.beginPath();g.arc(0,7,57,0,PI);g.fill();rect(-30,54,60,9);
   for(let s of [-1,0,1])line([s*24,-9],[s*24+7,-23],[s*24-4,-38],[s*24+3,-50]);
   line([-62,6],[62,6])
  }else if(kind==='ping'){
   g.rotate(-.48);dot(g,'#343e54',-11,-12,41);dot(g,rust,-7,-14,38);rect(-17,20,19,49,oak);dot(g,'white',55,-17,12)
  }else if(kind==='thread'){
   g.rotate(.28);rect(-30,-40,60,82,color);for(let i=-3;i<=3;i++)rect(-31,10*i,62,2,'#fce7bf');
   rect(-41,-48,82,10,oak);rect(-41,42,82,10,oak);line([28,0],[52,4],[58,23])
  }else if(kind==='bike'){
   for(let s of [-1,1]){g.beginPath();g.arc(s*39,22,27,0,TAU);g.stroke()}
   line([-38,21],[-16,-18],[9,21],[-38,21]);line([9,21],[29,-22],[-16,-18],[-22,-32]);line([39,22],[27,-40],[39,-42])
  }else if(kind==='flower'){
   for(let n=0;n<6;n++)dot(g,color,Math.cos(n*PI/3)*31,Math.sin(n*PI/3)*31,20);
   dot(g,'#edb855',0,0,17)
  }else if(kind==='shirt'){
   g.beginPath();for(let q of [[-15,-42],[0,-30],[15,-42],[65,-12],[49,11],[33,3],[33,49],[-33,49],[-33,3],[-49,11],[-65,-12]])g.lineTo(...q);
   g.closePath();g.fillStyle=color;g.fill();rect(-33,2,66,5,milk);rect(-33,12,66,5,milk)
  }else if(kind==='book'){
   for(let s of [-1,1]){
    rect(s>0?3:-58,-40,55,86,color);for(let m=-2;m<=2;m++)rect(s>0?10:-50,12*m,40,2,milk)
   }
  }else if(kind==='key'){
   g.rotate(.8);dot(g,color,0,-24,32);dot(g,milk,0,-28,13);rect(-7,-3,14,67);rect(0,48,23,13);rect(0,25,17,9)
  }else if(kind==='cake'){
   for(let x of [-20,18]){dot(g,color,x,5,37);dot(g,'#e6a348',x,0,34);for(let j=0;j<35;j++)rect(x+r()*44-22,r()*44-22,4,2,milk)}
  }else{
   for(let s of [-1,1])for(let j=0;j<5;j++)rect(s*(42-j*8)-6,-53,12,105,j%2?rust:color);
   line([-56,-56],[56,-56]);rect(-62,-5,55,8,gold);rect(7,-5,55,8,gold)
  }
  g.restore();word(g,b,124,265,34,color,204);word(g,c,124,307,19,'#523b31',202,500);
  for(let j=0;j<49;j++)edge(g,'#7351211e',r()*w,r()*h,r()*17+1,r()*3+.6)
 }),.36);
 // A small, weathered wall map with a north arrow, drawn for the game.
 nightPaint(atlas('alleyInk',[1,2,732,302],['恒生商城','幸福小区'],(g,w,h,title,i)=>{
  const bg=i?'#226352':'#255672';edge(g,'#f3e8cb',0,0,w,h);edge(g,bg,8,8,w-16,67);
  word(g,title+'   /   街坊导览',w/2,42,38,'#fff6dd',660);
  const xs=i?[3,5,7]:[5,6],v=i?3:2;
  for(let j=0;j<v;j++){
   for(let m=0;m<xs[j];m++)edge(g,j===0?'#c48453':'#ac7052',48+j*(i?84:119),102+m*22,i?66:92,14);
  }
  if(i)edge(g,'#6e9b61',128,215,74,36);else edge(g,'#508974',281,91,44,49);
  g.strokeStyle='#af423a';g.lineWidth=6;g.beginPath();g.moveTo(24,183);g.lineTo(i?117:151,183);g.lineTo(i?117:151,257);g.stroke();
  dot(g,'#ac4133',25,183,9);word(g,'北 ↑',308,260,18,bg,53);
  for(let [m,s] of (i?['东  ·  建业南路','南  ·  健康东路','西  ·  金丰南大街']:['北  ·  健康东路','南  ·  工农东路','西  ·  金丰南大街']).entries()){
   word(g,s,511,116+54*m,27,bg,299)
  }
  word(g,'步行街巷  /  游戏示意',516,273,18,'#885136',301,500)
 }),.48)
}
// Shopfront returns used to be completely blank from the two main arches.
// Tile dado, letter board, a row of shallow windows, a downpipe and lamps.
export function shopReturns(k,b,index){
 const frontage=b.kind==='front';
 if(!frontage&&b.kind!=='row')return;
 const faceW=frontage?b.w:b.d;
 for(let s of [-1,1]){
  const a=frontage?(s>0?0:PI):s*PI/2;
  const x=b.x+(frontage?0:s*(b.w/2+.038)),z=b.z+(frontage?s*(b.d/2+.038):0);
  const {A,B,F,L,P}=planar(x,z,a),big=!frontage&&s<0&&(index===1||index===4);
  B(0,.387,.051,faceW,.724,.124,'#738581','fine');
  B(0,.795,.112,faceW,.113,.123,milk);
  B(0,3.67,.045,faceW,.166,.249,'#af9b81');
  for(let v of [-1,1]){
   const t=v*faceW*.396;
   B(t,1.948,.072,1.462,1.57,.117,'#726357');
   A('alleyAd',frontage?(index+v+12)%12:(index*2+v+13)%12,t,1.945,.14,1.124,1.514);
   L(v*(faceW*.5-.17),.076,.162,v*(faceW*.5-.17),3.968,.162,.054,'#a6ab9d');
   B(t,2.914,.181,1.674,.095,.527,ink);
   B(t,2.853,.355,1.339,.058,.062,lamp,'litDecor')
  }
  if(big){
   B(0,2.191,.133,7.425,2.197,.253,ink);
   A('alleyWay',index===1?0:1,0,2.255,.278,7.218,2.084);
   B(0,3.443,.317,7.994,.119,.831,jade);
   B(0,3.379,.655,6.192,.062,.093,lamp,'litDecor')
  }else if(frontage){
   B(0,1.993,.08,4.092,1.759,.27,oak);
   A('alleyInk',0,0,1.993,.225,3.975,1.651);
   B(0,2.962,.26,4.312,.104,.72,ink)
  }else{
   for(let v of [-1,1]){
    const u=v*1.997;
    B(u,1.973,.061,3.158,1.798,.213,ink);
    A('hdPane',index%5,u,1.975,.18,3.011,1.671);
    B(u,1.05,.155,3.28,.119,.431,milk)
   }
  }
 }
}
// A narrow paper shop opposite the school and a cooked-food window in the
// eastern passage. Both sit against existing envelopes, not in the street.
export function jianyeCorner(k,P,rows){
 alleyPaint();
 for(let n of [0,1]){
  const b=rows.filter(q=>q.kind==='lane'&&q.roof===548).sort((a,b)=>a.z-b.z)[n+1];
  const dir=n?-1:1,a=n?PI:0,z=b.z+dir*b.d*.5;
  const x=b.x;
  for(let j=-2;j<=2;j++){
   const X=x+j*b.w*.187;
   if(!n&&j===1){breakfast(k,X,z,b.w*.183);continue}
   {
    const {B,A,L}=planar(X,z,a),W=b.w*.183,H=3.83;
    A('shoprow',[14,20,16,29,15,28,25,18,22,5][5*n+j+2],0,1.879,.086,W,3.691);
    const colour=['#ab4831','#206957','#8d6237','#385674'][(j+2+n)%4];
    B(0,3.129,.223,W,.994,.4,colour);

    B(0,2.599,.748,W-.078,.108,1.58,colour);
    B(0,2.503,1.468,W-.173,.149,.088,milk);
    B(0,2.541,.954,W*.804,.033,.066,lamp,'litDecor');
    for(let t of [-1,1])B(t*W*.487,1.301,.163,.189,2.462,.303,'#cdbc9c');
   }
  }
 }
 // The west exit is identified by a low notice wall and a vertical name slab.
 const [X,Z]=P(2006.63,265.35),stone='#998069';
 k.solid(X,1.962,Z,1.21,3.856,1.18,stone,'hdStone',3.32);
 box(X,3.987,Z,1.439,.152,1.31,milk);
 box(X,4.227,Z,1.045,.352,1.005,'#d6e3d3','litDecor');
 box(X,4.458,Z,1.255,.082,1.301,ink);
 sign('幸福小区',X-.62,2.185,Z,.781,3.087,-PI/2,{vertical:true,gold:true});
 k.solid(X,1.057,Z-3.63,.496,2.092,6.311,stone,'laneChip',2.39);
 box(X,2.15,Z-3.672,.784,.136,6.338,milk);
 labelFace('alleyInk',1,X-.263,1.136,Z-3.68,4.118,1.691,-PI/2);
 const b=rows.find(q=>q.roof===5032);
 labelFace('shoprow',6,b.x+7.12,1.897,b.z-b.d/2-.061,7.922,3.642,PI);
 const [u,v]=P(2077.38,270.44);
 labelFace('alleyInk',1,u+.152,1.456,v,3.456,1.476,PI/2);
 // Additional sign at the eastern return, visible when coming from Jianye.
 const [a,bz]=P(2261.36,274.43);
 k.solid(a,1.61,bz,.29,2.899,3.672,jade);
 labelFace('alleyWay',2,a+.156,1.773,bz,3.486,1.066,PI/2);
 box(a,3.116,bz,.813,.132,4.107,ink);
 sign('幸福小区',a+.213,2.615,bz,2.254,.538,PI/2,{gold:true});
 for(const [a,b]of [[2294.42,278.02],[2286.31,287.76],[2278.06,277.71],[2304.71,287.74],[2262.77,287.41]]){
  const [x,z]=P(a,b);
  k.tree(x,z,6.241,2.651);ring(x,.089,z,.879,.879,.713,.713,'#877966','wall',0,TAU,12,1.932);ao(x,z,3.14,3.22)
 }
}
