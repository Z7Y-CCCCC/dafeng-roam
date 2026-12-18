// 大新南路 × 健康东路：门槛可步行、骑行；汽车不能从南北支巷直穿。
// Keep the motor street and pedestrian street as separate ends. This splits
// background car ribbons, arrows, signal hardware and all motor routing.
// Reference observations: research/civic/centralLinks, healthW + southView.
import {centralHealthJunction as J} from './centralLinksPlan.js';
// The space between two groups of flower boxes is only a few metres
// wide. A straight line from the vehicle lane to the gate crosses a box.
export const healthTransfer=31.92;
export function healthReturn(across){
 const s=J.southMouth,n=J.northMouth,k=healthTransfer;
 // Add short straight runs on both sides of each stone opening, so the
 // cycle line has already straightened before passing through its centre.
 const line=[s,J.pt(s.x-J.center.x,9.98),J.pt(2.6,9.98),J.pt(k-2.2,9.98),J.pt(k,9.98),J.pt(k,8.09)];
 if(across)line.push(J.pt(k,-8.09),J.pt(k,-9.98),J.pt(k-2.2,-9.98),J.pt(2.7,-9.98),J.pt(n.x-J.center.x,-9.98),n);
 return line
}
export function splitHealthRoad(D){
 const {north,south,west,east}=J.edges;
 if(D.edges[north][0]!==481||D.edges[south][1]!==481||D.edges[west][1]!==481||D.edges[east][0]!==481)throw Error('Check the health road survey');
 const gaps=[];
 for(const [i,end,o,dir]of [[north,0,J.northMouth,1],[south,1,J.southMouth,-1]]){
  // A little more than one car nose between a route end and the actual
  // stones; the paving and the manual tyre contact continue to the gate.
  const x=o.x+dir*3.42*Math.sin(o.a),z=o.z-dir*3.42*Math.cos(o.a);
  const v=D.verts.push([+x.toFixed(5),+z.toFixed(5)])-1;
  D.edges[i][end]=v;gaps.push({edge:i,end:v,at:[o.x,o.z],walk:[x,z],side:[o.x,J.pt(o.x-J.center.x,-dir*9.98).z]})
 }
 D.nonMotorJunctions=[{name:'大新南路 · 健康东路',spine:[west,east],gaps,kind:'parallel',
  pedestrianEdge:south,return:healthReturn(true).map(({x,z})=>[x,z]),
  barriers:J.planters.map(q=>q.outline),stones:[...J.north,...J.south].map(({x,z,r})=>[x,z,r])}];
}
export function healthObjects(register){
 for(const q of [...J.north,...J.south])register('trees',q,q.x,q.z,1.91,1.91);
 for(const q of J.planters)register('buildings',q,q.x,q.z,q.w*.5+1.91,q.d*.5+1.91)
}
export function outerPassage(e){
 // Both surfaces in the photos are flush. Drop the old tall kerb underneath
 // the two cycle strips and flare back to a normal sidewalk beyond the ends.
 if(e.index===557)e.aprons.push([e.L-16.13,16.76]);
 if(e.index===558)e.aprons.push([16.13,16.76]);
}
export function drawPassage(e,l,h,surface){
 const at=e.index===557?e.L:e.index===558?0:null;
 if(at!=null){
  const lo=Math.max(l,at-32.88),hi=Math.min(h,at+32.88);
  if(hi-lo>.006)for(const s of [-1,1]){
   const p=e.point((hi+lo)*.5,s*9.633);
   surface(p,.0446+(e.index%2)*.0008,hi-lo+.42,4.427,'#c3c2be','street',6.29,e.angle);
   const t=e.point((hi+lo)*.5,s*12.238);
   surface(t,.0382+(e.index%2)*.00065,hi-lo+.45,.925,'#dad5ca','walk',3.82,e.angle)
  }
 }else if(e.index===839&&l<.001||e.index===838&&h>e.L-.001){
  const p=e.point(e.index===839?-2.19:e.L+2.19);
  surface(p,.019,4.76,16.32,'#ded9cd','walk',4.54,e.angle);
  surface(p,.039,4.726,10.01,e.walkStreet?'#e2cab1':'#c5c3be',e.walkStreet?'walk':'street',e.walkStreet?4.1:6.43,e.angle)
 }
}

