import {PI,TAU,between,choose,rand,seeded,hedges,trees,block,disk,inBox,pools,inPoly,footprints,streets} from './layout.js';
import {T,canvas,material,mats,scene,box,beam,post,face,quad,shade,plane,ao,oval,strip} from './gfx.js';
import {boughs,installHedge,stemFoot,treeWell} from './foliage.js';
import {gardenPaint,clipPlanting,topiary,gardenFrame} from './gardenBeds.js';
const palette=['#d2eb97','#c2e099','#d3e697','#e8ed99','#bedca0','#dcf1a6','#bad6ac'];
const treeGrid=new Set();
export const breeze={value:0};
function leafCard(seed,slender,plum=false){
 const r=seeded(seed);
 return canvas(512,512,(g,w,h)=>{
  const clusters=[];
  for(let j=0;j<46;j++){
   let a=r()*TAU,k=Math.sqrt(r()),x=256+Math.cos(a)*k*173,y=255+Math.sin(a)*k*179;
   clusters.push({x,y,s:42+r()*39,lit:r()*.27+.65+(255-y)/665})
  }
  clusters.sort((a,b)=>a.lit-b.lit);
  for(let cl of clusters){
   let {x,y,s,lit}=cl;
   g.strokeStyle='#514d2b';g.lineWidth=2.8;g.beginPath();g.moveTo(255,295);g.quadraticCurveTo(x*.55+109,y*.33+225,x,y);g.stroke();
   for(let j=0;j<33;j++){
    let a=r()*TAU,k=Math.sqrt(r()),p=x+Math.cos(a)*k*s,q=y+Math.sin(a)*k*s*.91;
    let lum=(lit*.9+(y-q)/s*.28+r()*.25)*.98;
    const size=4+5.6*r();
    for(let i=0;i<9;i++){
     let aa=r()*TAU,radius=r()*size*1.87;
     const X=p+Math.sin(aa)*radius,Y=q+Math.cos(aa)*radius;
     const l=lum*(.7+r()*.46),z=slender?1.8:1;
     g.fillStyle='rgb('+~~(118*l*l)+','+~~(159*l)+','+~~(67*l)+')';
     if(plum)g.fillStyle='rgb('+~~(124*l*l)+','+~~(55*l)+','+~~(76*l)+')';
     let dx=Math.cos(aa)*size*z,dy=Math.sin(aa)*size*z;
     g.beginPath();g.moveTo(X-dx,Y-dy);g.quadraticCurveTo(X-dy*.91/z,Y+dx*.91/z,X+dx,Y+dy);g.quadraticCurveTo(X+dy*.81/z,Y-dx*.81/z,X-dx,Y-dy);g.fill()
    }
   }
  }
 })
}
export function plantsInit(){
 installHedge();
 for(let [id,sd] of [['leaf',8801],['leaf2',45677],['plum',2375],['willow',1007]]){
  const m=material(id,id==='willow'?boughs.drape:id==='plum'?leafCard(sd,false,true):id==='leaf'?boughs.full:boughs.tips,{side:T.DoubleSide,alphaTest:id==='willow'?.235:.341,shadow:true,scale:id==='willow'?1.482:1.18,wrap:false});
  m.onBeforeCompile=s=>{
   s.uniforms.breeze=breeze;
   const flex=id==='willow'?'(.135*pow(1.-uv.y,1.43))':'smoothstep(.2,5.8,position.y)*(.023+.055*uv.y)';
   s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat leafy='+flex+'; transformed.x += leafy*(sin(breeze*1.54+position.z*.355+position.x*.31)+.24*sin(breeze*3.47+position.y*1.61));transformed.z+=leafy*.51*cos(position.y*.692+position.z*.62+breeze*1.39);');
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;');
  };
  m.customProgramCacheKey=()=>id==='willow'?'weeping-branches':'canopy-wind';
 }
 // Keep conifers evergreen instead of swapping them to a deciduous twig map.
 const conifer=material('cedar',mats.leaf2.map,{side:T.DoubleSide,alphaTest:.42,shadow:true,scale:1.17,wrap:false});
 conifer.onBeforeCompile=mats.leaf2.onBeforeCompile;conifer.customProgramCacheKey=()=> 'cedar-wind';
 gardenPaint(breeze)
}
function card(x,y,z,w,h,angle,tilt,c,variant='leaf',lean=0){
 const X=Math.cos(angle)*w/2,Z=-Math.sin(angle)*w/2;
 const a=Math.sin(angle)*Math.sin(tilt)*h/2,b=Math.cos(angle)*Math.sin(tilt)*h/2,Y=Math.cos(tilt)*h/2;
 const N=(p,q)=>[Math.sin(angle)*.39+p*Math.cos(angle)*.53,.76+q*.17,Math.cos(angle)*.39-p*Math.sin(angle)*.53];
 quad([[x-X-a,y-Y-lean,z-Z-b],[x+X-a,y-Y+lean,z+Z-b],[x+X+a,y+Y+lean,z+Z+b],[x-X+a,y+Y-lean,z-Z+b]],
 [shade(c,.57),shade(c,.64),shade(c,1.24),shade(c,1.07)],variant,undefined,[N(-1,-1),N(1,-1),N(1,1),N(-1,1)])
}
// Hanging growth arches out of a limb, turns under its own weight, then
// falls almost vertically. Root position stays fixed while the tips sway.
// The root of both the scanned leaf map and the winter map is at (½,1).
function pendulous(root,w,L,a,side,c){
 const sn=Math.sin(a),cs=Math.cos(a);
 const elbow=.111+Math.min(.307,L*.052),sweep=side*w*.177;
 const row=t=>{
  const fall=Math.min(1,t*4),out=elbow*fall*(2-fall)-.12*t*t;
  const u=sweep*t+.052*side*Math.sin(t*4.14),y=root[1]-L*t;
  const x=root[0]+out*cs+u*sn,z=root[2]+out*sn-u*cs;
  const r=w*(.447+.089*t),tip=side*t*w*.076;
  return [[x-sn*r,y-tip,z+cs*r],[x+sn*r,y+tip,z-cs*r]]
 };
 const normal=(s,t)=>[cs*.64+sn*s*.23,.32+.57*(1-t),sn*.64-cs*s*.23];
 const bands=[0,.19,.54,1],tint=[.87,1.067,.91,.717];
 let last=row(0);
 for(let j=1;j<bands.length;j++){
  const lo=bands[j-1],hi=bands[j],next=row(hi);
  quad([next[0],next[1],last[1],last[0]],
   [shade(c,tint[j]),shade(c,tint[j]*.943),shade(c,tint[j-1]*.942),shade(c,tint[j-1])],
   'willow',[0,1-hi,1,1-hi,1,1-lo,0,1-lo],
   [normal(-1,hi),normal(1,hi),normal(1,lo),normal(-1,lo)]);
  last=next
 }
}
export function tree(x,z,h=8,r=3.4,kind='broad',detail=1){
 const bough=(...args)=>{if(kind==='plum'){args[8]='plum';args[7]='#f7dae9'}card(...args)};
 const high=kind==='poplar',willow=kind==='willow',pine=kind==='cedar',distant=detail===0;
 let c=high?choose(['#d4ec92','#e3ed9a','#c9df98']):pine?'#9ec69f':choose(palette),phase=rand()*TAU;
 const key=Math.round(x*2)+'-'+Math.round(z*2);if(treeGrid.has(key))return;treeGrid.add(key);
 const trunk=Math.max(.095,Math.min(.37,h*(pine?.019:.0225))),h0=h*(willow?.46:high?.48:.53);
 const xt=x+between(-.2,.2),zt=z+between(-.22,.22);
 if(x>-361&&x<122&&z>-388&&z<21){disk(x,z,trunk*1.13);trees.push([x,z,r])}
 if(!distant){
  stemFoot(x,z,.018,xt-x,zt-z,h0,trunk,8,.51);
  // These trunks already stood on the narrow tiled promenade. Keep its
  // through width clear; the little stone planting collar is flush.
  if(willow&&z===-7&&x<=-30)treeWell(x,z,.022,0,1.076);
  ao(x,z,2.55*r,2.25*r,.073);ao(x,z,1.65,1.53,.075)
 }else{
  beam([x,-.064,z],[xt,h0,zt],trunk,trunk*.51,'#eee6d7','bark',5);
  if(kind!=='skyline')ao(x,z,r*2,r*2,.073)
 }
 if(pine){
  for(let j=0;j<5;j++){
   let rad=r*(1-.171*j);
   for(let i=0;i<3;i++)bough(x,h*(.32+.139*j),z,rad*2.43,h*.39,phase+i*1.047,.06,shade(c,.86+j*.065),'cedar')
  }
  return
 }
 const l=high?3:distant?3:detail===2?9:6;
 const cy=h*(high?.62:.70);
 if(!distant&&!high){
  for(let j=0;j<l;j++){
   const a=phase+j*2.4,di=between(.44,.78)*r,ex=x+Math.cos(a)*di,ez=z+Math.sin(a)*di,k=between(-.107,.112);
   const ey=h*(.64+k),iy=h0*(.55+(j%3)*.1);
   const mid=[(ex+x)*.5+Math.sin(a)*.145,iy+(ey-iy)*.31,(ez+z)*.5-Math.cos(a)*.139];
   beam([x+(xt-x)*iy/h0,iy,z+(zt-z)*iy/h0],mid,trunk*.53,trunk*.31,'#ddd5c8','bark',5);
   beam(mid,[ex,ey,ez],trunk*.32,.028,'#d7d2c3','bark',5);
   const rad=between(.99,1.49)*r;
   bough(ex,ey,ez,rad,rad*between(.77,1.13),a+.2,between(-.58,.38),shade(c,between(.74,1.07)),j%2?'leaf':'leaf2',between(-.37,.33));
   if(detail===2){
    const tip=[ex+Math.sin(a)*r*.352,ey+(j%3-1)*h*.117,ez-Math.cos(a)*r*.373];
    beam(mid,tip,trunk*.233,.015,'#d4c4b5','bark',4);
    bough(...tip,rad*.89,rad*.827,a+1.687,.318,shade(c,.964),'leaf2')
   }
  }
 }
 let n=distant?3:high?4:5;
 for(let j=0;j<n;j++){
  bough(xt,cy+(j%2)*h*.035,zt,r*between(1.93,2.37),h*(high?.93:distant?.76:.63),phase+j*PI/n,(j%2-.5)*.35,shade(c,between(.86,1.15)),j%2?'leaf2':'leaf')
 }
 if(!distant&&!high){
  bough(x,cy+h*.17,z,r*1.69,r*1.47,phase+.9,1.22,shade(c,1.1),'leaf');
  bough(x,cy+h*.04,z,r*1.97,r*1.86,phase-.4,-1.19,c,'leaf2')
 }
 if(willow){
  const loose=seeded(((x*1511+z*3537)|0)^2324745);
  // A small set of connected upper scaffold branches supports families of
  // shoots. Do not change the global seed stream: it also locates other trees.
  const limbs=[];
  for(let i=0;i<8;i++){
   const a=phase+i*TAU/8+(loose()-.5)*.31;
   const di=r*(.384+.232*loose());
   const origin=[xt,h0,zt],u=Math.cos(a),v=Math.sin(a);
   const bend=[xt+di*u*.64,h*(.536+.117*loose()),zt+di*v*.63];
   const p=[xt+di*u,h*(.663+.111*loose()),zt+di*v];
   beam(origin,bend,trunk*.352,trunk*.206,'#b9a791','bark',5);
   beam(bend,p,trunk*.21,trunk*.131,'#b09f88','bark',4);
   limbs.push(p)
  }
  for(let j=0;j<26;j++){
   const a=phase+j*2.4,di=between(.683,1.003)*r;
   const w=between(.68,1.49),length=h*between(.35,.678),c=shade('#cfedb3',between(.66,1.173));
   const p=limbs[Math.round(j*2.4*8/TAU)%8],u=Math.cos(a),v=Math.sin(a);
   const root=[x+u*di,h*(.573+loose()*.239),z+v*di];
   const elbow=[root[0]*.608+p[0]*.392,(p[1]+root[1])*.5+.17+loose()*.391,p[2]*.392+root[2]*.608];
   beam(p,elbow,trunk*.156,.022,'#a39882','bark',4);
   beam(elbow,root,.025,.012,'#a39882','bark',3);
   const len=Math.min(root[1]-.61-loose()*.34,length);
   pendulous(root,w*1.296,len,a+(loose()-.5)*.968,j%2===1?1:-1,c);
   if(j%3!==1){
    const shoot=[elbow[0]+v*(loose()-.5)*.773,elbow[1]+(loose()-.5)*.67,elbow[2]-u*(loose()-.5)*.833];
    beam(elbow,shoot,.019,.009,'#a39882','bark',3);
    pendulous(shoot,w*1.103,Math.min(shoot[1]-.91,len*(.47+loose()*.481)),a+1.172,j%2===1?-1:1,shade(c,.933))
   }
  }
 }
}
export function shrub(x,z,r=.86,h=r*1.55,color=null){
 let c=color||choose(['#d6ef95','#b5de72','#c3e886','#9dd68c','#c5db79']);
 topiary(x,z,r,h,c,rand()*PI)
}
export function hedge(x,z,w,d,h=.72,c='#c4da99',solid=true){
 clipPlanting(x,z,w,d,h,c,!solid);
 hedges.push([x,z,w,d]);
 if(solid)block(x,z,w,d,h+.09)
}
export function bed(x,z,w,d,c='#d8e897',flowers=false){
 gardenFrame(x,z,w,d);block(x,z,w+.36,d+.36,.73);
 clipPlanting(x,z,w-.1,d-.1,.63,c,true,flowers);
 hedges.push([x,z,w-.1,d-.1])
}
export const streetLamps=[];
export function light(x,z,h=5.4,globe=false){
 // Test the final rounded shoreline before emitting geometry or a collider.
 if(pools.some(p=>inPoly(x,z,p)))return;
 streetLamps.push([x,z,h,globe]);
 post(x,z,.0,.66,.145,'#50636b','solid',8);post(x,z,.58,h-.58,.077,'#617b82','solid',8);
 if(globe){
  for(let i=0;i<5;i++){
   let a=i*TAU/5,u=Math.cos(a),v=Math.sin(a);
   beam([x,h-.46,z],[x+.71*u,h+.175,z+.71*v],.043,.041,'#859092','fine',6);
   box(x+.71*u,h+.29,z+.71*v,.32,.28,.32,'#fffae4','glow')
  }
  post(x,z,h-.16,.61,.065,'#8b9196','fine');box(x,h+.59,z,.38,.37,.38,'#fff8da','glow');
 }else{
  box(x,h-.13,z,.41,.078,.41,'#405a61');
  box(x,h+.124,z,.325,.45,.325,'#f4f1db','glow');box(x,h+.39,z,.514,.097,.514,'#495e61');
  for(let a of [-1,1])for(let b of [-1,1])box(x+a*.164,h+.12,z+b*.164,.026,.51,.026,'#405260','fine')
 }
 disk(x,z,.13)
}
export function bench(x,z,angle=0){
 const u=Math.cos(angle),v=Math.sin(angle);
 // A repeated park prop must clear the actual waterline, including the
 // corners of its seat and its two feet, not just its origin.
 for(const a of [-1.06,0,1.06])for(const b of [-.34,0,.34])
  if(pools.some(p=>inPoly(x+a*u-b*v,z+a*v+b*u,p)))return;
 const A=(a,b,h)=>[x+a*u-b*v,h,z+a*v+b*u];
 for(let i=0;i<5;i++){
  let [X,Y,Z]=A(0,-.24+.12*i,.52);
  if(Math.abs(u)>.9)box(X,Y,Z,2.12,.083,.105,'#b07840');else box(X,Y,Z,.105,.083,2.12,'#b07840')
 }
 for(let i of [-1,1]){
  let a=A(i*.79,-.25,.0),b=A(i*.79,-.25,.98);beam(a,b,.051,.05,'#425858','solid',6);
  beam(A(i*.79,.22,.04),A(i*.79,.22,.52),.053,.05,'#425858','solid',6);
  beam(A(i*.79,-.3,.42),A(i*.79,.30,.42),.055,.055,'#435555','fine',6)
 }
 for(let h of [.73,.9])beam(A(-1.04,-.26,h),A(1.04,-.26,h),.091,.091,'#a7643b','solid',5);
 block(x,z,Math.abs(u)>0.8?2.12:.68,Math.abs(u)>0.8?.68:2.12,1.02);ao(x,z,3.3,1.75)
}
export function landscaping(){
 const bGreen='#bde187';
 for(let z of [-13.85,-34.15]){
  bed(0,z,3.35,z===-13.85?10.45:23.34,bGreen,true);
  for(let i=0;i<(z===-13.85?2:4);i++)shrub(0,z+(i-(z===-13.85?.5:1.5))*5.18,.8,1.46)
 }
 for(let s of [-1,1]){
  // Tall trees frame, rather than obscure, the front elevation.
  for(let j=0;j<6;j++){
   let z=-9.8-j*7.61,x=s*(21.3+Math.max(0,j-3)*3.2);
   tree(x,z,between(6.8,9.6),between(2.62,3.59),j%3===2?'poplar':'broad',2);
   if(j%2===0)light(s*16.86,z,5.65);
   if(j!==3)hedge(s*(18.85+Math.max(0,j-3)*2.9),z,1.15,5.34,.74,'#cde289')
  }
  for(let j=0;j<3;j++){
   const X=s*(27.8+j*5.75),z=-51-j*5.85;
   bed(X,z,6.18,4.48,j%2?'#aec965':'#e4e687',j===1);
   shrub(X,z,1.1,1.84)
  }
  for(let j=0;j<4;j++){
   let X=s*(33+j*6.14),z=-41-j*5.82;
   if(X<0&&j>0)continue;
   tree(X,z,5.3,2.15,'broad',2);bench(X-s*2.42,z,PI/2)
  }
  for(let j=0;j<3;j++){
   let x=s*(25.1+j*9.1),z=-109.7-j*1.2;
   bed(x,z,6.17,2.46,'#badc8a',true);shrub(x,z,1.16,2.33);
  }
  for(let i=0;i<2;i++){
   const x=s*(19.4+i*5.95);
   shrub(x,-131,1.77,3.32);shrub(x+s*2.3,-131.3,1.19,2.14);
   bed(x,-131,5.5,4.3,'#bdd888',false)
  }
  for(let z of [-45,-98,-198,-235,-307])light(s*(z===-98?36:19),z,z===-98?9.2:6.5,true);
 
  for(let z of [-205,-228,-310])for(let i=0;i<5;i++){
   let x=s*(24+i*14.74);if(z!==-310&&Math.abs(x)<54)continue;tree(x,z,between(6.4,9.5),between(2.6,3.5),'broad',1)
  }
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   let x=s*(39.5+i*20),z=-197.7-j*17.65;if(i===0)continue;
   if(j===1)bench(x,z,0)
  }
 }

 for(let x of [-105,-93,-77,-55,-33]){tree(x,-7,between(7.5,10.9),3.86,'willow',1)}
 for(let [x,z] of [[-31,-20],[-29,-46],[-58.8,-67],[-78,-69],[-105,-67],[-149,-74],[-160,-51],[-162,-35],[-151,-10],[-136,-190],[-115,-346],[-75,-325],[33,-310],[78,-318]]){
  if(!pools.some(p=>inPoly(x,z,p)))tree(x,z,between(7.4,10.15),between(3.24,4.9),'willow',2)
 }
 for(let [x,z,w,d]of [[68,-36,42,24],[-72,-211,52,19],[72,-212,52,21],[-226,-218,15,21],[-66,-314,73,7],[44,-308,46,8],[-89,-70,20,4],[-208,-266,32,9]]){
  for(let j=0;j<13;j++){
   let X=x+between(-.49,.49)*w,Z=z+between(-.49,.49)*d;
   if(j<6)tree(X,Z,between(4.2,8),between(1.58,3.35),j===3?'cedar':'broad',1);
   else shrub(X,Z,between(.7,1.48),between(1.2,2.3))
  }
 }
 for(let x of [111,-350,-160,-108,-265,92]){
  for(let z=-12;z>-379;z-=between(7.1,10.2)){
   let X=x+between(-1.5,1.5);
   if(x===-265)X=-258.26+between(-.32,.32);
   if((x===-265&&Array.from({length:6},(_,k)=>-225.5-k*26.95).some(v=>Math.abs(z-v)<3.95))||streets.some(e=>inBox(X,z,...e,1))||footprints.some(e=>inBox(X,z,e.x,e.z,e.w,e.d,1.2))||pools.some(p=>inPoly(X,z,p)))continue;
   if(x===92&&z>-120||x===-265&&z>-194||x===-265&&z< -245&&z> -291)continue;
   tree(X,z,between(7.18,12),between(2.35,4.15),rand()>.46?'broad':'poplar',x===-108||x===92?1:0)
  }
 }
 for(let z of [-382,-5])for(let x=-350;x<119;x+=between(5,8.6)){
  if(z===-5&&x>-162&&x<35)continue;
  tree(x,z+between(-1.9,1.9),between(6,12),between(2.62,5.4),rand()>.4?'broad':'cedar',0)
 }
 for(let z=-22;z>=-374;z-=26){for(let x of [-112.4,96,-174.8])light(x,z,5.53)}
 for(let x=-319;x<112;x+=21.5){if(x<-36||x>38)light(x,-185,5.76)}
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){let x=s*(21.6+j*9.72),z=12.74+j*.8;bed(x,z,3.25,3.21,'#c3da8c',true);tree(x,z,11.54+j*.45,4.55+j*.42,'broad',2)}
 }
 for(let x=-56;x<60;x+=11.33){
  if(Math.abs(x)<29.8)continue;
  tree(x,4.55,between(7.6,11.2),between(3.1,4.13),'broad',2);shrub(x-2.5,3,1.25,1.67)
 }
 for(let [x,z]of [[-16.7,-29],[15.64,-33],[64,-22],[44,-48],[-63,-70],[-95,-72],[71,-61],[-60,-303],[55,-304],[-132,-161],[-125,-122],[-81,-211],[60,-218],[-47,-214],[-254,-197],[-222,-187]]){
  bench(x,z,Math.abs(x)<24?PI/2:0)
 }
}
