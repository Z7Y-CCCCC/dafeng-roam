// Chainage runs from south to north for all three streets. The two sides
// have different breaks, particularly at the west gate of the cultural hall.
// Ranges are inferred from the overhead views compared against fixed points
// on the ground; not engineering measurements. See research/civic/waterSport.
export const waterSportLaneEdges=[];
function strips(index,side,ranges){
 for(const [start,end]of ranges)waterSportLaneEdges.push({index,start,end,side,inner:4.34,outer:5.83})
}
strips(1057, 1,[[21.4,47.2],[57.8,88.8],[98.3,119.4],[158.2,165.9],[180.7,212.6],[219.1,249.3]]);
strips(1057,-1,[[21.1,47.6],[59.3,88.8],[99.8,129.4],[138.8,171.1],[179,209.4],[219.6,250.5]]);
strips(1268, 1,[[1.9,29.2]]);
strips(1268,-1,[[1.5,28.8]]);
strips(1018, 1,[[3.2,34.9],[46.9,78.4],[89.8,121.3],[130.8,161.8],[171.9,201.7],[212.3,242.9],[269.7,281.4],[294,305.4]]);
strips(1018,-1,[[7.2,37.6],[48.3,74.9],[84.6,116.7],[125.7,156.2],[165.6,197.8],[207.8,239.3],[249.6,281.1],[291.5,305.7]]);

// Same orientation as the centre lines in district.json, x=east/z=south.
// Local x runs along the facade; local z is positive towards the viewer.
const lines={
 1018:[-3573.2,3196,-3664.4,2883.7],1268:[-3564.6,3226.6,-3573.2,3196],
 1057:[-3489.5,3489.5,-3564.6,3226.6],1048:[-3076.3,2989.8,-3001.6,3241.2],
 1051:[-3489.5,3489.5,-3001.6,3241.2]
};
export function sportStreet(i,t,d=0){
 const [x,z,X,Z]=lines[i],a=Math.atan2(Z-z,X-x),u=Math.cos(a),v=Math.sin(a);
 return {x:x+u*t-v*d,z:z+v*t+u*d,a:a+(d<0?0:Math.PI)}
}
export function sportPoint(o,u,v){
 const c=Math.cos(o.a),s=Math.sin(o.a);
 return [o.x+u*c-v*s,o.z+v*c+u*s]
}
export function sportRect(o,w,d,h){
 const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>sportPoint(o,u*w/2,v*d/2));
 const C=Math.abs(Math.cos(o.a)),S=Math.abs(Math.sin(o.a));
 return {...o,W:w,D:d,w:w*C+d*S,d:d*C+w*S,h,outline}
}
const displaced=new Set([
 // Main hall, adjoining hall and two straightened ticket blocks.
 [-3401,3374],[-3259,3310],[-3425,3422],[-3432,3432],[-3371,3326],
 [-3236,3259],[-3490,3382],[-3288,3362],[-3329,3310],[-3476,3438],
 [-3324,3372],[-3231,3251],[-3482,3410],[-3440,3442],[-3361,3311],
 [-3295,3372],[-3476,3372],
 // Lower orange return, its parking shelter and the east court perimeter.
 [-3425,3248],[-3411,3282],[-3440,3211],[-3518,3276],[-3505,3310],
 [-3120,3235],[-3184,3226],[-3170,3269],[-3165,3180],[-3162,3296],
 [-3102,3189],[-3161,3219],[-3188,3306],[-3124,3282],[-3096,3181],
 // Unfinished front and both rows of residential shells north of the water.
 [-3679,2984],[-3734,2998],[-3780,3008],[-3765,3212],[-3668,3134],
 [-3654,3169],[-3750,3259],[-3585,3015],[-3775,3171],[-3728,3149],
 [-3695,3234],[-3648,3212]
].map(([x,z])=>10000*x+z));
export const waterSportReplaced=(x,z)=>x>=-3780&&x<=-3096&&z>=2984&&z<=3442&&displaced.has(10000*x+z);
export const waterSportBlocks=[],waterSportApproaches=[
 [1057,137.64,14.42],[1018,82.16,4.02],[1048,111.4,6.32]
].map(([index,t,r])=>{const {x,z}=sportStreet(index,t);return {x,z,r}});
const C=-.47083;
function add(type,p,w,d,h,opt){
 const b={i:46150+waterSportBlocks.length,waterSport:true,k:0,type,...sportRect(p,w,d,h),...opt};
 waterSportBlocks.push(b);return b
}
function wing(type,x,z,w,d,h,a=C,opt){return add(type,{x,z,a},w,d,h,opt)}
// The two roof spans follow the southern road, not the north-south entrance.
wing('hall',-3412.43,3366.86,138.84,80.73,21.77);
wing('hall2',-3278.88,3298.09,136.32,82.56,21.36);
add('check',sportStreet(1057,75.04,21.34),32.9,9.38,5.34);
add('ticket',sportStreet(1057,42.12,21.36),32.8,8.31,4.12);
add('lobby',sportStreet(1057,108.53,21.38),33.92,8.26,4.13);
wing('utility',-3540.98,3225.91,18.22,8.38,5.18);
wing('return',-3450.146,3249.4,12.72,86.21,13.87);
wing('eastarm',-3442.06,3210.77,36.42,14.89,12.64);
wing('eastarm',-3423.71,3246.39,36.42,15.03,14.96);
wing('corner',-3408.13,3283.99,33.28,16.28,15.11,.076);
// Eastern L wraps a separate open forecourt, not another fully built roof.
wing('courtWest',-3176.76,3270.03,13.52,51.46,12.8,-.363);
wing('courtNorth',-3151.3,3195.85,91.16,14.32,11.84,-.487);
wing('eastCabin',-3080.68,3142.44,11.21,29.01,4.26,.082);
wing('eastBooth',-3066.13,3107.71,6.73,5.36,3.11,-.294);
wing('store',-3208.39,3060.89,32.45,8.51,4.25);
wing('store',-3141.36,3029.7,23.62,8.42,4.19);
// Three independent, staggered pitches, oriented almost due geographic
// north. Do not rotate them onto the long axis of the conference halls.
export const waterSportPitches=[
 [-3349.32,3200.91,73.12,106.1],[-3227.88,3139.97,73.37,105.76],[-3146.19,3104.58,73.1,106.47]
].map(([x,z,W,D])=>({x,z,W,D,a:.0825}));
// This is a sports surface, not the surrounding park. Keep generated tree
// trunks and their collision cylinders outside each rotated net line.
const pc=Math.cos(.0825),ps=Math.sin(.0825);
export function waterSportZone(x,z){
 if(x< -3395||x> -3099||z<3044||z>3261)return false;
 for(const p of waterSportPitches){
  const dx=x-p.x,dz=z-p.z;
  if(Math.abs(dx*pc+dz*ps)<p.W/2+2.5&&Math.abs(dz*pc-dx*ps)<p.D/2+2.5)return true
 }
 return false
}

// The low street frontage is separated from the tall unglazed blocks by
// the unfinished podium; its single square turret lines up with the gap.
add('stoneFront',sportStreet(1018,69.24,-26.57),109.36,13.61,9.47);
add('podium',sportStreet(1018,150.49,-26.72),51.52,13.83,4.68);
for(const [t,d,w,deep,h]of [
 [232,-58.8,56.82,18.23,72.7],[235.5,-123.73,68.26,18.86,74.16],
 [239.32,-190.68,54.47,19.1,69.62],[161.98,-63.5,45.48,16.02,34.61],
 [164.65,-118.42,43.89,15.97,35.42],[166.88,-171.41,43.97,16.64,35.07]
]){
 const p=sportStreet(1018,t,d);p.a=-.268;
 add('tower',p,w,deep,h)
}
// The masonry villas alongside the water have a steeper angle than the
// inner rows. Bare openings and concrete mansards follow the photos.
for(const [x,z,a,w]of [
 [-3648.55,3209.94,-.465,41.68],[-3696.73,3233.65,-.467,40.3],[-3749.51,3258.81,-.459,41.71],
 [-3654.4,3169.41,-.304,36.74],[-3765.2,3211.61,-.306,37.48],
 [-3667.81,3133.55,-.318,37.46],[-3727.76,3149.75,-.314,36.61],[-3775.44,3171.63,-.319,37.7],
 [-3684.29,3091.22,-.254,37.1],[-3735.6,3107.88,-.263,36.85],[-3788.44,3121.73,-.267,36.51]
])wing('villa',x,z,w,15.65,10.36,a);
