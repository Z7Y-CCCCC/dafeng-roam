// Grab3D, CC0 1.0. See NOTICE.txt for attribution.
// One immutable indexed skin and texture set per LOD; the pose is per person.
// No loaders, remote avatars, or animation services are used during play.
import * as T from 'three';
import {fitTraveller} from './studioWardrobe.js';
import man from './man-in-t-shirt.asset.js';
import woman from './woman-in-sweater.asset.js';
import faces from './peopleHeads.asset.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const X=V(1),Y=V(0,1),Z=V(0,0,1),TAU=2*Math.PI;
const sat=t=>Math.max(0,Math.min(1,t));
const temp=V(),qa=Q(),qb=Q();
const clips=new Map(),geometries=new Map(),materials=new Map(),textures=new Map();
const bits=(s,C)=>{
 const chars=atob(s),v=new Uint8Array(chars.length);
 for(let i=0;i<chars.length;i++)v[i]=chars.charCodeAt(i);
 return new C(v.buffer)
};
function image(a,key){
 const id=a.name+key;
 if(!textures.has(id)){
  const t=new T.TextureLoader().load('data:image/jpeg;base64,'+a[key]);
  t.name=id;t.flipY=false;t.anisotropy=4;
  if(key==='albedo')t.colorSpace=T.SRGBColorSpace;
  textures.set(id,t)
 }
 return textures.get(id)
}
function geometry(a,high){
 const id=a.name+(high?' body':' crowd');
 if(geometries.has(id))return geometries.get(id);
 const [p,u,n,w,j,i]=(high&&a.high)?a.high:a.near,g=new T.BufferGeometry();g.name=id;
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(bits(p,Int16Array),v=>v/16000),3));
 g.setAttribute('uv',new T.BufferAttribute(bits(u,Uint16Array),2,true));
 g.setAttribute('normal',new T.BufferAttribute(bits(n,Int8Array),3,true));
 g.setAttribute('skinWeight',new T.BufferAttribute(bits(w,Uint8Array),4,true));
 g.setAttribute('skinIndex',new T.BufferAttribute(bits(j,Uint8Array),4));
 g.setIndex(new T.BufferAttribute(bits(i,Uint16Array),1));
 g.boundingSphere=new T.Sphere(V(0,.93,0),1.32);
 geometries.set(id,g);return g
}
const wardrobe=new WeakMap(),heads=[];
function crop(g,mode){
 let variants=wardrobe.get(g);if(!variants)wardrobe.set(g,variants={});
 if(variants[mode])return variants[mode];
 const out=new T.BufferGeometry(),idx=[],p=g.attributes.position,I=g.index.array;
 for(const [name,a] of Object.entries(g.attributes))out.setAttribute(name,a);
 const isTravM=mode==='traveller-m',isTravF=mode==='traveller-f';
 for(let j=0;j<I.length;j+=3){
  const y=(p.getY(I[j])+p.getY(I[j+1])+p.getY(I[j+2]))/3;
  const x=Math.abs((p.getX(I[j])+p.getX(I[j+1])+p.getX(I[j+2]))/3);
  if(isTravM){
   if(y>1.478||(y>1.434&&x<.112))continue
  }else if(isTravF){
   if(y>1.338||(y>1.298&&x<.105))continue
  }else if(mode<=0){
   if(x>.378&&y<(mode===-3?.954:.942)||y>(mode===-3?1.478:1.459))continue
  }else if(y>mode)continue;
  idx.push(I[j],I[j+1],I[j+2])
 }
 // Roll the neckline inwards at the skin boundary rather than dropping
 // just the triangles and exposing a ragged, open edge above the chest.
 const shape=p.clone();
 if(isTravM){
  for(let i=0;i<shape.count;i++){
   const y=p.getY(i),x=Math.abs(p.getX(i)),z=p.getZ(i);
   if(y>1.404&&x<.118){
    const u=sat((y-1.404)/.028);
    shape.setXYZ(i,p.getX(i)*(1-.18*u),Math.min(y,1.428),(z+.046)*(1-.18*u)-.046)
   }
  }
  out.setAttribute('position',shape)
 }else if(isTravF){
  for(let i=0;i<shape.count;i++){
   const y=p.getY(i),x=Math.abs(p.getX(i)),z=p.getZ(i);
   if(y>1.272&&x<.108){
    const u=sat((y-1.272)/.026);
    shape.setXYZ(i,p.getX(i)*(1-.16*u),Math.min(y,1.294),(z+.036)*(1-.16*u)-.036)
   }
  }
  out.setAttribute('position',shape)
 }else if(mode===1.338){
  for(let i=0;i<shape.count;i++){
   const y=p.getY(i),x=Math.abs(p.getX(i)),z=p.getZ(i);
   if(y>1.312&&x<.11){
    const u=sat((y-1.312)/.028);
    shape.setXYZ(i,p.getX(i)*(1-.22*u),Math.min(y,1.334),z*(1-.18*u)-.006*u)
   }
  }
  out.setAttribute('position',shape)
 }else{
  for(let i=0;i<shape.count;i++){
   const y=p.getY(i),x=Math.abs(p.getX(i)),z=p.getZ(i);
   if(mode<=0&&mode!==-3){
    const u=sat((y-1.065)/.319)*(1-sat((x-.118)/.095));
    shape.setZ(i,z-u*(mode===-1?.157:mode===-2?.176:.095))
   }else if(y>1.423&&x<.165){
    const u=sat((y-1.423)/.038);
    shape.setXYZ(i,p.getX(i)*(1-.382*u),Math.min(y,1.447),z*(1-.38*u)-.012*u)
   }
  }
  out.setAttribute('position',shape)
 }
 out.setIndex(idx);out.boundingSphere=g.boundingSphere;out.name=g.name+' · crop '+mode;
 return variants[mode]=out
}
const forward=Q().setFromAxisAngle(Y,Math.PI),down=V(0,-1,0);
const grips=new WeakMap();
// The source gait has an open hand. Bend its existing textured fingers
// round the commuter bar instead of letting the handle pass through them.
// A separate, cached bind pose is used only for near cyclists.
function commuterHands(g,rest){
 if(grips.has(g))return grips.get(g);
 const out=new T.BufferGeometry(),p=g.attributes.position,shape=p.clone();
 for(const [name,a] of Object.entries(g.attributes))out.setAttribute(name,a);
 out.setAttribute('position',shape);out.setIndex(g.index);out.boundingSphere=g.boundingSphere;
 out.name=g.name+' · commuter grip';
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),s=Math.sign(x),b=rest[s>0?15:23].P;
  const dx=s*(x-b.x),dy=p.getY(i)-b.y,dz=p.getZ(i)-b.z;
  if(dx<-.065||dy>.038)continue;
  const t=(.312*dx-dy)*.955;
  if(t<-.018)continue;
  const u=sat((t+.018)/.045),r=.034+Math.max(-.018,Math.min(.018,(dx+.312*dy)*.82));
  const a=Math.max(0,Math.min(3.91,(t-.067)/.034));
  const q=Math.min(1,t/.067);
  const X=b.x-s*dz*.861,Y=b.y-.045+r*Math.cos(a)+.011*(1-q),Z=b.z+.066*q+r*Math.sin(a);
  const w=u*u*(3-2*u);
  shape.setXYZ(i,x+(X-x)*w,p.getY(i)+(Y-p.getY(i))*w,p.getZ(i)+(Z-p.getZ(i))*w)
 }
 // Source split UVs are retained; only recalculate normals on the bent
 // section. Reuse the original smooth shading everywhere on the body.
 const normal=g.attributes.normal.clone();out.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(p.count*3),3));
 out.computeVertexNormals();const bent=out.attributes.normal;
 for(let i=0;i<p.count;i++)if(p.getY(i)!==shape.getY(i))
  normal.setXYZ(i,bent.getX(i),bent.getY(i),bent.getZ(i));
 out.setAttribute('normal',normal);grips.set(g,out);return out
}
const palmAxis=[1,-1].map(s=>Q().setFromUnitVectors(V(s*.052,-.176,.008).normalize(),down));
const palms=[];
export function playerHand(j){
 if(!palms[j]){
  // Actual indexed hands from the same 2K skin the player sees in chase
  // view. The wrist is the same IK target; an extra edge ring closes it.
  const g=geometry(man,true),rest=bindData(man).rest,base=rest[j?23:15].P;
  const s=j?-1:1,{position:p,normal:n,uv:u}=g.attributes,I=g.index.array;
  const P=[],N=[],U=[],J=[],M=[],map=new Map(),q=Q().multiplyQuaternions(forward,palmAxis[j]);
  const vertex=k=>{
   if(map.has(k))return map.get(k);
   const id=P.length/3;map.set(k,id);
   temp.fromBufferAttribute(p,k).sub(base).applyQuaternion(q);
   const {x,y,z}=temp;P.push(x,y,z);
   const bend=sat((-.078-y)/.121);
   M.push(x+s*.077*bend*bend,y+.048*bend*bend,z-bend*.006);
   temp.fromBufferAttribute(n,k).applyQuaternion(q);
   N.push(temp.x,temp.y,temp.z);U.push(u.getX(k),u.getY(k));return id
  };
  for(let k=0;k<I.length;k+=3){
   const x=s*(p.getX(I[k])+p.getX(I[k+1])+p.getX(I[k+2]))/3;
   if(x<.378)continue;
   const y=(p.getY(I[k])+p.getY(I[k+1])+p.getY(I[k+2]))/3;
   if(y<.972)J.push(vertex(I[k]),vertex(I[k+1]),vertex(I[k+2]))
  }
  const h=new T.BufferGeometry();h.setIndex(J);
  h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  h.setAttribute('uv',new T.Float32BufferAttribute(U,2));h.morphAttributes.position=[new T.Float32BufferAttribute(M,3)];
  const m=new T.MeshStandardMaterial({map:image(man,'albedo'),normalMap:image(man,'normal'),normalScale:new T.Vector2(.57,.57),roughness:.798,side:T.DoubleSide});
  palms[j]={h,m}
 }
 const {h,m}=palms[j],item=new T.Mesh(h,m);
 item.receiveShadow=true;item.name='finger curl';return item
}
const collars=new Map();
const collarMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide});
// The head and torso come from separate captures. A rigid collar on the
// chest exposed a strip of sky when the rider leant forward. Blend one
// continuous neck across chest, cervical and head joints in bind space.
function neckline(tone,faceID){
 const key=tone+':'+faceID;
 if(collars.has(key))return collars.get(key);
 const p=[],indices=[],cols=[],joints=[],weights=[];
 const fabric=new T.Color(tone).multiplyScalar(.78),skin=new T.Color(faceID===1?'#dbaea0':'#cf9781');
 const profile=[
  [1.403,.097,.081,-.044,.81],[1.426,.101,.09,-.038,.94],
  [1.444,.096,.095,-.036,.98],[1.453,.092,.098,-.034,1.16],
  [1.456,.086,.097,-.032,1.2],[1.454,.079,.09,-.031,.79],
  [1.45,.074,.085,-.03,.58],[1.444,.072,.081,-.029,.48],
  [1.444,.0715,.0805,-.029,.72,0,0],[1.456,.068,.077,-.027,.82,.18,.01],
  [1.474,.063,.071,-.024,.86,.4,.17],[1.494,.058,.065,-.02,.91,.36,.49],
  [1.516,.053,.058,-.017,.89,.13,.87],[1.545,.045,.049,-.013,.79,0,1]
 ];
 for(const [k,[y,w,d,z,f,n,h]]of profile.entries())for(let i=0;i<32;i++){
  const a=TAU*i/32,s=Math.sin(a),c=Math.cos(a);
  const drop=.019*Math.max(c,0)*(1-sat((y-1.451)/.064));
  p.push(w*s,y-drop,z+d*c);
  const color=n===undefined?fabric:skin;
  const underChin=n===undefined?1:1-.32*sat((y-1.465)/.042)*Math.max(0,c);
  const light=f*underChin*(1+.038*s*s);
  cols.push(color.r*light,color.g*light,color.b*light);joints.push(11,16,17,0);
  weights.push(1-(n||0)-(h||0),n||0,h||0,0);
  const j=k*32+i,b=k*32+(i+1)%32;
  if(k)indices.push(j-32,b-32,b,j-32,b,j)
 }
 const g=new T.BufferGeometry();g.setIndex(indices);
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 g.computeVertexNormals();g.name='neck bridge '+key;collars.set(key,g);return g
}
function portrait(idx,bind){
 if(heads[idx])return heads[idx];
 const a=faces[idx],[p,n,u,i]=a.mesh,g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(bits(p,Int16Array),x=>x/16000),3));
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(bits(n,Int8Array),x=>x/127),3));
 g.setAttribute('uv',new T.BufferAttribute(bits(u,Uint16Array),2,true));
 g.setIndex(new T.BufferAttribute(bits(i,Uint16Array),1));
 if(idx<=1){
  // Tuck the old open scan edge and remnants of its original shirt into
  // the skinned neck without moving any jaw, ear or hair vertices.
  const P=g.attributes.position;
  for(let j=0;j<P.count;j++){
   const y=P.getY(j),z=P.getZ(j);
   const u=sat(((idx===1?1.523:1.502)-y)/.042)*(1-sat((z-.018)/.046));
   P.setXYZ(j,P.getX(j)*(1-.38*u),y-(idx===1?.021:.014),(z+.025)*(1-.38*u)-.025)
  }
 }
 g.applyMatrix4(new T.Matrix4().compose(bind.P,bind.R,V(1,1,1)).invert());
 const m=new T.MeshStandardMaterial({roughness:.889,map:image(a,'albedo'),color:idx===0?0xfff1e4:0xfff9f6});
 return heads[idx]={g,m}
}
function fabric(a,high,palette){
 const id=a.name+(high?' self':palette.join(''));
 if(materials.has(id))return materials.get(id);
 const m=high?new T.MeshStandardMaterial({roughness:.856,map:image(a,'albedo'),normalMap:image(a,'normal'),normalScale:new T.Vector2(.61,.61)}):
  new T.MeshLambertMaterial({map:image(a,'albedo')});
 m.name=id;
 // Isolate the actual knit, tee and denim in *bind* space, before skinning.
 // The source luminance keeps the weave, creases and embroidered seams.
 const female=a===woman,tint=high?['#366762','#30465e']:palette;m.side=T.DoubleSide;
 const top=new T.Color(tint[0]),jeans=new T.Color(tint[1]);
 m.customProgramCacheKey=()=>female?'knit-2026-1':'tee-2026-1';
 m.onBeforeCompile=s=>{
  m.userData.shader=s;
  s.uniforms.topTone={value:top};s.uniforms.denimTone={value:jeans};
  s.vertexShader='varying vec2 garment;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n garment=vec2(abs(position.x),position.y);');
  s.fragmentShader='varying vec2 garment; uniform vec3 topTone,denimTone;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 base=diffuseColor.rgb;
    float luma=dot(base,vec3(.2126,.7152,.0722));
    float dye=${female?
     'smoothstep(.14,.31,base.r-base.g)*smoothstep(.058,.144,base.g-base.b)*smoothstep(.66,.75,garment.y)*(1.-smoothstep(1.285,1.359,garment.y))':
     '(1.-smoothstep(.013,.035,max(abs(base.r-base.g),abs(base.b-base.g))))*smoothstep(.82,.87,garment.y)*(1.-smoothstep(1.49,1.536,garment.y))*(1.-smoothstep(.32,.366,garment.x))'};
    float blue=smoothstep(.006,.019,base.b-base.r)*(1.-smoothstep(.85,.992,garment.y))*smoothstep(.098,.173,garment.y)*(1.-smoothstep(.246,.301,garment.x));
    diffuseColor.rgb=mix(base,topTone*clamp(luma*${female?'2.54':'10.48'},.025,2.24),dye*.946);
    diffuseColor.rgb=mix(diffuseColor.rgb,denimTone*clamp(luma*${female?'15.7':'42.6'},.064,2.06),blue*.731);
  `)
 };
 m.userData.palette={top,jeans};
 m.userData.setPalette=(topTone,denimTone)=>{
  if(topTone)top.set(topTone);if(denimTone)jeans.set(denimTone);
  if(m.userData.shader){m.userData.shader.uniforms.topTone.value=top;m.userData.shader.uniforms.denimTone.value=jeans}
 };
 materials.set(id,m);return m
}
function bindData(a){
 if(clips.has(a))return clips.get(a);
 const rest=a.bones.map(([name,parent,p,q])=>({name,parent,p:V().fromArray(p).multiplyScalar(.01),q:Q().fromArray(q).normalize(),P:V(),R:Q()}));
 for(const b of rest){
  const r=rest[b.parent];b.P.copy(b.p);b.R.copy(b.q);
  if(r){b.P.applyQuaternion(r.R).add(r.P);b.R.premultiply(r.R)}
 }
 function frame(name,time){
  const tracks=a.clips[name],u=time*tracks[0].t.at(-1);
  const pose=rest.map(b=>({p:b.p.clone(),q:b.q.clone()}));
  for(const {i,n,t,values:v}of tracks){
   let j=0;while(j<t.length-2&&u>t[j+1])j++;
   const s=sat((u-t[j])/(t[j+1]-t[j]||1));
   if(n===4)pose[i].q.fromArray(v,j*4).normalize().slerp(qa.fromArray(v,j*4+4).normalize(),s);
   else pose[i].p.fromArray(v,j*3).lerp(temp.fromArray(v,j*3+3),s).multiplyScalar(.01)
  }
  return pose
 }
 const tracks=name=>Array.from({length:48},(_,j)=>frame(name,j/48));
 const walk=tracks('walk'),run=tracks('run');
 const idle=walk[0].map((b,i)=>{
  const opp=walk[24][i];
  return {p:b.p.clone().lerp(opp.p,.5),q:b.q.clone().slerp(opp.q,.5)}
 });
 // At rest use the original stance below the waist (a gait midpoint
 // would leave both knees crouched), but relax the arms from the walk.
 for(let i=0;i<9;i++)idle[i]={p:rest[i].p,q:rest[i].q};
 const rig={rest,walk,run,idle,parent:rest.map(b=>b.parent)};
 clips.set(a,rig);return rig
}
// Derive a sparse sole hull from the mesh, rather than pretending a joint
// or the ball of the foot is the floor. Includes both the heel and toe.
function soleHull(g,rest){
 if(g.userData.soles)return g.userData.soles;
 const p=g.getAttribute('position'),hull=new Map();
 for(let j=0;j<p.count;j++){
  const y=p.getY(j);if(y>.052)continue;
  const x=p.getX(j),z=p.getZ(j),i=x>0?3:7;
  const id=i+'/'+Math.floor(z*24)+'/'+Math.round(x*14);
  if(y<(hull.get(id)?.y??2))hull.set(id,{i,y,point:V(x,y,z)})
 }
 const soles=[...hull.values()].map(({i,point})=>({i,point:point.sub(rest[i].P).applyQuaternion(qa.copy(rest[i].R).invert())}));
 return g.userData.soles=soles
}
export function person(female=false,high=false,palette=['#466b6e','#324765']){
 const a=female?woman:man,rig=bindData(a),{rest,parent}=rig;
 const geo=geometry(a,high),mesh=new T.SkinnedMesh(geo,high?null:fabric(a,high,palette));
 const bones=rest.map(b=>{const o=new T.Bone();o.name=b.name;o.position.copy(b.p);o.quaternion.copy(b.q);return o});
 for(let i=0;i<bones.length;i++)(bones[parent[i]]||mesh).add(bones[i]);
 mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));
 if(!geo.userData.normalized){mesh.normalizeSkinWeights();geo.userData.normalized=true}
 mesh.boundingSphere=geo.boundingSphere.clone();mesh.receiveShadow=true;mesh.castShadow=false;
 mesh.name=high?'traveller · skin':female?'visitor · knit':'visitor · tee';
 mesh.userData.rig=a.name;mesh.userData.joints=bones.length;
 const sole=soleHull(geo,rest),P=rest.map(()=>V()),R=rest.map(()=>Q());
 let head,collar,backMount,faceID=-2;
 function hem(tone){
  if(female)return;
  if(faceID<0){if(collar)collar.visible=false;return}
  const g=neckline(tone,faceID);
  if(!collar){
   collar=new T.SkinnedMesh(g,collarMat);collar.name='knit collar';collar.receiveShadow=true;
   collar.bind(mesh.skeleton,mesh.bindMatrix);collar.boundingSphere=geo.boundingSphere;
   mesh.add(collar)
  }
  collar.geometry=g;collar.visible=true
 }
 function face(id){
  if(id===faceID)return;
  faceID=id;mesh.userData.portrait=id>=0?faces[id].name:a.name;
  if(id<0){if(head)head.visible=false;mesh.geometry=geo;return}
  mesh.geometry=crop(geo,female?1.338:1.478);
  const {g,m}=portrait(id,rest[17]);
  if(!head){head=new T.Mesh(g,m);head.name='portrait';head.receiveShadow=true;bones[17].add(head)}
  head.geometry=g;head.material=m;head.visible=true
 }
 function skinTone(value){if(head?.material?.color)head.material.color.set(value)}
 const cropY=high?(female?'traveller-f':'traveller-m'):(female?1.338:1.478);
 if(high){
  mesh.geometry=crop(geo,cropY);
  ({head,collar,backMount}=fitTraveller(mesh,bones,rest,female));
  mesh.userData.setFace=face=>mesh.userData.fit({face});
  mesh.userData.setSkinTone=skin=>mesh.userData.fit({skin});
  mesh.userData.setPalette=(top,denim)=>mesh.userData.fit({top,denim})
 }else{
  mesh.userData.setFace=face;
  mesh.userData.setSkinTone=skinTone;
  mesh.userData.setPalette=(topTone,denimTone)=>{mesh.material.userData.setPalette?.(topTone,denimTone)};
  mesh.userData.appearance={face:0,skin:'#fff1e4',top:'#366762',denim:'#30465e'}
 }
 function outside(){
  if(!high)return;
  mesh.geometry=crop(geo,cropY);head.visible=collar.visible=true
 }
 function update(i){
  const b=bones[i],k=parent[i];P[i].copy(b.position);R[i].copy(b.quaternion);
  if(k>=0){P[i].applyQuaternion(R[k]).add(P[k]);R[i].premultiply(R[k])}
 }
 function updateRange(i,n){for(;i<=n;i++)update(i)}
 function orient(i,q){
  const k=parent[i];bones[i].quaternion.copy(q);
  if(k>=0)bones[i].quaternion.premultiply(qb.copy(R[k]).invert());
  update(i)
 }
 function reset(){for(let i=0;i<bones.length;i++){bones[i].position.copy(rest[i].p);bones[i].quaternion.copy(rest[i].q)}}
 function turn(i,axis,a){bones[i].quaternion.multiply(qa.setFromAxisAngle(axis,a))}
 function walk(phase,amount=1,run=0,time=0,air=false,side=0,reverse=false,jumpInfo=null){
  outside();
  const f=(phase*(reverse?-1:1)/TAU%1+1)%1*48;
  const k=Math.floor(f)%48,n=(k+1)%48,u=f%1,amt=sat(amount),fast=sat(run);
  const A=rig.walk[k],B=rig.walk[n],C=rig.run[k],D=rig.run[n];
  const still=1-amt;
  for(let i=0;i<bones.length;i++){
   const {position:p,quaternion:q}=bones[i];
   p.copy(A[i].p).lerp(B[i].p,u);q.copy(A[i].q).slerp(B[i].q,u);
   if(fast>0){p.lerp(temp.copy(C[i].p).lerp(D[i].p,u),fast);q.slerp(qa.copy(C[i].q).slerp(D[i].q,u),fast)}
   if(still>0){p.lerp(rig.idle[i].p,still);q.slerp(rig.idle[i].q,still)}
  }
  const sc=female?.90:1.0;
  if(jumpInfo?.fishing){
   for(let i=0;i<bones.length;i++){bones[i].position.copy(rig.idle[i].p);bones[i].quaternion.copy(rig.idle[i].q)}
   const tug=Math.sin(time*3.8)*(jumpInfo.fishingBite?.055:.012)*sc;
   turnWorld(0,Y,-.14);turnWorld(10,Y,.10);turnWorld(11,X,.06);
   updateRange(0,23);
   const sL=P[13],sR=P[21];
   chain(21,goal.set(sR.x+.06*sc,sR.y-.16*sc+tug,sR.z+.38*sc),L.set(-.45,-.65,-.45),1.08);
   chain(13,goal.set(sL.x-.12*sc,sL.y-.19*sc+tug*.7,sL.z+.34*sc),L.set(.45,-.65,-.45),1.08);
   updateRange(0,8);
   let minF=3;
   for(const {i,point}of sole)minF=Math.min(minF,temp.copy(point).applyQuaternion(R[i]).y+P[i].y);
   const floorF=high?.008:.002;
   bones[0].position.y+=floorF-minF;
   mesh.userData.sole=floorF;mesh.userData.pose='fish';
   return
  }
  turn(10,X,Math.sin(2.11*time)*.009*still);
  turn(16,Y,.051*still*Math.sin(time*.883));
  turn(17,X,.022*still*Math.cos(time*1.026));
  if(side){turn(0,Y,-side*.89*amt);turn(9,Y,side*.46*amt);turn(11,Y,side*.419*amt)}
  const jb=jumpInfo?(jumpInfo.jumpBlend??(air?1:0)):(air?1:0);
  const vy=jumpInfo?.vy??(air?1.2:0);
  const ls=jumpInfo?.landSquash??0;
  // Phase 4: Touchdown cushion squash (0.22s elastic spring recovery)
  if(ls>.005){
   const sq=Math.sin(ls*Math.PI*.85)*ls;
   turnWorld(9,X,.14*sq);turnWorld(10,X,.10*sq);
   turnWorld(1,X,-.34*sq);turnWorld(2,X,.64*sq);
   turnWorld(5,X,-.28*sq);turnWorld(6,X,.56*sq);
   updateRange(0,23);
   const wL=P[15].clone(),wR=P[23].clone(),sL=P[13],sR=P[21];
   chain(13,wL.lerp(goal.set(sL.x+.24*sc,sL.y-.28*sc,sL.z+.18*sc),sq*.78),L.set(.68,-.48,-.46),1.08);
   chain(21,wR.lerp(goal.set(sR.x-.24*sc,sR.y-.28*sc,sR.z+.18*sc),sq*.78),L.set(-.68,-.48,-.46),1.08)
  }
  // Phases 1-3: Athletic mid-air jump (Ascent / Apex / Descent) with dynamic outspread/raised arms!
  let airHipLift=0;
  if(jb>.005){
   const ascW=sat((vy-.15)/2.2),descW=sat((-vy-.15)/2.4),apexW=sat(1-ascW-descW);
   const leanJ=(ascW*.18+apexW*.05+descW*.07)*jb;
   turnWorld(9,X,leanJ*.6);turnWorld(10,X,leanJ*.4);
   // Front knee tucked athletically on ascent, staggered at apex, reaching down on descent
   turnWorld(1,X,(ascW*-.78+apexW*-.54+descW*-.24)*jb);
   turnWorld(2,X,(ascW*1.12+apexW*.82+descW*.26)*jb);
   turnWorld(5,X,(ascW*.30+apexW*-.20+descW*-.14)*jb);
   turnWorld(6,X,(ascW*.50+apexW*.64+descW*.22)*jb);
   updateRange(0,23);
   const wL=P[15].clone(),wR=P[23].clone(),sL=P[13],sR=P[21];
   // Both arms dynamically raised outward 40-55 deg & forward/up with bent elbows (never glued to sides!)
   const armOut=(ascW*.34+apexW*.42+descW*.39)*sc;
   const armUp=(ascW*.08+apexW*.04+descW*.15)*sc;
   const armFwd=(ascW*.28+apexW*.14+descW*.16)*sc;
   const tgtL=V(sL.x+armOut,sL.y+armUp,sL.z+armFwd);
   const tgtR=V(sR.x-armOut,sR.y+armUp*.88,sR.z+armFwd*.85);
   chain(13,wL.lerp(tgtL,jb),L.set(.74,-.46,-.44),1.08);
   chain(21,wR.lerp(tgtR,jb),L.set(-.74,-.46,-.44),1.08);
   airHipLift=(ascW*.065+apexW*.080+descW*.030)*jb
  }
  updateRange(0,8);
  let min=3;
  for(const {i,point}of sole)min=Math.min(min,temp.copy(point).applyQuaternion(R[i]).y+P[i].y);
  // Preserve the flight interval in the run clip. A planted walk never
  // floats when the idle, walk and run clips mix at different heights.
  const floor=(high?.008:.002)+(fast*amt)*Math.max(0,Math.min(.093,min-.029));
  const sqDip=ls>.005?-Math.sin(ls*Math.PI*.85)*ls*.095:0;
  bones[0].position.y+=floor-min+airHipLift+sqDip;
  mesh.userData.sole=floor;mesh.userData.pose=air||jb>.25?'jump':amt<.04?'idle':fast>.5?'run':'walk'
 }
 const U=V(),L=V(),N=V(),E=V(),aim=V(),from=V(),to=V(),goal=V();
 function point(i,end){
  from.subVectors(rest[i+1].P,rest[i].P).normalize();to.subVectors(end,P[i]).normalize();
  orient(i,qa.setFromUnitVectors(from,to).multiply(rest[i].R))
 }
 // Two-link IK, in model space. Every frame starts from the immutable bind
 // pose so steering, lean and world heading never accumulate in the limbs.
 function chain(i,target,pole,limit=1.132){
  update(i);
  const delta=U.subVectors(target,P[i]),length=Math.max(.001,delta.length());delta.divideScalar(length);
  const l1=rest[i+1].p.length(),l2=rest[i+2].p.length(),stretch=Math.min(limit,Math.max(1,length/(l1+l2-.0006)));
  bones[i+1].position.copy(rest[i+1].p).multiplyScalar(stretch);
  bones[i+2].position.copy(rest[i+2].p).multiplyScalar(stretch);
  const dx=Math.min(length,(l1+l2)*stretch-.0003),a=l1*stretch,b=l2*stretch,along=(a*a-b*b+dx*dx)/(2*dx);
  const bend=Math.sqrt(Math.max(.000001,a*a-along*along));
  N.copy(pole).addScaledVector(delta,-delta.dot(pole)).normalize();
  E.copy(P[i]).addScaledVector(delta,along).addScaledVector(N,bend);
  point(i,E);update(i+1);point(i+1,target);update(i+2)
 }
 function ride(limbs,c,eyes=false){
  outside();reset();
  if(eyes){mesh.geometry=crop(geo,-1);head.visible=collar.visible=false}
  else if(high)mesh.geometry=crop(geo,-3)
  const heave=c.heave||0,plant=c.plant||0;
  bones[0].position.set(0,1.072-.047*plant+heave,-.134);
  const lean=.622+.048*(c.load||0)-.061*(c.brake||0);
  turn(0,X,lean*.379);turn(9,X,lean*.39);turn(10,X,lean*.18);turn(11,X,lean*.094);
  turn(16,X,-lean*.61);turn(17,X,-lean*.39);
  turn(16,Y,-(c.bar||0)*.278);
  if(eyes){turn(9,X,-.755);turn(10,X,-.23);turn(11,X,-.133)}
  update(0);updateRange(9,23);
  for(let j=0;j<2;j++){
   const s=j?-1:1,i=j?5:1,h=j?21:13,g=limbs[j];
   const k=g.shoe.position,w=g.hand.position;
   goal.set(-k.x,k.y+.049,-k.z);chain(i,goal,L.set(s*.12,0,1));
   orient(i+2,qa.setFromAxisAngle(X,-g.shoe.rotation.x).multiply(rest[i+2].R));update(i+3);
   if(eyes){
    bones[h].position.set(s*.227,1.337,-.067).sub(P[h-1]).applyQuaternion(qb.copy(R[h-1]).invert());
    goal.set(-w.x,w.y,-w.z)
   }else if(high)goal.set(-w.x,w.y-.06,-w.z-.096);
   else goal.set(-w.x,w.y-.011,-w.z-.052);
   chain(h,goal,L.set(s*.32,-.84,-.517),eyes?1.34:1.132);
   aim.set(s*.089,-.143,.029).normalize();L.set(s*.011,-.08,.103).normalize();
   orient(h+2,high?qa.setFromUnitVectors(aim,L).multiply(rest[h+2].R):rest[h+2].R)
  }
  mesh.userData.pose='ride'
 }
 function climb(limbs,lean){
  outside();reset();mesh.geometry=crop(geo,-3);
  const hip=limbs[0].thigh.position;
  bones[0].position.set(0,hip.y+.092,-hip.z);
  turn(0,X,lean*.37);turn(9,X,lean*.39);turn(10,X,lean*.2);turn(11,X,lean*.12);
  turn(16,X,-lean*.41);turn(17,X,-lean*.36);
  update(0);updateRange(9,23);
  for(let j=0;j<2;j++){
   const s=j?-1:1,i=j?5:1,h=j?21:13,g=limbs[j],k=g.shoe.position,w=g.hand.position;
   goal.set(-k.x,k.y+.049,-k.z);chain(i,goal,L.set(s*.48,0,1));
   orient(i+2,qa.setFromAxisAngle(X,-g.shoe.rotation.x).multiply(rest[i+2].R));update(i+3);
   goal.set(-w.x,w.y,-w.z);chain(h,goal,L.set(s*.42,-.79,-.63),1.16);
   const q=qa.copy(forward).invert().multiply(g.hand.quaternion).multiply(forward).multiply(palmAxis[j]).multiply(rest[h+2].R);
   orient(h+2,q)
  }
  mesh.userData.pose='climb'
 }
 function eyes(limbs,seated=false){
  reset();
  head.visible=collar.visible=false;
  mesh.geometry=crop(geo,seated?-2:0);mesh.userData.pose=seated?'seated':'first';
  const hip=limbs[0].thigh.position;
  bones[0].position.set(0,hip.y+.092,-hip.z);
  turn(9,X,seated?-.392:-.244);turn(10,X,-.153);turn(11,X,-.112);
  update(0);updateRange(9,23);
  for(let j=0;j<2;j++){
   const s=j?-1:1,i=j?5:1,h=j?21:13,g=limbs[j],k=g.shoe.position,w=g.hand.position;
   goal.set(-k.x,k.y+.049,-k.z);chain(i,goal,L.set(s*.052,0,1),1.27);
   orient(i+2,qa.setFromAxisAngle(X,-g.shoe.rotation.x).multiply(rest[i+2].R));update(i+3);
   // Keep the arm origins behind the eye, even at a downward head pitch.
   const tip=g.upper.position;
   bones[h].position.set(-tip.x,tip.y,-tip.z-.091).sub(P[h-1]).applyQuaternion(qb.copy(R[h-1]).invert());
   goal.set(-w.x,w.y,-w.z);chain(h,goal,L.set(s*.29,-.846,-.592),1.39);
   const q=qa.copy(forward).invert().multiply(g.hand.quaternion).multiply(forward).multiply(palmAxis[j]).multiply(rest[h+2].R);
   orient(h+2,q)
  }
 }
 function turnWorld(i,axis,a){
  if(Math.abs(a)<1e-5)return;
  update(i);
  orient(i,qa.setFromAxisAngle(axis,a).multiply(R[i]))
 }
 function flyPose(time=0,speedRatio=0,climbRate=0,bank=0,boost=0,lookYaw=0,lookPitch=0){
  outside();reset();
  const sc=female?.90:1.0;
  const spd=sat(speedRatio||0),bst=sat(boost||0);
  const flyMix=sat(spd*.86+bst*.52);
  const climb=Math.max(-1,Math.min(1,climbRate||0));
  const bk=Math.max(-.85,Math.min(.85,bank||0));
  const hoverBob=Math.sin(time*2.65)*.032*(1-flyMix*.68);
  const sway=Math.sin(time*1.45)*(1-flyMix*.6);
  const flutter=Math.sin(time*5.4)*.022*(.35+flyMix*.65);

  // Smooth transition from upright hero hover stance -> sleek forward-leaning Superman/Iron-Man flight!
  const lean=.08+flyMix*.72+bst*.24-climb*.20;
  bones[0].position.set(sway*.012*sc,rest[0].P.y+.05+hoverBob,0);
  turnWorld(0,X,lean*.50);
  turnWorld(9,X,lean*.22);
  turnWorld(10,X,lean*.16);
  turnWorld(11,X,lean*.12);
  turnWorld(0,Z,-bk*.32+sway*.025);
  turnWorld(10,Z,-bk*.16);
  turnWorld(11,Z,-bk*.12);

  // Counter-pitch neck & head so character looks heroically forward along flight path.
  const yaw=Math.max(-.85,Math.min(.85,lookYaw||0));
  const pitch=Math.max(-.45,Math.min(.45,lookPitch||0));
  turnWorld(16,X,-lean*.46+climb*.11-pitch*.32);
  turnWorld(16,Y,yaw*.35-bk*.12);
  turnWorld(17,X,-lean*.42+climb*.09-pitch*.62);
  turnWorld(17,Y,yaw*.65-bk*.22);
  turnWorld(17,Z,bk*.12);

  updateRange(0,23);
  const hipP=P[0];

  // Legs: hero hover (right knee gracefully bent, left leg extended) -> sleek aerodynamic trailing legs!
  for(let j=0;j<2;j++){
   const s=j?-1:1,i=j?5:1;
   const isBentLeg=j===1; // right leg gently raised in hero hover stance
   const hoverY=hipP.y-(isBentLeg?.55:.76)*sc+(isBentLeg?Math.sin(time*2.65+.5)*.018:0);
   const hoverZ=hipP.z-(isBentLeg?.19:.07)*sc;
   const flyY=hipP.y-(.46-flyMix*.14+(j?-.03:.03))*sc+flutter*(j?-1:1);
   const flyZ=hipP.z-(.60+bst*.14+(j?.06:0))*sc;
   const fx=hipP.x+s*(.105-.018*flyMix)*sc;
   goal.set(fx,hoverY+(flyY-hoverY)*flyMix,hoverZ+(flyZ-hoverZ)*flyMix);
   chain(i,goal,L.set(s*(.18-.06*flyMix),.12,.96),1.10);
   // Pointed aerodynamic feet (toe down/back).
   orient(i+2,qa.setFromAxisAngle(X,.32+flyMix*.42+bst*.14).multiply(R[i+1]));
   update(i+3);
  }

  // Arms: balanced aerial hover stabilizer -> sleek swept-back Iron-Man boost stance!
  for(let j=0;j<2;j++){
   const s=j?-1:1,h=j?21:13;
   const sh=P[h];
   const armBob=Math.sin(time*2.4+s*.8)*.024*(1-flyMix*.7);
   const hoverAx=sh.x+s*.19*sc;
   const hoverAy=sh.y-.36*sc+armBob;
   const hoverAz=sh.z+.05*sc;
   const flyAx=sh.x+s*(.11+.03*bst)*sc;
   const flyAy=sh.y-(.22-.06*bst)*sc+flutter*.6*(j?1:-1);
   const flyAz=sh.z-(.40+.08*bst)*sc;
   goal.set(
    hoverAx+(flyAx-hoverAx)*flyMix,
    hoverAy+(flyAy-hoverAy)*flyMix,
    hoverAz+(flyAz-hoverAz)*flyMix
   );
   chain(h,goal,L.set(s*.68,-.36,-.64),1.10);
   orient(h+2,qa.setFromAxisAngle(Z,s*(.18-.28*flyMix)).multiply(R[h+1]));
  }

  mesh.userData.sole=0;
  mesh.userData.pose=flyMix>.45?'fly':'hover'
 }
 function studioPose(poseId='neutral',time=0,lookYaw=0,lookPitch=0){
  if(poseId==='hover'||poseId==='fly'||poseId==='jetFly'){
   const isFast=poseId==='fly'||poseId==='jetFly';
   flyPose(time,isFast?.82:0,isFast?.12:0,0,isFast?.55:0,lookYaw,lookPitch);
   mesh.userData.pose='studio:'+poseId;
   return
  }
  outside();
  // Start from relaxed idle stance (feet planted, natural hip/torso baseline).
  for(let i=0;i<bones.length;i++){
   bones[i].position.copy(rig.idle[i].p);
   bones[i].quaternion.copy(rig.idle[i].q)
  }
  const breath=Math.sin(time*1.85);
  const sway=Math.sin(time*0.92);
  const sc=female?.90:1.0;
  const sL=rest[13].P,sR=rest[21].P,hip=rest[0].P,neckP=rest[16].P;

  // Base natural breathing and subtle weight shift (not stiff T-pose or robot arms!).
  let hipShiftX=sway*.008*sc, hipTiltZ=sway*.016, torsoYaw=0, torsoPitch=breath*.012, torsoRoll=0, headRoll=0;
  if(poseId==='wave'){
   hipShiftX=-.018*sc;hipTiltZ=-.035;torsoYaw=-.08;torsoRoll=.045;headRoll=-.055;
  }else if(poseId==='peace'){
   hipShiftX=.024*sc;hipTiltZ=.055;torsoYaw=.10;torsoRoll=-.05;headRoll=.095;
  }else if(poseId==='hip'){
   hipShiftX=-.032*sc;hipTiltZ=-.078;torsoYaw=-.14;torsoRoll=.055;headRoll=-.045;
  }else if(poseId==='armsCrossed'){
   hipShiftX=.012*sc;hipTiltZ=.028;torsoYaw=.09;torsoPitch=-.025;headRoll=-.025;
  }else if(poseId==='cheer'){
   hipShiftX=sway*.015*sc;hipTiltZ=sway*.025;torsoPitch=-.045+Math.sin(time*3.6)*.015;headRoll=Math.sin(time*2.4)*.04;
  }else{
   hipShiftX=.012*sc+sway*.006*sc;hipTiltZ=.024+sway*.010;torsoYaw=.04;torsoRoll=-.016;
  }

  bones[0].position.x+=hipShiftX;
  turnWorld(0,Z,hipTiltZ);
  turnWorld(9,Y,torsoYaw*.45);turnWorld(10,X,torsoPitch);turnWorld(11,Y,torsoYaw*.55);
  turnWorld(10,Z,torsoRoll*.5);turnWorld(11,Z,torsoRoll*.5);
  // Natural contrapposto knee softening when hips shift.
  turnWorld(1,X,hipShiftX>0?.035:.01);turnWorld(2,X,hipShiftX>0?-.05:-.015);
  turnWorld(5,X,hipShiftX<0?.035:.01);turnWorld(6,X,hipShiftX<0?-.05:-.015);

  updateRange(0,23);

  // Arm IK targets in model space (+X = left side, -X = right side, +Z = front).
  // Default relaxed arms hanging naturally slightly forward of hips.
  let targetL=V(sL.x+.065*sc, hip.y-.16*sc+breath*.006, sL.z+.065*sc);
  let poleL=V(.55,-.55,-.52);
  let targetR=V(sR.x-.065*sc, hip.y-.16*sc+breath*.006, sR.z+.065*sc);
  let poleR=V(-.55,-.55,-.52);

  if(poseId==='wave'){
   const w=Math.sin(time*4.4);
   // Right arm raised cheerfully near head/shoulder, waving side to side!
   targetR.set(sR.x-.16*sc+w*.052*sc, neckP.y+.175*sc+Math.cos(time*4.4)*.012*sc, sR.z+.175*sc);
   poleR.set(-.72,-.58,-.24);
   // Left arm relaxed casually slightly back.
   targetL.set(sL.x+.045*sc, hip.y-.15*sc, sL.z+.055*sc);
   poleL.set(.50,-.55,-.55);
  }else if(poseId==='peace'){
   // Right hand raised cheerfully BESIDE the right cheek so face & eyes stay 100% unobstructed!
   targetR.set(sR.x-.105*sc, neckP.y+.065*sc+breath*.006, sR.z+.195*sc);
   poleR.set(-.86,-.52,-.14);
   // Left hand resting playfully near left waist.
   targetL.set(sL.x-.035*sc, hip.y+.04*sc, sL.z+.105*sc);
   poleL.set(.85,-.38,-.28);
  }else if(poseId==='hip'){
   // Right hand planted confidently on right hip with elbow angled outward.
   targetR.set(sR.x+.055*sc, hip.y+.045*sc, sR.z+.065*sc);
   poleR.set(-.92,-.22,-.25);
   // Left arm relaxed with slight graceful poise.
   targetL.set(sL.x+.072*sc, hip.y-.145*sc+breath*.005, sL.z+.085*sc);
   poleL.set(.58,-.52,-.48);
  }else if(poseId==='armsCrossed'){
   // Cool casual folded arms across lower chest/midriff (staggered Z so no clipping).
   targetR.set(.055*sc, hip.y+.245*sc, sR.z+.225*sc);
   poleR.set(-.62,-.62,-.28);
   targetL.set(-.055*sc, hip.y+.215*sc, sL.z+.255*sc);
   poleL.set(.62,-.62,-.25);
  }else if(poseId==='cheer'){
   // Joyful celebratory raised arms!
   const bounce=Math.sin(time*3.6)*.022*sc;
   targetR.set(sR.x-.19*sc, neckP.y+.30*sc+bounce, sR.z+.12*sc);
   poleR.set(-.75,-.45,-.35);
   targetL.set(sL.x+.19*sc, neckP.y+.29*sc-bounce*.7, sL.z+.12*sc);
   poleL.set(.75,-.45,-.35);
  }

  // Apply two-link IK to left (13) and right (21) arms.
  chain(13,targetL,poleL,1.08);
  chain(21,targetR,poleR,1.08);

  // Align hands naturally for active pose.
  if(poseId==='wave'){
   orient(23,qa.setFromAxisAngle(Z,Math.sin(time*4.4)*.24-.18).multiply(R[22]));
  }else if(poseId==='peace'){
   orient(23,qa.setFromAxisAngle(X,-.35).multiply(R[22]));
  }else if(poseId==='cheer'){
   orient(15,qa.setFromAxisAngle(Z,.18).multiply(R[14]));
   orient(23,qa.setFromAxisAngle(Z,-.18).multiply(R[22]));
  }

  // Smooth neck & head look tracking in model space.
  const yaw=Math.max(-.85,Math.min(.85,lookYaw||0));
  const pitch=Math.max(-.45,Math.min(.45,lookPitch||0));
  turnWorld(16,Y,yaw*.38+Math.sin(time*.72)*.018);
  turnWorld(16,X,-pitch*.35);
  turnWorld(17,Y,yaw*.62);
  turnWorld(17,X,-pitch*.65+Math.cos(time*.88)*.012);
  turnWorld(17,Z,headRoll);

  // Keep feet planted cleanly on studio floor (y = 0.008).
  updateRange(0,8);
  let min=3;
  for(const {i,point}of sole)min=Math.min(min,temp.copy(point).applyQuaternion(R[i]).y+P[i].y);
  const floor=high?.008:.002;
  bones[0].position.y+=floor-min;
  mesh.userData.sole=floor;
  mesh.userData.pose='studio:'+poseId
 }
 function dress(palette,i){
  if(high){mesh.userData.fit({top:palette[0],denim:palette[1]});return}
  mesh.material=fabric(a,high,palette);
  face(female?i===2?-1:2:i===4?-1:i===1||i===6||i===8?1:0);hem(palette[0]);
  const body=faceID<0?geo:crop(geo,female?1.338:1.478);
  mesh.geometry=i>=8?commuterHands(body,rest):body
 }
 return {mesh,walk,ride,climb,dress,eyes,studioPose,flyPose,backMount,points:()=>{updateRange(0,23);return P}}
}
