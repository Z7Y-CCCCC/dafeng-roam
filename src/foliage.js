// Poly Haven CC0 scanned leaf cutouts, composed on irregular branches at
// build time (research/foliageBake.cjs). A bough stays in world space when
// the player looks around: no camera-facing billboards or mirrored actors.
import {T,sim,quad,shade,beam,plane,mats,material,canvas,grain} from './gfx.js';
import {PI,TAU,seeded,clamp} from './layout.js';
import {westGate} from './hongjiPlan.js';
import {fan} from './crownVolume.js';
import {shopPruning} from './shopPruning.js';
import full from '../textures/foliage-canopy.webp';
import tips from '../textures/foliage-twig.webp';
import drape from '../textures/foliage-willow.webp';
import shrub from '../textures/foliage-hedge.webp';
const solver=new T.TextureLoader();
function load(file,wrap=false){
 const t=solver.load(file);t.colorSpace=T.SRGBColorSpace;
 if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;
 t.anisotropy=2;t.name='locally baked · branch';return t;
}
export const boughs={full:load(full),tips:load(tips),drape:load(drape),shrub:load(shrub,true)};
// A compact bed of mulch and four cut stone edges. Its plan is aligned with
// the actual street tangent, independent of the direction of the crown.
function wellPaint(){
 const r=seeded(612092);
 material('treeWell',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#70624b';g.fillRect(0,0,w,h);
  const oval=(x,y,a,b,t,c)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,TAU);g.fill()
  };
  const soil=['#5f4939','#493927','#837053','#9d845d','#504733','#49402f','#897756','#685342'];
  for(let i=0;i<22000;i++){
   let a=.94+r()**3*8.86,b=Math.max(.72,a*(.26+r()*.43));
   let x=26+r()*460,y=26+r()*460,angle=TAU*r();
   if(a>4)oval(x+1.7,y+1.4,a,b,angle,'#2a2119b3');
   oval(x,y,a,b,angle,soil[~~(r()*soil.length)])
  }
  for(let i=0;i<134;i++){
   const t=r()*TAU,x=35+442*r(),y=35+442*r(),a=3.2+r()*8.1;
   oval(x+.63,y+2,a,a*.37,t,'#38281691');
   oval(x,y,a,a*.37,t,r()>.6?'#ad8858':'#8e8647');
   g.strokeStyle='#5449299c';g.lineWidth=.84;g.beginPath();g.moveTo(x-a*Math.cos(t),y-a*Math.sin(t));g.lineTo(x+a*Math.cos(t),y+a*Math.sin(t));g.stroke()
  }
  const shade=g.createRadialGradient(256,256,21,256,256,226);
  shade.addColorStop(0,'#241a10eb');shade.addColorStop(.5,'#231e184d');shade.addColorStop(1,'#58472900');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
   g.save();g.translate(256,256);g.rotate(i*PI*.5);g.translate(-256,-256);
   const edge=g.createLinearGradient(0,0,0,57);
   for(const [t,c]of [[0,'#67665e'],[.05,'#dcd6c7'],[.11,'#bbb6a9'],[.40,i%2?'#aea999':'#b9b3a7'],[.58,'#cdc6b1'],[.612,'#8e8b7f'],[.69,'#504d43'],[1,'#463c3000']])edge.addColorStop(t,c);
   g.fillStyle=edge;g.fillRect(0,0,512,58);
   g.fillStyle='#514d43';g.fillRect(34,1,3,33);g.fillStyle='#ffffff52';g.fillRect(37,2,1,31);
   for(let j=0;j<89;j++)oval(r()*512,r()*31,r()*1.85+.21,r()*1.63+.16,r()*PI,r()<.51?'#756f6363':'#f3ead257');
   g.restore()
  }
  grain(g,w,h,27,r)
 }),{wrap:false,shadow:false});
}
export function installHedge(){
 wellPaint();
 const hed=mats.hedge;hed.map.dispose();hed.map=boughs.shrub;
 hed.color.setRGB(1.09,.82,1.08);hed.needsUpdate=true;
 // Dense mottled whitewash on an irregular bark cylinder, not a white pipe.
 const m=material('barkMilk',mats.bark.map,{side:T.DoubleSide,shadow:true});
 m.customProgramCacheKey=()=> 'lime-wash-v2';
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float gray=dot(diffuseColor.rgb,vec3(.24,.61,.15));
   float damage=1.-smoothstep(.027,.099,gray);
   float band=1.-smoothstep(.831,.858,vMapUv.y+max(0.,gray-.085)*.34);
   float edge=1.-smoothstep(.022,.044,vMapUv.y);
   vec3 bark=diffuseColor.rgb*1.15;
   vec3 wash=vec3(.577,.549,.485)*(.635+gray*1.83);
   diffuseColor.rgb=mix(bark,wash,band*(.96-.59*damage))*(1.-.46*edge);
  `);
 }
}
// Program used across broadleaf trees. Analytic spherical lobe normals
// avoid the cardboard edge that flips to black when a leaf turns away.
export function cityFoliage(breeze){
 const m=mats.urbanLeaf;if(m?.map&&m.map!==boughs.full)m.map.dispose();
 const forwardLight={value:1};
 const transmission={get value(){return sim.night||sim.season===3?0:forwardLight.value}};
 for(const key of ['urbanLeaf','planeTree','poplar']){
  const lush=key!=='planeTree',v=key==='urbanLeaf',map=lush?boughs.full:boughs.tips;
  const m=mats[key]||material(key,map,{side:T.DoubleSide,wrap:false,alphaTest:.34,shadow:true});
  m.map=map;m.alphaTest=.34;m.color.setRGB(1.056,.954,.98);
  m.userData.forwardLight=forwardLight;
  m.customProgramCacheKey=()=> 'leaf-cluster-day-v4-'+(v?'radial':'lean');
  m.onBeforeCompile=s=>{
   s.uniforms.dfWind=breeze;s.uniforms.dfForward=transmission;
   s.vertexShader='uniform float dfWind; varying vec3 treeP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    treeP=(modelMatrix*vec4(position,1.)).xyz;
    float t=treeP.z*.269+treeP.x*.37;
    float k=(.012+.069*smoothstep(.16,1.,uv.y))*smoothstep(.32,4.6,position.y);
    transformed.x+=k*(sin(t+dfWind*1.19)+.28*cos(t*.74+dfWind*2.18));
    transformed.z+=k*.613*sin(treeP.x*.316+1.59*dfWind+position.y*.732);
   `);
   s.fragmentShader='uniform float dfForward;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
    // A nearly edge-on flexible bough should reveal its neighbours, not a
    // dark streak of heavily minified texels. Use local texel compression,
    // not viewer distance or a billboard rotation. No extra texture reads.
    vec2 dU=dFdx(vMapUv),dV=dFdy(vMapUv);
    float area=abs(dU.x*dV.y-dU.y*dV.x);
    float span=dot(dU,dU)+dot(dV,dV);
    float aspect=area/max(span,1.e-13);
    vec2 dv=vMapUv-vec2(.5,.445);
    float rim=clamp(3.61*dot(dv,dv),0.,1.);
    diffuseColor.a*=smoothstep(.097+rim*.151,.289+rim*.148,aspect);
    #include <alphatest_fragment>
   `).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    vec3 mapNormal=normal*faceDirection;
    vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;
    vec3 side=normalize(cross(up,mapNormal)+vec3(.000001));
    float xoff=(vMapUv.x-.5)*1.047;
    float elbow=smoothstep(.1,.93,vMapUv.y);
    normal=normalize(up*(.672+.422*elbow)+side*xoff*.56+mapNormal*.5);
   `).replace('#include <opaque_fragment>',`
    float band=smoothstep(.12,.91,vMapUv.y);
    float L=dot(outgoingLight,vec3(.26,.63,.11));
    float top=1.-smoothstep(.05,.24,L);
    outgoingLight=mix(outgoingLight,vec3(L),.079)*(.883+.274*band);
    outgoingLight+=min(.021,.19*L)*vec3(.32,.58,.64)*top;
    // Forward scatter is strongest when the viewer looks up through the
    // canopy towards the sun. Use the live light so moonlight cannot glow.
    #if NUM_DIR_LIGHTS > 0
     vec3 src=directionalLights[0].direction;
     float warmth=smoothstep(.48,1.2,directionalLights[0].color.g);
     float gate=clamp(dot(src,-normalize(vViewPosition)),0.,1.);
     float thin=smoothstep(.036,.36,dot(diffuseColor.rgb,vec3(.19,.69,.12)));
     float back=gate*gate;back*=back;
     float thru=(.044+.483*back)*(.17+.83*thin)*(.61+.39*band)*warmth;
     outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(.41,.39,.24)*thru*dfForward;
    #endif
    #include <opaque_fragment>`)
  };m.needsUpdate=true
 }
}
// The bark and lime belong to the same flared surface. A second white
// cylinder previously floated a few centimetres outside the winter trunk.
export function stemFoot(x,z,Y,dx,dz,H,r,n=8,top=.902,path=null){
 const h=clamp(H*.747,1.246,1.444),t=Math.min(.91,h/H);
 const theta=x*37.47+z*23.71;
 const angle=i=>i*TAU/n;
 const root=(i,k,radius)=>{
  const a=angle(i),knob=.059*Math.sin(theta+3*a)+.041*Math.cos(theta*.739-2*a);
  const R=r*(radius+knob*Math.max(.19,1.82-1.23*k));
  if(k>1){const p=path[k];return [p[0]+Math.cos(a)*R,p[1],p[2]+Math.sin(a)*R]}
  return [x+dx*k+Math.cos(a)*R,Y+H*k,z+dz*k+Math.sin(a)*R]
 };
 const N=(i,k)=>[Math.cos(angle(i)),k,Math.sin(angle(i))];
 const band=(lo,hi,u,v,r0,r1,m,c,tilt)=>{
  for(let i=0;i<n;i++){
   const j=i+1;
   quad([root(j,lo,r0),root(i,lo,r0),root(i,hi,r1),root(j,hi,r1)],c,m,
    [j/n,u,i/n,u,i/n,v,j/n,v],[N(j,tilt),N(i,tilt),N(i,tilt*.52),N(j,tilt*.52)])
  }
 };
 const u=t*.137;
 band(-.092/H,u,-.056,.125,1.509,1.049,'barkMilk','#c7bba6',.27);
 band(u,t,.125,.983,1.049,1+(top-1)*t,'barkMilk','#eee7dc',.038);
 const v=(1-t)*H/2.9;
 band(t,1,0,v,1+(top-1)*t,top,'bark','#ded2bf',.018);
 if(path){
  const v2=v+(path[2][1]-path[1][1])/2.9;
  band(1,2,v,v2,top,.73,'bark','#d7cdbf',.019);
  band(2,3,v2,v2+(path[3][1]-path[2][1])/2.9,.73,.248,'bark','#c8bfae',.026)
 }
}
// A shallow bevel is visible from a low eye level, while the actual bed
// stays flush with the walk. Nothing is added to the collision layer.
export function treeWell(x,z,y,a=0,edge=1.274){
 const sin=Math.sin(a),cos=Math.cos(a),r=edge*.5;
 const P=(u,v,h)=>[x+cos*u-sin*v,y+h,z+sin*u+cos*v];
 const pts=[[r,r],[r,-r],[-r,-r],[-r,r]];
 for(let j=0;j<4;j++){
  const [u,v]=pts[j],[U,V]=pts[(j+1)%4];
  quad([P(u*1.018,v*1.018,-.079),P(U*1.018,V*1.018,-.079),P(U,V,.026),P(u,v,.026)],'#958f7f','fine')
 }
 plane(x,y+.026,z,edge,edge,'#ffffff','treeWell',0,a)
}
function trunk(x,z,H,r,dx,dz,Y,n,paint,clearance){
 const first=clearance?Math.min(.539,Math.max(.235,(clearance-Y)/H)):.235;
 const fork=Math.max(.395,first+.075),leader=Math.max(.616,fork+.072);
 const joints=[[x,Y-.057,z],[x+dx*.338,Y+H*first,z+dz*.338],[x+dx,Y+H*fork,z+dz],[x+dx*.61,Y+H*leader,z+dz*.6]];
 if(paint)stemFoot(x,z,Y,dx*.338,dz*.338,H*first,r,n,.902,joints);
 else{
  beam(joints[0],joints[1],r*1.096,r*.902,'#ded2bf','bark',n);
  beam(joints[1],joints[2],r*.92,r*.726,'#d7cdbf','bark',n);
  beam(joints[2],joints[3],r*.736,r*.27,'#c8bfae','bark',n-1)
 }
 return joints
}
function ovalShade(x,z,w,d,y,a){
 plane(x,y,z,w,d,'#fff','lowAO',0,a)
}
export function livingTree(x,z,h,r,a,col,kind='street',Y=0,slim=false,wellAngle=null){
 const rnd=seeded(Math.imul((x*213.11)|0,11273)^Math.imul((z*103.77)|0,1201403)^1675448);
 const park=kind==='park'||kind==='setback',back=kind==='back';
 const [bx,bz,bw,bd]=westGate.bed;
 // At the old shopping-street entrance the 2016 side view shows a narrow,
 // lifted and pruned leader above several lower boughs. Keep both paths open.
 const clipped=Math.abs(x-bx)<bw*.5&&Math.abs(z-bz)<bd*.5;
 const shape=seeded(Math.imul((x*807.3)|0,39827)^Math.imul((z*314.31)|0,22669));
 const H=Math.max(1.1,h*(clipped?1:.945+shape()*.117));
 const trim=kind==='street'&&!clipped?shopPruning(x,z):null;
 const wide=r*(slim?.633:clipped?.667:.912+.151*shape())*(trim?.spread??1);
 const spread=.89+.23*shape(),slope=shape()-.5;
 const dx=(rnd()-.5)*.646,dz=(rnd()-.5)*.861,rx=Math.max(.092,Math.min(.245,H*.01896));
 const bark='#d7cec3';
 if(back){
  beam([x,Y-.063,z],[x+dx,Y+H*.639,z+dz],rx,.046,bark,'bark',5);
  for(let n=0;n<3;n++)fan(x+dx,Y+H*(.64+.061*rnd()),z+dz,wide*(1.97+.33*rnd()),H*(slim?.967:.821),a+n*PI/3+.392*(shape()-.5),(rnd()-.5)*.63,col,n%2?'planeTree':'urbanLeaf',.39*(rnd()-.5),null,true);
  return
 }
 const clearance=trim?.height??0;
 const stem=trunk(x,z,H,rx,dx,dz,Y,park?5:7,!park||kind==='setback',clearance);
 if(wellAngle!==null){
  treeWell(x,z,Y,wellAngle,1.22+rx*.559);
  ovalShade(x,z,1.09,1.04,Y+.032,a)
 }else ovalShade(x,z,1.78,1.76,Y+.062,a);
 ovalShade(x,z,r*2.14,r*1.89,Y+.023,a);
 const arms=park?3:slim?3:4+Math.floor(rnd()*2);
 for(let j=0;j<arms;j++){
  const theta=a+j*TAU/arms+(rnd()-.5)*.47;
  const cos=Math.cos(theta),sin=Math.sin(theta),span=wide*(.46+rnd()*.275)*spread;
  const k=.07+.79*rnd(),P=stem[1].map((n,i)=>n*(1-k)+stem[2][i]*k);
  const m=[x+dx*.9+span*cos*.39+sin*(rnd()-.5)*.498,Y+H*(.388+.079*rnd()),z+dz*.9+span*sin*.401+cos*(rnd()-.5)*.529];
  const rise=.558+.188*rnd()+slope*cos*.083;
  const top=[x+span*cos+dx,Y+H*(clipped?(j%2?.611:.687)+.067*shape():rise),z+span*sin+dz];
  const arm=wide*(.928+.534*rnd()),height=H*(.394+.174*rnd())*(clipped?.767:1),tint=shade(col,.846+rnd()*.283);
  if(clipped)top[1]=Math.max(top[1],Y+4.482);
  if(clearance)top[1]=Math.max(top[1],clearance+.416+height*.309);
  const tip=fan(top[0],top[1]+.055*H,top[2],arm,height,-theta+.6+(rnd()-.5)*1.23,(rnd()-.5)*.94,tint,j&1?'planeTree':'urbanLeaf',arm*(rnd()-.5)*.168);
  // Fork height follows this limb's actual end rather than a flat all-tree
  // shelf. A longer branch curves up as it narrows, with no extra segments.
  m[1]=P[1]+(tip[1]-P[1])*(.301+.191*k);
  beam(P,m,rx*.568,rx*.348,bark,'bark',park?3:4);
  beam(m,tip,rx*.361,rx*.091,bark,'bark',3);
  if(!park){
   const s=j%2?1:-1,q=[top[0]*.88+x*.12+sin*wide*.388*s,top[1]-.02*H+H*rnd()*.126,top[2]*.88+z*.12-cos*wide*.399*s];
   if(clipped)q[1]=Math.max(q[1],Y+4.725);
   if(clearance)q[1]=Math.max(q[1],clearance+.396+height*.242);
   const branch=fan(q[0],q[1],q[2],arm*.741,height*.818,theta+1.13+(rnd()-.5)*.61,(rnd()-.5)*1.41,shade(col,.857+rnd()*.23),j&1?'urbanLeaf':'planeTree',height*.196*(rnd()-.5));
   const k=.083+.134*(j%3);
   const fork=m.map((v,i)=>v*(1-k)+tip[i]*k);
   beam(fork,branch,rx*(.245-.114*k),rx*.051,'#c9bca9','bark',3)
  }
 }
 for(let j=0;j<3;j++){
  const t=a+PI*j/3+.236+(shape()-.5)*.37;
  const k=.49+.51*rnd(),p=stem[2].map((v,i)=>v*(1-k)+stem[3][i]*k);
  fan(0,0,0,wide*(1.41+rnd()*.413),H*(slim?.786:.566+.119*rnd()),t,(rnd()-.5)*.73,shade(col,1.043+rnd()*.119),j&1?'planeTree':'urbanLeaf',wide*(rnd()-.5)*.18,p)
 }
}

