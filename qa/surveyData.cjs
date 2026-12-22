'use strict';
// Desktop geometry smoke test. Requires only the project and esbuild, not
// research inputs, a GPU or a network connection. Run from either tree.
const esbuild=require('esbuild');
const program=`
import {surveyBlocks as roofs,surveyRemovals as old} from './src/frontageSurveyPlan.js';
import {D,blocks,bin,collisionCity,onRoad,wet,siteAt} from './src/town.js';
const assert=(ok,what)=>{if(!ok)throw Error(what)};
const mapped=new Map(D.roofOutlines.map(([i,o])=>[o,i]));
assert(roofs.length>0&&old.size>0,'empty replacement layer');
assert(!blocks.some(b=>old.has(b.i)&&!b.verifiedCivic),'removed mass still present');
const locations=new Set();
let samples=0,gate=0;
for(const b of roofs){
 const {x,z,w,d,h,i,outline:p}=b,idx=mapped.get(p);
 assert(b.infill&&b.survey&&p.length>=3&&h>3&&Number.isFinite(x+z+w+d+h),'invalid outline '+i);
 assert(idx!=null&&D.buildings[idx][4]===h,'2D footprint mismatch '+i);
 const probe=z+.00001,spans=[];
 for(let a=0;a<p.length;a++){
  const [u,v]=p[a],[r,s]=p[(a+1)%p.length];
  if((v>probe)!==(s>probe))spans.push(u+(r-u)*(probe-v)/(s-v));
 }
 spans.sort((a,b)=>a-b);
 assert(bin(x,z).buildings.includes(b)&&spans.length>=2&&collisionCity((spans[0]+spans[1])/2,probe,.3),'not solid '+i);
 if(spans.length===4&&spans[2]-spans[1]>1.2)
  assert(!collisionCity((spans[1]+spans[2])/2,probe,.3),'courtyard incorrectly sealed '+i);
 assert(!siteAt(x,z,2),'entered a public site '+i);
 const key=x+','+z;
 assert(!locations.has(key),'duplicate geometry '+key);locations.add(key);
 if(x>=3192&&x<=3255&&z>80&&z<158)gate++;
 let area=0;
 for(let j=0;j<p.length;j++){
  const [a,c]=p[j],[u,v]=p[(j+1)%p.length],n=Math.ceil(Math.hypot(a-u,c-v)/.45);
  area+=a*v-u*c;
  assert(n>0,'zero edge '+i);
  for(let k=0;k<n;k++){
   const X=a+(u-a)*k/n,Z=c+(v-c)*k/n;
   assert(!onRoad(X,Z,1.5)&&!wet(X,Z,1.6),'road or water penetration '+i);
   assert(bin(X,Z).buildings.includes(b),'dropped collision bin '+i);
   samples++;
  }
 }
 assert(area<0,'inward wall winding '+i);
}
assert(gate===9,'gate court missing');
console.log(JSON.stringify({added:roofs.length,replaced:old.size,gate,samples,map:D.buildings.length,outlines:D.roofOutlines.length}));
`;
const code=esbuild.buildSync({stdin:{contents:program,resolveDir:process.cwd()},bundle:true,platform:'node',format:'iife',write:false,define:{__PERSONAL__:'false'}}).outputFiles[0].text;
new Function(code)();
