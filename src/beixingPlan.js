// 北兴路. Measurements are fitted game dimensions, not survey coordinates.
// Air checks bxW1..bxEnd (flowerLinks) and eastern ground view
// northLinks/e542-993-19-to265. Widths are ONE-SIDED, not a 5-lane
// through road; transverse movement uses the same data as paint and kerbs.
const records={
 // from A towards B                 // from B back to A
 //   [length of pocket, taper, flare, shift, extra nose crosswalk]
 535:[[33.4,30.3,2.41,.71],null],
 536:[null,null],
 1307:[null,[37.3,32.3,2.19,.85]],
 537:[[35.1,30.2,2.21,.83],null],
 538:[null,[34.6,32.1,2.27,.87]],
 539:[[35.3,33.4,2.12,.9],[38.5,34.2,2.37,.83]],
 540:[[38.4,31.2,2.39,.84],[37.48,33.84,2.18,.86]],
 541:[[35.37,31.9,2.18,.84],[35.39,32.16,2.297,.82]],
 542:[[35.88,32.15,2.32,.84],[37.29,33.66,2.424,.753]]
};
export const bxT=v=>v.i===469||v.i===1013||v.i===470;
export function installBeixing(streets){
 let chain=0;
 for(const e of streets.filter(x=>x.k===45).sort((a,b)=>a.a.x-b.a.x)){
  e.chainage=chain;chain+=e.L;
  const table=records[e.index];if(!table||e.u<.95)throw Error('Check Beixing station '+e.index);
  e.bxEnds=[-1,1].map((q,i)=>{
   const v=q<0?e.a:e.b,origin=q<0?0:e.L,rec=table[i],bar=v.w*.52+7.34;
   if(!!rec===bxT(v))throw Error('Check Beixing mouth '+v.i);
   const [hold,taper,gain,shift]=rec||[v.i===470?13.82:20.4,6,0,0];
   const solid=bar+hold,far=solid+taper;
   const end={node:v.i,q,origin,bar,near:bar-3.78,hold,solid,far,gain,shift,count:rec?3:2,terminal:v.i===381||v.i===295};
   if(rec){
    const add=(a,b,u,w)=>{
     const t=origin-q*a,T=origin-q*b;
     (e.flares??=[]).push({side:q,l:Math.min(t,T),h:Math.max(t,T),start:t<T?u:w,rate:(w-u)/(T-t)})
    };
    add(0,solid,gain,gain);add(solid,far,gain,0)
   }
   return end
  })
 }
}
// Positive lateral distances are to the driver's right. Travel direction
// and the station on the original road are independent, even on a partial
// itinerary that begins halfway down a channelised approach.
export function bxLane(e,f,i){
 const a=e.profile.lane0-f.shift,b=e.profile.lane1+f.gain;
 return a+(i+.5)*(b-a)/f.count
}
const mix=(a,b,t)=>a+(b-a)*t;
const S=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function bxDrive(e,t,sign,turn=0,cycle=false,traffic=false){
 const {lane0,lane1}=e.profile,inner=lane0+(lane1-lane0)*.25,outer=lane1-(lane1-lane0)*.25;
 let d=cycle?e.w*.5-1.113:traffic?outer:inner;
 for(const f of e.bxEnds){
  const k=(f.origin-t)*f.q;
  if(k>f.far+59)continue;
  const approach=f.q===sign;
  if(!approach){
   if(f.gain&&!cycle)d+=f.shift*(traffic?.25:.75)*S((f.far-k)/(f.far-f.solid));
   continue
  }
  if(cycle){d+=f.gain*S((f.far-k)/(f.far-f.solid));continue}
  if(!f.gain){
   if(turn>0&&!traffic)d=mix(inner,outer,S((f.far+42-k)/48));
   continue
  }
  // A vehicle waiting for the outer turn moves across BEFORE the solid
  // line. Through traffic follows the middle arrow and does not sail into
  // the left pocket. An unlabelled route end is not a new road beyond a T.
  if(traffic||turn>0){
   if(!traffic)d=mix(inner,outer,S((f.far+55-k)/54));
   d=mix(d,bxLane(e,f,traffic&&!f.terminal?1:2),S((f.far-k)/(f.far-f.solid)));
  }else d=mix(d,bxLane(e,f,turn<0?0:1),S((f.far+7-k)/(f.far+7-f.solid)))
 }
 return d
}
export function bxTracks(s,next){
 const e=s.road,sg=s.u*e.u+s.v*e.v>0?1:-1,k=(s.a.x-e.a.x)*e.u+(s.a.z-e.a.z)*e.v;
 const cross=next?s.u*next.v-s.v*next.u:0;
 const turn=next&&next.road===e?-1:Math.abs(cross)>.44?Math.sign(cross):0;
 return d=>bxDrive(e,k+sg*d,sg,turn)
}

