// Light the campus without adding a real-time point light to every window.
// The indoor window strips are based on the evening courtyard footage.
import {PI,TAU,seeded} from './layout.js';
import {T,mats,scene,sim,texture,canvas,grain} from './gfx.js';
import {glassPass} from './facadeGlass.js';
import {streetLamps} from './nature.js';
const intensity={value:0},rng=seeded(193807),emissive=[];
let halos;
function atlas(){
 return texture(canvas(2048,1024,(g,W,H)=>{
  g.fillStyle='#0d1219';g.fillRect(0,0,W,H);
  for(let i=0;i<16;i++){
   g.save();g.translate(i%4*512,Math.floor(i/4)*256);
   g.beginPath();g.rect(1,1,510,254);g.clip();
   const off=[3,8,13,15].includes(i);
   const cool=i%3===0,top=cool?'#edece9':'#fff2c9',c=cool?'#afc6d6':'#dfbc8d';
   if(!off){
    let sky=g.createLinearGradient(0,0,0,255);
    sky.addColorStop(0,cool?'#748995':'#90765e');sky.addColorStop(.14,top);sky.addColorStop(.5,c);sky.addColorStop(1,'#574a44');
    g.fillStyle=sky;g.fillRect(0,0,512,256);
    // Receding light fittings, far wall and blinds, below the transom.
    for(let k=0;k<3;k++){
     g.fillStyle='#fffef5';g.fillRect(26+k*176,26,102,6);g.fillRect(57+k*158,43,58,3);
    }
    g.fillStyle='#fff3dc42';g.fillRect(0,67,512,53);
    for(let k=0;k<4;k++){
     let a=k*128;
     if(rng()<.49){
      let down=65+rng()*76;
      g.fillStyle=cool?'#94aebe':'#cfad82';g.fillRect(a+3,down,123,248-down);
      for(let j=0;j<18;j++){g.fillStyle='rgba(28,39,48,'+(.08+.09*Math.sin(j*.735))+')';g.fillRect(a+5+6.7*j,down,3.4,248-down)}
     }else{
      g.fillStyle='rgba(31,31,38,.36)';g.fillRect(a+9,130,111,56);
      g.fillStyle='rgba(19,29,34,.54)';g.fillRect(a,203,128,4);
      for(let j=0;j<4;j++)g.fillRect(a+j*32+4,191+rng()*14,22+rng()*12,19)
     }
    }
    g.fillStyle='rgba(48,40,44,.48)';g.fillRect(0,220,512,31)
   }
   g.fillStyle='#0b1014';
   for(let k=0;k<=4;k++)g.fillRect(k*128-4,0,9,256);
   for(let y of [0,55,247])g.fillRect(0,y,512,9);
   g.restore()
  }
  grain(g,W,H,7,rng)
 }),false)
}
function emiss(id,map,scale,color){
 const m=mats[id];if(!m?.emissive)return;
 m.emissive.set(color);m.emissiveMap=map;m.emissiveIntensity=0;m.needsUpdate=true;
 emissive.push([m,scale])
}
function lampField(){
 // A second static atlas, in the same game coordinates as the ground shadows.
 const tex=texture(canvas(1536,1536,(g,w,h)=>{
  const k=w/544;
  g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
  function pool(x,z,a,b,v,color='255,193,114'){
   g.save();g.translate((390+x)*k,(414+z)*k);g.scale(a*k,b*k);
   let grad=g.createRadialGradient(0,0,.02,0,0,1);
   for(let [at,power] of [[0,1],[.31,.72],[.7,.18],[1,0]])grad.addColorStop(at,'rgba('+color+','+Math.min(1,v*power)+')');
   g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
  }
  for(let [x,z,h,globe]of streetLamps)pool(x,z,h*1.42,h*1.45,globe?.87:.71);
  for(let a of [-1,1]){
   for(let t of [0,1,2])pool(a*(3.8+t*8),.6,9,7,.88);
   for(let t of [0,1,2,3])pool(a*(5.6+t*7.9),-134,8,9,.49);
   for(let z of [-120,-136,-166.8,-183.3,-232,-247.7,-278.2,-293.75]){
    for(let i=0;i<7;i++)pool(a*(40+i*8.06),z,9.65,7.6,.38,'255,222,178')
   }
   for(let z of [-150,-263])for(let x of [37.1,90.32])pool(a*x,z,9,19,.29,'253,214,159');
   for(let k=0;k<6;k++)pool(-291+42*a,-154+k*25,27,32,.13,'170,216,255');
   for(let z of [-19,-37])pool(14*a,z,7,8,.31,'246,207,153');
   for(let x of [21.7,26.2])pool(a*x,-127.45,4.5,4.5,.5,'248,151,65')
  }
  pool(0,-141.87,13.1,11,.95,'255,234,191');pool(0,-154,11,7,.75);
  pool(0,-110.9,6.5,6.5,.55);pool(0,-84.6,19.6,19.6,.20);
  pool(64,-119.2,8.1,6.25,.99,'255,236,203');
  pool(-208,-74.83,20.3,10.3,.98,'255,231,199');
  for(let [x,z] of [[-40.1,-54.2],[-51.4,-60.2],[-30.1,-37.4],[-5,-329]])pool(x,z,8.25,7.12,.68);
 }),false);
 tex.flipY=false;tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true;return tex
}
function glowCloud(){
 let points=[];
 for(let [x,z,h,globe]of streetLamps){
  points.push(x,h+(globe?.59:.128),z);
  if(globe)for(let j=0;j<5;j++)points.push(x+.71*Math.cos(j*TAU/5),h+.29,z+.71*Math.sin(j*TAU/5))
 }
 for(let a of [-1,1]){
  for(let x of [21.7,26.2])points.push(a*x,5.89,-127.29);
  for(let u of [3.44,11.96,18.05])points.push(a*u,2.5,.1)
 }
 const t=texture(canvas(96,96,(g,w,h)=>{
  let r=g.createRadialGradient(48,48,0,48,48,47);
  for(let [at,v] of [[0,.99],[.09,.73],[.21,.39],[.49,.115],[.79,.025],[1,0]])r.addColorStop(at,'rgba(255,225,161,'+v+')');
  g.fillStyle=r;g.fillRect(0,0,96,96)
 }),false);
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const mat=new T.PointsMaterial({map:t,size:4.2,blending:T.AdditiveBlending,transparent:true,depthTest:true,depthWrite:false,opacity:.56});
 const cloud=new T.Points(geo,mat);cloud.frustumCulled=false;cloud.renderOrder=5;cloud.name='streetlight-halos';scene.add(cloud);return cloud
}
export function installEvening(){
 const field=lampField();
 emiss('bays',atlas(),.96,0xfff8ed);emiss('glass',mats.glass.map,.77,0xffe9d4);
 emiss('porchDoors',mats.porchDoors.map,.6,0xf3ddbb);
 emiss('lodgePane',mats.lodgePane?.map,.93,0xffe3bb);
 emiss('brassRound',mats.brassRound.map,1.33,0xffb660);
 if(mats.city)emiss('city',mats.city.map,.095,0xffdcac);
 emiss('smallFlag',mats.smallFlag?.map,.4,0xffddaa);
 for(let id of ['building-明德楼','building-弘德楼','gymName'])emiss(id,mats[id]?.map,.71,0xc4fff0);
 halos=glowCloud();
 for(let key of ['grass','street','plaza','pinkPave','walk','slate','base','brick','court','track','wall','solid','fine','bark','hedge','two','bays','promenade','coping','granite','foyerFloor','foyerPost','tile','spindle','gallerySteel','glass','porchDoors','ac','lodgeLime','lodgeCourse','lodgePane']){
  const m=mats[key];if(!m||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial))continue;
  const before=m.onBeforeCompile,oldKey=m.customProgramCacheKey();
  const glazed=key==='bays'||key==='glass'||key==='porchDoors'||key==='lodgePane';
  m.customProgramCacheKey=()=>oldKey+(glazed?'|reflect-v3-'+key:'|local-lamps');
  m.onBeforeCompile=(s,renderer)=>{
   before.call(m,s,renderer);
   s.uniforms.lightField={value:field};s.uniforms.localLight=intensity;
   s.vertexShader='varying vec3 litPt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n litPt=(modelMatrix*vec4(transformed,1.)).xyz;');
   const extra=glazed?glassPass(s,'litPt','localLight',key==='bays'?'bay':'lobby'):'';
   s.fragmentShader='varying vec3 litPt;uniform float localLight;uniform sampler2D lightField;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 schoolUv=(litPt.xz+vec2(390.,414.))/544.;
    if(localLight>.002 && max(abs(schoolUv.x-.5),abs(schoolUv.y-.5))<.5){
     vec3 light=texture2D(lightField,schoolUv).rgb;
     float vertical=1.-smoothstep(1.,16.,litPt.y);
     outgoingLight+=diffuseColor.rgb*light*localLight*(.19+.67*vertical);
    }${extra}
    #include <opaque_fragment>`)
  };
  m.needsUpdate=true
 }
 syncEvening()
}
let lastLamp=-1;
export function syncEvening(){
 const v=sim.solar?.lamps??(sim.night?1:sim.sunset?.27:0);
 if(v===lastLamp)return;lastLamp=v;
 intensity.value=v;
 if(halos){halos.visible=v>0;halos.material.opacity=.54*v}
 for(const [m,gain]of emissive)m.emissiveIntensity=v*gain
}

