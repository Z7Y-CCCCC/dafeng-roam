// The westbound turn pocket is inside the pavement. On the opposite side
// of the canal it narrows back to a yellow dash and a white parking strip.
import {plane,quad} from './gfx.js';
import {ywLength,ywCourt,ywGate,ywGateEast} from './yongweiPlan.js';
const ivory='#f2efe6',yellow='#ebba4b',pi=Math.PI;
export const ywCrossing=ywGateEast-ywLength[0];
const zebra=(e,t,w=4.48)=>{
 const p=e.point(t);plane(p.x,.067,p.z,w,e.w-.56,ivory,'stripes',1.04,e.angle)
};
const stop=(e,t,a,b)=>{
 const p=e.point(t,(a+b)*.5);
 plane(p.x,.064,p.z,.339,Math.abs(a-b)+.09,ivory,'linePaint',0,e.angle)
};
// Rhombi and short segmented rubber strips at the four arms of V2.
// The strips sit outside the main tyre track; they are not solid objects.
export function ywMinorMouth(e,q){
 const v=q>0?e.b:e.a,t=(q>0?e.L:0)-q*(v.w*.52+3.56),bar=t-q*3.8;
 const outer=e.k===279?e.profile.lane1:Math.min(3.89,e.w*.5-.63);
 zebra(e,t,4.226);stop(e,bar,0,q*(e.w*.5-.213));
 const f=(x,z,X,Z)=>{
  const a=e.point(bar-q*(5.79+x),q*(outer*.5+z)),b=e.point(bar-q*(5.79+X),q*(outer*.5+Z));
  plane((a.x+b.x)*.5,.064,(a.z+b.z)*.5,Math.hypot(b.x-a.x,b.z-a.z)+.064,.146,ivory,'rnWorn16',0,Math.atan2(b.z-a.z,b.x-a.x))
 };
 for(const i of [-1,1])for(const j of [-1,1])f(0,i*.594,j*1.228,0);
 for(const s of [-1,1]){
  const n=Math.round((e.w*.5-3.27)/.267),w=(e.w*.5-3.27)/n;
  for(let j=0;j<n;j++){
   const p=e.point(t-q*2.739,s*(3.101+(j+.5)*w));
   plane(p.x,.069,p.z,.306,w-.01,j%2?'#d3a349':'#3d403f','base',0,e.angle)
  }
 }
}
export function yongweiPaint(e,l,h){
 const first=e.index===1,L=e.L,W=e.profile.lane1,owns=t=>l<=t&&t<h;
 // Clip at every streaming seam without restarting the dash phase.
 function line(a,b,d,D=d,w=.134,c=ivory,dash=0){
  const p=Math.max(l,a),q=Math.min(h,b);
  if(q<=p+.001)return;
  const xy=(t,s)=>{const m=e.point(t,d+(D-d)*(t-a)/(b-a)+s*w*.5);return [m.x,.057,m.z]};
  const u=(e.chainage+p)/(dash||4.73),v=(e.chainage+q)/(dash||4.73);
  quad([xy(p,1),xy(q,1),xy(q,-1),xy(p,-1)],c,dash?'dfLane35':'rnWorn16',[u,0,v,0,v,1,u,1],[0,1,0])
 }
 const center=(a,b,dash=0)=>line(a,b,0,0,.151,yellow,dash);
 if(first){
  const t=e.a.w*.52+3.56,r=e.a.w*.52+7.34,b=L-e.b.w*.52-7.36;
  if(owns(t))zebra(e,t,4.774);
  if(owns(r))stop(e,r,-5.32,1.041);
  // Inner approach: left only. Outer approach: straight + right.
  for(const u of [r+6.08,69.82])if(owns(u)){
   for(const [d,m,w]of [[-.59,'rnArrow160',1.59],[-3.766,'ywAheadRight',2.013]]){
    const p=e.point(u,d);plane(p.x,.068,p.z,w,4.96,ivory,m,0,e.angle-pi/2)
   }
  }
  line(r,77.12,1.041,1.041,.151,yellow);line(77.12,108.4,1.041,0,.151,yellow);
  line(r,77.12,-5.32);line(77.12,106.24,-5.32,-W);
  line(r,77.12,4.59);line(77.12,106.24,4.59,W);
  line(r,70.09,-2.14);line(70.09,78.18,-2.14,-2.14,.135,ivory,4.68);
  center(108.4,b-22.93,8.91);center(b-22.93,b);
  line(106.24,b,W);line(106.24,ywCourt-12.16,-W);
  line(ywCourt-12.16,ywCourt+12.43,-W,-W,.14,ivory,4.085);
  line(ywCourt+12.43,b,-W);
  if(owns(b))ywMinorMouth(e,1)
 }else if(e.index===2){
  const a=e.a.w*.52+7.36,b=L,t=ywCrossing,g=ywGate-ywLength[0];
  if(owns(a))ywMinorMouth(e,-1);
  center(a,a+21.29);center(a+21.29,g-10.74,8.91);center(g-10.74,t-3.1);center(t+3.1,b,8.91);
  line(a,t-3.16,W);line(t+3.16,b-6.16,W);line(b-6.16,b,W,W,.14,ivory,4.085);
  line(a,g-9.94,-W);line(g-9.94,g+9.92,-W,-W,.14,ivory,4.085);line(g+9.92,t-3.13,-W);line(t+3.15,b,-W);
  if(owns(t)){
   zebra(e,t,4.091);stop(e,t+3.206,-W,0);
  }
 }else{
  // The south-only driveway ends at V3. Keep the broken yellow line
  // and north shoulder continuous, not an invented four-way stop.
  const t=L-e.b.w*.52-3.56,r=L-e.b.w*.52-7.34;
  if(owns(t))zebra(e,t,4.774);
  if(owns(r))stop(e,r,-1.041,5.32);
  center(0,64.42,8.91);
  line(64.42,93.84,0,-1.041,.151,yellow);line(93.84,r,-1.041,-1.041,.151,yellow);
  line(0,6.24,W,W,.14,ivory,4.085);line(6.24,64.42,W);
  line(0,64.42,-W);line(64.42,93.84,-W,-4.59);line(93.84,r,-4.59);
  line(64.42,93.84,W,5.32);line(93.84,r,5.32);
  line(88.24,96.31,2.14,2.14,.135,ivory,4.68);line(96.31,r,2.14);
  for(const u of [r-6.08,L-61])if(owns(u)){
   for(const [d,m,w]of [[.59,'rnArrow160',1.59],[3.766,'ywAheadRight',2.013]]){
    const p=e.point(u,d);plane(p.x,.068,p.z,w,4.96,ivory,m,0,e.angle+pi/2)
   }
  }
  if(owns(r-7.89)){
   const p=e.point(r-7.89,-2.85);plane(p.x,.068,p.z,1.59,4.96,ivory,'rnArrow161',0,e.angle-pi/2)
  }
 }
}
