// The roof mask curves around an open court, ending beside the museum.
// The three programmes are documented; bays, stair runs and rooms are an
// explicit game interpretation, not a survey of the inside of the building.
import {T,PI,box,quad,beam,post,plane,face,strip,oval,ring,ao,sign,railing,stair,clamp,inPoly,labelFace,seeded} from './siteKit.js';
import {poly} from './gfx.js';
import {planar,parked,bikeRow} from './streetLife.js';
import {livingTree} from './foliage.js';
import {topiary} from './gardenBeds.js';
import {eastPaint,eastCivicPaint} from './eastPaint.js';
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
function table(k,x,z,y,i,electronic=false){
 k.wall(x,z,3.25,2.53,y+1.14,y-.015);
 box(x,y+.753,z,3.24,.094,1.33,'#c7a278');
 for(let s of [-1,1]){
  box(x+s*1.42,y+.375,z,.104,.748,1.13,'#8d7152','fine');
  for(let t of [-1,1]){
   const X=x+s*.788,Z=z+t*.939;
   box(X,y+.439,Z,.523,.085,.51,'#758c87','fine');
   box(X,y+.726,Z+t*.223,.553,.391,.072,'#68837f','fine');
   for(let d of [-1,1])box(X+d*.189,y+.215,Z,.046,.431,.38,'#535e5e','fine');
   if(electronic){
    box(X,y+1.126,z+t*.187,.662,.421,.061,'#333c42','fine');
    face(X,y+1.13,z+t*.222,.615,.367,'#648c99','litDecor',t>0?0:PI);
    box(X,y+.883,z+t*.183,.07,.174,.113,'#394345','fine');
    box(X,y+.815,z+t*.49,.517,.022,.187,'#3b484f','fine')
   }else if((i+s+2*t+9)%3!==0){
    const a=(i+s+t)*.083,xx=u=>X+Math.cos(a)*u,zz=u=>z+t*.39+Math.sin(a)*u;
    box(X,y+.82,z+t*.39,.456,.029,.302,'#90694a','fine');
    const Q=[[-.218,.142],[.218,.142],[.218,-.142],[-.218,-.142]].map(([u,v])=>[xx(u)-v*Math.sin(a),y+.838,zz(u)+v*Math.cos(a)]);
    const id=(i+(s>0?1:0)+4)%4,l=(id%2)*.5+.006,b=.5-.5*~~(id/2)+.006;
    quad(Q,'#fff','eastPages',[l,b,l+.488,b,l+.488,b+.488,l,b+.488])
   }
  }
 }
 if(!electronic){
  post(x,z,y+.781,.57,.029,'#927954','fine',6);
  box(x,y+1.34,z,1.89,.087,.14,'#83694e','fine');
  box(x,y+1.292,z,1.82,.027,.128,'#fff3cb','litDecor')
 }
 ao(x,z,5.47,4.01,y+.008)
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
  k.name('大丰图书馆 · '+rooms[i]+'（示意）',x,z,i===2?44:28,i===3?84:i===1?34:28,y)
 }
 k.detail(18,-41,y+1.79,88,6.5,()=>{
  for(let i=0;i<3;i++){
   const z=-10.9-i*4.71;
   table(k,8.75,z,y,i,pc);if(i!==2)shelf(k,-3.69,z-.2,y,i+j*2,j===0)
  }
  for(let i=0;i<6;i++){
   const z=-29.47-i*5.1;
   shelf(k,-10.06,z,y,i+j,j===0);if(i%2===0)shelf(k,-4.6,z,y,i+2*j,j===0);
   table(k,5.6,z+.65,y,i+4,pc)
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
  const label=['1F · 报刊 / 亲子少儿','2F · 自习 / 综合阅览','3F · 电子 / 地方文献'][2-i];
  sign(label,x,y+2.37-i*.486,-6.52,4.41,.473,0,{bg:j===2-i?'#956f44':'#345456',fg:'#fff6e7'})
 }
 box(x,y+1.8,-6.581,4.54,1.79,.092,ink);k.wall(x,-6.581,4.54,.094,y+2.7,y+.9);
 for(let X of [x-1.99,x+1.99])post(X,-6.58,y,.97,.046,ink,'fine',6);
 k.name('大丰图书馆 · '+(j+1)+' 层（示意）',22,-38,95,118,y);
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
 k.name('大丰图书馆 · 内庭（示意）',25,-24,21.4,57,0);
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
 eastPaint();eastCivicPaint();shell(k);court(k);square(k);museum(k);bookstore(k);
 portal(k);
 for(let j=0;j<3;j++)reading(k,j);
 k.mark('图书馆 · 读者服务',.35,-2.47,.864,.056,B);
 k.mark('图书馆 · 亲子少儿',.09,-39.02,-.712,-.098,B);
 k.mark('图书馆 · 二楼阅览',-.36,-25.52,-.04,-.012,B+H);
 k.mark('图书馆 · 自习室',52.1,-36.11,-1.016,-.074,B+H);
 k.mark('图书馆 · 三楼电子阅览',.44,-18.55,.561,-.034,B+2*H);
 k.mark('图书馆 · 地方文献',.18,-42.01,-.463,-.033,B+2*H);
}
