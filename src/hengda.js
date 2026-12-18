import {alignedCrowns} from './residentialCanopy.js';
import {box,post,plane,strip,ao,oval,sign,seeded,PI,labelFace} from './siteKit.js';
import {compoundFronts} from './civicPlaces.js';
import {homePaint} from './homePaint.js';
import {homeBlock} from './homeBlocks.js';
import {lanes,houses,estateStops,estatePaths,westAxis,byNumber,eastWay,westWay,gardenWay,buildingView} from './homePlan.js';
import {busStops,southernBridge} from './homeGarden.js';
const road='#d4d4d0',pearl='#f0e9db',stripe='#e0bd59',paver='#dbdbce';
function compoundRoad(w,path,i){
 // Draw each measured break and the actual bend into the western court.
 // Narrow speed markings stop short of crossings and doorway forecourts.
 const Y=.074+i*.0004;
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[u,v]=path[j],d=Math.hypot(u-x,v-z),a=(u-x)/d,b=(v-z)/d;
  strip(x-a*.138,z-b*.138,u+a*.138,v+b*.138,w,road,'street',Y,5.47);
  if(j<path.length-1)oval(u,Y-.001,v,w*.504,w*.504,road,'street',19,5.47);
  if(!(i===0&&j===1)&&(i<3&&d>14.9||i>=3&&d>26))for(let s of [-1,1]){
   const off=s*(w*.5-.293),m=i<2?4.89:3.951;
   strip(x+m*a-b*off,z+m*b+a*off,u-m*a-b*off,v-m*b+a*off,.082,stripe,'base',.103)
  }
 }
}
// The separately mapped block beside the western forecourt has a stone
// grid, a two-storey shop podium and repeated projecting ornaments. The
// street panorama supplies colours and rhythm; upper floor count is estimated.
function cornerHouse(k){
 const x=177.32,z=-17.574,w=59.1,d=27.33,h=28.36,f=z+d/2;
 k.solid(x,h*.5,z,w,h,d,'#b8a990','hdStone',4.38);
 box(x,h+.197,z,w+.569,.451,d+.617,'#968a78');
 box(x,h+.443,z,w+.727,.123,d+.826,'#d5c6a7');
 const unit=w/18;
 for(let j=0;j<18;j++){
  const u=x+(j-8.5)*unit;
  labelFace('shoprow',(j*7+1)%31,u,1.6,f+.047,unit-.06,3.183);
  box(u,3.867,f+.214,unit+.013,1.462,.452,'#514942');
  box(u,4.63,f+.32,unit+.018,.147,.879,'#6a6258');
  // Sign colours are visible, but the faded lettering is not legible.
  if(u>171.58&&u<179.9){
   box(u,3.742,f+.517,unit+.08,1.439,.387,'#6f862e');
   box(u,3.116,f+.722,unit+.08,.236,.066,'#a87931')
  }
  const v=u-unit*.5;
  box(v,15.728,f+.17,.193,24.849,.41,'#a08a71');
  box(u,16.234,f+.087,unit-.201,23.244,.194,'#54504b');
  for(let i=0;i<7;i++){
   const y=5.771+3.225*i;
   const shaft=j%6===2||j%6===5,style=shaft?2:(j*5+i*3)%8;
   if(shaft){
    box(u,y+.223,f+.264,2.114,2.753,.271,'#383937');
    for(let n=-3;n<=3;n++)box(u,y+.25+n*.321,f+.408,2.043,.062,.068,'#5f5c54')
   }else{
    labelFace('hdPane',style,u,y+.11,f+.211,2.79,2.17);
    box(u,y+.098,f+.238,.068,2.127,.081,'#282929');
    box(u,y+.477,f+.232,2.826,.066,.092,'#3c3934');
    box(u,y-1.017,f+.243,2.855,.087,.116,'#4c4741')
   }
   // Fluted pale mullion ornaments above the two-storey commercial base.
   if(i>=2){
    const a=u+(shaft?0:(j%2?.818:-.838)),b=y-.837;
    box(a,b,f+.37,.398,1.184,.461,'#b7a589');
    for(let j=-1;j<=1;j++)box(a+.122*j,b,f+.616,.059,1.073,.045,'#e4d9c5');
    for(let s of [-1,1])box(a,b+.604*s,f+.388,.462,.117,.493,'#cbbc9e')
   }
  }
 }
 for(let j=0;j<=6;j++){
  const u=x+(j-3)*unit*3;
  box(u,16.48,f+.395,.771,23.692,.863,'#b5a381','hdStone',3.855);
  box(u,28.437,f+.356,.96,.382,.972,'#caba98');
  box(u,2.074,f+.224,.46,4.132,.458,'#5d5549')
 }
 for(let dir of [-1,1]){
  let X=x+dir*w*.5;
  for(let i=0;i<7;i++)for(let j=-3;j<=3;j++){
   const t=z+j*3.574;
   labelFace('hdPane',7+(i*5+j+5)%8,X+.072*dir,5.749+i*3.227,t,2.299,1.941,dir*PI/2)
  }
  for(let j=-4;j<=4;j++)box(X+.137*dir,15.867,z+3.024*j,.33,24.837,.426,'#a49279')
 }
 for(let j=-7;j<=7;j++)for(let i=0;i<7;i++)labelFace('hdPane',4+(i+j+8)%11,x+j*3.765,5.927+i*3.223,z-d*.5-.071,2.395,1.753,PI)
}

function forecourt(k){
 plane(82.9,.014,-109.486,279,237.971,'#e2e1dc','walk',5.39);
 plane(82.9,.018,-252.07,279,4.26,'#dddcd7','walk',5.41);
 plane(82.9,.059,.529,279,17.63,paver,'walk',4.17);
 for(const [x,w]of [[-30,48],[70.68,130.014],[182.651,77.551]]){
  plane(x,.063,2.052,w,2.771,'#e3e3d7','plaza',4.697);
  plane(x,.066,2.67,w,.343,'#f3d793','walk',3.08)
 }
 // Paving visible between the straight rail and the slightly skewed street.
 // It sits below the rendered, sloped kerb and never covers the crossing.
 plane(82.9,.039,-252.097,279,4.197,'#e1d5c8','rustPavers',2.82);
 for(const [x,s]of [[-56.117,1],[222.09,-1]]){
  plane(x+s*1.458,.049,-116.16,2.914,222.13,'#dcd8d1','plaza',5.318);
  k.solid(x,.794,-112.196,.273,1.594,234.28,'#d1cabd','hdStone',4.29,false);
  k.wall(x,-112.196,.273,234.28,1.6995,-.01,'stone');
  box(x,1.635,-112.12,.407,.129,234.339,'#e1dbd1')
 }
 estatePaths.forEach(([w,p],i)=>compoundRoad(w,p,i));
 // A paved strip at the southern fence, but no imaginary vehicle exit on the east.
 for(let [x,w] of [[46.72,203.82],[191.294,60.83]]){
  plane(x,.065,-221.8,w,3.08,pearl,'walk',4.235);
 }
 // Second approach off Huanghai East Rd, aligned with the offset southern bridge.
 for(let s of [-1,1]){
  let x=137.52+4.41*s;
  k.solid(x,1.14,-4.47,.663,2.283,.696,'#d5cfbe','hdStone',2.1);
  box(x,2.34,-4.47,.78,.17,.81,'#6c7271');
  box(x,1.923,-4.097,.509,.25,.065,'#ffecab','litDecor')
 }
 // The neighbouring unnumbered *commercial* block by the north-west return.
 // A distinct CBRA roof group at (2881,948); not a guessed 25th residence.
 cornerHouse(k)
}
// Unknown areas use a neutral walkable ground, not a claim of paving or
// lawn. Model separately only what the new public overhead view can resolve.
function porchApproach(b){
 const {x,z,w,d,row,n}=b;if(!row)return;
 const front=z+d*.5,prev=b.access;
 for(let j=0;j<n;j++){
  const U=x+(j+.5)*w/n-w*.5;
  plane(U,.068,(front+prev)*.5,3.748,Math.abs(front-prev)+.818,pearl,'plaza',4.225)
 }
}
export function buildHengda(k){
 homePaint();forecourt(k);compoundFronts(k);southernBridge(k);busStops(k);
 // gh16, e21 and portViewE/W: an open entrance between two shop returns,
 // not a gateway building. Keep the named place, not the imaginary portal.
 k.name('恒达世纪新城 · 北门',0,-4.7,31,26);
 houses.forEach((b,i)=>{homeBlock(k,b,i);porchApproach(b)});

 Object.assign(k.s,{houses,estatePaths,eastWay,westWay,gardenWay,westAxis,buildingStops:houses.map(b=>buildingView(k.s,b)).sort((a,b)=>a.building-b.building)});
 alignedCrowns(k);
 k.name('恒达世纪新城 · 东侧主路',1,-103,10.285,160.12);
 k.name('恒达世纪新城 · 西院',180,-120.5,81.911,185.9);
 k.name('恒达世纪新城 · 南门公交站',westAxis-13.2,-252.52,23.66,6.198);
 for(let [name,x,z,a,p]of estateStops)k.mark(name,x,z,a,p)
}
