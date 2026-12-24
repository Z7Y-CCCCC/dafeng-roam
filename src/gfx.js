import * as T from 'three';
import {sampleSolar} from './solarCycle.js';
import {newFilm} from './film.js';
import {newStreamBatch,emitStream,commitStream} from './meshPages.js';
import skyURL from '../textures/cloudBank.jpg';
import plazaScan from '../textures/squareGranite.jpg';
import grassURL from '../textures/grass.jpg';
import stoneURL from '../textures/stone.jpg';
import roadURL from '../textures/roadSalt.jpg';
import barkURL from '../textures/bark.jpg';
import rockURL from '../textures/rock.jpg';
import {terrainY,terrainPitch,terrainRoll} from './terrain.js';
import {cutTerrain,edgeLimit} from './reliefMesh.js';
import {TAU,PI,clamp,seeded,rand,between} from './layout.js';

export {T};
export const mats={}, scene=new T.Scene(), cam=new T.PerspectiveCamera(66,1,.075,830);
// The world coordinate frame itself never moves. Dynamic descendants
// still update normally but no longer inherit a forced dirty flag.
scene.updateMatrix();scene.matrixAutoUpdate=false;
export let renderer,skyTexture,software=false;
export const sim={time:0,clockMinutes:560,sunset:false,night:false,phase:0,season:1,ready:false,solar:sampleSolar(560,1,'clear')};
let film;
const sun=new T.DirectionalLight(0xfff0d8,2.7), ambient=new T.HemisphereLight(0xe0eeff,0xd6c6b8,1.96);
const rgb=new T.Color(),lightColor=new T.Color();
let batches=new Map(),compact=false,grading=null;
// This state belongs to one city collector, including its paused generator.
// A local template never inherits the collector's world transform.
export function buildingPad(b){
 grading.base=b?terrainY(b.x,b.z):null
}
const cache=new Map();
const texLoader=new T.TextureLoader();
export const texture=(img,wrap=true)=>{
 const t=new T.CanvasTexture(img);
 return mapProps(t,wrap)
};
function mapProps(t,wrap=true){
 if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=software?2:Math.min(8,renderer?.capabilities.getMaxAnisotropy()||4);t.needsUpdate=true;
 return t;
}
export function canvas(w,h,paint,readback=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true});paint(g,w,h);return c;
}
export function material(name,map=null,options={}){
 const {flat,wrap=true,shadow=true,receive=true,scale=1,side=T.FrontSide,
  roughness,metalness,clearcoat,clearcoatRoughness,...opts}=options;
 const tex=map instanceof T.Texture?map:map?texture(map,wrap):null;
 // The street used to be Lambert-only, which made every wall read as a
 // uniformly painted card.  Standard shading gives stone, asphalt and glass
 // a restrained material response while keeping the deliberately flat sign
 // and glow layers on BasicMaterial.
 const physical=!flat;
 const defaults={roughness:roughness??(name==='glass'?.28:name==='tenement2'?.38:name==='ironGrille'?.42:name==='street'?.82:name==='road'?.84:name==='water'?.18:.78),
  metalness:metalness??(name==='ironGrille'?.34:name==='metal'?.28:name==='tenement2'?.14:0.025),
  clearcoat:clearcoat??(name==='glass'?.16:0),clearcoatRoughness:clearcoatRoughness??.22};
 const C=flat?T.MeshBasicMaterial:physical?(defaults.clearcoat>0?T.MeshPhysicalMaterial:T.MeshStandardMaterial):T.MeshLambertMaterial;
 const params={map:tex,vertexColors:true,side,...opts};
 if(physical){params.roughness=defaults.roughness;params.metalness=defaults.metalness;if(defaults.clearcoat>0){params.clearcoat=defaults.clearcoat;params.clearcoatRoughness=defaults.clearcoatRoughness}}
 const m=new C(params);
 const isFacade=name.startsWith('tenement')||name==='shoprow';
 if(physical&&tex&&(isFacade||['street','road','plaza','walk','slate','brick','stone','wall','bark','rock','tile','roofTin'].includes(name))){
  // Reuse the high-frequency albedo as a very shallow bump. It adds the
  // broken aggregate / grout response that a flat Lambert card cannot show,
  // without shipping a second image atlas for every street tile.
  m.bumpMap=tex;m.bumpScale=name==='bark'?.12:name==='rock'?.09:name==='plaza'?.055:name==='tenement2'?.022:isFacade?.042:name==='roofTin'?.045:.035;
 }
 m.name=name;m.userData={scale,shadow,receive}; mats[name]=m;return m
}
export function grain(g,w,h,amount=9,rng=seeded(223)){
 // ImageData ignores the current translation. Read the actual atlas cell,
 // not the first tile over and over as later signs are painted.
 const M=g.getTransform(),x=M.a===1&&M.b===0?Math.round(M.e):0,y=M.d===1&&M.c===0?Math.round(M.f):0;
 const im=g.getImageData(x,y,w,h),d=im.data;
 // Keep the exact LCG sequence (including final state). The hot pixel loop
 // can keep the seed in a register instead of writing a closure twice per texel.
 if(rng.read&&rng.reset){
  let seed=rng.read()|0;
  for(let i=0;i<d.length;i+=4){
   seed=(Math.imul(seed,1664525)+1013904223)|0;const a=seed>>>0;
   seed=(Math.imul(seed,1664525)+1013904223)|0;const s=((a+(seed>>>0))/4294967296-1)*amount;
   d[i]+=s;d[i+1]+=s;d[i+2]+=s
  }
  rng.reset(seed)
 }else for(let i=0;i<d.length;i+=4){const s=(rng()+rng()-1)*amount;d[i]+=s;d[i+1]+=s;d[i+2]+=s}
 g.putImageData(im,x,y)
}
function pave(name,size,rows,scheme,gap,amplitude){
 const r=seeded(rows+gap*369+1);
 material(name,canvas(size,size,(g,w,h)=>{
  const s=size/rows;
  g.fillStyle=scheme[0];g.fillRect(0,0,w,h);
  for(let x=0;x<rows;x++)for(let y=0;y<rows;y++){
   let a=x*s,b=y*s;g.fillStyle=scheme[1+Math.floor(r()*(scheme.length-1))];
   g.fillRect(a+gap/2,b+gap/2,s-gap,s-gap);
   g.fillStyle='rgba(255,255,248,.22)';g.fillRect(a+gap/2,b+gap/2,s-gap,1.3);
   g.fillRect(a+gap/2,b+gap/2,1.1,s-gap);
   g.fillStyle='rgba(33,39,47,.08)';g.fillRect(a+s-gap/2-1,b+gap/2,1,s-gap);
  }
  grain(g,w,h,amplitude,r)
 }),{shadow:false})
}
export function textMat(id,label,{w=1024,h=256,bg,fg='#fff',font='KaiTi, STKaiti, "Microsoft YaHei", serif',vertical=false,size=0,weight=700,shadow=false,gold=false,stroke,paint}={}){
 if(mats[id])return id;
 const c=canvas(w,h,(g,W,H)=>{
  if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}
  if(paint)paint(g,W,H);
  let letters=Array.from(label),n=letters.length;
  const px=size||Math.min((vertical?W:H)*.84,(vertical?H:W)/n*.92);
  g.font=weight+' '+px+'px '+font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  if(shadow||gold){g.shadowColor='rgba(18,15,8,.86)';g.shadowBlur=px*.028;g.shadowOffsetY=px*.027;g.shadowOffsetX=px*.024}
  if(gold){const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#ffefa9');grad.addColorStop(.35,'#fff1ac');grad.addColorStop(.55,'#f6ce6d');grad.addColorStop(1,'#df9c43');g.fillStyle=grad}
  else g.fillStyle=fg;
  letters.forEach((l,i)=>{
   let x=vertical?W/2:W*(i+.5)/n,y=vertical?H*(i+.535)/n:H*.529;
   if(stroke||gold){g.strokeStyle=stroke||'#996329';g.lineWidth=px*.028;g.strokeText(l,x,y)}
   g.fillText(l,x,y);
  })
 });
 material(id,c,{wrap:false,shadow:false,alphaTest:bg?0:.3,side:T.DoubleSide,flat:gold||!!fg&&fg==='#fff'&&!bg});return id;
}
const yieldSlice=()=>new Promise(r=>setTimeout(r,0));
async function makeMaterials(){
 material('solid');material('fine',null,{shadow:false});material('glow',null,{flat:true,shadow:false});material('two',null,{side:T.DoubleSide});material('base',null,{shadow:false});
 pave('plaza',1024,12,['#908e87','#d2d0c5','#d4d3c8','#d7d5c9','#cecfc9','#c9c8c2','#d6d3cd','#d5d5cd'],1.45,20);
 await yieldSlice();
 pave('slate',512,8,['#6c7370','#939894','#81888b','#969996','#8c9290'],1.85,22);
 await yieldSlice();
 pave('walk',512,8,['#958974','#d1c5ab','#c7bba9','#c9c1af','#c7c3b2','#c3b9a8'],1.8,17);
 await yieldSlice();
 pave('brick',512,10,['#70392e','#b45844','#aa513c','#b45b49','#b56350'],1.65,14);
 await yieldSlice();
 const r=seeded(779);
 material('tile',canvas(512,512,(g,w,h)=>{
  for(let j=0;j<10;j++)for(let i=0;i<16;i++){
   const x=i*32,y=j*51.2,d=g.createLinearGradient(x,0,x+32,0);
   d.addColorStop(0,'#833a2c');d.addColorStop(.18,'#b25642');d.addColorStop(.54,'#ce6550');d.addColorStop(.78,'#d46e55');d.addColorStop(1,'#994139');
   g.fillStyle=d;g.fillRect(x,y,32.5,52);
   g.fillStyle='rgba(31,17,20,'+(r()*.13+.025)+')';g.fillRect(x,y,32,51);
   g.fillStyle='rgba(57,26,14,.42)';g.fillRect(x,y+48,32,3.2);
   g.fillStyle='rgba(255,220,191,.34)';g.fillRect(x,y+46,32,1.8)
  }grain(g,w,h,13,r)
 }),{side:T.DoubleSide});
 await yieldSlice();
 material('glass',canvas(512,512,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#628998');a.addColorStop(.25,'#829eac');a.addColorStop(.62,'#526f7f');a.addColorStop(1,'#384c57');g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let i=0;i<5;i++){g.fillStyle='rgba(211,228,223,'+(r()*.16+.05)+')';g.fillRect(100*i,150,78,340)}
  for(let i=0;i<4;i++){let x=i*128;g.fillStyle='rgba(36,58,64,.36)';g.fillRect(x,0,5,h);g.fillStyle='#dde3de';g.fillRect(x+5,0,6,h)}
  for(let y of [0,136,500]){g.fillStyle='#3b5361';g.fillRect(0,y,w,7);g.fillStyle='#c3d0d0';g.fillRect(0,y+6,w,6)}
  g.fillStyle='rgba(255,247,221,.49)';g.fillRect(34,84,149,4);g.fillRect(296,84,149,4);
  grain(g,w,h,4,r)
 }),{shadow:false});
 await yieldSlice();
 const hedgeCanvas=document.createElement('canvas');hedgeCanvas.width=256;hedgeCanvas.height=256;
 const hg=hedgeCanvas.getContext('2d',{willReadFrequently:true});
 hg.fillStyle='#44642c';hg.fillRect(0,0,256,256);
 for(let i=0;i<4600;i++){let x=r()*256,y=r()*256;
  hg.fillStyle='hsl('+(78+r()*36)+','+(30+r()*37)+'%,'+(18+r()*30)+'%)';
  hg.beginPath();hg.ellipse(x,y,r()*3.8+1,r()*2+1,r()*PI,0,TAU);hg.fill();
  if((i&1023)===1023)await yieldSlice()
 }
 material('hedge',hedgeCanvas,{side:T.DoubleSide});
 await yieldSlice();
 const graniteCanvas=document.createElement('canvas');graniteCanvas.width=512;graniteCanvas.height=512;
 const gg=graniteCanvas.getContext('2d',{willReadFrequently:true});
 gg.fillStyle='#833d37';gg.fillRect(0,0,512,512);
 const shades=['#77392e','#a45b49','#512917','#5a2d28','#d39c85','#6d2d22','#532420','#e5ac96'];
 for(let i=0;i<49000;i++){
  gg.fillStyle=shades[~~(r()*8)];gg.globalAlpha=r()*.38;gg.fillRect(r()*512,r()*512,1+r()*2,1+r()*2);
  if((i&8191)===8191)await yieldSlice()
 }
 gg.globalAlpha=1;grain(gg,512,512,19,r);
 material('granite',graniteCanvas);
 await yieldSlice();
 material('ao',canvas(128,128,g=>{
  let a=g.createRadialGradient(64,64,4,64,64,63);
  a.addColorStop(0,'rgba(24,31,32,.53)');a.addColorStop(.5,'rgba(23,35,35,.25)');a.addColorStop(1,'rgba(20,34,37,0)');
  g.fillStyle=a;g.fillRect(0,0,128,128)
 }),{transparent:true,flat:true,shadow:false,depthWrite:false,wrap:false});
}
const skyUniform={
 tex:{value:null},gold:{value:0},night:{value:0},season:{value:1},cloudShift:{value:0},
 solarDir:{value:new T.Vector3()},horizonTint:{value:new T.Color()},
 weatherCover:{value:0},haze:{value:0}
};
const shadowBearing=new T.Vector3(),keyDirection=new T.Vector3();
const swatch=new T.Color();
let stillSky=false;
let weatherLook='clear';
export async function initGraphics(canvasEl){
 renderer=new T.WebGLRenderer({canvas:canvasEl,antialias:true,logarithmicDepthBuffer:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0x9ccef8);
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
 software=!!(ext&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)));
 film=!software&&newFilm(renderer,cam,sim);
 if(!film){
  // Fallback drivers still get a filmic highlight roll-off; only the
  // half-resolution contact/bloom buffers are skipped.
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 }
 const coarse=matchMedia('(pointer:coarse)').matches;
 const handheld=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||innerWidth<740;
 // Film is an optional finishing pass (some WebGL2 drivers reject the
 // floating-point target), not a reason to throw away the actual scene LOD.
 // Desktop still gets the detailed street/building budget when that pass is
 // unavailable; coarse/mobile keeps the existing conservative path.
 sim.maxQuality=software?0:handheld?1:2;
 sim.quality=software?0:handheld?1:2;
 renderer.shadowMap.enabled=true;
 // Soft penumbrae are a large part of the perceived scale of a real street;
 // hard PCF pixels made the otherwise detailed façades look like a draft.
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const texURLs=[skyURL,grassURL,stoneURL,roadURL,barkURL,rockURL,plazaScan],texs=[];
 for(const u of texURLs){
  texs.push(await texLoader.loadAsync(u));
  await yieldSlice()
 }
 skyTexture=mapProps(texs[0]);skyTexture.wrapT=T.ClampToEdgeWrapping;
 const names=['grass','wall','street','bark','rock'],scales=[1.31,4.46,1.37,1.42,1.9];
 names.forEach((name,i)=>material(name,mapProps(texs[i+1]),{scale:scales[i],shadow:i!==0&&i!==2,side:i===3?T.DoubleSide:T.FrontSide}));
 mats.wall.color.setRGB(1.01,1.105,1.42);await yieldSlice();await makeMaterials();
 // The plaza is formed from sawn grey granite. Keep joint spacing coherent
 // across overlapping rectangles and circles instead of rescaling a grid.
 mats.plaza.map.dispose();mats.plaza.map=mapProps(texs[6]);
 skyUniform.tex.value=skyTexture;
 const sphere=new T.Mesh(new T.SphereGeometry(690,48,32),new T.ShaderMaterial({
  uniforms:skyUniform,side:T.BackSide,depthTest:true,depthWrite:false,
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   uniform sampler2D tex;
   uniform float gold,night,season,weatherCover,haze,cloudShift;
   uniform vec3 solarDir,horizonTint;
   varying vec3 vD;
   void main(){
    vec3 d=normalize(vD);
    float elevation=asin(clamp(d.y,-1.,1.))/3.141593;
    vec2 uv=vec2(atan(d.x,-d.z)/6.2831853+.226+cloudShift,.597+.806*max(0.,elevation));
    vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 col=textureGrad(tex,uv,dx,dy).rgb;
    float luma=dot(col,vec3(.26,.62,.12));
    float clouds=smoothstep(.20,.92,luma);
    float h=max(0.,d.y),high=smoothstep(.02,.46,h),edge=exp(-h*5.6);
    float sun=clamp(dot(d,solarDir),0.,1.);
    // A clear blue dome under the cloud panorama. The low sun colors the
    // scattered rim of the clouds, not the entire hemisphere orange.
    vec3 day=col*vec3(.87,.977,1.096);
    day=mix(day,mix(vec3(.147,.29,.51),vec3(.97,.975,.94),clouds),.20);
    vec3 twilight=mix(vec3(.588,.286,.20),vec3(.099,.132,.255),high);
    twilight+=clouds*mix(vec3(.52,.28,.23),vec3(.32,.255,.32),high);
    twilight+=vec3(.44,.182,.058)*(.36+clouds)*pow(sun,4.2);
    vec3 sky=mix(day,twilight,gold);
    float moon=clamp(dot(d,normalize(vec3(-.535,.346,-.76))),0.,1.);
    vec3 noct=mix(vec3(.004,.010,.032),vec3(.051,.080,.139),edge);
    noct+=.024*clouds*vec3(.63,.75,1.);
    // Sparse stars in the clear gaps. World-space coordinates keep the
    // field fixed while the clouds move past; no temporal noise.
    vec2 cell=d.xz/(1.+h)*117.,id=floor(cell);
    vec2 rnd=fract(sin(vec2(dot(id,vec2(37.27,114.11)),dot(id,vec2(19.11,78.98))))*337.78);
    float stars=step(.976,rnd.x)*(1.-smoothstep(.016,.126,length(fract(cell)-(.24+.53*rnd))));
    noct+=stars*high*(1.-clouds)*vec3(.18,.19,.22);
    noct+=vec3(.052,.076,.126)*pow(moon,68.)+vec3(.165,.176,.202)*pow(moon,1030.);
    noct+=vec3(1.5,1.42,1.16)*smoothstep(.999875,.999925,moon);
    sky=mix(sky,noct,night);
    if(season>2.5)sky=mix(sky,vec3(.94,.99,1.08)*dot(sky,vec3(.23,.63,.14)),.31);
    else if(season>1.5)sky*=vec3(1.052,1.007,.941);
    else if(season<.5)sky*=vec3(1.017,1.024,1.);
    // Low stratus in wet conditions. A second, broader lobe breaks up
    // the bright summer panorama without a second texture or cloud pass.
    vec3 grey=horizonTint*(.90-.28*high+.49*(luma-.45));
    grey+=vec3(.076,.086,.10)*clouds*(1.-.89*night);
    sky=mix(sky,grey,weatherCover);
    sky=mix(sky,horizonTint,clamp(.96*edge+haze*(1.-edge),0.,1.));
    float visible=smoothstep(-.037,.014,solarDir.y)*(1.-weatherCover)*(1.-night);
    vec3 scatter=mix(vec3(1.,.869,.623),vec3(1.,.463,.158),gold);
    sky+=scatter*visible*(.136*pow(sun,10.)+.386*pow(sun,86.)+1.38*pow(sun,830.));
    sky+=mix(vec3(4.,3.86,3.11),vec3(5.,3.05,1.47),gold)*visible*visible*smoothstep(.999894,.999935,sun);
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 }));
 sphere.frustumCulled=false;sphere.renderOrder=500;sphere.onBeforeRender=()=>{};scene.add(sphere);sim.sky=sphere;
 scene.fog=new T.FogExp2(0xc7e0ed,.00245);scene.add(ambient,sun,sun.target);
 sun.target.position.set(-115,0,-172);sun.castShadow=true;
 const shadow=sun.shadow,sc=shadow.camera;sc.near=4;sc.far=1040;sc.left=-169;sc.right=169;sc.top=158;sc.bottom=-158;sc.updateProjectionMatrix();
 const sm=Math.min(renderer.capabilities.maxTextureSize,software?2048:4096);
 shadow.mapSize.set(sm,sm);shadow.bias=-.000056;shadow.normalBias=.044;shadow.radius=2.15;
 stillSky=matchMedia('(prefers-reduced-motion:reduce)').matches;
 setClockMinutes(sim.clockMinutes);
}
const lightListeners=new Set();
export function onLightChange(fn){
 if(typeof fn!=='function')return ()=>{};
 lightListeners.add(fn);
 return ()=>lightListeners.delete(fn)
}
export function getClockMinutes(){
 return sim.clockMinutes
}
export function seasonLightPresets(season=sim.season){
 const base=sampleSolar(720,season,weatherLook);
 const fmt=m=>{const t=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
 return [
  {id:'sunrise',name:'日出晨光',minutes:Math.round(base.rise+22)},
  {id:'noon',name:'晴朗正午',minutes:750},
  {id:'sunset',name:'橘海黄昏',minutes:Math.round(base.set-18)},
  {id:'night',name:'星夜灯火',minutes:Math.round(base.set+95)%1440}
 ].map(p=>({...p,time:fmt(p.minutes),phase:sampleSolar(p.minutes,season,weatherLook).phase}))
}
export function setPhotoFX(fx){
 film?.setPhotoFX?.(fx)
}
// Color inputs are in sRGB and converted once per sample by THREE. Blend
// linear radiance, not CSS colors, so windows and fog keep their exposure.
function tone(to,day,gold,night,s){
 to.set(day).lerp(swatch.set(gold),s.gold).lerp(swatch.set(night),s.night)
}
export function setClockMinutes(minutes){
 const s=sampleSolar(minutes,sim.season,weatherLook,sim.solar);
 sim.clockMinutes=s.minutes;sim.phase=s.phase;sim.night=s.phase===2;sim.sunset=s.phase!==0;
 const winter=sim.season===3,fall=sim.season===2,spring=sim.season===0;
 const cover=s.coverage;
 skyUniform.gold.value=s.gold;skyUniform.night.value=s.night;skyUniform.season.value=sim.season;
 skyUniform.solarDir.value.set(s.x,s.y,s.z);
 skyUniform.weatherCover.value=cover;skyUniform.haze.value=s.haze;
 tone(sun.color,winter?0xf1f2ff:fall?0xffe6c3:0xffefd9,fall?0xffa959:0xffb66c,0xa9c9f5,s);
 sun.color.lerp(swatch.set(0xd9edff),cover*.61*(1-s.night));sun.intensity=s.intensity;
 tone(ambient.color,winter?0xe2ecff:0xc9dff9,0xdccbe4,0x94b7ea,s);
 tone(ambient.groundColor,winter?0xcbd0d3:0xdacbbb,0xe8ad91,0x907f92,s);
 ambient.color.lerp(swatch.set(0xc8d8e9),cover*.41*s.day);
 ambient.groundColor.lerp(swatch.set(0xb2bdc4),cover*.65*s.day);
 ambient.intensity=s.fill;
 if(scene.fog){
  const fog=scene.fog,wet=weatherLook==='rain',ice=weatherLook==='snow';
  tone(fog.color,winter?0xdbe4ef:fall?0xe6e1d3:spring?0xd2e3e6:0xd1dfe9,0xffbc92,0x354966,s);
  const cloudy=wet?0x91a4b1:ice?0xd9e4ef:0xbecbd4;
  const tint=lightColor.set(cloudy).lerp(swatch.set(0xddb09a),s.gold*.37).lerp(swatch.set(wet?0x2b405b:0x435576),s.night);
  fog.color.lerp(tint,cover);
  fog.density=(.00253+.0006*s.gold+.00116*s.night)*(winter?1.21:fall?.94:spring?1.06:1)*s.air;
  skyUniform.horizonTint.value.copy(fog.color)
 }
 keyDirection.set(s.keyX,s.keyY,s.keyZ);
 sun.position.copy(sun.target.position).addScaledVector(keyDirection,490);
 // A 4096² shadow map must not be re-rendered every physics sub-step.
 // Direct light progresses smoothly; update its projection only once the
 // bearing changed enough to move an eight-metre eave about one texel.
 if(renderer&&shadowBearing.distanceToSquared(keyDirection)>.000009){
  shadowBearing.copy(keyDirection);renderer.shadowMap.needsUpdate=true
 }
 const info={minutes:s.minutes,phase:s.phase,solar:s.day,night:sim.night,weather:weatherLook,season:sim.season};
 for(const fn of lightListeners){try{fn(info)}catch{}}
 return info
}
export function setTime(eve,night=false){
 const presets=seasonLightPresets(sim.season);
 return setClockMinutes(night?presets[3].minutes:eve?presets[2].minutes:presets[1].minutes)
}
export function setWeatherLook(value){
 const next=['clear','overcast','rain','mist','snow'].includes(value)?value:'clear';
 if(next===weatherLook)return;
 weatherLook=next;
 setClockMinutes(sim.clockMinutes)
}
function color(c){
 if(Array.isArray(c))return c;
 let a=cache.get(c);if(!a){rgb.set(c);a=[rgb.r,rgb.g,rgb.b];cache.set(c,a)}return a
}
export function shade(c,k){let a=color(c);return [a[0]*k,a[1]*k,a[2]*k]}
function batch(m,x,z){
 if(!mats[m])throw Error('Missing '+m);
 const chunk=m==='solid'||m==='fine'||m==='two'||m==='leaf'||m==='glass'?56:134;
 let key=compact?m:m+':'+Math.floor(x/chunk)+':'+Math.floor(z/chunk);
 let b=batches.get(key);
 if(!b){b=compact?newStreamBatch(m):{m,pos:[],uv:[],nor:[],col:[],idx:[]};batches.set(key,b)}
 return b
}
function emit(b,P,col,n,uv){
 const c=Array.isArray(col)?col:color(col),sc=mats[b.m].userData.scale;
 const cols=Array.isArray(col)&&(Array.isArray(col[0])||typeof col[0]==='string')?col:null;
 if(b.page){
  if(grading){
   const limit=edgeLimit(P,b.m,grading.base);
   if(limit)return cutTerrain(P,c,cols?.map(color),n,uv,limit,
    (v,t,a,d,u)=>emitStream(b,v,t,a,d,u,sc,color,grading))
  }
  return emitStream(b,P,c,cols,n,uv,sc,color,grading)
 }
 const off=b.pos.length/3;
 for(let j=0;j<P.length;j++){
  let q=P[j],cc=cols?color(cols[j]):c,nn=Array.isArray(n[0])?n[j]:n;
  b.pos.push(q[0],q[1],q[2]);b.uv.push(uv[j*2],uv[j*2+1]);b.col.push(cc[0]*sc,cc[1]*sc,cc[2]*sc);b.nor.push(nn[0],nn[1],nn[2]);
 }
 b.idx.push(off,off+1,off+2);if(P.length===4)b.idx.push(off,off+2,off+3)
}
export const UV=[0,0,1,0,1,1,0,1];
export function normal(a,b,c){
 let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
 let i=y*w-z*v,j=z*u-x*w,k=x*v-y*u,d=Math.hypot(i,j,k)||1;
 return [i/d,j/d,k/d]
}
export function quad(P,c,m='solid',uv=UV,n=null){
 const b=batch(m,P[0][0],P[0][2]);emit(b,P,c,n||normal(P[0],P[1],P[2]),uv);
}
export function box(x,y,z,w,h,d,c,m='solid',tile=0){
 const b=batch(m,x,z),L=x-w*.5,R=x+w*.5,F=z+d*.5,B=z-d*.5,H=y+h*.5,A=y-h*.5;
 const U=(a,b)=>tile?[0,0,a/tile,0,a/tile,b/tile,0,b/tile]:UV;
 let p0=[L,A,F],p1=[R,A,F],p2=[R,H,F],p3=[L,H,F],p4=[L,A,B],p5=[R,A,B],p6=[R,H,B],p7=[L,H,B];
 emit(b,[p0,p1,p2,p3],c,[0,0,1],U(w,h));emit(b,[p5,p4,p7,p6],c,[0,0,-1],U(w,h));
 emit(b,[p1,p5,p6,p2],c,[1,0,0],U(d,h));emit(b,[p4,p0,p3,p7],c,[-1,0,0],U(d,h));
 emit(b,[p3,p2,p6,p7],c,[0,1,0],U(w,d));if(A>.09||y<-.15&&A>-5.237)emit(b,[p4,p5,p1,p0],c,[0,-1,0],U(w,d));
}
export function plane(x,y,z,w,d,c,m='base',repeat=0,angle=0){
 let co=Math.cos(angle),s=Math.sin(angle);
 const pt=(a,b)=>[x+a*co-b*s,y,z+a*s+b*co];
 let u=repeat?w/repeat:1,v=repeat?d/repeat:1;
 quad([pt(-w/2,d/2),pt(w/2,d/2),pt(w/2,-d/2),pt(-w/2,-d/2)],c,m,[0,0,u,0,u,v,0,v],[0,1,0])
}
export function face(x,y,z,w,h,c,m='solid',a=0,u=1,v=1){
 const dx=w/2*Math.cos(a),dz=-w/2*Math.sin(a),lo=y-h/2,hi=y+h/2;
 quad([[x-dx,lo,z-dz],[x+dx,lo,z+dz],[x+dx,hi,z+dz],[x-dx,hi,z-dz]],c,m,[0,0,u,0,u,v,0,v],[Math.sin(a),0,Math.cos(a)])
}
export function beam(a,b,r1,r2,c,m='solid',seg=7){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A),l=D.length();if(l<.00001)return;D.normalize();
 const U=new T.Vector3().crossVectors(D,Math.abs(D.y)<.95?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize(),V=new T.Vector3().crossVectors(D,U);
 const at=(p,n,r)=>[p.x+n[0]*r,p.y+n[1]*r,p.z+n[2]*r];
 const N=[];
 for(let j=0;j<seg;j++){let a=j*TAU/seg,u=Math.cos(a),v=Math.sin(a);N.push([U.x*u+V.x*v,U.y*u+V.y*v,U.z*u+V.z*v])}
 for(let j=0;j<seg;j++){
  let u=N[j],v=N[(j+1)%seg];
  let f=j/seg,t=(j+1)/seg,k=m==='bark'?l/2.9:1;
  quad([at(A,u,r1),at(A,v,r1),at(B,v,r2),at(B,u,r2)],c,m,[f,0,t,0,t,k,f,k],[u,v,v,u])
 }
}
export function post(x,z,y,h,r,c,m='solid',seg=9){beam([x,y,z],[x,y+h,z],r,r,c,m,seg)}
export function oval(x,y,z,rx,rz,c,m='base',segments=48,repeat=0){
 ring(x,y,z,rx,rz,0,0,c,m,0,TAU,segments,repeat)
}
export function ring(x,y,z,rx,rz,ix,iz,c,m='base',from=0,to=TAU,segments=48,repeat=0){
 let at=(r,s,a)=>[x+Math.sin(a)*r,y,z+Math.cos(a)*s];
 for(let i=0;i<segments;i++){
  const a=from+(to-from)*i/segments,b=from+(to-from)*(i+1)/segments;
  let P=[at(rx,rz,a),at(rx,rz,b),at(ix,iz,b),at(ix,iz,a)];
  const uv=P.flatMap(([X,Y,Z])=>repeat?[X/repeat,-Z/repeat]:[(X-x)/rx/2+.5,.5-(Z-z)/rz/2]);
  quad(P,c,m,uv,[0,1,0])
 }
}
export function strip(x1,z1,x2,z2,w,c,m='base',y=.045,tile=0){
 const a=Math.atan2(z2-z1,x2-x1);plane((x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),w,c,m,tile,a)
}
export function ao(x,z,w,d=w,y=.069){plane(x,y,z,w,d,'#fff','ao')}
export function poly(P,y,c,m='base',tile=1){
 const v=P.map(([x,z])=>new T.Vector2(x,z));
 const tris=T.ShapeUtils.triangulateShape(v,[]);
 for(const t of tris){
  let q=t.map(i=>[v[i].x,y,v[i].y]);if(normal(...q)[1]<0)q.reverse();
  quad(q,c,m,q.flatMap(a=>[a[0]/tile,-a[2]/tile]),[0,1,0])
 }
}
// Collect instanced details in the same local batch scope as ordinary
// geometry. Nested templates and streamed street tiles stay independent.
export function attachBatch(key,item,flush){
 const id='@'+key;
 let list=batches.get(id);
 if(!list)batches.set(id,list={items:[],flush});
 if(grading&&Number.isFinite(item.y)&&Number.isFinite(item.x)&&Number.isFinite(item.z)){
  const {x,y,z,a}=item;
  item={...item,y:y+terrainY(x,z)};
  if(key.startsWith('fleet:')){
   item.pitch+=terrainPitch(x,z,-a);item.roll+=terrainRoll(x,z,-a)
  }
 }
 list.items.push(item)
}
function commitBatch(parent,k,b){
  if(b.flush){b.flush(parent,b.items);return}
  const g=new T.BufferGeometry();
  if(b.page)commitStream(g,b);
  else{
   for(const [n,a,s] of [['position',b.pos,3],['color',b.col,3],['normal',b.nor,3],['uv',b.uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));
   g.setIndex(b.idx)
  }
  g.computeBoundingSphere();
  let mat=mats[b.m],mesh=new T.Mesh(g,mat);mesh.name=k;
  mesh.castShadow=mat.userData.shadow;mesh.receiveShadow=mat.userData.receive;
  if(b.m==='ao')mesh.renderOrder=3;
  parent.add(mesh)
}
export function commit(parent=scene){
 for(const [k,b] of batches)commitBatch(parent,k,b);
 batches.clear()
}
// Reusable local geometry, with its own material batches. Cloning a template
// shares GPU buffers and textures; interiors are culled as a whole.
export function template(paint){
 const hold=batches,prior=grading,group=new T.Group();batches=new Map();grading=null;
 try{paint(group);commit(group)}finally{batches=hold;grading=prior}
 group.traverse(o=>{if(o.isMesh)o.castShadow=false});
 return group
}
// A city tile is already spatially culled. Keep exactly one GPU batch
// per material and tile, independent of coordinate sign or distance.
export function chunkGroup(paint,shadow=true,world=false){
 const hold=batches,was=compact,prior=grading,group=new T.Group();batches=new Map();compact=true;grading=world?{base:null}:null;
 try{paint(group);commit(group)}finally{batches=hold;compact=was;grading=prior}
 for(const mesh of group.children)if(mesh.isMesh){
  if(!shadow)mesh.castShadow=false;
  mesh.matrixAutoUpdate=false;mesh.updateMatrix()
 }
 return group
}
// A resumable geometry batch. Each invocation restores the global collector
// before returning, so subsequent foreground work can never steal its buffers.
export function progressiveGroup(steps,world=false){
 const relief=world?{base:null}:null;
 const group=new T.Group(),pending=new Map();let draw=true,iter=null,done=false;
 function resume(until){
  const hold=batches,was=compact,prior=grading;batches=pending;compact=true;grading=relief;
  try{
   do{
    if(draw){
     if(!steps.next().done)continue;
     draw=false;iter=pending.entries()
    }
    const next=iter.next();
    if(next.done){done=true;pending.clear();break}
    const [k,b]=next.value,first=group.children.length;
    commitBatch(group,k,b);
    for(let j=first;j<group.children.length;j++){
     const o=group.children[j];if(o.isMesh){o.matrixAutoUpdate=false;o.updateMatrix()}
    }
    pending.delete(k)
   }while(performance.now()<until)
  }finally{batches=hold;compact=was;grading=prior}
  return done
 }
 return {group,resume}
}
// Warm every *visible layer*, including the side behind the initial camera,
// not every chair, shop interior and shadow caster in the whole city. Use the
// same output colour space as the main film pass to avoid duplicate variants.
let scratch,backCamera,cacheToken=0;
function gpuYield(){
 return new Promise(r=>setTimeout(()=>{
  if(typeof requestAnimationFrame!=='function'){r();return}
  let done=false;
  const fin=()=>{if(done)return;done=true;clearTimeout(t);cancelAnimationFrame(id);r()};
  const t=setTimeout(fin,40);
  const id=requestAnimationFrame(fin);
 },16))
}
export async function readyPrograms(){
 if(software||!sim.quality)return;
 if(!scratch){
  scratch=new T.WebGLRenderTarget(24,16,{type:T.HalfFloatType,depthBuffer:true});
  backCamera=new T.PerspectiveCamera()
 }
 const token=++cacheToken,meshes=[],unique=new Set();
 // Collect one visible mesh per unique material without changing parentage.
 scene.traverseVisible(m=>{
  if(!m.isMesh&&!m.isPoints||!m.material||unique.has(m.material))return;
  unique.add(m.material);meshes.push(m)
 });
 // Micro-slice shader compilation into small batches so the GPU & main thread breathe cleanly.
 const BATCH=6;
 for(let i=0;i<meshes.length;i+=BATCH){
  if(cacheToken!==token)return;
  const bag=new T.Group();
  bag.children.push(...meshes.slice(i,i+BATCH));
  const old=renderer.getRenderTarget();
  let compiled;
  try{
   renderer.setRenderTarget(scratch);
   compiled=renderer.compileAsync(bag,cam,scene)
  }finally{renderer.setRenderTarget(old)}
  await compiled;
  bag.children.length=0;
  if(cacheToken!==token)return;
  await gpuYield();
 }
 if(cacheToken!==token)return;
 backCamera.copy(cam);
 backCamera.fov=106;backCamera.aspect=1.5;backCamera.updateProjectionMatrix();
 for(const yaw of [Math.PI,Math.PI/2,-Math.PI/2,0]){
  await gpuYield();
  if(cacheToken!==token)return;
  const shadow=renderer.shadowMap.needsUpdate,prev=renderer.getRenderTarget();
  try{
   renderer.shadowMap.needsUpdate=false;
   renderer.setRenderTarget(scratch);
   backCamera.rotation.set(0,cam.rotation.y+yaw,0,'YXZ');
   backCamera.updateMatrixWorld();renderer.render(scene,backCamera)
  }finally{renderer.shadowMap.needsUpdate=shadow;renderer.setRenderTarget(prev)}
 }
}
let sunX=-115,sunZ=-172;
export function followSun(x,z,force=false){
 // Align the light to a fixed world grid, never to the gaze direction:
 // turning the camera in place cannot move the edges of its cast shadows.
 const X=Math.round(x/51)*51,Z=Math.round(z/51)*51;
 if(force||X!==sunX||Z!==sunZ){
  sun.position.x+=X-sunX;sun.position.z+=Z-sunZ;
  const y=terrainY(X,Z);sun.position.y+=y-sun.target.position.y;
  sun.target.position.set(X,y,Z);sunX=X;sunZ=Z;
  renderer.shadowMap.needsUpdate=true
 }
}
// Narrow mirrors do not need the reverse sides of every indoor display,
// decorative floor prop or distant pavement in the city. Hide whole batches,
// never remove/reparent them (their world transforms and collisions stay live).
const deferred=[],skyBackup=new T.Vector3();
export function secondaryPass(target,camera,kind){
 const old=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate;
 const water=kind==='water',far=water?289:232;
 function skip(o){deferred.push(o);o.visible=false}
 skyBackup.copy(sim.sky.position);
 try{
  for(const g of scene.children){
   if(!g.visible)continue;
   const d=g.userData;
   if(d.skipMirror||d.distance>far||d.streetLayer&&d.distance>182&&g.name.startsWith('streets:')||
       water&&(g.isSkinnedMesh||g.isInstancedMesh||g.name==='street car'||g.name==='city bus')||
       g.name==='mapped skyline'){skip(g);continue}
   if(d.streetLayer||d.distance===undefined)continue;
   for(const sub of g.children)if(sub.visible&&sub.userData.skipMirror)skip(sub)
  }
  sim.sky.position.copy(camera.position);
  renderer.shadowMap.needsUpdate=false;renderer.setRenderTarget(target);
  renderer.render(scene,camera)
 }finally{
  for(const node of deferred)node.visible=true;deferred.length=0;
  sim.sky.position.copy(skyBackup);renderer.shadowMap.needsUpdate=shadow;renderer.setRenderTarget(old)
 }
}
// CPU-ready does not mean GPU-ready. A single approaching block can introduce
// a 5 MP address atlas, windows, plaster and gates in the very same frame.
// Queue actual exterior maps only, never an extra render of a hidden block.
const uploads=new Map(),primed=new WeakSet();
let deferredUploads=0;
export const exteriorUploads={enabled:false,queued:0,startup:0,approach:0,peakMs:0};
export function allowExteriorUploads(allowed){
 exteriorUploads.enabled=allowed&&!software&&renderer.capabilities.maxTextureSize>=8192
}
function prime(t,startup){
 const before=renderer.info.memory.textures,at=performance.now();
 renderer.initTexture(t);primed.add(t);
 if(renderer.info.memory.textures>before)exteriorUploads[startup?'startup':'approach']++;
 if(!startup)exteriorUploads.peakMs=Math.max(exteriorUploads.peakMs,Math.round((performance.now()-at)*10)/10)
}
export function exteriorMaps(group,startup=false){
 if(!exteriorUploads.enabled||!sim.quality||group.visible)return false;
 const add=m=>{
  if(!m.visible||m.userData.skipMirror||m.name.endsWith(':interior'))return;
  for(const child of m.children)add(child);
  const t=m.material?.map;
  if(!t?.isCanvasTexture||!t.image?.width||t.image.width*t.image.height<16384||primed.has(t))return;
  if(startup){uploads.delete(t);prime(t,true)}
  else if(!uploads.has(t)&&uploads.size<192)uploads.set(t,group)
 };
 // The parent is deliberately still hidden. Individual hidden detail groups
 // (including interiors, floors, props) must retain their own culling rules.
 for(const child of group.children)add(child);
 exteriorUploads.queued=uploads.size;
 return true
}
function flushExterior(elapsed){
 if(!sim.quality){uploads.clear();exteriorUploads.queued=0;return}
 // Give a busy mirror/shadow frame first refusal, without starving upload
 // work indefinitely on a slow GPU. Always at most ONE texture per draw.
 if(elapsed>25&&deferredUploads++<2)return;
 deferredUploads=0;
 for(const [t,group] of uploads){
  uploads.delete(t);
  if(!group.parent||group.visible||group.userData.distance>900)continue;
  prime(t,false);break
 }
 exteriorUploads.queued=uploads.size
}
export function render(){
 const start=uploads.size?performance.now():0;
 skyUniform.cloudShift.value=stillSky?0:sim.time*.000064;
 sim.sky.position.copy(cam.position);
 if(film&&sim.quality>0)film(scene,sim.quality);
 else{renderer.render(scene,cam);sim.lastDraw={...renderer.info.render}}
 if(uploads.size)flushExterior(performance.now()-start)
}
