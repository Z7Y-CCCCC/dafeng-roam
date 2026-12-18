// Original, world-locked material. The mix channels contain only the eight
// public WorldCover / CBRA classes; no aerial photo, address or building use.
// Hints of water become bank vegetation, never a second collision layer.
import mask from './cover10.json';
import {T,mats,material,plane} from './gfx.js';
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
 const m=material('groundMix',mats.grass.map,{shadow:false});
 m.customProgramCacheKey=()=>'district-ground-10m-2';
 m.onBeforeCompile=s=>{
  s.uniforms.coverMap={value:tex};s.uniforms.streetBase={value:mats.setback.map};s.uniforms.crops={value:mats.grainRows.map};
  s.vertexShader='varying vec2 dfWorld;\n'+s.vertexShader.replace('#include <project_vertex>','dfWorld=position.xz;\n#include <project_vertex>');
  s.fragmentShader='varying vec2 dfWorld; uniform sampler2D coverMap,streetBase,crops;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=dfWorld;
   vec2 offset=vec2(sin(p.y*.127)+cos(p.x*.311),sin(p.x*.293)+sin(p.y*.162))*.54;
   vec4 c=texture2D(coverMap,(p+offset+vec2(4070.,7500.))/vec2(11140.,12200.));
   vec3 grass1=texture2D(map,p/7.85).rgb;
   vec3 grass2=texture2D(map,vec2(p.x*.062+p.y*.032,p.x*.032-p.y*.062)).rgb;
   vec3 green=mix(grass1,grass2,.24)*mix(vec3(.355,.56,.323),vec3(.795,1.02,.588),c.b);
   float wind=.95+.067*cos(p.x*.041+p.y*.0088)+.042*cos(p.y*.078+p.x*.0273);
   vec3 crop=texture2D(crops,vec2(p.x*.092+p.y*.006,p.y*.092-p.x*.006)).rgb*vec3(.73,.82,.605)*wind;
   vec3 soil=mix(green,vec3(.224,.178,.113)*(.64+grass1.g),c.a);
   vec3 stone=texture2D(streetBase,p/5.42).rgb*vec3(.68,.688,.683);
   diffuseColor.rgb*=mix(mix(soil,crop,smoothstep(.225,.84,c.g)),stone,smoothstep(.29,.706,c.r));
  `)
 }
}
export function drawLandscape(x,z,tile){
 plane(x,-.065,z,tile+.031,tile+.031,'#fff','groundMix',6.7)
}
