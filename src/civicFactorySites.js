// Named industrial land-use polygons available to the public map.
// These are OSM landuse records, not building surveys; no factory interior,
// worker area, security gate or individual roof is inferred from them.
// Keep this catalog separate from facade shells so a future roof pass can
// bind only a measured footprint and never silently create a rectangle.
export const civicFactorySites=[
 {id:'factory_1002162144',name:'臣生林业发展有限公司',road:'中港大道',x:29186.7,z:-4029.2,areaM2:87935,source:'OSM way 1002162144',exteriorOnly:true,geometryEligible:false},
 {id:'factory_1164326984',name:'象王港机重工',road:'中港大道',x:29901.5,z:-4482.9,areaM2:97420,source:'OSM way 1164326984',exteriorOnly:true,geometryEligible:false},
 {id:'factory_1164326990',name:'天合光能(盐城大丰)有限公司',road:'通港大道',x:29054.2,z:-989.2,areaM2:308559,source:'OSM way 1164326990',exteriorOnly:true,geometryEligible:false},
 {id:'factory_1252237266',name:'中汽中心盐城汽车试验场',road:'通港大道',x:19776.8,z:-3086,areaM2:4508232,source:'OSM way 1252237266',exteriorOnly:true,geometryEligible:false},
 {id:'factory_1464374286',name:'盐城市大丰区老鸿安物流有限公司',road:'黄海西路',x:-3091.6,z:1378.9,areaM2:10194,source:'OSM way 1464374286',exteriorOnly:true,geometryEligible:false}
];
export const civicFactorySource={url:'https://www.openstreetmap.org/copyright',license:'ODbL 1.0',note:'industrial land-use polygons only; no factory interiors or roof survey'};
