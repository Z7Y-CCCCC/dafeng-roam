// The campus photos show formal clipped blocks with a living, irregular skin.
// Keep the plan and path widths, but give the plants rounded shoulders, a dark
// soil line and differently coloured patches rather than a row of flat dots.
import {T,sim,material,quad,shade,plane,ao,box,canvas,grain} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
import leafSprays from '../textures/foliage-garden.webp';
const leafTexture=new T.TextureLoader().load(leafSprays);
leafTexture.colorSpace=T.SRGBColorSpace;leafTexture.anisotropy=3;
const weather={get value(){return sim.season}};
const daylight={get value(){return sim.night?.08:sim.sunset?.66:1}};
export function gardenPaint(wind){
 const leaf=material('gardenSprays',leafTexture,{side:T.DoubleSide,alphaTest:.391,shadow:true,wrap:false});
 leaf.customProgramCacheKey=()=> 'school-sprays-v1';
 leaf.onBeforeCompile=s=>{
  s.uniforms.gardenWind=wind;s.uniforms.gardenSeason=weather;s.uniforms.gardenDay=daylight;
  s.vertexShader='uniform float gardenWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float lift=smoothstep(.04,.98,fract(uv.y*2.));
    float vibe=position.x*1.22+position.z*.84;
    transformed.x+=lift*.011*(sin(vibe+gardenWind*1.66)+.27*sin(vibe*3.6+gardenWind*3.71));
    transformed.z+=lift*.0074*cos(vibe*.85+gardenWind*1.73);
  `);
  s.fragmentShader='uniform float gardenSeason,gardenDay;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    normal=normalize(normal*faceDirection);
  `).replace('#include <opaque_fragment>',`
    // A little transmitted daylight on the edges of the waxy leaves.
    // Very thin edge-on fragments disappear into the underlying canopy.
    float lit=dot(outgoingLight,vec3(.23,.66,.11));
    outgoingLight+=gardenDay*(diffuseColor.rgb*vec3(.199,.221,.144)+vec3(.003,.008,.005))*(1.-smoothstep(.027,.244,lit)*.814);
    #include <opaque_fragment>
  `).replace('#include <color_fragment>',`#include <color_fragment>
    float L=dot(diffuseColor.rgb,vec3(.23,.64,.13));
    if(gardenSeason<.5){
     diffuseColor.rgb*=vec3(1.12,1.23,1.05);
    }else if(gardenSeason>2.5){
     if(vMapUv.y<.5 && vMapUv.x>.5 && diffuseColor.r>diffuseColor.g*1.38)discard;
     diffuseColor.rgb=mix(diffuseColor.rgb,L*vec3(1.31,1.31,1.13)+vec3(.009,.014,.018),.69);
    }else if(gardenSeason>1.5){
     diffuseColor.rgb=mix(diffuseColor.rgb,L*vec3(1.94,1.02,.48),.24);
    }
  `)
 };
 // Light warm, sawn stone with individual kerb joints and a worn top edge.
 const r=seeded(313535);
 material('gardenRim',canvas(768,192,(g,w,h)=>{
  g.fillStyle='#c5b9a6';g.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){
   const x=i*256;
   g.fillStyle=['#c4b8a6','#c1b7a8','#c9bdac'][i];g.fillRect(x,0,256,h);
   g.fillStyle='#635e55';g.fillRect(x,0,2.4,h);
   g.fillStyle='#e9ddc8';g.fillRect(x+2.4,0,1.55,h)
  }
  for(let i=0;i<5700;i++){
   g.fillStyle=r()<.46?'#61534431':'#fffdee4a';
   g.fillRect(r()*w,r()*h,.7+r()*1.86,1.36+r()*.89)
  }
  grain(g,w,h,23,r)
 }),{shadow:false});
}
function seedAt(x,z){
 return seeded(Math.imul(Math.round(x*93),1373737)^Math.imul(Math.round(z*137),4472)^653224)
}
// Local upright sprays tip away from their parent plant. The atlas is padded
// and inset independently for all four materials so distant mips cannot wrap
// red leaves into the edge of an otherwise green hedge.
function spray(x,y,z,w,h,angle,tilt,tint,pattern,lean=0){
 const ca=Math.cos(angle),sa=Math.sin(angle),u=w*.5*ca,v=-w*.5*sa;
 const c=Math.sin(tilt)*h*.5,a=c*sa,b=c*ca,Y=Math.cos(tilt)*h*.5;
 const U=pattern%2*.5+.0065,V=pattern<2?.5065:.0065;
 const N=s=>[sa*.55+s*ca*.36,.725,ca*.55-s*sa*.36];
 const l=shade(tint,.734),r=shade(tint,.893),t=shade(tint,1.236);
 quad([[x-u-a,y-Y-lean,z-v-b],[x+u-a,y-Y+lean,z+v-b],[x+u+a,y+Y+lean,z+v+b],[x-u+a,y+Y-lean,z-v+b]],
  [l,r,t,shade(tint,1.331)],'gardenSprays',
  [U,V,U+.487,V,U+.487,V+.487,U,V+.487],[N(-1),N(1),N(1),N(-1)])
}
function patchTone(c,k){
 const s=shade(c,k);
 return [s[0]*1.14+.23*k,s[1]*.889+.156*k,s[2]*1.34+.345*k]
}
// Ellipsoidal, trimmed topiary under an irregular shell of thin live shoots.
// Keep small garden bushes light enough to stream alongside the whole school.
export function topiary(x,z,r,h,c,a){
 const rnd=seedAt(x,z),n=r>1.04?9:7;
 const plate=patchTone(c,1.093),X=.98+rnd()*.073,Z=.88+rnd()*.166;
 const rows=[[.058,.417,.42],[.342,.861,.88],[.66,.783,1.06],[.889,.442,1.46],[.936,.006,1.65]];
 const ring=rows.map(([y,w,brightness],k)=>Array.from({length:n},(_,j)=>{
  const f=a+j*TAU/n,co=Math.cos(f),si=Math.sin(f),q=w*r*(.917+rnd()*.123);
  const offset=k===4?0:(rnd()-.5)*h*.071;
  return {p:[x+X*co*q,y*h+offset+.041,z+Z*si*q],N:[co*w,k===0?-.28:Math.min(1,.053+(k-1)*.39),si*w],
   C:shade(plate,brightness*(.811+.289*rnd()))}
 }));
 for(let k=1;k<rows.length;k++)for(let j=0;j<n;j++){
  const l=(j+1)%n;
  const verts=[ring[k-1][l],ring[k-1][j],ring[k][j],ring[k][l]];
  const s=TAU*r*.832/n/1.19,t=h/1.19;
  quad(verts.map(q=>q.p),verts.map(q=>q.C),'hedge',[(j+1)*s,(k-1)*t*.25,j*s,(k-1)*t*.25,j*s,k*t*.25,(j+1)*s,k*t*.25],verts.map(q=>q.N))
 }
 const light=c==='#ddda71'||c==='#cde289'||c==='#aed578';
 // Follow the surface in rings, shrinking and curling the upper sprays
 // inwards. A horizontal lid at eye level would read as a floating shelf.
 const groups=r>1.02?[[10,.346,.825],[11,.572,.818],[9,.762,.65],[6,.867,.349]]:[[7,.401,.829],[7,.67,.754],[4,.827,.491]];
 for(let [count,y,rad] of groups)for(let j=0;j<count;j++){
  const f=a+TAU*j/count+y*3.14+(rnd()-.5)*.22,t=y+(rnd()-.5)*.094;
  const q=r*rad*(.978+.079*rnd()),top=y>.7;
  const w=r*(.444+.261*rnd())*(top?.906:1.104);
  const lift=h*(top?.217+.088*rnd():.256+.116*rnd());
  spray(x+X*q*Math.sin(f),t*h+.052,z+Z*q*Math.cos(f),w,lift,f+(rnd()-.5)*.491,(.466-t)*1.44,patchTone(c,.816+t*.438+rnd()*.177),light&&rnd()<.41?1:0,r*.116*(rnd()-.5))
 }
 for(let k=0;k<4;k++)spray(x+(rnd()-.5)*r*.365,h*(.894+rnd()*.044),z+(rnd()-.5)*r*.381,r*(.428+.134*rnd()),h*.192,a+2.34*k,-.37+rnd()*.82,patchTone(c,1.184+rnd()*.154),light&&rnd()<.39?1:0);
 ao(x,z,r*2.47,r*2.28,.078)
}
const square=(w,d,q)=>[
 [-w+q,d],[w-q,d],[w,d-q],[w,-d+q],[w-q,-d],[-w+q,-d],[-w,-d+q],[-w,d-q]
];
// A low, bevelled leaf mass, capped with detached shoots. All dimensions
// refer to the established planting contour, not to an added walk obstacle.
export function clipPlanting(x,z,w,d,h,c,raised=false,bloom=false){
 const rnd=seedAt(x,z),base=raised?.286:.064,top=h+.05;
 const short=Math.min(w,d),R=Math.min(.221,short*.221),T=Math.min(.124,short*.145);
 const mid=base+(top-base)*.638;
 const bands=[[T*.78,base,.382],[T*.34,mid,.837],[T*1.47,top-.046,1.345]];
 const loops=bands.map(([gap,lo,shine],k)=>square(w*.5-gap,d*.5-gap,R).map(([u,v],j)=>{
  const dx=Math.abs(u)>.5*w-gap-.017?Math.sign(u):.26*Math.sign(u);
  const dz=Math.abs(v)>.5*d-gap-.017?Math.sign(v):.26*Math.sign(v);
  return {p:[x+u,lo+(k?(rnd()-.5)*.051:0),z+v],n:[dx,k===2?.967:.145,dz],color:patchTone(c,shine*(.91+.151*rnd()))}
 }));
 for(let j=0;j<8;j++){
  const m=(j+1)%8;
  for(let k=1;k<3;k++){
   const V=[loops[k-1][j],loops[k-1][m],loops[k][m],loops[k][j]],len=Math.hypot(V[0].p[0]-V[1].p[0],V[0].p[2]-V[1].p[2]);
   quad(V.map(v=>v.p),V.map(v=>v.color),'hedge',[0,0,len/1.37,0,len/1.37,.193,0,.193],V.map(v=>v.n))
  }
  const t=loops[2][j].p,q=loops[2][m].p;
  const P=[t,q,[x,top+.011,z]];
  quad(P,patchTone(c,1.126),'hedge',P.flatMap(([u,,v])=>[u/1.555,-v/1.555]),[0,1,0])
 }
 // Maintain a formal rectangle, never a perfectly straight silhouette.
 for(let j=0;j<4;j++){
  const along=j%2===0,sign=j<2?1:-1,len=along?w:d,side=along?d:w;
  const count=Math.ceil((len-.193)/.46),unit=(len-.193)/count;
  for(let k=0;k<count;k++){
   const t=(k+.5)*unit-(len-.193)*.5,u=sign*(side*.5-T*.591-rnd()*.064);
   const X=x+(along?t:u),Z=z+(along?u:t);
   const brush=unit*(1.66+rnd()*.38),height=(top-base)*(.93+rnd()*.31),light=(j===0||j===1)&&bloom;
   const tone=patchTone(c,.945+rnd()*.246);
   const angle=j*PI*.5+(rnd()-.5)*.458;
   spray(X,mid+.018+(rnd()-.5)*.052,Z,brush,height,angle,-.283+(rnd()-.5)*.25,tone,light&&Math.sin(t*.816+x+z)>.28?1:0,(rnd()-.5)*.049)
  }
 }
 const along=w>d,len=along?w:d,rows=Math.max(1,Math.round(short/.511)),n=Math.max(1,Math.ceil(len/.563));
 const redCore=rnd()>.34;
 for(let j=0;j<n;j++)for(let k=0;k<rows;k++){
  const t=len*((j+.5)/n-.5),v=short*((k+.5)/rows-.5);
  const X=x+(along?t:v)+(rnd()-.5)*.133,Z=z+(along?v:t)+(rnd()-.5)*.154;
  const edge=k===0||k===rows-1||j===0||j===n-1;
  const paint=Math.sin(t*1.08+.036*x-.45*z)+rnd()*.366;
  const style=!bloom?0:edge?paint>.161?1:0:Math.abs(v)<short*.313&&paint>-.69?redCore&&paint>.472?2:3:0;
  const height=.318+rnd()*.118;
  const tone=style===0?patchTone(c,1.114+rnd()*.274):shade('#f4edda',1.091+.247*rnd());
  spray(X,top-.071+.059*rnd(),Z,.611+rnd()*.237,height,TAU*rnd(),.392+rnd()*.589,tone,style,.067*(rnd()-.5));
  if(style===2||style===3){
   spray(X,top+.063+.081*rnd(),Z,.725,.484,(along?0:PI/2)+(rnd()-.5)*.961,.13+rnd()*.41,tone,style,.025);
   if(rnd()<.537)spray(X+.081,top+.179+.046*rnd(),Z-.07,.512,.336,(along?0:PI/2)+(rnd()-.5)*1.17,-.11+rnd()*.39,shade('#ffe3c6',1.19),3,.023)
  }
 }
}
export function gardenFrame(x,z,w,d){
 box(x,.136,z,w+.286,.239,d+.286,'#dccfbb','gardenRim',3.75);
 box(x,.219,z,w+.325,.047,d+.325,'#847862','fine');
 box(x,.27,z,w+.43,.081,d+.43,'#fffffc','gardenRim',3.56);
 box(x,.304,z,w,.048,d,'#514632','base');
 // Dark line where the base stone meets the plaza rather than a flat slab.
 box(x,.065,z,w+.316,.052,d+.316,'#887e71','fine');
 ao(x,z,(w+.35)*1.258,(d+.35)*1.399,.068)
}
