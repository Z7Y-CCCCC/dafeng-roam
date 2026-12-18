// Hengsheng is an outdoor shopping neighbourhood, not a copy of the malls.
// Keep the long Jinfeng frontage, both west passages and the lane to the market.
import {PI,TAU,seeded,box,beam,quad,post,plane,face,strip,oval,ring,shade,ao,labelFace,sign,hip} from './siteKit.js';
import {shop,stockLibrary} from './clothMarket.js';
import {farmMarket} from './farmMarket.js';
import {chestnuts} from './streetFlavours.js';
import {alleyPaint,shopReturns} from './alleyLife.js';
import {planar,parked,scooter,bikeRow} from './streetLife.js';
import {porchLight,bush} from './homeGarden.js';
const blue='#33759d',steel='#49575b',ivory='#f0e9db',light='#fff0c0',pink='#b26047',bronze='#b79159';
function arcade(k,x,z,large){
 const a=-PI/2,{B,L,F,A,P}=planar(x,z,a),span=large?10.949:8.461,R=span*.5;
 const arch=(u)=>4.273+(large?1.96:1.175)*(1-(u/R)**2),panels=20;
 for(let s of [-1,1]){
  B(s*(R-.148),2.302,.023,.505,4.58,.651,'#255676','solid');
  B(s*(R-.142),.626,.034,.75,1.193,.823,ivory,'solid');
  B(s*(R-.142),1.228,.037,.872,.084,.919,bronze);
  B(s*(R-.148),2.886,.384,.224,2.62,.061,'#acc7c6');
  B(s*(R-.148),4.198,.029,.856,.426,1.408,ivory,'solid');
  k.wall(x,z+s*(R-.142),.851,.764,4.729);
  const [q,,p]=P(s*(R-.142),0,.493);
  plane(q,.057,p,4.829,4.37,'#fff','lowAO')
 }
 for(let j=0;j<panels;j++){
  let u=span*j/panels-R,U=span*(j+1)/panels-R,y=arch(u),Y=arch(U);
  for(let v of [-.31,.682]){
   quad([P(u,y-.514,v),P(U,Y-.514,v),P(U,Y+.517,v),P(u,y+.517,v)],j%4===0?'#3d82a5':blue,'two');
   L(u,y+.528,v,U,Y+.528,v,.073,ivory,'solid',6);
   L(u,y-.531,v,U,Y-.531,v,.067,'#d6e4e4','solid',6);
   L(u,y-.416,v+.041,U,Y-.416,v+.041,.045,light,'litDecor');
   L(u,y+.017,v+.022,u,y+.476,v+.022,.022,ivory);
   L(u,y-.369,v+.023,U,Y+.343,v+.023,.018,'#d0dfed')
  }
  quad([P(u,y+.526,-.389),P(U,Y+.526,-.389),P(U,Y+.526,.751),P(u,y+.526,.751)],'#4081a7','two');
  quad([P(u,y-.525,-.331),P(U,Y-.525,-.331),P(U,Y-.525,.69),P(u,y-.525,.69)],'#b9d1d9','two')
 }
 if(large){
  for(let i=0;i<4;i++){
   const u=(i-1.5)*1.513,y=arch(u)+1.063,label='恒生商城'[i];
   for(let j of [-1,1])L(u+j*.316,y-.866,.337,u+j*.316,y+.581,.337,.034,steel);
   sign(label,...P(u,y+.212,.761),1.361,1.298,a,{fg:'#e42a19',stroke:'#ffeed1',weight:900})
  }
  B(0,4.738,.611,5.261,.652,.181,'#274662','litWall');
  sign('金丰南大街90号',...P(0,4.751,.713),4.823,.517,a,{fg:'#f3f7ef'});
  for(let side of [-1,1]){
   const [u,,v]=P(side*3.359,0,.374);
   post(u,v,3.514,1.033,.037,steel);
   beam([u,3.572,v],[u,3.883,v],.159,.357,'#c83822','litDecor',10);
   beam([u,3.883,v],[u,4.201,v],.357,.159,'#df4b2f','litDecor',10);
   post(u,v,3.37,.246,.054,'#ffcd72','litDecor')
  }
 }else sign('恒生商城',...P(0,5.194,.798),4.425,.998,a,{fg:'#fff1cb',stroke:'#2a5d84'});
 plane(x-.673,.067,z,10.163,span+1.2,'#fff','lightCone')
}
function upper(k,b,j){
 const {x,z,w,d}=b,h=b.kind==='north'?5.12:17.76,Y=4.138,T=h-Y;
 const front=b.kind==='front',colour=front?'#efd9b9':['#eae1cf','#d1cbbe','#e6dbcc','#e6dfce'][j%4],trim=front?'#507787':j%2?'#d1a27a':'#849b96';
 box(x,Y+T*.5,z,w,T,d,colour,'laneChip',3.389);
 box(x,Y+.07,z,w+.659,.265,d+.645,'#d0c7af');
 box(x,h+.156,z,w+.448,.274,d+.438,'#e3ddcb');
 if(h<8){
  box(x,h+.367,z,w+.723,.206,d+.7,'#528493','roofTin',3.671);return
 }
 for(let s of [-1,1]){
  const X=x+s*(w*.5+.038),Z=z+s*(d*.5+.03);
  face(X,Y+T*.5,z,d-.061,T-.079,colour,'tenement0',s*PI*.5,Math.round(d/3.706)/6,4/6);
  face(x,Y+T*.5,Z,w-.091,T-.113,colour,'tenement1',s>0?0:PI,Math.round(w/3.813)/6,4/6);
  const n=Math.round((front?d:w)/7.652),S=(front?d:w)/n;
  for(let t=0;t<n;t++){
   const m=(t-(n-1)/2)*S;
   let A=front?X:x+s*m,C=front?z-s*m:Z,ang=front?s*PI*.5:s>0?0:PI;
   const {B,L,P,F}=planar(A,C,ang);
   if(front){
    B(0,T*.5+Y,.176,S-.007,T,.413,colour,'solid');
    B(-S*.5+.167,T*.5+Y,.363,.318,T,.374,ivory);
    for(let i=0;i<4;i++){
     let y=5.825+3.288*i;
     for(let q of [-1,1])labelFace(i===0||i===3?'laneArch':'hdPane',(i===0||i===3?0:6)+(j+t+(q===1?1:0)+i)%6,...P(q*S*.221,y,.403),S*.314,i===0?2.525:2.141,ang);
     B(0,y-1.222,.495,S-.182,.151,.41,trim);
     if(i===1&&t%2===0){
      B(0,y-.895,.724,S*.88,.792,1.23,ivory,'solid');
      B(0,y-.583,1.316,S*.88,.065,.126,trim)
     }
    }
   }else{
    B(-S*.5+.109,10.852,.115,.341,13.597,.347,ivory,'solid');
    for(let i=0;i<4;i++){
     const y=5.909+i*3.322;
     B(0,y+.007,.328,3.891,3.094,.793,ivory,'solid');
     B(0,y-1.08,.683,4.092,.828,.347,trim,'solid');
     B(0,y-1.52,.62,4.332,.163,1.109,ivory);
     labelFace('hdPane',i<1?(j+t)%4:5+(t+i+j)%10,...P(0,y+.366,.742),3.581,1.908,ang);
     B(0,y-.681,.906,4.086,.113,.127,ivory)
    }
   }
  }
 }
 if(front){box(x,h+.66,z,w+.063,.91,d+.05,colour);box(x,h+1.14,z,w+.664,.192,d+.653,trim)}
 else hip(x,h+.337,z,w,d,1.989,j%2?'#706963':'#745746');
 k.detail(x,z,7,88,45,()=>{
  for(let side of [-1,1]){
   const n=front?Math.round(d/7.66):Math.round(w/8.714);
   for(let i=0;i<n;i++){
    const a=(i-(n-1)/2)*(front?d:w)/n;
    const X=front?x+side*(w*.5+.347):x+a+side*2.566,Z=front?z+a:z+side*(d*.5+.343),ang=front?side*PI/2:side>0?0:PI;
    const {B,P,A}=planar(X,Z,ang);
    for(let h=0;h<4;h++){
     if((h+i+j)%3===1)continue;
     const Y=4.888+h*3.32;B(0,Y,.181,.877,.579,.534,'#dbdcce');
     A('hdBox',(i+j+h)%4,0,Y,.456,.856,.551);
     B(0,Y-.342,.218,.934,.067,.617,steel)
    }
    if(!front)post(X+side*1.133,Z,4.197,13.34,.066,'#ccc4ae','fine',5)
   }
  }
 })
}
const runs=[
 [4,5,10,6,7,8,12,5, 10,12,8,7,4,5,6,21],
 [5,6,7,20,4,12,9,8, 11,12,13,9,8,6,7,4],
 [6,7,5,4,21,22,23,4, 4,5,7,6,22,20,4,3],
 [27,14,10,8,5,9,4,3, 3,5,6,7,20,23,4,5],
 [16,17,8,10,9,11,13,12, 15,11,8,10,12,13,8,9],
 [24,16,17,27,25,1,17,0, 28,18,19,14,15,0,1,2]];
function stalls(k,b,j,lib){
 let {x,z,w,d}=b;const front=b.kind==='front',back=b.kind==='north',N=front?Math.round(d/9.41):back?Math.round(w/8.58):8;
 const W=(front?d:w)/N;
 // Each long bar has two rows of shop doors and a common, solid party wall.
 const T=(front?w:back?d:d*.5);
 for(let side of (front||back?[1]:[1,-1])){
  for(let i=0;i<N;i++){
   let t=(i-(N-1)*.5)*W;
   let id=front?[0,2,4,12,22,13,7,16,17,3,8,27,16,10,9,28,19,24,1,0][(i+(j===6?0:j===7?5:14))%20]:back?[2,29,0,30,31,1][((j-9)*3+i+3)%6]:runs[j][i+(side===1?8:0)];
   let U=x+(front?0:t),V=z+(front?t:back?0:side*d*.25);
   shop(k,b,U,V,W,T,front?-PI/2:side===1?0:PI,id,i+(j*13)+(side===1?0:4),lib,front?1.415:back?.476:1.036)
  }
 }
 if(front){
  const X=x+w*.5+.078;
  for(let i=0;i<N;i++){
   const Z=z+(i-(N-1)*.5)*W;
   labelFace('hdPane',i%5,X,2.251,Z,W*.429,1.4,PI/2);
   box(X,1.392,Z,.466,.138,W*.472,ivory,'fine');
   face(X+.051,1.324,Z+W*.338,1.6,2.481,ivory,'hdLines',PI/2);
   box(X,2.694,Z+W*.34,.687,.175,2.633,steel)
  }
 }
}
function handcart(k,x,z,a,c){
 const {B,P,L}=planar(x,z,a);
 for(let side of [-1,1]){
  const X=side*.527;
  for(let i=0;i<12;i++){
   const p=t=>[X,.335+Math.sin(t*TAU/12)*.294,.102+Math.cos(t*TAU/12)*.294];
   L(...p(i),...p(i+1),.048,'#342f29','fine',6);
   L(X,.335,.102,...p(i),.016,'#929a8e')
  }
  L(X*.931,.466,-.52,X*.931,.866,-1.462,.034,steel);
  B(X,.931,.12,.075,.463,1.58,c);
  B(0,.834,.14+side*.79,1.09,.382,.076,c)
 }
 B(0,.677,.127,1.104,.113,1.632,steel);
 for(let i=0;i<6;i++){
  const u=(i%2-.5)*.47,v=(~~(i/2)-1)*.478;
  B(u,.986,v,.439,.464,.441,i%3?'#b89059':'#ccad81');
  B(u,1.234,v,.085,.028,.41,'#f1dbba')
 }
 k.wall(x,z,Math.abs(Math.cos(a))*1.1+Math.abs(Math.sin(a))*2.11,Math.abs(Math.sin(a))*1.1+Math.abs(Math.cos(a))*2.11,1.42);
 plane(x,.056,z,2.751,4.177,'#fff','lowAO',0,-a)
}
function address(k,P){
 // A street-side stop outside the arcade; no live timetable or route claim.
 const [x,z]=P(1998.99,619.73);
 for(let i of [-1,1]){
  const v=z+i*3.23;
  post(x+.229,v,.045,2.918,.097,teal,'solid',7);k.circle(x+.229,v,.113)
 }
 k.solid(x+.36,1.548,z,.146,1.921,6.429,'#cfdfd6');
 box(x,2.971,z,2.829,.248,7.692,teal);
 box(x-1.385,2.812,z,.133,.167,7.482,light,'litDecor');
 box(x-.41,.47,z,.63,.118,4.293,'#b88854');k.wall(x-.41,z,.642,4.256,.56);
 for(let i of [-1,1])box(x-.4,.272,z+i*1.766,.475,.402,.099,steel);
 sign('恒生商城',x+.269,2.031,z,4.411,.628,-PI/2,{bg:'#246961'});
 sign('恒生商城',x+.458,1.752,z,4.468,.952,PI/2,{bg:'#1c6867'});
 sign('金丰南大街',x+.459,.98,z,2.412,.451,PI/2,{bg:'#285776'});
 for(let i of [-1,1])labelFace('laneNotice',i>0?1:2,x+.261,1.168,z+i*1.473,1.583,1.129,-PI/2);
 plane(x,.078,z,7.038,9.274,'#fff','lightCone')
}
const teal='#276460';
export function buildHengsheng(k,model){
 const {P,rows,mark,walk}=model;
 k.s.laneStores=[];k.s.standers=[];
 alleyPaint();const lib=stockLibrary();
 for(let [i,b]of rows.entries()){
  if(b.kind==='market'||b.kind==='annex')continue;
  const j=i>10?i-2:i;upper(k,b,j);stalls(k,b,j,lib);shopReturns(k,b,j)
 }
 farmMarket(k,model);chestnuts(k,P);
 arcade(k,...P(2020.44,597.92),true);
 arcade(k,...P(2019.097,695.287),false);
 address(k,P);
 // Two modest east-facing street signs lead out to the lane beside the market.
 for(let [a,b]of [[2111.46,615.86],[2112.16,682.17]]){
  const [X,Z]=P(a,b);
  for(let u of [-1,1]){post(X,Z+u*4.222,.073,4.06,.121,steel);k.circle(X,Z+u*4.222,.139)}
  box(X,4.102,Z,.566,.968,8.807,teal);box(X,4.64,Z,.821,.104,9.179,ivory);
  sign('恒生商城',X+.313,4.094,Z,4.946,.887,PI/2,{fg:'#fff4d1'});
  sign('东 出 口',X-.303,4.108,Z,3.157,.786,-PI/2,{fg:'#ffefce'})
 }
 for(let [i,z] of [551.7,587.92,611.71,644.6,677.54,711.01,745.82].entries()){
  for(let [j,x]of [2050.14,2075.37,2099.85].entries()){
   if(i===6)continue;
   const [U,V]=P(x,z);
   if((i+j)%4===1){handcart(k,U,V,(i+j)%2?PI/2:0,i%2?'#4c8981':'#aa5e3d');continue}
   if((i+j)%3===0){k.detail(U,V,1.3,69,26,()=>bikeRow(k,U,V,3,-.26,1.007));continue}
   if(j===1)continue;
   porchLight(k,U,V,4.981)
  }
 }
 for(let [i,z]of [546.74,564.39,584.72,609.07,627.119,643.9,666.24,684.75,706.51,725.327,740.22].entries()){
  let [x,v]=P(2004.63+i%2*.33,z);
  k.tree(x,v,7.876+i%4*.949,3.45+i%4*.295);
  box(x,.081,v,1.788,.152,1.837,'#aea899','walk',1.95);
  plane(x,.164,v,1.521,1.595,'#6f7455','grass',1.834);
  if(i%3===2)k.lampPost(x-2.825,v-2.13,7.2,-PI/2);
  if(i%3===1||i===6){
   let U=x+4.36,V=v-.57;k.wall(U,V,2.254,4.649,1.79);
   k.detail(U,V,1.22,135,54,()=>parked(U,V,.064,1+i,-.018,false))
  }else if(i%2===0&&i!==0)k.detail(x,v,1.6,92,29,()=>bikeRow(k,x+4.733,v,4,PI/2+.076,1.014))
 }
 for(let [i,z]of [565.83,600.63,637.27,665.1,696.84,736.98].entries()){
  const [x,v]=P(2114.236,z);
  k.tree(x,v,7.412+(i%3)*.65,3.275);
  if(i%2===0)porchLight(k,x+1.543,v+3.219,5.1)
 }
 // Strings of centre lights above pedestrian alleys. The driveable street
 // at the eastern edge is left completely clear.
 for(let [i,z]of [582.18,615.7,648.6,682.19,716.33].entries()){
  for(let x of [2056.16,2076.51,2093.72]){
   let [U,V]=P(x,z);
   for(let m of [-1,1])beam([U,5.235,V],[U+m*.688,6.205,V+m*11.15],.019,.019,'#393f3f','fine',4);
   post(U,V,4.813,.439,.033,steel,'fine',5);
   beam([U,4.693,V],[U,4.948,V],.445,.124,teal,'solid',8);
   post(U,V,4.599,.112,.283,light,'litDecor',9);
   plane(U,.056,V,12.646,12.964,'#fff','lightCone')
  }
  let [X,Z]=P(2074,z);
  k.name('恒生商城 · '+['针织与童装','服饰巷','鞋帽与箱包','窗帘布艺','家纺与床品'][i]+'（铺位示意）',X,Z,73,8.98)
 }
 k.name('恒生商城 · 西门',...P(2015.42,598),33.6,10.8);
 k.name('恒生商城 · 西侧通道',...P(2011,695.59),24.71,8.05);
 k.name('恒生商城 · 公交站',...P(1999.04,619.73),6.86,9.4);
 mark('金丰南大街 · 商城西门',2008.18,596.08,1.714,.167);
 mark('门前 · 公交站',2006.42,615.19,-2.146,.054);
 mark('恒生商城 · 童装与针织',2044.36,581.121,1.896,.063);
 mark('恒生商城 · 服饰巷',2104.17,615.19,-1.483,.085);
 mark('恒生商城 · 鞋帽箱包',2061.96,648.48,1.809,.038);
 mark('恒生商城 · 窗帘布艺',2083.39,681.17,1.16,.061);
 mark('恒生商城 · 家纺与床品',2047.8,716.61,1.89,.065);
 mark('工农东路 · 南侧店面',2085.61,746.43,-.313,.147);
 mark('通往菜场 · 东侧巷口',2116.34,615.44,-1.539,.079);
 mark('金丰路 · 西侧通道',2010.23,694.16,1.57,.171);
 mark('菜场西侧 · 海俊板栗',2120.68,537.81,-1.19,.078);
 mark('日杂铺 · 好乐多百货',2044.43,718.62,3.1,.059);
 // A few carefully chosen shop interiors, with other bays walkable.
 for(let [tag,way,id] of [['布店里 · 花布与卷帘',316,8],['小吃铺 · 笼屉',304,1],['童装店 · 衣架',318,6],['床品店 · 被褥',305,13]]){
  let b=k.s.laneStores.find(v=>v.way===616937000+way&&v.id===id);
  if(!b)throw Error('Missing market bay '+tag);
  k.mark(tag,b.x-b.dx*.916,b.z-b.dz*.916,b.yaw+.166,-.061)
 }
 for(let [i,z]of [582.19,615.733,648.57,682.334,716.47].entries()){
  walk(5,[2037.17,z+.497],[2108.873,z+.498]);
  walk(3,[2041.4,z-1.463],[2107.26,z-1.228])
 }
 walk(5,[2036.267,556.92],[2036.27,611.04],[2036.38,688.19],[2036.57,735.136]);
 walk(6,[2012.71,546.55],[2012.926,592.4],[2012.424,689.02],[2012.265,735.418]);
 walk(5,[2111.853,551.5],[2111.59,582.341],[2111.95,608.03]);
 walk(3,[2001.919,598.015],[2036.23,598.093]);
 for(let [i,b] of k.s.laneStores.entries()){
  if(i%5>0)continue;
  const X=b.x+b.dx*1.276+b.dz*1.249,Z=b.z+b.dz*1.276-b.dx*1.249;
  k.s.standers.push({x:X,z:Z,angle:b.yaw-.393,idx:(i*3)%8})
 }
}

