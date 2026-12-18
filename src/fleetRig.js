// Mint vehicles, CC0 1.0. See NOTICE.txt for the model sources.
import fleet from './fleet.asset.js';
import {roadShadow} from './fleetShadow.js';
import {parkingPlane} from './fleetContact.js';
import {T,sim,software,chunkGroup,plane,quad,attachBatch} from './gfx.js';
import {coachwork,wheelFinish,fleetTrim} from './fleetSurface.js';
const meshes=new Map(),overlays=new Map(),cache=new WeakMap();
const kind=i=>[0,1,2,0,2,0,0,1,2,0,0,2][i%12]??0;
const label=['saloon','electric compact','touring SUV'];
function bits(s,C){
 const b=atob(s),v=new Uint8Array(b.length);
 for(let j=0;j<v.length;j++)v[j]=b.charCodeAt(j);
 return new C(v.buffer)
}
function item(g,name){
 g.name=name;g.userData.sharedInTown=true;
 if(!g.boundingSphere)g.computeBoundingSphere();
 return g
}
function geometry(id){
 if(meshes.has(id))return meshes.get(id);
 const a=fleet[id],decode=(s,C,n,unit=true)=>new T.BufferAttribute(bits(s,C),n,unit);
 const readPos=s=>new T.BufferAttribute(Float32Array.from(bits(s,Int16Array),v=>v/12000),3);
 const base=new T.BufferGeometry();
 base.setAttribute('position',readPos(a.p));
 base.setAttribute('normal',decode(a.n,Int8Array,3));
 base.setAttribute('uv',decode(a.u,Uint16Array,2));
 base.setIndex(decode(a.i,Uint16Array,1,false));item(base,a.name+' · all');
 function reuse(name,index=base.index){
  const g=new T.BufferGeometry();
  for(const [k,v] of Object.entries(base.attributes))g.setAttribute(k,v);
  g.setIndex(index);g.boundingSphere=base.boundingSphere;return item(g,a.name+' · '+name)
 }
 const mid=reuse('medium',decode(a.mid,Uint16Array,1,false));
 const far=new T.BufferGeometry(),[p,n,c,i]=a.far;
 far.setAttribute('position',readPos(p));far.setAttribute('normal',decode(n,Int8Array,3));
 far.setAttribute('baked',decode(c,Uint8Array,3));far.setIndex(decode(i,Uint16Array,1,false));
 item(far,a.name+' · horizon');
 const [shell,...wheels]=a.cuts.slice(0,-1).map((cut,j)=>{
  const g=reuse(j?'wheel '+j:'shell');
  g.setDrawRange(cut,a.cuts[j+1]-cut);
  if(j)g.boundingSphere=new T.Sphere(new T.Vector3(...a.axles[j-1]),a.radius+.041);
  return g
 });
 const tuple={base,mid,far,shell,wheels};meshes.set(id,tuple);return tuple
}
// Bake all parked cars of one shape within a cell into just one draw. Each
// LOD holds transforms, not copies of the mesh atlas. The local cell origin
// tracks both nested property rotations and the street renderer's culling.
function parkedBatch(parent,items){
 const id=items[0].id,a=fleet[id],g=geometry(id);
 const node=new T.LOD();node.name='kerbside · '+label[id];
 const centre=new T.Vector3();for(const p of items){centre.x+=p.x;centre.z+=p.z}
 centre.divideScalar(items.length);node.position.copy(centre);
 const m=new T.Matrix4(),paint=new T.Color(),rot=new T.Euler(0,0,0,'YXZ');
 let radius=0;
 for(let p of items)radius=Math.max(radius,Math.hypot(p.x-centre.x,p.z-centre.z));
 for(const [j,type,d] of [[0,'base',0],[1,'mid',(software?17:26)+radius],[2,'far',(software?46:78)+radius]]){
  const mesh=new T.InstancedMesh(g[type],coachwork(a,id,null,j===2),items.length);
  mesh.name='parked '+label[id]+' · '+type;mesh.userData.fleet=true;
  for(const [k,p] of items.entries()){
   rot.set(p.pitch,p.a,p.roll,'YXZ');
   mesh.setMatrixAt(k,m.makeRotationFromEuler(rot).setPosition(p.x-centre.x,p.y,p.z-centre.z));
   mesh.setColorAt(k,paint.set(p.color))
  }
  mesh.receiveShadow=true;mesh.castShadow=true;mesh.visible=j===2;
  mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;mesh.updateMatrix();
  node.addLevel(mesh,d,.085)
 }
 node.matrixAutoUpdate=false;node.updateMatrix();parent.add(node)
}
export function parkFleet(x,z,a,deck,color,index){
 const id=kind(index),cell=63,model=fleet[id],fit=parkingPlane(model,x,z,a,deck);
 const {y,roll,pitch,h,sample}=fit;
 attachBatch('fleet:'+id+':'+Math.floor(x/cell)+':'+Math.floor(z/cell),{id,x,z,a,y,roll,pitch,color},parkedBatch);
 const c=Math.cos(a),s=Math.sin(a),white='#ffffff';
 if(typeof deck==='number'){
  plane(x,deck+.0017,z,3.474,5.74,white,'lowAO',0,-a)
 }else{
  // A shadow over a kerb must lie on the two paving planes, not float
  // between the two axles. Subdivide only non-flat receivers, in the same
  // lowAO batch, and keep the original texture continuous across the cuts.
  const pt=(u,v)=>[x+u*c+v*s,sample(u,v)+.0021,z-u*s+v*c];
  const U=[-1.737,-.8,0,.8,1.737],V=[2.87,1.34,0,-1.345,-2.87];
  const grid=V.map(v=>U.map(u=>pt(u,v)));
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   const l=.5+U[k]/3.474,r=.5+U[k+1]/3.474,b=.5-V[j]/5.74,t=.5-V[j+1]/5.74;
   quad([grid[j][k],grid[j][k+1],grid[j+1][k+1],grid[j+1][k]],white,'lowAO',[l,b,r,b,r,t,l,t],[0,1,0])
  }
 }
 for(const [i,[u,,v]] of model.axles.entries()){
  plane(x+u*c+v*s,h[i]+.0028,z-u*s+v*c,.59,.779,white,'lowAO',0,-a)
 }
}
function signal(id,mode){
 const key=id+' '+mode;
 if(!overlays.has(key)){
  const a=fleet[id],base=geometry(id).shell,p=base.attributes.position,I=base.index.array;
  const g=new T.BufferGeometry(),v=[],uv=[],ix=[],group=new Map();
  function vertex(i){
   if(group.has(i))return group.get(i);const j=v.length/3;group.set(i,j);
   const x=p.getX(i),y=p.getY(i);v.push(x,y,p.getZ(i)+.0043);uv.push(.5+.5*x,y*.5);return j
  }
  for(let j=0;j<base.drawRange.count;j+=3){
   const A=I[j],B=I[j+1],C=I[j+2];
   if(Math.max(p.getZ(A),p.getZ(B),p.getZ(C))<a.size[2]*.5-.55)continue;
   if(Math.max(p.getY(A),p.getY(B),p.getY(C))<.752||Math.min(p.getY(A),p.getY(B),p.getY(C))>1.556)continue;
   ix.push(vertex(A),vertex(B),vertex(C))
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const m=new T.MeshBasicMaterial({map:fleetTrim(id,mode),transparent:true,depthWrite:false,alphaTest:.019,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  m.name=mode===1?'stop light optical lens':'reverse light optical lens';
  overlays.set(key,[item(g,m.name),m])
 }
 const mesh=new T.Mesh(...overlays.get(key));mesh.visible=false;mesh.name=mode===1?'traffic stop':'traffic reverse';return mesh
}
export function movingFleet(color,index){
 const id=kind(index),a=fleet[id],g=geometry(id),paint=coachwork(a,id,color);
 const root=new T.Group(),near=new T.Group();root.userData.model=id;
 near.name='independent axles';root.add(near);
 const shell=new T.Mesh(g.shell,paint);shell.name='coachwork · '+label[id];shell.receiveShadow=true;near.add(shell);
 for(let i=0;i<4;i++){
  const mount=new T.Group(),tread=new T.Group(),wheel=new T.Mesh(g.wheels[i],wheelFinish(a));
  mount.name='car axle '+i;mount.position.set(...a.axles[i]);tread.name='road wheel '+i;
  wheel.name='tyre sidewall '+i;wheel.position.copy(mount.position).negate();wheel.receiveShadow=true;
  wheel.matrixAutoUpdate=false;wheel.updateMatrix();tread.add(wheel);mount.add(tread);near.add(mount)
 }
 near.add(signal(id,1),signal(id,2));
 const mid=new T.Mesh(g.mid,paint),far=new T.Mesh(g.far,coachwork(a,id,color,true));
 mid.name='traffic · medium';far.name='traffic · horizon';mid.visible=far.visible=false;
 mid.receiveShadow=true;far.receiveShadow=true;root.add(mid,far);
 const ground=chunkGroup(g=>{
  g.add(roadShadow(a,id));
  for(let j of [-1,1])plane(j*.604,.073,-4.93,3.27,6.764,'#fffadd','lightCone',0,j*.075)
 },false);
 ground.name='tyre contacts';root.add(ground);return root
}
// Resolve references only after cloning; never put cyclic Object3D handles
// into the source template's JSON-serialized userData.
function register(body){
 if(cache.has(body))return cache.get(body);
 const by=n=>body.getObjectByName(n),axles=[];
 for(let j=0;j<4;j++)axles.push({mount:by('car axle '+j),tread:by('road wheel '+j),front:j%2===0});
 const a=fleet[body.userData.model];
 const meta={axles,r:a.radius,span:a.axles[1][2]-a.axles[0][2],near:by('independent axles'),mid:by('traffic · medium'),
  far:by('traffic · horizon'),ground:by('tyre contacts'),beam:by('lightCone'),stop:by('traffic stop'),reverse:by('traffic reverse'),
  travelled:0,yaw:0,lastSpeed:0,lock:0};
 cache.set(body,meta);return meta
}
export function rotatingCar(body){
 const m=register(body);Object.assign(body.userData,{axles:m.axles,stop:m.stop,reverse:m.reverse});
 m.stop.name='brake lamps';m.reverse.name='reverse lamps';
 // Move only the sprung coachwork. The axle centres, tyre shadows and
 // beam footprint stay on the carriageway even under maximum lateral load.
 const shell=m.near.children.find(o=>o.name.startsWith('coachwork'));
 const pivot=m.sprung=new T.Group();pivot.name='sprung chassis';m.near.add(pivot);
 const id=body.userData.model;
 m.left=signal(id,3);m.right=signal(id,4);
 m.left.name='left turn signal';m.right.name='right turn signal';
 for(const part of [shell,m.stop,m.reverse,m.left,m.right]){
  part.position.y=-.55;part.updateMatrix();pivot.add(part)
 }pivot.position.y=.55;
 m.near.visible=true;m.mid.visible=m.far.visible=false
}
function spin(meta,angle,phase,phases){
 const k=Math.tan(angle);
 let i=0;
 for(const {mount,tread,front} of meta.axles){
  mount.rotation.y=front?-Math.atan(k/(1-mount.position.x*k/meta.span)):0;
  tread.rotation.x=-(phases?phases[i++]:phase)
 }
}
export function animateCar(body,q){
 const m=register(body),c=q.car;spin(m,q.wheelAngle,q.tyrePhase,c.wheel);
 m.sprung.position.y=.55+c.heave;
 m.sprung.rotation.set(c.pitch,0,c.roll,'YXZ');
 m.left.visible=c.signal<0&&c.blink;m.right.visible=c.signal>0&&c.blink;
 m.stop.visible=q.stopLights;m.reverse.visible=q.speed<-.02;
 if(m.beam)m.beam.visible=sim.night||sim.sunset
}
export function trafficWheels(body,q){
 const m=register(body),near=q.dist<(software?31:51),far=q.dist>(software?73:109);
 m.near.visible=near;m.mid.visible=!near&&!far;m.far.visible=far;
 m.ground.visible=!far;
 if(m.beam)m.beam.visible=!far&&(sim.night||sim.sunset);
 const yaw=body.rotation.y,ds=q.travel-m.travelled;
 if(near){
  // Curvature inferred from lane travel, not a new traffic controller.
  if(ds>.00005&&ds<2.5){
   const d=Math.atan2(Math.sin(yaw-m.yaw),Math.cos(yaw-m.yaw));
   m.lock+=.49*(Math.max(-.56,Math.min(.56,-Math.atan(m.span*d/ds)))-m.lock)
  }else if(ds>2.49||ds<0)m.lock=0;
  spin(m,m.lock,q.travel/m.r);
  m.stop.visible=q.speed<.226||q.speed+.008<m.lastSpeed;m.reverse.visible=false
 }
 m.yaw=yaw;m.travelled=q.travel;m.lastSpeed=q.speed
}
