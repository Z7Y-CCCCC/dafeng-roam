// 大华路西段 / 二卯酉河北岸. Dimensions fit the game's two fixed bridge
// anchors; not surveyed positions or a reconstruction of unobserved streets.
const a=Math.atan2(.7,66.7),b=Math.atan2(36.6,3003.2);
export const bankZ=x=>845.7+(x-2403.7)*Math.tan(b)-22.642;
export const center=x=>817.5+(x-2706.6)*Math.tan(a);
export const streetPoint=(x,v)=>({x,z:center(x)+v,a});
export const quaySegments=[[2655.112,2670.487],[2670.487,2685.862],[2685.862,2703.604],[2709.69,2711.85]].map(([lo,hi],id)=>{
 const x=(lo+hi)/2;
 return {x,z:bankZ(x),a:b,lo,hi,len:(hi-lo)/Math.cos(b),id}
});
// The public pedestrian bridge is not a driveable link. Only the dropped
// lip and zebra are crossable; the separate nine treads remain in bridgePlace.
export const walkX=2706.65,footN=823.52;
export function rainbowReviewApron(e){
 if(e.index===607||e.index===608)e.aprons.push([(walkX-e.a.x)/e.u,2.92])
}
export const northBeds=[2660.241,2670.649,2681.977,2691.764].map((x,i)=>({...streetPoint(x,-6.908),i}));
export const shopLamps=[2663.031,2673.185,2689.142,2696.68].map(x=>streetPoint(x,-5.624));
export const riverLamps=[2663.785,2675.621,2687.578,2699.295].map(x=>streetPoint(x,5.548));
export const balls=[2657.72,2663.99,2665.66,2667.13,2677.43,2685.807,2694.588].map(x=>streetPoint(x,-5.447));
export const twoWheel=[2664.27,2665.111,2665.975,2666.817,2674.397,2675.262,2686.549,2687.466].map((x,i)=>({...streetPoint(x,-6.929),i}));
export const northTower={x:2719.583,z:799.073,r:4.793};
export const towerTail={x:2719.665,z:789.746,w:9.73,d:18.646};
export const postWest=streetPoint(2699.584,-5.97);
export const board=streetPoint(2700.827,-8.424);
export const kiosk=streetPoint(2716.884,7.242);
export const bins=streetPoint(2660.74,5.742);
export const cornerSign=streetPoint(2711.47,5.735);
export const rTurn=x=>center(x)+5.061;
export function rampTop(x,z){
 const t=(z-rTurn(x))/(footN-rTurn(x));return .046+.109*Math.max(0,Math.min(1,t))
}

// Keep collision, far skyline proxy and the exported map on the very same
// contour. The round south return is one part of the shop, not a second roof
// overlapping it; use the visible semicircle only, with the two rear corners.
const {x:cx,z:cz,r:radius}=northTower;
const north=towerTail.z-towerTail.d/2,south=cz+radius;
const shell=[...[-1,1].map(s=>[towerTail.x+s*towerTail.w/2,north]),
 [towerTail.x+towerTail.w/2,cz],
 ...Array.from({length:17},(_,i)=>[cx+radius*Math.cos(i*Math.PI/16),cz+radius*Math.sin(i*Math.PI/16)]),
 [towerTail.x-towerTail.w/2,cz]];
const left=Math.min(...shell.map(v=>v[0])),right=Math.max(...shell.map(v=>v[0]));
const kioskRing=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[kiosk.x+1.524*u*Math.cos(kiosk.a)-1.055*v*Math.sin(kiosk.a),kiosk.z+1.524*u*Math.sin(kiosk.a)+1.055*v*Math.cos(kiosk.a)]);
export const rainbowReviewRoofs=[
 {x:(left+right)/2,z:(north+south)/2,w:right-left,d:south-north,h:15.62,k:0,i:52181,outline:shell,object:'lattice dome'},
 {x:kiosk.x,z:kiosk.z,w:3.071,d:2.143,h:3.112,k:0,i:52182,outline:kioskRing,object:'public booth'}
];
