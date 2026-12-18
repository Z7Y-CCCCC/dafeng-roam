// Two-lane paired road decks, pale sloped crash barriers, a central
// anti-glare screen, joints and simple curved standards. Original materials.
// Sightline reference r59-4, outer study. Do NOT apply this to the old
// crossing visible to its east, nor to the full length of S226.
import {T,canvas,mats,material,grain,quad,beam,box,post} from './gfx.js';
import {seeded} from './layout.js';
import {roadPoint} from './roadProfiles.js';
import {ordinate,northEnd,southEnd} from './defengGrade.js';
const metal='#52605f',pa="#d8d9cf",emerald='#286157',white='#e9e8dc';
export function bridgeFinish(){
 if(mats.dfCast)return;
 const r=seeded(667582);
 material('dfCast',canvas(1024,128,(g,w,h)=>{
  const gradient=g.createLinearGradient(0,0,0,h);
  for(const [i,c]of [[0,'#fffef7'],[.042,'#e6e5db'],[.33,'#edecea'],[.68,'#e7e5df'],[.83,'#dedbd1'],[.98,'#aaa79d'],[1,'#77736b']])gradient.addColorStop(i,c);
  g.fillStyle=gradient;g.fillRect(0,0,w,h);
  for(let j=0;j<440;j++){
   let x=r()*w;g.fillStyle=r()<.5?'#69645b0d':'#fffef611';g.fillRect(x,0,1+r()*3,11+r()*117)
  }
  for(let x=0;x<w;x+=256){
   g.fillStyle='#3c3b364f';g.fillRect(x,0,2,h);g.fillStyle='#ffffff4e';g.fillRect(x+2,0,1,h);
   for(let i of [31,212])for(let j of [31,78]){
    g.fillStyle='#ffffff9e';g.beginPath();g.arc(x+i,j+1.4,1.79,0,6.29);g.fill();
    g.fillStyle='#47433785';g.beginPath();g.arc(x+i,j,1.78,0,6.29);g.fill()
   }
  }
  grain(g,w,h,16,r)
 }),{side:T.DoubleSide});
}
function light(P,t,s){
 const p=(d,y)=>P(t,s*(10.79-d),y);
 beam(p(0,.85),p(0,9.56),.11,.053,metal,'fine',7);
 beam(p(0,.81),p(0,1.39),.149,.136,'#64716f','fine',7);
 const curve=[[0,9.05],[.39,9.47],[.81,9.79],[1.32,10.03],[1.96,10.18],[2.34,10.21]];
 for(let j=1;j<curve.length;j++)beam(p(...curve[j-1]),p(...curve[j]),.053,.047,metal,'fine',6);
 beam(p(1.99,10.18),p(2.98,10.26),.135,.086,'#404f55','solid',7);
 beam(p(2.09,10.087),p(2.91,10.167),.072,.046,'#fff6d9','litDecor',6)
}
export function drawDefeng({e,start:l,end:h}){
 const P=(t,d,y)=>{const p=roadPoint(e,t,d);return [p.x,ordinate(p.z)+y,p.z]};
 const at=z=>(z-e.a.z)/e.v;
 const y=.0352,nearZ=e.a.z+l*e.v,farZ=e.a.z+h*e.v;
 // Keep the elevation variation between a lane stripe and the interpolated
 // deck below 1 mm. Shared endpoint bisectors avoid seams at map vertices.
 const n=Math.ceil((h-l)/3.8);
 for(let j=0;j<n;j++){
  const a=l+(h-l)*j/n,b=l+(h-l)*(j+1)/n,U=e.chainage+a,V=e.chainage+b;
  const panel=(p,q,Y,H,color,m='solid',repeat=6,reverse=false,va=0,vb=1)=>{
   const pts=[P(a,p,Y),P(b,p,Y),P(b,q,H),P(a,q,H)];
   let uv=[U/repeat,va,V/repeat,va,V/repeat,vb,U/repeat,vb];
   if(reverse){pts.reverse();uv=[U/repeat,vb,V/repeat,vb,V/repeat,va,U/repeat,va]}
   quad(pts,color,m,uv)
  };
  const top=(mid,w,Y,color,m='linePaint',r=8)=>panel(mid+w*.5,mid-w*.5,Y,Y,color,m,r,false,0,w/r);
  top(0,21.89,y,'#afb2b3','street',7.72);
  // Deck edge, recessed box beams and a continuous contact shadow below.
  panel(-10.945,10.945,-.79,-.79,'#827f78');
  for(let s of [-1,1]){
   panel(s*10.96,s*10.96,-.79,.137,'#bfc2be','fine',6,s>0);
   panel(s*10.95,s*10.95,-.67,-.56,'#7a817d','solid',6,s>0);
   // Continuous tyre wear on the same graded surface. A conventional
   // horizontal stain plane floats on one end and sinks at the other.
   for(const center of [3.151,7.205])for(const k of [-1,1]){
    const m=s*(center+k*.816),w=.423;
    panel(m+w,m-w,y+.004,y+.004,'#fff','wheelTrack',8.4,false,0,1)
   }
   for(const d of [1.124,5.18,9.229])top(s*d,d===5.18?.146:.158,y+.012,white);
   for(let [d,dir]of [[.56,1],[10.52,-1]]){
    const base=d*s,head=(d-dir*.205)*s;
    panel(base,base,.03,.155,'#b3b0a6','dfCast',10.14,s*dir<0,0,.134);
    panel(base,head,.155,.403,pa,'dfCast',10.14,s*dir<0,.134,.39);
    panel(head,head-dir*s*.038,.403,.953,'#eeeee9','dfCast',10.14,s*dir<0,.39,1)
   }
   top(s*10.839,.345,.953,'#e7e8e1','fine');
   panel(s*11.011,s*11.011,.02,.951,'#d0cfc7','dfCast',10.14,s>0);
   // Worn shoulder, not a second white line or city drainage grate.
   top(s*10.437,.157,.039,'#777872','fine');
   panel(s*10.521,s*10.056,.041,.041,'#fff','wallFoot',6,s<0,0,1);
   panel(s*.561,s*1.016,.041,.041,'#fff','wallFoot',6,s>0,0,1);
  }
  top(0,.649,.954,'#e1e1d9','fine');
  beam(P(a,0,1.277),P(b,0,1.277),.03,.03,emerald,'fine',5)
 }
 // Features are keyed to longitudinal chainage, never a chunk's start.
 function each(offset,step,draw){
  let i=Math.max(0,Math.ceil((nearZ-northEnd-offset-1e-6)/step));
  for(;northEnd+offset+step*i<farZ-1e-6;i++)draw(at(northEnd+offset+step*i),i)
 }
 each(.46,1.09,(t,i)=>{
  let [x,y,z]=P(t,0,.955);
  box(x,y+.278,z,.191,.555,.08,i%4?'#26655c':'#336d61','fine');
  if(i%4===0)box(x,y+.021,z,.313,.058,.192,'#485d56','fine')
 });
 each(10.5,32.78,t=>{for(const s of [-1,1])light(P,t,s)});
 each(3.1,11.28,t=>{
  for(const s of [-1,1])for(const d of [.408,10.657]){
   let [x,y,z]=P(t,d*s,.564);
   box(x,y,z,.104,.083,.139,'#606261');
   box(x,y,z,.069,.061,.152,'#eeeacc','litDecor')
  }
 });
 each(23.3,48.62,t=>{
  const U=ordinate(e.a.z+t*e.v);
  if(U>1.67)for(const s of [-1,1]){
   const [x,,z]=P(t,s*5.42,0);
   post(x,z,-.39,U-.5,1.118,'#a4a6a1','fine',10);
   box(x,U-1.03,z,8.97,.62,1.89,'#b9bbb5','fine')
  }
  for(const s of [-1,1]){
   const a=s*.54,b=s*10.57,pts=(t1,t2)=>[P(t1,a,.054),P(t2,a,.054),P(t2+.091,b,.054),P(t1+.091,b,.054)];
   const surface=(x,y,c)=>quad(s>0?pts(x,y).reverse():pts(x,y),c,'solid');
   surface(t-.081,t+.081,'#535756');surface(t-.048,t+.048,'#878d8a');surface(t-.017,t+.017,'#424341')
  }
 });
 // Close exposed ends instead of leaving hollow open box sections.
 for(const z of [northEnd,southEnd]){
  if(z<nearZ-.001||z>farZ+.001)continue;
  const t=at(z),cap=(lo,hi)=>{
   const p=[P(t,lo,.025),P(t,hi,.025),P(t,hi,.955),P(t,lo,.955)];
   quad(z===northEnd?p:p.reverse(),pa,'dfCast')
  };
  cap(-.55,.55);cap(-11.02,-10.52);cap(10.52,11.02)
 }
}
