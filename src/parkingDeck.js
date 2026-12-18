// Translate a parking bay's surface description into a tyre contact height.
// Coordinates remain in the caller's local frame. A district's local metres
// are never looked up as unrelated city-world coordinates.
import {closestRoad} from './town.js';
import {pavementHeight} from './kerbs.js';

function streetHeight(x,z,base){
 const at=closestRoad(x,z);
 if(!at)return base;
 const {e,t,d}=at,u=d-e.w*.5,w=e.profile.sidewalk;
 if(u<0||u>w)return base;
 // paveEdges joins the 267 mm kerb border and the start of the 840 mm
 // terminal ramp with a straight geometric chord. The continuous walking
 // profile is slightly lower here; tyre contact needs the visible top face.
 const side=(z-at.z)*e.u-(x-at.x)*e.v>0?1:-1;
 const top=v=>{const q=e.point(t,side*(e.w*.5+v));return pavementHeight(q.x,q.z)};
 let h;
 if(u<=.267)h=pavementHeight(x,z);
 else if(u>w-.84)h=top(w-.84)*(w-u)/.84;
 else{
  const lo=top(.26699),hi=top(w-.84);
  h=lo+(hi-lo)*(u-.267)/(w-.84-.267)
 }
 return Math.max(base,h)
}

function estateHeight(x,z,s){
 // The south bays straddle the *existing* east loop and the paved edge
 // below the mapped blocks. Test the existing polyline and building aprons,
 // not a row number or a per-car hard-coded suspension angle.
 const [width,path]=s.estatePaths[0];
 for(let j=1;j<path.length;j++){
  const [x0,z0]=path[j-1],[x1,z1]=path[j],u=x1-x0,v=z1-z0;
  const a=Math.max(0,Math.min(1,((x-x0)*u+(z-z0)*v)/(u*u+v*v)));
  if((x-x0-a*u)**2+(z-z0-a*v)**2<=width*width*.25)return .074
 }
 // The tread has a footprint: when its centre is on the seam, part of the
 // contact patch can already be resting on the higher paving.
 return s.houses.some(b=>Math.abs(x-b.x)<b.w*.5+2&&Math.abs(z-b.z)<b.d*.5+2.865+.045)?.052:.014
}
export function parkingDeck(floor){
 if(typeof floor!=='object')return floor;
 if(floor.estate)return (x,z)=>estateHeight(x,z,floor.estate);
 return (x,z)=>streetHeight(x,z,floor.street)
}

