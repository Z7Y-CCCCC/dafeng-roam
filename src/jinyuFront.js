// December 2022 south face only. See research/civic/jinyuGate for the
// image-to-feature ledger. No generated names, dwelling labels or interiors.
import {box,face,sign,labelFace,beam,quad,plane,PI} from './siteKit.js';
import {livingTree} from './foliage.js';
import {pavementHeight} from './kerbs.js';
import {parkingDeck} from './parkingDeck.js';
import {scooter,parked} from './streetLife.js';
import {jyPaint} from './jinyuFrontPaint.js';
import {jyPanelNames,jyAddedSolids,jyGateShops,jyStreetTrees,jyFrontage} from './jinyuFrontPlan.js';
import data from './civicData.json';
const charcoal='#292e30',plaster='#d3cbbf',steel='#99a29f';
const dark='#343434',shopRows=data.filter(jyFrontage);
function foldedGate(k,q){
 const [x,z,w,d]=q,s=Math.sign(x);
 k.wall(x,z,w,d,1.762);
 for(const side of [-1,1]){
  const u=x+side*(w-.071)*.5;
  box(u,.889,z,.082,1.732,d,charcoal);
  box(u,1.789,z,.107,.074,d+.03,dark,'fine')
 }
 for(const y of [.177,.67,1.616])box(x,y,z,w,.048,.078,'#303432');
 for(let i=-2;i<=2;i++)box(x+i*.116,.896,z,.023,1.436,.039,'#20282a','fine');
 if(s>0){
  box(x,1.207,z+.056,.405,.246,.029,'#253243','fine');
  sign('入口',x,1.207,z+.079,.276,.125,0,{fg:'#e3e3d8'})
 }
 for(let i=0;i<2;i++)box(x+s*.255,.072,z+i*.032,.084,.113,.065,charcoal,'fine');
 // Short folded return along each side, not a transverse barrier.
 const u=s*2.588;
 k.wall(u,z-.715,.112,1.41,1.69);
 for(const y of [.178,.673,1.612])box(u,y,z-.713,.059,.05,1.412,charcoal);
 for(let j=1;j<=10;j++)box(u,.905,z-.139*j,.039,1.424,.023,'#20282a','fine');
 box(u,.881,z-1.413,.103,1.708,.109,charcoal)
}
function board(key,x,y,z,w,h,bg){
 box(x,y,z-.158,w+.018,h+.055,.293,bg||'#564f46','fine');
 labelFace('jyBoard',key,x,y,z,w,h);
 for(const s of [-1,1]){
  box(x,y+s*(h*.5+.009),z-.018,w+.035,.033,.079,'#8b8b83','fine');
  box(x+s*w*.5,y,z-.014,.028,h+.05,.069,'#bdb9ad','fine')
 }
 box(x,y-h*.5-.058,z-.096,w-.056,.052,.193,charcoal,'fine')
}
function ac(k,x,y,z=.32){
 k.solid(x,y,z,.854,.597,.415,'#cfcbbb','fine');
 labelFace('hdBox',1,x,y,z+.216,.838,.556);
 for(let s of [-1,1]){
  box(x+s*.313,y-.32,z,.058,.045,.476,'#807568','fine');
  if(y>1)beam([x+s*.31,y-.317,z+.19],[x+s*.31,y-.595,z-.21],.017,.017,'#827a71','fine',4)
 }
}
function transom(k,key,x,w){
 const color=key==='seed'?'#305547':key==='noodle'?'#75543d':'#696a67';
 const up=key==='white'?2.781:2.854,base=.186,g=up-base,t=base+g*.5;
 const pane=key==='white'?'shutter':key==='garage'?'workshop':key==='green'?'produce':key==='blue'?'cartons':key==='clinic'?'curtain':key==='boutique'?'sand':'';
 const glass=key!=='garage'&&key!=='boutique'&&key!=='white';
 const wid=w-(key==='white'?.903:key==='clinic'?.599:.329);
 box(x,t,.008,w-.019,g+.09,.092,key==='white'?'#302f2f':color,'fine');
 // The door surface and window reflections occupy separate layers.
 if(pane)labelFace('jyGlass',pane,x,t,.065,wid,g);
 else face(x,t,.065,wid,g,'#77746c','screenGlass');
 if(glass&&pane)face(x,t,.076,wid-.015,g-.015,key==='blue'?'#8e8370':'#89948d','eastPane');
 box(x,.088,.241,w-.044,.192,.58,key==='white'?'#756f65':'#baad9d','eastFlamed',1.14);
 k.ramp(x,.246,w-.053,.56,.179);
 for(const s of [-1,1]){
  const u=x+s*(wid*.5+.045);
  box(u,t,.149,.098,g+.065,.194,key==='white'?charcoal:color,'fine');
  box(u+s*.051,t,.18,.035,g+.065,.127,'#afa796','fine')
 }
 if(key==='white'){
  box(x,.217,.154,wid,.073,.101,'#4a4947','fine');
  box(x,up-.032,.171,w-.006,.163,.343,'#282729');
  for(let s of [-1,1])box(x+s*(wid/2+.182),t,.147,.305,g+.092,.24,'#2c2b2a','fine');
  return
 }
 if(!glass)return;
 const door=key==='clinic'?x+wid*.31:x;
 const mullions=key==='clinic'?[door-.449,door+.449]:[x,x-wid*.247,x+wid*.247];
 for(const a of mullions)box(a,t,.11,.038,g-.009,.076,charcoal,'fine');
 box(x,2.34,.158,wid+.023,.159,.132,key==='blue'||key==='seed'?'#867865':color,'fine');
 if(key!=='clinic'){
  box(x,1.22,.157,wid,.078,.038,key==='blue'?'#bf462f':key==='seed'?'#577262':'#c6c2b5','fine');
  if(key==='blue'||key==='seed'){
   for(let i=-8;i<=8;i++)box(x+i*wid/18,1.225,.181,wid*.021,.032,.005,'#e3dcba','fine')
  }
 }
 for(const s of [-1,1]){
  const X=door+.089*s;
  box(X,1.179,.213,.028,.553,.045,'#c0b4a0','fine');
  for(const f of [-1,1])box(X,1.179+f*.228,.177,.032,.032,.091,'#847f71','fine')
 }
 if(key==='clinic'){
  box(door-.249,1.605,.169,.188,.155,.012,'#9e493e','fine');
  box(door+.151,1.674,.169,.127,.202,.012,'#e7ebdd','fine')
 }
}
function awning(x,w,y,green=false){
 const n=green?25:13;
 for(let i=0;i<n;i++){
  const a=x+w*(i/n-.5),b=a+w/n,u=i/n,v=(i+1)/n;
  const drop=t=>y-.121-(green?.01:.081)*Math.sin(PI*t);
  const k=green?(i%2?'#bbb7a6':'#d3cfc1'):(i%3?'#958997':'#ab9ca4');
  quad([[a,y,.112],[b,y,.112],[b,drop(v),.616],[a,drop(u),.616]],k,'two');
  quad([[a,drop(u),.62],[b,drop(v),.62],[b,drop(v)-.082,.645],[a,drop(u)-.082,.645]],k,'two')
 }
 for(let s of [-1,1]){
  const u=x+s*(w*.5-.044);
  box(u,y-.211,.35,.057,.043,.503,'#67635a','fine');
  if(!green)for(let n=0;n<3;n++)box(u+.053*n*s,y-.269,.352+n*.029,.066,.495,.264,'#695965','fine')
 }
}
function whiteShop(x,w,q,k){
 box(x,3.901,.057,w+.02,2.22,.286,'#999990','fine');
 box(x,3.901,-.308,w,2.218,.541,'#d2ccc1','hdPlaster',2.72);
 const edges=[0,1.07,1.941,3.255,4.115,5.113,w];
 for(let j=0;j<6;j++){
  const a=x-w*.5+edges[j],W=edges[j+1]-edges[j],l=a+W*.5;
  const split=[4.418,3.771,4.008,3.34,4.29,3.808][j];
  for(let t of [0,1]){
   const lo=t?split:2.842,hi=t?5.022:split,z=.216+((j+2*t)%3)*.05;
   box(l,(lo+hi)/2,z,W-.013,hi-lo-.018,.133,t?'#e1ded5':'#d7d5ce','fine')
  }
 }
 for(const [a,y,b,h]of [[-1.64,4.12,1.19,.927],[-.286,4.481,1.214,.876],[.55,3.826,1.53,.61],[1.51,4.122,.71,.92],[-.87,3.443,1.32,.639]])
  box(x+a,y,.392,b,h,.069,'#dddcd7','fine');
 const p=k.s.local(q.fx,q.fz);
 sign(q.name,p.x,q.y,p.z+q.depth,q.w,q.height,0,{w:560,h:137,font:'STXingkai,KaiTi,STKaiti,serif',fg:'#302e2b',stroke:'#fff9e7'});
 // The tiny mark on the left is illegible. Do not invent a second name.
}
function bays(x,z,w,d){
 const n=Math.round(w/3.94),span=w/n;
 for(let j=0;j<n;j++){
  const X=x+(j-(n-1)/2)*span;
  box(X,5.21,z-.288,span-.029,2.063,d,'#776c62','fine');
  const front=z-.282+d*.5;
  labelFace('hdPane',(j*5+4)%16,X,5.21,front+.018,span-.073,1.946);
  box(X,6.224,z-.284,span+.026,.079,d+.248,'#74766e','fine');
  for(const h of [4.498,5.116,5.679,6.083])box(X,h,front+.088,span,.034,.045,steel,'fine');
  for(let u=0;u<23;u++)box(X+(u/23-.5)*span,5.287,front+.093,.022,1.932,.027,'#bac0bb','fine')
 }
}
export function jinyuFront(k){
 jyPaint();
 const tile=Object.fromEntries(shopRows.map(q=>[jyPanelNames[q.name],q]));
 for(const [i,q]of jyAddedSolids.entries()){
  if(i<2){
   const [x,z,w,d]=q;k.solid(x,2.298,z,w,4.613,d,plaster,'hdPlaster',3.98);
   bays(x,i===0?-1.047:-.457,w,i===0?2.038:1.616)
  }else foldedGate(k,q)
 }
 // Printed signs keep their original map IDs and share their positions with
 // the search camera. The two blue clinic fascias are a single destination.
 for(const [key,q]of Object.entries(tile)){
  if(key==='white')continue;
  const {x,z}=k.s.local(q.fx,q.fz);
  board(key,x,q.y,z+q.depth,q.w,q.height,q.bg)
 }
 const [[X,W],[u,v]]=jyGateShops;
 whiteShop(X,W,tile.white,k);
 board('blue',u,3.82,.341,v-.052,1.821,'#3f516b');
 board('clinic',18.977,3.77,.398,3.603,1.853,'#24396e');
 board('boutique',-18.158,3.777,.292,6.078,1.835,'#967d5f');
 board('green',31.34,3.718,.319,6.921,1.795,'#408637');
 board('blank',38.471,3.75,.335,7.06,1.799,'#aa534d');
 const bays0=[['boutique',-18.158,6.078],['seed',-11.9,6.393],['white',X,W],['blue',u,v],
  ['clinic',10.263,6.975],['noodle',15.396,3.284],['clinic',18.977,3.675],['garage',24.32,6.934],
  ['green',31.34,7.01],['blank',38.471,7.189],['foot',45.35,6.42]];
 for(const row of bays0)transom(k,...row);
 awning(u,v-.396,2.899);awning(31.34,6.351,2.861,true);
 for(const [x,y]of [[7.162,.532],[13.957,2.464],[16.844,2.464],[17.466,.53],[34.334,.513],[34.334,1.115],[48.113,.54]])ac(k,x,y);
 for(const s of [-1,1]){
  box(24.32+3.202*s,1.479,.204,.357,2.657,.264,'#cf9029','fine');
  if(s>0)sign('专业换油',24.32+3.202*s,1.456,.353,.226,1.732,0,{vertical:true,fg:'#7c3625'});
  for(let j=0;j<4;j++)box(-11.9+2.743*s,.562+j*.555,.235,.378,.486,.086,['#abb5a5','#78948c','#8fa7a4','#a4b5a4'][j],'fine')
 }
 // A concrete sill and a handful of cartons under the wine awning,
 // not a row of made-up products or an enterable shop.
 for(const [i,c]of ['#9e7359','#9a8055','#797a6f'].entries()){
  k.solid(3.27,.326+i*.299,.541,.502,.286,.403,c,'fine');
  box(3.27,.361+i*.299,.748,.299,.111,.012,'#c0af86','fine')
 }
 k.solid(6.151,.307,.598,.677,.254,.433,'#5b6076','fine');
 box(6.151,.436,.598,.704,.048,.448,'#746d73','fine');
 plane(0,.042,-4.432,4.203,8.216,'#b2aea5','walk',3.11);
 for(const t of [-1,1])for(let j=0;j<12;j++){
  const z=-.78-j*1.22;
  box(2.666*t,.124,z,.142,.198,1.208,'#807d75','eastFlamed',1.24)
 }
 // White-washed trunks and square pits are individually positioned from
 // three obliques. A clear strip remains behind them in front of the doors.
 const level=(x,z)=>{const p=k.s.world(x,z);return Math.max(.039,pavementHeight(p.x,p.z))};
 for(const [i,[x,z,h,r]]of jyStreetTrees.entries()){
  const y=level(x,z);
  livingTree(x,z,h,r,i*1.831,'#d3dfaf','street',y,false,.021);
  k.circle(x,z,.175);const p=k.s.world(x,z);(k.s.weatherTrees??=[]).push([p.x,p.z,r])
 }
 for(const [i,x,z,a]of [[1,6.65,4.822,-2.41],[2,21.392,5.234,.842],[1,-22.094,4.674,-2.21]]){
  scooter(x,z,a,i,level(x,z));
  for(let t of [-.463,.046,.465])k.circle(x+t*Math.sin(a),z+t*Math.cos(a),.286,1.154)
 }
 // A few representative cars on the paved forecourt, not permanent
 // parking spaces or personal vehicles. Sample all four tyre contacts
 // on the world kerb profile, not on an unrelated street near (0,0).
 const height=parkingDeck({street:.037});
 const deck=(x,z)=>{const p=k.s.world(x,z);return height(p.x,p.z)};
 for(const [x,z,a,j]of [[-7.426,3.938,PI/2-.023,11],[12.732,3.864,-PI/2-.01,5],[38.846,4.638,-PI/2-.02,0]]){
  parked(x,z,a,j,deck,false);
  for(const t of [-1.266,0,1.266])k.circle(x+t*Math.sin(a),z+t*Math.cos(a),.878,1.531)
 }
}
