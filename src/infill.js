// Grounded street shells, not replacement shopfronts. The same polygon
// is used for roofs, navigation collision, map paint and distant silhouettes.
import {seeded} from './layout.js';
import {poly,quad,beam,shade,normal} from './gfx.js';
import {planar} from './streetLife.js';
const tones=['#e4decd','#dfd6c8','#dbdbd3','#d9ddd8','#ddc6ae','#d8d5c7','#eadfcf'];
const ridges=['#605e56','#7e6555','#804e40','#615f5b','#81574a','#555b5f'];
// Only well-conditioned four-sided footprints admit this hipped roof.
// Reject concavities and strong tapers rather than extruding an overhang
// or a ridge past the footprint of a neighbouring building.
function hipOK(p){
 if(p.length!==4)return false;
 for(let i=0;i<4;i++){
  const a=p[i],b=p[(i+1)%4],c=p[(i+2)%4];
  const x=b[0]-a[0],z=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1];
  if(x*v-z*u>=-.868*Math.hypot(x,z)*Math.hypot(u,v))return false
 }
 return true
}
function edgeRoof(p,h,c){
 let long=0,L=0;
 for(let i=0;i<4;i++){
  const a=p[i],b=p[(i+1)%4],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(d>L){L=d;long=i}
 }
 const [a,b,d,e]=[0,1,2,3].map(n=>p[(long+n)%4]),rise=Math.min(2.43,Math.hypot(a[0]-e[0],a[1]-e[1])*.187);
 const low=([x,z])=>[x,h,z],ridge=(a,b,u)=>[(a[0]+b[0])*.5+u*(d[0]-e[0]),h+rise,(a[1]+b[1])*.5+u*(d[1]-e[1])];
 const A=ridge(a,e,.124),B=ridge(b,d,-.124);
 for(const P of [[low(a),low(b),B,A],[low(d),low(e),A,B],[low(e),low(a),A],[low(b),low(d),B]]){
  if(normal(...P)[1]<0)P.reverse();
  quad(P,c,'tile',P.flatMap(([x,y,z])=>[(x+z)*.241,(y-h)*.523]))
 }
 beam(A,B,.103,.103,shade(c,1.16),'fine',5)
}
export function shellOnRing(b,detail){
 const {i,k,h,outline:p}=b,n=p.length,r=seeded(i*449+87),steel=k===3;
 const plaster=steel?'#d5d9db':tones[i%tones.length];
 const high=h>17,base=steel?.83:.62;
 const pitched=!steel&&!high&&Math.min(b.w,b.d)<24&&i%6!==0&&hipOK(p);
 const roof=steel?['#637e8c','#668fa5','#9ca8b2','#81939c'][i%4]:pitched?ridges[i%ridges.length]:'#a6a295';
 if(!detail){
  if(pitched)edgeRoof(p,h,roof);
  else poly(p,h+.01,roof,steel?'roofTin':'fine',4.1)
 }
 for(let j=0;j<n;j++){
  const [x,z]=p[j],[X,Z]=p[(j+1)%n],w=Math.hypot(X-x,Z-z);
  if(w<.03)continue;
  const c=(X-x)/w,s=(Z-z)/w,angle=-Math.atan2(s,c);
  const M=planar((x+X)*.5,(z+Z)*.5,angle),{P,B,F}=M;
  const gable=(!steel&&w<Math.max(b.w,b.d)*.54&&w<19);
  const variant=steel?3:gable?5:high?1:i%3===1?4:0;
  const floors=Math.max(1,Math.round((h-base)/(steel?5.73:3.15)));
  if(!detail){
   const wall=(y,Y,C,mat,u,v)=>{
    const off=variant===5?0:(i%6)/6,t=(j%5)/6;
    quad([[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z]],C,mat,[off,t,off+u,t,off+u,t+v,off,t+v],[-s,0,c])
   };
   wall(-.101,base,steel?'#989c98':'#948d7e','fine',w/3.5,.261);
   if(w<1.9)wall(base,h,plaster,'fine',w/3.4,h/3.4);
   else wall(base,h,shade(plaster,.94+r()*.074),'tenement'+variant,variant===5?1:Math.max(1,Math.round(w/(steel?6.1:3.49)))/6,floors/6);
   B(0,h-.019,.029,w+.09,.178,.256,steel?'#777e81':'#d4cfc2');
   if(steel||high)B(0,base,.028,w+.02,.077,.134,'#c2c1b5');
   continue
  }
  if(w<1.02)continue;
  const a=w*.5;
  const depth=Math.min(2.27,1.02+h*.046);
  quad([P(-a,.007,.01),P(a,.007,.01),P(a+.13,.007,depth),P(-a-.13,.007,depth)],'#fff','wallFoot');
  if(steel){
   if(w>=15){
    const N=Math.max(1,Math.floor(w/17.2));
    for(let f=0;f<N;f++){
     const u=(f+.5)*w/N-a;
     B(u,2.26,.04,5.25,4.52,.125,'#5a6569');
     F(u,2.233,.116,4.91,4.37,'#a3afb2','roofTin');
     B(u,4.631,.55,5.72,.113,1.16,'#748287')
    }
   }
   continue
  }
  if(!gable&&w>7){
   const U=Math.floor(w/12)*.51;
   B(U,1.282,.063,1.944,2.56,.149,'#a19f94');
   F(U,1.219,.158,1.542,2.47,'#58696c','screenGlass');
   B(U,1.219,.184,.047,2.47,.053,'#4e504c');
   B(U,2.614,.337,2.561,.153,.817,'#c9c6b9');
   B(U,.094,.348,2.34,.194,.782,'#9d9d96')
  }
  if(w>3.82){
   const u=a-.326;
   beam(P(u,.16,.094),P(u,h-.03,.094),.049,.049,'#b4b1a7','fine',5);
   for(let m=0;m<floors;m+=2)B(u,.927+m*3.08,.092,.147,.062,.144,'#8a8a81')
  }
 }
}
