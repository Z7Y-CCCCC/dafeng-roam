import {terrainY} from './terrain.js';
// A chosen atmosphere, not historical weather. No changes to streets,
// garden layouts, collision areas or building geometry when seasons change.
import {T,scene,cam,sim,mats,canvas,setClockMinutes,texture} from './gfx.js';
import {TAU,clamp,seeded,footprints,trees,inBox} from './layout.js';
import {setCanopies} from './dormant.js';
import {marshSeason} from './blueHours.js';
import {siteAt,withinSchool,bin} from './town.js';
import {roomAt} from './teaching.js';
import {setSoundSeason} from './audio.js';
import {seasonWeather} from './weather.js';
const $=s=>document.getElementById(s);
export const names=['春','夏','秋','冬'];
const titles=['春 · 新绿与鸟鸣','夏 · 树荫与蝉鸣','秋 · 金叶与虫声','冬 · 薄雾与风声'];
const phases=['spring','summer','autumn','winter'];
const active={value:1};
let flakes,petals,leaves,notice,refresh,soft=false,visible='none';
const radius=17,points=1480,particles=128;
const sr=seeded(140317);
function vegetation(m,ground,bloom){
 if(!m||m.userData.seasonal)return;
 m.userData.seasonal=true;
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'|tint'+(+ground)+(+bloom);
 m.onBeforeCompile=(s,gl)=>{
  before.call(m,s,gl);s.uniforms.dfSeason=active;
  s.vertexShader='varying vec3 foliagePos;\n'+s.vertexShader.replace('#include <project_vertex>',
  'foliagePos=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
  const colour=[
   '#include <color_fragment>',
   'if(abs(dfSeason-1.)>.25){',
   'vec3 A=diffuseColor.rgb;',
   'float L=max(.002,dot(A,vec3(.25,.64,.11)));',
   'float v=clamp(.49+.25*sin(foliagePos.x*.483+foliagePos.z*.292)+.21*sin(foliagePos.z*.56+foliagePos.y*.48),0.,1.);',
   'vec3 B;',
   ground?
   'if(dfSeason<.5)B=A*vec3(1.34,1.29,1.09);else if(dfSeason<2.5)B=mix(A*vec3(1.36,1.01,.67),L*vec3(1.72,1.18,.56),.22);else B=mix(A,L*vec3(1.32,1.36,1.19)+vec3(.028,.034,.047),.74);':
   'if(dfSeason<.5){B=mix(A*vec3(1.46,1.49,1.29),L*vec3(1.81,1.83,.46),.15+v*.39);'+
   'float b=smoothstep(.56,.91,sin(.122*foliagePos.x+1.13)*cos(.174*foliagePos.z-.75));'+
   'B=mix(B,vec3(1.,.669,.627)*min(1.,.18+4.84*L),b*.82);'+
   '}else if(dfSeason<2.5){B=mix(L*vec3(2.52,.53,.114),L*vec3(2.23,1.51,.196),v)*1.21;'+
   'B=mix(B,A*vec3(1.36,1.1,.75),smoothstep(.61,.969,sin(.13*foliagePos.z-.096*foliagePos.x))*.76);'+
   '}else B=mix(A,L*vec3(1.22,1.106,1.03),.82)*1.09;',
   bloom?'if(dfSeason<.5)B=mix(B,vec3(1.,.71,.69)*min(1.,.22+L*4.72),.67);':'',
   'diffuseColor.rgb=B;}'
  ].join('\n');
  s.fragmentShader='varying vec3 foliagePos; uniform float dfSeason;\n'+s.fragmentShader.replace('#include <color_fragment>',colour)
 };
 m.needsUpdate=true
}
function snow(){
 const geo=new T.BufferGeometry(),pos=new Float32Array(points*3),col=new Float32Array(points*3),meta=new Float32Array(points*4);
 for(let i=0;i<points;i++){
  meta[i*4]=sr()*radius*2;meta[i*4+1]=sr()*12;meta[i*4+2]=sr()*radius*2;meta[i*4+3]=sr()*TAU;
  const softTone=.74+sr()*.26;
  col[i*3]=softTone*.94;col[i*3+1]=softTone*.97;col[i*3+2]=softTone
 }
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('color',new T.BufferAttribute(col,3));
 const disc=texture(canvas(64,64,(g,w,h)=>{
  const c=w*.5;
  const halo=g.createRadialGradient(c,c,0,c,c,c);
  halo.addColorStop(0,'rgba(255,255,255,0.96)');
  halo.addColorStop(.26,'rgba(246,251,255,0.68)');
  halo.addColorStop(.54,'rgba(234,245,255,0.24)');
  halo.addColorStop(.8,'rgba(226,241,255,0.05)');
  halo.addColorStop(1,'rgba(220,238,255,0)');
  g.fillStyle=halo;g.fillRect(0,0,w,h);
  // Subtle blurred 6-point crystalline core so close flakes feel soft and organic.
  g.save();g.translate(c,c);g.strokeStyle='rgba(255,255,255,0.26)';g.lineWidth=2.4;g.lineCap='round';
  for(let k=0;k<3;k++){
   g.beginPath();g.moveTo(-13,0);g.lineTo(13,0);g.stroke();
   g.rotate(Math.PI/3)
  }
  g.restore()
 }),false);
 const mat=new T.PointsMaterial({size:.115,color:0xf2f8ff,map:disc,vertexColors:true,transparent:true,opacity:.84,depthWrite:false,sizeAttenuation:true});
 const obj=new T.Points(geo,mat);obj.userData.meta=meta;obj.frustumCulled=false;obj.visible=false;obj.name='fine snow';scene.add(obj);return obj
}
function drift(spring){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.53,-.27,.037,-.02,0,.004,.54,.27,-.03,-.02,.02,.126,-.04],3));
 geo.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);geo.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,transparent:true,depthWrite:false});
 const obj=new T.InstancedMesh(geo,mat,particles);
 const c=new T.Color(),a=spring?['#ffdfd5','#f9c8bd','#fff2eb','#ffc8be']:['#bc6b24','#e6ad35','#bb561f','#f5c349'];
 for(let i=0;i<particles;i++)obj.setColorAt(i,c.set(a[i%4]));
 obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.name=spring?'spring petals':'falling leaves';
 obj.frustumCulled=false;obj.visible=false;obj.count=0;scene.add(obj);return obj
}
const tmp=new T.Object3D(),wrap=(t,b)=>t-b*Math.floor(t/b);
// The main halls and the separate covered shop rows have different extents.
// Keep the open streets of Meilu outside, even when walking beside a shop.
export function mallCover(s,x,z,h,awning=false){
 const X=Math.abs(x);
 if(s.id==='wy')return (X<59.42&&z< -29.03&&z> -121.6)||(awning&&X<12.45&&z< -22.33&&z> -29.43);
 if(s.id!=='ml')return false;
 if(X<65.25&&z< -24.7&&z> -119.75)return true;
 if(awning&&X<15&&z< -20.66&&z>=-24.95)return true;
 return h<4.16&&!!s.streetRoofs?.some(c=>inBox(x,z,c.x,c.z,c.w,c.d,awning?.38:0))
}
function sheltered(p,q,s){
 // Vehicle occupants see the same weather through glass; the layer
 // excludes the volume of the cabin rather than suppressing the sky.
 if(withinSchool(p.x,p.z)||s?.id==='fz'){
  if(roomAt(p.x,p.z,p.h)||p.x>-234&&p.x< -182&&p.z> -134&&p.z< -76)return true;
  return footprints.some(a=>a.w<200&&inBox(p.x,p.z,a.x,a.z,a.w,a.d,.7))
 }
 if(s?.district)return s.district.footprints.some(b=>inBox(p.x,p.z,b.x,b.z,b.w,b.d,.64));
 if(!s)return false;
 const a=s.local(p.x,p.z),x=Math.abs(a.x),z=a.z;
 if(s.id==='hd')return s.houses?.some(b=>inBox(a.x,z,b.x,b.z,b.w,b.d,1.94))||z> -6&&z< -2&&x<8;
 if(s.id==='xf'||s.id==='jf')return a.x> -48&&a.x<11&&((z< -38&&z> -56)||(z< -91&&z> -109));
 if(s.id==='wy'||s.id==='ml')return mallCover(s,a.x,z,p.h,true);
 if(s.id==='xy')return s.xyBays?.some(b=>inBox(a.x,z,b.x,b.z,b.w,b.d,.43));
 if(s.id==='rt')return x<61.6&&z< -22.3&&z> -116.56||a.x< -61&&a.x> -69.37&&z< -22.57&&z> -52.395||x<17&&z< -14.37&&z> -23;
 return false
}
function nearbyFoliage(x,z,s){
 // Residential plots use the hand-checked canopy clusters, not a generic
 // blanket of petals over unknown garden features.
 const src=withinSchool(x,z)||s?.id==='fz'?trees:s?s.observedCanopies||s.weatherTrees||[]:bin(x,z).trees;
 const collected=[];
 for(const q of src){
  const X=q.x??q[0],Z=q.z??q[1],r=q.u??q[2]??q.r;
  if(!Number.isFinite(X)||q.reserve||(!Array.isArray(q)&&!q.u)||Math.abs(X-x)>17||Math.abs(Z-z)>17)continue;
  collected.push([X,Z,clamp((r||2.37)*1.4,1.91,5.2)]);if(collected.length>19)break
 }
 return collected
}
export function initSeasons(opts){
 notice=opts.toast;refresh=opts.dirty;soft=opts.reduced;
 const ground=['grass','hedge','lowGreen','rosetteGrass','groundMix','dfLeafBank','chVerge','chCrop','chBloom','chBed','chBush','chMeadow','chFurrow'];
 for(let id of ['urbanLeaf','leaf','leaf2','willow','plum','planeTree','poplar',...ground])vegetation(mats[id],ground.includes(id),id==='plum');
 for(let btn of $('seasons').children)btn.onclick=()=>selectSeason(+btn.dataset.season);
 selectSeason(1,true)
}
export function selectSeason(i,quiet=false){
 if(!Number.isInteger(i)||i<0||i>3)return;
 active.value=sim.season=i;setSoundSeason(i);setCanopies(mats,i===3);marshSeason(i);
 if(mats.chBloom){
  mats.chBloom.userData.flowers??=mats.chBloom.map;
  mats.chBloom.map=i===0?mats.chBloom.userData.flowers:mats.chCrop.map
 }
 for(let b of $('seasons').children)b.setAttribute('aria-pressed',String(+b.dataset.season===i));
 $('seasonName').textContent=titles[i];
 seasonWeather(i);setClockMinutes(sim.clockMinutes);refresh();
 if(!quiet&&!$('helpPanel').open)notice(titles[i],1600)
}
export function changeSeason(delta){selectSeason((active.value+4+delta)%4)}
export function atmosphereState(){return {name:names[active.value],id:phases[active.value],air:visible}}
export function seasonFrame(p,q,t){
 const i=active.value;visible='none';
 if(flakes)flakes.visible=false;if(petals)petals.visible=false;if(leaves)leaves.visible=false;
 const snowing=sim.weather==='snow',wet=snowing||sim.weather==='rain'||sim.weather==='mist';
 sim.sheltered=false;
 if(soft||i===1&&!wet||i===3&&!wet)return;
 const s=siteAt(p.x,p.z);
 sim.sheltered=!!sheltered(p,q,s);
 if(sim.sheltered)return;
 const {x,y,z}=cam.position;
 sim.coverX=p.x;sim.coverZ=p.z;sim.coverRadius=q.mode===2?2.48:q.mode===3&&!q.scenic?.boarded?5.4:0;
 if(snowing){
  flakes??=snow();flakes.visible=true;
  visible='snow';
  const pos=flakes.geometry.attributes.position,a=flakes.userData.meta,W=radius*2;
  for(let n=0;n<points;n++){
   const m=n*4,k=a[m+3],a1=t*(.71+k*.068);
   const u=wrap(a[m]+a1*.53+Math.sin(k+a1)*.45-x+radius,W)-radius;
   const v=wrap(a[m+2]+Math.sin(k*2+a1*.89)*.63-z+radius,W)-radius;
   const Y=wrap(a[m+1]-a1*.99-y+5,12)-5;
   const covered=sim.coverRadius>0&&((x+u-p.x)**2+(z+v-p.z)**2<sim.coverRadius**2);
   pos.setXYZ(n,x+u,covered?y-25:y+Y,z+v)
  }
  pos.needsUpdate=true;flakes.material.opacity=.84-.30*sim.solar.night;return
 }
 if(i===1||i===3||sim.coverRadius)return;
 const src=nearbyFoliage(x,z,s);if(!src.length)return;
 const spring=i===0,obj=spring?(petals??=drift(true)):(leaves??=drift(false));
 let n=0;
 for(let j=0;j<src.length;j++){
  const [X,Z,R]=src[j],N=spring?9:7;
  for(let k=0;k<N&&n<particles;k++){
   const phase=wrap(47.37*X+3.47*Z+k*2.319,TAU),a=t*(.97+.12*Math.sin(phase*7))+phase;
   const span=4.6+R*.63,Y=span-wrap(a*(spring?.57:.86)+phase*27,span);
   const xx=X+R*.623*Math.cos(phase)+Math.sin(a)*.48+(span-Y)*.213,zz=Z+R*.644*Math.sin(phase)+Math.cos(a*1.11)*.63;
   const size=(spring?.089:.156)*(.91+.27*Math.sin(phase*5))*Math.min(1,Y*2.15,(span-Y)*1.9);
   tmp.position.set(xx,Y+.061+terrainY(xx,zz),zz);tmp.scale.setScalar(size);tmp.rotation.set(a*1.68,phase+a*.73,a*1.93);tmp.updateMatrix();obj.setMatrixAt(n++,tmp.matrix)
  }
 }
 obj.count=n;obj.visible=n>0;obj.instanceMatrix.needsUpdate=true;
 if(n)visible=spring?'petals':'leaves'
}
