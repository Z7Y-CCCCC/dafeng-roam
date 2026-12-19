// One set of geometry for the list, city atlas, mini-map and school plan.
// Only the six reference marks in siteEmblems derive from photographed signs.
// All other pictograms below are original wayfinding symbols, not official logos.
import {siteEmblems} from './siteEmblems.js';
const ink='#24594f',leaf='#538866',sun='#edac43',aqua='#238a98',water='#1c6281';
const circle=(x,y,r)=>'M'+x+' '+(y-r)+'a'+r+' '+r+' 0 1 0 .001 0Z';
const wave='M2 23Q6 20 11 22T21 22T30 22V25Q26 23 21 25T11 25T2 26Z';
const book="M2 6Q10 5 15 10V28Q9 24 2 24ZM30 6Q22 5 17 10V28Q23 24 30 24Z";
const sites={
 ...siteEmblems,
 // Ginkgo fan, cut centre and two wave crests.
 yx:[[sun,'M15 21L14 17Q5 19 2 12Q3 6 10 5Q11 2 15 3L16 11L18 3Q23 3 25 7Q29 7 30 11Q28 17 18 17L17 21Z'],
 ['#c58125','M15 17L7 9L16 15L25 8L18 17L17 21H15Z'],[aqua,wave],[water,'M7 27Q12 29 17 27T27 27Q20 32 7 29Z']],
 // Tulip and windmill on the northern flower route.
 hh:[['#375e78','M7 27L9 13H13L17 27ZM10 9L1 7L3 3L11 8L15 0L19 2L13 10L21 13L18 17L12 12L7 20L3 18Z'],['#fff',circle(11,10,2.25)+'M10 25V20H13V25Z'],
 ['#dd4870','M18 13L22 16L25 11L27 16L31 13Q31 23 25 23Q19 24 18 13Z'],[leaf,'M23 29Q17 29 15 22Q21 22 23 26V22H26V26Q28 23 31 23Q30 29 23 29ZM3 27H17L20 30H2Z']],
 hd:[['#aa503e','M3 11L9 8V25H11V5L16 2L21 5V25H23V8L29 11V26H3Z'],['#ffd49a','M5 13H7V22H5ZM14 7H18V19H14ZM25 13H27V22H25Z'],
 ['#fff','M10 25Q10 19 16 19Q22 19 22 25Z'],['#87432e','M2 26H30V29H2Z']],
 xq:[[leaf,circle(23.5,12,6.5)+circle(19,15,6)],['#805a36','M22 16H25V28H22Z'],['#fff','M2 15L11 6L22 15V28H2Z'],
 [ink,'M1 16L11 6L21 16L19 18L11 11L3 18ZM4 18L11 13L18 18V27H13V21H9V27H4Z'],['#78a752','M2 27H30V30H2Z']],
 hs:[['#834634','M5 12H27V28H5Z'],['#fff6de','M8 16H16V23H8ZM19 16H24V28H19Z'],
 ['#dc7238','M2 12L5 5H27L30 12Q29 17 24 13Q21 17 18 13Q15 17 12 13Q9 17 7 13Q2 17 2 12Z'],
 ['#ffd692','M8 12L11 5H15L13 12Q10 16 8 12ZM19 12L18 5H22L24 12Q22 16 19 12Z']],
 xy:[['#935143','M3 7V4H29V7H27V22H5V7Z'],['#f4d8b2','M7 8H11V12H7ZM14 8H18V12H14ZM21 8H25V12H21ZM7 14H11V18H7ZM14 14H18V18H14ZM21 14H25V18H21Z'],
 ['#fff','M1 18Q10 16 16 20Q22 16 31 18V26Q22 24 16 30Q10 24 1 26Z'],
 ['#2e6567','M2 20Q9 18 15 22V28Q9 24 2 25ZM30 20Q23 18 17 22V28Q23 24 30 25Z']],
 sa:[['#c48240',circle(23,8,5)],[ink,'M5 19L9 16L13 8L16 12L14 15Q23 13 25 1Q26 13 17 17Q23 18 30 17Q27 21 25 22H8Q4 21 2 17ZM7 15Q2 10 9 3Q12 8 7 15Z'],
 [aqua,'M3 24Q8 22 16 24T30 23Q26 29 16 27T3 26ZM9 29H23L14 31Z']],
 sd:[['#87c080',circle(16,16,14)],['#178088','M2.5 15Q15 21 29.9 13Q31 27 17 30Q2 30 2.5 15Z'],['#fff','M2 12Q12 11 17 18C20 15 18 7 25 7Q28 7 28 9L24 10C22 11 24 21 16 23L9 24L12 21Q5 19 2 12ZM11 11L9 3Q15 5 16 15Z'],[water,circle(25.3,8.6,.95)],['#eeba45','M27 8L32 10L27 10Z']],
 lib:[['#334e61','M3 3H27V23H3Z'],['#f3efe1','M7 6H9V15H7ZM12 6H14V16H12ZM17 6H19V18H17Z'],['#cb5037','M21 6H29V14H21Z'],['#fff','M1 14Q9 13 16 18Q23 13 31 14V25Q23 24 16 30Q9 24 1 25Z'],[water,'M2 16Q9 15 15 20V29Q9 25 2 25ZM30 16Q23 15 17 20V29Q23 25 30 25Z']],
 jy:[['#c48641','M2 11L16 2L30 11V14H2Z'],['#844534','M3 15H29V29H22V22Q22 15 16 15Q10 15 10 22V29H3Z'],['#fff1ce','M6 18H8V24H6ZM24 18H26V24H24ZM10 11L16 6L22 11Z'],[leaf,'M1 29L3 24L9 28ZM23 28L29 24L31 29Z']]
 ,port:[['#315f72','M3 25H29V29H3Z'],['#d49a43','M6 24V8H9V24ZM8 8L24 3V6L8 11ZM22 5H25V24H22Z'],['#fff4d4','M12 17H20V20H12Z']]
 ,'port-zoo':[['#5c8b63',circle(16,16,13)],['#f3e5b2','M9 13Q7 7 12 7Q16 7 16 12Q16 7 20 7Q25 7 23 13Q29 13 28 18Q27 23 21 21Q18 28 14 22Q8 24 7 18Q6 14 9 13Z']]
 ,'port-ocean':[[aqua,wave],['#1c6281','M3 21Q9 14 16 21T29 21V25Q22 25 16 23T3 25Z'],['#eeba45',circle(25,7,3)]]
 ,zhiqing:[['#8a624a','M3 8L16 2L29 8V28H3Z'],['#f3e6c6','M8 12H13V17H8ZM19 12H24V17H19ZM13 20H19V28H13Z'],['#bd4b3b','M5 6H27V9H5Z']]
 ,milu:[['#5e8d62','M3 24Q8 17 14 21Q14 12 19 12Q24 12 25 18L30 15L28 23Q23 28 17 24Q10 29 3 24Z'],[water,wave],[sun,circle(25,6,3)]]
 ,hope:[[leaf,circle(16,11,8)+circle(9,17,6)+circle(23,17,6)],[ink,'M14 30V18L8 14L15 16L16 7L17 16L24 14L18 19V30Z'],['#e3b24c','M4 27H28V30H4Z']]
 ,wild:[[water,wave],['#75a96f','M2 23Q8 15 15 21Q21 14 30 23Q22 30 16 25Q9 30 2 23Z'],[sun,circle(25,6,3)]]
 ,dream:[[leaf,'M3 6H29V10H3ZM3 14H29V18H3ZM3 22H29V26H3Z'],['#d87945','M4 29Q16 18 28 29Z'],['#fff1cf','M13 23H19V29H13Z']]
 ,'water-margin':[[ink,'M3 11L16 2L29 11V28H3Z'],[water,wave],['#d59c43','M10 25H22V28H10Z']]
 ,daymoon:[[water,circle(16,16,13)+wave],['#eeba45',circle(24,7,3)]]
 ,hengbei:[[leaf,circle(11,13,6)+circle(21,11,6)],['#d59c43',circle(16,20,4)],['#fff','M4 27H28V30H4Z']]
 ,'milu-town':[['#5e8d62','M3 24Q8 17 14 21Q14 12 19 12Q24 12 25 18L30 15L28 23Q23 28 17 24Q10 29 3 24Z'],['#d49a43',circle(16,5,3)],['#fff','M5 27H27V30H5Z']]
};
const symbols={
 tea:[['#2a7953','M5 9H27V13H5ZM8 14H24L22 29H10ZM19 8L24 2H28L23 8Z'],
 ['#fff',circle(13,23,1.6)+circle(17,19,1.6)+circle(19,25,1.6)]],
 fries:[['#ca4629','M5 13L27 13L24 29H8Z'],['#edb735','M6 6L10 5L12 14L8 15ZM12 3H16V15H12ZM18 5H21V15H18ZM24 4L28 6L24 16L21 15Z'],['#fff3cd','M9 17Q16 22 23 17L22 20Q16 26 10 20Z']],
 burger:[['#d8862f','M3 14A13 11 0 0 1 29 14ZM3 23H29Q28 29 22 29H10Q4 29 3 23Z'],[leaf,'M1 15H31L28 19L20 17L12 20L6 18L3 19Z'],['#86432f','M4 19H28V22H4Z'],['#fff','M11 8L14 7L15 9L12 10ZM17 6H20V8H17ZM21 10H24V12H21Z']],
 gem:[['#3d8497','M1 12L8 3H24L31 12L16 30Z'],['#b2e2db','M3 12H11L16 28ZM13 12L16 5L20 12ZM22 12L25 5L29 12Z']],
 watch:[[ink,'M10 1H22V31H10Z'],['#995e33',circle(16,16,11)],['#fff',circle(16,16,8)],[ink,'M15 10H17V15L22 17L21 20L15 17Z']],
 music:[['#85597e','M10 8L27 3V22H24V10L13 14V25H10Z'+circle(7.5,25,5)+circle(21.5,22,5)]],
 cooler:[[water,'M3 14H29V18H3ZM7 5L10 3L25 27L22 29ZM22 3L25 5L10 29L7 27Z'],[aqua,circle(16,16,5)]],
 fruit:[[leaf,'M15 12Q12 2 25 3Q25 10 15 12Z'],['#cd5239','M16 12Q1 5 4 21Q8 32 16 28Q24 32 28 21Q31 5 16 12Z']],

 gate:[[ink,'M2 7H30V12H2ZM4 13H9V28H4ZM23 13H28V28H23ZM10 13H22V16H10Z'],[sun,'M6 3H26V6H6Z']],
 square:[[aqua,'M2 23L16 17L30 23L16 30ZM4 9Q14 9 14 18Q10 12 4 15ZM28 9Q18 9 18 18Q22 12 28 15Z'],[ink,'M15 7H17V24H15Z'],[sun,circle(16,5,3)]],
 hongde:[['#934d40','M3 8H16V28H3ZM18 4H29V28H18Z'],['#fff','M6 12H13V15H6ZM6 19H13V22H6ZM20 8H27V11H20ZM20 15H27V18H20ZM20 22H27V25H20Z']],
 water:[[sun,circle(21,8,5)],[water,'M3 20H7Q16 9 25 20H29V17Q16 3 3 17Z'],[aqua,wave]],
 yard:[[ink,book],[sun,'M6 2Q12 2 16 7Q20 2 26 2V5Q20 4 16 10Q12 4 6 5Z']],
 stadium:[['#b9634b','M12 4H20A12 12 0 0 1 20 28H12A12 12 0 0 1 12 4Z'],['#fff','M12 9H20A7 7 0 0 1 20 23H12A7 7 0 0 1 12 9Z'],[leaf,'M12 11H20A5 5 0 0 1 20 21H12A5 5 0 0 1 12 11Z']],
 gym:[['#cb7132',circle(16,16,14)],['#fff5dd','M2 15H30V17H2ZM15 2H17V30H15ZM5 7Q14 16 5 25L4 23Q10 16 4 9ZM27 7Q18 16 27 25L28 23Q22 16 28 9Z']],
 garden:[[leaf,circle(16,9,7)+circle(10,16,7)+circle(22,16,7)],[ink,'M14 29V19L8 14L15 16L16 9L17 16L24 14L18 19V29Z']],
 living:[[water,'M2 6H6V18H30V27H26V24H6V27H2ZM16 10H27L30 13V17H16Z'],[sun,circle(10.7,13,3.7)]],
 hall:[[ink,'M1 11L16 2L31 11V13H1ZM5 15H9V24H5ZM14 15H18V24H14ZM23 15H27V24H23ZM2 26H30V29H2Z'],[sun,circle(16,9,2.4)]],
 classroom:[[ink,'M2 4H30V23H2ZM10 24H14L10 30H6ZM18 24H22L26 30H22Z'],['#fff','M6 8H20V11H6ZM6 13H15V16H6Z'],[sun,'M20 18H27V21H20Z']],
 court:[['#995445','M2 4H30V9H8V28H2ZM24 10H30V28H24Z'],[leaf,circle(16,17,5)],[ink,'M14 19H18V28H14Z']],
 lift:[[water,'M3 2H29V30H3Z'],['#fff','M5 15L11 7L17 15H13V24H9V15ZM16 17H20V8H24V17H28L22 25Z']],
 stairs:[[ink,'M2 25H8V18H15V11H22V4H29V29H2Z']],
 movie:[['#715d91','M2 12H30V28H2ZM1 6L29 1L30 7L2 12Z'],['#fff','M12 15L22 20L12 25ZM7 5L10 4L14 9L11 10ZM17 3L20 2L24 7L21 8Z']],
 meal:[['#bc662e','M4 4H7V12H9V4H12V12H14V4H17V13Q17 17 12 17V29H8V17Q4 17 4 13ZM26 3V29H22V20H19Q17 8 26 3Z']],
 shop:[[ink,'M6 9H26L29 29H3Z'],['#fff','M9 13H12V16H9ZM20 13H23V16H20Z'],['#c3803a','M9 12V8A7 7 0 1 1 23 8V12H20V8A4 4 0 1 0 12 8V12Z']],
 school:[['#24594f','M3 12L16 3L29 12V28H3Z'],['#f2c45d','M7 14H25V17H7ZM7 20H25V23H7Z'],['#fff','M13 18H19V28H13Z']],
 health:[['#2e7f84','M3 5H29V27H3Z'],['#eef8f5','M13 8H19V14H25V20H19V26H13V20H7V14H13Z']],
 hotel:[['#6f536a','M4 27V9L16 3L28 9V27Z'],['#f5dfaa','M8 13H13V18H8ZM19 13H24V18H19ZM8 21H13V26H8ZM19 21H24V26H19Z'],['#fff','M14 19H18V27H14Z']],
 police:[['#315b8e','M16 2L29 7V15Q28 25 16 30Q4 25 3 15V7Z'],['#fff','M13 8H19V22H13ZM8 13H24V19H8Z'],['#e8c15e',circle(16,16,2.2)]],
 residential:[['#6d8491','M3 14L16 3L29 14V29H3Z'],['#f7eee0','M8 16H13V21H8ZM19 16H24V21H19ZM13 23H19V29H13Z']],
 industry:[['#51646c','M2 27V13L9 9L15 13L22 6L30 12V27Z'],['#e6b34f','M6 18H11V23H6ZM14 16H19V23H14ZM22 14H27V23H22Z']],
 street:[[water,'M14 2H18V29H14ZM3 5H26L31 10L26 15H3Z'],[sun,'M1 21L6 16H29V25H6Z']],
 camera:[[water,'M2 8H9L12 4H20L23 8H30V27H2Z'],['#fff',circle(16,17,7)],[water,circle(16,17,4)]],
 saved:[[sun,'M16 1L20 11L31 12L23 20L25 31L16 25L7 31L9 20L1 12L12 11Z']],
 arch:[['#ba564b','M1 21A15 15 0 0 1 31 21H1Z'],[sun,'M4 21A12 12 0 0 1 28 21Z'],[leaf,'M7 21A9 9 0 0 1 25 21Z'],['#fff','M10 21A6 6 0 0 1 22 21Z'],[aqua,wave]],
 pin:[[ink,'M16 31C12 25 4 20 4 13A12 12 0 0 1 28 13Q28 20 16 31Z'],['#fff',circle(16,13,5)]]
};
const marks={...sites,...symbols},paths=new Map();
const known=k=>Object.prototype.hasOwnProperty.call(marks,k)?k:'pin';
export function markKey(p){
 if(p.saved!=null)return 'saved';
 if(p.view!=null)return 'camera';
 if(p.civic==='rainbow')return 'arch';
 // The named destinations have their own researched/approved marks.
 if(p.id&&Object.prototype.hasOwnProperty.call(sites,p.id))return p.id;
 if(p.kind==='bank')return 'hall';
 if(p.street!=null)return 'street';
 if(p.kind==='shop'||p.kind==='retail')return 'shop';
 // Named site emblems win. Other public stops use a stable category mark,
 // never the old numeric/fallback pin. These are wayfinding pictograms,
 // not claims that a generic building carries an official logo.
 const text=String([p.name,p.caption,p.terms,p.subtitle].filter(Boolean).join(''));
 if(/学校|小学|初级中学|高中|中学|校园|公寓宿舍/.test(text))return 'school';
 if(/医院|卫生|诊所|保健|医疗|眼科|宠物医院/.test(text))return 'health';
 if(/酒店|宾馆|旅馆|住宿/.test(text))return 'hotel';
 if(/派出所|公安|警察|警务/.test(text))return 'police';
 if(/小区|花园|苑|住宅|公寓|家园/.test(text))return 'residential';
 if(/工厂|厂区|工业|机械|物流|车间/.test(text))return 'industry';
 if(/商场|广场|超市|百货|购物|商贸|商业/.test(text))return 'shop';
 return known(p.id)
}
const areas=[
 [/麦当劳/,'burger'],[/肯德基/,'fries'],[/点点|奶茶|咖啡/,'tea'],[/眼镜|钟表/,'watch'],[/首饰|珠宝/,'gem'],
 [/唱片|音像|音乐/,'music'],[/冰台|冷柜|冷冻/,'cooler'],[/生鲜|鲜果|水果/,'fruit'],[/环廊|过道|通道/,'street'],
 [/电梯|客梯|直梯|返回地面/,'lift'],[/楼梯|台阶/,'stairs'],[/影院|电影|影厅|影城|售票|取票|爆米花/,'movie'],
 [/入口|校门|门口|大门|东门|西门|北门|南门|正门|侧门/,'gate'],[/操场|跑道|田径|球场/,'stadium'],
 [/体育|健身|运动/,'gym'],[/楼下|住宅|号楼|宿舍|打通/,'living'],[/广场|中庭|连心庭|星空|中央大厅/,'square'],
 [/长廊|外廊|回廊|巷|道|路口|桥头|街口|路$|散步/,'street'],[/花|林|园|树|草|木马|竹/,'garden'],
 [/湖|水岸|亲水|河畔|湿地|驳岸|栈桥|鱼|码头|池|滩/,'water'],[/书|阅览|自习|教学|借阅/,'yard'],
 [/餐|饮|吃|鸡|面馆|烧烤|火锅|麦当劳|汉堡|茶|咖啡|堂食|海底捞|肯德基|小料|点点|早餐/,'meal'],
 [/市|店|柜台|家家悦|铺|超市|生鲜|乳品|零食|菜|收银|食品|车与积木/,'shop'],[/馆|展|厅|画廊|堂|雕塑/,'hall']
];
export function areaKey(p,id){
 if(p.room)return 'classroom';
 if(p.building)return 'living';
 const caption=p.caption||p.name||'';
 const zone=areas.find(([r])=>r.test(caption));
 return zone?zone[1]:/示意/.test(caption)&&['wy','ml','rt'].includes(id)?'shop':known(id)
}
function vector(k){
 let a=paths.get(k);
 if(!a){
  a=marks[k].map(([fill,d])=>[fill,new Path2D(d)]);paths.set(k,a)
 }
 return a
}
export function paintMark(g,key,x,y,size){
 const k=known(key),s=size/32;
 g.save();g.translate(x,y);g.scale(s,s);g.translate(-16,-16);
 for(const [fill,path] of vector(k)){g.fillStyle=fill;g.fill(path)}
 g.restore()
}
export function markPaths(k){
 return marks[known(k)].map(([f,d])=>'<path stroke="none" fill="'+f+'" d="'+d+'"/>').join('')
}
export function markSVG(k){
 return '<svg class="localMark" data-mark="'+known(k)+'" aria-hidden="true" viewBox="0 0 32 32">'+markPaths(k)+'</svg>'
}
