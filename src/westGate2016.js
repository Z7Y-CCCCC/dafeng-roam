// Renmin Road west entrance, May 2016. See research/civic/arcadeWest.
// All lettering and surfaces are redrawn; no photo, QR, phone or ad copied.
import {PI,TAU,seeded} from './layout.js';
import {box,post,plane,beam,face,quad,poly,ao,shade,material,mats,canvas,grain,textMat} from './gfx.js';
import {nightPaint} from './urbanPaint.js';
import {planar} from './streetLife.js';
import {sash,cooler} from './oldJunction.js';
import {register} from './town.js';
import {westGate as west} from './hongjiPlan.js';
const pearl='#ede4d4',sand='#d5bb98',claret='#9f584e',black='#404041',zinc='#8ca5b4',ivory='#f5efe0';
const keys=new Map([[2665,667],[2664,725],...west.shells].map(([x,z],j)=>[x+','+z,j+11]));
export const gateKey=b=>keys.get(b.x+','+b.z);
const here=(x,z,r)=>register('trees',{x,z,r},x,z,r+1.74,r+1.74);
const plinth=(x,z,w,d,h)=>register('buildings',{x,z,w,d,h},x,z,w*.5+2,d*.5+2);
const streetBalls=Array.from({length:8},(_,j)=>[2656.35,661.458+j*1.937]);
export function registerWest(entry){
 plinth(...west.stone,1.663);plinth(...west.bed,1.28);here(...west.round);
 for(const [x,z]of west.lamps)here(x,z,.162);
 for(const [x,z]of streetBalls)here(x,z,.265);
 for(const [x,z]of [[2660.1,694.19],[2656.59,694.19],[2658.48,671.76],[2658.48,663.52]])here(x,z,.195);
 for(const [x,z,h,u]of [[2668.23,685.98,7.713,3.29],[2674.81,686.491,6.923,2.947],[2692.11,685.55,6.61,2.57]]){
  const o={x,z,h,u,r:.213,a:x%PI,color:'#cbe7b3',park:false};
  entry(x,z).trees.push(o);register('trees',o,x,z,1.83,1.83)
 }
}
export function paints(){
 if(mats.hjClock)return;
 const r=seeded(6179);
 nightPaint(material('hjClock',canvas(512,512,(g,w,h)=>{
  g.translate(256,256);
  const circle=(r,c,t=0)=>{g.beginPath();g.arc(0,0,r,0,TAU);if(t){g.strokeStyle=c;g.lineWidth=t;g.stroke()}else{g.fillStyle=c;g.fill()}};
  circle(254,'#4a473c');circle(248,'#bba990');circle(236,'#f0e5c7');circle(218,'#45453d',6);circle(122,'#5a5948',7);circle(114,'#c2a86e',3);
  g.textAlign='center';g.textBaseline='middle';g.font='bold 54px Georgia,serif';g.fillStyle='#433f39';
  for(let i=0;i<60;i++){
   g.fillRect(-1.8,-232,3.6,i%5?8:15);
   if(!(i%5))g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-171,78);
   g.rotate(TAU/60)
  }
  for(const [a,L,T]of [[1.924,184,6],[-.88,133,9]]){
   g.save();g.rotate(a);g.fillStyle='#272c2e';g.beginPath();g.moveTo(-T,39);g.lineTo(-T,-L*.69);g.lineTo(0,-L);g.lineTo(T,-L*.69);g.lineTo(T,39);g.fill();g.restore()
  }
  circle(19,'#38372e');circle(10,'#c5a56a')
 }),{alphaTest:.4,wrap:false,shadow:false}),.73);
 material('hjBasalt',canvas(384,384,(g,w,h)=>{
  const p=g.createLinearGradient(0,0,71,h);p.addColorStop(0,'#4d4b4c');p.addColorStop(.5,'#343539');p.addColorStop(1,'#434340');
  g.fillStyle=p;g.fillRect(0,0,w,h);grain(g,w,h,9,r)
 }),{shadow:false});
 const title=(id,name,fg,w=960,h=162,size=107,font='KaiTi,STKaiti,"Microsoft YaHei",serif')=>textMat(id,name,{w,h,fg,size,font,shadow:true});
 textMat('hjStoneLetters','商业街',{w:1110,h:221,gold:true,size:190,weight:700});
 title('hjStreetLatin','SHOPPING   STREET','#dbc498',862,84,65,'Georgia,serif');
 title('hjStreetHangul','상점가','#d8c393',662,96,69,'"Malgun Gothic","Microsoft YaHei",sans-serif');
 title('hjCoffee','皇驾咖啡',ivory,679,137,105);
 for(let j=0;j<4;j++)title('hjCafe'+j,'皇驾咖啡'[j],ivory,144,147,108);
 for(let j=0;j<8;j++)title('hjBank'+j,'大丰农村商业银行'[j],'#343333',162,168,121);
 title('hjHotel','慧龙宾馆','#c44741',692,158,126);
 title('hjPhone','天翼手机','#e5e6e8',646,126,90,'"Microsoft YaHei",sans-serif');
 title('hjInn1','宾','#eea48d',144,144,104);title('hjInn2','馆','#eea48d',144,144,104);
 material('hjPennant',canvas(152,331,(g,w,h)=>{
  g.fillStyle='#a72e38';g.fillRect(0,0,w,h);
  g.fillStyle='#f3dbbf';g.fillRect(0,h-56,w,56);g.fillRect(4,6,w-8,3);
  g.textAlign='center';g.textBaseline='middle';g.font='bold 67px KaiTi,"Microsoft YaHei"';g.fillStyle='#f6e8d3';
  [...'商业街'].forEach((t,i)=>g.fillText(t,w*.5,63+81*i));
  grain(g,w,h,8,r)
 }),{shadow:false,wrap:false})
}
function lamp(x,z){
 post(x,z,.031,.295,.167,'#40474a','solid',8);
 post(x,z,.26,3.957,.062,'#303d42','solid',8);
 for(let [y,r]of [[.32,.129],[.7,.092],[3.947,.127],[4.113,.163]])post(x,z,y,.065,r,'#524d45','fine',8);
 beam([x,4.133,z],[x,4.603,z],.121,.225,'#f2dcb0','litDecor',6);
 beam([x,4.585,z],[x,4.799,z],.315,.035,'#384549','solid',6);
 post(x,z,4.793,.15,.029,'#3a403c','fine',6);
 for(let j=0;j<6;j++){
  const a=j*TAU/6,X=Math.sin(a),Z=Math.cos(a);
  beam([x+.117*X,4.16,z+.117*Z],[x+.229*X,4.61,z+.229*Z],.015,.02,'#3d4142','fine',4)
 }
 for(let i of [-1,1]){
  for(let y of [2.668,3.904])beam([x,y,z],[x,y,z+i*.684],.021,.022,black,'fine',5);
  for(let a of [-1,1])face(x+.013*a,3.284,z+i*.365,.554,1.181,'#fff','hjPennant',a*PI/2)
 }
}
function entrance(detail){
 const [x,z,w,d]=west.stone,[X,Z,W,D]=west.bed;
 if(!detail){
  box(X,.145,Z,W,.258,D,'#998d79','slate',2.45);
  box(X,.287,Z,W-.21,.092,D-.21,'#5e5341');
  for(let i of [-1,1]){
   box(X,.296,Z+i*(D-.095)*.5,W+.132,.11,.146,'#c9bda1');
   box(X+i*(W-.1)*.5,.293,Z,.145,.113,D,'#cabca6')
  }
  box(x,.132,z,w+.234,.245,d+.266,'#bfb199','slate',2.44);
  box(x,.924,z,w,1.448,d,'#eee9e9','hjBasalt',1.3);
  for(let h of [.913,1.666])box(x,h,z,w+.083,.072,d+.079,'#c4bda9');
  const G=planar(x-w*.5,z,-PI/2);
  G.F(0,1.283,.028,3.38,.667,'#fff','hjStoneLetters');
  G.F(0,.737,.024,2.79,.192,'#fff','hjStreetLatin');
  G.F(0,.38,.024,3.11,.185,'#fff','hjStreetHangul');
  G.B(0,.573,.021,3.068,.032,.029,'#d4c7ad');
  ao(x,z,2.31,6.94,.063);
  for(const [u,v]of west.lamps)lamp(u,v);
  for(let a of [-1,1]){
   const v=z+a*(D*.5+.484);
   plane(X,.049,v,W+.35,.184,'#918979','slate',1.413)
  }
  plane(2679.9,.015,686.2,44.65,16.96,'#d9cebf','plaza',4.35)
 }
 const rng=seeded(3105),colors=['#a6b870','#8baf55','#98ad68','#b68c71','#88a975','#9eaf5a'];
 // Sun and shade flecks on overlapping clipped shrubs; the inner trees
 // use the city's seasonal tree pass, not permanent summer billboards.
 for(let i=0;i<31;i++)for(let j=-1;j<=1;j++){
  const u=X+(i-15)*1.064+(rng()-.5)*.42,v=Z+j*1.256+(rng()-.5)*.417;
  const h=(j===0?1.591:1.064)*(.87+.47*rng()),c=colors[~~(rng()*colors.length)];
  if(!detail){
   for(let a of [0,1.56])face(u,.316+h*.375,v,1.936,h*1.196,shade(c,.8+.2*rng()),'planeTree',a+rng()*.436)
  }else{
   for(let a of [.722,2.239])face(u,.341+h*.39,v,1.529,h*1.06,c,'planeTree',a+rng()*.251);
   rng();rng()
  }
 }
}
function facade(P,u,y,w,h,a=0){
 P.B(u,y,.016,w+.18,h+.126,.146,'#494744');
 P.A('rmGlass',a%5,u,y,.115,w,h);
 P.B(u,y-h/2-.063,.11,w+.302,.144,.319,pearl);
 for(const s of [-1,1])P.B(u+s*w*.5,y,.119,.079,h+.05,.127,pearl);
 P.B(u,y,.121,.044,h,.072,'#777875')
}
function arch(P,u,h,w){
 for(let j=0;j<14;j++){
  const p=i=>{const a=i*PI/14;return [u+Math.cos(a)*w/2,h+Math.sin(a)*.729,.136]};
  P.L(...p(j),...p(j+1),.074,pearl,'fine',5)
 }
 P.B(u,h+.657,.147,.213,.292,.174,ivory);
 quad([P.P(u-.658,h+.161,.141),P.P(u+.658,h+.161,.141),P.P(u,h+.425,.141)],pearl,'two')
}
function bank(b,detail){
 const {x,z,w,d}=b,H=18.34;
 const P=planar(2658.5,667,-PI/2);
 if(!detail){
  box(x,3.349,z,w,6.71,d,sand,'wall',4.14);
  box(x,12.48,z,w,11.74,d,claret,'wall',4.31);
  box(x,H+.122,z,w+.253,.247,d+.222,pearl);
  for(const h of [4.128,6.515,9.947,10.161,14.339,18.118,18.269])P.B(0,h,.111,14.116,.127,.383,pearl);
  P.B(0,5.69,.242,14.061,1.596,.625,'#e9e6df','solid',true);
  P.B(0,4.865,.249,14.103,.072,.645,'#bdaf98');
  P.B(0,.195,.079,14.013,.365,.223,'#88765e');
  for(let [u,l,h] of [[-5.39,2.353,2.23],[-2.03,1.504,2.789],[.404,1.854,2.665],[4.173,3.32,2.526]]){
   P.B(u,h*.5+.273,.068,l+.132,h+.082,.094,'#756552');
   P.A('rmGlass',u<0?2:1,u,h*.5+.276,.128,l,h);
   P.B(u,1.208,.143,l,.072,.03,'#a96056');
   P.B(u,h*.5+.281,.153,.052,h,.067,'#b5b2a5')
  }
  for(let u of [-1.99,4.167]){
   const l=u<0?1.745:3.319;
   P.F(u,3.906,.134,l,1.41,'#bdd0cd','screenGlass');
   P.B(u,3.906,.155,.061,1.427,.062,'#988c7b')
  }
  for(let [x,z]of streetBalls){
   const r=.264;
   post(x,z,.061,.123,.163,'#8d897d','solid',10);
   for(let i=0;i<7;i++){
    const a=i*PI/7,b=(i+1)*PI/7;
    beam([x,.396-r*Math.cos(a),z],[x,.396-r*Math.cos(b),z],Math.max(.007,Math.sin(a)*r),Math.max(.007,Math.sin(b)*r),'#b4aea0','solid',10)
   }
   ao(x,z,1.376,1.477,.059)
  }
  for(let i=0;i<4;i++){
   const u=(i-1.5)*3.402;
   for(let [j,h]of [7.54,11.852,15.969].entries())facade(P,u,h,2.374,j?2.346:1.752,(i+j)%5);
   for(let h of [13.19,17.296])arch(P,u,h,2.653)
  }
  for(let j=0;j<5;j++){
   const u=(j-2)*3.409;P.B(u,14.15,.165,.352,8.307,.29,pearl);
   P.B(u,17.955,.226,.559,.439,.378,'#e1d3b8')
  }
  P.F(.755,9.251,.188,6.441,1.033,'#fff','hjCoffee');
  // Preserve the existing, surveyed civic lettering below. No duplicate name
  // or generic strips in front of its ray from the road.
  for(let h of [.673,1.332,1.991,2.65,3.309,3.968,4.615])P.B(0,h,.018,13.907,.016,.016,'#b49b81');
  for(let j=-5;j<=5;j++)P.B(j*1.245,2.489,.018,.014,4.697,.014,'#b49a7e');
  for(let a of [-1,1]){
   const side=planar(x,z+a*d*.5,a>0?0:PI);
   if(a<0)for(let j=0;j<3;j++)for(let f=0;f<4;f++)sash(side,j+f,(j-1)*3.52,3.327+f*4.06,2.211,2.027)
  }
  const E=planar(x+w*.5,z,PI/2);
  for(let j=0;j<4;j++)for(let f=0;f<4;f++)sash(E,j+f,(j-1.5)*3.31,3.327+f*4.06,2.178,2.022);
 }else{
  for(let i=0;i<5;i++){
   const u=(i-2)*3.407;P.B(u,14.949,.312,.079,5.546,.058,'#f6f1db');
   for(let j of [-1,1])P.B(u+j*.127,17.956,.371,.086,.264,.059,'#b2a58e')
  }
 }
}
function curvedBank(b,detail){
 const [x,z,R]=west.round,H=18.34;
 const pos=(a,r=R)=>[x+Math.sin(a)*r,z+Math.cos(a)*r];
 const pane=(a,r=R)=>planar(...pos(a,r),a);
 if(!detail){
  box(b.x,3.156,b.z,b.w,6.328,b.d,sand,'wall',3.97);
  box(b.x,12.291,b.z,b.w,12.111,b.d,claret,'wall',4.055);
  const P=planar(b.x,679.44);
  for(let i of [-1,0,1]){
   const u=i*2.492;
   P.B(u,3.197,.122,.368,6.36,.355,sand);
   for(let [j,h]of [7.58,11.84,15.96].entries())sash(P,(i+2)*2+j,u,h,1.791,j?2.15:1.78)
  }
  P.B(0,5.709,.237,b.w,1.597,.671,ivory);
  P.B(0,4.91,.239,b.w,.084,.719,'#bdac93');
  for(let y of [9.978,10.192,14.329,H+.041])P.B(0,y,.134,b.w+.18,.16,.351,pearl);
  const pts=[[x,z]],n=20;
  for(let j=0;j<n;j++){
   const a=(j+.5)*PI/(2*n)-PI/2,G=pane(a,R*Math.cos(PI/(4*n))),L=2*R*Math.sin(PI/(4*n))+.005;
   pts.push(pos(j*PI/(2*n)-PI/2));
   G.F(0,3.26,-.012,L+.042,6.633,sand);
   G.F(0,12.484,-.009,L+.019,11.766,claret);
   for(let y of [7.551,11.896,16.042]){
    G.F(0,y,.061,L+.013,y<9?1.923:2.334,'#afbbbd','screenGlass');
    G.B(L/2,y,.085,.021,y<9?1.928:2.346,.032,'#7c7871')
   }
   for(let y of [6.448,8.655,9.987,10.18,13.152,14.351,17.374,18.15,H+.058])G.B(0,y,.082,L+.033,.109,.244,pearl);
   G.B(0,5.69,.218,L+.065,1.625,.704,ivory,'solid',true);
   if(j<4||j>=16)G.F(0,2.475,.052,L+.039,4.813,'#b9ccce','screenGlass')
  }
  pts.push(pos(0));poly(pts,H+.106,'#e9e2d4','solid');
  for(let j=0;j<4;j++){
   const G=pane(-1.27+j*.326,R+.143);
   for(let h of [13.714,17.768])G.F(0,h,.022,.819,.759,'#fff','hjCafe'+j)
  }
  const G=pane(-PI/4,R-.391);
  G.B(0,2.432,.018,4.808,4.931,.334,'#bb9d77');
  for(let i of [-1,1]){
   G.B(i*2.284,2.337,.239,.331,4.749,.801,sand);
   G.B(i*1.031,1.566,.411,2.026,2.596,.077,'#626660');
   G.A('rmGlass',1,1.031*i,1.576,.455,1.97,2.555);
   for(let u of [.045,1.073,2.035])G.B(i*u,1.573,.499,.073,2.629,.083,'#dad5c5')
  }
  G.B(0,3.234,.443,4.318,.642,.231,black);
  G.B(0,1.332,.562,4.147,.104,.031,'#a96054');
  G.B(0,.139,.465,4.63,.254,.791,'#a49789');
  G.F(0,4.168,.313,4.116,1.217,'#b6c7ce','screenGlass');
  for(let i of [-1,1])G.B(i*.118,1.452,.615,.029,.686,.032,'#e0d7be');
  // Lettered band repeats around the curved entrance as in the May view.
  for(let j=0;j<8;j++)pane(-1.368+j*.166,R+.606).F(0,5.819,.012,.785,.966,'#fff','hjBank'+j);
 }else{
  const P=pane(-PI/4,R+.165);
  for(let j=0;j<14;j++)P.B((j-6.5)*.274,3.241,.017,.161,.061,.038,'#ca4b42','litDecor')
 }
}
function tower(b,detail){
 const {x,z,w,d}=b,Y=12.347;
 const side=(a,width)=>planar(x+Math.sin(a)*width*.5,z+Math.cos(a)*width*.5,a);
 const X=w-.418,H=20.915;
 if(!detail){
  box(x,Y/2,z,w,Y,d,'#deb589','wall',4.128);
  for(let h of [3.03,5.15,7.406,12.153,12.396])box(x,h,z,w+.323,.152,d+.31,'#c19e79');
  for(let a of [-PI/2,PI]){
   const P=side(a,a===PI?d:w);
   // Facing Renmin Road and the north lane: a phone retailer, not a bank.
   const l=a===PI?w:d;
   P.B(0,1.574,.051,l-.155,3.069,.182,'#957352');
   P.A('rmGlass',3,0,1.506,.168,l-.816,2.66);
   for(let u of [-1,0,1])P.B(u*(l*.5-.442),1.58,.218,.115,2.996,.228,'#755b41');
   P.B(0,2.94,.194,l+.249,.382,.39,'#3a3531');
   P.B(0,4.013,.15,l+.389,1.689,.432,'#aaa9ac','solid',true);
   P.F(.343,4.067,.395,3.708,.694,'#fff','hjPhone');
   P.F(0,6.237,.029,l*.283,2.103,'#846c56');
   P.F(0,5.836,.04,l*.217,1.16,'#52463a');
   P.B(0,8.931,.038,1.774,3.178,.108,'#4e4f78');
   // Only copy the legible category from the purple direction panel.
   for(let i of [-1,1])P.F(0,9.297-i*.787,.105,.785,.792,'#fff',i===-1?'hjInn1':'hjInn2');
   P.L(-.52,7.711,.115,.407,7.711,.115,.047,'#efb1a1');
   P.L(-.52,7.711,.115,-.52,8.044,.115,.047,'#efb1a1');
   for(let u of [-.777,.777])P.B(u*l*.5,1.411,.261,.193,2.723,.25,'#634535')
  }
  box(x,(Y+H)*.5,z,X,H-Y,X,'#474449','wall',4.265);
  for(let y of [12.509,14.19,14.473,14.76,16.921,17.263,20.747,H+.141])box(x,y,z,X+(y<15?.578:.388),.154,X+(y<15?.578:.388),zinc);
  for(let a of [-PI/2,0,PI/2,PI]){
   const P=side(a,X);
   for(const j of [-1,1]){
    P.B(j*(X/2-.024),16.807,.068,.149,8.598,.193,zinc);
    P.B(j*X*.319,19.047,.057,.107,3.596,.161,zinc);
    P.B(j*X*.174,14.636,.071,.168,4.162,.177,zinc)
   }
   for(const h of [15.182,16.324,19.02])P.B(0,h,.072,X,.136,.128,zinc);
   P.B(0,19.011,.23,3.408,3.365,.154,'#453f3c');
   P.F(0,19.033,.341,3.431,3.431,'#fff','hjClock');
   const peak=[x,26.819,z],l=X*.5+.156;
   quad([P.P(-l,H+.184,.156),P.P(l,H+.184,.156),peak],'#505055','two');
   beam(P.P(-l,H+.184,.156),peak,.064,.024,zinc,'fine',5);
   for(let j=0;j<17;j++){
    const t=(j+1)/18,r=l*(1-t),v=r-X*.5+.016;
    P.L(-r,H+.184+t*5.72,v,r,H+.184+t*5.72,v,.023,'#30353b')
   }
  }
  post(x,z,26.79,1.876,.021,'#756c5f','fine',5)
 }else{
  for(let a of [-PI/2,PI]){
   const P=side(a,a===PI?d:w),l=a===PI?w:d;
   for(let i=-4;i<=4;i++)for(let h of [6.22,9.93])P.B(i*l/9,h,.009,.013,h<7?2.087:4.82,.014,'#b48d69');
   for(let j=0;j<9;j++)P.B(0,7.611+j*.543,.01,l,.018,.018,'#b48f6c')
  }
 }
}
function hotel(b,detail){
 const {x,z,w,d}=b,H=15.54,P=planar(x-w*.5,z,-PI/2);
 if(!detail){
  box(x,H*.5,z,w,H,d,'#e4d1c2','wall',3.935);
  box(x,H+.075,z,w+.34,.269,d+.343,pearl);
  for(let j=0;j<11;j++){
   const u=(j-5)*4.219;
   P.A('rmGlass',j%5,u,1.635,.073,4.01,2.947);
   P.B(u,3.732,.133,4.207,1.103,.34,['#737270','#73624f','#353b42','#76614c','#5d5551'][j%5]);
   P.B(u,4.436,.098,4.21,.128,.328,pearl);
   P.A('rmDisplay',0,u,5.463,.027,4.104,1.874);
   P.B(u,6.873,.177,4.223,.809,.452,j%3===0?'#383d3c':'#6d5746');
   for(let h of [9.195,12.559]){
    P.F(u,h,.041,3.979,2.818,'#adc3ba','screenGlass');
    for(let k=-2;k<=2;k++)P.B(u+k*.839,h,.119,.064,2.9,.107,pearl);
    P.B(u,h+.747,.118,4.13,.074,.132,pearl)
   }
   P.B(u-2.073,11.269,.082,.233,7.76,.281,pearl);
   P.B(u-2.09,4.093,.091,.217,8.134,.266,'#a49079')
  }
  for(let u of [-19.516,19.516]){
   const a=planar(x-w*.5-.201,z+u,-PI/2);
   a.B(0,14.71,0,5.639,2.391,.455,'#dcbdba');
   for(let i=0;i<3;i++)a.B(0,15.719+i*.339,.013,6.12-1.139*i,.361,.645,pearl);
   const X=x-w*.5+2.67,Z=z+u;
   box(X,16.058,Z,3.766,1.777,3.767,'#e9dfd1');
   box(X,16.948,Z,3.926,.165,3.917,'#b96861');
   for(let a of [0,PI,PI/2,-PI/2]){
    const G=planar(X,Z,a);quad([G.P(-1.277,17.025,1.277),G.P(1.277,17.025,1.277),G.P(.307,19.645,.307),G.P(-.309,19.645,.307)],'#ab4c4d','two')
   }
  }
  for(let j=0;j<3;j++)P.B(1.162,15.48+j*.387,.121,16.15-2.53*j,.426,.52,j===2?'#e4dfd4':'#d7b5b2');
  for(let i=0;i<7;i++)P.B(-13.227,10.463+i*.263,.267,17.187,.034,.058,'#b29462');
  P.F(-13.227,11.197,.334,14.62,1.771,'#fff','hjHotel');
  for(let [u,l]of [[-19.002,4.371],[-5.311,11.731],[9.915,16.61]])P.B(u,3.728,.169,l,.089,.35,'#a19a83')
 }else{
  for(let j=0;j<7;j++){
   P.B(-21.356+j*2.681,11.245,.247,.037,2.177,.072,'#927a52');
   if(j===1||j===5)cooler(P,-21.166+j*3.902,12.14,.331)
  }
 }
}
function terrace(b,k,detail){
 const {x,z,w,d,h}=b;
 if(!detail){
  box(x,h*.5,z,w,h,d,k===14?'#c7ba9e':'#bd8274','wall',4.128);
  box(x,h-.406,z,w+.341,.773,d+.336,'#e8e4da');
  box(x,h+.059,z,w+.497,.178,d+.494,ivory);
  box(x,h+.162,z,w-.386,.084,d-.387,'#938e82')
 }
 const sides=[[x,z+d/2,0,w],[x+w/2,z,PI/2,d],[x,z-d/2,PI,w],[x-w/2,z,-PI/2,d]];
 for(let i=0;i<4;i++){
  const [X,Z,a,L]=sides[i],G=planar(X,Z,a);
  const main=i===0&&k===14||i===2&&(k===17||k===18)||i===1&&k===18;
  const n=Math.max(2,Math.round(L/4.146)),step=L/n;
  if(!detail){
   for(let j=0;j<n;j++){
    const u=(j+.5)*step-L*.5;
    for(let t of [5.859,9.447]){
     if(main)facade(G,u,t,step*.59,2.194,(j+1)%5);
     else sash(G,(j+i)%7,u,t,step*.581,2.007)
    }
    if(main){
     G.A('rmGlass',(j+2)%5,u,1.587,.086,step-.269,2.894);
     G.B(u,3.521,.206,step+.021,1.049,.458,j%4?'#8c7a68':'#c8c0ad');
     G.B(u-step*.5+.094,1.931,.123,.212,3.867,.437,'#a59073');
     G.B(u,.129,.222,step,.203,.509,'#99816f');
     for(let s of [-1,1])G.B(u+s*.988,1.605,.138,.038,2.86,.088,'#46474b');
     G.B(u,2.553,.154,step-.288,.06,.099,'#484744')
    }else sash(G,j%6,u,2.04,step*.648,1.967)
   }
   if(main)G.B(0,4.065,.187,L+.183,.177,.54,'#6a5346');
   G.B(0,11.21,.055,L+.22,.184,.31,pearl)
  }else if(main){
   for(let j=0;j<n;j++){
    const u=(j+.5)*step-L*.5;
    if(j===2||j===n-1)cooler(G,u+1.239,4.75,.313);
    for(let s of [-1,1])G.B(u+s*.093,1.494,.229,.025,.469,.038,'#bda47e')
   }
  }
 }
}
export function* gateFacade(b,k,detail){
 paints();
 if(k===11)bank(b,detail);
 else if(k===12)hotel(b,detail);
 else if(k===13)curvedBank(b,detail);
 else if(k===16)tower(b,detail);
 else terrace(b,k,detail);
 if(k===17){yield;entrance(detail)}
 yield
}
