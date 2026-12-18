// The west bend from the school to the old river mouth. All below is our
// own geometry, procedural paint and planting, no raster map tiles.
// See research/civic/westAudit/对照说明.md (incl. dated ground checks).
import {PI,TAU,seeded} from './layout.js';
import {T,plane,poly,strip,quad,box,face,post,ring,beam,oval,canvas,material,mats,grain,sim,shade} from './gfx.js';
import {livingTree} from './foliage.js';
import {bin,register,streets,wet,onRoad,siteAt} from './town.js';
import {westCanals} from './westBendPlan.js';
const pale='#e8e6d7',chalk='#efe9ce',leaf=['#d2ddaa','#c3d392','#9bb88b','#b6ce84','#d8de9b','#a4bf91'];
const pads=[
 // x limits at the top, north edge, limits at the foot, south edge,
 // number of strips and colour class. Keep the gaps and perimeter lanes.
 [-759,-716,61,-753,-716,113,4,1],[-713,-675,58,-715,-671,144,6,0],
 [-664,-604,60,-659,-606,132,6,1],[-595,-547,61,-596,-541,149,9,1],
 [-535,-450,89,-528,-449,241,12,1],[-523,-484,244,-525,-482,263,2,0],
 [-655,-617,142,-599,-573,227,7,1],[-606,-539,161,-601,-534,246,7,0],
 [-593,-536,265,-560,-531,344,7,0],[-559,-535,348,-561,-534,385,4,0],
 [-414,-379,60,-423,-375,248,13,0],[-368,-316,57,-372,-311,245,14,1],
 [-304,-276,56,-303,-280,235,8,0],[-271,-239,65,-280,-244,241,10,0],
 [-237,-191,59,-240,-197,238,12,1],[-412,-373,257,-418,-371,412,15,1],
 [-367,-309,254,-367,-311,413,9,1],[-303,-276,254,-302,-277,397,11,0],
 [-260,-202,253,-267,-207,404,13,1],[-1028,-975,58,-1027,-971,116,4,1],
 [-968,-927,56,-965,-931,100,4,1],[-922,-882,54,-922,-879,104,4,0],
 [-514,-474,491,-482,-462,572,8,1],[-482,-467,564,-483,-472,620,5,0],
 [-1273,-1236,163,-1264,-1227,196,4,1],[-1396,-1343,203,-1390,-1337,238,5,1],
 [-738,-678,628,-748,-687,645,2,1]
];
const lanes=[
 [[-1027,52],[-948,51],[-881,54],[-848,59]],
 [[-798,55],[-736,52],[-456,51],[-443,55]],
 [[-417,53],[-377,52],[-190,50]],
 [[-530,56],[-530,152],[-526.5,249],[-527.3,326],[-528.2,412]],
 [[-588,254],[-532,248],[-496,246],[-436.4,239]],
 [[-398,247],[-355,242],[-277,239],[-206,242]],
 [[-290,65],[-295,235],[-302,373],[-301,411]],
 [[-840,444],[-834,496],[-833,549],[-835,556]],
 [[-1237,377],[-1150,377],[-1118,375],[-1083,384],[-1051,402]],
 [[-459,481],[-384,482],[-356,483]],
 [[-457,484],[-462,549],[-470,613],[-459,638]]
];
// Darker shelter belts are visible on the aerial; an isolated bush is not
// an invitation to fill the whole bend with trees or a guessed subdivision.
const belts=[
 [-1318,247,-1432,316,9,5.6],[-1452,342,-1458,458,10,5.1],
 [-1328,263,-1167,215,9,6.6],[-1189,233,-1138,346,11,5.3],
 [-1202,562,-1111,549,11,4.6],[-1104,332,-1124,263,9,4.6],
 [-1031,191,-927,149,8,7.1],[-949,164,-831,175,8,6.2],
 [-894,163,-817,203,12,4.2],[-792,180,-747,258,9,5.7],
 [-754,260,-706,354,10,4.6],[-710,353,-695,399,8,4.5],
 [-908,246,-925,321,13,3.4],[-859,227,-795,242,17,3.3],
 [-763,478,-713,474,10,4.1],[-812,532,-733,536,11,4.9],
 [-1083,817,-1025,815,8,6.4],[-951,807,-809,798,8,7.1],
 [-786,797,-616,798,8,6.1],[-918,639,-795,647,13,4.2],
 [-797,642,-717,667,15,3.4],[-640,682,-615,774,11,4.5],
 [-613,493,-602,538,8,5.8],[-524,520,-499,583,8,4.2],
 [-541,472,-464,471,7,5.5],[-467,468,-369,466,7,5.6],
 [-437,650,-414,654,7,8.7],[-403,652,-385,650,6,6.4],
 [-712,103,-672,125,8,4.7],[-675,127,-659,151,7,4.4],
 [-617,105,-622,210,11,5.1],[-539,69,-530,228,10,5.4],
 [-552,270,-537,377,13,3.2],[-296,93,-293,181,12,4.4],
 [-253,85,-259,184,12,4.8],[-221,214,-250,232,8,4.3],
 [-232,283,-224,367,9,4.7],[-361,539,-190,542,8,5.8],
 [-414,412,-299,413,9,4.4],[-286,413,-219,414,8,5.5]
];
const huts=[
 [-1129,372,6.2,10.4,3.2,'#7f9298'],
 [-941,455.9,11.6,15.6,4.32,'#476dab'],
 [-683,454.9,9.6,17.2,4.3,'#68798b'],
 [-671.6,405.1,10.7,9.2,3.8,'#9eaba9'],
 [-798.6,75.2,5.8,9.4,3.14,'#706d63'],
 [-468.2,720.8,24.3,6.4,3.7,'#c0bfac']
];
// Two unequal-height straightaways in the aerial are perspective effects;
// build the athletics track as a stadium, not an ellipse. Its rotation is
// independent of the adjacent courts and homes at the south edge.
const ovalPlan={x:-409,z:567.5,r:41.6,l:40.1,a:.137};
const courts=[[ -275.1,562.2],[-257.8,562.2],[-240.5,562.2],[-223.2,562.2],[-205.9,562.2],
 [-275.1,593.3],[-257.8,593.3],[-240.5,593.3],[-223.2,593.3]];
const pitches=[[-342.7,576.5,19.2,40.4],[-306.8,578.1,37.4,56.4]];
const rails=[
 [-459.5,485.1,-369.8,485.1,1.81],[-459.5,485.1,-459.5,529,1.81],
 [-459.5,529,-467.7,608,1.81],[-467.7,608,-461.1,632,1.81],
 [-461.1,632,-441.1,650.7,1.81],[-441.1,650.7,-391.1,657,1.81],
 [-391.1,657,-364.1,656,1.81],[-364.1,656,-364.1,612,2.92],
 [-364.1,612,-191.1,612,2.92],[-191.1,612,-190.2,545,2.92]
];
const ringAt=(x,z,r=.159)=>register('trees',{x,z,r},x,z,r+1.8,r+1.8);
function edgeSolid(x,z,X,Z,r=.056){
 const n=Math.ceil(Math.hypot(X-x,Z-z)/.456);
 // One boxed collider on orthogonal edges, a chain only on the angled ones.
 if(Math.min(Math.abs(X-x),Math.abs(Z-z))<.01){
  let w=Math.abs(X-x)+2*r,d=Math.abs(Z-z)+2*r,u=(x+X)/2,v=(z+Z)/2;
  register('buildings',{x:u,z:v,w,d,h:1.8},u,v,w/2+1.82,d/2+1.82);return
 }
 for(let i=0;i<=n;i++)ringAt(x+(X-x)*i/n,z+(Z-z)*i/n,r+.015)
}
function pitchMat(){
 if(mats.westCourt)return;
 // Local dry-grass, stem and soil mixture. Use the existing CC0 grass map
 // at two world-space scales so distant fallow strips do not tile or turn
 // into an even brown sheet. No baked-in image of any individual location.
 const meadow=material('westFallow',mats.grass.map,{shadow:false});
 meadow.customProgramCacheKey=()=> 'xhk-fallow-2';
 meadow.onBeforeCompile=s=>{
  s.uniforms.wbSeason={get value(){return sim.season}};
  s.vertexShader='varying vec2 wbGround;\n'+s.vertexShader.replace('#include <project_vertex>','wbGround=position.xz;\n#include <project_vertex>');
  s.fragmentShader='varying vec2 wbGround; uniform float wbSeason;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=wbGround;
   float n=sin(.082*p.x+.166*p.y)+sin(.157*p.x-.074*p.y)+.54*cos(.47*p.y+.08*p.x)+.42*sin(.82*p.x+.52*p.y)+.48*cos(.147*p.x-.618*p.y);
   vec3 nearTex=texture2D(map,p/4.55).rgb;
   vec3 midTex=texture2D(map,vec2(.048*p.x+.013*p.y,.048*p.y-.013*p.x)).rgb;
   float value=dot(mix(nearTex,midTex,.325),vec3(.31,.53,.16));
   float grass=smoothstep(-1.37,1.85,n+midTex.g*1.16+.42*sin(.73*p.x+1.22*p.y));
   vec3 growth=wbSeason<.5?vec3(.376,.541,.227):wbSeason<1.5?vec3(.239,.37,.135):wbSeason<2.5?vec3(.52,.428,.175):vec3(.462,.448,.309);
   vec3 straw=wbSeason>2.5?vec3(.583,.507,.366):vec3(.471,.369,.175);
   diffuseColor.rgb*=mix(straw,growth,grass)*clamp(.307+value*2.77+.029*n,.18,1.43);
  `)
 };
 material('westTurf',canvas(256,256,(g,w,h)=>{
  const r=seeded(51091);g.fillStyle='#39765b';g.fillRect(0,0,w,h);
  for(let i=0;i<3800;i++){
   const x=w*r(),y=h*r();g.fillStyle=i%4?'#7fa87750':'#23544962';g.fillRect(x,y,.94+r()*1.23,1.4+r()*4)
  }
  grain(g,w,h,21,r)
 }),{shadow:false});
 // Worn green/red hard courts, key, top semicircle and backboard line.
 material('westCourt',canvas(256,512,(g,w,h)=>{
  g.fillStyle='#b86855';g.fillRect(0,0,w,h);g.fillStyle='#31746d';g.fillRect(14,10,w-28,h-20);
  g.strokeStyle='#efead6';g.lineWidth=1.8;g.strokeRect(16,13,w-32,h-26);
  const circle=(x,z,r,a=0,b=TAU)=>{g.beginPath();g.arc(x,z,r,a,b);g.stroke()};
  g.translate(w/2,h/2);g.beginPath();g.moveTo(-112,0);g.lineTo(112,0);g.stroke();circle(0,0,28);
  for(let i=0;i<2;i++){
   g.fillStyle='#b65c43';g.fillRect(-37,154,74,89);g.strokeRect(-37,154,74,89);
   circle(0,154,29);circle(0,220,100,PI,TAU);g.beginPath();g.moveTo(-14,224);g.lineTo(14,224);g.stroke();g.rotate(PI)
  }
  g.resetTransform();grain(g,w,h,26,seeded(1331))
 }),{wrap:false,shadow:false});
 material('westWire',canvas(128,128,(g,w,h)=>{
  g.lineWidth=1.78;g.strokeStyle='#41655e';g.beginPath();
  for(let i=-128;i<=128;i+=16){g.moveTo(i,0);g.lineTo(i+128,128);g.moveTo(i,128);g.lineTo(i+128,0)}
  g.stroke();g.lineWidth=4;g.strokeRect(0,0,w,h)
 }),{alphaTest:.26,shadow:false,side:T.DoubleSide});
 material('westTrack',canvas(512,1024,(g,w,h)=>{
  let r=seeded(7311);g.fillStyle='#b85e45';g.fillRect(0,0,w,h);
  for(let i=0;i<215;i++){
   g.fillStyle=i%2?'#eec1a212':'#64383210';g.beginPath();g.ellipse(w*r(),h*r(),6+r()*58,6+r()*123,r(),0,TAU);g.fill()
  }
  g.fillStyle='#627e53';g.fillRect(53,195,406,634);
  for(let j=0;j<19;j++){g.fillStyle=j%3?'#82995348':'#6a93464f';g.fillRect(53,195+j*33.4,406,33.4)}
  g.fillStyle='#717951';
  for(let s of [-1,1]){g.beginPath();g.moveTo(256+24*s,177);g.lineTo(256+35*s,115);g.lineTo(256+148*s,177);g.fill()}
  grain(g,w,h,10,r)
 }),{wrap:false,shadow:false});
 const track=mats.westTrack;
 track.customProgramCacheKey=()=> 'xhk-granules-2';
 track.onBeforeCompile=s=>{
  s.uniforms.rubber={value:mats.grass.map};
  s.fragmentShader='uniform sampler2D rubber;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 st=vMapUv*vec2(43.,86.);
   float stipple=dot(texture2D(rubber,st).rgb,vec3(.4,.42,.18));
   diffuseColor.rgb*=.771+min(.576,stipple*1.12);
  `)
 };
}
function track(){
 const {x,z,r,l,a}=ovalPlan;
 const c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+c*u-s*v,.031,z+s*u+c*v],A=at(0,0);
 let pts=[];
 for(const sign of [-1,1])for(let i=0;i<=36;i++){
  const t=PI*i/36;pts.push([sign*Math.cos(t)*r,sign*(l+Math.sin(t)*r)])
 }
 for(let i=0;i<pts.length;i++){
  const [u,v]=pts[i],[U,V]=pts[(i+1)%pts.length];
  quad([A,at(U,V),at(u,v)],'#fff','westTrack',[.5,.5,.5+U/(2*r),.5-V/(2*(l+r)),.5+u/(2*r),.5-v/(2*(l+r))],[0,1,0])
 }
 // Each lane is an actual strip about 8 cm wide, not a blurred atlas texel
 // magnified at eye level. The finish marks are staggered.
 for(let j=0;j<7;j++){
  const R=r-.34-j*1.256;
  for(let sign of [-1,1]){
   const [x,,z]=at(0,l*sign),start=(sign>0?-PI*.5:PI*.5)-a;
   ring(x,.048,z,R,R,R-.082,R-.082,chalk,'base',start,start+PI,48);
   const [X,,Z]=at(sign*(R-.041),0);
   plane(X,.048,Z,.082,l*2+.014,chalk,'base',0,a);
   if(j<6&&sign>0){
    const [u,,v]=at(R-.666,31.3-j*.722);plane(u,.049,v,1.24,.109,chalk,'base',0,a)
   }
  }
 }
 // The apron projecting to the right is visible beside the far straight.
 const rect=(u,v,w,d)=>{let [X,,Z]=at(u,v);plane(X,.024,Z,w,d,'#ba624a','base',0,a)};
 rect(38.1,-44.2,8.28,23.4);rect(37.5,43.4,8.84,24.86);
}
function court(x,z,detail){
 if(!detail)plane(x,.036,z,17.22,30.92,'#fff','westCourt');
 for(const s of [-1,1]){
  const v=z+14.84*s,t=z+13.34*s;
  if(!detail){
   post(x,v,.041,3.24,.109,'#37675e','solid',6);box(x,.69,v,.42,1.36,.456,'#34675e');
   beam([x,2.32,v],[x,3.34,t],.083,.083,'#4d746a','solid',6);
   box(x,3.366,t,1.821,1.094,.104,'#eae9d8');
   box(x,3.196,t-s*.064,.61,.414,.054,'#b35437');box(x,3.196,t-s*.099,.52,.328,.026,'#fffbdc');
   ring(x,3.049,t-.31*s,.239,.239,.199,.199,'#c76941','two',0,TAU,16)
  }else for(let n=0;n<8;n++){
   let a=PI*n*.25;
   beam([x+Math.cos(a)*.213,3.041,t-.31*s+Math.sin(a)*.213],[x+Math.cos(a+.33)*.147,2.79,t-.31*s+Math.sin(a+.33)*.147],.011,.009,'#eee9dc','fine',3)
  }
 }
}
function pitch(x,z,w,d,detail){
 if(!detail){
  for(let i=0;i<9;i++)plane(x,.032,z+d*((i+.5)/9-.5),w,d/9+.019,i%2?'#ecf3e9':'#dcecdf','westTurf',3.4);
  for(const s of [-1,1]){
   plane(x+s*(w*.5-.041),.046,z,.086,d,chalk);
   plane(x,.046,z+s*(d*.5-.041),w,.082,chalk);
   for(let r of [-1,1])post(x+r*w*.107,z+s*d*.5,.039,2.125,.06,pale,'solid',6);
   box(x,2.154,z+s*d*.5,w*.214+.09,.103,.095,pale);
   let D=d*.163;
   for(const q of [-1,1])plane(x+w*.229*q,.047,z+s*(d-D)/2,.085,D,chalk);
   plane(x,.047,z+s*(d/2-D),w*.461,.084,chalk);
   ring(x,.047,z+s*(d/2-D),w*.098,w*.098,w*.098-.081,w*.098-.081,chalk,'base',s>0?PI*.5:PI*1.5,s>0?PI*1.5:PI*2.5,22)
  }
  plane(x,.045,z,w,.081,chalk);
  ring(x,.047,z,w*.126,w*.126,w*.126-.081,w*.126-.081,chalk,'base',0,TAU,30)
 }else for(const s of [-1,1]){
  face(x,1.014,z+s*(d*.5+.624),w*.214,1.99,'#d1e5c9','westWire',s>0?PI:0,2.5,1.4);
  for(let m of [-1,1])beam([x+m*w*.107,2.128,z+s*d*.5],[x+m*w*.107,.04,z+s*(d*.5+.69)],.033,.034,pale,'fine',4)
 }
}
function fence([x,z,X,Z,h],detail){
 const length=Math.hypot(X-x,Z-z),u=(X-x)/length,v=(Z-z)/length,n=Math.ceil(length/3.9);
 if(!detail){
  face((x+X)/2,h/2,(z+Z)/2,length,h,'#edf7e5','westWire',Math.atan2(-v,u),length/1.986,h/1.986);
  for(let y of [.17,h-.038])beam([x,y,z],[X,y,Z],.045,.042,'#376357','solid',5);
  for(let i=0;i<=n;i++)post(x+(X-x)*i/n,z+(Z-z)*i/n,0,h+.047,.062,'#466458','solid',5)
 }else for(let i=0;i<=n;i++)box(x+(X-x)*i/n,.126,z+(Z-z)*i/n,.22,.249,.229,'#c9c7bc','fine');
}
function hut([x,z,w,d,h,roof],detail){
 if(!detail){
  box(x,h/2,z,w,h,d,'#d5d3c5','wall',4);
  box(x,.3,z,w+.06,.54,d+.069,'#909188');
  box(x,h-.08,z,w+.28,.217,d+.354,'#d9d9ce');
  const p=(u,y,v)=>[x+u*w,y+h,z+v*d];
  for(let s of [-1,1]){
   let P=[p(-.546,.233,s*.534),p(.546,.233,s*.534),p(.546,1.01,0),p(-.546,1.01,0)];
   if(s<0)P.reverse();quad(P,roof,'two',[0,0,1,0,1,1,0,1]);
   const X=x+s*(w*.5+.034);
   for(let i=0,n=Math.max(2,Math.floor(d/3.316));i<n;i++){
    const Z=z+d*((i+.5)/n-.5);
    face(X,h*.604,Z,d/n*.689,1.28,'#8ca2a4','screenGlass',PI*s/2)
   }
   box(x,h*.58,z+s*(d*.5+.045),w*.246,h*.727,.1,'#677778')
  }
 }else{
  for(let s of [-1,1]){
   box(x,h+.24,z+s*(d*.533),1.097*w,.168,.171,'#bcc1be','fine');
   for(let u=-w*.51;u<w*.52;u+=.516)
    beam([x+u,h+.276,z+s*d*.533],[x+u,h+1.042,z],.019,.019,'#b2bfbd','fine',4);
   box(x+s*(w*.5+.087),h*.57,z,.18,.078,d+.058,'#eae5d8','fine')
  }
  plane(x,.006,z,w*1.38,d*1.41,'#fff','ao')
 }
}
function hatch(e,t0,t1,reverse){
 const yellow='#eeb34d',white='#fcf2dc',length=t1-t0,point=(k,u)=>e.point(t0+k*length,u);
 const span=k=>.196+Math.min(1,(reverse?1-k:k)*1.3)*1.014;
 const line=(p,q,w,c,y)=>strip(p.x,p.z,q.x,q.z,w,c,'linePaint',y);
 for(let j=0;j<8;j++){
  const a=j/8,b=(j+1)/8;
  for(const s of [-1,1])line(point(a,span(a)*s),point(b,span(b)*s),.115,yellow,.066);
  const pts=[point(a,span(a)),point(b,span(b)),point(b,-span(b)),point(a,-span(a))];
  quad(pts.map(v=>[v.x,.0627,v.z]),'#b9babd','street',pts.flatMap(v=>[v.x/7.72,-v.z/7.72]),[0,1,0])
 }
 for(let j=1.74;j<length-1.52;j+=1.03){
  const k=j/length,v=span(k);if(v<.295)continue;
  const m=Math.min(1,k+v*.87/length);line(point(k,-v+.046),point(m,span(m)-.047),.157,yellow,.067)
 }
 const d=reverse?t0+2.4:t1-2.4;
 for(let s of [-1,1]){
  let p=e.point(d,s*1.5),q=e.point(d+(reverse?4.8:-4.8),s*1.5);
  line(p,q,.115,white,.0668)
 }
}
function patch([a,b,z,c,d,Z,n,kind],id,detail){
 // Alternating planting strips and an earthen edge follow the actual
 // long parcel, rather than replacing the entire block with a green lawn.
 const r=seeded(919833+1871*id),point=(u,v)=>[a+(b-a)*u+(c-a+(d-c-b+a)*u)*v,z+(Z-z)*v];
 if(!detail)poly([point(0,0),point(1,0),point(1,1),point(0,1)],-.0432,'#b7ad84','roughTrack',7.8);
 const crop=['#9aa765','#a9ba78','#98a668','#adb370','#8f9852','#b9ab7a','#94955a'];
 for(let j=0;j<n;j++){
  const u=(j+.056)/n,v=(j+.946)/n,split=r()>.59?.31+r()*.36:1;
  const q=kind?r()*.93:r()*.66;
  const c0=q>.552?'#cbb999':crop[Math.floor(r()*crop.length)],mat=q>.552?'roughTrack':'grainRows';
  if(!detail){
   poly([point(.013,u),point(split-.013,u),point(split-.013,v),point(.013,v)],-.0364,c0,mat,6.12+r()*.5);
   if(split<1)poly([point(split+.013,u),point(.993,u),point(.993,v),point(split+.013,v)],-.0344,crop[(j+id)%crop.length],j%3?'grainRows':'roughTrack',7.6)
  }else if(q<.553){
   const nr=Math.max(1,Math.min(9,Math.floor((Z-z)/n/1.02)));
   for(let k=0;k<nr;k++){
    const t=u+(v-u)*(k+.56)/nr,p=point(.029,t),q=point(split-.021,t);
    const W=Math.hypot(q[0]-p[0],q[1]-p[1]),A=Math.atan2(p[1]-q[1],q[0]-p[0]);
    face((p[0]+q[0])*.5,.112,(p[1]+q[1])*.5,W,.326,crop[(id+j)%crop.length],'rosetteGrass',A,W/1.76,1)
   }
  }
 }
}
function groundTile([x,z,w,d,col,m,y],detail){
 if(!detail)plane(x,y,z,w,d,col,m,9.75)
}
function runner([p,q,id],detail){
 if(!detail){
  strip(...p,...q,id<3?3.03:id===7?3.82:1.78,'#c7b99c','roughTrack',-.0278,4.7);
  if(id===7||id===3||id===4)for(const s of [-1,1]){
   const a=Math.atan2(q[1]-p[1],q[0]-p[0]),u=.523*Math.sin(a)*s,v=-.523*Math.cos(a)*s;
   strip(p[0]+u,p[1]+v,q[0]+u,q[1]+v,.329,'#d8c9ad','roughTrack',-.0225,2.906)
  }
 }
}
function rush([x,z,h,a,c,phase],detail){
 if(!detail){
  for(let i=0;i<2;i++)face(x,h*.419,z,h*(2.65+phase),h,c,'rosetteGrass',a+i*1.54,1.9,1)
 }else if(h>1.13){
  for(let i=-1;i<=1;i++){
   const X=x+i*.37,Z=z+Math.cos(i+a)*.32,tip=[X+.125,h*(1.05+phase*.125),Z+.146];
   beam([X,.021,Z],tip,.017,.009,'#a2a35c','fine',3);
   beam(tip,[tip[0]+.038,tip[1]+.226,tip[2]+.039],.033,.026,'#92734a','fine',4)
  }
 }
}
function bankCap([x,z,w],detail){
 if(!detail)oval(x,-.0087,z,w*.492,w*.492,'#fff','water',24,7.722)
}
// Irregular weathered margins between path and fields. These are low,
// walk-through herbs (no hidden collision), not estate lawns. The longer
// diagonal patches follow the strip of rough growth outside the bend.
function scrub([x,z,a,width,h,c,seed],detail){
 const r=seeded(seed),ca=Math.cos(a),sa=Math.sin(a);
 if(!detail){
  for(let i=-1;i<=1;i++){
   const t=i*width*.23,dh=h*(.71+r()*.32),W=width*(.62+r()*.31);
   const X=x+t*ca+(r()-.5)*h,Z=z+t*sa+(r()-.5)*h;
   face(X,dh*.46-.04,Z,W,dh,c,'rosetteGrass',-a+(r()-.5)*1.22,W/1.52,1);
   if(h>.67){
    // A rounded group of shoots, not a cut-off rectangular hedge panel.
    const dir=a-.72+(r()-.5)*.53,dx=Math.cos(dir)*W*.44,dz=Math.sin(dir)*W*.44;
    const p=(k,H)=>[X+dx*k,H*dh-.064,Z+dz*k];
    for(let j=0;j<3;j++){
     const k=j/1.5-1,m=(j+1)/1.5-1;
     quad([p(k,0),p(m,0),p(m,.93-.71*m*m),p(k,.93-.71*k*k)],shade(c,1.153),'dfLeafBank',[j/3,0,(j+1)/3,0,(j+1)/3,1,j/3,1],[0,.87,.49])
    }
   }
  }
  plane(x,-.016,z,width*1.69,h*2.88,'#fff','lowAO',0,a)
 }else{
  for(let i=0;i<4;i++){
   const t=(r()-.5)*width,off=(r()-.5)*h*1.75,X=x+ca*t-sa*off,Z=z+sa*t+ca*off;
   const H=h*(.51+r()*.62);
   face(X,H*.46-.035,Z,1.56*H,H,shade(c,i%2?.78:1.19),'rosetteGrass',-a+PI*(r()-.5),1,1)
  }
 }
}
function fieldMargins(put){
 const r=seeded(1912749);
 const clump=(x,z,a,h)=>{
  if(onRoad(x,z,5.43)||wet(x,z,.63)||siteAt(x,z,1.64))return;
  if(bin(x,z).buildings.some(o=>Math.abs(x-o.x)<o.w*.5+1.2&&Math.abs(z-o.z)<o.d*.5+1.2))return;
  const W=2.76+r()*3.55,col=['#a7b175','#97a467','#d5bb7b','#bfd194','#b2bc83','#97b383','#c8cd81'][Math.floor(r()*7)];
  put(x,z,'scrub',[x,z,a,W,h,col,Math.floor(r()*1721132)])
 };
 for(let id=934;id<=949;id++){
  const e=streets[id],inside=id>=939&&id<=948;
  for(let side of [-1,1]){
   const verge=inside&&side>0;
   const start=e.a.links.length>2?24:0,end=e.L-(e.b.links.length>2?24:0);
   for(let t=start+r()*3;t<end;t+=2.11+r()*3.31){
    if(!verge&&r()<.28)continue;
    let q=e.point(t,side*(e.w*.5+7.22+r()*3.43));
    clump(q.x,q.z,e.angle,(.35+.47*r())*(verge?1.21:1));
    if(verge||r()<.41){
     const n=1+Math.floor(r()*3);
     for(let j=0;j<n;j++){
      const a=e.point(t+4*r(),side*(e.w*.5+12.32+r()*16.83));
      clump(a.x,a.z,e.angle+.66*(r()-.5),.51+r()*.97)
     }
    }
   }
  }
 }
 // Sinuous scrub in the old floodplain, denser bank thickets around
 // the orchard; absent on the playing field and the two paved yards.
 for(const [x,z,X,Z,spread] of [[-982,196,-947,368,25],[-806,219,-756,369,19],[-818,189,-723,334,18],
  [-917,314,-773,391,19],[-888,197,-829,315,27],[-1104,215,-1182,349,32],
  [-1366,311,-1250,389,41],[-1237,241,-1159,358,31],[-712,642,-636,793,21],
  [-920,681,-735,725,25],[-874,809,-633,788,13],[-538,512,-494,598,13],
  [-513,278,-507,399,6],[-459,277,-455,399,7],[-639,111,-613,208,9],
  [-720,117,-635,233,13],[-580,97,-586,221,11]]){
  const L=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x);
  for(let t=0;t<L;t+=2.18+r()*2.44){
   const dx=x+(X-x)*t/L+(r()-.5)*spread,dz=z+(Z-z)*t/L+(r()-.5)*spread;
   for(let j=0;j<3;j++)clump(dx+(r()-.5)*5.94,dz+(r()-.5)*5.79,a+.852*(r()-.5),.71+r()*1.14)
  }
 }
}
function free(x,z,spread=2.25){
 if(x> -471&&x< -355&&z>476&&z<662){
  const o=ovalPlan,dx=x-o.x,dz=z-o.z,c=Math.cos(o.a),s=Math.sin(o.a);
  if(Math.hypot(dx*c+dz*s,Math.max(0,Math.abs(dz*c-dx*s)-o.l))<o.r+1.75)return false
 }
 if(onRoad(x,z,4.96)||wet(x,z,.51)||siteAt(x,z,1.23))return false;
 const b=bin(x,z);
 if(b.buildings.some(q=>Math.abs(x-q.x)<q.w*.5+spread&&Math.abs(z-q.z)<q.d*.5+spread))return false;
 return !b.trees.some(q=>(q.x-x)**2+(q.z-z)**2<spread*spread)
}
function addBridgeRails(){
 for(const i of [934,583,589,590,938,949]){
  const e=streets[i];
  for(const [,w,P] of westCanals.concat([['二卯酉河',45,[[-1422.8,654.9],[-1064.8,582.8],[-683.9,588.4],[-310.2,723.5]]]])){
   for(let j=1;j<P.length;j++){
    const [x,z]=P[j-1],[X,Z]=P[j],L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L;
    const dx=x-e.a.x,dz=z-e.a.z,a=e.u*v-e.v*u;
    if(Math.abs(a)<.666)continue;
    const t=(dx*v-dz*u)/a,r=(dx*e.v-dz*e.u)/a;
    if(t<0||t>e.L||r<0||r>L)continue;
    const half=w/Math.abs(a)*.5+1.9;
    for(const s of [-1,1]){
     const off=s*(e.w*.5+e.profile.sidewalk-.164),p=e.point(t-half,off),q=e.point(t+half,off);
     edgeSolid(p.x,p.z,q.x,q.z,.111)
    }
   }
  }
 }
}
export function initWestBend(entry){
 const put=(x,z,type,info)=>(entry(x,z).westBend??=[]).push([type,info]);
 pitchMat();addBridgeRails();
 for(const [x,z,w,d,h,col] of huts){
  const out=[x,z,w,d,h,col];put(x,z,'hut',out);
  register('buildings',{x,z,w,d,h},x,z,w/2+1.42,d/2+1.42)
 }
 for(const rail of rails){
  const [x,z,X,Z]=rail;edgeSolid(x,z,X,Z,.079);put((x+X)/2,(z+Z)/2,'rail',rail)
 }
 put(ovalPlan.x,ovalPlan.z,'track',ovalPlan);
 for(let [x,z] of courts){
  put(x,z,'court',[x,z]);for(let s of [-1,1])ringAt(x,z+s*14.84,.203)
 }
 for(let [x,z,w,d] of pitches){
  put(x,z,'pitch',[x,z,w,d]);for(let s of [-1,1])for(let m of [-1,1])ringAt(x+s*w*.107,z+m*d*.5,.084)
 }
 // Field and access aprons stop north of the residential fronts.
 for(let a of [[-272,576,173,69,'#cde4d1','westTurf',-.002],[-271,534,178,6.7,'#c8c3b9','setback',-.007],
  [-906,501,128,106,'#bea687','roughTrack',-.033],[-801,522,62,44,'#c9b895','roughTrack',-.032],
  [-479,744,81,39,'#bdb9a9','setback',-.032],[-924,479,31,16,'#9e8468','roughTrack',-.028],
  [-514,330,51,148,'#8d9867','grass',-.045],[-681,458,24,28,'#b9b7a9','setback',-.029]]){
  put(a[0],a[1],'base',a)
 }
 // Grass sits below the water, road and every field. In this sector the old
 // 10 m mask classified demolished roofs as paved ground. Tile each patch
 // separately; no all-district render loop or refresh-time collision writes.
 for(const [L,N,R,S]of [[-1510,207,-1200,625],[-1200,49,-437,421],[-1200,421,-458,617],[-1200,617,-455,818],[-420,55,-192,417]]){
  for(let x=L;x<R;x+=112)for(let z=N;z<S;z+=112){
   const w=Math.min(112,R-x),d=Math.min(112,S-z),X=x+w*.5,Z=z+d*.5;
   put(X,Z,'base',[X,Z,w,d,'#c1d39c','westFallow',-.051])
  }
 }
 for(const [id,a] of pads.entries())put((a[0]+a[1]+a[3]+a[4])/4,(a[2]+a[5])/2,'crop',[a,id]);
 for(const [id,line]of lanes.entries())for(let j=1;j<line.length;j++){
  const a=line[j-1],b=line[j];put((a[0]+b[0])/2,(a[1]+b[1])/2,'lane',[a,b,id])
 }
 for(let i of [946,947,948,949]){
  const e=streets[i];
  let lo=i===946?e.L-27:i===948?18.1:i===949?e.L-84:0,hi=i===947?e.L-18.35:i===949?e.L-16.99:e.L;
  if(i===948)hi=Math.min(hi,55);
  const q=e.point((lo+hi)/2);put(q.x,q.z,'hatch',[e,lo,hi,i===948])
 }
 fieldMargins(put);
 const r=seeded(180426),plant=(x,z,h,width,kind='back')=>{
  if(!free(x,z,Math.max(2.21,width*.94)))return;
  register('trees',{x,z,r:Math.max(.089,Math.min(.19,h*.019)),u:width},x,z,1.65,1.65);
  put(x,z,'tree',[x,z,h,width,r()*PI,leaf[Math.floor(r()*leaf.length)],kind,0,h<4.7])
 };
 for(const [x,z,X,Z,step,H] of belts){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/step);
  for(let i=0;i<=n;i++){
   const a=x+(X-x)*i/n+(r()-.5)*4,b=z+(Z-z)*i/n+(r()-.5)*4,h=H*(.71+.52*r());
   plant(a,b,h,h*(.325+r()*.212))
  }
 }
 // The rectangular dark orchard west of Xintuan Road has a recognisable
 // regular grain. A second, much shorter stand is beside the north junction.
 for(const [x,z,n,m,pitch] of [[-508,268,7,17,7.91],[-516,65,9,3,7.44]]){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   if(r()<.116)continue;
   const h=3.81+2.99*r();
   plant(x+i*pitch-j*.31+r()*1.47,z+j*pitch+i*.055+r()*1.284,h,h*.474)
  }
 }
 // The outside of the fast bend carries young street trees. The original
 // per-edge placement dropped them at every short bend vertex. Walk the
 // chain as one continuous run instead, leaving junctions and shoulders clear.
 let run=23.5;
 for(let i=939;i<=949;i++){
  const e=streets[i];
  while(run<e.L){
   for(const s of [-1,1]){
    const p=e.point(run,s*(e.w*.5+3.53));
    if(!onRoad(p.x,p.z,2.53)&&!wet(p.x,p.z,1.22)&&
       !bin(p.x,p.z).trees.some(o=>(o.x-p.x)**2+(o.z-p.z)**2<23.8)&&
       !bin(p.x,p.z).buildings.some(o=>Math.abs(p.x-o.x)<o.w/2+2.31&&Math.abs(p.z-o.z)<o.d/2+2.31)){
     const h=4.03+r()*1.98;
     ringAt(p.x,p.z,.125);put(p.x,p.z,'tree',[p.x,p.z,h,h*.346,r()*PI,leaf[Math.floor(r()*leaf.length)],'setback',.035,true]);
    }
   }
   run+=9.47+r()*.98
  }
  run-=e.L;
  if(i===947)run=24.9
 }
 for(const [,w,P] of westCanals){
  for(const [x,z]of P)put(x,z,'cap',[x,z,w]);
  for(let j=1;j<P.length;j++){
   const [x,z]=P[j-1],[X,Z]=P[j],L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L;
   for(const s of [-1,1])for(let t=r()*3;t<L;t+=1.69+r()*2.47){
    const d=s*(w*.5+r()*2.56-.42),a=x+t*u-v*d,b=z+t*v+u*d;
    if(onRoad(a,b,4.71)||siteAt(a,b,1.92))continue;
    const h=.55+r()*.931;
    put(a,b,'rush',[a,b,h,r()*PI,leaf[Math.floor(r()*leaf.length)],r()]);
    if(r()<.16){const H=3.3+r()*3.91;plant(a-v*s*3,b+u*s*3,H,H*.434)}
   }
  }
 }
}
export function drawWestBend(tasks,detail){
 for(const [tag,v]of tasks){
  if(tag==='base')groundTile(v,detail);
  else if(tag==='tree'){if(!detail)livingTree(...v)}
  else if(tag==='crop')patch(...v,detail);
  else if(tag==='lane')runner(v,detail);
  else if(tag==='rush')rush(v,detail);
  else if(tag==='scrub')scrub(v,detail);
  else if(tag==='hut')hut(v,detail);
  else if(tag==='rail')fence(v,detail);
  else if(tag==='pitch')pitch(...v,detail);
  else if(tag==='court')court(...v,detail);
  else if(tag==='track'){if(!detail)track()}
  else if(tag==='hatch'){if(!detail)hatch(...v)}
  else if(tag==='cap')bankCap(v,detail)
 }
}
