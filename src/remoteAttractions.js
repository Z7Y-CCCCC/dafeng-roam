// Verified off-city attractions.  These are isolated visitable scenes: no
// surrounding township, businesses, or invented connecting roads are added.
// Coordinates are WGS84-derived world points from the cited public map
// records; `areaM2` is the published attraction area, not a guessed parcel.
export const remoteAttractions=[
 {id:'port',name:'大丰港',subtitle:'中央大道1号 · 港区景点外部',road:'中央大道',x:33158,z:-4905,rot:0,w:1320,d:860,areaM2:null,areaLabel:'港区统一边界未在公开资料中给出；只做码头外部示意',style:'port',source:'高德地图：大丰港，中央大道1号，33.271806,120.779686'},
 {id:'port-zoo',name:'大丰港动物园',subtitle:'青岛港路东侧 · 500亩景区外部',road:'青岛港路',x:25435,z:-2680,rot:0,w:740,d:450,areaM2:500*666.6666667,areaLabel:'500亩',style:'zoo',source:'盐城市大丰区人民政府：依日月湖西畔，占地500亩；坐标参考120.699106,33.246075'},
 {id:'port-ocean',name:'大丰港海洋世界',subtitle:'海洋科技馆 · 350亩景区外部',road:'孟买港路',x:27204,z:30,rot:0,w:700,d:333.3333333,areaM2:350*666.6666667,areaLabel:'350亩',style:'ocean',source:'盐城市大丰区人民政府：景区占地350亩；坐标参考120.720416,33.223038'},
 {id:'zhiqing',name:'上海知青纪念馆',subtitle:'上海农场盛丰路 · 88亩景区外部',road:'盛丰路',x:16301,z:-3961,rot:0,w:430,d:136.434,areaM2:88*666.6666667,areaLabel:'88亩',style:'zhiqing',source:'公开景区资料：上海农场盛丰路1号，占地88亩；坐标120.600344,33.250794'},
 {id:'milu',name:'中华麋鹿园',subtitle:'麋鹿大道 · 2667公顷核心景区外部',road:'麋鹿大道',x:33850,z:27181,rot:0,w:5200,d:5130.7692308,areaM2:2667*10000,areaLabel:'2667公顷（官方核心景区口径）',style:'milu',source:'盐城市大丰区人民政府/高德地图：麋鹿大道，坐标32.984013,120.815458；核心景区占地2667公顷'},
 {id:'hope',name:'希望的田野',subtitle:'草庙红名贵植物园 · 规划边界外部',road:'富康路',x:20014.3,z:18792.9,rot:0,w:974.7,d:974.7,areaM2:950000,areaLabel:'0.95平方公里（规划范围）',style:'hope',source:'盐城市大丰区国土空间规划公开表：北疆界河、南黄海路、西农林路、东富康路，0.95平方公里；高德POI坐标33.049099,120.660155'},
 {id:'wild',name:'黄海野鹿荡',subtitle:'黄海滩涂 · 200公顷湿地本体',road:'新川东闸西路',x:32296,z:19285,rot:0,w:2828.4,d:707.1,areaM2:2000000,areaLabel:'200公顷（湿地核心区）',style:'wild',source:'人民网/国家林草局公开报道：面积200公顷；OSM公开POI坐标33.0538071,120.7918597；仅做湿地本体'},
 {id:'dream',name:'梦幻迷宫',subtitle:'草堰镇三元村 · 规划边界外部',road:'双草线',x:-5050,z:24153,rot:0,w:748.3,d:748.3,areaM2:560000,areaLabel:'0.56平方公里（规划范围）',style:'dream',source:'盐城市大丰区旅游规划公开表：双草线以南、二十八总河以西、六排河以北、二十三总河以东，0.56平方公里；中心按白驹出口西侧规划范围定位'},
 {id:'water-margin',name:'中华水浒园',subtitle:'白驹镇北街区 · 约210亩核心景区外部',road:'水浒街',x:-12429,z:13233,rot:0,w:560,d:250,areaM2:140000,areaLabel:'约210亩（公开核心景区口径）',style:'water-margin',source:'盐城市大丰区人民政府：白驹镇北街区，共210亩；规划公开表另列0.58平方公里文化景区边界；中心参考白驹镇公开地图位置'},
 // The following attractions are outside the playable urban fabric. Their
 // footprints are isolated on purpose: only the named attraction is loaded,
 // never an invented road or neighbouring village.
 {id:'daymoon',name:'日月湖',subtitle:'大丰港城核心 · 水域1800余亩',road:'日月湖东岸',x:26711.7,z:-2906.8,rot:0,w:1400,d:857.1428571,areaM2:1800*666.6666667,areaLabel:'1800余亩（水域面积）',style:'daymoon',source:'盐城市水利局《幸福河湖典型案例-大丰》：日月湖水域面积1800多亩、东岸景观带长2000米；OSM公开湖泊坐标33.2490631,120.7125521'},
 {id:'hengbei',name:'恒北村梨园风光',subtitle:'梨园风光主题公园 · 112亩景点本体',road:'大恒线',x:5037.5,z:5928.5,rot:0,w:340,d:219.6078431,areaM2:112*666.6666667,areaLabel:'112亩（主题公园）',style:'hengbei',source:'盐城市大丰区人民政府《恒北村梨园风光》：梨园风光主题公园占地112亩；恒北村公交站公开坐标33.156761,120.466570作为入口参考'},
 {id:'milu-town',name:'麋鹿风情小镇',subtitle:'黄海湿地入口 · 规划边界外部',road:'麋鹿大道',x:31916,z:25164,rot:0,w:2400,d:1595.8333333,areaM2:3830000,areaLabel:'3.83平方公里（公开规划范围）',style:'milu-town',source:'盐城市大丰区渔港经济区建设规划（2023—2030）表：麋鹿风情小镇3.83平方公里；公开地址为G228临海公路与麋鹿大道交叉口向东150米，中心为该交叉口附近参考点，未把周边道路/村庄并入'}
];

export const remotePlaceTuples=remoteAttractions.map(a=>[
 a.id,a.name,a.subtitle,a.road,a.x,a.z,a.rot,-a.w*.5,-a.d*.5,a.w*.5,a.d*.5
]);

const byId=new Map(remoteAttractions.map(a=>[a.id,a]));
export const remoteMeta=id=>byId.get(id);

