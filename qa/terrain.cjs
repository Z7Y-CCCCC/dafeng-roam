// CPU-only tests of the actual game projection, cut surfaces and bridge slope.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {buildSync}=require('esbuild');
const cwd=path.join(__dirname,'../src');
const grid=require('../src/terrainGrid.json'),city=require('../src/district.json');
function bundle(name){
 const {outputFiles}=buildSync({entryPoints:[path.join(cwd,name)],bundle:true,write:false,platform:'node',format:'cjs'});
 const m={exports:{}};new Function('module','require','exports',outputFiles[0].text)(m,require,m.exports);
 return m.exports
}
const {terrainY:Y,terrainPitch,terrainRoll}=bundle('terrain.js');
const {bridgeLift,roadPitch,roadRoll}=bundle('defengGrade.js');
const {cutTerrain,edgeLimit}=bundle('reliefMesh.js');
assert.equal(Buffer.from(grid.mm,'base64').length,grid.width*grid.height*2);
assert.equal(Object.keys(grid.pads).length,16);
let drift=0;
for(const [key,[l,t,r,b,h]] of Object.entries(grid.pads)){
 for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){
  const x=l+(r-l)*i/20,z=t+(b-t)*j/20;
  drift=Math.max(drift,Math.abs(Y(x,z)-h/1000));
 }
 assert.ok(drift<1e-5,'uneven pad: '+key+' '+drift);
}
assert.equal(Y(0,0),0);
let min=Infinity,max=-Infinity,n=0,grade=0,maxArc=0,crest;
for(const [a,b] of city.edges){
 const p=city.verts[a],q=city.verts[b];
 const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);
 if(L<.01)continue;
 const u=dx/L,v=dz/L,yaw=Math.atan2(u,-v);
 for(let i=0;i<=L;i+=2){
  const x=p[0]+u*i,z=p[1]+v*i,h=Y(x,z);
  min=Math.min(min,h);max=Math.max(max,h);n++;
  const slope=Math.abs(Math.tan(terrainPitch(x,z,yaw)));
  const arc=Math.abs(h-.5*(Y(x-2*u,z-2*v)+Y(x+2*u,z+2*v)));
  if(slope>grade){grade=slope;crest=[x,z,yaw]}
  maxArc=Math.max(maxArc,arc);
  assert.ok(Number.isFinite(h)&&Number.isFinite(terrainRoll(x,z,yaw)));
 }
}
assert.ok(min<-.8&&max>.2&&max-min>1.5&&grade>.004&&grade<.045&&maxArc<.004);
for(const z of [-3867,-3740,-3615,-3575,-3445,-3290]){
 const x=257,yaw=.45,h=.1,dx=Math.sin(yaw)*h,dz=-Math.cos(yaw)*h;
 const ground=(X,Z)=>Y(X,Z)+bridgeLift(X,Z);
 const pitch=Math.atan2(ground(x+dx,z+dz)-ground(x-dx,z-dz),2*h);
 const roll=Math.atan2(ground(x-dz,z+dx)-ground(x+dz,z-dx),2*h);
 assert.ok(Math.abs(roadPitch(x,z,yaw)-pitch)<.00003&&Math.abs(roadRoll(x,z,yaw)-roll)<.00003);
}
const [x,z]=crest;
let chunks=0,area=0,err=0;
const ribbon=[[x,.034,z],[x+120,.034,z],[x+120,.034,z-20],[x,.034,z-20]];
const cap=edgeLimit(ribbon,'street',null);
cutTerrain(ribbon,[1,1,1],null,[0,1,0],[0,0,1,0,1,1,0,1],cap,(pts,c,cols,n,uv)=>{
 chunks++;
 assert.equal(edgeLimit(pts,'street',null),0);
 const [a,b,,d]=pts;
 area+=Math.abs((b[0]-a[0])*(d[2]-a[2])-(d[0]-a[0])*(b[2]-a[2]));
 for(const [j,P] of pts.entries()){
  assert.ok(Math.abs(P[0]-x-uv[2*j]*120)<1e-7);
  assert.ok(Math.abs(P[2]-z+uv[2*j+1]*20)<1e-7)
 }
 const mid=coord=>pts.reduce((r,p)=>r+p[coord]*.25,0);
 err=Math.max(err,Math.abs(Y(mid(0),mid(2))-pts.reduce((r,p)=>r+Y(p[0],p[2])*.25,0)))
});
assert.ok(chunks>40&&Math.abs(area-2400)<.01&&err<.005);
console.log(JSON.stringify({pads:16,drift,samples:n,min,max,grade,maxArc,crest,chunks,err}))
