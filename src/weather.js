// Desktop atmosphere layer. Weather is deliberately a presentation system:
// it never moves authored roads, buildings, collisions or saved positions.
import {T,scene,cam,sim,setWeatherLook} from './gfx.js';
import {setSoundWeather} from './audio.js';

export const weatherNames={clear:'晴',overcast:'阴',rain:'小雨',mist:'薄雾'};
const choices=['clear','overcast','rain','mist'];
let current='clear',reduced=false,toast=()=>{},dirty=()=>{},rain,mist,seed=92741,lastKey='';
const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};

function makeRain(){
 const count=1100,geo=new T.BufferGeometry(),pos=new Float32Array(count*3),meta=new Float32Array(count*3);
 for(let i=0;i<count;i++){meta[i*3]=rand()*42-21;meta[i*3+1]=rand()*18;meta[i*3+2]=rand()*42-21;meta[i*3+2] += 0}
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 const mat=new T.PointsMaterial({color:0xc9e8f5,size:.035,transparent:true,opacity:.52,depthWrite:false});
 const o=new T.Points(geo,mat);o.frustumCulled=false;o.visible=false;o.name='desktop rain';o.userData.meta=meta;scene.add(o);return o
}
function makeMist(){
 const count=46,geo=new T.BufferGeometry(),pos=new Float32Array(count*3),meta=new Float32Array(count*4);
 for(let i=0;i<count;i++){meta[i*4]=rand()*70-35;meta[i*4+1]=rand()*5+.8;meta[i*4+2]=rand()*70-35;meta[i*4+3]=.5+rand()*1.4}
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 const mat=new T.PointsMaterial({color:0xd8e8eb,size:1.7,transparent:true,opacity:.065,depthWrite:false});
 const o=new T.Points(geo,mat);o.frustumCulled=false;o.visible=false;o.name='desktop mist';o.userData.meta=meta;scene.add(o);return o
}
export function initWeather(opts={}){
 reduced=!!opts.reduced;toast=opts.toast||(()=>{});dirty=opts.dirty||(()=>{});
 if(!reduced){rain??=makeRain();mist??=makeMist()}
 selectWeather('clear',true)
}
export function selectWeather(value,quiet=false){
 const next=choices.includes(value)?value:'clear';
 if(next===current&&!quiet)return;
 current=next;sim.weather=current;setWeatherLook(current);setSoundWeather(current);
 if(rain)rain.visible=current==='rain';if(mist)mist.visible=current==='mist';
 for(const id of ['weatherClear','weatherOvercast','weatherRain','weatherMist'])document.getElementById(id)?.setAttribute('aria-pressed',String(document.getElementById(id)?.dataset.weather===current));
 if(!quiet){toast(`天气 · ${weatherNames[current]}`,1300);dirty()}
}
export function cycleWeather(delta=1){
 const i=choices.indexOf(current);selectWeather(choices[(i+delta+choices.length)%choices.length])
}
export function weatherState(){return {id:current,name:weatherNames[current],desktop:!reduced}}
export function weatherFrame(t){
 if(reduced||!cam)return;
 const x=cam.position.x,y=cam.position.y,z=cam.position.z;
 if(rain&&current==='rain'){
  const a=rain.geometry.attributes.position,m=rain.userData.meta;
  for(let i=0;i<m.length/3;i++){
   const k=i*3,phase=m[k+2]*.19+m[k]*.07;
   const fall=(t*(8.8+((i*17)%13)) + phase*7)%19;
   a.setXYZ(i,x+m[k]+Math.sin(t*1.7+phase)*.35,y+m[k+1]+9.5-fall,z+m[k+2]+Math.cos(t*1.1+phase)*.28)
  }
  a.needsUpdate=true;rain.material.opacity=sim.night?.36:.52
 }
 if(mist&&current==='mist'){
  const a=mist.geometry.attributes.position,m=mist.userData.meta;
  for(let i=0;i<m.length/4;i++){
   const k=i*4,phase=m[k+3],ang=t*.018+phase;
   a.setXYZ(i,x+m[k]+Math.sin(ang+phase)*3,y+m[k+1]+Math.sin(t*.17+phase)*.25,z+m[k+2]+Math.cos(ang+phase)*3)
  }
  a.needsUpdate=true;mist.material.opacity=sim.night?.045:.065
 }
 const key=`${current}/${sim.season}/${sim.phase}`;
 if(key!==lastKey){lastKey=key;dirty()}
}
