import {D,places,siteAt,departureAt,closestRoad,streets,angle,townBounds,dist,norm} from './town.js';
import {civicStops} from './civicStops.js';
import {clamp} from './layout.js';
import {basement,inGrocery} from './liftPlan.js';
// For these street views the road stop and the eye-level position deliberately
// differ. A driver pulls up at the kerb; a direct jump frames the exact view.
const frames=[
 ['幸福路的公交亭','幸福西大街',440.5,22.79,-.025,.074,'棚下看街景'],
 ['施耐庵公园','幸福东大街',3184,24.6,-.371,.056,'入口与园灯'],
 ['盐阜人民商场','人民南路',2602.48,432.4,-.753,.197,'永泰国际广场 · 2016 年街景参考'],
 ['金丰南大街','金丰南大街',1979.4,631,-.767,.009,'金丰南大街街景'],
 ['育红路街口','育红东路',2209,1222,.229,.07,'育红东路 · 路口'],
 ['桥上看晚霞','人民南路',2626.34,858,-1.947,-.035,'二卯酉河 · 黄昏'],
 ['沿河散步','黄海东路',2523,872,-.984,.017,'蓝色灯带 · 夜晚'],
 ['北行田野','滨通线',257,-4812,-.355,.026,'沿公路去花海'],
 ['名都步行街','人民南路',2640.57,609.55,-1.52,.226,'人民路西 · 喜视眼镜与华为之间 · 2016'],
 ['金丰鹿角巷','新村西路',1931.871,-976.088,-.109,.103,'吾悦 · 灯幕夜市'],
 ['广场旋转木马','新村西路',1785.738,-939.805,-.872,.157,'吾悦 · 广场夜景'],
 ['中交夜市','黄海东路',2501.79,955.324,.215-Math.PI,.033,'金街 · 手作与小吃'],
 ['新华书店','人民南路',2645.61,558.41,1.594,.288,'大丰书城与海澜之家 · 2016 年街景'],
 ['大丰影城','人民南路',2645.44,585.89,1.589,.281,'大丰国际影城 · 吴良材眼镜南侧 · 2016'],
 ['恒达南门白栏桥','育红东路',2891.6,1183,0,.091,'育红东路 · 隔河看小区'],
 ['幸福北门','幸福东大街',2199.1,95.1,2.982,.171,'幸福小区 · 金字门楼'],
 ['放学路上的西巷','金丰南大街',2105.36,278.42,2.786,.035,'三中对面 · 幸福西巷'],
 ['幸福西巷','金丰南大街',2099.6,278.78,1.718,.128,'幸福小区 · 东西巷'],
 ['恒生的蓝拱门','金丰南大街',2007.02,596.01,1.703,.175,'恒生商城 · 傍晚'],
 ['夜逛布艺巷','工农东路',2051.5,683.57,1.457,.04,'恒生商城 · 晚灯'],
 ['早市的时蔬摊','健康东路',2144.17,541.21,-.662,-.055,'恒生农贸市场 · 正厅'],
 ['随缘早餐店','建业南路',2301.81,282.65,-.383,.069,'幸福东口 · 报道场景，铺位示意'],
 ['海俊板栗','健康东路',2120.68,537.81,-1.19,.078,'恒生菜场 · 报道场景，铺位示意'],
 ['好乐多日杂百货','工农东路',2044.43,718.62,3.1,.059,'恒生商城 · 报道场景，铺位示意'],
 ['大丰中医院','健康东路',2911,466,-2.876,.12,'原人民医院老院区 · 以 2022 年外景为主'],
 ['军政巷桥','军政巷',2876.56,868.6,-.28,.108,'二卯酉河 · 西侧白石栏边向北看'],
 ['滨河路口','滨河路',2525.63,4495.9,-2.65,.195,'瑞丰路 · 华英楼、让行牌与混凝土路面'],
 ['葡萄长廊','',6490.22,-1560.85,.011,.121,'棚架下向北 · 农业园的种植带'],
 ['锦绣路南侧厂区','',6728.82,-1554.12,-.266,.105,'通威与权润 · 南北向道路名称待核'],
 ['丰华社区医院','公园路',6078.61,-985.686,-2.666,.249,'盐城市大丰区丰华社区卫生服务中心 · 门诊入口'],
 ['城东农贸市场','公园路',6166.2,-962.3,2.91,.238,'公园路南侧 · 市场正面'],
 ['梅花湾南门','',-591.19,-1797.9,.0783,.123,'通港大道北侧 · 景区入口牌楼、停车区和水岸'],
 ['城中市场北口','军政巷',2884.28,568.81,-1.01,.107,'巷口西排 · 水果、茶庄和豆制品'],
 ['林业东巷门廊','林业东巷',1689.14,108.07,1.57,.18,'挑高门洞与石材裙房 · 东侧'],
 ['飞达东路老瓦房','飞达东路',3026.36,-409.77,-2.89,.12,'六开间的旧铺与相邻超市 · 2021 年街景参考'],
 ['大丰华东文化中心','',-3517.61,3351.62,1.55,.147,'西门 · 体育场馆、雕塑与沿河步道'],
 ['大丰青少年足球训练基地','',-3048.28,3092.95,-1.241,.081,'东门 · 训练场与手写门牌'],
 ['大丰区实验初级中学','幸福西大街',45.1,50.92,3.088,.035,'实验初中北门 · 丰中对面，沿街石球外侧'],
 ['盐城市大丰人民医院','幸福东大街',8111.71,-12.5,0,.09,'幸福东大街 139 号 · 新院区门诊综合楼南入口'],
 ['盐城市大丰区妇幼保健院','幸福东大街',8324.56,-51.5,0,.09,'幸福东大街人民医院片区 · 妇幼保健院南入口'],
 ['大丰区第二人民医院','北兴路',2826,-1438,.335,.135,'人民北路 342 号 · 第二人民医院门诊及住院楼'],
 // Verified 2026 real-world Dafeng landmarks (every jump coordinate verified dry, off-road & unobstructed)
 ['大丰奥林匹克体育中心','大中南路',6264,315,-1.599,.08,'大中南路西侧 · 奥体中心体育馆与少年体校广场'],
 ['大丰规划展示馆','健康东路',6076,502,3.142,.08,'健康东路北侧 · 奥体南广场规划展示馆'],
 ['盐城市大丰区实验小学','健康西路',-212,458,0,.08,'健康西路南侧 · 实验小学北门外景'],
 ['盐城市大丰区城东实验小学','公园路',5765,-972,-.785,.08,'丰华路与公园路交界 · 城东实验小学'],
 ['盐城市大丰区新丰中学','公园路',5765,-996,-3.046,.08,'新北路与公园路北侧 · 新丰中学外景'],
 ['盐城市大丰区第三人民医院','育红路',437.75,1126.1,.024,.08,'育红路南侧 · 大丰区第三人民医院'],
 ['盐城大丰广济医院','纬二路',3587,-2492,3.142,.09,'纬二路北侧 · 盐城大丰广济医院'],
 ['盐城市大丰区人民检察院','健康东路',3788.75,493.3,-.022,.11,'健康东路南侧 · 人民检察院与12309服务中心'],
 ['大丰百货大楼','黄海东路',2660,916,.49,.16,'人民南路与黄海东路东南角 · 大丰百货大楼'],
 ['万佳城市广场','春柳北路',4800,-149,1.571,.1,'春柳北路东侧 · 万佳城市广场外景'],
 ['金丰廉韵主题公园','幸福西大街',1100,15,3.142,.06,'幸福西大街北侧 · 金丰廉韵主题公园入口'],
 ['同德公园','新村西路',1590,-885,0,.06,'新村西路南侧 · 吾悦广场西南同德公园']
];
const hospitalTerms={
 '大丰中医院':'盐城市大丰中医院中医院人民医院老院区健康东路43号医院',
 '丰华社区医院':'盐城市大丰区丰华社区卫生服务中心丰华医院社区医院医院',
 '盐城市大丰人民医院':'人民医院大丰人民医院新院区三甲医院综合医院急诊门诊幸福东大街139号医院',
 '盐城市大丰区妇幼保健院':'妇幼保健院大丰妇幼妇幼医院妇产儿童保健幸福东大街医院',
 '大丰区第二人民医院':'盐城市大丰区第二人民医院大丰二院第二人民医院二院人民北路342号北兴路医院',
 '盐城市大丰区第三人民医院':'大丰三院第三人民医院三院育红路医院',
 '盐城大丰广济医院':'广济医院纬二路上川路医院'
};
const landmarkTerms={
 '大丰奥林匹克体育中心':'大丰奥体中心奥体中心大丰体育馆奥体体育馆体育中心大丰区少年体育学校体校',
 '大丰规划展示馆':'大丰区规划展示馆规划展示馆城东规划馆文化展馆',
 '盐城市大丰区实验小学':'实验小学大丰实验小学实小健康西路小学学校',
 '盐城市大丰区城东实验小学':'城东实验小学五一大道丰华路公园路小学学校',
 '盐城市大丰区新丰中学':'新丰中学新北路公园路城东高中中学学校',
 '盐城市大丰区人民检察院':'大丰区人民检察院大丰检察院检察院12309检察服务中心政务办公',
 '大丰百货大楼':'百货大楼人民路黄海东路商场商业购物',
 '万佳城市广场':'万佳广场万佳城东万佳春柳北路商场商业购物',
 '金丰廉韵主题公园':'金丰廉韵公园廉韵公园廉政主题公园幸福西大街公园',
 '同德公园':'大丰同德公园同德绿地新村西路公园'
};
function mark(name,road,x,z,yaw,pitch,caption,extra={}){
 const stop=siteAt(x,z)?departureAt(x,z):closestRoad(x,z,true,road)||closestRoad(x,z);
 const savedPhase=({2:2,4:1,5:1,6:2,8:1,9:2,10:2,11:2,13:2,15:0,16:0,17:1,18:1,19:2,20:0,21:0,22:1,23:2})[extra.view];
 const medTerms=hospitalTerms[name];
 const extraTerms=landmarkTerms[name];
 return {x,z,name,road:road||stop.e.name,caption,stop,...(caption.includes('报道场景')?{reported:true}:{}),...(medTerms?{kind:'hospital',terms:medTerms}:extraTerms?{terms:extraTerms}:{}),jump:{x,z,yaw,pitch,savedPhase},...extra}
}
export const viewpoints=frames.map((v,i)=>mark(...v,{view:i}));
const aliases=['丰中大丰高级中学大丰中学高中部丰中高中部dfgzdfzx','三中第三中学初中大丰市第三中学实验初级中学金丰路分校szsanzhong','二小第二小学逸夫小学大丰市第二小学幸福路小学exerxiao','中交美庐城中交美芦城中交金街美庐美芦美卢城mlc','吾悦广场新城吾悦wywuyue','大润发超市rtmartdrf','银杏湖公园银杏湖yxhyinxinghu','荷兰花海新丰花海hlhhhuahai','恒达世纪新城恒大世纪新城恒达小区世纪新城黄海东路28号hdhengda','幸福小区金丰南大街4号建业社区北门东西巷xingfuxiaoquxfxq','恒生商城恒生农贸市场恒生菜场恒生菜市场恒生市场恒生商场金丰南大街90号沿河社区hengshenghssc','学苑公寓学院公寓旧宿舍学生公寓实验小学实小丰中初中部健康西路100号xygyxueyuan','施耐庵公园施耐安公园人民公园大丰烈士陵园水浒公园shinaian','东方湿地公园湿地公园东郊公园湿地东郊公园北园南园shididfsdgy','城东图书馆大丰区图书馆新馆环湖南路图书馆阅览室','金宇景苑金宇小区金宇景园育红西路'];
const clean=v=>String(v||'').replace(/[\s·（）()]/g,'').toLowerCase();
import {roadTerms} from './roadNames.js';
import {lanePosition} from './roadProfiles.js';
export const roadStops=D.routes.map(([n],k)=>{
 if(!n)return null;
 let es=streets.filter(e=>e.k===k&&!e.oneWay);if(!es.length)return null;
 // Favour the connected urban section of long avenues, rather than a remote end.
 let best=Infinity,choice=null;
 for(const e of es){
  let score=Math.hypot((e.x-2024)*.61,e.z-346)-Math.min(e.L,760)*.78;
  if(score<best){best=score;choice=e}
 }
 const e=choice,t=e.L*.5,side=lanePosition(e),p=e.point(t,side);
 const cross=v=>v.links.find(a=>a.e.id&&a.e.k!==k)?.e.id;
 const notes=[...new Set([cross(e.a),cross(e.b)].filter(Boolean))].join(' — ');
 return {name:n,terms:roadTerms[k]||'',road:notes||'城区道路',caption:notes||'沿街漫游',x:p.x,z:p.z,street:k,stop:{e,t,...e.point(t)},jump:{...p,yaw:angle(e.a,e.b),pitch:.036}}
}).filter(Boolean);
export const roadCount=roadStops.length;
const canonicalPlaceName=name=>clean(String(name||'').replace(/^盐城市/,'').replace(/区丰华社区卫生服务中心$/,'丰华社区医院'));
export const searchPlaces=term=>{
 let q=clean(term);if(!q)return viewpoints;
 const alt=q.replace(/(大街|大道|路|街)$/,'').replace(/[东西南北]$/,'');
 const results=[];
 for(const a of [...places,...viewpoints,...civicStops,...roadStops]){
  const title=clean(a.name),key=clean(a.name+(aliases[a.i]||'')+(a.subtitle||'')+(a.terms||'')),secondary=clean([a.road,a.caption].join(''));
  // Exact names win. A place alias ("超市", "实验初级中学") precedes
  // a substring of a storefront or a secondary photo caption. Both stay searchable.
  const alias=a.i!=null&&places[a.i]===a&&clean(aliases[a.i]).includes(q);
  const grade=title===q?0:alias?.72:title.includes(q)?1:key.includes(q)?2:alt.length>1&&title.includes(alt)?3:secondary.includes(q)?4:10;
  if(grade<10)results.push({grade,a})
 }
 results.sort((a,b)=>a.grade-b.grade);
 const out=[];
 for(const {a} of results){
  const cname=canonicalPlaceName(a.name);
  if(out.some(b=>canonicalPlaceName(b.name)===cname&&Math.hypot(b.x-a.x,b.z-a.z)<320))continue;
  out.push(a);
 }
 return out
};
const key='df.public.views.v2';
let saved=[],durable=true;
function saveHeight(q){
 if(q.h>=-.51)return q.h<85;
 const wy=places.find(s=>s.id==='wy'),p=wy.local(q.x,q.z);
 return q.h>=basement-.03&&q.h<basement+1.06&&inGrocery(p.x,p.z)&&!q.ride
}
const valid=q=>q&&[q.x,q.z,q.h,q.yaw,q.pitch].every(Number.isFinite)&&townBounds(q.x,q.z)&&saveHeight(q)&&[0,1,2].includes(q.phase)&&(q.season===undefined||[0,1,2,3].includes(q.season))&&(q.chase===undefined||typeof q.chase==='boolean')&&typeof q.label==='string'&&q.label.length<=45&&Math.abs(q.yaw)<=Math.PI+.001&&Math.abs(q.pitch)<=1.401;
try{saved=JSON.parse(localStorage.getItem(key)||'[]').filter(valid).slice(0,16)}catch{saved=[];durable=false}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(saved));durable=true}catch{durable=false}
}
export function savePoint(p,phase,label,seated=false,ride=null,season=1,chase=false,atTable=false){
 const q={x:p.x,z:p.z,h:p.h,season,chase,yaw:norm(p.yaw),pitch:clamp(p.pitch,-1.4,1.4),phase,label:String(label||'街景').slice(0,45)};
 if(seated)q.seat=true;if(seated&&atTable)q.table=true;
 if(ride?.mode){q.ride=ride.mode;q.heading=norm(ride.heading)}
 if(p.air||!valid(q))return '站稳后再收藏';
 const near=saved.findIndex(a=>dist(a,p)<.43&&Math.abs(q.h-a.h)<.49&&phase===a.phase&&season===(a.season??1)&&!!a.chase===chase&&!!a.seat===!!q.seat&&a.ride===q.ride&&Math.abs(norm(q.yaw-a.yaw))<.154&&Math.abs(q.pitch-a.pitch)<.13);
 if(near<0&&saved.length>=16)return '收藏已满，先移除一处吧';
 if(near>=0)saved.splice(near,1);
 saved.unshift(q);persist();
 return (near>=0?'已更新 · ':'已收藏 · ')+q.label+(durable?'':'（仅本次有效）')
}
export function dropPoint(n){if(n>=0&&n<saved.length){saved.splice(n,1);persist()}}
export function bookmarks(){
 return saved.map((q,i)=>{
  let place=siteAt(q.x,q.z),stop=departureAt(q.x,q.z);
  let phase=['白天','黄昏','夜晚'][q.phase];
  const ride=[1,2,3].includes(q.ride)&&Number.isFinite(q.heading)?q.ride:0;
  const pose=ride===1?'骑行':ride===2?'驾车':ride===3?'车窗':q.seat?(['sd','sa','yx'].includes(place?.id)?'长椅休息':q.table?'桌边小坐':['wy','ml'].includes(place?.id)?'坐下观影':'坐在教室'):'';
  return {x:q.x,z:q.z,name:q.label,road:place?.name||stop.e.name,caption:[['春','夏','秋','冬'][q.season??1]+phase,q.chase?'第三人称':null,pose,place?.name||stop.e.name].filter(Boolean).join(' · '),stop,
   jump:{x:q.x,z:q.z,yaw:q.yaw,pitch:q.pitch,level:q.h,savedPhase:q.phase,season:q.season??1,chase:q.chase===true,seat:q.seat===true,ride,heading:q.heading},saved:i,stamp:q}
 })
}
export function postcardState(){return {streets:roadCount,angles:viewpoints.length,saved:saved.length,durable}}

