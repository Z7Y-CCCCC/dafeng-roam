// Public-space registration: research/civic/campusCheck/. Everything in this
// file except bounds is projected in north-up metres from each street opening.
// Room labels and the walkable interior are illustrative, not a floor survey.
export const schoolBounds={
 xf:[3575,40,0,-64,-196,64,10],
 jf:[1970,269,90,-120,-157,111,9]
};
export function schoolPlace(p){
 const b=schoolBounds[p[0]];return b?[...p.slice(0,4),...b]:p
}
export function replaceSchoolRoof(x,z){
 return (x===3520&&z===-124)||(x===1904&&z===172)
}
// The west/south field is narrower than the Jin Feng street frontage.
// Cut out the SE corner, including the verified shops on the next block.
export const juniorNotch=(x,z)=>Math.min(x-1871.5,z-352);
export const schoolSites={
 jf:{
  outline:[[-156.5,-110],[-1,-110],[-1,83],[-98.5,83],[-98.5,119],[-156.5,119]],
  wings:[[-109,-53],[-109,-85]],
  paths:[[-54.5,1.1,108.8,10.4],[-94.6,-47,8.1,104],[-126.3,-44.74,54.7,6.2],[-127.1,-76.43,55.54,6.42],[-59.2,-81.23,65,15.7],[-101.3,57.6,4.61,116.8]],
  blocks:[[-55,-97,65.1,11.4,4],[-54,-66.7,64.3,10.9,4],[-64,-38.9,34.2,10.9,3],[-64,-16.1,34.2,10.13,3],[-64.9,20.5,60.15,9.8,2],[-63.5,54.3,55.1,13.2,3]],
  field:{x:-129.81,z:58.1,horizontal:false,r:21.94,l:35.61,border:5.56,lanes:5},
  courts:[[-146.6,-21.43],[-129.7,-21.43],[-112.8,-21.43]],
  courtScale:.96,trees:[[-89,-20],[-90,-33],[-88,-53],[-89,-71],[-117,-70],[-140,-39],[-120,-39],[-147,-39],[-33,-16],[-39,-16],[-26,11],[-52,11],[-75,11],[-95,22],[-95,44],[-95,68]],
  stops:[['校园',-24,1.33,-1.551,.044],['内院',-128.4,-73.6,-.31,.135],['运动场',-129.4,5.9,3.133,.043],['篮球场',-102.55,-20.63,-1.591,.047]],
  labels:['教学楼','科技楼']
 },
 xf:{
  outline:[[-63.2,-195],[63.2,-195],[63.2,0],[-63.2,0]],
  wings:[[-11.4,-41.2],[-8.6,-116.21]],
  paths:[[1.2,-71.1,8.8,139.7],[-24,-35.59,60.1,5.8],[-23.3,-110.2,61.4,6.1],[-58.93,-85.3,4.36,106.1],[23.1,-89.7,44,8.1],[-26.4,-65,52,6.2],[58.94,-83.13,4.61,99.2]],
  blocks:[[-31.8,-82.8,36.6,10.45,3],[-53.33,-82.8,7.42,42,3],[50.71,-77.8,10.92,82.5,4],[25.55,-41.75,37.1,11.26,4],[25.61,-70.76,36.67,10.53,3],[26.43,-106,35.79,11.3,3]],
  field:{x:-1.52,z:-163.9,horizontal:true,r:22.73,l:21.9,border:5.71,lanes:5},
  courts:[[53.72,-163.7]],courtScale:.945,
  trees:[[-43,-16],[-39,-26],[-35,-18],[-29,-13],[-24,-23],[-19,-16],[-16,-28],[-43,-59],[-34,-59],[-24,-59],[-37,-95],[-28,-95],[-17,-95],[16,-51],[22,-51],[37,-54],[37,-96],[26,-96],[15,-96]],
  stops:[['校园',.49,-11.8,-.48,.145],['内院',-19.54,-65.16,-.35,.142],['运动场',-37.42,-164.57,1.573,.027],['篮球场',48.43,-147.44,.33,.071]],
  labels:['逸夫楼','致远楼']
 }
};
export function fieldDistance(field,x,z){
 const {x:X,z:Z,l,horizontal}=field;
 const a=Math.abs(x-X),b=Math.abs(z-Z);
 return Math.hypot(horizontal?b:a,Math.max(0,(horizontal?a:b)-l))
}
export const fzCourts=[-324.8,-307.6,-290.4,-273.2,-256,-231.4,-215.8,-200.2,-184.6].map(x=>[x,-171.74,.845]);
export const fzTrack={x:-291,z:-83.1,r:33.3,l:31.86,lanes:8,width:1.17};
export const fzRacket=[-228.9,-28.38,17.52,26.34];
export const fzApron=[-206.95,-55.3,56.68,26.5];
export const fzTrackBase=[fzTrack.x,fzTrack.z,94,155];
const within=(x,z,[X,Z,W,D])=>Math.abs(x-X)<=W*.5&&Math.abs(z-Z)<=D*.5;
export function sportZone(x,z){
 if(x< -175&&z> -187&&z< -157&&x> -335)return '篮球场';
 if(within(x,z,fzRacket))return '网球场';
 if(x< -238&&z>= -157)return '田径场';
 return null
}
// null: outside these surfaces; let the ordinary path/grass test decide.
export function sportGrass(x,z){
 if(within(x,z,fzTrackBase))return Math.abs(x-fzTrack.x)<31.96&&Math.abs(z-fzTrack.z)<48.6;
 if(within(x,z,fzRacket)||within(x,z,fzApron)||x< -180&&x> -237&&z> -77&&z< -61)return false;
 if(z> -187&&z< -157&&fzCourts.some(([u,v,r])=>Math.abs(x-u)<7.5*r+1.19&&Math.abs(z-v)<14*r+1.815))return false;
 return null
}
