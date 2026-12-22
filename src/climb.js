// Only real, solid geometry can take a grip — road guardrails, fences,
// planters, retaining walls, campus low blocks, and low city buildings.
// No raycast against draw meshes: the same collision bodies drive both
// movement and parkour before and after visual tiles stream in.
import {collisions,groundHeight,inPoly} from './layout.js';

const bins=new Map(),key=(x,z)=>Math.floor(x/12)*10007+Math.floor(z/12);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const range=(a,b,t)=>ease((t-a)/(b-a));

let townApi=null;
export function bindTownClimb(api){townApi=api}

export const climbList=[];

export function addLedge(body,surface,crest){
 if(!body)return;
 const {x,z,outline:P}=body;
 let w=body.w??2*body.a,d=body.d??2*body.b,u=1,v=0;
 if(P?.length===4){
  const [a,b,c]=P,A=b[0]-a[0],B=b[1]-a[1];
  w=Math.hypot(A,B);d=Math.hypot(c[0]-b[0],c[1]-b[1]);
  if(w<.001||d<.001)return;
  u=A/w;v=B/w
 }
 if(w<d){[w,d]=[d,w];[u,v]=[-v,u]}
 const base=Math.max(0,Number.isFinite(body.base)?body.base:Number.isFinite(body.lo)?body.lo:0);
 const top=crest??body.hi??body.top??body.skylineH??body.h;
 const height=top-base;
 if(!(w>=.72&&d>=.03&&d<=24&&Number.isFinite(top)&&height>=.52&&height<=4.6))return;
 const a={x,z,u,v,len:w/2,r:d/2,top,base,surface:surface||'stone',outline:P||null,body};
 body.climbTop=top;
 climbList.push(a);
 const X=Math.abs(u)*a.len+Math.abs(v)*a.r+2.4,Z=Math.abs(v)*a.len+Math.abs(u)*a.r+2.4;
 for(let i=Math.floor((x-X)/12);i<=Math.floor((x+X)/12);i++)for(let j=Math.floor((z-Z)/12);j<=Math.floor((z+Z)/12);j++){
  const id=i*10007+j;if(!bins.has(id))bins.set(id,[]);bins.get(id).push(a)
 }
}

export function streetLedge(b){
 if(!b)return;
 if(b.ywPart==='fence'||b.northFixture==='fence'||b.bxFixture==='fieldFence'||b.object==='street balusters'||b.streetFixture==='rail'||b.streetFixture==='fence')addLedge(b,'rail');
 else if(b.climbSurface)addLedge(b,b.climbSurface,b.crest);
 else if(b.crates||b.object==='planter')addLedge(b,'stone')
}

function baseGroundAt(x,z){
 const g=groundHeight(x,z,0);
 const b=townApi?.bridgeLift?townApi.bridgeLift(x,z):0;
 return Math.max(0,Number.isFinite(g)?g:0,Number.isFinite(b)?b:0)
}

function liftAllowed(p,top,baseG,isRail){
 const lift=top-p.h;
 if(top>baseG+6.5)return false;
 if(p.air){
  const minTop=baseG+(isRail?.42:.52);
  return top>=minTop&&lift>=-.12&&lift<=3.75
 }
 const minLift=isRail?.35:.48;
 const maxLift=isRail?2.65:4.05;
 return lift>=minLift&&lift<=maxLift
}

// Raycast inward from a face point across a closed polygon to measure its
// true thickness along the climb normal (distinguishes thin walls vs roofs).
function rayPolygonDepth(qx,qz,nx,nz,P,fallback){
 const ox=qx+nx*.02,oz=qz+nz*.02;
 let minT=Infinity;
 for(let j=P.length-1,i=0;i<P.length;j=i++){
  const ax=P[j][0],az=P[j][1],ex=P[i][0]-ax,ez=P[i][1]-az;
  const denom=nx*ez-nz*ex;
  if(Math.abs(denom)<1e-7)continue;
  const wx=ax-ox,wz=az-oz;
  const t=(wx*ez-wz*ex)/denom;
  const u=(wx*nz-wz*nx)/denom;
  if(t>.01&&u>=-1e-4&&u<=1+1e-4&&t<minT)minT=t
 }
 return Number.isFinite(minT)?minT+.02:fallback
}

function nearestPolygonFace(px,pz,P,dx,dz,fallbackDepth){
 if(inPoly(px,pz,P))return null;
 let bestScore=Infinity,best=null;
 for(let j=P.length-1,i=0;i<P.length;j=i++){
  const ax=P[j][0],az=P[j][1],bx=P[i][0],bz=P[i][1];
  const ex=bx-ax,ez=bz-az,L=Math.hypot(ex,ez);
  if(L<.55)continue;
  const tx=ex/L,tz=ez/L;
  const s=(px-ax)*tx+(pz-az)*tz;
  const margin=Math.min(.22,L*.16);
  if(s<margin||s>L-margin)continue;
  const qx=ax+tx*s,qz=az+tz*s;
  const vx=px-qx,vz=pz-qz;
  // Determine inward normal pointing into polygon P.
  let nx=-tz,nz=tx;
  const side=vx*nx+vz*nz;
  if(Math.abs(side)>1e-5){
   if(side>0){nx=-nx;nz=-nz}
  }else if(!inPoly(qx+nx*.06,qz+nz*.06,P)){
   nx=-nx;nz=-nz
  }
  const dot=dx*nx+dz*nz;
  if(dot<.38)continue;
  const gap=-(vx*nx+vz*nz);
  if(gap<-.25||gap>1.85)continue;
  const score=Math.max(0,gap)+(1-dot)*.9;
  if(score<bestScore){
   bestScore=score;
   const thickness=rayPolygonDepth(qx,qz,nx,nz,P,fallbackDepth);
   best={nx,nz,dot,gap,u:tx,v:tz,len:L*.5,cx:(ax+bx)*.5+nx*thickness*.5,cz:(az+bz)*.5+nz*thickness*.5,thickness}
  }
 }
 return best
}

function nearestBoxFace(px,pz,cx,cz,hx,hz,dx,dz){
 if(Math.abs(px-cx)<hx-.02&&Math.abs(pz-cz)<hz-.02)return null;
 const faces=[
  {nx:1,nz:0,u:0,v:1,along:pz-cz,halfLen:hz,gap:(cx-hx)-px,thickness:hx*2},
  {nx:-1,nz:0,u:0,v:1,along:pz-cz,halfLen:hz,gap:px-(cx+hx),thickness:hx*2},
  {nx:0,nz:1,u:1,v:0,along:px-cx,halfLen:hx,gap:(cz-hz)-pz,thickness:hz*2},
  {nx:0,nz:-1,u:1,v:0,along:px-cx,halfLen:hx,gap:pz-(cz+hz),thickness:hz*2}
 ];
 let bestScore=Infinity,best=null;
 for(const f of faces){
  if(f.halfLen<.28)continue;
  const margin=Math.min(.22,f.halfLen*.25);
  if(Math.abs(f.along)>f.halfLen-margin)continue;
  const dot=dx*f.nx+dz*f.nz;
  if(dot<.38)continue;
  if(f.gap<-.25||f.gap>1.85)continue;
  const score=Math.max(0,f.gap)+(1-dot)*.9;
  if(score<bestScore){
   bestScore=score;
   best={nx:f.nx,nz:f.nz,dot,gap:f.gap,u:f.u,v:f.v,len:f.halfLen,cx,cz,thickness:f.thickness}
  }
 }
 return best
}

// Dynamic, zero-memory affordance check across:
// (1) Road guardrails (medians, refugeRails, outerIslands, bridge center rail)
// (2) Registered climbList ledges (campus/site fences, balusters, planters)
// (3) City low buildings (kiosks, booths, retaining walls, 1-story roofs)
// (4) Campus low blocks in layout.js collisions
export function ledgeAt(p){
 if(!p||p.climbing)return null;
 const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw);
 const maxDist=p.run?2.15:1.85;
 const baseG=baseGroundAt(p.x,p.z);
 let bestScore=Infinity,out=null;

 const offer=(cand)=>{
  const dist=Math.max(0,cand.gap)/Math.max(.45,cand.dot);
  if(cand.gap<-.25||cand.gap>1.85||dist>maxDist)return;
  const bonus=cand.surface==='rail'?-.12:0;
  const score=Math.max(0,cand.gap)+(1-cand.dot)*.9+bonus;
  if(score>=bestScore)return;
  bestScore=score;
  out=cand
 };

 // (A) Road guardrails from town.js spatial bins
 if(townApi?.bin){
  const cell=townApi.bin(p.x,p.z);
  const railTop=baseG+1.04;
  const railLiftOk=liftAllowed(p,railTop,baseG,true);

  if(railLiftOk&&cell.streets){
   for(const e of cell.streets){
    const onBridgeDeck=!!(e.deck&&townApi.onDeck&&townApi.onDeck(p.x,p.z,0));
    const dx0=p.x-e.a.x,dz0=p.z-e.a.z;
    const t=dx0*e.u+dz0*e.v,s=dz0*e.u-dx0*e.v;

    // Bridge center median barrier (S226 deckRail center divider only — never vault outer parapet!)
    if(onBridgeDeck){
     const halfR=.57;
     if(t>=e.deck[0]+.2&&t<=e.deck[1]-.2){
      const gap=Math.abs(s)-halfR;
      if(gap>=-.25&&gap<=1.85){
       const side=s>0?-1:1,nx=-e.v*side,nz=e.u*side,dot=dx*nx+dz*nz;
       if(dot>=.38){
        const pt=e.point((e.deck[0]+e.deck[1])*.5,0);
        const a={x:pt.x,z:pt.z,u:e.u,v:e.v,len:(e.deck[1]-e.deck[0])*.5,r:halfR,top:railTop,surface:'rail'};
        offer({a,nx,nz,dot,gap,top:railTop,lift:railTop-p.h,low:true,mode:'vault',thickness:halfR*2,heading:Math.atan2(nx,-nz),surface:'rail'})
       }
      }
     }
     continue
    }

    if(e.deck&&townApi.onDeck&&townApi.onDeck(p.x,p.z,1))continue;

    // 1. Central road median guardrails (e.medians)
    if(e.medians?.length){
     const halfR=Math.max(.06,e.profile?.mid||0);
     const thickness=halfR*2;
     if(thickness<=2.6){
      const gap=Math.abs(s)-halfR;
      if(gap>=-.25&&gap<=1.85){
       const side=s>0?-1:1,nx=-e.v*side,nz=e.u*side,dot=dx*nx+dz*nz;
       if(dot>=.38){
        for(const [mA,mB] of e.medians){
         const span=mB-mA;if(span<.3)continue;
         const pad=Math.min(.15,span*.12);
         if(t<mA+pad||t>mB-pad)continue;
         const pt=e.point((mA+mB)*.5,0);
         const a={x:pt.x,z:pt.z,u:e.u,v:e.v,len:span*.5,r:halfR,top:railTop,surface:'rail'};
         offer({a,nx,nz,dot,gap,top:railTop,lift:railTop-p.h,low:true,mode:'vault',thickness,heading:Math.atan2(nx,-nz),surface:'rail'});
         break
        }
       }
      }
     }
    }

    // 2. Side / crossing refuge guardrails (e.refugeRails)
    if(e.refugeRails?.length){
     for(const f of e.refugeRails){
      const fx=p.x-f.a.x,fz=p.z-f.a.z;
      const ft=fx*f.u+fz*f.v,fs=fz*f.u-fx*f.v;
      const pad=Math.min(.15,f.L*.12);
      if(ft<pad||ft>f.L-pad)continue;
      const halfR=Math.max(.066,(f.w||.132)*.5);
      const gap=Math.abs(fs)-halfR;
      if(gap<-.25||gap>1.85)continue;
      const side=fs>0?-1:1,nx=-f.v*side,nz=f.u*side,dot=dx*nx+dz*nz;
      if(dot<.38)continue;
      const a={x:f.x,z:f.z,u:f.u,v:f.v,len:f.L*.5,r:halfR,top:railTop,surface:'rail'};
      offer({a,nx,nz,dot,gap,top:railTop,lift:railTop-p.h,low:true,mode:'vault',thickness:halfR*2,heading:Math.atan2(nx,-nz),surface:'rail'})
     }
    }

    // 3. Outer lane-divider islands / rails (e.outerIslands)
    if(e.outerIslands?.length){
     for(const edge of e.outerIslands){
      if(edge.kind==='platform')continue;
      const span=edge.end-edge.start;if(span<.3)continue;
      const pad=Math.min(.15,span*.12);
      if(t<edge.start+pad||t>edge.end-pad)continue;
      const aPos=s*edge.side;
      const midA=(edge.inner+edge.outer)*.5,halfR=Math.max(.06,(edge.outer-edge.inner)*.5);
      const thickness=halfR*2;
      if(thickness>2.6)continue;
      const da=aPos-midA,gap=Math.abs(da)-halfR;
      if(gap<-.25||gap>1.85)continue;
      const dirS=(da>0?-1:1)*edge.side;
      const nx=-e.v*dirS,nz=e.u*dirS,dot=dx*nx+dz*nz;
      if(dot<.38)continue;
      const pt=e.point((edge.start+edge.end)*.5,midA*edge.side);
      const a={x:pt.x,z:pt.z,u:e.u,v:e.v,len:span*.5,r:halfR,top:railTop,surface:'rail'};
      offer({a,nx,nz,dot,gap,top:railTop,lift:railTop-p.h,low:true,mode:'vault',thickness,heading:Math.atan2(nx,-nz),surface:'rail'})
     }
    }
   }
  }

  // (B) City low buildings, kiosks, retaining walls, planters, fences (bin.buildings)
  if(cell.buildings){
   for(const b of cell.buildings){
    if(Math.abs(p.x-b.x)>b.w*.5+2.2||Math.abs(p.z-b.z)>b.d*.5+2.2)continue;
    const top=townApi.buildingTopY(b);
    if(!Number.isFinite(top))continue;
    const isFence=b.ywPart==='fence'||b.northFixture==='fence'||b.bxFixture==='fieldFence'||b.object==='street balusters'||b.streetFixture==='rail'||b.streetFixture==='fence';
    if(!liftAllowed(p,top,baseG,isFence))continue;
    if(!p.air&&p.h>=top-.12)continue;
    const face=b.outline?.length>=3
     ?nearestPolygonFace(p.x,p.z,b.outline,dx,dz,Math.min(b.w,b.d))
     :nearestBoxFace(p.x,p.z,b.x,b.z,b.w*.5,b.d*.5,dx,dz);
    if(!face)continue;
    const lift=top-p.h;
    const surface=isFence?'rail':(b.climbSurface||'stone');
    const isThin=face.thickness<=1.25;
    if(isThin&&!isFence&&lift>2.65)continue;
    const mode=isThin&&lift<=2.65?'vault':'mantle';
    if(mode==='mantle'&&face.thickness<.52)continue;
    const low=mode==='vault'?lift<=1.45:lift<=1.35;
    const a={x:face.cx,z:face.cz,u:face.u,v:face.v,len:face.len,r:face.thickness*.5,top,surface,outline:b.outline||null};
    offer({a,nx:face.nx,nz:face.nz,dot:face.dot,gap:face.gap,top,lift,low,mode,thickness:face.thickness,heading:Math.atan2(face.nx,-face.nz),surface})
   }
  }
 }

 // (C) Registered climbList ledges (fences, siteKit walls, tagged ledges)
 const walls=bins.get(key(p.x,p.z));
 if(walls){
  for(const a of walls){
   const isRail=a.surface==='rail';
   if(!liftAllowed(p,a.top,baseG,isRail))continue;
   if(!p.air&&p.h>=a.top-.12)continue;
   const lx=p.x-a.x,lz=p.z-a.z;
   const along=lx*a.u+lz*a.v,signed=lz*a.u-lx*a.v;
   // Check primary long faces, plus short end faces when thick (>1.2m)
   const candidates=[];
   const mLong=Math.min(.22,a.len*.25);
   if(Math.abs(along)<=a.len-mLong){
    const side=signed>0?-1:1;
    candidates.push({nx:-a.v*side,nz:a.u*side,u:a.u,v:a.v,len:a.len,gap:Math.abs(signed)-a.r,thickness:a.r*2})
   }
   if(a.r>=.55){
    const mShort=Math.min(.22,a.r*.25);
    if(Math.abs(signed)<=a.r-mShort){
     const side=along>0?-1:1;
     candidates.push({nx:a.u*side,nz:a.v*side,u:-a.v,v:a.u,len:a.r,gap:Math.abs(along)-a.len,thickness:a.len*2})
    }
   }
   for(const f of candidates){
    const dot=dx*f.nx+dz*f.nz;
    if(dot<.38||f.gap<-.25||f.gap>1.85)continue;
    const lift=a.top-p.h;
    const isThin=f.thickness<=1.25;
    const mode=isThin&&lift<=2.65?'vault':'mantle';
    if(mode==='mantle'&&f.thickness<.52)continue;
    const low=mode==='vault'?lift<=1.45:lift<=1.35;
    const proxy={x:a.x,z:a.z,u:f.u,v:f.v,len:f.len,r:f.thickness*.5,top:a.top,surface:a.surface,outline:a.outline};
    offer({a:proxy,nx:f.nx,nz:f.nz,dot,gap:f.gap,top:a.top,lift,low,mode,thickness:f.thickness,heading:Math.atan2(f.nx,-f.nz),surface:a.surface})
   }
  }
 }

 // (D) Campus low blocks in layout.js collisions
 if(p.x>=-370&&p.x<=130&&p.z>=-395&&p.z<=8){
  for(const b of collisions){
   if(b.r)continue;
   if(Math.abs(p.x-b.x)>b.a+2.2||Math.abs(p.z-b.z)>b.b+2.2)continue;
   const bBase=Math.max(0,b.base||0);
   if(b.top-bBase>4.6||b.top>baseG+6.5||p.h+2.0<bBase)continue;
   if(!liftAllowed(p,b.top,baseG,false))continue;
   if(!p.air&&p.h>=b.top-.12)continue;
   const face=nearestBoxFace(p.x,p.z,b.x,b.z,b.a,b.b,dx,dz);
   if(!face)continue;
   const lift=b.top-p.h;
   const isThin=face.thickness<=1.25;
   const mode=isThin&&lift<=2.65?'vault':'mantle';
   if(mode==='mantle'&&face.thickness<.52)continue;
   const low=mode==='vault'?lift<=1.45:lift<=1.35;
   const a={x:b.x,z:b.z,u:face.u,v:face.v,len:face.len,r:face.thickness*.5,top:b.top,surface:'stone'};
   offer({a,nx:face.nx,nz:face.nz,dot:face.dot,gap:face.gap,top:b.top,lift,low,mode,thickness:face.thickness,heading:Math.atan2(face.nx,-face.nz),surface:'stone'})
  }
 }

 return out
}

// Combined elevated roof / platform support across the entire world:
// (1) City low buildings (via town.js cityRoofSupport)
// (2) Thick climbList ledges / platforms (siteKit, streetLedge)
// (3) Campus low blocks (up to 6.5m)
export function roofSupportAt(x,z,h){
 if(!Number.isFinite(h))return -Infinity;
 let best=-Infinity;
 if(townApi?.cityRoofSupport){
  const cityTop=townApi.cityRoofSupport(x,z,h);
  if(cityTop>best)best=cityTop
 }
 const walls=bins.get(key(x,z));
 if(walls){
  const baseY=baseGroundAt(x,z);
  for(const a of walls){
   if(a.r<.26||a.top<=baseY+.28||a.top>baseY+6.5||h<a.top-.42)continue;
   if(a.outline&&townApi?.touchesOutline){
    if(!townApi.touchesOutline(x,z,.24,a.outline))continue
   }else{
    const lx=x-a.x,lz=z-a.z;
    const along=lx*a.u+lz*a.v,signed=lz*a.u-lx*a.v;
    if(Math.abs(along)>a.len+.24||Math.abs(signed)>a.r+.24)continue
   }
   if(a.top>best)best=a.top
  }
 }
 if(x>=-365&&x<=125&&z>=-392&&z<=4){
  const baseY=baseGroundAt(x,z);
  for(const b of collisions){
   if(b.r)continue;
   const bBase=Math.max(0,b.base||0);
   if(b.top-bBase>6.5||b.top<=baseY+.28||b.top>baseY+6.5||h<b.top-.42)continue;
   if(Math.min(b.a,b.b)<.26)continue;
   if(Math.abs(x-b.x)<b.a+.24&&Math.abs(z-b.z)<b.b+.24){
    if(b.top>best)best=b.top
   }
  }
 }
 return best
}

function point(c,d){return {x:c.x+d*c.nx,z:c.z+d*c.nz}}

// Smooth athletic trajectory for both 'vault' (over guardrails / thin walls)
// and 'mantle' (hoisting up onto low building roofs / terraces).
function track(c,t){
 const {catchAt:A,upAt:B,midAt:C,farAt:D,end:E,high,base,top,rest,near,far,exit,grip,mode}=c;
 let d,h;
 if(t<A){
  const a=range(0,A,t);
  d=near*a;h=mix(base,grip,a)
 }else if(t<B){
  d=near;h=mix(grip,high,range(A,B,t))
 }else if(t<D){
  const q=range(B,D,t);
  d=mix(near,far,q);
  const arc=.031*Math.sin(Math.PI*clamp((t-B)/(D-B),0,1))**2;
  h=mode==='mantle'?mix(high,rest,range(C,D,t))+arc:high+arc
 }else{
  const q=range(D,E,t);
  d=mix(far,exit,q);
  h=mix(mode==='mantle'?rest:high,rest,q)
 }
 const catchHand=range(0,A*.93,t)*(1-range(A+(B-A)*.26,B+.045,t));
 const over=range(A*.55,B,t)*(1-range(C,D+(E-D)*.49,t));
 const tuck=range(A*.51,B,t)*(1-range(D,E,t));
 const lift=range(0,A,t)*(1-range(A,B,t));
 const landing=range(D,E,t)*(1-range(E,E+.08,t));
 const dip=c.low?.25:.055;
 const crouch=dip*lift+(c.low?.42:.46)*tuck+.16*landing;
 const y=top-h;
 return {
  d,h,catchHand,over,tuck,lift,landing,crouch,
  handZ:d-c.gap+.027,handY:y+.056,
  eyeOffset:-crouch,
  look:-(c.low?.21:.06)*lift-.18*tuck-.045*landing
 }
}

function tryVault(p,wall,hit,ground,wet){
 const {gap,top,low,surface}=wall;
 const thickness=wall.thickness??(wall.a.r*2);
 const base=p.h;
 const startG=ground(p.x,p.z,base);
 const baseRef=p.air?Math.min(base,Number.isFinite(startG)?startG:base):base;
 const near=Math.max(0,gap-.32);
 const mid=Math.max(near+.08,gap+thickness*.5);
 const far=Math.max(mid+.2,gap+thickness+.36);
 const baseExit=far+.32;

 // Try primary exit plus slight adjustments in case a curb/post is right on the spot.
 for(const delta of [0,-.12,.18]){
  const exit=baseExit+delta;
  const dstX=p.x+exit*wall.nx,dstZ=p.z+exit*wall.nz;
  if(wet&&wet(dstX,dstZ,.30))continue;
  const rest=ground(dstX,dstZ,baseRef);
  if(!Number.isFinite(rest))continue;
  if(Math.abs(rest-baseRef)>.95||top-rest>3.2)continue;
  if(hit&&hit(dstX,dstZ,rest+.02,.30))continue;

  const baseG=Math.max(Number.isFinite(startG)?startG:0,rest,townApi?.bridgeLift?townApi.bridgeLift(dstX,dstZ):0);
  const high=surface==='rail'?Math.max(top+.06,baseG+1.08):top+.05;
  const grip=Math.max(base,top-1.62);

  // Snappy athletic timing (~0.52s for guardrails/low rails, ~0.85s for taller thin walls)
  const A=(low?.11:.17)+Math.max(0,gap-.45)*.065;
  const B=A+(low?.15:.30);
  const C=B+(low?.08:.12)+Math.min(thickness,2.2)*(low?.065:.08);
  const D=2*C-B;
  const E=D+(low?.14:.20+Math.max(.3,top-rest)*.06);

  const c={
   ...wall,mode:'vault',x:p.x,z:p.z,base,mid,near,far,exit,high,grip,rest,
   catchAt:A,upAt:B,midAt:C,farAt:D,end:E,
   t:0,phase:low?'vault':'reach',wait:0,retreat:false,commit:true,startedAir:!!p.air
  };

  // Verify overhead clearance along the arc across the obstacle (no clipping into taller adjacent walls)
  let blocked=false;
  const steps=Math.max(10,Math.ceil(E*48));
  for(let j=1;j<=steps;j++){
   const f=track(c,E*j/steps);
   const pt=point(c,f.d);
   if(hit&&hit(pt.x,pt.z,f.h,.26)){blocked=true;break}
  }
  if(!blocked)return c
 }
 return null
}

function tryMantle(p,wall,hit,ground,wet){
 const {gap,top}=wall;
 const thickness=wall.thickness??(wall.a.r*2);
 if(thickness<.50)return null;
 const base=p.h;
 const near=Math.max(0,gap-.32);
 const climbLift=Math.max(.3,top-base);
 const prefInset=Math.min(.65,Math.max(.36,thickness*.42));

 for(const inset of [prefInset,Math.min(.44,thickness*.45)]){
  const far=Math.max(near+.28,gap+inset);
  const mid=near+(far-near)*.55;
  const exit=far;
  const dstX=p.x+exit*wall.nx,dstZ=p.z+exit*wall.nz;
  if(wet&&wet(dstX,dstZ,.26))continue;
  // Check that rooftop landing space is clear of taller adjacent structures
  if(hit&&hit(dstX,dstZ,top+.08,.28))continue;

  const high=top+.06;
  const rest=top;
  const grip=Math.max(base,top-1.64);
  const fastMantle=climbLift<=1.45;
  const A=(fastMantle?.12:.14)+Math.max(0,gap-.45)*.055;
  const B=A+clamp(.22+climbLift*.095,.22,.44);
  const C=B+.11;
  const D=C+.14;
  const E=D+.10;

  const c={
   ...wall,mode:'mantle',low:fastMantle,x:p.x,z:p.z,base,mid,near,far,exit,high,grip,rest,
   catchAt:A,upAt:B,midAt:C,farAt:D,end:E,
   t:0,phase:'reach',wait:0,retreat:false,commit:true,startedAir:!!p.air
  };

  // Check pull-up & step-onto-roof clearance (never blocks on the building itself since h >= top - 0.08)
  let blocked=false;
  for(const frac of [.55,.75,.9,1]){
   const f=track(c,B+(E-B)*frac);
   const pt=point(c,f.d);
   if(hit&&hit(pt.x,pt.z,Math.max(f.h,top+.06),.25)){blocked=true;break}
  }
  if(!blocked)return c
 }
 return null
}

export function beginClimb(p,wall,hit,ground,wet){
 if(!wall||p.climbing)return false;
 const mode=wall.mode||(wall.thickness>1.25?'mantle':'vault');
 let c=mode==='mantle'?tryMantle(p,wall,hit,ground,wet):tryVault(p,wall,hit,ground,wet);
 // If a medium-thick wall's far side is blocked/water, fall back to mantling onto its top!
 if(!c&&mode==='vault'&&wall.surface!=='rail'&&(wall.thickness??wall.a.r*2)>=.55){
  c=tryMantle(p,wall,hit,ground,wet)
 }
 if(!c)return false;
 Object.assign(c,track(c,0));
 p.climbing=c;
 p.air=true;p.walking=p.run=false;p.vx=p.vy=p.vz=p.rise=0;
 return true
}

// Mid-air ledge grab helper: call when player is airborne and pressing Space
// or holding forward (W) near a building eave (2.5m-4.4m) or guardrail.
export function autoGrabAirLedge(p,hit,ground,wet){
 if(!p||!p.air||p.climbing)return false;
 const wall=ledgeAt(p);
 if(!wall||wall.gap>1.55)return false;
 return beginClimb(p,wall,hit,ground,wet)
}

export function directClimb(p,sign){
 const c=p.climbing;if(!c||c.retreat)return;
 if(sign<0&&!c.low&&c.t<=c.midAt+.02){c.retreat=true;c.wait=0}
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
 const {catchAt:A,upAt:B,midAt:C,farAt:D,end:E,low,mode}=c;
 if(axis<-.35)directClimb(p,-1);
 const old=c.t;
 let t=old+(c.retreat?-dt*1.15:dt);
 if(!c.retreat&&!c.commit&&!low){
  if(old<=A&&t>A){
   c.wait+=dt;
   if(c.wait<.12||axis<.25)t=A;
   if(c.wait>6)c.retreat=true
  }
 }
 if(cue){
  if(old<A&&t>=A)cue('grab',c.surface);
  if(old<=A&&t>A)cue('push',c.surface);
  if(old<B&&t>=B&&(!low||mode==='mantle'))cue('step',c.surface);
  if(c.retreat&&old>A&&t<=A)cue('drop',c.surface)
 }
 const f=track(c,clamp(t,0,E));
 const phase=c.retreat?'retreat':mode==='vault'&&low?'vault':t<A?'reach':t===A?'hang':t<B?'pull':t<D?'over':'land';
 Object.assign(c,f,{t,phase});
 const q=point(c,f.d);p.x=q.x;p.z=q.z;p.h=f.h;
 if(t<=0){
  p.climbing=null;p.lastWall=c.a;
  p.x=c.x;p.z=c.z;p.h=c.base;
  p.air=!!c.startedAir;p.vx=p.vy=p.vz=0;p.walking=p.run=false
 }else if(t>=E+.06){
  const endPt=point(c,c.exit);
  p.climbing=null;p.lastWall=c.a;
  p.x=endPt.x;p.z=endPt.z;p.h=c.rest;
  p.air=false;p.vx=p.vy=p.vz=0;p.walking=p.run=false
 }
 return true
}

// Keep the third-person camera smooth across walls/guardrails without sudden
// boom retraction. For roof mantles where the player ends ON the roof, leave
// the normal camera elevation untouched.
export function wallBoom(p,pitch,y){
 const c=p.climbing,a=c?.a||p.lastWall;
 if(!a)return null;
 if(c?.mode==='mantle'||p.h>=a.top-.15)return {pitch,y};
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
 return {
  phase:a.phase,mode:a.mode,top:+a.top.toFixed(3),low:a.low,
  material:a.surface,progress:+clamp(a.t/a.end,0,1).toFixed(3),retreat:a.retreat
 }
}

let last='';
export function climbHUD(p,disabled,mobile){
 if(typeof document==='undefined')return;
 const touch=document.getElementById('jumpBtn'),tip=document.getElementById('climbTip');
 if(!touch||!tip)return;
 const c=p.climbing,w=c||(!disabled&&ledgeAt(p));
 const isMantle=w?.mode==='mantle';
 const isRail=w?.surface==='rail';
 const label=disabled&&!c?'':!w?'跳跃':!c?(isMantle?'上屋顶':'翻越'):c.retreat?'退下':isMantle?'上屋顶':'翻越';
 const turnBack=!!(c&&!c.low&&!c.retreat&&c.t<=c.midAt);
 const promptKey=label+'/'+turnBack+'/'+!!w+'/'+!!c+'/'+!!c?.commit+'/'+w?.mode+'/'+w?.surface;
 if(last===promptKey)return;last=promptKey;
 touch.hidden=!label;
 const touchSpan=touch.querySelector('span');
 if(touchSpan)touchSpan.textContent=label;
 touch.setAttribute('aria-label',label||'跳跃');
 touch.disabled=!!(c&&(c.low||c.retreat||c.t>c.midAt));
 const dropBtn=document.getElementById('dropBtn');
 if(dropBtn)dropBtn.hidden=!turnBack;
 const hud=document.getElementById('hud');
 if(hud)hud.classList.toggle('onWall',!!c);
 tip.hidden=mobile||!w||(!!c&&!turnBack);
 if(!tip.hidden){
  const action=c?(isMantle?'攀上屋顶':c.phase==='perch'?'向前翻下':'翻越护栏'):isMantle?'攀上屋顶':isRail?'翻越护栏':'翻越矮墙';
  const tipB=tip.querySelector('b'),tipSpan=tip.querySelector('span'),tipI=tip.querySelector('i');
  if(tipB)tipB.textContent=c?'W':'空格 / F';
  if(tipSpan)tipSpan.textContent=action;
  if(tipI)tipI.hidden=!c
 }
}
