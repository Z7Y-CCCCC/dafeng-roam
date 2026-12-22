// Low-speed sightseeing cars for parks and named attractions.
//
// This module is deliberately renderer- and input-agnostic.  The main transit
// controller owns the player and collision world; it can use this state machine
// to board a car without moving the player, advance along an inspected park
// path, pause for views, and disembark at a real stop.  No connecting roads or
// outside scenery are invented here.
const PARK_IDS=new Set(['sa','sd','yx','hh','lib','port','port-zoo','port-ocean','zhiqing','milu','hope','wild','dream','water-margin','daymoon','hengbei','milu-town','meihua']);
const SCENIC_COMMENTARY={
 hh:[
  '荷兰花海 · 郁金香花田沿新丰运河连绵铺展，风车叶片在晴风里悠然缓转。',
  '荷兰花海 · 穿行欧式红砖花市与玫瑰长廊，四季轮番绽放的花香随风拂面。',
  '荷兰花海 · 远眺圣劳伦斯钟楼倒映碧水，眼前尽是水韵盐城的浪漫花城画卷。',
  '荷兰花海 · 慢行水杉林荫步道，阳光透过枝叶洒在敞篷车顶，最宜停驻留影。'
 ],
 sd:[
  '东方湿地 · 成片芦苇随海风起伏，白鹭常在浅滩水草间翩然起落。',
  '东方湿地 · 蜿蜒木栈道串起湖荡水网，水清岸绿尽显黄海湿地生态底色。',
  '东方湿地 · 湖面开阔如镜，夕照掠过水面泛起细碎金波，清风送来草木微润。',
  '东方湿地 · 鸟鸣与水波轻拍交织，放慢车速细品大丰城东的天然氧吧。'
 ],
 sa:[
  '施耐庵公园 · 飞檐水阁临波而立，青石曲径间沉淀着大丰深厚的水浒文脉。',
  '施耐庵公园 · 九曲长桥与垂柳荷塘相映，移步换景间尽得苏北水乡清雅。',
  '施耐庵公园 · 碑廊与亭台静卧绿荫深处，墨韵书香伴着湖风轻拂衣襟。'
 ],
 yx:[
  '银杏湖公园 · 环湖银杏林带成片成荫，深秋时节满岸尽染温润鎏金。',
  '银杏湖公园 · 亲水绿道贴近碧波，微风过处带起清冽水汽与草木清香。',
  '银杏湖公园 · 湖心亭影映衬城南天际线，是大丰城区闹中取静的休闲画廊。'
 ],
 meihua:[
  '梅花湾 · 万株古梅依水而植，暗香疏影绕亭台，冬春花开如云似雪。',
  '梅花湾 · 仿古木桥横跨梅林水巷，流水载着花影缓缓绕湾而过。',
  '梅花湾 · 曲径通幽处老梅斜逸，清风拂面暗香浮动，最宜停车细赏。'
 ],
 fz:[
  '丰中明德湖 · 湖畔垂柳轻拂水面，倒映教学楼朗朗书声与青春剪影。',
  '丰中明德湖 · 慢行湖心石桥与林荫小径，细品校园里最宁静的午后风物。',
  '丰中明德湖 · 书香与水光相融，清风吹过操场与湖岸，岁月静好如初。'
 ],
 milu:[
  '中华麋鹿园 · 广袤滨海滩涂是野生麋鹿的故乡，悠远鹿鸣回荡在黄海旷野。',
  '中华麋鹿园 · 湿润海风拂过碱蓬与草甸，偶见麋鹿群涉水穿行于湿地深处。',
  '中华麋鹿园 · 世界自然遗产核心水土，留存着人与万灵和谐共生的原生态画卷。'
 ],
 wild:[
  '黄海野鹿荡 · 暗夜星空与原始滨海湿地相守，天地辽阔无垠。',
  '黄海野鹿荡 · 潮汐塑造的原生滩涂草海，守望着东亚迁徙候鸟的宁静驿站。'
 ],
 hengbei:[
  '恒北梨园 · 千亩早酥梨林连片成海，春赏梨花如雪，秋品硕果清甜。',
  '恒北梨园 · 青砖白瓦的田园小院隐于梨树深处，乡野烟火与果香相融。'
 ],
 daymoon:[
  '日月湖 · 港区双湖碧波相映，晴空云影与环湖绿道构成开阔滨海画幅。',
  '日月湖 · 海风习习拂过亲水长堤，落日熔金时分最宜暂停车驻足观景。'
 ],
 port:[
  '大丰港 · 深水良港与现代临港绿廊交汇，远处海天一色气势轩昂。',
  '大丰港 · 沿着港区景观大道徐徐前行，感受大丰向海图强的时代脉动。'
 ],
 'port-zoo':[
  '大丰港动物园 · 绿树环抱的生态园道间生机盎然，近距离感受自然野趣。',
  '大丰港动物园 · 沿林荫观光环线漫游，晴日微风里尽享惬意亲子时光。'
 ],
 'port-ocean':[
  '海洋世界 · 蔚蓝海岸主题建筑临风而立，海港清风伴随一路欢声笑语。',
  '海洋世界 · 环绕亲海广场缓缓巡游，感受黄海之滨独有的蓝色浪漫。'
 ],
 zhiqing:[
  '知青农场 · 红砖礼堂与林荫大道留存着火红年代的集体记忆与奋斗足迹。',
  '知青农场 · 穿过怀旧街区与田野风貌带，岁月静影在微风里缓缓铺陈。'
 ],
 hope:[
  '希望田野 · 沃野平畴与现代农旅园景相映，四季田园色彩斑斓如诗。',
  '希望田野 · 沿着稻香与花径轻快巡游，尽览里下河平原的丰饶景象。'
 ],
 dream:[
  '梦幻迷宫 · 绿篱植物迷宫与缤纷花廊错落有致，步步皆藏探索惊喜。',
  '梦幻迷宫 · 敞篷穿行林间环道，俯仰之间满目苍翠与清朗日光。'
 ],
 'water-margin':[
  '水浒文化园 · 宋韵街巷与古风楼阁依次展开，侠义风华与水乡风情交织。',
  '水浒文化园 · 沿护城碧水徐徐游览，感受大丰独具匠心的历史文化长卷。'
 ],
 'milu-town':[
  '麋鹿小镇 · 湿地生态与特色文旅街区共生，慢节奏小镇风情令人流连。',
  '麋鹿小镇 · 沿青翠水岸环线巡游，听风过林梢，赏一路滨海田园好景。'
 ],
 lib:[
  '大丰图书馆 · 环绕文化广场与清朗水景慢行，浓郁书香浸润大丰城市客厅。',
  '大丰图书馆 · 玻璃幕墙映出蓝天白云，现代建筑与园林绿意相得益彰。'
 ]
};
function commentaryLinesFor(siteOrState){
 const id=siteOrState?.siteId||siteOrState?.id||'';
 if(SCENIC_COMMENTARY[id])return SCENIC_COMMENTARY[id];
 const name=String(siteOrState?.siteName||siteOrState?.name||'');
 if(name.includes('梅花湾'))return SCENIC_COMMENTARY.meihua;
 if(name.includes('荷兰花海'))return SCENIC_COMMENTARY.hh;
 if(name.includes('东方湿地'))return SCENIC_COMMENTARY.sd;
 if(name.includes('明德湖')||name.includes('丰中'))return SCENIC_COMMENTARY.fz;
 if(name.includes('施耐庵'))return SCENIC_COMMENTARY.sa;
 if(name.includes('银杏湖'))return SCENIC_COMMENTARY.yx;
 const label=name||'大丰景区';
 return [
  `${label} · 敞篷游览车正沿林荫景观环线徐徐前行，清风与日光一路相伴。`,
  `${label} · 绿水环岸、步移景异，随时可按 Y 暂停车驻足拍照留念。`,
  `${label} · 放慢呼吸感受大丰独有的生态水韵与悠然慢生活。`
 ];
}
export function scenicCommentary(s){
 if(!s)return null;
 const lines=commentaryLinesFor(s);
 const totalDist=Math.max(1,s.distances?.total||1);
 const progress=Math.max(0,Math.min(1,((s.distance||0)%totalDist+totalDist)%totalDist/totalDist));
 const idx=Math.min(lines.length-1,Math.floor(progress*lines.length));
 const stopName=s.stops?.[s.stopIndex]?.name||s.siteName||'景区环线';
 return {
  siteId:s.siteId||'',
  siteName:s.siteName||'大丰景区',
  stopName,
  index:idx,
  total:lines.length,
  progress:+progress.toFixed(3),
  text:lines[idx]||lines[0]
 };
}
const dist=(a,b)=>Math.hypot((a.x||0)-(b.x||0),(a.z||0)-(b.z||0));
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,h:(a.h||0)+((b.h||0)-(a.h||0))*t});
const cleanLine=P=>P.filter(q=>Array.isArray(q)?Number.isFinite(q[0])&&Number.isFinite(q[1]):Number.isFinite(q?.x)&&Number.isFinite(q?.z));
const point=q=>Array.isArray(q)?{x:q[0],z:q[1],h:q[2]||0}:{x:q.x,z:q.z,h:q.h||0};

function worldLine(site,line,local=false){
 const P=cleanLine(line).map(point);
 // Park builders store both walkPlan and routes in site-local coordinates;
 // district paths are already world points (the district painter translates
 // them itself).
 return P.map(q=>local&&site.world?site.world(q.x,q.z):q);
}
function rectangle(site){
 const x0=Number.isFinite(site.x0)?site.x0:-(site.w||80)/2,x1=Number.isFinite(site.x1)?site.x1:(site.w||80)/2;
 const z0=Number.isFinite(site.z0)?site.z0:-(site.d||50)/2,z1=Number.isFinite(site.z1)?site.z1:(site.d||50)/2;
 const pad=Math.min(4,Math.max(1.4,Math.min(Math.abs(x1-x0),Math.abs(z1-z0))*.12));
 const local=[[x0+pad,z0+pad],[x1-pad,z0+pad],[x1-pad,z1-pad],[x0+pad,z1-pad]];
 return local.map(q=>site.world?site.world(...q):{x:(site.x||0)+q[0],z:(site.z||0)+q[1],h:0});
}
function routePoints(site){
 if(!site||!PARK_IDS.has(site.id))return [];
 const candidates=[];
 for(const q of site.walkPlan||[])if(Array.isArray(q?.P)&&q.P.length>1)candidates.push(worldLine(site,q.P,true));
 for(const q of site.district?.paths||[])if(Array.isArray(q)&&q.length>1)candidates.push(worldLine(site,q));
 for(const q of site.routes||[]){
  // Park builders store paths as [points,width,material]; lake/market
  // builders use the same tuple while walkPlan stores {P}. Consume only the
  // point list, never the width/material metadata.
  const P=Array.isArray(q?.[0])&&Array.isArray(q[0][0])?q[0]:q;
  if(Array.isArray(P)&&P.length>1)candidates.push(worldLine(site,P,true));
 }
 let line=candidates.sort((a,b)=>b.length-a.length)[0]||rectangle(site);
 if(line.length<2)return [];
 // Keep only a manageable, smooth centreline and make it a closed loop. The
 // vehicle never jumps: each frame advances one segment by distance.
 const out=[];for(const p of line){if(!out.length||dist(p,out.at(-1))>.35)out.push(p)}
 if(out.length>2&&dist(out[0],out.at(-1))>.35)out.push({...out[0]});
 return out;
}
function distances(route){
 const d=[0];for(let i=1;i<route.length;i++)d[i]=d[i-1]+dist(route[i-1],route[i]);
 return {d,total:d.at(-1)||0};
}
function samplePosAt(state,distS){
 const {route,distances:ds}=state;if(!route.length||ds.total<=0)return null;
 let s=((distS%ds.total)+ds.total)%ds.total;
 let i=1;while(i<ds.d.length&&ds.d[i]<s)i++;
 const a=route[Math.max(0,i-1)],b=route[i%route.length],span=Math.max(.001,ds.d[i]-ds.d[i-1]);
 const p=lerp(a,b,(s-ds.d[i-1])/span);
 p.segment=i-1;
 return p;
}
function sample(state){
 const p=samplePosAt(state,state.distance);if(!p)return null;
 // Look-ahead chord tangent gives graceful open-air cornering without vertex snapping.
 const back=samplePosAt(state,state.distance-.7)||p;
 const ahead=samplePosAt(state,state.distance+1.45)||p;
 const dx=ahead.x-back.x,dz=ahead.z-back.z;
 // Engine heading convention: forward = (+sin yaw, -cos yaw), matching town.angle(a,b) = atan2(b.x-a.x, a.z-b.z).
 p.yaw=Math.hypot(dx,dz)>.001?Math.atan2(dx,-dz):(state.yaw||0);
 return p;
}
const normAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function isScenicSite(site){return !!site&&PARK_IDS.has(site.id)}
export function scenicRoute(site){return routePoints(site)}
export function createScenicRide(site,{speed=3.25,loop=true}={}){
 const route=routePoints(site),ds=distances(route);
 const routeSource=(site?.walkPlan?.length||site?.routes?.length)?'verified-park-path':'attraction-footprint-loop';
 const state={kind:'scenic',vehicleId:`scenic:${site?.id||'unknown'}`,siteId:site?.id||'',siteName:site?.name||'景区观光车',route,routeSource,distances:ds,distance:0,speed,loop,paused:true,boarded:false,window:0,stopIndex:0,lastStop:0,dwell:0,yaw:0,turnRate:0,accel:0,position:route[0]||null,stops:route.length?makeStops(route,site):[],error:null};
 const p=sample(state);
 if(p){state.position=p;state.yaw=p.yaw;if(route[0])route[0].yaw=p.yaw}
 return state
}
function makeStops(route,site){
 const n=Math.min(5,Math.max(2,Math.floor(route.length/16)||2)),out=[];
 for(let i=0;i<n;i++){const k=Math.floor(i*(route.length-1)/n),p=route[k];out.push({id:`${site?.id||'scenic'}:stop:${i}`,index:k,x:p.x,z:p.z,name:(site?.name||'景区')+' · '+(i?'观景点 '+(i+1):'入口站')})}
 return out
}
export function scenicState(s){const c=scenicCommentary(s);return {kind:s.kind,vehicleId:s.vehicleId,siteId:s.siteId,siteName:s.siteName,routeSource:s.routeSource,boarded:s.boarded,paused:s.paused,window:s.window,stopIndex:s.stopIndex,stopId:s.stops?.[s.stopIndex]?.id||null,stopName:s.stops?.[s.stopIndex]?.name||s.siteName,stopCount:s.stops?.length||0,dwell:+(s.dwell||0).toFixed(2),distance:+s.distance.toFixed(2),speed:+s.speed.toFixed(2),turnRate:+(s.turnRate||0).toFixed(3),commentary:c?c.text:null,position:s.position&&{x:+s.position.x.toFixed(2),z:+s.position.z.toFixed(2),yaw:+(s.position.yaw||0).toFixed(3)},stops:s.stops.map(q=>({id:q.id,name:q.name,x:+q.x.toFixed(2),z:+q.z.toFixed(2)}))}}
export function scenicBoard(s,player,{radius=5.2}={}){
 if(!s||!s.route.length||!player||dist(player,s.position)>radius||player.air||player.climbing)return false;
 let nearest=0,best=Infinity;
 for(let i=0;i<s.route.length;i++){const d=dist(player,s.route[i]);if(d<best){best=d;nearest=i}}
 s.distance=s.distances.d[nearest]||0;
 const p=sample(s);
 if(p){s.yaw=p.yaw;s.position={x:p.x,z:p.z,h:player.h||0,yaw:p.yaw,segment:p.segment}}
 else s.position={x:player.x,z:player.z,h:player.h||0,yaw:s.position?.yaw||0};
 let nearStop=0,bestStop=Infinity;
 for(let i=0;i<s.stops.length;i++){const d=Math.abs(s.distances.d[s.stops[i].index]-s.distance);if(d<bestStop){bestStop=d;nearStop=i}}
 s.stopIndex=nearStop;s.lastStop=nearStop;s.dwell=0;s.turnRate=0;s.accel=0;
 s.boarded=true;s.paused=false;s.error=null;return true
}
export function scenicPause(s,pause=!s.paused){if(!s?.boarded)return false;s.paused=!!pause;if(!s.paused)s.dwell=0;else{s.turnRate=0;s.accel=0}return s.paused}
export function scenicWindow(s){if(!s?.boarded)return 0;s.window=(s.window+1)%3;return s.window}
export function scenicDisembark(s,player,{radius=3.2,collides=()=>false,immediate=false}={}){
 if(!s?.boarded||!s.position||!player)return false;
 if(Math.abs(s.speed)>.01&&!s.paused){
  if(!immediate){s.paused=true;return false}
  s.paused=true;s.speed=0;s.turnRate=0;s.accel=0;
 }
 // Right-hand normal perpendicular to forward (+sin yaw, -cos yaw) is (+cos yaw, +sin yaw).
 const p=s.position,dx=Math.cos(p.yaw||0),dz=Math.sin(p.yaw||0);
 const candidates=[];
 for(const side of [1.22,-1.22,1.78,-1.78])candidates.push({x:p.x+dx*side,z:p.z+dz*side});
 candidates.push({x:p.x,z:p.z});
 const q=candidates.find(a=>!collides(a.x,a.z,0,.32)&&dist(a,player)<radius+2.2)||candidates.find(a=>!collides(a.x,a.z,0,.32))||candidates.at(-1);
 if(!q)return false;Object.assign(player,q);s.boarded=false;s.paused=true;s.dwell=0;s.turnRate=0;s.accel=0;return true;
}
export function scenicStep(s,dt,{brake=false,look=0}={}){
 if(!s?.boarded||s.paused||!s.route.length){if(s){s.turnRate*=Math.exp(-(dt||.016)*8);s.accel=0}return s?.position||null;}
 const safeDt=Math.max(.001,Math.min(.1,dt||.016));
 const prevSpeed=s.speed,prevYaw=s.yaw??s.position?.yaw??0;
 if(s.dwell>0){
  s.dwell=Math.max(0,s.dwell-safeDt);s.speed=Math.max(0,s.speed-3.2*safeDt);
  s.accel=(s.speed-prevSpeed)/safeDt;s.turnRate*=Math.exp(-safeDt*8);
  if(Number.isFinite(look))s.window=look;
  return s.position;
 }
 s.speed+=(brake?-2.8:s.speed<3.25?1.1:-.8)*safeDt;s.speed=Math.max(.55,Math.min(4.6,s.speed));
 s.accel=(s.speed-prevSpeed)/safeDt;
 s.distance+=s.speed*safeDt;
 if(s.distance>=s.distances.total){if(s.loop)s.distance%=s.distances.total;else{s.distance=s.distances.total;s.paused=true}}
 const target=sample(s);
 if(target){
  const err=normAngle(target.yaw-prevYaw);
  const stepYaw=Math.max(-1.65*safeDt,Math.min(1.65*safeDt,err*(1-Math.exp(-safeDt*5.2))));
  s.yaw=normAngle(prevYaw+stepYaw);
  const rawRate=stepYaw/safeDt;
  s.turnRate+=(rawRate-(s.turnRate||0))*(1-Math.exp(-safeDt*6.5));
  target.yaw=s.yaw;
  s.position=target;
 }
 let nearest=0,best=Infinity;
 for(let i=0;i<s.stops.length;i++){
  const sd=s.distances.d[s.stops[i].index];
  const raw=Math.abs(sd-s.distance),d=Math.min(raw,Math.abs(s.distances.total-raw));
  if(d<best){best=d;nearest=i}
 }
 if(nearest!==s.lastStop&&best<1.6){s.stopIndex=nearest;s.lastStop=nearest;s.dwell=2.2}
 else s.stopIndex=nearest;
 if(Number.isFinite(look))s.window=look;
 return s.position;
}
export const scenicPrompt=s=>s?.boarded?(s.paused?'观光车已停 · Y 继续 · E 看窗外 · Z 下车':s.dwell>0?'观景站点停靠中 · Y 立即发车 · Z 下车':'观光车行驶中 · Y 暂停 · E 看窗外 · Z 下车'):'走到景区敞篷游览车旁按 E 上车';
