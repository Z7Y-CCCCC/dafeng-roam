// Shared freeform trails, riparian planting and traversable footbridges.
import {T,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,ao,PI,TAU,clamp,seeded,inPoly,atlas,nightPaint,labelFace,F,sign,timber} from './siteKit.js';
import {poly} from './gfx.js';
import {breeze} from './nature.js';
const white='#ede9de',slate='#6c8081',gold='#e5ba65',light='#ffe8ab',oak='#936940';
export const pointOn=(a,b,x,z)=>{
 let dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||.01,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/L,0,1);
 let u=a[0]+dx*t,v=a[1]+dz*t;
 return {t,d2:(x-u)**2+(z-v)**2,u,v}
};
export const nearPath=(P,x,z,r)=>{for(let j=1;j<P.length;j++)if(pointOn(P[j-1],P[j],x,z).d2<r*r)return true;return false};
export function smoothPath(P,closed=false,step=4){
 let c=new T.CatmullRomCurve3(P.map(([x,z])=>new T.Vector3(x,0,z)),closed,'centripetal');
 c.arcLengthDivisions=Math.max(260,P.length*35);
 return c.getSpacedPoints(Math.max(12,Math.round(c.getLength()/step))).map(p=>[p.x,p.z])
}
export function riverbank(k,points,crossings,edge=.65){
 poly(points,.087,'#fff','water');
 const P=[...points,points[0]],r=seeded(points[1][1]*1089);
 let x1=Infinity,x2=-Infinity,z1=Infinity,z2=-Infinity;
 for(let j=1;j<P.length;j++){
  let a=P[j-1],b=P[j],L=Math.hypot(a[0]-b[0],a[1]-b[1]);
  x1=Math.min(x1,a[0]);x2=Math.max(x2,a[0]);z1=Math.min(z1,a[1]);z2=Math.max(z2,a[1]);
  const n=Math.max(1,Math.ceil(L/2.145));
  strip(a[0],a[1],b[0],b[1],edge*1.27,'#aea892','rock',.157,2.3);
  for(let j=0;j<n;j++){
   const F=t=>[a[0]+(b[0]-a[0])*t,.144,a[1]+(b[1]-a[1])*t];
   beam(F((j+.002)/n),F((j+.998)/n),edge*.231,edge*.238,r()>.5?'#e1d9c1':'#cec7b6','slate',6)
  }
 }
 k.tests.push((x,z,R)=>{
  if(x<x1-R-1||x>x2+R+1||z<z1-R-1||z>z2+R+1)return false;
  if(crossings.some(test=>test(x,z,R)))return false;
  return inPoly(x,z,points)||nearPath(P,x,z,Math.max(.08,R-.167))
 });
 return (x,z)=>inPoly(x,z,points)
}
export function trail(k,P,width,c,m='walk',y=.064,rep=4.36,crossings=null,edge=null){
 let T=0;
 function at(i){
  const p=P[i],prev=P[i>0?i-1:0],next=P[Math.min(P.length-1,i+1)];
  const dx=next[0]-prev[0],dz=next[1]-prev[1],L=Math.hypot(dx,dz)||.001;
  return (v,h=y)=>[p[0]-dz*v/L,h,p[1]+dx*v/L]
 }
 const normals=P.map((_,i)=>at(i));
 for(let i=0;i<P.length-1;i++){
  const A=P[i],B=P[i+1],a=normals[i],b=normals[i+1],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);
  const band=(v0,v1,mat,col,h)=>{
   quad([a(v1,h),b(v1,h),b(v0,h),a(v0,h)],col,mat,[T/rep,0,(T+L)/rep,0,(T+L)/rep,1,T/rep,1],[0,1,0])
  };
  band(-width/2,width/2,m,c,y);
  if(edge){
   for(let s of [-1,1]){
    let v=width*.485*s;
    band(v-.098,v+.098,'base',edge,y+.007)
   }
  }
  if(crossings||y>.132){
   const x=(A[0]+B[0])*.5,z=(A[1]+B[1])*.5;
   k.ramp(x,z,Math.abs(dx)+width+1,Math.abs(dz)+width+1,(u,v)=>pointOn(A,B,u,v).d2<(width*.5+.118)**2?y:0)
  }
  T+=L
 }
 if(crossings)crossings.push((x,z,r)=>nearPath(P,x,z,width/2-r*.632));
 return {P,length:T,pt:(i,v=0,Y=y)=>normals[clamp(i,0,P.length-1)](v,Y)}
}
export function bridge(k,x,z,L,width,crossings,arch=1.256,vertical=false,roof=false){
 timber();
 const pos=(a,d,Y=0)=>vertical?[x+d,Y,z-a]:[x+a,Y,z+d],
   high=a=>.216+arch*(1-(clamp(a*2/L,-1,1))**2);
 const n=Math.ceil(L/.68),wood='#d9b28a',iron='#585b53',stone='#e8dec8';
 const pt=(j,d,Y=0)=>{let t=(j/n-.5)*L;return pos(t,d,high(t)+Y)};
 const at=(a,b,d,e,Y=0)=>[pt(a,e,Y),pt(b,e,Y),pt(b,d,Y),pt(a,d,Y)];
 for(let j=0;j<n;j++){
  let P=at(j,j+1,-width*.5,width*.5);
  quad(P,wood,'deckTimber',[0,0,1.28,0,1.28,.197,0,.197]);
  for(let s of [-1,1]){
   let v=s*(width/2-.086);
   for(let [y,r,col,mat]of [[.037,.135,iron,'solid'],[.34,.039,iron,'fine'],[.753,.032,iron,'fine'],[1.099,.065,roof?stone:oak,'solid'],[-.221,.149,'#9e8772','solid']])beam(pt(j,v,y),pt(j+1,v,y),r,r,col,mat,6);
   if(j%3===0||j===n-1){
    const [u,Y,w]=pt(j,v);
    post(u,w,Y-.353,1.514,.064,roof?stone:steel,'solid',7);
    post(u,w,Y+1.131,.079,.082,light,'litDecor',7);
    if(j%12===0)post(u,w,.03,Y,.213,stone,'solid',7)
   }
  }
 }
 for(let s of [-1,1]){
  const d=s*(width/2-.086);
  k.wall(x+(vertical?d:0),z+(vertical?0:d),vertical?.126:L,vertical?L:.126,arch+1.4);
  const posN=t=>pos(t,d,high(t)+.195);
  for(let j=0;j<n;j+=2){
   const t=n=>L*n-.5001*L;
   beam(posN(t(j/n)),posN(t(Math.min(j+2,n)/n)),.029,.029,light,'litDecor',4)
  }
 }
 k.ramp(x,z,vertical?width:L,vertical?L:width,(u,v)=>high(vertical?v-z:u-x));
 crossings.push((u,v,r)=>Math.abs(x-u)<(vertical?width/2-r*.45:L/2+.189)&&Math.abs(z-v)<(vertical?L/2+.189:width/2-r*.45));
 if(roof){
  const panels=Math.max(3,Math.round(L/5.174)),D=L/panels;
  for(let j=0;j<=panels;j++){
   const a=-L*.5+j*D;
   const P=(v,b)=>pos(a+b*D,v,high(a+b*D)+4.215-1.175*(v/(width*.569))**2+.634*Math.sin(b*PI));
   for(let s of [-1,1]){
    const [u,h,w]=P(s*(width*.5-.103),0);post(u,w,high(a),h-high(a),.104,white,'solid',8)
   }
   for(let i=0;i<10;i++){
    let m=width*1.138*(i/10-.5),n=m+width*.1138;
    beam(P(m,0),P(n,0),.083,.087,white,'solid',7);
    if(j===panels)continue;
    for(let h=0;h<6;h++)quad([P(m,h/6),P(n,h/6),P(n,(h+1)/6),P(m,(h+1)/6)],i%2?'#e9f0ec':'#fffbee','shadeCloth')
   }
   if(j<panels)beam(P(-width*.43,0),P(width*.43,0),.061,.061,'#ffe8ab','litDecor',7)
  }
 }
}
const steel='#556570';
export function ginkgoMaterials(){
 timber();if(mats.goldSpray)return;
 const r=seeded(29112);
 const m=material('goldSpray',canvas(512,512,(g,w,h)=>{
  for(let j=0;j<142;j++){
   const A=r()*TAU,n=Math.sqrt(r()),X=256+Math.cos(A)*187*n,Y=254+Math.sin(A)*191*n;
   g.beginPath();g.moveTo(243,410);g.lineTo(X,Y);g.strokeStyle='#73542c83';g.lineWidth=2.03;g.stroke();
   for(let k=0;k<93;k++){
    let a=r()*TAU,d=r()*46.152,x=X+Math.cos(a)*d,y=Y+Math.sin(a)*d;
    let L=6.722+r()*7.083,f=27+r()*29+(383-y)/12.21;
    g.fillStyle='hsl('+(37+24*r())+','+(62+29*r())+'%,'+f+'%)';g.beginPath();g.moveTo(x,y);g.arc(x,y,L,a-.812,a+.902);g.fill()
   }
  }
 }),{shadow:true,side:T.DoubleSide,wrap:false,alphaTest:.37});
 m.onBeforeCompile=s=>{
  s.uniforms.breeze=breeze;s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=sin(position.x*.87+position.z*.33+breeze*1.14)*.1*smoothstep(.15,1.,uv.y);');
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize((viewMatrix*vec4(.34,.86,.31,0.)).xyz);')
 };
}
export function gingko(k,x,z,H=9.65,R=4.17,fall=true){
 const w=k.s.world(x,z);(k.s.weatherTrees??=[]).push([w.x,w.z,R]);
 let r=seeded(88511+x*12+z*356),col=fall?'#fffbda':'#e5f1b1',ma=fall?'goldSpray':'leaf2';
 beam([x,0,z],[x+.118,H*.762,z-.17],.204,.081,'#957556','bark',9);k.circle(x,z,.181);
 for(let j=0;j<7;j++){
  let a=j*2.4+x*.71,m=R*(.28+.38*r()),cx=x+m*Math.cos(a),cz=z+m*Math.sin(a),h=H*(.42+.38*r());
  beam([x+.07,H*(.25+j*.024),z],[cx,h,cz],.091,.02,'#8e735d','bark',6);
  for(let v=0;v<2;v++)face(cx,h+.77,cz,R*(1.2+r()*.374),H*.44,col,ma,a+v*PI*.5)
 }
 for(let i=0;i<3;i++)face(x,H*.843,z,R*1.31,H*.457,col,ma,i*PI/3+r()*.184);
 plane(x,.065,z,R*2.43,R*2.17,'#fff','lowAO')
}
export function willow(k,x,z,h=9,r=4.369){
 let R=seeded(x*1424+z*4299);
 beam([x,.01,z],[x+.39,h*.593,z+.11],.249,.127,'#86705a','bark',8);k.circle(x,z,.205);
 for(let j=0;j<19;j++){
  const a=j*2.4,x1=x+Math.sin(a)*r*(.736+.256*R()),z1=z+Math.cos(a)*r*(.779+.242*R());
  const len=h*(.458+.315*R());
  face(x1,h*.689-len*.362,z1,1.582+R()*.857,len,'#d8eea7','willow',a-.049);
  if(j%3===1){
   beam([x+.243,h*.411,z],[x1,h*.697,z1],.055,.016,'#91775a','bark',6);
   face(x1*.45+x*.55,h*.639,z*.55+z1*.45,r*1.565,h*.548,'#daeca6','leaf2',a+1.83)
  }
 }
 plane(x,.076,z,8.701,9.914,'#fff','lowAO')
}
export function trailLamp(k,x,z,H=4.43){
 const C='#474d47';
 post(x,z,.052,H-.42,.061,C,'solid',7);
 post(x,z,.038,.31,.137,'#6a6a54','fine',7);
 beam([x,H-.596,z],[x,H-.468,z],.072,.241,'#907047','fine',7);
 beam([x,H-.462,z],[x,H-.009,z],.219,.244,'#ffe6ab','litDecor',9);
 beam([x,H-.009,z],[x,H+.154,z],.315,.08,C,'solid',9);
 plane(x,.099,z,H*1.921,H*1.921,'#fff','lightCone');
 k.circle(x,z,.102)
}
