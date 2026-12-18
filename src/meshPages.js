import {terrainY} from './terrain.js';
// Temporary streaming buffers. Each page is a single backing store, used only
// by the CPU collector. A stalled tile and a nested template may coexist; a
// page is returned only after its exact live ranges have been copied out.
import {BufferAttribute} from 'three';

const bins=[[],[],[],[]],maxFree=[160,80,32,16]; // at most 3.4 MiB retained
function page(bin){
 const free=bins[bin];
 if(free.length)return free.pop();
 const size=32<<(bin*2),buf=new ArrayBuffer(size*52);
 return {bin,size,used:0,count:0,next:null,
  pos:new Float32Array(buf,0,size*3),col:new Float32Array(buf,size*12,size*3),
  nor:new Float32Array(buf,size*24,size*3),uv:new Float32Array(buf,size*36,size*2),
  idx:new Uint32Array(buf,size*44,size*2)}
}
export function newStreamBatch(m){
 const first=page(0);
 return {m,first,page:first,vertices:0,indices:0}
}
export function emitStream(b,P,c,cols,n,uv,scale,color,grading){
 const count=P.length,off=b.vertices;
 let a=b.page;
 if(a.used+count>a.size){
  a.next=page(Math.min(a.bin+1,bins.length-1));a=b.page=a.next
 }
 const pos=a.pos,col=a.col,nor=a.nor,tex=a.uv,idx=a.idx,multi=Array.isArray(n[0]);
 let v=a.used*3,u=a.used*2;
 for(let j=0;j<count;j++){
  const q=P[j],cc=cols?color(cols[j]):c,nn=multi?n[j]:n;
  let y=q[1];
  if(grading){
   // Keep the sill, windows and roof level. Extend the foundation skirt
   // to the actual ground at each corner instead of tilting the building.
   const base=grading.base;
   if(base===null||y<=.09)y+=terrainY(q[0],q[2]);
   else if(y>=.32)y+=base;
   else y+=base+(terrainY(q[0],q[2])-base)*(.32-y)/.23
  }
  pos[v]=q[0];pos[v+1]=y;pos[v+2]=q[2];
  col[v]=cc[0]*scale;col[v+1]=cc[1]*scale;col[v+2]=cc[2]*scale;
  nor[v]=nn[0];nor[v+1]=nn[1];nor[v+2]=nn[2];
  tex[u]=uv[2*j];tex[u+1]=uv[2*j+1];v+=3;u+=2
 }
 let i=a.count;
 idx[i++]=off;idx[i++]=off+1;idx[i++]=off+2;
 if(count===4){idx[i++]=off;idx[i++]=off+2;idx[i++]=off+3}
 b.indices+=i-a.count;b.vertices+=count;a.used+=count;a.count=i
}
export function commitStream(g,b){
 const n=b.vertices,store=new ArrayBuffer(n*44);
 const pos=new Float32Array(store,0,n*3),col=new Float32Array(store,n*12,n*3);
 const nor=new Float32Array(store,n*24,n*3),uv=new Float32Array(store,n*36,n*2);
 // WebGL reserves 0xffff as the primitive restart marker.
 const idx=n>65535?new Uint32Array(b.indices):new Uint16Array(b.indices);
 let v=0,i=0,a=b.first;
 while(a){
  const triples=a.used*3;
  pos.set(a.pos.subarray(0,triples),v*3);col.set(a.col.subarray(0,triples),v*3);
  nor.set(a.nor.subarray(0,triples),v*3);uv.set(a.uv.subarray(0,a.used*2),v*2);
  idx.set(a.idx.subarray(0,a.count),i);
  v+=a.used;i+=a.count;
  const next=a.next,pool=bins[a.bin];
  a.used=a.count=0;a.next=null;
  if(pool.length<maxFree[a.bin])pool.push(a);
  a=next
 }
 b.first=b.page=null;
 g.setAttribute('position',new BufferAttribute(pos,3));g.setAttribute('color',new BufferAttribute(col,3));
 g.setAttribute('normal',new BufferAttribute(nor,3));g.setAttribute('uv',new BufferAttribute(uv,2));
 g.setIndex(new BufferAttribute(idx,1))
}
