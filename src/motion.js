// Collision is still on individual treads. The eye follows their envelope
// instead of trying to chase each 16-18 cm riser at the current frame rate.
import {clamp} from './layout.js';
const spans=[],nearby=new Map();
const sat=x=>clamp(x,0,1),ease=x=>{x=sat(x);return x*x*(3-2*x)};
const cell=(x,z)=>Math.floor(x/16)*10000+Math.floor(z/16);
export function eyeFlight(a,b,width,h0,h1,narrow=false){
 const L=Math.hypot(b.x-a.x,b.z-a.z);if(L<.01)return;
 const u=(b.x-a.x)/L,v=(b.z-a.z)/L,k=width/2;
 const rec={a,b,u,v,L,k,h0,h1,narrow};spans.push(rec);
 const pad=k+7;
 for(let i=Math.floor((Math.min(a.x,b.x)-pad)/16);i<=Math.floor((Math.max(a.x,b.x)+pad)/16);i++)
 for(let j=Math.floor((Math.min(a.z,b.z)-pad)/16);j<=Math.floor((Math.max(a.z,b.z)+pad)/16);j++){
  const id=i*10000+j;if(!nearby.has(id))nearby.set(id,[]);nearby.get(id).push(rec)
 }
}
const edge=(x,d)=>x<=-d?0:x>=d?x:(x+d)*(x+d)/(4*d);
export function eyeSurface(p){
 const fs=nearby.get(cell(p.x,p.z));
 let y=p.h,compact=0,strength=0,found=0;
 if(fs&&!p.air)for(const f of fs){
  const {a,u,v,L,k,h0,h1,narrow}=f;
  if(p.h<h0-.27||p.h>h1+.27)continue;
  const dx=p.x-a.x,dz=p.z-a.z,d=dx*u+dz*v,side=Math.abs(dx*v-dz*u);
  const gap=Math.hypot(Math.max(0,-d,d-L),Math.max(0,side-k));
  if(narrow)compact=Math.max(compact,1-ease((gap-2.06)/4.12));
  if(gap>1.15||side>k+.08)continue;
  const r=Math.min(.36,L*.118),s=edge(d,r)-edge(d-L,r);
  const target=h0+s/L*(h1-h0);
  if(Math.abs(target-p.h)>.248)continue;
  const confidence=(1-ease((gap-.38)/.71))*(1-ease((side-k+.063)/.138));
  if(confidence>found){y=p.h+(target-p.h)*confidence;found=confidence}
  strength=Math.max(strength,confidence)
 }
 return {y,compact,strength}
}
// Integrate relative input on the simulation clock. Some pointer-lock
// implementations emit a single screen-sized recenter as the mouse wraps.
// A genuine multi-sample swipe is conserved; only impossible packets are ignored.
let yaw=0,pitch=0,lastMode=-1,keyX=0,keyY=0;
export function cancelLook(){yaw=pitch=keyX=keyY=0}
export function queueLook(dx,dy,k,mode,locked){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||!(dx||dy))return false;
 if(locked&&(Math.abs(dx)>Math.max(462,innerWidth*.409)||Math.abs(dy)>Math.max(366,innerHeight*.434)||Math.hypot(dx,dy)*k>1.29))return false;
 if(lastMode!==mode){cancelLook();lastMode=mode}
 yaw=clamp(yaw+dx*k,-1.67,1.67);
 pitch=clamp(pitch+dy*k,-1.15,1.15);
 return true
}
export function applyLook(p,q,dt,horizontal,vertical,ride){
 if(q.mode!==lastMode){cancelLook();lastMode=q.mode}
 const easeAxis=(x,y)=>{const v=x+(y-x)*(1-Math.exp(-(y?27:38)*dt));return Math.abs(v-y)<.001?y:v};
 keyX=easeAxis(keyX,horizontal);keyY=easeAxis(keyY,vertical);
 const len=Math.hypot(yaw,pitch);
 const dtRate=Math.min(1-Math.exp(-dt*44),5.12*dt/Math.max(len,.000001));
 const mx=len<.000035?yaw:yaw*dtRate,my=len<.000035?pitch:pitch*dtRate;
 yaw-=mx;pitch-=my;
 let x=mx+keyX*dt*(q.mode?1.62:1.64),y=my-keyY*dt*(q.mode?1.056:.995);
 if(!(x||y))return false;
 if(q.mode)ride(x,y,1);
 else{p.yaw+=x;p.pitch=clamp(p.pitch-y,-1.408,1.376)}
 return true
}
export function updateEye(p,q,eye,dt,reduced){
 const path=q.mode?{y:p.h,compact:0,strength:0}:eyeSurface(p);
 p.tight=path.compact;p.stairBlend=path.strength;
 const run=p.walking&&p.run&&!p.air?1:0;
 const move=p.walking&&!p.air?Math.min(1,Math.hypot(p.vx,p.vz)/2.1):0;
 const approach=(prev,target,rate)=>dt&&Number.isFinite(prev)?prev+(target-prev)*(1-Math.exp(-rate*dt)):target;
 p.fastBlend=approach(p.fastBlend,run,10.6);
 p.walkBlend=approach(p.walkBlend,move,13.7);
 const amp=reduced||q.mode?0:(.0063+.0069*p.fastBlend)*p.walkBlend*(1-path.strength*.96);
 const tinySway=-Math.cos(p.gait*2)*amp;
 const dest=path.y+eye+tinySway+(p.climbing?.eyeOffset||0);
 // Do not shake the head on landings, nor delay a real jump. Smooth small
 // differences in floor thickness at doors and pavement cuts.
 p.eye=p.air?dest:approach(p.eye,dest,path.strength>0?19:16);
 if(Math.abs(p.eye-dest)<.00003)p.eye=dest
}
