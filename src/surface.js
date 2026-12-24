// World-space roughness/weathering pass. Three CC0 material scans are packed
// as one non-colour texture. Draws no extra geometry and needs no network.
import * as T from 'three';
import {sim} from './gfx.js';
import quartz from '../textures/quartz.jpg';
import aggregate from '../textures/aggregate.jpg';
import roadScars from '../textures/asphalt.jpg';
const timeOfDay={value:new T.Vector2()},lowCost={value:0},wetness={value:0},frost={value:0},sunLight={value:new T.Vector3(356,268,218).normalize()};
const skyColor={value:new T.Color()},sunStrength={value:1};
let relief,aggregateMap,tar;
const defaultBreath=()=>new Promise(r=>setTimeout(r,0));
export async function reliefInit(breath=defaultBreath){
 const yieldStep=typeof breath==='function'?breath:defaultBreath;
 const loader=new T.TextureLoader();
 const loaded=[];
 for(const url of [quartz,aggregate,roadScars]){
  await yieldStep();
  const tex=await loader.loadAsync(url);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.colorSpace=T.NoColorSpace;tex.needsUpdate=true;
  loaded.push(tex);
  await yieldStep();
 }
 [relief,aggregateMap,tar]=loaded;
}
export function surfacePhase(phase,quality){
 const s=sim.solar;
 timeOfDay.value.set(s.gold,s.night);
 sunLight.value.set(s.keyX,s.keyY,s.keyZ);
 skyColor.value.copy(sim.sky.material.uniforms.horizonTint.value);
 sunStrength.value=s.direct;
 lowCost.value=quality?0:1;
 wetness.value=sim.weather==='rain'?.93:sim.weather==='mist'?.14:0;
 frost.value=sim.weather==='snow'?1:0;
}
const util=`
 varying vec3 extPos;
 uniform sampler2D quartzTex,asphaltGrain,tarScan;
 uniform vec2 sunStage;
 uniform float quickPass,wetness,frost,sunStrength;
 uniform vec3 sunLight,skyColor;
`;
const basis=`
 vec3 WN=inverseTransformDirection(normal,viewMatrix);
 vec3 VEC=cameraPosition-extPos;
 float distEye=max(.001,length(VEC));
 vec3 V=VEC/distEye;
 float phaseNight=sunStage.y;
 float twilightGate=sunStage.x;
 float grazing=1.-abs(dot(WN,V));
 vec2 surfaceUV=abs(WN.y)>.67?extPos.xz:abs(WN.z)>.67?extPos.xy:extPos.zy;
 float visibility=1.-smoothstep(19.,80.,distEye);
 vec3 quartz0=texture2D(quartzTex,surfaceUV*.227).rgb-.5;
 vec3 quartz1=texture2D(quartzTex,surfaceUV*.053+vec2(.317,.137)).rgb-.5;
 vec3 lightTone=mix(vec3(1.,.937,.852),vec3(1.,.594,.316),twilightGate);
 float brightness=clamp(dot(outgoingLight,vec3(.25,.61,.14))*1.17,0.,1.);
`;
const effect={
 stone:`
  float patchy=.096*quartz1.r+.134*quartz1.g+.201*quartz0.r+.106*quartz0.g;
  float fleck=texture2D(quartzTex,surfaceUV*.741).g-.5;
  float relief=(quartz0.g+quartz0.r)*.38+fleck*.77;
  outgoingLight*=1.+patchy+.13*fleck*visibility;
  vec3 scuff=normalize(WN+vec3(relief*.078,0.,quartz0.g*.093));
  vec3 H=normalize(V+sunLight);
  float sparkle=pow(max(0.,dot(scuff,H)),63.)*(.15+.29*brightness);
  outgoingLight+=lightTone*sparkle*(.14+.27*visibility)*(1.-.79*phaseNight)*sunStrength;
  float rim=grazing*grazing*grazing*visibility;
  outgoingLight+=mix(vec3(.038,.053,.061),vec3(.092,.05,.025),twilightGate)*rim*(.17+.73*brightness)*(1.-.76*phaseNight);
 `,
 plaster:`
  float streaks=.139*quartz0.r+.097*quartz0.g+.09*quartz1.g;
  float drip=(texture2D(quartzTex,vec2(surfaceUV.x*.29+.11,surfaceUV.y*.062+.37)).r-.5)*.085;
  float toe=smoothstep(.02,.76,max(0.,extPos.y));
  outgoingLight*=vec3(1.+streaks+drip*(1.-.6*phaseNight))*mix(vec3(.78,.80,.83),vec3(1.),toe);
  float sunrim=pow(max(0.,dot(normalize(V+sunLight),WN)),32.);
  outgoingLight+=sunrim*lightTone*.019*(.1+.9*brightness);
 `,
 facade:`
  vec3 rainSample=texture2D(quartzTex,vec2(surfaceUV.x*.32+.19,surfaceUV.y*.056+.41)).rgb-.5;
  float wallMottle=.095*quartz0.r+.072*quartz0.g+.108*quartz1.g;
  float rainStreak=rainSample.r*.115+rainSample.g*.062;
  float stain=(wallMottle+rainStreak)*(1.-.65*phaseNight);
  float toeLow=smoothstep(.0,.54,max(0.,extPos.y));
  float toeMid=smoothstep(.06,1.75,max(0.,extPos.y));
  vec3 toeAO=mix(vec3(.62,.64,.67),vec3(1.),toeLow)*mix(vec3(.88,.89,.91),vec3(1.),toeMid);
  outgoingLight*=vec3(1.+stain)*toeAO;
  float sunrim=pow(max(0.,dot(normalize(V+sunLight),WN)),28.);
  outgoingLight+=sunrim*lightTone*.025*(.15+.85*brightness)*(1.-.78*phaseNight)*sunStrength;
 `,
 grass:`
  float cloudy=texture2D(quartzTex,surfaceUV*.029).g-.5;
  float lumin=dot(outgoingLight,vec3(.23,.652,.118));
  vec3 muted=mix(outgoingLight,vec3(lumin*.901,lumin,lumin*.883),.205);
  outgoingLight=muted*vec3(1.031,.821,.938)*(1.+quartz1.r*.49+cloudy*.39+quartz0.g*.265);
  outgoingLight+=max(0.,cloudy+.132)*vec3(.093,.064,.017)*(.025+1.3*lumin);
 `,
 asphalt:`
  // The two physical scans run at different scales. Use a rotated, warped
  // macro sample for occasional repaired seams, not a crack every 7.72m.
  vec2 st=extPos.xz; vec2 road=mat2(.885,.466,-.466,.885)*st;
  vec3 grain=texture2D(asphaltGrain,road*.437).rgb;
  vec3 longWear=texture2D(quartzTex,road*.0213+quartz1.gr*.056).rgb-.5;
  float crack=texture2D(tarScan,(st+quartz1.rg*.31)*.065).r;
  float seal=(1.-smoothstep(.132,.242,crack))*smoothstep(-.155,.19,longWear.g);
  float tarAge=longWear.r*.31+longWear.g*.242+quartz0.g*.17+quartz1.r*.184;
  outgoingLight*=1.+tarAge-.48*seal+.071*(grain.b-.5);
  vec3 microN=normalize(WN+vec3(grain.r-.5,0.,grain.g-.5)*.27*visibility);
  float shine=pow(max(.0,dot(microN,normalize(V+sunLight))),19.);
  float fade=1.-phaseNight*.884;
  outgoingLight+=fade*(.006+.016*(1.-grain.b))*shine*lightTone;
  outgoingLight+=vec3(.012,.016,.021)*pow(grazing,3.5)*fade*(.68+.44*longWear.g);
  outgoingLight*=1.-wetness*.21;
 `,
 markings:`
  float chip=texture2D(tarScan,extPos.xz*.444).r;
  float paintloss=smoothstep(.091,.30,chip+.21*quartz0.r+.09*quartz1.g);
  outgoingLight*=(.47+.46*paintloss)*(.87+.205*quartz1.r+.14*quartz0.g);
 `,
 pitch:`
  float soil=quartz1.g*.29+quartz0.r*.19+quartz0.g*.11;
  float fall=pow(max(.0,dot(WN,normalize(V+sunLight))),16.);
  outgoingLight*=1.+soil;
  outgoingLight+=lightTone*fall*(.021+quartz0.r*.012)*(1.-.82*phaseNight);
 `,
 enamel:`
  float ndh=max(0.,dot(WN,normalize(V+sunLight)));
  float wash=pow(max(.0,grazing),3.)*(1.-phaseNight*.64);
  outgoingLight=outgoingLight*(1.+quartz0.r*.1+quartz0.g*.078+quartz1.g*.09);
  outgoingLight+=lightTone*pow(ndh,46.)*.042*(1.-phaseNight*.72);
  outgoingLight+=wash*vec3(.021,.034,.044)*(.18+.82*brightness);
 `,
 granite:`
  float front=abs(WN.z);
  float clouds=quartz0.r*.294+quartz0.g*.181+quartz1.r*.284;
  outgoingLight*=vec3(1.+clouds)*vec3(.86,.886,.98);
  vec3 R=reflect(-V,WN);
  float reflection=smoothstep(-.23,.43,R.y+quartz0.g*.078);
  outgoingLight+=vec3(.042,.051,.071)*reflection*front*(.22+pow(grazing,2.)*.95)*(1.-phaseNight*.75);
  outgoingLight+=lightTone*pow(max(0.,dot(WN,normalize(V+sunLight))),31.)*.164*(1.-.87*phaseNight);
 `,
 leaves:`
  // Light catches the backs of leaves. Darker clumps stay cool; sunlit
  // edges transmit a limited amount of warm light instead of glowing neon.
  float hue=dot(outgoingLight,vec3(.278,.626,.096));
  vec3 greenEnough=mix(outgoingLight,vec3(hue),.12);
  outgoingLight=greenEnough*vec3(.92,.923,1.10);
  float backSun=pow(max(.0,dot(-V,sunLight)),3.15);
  float side=.21+.79*max(0.,dot(WN,sunLight));
  float transmission=(.062+.38*backSun)*side*(1.-.92*phaseNight);
  outgoingLight+=diffuseColor.rgb*vec3(1.18,1.03,.48)*transmission;
  outgoingLight+=vec3(.016,.026,.021)*max(0.,1.-hue*6.)*(1.-.86*phaseNight)*.36;
 `,
 roof:`
  float tone=quartz0.g*.158+quartz1.g*.238+quartz1.r*.19;
  outgoingLight*=vec3(.89,.849,.916)*(1.+tone);
  outgoingLight+=pow(max(0.,dot(WN,normalize(V+sunLight))),25.)*lightTone*(.009+.044*brightness);
 `
};
// Rain only catches exposed, upward-facing paving. The dark stone and
// bright grazing reflections share world coordinates, so no screen-space
// puddle can follow the player. Reuse the two existing quartz samples.
const sheen=`
 if(wetness>.001 && WN.y>.84){
  float wetMask=smoothstep(-.115,.139,quartz1.g*.80+quartz1.r*.39+quartz0.r*.25);
  float water=wetness*mix(.08,1.,wetMask);
  float rim=pow(clamp(grazing+.10*quartz0.g,0.,1.),3.);
  float sunCatch=pow(max(0.,dot(reflect(-V,WN),sunLight)),58.);
  vec3 hazy=skyColor*vec3(.89,.96,1.04);
  outgoingLight*=1.-wetness*(.085+.21*wetMask);
  outgoingLight=mix(outgoingLight,hazy,water*(.035+.33*rim)*(.48+.52*visibility));
  outgoingLight+=lightTone*water*sunCatch*sunStrength*.54;
 }
`;
const snowDust=`
 if(frost>.001 && WN.y>.78){
  float driftMask=smoothstep(-.18,.28,quartz1.r*.65+quartz1.g*.45+quartz0.g*.35);
  float dusting=frost*smoothstep(.78,.95,WN.y)*mix(.16,.58,driftMask);
  vec3 crispSnow=mix(vec3(.80,.87,.95),skyColor*vec3(1.02,1.05,1.10),.45)*(1.-.62*phaseNight);
  float glint=pow(max(0.,dot(normalize(WN+vec3(quartz0.r,0.,quartz0.g)*.18),normalize(V+sunLight))),42.)*sunStrength*(1.-.85*phaseNight);
  outgoingLight=mix(outgoingLight,max(outgoingLight*vec3(.96,1.0,1.06),crispSnow),dusting*.36);
  outgoingLight+=vec3(.88,.94,1.)*glint*dusting*.09*visibility;
 }
`;
export function surfaceMaterials(mats){
 const cats={
  stone:['setback','edgeStone','plaza','walk','slate','pinkPave','brick','foyerFloor','promenade','coping','plinthStone','terrazzo'],
  plaster:['wall','roomWall','foyerPost','solid','aisle'],
  facade:['tenement0','tenement1','tenement2','tenement3','tenement4','tenement5','shoprow'],
  grass:['grass'],pitch:['track','court'],asphalt:['street'],markings:['stripes','laneDash','arrowRoad','linePaint'],
  enamel:['fine','bark','two','gallerySteel','inside','wood','maple','arena','ac'],granite:['granite'],
  leaves:['leaf','leaf2','cedar','plum','willow','hedge'],roof:['tile']
 };
 for(let [kind,keys] of Object.entries(cats))for(let key of keys){
  const m=mats[key];if(!m||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial))continue;
  const prior=m.onBeforeCompile,oldKey=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>oldKey+'|scan-'+kind;
  m.onBeforeCompile=(s,r)=>{
   prior.call(m,s,r);
   Object.assign(s.uniforms,{quartzTex:{value:relief},asphaltGrain:{value:aggregateMap},tarScan:{value:tar},sunStage:timeOfDay,quickPass:lowCost,wetness,frost,sunLight,skyColor,sunStrength});
   s.vertexShader='varying vec3 extPos;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n extPos=(modelMatrix*vec4(transformed,1.)).xyz;');
   if(key==='plaza'||key==='street'||key==='setback'){
    const freq=key==='plaza'?'.265':key==='setback'?'.234':'.283';
    s.vertexShader=s.vertexShader.replace('extPos=(modelMatrix*vec4(transformed,1.)).xyz;', 'extPos=(modelMatrix*vec4(transformed,1.)).xyz; vMapUv=extPos.xz*'+freq+';');
   }
   const wet=kind==='asphalt'||kind==='markings'||(kind==='stone'&&key!=='foyerFloor'&&key!=='terrazzo');
   const frosted=wet||kind==='roof'||kind==='grass'||kind==='pitch';
   s.fragmentShader=util+s.fragmentShader.replace('#include <opaque_fragment>','if(quickPass<.5){\n'+basis+effect[kind]+(wet?sheen:'')+(frosted?snowDust:'')+'\n}\n#include <opaque_fragment>')
  };
  m.needsUpdate=true
 }
}
