// Clearance on the pavement directly in front of surveyed lettering.
// This is a pruning rule for the synthetic row, not evidence for an extra
// tree. The measured facade, ground point and physical tree well never move.
import signs from './civicData.json';
const cells=new Map(),dir={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]};
const key=(x,z)=>Math.floor(x/24)*16384+Math.floor(z/24);
for(const s of signs){
 if(!s.proof||s.vertical||s.local||s.y<2.45||s.y>8.3)continue;
 const [u,v]=dir[s.side],x=s.fx+s.depth*u,z=s.fz+s.depth*v;
 const w=Math.min(s.w*.5+1.56,s.height*.362*s.name.length+2.61,10.34);
 const row={x,z,u,v,w,base:Math.min(4.19,s.y+s.height*.419),upper:s.y>4.8};
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const k=key(x+24*i,z+24*j);
  let list=cells.get(k);if(!list)cells.set(k,list=[]);list.push(row)
 }
}
export function shopPruning(x,z){
 const list=cells.get(key(x,z));if(!list)return null;
 let height=0,upper=false;
 for(const b of list){
  const dx=x-b.x,dz=z-b.z,d=dx*b.u+dz*b.v;
  if(d>.08&&d<3.89&&Math.abs(dx*b.v-dz*b.u)<b.w){
   height=Math.max(height,b.base);upper||=b.upper
  }
 }
 return height?{height,spread:upper?.737:1}:null
}
