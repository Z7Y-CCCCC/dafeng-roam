// Original in-game identities. Visual vocabulary: off-white mall soffits,
// individual letter signs, wood/metal jambs, fluted restaurant screens and
// recessed showcases as seen in the Dafeng opening-day photo sequence.
import {T,material,grain,seeded,F,TAU,mats} from './siteKit.js';
const first=['#573828','#172c39','#eeeae3','#cfb9a2','#214740','#45758c','#c29660','#782927','#e6cfbd','#464435','#243341','#955939','#70394b'];
const second=['#392a25','#2b383e','#57473e','#F0EBDE','#483629','#D3813B','#24625B','#182B2E','#295F51','#293B3C','#788183','#BA5431','#DAA58E'];
const slogans=['FINE JEWELLERY','TIME & OPTICS','FASHION','COTTON  &  LINEN','BOOKS & STATIONERY','TOYS & CRAFTS','TEA  &  CAKE','FOOD & SNACKS','FLOWERS','COFFEE','RECORDS','BAKERY','FRAGRANCES'];
const shelf=['#543827','#324754','#554038','#927d66','#563f31','#48656b','#a4643b','#743624','#496553','#3f4235','#2c3e4e','#b37545','#653442'];
const dyes=['#eadfbc','#d8966e','#815343','#f4efdb','#acb9b0','#4d7e73','#8b4242','#e0b65d','#5b7587','#9c7169','#b55c3b'];
export const identity=(i,c)=>(i%5===1||i%5===2)?second[c]:first[c];
function brush(g){
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const E=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()};
 const L=(a,c,w=1)=>{g.beginPath();g.strokeStyle=c;g.lineWidth=w;for(const p of a)g.lineTo(...p);g.stroke()};
 const G=(x,y,X,Y,...s)=>{const q=g.createLinearGradient(x,y,X,Y);s.forEach((c,j)=>q.addColorStop(j/(s.length-1),c));return q};
 const T=(s,x,y,w,h,c,b=600,f=F)=>{g.font=b+' '+h+'px '+f;g.fillStyle=c;g.fillText(s,x,y,w)};
 return {R,E,L,G,T}
}
export function paintedName(g,w,h,name,id,c){
 const {R,E,L,G,T}=brush(g),seed=seeded(2389+id*19),t=identity(id,c),light=parseInt(t.slice(1,3),16)>192&&parseInt(t.slice(3,5),16)>148;
 const fg=light?'#372c26':id%3?'#fff6db':'#f9dd94',gold=light?'#97652d':'#e2b772';
 R(0,0,w,h,t);R(0,0,w,h,G(0,0,0,h,'#090d1426','#fcf5d70f','#0d101529'));
 if([3,4,7,9,11].includes(c)){
  for(let j=0;j<53;j++)R(j*w/53,0,2.05,h,'rgba(12,8,4,'+(.065+seed()*.12)+')')
 }else if(id%2===0){
  for(let j=0;j<4;j++){R(j*w/4,0,1.33,h,'#12121a2a');R(j*w/4+1.5,0,1,h,'#ece4cf1b')}
 }
 const style=id%4,kai='"KaiTi","STKaiti",'+F,ff=c===7||c===4||c===11||c===0?kai:F;
 const logox=style===1?108:style===2?486:118,y=h*(style===0?.437:.49);
 g.save();g.shadowColor=light?'#08070051':'#ffdc847e';g.shadowBlur=light?3:7;g.shadowOffsetY=1;
 if(style===0){
  T([...name].join(' '),w*.5,y,w*.68,53,fg,700,ff);
  T(slogans[c].split('').join(' '),w*.5,h*.819,w*.67,14,gold,500,'Arial')
 }else if(style===3){
  T(name,w*.386,y,w*.47,56,fg,800,ff);R(w*.646,27,1.7,h-54,gold);
  T(slogans[c],w*.792,h*.426,w*.231,17,fg,600,'Georgia');
  T(['精 选','匠 心','慢 时 光','生 活 美 学'][c%4],w*.792,h*.662,w*.203,15,gold)
 }else{
  E(logox,h*.49,35,35,gold);E(logox,h*.49,32.5,32.5,t);
  T(name[0],logox,h*.477,55,39,fg,500,kai);
  let x=style===1?350:239;
  T(name,x,h*.42,w*.51,53,fg,id%3?800:500,ff);
  T(slogans[c].split('').join(' '),x,h*.785,w*.47,13,gold,500,'Arial')
 }
 g.restore();
 R(0,h-5,w,1.6,'#130f0c66');R(0,h-3,w,1.5,'#ffffff76');grain(g,w,h,7,seed)
}
export function attract(m,gain=.275){
 // Artwork in a backlit lightbox should not go charcoal when the roof
 // occludes the directional sun. Keep the time-of-day illumination pass.
 if(!m?.map||!m.emissive)return;
 m.emissiveMap=m.map;m.emissive.setRGB(1,.96,.891);m.emissiveIntensity=gain;m.needsUpdate=true
}
export function showcase(category,g,w,h){
 const {R,E,L,G,T}=brush(g),r=seeded(31493+category*773),pick=arr=>arr[~~(r()*arr.length)];
 const c=category,base=shelf[c],isBespoke=c<2||c===8||c===12;
 const glass=c<2||[4,6,9,12].includes(c),count=isBespoke?2:c===2||c===3?1:3;
 R(0,0,w,h,base);
 const level=h/count;
 for(let j=0;j<count;j++){
  const y=level*j;
  R(0,y,w,level,G(0,y,0,y+level,'#251f1b','#625345',base,'#281c17'));
  R(0,y,w,level,G(0,y,0,y+level,'#ffdc90b9','#f6d99a23','#35271a59'));
  const pieces=isBespoke?6:c===4?25:c===2||c===3?8:11;
  for(let i=0;i<pieces;i++){
   const x=16+(w-32)*(i+.5)/pieces,H=y+level-12,ink=pick(dyes);
   E(x,H,(w*.46-13)/pieces,4,'#190f0ab3');
   if(c===0||c===1){
    const h=45+r()*29;
    R(x-28,H-h,56,h,'#29292a');E(x,H-h,28,7,'#575049');
    R(x-32,H-8,64,8,'#131618');R(x-32,H-10,64,2.8,'#d6ae67');
    if(c===0){
     g.beginPath();g.strokeStyle='#f8c661';g.lineWidth=3.2;g.moveTo(x-19,H-h+1);g.bezierCurveTo(x-14,H-h*.53,x+4,H-h*.1,x+19,H-h+1);g.stroke();
     E(x,H-h*.445,4.9,7,'#fbdd83');E(x-1,H-h*.47,2,3,'#fff9e0')
    }else{
     R(x-7,H-h-2,14,h-5,i%3?'#956549':'#c2bcae');
     E(x,H-h*.586,17,17,'#dac79d');E(x,H-h*.586,14,14,i%2?'#374955':'#ede4d2');
     L([[x+6,H-h*.58-5],[x,H-h*.586],[x-8,H-h*.586-3]],i%2?'#efddc1':'#2c3136',1.8)
    }
   }else if(c===2||c===3){
    const Y=y+43;R(x-1,Y-18,2,23,'#d6bc91');
    L([[x-24,Y+17],[x,Y],[x+24,Y+17],[x-24,Y+17]],'#ba8d55',3);
    R(x-17,Y+16,34,135+r()*30,ink);R(x-25,Y+19,7.7,102,ink);R(x+17,Y+19,7.7,101,ink);
    R(x-12,Y+16,5,124,'#ffffff21');R(x+8,Y+16,6,128,'#14182126');R(x,Y+17,2,113,'#ffffff52')
   }else if(c===4){
    const Y=H-36-r()*28;R(x-7,Y,15,H-Y,ink);R(x-6,Y+4,1,H-Y-5,'#221e175e');
    R(x-4,Y+6,8,9,'#f9edda96');R(x-5,H-8,11,1.5,'#dbccae')
   }else if(c===8){
    for(let k=-3;k<=3;k++){
     const Y=H-33-38*r();L([[x,H-9],[x+k*6,Y]],'#506c44',2);
     E(x+k*6,Y,9,8,pick(['#f8d3b3','#e39d8d','#f6f3d2','#e395b6']));E(x+k*6-2,Y-1,3.5,3,'#f9c26f')
    }
    R(x-16,H-21,32,21,'#c39272')
   }else if(c===11||c===7){
    for(let k=0;k<3;k++)E(x,H-11-k*9,18+r()*6,8.3,pick(['#c67938','#efae4b','#d09959']));
    E(x,H-29,15,3.3,'#eec38c');R(x-23,H-4,46,4,'#e6d1b1')
   }else if(c===10){
    R(x-21,H-42,42,42,ink);E(x,H-21,16,16,'#25262a');E(x,H-21,6,6,'#e4b665');E(x,H-21,1.6,1.6,'#25262a');
    L([[x-10,H-29],[x-6,H-33],[x-2,H-34]],'#ffffff77',1.1)
   }else if(c===5){
    R(x-15,H-42,32,42,ink);R(x-13,H-40,26,35,'#30332b66');E(x,H-23,10,11,'#f2cf7886');E(x,H-23,3,3,'#f3e5bf')
   }else{
    const ht=24+r()*(c===12?43:18);R(x-11,H-ht,22,ht,ink);R(x-6,H-ht-6,12,6,'#b29c72');R(x-9,H-ht+6,18,ht*.49,'#f5e8cb');
    R(x-9,H-ht+2,2,ht-3,'#fff6e89f')
   }
  }
  R(0,y+level-8,w,8,'#866344');R(0,y+level-9,w,2.7,'#edcea1');
  if(glass)R(0,y,w,level,G(0,y,w,y+level,'#daf4fa0c','#f3f9f823','#c3dae908'))
 }
 for(let s of [0,w-6])R(s,0,6,h,'#b3906b');grain(g,w,h,9,r)
}
export function retailLight(){
 if(mats.coveLamp)return;
 const m=material('coveLamp',null,{shadow:false,side:T.DoubleSide});
 const before=m.onBeforeCompile;
 m.customProgramCacheKey=()=> 'recessed-led-v1';
 m.onBeforeCompile=(s,r)=>{
  before.call(m,s,r);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=outgoingLight*.24+diffuseColor.rgb*1.66;
   #include <opaque_fragment>`)
 };
 const glass=material('frontPane',null,{shadow:false,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.134});
 glass.customProgramCacheKey=()=> 'interior-low-iron-v2';
 glass.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 gEye,gPos,gN;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec3 C=cameraPosition-modelMatrix[3].xyz;
   gEye=vec3(dot(C,modelMatrix[0].xyz),C.y,dot(C,modelMatrix[2].xyz));gPos=transformed;gN=normal;`);
  s.fragmentShader='varying vec3 gEye,gPos,gN;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 ray=normalize(gPos-gEye);
   vec3 R=reflect(ray,normalize(gN));
   float grazing=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
   vec2 pt=gPos.xz+R.xz*min(24.,2.61/max(.081,R.y));
   float lamp=length(mod(pt+vec2(1.053,1.72),vec2(5.34,4.29))-vec2(2.67,2.145));
   float splash=smoothstep(.056,.19,R.y)*exp(-lamp*6.1);
   outgoingLight=outgoingLight*.63+vec3(.193,.218,.242)+vec3(1.86,1.59,1.08)*splash;
   diffuseColor.a=clamp(.098+.19*grazing+.385*splash,.084,.54);
   #include <opaque_fragment>`)
 }
}

