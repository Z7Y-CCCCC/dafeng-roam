// Grounded street shells, not replacement shopfronts. The same polygon
// is used for roofs, navigation collision, map paint and distant silhouettes.
import {seeded,clamp} from './layout.js';
import {poly,quad,beam,shade,normal} from './gfx.js';
import {planar,solarHeater} from './streetLife.js';
import {closestRoad} from './town.js';
// Modern Jiangsu county-city facade palette: warm sandstone, terracotta-tinted plaster,
// champagne beige, cream stucco, warm ochre, and muted light stone.
const tones=['#e7decb','#dfd2be','#d8cec0','#ded6c6','#dcbda2','#d5d2c7','#ebe0cd','#d6c4b0','#e2cbb5'];
// Authentic Jiangsu pitched roof tiles: terracotta-red, burnt-umber, and slate-grey.
const ridges=['#8c4637','#7b4135','#6d4d40','#565d63','#9a503d','#5f5a55','#764438','#4e565e'];
// Relaxed 4-sided hipped-roof check: admits clean rectangles and gentle trapezoids
// without allowing concavities or extreme skew.
function hipOK(p){
 if(p.length!==4)return false;
 for(let i=0;i<4;i++){
  const a=p[i],b=p[(i+1)%4],c=p[(i+2)%4];
  const x=b[0]-a[0],z=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1];
  if(x*v-z*u>=-.76*Math.hypot(x,z)*Math.hypot(u,v))return false
 }
 return true
}
function inPoly(p,x,z){
 let inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const xi=p[i][0],zi=p[i][1],xj=p[j][0],zj=p[j][1];
  if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside
 }
 return inside
}
function inPolyMargin(p,x,z,margin){
 if(!inPoly(p,x,z))return false;
 const m2=margin*margin;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  const dx=b[0]-a[0],dz=b[1]-a[1],len2=dx*dx+dz*dz||1;
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/len2,0,1);
  const px=a[0]+dx*t-x,pz=a[1]+dz*t-z;
  if(px*px+pz*pz<m2)return false
 }
 return true
}
function polyStats(p){
 const n=p.length;
 let longL=0,ux=1,uz=0,area2=0,cx=0,cz=0;
 for(let i=0;i<n;i++){
  const a=p[i],b=p[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  if(l>longL){longL=l;ux=dx/l;uz=dz/l}
  const cr=a[0]*b[1]-b[0]*a[1];
  area2+=cr;cx+=(a[0]+b[0])*cr;cz+=(a[1]+b[1])*cr
 }
 const area=Math.abs(area2)*.5;
 if(Math.abs(area2)>1e-4){cx/=3*area2;cz/=3*area2}
 else{cx=p.reduce((s,q)=>s+q[0],0)/n;cz=p.reduce((s,q)=>s+q[1],0)/n}
 const vx=-uz,vz=ux;
 let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity;
 for(const q of p){
  const u=q[0]*ux+q[1]*uz,v=q[0]*vx+q[1]*vz;
  if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v
 }
 const obbW=u1-u0,obbD=v1-v0,fillRatio=area/(obbW*obbD||1);
 const pt=(u,v)=>[u*ux+v*vx,u*uz+v*vz];
 // Four OBB corners ordered so outward normal matches outward-wound p
 const obbPts=[pt(u0,v0),pt(u1,v0),pt(u1,v1),pt(u0,v1)];
 let obbA=0;
 for(let i=0;i<4;i++){const a=obbPts[i],b=obbPts[(i+1)%4];obbA+=a[0]*b[1]-b[0]*a[1]}
 if(obbA>0)obbPts.reverse();
 const ang=-Math.atan2(uz,ux);
 return {area,cx,cz,ux,uz,vx,vz,u0,u1,v0,v1,obbW,obbD,fillRatio,obbPts,ang}
}
function edgeRoof(p,h,c,addSolar=false){
 let long=0,L=0;
 for(let i=0;i<4;i++){
  const a=p[i],b=p[(i+1)%4],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(d>L){L=d;long=i}
 }
 const [a,b,d,e]=[0,1,2,3].map(n=>p[(long+n)%4]),span=Math.hypot(a[0]-e[0],a[1]-e[1]);
 const rise=Math.min(2.65,span*.195);
 const low=([x,z])=>[x,h,z],ridge=(a,b,u)=>[(a[0]+b[0])*.5+u*(d[0]-e[0]),h+rise,(a[1]+b[1])*.5+u*(d[1]-e[1])];
 const A=ridge(a,e,.124),B=ridge(b,d,-.124);
 for(const P of [[low(a),low(b),B,A],[low(d),low(e),A,B],[low(e),low(a),A],[low(b),low(d),B]]){
  if(normal(...P)[1]<0)P.reverse();
  quad(P,c,'tile',P.flatMap(([x,y,z])=>[(x+z)*.241,(y-h)*.523]))
 }
 beam(A,B,.11,.11,shade(c,1.16),'fine',5);
 if(addSolar&&L>=6.2&&span>=4.8){
  // Pick the south-facing long slope (larger +Z outward normal) for Jiangsu rooftop solar heaters
  const rcX=(A[0]+B[0])*.5,rcZ=(A[2]+B[2])*.5;
  const e1X=(a[0]+b[0])*.5,e1Z=(a[1]+b[1])*.5;
  const e2X=(d[0]+e[0])*.5,e2Z=(d[1]+e[1])*.5;
  const s1=(e1Z-rcZ)>=(e2Z-rcZ);
  const eaveA=s1?a:d,eaveB=s1?b:e,ridgeA=s1?A:B,ridgeB=s1?B:A;
  const ox=(s1?e1X:e2X)-rcX,oz=(s1?e1Z:e2Z)-rcZ,ol=Math.hypot(ox,oz)||1;
  const yaw=Math.atan2(ox/ol,oz/ol);
  const count=clamp(Math.floor(L/6.4),1,3);
  for(let q=0;q<count;q++){
   const f=count===1?.5:.24+.52*q/(count-1);
   const ex=eaveA[0]+(eaveB[0]-eaveA[0])*f,ez=eaveA[1]+(eaveB[1]-eaveA[1])*f;
   const rx=ridgeA[0]+(ridgeB[0]-ridgeA[0])*f,rz=ridgeA[2]+(ridgeB[2]-ridgeA[2])*f;
   const sx=ex+(rx-ex)*.46,sz=ez+(rz-ez)*.46;
   solarHeater(sx,h+rise*.46-.12,sz,yaw,.86,.34)
  }
 }
}
export function shellOnRing(b,detail){
 const {i,k,h,outline:p}=b,n=p.length,r=seeded(i*449+87),steel=k===3;
 const plaster=steel?'#d5d9db':tones[i%tones.length];
 const high=h>22,base=steel?.83:.62;
 const stats=polyStats(p);
 // Relaxed 4-gon OR OBB-aligned pitched tiled roofs for Jiangsu residential blocks <= 22m
 const directHip=hipOK(p);
 const obbHip=!directHip&&n>=4&&stats.fillRatio>=.80&&Math.min(stats.obbW,stats.obbD)>=5.2&&Math.min(stats.obbW,stats.obbD)<24;
 const pitched=!steel&&!high&&Math.min(b.w,b.d)<24&&i%6!==0&&(directHip||obbHip);
 const roof=steel?['#637e8c','#668fa5','#9ca8b2','#81939c'][i%4]:pitched?ridges[i%ridges.length]:'#9e9a8f';
 const nearRoad=!steel&&h>=6.5?closestRoad(b.x,b.z,false):null;
 const retailBuilding=!!(nearRoad&&nearRoad.d<Math.max(b.w,b.d)*.5+24);
 if(!detail){
  if(pitched){
   const roofQuad=directHip?p:stats.obbPts;
   if(!directHip)poly(p,h+.005,shade(roof,.75),'fine',4.1);
   edgeRoof(roofQuad,h,roof,k<2&&i%5!==0)
  }else{
   poly(p,h+.01,roof,steel?'roofTin':'fine',4.1);
   // Batched rooftop stairhead/elevator penthouse, HVAC/water-tank housings & solar heaters on flat roofs
   if(!steel){
    const minSpan=Math.min(stats.obbW,stats.obbD);
    let phAnchor=null,phW=0,phD=0;
    if(h>=10&&minSpan>=6.8){
     const margin=Math.min(2.6,minSpan*.32);
     const tryPts=[[stats.cx,stats.cz],[(stats.u0+stats.u1)*.5*stats.ux+(stats.v0+stats.v1)*.5*stats.vx,(stats.u0+stats.u1)*.5*stats.uz+(stats.v0+stats.v1)*.5*stats.vz]];
     for(const [tx,tz] of tryPts)if(inPolyMargin(p,tx,tz,margin)){phAnchor=[tx,tz];break}
     if(phAnchor){
      phW=clamp(stats.obbW*.22,3.0,5.6);phD=clamp(stats.obbD*.28,2.5,4.2);
      const phH=h>20?3.15:2.55;
      const PM=planar(phAnchor[0],phAnchor[1],stats.ang,h);
      PM.B(0,phH*.5,0,phW,phH,phD,shade(plaster,1.02),'solid');
      PM.B(0,phH+.09,0,phW+.32,.18,phD+.32,'#b7b4aa','fine');
      PM.B(0,phH*.46,phD*.5+.03,Math.min(1.5,phW*.42),phH*.56,.08,'#3f4a50','fine');
      if(h>=22){
       const mp=PM.P(phW*.36,phH+.18,-phD*.30);
       beam(mp,[mp[0],mp[1]+3.4,mp[2]],.045,.028,'#7c8286','fine',4)
      }
      // Rooftop HVAC chiller & insulated water-tank housing offset along OBB long axis
      const off=phW*.5+2.05;
      for(const dir of [1,-1]){
       const hx=phAnchor[0]+stats.ux*off*dir,hz=phAnchor[1]+stats.uz*off*dir;
       if(inPolyMargin(p,hx,hz,1.55)){
        const HM=planar(hx,hz,stats.ang,h);
        HM.B(0,.58,0,1.75,1.16,1.35,'#677278','fine');
        HM.B(0,1.19,0,1.55,.07,1.15,'#374146','fine');
        if(inPolyMargin(p,hx+stats.ux*1.7*dir,hz+stats.uz*1.7*dir,1.2)){
         HM.B(1.65*dir,.72,0,1.25,1.44,1.25,'#bfc6ca','fine');
         HM.B(1.65*dir,1.48,0,1.34,.08,1.34,'#9da5aa','fine')
        }
        break
       }
      }
     }
    }
    // Batched Jiangsu rooftop solar water heaters (太阳能热水器) on flat residential roofs
    if(k<2&&h<=28&&minSpan>=6.0){
     const count=clamp(Math.floor((stats.obbW-3.2)/4.8),1,3);
     const uMid=(stats.u0+stats.u1)*.5,vMid=(stats.v0+stats.v1)*.5;
     const vRow=vMid+(stats.vz>=0?1:-1)*Math.min(stats.obbD*.22,2.4);
     const span=Math.min(stats.obbW-4.2,count*3.8);
     for(let q=0;q<count;q++){
      const uPos=uMid+(count===1?0:((q/(count-1))-.5)*span);
      const sx=uPos*stats.ux+vRow*stats.vx,sz=uPos*stats.uz+vRow*stats.vz;
      if(!inPolyMargin(p,sx,sz,1.75))continue;
      if(phAnchor&&Math.hypot(sx-phAnchor[0],sz-phAnchor[1])<Math.max(phW,phD)*.62+1.25)continue;
      solarHeater(sx,h+.02,sz,0,.92,0)
     }
    }
   }
  }
 }
 for(let j=0;j<n;j++){
  const [x,z]=p[j],[X,Z]=p[(j+1)%n],w=Math.hypot(X-x,Z-z);
  if(w<.03)continue;
  const c=(X-x)/w,s=(Z-z)/w,angle=-Math.atan2(s,c);
  const mx=(x+X)*.5,mz=(z+Z)*.5;
  const M=planar(mx,mz,angle),{P,B,F,A}=M;
  const gable=(!steel&&w<Math.max(b.w,b.d)*.54&&w<19);
  const variant=steel?3:gable?5:high?1:i%3===1?4:0;
  // Detect street-facing ground-floor retail edges (within ~24m of nearby road)
  let isShopEdge=false;
  if(retailBuilding&&w>=4.2){
   let rdObj=nearRoad;
   const d0=Math.hypot(nearRoad.x-mx,nearRoad.z-mz);
   if(d0>24)rdObj=closestRoad(mx-s*2,mz+c*2,false);
   if(rdObj){
    const rx=rdObj.x-mx,rz=rdObj.z-mz,rd=Math.hypot(rx,rz);
    if(rd<24&&(rx*(-s)+rz*c)/(rd||1)>.22)isShopEdge=true
   }
  }
  const shopH=isShopEdge?Math.min(3.85,h-2.1):0;
  const wallStart=isShopEdge?shopH+.24:base;
  const floors=Math.max(1,Math.round((h-wallStart)/(steel?5.73:3.15)));
  if(!detail){
   const wall=(y,Y,C,mat,u,v)=>{
    const off=variant===5?0:(i%6)/6,t=(j%5)/6;
    quad([[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z]],C,mat,[off,t,off+u,t,off+u,t+v,off,t+v],[-s,0,c])
   };
   if(isShopEdge){
    // Dark slate/granite base plinth + commercial shoprow bays + sleek cantilevered signboard canopy
    wall(-.101,.38,'#464c50','slate',w/3.0,.18);
    wall(.36,wallStart,'#43484c','fine',w/3.5,1);
    const bays=Math.max(1,Math.round(w/7.8)),S=w/bays;
    for(let v=0;v<bays;v++){
     A('shoprow',(i*5+j*13+v*7)%56,(v+.5)*S-w*.5,(.36+shopH)*.5,.048,S-.04,shopH-.36)
    }
    B(0,shopH+.12,.40,w+.14,.24,.82,shade(plaster,.86),'solid',true);
    B(0,shopH+.21,.80,w+.16,.085,.06,'#30383e','fine')
   }else{
    wall(-.101,base,steel?'#989c98':'#686a66',steel?'fine':'slate',w/3.5,.261);
   }
   if(w<1.9)wall(wallStart,h,plaster,'fine',w/3.4,(h-wallStart)/3.4);
   else wall(wallStart,h,shade(plaster,.94+r()*.074),'tenement'+variant,variant===5?1:Math.max(1,Math.round(w/(steel?6.1:3.49)))/6,floors/6);
   B(0,h-.019,.029,w+.09,.178,.256,steel?'#777e81':'#d4cfc2');
   if(!pitched&&!steel&&w>=.35){
    // Raised 0.85m perimeter parapet coping wall around flat roofs
    B(0,h+.425,-.13,w+.08,.85,.26,shade(plaster,.90),'fine');
    B(0,h+.88,-.13,w+.14,.09,.34,'#cac5b8','fine')
   }
   if(!isShopEdge&&(steel||high))B(0,base,.028,w+.02,.077,.134,'#c2c1b5');
   continue
  }
  if(w<1.02)continue;
  const a=w*.5;
  const depth=Math.min(2.27,1.02+h*.046);
  quad([P(-a,.007,.01),P(a,.007,.01),P(a+.13,.007,depth),P(-a-.13,.007,depth)],'#fff','wallFoot');
  if(steel){
   if(w>=15){
    const N=Math.max(1,Math.floor(w/17.2));
    for(let f=0;f<N;f++){
     const u=(f+.5)*w/N-a;
     B(u,2.26,.04,5.25,4.52,.125,'#5a6569');
     F(u,2.233,.116,4.91,4.37,'#a3afb2','roofTin');
     B(u,4.631,.55,5.72,.113,1.16,'#748287')
    }
   }
   continue
  }
  // Near-detail 3D balconies with dark glass balustrades + subtle horizontal floor stringcourses
  if(!gable&&w>=10&&h>=7.5){
   const remH=h-wallStart,nFloors=Math.max(1,Math.round(remH/3.15)),flH=remH/nFloors;
   if(nFloors>=3){
    const step=nFloors>8?3:2;
    for(let f=1;f<nFloors;f+=step)B(0,wallStart+f*flH,.08,w+.08,.12,.17,shade(plaster,.90),'fine',true)
   }
   const bayCount=Math.min(4,Math.max(1,Math.floor((w-2.4)/7.2)));
   const baySpan=(w-1.6)/bayCount,balW=Math.min(3.8,baySpan*.56);
   const startF=1,endF=Math.min(nFloors,10);
   for(let bk=0;bk<bayCount;bk++){
    const bu=-a+.8+(bk+.5)*baySpan;
    for(let f=startF;f<endF;f++){
     const by=wallStart+f*flH;
     B(bu,by+.06,.43,balW,.15,.86,'#dfd9cd','fine',true);
     F(bu,by+.57,.85,balW-.14,.82,'#243a47','screenGlass');
     B(bu,by+1.01,.84,balW+.04,.065,.085,'#384248','fine');
     B(bu-balW*.5+.04,by+.55,.43,.08,.92,.84,shade(plaster,.84),'fine');
     B(bu+balW*.5-.04,by+.55,.43,.08,.92,.84,shade(plaster,.84),'fine')
    }
   }
  }
  if(!isShopEdge&&!gable&&w>7){
   const U=Math.floor(w/12)*.51;
   B(U,1.282,.063,1.944,2.56,.149,'#a19f94');
   F(U,1.219,.158,1.542,2.47,'#58696c','screenGlass');
   B(U,1.219,.184,.047,2.47,.053,'#4e504c');
   B(U,2.614,.337,2.561,.153,.817,'#c9c6b9');
   B(U,.094,.348,2.34,.194,.782,'#9d9d96')
  }
  if(w>3.82){
   const u=a-.326;
   beam(P(u,.16,.094),P(u,h-.03,.094),.049,.049,'#b4b1a7','fine',5);
   for(let m=0;m<floors;m+=2)B(u,.927+m*3.08,.092,.147,.062,.144,'#8a8a81')
  }
 }
}
