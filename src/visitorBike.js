// One instanced batch per commuter frame colour. A single vertex attribute
// describes stationary tubes, wheels, crank and pedals. The moving parts
// have the same physical origins as the rider's feet, not a time-based loop.
import {T,scene,chunkGroup,beam,quad,box,shade} from './gfx.js';
const TAU=Math.PI*2;
const tyre='#232728',rim='#b1b9b8',alloy='#818f92',ink='#232d32',wire='#39464a';
const crankY=.321,crankZ=.012,arm=.146,hub=.333,span=.544;
export function riderShoe(g,s,t){
 g.position.set(s*.134,crankY+.081+arm*s*Math.cos(t),crankZ+.073-arm*s*Math.sin(t));
 g.rotation.x=.063*s*Math.sin(t)
}
export function visitorFrame(style){
 const paint=['#208b90','#bf6837','#396b80'][style],band=shade(paint,.657);
 const pos=[],nor=[],col=[],part=[],ix=[];
 const make=(code,draw)=>{
  const chunk=chunkGroup(draw,false);
  for(const m of chunk.children){
   const g=m.geometry,k=pos.length/3;
   for(const v of g.attributes.position.array)pos.push(v);
   for(const v of g.attributes.normal.array)nor.push(v);
   for(const v of g.attributes.color.array)col.push(v);
   for(const v of g.index.array)ix.push(k+v);
   for(let i=0;i<g.attributes.position.count;i++)part.push(code);
   g.dispose()
  }
 };
 const rod=(A,B,r,c,n=6)=>beam(A,B,r,r,c,'solid',n);
 function line(points,r,c,n=6){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c,n)
 }
 function arc(x,y,z,r,section,colors,n=36,from=0,to=TAU){
  const pt=(a,b)=>[x+b[0],y+(r+b[1])*Math.cos(a),z+(r+b[1])*Math.sin(a)];
  for(let j=0;j<n;j++){
   const a=from+(to-from)*j/n,b=from+(to-from)*(j+1)/n;
   for(let k=1;k<section.length;k++){
    const e=section[k-1],f=section[k];
    quad([pt(a,e),pt(b,e),pt(b,f),pt(a,f)],colors[k-1])
   }
  }
 }
 for(const s of [-1,1])make(s,()=>{
  const z=s*span;
  arc(0,hub,z,.309,[[-.014,-.012],[-.021,.001],[-.017,.015],[-.008,.023],[.008,.023],[.017,.015],[.021,.001],[.014,-.012]],
   [tyre,'#373a38',tyre,'#1d2021',tyre,'#373a38',tyre]);
  arc(0,hub,z,.294,[[-.015,.006],[-.016,-.005],[0,-.013],[.016,-.005],[.015,.006]],
   [rim,alloy,alloy,rim]);
  for(let i=0;i<24;i++){
   const a=TAU*i/24,j=i%2?1:-1;
   rod([.023*j,hub+.019*Math.cos(a-.6*j),z+.019*Math.sin(a-.6*j)],
    [0,hub+.282*Math.cos(a),z+.282*Math.sin(a)],.00178,alloy,3)
  }
  for(const t of [-1,1])box(0,hub+.197*t,z+.103*t,.014,.025,.068,'#dfa14a');
  rod([-.059,hub,z],[.059,hub,z],.024,alloy,10);
  for(const t of [-1,1])rod([.024*t,hub,z],[.029*t,hub,z],.037,rim,10)
 });
 make(0,()=>{
  // Swept forks, rear stays, seat tube and step-through down tube.
  const seat=[0,.777,.154],bracket=[0,crankY,crankZ],top=[0,.762,-.414];
  for(const s of [-1,1]){
   const rear=[s*.047,hub,span];
   line([[s*.044,hub,-span],[s*.043,.467,-.499],[s*.021,.655,-.442],top],.015,paint);
   rod(rear,[s*.04,crankY,crankZ],.012,band);rod(rear,seat,.011,paint);
   rod([s*.042,hub,span],[s*.086,.732,.669],.0058,alloy);
   rod([s*.042,hub,span],[s*.086,.732,.389],.0058,alloy);
   rod([.046,crankY+s*.078,crankZ],[.046,hub+s*.041,span],.005,ink)
  }
  rod(bracket,seat,.024,paint,9);
  line([bracket,[0,.409,-.169],[0,.565,-.351],[0,.71,-.429]],.029,paint,9);
  if(style!==1)line([[0,.654,.112],[0,.67,-.185],top],.017,paint,8);
  rod([0,.646,-.447],[0,.892,-.389],.026,band,9);
  rod(seat,[0,.913,.188],.015,alloy,10);
  box(0,.918,.182,.206,.048,.186,'#342d29');
  box(0,.909,.071,.079,.039,.119,'#3c3531');
  // Slender stay-mounted guards, luggage rack and an open wire basket.
  for(const s of [-1,1]){
   const a=s>0?-.98:-1.048,b=s>0?1.447:1.282;
   arc(0,hub,s*span,.354,[[-.031,-.008],[-.025,.001],[.025,.001],[.031,-.008]],
    [band,paint,band],21,a,b)
  }
  for(const s of [-1,1])rod([s*.084,.735,.307],[s*.084,.735,.765],.007,alloy);
  for(let j=0;j<6;j++)rod([-.084,.735,.312+j*.09],[.084,.735,.312+j*.09],.005,alloy);
  box(0,.712,.758,.137,.058,.036,ink);box(0,.716,.779,.103,.038,.01,'#be3425');
  const corner=(s,k,u)=>[s*(.138+.034*u),.734+.214*u,-.674+k*(.108+.036*u)];
  for(const s of [-1,1]){
   rod([s*.041,hub,-span],corner(s,-1,0),.0041,alloy);
   rod([0,.818,-.401],corner(s,1,.468),.006,wire);
   for(let i=0;i<4;i++){
    const y=i/3,r=i===3?.0054:.0028;
    rod(corner(s,-1,y),corner(s,1,y),r,ink,4);
    rod(corner(-1,s,y),corner(1,s,y),r,ink,4)
   }
   for(let i=0;i<=8;i++){
    const q=i*.25-1;
    rod(corner(s,q,0),corner(s,q,1),.00238,wire,4);
    if(i>0&&i<8)rod(corner(q,s,0),corner(q,s,1),.00238,wire,4)
   }
  }
  box(0,.735,-.674,.282,.012,.22,ink);
  line([[0,.887,-.39],[0,1.03,-.402],[0,1.073,-.502]],.016,alloy,8);
  for(const s of [-1,1]){
   line([[0,1.073,-.502],[s*.131,1.08,-.504],[s*.164,1.091,-.49],[s*.29,1.091,-.49]],.012,rim,8);
   rod([s*.189,1.091,-.49],[s*.291,1.091,-.49],.017,ink,8);
   line([[s*.162,1.08,-.492],[s*.182,1.074,-.524],[s*.262,1.063,-.531]],.0046,alloy,5);
   line([[s*.16,1.071,-.488],[s*.144,1.018,-.542],[s*.081,.96,-.536],[s*.018,.837,-.43]],.0028,ink,4)
  }
  rod([-.073,crankY,crankZ],[.073,crankY,crankZ],.029,alloy,9);
  arc(.049,crankY,crankZ,.075,[[-.005,-.008],[-.005,.006],[.005,.006],[.005,-.008]],[alloy,rim,alloy],21)
 });
 make(2,()=>{
  for(const s of [-1,1]){
   rod([s*.071,crankY,crankZ],[s*.078,crankY+arm*s,crankZ],.012,rim);
   rod([s*.077,crankY+arm*s,crankZ],[s*.177,crankY+arm*s,crankZ],.008,alloy)
  }
 });
 for(const s of [-1,1])make(3*s,()=>{
  box(.134*s,crankY,crankZ,.109,.02,.086,ink);
  box(.134*s,crankY,crankZ+.045,.077,.01,.004,'#e9aa44')
 });
 const g=new T.BufferGeometry();
 for(const [k,v,n]of [['position',pos,3],['normal',nor,3],['color',col,3],['bikePart',part,1]])
  g.setAttribute(k,new T.Float32BufferAttribute(v,n));
 g.setIndex(ix);g.name='commuter · rim, basket, stays and pedals';
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.customProgramCacheKey=()=>'commuter-bicycle-1';
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float bikePart;\n'+s.vertexShader
   .replace('#include <color_vertex>','vColor=color;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    if(abs(bikePart)==3.) {
     transformed.yz+=sign(bikePart)*${arm}*vec2(cos(instanceColor.x),-sin(instanceColor.x));
    } else if(bikePart!=0.) {
     bool crank=bikePart==2.;
     vec2 pivot=crank?vec2(${crankY},${crankZ}):vec2(${hub},${span}*bikePart);
     float a=crank?-instanceColor.x:-instanceColor.y;
     transformed.yz=pivot+mat2(cos(a),sin(a),-sin(a),cos(a))*(position.yz-pivot);
    }`)
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    if(abs(bikePart)==1.||bikePart==2.){
     float a=bikePart==2.?-instanceColor.x:-instanceColor.y;
     objectNormal.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*objectNormal.yz;
    }`)
 };
 const mesh=new T.InstancedMesh(g,m,16);
 mesh.name='street bicycle · frame';mesh.frustumCulled=false;mesh.receiveShadow=true;
 mesh.visible=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.setColorAt(0,new T.Color(0,0,1));mesh.instanceColor.setUsage(T.DynamicDrawUsage);
 scene.add(mesh);return mesh
}
