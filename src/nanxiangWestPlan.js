// Independent western appendix. All coordinates belong to the offline local
// frame. Geometry comes from manual observations (not a live map service).
import west from './nanxiangWestLinks.json';
const [westX,westZ]=west.westEnd.at;
const slope=(west.westEnd.old[1]-westZ)/(west.westEnd.old[0]-westX);
export const westMapLimit=westX-17.74;
export function inWestOpening(x,z,pad){
 return x>=westMapLimit+pad&&x< -3952+pad&&Math.abs(z-westZ-(x-westX)*slope)<26.4-pad*1.014
}
export function addNanxiangWest(base){
 if(base.links.length+base.baseEdge!==west.baseEdge||base.vertices.length+base.baseVertex!==west.baseVertex)
  throw Error('Refresh nanxiangWest/compile.py after changing prior appendices');
 if(Object.keys(west.heads).some(k=>base.heads[k]))throw Error('Overlapping main axis');
 const res={...base,heads:{...base.heads,...west.heads},westEnd:west.westEnd};
 for(const k of ['vertices','links','fixes','axes','islands','taps'])res[k]=base[k].concat(west[k]);
 return res
}
export function extendNanxiangWest(D){
 const q=west.westEnd;
 if(D.verts[q.v].some((v,j)=>v!==q.old[j])||D.edges.filter(e=>e[0]===q.v||e[1]===q.v).length!==1)
  throw Error('Recheck free end of Nanxiang West before extending');
 D.verts[q.v]=q.at
}
export function nanxiangWestReplaced(x,z,w,d){
 // yard109 + close109: the low rectangular mass over the westbound lane
 // is a misread parking forecourt. Do not remove its recessed gatehouse.
 return x===-1539&&z===2231&&w===34&&d===18
}
export function prepareNanxiangWest(streets){
 let chain=0;
 // The aerial strip shows broad planting and contrast kerbs. Taper the
 // visual width to fit the inherited 26m road without moving either end.
 for(const e of streets.filter(e=>e.k===5&&!e.oneWay).sort((a,b)=>a.a.x-b.a.x)){
  e.chainage=chain;chain+=e.L;
  const id=e.splitOf??e.index;
  if(id<101||id>115)continue;
  if(e.index===101&&e.a.i===104)e.westSignal=west.westEnd.turnback;
  const bridge=e.x> -903.3&&e.x< -602.1;
  const p=e.profile;
  p.lamps='none';p.plant='spare';p.bays=false;
  p.shoulder=.47;p.lane1=e.w*.5-.47;
  p.divider=bridge?'none':'broad';p.mid=bridge?0:2.134;
  p.lane0=bridge?1.837:2.398;p.mark='none';
  if(bridge){e.westRail=true;(e.motorOnly??=[]).push({a:0,b:e.L,off:0,w:1.39})}
 }
}
// E112 is only the final 7.3m leading into Xikang. A two-link geometry
// knot there is neither a stop line nor the end of the planted middle.
export function finishNanxiangWest(streets){
 const short=streets[112];
 // Retain arrival direction at this geometry knot. A cheaper eastbound
 // visit cannot suppress a later westbound visit from the real junction.
 short.a.throughApproach=true;
 for(const e of streets)if(e.controlled===111){
  if(e.axis.b!==short.a||short.L>10)throw Error('Xikang short link changed');
  e.axis={a:e.axis.a,b:short.b,L:e.axis.L+short.L};
 }
 // Tapers need more than a single car-width swept strip. The outermost
 // bicycle and the inner merge traffic use the same continuous asphalt,
 // which also locates the true kerb. Compute it once from the paired
 // tangents. Never project into a neighbouring street at a split.
 const arms=streets.filter(e=>e.k===5&&!e.oneWay);
 function flare(side,x0,x1,d0,d1){
  if(x0>x1)return flare(side,x1,x0,d1,d0);
  for(const e of arms){
   const a=(x0-e.a.x)/e.u,b=(x1-e.a.x)/e.u;
   const l=Math.max(0,a),h=Math.min(e.L,b);
   if(h-l<.001)continue;
   const rate=(d1-d0)/(b-a);
   (e.flares??=[]).push({l,h,side,start:d0+(l-a)*rate,rate})
  }
 }
 // Continuous outer road margins from the physical crop to the first
 // real mouths. Routing uses the main turnback; no through side street
 // beyond it is implied. These margins own the same asphalt and kerbs.
 flare(-1,westX,-3888,10.08,10.08);
 flare(1,westX,-3771,10.08,10.08);
 for(const q of west.links){
  if(!q.slip)continue;
  const {entering,sgn}=q.slip;
  const m=west.vertices[(entering?q.a:q.b)-west.baseVertex][0];
  const [s,z]=west.vertices[(entering?q.b:q.a)-west.baseVertex];
  const series=west.links.filter(f=>f.series===q.series&&f.kind==='service');
  const first=series[0],last=series[series.length-1];
  if(entering?q.b===first.a:q.a===last.b){
   const points=[[0,0],[.18,1.84],[.4,4.91],[.7,9.06],[.9,10.14],[1,10.14]];
   for(let i=1;i<points.length;i++){
    const [a,j]=points[i-1],[b,k]=points[i];
    flare(sgn,m+(s-m)*a,m+(s-m)*b,j,k)
   }
   // The frontage end is offset normally from the main carriageway.
   // On E101 and E103, x stationing alone cuts 3.2–3.4 m off the
   // outside edge before the service kerb physically reaches it.
   const main=arms.find(e=>e.a.x<=s&&s<e.b.x);
   const t=(s-main.a.x)*main.u+(z-main.a.z)*main.v;
   const projected=main.a.x+t*main.u;
   if((projected-s)*(s-m)>0)flare(sgn,s,projected+.4*Math.sign(s-m),10.14,10.14)
  }else{
   const k=west.islands.filter(f=>f.series===q.series);
   const x=(s+Math.sign(m-s)*8.9);
   const start=Math.max(...k.filter(f=>f.x1<x).map(f=>f.x1));
   const end=Math.min(...k.filter(f=>f.x0>x).map(f=>f.x0));
   if(!Number.isFinite(start+end)||end-start>90)throw Error('Undocumented service mouth '+q.series+' '+x);
   flare(sgn,start,end,3.45,3.45)
  }
 }
}
