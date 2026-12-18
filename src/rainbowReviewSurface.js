// Material studies for the north-bank corner. All surfaces below are drawn
// from scratch: no raster, name, phone or person sampled out of a panorama.
import {PI,TAU,seeded} from './layout.js';
import {T,mats,canvas,material,grain,box,quad,post,beam,oval} from './gfx.js';
import {atlas,F,nightPaint} from './urbanPaint.js';
import {planar} from './streetLife.js';
import {sash} from './oldJunction.js';
import {northTower as R,towerTail as tail} from './rainbowReviewPlan.js';
const sides=[-1,1],white='#f2ebdd',brass='#af8a57';
export function riverCornerPaint(){
 if(mats.rvRubble)return;
 const rnd=seeded(934591);
 // Irregular inset stone panels and inset mortar, not repeating square brick.
 // Cut a jittered sample lattice along its local perpendicular bisectors.
 material('rvRubble',canvas(420,254,(g,w,h)=>{
  g.fillStyle='#544334';g.fillRect(0,0,w,h);
  const s=[];
  for(let i=-1;i<=15;i++)for(let j=-1;j<=10;j++)s.push([i*29+24*rnd(),j*27+21*rnd()]);
  for(const p of s){
   const [x,y]=p;let pts=[[-39,-39],[39,-39],[39,39],[-39,39]];
   for(const q of s){
    const dx=q[0]-x,dy=q[1]-y,L=Math.hypot(dx,dy);if(!L||L>79)continue;
    const dist=([a,b])=>a*dx/L+b*dy/L-L*.5+1.027,newPts=[];
    for(let i=0;i<pts.length;i++){
     const a=pts[i],b=pts[(i+1)%pts.length],u=dist(a),v=dist(b);
     if(u<=0)newPts.push(a);
     if((u<0)!==(v<0))newPts.push(a.map((c,j)=>c+(b[j]-c)*u/(u-v)))
    }pts=newPts
   }
   let v=.63+rnd()*.53;
   for(const [u,t,c]of [[1,0,'#442c23'],[.962,-1.6,'#ecd7b3'],[.947,.12,'rgb('+[183,143,114].map(q=>~~(q*v)).join(',')+')']]){
    g.fillStyle=c;g.beginPath();for(const [X,Y]of pts)g.lineTo(x+X*u,y+Y*u+t);g.closePath();g.fill()
   }
  }
  grain(g,w,h,39,rnd)
 },true),{side:T.DoubleSide});
 // Quay glass: reflected horizon in front of a shallow display case.
 const glass=atlas('rvBay',[3,1,308,268],[0,1,2],(g,w,h,tag)=>{
  const fill=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const grad=g.createLinearGradient(0,0,0,h);
  for(const [t,c]of [[0,'#1d2428'],[.13,'#473e37'],[.39,'#655244'],[.86,'#292d2a'],[1,'#191c20']])grad.addColorStop(t,c);
  fill(0,0,w,h,grad);
  for(let j=0;j<5;j++){
   let x=j*w/5;fill(x+2,34,w/5-4,109,'#332e2c');fill(x+6,36,4,98,'#a89168');
   for(let k=0;k<3;k++){
    fill(x+11,49+k*32,42,2,'#b79c74');
    for(let m=0;m<4;m++)fill(x+13+m*9,34+k*32,5+rnd()*3,12+rnd()*3,['#bfb392','#756443','#93857c','#c6b185'][~~(rnd()*4)])
   }
  }
  for(let j=0;j<7;j++){
   const x=(j+.5)*w/7;g.fillStyle='#f6d596';g.beginPath();g.ellipse(x,14+rnd()*6,4.2,1.8,0,0,TAU);g.fill()
  }
  if(!tag){
   fill(0,131,w,83,'#302923');fill(0,129,w,6,'#ecdb96');fill(0,138,w,37,'#8b7763');
   for(let j=0;j<14;j++){
    const x=j*22;fill(x+2,153+rnd()*7,18,9,'#554b4b');
    fill(x+4,152,13,5,'#ddbf92');fill(x+3,160,12,1,'#eadfc4')
   }
   fill(0,175,w,3,'#a68452')
  }
  for(let j=0;j<7;j++){
   const x=j*50,t=72+rnd()*32;fill(x,t,47,68,'#7690a136');fill(x,t-5,47,5,'#7b9fb94d');
   for(let y=0;y<2;y++)for(let q=0;q<4;q++)fill(x+1+q*11,t+4+17*y,8,10,'#24324033')
  }
  fill(0,161,w,37,'#e2d9bd1a');fill(0,193,w,2,'#efe3cc4b');
  for(let i=0;i<7;i++)fill(rnd()*w,0,1+rnd()*5,h,'#e5f1f518');
  for(const x of [0,w-5,w/2-2]){fill(x,1,5,h-1,'#2c2f30');fill(x,1,1,h-1,'#a59885')}
  if(tag===1){for(const x of [131,174]){fill(x,117,3,61,'#d0b882');fill(x+3,117,1,61,'#675c45')}}
  if(tag===2){
   const sky=g.createLinearGradient(0,0,0,h);
   for(const [y,c]of [[0,'#304350'],[.43,'#596e7b'],[.6,'#5a696f'],[.7,'#28353f'],[1,'#445466']])sky.addColorStop(y,c);
   fill(0,0,w,h,sky);
   for(let i=0;i<11;i++){let x=rnd()*w;fill(x,43+37*rnd(),27+rnd()*14,77,'#24333c68');fill(x,57+121*rnd(),2,77,'#c7daeb23')}
   for(let y of [180,183,191])fill(0,y,w,2,'#e3d3ae55')
  }
  grain(g,w,h,15,rnd)
 });nightPaint(glass,.19);
 const note=atlas('rvTrim',[2,2,398,112],[0,1,2,3],(g,W,H,i)=>{
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  if(i===0){
   r(0,0,W,H,'#21345a');g.lineWidth=6;g.strokeStyle='#dca278';
   for(let x of [83,148]){g.beginPath();g.ellipse(x,56,28,25,0,0,TAU);g.stroke()}
   g.beginPath();g.moveTo(111,48);g.lineTo(120,48);g.stroke();g.fillStyle='#efd7ab';
   // Only the product and glasses pictogram are safe to read from the blue board.
   g.font='600 57px '+F;g.fillText('眼 镜',268,59)
  }else if(i===1){
   r(0,0,W,H,'#e6e6e1');g.fillStyle='#272b32';g.font='bold 49px '+F;g.fillText('城 市    管 理',W/2,59)
  }else if(i===2){
   r(0,0,W,H,'#e6e5da');r(0,0,W,12,'#4d7d72');r(6,17,104,86,'#bab99e');
   r(125,19,256,7,'#849778');
   for(let j=0;j<7;j++){r(126,33+10*j,242-j%3*11,3,'#a7a29a');r(10,21+11*j,94,5,'#d8c9a3')}
  }else{
   r(0,0,W,H,'#116b51');r(4,4,W-8,H-8,'#e9e9d7');r(7,7,W-14,H-14,'#026554');
   g.fillStyle='#fff0d9';g.font='bold 53px '+F;g.fillText('大 华 路',W/2,51);g.font='20px Arial';g.fillText('DAHUA LU',W/2,91)
  }
 });nightPaint(note,.29)
}
export function shopEntrance(detail){
 const S=planar(2676,800);
 if(!detail){
  // This 3.5 m gap is bounded directly by the two existing pharmacy signs.
  // Avoid asserting a proper name from the partly blurred four-character sign.
  S.B(-4.298,3.405,.337,3.428,.989,.312,brass);
  S.A('rvTrim',0,-4.298,3.409,.51,3.37,.915);
  for(let [u,w,k]of [[-4.298,3.481,1],[9.117,3.396,0],[12.659,3.412,1],[16.131,3.274,0]]){
   S.B(u,1.503,.228,w+.074,2.776,.13,'#242729');
   S.A('rvBay',k,u,1.534,.302,w-.089,2.559);
   for(const s of sides)S.B(u+s*(w*.5+.027),1.508,.215,.174,2.876,.274,'#c2b29a')
  }
  return
 }
 for(let u of [-4.298,12.659])for(let s of sides){
  S.L(u+s*.135,1.047,.414,u+s*.135,1.777,.414,.018,'#d6c193','fine',6);
  for(let h of [1.108,1.734])S.L(u+s*.135,h,.307,u+s*.135,h,.424,.016,brass)
 }
 for(const [u,w]of [[-11.9,11.8],[-4.298,3.428],[2.5,9.75],[12.64,10.374]]){
  for(const h of [2.928,3.889])S.B(u,h,.519,w+.016,.032,.042,'#b59974','fine',true);
  for(let v=-w*.5+.66;v<w*.5;v+=1.573){
   S.B(u+v,2.896,.353,.317,.036,.147,'#d4be91','fine',true);
   S.B(u+v,2.871,.351,.252,.018,.084,'#fff0c9','litDecor',true)
  }
 }
 for(let i=0;i<10;i++){
  const u=(i-4.5)*3.6;
  for(let s of [-1,0,1])S.B(u+s*.813,5.537,.121,.049,2.48,.035,'#4e433d');
  for(let h of [5.214,5.936,6.584])S.B(u,h,.122,3.298,.039,.04,'#554c43');
  // Dark folded A/C screens, not additional storeys or addressable shops.
  if(i%3>0)for(let j=0;j<3;j++)if((i+2*j)%4!==1){
   let y=7.524+3.108*j;
   S.B(u-.161,y,.65,1.832,.644,.157,'#595553');
   for(let t=0;t<5;t++)S.B(u-.161,y+(t-2)*.114,.738,1.81,.039,.053,t%2?'#817975':'#756861')
  }
 }
}
// Red fascia, double drum, cream window rhythm and OPEN lattice crown at
// the east side of the north return. No inferred tenant for the partial text.
export function cornerTower(detail){
 const {x,z,r}=R,N=32,stone='#dcb98d',band='#94363d';
 const P=(a,R,y)=>[x+R*Math.sin(a),y,z+R*Math.cos(a)];
 const tube=(Y,h,R,c,m='solid',r2=R)=>{
  for(let j=0;j<N;j++){
   const a=j*TAU/N,b=(j+1)*TAU/N;
   quad([P(a,R,Y),P(b,R,Y),P(b,r2,Y+h),P(a,r2,Y+h)],c,m,[j/4,0,(j+1)/4,0,(j+1)/4,h/2,j/4,h/2])
  }
 };
 if(!detail){
  box(tail.x,4.61,tail.z,tail.w,9.28,tail.d,'#dfbf92','wall',5.18);
  box(tail.x,9.28,tail.z,tail.w+.276,.254,tail.d+.21,'#d6c3aa');
  box(tail.x,9.493,tail.z,tail.w+.127,.178,tail.d+.122,'#eee0c3');
  for(const s of sides){
   const q=planar(tail.x+s*tail.w/2,tail.z,PI*.5*s);
   for(let j=0;j<5;j++){
    let v=(j-2)*tail.d/5;
    q.A('rvBay',j%3===1?1:2,v,1.67,.036,3.491,3.011);
    q.B(v+1.777,1.98,.092,.261,3.998,.329,'#c49569');
    q.B(v,3.671,.133,3.739,1.011,.375,'#d7c5b3');
    for(let h of [5.58,7.994])sash(q,j,v,h,3.025,1.169,.102)
   }
   q.B(0,9.067,.161,tail.d,.216,.42,white);q.B(0,4.213,.128,tail.d,.147,.39,'#574941');
  }
  const rear=planar(tail.x,tail.z-tail.d/2,PI);
  for(let j=-1;j<=1;j++)for(let h of [2.414,5.592,8.01])sash(rear,j+3,3.187*j,h,2.03,1.43,.105);
  tube(-.05,3.526,r-.147,'#262c2d');tube(3.371,5.806,r-.182,stone,'wall');
  for(let j=-8;j<=7;j++){
   const a=(j+.5)*TAU/N,Q=planar(x,z,a),w=2*r*Math.tan(PI/N);
   Q.A('rvBay',j%3===0?1:2,0,1.679,r-.087,w-.038,3.002);
   Q.B(w*.5,1.672,r-.09,.086,3.132,.105,'#373a37');
   if(j%3===0)Q.B(w*.5,1.647,r+.016,.226,3.269,.291,'#ebd7b0');
   if(j%3!==1)sash(Q,(j+12)%8,0,5.262,w-.167,1.47,r-.005);
  }
  for(const [y,h,d,c,delta=0]of [
   [.017,.169,.095,'#5f554b'],[3.127,.103,.153,'#352c2b'],[3.21,.928,.113,'#eddfcd'],[4.126,.096,.157,'#52402f'],
   [6.092,.12,.035,white],[6.199,.822,.017,band],[7.009,.092,.33,white],[7.102,.623,.285,'#50494a',-.412],
   [7.709,.137,-.092,white],[7.822,1.223,-.14,'#a43f49'],[9.04,.159,-.084,white],[9.202,2.214,-.301,'#272b30'],
   [11.377,.233,.117,'#dac4a4'],[11.577,.119,.219,white],[11.676,.128,-.029,'#bba883']])tube(y,h,r+d,c,'solid',r+d+delta);
  oval(x,11.799,z,r+.056,r+.056,'#a39a87','slate',N,3.1);
  for(let j=0;j<N;j++){
   const q=planar(x,z,TAU/N*j);
   q.B(0,10.29,r-.222,.177,2.191,.212,'#dfcdb1');
   q.B(0,10.316,r-.108,.091,2.084,.059,white)
  }
  for(const [y,d,D] of [[7.096,r-.13,r+.324],[7.761,r-.214,r-.084],[9.202,r-.301,r-.063],[11.39,r-.32,r+.114],[11.593,r+.087,r+.22]]){
   for(let j=0;j<N;j++){
    let a=j*TAU/N,b=(j+1)*TAU/N;
    quad([P(a,D,y),P(b,D,y),P(b,d,y),P(a,d,y)],'#a79b8d','two')
   }
  }
  const D=3.027;
  post(x,z,11.768,1.089,D,'#dfba87','solid',N);
  for(let [y,h,d,c]of [[11.842,.142,.158,brass],[12.707,.148,.21,'#b9a286'],[12.833,.201,.109,white],[13.019,.069,.164,'#585452']])post(x,z,y,h,D+d,c,'solid',N);
  for(let j=0;j<16;j++)planar(x,z,TAU/16*j).B(0,12.327,D,.176,.697,.137,'#f3d5a3');
  // Leave sky visible between the meridians, including in the far LOD.
  const sphere=(u,v)=>P(u,D*.971*Math.cos(v),13.072+2.51*Math.sin(v));
  for(let j=0;j<18;j++)for(let k=0;k<8;k++){
   const a=j*TAU/18,t=k*PI/16;
   beam(sphere(a,t),sphere(a,t+PI/16),.042,.039,'#404847','fine',5)
  }
  for(let i=1;i<=6;i++){
   const t=i*PI/15,L=D*.971*Math.cos(t),Y=13.072+2.51*Math.sin(t);
   for(let j=0;j<N;j++)beam(P(j*TAU/N,L,Y),P((j+1)*TAU/N,L,Y),.029,.029,'#657074','fine',5)
  }
  post(x,z,15.506,.286,.105,'#d4c9ae','fine',9);
  return
 }
 for(let j=-7;j<=7;j++){
  const q=planar(x,z,(j+.5)*TAU/N);
  for(let u of [-.406,.406])q.B(u,10.30,r-.228,.047,1.868,.051,'#9f9b8d');
  for(let h of [9.365,11.237])q.B(0,h,r-.222,.809,.062,.068,'#b6b7a7');
  if(j%3===0){
   q.B(0,8.15,r-.093,.614,.465,.07,'#ecdbbd');q.B(0,8.168,r-.044,.522,.369,.07,'#625654');
   q.B(0,8.168,r+.003,.035,.393,.037,'#e8d8ba')
  }
  for(let k=0;k<4;k++)q.B(0,7.22+k*.122,r+.229-k*.081,.98,.03,.071,'#393739')
 }
 for(const v of [-1,1])for(let j=0;j<3;j++){
  const q=planar(tail.x+v*tail.w*.5,tail.z,PI*.5*v);
  q.B((j-1)*5.07,4.061,.469,4.667,.049,.168,'#8e7b68');
 }
}
