// Yuhong East Road: the small municipal kindergarten opposite the canal is
// neither Primary School No. 1 farther west nor Yifu on Xingfu East Road.
// Public exterior only. See research/civic/hengdaEdges/README.md.
import {box,beam,post,plane,face,quad} from './gfx.js';
import {PI} from './layout.js';

const mint='#a2c6b7',glaze='#506463',metal='#465457',ash='#d7ddd2';
function windowRow(x,y,z,width,h,n){
 box(x,y,z,width,h,.112,'#405353');
 face(x,y,z-.064,width-.133,h-.136,'#8dacad','screenGlass',PI);
 for(let j=0;j<=n;j++)box(x+(j/n-.5)*(width-.059),y,z-.085,.054,h,.058,metal,'fine');
 box(x,y-.331*h,z-.079,width,.057,.076,glaze,'fine')
}
function roundBay(x,f,w,top){
 const n=11,z=f+.051;
 const P=(i,y)=>[x+(.5-i/n)*w,y,z-Math.sin(i*PI/n)*1.354];
 for(let j=0;j<n;j++){
  const band=(a,b,c)=>quad([P(j,a),P(j+1,a),P(j+1,b),P(j,b)],c,'two');
  band(.035,1.111,ash);band(1.111,3.097,glaze);band(3.097,4.737,ash);
  band(4.737,6.74,'#475d60');band(6.74,top,ash);band(top,top+.164,'#8faaa1');
  for(const y of [1.147,4.772]){
   beam(P(j,y),P(j,y+1.946),.036,.036,'#303935','fine',5);
   beam(P(j,y+.495),P(j+1,y+.495),.034,.034,'#313e3c','fine',5)
  }
  quad([P(j,top+.156),P(j+1,top+.156),[x,top+.156,z]],'#cbd2cc','two')
 }
}
// Coarse roof 2236 formerly generated a beige apartment house with a tiled
// red hip. Retain its registered footprint; replace only this exterior.
export function schoolRoof(b,detail){
 const {x,z,w,d}=b,f=z-d*.5;
 if(detail){
  for(let i=0;i<=7;i++)for(const side of [-1,1]){
   const X=x+side*(w/2+.047),Z=f+3.46+i*7.12;
   for(const y of [1.96,5.69])face(X,y,Z,3.86,1.937,'#526664','solid',side*PI*.5);
   box(X,3.95,Z+2.183,.146,7.8,.21,ash,'fine')
  }
  return
 }
 box(x,3.964,z,w,7.943,d,'#cee0d6');
 box(x,7.915,z,w+.316,.31,d+.33,'#a0bcb1');
 box(x,8.157,z,w+.284,.112,d+.332,ash);
 box(x-1.226,4.126,f-.232,20.375,8.289,.672,mint);
 box(x-1.46,3.14,f-.631,8.153,6.24,.245,'#657972');
 box(x-1.46,5.05,f-.921,6.634,3.119,.454,'#4a635d');
 windowRow(x-1.49,1.633,f-.915,6.446,3.19,6);
 box(x-1.46,6.785,f-.82,8.38,1.078,1.03,'#acccbf');
 for(let q of [-1,1]){
  box(x-1.46+q*4.17,3.854,f-.778,.343,7.702,1.161,'#739e90');
  for(const j of [0,1])windowRow(x-1.46+q*(4.943+1.29*j),5.812,f-.63,.677,1.711,1)
 }
 roundBay(x-11.564,f-.32,6.885,7.713);
 roundBay(x+9.283,f-.45,8.779,8.832);
 // Light steel roof over the low rounded building. The triangulated end
 // stays open to the sky. Roof and supports are present in the far layer.
 const C=x-1.233,w2=10.71,front=f-.836,back=f+26.4;
 const P=(q,Z)=>[C+w2*q,12.753-Math.abs(q)*1.121,Z];
 for(const s of [-1,1]){
  quad([P(s,front),P(0,front),P(0,back),P(s,back)],'#cacfc6','two');
  for(let j=0;j<=15;j++){
   const a=P(s*j/15,front),b=P(s*j/15,back);
   beam(a,b,.075,.075,'#5b6866','fine',5)
  }
  for(let i=0;i<5;i++){
   const v=front+i*(back-front)/4;
   const a=P(s,v),b=P(0,v);
   beam(a,b,.128,.128,metal,'solid',6);
   box(a[0],9.6,v,.217,4.146,.237,metal);
   beam([a[0],10.793,v],P(s*.773,v),.061,.061,metal,'fine',5)
  }
 }
 for(const y of [1.678,5.564])for(let j=0;j<6;j++){
  const X=x+(j-2.5)*5.47;
  face(X,y,z+d*.5+.05,3.422,1.721,'#617575','solid')
 }
 plane(x,.009,z,w+4,d+3,'#d8d1c7','walk',4.43)
}
