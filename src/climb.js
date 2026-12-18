// Only real, tagged walls can take a grip. No raycast against draw meshes:
// the same collision body is used before and after a tile streams in. A long
// skewed fence must be climbed along its own normal, not its bounding box.
const bins=new Map(),key=(x,z)=>Math.floor(x/12)*10007+Math.floor(z/12);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const range=(a,b,t)=>ease((t-a)/(b-a));
export const climbList=[];
export function addLedge(body,surface,crest){
 const {x,z,outline:P}=body;
 let w=body.w??2*body.a,d=body.d??2*body.b,u=1,v=0;
 if(P?.length===4){
  const [a,b,c]=P,A=b[0]-a[0],B=b[1]-a[1];
  w=Math.hypot(A,B);d=Math.hypot(c[0]-b[0],c[1]-b[1]);
  if(w<.001||d<.001)return;
  u=A/w;v=B/w
 }
 if(w<d){[w,d]=[d,w];[u,v]=[-v,u]}
 const top=crest??body.hi??body.top??body.h;
 if(!(w>=1.16&&d>.035&&d<1.19&&top>=.68&&top<=2.53))return;
 const a={x,z,u,v,len:w/2,r:d/2,top,surface};
 body.climbTop=top;
 climbList.push(a);
 const X=Math.abs(u)*a.len+Math.abs(v)*a.r+1.84,Z=Math.abs(v)*a.len+Math.abs(u)*a.r+1.84;
 for(let i=Math.floor((x-X)/12);i<=Math.floor((x+X)/12);i++)for(let j=Math.floor((z-Z)/12);j<=Math.floor((z+Z)/12);j++){
  const id=i*10007+j;if(!bins.has(id))bins.set(id,[]);bins.get(id).push(a)
 }
}
export function streetLedge(b){
 if(b.ywPart==='fence'||b.northFixture==='fence'||b.bxFixture==='fieldFence'||b.object==='street balusters')addLedge(b,'rail');
 else if(b.climbSurface)addLedge(b,b.climbSurface,b.crest)
}
// Fast, local affordance check. Posts, trees, bridges, glass, signs and
// unrelated solids (including walls inside a building) never become steps.
export function ledgeAt(p){
 if(p.air||p.h<-.16||p.h>.44||p.climbing)return null;
 const walls=bins.get(key(p.x,p.z));if(!walls)return null;
 const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw);
 let best=Infinity,out=null;
 for(const a of walls){
  const x=p.x-a.x,z=p.z-a.z,along=x*a.u+z*a.v,signed=z*a.u-x*a.v;
  if(Math.abs(along)>a.len-.382)continue;
  const side=signed>0?-1:1,nx=-a.v*side,nz=a.u*side,dot=dx*nx+dz*nz;
  if(dot<.605)continue;
  const gap=Math.abs(signed)-a.r,dist=gap/dot,lift=a.top-p.h;
  if(gap<.3239||dist>(p.run?1.56:1.24)||dist>=best||lift<.62||lift>2.55)continue;
  best=dist;
  out={a,nx,nz,gap,top:a.top,lift,low:lift<=1.29,heading:Math.atan2(nx,-nz),surface:a.surface}
 }
 return out
}
function point(c,d){return {x:c.x+d*c.nx,z:c.z+d*c.nz}}
// One reversible path; no warp through a wall and no switched collision
// masks. The capsule clears the coping before translating across it.
// Any return uses exactly the preflighted segments in reverse.
function track(c,t){
 const {catchAt:A,upAt:B,midAt:C,farAt:D,end:E,high,base,top,rest,near,far,exit,grip}=c;
 let d,h;
 if(t<A){const a=range(0,A,t);d=near*a;h=mix(base,grip,a)}
 else if(t<B){d=near;h=mix(grip,high,range(A,B,t))}
 else if(t<D){
  d=mix(near,far,range(B,D,t));h=high+.031*Math.sin(Math.PI*(t-B)/(D-B))**2
 }else{
  const q=range(D,E,t);
  d=mix(far,exit,q);h=mix(high,rest,q)
 }
 const catchHand=range(0,A*.93,t)*(1-range(A+(B-A)*.26,B+.045,t));
 const over=range(A*.55,B,t)*(1-range(C,D+(E-D)*.49,t));
 const tuck=range(A*.51,B,t)*(1-range(D,E,t));
 const lift=range(0,A,t)*(1-range(A,B,t));
 const landing=range(D,E,t)*(1-range(E,E+.144,t));
 const dip=c.low?.275:.049;
 const crouch=dip*lift+(c.low?.472:.49)*tuck+.194*landing;
 const y=top-h;
 return {d,h,catchHand,over,tuck,lift,landing,crouch,handZ:d-c.gap+.027,handY:y+.056,
   eyeOffset:-crouch,look:-(c.low?.245:.057)*lift-.213*tuck-.053*landing}
}
export function beginClimb(p,wall,hit,ground,wet){
 if(!wall||p.air||p.climbing)return false;
 const {a,gap,top,low}=wall,base=p.h;
 const mid=gap+a.r,far=mid+a.r+.393,exit=far+.33;
 const c={...wall,x:p.x,z:p.z,base,mid,near:gap-.393,far,exit,high:top+.039,grip:Math.max(base,top-1.628)};
 const A=(low?.186:.279)+Math.max(0,gap-.525)*.153+Math.max(0,c.grip-base)*.107;
 const B=A+(low?.298:.536),C=B+.161+a.r*.216,D=2*C-B;
 const dst=point(c,exit),rest=ground(dst.x,dst.z,base);
 if(!Number.isFinite(rest)||Math.abs(rest-base)>.37||top-rest>2.54)return false;
 const E=D+.271+Math.max(.6,top-rest)*.115;
 Object.assign(c,{rest,catchAt:A,upAt:B,midAt:C,farAt:D,end:E,t:0,phase:low?'vault':'reach',wait:0,retreat:false,commit:low});
 // Check both sides, the overhead envelope, and the full landing disc.
 // A low hedge, another wall or water behind the face vetoes the action.
 const usable=(d,h,r=.325)=>{
  const {x,z}=point(c,d),g=ground(x,z,base);
  return !wet(x,z,r)&&Math.abs(g-base)<.393&&g<=h+.04&&!hit(x,z,h,r)
 };
 const n=Math.ceil((E+.15)*126);
 for(let j=0;j<=n;j++){
  const f=track(c,Math.min(E,j/126));if(!usable(f.d,f.h))return false
 }
 for(const d of [far,exit,exit+.144])if(!usable(d,rest,.343))return false;
 Object.assign(c,track(c,0));p.climbing=c;
 p.air=true;p.walking=p.run=false;p.vx=p.vy=p.vz=p.rise=0;
 return true
}
export function directClimb(p,sign){
 const c=p.climbing;if(!c||c.low||c.retreat)return;
 if(sign<0&&c.t<=c.midAt+.008){c.retreat=true;c.wait=0}
 if(sign>0)c.commit=true
}
export function resetClimb(p){
 p.climbing=null;p.lastWall=null
}
export function updateClimb(p,dt,axis,cue){
 const c=p.climbing;
 if(!c){
  const a=p.lastWall;
  if(a){
   const x=p.x-a.x,z=p.z-a.z;
   if(Math.abs(x*a.u+z*a.v)>a.len+5.8||Math.abs(z*a.u-x*a.v)>5.8)p.lastWall=null
  }
  return false
 }
 const {catchAt:A,upAt:B,midAt:C,farAt:D,end:E,low}=c;
 if(axis<-.3)directClimb(p,-1);
 const old=c.t;
 let t=old+(c.retreat?-dt*1.095:dt);
 if(!c.retreat&&!low){
  if(old<=A&&t>A){
   c.wait+=dt;
   if(c.wait<.183||!c.commit&&axis<.29)t=A;
   if(c.wait>8)c.retreat=true
  }else if(old<=C&&t>C){
   if(!c.perched){c.perched=true;c.wait=0}
   c.wait+=dt;
   if(c.wait<.137||!c.commit&&axis<.29)t=C;
  }
 }
 if(old<A&&t>=A)cue('grab',c.surface);
 if(old<=A&&t>A)cue('push',c.surface);
 if(old<B&&t>=B&&!low)cue('step',c.surface);
 if(c.retreat&&old>A&&t<=A)cue('drop',c.surface);
 const f=track(c,t);
 Object.assign(c,f,{t,phase:c.retreat?'retreat':low?'vault':t<A?'reach':t===A?'hang':t<C?'pull':t===C?'perch':t<D?'over':'land'});
 const q=point(c,f.d);p.x=q.x;p.z=q.z;p.h=f.h;
 if(t<=0||t>=E+.144){
  p.climbing=null;p.lastWall=c.a;p.air=false;p.vx=p.vy=p.vz=0;
  p.walking=p.run=false
 }
 return true
}
// A chase boom retracting at the instant the head drops behind the wall
// would jump 3.6 m in one frame. Tilt it down while passing the crest, then
// allow the camera to see *over* the coping as the player moves away. The
// original yaw and pitch are never changed; we only alter this frame's rig.
export function wallBoom(p,pitch,y){
 const c=p.climbing,a=c?.a||p.lastWall;
 if(!a)return null;
 const X=p.x-a.x,Z=p.z-a.z,dx=-Math.sin(p.yaw),dz=Math.cos(p.yaw);
 const s=Z*a.u-X*a.v,d=dz*a.u-dx*a.v,along=X*a.u+Z*a.v;
 if(Math.abs(d)<.00001||s*d>=0)return {pitch,y};
 const gap=Math.max(0,Math.abs(s)-a.r-.202)/Math.abs(d);
 const edge=Math.abs(along+gap*(a.u*dx+a.v*dz))-a.len;
 if(gap>5.1||edge>1.46)return {pitch,y};
 const ready=c&&c.t>=c.midAt?range(c.midAt,c.farAt+.046,c.t):1;
 const weight=(1-range(3.61,5.05,gap))*(1-range(.237,1.424,edge));
 const lift=a.top+.244;
 const slope=Math.atan2(Math.max(0,lift-(c?.rest??p.h)-1.657),Math.max(.521,gap));
 const angle=mix(pitch,Math.min(pitch,-Math.min(.991,slope)),ready*weight);
 const minY=lift+Math.tan(angle)*gap;
 return {pitch:angle,y:Math.max(y,mix(y,minY,weight))}
}
export function climbState(p){
 const a=p.climbing;if(!a)return null;
 return {phase:a.phase,top:+a.top.toFixed(3),low:a.low,material:a.surface,progress:+clamp(a.t/a.end,0,1).toFixed(3),retreat:a.retreat}
}
let last='';
export function climbHUD(p,disabled,mobile){
 const c=p.climbing,w=c||(!disabled&&ledgeAt(p)),touch=document.getElementById('jumpBtn'),tip=document.getElementById('climbTip');
 const label=disabled&&!c?'':!w?'跳跃':!c?w.low?'翻越':'攀墙':c.retreat?'退下':c.low||c.t>c.midAt?'翻越':c.phase==='perch'?'翻下':'上墙';
 const turnBack=!!(c&&!c.low&&!c.retreat&&c.t<=c.midAt);
 const key=label+'/'+turnBack+'/'+!!w+'/'+!!c+'/'+!!c?.commit;
 if(last===key)return;last=key;
 touch.hidden=!label;touch.querySelector('span').textContent=label;
 touch.setAttribute('aria-label',label||'跳跃');
 touch.disabled=!!(c&&(c.low||c.retreat||c.t>c.midAt));
 document.getElementById('dropBtn').hidden=!turnBack;
 document.getElementById('hud').classList.toggle('onWall',!!c);
 tip.hidden=mobile||!w||!!c&&!turnBack;
 if(!tip.hidden){
  const action=c?(c.phase==='perch'?'向前翻下':'向上攀爬'):w.low?'撑手翻越':'抓住墙沿';
  tip.querySelector('b').textContent=c?'W':'W + 空格';
  tip.querySelector('span').textContent=action;
  tip.querySelector('i').hidden=!c
 }
}
