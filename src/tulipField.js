// Flower field LOD: continuous printed colour beds, middle-distance wind cards,
// and individually petalled/leafed instanced flowers in the immediate foreground.
import {T,sim,mats,material,canvas,grain,plane,PI,TAU,clamp,seeded} from './siteKit.js';
import {breeze} from './nature.js';
import {software} from './gfx.js';
const colours=['#f9bb39','#ffe8bc','#d42f2f','#faf0de','#e45a96','#d51f36','#e291bc','#e64531','#fff486','#ee7e2f','#f3e0ef','#994d94','#f8b6ab','#cf2534','#eb9533','#f3da53'];
const CW=864,CH=510,x0=-468,z0=-497;
const srgb=colours.map(s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]);
const hue=colours.map(s=>new T.Color(s));
const idx=(x,z)=>Math.floor(z-z0)*CW+Math.floor(x-x0);
function tapestry(paths,water,gaps){
 // A compact one-metre field plan both marks the beds and excludes bridges,
 // walking routes, buildings, water, ponds, hedges and the forecourt.
 const mask=canvas(CW,CH,(g,W,H)=>{
  g.translate(-x0,-z0);g.fillStyle='#fff';g.fillRect(-451,-484,832,455);
  g.strokeStyle='#000';g.fillStyle='#000';g.lineJoin=g.lineCap='round';
  for(let P of water){g.beginPath();for(let [x,z]of P)g.lineTo(x,z);g.closePath();g.lineWidth=3.2;g.stroke();g.fill()}
  for(let [P,w]of paths){g.beginPath();g.lineWidth=w+.666;for(let [x,z]of P)g.lineTo(x,z);g.stroke()}
  for(let [x,z,a,b] of gaps){
   if(b<0)g.fillRect(x-a,z+b,a*2,-b*2);
   else{g.beginPath();g.ellipse(x,z,a,b,0,0,TAU);g.fill()}
  }
 }).getContext('2d').getImageData(0,0,CW,CH).data;
 const plan=new Uint8Array(CW*CH);
 const r=seeded(241028);
 const ground=canvas(CW*3,CH*3,(g,W,H)=>{
  const img=g.createImageData(W,H),data=img.data;
  for(let j=0;j<CH;j++)for(let i=0;i<CW;i++){
   let x=x0+i,z=z0+j,k=i+j*CW;
   if(mask[k*4]<145)continue;
   const u=x+.466*z,v=z-.269*x;
   const front=z>-172.8;
   const flow=front?x*.164+Math.sin(z*.037+x*.009)*2.397+.049*z+Math.sin(x*.066+z*.017)*.495:
    v*.104+Math.sin(u*.029)*2.886+Math.sin(v*.031+u*.013)*1.96+Math.sin(x*.064+z*.017)*.683;
   let band=((Math.floor(flow)+37)%16+16)%16;
   if(Math.abs(flow-Math.round(flow))<.015&&r()>.52)continue;
   plan[k]=band+1;const tone=srgb[band];
   for(let m=0;m<3;m++)for(let n=0;n<3;n++){
    let off=4*((3*j+m)*W+i*3+n),bright=.663+.402*r(),c=r()>.812?[88,112,57]:tone;
    data[off]=c[0]*bright;data[off+1]=c[1]*bright;data[off+2]=c[2]*bright;data[off+3]=255
   }
  }g.putImageData(img,0,0)
 });
 const mat=material('tulipCarpet',ground,{wrap:false,shadow:false,alphaTest:.319});
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 Vbed;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n Vbed=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 Vbed;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float fade=smoothstep(7.,25.,distance(cameraPosition,Vbed));
   diffuseColor.rgb=mix(vec3(.041,.071,.014)+diffuseColor.rgb*.166,diffuseColor.rgb,fade);`)
 };
 plane(x0+CW*.5,.055,z0+CH*.5,CW,CH,'#fff','tulipCarpet');
 return (x,z)=>x>=x0&&z>=z0&&x<x0+CW&&z<z0+CH?plan[idx(x,z)]:0
}
function patchTexture(){
 return canvas(512,160,(g,w,h)=>{
  const r=seeded(9023);
  for(let k=0;k<67;k++){
   const x=(k+.5)*w/67+(r()-.5)*8,y=16+r()*61,xB=x+(r()-.5)*22;
   let f=36+r()*29;
   g.strokeStyle='hsl(90,53%,'+f+'%)';g.lineWidth=3.53;
   g.beginPath();g.moveTo(xB,h);g.quadraticCurveTo(xB+12,y+24,x,y);g.stroke();
   for(let u of [-1,1]){
    let X=x+u*(8+r()*14),Y=y+25+r()*45;
    g.fillStyle='hsl('+(78+r()*31)+',55%,'+(f*.706)+'%)';
    g.beginPath();g.moveTo(xB,h);g.quadraticCurveTo(x-u*3,y+68,X,Y);g.quadraticCurveTo(x+4*u,y+96,xB,h);g.fill()
   }
   let R=6.42+r()*6.119,t=.76+.24*r();
   const d=g.createRadialGradient(x-2.5,y-7.42,.71,x,y,R*1.55);
   d.addColorStop(0,'#fff');d.addColorStop(.64,'rgb('+[t*251,t*251,t*251].join(',')+')');d.addColorStop(1,'#999');g.fillStyle=d;
   g.beginPath();g.moveTo(x,y+R);g.quadraticCurveTo(x-R*1.098,y+R*.825,x-R*.973,y-R);
   g.lineTo(x-R*.48,y-R*.57);g.lineTo(x-.07,y-R*1.287);g.lineTo(x+R*.56,y-R*.645);g.lineTo(x+R*.967,y-R*1.09);
   g.quadraticCurveTo(x+R*1.083,y+R*.883,x,y+R);g.fill()
  }
 })
}
function realTulip(){
 const v=[],co=[];
 const push=(p,c)=>{v.push(...p);co.push(...c)};
 const tri=(p,q,r,c,d=c,e=c)=>{push(p,c);push(q,d);push(r,e)};
 const Q=(p,q,r,t,c,d=c,e=c,f=c)=>{tri(p,q,r,c,d,e);tri(p,r,t,c,e,f)};
 const stalk=[.069,.216,.028],leaf=[.142,.337,.068],lit=[.197,.416,.086],tip=[.291,.484,.105];
 for(let i=0;i<3;i++){
  const a=TAU*i/3,b=TAU*(i+1)/3,F=(t,h)=>[Math.sin(t)*.009+h*.013,h,Math.cos(t)*.009];
  Q(F(a,0),F(a,.655),F(b,.655),F(b,0),stalk)
 }
 for(let j=0;j<3;j++){
  const t=j*TAU/3+.741,c=Math.cos(t),s=Math.sin(t),D=.208-.021*j;
  const P=(d,y,b)=>[c*d-s*b,y,s*d+c*b];
  Q(P(0,.067,0),P(.036,.271,.038),P(D*.814,.499,.019),P(.067,.286,-.032),stalk,lit,tip,leaf);
  tri(P(.036,.271,.038),P(D,.556+j*.051,0),P(D*.814,.499,.019),leaf,tip,lit)
 }
 // A shell with a scalloped, slightly open rim, cupped petals and dark throat.
 const sectors=15,at=(j,h)=>{
  const a=j*TAU/sectors,R=[.023,.084,.079,.059][h]+(h===2&&j%3?.008:0);
  return [Math.sin(a)*R+.009,[.568,.657,.733,.699][h]+(h===2&&j%3?.036:0),Math.cos(a)*R]
 };
 for(let j=0;j<sectors;j++){
  const A=t=>at(j,t),B=t=>at(j+1,t);
  const C=v=>[v,v,v];
  let c=C(.263),d=C(j%3?.681:.544),e=C(j%3?1.113:.871);
  Q(A(0),B(0),B(1),A(1),c,c,d,d);
  Q(A(1),B(1),B(2),A(2),d,d,e,e);
  tri(A(2),B(2),[.012,.601,0],e,e,[.143,.143,.143])
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(co,3));geo.computeVertexNormals();return geo
}
function flowerMat(real){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map:real?null:new T.CanvasTexture(patchTexture()),alphaTest:real?0:.315,vertexColors:real});
 if(mat.map){mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4}
 mat.customProgramCacheKey=()=>real?'garden-petals':'garden-stripes';
 mat.onBeforeCompile=s=>{
  s.uniforms.gardenT=breeze;
  s.vertexShader='uniform float gardenT;varying vec3 gardenTone;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 anchor=instanceMatrix[3].xyz;
   float bend=sin(gardenT*1.835+anchor.z*.424+anchor.x*.588)+.371*cos(gardenT*2.311+anchor.z*.933);
   transformed.x+=bend*.054*position.y*position.y;transformed.z+=bend*.014*position.y;
   gardenTone=instanceColor;`).replace('#include <color_vertex>',real?'vColor=color;':'vColor=vec3(1.);');
  s.fragmentShader='varying vec3 gardenTone;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 baseTulip=diffuseColor.rgb;
    float petals=1.-smoothstep(.017,.038,baseTulip.g-baseTulip.r);
    diffuseColor.rgb=mix(baseTulip,baseTulip*gardenTone*1.144,petals);`).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    normal=normalize(mix(normal,(viewMatrix*vec4(.15,.996,.06,0.)).xyz,${real?'.607':'.99'}));`).replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*.071;
    #include <opaque_fragment>`)
 };
 return mat
}
const hash=(a,b,k)=>{let n=Math.imul(a,10847311)^Math.imul(b,35782393)^Math.imul(k,515621);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>15))>>>0)/4294967296};
export function tulips(k,root,paths,water,gaps){
 const bed=tapestry(paths,water,gaps),o=new T.Object3D();
 const midG=new T.PlaneGeometry(1,1);midG.translate(0,.5,0);
 const close=new T.InstancedMesh(realTulip(),flowerMat(true),6812),mid=new T.InstancedMesh(midG,flowerMat(false),16722);
 for(let m of [mid,close]){
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;
  m.count=0;m.setColorAt(0,hue[0]);m.name=m===close?'hand modelled tulips':'waving flower beds';root.add(m)
 }
 const tint=new T.Color();
 const put=(m,x,y,z,a,w,h,i)=>{
  if(m.count>=m.instanceMatrix.count)return;
  o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(w,h,w);o.updateMatrix();
  m.setMatrixAt(m.count,o.matrix);
  tint.copy(hue[i-1]);tint.multiplyScalar(.821+.287*hash(Math.floor(x*24),Math.floor(z*24),32));m.setColorAt(m.count++,tint)
 };
 let lastX=1e5,lastZ=1e5,Q=-1;
 k.tick((t,q,eye)=>{
  if(Math.hypot(lastX-q.x,lastZ-q.z)<1.928&&Q===sim.quality)return;
  lastX=q.x;lastZ=q.z;Q=sim.quality;
  close.count=mid.count=0;
  const near=software?5.26:Q===0?7.94:Q===1?10.537:13.07;
  const spread=software?.521:Q===0?.459:.334;
  if(eye<23)for(let i=Math.floor((q.x-near-1.81)/spread);i<=(q.x+near+1.85)/spread;i++){
   for(let j=Math.floor((q.z-near-1.85)/spread);j<=(q.z+near+1.85)/spread;j++){
    const x=(i+hash(i,j,1)*.593)*spread,z=(j+hash(i,j,2)*.686)*spread,c=bed(x,z);
    if(!c)continue;
    const d=Math.hypot(x-q.x,z-q.z);if(d>near+1)continue;
    put(close,x,.042,z,hash(i,j,5)*TAU,1.027+.489*hash(i,j,6),.717+.475*hash(i,j,4),c)
   }
  }
  const far=software?48:Q===0?69:Q===1?84:109;
  for(let i=Math.floor((q.x-far)/2.515);i<=(q.x+far)/2.515;i++){
   for(let j=Math.floor((q.z-far)/1.827);j<=(q.z+far)/1.827;j++){
    const x=(i+hash(i,j,8)*.733)*2.515,z=(j+hash(i,j,7)*.681)*1.827;
    const c=bed(x,z);if(!c)continue;
    let d=Math.hypot(x-q.x,z-q.z);if(d>far||d<near-3.692&&eye<23)continue;
    let yaw=hash(i,j,0)*PI,h=.691+.226*hash(i,j,9),W=3.09+.864*hash(i,j,12);
    for(let s=0;s<2;s++){
     const a=yaw+s*PI/2,dx=Math.cos(a),dz=-Math.sin(a);
     let w=W;if(!bed(x+dx*1.591,z+dz*1.591)||!bed(x-dx*1.591,z-dz*1.591))w=1.228;
     put(mid,x,.026,z,a,w,h,c)
    }
   }
  }
  for(let m of [mid,close]){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 });
 return bed
}
