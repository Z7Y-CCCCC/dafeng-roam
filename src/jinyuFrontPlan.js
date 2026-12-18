// Yuhong W, Dec 2022. Widths are proportions within the existing roof
// envelope, not surveyed parcel boundaries. No private unit positions.
export const jyPanelNames={
 '农家福种业':'seed','美之源':'white','小杨口腔':'clinic','老成都担担面':'noodle','钱龙汽修':'garage','陈勇脚艺':'foot'
};
export const jyFrontage=q=>q.localSite==='jy'&&Object.hasOwn(jyPanelNames,q.name);
// Street cameras show a bare walk in front of the florist, then trees from
// the lottery shop eastward. Do not drop the seed-based furniture here.
export const jySouthApron=(x,z)=>x>=1711&&x<=1858&&z>=1229.16&&z<=1236.42;
// Two front returns (the roof polygons are set back), then the two short
// iron leaves folded near the sidewalls. Each is drawn in both views.
export const jyAddedSolids=[
 [-14.897,-1.277,12.728,2.454],[28.071,-.519,42.638,.938],
 [-2.243,-6.04,.808,.164],[2.243,-6.04,.808,.164]
];
export const jyGateShops=[[-5.662,5.84],[4.747,4.01]];
export const jyStreetTrees=[
 [-19.06,5.375,8.73,3.02],[-10.04,5.49,8.62,3.17],[8.536,5.79,8.8,3.21],
 [18.741,5.98,8.43,2.99],[30.53,6.19,8.76,3.24],[42.61,6.408,8.57,3.04]
];
