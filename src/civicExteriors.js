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
 // Culture and public reading.
 ['5736|436',{style:'museum',name:'大丰博物馆',front:Math.PI}],
 ['5750|351',{style:'book',name:'卯酉书局',front:0}],
 // Commerce and department stores.
 ['2676|946',{style:'department',name:'大丰百货大楼',front:Math.PI}],
 ['4852|-149',{style:'mall',name:'万佳城市广场',front:Math.PI}],
 ['2545|-809',{style:'mall',name:'欧蓓莎家居广场',front:0}],
 // Financial and postal civic frontages.
 ['1258|397',{style:'bank',name:'浦发银行',front:Math.PI}],
 ['1218|490',{style:'bank',name:'苏州银行大丰支行',front:0}],
 ['1442|915',{style:'bank',name:'江苏太仓农村商业银行',front:Math.PI}],
 ['2670|3249',{style:'bank',name:'大丰农商银行',front:0}],
 ['2616|800',{style:'post',name:'大丰邮政',front:Math.PI}],
 // Small public-health buildings; the main hospital block already has its
 // own centralSouth/middleQuay exterior treatment.
 ['2195|2289',{style:'clinic',name:'红花社区卫生服务站',front:Math.PI}],
 ['3184|950',{style:'clinic',name:'哈妮宠物医院',front:0}],
 ['3789|428',{style:'clinic',name:'大丰区妇幼保健所',front:Math.PI}],

 // Police facilities use mapped roofs as exterior shells; no interior or
 // security-sensitive layout is inferred.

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

// Verified 2026 exterior pass. These centres come from the cited Che/district
// roof polygons in research/exterior/*/verified, not from a search-page centre.
// Only the measured roof mass is decorated; no interior or private access is
// inferred.
for(const [k,style,name,front] of [
 ['2523.5|1453.0','school','盐城市大丰区实验初级中学益民路分校',0],
 ['2527.7|1404.3','school','',0],['2576.3|1446.1','school','',0],['2577.8|1462.5','school','',0],
 ['3465.8|729.0','school','盐城市大丰区康平路小学',Math.PI],
 ['5738.0|-945.1','school','盐城市大丰区城东实验小学',Math.PI],
 ['5751.5|-772.4','school','',Math.PI],['5740.2|-913.0','school','',Math.PI],['5740.4|-714.1','school','',Math.PI],
 ['7577.4|223.6','school','盐城市大丰区城东实验初级中学',Math.PI],
 ['7569.4|291.7','school','',Math.PI],['7572.2|253.3','school','',Math.PI],['7580.2|437.1','school','',Math.PI],
 ['7575.3|378.5','school','',Math.PI],['7627.2|192.6','school','',Math.PI],
 ['8124.3|-74.7','clinic','大丰人民医院',Math.PI],
 ['8100.0|-156.8','clinic','',Math.PI],
 ['8345.6|-85.8','clinic','大丰区妇幼保健院（新院）',Math.PI]
])defs.set(k,{style,name,front,anchor:!!name});

const key=b=>`${b.x}|${b.z}`;
const atFront=(b,a,depth=.5)=>[b.x,b.z+Math.cos(a)*(b.d*.5+depth)];
const trim=(b,a,y,w,h,d,c,m='fine')=>{
 const [x,z]=atFront(b,a,d*.5+.018);face(x,y,z,w,h,c,m,a)
};
function windows(b,a,cols,rows,base,span,glass='#688b98'){
 const W=Math.max(2,b.w-4),unit=W/cols;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=b.x-W*.5+unit*(i+.5),y=base+j*span;
  const [_,z]=atFront(b,a,.042);
  face(x,y,z,Math.max(.62,unit-.78),Math.min(1.95,span*.57),glass,'screenGlass',a);
 }
}
function sideWindows(b,front,rows,glass='#688b98'){
 const a=front+Math.PI/2,W=Math.max(2,b.d-3.2),unit=W/Math.max(2,Math.round(W/5.7));
 for(let j=0;j<rows;j++)for(let i=0;i<Math.max(2,Math.round(W/5.7));i++){
  const z=b.z-W*.5+unit*(i+.5),y=2.8+j*3.2;
  const x=b.x+Math.cos(a)*(b.w*.5+.042);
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
 const [x,z]=atFront(b,a,.19);sign(text,x,y,z,Math.min(w,b.w-2.1),.72,a,{bg,fg,shadow:true})
}
function cross(b,a,y){
 const [x,z]=atFront(b,a,.22);
 face(x,y,z,.24,1.15,'#e44b43','litDecor',a);face(x,y,z,1.15,.24,'#e44b43','litDecor',a)
}
function school(b,d){
 const body='#e8dfcf',red='#9b4e42',blue='#2a7184';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,b.h+.12,b.z,b.w+.35,.24,b.d+.35,red,'fine');
 trim(b,b.front,b.h*.47,b.w-.9,.17,.18,red);
 windows(b,b.front,Math.max(4,Math.round(b.w/7)),Math.max(1,Math.floor((b.h-3)/3.3)),2.7,3.25);
 entrance(b,b.front,Math.min(7.2,b.w*.23),Math.min(4.1,b.h*.32),blue);
 if(b.civicName)signAt(b,b.front,b.civicName,b.h*.78,Math.min(16,b.w*.68),blue);
 if(!d){
  for(let i=0;i<3;i++)postPillar(b.x-b.w*.28+i*b.w*.28,b.z+Math.cos(b.front)*(b.d*.5+.37),0,1.8,.035,red,'fine',6)
  plane(b.x,.012,b.z,b.w+3.6,b.d+3.6,'#d6d0c4','walk',4.8)
 }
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
 const stone='#4c5960',glass='#4d7985';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,stone,'fine',3.7);
 box(b.x,b.h*.34,b.z,b.w+.22,.22,b.d+.22,'#222f36','fine');
 windows(b,b.front,Math.max(4,Math.round(b.w/8)),Math.max(1,Math.floor((b.h-3)/3.8)),2.4,3.7,glass);
 entrance(b,b.front,Math.min(10,b.w*.27),Math.min(4.6,b.h*.34),'#283f49');
 signAt(b,b.front,b.civicName,b.h*.78,Math.min(16,b.w*.56),'#283f49');
 if(!d)plane(b.x,.012,b.z,b.w+3.9,b.d+3.9,'#b9b9b0','plaza',5.2);
 return true
}
function book(b,d){
 const body='#b9a78e',glass='#698994';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(2,Math.round(b.w/4)),Math.max(1,Math.floor((b.h-2)/3.3)),2.3,3.25,glass);
 entrance(b,b.front,Math.min(4.2,b.w*.6),Math.min(3.6,b.h*.45),'#496f77');
 signAt(b,b.front,b.civicName,b.h*.8,Math.min(9,b.w*1.2),'#496f77');
 if(!d)plane(b.x,.012,b.z,b.w+2.3,b.d+2.3,'#c8c0b0','walk',4.7);
 return true
}
function mall(b,d){
 const body='#d6c4ad',red='#a35a47',glass='#5b7b82';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(6,Math.round(b.w/8)),Math.max(1,Math.floor((b.h-3)/3.5)),2.5,3.45,glass);
 trim(b,b.front,b.h*.74,b.w-.5,.44,.25,red,'fine');
 entrance(b,b.front,Math.min(13,b.w*.23),Math.min(4.8,b.h*.3),red);
 signAt(b,b.front,b.civicName,b.h*.8,Math.min(19,b.w*.63),red);
 if(!d)plane(b.x,.012,b.z,b.w+5,b.d+5,'#c7c5bd','plaza',5.4);
 return true
}
function department(b,d){
 mall(b,d);
 trim(b,b.front,b.h*.52,Math.min(b.w*.56,18),.22,.2,'#e3bd54','litDecor');
 return true
}
function bank(b,d){
 const body='#d5d2c9',glass='#5c7e87',gold='#b59350';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(3,Math.round(b.w/7)),Math.max(1,Math.floor((b.h-3)/3.5)),2.5,3.4,glass);
 entrance(b,b.front,Math.min(7.5,b.w*.26),Math.min(4.2,b.h*.32),gold);
 signAt(b,b.front,b.civicName,b.h*.79,Math.min(14,b.w*.75),'#355e68');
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
function clinic(b,d){
 const body='#e5e8e2',teal='#378b8b';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(2,Math.round(b.w/5)),Math.max(1,Math.floor((b.h-2)/3.4)),2.3,3.35,'#6e9296');
 trim(b,b.front,b.h*.72,b.w-.7,.4,.17,teal,'fine');
 entrance(b,b.front,Math.min(5.8,b.w*.36),Math.min(4,b.h*.35),teal);
 cross(b,b.front,b.h*.76);signAt(b,b.front,b.civicName,b.h*.88,Math.min(12,b.w*.92),teal);
 if(!d)plane(b.x,.012,b.z,b.w+2.8,b.d+2.8,'#ced4cc','walk',4.7);
 return true
}
function police(b,d){
 const body='#d8e0df',blue='#315d76',glass='#6f9299';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(2,Math.round(b.w/5)),Math.max(1,Math.floor((b.h-2)/3.4)),2.3,3.35,glass);
 trim(b,b.front,b.h*.72,b.w-.7,.4,.17,blue,'fine');
 entrance(b,b.front,Math.min(5.8,b.w*.36),Math.min(4,b.h*.35),blue);
 signAt(b,b.front,b.civicName,b.h*.84,Math.min(14,b.w*.92),blue);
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
 if(b.portSchool){
  if(detail)return false;
  return school({...b,front:Math.PI,civicName:b.portAnchor?'南阳中学':''},false);
 }
 let def=defs.get(key(b));
 if(!def&&b.verifiedCivic){
  const n=String(b.civicId||'');
  def={style:/hospital|health|disease/.test(n)?'clinic':/police/.test(n)?'police':'school',name:'',front:Math.PI};
 }
 if(!def)return false;
 // The far layer owns the measured landmark shell. The close layer is
 // intentionally left to the normal façade/detail pass, so the same wall,
 // entrance and sign are not drawn twice at coplanar depth.
 if(detail)return false;
 const q={...b,front:def.front,civicName:def.name};
 switch(def.style){
  case 'school':return school(q,false);
  case 'conference':return conference(q,false);
  case 'museum':return museum(q,false);
  case 'book':return book(q,false);
  case 'mall':return mall(q,false);
  case 'department':return department(q,false);
  case 'bank':return bank(q,false);
  case 'post':return post(q,false);
  case 'clinic':return clinic(q,false);
  case 'police':return police(q,false);
  case 'estate':return estate(q,false);
  case 'hotel':return hotel(q,false);
  case 'supermarket':return supermarket(q,false);
  default:return false
 }
}

export const civicExteriorCount=defs.size;

