// See research/civic/yongwei/二小校前复核.md. Local, original paint and
// geometry only; the reference pictures never enter the distribution.
import {beam,post,quad,plane,face,material,mats,canvas} from './gfx.js';
import {PI,seeded} from './layout.js';
import {warningPaint} from './hengdaStreetPaint.js';
import {xfSection,xfStop,xfTaper,xfLight} from './xfApproachPlan.js';
const white='#f0eee3',amber='#d8ac4e',steel='#797e7d';
const owns=(t,l,h)=>t>=l-.00001&&t<h-.00001;
function hatch(){
 if(mats.xfHatch)return;
 const r=seeded(221202);
 material('xfHatch',canvas(1024,512,(g,W,H)=>{
  g.lineWidth=7;g.strokeStyle='#f9e3af';g.strokeRect(4,4,W-8,H-8);
  g.lineWidth=5;g.beginPath();
  for(let x=-H;x<=W;x+=104){g.moveTo(x,0);g.lineTo(x+H,H);g.moveTo(x,H);g.lineTo(x+H,0)}
  g.stroke();
  for(let j=0;j<3467;j++)g.clearRect(r()*W,r()*H,1+r()*4,.4+r()*4)
 }),{wrap:false,alphaTest:.48,shadow:false});
 material('xfLaneGuide',canvas(384,200,(g,w,h)=>{
  g.fillStyle='#edeee6';g.fillRect(0,0,w,h);g.fillStyle='#2362a1';g.fillRect(5,5,w-10,h-10);
  g.strokeStyle='#fff';g.lineWidth=11;g.lineJoin='miter';g.lineCap='square';
  for(let i=0;i<3;i++){
   const x=63+125*i,d=i-1;g.beginPath();g.moveTo(x,167);g.lineTo(x,77);
   if(d){g.lineTo(x+d*33,77);g.moveTo(x+d*15,57);g.lineTo(x+d*35,77);g.lineTo(x+d*15,97)}
   else{g.lineTo(x,35);g.moveTo(x-23,57);g.lineTo(x,34);g.lineTo(x+23,57)}
   g.stroke()
  }
 }),{shadow:false,wrap:false});
 material('xfSchoolSign',canvas(256,304,(g,w,h)=>{
  const tri=(x,y,b,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+b*.568,y+b);g.lineTo(x-b*.568,y+b);g.closePath();g.fillStyle=c;g.fill()};
  tri(128,4,217,'#2b3030');tri(128,23,187,'#f2bf31');
  g.lineCap='round';g.strokeStyle='#293031';g.lineWidth=10;
  for(let i of [0,1]){
   g.save();g.translate(111+i*39,115+i*11);g.scale(i?-.81:1,i?.8:1);
   g.beginPath();g.arc(0,0,10,0,PI*2);g.fillStyle='#222723';g.fill();
   g.beginPath();g.moveTo(-13,74);g.lineTo(0,46);g.lineTo(14,74);g.moveTo(0,46);
   g.lineTo(0,19);g.moveTo(-21,34);g.lineTo(0,20);g.lineTo(22,27);g.stroke();g.restore()
  }
  g.fillStyle='#f6f4e9';g.fillRect(37,224,182,74);g.fillStyle='#26302e';g.textAlign='center';
  g.font='700 49px "Microsoft YaHei", sans-serif';g.fillText('学校',128,278)
 }),{wrap:false,shadow:false,alphaTest:.4})
}
export function xfPaint(e,l,h,band){
 const i=e.index,L=e.L,ang=e.angle,{lane0:a,lane1:b}=e.profile;
 const mid=(a+b)/2,w=b-a;
 const line=(x,z,d,dash=0,c=white,r=.14)=>band(e,Math.max(x,l),Math.min(z,h),d,r,.056,c,dash?'dfLane35':'rnWorn16',dash||6.96);
 const stamp=(t,d,width,len,m,side=1,c=white)=>{
  if(!owns(t,l,h))return;
  const p=e.point(t,d);plane(p.x,.068,p.z,width,len,c,m,0,ang+side*PI*.5)
 };
 const bar=(t,s)=>{
  if(!owns(t,l,h))return;
  const p=e.point(t,s*mid);plane(p.x,.066,p.z,.337,w+.15,white,'rnWorn16',0,ang)
 };
 const zebra=(t,m)=>{
  if(!owns(m,l,h))return;
  const p=e.point(t);plane(p.x,.069,p.z,5.23,e.w-.43,white,'stripes',1.061,ang)
 };
 const diamond=(t,s=1)=>{for(let j=0;j<2;j++)stamp(t,s*(a+w*(j+.5)/2),1.62,3.37,'hdRhombus',s)};
 const yieldToPeople=t=>{for(let j=0;j<2;j++)stamp(t,a+w*(j+.5)/2,1.48,10.76,'hdYield',1,'#d1a34d')};
 warningPaint();hatch();
 const start=i===32?xfStop:i===34?4.14:0,end=i===32?L:L-4.16;
 for(const s of [-1,1]){
  line(start,end,s*.183,0,amber,.13);
  if(i===34&&s<0){
   // The yellow box is on the road side of the dropped school apron.
   const t=(3575-e.a.x)/e.u;
   line(start,t-8.3,s*b,0,amber);line(t+8.3,end,s*b,0,amber);
   if(owns(t,l,h)){
    const p=e.point(t,-6.74);
    plane(p.x,.069,p.z,16.58,5.25,'#dfb051','xfHatch',0,ang)
   }
  }else line(start,end,s*8.94,0,amber);
 }
 if(i===32){
  zebra(xfStop-3.78,xfStop-3.78);bar(xfStop,-1);
  line(xfStop,L,mid,10.72);
  for(let k=1;k<=2;k++){
   const d=-(a+k*w/3);
   line(xfStop,51,d);
   for(let n=0;n<9;n++){
    const x=51+n*2.929,z=x+1.733;
    const p=e.point(x,-mid+(d+mid)*xfTaper(x)),q=e.point(z,-mid+(d+mid)*xfTaper(z));
    if(!owns(x,l,h))continue;
    plane((p.x+q.x)/2,.057,(p.z+q.z)/2,Math.hypot(q.x-p.x,q.z-p.z),.135,white,'rnWorn16',0,Math.atan2(q.z-p.z,q.x-p.x))
   }
  }
  line(77.42,L,-mid,10.72);
  for(let k=0;k<3;k++)stamp(xfStop+8.82,-a-w*(k+.5)/3,k===1?1.16:1.66,4.74,'rnArrow16'+k,-1);
 }else if(i===33){
  line(0,L-25,mid,10.72);line(L-25,end,mid);line(0,end,-mid,10.72);
  bar(L-4.16,1);yieldToPeople(L-11.19);diamond(L-30.09);
 }else{
  // One crossing per side street, not two speculative traffic lights.
  zebra(0,0);zebra(L,L-.05);bar(4.14,-1);bar(L-4.16,1);
  line(4.14,L-31.8,mid,10.72);line(L-31.8,end,mid);line(4.14,end,-mid,10.72);
  yieldToPeople(L-11.18);diamond(L-44.46);
  stamp(L-28.51,a+w*.25,1.48,4.48,'rnArrow160');
  for(let j=0;j<31;j++){
   const t=105.82;
   if(!owns(t,l,h))break;
   const p=e.point(t,.388+j*.286);
   plane(p.x,.074,p.z,.348,.281,j%2?'#4c4a43':'#b9924b','fine',0,ang)
  }
 }
}
// Both the 3D rails and their collision capsules stop at these mitred
// endpoints; using centreline lengths for the sides leaves a triangular gap.
export function xfRails(e,l,h,near){
 if(!xfSection(e))return;
 const A=e.angle;
 for(const rail of e.refugeRails||[]){
  const {a,b,L,u,v}=rail;
  if(!near){
   const w=L/2.58;
   quad([[a.x,.056,a.z],[b.x,.056,b.z],[b.x,.966,b.z],[a.x,.966,a.z]],'#fbfaf5','dfRail',[0,0,w,0,w,1,0,1]);
   continue
  }
  beam([a.x,.934,a.z],[b.x,.934,b.z],.033,.033,'#eeeedd','fine',5);
  for(let t=0;t<L+.01;t+=L/Math.ceil(L/5.14)){
   const x=a.x+u*t,z=a.z+v*t;
   post(x,z,.048,.943,.071,'#f5f3e8','fine',6);
   post(x,z,.922,.096,.085,'#e4e6df','fine',8);
   post(x,z,.05,.075,.187,'#b6b8b2','fine',6)
  }
 }
 if(near||e.index!==34)return;
 // Cantilever over the westbound lanes. The junction display and the
 // triangular school sign belong on opposite sides of the crossing.
 for(const [t,s] of [[-9.74,-1],[7.91,1]]){
  if(!owns(0,l,h))continue;
  const m=e.point(t,s*10.186),H=s<0?6.26:3.42;
  post(m.x,m.z,.044,H,.085,steel,'solid',8);post(m.x,m.z,.043,.62,.136,'#b7b3a3','fine',7);
  if(s<0){
   const q=e.point(t,-6.43),r=e.point(t,-7.86);
   beam([m.x,H,m.z],[q.x,H,q.z],.076,.065,steel,'solid',7);
   for(const k of [-.74,.74]){
    const p=e.point(t,-7.86+k);post(p.x,p.z,H-1.15,1.15,.037,steel,'fine',6)
   }
   face(r.x+e.u*.074,H-1.019,r.z+e.v*.074,2.63,1.394,'#fff','xfLaneGuide',PI/2-A);
   face(r.x,H-1.019,r.z,2.65,1.405,'#999f9e','solid',-PI/2-A)
  }else face(m.x-e.u*.098,2.64,m.z-e.v*.098,1.172,1.398,'#fff','xfSchoolSign',-PI/2-A)
 }
}
let last='';
export function updateXfHeads(t){
 if(!mats.xfHeadL)return;
 const status=[xfLight(t,true),xfLight(t)],p=((t%34)+34)%34;
 const seconds=Math.ceil((p<17?17:p<21.05?21.05:p<22.54?22.54:p<22.96?22.96:p<31.6?31.6:34)-p);
 const key=status.join(' ')+seconds;if(last===key)return;last=key;
 for(const [i,name] of ['xfHeadL','xfHeadG','xfHeadCount'].entries()){
  const tex=mats[name].map,g=tex.image.getContext('2d'),W=tex.image.width,H=tex.image.height;
  g.fillStyle='#141d21';g.fillRect(0,0,W,H);
  if(i===2){
   g.fillStyle=status.includes('green')?'#73fddb':status.includes('amber')?'#ffbe49':'#ff6348';
   g.font='bold 86px Consolas, monospace';g.textAlign='center';g.fillText(String(seconds).padStart(2,'0'),W/2,80)
  }else for(let j=0;j<3;j++){
   g.fillStyle=['red','amber','green'][j]===status[i]?['#ff4037','#ffbe37','#34ffd2'][j]:'#263137';
   g.save();g.translate(60,63+j*119);
   g.beginPath();
   if(i===0){for(const [x,y]of [[-48,0],[-8,-39],[-8,-13],[43,-13],[43,13],[-8,13],[-8,39]])g.lineTo(x,y);g.closePath()}
   else g.arc(0,0,44,0,2*PI);
   g.fill();g.restore()
  }
  tex.needsUpdate=true
 }
}
export function xfHeads(v,item,planar){
 if(v.i!==32||!item.lamp||!item.nt)return false;
 if(!mats.xfHeadL){
  for(let key of ['xfHeadL','xfHeadG','xfHeadCount'])material(key,canvas(key==='xfHeadCount'?152:120,key==='xfHeadCount'?99:364,()=>{}),{wrap:false,shadow:false,flat:true});
  updateXfHeads(0)
 }
 const {X,Z,u,d,right,a}=item;
 const end=right-1.13,c=right-4.33;
 post(X,Z,.04,6.673,.123,'#adb5b7','solid',8);
 post(X,Z,.04,1.33,.182,'#919898','fine',7);
 beam([X,6.31,Z],[X+end*d,6.31,Z-end*u],.104,.076,'#b5bcbd','solid',7);
 const {B,F}=planar(X+c*d,Z-c*u,a);
 for(const [x,w,h,m]of [[-1.551,.602,1.64,'xfHeadL'],[0,1.08,.679,'xfHeadCount'],[1.551,.602,1.64,'xfHeadG']]){
  B(x,6.155,0,w+.069,h+.059,.311,'#343a3c','solid',true);
  F(x,6.155,.161,w,h,'#fff',m)
 }
 return true
}
