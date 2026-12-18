// The east row opposite 名都 as photographed in May 2016, not its later
// neo-brick refit. The original material is only used as a visual reference.
// The two existing roof envelopes are retained; see research/east/人民南路.md.
import {plane,box,quad,post,beam,ao} from './gfx.js';
import {PI} from './layout.js';
import {planar,bikeRow} from './streetLife.js';
import {crown} from './urbanPaint.js';
import {pavementHeight} from './kerbs.js';
import {register} from './town.js';
import {rmPaint,rmCore,rmSign,rmBay,rmText,rmWindow,rmDisplay} from './haipai.js';
const white='#efeee6',gray='#737a7b',rust='#c16c5e',dark='#292f31',led='#ffdfb0';
const book=1,cinema=2;
export const specialShop=b=>b.x===2670&&b.z===557?book:b.x===2671&&b.z===586?cinema:0;
export const keyStreets=(x,z)=>x>2650.9&&x<2663&&z>542&&z<603;
// May 2016: successive scooter stands with clear breaks in front of
// the narrow bookshop and the cinema. The spacing is a visual estimate.
const frontStands=[
 [[2654.71,549.31,5,.116],[2654.64,558.05,6,-.114],[2654.53,563.29,3,-.021]],
 [[2654.49,576.71,7,.03],[2654.27,587.71,5,-.103],[2654.04,594.24,6,.08]]
];
const frontTrees=[[[2654.22,545.38,6.711,2.52],[2654.04,568.55,6.374,2.396]],[[2653.68,598.34,6.185,2.303]]];
const standStep=.852,lampX=2653.21,lampZ=571.54;
function westEdge(kind,detail){
 const row=kind-1;
 if(!detail){
  for(const [x,z,h,r] of frontTrees[row]){
   const base=pavementHeight(x,z);
   crown(x,z,h,r,z%3,'#d1ddb0');
   box(x,base+.014,z,1.415,.045,1.339,'#817f71','fine');
   plane(x,base+.039,z,1.277,1.234,'#6a6047','grass',1.26);
   post(x,z,base+.036,.89,.111,'#dadbd1','fine',7)
  }
  if(kind===cinema){
   const X=lampX,Z=lampZ,y=pavementHeight(X,Z);
   post(X,Z,y,7.671,.085,'#bbbfc1','solid',8);
   post(X,Z,y,1.201,.128,'#c29547','solid',8);
   const Q=planar(X,Z,-PI/2,y);
   for(const s of [-1,1]){
    Q.L(0,6.794,0,0,7.233,s*.47,.046,white);
    Q.L(0,7.233,s*.47,0,7.451,s*1.018,.046,white);
    Q.L(0,7.451,s*1.018,0,7.326,s*1.547,.046,white);
    Q.B(0,7.269,s*1.714,.4,.175,.641,'#666863','fine',true);
    Q.B(0,7.179,s*1.714,.35,.062,.567,led,'litDecor',true)
   }
  }
 }else for(const [x,z,n,rot] of frontStands[row]){
  bikeRow(null,x,z,n,PI/2+rot,standStep,Math.max(.031,pavementHeight(x,z)))
 }
}
export function reserveLetters(){
 const disk=(x,z,r)=>register('trees',{x,z,r},x,z,1.82,1.82);
 disk(lampX,lampZ,.129);
 for(const [x,z] of frontTrees.flat())disk(x,z,.177);
 for(const [x,z,n,rot] of frontStands.flat()){
  const a=PI/2+rot,c=Math.cos(a),s=Math.sin(a);
  for(let j=0;j<n;j++){
   const u=(j-(n-1)*.5)*standStep;
   for(let f of [-.416,.419])disk(x+u*c+f*s,z-u*s+f*c,.321)
  }
 }
 for(const [x,z,span] of [[2662,557,23],[2661,586,28]]){
  for(let j=0;j<=span;j++)register('trees',{x:x-.167,z:z+j-span*.5,r:.19},x-.167,z+j-span*.5,1.4,1.4)
 }
}
function roofLetters(P,text,u,y,step,size,detail){
 if(!detail){rmText(P,text,u,y,.274,step,size);return}
 for(let i=0;i<text.length;i++){
  const t=u+(i-(text.length-1)/2)*step,w=size*.48;
  for(let s of [-1,1]){
   P.B(t+s*w,y-.13,.084,.047,size+.56,.05,gray);
   P.L(t+s*w,y+.045,.079,t+s*w,y-size/2-.31,-1.02,.027,gray)
  }
  for(let j of [-1,0,1])P.B(t,y+j*size*.476,.1,w*2.07,.049,.062,gray)
 }
}
function bookFront(b,P,detail){
 const {B,F,L}=P;
 // The 2016 photo shows 海澜之家 across the lower central frontage and
 // 新华书店 as the narrow opening on the RIGHT, not a book-filled curtain wall.
 if(!detail){
  rmCore(b,14.37,'#deddd8','W');
  B(0,9.23,.128,23.052,10.468,.281,'#e1e1dc','solid');
  for(let [y,h] of [[5.415,1.92],[8.389,2.82],[11.777,2.18]]){
   for(let j=0;j<5;j++)rmWindow(P,-6.358+3.326*j,y,.315,3.327,h,j===4?4:1);
   B(.07,y+h/2+.085,.347,16.782,.157,.157,white);
   B(.07,y-h/2-.085,.348,16.867,.147,.166,'#b5b7b4')
  }
  B(8.989,9.371,.256,4.96,10.55,.261,'#e0e1df','solid');
  const q=[[4.16,14.43],[11.49,14.43],[11.49,17.21]];
  quad(q.map(([u,y])=>P.P(u,y,.279)),white,'two');
  B(9.905,14.271,.226,3.152,2.22,.256,white);
  rmText(P,'大丰书城',-1,13.73,.424,1.871,1.339);
  rmText(P,'新华书店',9.895,10.97,.461,1.886,1.505,true);
  B(8.891,1.713,.074,5.181,3.347,.152,dark,'solid');
  rmDisplay(P,8.89,1.573,.19,4.611,2.91,6);
  B(8.906,4.885,.28,5.173,3.987,.53,white,'solid',true);
  rmSign(P,'新华书店',9.046,4.979,.593,4.616,3.037);
  for(let j=0;j<3;j++)B(8.81,.06+j*.077,.881-.247*j,5.15,.128,.463,j===2?'#a6a39b':'#b5b2aa');
  plane(2657.91,.019,557,8.35,24.01,'#c6bfb4','plaza',3.4)
 }else{
  for(let j=-1;j<=1;j++)for(let s of [-1,1]){
   const x=s<0?-10.11+j*1.29:9.921+j*1.304;
   B(x,9.289,.403,.02,10.158,.023,'#999997')
  }
  for(let j=0;j<6;j++)for(let s of [-1,1]){
   const t=s<0?-9.74:9.415;B(t,5.072+j*1.731,.409,s<0?3.371:4.027,.023,.024,'#b8b8b3')
  }
  for(let i=0;i<5;i++)L(5+i*1.54,14.724+i*.578,.162,5+i*1.54,14.724+i*.578,-1.62,.065,gray);
  L(4.16,14.43,.38,11.55,17.23,.38,.095,gray);
  for(let j=0;j<4;j++)B(7.449+j*.843,2.914,.357,.637,.061,.253,led,'litDecor',true);
  for(let s of [-1,1])B(8.89+s*.143,1.488,.277,.05,.73,.087,'#bcaa8a')
 }
 rmBay(P,-9.466,4.068,'',detail,'#818784');
 rmBay(P,-.558,13.715,'HLA 海澜之家',detail,'#21375d',5)
}
function cinemaFront(b,P,detail){
 const {B,F,A,L}=P;
 // The 2016 image includes the shop to the north, before the recessed foyer.
 // Keep the gap between the two registered buildings open, including collisions.
 if(!detail){
  rmCore(b,11.823,'#cab5a1','W');
  B(-9.135,8.16,.116,9.73,7.882,.234,'#b6a28a','solid');
  for(let j=0;j<4;j++)rmWindow(P,-12.71+j*2.38,5.678,.247,2.351,2.356,j%2?4:1);
  B(-9.14,9.308,.253,9.73,4.873,.289,'#e2ddd4','solid');
  rmSign(P,'薇薇新娘',-9.185,9.366,.482,6.182,4.542);
  B(4.867,8.079,.113,18.262,7.801,.235,rust,'solid');
  for(let y of [7.303,10.911])B(4.874,y,.261,18.326,.201,.188,'#f1e7d8');
  B(4.824,11.91,.266,18.383,.116,.322,'#c3914c');
  for(let j=0;j<5;j++){
   const u=-2.438+j*3.641;
   B(u-1.817,9.12,.261,.128,3.434,.121,white);
   for(let side of [-1,1]){
    const t=u+side*.796;
    B(t,9.13,.283,1.024,1.858,.139,'#f8ece0');
    F(t,9.123,.363,.866,1.684,'#6a8393','screenGlass');
    L(t-.639,10.098,.402,t,10.382,.402,.055,white);
    L(t+.639,10.098,.402,t,10.382,.402,.055,white);
    B(t,10.085,.399,1.318,.075,.149,'#f0e7da')
   }
  }
  for(let i=0;i<6;i++)A('rmArch',i%3,.402+i*2.474,5.587,.306,2.517,2.182);
  B(-2.443,5.625,.459,3.86,3.567,.957,'#adaca3','solid',true);
  F(-2.443,5.624,.96,3.606,3.311,'#4e4545');
  B(-2.467,1.968,.079,3.635,3.968,.148,'#211f20','solid');
  rmDisplay(P,-2.48,1.86,.165,3.169,2.972,5);
  for(let s of [-1,1])B(-2.451+1.725*s,1.969,.252,.252,3.936,.517,'#c1ac97');
  B(-2.457,3.476,.691,3.912,.315,1.432,'#948a84','solid',true);
  for(let j=0;j<3;j++)B(-2.463,.058+j*.076,1.14-.291*j,4.061,.13,.598,'#ae9488');
  plane(2657.31,.021,586,7.793,28.118,'#c3b8ad','plaza',3.16)
 }else{
  // The timber backing is behind the white lettering; its slats are in
  // the atlas, not a second physical grid across the legible name.
  for(const s of [-1,1])B(-9.185+s*3.122,9.3,.449,.057,4.444,.094,'#c6b59f');
  for(let j=0;j<3;j++){
   const t=-1.29+j*4.75;
   A('rnUnit',0,t,8.568,.714,.835,.492);B(t,8.563,.505,.862,.541,.394,'#d6d4c9');
   L(t+.34,8.381,.58,t+.641,8.019,.301,.04,'#b0aca5')
  }
  for(let side of [-1,1]){
   const u=-2.46+side*1.252;
   L(u,.16,1.331,u,1.131,1.331,.035,gray);L(u,.19,.47,u,1.255,.47,.035,gray);
   L(u,1.131,1.331,u,1.255,.47,.04,'#d1d1c4');
   B(-2.46+side*.66,3.287,.732,.48,.062,.265,led,'litDecor',true)
  }
 }
 roofLetters(P,'吴良材眼镜',-9.064,13.079,1.59,1.324,detail);
 roofLetters(P,'大丰国际影城',5.556,13.341,2.477,1.971,detail);
 for(let [u,w,name,col] of [
  [-10.673,6.631,'吴良材眼镜','#cab28b'],[-5.805,3.093,'','#564847'],
  [.784,2.795,'柯达','#c9934e'],[3.65,2.929,'银梦娇','#443a3b'],
  [8.045,5.832,'JOSINY 卓诗尼','#d6cebe'],[12.473,3.027,'野鹿','#a93830']
 ])rmBay(P,u,w,name,detail,col)
}
export function heritageStore(b,kind,full){
 rmPaint();const P=planar(b.x-b.w/2,b.z,-PI*.5);
 if(kind===book)bookFront(b,P,full);else if(kind===cinema)cinemaFront(b,P,full);
 westEdge(kind,full)
}
