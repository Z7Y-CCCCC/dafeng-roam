import {paintRelief,reliefText} from './reliefMap.js';
import {markKey,areaKey,markSVG,paintMark} from './landmarkMarks.js';
import {D,places,sites,departureAt,vertices,streets,turnLanes,rivers,blocks,driveRoute,closestRoad,locateStop,dist,siteAt,meters,angle,binRange,bin} from './town.js';
import {driverPath} from './drivePath.js';
import {xfWalk} from './xfWalk.js';
import {northLinksSpans} from './northLinksPlan.js';
import {eastSpans,eastTrails} from './eastFootPlan.js';
import {PI,TAU,clamp} from './layout.js';
import {sitePlan,setupStops} from './mapSites.js';
import {isGarden} from './parkWay.js';
import {isVenue,levelOf} from './venueWay.js';
import {localLine} from './guide.js';
import {F} from './urbanPaint.js';
import {westGardenPlan} from './westGarden.js';
import {westMapLimit} from './nanxiangWestPlan.js';
import {hongjiLanes,hongjiPlaza,starCourt,starPoints} from './hongjiPlan.js';
import {civicStops} from './civicStops.js';
import {remoteRoadSegments} from './remoteRoads.js';
import {viewpoints,bookmarks,dropPoint,searchPlaces,postcardState} from './postcards.js';
import {busLines,busLineById} from './busRoutes.js';
import {busLineTrace} from './busFleet.js';
const $=id=>document.getElementById(id),sty=[['#236b60','#d7eae3'],['#236b60','#d7eae3'],['#236b60','#d7eae3'],['#b06334','#f5e2ce'],['#b06334','#f5e2ce'],['#ac623e','#f5e2ce'],['#478043','#dfedcf'],['#a65076','#f6e0e6'],['#a24b3d','#f5dfd7'],['#2b705b','#d4e9d9'],['#9f4a23','#f5e4d7'],['#845244','#f5e3d7'],['#356a49','#e5eed7'],['#227979','#d4ede6'],['#325c7a','#e0edf4'],['#85533d','#f4e3d6']];
const paletteAt=i=>sty[(Number.isFinite(i)?i:0)%sty.length];
// Landmarks and street-level views are one unified destination list.
// One destination catalog: landmarks, street views and civic POIs are
// deliberately not split into separate tabs.  Duplicate observations at the
// same coordinate collapse to the first named entry.
const canonicalName=n=>String(n||'').replace(/^盐城市/,'').replace(/区丰华社区卫生服务中心$/,'丰华社区医院').replace(/[\s·（）()]/g,'');
const dedupePlaces=arr=>arr.filter((p,i,a)=>a.findIndex(q=>(q.name===p.name&&Math.abs(q.x-p.x)<.08&&Math.abs(q.z-p.z)<.08)||(canonicalName(q.name)===canonicalName(p.name)&&Math.hypot(q.x-p.x,q.z-p.z)<320))===i);
const allPlaces=dedupePlaces([...places,...viewpoints,...civicStops]);
// The sheet is one catalogue: civic POIs, landmarks and street observations
// are not separated into different tabs. Keep the verified scenes and civic
// destinations in the same list while leaving raw storefront frontage rows
// on the map/search layer so the sheet stays usable.
const listPlaces=dedupePlaces([...places,...viewpoints,...civicStops.filter(p=>p.sourceLevel==='verified-map'||p.kind==='scene'&&!String(p.civic||'').startsWith('shop-'))]);
const placeSet=new Set(places),viewpointSet=new Set(viewpoints);
const FLAGSHIP_HOSPITAL_RE=/^(盐城市)?(大丰人民医院|大丰中医院|大丰区妇幼保健院|大丰区第二人民医院)$/;
const HOSPITAL_NAME_RE=/医院|保健院|保健所|卫生服务中心|疾控|诊所/;
const SCHOOL_NAME_RE=/学校|中学|小学|高中|初中|中专|职教|技校|体校|学院|大学|幼儿园/;
const COMMERCIAL_NAME_RE=/广场|商场|百货|超市|步行街|商城|购物|菜市场|农贸市场|市场|金街|大润发|吾悦|万佳|欧蓓莎|恒生|鸿基/;
const CULTURAL_NAME_RE=/博物|图书|书局|书店|规划展示|奥体|奥林匹克|体育馆|体育中心|影城|文化中心|纪念馆|会议中心|剧场|美术|科技馆/;
const isHospitalPoi=p=>!!p&&(p.kind==='hospital'||p.kind==='community_health'||p.kind==='public_health'||HOSPITAL_NAME_RE.test(p.name||''));
const isFlagshipHospital=p=>!!p&&FLAGSHIP_HOSPITAL_RE.test(String(p.name||'').trim());
const flagshipHospitals=allPlaces.filter(isFlagshipHospital);
const PARK_NAME_RE=/公园|湿地|花海|景区|景点|风景|园林|植物园|动物园|森林|农场|迷宫|麋鹿|海洋|水浒|知青|梅花湾|日月湖|恒北|旅游|生态园|度假|游园|绿地/;
const CIVIC_NAME_RE=/学校|中学|小学|高中|初中|中专|职教|技校|体校|学院|大学|幼儿园|医院|卫生|保健|疾控|诊所|公安|警察|派出所|交警|消防|法院|检察|政府|政务|行政|市民|图书|博物|规划展示|文化馆|体育|奥体|奥林匹克|美术|科技馆|纪念馆|剧场|档案|车站|客运|高铁|广播|电视|税务|交通|医保|人社|邮局|邮政|社区|党群/;
let mapLayer='landmarks';
const HOSPITAL_SVG='<svg class="localMark" data-mark="hospital" aria-hidden="true" viewBox="0 0 32 32"><rect x="3" y="3" width="26" height="26" rx="7" fill="#d92d20"/><path fill="#ffffff" d="M13 8h6v5h5v6h-5v5h-6v-5H8v-6h5Z"/></svg>';
function spotMarkSVG(p){
 return isHospitalPoi(p)?HOSPITAL_SVG:markSVG(markKey(p));
}
function spotMarkKey(p){
 return isHospitalPoi(p)?'hospital':markKey(p);
}
function isShopPoi(p){
 if(!p||placeSet.has(p)||viewpointSet.has(p)||p.saved!=null)return false;
 const cid=String(p.civic||'');
 if(cid.startsWith('shop-'))return true;
 if(p.kind==='scene'||p.kind==='civic'||p.kind==='bank'||p.kind==='commercial'||p.kind==='cultural'||p.kind==='park')return false;
 return p.sourceLevel!=='verified-map';
}
function isViewPoi(p){
 return !!p&&(viewpointSet.has(p)||p.view!=null||p.kind==='scene');
}
// A verified civic anchor may have a map coordinate and source record before
// its geometry is road-bound. Keep it visible, but never turn it into a fake
// park, teleport target, or invented road.
function isUnboundExterior(p){
 return !!p?.exteriorOnly&&!p.stop;
}
function isSchoolPoi(p){
 if(!p||isShopPoi(p))return false;
 if(p.kind==='primary'||p.kind==='junior-high'||p.kind==='senior-high'||p.kind==='school'||p.kind==='vocational'||p.kind==='private-compulsory'||p.kind==='special-education'||p.kind==='compulsory')return true;
 if(placeSet.has(p)&&(p.i<3||p.id==='fz'||p.id==='jf'||p.id==='xf'))return true;
 return SCHOOL_NAME_RE.test(p.name||'');
}
function isCommercialPoi(p){
 if(!p||isHospitalPoi(p)||isSchoolPoi(p))return false;
 if(p.kind==='commercial'||p.kind==='mall'||p.kind==='supermarket')return true;
 if(placeSet.has(p)&&['ml','wy','rt','hs'].includes(p.id))return true;
 return !isShopPoi(p)&&COMMERCIAL_NAME_RE.test(p.name||'');
}
function isCulturalPoi(p){
 if(!p||isShopPoi(p)||isHospitalPoi(p))return false;
 if(p.kind==='cultural')return true;
 if(placeSet.has(p)&&['lib','zhiqing'].includes(p.id))return true;
 return CULTURAL_NAME_RE.test(p.name||'');
}
function isParkPoi(p){
 if(!p||isShopPoi(p))return false;
 if(p.kind==='park')return true;
 if(p.exteriorOnly)return false;
 if(p.remote?.id)return true;
 if(placeSet.has(p)&&(isGarden(p)||!!D.walksites?.[p.id]?.extent||p.i===6||p.i===7||['hh','sd','sa','yx'].includes(p.id)))return true;
 const txt=(p.name||'')+' '+(p.subtitle||'')+' '+(p.caption||'');
 return PARK_NAME_RE.test(txt)&&!CIVIC_NAME_RE.test(p.name||'');
}
function isCivicPoi(p){
 if(!p||p.remote||isShopPoi(p))return false;
 if(isHospitalPoi(p)||isSchoolPoi(p)||isCulturalPoi(p))return true;
 if(p.kind==='civic'||p.kind==='police'||p.kind==='police_station')return true;
 if(isUnboundExterior(p))return true;
 if(p.sourceLevel==='verified-map'&&p.kind!=='bank'&&p.kind!=='estate'&&p.kind!=='factory'&&p.kind!=='park'&&p.kind!=='commercial')return true;
 return CIVIC_NAME_RE.test(p.name||'');
}
function isKeyLandmarkPoi(p){
 return placeSet.has(p)||isFlagshipHospital(p)||p.civic==='dafeng_olympic_center'||p.civic==='dafeng_planning_hall'||p.civic==='museum'||p.civic==='baihuo'||p.name==='大丰奥林匹克体育中心'||p.name==='大丰百货大楼';
}
const defaultLandmarks=dedupePlaces([...places,...flagshipHospitals,...allPlaces.filter(p=>p.civic==='dafeng_olympic_center'||p.civic==='dafeng_planning_hall'||p.civic==='museum'||p.civic==='baihuo'||p.name==='大丰奥林匹克体育中心')]);
function pinPriority(p){
 if(!p)return 0;
 if(p===selected)return 100;
 if(isFlagshipHospital(p))return 84;
 if(placeSet.has(p))return p.remote?65:80;
 if(p.name==='大丰奥林匹克体育中心'||p.civic==='dafeng_olympic_center'||p.civic==='museum'||p.name==='大丰百货大楼')return 74;
 if(p.saved!=null)return 70;
 if(isHospitalPoi(p))return 60;
 if(isSchoolPoi(p)||isCulturalPoi(p))return 54;
 if(isCommercialPoi(p)||p.kind==='park')return 50;
 if(isViewPoi(p))return 28;
 if(p.sourceLevel==='verified-map'||p.kind==='civic')return 45;
 return 10;
}
function pinRadius(p,k){
 if(p===selected)return 17;
 const prio=pinPriority(p);
 if(isFlagshipHospital(p))return k<.075?11.2:13.8;
 if(prio>=80)return k<.075?10.5:13.65;
 if(prio>=65)return k<.075?10:12.2;
 if(prio>=55)return k<.22?9.4:10.6;
 if(prio>=45)return k<.22?8.5:9.6;
 if(prio>=25)return mapLayer==='views'?(k<.12?9.2:10.5):(k<.22?7.8:9);
 return 7.1;
}
function layerPlaces(k,visible){
 let pool;
 if(listKind==='search')pool=catalog.slice(0,20);
 else if(listKind==='saved')pool=catalog.slice(0,24);
 else if(mapLayer==='landmarks')pool=defaultLandmarks;
 else if(mapLayer==='hospitals')pool=allPlaces.filter(isHospitalPoi);
 else if(mapLayer==='schools')pool=allPlaces.filter(isSchoolPoi);
 else if(mapLayer==='parks')pool=allPlaces.filter(isParkPoi);
 else if(mapLayer==='cultural')pool=allPlaces.filter(isCulturalPoi);
 else if(mapLayer==='commercial')pool=allPlaces.filter(isCommercialPoi);
 else if(mapLayer==='civics')pool=allPlaces.filter(isCivicPoi);
 else if(mapLayer==='views')pool=allPlaces.filter(isViewPoi);
 else{
  pool=listPlaces.filter(p=>k>=.28||pinPriority(p)>=25);
  if(k>=.28){
   const seen=new Set(pool);
   for(const p of civicStops){
    if(seen.has(p)||!visible(p,4)||p.civic==='rainbow')continue;
    const limit=p.kind==='scene'||p.kind==='civic'?.28:p.kind==='bank'?.42:.72;
    if(k<limit)continue;
    seen.add(p);pool.push(p)
   }
  }
 }
 if(selected&&!pool.includes(selected))pool=[...pool,selected];
 return pool;
}
function setMapLayer(layer,redrawNow=true){
 mapLayer=layer||'landmarks';
 const bar=$('mapLayers');
 if(bar)for(const b of bar.children)b.setAttribute('aria-pressed',String(b.dataset.layer===mapLayer));
 if(redrawNow){
  if(inner)visitMode(false);
  if(listKind==='search'||listKind==='saved'){$('roadSearch').value='';browse('all')}
  else{
   syncCityListFilter();
   redraw()
  }
 }
}
function syncCityListFilter(){
 const list=$('cityList');if(!list)return;
 for(const b of list.children){
  const p=listPlaces[Number(b.dataset.site)];
  if(!p)continue;
  let show=true;
  if(mapLayer==='hospitals')show=isHospitalPoi(p);
  else if(mapLayer==='schools')show=isSchoolPoi(p);
  else if(mapLayer==='parks')show=isParkPoi(p);
  else if(mapLayer==='cultural')show=isCulturalPoi(p);
  else if(mapLayer==='commercial')show=isCommercialPoi(p);
  else if(mapLayer==='civics')show=isCivicPoi(p);
  else if(mapLayer==='views')show=isViewPoi(p);
  b.hidden=!show;
 }
 list.scrollTop=0;
}
export function defaultLandmarkPlaces(){return defaultLandmarks}
export function setCityLayer(layer='landmarks'){setMapLayer(layer,true)}
export function setCityTab(kind='all'){browse(kind==='saved'?'saved':'all',true)}
export function toggleBusOverlay(force){
 showBusOverlay=typeof force==='boolean'?force:!showBusOverlay;
 if(inner&&showBusOverlay)visitMode(false);
 if($('cityPanel').open)update();
 else if($('busLines'))$('busLines').hidden=mode!==3&&!showBusOverlay;
 return showBusOverlay
}
let hooks,player,cnv,W,H,focus={x:1820,z:403},scale=.12,selected=null,roadTrip,mode=0,drag=null,pins=[],minScale=.022;
let relief=false,hoverBusLine=null,showBusOverlay=false;
function drawBusOverlay(g,w,h,k,X,Z,line,active,mini,showLabels=true){
 const trace=busLineTrace(line);if(!trace?.stops.length)return;
 const lw=mini?3.2:active?4:3,col=line.color||'#0E7C7B';
 g.save();g.globalAlpha=active?1:.84;g.lineCap=g.lineJoin='round';
 const traceLegs=()=>{
  g.beginPath();
  for(const pts of trace.legs){
   if(pts.length<2)continue;
   g.moveTo(X(pts[0].x),Z(pts[0].z));
   for(let i=1;i<pts.length;i++)g.lineTo(X(pts[i].x),Z(pts[i].z))
  }
 };
 traceLegs();
 g.shadowColor='rgba(38,50,48,.16)';g.shadowBlur=mini?2:4;
 g.strokeStyle='#FFFFFF';g.lineWidth=lw+3;g.stroke();
 g.shadowBlur=0;
 traceLegs();g.strokeStyle=col;g.lineWidth=lw;g.stroke();
 const placed=[];
 for(let i=0;i<trace.stops.length;i++){
  const st=trace.stops[i],sx=X(st.x),sy=Z(st.z);
  if(sx<-14||sx>w+14||sy<-14||sy>h+14)continue;
  const end=i===0||i===trace.stops.length-1,r=mini?3.2:end?5:4;
  g.beginPath();g.arc(sx,sy,r,0,TAU);g.fillStyle='#FFFFFF';g.fill();
  g.lineWidth=mini?1.8:end?2.5:2.2;g.strokeStyle=col;g.stroke();
  if(!mini&&showLabels&&!placed.some(q=>Math.abs(q.x-sx)<62&&Math.abs(q.y-sy)<18)){
   const label=(i+1)+' '+st.name.replace(/（.*?）/g,'');
   text(g,label,sx,sy-r-8,'#263230',11,600,'rgba(250,246,236,.95)');
   placed.push({x:sx,y:sy})
  }
 }
 g.restore()
}
let inner=null,items=[],markers=[],floor=0,chosen=-1,story=0,walkToPin=false;
let listKind='all',prevKind='all',catalog=listPlaces,distanceCache=new Map();
const mx=(g,x,z,r,c)=>{g.beginPath();g.arc(x,z,r,0,TAU);g.fillStyle=c;g.fill()};
function pill(g,x,y,w,h,r,fill,stroke){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}
}
function text(g,str,x,y,color,size=13,bold=500,halo='#fafcf7'){
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.font=bold+' '+size+'px '+F;
 if(halo){g.lineJoin='round';g.lineWidth=3.1;g.strokeStyle=halo;g.strokeText(str,x,y)}
 g.fillText(str,x,y)
}
// Shared placement across normal pins, the overview and the selection halo.
// If symbols would collide, move the symbol only; a leader still points to
// the exact map coordinate. Destination, player and routes never move.
function hospitalBadge(g,x,y,r,active=false){
 if(active)mx(g,x,y,r+5.5,'rgba(217,45,32,.22)');
 g.save();
 g.shadowColor='rgba(140,22,18,.28)';g.shadowBlur=4.5;g.shadowOffsetY=1.5;
 mx(g,x,y,r+1.8,'#ffffff');
 g.restore();
 mx(g,x,y,r+1,active?'#991b1b':'#d92d20');
 mx(g,x,y,r-(active?1.35:.6),'#ffffff');
 // Crisp crimson medical cross on white medallion
 const arm=r*1.12,bar=Math.max(2.6,r*.39);
 g.save();
 g.fillStyle='#d92d20';
 g.fillRect(x-bar*.5,y-arm*.5,bar,arm);
 g.fillRect(x-arm*.5,y-bar*.5,arm,bar);
 g.restore();
}
function badge(g,key,x,y,r,colour,active=false){
 if(key==='hospital')return hospitalBadge(g,x,y,r,active);
 if(active)mx(g,x,y,r+5,'#0b7f6c33');
 g.save();g.shadowColor='#142c2b35';g.shadowBlur=3;g.shadowOffsetY=1.4;
 mx(g,x,y,r+1.5,'#fff');g.restore();
 mx(g,x,y,r+1,active?'#116756':colour+'65');
 mx(g,x,y,r-(active?1.35:0),'#fff');
 paintMark(g,key,x,y,(key==='wy'?1.91:1.78)*(r-(active?1:0)))
}
function positions(list,X,Z,k,w,h,user){
 const userSlot={x:X(user.x),y:Z(user.z),r:15};
 const placed=[],layout=new Map();
 const minSpacing=k<.12?44:k<.22?34:k<.28?26:20;
 const majorGap=k<.15?38:k<.22?34:28;
 const ordered=[...list].sort((a,b)=>pinPriority(b)-pinPriority(a));
 for(const p of ordered){
  const x=X(p.x),y=Z(p.z),sel=p===selected,prio=pinPriority(p);
  const r=pinRadius(p,k);
  if(x<12||x>w-12||y<12||y>h-12)continue;
  if(sel||prio>=65){
   const free=(u,v)=>u>r+1&&u<w-r-1&&v>r+1&&v<h-r-1&&
    (sel||(u-userSlot.x)**2+(v-userSlot.y)**2>=(userSlot.r+r+4)**2)&&
    !placed.some(b=>{
     const gap=Math.max(b.r+r+(k<.22?11:6),majorGap);
     return (u-b.x)**2+(v-b.y)**2<gap*gap
    });
   let u=x,v=y;
   if(!sel&&!free(u,v)){
    for(let j=1;j<=96;j++){
     const a=-Math.PI*.56+j*2.4,d=Math.sqrt(j)*7.2;
     u=x+Math.cos(a)*d;v=y+Math.sin(a)*d;
     if(free(u,v))break;
     if(j===96){u=x;v=y}
    }
   }
   const slot={x:u,y:v,r,prio};
   layout.set(p,slot);placed.push(slot);
   continue
  }
  if(x<=r+1||x>=w-r-1||y<=r+1||y>=h-r-1)continue;
  if((x-userSlot.x)**2+(y-userSlot.y)**2<(userSlot.r+r+4)**2)continue;
  const crowded=placed.some(b=>{
   const gap=Math.max(minSpacing,b.r+r+6);
   return (x-b.x)**2+(y-b.y)**2<gap*gap
  });
  if(crowded)continue;
  const slot={x,y,r,prio};
  layout.set(p,slot);placed.push(slot)
 }
 return layout
}
function playerPin(g,x,z,a,r=10){
 g.save();g.translate(x,z);mx(g,0,0,r*1.62,'#2b7bf228');
 g.rotate(a);g.shadowColor='#2058aa5e';g.shadowBlur=4;
 g.beginPath();g.moveTo(0,-1.55*r);g.lineTo(1.06*r,r);g.lineTo(0,r*.57);g.lineTo(-1.06*r,r);g.closePath();
 g.fillStyle='#2168b6';g.strokeStyle='#fff';g.lineWidth=r*.227;g.fill();g.stroke();g.restore()
}
const traces=new WeakMap();
function inkPath(nav){
 if(nav.remote||nav.stroll||!nav.segments?.[0]?.road)return nav.nodes;
 if(traces.has(nav))return traces.get(nav);
 const driver=driverPath(nav),P=[driver.at(0)];
 // Straight street spans need only their two ends. Use actual offsets,
 // including curved service transfers, inside turns and hairpins.
 for(const q of driver.bends){
  const n=Math.max(2,Math.ceil(q.len/1.53));
  for(let i=0;i<=n;i++)P.push(q.point(i/n))
 }
 P.push(driver.at(driver.total));traces.set(nav,P);return P
}
function paintMapBase(g,w,h,k,center,user,mini){
 const X=x=>(x-center.x)*k+w*.5,Z=z=>(z-center.z)*k+h*.5;
 const left=center.x-w/(2*k),right=center.x+w/(2*k),top=center.z-h/(2*k),bottom=center.z+h/(2*k);
 const visible=(b,pad=0)=>b.x+pad>left&&b.x-pad<right&&b.z+pad>top&&b.z-pad<bottom;
 g.fillStyle=mini?'#dee8db':'#e7eee3';g.fillRect(0,0,w,h);g.lineJoin=g.lineCap='round';
 const local=streets.filter(e=>visible(e,Math.max(e.L*.5+20,70)));
 const nearEdges=local.filter(e=>!e.walkStreet&&!e.slip&&(!e.oneWay||k>.122));
 g.fillStyle=mini?'#e8e8dc':'#efeee6';g.fillRect(X(-3820),Z(-2090),10650*k,6635*k);
 g.fillRect(X(-20),Z(-2467),6130*k,511*k);
 const poly=(P,f)=>{g.beginPath();for(let [x,z] of P)g.lineTo(X(x),Z(z));g.closePath();g.fillStyle=f;g.fill()};
 const line=(a,b,c,l)=>{g.beginPath();g.moveTo(X(a.x),Z(a.z));g.lineTo(X(b.x),Z(b.z));g.lineWidth=l;g.strokeStyle=c;g.stroke()};
 // OSM-derived inter-town roads: visible on the same map as downtown streets.
 // These are centerlines only; no roadside lots or invented settlement
 // symbols are added for the route to an out-of-city attraction.
 for(const e of remoteRoadSegments){
  const mid={x:(e.x+e.X)*.5,z:(e.z+e.Z)*.5};
  if(visible(mid,e.L*.5+14)){
   line({x:e.x,z:e.z},{x:e.X,z:e.Z},mini?'#c1c2ba':'#c8c9c1',Math.max(mini?1.05:1.35,Math.min(5.2,e.L*k*.12)));
   line({x:e.x,z:e.z},{x:e.X,z:e.Z},mini?'#f4f1e5':'#f5f3ea',Math.max(mini?.58:.78,Math.min(3.3,e.L*k*.072)));
  }
 }
 if(visible(westGardenPlan,92))poly(westGardenPlan.outline,'#c3dcb4');
 if(k>.145&&visible({x:2760,z:684},174)){
  poly(hongjiPlaza,'#f0dfc0');
  for(const [width,pts]of hongjiLanes)for(let j=1;j<pts.length;j++){
   const [x,z]=pts[j-1],[x2,z2]=pts[j];
   line({x,z},{x:x2,z:z2},'#ebd4b0',Math.max(1.2,k*(width+1.43)));
   line({x,z},{x:x2,z:z2},'#fff7df',Math.max(.73,k*width))
  }
 }
 if(k>.35&&visible(starCourt,24)){
  mx(g,X(starCourt.x),Z(starCourt.z),starCourt.outer*k,'#c9bba8');
  poly(starPoints,'#fff0cd');
  mx(g,X(starCourt.x),Z(starCourt.z),starCourt.core*k,'#e2c496')
 }
 const inView=new Set();
 if(k>.121||mini){
  // Only visit visible spatial cells, so an enlarged map remains responsive.
  let step=96;for(let x=left-55;x<=right+83;x+=step)for(let z=top-63;z<=bottom+113;z+=step)for(let b of bin(x,z).buildings)inView.add(b);
  for(let b of inView){
   if(b.h<9&&k<.25)continue;
   g.fillStyle=mini?(b.h>25?'#c8cfc3':'#d4d8cb'):b.h>24?'#d9d9cf':'#e0dfd6';
   if(b.outline)poly(b.outline,g.fillStyle);else g.fillRect(X(b.x-b.w*.5),Z(b.z-b.d*.5),b.w*k,b.d*k)
  }
 }
 for(const [x,z,a,b,n]of D.parks){
  if(n==='东方湿地公园'||n==='施耐庵公园')continue;
  g.beginPath();g.ellipse(X(x),Z(z),a*k,b*k,0,0,TAU);g.fillStyle='#bddbad';g.fill()
 }
 for(const p of places){
  if(p.remote){
   if(visible(p.center,Math.max(p.w,p.d)*.5+12)){
    g.fillStyle=p.remote.style==='milu'?'#8caf78':p.remote.style==='ocean'?'#a9cbd0':p.remote.style==='port-zoo'?'#9cbd8a':p.remote.style==='zhiqing'?'#c8ad8c':p.remote.style==='hope'?'#a3c78b':p.remote.style==='wild'?'#75a79b':p.remote.style==='dream'?'#86b477':p.remote.style==='water-margin'?'#b9a07a':p.remote.style==='daymoon'?'#8fc4c9':p.remote.style==='hengbei'?'#a7c888':p.remote.style==='milu-town'?'#95ad7c':'#aabeb5';
    g.fillRect(X(p.center.x-p.w/2),Z(p.center.z-p.d/2),p.w*k,p.d*k);
    if(k>.035)text(g,p.name,X(p.center.x),Z(p.center.z),'#426d5f',Math.max(10,Math.min(16,p.w*k*.035)),650,'#edf3e5');
   }
   continue;
  }
  const park=D.walksites?.[p.id]?.extent;
  if(park){poly(park,'#c0dcb4');continue}
  if(p.district){
   g.fillStyle=p.id==='xq'?'#e4e0d6':'#f0e1d0';
   for(let [l,t,r,b]of p.district.regions)g.fillRect(X(l),Z(t),(r-l)*k,(b-t)*k);
   continue
  }
  g.fillStyle=p.i===7?'#e9d7cc':p.i===6?'#c1dcaf':p.i<3?'#d2e5c6':'#ead5bf';
  g.fillRect(X(p.center.x-p.w/2),Z(p.center.z-p.d/2),p.w*k,p.d*k);
  if(p.i===7)for(let i=0;i<6;i++){
   g.fillStyle=['#e4b3c4','#ecd593','#ebc3b4'][i%3];g.fillRect(X(p.center.x-401),Z(p.center.z-201+i*72),802*k,48*k)
  }
 }
 if(relief&&!mini&&!inner)paintRelief(g,X,Z,k);
 for(const [,outer,holes]of D.ponds){
  g.beginPath();for(const ring of [outer,...holes]){g.moveTo(X(ring[0][0]),Z(ring[0][1]));for(const [x,z] of ring)g.lineTo(X(x),Z(z));g.closePath()}
  g.fillStyle='#95c8d3';g.fill('evenodd')
 }
 poly(D.lake,'#8ec7d2');
 for(const e of rivers)if(visible(e,e.L/2+80))line(e.a,e.b,'#a0cdd5',Math.max(e.w*k,mini?1.3:1.7));
 if(k>.117||inner)for(let s of places){
  if(s.remote)continue;
  if(!visible(s.center,Math.max(s.w,s.d)*.592+21))continue;
  sitePlan(g,s,k,X,Z,inner===s&&!mini,inner===s&&!mini?floor:mini&&s.id==='wy'&&user.h< -1.35?-1:0)
 }
 if(k>.122)for(const e of turnLanes)if(visible(e,e.L/2+12))line(e.a,e.b,'#fffef9',Math.max(1.2,e.w*k));
 if(k>.122)for(const {points,w} of D.localTurns)if(visible({x:points[0][0],z:points[0][1]},115)){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i];line({x,z},{x:X,z:Z},'#fffef9',Math.max(1.2,w*k))
  }
 }
 if(k>.122)for(const {ends:[[x,z],[u,v]],width} of D.localCrossings)line({x,z},{x:u,z:v},'#ede6ce',Math.max(1.2,width*k));
 for(const e of local)if(e.walkStreet){
  line(e.a,e.b,'#e1be8c',Math.max(1.84,(e.w+1.6)*k));
  line(e.a,e.b,'#fff0cd',Math.max(1.12,e.w*k));
  if(k>.24){g.setLineDash([2.13,3.34]);line(e.a,e.b,'#ac7844',1.39);g.setLineDash([])}
 }
 const stroke=(main,c,l,d)=>{g.beginPath();for(let e of nearEdges){
  if(e.oneWay||(e.w>16?2:e.w>=12?1:0)!==main)continue;
  g.moveTo(X(e.a.x),Z(e.a.z));g.lineTo(X(e.b.x),Z(e.b.z))
 }g.strokeStyle=c;g.lineWidth=Math.max(k*l,d);g.stroke()};
 for(let j=0;j<3;j++)stroke(j,mini?'#c0ccc1':'#d8dad1',[13,19,25][j],[1.5,2.5,3.87][j]);
 for(let j=0;j<3;j++)stroke(j,j===2?'#fffdf2':'#ffffff',[10,16,21][j],[1.13,1.8,2.97][j]);
 if(k>.122)for(const e of local)if(e.oneWay){
  const w=Math.max(1.04,e.w*k);
  for(const q of e.driveway||[e])line(q.a,q.b,'#ffffff',w)
 }
 if(k>.26){
  // At street zoom match the carriageway width and physical island openings.
  for(const e of nearEdges)line(e.a,e.b,e.w>16?'#fffdf2':'#fff',Math.max(1.44,e.w*k));
  for(const e of nearEdges){
   for(const {l,h,side,start,rate} of e.flares||[]){
    const P=(t,d)=>{const q=e.point(t,d*side);return [q.x,q.z]},u=e.w/2;
    poly([P(l,u-.22),P(h,u-.22),P(h,u+start+rate*(h-l)),P(l,u+start)],'#fffdf2')
   }
   if(e.profile.mid>.2||e.controlled)for(const [a,b]of e.medians)
    line(e.point(a),e.point(b),e.profile.mid>.2&&e.profile.divider!=='steel'?'#a9c692':'#a2aca4',Math.max(.68,e.profile.mid*2*k));
   for(const q of e.outerIslands||[]){
    const d=(q.inner+q.outer)*.5*q.side;
    line(e.point(q.start,d),e.point(q.end,d),q.kind==='platform'?'#dfbf8e':q.kind&&q.kind!=='hedge'?'#9faba8':'#94bc87',Math.max(.78,(q.outer-q.inner)*k))
   }
   if(e.kind==='service'&&e.L*k>18&&k>.413){
    const n=Math.max(1,Math.floor(e.L*k/51)),a=clamp(e.w*k*.37,1.78,4.41);
    for(let i=0;i<n;i++){
     const p=e.point(e.L*(i+.5)/n),x=X(p.x),z=Z(p.z);
     g.beginPath();for(const [u,v]of [[-a,a*.74],[a,0],[-a,-a*.74]])g.lineTo(x+e.u*u-e.v*v,z+e.v*u+e.u*v);
     g.strokeStyle='#839994';g.lineWidth=1.15;g.stroke()
    }
   }
  }
 }
 // The separate stair bridge is not a road and is not offered to motor traffic.
 if(k>.079&&visible({x:2706.65,z:850},50)){
  const n={x:2706.65,z:823.52},s={x:2706.65,z:878.2};
  line(n,s,'#979c8f',Math.max(2.12,k*7.21));line(n,s,'#fff4da',Math.max(1.1,k*5.72));
  if(k>.39&&!mini)line({x:2610.8,z:824.86},{x:2670.6,z:873.8},'#deac6f',Math.max(1.34,k*1.9))
 }
 if(k>.079){
  for(const b of northLinksSpans)if(visible(b.p,44)){
   line(b.p,b.q,'#989f93',Math.max(2.06,(b.width+1.34)*k));
   line(b.p,b.q,'#fff3d9',Math.max(1.06,b.width*k))
  }
  if(visible({x:2710.9,z:475},42)){
   const pt=([x,z])=>({x,z});
   for(const row of D.nonMotorJunctions){
    for(const gap of row.gaps)line(pt(gap.walk),pt(gap.side),'#faf0d8',Math.max(1.7,k*3.3));
    if(k>.39)for(const [a,b] of row.barriers)line(pt(a),pt(b),'#749075',Math.max(1.16,k*.87));
   }
  }
 }
 if(k>.079&&visible({x:6575,z:480},380)){
  const point=([x,z])=>({x,z});
  for(const [kind,w,pts]of eastTrails)for(let j=1;j<pts.length;j++)line(point(pts[j-1]),point(pts[j]),kind==='red'?'#cd8773':'#f5e8cc',Math.max(.94,w*k));
  for(const {a,b,width}of eastSpans){
   line(point(a),point(b),'#989f93',Math.max(2.06,(width+1.34)*k));
   line(point(a),point(b),'#fff3d9',Math.max(1.06,width*k))
  }
 }
 return nearEdges
}
// The road network, roofs, water and public floor plans don't change on each
// steering input. Keep one overdrawn backing sheet, not a cache per district.
// The map stays north-up; navigation, destination and heading are always live.
let miniSheet;
function paintMiniBase(g,w,h,k,p,user){
 const pad=64,ratio=2,underground=user.h< -1.35;
 if(!miniSheet){
  const canvas=document.createElement('canvas');
  canvas.width=(w+2*pad)*ratio;canvas.height=(h+2*pad)*ratio;
  const ctx=canvas.getContext('2d',{alpha:false});ctx.scale(ratio,ratio);
  miniSheet={canvas,ctx}
 }
 const s=miniSheet;
 let dx=(p.x-s.x)*k,dz=(p.z-s.z)*k;
 if(s.k!==k||s.underground!==underground||s.plans!==D.walksites||Math.max(Math.abs(dx),Math.abs(dz))>pad-1){
  s.x=p.x;s.z=p.z;s.k=k;s.underground=underground;s.plans=D.walksites;
  paintMapBase(s.ctx,w+2*pad,h+2*pad,k,p,user,true);
  dx=dz=0
 }
 g.drawImage(s.canvas,(pad+dx)*ratio,(pad+dz)*ratio,w*ratio,h*ratio,0,0,w,h);
 g.lineJoin=g.lineCap='round'
}
function parkedPins(g,w,h,k,X,Z,user,mini){
 const q=hooks.drive,drawn=[];
 for(const v of q.parked){
  if(!v)continue;
  const x=X(v.x),y=Z(v.z),a=Math.atan2(y-Z(user.z),x-X(user.x));
  if(x<1||x>w-1||y<2||y>h-2)continue;
  const active=q.beacon===v.mode;
  if(mini&&!active&&Math.hypot(x-w*.5,y-h*.5)>74)continue;
  let u=x+Math.cos(a)*(mini?21:32),r=y+Math.sin(a)*(mini?21:24);
  if(drawn.some(p=>Math.abs(p.x-u)<(mini?15:64)&&Math.abs(p.y-r)<20))r+=y>h*.5?-23:23;
  u=clamp(u,mini?11:36,w-(mini?11:36));r=clamp(r,12,h-12);
  drawn.push({x:u,y:r});
  g.save();g.strokeStyle='#865824';g.lineWidth=1.27;
  g.beginPath();g.moveTo(x,y);g.lineTo(u,r);g.stroke();
  mx(g,x,y,3.6,'#fff');mx(g,x,y,2.35,'#a6652e');
  const col=active?'#a16629':'#506464';
  if(mini){mx(g,u,r,8.73,'#fff9e9');mx(g,u,r,7.43,col)}
  else pill(g,u-32,r-10,64,20,9,col,'#fff7df');
  text(g,mini?(v.mode===1?'骑':v.mode===4?'摩':'P'):(v.mode===1?'自行车':v.mode===4?'摩托车':'我的汽车'),u,r+.33,'#fffbe9',mini?9.8:11.4,650,null);g.restore()
 }
}
function draw(g,w,h,k,center,nav,user,mini=false){
 const X=x=>(x-center.x)*k+w*.5,Z=z=>(z-center.z)*k+h*.5;
 const left=center.x-w/(2*k),right=center.x+w/(2*k),top=center.z-h/(2*k),bottom=center.z+h/(2*k);
 const visible=(b,pad=0)=>b.x+pad>left&&b.x-pad<right&&b.z+pad>top&&b.z-pad<bottom;
 const nearEdges=mini?paintMiniBase(g,w,h,k,center,user):paintMapBase(g,w,h,k,center,user,false);
 const trail=localLine();
 if(trail&&(!inner||trail.site===inner.id)){
  const multi=trail.way==='venue'&&(trail.site==='wy'||trail.site==='ml'),s=sites[trail.site];
  const showFloor=mini||!inner?levelOf(s,user.h):floor||1;
  const visible=q=>!multi||levelOf(s,q.h)===showFloor;
  const pts=[user,...trail.nodes];
  g.beginPath();
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i];
   if(visible(a)||visible(b)){
    g.moveTo(X(a.x),Z(a.z));g.lineTo(X(b.x),Z(b.z))
   }
  }
  g.strokeStyle='#fffefa';g.lineWidth=6.4;g.stroke();
  g.strokeStyle='#087d69';g.lineWidth=3.45;g.stroke();
  const last=trail.nodes.at(-1);
  if(last&&visible(last)){mx(g,X(last.x),Z(last.z),6.3,'#fff');mx(g,X(last.x),Z(last.z),4.18,'#d16c30')}
 }
 if(!mini&&inner){
  pins=[];
  const label=markers[chosen];
  const used=[];
  for(let j=0;j<markers.length;j++){
   const q=markers[j];
   if(inner.id==='hd'&&q.building){
    const b=inner.houses.find(a=>a.number===q.building),p=inner.world(b.x,b.z),x=X(p.x),y=Z(p.z);
    pins.push({x,y,w:b.w*k*.5,h:Math.max(7,b.d*k*.5),jump:q});
    if(j===chosen){
     g.strokeStyle='#176b57';g.lineWidth=2.38;
     g.strokeRect(x-b.w*k*.5-2.21,y-b.d*k*.5-2.21,b.w*k+4.42,b.d*k+4.42)
    }
    continue
   }
   let x=X(q.x),y=Z(q.z);if(x<1||x>w||y<1||y>h)continue;
   const r=clamp(Math.min(w,h)/33,8.9,13);
   let ox=x,oy=y;
   for(let e=1;used.some(p=>(x-p.x)**2+(y-p.y)**2<(r*2.14)**2)&&e<=21;e++){
    const a=e*2.39996,d=r*1.52*Math.sqrt(e);
    x=clamp(ox+Math.sin(a)*d,r+2,w-r-1);y=clamp(oy+Math.cos(a)*d,r+3,h-r-3)
   }
   if(x!==ox||y!==oy){g.beginPath();g.moveTo(ox,oy);g.lineTo(x,y);g.lineWidth=1.357;g.strokeStyle='#627c68';g.stroke();mx(g,ox,oy,2.032,'#426d62')}
     badge(g,areaKey(q,inner.id),x,y,r,paletteAt(inner.i)[0],j===chosen);
   used.push({x,y});pins.push({x,y,w:r+1,h:r+1,jump:q,local:true})
  }
  let shownLabel=false;
  if(!(inner.id==='hd'&&floor)){
   const occupied=pins.map(q=>({...q})),nearUser={x:X(user.x),y:Z(user.z),w:12,h:12};
   occupied.push(nearUser,{x:w-39,y:h-109,w:22,h:83});
   for(const pin of pins.slice()){
    if(!pin.jump)continue;
    const active=pin.jump===label;
    const title=pin.jump.caption.replace(/ · 示意$/,'').replace(/年级（/,'（');
    const L=Math.min(150,title.length*11.4+13);
    for(const dv of [1,-1]){
     const cy=pin.y+dv*29,cx=pin.x;
     if(cy<12||cy>h-21||cx<L/2+3||cx>w-L/2-3)continue;
     if(occupied.some(o=>Math.abs(o.x-cx)<o.w+L*.5+1&&Math.abs(o.y-cy)<o.h+11))continue;
     pill(g,cx-L*.5,cy-9.5,L,19,6,active?'#15483f':'#fffef8ec',active?null:'#ccdbd3');
     text(g,title,cx,cy+.2,active?'#fff':'#264d46',11,600,null);
     if(active)shownLabel=true;
     const link={x:cx,y:cy,w:L*.5,h:10,jump:pin.jump};
     occupied.push(link);pins.push(link);break
    }
   }
  }
  if(label&&!shownLabel){
   const L=Math.min(w-14,label.caption.length*12.6+25);
   const chosenPin=pins.find(p=>p.jump===label);
   if(chosenPin){
    const cx=clamp(chosenPin.x,L/2+4,w-4-L/2),cy=clamp(chosenPin.y+(chosenPin.y>54?-33:33),15,h-15);
    pill(g,cx-L/2,cy-12.37,L,24.74,11,'#153f38ef');text(g,label.caption,cx,cy+.4,'#fff',12,600,null)
   }
  }
  if(visible(user,0))playerPin(g,X(user.x),Z(user.z),user.yaw,8.39);
  return
 }
 if(!mini){
  const used=[],seen=new Set();
  for(const e of [...nearEdges].sort((a,b)=>b.w-a.w||b.L-a.L)){
   if(!e.id||e.oneWay||e.w<11&&k<.19||e.w<18&&k<.095)continue;
   const x=X(e.x),y=Z(e.z),vert=Math.abs(e.v)>.75;
   if(e.L*k<(e.id.length*11+14)*.62||x<24||x>w-25||y<32||y>h-31||used.some(u=>Math.abs(x-u.x)<86&&Math.abs(y-u.y)<46)||seen.has(e.id)&&k<.127)continue;
   if(!visible(e,0))continue;
   g.save();g.translate(x,y);g.rotate(vert?PI/2:e.angle+(e.u<0?PI:0));
   text(g,e.id,0,0,'#7f8880',k>.28?11.6:10.5,400,'#f7f6ed');g.restore();seen.add(e.id);used.push({x,y})
  }
  if(k>.081)for(const [x,z,u,v,n]of D.parks)if(n&&n!=='东方湿地公园'&&n!=='施耐庵公园'&&u*k>30)text(g,n,X(x),Z(z),'#6b9367',11,500,'#d7edc7');
  for(let [t,x,z]of [['二 卯 酉 河',756,812],['疏 港 运 河',795,-3580],['大 丰 城 区',3580,2210]])if(X(x)>45&&X(x)<w-45)text(g,t,X(x),Z(z),z>1500?'#96a199':'#5595a3',z>1500?14:11,500,'#e9eee7')
 }
 const service=hooks.drive.busLine?.id||hooks.drive.busWait?.lineId;
 const activeBus=service?busLineById(service):null;
 if(!mini&&showBusOverlay){
  for(const line of busLines){
   if(activeBus&&line.id===activeBus.id)continue;
   if(hoverBusLine&&line.id===hoverBusLine.id)continue;
   drawBusOverlay(g,w,h,k,X,Z,line,false,false,k>=.18)
  }
 }
 if(activeBus&&(!hoverBusLine||hoverBusLine.id===activeBus.id))drawBusOverlay(g,w,h,k,X,Z,activeBus,true,mini,true);
 else{
  if(activeBus)drawBusOverlay(g,w,h,k,X,Z,activeBus,true,mini,true);
  if(!mini&&hoverBusLine)drawBusOverlay(g,w,h,k,X,Z,hoverBusLine,true,false,true);
 }
 if(nav&&nav.nodes.length>1){
  const points=(mini?hooks.drive.mode:mode)&&!nav.walkOnly?inkPath(nav):nav.nodes;
  g.beginPath();for(let p of points)g.lineTo(X(p.x),Z(p.z));
  g.lineWidth=mini?7.8:7;g.strokeStyle='#fffef8';g.stroke();
  if(!nav.transfer){g.lineWidth=mini?5.3:4.5;g.strokeStyle='#137765';g.stroke()}
  for(const walk of [nav.toRide,nav.onFoot,nav.transfer&&nav])if(walk){
   g.save();g.setLineDash([4.2,4.2]);g.lineWidth=mini?3.26:3.7;g.strokeStyle='#ae6025';
   g.beginPath();for(const q of walk.nodes)g.lineTo(X(q.x),Z(q.z));g.stroke();g.restore();
   const port=walk===nav.toRide?walk.nodes.at(-1):walk.nodes[0];
   if(walk!==nav){mx(g,X(port.x),Z(port.z),mini?4.3:5.1,'#fff');mx(g,X(port.x),Z(port.z),mini?2.9:3.7,'#ae6025')}
  }
  const end=points.at(-1);
  mx(g,X(end.x),Z(end.z),mini?7:5,'#fff');mx(g,X(end.x),Z(end.z),mini?4.8:3.3,'#df833f')
 }
 if(mini){
   for(const p of allPlaces)if(visible(p)){
    let x=X(p.x),y=Z(p.z);const d=Math.hypot(x-w/2,y-h/2);
    if(d<27){
     const a=d>1?Math.atan2(y-h/2,x-w/2):-Math.PI/2;
     const u=w/2+Math.cos(a)*27,v=h/2+Math.sin(a)*27;
     g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=1.3;g.strokeStyle='#61796d';g.stroke();x=u;y=v
    }
     badge(g,spotMarkKey(p),x,y,isHospitalPoi(p)?10:9.4,isHospitalPoi(p)?'#d92d20':paletteAt(p.i)[0])
   }
  if(nav&&!nav.stroll){
   const end=nav.marker||nav.stop,dx=X(end.x)-w/2,dz=Z(end.z)-h/2,f=Math.min(1,(w*.418)/Math.max(.1,Math.hypot(dx,dz)));
   g.save();g.translate(w*.5+dx*f,h*.5+dz*f);g.rotate(PI/4);g.lineWidth=1.9;g.fillStyle='#dc7928';g.strokeStyle='#fff9e3';g.fillRect(-4.9,-4.9,9.8,9.8);g.strokeRect(-4.9,-4.9,9.8,9.8);g.restore()
  }
  parkedPins(g,w,h,k,X,Z,user,true);
  playerPin(g,X(user.x),Z(user.z),user.yaw,12);return
 }
 pins=[];
 const labels=[];
 const shown=layerPlaces(k,visible);
 const spots=positions(shown,X,Z,k,w,h,user),anchors=[...spots.values()];
 const drawOrder=[...spots.entries()].sort((a,b)=>a[1].prio-b[1].prio);
 for(const [p,a] of drawOrder){
  const x=X(p.x),y=Z(p.z);
  if(x===a.x&&y===a.y)continue;
  g.beginPath();g.moveTo(x,y);g.lineTo(a.x,a.y);g.lineWidth=1.25;g.strokeStyle='#496d66';g.stroke();mx(g,x,y,2.2,'#496d66')
 }
 for(const p of shown){
  const x=X(p.x),y=Z(p.z),sel=p===selected;
  const off=x<12||x>w-12||y<12||y>h-12;
  if(!off)continue;
  if(sel||(listKind==='sites'||mapLayer==='landmarks')&&k<.27&&(p.id==='hh'&&y<13||p.id==='lib'&&x>w-12||isFlagshipHospital(p))){
   const arrow=y<12?'↑':y>h-12?'↓':x<12?'←':'→';
   const shortTitle=p.name.replace(/^盐城市/,'').replace(/^大丰区/,'大丰');
   const title=arrow+' '+(shortTitle.length>7?shortTitle.slice(0,6)+'…':shortTitle);
   const len=title.length*11+33,px=clamp(x,len/2+8,w-len/2-9),py=clamp(y,24,x>w-12?h-210:h-53);
   const med=isHospitalPoi(p);
   pill(g,px-len/2,py-14,len,28,14,sel?(med?'#b42318':'#186a59'):'#fffffffa',med?'#f3c6c2':'#d3e0d9');
   const bx=px-len/2+14;
   if(med)hospitalBadge(g,bx,py,9.2,false);
   else{mx(g,bx,py,11,'#fff');paintMark(g,markKey(p),bx,py,20)}
   text(g,title,px+10,py,sel?'white':med?'#b42318':'#32695d',11,650,null);
   pins.push({x:px,y:py,w:len/2,h:14,p})
  }
 }
 const colorOf=p=>{
  if(isHospitalPoi(p))return '#c92a2a';
  const i=p.i??-1;
  return p.civic?(p.kind==='scene'?'#a95a38':p.kind==='bank'?'#226389':p.sourceLevel==='map'?'#797a6d':'#456664'):i<0?'#235a73':paletteAt(i)[0]
 };
 for(const [p,spot] of drawOrder){
  const sel=p===selected,col=colorOf(p),mk=spotMarkKey(p);
  badge(g,mk,spot.x,spot.y,spot.r,col,sel);
  pins.push({x:spot.x,y:spot.y,w:spot.r+1,h:spot.r+1,p,mark:mk})
 }
 const labelOrder=[...drawOrder].reverse();
 const maxLabels=k<.22?20:k<.28?22:24;
 const maxSecondaryLabels=k<.22?(mapLayer==='all'?0:6):k<.28?6:10;
 let secondaryLabels=0;
 for(const [p,spot] of labelOrder){
  const sel=p===selected,prio=spot.prio,col=colorOf(p);
  if(!sel){
   if(k<.055)continue;
   if(labels.length>=maxLabels)continue;
   if(prio<65){
    if(listKind!=='search'&&mapLayer==='all'&&k<.28)continue;
    if(secondaryLabels>=maxSecondaryLabels)continue;
   }
  }
  const x=spot.x,y=spot.y,big=spot.r;
  const label=p.name.length>13?p.name.slice(0,12)+'…':p.name,Wt=label.length*(sel?12.4:11.3)+15;
  const preferred=p.id==='xq'?[1,-1]:p.id==='hs'?[-1,1]:p.id==='rt'?[-1,1]:p.id==='xf'?[1,-1]:p.id==='xy'?[1,1]:p.id==='sa'?[1,-1]:p.id==='fz'?[-1,-1]:p.id==='jf'?[-1,-1]:p.id==='ml'?[1,1]:[1,-1];
  const [u,v]=preferred;
  for(let [a,b] of [[u,v],[u,-v],[-u,v],[-u,-v],[0,v*2],[0,-v*2]]){
   let cx=x+a*(Wt*.5+big+4),cy=y+b*(a?13:(big+16)/2);
   if(cx-Wt*.5<1||cx+Wt*.5>w-1||cy<12||cy>h-10)continue;
   if(!sel&&cy<52&&cx-Wt*.5<Math.min(w-80,420))continue;
   if(labels.some(q=>Math.abs(cx-q.x)<q.w+Wt*.5+8&&Math.abs(cy-q.y)<27)||
      anchors.some(q=>Math.abs(cx-q.x)<Wt*.5+q.r+5&&Math.abs(cy-q.y)<q.r+14)||
      Math.abs(cx-X(user.x))<Wt*.5+13&&Math.abs(cy-Z(user.z))<26)continue;
   pill(g,cx-Wt*.5,cy-10.5,Wt,21,7,sel?col:'#fffef4ee',sel?null:'#d4ded5');
   text(g,label,cx,cy+.15,sel?'#fff':col,sel?12:11.2,650,null);
   const hit={x:cx,y:cy,w:Wt*.5,h:11,p};pins.push(hit);labels.push(hit);
   if(!sel&&prio<65)secondaryLabels++;
   break
  }
 }
 parkedPins(g,w,h,k,X,Z,user,false);
 playerPin(g,X(user.x),Z(user.z),user.yaw,8.5);
 let tick=[10,25,50,100,200,500,1000,2000].find(f=>f*k>47)||2000;
 g.fillStyle='#536b64';g.fillRect(20,h-61,tick*k,1.5);g.fillRect(20,h-64,1.5,4);g.fillRect(20+tick*k,h-64,1.5,4);
 text(g,meters(tick),20+tick*k*.5,h-72,'#536b64',10,600,'#f8f9ed')
}
function describeRelief(pt,caption){
 const el=$('reliefSample'),value=reliefText(pt.x,pt.z,caption);
 if(el.textContent!==value)el.textContent=value
}
function redraw(){
 if(!$('cityPanel').open)return;
 const r=cnv.getBoundingClientRect();if(r.width<2)return;
 W=r.width;H=r.height;
 const ratio=Math.min(devicePixelRatio||1,2.25);
 const width=Math.round(W*ratio),height=Math.round(H*ratio);
 if(cnv.width!==width||cnv.height!==height){cnv.width=width;cnv.height=height}
 else{const g=cnv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,width,height)}
 const g=cnv.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);
 draw(g,W,H,scale,focus,roadTrip,player);
 if(relief&&!inner)describeRelief(selected||player,selected?'目的地':'当前位置')
}
export function drawMini(p,q){
 const n=$('mini'),g=n.getContext('2d');
 g.setTransform(2,0,0,2,0,0);
 draw(g,181,181,q.mode>=2?.289:q.mode===1?.453:q.beacon?clamp(56/Math.max(1,Math.hypot(p.x-q.parked[q.beacon].x,p.z-q.parked[q.beacon].z)),.16,2.18):.658,p,q.nav,p,true)
}
function fit(all=false){
 if(!cnv||!$('cityPanel').open)return;
 const r=cnv.getBoundingClientRect();W=r.width;H=r.height;
 minScale=Math.min((W-26)/47000,(H-34)/35500);
 if(all){
  const xs=allPlaces.map(p=>p.x),zs=allPlaces.map(p=>p.z);
  const l=Math.min(-4200,...xs),r=Math.max(7100,...xs),t=Math.min(-6300,...zs),b=Math.max(4600,...zs);
  focus={x:(l+r)/2,z:(t+b)/2};scale=minScale=Math.min(minScale,(W-110)/(r-l),(H-120)/(b-t))
 }
 else if(roadTrip?.toRide||roadTrip?.onFoot){
  // A result-centred close-up can hide the pickup and the entire orange
  // leg. Frame local connections together; on cross-town rides show the
  // tricky pedestrian end first. The full route is always available by zoom.
  const walk=roadTrip.toRide||roadTrip.onFoot;
  const pts=roadTrip.length<960?[...walk.nodes,...roadTrip.nodes,player]:walk.nodes;
  const xs=pts.map(o=>o.x),zs=pts.map(o=>o.z);
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  focus={x:(x0+x1)/2,z:(z0+z1)/2};
  scale=Math.max(minScale,Math.min(3.67,(W-74)/(x1-x0+45),(H-71)/(z1-z0+38)))
 }
 else if(isUnboundExterior(selected)||selected?.civic&&listKind==='search'){
  focus={x:selected.x,z:selected.z};scale=Math.max(.51,Math.min(1.42,W/358,H/268))
 }
 else{
  let xs=[-550,4490,player.x,selected?.x??player.x],zs=[-1460,2270,player.z,selected?.z??player.z];
  if(roadTrip?.stroll){xs=[player.x,...roadTrip.nodes.map(p=>p.x)];zs=[player.z,...roadTrip.nodes.map(p=>p.z)];xs.push(Math.min(...xs)-78,Math.max(...xs)+78);zs.push(Math.min(...zs)-34,Math.max(...zs)+34)}
   else if(selected?.id==='hh'||player.z<-3150){xs=[player.x,selected?.x??player.x,3500,-355];zs=[player.z,selected?.z??player.z,1710]}
  let l=Math.min(...xs),h=Math.max(...xs),n=Math.min(...zs),b=Math.max(...zs);
  focus={x:(l+h)/2,z:(n+b)/2};scale=Math.max(minScale,Math.min((W-48)/(h-l),(H-54)/(b-n)))
 }redraw()
}
function listOf(kind){
 if(kind==='all')return listPlaces;
 if(kind==='saved')return bookmarks();
 return kind==='search'?searchPlaces($('roadSearch').value):places
}
function renderOthers(){
 const list=$('otherPlaces');list.replaceChildren();list.scrollTop=0;
 list.classList.toggle('saves',listKind==='saved');
 const node=(parent,tag,cls,value)=>{
  const n=document.createElement(tag);if(cls)n.className=cls;
  if(value!=null)n.textContent=value;
  parent.append(n);return n
 };
 if(!catalog.length){
  node(list,'div','empty',listKind==='saved'?'收藏后，就能回到当时的楼层、视角和光线。':'没找到这个地点。试试“人民医院”“医院”“幸福”或“花海”。');
  return
 }
 for(const [i,p] of catalog.entries()){
  const group=node(list,'div','postRow'),b=node(group,'button','postLink');
  b.dataset.result=i;b.setAttribute('aria-label',p.name+' · '+(p.caption||p.subtitle||p.road));
   node(b,'i','spotIcon').innerHTML=spotMarkSVG(p);
  const name=node(b,'span');node(name,'b','',p.name);node(name,'small','',p.caption||p.subtitle||p.road);
  node(b,'em');b.onclick=()=>select(p,true);
  if(p.saved==null)continue;
  const unpin=node(group,'button','unpin');
  const reset=()=>{
   unpin.classList.remove('confirm');unpin.innerHTML='<svg><use href="#i-close"/></svg>';
   unpin.title='移除收藏';unpin.setAttribute('aria-label','移除收藏：'+p.name)
  };
  reset();let timer;
  unpin.onclick=()=>{
   clearTimeout(timer);
   if(unpin.classList.contains('confirm')){
    const y=list.scrollTop;dropPoint(p.saved);browse('saved');
    list.scrollTop=y;return
   }
   unpin.classList.add('confirm');unpin.textContent='移除';
   unpin.title='再次点击确认移除';unpin.setAttribute('aria-label',unpin.title);timer=setTimeout(reset,3200)
  }
 }
}
function browse(kind,chooseFirst=false){
 if(inner)visitMode(false);
 listKind=kind;catalog=listOf(kind);const search=kind==='search';
 if(!search)$('roadSearch').value='';
 if(kind==='all')$('cityList').scrollTop=0;
 if(!search)prevKind=kind;
 $('placeTitle').hidden=$('findPlace').hidden=search;
 $('roadSearchBox').hidden=!search;$('pinHere').hidden=kind!=='saved';
 $('cityList').hidden=kind!=='all';$('otherPlaces').hidden=kind==='all';
 if(kind==='all'){syncCityListFilter();$('cityList').scrollTop=0}
 for(const b of $('placeTitle').children)b.setAttribute('aria-pressed',String(kind===b.dataset.list));
 $('pinHere').querySelector('span').textContent='收藏当前位置和视角';
 if(kind!=='sites'&&kind!=='all')renderOthers();
 if(kind==='saved'&&selected?.stamp)selected=catalog.find(a=>a.stamp===selected.stamp)||catalog[0]||siteAt(player.x,player.z)||sites.fz;
 if(chooseFirst&&catalog.length&&(kind==='search'||!catalog.includes(selected)))selected=catalog[0];
 if($('cityPanel').open){update();if(chooseFirst)fit()}
}
function closeSearch(){
 $('roadSearch').value='';browse(prevKind);$('findPlace').focus({preventScroll:true})
}
function wireLists(){
 const input=$('roadSearch');
 for(const b of $('placeTitle').children)b.onclick=()=>browse(b.dataset.list,true);
 $('findPlace').onclick=()=>{input.value='';browse('search');input.focus({preventScroll:true})};
 $('dropSearch').onclick=closeSearch;
 input.oninput=e=>{if(!e.isComposing)browse('search',true)};
 input.oncompositionend=()=>browse('search',true);
 input.onkeydown=e=>{
  e.stopPropagation();if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){e.preventDefault();closeSearch()}
  if((e.key==='Enter'||e.key==='ArrowDown')&&catalog.length){
   e.preventDefault();select(catalog[0],true);
   $('otherPlaces').querySelector('.postLink')?.focus({preventScroll:true})
  }
 };
 $('cityPanel').addEventListener('keydown',e=>{
  if(inner||e.target===input||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Escape'&&listKind==='search'){e.preventDefault();e.stopPropagation();closeSearch()}
  if(e.code==='KeyL'){e.preventDefault();e.stopPropagation();if(!e.repeat)$('pinHere').click()}
 });
 $('pinHere').onclick=()=>{
  const message=hooks.save();browse('saved',true);
  if(catalog.length&&message.startsWith('已'))select(catalog[0],true);
  $('pinHere').querySelector('span').textContent=message
 }
}
function previewTrip(from,to){
 if(!to||isUnboundExterior(to))return null;
 if(to.remote?.id||siteAt(player.x,player.z)?.remote||!from)return driveRoute(player,to,mode);
 const walkOnly=mode>=2&&from.e?.walkStreet&&to.stop?.e?.walkStreet;
 const trip=(!mode&&xfWalk(player,to,hooks.collides))||driveRoute(from,to,walkOnly?0:mode);
 if(trip&&walkOnly)trip.walkOnly=true;
 return trip
}
const tripLength=(trip,lane=false)=>trip?(lane&&!trip.remote&&!trip.walkOnly&&trip.segments?.length?driverPath(trip).total:trip.length)+(trip.toRide?.length||0)+(trip.onFoot?.length||0):null;
function routeDistance(p,from){
 if(isUnboundExterior(p))return '未接道路';
 if(!distanceCache.has(p))distanceCache.set(p,tripLength(previewTrip(from,p)));
 const m=distanceCache.get(p);return m==null?'未接道路':m<8?'附近':meters(m)
}
function update(){
 const remote=!!selected?.remote?.id;
 const unboundExterior=isUnboundExterior(selected);
 const from=departureAt(player.x,player.z)||player;
 const activeWalk=hooks.drive.nav?.stroll&&selected===hooks.drive.dest&&!mode;
 roadTrip=!selected||unboundExterior?null:activeWalk?hooks.drive.nav:previewTrip(from,selected);
 for(const b of $('cityList').children){
  const p=listPlaces[Number(b.dataset.site)];
  b.setAttribute('aria-pressed',String(p===selected));
  b.querySelector('em').textContent=routeDistance(p,from)
 }
 for(const b of $('otherPlaces').querySelectorAll('button.postLink')){
  const p=catalog[Number(b.dataset.result)];if(!p)continue;
  b.setAttribute('aria-pressed',String(p===selected));b.querySelector('em').textContent=routeDistance(p,from)
 }
 for(const b of $('rideOptions').children)b.setAttribute('aria-pressed',String(mode===Number(b.dataset.mode)));
 const showBus=mode===3||showBusOverlay;
 $('busLines').hidden=!showBus;
 for(const b of $('busLines').children){
  b.dataset.active=String((hooks.drive.busLine?.id||hooks.drive.busWait?.lineId)===b.dataset.busLine);
  if(showBus)b.disabled=!busLineTrace(b.dataset.busLine)
 }
 $('scenicDrive').hidden=!mode;$('journeyButtons').classList.toggle('walk',!mode);
 $('scenicDrive').textContent=mode===3?'乘车前往':'自动巡游';$('startNav').hidden=mode===3;
 const pickup=(mode===1||mode===2||mode===4)&&hooks.drive.mode!==mode;
 $('startNav').textContent=pickup?'叫车导航':mode?'导航':'标记目的地';
 if(pickup)$('scenicDrive').textContent='叫车巡游';
 for(const id of ['goHere','startNav','scenicDrive'])$(id).disabled=!selected||unboundExterior||(id!=='goHere'&&(!roadTrip||mode===3));
 if(mode===3)$('scenicDrive').hidden=true;
 if(!selected){
  $('pickName').textContent='选择目的地';$('pickRoad').textContent='点选地点或任意道路';
  $('seeInside').hidden=true;$('routeNote').textContent='蓝色箭头是你的位置';redraw();return
 }
 $('pickName').textContent=!roadTrip?selected.name:selected.name+' · '+meters(tripLength(roadTrip,mode&&!roadTrip?.stroll)||0);
 $('pickRoad').textContent=remote?(selected.remote.areaLabel||'独立景区'):((selected.saved!=null?selected.caption:selected.road)||'路边');
 $('seeInside').hidden=!selected.id;
 $('seeInside').querySelector('span').textContent=remote?'景区图':selected.district?'街区地图':selected.id==='fz'?'校内图':selected.id==='hh'||selected.id==='yx'||selected.id==='hd'||['sd','sa','xy'].includes(selected.id)?'区域地图':'楼层地图';
 $('routeNote').textContent=remote?'沿 OSM 实际公路前往景点，未生成沿途村庄或商铺；也可直接传送到景点。':selected.view!=null&&selected.jump.savedPhase!=null?'传送会切到'+['白天','黄昏','夜晚'][selected.jump.savedPhase]+'，巡游则保留当前时间。':selected.saved!=null?'传送还原收藏时的视角和光线。':mode?'从附近道路出发 · 巡游中按 Y 接管或继续':'只标记方向，不会改变你的位置。';
 if(mode===3)$('routeNote').textContent='观光公交 · 自选路线，E 看窗外，Y 暂停。';
 if(selected.reported){
  $('pickRoad').textContent=selected.caption;
  $('routeNote').textContent='取材于 2023 年大丰年货报道。只核到所在片区，未核到具体门面。'
 }
 if(selected.civic){
  $('pickRoad').textContent=selected.caption;
  $('routeNote').textContent=selected.civic==='rainbow'?'传送切到夜景。灯带配色按回忆示意。':selected.kind==='scene'?'城区外景 · 可步行前往或直接传送。':selected.sourceLevel==='map'?'仅核到地图名称与沿街楼，非原招牌。':'按拍摄时的街景复原外观。铺宽和位置有估计，不代表现在营业。'
 }
 if(roadTrip?.walkOnly){
  $('routeNote').textContent='起点和终点都在步行街内，已改为步行。';
  $('scenicDrive').hidden=true;$('startNav').hidden=false;$('startNav').textContent='标记目的地';$('journeyButtons').classList.add('walk')
 }else if(roadTrip?.walkFrom)$('routeNote').textContent=roadTrip.stop.e.name+'下车 · 橙色虚线为步行段 '+meters(roadTrip.onFoot?.length||0);
 else if(roadTrip?.toRide)$('routeNote').textContent='沿橙色虚线步行 '+meters(roadTrip.toRide.length)+' 至'+roadTrip.toRide.stop.e.name+(mode===3?'，按 Y 上车。':'，靠近车门按 E 上车。');
 else if(pickup)$('routeNote').textContent=hooks.drive.mode?'停稳并下车后，才能换乘。':'车停在路边。自己走近按 E 上车，才开始导航或巡游。';
 else if(selected.stop?.e?.walkStreet)$('routeNote').textContent='商业步行街 · 仅供步行和骑行';
 if(remote)$('routeNote').textContent=roadTrip?'沿出城公路前往 · 距离为游戏路网估算':'当前未接通至该景区的线路。';
 if(selected.exteriorOnly){
  $('pickRoad').textContent=selected.caption||selected.address||'公共地标';
  $('seeInside').hidden=true;
  $('routeNote').textContent=unboundExterior?'仅标出位置，尚未接入步行路网。':isHospitalPoi(selected)?'医疗机构外景 · 可一键传送到门诊入口或沿路导航前往。':selected.geometryEligible?'外观示意 · 仅开放室外。':'仅标出地图位置，未核实建筑轮廓。'
 }else if(isHospitalPoi(selected)){
  $('pickRoad').textContent=selected.caption||selected.road||'医疗机构';
  $('routeNote').textContent=mode?'从附近道路出发前往医院 · 巡游中按 Y 接管或继续':'医疗机构外景 · 可一键传送至门诊前广场或导航前往。'
 }
 if(!unboundExterior&&mode===3)$('routeNote').textContent='选择线路前往站牌候车 · 到站停稳后按 E 上车。';
 if(activeWalk){
  $('pickName').textContent=roadTrip.name+' · 余 '+meters(hooks.drive.remaining);
  $('routeNote').textContent='绿色为当前散步路线，关闭地图返回。重新导航则改走公路。'
 }
 redraw()
}
function select(t,pan=false){
 selected=t;update();
 if(pan&&(isUnboundExterior(t)||roadTrip?.toRide||roadTrip?.onFoot||Math.abs(t.x-focus.x)*scale>W*.44||Math.abs(t.z-focus.z)*scale>H*.42))fit(false)
}
function visitMode(on){
 $('mapRelief').hidden=on;$('reliefLegend').hidden=on||!relief;
 const layers=$('mapLayers');if(layers)layers.hidden=on;
 $('tripSheet').hidden=on;$('visitSheet').hidden=!on;
 $('cityTitle').querySelector('span').textContent=on?'区域地图':'城区地图';
  $('cartoNote').textContent=on?'点选图标 · 传送':'拖动地图 · 点选地点或道路';
 $('mapFit').title=on?'查看全景':'全城';
 $('mapFit').setAttribute('aria-label',on?'查看地点全景':'显示整张地图');
 $('metroCanvas').setAttribute('aria-label',on?'地点示意图，点击图标直接到达':'大丰城区游戏地图，可以拖动、缩放，点击任意道路设置目的地');
 if(!on){inner=null;chosen=-1;items=markers=[]}
}
function fitInner(){
 const p=inner;if(!p)return;
 const rc=cnv.getBoundingClientRect();W=rc.width;H=rc.height;
 focus={...p.center};let w=p.w,h=p.d;
 if(p.id==='hh'&&W<H*.95){w*=1.02}
 if(floor&&(p.id==='jf'||p.id==='xf')){
  const junior=p.id==='jf';
  focus={x:p.x+(junior?-127.1:-28.2),z:p.z+(junior?-74.6:-84.2)};
  w=79;h=junior?61:106
 }else if(floor&&['wy','ml'].includes(p.id)){
  focus=p.world(0,-73.3);w=140;h=107
 }
 scale=Math.max(.077,Math.min(6,(W-53)/w,(H-64)/h));redraw()
}
function localMode(walk){
 walkToPin=walk&&!$('localMode').hidden;
 $('localWalk').setAttribute('aria-pressed',String(walkToPin));
 $('localJump').setAttribute('aria-pressed',String(!walkToPin));
 $('visitGate').querySelector('span').textContent=walkToPin?'步行到入口':'传送到入口';
 $('cartoNote').textContent=walkToPin?'点选图标 · 沿地面箭头步行':'点选图标 · 传送';
 $('visitList').setAttribute('aria-label',walkToPin?'沿路步行':'直接前往');
 $('metroCanvas').setAttribute('aria-label',walkToPin?'地点示意图，点图标开启步行引导':'地点示意图，点击图标直接到达');
}
function localSelect(pin){walkToPin?hooks.localWalk(pin):hooks.snap(pin)}
function tab(storyN){
 floor=storyN;chosen=-1;
 for(let b of $('visitTabs').children)b.setAttribute('aria-pressed',String(Number(b.dataset.floor)===floor));
 const tabs=story>1||inner.id==='hd';markers=items.filter(a=>!tabs||a.storey===floor);
 const html=markers.map((p,i)=>'<button data-visit="'+i+'" '+(p.room?'data-schoolroom="'+p.room+'" ':'')+'aria-label="前往'+p.caption+'"><i>'+markSVG(areaKey(p,inner.id))+'</i><b>'+p.caption+'</b><small>'+(p.detail||(p.storey&&tabs?p.storey<0?'B1':p.storey+' 楼':''))+'</small><svg><use href="#i-next"/></svg></button>');
 const list=$('visitList');list.innerHTML=html.join('');list.scrollTop=0;
 $('visitSummary').textContent=markers.length+(floor&&inner.id==='hd'?' 栋':' 处')+(floor&&(inner.id==='jf'||inner.id==='xf')?'教室':'');
 for(let b of list.children){
  const j=Number(b.dataset.visit);b.onclick=()=>localSelect(markers[j]);
  const focus=()=>{
   if(chosen===j||!inner)return;
   chosen=j;for(let k of list.children)k.classList.toggle('highlight',k===b);
   redraw()
  };
  b.onpointerenter=e=>{if(e.pointerType!=='touch')focus()};b.onfocus=focus
 }
 fitInner()
}
function visit(target){
 if(!target?.id)return;
 if(target.id==='fz')return hooks.screen('map');
 inner=target;visitMode(true);items=setupStops(target);
 story=Math.max(...items.map(a=>a.storey));const A=$('visitTabs');
 $('visitTitle').innerHTML=markSVG(target.id);
 $('visitTitle').append(document.createTextNode(target.name));
 const stroll=$('walkAlleys'),id=target.id;
 stroll.hidden=!['jf','xq','hs','hd'].includes(id);
 stroll.querySelector('span').textContent=id==='hd'?'走到白栏桥':id==='hs'?'穿巷回三中':'沿巷走到恒生';
 stroll.title=id==='hd'?'从黄海东路北门沿东侧园路散步，转过南排走到西侧白栏桥':id==='hs'?'从西门经过菜场、东西巷和金丰路口到三中':'从这里经过东西巷、菜场和商街，走到恒生西门';
 stroll.onclick=()=>hooks.stroll(id);
 const bazaar=$('walkMarket');
 bazaar.hidden=id!=='xq'&&id!=='hs';
 bazaar.onclick=()=>hooks.stroll('market');
 const yard=target.id==='hd';
 A.hidden=!yard&&story<2;A.textContent='';
 A.setAttribute('aria-label',yard?'小区导览':'楼层');
 $('visitSheet').querySelector('.routeNote') .textContent=id==='lib'?'环湖南路 6 号 · 外观据实景，阅览区与楼梯为示意':id==='jy'?'育红西路南门 · 住宅只做外观，不标私人门牌':id==='wy'?'B1 家家悦 · 南门内右手边有直梯，柜位与动线为示意':id==='ml'?'中影在 13 号楼四层 · 店面位置和室内布置为示意':id==='rt'?'西入口按到店线索制作 · 卖场货架与柜位为示意':target.id==='sd'?'北园据公开水岸轮廓 · 南园湖形、园路与水幕为示意':['sa','yx'].includes(target.id)?'按地图与公开实景重建 · 园路、桥位和小景为示意':target.id==='xy'?'临街一排 · 楼梯、外廊和无号样间为示意':target.id==='xq'?'按屋顶估形，仅标已核对的楼号 · 住宅不入户':target.id==='hs'?'点选街巷或店铺 · 店内布置为回忆版':yard?'北在上 · 点楼栋可到楼下，住宅室内未开放':'点选位置，直接前往 · 内部为游戏重建';
 if(story>1||yard)for(let i=id==='wy'?-1:0;i<=story;i++){
  const b=document.createElement('button');b.dataset.floor=i;
  b.textContent=i<0?'B1':yard?(i?'按楼号找':'园路与入口'):i?i+' 楼':target.i<3?'校园':'街区';
  b.onclick=()=>tab(i);A.append(b)
 }
 const here=siteAt(player.x,player.z);
 $('localMode').hidden=!(isGarden(target)||isVenue(target))||here!==target||!!hooks.drive.mode;
 localMode(localLine()?.site===id);
 let fl=0;
 if(here===inner&&story>1){
  const {x,z}=here.local(player.x,player.z);
  const height=here.i<3?3.82:here.id==='lib'?4.8:here.id==='ml'?4.87:5.31;
  if(id==='lib'&&player.h>.22)fl=clamp(Math.round((player.h-.36)/height)+1,1,3);
  else if(id==='wy'&&player.h< -1.35)fl=-1;
  else if(here.i<3?x>=-45.33&&x<9.2&&(Math.abs(z+47.4)<6.18||Math.abs(z+99.4)<6.19):z<-29&&z>-121.59&&Math.abs(x)<61)
   fl=clamp(Math.round(player.h/height)+1,1,story)
 }
 $('backToCity').focus({preventScroll:true});tab(fl);
}
export function cityStatus(){
 return {selected:selected?.name,relief:relief&&!inner,busOverlay:showBusOverlay,layer:mapLayer,symbols:pins.filter(p=>p.mark).map(p=>[p.mark,Math.round(p.x),Math.round(p.y)]),list:listKind,count:catalog.length,saved:postcardState().saved,scale:+scale.toFixed(4),center:[Math.round(focus.x),Math.round(focus.z)],mode:['walk','cycle','drive','bus','moto'][mode],inside:inner?.id||null,localAction:inner?(walkToPin?'walk':'jump'):null,floor:inner?floor:null,stops:inner?markers.map(p=>p.caption):null}
}
export function showCity(immediate=false){
 visitMode(false);distanceCache.clear();showBusOverlay=false;setMapLayer('landmarks',false);syncCityListFilter();browse('all');$('roadSearch').value='';
 const trip=hooks.drive;
 selected=trip.pickup?.goal||trip.dest||null;mode=trip.pickup?.mode||trip.mode;
 if(mode===3)showBusOverlay=true;
 const d=$('cityPanel');d.showModal();update();fit();$('mapNear').focus({preventScroll:true});
 if(immediate)visit(siteAt(player.x,player.z))
}
function zoom(f,x=W/2,y=H/2){
 let before=scale;scale=clamp(scale*f,inner?.06:minScale,inner?10:2.5);
 focus.x+=(x-W/2)*(1/before-1/scale);focus.z+=(y-H/2)*(1/before-1/scale);
 redraw()
}
function bound(){focus.x=clamp(focus.x,-13000,35000);focus.z=clamp(focus.z,-8000,28000)}
function findPin(x,y){
 // Labels sometimes abut other labels. Prefer the actual symbol, then its text.
 let target=null,distance=Infinity;
 for(const p of pins){
  const dx=Math.abs(p.x-x),dy=Math.abs(p.y-y);
  if(dx>p.w+2||dy>p.h+2)continue;
  const d=(p.mark||p.local?0:10000)+dx*dx+dy*dy;
  if(d<distance){target=p;distance=d}
 }
 return target
}
function choose(x,y){
 const hit=findPin(x,y);
 if(inner){if(hit?.jump)localSelect(hit.jump);return}
 if(hit){
  select(hit.p,true);
  if(hit.p.i!=null&&listKind==='all')$('cityList').children[hit.p.i]?.scrollIntoView({block:'nearest'});
  return
 }
 const q=closestRoad(focus.x+(x-W/2)/scale,focus.z+(y-H/2)/scale);
 if(!q)return;
 select({name:'自选路口',road:q.e.name,stop:q,x:q.x,z:q.z,jump:{...q.e.point(q.t,Math.min(2.62,q.e.w*.152)),yaw:angle(q.e.a,q.e.b),pitch:0}})
}
function injectAppleMapStyle(){
 if(typeof document==='undefined'||document.getElementById('df-apple-map-layers'))return;
 const s=document.createElement('style');
 s.id='df-apple-map-layers';
 s.textContent=`
  #cityPanel #mapLayers{
   background:rgba(255,255,255,.88)!important;
   border:1px solid #e0e0e0!important;
   box-shadow:0 4px 16px rgba(0,0,0,.07)!important;
   backdrop-filter:saturate(180%) blur(20px)!important;
   -webkit-backdrop-filter:saturate(180%) blur(20px)!important;
   padding:3px!important;gap:2px!important;
   flex-wrap:wrap!important;max-width:calc(100% - 108px)!important;
  }
  #cityPanel #mapLayers button{
   color:#1d1d1f!important;background:transparent!important;
   font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif!important;
   font-weight:500!important;font-size:12px!important;letter-spacing:0!important;
   height:28px!important;padding:0 11px!important;box-shadow:none!important;
   border-radius:999px!important;
  }
  #cityPanel #mapLayers button::before{width:6px!important;height:6px!important;opacity:.92!important}
  #cityPanel #mapLayers button[data-layer="landmarks"]::before{background:#0066cc!important}
  #cityPanel #mapLayers button[data-layer="hospitals"]::before{background:#d92d20!important}
  #cityPanel #mapLayers button[data-layer="schools"]::before{background:#236b60!important}
  #cityPanel #mapLayers button[data-layer="parks"]::before{background:#2f855a!important}
  #cityPanel #mapLayers button[data-layer="cultural"]::before{background:#325c7a!important}
  #cityPanel #mapLayers button[data-layer="commercial"]::before{background:#b06334!important}
  #cityPanel #mapLayers button[data-layer="civics"]::before{background:#475569!important}
  #cityPanel #mapLayers button[data-layer="views"]::before{background:#8a5a32!important}
  #cityPanel #mapLayers button[data-layer="all"]::before{background:#6e6e73!important}
  #cityPanel #mapLayers button:hover{background:#f5f5f7!important;color:#1d1d1f!important}
  #cityPanel #mapLayers button[aria-pressed="true"]{
   background:#0066cc!important;color:#ffffff!important;font-weight:600!important;box-shadow:none!important;
  }
  #cityPanel #mapLayers button[aria-pressed="true"]::before{background:#ffffff!important}
 `;
 document.head.appendChild(s);
}
const LAYER_DEFS=[
 ['landmarks','核心地标'],
 ['hospitals','医院'],
 ['schools','学校'],
 ['parks','公园景点'],
 ['cultural','文体地标'],
 ['commercial','商圈市场'],
 ['all','全部地点']
];
export function initCityMap(h){
 hooks=h;player=h.p;cnv=$('metroCanvas');wireLists();
 injectAppleMapStyle();
 const layerBar=$('mapLayers');
 if(layerBar){
  layerBar.replaceChildren();
  for(const [id,label] of LAYER_DEFS){
   const b=document.createElement('button');
   b.type='button';b.dataset.layer=id;b.textContent=label;
   b.setAttribute('aria-pressed',String(id===mapLayer));
   b.onclick=()=>setMapLayer(id,true);
   layerBar.append(b);
  }
  setMapLayer(mapLayer,false);
 }
  $('cityList').innerHTML=listPlaces.map((p,i)=>{const med=isHospitalPoi(p),pal=med?['#d92d20','#fdeceb']:paletteAt(i),sub=p.subtitle||p.caption||p.road||'';return '<button data-site="'+i+'" aria-label="'+p.name+' '+sub+'"><i style="--pigment:'+pal[0]+';--plate:'+pal[1]+'">'+spotMarkSVG(p)+'</i><span><b>'+p.name+'</b><small>'+sub+'</small></span><em></em></button>'}).join('');
 for(let b of $('cityList').children)b.onclick=()=>select(listPlaces[Number(b.dataset.site)],true);
 syncCityListFilter();
 for(let b of $('rideOptions').children)b.onclick=()=>{mode=Number(b.dataset.mode);showBusOverlay=mode===3;distanceCache.clear();update();if(roadTrip?.toRide||roadTrip?.onFoot)fit(false)};
 for(let b of $('busLines').children){
  b.onclick=()=>{hoverBusLine=null;h.screen('');h.busLine(b.dataset.busLine)};
  b.onpointerenter=()=>{hoverBusLine=busLineById(b.dataset.busLine);redraw()};
  b.onpointerleave=()=>{if(hoverBusLine?.id===b.dataset.busLine){hoverBusLine=null;redraw()}}
 }
 $('seeInside').onclick=()=>visit(selected);
 $('localWalk').onclick=()=>localMode(true);$('localJump').onclick=()=>localMode(false);
 $('visitGate').onclick=()=>localSelect({...inner.jump,site:inner.id,caption:'入口'});
 $('backToCity').onclick=()=>{visitMode(false);fit();$('seeInside').focus({preventScroll:true})};
 $('goHere').onclick=()=>{if(selected&&!isUnboundExterior(selected))h.snap(selected.jump)};
 $('startNav').onclick=()=>{if(!selected||isUnboundExterior(selected)||!roadTrip||mode===3)return;h.screen('');h.go(selected,mode,false)};
 $('scenicDrive').onclick=()=>{if(!selected||isUnboundExterior(selected)||!roadTrip||mode===3)return;h.screen('');h.go(selected,mode,true)};
 $('mapRelief').onclick=()=>{
  relief=!relief;
  $('mapRelief').setAttribute('aria-pressed',String(relief));
  $('reliefLegend').hidden=!relief||!!inner;redraw()
 };
 $('campusOnly').onclick=()=>h.screen('map');
 $('cityBtn').onclick=()=>h.screen('city');
 $('mapNear').onclick=()=>{if(inner&&siteAt(player.x,player.z)!==inner){visitMode(false);update()}focus={x:player.x,z:player.z};scale=.43;redraw()};
 $('mapPlus').onclick=()=>zoom(1.55);$('mapMinus').onclick=()=>zoom(.64);
 $('mapFit').onclick=()=>inner?fitInner():fit(true);
 cnv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.00169),e.offsetX,e.offsetY)},{passive:false});
 const pointers=new Map();
 const pos=e=>({x:e.clientX,y:e.clientY});
 // Anchor in world coordinates: the block under the fingers stays there
 // even when zoom and translation are performed in one gesture.
 const gesture=()=>{
  const [a,b]=pointers.values(),r=cnv.getBoundingClientRect();if(!a)return;
  return {x:(b?(a.x+b.x)/2:a.x)-r.left-W/2,y:(b?(a.y+b.y)/2:a.y)-r.top-H/2,
   gap:b?Math.max(6,Math.hypot(a.x-b.x,a.y-b.y)):0}
 };
 function begin(ignoreTap){
  drag=pointers.size?{...gesture(),start:{...focus},k:scale,far:ignoreTap?6:0}:null
 }
 cnv.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  cnv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,pos(e));begin(pointers.size>1)
 };
 function hover(hit){
  const index=markers.indexOf(hit?.jump);
  if(index===chosen)return;
  chosen=index;
  for(const b of $('visitList').children)b.classList.toggle('highlight',Number(b.dataset.visit)===chosen);
  if(chosen>=0)$('visitList').children[chosen]?.scrollIntoView({block:'nearest'});
  redraw()
 }
 cnv.onpointerleave=()=>{
  if(inner)hover(null);
  if(relief&&!inner)describeRelief(selected||player,selected?'目的地':'当前位置')
 };
 cnv.onpointermove=e=>{
  if(e.pointerType==='mouse'&&!drag){
   const x=e.offsetX,y=e.offsetY,hit=findPin(x,y);
   cnv.style.cursor=hit?'pointer':'crosshair';
   if(inner)hover(hit);
   else if(relief)describeRelief(hit?.p||{x:focus.x+(x-W/2)/scale,z:focus.z+(y-H/2)/scale},hit?.p?'地标':'指针处');
   return
  }
  if(!drag||!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,pos(e));
  const q=gesture();drag.far=Math.max(drag.far,Math.abs(q.x-drag.x)+Math.abs(q.y-drag.y));if(drag.far<5)return;
  if(q.gap)scale=clamp(drag.k*q.gap/drag.gap,inner?.06:minScale,inner?10:2.5);
  focus.x=drag.start.x+drag.x/drag.k-q.x/scale;focus.z=drag.start.z+drag.y/drag.k-q.y/scale;bound();redraw()
 };
 cnv.onpointerup=cnv.onpointercancel=cnv.onlostpointercapture=e=>{
  if(!drag||!pointers.delete(e.pointerId))return;
  const click=e.type==='pointerup'&&drag.far<5&&!pointers.size;begin(true);
  if(click)choose(e.offsetX,e.offsetY)
 };
 $('cityPanel').addEventListener('close',()=>{pointers.clear();drag=null;hoverBusLine=null;showBusOverlay=false});
 new ResizeObserver(()=>{if($('cityPanel').open)inner?fitInner():redraw()}).observe($('metroWrap'))
}

