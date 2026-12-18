import {PI,TAU,seeded} from './layout.js';
import {face,beam,plane,quad,post,ring,oval,shade} from './gfx.js';
import {register,streets,rivers,bin,wet,onRoad,touchesOutline} from './town.js';
import {pavementHeight} from './kerbs.js';
import {parked,scooter,planar} from './streetLife.js';
import {livingTree,stemFoot} from './foliage.js';
import {fan} from './crownVolume.js';
import {ywAt,ywMove,ywRect,yongweiBlocks,ywCourt,ywGate,ywStop} from './yongweiPlan.js';
import {ywMinorMouth,ywCrossing} from './yongweiPaint.js';
import {ywMaterials} from './yongweiFinish.js';
import {ywBuilding} from './yongweiRoofs.js';
import {ywEast} from './yongweiEast.js';
const both=[-1,1],ivory='#e7e4d9',zinc='#a5aaa7',dark='#374342';
const frame=(o,h=0)=>planar(o.x,o.z,-o.a,h);
const patch=(o,w,d,y,c,m='base',r=0)=>plane(o.x,y,o.z,w,d,c,m,r,o.a);
function solid(o,w,d,h,ywPart){
 const b={...ywRect(o,w,d,h),ywPart};register('buildings',b,o.x,o.z,b.w*.5+1.61,b.d*.5+1.61)
}
function pin(o,r,ywPart){register('trees',{x:o.x,z:o.z,r,ywPart},o.x,o.z,r+1.57,r+1.57)}
function clear(o,r){
 const {x,z}=o,b=bin(x,z);
 return !onRoad(x,z,r)&&!wet(x,z,r)&&!b.trees.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+r+.279)
  &&!b.buildings.some(p=>Math.abs(p.x-x)<p.w/2+r&&Math.abs(p.z-z)<p.d/2+r&&(!p.outline||touchesOutline(x,z,r,p.outline)))
}
function footRails(){
 // canals.js draws the short pale stone parapets. Match its skews and
 // setbacks exactly instead of drawing a second bridge or blocking the path.
 for(const i of [1,503,491]){
  const e=streets[i];
  for(const r of rivers){
   const det=e.u*r.v-e.v*r.u;
   if(Math.abs(det)<.672)continue;
   const X=r.a.x-e.a.x,Z=r.a.z-e.a.z,t=(X*r.v-Z*r.u)/det,u=(X*e.v-Z*e.u)/det;
   if(t<0||t>e.L||u<0||u>r.L)continue;
   for(const s of both)solid({...e.point(t,s*(e.w/2+e.profile.sidewalk-.164)),a:e.angle},r.w/Math.abs(det)+4.148,.343,1.29,'rail')
  }
 }
}
function fence(put,origin,width,y=1.973,color='#38514c'){
 const count=Math.ceil(width/36);
 for(let i=0;i<count;i++){
  const w=width/count,o=ywMove(origin,(i+.5-count*.5)*w);
  solid(o,w,.194,y,'fence');put(o,d=>{
   const {F,L,B}=frame(o),n=Math.round(w/2.906);
   if(!d){
    B(0,.118,0,w,.263,.198,'#aeada1');
    face(o.x,y*.5+.119,o.z,w,y-.21,color,'dfRail',-o.a,n,1);
    L(-w/2,y,0,w/2,y,0,.039,color);
    return
   }
   for(let j=0;j<n;j++)B(-w*.5+j*w/n,y*.5,0,.074,y+.1,.109,color)
  })
 }
}
function hedge(put,lo,hi,v,h=.7,depth=1.04){
 const n=Math.ceil((hi-lo)/13.706);
 for(let j=0;j<n;j++){
  const w=(hi-lo)/n,p=ywAt(lo+(j+.5)*w,v);
  put(p,d=>{
   const c=h>.85?'#a3b291':'#a5b387';
   if(!d){
    patch(p,w+.016,depth+4.372,.002,'#b2bc8d','grass',4.26);
    patch(p,w+.023,depth,h-.087,c,'hedge',1.964);
    for(const s of both){
     const a=ywMove(p,0,s*depth*.45);
     face(a.x,h*.503,a.z,w+.015,h+.11,c,'dfLeafBank',-a.a,w/4.283)
    }
    return
   }
   const a=ywMove(p,0,-Math.sign(v)*(depth*.5+.097));
   face(a.x,h*.472,a.z,w+.013,h-.055,'#9aa785','lowGreen',-a.a,w/2.541);
   patch(p,w+.2,depth*2.492,.029,'#fff','lowAO')
  })
 }
}
// The tall inner row in the north view has a single leader, short, almost
// horizontal tiers and a visibly narrower crown than the kerbside trees.
// Each tier shares its attachment point with the actual tapered trunk.
function windbreak(o,h,r,a,c){
 const {x,z}=o,rx=Math.min(.215,.0158*h),point=f=>[x+Math.cos(a)*.261*f,h*f,z+Math.sin(a)*.261*f];
 const [X,H,Z]=point(.391);
 stemFoot(x,z,0,X-x,Z-z,H,rx,6,.783);
 beam(point(.391),point(.936),rx*.787,.036,'#d2c4ad','bark',5);
 plane(x,.026,z,2.23,2.09,'#fff','lowAO',0,a);
 for(let j=0;j<5;j++){
  const f=j/4,k=.292+f*.447,span=r*(1.24-.65*f),ht=h*(.383-.053*f);
  for(let i=0;i<3;i++){
   const az=a+j*.812+i*TAU/3,off=.617+.123*Math.sin(az*3.81+j);
   fan(0,0,0,span,ht,az,off,shade(c,.816+.27*f+.06*i),i===1?'planeTree':'urbanLeaf',.036,point(k+.027*i),true)
  }
 }
}
function rowTrees(put,rnd){
 const plant=(o,h,r,kind,slim=false)=>{
  const id=slim?'fir':kind==='street'?'row':'copse';
  if(!clear(o,kind==='back'?.38:.72))return;
  const c=shade(slim?'#acb091':kind==='street'?'#b6c493':'#c2ca97',.861+rnd()*.241),a=rnd()*PI;
  pin(o,Math.min(.248,h*.0185),id);
  put(o,d=>{if(!d){
   if(slim)windbreak(o,h,r,a,c);
   else livingTree(o.x,o.z,h,r,a,c,kind)
  }})
 };
 const tree=(u,v,...args)=>plant(ywAt(u,v),...args);
 for(const [s,lo,hi]of [[-1,100.5,354.28],[-1,382.65,525.68],[-1,552.61,744.68],[-1,773.55,804.69],
                         [1,98.56,524.3],[1,550.58,692.5],[1,707.3,808.61],
                         [-1,812.83,953.34],[1,829.14,950.01]]){
  hedge(put,lo,hi,s*8.91,.716,1.112);
  const n=Math.floor((hi-lo)/6.23);
  for(let i=0;i<n;i++){
   const t=lo+(i+.524)*(hi-lo)/n;
   tree(t,s*(10.244+rnd()*.532),5.893+rnd()*1.423,2.492+rnd()*.452,'street')
  }
  for(let t=lo+3.64;t<hi-1;t+=4.637+rnd()*.644){
   const fir=s<0&&(t>159&&t<354||t>435&&t<499||t>557&&t<745);
   if(s<0&&t>334&&t<407)continue;
   tree(t,s*(13.168+rnd()*.97),fir?10.969+rnd()*2.36:7.12+rnd()*2.83,fir?3.138:2.657,fir?'setback':'back',fir)
  }
 }
 // Broadleaf clumps on both banks on the west approach. Keep the actual
 // open fields behind them clear, rather than filling them with buildings.
 for(const s of both)for(let u=24;u<70;u+=5.51+rnd()*1.67){
  for(let j=0;j<4;j++)tree(u+rnd()*3.74,s*(12.361+j*6.553+rnd()*3.62),5.97+rnd()*4.62,2.27+rnd()*1.169,'back')
 }
 for(let u=105;u<290;u+=6.146)tree(u,-93.8-rnd()*1.91,7.892+rnd()*3.269,2.77,'back');
 for(const [a,b,lo,hi,step] of [[426,499,25,126,8.14],[582,798,26,58,8.85],[624,793,65,107,6.5]]){
  for(let u=a;u<b;u+=step)for(let v=lo;v<hi;v+=step){
   if(rnd()<.108)continue;
   tree(u+rnd()*.87,v+rnd()*1.82,3.28+rnd()*3.72,1.76+rnd()*.89,'back')
  }
 }
 for(let i=0;i<12;i++)tree(755.21+4.5*i,49.3,6.902+rnd()*1.47,2.282,'back',true);
 for(const [u,v]of [[404,-27],[410,-45],[348,-43],[332,-46],[384,-44],[342,-24],[394,-24],[787,-41],[799,-69],[720,-122],[572,-112],[720,-137]])
  tree(u,v,6.98+rnd()*1.843,2.843,'setback');
 // Narrow wooded banks and a west woodlot. Avoid planting across the
 // shared edge of the two canals, their railings, and the power line.
 for(const side of both)for(const bank of both){
  for(let t=11.77;t<(side===1?131:74);t+=4.48+rnd()*1.63){
   const v=side*t,u=80.89-.12596*v;
   tree(u+bank*(10.467+rnd()*2.635),v,6.33+rnd()*4.873,2.811,'back');
   tree(u+bank*(14.684+rnd()*2.476),v+1.56,5.02+rnd()*4.146,2.568,'back')
  }
 }
 for(let s of both)for(let t=33;t<(s>0?104:73);t+=6.01){
  for(let u=31;u<62-.128*t*s;u+=6.74)tree(u+rnd()*4.4,t*s+rnd()*3.16,5.77+4.09*rnd(),2.969,'back')
 }
 // The open grass parcel belongs east of the training drive, and the
 // denser tree fringe is on the *north* bank of the narrow canal.
 for(let u=553;u<739;u+=4.44+rnd()*2.38)tree(u,-97-(u-553)*.021-rnd()*3.56,6.88+3.017*rnd(),2.974,'back');
 for(const [u,v] of [[778,-47],[781,-72],[806,-82],[792,-80],[798,-52],[787,-55],[803,-64],[774,-64],[814,-39],[807,-44]])
  tree(u,v,5.406+2.184*rnd(),1.848+rnd()*.737,'back');
 // E3: the field has a clear open centre. Its east row is between the
 // stalls and the field, not planted down the parking aisle.
 for(let v=41.67;v<121;v+=5.63)tree(916.117+rnd()*.718,v,5.13+rnd()*2.219,2.057,'street');
 for(let u=829.03;u<918;u+=5.351){
  tree(u,122.617+rnd()*1.166,6.74+rnd()*.947,2.357,'back');
  if(u>863&&u<894)tree(u,38.26,5.51+rnd()*1.04,1.872,'back')
 }
 for(let u=939.358;u<966;u+=5.749){
  for(let v=-91.11;v<118;v+=6.032){
   if(Math.abs(v)<20.5||u<947&&v>33&&v<104&&rnd()>.28||rnd()<.133)continue;
   tree(u+rnd()*1.935,v+rnd()*2.456,6.8+rnd()*4.19,2.832+rnd()*.704,'back')
  }
 }
 // Mature canopy edging both shores. An image gap between the turbine
 // and the highway remains open; don't invent a forest behind the rotor.
 for(const [a,b,l,h]of [[767.94,945.3,-126.82,-110.75],[765.3,807.9,-255,-222.84],
  [770.13,811.76,-249.15,-233.11],[865.46,925.69,-323.96,-260.37],[795.12,847.71,-295.38,-232.64],
  [792.23,820.33,-188.35,-145.8],[929.89,957.19,-177.34,-126.6],[910.17,948.88,-96.66,-65.55]]){
  for(let u=a;u<b;u+=5.648)for(let v=l;v<h;v+=5.413){
   if(rnd()<.266)continue;
   tree(u+rnd()*2.062,v+rnd()*2.873,5.71+rnd()*4.39,2.751+rnd()*.595,'back')
  }
 }
 for(let u=766;u<903;u+=5.65)tree(u,-97.49-.076*(u-790)-7.19-rnd()*2.461,6.59+rnd()*3.634,2.895,'back');
 for(let u=831.17;u<968;u+=5.53)tree(u,150.339+rnd()*1.758,7.086+rnd()*2.741,2.797,'street');
 for(let v=151.23;v<287;v+=5.876){
  tree(962.13-.0137*v,v,6.094+rnd()*2.041,2.491,'street');
  for(const u of [938.84,944.69,950.74,955.2])if(rnd()>.289)
   tree(u+rnd()*1.616,v+rnd()*1.889,6.274+rnd()*3.038,2.664,'back')
 }
 for(let v=160.7;v<276;v+=6.833)tree(926.698+rnd()*1.396,v,4.613+rnd()*2.162,2.152,'back');
 hedge(put,935.07,963.87,127.92,.768,1.068);
 hedge(put,936.51,965.97,149.31,.722,1.069);
 for(let u=936;u<967;u+=4.849)tree(u,124.32+rnd()*1.27,5.415+rnd()*2.472,2.267,'street');
 // Views to the north and south of V2 show hedges, isolated taller
 // trees, trimmed whitewashed trees and a more open west field margin.
 for(const i of [503,504,950])for(const s of both){
   const e=streets[i],north=i===503,tEnd=north?155:i===950?115:165;
  const at=(t,off)=>({...e.point(i===504?t:e.L-t,s*(e.w*.5+e.profile.sidewalk+off)),a:e.angle});
  for(let t=i===950?18.45:15.86;t<tEnd;t+=5.62+rnd()*1.74){
   if(north&&Math.abs(t-88)<11.88||i===950&&s>0&&(t<41||t>91))continue;
   const p=at(t,1.489+rnd()*.964);
   plant(p,6.716+rnd()*3.677,2.644+rnd()*.625,'setback');
   if(i!==950&&rnd()>.29){
    const v=at(t+1.85,4.525+rnd()*1.795);
    plant(v,5.066+rnd()*4.096,2.131+rnd()*.794,'back')
   }
  }
  for(let t=i===950?18:13.72;t<tEnd;t+=8.116){
   if(north&&Math.abs(t-88)<13.19||i===950&&s>0&&(t<42||t>91))continue;
   const p=at(t,2.193),h=.753+rnd()*.56,b=at(t,.732);
   put(p,d=>{
    if(!d){
     patch(p,8.123,4.367,.014,'#a2af82','grass',4.832);
     if(i!==950){
      face(b.x,h*.498,b.z,7.664,h,'#9baa81','dfLeafBank',-p.a,2.01);
      patch(at(t,1.219),7.656,.982,h*.823,'#84996b','hedge',1.98)
     }
    }else if(i!==950){
     const q=at(t,1.053);
     face(q.x,h*.477,q.z,7.669,h*.973,'#93a97b','lowGreen',-p.a,3.109)
    }
   })
  }
 }
}
function solarLight(p,s,d){
 const Y=pavementHeight(p.x,p.z),{B,L,P}=frame(p,Y),a=-s;
 if(!d){
  beam(P(0,-.117,0),P(0,10.928,0),.118,.063,ivory,'solid',8);
  L(0,6.994,.403*s,0,7.282,.195*a,.049,ivory);
  L(0,7.282,.195*a,0,7.636,1.052*a,.048,ivory);
  L(0,7.636,1.052*a,0,7.853,1.984*a,.045,ivory);
  B(0,7.84,2.07*a,.341,.137,.722,'#545a59','solid',true);
  B(0,7.76,2.104*a,.284,.044,.611,'#fff4d6','litDecor',true);
  // Paired panels all face the same way even on the opposite footway.
  for(const k of both){
   const f=(x,v)=>P(.416*k+x,9.554-.481*v,v);
   quad([f(-.374,.474),f(.374,.474),f(.374,-.474),f(-.374,-.474)],'#e6ebf1','ywPanel');
   for(const v of [-.475,.475])beam(f(-.385,v),f(.385,v),.023,.023,zinc,'fine',4)
  }
  patch(ywMove(p,0,2.53*a),12,12,.072,'#fff','lightCone');return
 }
 B(0,.111,0,.32,.234,.34,'#a0a298');
 L(0,6.762,0,0,6.918,s*.391,.026,ivory);L(0,6.918,s*.391,0,7.024,s*.385,.024,ivory);
 for(const v of [-.32,.32])L(-.754,9.47-.481*v,v,.754,9.47-.481*v,v,.033,zinc);
 L(0,8.977,0,0,9.621,-.369,.029,zinc)
}
function gridLine(put){
 const stations=[36.49,100.5,139.23,188.74,237.01,285.79,334.42,382.95,431.23,480.19,523.41,553.18,602.32,650.39,699.63,748.32,796.45,843.34,892.51,937.79,962.36];
 for(const [j,u]of stations.entries()){
  const p=ywAt(u,16.83),width=1.326;
  pin(p,.205,'utility');put(p,d=>{
   const {P,B,L}=frame(p);
   if(!d){
    beam(P(0,-.031,0),P(0,12.87,0),.204,.118,'#a29d92','solid',8);
    for(let i=0;i<3;i++)B(0,10.615+i*.876,0,.113,.131,width*2,'#515b5d');
    return
   }
   for(const k of both)for(let i=0;i<3;i++)L(0,10.675+i*.876,k*1.089,0,10.913+i*.876,k*1.089,.057,'#514d46');
   if(j===2||j===14){
    B(0,7.34,.603,.763,.684,.829,'#98988b');
    for(const s of both)L(0,7.689,s*.673,0,10.69,s*1.116,.029,dark)
   }
  });
  if(!j)continue;
  const a=stations[j-1],m=ywAt((a+u)*.5,16.83);
  put(m,d=>{
   const {P}=frame(m);
   for(const k of both)for(const i of d?[1]:[0,2]){
    const point=t=>P((u-a)*(t-.5),10.917+i*.876-2.07*t*(1-t),k*1.089);
    for(let j=0;j<4;j++)beam(point(j/4),point((j+1)/4),.014,.014,'#494947','fine',3)
   }
  })
 }
 // One taller pole and the laterally crossing wires visible at the canal.
 const p=ywAt(51.31,24.94);pin(p,.397,'mast');
 put(p,d=>{
  const {P,B,L}=frame(p);
  if(!d)beam(P(0,0,0),P(0,22.87,0),.415,.178,'#a6a9a6','solid',8);
  for(let j=0;j<5;j++){
   const h=12.88+2.178*j;
   if(!d)B(0,h,0,4.197,.129,.159,'#757e81');
   for(const k of both){
    const x=k*1.843;
    if(d)L(x,h,0,x,h-.736,0,.055,'#5c5651');
    else if(j%2===0)for(const v of both){
     const q=t=>P(x+t*v*7.22,h-.733-5.42*t*(1-t),t*v*93);
     for(let i=0;i<4;i++)beam(q(i/4),q((i+1)/4),.018,.018,'#666861','fine',3)
    }
   }
  }
 })
}
function sideRoads(put){
 // Align paint and luminaires with each surveyed road tangent. The
 // northern arm is narrower than Yongwei and crosses the canal at 88 m.
 for(const i of [503,504,950]){
  const e=streets[i],q=i===504?-1:1,origin=q>0?e.L:0,v=q>0?e.b:e.a;
  const at=(d,s=0)=>({...e.point(origin-d*q,s),a:e.angle});
  const mark=(a,b,z,w,c,dash=false)=>{
   for(let l=a;l<b;l+=27){
    const h=Math.min(l+27,b),m=at((l+h)*.5,z);
    put(m,d=>{
     if(d)return;
     if(!dash){patch(m,h-l,w,.059,c,'rnWorn16');return}
     const p=(t,s)=>{const a=at(t,z+s*w*.5);return [a.x,.059,a.z]};
     quad([p(l,-q),p(h,-q),p(h,q),p(l,q)],c,'dfLane35',[l/8.91,0,h/8.91,0,h/8.91,1,l/8.91,1],[0,1,0])
    })
   }
  };
  if(i===950){
   const p=at(17.407);
   put(p,d=>{if(!d)patch(p,3.619,e.w-.46,.067,'#f2efe6','stripes',.921)});
   mark(20.34,20.65,1.823,3.657,ivory);
   mark(20.35,41.385,0,.128,'#dbb557');mark(41.385,111.315,0,.127,'#dbb557',true);
   for(const k of both)mark(k>0?31.25:20.16,111.317,k*3.463,.134,ivory);
   continue
  }
  const t=v.w*.52+3.56;
  put(at(t),d=>{if(!d)ywMinorMouth(e,q)});
  mark(t+3.82,t+22.44,0,.165,'#dfa944');
  if(i===503){
   for(const k of both)mark(t+3.82,167.12,k*3.719,.135,ivory);
   mark(t+22.44,167.12,0,.144,'#dfa944',true)
  }
  for(const k of both)for(const t0 of i===503?[t+5.76,47.33,73.69,110.81,145.66]:[t+5.76,49.72,83.74,117.75,151.47]){
   const m=at(t0,k*(e.w/2+.39));
   if(!clear(m,.143)||wet(m.x,m.z,1.36))continue;
   pin(m,.109,'pole');
   put(m,d=>{
    if(d)return;
    const {B,L}=frame(m,pavementHeight(m.x,m.z));
    L(0,-.069,0,0,7.902,0,.081,ivory);L(0,0,0,0,1.914,0,.09,i===503?'#295487':ivory);
    for(const y of [6.76,7.43])L(0,y,0,0,7.159,-k*.911,.034,ivory);
    L(0,7.159,-k*.911,0,7.56,-k*2.062,.045,ivory);
    B(0,7.607,-k*2.207,.265,.117,.711,'#525657','solid',true);
    B(0,7.536,-k*2.207,.23,.037,.579,'#fff7e1','litDecor',true)
   })
  }
  if(i===503)continue;
  // Readable in the southward panorama: vertical concrete poles and
  // the sagging feeder along the factory side. No inferred street names.
  const posts=[19.15,61.13,106.81,151.01,193.54].map(d=>at(d,-9.193));
  for(const [j,m] of posts.entries()){
   if(!clear(m,.21))continue;pin(m,.169,'sidePower');
   put(m,d=>{
    const {B,L,P}=frame(m);
    if(!d){
     beam(P(0,-.046,0),P(0,11.935,0),.179,.113,'#a09f98','solid',7);
     for(const y of [9.54,10.83])B(0,y,0,.181,.123,2.22,'#576061')
    }
    for(const k of both){
     if(d)for(const y of [9.54,10.83])L(0,y,k*.971,0,y+.238,k*.971,.055,'#434443');
     else if(j>0)for(const h of [9.778,11.068]){
      const A=frame(posts[j-1]).P(0,h,k*.971),B=P(0,h,k*.971);
      const q=t=>A.map((n,i)=>n+(B[i]-n)*t-(i===1?2.566*t*(1-t):0));
      for(let p=0;p<4;p++)beam(q(p/4),q((p+1)/4),.016,.016,'#42474a','fine',3)
     }
    }
   })
  }
 }
}
function pavementScene(put){
 for(const s of both){
  for(const u of [26.43,54.97,105.61,136.53,167.21,198.33,228.86,259.66,290.17,321.03,350.18,386.46,417.21,447.56,478.42,509.36,553.69,584.7,615.4,646.03,676.78,709.07,739.83,789.11,832.29,863.12,894.03,924.94,954.28]){
   const p=ywAt(u,6.47*s);
   if(pavementHeight(p.x,p.z)<.112||!clear(p,.126))continue;
   pin(p,.123,'solar');put(p,d=>solarLight(p,s,d))
  }
 }
 const p=ywAt(163.26,-6.55);pin(p,.137,'guide');
 put(p,d=>{
  const {P,L,B,F}=frame(p);
  if(!d){
   L(0,0,0,0,8.16,0,.131,'#c2c5c3');
   B(0,6.61,2.414,.159,2.97,4.067,'#aaaead');
   F(.092,6.61,2.414,4.035,2.93,'#fff','ywRoute',PI*.5)
  }else for(let j=0;j<3;j++)L(-.134,5.537+j*1.029,-.201,-.134,5.537+j*1.029,4.468,.064,zinc)
 });
 sideRoads(put);
 // Side-arm stripes and the yellow court box align with the two real
 // driveway cuts. Use the existing road mesh for all changes of height.
 for(const u of [525.77,550.76])for(const s of both){
  const o=ywAt(u,s*6.292),y=pavementHeight(o.x,o.z);pin(o,.067,'bollard');put(o,d=>{
   if(d)return;
   post(o.x,o.z,y-.014,.811,.067,'#ab4035');
   for(const a of [.271,.572])post(o.x,o.z,y+a,.124,.071,'#ebe7db')
  })
 }
}
function forecourt(put){
 const o=ywAt(ywCourt,-12.26);
 put(o,d=>{
  const {P,B,L}=frame(o);
  if(!d){
   patch(o,22.736,12.53,.049,'#ced0cd','street',6.41);
   patch(ywAt(366,-44.32),104.28,52.19,.012,'#cdcecc','street',6.5);
   patch(ywAt(365.51,-72.43),92.41,6.72,.015,'#ced0c9','laneSlab',3.98);
   const col='#d8ab4b',w=4.33,h=5.193;
   for(const k of both){
    patch(ywMove(o,k*w),.168,2*h+.163,.069,col,'rnWorn16');
    patch(ywMove(o,0,k*h),2*w,.177,.069,col,'rnWorn16');
    patch({...o,a:o.a+k*Math.atan2(h,w)},2*Math.hypot(w,h),.155,.069,col,'rnWorn16')
   }
   for(const u of [338.49,389.71])patch(ywAt(u,-46.25),22.37,13.786,.028,'#afbd8b','grass',3.72);
   return
  }
  for(const k of both)for(let j=0;j<5;j++){
   const p=ywAt(362.63+k*(11.19+j*2.752),-32.51);
   patch(p,.089,5.576,.056,'#efede2','linePaint')
  }
 });
 const stone=ywAt(376.116,-18.462);
 solid(stone,9.19,1.28,2.336,'inscription');
 put(stone,d=>{
  const {B,P}=frame(stone),w=4.52;
  if(!d){
   B(0,.135,0,9.489,.273,1.631,'#554a41');
   const pt=(k,y,f)=>P(k*w,y,f?(.553-y*.219):-.657);
   quad([pt(-1,.256,1),pt(1,.256,1),pt(1,2.227,1),pt(-1,2.227,1)],'#fff','ywCourtName');
   quad([pt(1,.256,0),pt(-1,.256,0),pt(-1,2.227,0),pt(1,2.227,0)],'#51443e');
   quad([pt(-1,2.227,1),pt(1,2.227,1),pt(1,2.227,0),pt(-1,2.227,0)],'#886d5e');
   for(const k of both)quad([pt(k,.256,1),pt(k,.256,0),pt(k,2.227,0),pt(k,2.227,1)],'#53443b','two');
   return
  }
  for(let j=0;j<6;j++){
   B((j-2.5)*1.49,.31,.651,1.263,.139,.34,'#6a8050','hedge');
   B((j-2.5)*1.49,.323,.775,.372,.124,.153,'#e0c88a','litDecor')
  }
 });
 fence(put,ywAt(367.946,-19.926),6.897,1.533,'#41444a');
 fence(put,ywAt(337,-18.927),41.24,1.853,'#414b4a');
 fence(put,ywAt(400.89,-18.891),28.12,1.843,'#414b4a');
 fence(put,ywAt(315.74,-28.252,PI*.5),18.501);
 fence(put,ywAt(415.37,-47.457,PI*.5),57.63);
 const board=ywAt(356.384,-15.17);
 solid(board,4.42,.239,2.43,'notice');
 put(board,d=>{
  const {B,L}=frame(board);
  if(!d){
   B(0,1.609,0,4.414,1.697,.17,'#284879');B(0,1.609,.102,3.805,1.401,.06,'#deddd4');
   for(const k of both)L(k*2.1,.014,0,k*2.1,2.377,0,.074,'#224579');
   B(0,2.453,.076,4.663,.104,.542,'#50595e','fine',true)
  }else for(let i=0;i<4;i++){
   B((i-1.5)*.93,1.988,.14,.772,.091,.02,'#42749c');
   for(let j=0;j<7;j++)B((i-1.5)*.93,1.863-j*.118,.141,.66-(i+j)%3*.1,.029,.02,'#9d9c95')
  }
 });
 const bikes=ywAt(400.6,-22.01);
 put(bikes,d=>{
  const {B,L}=frame(bikes);
  if(!d){
   B(0,2.626,0,26.371,.153,4.57,'#a69f89','roofTin',true);
   for(let j=0;j<=8;j++)L(-12.75+j*3.18,.03,.58,-12.75+j*3.18,2.63,.58,.068,'#757b77')
  }else for(let i=0;i<6;i++){
   const p=ywMove(bikes,(i-2.57)*1.54,-.285);
   scooter(p.x,p.z,-p.a+.041*i,i+2,.021)
  }
 });
 solid(bikes,25.742,1.439,1.24,'cycleRack')
 // The street photo shows a twin floodlight, a two-colour bin pair and
 // a sagging strip of red fabric. Its lettering is too small to identify.
 const light=ywAt(372.13,-26.792);
 pin(light,.116,'flood');
 put(light,d=>{
  if(d)return;
  const {B,L}=frame(light);
  L(0,0,0,0,10.874,0,.108,'#a3a7a2');
  L(-.819,10.74,0,.819,10.74,0,.068,'#6e7576');
  for(const k of both){
   L(k*.741,10.743,0,k*.741,10.537,.4,.038,'#515d60');
   B(k*.456,10.463,.35,.561,.141,.493,'#424950','solid',true);
   B(k*.456,10.396,.427,.517,.029,.388,'#fff8d6','litDecor',true)
  }
 });
 for(const [j,c]of ['#33414b','#8b392f'].entries()){
  const p=ywAt(353.028+j*.691,-12.07);solid(p,.642,.667,1.017,'bin');
  put(p,d=>{
   if(d)return;
   const {B}=frame(p);B(0,.487,0,.594,.936,.593,c);
   B(0,.989,0,.655,.111,.676,'#363b38','solid',true);
   B(0,.818,.317,.348,.079,.041,'#99948b')
  })
 }
 const cloth=ywAt(386.329,-10.468);
 put(cloth,d=>{
  if(d)return;
  const {P,L}=frame(cloth);
  const p=(t,k)=>P((t-.5)*6.284,1.476+t*.49-.671*t*(1-t)*4-k*(.252+t*.446),.164*Math.sin(TAU*t));
  for(const k of both)L(k*3.142,.16,0,k*3.142,k>0?2.072:1.541,0,.036,'#787673');
  for(let j=0;j<9;j++)quad([p(j/9,1),p((j+1)/9,1),p((j+1)/9,0),p(j/9,0)],'#a03931','two')
 })
}
function shelter(put){
 // Two charcoal bays, each with three translucent poster cases. The
 // unobstructed through path is on the kerb side, not through the benches.
 const o=ywAt(ywStop,8.137,PI);
 for(const k of both)solid(ywMove(o,k*2.344,-.261),4.104,.774,2.419,'bench');
 put(o,d=>{
  const {A,B,L}=frame(o),c='#2f393d';
  if(!d)patch(o,12.764,2.762,.029,'#cac7bd','setback',3.549);
  for(const k of both){
   const x=k*2.344;
   if(!d){
    B(x,1.534,-.494,4.168,1.909,.184,c);
    B(x,2.669,.113,4.712,.169,1.86,c,'solid',true);
    B(x,2.566,.897,4.543,.037,.052,'#ffeccb','litDecor',true);
    for(const j of both)L(x+j*1.949,.04,-.448,x+j*1.949,2.622,-.448,.078,c);
    for(let j=0;j<3;j++)A('ywArt',(k>0?3:0)+j,x+(j-1)*1.301,1.512,-.381,1.128,1.593);
    B(x,.552,-.019,3.841,.109,.504,'#a88358','fine',true);
    for(const j of both)B(x+j*1.34,.319,0,.135,.473,.34,c);
    B(k*5.315,1.573,-.31,.176,2.906,.164,c);
    B(k*5.293,1.628,.074,.156,1.976,.996,c);
    A('ywArt',k===1?3:0,k*5.293-k*.092,1.619,.069,.929,1.806,-k*PI/2)
   }else{
    for(const s of both)B(x,.609,-.024+s*.086,3.831,.018,.017,'#685547');
    for(const j of both)L(x+j*1.91,2.169,-.454,x+j*1.911,2.612,.59,.034,zinc)
   }
  }
 });
 for(const k of both)solid(ywMove(o,k*5.304,.066),.196,1.101,2.871,'shelterEnd');
 const bike=ywAt(ywStop-3.862,5.276);
 solid(bike,1.733,.592,1.418,'scooter');
 put(bike,d=>{if(!d)scooter(bike.x,bike.z,PI/2-bike.a,6,.051)})
}
function training(put){
 const gate=ywAt(ywGate,-23.41);
 for(const [x,w] of [[-15.36,11.91],[17.85,12.742]])solid(ywMove(gate,x),w,6.95,4.089,'lodge');
 put(gate,d=>{
  const {B,F,L}=frame(gate);
  if(!d){
   patch(ywAt(ywGate,-55.73),18.937,99.4,.037,'#c1c3c1','street',6.18);
   patch(ywAt(649.28,-36.38),172.73,15.75,.012,'#e0ddcd','laneSlab',3.76);
   patch(ywAt(659.36,-59.74),50.49,44.32,.012,'#e1decf','laneSlab',4.71);
   patch(ywAt(835.39,-33.21),141.22,10.532,.016,'#c9cacc','street',6.71);
   B(1.23,5.689,0,47.123,.808,8.592,'#585c60','solid',true);
   B(1.23,5.339,4.25,47.109,.171,.216,'#d3d3ce');
   for(const [x,w] of [[-15.36,11.91],[17.85,12.742]]){
    B(x,2.03,0,w,4.089,6.95,'#ddd8ca');
    F(x,2.229,3.492,w-.63,2.303,'#b2c2cb','ywClerestory');
    for(const k of both){
     B(x+k*(w*.5-.328),2.726,3.346,.463,5.454,.628,ivory);
     F(x+k*(w*.5+.012),2.229,0,5.511,2.312,'#afbbc0','ywClerestory',k*PI*.5)
    }
    B(x,1.037,3.493,w-.348,.133,.254,'#a39d90');
    for(let j=1;j<6;j++)B(x+(j/6-.5)*(w-.63),2.23,3.533,.083,2.332,.087,'#858f91')
   }
   for(let j=0;j<4;j++){
    const u=-6.278+j*4.182;B(u,5.263,-.158,.127,.046,4.231,'#e4edea','litDecor',true)
   }
   for(let j=0;j<13;j++)patch(ywAt(ywGate+(j-6)*1.237,-9.261),.581,3.884,.069,'#eeeade','rnWorn16');
   return
  }
  for(const k of both){
   L(k*9.032,.1,3.15,k*9.032,5.406,3.15,.135,'#7f847c');
   for(let i=0;i<3;i++)patch(ywMove(gate,k*(6.871+i*1.117),-12.934),.135,13.361,.051,'#eeeee5','rnWorn16')
  }
 });
 // Longitudinal broken lines are visible beyond the gate. They are not
 // public streets and therefore do not create new routing nodes.
 for(let j=0;j<8;j++){
  const p=ywAt(ywGate,-32.84-j*9.498);
  put(p,d=>{
   if(d)return;
   for(const k of both){
    patch(ywMove(p,3.07*k),.128,4.83,.067,ivory,'rnWorn16');
    patch(ywMove(p,8.982*k),.143,9.5,.062,ivory,'rnWorn16')
   }
  })
 }
 const drive=ywAt(754.85,-131.91);
 put(drive,d=>{
  if(d)return;
  patch(ywAt(755.73,-135.3),18.35,69.67,.025,'#c7c9ca','street',6.31);
  patch(ywAt(714.24,-134.28),65.67,9.472,.022,'#cececa','street',6.7);
  ring(drive.x,.044,drive.z,19.176,19.176,7.84,7.84,'#c3c7ca','street',0,TAU,40,6.71);
  ring(drive.x,.059,drive.z,8.057,8.057,7.755,7.755,ivory);
  oval(drive.x,.064,drive.z,7.772,7.772,'#a7b277','grass',32,4.231);
  ring(drive.x,.113,drive.z,7.632,7.632,7.137,7.137,'#a8ac73','hedge',0,TAU,32,1.957)
 });
 fence(put,ywAt(645.6,-17.094),179.651,2.179,'#35584f');
 fence(put,ywAt(837.9,-17.157),109.8,2.181,'#365c51');
 const drum=ywAt(651.58,-67.98);
 pin(drum,1.84,'column');
 put(drum,d=>{
  const {P,B,L}=frame(drum);
  if(!d){
   beam(P(0,0,0),P(0,15.31,0),1.782,1.302,'#e0e2dd','solid',16);
   post(drum.x,drum.z,15.23,.634,1.86,'#e2e4e0','solid',18);
   B(0,.619,0,5.672,1.318,5.676,'#b0b0ab')
  }else for(let i=0;i<8;i++)L(1.58*Math.sin(i*PI/4),14.546,1.58*Math.cos(i*PI/4),1.58*Math.sin(i*PI/4),15.89,1.58*Math.cos(i*PI/4),.027,zinc)
 });
 // The ring-headed mast is in gEast, on the verge to the LEFT facing east.
 const mast=ywAt(728.747,-11.814);pin(mast,.381,'ringMast');
 put(mast,d=>{
  const {P,B,L}=frame(mast);
  if(!d){
   beam(P(0,0,0),P(0,19.41,0),.38,.168,'#ced1ce','solid',9);
   for(const [h,r]of [[16.454,.873],[19.361,2.019]]){
    ring(mast.x,h,mast.z,r,r,r-.194,r-.194,'#949b99','two');
    for(let i=0;i<12;i++){
     const p=a=>P(r*Math.sin(a),h,r*Math.cos(a));
     beam(p(i*PI/6),p((i+1)*PI/6),.093,.093,'#828885','solid',5)
    }
   }
   for(let i=0;i<6;i++)for(const h of [10.953,14.206]){
    B(Math.sin(i*PI/3)*.481,h,Math.cos(i*PI/3)*.481,.219,1.92,.234,i%2?'#b5bcbf':'#e4e1da')
   }
  }
  for(let j=0;j<(d?12:6);j++){
   const a=j*TAU/(d?12:6),c=Math.cos(a),s=Math.sin(a);
   if(d)L(0,19.311,0,c*1.97,19.311,s*1.97,.036,zinc);
   else L(c*.817,16.455,s*.817,c*1.744,19.346,s*1.744,.034,zinc)
  }
 })
}
function grounds(put){
 for(const [u,v,w,d,c,m,r]of [
  [44.43,-40.14,41.47,61.578,'#819467','grass',5.31],
  [42.94,56.71,37.87,92.404,'#899a71','grass',5.73],
  [204.13,-45.87,204.44,54.3,'#92a683','grainRows',10.66],
  [187.72,-147.3,57.85,83.22,'#c7af86','grainRows',9.637],
  [371.4,-144.76,300.32,92.27,'#c4ae82','grainRows',10.76],
  [474.79,-46.75,95.434,52.92,'#c6b497','grainRows',9.544],
  [257.55,91.362,313.41,136.42,'#d9d3c1','laneSlab',5.723],
  [326.65,171.38,358.41,26.169,'#ccc5b3','laneSlab',5.43],
  [464.64,82.422,92.43,118.56,'#9ba174','grass',4.892],
  [688.17,65.46,232.12,93.46,'#83946f','grass',5.314],
  [684.4,187.82,252.08,113.8,'#c1bfb2','laneSlab',6.43],
  [793.84,-63.96,39.66,49.26,'#8ca370','grass',5.16],
  [707.59,-28.64,59.633,20.232,'#b3c18a','grass',5.72],
  [589.48,-27.17,55.19,17.94,'#94ac75','grass',5.19],
  [789.51,37.1,43.54,27.82,'#89a677','grass',4.36],
  [873.91,79.71,90.91,84.12,'#91a677','grass',5.87],
  [948.15,69.33,27.49,104.76,'#849c6b','grass',6.02],
  [949.45,219.04,29.94,140.325,'#849c6b','grass',6.43],
  [938.13,-57.16,47.18,76.51,'#889c72','grass',6.28],
  [853.37,-17.94,127.85,18.35,'#98ad7b','grass',6.33]
 ]){
  const n=Math.ceil(w/84.3);
  for(let j=0;j<n;j++){
   const p=ywAt(u+(j+.5-n*.5)*w/n,v);
   put(p,detail=>{if(!detail)patch(p,w/n+.009,d,.004,c,m,r)})
  }
 }
 // At the confluence the generic banks cross one another. Only replace
 // the strips inside water, leaving the original solid-bank edges intact.
 const join=ywAt(91.3,-82.6);
 put(join,d=>{
  if(d)return;
  patch({...join,a:join.a+PI*.5+.127},18.59,15.659,-.00091,'#fff','water');
  patch(join,21.714,12.752,-.00052,'#fff','water')
 });
 const pipe=ywAt(80.034,8.836);
 put(pipe,d=>{
  if(d)return;
  const {L,B}=frame(pipe);
  L(-10.67,.491,0,10.67,.491,0,.144,'#8caaa9','solid',8);
  for(let i=-2;i<=2;i++){
   const x=i*4.621;
   B(x,.302,-.391,.188,.151,.989,'#757975');
   L(x-.067,.491,0,x+.067,.491,0,.169,'#5a777c','solid',8)
  }
 });
 fence(put,ywAt(260.41,20.351),313.483,1.683,'#41584e');
 fence(put,ywAt(683.13,20.231),251.48,1.588,'#45483e');
 // Separate service opening and parking apron on the east of the works.
 for(const [u,v,w,d]of [[400.47,85.51,20.131,124.57],[446.42,150.617,117.234,24.968]]){
  const p=ywAt(u,v);
  put(p,detailed=>{if(!detailed)patch(p,w,d,.011,'#d7ccba','laneSlab',4.91)})
 }
}
function cars(put){
 const park=(o,index,across=false)=>{
  // Imported cars face local -z. On the north bank they face west.
  const p={...o,a:o.a+(across?0:PI*.5)};
  solid(p,1.837,4.447,1.633,'car');
  put(p,d=>{if(!d)parked(p.x,p.z,-p.a,index,across?.051:.044,false)})
 };
 for(const [s,list] of [[-1,[[327.8,1],[334.6,6],[340.7,11],[346.9,7],[388.4,5],[394.95,7],[401.2,4],[407.5,0],[421.54,7],[704.1,1],[714.9,7],[726.11,0],[732.6,7],[740.23,4],[781.81,7],[792.164,5]]],
                       [1,[[351.41,5],[663.44,0],[670.43,3],[686.5,7],[712.56,7],[738.1,4],[746.92,11],[754.12,1],[760.21,7],[766.89,4]]]]){
  for(const [u,j]of list)park(ywAt(u,s*4.944,s<0?PI:0),j)
 }
 for(const u of [337.438,340.214,345.704,348.432,351.17,374.18,377.03,379.771,385.19,388.03,390.829,393.628])
  park(ywAt(u,-32.532),Math.floor(u*100)%12,true);
 for(const [u,j]of [[835.39,7],[841.68,11],[847.87,0],[854.28,5],[861.12,7],[867.3,4],[876.15,7]])
  park(ywAt(u,-4.94,PI),j);
 // East of the T, two rows face the central aisle, not the through
 // carriageway. The marked bays follow the image; occupancy is illustrative.
 const open=new Set([0,2,3,6,9,10,13,14,16,19,22,23,27,31]);
 for(const s of both)for(let j=0;j<32;j++){
  const u=831.5+j*2.729,p=ywAt(u,26.61),b=ywAt(u,26.61+6.252*s,s>0?0:PI);
  put(p,d=>{
   if(!d){
    if(s===1)patch(p,2.748,18.65,.027,'#c4c5c1','street',5.911);
    patch(ywMove(b,1.347),.082,5.286,.046,'#eae9dc','rnWorn16')
   }
  });
  if(!open.has(s>0?j:(j*7+2)%32)&&clear(b,1.513))park(b,(j*7+19+s*2)%12,true)
 }
 const turn=ywAt(827,25.226);
 put(turn,d=>{if(!d)patch(turn,7.114,8.361,.029,'#c4c5c1','street',6.461)});
 for(const [j,v] of [43.34,46.17,48.93,55.03,60.67,63.36,77.35,80.09,82.77,85.54,91.43,94.17,96.99,99.71,105.42,108.27,113.81].entries())
  park(ywAt(920.32,v,-PI*.5),[5,7,0,11,7,2,7,11][j%8],true);
 for(const j of [0,3,5,8])park(ywAt(904.22+2.66*j,-41.536,PI),[6,7,0,5][j%4],true)
}
export function initYongwei(entry){
 ywMaterials();
 const put=(p,fn)=>{const c=entry(p.x,p.z);(c.yongwei??=[]).push(fn)};
 streets[2].ywCrossing=ywCrossing;
 for(const b of yongweiBlocks)put(b,detail=>ywBuilding(b,detail));
 footRails();grounds(put);forecourt(put);shelter(put);training(put);
 gridLine(put);pavementScene(put);ywEast(put,{solid,pin,frame,patch,fence});cars(put);rowTrees(put,seeded(678341))
}
export function* drawYongwei(tasks,detail){
 for(const task of tasks){task(detail);yield}
}
