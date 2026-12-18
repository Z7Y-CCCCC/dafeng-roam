// Same control points, anchors and lanes as the 3D builders. The map does
// not invent labels for units or shops. All coordinates supplied to path
// and block are relative to the parent site's rotation and local origin.
import {libOuter,libInner,libApproach,jyRoofs,jyLanes,libSquare,libTrees,libStone,galleryOutline,bookOutline,bookVestibule} from './eastData.js';
import {jyAddedSolids,jyGateShops} from './jinyuFrontPlan.js';
import jyWings from './jinyuWings.json';
export function eastPlan(s,fl,{block,path}){
 if(s.id==='jy'){
  const local=([x,z])=>[x-s.x,z-s.z];
  for(const line of jyLanes)path(line.map(local),'#fffdf3',4.35);
  for(let [x,z,w,d] of jyRoofs)block(x-s.x,z-s.z,w,d,'#d2ab91',.57,'#ab856e');
  for(let [x,z,w,d] of jyWings.north)block(x-s.x,z-s.z,w,d,'#baada1',.06,'#968270');
  for(let [x,w] of jyGateShops)block(x,-7.8,w,15.52,'#8b9e99',.38);
  for(let [x,z,w,d] of jyAddedSolids)block(x,z,w,d,w<1?'#514f48':'#8b9e99',.03);
  for(let a of [-1,1])block(2.4*a,-.24,.86,.79,'#a88954',.13);
  return
 }
 if(s.id!=='lib')return;
 const outline=[...libOuter,...libInner.slice().reverse()];
 path(libSquare,'#f9f3e6',0,true);path(libApproach,'#fff9ec',6.3);
 path([[-19,64],[-30,45],[-35,30],[-39,20]],'#f9f3e6',5.8);
 for(let line of libTrees)path(line,'#a4b597',1.59);
 block(libStone[0],libStone[1],1.8,1.8,'#93806b');
 for(let loop of [galleryOutline,bookOutline,bookVestibule]){
  path(loop,'#ddd6c9',0,true);path(loop,'#9c8a79',.68,true)
 }
 const ellipse=(w,d)=>Array.from({length:32},(_,i)=>[26.4+Math.cos(i*Math.PI/16)*w,-41+Math.sin(i*Math.PI/16)*d]);
 path(ellipse(11.9,17.1),'#fff9ef',2.3,true);
 path(ellipse(6.8,9),'#e1d7c4',0,true);path(ellipse(4.35,6.6),'#a6ad92',0,true);
 path(outline,'#e2d2b9',0,true);path(outline,'#967d61',.77,true);
 path(libInner,'#779b9f',1.1);path(libOuter,'#6f898f',1.17);
 if(fl===2)block(0,-2.94,27.3,5.59,'#f7f1e3');
 block(-9.8,-13.6,3.8,11.24,'#866e59',.19);
 for(let i=0;i<8;i++)block(-9.8,-8.68-i*1.4,3.51,.46,'#eedec6');
 block(0,0,5.6,1.56,'#fff9ea',.18);
 if(fl<=1)block(7.52,-5.27,7.18,1.1,'#b68b58',.2);
 if(fl===3)block(47.6,10.45,13,3.4,'#985c44',.25)
}
