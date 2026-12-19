import {T,renderer,cam,sim,allowExteriorUploads,exteriorMaps,exteriorUploads} from './gfx.js';
import {places,sites,dist} from './town.js';
import {buildSite,frameSites,siteRadius,siteBuffer,edgeDistance} from './siteKit.js';
import {buildSchool} from './neighbourSchools.js';
export {siteBlocked,zoneName,platforms,namedRooms,siteJumps} from './siteKit.js';
import {buildWuyue} from './wuyue.js';
import {buildMeilu} from './meilu.js';
import {buildMarket} from './market.js';
import {buildLake} from './lakeside.js';
import {buildTulips} from './tulips.js';
import {buildHengda} from './hengda.js';
import {buildQuarter} from './quarters.js';
import {buildXueyuan} from './xueyuan.js';
import {buildNaian} from './naian.js';
import {buildWetland} from './wetland.js';
import {buildLibrary,buildJinyu} from './eastPlaces.js';
import {compoundFronts} from './civicPlaces.js';
import {roadPalettes} from './roadWarmup.js';
import {buildRemote} from './remoteScenes.js';
const makers={lib:buildLibrary,jy:(k,g)=>{buildJinyu(k,g);compoundFronts(k)},sd:buildWetland,sa:buildNaian,xy:buildXueyuan,xq:buildQuarter,hs:buildQuarter,hh:buildTulips,yx:buildLake,rt:buildMarket,ml:buildMeilu,wy:buildWuyue,xf:buildSchool,jf:buildSchool,hd:buildHengda,port:buildRemote,'port-zoo':buildRemote,'port-ocean':buildRemote,zhiqing:buildRemote,milu:buildRemote,hope:buildRemote,wild:buildRemote,dream:buildRemote,'water-margin':buildRemote,daymoon:buildRemote,hengbei:buildRemote,'milu-town':buildRemote};
const stats={built:0,latest:[],startup:0,gpu:exteriorUploads},approached=new WeakSet();
function create(s,x,z){
 const start=performance.now(),gap=edgeDistance(s,x,z);
 buildSite(s,makers[s.id]);renderer.shadowMap.needsUpdate=true;
 stats.built++;stats.latest.push([s.id,Math.round(gap),Math.round(performance.now()-start)])
}
// On desktop pay the one-time cost of each landmark before releasing the
// controls, while the GPU is compiling shaders. Upload exterior textures in
// the approach ring, never submit hidden interiors for a render pass.
export async function prepareCity(stage){
 const {x,z}=cam.position;
 const queued=places.filter(s=>makers[s.id]&&!s.root)
  .sort((a,b)=>edgeDistance(a,x,z)-edgeDistance(b,x,z));
 // A touch screen is not a memory budget. A laptop in tablet mode and a
 // desktop with a touch monitor must not rebuild whole malls on the road.
 // Retain lazy construction on small devices, also where RAM is unreported.
 const memory=navigator.deviceMemory;
 const phone=navigator.userAgentData?.mobile??/Android|iPhone|iPad|iPod/.test(navigator.userAgent);
 const lowMemory=memory?memory<4||phone&&memory<=4:phone||matchMedia('(pointer:coarse)').matches;
 stats.lowMemory=lowMemory;
 allowExteriorUploads(!lowMemory&&(memory||8)>4);
 if(!lowMemory){
  const palettes=roadPalettes(),total=queued.length+palettes.length;
  let progress=0;
  for(const s of queued){
   await stage(s.name,progress++/total);
   if(!s.root)create(s,x,z)
  }
  const start=performance.now();
  for(const [place,...paint] of palettes){
   await stage(place,progress++/total);
   for(const fn of paint)fn()
  }
  stats.paletteMs=Math.round(performance.now()-start)
  // A bookmark may start just metres short of the visibility threshold.
  // In that case prime the imminent exterior under the loading curtain.
  // Include the near neighbours already built by snap(), not just queued.
  for(const s of places)if(s.root&&edgeDistance(s,x,z)<siteRadius+45&&exteriorMaps(s.root,true))approached.add(s.root)
 }
 stats.startup=stats.built
}
export function ensureSites(x,z,far=siteRadius+siteBuffer){
 for(let s of places){
  const make=makers[s.id];
  if(!make||s.root)continue;
  const gap=edgeDistance(s,x,z);
  if(gap>far)continue;
  create(s,x,z)
 }
}
export function siteStats(){
 const {x,z}=cam.position;
 const all=places.filter(s=>makers[s.id]).map(s=>{
  const distance=edgeDistance(s,x,z);
  return {id:s.id,distance:Math.round(distance),ready:!!s.root,visible:!!s.root?.visible,
   shown:!!s.root?.visible&&s.root.children.some(m=>m.name.endsWith(':interior')&&m.visible)}
 });
 return {...stats,radius:siteRadius,buffer:siteBuffer,all,missing:all.filter(s=>s.distance<siteRadius-1&&!s.visible).map(s=>s.id)}
}
export function sitesFrame(t){
 ensureSites(cam.position.x,cam.position.z);
 frameSites(cam.position,t);
 if(!exteriorUploads.enabled||!sim.quality)return;
 for(const s of places){
  const root=s.root;if(!root||root.visible)continue;
  const d=root.userData.distance;
  if(d>siteRadius+285){approached.delete(root);continue}
  if(d<siteRadius+siteBuffer+82&&!approached.has(root)&&exteriorMaps(root))approached.add(root)
 }
}
