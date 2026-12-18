// Directional frontage roads: hand-painted kerbs, whitewashed rows,
// low seasonal dividers and the joined bridge deck. No copied photo assets.
import {T,canvas,mats,material,beam,box,post,plane,face,quad,strip,oval,poly} from './gfx.js';
import {PI,TAU,seeded,clamp} from './layout.js';
import {streets} from './town.js';
import {lanePosition} from './roadProfiles.js';
import {roadBand} from './avenueSections.js';
import {initBay,baySurface,platform} from './huanghaiBay.js';
import {nxMaterials,nxLantern,nxSigns,servicePaint,nxExtensions} from './nanxiangSignals.js';
import {westSigns,initWestSigns,westBoardGap,westBridgeWall} from './nanxiangWest.js';
import {livingTree} from './foliage.js';
const bone='#e6e4db',line='#f5f3e8',night='#26333b',amber='#e9b63f';
const at=(e,t,s,y)=>{const p=e.point(t,s);return[p.x,y,p.z]};
function kit(){
 if(mats.mergeBlue)return;
 // Both disks are drawn with local paths. The top one directs motor
 // traffic left, the bicycle below stays in the service lane.
 function disk(name,paint){
  material(name,canvas(224,224,(g,W,H)=>{
   g.translate(112,112);g.fillStyle='#ebebe7';g.beginPath();g.arc(0,0,110,0,TAU);g.fill();
   g.fillStyle='#005aaf';g.beginPath();g.arc(0,0,103,0,TAU);g.fill();
   g.lineWidth=7;g.strokeStyle=g.fillStyle='#fff';g.lineJoin=g.lineCap='round';paint(g)
  }),{alphaTest:.42,shadow:false,wrap:false})
 }
 disk('mergeBlue',g=>{
  g.beginPath();g.roundRect(-54,-26,108,42,9);g.fill();
  for(let v of [-1,1])g.fillRect(v*39-7,10,14,16);
  g.beginPath();g.moveTo(-47,-22);g.lineTo(-32,-55);g.lineTo(32,-55);g.lineTo(47,-22);g.closePath();g.stroke();
  g.fillStyle='#005aaf';for(let x of [-35,35]){g.beginPath();g.arc(x,-9,8,0,TAU);g.fill()}
  g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.moveTo(35,34);g.lineTo(-24,60);g.lineTo(-20,38);g.moveTo(-24,60);g.lineTo(1,70);g.stroke()
 });
 disk('cycleBlue',g=>{
  for(const x of [-43,40]){g.beginPath();g.arc(x,-3,26,0,TAU);g.stroke()}
  g.beginPath();g.moveTo(-43,-3);g.lineTo(-13,-40);g.lineTo(3,-3);g.closePath();g.moveTo(2,-3);g.lineTo(25,-38);g.lineTo(-13,-38);
  g.moveTo(40,-4);g.lineTo(18,-60);g.lineTo(37,-60);g.moveTo(-4,-51);g.lineTo(-28,-51);g.stroke();
  g.lineWidth=9;g.beginPath();g.moveTo(-40,37);g.lineTo(26,58);g.lineTo(17,37);g.moveTo(26,58);g.lineTo(1,70);g.stroke()
 });
 material('slipRail',canvas(512,132,(g,w,h)=>{
  g.fillStyle='#34434a';g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7);
  for(let j=0;j<2;j++){g.fillRect(j*256,0,10,h);g.strokeStyle='#445357';g.lineWidth=5;g.beginPath();
   g.moveTo(10+256*j,74);g.quadraticCurveTo(126+j*256,9,255+256*j,72);g.stroke();
   g.fillStyle='#293338';for(let i=0;i<5;i++)g.fillRect(34+j*256+i*46,9,3,h-17)}
 }),{alphaTest:.35,shadow:false,side:T.DoubleSide});
}
export function initService(entry){
 initWestSigns();
 kit();nxMaterials();initBay();
 for(const e of streets)if(e.slip){
  const m=e.transfer.point(.5),c=entry(m.x,m.z);
  (c.merges??=[]).push(e)
 }
}
export function drawMerges(list,detail){
 for(const e of list){
  const {point,sgn,side,main,entering}=e.transfer;
  if(!detail){
   // The visual strip follows the wheel path, never a diagonal painted
   // through the centre fence. Contact footprint is configured from it too.
   for(let i=0;i<e.driveway.length;i++){
    const s=e.driveway[i],m=s.point(s.L*.5);
    plane(m.x,.0378+i*.000014,m.z,s.L+.68,s.w,'#c6c6c5','street',7.72,s.angle)
   }
  }else{
   // Paint a triangular gore only on the side that has a measured island.
   const H=e.series==='H',D=entering?1:-1;
   const tip=entering?side.a:side.b;
   const s=side.u>0?1:-1;
   if(H)continue;
   const get=(a,b)=>[tip.x-s*a*D,tip.z-s*(a*D*side.v/side.u+b)];
   const L=e.series==='N'?8.35:10.74;
   for(const k of [-1,1]){
    const [x,z]=get(.32,4.7+k*.91),[u,v]=get(L,4.7);
    strip(x,z,u,v,.143,line,'linePaint',.061)
   }
   for(let i=0;i<5;i++){
    const l=.73+i*L/5,w=(1-l/L)*.88,[x,z]=get(l,4.7-w),[u,v]=get(l+.27,4.7+w);
    strip(x,z,u,v,.257,line,'linePaint',.0611)
   }
  }
 }
}
function railing(e,a,b,d,bridge,near){
 const L=b-a;
 if(!near){
  const pos=at(e,(a+b)*.5,d,bridge?.73:.56);
  face(...pos,L,bridge?.95:.819,bridge?bone:'#a4adae',bridge?'quayRail':'slipRail',-e.angle,L/(bridge?2.4:4.8),1);
  for(const y of bridge?[.28,1.166]:[.151,.956]){
   const r=bridge?.081:.032;beam(at(e,a,d,y),at(e,b,d,y),r,r,bridge?bone:night,'solid',5)
  }
 }
 const n=Math.max(1,Math.ceil(L/(bridge?3.24:2.33)));
 for(let j=0;j<=n;j++){
  const p=e.point(a+j*L/n,d);
  if(!near){
   if(bridge){box(p.x,.699,p.z,.237,1.306,.219,bone);box(p.x,1.376,p.z,.285,.107,.278,'#d1d2cd')}
   else{post(p.x,p.z,.048,1.064,.062,night,'fine',6);box(p.x,.135,p.z,.223,.188,.178,'#272e30')}
  }else if(!bridge){
   box(p.x,.75,p.z,.114,.165,.133,'#e1ae43','fine');post(p.x,p.z,1.076,.058,.085,'#526167','fine',6)
  }
 }
}
function bank(e,g,a,b,near){
 if(g.kind==='westWall'){westBridgeWall(e,g,a,b,near);return}
 if(g.kind==='platform'){platform(e,g,a,b,near);return}
 const W=g.outer-g.inner,mid=g.side*(g.outer+g.inner)*.5;
 if(g.kind==='dark'||g.kind==='bridge'){railing(e,a,b,mid,g.kind==='bridge',near);return}
 if(g.kind==='studs'){
  for(let t=a+.19;t<b;t+=.634){
   const p=e.point(t,mid);
   if(!near)box(p.x,.129,p.z,.588,.185,.222,Math.floor(t/.634)%2?'#c99832':'#303639')
  }
  return
 }
 const rnd=seeded(721+Math.round(e.a.x+g.start)*4571+g.side*37);
 const P=(t,d,y)=>at(e,t,d,y);
 // The island light stations are independent of tile boundaries and
 // don't restart where a slip lane splits another part of the street.
 if(g.series!=='H')for(let x=Math.ceil((e.a.x+a*e.u-16.31)/37.32)*37.32+16.31;x<e.a.x+b*e.u;x+=37.32){
  const t=(x-e.a.x)/e.u;
  if(!(e.k===5&&westBoardGap(x,g.side))&&x>g.x0+2.11&&x<g.x1-2.11&&Math.abs(x-4647.3)>6.7)nxLantern(e,t,mid,g.series==='W'&&Math.sin(x)<.26,near)
 }
 if(!near){
  roadBand(e,a,b,mid,W,.129,'#6d654d','fine');
  for(const s of [-1,1]){
   const d=mid+s*(W*.5-.077);
   roadBand(e,a,b,d,.165,.21,'#dfded4','edgeStone',5.06);
   const u=d+s*.076;
   quad([P(a,u,.028),P(b,u,.028),P(b,u,.201),P(a,u,.201)],'#c9c9be','edgeStone',[0,0,(b-a)/5,0,(b-a)/5,.2,0,.2])
  }
  for(let i=a;i<b-.003;){
   const t=Math.min(b,i+5.1+rnd()*5.78),height=.58+rnd()*.19;
   const c=g.kind==='red'?'#d05e57':g.series==='H'?'#b6d292':g.series==='W'&&e.a.x+i>4455&&e.a.x+i<4638?'#d56461':rnd()>.82?'#cc7871':rnd()>.46?'#c6d49b':'#b3cc97',w=W*.427;
   for(const s of [-1,1]){
    const A=mid+w*s;
    quad([P(i,A,.144),P(t,A,.144),P(t,A,height),P(i,A,height)],c,'dfLeafBank',[0,0,(t-i)/3.47,0,(t-i)/3.47,1,0,1])
   }
   roadBand(e,i,t,mid,w*1.99,height-.047,c,'dfLeafBank',4.3);i=t
  }
  for(let t=a+4.43+rnd()*1.65;t<b-3.25;t+=(g.series==='H'?7.25:8.55)+rnd()*1.327){
   const p=e.point(t,mid),H=7.01+rnd()*2.33;
   if(e.k===5&&westBoardGap(p.x,g.side)||g.kind==='red'||g.series!=='H'&&(Math.abs(p.x-4647.3)<6.12||Math.abs((p.x-16.31)/37.32-Math.round((p.x-16.31)/37.32))<.054))continue;
   livingTree(p.x,p.z,H,H*(g.series==='H'?.49:.544),rnd()*3.14,'#cadfb1','setback',.149,false);
   beam(P(t,mid,.18),P(t,mid,1.33),.165,.133,'#d8d1bd','fine',6)
  }
 }else{
  for(let t=a+1.04;t<b-.4;t+=2.37){
   const p=e.point(t,mid);
   face(p.x,.411,p.z,W*.963,.659,'#c0d4a2','planeTree',-e.angle+PI*.48+.13*Math.sin(t))
  }
 }
}
function disks(e,t,d){
 const p=e.point(t,d),X=p.x,Z=p.z;
 post(X,Z,.054,3.16,.051,'#697679','solid',7);
 const delta=d>0?1:-1;
 for(const [y,tex]of [[2.986,'mergeBlue'],[2.208,'cycleBlue']]){
  const a=Math.atan2(-e.u*delta,-e.v*delta);
  face(X-e.u*delta*.075,y,Z-e.v*delta*.075,.751,.751,'#fff',tex,a)
 }
}
function refuge(e,l,h){
 const arrow=(x,sgn,d)=>{
  const t=(x-e.a.x)/e.u;if(t<l||t>=h)return;
  const p=e.point(t,d*sgn);plane(p.x,.068,p.z,1.134,4.39,line,'rnArrow161',0,e.angle+sgn*PI*.5)
 };
 if(![124,125].includes(e.controlled))return;
 for(const [x,side]of [[4311.8,1],[4327,-1]]){
  const t=(x-e.a.x)/e.u;
  const bar=t-side*3.14;
  if(bar>=l&&bar<h){
   const p=e.point(bar,side*(e.w*.25+.442));
   plane(p.x,.069,p.z,.368,e.w*.5-.957,line,'linePaint',0,e.angle);
  }
  if(t>=l-.01&&t<h-.01){
   const p=e.point(t,side*(e.w*.25+.289));
   plane(p.x,.071,p.z,4.73,e.w*.5+.085,line,'stripes',1.04,e.angle)
  }
  for(let i=0;i<e.profile.lanes;i++)arrow(x-side*16.2,side,lanePosition(e,i))
 }
 if(e.controlled===125&&l<.01){
  for(const f of e.refugeRails||[])railing(e,f.lo,f.hi,f.d,false,false);
  const p=e.point((4319.3-e.a.x)/e.u);
  plane(p.x,.073,p.z,20.1,1.68,'#bcb19e','walk',2.7,e.angle)
 }
}
export function serviceSurface(e,l,h,near){
 baySurface(e,l,h,near);
 if(!near){nxSigns(e,l,h);nxExtensions(e,l,h);westSigns(e,l,h,disks)}
 if(e.kind==='service'){
  if(near)return;
  if(e.w>6){
   // Offset footage shows a dashed line down the middle of a
   // TWO-LANE, ONE-WAY strip. There is no yellow centre paint.
   servicePaint(e,l,h);
   roadBand(e,l,h,-e.w*.5+.27,.129,.055,line)
  }
  return
 }
 for(const q of e.outerIslands||[])if(q.service){
  const a=Math.max(l,q.start),b=Math.min(h,q.end);if(b-a<.008)continue;
  bank(e,q,a,b,near)
 }
 if(near)return;
 if(e.controlled===117&&e.a.x<=2586&&e.b.x>=2611&&l<.01){
  const x1=(2584.77-e.a.x)/e.u,x2=(2613-e.a.x)/e.u;
  roadBand(e,x1,x2,-17.65,10.02,.031,'#c5c6c2','street',7.72)
 }
 if(e.controlled===59||e.controlled===60||e.controlled>=116){
  refuge(e,l,h);
  for(const [x,d]of e.controlled<65?[[2128,8.16]]:[[2045,-14.19],[2288,-14.19],[2580,-14.19],[2027,14.19],[2281,14.19],[4019,14.19],[4150,14.19],[4462,-14.12],[4585.22,17.45]]){
   const t=(x-e.a.x)/e.u;if(t<l||t>=h)continue;
   if(e.outerIslands?.some(q=>q.service&&q.side===Math.sign(d)&&q.start<t&&q.end>t))disks(e,t,d)
  }
 }
 if(e.index===1011||e.index===994||e.index===982){
  const q=e.index===982?-1:1;
  for(const t0 of e.index===1011?[14.1,38.45]:[14.1]){
   const t=q<0?t0:e.L-t0;if(t<l||t>=h)continue;
   for(let j=0;j<e.profile.lanes;j++){
    const p=e.point(t,lanePosition(e,j)*q);
    plane(p.x,.069,p.z,1.53,4.71,line,'rnArrow162',0,e.angle+q*PI/2)
   }
  }
 }
}
