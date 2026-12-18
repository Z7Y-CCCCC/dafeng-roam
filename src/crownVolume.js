// Every bough branches again into smaller sprays with one common root.
// The winter drawing and both summer atlases meet the arm at uv(.5,.228).
// No camera-facing cards: all sprigs have fixed, irregular spacings in world
// space. One indexed batch per existing leaf material and streaming cell.
import {T,mats,shade,attachBatch} from './gfx.js';
function flush(parent,items){
 let count=0;
 for(const q of items)count+=q.sprays;
 const P=new Float32Array(12*count),N=new Float32Array(12*count),C=new Float32Array(12*count);
 const U=new Float32Array(8*count),I=count>16383?new Uint32Array(count*6):new Uint16Array(count*6);
 let v=0,j=0;
 for(const s of items){
  const {x,y,z,w,h,a,tilt,phase,lean,sprays,color}=s;
  for(let b=0;b<sprays;b++){
   const k=Math.sin((b+1)*1.404+phase*3.117),low=b>0,other=b===2;
   const az=a+(other?-2.063:low?1.118:0)+k*.268;
   const rot=az+(low?.413:.19)*phase+(other?.182:-.172);
   const phi=tilt*(low?.27:.69)+(low?.766+.176*k:0);
   const W=w*(sprays===1?1:low?.628+.068*k:.736+.078*k);
   const H=h*(sprays===1?1:low?.625-.063*k:.862-.062*k);
   const gain=(low?.953:1.038)+.121*k;
   const ca=Math.cos(az),sa=Math.sin(az),ct=Math.cos(phi),st=Math.sin(phi);
   const cr=Math.cos(rot-az),sr=Math.sin(rot-az),flip=k>.035;
   const base=v;
   for(const upper of [0,1])for(const u of [-1,1]){
    const f=upper-.228;
    const roll=k*(u*f-.228);
    const L=W*(u*.5+.046*roll),Y=H*f,D=W*.061*roll;
    const A=cr*L-sr*D,B=sr*L+cr*D;
    const du=3*v,dv=2*v++;
    P[du]=x+ca*A+sa*(st*Y+ct*B);
    P[du+1]=y+ct*Y-st*B+lean*u*.663;
    P[du+2]=z-sa*A+ca*(st*Y+ct*B);
    const side=cr*u,axis=.771+sr*u;
    N[du]=ca*side+sa*(st*f+ct*axis);
    N[du+1]=ct*f-st*axis;
    N[du+2]=-sa*side+ca*(st*f+ct*axis);
    const g=gain*(.867+.268*upper+.067*k*u);
    C[du]=color[0]*g;C[du+1]=color[1]*g;C[du+2]=color[2]*g;
    U[dv]=((flip?-u:u)+1)*.5;U[dv+1]=upper
   }
   I[j++]=base;I[j++]=base+1;I[j++]=base+3;
   I[j++]=base;I[j++]=base+3;I[j++]=base+2
  }
 }
 const g=new T.BufferGeometry(),m=mats[items[0].mat];
 for(const [a,b,d] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(a,new T.BufferAttribute(b,d));
 g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();
 const mesh=new T.Mesh(g,m);mesh.name='living crowns · '+m.name;
 mesh.castShadow=m.userData.shadow;mesh.receiveShadow=m.userData.receive;
 parent.add(mesh)
}
export function fan(x,y,z,w,h,a,tilt,c,mat,lean=0,anchor=null,light=false){
 const t=h*.272*Math.sin(tilt),phase=Math.sin(a*2.713+w*.641+h*1.997);
 const start=anchor||[x-Math.sin(a)*t,y-h*.272*Math.cos(tilt),z-Math.cos(a)*t];
 const sprays=light?1:3;
 attachBatch('crown:'+mat,{x:start[0],y:start[1],z:start[2],w,h,a,tilt,phase,lean,sprays,color:shade(c,1),mat},flush);
 return start
}
