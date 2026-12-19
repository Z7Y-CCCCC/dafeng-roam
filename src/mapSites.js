import {PI,TAU,clamp,points,footprints,roads,pools} from './layout.js';
import {D,sites,places,dist} from './town.js';
import {ensureSites,platforms,namedRooms,siteJumps} from './landmarks.js';
import {F} from './urbanPaint.js';
import {eastPlan} from './eastPlan.js';
import {schoolSites,fzCourts,fzTrack,fzRacket,fzApron} from './schoolPlan.js';
import {libFloor} from './eastData.js';
import {hdCrowns,xqCrowns} from './residentialCanopy.js';
import {estatePaths,houses,westAxis,bridgeZ,southStopZ} from './homePlan.js';
const green='#478663',glass='#89b2b9',stone='#cda777',sand='#dabe9a',court='#fff8ea',water='#7dbecb';
export function sitePlan(g,s,k,X,Z,detail=false,fl=0){
 g.save();g.translate(X(s.x),Z(s.z));g.rotate(-s.rot);g.scale(k,k);
 const block=(x,z,w,d,c,r=0,border)=>{
  g.beginPath();g.roundRect(x-w/2,z-d/2,w,d,r);g.fillStyle=c;g.fill();
  if(border){g.strokeStyle=border;g.lineWidth=Math.min(w*.1,.937/k);g.stroke()}
 };
 const path=(p,c,w,loop=false)=>{
  g.beginPath();for(let [x,z]of p)g.lineTo(x,z);
  if(loop)g.closePath();if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
 };
 const oval=(x,z,w,d,c)=>{g.beginPath();g.ellipse(x,z,w,d,0,0,TAU);g.fillStyle=c;g.fill()};
 const track=(x,z,w,d)=>{block(x,z,w,d,'#d38a67',w*.498);block(x,z,w*.767,d-w*.218,'#84ba83',w*.389);block(x,z,w*.432,d*.376,'#6caa81',1,'#e5edcf')};
 if(s.id==='jy'||s.id==='lib')eastPlan(s,fl,{block,path});
 else if(s.id==='fz'){
  block(-119.5,-194,483,388,'#c0dab0');
  for(let [x,z,w,d]of roads)if(z<8&&w<505)block(x,z,w,d,court);
  block(0,-77,66,91,'#f5eadd',8);
  for(let P of pools)path(P,water,0,true);
  const R=fzTrack.r+fzTrack.width*fzTrack.lanes;
  track(fzTrack.x,fzTrack.z,2*R,2*(R+fzTrack.l));
  for(let {x,z,w,d,style}of footprints)block(x,z,w,d,style==='blue'?glass:style==='main'?'#c18667':stone,1.12,detail?'#fbe6cc':null);
  for(let [x,z,r]of fzCourts)block(x,z,15*r,28*r,'#568c79',1.2,'#d6ebcf');
  block(...fzApron,'#6da48d');block(...fzRacket,'#af88ac');block(fzRacket[0],fzRacket[1],10.9,23.8,'#498e76',.23,'#f2eece')
 }else if(s.id==='xf'||s.id==='jf'){
  const plan=schoolSites[s.id],{x,z,l,r,border,horizontal}=plan.field;
  g.save();g.rotate(s.rot); // plan is north-up even for the west-facing gate
  path(plan.outline,'#d2debf',0,true);
  for(const p of plan.paths)block(...p,court,.57);
  for(const [a,b,w,d]of plan.blocks)block(a,b,w,d,'#acaeaa',.67,'#faefdf');
  if(horizontal){
   block(x,z,2*(r+l),2*r,'#cf8264',r);
   block(x,z,2*(r+l-border),2*(r-border),'#639670',r-border);
   block(x,z,52,29.2,'#4d956d',.34,'#f5eedd');
   oval(-.72,-18.5,14.5,14.5,'#e6d1b3');oval(-.72,-18.5,9.7,9.7,'#f3e5cd');
   block(9.8,-2.987,6.72,5.23,sand);block(29.81,-22.63,23.61,9.38,stone)
  }else{
   block(x,z,2*r,2*(r+l),'#c57862',r);
   block(x,z,2*(r-border),2*(r+l-border),'#aaba7c',r-border);
   block(-10.55,-44.26,13.1,33.46,stone);block(-8.068,34.03,11,30.56,stone);
   block(-8.98,-10.298,4.22,9.87,sand);block(-20.55,31.88,11.09,17.41,stone)
  }
  for(let [cx,cz]of plan.courts)block(cx,cz,15.3*plan.courtScale,28.45*plan.courtScale,'#538d7b',.41,'#faf1d8');
  for(let [a,b]of plan.trees)oval(a,b,2.74,2.74,'#82a778');
  for(let [dx,z]of plan.wings){
   block(dx-18.12,z-5.55,54.8,11.812,s.id==='xf'?'#ddbb89':'#8eabb6',.92,'#faf2e5');
   block(dx-17.3,z-1.28,52.32,2.672,court,.3);
   for(let j=0;j<4;j++)block(dx-33+12*j,z-7.117,11.569,8.206,j%2?'#e6cba0':'#d6b288',.39,'#f2ead9')
  }
  g.restore()
 }else if(s.id==='xy'){
  block(0,-7.15,162,50.3,'#eae6dc',.4);
  for(let b of s.xyBays||[{x:42,z:-14.75,w:69,d:13.84},{x:-42,z:-17,w:70,d:14.24}]){
   block(b.x,b.z,b.w,b.d,'#baa697',.4,'#a58b7a');
   block(b.x,b.z-b.d/2+1.5,b.w,2.89,'#f5f2df');
   for(let i=1;i<9;i++)block(b.x+b.w*(i/9-.5),b.z+1,.14,b.d-3,'#ebdaca')
  }
  block(26.55,-13.18,7.66,10.55,'#efd485',.29);
  block(11.11,-14.94,2.31,7.36,'#528b80',.12);
  path([[0,11],[0,-9.8],[11.11,-9.8],[11.11,-20.05],[24.63,-20.05],[24.63,-15]],'#5e9e8b',1.08);
 }else if(s.id==='hd'){
  block(82.9,-109.486,279,237.97,'#e3e0d6');
  block(82.9,.529,279,17.63,court);
  block(82.9,-252.097,279,4.197,court);
  block(177.32,-17.57,59.1,27.33,'#c4beb1',.89);
  for(const [w,v]of estatePaths)path(v,court,w);
  for(const [x,z,r]of hdCrowns)oval(x,z,r,r,'#92b888');
  block(82.9,-240.22,279,20.72,'#90c6d2');
  block(westAxis,bridgeZ,10.241,23.62,'#f8f1df',.44,'#aea994');
  block(0,-4.18,14.147,1.61,'#ac955e');
  block(137.52,-4.48,9.21,1.18,'#ac955e');
  for(const [x,z]of [[26.87,5.943],[westAxis-33.62,southStopZ]])block(x,z,7.43,2.73,'#438e88');
  for(let a of houses){
   const fill=a.way?(fl?'#b7664c':'#c47c61'):'#a99375';
   block(a.x,a.z,a.w,a.d,fill,.84,'#fee9d0');
   if(detail&&a.row)for(let j=0;j<a.n;j++){
    const u=a.x+(j+.5)*a.w/a.n-a.w*.5;
    block(u,a.z+a.d*.5+1.56,3.47,2.94,'#995a46',.19)
   }
   if(detail&&k>.586){
    g.save();g.translate(a.x,a.z);g.rotate(PI);
    const size=Math.min(15.52/k,Math.max(8.16/k,a.d*.821));
    g.fillStyle='#fff9ea';g.strokeStyle='#80452d';g.lineWidth=.93/k;
    g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px Arial';
    g.strokeText(String(a.number),0,.39/k);g.fillText(String(a.number),0,.39/k);g.restore()
   }
  }
  if(detail){
   const tag=(x,z,t,c)=>{
    g.save();g.translate(x,z);g.rotate(PI);g.scale(1/k,1/k);
    g.font='600 '+(k>1.3?12:10)+'px '+F;g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=3;g.strokeStyle='#fcf8eb';g.strokeText(t,0,0);
    g.fillStyle=c;g.fillText(t,0,0);g.restore()
   };
   tag(93.6,18.484,'黄 海 东 路','#405c64');
   tag(55.5,-260.618,'育 红 东 路','#405c64');
   if(fl===1){
    tag(0,7.971,'北门 ▾','#28584a');tag(westAxis,-223.82,'南门 ▾','#28584a');
   }
  }
 }else if(s.district){
  // Ground plan shared with the model. The shapes below are clustered
  // roofs and game walkways, not parcel limits or a complete address book.
  const q=s.district,xq=s.id==='xq';
  g.save();g.translate(-s.x,-s.z);
  for(let [w,P]of q.paths)path(P,'#fffdf7',Math.max(w,1.3/k));
  if(xq){
   const loop=[780,943,944,945,778,779,780].map(i=>D.verts[i]);
   path(loop,'#fffdf7',7.6);
   for(const [x,z,r]of xqCrowns)oval(x,z,r,r,'#90b984')
  }
  for(const b of q.footprints){
   let {x,z,w,d,kind,label}=b;
   const food=kind==='market'||kind==='annex',house=kind==='home';
   block(x,z,w,d,food?'#579784':house?'#ba8a68':kind==='front'?'#bc7354':kind==='lane'?'#d9bd93':'#d4a16d',.709,'#fff4dd');
   if(detail&&k>.761&&label){
    g.save();g.font='700 '+Math.min(13.21/k,d*.73)+'px Arial';g.fillStyle='#fffaf0';g.textBaseline='middle';g.textAlign='center';
    g.strokeStyle='#775036';g.lineWidth=.82/k;g.strokeText(label,x,z+.494/k,w*.941);g.fillText(label,x,z+.494/k,w*.941);g.restore()
   }
   if(!house&&!xq&&k>1.57){
    if(food){
     block(x,z,w-1.718,d-1.986,'#eef1da',.43);
     for(let u of [-1,1])block(x+u*w*.246,z,w*.205,d*.62,'#78ae94',.34);
    }else{
     const v=kind==='front',n=v?Math.round(d/9.41):kind==='north'?Math.round(w/8.58):8;
     if(!v&&kind!=='north')block(x,z,w,.52,'#fcebd5');
     for(let i=1;i<n;i++)block(x+(v?0:w*(i/n-.5)),z+(v?d*(i/n-.5):0),v?w:.42,v?.42:d,'#fcebd5')
    }
   }
  }
  if(xq)block(2201.9,107.6,14.2,1.53,'#934e40');
  else{
   block(2021,597.9,1.76,10.48,'#3a7f9b');block(2021,695.58,1.28,7.48,'#417782')
  }
  g.restore()
 }else if(s.id==='rt'){
  block(0,-65.3,177.9,147.93,'#eadfcf',1.2);
  block(0,-69.63,122.86,94.28,'#fff7e9',1.6,stone);
  // Match both separate curved entry shelters, not the earlier single canopy.
  for(let [x,w,end,gap] of [[0,10.628,-15.27,7.825],[-45.5,11.031,-16.037,5.57]]){
   block(x,(end-22.553)/2,w,end+22.553,glass,.67);
   block(x,-23.04,gap,1.414,'#389578',.4)
  }
  for(let i=0;i<10;i++)for(let z of [-52.79,-81.96])block(-9.143-i*4.468,z,1.83,19.379,'#c8996b',.28);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)block(12.36+11.255*i,-47.136-j*8.633,7.48,3.63,'#94b77e',.976);
  for(let s of [-1,1])for(let i=0;i<8;i++)block(s*(7.03+5.932*i),-33.3,2.36,5.71,'#ce8674',.56);
  for(let j=0;j<4;j++)block(13.716+11.171*j,-84,3.08,19.287,glass,.784);
  block(-35.792,-103,39.117,9.5,'#ddb878',1.386);
  block(-63.2,-27.36,12.6,7.1,'#fffbec',.41);
  block(-61.5,-27.36,1.414,5.46,'#389578',.4);
  for(let [t,z] of [-36.85,-46.776].entries())block(-65.25,z,7.56,9.786,t?'#c57d64':'#bf955c',.56,'#fff2dd');
  for(let i=0;i<3;i++){
   block(-44.717+i*11.411,-38.914,5.749,1.904,'#ce8a50',.315);
   block(13.746+i*9.158,-39.164,6.979,1.763,'#89ab6a',.34);
   block(12.079+13.811*i,-101.719,7.221,2.502,'#5996a4',.43)
  }
  for(let i=0;i<2;i++)block(-9.71+i*8.29,-101.695,5.71,1.89,'#ba7058',.47)
 }else if(s.id==='wy'&&fl===-1){
  block(0,-74,111.2,89,'#fff9ed',1.78,'#a7805e');
  for(let a of [-1,1]){
   block(a*31.78,-46.56,47.605,.88,'#658977',.2);
   for(let i=0;i<5;i++)block(a*(10.348+4.731*i),-52.735,1.48,4.42,'#be7063',.2)
  }
  block(-16,-41.43,10.716,2.196,'#c6866b',.22);
  block(16.56,-40.68,4.966,4.366,glass,.2);
  for(let j of [-68.664,-89.976])for(let i=0;i<8;i++)block(-10.99-i*4.716,j,1.735,14.56,'#cba87e',.42);
  for(let i=0;i<4;i++){
   for(let j=0;j<3;j++)block(11.91+10.027*i,-62.56-j*7.226,5.89,3.27,'#91b786',.74);
   block(11.62+i*10.168,-90.641,2.996,12.88,'#7db5bc',.508)
  }
  for(let a of [-42.93,-33.733,-24.535,-13.628,-3.609,9.632,23.104,36.8])block(a,-106.014,a>1?7.844:5.78,2.51,a>1?'#729ca7':'#d7a163',.47);
  block(7.12,-32.74,4.11,3.81,'#2f6d67',.558);
  block(7.12,-35.467,2.817,.86,'#955733');
 }else if(s.id==='ml'||s.id==='wy'){
  const ml=s.id==='ml';
  block((s.x0+s.x1)*.5,(s.z0+s.z1)*.5,s.x1-s.x0,s.z1-s.z0,'#f0e4d2');
  if(ml){
   block(12.57,-228,8.37,136.56,'#fff7e9');
   for(let [x,z,w]of [[-30,-204,167],[-20,-253,171]])block(x,z,w,8.38,'#fff7e9',2.612);
   for(let [x,z,w,d]of D.mlSouth)block(x,z,w,d,'#c8a481',1.268,'#fcf4df');
   block(0,-72.2,130.12,94.6,'#fff9ee',1.6,'#bc9779');
   for(let s of [-1,1]){
    block(s*105,-90.1,19.74,129.9,'#c9a77a',.83,'#eddec5');
    block(s*80,-78,27.3,124.8,'#f9f3df',3.05);
    for(let i=0;i<10;i++)block(s*102.24,-31.7-i*12.955,11.166,12.68,'#d5b88c',.42,'#fbf1dc');
    for(let n=0;n<9;n++)oval(s*71.92,-29.3-n*11.249,1.89,2.631,'#77ac74');
    for(let j=1;j<=4;j++)for(let v of [-132.53,-152.96])block(s*j*13.542,v,3.34,1.581,'#ad795c',.35)
   }
   for(let [x,z,w,d]of [[0,-67,20,33],[-35,-46,14,15],[35,-46,14,15],[-35,-87,14,15],[35,-87,14,15]])block(x,z,w,d,fl>1?'#adc9c5':'#e7cba8',1.66,stone)
   for(let n=0;n<11;n++)for(let j of [-1,1])block(-80.7+j*4.3,-35.4-n*7.68,1.94,3.063,'#bd8167',.32)
  }else{
   block(0,-77,163,105,'#d9b98c',4.16,'#cba36c');
   block(0,-75,118.133,92,'#fff8e8',3.642);
   block(0,-72,36,36,fl>1?'#b7d5d1':'#f3d7af',6,'#ba8c5e');
   block(0,-22,35,14,glass,1.412);
   oval(-77.18,-7.12,5.4,5.4,'#d48079');block(77.62,-73.11,12,117,'#f9f3de',1.52);
   for(let s of [-1,1]){
    block(s*99,-91.71,32.23,122,'#cba77f',2.459);
    for(let i=0;i<5;i++)block(s*99,-32-i*30.717,32,26.68,'#e0bf95',1.25,'#f7eddb');
    for(let i=0;i<12;i++)block(77.62+s*3.8,-29.94-i*7.9,1.65,2.94,'#ce8e75',.29)
   }
  }
  if(s.spots)for(let a of s.spots){
   if(a.h< -1.35||a.w>19.8||a.d>19.8||fl>0&&Math.abs(a.h-(fl-1)*(ml?4.87:5.31))>.65)continue;
   block(a.x,a.z,a.w-.044,a.d-.044,Math.floor(a.x)%2?'#dfbd92':'#dfcba6',.76,'#f4eddf')
  }
  for(let [x,z,w,d,f,c]of s.specialBays||[])if(fl===f)block(x,z,w,d,c,.897,'#fff6db');
  if(!ml&&fl>0)block(7.12,-32.74,4.11,3.81,'#326d69',.461);
  if(fl===4)block(0,ml?-109:-111.46,26.3,18.4,'#918f9a',2)
 }else if(s.id==='sa'||s.id==='sd'){
  const dense=detail||k>.325;
  for(let [x,z,R]of s.groves||[])oval(x,z,R,R,'#a9cb97');
  for(let [x,z,w,d,round,col] of s.terraces||[])round?oval(x,z,w*.5,d*.5,col):block(x,z,w,d,col,1);
  for(let [P,w,m] of s.routes||[]){
   if(!dense&&w<3.76)continue;
   path(P,m==='deckTimber'?'#bd8952':m==='plaza'?'#f6e7c6':'#fffef4',Math.max(1.12/k,w))
  }
  for(let [P,w]of s.arches||[]){path(P,'#976942',w+1.6);path(P,'#e7bd87',w-.43)}
  for(let [x,z,w,d,c]of s.parkBuildings||[])block(x,z,w,d,c||'#b9a888',1.1,'#fff8e8');
  if(dense)for(let [x,z,w] of s.sprays||[]){oval(x,z,w*.23,w*.115,'#dbf1ef');oval(x,z,w*.167,w*.072,'#73b7bf')}
 }else if(s.id==='yx'){
  for(let [x,z,w,d,c]of s.parkBuildings||[])block(x,z,w,d,c||'#b9a888',.8,'#fff8e8');
  for(let a of s.spots||[]){
   if(a.name.includes('舞台'))oval(a.x,a.z,13,13,'#e4c6ad');
   else if(a.name.includes('健身')||a.name.includes('乐园'))block(a.x,a.z,a.w*.744,a.d*.78,'#e1cb9d',9.153);
   else if(a.name.includes('长廊'))block(a.x,a.z,a.w,a.d,'#b17b50',2)
  }
  block(0,-12,61,43,'#efebce',5);
  for(let [x,z,w,d,round,c] of s.terraces||[])oval(x,z,w*.5,d*.5,c);
  for(let [a,w,m]of s.routes||[])path(a,m==='deckTimber'?'#efcea3':m==='lakeRibbon'?'#ffe8b0':'#fbf9e4',w);
  for(let [P,w]of s.arches||[]){path(P,'#976942',w+1.6);path(P,'#e7bd87',w-.43)}
 }else if(s.id==='hh'){
  if(k>.067){
   g.save();g.beginPath();g.rect(-453,-483,836,457);g.clip();
   for(let i=-5;i<25;i++){
    const row=Array.from({length:48},(_,j)=>[-461+j*18.34,-488+i*24.34+Math.sin(j*.326+i*.25)*38.78-Math.cos(j*.173)*32]);
    path(row,['#df998e','#ebcb83','#db9fb1','#faf0d3','#c397b6','#d7b88b'][Math.abs(i)%6],21.516)
   }
   g.restore()
  }
  for(let P of s.water||[])path(P,water,0,true);
  for(let [a,w]of s.routes||[])path(a,'#fff6da',Math.max(w,2.22/k));
  for(const [x,z]of [[-113,-165],[142.63,-183.97],[-263.4,-364.6],[234,-303]]){
   oval(x,z,12,12,'#598ba1');if(detail)for(let v of [-1,1])path([[x-17,z-17*v],[x+17,z+17*v]],'#fffae9',Math.max(3,1.412/k))
  }
  block(47,-337,50.6,55.6,'#707d85',2.041,'#fefae5');block(47,-334,25,58.65,'#546876',1.43);block(0,-2,48,8.279,'#429885',1.4);
  for(let [x,z]of [[-78.1,-138],[82.916,-115.512],[-303.401,-243.6],[200,-290.2]])block(x,z,14.7,16.7,'#995d4e',1.25)
 }
 if(detail)for(let f of platforms){
  if(f.site!==s.id||fl&&Math.abs(f.y0-(fl-1)*(s.id==='wy'?5.31:s.id==='ml'?4.87:s.id==='lib'?4.8:3.82))>.53)continue;
  if(f.north){g.save();g.rotate(s.rot)}
  block(f.x,(f.z0+f.z1)*.5,f.w,Math.abs(f.z1-f.z0),'#55938b',.5);
  for(let i=1;i<8;i++)block(f.x,f.z0+(f.z1-f.z0)*i/8,f.w,.18,'#f3eddb')
  if(f.north)g.restore()
 }
 g.restore()
}
export const setupStops=s=>{
 if(s.remote){
  const q=s.jump||{x:s.x,z:s.z,yaw:0,pitch:.08};
  return [{...q,site:s.id,name:s.name,caption:'景区入口 · 外部游览',storey:0,level:0,detail:s.remote.areaLabel+'；不含周边道路与乡镇'}];
 }
 ensureSites(s.x,s.z,0);
 const raw=siteJumps.filter(q=>q.site===s.id),result=[];
 const push=(q,name,level=0,detail='')=>{
  if(!q)return;
  result.push({...q,caption:name||q.name,storey:level,detail})
 };
 const get=name=>raw.find(a=>a.name===name);
 function pickStores(){
  // Spread the numbered pins across the four sides of the gallery instead
  // of covering every shop. All other displays remain accessible on foot.
  const chosen=new Set();
  for(let f=0;f<=4;f++){
   const items=(s.stores||[]).filter(p=>p.storey===f&&!p.anchor);
   if(!items.length)continue;
   const sites=f===0?[[-100,-49],[100,-110]]:[[-55,-55],[55,-86],[39,-110],[-32,-35]];
   for(let [x,z] of sites){
    const rank=p=>Math.hypot(x-p.cx,z-p.cz)+(chosen.has(p.name)?46:0);
    const q=items.filter(p=>!result.some(t=>t.name===p.name&&t.storey===f)).sort((a,b)=>rank(a)-rank(b))[0];
    if(!q)continue;
    chosen.add(q.name);push(q,q.name,f,f?'内场布局示意':'金街 · 业态待核')
   }
  }
 }
 function ap(key,caption,fl=0,d=''){push(get(key),caption||key,fl,d)}
 if(s.id==='lib'||s.id==='jy'){
  for(const a of raw)push(a,a.name.replace(/^.*? · /,''),s.id==='lib'&&a.level>.22?libFloor(a.level):0,s.id==='lib'&&a.level>.22?'室内示意':'公共区域');
 }else if(s.id==='xy'){
  for(let [t,l]of [['健康西路','街边'],['临街铺面','奶茶与文具'],['巷口','临街一排'],['侧门','楼下'],['楼梯口','楼梯示意'],['二层外廊','公共走廊'],['楼后外廊','楼后']])ap('学苑公寓 · '+t,t,0,l);
  ap('两间打通 · 示意','两间打通',0,'无门牌样间');ap('旧宿舍 · 窗前','窗前',0,'无门牌样间')
 }else if(s.id==='sd'||s.id==='sa'||s.id==='yx'){
  for(let a of raw)push(a,a.name.replace(/^.*? · /,''),0,a.zone||'')
 }else if(s.id==='ml'){
  ap('美庐城 · 外广场','外广场');
  ap('1点点 · 柜台','1点点',0,'16 幢 122 · 铺位示意');ap('肯德基 · 柜台','肯德基',1,'13 号楼 · 位置示意');
  const streets=raw.filter(a=>a.name==='中交金街').sort((a,b)=>a.x-b.x);
  push(streets[0],'中交金街 · 西段');push(streets[1],'中交金街 · 东段');ap('南门小吃');ap('中交夜市','中交夜市',0,'手作与小吃');ap('南街 · 灯下散步','南街 · 灯下散步');ap('育红东路 · 金街口');
  for(const key of ['中庭','花园','旋转木马','书市','画廊'])ap('美庐 · '+key,key==='中庭'?'中央大厅':key,1,key==='中庭'?'中庭位置示意':'展陈布置示意');
  ap('小菜园','小菜园',3,'13 号楼 · B-308 起');ap('小菜园 · 堂食','堂食区',3,'新徽菜');
  for(let f=2;f<=4;f++)ap('美庐城 · '+f+' 层',['','一层','二层回廊','三层回廊','四层影城大堂'][f],f);pickStores();
  const ticket=s.id==='ml'?'中影·环球影城':'星轶 STARX 影城';
  ap(ticket,ticket,4,'售票大厅');ap('自助取票','自助取票',4);ap('爆米花柜台','卖品柜台',4);
  ap('影厅','影厅',4,'Q 坐下观影')
 }else if(s.id==='wy'){
  ap('吾悦 · 外广场','外广场');ap('吾悦 · 正门','正门');ap('金丰鹿角巷');ap('夏夜市集','夏夜市集',0,'灯幕与木摊');ap('旋转木马','广场旋转木马');
  ap('1点点 · 柜台','1点点',0,'金街 109 · 铺位示意');
  ap('肯德基 · 柜台','肯德基',1,'1001 · 位置示意');ap('麦当劳 · 柜台','麦当劳',1,'1039 起 · 位置示意');
  for(let a of raw.filter(a=>a.name.startsWith('家家悦 · ')))push(a,a.name.slice(6),-1,'B1 · 家家悦');
  ap('直梯 · B1','返回地面',-1,'Q 乘直梯');
  ap('花灯回廊','花灯回廊',2,'繁花似锦');ap('孩子王','孩子王',3,'Z11');ap('孩子王 · 童车与积木','童车与积木',3,'亲子区');
  ap('海底捞火锅','海底捞火锅',4,'餐饮');ap('火锅与小料台','小料台',4,'餐饮');
  for(let f=1;f<=4;f++){
   const name=['','连心庭与麋鹿','繁花似锦','麋鹿星空','餐饮影城'][f];
   ap('连心庭 · '+f+'F',name,f);ap('楼层回廊'+(f-1),'环廊 · '+f+' 楼',f);
   ap('直梯 · '+f+'F','客梯',f,'B1 — 4F')
  }
  pickStores();
  const ticket=s.id==='ml'?'中影·环球影城':'星轶 STARX 影城';
  ap(ticket,ticket,4,'售票大厅');ap('自助取票','自助取票',4);ap('爆米花柜台','卖品柜台',4);
  ap('影厅','影厅',4,'Q 坐下观影')
 }else if(s.id==='jf'||s.id==='xf'){
  ap('门前','校门');ap('校园',s.id==='jf'?'入校引道':'圆形前场');ap('内院');ap('运动场');ap('篮球场');
  for(let a of raw)if(a.name.includes(' · 外廊'))push(a,a.name.split(' · ')[0]);
  const A=namedRooms.filter(a=>a.site===s.id).sort((a,b)=>a.floor-b.floor||a.id.localeCompare(b.id));
  for(let a of A){
   push({name:a.name,site:s.id,x:a.center.x-4.806,z:a.center.z+.312,yaw:1.109,pitch:-.093,level:a.level,room:a.id},a.name,a.floor,a.wingTitle+' · 示意')
  }
 }else{
  if(s.id==='rt'){
   const order=['大润发 · 大门','南面西侧雨篷','西入口','西入口 · 两家相邻小店','泸溪河桃酥','十三姨手工饺子馄饨','会员服务台','收银台','大润发 · 主通道','前场现烤','前场生鲜','鲜果区','日用品货架','饮料货架','烘焙','熟食卤味','水产鲜柜','海鲜冰台','冷柜'];
   raw.sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name))
  }
  if(s.id==='hs')raw.sort((a,b)=>Number(b.name.endsWith('商城西门'))-Number(a.name.endsWith('商城西门')));
  const short={'恒生农贸市场 · 西口':'菜场西口','南北巷 · 北段':'南北巷北段','北门 · 金字拱门':'北门金字拱','建业南路 · 东口':'建业南路口','小区南排 · 一楼外':'南排阳台'};
  for(let a of raw){
   const note=/随缘早餐|海俊板栗|好乐多/.test(a.name)?'报道场景 · 铺位示意':s.id==='rt'?(/泸溪河|十三姨|两家相邻/.test(a.name)?'西门相邻 · 排列示意':a.name==='南面西侧雨篷'?'幸福东大街 · 临街入口':/大门|西入口/.test(a.name)?'':'卖场布局示意'):
    s.id==='hs'&&!/西门|西口|南门|公交站|西侧通道|好乐多/.test(a.name)?'商巷与摊位示意':
    s.id==='xq'&&a.name.endsWith('中央环路')?'树冠据航拍 · 树位示意':'';
   push(a,short[a.name]||a.name.replace(/^.*? · /,''),s.id==='rt'?1:0,note)
  }
 }
 return result
};

