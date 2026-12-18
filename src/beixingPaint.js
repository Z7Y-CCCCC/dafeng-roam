// Horizontal markings only. Asphalt extensions are drawn once by
// nxExtensions(), and the actual chamfered kerb follows those same flares.
import {PI} from './layout.js';
import {plane,quad} from './gfx.js';
import {bxLane} from './beixingPlan.js';
import {roadPoint} from './roadProfiles.js';
const warm='#edb538',white='#f2efe6';
const a0=.178;
export function beixingPaint(e,l,h){
 const {lane0:inner,lane1:outer}=e.profile,mid=(inner+outer)/2;
 const [A,B]=e.bxEnds,owns=t=>t>=l&&t<h;
 const gaps=e.crossings.length?[[Math.min(...e.crossings)-4.55,Math.max(...e.crossings)+4.55]]:[];
 // All quads are clipped against the physical road tile, not just their
 // midpoint. Their UVs share a station so long dashed lines stay in phase.
 function line(a,b,d,D=d,w=.137,color=white,dashed=false,y=.0572){
  if(b<a)return line(b,a,D,d,w,color,dashed,y);
  const m=Math.max(a,l),n=Math.min(b,h);
  if(n-m<.0001)return;
  const pos=(t,s)=>{const p=roadPoint(e,t,d+(D-d)*(t-a)/(b-a)+s*w*.5);return [p.x,y,p.z]};
  const uv=t=>(e.chainage+t)/(dashed?8.98:4.87),u=uv(m),v=uv(n);
  quad([pos(m,1),pos(n,1),pos(n,-1),pos(m,-1)],color,dashed?'dfLane35':'rnWorn16',[u,0,v,0,v,1,u,1],[0,1,0])
 }
 function core(a,b){
  if(b<=a)return;
  for(const q of [-1,1]){
   line(a,b,q*a0,q*a0,.139,warm);
   line(a,b,q*mid,q*mid,.131,white,true);
   line(a,b,q*outer)
  }
 }
 let first=A.far;
 for(const [a,b]of gaps){
  core(first,a);first=b;
  // On the inner faces of the two broad crossings there is an open apron,
  // not another stop for each driver. A transverse side path is drawn by
  // northLinks (no signals and no kerb along the middle of this opening).
  for(const q of [-1,1]){
   const t=q>0?a:b,r=q>0?1:-1;
   for(const s of [-1,1]){
    const z=t-r*3.02,p=e.point(z,q*(s===1?5.73:2.08));
    if(owns(z))plane(p.x,.067,p.z,1.174,4.201,white,'rnArrow161',0,e.angle+q*PI/2)
   }
  }
 }
 core(first,e.L-B.far);
 for(const f of e.bxEnds){
  const {q,origin,far,solid,gain,bar,near,shift,count,terminal}=f,a=inner-shift,b=outer+gain,c=-shift;
  const at=k=>origin-k*q,draw=(i,j,d,D=d,w=.139,col=white,dash=false)=>line(at(i),at(j),q*d,q*D,w,col,dash);
  const z=at(near),stop=at(bar),ww=(b-a)/count;
  for(const s of [-1,1]){
   const off=s*a0;draw(far,solid,off,c+off,.139,warm);draw(solid,bar,c+off,c+off,.139,warm)
  }
  draw(far,solid,outer,b);draw(solid,bar,b);
  draw(far,bar,-outer,-outer);
  draw(far,solid,-mid,-mid-shift/2,.131,white,true);
  draw(solid,bar,-mid-shift/2,-mid-shift/2,.131,white,true);
  // Only one dotted divider at the start of the taper. The second lane
  // split begins at the full-width pocket, not in the opposite lane.
  draw(far,solid,mid,a+ww,.132,white,true);
  for(let i=1;i<count;i++)draw(solid,bar,a+i*ww,a+i*ww,.15);
  if(owns(stop)){
   const p=e.point(stop,q*(a+b)*.5);
   plane(p.x,.065,p.z,.344,b-a+.141,white,'linePaint',0,e.angle)
  }
  if(owns(z)){
   const gap=gain?.766:0;
   for(const [u,v]of [[-outer,c-gap],[c+gap,b]]){
    const p=e.point(z,q*(u+v)/2);
    plane(p.x,.066,p.z,4.696,v-u,white,'stripes',1.053,e.angle)
   }
   if(gain){
    // Yellow hatched refuge, lying flush with the transverse stripes.
    // No bollard or median collision is implied by a flat road marking.
    const m=e.point(z,q*c),o=e.angle+(q<0?PI:0);
    const band=(x,y,X,Y,w=.145)=>{
     const L=Math.hypot(X-x,Y-y),p=e.point(z+q*(x+X)/2,q*(c+(y+Y)/2));
     plane(p.x,.069,p.z,L+.036,w,warm,'linePaint',0,o+Math.atan2(Y-y,X-x))
    };
    for(const s of [-1,1]){
     band(-3.77,s*a0,-2.61,s*.653);
     band(-2.61,s*.653,1.873,s*.653);
     band(1.873,s*.653,2.264,s*.458);
     band(2.264,s*.458,2.46,s*.073)
    }
    band(2.46,-.089,2.46,.089);
    for(let j=0;j<5;j++)band(-2.56+j*.966,-.627,-1.732+j*.966,.626,.209)
   }
  }
  for(const k of [bar+6.15,solid-3.56]){
   if(k>solid-2.4||k>bar+8&&f.hold<19)continue;
   const t=at(k);if(!owns(t))continue;
   for(let i=0;i<count;i++){
    // The road ends at both Xikang and Chunliu. Do not paint a straight
    // ahead route over the field, or make a side entrance a five-lane arm.
    if(terminal&&i===1)continue;
    const turn=gain?i-1:0;
    const m=e.point(t,q*bxLane(e,f,i));
    plane(m.x,.068,m.z,turn?1.599:1.242,4.774,white,'rnArrow16'+(turn+1),0,e.angle+q*PI/2)
   }
  }
 }
}

