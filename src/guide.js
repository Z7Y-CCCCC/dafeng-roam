import {terrainY} from './terrain.js';
import {push,pop} from './pathHeap.js';
// Optional walking guide for this virtual scene. No network, GPS, or real-world map.
import {groundHeight,roads,clamp,area,PI} from './layout.js';
import {fzTrackBase} from './schoolPlan.js';
import {T,scene,sim} from './gfx.js';
import {roomAt,roomPoint,wings} from './teaching.js';
import {gardenWay,footLine} from './parkWay.js';
import {venueWay,levelOf} from './venueWay.js';
import {sites} from './town.js';
import {atLift} from './liftPlan.js';
const $=id=>document.getElementById(id);
const grid=.8,W=605,H=513,N=W*H,offX=452,offZ=485;
const xx=i=>(i%W-offX)*grid,zz=i=>(Math.floor(i%N/W)-offZ)*grid;
const snapIndex=(x,z)=>Math.round(x/grid)+offX+(Math.round(z/grid)+offZ)*W;
const moves=[[-1,0],[0,-1],[1,0],[0,1],[-1,-1],[1,-1],[1,1],[-1,1]];
let tables,hit,notice,guide=null,walking=false,drawMesh,shown=true,walkTarget=null;
const floorOf=(x,z,h)=>groundHeight(x,z,h);
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z,b.h-a.h);
const project=q=>({x:q.x,z:q.z,h:floorOf(q.x,q.z,q.h??q.level??0)});
function initGrid(){
 // Never rasterize the entire 3D scene at startup. Evaluate walkability on demand.
 const height=new Float32Array(5*N),baseCost=new Uint8Array(N),score=new Float32Array(5*N),layers=new Uint8Array(N);
 height.fill(-4);baseCost.fill(124);
 for(let [x,z,w,d]of [...roads,[0,-85,80,106],[0,-209,60,101],[0,-24,32,51],[0,8,45,21],
   fzTrackBase,[0,-147,15,42],[64,-125,13,14],[0,-267,10,37],[-204,-303,109,7],[-241,-93,7,177]]){
  let a=clamp(Math.ceil((x-w/2)/grid)+offX,0,W-1),b=clamp(Math.floor((x+w/2)/grid)+offX,0,W-1);
  let n=clamp(Math.ceil((z-d/2)/grid)+offZ,0,H-1),s=clamp(Math.floor((z+d/2)/grid)+offZ,0,H-1);
  if(b>=a)for(let j=n;j<=s;j++)baseCost.fill(100,j*W+a,j*W+b+1)
 }
 return {height,layers,baseCost,score,from:new Int32Array(5*N),closed:new Uint16Array(5*N),tag:new Uint16Array(5*N),turn:0}
}
const low=[0,4.04],high=[0,1.97,3.33,4.04,5.89,7.15,7.86,9.71,11.02,11.68];
function cell(i,prev){
 if(i<0||i>=N)return -1;
 const {height,layers}=tables;
 if(height[i]===-4){
  const x=xx(i),z=zz(i),abs=Math.abs(x),tall=abs>=35&&abs<=93&&z< -118&&z> -295;
  height[i]=-2;let last=-10;
  // Sample separate walkable sheets, including both turns of a switchback.
  // Never make a jump between surfaces or through the intervening ceiling.
  for(const level of tall?high:low){
   const a=floorOf(x,z,level);if(a-last<.04)continue;last=a;
   if(hit(x,z,a,tall?.385:.427))continue;
   if(layers[i]<5)height[i+layers[i]++*N]=a
  }
 }
 for(let j=0;j<layers[i];j++)if(Math.abs(height[i+j*N]-prev)<.615)return i+j*N;
 return -1
}
function nearest(p){
 let win=-1,best=Infinity;
 for(let j=0;j<=5&&win<0;j++){
  for(let v=-j;v<=j;v++)for(let u=-j;u<=j;u++){
   if(j&&Math.abs(u)<j&&Math.abs(v)<j)continue;
   const k=cell(snapIndex(p.x,p.z)+u+W*v,p.h);
   if(k<0)continue;
   const x=xx(k),z=zz(k),h=tables.height[k],d=Math.hypot(p.x-x,p.z-z,h-p.h);
   if(d<best&&clear(p,{x,z,h},.319)){best=d;win=k}
  }
 }
 return win
}
function clear(a,b,r=.435){
 const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.251));let h=a.h;
 for(let j=1;j<=n;j++){
  const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=floorOf(x,z,h);
  if(Math.abs(y-h)>.494||hit(x,z,Math.max(h,y),r)||hit(x,z,y,r))return false;
  h=y
 }
 return Math.abs(h-b.h)<.4
}
// Resolve the narrow last metre between chairs at 16 cm rather than shrinking
// the player's collision radius. A campus-sized grid of that resolution would
// take several hundred megabytes and still miss a few staggered door frames.
function fineWay(a,b){
 if(clear(a,b,.327))return [a,b];
 const scale=.16,width=117,size=width*width,centre=(size-1)/2;
 const key=(i)=>({x:a.x+((i%width)-58)*scale,z:a.z+(Math.floor(i/width)-58)*scale,h:a.h});
 const queue=[],parent=new Int32Array(size),score=new Float32Array(size),seen=new Uint8Array(size);
 parent[centre]=-1;push(queue,centre,0);let last=-1;
 while(queue.length){
  const k=pop(queue);if(seen[k])continue;seen[k]=1;
  const here=key(k);if(distance(here,b)<.6&&clear(here,b,.325)){last=k;break}
  for(let [u,v] of moves){
   const n=k+u+v*width;if(n<0||n>=size||seen[n]||Math.abs(k%width-n%width)>1)continue;
   const candidate=key(n),d=score[k]+scale*(u&&v?1.41421356:1);
   if(parent[n]&&score[n]<=d)continue;
   if(Math.abs(floorOf(candidate.x,candidate.z,a.h)-a.h)>.17||hit(candidate.x,candidate.z,a.h,.327))continue;
   if(u&&v&&(hit(here.x,candidate.z,a.h,.325)||hit(candidate.x,here.z,a.h,.325)))continue;
   score[n]=d;parent[n]=k;push(queue,n,d+distance(b,candidate))
  }
 }
 if(last<0)return null;
 const raw=[b];for(let i=last;i>=0;i=parent[i])raw.push(key(i));raw.reverse();
 const polished=[a];
 for(let i=0;i<raw.length-1;){let j=raw.length-1;while(j>i+1&&!clear(raw[i],raw[j],.342))j--;polished.push(raw[j]);i=j}
 return polished
}
const storeys=[.12,4.04,7.86,11.68];
function schoolLeg(pt){
 const room=roomAt(pt.x,pt.z,pt.h);
 if(!room)return null;
 const wing=room.wing,st=wing.stair,h=room.level,off=st.entry,depth=room.front-10.514*room.dir;
 const door=room.entry.x,hall={x:door,z:off,h};
 let path=[pt,{x:pt.x,z:depth,h},{x:door,z:depth,h},hall];
 if(!path.every((q,i)=>!i||clear(path[i-1],q,.328))){
  let within=fineWay(pt,{x:door,z:depth,h});if(!within)return null;
  path=[...within,hall]
 }
 const entry=path.length;
 for(let j=room.floor-1;j>0;j--){
  const high=storeys[j],low=storeys[j-1],mid=(high+low)*.5;
  path.push({x:st.b,z:off,h:high},{x:st.b,z:st.turn,h:mid},{x:st.a,z:st.turn,h:mid},{x:st.a,z:off,h:low});
 }
 path.push({x:wing.s*64,z:off,h:.12});
 return {path,room,entry}
}
export function plan(start,q){
 if(q.way==='park')return gardenWay(start,q,hit);
 if(q.way==='venue')return venueWay(start,q,hit);
 const a=project(start),b=project(q);
 if(distance(a,b)<.09)return [a,b];
 const A=schoolLeg(a),B=schoolLeg(b);
 if(A&&B&&A.room.wing===B.room.wing&&A.room.floor===B.room.floor){
  if(A.room===B.room){const nearby=fineWay(a,b);if(nearby)return nearby}
  return [...A.path.slice(0,A.entry),...B.path.slice(0,B.entry).reverse()]
 }
 const from=A?A.path.at(-1):a,to=B?B.path.at(-1):b;
 const centre=gridPlan(from,to);
 if(!centre)return null;
 return [...(A?A.path.slice(0,-1):[]),...centre,...(B?B.path.slice(0,-1).reverse():[])]
}
function gridPlan(start,q){
 if(!tables)tables=initGrid();
 const a=project(start),b=project(q);
 if(distance(a,b)<.09)return [a,b];
 const {height,baseCost,tag,closed,score,from}=tables;
 const first=nearest(a),last=nearest(b);if(first<0||last<0)return null;
 let turn=++tables.turn;if(turn>=65534){tag.fill(0);closed.fill(0);turn=tables.turn=1}
 const xEnd=last%W,zEnd=Math.floor(last%N/W);
 const queue=[];score[first]=0;tag[first]=turn;push(queue,first,0);
 let found=false;
 while(queue.length){
  const k=pop(queue);if(k===last){found=true;break}
  if(closed[k]===turn)continue;
  closed[k]=turn;
  const idx=k%N,prev=height[k],sum=score[k];
  for(let j=0;j<8;j++){
   const [u,v]=moves[j],next=idx+u+v*W,id=cell(next,prev);
   if(id<0||closed[id]===turn)continue;
   if(j>=4&&(cell(idx+u,prev)<0||cell(idx+v*W,prev)<0))continue;
   const d=sum+(j<4?1:Math.SQRT2)*baseCost[next]*.01;
   if(tag[id]===turn&&score[id]<=d+.00002)continue;
   const x=xx(id),z=zz(id);
   // A midpoint prevents a narrow column disappearing between two samples.
   const mx=x-u*grid*.5,mz=z-v*grid*.5,mid=floorOf(mx,mz,prev);
   if(Math.abs(mid-prev)>.5||Math.abs(mid-height[id])>.5||hit(mx,mz,mid,.37))continue;
   tag[id]=turn;score[id]=d;from[id]=k;
   let dx=Math.abs(id%W-xEnd),dz=Math.abs(Math.floor(next/W)-zEnd);
   const heuristic=Math.max(dx,dz)+.41421356*Math.min(dx,dz);
   push(queue,id,d+heuristic*1.025)
  }
 }
 if(!found)return null;
 const pts=[b];
 for(let i=last;;i=from[i]){
  pts.push({x:xx(i),z:zz(i),h:height[i]});
  if(i===first)break
 }
 pts.push(a);pts.reverse();
 // String-pull within a bounded lookahead, preserving stairs and turns near obstacles.
 const polished=[a];
 for(let i=0;i<pts.length-1;){
  let j=Math.min(i+40,pts.length-1);
  while(j>i+1&&!clear(pts[i],pts[j]))j--;
  if(distance(polished.at(-1),pts[j])>.12||j===pts.length-1)polished.push(pts[j]);i=j
 }
 return polished
}
// The optional street walk reuses the same arrows when taken over on foot.
// It does not enter the campus A* lattice or overwrite a classroom target.
export function alleyTrail(nodes){if(!guide)makeTrail(nodes)}
function makeTrail(pts=guide?.path){
 if(drawMesh){drawMesh.geometry.dispose();drawMesh.material.dispose();scene.remove(drawMesh);drawMesh=null}
 if(!pts?.length)return;
 const xyz=[],colors=[],mint=new T.Color('#00a78f'),ivory=new T.Color('#f3fff3'),dark=new T.Color('#174d46');
 function tri(a,b,c,col){
  for(const [x,y,z] of [a,b,c]){xyz.push(x,y+terrainY(x,z),z);colors.push(col.r,col.g,col.b)}
 }
 let carry=.83;
 for(let j=0;j<pts.length-1;j++){
  let p=pts[j],b=pts[j+1],L=Math.hypot(b.x-p.x,b.z-p.z);if(L<.05)continue;
  const dx=(b.x-p.x)/L,dz=(b.z-p.z)/L,dh=(b.h-p.h)/L;
  let k=carry,spacing=Math.abs(dh)>.07?1.32:2.82;
  if(L<carry&&L>1.7)k=L*.58;
  for(;k<L;k+=spacing){
   const x=p.x+dx*k,z=p.z+dz*k,h=floorOf(x,z,p.h+dh*k);
  const lift=h+(Math.abs(dh)>.07?.27:.184);
   const at=(u,f,y)=>[x-u*dz+f*dx,lift+y+f*dh,z+u*dx+f*dz];
   for(let s of [-1,1])for(let [w,length,t,delta,c]of [[.43,.335,.26,0,dark],[.40,.31,.224,.007,ivory],[.357,.28,.155,.014,mint]]){
    let a=at(0,length,delta),b=at(w*s,-.034,delta),d=at(0,length-t,delta),e=at(w*s,-.034-t,delta);
    tri(a,b,d,c);tri(d,b,e,c)
   }
  }
  carry=Math.max(.15,k-L)
 }
 const end=pts.at(-1);
 for(let j=0;j<48;j++){
  const q=(i,r,y)=>[end.x+Math.cos(i*PI/24)*r,end.h+.185+y,end.z+Math.sin(i*PI/24)*r];
  for(let [r,u,y,c]of [[.86,.68,.0,ivory],[.82,.72,.004,mint]]){
   tri(q(j,r,y),q(j+1,r,y),q(j,u,y),c);tri(q(j,u,y),q(j+1,r,y),q(j+1,u,y),c)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 drawMesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.92,depthWrite:true}));
 drawMesh.renderOrder=9;drawMesh.visible=shown;drawMesh.name='walk-guide';scene.add(drawMesh)
}
function drawMap(){
 const el=$('guidePath');if(!el)return;
 if(!guide){el.setAttribute('d','');return}
 el.setAttribute('d','M'+guide.path.slice(guide.index).map(p=>p.x.toFixed(1)+' '+p.z.toFixed(1)).join(' L'))
}
export function wayMode(value){
 walking=value;
 $('quickMode').setAttribute('aria-pressed',String(!walking));$('walkMode').setAttribute('aria-pressed',String(walking));
 $('mapAction').textContent=walking?'选一个地点，跟随地面箭头':'选择地点，直接前往';
}
export const walkingMode=()=>walking;
export function initGuide(test,message,cancel){
 hit=test;notice=message;
 $('quickMode').onclick=()=>wayMode(false);$('walkMode').onclick=()=>wayMode(true);
 $('endGuide').onclick=cancel
}
export function showTrail(v){shown=v;if(drawMesh)drawMesh.visible=v}
export function endGuide(){
 guide=null;walkTarget=null;
 $('walkHUD').hidden=true;
 $('walkArrow').style.visibility='';
 makeTrail();drawMap()
}
export function beginGuide(player,q,again=false){
 let path=plan(player,q);
 if(!path){endGuide();notice(q.way==='park'?'请先回到附近步道，再开启步行引导':'请先走到开阔处，再选择步行引导');return false}
 const remain=new Array(path.length);remain[path.length-1]=0;
 for(let i=path.length-2;i>=0;i--)remain[i]=remain[i+1]+distance(path[i],path[i+1]);
 guide={q,path,remain,index:0,dist:remain[0],refresh:sim.time+.65,lift:path.lift,atDoor:false};
 $('walkHUD').hidden=false;$('walkName').textContent=q.name;$('walkArrow').style.visibility='';
 makeTrail();drawMap();updateGuide(player);
 if(!again&&guide)notice(path.lift?'沿箭头走到客梯，选 '+floorText(path.lift)+' 后继续步行':'沿地面箭头行走，随时可以自由转向',2050)
 return true
}
const floorText=n=>n===-1?'B1':n+' 楼';
export function liftRequest(){return guide?.lift||null}
export function liftReached(p){
 if(guide?.q.way==='venue'&&guide.q.site==='wy')beginGuide(p,guide.q,true)
}
export function localLine(){
 if(!guide?.q.way)return null;
 return {site:guide.q.site,target:guide.q.name,nodes:guide.path.slice(guide.index+1),way:guide.q.way,lift:guide.lift}
}
export function updateGuide(p){
 if(!guide)return;
 const {path,remain,q}=guide;
 const venue=q.way==='venue',goal=path.at(-1);
 if(guide.lift&&atLift(p,sites.wy)!=null){
  guide.atDoor=true;guide.dist=0;walkTarget=goal;
  $('walkName').textContent='乘直梯　→　'+floorText(guide.lift);
  $('walkDist').textContent='选层';$('walkArrow').style.visibility='hidden';
  return
 }
 if(guide.atDoor){guide.atDoor=false;$('walkArrow').style.visibility=''}
 if(!guide.lift&&distance(p,goal)<(venue?.985:q.id==='classroom'?1.05:2.15)&&(q.way?footLine(p,goal,hit,.325):q.room?roomAt(p.x,p.z,p.h)?.id===q.id:area(p.x,p.z)===q.name)){
  endGuide();notice('已到达 · '+q.name,1620);return
 }
 let i=guide.index;
 const distTo=(a,b)=>{
  const x=b.x-a.x,z=b.z-a.z,t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/Math.max(.0001,x*x+z*z),0,1);
  return Math.hypot(p.x-a.x-x*t,p.z-a.z-z*t,p.h-a.h-(b.h-a.h)*t)
 };
 let best=distTo(path[i],path[i+1]);
 for(let j=i+1;j<Math.min(path.length-1,guide.index+4);j++){
  const n=distTo(path[j],path[j+1]);
  if((n<best-.06&&Math.abs(p.h-path[j].h)<1.8)||distance(p,path[j])<(venue?.36:.82)){
   if(venue&&!footLine(p,path[j+1],hit,.325))continue;
   i=j;best=n
  }
 }
 if(!p.air&&sim.time>=guide.refresh&&(best>(venue?1.77:2.65)||venue&&best>.46&&!footLine(p,path[i+1],hit,.325))){beginGuide(p,q,true);return}
 if(guide.index!==i){guide.index=i;drawMap()}
 walkTarget=path[i+1];guide.dist=distance(p,walkTarget)+remain[i+1];
 if(venue){
  const rise=walkTarget.rise||(distance(p,walkTarget)<3.61&&path[i+2]?.rise);
  const label=rise?(q.site==='xy'?'楼梯':'扶梯')+'　→　'+floorText(rise):guide.lift?'客梯　→　'+floorText(guide.lift):q.name;
  if($('walkName').textContent!==label)$('walkName').textContent=label
 }
 const angle=Math.atan2(walkTarget.x-p.x,p.z-walkTarget.z)-p.yaw;
 $('walkArrow').style.transform='rotate('+angle.toFixed(3)+'rad)';
 const v=Math.round(guide.dist)+' 米';if($('walkDist').textContent!==v)$('walkDist').textContent=v
}
export function guideState(){
 return guide?{target:guide.q.name,remaining:Math.round(guide.dist),next:[+walkTarget.x.toFixed(2),+walkTarget.z.toFixed(2)],turnsLeft:guide.path.length-guide.index-1,...(guide.q.way?{site:guide.q.site,way:guide.q.way}:{}),...(guide.q.way==='venue'?{step:$('walkName').textContent,floor:levelOf(sites[guide.q.site],walkTarget.h),lift:guide.lift||null,atLift:guide.atDoor}:{})}:null
}
