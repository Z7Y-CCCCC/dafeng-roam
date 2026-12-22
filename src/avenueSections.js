// Physical street sections. The axis is shared by navigation, terrain,
// frontages and collision; only the transverse dimensions vary here.
import {PI,clamp,seeded} from './layout.js';
import {roadPoint,lanePosition,vergeAt} from './roadProfiles.js';
import {yongweiPaint} from './yongweiPaint.js';
import {beixingPaint} from './beixingPaint.js';
import {renminPaint,paintKit} from './renminPaint.js';
import {unmarkedMouth,gateFor,approachSpan} from './trafficSignals.js';
import {sideMaterials} from './sideRoad.js';
import {edgeBand} from './hengdaStreetPaint.js';
import {T,canvas,material,mats,quad,shade,plane,face,beam,box,post,oval} from './gfx.js';
const white='#f5f3e6',yellow='#edb93e';
export function streetMaterials(){
 if(mats.dfLeafBank)return;
 sideMaterials();
 paintKit();
 material('dfLane35',canvas(90,16,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,35,h)}),{alphaTest:.44,shadow:false});
 const r=seeded(721761);
 // Locally drawn leaf clusters and shadowed stems; two crossed strips
 // and an overhead surface read as a hedge even from a low driver's seat.
 material('dfLeafBank',canvas(1024,192,(g,W,H)=>{
  const c=g.createLinearGradient(0,0,0,H);c.addColorStop(0,'#a7b68c');c.addColorStop(.37,'#899a65');c.addColorStop(1,'#364630');
  g.fillStyle=c;g.fillRect(0,35,W,H-35);
  for(let j=0;j<137;j++){
   const x=r()*W,y=15+r()*71,rx=10+26*r();
   g.fillStyle='rgba(128,161,94,.75)';g.beginPath();g.ellipse(x,y,rx,10+r()*8,0,0,2*PI);g.fill()
  }
  for(let i=0;i<14300;i++){
   const x=r()*W,y=r()*H,up=y<18+Math.sin(x*.062)*3,sz=1+r()*5.2;
   if(up&&r()<.85)continue;
   const k=(.85+r()*.47)*(1-.35*(y/H)),v=~~(73+r()*99);
   g.fillStyle='rgb('+~~(v*.866*k)+' '+~~(v*k)+' '+~~(v*.771*k)+')';
   g.beginPath();g.ellipse(x,y,sz,sz*.48,r()*PI,0,PI*2);g.fill()
  }
 }),{side:T.DoubleSide,alphaTest:.49,shadow:false});
 material('beamFace',canvas(512,96,(g,w,h)=>{
  const c=g.createLinearGradient(0,0,0,h);
  for(const [k,t] of [[0,'#737c7a'],[.08,'#f5f8f8'],[.25,'#cdd5d8'],[.43,'#808c93'],[.56,'#e0e3e0'],[.77,'#a5b0b1'],[.91,'#7d878b'],[1,'#525c60']])c.addColorStop(k,t);
  g.fillStyle=c;g.fillRect(0,0,w,h);
  for(let i of [8,33])for(let j of [22,72]){g.fillStyle='#697273';g.beginPath();g.arc(i,j,3.67,0,6.284);g.fill();g.fillStyle='#e0e6df';g.fillRect(i-2,j-3,4,1)}
  g.fillStyle='#42494166';g.fillRect(0,0,2,h);
 }),{side:T.DoubleSide,shadow:false});
 material('fadedDash',canvas(192,32,(g,w,h)=>{
  g.fillStyle='#fff';g.fillRect(0,0,116,h);
  for(let i=0;i<485;i++)g.clearRect(r()*114,r()*h,r()*4,r()*3)
 }),{alphaTest:.43,shadow:false});
}
// Longitudinal UVs run across chunk boundaries and through bends. The old
// per-chunk planes restarted every dashed line, leaving double dashes.
export function roadBand(e,a,b,offset,width,y,color,mat='linePaint',repeat=0){
 if(b-a<.001)return;
 const P=(t,s)=>{const p=roadPoint(e,t,offset+s*width*.5);return [p.x,y,p.z]};
 const u=repeat?(e.chainage+a)/repeat:0,v=repeat?(e.chainage+b)/repeat:1;
 quad([P(a,1),P(b,1),P(b,-1),P(a,-1)],color,mat,[u,0,v,0,v,1,u,1],[0,1,0])
}
import {mainApproach} from './servicePlan.js';
export function roadPaint(e,l,h){
 if(e.bxEnds)return beixingPaint(e,l,h);
 if(e.k===279)return yongweiPaint(e,l,h);
 if(e.profile.renmin)return renminPaint(e,l,h);
 const a=e.angle,half=e.w*.5,s=e.profile;
 const stop=v=>v.links.length>2&&v.rightOnly!==e.k&&!unmarkedMouth(v)?v.w*.51+7:0;
 const gate=e.index===1261;
 if(gate)for(const t of [28,60])if(l<=t&&t<h)for(let i=0;i<2;i++){
  const p=e.point(t,-lanePosition(e,i));
  plane(p.x,.067,p.z,1.66,5.27,white,'rnArrow162',0,a-PI/2)
 }
 // A staggered pair of crossings at the canal. Each bar belongs to
 // its own approach. The bridge deck between both openings stays divided.
 if(e.k===4)for(const [v,q] of [[e.a,-1],[e.b,1]]){
  if(!v.turnback)continue;
  const t=q>0?e.L:0;
  if(q>0&&h>=e.L-.001){
   const p=e.point(t);
   plane(p.x,.069,p.z,4.83,e.w-.52,white,'stripes',1.083,a)
  }
  const bar=t-q*4.21;
  if(bar>=l&&bar<h){
   const b=e.point(bar,q*(s.lane0+s.lane1)*.5);
   plane(b.x,.065,b.z,.357,s.lane1-s.lane0,white,'linePaint',0,a)
  }
  if(q!==v.turnback.direction)continue;
  for(const gap of [11.03,41.78]){
   const at=t-q*gap;if(at<l||at>=h)continue;
   const p=e.point(at,q*lanePosition(e,0));
   plane(p.x,.067,p.z,1.92,5.68,white,'rnArrow160',0,a+q*PI/2)
  }
 }
 const first=mainApproach(e,-1),last=mainApproach(e,1);
 const lo=Math.max(l,gate?22:first.t+stop(first.node)),hi=Math.min(h,last.t-(gate?7.44:stop(last.node)));
 if(hi<=lo&&!e.axis)return;
 const draw=edgeBand(e,lo,hi,roadBand);
 const band=(f,w,y,c,m,r)=>draw(e,lo,hi,f,w,y,c,m,r);
 if(e.index===670&&lo<106)for(const q of [-1,1])roadBand(e,lo,Math.min(106,hi),q*.18,.13,.057,yellow);
 if(s.mark==='double')for(const q of [-1,1])band(q*.181,.132,.057,yellow);
 else if(s.mark==='solid')band(0,.156,.057,s.type==='works'?'#e5b34a':yellow);
 else if(s.mark==='dash'&&e.k===70&&s.shoulder>1){
  // At the eastern factory gates the centre stripe becomes continuous,
  // but there is no second white line at the outside of the shoulder.
  const a=e.a.links.length>=3?e.a.w*.51+30:0,b=e.L-(e.b.links.length>=3?e.b.w*.51+30:0);
  if(a>=b)band(0,.153,.057,yellow);
  else{
   roadBand(e,lo,Math.min(hi,a),0,.153,.057,yellow);
   roadBand(e,Math.max(lo,a),Math.min(hi,b),0,.153,.057,yellow,'laneDash',8.93);
   roadBand(e,Math.max(lo,b),hi,0,.153,.057,yellow)
  }
 }
 else if(s.mark==='dash')band(0,.156,.057,'#dfb24e','laneDash',8.93);
 else if(s.mark==='whiteDash')band(0,.138,.057,white,'laneDash',7.65);
 else if(s.mark==='worn')band(0,.14,.057,'#c3a873','fadedDash',9.15);
 for(const q of [-1,1]){
  if(s.edge){
   const end=(e.splitOf??e.index)===786&&e.u>0?Math.min(hi,(3120-e.a.x)/e.u):hi;
   const measured=e.controlled===59||e.controlled===60&&e.a.x<2323;
   // Here the paired planters carry a hand-laid outer amber stripe. Do
   // not draw a second, parallel white line through the same strip.
   // At V308 the outer stripe follows each surveyed curved return.
   // Do not draw a through line across a slip-road mouth.
   const left=e.index===558?Math.max(lo,30.04):e.index===309?Math.max(lo,58.4):
    e.index===576?e.L:e.index===577?Math.max(lo,18.14):lo,
    right=e.index===557?Math.min(end,e.L-30.04):e.index===308?Math.min(end,e.L-58.4):e.index===575?Math.min(end,e.L-65.54):end;
   if(!measured)draw(e,left,right,q*(e.index===557||e.index===558?6.525:s.lane1),.132,.056,s.edgeColor==='amber'?yellow:white)
  }
  if(s.mid>.2)band(q*s.lane0,.124,.055,white);
  if(s.shoulder>1.19&&e.k!==70&&!(e.index>=1018&&e.index<=1036)&&e.index!==1268&&e.index!==1057&&e.index!==188&&e.index!==189)band(q*(half-.219),.117,.056,'#dedecf');
  const {node,t:origin}=q>0?last:first;
  const hasApproach=(node.i===458&&e.index===888||!(s.lanes<2&&e.w<13&&!gateFor(e,node))&&s.type!=='lane')
   &&node.links.length>2&&node.rightOnly==null&&!unmarkedMouth(node)&&approachSpan(e,node)>=node.w+22.33;
  const at=origin-q*(node.w*.52+7),bar=at-q*.34,t=at-q*10.98,zebra=at+q*3.44;
  // Crisp solid white lane-change-prohibited approach dividers (~26-28m before stop bars).
  const solidLen=hasApproach?Math.min(28,Math.max(14,approachSpan(e,node)-node.w-10)):0;
  for(let i=1;i<s.lanes;i++){
   const d=s.lane0+i*(s.lane1-s.lane0)/s.lanes;
   if(gate&&q<0){
    roadBand(e,lo,Math.min(hi,42.31),q*d,.145,.056,white);
    roadBand(e,Math.max(lo,42.31),hi,q*d,.145,.056,white,'laneDash',10.72)
   }else{
    const dashMat=e.index===1051?'dfLane35':'laneDash',dashRep=e.index===1051?9:s.type==='trunk'?12:10.72,lw=e.index===1051?.14:.145;
    if(solidLen>0){
     if(q>0){
      const cut=bar-solidLen;
      if(lo<Math.min(hi,cut))draw(e,lo,Math.min(hi,cut),q*d,lw,.056,white,dashMat,dashRep);
      if(Math.max(lo,cut)<Math.min(hi,bar))draw(e,Math.max(lo,cut),Math.min(hi,bar),q*d,lw,.056,white)
     }else{
      const cut=bar+solidLen;
      if(Math.max(lo,bar)<Math.min(hi,cut))draw(e,Math.max(lo,bar),Math.min(hi,cut),q*d,lw,.056,white);
      if(Math.max(lo,cut)<hi)draw(e,Math.max(lo,cut),hi,q*d,lw,.056,white,dashMat,dashRep)
     }
    }else band(q*d,lw,.056,white,dashMat,dashRep)
   }
  }
  if(!hasApproach)continue;
  if(bar>=l&&bar<h){
   const p=e.point(bar,q*(s.lane1+s.lane0)*.5);
   plane(p.x,.064,p.z,.329,s.lane1-s.lane0+.12,'#f4f2e7','linePaint',0,a)
  }
  let hasLeft=false,hasRight=false,hasStraight=false;
  const fx=q*e.u,fz=q*e.v,sx=-fz,sz=fx;
  for(const g of node.links){
   if(g.e===e||!g.e.L)continue;
   const dx=(g.to.x-node.x)/g.e.L,dz=(g.to.z-node.z)/g.e.L;
   const fwd=fx*dx+fz*dz,lat=sx*dx+sz*dz;
   if(fwd>.55)hasStraight=true;
   if(lat<-.35)hasLeft=true;
   if(lat>.35)hasRight=true
  }
  const laneW=(s.lane1-s.lane0)/Math.max(1,s.lanes);
  const arrowFor=i=>{
   if(s.lanes>=3){
    if(i===0)return hasLeft?'arrowLeft':'arrowRoad';
    if(i===s.lanes-1)return hasRight?'arrowStraightRight':'arrowRoad';
    return 'arrowRoad'
   }
   if(s.lanes===2){
    if(i===0)return hasLeft?(hasStraight?'arrowStraightLeft':'arrowLeft'):'arrowRoad';
    return hasRight?'arrowStraightRight':'arrowRoad'
   }
   return hasLeft&&!hasStraight&&!hasRight?'arrowLeft':'arrowRoad'
  };
  const stampRow=pos=>{
   if(pos<l||pos>=h||pos<=first.t+1||pos>=last.t-1)return;
   for(let i=0;i<s.lanes;i++){
    const kind=arrowFor(i),combo=kind!=='arrowRoad';
    const aw=combo?Math.min(1.62,laneW*.68):Math.min(1.22,laneW*.54),al=combo?4.46:4.14;
    const m=e.point(pos,q*lanePosition(e,i));
    plane(m.x,.062,m.z,aw,al,'#f4f3e7',kind,0,a+q*PI/2)
   }
  };
  stampRow(t);
  const t2=at-q*24.4;
  if(!gate&&s.lanes>=2&&solidLen>=25&&t2>first.t+stop(first.node)+6&&t2<last.t-stop(last.node)-6&&!e.crossings.some(c=>Math.abs(c-t2)<5.5))stampRow(t2);
  if(zebra>=l&&zebra<h&&(s.type!=='trunk'||node.links.some(g=>g.e.k!==e.k&&g.e.w>=13))){
   const m=e.point(zebra);
   plane(m.x,.061,m.z,4.71,e.w-.866,white,'stripes',1.035,a)
  }
 }
}
function strip(e,a,b,u,v,Y,H,color,m,step){
 function pos(t,d,y){const p=roadPoint(e,t,d);return [p.x,y,p.z]}
 const A=(e.chainage+a)/step,B=(e.chainage+b)/step;
 const P=[pos(a,u,Y),pos(b,u,Y),pos(b,v,H),pos(a,v,H)];
 const uv=[A,0,B,0,B,1,A,1];
 if(u<v||u===v&&u>0&&H>Y)quad([P[3],P[2],P[1],P[0]],color,m,[A,1,B,1,B,0,A,0]);
 else quad(P,color,m,uv)
}
function pairedLight(e,t,scale,light){
 const {x,z}=e.point(t),H=10.18*scale;
 const metal=light?'#8e9592':'#3e494e';
 post(x,z,.146,H-.55,.097,metal,'solid',7);
 post(x,z,.2,.866,.159,'#545d60','fine',7);
 for(const a of [-1,1]){
  const P=(s,y)=>[x-e.v*a*s,y,z+e.u*a*s];
  beam(P(0,H-1.23),P(.604,H-.68),.072,.066,metal,'fine',5);
  beam(P(.604,H-.68),P(2.659,H-.114),.066,.048,metal,'fine',5);
  beam(P(2.49,H-.124),P(3.48,H+.089),.162,.095,'#495359','solid',7);
  beam(P(2.55,H-.24),P(3.37,H-.062),.08,.065,'#fff2d2','litDecor',6);
  plane(x-e.v*a*3.9,.081,z+e.u*a*3.9,13.61,14.22,'#fff','lightCone')
 }
}
export function plantedDivider(e,l,h,near){
 const {mid:r,divider,lamps}=e.profile,steel=divider==='steel',lake=divider==='lake',W=2*r;
 for(const [i,j] of e.medians){
  const a=Math.max(i,l),b=Math.min(j,h);if(b-a<.01)continue;
  const cap=j-i>7?.645:.366,dir=-e.angle;
  const y=steel?.142:.223;
  if(!near){
   roadBand(e,a,b,0,W,.047,'#635f52','solid');
   strip(e,a,b,r-.108,-r+.108,y,y,'#676049','fine',2);
   for(const s of [-1,1]){
    const edge=r*s;
    strip(e,a,b,edge,edge,.033,y,'#bfc1bc','edgeStone',5.81);
    strip(e,a,b,edge,edge-s*.186,y,y,'#dce0d8','edgeStone',5.81);
    if(steel){
     const f=s*(r-.096);
     strip(e,a,b,f,f,.432,.793,'#e3e8e5','beamFace',4.15);
     strip(e,a,b,f,f-s*.095,.792,.787,'#c8cfcd','solid',2)
    }
   }
   for(const [t,sign]of [[i,1],[j,-1]]){
    if(t<l||t>h||t===0&&e.a.links.length===2||t===e.L&&e.b.links.length===2)continue;
    let c=e.point(t+sign*.09);
    const A=e.point(t,r),B=e.point(t,-r);
    beam([A.x,y-.059,A.z],[B.x,y-.059,B.z],.115,.114,'#ced0c5','solid',6);
    if(steel){post(c.x,c.z,.04,.942,.118,'#889293','solid',7);for(let u of [-1,1])face(c.x+e.u*.124*u,.545,c.z+e.v*.124*u,.268,.649,'#cba055','solid',dir+u*PI*.5)}
   }
   // A separate foliage envelope for each colour run, with a ragged
   // upper edge. Understory is present in the far layer, not popped in.
   const seed=e.chainage;
   for(let t=a;t<b-.001;){
    const n=Math.floor((seed+t+.0001)/10.38),end=Math.min(b,(n+1)*10.38-seed);
    const red=!steel&&(n%5===1||lake&&n%5===2);
    const c=red?'#db7881':steel?'#a9c481':'#c6d49b';
    const top=(steel?.468:lake?.753:.697)+Math.sin(n*2.81)*.064;
    const d=r*(steel?.656:.82);
    for(const s of [-1,1])strip(e,t,end,s*d,s*d*.884,y-.036,top,c,'dfLeafBank',4.95);
    strip(e,t,end,d*.91,-d*.91,top-.064,top-.064,c,'dfLeafBank',5.19);
    t=end
   }
  }else{
   if(steel)for(let t=i+1.43;t<j-.35;t+=4.15)if(t>=l&&t<h)for(let s of [-1,1]){
    const p=e.point(t,s*(r-.197));post(p.x,p.z,.087,.78,.069,'#818a90','fine',6);
    face(p.x+e.u*.076,.716,p.z+e.v*.076,.094,.126,'#f3c952','base',dir+PI/2)
   }
   const mt=lamps==='median'&&![116,117,124,125].includes(e.controlled);
   const step=mt?36.5:78.44;
   if(mt&&j-i>14){
    const start=Math.ceil((e.chainage+i+3)/step)*step-e.chainage;
    for(let t=start;t<j-3;t+=step)if(t>=l&&t<h)pairedLight(e,t,steel?1.135:1,!lake)
   }
   if(!steel){
    const first=Math.ceil((a+e.chainage)/1.916)*1.916-e.chainage;
    for(let t=first;t<b;t+=1.916){
     if(t-i<cap||j-t<cap)continue;
     const n=Math.floor((e.chainage+t)/10.38);
     const red=n%5===1||lake&&n%5===2;
     const c=red?'#cf7379':'#bfd596',p=e.point(t);
     const H=.731+.135*Math.sin(t*3.23);
     face(p.x,.436,p.z,W*.995,H,c,'planeTree',dir+1.51+.42*Math.sin(t*7));
     if((lake||e.k===71||e.k===60||divider==='broad')&&!(e.controlled===101&&p.x< -3905)&&Math.floor((e.chainage+t)/1.916)%6===3&&t-i>3.8&&j-t>3.8){
      const h=lake?4.65:divider==='broad'?5.73:3.59;
      post(p.x,p.z,.218,1.274,.069,'#dfdcd2','fine',6);post(p.x,p.z,1.418,h-2.13,.061,'#655744','fine',5);
      for(let q=0;q<3;q++)face(p.x,h-.175,p.z,2.75+Math.sin(t)*.52,3.475,'#d9deab','planeTree',dir+q*PI/3+.17)
     }
    }
   }
  }
 }
}
// Sagging wires and modest concrete poles appear only along photographed
// corridors. No claims about the utility network or exact pole locations.
export function streetWires(e,l,h,near){
 if(!e.profile.cables||e.L<49)return;
 const tall=e.profile.cables===2,H=tall?12.56:7.72,span=tall?49:37;
 const side=e.k===70||e.k===76||e.k===85?-1:1,off=side*(e.w*.5+e.profile.sidewalk+.31);
 const n=Math.max(1,Math.floor((e.L-31)/span)),S=(e.L-31)/n;
 // Stay outside the flared approach; the old last wire pole stood in
 // the north-west waiting area, through the corner of the new roof.
 const pos=(t,y,d=0)=>{const u=e.index===308?Math.max(0,1-(e.L-15.5-t)/S):0;
  const p=e.point(t-u*6.43,off+d+u*11.85);return [p.x,y,p.z]};
 for(let j=0;j<=n;j++){
  const t=15.5+S*j;if(t<l||t>=h)continue;
  const p=pos(t,0);
  if(!near){
   beam(p,pos(t,H),.171,.093,tall?'#8c989e':'#958f84','fine',7);
   for(let d of (tall?[.24,1.7,3.16]:[.46]))beam(pos(t,H-d,-1.08),pos(t,H-d,1.08),.053,.053,'#495559','fine',5);
  }
  if(j===n||!near)continue;
  for(const along of [-.78,.78]){
   for(let k=0;k<4;k++){
    const P=v=>pos(t+S*v,H-.27-(tall?.94:.53)*4*v*(1-v),along);
    beam(P(k/4),P((k+1)/4),.013,.013,'#373736','fine',3)
   }
  }
 }
}
