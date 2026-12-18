// Details picked out from the school courtyard film and the 2023 entrance photographs.
import {PI,TAU,seeded,block,footprints} from './layout.js';
import {T,scene,sim,mats,box,plane,post,face,beam,quad,material,canvas,grain,shade} from './gfx.js';
const ivory='#fdf4e6',band='#e4bfa1',white='#fffaf2',metal='#606b6e';
export function tower(x,z,hip){
 const w=6.27,d=7.72;
 block(x,z,w,d);footprints.push({x,z,w,d,style:'main'});
 box(x,10.42,z,w,20.84,d,'#fff8ee','wall',7.44);
 box(x,.33,z,w+.06,.66,d+.07,'#9b9081');
 for(let j=1;j<=5;j++){
  const h=j*3.82+.04;
  box(x,h,z,w+.16,.17,d+.16,band);
  box(x,h+.115,z,w+.22,.083,d+.22,white,'fine');
  for(let s of [-1,1]){
   let Z=z+s*(d/2+.03);
   for(let a of [-1,1]){
    let X=x+a*.931;
    face(X,h-1.75,Z,.61,2.98,'#9caaae','glass',s>0?0:PI);
    box(X,h-3.27,Z,.78,.135,.21,ivory,'fine');
    box(X,h-.246,Z,.788,.133,.211,white,'fine');
   }
   if(j===5)face(x,h-.60,Z+.004*s,2.56,.67,'#aeb5b6','glass',s>0?0:PI);
   face(x+s*(w/2+.03),h-1.62,z,1.27,2.67,'#c2caca','glass',s*PI/2)
  }
 }
 box(x,20.1,z,w+.57,.26,d+.54,white);
 box(x,20.325,z,w+.3,.23,d+.3,band);
 box(x,21.73,z,w+.1,2.72,d+.1,'#716c61');
 for(let s of [-1,1]){
  face(x,21.77,z+s*(d/2+.078),w,2.42,'#d0dadc','glass',s>0?0:PI,1.4);
  face(x+s*(w/2+.076),21.77,z,d,2.42,'#c3cfd6','glass',s*PI/2,1.5);
  for(let j=0;j<4;j++){
   box(x+(j/3-.5)*w,21.68,z+s*d/2,.34,2.91,.36,ivory);
   box(x+s*w/2,21.68,z+(j/3-.5)*d,.36,2.91,.34,ivory)
  }
 }
 box(x,23.07,z,w+.39,.34,d+.36,band);
 hip(x,23.66,z,w+2.21,d+2.24,2.95)
}
export function rearBay(x,z,flip,levels=5){
 // Long recessed bands of windows, alternating strips and the slightly projecting central bays.
 const a=flip===1?0:PI,front=t=>z+flip*t;
 const foot=3.82;
 for(let k=-1;k<=1;k++){
  const X=x+k*5.85;
  box(X,11.73,front(.315),5.87,15.23,.69,'#fbf4ed','wall',5.6);
  for(let i=1;i<levels;i++){
   const y=.22+foot*i;
   face(X,y+2.04,front(.691),k===0?5.55:4.66,2.28,k===0?'#d6e1dd':'#afc2ce','glass',a,k===0?1.58:1);
   box(X,y+.67,front(.646),5.89,.21,.26,'#edd1b4');
   box(X,y+.812,front(.77),5.93,.11,.21,white,'fine');
   if(k===0)box(X,y+2.82,front(.699),5.65,.085,.165,metal,'fine')
  }
 }
 for(let side of [-1,1]){
  for(let i=0;i<5;i++){
   const X=x+side*(10.94+i*4.48);
   box(X,10.41,front(.16),.244,17.94,.358,ivory);
   for(let n=1;n<5;n++)box(X,n*foot+.13,front(.17),.309,.456,.379,'#efceb0','fine')
  }
  const X=x+side*10.3;
  box(X,10,front(.279),2.62,18.9,.48,ivory);
  for(let i=1;i<5;i++)face(X,i*foot+1.97,front(.537),1.42,2.18,'#cad4cf','glass',a)
 }
}
export function cornerRailing(x,z,dir){
 for(let j=0;j<4;j++){
  const y=j*3.82;
  const X=x-dir*.144,dx=3.84*dir;
  for(let k=0;k<3;k++){
   const yy=y+1.078+.224*k;
   box(X,yy,z-2.76,.064,.048,4.79,'#657576','fine');
   box(X+dx*.5,yy,z+.118,3.89,.048,.064,'#68787b','fine')
  }
  for(let k=0;k<5;k++){
   box(X,y+1.27,z-.34-k*1.15,.046,.57,.045,'#77878a','fine');
   box(X+dx*k/4,y+1.27,z+.11,.039,.57,.046,'#768586','fine')
  }
 }
}
export function knotFace(){
 if(mats.brassRound)return;
 material('brassRound',canvas(192,192,g=>{
  let a=g.createRadialGradient(66,51,3,102,98,91);
  a.addColorStop(0,'#fff5bd');a.addColorStop(.32,'#ffdc7a');a.addColorStop(.7,'#cd9137');a.addColorStop(.85,'#a55225');a.addColorStop(.93,'#e49b4b');a.addColorStop(1,'#8e3522');
  g.fillStyle=a;g.beginPath();g.arc(96,96,94,0,TAU);g.fill()
 }),{alphaTest:.41,side:T.DoubleSide,shadow:false});
}
export function lantern(x,z){
 knotFace();
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  if(Math.abs(i)+Math.abs(j)>3)continue;
  let X=x+i*.355,Y=5.85+j*.355;
  for(let s of [-1,1])face(X,Y,z+s*.14,.352,.352,'#ffebbb','brassRound',s>0?0:PI)
 }
 for(let v of [-1,1]){
  for(let j=0;j<19;j++){
   const point=t=>[x+.207*Math.sin(t*TAU/19),5.86+v*(1.68+.229*Math.cos(t*TAU/19)),z];
   beam(point(j),point(j+1),.041,.039,'#ac271f','fine',5)
  }
 }
 for(let k=-1;k<=1;k++){
  const X=x+k*.092;
  post(X,z,3.56,.501,.038,'#b63326','fine',6);
  post(X,z,4.06,.062,.043,'#db9945','fine',6)
 }
}
// A single small flock moving well above the foliage. Independent of camera motion.
let flight;
const random=seeded(44109),birds=[];
export function makeBirds(){
 const g=new T.BufferGeometry(),n=13;
 const positions=new T.BufferAttribute(new Float32Array(n*6*3*3),3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',positions);
 flight=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x354550,fog:true}));
 flight.frustumCulled=false;flight.name='swifts';scene.add(flight);
 for(let i=0;i<n;i++){
  const home=i<5?[-88,-60]:i<9?[3,-191]:[-277,-81];
  birds.push({x:home[0]+random()*12,z:home[1]+random()*9,h:16+random()*9,s:.27+random()*.15,a:random()*TAU,b:random()*TAU,r:17+random()*27,f:.124+random()*.092})
 }
}
export function fly(t){
 if(!flight)return;
 flight.visible=!sim.night&&sim.season!==3;if(!flight.visible)return;
 let ix=0,attr=flight.geometry.attributes.position;
 for(let p of birds){
  let a=t*p.f+p.a,dx=Math.cos(a),dz=Math.sin(a),x=p.x+dz*p.r,z=p.z-dx*p.r*.77;
  let y=p.h+Math.sin(a*1.89+p.b)*2.24,wing=.214+.51*Math.sin(t*13.68+p.b)*(.56+.44*Math.cos(a*4));
  const v=(u,h,f)=>[x+(u*dz+f*dx)*p.s,y+h*p.s,z+(-u*dx+f*dz)*p.s];
  const tri=(A,B,C)=>{for(let q of [A,B,C])attr.setXYZ(ix++,...q)};
  for(let s of [-1,1]){
   tri(v(s*.061,0,-.41),v(0,.045,.52),v(s*.168,-.034,.1));
   tri(v(.05*s,.02,.25),v(s*.524,.212,.29),v(s*.15,-.017,-.28));
   tri(v(s*.524,.212,.29),v(s,wing,-.19),v(.15*s,-.017,-.28));
  }
 }
 attr.needsUpdate=true
}
