// Local game coordinates: x east, z south. Origin at the central entrance.
// Dimensions are intentionally approximate. This is scenery, not a survey.
import {sportZone} from './schoolPlan.js';
import {addLedge} from './climb.js';
export const TAU=Math.PI*2, PI=Math.PI;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export const D2R=PI/180;
export function seeded(n=4193){
 const next=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 next.reset=v=>{n=v>>>0};next.read=()=>n;return next
}
export const rand=seeded(1938);
export const between=(a,b)=>mix(a,b,rand());
export const choose=a=>a[Math.floor(rand()*a.length)];
export function inPoly(x,z,poly){
 let c=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [u,v]=poly[i],[p,q]=poly[j];
  if((v>z)!=(q>z)&&x<(p-u)*(z-v)/(q-v)+u)c=!c;
 }
 return c;
}
export const pools=[
 [[-159,-17],[-149,-10],[-115,-8],[-84,-9],[-56,-12],[-43,-18],[-35,-29],[-36,-39],[-41,-46],[-53,-51],[-61,-62],[-71,-65],[-83,-62],[-94,-65],[-111,-64],[-125,-60],[-138,-70],[-155,-70],[-161,-58],[-163,-33]],
 [[-155,-86],[-134,-86],[-127,-106],[-127,-150],[-131,-177],[-139,-185],[-154,-184],[-158,-159],[-155,-130]],
 [[-153,-200],[-137,-199],[-125,-211],[-119,-237],[-125,-245],[-146,-227]],
 [[-112,-336],[-87,-329],[-61,-323],[-43,-329],[-30,-336],[-15,-341],[2,-338],[19,-323],[42,-319],[68,-324],[86,-338],[89,-359],[83,-372],[54,-371],[30,-364],[9,-366],[-12,-373],[-36,-374],[-58,-364],[-82,-366],[-103,-362],[-115,-350]],
];
export const campus={x0:-361,x1:122,z0:-388,z1:0};
export const points=[
 {id:'gate',name:'南门',x:12.1,z:16.7,yaw:-.158,pitch:.055,pin:[0,0],key:'1'},
 {id:'square',name:'明德广场',x:-9,z:-54,yaw:.135,pitch:.092,pin:[0,-83],key:'2'},
 {id:'hongde',name:'弘德楼',x:28.3,z:-103.4,yaw:.62,pitch:.319,pin:[61,-130],key:'3'},
 {id:'water',name:'湖畔步道',x:-115.5,z:-6.6,yaw:1.054,pitch:.018,pin:[-83,-37],key:'4'},
 {id:'yard',name:'教学区',x:7,z:-193.6,yaw:-.40,pitch:.119,pin:[0,-201],key:'5'},
 {id:'stadium',name:'田径场',x:-249.1,z:-45,yaw:-.52,pitch:.017,pin:[-286,-85],key:'6'},
 {id:'gym',name:'体艺馆',x:-205.58,z:-56.35,yaw:-.12,pitch:.183,pin:[-208,-105],key:'7'},
 {id:'garden',name:'北园',x:8.6,z:-317.5,yaw:-.52,pitch:.027,pin:[4,-343],key:'8'},
 {id:'living',name:'生活区',x:-255.5,z:-225.7,yaw:-1.93,pitch:.124,pin:[-241,-258],key:'9'},
 {id:'hall',name:'明德楼',x:-2.8,z:-134.2,yaw:Math.PI+.035,pitch:-.08,pin:[0,-147],key:'0',level:4.04},
 {id:'classroom',name:'教室',x:66.94,z:-124.56,yaw:1.48,pitch:-.073,pin:[72,-126],key:'C'},
 {id:'court',name:'教学内院',x:49.85,z:-264.22,yaw:1.61,pitch:.123,pin:[63,-263],key:'G'},
];
export const area=(x,z)=>{
 if(x>66.32&&x<78.43&&z>-131.24&&z<-119.97)return '教室';
 if(Math.abs(x)>35.65&&Math.abs(x)<92.05&&z>-278.5&&z< -247.42)return '教学内院';
 if(z>-10&&Math.abs(x)<40)return '南门';
 if(z<-305&&x>-170)return '北园';
 if(x<-167&&z<-191)return '生活区';
 const sport=sportZone(x,z);if(sport)return sport;
 if(x<-173)return '体艺馆';
 if(x<-119&&z<-80)return '林荫道';
 if(x<-30&&z>-79)return '湖畔步道';
 if(z<-162)return '教学区';
 if(z<-121&&Math.abs(x)<31.6)return '明德楼';
 if(z<-99&&x>26)return '弘德楼';
 if(z<-96&&x<-32)return '教学区';
 if(x>44&&z>-102)return '东园';
 if(z>-49)return '迎宾大道';
 return '明德广场';
};
export const streets=[
 [-116,-78,211,8],[-170,-198,9,353],[-117,-193,9,352],[101,-193,8,354],
 [-114,-191,430,9],[-65,-300,326,8],[-266,-369,171,8],
 [-271,-191,139,8],[-177,-12.6,134,5.1],[-271,-343,9,46],[-339,-191,7,356],
 [0,-180,14,222],[-70,-151,78,6],[71,-151,78,6],
 [0,-244,225,7],[0,-290,221,7],[-210,-329,152,8],[-211,-279,76,6],
 [-130,-14,7,10],[56,-24,74,5],[20,-58,149,4],
 [-280,-194,105,6],[-214,-24,8,21],[-211,-244,9,94],
];
export const footprints=[],roads=[],hedges=[],trees=[],mapPolys=[],collisions=[],elevations=[];
export function block(x,z,w,d,top=40,base=-1,grip=null){
 const body={x,z,a:w/2,b:d/2,top,base};
 collisions.push(body);
 if(grip)addLedge(body,grip)
}
export function disk(x,z,r,top=12){
 collisions.push({x,z,r,top,base:-1});
}
export const inBox=(x,z,a,b,w,d,r=0)=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r;
const terrainGrid=new Map(),emptyTiles=[];
// Use the same 8 m neighbourhood for tramps, stairs and multiple floors.
// Populated as each layer is built: a long route no longer scans every tread.
let pavedAt=()=>0;
export const bindPavement=fn=>{pavedAt=fn};
export function groundHeight(x,z,feet=0){
 // Avoid a broad-phase query for each of the thousands of indoor footfalls.
 let h=x>-361&&x<122&&z<.4&&z>-388?0:pavedAt(x,z),sub=-Infinity;
 for(const e of terrainGrid.get(Math.floor(x/8)*1000+Math.floor(z/8))||emptyTiles)
  if(inBox(x,z,e.x,e.z,e.w,e.d)){
   const value=typeof e.h==='function'?e.h(x,z):e.h;
   if(value< -1.35){if(feet< -1.35)sub=Math.max(value,sub);continue}
   if(!e.upper||feet>=value-.55)h=Math.max(h,value)
  }
 // A lower deck is selected by the player's feet, not the XZ footprint
 // alone. Ground pedestrians and the roof of the B1 market never interact.
 return Number.isFinite(sub)?sub:h;
}
export function slope(x,z,w,d,h,upper=false){
 const e={x,z,w,d,h,upper};elevations.push(e);
 for(let j=Math.floor((x-w/2)/8);j<=Math.floor((x+w/2)/8);j++)
  for(let k=Math.floor((z-d/2)/8);k<=Math.floor((z+d/2)/8);k++){
   const id=j*1000+k;if(!terrainGrid.has(id))terrainGrid.set(id,[]);
   terrainGrid.get(id).push(e)
  }
}
