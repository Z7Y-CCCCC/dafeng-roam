// Small-scale ground cover. Only nearby patches are submitted; at long range
// the texture underneath takes over. The wind is shared with the tree crowns.
import {PI,TAU,seeded,trees,hedges,inPoly,mapPolys,pools,streets,inBox,footprints} from './layout.js';
import {T,scene,cam,sim,canvas,texture,plane,material,quad,shade} from './gfx.js';
import {breeze} from './nature.js';
const rnd=seeded(41989),patches=new Map(),clusters=[],leaves=[];
function clump(x,z,y=.006,h=.104){
 const key=Math.floor(x/21)*1000+Math.floor(z/21);
 if(!patches.has(key))patches.set(key,[]);
 patches.get(key).push([x,y,z,h,.32+.47*rnd(),rnd()*PI])
}
function brush(){
 return texture(canvas(384,144,(g,w,h)=>{
  for(let i=0;i<93;i++){
   let off=rnd()*.94-.47,x=192+off*w,y=148,t=(.36+.59*rnd())*(1.-off*off*1.56);
   let X=x+(rnd()-.46)*58,Y=h-h*t,a=.93+.97*rnd(),u=(Y+y)*.5;
   const brightness=.78+.25*rnd();
   const d=g.createLinearGradient(x,144,X,Y);
   d.addColorStop(0,'#83944c00');d.addColorStop(.31,'#7d9949');d.addColorStop(.55,'rgb('+~~(134*brightness)+','+~~(161*brightness)+','+~~(83*brightness)+')');
   d.addColorStop(1,'rgb('+~~(188*brightness)+','+~~(201*brightness)+','+~~(102*brightness)+')');
   g.fillStyle=d;g.beginPath();g.moveTo(x-a,y);g.quadraticCurveTo(x-3,u,X,Y);
   g.quadraticCurveTo(x+a,u,x+a,y);g.fill()
  }
 }),false)
}
function groundTufts(){
 const mat=new T.MeshLambertMaterial({map:brush(),side:T.DoubleSide,alphaTest:.41,color:0xf1f3de});
 mat.onBeforeCompile=s=>{
  s.uniforms.windTime=breeze;
  s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 anchor=instanceMatrix[3].xyz;
   float closeUp=1.-smoothstep(19.,37.,length(cameraPosition-anchor));
   transformed.y*=closeUp;
   transformed.x+=closeUp*.034*uv.y*uv.y*sin(1.43*windTime+anchor.x*1.25+anchor.z*.43);`);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize((viewMatrix*vec4(vec3(.03,1.,.04),0.)).xyz);')
 };
 const g=new T.PlaneGeometry(1,1);g.translate(0,.5,0);
 const m4=new T.Matrix4(),c=new T.Color();
 for(let arr of patches.values()){
  const mesh=new T.InstancedMesh(g,mat,arr.length*2);
  for(let j=0;j<arr.length;j++){
   const [x,y,z,H,W,A]=arr[j];
   c.setRGB(.69+rnd()*.21,.815+rnd()*.146,.69+rnd()*.13);
   for(let k=0;k<2;k++){
    m4.makeRotationY(A+k*1.5);m4.scale(new T.Vector3(W*.84,H*.84,1));m4.setPosition(x,y-.027,z);
    mesh.setMatrixAt(j*2+k,m4);mesh.setColorAt(j*2+k,c)
   }
  }
  mesh.name='nearby tufted grass';mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();mesh.visible=false;scene.add(mesh);
  clusters.push(mesh)
 }
 patches.clear()
}
function oldLeaves(){
 const leaf=texture(canvas(256,256,(g,w,h)=>{
  g.fillStyle='#e7c585';g.beginPath();g.moveTo(32,45);g.bezierCurveTo(110,34,215,43,226,226);g.bezierCurveTo(125,228,35,179,32,45);g.fill();
  g.strokeStyle='#865928';g.lineWidth=4;g.beginPath();g.moveTo(16,19);g.quadraticCurveTo(155,153,222,221);g.stroke();
  for(let j=0;j<5;j++){
   let x=67+j*23;
   g.beginPath();g.moveTo(x,x);g.lineTo(x+43,x-13);g.moveTo(x,x);g.lineTo(x-11,x+47);g.strokeStyle='#bb9953';g.lineWidth=2;g.stroke()
  }
 }),false);
 const geo=new T.PlaneGeometry(1,.73);geo.rotateX(-PI/2);
 const mat=new T.MeshLambertMaterial({map:leaf,alphaTest:.38,side:T.DoubleSide});
 const mesh=new T.InstancedMesh(geo,mat,leaves.length);
 const m=new T.Matrix4(),c=new T.Color();
 for(let i=0;i<leaves.length;i++){
  let [x,z,y]=leaves[i];const size=.086+.098*rnd();
  m.makeRotationFromEuler(new T.Euler(.035*rnd(),rnd()*TAU,.052*rnd(),'YXZ'));
  m.scale(new T.Vector3(size,1,size));m.setPosition(x,y+.002*rnd(),z);mesh.setMatrixAt(i,m);
  c.setHSL(.053+rnd()*.208,.24+rnd()*.44,.34+rnd()*.31);mesh.setColorAt(i,c)
 }
 mesh.name='a few fallen leaves';mesh.receiveShadow=true;mesh.castShadow=false;scene.add(mesh)
}
function onLawn(x,z){return !mapPolys.some(q=>inPoly(x,z,q))}
export function seedMeadow(){
 for(let s of [-1,1]){
  for(let i=0;i<2180;i++){
   const x=s*(40.02+48*rnd()),z=-274.74+23.28*rnd();
   if(onLawn(x,z)&&Math.hypot(x-s*75.25,z+262.6)>4.98)clump(x,z,.028,.053+.118*rnd());
   else if(rnd()<.106)leaves.push([x,z,.073])
  }
  for(let i=0;i<440;i++){
   let x=s*(17.3+rnd()*5.7),z=-3-rnd()*38;
   if(x>0&&Math.abs(z+24)<2.6)continue;
   if(x<0&&pools.some(q=>inPoly(x,z,q)))continue;
   clump(x,z,-.03,.121+rnd()*.19);
   if(i%13===0)leaves.push([s*(13.45+3.45*rnd()),z,.073])
  }
  for(let e of [-311,-212,-36])for(let i=0;i<194;i++){
   let x=s*(51+rnd()*36),z=e+(rnd()-.5)*(e===-311?6:12);
   if(footprints.some(q=>inBox(x,z,q.x,q.z,q.w,q.d,.1))||streets.some(q=>inBox(x,z,...q,.61))||pools.some(q=>inPoly(x,z,q)))continue;
   clump(x,z,-.026,.137+.176*rnd())
  }
  for(let j=0;j<12;j++){
   let z=-119-rnd()*22,x=s*(88+rnd()*6);leaves.push([x,z,.13])
  }
 }
 for(let j=0;j<5;j++){
  let z=-225.5-j*26.95;
  for(let i=0;i<271;i++){
   let x=-328+rnd()*56.41,u=rnd()>.5?-1:1,d=3.03+rnd()*1.34;
   clump(x,z+u*d,-.029,.091+.13*rnd());
   if(i%14===0)leaves.push([x,z+u*(1.37+rnd()*1.35),.049])
  }
 }
 for(let i=0;i<862;i++){
  clump(-159+rnd()*120,-.83-rnd()*3.99,-.03,.131+rnd()*.208)
 }
 for(const [x,z,r] of trees){
  if((x< -35&&x> -163&&z> -9&&z< -4)||(Math.abs(x)>36&&Math.abs(x)<88&&z< -254&&z> -273)){
   for(let j=0;j<25;j++){
    let a=rnd()*TAU,l=r*(.29+rnd()*.46),X=x+l*Math.cos(a),Z=z+l*Math.sin(a);
    if(z>-9&&!inPoly(X,Z,pools[0])&&Z<-.12)leaves.push([X,Z,.049])
   }
  }
 }
 groundTufts();oldLeaves()
}
export function meadowFrame(){
 const p=cam.position;
 if(clusters.length)clusters[0].material.color.set([0xe9f5c6,0xf1f3de,0xfed396,0xc3b39c][sim.season]);
 for(let mesh of clusters){
  const s=mesh.boundingSphere;
  mesh.visible=sim.quality>0&&p.distanceToSquared(s.center)<(37+s.radius)**2
 }
}
