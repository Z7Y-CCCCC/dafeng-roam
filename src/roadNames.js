// Keep the source OSM group IDs stable. These short corrections are based on
// separately verified street names, not the text nearest a roof. They feed
// labels, the search index, vehicle routing and the paper map together.
export const roadTerms={25:'方大线',26:'人民中路 人民路海派风情街',34:'丰华北路 丰华南路',35:'五一路',40:'S332 G343',46:'常乐路',57:'健东路',59:'S226 德丰大桥',70:'红花二桥',77:'阜南路',81:'S226 滨通线西段',281:'S226 滨通线'};
// New labels require a street-axis match and a map or a legible road name
// in that actual view. A neighbouring pan or a business name is not enough.
// Several originally separate pieces are the same street, even across a
// bridge. Keep the original edge indices intact for the portable map.
const verified={
 57:'勤政北路',70:'瑞丰路',77:'阜南南路',79:'',81:'申华路',82:'公园路',83:'进取路',
 96:'大阜线',97:'孙桥路',98:'创意路',99:'芳彩路',100:'江南路',102:'锦绣路',105:'上川路',
 109:'阜南北路',110:'大中南路',112:'林业东巷',113:'五金巷',114:'卫生巷',115:'朝阳南路',
 116:'工商巷',117:'卫校巷',119:'西河口路',122:'港机巷',123:'健康路',125:'鹿鸣南路',128:'实小巷',131:'鹏程路',
 132:'影视巷',139:'汇丰路',144:'大利线',147:'晨风路',155:'永创路',157:'永盛路',158:'滨河路',
 162:'温泉大道',214:'勤政南路',218:'环卫巷',219:'浦江路',
 222:'财政巷',233:'建工巷',247:'北大街',259:'大丰路',260:'锦丰路',262:'民和路'
};
export const corrections=[
 // West factory district: unsigned north arm, Zhonghe, then the west turn.
 ['众和路',10],['永鼎路',10],['永为路',10],['常新中路',25],['申丰路',24.2],
 ['大中北路',14.32],['',6.27],['',6.27]
];
// Index 285/286 is used by the two independent east-bank appendices.
export const outerRoutes=[['郁金香大道',10],['富康路',7.8],['创业路',9.6],['淮海路',22.3]];
export function corridor(k,index){
 if(k===60&&index>=667&&index<=669)return 290;
 // The curve south of Wenquan, not the straight approach to its north.
 if(k===65&&index>=712&&index<=724)return 287;
 // The adjacent, parallel street is Chuangye. Images taken ON 808/809
 // both identify this road as Xingye. Do not use the business across it.
 if(k===79)return 78;
 if(k===126)return 278;
 if(k===156&&index===1066)return 28;
 if(k===212)return 214;
 if(k===258)return 144;
 if(k===271)return 259;
 if(k===273)return 74;
 if(k===110&&index>=909&&index<=912)return 282;
 if(k===113&&index>=917&&index<=919)return 283;
 if(k===56&&index>=626&&index<=628)return 284;
 if(k===39)return index<504?39:index===507?278:277;
 // The west arm of Jinhai still reads Yongwei; Xingfu starts across it.
 if(k===0&&index>=1&&index<=3)return 279;
 if(k===21){if(index>=307&&index<=309)return 280;if(index===310)return 22}
 if(k===81&&index>=818&&index<=829)return 281;
 if(k===246||k===133||k===135)return 56;
 if(k===145||k===266||k===268)return 144;
 if(k===215)return 48;
 if(k===255)return 276;
 if(k===248)return 247;
 if(k===261||k===272)return 260;
 return k
}
export const roadName=(k,n)=>k===39?'':verified[k]??n;
