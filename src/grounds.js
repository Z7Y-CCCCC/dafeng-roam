import {terrainY} from './terrain.js';
import {sites,terrainWet,D as cityData} from './town.js';
import {PI,TAU,rand,between,choose,clamp,seeded,streets,pools,footprints,roads,block,disk,slope,inPoly,hedges,mapPolys} from './layout.js';
import {T,scene,cam,sim,renderer,secondaryPass,software,skyTexture,box,beam,post,plane,strip,ring,oval,face,ao,quad,poly,material,mats,canvas,grain,textMat,shade} from './gfx.js';
import {lantern} from './accents.js';
import {flagpole} from './architecture.js';
import {tree,shrub,light,hedge,bench} from './nature.js';
import {coping,shoreMaterials,roundShores} from './shore.js';
const white='#f9f6e7',dark='#576369';
function road(x,z,w,d,type='street',y=.024,color='#d9dbd6',edge=true){
 const h=w>d;
 roads.push([x,z,w,d,type]);
 plane(x,y,z,w,d,color,type,type==='street'?6.3:type==='plaza'?9.6:5.2);
 if(edge){
  for(let s of [-1,1]){
   let X=x+(h?0:s*(w/2+.1)),Z=z+(h?s*(d/2+.1):0);
   box(X,.014,Z,h?w:.25,.034,h?.25:d,'#c7c4b9','base')
  }
 }
}
function shadeSail(x,z,w,d,h,ang){
 const at=(a,b,y)=>[x+a*Math.cos(ang)-b*Math.sin(ang),y,z+a*Math.sin(ang)+b*Math.cos(ang)];
 const corners=[at(-w/2,-d/2,2.6),at(w/2,-d/2,3.04),at(w/2,d/2,2.65),at(-w/2,d/2,3.04)];
 const mid=at(0,0,h);
 for(let i=0;i<4;i++){
  let v=corners[i],u=corners[(i+1)%4];
  post(v[0],v[2],.12,v[1]-.09,.067,white);disk(v[0],v[2],.085);
  for(let j=0;j<12;j++){
   const a=j/12,b=(j+1)/12;
   const p=(f,k)=>{
    let p=v.map((n,nx)=>n*(1-k)+u[nx]*k),r=f+(1-f)*Math.sin(k*PI)*.097;
    return [p[0]*(1-r)+x*r,p[1]+(h-p[1])*Math.pow(f,2.5)+.44*Math.sin(k*PI)*(1-f),p[2]*(1-r)+z*r]
   };
   for(let t=0;t<6;t++)quad([p(t/6,a),p(t/6,b),p((t+1)/6,b),p((t+1)/6,a)],i%2?'#fffee9':'#f8f6e3','two')
  }
  beam(v,mid,.029,.032,'#d4d5c9','fine',5)
 }
 post(x,z,.12,h+.85,.076,'#f2f0e7','solid');disk(x,z,.095)
}
function rosette(x,z){
 const n=96;
 ring(x,.064,z,16.3,16.3,15.88,15.88,'#f0dad6','slate',0,TAU,n,5);
 ring(x,.068,z,14.88,14.88,14.71,14.71,'#bdaf9c','slate',0,TAU,n,7);
 ring(x,.075,z,9.47,9.47,9.15,9.15,'#805953','base',0,TAU,n);
 ring(x,.079,z,6.21,6.21,5.96,5.96,'#884d40','base',0,TAU,n);
 oval(x,.068,z,5.76,5.76,'#f7d8c3','brick',76,5);
 for(let j=0;j<16;j++){
  let a=j*TAU/16,b=(j+1)*TAU/16,k=(a+b)/2;
  let v=(t,d,y)=>[x+Math.cos(t)*d,y,z+Math.sin(t)*d];
  const c=j%2?'#934838':'#b46d5b';
  let p=[v(a,3.62,.088),v(k,1.14,.088),v(b,3.62,.088),v(k,8.77,.088)];
  quad(p,c,'two');quad([v(a,4.8,.091),v(k,3.89,.091),v(b,4.8,.091),v(k,5.7,.091)],'#d0a897','two')
 }
 oval(x,.095,z,1.42,1.42,'#e5be83');
 ring(x,.096,z,1.15,1.15,.94,.94,'#9b574b');
 // The two low curved retaining walls visible beside the plaza medallion.
 for(let s of [-1,1]){
  const at=(a,r,y)=>[x+s*Math.cos(a)*r,y,z+Math.sin(a)*r];
  const n=30;
  for(let i=0;i<n;i++){
   let a=-.825+i*1.1/n,b=-.825+(i+1)*1.1/n;
   let l=at(a,24,.08),q=at(b,24,.08),v=at(a,24,.51),u=at(b,24,.51);
   quad([l,v,u,q],'#736d65','two');quad([v,at(a,24.62,.51),at(b,24.62,.51),u],'#9a9389','two');
   quad([at(a,24.62,.51),at(a,24.62,.08),at(b,24.62,.08),at(b,24.62,.51)],'#857a73','two');
   let t=at((a+b)/2,24.28,.27);disk(t[0],t[2],.53,.55)
  }
 }
}
function knot(x,z){
 lantern(x,z);
 post(x,z,.07,.85,.234,'#a67649');post(x,z,.72,6.65,.083,'#ab3027');
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  if(Math.abs(i)+Math.abs(j)>3)continue;
  let u=x+i*.355,y=5.85+j*.355;
  box(u,y,z,.32,.32,.19,'#a33224','fine');
  const pts=[[u-.154,y,z+.11],[u,y-.154,z+.11],[u+.154,y,z+.11],[u,y+.154,z+.11]];
  quad(pts,'#efce7d','two');
  if(i===0&&j===0)box(u,y,z+.14,.117,.117,.06,'#824133','fine');
 }
 for(let s of [-1,1]){
  beam([x+s*1.35,5.84,z],[x,7.19,z],.063,.063,'#b1322b','solid',6);
  beam([x+s*1.35,5.84,z],[x,4.49,z],.063,.063,'#b1322b','solid',6)
 }
 for(let a of [4.28,7.44])post(x,z,a,.25,.156,'#d54c33');
 disk(x,z,.24)
}
export function ground(){
 roundShores();
 // Keep the school base inside the wall; previously it hid 0.9 km² of
 // mapped paving, land cover and field margins outside the campus.
 plane(-119.5,-.04,-193.9,484,389.2,[.433,.929,.456],'grass',6.4);
 // Outer pavement, crosswalk and a quiet section of Xingfu West Road.
 road(-118,11.2,513,22.8,'walk',.01,'#eeeae4',false);
 roads.push([-115,30,780,19,'street']);
 road(0,5.35,63,20.8,'plaza',.032,'#f5ede6',false);
 for(let j=0;j<3;j++)plane(0,.048,4.2+j*4.03,62,.16,'#e2d5d0','slate',6.4);
 for(let x=-27;x<=27;x+=4.5)plane(x,.046,7.8,.18,14.8,'#c2af9f','slate',6.4);
 for(let j=0;j<streets.length;j++){
  const [x,z,w,d]=streets[j];road(x,z,w,d,j<13?'street':'walk',.016+.0013*(j%5),j<13?'#e6e7e6':'#fdfbf6')
 }
 // Paths behind the western residence bars.
 for(let i=0;i<5;i++)road(-302,-225.5-i*26.95,71.4,5.6,'walk',.03);
 road(-263,-275,6.5,161,'street',.026);
 road(-115,-25,6.8,22,'walk',.027);
 road(-242.75,-96,5.7,170,'street',.024);
 road(0,-28.5,34,59,'plaza',.034,'#fff',false);
 plane(0,.036,-91.7,83,92.4,'#fff','plaza',9.6);
 oval(0,.0368,-71.6,44.7,35.5,'#fff','plaza',84,9.6);
 plane(0,.033,-117.5,172,24.4,'#fff','plaza',9.6);
 for(let x of [-37.15,37.15])plane(x,.042,-132,10.36,53.5,'#f6f2f1','plaza',9.6);
 for(let s of [-1,1]){
  road(52*s,-119,37.4,6.48,'walk',.032);
  plane(16.1*s,.047,-23,1.14,46,'#c3b7ac','slate',6.33);
  plane(14.92*s,.052,-23,.186,46,'#a87162');
  plane(3.35*s,.045,-24,.34,44,'#b4927a','slate',7.2);
  plane(12.22*s,.046,-23.6,.21,45.8,'#c2b5a8','slate',6.2);
  for(let z of [-191,-294])road(59*s,z,79,4.1,'walk',.033);
  for(let z of [-189,-238,-288])road(34*s,z,6.3,24.4,'plaza',.034);
 }
 for(let j=0;j<21;j++)plane(0,.048,-5.5-j*6.04,j<7?34:80.1,j%3?.17:.38,j%3?'#ad9e90':'#a98379');
 for(let j=-6;j<=6;j++)plane(j*6.05,.049,-87,.18,82.5,j%3?'#aea297':'#a48377');
 for(let j=0;j<21;j++)for(let k=-6;k<=6;k++){
  let x=k*6.05,z=-5.5-j*6.04;
  if((j<7&&Math.abs(x)>16.1)||Math.hypot(x,z+84.6)<17)continue;
  plane(x,.058,z,.65,.65,'#57565b','base')
 }
 rosette(0,-84.6);flagpole(0,-110.94);
 for(let s of [-1,1]){knot(s*21.7,-127.45);knot(s*26.2,-127.45)}
 // Patterned teaching square and enclosed courts are drawn in courts.js.
 for(let [x,z,w,d]of [[56,-35,19,28],[53,-59,33,8],[-96,-72.5,73,4.5],[-38,-51,15,10],[-27,-38,15,23],[0,-312,19,26],[-204,-255,34,52],[-208,-307,81,7],[-145,-191,32,16]]){
  plane(x,.028,z,w,d,'#eee8dd','walk',5.2)
 }
 // Cross-campus junctions, set clear of both stretches of water.
 for(let [x,z] of [[-143,-78],[-145,-192]]){
  road(x,z,42,9.5,'plaza',.052,'#dfe3df',false);
  for(let s of [1,-1])for(let i=-7;i<=7;i++){
   const X=x+i*2.8,Z=z+s*4.65;
   box(X,.55,Z,.22,1.03,.22,'#e3e0d4');box(X,1.1,Z,.32,.12,.32,'#f7f6ec');
   if(i!==7){
    box(X+1.4,.93,Z,2.8,.138,.166,'#eeeae1');box(X+1.4,.34,Z,2.8,.152,.15,'#d2ccbb');
    for(let k=1;k<=5;k++)box(X+k*.47,.60,Z,.09,.585,.1,'#ecebdd','fine')
   }
  }
  for(let s of [1,-1])block(x,z+s*4.65,39.7,.21,1.16)
 }
}
let wmat,waterTarget,reflectionCamera,reflectionMatrix;
const WATER=.087;
export function waters(){
 const uniform={t:{value:0},mvp:{value:new T.Matrix4()},sMap:{value:skyTexture},reflectionTex:{value:skyTexture},enabled:{value:0},eve:{value:0}};
 wmat=material('water',null,{flat:true,shadow:false,side:T.DoubleSide});wmat.userData.uniforms=uniform;
 wmat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniform);
  s.vertexShader='varying vec3 W;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n W=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 W;uniform float t;uniform float enabled;uniform float eve;uniform mat4 mvp;uniform sampler2D reflectionTex;uniform sampler2D sMap;\n'+s.fragmentShader.replace('#include <color_fragment>',[
   '#include <color_fragment>',
   'vec3 eye=normalize(cameraPosition-W);float f=pow(1.0-max(0.0,eye.y),3.1);',
   'float farFade=1.-smoothstep(24.,194.,length(cameraPosition-W));',
   'vec2 wp=vec2(W.x*.916+W.z*.393,W.z*.913-W.x*.385);',
   'float sw=sin(wp.y*2.84+wp.x*.511+sin(wp.x*.673+t*.217)*1.98+t*1.16);',
   'float w=sw*.568+sin(wp.y*6.43-wp.x*1.433+sin(wp.x*1.836+wp.y*.473)*1.8-t*1.882)*.346+cos(wp.y*15.611+wp.x*3.47+t*2.6+sin(wp.x*.613))*.201;',
   'float sideways=sin(W.x*3.854-W.z*1.855+t+sin(W.z*1.174+t*.5)*2.44)+.71*cos(W.z*8.8+W.x*2.835-t*2.156);',
   'vec2 rip=vec2(sideways*.00345,w*.0126)*(.246+.754*farFade);vec4 uvp=mvp*vec4(W,1.0);',
   'vec2 pos=uvp.xy/uvp.w*.5+.5+rip;float good=smoothstep(0.,.033,min(min(pos.x,pos.y),min(1.-pos.x,1.-pos.y)));',
   'vec3 ref=texture2D(reflectionTex,clamp(pos,vec2(.005),vec2(.995))).rgb;',
   'vec2 st=vec2(atan(-eye.x,eye.z)/6.283185+.226,.5+asin(clamp(eye.y,0.,1.))/3.14159);vec3 sky=texture2D(sMap,st+rip).rgb;',
   'float dark=step(1.5,eve);float sunset=step(.5,eve)*(1.-dark);sky=mix(sky,sky*vec3(.062,.103,.18),dark);',
   'vec3 alb=mix(vec3(.022,.163,.156),vec3(.016,.115,.123),min(1.,eve))*(1.-.85*dark);',
   'float glitter=pow(max(0.,dot(normalize(vec3(-eye.x,eye.y,-eye.z)+vec3(sideways*.046,w*.166,.0)),normalize(vec3(-.556,.243,.796)))),44.);',
   'vec3 c=mix(alb,mix(sky*vec3(.5,.65,.7),ref,enabled*good),.264+f*.625);',
   'c+=vec3(.012,.026,.024)*(w+.23*sideways)*(.28+.72*farFade)*(1.-dark*.82)+vec3(.31,.36,.29)*smoothstep(1.01,1.19,w)*f*.257*farFade;',
   'c+=sunset*vec3(1.,.48,.178)*glitter*(.43+.55*sw);diffuseColor.rgb=max(vec3(.004),c);'
  ].join('\n'));
 };
 shoreMaterials();
 for(let [index,p] of pools.entries()){
  poly(p,WATER,'#ffffff','water',1);coping(p,index);
 }
 for(let [x,z,w,d,h,angle] of [[-40.1,-54.2,8,6,6.3,.37],[-51.4,-60.2,7.46,6,6.31,.3],[-30.1,-37.4,6.26,5.58,5.7,.25],[-5,-329,8,7,6.4,0]]){
  shadeSail(x,z,w,d,h,angle);
  plane(x,.095,z,w+1.5,d+1.4,'#e7c69c','walk',4.2,angle);
  bench(x+1.8,z,PI/2)
 }
 // Lake-side deck with wood slats, balustrade and shore-side planting.
 for(let [x,z,w,d] of [[-40.9,-53,9.7,5.8],[-29,-30,8.1,12],[2,-320,22,12]]){
  const n=Math.ceil(d/.32);
  for(let i=0;i<n;i++)box(x,.082,z-d/2+d*(i+.5)/n,w,.164,d/n-.012,i%3?'#b69368':'#a98259','base');
  slope(x,z,w,d,.15)
 }
 for(let j=0;j<34;j++){
  let x=between(-148,-41),z=between(-68,-10);if(!inPoly(x,z,pools[0]))continue;
  if(z<-47||x<-128||z>-16)for(let i=0;i<6;i++){
   let X=x+between(-1,1),Z=z+between(-1,1),a=between(.17,.37);
   oval(X,.101+rand()*.02,Z,a,a*.85,choose(['#68994a','#8aaa53','#74a85d']),'base',9)
  }
 }
 reflectionMatrix=uniform.mvp.value;
 waterTarget=new T.WebGLRenderTarget(software?384:704,software?216:396,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 reflectionCamera=new T.PerspectiveCamera();uniform.reflectionTex.value=waterTarget.texture;
}
// Look through the camera's actual lower frustum. Proximity to a canal is
// not sufficient: most of the time a pedestrian is looking along a shop row.
// Derive each sightline from the final chase/ride camera, not player yaw.
const waterSample=[2.6,4.8,8,12.4,17.6,24.9,34.1,45.6,59.8,76,97,123,158];
const across=[0,-.46,.46,-.82,.82,-.981,.981];
const prevPos=new T.Vector3(),prevRot=new T.Quaternion(),direction=new T.Vector3(),mirAim=new T.Vector3();
const mirrorStats={draws:0,hidden:0,reused:0,lastCalls:0,lastTriangles:0};
let last=-100,lastLens=-1,lastPhase=-1,lastSeason=-1,lastWater=-99;
function visibleWater(p){
 const m=cam.matrixWorld.elements;
 const ax=1/cam.projectionMatrix.elements[0],ay=1/cam.projectionMatrix.elements[5];
 // Sample in horizontal camera depth. Check the projected y of the actual
 // water plane; the horizon can lie outside the frame when looking up.
 const campus=p.x<285&&p.x>-430&&p.z<139&&p.z>-596;
 const flower=p.z< -6560&&sites.hh.water,lake=p.x>1100&&p.x<1870&&p.z>1420&&p.z<2300;
 const urban=!campus||p.z>23||p.x>80||p.x< -213;
 const flat=Math.hypot(m[8],m[10]);
 if(flat<.02&&m[9]<0)return null;
 const fx=flat>.0001?-m[8]/flat:0,fz=flat>.0001?-m[10]/flat:-1;
 for(const r of waterSample){
  const y=terrainY(p.x+fx*r,p.z+fz*r)-p.y,depth=flat*r-m[9]*y;
  if(depth<.04)continue;
  const vertical=(m[4]*fx+m[6]*fz)*r+m[5]*y;
  if(Math.abs(vertical)>ay*depth*1.09+Math.abs(m[1])*r+.18)continue;
  for(const j of across){
   const lateral=j*ax*depth;
   const x=p.x+fx*r-fz*lateral,z=p.z+fz*r+fx*lateral;
   if(campus&&z<0&&x<119&&pools.some(a=>inPoly(x,z,a)))return terrainY(x,z)+WATER;
   if(lake&&inPoly(x,z,cityData.lake))return terrainY(x,z)+WATER;
   if(flower&&flower.some(a=>inPoly(x-sites.hh.x,z-sites.hh.z,a)))return terrainY(x,z)+WATER;
   if(sites.sd.shallowBeds&&x>4059&&x<4172&&z< -972&&z> -1115&&sites.sd.shallowBeds.some(([X,Z,w,d])=>Math.abs(x-X)<w&&Math.abs(z-Z)<d))return terrainY(x,z)+.043;
   if(urban&&terrainWet(x,z))return terrainY(x,z)-.009
  }
 }
 return null
}
export function lakeFrame(time,force=false){
 if(!wmat)return;
 const U=wmat.userData.uniforms;U.t.value=time;U.eve.value=sim.phase;
 sim.reflections=mirrorStats;
 const p=cam.position;cam.updateMatrixWorld();
 const surface=visibleWater(p);
 if(surface===null){U.enabled.value=0;mirrorStats.hidden++;return}
 const lens=cam.projectionMatrix.elements[0],elapsed=time-last;
 const same=lastPhase===sim.phase&&sim.season===lastSeason&&surface===lastWater&&Math.abs(lens-lastLens)<.053;
 if(!force&&same&&elapsed>=0){
  const quiet=p.distanceToSquared(prevPos)<.00075&&Math.abs(cam.quaternion.dot(prevRot))>.999993;
  // Reproject the cached world-space map between updates. Wave ripples
  // keep moving at the display frame rate independently of this pass.
  const wait=quiet?(software?.82:.405):software?.29:sim.quality===2?.092:sim.quality===1?.124:.167;
  if(elapsed<wait){mirrorStats.reused++;U.enabled.value=.91;return}
 }
 const mirror=reflectionCamera;
 mirror.projectionMatrix.copy(cam.projectionMatrix);mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
 mirror.position.copy(p);mirror.position.y=2*surface-p.y;
 cam.getWorldDirection(direction);direction.y*=-1;
 mirror.up.setFromMatrixColumn(cam.matrixWorld,1);mirror.up.x*=-1;mirror.up.z*=-1;
 mirror.lookAt(mirAim.copy(mirror.position).add(direction));mirror.updateMatrixWorld();
 reflectionMatrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
 const shown=wmat.visible;
 try{
  wmat.visible=false;secondaryPass(waterTarget,mirror,'water');
  mirrorStats.draws++;mirrorStats.lastCalls=renderer.info.render.calls;mirrorStats.lastTriangles=renderer.info.render.triangles;
  last=time;lastPhase=sim.phase;lastSeason=sim.season;lastWater=surface;lastLens=lens;
  prevPos.copy(p);prevRot.copy(cam.quaternion);U.enabled.value=.91
 }finally{
  wmat.visible=shown
 }
}
export function skyline(){
 const rng=seeded(1771);
 if(!mats.city){
  material('city',canvas(192,384,(g,w,h)=>{
   g.fillStyle='#d5cdbd';g.fillRect(0,0,w,h);
   for(let j=0;j<9;j++)for(let i=0;i<4;i++){
    g.fillStyle=rng()>.5?'#6a8897':'#54687a';g.fillRect(i*48+6,j*42+6,34,26);
    g.fillStyle='#b4b9b7';g.fillRect(i*48+20,j*42+6,3,26);
    g.fillStyle='#e3e0d9';g.fillRect(i*48+2,j*42+31,42,4)
   }
  }),{shadow:false})
 }
 for(let j=0;j<4;j++)for(let i=0;i<17;i++){
  let x=j<2?(j===0?-439:190)+(rng()-.5)*67:-410+i*38,z=j<2?-470+i*37:(j===2?-475:99)+(rng()-.5)*54;
  let h=14+rng()*34,w=19+rng()*22,d=13+rng()*7;
  if(j===0)h*=.47;
  if(j===3){h*=.50;if(x>-125&&x<85)h=Math.min(17,h);z+=25;}
  box(x,h*.5,z,w,h,d,'#dddcd8','fine');
  for(let s of [-1,1]){
   face(x,h/2,z+s*(d*.5+.05),w-.55,h-.4,'#eceff0','city',s===1?0:PI,Math.ceil(w/14),Math.max(1,Math.round(h/27)));
   face(x+s*(w*.5+.05),h/2,z,d-.55,h-.4,'#e2e8e9','city',s*PI/2,1,Math.max(1,Math.round(h/27)))
  }
  box(x,h+.42,z,w+.7,.85,d+.62,'#c5c3b9','fine');box(x,h+2,z,5.35,3.21,6.5,'#b1bbb8','fine')
 }
 for(let z of [47,-402])for(let x=-384;x<169;x+=between(7,11)){
  tree(x,z+between(-3,3),between(8,15),between(3,6),'skyline',0)
 }
}
