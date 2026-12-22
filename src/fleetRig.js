// Mint vehicles, CC0 1.0. See NOTICE.txt for the model sources.
import fleet from './fleet.asset.js';
import STREET_CARS_EXTRA from './streetCarsExtra.asset.js';
import {roadShadow} from './fleetShadow.js';
import {parkingPlane} from './fleetContact.js';
import {T,sim,software,chunkGroup,plane,quad,attachBatch,canvas} from './gfx.js';
import {coachwork,wheelFinish,fleetTrim} from './fleetSurface.js';
const meshes=new Map(),overlays=new Map(),cache=new WeakMap();
const extraAssets=new Map();
let extraShadowTex=null,extraGlowTex=null,flashGeo=null,flashMatBase=null,stopGeoExtra=null,stopMatBase=null;
const kind=i=>[0,1,2,0,2,0,0,1,2,0,0,2][i%12]??0;
const label=['saloon','electric compact','touring SUV'];
export const STREET_CAR_META={
 saloon:{type:'saloon',label:'家用轿车',legacyId:0,extraKey:null,topSpeed:24.5,accel:5.2,hasSiren:false,size:[1.84,1.46,4.58],defaultColor:'#f7f4ee'},
 ev:{type:'ev',label:'新能源代步车',legacyId:1,extraKey:null,topSpeed:22.5,accel:5.6,hasSiren:false,size:[1.76,1.54,4.18],defaultColor:'#e8f3ee'},
 suv:{type:'suv',label:'城市SUV',legacyId:2,extraKey:null,topSpeed:25.5,accel:5.1,hasSiren:false,size:[1.92,1.72,4.74],defaultColor:'#354f68'},
 taxi:{type:'taxi',label:STREET_CARS_EXTRA.taxi?.label||'新能源出租车',legacyId:-1,extraKey:'taxi',topSpeed:STREET_CARS_EXTRA.taxi?.topSpeed||24,accel:STREET_CARS_EXTRA.taxi?.accel||5.4,hasSiren:false,size:STREET_CARS_EXTRA.taxi?.size||[1.84,1.56,4.55],defaultColor:'#f2c94c'},
 sports:{type:'sports',label:STREET_CARS_EXTRA.sports?.label||'蓝色超跑',legacyId:-1,extraKey:'sports',topSpeed:STREET_CARS_EXTRA.sports?.topSpeed||38,accel:STREET_CARS_EXTRA.sports?.accel||8.8,hasSiren:false,size:STREET_CARS_EXTRA.sports?.size||[1.94,1.26,4.50],defaultColor:'#1e6bff'},
 police:{type:'police',label:STREET_CARS_EXTRA.police?.label||'巡逻警车',legacyId:-1,extraKey:'police',topSpeed:STREET_CARS_EXTRA.police?.topSpeed||31,accel:STREET_CARS_EXTRA.police?.accel||7.2,hasSiren:true,size:STREET_CARS_EXTRA.police?.size||[1.88,1.62,4.72],defaultColor:'#1e2a3a'},
 pickup:{type:'pickup',label:STREET_CARS_EXTRA.pickup?.label||'电动皮卡',legacyId:-1,extraKey:'pickup',topSpeed:STREET_CARS_EXTRA.pickup?.topSpeed||26,accel:STREET_CARS_EXTRA.pickup?.accel||5.8,hasSiren:false,size:STREET_CARS_EXTRA.pickup?.size||[1.96,1.82,5.18],defaultColor:'#5a6b78'},
 van:{type:'van',label:STREET_CARS_EXTRA.van?.label||'城市物流厢车',legacyId:-1,extraKey:'van',topSpeed:STREET_CARS_EXTRA.van?.topSpeed||22,accel:STREET_CARS_EXTRA.van?.accel||4.6,hasSiren:false,size:STREET_CARS_EXTRA.van?.size||[1.94,2.18,4.92],defaultColor:'#eef1f5'}
};
export const STREET_CAR_TYPES=Object.keys(STREET_CAR_META);
// Index 8 is reserved for the city bus to preserve 100% compatibility with flow.js & vehicles.js.
export const TRAFFIC_SLOTS=[
 {type:'saloon',color:'#f7f4ee'},
 {type:'ev',color:'#e8f3ee'},
 {type:'suv',color:'#354f68'},
 {type:'taxi',color:'#f2c94c'},
 {type:'saloon',color:'#8c4341'},
 {type:'sports',color:'#1e6bff'},
 {type:'pickup',color:'#5a6b78'},
 {type:'van',color:'#eef1f5'},
 {type:'bus',color:'#e4f0ec'},
 {type:'police',color:'#1e2a3a'},
 {type:'taxi',color:'#36a374'},
 {type:'suv',color:'#414d5d'},
 {type:'pickup',color:'#3f5e4d'},
 {type:'van',color:'#dce7ef'},
 {type:'ev',color:'#6aa89d'},
 {type:'saloon',color:'#bec4ca'}
];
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
function ensureExtraShared(){
 if(!extraShadowTex){
  const c=canvas(128,256,(g,w,h)=>{
   g.clearRect(0,0,w,h);
   const gr=g.createRadialGradient(w*.5,h*.5,8,w*.5,h*.5,h*.48);
   gr.addColorStop(0,'rgba(8,14,22,0.56)');
   gr.addColorStop(.55,'rgba(8,14,22,0.34)');
   gr.addColorStop(.82,'rgba(8,14,22,0.12)');
   gr.addColorStop(1,'rgba(8,14,22,0)');
   g.save();g.scale(1,1);g.fillStyle=gr;g.fillRect(0,0,w,h);g.restore();
  });
  extraShadowTex=new T.CanvasTexture(c);
  extraShadowTex.name='extra car contact shadow';
 }
 if(!extraGlowTex){
  const c=canvas(64,64,(g,w,h)=>{
   g.clearRect(0,0,w,h);
   const gr=g.createRadialGradient(w*.5,h*.5,2,w*.5,h*.5,w*.48);
   gr.addColorStop(0,'rgba(255,255,255,0.95)');
   gr.addColorStop(.4,'rgba(255,255,255,0.42)');
   gr.addColorStop(1,'rgba(255,255,255,0)');
   g.fillStyle=gr;g.fillRect(0,0,w,h);
  });
  extraGlowTex=new T.CanvasTexture(c);
  if('colorSpace'in extraGlowTex&&T.SRGBColorSpace)extraGlowTex.colorSpace=T.SRGBColorSpace;
  extraGlowTex.name='vehicle optical glow';
 }
 if(!flashGeo){
  flashGeo=new T.PlaneGeometry(.76,.56);
  flashMatBase=new T.MeshBasicMaterial({color:0xfff6d4,map:extraGlowTex,transparent:true,opacity:.92,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 }
 if(!stopGeoExtra){
  stopGeoExtra=new T.BoxGeometry(.34,.11,.04);
  stopMatBase=new T.MeshBasicMaterial({color:0xff241c});
 }
}
function extraCarAssets(key){
 if(extraAssets.has(key))return extraAssets.get(key);
 ensureExtraShared();
 const a=STREET_CARS_EXTRA[key];
 if(!a)return null;
 const scale=a.scale||6000;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(bits(a.p,Int16Array),v=>v/scale),3));
 geo.setAttribute('normal',new T.BufferAttribute(bits(a.n,Int8Array),3,true));
 geo.setAttribute('uv',new T.BufferAttribute(bits(a.u,Uint16Array),2,true));
 geo.setIndex(new T.BufferAttribute(bits(a.i,Uint16Array),1,false));
 item(geo,a.name+' · cc0');
 const map=new T.TextureLoader().load('data:image/jpeg;base64,'+a.albedo);
 map.flipY=false;map.anisotropy=4;
 if('colorSpace'in map&&T.SRGBColorSpace)map.colorSpace=T.SRGBColorSpace;
 map.name=a.name+'.albedo';
 const mat=new T.MeshStandardMaterial({map,roughness:.36,metalness:.14});
 mat.name=a.name+' · coachwork';
 const shadowGeo=new T.PlaneGeometry(a.size[0]*1.34,a.size[2]*1.22);
 shadowGeo.rotateX(-Math.PI/2);item(shadowGeo,a.name+' · shadow');
 const shadowMat=new T.MeshBasicMaterial({map:extraShadowTex,transparent:true,depthWrite:false,opacity:.88});
 const pack={a,geo,map,mat,shadowGeo,shadowMat};
 extraAssets.set(key,pack);
 return pack
}
function makeHeadlightFlash(size){
 ensureExtraShared();
 const g=new T.Group();g.name='headlight flash';g.visible=false;
 const xOff=Math.min(.74,(size?.[0]||1.84)*.36);
 const yOff=Math.min(.88,(size?.[1]||1.48)*.52);
 const zOff=-(size?.[2]||4.55)*.5-.06;
 for(const s of [-1,1]){
  const m=new T.Mesh(flashGeo,flashMatBase);
  m.position.set(s*xOff,yOff,zOff);m.rotation.y=Math.PI;g.add(m)
 }
 return g
}
function makePoliceLightbar(size){
 ensureExtraShared();
 const bar=new T.Group();bar.name='police lightbar';
 const roofY=(size?.[1]||1.62)+.012;
 bar.position.set(0,roofY,-.14);
 const baseMat=new T.MeshStandardMaterial({color:0x1b2028,roughness:.35,metalness:.6});
 const base=new T.Mesh(new T.BoxGeometry(1.12,.055,.22),baseMat);
 base.position.y=.028;bar.add(base);
 const centerMat=new T.MeshStandardMaterial({color:0xf2f7ff,emissive:0xdbeeff,emissiveIntensity:.35,roughness:.2});
 const center=new T.Mesh(new T.BoxGeometry(.22,.072,.19),centerMat);
 center.position.y=.066;bar.add(center);
 const redMat=new T.MeshStandardMaterial({color:0xff2030,emissive:0xff1a2a,emissiveIntensity:.55,roughness:.16,metalness:.08});
 const blueMat=new T.MeshStandardMaterial({color:0x1c75ff,emissive:0x1a74ff,emissiveIntensity:.55,roughness:.16,metalness:.08});
 const redLens=new T.Mesh(new T.BoxGeometry(.40,.082,.20),redMat);
 redLens.name='police red lens';redLens.position.set(-.33,.072,0);bar.add(redLens);
 const blueLens=new T.Mesh(new T.BoxGeometry(.40,.082,.20),blueMat);
 blueLens.name='police blue lens';blueLens.position.set(.33,.072,0);bar.add(blueLens);
 const glowGeo=new T.PlaneGeometry(.92,.92);
 const redGlowMat=new T.MeshBasicMaterial({color:0xff2838,map:extraGlowTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 const blueGlowMat=new T.MeshBasicMaterial({color:0x2a88ff,map:extraGlowTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 const redGlow=new T.Mesh(glowGeo,redGlowMat);
 redGlow.name='police red glow';redGlow.position.set(-.34,.11,0);bar.add(redGlow);
 const redGlow2=new T.Mesh(glowGeo,redGlowMat);
 redGlow2.name='police red glow cross';redGlow2.position.set(-.34,.11,0);redGlow2.rotation.y=Math.PI*.5;bar.add(redGlow2);
 const blueGlow=new T.Mesh(glowGeo,blueGlowMat);
 blueGlow.name='police blue glow';blueGlow.position.set(.34,.11,0);bar.add(blueGlow);
 const blueGlow2=new T.Mesh(glowGeo,blueGlowMat);
 blueGlow2.name='police blue glow cross';blueGlow2.position.set(.34,.11,0);blueGlow2.rotation.y=Math.PI*.5;bar.add(blueGlow2);
 return bar
}
function buildExtraCar(key,color){
 const pack=extraCarAssets(key);
 if(!pack)return movingFleet(color||'#354f68',2);
 const {a,geo,mat,shadowGeo,shadowMat}=pack;
 const root=new T.Group(),near=new T.Group();
 root.userData.model=-1;
 root.userData.extraKey=key;
 root.userData.carType=key;
 root.userData.carColor=color||STREET_CAR_META[key]?.defaultColor||'#ffffff';
 near.name='independent axles';root.add(near);
 const shell=new T.Mesh(geo,mat);
 shell.name='coachwork · '+key;
 shell.position.y=-.015;
 shell.receiveShadow=true;
 near.add(shell);
 const stop=new T.Group();stop.name='traffic stop';stop.visible=false;
 const sx=a.size[0]*.34,sy=Math.min(1.12,a.size[1]*.52),sz=a.size[2]*.5+.015;
 for(const side of [-1,1]){
  const l=new T.Mesh(stopGeoExtra,stopMatBase);
  l.position.set(side*sx,sy,sz);stop.add(l)
 }
 near.add(stop);
 const rev=new T.Group();rev.name='traffic reverse';rev.visible=false;near.add(rev);
 near.add(makeHeadlightFlash(a.size));
 if(key==='police')near.add(makePoliceLightbar(a.size));
 const ground=chunkGroup(g=>{
  const sh=new T.Mesh(shadowGeo,shadowMat);
  sh.name='car · projected shadow';sh.position.y=.024;sh.renderOrder=2;g.add(sh);
  for(let j of [-1,1])plane(j*.604,.073,-(a.size[2]*.5+2.6),3.27,6.764,'#fffadd','lightCone',0,j*.075)
 },false);
 ground.name='tyre contacts';root.add(ground);
 root.name='street car · '+key;
 return root
}
export function movingFleet(color,index){
 const id=kind(index),a=fleet[id],g=geometry(id),paint=coachwork(a,id,color);
 const root=new T.Group(),near=new T.Group();root.userData.model=id;
 root.userData.carType=id===0?'saloon':id===1?'ev':'suv';
 root.userData.carColor=color||'#f7f4ee';
 near.name='independent axles';root.add(near);
 const shell=new T.Mesh(g.shell,paint);shell.name='coachwork · '+label[id];shell.receiveShadow=true;near.add(shell);
 for(let i=0;i<4;i++){
  const mount=new T.Group(),tread=new T.Group(),wheel=new T.Mesh(g.wheels[i],wheelFinish(a));
  mount.name='car axle '+i;mount.position.set(...a.axles[i]);tread.name='road wheel '+i;
  wheel.name='tyre sidewall '+i;wheel.position.copy(mount.position).negate();wheel.receiveShadow=true;
  wheel.matrixAutoUpdate=false;wheel.updateMatrix();tread.add(wheel);mount.add(tread);near.add(mount)
 }
 near.add(signal(id,1),signal(id,2),makeHeadlightFlash(a.size));
 const mid=new T.Mesh(g.mid,paint),far=new T.Mesh(g.far,coachwork(a,id,color,true));
 mid.name='traffic · medium';far.name='traffic · horizon';mid.visible=far.visible=false;
 mid.receiveShadow=true;far.receiveShadow=true;root.add(mid,far);
 const ground=chunkGroup(g=>{
  g.add(roadShadow(a,id));
  for(let j of [-1,1])plane(j*.604,.073,-4.93,3.27,6.764,'#fffadd','lightCone',0,j*.075)
 },false);
 ground.name='tyre contacts';root.add(ground);return root
}
export function createStreetCar(type='suv',color=null){
 const meta=STREET_CAR_META[type]||STREET_CAR_META.suv;
 const c=color||meta.defaultColor;
 if(meta.extraKey)return buildExtraCar(meta.extraKey,c);
 return movingFleet(c,meta.legacyId)
}
// Resolve references only after cloning; never put cyclic Object3D handles
// into the source template's JSON-serialized userData.
function register(body){
 if(cache.has(body))return cache.get(body);
 const by=n=>body.getObjectByName(n);
 const isExtra=!!body.userData.extraKey;
 let lightbar=null;
 const bar=by('police lightbar');
 if(bar){
  const redLens=bar.getObjectByName('police red lens');
  const blueLens=bar.getObjectByName('police blue lens');
  const redGlow=bar.getObjectByName('police red glow');
  const redGlow2=bar.getObjectByName('police red glow cross');
  const blueGlow=bar.getObjectByName('police blue glow');
  const blueGlow2=bar.getObjectByName('police blue glow cross');
  // Clone materials per car instance so strobing never leaks across clones.
  if(redLens?.material)redLens.material=redLens.material.clone();
  if(blueLens?.material)blueLens.material=blueLens.material.clone();
  if(redGlow?.material){const m=redGlow.material.clone();redGlow.material=m;if(redGlow2)redGlow2.material=m}
  if(blueGlow?.material){const m=blueGlow.material.clone();blueGlow.material=m;if(blueGlow2)blueGlow2.material=m}
  lightbar={bar,redLens,blueLens,redGlow,blueGlow};
 }
 if(isExtra){
  const meta={extra:true,axles:[],r:.34,span:2.72,near:by('independent axles'),mid:null,far:null,
   ground:by('tyre contacts'),beam:by('lightCone'),stop:by('traffic stop'),reverse:by('traffic reverse'),
   flash:by('headlight flash'),lightbar,travelled:0,yaw:0,lastSpeed:0,lock:0};
  cache.set(body,meta);return meta
 }
 const axles=[];
 for(let j=0;j<4;j++)axles.push({mount:by('car axle '+j),tread:by('road wheel '+j),front:j%2===0});
 const a=fleet[body.userData.model];
 const meta={extra:false,axles,r:a.radius,span:a.axles[1][2]-a.axles[0][2],near:by('independent axles'),mid:by('traffic · medium'),
  far:by('traffic · horizon'),ground:by('tyre contacts'),beam:by('lightCone'),stop:by('traffic stop'),reverse:by('traffic reverse'),
  flash:by('headlight flash'),lightbar,travelled:0,yaw:0,lastSpeed:0,lock:0};
 cache.set(body,meta);return meta
}
export function updatePoliceLightbar(body,active,time=sim.time){
 const m=register(body);
 const lb=m.lightbar;
 if(!lb)return;
 const dusk=!!(sim.night||sim.sunset);
 if(active){
  // Rapid alternating double-strobe red/blue patrol pattern
  const phase=(time*7.2)%2;
  const redOn=(phase<.32)||(phase>.44&&phase<.78);
  const blueOn=(phase>1.0&&phase<1.32)||(phase>1.44&&phase<1.78);
  if(lb.redLens?.material)lb.redLens.material.emissiveIntensity=redOn?4.4:.22;
  if(lb.blueLens?.material)lb.blueLens.material.emissiveIntensity=blueOn?4.4:.22;
  if(lb.redGlow?.material)lb.redGlow.material.opacity=redOn?.90:0;
  if(lb.blueGlow?.material)lb.blueGlow.material.opacity=blueOn?.90:0;
 }else{
  const idle=dusk?.75:.22;
  if(lb.redLens?.material)lb.redLens.material.emissiveIntensity=idle;
  if(lb.blueLens?.material)lb.blueLens.material.emissiveIntensity=idle;
  if(lb.redGlow?.material)lb.redGlow.material.opacity=dusk?.16:0;
  if(lb.blueGlow?.material)lb.blueGlow.material.opacity=dusk?.16:0;
 }
}
export function rotatingCar(body){
 const m=register(body);Object.assign(body.userData,{axles:m.axles,stop:m.stop,reverse:m.reverse});
 if(m.stop)m.stop.name='brake lamps';
 if(m.reverse)m.reverse.name='reverse lamps';
 // Move only the sprung coachwork. The axle centres, tyre shadows and
 // beam footprint stay on the carriageway even under maximum lateral load.
 const shell=m.near.children.find(o=>o.name.startsWith('coachwork'));
 const pivot=m.sprung=new T.Group();pivot.name='sprung chassis';m.near.add(pivot);
 if(m.extra){
  const parts=[shell,m.stop,m.reverse,m.flash,m.lightbar?.bar].filter(Boolean);
  for(const part of parts){
   part.position.y-=.55;part.updateMatrix();pivot.add(part)
  }
  pivot.position.y=.55;m.near.visible=true;return
 }
 const id=body.userData.model;
 m.left=signal(id,3);m.right=signal(id,4);
 m.left.name='left turn signal';m.right.name='right turn signal';
 for(const part of [shell,m.stop,m.reverse,m.left,m.right,m.flash].filter(Boolean)){
  part.position.y=-.55;part.updateMatrix();pivot.add(part)
 }pivot.position.y=.55;
 m.near.visible=true;m.mid.visible=m.far.visible=false
}
function spin(meta,angle,phase,phases){
 if(!meta.axles.length)return;
 const k=Math.tan(angle);
 let i=0;
 for(const {mount,tread,front} of meta.axles){
  mount.rotation.y=front?-Math.atan(k/(1-mount.position.x*k/meta.span)):0;
  tread.rotation.x=-(phases?phases[i++]:phase)
 }
}
export function animateCar(body,q){
 const m=register(body),c=q.car;spin(m,q.wheelAngle,q.tyrePhase,c.wheel);
 if(m.sprung){
  m.sprung.position.y=.55+c.heave;
  m.sprung.rotation.set(c.pitch,0,c.roll,'YXZ');
 }
 if(m.left)m.left.visible=c.signal<0&&c.blink;
 if(m.right)m.right.visible=c.signal>0&&c.blink;
 if(m.stop)m.stop.visible=q.stopLights;
 if(m.reverse)m.reverse.visible=q.speed<-.02;
 if(m.beam)m.beam.visible=sim.night||sim.sunset;
 if(m.lightbar)updatePoliceLightbar(body,!!q.sirenOn,sim.time);
}
export function trafficWheels(body,q){
 const m=register(body),near=q.dist<(software?31:51),far=q.dist>(software?73:109);
 if(m.extra){
  m.near.visible=true;
  if(m.ground)m.ground.visible=!far;
  if(m.beam)m.beam.visible=!far&&(sim.night||sim.sunset);
  if(m.stop)m.stop.visible=q.speed<.226||q.speed+.008<m.lastSpeed||!!q.stoppedByPlayer;
  if(m.flash)m.flash.visible=(q.flashTimer||0)>0&&Math.sin(sim.time*26)>0;
  if(m.lightbar)updatePoliceLightbar(body,!!q.stoppedByPlayer||(sim.time%9<2.2),sim.time);
  m.yaw=body.rotation.y;m.travelled=q.travel;m.lastSpeed=q.speed;
  return
 }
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
  m.stop.visible=q.speed<.226||q.speed+.008<m.lastSpeed||!!q.stoppedByPlayer;m.reverse.visible=false
 }
 if(m.flash)m.flash.visible=(q.flashTimer||0)>0&&Math.sin(sim.time*26)>0;
 m.yaw=yaw;m.travelled=q.travel;m.lastSpeed=q.speed
}
