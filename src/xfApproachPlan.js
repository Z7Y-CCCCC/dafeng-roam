// 幸福路小学南门沿线。References and omissions:
// research/civic/yongwei/二小校前复核.md. All stations are game metres.
// V32 = 康平路 signal; V34 = west zebra; V35 = 卫校巷/east zebra.
// A school marker is NOT a break in the barrier or a pedestrian crossing.
export const xfSection=e=>e.index>=32&&e.index<=34;
export const xfZebra=v=>v.i===34||v.i===35;
export const xfStop=17.22,xfRail=9.214;
export function fitXfSection(e,segment){
 if(!xfSection(e))return false;
 if(e.k!==1||e.a.i!==e.index||e.b.i!==e.index+1||e.w!==19||e.u<.98)throw Error('Check Xingfu East approach geometry');
 const i=e.index;
 // Leave both junctions clear for the swept turns, including the short
 // access road E913. A single owner per zebra prevents duplicate stop bars.
 e.medians=i===32?[[xfStop+.31,e.L]]:i===33?[[0,e.L-7.21]]:[[7.45,e.L-7.34]];
 e.crossings=i===34?[0,e.L]:[];
 if(i!==34){
  const from=i===32?xfStop+.61:0,to=i===32?e.L:e.L-6.93;
  e.refugeRails=[-1,1].map(s=>{
   // Join at the actual bisector of the E32/E33 bend, not the centre.
   const a=from===0?from+e.joinA*xfRail*s:from;
   const b=to===e.L?to+e.joinB*xfRail*s:to;
   const r=segment(e.point(a,xfRail*s),e.point(b,xfRail*s),.132,'白色侧栏');
   return Object.assign(r,{side:s,start:a,end:b})
  })
 }else e.profile.tint=1;
 return true
}
// The three westbound arrows visible from the Kangping stop line have an
// approach taper, not a third through lane. The same ease is used for the
// paint, route and passing traffic. Positive offsets are driver's right.
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export const xfTaper=t=>smooth((77.4-t)/26.41);
// Both heads were seen in opposite phases. Phase lengths are a game
// setting. Use the same 17-second E/W window as the rest of the city.
export function xfLight(t,left=false){
 const p=((t%34)+34)%34-17;
 if(p<0)return 'red';
 return left?p<4.05?'green':p<5.54?'amber':'red':
   p<5.96?'red':p<14.6?'green':'amber'
}
export function xfTraffic(e,t,sign,regular,cycle){
 if(cycle||e.index!==32||sign>0)return regular;
 const {lane0:a,lane1:b}=e.profile;
 return regular+((a+b)/2-regular)*xfTaper(t)*smooth(t/(xfStop-.4))
}
export function xfTrack(s,next){
 const e=s.road;
 if(e.index!==32||s.u>0)return null;
 const {lane0:a,lane1:b}=e.profile;
 const raw=(s.a.x-e.a.x)*e.u+(s.a.z-e.a.z)*e.v;
 const intent=next?.road?.index;
 const pos=intent===380?0:intent===379?2:1;
 const regular=a+(b-a)*.25,hold=a+(b-a)*(pos+.5)/3;
 // Hold a constant offset at the tangent of the junction curve. An
 // additional fade here used to leave a 34 cm gap at the curve start:
 // the last track point was at the intermediate offset, while the bend
 // used track(L). The actual crossover is part of the smooth bend.
 return m=>{
  const station=raw-m;
  return regular+(hold-regular)*xfTaper(station)
 }
}
