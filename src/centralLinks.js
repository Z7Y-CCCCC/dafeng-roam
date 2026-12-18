// 大新南路: E840 / E839. See civic/centralLinks for the direction-by-
// direction review. This is geometry and local canvas work only, no photos.
import {mats,material,canvas,grain,quad,face,post,strip,plane,oval,ring,beam} from './gfx.js';
import {PI,TAU,seeded,slope} from './layout.js';
import {planar,parked,scooter} from './streetLife.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {customFronts} from './civicPlaces.js';
import {register,bin,onRoad,wet,siteAt} from './town.js';
import {livingTree} from './foliage.js';
import {pavementHeight} from './kerbs.js';
import {centralLinksBlocks,linkPoint as pt,linkMove as mv,linkBox as rect,linkFaces,centralHealthJunction} from './centralLinksPlan.js';

const both=[-1,1],ivory='#eee9db',W='#fff',glint='#beb8ae',steel='#656568',graphite='#272d31',ink='#24282b',wire='#232021',red='#b22827',jade='#265141',blue='#245285',copper='#61473a';
const ctx=o=>planar(o.x,o.z,-o.a);
function pad(o,u,v,w,d,y,col,m='base',t=0){
 const q=mv(o,u,v);plane(q.x,y,q.z,w,d,col,m,t,q.a)
}
function wall(o,u,y,v,w,h,col,m='fine',a=1,b=1,turn=0){
 const q=mv(o,u,v,turn);face(q.x,y,q.z,w,h,col,m,-q.a,a,b)
}
function tile(o,u,y,v,w,h,d,col,m='clAsh',tile=2.97){
 const {P}=ctx(o),Q=(i,j,k)=>P(u+i*w/2,y+j*h/2,v+k*d/2);
 const draw=(r,width,depth)=>quad(r,col,m,[0,0,width/tile,0,width/tile,depth/tile,0,depth/tile]);
 for(const s of both){
  draw([Q(-s,-1,s),Q(s,-1,s),Q(s,1,s),Q(-s,1,s)],w,h);
  draw([Q(s,-1,s),Q(s,-1,-s),Q(s,1,-s),Q(s,1,s)],d,h)
 }
 draw([Q(-1,1,1),Q(1,1,1),Q(1,1,-1),Q(-1,1,-1)],w,d)
}
export function paint(){
 if(mats.clAsh)return;
 const R=seeded(597172);
 nightPaint(material('clCup',canvas(8,8,(g,w,h)=>{g.fillStyle='#fff3d6';g.fillRect(0,0,w,h)})),.84);
 const draw=(name,w,h,cb,opts={})=>material(name,canvas(w,h,(g,w,h)=>{
  const r=(x,y,W,H,f)=>{g.fillStyle=f;g.fillRect(x,y,W,H)};
  const grad=(x,y,X,Y,...c)=>{const k=g.createLinearGradient(x,y,X,Y);c.forEach((s,i)=>k.addColorStop(i/(c.length-1),s));return k};
  cb(r,grad,g,w,h);grain(g,w,h,7,R)
 },true),opts);
 for(const [name,n,m]of [['clAsh',4,7],['clFine',12,24],['clRib',24,2]]){
  draw(name,276,276,(r,G,g,w,h)=>{
   r(0,0,w,h,'#aca8a2');
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=w/n,b=h/m,x=i*a,y=j*b,q=228+~~(R()*22);
    r(x+.51,y+.46,a-1,b-1,'rgb('+q+','+q+','+(q-2)+')');
    r(x+.8,y+.7,a-1,.75,'#ffffffae');r(x+.4,y+b-1.44,a-1,.76,'#5c523c39')
   }
   for(let i=0;i<87;i++)r(w*R(),R()*h,.65+R()*3,2+35*R(),'#4234250b')
  })
 }
 draw('clMetal',288,350,(r,G,g,w,h)=>{
  r(0,0,w,h,G(0,0,0,h,'#55565b','#b9b7b2','#9c9c9b','#807e7a'));
  for(let y=0;y<h;y+=6.87){r(0,y,w,1,'#3b3b3c78');r(0,y+1,w,.98,'#faf8ed68')}
  for(let x of [8,w-11])r(x,0,2,h,'#423f3865');
  for(let i=0;i<45;i++){r(R()*w,h-R()*44,R()*3,R()*38,'#4931221f')}
 });
 draw('clLines',256,256,(r,G,g,w,h)=>{
  r(0,0,w,h,'#8b7971');for(let j=0;j<12;j++)for(let i=-1;i<6;i++){
   const x=i*42.66+(j%2)*21.34,y=j*21.333;
   r(x+.52,y+.51,41.7,20.1,R()>.5?'#895f55':R()>.31?'#87594e':'#765047');r(x+.4,y+.37,41.37,.78,'#e7d4c855')
  }
 });
 draw('clAC',128,88,(r,G,g,w,h)=>{
  r(0,0,w,h,'#c7c2b7');r(4,4,83,80,'#aaa8a0');r(91,13,31,12,blue);r(96,17,19,3,W);
  g.fillStyle='#454748';g.beginPath();g.arc(45,44,36,0,TAU);g.fill();
  for(let j=0;j<4;j++){g.save();g.translate(45,44);g.rotate(j*PI/2+.6);g.beginPath();g.ellipse(19,1,17,8,.55,0,TAU);g.fillStyle='#737576';g.fill();g.restore()}
  for(let j=5;j<39;j+=3){g.beginPath();g.arc(45,44,j,0,TAU);g.strokeStyle='#d7d5ce';g.lineWidth=1;g.stroke()}
  for(let i=0;i<3;i++)r(93,51+i*4,25,1.7,'#737672')
 });
 for(const [name,k]of [['clOld',0],['clBright',1],['clOffice',2],['clDim',3]]){
  nightPaint(draw(name,300,192,(r,G,g,w,h)=>{
   const a=k===2,b=k===1,d=k===3;
   r(0,0,w,h,G(0,0,28,h,...(a?['#859bad','#5f7c92','#495861','#2e4248']:b?['#aab4bb','#879398','#7e8181','#536163']:d?['#3c4854','#495a65','#38434c','#252e34']:['#768993','#687780','#4f5659','#3c464d'])));
   for(let i=0;i<15;i++){
    const x=i*24-7,y=80-45*R(),c='#252c342c';r(x,y,25,h-y,c);
    for(let j=0;j<3;j++)r(x+5,y+7+21*j,12,11,'#111f2a26')
   }
   if(!a&&!d){
    for(const s of [0,1]){
     const v=21+R()*35;
     for(let x=0;x<Math.ceil(v);x+=6)r(s?w-x-6:x,3,7,h-7,x%12?'#dad5c262':'#ded9c58a')
    }
   }
   const C=k?'#acaaa3':'#777b78';
   for(const x of [0,a?75:94,a?150:193,...(a?[225]:[]),w-6]){r(x,0,6,h,'#33373b');r(x+1,0,3.3,h,C)}
   for(const y of [0,k===3?48:39,h-6]){r(0,y,w,6,'#252b2e');r(0,y+1.1,w,2.8,C)}
   r(0,0,w,24,G(0,0,0,24,'#2118115b','#21181100'));
   for(let i=0;i<46;i++)r(R()*w,h*R(),R()*2,2+14*R(),'#fff8e509')
  }),.68,true)
 }
 // Off-axis views reveal very different stock and shop depths. Cloth, food,
 // paint, machine tools, glass doors, dark vestibules and a pharmacy are
 // separate painted bays; they never reuse a generic bookcase as an interior.
 const ways=['bearings','groceries','drug','bakery','textile','handtools','clothes','glazing','paint','electrical','phone','goose','wool','fishing','meal','hotel'];
 nightPaint(atlas('clTrade',[4,8,416,284],Array.from({length:32},(_,j)=>ways[j%16]+(j<16?'A':'B')),(g,w,h,k,j)=>{
  const style=j%16,e=j>=16,S=seeded(7715+j*731),pick=a=>a[~~(S()*a.length)];
  const r=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const poly=(p,c)=>{g.fillStyle=c;g.beginPath();for(const [x,y]of p)g.lineTo(x,y);g.closePath();g.fill()};
  const grad=(x,y,X,Y,...cs)=>{const C=g.createLinearGradient(x,y,X,Y);cs.forEach((c,i)=>C.addColorStop(i/(cs.length-1),c));return C};
  const dot=(x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fillStyle=c;g.fill()};
  const shadow=(x,y,W,H)=>r(x,y,W,H,grad(x,y,x+W,y,'#130f0c7d','#100c0a25','#0b0a0850'));
  const round=(x,y,W,H,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,W,H,Math.min(H/2,7));g.fill()};
  const tube=(x,y,X,Y,sz,c)=>{g.strokeStyle=c;g.lineWidth=sz;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()};
  const open=[0,1,5,8,9,13].includes(style),warm=[3,4,6,11,14,15].includes(style),deep=style===15||style===7;
  const lamp=warm?'#ffe1a8':style===2?'#dfffee':'#d3e3e5',metal=['#647071','#88928f','#adaba1','#607575'],goods=['#986040','#82644c','#757d75','#463f35','#76604f','#8a5246','#6a4344','#74716d'];
  r(0,0,w,h,grad(0,0,0,h,'#151719',warm?'#3e3026':'#293537','#181d20','#383b38'));
  // Receding tile floor and reflected ceiling tubes.
  poly([[0,h],[95,190],[330,190],[w,h]],grad(0,190,0,h,'#3c3934',warm?'#978678':'#6a7070'));
  for(let i=-7;i<=7;i++)tube(208+i*33,191,208+i*86,h,1.2,'#29252572');
  for(let y of [196,211,235,274])r(0,y,w,1.5,'#23232773');
  poly([[0,22],[w,22],[334,82],[87,82]],grad(0,23,0,79,'#5f615c','#353632'));
  for(let x of [46,173,312]){
   const end=x+(212-x)*.36; tube(x,30,end,71,3.1,lamp);tube(x,30,end,71,8,warm?'#ffdd9c15':'#f2ffff17')
  }
  const y0=style===2?62:76;
  function stocked(x,W,col,sh=0){
   r(x,y0-9,W,154+sh,'#282c29');
   for(let j=0;j<5;j++){
    let y=y0+(j+1)*27;
    for(let u=x;u<x+W-5;){
     let width=4+S()*11,H=9+S()*16;
     r(u,y-H,width-1,H,pick(col));r(u+1,y-H*.71,width-3,4.3,'#f0efe05a');u+=width
    }
    r(x,y,W,2.9,'#c7c3ae');r(x,y+3,W,3,'#151719')
   }
   shadow(x,y0-8,W,154+sh)
  }
  if(!deep){stocked(87,241,style===2?['#97ac93','#c6c3a6','#88a9a5','#d7d8ce']:goods)}
  else{
   r(83,67,250,141,'#11191d');r(112,73,192,126,'#253035');
   r(141,96,134,97,grad(0,96,0,194,'#5a6d75','#39484a','#69665b'));
   for(let i=0;i<3;i++){r(139+i*47,86,6,118,'#252d31');r(133+i*47,128,57,4,'#272c2d')}
   r(107,193,200,7,'#797773')
  }
  for(const s of [-1,1]){
   const x=s<0?-26:w-126,op=s<0?23:w-103;
   const C=style===2?['#c5d1bd','#829e8b','#ced1bb','#769789']:goods;
   if(style===0){
    r(x,46,148,191,'#262b2b');
    for(let y of [77,118,159,200]){
     r(x+2,y+18,149,4,'#736352');r(x,y+22,149,5,'#16161a');
     for(let i=0;i<5;i++){const a=x+15+29*i,R=10+S()*4;dot(a,y,R,R,pick(metal));dot(a-1,y,R-3,R-3,'#383e3f');dot(a+1,y,R-6,R-6,'#adaba0');dot(a,y,R-8,R-8,'#252a2d')}
    }
    for(let i=0;i<4;i++){let p=op+i*21;for(let y=253;y>223-i*7;y-=8){r(p,y,20,6,i%2?'#92724a':'#6c4144');r(p+2,y,10,2,'#ded2bc')}}
   }else if(style===1||style===2){
    stocked(x,137,C);r(x,212,142,46,style===2?'#829481':'#635242');
    for(let j=0;j<20;j++){let u=x+S()*124,y=190+S()*16;r(u,y,8,17,pick(C));r(u+1,y-2,6,4,'#bba570')}
    if(style===2){r(x+5,65,135,8,'#52a88a');r(x+5,119,135,4,'#73a780')}
   }else if(style===3||style===11||style===14){
    const tile=style===11,meal=style===14;
    r(x,47,149,108,tile?'#a13d2e':meal?'#694333':'#31271f');
    for(let t=0;t<5;t++)r(x+7+t*28,52,2,99,'#1e1e168c');
    r(x,144,162,108,grad(0,144,0,252,'#524336','#503521','#2d2926'));
    for(let n=0;n<(meal?1:3);n++){
     let y=161+n*28;r(x,y+7,166,4,'#bf9562');
     for(let a=0;a<7;a++){
      let u=x+9+a*22;dot(u,y+4,12,4,'#bcab95');dot(u,y+1,10,6,tile?pick(['#8d5c34','#9b693e','#c5a267']):pick(['#cb9545','#8b5f3a','#d8a758']));
      r(u-5,y-2,11,1.8,'#fae3b69a')
     }
    }
    for(let a=0;a<2;a++){let u=x+37+a*75;tube(u,27,u,80,1.4,'#2c231e');dot(u,82,13,9,'#c89751');dot(u,86,10,4,'#f3d98d')}
    if(meal){r(x+4,170,112,7,'#98643e');r(x+39,177,6,81,'#322920');for(let i=0;i<2;i++){r(x+i*74,212,34,5,'#87513b');r(x+2+i*74,216,4,37,'#80402b')}}
   }else if(style===4||style===12){
    for(let i=0;i<3;i++){
     const u=x+i*49;
     for(let n=0;n<8+(i===2?3:1);n++){
      const y=241-n*16,c=pick(['#8f3745','#86776e','#914833','#bf8069','#739197','#8a6d54','#9d815e']);
      if(style===4){round(u+S()*3,y,46,14,c);r(u+10,y+3,25,2,'#dccab38a')}
      else for(let j=0;j<3;j++){dot(u+8+j*15,y,7.9,7.4,c);dot(u+7+j*15,y,3.8,6.6,'#cfae924a')}
     }
    }
    r(x,62,146,7,'#8f7562');r(x+4,68,140,12,'#221a1947')
   }else if(style===5||style===13){
    r(x,44,144,184,'#564940');
    for(let i=0;i<11;i++){
      const u=x+i*13+4,H=26+S()*23;
      if(style===13){tube(u,234,u+(S()-.5)*31,49+S()*37,3.5,pick(metal));dot(u,197,6,5,'#b8924c')}
      else for(let n of [0,1,2]){const y=59+n*54;tube(u,y,u,y+H,3,pick(metal));round(u-3,y+H-12,7,15,i%3?'#9f5529':'#315862');tube(u-4,y+2,u+4,y+2,4,'#adb3ac')}
    }
    r(x,223,151,28,'#4b585b');r(x,223,152,3,'#acac99')
   }else if(style===6){
    tube(x,78,x+152,78,5,'#7b776c');
    for(let i=0;i<7;i++){
     const u=x+i*19+5,y=85+S()*11;let c=pick(goods);
     tube(u+12,76,u+12,y,1.3,'#dfddd2');poly([[u,y],[u+21,y],[u+30,y+26],[u+20,y+32],[u+20,206],[u+1,202],[u-4,y+36],[u-8,y+28]],c)
    }
   }else if(style===8||style===9){
    r(x,74,149,183,'#2a2927');
    if(style===8)for(let i=0;i<4;i++)for(let t=0;t<4;t++){let u=x+i*36,y=224-t*36;round(u,y,34,33,pick(['#b28245','#704a44','#5e8381','#949d85']));r(u+.5,y,33,5,'#bbb7a8');r(u+5,y+11,24,10,'#ded0b6')}
    else for(let i=0;i<4;i++)for(let t=0;t<4;t++){let u=x+i*36+19,y=227-t*43;for(let R=15;R>6;R-=3){g.strokeStyle=i%2?'#a67b52':'#686b65';g.lineWidth=2;g.beginPath();g.arc(u,y,R,0,TAU);g.stroke()}}
   }else if(style===10){
    r(x,43,141,159,'#445c68');
    for(let i=0;i<7;i++)for(let t=0;t<5;t++){const u=x+i*19+8,y=57+t*29;round(u,y,14,25,pick(metal));r(u+2,y+3,10,17,'#2c3940')}
    r(x,196,145,51,'#acb3ae');r(x,199,146,4,'#ecece1')
   }
   shadow(x,40,142,220)
  }
  if(open&&e){r(2,31,105,224,grad(2,31,107,31,'#1b1e22b5','#12202408'));r(318,31,94,219,'#1d242530')}
  if(!open||S()>.62){
   r(0,0,w,h,grad(0,0,w*.53,h,'#a9c9da21','#acc9d743','#7e94a624','#152d4229'));
   for(let x=-15;x<w;x+=57){
    let y=68+S()*47;r(x,y,57,91,'#b6cad138');
    for(let k=0;k<3;k++)r(x+6,y+11+k*23,34,14,'#17304531')
   }
   for(const x of [0,96,206,318,409]){r(x,0,6,h,'#212629');r(x+1,0,1.7,h,'#9f9f95')}
   for(const x of [194,222])r(x,144,3.4,45,'#e3d5ae');
   r(6,167,w-12,3.5,'#ac393092')
  }
  for(const x of [0,w-6])r(x,0,6,h,'#3b4244');
  for(const y of [0,39,h-7]){r(0,y,w,7,'#1f2526');r(0,y+2,w,1.8,'#7c8682')}
  r(0,0,w,67,grad(0,0,0,67,'#121916aa','#15121000'));
  r(0,h-28,w,29,grad(0,h-28,0,h,'#12161e00','#10161853'));
 }),.27);
 // Terracotta-pink slats and winter cabbages on both margins of Jiankang.
 draw('clPebble',128,128,(r,G,g,w,h)=>{
  r(0,0,w,h,'#e2ded8');
  for(let j=0;j<2930;j++)r(R()*w,R()*h,.35+R()*1.83,.72+R()*.84,R()>.34?'#5b514364':'#fffdf4d8')
 });
 draw('clBoards',320,144,(r,G,g,w,h)=>{
  r(0,0,w,h,'#8c766b');
  for(let j=0;j<6;j++){
   const y=j*24;r(0,y,w,22.4,G(0,y,0,y+23,'#fff4e8','#dfc9b7','#ead7c6','#d6b8a7'));
   r(0,y+19.8,w,1,'#a37b623d')
  }
  for(let i=0;i<83;i++)r(R()*w,h*R(),R()*19+1,.625,R()>.53?'#8b694f3c':'#fffcf559')
 });
 draw('clGreens',256,80,(r,G,g,w,h)=>{
  r(0,0,w,h,'#392e27');
  for(let i=0;i<39;i++){
   const x=9+R()*(w-18),y=R()*(h-8)+4,a=7+R()*14,t=R()>.57;
   for(let k=0;k<9;k++){
    const b=k/8*TAU+R()*.25,q=(k%2?.73:1)*a;
    g.beginPath();g.ellipse(x+Math.cos(b)*q*.409,y+Math.sin(b)*q*.409,q*.6,q*.39,b,0,TAU);
    g.fillStyle=t?(k%2?'#7c4055':'#5c3045'):(k%2?'#536341':'#40533a');g.fill();g.lineWidth=.79;g.strokeStyle=t?'#c48895':'#94a276';g.stroke()
   }
  }
 });
 draw('clNotice',134,180,(r,G,g,w,h)=>{
  r(0,0,w,h,'#e6e1ce');r(0,0,w,7,'#b45143');r(13,17,w-26,11,'#98422f');
  for(let i=0;i<15;i++){r(10,41+i*7,102+R()*9,2.2,'#676c6266');r(10,41+i*7,R()*68,2.2,'#38393359')}
  r(w-43,155,28,4,'#623c2c')
 });
 // Direct road details in c232, e277, c366 and healthW.
 draw('clDrain',128,128,(r,G,g,w,h)=>{
  r(0,0,w,h,'#4b4740');
  for(let x=2;x<126;x+=9)for(let y=2;y<126;y+=9){
   r(x,y,5.11,5.11,'#7a746d');r(x,y,5.11,1.3,'#9c958d')
  }
  for(let k of [50,54,60]){g.beginPath();g.arc(64,64,k,0,TAU);g.strokeStyle=k===54?'#978b7f':'#36312d';g.lineWidth=2.53;g.stroke()}
  r(38,56,52,16,'#554e49');r(40,58,48,12,'#7a726a')
 });
 draw('clFireLane',256,164,(r,G,g,w,h)=>{
  g.fillStyle='#fff';g.font='bold 49px '+F;g.textAlign='center';g.textBaseline='middle';g.fillText('消防车道',w/2,81,231);
  for(let i=0;i<2000;i++)g.clearRect(R()*w,R()*h,.77+R()*1.4,.85+R()*1.561)
 },{alphaTest:.38});
 draw('clBrick',228,96,(r,G,g,w,h)=>{
  r(0,0,w,h,'#806359');
  for(let j=0;j<6;j++)for(let i=-1;i<8;i++){
   const x=28.5*i+14.25*(j%2),y=j*16,candidates=['#c98e77','#ca9d82','#ad7a69','#a07163','#bc9885'];
   r(x+.7,y+.78,27.24,14.9,candidates[~~(R()*5)]);r(x+.8,y+.92,26.973,.83,'#ebc9a45c')
  }
 });
 nightPaint(atlas('clName',[2,7,512,128],['大 新 南 路','五 金 巷','北 入 口','南 入 口','便 民 亭','眼 镜','修 鞋  修 拉 链','城 市 管 理','钓鱼岛会议中心宾馆','小 宗 盐 水 鹅','大 新 南 路','五 金 巷','肯 德 基','K F C'],(g,w,h,t,j)=>{
  const a=j<2||j===10||j===11,rev=j>=10,dir=j%2,ends=dir?['东','西']:['北','南'];
  if(j===8){
   g.fillStyle='#27272e';g.fillRect(0,0,w,h);g.strokeStyle='#d4b68b';g.lineWidth=2;g.strokeRect(8,2,w-16,h-4);
   g.fillStyle='#a03c3d';g.font='bold 16px Arial';g.save();g.translate(w/2,0);g.scale(5.97,1);g.fillText('O Y O',0,23,61);g.restore();
   g.fillStyle='#f1e6d3';g.font='bold 16px '+F;g.save();g.translate(w/2,0);g.scale(5.692,1);g.fillText('钓鱼岛会议',0,48,77);g.fillText('中心宾馆',0,73,67);g.restore();
   g.fillStyle='#16181d';g.fillRect(28,99,w-56,20);g.fillStyle='#ce4441';for(let i=0;i<58;i++)g.fillRect(43+i*7.341,107,3.3,2.6);return
  }
  if(j>=12){
   g.fillStyle='#805949';g.fillRect(0,0,w,h);for(let i=0;i<16;i++)for(let n=0;n<4;n++){g.fillStyle=['#935f51','#926450','#946d58','#74554a'][(i*7+n*3)%4];g.fillRect(i*32,n*32,30.5,30)}
   g.font='bold 75px '+(j===13?'Georgia':F);g.fillStyle='#32201f';g.fillText(t,w/2+6,h/2+7,w*.92);g.fillStyle='#af2f26';g.fillText(t,w/2,h/2,w*.92);return
  }
  g.fillStyle=['#307452',blue,'#b49e73','#b49e73','#783934','#842627','#255c53',ivory,'#302f32',red,'#307452',blue][j];g.fillRect(0,0,w,h);
  g.strokeStyle=a?'#fff5da':'#a8926c';g.lineWidth=3;g.strokeRect(4,4,w-8,h-8);
  g.fillStyle=j===7?'#26343d':W;g.font='bold '+(a?57:j===8?46:62)+'px '+F;g.fillText(t,w/2,a?45:h*.515,w*(a?.65:.9));
  if(a){g.font='bold 29px '+F;g.fillText(ends[rev?1:0],39,46);g.fillText(ends[rev?0:1],w-39,46);g.fillStyle=ivory;g.fillRect(5,83,w-10,40);g.fillStyle='#36485e';g.font='bold 22px Arial';g.fillText(dir?'WUJIN XIANG':'DAXIN NANLU',w/2,104)}
 }),.54)
}

// The roof forms and returns read as silhouettes even before close furniture.
const skins={
 bronze:['#d8cec1','#544949','clAsh'],rose:['#dbaca4','#925f59','clFine'],gables:['#edd8b9','#776444','clAsh'],
 cake:['#797674','#3b3937','clRib'],blue:['#d8d9db','#29578b','clFine'],cotton:['#c89e8e','#9c6f65','clFine'],
 mirror:['#55768a','#273645','clOffice'],mall:['#d5b296','#8b715b','clAsh'],screen:['#c4b6a4','#3e4750','clRib'],
 bank:['#d3d4cf','#536274','clAsh'],ashlar:['#e3e0d5','#aea8a2','clAsh'],white:['#dbd6ce','#7c7973','clFine'],
 arc:['#b19a7e','#5a5047','clFine'],louvre:['#c5bbaf','#716863','clAsh'],stone:['#dfdad0','#a7a098','clAsh'],
 phone:['#dfd5c8','#796d65','clAsh'],wing:['#ded7c7','#a29184','clFine']
};
function fan(b,u,y,r){
 const {B,L}=ctx(b);
 B(u,y,r+.237,.881,.573,.395,'#c4c0b8');wall(b,u,y,r+.439,.86,.546,W,'clAC');
 for(const s of both)L(u+s*.328,y-.304,r+.441,u+s*.328,y-.304,r,.024,steel)
}
function sash(o,x,y,z,w,h,k,detail,c){
 const {B}=ctx(o);
 if(!detail){
  wall(o,x,y,z+.016,w+.18,h+.162,'#544f48');
  wall(o,x,y,z+.043,w,h,W,k);
  B(x,y-h*.5-.069,z+.091,w+.31,.106,.238,c)
 }else{
  B(x,y+h*.5+.12,z+.084,w+.263,.129,.153,c);
  for(const s of both)B(x+s*(w+.085)/2,y,z+.064,.078,h+.137,.17,c)
 }
}
function blueRoof(b){
 const {P,B}=ctx(b),w=b.W/2+.19,r=b.D/2+.26,h=b.h,y=h+1.38;
 for(const s of both){
  quad([P(-s*w,h,s*r),P(s*w,h,s*r),P(s*w,y,0),P(-s*w,y,0)],'#48688e','clRib',[0,0,w/2,0,w/2,r/3,0,r/3]);
  quad([P(s*(w-.21),h-.06,s*r),P(s*(w-.21),h-.06,-s*r),P(s*(w-.21),y,0),P(s*(w-.21),y,0)],'#d5d6d2','fine');
  B(0,h-.023,s*(r-.066),2*w,.184,.13,'#2c5b8e');
  for(const j of both)beam(P(s*w,h,j*r),P(s*w,y,0),.095,.095,'#1f598e','fine',5)
 }
 B(0,y,0,w*2+.1,.147,.156,'#3f6890')
}
function gables(b,d){
 const {B,P,L}=ctx(b),r=b.D/2,w=b.W;
 if(!d){
  B(0,b.h-.08,0,w+.15,.174,b.D+.19,'#646a50');
  for(const [a,n]of [[1,2],[5,3],[9,2]]){
   const dx=w/b.n;
   for(let j=0;j<n;j++){
    const u=-w/2+dx*(a+j+.5),y=b.h-1.01,z=r+.08;
    quad([P(u-dx/2,y,z),P(u+dx/2,y,z),P(u+dx/2,y+1.04,z),P(u,y+2.72,z)],'#e4cfb2','fine');
    quad([P(u-dx/2,y,z),P(u,y+2.72,z),P(u-dx/2,y+1.04,z),P(u-dx/2,y+1.04,z)],'#e4cfb2','fine');
    for(const s of both){
     const v=u+s*dx/2;
     quad([P(v,b.h,s>0?z:-r),P(v,b.h,s>0?-r:z),P(u,y+2.76,s>0?-r:z),P(u,y+2.76,s>0?z:-r)],'#796055','clRib',[0,0,3,0,3,1,0,1]);
     L(v,y+1.036,z+.068,u,y+2.75,z+.068,.065,'#705447')
    }
    wall(b,u,b.h+.565,z+.01,.284,.51,graphite)
   }
  }
 }
}
function arcTower(b,d){
 const {B,P}=ctx(b),w=b.W,[a,end]=b.upper,span=end-a,r=b.D/2,z=r-.99,u0=(w-a-end)/2;
 const f=5,h=(b.h-5.05)/f;
 if(!d){
  tile(b,u0,12.275,z-2.6,span,14.55,5.2,'#e2ded1','clAsh',4.37);
  B(u0,b.h+.027,z-2.6,span+.16,.21,5.38,'#c7c3b6');
  for(const s of both)B(u0+s*(span/2-.49),12.33,z,1.02,14.57,.43,ivory)
 }
 const n=span>25?2:1;
 for(let i=0;i<n;i++){
  const u=u0+((i+.5)/n-.5)*span,q=span/n;
  for(let j=0;j<f;j++){
   const y=5.05+j*h+h/2;
   for(let s of both){
    const x=u+s*(q*.29);
    if(q>12)sash(b,x,y,z,1.5,1.49,'clBright',d,glint);
    if(d&&s===1&&j%2===1)fan(b,x+.49,y-.996,z+.04)
   }
   for(let k=0;k<7&&!d;k++){
    const P1=(t,Y)=>P(u+2.55*Math.sin(t),Y,z+2.55*Math.cos(t)-1.63);
    const t1=-.884+k*.25257,t2=t1+.25257;
    for(const [l,H,col,mat]of [[-h/2,.78,'#e2dfd9','fine'],[-h/2+.78,1.58,W,j===4?'clOffice':'clBright'],[-h/2+2.36,h-2.35,'#d9d7d1','fine']]){
     quad([P1(t1,y+l),P1(t2,y+l),P1(t2,y+l+H),P1(t1,y+l+H)],col,mat)
    }
    beam(P1(t1,y-h*.5+.79),P1(t2,y-h*.5+.79),.041,.041,graphite,'fine',4)
   }
  }
 }
}
function back(b,d){
 const {B}=ctx(b),{W:w,D:t,h,f,style:k}=b,r=t/2;
 const [body,trim,m]=skins[k],isWing=k==='wing',H=k==='arc'?5.15:h;
 if(!d){
  tile(b,0,H/2,0,w,H,t,body,m,k==='mirror'?5.68:k==='bank'?3.16:3.74);
  B(0,H-.058,0,w+.21,.204,t+.23,trim);
  B(0,.284,0,w+.153,.552,t+.135,'#938a7d');
  if(isWing)B(0,H+.106,0,w+.25,.238,t+.24,['#965141','#747675','#837569'][b.paint]);
  else if(k==='blue')blueRoof(b);
  else if(k!=='gables'){B(0,H-.279,r+.107,w+.07,.136,.35,glint);B(0,H+.135,0,w,.19,t,body)}
 }
 if(k==='arc'){arcTower(b,d);return}
 if(k==='gables')gables(b,d);
 if(!d&&t>6.2){
  for(const [a,len,depth]of [[PI,w,t],[PI/2,t,w],[-PI/2,t,w],...(isWing?[[0,w,t]]:[])]){
   const q=mv(b,0,0,a),n=Math.max(2,Math.round(len/(isWing?3.58:4.52)));
   for(let j=0;j<n;j++)for(let i=1;i<f;i++){
    const y=isWing?.457+(i+.47)*(H-.49)/f:4.47+(i-.51)*(H-4.47)/(f-1);
    if(k==='blue'&&a===PI/2&&j>1)continue;
    wall(q,(j+.5)*len/n-len/2,y,depth/2+.028,isWing?1.84:1.426,1.56,W,(j+i)%3?'clOld':'clBright')
   }
  }
 }
 if(isWing)return;
 // The bronze fins, a rose tenement with barred balconies, slatted gallery,
 // and glazed south corner are intentionally four different street rhythms.
 const {n}=b,step=w/n,story=(h-4.425)/(f-1);
 if(k==='bank'){
  if(!d){
   wall(b,0,2.2,r+.03,w-.5,4.02,'#252a2e');B(w*.29,8.37,r+.165,w*.42,9.3,.39,'#928675','clRib');
   B(-w*.197,h/2,r+.153,w*.557,h-.25,.28,'#dbdcd7','clAsh');
   for(let j=0;j<5;j++)B((j-1.85)*w/6.7,2.24,r+.13,.28,4.49,.35,glint);
   B(-w*.22,9.41,r+.413,1.63,2.63,.77,ivory);wall(b,-w*.22,9.41,r+.815,1.42,2.17,W,'clOffice')
  }
  return
 }
 if(k==='cake')return;
 for(let j=0;j<n;j++){
  const x=(j+.5)*step-w/2,side=j===0||j===n-1;
  for(let i=0;i<f-1;i++){
   const y=4.425+(i+.5)*story;
   if(k==='mirror'||k==='screen'){
    if(!d){wall(b,x,y,r+.05,step-.081,story-.075,k==='mirror'?W:'#acb7b6',k==='mirror'?'clOffice':'clRib',k==='mirror'?1:1.25,1);
     B(x-step/2,y,r+.111,.1,story,.2,graphite)}
    continue
   }
   if(k==='louvre'){
    if(!d){
     wall(b,x,y,r+.054,step-.32,story-.3,'#263037','clDim');
     B(x-step/2,y,r+.42,.232,story,.93,body);
     for(let z=0;z<3;z++)B(x,y+(z-1)*.99,r+.454,step-.082,.094,.92,trim,'fine',true);
     B(x,y,r+.63,.087,story,.49,glint)
    }
    continue
   }
   if(k==='phone'&&j>=2){
    if(!d&&j===3){B(x+.4,y,r+.196,3.93,story,.42,body);wall(b,x+.33,y,r+.428,1.09,1.46,W,'clOffice')}
    continue
   }
   const clear=['mall','ashlar','stone','cotton'].includes(k),ww=k==='bronze'?step*.59:k==='gables'?step*.365:clear?step*.867:step*.63,WH=clear?Math.min(story-.52,2.45):k==='gables'?1.31:1.734;
   sash(b,x,y,r,ww,WH,k==='stone'?'clOffice':k==='bronze'?'clDim':(j+i)%4?'clOld':'clBright',d,k==='bronze'?trim:body);
   if(!d&&['bronze','mall','ashlar','stone'].includes(k)){
    const v=k==='bronze'?.37:k==='mall'?.588:.164;
    B(x,y-story*.5+.08,r+v/2,w/n,.18,v+.05,k==='mall'?'#88827c':body);
    if(k==='bronze'&&j>=3&&j<=6||k==='stone'||k==='ashlar')B(x-step*.5,y,r+.171,k==='bronze'?.278:.157,story,.349,k==='bronze'?trim:body)
   }
   if(!d&&k==='rose')B(x,y+1.021,r+.421,ww+.49,.115,.891,steel,'fine',true);
   if(d&&((k==='rose'||k==='white')&&i<2||i===0&&(k==='cotton'||k==='mall')||k==='ashlar'&&i===2&&j%4===0)){
    const {L}=ctx(b),Y=y-WH/2-.12;
    for(let j=0;j<=11;j++){const u=x+ww*(j/11-.5);L(u,Y,r+.438,u,Y+WH+.26,r+.438,.016,'#8d8983','fine',4)}
    for(const y of [Y,Y+WH+.26,Y+.59])B(x,y,r+.437,ww+.103,.041,.075,steel)
   }
   if(d&&['rose','white','cotton','bronze'].includes(k)&&(i*5+j*3+b.i)%4===0)fan(b,x+ww*.4,y-WH/2-.396,r+.04);
   if(d&&(k==='stone'||k==='mall')){
    for(const v of [0,.234,.458])B(x,y-WH/2+v,r+.288,ww+.19,.035,.043,graphite)
   }
   if(!d&&k==='rose'&&side)B(x+(j?.41:-.41)*step,y,r+.089,.347,story,.244,'#ab7262')
  }
 }
}

function fascia(q,d){
 const o={x:q.fx,z:q.fz,a:-q.angle},{B,A}=ctx(o);
 if(!d){
  B(0,q.y,-.137,q.w+.023,q.height+.055,.253,q.bg,'fine',true);
  A(q.tint,q.number,0,q.y,0,q.w,q.height)
 }else{
  for(const s of both)B(0,q.y+s*(q.height/2+.007),-.064,q.w+.049,.024,.148,s===1?glint:graphite)
 }
}
// Ground-floor bays use the actual reviewed fascia widths, independent of
// the upper structural grid. Consecutive unnamed stretches are not new stores.
function baysOf(b,panels){
 const list=panels.filter(q=>q.x===b.x&&q.z===b.z).sort((a,b)=>a.u-b.u),cells=[],edge=b.W/2;
 let left=-edge;
 const add=(a,r,q)=>{
  if(r<=a+.18)return;
  const n=q?1:Math.max(1,Math.round((r-a)/4.31));
  for(let j=0;j<n;j++)cells.push({x:a+(j+.5)*(r-a)/n,u:(r-a)/n,name:q?.name||'',kind:q?.kind})
 };
 for(const q of list){
  const lo=Math.max(-edge,q.u-q.w/2-.033),hi=Math.min(edge,q.u+q.w/2+.033);
  if(lo>left+.74)add(left,lo);
  add(lo>left+.74?lo:left,hi,q);left=hi
 }
 if(left<edge-.28)add(left,edge);return cells
}
const specialty=(s,k,z)=>{
 if(!s)return 7;
 if(/鱼具|渔具/.test(s))return 13;
 if(/毛线/.test(s))return 12;
 if(/盐水鹅|卤菜/.test(s))return 11;
 if(/电缆|开关|电器|电动|电线|螺丝|水电|正泰/.test(s))return 9;
 if(/轴承|万向轮|三角带|泵/.test(s))return 0;
 if(/五金|刀具|机电|刃具|电缆|五交化/.test(s))return 5;
 if(/油漆|光辉漆|卫厨|水暖/.test(s))return 8;
 if(/毛毯|床上|家纺|地毯/.test(s))return 4;
 if(/烘焙/.test(s))return 3;
 if(/日杂|食品|百货|2元|烟酒|洗化|零食|酒业/.test(s))return 1;
 if(/大酒店/.test(s))return 15;
 if(/药/.test(s))return 2;
 if(/移动|眼镜|手机|字牌/.test(s))return 10;
 if(/劳保|皮具/.test(s))return 6;
 return /华莱士/.test(s)?14:7
};
function shop(o,j,d){
 const {P,B,A,L}=ctx(o),{W:w,D:t,style:k,side,n}=o,r=t/2,{x,u,name}=o.cells[j];
 const flat=['bank','louvre','phone','screen'].includes(k),z=mv(o,x,r).z;
 if(k==='bank')return;
 const tall=k==='arc'||k==='ashlar',rise=tall?.407:k==='blue'?.161:k==='rose'?.152:.202,H=2.956-rise;
 const shut=/共和水电|中亚机电|少勇五金|螺丝总汇|凌波渔具|正宇五金|数控刀具/.test(name)&&!name.includes('精迈')||!name&&(k==='bronze'||k==='rose'||k==='phone'||k==='gables'&&j%2===0);
 const tag=specialty(name,k,z);
 if(!d){
  if(shut)wall(o,x,rise+.495*H,r+.044,u-.174,H,'#eeebe6','clMetal');
  else A('clTrade',tag+((j+o.i)%2)*16,x,rise+.5*H,r+.047,u-.16,H);
  B(x-u/2+.064,1.57,r+.087,.125,3.135,.24,tall?'#bdb7aa':'#8d8479');
  B(x,3.683,r+.092,u+.013,1.382,.255,flat?'#43494b':k==='bronze'?'#d7d3c8':k==='blue'&&j===0?red:k==='ashlar'?'#b7ac97':'#706761');
  B(x,4.404,r+.166,u+.013,.118,.54,k==='bronze'?copper:steel,'fine',true);
  B(x,.071,r+.37,u,.141,.749,tall?'#755448':'#a69d8c');
  if(tall){
   for(let i=0;i<3;i++)B(x,.119*i+.047,r+.416-i*.145,u,.132,1.44-i*.285,'#876359')
  }else B(x,rise-.055,r+.311,u-.01,.11,.62,'#b4a99a');
  if(k==='bronze'&&!name)wall(o,x,3.675,r+.254,u-.021,1.212,'#d2cbbf','clRib');
  if(k==='blue'&&j===0||k==='cake'){
   const col=k==='cake'?'#3a3c3f':red;
   for(let s of both)B(x+s*(u/2-.119),1.543,r+.118,.229,2.944,.321,col);
   if(!j){
    const q=mv(o,-w/2,r-3.22,PI/2),l=ctx(q);
    l.B(0,2.031,.088,6.53,4.05,.179,col);
    if(k==='blue'){l.A('clName',9,0,3.44,.193,6.34,1.23);l.B(.49,1.6,.205,2.94,1.39,.09,ink);l.F(.49,1.6,.26,2.8,1.31,W,'clDim')}
   }
  }
 }else{
  const awn=k==='arc'||k==='gables'&&j%3!==0||k==='rose'&&z>149.3&&z<160.8||k==='cake';
  if(awn){
   const c=k==='cake'?'#393535':k==='rose'?'#407aa8':k==='gables'?'#836255':j%3?'#cfccc8':'#5884a7',v=k==='rose'?1.47:1.08;
   const l=x-u/2+.052,h=x+u/2-.052;
   quad([P(l,2.72,r+v),P(h,2.72,r+v),P(h,3.046,r+.208),P(l,3.046,r+.208)],c,'clRib',[0,0,.45,0,.45,.55,0,.55]);
   quad([P(l,3.042,r+.208),P(h,3.042,r+.208),P(h,2.706,r+v),P(l,2.706,r+v)],'#5a6066','fine');
   B(x,2.621,r+v,u-.089,.22,.054,c);
   for(const a of [l,h])L(a,2.713,r+v,a,2.28,r+.157,.019,steel)
  }
  if((k==='arc'||k==='rose'||k==='gables'||k==='blue'||k==='cotton')&&tag!==7&&tag!==11&&!shut&&u>2.83&&j%3!==1){
   const y=rise+.039,v=r+.646;
   if(k==='arc'||k==='gables'){
    // Rolled hose, bundled stock, red tool cases and reel drums.
    B(x-.88,y+.23,v+.03,.644,.454,.438,j%2?'#665034':'#345c67');
    for(let a=0;a<3;a++){
     const p=mv(o,x-.35+.26*a,v+.071);
     post(p.x,p.z,y,.38+a*.077,.118,a===1?blue:'#b38641','fine',8);
     oval(p.x,y+.393+a*.077,p.z,.117,.117,'#e0ceb5','fine',8)
    }
    B(x+u*.32,y+.138,v+.13,.62,.264,.45,j%2?red:'#798377');
    if(j%2){for(const u of [.52,.82,1.11])L(x+u,y,r+.95,x+u,y+1.68,r+.29,.064,'#807563')}
   }else{
    B(x-u*.23,y+.283,v,.91,.541,.429,'#63473a');
    for(let m=0;m<5;m++)B(x-u*.226,y+.603+m*.115,v,1.13-.048*m,.099,.489,m%2?'#a48069':'#ccbeaa')
   }
  }
 }
}
function thresholds(b){
 if(['wing','bank'].includes(b.style))return;
 const h=['arc','ashlar'].includes(b.style)?.399:b.style==='blue'?.159:.196;
 const r=b.D/2,p=mv(b,0,r+.661),box=rect(p,b.W+.29,1.86,h),c=Math.cos(b.a),s=Math.sin(b.a);
 slope(p.x,p.z,box.w+.27,box.d+.27,(x,z)=>{
  const u=Math.abs((x-b.x)*c+(z-b.z)*s),v=-(x-b.x)*s+(z-b.z)*c-r;
  const a=Math.max(0,Math.min(1,(b.W*.5+.12-u)/.44));
  if(v<-.15||v>1.65)return 0;
  return a*h*Math.max(0,Math.min(1,1-v/(h>.3?1.44:.94)))
 })
}
function shopExtras(b,d){
 const {P,A,B,L}=ctx(b),w=b.W,r=b.D/2,k=b.style;
 if(k==='ashlar'){
  if(!d)for(const [z,tag]of [[135.36,2],[152.17,3]]){
   const u=(b.start+b.end)*.5-z;B(u,3.67,r+.359,4.43,1.345,.132,'#958762');A('clName',tag,u,3.67,r+.436,4.39,1.29)
  }
  if(d)for(let j=0;j<3;j++)B(0,.157+j*.137,r+.52-j*.224,w,.137,1.088-j*.312,'#82766a')
 }
 if(b.type==='mall'||b.type==='mirror'){
  if(!d)B(-w/2+.24,5.3,r+.11,.32,10.3,.3,graphite)
 }
 if(k==='louvre'&&!d){
  // External dogleg stairs are visible only on the north return, not on the main walkway.
  for(let i=0;i<10;i++){
   const x=w/2+.83,v=r-2.47+i*.235,y=.21+i*.192;
   B(x,y,v,1.38,.193,.261,'#756963');
   for(let s of both)if(i%2===0)L(x+s*.678,y,v,x+s*.678,y+.992,v,.028,graphite);
   B(x,y+2.077,r-.23-i*.235,1.38,.146,.26,steel)
  }
  for(let s of both)L(w/2+.83+s*.678,1.2,r-2.47,w/2+.83+s*.678,2.947,r-.3,.032,graphite)
 }
 if(k==='rose'&&!d){
  const c='#ab8178';
  for(let j=0;j<3;j++)B(0,4.998+3.18*j,r+.075,w,.173,.268,c);
  B(0,b.h-.01,r+.024,w,.413,.551,'#c08070')
 }
}
function hotelArch(d){
 const b=linkFaces.find(s=>s.type==='hotel'),{P,B,L}=ctx(b),w=b.W,r=b.D/2;
 if(!d){
  for(const s of both){
   B(s*(w/2-.27),2.56,-1.6,.535,5.14,3.94,'#955343','clFine');B(s*(w/2-.31),.67,-1.44,.629,1.33,3.82,'#70231e');
   B(s*(w/2-.314),1.376,-1.44,.634,.064,3.83,'#d3ae69')
  }
  B(0,4.88,-1.527,w,.496,3.74,'#49322e','fine',true);
  B(0,6.82,r-.089,w+.131,1.59,.344,'#a32427');
  B(0,5.105,.189,w,.147,.373,ink);
  B(0,5.937,.013,w,.069,.131,graphite);
  for(let i=0;i<6;i++){
   const u=(i-2.5)*1.349;
   B(u,5.762,.049,.079,1.454,.097,ink);
   L(u,5.074,-2.97,u,6.226,-.028,.052,graphite);
   if(i!==5)L(u,5.11,-.027,u+1.322,5.963,-.027,.034,graphite)
  }
  for(const s of both)for(let j=0;j<4;j++){
   const p=mv(b,(j-1.5)*1.357,s*1.061-1.493);
   post(p.x,p.z,4.422,.284,.018,ink);
   for(let i=0;i<6;i++){
    const r=k=>.251*Math.sin(PI*(.49+k)/7),y=4.019+i*.078;
    beam([p.x,y,p.z],[p.x,y+.079,p.z],r(i),r(i+1),i%2?'#d02a1b':'#ac211a','fine',9)
   }
   oval(p.x,4.019,p.z,.066,.066,'#be792c','fine',9);post(p.x,p.z,3.917,.107,.066,'#d29832');post(p.x,p.z,3.802,.118,.035,'#a11e15')
  }
  // Low, old rendered frontage in front of the existing hospital mass. It
  // backs the *visible* court, not a guessed room inside the hotel.
  const end={x:2751.44,z:296.75,a:PI/2},E=ctx(end);
  tile(end,0,3.634,0,16.95,7.269,.83,'#dad2bd','clFine',3.64);
  E.B(0,3.778,.469,17.28,.641,.474,'#86453c','clRib');
  E.B(0,7.337,.458,17.28,.249,.583,'#797474');
  for(let j=0;j<5;j++){
   const u=(j-2)*3.38;
   E.B(u-1.668,1.668,.48,.133,3.343,.232,ivory);
   E.F(u,1.637,.431,3.107,3.116,j%3===0?'#ddd4be':W,j%3===0?'clMetal':'clDim');
   sash(end,u,5.487,.423,1.662,1.522,'clOld',false,glint);
   if(!j)B(0,4.569,-1.46,w-.336,.126,3.749,'#d1c9b5','fine',true)
  }
  pad(b,0,-9.741,6.094,20.523,.033,'#b8b8b4','street',5.73);
  return
 }
 for(const s of both){
  B(0,6.82+s*.752,r+.153,w+.076,.043,.094,'#ce9e50');
  let u=s*3.613,y=6.503;
  for(let j=0;j<13;j++){
   const U=s*(3.613-(j+1)*.209),Y=6.522-.89*Math.sqrt((j+1)/13)+Math.sin((j+1)*.922)*.084;
   L(u,y,.243,U,Y,.243,.056,'#d1a05d');
   if(j===4||j===8||j===10){L(u,y,.239,u-.16*s,y+.134,.239,.038,'#edb657');L(u-.16*s,y+.134,.239,u-.373*s,y+.064,.239,.039,'#deb05f')}
   u=U;y=Y
  }
 }
 for(let j=0;j<4;j++){
  const q=mv(b,w/2-.548,-.257-j*.812,PI/2);
  wall(q,0,1.913,.012,.519,.781,W,'clNotice')
 }
 for(let j=0;j<4;j++)B((j-1.5)*1.421,4.457,-1.493,.604,.052,.189,'#f3dfb5','clCup',true);
 for(let j=0;j<=4;j++)B(2.99,2.674+j*.076,-8.44,.055,.043,9.384,'#6e6257');
 const q=mv(b,3.788,-8.64,PI/2);fan(q,0,2.562,.174);
 for(let j=0;j<4;j++)B(3.513,1.389,-5.045-j*1.583,.038,2.773,.072,'#775f52');
 B(0,.046,-3.88,6.042,.017,.084,'#524d46');B(0,.046,-4.014,6.042,.017,.044,'#70685e');
}
function mirrorPass(o,d){
 const {B,A,F,L}=ctx(o);
 if(!d){
  B(0,7.744,-6.872,3.423,9.072,14.261,'#526571','clOffice',true);
  B(0,5.949,.305,3.196,5.476,.415,'#232730','fine',true);
  A('clName',8,0,5.94,.529,3.149,5.405);
  for(let s of both)B(s*1.588,5.948,.528,.051,5.499,.056,'#726f69');
  B(0,3.263,.497,3.239,.091,.152,ink);
  for(let j=0;j<4;j++)B(0,3.176,-.623-j*3.671,3.296,.189,.354,'#514947','fine',true)
 }else{
  for(let j=0;j<5;j++)B(0,3.115,-1.036-j*2.592,.864,.054,.137,'#f1e3be','clCup',true)
 }
}
// West return of the already named Jiankang corner. The south-facing
// point of interest remains on its existing building; this is the attached
// return, seen from Daxin, with pleated white screens and a brick fascia.
function cornerReturn(b,d){
 const {W:w,D:t}=b,r=t*.5,end=w*.5,o=mv(b,end,0,-PI/2),{B,A,F}=ctx(b),q=ctx(o);
 if(!d){
  tile(b,0,3.674,r+.174,w+.17,1.311,.533,'#cab4aa','clBrick',2.723);
  B(0,4.401,r+.264,w+.243,.098,.578,'#403b37','fine',true);
  B(0,2.987,r+.263,w+.239,.116,.581,'#554339','fine',true);
  B(0,1.479,r+.049,w,2.959,.132,'#3b3835','clDim');
  B(0,.149,r+.335,w,.296,.683,'#aaa393');
  for(let i=0;i<8;i++){
   const x=-end+(i+.5)*w/8;
   B(x-w/16+.115,1.479,r+.121,.228,3.02,.24,'#938075');
   if(i===7)F(x,1.604,r+.136,w/8-.36,2.498,'#d6c9ad','clMetal');
   else if(i%3!==1)A('clTrade',i%2?30:7,x,1.625,r+.129,w/8-.351,2.577)
  }
  A('clName',12,end-3.53,3.716,r+.456,4.173,1.134);
  q.B(0,3.666,.168,t+.135,1.359,.501,'#b79080','clBrick');
  q.B(0,4.409,.217,t+.341,.111,.571,ink);
  q.B(0,2.981,.234,t+.369,.108,.558,'#574538','fine',true);
  q.B(0,1.577,.079,t+.18,3.173,.221,'#55504a','clDim');
  q.F(0,1.641,.201,t-.243,2.612,'#af9983','clMetal');
  q.A('clName',13,.017,3.701,.439,3.121,1.139);
  for(let j=0;j<4;j++){
   const y=4.619+j*4.251;
   q.B(0,y,.247,t+.728,.185,.843,'#403e3a','fine',true);
   B(end-3.391,y,r+.245,7.593,.185,.81,'#403e39','fine',true)
  }
  for(let j=0;j<3;j++){
   const y=6.751+4.249*j;
   q.B(0,y,.068,t+.129,4.121,.15,'#42444a');
   for(let i=0;i<6;i++){
    const x=(i+.5)*t/6-r;
    const a=mv(o,x,.29,.491);
    ctx(a).B(0,y,0,t/6+.118,4.124,.106,'#dadad3','clRib')
   }
   for(let i=0;i<8;i++){
    const a=mv(b,end-.552-i*.887,r+.337,-.475);ctx(a).B(0,y,0,.986,4.124,.106,'#e2e2da','clRib')
   }
  }
  for(let j=0;j<4;j++){const x=end-10.271-3.285*(j%2),y=7.924+Math.floor(j/2)*4.58;
   B(x,y,r+.149,3.054,4.301,.29,'#685349');
   F(x,y,r+.312,2.724,4.007,'#d7c9bd','clNotice')}
  B(-end+8.969,10.375,r+.391,6.448,11.291,.87,graphite);
  for(let j=0;j<4;j++)F(-end+8.97,6.346+2.711*j,r+.863,6.307,2.649,'#8296a6','clOffice',0)
 }else{
  for(let j=0;j<7;j++){q.B((j-3)*.733,4.562,.506,.568,.28,.476,'#c5bdb2');q.B((j-3)*.733,4.565,.75,.46,.229,.029,'#514a45')}
  for(let j=0;j<5;j++)B(-end+5.178+j*1.437,4.066,r+.523,.134,.277,.108,'#918375')
 }
}
function bay(b,d){
 back(b,d);if(b.type==='wing')return;
 if(b.style==='screen'){cornerReturn(b,d);return}
 for(let i=0;i<b.cells.length;i++)shop(b,i,d);
 shopExtras(b,d)
}

// Golden kerb line and cycle rectangles are at carriageway level. The shared
// kerb beyond them stays raised, and drops at the separately surveyed mouths.
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function stitch(q,Q,w,y,c,m='base'){
 strip(q.x,q.z,Q.x,Q.z,w,c,m,y)
}
function ribbons(start,end,side,d){
 const amber='#d7a747',white='#e8e3d7',Z=(start+end)/2,o=pt(Z,side*4.153,side),len=length(pt(start),pt(end));
 if(!d){
  pad(o,0,0,len+.01,1.688,.047,'#ede3db','clLines',2.23);
  stitch(pt(start,side*3.318),pt(end,side*3.318),.11,.056,amber,'linePaint')
 }
}
function cycleMarks(z1,z2,s,d){
 const a=i=>pt(i,s*3.535),b=i=>pt(i,s*4.832),n=Math.max(1,Math.round((z2-z1)/.975));
 if(!d){
  for(const f of [a,b])stitch(f(z1),f(z2),.072,.061,'#e2ded0','linePaint');
  for(let j=0;j<=n;j++){
   const t=z1+(z2-z1)*j/n;stitch(a(t),b(t),.061,.063,'#e2ded4','linePaint');
   if(j===n||j%3!==1)continue;
   const q=pt(t+(z2-z1)*.5/n,s*4.134,s),p=mv(q,0,-.254);
   stitch(p,mv(q,0,.229),.068,.064,'#c5c3b9','linePaint');
   for(let k of both)stitch(p,mv(q,k*.126,-.068),.059,.064,'#cdcabe','linePaint')
  }
 }
}
function roadWear(o,v,d){
 if(!d)return;
 const {x,z}=o;
 if(v){
  oval(x,.069,z,.371,.371,'#827a6f','clDrain',14);
  ring(x,.067,z,.409,.407,.368,.368,'#4b4945','fine',0,TAU,14);
 }else{
  pad(o,0,0,2.991,1.959,.068,'#ce9d4c','clFireLane');
  for(let s of both){
   pad(o,0,s*1.129,3.571,.126,.066,'#c99f4f','linePaint');
   pad(o,s*1.735,0,.126,2.279,.066,'#c99f4f','linePaint')
  }
 }
}
function cargo(o,d){
 const {B,P,L}=ctx(o),teal='#2b6363';
 if(!d){
  for(let [x,v] of [[-.437,.702],[.437,.702],[0,-.809]]){
   L(x-.072,.317,v,x+.072,.317,v,.273,ink,'fine',12);
   L(x-.086,.317,v,x+.086,.317,v,.172,'#a4a39c','fine',10)
  }
  B(0,.526,0,1.062,.149,1.692,graphite);
  B(0,.772,.452,1.127,.426,1.174,teal);
  B(0,1.138,-.443,1.083,1.071,.625,'#25484c','clDim');
  B(0,1.672,-.441,1.166,.085,.786,'#478481');
  for(let s of both)B(s*.389,.529,1.041,.149,.102,.037,'#9d392d')
 }else{
  for(let s of both)for(let a of both)B(.534*s,1.139,-.452+.328*a,.052,1.069,.052,teal);
  B(0,.986,.451,.994,.055,1.086,'#174747');
  for(let k=0;k<6;k++)B(-.518+k*.205,.784,1.042,.057,.428,.045,'#396e6d');
  B(0,.398,1.029,1.126,.09,.064,'#92928e');
  pad(o,0,0,2.413,3.381,.054,W,'lowAO')
 }
}

function yellowGrid(o,d){
 if(d)return;
 pad(o,0,0,8.64,6.664,.049,'#c5c3be','street',7.72);
 const c='#cbaa4f',L=(a,b,u,v)=>stitch(mv(o,a,b),mv(o,u,v),.118,.064,c,'linePaint');
 for(const s of both){L(-4.12,s*3.35,4.12,s*3.35);L(s*4.12,-3.35,s*4.12,3.35);L(-4.12,s*3.35,4.12,-s*3.35)}
}
function sign(o,d){
 const y=Math.max(.04,pavementHeight(o.x,o.z));
 if(!d)post(o.x,o.z,y-.07,3.965,.067,'#8a8d8a','fine',10);
 // Daxin runs N/S and Wujin E/W. Each blade lies parallel to its road.
 for(let j=0;j<2;j++){
  const q=mv(o,j?0:-.88,j?-.86:0,j?PI/2:0),{A,B}=ctx(q),Y=y+(j?2.91:3.53);
  if(!d){
   B(0,Y,0,1.889,.581,.069,'#b7b8b1','fine',true);
   for(let s of both)A('clName',j+(s===-1?10:0),0,Y,s*.043,1.826,.523,s===1?0:PI)
  }else B(0,Y+.296,0,1.921,.043,.086,'#bbbcb5')
 }
}
function lantern(o,d){
 const y=Math.max(.039,pavementHeight(o.x,o.z)),{x,z}=o;
 // Local thin black pole, flared opaque cup, red collar. Unlike the lit
 // full-height pylons on Nanxiang, the shaft is narrow and unlit.
 const stem=(a,b,u,v,c,m='fine')=>beam([x,y+a,z],[x,y+b,z],u,v,c,m,9);
 if(!d){
  stem(-.05,.19,.132,.108,ink);stem(.19,2.93,.063,.043,'#28353a');
  stem(2.92,3.15,.074,.142,'#a12e27');stem(3.14,3.592,.135,.333,'#f1e1ba','clCup');stem(3.58,3.644,.392,.384,ink);
  oval(x,y+3.64,z,.384,.384,'#303537','fine',12)
 }else{
  for(let j=0;j<4;j++){const a=j*PI/2;beam([x+.107*Math.cos(a),y+3.085,z+.107*Math.sin(a)],[x+.327*Math.cos(a),y+3.583,z+.327*Math.sin(a)],.014,.015,ink,'fine',4)}
  stem(.197,.228,.09,.085,'#56433c')
 }
}
function stall(o,tag,d){
 const {B,A,L,P}=ctx(o),y=Math.max(.052,pavementHeight(o.x,o.z));
 if(!d){
  B(0,y+.516,0,1.745,1.016,.879,steel);B(0,y+1.019,.017,1.891,.078,1.028,glint);
  A('clName',tag,0,y+.471,.452,1.689,.54);B(0,y+1.43,-.373,1.698,.812,.041,graphite);
  for(const s of both)for(const v of both)B(s*.846,y+1.504,v*.409,.044,1.01,.062,steel);
  for(const s of both){
   quad([P(-s,1.914+y,.6*s),P(s,1.914+y,.6*s),P(s,2.203+y,0),P(-s,2.203+y,0)],'#935747','clRib',[0,0,.81,0,.81,.83,0,.83]);
   B(0,y+1.893,.546*s,2.026,.115,.082,'#784333')
  }
 }else{
  for(let j=0;j<7;j++)B(j*.204-.606,y+1.11,-.115,.148,.113+.063*(j%3),.169,j%2?'#c9b691':'#998674');
  B(0,y+1.273,.438,1.644,.059,.043,glint);B(0,y+1.395,-.361,1.64,.047,.142,'#acafb4')
 }
}
function cabin(o,d){
 const y=Math.max(.052,pavementHeight(o.x,o.z)),{A,B}=ctx(o);
 if(!d){
  B(0,y+1.224,0,2.306,2.46,1.492,ivory);
  B(0,y+2.484,0,2.533,.187,1.639,blue);
  B(0,y+.104,0,2.381,.204,1.577,'#485360');
  B(0,y+1.352,.755,2.001,.882,.066,blue);wall(o,0,y+1.355,.798,1.925,.809,W,'clOffice');
  A('clName',7,0,y+2.117,.78,1.664,.388)
 }else{
  for(let j of both)B(j*.96,y+1.357,.79,.057,.897,.041,'#dbdee1');
  B(0,y+.806,.789,2.107,.074,.157,blue)
 }
}
function pole(o,d,heavy=false){
 const {x,z}=o,y=Math.max(.029,pavementHeight(x,z)),{L,B}=ctx(o);
 if(!d){
  beam([x,y-.09,z],[x,y+9.45,z],.168,.098,'#91877a','fine',9);
  for(let j=0;j<6;j++)post(x,z,y+j*.24,.239,.173,j%2?'#35302a':'#c79a38','fine',10);
  for(let H of [7.64,8.89]){
   B(0,H,0,.126,.103,1.986,graphite);for(let s of both)B(0,H+.121,s*.752,.127,.213,.124,steel)
  }
  if(heavy){
   B(0,4.181,-.37,1.572,1.171,.763,'#696f72');
   B(0,4.74,-.38,1.63,.126,.792,steel);
   for(let j=0;j<11;j++)B(-.71+j*.14,4.085,.048,.079,.843,.154,'#44494a')
  }
 }else{
  for(let T of [3.67,5.419,7.065])post(x,z,T,.142,.16,graphite);
  for(let s of both)L(0,7.06,.035,0,7.622,s*.742,.031,graphite)
 }
}
function cables(a,b,east,d){
 const span=length(a,b),N=Math.ceil(span/4.63);
 for(let j=d?2:0;j<(d?(east?5:3):(east?2:1));j++){
  const high=east&&j!==1,H=high?9.052:5.525;
  const p=t=>{
   const v=(east?(j===1?-.17:j===0?.73:j===2?-.71:j===3?.28:-.35):j===0?.27:-.16),q=mv(a,0,v),r=mv(b,0,v);
   return [q.x*(1-t)+r.x*t,H+.143*(j%2)-Math.min(1.08,span*.0125)*Math.sin(t*PI),q.z*(1-t)+r.z*t]
  };
  for(let i=0;i<N;i++)beam(p(i/N),p((i+1)/N),j===1?.027:.012,j===1?.027:.013,wire,'fine',3)
 }
}
// A smooth sphere with correct normals, not an angular post or a disk.
// Keep every roadblock in the first stream pass, even at driving speed.
function stone(q,d){
 const {x,z,r,north}=q,ground=Math.max(.037,pavementHeight(x,z)),tone=north?'#bf9e80':'#deded8';
 if(d){
  plane(x,ground+.011,z,r*4.57,r*4.57,W,'ao');
  ring(x,ground+.058,z,r*.979,r*.979,r*.46,r*.46,tone,'clPebble',0,TAU,14);
  return
 }
 const H=ground+.059+r*.91,col=north?'#dfc3a2':'#e4e5e1';
 post(x,z,ground-.025,.082,r*.97,tone,'clPebble',14);
 const N=14,M=8;
 const V=(i,j)=>{
  const a=i*TAU/N,b=(j/M-.5)*PI,t=Math.cos(b),m=Math.sin(a)*t,k=Math.sin(b),l=Math.cos(a)*t;
  return [[x+r*m,H+r*k,z+r*l],[m,k,l],i*1.82/N,j/M]
 };
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  const Q=[V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)];
  quad(Q.map(q=>q[0]),col,'clPebble',Q.flatMap(q=>q.slice(2)),Q.map(q=>q[1]))
 }
}
function flowerRail(o,d){
 const {B,P}=ctx(o),n=18,l=o.W/n,bone='#e6d2c1',shadow='#957d6e';
 if(!d){
  B(0,.093,0,o.W,.182,.568,'#a59e91');
  B(0,.217,0,o.W,.077,.328,'#796453');
  for(let s of both)B(0,.213,s*.239,o.W,.045,.05,'#897a6b')
 }
 for(let i=0;i<n;i++){
  const x=(i+.5)*l-o.W/2,tower=(o.edge===557?i+1:i)%6===2,p=tower?.078:0,w=l-.029,T=.764+p;
  if(!d){
   B(x,(T+.242)*.5,0,w,T-.242,.473,bone,'clBoards');
   for(let s of both)B(x+s*(w*.5-.033),(T+.181)*.5,0,.063,T-.181,.491,'#dbc6b6');
   B(x,T-.024,0,w+.021,.053,.543,ivory);
   pad(o,x,0,w-.094,.446,T+.005,i%3===0?'#e7d7d7':W,'clGreens');
  }else{
   for(let s of both){
    B(x,T-.064,s*.244,w,.032,.029,shadow);
    B(x,T+.004,s*.258,w,.018,.023,bone);
    B(x+s*(w*.5-.034),T+.007,0,.031,.024,.521,bone)
   }
   for(let k=-1;k<=1;k++){
    const u=x+k*.468,l=u-.253,h=u+.254;
    quad([P(l,T+.007,.202),P(h,T+.007,.202),P(h,T+.056,0),P(l,T+.063,0)],k?'#d2c5b8':W,'clGreens');
    quad([P(l,T+.063,0),P(h,T+.056,0),P(h,T+.009,-.202),P(l,T+.009,-.202)],W,'clGreens')
   }
  }
 }
}
function linkJunction(put){
 const J=centralHealthJunction;
 for(const q of [...J.north,...J.south])put(q,d=>stone(q,d));
 for(const q of J.planters)put(q,d=>flowerRail(q,d));
 // Both line markings sit on the main road, not across the cycle lane.
 for(const side of both)for(const end of both){
  const a=J.pt(0,side*6.525),b=J.pt(end*30.04,side*6.525);
  put(b,d=>{if(!d)stitch(a,b,.118,.065,'#dbb153','linePaint')})
 }
}

function townGate(o,d){
 const {B,P,L,A}=ctx(o);
 if(d){for(let j=0;j<31;j++)B(-2.971+.198*j,2.276,0,.043,4.331,.102,steel);return}
 B(0,2.275,0,6.403,4.469,.187,'#acaaa6','clRib');
 B(0,4.56,0,6.517,.194,.29,'#949a98');
 B(0,.56,0,6.48,1.119,.212,'#999490')
}
// North-west forecourt seen in the W375 and Jiankang views. The public
// imagery shows a curving canopy at its north edge, and a curved retaining
// wall and rail around the sunken forecourt near Jiankang. Only the exposed
// edges are modelled; there is no invented lower concourse or indoor route.
function canopy(o,d){
 const {B,P,L}=ctx(o),a=-5.57,b=5.57,r=2.884;
 const H=v=>.965+2.964*(1-((v-a)/(b-a))**2);
 if(!d){
  B(0,.398,0,r*2,.765,b-a,'#c3bfb5','clAsh');
  B(0,.776,0,r*2+.18,.114,b-a+.15,'#797e7d');
  B(0,.851,0,r*2-.132,.056,b-a-.243,'#263338');
  for(let s of both)B(s*r,.622,0,.173,.577,b-a+.042,'#b7b7aa');
  for(let j=0;j<8;j++){
   const v=a+(b-a)*j/8,u=a+(b-a)*(j+1)/8,y=H(v),Y=H(u);
   quad([P(-r,Y,u),P(r,Y,u),P(r,y,v),P(-r,y,v)],'#ccd4d2','clRib',[0,0,1.832,0,1.832,.671,0,.671]);
   quad([P(-r,y-.076,v),P(r,y-.076,v),P(r,Y-.076,u),P(-r,Y-.076,u)],'#798d92','fine');
   for(let s of both){
    const p=s===1?v:u,q=s===1?u:v;
    quad([P(s*r,.846,q),P(s*r,.846,p),P(s*r,H(p)-.059,p),P(s*r,H(q)-.059,q)],'#afc2bb','clOffice');
    L(s*r,y,v,s*r,Y,u,.084,'#e2e3db');
    L(s*r,.79,v,s*r,y,v,.039,'#384349')
   }
   L(-r,y+.039,v,r,y+.039,v,.046,'#8c9e9e')
  }
  B(0,2.272,a+.081,r*2-.264,2.861,.093,'#263237','clDim');
  for(let s of both)B(s*(r-.059),2.249,a+.032,.138,3.362,.148,'#737775')
 }else{
  for(let s of both)for(let j=0;j<8;j++){
   const v=a+(b-a)*j/8,u=a+(b-a)*(j+1)/8;
   L(s*(r+.017),H(v)-.151,v,s*(r+.017),H(u)-.151,u,.037,graphite);
   L(s*(r+.014),H(v)-.049,v,s*(r+.014),H(u)-.293,u,.024,ink)
  }
  for(let i=-2;i<=2;i++)L(i*1.25,.834,a-.122,i*1.25,3.881,a-.122,.041,'#afb3b3')
 }
}
const courtR=12.94,courtL=9.39;
function arcEdge(o,t){return mv(o,-courtL*Math.sin(t),courtR*Math.cos(t))}
function courtLip(o,d){
 const {P,B,L}=ctx(o),stone='#d9c6ad',light='#e7e2d6',metal='#6c7374',n=23;
 const at=(t,y,k=1)=>P(-k*courtL*Math.sin(t),y,k*courtR*Math.cos(t));
 if(!d){
  B(0,.844,0,.227,1.66,courtR*2+.221,stone,'clAsh');
  B(0,1.711,0,.339,.153,courtR*2+.309,light);
  for(let j=-6;j<=6;j++){
   B(.08,2.238,j*2.064,.076,1.052,.079,metal);
   B(.154,.801,j*2.064,.053,1.559,.043,'#b6a693')
  }
  for(const h of [1.942,2.166,2.417,2.756])B(.078,h,0,.064,.049,courtR*2+.19,metal);
  for(let j=0;j<n;j++){
   const a=j*PI/n,b=(j+1)*PI/n;
   const Q=[at(a,.042),at(b,.042),at(b,.309),at(a,.309)];
   quad(Q,stone,'fine');quad([Q[2],Q[3],Q[0],Q[1]].reverse(),'#ad9b85','fine');
   quad([P(0,.069,0),at(b,.069),at(a,.069),P(0,.069,0)],'#424449','fine',[0,0,1,0,1,1,0,0],[0,1,0]);
   beam(at(a,.311),at(b,.311),.102,.102,'#c3bcac','fine',5);
   beam(at(a,.302),at(a,1.297),.037,.037,metal,'fine',5);
   for(let h of [.574,.849,1.287])beam(at(a,h),at(b,h),h>1?.05:.024,h>1?.05:.024,metal,'fine',5)
  }
  // Three visible handrails and a return flight, no underground doorway.
  for(const s of both){
   for(let j=0;j<9;j++){
    const y=1.413-j*.146,v=s*(10.48-j*.491);
    B(-2.267,y/2,v,3.838,y,.536,'#8e8378');
    B(-2.267,y+.023,v,3.866,.061,.512,'#cfbda6')
   }
   for(let u of [-4.126,-2.296,-.451]){
    L(u,2.36,s*10.61,u,1.196,s*6.31,.051,ink);L(u,.304,s*6.31,u,1.196,s*6.31,.037,metal)
   }
  }
  B(-2.877,.292,0,5.281,.526,9.346,'#74332d');
  for(let s of both)quad([P(-5.728,.57,-4.872*s),P(-.114,.57,-4.872*s),P(-1.388,1.244,-2.631*s),P(-4.443,1.244,-2.631*s)],'#54483b','two');
  quad([P(-5.728,.57,-4.872),P(-5.728,.57,4.872),P(-4.443,1.244,2.631),P(-4.443,1.244,-2.631)],'#58483e','two');
  B(-2.911,1.241,0,3.157,.089,5.284,'#59504a')
 }else{
  for(let j=0;j<n;j++){
   const a=j*PI/n,b=(j+1)*PI/n;
   for(let v of [.33,.66]){const t=a+v*(b-a);beam(at(t,.367),at(t,1.245),.014,.014,metal,'fine',4)}
  }
 }
}
function square(o,d){
 const {B,L}=ctx(o);
 if(!d){
  pad(o,0,0,72.75,37.375,.025,'#c9c7c1','plaza',3.54);
  pad(o,0,-2.71,70.51,29.42,.028,'#c2c1bc','plaza',3.54);
  // The herringbone bays are on the northern side passage, not a lawn.
  pad(o,35.42,0,7.546,35.14,.041,'#b7b7b4','street',7.72);
  for(let j=0;j<12;j++){
   const p=mv(o,31.54,-16.419+j*2.721),q=mv(o,26.785,-14.919+j*2.721);
   if(j<6||j>10)stitch(p,q,.089,.052,'#dfddce','linePaint')
  }
  for(let j of [-1,1])B(34.786+j*2.951,.046,-.729,.084,.009,34.137,'#d3b36a','linePaint');
  for(let j=-5;j<=5;j++)B(j*3.882+.359,.033,-1.925,.055,.008,31.249,'#c7c2b7')
 }else for(let j=-4;j<=4;j++)B(-1.362,.0334,j*3.889,38.034,.008,.043,'#d1cbbd')
}
function twinLamp(o,d){
 const {x,z}=o,{B,L}=ctx(o);
 if(!d){
  post(x,z,.031,4.164,.084,ink,'fine',8);post(x,z,.027,.787,.145,graphite,'fine',8);
  post(x,z,4.172,.157,.126,ink,'fine',8);B(0,3.496,0,.084,.085,1.424,ink);
  for(let s of both){
   L(0,3.056,0,0,3.481,s*.588,.042,ink);
   B(0,3.881,s*.617,.324,.554,.338,'#e0d7bb','clCup');
   B(0,4.193,s*.617,.507,.081,.486,graphite);
   B(0,4.258,s*.617,.262,.078,.281,ink);
   B(0,3.573,s*.617,.396,.071,.408,ink)
  }
 }else for(let s of both)for(let a of both)for(let b of both)B(.165*a,3.876,s*.617+.158*b,.024,.624,.025,graphite)
}

// Place furniture only where it is visible in the inspected succession of
// frames. No residential labels, personal contacts, plates or shop interiors.
export function initCentralLinks(entry){
 const put=(o,f)=>{const group=entry(o.x,o.z);(group.centralLinks??=[]).push(f)};
 const solid=(o,w,d,h,k)=>{const b=rect(o,w,d,h);if(k)b.object=k;register('buildings',b,o.x,o.z,b.w/2+2,b.d/2+2)};
 const disc=(o,r,k)=>register('trees',{x:o.x,z:o.z,r,object:k},o.x,o.z,r+1.3,r+1.3);
 linkJunction(put);
 const panels=customFronts('centralLinks');
 for(const b of centralLinksBlocks){if(b.type!=='wing')b.cells=baysOf(b,panels);thresholds(b);put(b,d=>bay(b,d))}
 for(const q of panels)put({x:q.fx,z:q.fz},d=>fascia(q,d));
 const meeting=pt(340.732,8.192);put(meeting,d=>mirrorPass(meeting,d));
 const arch=linkFaces.find(b=>b.type==='hotel');put(arch,hotelArch);
 solid({x:2751.44,z:296.75,a:PI/2},16.956,.832,7.481,'courtReturn');
 const cart=pt(297.467,16.132,1,.051),oldCar=pt(297.931,26.58,1,-.077);
 put(cart,d=>cargo(cart,d));solid(cart,1.124,2.12,1.723,'tricycle');
 put(oldCar,d=>{if(!d)parked(oldCar.x,oldCar.z,-oldCar.a,0,{street:.035},false)});solid(oldCar,1.896,4.476,1.564,'parked');
 for(const s of both)solid(mv(arch,s*(arch.W/2-.27),-1.6),.547,3.94,4.37,'hotelPier');
 const o=pt(237.49,5.802);put(o,d=>sign(o,d));disc(o,.078,'sign');
 for(const [z,v]of [[237.578,-1.54],[243.957,1.23],[367.65,-.692],[371.318,1.114],[461.994,-.832]]){
  const p=pt(z,v);put(p,d=>roadWear(p,1,d))
 }
 const fire=pt(364.226,0,1,PI/2);put(fire,d=>roadWear(fire,0,d));
 const cross=pt(243);put(cross,d=>yellowGrid(cross,d));
 for(const s of both){
  for(const [a,b]of [[72.8,122],[122,171.41],[171.41,208],[208,238.91],[247.26,288.6],[288.6,340],[340,391.8],[391.8,459.04]])put(pt((a+b)/2),d=>ribbons(a,b,s,d));
  const stripes=s===1?[[82.31,93.43],[98.43,108.8],[111.45,128.41],[134.33,146.92],[147.53,161.81],[167.11,172.5],[184.93,198.39],[202.44,214.63],[220.57,227.95],[249.23,259.62],[266.3,278.21],[280.48,289.4],[302.92,315.44],[316.12,332.08],[345.2,364.8],[377.53,404.93],[409.5,436.8]]:[[119.98,130.1],[140.46,156.45],[157.51,169.38],[173.34,183.1],[195.11,207.18],[211.23,228.93],[236.18,249.26],[250.11,258.31],[264.69,279.32],[294.49,307.5],[308.47,315.27],[328.97,344.12],[350.24,363.27]];
  for(const [a,b]of stripes)put(pt(a),d=>cycleMarks(a,b,s,d));
  const lamps=s===1?[89.43,112.67,146.64,180.08,195.42,225.33,261.96,278.73,303.48,320.31,342.66,363.95,388.36,419.49]:[85.04,131.23,153.29,173.18,188.27,216.6,241.65,261.26,275.63,297.07,315.7,341.46,366.88];
  for(const z of lamps){const a=pt(z,s*5.313,s);put(a,d=>lantern(a,d));disc(a,.074,'lamp')}
  const poles=s===1?[91.18,130.53,165.28,199.43,228.44,266.237,291.03,309.63,345.88,376.87,407.75]:[87.17,122.16,160.64,201.51,243.43,282.07,322.08,353.7];
  let prev;
  for(const z of poles){
   const q=pt(z,5.524*s,s),p=prev,bulk=z===266.237;prev=q;
   if(s>0||z===243.43||z===201.51||z===87.17||z===353.7){put(q,d=>pole(q,d,bulk));disc(q,.162,'pole')}
   if(p)put(q,d=>cables(p,q,s>0,d))
  }
 }
 for(const [z,v,n]of [[88.24,-5.87,5],[90.42,-5.89,4],[92.64,-5.91,4],[94.74,-5.92,4],[97.01,-5.92,4],[99.23,-5.94,4],[101.51,-5.97,4],[294.58,-5.85,6],[296.69,-5.87,6],[318.1,-5.97,4]]){
  const q=pt(z,v,-1);solid(q,1.767,.916,2.22,'stall');put(q,d=>stall(q,n,d))
 }
 const hut=pt(326.13,-6.821,-1);solid(hut,2.31,1.51,2.54,'guard');put(hut,d=>cabin(hut,d));
 const tree=(q,h,w,k='street')=>{
  const {x,z}=q;
  if(wet(x,z,.44)||siteAt(x,z,.21)||onRoad(x,z,.17))return;
  disc(q,.143,'tree');let a=(z*9.99)%PI,col=['#c1cf8f','#b4bd7c','#aac37f','#a1b883'][Math.round(z)%4];
  put(q,d=>{if(!d)livingTree(x,z,h,w,a,col,k,Math.max(.02,pavementHeight(x,z)),false,k==='street'?q.a:null)})
 };
 for(const [z,v,h,w]of [[75.17,6.28,10.2,3.5],[136.24,5.69,8.84,2.8],[162.91,5.97,9.21,2.85],[166.12,-6.45,9.46,3.3],[179.56,-5.94,8.84,3.13],[310.31,-6.07,9.04,2.88],[336.77,-5.59,8.16,2.71],[350.32,-5.92,9.21,2.79],[376.33,-6.19,9.57,3.53],[366.33,5.57,8.86,2.86],[386.93,5.91,8.43,2.66],[404.45,5.81,7.76,2.58],[434.93,5.84,8.77,3.11],[399.86,-6.047,9.65,3.1],[417.38,-5.908,10.43,3.52],[443.22,-6.107,9.68,3.2]])tree(pt(z,v,v>0?1:-1),h,w);
 const random=seeded(451736);
 // Clear path on the shop side of every cycle stand.
 for(const [z,s,n]of [[86.07,1,2],[101.18,1,3],[114.57,1,2],[118.83,1,2],[122.05,1,2],[143.74,1,2],[150.51,1,1],[154.49,1,3],[171.43,1,2],[183.48,1,2],[206.19,1,2],[211.48,1,2],[222.25,1,2],[232.44,1,1],[254.61,1,2],[269.73,1,1],[284.47,1,2],[306.51,1,2],[320.98,1,1],[323.88,1,1],[351.37,1,3],[360.07,1,2],[372.14,1,2],[381.72,1,3],[394.38,1,2],[410.62,1,3],[425.65,1,2],[122.91,-1,1],[143.21,-1,2],[152.06,-1,1],[161.15,-1,2],[176.13,-1,2],[210.03,-1,1],[253.81,-1,2],[265.14,-1,2],[278.17,-1,1],[307.14,-1,1],[351.93,-1,1],[359.33,-1,1]]){
  for(let j=0;j<n;j++){
   const u=z+j*1.05,inBay=z!==183.48&&z!==232.44&&z!==372.14&&z!==171.43&&z!==210.03&&((~~z*47+j*7)%5)!==0;
   const v=s*(inBay?4.271+.058*random():5.85+.248*random()),p=pt(u,v,s,(random()-.5)*(inBay?.193:.419)),id=Math.floor(random()*124);
   if(bin(p.x,p.z).trees.some(t=>(t.x-p.x)**2+(t.z-p.z)**2<.923**2))continue;
   solid(p,.635,1.615,1.18,'scooter');put(p,d=>{if(d)scooter(p.x,p.z,-p.a,id,Math.max(.056,pavementHeight(p.x,p.z)))})
  }
 }
 for(const [z,v,rot,id]of [[83.52,-7.34,0,5],[77.91,-7.348,0,9],[107.42,-12.32,.036,6],[107.31,-15.37,.01,0],[107.61,-18.42,-.024,9],[115.09,-14.28,3.113,1],[115.04,-17.57,3.165,6],[115.16,-21.04,3.144,5],[386.61,-7.37,-.0267,0],[392.66,-7.441,.043,6],[429.7,-7.461,-.006,11],[447.48,-7.277,3.104,5]]){
  const a=pt(z,v,-1,PI/2+rot);solid(a,1.91,4.46,1.54,'parked');
  put(a,d=>{if(!d)parked(a.x,a.z,-a.a,id,{street:.036},false)})
 }
 const fore=pt(420,-28.98,-1);put(fore,d=>square(fore,d));
 const cover=mv(fore,26.31,7.683);
 put(cover,d=>canopy(cover,d));solid(cover,5.91,11.29,3.962,'canopy');
 const pit=mv(fore,-23.51,-.34),shape=rect(mv(pit,-courtL*.5,0),courtL+.181,2*courtR+.12,2.79);
 put(pit,d=>courtLip(pit,d));
 shape.outline=Array.from({length:24},(_,j)=>{const p=arcEdge(pit,j*PI/23);return [p.x,p.z]});shape.object='court';
 register('buildings',shape,shape.x,shape.z,shape.w*.5+1.92,shape.d*.5+1.92);
 for(let z of [-15.62,14.62]){const q=mv(fore,-26.51,z);put(q,d=>twinLamp(q,d));disc(q,.143,'courtyardLamp')}
 for(let [u,v,h]of [[-17.64,10.71,8.53],[-18.44,5.46,8.82],[-15.39,1.81,9.37],[-19.173,-6.52,8.87],[-16.47,-10.47,7.61],[19.82,12.21,7.91],[21.17,8.861,6.37],[19.175,4.27,6.72],[8.16,-11.82,8.13],[11.31,-9.08,8.69],[5.03,12.87,7.93],[.217,7.81,7.13],[-8.57,8.67,7.49],[-8.71,-13.79,6.48]]){
  const q=mv(fore,u,v);tree(q,h,2.3+random()*.73,'park');
  put(q,d=>{if(!d){oval(q.x,.038,q.z,1.38,1.38,'#8d966d','grass',14,2.746);ring(q.x,.044,q.z,1.51,1.51,1.38,1.38,'#d2cdbb','fine',0,TAU,16)}})
 }
 const wind=pt(384.98,-9.87,-1);put(wind,d=>townGate(wind,d));solid(wind,6.41,.251,4.46,'screen')
}
export function* drawCentralLinks(list,detail){
 paint();for(const fn of list){fn(detail);yield}
}
