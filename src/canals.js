// The roads and greenways share one metric polyline network.  Bridge and quay
// lengths are cut at real intersections, not according to the rendering tiles.
import {T,canvas,material,mats,box,plane,face,beam,post,quad,oval,strip,sim} from './gfx.js';
import {PI,TAU,seeded,clamp} from './layout.js';
import {bin,onRoad,d2,wet,siteAt,register,rivers,streets} from './town.js';
import {F,labelFace,atlas,nightPaint,lamp,sitBench} from './urbanPaint.js';
import {mainBridge} from './hongjiPlan.js';
import {renminDeck,registerDeck,archLight} from './bridgePlace.js';
import {willow} from './outdoors.js';
const cream='#e6e2d4',cool='#c6cfd0',bronze='#73746a',ash='#717c7d',azure='#68daf7',gold='#ffd690',rim='#424b4b';
const riverNames=['二卯酉河','疏港运河','马路河','阜裕河','团结河'];
const none={circle(){}};
export function canalPaint(){
 if(mats.quayRail)return;
 const a=material('quayRail',canvas(768,160,(g,w,h)=>{
  g.fillStyle='#696f70';g.fillRect(0,0,w,8);g.fillRect(0,142,w,9);
  for(let i=0;i<4;i++){
   let m=192*i;
   g.fillStyle='#a4aeaa';g.fillRect(m,8,7,134);g.fillRect(m+10,11,177,5);g.fillRect(m+10,132,177,5);
   g.fillStyle='#707e7c';
   for(let k=0;k<4;k++){let d=m+18+46*k;g.fillRect(d,13,5,122)}
   g.strokeStyle='#b1c0bd';g.lineWidth=7;
   g.beginPath();g.moveTo(m+29,74);g.lineTo(m+96,23);g.lineTo(m+162,74);g.lineTo(m+96,124);g.closePath();g.stroke();
   g.fillStyle='#ba9966';g.beginPath();g.arc(m+96,74,14,0,TAU);g.fill()
  }
 }),{shadow:true,alphaTest:.35,side:T.DoubleSide});
 const band=material('blueCarving',canvas(960,142,(g,w,h)=>{
  g.fillStyle='#a9c1c4';g.fillRect(0,0,w,h);
  g.fillStyle='#5f8188';g.fillRect(0,10,w,121);g.fillStyle='#8ebcc3';g.fillRect(0,17,w,107);
  for(let n=0;n<3;n++){
   let x=n*320;
   g.fillStyle='#626d69';g.fillRect(x,0,10,h);
   g.beginPath();g.moveTo(x+50,70);g.quadraticCurveTo(x+94,74,x+160,21);g.quadraticCurveTo(x+225,72,x+270,70);g.quadraticCurveTo(x+213,73,x+160,120);g.quadraticCurveTo(x+87,68,x+50,70);g.fill();
   g.fillStyle='#c3d4ca';g.beginPath();g.moveTo(x+120,68);g.lineTo(x+160,42);g.lineTo(x+202,68);g.lineTo(x+160,95);g.fill()
  }
 }),{side:T.DoubleSide,shadow:false});
 // The stone is neutral in daylight. Only the inserts pick up the river-blue LED light.
 const mix={value:0};band.userData.bright=mix;
 band.onBeforeCompile=s=>{
  s.uniforms.ledPower=mix;
  s.fragmentShader='uniform float ledPower;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
   'float motif=smoothstep(.12,.59,diffuseColor.b);',
   'outgoingLight+=vec3(.019,.806,1.79)*motif*ledPower;',
   '#include <opaque_fragment>'
  ].join('\n'))
 };
 nightPaint(material('canalLine',null,{shadow:false,side:T.DoubleSide}),2.2);
 nightPaint(atlas('riverPlate',[1,5,512,105],riverNames,(g,w,h,label)=>{
  g.fillStyle='#184955';g.fillRect(0,0,w,h);g.strokeStyle='#edd9aa';g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);
  g.fillStyle='#f7f3de';g.font='bold 60px '+F;g.fillText(label.split('').join(' '),w/2,h*.531)
 }),.49);
 material('canalShine',canvas(128,128,(g,w,h)=>{
  let d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,'#4eeeff00');d.addColorStop(.35,'#45dfff55');d.addColorStop(.5,'#15caffc4');d.addColorStop(.67,'#45ccf742');d.addColorStop(1,'#09bcff00');
  g.fillStyle=d;g.fillRect(0,0,w,h)
 }),{flat:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,shadow:false,wrap:false});
 material('rosetteGrass',canvas(256,256,(g,w,h)=>{
  const r=seeded(5301);for(let j=0;j<220;j++){
   let x=r()*w,y=.3*h+r()*h*.65;
   g.strokeStyle=r()<.38?'#a7b664':'#779547';g.lineWidth=2+r()*2;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+r()*17,181,x+(r()-.5)*50,y);g.stroke()
  }
 }),{side:T.DoubleSide,shadow:false,alphaTest:.24});
}
export function waterLights(){
 archLight();
 const f=sim.night?1:sim.sunset?.28:0;
 mats.blueCarving.userData.bright.value=f;mats.canalShine.opacity=.337*f;mats.canalShine.visible=f>0;
}
const crossed=(e,x,z,R=0)=>bin(x,z).rivers.some(q=>q!==e&&d2(q,x,z)<(q.w*.5+R)**2);
function vacant(p,r=1){
 if(p.x>2599&&p.x<2715&&p.z>817&&p.z<898||p.x>2710&&p.x<2887&&p.z>819&&p.z<839)return false;
 if(onRoad(p.x,p.z,r)||siteAt(p.x,p.z,r+.5)||wet(p.x,p.z,r))return false;
 const b=bin(p.x,p.z);
 if(b.buildings.some(o=>Math.abs(o.x-p.x)<o.w*.5+r&&Math.abs(o.z-p.z)<o.d*.5+r))return false;
 return !b.trees.some(o=>(o.x-p.x)**2+(o.z-p.z)**2<(o.r+r)**2)
}
function streetCrossings(e){
 const out=[];
 for(const q of streets){
  if(q.slip)continue;
  if(Math.abs(q.u*e.u+q.v*e.v)>.745)continue;
  const a=q.u*e.v-q.v*e.u,dx=e.a.x-q.a.x,dz=e.a.z-q.a.z;
  if(Math.abs(a)<.001)continue;
  const t=(dx*e.v-dz*e.u)/a,r=(dx*q.v-dz*q.u)/a;
  if(t<0||t>q.L||r<0||r>e.L)continue;
  if(!q.bridges)q.bridges=[];
  const desc={t,r,e,q,span:e.w/Math.abs(a),urban:e.w>=17&&e.name&&e.z> -3000};
  q.bridges.push(desc);out.push(desc);if(mainBridge(q,e))registerDeck(q,t,desc.span+3.94)
 }
 return out
}
function central(e){return e.name==='二卯酉河'||e.name==='马路河'}
function lit(e,p){return central(e)&&p.x>700&&p.x<4250&&p.z>-1420}
export function plantBanks(entry){
 canalPaint();
 for(const [i,e] of rivers.entries()){
  let r=seeded(919431+i*912);
  e.bridges=streetCrossings(e);
  if(!e.name&&e.w<16)continue;
  for(let s of [-1,1]){
   let step=central(e)?17.8:e.w>23?23.44:28.55;
   for(let d=8.4+r()*5.2,j=0;d<e.L-6;d+=step+r()*1.87,j++){
    let q=e.point(d,s*(e.w*.5+5.6+r()*1.334));
    if(!vacant(q,2.09))continue;
    const H=6.95+r()*3.4,R=2.79+r()*1.2;
    const kind=central(e)&&j%5!==0?'weeping':'crown';
    entry(q.x,q.z).trees.push({...q,h:H,u:R,a:r()*PI,color:'#e5e9ac',kind,park:true,r:.21});
    register('trees',{...q,r:.212},q.x,q.z,1.24,1.24);
   }
  }
 }
}
export function bankTree(o){
 if(o.kind!=='weeping')return false;
 willow(none,o.x,o.z,o.h,o.u);return true
}
function quay(e,s,l,h,litUp){
 const a=-e.angle,w=e.w*.5,mid=(l+h)*.5,p=e.point(mid,s*(w+.13)),L=h-l;
 const A=(d,u,y)=>{let q=e.point(d,s*(w+u));return [q.x,y,q.z]};
 const tile=(t,y,dep,col,mat,rep=0)=>{let f=e.point(mid,s*(w+t));plane(f.x,y,f.z,L+.005,dep,col,mat,rep,e.angle)};
 tile(2.27,.004,4.524,'#e9e2d9','walk',3.9);tile(4.46,.012,.22,'#ae9981','slate',1.42);
 tile(.42,.012,.85,'#b9b19c','slate',2.05);
 // Continuous open ironwork is a cutout with geometric cap rail and piers.
 face(p.x,.655,p.z,L,.819,litUp?'#d2e5ec':'#cccecb','quayRail',a,Math.max(1,Math.round(L/4.12)));
 beam(A(l,.13,1.082),A(h,.13,1.082),.054,.054,litUp?'#a6c5cb':'#c1c3b7','solid',5);
 face(p.x,.159,p.z,L,.286,'#b6baba',litUp?'blueCarving':'two',a,Math.max(1,Math.round(L/2.9)));
 tile(.16,.286,.325,'#d9d5c6','base');
 const count=Math.ceil(L/5.1);
 for(let j=0;j<count;j++){
  let q=e.point(l+L*j/count,s*(w+.144));
  box(q.x,.558,q.z,.241,1.093,.239,'#969d99','fine');
  box(q.x,1.123,q.z,.315,.097,.306,litUp?'#fff0b4':'#d4cbb8',litUp?'litDecor':'fine');
 }
 if(!litUp)return;
 const c=e.point(mid,s*(w-.015));face(c.x,.261,c.z,L,.062,azure,'canalLine',a);
 tile(.914,.063,4.427,'#fff','canalShine');
}
export function waterfront({start:l,end:h,e}){
 // The tributary centreline starts mid-river; the paving of its banks
 // starts at the actual confluence. Don't project twin paths over water.
 if(e.a.x===2817.8&&e.a.z===851){l=Math.max(l,22);if(h<=l)return}
 // The broad eastern channel, island and promenades are built from the
 // pond rings. The generic narrow canal must end at the two join lines.
 if(e.a.x===6549.5&&e.a.z===-664.6&&e.b.x===6517.6){
  const a=(132-e.a.z)/e.v,b=(821-e.a.z)/e.v;
  if(l>=a&&h<=b)return;
  if(l<a&&h>a)h=a;else if(l<b&&h>b)l=b
 }
 const mid=(l+h)*.5,m=e.point(mid),a=e.angle;
 const w=e.w*.5;
 plane(m.x,-.021,m.z,h-l+.5,e.w+2.02,'#94a990','slate',5.8,a);
 plane(m.x,-.009,m.z,h-l+.493,e.w,'#fff','water',0,a);
 const bright=lit(e,m),isTown=!!e.name&&e.z>-2860&&!(e.name==='团结河'&&m.z< -1640);
 for(const s of [-1,1]){
  let p=e.point(mid,s*(w+.735));
  if(e.earthBank)plane(p.x,-.002,p.z,h-l+.384,1.47,'#b1ad79','chBed',2.87,a);
  else plane(p.x,-.002,p.z,h-l+.384,1.47,'#c8ba98','slate',2.14,a);
  if(isTown){
   const n=Math.ceil((h-l)/2.22);
   let q0=null;
   for(let i=0;i<=n;i++){
    let pos=l+(h-l)*i/n,t=e.point(pos+(h-l)*.5/n,s*(w+.38));
    const ok=i<n&&!(Math.abs(t.x-2706.65)<4.13&&t.z>819&&t.z<880)&&!onRoad(t.x,t.z,5.72)&&!crossed(e,t.x,t.z,1.4)&&!siteAt(t.x,t.z,2.11);
    if(ok){if(q0===null)q0=pos}
    else if(q0!==null){if(pos-q0>2.85)quay(e,s,q0,pos,bright);q0=null}
   }
   if(bright){
    for(let d=l+13,j=0;d<h-8;d+=27.5,j++){
     let q=e.point(d,s*(w+4.26));
     if(!vacant(q,.42))continue;
     const yaw=Math.atan2(e.v*s,-e.u*s);
     lamp(q.x,q.z,5.232,yaw);
     if(j%2===1){
      const b=e.point(d-3.206,s*(w+3.936));if(vacant(b,1.116))sitBench(b.x,b.z,yaw)
     }
    }
   }
  }
  // Floating gardens along the eastern reaches, rushes on narrower creeks.
  let r=seeded(182238+~~Math.abs(m.x*3874+s*m.z*349));
  if(e.w>=13&&(!isTown||r()>.42)){
   for(let d=l+7;d<h-4;d+=7.98+r()*11){
    let p=e.point(d,s*(w-.98-r()*.73));
    if(onRoad(p.x,p.z,9.7)||siteAt(p.x,p.z,7)||crossed(e,p.x,p.z,4))continue;
    if(isTown&&r()>.66)continue;
    let len=2.29+r()*3.77;
    if(isTown)plane(p.x,.017,p.z,len,1.523,'#87ae68','hedge',2.316,a);
    for(let j=0;j<3;j++){
     let q=e.point(d+(j-1)*len*.288,s*(w-1.39+(r()-.5)*.884)),H=.319+r()*.618;
     face(q.x,H*.49,q.z,len*.51,H,'#c2dc8d','rosetteGrass',-a+r()*.523-.26)
    }
   }
  }
 }
}
function arch(q,t,offset,L,y){
 const P=(u,h=0)=>{const a=q.point(t+(u-.5)*L,offset);return [a.x,y+h,a.z]};
 const point=u=>P(u,.454+5.3*(1-(2*u-1)**2));
 for(let i=0;i<28;i++){
  const f=i/28,g=(i+1)/28;
  beam(point(f),point(g),.235,.235,'#fbf8e8','solid',7);
  if(i>1&&i<27&&i%2===0)beam(P(f,.6),point(f),.056,.056,'#c7c7be','solid',5)
 }
}
export function bridgework(q,l,h){
 if(!q.bridges||q.kind==='service'||q.index===1251||q.index===1268)return; // these sites have measured openwork and their own spans
 for(const b of q.bridges){
  if(q.a.i===807&&q.b.i===805)continue; // custom low rail at Yinxing south gate
  const {t,e,span,urban}=b;if(t<l||t>=h)continue;
  if(mainBridge(q,e)){renminDeck(q,t,span+3.94);continue}
  const L=span+3.8,t0=t-L*.5,t1=t+L*.5,a=-q.angle,blue=lit(e,q.point(t));
  for(let s of [-1,1]){
   if(q.westRail||q.controlled===117&&s<0)continue;
   const off=s*(q.w*.5+q.profile.sidewalk-.164),c=q.point(t,off);
   const at=(d,y,ext=0)=>{const p=q.point(d,off+s*ext);return [p.x,y,p.z]};
   const n=Math.ceil(L/3.79);
   for(let j=0;j<n;j++){
    const u=t0+L*j/n,v=t0+L*(j+1)/n;
    let f=at(u,.673),m=at((u+v)*.5,.62);
    box(f[0],.622,f[2],.342,1.226,.334,cream);
    box(f[0],1.238,f[2],.427,.119,.429,blue?gold:cream,blue?'litDecor':'solid');
    face(m[0],.866,m[2],v-u,.526,urban?'#d9dbd3':'#ccd2d3','quayRail',a);
    face(m[0],.335,m[2],v-u,.628,'#fbfaf3',blue?'blueCarving':'two',a)
   }
   let end=at(t1,0);
   box(end[0],.623,end[2],.348,1.231,.346,cream);
   for(const y of [.657,1.146])beam(at(t0,y),at(t1,y),.078,.078,cream,'solid',7);
   if(blue){
    for(let side of [-.074,.074])beam(at(t0,.621,side),at(t1,.621,side),.041,.041,azure,'canalLine',5);
    let p=q.point(t,off-s*1.05);plane(p.x,.077,p.z,L,5.8,'#fff','canalShine',0,q.angle)
   }
   if(e.name==='二卯酉河'&&q.x>3220&&q.x<4600&&q.w>14)arch(q,t,off,L,0);
   if(e.name&&riverNames.includes(e.name)&&q.w>=12){
    let pos=at(t0+2.1,.82,-.195);
    labelFace('riverPlate',e.name,pos[0],.918,pos[2],2.34,.477,a+(s===1?PI:0));
    if(blue)for(let i of [-1,1]){
     let u=at(t+L*.47*i,0);
     box(u[0],.828,u[2],.675,1.619,.66,'#c8c4b1');
     box(u[0],1.689,u[2],.61,.162,.599,gold,'litDecor');
     box(u[0],1.797,u[2],.711,.076,.69,'#887c6d')
    }
   }
  }
 }
}
