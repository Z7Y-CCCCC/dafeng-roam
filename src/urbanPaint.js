import {T,canvas,mats,shade,grain,material,quad,box,face,beam,post,plane,oval,ao,ring,sim} from './gfx.js';
import {seeded,TAU,PI,clamp} from './layout.js';
import {D} from './town.js';
import {lightAt} from './trafficSignals.js';
import {updateXfHeads} from './xfApproach.js';
export const F='"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
import {cityWall} from './facadePaint.js';
import {glassPass} from './facadeGlass.js';
import {shopPicture} from './facadeShops.js';
const moon={value:0};
// Anonymous façade variants. Never infer who occupies a building from its seed.
const facadeVariants=Array.from({length:56},(_,i)=>i);
const streetNames=[...new Set(D.routes.map(e=>e[0]).filter(Boolean))];
const shops=[4,14,512,192],roadLabels=[5,Math.ceil(streetNames.length/5),416,115];
export function atlas(id,[cols,rows,w,h],labels,draw,opts={}){
 let m=material(id,canvas(w*cols,h*rows,(g,W,H)=>{
  for(let j=0;j<labels.length;j++){
   const x=(j%cols)*w,y=~~(j/cols)*h;
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();g.textAlign='center';g.textBaseline='middle';
   draw(g,w,h,labels[j],j);g.restore()
  }
 },true),{shadow:false,wrap:false,...opts});
 m.userData.labels=labels;m.userData.grid=[cols,rows];return m
}
export function labelFace(m,id,x,y,z,w,h,a=0,c='#fff'){
 const mat=mats[m],[cols,rows]=mat.userData.grid,n=typeof id==='number'?id:mat.userData.labels.indexOf(id);
 if(n<0)return;
 const u=(n%cols+.006)/cols,v=1-(~~(n/cols)+.013)/rows,U=u+.988/cols,V=v-.974/rows;
 const dx=w/2*Math.cos(a),dz=-w/2*Math.sin(a),lo=y-h/2,hi=y+h/2;
 const uv=mat.userData.portrait?.has(n)?[u,v,u,V,U,V,U,v]:[u,V,U,V,U,v,u,v];
 quad([[x-dx,lo,z-dz],[x+dx,lo,z+dz],[x+dx,hi,z+dz],[x-dx,hi,z-dz]],c,m,uv,[Math.sin(a),0,Math.cos(a)])
}
export function nightPaint(m,amount=1,window=false){
 const shop=m.name==='shoprow',glazed=window||m.name.startsWith('rnSash');
 const grid=m.name.startsWith('tenement')?6:m.name.startsWith('rnSash')?3:m.name==='hdPane'?4:1;
 const prev=m.onBeforeCompile,key=m.customProgramCacheKey();m.customProgramCacheKey=()=>key+'|city-lit-v4-'+(shop?'shop':glazed?'sash'+grid:'plain');
 m.onBeforeCompile=(s,gl)=>{
  prev.call(m,s,gl);s.uniforms.townDark=moon;s.uniforms.dfGain={value:amount};
  s.vertexShader='varying vec3 cityWorld;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n cityWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
  let glaze=glazed?`
    vec3 tint=sampledDiffuseColor.rgb;
    float pane=smoothstep(.004,.042,tint.b-.91*tint.r)*(1.-smoothstep(.22,.48,tint.r))*smoothstep(.014,.05,tint.g);
    // Light a whole atlas bay, not an unrelated three-metre world grid.\n    float front=dot(cityWorld,inverseTransformDirection(normal,viewMatrix));\n    vec3 cell=vec3(floor(vMapUv*${grid}.),floor(front*.169+.43));
    float rn=fract(sin(dot(cell,vec3(.7351,1.936,2.213)))*1123.);
    vec3 warmth=mix(vec3(1.,.58,.245),vec3(.6,.82,1.),step(.83,rn));
    outgoingLight+=townDark*pane*step(.575,rn)*(.23+.49*rn)*warmth*dfGain;
   `:`outgoingLight+=diffuseColor.rgb*townDark*dfGain;`;
  if(shop||glazed)glaze+=glassPass(s,'cityWorld','townDark',shop?'shop':'city');
  s.fragmentShader='varying vec3 cityWorld;uniform float townDark,dfGain;\n'+s.fragmentShader.replace('#include <opaque_fragment>',glaze+'\n#include <opaque_fragment>')
 };
 return m
}
export function nightCity(){moon.value=sim.night?1:sim.sunset?.38:0}
function drawShop(g,w,h,label,i){
 shopPicture(g,w,h,label,i)
}
function facadeStyle(type){
 const m=material('tenement'+type,cityWall(type),{shadow:true});nightPaint(m,type===2?.55:.42,true)
}
export function cityPaint(){
 for(let i=0;i<6;i++)facadeStyle(i);
 nightPaint(atlas('shoprow',shops,facadeVariants,drawShop),.46);
 nightPaint(atlas('blueplate',roadLabels,streetNames,(g,w,h,t,i)=>{
  g.fillStyle='#f6f7f3';g.fillRect(0,0,w,h);g.fillStyle='#12528b';g.fillRect(4,4,w-8,h-8);
  g.fillStyle='#fff';g.font='bold 50px '+F;g.fillText(t||'街巷',w/2,42,w*.74);
  g.font='500 18px Arial';g.fillText('D A F E N G    /    大 丰',w/2,88);
  g.font='bold 29px Arial';g.fillText('‹',23,55);g.fillText('›',w-23,55)
 }),.54);
 material('arrowRoad',canvas(128,256,(g,w,h)=>{
  g.fillStyle='#fcf9e9';g.beginPath();g.moveTo(64,3);g.lineTo(124,105);g.lineTo(79,83);g.lineTo(79,253);g.lineTo(49,253);g.lineTo(49,83);g.lineTo(4,105);g.fill()
 }),{alphaTest:.4,shadow:false});
 material('arrowLeft',canvas(192,384,(g,w,h)=>{
  g.fillStyle='#fcf9e9';g.beginPath();
  g.moveTo(10,107);g.lineTo(102,42);g.lineTo(94,86);g.lineTo(116,86);
  g.bezierCurveTo(152,86,160,110,160,164);g.lineTo(160,378);g.lineTo(126,378);
  g.lineTo(126,168);g.bezierCurveTo(126,138,118,128,102,128);g.lineTo(94,128);
  g.lineTo(102,172);g.closePath();g.fill()
 }),{alphaTest:.4,shadow:false,wrap:false});
 const drawComboArrow=(g,w,h,mirror=false)=>{
  if(mirror){g.translate(w,0);g.scale(-1,1)}
  g.fillStyle='#fcf9e9';
  g.beginPath();g.moveTo(66,8);g.lineTo(116,122);g.lineTo(82,102);g.lineTo(82,378);g.lineTo(50,378);g.lineTo(50,102);g.lineTo(16,122);g.closePath();g.fill();
  g.beginPath();g.moveTo(184,219);g.lineTo(118,162);g.lineTo(124,200);
  g.bezierCurveTo(100,200,82,214,78,242);g.lineTo(78,290);
  g.bezierCurveTo(86,254,102,238,124,238);g.lineTo(118,276);g.closePath();g.fill()
 };
 material('arrowStraightRight',canvas(192,384,(g,w,h)=>drawComboArrow(g,w,h,false)),{alphaTest:.4,shadow:false,wrap:false});
 material('arrowStraightLeft',canvas(192,384,(g,w,h)=>drawComboArrow(g,w,h,true)),{alphaTest:.4,shadow:false,wrap:false});
 material('laneDash',canvas(32,16,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,18,h)}),{alphaTest:.4,shadow:false});
 material('stripes',canvas(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,64,32)}),{alphaTest:.4,shadow:false});
 material('lowAO',canvas(256,256,(g,w,h)=>{
  const grd=g.createRadialGradient(128,128,16,128,128,128);grd.addColorStop(0,'rgba(15,24,19,.62)');grd.addColorStop(.53,'rgba(21,24,19,.27)');grd.addColorStop(1,'rgba(27,35,24,0)');g.fillStyle=grd;g.fillRect(0,0,w,h)
 }),{flat:true,transparent:true,depthWrite:false,shadow:false,wrap:false});
 nightPaint(material('litWall',null,{shadow:true}),.53);
 nightPaint(material('litDecor',null,{shadow:false}),1.45);
 nightPaint(material('screenGlass',mats.glass.map,{shadow:false,side:T.DoubleSide}),.78,true);
 material('clearPane',null,{color:0x95becc,transparent:true,opacity:.245,depthWrite:false,side:T.DoubleSide,shadow:false});
 material('cityBulb',null,{flat:true,shadow:false});
 material('lightCone',canvas(128,128,(g,w,h)=>{
  let d=g.createRadialGradient(64,64,8,64,64,64);d.addColorStop(0,'#ffd89199');d.addColorStop(1,'#ffb86500');g.fillStyle=d;g.fillRect(0,0,w,h)
 }),{flat:true,transparent:true,blending:T.AdditiveBlending,opacity:0,depthWrite:false,shadow:false,wrap:false});
 material('signalA',null,{flat:true,shadow:false});material('signalB',null,{flat:true,shadow:false});
 for(let n=0;n<2;n++)for(const color of ['Green','Amber'])material('lane'+color+n,null,{flat:true,shadow:false});
 material('roofTin',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#c4ced4';g.fillRect(0,0,w,h);for(let k=0;k<16;k++){g.fillStyle='#818f99';g.fillRect(k*16,0,4,h);g.fillStyle='#fff';g.fillRect(k*16+4,0,2,h)}grain(g,w,h,12)
 }),{side:T.DoubleSide});
 treeMat()
}
import {livingTree,boughs} from './foliage.js';
function treeMat(){
 // The seasonal and wind shaders are attached in avenuePaint, after the
 // shared street materials have been registered and before any trees exist.
 material('urbanLeaf',boughs.full,{side:T.DoubleSide,wrap:false,alphaTest:.34,shadow:true});
}
export function crown(x,z,h,r,a,color='#fff',parts=3){
 livingTree(x,z,h,r,a,color,parts<3?'back':'park')
}
export function lamp(x,z,H=7.4,a=0,y=.03){
 const dx=Math.sin(a),dz=Math.cos(a);
 post(x,z,y,H,.078,'#535d63','solid',7);post(x,z,y,.62,.176,'#354047','fine',8);
 beam([x,H-.46,z],[x+dx*1.44,H+.1,z+dz*1.44],.072,.045,'#617078','fine',6);
 box(x+dx*1.47,H+.086,z+dz*1.47,.34+Math.abs(dx)*.45,.16,.34+Math.abs(dz)*.45,'#43515c','fine');
 box(x+dx*1.47,H-.017,z+dz*1.47,.28+Math.abs(dx)*.43,.065,.28+Math.abs(dz)*.43,'#fff6da','litDecor');
 plane(x+dx*2,.081,z+dz*2,13,13,'#fff','lightCone')
}
export function sitBench(x,z,rot=0,y=.045){
 const c=Math.cos(rot),s=Math.sin(rot);
 // Rotate the slats as well as their centres. Stretching axis-aligned
 // boxes on curved paths used to turn a bench into a solid square.
 const vertex=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v];
 function slat(u,h,v,w,H,D,tone){
  const a=u-w/2,b=u+w/2,d=v+D/2,e=v-D/2,k=h-H/2,l=h+H/2;
  const p=[vertex(a,k,d),vertex(b,k,d),vertex(b,l,d),vertex(a,l,d),vertex(a,k,e),vertex(b,k,e),vertex(b,l,e),vertex(a,l,e)];
  for(const [i,j,m,n]of [[0,1,2,3],[5,4,7,6],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0]])quad([p[i],p[j],p[m],p[n]],tone)
 }
 for(let k=-2;k<=2;k++)slat(0,.437,k*.119,2.213,.069,.102,['#9d5832','#b77345','#b07543','#a76239','#bc7c48'][k+2]);
 for(let i of [-.78,.78]){
  slat(i,.24,0,.101,.392,.462,'#394442');slat(i,.571,-.327,.071,.84,.071,'#455453');
  slat(i,.042,0,.173,.083,.571,'#303d3b');
  for(let j=0;j<3;j++){
   const h=.64+j*.119;beam(vertex(i,h,-.251),vertex(i,h,-.239),.018,.018,'#cebea5','fine',6)
  }
 }
 for(let k=0;k<3;k++)slat(0,.64+.119*k,-.275,2.23,.096,.058,k===1?'#aa6337':'#bc7845');
 plane(x,y+.033,z,3.61,1.62,'#fff','lowAO',0,-rot)
}
export function panelSign(label,key,x,y,z,w,h,a=0,color='#fff'){labelFace(key,label,x,y,z,w,h,a,color)}
export function updateLanterns(t){
 updateXfHeads(t);
 nightCity();mats.lightCone.opacity=sim.night?.335:sim.sunset?.095:0;
 for(let i=0;i<2;i++){
  const state=lightAt(t,i);
  mats['laneGreen'+i].color.set(state==='green'?0x4affb7:0x143b37);
  mats['laneAmber'+i].color.set(state==='amber'?0xffb83d:0x423624);
  mats[i===0?'signalA':'signalB'].color.set(state==='red'?0xff4439:0x4c2424)
 }
}

