// Exterior-only landmark shells for mapped civic buildings.
//
// The footprint and roof height are never invented here: each entry keys an
// existing district.json building by its measured centre, width, depth and
// height.  The shell only replaces the generic façade treatment; no interior,
// floor plan, resident access or private point is added.
import {box,plane,face,post as postPillar} from './gfx.js';
import {siteText,sign} from './siteKit.js';

const defs=new Map([
 // Public schools and education sites.
 ['2760|1240',{style:'school',name:'盐城市大丰区第一小学',front:Math.PI}],
 ['3354|-450',{style:'school',name:'大丰区飞达路初级中学',front:0}],
 ['2619|-344',{style:'school',name:'盐城市大丰区人民路小学',front:Math.PI}],
 // 盐城市大丰区实验小学主校：OSM school parcel 922846584（健康西路南侧）。
 // Only existing mapped district roofs inside that polygon are styled.
 ['-212|486',{style:'school',name:'盐城市大丰区实验小学',front:Math.PI,anchor:true}],
 ['-288|487',{style:'school',name:'',front:Math.PI}],
 ['-229|514',{style:'school',name:'',front:Math.PI}],
 ['-115|504',{style:'school',name:'',front:Math.PI}],
 ['-310|516',{style:'school',name:'',front:Math.PI}],
 ['-128|585',{style:'school',name:'',front:Math.PI}],
 ['-34|517',{style:'school',name:'',front:Math.PI}],
 ['50|521',{style:'school',name:'',front:Math.PI}],
 // Additional school campuses are bound only to existing district roofs;
 // their campus boundaries remain the public research polygons, not guesses.
 // 新丰中学：OSM school parcel 468686686 is inside the current desktop
 // bounds. These are existing mapped roof blocks inside that parcel; only
 // the north anchor carries a nameplate, while the rest form the campus
 // exterior massing without inventing an interior plan.
 ['5758|-1069',{style:'school',name:'新丰中学',front:Math.PI,anchor:true}],
 ['5872|-1309',{style:'school',name:'',front:Math.PI}],
 ['5650|-1061',{style:'school',name:'',front:Math.PI}],
 ['5766|-1286',{style:'school',name:'',front:Math.PI}],
 ['5642|-1288',{style:'school',name:'',front:Math.PI}],
 ['5651|-1104',{style:'school',name:'',front:Math.PI}],
 ['5734|-1168',{style:'school',name:'',front:Math.PI}],
 ['5684|-1329',{style:'school',name:'',front:Math.PI}],
 ['5631|-1204',{style:'school',name:'',front:Math.PI}],
 ['5630|-1246',{style:'school',name:'',front:Math.PI}],
 ['5786|-1164',{style:'school',name:'',front:Math.PI}],
 ['5630|-1155',{style:'school',name:'',front:Math.PI}],
 ['5835|-1135',{style:'school',name:'',front:Math.PI}],
 ['5621|-1335',{style:'school',name:'',front:Math.PI}],
 ['5740|-1330',{style:'school',name:'',front:Math.PI}],
 ['5785|-1330',{style:'school',name:'',front:Math.PI}],
 ['5834|-1072',{style:'school',name:'',front:Math.PI}],
 ['5558|-1322',{style:'school',name:'',front:Math.PI}],
 ['5811|-1329',{style:'school',name:'',front:Math.PI}],
 ['-3685|2695',{style:'conference',name:'大丰华东国际会议中心',front:Math.PI}],
 // Culture, sports and public reading.
 ['5736|436',{style:'museum',name:'大丰博物馆',front:Math.PI}],
 ['5750|351',{style:'book',name:'卯酉书局',front:0}],
 // Dafeng Olympic Sports Center & Urban Planning Exhibition Hall (verified via
 // research/exterior/schools/verified/sport.json against mapped district roofs).
 ['6202|224',{style:'stadium',name:'大丰奥林匹克体育中心',front:Math.PI/2,anchor:true}],
 ['6076|454',{style:'museum',name:'大丰规划展示馆',front:0,anchor:true}],
 ['6254|306',{style:'school',name:'大丰区少年体育学校',front:Math.PI/2,anchor:true}],
 // Verified municipal civic-government buildings (surveyed in civicData.json;
 // street-facing signs sit high on the parapet/cornice well above existing ground-floor plaques).
 ['3788|528',{style:'government',name:'盐城市大丰区人民检察院',front:Math.PI,anchor:true}],
 ['3848|508',{style:'government',name:'12309 检察服务中心',front:Math.PI,anchor:true}],
 ['1934|-306',{style:'government',name:'大丰区税务局',front:Math.PI/2,anchor:true}],
 ['1821|92',{style:'government',name:'大丰区交通运输局',front:Math.PI,anchor:true}],
 // Commerce, department stores and public markets.
 ['2676|946',{style:'department',name:'大丰百货大楼',front:Math.PI}],
 ['4852|-149',{style:'mall',name:'万佳城市广场',front:Math.PI}],
 ['2545|-809',{style:'mall',name:'欧蓓莎家居广场',front:0}],
 ['2722|-1115',{style:'market',name:'城北菜市场',front:-Math.PI/2,anchor:true}],
 // Financial and postal civic frontages.
 ['1258|397',{style:'bank',name:'浦发银行',front:Math.PI}],
 ['1218|490',{style:'bank',name:'苏州银行大丰支行',front:0}],
 ['1442|915',{style:'bank',name:'江苏太仓农村商业银行',front:Math.PI}],
 ['2670|3249',{style:'bank',name:'大丰农商银行',front:0}],
 ['3039|509',{style:'bank',name:'中国建设银行',front:Math.PI}],
 ['3448|526',{style:'bank',name:'中国工商银行',front:Math.PI}],
 ['2718|-492',{style:'bank',name:'交通银行',front:-Math.PI/2}],
 ['1431|711',{style:'bank',name:'江苏银行',front:0}],
 ['2616|800',{style:'post',name:'大丰邮政',front:Math.PI}],
 // Small public-health buildings; the main hospital block already has its
 // own centralSouth/middleQuay exterior treatment.
 ['2195|2289',{style:'clinic',name:'红花社区卫生服务站',front:Math.PI}],
 ['3184|950',{style:'clinic',name:'哈妮宠物医院',front:0}],
 ['3789|428',{style:'clinic',name:'大丰区妇幼保健所',front:Math.PI}],

 // Police facilities use mapped roofs as exterior shells; no interior or
 // security-sensitive layout is inferred.
 ['1595|380',{style:'police',name:'大丰区公安局',front:Math.PI,anchor:true}],

 // Residential-complex shells.  These keys are existing district.json
 // footprints, not guessed rectangles: the nearby civicData residential POI
 // is used only for the public name.  We keep the treatment exterior-only;
 // no unit, room, resident or private access is inferred.
 ['361|-25',{style:'estate',name:'瑞城国际苑',front:Math.PI,anchor:true}],
 ['368|-53',{style:'estate',name:'瑞城国际苑',front:Math.PI}],
 ['362|-91',{style:'estate',name:'瑞城国际苑',front:Math.PI}],
 ['294|-53',{style:'estate',name:'瑞城国际苑',front:0}],
 ['278|-26',{style:'estate',name:'瑞城国际苑',front:0}],
 ['441|-63',{style:'estate',name:'瑞城国际苑',front:Math.PI}],
 ['451|-25',{style:'estate',name:'瑞城国际苑',front:Math.PI}],
 ['1861|-880',{style:'estate',name:'同惠花园',front:Math.PI,anchor:true}],
 ['1861|-846',{style:'estate',name:'同惠花园',front:Math.PI}],
 ['1800|-885',{style:'estate',name:'同惠花园',front:0}],
 ['1928|-876',{style:'estate',name:'同惠花园',front:Math.PI}],
 ['1860|-812',{style:'estate',name:'同惠花园',front:Math.PI}],
 ['1799|-846',{style:'estate',name:'同惠花园',front:0}],
 ['1929|-844',{style:'estate',name:'同惠花园',front:Math.PI}],
 ['2381|2278',{style:'estate',name:'东盛花园',front:0,anchor:true}],
 ['2319|2276',{style:'estate',name:'东盛花园',front:0}],
 ['2381|2244',{style:'estate',name:'东盛花园',front:0}],
 ['2322|2241',{style:'estate',name:'东盛花园',front:0}],
 ['2428|2272',{style:'estate',name:'东盛花园',front:Math.PI}],
 ['2381|2169',{style:'estate',name:'东盛花园',front:0}],
 ['2324|2164',{style:'estate',name:'东盛花园',front:0}],
 ['2194|2230',{style:'estate',name:'香颂园',front:Math.PI}],
 ['2201|2120',{style:'estate',name:'香颂园',front:Math.PI}],
 ['2128|2169',{style:'estate',name:'香颂园',front:0}],
 ['2125|2216',{style:'estate',name:'香颂园',front:0}],
 ['2269|2146',{style:'estate',name:'香颂园',front:Math.PI}],
 ['2129|2261',{style:'estate',name:'香颂园',front:0}],

 // Hotels and supermarkets. Every key below is an existing district.json
 // footprint whose centre is coincident with a surveyed civicData POI.
 ['2081|-294',{style:'hotel',name:'阳晨湖酒店',front:Math.PI}],
 ['774|-56',{style:'hotel',name:'和平饭店',front:0}],
 ['2608|82',{style:'hotel',name:'假日7宾馆',front:Math.PI}],
 ['2282|486',{style:'hotel',name:'隆盛宾馆',front:0}],
 ['3850|462',{style:'hotel',name:'百乐门宾馆',front:Math.PI}],
 ['1748|915',{style:'hotel',name:'浙丰宾馆',front:0}],
 ['914|2339',{style:'hotel',name:'鑫隆宾馆',front:Math.PI}],
 ['2025|925',{style:'hotel',name:'白玉兰酒店',front:0}],
 ['2035|948',{style:'hotel',name:'天缘宾馆',front:Math.PI}],
 ['2032|982',{style:'hotel',name:'朝阳宾馆',front:0}],
 ['2276|926',{style:'hotel',name:'7天优品酒店',front:Math.PI}],
 // Additional surveyed hotel/supermarket shells on existing district roofs.
 // These are frontage-level exteriors only; no room or service layout is inferred.
 ['1942.75|1164.15',{style:'hotel',name:'环城宾馆',front:Math.PI}],
 ['2134.54|923.7',{style:'hotel',name:'骏怡连锁酒店',front:Math.PI}],
 ['2256.091|950.974',{style:'hotel',name:'国泰宾馆',front:0}],
 ['2829|801',{style:'hotel',name:'西湖人家大酒店',front:Math.PI}],
 ['3416|1140',{style:'hotel',name:'小天鹅大酒店',front:Math.PI}],
 ['3008.1|-392.97',{style:'supermarket',name:'百润发平价超市',front:Math.PI}],
 ['2862.17|574.11',{style:'supermarket',name:'南北水果超市',front:0}],
 ['2871|554',{style:'supermarket',name:'黄海豆制品',front:Math.PI}],

 // 乐家百货超市 sits on the 瑞城国际苑 frontage; keep the estate anchor
 // so the residential complex remains legible (its surveyed shop board is
 // already painted by civicPlaces).
 ['1844|-30',{style:'supermarket',name:'大禹百货超市',front:0}],
 // 百米超市 shares the 同惠花园 footprint; its surveyed frontage remains
 // the source of the name and does not replace the apartment shell.
 ['3676|-368',{style:'supermarket',name:'唯美超市',front:0}],
 ['1911|1256',{style:'supermarket',name:'百货超市',front:Math.PI}],
 ['3666|21',{style:'supermarket',name:'星星超市',front:0}],
 ['2606|249',{style:'supermarket',name:'农工商超市',front:Math.PI}],
 ['3044|2408',{style:'supermarket',name:'联都超市',front:0}],
 ['819|2346',{style:'supermarket',name:'惠民超市',front:Math.PI}],
 ['992|2365',{style:'supermarket',name:'新民蔬菜超市',front:0}],
 ['2831|781',{style:'supermarket',name:'太公海产食品超市',front:Math.PI}]
]);

// Verified 2026 exterior pass. Exact centres from src/verifiedCivicRoofs.js
// (Che/district roof polygons in research/exterior/*/verified), with verified
// street-facing orientations (0 = south/+z, Math.PI = north/-z). Only the
// measured roof mass is decorated; no interior or private access is inferred.
for(const [k,style,name,front] of [
 // Schools
 ['2523.51|1453.01','school','盐城市大丰区实验初级中学益民路分校',0],
 ['2526.83|1404.43','school','',0],['2576.28|1446.11','school','',0],['2577.76|1462.49','school','',0],
 ['3465.81|729.02','school','盐城市大丰区康平路小学',0],
 ['5737.95|-945.09','school','盐城市大丰区城东实验小学',Math.PI],
 ['5737.88|-911.56','school','',Math.PI],['5749.56|-771.11','school','',0],['5744.97|-708.42','school','',0],
 ['7572.49|221.46','school','盐城市大丰区城东实验初级中学',Math.PI],
 ['7572.23|253.35','school','',Math.PI],['7569.41|291.67','school','',Math.PI],['7573.7|328.06','school','',0],
 ['7627.2|192.62','school','',Math.PI],['7569.45|384.11','school','',0],['7582.5|433.1','school','',0],
 // Hospitals, public health and community health centers
 ['8111.71|-78.62','majorHospital','盐城市大丰人民医院',0],
 ['8092.01|-158.52','clinic','',0],['8019.66|-158.86','clinic','',0],
 ['8324.56|-84.84','majorHospital','盐城市大丰区妇幼保健院',0],
 ['2799.49|-1514.03','majorHospital','大丰区第二人民医院',0],
 ['405.98|1188.24','clinic','大丰区第三人民医院',Math.PI],
 ['366.02|1163.15','clinic','',Math.PI],['498.83|1144.7','clinic','',Math.PI],
 ['3586.99|-2537.62','clinic','盐城大丰广济医院',0],
 ['3652.9|-2537.02','clinic','',0],['3577.38|-2578.15','clinic','',0],['3639.26|-2575.3','clinic','',0],
 ['4513.93|3293.78','clinic','盐城大丰友义医院',0],
 ['4445.91|3187.23','clinic','',Math.PI],['4535.98|3220.4','clinic','',Math.PI],
 ['1875.68|-5553.11','clinic','中山医院盐城医疗中心',0],
 ['1877.41|-5600.11','clinic','',0],['1870.31|-5678.32','clinic','',Math.PI],['1872.06|-5712.12','clinic','',Math.PI],
 ['10036.08|589.7','clinic','城东社区卫生服务中心',Math.PI],['10051.16|622.7','clinic','',Math.PI],
 ['494.88|-532.29','clinic','城西社区卫生服务中心',0],
 ['468.94|89.44','clinic','大丰区疾病预防控制中心',Math.PI],
 // Police stations
 ['-469.18|-91.29','police','城西派出所',0],
 ['-3060.33|1755.26','police','开发区派出所',Math.PI],['-3053.14|1788.07','police','',0],
 ['3994.12|255.96','police','城北派出所',Math.PI],
 ['2209.66|1662.99','police','城南派出所',Math.PI],['2209.68|1685.77','police','',Math.PI],
 ['7975.99|-988.37','police','城东派出所',0],['7975.88|-1022.9','police','',0],['7977.36|-1049.9','police','',0]
])defs.set(k,{style,name,front,anchor:!!name});

// Suppress duplicate verifiedCivic shells where bespoke custom models already
// exist (northLinksPlan, parkRoadPlan, middlePlan — see verified/health.json).
const customShadowedCivic=new Set(['2837.15|-1463.95','6057.15|-873.89','2898.9|421.45']);
// Suppress underlying generic district.json masses strictly overlapped by the
// verifiedCivic shells above (verified 0 civicData signs on all 26 blocks) to
// prevent intersecting double-mass z-fighting.
const civicReplacedDistrict=new Set([
 '2516|1458','2519|1408','2575|1446',
 '5734|-940','5731|-915','5732|-889','5750|-784','5758|-705',
 '2811|-1502','505|1155',
 '4519|3305','4466|3326','4451|3206','4401|3182','4390|3211','4490|3204','4519|3234',
 '1891|-5691','1832|-5692','1862|-5601','1862|-5546','1922|-5542',
 '455|93','-444|-95','-3049|1770','2208|1680'
]);

const key=b=>`${b.x}|${b.z}`;
const frontSpan=(b,a)=>Math.abs(Math.sin(a))>.5?b.d:b.w;
const frontHalfDepth=(b,a)=>Math.abs(Math.sin(a))>.5?b.w*.5:b.d*.5;
const atFront=(b,a,depth=.5,along=0)=>{
 const s=Math.sin(a),c=Math.cos(a),out=frontHalfDepth(b,a)+depth;
 return [b.x+s*out+c*along,b.z+c*out-s*along];
};
const trim=(b,a,y,w,h,d,c,m='fine')=>{
 const [x,z]=atFront(b,a,d*.5+.018);face(x,y,z,w,h,c,m,a)
};
function windows(b,a,cols,rows,base,span,glass='#688b98'){
 const W=Math.max(2,frontSpan(b,a)-4),unit=W/cols;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const along=-W*.5+unit*(i+.5),y=base+j*span;
  const [x,z]=atFront(b,a,.042,along);
  face(x,y,z,Math.max(.62,unit-.78),Math.min(1.95,span*.57),glass,'screenGlass',a);
 }
}
function sideWindows(b,front,rows,glass='#688b98'){
 const a=front+Math.PI/2,W=Math.max(2,frontSpan(b,a)-3.2),cols=Math.max(2,Math.round(W/5.7)),unit=W/cols;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const along=-W*.5+unit*(i+.5),y=2.8+j*3.2;
  const [x,z]=atFront(b,a,.042,along);
  face(x,y,z,Math.max(.62,unit-.66),1.62,glass,'screenGlass',a)
 }
}
function entrance(b,a,w=6,h=3.8,c='#355966'){
 const [x,z]=atFront(b,a,.095);
 face(x,h*.5,z,w,h,'#b8d0d5','screenGlass',a);
 trim(b,a,h-.22,w+.18,.26,.18,c,'fine');
 for(let i=-1;i<=1;i++)trim(b,a,h*.5,w/3-.14,.08,.23,c,'fine');
}
function signAt(b,a,text,y,w=8,bg='#1e5960',fg='#fff9e6'){
 const [x,z]=atFront(b,a,.19);sign(text,x,y,z,Math.min(w,frontSpan(b,a)-2.1),.72,a,{bg,fg,shadow:true})
}
function cross(b,a,y,dx=0,scale=1,depth=.22){
 const [x,z]=atFront(b,a,depth);
 const cx=x+dx;
 const arm=1.15*scale,bar=.28*scale;
 face(cx,y,z,bar,arm,'#e02424','litDecor',a);
 face(cx,y,z,arm,bar,'#e02424','litDecor',a);
}
function crossAt(x,y,z,a,scale=1){
 const arm=1.15*scale,bar=.28*scale;
 face(x,y,z,bar,arm,'#e02424','litDecor',a);
 face(x,y,z,arm,bar,'#e02424','litDecor',a);
}
function hospitalCurtain(b,a,body,spandrel,glass,rows,cols){
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 // Clean horizontal coastal-blue architectural spandrels & parapet coping
 box(b.x,b.h+.18,b.z,b.w+.34,.36,b.d+.34,'#eef3f7','fine');
 box(b.x,b.h+.4,b.z,b.w+.18,.14,b.d+.18,spandrel,'fine');
 const span=Math.max(3.05,Math.min(3.55,(b.h-2.8)/Math.max(1,rows)));
 for(let j=0;j<rows;j++){
  const y=4.6+j*span;
  if(y>b.h-1.1)break;
  trim(b,a,y-1.18,b.w-.6,.28,.16,spandrel,'fine');
  trim(b,a,y-1.02,b.w-.5,.08,.2,'#f7fafc','fine');
 }
 windows(b,a,cols,rows,4.6,span,glass);
 sideWindows(b,a,Math.min(rows,Math.max(1,Math.floor((b.h-3.6)/3.4))),glass);
}
function parkedAmbulance(x,z,dir){
 // Modern white emergency ambulance parked cleanly parallel to the hospital
 // porte-cochere inside the paved drop-off forecourt apron.
 const L=5.6,W=2.12,H=2.22;
 // Tires (4 dark wheel blocks)
 for(const sx of [-1.75,1.65])for(const sz of [-W*.46,W*.46]){
  box(x+sx,.36,z+sz,.66,.72,.26,'#222831','fine');
  box(x+sx,.36,z+sz+(sz>0?.135:-.135),.34,.34,.02,'#b8c2cc','fine');
 }
 // Lower metallic chassis skirt
 box(x,.66,z,L-.2,.36,W-.06,'#334155','fine');
 // Rear medical box body (pure bright clinical white)
 box(x-.72,1.46,z,3.68,1.56,W,'#f8fafc','fine');
 // Front aerodynamic cab & hood
 box(x+1.62,1.28,z,1.38,1.22,W-.08,'#f8fafc','fine');
 box(x+2.42,.98,z,.54,.68,W-.14,'#f1f5f9','fine');
 // Tinted windshield & side cab windows
 box(x+1.94,1.44,z,.68,.56,W-.18,'#2c4a5e','screenGlass');
 box(x+1.52,1.44,z,.88,.52,W+.02,'#2c4a5e','screenGlass');
 // Crisp medical blue & crimson stripes along both flanks
 for(const side of [-1,1]){
  const sy=z+side*(W*.5+.018);
  const rot=side>0?0:Math.PI;
  face(x-.72,1.18,sy,3.62,.16,'#0066cc','fine',rot);
  face(x-.72,1.02,sy,3.62,.10,'#d92d20','fine',rot);
  face(x-.72,1.66,sy,.18,.62,'#d92d20','litDecor',rot);
  face(x-.72,1.66,sy,.62,.18,'#d92d20','litDecor',rot);
 }
 // Headlights, grille & rear taillights
 box(x+2.69,.94,z,.05,.24,W-.68,'#1e293b','fine');
 for(const sz of [-.72,.72]){
  box(x+2.69,.94,z+sz,.06,.18,.30,'#fff7d6','litDecor');
  box(x-2.57,.96,z+sz,.05,.22,.24,'#e02424','litDecor');
 }
 // Roof emergency lightbar (blue / white / red LED modules)
 box(x+1.38,H+.06,z,.38,.16,1.26,'#1e293b','fine');
 box(x+1.38,H+.08,z-.38,.36,.15,.42,'#0077ff','litDecor');
 box(x+1.38,H+.08,z,.36,.15,.26,'#ffffff','litDecor');
 box(x+1.38,H+.08,z+.38,.36,.15,.42,'#ef4444','litDecor');
}
function hospitalForecourtProps(b,a,canopyW,canopyD,ambulance){
 const dir=Math.cos(a);
 const frontEdge=b.z+dir*(b.d*.5);
 // Clean granite drop-off forecourt strictly inside the verified plinth apron
 const apronD=Math.min(6.4,Math.max(4.6,canopyD+2.4));
 plane(b.x,.016,frontEdge+dir*(apronD*.5),Math.min(b.w+2.4,Math.max(canopyW+10,b.w*.75)),apronD,'#dfe5ea','plaza',4.6);
 // Steel safety bollards flanking entrance drop-off
 const bollardSpan=Math.min(canopyW*.5+2.2,b.w*.45);
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const bx=b.x+s*(bollardSpan+k*1.65);
   if(Math.abs(bx-b.x)>b.w*.48)continue;
   const bz=frontEdge+dir*(canopyD+.85);
   postPillar(bx,bz,0,.86,.085,'#475569','fine',8);
   box(bx,.76,bz,.19,.08,.19,'#e02424','litDecor');
  }
  // Landscaped architectural planters tucked inside the apron wings
  const px=b.x+s*Math.min(canopyW*.5+4.2,b.w*.38);
  if(Math.abs(px-b.x)+1.4<b.w*.49){
   const pz=frontEdge+dir*2.1;
   box(px,.28,pz,2.6,.56,1.35,'#cfd8df','fine');
   box(px,.58,pz,2.72,.08,1.46,'#eef3f7','fine');
   box(px,.76,pz,2.24,.34,.98,'#4f8a5b','hedge',2.4);
  }
 }
 // Parked ambulance cleanly tucked inside the paved drop-off forecourt
 if(ambulance&&b.w>=36){
  const ambX=b.x+Math.min(canopyW*.5+4.8,b.w*.34);
  const ambZ=frontEdge+dir*(canopyD*.55+1.15);
  parkedAmbulance(ambX,ambZ,dir);
 }
}
function majorHospital(b,d){
 const body='#f4f7fa',coastal='#1f6f9f',deepBlue='#144a75',glass='#5a8ca6',trimWhite='#ffffff';
 const dir=Math.cos(b.front);
 const frontEdge=b.z+dir*(b.d*.5);
 const cols=Math.max(6,Math.round(b.w/5.2));
 const rows=Math.max(2,Math.floor((b.h-4.2)/3.25));
 hospitalCurtain(b,b.front,body,coastal,glass,rows,cols);
 // Vertical architectural pilasters framing the central outpatient core
 const coreW=Math.min(26,b.w*.34);
 for(const s of [-1,1]){
  const px=b.x+s*(coreW*.5);
  box(px,b.h*.5,frontEdge+dir*.18,.85,b.h,.42,'#e2ebf2','fine');
 }
 // Recessed double-height glazed outpatient lobby
 const doorW=Math.min(12.5,coreW*.62),doorH=Math.min(4.6,b.h*.42);
 entrance(b,b.front,doorW,doorH,deepBlue);
 // Sculpted cantilevered porte-cochere canopy (strictly within verified lot apron)
 const canopyW=Math.min(18,Math.max(10.5,coreW*.78)),canopyD=3.6,canopyY=Math.min(4.7,Math.max(3.9,doorH+.25));
 const cz=frontEdge+dir*(canopyD*.5);
 box(b.x,canopyY,cz,canopyW,.48,canopyD,trimWhite,'fine');
 box(b.x,canopyY+.26,cz,canopyW+.16,.14,canopyD+.14,coastal,'fine');
 box(b.x,canopyY-.26,cz,canopyW-.6,.08,canopyD-.4,'#e6f2fa','litDecor');
 // Paired architectural canopy columns
 for(const sx of [-1,1]){
  const cx=b.x+sx*(canopyW*.42);
  postPillar(cx,frontEdge+dir*(canopyD-.42),0,canopyY-.18,.24,'#dce5ec','fine',10);
 }
 // Canopy fascia signage ("门诊综合楼 · 急诊急救") & glowing crimson medical cross
 const fasciaZ=frontEdge+dir*(canopyD+.08);
 sign('门诊综合楼 · 急诊急救',b.x,canopyY+.02,fasciaZ,Math.min(9.6,canopyW*.64),.54,b.front,{bg:deepBlue,fg:'#ffffff',shadow:true});
 crossAt(b.x-(Math.min(9.6,canopyW*.64)*.5+.95),canopyY+.02,fasciaZ+.03*dir,b.front,.82);
 crossAt(b.x+(Math.min(9.6,canopyW*.64)*.5+.95),canopyY+.02,fasciaZ+.03*dir,b.front,.82);
 // Roof parapet architectural crown with illuminated hospital nameplate & bold crimson cross
 const roofBase=b.h+.48;
 const crownW=Math.min(34,b.w*.62);
 box(b.x,roofBase+1.15,frontEdge-dir*.45,crownW,2.3,.9,trimWhite,'fine');
 box(b.x,roofBase+2.36,frontEdge-dir*.45,crownW+.24,.18,1.02,coastal,'fine');
 if(b.civicName){
  const nameW=Math.min(22,crownW*.72);
  sign(b.civicName,b.x,roofBase+1.18,frontEdge+dir*.06,nameW,1.24,b.front,{bg:'#ffffff',fg:'#c92a2a',shadow:false});
  const cxOff=nameW*.5+1.55;
  if(cxOff+1.2<crownW*.52){
   crossAt(b.x-cxOff,roofBase+1.18,frontEdge+dir*.08,b.front,1.38);
   crossAt(b.x+cxOff,roofBase+1.18,frontEdge+dir*.08,b.front,1.38);
  }
  // Secondary mid-facade illuminated nameplate for tall ward towers (e.g. Second Hospital h=32m)
  if(b.h>=20){
   signAt(b,b.front,b.civicName,b.h*.58,Math.min(18,b.w*.82),deepBlue,'#ffffff');
   cross(b,b.front,b.h*.58-1.55,0,1.25,.24);
  }
 }
 if(!d){
  plane(b.x,.012,b.z,b.w+2.8,b.d+2.8,'#d7e0e6','plaza',4.8);
  hospitalForecourtProps(b,b.front,canopyW,canopyD,true);
 }
 return true
}
function clinic(b,d){
 const body='#f1f5f8',coastal='#257a9c',glass='#6494a8';
 const dir=Math.cos(b.front);
 const frontEdge=b.z+dir*(b.d*.5);
 const cols=Math.max(3,Math.round(b.w/5));
 const rows=Math.max(1,Math.floor((b.h-2.4)/3.35));
 hospitalCurtain(b,b.front,body,coastal,glass,rows,cols);
 const doorW=Math.min(7.2,b.w*.38),doorH=Math.min(4.1,b.h*.38);
 entrance(b,b.front,doorW,doorH,coastal);
 // Clean cantilevered entrance canopy tucked inside the verified plinth
 const canopyW=Math.min(9.5,Math.max(doorW+1.8,b.w*.34)),canopyD=2.1,canopyY=Math.min(4.2,Math.max(3.4,doorH+.16));
 const cz=frontEdge+dir*(canopyD*.5);
 box(b.x,canopyY,cz,canopyW,.36,canopyD,'#ffffff','fine');
 box(b.x,canopyY+.2,cz,canopyW+.12,.1,canopyD+.1,coastal,'fine');
 crossAt(b.x,canopyY+.02,frontEdge+dir*(canopyD+.06),b.front,.72);
 if(b.civicName){
  const signY=Math.min(b.h-.55,Math.max(4.8,b.h*.86));
  const sw=Math.min(14,b.w*.88);
  signAt(b,b.front,b.civicName,signY,sw,'#ffffff','#c92a2a');
  if(b.h>=7.5)cross(b,b.front,Math.max(4.5,signY-1.25),0,1.08);
  else if(b.w>sw+2.6)cross(b,b.front,signY,-dir*(sw*.5+1.05),1.0);
 }
 if(!d)plane(b.x,.012,b.z,b.w+2.8,b.d+2.8,'#d4dce0','walk',4.7);
 return true
}
function school(b,d){
 const body='#ebe3d4',red='#9b4e42',blue='#235d73',spanW=frontSpan(b,b.front);
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 // Terracotta roof parapet band & crisp limestone cornice
 box(b.x,b.h+.14,b.z,b.w+.38,.28,b.d+.38,red,'fine');
 box(b.x,b.h+.32,b.z,b.w+.22,.10,b.d+.22,'#f6f2e8','fine');
 trim(b,b.front,b.h*.47,spanW-.9,.18,.18,red);
 trim(b,b.front,b.h*.47+.14,spanW-.8,.07,.21,'#f6f2e8');
 const cols=Math.max(4,Math.round(spanW/6.5)),rows=Math.max(1,Math.floor((b.h-3)/3.3));
 windows(b,b.front,cols,rows,2.7,3.25,'#5e8694');
 sideWindows(b,b.front,Math.min(rows,3),'#5e8694');
 entrance(b,b.front,Math.min(7.6,spanW*.26),Math.min(4.2,b.h*.34),blue);
 if(b.civicName)signAt(b,b.front,b.civicName,Math.min(b.h-.65,Math.max(4.9,b.h*.80)),Math.min(18,spanW*.74),blue,'#fffdf5');
 if(!d){
  for(let i=0;i<3;i++){
   const [px,pz]=atFront(b,b.front,.38,-spanW*.28+i*spanW*.28);
   postPillar(px,pz,0,1.9,.038,red,'fine',6);
  }
  plane(b.x,.012,b.z,b.w+3.4,b.d+3.4,'#d8d2c6','walk',4.8)
 }
 return true
}
function government(b,d){
 // Dignified limestone & coastal-slate municipal civic facade; street-facing
 // plaque sits cleanly on the upper cornice well above ground-floor signs.
 const body='#eae7e0',slate='#24455d',gold='#c49b48',glass='#567b8e',spanW=frontSpan(b,b.front);
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,b.h+.2,b.z,b.w+.44,.40,b.d+.44,'#d8d4cb','fine');
 box(b.x,b.h+.45,b.z,b.w+.26,.14,b.d+.26,slate,'fine');
 const cols=Math.max(4,Math.round(spanW/6.2)),rows=Math.max(1,Math.floor((b.h-3.6)/3.4));
 for(let j=0;j<rows;j++){
  const y=4.6+j*3.4;
  if(y>b.h-1.4)break;
  trim(b,b.front,y-1.1,spanW-.6,.16,.15,'#cfd4d8','fine');
 }
 windows(b,b.front,cols,rows,4.6,3.4,glass);
 sideWindows(b,b.front,Math.min(rows,4),glass);
 // Classical pilaster rhythm framing central portico
 const portW=Math.min(14,spanW*.34);
 for(const s of [-1,1]){
  const [px,pz]=atFront(b,b.front,.18,s*(portW*.5));
  const ew=Math.abs(Math.sin(b.front))>.5?.38:.72,ed=Math.abs(Math.sin(b.front))>.5?.72:.38;
  box(px,b.h*.5,pz,ew,b.h,ed,'#dcd8ce','fine');
 }
 trim(b,b.front,Math.min(b.h-1.5,b.h*.84),spanW-.6,.22,.18,gold,'fine');
 entrance(b,b.front,Math.min(8.5,spanW*.28),Math.min(4.4,b.h*.34),slate);
 if(b.civicName)signAt(b,b.front,b.civicName,Math.min(b.h-.65,Math.max(5.4,b.h*.90)),Math.min(20,spanW*.76),slate,'#fffdf5');
 if(!d)plane(b.x,.012,b.z,b.w+3.4,b.d+3.4,'#d2d5d6','plaza',5.0);
 return true
}
function stadium(b,d){
 // Modern silver-white civic sports arena with ribbed architectural louvers
 // and coastal-blue horizontal crown band strictly inside the measured footprint.
 const body='#eef2f5',accent='#185f8c',rib='#cfd8e0',glass='#4c7f99',spanW=frontSpan(b,b.front);
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.8);
 box(b.x,b.h+.35,b.z,b.w+.55,.70,b.d+.55,'#f7fafc','fine');
 box(b.x,b.h+.78,b.z,b.w+.25,.24,b.d+.25,accent,'fine');
 trim(b,b.front,b.h*.72,spanW-.8,.38,.22,accent,'fine');
 trim(b,b.front,b.h*.32,spanW-.8,.20,.18,rib,'fine');
 const cols=Math.max(6,Math.round(spanW/8.2)),rows=Math.max(1,Math.floor((b.h-2.8)/3.6));
 windows(b,b.front,cols,rows,2.8,3.6,glass);
 sideWindows(b,b.front,Math.min(rows,3),glass);
 entrance(b,b.front,Math.min(14,spanW*.24),Math.min(4.8,b.h*.42),accent);
 if(b.civicName)signAt(b,b.front,b.civicName,Math.min(b.h-.55,b.h*.86),Math.min(24,spanW*.54),accent,'#ffffff');
 if(!d)plane(b.x,.012,b.z,b.w+4.4,b.d+4.4,'#d6dde2','plaza',5.2);
 return true
}
function market(b,d){
 // Clean sunlit civic fresh-market hall with warm terracotta fascia & clerestory glazing.
 const body='#ece6da',accent='#b6523a',glass='#64888e',spanW=frontSpan(b,b.front);
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,b.h+.16,b.z,b.w+.38,.32,b.d+.38,accent,'fine');
 trim(b,b.front,b.h*.68,spanW-.6,.48,.22,accent,'fine');
 const cols=Math.max(4,Math.round(spanW/6.5)),rows=Math.max(1,Math.floor((b.h-2.8)/3.3));
 windows(b,b.front,cols,rows,2.6,3.3,glass);
 sideWindows(b,b.front,Math.min(rows,2),glass);
 entrance(b,b.front,Math.min(10,spanW*.3),Math.min(4.3,b.h*.38),accent);
 if(b.civicName)signAt(b,b.front,b.civicName,Math.min(b.h-.55,Math.max(5.2,b.h*.84)),Math.min(16,spanW*.72),accent,'#fffdf5');
 if(!d)plane(b.x,.012,b.z,b.w+3.4,b.d+3.4,'#d2cfc4','plaza',4.9);
 return true
}
function conference(b,d){
 const body='#e5e1d8',blue='#356a85';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,b.h+.18,b.z,b.w+.55,.36,b.d+.55,'#aeb9bd','fine');
 windows(b,b.front,Math.max(5,Math.round(b.w/9)),Math.max(1,Math.floor((b.h-2)/3.6)),2.5,3.55,'#547b8a');
 entrance(b,b.front,Math.min(11,b.w*.23),Math.min(4.5,b.h*.34),blue);
 signAt(b,b.front,b.civicName,b.h*.73,Math.min(22,b.w*.62),blue);
 if(!d)plane(b.x,.012,b.z,b.w+4.2,b.d+4.2,'#d4d1c7','plaza',5.2);
 return true
}
function museum(b,d){
 const stone='#4c5960',glass='#4d7985',spanW=frontSpan(b,b.front);
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,stone,'fine',3.7);
 box(b.x,b.h+.18,b.z,b.w+.4,.36,b.d+.4,'#38464e','fine');
 box(b.x,b.h*.34,b.z,b.w+.22,.22,b.d+.22,'#222f36','fine');
 const rows=Math.max(1,Math.floor((b.h-3)/3.8));
 windows(b,b.front,Math.max(4,Math.round(spanW/8)),rows,2.4,3.7,glass);
 sideWindows(b,b.front,Math.min(rows,3),glass);
 entrance(b,b.front,Math.min(10,spanW*.27),Math.min(4.6,b.h*.34),'#283f49');
 signAt(b,b.front,b.civicName,Math.min(b.h-.55,b.h*.82),Math.min(18,spanW*.58),'#283f49','#f8fafc');
 if(!d)plane(b.x,.012,b.z,b.w+3.9,b.d+3.9,'#b9b9b0','plaza',5.2);
 return true
}
function book(b,d){
 const body='#b9a78e',glass='#698994',spanW=frontSpan(b,b.front);
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(2,Math.round(spanW/4)),Math.max(1,Math.floor((b.h-2)/3.3)),2.3,3.25,glass);
 entrance(b,b.front,Math.min(4.2,spanW*.6),Math.min(3.6,b.h*.45),'#496f77');
 signAt(b,b.front,b.civicName,b.h*.8,Math.min(9,spanW*1.2),'#496f77');
 if(!d)plane(b.x,.012,b.z,b.w+2.3,b.d+2.3,'#c8c0b0','walk',4.7);
 return true
}
function mall(b,d){
 const body='#d6c4ad',red='#a35a47',glass='#5b7b82',spanW=frontSpan(b,b.front);
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,b.h+.16,b.z,b.w+.38,.32,b.d+.38,'#c8b59d','fine');
 const rows=Math.max(1,Math.floor((b.h-3)/3.5));
 windows(b,b.front,Math.max(6,Math.round(spanW/8)),rows,2.5,3.45,glass);
 sideWindows(b,b.front,Math.min(rows,4),glass);
 trim(b,b.front,b.h*.74,spanW-.5,.44,.25,red,'fine');
 entrance(b,b.front,Math.min(13,spanW*.23),Math.min(4.8,b.h*.3),red);
 signAt(b,b.front,b.civicName,b.h*.82,Math.min(19,spanW*.63),red,'#fffdf5');
 if(!d)plane(b.x,.012,b.z,b.w+5,b.d+5,'#c7c5bd','plaza',5.4);
 return true
}
function department(b,d){
 mall(b,d);
 trim(b,b.front,b.h*.52,Math.min(frontSpan(b,b.front)*.56,18),.22,.2,'#e3bd54','litDecor');
 return true
}
function bank(b,d){
 const body='#d8d5cc',glass='#567b87',gold='#b59350',spanW=frontSpan(b,b.front);
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,b.h+.14,b.z,b.w+.3,.28,b.d+.3,'#c4c0b6','fine');
 const rows=Math.max(1,Math.floor((b.h-3)/3.5));
 windows(b,b.front,Math.max(3,Math.round(spanW/7)),rows,2.5,3.4,glass);
 sideWindows(b,b.front,Math.min(rows,3),glass);
 entrance(b,b.front,Math.min(7.5,spanW*.26),Math.min(4.2,b.h*.32),gold);
 signAt(b,b.front,b.civicName,Math.min(b.h-.6,Math.max(5.4,b.h*.84)),Math.min(16,spanW*.75),'#264e5b','#fffdf5');
 if(!d)plane(b.x,.012,b.z,b.w+3.2,b.d+3.2,'#c9c7bd','plaza',4.8);
 return true
}
function post(b,d){
 const body='#e6dfcf',red='#b33d3f';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 trim(b,b.front,b.h*.72,b.w-.8,.52,.18,red,'fine');
 windows(b,b.front,Math.max(2,Math.round(b.w/5)),Math.max(1,Math.floor((b.h-2)/3.5)),2.4,3.4,'#6b8588');
 entrance(b,b.front,Math.min(5.5,b.w*.38),Math.min(4,b.h*.34),red);
 signAt(b,b.front,b.civicName,b.h*.79,Math.min(11,b.w*.85),red);
 if(!d)plane(b.x,.012,b.z,b.w+2.8,b.d+2.8,'#cbc9c0','walk',4.7);
 return true
}
function police(b,d){
 const body='#d8e0df',blue='#315d76',glass='#6f9299';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(2,Math.round(b.w/5)),Math.max(1,Math.floor((b.h-2)/3.4)),2.3,3.35,glass);
 trim(b,b.front,b.h*.72,b.w-.7,.4,.17,blue,'fine');
 entrance(b,b.front,Math.min(5.8,b.w*.36),Math.min(4,b.h*.35),blue);
 if(b.civicName)signAt(b,b.front,b.civicName,Math.min(b.h-.55,Math.max(4.5,b.h*.84)),Math.min(14,b.w*.92),blue);
 if(!d)plane(b.x,.012,b.z,b.w+2.8,b.d+2.8,'#cbd4d1','walk',4.7);
 return true
}
function estate(b,d){
 // A restrained, repeatable apartment façade: the measured b.w/b.d/b.h
 // remain the sole source of massing.  Balconies are shallow visual trims,
 // never extra footprint, and the public name is shown only on anchor blocks.
 const body=['#d9d2c5','#e2d9ca','#cbd4d2'][b.i%3], trimC=['#a55a4d','#6e8790','#b27a4d'][b.i%3];
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 const cols=Math.max(3,Math.round(b.w/7)), rows=Math.max(1,Math.floor((b.h-2.2)/3.15));
 windows(b,b.front,cols,rows,2.45,3.18,'#6d9098');
 // alternating balcony bands communicate residential scale without claiming
 // an exact balcony plan.
 for(let j=0;j<Math.max(1,Math.floor(rows/2));j++)
   trim(b,b.front,3.05+j*6.3,b.w-.9,.16,.16,trimC,'fine');
 entrance(b,b.front,Math.min(5.8,b.w*.22),Math.min(4,b.h*.31),trimC);
 if(defs.get(key(b))?.anchor) signAt(b,b.front,b.civicName,b.h*.82,Math.min(15,b.w*.64),trimC);
 if(!d){
   plane(b.x,.012,b.z,b.w+3.2,b.d+3.2,'#c9c8c0','walk',4.8);
   box(b.x,b.h+.13,b.z,b.w+.28,.23,b.d+.28,trimC,'fine');
 }
 return true
}
function hotel(b,d){
 const body='#d7c9b4',accent='#4d6e73',glass='#6f9092';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,.72,b.z,b.w+.18,.36,b.d+.18,'#b9aa93','fine');
 windows(b,b.front,Math.max(3,Math.round(b.w/5.5)),Math.max(1,Math.floor((b.h-2.7)/3.1)),2.45,3.08,glass);
 entrance(b,b.front,Math.min(7,b.w*.28),Math.min(4.2,b.h*.3),accent);
 signAt(b,b.front,b.civicName,b.h*.79,Math.min(15,b.w*.82),accent);
 trim(b,b.front,b.h*.68,b.w-.7,.23,.19,'#bf9d57','litDecor');
 if(!d)plane(b.x,.012,b.z,b.w+3.1,b.d+3.1,'#c8c1b3','plaza',4.8);
 return true
}
function supermarket(b,d){
 const body='#d8d4c8',red='#bd4b42',glass='#6b8b8c';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(3,Math.round(b.w/6)),Math.max(1,Math.floor((b.h-2.4)/3.2)),2.2,3.15,glass);
 trim(b,b.front,b.h*.72,b.w-.5,.56,.24,red,'fine');
 entrance(b,b.front,Math.min(10,b.w*.31),Math.min(4.3,b.h*.36),red);
 signAt(b,b.front,b.civicName,b.h*.81,Math.min(18,b.w*.82),red);
 if(!d)plane(b.x,.012,b.z,b.w+4.1,b.d+4.1,'#c9c7bc','plaza',5.0);
 return true
}

export function civicExterior(b,detail){
 const k=key(b);
 // Skip duplicate verifiedCivic shells where bespoke custom models already render,
 // and skip underlying generic district masses strictly overlapped by verifiedCivic shells.
 if(b.verifiedCivic&&customShadowedCivic.has(k))return true;
 if(!b.verifiedCivic&&civicReplacedDistrict.has(k))return true;
 if(b.portSchool){
  if(detail)return true;
  return school({...b,front:Math.PI,civicName:b.portAnchor?'南阳中学':''},false);
 }
 let def=defs.get(k);
 if(!def&&b.verifiedCivic){
  const n=String(b.civicId||'');
  def={style:/hospital|health|disease/.test(n)?'clinic':/police/.test(n)?'police':'school',name:'',front:Math.PI};
 }
 if(!def)return false;
 // The far layer owns the measured landmark shell. For k===3 civic shells
 // (all verifiedCivic/portSchool footprints), claim the close pass as well so
 // facadeBlocks.js does not draw a coplanar corrugated-tin industrial shutter
 // across the school/hospital/police entrance.
 if(detail)return b.k===3||!!b.verifiedCivic;
 const q={...b,front:def.front,civicName:def.name};
 switch(def.style){
  case 'school':return school(q,false);
  case 'government':return government(q,false);
  case 'stadium':return stadium(q,false);
  case 'market':return market(q,false);
  case 'conference':return conference(q,false);
  case 'museum':return museum(q,false);
  case 'book':return book(q,false);
  case 'mall':return mall(q,false);
  case 'department':return department(q,false);
  case 'bank':return bank(q,false);
  case 'post':return post(q,false);
  case 'majorHospital':return majorHospital(q,false);
  case 'clinic':return clinic(q,false);
  case 'police':return police(q,false);
  case 'estate':return estate(q,false);
  case 'hotel':return hotel(q,false);
  case 'supermarket':return supermarket(q,false);
  default:return false
 }
}

export const civicExteriorCount=defs.size;

