// North bank of Nanxiang E. Front is positive local Z. Survey drawings:
// research/civic/nanxiangNorth/routeNotes.md. Local distances are estimates.
const rad=Math.atan(12.4/490),east=Math.atan(11.6/187);
const fix=v=>+v.toFixed(4);
export function streetN(x,v=0,a=0){
 const slope=x<2447.6?rad:east;
 return {x,z:fix(2333.6+(x-2447.6)*Math.tan(slope)-v/Math.cos(slope)),a:slope+a}
}
export function shiftN(o,u,v,a=0){
 const c=Math.cos(o.a),s=Math.sin(o.a);
 return {x:o.x+u*c-v*s,z:o.z+u*s+v*c,a:o.a+a}
}
export function outlineN(o,W,D,h){
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>{const {x,z}=shiftN(o,W*.5*s,D*.5*t);return [x,z]});
 const c=Math.abs(Math.cos(o.a)),s=Math.abs(Math.sin(o.a));
 return {...o,W,D,w:c*W+s*D,d:s*W+c*D,h,outline}
}
const taken=new Set([
 [2075,2264],[2058,2240],[2008,2218],[2016,2189],[2071,2188],[2016,2136],[2072,2129],[2129,2261],[2125,2216],[2128,2169],[2144,2124],[2201,2120],[2196,2175],[2194,2230],[2195,2289],
 [2252,2271],[2258,2224],[2269,2146],[2319,2276],[2322,2241],[2358,2206],[2324,2164],[2329,2131],[2385,2130],[2381,2169],[2381,2244],[2381,2278],
 [2428,2272],[2428,2222],[2446,2144],[2462,2261],[2461,2206],[2512,2266],[2515,2216],[2515,2195],[2516,2171],[2512,2132],[2568,2119],[2568,2159],[2568,2206],[2568,2252]
].map(([x,z])=>x*10000+z));
export const nanxiangNorthReplaced=(x,z)=>x>=1980&&x<2600&&z>2107&&z<2327&&taken.has(x*10000+z);
export function nanxiangNorthZone(x,z){
 if(x<1975||x>2590||z<2103||z>=2324)return false;
 const v=streetN(x).z-z;
 return v>=(x>2041?22.29:15)&&z>2103.1
}
export const nanxiangNorthBlocks=[],northFaces={},nanxiangNorthApproaches=[];
function part(type,x,v,W,D,h,attr={},a=0){
 const b={...outlineN(streetN(x,v,a),W,D,h),type,v,nanxiangNorth:true,k:0,i:53800+nanxiangNorthBlocks.length,...attr};
 nanxiangNorthBlocks.push(b);
 if(attr.key)northFaces[attr.key]=b;
 return b
}
const tin='#8d9695',blue='#698bb5',dark='#6f7071',ochre='#ae604a',red='#82473e';
// Hotel/auto strip is an L with a rounded southwest corner, not a full block.
const hotel=part('hotel',2061.36,53.88,49.31,19.61,21.7,{k:2,key:'hotel'});
export const cove={r:7.394,u:-hotel.W/2+7.394,v:hotel.D/2-7.394};
hotel.outline.pop();
for(let j=0;j<=8;j++){
 const a=Math.PI*j/16,p=shiftN(hotel,cove.u-Math.sin(a)*cove.r,cove.v+Math.cos(a)*cove.r);
 hotel.outline.push([p.x,p.z])
}
part('hotelWing',2044.38,75.83,14.64,23.48,21.58,{k:2});
part('carKiosk',2096.22,31.59,8.31,5.94,4.473,{key:'detail'});
part('low',2093.67,39.46,10.73,9.21,3.43,{paint:dark});
// North of the park, the shed roofs are separated from the inn by a drive.
for(const [x,v,w,d,h,paint]of [
 [2010.1,111.47,12.18,9.17,5.81,red],[2023.63,113.47,10.88,11.25,5.18,dark],[2040.68,116.49,18.13,9.71,4.26,tin],
 [2000.44,145.15,9.34,24.57,5.04,tin],[2035.05,167.68,32.91,15.72,6.18,red],[2035.57,188.49,32.51,14.23,7.7,tin],
 [2073.74,116.44,40.87,12.25,6.42,blue],[2073.62,131.02,40.82,14.18,6.9,red],[2073.8,145.8,41.18,13.74,7.1,blue],
 [2073.83,160.79,41.16,13.41,6.87,blue],[2073.72,177.61,41.19,15.96,7.1,red],[2073.43,197.51,41.77,19.31,7.88,blue]
])part('shed',x,v,w,d,h,{paint,k:3});
// The upper housing is stepped, with glazed projections outside the footprint.
for(const [x,v,w,d,n]of [
 [2119.78,58.36,62.9,17.4,9],[2178.97,62.25,49.32,16.08,9],[2119.8,104.21,44.43,16.9,10],[2174.7,106.49,54.18,17.01,9],
 [2119.92,153.36,44.36,16.77,10],[2175.32,153.2,54.07,16.73,9],[2122.3,197.63,48.36,16.31,9],[2180.19,198.38,45.4,16.52,9]
])part('amber',x,v,w,d,3.014*n+1.72,{n,k:1});
// Trapezoidal service-court annexes do not block the lane or the hotel flank.
part('clinic',2188.34,38.5,52.94,15.76,19.61,{key:'clinic'});
// Its old false one-storey footprint is replaced by teaSide below.
part('bath',2236.6,52.77,16.69,17.18,5.13,{key:'bath'});
part('court',2263.31,55.13,34.43,20.7,15.48,{key:'court'});
part('gate',2292.48,32.6,5.3,4.59,3.89);
part('steps',2255.69,88.11,45.42,15.3,12.26,{key:'doors'});
part('steps',2256.91,118.72,43.62,12.47,11.24);
part('steps',2258.149,158.12,40.791,14.22,16.88);
part('keeper',2335.93,43.97,5.76,3.6,3.37);
part('stone',2352.06,34.65,6.38,.622,1.892,{key:'estate'});
for(const [x,v,w,n]of [
 [2315.76,55.15,48.18,7],[2374.29,55.71,50.28,7],[2317.21,92.04,49.66,7],[2375.33,92.06,52.37,7],
 [2325.4,129.74,46.68,7],[2378.99,130.79,49.33,7],[2320.44,164.05,49.98,7],[2378.07,164.32,51.09,7],
 [2270.24,202.16,61.23,7],[2330.38,202.74,52.73,7],[2382.77,202.63,48.23,7]
])part('garden',x,v,w,14.29,n*3.08+2.15,{k:1,n});
// Two buildings, not one great blue shed: the separate east yard and the
// little rooms along the street are visible between their roof edges.
part('divider',2409.79,31.72,7.16,7.37,3.43,{key:'divider'});
part('office',2425.62,57.27,24.09,15.33,7.69,{key:'office'});
part('officeEast',2455.49,57.8,28.2,16.04,15.753,{key:'high'});
part('moto',2449.6,32.62,19.63,7.74,3.74,{key:'moto'});
part('shed',2457.34,137.02,25.23,142.19,9.17,{paint:blue,k:3});
for(const [i,v]of [74.7,89.4,103.6,117.65,131.31,145.2,159.12,173.03,187.12,202.89].entries())
 part('shed',2426.96,v,23.75,i===9?14.18:12.95,6.7+(i%3)*.32,{paint:i<4?red:i%2?tin:dark,k:3});
part('shutter',2490.27,32.98,17.77,9.32,3.974,{key:'shutter'});
part('booth',2502.69,34.86,6.21,9.78,3.45);
part('logistics',2529.33,44.73,40.18,15.95,19.647,{key:'logistics'});
part('small',2552.52,33.591,5.79,7.24,3.289,{key:'fire'});
for(const [i,v]of [74.93,88.49,101.58,115.87,131.02,145.87,161.04,176.26,193.27,209].entries()){
 part('shed',2520.65,v,i%3===2?39.64:47.86,11.6+(i%2)*1.17,5.73+(i%4)*.269,{paint:[dark,ochre,tin,dark][i%4],k:3});
 if(i!==0)part('shed',2571.66,v,26.1,11.76,5.52+(i%3)*.274,{paint:i<5?tin:i%2?ochre:dark,k:3})
}
part('shed',2487.12,72.61,9.53,27.41,4.57,{paint:ochre,k:3});
part('shed',2573.23,69.04,22.614,13.26,5.16,{paint:dark,k:3});
// Same reference stations as the compound wall/driveway breaks. No cut
// at the mouth of E982; it already has real contiguous carriageway.
for(const [x,r]of [[2046.78,3.74],[2089.42,3.08],[2155.47,4.28],[2262.62,3.37],[2285.43,3.61],[2344.12,4.86],[2419.46,3.24],[2434.89,3.21],[2469.79,6.867],[2559.26,3.65]]){
 const {z}=streetN(x,22.369);
 nanxiangNorthApproaches.push({x,z,r})
}

// E982. This stationing is deliberately independent of the skew on the
// larger street. Positive t points north; offset is positive to the east.
// Window plates on the WEST pavement face east (their positive u = north).
const filmAngle=Math.atan2(6.2,217.83);
export function cinema(t,d=0,rotation=0){
 const c=Math.cos(filmAngle),s=Math.sin(filmAngle);
 return {x:fix(2221.4+t*s+d*c),z:fix(2308.93-t*c+d*s),a:filmAngle+rotation}
}
export const filmWest=t=>cinema(t,-3.8),filmEast=t=>cinema(t,3.8);
function flankPlan(key,type,left,right,d0,d1,h,k=0){
 const side=Math.sign(d0),t=(left+right)/2,o=cinema(t,(d0+d1)/2,side*Math.PI/2);
 const b={...outlineN(o,right-left,Math.abs(d1-d0),h),t,side,key,type,k,lane:true,nanxiangNorth:true,i:53800+nanxiangNorthBlocks.length};
 nanxiangNorthBlocks.push(b);northFaces[key]=b;
 return b
}
// East: a two-storey end, a lean-to attached to the bathhouse, and a long
// blue single-pitch return. The restaurant signs on the north and south
// corners face in different directions; neither fronts Nanxiang E.
flankPlan('teaSide','teaSide',9.63,18.91,6.291,14.733,6.627);
flankPlan('bathWest','bathWest',19.04,27.941,4.83,5.814,3.81);
flankPlan('bathShed','workshop',27.966,43.369,4.794,5.688,2.997);
flankPlan('bathYard','tanks',43.477,59.097,4.786,9.117,2.552);
flankPlan('garageA','garage',79.245,90.747,4.845,12.543,3.113);
flankPlan('mao','maomao',90.799,96.386,4.833,6.958,3.532);
flankPlan('afengCorner','afengCorner',106.34,114.638,5.259,11.257,3.554);
flankPlan('afeng','maroon',119.796,150.196,6.817,11.832,7.44,2);
flankPlan('community','maroon',161.706,188.926,6.947,12.84,7.719,2);
// West: two separate retail podiums. Do not put a shop across the
// opening to Xiangsongyuan. The west alley continues into the forecourt.
flankPlan('amberSouth','plinth',39.077,68.236,-11.486,-17.336,7.955,2);
flankPlan('amberNorth','plinth',68.338,99.923,-11.486,-17.312,7.891,2);
flankPlan('amberBeyond','plinth',125.517,148.538,-11.523,-18.031,7.815,2);
flankPlan('oldFlat','oldFlat',164.651,190.321,-6.971,-18.974,15.44,1);
flankPlan('storeRow','storeRow',193.78,203.11,-6.52,-29.771,3.026);
// Virtual tangent for the lettering on the raised lintel. There is no
// collision roof below the gate: only the two flanking piers are solid.
export const scentGate={...cinema(112.637,-24.688,-Math.PI/2),W:13.41,D:.927,h:6.28,k:0};
northFaces.scentGate=scentGate;
for(const [t,d,r]of [[35,-3.8,2.73],[49,-3.8,3.31],[77,-3.8,3.158],[112.63,-3.8,7.731],[153.22,-3.8,3.01],[191.84,-3.8,2.695],[115.913,3.8,2.463],[155.96,3.8,4.457],[196.01,3.8,3.717]]){
 const {x,z}=cinema(t,d);nanxiangNorthApproaches.push({x,z,r})
}

