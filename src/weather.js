// Weather is local to the player. The atmospheric light and surface colors
// still work on reduced-motion settings, where falling particles are off.
import {T,scene,cam,sim,setWeatherLook,canvas,texture} from './gfx.js';
import {setSoundWeather} from './audio.js';
export const weatherNames={clear:'晴',overcast:'阴',rain:'小雨',mist:'薄雾',snow:'小雪'};
const choices=Object.keys(weatherNames);
let current='clear',reduced=false,toast=()=>{},dirty=()=>{},rain,mist,seed=92741,pinned=false;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};

// Instanced tapered streaks, not square points glued to the eye. Each cell
// wraps in world space; turning in place never teleports a drop. The GPU
// evaluates motion without streaming a new particle buffer every frame.
function makeRain(){
 const count=3850,geo=new T.InstancedBufferGeometry();
 const data=new Float32Array(count*4);
 for(let i=0;i<count;i++){
  data[i*4]=rand()*28;data[i*4+1]=rand()*13;
  data[i*4+2]=rand()*28;data[i*4+3]=rand()
 }
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));
 geo.setAttribute('drop',new T.InstancedBufferAttribute(data,4));geo.setIndex([0,1,2,2,1,3]);geo.instanceCount=count;
 const mat=new T.ShaderMaterial({
  uniforms:{tick:{value:0},fade:{value:1},cabin:{value:new T.Vector3()}},
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   #include <common>
   #include <logdepthbuf_pars_vertex>
   uniform float tick,fade;
   uniform vec3 cabin;
   attribute vec4 drop;
   varying vec2 along;
   varying float strength;
   void main(){
    vec3 wind=vec3(1.25+.18*sin(tick*.94),-8.5-4.*drop.w,.42);
    vec3 width=vec3(28.,13.,28.);
    vec3 rel=mod(drop.xyz+wind*tick-cameraPosition+width*.5,width)-width*.5;
    vec3 world=cameraPosition+rel;
    vec3 coord=(viewMatrix*vec4(world,1.)).xyz;
    vec3 velocity=mat3(viewMatrix)*wind;
    vec2 side=normalize(vec2(-velocity.y,velocity.x)+vec2(.0001));
    coord+=velocity*.018*(.5-position.y);
    coord.xy+=side*position.x*(.004+.00108*abs(coord.z));
    along=position.xy;
    float range=length(rel),room=length(world.xz-cabin.xy);
    float field=smoothstep(.57,2.4,range)*(1.-smoothstep(8.,14.,range));
    strength=fade*(.19+.26*drop.w)*field*smoothstep(cabin.z-.12,cabin.z+.45,room);
    gl_Position=projectionMatrix*vec4(coord,1.);
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:`
   #include <logdepthbuf_pars_fragment>
   varying vec2 along;
   varying float strength;
   void main(){
    #include <logdepthbuf_fragment>
    float a=strength*(1.-abs(along.x))*(1.-along.y)*smoothstep(0.,.12,along.y);
    gl_FragColor=vec4(.65,.78,.93,a);
    #include <colorspace_fragment>
   }`
 });
 const o=new T.Mesh(geo,mat);o.frustumCulled=false;o.visible=false;o.name='desktop rain';scene.add(o);return o
}
function makeMist(){
 const count=32,geo=new T.BufferGeometry(),pos=new Float32Array(count*3),meta=new Float32Array(count*4);
 for(let i=0;i<count;i++){meta[i*4]=rand()*76;meta[i*4+1]=rand()*4;meta[i*4+2]=rand()*76;meta[i*4+3]=rand()*6.28}
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 const map=texture(canvas(64,64,g=>{
  const grad=g.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'#fff');grad.addColorStop(.48,'#ffffff76');grad.addColorStop(1,'#ffffff00');
  g.fillStyle=grad;g.fillRect(0,0,64,64)
 }),false);
 const mat=new T.PointsMaterial({color:0xd8e8eb,map,size:17,transparent:true,opacity:.081,depthWrite:false});
 const o=new T.Points(geo,mat);o.frustumCulled=false;o.visible=false;o.name='desktop mist';o.userData.meta=meta;scene.add(o);return o
}
export function initWeather(opts={}){
 reduced=!!opts.reduced;toast=opts.toast||(()=>{});dirty=opts.dirty||(()=>{});
 pinned=false;seasonWeather(sim.season)
}
// Follow the season until the user explicitly chooses a forecast. Selecting
// clear in winter must actually stop the snow. A season never resets time.
export function seasonWeather(season){
 if(!pinned)selectWeather(season===3?'snow':'clear',true,true)
}
export function selectWeather(value,quiet=false,automatic=false){
 const isAuto=value==='auto';
 const wasPinned=pinned;
 if(isAuto){
  pinned=false;
  const next=sim.season===3?'snow':'clear';
  if(next===current&&!wasPinned&&!quiet)return;
  current=next;sim.weather=current;setWeatherLook(current);setSoundWeather(current);
  if(!reduced&&current==='rain')rain??=makeRain();
  if(!reduced&&current==='mist')mist??=makeMist();
  if(rain)rain.visible=false;if(mist)mist.visible=false;
  for(const b of document.querySelectorAll('#weatherChoices [data-weather]'))b.setAttribute('aria-pressed',String(b.dataset.weather==='auto'||b.dataset.weather===current));
  if(!quiet){toast('天气 · 自动跟随季节',1300);dirty()}
  return
 }
 const next=choices.includes(value)?value:'clear';
 if(!automatic)pinned=true;
 if(next===current&&pinned===wasPinned&&!quiet)return;
 current=next;sim.weather=current;setWeatherLook(current);setSoundWeather(current);
 if(!reduced&&current==='rain')rain??=makeRain();
 if(!reduced&&current==='mist')mist??=makeMist();
 if(rain)rain.visible=false;if(mist)mist.visible=false;
 for(const b of document.querySelectorAll('#weatherChoices [data-weather]'))b.setAttribute('aria-pressed',String(b.dataset.weather==='auto'?!pinned:b.dataset.weather===current));
 if(!quiet){toast(`天气 · ${weatherNames[current]}`,1300);dirty()}
}
export function cycleWeather(delta=1){
 const n=choices.length;selectWeather(choices[((choices.indexOf(current)+delta)%n+n)%n])
}
export function weatherState(){
 return {id:current,name:weatherNames[current],pinned,desktop:!reduced,
  particles:!reduced&&!sim.sheltered&&['rain','mist','snow'].includes(current)}
}
const wrap=(t,b)=>t-b*Math.floor(t/b);
export function weatherFrame(t){
 if(reduced||!cam)return;
 const outdoor=!sim.sheltered;
 if(rain)rain.visible=outdoor&&current==='rain';
 if(mist)mist.visible=outdoor&&current==='mist';
 if(!outdoor)return;
 if(rain?.visible){
  const u=rain.material.uniforms;
  u.tick.value=t;u.fade.value=1-.46*sim.solar.night;
  u.cabin.value.set(sim.coverX,sim.coverZ,sim.coverRadius)
 }
 if(mist?.visible){
  const {x,y,z}=cam.position,a=mist.geometry.attributes.position,m=mist.userData.meta;
  for(let i=0;i<m.length/4;i++){
   const k=i*4,phase=m[k+3];
   const X=wrap(m[k]+t*.44+.3*Math.sin(t*.43+phase)-x,76)-38;
   const Z=wrap(m[k+2]+t*.14-z,76)-38;
   a.setXYZ(i,x+X,y+m[k+1]-1.7+Math.sin(t*.19+phase)*.29,z+Z)
  }
  a.needsUpdate=true;mist.material.color.copy(scene.fog.color);
  mist.material.opacity=.093-.018*sim.solar.night
 }
}

