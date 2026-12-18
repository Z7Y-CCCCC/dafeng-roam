// Height is in metres relative to the main campus. Keep all authored floor
// levels, stair treads, bridge deck offsets and body poses local to the ground.
// Convert to absolute height once, at the boundary to the renderer.
import grid from './terrainGrid.json';
const [x0,z0]=grid.origin,step=grid.step/3;
const W=(grid.width-1)*3+1,H=(grid.height-1)*3+1;
const Y=new Float32Array(W*H);
const cubic=(a,b,c,d,t)=>b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)));
function prepare(){
 const raw=atob(grid.mm),n=grid.width,m=grid.height;
 if(raw.length!==n*m*2||step!==8)throw Error('Invalid terrain field');
 const mm=new Float32Array(n*m);
 for(let k=0;k<mm.length;k++)mm[k]=((raw.charCodeAt(k*2)|raw.charCodeAt(k*2+1)<<8)<<16>>16)*.001;
 // Separable C1 interpolation: subdivide only to support the grading
 // constraints. The actual source is a one arc-second coastal DTM.
 const tmp=new Float32Array(W*m);
 for(let j=0;j<m;j++)for(let i=0;i<W;i++){
  const u=(i/3)|0,k=j*n+u;
  tmp[j*W+i]=cubic(mm[u?k-1:k],mm[k],mm[u<n-1?k+1:k],mm[u<n-2?k+2:j*n+n-1],i%3/3)
 }
 for(let j=0;j<H;j++){
  const v=(j/3)|0,b=v*W,a=Math.max(0,b-W),c=Math.min(b+W,(m-1)*W),d=Math.min(b+W*2,(m-1)*W);
  for(let i=0;i<W;i++)Y[j*W+i]=cubic(tmp[a+i],tmp[b+i],tmp[c+i],tmp[d+i],j%3/3)
 }
 // Each pad is tied to its own filtered median, not a shared zero. The
 // narrow 24 m gap between the two neighbouring plots has room for one
 // spline knot on either side. The rest blends over 120 m, even at corners.
 const pads=Object.entries(grid.pads),graded=new Uint8Array(W*H);
 for(const [,[l,t,r,b]] of pads){
  const band=120;
  const i1=Math.floor((l-x0-band-24)/step),i2=Math.ceil((r-x0+band+24)/step);
  const j1=Math.floor((t-z0-band-24)/step),j2=Math.ceil((b-z0+band+24)/step);
  for(let j=j1;j<=j2;j++)for(let i=i1;i<=i2;i++){
   const x=x0+step*i,z=z0+step*j;
   const k=j*W+i;
   if(graded[k])continue;
   graded[k]=1;
   let weight=0,level=0;
   for(const [key,[L,T,R,B,q]] of pads){
    const a=key==='xq'?10:17,c=key==='jf'?10:17;
    const dx=Math.max(0,L-a-x,x-R-c),dz=Math.max(0,T-17-z,z-B-17);
    if(dx>=band||dz>=band)continue;
    if(!dx&&!dz){level=q*.001;weight=Infinity;break}
    const s=Math.min(1,Math.sqrt(dx*dx+dz*dz)/band);
    const w=(1-s)*(1-s)*(1+2*s)/(s*s*(3-2*s));
    level+=w*q*.001;weight+=w
   }
   if(weight===Infinity)Y[k]=level;
   else if(weight>0)Y[k]=(Y[k]+level)/(1+weight)
  }
 }
}
prepare();
function row(k,t){return cubic(Y[k-1],Y[k],Y[k+1],Y[k+2],t)}
export function terrainY(x,z){
 const u=Math.min(W-3,Math.max(1,(x-x0)/step)),v=Math.min(H-3,Math.max(1,(z-z0)/step));
 const i=u|0,j=v|0,k=i+j*W,t=u-i;
 return cubic(row(k-W,t),row(k,t),row(k+W,t),row(k+W*2,t),v-j)
}
export function terrainPitch(x,z,yaw){
 const dx=Math.sin(yaw),dz=-Math.cos(yaw);
 return Math.atan2(terrainY(x+dx,z+dz)-terrainY(x-dx,z-dz),2)
}
export function terrainRoll(x,z,yaw){
 const dx=Math.cos(yaw),dz=Math.sin(yaw);
 return Math.atan2(terrainY(x+dx,z+dz)-terrainY(x-dx,z-dz),2)
}
