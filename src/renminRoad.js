// April/May 2016, Renmin Rd. Field references and uncertainties:
// research/civic/arcadeWest/断面复核.md. +z runs south; side +1 is west.
// These are side railings, never a centre barrier or a new row of buildings.
import {PI,seeded,slope} from './layout.js';
import {T,canvas,material,mats,grain,face,box,post,beam,plane,quad,ao} from './gfx.js';
import {streets,register} from './town.js';
import {planar} from './streetLife.js';
import {nightPaint} from './urbanPaint.js';
import {renminOffset} from './renminRoadPlan.js';

const runs=[
 // West: Fangzhi shops, southbound bus stop, jewellers' alley, grocery.
 [[64.8,187.45],[217.31,233.62],[246.26,275.51],[286.53,302.79],[315.91,455.35],
  [490.56,601.69],[617.82,670.24],[699.79,741.11],[769.55,801.76]],
 // East: opposite side openings do not necessarily mirror the west ones.
 [[64.8,182.77],[191.38,233.62],[246.26,274.36],[285.63,314.81],[327.83,371.52],[381.83,455.35],
  [490.56,601.69],[617.82,670.24],[699.79,741.11],[769.55,801.76]]
];
// The green name plate over the timetable is visible in two views. The side
// facing the viewer in the west shot reads 人防大厦. Do not infer line IDs.
const shelters=[[1,193.62,1],[-1,321.31,2]];
const standards=[
 [86.25,132.71,185.65,229.68,272.97,317.68,361.94,406.72,448.67,504.21,548.76,592.93,636.85,662.96,707.73,739.13,784.27],
 [82.05,127.8,171.98,225.64,267.76,312.18,353.56,397.78,442.43,497.42,541.51,585.27,628.09,664.02,706.17,738.15,780.84]
];
const pearl='#e7ebe8',metal='#505959',dark='#364049';
const xy=(e,z,lat)=>({x:e.a.x+e.u*(z-e.a.z)/e.v-lat/e.v,z});
const pt=(e,s,z,d=0)=>xy(e,z,s*(renminOffset(z)+d));
const paint=(name,w,h,fn,o)=>material(name,canvas(w,h,fn),{shadow:false,...o});
function materials(){
 if(mats.rnSide16)return;
 let rand=seeded(52016);
 paint('rnSide16',768,288,(g,w,h)=>{
  for(let j=0;j<15;j++){
   const x=w*(j+.5)/15,d=13.6,H=224-115*Math.sin(PI*(j+.5)/15);
   const gradient=(stops)=>{const v=g.createLinearGradient(x-d*.5,0,x+d*.5,0);stops.forEach((c,k)=>v.addColorStop(k/(stops.length-1),c));return v};
   g.fillStyle=gradient(['#cad2d1','#fffcfb','#e1e6e5','#99a9a7']);g.fillRect(x-d*.5,1,d,H);
   g.fillStyle=gradient(['#184237','#356e54','#2e5e4a','#1c4237']);g.fillRect(x-d*.5,H-1,d,h-H+2);
  }
  for(const y of [0,h-13]){g.fillStyle='#758481';g.fillRect(0,y,w,13);g.fillStyle='#e7edec';g.fillRect(0,y,w,9)}
 },{alphaTest:.31,side:T.DoubleSide});
 // Abstract graphics in the same aspect ratios, no imported photographs,
 // phone numbers or unverified commercial names.
 paint('rnSideAds16',1024,456,(g,w,h)=>{
  for(let i=0;i<4;i++){
   g.save();g.translate(0,i*114);g.beginPath();g.rect(0,0,w,114);g.clip();
   let bg=['#753643','#245272','#bc5947','#e0dfcc'][i],fg=i===3?'#465f61':'#f6eed4';
   g.fillStyle=bg;g.fillRect(0,0,w,114);
   g.fillStyle=['#a45449','#427c8c','#e39a58','#abc7ba'][i];
   g.beginPath();g.moveTo(0,113);g.bezierCurveTo(211,-51,600,224,1024,44);g.lineTo(1024,113);g.fill();
   g.fillStyle=fg;g.font='bold 54px "Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.save();g.scale(1.96,1);
   g.fillText(['文明交通　从我做起','春　到　大　丰','五一　欢乐购','礼让行人　安全出行'][i],261,56,438);
   g.restore();
   for(let k=0;k<2;k++){g.fillRect(26+912*k,44,58,3);g.fillRect(35+912*k,54,39,1.5)}
   g.restore()
  }
  grain(g,w,h,10,rand)
 });
 paint('rnFlags16',512,576,(g,w,h)=>{
  for(let k=0;k<4;k++){
   g.fillStyle=['#8c2d39','#942f3a','#974270','#833562'][k];g.fillRect(k*128,0,128,h);
   g.fillStyle='#ecd89c';g.fillRect(k*128+4,5,120,3);g.fillRect(k*128+3,524,122,45);
   const x=k*128+64;g.lineWidth=3;g.strokeStyle='#ba915e';g.beginPath();g.arc(x,59,28,0,PI*2);g.stroke();
   g.font='bold 69px KaiTi,STKaiti,"Microsoft YaHei",serif';g.textAlign='center';g.textBaseline='middle';
   const msg=['华商珠宝','老庙黄金','全城好礼','春日相约'][k];
   for(let i=0;i<msg.length;i++)g.fillText(msg[i],x,155+i*98,98)
  }
  grain(g,w,h,11,rand)
 });
 nightPaint(paint('rnBusArt16',768,464,(g,w,h)=>{
  for(let j=0;j<3;j++){
   const x=j*256;g.save();g.beginPath();g.rect(x,0,256,h);g.clip();
   const v=g.createLinearGradient(0,0,0,h);
   v.addColorStop(0,['#8a3234','#29425f','#212b62'][j]);v.addColorStop(.58,['#efb654','#8abcc7','#508cc9'][j]);v.addColorStop(1,'#295353');
   g.fillStyle=v;g.fillRect(x,0,256,h);g.fillStyle='#fef9de';g.beginPath();g.arc(x+163,216,j?24:38,0,PI*2);g.fill();
   for(let a=0;a<4;a++){
    g.fillStyle=['#597e82','#709693','#375d58','#263e47'][a];g.beginPath();g.moveTo(x,h);
    for(let i=0;i<=49;i++)g.lineTo(x+i*5.5,291+43*a+Math.sin(i*.126+j*13+a)*22+Math.cos(i*.38)*4);
    g.lineTo(x+257,h);g.fill()
   }
   for(let i=0;i<76;i++){g.fillStyle='#f4f3ca65';g.fillRect(x+rand()*248,325+rand()*132,4+rand()*31,1.4)}
   g.fillStyle='#fff2d3';g.font='32px KaiTi,STKaiti,serif';g.textAlign='center';g.fillText(['日出东方','湿地清风','海上明月'][j],x+128,69);
   g.restore()
  }
  grain(g,w,h,12,rand)
 }),.45);
 paint('rnTimetable16',512,736,(g,w,h)=>{
  g.fillStyle='#e9e4d7';g.fillRect(0,0,w,h);g.textBaseline='middle';g.textAlign='center';
  for(let k=0;k<2;k++){
   const x=256*k;g.fillStyle='#205949';g.fillRect(x,0,256,114);g.fillRect(x,400,256,41);
   g.fillStyle='#f3f0e5';g.font='bold 40px "Microsoft YaHei",sans-serif';g.fillText(k?'公交站':'人防大厦',x+127,47,219);
   g.font='17px Arial';g.fillText('D A F E N G   ·   B U S',x+128,86);
   g.font='21px "Microsoft YaHei",sans-serif';g.fillText('文明交通　从我做起',x+128,420);
   for(let j=0;j<2;j++){
    const y=137+j*126;g.fillStyle=j?'#597892':'#467762';g.fillRect(x+27,y,203,4);
    for(let n=0;n<10;n++){
     g.fillRect(x+31+21*n,y-7,4,18);
     for(let i=0;i<4+(n+j)%3;i++)g.fillRect(x+29+21*n,y+16+12*i,7,6)
    }
   }
   g.fillStyle='#e0b446';g.fillRect(x,450,256,286);g.fillStyle='#9e3e2e';g.font='bold 45px KaiTi,serif';g.fillText('大 丰',x+128,546);g.fillText('一路平安',x+128,622)
  }
 });
}
// Register only in the broad-phase bin. These quads never enter the district
// roof inventory, map, POI list, LOD or street address matching.
function solid(P,tag,h){
 const xx=P.map(p=>p[0]),zz=P.map(p=>p[1]),x0=Math.min(...xx),x1=Math.max(...xx),z0=Math.min(...zz),z1=Math.max(...zz);
 const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
 register('buildings',{x,z,w,d,h,outline:P,streetFixture:tag},x,z,w/2+2,d/2+2)
}
function postHit(p,r){register('trees',{...p,r,streetFixture:'renminLamp16'},p.x,p.z,r+1.62,r+1.62)}
let ready=false;
export function initRenminRoad(){
 if(ready)return;ready=true;materials();
 for(const e of streets){
  if(e.id!=='人民南路'||e.a.z<43||e.b.z>817||e.v<.98)continue;
  const R=e.renmin16={rails:[],lamps:[],stops:[]};
  const within=z=>z>=e.a.z&&z<e.b.z;
  for(const s of [1,-1]){
   const k=s===1?0:1;
   for(let [from,to]of runs[k]){
    let a=Math.max(from,e.a.z),b=Math.min(to,e.b.z);if(b-a<.1)continue;
    const split=[a,...[392,424,512,539].filter(z=>z>a+.01&&z<b-.01),b];
    for(let j=1;j<split.length;j++){
     const lo=split[j-1],hi=split[j],n=Math.max(1,Math.round((hi-lo)/3.06));
     let row={s,lo,hi,n,head:lo===from,tail:hi===to};R.rails.push(row);
     const P=(z,f)=>{const p=pt(e,s,z,f);return [p.x,p.z]};
     solid([P(lo,-.072),P(hi,-.072),P(hi,.072),P(lo,.072)],'renminRail16',.98)
    }
   }
   for(let z of standards[k])if(within(z)){
    const p=pt(e,s,z,.211);postHit(p,.127);R.lamps.push({...p,s})
   }
  }
  for(let [s,z,count] of shelters)if(within(z)){
   const p=pt(e,s,z,.827),a=s>0?PI/2: -PI/2;
   const span=count===1?6.83:11.36;
   const q={...p,s,count,span,a};R.stops.push(q);
   slope(p.x,z,1.68,span,.161);
   const hit=(u,v,w,d,tag,h)=>solid([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[p.x+s*(v+j*d*.5),z-s*(u+i*w*.5)]),tag,h);
   for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*4.44;
    hit(u,-.58,4.087,.147,'renminBusBack16',2.55);
    hit(u,-.293,3.807,.456,'renminBusSeat16',.585)
   }
   for(let k of [-1,1])hit(k*(span/2-.41),-.042,.142,1.19,'renminBusPanel16',2.91)
  }
 }
}
function textured(P,u,v,y,w,h,mat,uv,rot=0){
 const L=-w/2,R=w/2,B=y-h/2,H=y+h/2;
 const at=(d,b)=>P(u+d*Math.cos(rot),b,v-d*Math.sin(rot));
 const [x0,y0,x1,y1]=uv;
 quad([at(L,B),at(R,B),at(R,H),at(L,H)],'#fff',mat,[x0,y0,x1,y0,x1,y1,x0,y1])
}
function busStop(q,near){
 const {x,z,s,count,span,a}=q,{P,B,F}=planar(x,z,a);
 if(!near){
  B(0,.094,0,span,.134,1.68,'#aaa493');B(0,.163,.646,span,.021,.329,'#d6d1bd');
  for(let i=0;i<count;i++){
   const t=(i-(count-1)/2)*4.44;
   B(t,1.49,-.584,4.086,1.85,.12,dark);B(t,2.559,-.044,4.251,.108,1.739,'#414c55','solid',true);
   B(t,2.552,.815,4.25,.11,.152,'#566269');B(t,2.502,.246,3.87,.044,.105,'#ecdfb2','litDecor');
   for(let j of [-1,1])B(t+j*1.923,1.348,-.586,.103,2.405,.123,dark);
   textured(P,t,-.52,1.501,3.91,1.69,'rnBusArt16',[0,0,1,1]);
   B(t,.564,-.293,3.81,.065,.449,'#b88741');for(let j of [-1,0,1])B(t+j*1.584,.361,-.303,.096,.371,.257,dark)
  }
  for(let j of [-1,1]){
   const u=j*(span/2-.41);
   for(let v of [-.582,.498])B(u,1.531,v,.137,2.747,.113,dark);
   B(u,2.854,-.042,.149,.116,1.183,dark);
   B(u,1.47,-.042,.114,2.091,1.078,dark);
   for(const sign of [-1,1])textured(P,u+sign*.061,-.042,1.472,.941,1.991,'rnTimetable16',s===1?[.005,0,.495,1]:[.505,0,.995,1],sign*PI/2)
  }
 }else{
  for(let i=0;i<count;i++){
   const t=(i-(count-1)/2)*4.44;
   for(let j of [-1,1])B(t+j*.65,1.51,-.494,.048,1.8,.067,dark);
   for(let k=0;k<5;k++)B(t,.606,-.48+.092*k,3.807,.028,.073,'#dca74e');
   for(let k=0;k<=6;k++)B(t-1.992+.664*k,2.617,-.036,.028,.016,1.66,'#737772')
  }
  for(let j=0;j<span;j+=.77)B(-span/2+j,.101,.844,.017,.121,.015,'#686964');
  for(let j of [-1,1])B(j*(span/2-.41),2.55,-.051,.162,.061,1.123,dark)
 }
}
function lamp(q,near){
 const {x,z,s}=q;
 if(!near){
  post(x,z,.044,1.68,.094,'#d4a239','solid',7);post(x,z,1.711,5.578,.081,pearl,'solid',7);
  post(x,z,.046,.182,.157,'#495253','solid',7);
  for(let j of [1,-1]){
   const U=s*j,H=j===1?9.272:6.981,L=j===1?2.175:1.672;
   const P=(a,h)=>[x+U*a,h,z];
   const C=(t,r)=>P(t*t*L,H-2.13*(1-t)*(1-t)-r*Math.sin(PI*t));
   for(let i=0;i<5;i++)beam(C(i/5,0),C((i+1)/5,0),.054-i*.003,.051-i*.003,pearl,'solid',5);
   beam(C(.39,0),C(.75,.129),.022,.021,pearl,'solid',4);
   beam(C(.75,.129),C(.96,0),.021,.017,pearl,'solid',4);
   beam(P(L-.16,H-.028),P(L+.328,H+.042),.085,.163,'#757d7e','solid',8);
   beam(P(L+.328,H+.042),P(L+.803,H+.091),.163,.048,'#727a79','solid',8);
   beam(P(L-.019,H-.114),P(L+.686,H-.06),.072,.083,'#fff2cc','litDecor',7)
  }
  const {P,B}=planar(x,z,s>0?0:PI),kind=s===1?0:2;
  for(let j of [-1,1]){
   let u=j*.456,idx=kind+(j>0?1:0);B(u,3.62,0,.79,2.843,.049,'#79454d');
   for(let f of [-1,1])textured(P,u,f*.027,3.616,.782,2.83,'rnFlags16',[(idx+.012)/4,0,(idx+.988)/4,1],f>0?0:PI)
  }
  plane(x+s*2.7,.078,z,11.2,12.1,'#fff','lightCone')
 }else{
  for(let y of [1.667,2.171,5.055,6.079])post(x,z,y,.079,.107,'#c2c7be','fine',7);
  for(let H of [2.183,5.056])beam([x-.891,H,z],[x+.891,H,z],.028,.028,'#9b9e97','fine',5);
  ao(x,z,.74,.74,.07)
 }
}
function rail(e,row,lo,hi,near){
 const {s,n,head,tail}=row,step=(row.hi-row.lo)/n;
 const pos=(z,y,d=0)=>{let p=pt(e,s,z,d);return [p.x,y,p.z]};
 // Use a global panel index. A streamed 121 m cut is not a gap in the rail.
 const own=z=>z>=lo-.00001&&z<hi-.00001;
 if(!near){
  const A=Math.max(lo,row.lo),B=Math.min(hi,row.hi);
  if(B>A){
   const u=(A-row.lo)/step,v=(B-row.lo)/step;
   quad([pos(A,.161),pos(B,.161),pos(B,.947),pos(A,.947)],'#fff','rnSide16',[u,0,v,0,v,1,u,1]);
   beam(pos(A,.937),pos(B,.937),.025,.025,pearl,'solid',5)
  }
 }
 for(let j=0;j<=n;j++){
  const z=row.lo+j*step;
  if(own(z)){
   const p=pt(e,s,z);
   if(!near){
    box(p.x,.087,p.z,.356,.105,.236,'#383e3f');
    box(p.x,.538,p.z,.084,.869,.083,pearl);
    box(p.x,.986,p.z,.114,.044,.109,'#f5f3eb')
   }else{
    box(p.x,.811,p.z,.095,.159,.058,'#d4ad60');
    if((j===0&&head||j===n&&tail)&&z>220&&z<630){
     const {x,z:Z}=pt(e,s,z,-.162);
     post(x,Z,.046,.973,.047,pearl,'fine',6);
     for(let k=0;k<4;k++)post(x,Z,.135+k*.237,.107,.05,'#b63835','fine',6)
    }
   }
  }
  if(j===n||!own(z+step*.5)||step<2.21)continue;
  const index=Math.floor(row.lo*.33)+j+(s>0?2:0);
  if(index%4!==1)continue;
  if(!near){
   const a=z+.143,b=z+step-.143,id=index%3===1?3:(index%11)%3;
   const y0=1-(id+.972)*.25,y1=1-(id+.028)*.25;
   for(let side of [-1,1]){
    const A=s*side>0?a:b,B=s*side>0?b:a;
    quad([pos(A,.216,side*.014),pos(B,.216,side*.014),pos(B,.889,side*.014),pos(A,.889,side*.014)],'#fff','rnSideAds16',[0,y0,1,y0,1,y1,0,y1])
   }
  }
 }
}
export function renminRoad(e,l,h,near=false){
 const records=e.renmin16;if(!records)return;
 const lo=e.a.z+e.v*l,hi=e.a.z+e.v*h;
 for(const r of records.rails)if(r.hi>=lo&&r.lo<hi)rail(e,r,lo,hi,near);
 for(const q of records.lamps)if(q.z>=lo&&q.z<hi)lamp(q,near);
 for(const q of records.stops)if(q.z>=lo&&q.z<hi)busStop(q,near)
}
