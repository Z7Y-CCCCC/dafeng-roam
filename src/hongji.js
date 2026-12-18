// Shared survey of the commercial block. No random shop names and no
// fabricated gardens or stalls. Geometry inside the square is interpretive.
import {PI} from './layout.js';
import {box,quad,face,post,plane,strip,poly,oval,beam,ao,mats,material,canvas,grain} from './gfx.js';
import {register} from './town.js';
import {hongjiLanes,hongjiPlaza,courtTrees,zooCorner} from './hongjiPlan.js';
import {arcadePosts,medallion} from './arcadeFront.js';
import {registerWest} from './westGate2016.js';
import {planar,parked,bikeRow} from './streetLife.js';
import {pavementHeight} from './kerbs.js';
import {seeded} from './layout.js';
const bays=[],scooters=[];
const disk=(x,z,r)=>register('trees',{x,z,r},x,z,r+1.63,r+1.63);
function car(x,z,theta,i){
 const a={x,z,theta,i,y:Math.max(.041,pavementHeight(x,z))};bays.push(a);
 for(const u of [-1.28,0,1.28])disk(x+Math.sin(theta)*u,z+Math.cos(theta)*u,.888)
}
function row(x,z,n,a,dy=.92){
 const y=Math.max(.058,pavementHeight(x,z));
 scooters.push({x,z,n,a,y,dy});
 for(let j=0;j<n;j++){
  const t=(j-(n-1)*.5)*dy,X=x+t*Math.cos(a),Z=z-t*Math.sin(a);
  for(let f of [-.373,.356])disk(X+Math.sin(a)*f,Z+Math.cos(a)*f,.327)
 }
}
export function initArcades(entry){
 entry(2788,741).arcades=true;
 registerWest(entry);
 // Kerbside parking is visible in the panoramas. These are not surveyed cars;
 // leave pedestrian gates and the route across the two bridges completely open.
 for(let [i,x]of [2664.5,2667.31,2672.92,2681.34,2684.15,2692.57].entries())car(x,805.32,.021,[0,2,9,4,5,3][i]);
 for(let [i,x]of [2732.9,2738.56,2741.39,2751.76,2754.59,2763.08,2775.34].entries())car(x,808.75,.016,[10,0,8,2,3,6,4][i]);
 for(let [i,x]of [2736.81,2762.24,2773.24,2800.81,2813.62,2845.47,2852.28].entries()){
  car(x,824.46+.01026*(x-2706.6),PI/2-.009,[0,2,3,7,4,10,9][i])
 }
 row(2810.16,811.29,5,PI);row(2851.8,812.15,4,PI-.066);row(2654.42,642.364,5,-PI/2);row(2654.45,655.15,4,-PI/2);
 const {cx,cz,r}=zooCorner;
 for(let j=0;j<5;j++){const a=-1.25+j*.258;disk(cx+Math.sin(a)*(r+2.316),cz+Math.cos(a)*(r+2.316),.313)}
 // Small guard booth at the west edge of the driveway in the 2022 view.
 for(let j=-1;j<=1;j++)disk(2784.02+j*.77,809.11,.796);
 for(const [x,z,end]of arcadePosts())disk(x,z,end?.39:.222);
 for(let [i,[x,z,h,u]]of courtTrees.entries()){
  const o={x,z,h,u,a:i*1.937,color:['#d6e3bb','#bfd196','#e2e9b8'][i%3],park:false,r:.168};
  entry(x,z).trees.push(o);register('trees',o,x,z,1.82,1.82)
 }
}
function booth(){
 const x=2784.02,z=809.11;
 box(x,.427,z,2.894,.841,1.797,'#848889');
 for(let a of [0,PI/2,PI,-PI/2]){
  const depth=Math.abs(Math.cos(a))>.5?.901:1.449,L=depth>1?1.807:2.891;
  const p=planar(x+Math.sin(a)*depth,z+Math.cos(a)*depth,a);
  p.F(0,1.694,.008,L,1.622,'#9caeb6','screenGlass');
  for(let u of [-L/2,0,L/2])p.B(u,1.303,.023,.083,2.546,.092,'#b5b6b3');
  p.B(0,.87,.047,L,.114,.109,'#d0cec8')
 }
 box(x,2.537,z,3.051,.175,2.014,'#484e50');box(x,2.683,z,3.299,.157,2.23,'#c3c5bc')
}
function shoppingPaving(){
 // A continuous stone surface, with narrow channel drains at side lanes.
 for(const [x,z,w,d]of [[2763.7,716.01,224.85,151.94],[2758.9,800.13,210.78,23.98],[2898.35,802.97,21.816,23.31],[2788.72,789.37,17.37,49.45],[2805.33,589.57,72.73,105.22]]){
  plane(x,.0087,z,w,d,'#d1c7b9','walk',4.06)
 }
 poly(hongjiPlaza,.0282,'#d9d1bf','plaza',4.23);
 for(let [i,[w,pts]] of hongjiLanes.entries())for(let j=1;j<pts.length;j++){
  const [x,z]=pts[j-1],[X,Z]=pts[j],a=Math.atan2(Z-z,X-x);
  const x0=Math.min(x,X),H=.031+i*.00028+j*.00005;
  strip(x,z,X,Z,w+.332,'#b9ab99','plaza',H,4.33);
  strip(x,z,X,Z,w-.191,'#d6c9b9','plaza',H+.001,3.82);
  if(j>1)oval(x,H-.00017,z,w*.473,w*.473,'#d5cab9','plaza',13,3.8);
  for(let s of [-1,1]){
   const dx=Math.sin(a)*s*(w*.5-.316),dz=-Math.cos(a)*s*(w*.5-.316);
   strip(x+dx,z+dz,X+dx,Z+dz,.129,'#948574','slate',H+.002,1.11)
  }
 }
 medallion();
 // End the contrasting central paving at the kerb, not in the vehicle lanes.
 plane(2790.28,.041,810.42,12.58,5.281,'#bbb5a9','plaza',4.345);
 for(let j=0;j<9;j++)plane(2790.1,.047,810.162-j*5.075,7.286,.172,'#999184','slate',1.64);
 for(let [x,z,w]of [[2667,808.8,19.1],[2688.09,808.8,11.25],[2737.55,812.154,14.06],[2760.14,812.42,25.14]]){
  plane(x,.047,z,w,.087,'#ebede3','linePaint');
  let count=Math.round(w/2.802);
  for(let i=0;i<=count;i++)plane(x-w*.5+w*i/count,.047,z-2.53,.091,5.03,'#ebebe1','linePaint')
 }
}
export function drawArcades(detail){
 if(!detail){
  shoppingPaving();booth();
  for(let {x,z,theta,i} of bays)parked(x,z,theta,i,{street:.017},false);
 }else{
  for(let {x,z,n,a,y,dy}of scooters)bikeRow(null,x,z,n,a,dy,y);
  for(let {x,z}of scooters){
   if(z<720)continue;
   for(let s of [-1,1]){
    const X=x+s*1.63,Z=z+1.25;
    for(let h of [-1,1])post(X+.785*h,Z,.041,.489,.041,'#acac96','fine',6);
    beam([X-.785,.529,Z],[X+.785,.529,Z],.041,.041,'#e0d4bc','fine',6)
   }
  }
 }
}
