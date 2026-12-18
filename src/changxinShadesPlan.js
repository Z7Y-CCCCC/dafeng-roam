// V308 | See research/civic/changxinShades/sources.json. The four local
// slip roads are a fit to the images, not extra OpenStreetMap ways. Keep
// the names, centre lines and signal timings of the through routes.
export const cxZone=(x,z)=>x>1152&&x<1418&&z>338&&z<527;
export const cxPoint=(u,v)=>[1323.8+u-(v<0?.007826:.020144)*v,450.7+v-
 (u< -47.4?-.9-(u+47.4)*.006052:u*(u<0?.018987:.008357))];
const point=(s,t,u,v)=>cxPoint(s*u,t*v);
const ease=a=>a*a*(3-2*a),half=Math.PI/2;
const coords=[],halfWidth=3.38;
// Positive coordinates in one corner: from the north/south axis to the
// east/west axis. The outside kerb flares smoothly from each straight.
for(let i=0;i<12;i++){
 const a=i/12;coords.push([10.42+7.88*ease(a),62.14-31*a])
}
for(let i=0;i<=24;i++){
 const a=half*i/24;coords.push([38.3-20*Math.cos(a),31.14-20*Math.sin(a)])
}
for(let i=1;i<=12;i++){
 const a=i/12;coords.push([38.3+31*a,11.14-7.85*ease(a)])
}
const contour=(s,t)=>{
 let d=0;
 return coords.map(([u,v],i)=>{
  const [x,z]=point(s,t,u,v),[a,b]=coords[i?i-1:0],[c,e]=coords[Math.min(i+1,coords.length-1)];
  if(i)d+=Math.hypot(u-a,v-b);
  const l=Math.hypot(c-a,b-e),nx=(b-e)/l,nz=(c-a)/l;
  const at=w=>point(s,t,u+w*nx,v+w*nz);
  return {x,z,u,v,d,nx,nz,at,outer:at(halfWidth),inner:at(-halfWidth)}
 })
};
export const cxCorners=[],cxProps=[],cxLocalTurns=[],cxColumns=[],cxTrees=[],cxCars=[],cxScooters=[],cxBoxes=[];
const addTree=(x,z,h,r)=>cxTrees.push([x,z,h,r]);
const obstacle=(x,z,r,cxPart)=>cxProps.push({x,z,r,cxPart});
const corner=(s,t)=>{
 const P=(x,z)=>point(s,t,x,z),path=contour(s,t),mid=path[24],across=s===t,
       centre=across?P(17.91,9.79):P(16.94,17.91);
 // The mast axis is perpendicular to the approaching through traffic.
 // Four different, offset refuges, not the four corners of a square.
 const column=x=>across?P(17.91+x,9.79):P(16.94,17.91+x);
 const columns=[column(-2.989),column(2.989)];cxColumns.push(...columns);
 const canopy={centre,columns,across,angle:Math.atan2(columns[1][1]-columns[0][1],columns[1][0]-columns[0][0])};
 // Inner arcs and slip-road centre line share the same curve normals.
 const refuge=[P(14.1,6.98),P(14.1,32.05),P(14.56,34.11),
  ...path.slice(12,37).map(p=>p.inner),P(40.9,7.56),P(38.5,6.98)];
 const westBed=[[14.175,21.46],[14.38,29.9],[14.6,31.37],[14.83,30.82],[15.18,27.65],
  [15.825,24.94],[16.54,22.7],[17.16,21.61],[16.93,21.14],[14.69,21.08]];
 const eastBed=[[21.43,7.215],[36.61,7.216],[37.22,7.56],[36.92,7.723],[33,8.13],[30.36,8.965],
  [27.31,10.33],[25.46,11.41],[24.36,11.62],[21.78,10.83],[21.285,10.23],[21.17,7.57]];
 const beds=[westBed,eastBed].map(tri=>tri.map(([x,z])=>P(x,z)));
 const shrubs=[[14.87,25.32,.6],[15.7,22.82,.82],[22.8,8.97,.77],[24.96,9.41,.8],[29.77,8.12,.53]]
  .map(([u,v,r])=>[...P(u,v),r]);
 const rim=path.map(p=>{
  // Lower the curb at the skew crossing itself, with a 1.65 m run-out.
  const a=Math.min(1,Math.max(0,(Math.abs(p.d-mid.d)-2.41)/1.65));
  const ramp=Math.min(1,p.d/3.41,(path.at(-1).d-p.d)/3.41);
  return {p,h:.044+.139*ease(a)*ease(ramp),a:p.outer,b:p.at(halfWidth+3.52)}
 });
 const arrow=path[s===t?11:37],a=path[s===t?12:36],b=path[s===t?10:38];
 const cut=path.slice(10,39).map(p=>p.at(-halfWidth+.233));
 cxCorners.push({s,t,P,mid,path,refuge,canopy,beds,shrubs,rim,cut,
   arrow:[arrow.x,arrow.z,Math.atan2(a.z-b.z,a.x-b.x)+half]});
 const points=path.map(p=>[p.x,p.z]);if(s!==t)points.reverse();
 cxLocalTurns.push({node:308,kind:'observed-right',w:2*halfWidth,points});
};
for(const s of [-1,1])for(const t of [-1,1])corner(s,t);
export const cxPole=(e,v)=>v.i!==308?null:e.w>20?[15.13,22.1]:[8.24,26.55];
export function cxKerb(e,t){
 if(e.index===308||e.index===309)return (e.index===308?e.L-t:t)<62.14;
 if(e.index===575)return e.L-t<69.3;
 return e.index===576||e.index===577&&t<21.91
}
// The moving axes remain E308/309/575/576. Do not copy these hand-shaped
// 3D fillets into the OSM turn-lane totals or into turn-by-turn routing.
export function installCx(D,E,segment,register){
 if(E[308].b.i!==308||E[309].a.i!==308||E[575].b.i!==308||E[576].a.i!==308||
   E[308].w!==27.6||E[575].w!==13.34)throw Error('Re-fit the Changxin / Jiankang corner ramps');
 D.localTurns=cxLocalTurns;
 for(const {points,w} of cxLocalTurns)for(let j=1;j<points.length;j++){
  const [x,z]=points[j-1],[X,Z]=points[j];
  const e=segment({x,z},{x:X,z:Z},w,'常新中路 · 健康西路转角');
  e.observedTurn=308;
  register('turns',e,e.x,e.z,Math.abs(X-x)*.5+12,Math.abs(Z-z)*.5+12)
 }
 for(const q of cxProps)register('trees',q,q.x,q.z,q.r+1.6,q.r+1.6);
 for(const o of cxBoxes)register('buildings',o,o.x,o.z,o.w*.5+1.6,o.d*.5+1.6);
 for(const e of [E[308],E[309],E[575],E[576]]){
  const v=e.a.i===308?e.a:e.b,sign=e.a===v?1:-1,[r,t]=cxPole(e,v);
  const x=v.x+(e.u*t-e.v*r)*sign,z=v.z+(e.v*t+e.u*r)*sign;
  register('trees',{x,z,r:.157,cxPart:'signal'},x,z,1.61,1.61)
 }
}
// The refuge platform is flush with all three crossings. The planted
// triangles and outer return have a real lip. The driving and walking
// models read the same edge, not a bounding circle around a street corner.
function inside(ring,x,z,r){
 let value=false;
 for(let j=ring.length-1,i=0;i<ring.length;j=i++){
  const [u,v]=ring[j],[U,V]=ring[i],a=U-u,b=V-v;
  if((v<z)!==(V<z)&&x<u+(z-v)*a/b)value=!value;
  if(r){
   const q=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b||1)));
   if((x-u-a*q)**2+(z-v-b*q)**2<r*r)return true
  }
 }
 return value
}
const atCorner=(x,z)=>cxCorners[(x>1323.8?2:0)+(z>450.7?1:0)];
export const cxReserve=(x,z,r)=>Math.abs(x-1323.8)<44+r&&Math.abs(z-450.7)<37+r&&
 inside(atCorner(x,z).refuge,x,z,r);
export function cxFloor(x,z){
 if(x<1249||x>1399||z<386||z>516)return 0;
 const {rim,refuge,beds}=atCorner(x,z);
 if(inside(refuge,x,z,0))return beds.some(P=>inside(P,x,z,0))?.179:.044;
 for(let i=1;i<rim.length;i++){
  const a=rim[i-1],b=rim[i],[X,Z]=a.a,u=b.a[0]-X,v=b.a[1]-Z;
  if(Math.abs(x-X)>7||Math.abs(z-Z)>7)continue;
  const k=Math.min(1,Math.max(0,((x-X)*u+(z-Z)*v)/(u*u+v*v)));
  const p=x-X-u*k,q=z-Z-v*k;
  if(p*p+q*q>13.45||!inside([a.a,b.a,b.b,a.b],x,z,0))continue;
  const d=Math.hypot(p,q);
  return (a.h+(b.h-a.h)*k)*Math.max(0,Math.min(1,(3.52-d)/.77))
 }
 return 0
}
// Only the five broad extraction errors and three disconnected fragments
// matching the new roof plans are removed. No coordinates are randomized.
const old=[[1182,368],[1241,367],[1276,388],[1258,397],[1186,398],[1218,490],[1252,515],[1404,503]];
export const cxReplaced=(x,z)=>cxZone(x,z)&&old.some(([a,b])=>a===x&&b===z);
export const cxBlocks=[];
function shell(cxType,h,points){
 const X=points.map(p=>p[0]),Z=points.map(p=>p[1]),l=Math.min(...X),r=Math.max(...X),n=Math.min(...Z),s=Math.max(...Z);
 // Clockwise as seen from below: the common skyline routine faces out.
 const sign=points.reduce((a,[x,z],i)=>{const [u,v]=points[(i+1)%points.length];return a+x*v-z*u},0);
 const outline=sign>0?points.reverse():points;
 cxBlocks.push({i:92200+cxBlocks.length,cxType,k:0,h,x:(l+r)*.5,z:(n+s)*.5,w:r-l,d:s-n,l,r,n,s,outline})
}
const rect=(type,h,l,n,r,s)=>shell(type,h,[[l,s],[r,s],[r,n],[l,n]]);
const arc=(x,z,r,a,b,N)=>Array.from({length:N+1},(_,i)=>[x+r*Math.cos(a+(b-a)*i/N),z+r*Math.sin(a+(b-a)*i/N)]);
shell('bsz',12.62,[[1242.8,480.53],...arc(1270.73,493.03,12.5,-half,0,10),[1283.23,496.8],[1242.8,496.8]]);
rect('southWing',18.94,1239,502.32,1283.1,517.23);
rect('westTower',36.82,1174.1,480.89,1242.6,498.21);
rect('eastTower',36.43,1363.52,488.17,1411.42,504.17);
// The front of the shopping centre is not a rectangle. The yellow drum,
// the tucked-under arcade and the angled east wing frame a parking court.
shell('mall',21.61,[[1158.73,394.8],[1162.1,398.42],[1168.31,399.27],[1207.8,395.58],[1213.7,392.23],
 [1213.7,343.1],[1158.73,343.1]]);
shell('spd',16.26,[[1213.76,388.73],[1226.34,390.1],[1235.56,387.33],[1240.3,391.49],[1270.56,382.44],
 [1276.61,369.8],[1277.2,342.11],[1213.76,342.11]]);
shell('drum',22.93,arc(1217.48,392.06,5.18,0,Math.PI*2*19/20,19));
// A short, shaded court, not a landmark occupying the whole east block.
for(const [i,[x,z]] of cxColumns.entries())obstacle(x,z,.157,'mast');
for(const {shrubs} of cxCorners)for(const [x,z,r] of shrubs)obstacle(x,z,.39*r,'bed');
const station=(x,z,a,w,d,cxPart)=>{
 const c=Math.cos(a),s=Math.sin(a),outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
  [x+.5*(c*u*w+s*v*d),z+.5*(c*v*d-s*u*w)]);
 cxBoxes.push({x,z,w:Math.abs(c*w)+Math.abs(s*d),d:Math.abs(c*d)+Math.abs(s*w),outline,cxPart})
};
for(const [x,z,a,j] of [
 [1265.25,471.38,.36,4],[1268.11,471.31,.19,2],[1270.92,471.38,.13,0],[1273.61,471.53,.05,5],[1276.29,471.45,.04,1],
 [1279.27,471.76,-.18,2],[1284.08,474.16,-.68,6],[1286.36,476.36,-.84,1],[1287.9,479.52,-1.16,2],
 [1289.18,487.94,half,5],[1289.21,490.81,half,0],[1289.29,493.7,half,3]
])cxCars.push([x,z,a,j,false]);
for(const [z,ids]of [[409.84,[0,2,4,5,7,9,13,16,17,18,22,23,25,27,31,34,36,38,39,41,42]],
 [415.45,[1,3,7,10,11,12,15,19,20,22,27,28,30,33,35,37,40]],
 [427.74,[1,4,7,8,10,12,14,18,19,25,28,30,31,33,39,40]]]){
 for(const j of ids)cxCars.push([1164.54+2.74*j,z+.094*Math.sin(j),j%3?.01:Math.PI-.05,(j*7+Math.floor(z))%11,true])
}
for(const [x,z,a]of cxCars)station(x,z,a,1.78,4.41,'parked');
for(const [i,[u,v]] of [[-15.78,-10.56],[-16.67,-10.38],[-19.24,-10.38],[-20.12,-10.49],[-16.29,19.53]].entries()){
 const [x,z]=cxPoint(u,v),a=i===4?.14:Math.PI+(i-1)*.083;
 cxScooters.push([x,z,a,i*2+1]);station(x,z,a,.57,1.57,'bike')
}
export const cxCabinets=Array.from({length:4},(_,i)=>[1360.2+i*1.511,425.32]);
for(const [x,z]of cxCabinets)station(x,z,0,1.42,.79,'cabinet');
export const cxBins=Array.from({length:4},(_,i)=>[1356.62+i*.61,433.39]);
for(const [x,z]of cxBins)station(x,z,0,.567,.61,'bin');
export const cxLamps=[[1356.12,433.24,-.61,.8],
 [1355.48,471.86,-.71,-.69],[1295.68,475.32,.81,-.56]];
for(const [x,z]of cxLamps)obstacle(x,z,.124,'lamp');
export const cxSign=[1352.31,428.55];
obstacle(...cxSign,.072,'road names');
export const cxPlazaLetters=[1277.14,432.88,.284];
station(cxPlazaLetters[0],cxPlazaLetters[1],cxPlazaLetters[2],11.61,.729,'plaza name');
export const cxTallLight=[1288.87,430.48];
obstacle(...cxTallLight,.181,'plaza light');
export const cxFence=[[1255.58,464.74],[1267.43,465.43],[1278.65,466.66]];
for(let i=1;i<cxFence.length;i++){
 const [x,z]=cxFence[i-1],[X,Z]=cxFence[i];
 station((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),Math.hypot(X-x,Z-z),.184,'rail')
}
for(let i=0;i<9;i++)addTree(1347.85+.73*Math.cos(i*3.61),419.1-8.56*i,8.1+1.21*Math.sin(i*3.16+3),3.47+.34*Math.cos(i));
for(let i=0;i<8;i++)addTree(1356.96+i*7.94,430.31+.49*Math.sin(i),7.27+.85*Math.cos(i),3.31+.58*Math.sin(i));
for(let i=0;i<6;i++)addTree(1348.78+.34*Math.cos(i),481.23+i*7.88,8.24+.69*Math.sin(i),3.76+.62*Math.cos(i));
for(let i=0;i<6;i++)addTree(1300.03+.6*Math.cos(i),480.33+i*8.37,7.54+Math.sin(i),3.91+.55*Math.cos(i));
for(let i=0;i<7;i++)addTree(1301.83+.62*Math.sin(1.87*i),407.83-i*9.69,8.61+.99*Math.cos(i),4.03+.47*Math.sin(i));
for(let i=0;i<12;i++)if(i!==6&&i!==7)addTree(1158.38+i*10.16,434.76+.51*Math.cos(i),7.62+1.32*Math.sin(i),3.79+.56*Math.cos(i));
for(const [x,z,h,r] of [[1351.22,424.11,10.1,5.22],[1356.58,425.88,10.52,4.79],
 [1352.58,412.98,8.17,3.77],[1353.42,392.84,8.92,4.13],[1366.1,426.96,8.7,4.38],
 [1350.21,475.34,9.83,4.48],[1354.21,478.7,9.94,4.85],[1354.83,486.5,10.64,4.947],
 [1363.05,476.04,8.28,4.25],[1375.18,470.53,9.24,4.77],[1386.79,470.18,9.71,4.84],
 [1224.75,433.67,8.52,4.18],[1230.4,434.17,9.61,4.446]])addTree(x,z,h,r);
for(const [x,z,h]of cxTrees)obstacle(x,z,h*.02,'tree');
