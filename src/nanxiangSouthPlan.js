// E116/E117 · road-local survey. The map search pins are displaced in the
// satellite layer. Geometry is fitted to the actual side street, service road,
// visible roof edges and canal, never to the shifted POI text. See sources.json.
const PI=Math.PI,street=Math.atan(12.4/490);
export const nanxiangSouthBlocks=[],nanxiangSouthApproaches=[];
export function nxS(x,v,extra=0){
 const slope=x<2447.6?12.4/490:11.6/187,a=Math.atan(slope);
 return {x,z:2333.6+(x-2447.6)*slope+v/Math.cos(a),a:a+PI+extra}
}
export function move(b,u,v,turn=0){
 const c=Math.cos(b.a),s=Math.sin(b.a);
 return {x:b.x+c*u-s*v,z:b.z+s*u+c*v,a:b.a+turn}
}
export function rect(p,W,D,h){
 const c=Math.abs(Math.cos(p.a)),s=Math.abs(Math.sin(p.a));
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const q=move(p,i*W*.5,j*D*.5);return [q.x,q.z]});
 return {...p,W,D,h,w:W*c+D*s,d:D*c+W*s,outline}
}
function part(type,p,W,D,h,opts={}){
 const b={...rect(p,W,D,h),type,i:49900+nanxiangSouthBlocks.length,nanxiangSouth:true,k:0,...opts};
 nanxiangSouthBlocks.push(b);return b
}
function roof(type,x,v,W,D,h,opts){return part(type,nxS(x,v),W,D,h,opts)}
// A visual shell does not close an open gate. The canopies of the service
// station, motor yard and food company have individual supports, not a
// building-sized obstacle. r excludes the 1.63 m transitions in kerbs.js.
for(const [x,r,v=22.29] of [[2017.3,5.15,13],[2042.17,3.56],[2099.91,3.66],[2174.1,4.12],[2221.82,3.3],[2318.9,5.06],[2346.94,8.91],[2411.62,9.27],[2440.53,4.16],[2497.84,4.33,13]]){
 const p=nxS(x,v);nanxiangSouthApproaches.push({x,z:p.z,r})
}
export const yardArch=nxS(2018.4,28.59),foodGate=nxS(2162.68,30.76),stoneGate=nxS(2318.94,27.42),autoArch=nxS(2340.72,35.21);
export const station=nxS(2384.14,49.14),pylon=nxS(2378.46,28.94,PI/2),estateGate=nxS(2440.16,85.7);
// These survey anchors describe the fascia, not a ground-level wall. Used by
// the street directory and the sign renderer, but excluded from customRoofs.
export const nanxiangSouthOpenFaces=[
 {...rect(yardArch,8.42,.34,5.21),type:'yardArch',k:0},
 {...rect(autoArch,9.22,.41,5.62),type:'autoArch',k:0},
 {...rect(station,27.64,24.47,7.42),type:'station',k:0}
];
roof('garage',2032.6,37.48,10.69,15.8,4.02);
roof('inn',2070.79,40.24,47.83,18.61,21.61);
roof('tea',2130.18,36.68,50.4,13.24,15.06);
roof('gateOffice',2161.11,35.23,8.71,10.68,4.72);
roof('gallery',2257.21,37.49,54.27,13.69,20.43);
roof('water',2318.81,57.28,34.52,23.87,8.64);
roof('kiosk',2334.6,30.63,4.76,6.87,3.44);
roof('service',2388.63,66.29,31.34,8.09,4.57);
roof('wash',2354.98,58.09,11.81,10.93,3.93);
roof('sales',2531.14,42.88,38.52,17.93,9.44);
const pale='#a4bdca',blue='#668ebc',mars='#9c655a',slate='#676566',brick='#b2785b';
// Low sheds seen behind the three rows; the gaps are driveways. The lower
// west annex of the tea row is represented within its own stepped façade.
for(const [x,v,w,d,h,paint] of [
 [2006.83,65.04,21.6,8.04,5.35,slate],[2014.61,73.94,30.06,7.71,6.11,mars],
 [2073.27,59.11,39.47,8.61,6.98,slate],[2075.1,73.29,41.66,15.23,6.7,pale],
 [2076.01,111.84,39.91,58.66,7.81,slate],[2135.94,100.68,39.37,95.89,9.85,blue],
 [2111.73,93.36,7.49,67.62,6.31,pale],[2178.34,66.14,19.75,45.69,7.19,slate],
 [2201.34,51.16,25.37,15.67,6.57,slate],[2202.48,71.83,25.87,24.29,7.51,blue],
 [2190.53,94.74,48.61,10.72,6.64,slate],[2194.35,110.13,39.47,11.55,5.63,brick],
 [2198.04,132.87,37.46,31.82,7.23,pale],[2217.16,36.97,4.36,17.12,4.07,mars],
 [2249.46,63.95,34.48,30.14,6.76,pale],[2277.7,63.21,14.47,29.96,4.43,slate],
 [2258.84,86.19,48.91,9.41,5.73,brick],[2254.28,113.21,42.39,31.76,6.43,blue],
 [2255.06,140.81,44.8,12.69,6.41,slate],[2319.19,80.25,34.79,16.29,5.62,slate],
 [2320.09,99.15,37.37,10.57,5.97,mars],[2320.89,122.38,40.65,9.63,5.12,mars],
 [2321.41,139.31,39.54,9.69,5.41,mars]
])roof('shed',x,v,w,d,h,{paint,k:3});
// The two old oblique panoramas show cranes; the later overhead has six
// finished tower caps. Model the completed massing, NOT the perspective-
// shifted peaks or the shadows. No house numbers are inferred from this.
for(const [x,z,W,D,f,hand] of [
 [2531.09,2425.2,31.82,16.31,30,1],[2529.97,2477.87,32.36,16.9,30,1],
 [2458.19,2473.61,36.74,17.34,31,-1],[2387.26,2470.2,36.48,17.53,31,1],
 [2384.12,2534.81,32.98,16.74,30,-1],[2526.76,2539.84,34.27,16.48,30,1]
])part('tower',{x,z,a:PI+street-.011},W,D,3.01*f+2.51,{f,hand,k:2});
const replaced=new Set([
 [2349,2472],[2349,2398],[2255,2426],[2190,2491],[2196,2416],[2130,2485],
 [2132,2415],[2252,2496],[2069,2408],[2069,2498],[2069,2454],[2462,2474],
 [2069,2362],[2256,2375],[2376,2534],[2134,2364],[2521,2429],[2006,2392],
 [2408,2475],[2005,2382],[2532,2486],[2270,2356],[2481,2442]
].map(([x,z])=>10000*x+z));
export const nanxiangSouthReplaced=(x,z)=>x>1986&&x<2587&&z>2341&&z<2587&&replaced.has(10000*x+z);
// The two lowered mouths lead to one forecourt. Keep the strip between
// them and the projecting kiosk out of the drivable mask. This is a local
// steering surface, not a navigation link or a road through the parcel.
export function nanxiangSouthDrive(x,z,pad=0){
 if(x<2336||x>2426||z<2348||z>2401)return false;
 const v=(z-2333.6-(x-2447.6)*12.4/490)*Math.cos(street);
 if(v<20.26-pad||v>61.86+pad)return false;
 if(v>=33.88-pad&&x>=2345.55-pad&&x<=2422.56+pad)return true;
 if(x>=2345.55-pad&&x<=2355.68+pad||x>=2402.53-pad&&x<=2420.62+pad)return true;
 return v<31.18+pad&&x>=2338.49-pad&&x<=2355.68+pad
}
export function nanxiangSouthZone(x,z){
 if(x<1992||x>2588||z<2336||z>2563)return false;
 const d=z-2333.6-(x-2447.6)*(x<2447.6?12.4/490:11.6/187);
 return d>(x>=2483||x<2023?14.02:22.38)&&d<(x<2041?86:x<2345?155:216)
}
