import {prepareLakeFork,configureLakeFork,lakeReserve} from './lakeIslandsPlan.js';
import {streetLedge,bindTownClimb} from './climb.js';
import {cxReplaced,cxBlocks,installCx,cxReserve} from './changxinShadesPlan.js';
import {rainbowReviewRoofs} from './rainbowReviewPlan.js';
import {chBlocks,chWater,chReplace,chWalk,chFootprint} from './channelPlan.js';
import {centralSouthBlocks,centralSouthReplaced,centralSouthObjects} from './centralSouthPlan.js';
// One continuous world. Based on a generalised OpenStreetMap extract, not a live tile service.
// All lengths, junctions, route finding, map and collision use this same road dataset.
import {installBeixing} from './beixingPlan.js';
import {hongjiLanes,hongjiPlaza,laneAprons,zooCorner,arcadeAt,arcadeWings,courtVoid,starCourt,starPoints,courtTrees,westGate} from './hongjiPlan.js';
import civicRoofs from './civicRoofs.json';
import nanyangRoofs from './nanyangRoofs.json';
import jySouthRoofs from './jinyuSouthRoofs.json';
import xfEdgeRoofs from './xfEdgeRoofs.json';
import hdEdgeRoofs from './hdEdgeRoofs.json';
import jyWings from './jinyuWings.json';
import marketRoofs from './marketRoofs.json';
import {infillBlocks,satReplacedIds,satBlocks} from './infillPlan.js';
import {southBlocks,southCanals,southFit} from './southPlan.js';
import {nurseryReplaced,nurseryPonds,nurseryBlocks} from './nurseryPlan.js';
import {middleReplaced,middleApproaches,middleBlocks} from './middlePlan.js';
import {parkRoadReplaced,parkRoadApproaches,parkRoadBlocks} from './parkRoadPlan.js';
import {meihuaReplaced,meihuaApproaches,meihuaBlocks,meihuaPonds} from './meihuaPlan.js';
import {nanxiangSouthBlocks,nanxiangSouthReplaced,nanxiangSouthApproaches} from './nanxiangSouthPlan.js';
import {splitHealthRoad,healthObjects,healthTransfer,healthReturn} from './healthPassage.js';
import {centralLinksBlocks,centralLinksReplaced,centralLinksApproaches} from './centralLinksPlan.js';
import {yongweiBlocks,yongweiApproaches,yongweiReplaced,yongweiCanals,yongweiPonds} from './yongweiPlan.js';
import {northLinksBlocks,northLinksReplaced,northLinksApproaches,northLinksCanals,northLinksFootprint,northLinksOnBridge} from './northLinksPlan.js';
import {nanxiangNorthBlocks,nanxiangNorthReplaced,nanxiangNorthApproaches} from './nanxiangNorthPlan.js';
import {nanxiangBendBlocks,nanxiangBendReplaced,nanxiangBendPonds} from './nanxiangBendPlan.js';
import {northBlocks,northReplaced,northApproaches} from './northJunctionPlan.js';
import {westBranchReplaced,westBranchApproaches,westBranchBlocks,westBranchLaneEdges} from './westBranchPlan.js';
import {waterSportReplaced,waterSportApproaches,waterSportBlocks,waterSportLaneEdges} from './waterSportPlan.js';
import {frontSchoolBlocks,frontSchoolReplaced,frontSchoolApproaches,frontSchoolPonds} from './frontSchoolPlan.js';
import {trafficAlleyBlocks,trafficAlleyReplaced,trafficAlleyApproaches} from './trafficAlleyPlan.js';
import eastExtraRoofs from './eastExtraRoofs.json';
import {corrections,corridor,roadName,outerRoutes} from './roadNames.js';
import {eastLinks,eastRoutes,eastVertices} from './eastLinks.js';
import {fuminLinks,fuminCanals} from './fuminLink.js';
import repairs from './junctionRepairs.json';
import {appendService,serviceData,serviceNodes,serviceTurn,configureService,serviceMedians,flareWidth} from './servicePlan.js';
import {nanxiangWestReplaced,finishNanxiangWest,inWestOpening} from './nanxiangWestPlan.js';
import {westCanals,westReplaced} from './westBendPlan.js';
import {eastOnBridge,eastPonds,eastFootprint,eastReplaced,eastFrontRoofs,eastTower} from './eastFootPlan.js';
import {roadWidth,streetType,joinProfile} from './roadProfiles.js';
import {deckSpan,deckRail,onDeck,bridgeLift,ordinate} from './defengGrade.js';
import baseData from './district.json';
import {eastPlaces,eastJumps,excludeEast} from './eastData.js';
import {schoolPlace,juniorNotch,replaceSchoolRoof} from './schoolPlan.js';
import {remotePlaceTuples,remoteMeta,remoteAttractions} from './remoteAttractions.js';
import {outboundNear} from './remoteRoads.js';
import {remotePaths} from './remotePaths.js';
import {verifiedCivicRoofs} from './verifiedCivicRoofs.js';
import {streetProofXf} from './streetProofXf.js';
import {surveyRemovals,surveyBlocks} from './frontageSurveyPlan.js';
// Enrich a copy: the untouched official extract stays reproducible. Keep
// style indices of the other roofs stable when a hand-built place replaces one.
const D={...baseData,places:[...baseData.places,...eastPlaces,...remotePlaceTuples],routes:[...baseData.routes,['军政巷',7.6]],walkingQuarter:{name:'鸿基汇金购物公园',paths:hongjiLanes,plaza:hongjiPlaza,arcadeWings,starCourt,starPoints,courtTrees,westGate}};
D.streetProofXf=streetProofXf;
D.places=D.places.map(schoolPlace);
D.water=[...baseData.water,...fuminCanals,...westCanals,...southCanals,...northLinksCanals,...yongweiCanals,...chWater];
// The narrow channel crosses Tonggang BETWEEN the two staggered striped
// gaps. The water runs under the continuous middle of the little bridge.
D.water.push(['',13.44,[[-758.46,-2093.6],[-758.7,-1811.25],[-757.9,-1692.72],[-757.8,-1573.65]]]);
D.ponds=[...baseData.ponds,...eastPonds,...nurseryPonds,...meihuaPonds,...nanxiangBendPonds,...frontSchoolPonds,...yongweiPonds];
// 2016 and 2022 views agree at both ends of the lake → Tonggang corridor.
D.routes=[...D.routes,...corrections,...eastRoutes,...outerRoutes].map(([name,w],k)=>[roadName(k,name),roadWidth(k,w)]);
D.edges=baseData.edges.map(([a,b,k],i)=>[a,b,(a===522&&b===963||a===963&&b===482)?276:corridor(k,i)]);
const newLinks=[...fuminLinks,...eastLinks];
D.verts=[...baseData.verts,...eastVertices];
// The original west endpoint of OSM 855391331 is beside (not on) the
// elevated S226 bridge. Snapping it to the centre had created a signalised
// T-junction and a zebra crossing in the middle of the raised approach.
D.edges[811][0]=D.verts.push([273.9,-3691.4])-1;
// Each replaced part keeps its old identity. A split is a junction, not
// another street, and is made only where a crossing was actually observed.
if(D.verts.length!==repairs.firstVertex)throw Error('Rebuild reviewed junctions');
D.verts.push(...repairs.vertices);
const endpointFixes=new Map();
for(const p of repairs.endpointFixes||[]){
 if(D.verts[p.v].some((n,i)=>n!==p.was[i])||D.edges[p.edge][1]!==p.v)throw Error('Mismatched end '+p.v);
 D.verts[p.v]=p.at;endpointFixes.set(p.edge,p)
}
for(const [i,{was,end}] of Object.entries(repairs.heads)){
 const e=D.edges[i];
 if(e[0]!==was[0]||e[1]!==was[1])throw Error('Mismatched junction '+i);
 e[1]=end
}
newLinks.push(...repairs.links);
appendService(D,newLinks);
for(const f of serviceData.fixes)endpointFixes.set(f.index,f);
for(const [i,f]of Object.entries(serviceData.heads))endpointFixes.set(+i,f);
D.linksAdded=newLinks.map(({a,b,k,source,provenance,splitOf,kind,oneWay,series})=>({a,b,k,source,provenance,splitOf,kind,oneWay,series}));
for(const {a,b,k} of newLinks)D.edges.push([a,b,k]);
splitHealthRoad(D);prepareLakeFork(D);
import {PI,clamp,inPoly,groundHeight} from './layout.js';
import {westAxis} from './homePlan.js';
export {D};
export const meters=(v)=>v>=1000?(v/1000).toFixed(1)+' km':Math.max(0,Math.round(v))+' m';
export const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const dist=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z);
export const angle=(p,q)=>Math.atan2(q.x-p.x,p.z-q.z);
export const places=D.places.map(([id,name,subtitle,road,x,z,deg,x0,z0,x1,z1],i)=>{
 const rot=deg*PI/180,c=Math.round(Math.cos(rot)),s=Math.round(Math.sin(rot));
 const world=(u,v)=>({x:x+c*u+s*v,z:z-s*u+c*v});
 const local=(u,v)=>({x:c*(u-x)-s*(v-z),z:s*(u-x)+c*(v-z)});
 const center=world((x0+x1)*.5,(z0+z1)*.5);
 const w=Math.abs(c*(x1-x0)+s*(z1-z0)),d=Math.abs(c*(z1-z0)+s*(x1-x0));
 const district=D.quarters[id],park=D.walksites?.[id]?.extent;
 const gap=(a,b)=>{
  let d0=Math.max(Math.abs(a-center.x)-w*.5,Math.abs(b-center.z)-d*.5);
  if(id==='jf')d0=Math.max(d0,juniorNotch(a,b));
  if(id==='yx'&&b>2068&&d0<=0&&onRoad(a,b,.35))return 1.3;
  if(park&&d0<13){
   if(d0<=0&&!inPoly(a,b,park))return 13;
   // A through street still belongs to the city, not to a pedestrian-only park.
   if(d0<=0&&onRoad(a,b,.35))return 1.3
  }
  if(!district||d0>12)return d0;
  // A bounding rectangle is valid for streaming, not for deciding which
  // house, yard or road the visitor is actually in.
  let near=Infinity;
  for(let r of district.regions)near=Math.min(near,Math.max(r[0]-a,r[1]-b,a-r[2],b-r[3]));
  return near
 };
 const p={id,district,name,subtitle,road,x,z,c,s,rot,world,local,x0,x1,z0,z1,center,w,d,gap,i,remote:remoteMeta(id),
  jump:remoteMeta(id)?{x,z,yaw:-rot,pitch:.08}:{...eastJumps[id]?{...eastJumps[id]}:{...world(0,[16.7,8,8,8,11,8,10,14,9.2,0,0,12.7,8.4,1.4][i]),pitch:[.055,.055,.055,.065,.096,.074,.04,.035,.175,.109,.155,.155,.096,.058][i],yaw:-rot}}};
 if(id==='yx')Object.assign(p.jump,{...world(-2.363,8.531),yaw:-rot-.445,pitch:.064});
 if(id==='sa'){
  p.subtitle='大丰烈士陵园 · 幸福东大街 21 号';
  Object.assign(p.jump,{x:3221,z:46.4,pitch:.162})
 }
 if(id==='sd')Object.assign(p.jump,{x:4228,z:-812.7,yaw:-.528,pitch:.093});
 if(id==='xy')Object.assign(p.jump,{x:10.32,z:457.3,yaw:-3.076,pitch:.153});
 if(id==='xq')Object.assign(p.jump,{x:2207.47,z:94.73,yaw:-2.755,pitch:.159});
 if(id==='hs')Object.assign(p.jump,{x:2008.18,z:596.08,yaw:1.714,pitch:.167});
 if(!i)Object.assign(p.jump,{x:12.1,yaw:-.158});
 return p
});
export const sites=Object.fromEntries(places.map(p=>[p.id,p]));
export const siteAt=(x,z,r=0)=>places.find(p=>p.gap(x,z)<=r);
// Several paths start just OUTSIDE the polygon, in the setback between the
// street and the first shop. Reserve their full walkable width before placing
// streetscape objects, not just the parts within the district rectangle.
const laneEnds=[...laneAprons,{x:5699.8,z:370.45,r:5.65},{x:2631.3,z:609.55,r:5.2},{x:2601.2,z:464.73,r:6.45},{x:2706.65,z:823.52,r:3.5},{x:2706.65,z:878.2,r:3.5}];
laneEnds.push({x:1478.46,z:2073.55,r:3.02});
laneEnds.push(...middleApproaches,...parkRoadApproaches,...meihuaApproaches,...waterSportApproaches,...westBranchApproaches,...northApproaches,...nanxiangSouthApproaches,...nanxiangNorthApproaches,...northLinksApproaches,...yongweiApproaches,...centralLinksApproaches,...frontSchoolApproaches,...trafficAlleyApproaches);
// Shop-house alleys on Junzheng and double-height passages on Linye.
// These public threshold cuts do not create roads inside the courtyards.
laneEnds.push({x:2880.45,z:543.98,r:2.08},{x:1684.21,z:106.82,r:3.12},
 {x:1693.37,z:107.49,r:3.22},{x:1683.91,z:146.79,r:2.44},
 {x:1692.18,z:169.13,r:3.14},{x:1683.24,z:173.16,r:2.94});
// The south gate of Xinghe and the opposing gap in the podium are offset.
laneEnds.push({x:6411.85,z:522.09,r:7.65},{x:6399.05,z:538.1,r:5.32});
for(const sector of places)if(sector.district)for(const [width,path] of sector.district.paths){
 for(const i of [0,path.length-1]){
  const [x,z]=path[i],r=width*.5;
  if(sector.gap(x,z)>=-6)laneEnds.push({x,z,r})
 }
}
export const publicApproaches=laneEnds;
export const acrossApproach=(x,z,pad=.55)=>laneEnds.some(p=>Math.abs(x-p.x)<p.r+pad&&Math.abs(z-p.z)<p.r+pad);
export const withinSchool=(x,z)=>x>=-361&&x<=122&&z>=-388&&z<=.4;
export const townBounds=(x,z,pad=0)=>
 (x>=-3959+pad&&x<6845-pad&&z>=-2090+pad&&z<=4600-pad)||
 inWestOpening(x,z,pad)||
 (x>=20+pad&&x<6550-pad&&z>=-2812+pad&&z<=-1712-pad)||
 (x>=-749+pad&&x<1550-pad&&z>=-7340+pad&&z<=-1700-pad)||
 (x>=1070+pad&&x<2825-pad&&z>=-7040+pad&&z<=-2022-pad)||
 // 南阳中学港区飞地：只开放校园及其近旁公共落脚范围。
 (x>=26820+pad&&x<27820-pad&&z>=-2900+pad&&z<=-1800-pad)||
 // 城东大丰人民医院 / 妇幼保健院院区飞地：开放院前广场与步行入口。
 (x>=7950+pad&&x<8440-pad&&z>=-240+pad&&z<=120-pad)||
 // Isolated, verified attraction footprints.  They intentionally do not
 // create a road corridor between the city and the attraction.
 remoteAttractions.some(a=>x>=a.x-a.w*.5+pad&&x<=a.x+a.w*.5-pad&&z>=a.z-a.d*.5+pad&&z<=a.z+a.d*.5-pad)||
 outboundNear(x,z,pad);
export const vertices=D.verts.map(([x,z],i)=>({x,z,i,links:[],w:0}));
serviceNodes(vertices);
// Xingfu East: centralLinks/frontN and shortArms/a26 show a continuous
// white rail at Daxin. At Gongshang the ground view still shows a gap.
D.rightOnly=[...(repairs.rightOnly||[]),{v:27,k:1}];
for(const {v,k} of D.rightOnly)vertices[v].rightOnly=k;
D.turnbacks=[...(repairs.turnbacks||[]),serviceData.westEnd.turnback];
for(const q of D.turnbacks)vertices[q.v].turnback=q;
const bins=new Map();
const STEP=96;
export function binRange(x,z,w,d,fn){
 for(let a=Math.floor((x-w)/STEP);a<=Math.floor((x+w)/STEP);a++)
 for(let b=Math.floor((z-d)/STEP);b<=Math.floor((z+d)/STEP);b++)fn(a*10000+b)
}
const empty={streets:[],buildings:[],rivers:[],trees:[],turns:[]};
export function bin(x,z){return bins.get(Math.floor(x/STEP)*10000+Math.floor(z/STEP))||empty}
export function register(k,id,x,z,w,d){
 if(k==='buildings')streetLedge(id);
 binRange(x,z,w,d,i=>{
  let b=bins.get(i);if(!b){b={streets:[],buildings:[],rivers:[],trees:[],turns:[]};bins.set(i,b)}
  b[k].push(id)
 })
}
function segment(a,b,w,name){
 const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||.1,u=dx/L,v=dz/L;
 const e={a,b,w,name,L,u,v,x:(a.x+b.x)/2,z:(a.z+b.z)/2,angle:Math.atan2(v,u),
   point:(d,side=0)=>({x:a.x+d*u-v*side,z:a.z+d*v+u*side})};
 return e
}
export const streets=D.edges.map(([ai,bi,k],i)=>{
 const a=vertices[ai],b=vertices[bi],[n,w]=D.routes[k];
 const extra=newLinks[i-baseData.edges.length],fix=endpointFixes.get(i),source=extra?.source??baseData.edges[i][2],W=k===45?roadWidth(k,w,i,source):fix?.width??extra?.width??roadWidth(k,w,i,source);
 const e=segment(a,b,W,n||'街巷');e.index=i;e.k=k;e.source=source;e.id=n;
 // The stretch between Dahua and the south row of stone bollards is
 // public pedestrian paving, not a two-way motor street. Keep its ID for
 // the map, the walk/cycle graph and existing saved destinations.
 if(i===838)e.walkStreet=true;
 if(extra){e.sideCodes=extra.cover;e.kind=extra.kind;e.splitOf=extra.splitOf;e.oneWay=!!extra.oneWay;e.slip=extra.slip;e.series=extra.series}
 else if(fix)e.sideCodes=fix.cover;
 else if(repairs.heads[i])e.sideCodes=repairs.heads[i].cover;
 e.deck=deckSpan(e);
 a.links.push({e,to:b});b.links.push({e,to:a});
 a.w=Math.max(W,a.w);b.w=Math.max(W,b.w);
 if(!e.slip)register('streets',e,e.x,e.z,Math.abs(a.x-b.x)*.5+49,Math.abs(a.z-b.z)*.5+49);return e
});
configureLakeFork(D,vertices,streets,register);
D.sectionWidths=streets.map(e=>e.w);
// Directional gaps differ on opposite sides of the same carriageway.
// Keep a separate layer for low islands, never an extra central barrier.
for(const r of [...waterSportLaneEdges,...westBranchLaneEdges])(streets[r.index].outerIslands??=[]).push(r);
D.sourceGroups=streets.map(e=>e.source);
// Layer over the original [from,to,group] triples. Direction always means
// from → to. Keep a stable index even where the detailed approach curves.
D.edgesShaped=streets.filter(e=>e.oneWay).map(e=>({edge:e.index,oneWay:true,kind:e.lakeArm||e.kind||'link'}));
// Slip lanes use their own OSM geometry. Manual driving is continuous;
 // route choice uses the paired through carriageways at the same junction.
export const turnLanes=D.turnLanes.flatMap(([way,w,pts])=>pts.slice(1).map(([x,z],i)=>{
 const e=segment({x:pts[i][0],z:pts[i][1]},{x,z},w,'转弯车道');e.way=way;
 register('turns',e,e.x,e.z,Math.abs(e.u)*e.L*.5+14,Math.abs(e.v)*e.L*.5+14);return e
}));
installCx(D,streets,segment,register);
export const rivers=D.water.flatMap(([name,w,line])=>line.slice(1).map(([x,z],i)=>{
 const e=segment({x:line[i][0],z:line[i][1]},{x,z},w,name);
 // The narrow towpath cutback is specific to Fumin; the west bridges
 // carry a full-width footway like the other urban channels.
 if(fuminCanals.some(q=>q[2]===line)||chWater.some(q=>q[2]===line))e.streetWater=true;
 if(chWater.some(q=>q[2]===line))e.earthBank=true;
 register('rivers',e,e.x,e.z,Math.abs(e.u)*e.L*.5+w/2+4,Math.abs(e.v)*e.L*.5+w/2+4);return e
}));
let skipped=0;
export const blocks=[...D.buildings,...civicRoofs,...westGate.shells,...eastExtraRoofs,...eastFrontRoofs,...marketRoofs,...jySouthRoofs,...jyWings.south,...hdEdgeRoofs,...xfEdgeRoofs,jyWings.white,jyWings.rear,jyWings.shutter].map(([x,z,w,d,h,k,frontage],i)=>{
 while(D.styleGaps?.[skipped]===i+skipped)skipped++;
 if(satReplacedIds.has(i+skipped)||surveyRemovals.has(i+skipped))return null;
 if(cxReplaced(x,z))return null;
 // Two merged shopping blocks and their rear strips had swallowed all
 // the lanes south of the school. See research/civic/yongwei/二小校前复核.md.
 if(x===3412&&z===29||x===3604&&z===96||x===3664&&z===110||x===3581&&z===119||x===3580&&z===148)return null;
 if(x===3421&&z===94||x===3472&&z===92||x===3541&&z===95){frontage='xf-red';h=x===3472?18.1:15.46}
 if(x===3666&&z===21){frontage='xf-east';h=7.67}
 if(x===3730&&z===29){frontage='xf-eastCorner';h=18.23}
 if(chReplace(x,z)||nanxiangWestReplaced(x,z,w,d)||excludeEast(x,z,w,d)||replaceSchoolRoof(x,z)||eastReplaced(x,z)||westReplaced(x,z)||nurseryReplaced(x,z)||middleReplaced(x,z)||parkRoadReplaced(x,z))return null;
 // On the north side of Ruifeng the two ground views show a fence
 // around open ground. The coarse mask also included part of Fukang.
 if(x===2489&&z===4486||meihuaReplaced(x,z)||waterSportReplaced(x,z)||westBranchReplaced(x,z)||northReplaced(x,z)||nanxiangBendReplaced(x,z)||nanxiangSouthReplaced(x,z)||nanxiangNorthReplaced(x,z)||northLinksReplaced(x,z)||yongweiReplaced(x,z)||centralSouthReplaced(x,z)||centralLinksReplaced(x,z)||frontSchoolReplaced(x,z)||trafficAlleyReplaced(x,z))return null;
 if(x===2861&&z===580||x===1658&&(z===114||z===161))return null;
 if(x===2871&&z===554){frontage='salt';h=7.39}
 if(x===2871&&z===532){frontage='dentist';h=8.18}
 if(x===2989&&z===-381){frontage='ochre';h=13.82}
 // The coarse western factory polygons swallow the first house row
 // beside the canal. Retain the back sheds, clip only the eastern end.
 if(x===1879&&z===3561){x=1863;w=52}
 if(x===1871&&z===3791){x=1857;w=38}
 [x,z,w,d]=southFit(x,z,w,d);
 // The two views of the paved forecourt (2016 and 2022) agree with the
 // satellite image: no 13-metre block between the two wings of the square.
 if(x===2621&&z===440||courtVoid(x,z))return null;
 const wing=x>2766&&x<2820&&z>=650&&z<732?arcadeAt(x,z):null;
 // The star paving was interpreted as three small buildings. Use the
 // registered polygonal arcades in place of the three rectangular masses.
 if(wing)({x,z,w,d,h}=wing);
 // The narrow low-rise terraces framing the plaza cast short shadows; the
 // original height-class guesses on this pair were 41 and 40 m.
 if(x===2747&&z===721||x===2858&&z===741)h=14.3;
 // A single mass in the original roof extraction had captured only the
 // rotunda of the post office at the NW end of Renmin bridge.
 if(x===2616&&z===800){x=2608;z=790.5;w=32;d=34;h=13.1}
 if(x===2676&&z===795)h=19.9;
 // Counting visible floors is more reliable here than the district height class.

 if(x===2831&&z===781)h=20.16;
 if(x===2839&&z===611)h=8.82;
 if(x===2839&&z===631)h=11.18;
 if(x===2850&&z===674)h=14.3;
 if(x===2676&&z===946)h=22.27;
 // The pharmacy's tall block stops at the drive. The pink shop and
 // the salon west of it are lower, detached masses. Keep the bank face.
 if(x===1912&&z===1176)[x,z,w,d,h,k]=jyWings.corner;
 const tower=eastTower(x,z);if(tower)[w,d,h]=tower;
 const b={x,z,w,d,h,k,i:i+skipped};if(frontage)b.frontage=frontage;
 // The southeast hotel and the shorter white building are not one
 // extrusion. The same clipped hotel corner is used on the map and on foot.
 if(x===jyWings.corner[0]&&z===jyWings.corner[1])b.outline=jyWings.cornerOutline;
 if(wing){b.arcade=wing;b.outline=wing.outline}

 register('buildings',b,x,z,b.w/2+2,b.d/2+2);return b
}).filter(Boolean);
for(const [x,z,w,d,h,k,civicId] of verifiedCivicRoofs){
 const b={x,z,w,d,h,k,i:blocks.length,verifiedCivic:true,civicId};
 blocks.push(b);register('buildings',b,x,z,w/2+2,d/2+2)
}
// 南阳中学 is a verified port-zone school parcel, outside the contiguous
// downtown road graph. Keep it as a teleportable exterior enclave rather
// than inventing a twenty-kilometre connecting road.
for(const q of nanyangRoofs.items){
 const b={x:q.x,z:q.z,w:q.w,d:q.d,h:q.h,k:3,i:blocks.length,outline:q.outline,portSchool:true,portAnchor:!!q.anchor};
 blocks.push(b);register('buildings',b,b.x,b.z,b.w/2+2,b.d/2+2)
}
// Preserve all original random seeds when additional geometric evidence is
// available. Named blocks are never displaced by an automatic footprint.
for(const b of [...infillBlocks,...satBlocks,...southBlocks]){
 if([20276,20277,20283,20284].includes(b.i))continue; // 广济医院的核实楼体取代同一地点的轮廓
 if(b.x===3474.8&&b.z===31.25)continue; // replaced by the full terrace west of the zebra
 if(cxReplaced(b.x,b.z))continue;
 if(chReplace(b.x,b.z)||nurseryReplaced(b.x,b.z)||middleReplaced(b.x,b.z)||parkRoadReplaced(b.x,b.z)||meihuaReplaced(b.x,b.z)||waterSportReplaced(b.x,b.z)||westBranchReplaced(b.x,b.z)||northReplaced(b.x,b.z)||nanxiangBendReplaced(b.x,b.z)||nanxiangSouthReplaced(b.x,b.z)||nanxiangNorthReplaced(b.x,b.z)||northLinksReplaced(b.x,b.z)||yongweiReplaced(b.x,b.z)||centralSouthReplaced(b.x,b.z)||centralLinksReplaced(b.x,b.z)||frontSchoolReplaced(b.x,b.z)||trafficAlleyReplaced(b.x,b.z))continue;
 blocks.push(b);register('buildings',b,b.x,b.z,b.w/2+2,b.d/2+2)
}
// Evidence-screened frontage roofs for the verified main-road corridors.
// These are independent from CBRA replacements and share the same render,
// map and collision path as every other building footprint.
for(const b of surveyBlocks){
 blocks.push(b);register('buildings',b,b.x,b.z,b.w/2+2,b.d/2+2)
}
// Export the same roof set the player sees. The raw CBRA extract remains unchanged.
// Horticultural structures use their own glazing and trusses, not a
// commercial street frontage. The collision grid and map still need them.
export const customRoofs=[...nurseryBlocks,...middleBlocks,...parkRoadBlocks,...meihuaBlocks,...waterSportBlocks,...westBranchBlocks,...northBlocks,...nanxiangBendBlocks,...nanxiangSouthBlocks,...nanxiangNorthBlocks,...northLinksBlocks,...yongweiBlocks,...chBlocks,...centralSouthBlocks,...centralLinksBlocks,...frontSchoolBlocks,...trafficAlleyBlocks,...rainbowReviewRoofs];
customRoofs.push(...cxBlocks);
for(const b of customRoofs)register('buildings',b,b.x,b.z,b.w/2+2,b.d/2+2);
healthObjects(register);centralSouthObjects(register);
for(const [x,z]of jyWings.porch)register('trees',{x,z,r:.196},x,z,.72,.72);
const mapRoofs=[...blocks,...customRoofs];
D.buildings=mapRoofs.map(({x,z,w,d,h,k})=>[x,z,w,d,h,k]);
D.roofOutlines=mapRoofs.flatMap((b,j)=>b.outline?[[j,b.outline]]:[]);
D.derived={...D.derived,exteriorRings:{source:'Che et al. 2024 · CC BY 4.0 · https://doi.org/10.5281/zenodo.12674244',overlay:infillBlocks.length,satReplaced:satReplacedIds.size,satBuildings:satBlocks.length,surveyBuildings:surveyBlocks.length,notes:'Additional outlines and CBRA-replaced individual footprints rounded in the local frame and screened against CBRA, WorldCover, CNBH and game clearances. Heights and facade styles are approximate.'}};
D.footbridges=[{road:'大华路',near:'大新南路',width:6.03,ends:[[2706.65,823.52],[2706.65,878.2]],type:'stairs'},...eastFootprint,...northLinksFootprint];
D.localCrossings=[chFootprint];
export const project=(e,x,z)=>clamp((x-e.a.x)*e.u+(z-e.a.z)*e.v,0,e.L);
export function d2(e,x,z){
 const t=project(e,x,z),dx=x-e.a.x-e.u*t,dz=z-e.a.z-e.v*t;
 return dx*dx+dz*dz
}
export function closestRoad(x,z,full=true,name=''){
 let min=Infinity,e=null;
 function find(es){
  for(const s of es){
   if(s.slip||name&&s.id!==name)continue;
   const d=d2(s,x,z);
   if(d<min){min=d;e=s}
  }
 }
 find(bin(x,z).streets);if(full&&min>46*46)find(streets);
 if(!e)return null;
 const t=project(e,x,z);
 return {...e.point(t),d:Math.sqrt(min),t,e}
}
for(const p of places){
  // Isolated attractions deliberately have no fabricated connecting street.
  // Do not ask the city-road resolver to invent a stop for their map-only
  // entry point; the map uses the attraction's own teleport jump instead.
  if(p.remote){p.stop=null;p.kerb=0;p.rise=9;continue}
 p.stop=closestRoad(p.x,p.z,true,p.road);
 p.kerb=Math.min(2.9,p.stop.e.w/4);
 p.rise=p.i<1?20:9;
}
// Slip roads were surveyed against separate carriageways, whereas the
// simplified in-game road has one centreline. Clip a rail wherever a mapped
// turning lane merges across that line. Do not move the road or disable
// collisions: the rendered and the solid rail must both stop at the gap.
function cutTurningPaths(e,cuts){
 for(const t of turnLanes){
  if(Math.abs(e.x-t.x)>Math.abs(e.u)*e.L/2+Math.abs(t.u)*t.L/2+7||
     Math.abs(e.z-t.z)>Math.abs(e.v)*e.L/2+Math.abs(t.v)*t.L/2+7)continue;
  const r=t.w*.5+.46+Math.max(0,e.profile.mid-.12);
  const side=p=>(p.z-e.a.z)*e.u-(p.x-e.a.x)*e.v;
  const a=side(t.a),b=side(t.b),d=b-a;
  if(Math.min(a,b)>r||Math.max(a,b)<-r)continue;
  let l=0,h=1;
  if(Math.abs(d)>1e-8){
   const m=(-r-a)/d,n=(r-a)/d;
   l=Math.max(0,Math.min(m,n));h=Math.min(1,Math.max(m,n))
  }
  const u=(t.a.x-e.a.x)*e.u+(t.a.z-e.a.z)*e.v,
        v=(t.u*e.u+t.v*e.v)*t.L,L=u+v*l,H=u+v*h;
  const left=Math.min(L,H)-r,right=Math.max(L,H)+r;
  if(right>0&&left<e.L)cuts.push([Math.max(0,left),Math.min(e.L,right)])
 }
}
// Set every cross section before inspecting the next edge at a node. A
// geometrical vertex on a curve does not imply a gap in the central island.
const chainage=new Map();
for(const e of streets){
 e.profile=streetType(e);e.joinA=joinProfile(e,e.a);e.joinB=joinProfile(e,e.b);
 e.chainage=chainage.get(e.k)||0;chainage.set(e.k,e.chainage+e.L)
}
for(const e of streets)if(e.splitOf!=null){
 const parent=streets[e.splitOf];e.chainage=parent.chainage+dist(parent.a,e.a)
}
configureService(streets,segment,register);
// Dongning S × Huanghai E: the first 9.42 m end INSIDE the junction.
// Share stationing, not a straight chord: the marking follows the bend
// while the head, crossing, curb cut, traffic and route use one stop bar.
{
 const a=streets[406],b=streets[407];
 if(a.a.i!==66||a.b!==b.a||a.b.links.length!==2||a.w!==b.w||a.k!==b.k||a.u*b.u+a.v*b.v<.99||a.axis||b.axis)
  throw Error('Dongning south approach changed');
 a.axis=b.axis={a:a.a,b:b.b,L:a.L+b.L};a.station=0;b.station=a.L
}
finishNanxiangWest(streets);
installBeixing(streets);
function joined(e,v){
 return v.links.length===2&&v.links.every(({e:q})=>q.profile.divider===e.profile.divider&&q.k===e.k&&Math.abs(e.u*q.u+e.v*q.v)>.82)
}
function islandEnd(e,v,central){
 if(v.rightOnly===e.k)return 0;
 if(e.k===1&&(v.i===26||v.i===28)&&joined(e,v))return 0;
 if(v.turnback)return v.turnback.half;
 if(v.links.length>2)return v.w*.53+9.38;
 if(central&&joined(e,v))return 0;
 // A 90° bend into a different road still needs the same swept width
 // as a turning vehicle. Its old 4.7 m cap protruded into the tyre path.
 if(v.links.length===2&&v.links.some(({e:q})=>Math.abs(e.u*q.u+e.v*q.v)<.82))return Math.max(5.45,v.w*.49+1.23);
 return 4.7
}
import {fitXfSection} from './xfApproachPlan.js';
// The centre fence is discontinuous at crossings, stops and each public entrance.
// Its one-dimensional spans drive both the rendered rails and player collisions.
for(const e of streets){
 e.medians=[];e.crossings=[];
 if(fitXfSection(e,segment))continue;
 let cuts=[];
 const central=e.profile.mid>.2,through=central&&['steel','parapet'].includes(e.profile.divider);
 const a=islandEnd(e,e.a,central),b=e.L-islandEnd(e,e.b,central);
 if(e.controlled===60&&e.a.x<2216&&e.b.x>=2216)e.crossings.push((2216-e.a.x)/e.u);
 if(e.index===982)e.crossings.push(6.07);
 if(e.index===994||e.index===1011)e.crossings.push(e.L-6.14);
 // The built library plaza meets the curved road well away from the
 // perpendicular to the reading room. The pedestrian crossing is at the apron.
 if(e.index===774){
  const t=project(e,5699.8,370.45);e.crossings.push(t);cuts.push([t-7.32,t+7.32])
 }
 if(e.index===916)e.crossings.push(project(e,1687.91,182.88));
 if(e.index===1261)e.crossings.push(17.92,e.L-3.34);
 if(e.a.turnback)cuts.push([0,e.a.turnback.half]);
 if(e.b.turnback)cuts.push([e.L-e.b.turnback.half,e.L]);
 if(e.profile.renmin)for(const z of [240,609.55,685]){
  if(z>e.a.z&&z<e.b.z)e.crossings.push((z-e.a.z)/e.v)
 }
 for(const p of places){
  if(p.road!==e.id||d2(e,p.x,p.z)>60**2)continue;
  let t=project(e,p.x,p.z);
  // The Yuhong W. gate has an apron, not a painted zebra. Keep the
  // opening below; opposing Dec 2022 panoramas show continuous lane paint.
  if(p.id!=='jy'&&t<e.L-.1&&(t>.1||Math.hypot(p.x-e.a.x,p.z-e.a.z)<34))e.crossings.push(t);
  if(t<=.1||t>=e.L-.1)cuts.push([t-8.8,t+8.8]);else cuts.push([t-9,t+9])
 }
 if(e.controlled){e.medians=serviceMedians(e);continue}
 if(e.index===670||e.index===671){
  const low=e.index===670?106:0,high=e.index===670?e.L:b;
  // The narrow white-blue railing starts east of the arch; the opening
  // at the parked coach forecourt stays on the flower garden's side.
  let cur=low;cutTurningPaths(e,cuts);
  for(const [s,t]of cuts.sort((a,b)=>a[0]-b[0])){
   if(s>high||t<low)continue;
   if(s>cur+.2)e.medians.push([cur,Math.min(s,high)]);cur=Math.max(t,cur)
  }
  if(cur<high-.2)e.medians.push([cur,high]);continue
 }
 const straightRail=e.k===1&&e.index>=25&&e.index<=28;
 if(e.profile.divider==='none'||!central&&e.L<66&&!straightRail||b<=a)continue;
 cutTurningPaths(e,cuts);
 // Do not create zebra markings at arbitrary intervals on a divided trunk
 // road. Urban blocks still provide pedestrian permeability between junctions.
 if(!through&&b-a>285)for(let j=1,n=Math.ceil((b-a)/236);j<n;j++){
  let t=a+(b-a)*j/n;
  if(cuts.some(([u,v])=>t>u-27&&t<v+27))continue;
  cuts.push([t-7.6,t+7.6]);e.crossings.push(t)
 }
 const minSpan=central||straightRail?4.05:27;
 cuts.sort((p,q)=>p[0]-q[0]);let prev=a;
 for(const [u,v] of cuts){
  if(v<=a||u>=b)continue;
  if(u-prev>=minSpan)e.medians.push([prev,u]);prev=Math.max(prev,v)
 }
 if(b-prev>=minSpan)e.medians.push([prev,b])
}
export function railAt(x,z,r=.325,h=-Infinity){
 const groundBase=Math.max(groundHeight(x,z,0),bridgeLift(x,z));
 if(deckRail(x,z,r)&&h<Math.max(groundBase,ordinate(z))+1.02)return true;
 if(h>=groundBase+1.02)return false;
 for(const e of bin(x,z).streets){
  if(e.deck&&onDeck(x,z,1))continue;
  if(e.refugeRails)for(const f of e.refugeRails)if(d2(f,x,z)<(r+.066)**2)return true;
  if(e.outerIslands){
   const dx=x-e.a.x,dz=z-e.a.z,t=dx*e.u+dz*e.v,s=dz*e.u-dx*e.v;
   for(const edge of e.outerIslands){
    if(edge.kind==='platform')continue;
    const a=s*edge.side;
    if(a<edge.inner-r||a>edge.outer+r||t<edge.start-r||t>edge.end+r)continue;
    const u=Math.max(0,t-edge.end,edge.start-t),v=Math.max(0,a-edge.outer,edge.inner-a);
    if(u*u+v*v<=r*r)return true
   }
  }
  if(!e.medians.length)continue;
  const dx=x-e.a.x,dz=z-e.a.z;
  if(Math.abs(dx*e.v-dz*e.u)>e.profile.mid+r)continue;
  const t=dx*e.u+dz*e.v;
  for(const [a,b]of e.medians)if(t>=a-r&&t<=b+r)return true
 }
 return false
}
// Pedestrians change sides here. A car cannot use the flush walkway
// to cross the whole road or to shortcut an offset between two railings.
export function pedestrianReserve(x,z,r=.12){
 if(lakeReserve(x,z,r)||cxReserve(x,z,r))return true;
 for(const e of bin(x,z).streets)if(e.motorOnly){
  const dx=x-e.a.x,dz=z-e.a.z,s=dz*e.u-dx*e.v,t=dx*e.u+dz*e.v;
  for(const q of e.motorOnly){
   if(t>=q.a-r&&t<=q.b+r&&Math.abs(s-q.off)<=q.w+r)return true
  }
 }
 return false
}
export function landAt(x,z){
 return Number(D.land[Math.floor((z+7500)/50)]?.[Math.floor((x+4070)/50)])||0
}
export function onRoad(x,z,pad=0,motor=false){
 const cell=bin(x,z);
 for(const e of cell.streets){
  if(motor&&e.walkStreet)continue;
  if(d2(e,x,z)<(e.w*.5+pad)**2)return e;
  if(e.flares){
   const X=x-e.a.x,Z=z-e.a.z,t=X*e.u+Z*e.v,d=Z*e.u-X*e.v;
   if(t>=-.005&&t<=e.L+.005&&Math.abs(d)<e.w*.5+pad+flareWidth(e,clamp(t,0,e.L),Math.sign(d)))return e
  }
 }
 for(const e of cell.turns)if(d2(e,x,z)<(e.w*.5+pad)**2)return e;
 return null
}
const basinBins=new Map();
for(const [,outline,holes]of D.ponds){
 const X=outline.map(q=>q[0]),Z=outline.map(q=>q[1]),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Z),d=Math.max(...Z);
 const obj={outline,holes,a,b,c,d};binRange((a+b)/2,(c+d)/2,(b-a)/2+2,(d-c)/2+2,i=>{
  if(!basinBins.has(i))basinBins.set(i,[]);basinBins.get(i).push(obj)
 })
}
// The natural shore is independent of bridge construction. Only the narrow
// walkable strip on a built bridge may override its water collision.
export const onFootbridge=(x,z,pad=0)=>(z>=823.42-pad&&z<=878.26+pad&&Math.abs(x-2706.65)<3.07+pad)||eastOnBridge(x,z,pad)||northLinksOnBridge(x,z,pad);
export function wet(x,z,pad=0){
 if(chWalk(x,z,-pad)||eastOnBridge(x,z,-pad)||northLinksOnBridge(x,z,-pad))return false;
 if(onFootbridge(x,z)&&Math.abs(x-2706.65)<3.07-pad)return false;
 if(!terrainWet(x,z,pad))return false;
 for(let s of [sites.sa,sites.sd]){
  if(!s?.publicCrossings||Math.abs(x-s.center.x)>s.w/2+1||Math.abs(z-s.center.z)>s.d/2+1)continue;
  let p=s.local(x,z);if(s.publicCrossings.some(f=>f(p.x,p.z,pad)))return false
 }
 return true
}
export function terrainWet(x,z,pad=0){
 // The foot / cycle bridge to Yuhong Road is built by the neighbourhood.
 if(z>1154&&z<1188&&Math.abs(x-(sites.hd.x-westAxis))<5.02)return false;
 // The flower park models this canal and its public crossings in local coordinates.
 if(z<-6739&&sites.hh.gap(x,z)<5.7)return false;
 const list=basinBins.get(Math.floor(x/STEP)*10000+Math.floor(z/STEP));
 if(list&&!onRoad(x,z,4.9))for(const q of list)if(x>=q.a&&x<=q.b&&z>=q.c&&z<=q.d&&inPoly(x,z,q.outline)&&!q.holes.some(h=>inPoly(x,z,h)))return true;
 for(const s of bin(x,z).rivers)if(d2(s,x,z)<(s.w*.5+pad)**2&&!onRoad(x,z,s.streetWater?1.26:4.9))return true;
 return false
}
// Circle vs. concave footprint: centres outside corners still have a radius.
export function touchesOutline(x,z,r,P){
 if(inPoly(x,z,P))return true;
 for(let j=P.length-1,i=0;i<P.length;j=i++){
  const X=P[j][0],Z=P[j][1],u=P[i][0]-X,v=P[i][1]-Z;
  const t=clamp(((x-X)*u+(z-Z)*v)/(u*u+v*v||1),0,1);
  if((x-X-t*u)**2+(z-Z-t*v)**2<=r*r)return true
 }
 return false
}
export function buildingTopY(a){
 if(Number.isFinite(a?.climbTop))return a.climbTop;
 const top=a?.crest??a?.hi??a?.top??a?.skylineH??a?.h;
 return Number.isFinite(top)?top:Infinity
}
function buildingMinSpan(a){
 if(a.outline?.length===4){
  const [p0,p1,p2]=a.outline;
  return Math.min(Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),Math.hypot(p2[0]-p1[0],p2[1]-p1[1]))
 }
 return Math.min(a.w||0,a.d||0)
}
export function cityRoofSupport(x,z,h){
 if(!Number.isFinite(h))return -Infinity;
 const baseY=Math.max(0,groundHeight(x,z,0));
 const r=.24;
 let best=-Infinity;
 for(const a of bin(x,z).buildings){
  if(Math.abs(x-a.x)>a.w/2+r||Math.abs(z-a.z)>a.d/2+r)continue;
  const topY=buildingTopY(a);
  if(!Number.isFinite(topY)||topY<=baseY+.28||topY>baseY+6.5||h<topY-.42)continue;
  if(buildingMinSpan(a)<.45)continue;
  if(a.outline&&!touchesOutline(x,z,r,a.outline))continue;
  if(a.x===zooCorner.x&&a.z===zooCorner.z&&x<zooCorner.cx&&z>zooCorner.cz&&(x-zooCorner.cx)**2+(z-zooCorner.cz)**2>(zooCorner.r+r)**2)continue;
  if(a.x===2608&&a.z===790.5&&x>2616.1&&z>799.6&&(x-2616.1)**2+(z-799.6)**2>(7.9+r)**2)continue;
  if(topY>best)best=topY
 }
 return best
}
export const collisionCity=(x,z,r,h=-Infinity)=>{
 if(!townBounds(x,z,r)||railAt(x,z,r,h))return true;
 const b=bin(x,z);
 for(let a of b.buildings)if(Math.abs(x-a.x)<a.w/2+r&&Math.abs(z-a.z)<a.d/2+r){
  const topY=buildingTopY(a);
  if(Number.isFinite(topY)&&h>=topY-.08)continue;
  if(a.outline&&!touchesOutline(x,z,r,a.outline))continue;
  if(a.x===zooCorner.x&&a.z===zooCorner.z&&x<zooCorner.cx&&z>zooCorner.cz&&(x-zooCorner.cx)**2+(z-zooCorner.cz)**2>(zooCorner.r+r)**2)continue;
  if(a.x===2608&&a.z===790.5&&x>2616.1&&z>799.6&&(x-2616.1)**2+(z-799.6)**2>(7.9+r)**2)continue;
  return true
 }
 if(wet(x,z,r))return true;
 for(const a of b.trees)if(!a.reserve&&(x-a.x)**2+(z-a.z)**2<(a.r+r)**2)return true;
 return false
};
bindTownClimb({bin,d2,onDeck,deckRail,bridgeLift,ordinate,cityRoofSupport,touchesOutline,inPoly,buildingTopY});
// The residential through-route has two genuine street approaches. Always
// use the closer one for departures and saved views, never the back alley.
export function departureAt(x,z){
 const site=siteAt(x,z);
 if(site?.id==='sa'||site?.id==='sd')return dist(site.jump,{x,z})<8?site.stop:closestRoad(x,z);
 if(site?.district){
  if(Math.hypot(x-site.jump.x,z-site.jump.z)<6)return site.stop;
  return closestRoad(x,z)
 }
 if(site?.id==='ml'&&site.local(x,z).z< -162)return closestRoad(site.x-12.57,site.z+312,true,'育红东路');
 if(site?.id==='hd'){
  const l=site.local(x,z);
  if(-l.z>186.7||l.x>95&&l.z< -134.3)return closestRoad(site.x-westAxis,1194,true,'育红东路');
  if(l.x>107)return closestRoad(site.x-137.52,909,true,'黄海东路')
 }
 return site?.stop||closestRoad(x,z)
}
export function locateStop(pt){return pt.e&&pt.t!=null?pt:closestRoad(pt.x,pt.z)}
// Stay on the side of the district where the rider actually is. Projecting
// on the nearest road here would put a car halfway through a block of shops.
// Use the verified north/south approaches, away from the turning envelopes.
export function motorStop(q){
 if(!q?.e?.walkStreet)return q;
 const north=q.t>q.e.L*.5,e=streets[north?558:608],t=north?healthTransfer:12.86;
 return {...e.point(t),e,t,d:dist(q,e.point(t)),walkFrom:q}
}
// A split in a directed carriageway is not necessarily a crossroad. In the
// local frame (+x east, +z south) a right turn has a positive cross product.
// Keep the approach in the search state only at these exceptional nodes.
export function legalTurn(v,incoming,outgoing){
 if(!serviceTurn(v,incoming,outgoing))return false;
 if(v.turnback&&incoming===outgoing)return Math.sign((incoming.b===v?1:-1)*incoming.u)===v.turnback.direction;
 if(v.rightOnly==null)return true;
 if(incoming===outgoing)return false;
 const main=incoming.k===v.rightOnly,exit=outgoing.k===v.rightOnly;
 if(main===exit)return main;
 const s=(incoming.b===v?1:-1)*(outgoing.a===v?1:-1);
 return s*(incoming.u*outgoing.v-incoming.v*outgoing.u)>.35
}
// Shortest paths start and end *on* an edge, not at an arbitrary intersection.
// The virtual connection handles destinations on the same uninterrupted block.
export function driveRoute(start,destination,mode=2){
 if(!start||!destination)return null;
 // Map-only civic anchors are intentionally not absorbed into the nearest
 // road. They remain discoverable, but cannot create a fictitious route.
 if(destination.exteriorOnly&&!destination.stop||start.exteriorOnly&&!start.stop)return null;
 if(destination?.remote?.id)return remoteDriveRoute(start,destination,mode);
 const srcRemote=nearestRemoteTrack(start);
 if(srcRemote)return remoteReturnRoute(start,srcRemote,destination,mode);
 const motor=mode>=2,from=locateStop(start),to=destination.stop||locateStop(destination);
 const A=motor?motorStop(from):from,B=motor?motorStop(to):to;
 if(!A||!B)return null;
 const seen=new Set(),best=new Map(),open=[];
 function offer(v,d,from,e){
  const id=v.rightOnly==null&&!v.turnback&&!v.merge&&!v.frontage&&!v.throughApproach?v.i:vertices.length+2*e.index+Number(v===e.b);
  if(seen.has(id)||d+.00001>=(best.get(id)??Infinity))return;
  best.set(id,d);open.push({v,d,id,e,from,key:d+dist(v,B)})
 }
 // A car pulling away from a kerb already has a direction. Let it
 // turn at a real junction rather than snapping across a median.
 if(!A.e.oneWay&&A.facing!==1)offer(A.e.a,A.t,null,A.e);
 if(A.facing!==-1)offer(A.e.b,A.e.L-A.t,null,A.e);
 let min=A.e===B.e&&(!A.e.oneWay||B.t>=A.t)&&(!A.facing||(B.t-A.t)*A.facing>=0)?Math.abs(A.t-B.t):Infinity,end=null;
 while(open.length){
  let k=0;for(let j=1;j<open.length;j++)if(open[j].key<open[k].key)k=j;
  const item=open[k],{v,d,key,id,e:incoming}=item;open[k]=open[open.length-1];open.pop();
  if(key>min+.00001)break;
  if(seen.has(id))continue;
  seen.add(id);
  if((v===B.e.a||!B.e.oneWay&&v===B.e.b)&&legalTurn(v,incoming,B.e)){
   const total=d+dist(v,B);if(total<min){min=total;end=item}
  }
  for(const {to,e} of v.links){
   if(motor&&e.walkStreet)continue;
   if(!legalTurn(v,incoming,e))continue;
   if(e===incoming&&v.links.length<3&&!v.turnback)continue;
   offer(to,d+e.L,item,e)
  }
 }
 // A cycle facing the north end of the pedestrian street has no outgoing
 // motor edge there. Its separated return lane is still a valid departure.
 if(!isFinite(min))return !motor&&A.e.walkStreet&&!B.e.walkStreet?viaHealth(A,B,destination):null;
 const nodes=[{x:B.x,z:B.z,e:B.e}];
 for(let it=end;it;it=it.from)nodes.push({x:it.v.x,z:it.v.z,e:it.e});
 nodes.push({x:A.x,z:A.z,e:A.e});nodes.reverse();
 let path=joinRoute(nodes,A,B,destination);
 if(!motor&&!!A.e.walkStreet!==!!B.e.walkStreet){
  const north=viaHealth(A,B,destination);
  if(north&&north.length+.1<path.length)path=north
 }else if(motor){
  // Walking starts at the actual pavement, not the carriageway centre.
  // These stages are never part of the polyline the motor controller sees.
  if(B.walkFrom)path.onFoot=streetTransfer(B,false,destination);
  if(A.walkFrom)path.toRide=streetTransfer(A,true,destination)
 }
 return path
}
function nearestRemoteTrack(pt){
 const cr=closestRoad(pt.x,pt.z);
 if(cr&&cr.d<=380)return null;
 let best=null,bestD=1200;
 for(const [id,pts] of Object.entries(remotePaths)){
  for(let i=0;i<pts.length;i++){
   const d=Math.hypot(pts[i][0]-pt.x,pts[i][1]-pt.z);
   if(d<bestD){bestD=d;best={id,pts,idx:i,d}}
  }
 }
 return best
}
function buildPolylineRoute(raw,name,remote=true){
 const all=[];
 for(const q of raw){
  const x=q[0]??q.x,z=q[1]??q.z;
  if(!Number.isFinite(x)||!Number.isFinite(z))continue;
  if(!all.length||Math.hypot(x-all.at(-1).x,z-all.at(-1).z)>.25)all.push({x,z})
 }
 if(all.length<2)return null;
 const segments=[];let length=0;
 for(let i=1;i<all.length;i++){
  const A=all[i-1],B=all[i];
  const s=segment(A,B,9.2,'出城公路');s.start=length;s.end=length+s.L;s.road=s;s.profile={sidewalk:1.8,mark:'none',type:'edge',mid:0};s.yaw=angle(A,B);length=s.end;segments.push(s)
 }
 const e=segments.at(-1),lastPoint=all.at(-1);
 return {nodes:all.map(q=>({x:q.x,z:q.z,e})),segments,length,name,stop:{...lastPoint,e,t:e.L},remote}
}
function remoteReturnRoute(start,src,destination,mode=2){
 const back=[{x:start.x,z:start.z},...src.pts.slice(0,src.idx+1).reverse()];
 const gate=src.pts[0];
 const urban=driveRoute({x:gate[0],z:gate[1]},destination,mode);
 const tail=urban?.nodes?.length?urban.nodes:[{x:destination.x,z:destination.z}];
 return buildPolylineRoute([...back,...tail],destination.name,true)
}
function remoteDriveRoute(start,destination,mode=2){
 const points=remotePaths[destination.remote.id];
 if(!points?.length)return null;
 const begin={x:start.x,z:start.z},src=nearestRemoteTrack(start);
 let all;
 if(src){
  if(src.id===destination.remote.id){
   all=[begin,...points.slice(src.idx)]
  }else{
   let fork=0;
   const lim=Math.min(src.pts.length,points.length);
   for(let i=0;i<lim;i++){
    if(Math.hypot(src.pts[i][0]-points[i][0],src.pts[i][1]-points[i][1])<2)fork=i;
    else break
   }
   const back=src.pts.slice(fork,src.idx+1).reverse();
   const fwd=points.slice(fork+1);
   all=[begin,...back,...fwd]
  }
 }else{
  let bestK=0,bestD=Infinity;
  for(let i=0;i<points.length;i++){
   const d=Math.hypot(points[i][0]-start.x,points[i][1]-start.z);
   if(d<bestD){bestD=d;bestK=i}
  }
  if(bestD<180&&bestK>0){
   all=[begin,...points.slice(bestK)]
  }else{
   const gate={x:points[0][0],z:points[0][1],name:'出城口'};
   const lead=Math.hypot(start.x-gate.x,start.z-gate.z)>120?driveRoute(start,gate,mode):null;
   all=lead?.nodes?.length?[...lead.nodes,...points]:[begin,...points]
  }
 }
 return buildPolylineRoute(all,destination.name,true)
}
function streetTransfer(port,out,destination){
 const walk=port.walkFrom,north=port.e.index===558;
 const shoulder=port.e.point(port.t,north?9.98:-6.048);
 const edge={...port,...shoulder,walkFrom:null};
 const points=north?[walk,walk.e.b,...healthReturn(false).slice(0,4),edge]:
  [walk,walk.e.point(Math.min(6.055,walk.t)),edge];
 if(!out)points.reverse();
 const nodes=points.map(({x,z},i)=>{
  if(!i)return {x,z,e:out?walk.e:port.e};
  const p=points[i-1];
  if(Math.hypot(p.x-x,p.z-z)<.001)return {x,z,e:walk.e};
  const lane=segment(p,{x,z},2.66,'步行通道');
  Object.assign(lane,{profile:walk.e.profile,index:838,walkStreet:true,returnPath:true});
  return {x,z,e:lane}
 });
 const path=joinRoute(nodes,out?walk:edge,out?edge:walk,destination);
 path.transfer=true;path.marker=out?edge:destination.jump||destination;
 return path
}
export function joinRoute(nodes,A,B,destination){
 for(let j=nodes.length-1;j>0;j--)if(dist(nodes[j-1],nodes[j])<.1)nodes.splice(j,1);
 const segments=[];let length=0;
 for(let i=1;i<nodes.length;i++){
  const b=nodes[i],s=segment(nodes[i-1],b,b.e.w,b.e.name);
  s.start=length;s.end=length+s.L;s.road=b.e;s.yaw=angle(s.a,s.b);length=s.end;segments.push(s)
 }
 return {nodes,segments,length,name:destination.name||B.e.name,stop:B,walkFrom:B.walkFrom,walkStart:A.walkFrom}
}
// A pedestrian/cycle-only shortcut, not a pair of phantom motor edges.
// Only evaluated if one end of the trip is on the pedestrian block.
function viaHealth(A,B,destination){
 const out=!!A.e.walkStreet,walk=out?A:B,street=out?B:A,across=street.e===streets[839];
 const e=streets[558],t=healthTransfer,port={...e.point(t),e,t};
 const sub=across?null:out?driveRoute(port,street):driveRoute(street,port);
 if(!across&&!sub)return null;
 const points=[walk,walk.e.b,...healthReturn(across),...(across?[street.e.a,street]:[port])];
 if(!out)points.reverse();
 const core=points.map((p,i)=>{
  if(!i)return {x:p.x,z:p.z,e:p.e||A.e};
  const q=points[i-1],lane=segment(q,p,2.66,'步骑通道');
  lane.profile=walk.e.profile;lane.index=838;lane.walkStreet=true;lane.returnPath=true;
  const alongBlock=out?i===1:i===points.length-1;
  return {x:p.x,z:p.z,e:alongBlock?walk.e:lane}
 });
 const nodes=across?core:out?[...core,...sub.nodes.slice(1)]:[...sub.nodes,...core.slice(1)];
 return joinRoute(nodes,A,B,destination)
}
export function routeSample(route,travel,lateral=0){
 const s=route.segments.find(s=>travel<s.end)||route.segments.at(-1);
 if(!s)return route.stop;
 return {...s.point(clamp(travel-s.start,0,s.L),lateral),yaw:s.yaw,s}
}
export function routeProgress(route,x,z){
 let best=Infinity,progress=0,off=0,seg=null;
 for(const e of route.segments){
  let f=d2(e,x,z);
  if(f<best){best=f;const t=project(e,x,z);progress=e.start+t;seg=e;off=(z-e.a.z)*e.u-(x-e.a.x)*e.v}
 }
 return {progress,off,d:Math.sqrt(best),seg}
}

