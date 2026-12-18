// Only the two public edges are modelled here. The layout of the courtyard,
// the bridge opening and the guide stops are deliberately not inferred here.
import {T,mats,material,canvas,F,box,post,beam,plane,quad,face,PI,seeded,atlas,nightPaint,sign} from './siteKit.js';
import {livingTree} from './foliage.js';
import {fan} from './crownVolume.js';
import {planar} from './streetLife.js';
import {streets} from './town.js';
import {pavementHeight} from './kerbs.js';
import {station,northRoad,canalRoad} from './hengdaEdgePlan.js';

const granite='#c1bbb2',cap='#d9d2c5',steel='#646865';
function bankMaterials(){
 if(mats.hdBankIron)return;
 material('hdBankIron',canvas(512,170,(g,w,h)=>{
  for(let j=0;j<12;j++){
   const u=j*w/12;
   g.fillStyle='#585856';g.fillRect(u,6,5.91,h-12);
   g.fillStyle='#b5b6ab';g.fillRect(u+1,6,2,h-12)
  }
  g.fillStyle='#535651';g.fillRect(0,26,w,6);g.fillRect(0,h-12,w,6);
  g.fillStyle='#a8a99f';g.fillRect(0,25,w,2)
 }),{alphaTest:.39,side:T.DoubleSide,shadow:false});
 material('hdSchoolSign',canvas(210,362,(g,w,h)=>{
  g.fillStyle='#e0e5e3';g.fillRect(0,0,w,h);g.fillStyle='#154a86';g.fillRect(4,4,w-8,h-8);
  g.fillStyle='#fbf4d4';g.beginPath();g.moveTo(104,22);g.lineTo(190,178);g.lineTo(20,178);g.closePath();g.fill();
  g.strokeStyle='#192737';g.lineCap='round';g.lineWidth=11;
  g.beginPath();g.moveTo(94,89);g.lineTo(88,126);g.lineTo(67,155);
  g.moveTo(88,126);g.lineTo(114,153);g.moveTo(72,121);g.lineTo(94,96);g.lineTo(126,122);
  g.moveTo(133,119);g.lineTo(139,140);g.lineTo(126,158);g.moveTo(139,140);g.lineTo(154,157);g.stroke();
  g.fillStyle='#192737';for(const [x,y,r]of [[97,72,10],[132,105,8]]){
   g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()
  }
  g.fillStyle='#f4f3e8';g.font='bold 89px '+F;g.textAlign='center';g.textBaseline='middle';g.fillText('学校',105,272,190)
 }),{wrap:false,shadow:false});
}
// Replace the opaque wall, not the canal barrier. The thin metal railing
// across the water is distinct from the stone balustrade beside Yuhong Rd.
export function canalRails(k){
 bankMaterials();
 for(const [x,w]of [[46.388,206.022],[191.138,62.72]]){
  const street=-250.421,far=-228.248;
  for(const z of [street,far])k.wall(x,z,w,.297,.85,-.022);
  box(x,.119,street,w,.217,.34,'#999489');
  box(x,.242,street,w,.092,.309,granite);
  box(x,.785,street,w,.123,.17,granite);
  box(x,1.037,street,w,.129,.202,cap);
  box(x,1.094,street,w,.053,.245,'#d4ccc1','fine');
  // Real openings between stone spindles, even when seen along the bank.
  const bays=Math.round(w/2.41),pitch=w/bays;
  for(let i=0;i<=bays;i++){
   const u=x-w*.5+i*pitch;
   box(u,.663,street,.222,1.143,.283,granite);
   box(u,1.221,street,.257,.127,.312,cap,'fine');
   box(u,1.305,street,.191,.05,.243,granite,'fine');
   if(i===bays)continue;
   for(let j=1;j<=7;j++){
    const X=u+.108+(pitch-.216)*j/8;
    box(X,.504,street,.104,.456,.133,j%2?granite:'#b7b3aa','fine')
   }
  }
  box(x,.232,far,w,.554,.316,'#b9aa99','hdStone',3.11);
  box(x,.513,far,w,.116,.371,'#9d9588');
  box(x,1.281,far,w,.059,.061,steel,'fine');
  face(x,.917,far,w,.74,'#dddcd7','hdBankIron',PI,bays);
  for(let j=0;j<=bays;j++)box(x-w*.5+j*pitch,.919,far,.053,.741,.058,steel,'fine')
 }
}
// World X ties the observed furniture to a street edge, not to the
// residential grid. The height is read from the same profile as footsteps.
function roadside(k,e,X,d){
 const p=e.point(station(e,X,d),d);
 return {...k.s.local(p.x,p.z),y:pavementHeight(p.x,p.z)}
}
function tree(k,e,X,d,i,north){
 const {x,z,y}=roadside(k,e,X,d),r=seeded(1276000+Math.round(X*10));
 const h=(north?6.61:7.8)+r()*1.26,R=(north?3.04:2.62)+r()*.84;
 livingTree(x,z,h,R,r()*PI,['#b1c997','#a4bf85','#c4d497','#a1bb80'][i%4],'street',y,false,north?null:e.angle);
 // The Huang Hai crowns retain dark foliage in the December view. Only
 // their core keeps leaves; the surrounding sprays continue to age normally.
 if(north)for(let j=0;j<7;j++){
  const a=j*2.39996+r()*.42,h0=h*(.503+r()*.24),r0=R*(.185+r()*.33);
  fan(x+Math.sin(a)*r0,y+h0,z+Math.cos(a)*r0,R*(1.07+r()*.34),h*.559,a,.21+r()*.493,'#a8be89','cedar',.092)
 }
 k.circle(x,z,h*.019,h*.66)
}
// A dark shelter with three differently coloured display cases. The pattern
// and the river motif are original artwork, not a guessed timetable or ad.
export function northShelter({B,A}){
 if(!mats.hdCases)nightPaint(atlas('hdCases',[3,1,256,288],[0,1,2],(g,w,h,j)=>{
  const r=seeded(44103+j*17);
  g.fillStyle=['#a4cac2','#a3413a','#759781'][j];g.fillRect(0,0,w,h);
  g.fillStyle=['#176959','#8a372d','#345e58'][j];g.fillRect(0,0,w,55);
  g.fillStyle='#f2e8cb';g.font='bold 21px '+F;
  g.fillText(['恒达世纪新城','文明出行','黄海东路'][j],128,29,212);
  if(!j){
   for(let row=0;row<6;row++){
    const y=76+row*33;
    g.fillStyle='#ebeee3';g.fillRect(9,y-11,238,26);
    g.fillStyle='#346258';g.fillRect(16,y,219,1.75);
    for(let i=0;i<14;i++){
     g.fillStyle=i===6?'#bc4d3d':'#2d716a';g.beginPath();g.arc(19+16.25*i,y,i===6?5.6:2.7,0,2*PI);g.fill()
    }
   }
  }else{
   g.fillStyle=j===1?'#eabb8a':'#c9d6bc';g.beginPath();g.arc(128,154,58,0,2*PI);g.fill();
   for(let i=0;i<27;i++){
    g.fillStyle=(j===1?['#a85345','#c47450']:['#467364','#699d86'])[i%2];
    const y=151+r()*62;
    g.fillRect(i*10-6,y,12,288-y)
   }
   for(let i=0;i<12;i++){
    g.strokeStyle=i%2?'#f2e4bb':'#fff6d0b8';g.lineWidth=2;
    const y=208+i*6;
    g.beginPath();g.moveTo(0,y);g.bezierCurveTo(62,y-23,170,y+23,w,y-7);g.stroke()
   }
  }
 }),.25);
 B(0,2.683,.221,7.67,.128,2.423,'#343d3e','solid',true);
 B(0,2.773,.208,7.847,.106,2.511,'#626766');
 B(0,2.851,.143,7.761,.052,2.23,'#90958d');
 B(0,2.593,1.195,7.267,.04,.061,'#ffefd1','litDecor');
 B(0,2.284,-.577,6.619,.397,.153,'#384743');
 A('hdSmall',4,0,2.3,-.487,2.191,.41);A('hdSmall',4,0,2.3,-.671,2.191,.409,PI);
 for(let i=-1;i<=1;i++){
  B(i*2.087,1.349,-.586,2.083,1.651,.173,'#283738','solid');
  A('hdCases',1+i,i*2.087,1.352,-.492,1.926,1.468);
  A('hdCases',1-i,i*2.087,1.352,-.681,1.926,1.468,PI)
 }
 for(const s of [-1,1]){
  B(s*3.244,2.558,.046,.086,.154,1.991,'#384444');
  B(s*3.246,1.361,-.592,.147,2.635,.172,'#3b4346','solid')
 }
}
function ribbon(k,e,start,end,count,offset){
 const first=roadside(k,e,start,offset),last=roadside(k,e,end,offset);
 const L=end-start,dx=last.x-first.x,dz=last.z-first.z;
 const point=(t,d,Y)=>[first.x+dx*t-e.v*d,first.y+(last.y-first.y)*t+Y,first.z+dz*t+e.u*d];
 const strip=(d,h,D,H,c,m,scale)=>{
  quad([point(0,d,h),point(1,d,h),point(1,D,H),point(0,D,H)],c,m,[0,0,L/scale,0,L/scale,1,0,1])
 };
 for(const q of [-1,1]){
  strip(.612*q,-.032,.612*q,.15,'#c6c6b9','edgeStone',5.87);
  strip(.612*q,.15,.405*q,.15,'#dcd9cb','edgeStone',5.87);
  strip(.501*q,.128,.475*q,.671,'#a4c484','dfLeafBank',3.39)
 }
 strip(-.469,.626,.469,.626,'#bccf8e','dfLeafBank',2.47);
 // Several short aligned volumes rather than one large axis-aligned fence.
 const n=Math.ceil(L/3.91);
 for(let i=0;i<n;i++){
  const [x,_,z]=point((i+.5)/n,0,0);
  k.wall(x,z,L/n,1.221,.79)
 }
 for(let i=0;i<count;i++)tree(k,e,start+(i+.5)*L/count,offset,i,true)
}
function bins(k,e,X,d,compact){
 const colors=compact?['#356b8d','#ad4942','#414644']:['#bb5045','#434748','#2d5686','#393b39'];
 const step=compact?.446:.581;
 for(const [i,c]of colors.entries()){
  const {x,z,y}=roadside(k,e,X+step*(i-(colors.length-1)/2),d);
  const H=compact?.827:.94,W=step-.033,D=compact?.374:.52;
  box(x,y+H*.5,z,W,H,D,compact?'#b9bab3':c);
  box(x,y+H-.026,z,W+.047,.088,D+.071,compact?'#737875':c,'fine');
  box(x,y+H+.039,z,W-.041,.068,D-.027,c,'fine');
  box(x,y+H*.768,z+(compact?1:-1)*(D*.5+.007),W*.79,H*.218,.018,compact?c:'#383b3c','fine');
  box(x,y+H*.772,z+(compact?1:-1)*(D*.5+.018),W*.61,H*.104,.012,'#20262a','fine');
  k.wall(x,z,W+.02,D+.02,H+y+.09)
 }
}
// Loop-back lamp arm and the school warning plate in the westbound view.
function loopLight(k,e,X,school=false){
 const {x,z,y}=roadside(k,e,X,-8.14),h=8.1+y;
 post(x,z,y,h-y,.083,'#e6e6dc','solid',8);
 post(x,z,y,.37,.134,'#a9aaa5','fine',8);
 post(x,z,h,.153,.105,'#9fa6a3','fine',8);
 const point=(d,Y)=>[x+e.v*d,h+Y,z-e.u*d];
 for(const dy of [0,.079]){
  let a=point(.66,-1.349+dy);
  for(let i=0;i<=9;i++){
   const t=PI*i/9;
   const b=point(-.104-Math.sin(t)*.635,-.93-.422*Math.cos(t)+dy);
   beam(a,b,.028,.028,'#cfd0c9','fine',5);a=b
  }
  beam(a,point(2.428,-.256+dy),.033,.028,'#d8dbd5','fine',5)
 }
 beam(point(2.14,-.26),point(2.911,-.16),.116,.07,'#707b7d','fine',7);
 beam(point(2.24,-.355),point(2.85,-.261),.063,.038,'#f9ebce','litDecor',6);
 k.circle(x,z,.115,h);
 plane(x,.083,z-3.74,12.02,14.29,'#fff','lightCone');
 if(school){
  box(x-.083,y+2.862,z,.102,1.325,.799,'#bcbfbd','fine');
  face(x-.148,y+2.862,z,.803,1.332,'#fff','hdSchoolSign',-PI/2)
 }
}
function schoolFront(k,e){
 const gateX=3011.035,{x,z}=roadside(k,e,gateX,13.117),a=-e.angle;
 const {P,B,L,F,A}=planar(x,z,a,.036);
 const wall=(dx,dz,w,d,h)=>{
  const [X,_,Z]=P(dx,0,dz);k.wall(X,Z,w+d*.029,d+w*.029,h)
 };
 // Thin fence either side of the photographed masonry ends. No simulated
 // yard, resident access, route through the gate or indoor school sessions.
 for(const [start,end]of [[-30.65,-9.14],[10.145,28.79]]){
  const w=end-start,c=(end+start)/2,n=Math.round(w/3.3);
  B(c,.212,0,w,.425,.366,'#655b53');
  B(c,1.855,0,w,.074,.059,'#444948');
  face(...P(c,1.079,0),w,1.536,'#777a74','hdBankIron',a,w/2.38);
  for(let j=0;j<=n;j++){
   const X=start+j*w/n;B(X,1.167,0,.103,1.951,.111,'#383d3e');
   if(j>0&&j%2===1){
    B(X-w/n*.5,1.102,.117,2.221,.757,.074,'#533f3a');
    B(X-w/n*.5,1.104,.165,2.093,.647,.025,'#cdc3ae');
    for(const k of [-1,0,1])B(X-w/n*.5+k*.544,1.147,.18,.471,.079,.022,k%2?'#978f7d':'#955953')
   }
  }
  wall(c,0,w,.412,2.105)
 }
 const grey='#403e3a',trim='#dad3c6';
 for(const s of [-1,1]){
  const dx=s*9.56;
  for(const col of [-.572,0,.572]){
   B(dx+col,1.891,-.143,.568,3.788,.96,col===0?grey:trim);
   if(col!==0)for(let j=0;j<15;j++)B(dx+col,.122+j*.246,.34,.555,.016,.025,'#9a958c')
  }
  wall(dx,-.143,1.73,.973,3.794)
 }
 // Street-facing west name wall and east booth, as seen looking south.
 B(6.59,1.46,-.195,4.714,2.94,.803,grey);
 B(6.61,2.034,.235,4.205,1.037,.112,'#ccbda3');
 B(8.505,1.084,.237,.41,2.063,.123,'#ccbda3');
 sign('盐城市大丰区幼儿园',...P(6.602,2.028,.304),3.961,.63,a,{fg:'#72502e',light:false});
 wall(6.59,-.195,4.721,.811,2.965);
 B(-6.567,1.691,-1.68,4.692,3.394,3.636,'#706f67');
 B(-6.575,3.503,-1.681,5.163,.255,4.048,'#42413c','solid',true);
 B(-6.572,3.657,-1.675,5.247,.096,4.143,'#8d8f82');
 B(-6.506,1.624,.147,2.804,1.552,.131,grey);
 A('hdPane',15,-6.512,1.637,.224,2.591,1.407);
 B(-6.541,.866,.298,2.982,.097,.351,'#c5c0b9');
 A('hdPane',7,-4.206,1.641,-1.313,2.285,1.425,PI/2);
 wall(-6.567,-1.68,4.712,3.644,3.729);
 const n=17,span=8.56/n;
 for(let i=0;i<n;i++){
  const dx=-4.28+i*span,m=dx+span*.5;
  for(const s of [-1,1]){
   L(m,.134,-.086+s*.13,m+s*span*.461,1.361,-.061+s*.119,.024,'#b6bcb8');
   L(m+s*span*.461,1.361,-.061+s*.119,m+s*span*.353,1.537,-.061+s*.103,.029,'#e5e5d8');
   L(dx,.281,-.183+s*.101,dx+span,1.28,-.179+s*.101,.023,'#929a9c');
   L(dx+span,.277,-.184+s*.101,dx,1.28,-.18+s*.101,.021,'#aeb0aa')
  }
  L(m-span*.363,1.537,-.145,m+span*.363,1.537,.049,.031,'#dde0d6');
  B(m,.117,-.075,.152,.229,.219,'#292f31')
 }
 wall(0,-.077,8.541,.451,1.623);
 // Five blue balls flanked by yellow/amber. Their gaps, rather than a
 // hidden wall, let the player walk off the zebra onto the public apron.
 for(let j=-3;j<=3;j++){
  const {x,z,y}=roadside(k,e,gateX+j*1.319,7.627);
  const r=Math.abs(j)===3?.286:.251,c=j===3?'#ca8631':j===-3?'#e5bd4a':'#397da3';
  post(x,z,y,.116,r*.774,c,'solid',10);
  const pos=t=>[x,y+r+.099-r*Math.cos(t),z];
  for(let i=0;i<7;i++){
   const lo=i*PI/7,hi=(i+1)*PI/7;
   beam(pos(lo),pos(hi),Math.max(.009,r*Math.sin(lo)),Math.max(.009,r*Math.sin(hi)),c,'solid',13)
  }
  k.circle(x,z,r,.837);
  plane(x,y+.014,z,.958,.969,'#fff','lowAO')
 }
 bins(k,e,3004.53,8.246,true);
 // Reset only the tiny sloping apron in front of the retractable gate.
 plane(x,.025,z,9.891,9.391,'#d7d4ca','plaza',3.761,e.angle)
}
export function publicEdges(k){
 const north=streets[northRoad],canal=streets[canalRoad];
 // Keep the north entrance, bus and bicycle fronts, and secondary return
 // open. The low planting is roadside, not a garden inside the estate.
 for(const [a,b,n]of [[2918.4,3001.3,12],[3027.22,3039.31,2],[3053.93,3097.2,7]])ribbon(k,north,a,b,n,10.88);
 bins(k,north,3024.13,11.35,true);
 // East of the crossing the base street already plants a row. The canal
 // occlusion masked only the western part. Don't double the eastern trees.
 const avenue=[2901.8,2908.3,2915.15,2921.65,2928.22,2935.16,2941.57,2948.14,2954.85,2961.43,2968.23,2974.76,2981.43,2988.26,2994.97,3001.68];
 avenue.forEach((X,i)=>tree(k,canal,X,-8.33,i,false));
 bins(k,canal,3018.73,-8.25,false);
 schoolFront(k,canal);
 for(const X of [2911.27,2951.36,2992.57,3032.76])loopLight(k,canal,X,X===3032.76)
}
