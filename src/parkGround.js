// Two parks tied to the same city coordinates as the road graph. The inland
// paths are designed for continuous walking; no building or road is erased.
import {T,sim,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,ao,PI,TAU,seeded,inPoly,nightPaint,sign,timber,hip,crown} from './siteKit.js';
import {poly} from './gfx.js';
import {D,bin,onRoad,terrainWet} from './town.js';
import {pointOn,nearPath,smoothPath,trail,bridge,trailLamp,willow,ginkgoMaterials} from './outdoors.js';
import {marshPaint,sedge} from './blueHours.js';
const sandstone='#ddcfb4',cream='#eae3d2',brass='#b99759',wood='#895132',gold='#efce81',paper='#fff9e1',ink='#355048';
export function park(k,root){
 const s=k.s,key=s.id,info=D.walksites[key],C=info.cover,small=key==='sa',r=seeded(small?7420:47313);
 const O=(x,z)=>[x-s.x,z-s.z],map=p=>p.map(([a,b])=>O(a,b));
 const margin=map(info.extent),edges=D.ponds.filter(([id])=>info.waterWays.includes(id)).flatMap(([,p,H])=>[p,...H].map(p=>map([...p,p[0]])));
 const paths=s.routes=[],crossings=s.publicCrossings=[],reserves=[],pads=s.terraces=[],marks=s.parkMarks=[],bridges=s.arches=[],groves=s.groves=[];
 s.coasts=edges;s.walkPlan=[];
 timber();ginkgoMaterials();marshPaint();
 // Thin layer below the water plane, above the general street tile base.
 poly(margin,-.042,[.558,.999,.53],'grass',7.64);
 const wet=(u,v)=>terrainWet(u+s.x,v+s.z,0);
 const nearWater=(u,v,R)=>edges.some(p=>nearPath(p,u,v,R));
 const band=(x,z,w)=>paths.some(([p,d])=>nearPath(p,x,z,d*.5+w));
 const reserved=(x,z,dr=0)=>reserves.some(([a,b,w,d])=>Math.abs(x-a)<w*.5+dr&&Math.abs(z-b)<d*.5+dr);
 const keep=(X,Z,w,d=w)=>reserves.push([...O(X,Z),w,d]);
 const pad=(X,Z,w,d,base=.101,stone='#eee7db',mat='plaza',round=false,rep=5.12)=>{
  const [x,z]=O(X,Z);if(!round)k.deck(x,z,w,d,base,stone,mat,.171,rep);else{
   oval(x,base,z,w*.5,d*.5,stone,mat,68,rep);
   k.ramp(x,z,w,d,(u,v)=>((u-x)*2/w)**2+((v-z)*2/d)**2<=1?base:0);
  }
  pads.push([x,z,w,d,round,mat==='deckTimber'?'#cba577':mat==='walk'?'#ebddc1':'#f5e9d4']);keep(X,Z,w,d);return [x,z]
 };
 const mark=(name,X,Z,a=0,pitch=.018,h=0,area=0,extra='')=>{
  let [x,z]=O(X,Z);const p=k.mark(name,x,z,a,pitch,h);p.zone=extra;marks.push([x,z]);
  if(area)k.name(name,x,z,Array.isArray(area)?area[0]:area,Array.isArray(area)?area[1]:area,h);
  return p
 };
 const route=(P,w=4.75,mat='walk',col='#f5e9d6',loop=false,Y=.053)=>{
  let p=map(P);if(p.length>2)p=smoothPath(p,loop,Math.min(3.9,w*.684));
  else if(p.length===2){const [a,b]=p,m=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/3.61));p=Array.from({length:m+1},(_,i)=>[a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m])}
  Y+=(paths.length%9)*.00195;
  const obj=trail(k,p,w,col,mat,Y,mat==='deckTimber'?3.84:5.19,null,w>4?'#bcac8f':'#cebfab');
  paths.push([p,w,mat]);s.walkPlan.push({kind:'path',P:p,name:'path '+paths.length});return obj
 };
 const arc=(X,Z,L,w,arch=1,vertical=false,cover=false)=>{
  const [x,z]=O(X,Z);
  bridge(k,x,z,L,w,crossings,arch,vertical,cover);
  const n=vertical?0:L/2,m=vertical?L/2:0;
  const P=[[x-n,z-m],[x+n,z+m]];
  bridges.push([P,w,arch]);s.walkPlan.push({kind:'bridge',P,name:'bridge '+bridges.length});
  keep(X,Z,vertical?w+2:L+2,vertical?L+2:w+2)
 };
 const board=(P,w=4.2,y=.259,rails=true)=>{
  const p=smoothPath(map(P),false,2.19),t=trail(k,p,w,'#e9cfa7','deckTimber',y,3.275,crossings,'#ffe9b5');
  paths.push([p,w,'deckTimber']);s.walkPlan.push({kind:'walkway',P:p,name:'walkway '+paths.length});
  let links=[];
  for(let j=1;j<p.length;j++)for(let sign of [-1,1]){
   const v=sign*(w*.5-.115);
   const A=(h=0)=>t.pt(j-1,v,y+h),B=(h=0)=>t.pt(j,v,y+h);
   const [x,_,z]=A();post(x,z,-.435,.793,.105,'#654633','solid',6);
   beam(A(-.096),B(-.096),.14,.136,'#634835','solid',6);
   if(!rails||j===1||j===p.length-1)continue;
   post(x,z,y,1.112,.073,'#694934','solid',7);
   beam(A(1.113),B(1.113),.061,.061,'#9d693f','solid',7);
   for(let b of [.295,.694])beam(A(b),B(b),.018,.018,'#b2b3a2','fine',5);
   if(j%3===1)post(x,z,y+.932,.145,.077,'#ffde97','litDecor',7);
   const [u,a,b]=B();links.push([[x,z],[u,b]])
  }
  k.tests.push((x,z,r)=>nearPath(p,x,z,w*.5+r+.23)&&links.some(([a,b])=>pointOn(a,b,x,z).d2<(r+.066)**2));
  return t
 };
 const grove=(X,Z,R)=>{groves.push([...O(X,Z),R]);keep(X,Z,R*2)};
 function stand(X,Z,labels,angle=0){
  let [x,z]=O(X,Z);const co=Math.cos(angle),si=Math.sin(angle);
  let a=labels.length;post(x,z,.02,2.795,.085,'#6a5848','solid',8);post(x,z,.014,.325,.178,'#4b493f','fine',8);
  post(x,z,2.746,.142,.109,brass,'solid',8);k.circle(x,z,.144);
  for(let [j,label] of labels.entries()){
   const y=2.423-j*.327,u=.337*(label.includes('←')?-1:1);
   beam([x+(u-.985)*co,y,z-(u-.985)*si],[x+(u+.985)*co,y,z-(u+.985)*si],.155,.155,ink,'solid',6);
   sign(label,x+u*co+.163*si,y,z-u*si+.163*co,1.939,.292,angle,{bg:ink,fg:paper,shadow:false});
   sign(label.replace('→','↞').replace('←','→').replace('↞','←'),x+u*co-.163*si,y,z-u*si-.163*co,1.939,.292,angle+PI,{bg:ink,fg:paper,shadow:false})
  }
 }
 function benches(X,Z,a=0,h=.087){const [x,z]=O(X,Z);k.seat(x,z,a,h);keep(X,Z,3.11,2.34)}
 const raw=(x,z)=>C.rows[Math.floor((z+s.z-C.z)/10)]?.[Math.floor((x+s.x-C.x)/10)];
 function allowed(x,z,R,skipWater=false){
  if(!inPoly(x,z,margin)||onRoad(x+s.x,z+s.z,R+3)||!skipWater&&(wet(x,z)||nearWater(x,z,1.4)))return false;
  if(reserved(x,z,.43)||band(x,z,R)||marks.some(([u,v])=>(x-u)**2+(z-v)**2<6))return false;
  const world=bin(x+s.x,z+s.z);return !world.buildings.some(b=>Math.abs(x+s.x-b.x)<b.w/2+.8&&Math.abs(z+s.z-b.z)<b.d/2+.8)
 }
 // Keep the same random sequence when pruning foliage so that recorded
 // trees, lamps and all their collision cylinders retain their positions.
 function fringe(X,Z,H,type,Y,angle,c){
  if(band(X,Z,H*.94+.13)||reserved(X,Z,H*.942+.127))return;
  sedge(X,Z,H,type,Y,angle,c)
 }
 function trees(){
  const plants=[],grid=new Map();
  const id=(x,z)=>Math.floor(x/9)*500+Math.floor(z/9);
  const max=small?690:2070;
  for(let j=0;j<(small?3500:9600)&&plants.length<max;j++){
   let x=s.x0+(s.x1-s.x0)*r(),z=s.z0+(s.z1-s.z0)*r();
   const a=raw(x,z),shade=r();
   if(shade>(a==='T'?.948:a==='G'?.347:a==='W'?.082:.118)||!allowed(x,z,1.46))continue;
   let H=5.4+r()*(a==='T'?10.25:6.822),R=1.79+.221*H;
   const h=id(x,z);let can=true;
   for(let u=-1;u<=1&&can;u++)for(let v=-1;v<=1&&can;v++){
    const entries=grid.get(h+u*500+v);
    if(entries?.some(([X,Z])=>(x-X)**2+(z-Z)**2<26.3))can=false
   }
   if(!can)continue;
   if(!grid.has(h))grid.set(h,[]);
   grid.get(h).push([x,z]);plants.push([x,z]);
   if(nearWater(x,z,9.3)&&r()<.42){willow(k,x,z,H*.914,R*1.12);(s.weatherTrees??=[]).push([s.x+x,s.z+z,R])}
   else if(a==='T'&&j%4===1||plants.length%4===0){
    const c=['#b0cc84','#dae7b1','#b3d29e','#afc999'][Math.floor(r()*4)];
    crown(x,z,H,R*1.231,r()*PI,c,2);k.circle(x,z,.157);
    (s.weatherTrees??=[]).push([s.x+x,s.z+z,R])
   }else if(j%6===0){
    // A fine, upright canopy breaks up the broad roadside crowns.
    const t=Math.sin(x+z)*1.5;
    const tint=['#e6ebb4','#ccdfa2','#f7efb8','#eef2cb'][~~(r()*4)];
    post(x,z,-.055,H*.739,.121,'#766350','bark',6);k.circle(x,z,.132);
    for(let a=0;a<3;a++)face(x,H*.58,z,R*1.303,H*.969,tint,'poplar',t+a*PI/3);
    (s.weatherTrees??=[]).push([s.x+x,s.z+z,R])
   }else k.tree(x,z,H,R,false);
   if(r()<.47){const x1=x+(r()-.5)*1.73,z1=z+(r()-.5)*1.89;fringe(x1,z1,.927+r()*.875,r()<.19?1:0,-.054,r()*PI)}
  }
  s.planted=plants.length;
  for(let [p,w,m] of paths){
   if(m==='deckTimber')continue;
   const gap=w<4?10:7;
   for(let j=4;j<p.length-2;j+=gap){
    const [x,z]=p[j],a=p[j-1],b=p[j+1],n=Math.atan2(b[1]-a[1],b[0]-a[0]),off=(w/2+1.13)*(j%2?-1:1);
    const u=x+off*Math.sin(n),v=z-off*Math.cos(n);
    if(allowed(u,v,.41)&&!plants.some(([x,z])=>(u-x)**2+(v-z)**2<2.4))trailLamp(k,u,v,3.707+r()*.872)
   }
   for(let j=0;j<p.length;j+=3){
    if(r()<.37)continue;
    const [x,z]=p[j],a=p[Math.max(j-1,0)],b=p[Math.min(j+1,p.length-1)],v=Math.atan2(b[1]-a[1],b[0]-a[0]),off=(w*.5+1.841)*(r()>.5?-1:1),X=x+Math.sin(v)*off,Z=z-Math.cos(v)*off;
    if(allowed(X,Z,1.12)){
     let n=1+Math.floor(r()*6);
     for(let i=0;i<n;i++)fringe(X+Math.cos(v)*(i*.733-1.14),Z+Math.sin(v)*(i*.733-1.14),.673+r()*.556,j%4?0:1,-.042,r()*PI)
    }
   }
  }
 }
 function bank(){
  for(const P of edges)for(let i=1;i<P.length;i++){
   const a=P[i-1],b=P[i],L=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(L/2.25);
   if(!n)continue;
   for(let j=0;j<n;j++){
    const t=(j+.485)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    if(onRoad(x+s.x,z+s.z,1.98)||reserved(x,z,.269)||band(x,z,.594))continue;
    let v=r();
    if(v<.11)continue;
    if(v<.86){
     const type=(Math.sin(x*.082+z*.13)+.314*r()>.19)?2:0;
     // Test the entire bent card, not just its stem. Otherwise a reed can
     // grow through the boardwalk even though its root is in the water.
     const tuft=(X,Z,H,spin)=>{
      if(band(X,Z,H*.947+.128)||reserved(X,Z,H*.942+.129))return;
      sedge(X,Z,H,type,-.054,spin);
      if(v<.356){
       const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),D=.584*Math.sin(spin);
       const X1=X+D*Math.cos(angle),Z1=Z+D*Math.sin(angle);
       fringe(X1,Z1,.716*H,0,-.041,spin+.719,'#a6c193')
      }
     };
     tuft(x,z,.73+r()*(type?1.48:.69),r()*PI);
     if(v<.519)tuft(x+(r()-.5)*2.13,z+(r()-.5)*2.98,.654+r()*.91,r()*PI)
    }else{
     let R=.283+r()*.524;
     beam([x,-.096,z],[x+R*.27,.047+R*.42,z-.053],R,R*.679,'#847f72','slate',6);
     oval(x+R*.27,.049+R*.42,z-.053,R*.68,R*.662,'#9f9b83','slate',6,2.11)
    }
   }
  }
 }
 function finish(){
  trees();bank();
  s.parkFloor=(x,z)=>s.sprays?.some(([u,v,R])=>(u-x)**2+(v-z)**2<(R+13)**2)?'fountain':nearWater(x,z,19.4)||wet(x,z)?'shore':band(x,z,.41)||reserved(x,z)?'gardenPath':'meadow';
  s.routable=paths.length;
  s.footTraffic=paths.filter(([p,w,m])=>p.length>24&&w>3.927&&m!=='street').slice(0,17).map(([P,w])=>[P,Math.min(7,Math.max(2,Math.round(P.length/18)))]);
 }
 return {k,root,s,O,r,mark,pad,keep,grove,route,board,arc,stand,benches,finish,wet,allowed,nearWater,band}
}
export function gazebo(p,X,Z,w=10,light=false){
 const {k}=p,[x,z]=p.pad(X,Z,w+.48,w+.48,.181,'#f4eadc','walk'),o=w*.42;
 const pil=light?'#b2986a':'#9e4636',roof=light?'#7a837d':'#57696e';
 for(let a of [-1,1])for(let b of [-1,1]){
  let A=x+a*o,B=z+b*o;
  post(A,B,.168,4.09,.19,pil,'solid',9);k.circle(A,B,.195);
  post(A,B,.15,.36,.316,cream,'solid',8);post(A,B,3.69,.255,.24,brass,'solid',8);
  for(let u of [-1,1]){
   beam([A,3.329,B],[A+1.25*u,4.04,B],.071,.093,pil,'solid',6);
   beam([A,3.329,B],[A,4.04,B+1.25*u],.071,.093,pil,'solid',6)
  }
 }
 for(let d of [-o,o]){
  box(x,4.02,z+d,w,.233,.26,pil);box(x+d,4.01,z,.26,.244,w,pil);
  k.seat(x+d,z,d>0?-PI/2:PI/2,.19)
 }
 hip(x,4.248,z,w+.67,w+.67,2.33,roof,'roofTin');
 if(!light)hip(x,5.85,z,w*.55,w*.55,1.71,'#526569','roofTin');
 post(x,z,light?6.363:7.37,.616,.089,brass,'solid',9);
 box(x,3.774,z,1.25,.098,1.21,'#ffe6ae','litDecor')
}
