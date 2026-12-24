import {terrainY} from './terrain.js';
import {initChannel,drawChannel} from './channel.js';
import {initRainbowReview,drawRainbowReview} from './rainbowReview.js';
import {drawLakeFork,paintLakeArm} from './lakeIslands.js';
import {initChangxinShades,drawChangxinShades} from './changxinShades.js';
import {jySouthFace,initJySouth,drawJySouth} from './jinyuSouth.js';
import {initXfFronts,xfFrontFace,xfFrontNote,drawXfLanes,xfStation} from './xfFronts.js';
import {jySouthApron} from './jinyuFrontPlan.js';
import {cxZone} from './changxinShadesPlan.js';
import {initCentralSouth,drawCentralSouth,centralSouthFace} from './centralSouth.js';
import {centralSouthZone} from './centralSouthPlan.js';
import {initLandscape,drawLandscape,groundClass} from './landscape.js';
import {drawPassage} from './healthPassage.js';
import {drawSideRoad} from './sideRoad.js';
import {streetMaterials,roadPaint,streetWires} from './avenueSections.js';
import {junctionFurniture} from './trafficSignals.js';
import {vergeAt} from './roadProfiles.js';
import {overCanal,onDeck} from './defengGrade.js';
import {drawDefeng,bridgeFinish} from './defengBridge.js';
import {initArcades,drawArcades} from './hongji.js';
import {initRenminRoad,renminRoad} from './renminRoad.js';
import {outlineShell,arcadeStructure,arcadeRow,sideTerrace} from './arcadeFront.js';
import {initWestGarden,drawWestGarden} from './westGarden.js';
import {initWestBend,drawWestBend} from './westBend.js';
import {initSouthFringe,drawSouthFringe} from './southFringe.js';
import {initNursery,drawNursery} from './nursery.js';
import {initMiddleQuay,drawMiddleQuay} from './middleQuay.js';
import {initParkRoad,drawParkRoad} from './parkRoadFront.js';
import {initMeihua,drawMeihua} from './meihuaGate.js';
import {initNanxiangSouth,drawNanxiangSouth} from './nanxiangSouth.js';
import {initYongwei,drawYongwei} from './yongwei.js';
import {initNorthLinks,drawNorthLinks} from './northLinks.js';
import {initCentralLinks,drawCentralLinks} from './centralLinks.js';
import {initNanxiangNorth,drawNanxiangNorth} from './nanxiangNorth.js';
import {initNanxiangBend,drawNanxiangBend} from './nanxiangBend.js';
import {initNorthJunction,drawNorthJunction} from './northJunction.js';
import {nanxiangSouthZone} from './nanxiangSouthPlan.js';
import {northLinksZone} from './northLinksPlan.js';
import {chZone} from './channelPlan.js';
import {yongweiZone} from './yongweiPlan.js';
import {centralLinksZone} from './centralLinksPlan.js';
import {nanxiangNorthZone} from './nanxiangNorthPlan.js';
import {nanxiangBendZone} from './nanxiangBendPlan.js';
import {northZone} from './northJunctionPlan.js';
import {initService,drawMerges,serviceSurface} from './serviceRoad.js';
import {initWestBranch,drawWestBranch} from './westBranch.js';
import {westBranchZone} from './westBranchPlan.js';
import {initWaterSport,drawWaterSport} from './waterSport.js';
import {waterSportZone} from './waterSportPlan.js';
import {initFrontSchool,drawFrontSchool} from './frontSchoolView.js';
import {xfPaint,xfHeads,xfRails} from './xfApproach.js';
import {xfSection} from './xfApproachPlan.js';
import {roadBand as xfBand} from './avenueSections.js';
import {initTrafficAlley,drawTrafficAlley} from './trafficAlley.js';
import {trafficAlleyZone} from './trafficAlleyPlan.js';
import {meihuaZone} from './meihuaPlan.js';
import {initLanes,shopHouse} from './laneElevations.js';
import {civicPaint,paintFronts} from './civicPlaces.js';
import {prepareBridges,drawFootbridge} from './bridgePlace.js';
import {initEastFoot,drawEastFoot} from './eastFoot.js';
import {setbackPaint,plinthShadow,backVerge,planBorders} from './setbacks.js';
import {plantVerge,vergePaint,vergeBeds,pavementWear} from './verge.js';
import {initKerbs,paveEdges} from './kerbs.js';
import {riverPaint} from './oldJunction.js';
import {retailKey,civicFront,reserveRetail,renminPaint} from './renmin.js';
import {heritage,oldStore,oldTrim,hpMat} from './haipai.js';
import {specialShop,heritageStore,reserveLetters} from './highstreet.js';
import {oldBlock} from './corners.js';
import {avenuePaint,streetTree,stationDressing,extraFacade,directionBoards,northBoards,eatStreet} from './avenues.js';
import {plantBanks,bankTree,waterfront,bridgework,waterLights} from './canals.js';
import {T,scene,sim,cam,mats,renderer,plane,box,face,quad,shade,beam,oval,ring,ao,post,buildingPad,chunkGroup,progressiveGroup,followSun,software,exteriorMaps} from './gfx.js';
import {planar,streetscapePaint,median,crossings,shopTrim,sail,curbScene,curbPaint,roofShape,elevation} from './streetLife.js';
import {D,landAt,acrossApproach,vertices,streets,turnLanes,rivers,blocks,customRoofs,places,sites,siteAt,wet,onRoad,bin,register,closestRoad,dist,angle,project,d2} from './town.js';
import {PI,TAU,seeded,clamp} from './layout.js';
import {cityPaint,labelFace,crown,lamp,updateLanterns,sitBench} from './urbanPaint.js';
const tile=224,grid=new Map(),active=new Set(),white='#f8f5df';
import {house} from './facadeBlocks.js';
import {shellOnRing} from './infill.js';
import {remoteRoadSegments} from './remoteRoads.js';
import {buildBusStops,initBusFleet} from './busFleet.js';
const rndColor=['#f1f7d7','#c7e3ac','#abc397','#e6e9ac','#e4f0e7','#d5ebca','#e1efc4'];
function entry(x,z){
 let i=Math.floor(x/tile),j=Math.floor(z/tile),id=i*10000+j;
 let c=grid.get(id);if(!c){
  c={i,j,id,x:(i+.5)*tile,z:(j+.5)*tile,streets:[],outbound:[],turns:[],verts:[],rivers:[],basins:[],blocks:[],trees:[],near:[],park:[],last:0};
  grid.set(id,c)
 }return c
}
function registerOutboundRoads(){
 // OSM centerlines are split into tile-sized draw pieces so a long
 // inter-town segment is streamed continuously instead of appearing late.
 for(const e of remoteRoadSegments){
  const n=Math.max(1,Math.ceil(e.L/120));
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,dx=e.X-e.x,dz=e.Z-e.z;
   const p={x:e.x+dx*a,z:e.z+dz*a},q={x:e.x+dx*b,z:e.z+dz*b};
   const part={route:e.route,x:p.x,z:p.z,X:q.x,Z:q.z,L:e.L*(b-a),angle:e.angle};
   entry((p.x+q.x)*.5,(p.z+q.z)*.5).outbound.push(part);
  }
 }
}
function cut(e,name){
 const len=Math.max(1,Math.ceil(e.L/121));
 for(let i=0;i<len;i++){
  const start=e.L*i/len,end=e.L*(i+1)/len,m=e.point((start+end)*.5);
  const cuts=e.deck?[start,...e.deck.filter(q=>q>start&&q<end),end]:[start,end];
  for(let j=1;j<cuts.length;j++){
   const u=cuts[j-1],v=cuts[j],p=e.point((u+v)*.5);
   entry(p.x,p.z)[name].push({start:u,end:v,e,deck:overCanal(e,(u+v)*.5)})
  }
 }
}
function gateApproach(x,z){
 if(acrossApproach(x,z,1.25))return true;
 for(let s of places){
   if(s.remote||!s.stop)continue;
  if(s.gap(x,z)>31)continue;
  let p=s.local(x,z);if(Math.abs(p.x)<4.833&&p.z>=0&&p.z<=s.stop.d+3)return true
 }
 return false
}
function reserveStops(){
 for(const e of streets){
  // Stop furniture is no longer distributed at fixed percentages of
  // every long road. The gameplay route still serves all 16 landmarks.
  const positions=e.index===34?[[1,3645.67]]:e.index===147?[[1,760]]:e.index===187?[[-1,1676]]:e.index===9?[[-1,-805]]:[];
  for(const [side,X]of positions){
   const at=project(e,X,e.z);
   const p=e.point(at,side*(e.w*.5+2.49));
   const {x,z}=p;
   if(onRoad(x,z,1.4)||siteAt(x,z,5.38)||gateApproach(x,z)||wet(x,z,3.4)||x*x+z*z<54*54)continue;
   const horiz=Math.abs(e.u)>Math.abs(e.v);
   let w=horiz?9.55:3.84,d=horiz?3.84:9.55;
   if(bin(x,z).buildings.some(o=>Math.abs(o.x-x)<(o.w+w)/2&&Math.abs(o.z-z)<(o.d+d)/2))continue;
   nearObject(x,z,{type:1,e,side});
   for(let i=-4;i<=4;i++)register('trees',{x:x+e.u*i,z:z+e.v*i,r:.805,reserve:true},x+e.u*i,z+e.v*i,2.46,2.46);
   // The back panel and the seat have volume; leave the street side open.
   for(let i=-6;i<=6;i++){
    let X=x+e.u*.562*i-e.v*side*.829,Z=z+e.v*.562*i+e.u*side*.829;
    register('trees',{x:X,z:Z,r:.126},X,Z,1.6,1.6)
   }
   for(let n=-2;n<=2;n++){
    let X=x+e.u*n*.442-e.v*side*.16,Z=z+e.v*n*.442+e.u*side*.16;
    register('trees',{x:X,z:Z,r:.329},X,Z,1.47,1.47)
   }
  }
 }
}
function sow(x,z,h,u,a,color,park=false){
 if(cxZone(x,z)||jySouthApron(x,z))return;
 if(meihuaZone(x,z)||waterSportZone(x,z)||trafficAlleyZone(x,z)||westBranchZone(x,z)||northZone(x,z)||nanxiangBendZone(x,z)||nanxiangSouthZone(x,z)||nanxiangNorthZone(x,z)||northLinksZone(x,z)||chZone(x,z)||yongweiZone(x,z)||centralLinksZone(x,z)||centralSouthZone(x,z))return;
 if(gateApproach(x,z)||oldBlock(x,z)||onDeck(x,z,3.85))return;
 if(siteAt(x,z,1.55)||onRoad(x,z,.77)||wet(x,z,.63))return;
 for(const b of bin(x,z).buildings)if(Math.abs(x-b.x)<b.w/2+1.74&&Math.abs(z-b.z)<b.d/2+1.74)return;
 for(const q of bin(x,z).trees)if((q.x-x)**2+(q.z-z)**2<7.5)return;
 const o={x,z,h,u,a,color,r:.15,park};
 entry(x,z).trees.push(o);register('trees',o,x,z,1.5,1.5)
}
function nearObject(x,z,data,r=0){
 if(cxZone(x,z)||jySouthApron(x,z))return;
 if(oldBlock(x,z)||siteAt(x,z,1.42)||gateApproach(x,z)||data.type!==1&&bin(x,z).trees.some(q=>q.reserve&&(q.x-x)**2+(q.z-z)**2<4))return;
 if(data.type===0&&bin(x,z).turns.some(e=>d2(e,x,z)<(e.w*.5+.48)**2))return;
 entry(x,z).near.push({...data,x,z});
 if(r>0)register('trees',{x,z,r},x,z,1.5,1.5)
}
// Triangulate each mapped shoreline with its islands. Only the individual
// triangles are streamed; a lake never disappears because its centre is far.
function addBasins(){
 for(const [,outer,holes]of D.ponds){
  const path=l=>l.map(([x,z])=>new T.Vector2(x,z)),rim=path(outer),isles=holes.map(path);
  const faces=T.ShapeUtils.triangulateShape(rim,isles),all=[...rim,...isles.flat()];
  for(let f of faces){
   const P=f.map(i=>[all[i].x,-.007,all[i].y]),[a,b,c]=P;
   if((b[0]-a[0])*(c[2]-a[2])>(b[2]-a[2])*(c[0]-a[0]))P.reverse();
   entry((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3).basins.push(P)
  }
 }
}
export async function initTown(breath){
 let lastYield=performance.now();
 const pace=async()=>{if(breath&&performance.now()-lastYield>7){await breath();lastYield=performance.now()}};
 buildBusStops();await pace();initBusFleet();await pace();
 addBasins();await pace();registerOutboundRoads();await pace();initKerbs();await pace();vergePaint();await pace();bridgeFinish();await pace();
 cityPaint();await pace();civicPaint();await pace();renminPaint();await pace();riverPaint();await pace();prepareBridges();await pace();
 initRainbowReview(entry);await pace();initEastFoot(entry);entry(2706.65,850).footbridge=true;await pace();setbackPaint();await pace();
 streetscapePaint();await pace();avenuePaint();await pace();streetMaterials();await pace();initLandscape();await pace();
 reserveLetters();await pace();reserveRetail();await pace();reserveStops();await pace();initWestGarden(entry);await pace();initArcades(entry);await pace();
 initRenminRoad();await pace();initWestBend(entry);await pace();initSouthFringe(entry);await pace();initNursery(entry);await pace();initMiddleQuay(entry);await pace();initParkRoad(entry);await pace();
 initMeihua(entry);await pace();initWaterSport(entry);await pace();initFrontSchool(entry);await pace();initTrafficAlley(entry);await pace();initWestBranch(entry);await pace();initNorthJunction(entry);await pace();
 initNanxiangBend(entry);await pace();initNanxiangSouth(entry);await pace();initNanxiangNorth(entry);await pace();initNorthLinks(entry);await pace();initYongwei(entry);await pace();initChannel(entry);await pace();initCentralLinks(entry);await pace();initCentralSouth(entry);await pace();initService(entry);await pace();initLanes();await pace();
 // Read the final crosswalks, including both gates, before lowering kerbs.
 initChangxinShades(entry);await pace();initJySouth(entry);await pace();initXfFronts(entry);await pace();
 initKerbs(streets[12]);await pace();
 for(let si=0;si<streets.length;si++){
  const e=streets[si];
  if(si%20===0)await pace();
  if(e.slip)continue;
  cut(e,'streets');
  if(e.walkStreet)continue;
  if(e.source===96||e.source===103||e.index===1261||e.index===1211||e.index===1206||e.oneWay||e.kind==='archway')continue; // surveyed individually
  let r=seeded(281174+e.index*359);
  for(let side of [-1,1]){
   const step=e.w>12?13.75:17.65;
   for(let a=18.5+r()*6;a<e.L-19;a+=step+.71*r()){
    let p=e.point(a,side*(e.w*.5+3.3));
    const v=vergeAt(e,a,side),rural=v.field||v.waterside||p.z<-2700;
    if(a<e.a.w*.6+12||e.L-a<e.b.w*.6+12)continue;
    const h=(rural?9:v.tree?8.23:e.profile.type==='old'?5.9:6.5)+r()*3.66;
    if(r()<v.density&&!e.crossings.some(f=>Math.abs(f-a)<5.32))sow(p.x,p.z,h,h*(.365+r()*.1),r()*3.14,rndColor[~~(r()*rndColor.length)]);
    if(v.second&&e.w>12&&a+14<e.L-18){
     let u=e.point(a+7,side*(e.w*.5+4.25));
     if(r()<.19)sow(u.x,u.z,h*.81,h*.31,r()*3,rndColor[~~(r()*rndColor.length)])
    }
   }
   const lampKind=e.profile.lamps;
   if(lampKind==='none'||lampKind==='median'||side<0&&['single','few'].includes(lampKind))continue;
   const interval=lampKind==='few'?65:lampKind==='long'?42:e.w>16?38:47;
   for(let a=18;a<e.L-19;a+=interval){
    if(overCanal(e,a,10))continue;
    if(e.profile.divider==='white'&&e.medians.length&&(side===-1||a%76>36))continue;
    if(e.profile.type==='lane'&&!vergeAt(e,a,side).built)continue;
    let t=e.point(a,side*(e.w*.5+1.27));
    if(trafficAlleyZone(t.x,t.z)||westBranchZone(t.x,t.z)||northZone(t.x,t.z)||nanxiangBendZone(t.x,t.z)||nanxiangSouthZone(t.x,t.z)||nanxiangNorthZone(t.x,t.z)||northLinksZone(t.x,t.z)||chZone(t.x,t.z)||yongweiZone(t.x,t.z)||centralLinksZone(t.x,t.z)||centralSouthZone(t.x,t.z))continue;
    if(!onRoad(t.x,t.z,.35)&&!e.crossings.some(f=>Math.abs(f-a)<4.35))nearObject(t.x,t.z,{type:0,ang:Math.atan2(e.v*side,-e.u*side),high:lampKind==='long'?10.66:e.w>14?8.48:6.2},.106);
   }

  }
 }
 for(const e of turnLanes)cut(e,'turns');
 await pace();
 plantBanks(entry);await pace();for(const e of rivers)cut(e,'rivers');
 await pace();
 for(let bi=0;bi<blocks.length;bi++){const b=blocks[bi];entry(b.x,b.z).blocks.push(b);if(bi%800===0)await pace()}
 // Individually modelled complexes also have a silhouette beyond the
 // furnished tiles. Never run the ordinary apartment generator on them.
 for(const b of customRoofs)if(b.h>4.5)(entry(b.x,b.z).skyOnly??=[]).push(b);
 await pace();
 for(const v of vertices)entry(v.x,v.z).verts.push(v);
 await pace();
 for(let i=0;i<D.parks.length;i++){
  const [x,z,w,d,n]=D.parks[i],r=seeded(6144+i*319);
  if(n==='施耐庵公园'||n==='东方湿地公园')continue;
  entry(x,z).park.push(D.parks[i]);
  for(let j=0;j<w*d*.013;j++){
   let a=r()*TAU,k=Math.sqrt(r()),X=x+Math.sin(a)*w*k,Z=z+Math.cos(a)*d*k;
   if(Math.abs(X-x)<4||Math.abs(Z-z)<4)continue;
   sow(X,Z,6+r()*10,2.7+r()*3.4,r()*3,rndColor[~~(r()*rndColor.length)],true)
  }
  if(i%2===0)await pace();
 }
 // Tree clumps follow the corrected 10 m grid; no second random forest
 // over the approach to the flower park, waterways or industrial roofs.
 const ar=seeded(8401);
 for(let j=0;j<1220;j++){
  if(j%6===0)await pace();
  for(let i=0;i<1114;i++){
   const x=-4065+10*i,z=-7495+10*j,k=groundClass(x,z);
   if(k!==1&&k!==2||ar()>(k===1?.415:.106))continue;
   if(!grid.has(Math.floor(x/tile)*10000+Math.floor(z/tile)))continue;
   const u=x+(ar()-.5)*7.6,v=z+(ar()-.5)*7.6,H=(k===1?7.61:3.2)+ar()*(k===1?8.8:3.9);
   sow(u,v,H,1.52+H*.205,ar()*PI,rndColor[~~(ar()*rndColor.length)],true)
  }
 }
 for(let si=0;si<streets.length;si++){const e=streets[si];if(!e.walkStreet&&e.index!==1261&&e.index!==1211&&e.index!==1206&&!e.oneWay&&e.kind!=='archway')curbScene(e,entry,7226791+e.index*39173);if(si%25===0)await pace()}
 for(let si=0;si<streets.length;si++){const e=streets[si];if(!e.walkStreet&&e.index!==1261&&e.index!==1211&&e.index!==1206&&!e.oneWay&&e.kind!=='archway')plantVerge(e,entry,register);if(si%25===0)await pace()}
 let gi=0;
 for(const c of grid.values()){for(const row of c.streets)if(!row.e?.walkStreet)planBorders(row);if(++gi%10===0)await pace()}
}
const surface=(q,y,w,d,col,m='base',tile=0,rot=0)=>plane(q.x,y,q.z,w,d,col,m,tile,rot);
function turnPaving({start:l,end:h,e}){
 const p=e.point((l+h)*.5),w=e.w;
 surface(p,.0157,h-l+.11,w+3.9,'#e4e1d5','walk',4.5,e.angle);
 surface(p,.0313,h-l+.108,w,'#737980','street',7.72,e.angle);
 for(let t of [l,h]){
  const q=e.point(t);
  oval(q.x,.0148,q.z,w*.5+1.95,w*.5+1.95,'#e4e1d5','walk',16,4.5);
  oval(q.x,.0305,q.z,w*.5,w*.5,'#737980','street',16,7.72)
 }
}
function roadway({start:l,end:h,e}){
 const len=h-l,m=(l+h)*.5,p=e.point(m),a=e.angle,w=e.w;
 if(e.walkStreet){
  surface(p,.034,len+.18,w,'#e2cab1','walk',4.1,a);
  drawPassage(e,l,h,surface);return
 }
 const gutter=e.profile.sidewalk+.126;
 if(e.profile.softShoulder)surface(p,.013,len+.19,w+gutter*2,'#c2bca1','roughTrack',5.17,a);
 else surface(p,.013,len+.19,w+gutter*2,'#e4e3da','walk',5.17,a);
 const tint=e.profile.mark==='worn'?'#8b8c87':e.profile.type==='works'?'#6d7276':e.profile.type==='old'?'#797a77':e.profile.type==='lake'?'#6c7279':'#737980';
 const y=.034+(e.index%5)*.0006;
 if(e.profile.surface)drawSideRoad(e,l,h,y);
 else surface(p,y,len+.39,w,tint,'street',7.72,a);
 paveEdges(e,l,h);drawPassage(e,l,h,surface);
 if(xfSection(e))xfPaint(e,l,h,xfBand);
 else if(e.lakeArm)paintLakeArm(e,l,h);else if(e.kind!=='service')roadPaint(e,l,h);
 serviceSurface(e,l,h,false);streetWires(e,l,h,false);renminRoad(e,l,h,false);
 bridgework(e,l,h);directionBoards(e,l,h);northBoards(e,l,h);
 median(e,l,h);xfRails(e,l,h,false);if(!xfSection(e))crossings(e,l,h)
}
function outboundRoadway(e){
 const p={x:(e.x+e.X)*.5,z:(e.z+e.Z)*.5};
 // Real OSM road centerline, with a modest shoulder. No roadside buildings,
 // signs, or settlements are generated for the out-of-town corridor.
 surface(p,.012,e.L+.18,9.2,'#b9bdba','roughTrack',5.17,e.angle);
 surface(p,.031,e.L+.12,6.6,'#626a6d','street',7.72,e.angle);
}
function junction(v,detail){
 if(v.i===655)drawLakeFork(detail);
 const {x,z,links,w}=v;
 if(onDeck(x,z))return;
 if(v.merge||v.frontage&&!v.serviceAccess)return;
 if(!detail){
  if(links.length>1){
   const field=links.every(({e})=>e.profile.softShoulder);
   const margin=field?.52:Math.min(5,Math.max(...links.map(({e})=>e.profile.sidewalk))+.21);
   oval(x,.012,z,w/2+margin,w/2+margin,field?'#c2bca1':'#dedbcf',field?'roughTrack':'walk',16,5);
   oval(x,.032,z,w*.5,w*.5,'#737980','street',16,7)
  }return
 }
 for(const item of junctionFurniture(v)){
  const {e,u,d,X,Z,right,a,nt,portal,lamp}=item;
  if(e.walkStreet)continue;
  if(xfHeads(v,item,planar)){/* The plate below stays on the new mast. */}
  else if(lamp&&!portal){
   post(X,Z,.03,6.34,.103,v.i===308?'#252b2b':'#51565a','solid',7);
   post(X,Z,.04,1.33,.163,v.i===308?'#343b39':'#777d77','fine',6);
   let T=right+.44;
   beam([X,6.13,Z],[X+T*d,6.13,Z-T*u],.112,.086,v.i===308?'#272e2f':'#555e61','solid',6);
   let px=X+(right-.4)*d,pz=Z-(right-.4)*u;
   for(let q of [-.56,.56])beam([px+q*d,6.13,pz-q*u],[px+q*d,5.94,pz-q*u],.046,.046,'#444d4d','fine',7);
   planar(px,pz,a).B(0,5.88,0,1.833,.61,.353,'#212829','solid',true);
   for(let k=-1;k<=1;k++){
    const px1=px+k*d*.513-u*.212,pz1=pz-k*u*.513-d*.212;
    beam([px1,5.888,pz1],[px1+u*.093,5.888,pz1+d*.093],.199,.208,'#141c20','fine',9);
    face(px1-u*.018,5.888,pz1-d*.018,.378,.378,'#fff',k===-1?(nt?'signalB':'signalA'):k===0?'laneAmber'+nt:'laneGreen'+nt,a)
   }
  }else if(portal){
   post(X,Z,.036,5.94,.113,'#38413f','solid',8);
   const sx=X+2.035*d,sz=Z-2.035*u;
   beam([X,5.775,Z],[sx,5.775,sz],.075,.06,'#414644');
   box(sx,5.35,sz,1.55,.56,.22,'#222525');
   for(let i=-1;i<=1;i++)face(sx+.48*i,5.348,sz+.123,.379,.379,'#fff',i===0?'laneAmber0':i<0?'signalA':'laneGreen0')
  }else post(X,Z,.05,3.32,.065,'#48585b','fine',6);
  if(e.id){
   for(let s of [-1,1])labelFace('blueplate',e.id,X-s*u*.144,3.126,Z-s*d*.144,2.78,.772,a+(s<0?PI:0));
   planar(X,Z,a).B(0,3.126,0,2.806,.802,.153,'#dededc','fine',true)
  }
 }
}
function station(o){
 const {e,x,z,side}=o,horiz=Math.abs(e.u)>Math.abs(e.v),sgn=horiz?Math.sign(e.u)*side:-Math.sign(e.v)*side;
 const U=horiz?0:-sgn,V=horiz?-sgn:0,rot=Math.atan2(U,V);
 if(e.index===34)return xfStation(x,z,rot);
 const at=(k,l)=>[x+k*V+l*U,z-k*U+l*V];
 const b=(k,l,y,w,h,d,c,m)=>{const [u,v]=at(k,l);box(u,y,v,horiz?w:d,h,horiz?d:w,c,m)};
 for(let k of [-3.5,0,3.5])b(k,-.85,1.37,.12,2.71,.125,'#356666');
 b(0,-.86,1.31,6.94,1.52,.075,'#618e88','screenGlass');b(0,0,2.811,7.63,.171,2.58,'#275856');
 b(0,1.211,2.612,7.55,.264,.113,'#388978');b(0,1.221,2.422,7.55,.089,.113,'#d5d8b8','litDecor');
 if(e.k<16)sail(x,z,rot,9.674,4.255,3.007);
 const [u,v]=at(0,-.17);sitBench(u,v,rot);
 const [a,c]=at(0,-.711);labelFace('blueplate',e.id,a,1.66,c,2.71,.728,rot);
 stationDressing(o,rot,at,b)
}
// A tile's visual layers always travel together. Yield while decorating a
// *hidden* tile; never attach half a block (or a blank wall) to the scene.
function* furnish(c,detail){
 if(!detail){
  drawLandscape(c.x,c.z,tile);
  for(const row of c.rivers){waterfront(row);yield}
  if(c.footbridge){drawFootbridge();yield}
  if(c.eastFoot){drawEastFoot(c.eastFoot);yield}
  if(c.nursery)yield* drawNursery(c.nursery);
  for(const P of c.basins)quad(P,'#fff','water',P.flatMap(([x,y,z])=>[x/7,-z/7]),[0,1,0]);
  for(const row of c.turns)turnPaving(row);
  for(const row of c.streets){if(row.deck)drawDefeng(row);else roadway(row);yield}
  for(const row of c.outbound){outboundRoadway(row);yield}
 }
 if(c.westGarden){drawWestGarden(detail);yield}
 if(c.westBend){drawWestBend(c.westBend,detail);yield}
 if(c.southFringe)yield* drawSouthFringe(c.southFringe,detail);
 if(c.middleQuay)for(const item of c.middleQuay){drawMiddleQuay([item],detail);yield}
 if(c.parkRoad)yield* drawParkRoad(c.parkRoad,detail);
 if(c.meihua)yield* drawMeihua(c.meihua,detail);
 if(c.merges){drawMerges(c.merges,detail);yield}
 if(c.nanxiangSouth)yield* drawNanxiangSouth(c.nanxiangSouth,detail);
 if(c.northLinks)yield* drawNorthLinks(c.northLinks,detail);
 if(c.yongwei)yield* drawYongwei(c.yongwei,detail);
 if(c.channel)yield* drawChannel(c.channel,detail);
 if(c.rainbowReview)yield* drawRainbowReview(c.rainbowReview,detail);
 if(c.changxinShades)yield* drawChangxinShades(c.changxinShades,detail);
 if(c.jySouth&&!detail){drawJySouth(c.jySouth);yield}
 if(c.xfLanes&&!detail){drawXfLanes();yield}
 if(c.xfNotes&&!detail){for(const item of c.xfNotes)xfFrontNote(item);yield}
 if(c.centralSouth)yield* drawCentralSouth(c.centralSouth,detail);
 if(c.centralLinks)yield* drawCentralLinks(c.centralLinks,detail);
 if(c.nanxiangNorth)yield* drawNanxiangNorth(c.nanxiangNorth,detail);
 if(c.nanxiangBend)yield* drawNanxiangBend(c.nanxiangBend,detail);
 if(c.northJunction)yield* drawNorthJunction(c.northJunction,detail);
 if(c.westBranch)yield* drawWestBranch(c.westBranch,detail);
 if(c.waterSport)yield* drawWaterSport(c.waterSport,detail);
 if(c.frontSchool)yield* drawFrontSchool(c.frontSchool,detail);
 if(c.trafficAlley)yield* drawTrafficAlley(c.trafficAlley,detail);
 if(c.arcades){drawArcades(detail);yield}
 for(const v of c.verts){junction(v,detail);yield}
 for(const b of c.blocks){
  if(b.southShell)continue;
  buildingPad(b);
  if(b.infill){shellOnRing(b,detail);yield;continue}
  if(b.arcade){yield* arcadeStructure(b,detail);continue}
  if(jySouthFace(b,detail)||centralSouthFace(b,detail)||xfFrontFace(b,detail)){}
  else if(arcadeRow(b))yield* sideTerrace(b,detail);
  else if(!b.frontage||!shopHouse(b,detail))house(b,detail);
  if(detail)plinthShadow(b);else paintFronts(b);
  yield
 }
 buildingPad(null);
 if(detail){
  for(const row of c.streets){
   if(row.deck||row.e.walkStreet)continue;
   xfRails(row.e,row.start,row.end,true);
   const {start,end,e}=row;serviceSurface(e,start,end,true);median(e,start,end,true);streetWires(e,start,end,true);renminRoad(e,start,end,true);pavementWear(row);vergeBeds(row);backVerge(row);yield
  }
  for(const o of c.near){
   if(o.type===0)lamp(o.x,o.z,o.high,o.ang);
   else if(o.type===1)station(o);
   else if(!oldBlock(o.x,o.z))curbPaint(o);
   yield
  }
 }else for(const o of c.trees){if(!bankTree(o))streetTree(o);yield}
}
function finishGroup(c,detail,group){
 group.name=(detail?'streets:':'district:')+c.id;group.matrixAutoUpdate=false;
 const stats={tri:0,skipMirror:detail,streetLayer:true,distance:c.distance};group.traverseVisible(m=>{
  if(!m.geometry)return;
  const geom=m.geometry;stats.tri+=(geom.index?.count??geom.attributes.position?.count??0)/3*(m.isInstancedMesh?m.count:1)
 });
 group.userData=stats;group.visible=false;scene.add(group);return group
}
function build(c,detail){
 const key=detail?'close':'far';
 if(c[key])return c[key];
 if(inFlight?.c===c&&inFlight.detail===detail){
  const it=inFlight;inFlight=null;
  it.job.resume(Infinity);return c[key]=finishGroup(c,detail,it.job.group)
 }
 return c[key]=finishGroup(c,detail,chunkGroup(()=>{for(const step of furnish(c,detail)){}},true,true))
}
function remove(group){
 if(!group)return;group.removeFromParent();
 group.traverse(o=>{
  if(o.isInstancedMesh&&o.userData.fleet)o.dispose();
  if(o.geometry&&!o.geometry.userData.sharedInTown)o.geometry.dispose()
 })
}
const thresholds=()=>software?[351,137,97]:sim.quality===0?[426,187,106]:sim.quality===1?[478,207,117]:[524,241,129];
let prevX=1e6,prevZ=1e6,clock=0,high=-1,inFlight,queue=[],lastTime=0,lastYaw=0;
const counters={emergency:0,prepared:0,slices:0,worst:0,jumps:0,ready:0,active:0,details:0,shells:0};
const distanceTo=(x,z,c)=>Math.hypot(Math.max(0,Math.abs(x-c.x)-tile*.5),Math.max(0,Math.abs(z-c.z)-tile*.5));
// The horizon survives all changes in azimuth, speed and quality. Do not draw
// placeholders over the very close, sometimes hollow public buildings.
let skyline;
const outlineMeshes=[];
function background(){
 if(!skyline){
  const g=new T.BoxGeometry(),m=new T.MeshLambertMaterial({color:0xc9c4b9});
  skyline=new T.InstancedMesh(g,m,blocks.length+customRoofs.length);skyline.name='mapped skyline';
  skyline.frustumCulled=false;skyline.castShadow=false;skyline.receiveShadow=false;
  skyline.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(skyline)
 }
 for(const mesh of outlineMeshes)mesh.visible=false;
 let n=0,nRings=0;const M=new T.Matrix4();
 for(const c of active)if(!c.far?.visible&&c.distance<905)for(const b of c.skyOnly?c.blocks.concat(c.skyOnly):c.blocks){
  if(b.infill||b.outline&&!b.arcade){
   // One silhouette batch per tile, not one draw call per roof. Load the
   // same outline at horizon distance instead of an axis-aligned proxy.
   if(!c.rings){
    const g=c.rings=chunkGroup(()=>{for(const q of c.skyOnly?c.blocks.concat(c.skyOnly):c.blocks)
     if(q.infill||q.outline&&!q.arcade){buildingPad(q);outlineShell(q)}},false,true);
    g.name='mapped roof silhouettes';g.matrixAutoUpdate=false;scene.add(g);outlineMeshes.push(g)
   }
   c.rings.visible=true;nRings++;continue
  }
  if(b.arcade){
   if(!b.distant){
    const g=b.distant=chunkGroup(()=>{buildingPad(b);outlineShell(b)},false,true);
    g.name='mapped skyline: '+b.arcade.key;g.matrixAutoUpdate=false;
    scene.add(g);outlineMeshes.push(g)
   }
   b.distant.visible=true;continue
  }
  const visibleHeight=b.skylineH??b.h;
  M.makeScale(b.w-.08,visibleHeight,b.d-.08);M.setPosition(b.x,terrainY(b.x,b.z)+visibleHeight*.5,b.z);
  skyline.setMatrixAt(n++,M)
 }
 skyline.count=n;skyline.visible=n>0;skyline.instanceMatrix.needsUpdate=true;counters.shells=n+nRings
}
function sweepHidden(ms=software?1.42:2.18){
 if(!queue.length&&!inFlight)return;
 const start=performance.now(),limit=start+ms;
 while(performance.now()<limit){
  if(!inFlight){
   const task=queue.shift();if(!task)break;
   const {c,detail}=task;
   if(c.last!==clock||c[detail?'close':'far'])continue;
   inFlight={...task,job:progressiveGroup(furnish(c,detail),true)}
  }
  const {job,c,detail}=inFlight;
  if(!job.resume(limit))break;
  c[detail?'close':'far']=finishGroup(c,detail,job.group);
  exteriorMaps(job.group);
  counters.prepared++;inFlight=null
 }
 counters.slices++;counters.worst=Math.max(counters.worst,Math.round(10*(performance.now()-start))*.1)
}
export function streamStats(){
 const [far,near,buffer]=thresholds(),p=cam.position;
 let missing=0,needed=0,late=0,detailLate=0,visible=0;
 for(const c of active){
  const d=distanceTo(p.x,p.z,c);
  if(d<far-5&&!c.far?.visible)missing++;
  if(d<far+buffer*.5){needed++;if(!c.far)late++}
  if(d<near+buffer*.5&&!c.close)detailLate++;
  if(c.far?.visible)visible++
 }
 return {...counters,queued:queue.length+Number(!!inFlight),missing,needed,late,detailLate,visible,far,near,buffer}
}
export function urbanFrame(t,force){
 const p=cam.position;updateLanterns(sim.time);waterLights();
 const delta=Math.hypot(p.x-prevX,p.z-prevZ),jump=delta>143;
 const [far,near,buffer]=thresholds();
 const turn=Math.abs(cam.rotation.y-lastYaw);lastYaw=cam.rotation.y;
 if(!force&&!jump&&delta<4.64&&sim.quality===high){
  // Turning on the spot cannot make a new tile necessary: the ring is
  // omnidirectional. Spend long idle frames on prefetch, not input frames.
  if(delta>.02||turn<.0024)sweepHidden(delta<.02?4.15:2.13);
  return
 }
 const synchronise=jump||sim.quality!==high||force;
 if(jump)counters.jumps++;
 const elapsed=Math.max(.08,t-lastTime);
 // Keep one extra tile of look-ahead on fast roads. The previous 132 m lead
 // was enough for walking but left a high-speed approach with only a few
 // seconds to finish a far shell; starting the queue earlier does not alter
 // collision or visibility bands, it only gives the hidden tile more build
 // time before it enters the horizon.
 const s=jump||!delta?0:Math.min(1,delta/(elapsed*14.4)),lead=160*s;
 const vx=(p.x-prevX)/(delta||1)*lead,vz=(p.z-prevZ)/(delta||1)*lead;
 const ir=Math.floor(p.x/tile),jr=Math.floor(p.z/tile);
 clock++;prevX=p.x;prevZ=p.z;high=sim.quality;lastTime=t;
 queue=[];let refresh=false;let ready=0,nClose=0;
 for(let di=-5;di<=5;di++)for(let dj=-5;dj<=5;dj++){
  const i=di+ir,j=dj+jr;
  let c=grid.get(i*10000+j);
  if(!c&&Math.abs(di)+Math.abs(dj)<6)c=entry((i+.5)*tile,(j+.5)*tile);
  if(!c)continue;
  const d=distanceTo(p.x,p.z,c);
  if(d>926)continue;
  const look=Math.min(d,distanceTo(p.x+vx,p.z+vz,c));
  c.last=clock;c.distance=d;active.add(c);
  const show=d<far+(c.far?.visible?42:0),close=d<near+(c.close?.visible?35:0);
  for(const detail of [false,true]){
   const id=detail?'close':'far',radius=detail?near:far,visible=detail?close:show;
   if(!c[id]){
    if(visible||synchronise&&d<radius+buffer*.54){
     if(!synchronise)counters.emergency++;
     build(c,detail);if(d<253)refresh=true
    }else if(look<radius+buffer&&!(inFlight?.c===c&&inFlight.detail===detail)){
     queue.push({c,detail,rank:Math.min(d,(look+d)*.5)-radius})
    }
   }
   if(c[id]){
    c[id].visible=visible;c[id].userData.distance=d;
    if(visible){if(detail)nClose++;else ready++}
    if(d>=radius+buffer+154&&!visible){remove(c[id]);c[id]=null}
   }
  }
 }
 if(inFlight&&inFlight.c.last!==clock){remove(inFlight.job.group);inFlight=null}
 for(const c of active)if(c.last!==clock){
  if(c.far)c.far.visible=false;if(c.close)c.close.visible=false;
  if(clock-c.last>12||jump){
   remove(c.far);remove(c.close);c.far=c.close=null;active.delete(c)
  }
 }
 counters.ready=ready;counters.active=active.size;counters.details=nClose;
 queue.sort((a,b)=>a.rank-b.rank);
 background();followSun(p.x,p.z,refresh);
 if(!synchronise)sweepHidden()
}
export const townStats=()=>({streaming:counters.ready,prefetch:{waiting:queue.length+Number(!!inFlight),ready:counters.prepared,late:counters.emergency,farBodies:counters.shells},tiles:grid.size,roads:streets.length,buildings:blocks.length,triangles:[...active].reduce((n,c)=>n+(c.far?.visible?c.far.userData.tri:0)+(c.close?.visible?c.close.userData.tri:0),0)});

