// The roof mask curves around an open court, ending beside the museum.
// The three programmes are documented; bays, stair runs and rooms are an
// explicit game interpretation, not a survey of the inside of the building.
import {T,PI,TAU,box,quad,beam,post,plane,face,strip,oval,ring,ao,sign,railing,stair,clamp,inPoly,labelFace,seeded,sites} from './siteKit.js';
import {poly} from './gfx.js';
import {planar,parked,bikeRow} from './streetLife.js';
import {livingTree} from './foliage.js';
import {topiary} from './gardenBeds.js';
import {eastPaint,eastCivicPaint,eastLibraryPaint} from './eastPaint.js';
import {libOuter as outer,libInner as inner,libLevels,libSquare,libTrees,libStone,libGallery,galleryOutline,bookDrum,bookDoor,bookOutline,bookVestibule} from './eastData.js';
const B=libLevels[0],H=libLevels[1]-B,R=B+H*3,ink='#35464e',ivory='#e6e6df';
const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
const v=([x,z],y)=>[x,y,z];
function panel(a,b,y,Y,c,m='two',repeat=0){
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),w=repeat?len/repeat:1,h=repeat?(Y-y)/repeat:1;
 quad([v(a,y),v(b,y),v(b,Y),v(a,Y)],c,m,[0,0,w,0,w,h,0,h]);
}
function mat(P,y,c,m='plaza',tile=5.7,down=false){
 let Q=P.map(p=>v(p,y));
 const [a,b,d]=P;
 if(((b[1]-a[1])*(d[0]-a[0])-(b[0]-a[0])*(d[1]-a[1])>0)===down)Q.reverse();
 quad(Q,c,m,Q.flatMap(([x,_,z])=>[x/tile,-z/tile]),[0,down?-1:1,0])
}
function arcFrame(){
 // Two separately fitted roof contours avoid self-intersections at the
 // tight return on the east. Local +Z is west towards the lake road.
 const curve=p=>new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
 const left=curve(outer),right=curve(inner);
 const get=(q,i)=>{const p=q.getPoint(i/(outer.length-1));return [p.x,p.z]};
 const rows=[[outer[0],inner[0]]];
 for(let i=3;i<=(outer.length-1)*3;i++)rows.push([get(left,i/3),get(right,i/3)]);
 return rows
}
function shell(k){
 const walls=[],rows=arcFrame();
 // A single segment-distance test for curved glass and brick. No invisible
 // stair-stepping AABB barrier along a curved wall.
 const boundary=(a,b)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],s=1/(dx*dx+dz*dz);
  walls.push({x:a[0],z:a[1],dx,dz,s,l:Math.min(a[0],b[0]),r:Math.max(a[0],b[0]),t:Math.min(a[1],b[1]),b:Math.max(a[1],b[1])})
 };
 k.tests.push((x,z,r,h)=>{
  if(h>R+.5)return false;
  const e=r+.083;
  for(const f of walls){
   if(x<f.l-e||x>f.r+e||z<f.t-e||z>f.b+e)continue;
   const a=x-f.x,b=z-f.z,u=clamp((a*f.dx+b*f.dz)*f.s,0,1);
   if((a-u*f.dx)**2+(b-u*f.dz)**2<e*e)return true
  }
  return false
 });
 const fascia=(a,b,i,inside)=>{
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(length/2.03);
  boundary(a,b);
  const closed=!inside&&((i>=12&&i<15)||(i>=27&&i<30)||i===36);
  if(closed)panel(a,b,-.05,R,ivory);
  for(let j=0;j<3;j++){
   let y=B+H*j;
   if(!closed){
    panel(a,b,y-.36,y+.98,ivory);panel(a,b,y+.98,y+H-.74,'#d9e6ed','eastPane');
    panel(a,b,y+H-.74,y+H-.35,ivory);
    for(let u=0;u<n;u++){
     const [x,z]=lerp(a,b,u/n);
     box(x,y+2.517,z,.121,3.18,.121,ink,'fine');
     if(u===0&&inside)box(x,y+H/2,z,.43,H,.43,ivory)
    }
    for(let h of [.99,3.73,4.06])beam(v(a,y+h),v(b,y+h),.059,.059,ink,'fine',4);
   }
   const e=inside?.215:.147;
   beam(v(a,y-.04),v(b,y-.04),e,e,ivory,'solid',5)
  }
  panel(a,b,R-.52,R+.14,'#344550');
  beam(v(a,R+.13),v(b,R+.13),.125,.125,'#283747','solid',6)
 };
 for(let i=1;i<rows.length;i++){
  const [a,b]=rows[i-1],[d,c]=rows[i],P=[a,b,c,d];
  fascia(a,d,i,false);fascia(c,b,i,true);
  if(i>1){
   const xx=P.map(p=>p[0]),zz=P.map(p=>p[1]),l=Math.min(...xx),t=Math.min(...zz),w=Math.max(...xx)-l,L=Math.max(...zz)-t;
   for(let j=0;j<3;j++){
    const y=B+j*H;
    mat(P,y,j?'#eee7da':'#ede9e1');
    mat(P,y-.234,'#e2dfd6','solid',1,true);
    k.ramp(l+w/2,t+L/2,w+.1,L+.1,(x,z)=>inPoly(x,z,P)?y:0,j>0);
    const m=lerp(a,b,.5),n=lerp(d,c,.5);
    beam(v(m,y+H-.33),v(n,y+H-.33),.077,.077,'#fff8de','litDecor',4)
   }
  }
  // A flat parapet on the entrance bay hides the end of the pitched roof;
  // the district aerial shows the roof beginning well behind the grey wall.
  const A=i===1?lerp(a,d,.343):a,C=i===1?lerp(b,c,.343):b;
  const ridge1=lerp(A,C,.54),ridge2=lerp(d,c,.54);
  mat(P,R-.236,'#e1ded7','solid',1,true);
  if(i===1){
   mat([a,b,C,A],R+.028,'#b7b6ac','plaza',4.5);
   quad([v(A,R-.03),v(C,R-.03),v(ridge1,R+2.23)],'#b5b8b8','two');
   for(let x of [-11.7,-9.8,-7.9,-6,-4.1,-2.2,-.3,1.6,3.5,5.4,7.3,9.2])box(x,R+.28,-4.66,.143,.473,7.4,'#63717a','solid')
  }
  for(const [p,q] of [[A,d],[C,c]]){
   const verts=[v(p,R+.06),v(q,R+.06),v(ridge2,R+2.21),v(ridge1,R+2.21)];
   const L=length(p,q),d0=length(ridge1,p);
   if(q===c)verts.reverse();
   quad(verts,'#f3f6ff','eastMetal',[0,0,L/3.7,0,L/3.7,d0/4,0,d0/4],[0,1,0]);
   if((i>=5&&i<=13)||(i>=18&&i<=24)||(i>=28&&i<=30)){
    lantern(lerp(p,ridge1,.49),lerp(q,ridge2,.49),ridge2,ridge1,R+1.26,R+2.36,L,d0*.51)
   }
  }
  beam(v(ridge1,R+2.24),v(ridge2,R+2.24),.139,.139,'#32475c')
 }
 const [lastA,lastB]=rows[rows.length-1],mid=lerp(lastA,lastB,.54);
 quad([v(lastA,R-.49),v(lastB,R-.49),v(mid,R+2.21)],ivory,'two');
 panel(lastA,lastB,-.03,R,ivory);boundary(lastA,lastB);
 // The approach across the plaza and the glass line have a double-height
 // vestibule. Slabs stop before the glass rather than slicing through it.
 const left=outer[0][0];
 k.deck((left+14)*.5,-13,14-left,26,B,'#e9e5db','plaza',.38);
 for(let j=1;j<3;j++){
  const y=B+H*j,lo=j===1?-5.8:0;
  const slab=(x0,z0,x1,z1)=>k.deck((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,y,'#eee7da','plaza',.236);
  slab(left,-26,14,-19.2);slab(left,-19.2,-11.7,-8);slab(-7.9,-19.2,14,-8);slab(left,-8,14,lo);
  if(j===1)railing(k,left,lo,14,lo,y,true,1.15,ink);
  for(let x of [-11.7,-7.9])railing(k,x,-19.2,x,-8,y,true,1.08,ink);
  if(j===2)railing(k,-11.7,-8,-7.9,-8,y,true,1.08,ink)
 }
 // The two runs are stacked. The walkable route back to the second
 // starting landing passes beside the void; only the top void is capped.
 for(let j=0;j<2;j++){
  const y=B+j*H;
  stair(k,-9.8,-8,-19.2,y,y+H,3.78,'#c7c7bc','#8c7254');
  if(j===0)for(let side of [-1,1])k.wall(-9.8+side*1.92,-14.5,.074,9.42,2.16,-.1)
 }
 for(let j=0;j<3;j++){
  let y=B+H*j;
  for(let z of [-21.34,-11.2])for(let x of [-3.4,3.4,10.5]){
   box(x,y+H-.288,z,2.13,.074,.38,'#6c7d7e','fine');
   box(x,y+H-.333,z,2.05,.036,.314,'#fff7de','litDecor')
  }
 }
}
function portal(k){
 const datum=x=>2.17*(x/14)**2;
 // A real return wall, not a shrunken player radius, closes the widened aisle.
 const shoulder=outer[0][0];
 panel([shoulder,0],[-14,0],0,R,ivory);k.wall((shoulder-14)/2,0,-14-shoulder,.147,R);
 k.deck(0,2.6,28,5.24,B,'#dfddd6','plaza',B+.035);
 // Two shallow risers and a continuous walking surface; an accessible ramp
 // comes up beside them, as seen in the right-hand front view.
 for(let j=0;j<2;j++){
  const y=B-.174*j;
  box(0,y-.16,5.578+.739*j,18,.32,.75,'#ddddd6','eastFlamed',4.4);
  box(0,y-.018,5.951+.739*j,18,.035,.022,'#767d7b','fine');
  for(let x of [-4.56,4.56])box(x,y-.067,5.958+.739*j,.21,.065,.014,'#dfc556','fine')
 }
 k.ramp(0,5.92,18.1,1.48,(x,z)=>B*clamp((6.71-z)/1.52,0,1));
 for(let side of [-1,1]){
  const a=side*9,b=side*14;
  quad([[a,B,5.18],[b,B,5.18],[b,.032,10.53],[a,.032,10.53]],'#d9d6ce','two',undefined,[0,1,0]);
  k.ramp((a+b)/2,7.86,5,5.4,(x,z)=>.032+.328*clamp((10.53-z)/5.35,0,1));
  for(let x of [a,b]){
   for(let h of [.33,.69,1.03])beam([x,h+B,5.21],[x,h+.032,10.54],.028,.028,'#b0babe','fine',6);
   for(let i=0;i<=4;i++)post(x,5.22+1.33*i,B-.082*i,1.035,.036,'#aeb7b6','fine',6);
   k.wall(x,7.885,.075,5.37,1.4,-.03)
  }
  for(let j=0;j<4;j++){
   let a=side*(7+1.75*j),b=a+side*1.75;
   const p=[a,datum(a)],q=[b,datum(b)];
   panel(p,q,.14,10.34,'#a8aab1','eastAshlar',3.97);panel(p,q,10.34,10.84,'#b9c5cd','screenGlass');
   beam(v(p,10.31),v(p,10.93),.038,.038,ink,'fine',5);
   beam(v(p,.29),v(q,.29),.107,.107,'#58565a','solid',5);
   for(let y of [10.34,10.88])beam(v(p,y),v(q,y),.094,.094,'#39474d','fine',6);
   k.wall((a+b)/2,(p[1]+q[1])/2,1.77,Math.abs(p[1]-q[1])+.135,10.84,.01);
   mat([[a,0],[b,0],q,p],10.91,'#737b83','two',4.1)
  }
  panel([14*side,0],[14*side,datum(14)],0,10.93,'#a4a8ad','eastAshlar',3.22);
  k.wall(14*side,1.07,.17,2.18,10.93);
  panel([7*side,0],[7*side,datum(7)],.22,8.9,'#9ca3a9','eastAshlar',3.22);
  face(side*4.528,4.61,.023,4.91,8.5,'#c3d8e0','eastPane');
  k.wall(side*4.528,.025,4.95,.114,9.09,.04)
 }
 panel([-14,0],[14,0],10.35,R,'#fcfaf6','eastFlute',5.76);
 panel([-7,.02],[7,.02],8.89,10.4,'#9ea1a5','eastAshlar',3.97);
 box(-.431,R-.053,0,28.96,.27,.32,'#374352');
 box(-.431,R+.091,0,29.043,.068,.42,'#82929a','fine');
 for(let x of [-10.39,9.72]){
  box(x,12.673,.066,2.281,2.173,.14,'#968f86','solid');
  face(x,12.67,.143,2.073,1.97,'#a3b7c1','screenGlass');
  box(x,12.669,.197,.075,1.98,.087,ink);
  box(x,12.54,.2,2.077,.059,.112,ink);box(x,11.664,.224,2.27,.088,.299,'#cfcbc4');
 }
 // Each side bay has its own pair of tied curtains set behind the glass.
 for(let side of [-1,1])for(let j=0;j<2;j++){
  const m=side*(3.217+2.39*j);
  for(let d of [-1,1]){
   const edge=m+d*1.172,tie=m+d*.8;
   quad([[edge,8.75,-.245],[m+d*.016,8.75,-.243],[tie-.16*d,2.65,-.294],[tie+.163*d,2.65,-.279]],'#dae2e6','eastVoile');
   quad([[tie+.16*d,2.62,-.271],[tie-.16*d,2.62,-.291],[m+d*.422,.436,-.248],[edge,.436,-.24]],'#d6dce1','eastVoile');
   box(tie,2.638,-.242,.34,.084,.152,'#9f9584','fine')
  }
 }
 // As photographed: recessed vertical strip lights and the rolled cap
 // continue over the inner curved portal, beyond the glass canopy.
 for(let side of [-1,1]){
  box(7.13*side,4.66,.34,.231,8.7,.531,ink);
  box(7.12*side,4.66,.614,.05,8.37,.038,'#f4edd7','litDecor')
 }
 for(let j=0;j<14;j++){
  let x=j-7,X=x+1,a=[x,datum(x)],b=[X,datum(X)];
  panel(a,b,8.862,10.35,'#a8aab1','eastAshlar',3.97);
  if(j%2===0)beam(v(a,10.29),v(a,10.92),.036,.036,ink,'fine',5);
  panel(a,b,10.35,10.81,'#859aa3','screenGlass');
  for(let h of [10.35,10.86])beam(v(a,h),v(b,h),.078,.078,'#465660','fine',6)
 }
 for(let x=-7;x<=7;x++){
  if(Math.abs(x)<2)continue;
  box(x,4.64,.066,.086,8.58,.166,ink)
 }
 for(let y of [3.26,6.1,8.85])box(0,y,.095,14.1,.12,.164,ink);
 face(0,6.12,.04,4,5.62,'#cedce4','eastPane');
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   const x=side*(3+1.32*j);
   box(x,2.08,.141,.039,3.36,.062,'#8f9b9a','fine')
  }
  box(4.55*side,1.48,.16,4.89,.045,.046,'#f5f4e0','fine');
  box(2.23*side,1.61,.206,.052,.81,.095,'#929b9c','fine')
 }
 for(let i=0;i<16;i++){
  const x=i-8,X=x+1,z=6.12-.051*x*x,Z=6.12-.051*X*X;
  mat([[x,-.13],[X,-.13],[X,Z],[x,z]],6.25,'#bddeeb','eastPane',6.6);
  beam([x,6.25,z],[X,6.25,Z],.14,.14,ink,'solid',6);
  box(x,6.25,z/2,.095,.174,z,ink);
  if(i===15)box(X,6.25,Z/2,.095,.174,Z,ink);
  for(let t of [.28,.58,.83])beam([x,6.26,z*t],[X,6.26,Z*t],.038,.038,'#586a70','fine',5);
  if(i%2===0)beam([x,6.29,z*.82],[x,8.03,.05],.037,.037,'#8b9c9d','fine',5)
 }
 for(let j=0;j<5;j++){
  const x=10.18,y=9.05-j*1.665,a=-Math.atan(2*2.17*x/196);
  sign('大豐圖書館'[j],x,y,datum(x)+.116,1.78,1.89,a,{fg:'#f8f7ed',font:'STXingkai, KaiTi, STKaiti, serif',weight:700,shadow:true})
 }
 // No unverified duplicate nameplate on the left pier.
 k.name('大丰图书馆 · 入口广场',0,15,37,31,0);
 k.mark('图书馆 · 灰砖门厅',2.32,17.64,.132,.195,0)
}
function shelf(k,x,z,y,index,low=false){
 const h=low?1.17:2.05,w=4.5;
 k.wall(x,z,w,.75,y+h,y);
 box(x,y+h*.5,z,w,h,.646,'#795b45');
 for(let s of [-1,1]){
  let a=s===1?0:PI;
  for(let j=0;j<(low?1:2);j++){
   labelFace('eastStacks',(index+j+(s===1?0:3))%6,x,y+.12+(j+.5)*(h-.2)/(low?1:2),z+s*.332,w-.065,(h-.2)/(low?1:2),a)
  }
  box(x+s*(w/2-.083),y+h/2,z,.135,h+.028,.737,'#b69169','fine');
  for(let t of [-1,1])box(x+s*.742,y+h/2,z+t*.354,.063,h,.043,'#c9ab87','fine')
 }
 box(x,y+h-.02,z,w+.08,.087,.794,'#d0b18e','fine');
 box(x,y+.08,z,w-.137,.158,.716,'#50493e','fine');
 ao(x,z,w+2.64,2.61,y+.009)
}
function bankerLamp(x,z,y){
 // Classic warm brass & emerald-green glass library banker lamp
 oval(x,y+.014,z,.125,.095,'#b8924d','fine',12);
 post(x,z,y+.015,.34,.019,'#c8a258','fine',7);
 box(x,y+.365,z,.34,.085,.16,'#1f6b49','fine');
 box(x,y+.316,z,.31,.02,.132,'#fff3c7','litDecor');
}
function pottedTree(k,x,z,y,h=2.45,r=.76,kind='ficus'){
 // Architectural indoor ceramic planter with layered sunlit greenery
 beam([x,y,z],[x,y+.54,z],.26,.34,'#ebe7de','fine',12);
 ring(x,y+.545,z,.35,.35,.28,.28,'#d7d1c5','fine',0,TAU,14);
 oval(x,y+.51,z,.29,.29,'#4e3e30','base',12);
 if(kind==='bamboo'){
  for(const [dx,dz,bh] of [[-.09,-.06,h],[.08,-.07,h*.92],[0,.09,h*1.06],[-.06,.05,h*.82]]){
   post(x+dx,z+dz,y+.48,bh,.024,'#6d8f56','fine',6);
   for(let j=1;j<=3;j++){
    const ly=y+.7+bh*(j*.26);
    box(x+dx+(j%2?.12:-.12),ly,z+dz,.34,.045,.22,j%2?'#5b8c52':'#74a362','fine');
   }
  }
 }else{
  beam([x,y+.48,z],[x+.04,y+h*.62,z-.03],.058,.036,'#6e523a','fine',7);
  for(const [dx,dy,dz,sx,sy,sz,c] of [
   [0,h*.72,0,r*1.25,r*.78,r*1.18,'#4f7e4d'],
   [.24*r,h*.84,.18*r,r*.92,r*.64,r*.9,'#63945b'],
   [-.22*r,h*.64,-.18*r,r*.88,r*.56,r*.88,'#467247'],
   [.05*r,h*.94,-.08*r,r*.72,r*.52,r*.72,'#7aa96b']
  ])box(x+dx,y+dy,z+dz,sx,sy,sz,c,'fine');
 }
 ao(x,z,1.25,1.25,y+.008);
 k.circle(x,z,.35,y+h,y);
}
function table(k,x,z,y,i,electronic=false){
 k.wall(x,z,3.25,2.53,y+1.14,y-.015);
 box(x,y+.753,z,3.24,.094,1.33,'#d2ab7d','eastOak',2.4);
 box(x,y+.71,z,3.04,.045,1.16,'#8d7152','fine');
 for(let s of [-1,1]){
  box(x+s*1.42,y+.375,z,.104,.748,1.13,'#8d7152','fine');
  for(let t of [-1,1]){
   const X=x+s*.788,Z=z+t*.939;
   box(X,y+.439,Z,.523,.085,.51,electronic?'#5a6e77':'#6c8680','fine');
   box(X,y+.726,Z+t*.223,.553,.391,.072,electronic?'#4e626c':'#5e7a74','fine');
   for(let d of [-1,1])box(X+d*.189,y+.215,Z,.046,.431,.38,'#4a5559','fine');
   if(electronic){
    // Sleek modern digital archive terminal with pale-ivory UI glow
    box(X,y+1.145,z+t*.185,.72,.44,.042,'#d8dde0','fine');
    face(X,y+1.148,z+t*.211,.668,.386,'#dff1f7','litDecor',t>0?0:PI);
    box(X,y+.88,z+t*.175,.064,.19,.09,'#b8c1c6','fine');
    box(X,y+.802,z+t*.175,.24,.018,.16,'#c5cdd1','fine');
    box(X,y+.812,z+t*.48,.46,.018,.16,'#eef1f2','fine');
   }else if((i+s+2*t+9)%3!==0){
    const a=(i+s+t)*.083,xx=u=>X+Math.cos(a)*u,zz=u=>z+t*.39+Math.sin(a)*u;
    box(X,y+.82,z+t*.39,.456,.029,.302,'#8d6143','fine');
    const Q=[[-.218,.142],[.218,.142],[.218,-.142],[-.218,-.142]].map(([u,v])=>[xx(u)-v*Math.sin(a),y+.838,zz(u)+v*Math.cos(a)]);
    const id=(i+(s>0?1:0)+4)%4,l=(id%2)*.5+.006,b=.5-.5*~~(id/2)+.006;
    quad(Q,'#fff','eastPages',[l,b,l+.488,b,l+.488,b+.488,l,b+.488]);
   }else{
    // Neat stacked notebook & brass pen on desk
    box(X+.05,y+.815,z+t*.4,.31,.026,.23,'#2f526d','fine');
    box(X+.03,y+.838,z+t*.39,.28,.018,.21,'#f4eedf','fine');
   }
  }
 }
 if(!electronic){
  // Dual classic emerald-green shaded brass banker lamps along the table spine
  for(const s of [-.78,.78])bankerLamp(x+s,z,y+.8);
 }else{
  // Warm slim brass task-light bar along the center of digital archive desks
  post(x,z,y+.8,.48,.022,'#b89452','fine',6);
  box(x,y+1.29,z,1.94,.045,.095,'#3d4a52','fine');
  box(x,y+1.26,z,1.88,.018,.072,'#fff4d2','litDecor');
 }
 ao(x,z,5.47,4.01,y+.008)
}
function bookMountain(k,y){
 // 1F Sunlit Atrium: 大丰书山阶梯阅读台 — sculptural warm-oak stepped terrace
 // Sits in x in [-5.8, +0.2], z in [-19.4, -11.8], leaving wide aisles on all sides.
 const xEast=.2,zMid=-15.6,len=7.4,steps=4,stepW=1.45,stepH=.34;
 const cushions=['#6e8d7d','#c67b5c','#ddd3be','#4d6c80'];
 for(let s=0;s<steps;s++){
  const w=stepW*(steps-s),cx=xEast-steps*stepW+w*.5,h=(s+1)*stepH;
  box(cx,y+h-stepH*.5,zMid,w,stepH,len,'#d7b082','eastOak',2.6);
  // Warm recessed LED strip under every cantilevered step nosing
  box(xEast-s*stepW+.015,y+h-.045,zMid,.04,.026,len-.18,'#fff2cb','litDecor');
  // Embedded colorful book niches along the north & south timber risers
  for(const side of [-1,1]){
   const nz=zMid+side*(len*.5+.025),ang=side>0?0:PI;
   if(w>2.1)labelFace('eastStacks',(s+1+(side>0?0:2))%6,cx,y+h-stepH*.5,nz,w-.26,stepH-.08,ang);
  }
  // Cozy upholstered reading cushions & open books on each terrace step
  const sx=xEast-s*stepW-stepW*.52;
  for(const dz of [-2.4,-.8,.95,2.45]){
   const c=cushions[(s+Math.abs(Math.round(dz)))%cushions.length];
   box(sx,y+h+.055,zMid+dz,.62,.09,.82,c,'fine');
   if((s+Math.round(dz))%2===0){
    box(sx-.26,y+h+.18,zMid+dz,.14,.24,.76,c,'fine');
   }else{
    // Casual open book resting beside the cushion
    box(sx+.16,y+h+.025,zMid+dz+.56,.36,.024,.24,'#a84b3e','fine');
    box(sx+.16,y+h+.04,zMid+dz+.56,.33,.01,.21,'#fbf5e4','fine');
   }
  }
 }
 // Walkable gentle ramp so visitors can climb onto the stepped reading terrace
 k.ramp(xEast-steps*stepW*.5,zMid,steps*stepW,len-.4,(u)=>y+clamp((xEast-u)/(steps*stepW),0,1)*steps*stepH,false);
 // Slim warm-oak & bronze safety balustrade along the west top back edge
 const xWest=xEast-steps*stepW;
 railing(k,xWest,zMid-len*.48,xWest,zMid+len*.48,y+steps*stepH,true,.96,'#8d6642');
 ao(xEast-steps*stepW*.5,zMid,steps*stepW+1.8,len+1.8,y+.008);
 pottedTree(k,-5.1,-10.9,y,2.65,.82,'ficus');
 pottedTree(k,-5.1,-20.3,y,2.55,.78,'ficus');
}
function exhibitVitrines(k,y){
 // 1F Cultural Heritage Gallery: 3 illuminated museum glass display vitrines
 // + 3 crisp cultural exhibition panels behind them.
 const items=[
  [-.4,-26.2,0,'《大丰县志》'],
  [6.2,-26.2,1,'《水浒特藏》'],
  [2.9,-30.2,2,'《湿地生态志》']
 ];
 for(const [x,z,idx,cap] of items){
  // Warm oak & brushed-bronze museum pedestal
  k.wall(x,z,2.04,1.02,y+1.95,y);
  box(x,y+.08,z,1.82,.16,.84,'#383e42','fine');
  box(x,y+.54,z,1.98,.78,.96,'#cfb088','eastOak',2.1);
  box(x,y+.945,z,2.04,.05,1.02,'#f4f1e9','fine');
  // Angled archival cradle inside display case showing crisp scroll / rare book art
  box(x,y+1.06,z,.96,.18,.58,'#ebe5d8','fine');
  quad([
   [x-.58,y+1.04,z+.24],[x+.58,y+1.04,z+.24],
   [x+.58,y+1.26,z-.22],[x-.58,y+1.26,z-.22]
  ],'#fff','eastScrollArt',[idx/3+.006,0,(idx+1)/3-.006,0,(idx+1)/3-.006,1,idx/3+.006,1]);
  // Museum glass hood + hairline bronze corner posts + warm overhead LED spotlight
  for(const sx of [-.96,.96])for(const sz of [-.46,.46])
   post(x+sx,z+sz,y+.96,.86,.018,'#8c7046','fine',6);
  quad([[x-.96,y+.97,z+.46],[x+.96,y+.97,z+.46],[x+.96,y+1.82,z+.46],[x-.96,y+1.82,z+.46]],'#eef6f8','clearPane');
  quad([[x+.96,y+.97,z-.46],[x-.96,y+.97,z-.46],[x-.96,y+1.82,z-.46],[x+.96,y+1.82,z-.46]],'#eef6f8','clearPane');
  quad([[x-.96,y+.97,z-.46],[x-.96,y+.97,z+.46],[x-.96,y+1.82,z+.46],[x-.96,y+1.82,z-.46]],'#eef6f8','clearPane');
  quad([[x+.96,y+.97,z+.46],[x+.96,y+.97,z-.46],[x+.96,y+1.82,z-.46],[x+.96,y+1.82,z+.46]],'#eef6f8','clearPane');
  box(x,y+1.84,z,2.0,.056,.98,'#3a464e','fine');
  box(x,y+1.805,z,1.76,.022,.72,'#fff4d1','litDecor');
  sign(cap,x,y+.82,z+.49,.95,.2,0,{bg:'#2b3842',fg:'#f6eedc',weight:600});
  ao(x,z,3.1,2.2,y+.008);

  // Tall freestanding museum exhibition board right behind each vitrine
  const bz=z-1.24;
  k.wall(x,bz,2.26,.22,y+2.58,y);
  for(const sx of [-1.06,1.06])post(x+sx,bz,y,2.52,.036,'#3a464e','fine',6);
  box(x,y+1.66,bz,2.22,1.56,.08,'#2f3b44','fine');
  labelFace('eastExhibitBoards',idx,x,y+1.66,bz+.048,2.12,1.42,0);
  labelFace('eastExhibitBoards',idx,x,y+1.66,bz-.048,2.12,1.42,PI);
  box(x,y+2.50,bz+.16,1.42,.038,.26,'#3a464e','fine');
  box(x,y+2.475,bz+.22,1.28,.018,.08,'#fff4d0','litDecor');
 }
}
function selfServiceKiosks(k,y){
 // 2 modern pure-white & coastal-teal library self-service kiosks near entrance lobby
 for(const kx of [-4.6,-6.2]){
  const kz=-2.8;
  k.wall(kx,kz,.92,.72,y+1.72,y);
  // Base plinth & white monolithic body
  box(kx,y+.07,kz,.86,.14,.64,'#38484f','fine');
  box(kx,y+.78,kz,.82,1.28,.54,'#f6f7f8','fine');
  // Coastal-teal accent side fins
  for(const s of [-.42,.42])box(kx+s,y+.82,kz+.02,.045,1.36,.58,'#247876','fine');
  // Recessed book-scanning pad with glowing teal sensor surface
  box(kx,y+.92,kz+.36,.74,.05,.32,'#eef1f2','fine');
  box(kx,y+.952,kz+.36,.52,.012,.22,'#8fe5df','litDecor');
  // Tilted upper touch-screen display bezel + crisp eastKioskUI screen
  box(kx,y+1.44,kz+.08,.76,.74,.12,'#26343c','fine');
  face(kx,y+1.44,kz+.148,.66,.64,'#fff','eastKioskUI',0);
  // Subtle illuminated top header cap
  box(kx,y+1.84,kz+.08,.86,.05,.18,'#247876','fine');
  ao(kx,kz,1.65,1.45,y+.008);
 }
}
function coastalBookCafe(k,y){
 // 1F Sunlit Courtyard Window: 「海风书咖 · Coastal Book Cafe」
 const bx=11.45,bz=-12.6;
 // Warm timber espresso bar counter facing -x toward central atrium
 k.wall(bx,bz,1.15,4.8,y+1.15,y);
 box(bx,y+.07,bz,1.04,0.14,4.68,'#3a3530','fine');
 box(bx,y+.58,bz,1.02,.88,4.66,'#cfa272','eastOak',2.0);
 box(bx,y+1.045,bz,1.14,.07,4.78,'#f3efe7','fine');
 // Espresso machine & pour-over coffee station on counter
 box(bx+.08,y+1.29,bz-.78,.48,.42,.74,'#c9cfd2','fine');
 box(bx-.14,y+1.34,bz-.78,.1,.26,.54,'#3b4248','fine');
 for(const dz of [-.98,-.62])post(bx-.22,bz+dz,y+1.08,.09,.045,'#f7f5f0','fine',8);
 // Copper pour-over dripper & glass carafe
 post(bx-.12,bz+.15,y+1.08,.22,.065,'#d4e6ea','clearPane',8);
 box(bx+.08,y+1.18,bz+.18,.2,.22,.2,'#b87344','fine');
 // Glowing glass pastry display case on south end of counter
 const pz=bz+1.48;
 box(bx-.04,y+1.36,pz,.68,.56,1.12,'#eef6f7','clearPane');
 box(bx-.04,y+1.645,pz,.72,.04,1.16,'#4a4138','fine');
 box(bx-.04,y+1.615,pz,.62,.02,1.02,'#fff3cc','litDecor');
 box(bx-.04,y+1.33,pz,.58,.024,.98,'#e3dfd6','fine');
 for(const dz of [-.32,0,.32]){
  box(bx-.06,y+1.16,pz+dz,.24,.09,.22,'#d89a56','fine');
  box(bx-.06,y+1.39,pz+dz,.22,.08,.22,dz===0?'#7c9b64':'#e3b572','fine');
 }
 // Back timber accent wall with crisp 「海风书咖」 menu board
 const wx=12.96;
 k.wall(wx,bz,.26,3.4,y+3.2,y);
 box(wx,y+1.62,bz,.16,3.24,3.36,'#5b4636','eastOak',2.4);
 labelFace('eastExhibitBoards',3,wx-.092,y+2.22,bz,2.45,1.52,-PI/2);
 box(wx-.22,y+1.16,bz,.34,.05,2.6,'#cfa272','eastOak',1.8);
 for(let j=-2;j<=2;j++)post(wx-.22,bz+j*.46,y+1.19,.18,.065,j%2?'#f4efe4':'#2f5b58','fine',8);
 // 3 hanging warm brass pendant lamps over the espresso bar
 for(const lz of [bz-1.5,bz,bz+1.5]){
  post(bx-.15,lz,y+2.68,H-3.0,.012,'#3c3a37','fine',5);
  beam([bx-.15,y+2.48,lz],[bx-.15,y+2.72,lz],.22,.07,'#c49952','fine',10);
  oval(bx-.15,y+2.47,lz,.16,.16,'#fff3cb','litDecor',10);
 }
 // 3 cozy round cafe tables with chairs, coffee cups & open books
 for(const [tx,tz,ti] of [[8.4,-16.8,0],[11.3,-18.6,1],[8.4,-21.2,2]]){
  k.circle(tx,tz,.58,y+1.0,y);
  oval(tx,y+.74,tz,.52,.52,'#d4ac7d','eastOak',16);
  post(tx,tz,y,.73,.042,'#3b4248','fine',8);
  oval(tx,y+.025,tz,.28,.28,'#3b4248','fine',12);
  // Ceramic coffee cups & open book
  post(tx-.16,tz+.14,y+.755,.085,.044,'#faf7f2','fine',8);
  post(tx+.18,tz-.12,y+.755,.085,.044,'#47746d','fine',8);
  box(tx+.04,y+.762,tz+.08,.28,.02,.21,'#fbf5e4','fine');
  // Pair of cafe chairs
  for(const s of [-1,1]){
   const cx=tx+s*.82;
   box(cx,y+.45,tz,.44,.055,.44,'#8f6a48','fine');
   box(cx+s*.2,y+.72,tz,.055,.48,.44,'#7a5a3d','fine');
   for(const d of [-.16,.16])post(cx+d,tz,y,.45,.02,'#3b4248','fine',5);
  }
  ao(tx,tz,2.3,1.8,y+.008);
 }
 // Lush indoor potted bamboo & ficus trees framing the sunlit cafe
 pottedTree(k,12.5,-9.4,y,2.85,.78,'bamboo');
 pottedTree(k,12.5,-15.8,y,2.65,.76,'ficus');
 pottedTree(k,12.4,-22.2,y,2.85,.78,'bamboo');
}
function upgrade2F(k,y){
 // 2F Panorama Reading Gallery: warm acoustic timber ceiling louvers,
 // extra colorful bookshelf gallery bays, and mezzanine greenery.
 for(let z=-7.4;z>=-24.8;z-=1.45){
  box(3.4,y+H-.32,z,19.4,.14,.09,'#cfa374','eastOak',3.5);
 }
 for(let z=-28.5;z>=-54.5;z-=2.1){
  box(-1.6,y+H-.32,z,21.5,.14,.09,'#cfa374','eastOak',3.5);
 }
 // Curated colorful double-sided reading-gallery shelves along open 2F north-central bay
 shelf(k,1.2,-24.6,y,4,false);
 shelf(k,8.8,-24.6,y,2,false);
 // Mezzanine potted ficus flanking the atrium overlook (well clear of stairs!)
 pottedTree(k,12.4,-6.8,y,2.55,.76,'ficus');
 pottedTree(k,-6.4,-6.8,y,2.45,.72,'bamboo');
}
function upgrade3F(k,y){
 // 3F Sky-Light Horizon Reading Lounge:
 // 1. Panoramic lake-view study bar facing the front glass wall (z = -1.25)
 const barX=3.2,barZ=-1.25,barW=16.6;
 k.wall(barX,barZ,barW,.72,y+1.05,y);
 box(barX,y+.94,barZ,barW,.08,.64,'#d6af81','eastOak',3.0);
 for(let sx=-4.6;sx<=11.0;sx+=2.6){
  box(sx,y+.47,barZ,.07,.92,.54,'#3c4952','fine');
 }
 // Stools, warm brass reading lamps, open books & silver laptops along the window bar
 for(let i=0;i<8;i++){
  const sx=-3.8+i*2.0;
  oval(sx,y+.64,barZ-.58,.18,.18,'#c6a377','fine',10);
  post(sx,barZ-.58,y,.63,.026,'#3c4952','fine',6);
  if(i%2===0){
   bankerLamp(sx+.42,barZ+.12,y+.98);
   box(sx-.15,y+1.0,barZ-.02,.34,.018,.24,'#dce2e6','fine');
   quad([[sx-.32,y+1.01,barZ+.09],[sx+.02,y+1.01,barZ+.09],[sx+.02,y+1.22,barZ+.17],[sx-.32,y+1.22,barZ+.17]],'#e2f1f8','litDecor');
  }else{
   box(sx-.08,y+1.0,barZ-.02,.32,.024,.22,'#fbf5e4','fine');
  }
 }
 // 2. Modern lounge armchairs + low travertine coffee tables + woven rugs
 for(const [lx,lz,ci] of [[2.2,-5.4,0],[8.4,-5.4,1],[25.5,-73.8,2]]){
  // Woven oatmeal area rug
  plane(lx,y+.012,lz,4.4,3.1,'#ddd6c7','plaza',2.5);
  // Low circular travertine coffee table
  k.circle(lx,lz,.58,y+.52,y);
  oval(lx,y+.42,lz,.56,.56,'#efeae0','fine',16);
  post(lx,lz,y,.41,.14,'#c9c2b6','fine',10);
  box(lx-.12,y+.445,lz+.08,.34,.028,.24,'#2d5472','fine');
  post(lx+.2,lz-.12,y+.44,.07,.04,'#faf7f2','fine',8);
  // Pair of mid-century oak-and-linen lounge armchairs
  const fabric=ci%2?'#c28c63':'#698879';
  for(const s of [-1,1]){
   const ax=lx+s*1.28;
   k.wall(ax,lz,.86,.86,y+.88,y);
   box(ax,y+.36,lz,.74,.14,.72,fabric,'fine');
   box(ax+s*.31,y+.66,lz,.16,.54,.72,fabric,'fine');
   for(const d of [-.34,.34])box(ax,y+.48,lz+d,.74,.08,.07,'#c49a6c','fine');
   for(const dx of [-.28,.28])for(const dz of [-.28,.28])post(ax+dx,lz+dz,y,.35,.024,'#8c6642','fine',6);
  }
  ao(lx,lz,4.6,3.2,y+.006);
 }
 // 3. Warm opal globe chandeliers suspended across the 3F lounge & skylight gallery
 for(const [gx,gz] of [[2.2,-5.4],[8.4,-5.4],[2.2,-14.5],[25.5,-73.8],[14.0,-78.5],[36.5,-78.5]]){
  post(gx,gz,y+H-1.22,1.02,.016,'#b8924d','fine',6);
  box(gx,y+H-1.22,gz,1.35,.028,.028,'#c6a057','fine');
  for(const ox of [-.64,0,.64]){
   beam([gx+ox,y+H-1.42,gz],[gx+ox,y+H-1.18,gz],.13,.13,'#fff7dc','litDecor',10);
  }
 }
 pottedTree(k,12.4,-3.8,y,2.65,.78,'ficus');
 pottedTree(k,-5.6,-4.2,y,2.5,.74,'bamboo');
}
function reading(k,j){
 const y=B+j*H,rng=seeded(9136+j),pc=j===2;
 const rooms=[['报刊阅览','亲子少儿','书画展厅','视障阅览'],['自然科学','社会科学','综合阅览','自习室'],['电子阅览','地方文献','音乐欣赏','多功能报告厅']][j];
 const anchors=[[0,-23,-7,0],[-4,-46,-6,0],[22,-82,-6,PI/2],[53,-47,-6,PI]];
 for(let i=0;i<4;i++){
  const [x,z,_,a]=anchors[i],X=x+Math.sin(a)*5,Z=z+Math.cos(a)*5;
  labelFace('eastTopics',4*j+i,X,y+3.15,Z,3.12,.806,a);
  labelFace('eastTopics',4*j+i,X-.037*Math.sin(a),y+3.15,Z-.037*Math.cos(a),3.12,.806,a+PI);
  for(let s of [-1,1])post(X+1.32*s*Math.cos(a),Z-1.32*s*Math.sin(a),y+3.52,.99,.018,ink,'fine',5);
  k.name('大丰图书馆 · '+rooms[i],x,z,i===2?44:28,i===3?84:i===1?34:28,y)
 }
 k.detail(18,-41,y+1.79,88,6.5,()=>{
  if(j===0){
   // 1F Curated Atrium: Book Mountain, Self-Service Kiosks, Coastal Book Cafe & Heritage Vitrines
   bookMountain(k,y);
   selfServiceKiosks(k,y);
   coastalBookCafe(k,y);
   exhibitVitrines(k,y);
  }else if(j===1){
   upgrade2F(k,y);
  }else if(j===2){
   upgrade3F(k,y);
  }
  for(let i=0;i<3;i++){
   const z=-10.9-i*4.71;
   if(j!==0){
    table(k,8.75,z,y,i,pc);
    if(i!==2)shelf(k,-3.69,z-.2,y,i+j*2,false);
   }
  }
  for(let i=0;i<6;i++){
   const z=-29.47-i*5.1;
   shelf(k,-10.06,z,y,i+j,j===0);
   if(i%2===0)shelf(k,-4.6,z,y,i+2*j,j===0);
   if(!(j===0&&i===0))table(k,5.6,z+.65,y,i+4,pc);
  }
  for(let x of [9,16,23,30,37,44]){
   const z=-84+.021*(x-24)**2;
   table(k,x,z-2,y,~~(rng()*7),false);
   if(j!==0)shelf(k,x,z+7.03,y,~~(rng()*6))
  }
  for(let i=0;i<10;i++){
   let z=-55.5+i*6.34,x=53.6-Math.max(0,z+31)*.154;
   if(j===2&&i>5){
    for(let t=-2;t<=2;t++){
     const X=x+t*1.1;
     box(X,y+.42,z,.71,.181,.698,'#955047','fine');box(X,y+.8,z-.32,.71,.84,.156,'#8d493d','fine');
     box(X,y+.21,z,.292,.421,.34,ink,'fine')
    }
    k.wall(x,z,5.17,.873,y+1.16,y);continue
   }
   table(k,x-6.7,z,y,i,false);shelf(k,x+5.34,z+.31,y,i+j,j===0)
  }
  if(j===2){
   box(47.6,y+.239,10.45,13,.47,3.4,'#a7835e');k.wall(47.6,10.45,13,3.4,y+.47,y);
   face(47.6,y+2.19,11.98,9.7,3,'#d7e2df','litDecor',PI);
   sign('地方文献讲堂',47.6,y+2.42,11.91,5.84,.83,PI,{fg:'#375a64'})
  }
 });
 if(j===0){
  k.solid(7.52,y+.54,-5.27,7.18,1.08,1.1,'#986f55');
  box(7.52,y+1.09,-5.27,7.28,.09,1.22,'#deceb6');
  sign('读者服务',7.52,y+.694,-4.702,2.69,.49,0,{fg:'#eee4cc'});
  for(let x of [5.51,9.15]){
   box(x,y+1.41,-5.31,.634,.431,.092,'#344147','fine');box(x,y+1.18,-5.31,.089,.223,.183,'#344147','fine')
  }
 }
 const x=-4.39;
 for(let i=0;i<3;i++){
  const label=['1F · 书山 / 特藏 / 书咖','2F · 全景阅览 / 静音自习','3F · 天窗观湖 / 电子文献'][2-i];
  sign(label,x,y+2.37-i*.486,-6.52,4.41,.473,0,{bg:j===2-i?'#956f44':'#345456',fg:'#fff6e7'})
 }
 box(x,y+1.8,-6.581,4.54,1.79,.092,ink);k.wall(x,-6.581,4.54,.094,y+2.7,y+.9);
 for(let X of [x-1.99,x+1.99])post(X,-6.58,y,.97,.046,ink,'fine',6);
 k.name('大丰图书馆 · '+(j+1)+'F 阅览大厅',22,-38,95,118,y);
}
// The public aerial reference shows a light curved connecting band across
// the opening of the court. It is a canopy, not an invented accessible floor.
function court(k){
 const point=(t,r)=>[26.4+r*Math.cos(t),-7.8+r*Math.sin(t)];
 for(let i=0;i<25;i++){
  const a=PI*(.027+i*.935/25),b=PI*(.027+(i+1)*.935/25);
  const p=point(a,14.85),q=point(b,14.85),r=point(b,11.41),s=point(a,11.41);
  mat([p,q,r,s],5.24,'#7e8789','two',1);
  // The aerial shows a single open-sided white arc across the court.
  // The taller metal ribs belong only to the neighbouring museum.
  beam(v(p,5.27),v(q,5.27),.063,.063,'#a5aaa8','fine',5);
  beam(v(r,5.27),v(s,5.27),.063,.063,'#a5aaa8','fine',5);
  if(i%3===1){
   const mid=lerp(lerp(p,q,.5),lerp(r,s,.5),.5);
   box(mid[0],4.705,mid[1],.227,.027,.227,'#f5edd9','litDecor')
  }
  mat([p,q,r,s],4.72,'#e3e2da','solid',1,true);
  panel(p,q,4.72,5.25,ivory);panel(r,s,4.72,5.25,ivory);
  if(i%4===2){
   const [x,z]=point(a,13.1);
   post(x,z,0,4.85,.222,ivory,'solid',9);k.circle(x,z,.222,4.85)
  }
 }
 k.name('大丰图书馆 · 阳光内庭',25,-24,21.4,57,0);
 // The original roofs and two independent overhead references resolve the
 // ellipse, the pale perimeter and the radial paths, not a pond or statue.
 const cx=26.4,cz=-41,cw=11.9,cd=17.1;
 oval(cx,.021,cz,6.8,9,'#d9c6ac','plaza',52,4.4);
 oval(cx,.031,cz,4.35,6.6,'#aba991','grass',48,3.11);
 for(let [rw,rd,w,c,y]of [[cw,cd,1.4,'#eee8d9',.024],[cw+1.54,cd+1.54,.16,'#8c887e',.028],[6.7,8.84,.21,'#817971',.031],[4.62,6.83,.27,'#e5ddd0',.039]])
  ring(cx,y,cz,rw+w,rd+w,rw-w,rd-w,c,'plaza',0,2*PI,60,4.45);
 for(let a of [-2.48,-.72,.84,2.61]){
  const p=[cx+6.7*Math.sin(a),cz+8.75*Math.cos(a)],q=[cx+11.83*Math.sin(a),cz+17.23*Math.cos(a)];
  strip(...p,...q,2.77,'#dfdbcf','plaza',.029,4.81)
 }
 poly([[20,-14.91],[23.1,-23.17],[27.2,-24.82],[27.47,-18],[26.43,-8.1],[24.3,3.86],[23.1,11.73],[18.41,15.29],[12.39,17.44],[9.1,14.8],[18.63,10.89],[20.58,6.95],[21.25,-6.94]],.028,'#e1d9cd','plaza',5.16);
 for(let [x,z]of [[17.9,-34.62],[17.89,-45.81],[22.56,-52.74],[28.94,-53.25],[34.39,-44.41]]){
  oval(x,.032,z,1.24,1.29,'#887355','base',15);k.tree(x,z,5.17+.7*Math.sin(x),1.93+.2*Math.sin(z));ao(x,z,5.61,5.45,.046)
 }
}
// Four low granite spheres are visible next to the two-sided name pillar.
function bollard(k,x,z){
 const R=.255,h=.356,n=8;
 beam([x,.025,z],[x,.155,z],.265,.149,'#b5afa6','solid',12);
 for(let i=0;i<n;i++){
  const a=PI*(i/n-.5),b=PI*((i+1)/n-.5);
  beam([x,h+R*Math.sin(a),z],[x,h+R*Math.sin(b),z],R*Math.cos(a),R*Math.cos(b),'#d8d3cc','solid',12)
 }
 k.circle(x,z,.243,h+R);ao(x,z,1.44,1.39,.057)
}
// Use a painted bark segment instead of wrapping a second white tube
// around a curved trunk. Keep weather emitters and the physical trunk in sync.
function whiteTree(k,x,z,h,r,Y=.034){
 const w=k.s.world(x,z);(k.s.weatherTrees??=[]).push([w.x,w.z,r]);
 livingTree(x,z,h,r,Math.abs(Math.sin(743*x+67*z))*PI,'#dbe6c5','setback',Y);
 k.circle(x,z,.175,h)
}
function forecourtPlazaOverhaul(k){
 // 1. Sculptural 「书海泛舟」 open-book white stone & bronze plaza monument
 // Sits on the broad west forecourt (-6.8, 17.8), leaving the central approach wide open.
 const mx=-6.8,mz=17.8,mf=planar(mx,mz,.24);
 oval(mx,.07,mz,2.12,2.12,'#dcd6cb','eastFlamed',28,3.2);
 oval(mx,.22,mz,1.72,1.72,'#ebe7de','eastFlamed',28,3.0);
 ring(mx,.235,mz,1.74,1.74,1.62,1.62,'#fff0c7','litDecor',0,TAU,28);
 // Sculpted travertine & marble boat-like book spine plinth
 mf.B(0,.52,0,2.28,.44,.76,'#efeae0','eastFlamed');
 mf.B(0,.78,0,2.42,.08,.32,'#9c7442','fine');
 // Fanning white marble open-book pages sweeping upward like sails
 const pageAngles=[-.62,-.36,-.12,.12,.36,.62];
 for(let i=0;i<pageAngles.length;i++){
  const a=pageAngles[i],ht=1.85-Math.abs(a)*.55,span=1.08+Math.abs(a)*.22;
  const x0=Math.sin(a)*.12,y0=.78,x1=Math.sin(a)*span,y1=y0+ht;
  const pA=mf.P(x0,y0,-.54),pB=mf.P(x0,y0,.54),pC=mf.P(x1,y1,.42),pD=mf.P(x1,y1,-.42);
  quad([pA,pB,pC,pD],i%2?'#f6f4ef':'#ebe8e0','two');
  beam(pB,pC,.028,.022,'#d4cec3','fine',5);
  beam(pA,pD,.028,.022,'#d4cec3','fine',5);
 }
 // Cast-bronze bookmark mast & sweeping sail rib
 beam(mf.P(0,.78,0),mf.P(0,3.12,0),.055,.028,'#a97e46','fine',8);
 beam(mf.P(0,2.98,0),mf.P(.74,1.95,.22),.032,.018,'#c49a5c','fine',6);
 beam(mf.P(0,2.98,0),mf.P(-.74,1.95,-.22),.032,.018,'#c49a5c','fine',6);
 // Engraved dark-bronze title plaque on the front step
 mf.B(0,.48,.43,1.12,.26,.06,'#3a3530','fine');
 sign('书海泛舟',...mf.P(0,.49,.472),.98,.2,.24,{bg:'#3a3530',fg:'#f2dfc0',font:'KaiTi, STKaiti, serif',weight:700});
 ao(mx,mz,4.8,4.8,.034);
 k.circle(mx,mz,1.76,3.2);

 // 2. Illuminated Library Floor-Guide Directory Stand (right forecourt at 6.6, 14.2)
 const dx=6.6,dz=14.2,df=planar(dx,dz,-.22);
 df.B(0,.12,0,1.76,.22,.56,'#c9c4ba','eastFlamed');
 df.B(0,1.34,0,1.56,2.24,.22,'#263440','fine');
 df.B(0,2.49,0,1.64,.07,.28,'#9d7747','fine');
 df.B(0,2.42,0,1.46,.024,.24,'#fff2cb','litDecor');
 face(...df.P(0,1.34,.118),1.42,2.08,'#fff','eastLibDir',-.22);
 face(...df.P(0,1.34,-.118),1.42,2.08,'#fff','eastLibDir',-.22+PI);
 ao(dx,dz,2.5,1.5,.034);
 k.wall(dx,dz,1.65,.48,2.55);

 // 3. Outdoor Wooden Reading Benches under Forecourt Trees
 for(const [bx,bz,ba] of [[-9.5,24.5,.34],[-9.1,34.5,.24],[7.6,24.5,-.34],[4.5,36.5,-.42]]){
  const bf=planar(bx,bz,ba);
  // Slatted warm-oak seat & backrest
  for(const sz of [-.14,0,.14])bf.B(0,.46,sz,1.92,.055,.11,'#c99c6b','eastOak');
  for(const sy of [.68,.84])bf.B(0,sy,-.21,1.92,.11,.045,'#c49664','eastOak');
  // Cast-iron legs & armrests
  for(const sx of [-.82,.82]){
   bf.B(sx,.23,0,.07,.46,.46,'#343e45','fine');
   bf.B(sx,.66,-.21,.055,.46,.06,'#343e45','fine');
   bf.B(sx,.60,0,.055,.045,.46,'#343e45','fine');
  }
  // Small granite side reading pedestal with subtle bronze book ornament
  bf.B(1.28,.24,0,.44,.46,.44,'#cbc6bc','eastFlamed');
  bf.B(1.28,.49,0,.28,.032,.2,'#9c7442','fine');
  ao(bx,bz,2.8,1.25,.034);
  k.wall(bx,bz,2.2,.68,.95);
 }
}
function square(k){
 poly(libSquare,.023,'#e4e2db','plaza',5.88);
 const lane=(p,W)=>{
  for(let i=1;i<p.length;i++){
   strip(...p[i-1],...p[i],W+.37,'#c6c4bd','plaza',.011,4.92);
   strip(...p[i-1],...p[i],W,'#c1c0be','street',.015+i*.00019,5.99);
   if(i+1<p.length)oval(p[i][0],.019,p[i][1],W/2,W/2,'#c1c0be','street',18,5.99)
  }
 };
 // Service drives are just surface treatments. They never add a lane to
 // the through-road graph or extend the site rectangle across the road.
 lane([[-33.8,66.42],[-23.81,48.2],[-17.9,27.02],[-21.5,12.27],[-31.81,-5.34],[-38.07,-21.11],[-41.89,-32.6],[-42.6,-56.7],[-37.79,-80.32],[-14.26,-103.53],[13.61,-113.01],[49.01,-110.33],[69.56,-94.84],[86.72,-68.83],[89.65,-22.43],[89.11,-.66],[104.99,7.43]],6.21);
 lane([[-9.46,85.46],[.5,75.2],[6.14,64.6],[11.98,53.77],[15.35,40.07],[19.69,30.01],[22.34,23.51],[26.07,14.42],[33.09,7.28]],6.66);
 lane([[.59,75.68],[10.8,75.2],[18.38,77.24],[24.15,88.38],[33.91,109.46],[42.89,124.42],[53.13,132.41],[62.09,134.67],[78.93,124.69],[88.5,112.56],[89.64,87.11],[86.93,60.53],[84.04,23.18],[89.11,-.66]],6.34);
 lane([[19.69,30.01],[23.51,38.14],[24.47,57.03],[28.45,71.21],[33.29,86.27],[40.53,102.73],[50.01,117.96],[62.09,134.67]],6.42);
 // Parking strips through the two islands, traced on both aerial views.
 for(const [X,Z,a,N]of [[15.09,67.01,-1.29,4],[11.12,87.57,-1.12,6],[20.62,104.19,-1.04,6],[30.19,119.92,-.975,6]]){
  const f=planar(X,Z,a);
  plane(X,.027,Z,N*2.57,5.28,'#b4b6ab','walk',4.2,-a);
  for(let i=0;i<=N;i++){
   const [x,,z]=f.P((i-N/2)*2.57,0,0);
   plane(x,.036,z,.096,5.21,'#e8e6d9','base',0,-a)
  }
 }
 // Sparse parked vehicles, a blue P plaque, white trunks and clipped
 // shrubs are visible in the actual bays. No readable plates are reproduced.
 for(const [u,v,a,idx]of [[13.99,63.31,-1.29,0],[15.45,68.23,-1.29,5],[11.69,88.73,-1.12,2],[18.69,100.88,-1.04,7],[21.31,105.24,-1.04,3],[29.47,118.86,-.975,0]]){
  parked(u,v,a,idx,.027,false);
  const f=planar(u,v,a);
  for(let d of [-1.43,-.53,.53,1.43]){
   const [x,,z]=f.P(0,0,d);k.circle(x,z,.891,1.548)
  }
 }
 for(const [u,v,h] of [[9.98,65.83,5.84],[14.78,72.39,5.32],[17.15,82.36,5.41],[21.28,93.76,5.93],[26.12,102.68,5.42],[32.54,115.34,5.77],[38.35,123.61,5.57],[29.92,69.65,4.95],[36.56,92.3,5.47]]){
  whiteTree(k,u,v,h,1.828);oval(u,.029,v,1.187,1.09,'#90845d','grass',13,3.02)
 }
 const hedges=[[[8.81,62],[11.39,70.5]],[[19.45,77.78],[23.37,87.94],[27.62,99.73],[35.43,114.48]],[[31.27,53.6],[31.95,61.91],[33.69,70.53],[34.98,77.88]]];
 for(let line of hedges)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],N=Math.ceil(length(a,b)/1.64);
  strip(...a,...b,1.35,'#89885f','grass',.026,3.12);
  for(let j=0;j<=N;j++){
   const [x,z]=lerp(a,b,j/N),r=.833+.051*Math.sin(z);
   topiary(x,z,r,.71+.093*Math.sin(x),'#bccd88',.34*x);
   // This soft verge has no new invisible wall or navigation barrier.
  }
 }
 const P=planar(12.36,79.37,-.66);
 P.B(0,1.29,0,.075,2.58,.075,'#647479');P.B(0,2.49,0,.83,.967,.087,'#eceddf','solid');
 P.B(0,2.49,.049,.77,.92,.038,'#254e8d');
 sign('P',...P.P(0,2.57,.091),.631,.752,-.66,{fg:'#f5f6f1',font:'Arial',weight:700});
 k.circle(12.36,79.37,.061,2.97);
 // Entries to the circular reading house and the arcade both open onto
 // paving. The light planting in the bookstore forecourt follows the image.
 poly([[-31.29,50.37],[-36.91,44.86],[-54.33,40.34],[-68.29,35.11],[-71.13,20.01],[-44.1,1.42],[-35.4,-2.26],[-30.7,5.19],[-23.66,15.44],[-20.3,25.92],[-21.12,36.36]],.022,'#ded9cc','plaza',5.34);
 for(let [x,z] of [[-29.71,40.69],[-36.04,35.4],[-37.94,24.96],[-36.07,14.58],[-24.86,27.54]]){
  oval(x,.061,z,1.1,1.1,'#998362','base',20);
  ring(x,.102,z,1.25,1.25,1.04,1.04,'#c4beb1','plaza',0,2*PI,20,3.1);
  whiteTree(k,x,z,5.63+.44*Math.sin(z),1.75);
 }
 const bed=(line,t)=>{
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],L=length(a,b),f=frame(a,b);
   for(let s of [-1,1]){
    f.B(0,.154,1.03*s,L+.198,.285,.263,'#b5b4a8','solid');f.B(0,.299,1.03*s,L+.198,.065,.317,'#d4d3cb');
    const [x,,z]=f.P(-L/2,0,1.03*s),[u,,v]=f.P(L/2,0,1.03*s);
    // Tight round-ended collision, always inside the visible curb.
    const n=Math.ceil(L/.46);
    for(let j=0;j<n;j++)k.circle(x+(u-x)*j/n,z+(v-z)*j/n,.145,.325)
   }
   strip(...a,...b,1.98,'#746849','base',.209);
   for(let j=0;j<=4;j++){
    const [x,z]=lerp(a,b,j/5);
    oval(x,.231,z,.928,.93,'#8c905d','grass',9,2.85);
    if(t===0)topiary(x,z,.769,.514+.096*Math.sin(x),j%2?'#c7da91':'#a2bc75',x*.13)
   }
  }
  for(let [i,[x,z]] of line.entries()){
   whiteTree(k,x,z,5.6+.71*((i+t)%3),1.87+.164*((i+2*t)%3),.206);
   ao(x,z,4.2,4.2,.24)
  }
 };
 libTrees.forEach(bed);
 for(const [p,q]of [
  [[-12.85,11.04],[13.9,11.44]],[[-12,16.23],[12.92,17.14]],[[-11.5,21.61],[11.4,22.51]],
  [[-10.24,26.25],[8.27,27.27]],[[-10.1,31.44],[5.52,33.07]],[[ -10.97,37.27],[2.84,39.24]],
  [[-12.46,42.39],[.73,45.99]],[[-13.72,47.73],[-2.47,52.23]],[[-15.65,53.69],[-4.42,58.11]],
  [[-17.35,59.31],[-6.34,63.41]],[[-19.92,64.34],[-8.96,68.54]]
 ])strip(...p,...q,.37,'#c5cecd','slate',.032,4.53);
 // Close both ends of the two low edging courses. Their widths also
 // describe the route around them when coming from the library entrance.
 for(let line of libTrees)for(let i of [0,line.length-1]){
  const a=line[i],b=line[i===0?1:i-1],f=planar(...a,angle(a,b));
  f.B(-.17,.133,0,.29,.266,2.321,'#b9b8b1','solid');
  f.B(-.17,.295,0,.34,.073,2.331,'#dad9d2','fine');
  for(let j=-2;j<=2;j++){
   const [x,,z]=f.P(-.173,0,j*.441);k.circle(x,z,.146,.324)
  }
 }
 const [x,z,a]=libStone,f=planar(x,z,a);
 f.B(0,.061,0,3.65,.108,3.08,'#a7a39b');f.B(0,.117,0,3.38,.049,2.82,'#776152');
 f.B(0,2.47,0,1.36,4.87,1.36,'#ede7dc','eastFlamed');f.B(0,4.947,0,1.39,.097,1.39,'#c9c6c0');
 for(let side=0;side<2;side++){
  const s=planar(x,z,a+side*PI/2);
  for(let j=0;j<5;j++)s.B(0,.143+j*.938,.683,1.359,.009,.009,'#958f84');
  sign('大豐圖書館',...s.P(0,2.75,.696),.815,3.45,a+side*PI/2,{fg:'#665f57',vertical:true,shadow:true,font:'KaiTi, STKaiti, serif',light:false})
 }
 k.circle(x,z,.883,5.02);
 for(let i=0;i<4;i++){
  const [u,,v]=f.P(-2.51-i*1.49,0,.133);bollard(k,u,v)
 }
 forecourtPlazaOverhaul(k);
}

// Closed public exteriors beyond the site rectangle still need solid walls.
// Fill a sweep of the actual polygon; no giant rectangular hit box over the
// curved visitor side, and no expansion of the pedestrian zone onto the road.
function exteriorFill(k,points,h){
 const z=points.map(p=>p[1]),lo=Math.min(...z),N=Math.ceil((Math.max(...z)-lo)/.38),d=(Math.max(...z)-lo)/N;
 for(let j=0;j<N;j++){
  const v=lo+(j+.5)*d,t=[];
  for(let i=0;i<points.length;i++){
   const [x,a]=points[i],[X,b]=points[(i+1)%points.length];
   if((a>v)!==(b>v))t.push(x+(X-x)*(v-a)/(b-a))
  }
  t.sort((a,b)=>a-b);
  for(let i=1;i<t.length;i+=2)k.wall((t[i-1]+t[i])/2,v,t[i]-t[i-1],d+.006,h)
 }
}
const angle=(a,b)=>Math.atan2(a[1]-b[1],b[0]-a[0]);
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const frame=(a,b)=>planar(...lerp(a,b,.5),angle(a,b));
function lantern(a,b,c,d,y,Y,len,depth){
 quad([v(a,y),v(b,y),v(c,Y),v(d,Y)],'#eef6fc','eastLantern',[0,0,len/2.8,0,len/2.8,depth/3.2,0,depth/3.2],[0,1,0]);
 for(const [p,q,h] of [[a,b,y],[d,c,Y]])beam(v(p,h),v(q,h),.078,.078,'#536775','fine',5);
 beam(v(a,y),v(d,Y),.06,.06,'#506473','fine',5)
}
function museum(k){
 // North façade: white name bay and ribbed bridge at the library end,
 // then a tall glass curtain, a shallower screened bay and a white return.
 exteriorFill(k,galleryOutline,16.1);
 const top=14.63;
 k.name('大丰博物馆 · 外景',24.92,39.97,17.7,16.56,0);
 for(let i=1;i<libGallery.length;i++){
  const [p,q,u]=libGallery[i-1],[a,b,w]=libGallery[i];
  const L=length(p,a),f=frame(p,a),framed=i<=2,white=i===3||i===4||i===13;
  const stone=(lo,hi,col='#fffefa')=>panel(p,a,lo,hi,col,'eastFlute',5.38);
  if(white)stone(-.05,top);
  else{
   stone(-.04,.36,'#a79e91');stone(12.41,top);
   panel(p,a,.36,12.41,framed?'#b6c8d5':'#edf4fd','eastExhibit');
   const N=Math.ceil(L/1.56);
   for(let j=0;j<N;j++){
    const x=(j/N-.5)*L;
    f.B(x,6.4,.044,.078,12.36,.113,'#233341');
    f.B(x+.013,6.39,.11,.027,12.31,.034,'#67737c');
    if(!framed&&j%3===1)f.B(x+L/(2*N),11.09,.078,L/N,.069,.08,'#283b48')
   }
   for(let h of [.36,2.21,3.82,5.36,7.01,9.14,10.05,12.41])
    f.B(0,h,.043,L+.04,h===9.14?.118:.057,.121,'#26353f');
   if(framed){
    for(const y of [0,4.37,8.55,12.42])f.B(0,y+1.03,.105,L+.03,2.06,.283,ivory,'solid');
    for(let j=0;j<6;j++){
     const x=((j+.5)/6-.5)*L;
     f.B(x,9.27,.493,.24,10.32,1.03,'#2a3743','solid',true);
     f.B(x,14.39,.493,.27,.15,1.24,'#4f5c68')
    }
   }
   if(i===11||i===12){
    f.B(0,6.68,.163,L+.06,4.97,.34,ivory,'solid');
    f.B(0,3.69,2.2,L+.18,.14,4.26,'#829ca0','eastLantern',true);
    for(let j=0;j<5;j++)f.B((j/5-.5)*L,3.76,2.22,.081,.12,4.48,ink);
    f.B(0,3.72,4.42,L+.7,.16,.12,ink);
    for(let j of [-.35,.36]){
     const X=j*L;
     f.B(X,1.86,4.28,.16,3.72,.16,ink,'solid');
     const [x,,z]=f.P(X,0,4.28);k.circle(x,z,.115,3.78)
    }
   }
  }
  f.B(0,top-.02,.048,L+.057,.327,.338,'#263440','solid');
  f.B(0,.129,.04,L+.04,.227,.144,'#938e84');
  if(i===3||i===4)for(let y of [3.61,7.46,11.31])f.B(0,y,.015,L,.014,.018,'#c0bfbb');
  if(i===3){
   // This bay is slightly bowed; offset the letters separately, not a
   // flat floating signboard across multiple wall chords.
   for(let j=0;j<5;j++){
    const t=.257+j*.125,C=lerp(p,libGallery[4][0],t),A=angle(p,libGallery[4][0]);
    const e=planar(C[0],C[1],A);
    sign('大丰博物馆'[j],...e.P(0,10.69,.32),1.51,1.55,A,{fg:'#302e2e',font:'KaiTi, STKaiti, serif',weight:700,shadow:true,light:false})
   }
  }
  // Continuous blue standing seam roof with the long skylight visible
  // from the road. Where it bends back, a lower, flat roof fills the wing.
  const m=lerp(p,q,.49),n=lerp(a,b,.49),rise=top+3.46;
  for(const [r,s] of [[p,a],[q,b]]){
   const g=length(r,s)/3.3,D=length(r,m)/3.3;
   quad([v(r,top+.065),v(s,top+.065),v(n,rise),v(m,rise)],'#e1eafa','eastMetal',[0,0,g,0,g,D,0,D],[0,1,0]);
   if(i>=4&&i<=12){
    const start=.324,j=lerp(r,m,start),l=lerp(s,n,start);
    panel(j,l,top+.97,top+1.7,'#617985','screenGlass');
    lantern(j,l,n,m,top+1.71,rise+.81,length(r,s),length(r,m)*(1-start));
    const panels=Math.ceil(length(j,l)/1.79);
    for(let t=1;t<panels;t++){
     const u=t/panels;
     beam(v(lerp(j,l,u),top+1.714),v(lerp(m,n,u),rise+.837),.043,.043,'#475b67','fine',5)
    }
    if(i===4||i===12){
     const [h,g]=i===4?[j,m]:[l,n];
     quad([v(h,top+1.06),v(g,rise-.014),v(g,rise+.81),v(h,top+1.71)],'#70828b','two')
    }
   }
  }
  if(i===1||i===13){
   const [j,l,t]=i===1?[p,q,m]:[a,b,n];
   quad([v(j,top),v(l,top),v(t,rise)],'#485565','two');
   if(i===13)panel(a,b,-.056,top,'#fffcf7','eastFlute',5.38)
  }
  panel(q,b,7.6,top,'#ebe5df','eastFlute',5.38);
  panel(u,w,-.04,7.62,'#f0ece6','eastFlute',5.38);
  if(length(q,u)>.05||length(b,w)>.05)mat([q,b,w,u],7.64,'#bbb9b2','two',3.1);
  beam(v(q,top-.01),v(b,top-.01),.16,.16,ink,'solid',5)
 }
}
// Detached circular reading house. Only street-visible elevations and the
// roof are modelled. No door claims a detailed interior or a guessed unit.
function bookstore(k){
 const [X,Z,r]=bookDrum,[x,z,a,W,D]=bookDoor,f=planar(x,z,a);
 k.name('卯酉书局 · 外景',-32.25,29.37,21.35,33.6,0);
 k.circle(X,Z,r,11.5);exteriorFill(k,bookVestibule,12.7);
 const n=bookOutline.length;
 for(let i=0;i<n;i++){
  const p=bookOutline[i],q=bookOutline[(i+1)%n],F=frame(p,q),L=length(p,q);
  const glazed=(i>=6&&i<=11)||(i>=1&&i<=2)||(i>=14&&i<=17)||(i>=22&&i<=24)||(i>=34&&i<=36)||(i>=45&&i<=48);
  panel(p,q,0,.49,'#908a81','eastFlute',5.29);
  if(glazed){
   panel(p,q,.49,8.93,'#cdd7e3','eastExhibit');
   for(let j=0;j<3;j++)F.B(L*(j/3-.5),4.74,.051,.094,8.54,.134,ink);
   for(let h of [.58,2.91,3.78,4.19,8.99])F.B(0,h,.047,L+.055,.117,.182,ink);
   if(i%2===0)F.B(-L/2,4.57,.166,.71,9.01,.64,ivory,'solid');
   F.B(0,4.12,.27,L+.1,.26,.657,'#aca9a1','solid',true)
  }else{
   panel(p,q,.49,8.93,'#fdfdf9','eastFlute',5.29);
   if(i<9)F.B(0,1.77,.061,L+.033,3.51,.137,'#958c81','solid')
  }
  panel(p,q,8.93,10.27,'#fbfaf7','eastFlute',5.29);
  F.B(0,10.3,.051,L+.07,.273,.381,'#4b545d','solid')
 }
 oval(X,10.31,Z,r,r,'#bbb8ac','plaza',n,6);
 ring(X,10.39,Z,r+.07,r+.07,r-.55,r-.55,'#4e5b65','base',0,2*PI,n);
 // Recessed rectangular rooftop masses and a central roof lantern.
 const upper=planar(X,Z,-.316);
 for(let [u,w,L,B]of [[-.38,-14,20.4,8.9],[-13,-.63,8.3,17.7],[12.1,-.6,8.7,18.4],[2.7,13,22.2,6.23]]){
  upper.B(u,11.16,w,L,1.79,B,'#bbb7af','solid');upper.B(u,12.09,w,L+.23,.132,B+.25,'#687787','eastMetal')
 }
 upper.B(0,10.82,0,10.2,.99,10.01,ink,'solid');upper.B(0,11.38,0,9.74,.16,9.52,'#c7dce1','eastLantern');
 const cap=12.19;
 f.B(0,cap/2,0,W,cap,D,'#978e84','solid');
 for(let i=0;i<bookVestibule.length;i++){
  const p=bookVestibule[i],q=bookVestibule[(i+1)%4];
  const ext=P=>[x+(P[0]-x)*1.003,z+(P[1]-z)*1.003];
  panel(ext(p),ext(q),.04,cap-.08,'#b9ada6','eastFlute',5.61)
 }
 f.B(0,cap,.045,W+.37,.58,D+.37,'#525964','solid');
 f.B(0,.124,0,W+.15,.249,D+.12,'#7a7470');
 f.F(.27,2.1,D/2+.072,W-1.95,4.03,'#9dafb4','eastExhibit');
 for(let j=0;j<=8;j++)f.B(.27+(j/8-.5)*(W-1.95),2.08,D/2+.14,.125,4.12,.168,ink);
 f.B(.27,3.35,D/2+.13,W-1.95,.089,.193,ink);
 f.B(.43,4.25,D/2+.22,W-1.37,.22,.621,'#443e3e','solid',true);
 f.F(.17,6.46,D/2+.093,W-3.31,.602,'#829096','screenGlass');
 for(let j=0;j<10;j++)f.B(.17+(j/9-.5)*(W-3.31),6.46,D/2+.117,.045,.62,.051,ink);
 f.F(-W/2-.055,6.47,-.6,D-2.39,4.19,'#afbcca','eastExhibit',-PI/2);
 for(let j=0;j<7;j++)f.B(-W/2-.13,6.47,-.6+(j/6-.5)*(D-2.39),.162,4.29,.081,ink);
 f.B(-W/2-.13,5.64,-.61,.167,.13,D-2.36,ink);
 // Outward tilting glass runs just above the canopy in the west view.
 for(let j of [1,2,4,5]){
  const t=-.6+((j+.5)/6-.5)*(D-2.39),b=(D-2.39)/12-.035;
  const A=f.P(-W/2-.18,6.38,t-b),B=f.P(-W/2-.18,6.38,t+b);
  const C=f.P(-W/2-.61,5.68,t+b),E=f.P(-W/2-.61,5.68,t-b);
  quad([A,B,C,E],'#b4c6cd','screenGlass');
  for(let [p,q] of [[A,E],[B,C],[C,E]])beam(p,q,.038,.038,ink,'fine',5)
 }
 for(let u of [-1,1]){
  const xx=.27+u*.146;
  f.B(xx,1.51,D/2+.223,.039,1.07,.048,'#bbc2c0');
  for(const y of [1.04,1.973])f.B(xx,y,D/2+.18,.041,.059,.119,'#b9bfc1')
 }
 f.B(.27,1.39,D/2+.146,W-2.14,.041,.039,'#d6d9cc');
 f.B(.27,4.039,D/2+.316,W-2.12,.047,.041,'#f1e8c7','litDecor');
 sign('卯酉书局',...f.P(.32,10.19,D/2+.094),6.05,1.56,a,{fg:'#fffaf0',weight:600,shadow:true});
 // West-side glazed awning seen from above; poles are the only obstacles.
 const pergola=planar(-57.58,34.12,-.364);
 const [U,,V]=pergola.P(-6.15,0,-.57);
 bikeRow(k,U,V,5,-.364,.941,.044);
 for(let line of [[[-66.08,34.53],[-61.18,37.01],[-54.83,39.2],[-48.23,41.05]],[[-69.4,32.54],[-72.6,30.47],[-78.41,27.63]]]){
  for(let i=1;i<line.length;i++){
   let p=line[i-1],q=line[i],N=Math.ceil(length(p,q)/1.31);
   strip(...p,...q,1.67,'#978a64','grass',.035,3.18);
   for(let j=0;j<N;j++){
    const [x,z]=lerp(p,q,j/N);
    topiary(x,z,.838,.747+.18*Math.sin(z),'#a7c683',z*.066)
   }
  }
 }
 for(let [x,z]of [[-65.9,35.58],[-59.15,38.64],[-51.64,40.08],[-43.22,42.61]])whiteTree(k,x,z,5.89+.37*Math.sin(z),2.16);
 pergola.B(0,3.62,0,23.58,.164,5.37,'#94b4c2','eastLantern',true);
 for(let i=0;i<13;i++)pergola.B((i/12-.5)*23.58,3.76,0,.092,.145,5.59,'#56616b');
 for(let s of [-1,1]){
  pergola.B(0,3.61,2.72*s,23.74,.218,.146,ink);
  for(let j=-2;j<=2;j++){
   const [u,,v]=pergola.P(j*5.66,0,2.56*s);
   post(u,v,0,3.61,.093,ink,'solid',7);k.circle(u,v,.105,3.66)
  }
 }
}

export function buildLibrary(k){
 eastPaint();eastCivicPaint();eastLibraryPaint();shell(k);court(k);square(k);museum(k);bookstore(k);
 portal(k);
 for(let j=0;j<3;j++)reading(k,j);
 k.mark('图书馆 · 读者服务',.35,-2.47,.864,.056,B);
 k.mark('图书馆 · 亲子少儿',.09,-39.02,-.712,-.098,B);
 k.mark('图书馆 · 二楼阅览',-.36,-25.52,-.04,-.012,B+H);
 k.mark('图书馆 · 自习室',52.1,-36.11,-1.016,-.074,B+H);
 k.mark('图书馆 · 三楼电子阅览',.44,-18.55,.561,-.034,B+2*H);
 k.mark('图书馆 · 地方文献',.18,-42.01,-.463,-.033,B+2*H);
}

// ============================================================================
// Interactive Cultural Reading / Study / Book Cafe Experiences (Apple Light UI)
// ============================================================================
const LIB_SAVE_KEY = 'df.library.v1';
const LIB_STYLE_ID = 'df-lib-apple-style';
const LIB_MODAL_ID = 'df-lib-modal';
const LIB_SPOT_RADIUS = 3.2;

const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({
 '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// Minimalist Apple hairline SVG icons (zero emojis)
const LIB_ICONS = {
 book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2V5.5z"/>',
 scroll: '<path d="M7 4h11a2 2 0 0 1 2 2v2h-3v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2h3V6a2 2 0 0 1 2-2z"/><path d="M10 9h4M10 13h4"/>',
 kiosk: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h8M9 16h6"/>',
 coffee: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M7 5c0-1 .8-1.5.8-2.5M11 5c0-1 .8-1.5.8-2.5"/>',
 lamp: '<path d="M7 10h10l-1.8-5.5H8.8L7 10z"/><path d="M12 10v8M8.5 18h7"/>',
 check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 close: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const libIcon = (name, size = 18) =>
 `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LIB_ICONS[name] || LIB_ICONS.book}</svg>`;

// 5 curated interactive stations in local library coordinates, mapped accurately via sites.lib.world(lx, lz)
// Note: 'study' includes accessible anchor points on both 2F and 3F panoramic desks so visitors on either upper floor can trigger it seamlessly.
const LIB_STATION_DEFS = [
 {
  id: 'chronicle',
  floor: 1,
  label: '翻阅《大丰地方志 · 范公堤与海盐记忆》',
  title: '大丰地方志 · 范公堤与海盐记忆',
  kicker: '1F 地方志特藏展柜',
  icon: 'scroll',
  anchors: [{ lx: -.4, lz: -25.1, floor: 1 }]
 },
 {
  id: 'watermargin',
  floor: 1,
  label: '翻阅《施耐庵与白驹镇水浒考》',
  title: '施耐庵与白驹镇水浒考',
  kicker: '1F 水浒文化特藏展柜',
  icon: 'book',
  anchors: [{ lx: 6.2, lz: -25.1, floor: 1 }]
 },
 {
  id: 'kiosk',
  floor: 1,
  label: '体验自助借书 · 今日大丰荐书盲盒',
  title: '自助借还书机 · 今日大丰荐书盲盒',
  kicker: '1F 入口大厅自助终端',
  icon: 'kiosk',
  anchors: [{ lx: -5.4, lz: -1.8, floor: 1 }]
 },
 {
  id: 'cafe',
  floor: 1,
  label: '点一杯海风手冲咖啡 · 悠闲阅览',
  title: '海风书咖 · 悠闲阅览角',
  kicker: '1F 临窗书咖',
  icon: 'coffee',
  anchors: [{ lx: 10.1, lz: -12.6, floor: 1 }, { lx: 9.2, lz: -17.4, floor: 1 }]
 },
 {
  id: 'study',
  floor: 2,
  label: '开启「沉浸自习模式」',
  title: '全景静音自习桌 · 沉浸自习模式',
  kicker: '2F / 3F 全景阅览自习区',
  icon: 'lamp',
  anchors: [
   { lx: 8.75, lz: -13.0, floor: 2 },
   { lx: 5.6, lz: -28.8, floor: 2 },
   { lx: 3.2, lz: -2.4, floor: 3 },
   { lx: 8.75, lz: -13.0, floor: 3 }
  ]
 }
];

const CHRONICLE_CHAPTERS = [
 {
  era: '北宋 · 天圣二年（1024）',
  heading: '第一章 · 范公堤捍海护盐',
  body: '宋仁宗天圣年间，西溪盐官范仲淹见海潮屡屡决堤、淹没盐灶与农田，毅然上书倡筑新堰。工程历时数年，南起吕四、北抵阜宁，绵延苏北沿海。堤成之后，潮汐安澜、盐业兴盛，百姓感其德政，遂呼之为「范公堤」。大丰境内白驹、草堰、刘庄诸镇皆依堤而兴，成为江海盐韵的起点。',
  note: '馆藏史料：清代重修《两淮盐法志》范公堤段考略'
 },
 {
  era: '民国 · 1919 年',
  heading: '第二章 · 围海造田与张謇实业盐垦',
  body: '清末民初，废灶兴垦浪潮席卷黄海之滨。1919 年，近代实业家张謇主持创办大丰盐垦公司，以「大丰」命名取「地大物丰、岁稔年丰」之意。数万筑堤民工疏浚斗龙港、王港、竹港等入海河道，修筑海堤与涵闸，蓄淡洗碱，将茫茫盐碱荒滩化为稻麦飘香的沃野良田。',
  note: '馆藏史料：《大丰盐垦公司工程纪略》及老水闸测绘图'
 },
 {
  era: '当代 · 1986 — 今日',
  heading: '第三章 · 麋鹿还乡与黄海湿地新篇',
  body: '1986 年，39 头麋鹿从英国重返大丰沿海滩涂，开启了世界濒危物种回归故里的奇迹。2019 年，包含大丰湿地在内的中国黄（渤）海候鸟栖息地正式列入《世界遗产名录》。从千年捍海堰到现代生态新城，大丰人以勤勉与远见续写着向海图强的时代记忆。',
  note: '馆藏史料：《大丰县志（1988—2005）》生态卷'
 }
];

const WATER_MARGIN_CONTENT = {
 excerptTitle: '《水浒传》里的里下河水乡笔意',
 quote: '“四面高山，三关雄壮，团团围定，中间里镜面也似一片平湖，港汊纵横，芦苇万顷，渔舟往来如织。”',
 commentary: '元末明初，施耐庵在苏北白驹（今盐城市大丰区白驹镇）隐居著书。细读《水浒传》中对水泊港汊、芦苇荡、打鱼摸虾与盐民市井的细腻白描，处处皆有里下河水网与黄海滩涂的生活投影。书中如“恁地”“忒煞”“兀的”等语汇，亦与苏北里下河方言一脉相承。',
 triviaTitle: '白驹考据小知识',
 trivia: '大丰白驹镇至今保留着「施耐庵纪念馆」「施家桥」与「施氏宗祠」。当地民间代代相传施耐庵曾在此以盐民起义与江湖义气为蓝本推敲章回，因此大丰白驹被誉为中国水浒文化的重要发祥地之一。'
};

const BLIND_BOX_BOOKS = [
 {
  code: 'I242.4 / S56',
  title: '《水浒传（百回本点校）》',
  author: '施耐庵 著',
  shelf: '1F 水浒文化特藏专架',
  blurb: '在大丰白驹笔墨生辉的古典长篇，重读芦荡江湖与市井烟火。'
 },
 {
  code: 'I267 / W28',
  title: '《人间草木》',
  author: '汪曾祺 著',
  shelf: '2F 江苏当代散文画廊',
  blurb: '同属里下河水乡文脉的温柔笔调，写尽一花一木与寻常人情。'
 },
 {
  code: 'K295.3 / D18',
  title: '《范公堤与淮南盐场史话》',
  author: '江苏地方文献编委会',
  shelf: '3F 地方文献珍藏室',
  blurb: '沿着千里捍海堰回望千年煮海为盐、兴垦成邑的大丰往事。'
 },
 {
  code: 'Q958 / H82',
  title: '《黄海湿地：潮汐、麋鹿与迁徙之翼》',
  author: '黄海生态科考笔记',
  shelf: '2F 自然科学阅览区',
  blurb: '以田野手记与摄影记录大丰滩涂的四季潮汐与万千候鸟。'
 },
 {
  code: 'I247.5 / B42',
  title: '《草房子》',
  author: '曹文轩 著',
  shelf: '1F 亲子少儿与盐城作家专柜',
  blurb: '出自盐城水乡作家的纯净少年长卷，阳光、河塘与油麻地的诗意记忆。'
 },
 {
  code: 'TU-86 / Z54',
  title: '《江海之城：苏北近代城镇建筑图录》',
  author: '长三角建筑遗产研究组',
  shelf: '3F 艺术与建筑阅览廊',
  blurb: '从旧式盐仓、老水闸到环湖现代文化场馆的空间演化史。'
 }
];

const FOCUS_BUFF_DURATION_MS = 12 * 60 * 1000; // 12 real minutes

const CAFE_MENU = [
 {
  id: 'seasalt',
  name: '海盐拿铁',
  en: 'Sea Salt Latte',
  badge: '12 分钟书香专注',
  note: '微咸黄海海盐奶盖轻覆意式浓缩，入口柔和绵密，最配午后翻阅地方志。',
  mood: '海风微咸 · 慢读时光',
  buff: {
   summary: '垂钓绿条加宽 +4% · 触底更稳 · 稀有率 +12%',
   fishingBarBonus: 0.04,
   dampingBonus: 0.08,
   focusStability: 0.06,
   fishingRareBonus: 0.12,
   fishingChestBonus: 0,
   luckBonus: 0.08
  }
 },
 {
  id: 'osmanthus',
  name: '桂花乌龙',
  en: 'Osmanthus Oolong',
  badge: '12 分钟书香专注',
  note: '12 小时低温冷萃高山乌龙，伴随淡雅秋桂幽香，清冽回甘不苦涩。',
  mood: '清茶伴卷 · 宁静致远',
  buff: {
   summary: '垂钓绿条加宽 +3.5% · 稀有率 +15% · 宝箱率 +8%',
   fishingBarBonus: 0.035,
   dampingBonus: 0.06,
   focusStability: 0.05,
   fishingRareBonus: 0.15,
   fishingChestBonus: 0.08,
   luckBonus: 0.10
  }
 },
 {
  id: 'americano',
  name: '冰美式',
  en: 'Iced Americano',
  badge: '12 分钟书香专注',
  note: '浅中烘埃塞俄比亚豆现萃，明亮柑橘果香提神醒脑，二楼自习绝佳拍档。',
  mood: '清醒专注 · 灵感在线',
  buff: {
   summary: '垂钓绿条加宽 +5% · 极致稳竿 · 稀有率 +10%',
   fishingBarBonus: 0.05,
   dampingBonus: 0.10,
   focusStability: 0.08,
   fishingRareBonus: 0.10,
   fishingChestBonus: 0,
   luckBonus: 0.06
  }
 }
];

const STUDY_FOCUS_BUFF = {
 sourceId: 'study',
 sourceName: '全景静音自习',
 summary: '垂钓绿条加宽 +4.5% · 心流稳竿 · 稀有率 +14%',
 fishingBarBonus: 0.045,
 dampingBonus: 0.09,
 focusStability: 0.07,
 fishingRareBonus: 0.14,
 fishingChestBonus: 0.05,
 luckBonus: 0.10
};

const STUDY_QUOTES = [
 { text: '“读书之乐，在于于喧嚣之外辟一方清净海面，与千百年的智者静坐对谈。”', by: '大丰图书馆 · 全景自习室手札' },
 { text: '“不积跬步，无以至千里；不积小流，无以成江海。”', by: '荀子《劝学》' },
 { text: '“凡事预则立，静而后能安，安而后能虑，虑而后能得。”', by: '《礼记 · 大学》' },
 { text: '“窗外是环湖晴光，案头是一盏绿罩台灯，此刻的专注终会变成未来的底气。”', by: '大丰图书馆 · 2F 阅览画廊' }
];

function readerRankFromPoints(points){
 const pts = Math.max(0, Math.floor(points || 0));
 if(pts >= 180) return '大丰藏书阁荣誉馆员';
 if(pts >= 100) return '盐城博雅学者';
 if(pts >= 40) return '书香常客';
 return '见习读者';
}

function defaultLibState(){
 return {
  readExhibits: [],
  chronicleChaptersRead: [],
  borrowedBooks: [],
  cafeOrders: [],
  studySessions: 0,
  lastStudyQuote: 0,
  focusBuff: null,
  readerCard: {
   cardNo: 'DF-LIB-0818',
   points: 0,
   stamps: [],
   totalStudySeconds: 0
  }
 };
}

function loadLibState(){
 const base = defaultLibState();
 try{
  if(typeof localStorage === 'undefined') return base;
  const raw = localStorage.getItem(LIB_SAVE_KEY);
  if(!raw) return base;
  const parsed = JSON.parse(raw);
  const readExhibits = Array.isArray(parsed.readExhibits) ? [...new Set(parsed.readExhibits)] : [];
  const chronicleChaptersRead = Array.isArray(parsed.chronicleChaptersRead)
   ? [...new Set(parsed.chronicleChaptersRead.map(Number).filter(n => n >= 0 && n < CHRONICLE_CHAPTERS.length))]
   : (readExhibits.includes('chronicle') ? [0] : []);
  const borrowedBooks = Array.isArray(parsed.borrowedBooks) ? parsed.borrowedBooks : [];
  const cafeOrders = Array.isArray(parsed.cafeOrders) ? parsed.cafeOrders : [];
  const studySessions = Number.isFinite(parsed.studySessions) ? Math.max(0, Math.floor(parsed.studySessions)) : 0;
  const lastStudyQuote = Number.isFinite(parsed.lastStudyQuote) ? parsed.lastStudyQuote : 0;

  const fb = parsed.focusBuff && typeof parsed.focusBuff === 'object' && Number.isFinite(parsed.focusBuff.expiresAt) && parsed.focusBuff.expiresAt > Date.now()
   ? parsed.focusBuff
   : null;

  const rc = parsed.readerCard && typeof parsed.readerCard === 'object' ? parsed.readerCard : null;
  const inferredStamps = [...new Set([
   ...readExhibits,
   ...(borrowedBooks.length ? ['kiosk'] : []),
   ...(cafeOrders.length ? ['cafe'] : []),
   ...(studySessions > 0 ? ['study'] : [])
  ])];
  const inferredPoints = readExhibits.length * 25 + borrowedBooks.length * 20 + cafeOrders.length * 10 + studySessions * 15;

  return {
   readExhibits,
   chronicleChaptersRead,
   borrowedBooks,
   cafeOrders,
   studySessions,
   lastStudyQuote,
   focusBuff: fb,
   readerCard: {
    cardNo: typeof rc?.cardNo === 'string' && rc.cardNo.trim() ? rc.cardNo : base.readerCard.cardNo,
    points: Number.isFinite(rc?.points) ? Math.max(0, Math.floor(rc.points)) : inferredPoints,
    stamps: Array.isArray(rc?.stamps) ? [...new Set([...rc.stamps, ...inferredStamps])] : inferredStamps,
    totalStudySeconds: Number.isFinite(rc?.totalStudySeconds) ? Math.max(0, Math.floor(rc.totalStudySeconds)) : 0
   }
  };
 }catch{
  return base;
 }
}

function saveLibState(st){
 try{
  if(typeof localStorage !== 'undefined'){
   localStorage.setItem(LIB_SAVE_KEY, JSON.stringify(st));
  }
 }catch{}
}

let libStateCache = null;
function getLibState(){
 if(!libStateCache) libStateCache = loadLibState();
 if(libStateCache.focusBuff && Date.now() > (libStateCache.focusBuff.expiresAt || 0)){
  libStateCache.focusBuff = null;
  saveLibState(libStateCache);
 }
 return libStateCache;
}

function getActiveFocusBuff(){
 const st = getLibState();
 const fb = st.focusBuff;
 if(!fb) return null;
 if(Date.now() > (fb.expiresAt || 0)){
  st.focusBuff = null;
  saveLibState(st);
  return null;
 }
 return fb;
}

function grantFocusBuff(sourceId, sourceName, buffMeta){
 const st = getLibState();
 const now = Date.now();
 st.focusBuff = {
  id: 'book_focus',
  label: '书香专注',
  sourceId,
  sourceName,
  summary: buffMeta.summary,
  fishingBarBonus: buffMeta.fishingBarBonus || 0.04,
  dampingBonus: buffMeta.dampingBonus || 0.07,
  focusStability: buffMeta.focusStability || 0.06,
  fishingRareBonus: buffMeta.fishingRareBonus || 0.12,
  fishingChestBonus: buffMeta.fishingChestBonus || 0,
  luckBonus: buffMeta.luckBonus || 0.08,
  startedAt: now,
  expiresAt: now + FOCUS_BUFF_DURATION_MS
 };
 saveLibState(st);
 return st.focusBuff;
}

function addReaderPoints(delta, stampId = null){
 const st = getLibState();
 const pts = Number.isFinite(delta) ? Math.max(0, Math.round(delta)) : 0;
 if(pts > 0) st.readerCard.points += pts;
 let newStamp = false;
 if(stampId && !st.readerCard.stamps.includes(stampId)){
  st.readerCard.stamps.push(stampId);
  newStamp = true;
 }
 saveLibState(st);
 return { points: st.readerCard.points, rank: readerRankFromPoints(st.readerCard.points), newStamp, stampsCount: st.readerCard.stamps.length };
}

function fmtFocusRemain(ms){
 const sec = Math.max(0, Math.ceil(ms / 1000));
 const m = Math.floor(sec / 60);
 const s = sec % 60;
 return `${m}分${String(s).padStart(2, '0')}秒`;
}

export function libraryState(){
 const st = getLibState();
 const fb = getActiveFocusBuff();
 return {
  readExhibits: [...st.readExhibits],
  chronicleChaptersRead: [...st.chronicleChaptersRead],
  borrowedBooks: st.borrowedBooks.map(b => ({ ...b })),
  cafeOrders: st.cafeOrders.map(o => ({ ...o })),
  studySessions: st.studySessions,
  focusBuff: fb ? { ...fb, remainingMs: Math.max(0, fb.expiresAt - Date.now()) } : null,
  readerCard: {
   ...st.readerCard,
   stamps: [...st.readerCard.stamps],
   rank: readerRankFromPoints(st.readerCard.points)
  },
  totalExplored: new Set([
   ...st.readExhibits,
   ...(st.borrowedBooks.length ? ['kiosk'] : []),
   ...(st.cafeOrders.length ? ['cafe'] : []),
   ...(st.studySessions > 0 ? ['study'] : [])
  ]).size
 };
}

function resolveLibWorld(lx, lz){
 const site = sites?.lib;
 if(site && typeof site.world === 'function') return site.world(lx, lz);
 // Fallback matches eastData.js eastPlaces[0]: x=5778, z=390, deg=-90 (c=0, s=-1)
 return { x: 5778 - lz, z: 390 + lx };
}

export function librarySpotAt(p){
 if(!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return null;
 const playerH = Number.isFinite(p.h) ? p.h : (Number.isFinite(p.y) ? p.y : B);
 // Quick floor estimate matching libLevels [0.36, 5.16, 9.96]
 const curFloor = Math.max(1, Math.min(3, 1 + Math.round((playerH - B) / H)));
 let best = null;
 let bestDist = LIB_SPOT_RADIUS;
 for(const st of LIB_STATION_DEFS){
  for(const anc of st.anchors){
   if(anc.floor !== curFloor) continue;
   const wp = resolveLibWorld(anc.lx, anc.lz);
   const d = Math.hypot(p.x - wp.x, p.z - wp.z);
   if(d <= bestDist){
    bestDist = d;
    best = {
     id: st.id,
     label: st.label,
     title: st.title,
     floor: anc.floor,
     x: +wp.x.toFixed(3),
     z: +wp.z.toFixed(3)
    };
   }
  }
 }
 return best;
}

let activeModalEl = null;
let activeKeyHandler = null;
let activeStudyTimer = null;

function ensureLibraryStyles(){
 if(typeof document === 'undefined' || document.getElementById(LIB_STYLE_ID)) return;
 const style = document.createElement('style');
 style.id = LIB_STYLE_ID;
 style.textContent = `
#${LIB_MODAL_ID}{
 position:fixed;inset:0;z-index:9200;display:flex;align-items:center;justify-content:center;
 padding:20px;background:rgba(245,245,247,0.72);backdrop-filter:blur(18px) saturate(140%);
 -webkit-backdrop-filter:blur(18px) saturate(140%);
 font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
 color:#1d1d1f;box-sizing:border-box;
}
#${LIB_MODAL_ID} *{box-sizing:border-box;}
.dflib-sheet{
 width:min(640px,100%);max-height:min(86vh,760px);overflow-y:auto;
 background:#ffffff;border:1px solid #e0e0e0;border-radius:18px;
 box-shadow:0 24px 64px rgba(0,0,0,0.10),0 2px 8px rgba(0,0,0,0.04);
 padding:28px 30px 26px;color:#1d1d1f;
}
.dflib-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding-bottom:18px;border-bottom:1px solid #e0e0e0;}
.dflib-kicker{font-size:12px;font-weight:600;letter-spacing:0.04em;color:#6e6e73;margin-bottom:4px;display:flex;align-items:center;gap:6px;}
.dflib-kicker svg{color:#0066cc;}
.dflib-title{font-size:22px;font-weight:700;line-height:1.25;letter-spacing:-0.015em;color:#1d1d1f;margin:0;}
.dflib-close{
 width:34px;height:34px;border-radius:999px;border:1px solid #e0e0e0;background:#f5f5f7;
 color:#1d1d1f;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;
 transition:background .15s ease,border-color .15s ease;
}
.dflib-close:hover{background:#ebebee;border-color:#d2d2d7;}
.dflib-body{padding-top:20px;}
.dflib-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;}
.dflib-tab{
 border:1px solid #e0e0e0;background:#f5f5f7;color:#1d1d1f;border-radius:999px;
 padding:7px 14px;font-size:13px;font-weight:500;cursor:pointer;transition:all .15s ease;
}
.dflib-tab[data-active="true"]{background:#0066cc;border-color:#0066cc;color:#ffffff;}
.dflib-card{
 background:#f5f5f7;border:1px solid #e0e0e0;border-radius:14px;padding:18px 20px;margin-bottom:16px;
}
.dflib-era{font-size:12px;font-weight:600;color:#0066cc;margin-bottom:6px;letter-spacing:0.02em;}
.dflib-h3{font-size:17px;font-weight:600;color:#1d1d1f;margin:0 0 10px;}
.dflib-p{font-size:14.5px;line-height:1.75;color:#1d1d1f;margin:0 0 12px;}
.dflib-meta{font-size:12.5px;color:#6e6e73;border-top:1px solid #e0e0e0;padding-top:10px;margin-top:8px;}
.dflib-quote{
 background:#ffffff;border-left:3px solid #0066cc;border-top:1px solid #e0e0e0;border-right:1px solid #e0e0e0;border-bottom:1px solid #e0e0e0;
 border-radius:0 12px 12px 0;padding:14px 18px;font-size:15px;line-height:1.75;color:#1d1d1f;margin:0 0 14px;
}
.dflib-slip{
 background:#ffffff;border:1px solid #e0e0e0;border-radius:14px;padding:20px 22px;margin-bottom:16px;
}
.dflib-slip-top{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e0e0e0;padding-bottom:12px;margin-bottom:14px;}
.dflib-slip-tag{font-size:11.5px;font-weight:600;color:#6e6e73;letter-spacing:0.05em;}
.dflib-slip-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#0066cc;background:#f5f5f7;padding:3px 9px;border-radius:999px;border:1px solid #e0e0e0;}
.dflib-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px;}
@media (max-width:560px){.dflib-grid{grid-template-columns:1fr;}}
.dflib-drink{
 text-align:left;background:#f5f5f7;border:1px solid #e0e0e0;border-radius:14px;padding:14px 14px 12px;
 cursor:pointer;transition:border-color .15s ease,background .15s ease;color:#1d1d1f;
}
.dflib-drink:hover{background:#ffffff;border-color:#b8b8be;}
.dflib-drink[data-selected="true"]{background:#ffffff;border-color:#0066cc;box-shadow:0 0 0 1px #0066cc inset;}
.dflib-drink-name{font-size:15px;font-weight:600;color:#1d1d1f;display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;}
.dflib-drink-price{font-size:13px;font-weight:600;color:#0066cc;}
.dflib-drink-en{font-size:11.5px;color:#6e6e73;margin-bottom:6px;}
.dflib-drink-note{font-size:12.5px;line-height:1.5;color:#424245;}
.dflib-study-stage{
 background:#f5f5f7;border:1px solid #e0e0e0;border-radius:14px;padding:22px 24px;text-align:center;margin-bottom:16px;
}
.dflib-timer{
 font-size:42px;font-weight:700;letter-spacing:-0.02em;color:#1d1d1f;font-variant-numeric:tabular-nums;margin:6px 0 10px;
}
.dflib-lamp-pill{
 display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;
 background:#ffffff;border:1px solid #e0e0e0;font-size:12px;font-weight:600;color:#1d1d1f;margin-bottom:8px;
}
.dflib-lamp-dot{width:8px;height:8px;border-radius:50%;background:#c9963a;}
.dflib-foot{
 display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
 padding-top:16px;border-top:1px solid #e0e0e0;margin-top:6px;
}
.dflib-stamp{
 display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;
 background:#f5f5f7;border:1px solid #e0e0e0;font-size:12.5px;font-weight:600;color:#1d1d1f;
}
.dflib-stamp svg{color:#0066cc;}
.dflib-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}
.dflib-btn{
 border-radius:999px;padding:9px 18px;font-size:13.5px;font-weight:600;cursor:pointer;
 border:1px solid #0066cc;background:#0066cc;color:#ffffff;transition:opacity .15s ease,background .15s ease;
}
.dflib-btn:hover{opacity:0.92;}
.dflib-btn.secondary{background:#ffffff;color:#0066cc;border-color:#0066cc;}
.dflib-btn.quiet{background:#f5f5f7;color:#1d1d1f;border-color:#e0e0e0;}
.dflib-list{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
.dflib-chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:4px 10px;border-radius:999px;background:#ffffff;border:1px solid #e0e0e0;color:#424245;}
.dflib-chip-ret{border:none;background:transparent;color:#0066cc;font-size:11.5px;font-weight:600;cursor:pointer;padding:0 2px;}
.dflib-chip-ret:hover{text-decoration:underline;}
.dflib-card-bar{
 display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;
 margin-top:14px;padding:10px 14px;border-radius:12px;
 background:#f5f5f7;border:1px solid #e0e0e0;font-size:12px;color:#1d1d1f;
}
.dflib-card-bar-left{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.dflib-card-no{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:#6e6e73;}
.dflib-card-pts{font-weight:700;color:#0066cc;}
.dflib-card-rank{padding:2px 8px;border-radius:999px;background:#ffffff;border:1px solid #d2d2d7;font-size:11px;font-weight:600;color:#1d1d1f;}
.dflib-focus-pill{
 display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;
 background:#eefaf6;border:1px solid #a9dfd0;color:#146c54;font-size:11.5px;font-weight:600;
}
.dflib-focus-dot{width:7px;height:7px;border-radius:50%;background:#188a68;}
.dflib-study-bar{height:6px;border-radius:999px;background:#e2e2e7;overflow:hidden;margin:0 auto 12px;max-width:280px;}
.dflib-study-fill{height:100%;border-radius:999px;background:#0066cc;transition:width .35s ease;}
.dflib-drink-buff{font-size:11.5px;font-weight:600;color:#146c54;margin-top:8px;padding-top:7px;border-top:1px solid #e6e6eb;}
 `;
 document.head.appendChild(style);
}

export function libraryModalOpen(){
 return !!activeModalEl;
}

export function closeLibraryModal(){
 if(activeStudyTimer){
  clearInterval(activeStudyTimer);
  activeStudyTimer = null;
  if(libStateCache) saveLibState(libStateCache);
 }
 if(activeKeyHandler && typeof window !== 'undefined'){
  window.removeEventListener('keydown', activeKeyHandler, true);
  activeKeyHandler = null;
 }
 if(activeModalEl){
  activeModalEl.remove();
  activeModalEl = null;
 }
}

function markExhibitRead(id){
 const st = getLibState();
 if(!st.readExhibits.includes(id)){
  st.readExhibits.push(id);
  saveLibState(st);
  return true;
 }
 return false;
}

function markChronicleChapter(idx){
 const st = getLibState();
 if(!st.chronicleChaptersRead.includes(idx)){
  st.chronicleChaptersRead.push(idx);
  const completedAll = st.chronicleChaptersRead.length >= CHRONICLE_CHAPTERS.length;
  const ptsGain = completedAll ? 30 : 10;
  const res = addReaderPoints(ptsGain, completedAll ? 'chronicle' : null);
  return { added: true, ptsGain, completedAll, points: res.points };
 }
 return { added: false, ptsGain: 0, completedAll: st.chronicleChaptersRead.length >= CHRONICLE_CHAPTERS.length, points: st.readerCard.points };
}

function recordBorrowedBook(book){
 const st = getLibState();
 const exists = st.borrowedBooks.find(b => b.title === book.title);
 const entry = {
  code: book.code,
  title: book.title,
  author: book.author,
  shelf: book.shelf,
  date: new Date().toISOString().slice(0, 10)
 };
 let isNew = false;
 let ptsGain = 0;
 if(!exists){
  st.borrowedBooks.unshift(entry);
  if(st.borrowedBooks.length > 24) st.borrowedBooks.length = 24;
  saveLibState(st);
  isNew = true;
  ptsGain = 20;
  addReaderPoints(ptsGain, 'kiosk');
 }
 return { entry, isNew, ptsGain, totalPoints: st.readerCard.points };
}

function returnBorrowedBook(title){
 const st = getLibState();
 const idx = st.borrowedBooks.findIndex(b => b.title === title);
 if(idx < 0) return false;
 st.borrowedBooks.splice(idx, 1);
 saveLibState(st);
 return true;
}

function recordCafeOrder(drink){
 const st = getLibState();
 const firstOfKind = !st.cafeOrders.some(o => o.id === drink.id);
 const entry = { id: drink.id, name: drink.name, badge: drink.badge, date: new Date().toISOString().slice(0, 10) };
 st.cafeOrders.unshift(entry);
 if(st.cafeOrders.length > 18) st.cafeOrders.length = 18;
 saveLibState(st);
 const buff = grantFocusBuff(drink.id, drink.name, drink.buff);
 const ptsGain = firstOfKind ? 15 : 5;
 const card = addReaderPoints(ptsGain, 'cafe');
 return { entry, buff, ptsGain, card };
}

function recordStudySession(quoteIdx){
 const st = getLibState();
 st.studySessions += 1;
 st.lastStudyQuote = quoteIdx;
 saveLibState(st);
 return st.studySessions;
}

function openLibraryModal(station, deps = {}){
 if(typeof document === 'undefined') return false;
 ensureLibraryStyles();
 closeLibraryModal();

 const toast = typeof deps.toast === 'function' ? deps.toast : () => {};
 const overlay = document.createElement('div');
 overlay.id = LIB_MODAL_ID;
 overlay.setAttribute('role', 'dialog');
 overlay.setAttribute('aria-modal', 'true');
 overlay.setAttribute('aria-label', station.title);

 const sheet = document.createElement('div');
 sheet.className = 'dflib-sheet';
 overlay.appendChild(sheet);

 overlay.addEventListener('click', e => {
  if(e.target === overlay) closeLibraryModal();
 });

 activeKeyHandler = e => {
  if(e.key === 'Escape'){
   e.preventDefault();
   e.stopPropagation();
   closeLibraryModal();
  }
 };
 window.addEventListener('keydown', activeKeyHandler, true);

 let chapterIdx = 0;
 let currentBook = BLIND_BOX_BOOKS[Math.floor(Math.random() * BLIND_BOX_BOOKS.length)];
 let selectedDrinkId = CAFE_MENU[0].id;
 let orderedResult = null;
 let studySeconds = 0;
 let studyRunning = true;
 let studyFocusClaimed = false;
 let quoteIdx = getLibState().lastStudyQuote % STUDY_QUOTES.length;

 // Mark editorial exhibits & award real reader card points
 if(station.id === 'chronicle'){
  markExhibitRead('chronicle');
  const chRes = markChronicleChapter(0);
  if(chRes.added){
   toast(chRes.completedAll
    ? `《大丰地方志》全三章完读！读者证借阅积分 +${chRes.ptsGain}（当前 ${chRes.points} 分）`
    : `已阅读第 1 章 · 读者证借阅积分 +${chRes.ptsGain}（当前 ${chRes.points} 分）`);
  }
 }else if(station.id === 'watermargin'){
  const added = markExhibitRead('watermargin');
  if(added){
   const card = addReaderPoints(25, 'watermargin');
   toast(`已收录水浒特藏印章 · 读者证借阅积分 +25（当前 ${card.points} 分）`);
  }
 }else if(station.id === 'study'){
  recordStudySession(quoteIdx);
 }

 const renderHeader = () => {
  const st = getLibState();
  const fb = getActiveFocusBuff();
  const rank = readerRankFromPoints(st.readerCard.points);
  return `
  <div class="dflib-head">
   <div>
    <div class="dflib-kicker">${libIcon(station.icon, 15)}<span>${escHtml(station.kicker)}</span></div>
    <h2 class="dflib-title">${escHtml(station.title)}</h2>
   </div>
   <button type="button" class="dflib-close" data-act="close" aria-label="关闭">${libIcon('close', 16)}</button>
  </div>
  <div class="dflib-card-bar">
   <div class="dflib-card-bar-left">
    <span><b>大丰图书馆读者证</b></span>
    <span class="dflib-card-no">${escHtml(st.readerCard.cardNo)}</span>
    <span class="dflib-card-rank">${escHtml(rank)}</span>
    <span>借阅积分 <span class="dflib-card-pts">${st.readerCard.points} 分</span> · 印章 ${st.readerCard.stamps.length}/5</span>
   </div>
   ${fb ? `<span class="dflib-focus-pill" id="dflib-focus-pill"><span class="dflib-focus-dot"></span>${escHtml(fb.label)}（${escHtml(fb.sourceName)}）· 剩余 ${fmtFocusRemain(fb.expiresAt - Date.now())}</span>` : ''}
  </div>
 `;
 };

 const renderSheet = () => {
  const st = getLibState();
  const fb = getActiveFocusBuff();
  let body = '';
  let footLeft = '';
  let footRight = `<button type="button" class="dflib-btn quiet" data-act="close">完成阅读</button>`;

  if(station.id === 'chronicle'){
   const ch = CHRONICLE_CHAPTERS[chapterIdx];
   const readCount = st.chronicleChaptersRead.length;
   body = `
    <div class="dflib-tabs">
     ${CHRONICLE_CHAPTERS.map((c, i) => {
      const done = st.chronicleChaptersRead.includes(i);
      return `<button type="button" class="dflib-tab" data-act="chapter" data-idx="${i}" data-active="${i === chapterIdx}">第 ${i + 1} 章${done ? ' ✓' : ''}</button>`;
     }).join('')}
    </div>
    <div class="dflib-card">
     <div class="dflib-era">${escHtml(ch.era)}</div>
     <h3 class="dflib-h3">${escHtml(ch.heading)}</h3>
     <p class="dflib-p">${escHtml(ch.body)}</p>
     <div class="dflib-meta">${escHtml(ch.note)}</div>
    </div>
   `;
   footLeft = `<span class="dflib-stamp">${libIcon('check', 14)}已读 ${readCount}/${CHRONICLE_CHAPTERS.length} 章 · 读者证积分 ${st.readerCard.points} 分</span>`;
   if(chapterIdx < CHRONICLE_CHAPTERS.length - 1){
    footRight = `<button type="button" class="dflib-btn" data-act="next-chapter">下一章 (+10 积分)</button><button type="button" class="dflib-btn quiet" data-act="close">合上展卷</button>`;
   }
  }else if(station.id === 'watermargin'){
   body = `
    <div class="dflib-card">
     <div class="dflib-era">白驹镇 · 水浒文化特藏精选</div>
     <h3 class="dflib-h3">${escHtml(WATER_MARGIN_CONTENT.excerptTitle)}</h3>
     <blockquote class="dflib-quote">${escHtml(WATER_MARGIN_CONTENT.quote)}</blockquote>
     <p class="dflib-p">${escHtml(WATER_MARGIN_CONTENT.commentary)}</p>
    </div>
    <div class="dflib-card">
     <div class="dflib-era">地方文脉考据</div>
     <h3 class="dflib-h3">${escHtml(WATER_MARGIN_CONTENT.triviaTitle)}</h3>
     <p class="dflib-p" style="margin-bottom:0;">${escHtml(WATER_MARGIN_CONTENT.trivia)}</p>
    </div>
   `;
   footLeft = `<span class="dflib-stamp">${libIcon('check', 14)}已收录水浒印章 · 读者证积分 ${st.readerCard.points} 分</span>`;
  }else if(station.id === 'kiosk'){
   const alreadyBorrowed = st.borrowedBooks.some(b => b.title === currentBook.title);
   const today = new Date().toISOString().slice(0, 10);
   body = `
    <div class="dflib-slip">
     <div class="dflib-slip-top">
      <span class="dflib-slip-tag">DAFENG LIBRARY · 电子借阅凭条 · 证号 ${escHtml(st.readerCard.cardNo)}</span>
      <span class="dflib-slip-code">${escHtml(currentBook.code)}</span>
     </div>
     <h3 class="dflib-h3" style="font-size:20px;margin-bottom:6px;">${escHtml(currentBook.title)}</h3>
     <div style="font-size:13.5px;color:#6e6e73;margin-bottom:12px;">${escHtml(currentBook.author)} · ${escHtml(currentBook.shelf)}</div>
     <p class="dflib-p">${escHtml(currentBook.blurb)}</p>
     <div class="dflib-meta">借阅日期：${today} · 借期 30 天 · 环湖南路 6 号自助终端 · 新书借阅 +20 读者证积分</div>
    </div>
    ${st.borrowedBooks.length ? `
     <div class="dflib-card" style="padding:14px 16px;">
      <div class="dflib-era" style="margin-bottom:4px;">我的借书袋（共 ${st.borrowedBooks.length} 册 · 借阅积分 ${st.readerCard.points} 分）</div>
      <div class="dflib-list">
       ${st.borrowedBooks.slice(0, 8).map(b => `<span class="dflib-chip">${escHtml(b.title)}<button type="button" class="dflib-chip-ret" data-act="return-book" data-title="${escHtml(b.title)}">归还</button></span>`).join('')}
      </div>
     </div>
    ` : ''}
   `;
   footLeft = alreadyBorrowed
    ? `<span class="dflib-stamp">${libIcon('check', 14)}已加入借书袋 · 积分 ${st.readerCard.points} 分</span>`
    : `<span class="dflib-stamp">确认借阅可获 +20 读者证积分</span>`;
   footRight = `
    <button type="button" class="dflib-btn secondary" data-act="reroll-book">再抽一本</button>
    <button type="button" class="dflib-btn" data-act="borrow-book">${alreadyBorrowed ? '已在借书袋中' : '确认自助借书 (+20分)'}</button>
   `;
  }else if(station.id === 'cafe'){
   const activeDrink = CAFE_MENU.find(d => d.id === selectedDrinkId) || CAFE_MENU[0];
   body = `
    <div class="dflib-grid">
     ${CAFE_MENU.map(d => `
      <button type="button" class="dflib-drink" data-act="pick-drink" data-id="${d.id}" data-selected="${d.id === selectedDrinkId}">
       <div class="dflib-drink-name"><span>${escHtml(d.name)}</span><span class="dflib-drink-price">${escHtml(d.badge)}</span></div>
       <div class="dflib-drink-en">${escHtml(d.en)}</div>
       <div class="dflib-drink-note">${escHtml(d.note)}</div>
       <div class="dflib-drink-buff">${escHtml(d.buff.summary)}</div>
      </button>
     `).join('')}
    </div>
    <div class="dflib-card" style="margin-bottom:10px;">
     <div class="dflib-era">${orderedResult ? '现萃制作完成 · 12 分钟「书香专注」增益已实时生效' : '海风书咖实时增益说明'}</div>
     <h3 class="dflib-h3">${escHtml(activeDrink.name)} · ${escHtml(activeDrink.mood)}</h3>
     <p class="dflib-p" style="margin-bottom:0;">${orderedResult
      ? `你的「${escHtml(orderedResult.entry.name)}」已端上温润橡木小桌！已激活 12 分钟【书香专注】（${escHtml(orderedResult.buff.summary)}），前往二卯酉河或日月湖垂钓时将在顶部状态栏实时生效。`
      : `点单任意现萃饮品即可激活 12 分钟【书香专注】增益（${escHtml(activeDrink.buff.summary)}），同时为大丰图书馆读者证累计借阅积分。`}</p>
    </div>
   `;
   footLeft = st.cafeOrders.length
    ? `<span class="dflib-stamp">${libIcon('check', 14)}海风书咖累计品味 ${st.cafeOrders.length} 杯 · 积分 ${st.readerCard.points} 分</span>`
    : `<span class="dflib-stamp">现磨豆香 · 点单激活 12 分钟书香专注</span>`;
   footRight = `
    <button type="button" class="dflib-btn" data-act="order-drink">点一杯${escHtml(activeDrink.name)}（激活专注）</button>
    <button type="button" class="dflib-btn quiet" data-act="close">返回大厅</button>
   `;
  }else if(station.id === 'study'){
   const q = STUDY_QUOTES[quoteIdx % STUDY_QUOTES.length];
   const mm = String(Math.floor(studySeconds / 60)).padStart(2, '0');
   const ss = String(studySeconds % 60).padStart(2, '0');
   const focusGoal = 15;
   const focusPct = studyFocusClaimed ? 100 : Math.min(100, Math.round((studySeconds / focusGoal) * 100));
   const totalMin = Math.floor((st.readerCard.totalStudySeconds || 0) / 60);
   body = `
    <div class="dflib-study-stage">
     <div class="dflib-lamp-pill"><span class="dflib-lamp-dot"></span>暖黄银行台灯 · 静音全景席位已就绪</div>
     <div class="dflib-timer" id="dflib-study-clock">${mm}:${ss}</div>
     <div class="dflib-study-bar"><div class="dflib-study-fill" id="dflib-study-fill" style="width:${focusPct}%"></div></div>
     <div id="dflib-study-hint" style="font-size:13px;color:#6e6e73;margin-bottom:16px;">${
      studyFocusClaimed
       ? `心流已达成 · 12 分钟【书香专注】实时生效中（${STUDY_FOCUS_BUFF.summary}）`
       : (studyRunning
        ? `静心自习满 ${focusGoal} 秒自动激活 12 分钟【书香专注】与 +20 读者证积分（或直接点击进入心流）`
        : '已暂停计时 · 放松眺望一下湖景吧')
     }</div>
     <blockquote class="dflib-quote" style="text-align:left;margin-bottom:8px;">${escHtml(q.text)}</blockquote>
     <div style="text-align:right;font-size:12.5px;color:#6e6e73;">— ${escHtml(q.by)}</div>
    </div>
   `;
   footLeft = `<span class="dflib-stamp">${libIcon('check', 14)}累计自习 ${st.studySessions} 次（${totalMin} 分钟）· 积分 ${st.readerCard.points} 分</span>`;
   footRight = `
    <button type="button" class="dflib-btn secondary" data-act="next-quote">换一句书摘</button>
    ${!studyFocusClaimed ? `<button type="button" class="dflib-btn" data-act="claim-study">进入心流 · 激活 12 分钟专注</button>` : `<button type="button" class="dflib-btn" data-act="toggle-study">${studyRunning ? '暂歇片刻' : '继续计时'}</button>`}
    <button type="button" class="dflib-btn quiet" data-act="close">离开座位</button>
   `;
  }

  sheet.innerHTML = `
   ${renderHeader()}
   <div class="dflib-body">${body}</div>
   <div class="dflib-foot">
    <div>${footLeft}</div>
    <div class="dflib-actions">${footRight}</div>
   </div>
  `;

  sheet.querySelectorAll('[data-act]').forEach(btn => {
   btn.addEventListener('click', () => {
    const act = btn.getAttribute('data-act');
    if(act === 'close'){
     closeLibraryModal();
    }else if(act === 'chapter'){
     chapterIdx = Number(btn.getAttribute('data-idx')) || 0;
     const chRes = markChronicleChapter(chapterIdx);
     if(chRes.added){
      toast(chRes.completedAll
       ? `《大丰地方志》全三章完读！读者证借阅积分 +${chRes.ptsGain}（当前 ${chRes.points} 分）`
       : `已阅读第 ${chapterIdx + 1} 章 · 读者证借阅积分 +${chRes.ptsGain}（当前 ${chRes.points} 分）`);
     }
     renderSheet();
    }else if(act === 'next-chapter'){
     chapterIdx = Math.min(CHRONICLE_CHAPTERS.length - 1, chapterIdx + 1);
     const chRes = markChronicleChapter(chapterIdx);
     if(chRes.added){
      toast(chRes.completedAll
       ? `《大丰地方志》全三章完读！读者证借阅积分 +${chRes.ptsGain}（当前 ${chRes.points} 分）`
       : `已阅读第 ${chapterIdx + 1} 章 · 读者证借阅积分 +${chRes.ptsGain}（当前 ${chRes.points} 分）`);
     }
     renderSheet();
    }else if(act === 'reroll-book'){
     const pool = BLIND_BOX_BOOKS.filter(b => b.title !== currentBook.title);
     currentBook = pool[Math.floor(Math.random() * pool.length)] || BLIND_BOX_BOOKS[0];
     renderSheet();
    }else if(act === 'borrow-book'){
     const res = recordBorrowedBook(currentBook);
     if(res.isNew){
      toast(`自助借书成功：${currentBook.title} · 读者证借阅积分 +${res.ptsGain}（当前 ${res.totalPoints} 分）`);
     }else{
      toast(`${currentBook.title} 已在你的借书袋中，可再抽一本新书`);
     }
     renderSheet();
    }else if(act === 'return-book'){
     const title = btn.getAttribute('data-title');
     if(title && returnBorrowedBook(title)){
      toast(`已自助归还 ${title}`);
      renderSheet();
     }
    }else if(act === 'pick-drink'){
     selectedDrinkId = btn.getAttribute('data-id') || CAFE_MENU[0].id;
     orderedResult = null;
     renderSheet();
    }else if(act === 'order-drink'){
     const drink = CAFE_MENU.find(d => d.id === selectedDrinkId) || CAFE_MENU[0];
     orderedResult = recordCafeOrder(drink);
     toast(`已点单「${drink.name}」· 获得 12 分钟【书香专注】(${drink.buff.summary}) · 读者证 +${orderedResult.ptsGain} 分！`);
     renderSheet();
    }else if(act === 'claim-study'){
     if(!studyFocusClaimed){
      studyFocusClaimed = true;
      grantFocusBuff(STUDY_FOCUS_BUFF.sourceId, STUDY_FOCUS_BUFF.sourceName, STUDY_FOCUS_BUFF);
      const card = addReaderPoints(20, 'study');
      toast(`已进入心流 · 获得 12 分钟【书香专注】(${STUDY_FOCUS_BUFF.summary}) · 读者证 +20 分（当前 ${card.points} 分）`);
      renderSheet();
     }
    }else if(act === 'next-quote'){
     quoteIdx = (quoteIdx + 1) % STUDY_QUOTES.length;
     const stNow = getLibState();
     stNow.lastStudyQuote = quoteIdx;
     saveLibState(stNow);
     renderSheet();
    }else if(act === 'toggle-study'){
     studyRunning = !studyRunning;
     renderSheet();
    }
   });
  });
 };

 renderSheet();
 document.body.appendChild(overlay);
 activeModalEl = overlay;

 if(station.id === 'study'){
  activeStudyTimer = setInterval(() => {
   if(!studyRunning) return;
   studySeconds += 1;
   const stNow = getLibState();
   stNow.readerCard.totalStudySeconds = (stNow.readerCard.totalStudySeconds || 0) + 1;
   if(studySeconds % 5 === 0) saveLibState(stNow);

   const el = document.getElementById('dflib-study-clock');
   if(el){
    const mm = String(Math.floor(studySeconds / 60)).padStart(2, '0');
    const ss = String(studySeconds % 60).padStart(2, '0');
    el.textContent = `${mm}:${ss}`;
   }
   const fillEl = document.getElementById('dflib-study-fill');
   if(fillEl && !studyFocusClaimed){
    fillEl.style.width = `${Math.min(100, Math.round((studySeconds / 15) * 100))}%`;
   }
   if(!studyFocusClaimed && studySeconds >= 15){
    studyFocusClaimed = true;
    grantFocusBuff(STUDY_FOCUS_BUFF.sourceId, STUDY_FOCUS_BUFF.sourceName, STUDY_FOCUS_BUFF);
    const card = addReaderPoints(20, 'study');
    toast(`专注满 15 秒！获得 12 分钟【书香专注】(${STUDY_FOCUS_BUFF.summary}) · 读者证 +20 分（当前 ${card.points} 分）`);
    renderSheet();
   }else if(studyFocusClaimed && studySeconds > 15 && studySeconds % 30 === 0){
    grantFocusBuff(STUDY_FOCUS_BUFF.sourceId, STUDY_FOCUS_BUFF.sourceName, STUDY_FOCUS_BUFF);
    const card = addReaderPoints(5, 'study');
    toast(`持续深度自习 · 已续期 12 分钟【书香专注】· 读者证 +5 分（当前 ${card.points} 分）`);
    renderSheet();
   }
  }, 1000);
 }
 return true;
}

export function interactLibrarySpot(spotOrPlayer, deps = {}){
 let spot = null;
 if(spotOrPlayer && typeof spotOrPlayer.id === 'string'){
  spot = LIB_STATION_DEFS.find(s => s.id === spotOrPlayer.id);
 }
 if(!spot && spotOrPlayer && Number.isFinite(spotOrPlayer.x) && Number.isFinite(spotOrPlayer.z)){
  const found = librarySpotAt(spotOrPlayer);
  if(found) spot = LIB_STATION_DEFS.find(s => s.id === found.id);
 }
 if(!spot) return false;
 return openLibraryModal(spot, deps);
}

