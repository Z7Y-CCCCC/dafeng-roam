import {PI,TAU,seeded,rand,choose,block,disk,slope,footprints,trees,hedges,collisions} from './layout.js';
import {T,scene,mats,material,texture,canvas,grain,shade,box,plane,face,beam,post,quad,ao,oval,strip,textMat} from './gfx.js';

import {campusBays} from './facadePaint.js';
const stone='#f5f1e6',iron='#5d6768';
export function detailsInit(){
 const r=seeded(3490);
 // Sixteen separate bays. The top shadow, sill, curtains and grille stay in scale at eye level.
 material('bays',campusBays(),{wrap:false,shadow:false});
 material('porchDoors',canvas(768,384,(g,w,h)=>{
  const windows=g.createLinearGradient(0,0,0,h);
  windows.addColorStop(0,'#395163');windows.addColorStop(.37,'#678597');windows.addColorStop(.52,'#465e68');windows.addColorStop(1,'#293a44');
  g.fillStyle=windows;g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++){
   g.fillStyle=j%2?'#97b6c52e':'#bbc6ca18';g.fillRect(j*128+6,74,118,302)
  }
  g.fillStyle='#397e96';g.fillRect(0,204,w,22);g.font='12px "Microsoft YaHei"';g.textAlign='center';g.fillStyle='#d2e4e3';
  for(let i=0;i<6;i++)g.fillText('大 丰 高 级 中 学',64+128*i,220);
  g.fillStyle='#b2bfc0';for(let j=0;j<=6;j++)g.fillRect(Math.min(j*128,w-7),0,7,384);
  for(let y of [0,64,375])g.fillRect(0,y,w,9);
  for(let j=0;j<3;j++)for(let s of [-1,1]){
   g.fillStyle='#cedbd8';g.fillRect(128+j*256+14*s,165,4,87);
   g.fillStyle='#c8a953';g.fillRect(128+j*256+13*s,165,6,7);g.fillRect(128+j*256+13*s,246,6,7)
  }
 }),{wrap:false,shadow:false,side:T.DoubleSide});
 material('spindle',canvas(96,256,(g,w,h)=>{
  const grad=g.createLinearGradient(10,0,86,0);grad.addColorStop(0,'#a49e98');grad.addColorStop(.36,'#fffef5');grad.addColorStop(.62,'#f1eee8');grad.addColorStop(1,'#9f9990');
  g.fillStyle=grad;
  for(let y=0;y<256;y++){
   let k=y/256,r=12+11*Math.exp(-Math.pow((k-.68)/.2,2))+3*Math.cos(k*TAU);
   if(y<18||y>231)r=31;if(y===25||y===218||y===42||y===211)r=25;
   g.fillRect(48-r,y,r*2,1);
  }
 }),{side:T.DoubleSide,alphaTest:.37,shadow:false});
 material('plinthStone',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#aaa7a0';g.fillRect(0,0,w,h);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   g.fillStyle=['#ada7a0','#a59f9c','#aaa7a0','#bbb3ad'][~~(r()*4)];g.fillRect(i*171+1,j*128+1,169,126)
  }
  grain(g,w,h,27,r)
 }),{shadow:true});
 material('board',canvas(768,384,(g,w,h)=>{
  g.fillStyle='#f7f0e0';g.fillRect(0,0,w,h);
  g.fillStyle='#285f61';g.fillRect(0,0,w,80);g.fillStyle='#fff9e4';g.textAlign='center';g.font='bold 40px "KaiTi",serif';g.fillText('明德至善    求实创新',384,54);
  for(let j=0;j<3;j++){
   let x=26+j*247;
   g.fillStyle=['#b8d5d1','#e7ce9f','#d7b4ad'][j];g.fillRect(x,102,221,105);
   g.fillStyle=['#326456','#855e35','#995147'][j];
   for(let i=0;i<4;i++){
    let a=x+16+i*49,b=184;g.beginPath();g.moveTo(a,b);g.lineTo(a+30,b-18-i*8);g.lineTo(a+59,b);g.closePath();g.fill()
   }
   g.fillStyle='#40535a';g.font='bold 20px "Microsoft YaHei"';g.fillText(['校园风光','书香校园','社团剪影'][j],x+110,242);
   for(let i=0;i<6;i++){g.fillStyle='#9c9d91';g.fillRect(x,265+13*i,202+r()*19,3)}
  }
 }),{shadow:false,wrap:false});
}
export function bay(x,y,z,w,h,c,a){
 const i=~~(rand()*16),u=(i%4)/4,v=1-(Math.floor(i/4)+1)/4,k=.25;
 let du=.001,dv=.0018,xr=w/2*Math.cos(a),zr=-w/2*Math.sin(a);
 const lo=y-h/2,hi=y+h/2;
 quad([[x-xr,lo,z-zr],[x+xr,lo,z+zr],[x+xr,hi,z+zr],[x-xr,hi,z-zr]],c,'bays',[u+du,v+dv,u+k-du,v+dv,u+k-du,v+k-dv,u+du,v+k-dv])
}
export function balustrade(x1,y1,z1,x2,y2,z2){
 const len=Math.hypot(x2-x1,z2-z1),n=Math.round(len/.34),cnt=Math.max(1,Math.ceil(len/3.8));
 for(let j=0;j<=cnt;j++){
  const t=j/cnt,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t,z=z1+(z2-z1)*t;
  box(x,y+.535,z,.207,1.07,.207,stone);box(x,y+1.05,z,.274,.115,.274,'#fffdf2','fine');
  box(x,y+.115,z,.26,.245,.26,'#dedbd0','fine');
 }
 for(let y of [.128,.978])beam([x1,y1+y,z1],[x2,y2+y,z2],.096,.096,stone,'solid',7);
 quad([[x1,y1+.164,z1],[x2,y2+.164,z2],[x2,y2+.91,z2],[x1,y1+.91,z1]],'#fff','spindle',[0,0,n,0,n,1,0,1])
}
export function porch(x,z,w=6.8){
 box(x,1.86,z+.16,w+.38,3.58,.265,'#d5d2bf');
 face(x,1.845,z+.315,w,3.27,'#f3f7fb','porchDoors');
 box(x,3.72,z+.84,w+1.25,.232,1.88,'#eee9df');
 box(x,3.562,z+.935,w+.97,.09,1.63,'#b7a28c','fine');
 box(x,.085,z+.77,w+1.28,.168,1.52,'#bab8b2');
 for(let s of [-1,1]){
  let X=x+s*(w/2+.24);box(X,1.84,z+.3,.34,3.68,.62,stone);block(X,z+.28,.42,.65)
 }
 block(x,z+.15,w+.3,.49,3.8);
}
export function gallery(x,z,w,levels,fh){
 // Open inner verandas: concrete piers, a recessed window line and charcoal metal railings.
 const n=Math.floor(w/4.62),span=w-1.5,len=span/n;
 for(let j=0;j<=n;j++){
  const X=x-span*.5+j*len;
  box(X,levels*fh*.5,z-1.95,.459,levels*fh,.48,'#fbf7ed');
  box(X,.32,z-1.95,.56,.65,.6,'#ada69e');
  block(X,z-1.95,.56,.62)
 }
 plane(x,.041,z-.89,w,2.44,'#fff','walk',4.7);
 for(let i=1;i<=levels;i++){
  const y=.22+i*fh;
  box(x,y-.12,z-1.12,w,.25,2.42,'#f0d8bf');
  box(x,y+.044,z-2.29,w+.08,.16,.21,'#f5e8d6','fine');
  if(i===levels)continue;
  box(x,y+.558,z-2.06,w,.94,.16,'#ded0ba');
  box(x,y+1.08,z-2.14,w,.067,.106,'#475d61','fine');
  box(x,y+.74,z-2.175,w,.055,.055,'#6c7e81','fine');
  for(let j=0;j<n*7;j++)box(x-span/2+j*len/7,y+.58,z-2.186,.048,1.0,.06,'#697e84','fine')
 }
}
export function frontHall(x,z,deck,depth){
 const F=z+depth;
 // Upper portico. The two side panels are new illustrations for the game.
 material('foyerFloor',canvas(512,512,(g,w,h)=>{
  const rng=seeded(1776);
  g.fillStyle='#686d69';g.fillRect(0,0,w,h);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   let v=158+~~(rng()*14);g.fillStyle='rgb('+v+','+(v+1)+','+(v-2)+')';
   g.fillRect(i*w/6+.7,j*h/6+.7,w/6-1.4,h/6-1.4)
  }
  grain(g,w,h,27,rng)
 }),{shadow:false,emissive:0x111316});
 material('foyerPost',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#9e8076';g.fillRect(0,0,w,h);grain(g,w,h,37);
  g.fillStyle='#795d52';for(let i=0;i<3;i++)g.fillRect(0,i*h/3,w,1)
 }),{shadow:false});
 for(let s of [-1,1]){
  material('foyerPoster'+s,canvas(1280,438,(g,w,h)=>{
   const sky=g.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,s===1?'#ecf4eb':'#e9f2fa');sky.addColorStop(1,'#fff8e5');g.fillStyle=sky;g.fillRect(0,0,w,h);
   g.fillStyle=s===1?'#da9e5b':'#edb060';g.beginPath();g.arc(907,133,81,0,TAU);g.fill();
   for(let j=0;j<3;j++){
    g.fillStyle=['#bdcfb5','#789a84','#497672'][j];g.beginPath();g.moveTo(0,h);
    for(let u=0;u<w+12;u+=8)g.lineTo(u,316+32*j+Math.sin(u*.011+j)*22+Math.cos(u*.033+j)*10);
    g.lineTo(w,h);g.fill()
   }
   const building=(x,y,W,l)=>{
    const H=31*l;g.fillStyle='#f8e7c6';g.fillRect(x,y-H,W,H);
    g.fillStyle='#9a4936';g.beginPath();g.moveTo(x-12,y-H);g.lineTo(x+28,y-H-25);g.lineTo(x+W-27,y-H-25);g.lineTo(x+W+12,y-H);g.fill();
    for(let j=0;j<l;j++)for(let k=0;k<Math.floor(W/34);k++){
     g.fillStyle='#466871';g.fillRect(x+8+k*34,y-H+9+j*31,21,15)
    }
   };
   if(s===1){building(635,351,238,3);building(851,355,244,4);building(1064,361,205,3)}
   else{building(748,355,266,2);building(986,348,209,3)}
   g.fillStyle='#28615f';g.font='bold 89px KaiTi, STKaiti, serif';g.fillText(s===1?'明 德 至 善':'大 气 和 谐',76,157);
   g.font='35px "Microsoft YaHei",sans-serif';g.fillStyle='#527876';g.fillText(s===1?'江苏省大丰高级中学   ·   1938':'勤奋   自主   合作   进取',80,236);
   g.fillStyle='#beb08a';g.fillRect(80,188,433,3);grain(g,w,h,4)
  }),{wrap:false,flat:true,shadow:false})
 }
 // Upper-level floor is optional so that the original passage below stays open.
 slope(x,z+depth/2,27.1,depth+.12,deck,true);
 slope(x,z-4.15,18.06,8.46,deck,true);
 plane(x,deck+.063,z+depth/2,26.97,depth+.13,'#fff','foyerFloor',4.8);
 plane(x,deck+.064,z-4.16,18.1,8.42,'#e6ebef','foyerFloor',4.8);
 for(let s of [-1,1]){
  let X=x+s*13.49;
  balustrade(X,deck,z,X,deck,F);
  block(X,z+depth*.5,.2,depth,deck+1.17,deck-.02);
  let px=x+s*5.76;
  box(px,deck+1.80,z+2.38,.72,3.63,.82,'#f5f4f2','foyerPost',1.88);
  box(px,deck+.21,z+2.38,.79,.39,.91,'#71605b','fine');
  box(px,deck+3.39,z+2.38,.88,.16,.99,'#d4c0a5','fine');
  block(px,z+2.38,.80,.9,deck+3.76,deck);
  box(x+s*8.947,deck+.21,z-4.16,.117,.33,8.28,'#54535a','fine');
  box(x+s*8.933,deck+1.981,z-4.12,.122,2.025,5.89,'#9e8759','fine');
  face(x+s*8.858,deck+1.981,z-4.12,5.764,1.895,'#fff','foyerPoster'+s,-s*PI*.5);
  face(x+s*7.11,deck+1.78,z-8.35,3.44,3.12,'#dcebf3','glass');
  for(let i=0;i<3;i++){
   let X=x+s*3.9,Z=z-6.32+i*3.6;
   box(X,deck+3.43,Z,1.44,.104,.38,'#c6c4b9','fine');
   box(X,deck+3.37,Z,1.33,.025,.317,'#fff7df','glow')
  }
 }
 block(x,z-8.31,18,.34,deck+3.62,deck);
 box(x,deck+1.75,z-8.29,10.72,3.55,.22,'#a1a69b');
 face(x,deck+1.79,z-8.168,10.63,3.4,'#e1e6eb','porchDoors');
 for(let i=0;i<3;i++)box(x,deck+3.52,z-7.67+i*3.79,18,.27,.4,'#e0ded1');
 box(x,deck+3.604,z-4.13,17.98,.19,8.44,'#e9e3dc');
 textMat('terraceSchool','江苏省大丰高级中学',{w:1430,h:144,size:116,fg:'#fff6df',bg:'#ac302b'});
 box(x,deck-.375,F+.021,7.61,.767,.215,'#ac3931','fine');
 face(x,deck-.378,F+.139,7.52,.741,'#fff','terraceSchool');
 box(x,deck+3.67,z+1.84,25.6,.422,4.16,stone);
 box(x,deck+3.86,z+3.98,25.72,.14,.18,'#c6ad87');
 box(x,deck+3.96,z+3.97,19.21,1.26,.34,'#383032');
 face(x,deck+3.975,z+4.17,18.85,1.08,'#fff','led');
 balustrade(x-9.08,deck,F,x+9.08,deck,F);
 block(x,F,18.3,.21,deck+1.2,deck-.2);
 for(let i=0;i<5;i++){
  const Z=z-1.8-i*4.69;
  box(x,deck-.436,Z,17.65,.15,.37,'#b4b3ad','fine');
  for(let s of [-1,1]){
   box(x+s*4.73,deck-.548,Z,.79,.11,.51,'#f3efe2','glow');
   if(i%2)continue;
   box(x+s*8.83,1.82,Z,.22,2.63,3.35,'#b8b6a9');
   face(x+s*8.694,1.83,Z,3.19,2.31,'#e8ebef','porchDoors',-s*PI/2)
  }
 }
}
export function flagRail(x,z){
 const y=.54;
 for(let s of [-1,1]){
  balustrade(x+2.52*s,y,z-1.19,x+2.52*s,y,z+1.19);
  for(let t of [-1,1])balustrade(x+.78*t,y,z+1.18*s,x+2.52*t,y,z+1.18*s)
 }
}
function bulletin(x,z,w=5.15,a=0){
 const side=Math.abs(a)>.5,sx=Math.sin(a),sz=Math.cos(a),metal='#435e63';
 for(let s of [-1,1]){
  let X=x+sz*s*(w*.5-.22),Z=z-sx*s*(w*.5-.22);post(X,Z,.052,2.55,.08,metal);
  box(X,.18,Z,.29,.36,.29,'#b9b4ad')
 }
 box(x,1.53,z,side?.17:w,1.76,side?w:.17,metal);
 face(x+sx*.094,1.53,z+sz*.094,w-.16,1.602,'#f7f7ef','board',a);
 box(x,2.55,z,side?.79:w+.39,.142,side?w+.39:.79,'#426261');
 block(x,z,side?.25:w,side?w:.25,2.5)
}
export function setting(){
 for(let x of [-67,-61.5,-56])bulletin(x,-116.91);
 for(let x of [52.19,57.73,70.98,76.52,82.06,87.60])bulletin(x,-116.95);
 for(let z of [-208,-214,-220])bulletin(-30.6,z,5.2,PI/2);
 for(let s of [-1,1]){
  // Handrails, a pair of planted setbacks and the two open lanes at the gate.
  for(let X of [s*8.48,s*14.56]){
   for(let i=0;i<4;i++){
    let Z=2.12+i*1.92;
    box(X,.54,Z,.086,.95,.094,'#edf0e9');box(X,1.027,Z,.105,.07,.116,'#e6e9e5');
    box(X,.97,Z,.105,.061,.106,'#d74e3d','fine');box(X,.117,Z,.256,.127,.57,'#d5d4cc');
    if(i===3)continue;
    for(let h of [.25,.923])box(X,h,Z+.96,.086,.073,1.92,'#f3f4ee');
    for(let n=1;n<8;n++)box(X,.58,Z+n*.24,.046,.67,.047,'#fafbf7','fine')
   }
   block(X,5.0,.107,6,1.062,-1,'rail')
  }
 }
}
export function ambientOcclusion(){
 // Static, soft contact shadows on paving and lawns. No screen-space postprocess.
 const size=2048,bounds=544,s=size/bounds,X=x=>(x+390)*s,Z=z=>(z+414)*s;
 const cv=canvas(size,size,(g,w,h)=>{
  g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
  function fade(x,z,rx,rz,str){
   g.save();g.translate(X(x),Z(z));g.scale(rx*s,rz*s);
   const grad=g.createRadialGradient(0,0,.06,0,0,1);
   grad.addColorStop(0,'rgba(18,26,33,'+str+')');grad.addColorStop(.52,'rgba(22,35,39,'+(str*.53)+')');grad.addColorStop(1,'rgba(30,40,48,0)');
   g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
  }
  for(let v of footprints){
   let {x,z,w,d}=v,r=v.style==='pass'?2.4:5.0;
   for(let i=0;i<14;i++){
    const f=i/14*r;
    g.fillStyle='rgba(16,28,40,.035)';g.fillRect(X(x-w/2-f),Z(z-d/2-f),s*(w+2*f),s*(d+2*f))
   }
  }
  for(let [x,z,w,d]of hedges)fade(x,z,w*.65+.37,d*.68+.35,.55);
  for(let [x,z,r]of trees){fade(x,z,r*1.49,r*1.53,.22);fade(x,z,.97,.97,.46)}
  for(let v of collisions){
   if(v.r||v.a>46||v.b>45||v.base>.5)continue;
   if(v.a<.5&&v.b<.5){fade(v.x,v.z,.76,.76,.51);continue}
   if(v.a>6&&v.b>4)continue;
   if(v.a+v.b<25)fade(v.x,v.z,v.a*1.31+.67,v.b*1.36+.7,.49)
  }
  for(let s0 of [-1,1])for(let i=0;i<=60;i++)fade(s0*16.96,-i*.81,.568,1.13,.16)
 });
 const oc=texture(cv,false);oc.flipY=false;oc.colorSpace=T.NoColorSpace;oc.needsUpdate=true;
 for(let key of ['grass','street','plaza','pinkPave','walk','slate','base','brick','court','track','wall','solid','fine','bark','hedge','two','bays','lodgeLime','lodgeCourse','lodgePane']){
  const m=mats[key];if(!m)continue;
  const prev=m.onBeforeCompile,key0=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key0+'|campus-occlusion-v2';
  m.onBeforeCompile=(shader,renderer)=>{
   prev.call(m,shader,renderer);
   shader.uniforms.occlusion={value:oc};
   shader.vertexShader='varying vec3 gPos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngPos=(modelMatrix*vec4(transformed,1.)).xyz;');
   shader.fragmentShader='uniform sampler2D occlusion;varying vec3 gPos;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 ocUv=(gPos.xz+vec2(390.,414.))/544.; if (gPos.y<2.7 && max(abs(ocUv.x-.5),abs(ocUv.y-.5))<.5) {float contact=texture2D(occlusion,ocUv).r;diffuseColor.rgb *= mix(vec3(.14,.22,.31),vec3(1.),mix(contact*contact,1.,smoothstep(.0,2.7,gPos.y)));}');
  };m.needsUpdate=true
 }
}
