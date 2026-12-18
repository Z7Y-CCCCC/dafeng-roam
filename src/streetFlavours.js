// Public reporting by Dafeng Media (2023-01-12): a bun shop by the east
// opening, chestnuts beside the market, and festive goods in the mall.
// These are original counter designs. The exact bays are not documented.
import {T,PI,TAU,F,sim,canvas,mats,shade,seeded,atlas,nightPaint,sign,box,quad,beam,post,oval,ring,plane,labelFace} from './siteKit.js';
import {planar} from './streetLife.js';
const warm='#ffefc4',scarlet='#a33424',deep='#6b2c20',lacquer='#8f3728',honey='#d29449',bamboo='#dfae68',oak='#8f5835',metal='#a2aba6',shadow='#37423c';
function art(){
 if(mats.dfFood)return;
 const labels=[
  ['现蒸包子','现包现蒸','包子  ·  馒头  ·  来料加工',scarlet],
  ['现炒板栗','炒货','现炒板栗   瓜子花生   干果蜜饯','#773722'],
  ['年货日杂','百货','灯笼   对联   中国结','#ad3025']
 ];
 nightPaint(atlas('dfFood',[1,3,976,196],labels,(g,w,h,[name,tag,note,c],i)=>{
  g.fillStyle=c;g.fillRect(0,0,w,h);
  for(let j=0;j<w;j+=6){g.fillStyle='#ffecd40a';g.fillRect(j,0,1,h)}
  g.lineWidth=2.87;g.strokeStyle='#efd197';g.strokeRect(8,8,w-16,h-16);
  g.strokeStyle='#e3a35e';g.lineWidth=1.27;g.strokeRect(14,14,w-28,h-28);
  g.strokeStyle='#f6d59a';g.lineWidth=3;g.beginPath();g.arc(102,97,61,0,TAU);g.stroke();
  g.fillStyle='#ffe3a4';g.font='bold '+(i?39:26)+'px '+F;g.fillText(tag,102,96,106);
  g.font='bold 98px KaiTi,'+F;g.shadowColor='#401e14b3';g.shadowOffsetY=5;
  g.fillStyle='#ffedb1';g.fillText(name.split('').join(' '),548,77,735);g.shadowOffsetY=0;
  g.font='500 26px '+F;g.fillStyle='#ffebc7';g.fillText(note,549,152,680);
  for(let x of [217,839])g.fillRect(x,150,44,2)
 }),.8);
 nightPaint(atlas('dfRecipe',[3,1,293,415],[
  ['蒸 包 子','萝卜丝','豆 沙','雪 菜','可来料加工'],
  ['五香炒货','现炒板栗','瓜子花生','核桃红枣','称重零售'],
  ['好 日 子','红灯笼','中国结','福字春联','喜庆用品']
 ],(g,w,h,lines,i)=>{
  g.fillStyle='#fae9bd';g.fillRect(0,0,w,h);g.strokeStyle='#982f23';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16);
  g.fillStyle='#982f23';g.fillRect(14,14,w-28,79);g.fillStyle='#fff1cd';g.font='bold 51px KaiTi,'+F;g.fillText(lines[0],w/2,55,241);
  for(let j=1;j<=3;j++){
   const y=64+j*73;g.fillStyle=i===1?'#602b1e':'#493827';g.font='bold 44px KaiTi,'+F;g.fillText(lines[j],w/2,y,224);
   g.fillStyle='#b89055';g.fillRect(34,y+35,w-68,1.5)
  }
  g.fillStyle='#a73223';g.font='bold 32px '+F;g.fillText(lines[4],w/2,365,235)
 }),.48);
 nightPaint(atlas('dfPaper',[4,1,105,544],['岁岁平安福满门','家家和美春常在','生意兴隆通四海','财源广进达三江'],(g,w,h,t)=>{
  g.fillStyle='#b51716';g.fillRect(0,0,w,h);g.strokeStyle='#e8a32d';g.lineWidth=2.5;g.strokeRect(5,6,w-10,h-12);
  for(let i=0;i<t.length;i++){
   g.fillStyle='#ffdd7f';g.font='bold 66px KaiTi,'+F;g.fillText(t[i],w/2,51+i*73,83)
  }
 }),.78)
}
function steam(k,x,z,y,width){
 // Billboards share one texture and are only submitted close to a counter.
 const fog=canvas(96,96,(g,w,h)=>{
  const b=g.createRadialGradient(48,47,0,48,47,47);
  b.addColorStop(0,'#fff9e3ed');b.addColorStop(.32,'#fff9e387');b.addColorStop(.73,'#fff9e316');b.addColorStop(1,'#ffffff00');
  g.fillStyle=b;g.fillRect(0,0,w,h)
 });
 const tex=new T.CanvasTexture(fog),group=k.detail(x,z,y,29,10,()=>{}),puffs=[];
 for(let j=0;j<9;j++){
  const m=new T.SpriteMaterial({map:tex,depthWrite:false,transparent:true,opacity:.16});
  let sp=new T.Sprite(m);group.add(sp);puffs.push(sp)
 }
 k.tick((t,player)=>{
  if(!group.visible)return;
  const d=Math.hypot(player.x-x,player.z-z);
  for(let [j,p]of puffs.entries()){
   const f=(t*(.381+.031*(j%4))+j*.382)%1,a=j*2.45+t*1.347;
   const R=width*(.39+f*.937);
   p.position.set(x+.163*f+.094*Math.sin(a),y+f*1.277,z+.057*Math.cos(a*1.33));
   p.material.opacity=(sim.night?.037:.122)*Math.pow(Math.sin(f*PI),1.04)*Math.max(0,Math.min(1,(25-d)*.125));
   p.scale.set(R,R*1.475,1);p.material.rotation=a*.156
  }
 })
}
function bun(x,z,y,r){
 let P=(i,h,d)=>[x+r*d*Math.cos(i*TAU/12+h*.436),y+r*h,z+r*d*Math.sin(i*TAU/12+h*.436)];
 let v=[[0,.611],[.31,.978],[.784,.889],[1.173,.337],[1.242,.078]];
 for(let j=0;j<v.length-1;j++)for(let i=0;i<12;i++){
  const [h,d]=v[j],[H,D]=v[j+1],f=j>0?(i%2?.899:1.066):1,G=j+1>0?(i%2?.899:1.066):1;
  quad([P(i,h,d*f),P(i,H,D*G),P(i+1,H,D*(i%2?1.066:.899)),P(i+1,h,d*(j>0?(i%2?1.066:.899):1))],
    shade('#fff1d2',(.8+j*.146)*(i%2?.97:1.04)),'litWall')
 }
 oval(x,y+r*1.242,z,.111*r,.111*r,'#be8a51','fine',7)
}
function baskets(x,z,h,n,open){
 for(let j=0;j<n;j++){
  const y=h+j*.149;
  post(x,z,y,.151,.343,j%2?bamboo:'#e6b972','litWall',24);
  for(let v of [.012,.127])post(x,z,y+v,.016,.347,oak,'litWall',24);
  for(let a of [0,PI/2,PI,PI*1.5])post(x+.341*Math.sin(a),z+.341*Math.cos(a),y,.141,.014,honey,'litWall',5)
 }
 const y=h+n*.149;
 oval(x,y,z,.344,.344,open?'#987146':bamboo,'litWall',26);
 ring(x,y+.008,z,.345,.345,.321,.321,'#f3d28b','litWall',0,TAU,24);
 if(open){
  for(let j=0;j<8;j++)bun(x+.22*Math.cos(j*TAU/8),z+.216*Math.sin(j*TAU/8),y+.009,.087);
  bun(x,z,y+.006,.116)
 }else{
  for(let q=-4;q<=4;q++)box(x,y+.007,z+q*.063,Math.sqrt(.302**2-(q*.063)**2)*2,.009,.042,'#d8a45e','fine');
  for(let p of [-1,1])box(x+.083*p,y+.034,z,.039,.073,.052,oak);
  box(x,y+.078,z,.204,.028,.056,honey)
 }
 return y
}
export function breakfast(k,x,z,w){
 art();const {B,A,L}=planar(x,z);
 B(0,1.871,.208,w,3.716,.412,'#d4bc8c','litWall');
 B(0,1.687,.426,w-.306,2.685,.164,'#3d4643');
 B(0,3.554,.431,w+.016,1.124,.337,deep,'solid');
 B(0,2.857,.424,w,.281,.315,deep,'solid');
 B(0,2.973,.604,w+.025,.034,.031,honey);
 A('dfFood',0,0,3.558,.616,w-.134,1.045);
 B(0,2.648,.893,w+.28,.109,1.732,scarlet);
 for(let i=-9;i<=9;i++)B(i*w/19,2.592,1.754,w/19+.006,.235,.048,i%2?scarlet:'#f6d496','litWall');
 B(0,2.537,1.541,w-.456,.062,.101,'#fff0c0','litDecor');
 B(0,.533,.854,w-.27,1.054,1.36,'#bc7445','litWall');
 B(0,1.034,.971,w-.215,.091,1.269,metal,'litWall');
 for(let i=-4;i<=4;i++)B(i*w/9,.506,1.533,.034,.91,.032,'#864124');
 for(let m of [-1,1]){
  B(m*(w*.5-.126),1.494,.537,.232,2.924,.362,'#e3ca96');
  L(m*w*.468,2.021,.529,m*w*.468,2.638,1.725,.037,shadow);
  B(m*w*.333,1.85,.562,1.03,1.383,.075,oak);A('dfRecipe',0,m*w*.333,1.852,.608,.98,1.331)
 }
 k.detail(x,z,1.48,56,16,()=>{
  baskets(x-2.1,z+1.016,1.081,5,false);baskets(x-1.307,z+1.016,1.081,3,true);baskets(x-.515,z+1.025,1.081,1,true);
  baskets(x+1.447,z+1.036,1.081,7,false);baskets(x+2.181,z+1.042,1.081,5,false);
  post(x+.558,z+1.012,1.085,.534,.361,'#bbc3bd','litWall',22);
  post(x+.558,z+1.012,1.617,.035,.394,'#dbded6','litWall',22);
  oval(x+.558,1.654,z+1.012,.389,.389,'#dde0d3','litWall',22);
  post(x+.558,z+1.012,1.656,.076,.083,shadow,'fine',9);
  for(let i of [-1,1])B(.558+i*.379,1.46,1.012,.135,.082,.169,shadow);
  for(let i=0;i<9;i++)B(3.073+Math.sin(i)*.016,1.092+.024*i,1.07,.522,.024,.396,i%2?warm:bamboo)
 });
 steam(k,x-.526,z+1.042,1.306,.62);steam(k,x-1.307,z+1.031,1.71,.591);
 k.wall(x,z+.773,w,1.56,2.725);plane(x,.066,z+1.041,w+2.193,4.632,'#fff','lowAO');
 k.name('随缘早餐店 · 报道场景，铺位示意',x,z+3.537,w+.51,6.36)
}
function nut(x,y,z,r,c,t){
 const H=r*(1.14+.259*t);
 beam([x,y,z],[x,y+H*.47,z],r*.811,r,c,'litWall',6);
 beam([x,y+H*.47,z],[x+r*.18,y+H,z],r,r*.217,shade(c,1.174),'litWall',6);
 oval(x+r*.18,y+H,z,r*.263,r*.221,'#e3be8b','litWall',6)
}
export function chestnuts(k,P){
 art();
 const [x,z]=P(2114,535.19),a=PI/2,{P:at,B,A,L}=planar(x,z,a),w=8.28;
 B(0,1.96,.486,w,3.891,.857,'#764639','solid');
 B(0,1.76,.918,w-.231,2.891,.137,'#383d37');
 B(0,3.586,.834,w+.131,1.282,.527,deep,'solid');
 B(0,2.836,.817,w+.114,.228,.512,deep,'solid');
 B(0,2.926,1.076,w+.144,.039,.06,honey);
 A('dfFood',1,0,3.583,1.108,w-.043,1.222);
 B(0,2.7,1.281,w+.192,.116,1.862,'#ae502c','litWall');
 B(0,2.607,2.184,w+.19,.166,.136,deep);
 B(0,2.552,2.111,w-.488,.057,.087,'#fff0bf','litDecor');
 for(let s of [-1,1]){
  const U=s*(w/2-.119);B(U,1.404,1.056,.212,2.851,.363,oak);
  L(U,1.613,1.097,U,2.65,2.158,.039,honey)
 }
 B(.457,.561,1.389,w-1.213,.981,.966,'#ae5e36','litWall');
 B(.495,1.066,1.46,w-1.144,.092,1.132,'#efd3a3');
 B(.495,.815,1.882,w-1.335,.069,.154,'#532c23');
 for(let i=0;i<5;i++){
  const X=-.517+i*.944,Y=1.102;
  B(X,Y,1.496,.917,.183,.946,oak);
  B(X,Y+.112,1.5,.839,.057,.861,['#71351e','#b58b59','#693b34','#b78342','#754829'][i]);
  sign(['板栗','花生','红枣','瓜子','核桃'][i],...at(X,.885,2.057),.5,.232,a,{bg:'#f5ce80',fg:'#773224'})
 }
 for(let h=0;h<2;h++){
  B(1.468,1.637+.532*h,1.093,4.73,.045,.289,'#daaf68');
  for(let i=-4;i<5;i++){
   const u=1.447+i*.469,H=1.855+h*.532;
   B(u,H,1.09,.253,.373,.233,i%3?'#aa3525':'#edc784','litWall');
   B(u,H,1.224,.19,.177,.021,'#edc784');B(u,H+.021,1.239,.116,.038,.016,'#9c4526')
  }
 }
 B(-3.51,1.78,1.067,.943,1.251,.237,honey);A('dfRecipe',1,-3.506,1.79,1.2,.899,1.186);
 B(-2.068,.597,1.412,1.655,1.091,1.106,metal,'litWall');
 B(-2.068,.639,1.986,1.422,.565,.067,'#4c595a');
 B(-2.068,.682,2.027,.868,.309,.027,lacquer);
 sign('现炒',...at(-2.068,.69,2.049),.599,.25,a,{fg:warm});
 const [u,,v]=at(-2.068,1.196,1.423);
 post(u,v,1.105,.158,.594,'#555959','litWall',25);
 oval(u,1.264,v,.583,.583,'#432e29','litWall',25);ring(u,1.267,v,.598,.598,.548,.548,'#e2dbcc','litWall',0,TAU,28);
 k.detail(x,z,1.219,38,10,()=>{
  let r=seeded(5607);
  for(let j=0;j<5;j++)for(let i=-4;i<=4;i++)for(let l=-4;l<=4;l++){
   const X=-.517+j*.944+i*.087+.019*(r()-.5),H=1.242+Math.max(0,1-Math.hypot(i,l)*.211)*.115+.021*r();
   nut(...at(X,H,1.496+l*.085+.026*(r()-.5)),.055,shade(['#793c21','#ddb37b','#992c22','#aa843b','#9f6a3b'][j],.694+r()*.623),r())
  }
  for(let i=0;i<106;i++){
   const a=i*2.4,R=.49*Math.sqrt(i/106);
   nut(u+R*Math.sin(a),1.262+.082*(1-R*2),v+R*Math.cos(a),.059,shade('#7d3e26',.711+r()*.516),r())
  }
 });
 const fork=k.detail(u,v,1.321,37,13,()=>{
  post(0,0,0,.186,.053,'#6c7472','fine',8);
  box(0,.138,0,.94,.039,.063,'#aba79e','fine');
  for(let s of [-1,1])box(s*.411,.071,0,.135,.163,.058,shadow)
 });
 fork.position.set(u,1.315,v);k.tick(t=>{fork.rotation.y=t*1.139});
 steam(k,u-.064,v,1.418,.765);
 k.wall(x+1.113,z,2.239,w+.07,2.726);
 plane(x+1.07,.074,z,5.402,w+2.166,'#fff','lowAO');
 k.name('海俊板栗 · 报道场景，铺位示意',x+4.152,z,5.735,w+.5)
}
function lantern(x,z,Y,r){
 const shades=['#a72016','#d92d17','#e84a1a','#d93118','#992316'];
 for(let j=0;j<5;j++){
  let y=Y+r*(j*.36-.9);
  beam([x,y,z],[x,y+.36*r,z],r*[.59,.89,1,1,.89][j],r*[.89,1,1,.89,.59][j],shades[j],'litDecor',14)
 }
 for(let m of [-1,1])post(x,z,Y+.896*m*r-.031,.072,.61*r,'#f2be56','litDecor',14);
 for(let j=0;j<9;j++){
  const a=j*TAU/9;
  for(let i of [-1,1])beam([x+r*Math.cos(a),Y,z+r*Math.sin(a)],[x+.592*r*Math.cos(a),Y+i*.88*r,z+.592*r*Math.sin(a)],.007,.006,honey,'fine',4)
 }
 post(x,z,Y-1.78*r,.804*r,.066*r,'#eba340','litDecor',6)
}
export function redPaper(k,p,w,v){
 art();const {A,B,L,P}=p;
 B(0,2.765,v+.618,7.083,.061,.071,oak);
 for(const side of [-1,1]){
  L(3.42*side,2.761,v+.616,3.42*side,2.941,v+.201,.036,honey);
  L(3.377*side,3.316,-v+1.864,3.377*side,3.882,-v+1.864,.019,honey);
  L(1.879*side,3.316,-v+1.864,1.879*side,3.882,-v+1.864,.019,honey);
  B(2.634*side,3.331,-v+1.864,1.647,.053,.079,oak)
 }
 B(0,3.44,v+.233,w-.117,1.158,.103,deep);A('dfFood',2,0,3.44,v+.293,w-.154,1.117);
 B(0,2.974,-v+.764,4.763,.762,.121,deep);A('dfFood',2,0,2.956,-v+.832,4.741,.731);
 for(let s of [-1,1]){
  B(s*1.624,1.536,v+.15,.322,2.051,.122,deep);
  A('dfPaper',s===1?0:1,s*1.624,1.536,v+.217,.311,2.014);
  B(s*3.768,1.63,v+.187,.781,1.158,.123,'#812322');
  A('dfRecipe',2,s*3.768,1.636,v+.255,.751,1.11);
  for(let i=0;i<3;i++){
   const U=s*(1.929+i*.754),H=2.053-(i%2)*.272,T=v+.618;
   L(U,H+.165,T,U,2.749,T,.014,honey);
   const [x,,z]=P(U,H,T);lantern(x,z,H,.269)
  }
  for(let i=0;i<3;i++){
   const u=s*(1.892+.746*i),h=1.241,T=-v+1.864;
   L(u,1.501,T,u,3.32,T,.021,honey);
   const [x,,z]=P(u,h,T);for(let j=0;j<2;j++)lantern(x,z,1.438+j*.84,.281)
  }
 }
 B(0,2.866,-v+1.778,1.918,.058,.173,oak);
 for(let s of [-1,1])L(.777*s,2.872,-v+1.778,.777*s,3.882,-v+1.778,.022,honey);
 for(let j=-1;j<=1;j++){
  const X=j*.54;
  B(X,1.848,-v+1.773,.423,2.003,.121,scarlet);
  A('dfPaper',j+2,X,1.848,-v+1.84,.391,1.992)
 }
}
