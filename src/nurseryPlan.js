// Aerial controls, street views and limitations: research/east/additional/nursery.md.
// Rectangles are measured groups, not cadastral buildings or an inventory
// of individual tunnels. All units are in the same local frame as district.
const key=(x,z)=>Math.round(x*100)*1e6+Math.round(z*100);
const reclassified=new Set([
 [5702,-2115],[5764,-2105],[5902.8,-2231.95],[5951,-2239],
 [6464,-1881],[6465,-1950],[6469,-1996],[6451,-1768],
 [5684,-1745],[5775,-1732],[5845,-1731],[5762,-1800],
 [5735,-1739],[5726,-1741],[5805,-1688],[6055,-1874],
 [6399,-1690],[6334,-1759],[6404,-1882],[6405,-1945],[6405,-1791],[6384,-1856]
].map(q=>key(...q)));
export const nurseryReplaced=(x,z)=>z<-1500&&x>5300&&reclassified.has(key(x,z));
export const nurseryBlocks=[];
// x/z are the visible centres of the roofs. Each row draws its own gable
// and ribs; "across" means the long dimension of a tunnel runs east-west.
function roof(l,n,r,s,bays,type='poly',across=false,h=0){
 const x=(l+r)*.5,z=(n+s)*.5,w=r-l,d=s-n;
 const k=3,i=41000+nurseryBlocks.length;
 if(!h)h=type==='glass'?5.63:type==='blue'?3.52:type==='shade'?3.84:3.78;
 nurseryBlocks.push({x,z,w,d,h,k,i,nursery:true,bays,type,across})
}
// South of 创意路, north of the east–west farm track. The alternating
// clear sheds and service gaps are conspicuous in both satellite sets.
for(let i=0;i<8;i++){
 const x=5324.5+46.79*i;
 roof(x,-2542.2+(i%3)*.92,x+41.2,-2341.2-(i%2)*7.4,18,'poly',true);
 if([0,2,5,6].includes(i))roof(x+1.9,-2338.4,x+31.5,-2331.2,1,'blue',true)
}
// The west corner of this section has a large double pond, not more roofs.
roof(5311,-2225,5405,-2181,11,'poly');
roof(5311,-2165,5406,-2111,11,'glass');
roof(5312,-2099,5357,-2090,1,'blue',true);
roof(5374,-2100,5402,-2091,1,'blue',true);
for(let i=0;i<6;i++){
 const x=5434.4+45.62*i,end=[-2097,-2116,-2097,-2115,-2116,-2135][i];
 roof(x,-2309+(i%3)*2.23,x+41.13,end,Math.round((end+2309)/11.11),'poly',true);
 if([0,2,5].includes(i))roof(x+1.34,-2094,x+32.55,-2087,1,'blue',true)
}
// Compact glazed wings along the sides of the central grid. Unlike the
// west block, the individual runs in the middle point north–south.
for(let x of [5746.5,6063]){
 for(const [i,[n,s]] of [[-2538,-2441],[-2437,-2337],[-2311,-2201],[-2197,-2135]].entries())
  roof(x,n,x+41.1,s,5,i===3||i===0?'glass':'poly')
}
roof(5747,-2131.5,5875,-2088,14,'glass');
roof(6004,-2130,6104,-2088,11,'glass');
for(let [l,r] of [[5804,5854],[5869,5919],[5933,5969],[6009,6049]]){
 roof(l,-2313,r,-2261,Math.round((r-l)/9.7));
 roof(l+(l===5804?8:0),-2254,r,-2203,Math.round((r-l)/10.7));
 if(l>=5933)roof(l,-2196,r,-2135,4)
}
for(let [l,r] of [[5913,5964],[5969,6007],[6012,6051]])roof(l,-2539,r,-2480,Math.round((r-l)/9.6));
roof(5963,-2474,6051,-2423,9);
roof(5944,-2416,5982,-2375,4,'shade');
roof(5987,-2418,6051,-2375,7,'glass');
roof(5904,-2371,6051,-2343,16,'glass');
// A narrow strip of covered rows on the west bank of the eastern canal.
// The rest of this long field is open plots rather than a sea of roofs.
for(const [n,s] of [[-2537,-2430],[-2425,-2326],[-2314,-2208],[-2203,-2090]])roof(6503,n,6543,s,6,'poly');
roof(6383,-2138,6469,-2089,9,'glass');
roof(6439,-2032,6485,-1859,6,'shade');
roof(6503,-2030,6523,-1931,3);
roof(6511,-1926,6541,-1839,3);
roof(6501,-1807,6541,-1703,7,'bluePoly');
roof(6499,-1694,6539,-1589,7,'bluePoly');
// Near the grape arch: an isolated timber lodge, a low enclosed tunnel
// to the east, two smaller clusters well back inside the planted grounds.
roof(6476.8,-1557.6,6484.15,-1546.2,1,'lodge',false,4.42);
roof(6441,-1786,6471,-1748,4,'glass');
roof(6388,-1694,6429,-1653,5,'glass');
roof(6308,-1789,6353,-1746,5,'glass');
roof(6310,-1742,6353,-1696,5);
// South entrance complex. Replace the bogus apartment-height boxes, not
// the buildings visible behind the plaza or the two addresses opposite.
roof(5558,-1758,5656,-1710,11,'glass');
roof(5559,-1696,5683,-1669,13,'glass');
roof(5659,-1758,5735,-1710,8,'glass');
roof(5737.5,-1758,5881,-1668,16,'glass');
roof(5715,-1814,5818,-1772,6,'shade',true);
roof(6006,-1912,6101,-1860,11,'glass');
// At the far eastern fringe, these are outdoor silhouettes, not workshops
// that can be entered. North / east outliers are only backdrop beyond the
// walkable edge. Shapes were registered to the *road* in each shot so no
// business is snapped to a nearby field. See the paired views in nursery.md.
const shell=(l,n,r,s,h,type='works')=>roof(l,n,r,s,1,type,r-l>s-n,h);
// Inside the planted blocks west of the trellis.
roof(6254,-1796,6288,-1751,4);
roof(6255,-1746,6288,-1701,4);
roof(6309,-1684,6353,-1639,4,'poly',true);
shell(6379,-1799,6435,-1790,4.72,'brown');
shell(6380,-1788,6389,-1762,4.04);
shell(6439,-1743,6469,-1736,3.53,'metal');
shell(6439,-1734,6469,-1727,3.8);
shell(6396,-1961,6415,-1864,7.51,'charcoal');
shell(6376,-1861,6417,-1849,5.46,'metal');
shell(6375,-1848,6417,-1840,4.16,'metal');
shell(6250,-1967,6273,-1863,4.99,'brown');
// East of the long north–south canal: 2 frontage buildings and their
// respective back sheds. Only the front pair has legible identity evidence.
shell(6618,-1625,6682,-1607,18.82,'quanrun');
shell(6594,-1719,6667,-1677,9.85);
shell(6589,-1812,6619,-1795,6.64,'charcoal');
shell(6712.4,-1605,6717.4,-1593.5,4.12,'gateW');
shell(6757,-1608,6837,-1589.2,22.61,'tongwei');
shell(6742.7,-1598.7,6747.5,-1591,3.76,'gateE');
shell(6767,-1667,6865,-1625,8.52);
shell(6766,-1714,6864,-1672,8.18,'metal');
shell(6775,-1752,6826,-1716,28.68,'high');
shell(6757,-1802,6863,-1759,8.72);
// North of the two drives, different building set, short transverse arm.
shell(6612,-1960,6630,-1932,6.42,'metal');
shell(6662,-1989,6703,-1925,10.38,'charcoal');
shell(6613,-1914,6662,-1904,4.76,'charcoal');
shell(6616,-1879,6657,-1856,9.81,'brown');
shell(6756,-1943,6821,-1919,10.82);
shell(6766,-1892,6813,-1864,8.17,'charcoal');
shell(6851,-2015,7018,-1956,8.27);
// Across 锦绣路. The shed rows follow the aerial footprint; repeated
// folds in the roof are not counted as separate entrances or businesses.
shell(6588,-2238,6609,-2207,5.4);
shell(6637,-2244,6698,-2121,13.23);
shell(6646,-2117,6678,-2082,8.13);
shell(6607,-2111,6623,-2080,6.45);
shell(6718,-2248,6754,-2085,9.42);
shell(6759,-2291,6888,-2263,7.42);
shell(6760,-2258,7022,-2231,8.93,'metal');
shell(6760,-2227,7022,-2183,9.69);
for(let j=0;j<3;j++)shell(6760,-2179+j*34,7022,-2150+j*34,8.33);
// Su Nong's site is bounded by two ponds and the tree nursery. These
// east rank roofs were completely missing; the western ranks still use
// the original footprints so their map controls and addresses survive.
for(let j=0;j<4;j++){
 shell(5074,-1833+j*22.4,5134,-1818+j*22.4,9.34);
 shell(5144,-1833+j*22.4,j===3?5183:5204,-1818+j*22.4,9.34)
}
// Planned water is shared by the ground mask, collision and the map.
// All slots at bridges and side tracks are cut in this plan, never by
// painting a road over a continuous polygon and leaving a hidden barrier.
export const nurseryPonds=[];
const pond=P=>nurseryPonds.push(['',P,[]]);
const water=(l,n,r,s)=>pond([[l,n],[l,s],[r,s],[r,n]]);
// Downstream of the mapped canal centreline the cross road is on land.
// Leave room for its approaches; narrow the channel to the north.
pond([[5269.4,-2426.7],[5269.6,-2438],[5288.4,-2438],[5288.4,-2426.7]]);
pond([[5270.6,-2460],[5273.1,-2549],[5288.9,-2549],[5288.6,-2460]]);
pond([[5273.6,-2570],[5276.2,-2664],[5279.1,-2739],[5291.6,-2739],[5290.4,-2664],[5289.2,-2570]]);
pond([[5258.2,-1658.6],[5258,-1643],[5276.9,-1643],[5277.2,-1658.6]]);
for(let [l,r,z]of [[5306,5715,-2077],[5738,6110,-2071],[6142,6485,-2066]]){
 pond([[l,z-5.7],[l,z+5.7],[r,z+9.5],[r,z-1.9]])
}
for(let [l,r]of [[5309,5409],[5422,5712],[5740,5985],[6000,6111],[6140,6250],[6261,6485]])
 water(l,-2326.2,r,-2318.1);
pond([[5318,-2298],[5318,-2274],[5357,-2274],[5357,-2265],[5318,-2265],[5318,-2240],[5397,-2240],[5397,-2266],[5372,-2266],[5372,-2275],[5397,-2275],[5397,-2298]]);
for(const [l,n,r,s]of [
 [5417,-2308,5428,-2090],[5486,-2109,5516,-2088],[5579,-2109,5608,-2088],[5624,-2109,5661,-2088],
 [5793,-2537,5801,-2441],[5793,-2434,5801,-2337],[5793,-2310,5801,-2202],[5793,-2197,5801,-2142],
 [5853,-2534,5861,-2337],[5858,-2312,5866,-2261],[5858,-2254,5866,-2204],[5858,-2196,5866,-2142],
 [5922,-2312,5930,-2261],[5922,-2254,5930,-2203],[5922,-2196,5930,-2135],
 [5987,-2314,5994,-2262],[5987,-2253,5994,-2204],[5987,-2196,5994,-2133],[6053,-2539,6060,-2338],
 [6140,-2536,6147,-2338],[6140,-2312,6147,-2088],[6207,-2525,6214,-2330],[6207,-2288,6214,-2102],
 [6269,-2520,6276,-2331],[6269,-2311,6276,-2103],[6333,-2530,6339,-2330],[6333,-2310,6339,-2144],
 [6394,-2533,6401,-2333],[6394,-2311,6401,-2144],[6477,-2535,6483,-2331],[6477,-2310,6483,-2094],
 [6554,-2536,6566,-2062],[6553,-2038,6565,-1850],[6552,-1849,6564,-1545],
 [6423,-2029,6432,-1904],[6423,-1900,6432,-1858]
])water(l,n,r,s);
// Along the two workshop frontages, and the two rectangular fishing ponds.
pond([[6604,-1585],[6606,-1552],[6636,-1551],[6641,-1561],[6665,-1561],[6671,-1553],[6709,-1555],[6709,-1580],[6674,-1580],[6654,-1584]]);
water(6582,-2075.5,6638,-2064.7);
water(6647,-2075.5,6742,-2064.7);
pond([[5058,-2064],[5057,-1881],[5097,-1883],[5096,-2059],[5087,-2065]]);
pond([[5107,-2062],[5108,-2014],[5122,-1993],[5117,-1975],[5117,-1865],[5147,-1866],[5149,-1912],[5174,-1914],[5172,-2063]]);
// North bank service gap, and a crooked north/south channel through the
// planted beds west of the trellis. Gaps correspond to the visible paths.
water(6170,-1820,6357,-1811);
water(6369,-1820,6476,-1811);
pond([[6206,-1792],[6204,-1678],[6213,-1614],[6231,-1615],[6225,-1687],[6227,-1773],[6223,-1795]]);
pond([[6239,-1601],[6423,-1571],[6470,-1575],[6470,-1590],[6382,-1599],[6319,-1605],[6247,-1616]]);
water(6296,-1787,6303,-1705);
water(6296,-1691,6303,-1619);
water(6364,-1785,6373,-1704);
water(6364,-1694,6373,-1622);
// Slim southern return of the inlet through the plots north of the lodge.
water(6246,-2040,6252,-1982);
// Lower strip south of the west solar houses. The short return south of
// Sunqiao and the breaks at the two access points are visible in ne96a.
pond([[5300,-1831],[5300,-1824],[5549,-1821],[5549,-1829]]);
water(5559,-1827,5713,-1820);
for(const [x,start,end]of [[5422,-2044,-1862],[5488,-2044,-1853],[5551,-2044,-1852],[5612,-2044,-1850],[5676,-2044,-1850]])water(x,start,x+7.6,end);
// Small irregular pond NW of the hotel; do not extrapolate the shape to
// all the surrounding landscaped grounds, which have only overhead views.
pond([[5771,-1917],[5776,-1941],[5792,-1953],[5800,-1967],[5813,-1974],[5845,-1974],[5860,-1988],[5879,-1988],[5890,-1975],[5885,-1961],[5866,-1952],[5853,-1938],[5845,-1919],[5807,-1917]]);
