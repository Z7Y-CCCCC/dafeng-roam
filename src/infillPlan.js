// Only public exterior outlines, selected and delta-encoded offline in
// research/civic/roofs. They never participate in the tenancy directory.
import data from './skylineRoofs.json';
import satData from './satBlocks.json';
export function footprint(record,i){
 const [dm,k]=record,outline=[];
 let X=0,Z=0,L=Infinity,R=-Infinity,N=Infinity,S=-Infinity,twice=0;
 for(let j=2;j<record.length;j+=2){
  const x=(X+=record[j])/10,z=(Z+=record[j+1])/10;
  L=Math.min(L,x);R=Math.max(R,x);N=Math.min(N,z);S=Math.max(S,z);
  outline.push([x,z])
 }
 for(let j=0;j<outline.length;j++){
  const a=outline[j],b=outline[(j+1)%outline.length];twice+=a[0]*b[1]-a[1]*b[0]
 }
 if(twice>0)outline.reverse(); // outward-facing quads in X,Z
 return {x:(L+R)/2,z:(N+S)/2,w:R-L,d:S-N,h:dm*.1,k,i,infill:true,outline}
}
export const infillBlocks=data.map((q,i)=>footprint(q,20000+i));
export const satReplacedIds=new Set(satData.replaced||[]);
export const satBlocks=(satData.roofs||[]).map((q,i)=>({...footprint(q,40000+i),sat:true}));
