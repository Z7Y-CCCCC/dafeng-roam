// Local streets read differently at driving speed and at eye level. Most of
// these fine details live in the near ring; the silhouettes are kept in both.
import {T,sim,canvas,mats,material,grain,shade,box,quad,face,post,beam,plane,oval,ao,ring,strip} from './gfx.js';
import {cityFoliage,livingTree} from './foliage.js';
import {seeded,clamp,PI,TAU,groundHeight} from './layout.js';
import {breeze} from './nature.js';
import {D,bin,onRoad,wet,siteAt,d2,register,closestRoad,landAt} from './town.js';
import {nightPaint,atlas,F,labelFace} from './urbanPaint.js';
import {planar} from './streetLife.js';
const ink='#344247',ochre='#bc8a46',day='#f7f1db',milk='#f2efe3',light='#ffe8ac';
const laundry=['#dfd6b6','#637890','#b7766b','#b7c2c2','#79a7ae','#e8e3d5','#c1b399'];
const peopleStreets=[0,1,2,3,7,8,11,12,23,24,25,26,50,51];
export function avenuePaint(){
 if(mats.planeTree)return;
 cityFoliage(breeze);
 nightPaint(atlas('stopBoards',[3,2,290,405],['商圈环线','人文漫游','花海专线','水岸花园','城市之窗','黄海印象'],(g,w,h,t,j)=>{
  let green=['#1b6368','#366774','#1e7565','#17657b','#5e725b','#376984'][j];
  g.fillStyle='#f6f3de';g.fillRect(0,0,w,h);g.fillStyle=green;g.fillRect(0,0,w,85);
  g.fillStyle='#fff';g.font='bold 34px '+F;g.fillText(t,w/2,32);g.font='12px Arial';g.fillText('D A F E N G    /    W A L K S',w/2,66);
  if(j>2){
   g.fillStyle=['#b6d9df','#f2cf90','#f5bf89'][j-3];g.fillRect(8,92,w-16,231);
   g.fillStyle='#fff4c9';g.beginPath();g.arc(201,177,42,0,TAU);g.fill();
   for(let n=0;n<18;n++){
    let x=(n%9)*30+9,y=169+Math.sin(n*1.8)*27+Math.floor(n/9)*43;
    g.fillStyle=n<9?'#70989e':'#38666c';g.fillRect(x,y,29,307-y);
    g.fillStyle='#ffcf7e';for(let k=0;k<3;k++)g.fillRect(x+6+k*7,y+10,4,16)
   }
   g.fillStyle='#4a939a';g.fillRect(8,290,274,47);g.fillStyle='#ffedd8';for(let i=0;i<12;i++)g.fillRect(17+i*20,307+Math.cos(i)*11,16,2)
  }else{
   const labels=[['幸福大街','大润发','中交美庐城','吾悦广场'],['丰中南门','金丰大街','施耐庵公园','幸福路小学'],['常新北路','通港大道','新时代大道','荷兰花海']][j];
   g.fillStyle=green;g.fillRect(47,129,4,164);
   for(let i=0;i<4;i++){
    let y=128+i*54;g.fillStyle=green;g.beginPath();g.arc(49,y,10,0,TAU);g.fill();
    g.fillStyle=milk;g.beginPath();g.arc(49,y,6,0,TAU);g.fill();
    g.fillStyle='#29413c';g.textAlign='left';g.font='bold 22px '+F;g.fillText(labels[i],76,y)
   }
  }
  g.fillStyle=green;g.textAlign='center';g.font='bold 17px '+F;g.fillText('慢 慢 逛   ·   看 大 丰',w/2,358);
  g.font='12px '+F;g.fillText('游戏游览推荐　/　非公交站点信息',w/2,387)
 }),.585);
 const r=seeded(31198);
 material('acGrille',canvas(192,120,(g,w,h)=>{
  g.fillStyle='#d7d6c9';g.fillRect(0,0,w,h);g.fillStyle='#526263';g.beginPath();g.arc(67,61,49,0,TAU);g.fill();
  g.strokeStyle='#acb5ac';g.lineWidth=3;
  for(let i=1;i<8;i++){g.beginPath();g.arc(67,61,6.1*i,0,TAU);g.stroke()}
  for(let i=0;i<7;i++){g.beginPath();g.moveTo(67,61);g.lineTo(67+49*Math.cos(i*TAU/7),61+49*Math.sin(i*TAU/7));g.stroke()}
  g.fillStyle='#bfc4bf';g.fillRect(134,8,3,104);g.fillStyle='#7d8f8a';g.fillRect(145,26,31,7);g.fillStyle='#9ea7a0';
  for(let j=0;j<5;j++)g.fillRect(147,74+j*4,29,2);grain(g,w,h,11,r)
 }),{shadow:false,wrap:false});
 nightPaint(atlas('flyover',[2,2,736,236],['','环湖','北行','进城'],(g,w,h,t,i)=>{
  g.fillStyle=i===2?'#24695b':'#1a568f';g.fillRect(0,0,w,h);g.strokeStyle='#ffffff';g.lineWidth=4;g.beginPath();g.roundRect(7,7,w-14,h-14,11);g.stroke();
  let dirs=[['丰中','幸福大街','大润发'],['常新路','银杏湖公园','金丰大街'],['滨通线','荷兰花海','新时代大道'],['新村路','大丰城区','黄海路']][i];
  g.fillStyle='#fff';g.font='bold 43px '+F;
  for(let j=0;j<3;j++){
   let x=127+j*241;g.fillText(dirs[j],x,54,219);
   g.save();g.translate(x,147);g.rotate((j-1)*1.571);g.beginPath();g.moveTo(-7,42);g.lineTo(-7,-11);g.lineTo(-28,-11);g.lineTo(0,-52);g.lineTo(28,-11);g.lineTo(7,-11);g.lineTo(7,42);g.fill();g.restore();
   if(j<2)g.fillRect(x+118,31,2,h-62)
  }
  g.font='17px '+F;g.fillText('大 丰 城 区     D A F E N G',w*.5,207)
 }),.63)
}
export function streetTree(o){
 const {x,z,h,u:r,a,color,park}=o,rank=~~(Math.abs(Math.sin(x*51.845+z*.689))*141.51);
 const slim=z<-2400?rank%5!==0:park&&rank%5===1;
 const publicRow=park&&o.verge;
 const street=!park||publicRow;
 const road=street?closestRoad(x,z,false):null;
 // A second row planted through a built-up tile uses its actual deck,
 // not an assumed lawn 6 cm above the pavers. Rural belts remain bare.
 const onWalk=road&&road.d-road.e.w*.5<road.e.profile.sidewalk+.14;
 const schoolSide=z>-.21&&z<22.6&&x>-374&&x<138;
 const paving=onWalk||schoolSide||street&&landAt(x,z)===1;
 const Y=!street?0:Math.max(onWalk?.013:schoolSide?.01:paving?-.057:-.06,Math.min(.21,groundHeight(x,z))||-.06);
 const well=road&&paving&&!o.inBorder&&z>-2460?road.e.angle:null;
 const tint=rank%11===0?'#f7e9b9':rank%6===2?'#d8e8c3':rank%9===1?'#d5d2b7':color;
 livingTree(x,z,slim?h*1.15:h,r*(park?1:1.089),a,tint,publicRow?'setback':park?'back':'street',Y,slim,well)
}
export function stationDressing(o,rot,at,b){
 const {e,x,z}=o;
 for(let n of [-1,1]){
  let i=(e.index+(n===1?3:1))%3+(n===1?0:3);
  b(n*2.277,-.782,1.39,1.526,1.948,.136,ink);
  const [u,v]=at(n*2.277,-.707);labelFace('stopBoards',i,u,1.397,v,1.456,1.856,rot);
  b(n*2.277,-.69,2.361,1.484,.041,.158,day,'litDecor')
 }
 const [X,Z]=at(3.771,1.109);
 post(X,Z,.027,2.996,.065,'#4b6462','fine',7);
 const [u,v]=at(3.771,1.192);labelFace('blueplate',e.id,u,2.842,v,2.095,.611,rot);
 b(3.771,1.099,2.847,2.187,.69,.106,'#a8ac9e');
 plane(x,.066,z,8.85,3.035,'#fff','lowAO',0,-rot)
}
// Roof lights, balconies and domestic hardware. No inferred business signs.
export const eatStreet=e=>e&&[11,12,23,24].includes(e.k)&&e.z>-625&&e.z<1845&&e.x>1280&&e.x<3410;
export function extraFacade(b,at,trim,W,level,a,shop,e){
 if(!shop||b.k===3)return;
 const {i,h,x,z}=b,r=seeded(144321+i*14923),floors=Math.round((h-level)/3.16),rise=(h-level)/floors;
 const old=eatStreet(e),main=peopleStreets.includes(e.k);
 if(main&&W>7.7&&h>7.22){
  trim(0,.207,h+.277,W+.537,.091,.196,i%6===3?'#89c8e8':'#ffe3a5','litDecor');
  if((i%5===2||h>24)&&b.k!==3)for(let s of [-1,1]){
   trim(s*(W*.5-.19),.177,level+(h-level)*.5,.073,h-level,.123,i%3===2?'#8cd0df':'#ffdfaa','litDecor')
  }
 }
 if(b.k!==2&&h>8.3){
  for(let t=-W/2+1.251;t<W*.5-.23;t+=6.623){
   for(let f=0;f<Math.min(7,floors);f++){
    if(r()>.43)continue;
    const y=level+rise*f+.822,deep=i%3?.612:1.124;
    const [u,v]=at(t,deep+.273);
    trim(t,deep*.5+.08,y,.906,.523,deep+.26,'#e4e0ce');
    face(u,y,v,.845,.489,'#fff','acGrille',a);
    trim(t,deep*.5+.239,y+.347,1.021,.045,deep+.244,rankColor(i+f),'fine');
    if(r()>.775){
     const [X,Z]=at(t+.26,deep-.084);post(X,Z,y-.526,.28,.023,'#939681','fine',4)
    }
   }
  }
  if(old||i%4===1){
   for(let n=0;n<Math.min(4,floors);n++){
    const v=(r()-.5)*Math.max(0,W-4.2),y=level+rise*n+2.21;
    if(r()<.43||y>h-.27)continue;
    const [u,z0]=at(v-1.62,1.24),[X,Z]=at(v+1.62,1.24);
    beam([u,y,z0],[X,y,Z],.025,.025,'#7c817e','fine',4);
    trim(v-1.44,.624,y,.05,.052,1.244,'#697c7e');trim(v+1.44,.624,y,.05,.052,1.244,'#697c7e');
    for(let j=0;j<3;j++){
     const H=.597+r()*.532,t=v+(j-1)*.736;
     trim(t,1.24,y-H*.5,.573,H,.051,laundry[~~(r()*laundry.length)]);
     trim(t,1.274,y-.067,.562,.069,.042,'#e5e7d5')
    }
   }
  }
 }
}
function rankColor(i){return ['#a4745e','#597c8a','#646d73','#929386','#918472'][i%5]}
export function directionBoards(e,l,h){
 if(e.controlled||e.w<17||e.L<111||!e.id)return;
 const north=e.z< -2520&&[58,59,60,61,62].includes(e.k);
 if(!north&&!peopleStreets.includes(e.k)&&e.k%3!==0)return;
 for(let s of [-1,1]){
  const v=s===1?e.b:e.a;if(v.links.length<3&&!north)continue;
  const next=v.links.filter(b=>b.e.id&&b.e.id!==e.id).sort((a,b)=>b.e.w-a.e.w)[0];
  if(!next||!next.e.id||next.e.w<11)continue;
  const t=s===1?e.L-64:63;
  if(t<l||t>=h||e.crossings.some(u=>Math.abs(t-u)<8.71))continue;
  const q=e.point(t,s*(e.w/2+1.03));
  if(siteAt(q.x,q.z,2.54)||wet(q.x,q.z,2))continue;
  const a=Math.atan2(-s*e.u,-s*e.v),W=e.w>=23?5.94:4.334,mid=e.w*.255;
  const u=e.point(t,s*mid),{B,A,F,L,P}=planar(u.x,u.z,a);
  const cross=e.w/2+1.03-mid;
  post(q.x,q.z,.026,7.473,.149,'#6a7578','fine',7);
  post(q.x,q.z,.024,1.178,.209,'#637474','fine',6);
  for(let y of [6.281,7.1])L(cross,y,0,-W/2,y,0,.086,'#798489');
  B(0,6.671,.155,W,1.497,.144,'#8e9d9e');
  A('blueplate',next.e.id,0,6.671,.238,W-.052,1.416);
  B(0,5.74,.075,W-.116,.453,.115,'#205781');
  for(let j=-1;j<=1;j++){
   const x=j*W*.298;let c='#eff5f2';
   B(x,5.718,.151,.059,.293,.02,c);
   const tilt=j*.08;
   L(x-.096+tilt,5.777,.157,x+tilt,5.872,.157,.029,c);
   L(x+.096+tilt,5.777,.157,x+tilt,5.872,.157,.029,c)
  }
 }
}
export function northBoards(e,l,h){
 if(![58,59,60,61].includes(e.k)||e.z>-2690||e.L<212||e.deck)return;
 for(let s of [-1,1]){
  let t=e.L*(s===1?.72:.28);if(t<l||t>=h)continue;
  const p=e.point(t,s*(e.w*.5+1.242));
  if(wet(p.x,p.z,2.5)||siteAt(p.x,p.z,4))continue;
  const z=e.v*s<-.23||e.k===60&&((p.x>583&&s*e.u<0)||(p.x<578&&s*e.u>0));
  const rot=Math.atan2(-s*e.u,-s*e.v),q=e.point(t,s*(e.w*.5-3.523));
  const {B,A,L}=planar(q.x,q.z,rot);
  post(p.x,p.z,0,8.251,.176,'#7a8a91','solid',8);
  for(let y of [6.154,7.933])L(4.765,y,0,-3.39,y,0,.091,'#667a81');
  B(0,7.153,.176,6.961,2.361,.174,'#b6c0c1');A('flyover',z?2:3,0,7.153,.271,6.911,2.296)
 }
}
