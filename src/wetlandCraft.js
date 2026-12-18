// Weathering of existing park stone, timber and plant beds. No changes
// to paths, shoreline coordinates, public crossings or registered solids.
import {T,material,mats,canvas,grain,seeded,box,nightPaint,PI,TAU} from './siteKit.js';
import {sedge} from './blueHours.js';
export function weatheredStone(){
 if(mats.strata)return;
 const r=seeded(58214);
 const m=material('strata',canvas(768,768,(g,w,h)=>{
  g.fillStyle='#a1a199';g.fillRect(0,0,w,h);
  // Fragmented mineral washes, inclusions and rubbed ridges, not a
  // repeated stack of perfectly horizontal stripes on every boulder.
  for(let i=0;i<1600;i++){
   const x=w*r(),y=h*r(),R=5+r()*46;
   g.fillStyle=['#f1e4cb1a','#454c3e13','#816b5717','#39332d1a','#f7f1e332'][i%5];
   g.beginPath();
   for(let j=0;j<9;j++){
    const a=TAU*j/9,L=R*(.53+r()*.46),dx=Math.cos(a)*L,dz=Math.sin(a)*L;
    g.lineTo(x+dx,y+dz*.73+dx*.278)
   }g.fill()
  }
  for(let i=0;i<77;i++){
   let x=w*r(),y=r()*h;
   g.lineWidth=.63+r()*1.68;g.strokeStyle=i%2?'#4640304a':'#eee4c96c';g.beginPath();g.moveTo(x,y);
   for(let j=0;j<5+r()*11;j++){x+=6+r()*13;y+=(r()-.396)*22;g.lineTo(x,y)}g.stroke()
  }
  for(let i=0;i<27709;i++){
   g.fillStyle=i%2?'#2e2b236b':'#f9ebe55d';g.fillRect(w*r(),h*r(),.1+1.66*r(),.51+1.64*r())
  }
  grain(g,w,h,35,r)
 },true),{side:T.DoubleSide});nightPaint(m,.066);
 const before=m.onBeforeCompile;
 m.customProgramCacheKey=()=> 'wet-stone-oxidation-1';
 m.onBeforeCompile=(s,gl)=>{
  before.call(m,s,gl);
  s.vertexShader='varying vec3 stoneP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n stoneP=position;');
  s.fragmentShader='varying vec3 stoneP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float mottled=sin(stoneP.x*2.72+stoneP.z*3.146)+sin(stoneP.y*6.06+stoneP.x*7.179)*.48;
   float moss=1.-smoothstep(.04,.795,stoneP.y-.19*mottled);
   vec2 p=stoneP.xz*.343+vec2(stoneP.y*.107,-stoneP.y*.134);
   vec3 v=texture2D(map,p).rgb;
   float ridge=smoothstep(.21,.48,v.r);
   outgoingLight*=vec3(.857,.88,.9)+v*.47;
   outgoingLight*=mix(vec3(1.),vec3(.48,.689,.35)+.17*ridge,moss);
   #include <opaque_fragment>`)
 }
}
export function pondEdge(x,z,w,d){
 const r=seeded(x*57.13+z*32.3);
 for(let s of [-1,1]){
  for(let side of [0,1]){
   const n=side?Math.ceil(w/.876):Math.ceil(d/.876);
   for(let i=0;i<n;i++){
    const t=(i+.5)/n-.5;
    const X=x+(side?t*w:s*w*.5),Z=z+(side?s*d*.5:t*d);
    const c=['#b0a692','#cac2b4','#dad3c4','#c9baab'][~~(r()*4)];
    box(X,.257,Z,side?w/n-.015:.422,.084,side?.405:d/n-.015,c,'solid');
    if(i%9<4){
     const u=X-(side?0:1)*s*(.62+r()*.336),v=Z-(side?1:0)*s*(.62+r()*.336);
     sedge(u,v,.46+r()*.691,i%3?0:2,.031,r()*PI,i%7?'#d9e4bc':'#ceca9c')
    }
    if(i%4!==1){
     const u=X+(side?0:1)*s*(.681+r()*.387),v=Z+(side?1:0)*s*(.646+r()*.397);
     sedge(u,v,.293+r()*.334,i%11?0:1,-.042,r()*PI,'#aec898')
    }
   }
  }
 }
}
export function boardTrim(x,z,dx,dz,n,h,H){
 for(let i=0;i<n;i++){
  const u=x+i*dx,v=z+i*dz;
  box(u,h+H*.5,v,.11,H,.116,'#654936','deckTimber',1.6);
  box(u,h+.055,v,.188,.118,.189,'#444542','solid');
  box(u,h+H-.105,v,.139,.045,.14,'#c29e74','fine');
  box(u,h+H+.009,v,.167,.069,.171,'#977554','solid');
  if(i+1<n){
   const U=u+dx*.5,V=v+dz*.5;
   box(U,h+H+.013,V,dx||.143,.081,dz||.144,'#b78655','deckTimber',1.816);
   box(U,h+.091,V,dx||.084,.139,dz||.084,'#624d3b','deckTimber',1.917)
  }
 }
}
export function orchardFloor(x,z,a){
 const r=seeded(x*147+z*98);
 for(let i=0;i<5;i++){
  const t=a+i*2.399,d=.282+r()*.891;
  sedge(x+Math.sin(t)*d,z+Math.cos(t)*d,.378+r()*.24,0,-.031,a,'#b6d39a')
 }
}

