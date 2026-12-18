// Public crossing checked in plan and at both bridgeheads; see research/civic/fieldnotes.md.
// The arch spans ON THE DIAGONAL from one bank to the other. It is NOT a
// second traffic deck. A separate, much narrower stair bridge sits to the east.
import {slope,PI,clamp} from './layout.js';
import {eyeFlight} from './motion.js';
import {T,material,mats,quad,box,beam,post,plane,oval,face,shade,sim} from './gfx.js';
import {balustrade} from './hongjiPlan.js';
import {register} from './town.js';
import {nightPaint} from './urbanPaint.js';
import {sign} from './siteKit.js';
const pale='#e3e3da',metal='#565954',deck='#d7d2c3';
export const footX=2706.65,footN=823.52,footS=878.2;
const n=9,run=3.33,base=.155,rise=1.35;
const walkH=z=>{
 const d=Math.min(z-footN,footS-z),k=clamp((z-footN-run)/(footS-footN-2*run),0,1);
 return base+rise*clamp(d/run,0,1)+2.6*Math.sin(PI*k)
};
function diskHit(x,z,r){register('trees',{x,z,r},x,z,r+1.46,r+1.46)}
export function prepareBridges(){
 slope(footX,(footN+footS)/2,6.33,footS-footN+.06,(x,z)=>walkH(z));
 for(const s of [-1,1]){
  const z=s<0?footN:footS;
  eyeFlight({x:footX,z},{x:footX,z:z-s*run},6.31,base,base+rise,true);
  for(let i=0;i<=80;i++)diskHit(footX+s*3.066,footN+i*(footS-footN)/80,.213)
 }
 for(let x of [2610.8,2670.6])diskHit(x,x<2640?824.86:873.8,1.66);
 // Main-deck piers are reserved by registerDeck once the water/street
 // intersections are known. They share the exact fitted deck transform.
 const lit=material('bridgeEnamel',null,{shadow:true,side:T.DoubleSide});
 lit.userData.phase={value:0};lit.onBeforeCompile=shader=>{
  shader.uniforms.wash=lit.userData.phase;
  shader.vertexShader='varying float acrossArch;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nacrossArch=(position.x-2610.8)/59.8;');
  shader.fragmentShader='uniform float wash;varying float acrossArch;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
   // Colour treatment at night is an interpretation, not a sampled LED program.
   'vec3 tint=.55+.45*cos(6.2831853*(vec3(.03,.696,.37)+.815*acrossArch));',
   'outgoingLight=mix(outgoingLight,tint*tint*1.63+vec3(.072,.068,.073),wash);',
   '#include <opaque_fragment>'
  ].join('\n'))
 };
 nightPaint(material('bridgePearl',null,{side:T.DoubleSide,shadow:false}),.63)
}
export function archLight(){
 if(mats.bridgeEnamel)mats.bridgeEnamel.userData.phase.value=sim.night?.94:sim.sunset?.32:0
}
const U=59.8,V=48.94,L=Math.hypot(U,V);
function ribbon(){
 // Continuous rolled aluminium shell with a dark soffit and narrow seams
 // between cladding panels. Cross sections remain normal to the parabolic rib.
 const pt=(t,f,h)=>{
  const dx=U,dz=V,dy=4*17.46*(1-2*t),r=Math.hypot(L,dy);
  return [2610.8+U*t-f*V/L-h*dy*dx/(L*r),.73+69.84*t*(1-t)+h*L/r,824.86+V*t+f*U/L-h*dy*dz/(L*r)]
 };
 const band=(t,u,p,q,c,m)=>quad([pt(t,...p),pt(u,...p),pt(u,...q),pt(t,...q)],c,m);
 const ring=[[-1.02,-.715],[1.02,-.715],[1.11,-.6],[1.11,.65],[1.01,.758],[-1.01,.758],[-1.11,.65],[-1.11,-.6]];
 for(let i=0;i<96;i++){
  let a=i/96,b=(i+1)/96;
  for(let k=0;k<8;k++){
   let p=ring[k],q=ring[(k+1)%8];
   // 2016 street views: a single diagonal blue-grey arch with jointed panels.
   band(a,b,p,q,k===0?'#263d4d':k===4?'#7994a2':k===1||k===7?'#364f5e':'#506d80',k===0?'two':'bridgeEnamel');
   if(i%2===1&&k!==0){let d=p=>p.map(v=>v*1.004);band(b-.00043,b,d(p),d(q),'#2d4859','two')}
  }
  for(let s of [-1,1])band(a,b,[s*1.114,-.632],[s*1.114,-.54],'#294756','bridgeEnamel')
 }
 for(let [x,z]of [[2610.8,824.86],[2670.6,873.8]]){
  box(x,.384,z,3.36,.794,3.52,'#b6b5af','slate',3.4);
  box(x,.826,z,3.49,.127,3.63,pale)
 }
}
// White balustrades and black, forked double arms, visible on the street panoramas.
export function registerDeck(q,t,L){
 for(let s of [-1,1]){
  const at=balustrade(q,t,L,s),N=Math.ceil(L/.45);
  for(let j=0;j<=N;j++){let [x,,z]=at(j/N,0);diskHit(x,z,.173)}
  for(let f of [.05,.95]){const [x,,z]=at(f,0,-2.84);diskHit(x,z,.096)}
 }
}
export function renminDeck(q,t,L){
 ribbon();
 for(let s of [-1,1]){
  const at=balustrade(q,t,L,s);
  const count=14;
  for(let j=0;j<=count;j++){
   let [x,_,z]=at(j/count,0);
   box(x,.759,z,.35,1.26,.352,pale);box(x,1.391,z,.43,.122,.447,'#e8e7df');
   box(x,1.465,z,.303,.061,.288,'#e1e0d9');post(x,z,1.483,.105,.097,pale,'solid',9);
   if(j===count)break;
   let p=at((j+.5)/count,.33);
   box(...p,.287,.293,L/count+.045,'#cfcec2');
   for(let m=1;m<=7;m++){
    let [x,_,z]=at((j+m/8)/count,.52);
    post(x,z,.467,.674,.068,'#d6d6ce','solid',6);
    beam([x,.488,z],[x,.72,z],.109,.06,pale,'solid',6);
    beam([x,.942,z],[x,1.154,z],.053,.109,pale,'solid',6)
   }
  }
  for(let h of [.48,1.154,1.221])beam(at(0,h),at(1,h),.079,.079,pale,h===1.221?'bridgePearl':'solid',8);
  for(let f of [.05,.95]){
   const [X,_,Z]=at(f,0,-2.84);
   post(X,Z,.114,10.35,.095,'#353b39','solid',8);
   for(let e of [-1,1]){
    const h=e>0?9.7:8.25;
    let p=[X,h,Z];
    for(let j=1;j<=10;j++){let k=j/10,u=[X+s*e*2.74*k,h+.72*k*k*(3-2*k),Z];beam(p,u,.04,.04,'#414948','solid',6);p=u}
    box(p[0],p[1],Z,.807,.109,.266,'#303837');box(p[0],p[1]-.06,Z,.691,.023,.184,'#ffe5b5','litDecor')
   }
  }
 }
}
export function drawFootbridge(){
 const x=footX,z0=footN+run,z1=footS-run;
 // Nine visible treads each side, one continuous walk plane. Both landings
 // join existing promenades; neither adds a navigable road for motor traffic.
 for(let dir of [1,-1]){
  const a=dir>0?footN:footS;
  for(let j=0;j<n;j++){
   const z=a+dir*(j+.5)*run/n,y=base+rise*(j+1)/n;
   box(x,y-.18,z,6.017,.359,run/n+.006,'#aaaba6','slate',2.3);
   box(x,y+.002,z-dir*(run/n*.5-.028),6.017,.012,.056,'#d1c9ac','fine')
  }
  if(dir<0)plane(x,.063,a-dir*2.87,6.49,5.89,'#dfddd2','plaza',3.1);
  for(let s of [-1,1])for(let j of [0,1]){
   const X=x+s*3.03,z=a+dir*(.19+j*(run-.35)),h=walkH(z);
   box(X,h+.577,z,.451,1.337,.483,'#b3b2aa','wall',2.4);
   box(X,h+1.25,z,.551,.152,.574,pale)
  }
 }
 for(let j=0;j<64;j++){
  let a=z0+(z1-z0)*j/64,b=z0+(z1-z0)*(j+1)/64,A=walkH(a),B=walkH(b);
  quad([[x-3,A,a],[x-3,B,b],[x+3,B,b],[x+3,A,a]],deck,'plaza',[0,a/3,0,b/3,2,b/3,2,a/3]);
  for(let s of [-1,1]){
   let X=x+s*3.026;
   quad([[X,A,a],[X,B,b],[X,B-.79,b],[X,A-.79,a]],'#965246','two');
   for(let [h,r,c] of [[.034,.092,pale],[-.69,.16,pale],[.23,.036,metal],[.47,.036,metal],[.73,.031,metal],[1.09,.066,'#b5b5a9']])
    beam([X,A+h,a],[X,B+h,b],r,r,c,'solid',6);
   if(j%2===0)post(X,a,A-.07,1.182,.056,metal,'solid',7);
   if(j%8===0){box(X,A+.54,a,.294,1.21,.284,'#b8b7ac');box(X,A+1.163,a,.33,.081,.328,'#e3cf9c','litDecor')}
  }
 }
 for(let f of [.17,.83]){
  let z=z0+f*(z1-z0),y=walkH(z);
  box(x,y/2-.52,z,5.78,y,.786,'#a29c91','wall',3);
  box(x,y-.91,z,6.12,.553,1.473,'#d1cdc2')
 }
 for(let s of [-1,1]){
  const X=x+s*3.042;
  for(let [a,b]of [[footN,z0],[footS,z1]])for(let y of [.14,.65,1.08])
   beam([X,walkH(a)+y,a],[X,walkH(b)+y,b],.06,.06,pale,'solid',6)
 }
}
