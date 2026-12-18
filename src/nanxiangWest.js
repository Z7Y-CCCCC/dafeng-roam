// Redrawn letterforms and arrows; none of the references ship as pixels.
// Field notes and the road evidence keys: research/civic/nanxiangWest.
import {canvas,mats,material,beam,post,face,box,quad,plane} from './gfx.js';
import {F} from './urbanPaint.js';
import {plantedDivider,roadBand} from './avenueSections.js';
import {nxLantern} from './nanxiangSignals.js';
import {livingTree} from './foliage.js';
const white='#f7f7f2',silver='#bcc5c8',edge='#78838a',PI=Math.PI;
const signs=[
 // axis station, traffic direction, material, width, height, centre height
 [-3687,-1,'nxwJin',4.35,3.58,7.21],    // a101, n101 and route101
 [-2066,1,'nxwPark',4.46,2.94,6.83],     // a108a and route108
 [-1972,-1,'nxwShen',3.91,1.8,6.68],    // n108 and route108n
 [-38,1,'nxwPlum',3.83,3.03,6.84],       // s111 and route111
 [1847,1,'nxwMin',4.38,3.84,7.41]         // a115, s115 and route115
];
export function initWestSigns(){
 if(mats.nxwMin)return;
 function panel(key,w,h,paint,brown=false){
  material(key,canvas(w,h,(g,W,H)=>{
   const wash=g.createLinearGradient(0,0,W*.18,H);
   wash.addColorStop(0,brown?'#704032':'#104c97');wash.addColorStop(1,brown?'#623d30':'#0c3979');
   g.fillStyle=wash;g.fillRect(0,0,W,H);
   g.strokeStyle='#f7faf4';g.lineWidth=7;g.lineJoin='round';g.beginPath();g.roundRect(9,9,W-18,H-18,13);g.stroke();
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=white;
   const text=(s,x,y,em,max,latin=false)=>{
    g.font=(latin?'bold ':'600 ')+em+'px '+(latin?'Arial, sans-serif':F);g.fillText(s,x,y,max)
   };
   const arrow=(x,y,w,h,a)=>{
    g.save();g.translate(x,y);g.rotate(a);g.beginPath();
    for(const [u,v]of [[0,-.5],[.5,-.04],[.178,-.12],[.178,.5],[-.178,.5],[-.178,-.12],[-.5,-.04]])g.lineTo(u*w,v*h);
    g.closePath();g.fill();g.restore()
   };
   paint(text,arrow,g,W,H)
  }),{shadow:false,wrap:false})
 }
 panel('nxwLane',576,380,(text,arrow,g)=>{
  g.lineWidth=3;
  for(let j=1;j<4;j++){g.beginPath();g.moveTo(144*j,31);g.lineTo(144*j,353);g.stroke()}
  for(let j=1;j<4;j++)arrow(144*j+72,191,55,262,0);
  g.beginPath();g.lineWidth=14;g.moveTo(105,326);g.lineTo(105,103);g.bezierCurveTo(105,24,46,26,46,103);g.lineTo(46,126);g.stroke();
  arrow(46,126,54,90,PI)
 });
 panel('nxwJin',672,552,(text,arrow,g)=>{
  g.lineWidth=5;g.beginPath();g.moveTo(10,276);g.lineTo(662,276);g.stroke();
  arrow(127,143,116,178,0);text('常丰路',410,94,102,379);text('CHANG FENG RD',410,175,36,348,true);text('상 풍 로',410,226,31,303);
  text('锦丰路',238,366,105,375);text('JIN FENG RD',238,449,38,334,true);text('금 풍 로',238,496,31,299);arrow(543,414,118,173,PI*.25)
 });
 panel('nxwPark',896,582,(text,arrow,g)=>{
  text('苏州盐城沿海合作开发园区',448,160,98,816);
  // The small English legend is illegible. Keep only the verified place
  // name rather than inventing the spelling on the photographed board.
  g.fillRect(252,405,455,34);g.beginPath();g.moveTo(155,422);g.lineTo(283,366);g.lineTo(283,478);g.closePath();g.fill()
 });
 panel('nxwShen',704,324,(text,arrow)=>{
  arrow(124,153,106,165,-PI*.25);text('申丰路',435,93,115,381);text('SHEN FENG RD',435,190,44,379,true);text('신 풍 로',435,249,35,270)
 });
 panel('nxwPlum',704,554,(text,arrow,g)=>{
  text('梅花湾景区',352,105,105,612);text('Plum Bay',352,195,66,572,true);text('매화베이 관광지역',352,267,42,568);
  text('4.8',426,360,105,174,true);text('km',565,375,56,102,true);
  g.fillRect(169,447,430,28);g.beginPath();g.moveTo(74,461);g.lineTo(210,415);g.lineTo(210,507);g.closePath();g.fill()
 },true);
 panel('nxwMin',768,672,(text,arrow,g)=>{
  text('人民路',547,109,98,324);text('REN MIN RD',547,180,40,301,true);text('인 민 로',547,232,35,230);
  text('益民路',216,341,105,333);text('YI MIN RD',216,425,41,280,true);text('익 민 로',216,480,34,210);
  g.beginPath();for(const [x,y] of [[293,550],[356,510],[356,535],[426,535],[426,565],[356,565],[356,590]])g.lineTo(x,y);g.closePath();g.fill();
  arrow(554,442,83,221,0);g.fillRect(540,542,27,79);
  g.fillStyle='#124587';g.lineWidth=9;g.beginPath();g.moveTo(390,550);g.lineTo(433,501);g.lineTo(690,501);g.lineTo(690,599);g.lineTo(433,599);g.closePath();g.fill();g.stroke();
  g.fillStyle=white;text('金丰路',557,552,67,227)
 });
}
// Each support is in an observed main/frontage island. A leaf gap is
// reserved by the caller; panels face the oncoming car, not the houses.
export function westSigns(e,l,h,disks){
 if(e.k!==5||e.oneWay||!e.controlled)return;
 if(e.westSignal&&l<.001)westBackdrop(e);
 if(e.controlled===101){
  for(const [s,stop] of [[-1,-3891],[1,-3775]]){
   const a=Math.max(l,(-4018.7-e.a.x)/e.u),b=Math.min(h,(stop-e.a.x)/e.u);
   if(b>a)roadBand(e,a,b,s*19.67,.135,.059,white,'laneDash',8.915)
  }
 }
 const station=x=>(x-e.a.x)/e.u;
 for(const [x,s,key,W,H,Y]of signs){
  const t=station(x);
  if(t<l||t>=h)continue;
  const d=14.57*s,p=e.point(t,d),a=Math.atan2(-e.u*s,-e.v*s);
  const P=(q,y,z=0)=>{const b=e.point(t+z*s,d+(key==='nxwShen'?s:-s)*q);return[b.x,y,b.z]};
  const steel=key==='nxwMin'?silver:'#666f73',centre=1.24+W*.5,A=centre-W*.5,B=centre+W*.5;
  post(p.x,p.z,.156,Y+H*.5-.1,.135,steel,'solid',9);
  post(p.x,p.z,.151,1.07,.177,edge,'fine',7);
  for(const f of [-.377,.377,...H>3?[0]:[]]){
   const y=Y+H*f;beam(P(0,y),P(B-.084,y),.068,.06,steel,'solid',6);
   post(p.x,p.z,y-.076,.151,.163,'#556169','solid',8)
  }
  face(...P(centre,Y,-.118),W,H,white,key,a);
  face(...P(centre,Y,.129),W,H,'#a0abac','fine',a+PI);
  for(const f of [-.44,-.145,.145,.44]){
   const y=Y+H*f;
   beam(P(A+.051,y,.157),P(B-.051,y,.157),.03,.041,edge,'fine',4)
  }
 }
 // The two discs share a pole. Place these only at seen noses and never
 // duplicate the western boards on the eastern avenue.
 for(const [x,s]of [[-1632,-1],[310,-1],[1823,1]]){
  const t=station(x);if(t<l||t>=h)continue;
  if(e.outerIslands?.some(q=>q.side===s&&q.start<t&&t<q.end&&q.inner>12))disks(e,t,s*14.54)
 }
}
export function westBoardGap(x,side){
 return signs.some(s=>s[1]===side&&Math.abs(x-s[0])<4.48)
}
// The playable road now reaches the signal, not the old crop at -3938.
// Keep only the roads beyond the actual turn as distant scenery.
function westBackdrop(base){
 const mid=(-3938-base.a.x)/base.u;
 const e={...base,point:(t,d=0)=>base.point(t+mid,d)};
 const P=(w,d,y)=>{const q=e.point(-w,d);return [q.x,y,q.z]};
 const place=(a,b,d,width,y,c,m='linePaint',tile=0)=>{
  const p=e.point(-(a+b)*.5,d);plane(p.x,y,p.z,b-a,width,c,m,tile,e.angle)
 };
 const W=251;
 place(mid,W,0,52.5,.014,'#dfd9c9','walk',5.17);
 place(mid,W,0,46.04,.0349,'#c3c7cc','street',7.72);
 const hedges=(offset,r,a,b)=>{
  const q={...e,joinA:0,joinB:0,profile:{...e.profile,mid:r},medians:[[-b,-a]],point:(t,d=0)=>e.point(t,offset+d)};
  plantedDivider(q,-b,-a,false)
 };
 const gap=[[mid+17.9,W]];
 for(const [a,b]of gap){
  hedges(0,2.134,a,b);
  for(const s of [-1,1]){
   hedges(s*14.56,1.5,a,b);
   for(const d of [2.36,12.56,22.74])place(a,b,d*s,.139,.051,white);
   for(const d of [5.777,9.161,19.67])for(let w=a+1.89;w<b-.45;w+=8.847)place(w,Math.min(w+4.39,b),d*s,.137,.052,white);
   for(let i=a+4.33;i<b-2;i+=9.46){
    if(s<0&&Math.abs(i-27)<5.1)continue;
    const p=e.point(-i,14.57*s),h=6.76+.71*Math.sin(i*2.87);
    livingTree(p.x,p.z,h,h*.433,i*3.74,'#d5e5b5',i<60?'setback':'back',.18);
    if(i>60)post(p.x,p.z,.157,1.3,.149,'#dcd7cf','fine',5)
   }
   for(let i=a+11.8;i<b-1;i+=37.7)nxLantern(e,-i,14.59*s,false,false)
  }
 }
 for(const s of [-1,1]){
  // A line of trees behind the parallel road, outside the traffic deck.
  for(let i=1;i<258;i+=6.35){
   if(Math.abs(i-mid)<14)continue;
   const o=e.point(-i,s*(28.21+1.97*Math.sin(i*.832))),H=7.81+Math.cos(i)*1.474;
   livingTree(o.x,o.z,H,H*.57,i*.876,'#c8d9aa','back',.04)
  }
 }
 // The line of the distant road starts curving south in rim101b. Its
 // terminal geometry is hidden by the planted fringe, not a roadblock.
 let w=W,z=0;
 for(let i=0;i<6;i++){
  const d=29,drift=1.85+i*1.155;
  const q=e.point(-w-d*.5,z-drift*.5),a=e.angle+Math.atan2(drift,d);
  plane(q.x,.033+i*.0004,q.z,Math.hypot(d,drift)+2,45.78,'#c3c7cc','street',7.72,a);
  for(const s of [-1,1])for(let f of [.16,.53,.91]){
   const x=e.point(-w-d*f,z-drift*f+s*23.98);
   livingTree(x.x,x.z,7.66+Math.sin(w),5.066,w*f,'#bfdbb7','back',.04)
  }
  w+=d;z-=drift
 }
 // rim101a: white lane arrows on blue (no inferred street text).
 const a=PI*.5-e.angle;
 const mast=(w,d,H,color)=>{const p=e.point(-w,d);post(p.x,p.z,.12,H,.109,color,'solid',7)};
 mast(27,-14.48,7.23,silver);
 for(const h of [5.75,6.87])beam(P(27,-14.48,h),P(27,-9.19,h),.063,.052,silver,'solid',6);
 face(...P(26.88,-10.997,6.33),3.675,2.428,white,'nxwLane',a);
 face(...P(27.088,-10.997,6.33),3.675,2.428,'#9ea8ac','fine',a+PI);
 for(const d of [4.08,7.46,10.839]){
  const p=e.point(-12.2,-d);
  plane(p.x,.065,p.z,1.262,5.147,white,'rnArrow161',0,e.angle-PI*.5)
 }
 const cross=mid-7.37;
 place(cross-2.34,cross+2.34,0,45.75,.062,white,'stripes',1.044);
 place(mid-base.westSignal.bar-.177,mid-base.westSignal.bar+.177,-7.47,10.31,.06,white);
 const ss=mid+16.46;
 mast(ss,-14.5,6.94,'#646d70');
 beam(P(ss,-14.5,6.67),P(ss,-2.822,6.67),.089,.066,'#596569','solid',6);
 for(const d of [-9.44,-4.27]){
  const p=e.point(-ss,d);box(p.x,6.17,p.z,.365,1.486,.563,'#242829');
  for(const [j,lamp] of ['signalB','laneAmber1','laneGreen1'].entries()){
   face(...P(ss-.212,d,6.63-.464*j),.372,.372,white,lamp,a)
  }
 }
}
// y110 + south110: a tapered solid parapet with a dark metal tube,
// not the open riverfront balustrade used at the outer edge.
export function westBridgeWall(e,g,a,b,near){
 const side=g.side,off=side*(g.inner+g.outer)*.5,len=b-a;
 const P=(t,d,y)=>{const q=e.point(t,off+d);return[q.x,y,q.z]};
 if(!near){
  for(const sign of [-1,1]){
   const f=sign>0?a:b,t=sign>0?b:a;
   const end=f===a?-1:1;
   const u=.216*sign,v=.143*sign;
   for(const [d,D,y,Y,col]of [[u,u,.019,.25,'#aaa79c'],[u,v,.25,.784,'#d3cbb8'],[v,v,.784,.864,'#dedbce']]){
    quad([P(f,d,y),P(t,d,y),P(t,D,Y),P(f,D,Y)],col,'edgeStone',[0,0,len/3.787,0,len/3.787,Y-y,0,Y-y]);
   }
   quad([P(f,.215*end,.028),P(f,-.215*end,.028),P(f,-.144*end,.862),P(f,.144*end,.862)],'#bab7ae')
  }
  quad([P(a,.143,.864),P(b,.143,.864),P(b,-.143,.864),P(a,-.143,.864)],'#ded9c8','edgeStone',[0,0,len/3.787,0,len/3.787,.14,0,.14]);
  beam(P(a,0,1.037),P(b,0,1.037),.065,.065,'#586b60','solid',7);
  const n=Math.max(1,Math.ceil(len/2.597));
  for(let j=0;j<n;j++){
   const [x,,z]=P(a+(j+.5)*len/n,0,.888);
   box(x,.94,z,.122,.177,.123,'#607067')
  }
  // A solid bridge deck under the otherwise unpaved 1.9m service gap.
  const u=e.point((a+b)*.5,14.65*side);
  plane(u.x,.035,u.z,len+.034,3.4,'#bbb7ab','walk',2.53,e.angle)
 }else{
  for(let x=Math.ceil((e.a.x+e.u*a+790.1)/3.789)*3.789-790.1;x<e.a.x+e.u*b;x+=3.789){
   const t=(x-e.a.x)/e.u;
   for(const sign of [-1,1]){
    beam(P(t,.216*sign,.27),P(t,.144*sign,.78),.007,.007,'#a6a191','fine',4)
   }
  }
 }
}
