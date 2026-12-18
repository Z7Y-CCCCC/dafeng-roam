// White masonry footbridge off the east end of a street, then a chain of
// short pedestrian crossings. Do not add any motor links for this path.
// Ground and parapets are registered ONCE, not when a tile becomes visible.
import {PI,clamp,slope,seeded} from './layout.js';
import {eyeFlight} from './motion.js';
import {T,mats,material,canvas,grain,box,quad,strip,plane,face,beam,post,ring,oval,poly} from './gfx.js';
import {register,bin,terrainWet,wet,onRoad,streets} from './town.js';
import {sitBench,nightPaint} from './urbanPaint.js';
import {planar,parked} from './streetLife.js';
import {pavementHeight} from './kerbs.js';
import {topiary,clipPlanting} from './gardenBeds.js';
import {eastSpans,eastTrails,eastPonds,eastTower} from './eastFootPlan.js';
const chalk='#e6e4da',slate='#a7a8a1',grey='#8c918f',buff='#d0c9b7',black='#55554a';
const A=eastSpans[0],apron=4.18,run=17.64,n=36,rise=4.18,level=.084;
const high=s=>{
 const d=Math.min(s,A.L-s);
 if(d<=apron)return level;
 if(d<apron+run)return level+rise*(d-apron)/run;
 const t=clamp((s-apron-run)/(A.L-2*(apron+run)),0,1);
 return level+rise+.48*4*t*(1-t)
};
const elevation=(s,t)=>s===A?high(t):.094+.39*Math.sin(PI*t/s.L);
const hit=(x,z,r=.15,reserve=false)=>register('trees',{x,z,r,reserve},x,z,r+1.46,r+1.46);
// Original six-by-six wall atlases. The public views show warm pink, glazed
// loggias north of this street; on the south side, ochre stair piers and
// much smaller windows. Do not paint generic shopfronts on the gated side.
export function towerPaint(){
 if(mats.tenementStar0)return;
 const rng=seeded(777213);
 for(let south=0;south<2;south++){
  const skin=canvas(960,864,(g,w,h)=>{
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   for(let j=0;j<6;j++)for(let i=0;i<6;i++){
    g.save();g.translate(i*160,j*144);
    const a=south?32:12,b=south?23:14,W=160-2*a,H=south?83:106;
    rect(0,0,160,144,south?'#cab398':'#efc5ac');
    rect(0,0,160,3,'#5943323a');rect(0,4,160,1,'#ffffff50');
    rect(a-5,b-6,W+10,H+10,'#9b7e68');rect(a-3,b-3,W+6,H+8,'#e4d4be');
    rect(a-1,b-1,W+2,H+3,'#343536');
    const n=south?3:i%3===0?5:4;
    for(let k=0;k<n;k++){
     const X=a+2+k*(W-1)/n,U=(W-1)/n-2;
     const sky=g.createLinearGradient(X,b,X,b+H);
     sky.addColorStop(0,rng()<.5?'#627988':'#465868');sky.addColorStop(1,rng()<.42?'#b3b7ac':'#87959a');
     rect(X,b+2,U,H-3,sky);
     if(rng()<.55){
      const veil=rng()<.36?'#eee1ca8a':'#c6ced38c';
      const v=U*(.33+rng()*.67);rect(X,b+2,v,H-4,veil);
      for(let f=1;f<v;f+=3+rng()*3)rect(X+f,b+2,1,H-4,'#4e494325')
     }
     rect(X,b+3,U,H*(.049+rng()*.05),'#2023296c');
     rect(X,b+5,1,H-6,'#f6eee4a8');rect(X,b+H*.712,U,2,'#4b5052')
    }
    if(!south&&i%3!==2||south&&rng()<.34){
     for(let k=0;k<14;k++)rect(a+(k+.55)*W/14,b+H-31,1,H*.297,'#303637bc');
     rect(a,b+H-31,W,3,'#323436');rect(a,b+H-32,W,1,'#ebdecd')
    }
    rect(a-4,b+H+4,W+8,3,'#6b57498f');rect(a-6,b+H+3,W+12,2,'#f7e4cc');
    if(south&&rng()<.58){
     rect(6,89,27,22,'#5b5550');rect(5,86,27,21,'#ddddd3');
     g.fillStyle='#62615a';g.beginPath();g.arc(21,96,8,0,PI*2);g.fill();
     for(let l=0;l<5;l++)rect(11,89+3*l,19,1,'#dfdfd9')
    }
    g.restore()
   }
   grain(g,w,h,8,rng)
  });
  nightPaint(material('tenementStar'+south,skin),.397,true)
 }
 const guard=canvas(512,192,(g,w,h)=>{
  const steel='#293234';g.fillStyle=steel;
  for(let i=0;i<16;i++){const x=32*i+16;g.fillRect(x-3,12,6,h);g.beginPath();g.moveTo(x-6,18);g.lineTo(x,0);g.lineTo(x+6,18);g.fill()}
  for(let y of [39,56,169])g.fillRect(0,y,w,6);
  for(let i=0;i<8;i++){g.beginPath();g.arc(32+i*64,100,22,0,2*PI);g.strokeStyle=steel;g.lineWidth=3.65;g.stroke()}
 });
 material('eastIronPickets',guard,{side:T.DoubleSide,alphaTest:.43});
 for(const [k,t,bg]of [['eastJsl','金 丝 利   零 售','#23663d'],['eastWu','吴 雅 超 市','#244583']]){
  const img=canvas(640,144,(g,w,h)=>{
   g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#fffbed';g.font='bold 86px Microsoft YaHei, sans-serif';g.textAlign='center';g.textBaseline='middle';
   if(k==='eastJsl'){
    g.fillRect(0,0,w*.216,h);g.fillText(t,w*.611,h*.509,w*.714);
    g.strokeStyle='#43764b';g.lineWidth=11;g.beginPath();g.arc(w*.107,h*.461,30,.29,1.81*PI);g.stroke();
    g.fillStyle='#55775d';g.fillRect(w*.056,h*.826,w*.102,3)
   }else g.fillText(t,w*.5,h*.512,w*.912);
   grain(g,w,h,7,rng)
  });
  nightPaint(material(k,img,{wrap:false}),.235)
 }
}
export function eastTowerFront(b,near){
 const row=eastTower(b.x,b.z);if(!row)return false;
 const {x,z,w,d,h}=b,south=row[3],skin='tenementStar'+south,shade=south?'#b79979':'#dfb49a',edge=south?'#89664f':'#b58a73';
 const upper=south?7.34:.47,floors=south?15:18,H=h-upper;
 const street=south?-1:1,Z=z+street*d*.5,sg=street;
 const far=(a,y,width,height,depth,delta,tint,mat='fine')=>box(x+a,y,Z+sg*delta,width,height,depth,tint,mat);
 if(!near){
  towerPaint();
  const W=south?w*.846:w,bodyY=upper+H*.5;
  box(x,bodyY,z,W,H,d-.23,shade,'wall',3.36);
  box(x,h+.12,z,W+.51,.39,d+.35,edge);
  box(x,h+.36,z,W+.94,.14,d+.63,'#ecd7c4');
  box(x,h+.72,z,W*.62,.69,d*.539,shade,'wall',2.78);
  if(!south)box(x,.223,z,w,.71,d,'#ac8870');
  for(const side of [-1,1]){
   face(x,bodyY,z+side*(d*.5-.085),W-.218,H,'#fff',skin,side<0?PI:0,Math.round(W/3.72)/6,floors/6);
   const U=south?d*.289:d*.24;
   for(let m of [-1,1])face(x+side*(W*.5+.022),bodyY,z+m*d*.275,U,H,'#e8e4db',skin,side*PI*.5,1/6,floors/6);
   for(let d1 of [-.475,-.22,.22,.475])box(x+W*d1,h+.64,z,1.28,.693,1.36,edge)
  }
  // Broad vertical shadows on the south block; projecting loggias and
  // a small red corner cap on the long pink east elevation opposite it.
  const N=south?8:Math.round(W/6.63);
  for(let j=0;j<=N;j++){
   const t=(W-.55)*(j/N-.5),pier=south&&[1,4,7].includes(j);
   if(pier){
    const top=h+2.25;
    far(t,(top+upper)*.5,3.651,top-upper,1.76,.55,'#bc9c75');
    for(let l of [-1,1])far(t+l*1.67,(h+upper)*.5,.27,H,1.83,.63,'#89694e');
    for(let y=upper+1.48;y<h-.4;y+=H/floors)far(t,y,.75,1.635,.061,1.457,'#4a5052');
    for(let y of [upper+.163,h-4.5,top])far(t,y,4.35,.34,2.31,.683,edge);
    for(let k=-1;k<=1;k++)far(t+k*1.01,top-1.32,.57,1.25,.072,1.466,'#625746')
   }else{
    const width=south?.44:j===N/2?1.036:.356;
    far(t,bodyY,width,H,.413,.073,shade);far(t,h+.417,width+.61,.25,.866,.138,edge)
   }
  }
  if(!south&&x===6457){
   const X=x+w*.5-1.6,Q=z+d*.5-1.95;
   beam([X,.56,Q],[X,h+.793,Q],2.071,2.071,shade,'wall',8);
   beam([X,h+.647,Q],[X,h+.942,Q],2.41,2.41,edge,'fine',8);
   beam([X,h+.94,Q],[X,h+4.92,Q],2.34,.076,'#a04f43','fine',8);
   for(let n=0;n<floors;n++){
    const y=upper+(n+.53)*H/floors;
    for(let a of [PI/8,3*PI/8])face(X+1.94*Math.sin(a),y,Q+1.94*Math.cos(a),1.142,1.91,'#576873','screenGlass',a)
   }
  }
  if(south){
   box(x,upper*.5-.012,z,w,upper+.14,d,'#9c7863','wall',2.5);
   for(let y of [3.99,7.11,7.56])far(0,y,w+.19,.232,.647,.14,y>7.17?'#633e33':'#b49377');
   const n=Math.round(w/4.1),u=w/n;
   for(let j=0;j<n;j++){
    const t=-w*.5+(j+.5)*u;
    far(t,1.52,u-.375,2.96,.064,.04,'#516064','screenGlass');
    far(t,5.515,u-.422,1.878,.06,.044,'#677378','screenGlass');
    far(t,3.46,u-.235,.911,.103,.069,'#8c7a6e');
    far(t-u*.5,3.467,.312,6.89,.292,.082,j%4?'#927e70':'#8a5744')
   }
   // The two signs are adjacent on the WEST half, next to the gap.
   // Do not transplant them onto the east half or name the obscured shops.
   if(x===6352)for(const [t,L,k]of [[35.79,10.04,'eastJsl'],[28.693,4.02,'eastWu']]){
    far(t,3.34,L+.064,1.096,.214,.239,'#c6bea8');face(x+t,3.34,Z-.353,L,1.03,'#fff',k,PI);
    if(k==='eastWu'){
     far(t,1.414,L-.291,2.763,.052,.204,'#cfc5b5');
     for(let j=0;j<26;j++)far(t,.09+j*.102,L-.293,.014,.041,.228,'#a39d93');
     far(t,.088,L-.244,.108,.059,.238,'#817a71')
    }else{
     far(t,1.39,L-.228,2.767,.048,.186,'#304249','screenGlass');
     for(let j of [-1,0,1])far(t+j*(L*.5-.32),1.391,j?.429:.712,2.781,.139,.235,'#dbd2be');
     for(let j of [-3,-2,-1,1,2,3])far(t+j*1.217,1.402,.053,2.74,.083,.206,'#343a36');
     far(t,2.256,L-.221,.062,.081,.206,'#343a36')
    }
   }
  }
 }else{
  const rng=seeded(x*423+z*43),W=south?w*.846:w;
  for(let j=0;j<Math.round(W/7.13);j++){
   const t=(j+.5)*W/Math.round(W/7.13)-W*.5;
   for(let k=0;k<Math.min(6,floors);k++){
    if(rng()<.45)continue;
    const y=upper+(k+.23)*H/floors;
    far(t,y,.798,.558,.45,.275,'#d8cfbd');face(x+t,y,Z+sg*.512,.762,.509,'#e3dbcc','acGrille',south?PI:0)
   }
  }
  if(south)for(let j=0;j<Math.round(w/4.1);j++){
   const t=-w*.5+(j+.5)*w/Math.round(w/4.1);
   for(let a of [t-.63,t+.63]){far(a,1.49,.058,2.882,.109,.09,'#373f41');far(a,5.48,.047,1.86,.1,.086,'#363737')}
   far(t,2.395,3.864,.074,.124,.1,'#464444')
  }
 }
 return true
}
function reserve(P){
 for(let i=1;i<P.length;i++){
  const [x,z]=P[i-1],[a,b]=P[i],n=Math.ceil(Math.hypot(a-x,b-z)/2.9);
  for(let j=0;j<=n;j++)hit(x+(a-x)*j/n,z+(b-z)*j/n,.15,true)
 }
}
function registerCrossing(s){
 const {a,b,width,L,u,v,at}=s;
 slope((a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.abs(a[0]-b[0])+width+.04,Math.abs(a[1]-b[1])+width+.04,(x,z)=>{
  const dx=x-a[0],dz=z-a[1],t=dx*u+dz*v;
  if(t<0||t>L||Math.abs(dx*v-dz*u)>width*.5+.018)return 0;
  return elevation(s,t)
 });
 if(s===A)for(const d of [-1,1]){
  const x=(d>0?a[0]:b[0])+d*apron;
  eyeFlight({x,z:a[1]},{x:x+d*run,z:a[1]},width,level,level+rise,false)
 }
 const m=Math.ceil(L/.62);
 for(let side of [-1,1])for(let i=0;i<=m;i++)hit(...at(i/m*L,side*(width*.5+.013)),s===A?.177:.1)
}
function pathPanel(kind,width,P){
 // Each path keeps its real width around bends. One continuous UV strip
 // avoids the triangular cracks made by separate rotated rectangles.
 const red=kind==='red',y=red?.054:kind==='stone'?.042:.062;
 let prev=0;
 const B=P.map(([x,z],i)=>{
  const tangent=(a,b)=>Math.atan2(P[b][1]-P[a][1],P[b][0]-P[a][0]);
  const a=i?tangent(i-1,i):tangent(0,1),b=i<P.length-1?tangent(i,i+1):a;
  const bend=.5*Math.atan2(Math.sin(b-a),Math.cos(b-a)),k=1/Math.cos(bend);
  const pt=d=>[x-Math.sin(a+bend)*k*d,y,z+Math.cos(a+bend)*k*d];
  const e=width*.5,t=red?.137:.091;
  return [pt(-e),pt(-e+t),pt(e-t),pt(e)]
 });
 for(let j=1;j<B.length;j++){
  const x=B[j-1],z=B[j],L=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);
  for(let i=0;i<3;i++){
   const body=i===1,h=body?width/3.2:.115,mat=body?(red?'walk':'plaza'):'edgeStone';
   quad([x[i+1],z[i+1],z[i],x[i]],body?(red?'#c26950':'#d5d3c9'):chalk,mat,[prev,0,prev+L/3.2,0,prev+L/3.2,h,prev,h],[0,1,0])
  }prev+=L/3.2
 }
}
function arch(){
 const x0=A.a[0],z=A.a[1],w=A.width,c=x0+A.L*.5;
 // A continuous height envelope underneath visible treads keeps the
 // camera level while turning at a landing or looking down at the steps.
 for(let dir of [-1,1]){
  const start=dir>0?x0:x0+A.L;
  box(start+dir*apron*.5,level-.24,z,apron+.02,.47,w,slate,'plaza',2.46);
  for(let j=0;j<n;j++){
   const dx=run/n,x=start+dir*(apron+(j+.5)*dx),h=level+rise*(j+1)/n;
   box(x,h-.191,z,dx+.005,.379,w-.079,'#c6c6bd','plaza',2.32);
   box(x-dir*(dx*.5-.032),h+.001,z,.067,.011,w-.13,chalk,'fine');
   if(j%3===1)for(let s of [-1,1])box(x,h+.001,z+s*1.897,.154,.011,.084,'#b9a98b','fine')
  }
 }
 for(let j=0;j<17;j++){
  const l=apron+run,a=l+(A.L-2*l)*j/17,b=l+(A.L-2*l)*(j+1)/17;
  quad([[x0+a,high(a),z+w/2],[x0+b,high(b),z+w/2],[x0+b,high(b),z-w/2],[x0+a,high(a),z-w/2]],'#e6e1d7','plaza',[a/2,0,b/2,0,b/2,w/2,a/2,w/2])
 }
 const bottom=d=>Math.min(high(d)-.61,3.7-((d-A.L*.5)/15.42)**2*3.75);
 const caps=31;
 for(let s of [-1,1]){
  const Z=z+s*(w*.5+.013);
  for(let i=0;i<caps;i++){
   const a=i*A.L/caps,b=(i+1)*A.L/caps,h=high(a),k=high(b),x=x0+a,v=x0+b;
   const panel=(y1,y2,u1,u2,e,col,mat='two')=>{
    const q=Z+e*s;
    const P=[[x,y1,q],[v,y2,q],[v,u2,q],[x,u1,q]];
    if(s<0)P.reverse();
    quad(P,col,mat,[0,0,1,0,1,1,0,1])
   };
   // Stone balustrade: solid base, inset long panels, pierced upper slot,
   // capped posts and a darker soffit that leaves the water visible below.
   panel(bottom(a),bottom(b),h+.138,k+.138,.078,'#aaa99e','wall');
   panel(h+.134,k+.134,h+.827,k+.827,0,'#d4d4cb','wall');
   for(const sign of [-1,1]){
    const V=Z+sign*.013;
    const P=[[x+.157,h+.245,V],[v-.157,k+.245,V],[v-.157,k+.746,V],[x+.157,h+.746,V]];
    if(sign<0)P.reverse();
    quad(P,'#c0c4bd','fine')
   }
   for(const [u,r,col]of [[.145,.096,slate],[.831,.065,chalk],[1.055,.074,chalk]])beam([x,h+u,Z],[v,k+u,Z],r,r,col,'solid',6);
   if(bottom(a)>-.72||bottom(b)>-.72){
    beam([x,bottom(a)+.082,Z],[v,bottom(b)+.082,Z],.169,.169,chalk,'solid',7);
    if(s>0)quad([[x,bottom(a),z-w/2],[v,bottom(b),z-w/2],[v,bottom(b),z+w/2],[x,bottom(a),z+w/2]],'#7f817b','two')
   }
  }
  for(let j=0;j<=caps;j++){
   const d=j*A.L/caps,x=x0+d,h=high(d),corner=j===0||j===caps||j===4||j===caps-4;
   const r=corner?.388:.239;
   box(x,h+.565,Z,r,1.327,r,corner?chalk:'#d8d8cd','fine');
   box(x,h+1.245,Z,r+.06,.084,r+.06,chalk);
   if(corner){box(x,h+1.322,Z,r-.028,.112,r-.028,slate);box(x,h+1.39,Z,r-.095,.043,r-.095,chalk)}
  }
 }
 for(let d of [apron+2.83,A.L-apron-2.83])box(x0+d,.081,z,1.27,.878,w+.31,'#b0ada2','wall',2.4);
 for(let [x,z0,r] of [[x0-.95,z,3.27],[x0+A.L+1.55,z,3.9]])oval(x,.065,z0,r*1.09,r,'#d9d6c9','plaza',20,2.36)
}
function strand(s){
 const {at,L,width}=s,m=Math.ceil(L/2.24),w=width*.5;
 const pt=(d,v,h)=>{const [x,z]=at(d,v);return [x,elevation(s,d)+h,z]};
 for(let i=0;i<m;i++){
  const d=i*L/m,k=(i+1)*L/m;
  quad([pt(d,w,0),pt(k,w,0),pt(k,-w,0),pt(d,-w,0)],'#c0ac91','plaza',[d/2,0,k/2,0,k/2,w,d/2,w]);
  for(let side of [-1,1]){
   const v=side*(w+.013);
   quad([pt(d,v,0),pt(k,v,0),pt(k,v,-.326),pt(d,v,-.326)],'#776957','two');
   for(let [h,r,col]of [[.094,.062,black],[.461,.026,'#68533b'],[.84,.033,black],[1.056,.06,'#9d7452']])beam(pt(d,v,h),pt(k,v,h),r,r,col,'solid',5);
   if(i%3===1)beam(pt(d,v,-.65),pt(d,v,-.04),.138,.138,'#8f8b7e','fine',6);
   for(let n of i===m-1?[d,k]:[d])beam(pt(n,v,-.125),pt(n,v,1.096),.075,.063,black,'solid',6);
   for(let j=1;j<=3;j++){const t=d+(k-d)*j/4;beam(pt(t,v,.09),pt(t,v,.842),.019,.018,'#6b5e51','fine',4)}
  }
 }
}
function streetEnd(){
 // From the last panorama: a small blue dead-end plate and a low beam,
 // with a clear turn to the bridge on the right. No invented street name.
 const x=6503.5,z=533.98;
 plane(6500,.021,534,6.72,14.7,'#aeaea4','plaza',3.2);
 for(let y of [.39,.643])beam([x,y,526.77],[x,y,538.44],.081,.081,'#a6a69f','solid',7);
 for(let i=0;i<6;i++)post(x,526.77+11.67*i/5,-.04,.785,.061,grey);
 post(x-.065,z,.02,2.64,.043,grey);
 box(x-.052,2.49,z,.077,1.084,.848,'#939797');
 for(let [off,y,w,h,col] of [[.098,2.49,.805,1.032,blue],[.108,2.427,.13,.548,'#e9eee9'],[.119,2.731,.534,.145,'#e4544d']])face(x-off,y,z,w,h,col,'base',-PI*.5)
}
function gateStreet(entry,add){
 const e=streets.find(s=>s.k===286),angle=-e.angle,steel='#303737',warm='#cea386',lip='#e0b99f';
 const pt=(d,v)=>{const q=e.point(d,v);return [q.x,q.z]};
 const place=(d,v,fn)=>{const [x,z]=pt(d,v);add(x,z,()=>fn(planar(x,z,angle)))};
 const barrier=(l,h,v,r=.155)=>{
  const n=Math.ceil((h-l)/.59);
  for(let j=0;j<=n;j++)hit(...pt(l+(h-l)*j/n,v),r)
 };
 // Do not put the default scooter cart, tree or shop van across these
 // observed access points. Reservations are not collision geometry.
 for(const [l,h,v] of [[74,218,-8.31],[113,134,8.07],[179,218,8.31]])reserve([pt(l,v),pt(h,v)]);
 const walls=[[22.6,126.4],[143.65,212.23]];
 for(const [l,h] of walls){
  const v=-11.914,L=h-l,n=Math.ceil(L/4.18);
  barrier(l,h,v);
  place((l+h)*.5,v,({B,F})=>{
   towerPaint();
   B(0,.453,0,L,.998,.338,warm,'wall');B(0,.944,0,L,.094,.384,lip);
   B(0,.086,0,L,.19,.371,'#98796a');
   for(let j=0;j<=n;j++){
    const x=(j/n-.5)*L,edge=!j||j===n;
    B(x,.526,0,edge?.704:.144,1.088,edge?.655:.442,edge?warm:'#bc957e');
    B(x,1.547,0,edge?.712:.089,1.331,edge?.626:.11,edge?warm:steel);
    if(edge){B(x,2.26,0,.865,.117,.782,lip);B(x,2.36,0,.744,.102,.718,'#ae8a79')}
   }
   for(let j=0;j<n;j++)F(((j+.5)/n-.5)*L,1.53,0,L/n,1.134,'#fff','eastIronPickets');
   for(let y of [1.073,1.919])B(0,y,0,L,.041,.058,steel)
  });
  // The north verge is screened by the wall, with pruned trees behind it.
  // Keep a narrow walking gap in front of each tower, not an invented yard.
  place((l+h)*.5,v-1.92,({B})=>B(0,-.003,0,L,.036,3.42,[.455,.955,.465],'grass'));
  for(let j=0;j<Math.floor(L/7);j++){
   const [x,z]=pt(l+3.6+j*7.03,v-2.04);
   if(bin(x,z).buildings.some(b=>Math.abs(x-b.x)<b.w*.5+2.1&&Math.abs(z-b.z)<b.d*.5+2.1))continue;
   const o={x,z,r:.148,h:5.27+(j%4)*.414,u:1.82+(j%3)*.209,a:j*.883,park:true,verge:true,inBorder:true,color:'#d6e19e'};
   entry(x,z).trees.push(o);register('trees',o,x,z,1.73,1.73)
  }
 }
 // The gate photograph shows two yellow boom arms, a small grey office
 // and a folded metal screen. No legible gate name, unit or security label.
 const gate=135.025,V=-12.077;
 place(gate,V,({P,B,L})=>{
  B(0,-.028,-2.96,17.38,.112,8.01,'#adada7','plaza');
  B(.65,1.407,-2.082,2.744,2.877,3.018,'#7c817c','fine');
  B(.65,1.621,-.557,2.673,1.634,.055,'#4d6970','screenGlass');
  B(.65,.637,-.484,2.812,.157,.196,'#a7ada4');
  B(.65,2.572,-.471,2.953,.181,.215,'#9ca394');
  for(let j=-1;j<=1;j++)B(.65+1.153*j,1.662,-.45,.075,1.844,.123,'#6c6b64');
  for(let [y,W,c]of [[2.91,3.118,'#656b67'],[3.04,3.323,'#a4a59c'],[3.106,3.129,'#5b625e']])B(.65,y,-2.005,W,.137,3.49,c);
  for(let [a,b]of [[-7.99,-.894],[2.122,5.182]]){
   B(a,.64,.223,.261,1.298,.395,'#666658');B(a,1.272,.223,.321,.109,.417,'#caa651');
   B((a+b)*.5,.9,.24,b-a,.095,.103,'#e9c272');
   for(let t=a+.28;t<b-.1;t+=.597)B(t,.902,.24,.21,.098,.109,'#866547')
  }
  for(let j=0;j<8;j++){
   const t=5.221+j*.391;
   for(let y of [.23,.98])L(t,y,.048,t+.377,1.214-y,.048,.027,'#878d8c');
   L(t,.093,.048,t,1.33,.048,.037,'#626968')
  }
  for(let y of [.156,1.244])B(6.719,y,.048,3.28,.064,.106,'#858884')
 });
 barrier(126.36,143.69,V+.195,.165);
 for(let v=V-3.39;v<V-.296;v+=.5)barrier(gate-.56,gate+1.862,v,.226);
 // Painted hatch on the east edge of the gate, not across the footway.
 // A pair of staggered cone rows only marks the flared vehicle entrance.
 place(141.01,-9.26,({B,P})=>{
  const w=2.318,d=1.615,col='#d6b85b',y=.057;
  for(const s of [-1,1]){
   B(0,y,d*s,w*2,.007,.079,col,'linePaint');B(w*s,y,0,.079,.007,d*2,col,'linePaint');
   for(let k=-3;k<=3;k++){
    const u=k*1.033,l=Math.max(-w,u-d),h=Math.min(w,u+d);
    if(h-l<.09)continue;
    const p=(a,t)=>P(a+t,y,s*(a-u-t));
    quad([p(l,-.027),p(l,.027),p(h,.027),p(h,-.027)],col,'two')
   }
  }
 });
 for(const [d,v]of [[127.34,-10.94],[126.99,-9.35],[126.33,-7.83],[132.57,-10.59],[132.12,-8.36],[146.56,-6.49],[149.26,-6.5]]){
  const [x,z]=pt(d,v),y=Math.max(.038,pavementHeight(x,z));
  hit(x,z,.121);
  add(x,z,()=>{
   const P=h=>[x,y+h,z];
   box(x,y+.024,z,.369,.047,.369,'#423b38');
   for(const [b,t,c] of [[.045,.227,'#99483f'],[.227,.319,'#e8dfd3'],[.319,.435,'#ae493c'],[.435,.508,'#efe2d6'],[.508,.619,'#ad4235']])
    beam(P(b),P(t),.164-.209*b,.164-.209*t,c,'fine',8)
  })
 }
 for(let d of [115.48,129.37])for(let j=0;j<3;j++){
  const [x,z]=pt(d,5.62+j*.87),y=Math.max(.038,pavementHeight(x,z));
  hit(x,z,.096);
  add(x,z,()=>{
   beam([x,y,z],[x,y+.073,z],.137,.084,'#dedbd0','fine',7);
   for(let k=0;k<6;k++)post(x,z,y+.07+.131*k,.131,.043,k%2?'#bb5042':'#f4eadd','solid',7)
  })
 }
 // White parallel bays flank the last, unmarked stretch. The painted
 // positions are schematic and deliberately have no licence numbers.
 for(let [side,start,n,taken]of [[-1,152.3,10,[1,3,6]],[1,181.1,5,[2]],[-1,76.4,7,[1,5]]]){
  const L=6.156;
  place(start+n*L*.5,side*5.734,({B})=>{
   for(let u of [-1,1])B(0,.044,u*.983,n*L+.051,.007,.073,'#dfdfcf','linePaint');
   for(let j=0;j<=n;j++)B((j-n*.5)*L,.044,0,.079,.007,2.014,'#dcddcd','linePaint')
  });
  // Compact body only: both axles (±0.769 m) land on the roadway, and
  // the through lane stays clear even with a parked car in the next bay.
  for(let j of taken){
   const d=start+(j+.5)*L,v=side*6.008,[x,z]=pt(d,v),a=angle+(j%3?1:-1)*PI*.5;
   for(let shift of [-1.119,0,1.119])hit(...pt(d+shift,v),.876);
   add(x,z,()=>parked(x,z,a,j%3?7:1,.036,false))
  }
 }
 // Kerbside slots in front of the podium: the overhead image shows the
 // cars parked nose-in, but the view through the two buildings stays open.
 for(let [i,d]of [49.2,52.1,54.96,60.68,66.41,69.28,72.14,80.74,86.47,95.12,97.98,100.84,146.5,149.36,155.08,157.94,166.53,178,180.86,189.46,192.32,198.04].entries()){
  const v=16.67,theta=angle+(i%4===1?PI:0),[x,z]=pt(d,v);
  if(bin(x,z).buildings.some(b=>Math.abs(x-b.x)<b.w*.5+1.44&&Math.abs(z-b.z)<b.d*.5+4.43))continue;
  for(let a of [-1.26,0,1.26])hit(...pt(d,v+a),.876);
  add(x,z,()=>parked(x,z,theta,[7,0,4,5,11,1,2][i%7],.039,true))
 }
 for(const [a,b] of [[35,114.7],[132.6,207.1]]){
  const [x,z]=pt((a+b)*.5,17.139);
  add(x,z,()=>plane(x,.031,z,b-a,12.76,'#b4afa7','plaza',4.42,e.angle))
 }
 // Pair of bent-arm lamps visible above the trucks in deadEndFrontal.
 for(let sign of [-1,1]){
  const d=208.73,v=sign*7.977;
  hit(...pt(d,v),.109);
  place(d,v,({P,L,B})=>{
   L(0,.038,0,0,7.435,0,.076,'#35403d');
   for(let side of [-1,1]){
    const out=sign*side,k=side<0?1:.67,Y=side<0?7.18:5.81;
    for(let j=0;j<6;j++){
     const q=s=>[0,Y+k*.817*Math.sin(s*PI/2),out*k*1.89*(1-Math.cos(s*PI/2))];
     L(...q(j/6),...q((j+1)/6),.044,'#34403d')
    }
    L(0,Y+.16,0,0,Y+k*.829,out*k*1.658,.024,'#3b4744');
    B(0,Y+k*.811,out*k*1.933,.261,.111,.586,'#48504e');
    B(0,Y+k*.747,out*k*1.931,.215,.034,.485,'#fff0be','litDecor')
   }
  })
 }
}
const blue='#225ca3';
function northPlaza(){
 const x=6574.7,z=180;
 oval(x,.016,z,21.36,20.6,'#c2c3b6','plaza',64,2.78);
 ring(x,.032,z,21.35,20.6,19.48,18.71,'#94978e','slate',0,PI*2,64,2.17);
 ring(x,.035,z,16.36,15.92,15.78,15.35,chalk,'plaza',0,PI*2,60,2);
 for(let k=0;k<9;k++){let a=.39+k*.159;ring(x,.063,z,21.12,20.35,18.78,18.15,'#d8d4ba','walk',a,a+.145,4,1.98)}
 // On the overhead view only the arcs and planted shoulders are clear.
 // Do not infer a pavilion, playground, fountain or any equipment here.
 ring(x,.038,z,21.28,20.51,17.35,16.76,'#a9a99d','slate',3.43,4.99,19,2.82);
 ring(x,.039,z,21.22,20.53,17.76,17.12,'#b2b3a5','slate',-.27,.86,15,2.82);
 for(let a=3.49;a<4.97;a+=.147)ring(x,.049,z,21.29,20.55,17.46,16.8,'#e0ddc6','walk',a,a+.009,1,2.12)
}
function westPlaza(){
 // The smaller, concentric paved circle touches the western bank path.
 const x=6513.58,z=374.8;
 oval(x,.049,z,10.31,10.24,'#e0d8bf','plaza',48,2.27);
 for(let [outer,inner] of [[9.85,9.46],[7.35,7.01],[2.45,2.18]])ring(x,.057,z,outer,outer,inner,inner,'#a9a894','slate',0,2*PI,48,1.87);
 oval(x,.058,z,1.83,1.83,'#aaa997','walk',24,1.55);
 for(let j=0;j<10;j++){
  const a=j*PI*.2;
  oval(x+Math.sin(a)*5.34,.057,z+Math.cos(a)*5.34,.38,.38,'#b2ab93','slate',10,1)
 }
}
function shorePlaza(){
 poly([[6619.2,497.2],[6630.4,493],[6633,481.4],[6644.4,487.5],[6650.1,509.5],[6637.2,511.5],[6621,509.7]],.023,'#f5f1dd','plaza',3.85);
 sitBench(6636.8,509.1,PI);
 for(let z of [494,510])for(let j=0;j<3;j++){
  let x=6621.5+j*1.97;post(x,z,.017,3.65,.053,'#c6c7bc','fine',7);
  beam([x,3.55,z],[x,3.67,z],.232,.251,'#f7eac1','litDecor',8);
  beam([x,3.67,z],[x,3.74,z],.274,.078,grey,'solid',8)
 }
}
function reed(x,z,w,a,tint){
 for(let j=0;j<2;j++)face(x,.442*w,z,w*2.29,w*1.09,tint,'rosetteGrass',a+j*1.57)
}
function garden(entry,add){
 // Five views looking west from Wuyi show an open paved mouth, flanked
 // by low clipped hedges, a few rounded crowns and whitewashed trunks.
 // Grouping follows the photos, not the position of individual shrubs.
 const rng=seeded(253088),light='#c8dc8c',dark='#b4ce97';
 const vacant=(x,z,clear)=>!terrainWet(x,z)&&!onRoad(x,z,4.08)&&
  !bin(x,z).trees.some(q=>(x-q.x)**2+(z-q.z)**2<(q.reserve?clear:1.3+q.r)**2);
 for(const [x,z,w,d,h] of [[6636.8,511.82,18.93,1.73,.647],[6646.3,520.21,1.72,15.17,.65],[6644.4,485.28,1.75,10.38,.576],[6645.2,493.94,1.68,6.51,.56]]){
  const along=w>d,L=Math.max(w,d),r=Math.min(w,d)*.442,n=Math.ceil(L/.86);
  for(let j=0;j<n;j++){
   const u=(j+.5)*L/n-L*.5;hit(x+(along?u:0),z+(along?0:u),r)
  }
  add(x,z,()=>clipPlanting(x,z,w,d,h,dark))
 }
 for(const [x,z,r] of [[6630.1,514.1,1.42],[6633.8,514.06,1.28],[6640.2,514.38,1.51],[6644.37,519.16,1.19],[6644.52,524.6,1.33],[6633.1,489.84,1.11],[6635.8,486.5,1.27],[6640.7,479.8,1.43],[6647.68,492.17,1.12],[6647.68,484.71,1.14],[6624.7,521.64,1.41],[6627.93,523.32,1.14],[6629.34,525.1,.92],[6633.6,468.25,1.54],[6631.2,471.42,.88]]){
  if(!vacant(x,z,r+2))continue;
  const h=r*(1.03+rng()*.41),a=rng()*PI,c=rng()<.78?dark:light;
  hit(x,z,r*.62);add(x,z,()=>topiary(x,z,r,h,c,a))
 }
 // Keep white stems at the open edge and a few loose, weeping crowns by
 // the water. The normal city tree stream owns the far and near geometry.
 for(const [x,z,w] of [[6648.51,473.21],[6648.57,480.3],[6648.5,488.94],[6648.26,496.13],[6648,506.87],[6647.86,514.27],[6647.6,521.12],[6647.53,528.1],[6647.42,535.55],[6630.32,518.64],[6635.9,518.52],[6642.18,518.7],[6636.91,474.06],[6641.93,481.41],[6633.53,494.89],[6628.05,541.64,1],[6622.15,535.48,1],[6612.42,462.48,1],[6584.13,513.96,1],[6548.4,566.32,1],[6559.14,203.29,1],[6553.71,157.12,1],[6520,238.7,1],[6584.36,599.26,1]]){
  if(!vacant(x,z,w?4.89:3.52))continue;
  const obj={x,z,r:w?.23:.18,h:(w?6.82:5.86)+rng()*2.77,u:(w?3.47:2.45)+rng()*.86,a:rng()*PI,park:true,verge:!w,inBorder:true,kind:w?'weeping':'crown',color:'#d7e4a8'};
  entry(x,z).trees.push(obj);register('trees',obj,x,z,1.83,1.83)
  if(!w&&(x>6647||z===494.89||z===481.41))add(x,z,()=>{
   const y=Math.max(.027,pavementHeight(x,z));
   box(x,y+.009,z,1.228,.058,1.228,'#665645','fine');
   for(let s of [-1,1]){
    box(x+.639*s,y+.039,z,.097,.127,1.38,'#a6a594','edgeStone');
    box(x,y+.039,z+.639*s,1.189,.127,.097,'#aba997','edgeStone')
   }
  })
 }
}
export function initEastFoot(entry){
 const add=(x,z,fn)=>{const zone=entry(x,z);(zone.eastFoot??=[]).push(fn)};
 gateStreet(entry,add);
 for(const s of eastSpans){
  registerCrossing(s);reserve([s.a,s.b]);
  add(...s.at(s.L*.5),s===A?arch:()=>strand(s))
 }
 for(const [kind,w,P]of eastTrails){
  reserve(P);
  // Adjacent pieces share a mitred joint. Short cuts are streamed with
  // the same district cell as the surrounding ground, not one 700 m tile.
  for(let n=0;n<P.length-1;n+=4){
   const part=P.slice(n,n+5),mid=part[part.length>>1];
   add(...mid,()=>pathPanel(kind,w,part));
   if(n>0)add(...part[0],()=>oval(part[0][0],kind==='red'?.055:.043,part[0][1],w*.49,w*.49,kind==='red'?'#c26950':'#d5d3c9',kind==='red'?'walk':'plaza',17,3.2))
  }
 }
 for(let j=0;j<=18;j++)hit(6503.5,526.77+j*(11.67/18),.149);
 for(let z of [494,510])for(let j=0;j<3;j++)hit(6621.5+j*1.97,z,.123);
 for(let i=-2;i<=2;i++)hit(6636.8+i*.459,509.1,.276);
 add(6503.5,533.98,streetEnd);add(6574.7,180,northPlaza);add(6636,503,shorePlaza);add(6513.58,374.8,westPlaza);
 garden(entry,add);
 const [,rim,holes]=eastPonds[0],rng=seeded(920213);
 for(const P of [rim,...holes]){
  for(let i=0;i<P.length;i++){
   const [x,z]=P[i],[a,b]=P[(i+1)%P.length],L=Math.hypot(a-x,b-z);
   if(z===132&&b===132||z===821&&b===821)continue;
   add((x+a)/2,(z+b)/2,()=>strip(x,z,a,b,.494,'#b5ae94','slate',.014,1.42));
   for(let d=rng()*3;d<L;d+=3.5+rng()*7.9){
    const count=2+Math.floor(6*rng()),tone=rng(),size=.46+rng()*.69;
    for(let k=0;k<count;k++){
     const t=d+k*(.53+.55*rng()),off=rng()*1.24-.56;
     if(t>L)break;
     const u=x+((a-x)*t-(b-z)*off)/L,v=z+((b-z)*t+(a-x)*off)/L,h=size*(.61+.57*rng()),g=rng()*PI;
     const c=tone+rng()*.38<.41?'#e1d49a':tone>.72?'#a7be71':'#8dba7c';
     if(!bin(u,v).trees.some(q=>(q.x-u)**2+(q.z-v)**2<8.2))add(u,v,()=>reed(u,v,h,g,c))
    }
   }
  }
 }
 for(const P of holes){
  const [x,z]=P[Math.floor(P.length/2)];add(x,z,()=>poly(P,-.031,[.44,.99,.43],'grass',7.33))
 }
 // WorldCover cells beneath these two planted shoulders were classified
 // as hard surfaces. Keep turf below the paths, hard paving and water.
 const shore=rim.slice(20),roadEdge=z=>z<500?6650-(z-140)*.006:6648-(z-500)*.027;
 for(const [a,b] of [[0,7],[7,15],[15,20],[20,27],[27,32]]){
  const P=shore.slice(a,b+1),z=P[0][1],t=P.at(-1)[1];
  P.push([roadEdge(t),t],[roadEdge(z),z]);
  add(6610,(z+t)*.5,()=>poly(P,-.042,[.477,1.013,.461],'grass',7.33))
 }
 // The reference shows planted belts, not individual tree positions.
 // Keep the grey and red paths, water, bridgeheads and plazas clear.
 for(const [x,z,w,d,n]of [[6557,455,7,22,14],[6557,489,8,16,7],[6574,559,9,8,5],[6556,363,4,21,4],[6592,264,8,13,7],[6630,223,11,32,10],[6639,384,6,68,18],[6625,550,7,14,5],[6596,646,16,20,12],[6624,652,8,22,7],[6571,746,10,20,8],[6619,736,10,13,7],[6501,450,3.1,37,7],[6525,192,3,49,7]]){
  for(let i=0;i<n;i++)for(let j=0;j<9;j++){
   const X=x+(rng()*2-1)*w,Z=z+(rng()*2-1)*d,h=4.79+rng()*5.25,u=1.75+rng()*1.63;
   if(terrainWet(X,Z)||wet(X,Z,.91)||onRoad(X,Z,5)||bin(X,Z).trees.some(q=>(X-q.x)**2+(Z-q.z)**2<(q.reserve?11.47:18.32)))continue;
   if(bin(X,Z).buildings.some(b=>Math.abs(X-b.x)<b.w*.5+2.5&&Math.abs(Z-b.z)<b.d*.5+2.5))continue;
   const obj={x:X,z:Z,r:.169,h,u,a:rng()*PI,park:true,verge:i%4===0,inBorder:true,color:rng()<.45?'#d4da9e':'#c2db98'};
   entry(X,Z).trees.push(obj);register('trees',obj,X,Z,1.57,1.57);break
  }
 }
}
export function drawEastFoot(items){for(const paint of items)paint()}
