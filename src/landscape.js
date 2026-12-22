// World-locked ground material combining the 10m WorldCover/CBRA land-cover
// field with the offline-baked core Dafeng satellite ortho ground-cover map
// (smart building-footprint courtyard inpainted, campus bounds excluded).
import mask from './cover10.json';
import dafengOrthoURL from './textures/dafengOrtho.webp';
import {T,mats,material,plane,renderer,software,sim,onLightChange} from './gfx.js';
const categories=new Uint8Array(mask.w*mask.h);
let count=0;const raw=atob(mask.rle);
for(let j=0;j<raw.length;j++){
 const n=raw.charCodeAt(j),end=count+(n&31)+1;
 categories.fill(n>>5,count,end);count=end
}
if(count!==categories.length)throw Error('Bad land-cover length');
export const groundClass=(x,z)=>categories[Math.floor((z-mask.z)/10)*mask.w+Math.floor((x-mask.x)/10)]||0;
export function initLandscape(){
 if(mats.groundMix)return;
 const data=new Uint8Array(4*categories.length);
 // Weights: hardscape, grain, underlying shade, exposed earth.
 const C=[[0,0,164,0],[0,0,67,0],[0,0,102,0],[0,0,172,0],[0,255,209,0],[255,0,191,0],[0,0,155,244],[0,0,75,30]];
 for(let i=0;i<categories.length;i++){
  const c=C[categories[i]];data[4*i]=c[0];data[4*i+1]=c[1];data[4*i+2]=c[2];data[4*i+3]=c[3]
 }
 const tex=new T.DataTexture(data,mask.w,mask.h,T.RGBAFormat);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 const orthoReady={value:0};
 const orthoTex=new T.TextureLoader().load(dafengOrthoURL,()=>{
  orthoTex.needsUpdate=true;orthoReady.value=1;
 });
 orthoTex.colorSpace=T.SRGBColorSpace;
 orthoTex.wrapS=orthoTex.wrapT=T.ClampToEdgeWrapping;
 orthoTex.magFilter=T.LinearFilter;
 orthoTex.minFilter=T.LinearMipMapLinearFilter;
 orthoTex.generateMipmaps=true;
 orthoTex.anisotropy=software?2:Math.min(8,renderer?.capabilities.getMaxAnisotropy()||4);
 const uWet={value:0},uSnow={value:0};
 const syncWeather=info=>{
  const w=info?.weather??sim.weather??'clear',season=info?.season??sim.season??1;
  uWet.value=w==='rain'?.92:w==='mist'?.16:0;
  uSnow.value=w==='snow'?1:season===3?.28:0;
 };
 syncWeather();
 onLightChange(syncWeather);
 const m=material('groundMix',mats.grass.map,{shadow:false});
 m.customProgramCacheKey=()=>'district-ground-10m-ortho-3';
 m.onBeforeCompile=s=>{
  s.uniforms.coverMap={value:tex};
  s.uniforms.streetBase={value:mats.setback.map};
  s.uniforms.crops={value:mats.grainRows.map};
  s.uniforms.orthoMap={value:orthoTex};
  s.uniforms.orthoReady=orthoReady;
  s.uniforms.uWet=uWet;
  s.uniforms.uSnow=uSnow;
  s.vertexShader='varying vec2 dfWorld;\n'+s.vertexShader.replace('#include <project_vertex>','dfWorld=(modelMatrix*vec4(transformed,1.)).xz;\n#include <project_vertex>');
  s.fragmentShader='varying vec2 dfWorld; uniform sampler2D coverMap,streetBase,crops,orthoMap; uniform float orthoReady,uWet,uSnow;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=dfWorld;
   vec2 offset=vec2(sin(p.y*.127)+cos(p.x*.311),sin(p.x*.293)+sin(p.y*.162))*.54;
   vec4 c=texture2D(coverMap,(p+offset+vec2(4070.,7500.))/vec2(11140.,12200.));
   vec3 grass1=texture2D(map,p/7.85).rgb;
   vec3 grass2=texture2D(map,vec2(p.x*.062+p.y*.032,p.x*.032-p.y*.062)).rgb;
   vec3 grassMix=mix(grass1,grass2,.24);
   vec3 green=grassMix*mix(vec3(.355,.56,.323),vec3(.795,1.02,.588),c.b);
   float wind=.95+.067*cos(p.x*.041+p.y*.0088)+.042*cos(p.y*.078+p.x*.0273);
   vec3 crop=texture2D(crops,vec2(p.x*.092+p.y*.006,p.y*.092-p.x*.006)).rgb*vec3(.73,.82,.605)*wind;
   vec3 soil=mix(green,vec3(.224,.178,.113)*(.64+grass1.g),c.a);
   vec3 stoneRaw=texture2D(streetBase,p/5.42).rgb;
   vec3 stone=stoneRaw*vec3(.68,.688,.683);
   vec3 baseCol=mix(mix(soil,crop,smoothstep(.225,.84,c.g)),stone,smoothstep(.29,.706,c.r));
   float fx=smoothstep(-1800.,-1680.,p.x)*(1.-smoothstep(5080.,5200.,p.x));
   float fz=smoothstep(-1200.,-1080.,p.y)*(1.-smoothstep(2880.,3000.,p.y));
   vec2 campDx=max(vec2(-361.-p.x,p.x-122.),vec2(0.));
   vec2 campDz=max(vec2(-388.-p.y,p.y-0.),vec2(0.));
   float campDist=length(vec2(max(campDx.x,campDx.y),max(campDz.x,campDz.y)));
   float orthoMask=fx*fz*smoothstep(0.,8.,campDist)*orthoReady;
   vec3 col=baseCol;
   if(orthoMask>.001){
    vec2 orthoUv=clamp(vec2((p.x+1800.)/7000.,(3000.-p.y)/4200.),vec2(.0005),vec2(.9995));
    vec3 ortho=texture2D(orthoMap,orthoUv).rgb;
    float veg=smoothstep(.008,.075,ortho.g-max(ortho.r,ortho.b)*.90);
    float grassGrain=clamp(dot(grassMix,vec3(.28,.60,.12))/.234,.72,1.30);
    float stoneGrain=clamp(dot(stoneRaw,vec3(.30,.59,.11))/.435,.76,1.24);
    float micro=mix(mix(1.,stoneGrain,.44),mix(1.,grassGrain,.56),veg);
    vec3 orthoDetail=ortho*micro*mix(1.,wind,veg*.55);
    col=mix(baseCol,orthoDetail,orthoMask*.88);
   }
   float patchN=clamp(grass2.g*1.75+stoneRaw.r*.55-.38,0.,1.);
   if(uWet>.001){
    col*=1.-uWet*(.11+.13*patchN);
   }
   if(uSnow>.001){
    float drift=smoothstep(.20,.80,patchN);
    vec3 frostCol=max(col*vec3(.96,1.,1.05),vec3(.76,.83,.91));
    col=mix(col,frostCol,uSnow*mix(.12,.38,drift));
   }
   diffuseColor.rgb*=col;
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   if(uWet>.001){
    float wetP=clamp(texture2D(streetBase,dfWorld/11.5).r*1.35-.25,0.,1.);
    roughnessFactor*=1.-uWet*(.34+.26*wetP);
   }
  `)
 }
}
export function drawLandscape(x,z,tile){
 plane(x,-.065,z,tile+.031,tile+.031,'#fff','groundMix',6.7)
}
