// Sites named in the 2015 Yancheng yearbook. The paving, lamp housings,
// plants and small-scale arrangement are our interpretation, not a survey.
import {T,sim,mats,material,canvas,grain,beam,post,plane,oval,ring,shade,PI,TAU,seeded,nightPaint} from './siteKit.js';
import {nearPath} from './outdoors.js';
import {sedge,lotusBatch,flock} from './blueHours.js';
function brass(){
 if(mats.yxLeaf)return;
 const r=seeded(41703);
 material('yxLeaf',canvas(1024,1024,(g,w,h)=>{
  g.translate(w*.5,h*.5);g.fillStyle='#ab7452';g.fillRect(-512,-512,w,h);
  for(let i=0;i<13;i++){
   let n=Math.max(8,4*i+8);
   for(let j=0;j<n;j++){
    const a=TAU*(j+(i%2)*.5)/n,b=a+TAU/n;
    g.beginPath();g.arc(0,0,(i+1)*40-.6,a,b);g.arc(0,0,i*40+.6,b,a,true);
    g.closePath();g.fillStyle=['#e7dcc6','#e5d5b9','#ede1cd','#d8c8b2'][~~(r()*4)];g.fill();g.lineWidth=1.4;g.strokeStyle='#b5a891';g.stroke()
   }
  }
  for(let i=0;i<8;i++){
   g.rotate(PI/4);
   const s=i%2?1:.87;
   g.save();g.scale(s,s);g.strokeStyle='#956231';g.lineCap='round';g.lineWidth=5;
   g.beginPath();g.moveTo(10,-41);g.quadraticCurveTo(-19,-102,0,-161);g.stroke();
   g.beginPath();g.moveTo(0,-150);
   g.bezierCurveTo(-18,-227,-151,-228,-141,-350);
   g.quadraticCurveTo(-119,-398,-81,-386);g.quadraticCurveTo(-54,-432,-22,-414);
   g.quadraticCurveTo(-6,-377,0,-335);g.quadraticCurveTo(8,-390,25,-410);
   g.quadraticCurveTo(54,-427,92,-391);g.quadraticCurveTo(130,-395,146,-340);
   g.bezierCurveTo(124,-235,39,-245,0,-150);g.closePath();
   g.fillStyle=i%2?'#ce923d':'#8a936f';g.fill();g.stroke();
   for(let j=-6;j<=6;j++){
    g.strokeStyle='#f8d48c';g.lineWidth=2.8;g.beginPath();g.moveTo(0,-177);
    g.quadraticCurveTo(j*8,-228,j*19,-(j===0?319:384-Math.abs(j)*8));g.stroke()
   }
   g.restore()
  }
  g.setTransform(1,0,0,1,0,0);grain(g,w,h,29,r)
 }),{wrap:false,shadow:false});
 const lights=material('yxEvening',null,{shadow:false});
 nightPaint(lights,.94);
}
function columns(k){
 for(let j=0;j<3;j++)for(let side of [-1,1]){
  const x=side*(11.9+j*2.23),z=-24.519-j*6.165,H=5.56+j*.84;
  post(x,z,.059,.185,.858,'#7c7b73','slate',16);
  post(x,z,.211,.582,.613,'#b3ac9c','slate',12);
  post(x,z,.734,H-.827,.348,'#544939','solid',14);
  for(let e of [1.17,H-.54])post(x,z,e,.11,.425,'#d4a757','solid',12);
  for(let i=0;i<8;i++){
   const a=i*TAU/8,P=(R,y,f=0)=>[x+R*Math.sin(a+f),y,z+R*Math.cos(a+f)];
   beam(P(.35,1.276),P(.35,H-.56),.056,.061,'#ffecca','yxEvening',5);
   beam(P(.251,H-.438),P(.926,H+.27),.112,.035,'#d39d53','solid',6);
   beam(P(.273,H-.295),P(.867,H+.41),.078,.182,i%2?'#fff0bd':'#ffce69','yxEvening',6);
   beam(P(.896,H+.42),P(.896,H+.42,PI/4),.054,.054,'#e6c388','solid',5)
  }
  post(x,z,H-.417,.899,.249,'#fff1bf','yxEvening',12);
  plane(x,.109,z,10.6,10.6,'#fff','lightCone');
  k.circle(x,z,.724)
 }
 k.mark('灯柱广场',.38,-15.127,-.075,.091,.062);
 k.name('银杏湖 · 灯柱广场',0,-26.93,39,27.77,.088)
}
function dance(k){
 const x=-48,z=-54.5,R=18.81;
 oval(x,.112,z,R,R,'#fff4e1','plaza',96,4.862);
 oval(x,.124,z,8.13,8.13,'#fff','yxLeaf',88);
 for(let [rad,w,c] of [[18.68,.38,'#9f7a4f'],[17.2,.78,'#8d6a46'],[15.66,.104,'#9e8764'],[13.12,.173,'#b69665'],[8.28,.23,'#aa8050']])
  ring(x,.129,z,rad,rad,rad-w,rad-w,c,'base',0,TAU,96);
 for(let i=0;i<40;i++){
  let a=i*TAU/40,b=(i+.858)*TAU/40;
  ring(x,.135,z,16.96,16.96,16.658,16.658,i%2?'#fff7cd':'#ffcd84','yxEvening',a,b,5);
  ring(x,.134,z,18.046,18.046,17.452,17.452,i%2?'#bb8965':'#c9aea0','walk',a,b,5,3.655);
  if(i%5===0)plane(x+Math.sin(a)*16.768,.148,z+Math.cos(a)*16.768,7,7,'#ffe295','lightCone')
 }
 k.ramp(x,z,2*R,2*R,(u,v)=>Math.hypot(u-x,v-z)<R?.119:0);
 k.s.terraces=[[x,z,2*R,2*R,true,'#e7ceb1'],[0,-31.292,61.73,28.76,true,'#f1e1c8']];
 k.name('银杏湖 · 露天舞池',x,z,37.62,37.62,.117);
 k.mark('露天舞池',-34.448,-43.82,-.895,-.129,.116);
 k.tick((t,p)=>{
  const lum=mats.yxEvening;
  if(sim.night||sim.sunset)lum.color.setRGB(1.308+.355*Math.cos(t*.61),1.002+.274*Math.cos(t*.61+1.13),.819+.374*Math.sin(t*.61));
  else lum.color.setRGB(1,1,1)
 })
}
// Summer insects use a single transparent particle buffer, no full-screen pass.
function glints(k,root,r){
 const g=new T.BufferGeometry(),a=[],b=[];
 for(let i=0;i<136;i++){
  const t=r()*TAU,R=3.9+r()*15.6;
  a.push(-109+Math.sin(t)*R,.44+r()*1.6,-232+Math.cos(t)*R);
  b.push(r()*TAU,.827+r()*.682,.023+r()*.067)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('flight',new T.Float32BufferAttribute(b,3));
 const U={clock:{value:0},scale:{value:680}},points=new T.Points(g,new T.ShaderMaterial({
  uniforms:U,blending:T.AdditiveBlending,depthWrite:false,transparent:true,
  vertexShader:`
   uniform float clock,scale;
   attribute vec3 flight;
   varying float glow;
   void main(){
    float t=clock*flight.y+flight.x;
    vec3 p=position+vec3(1.35*cos(t*.58),.27*sin(t*1.08),1.17*sin(t*.69));
    vec4 q=modelViewMatrix*vec4(p,1.);
    glow=pow(.5+.5*sin(1.45*t),2.)*(1.-smoothstep(32.,54.,-q.z));
    gl_PointSize=clamp(3.66*scale*flight.z/max(1.,-q.z),2.0,28.);
    gl_Position=projectionMatrix*q;
   }`,fragmentShader:`
   varying float glow;
   void main(){
    float d=distance(gl_PointCoord,vec2(.5));
    gl_FragColor=vec4(1.,.895,.3,glow*(.88*exp(-d*d*263.)+.237*exp(-d*d*17.)));
    #include <colorspace_fragment>
   }`
 }));
 points.name='苇岸 · 夏夜';root.add(points);
 k.tick((t,p)=>{
  points.visible=sim.season===1&&(sim.night||sim.sunset)&&Math.hypot(p.x+109,p.z+232)<67;
  U.clock.value=t;U.scale.value=Math.min(1234,innerHeight*(devicePixelRatio||1))
 })
}
export function lakeEvening(k,root,lake,pass,paths,pts,route){
 brass();columns(k);dance(k);
 const r=seeded(8518),s=k.s;
 const band=(x,z,R)=>paths.some(([p,w])=>nearPath(p,x,z,w*.5+R));
 for(let i=0;i<271;i++){
  const z=-206-r()*59,x=-111.3+(z+213)*.079+(r()-.5)*9.84;
  if(band(x,z,.63))continue;
  sedge(x,z,.852+r()*1.54,r()>.2?2:0,lake(x,z)?.038:-.034,r()*PI)
 }
 for(let [x,z,rx,rz,n]of [[-103,-223,8.2,6.8,124],[-98,-241,13.24,7.14,146],[-88,-207,5.1,8.12,57],[51,-218,13,8,61],[-23,-171,9,6,55]])
  lotusBatch(k,x,z,rx,rz,n,.114,(u,v)=>lake(u,v)&&!band(u,v,.372));
 for(let i=0;i<399;i++){
  let z=-86-r()*38,x=-98+r()*76;
  if(band(x,z,.755)||lake(x,z)||Math.abs(z+107+.25*(x+65)+3.7*Math.sin(x*.262))>6.62)continue;
  for(let j=0;j<4;j++)sedge(x+r()*1.37,z+r()*1.8,.762+r()*.869,i%6===1?2:i%4===1?0:1,-.057,r()*3.14)
 }
 flock(k,root,-19,-210,51,33,6,2.93);glints(k,root,r);
 k.name('银杏湖 · 苇荡风情',-110,-232,34,31,.23);
 k.name('银杏湖 · 蛙声十里',-93,-207,29,25,.233);
 k.name('银杏湖 · 花海麦浪',-72,-102,61,26);
 k.mark('苇荡风情',-114.741,-232.38,1.339,-.085,.287);
 k.mark('蛙声十里',-93.742,-211.41,-.794,-.05,.291);
 k.mark('花海麦浪',-68.26,-102.66,-.122,-.029,.03);
 k.mark('海浪舞台',3.64,-314.58,-PI,.167,.086);
 k.name('银杏湖 · 海浪舞台',3.64,-313.9,15,4.45,.09);
 k.name('银杏湖 · 环湖木桥',19.15,-127.231,55,8,.685);
 s.footTraffic=[1,2,3,4,6,7,10,15,16].map(j=>[paths[j][0],j===2||j===3?6:3]);
 s.parkFloor=(x,z)=>lake(x,z)||nearPath(pts,x,z,17.56)?'shore':(band(x,z,.454)||x*x+(z+25)**2<32**2||Math.hypot(x+48,z+54.5)<19||s.spots.some(a=>['舞台','乐园','健身','小亭','长廊'].some(t=>a.name.includes(t))&&Math.abs(x-a.x)<a.w/2&&Math.abs(z-a.z)<a.d/2))?'gardenPath':'meadow';
 const gold=mats.goldSpray,original=gold.map;
 let old=-1;
 k.tick(()=>{
  if(old===sim.season)return;old=sim.season;
  gold.map=old===3?mats.leaf2.map:original;
  gold.alphaTest=old===3?.214:.37;
  gold.color.setRGB(...[[.47,1.03,.84],[.204,.761,.526],[1,1,1],[1,1,1]][old]);
  mats.silverLitter.visible=old===2
 })
}
