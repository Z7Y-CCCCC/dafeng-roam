// 大红线 · roof lines and banks in a road-relative frame, metres in the model.
// See flowerLinks/reference/redTopN,redTopS,redBelow,redTail and chA–chI.
// The earlier street pictures stop at the first bridge; the remaining
// pitches, colour families and yards are approximate, not named businesses.
import {rect,move} from './nanxiangSouthPlan.js';
import {fieldRoofs,fieldDrains,fieldZone,fieldReplace} from './channelFieldsPlan.js';
const points=[[1957.6,2321.2],[1953.5,2562.4],[1949,2801.5],[1939.8,3281.7],[1935.3,3519.2],[1930.8,3755.7],[1916.5,3770.6],[1908.4,4002]];
export function chAt(z,u=0){
 let i=1;while(i<points.length-1&&z>points[i][1])i++;
 const [x0,z0]=points[i-1],[x1,z1]=points[i],m=(x1-x0)/(z1-z0);
 const a=Math.atan(-m);
 return {x:x0+(z-z0)*m+u*Math.cos(a),z:z+u*Math.sin(a),a}
}
const centre=z=>{const p=chAt(z,13.65);return [+p.x.toFixed(3),+p.z.toFixed(3)]};
// End short of the dogleg. No continuation alongside the factory at E799.
export const chWater=[['',10.98,[2379.6,2505,2660,2930,3188,3398,3611,3727.1].map(centre)],...fieldDrains];
export const chBlocks=[];
const red=0,grey=1,blue=2,slate=3,hip=4;
function add(z,off,w,d,paint=0,f=1,type='home',rise){
 const h=rise??(f===2?6.51:3.45)+(paint===blue?.06:.27);
 const b={...rect(chAt(z,off),w,d,h),i:52200+chBlocks.length,k:paint===blue?3:0,channel:true,paint,f,type,off,station:z};
 chBlocks.push(b);return b
}
// The low west frontage is not a continuous apartment podium. There is
// open ground between the blue gate and the corrugated shuttered bays.
for(const [z,o,w,d,c,f,t]of [
 [2350.6,-25.3,29.2,8.3,red],[2351.4,-7.8,5.1,8.15,grey,1,'stall'],
 [2362.16,-20.16,29.32,8.95,grey],[2374.8,-24.16,14.42,8.46,slate],
 [2383.7,-21.42,16.94,7.32,red],[2399.24,-20.33,13.28,8.27,red],
 [2412.48,-23.19,15.27,10.87,red,2],[2433.7,-25.36,20.78,8.2,slate],
 [2441.17,-12.23,12.76,6.12,grey,1,'shutters'],[2448.38,-12.06,12.6,7.55,slate,1,'oldShop'],
 [2459.8,-24.88,22.71,8.61,red],[2473.6,-24.15,29.65,8.27,grey],
 [2486.12,-22.53,22.55,7.63,red],[2499.96,-19.36,14.82,6.34,red,1],
 [2511.06,-24.92,17.33,8.12,slate],[2530.53,-25.17,14.26,8.25,red],
 [2544.5,-24.11,18.82,9.69,red],[2554.31,-25,18.21,6.36,grey],
 [2357.68,28.64,10.12,11.4,blue],[2374.96,31.9,17.05,9.44,slate],
 [2395.16,30.38,12.6,6.83,grey],[2404.71,31.52,13.92,7.55,red],
 [2417.03,32.63,15.84,9.77,red,2],[2430.53,32.4,14.2,8.41,red],
 [2445.31,31.17,12.12,8.87,red,2],[2458.31,31.68,13.75,8.62,hip],
 [2474.96,32.86,15.51,7.77,red],[2486.04,31.56,13.25,7.52,red,2],
 [2499.31,32.31,14.52,8.16,red],[2513.86,31.27,12.3,9.46,hip,2],
 [2526.54,32.8,15.55,7.25,slate],[2539.29,31.25,12.64,8.78,hip],
 [2550.83,33.04,15.55,7.8,hip,2]
])add(z,o,w,d,c,f,t);
// Fitted groups of roof ribbons, NOT house or household counts. Each entry
// is a separate visible ridge, gaps on both sides of farm and factory yards
// are deliberate. A blue / dark shed is not used as evidence of a shop.
function row(side,list){
 for(const [z,w,d,c=0,f=1,gap=0]of list){
  const left=side<0,outer=(left?9:24.21)+gap;
  add(z,side*(outer+w*.5),w,d,c,f)
 }
}
row(-1,[
 [2579,19,9,3,1,4],[2597,25,11,1],[2611,18,9,0,1,3],[2623,24,7,0,2,1],
 [2635,17,8,0,1,3],[2647,20,8,1,1,6],[2658,24,8],[2671,21,8,0,2,2],
 [2685,24,9,0,1,3],[2699,22,8,1],[2714,17,7,0,1,3],[2729,16,9,0,1,10],
 [2745,15,8,3,1,8],[2757,18,9,0,1,7],[2770,14,7,1,1,4],[2787,17,9,0,1,3],
 [2821,19,10,1],[2839,23,9,0,1,3],[2854,21,8,0,1,4],[2868,24,9,3],[2882,26,9,0,1,2],
 [2895,24,10],[2907,25,8,0,1,1],[2920,22,9,0,2,4],[2934,20,7,3,1,6],
 [2949,25,10,4,1,2],[2964,21,10,1],[2979,25,13,3],[2996,22,11,1,1,1],[3010,23,12,3,1,3],
 [3029,19,12,1,1,1],[3050,17,8,0,1,6],[3062,21,9,1,1,5],[3077,21,10,0,1,2],
 [3092,24,9,1,1,3],[3105,19,9,0,1,3],[3118,21,8,3],[3131,17,7,0,1,4],
 [3146,24,8,0,1,2],[3159,22,10,2,1,4],[3175,16,8,0,1,6],[3189,19,10,3,1,2],
 [3202,16,8,1,1,3],[3215,20,9,1,1,1],[3229,16,7,3,1,4],[3244,20,9,0,1,3],
 [3260,15,8,4,1,9],
 [3302,20,9,3,2,1],[3315,24,9,1],[3328,27,8,0],[3340,21,8,2,1,2],[3355,24,9,1,1,4],
 [3368,26,8,0],[3379,23,8,0,2,2],[3391,17,8,1,1,3],[3406,19,8,0,1,6],[3423,17,10,3,1,2],
 [3437,13,8,0,1,6],[3455,16,9,2,1,5],[3470,21,8,1],[3483,18,7,0,1,3],[3499,17,10,4,1,4],
 [3542,20,7,0,1,3],[3555,18,9,3,1,2],[3570,19,8,0,1,1],[3586,14,9,0,1,7],
 [3603,14,7,1,1,11],[3619,17,8,0,1,7],[3631,13,8,1,1,5],[3647,19,9,3,1,5],
 [3664,22,8,0,1,3],[3676,19,9,1],[3690,22,8,3],[3706,18,9,0,1,4],
 [3720,22,8,3,1,3],[3736,15,9,4,1,5]
]);
row(1,[
 [2575.54,15,11.42,0,2],[2590,15,8,0,2,1],[2605,12,9,0],[2618,19,9,1],[2630,13,8,3],
 [2642,14,9,0],[2655,13,8,0,1,1],[2667,14,8,0,2],[2682,12,9,1],[2697,24,12,2,1,1],
 [2711,14,8,3],[2723,12,9,0],[2737,14,9,0,2,1],[2751,10,10,0],[2762,13,8,1],
 [2774,12,8,4],[2788,15,8,0,1,1],
 [2820,14,8,0],[2834,14,8,0,2],[2847,13,8,3],[2861,12,7,0],[2877,12,8,1,1,1],
 [2891,12,8,0],[2908,13,9,4],[2926,13,8,0],[2941,12,8,3],[2956,16,9,3],[2968,15,9,1,1,1],
 [2987,12,8,0],[3004,13,9,3],[3027,12,9,0,1,1],[3044,12,7,0,1,2],[3061,13,8,1],
 [3077,16,9,0],[3094,12,7,3,1,1],[3109,13,9,4],[3125,14,7,0],[3139,14,9,3],
 [3153,12,8,0,1,1],[3167,13,7,0],[3183,12,8,4],[3197,13,9,3],[3210,12,8,0],
 [3226,13,8,0],[3240,12,7,3],[3253,15,8,0],[3264,11,6,1],
 [3302,12,8,2],[3315,13,8,1],[3328,11,9,3],[3341,12,8,0],[3355,13,8,0],
 [3370,12,8,1],[3386,13,8,0,1,1],[3401,15,8,0],[3418,12,9,3],[3434,11,7,0],
 [3448,12,8,0],[3462,13,8,3],[3476,12,8,0],[3489,18,8,1],[3502,13,8,0],
 [3535,14,9,0],[3553,12,8,3],[3570,13,9,2],[3587,13,8,0],[3605,14,9,1],
 [3620,13,8,0],[3634,11,9,0],[3649,13,9,3],[3663,11,7,0],[3678,13,7,0],
 [3691,12,9,0],[3708,12,7,3],[3721,13,8,1],[3734,12,8,4]
]);
// Satellite shows the old mills west of the last narrow lane and pitched
// rows on its eastern side. Keep the dogleg and the public approach open.
for(const [z,w,d,c,f]of [[3787,23,10,0],[3801,21,10,3],[3815,26,10,0],[3830,25,11,3],[3845,26,9,0],[3860,22,8,3],[3873,21,10,0],[3887,22,9,1],[3902,21,9,0],[3916,23,9,1],[3929,24,9,0],[3944,22,10,3],[3959,23,10,1],[3974,20,10,0],[3988,21,8,3]])add(z,-9-w/2,w,d,c,f);
for(const [z,w,d,c]of [[3780,32,10,1],[3809,14,8,0],[3824,13,9,3],[3840,13,8,0],[3855,12,8,3],[3873,13,9,0],[3891,16,9,1],[3907,14,9,3],[3922,13,8,1],[3938,14,8,0],[3952,13,9,0],[3968,13,8,0],[3985,12,9,1]])add(z,9+w/2,w,d,c);
chBlocks.push(...fieldRoofs);
// Remove only coarse masks which the visible roof rows replace. Keep
// off-axis factories and the already surveyed Nanxiang East frontage.
export function chReplace(x,z){
 if(fieldReplace(x,z))return true;
 if(z<2340||z>4000||x<1860||x>2040)return false;
 const dx=x-chAt(z).x;
 if(x===1959&&z===3776)return true;
 if(z<3758)return dx> -46&&dx<58&&!(x===1992&&z===3686);
 return dx> -35&&dx<42
}
export function chZone(x,z){
 if(fieldZone(x,z))return true;
 if(x<1855||x>2033||z<2336||z>4010)return false;
 const dx=x-chAt(z).x;
 return dx> -44&&dx<(z>3756?36:z<2407?37:49)
}
// E991 ends on the west bank. In redDeck and redDeckN a van crosses the
// low, unrailed concrete causeway. It is a driveable local entrance only;
// the east end is NOT a through street or another pedestrian stair bridge.
const link=chAt(2562.4,19);
export const chDeck={...link,W:34.8,D:5.42};
export function chWalk(x,z,pad=0){
 if(Math.abs(z-link.z)>4+Math.max(pad,0))return false;
 const a=link.a,X=x-link.x,Z=z-link.z;
 return Math.abs(X*Math.cos(a)+Z*Math.sin(a))<chDeck.W*.5+pad&&Math.abs(Z*Math.cos(a)-X*Math.sin(a))<chDeck.D*.5+pad
}
// Keep the along-deck component when walking obliquely against the water.
// Splitting a blocked step into world X then Z lets a perpendicular approach
// drift sideways indefinitely, even with the stick held exactly straight.
export function chEdgeSlide(x,z,r){
 const c=Math.cos(link.a),s=Math.sin(link.a);
 const v=(z-link.z)*c-(x-link.x)*s;
 const dist=Math.abs(v)-(chDeck.D*.5-r-.00042);
 if(dist<=0)return null;
 return {x:x+s*Math.sign(v)*dist,z:z-c*Math.sign(v)*dist}
}
export const chFootprint={road:'大红线',near:'北段支渠',width:chDeck.D,ends:[-1,1].map(s=>{let q=move(chDeck,s*chDeck.W/2,0);return [q.x,q.z]}),type:'local-access'};

