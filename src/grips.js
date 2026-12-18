// Half-finger gloves pivot with the levers in both views; arms belong to
// the same skinned pedestrian. The driver has a rolled denim overshirt.
import {T,quad,beam,chunkGroup,normal} from './gfx.js';
import {TAU} from './layout.js';
const skin='#c39476',warm='#ca9e81',nail='#e3b69e',glove='#273f44',cuff='#406565',blue='#45637b';
function band(pt,path,palette,seg=12){
 const ring=([x,y,z,w,h],a)=>pt(x+Math.cos(a)*w,y+Math.sin(a)*h,z);
 for(let i=1;i<path.length;i++)for(let j=0;j<seg;j++){
  const a=j*TAU/seg,b=(j+1)*TAU/seg,k=path[i-1],n=path[i];
  let q=[ring(k,a),ring(k,b),ring(n,b),ring(n,a)];
  const N=t=>normal(ring(k,t),ring(k,t+(pt.flip?-.001:.001)),ring(n,t));
  let normals=[N(a),N(b),N(b),N(a)];
  if(pt.flip){q.reverse();normals.reverse()}
  quad(q,Array.isArray(palette)?palette[i-1]:palette,'cockpit',undefined,normals)
 }
}
// Tube segments are open at each end. Blend their joints with rounded
// knuckles (including the thumb) so there are no holes while steering.
function knuckle([x,y,z],r,c,sy=1,sz=1){
 const n=(a,b)=>[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)];
 for(let i=0;i<9;i++)for(let j=0;j<6;j++){
  const a=i*TAU/9,b=(i+1)*TAU/9,u=(j-3)*TAU/12,v=(j-2)*TAU/12;
  const normals=[n(a,u),n(b,u),n(b,v),n(a,v)];
  quad(normals.map(N=>[x+N[0]*r,y+N[1]*r*sy,z+N[2]*r*sz]),c,'cockpit',undefined,normals)
 }
}
function edge(pt,v,r,C){
 for(let i=1;i<v.length;i++)beam(pt(...v[i-1]),pt(...v[i]),r,r,C,'cockpit',6)
}
function fingers(pt,open){
 for(let i=open?2:0;i<4;i++){
  const x=(i-1.5)*.0195,y=.012-i*.002;
  let a=pt(x,y,.013),b=pt(x,y+.018,-.011),c=pt(x,y+.004,-.032),d=pt(x,y-.019,-.025),e=pt(x,y-.026,-.012);
  beam(a,b,.012,.011,open?glove:warm,'cockpit',8);
  beam(b,c,.0113,.0098,open?glove:warm,'cockpit',8);
  beam(c,d,.0099,.0092,skin,'cockpit',8);
  beam(d,e,.0093,.0077,warm,'cockpit',8);
  knuckle(b,.0114,open?glove:warm);knuckle(c,.0099,open?glove:skin);
  knuckle(d,.0092,skin);knuckle(e,.0078,warm)
 }
}
// Index and middle fingers rest on the levers. Their knuckle pivots are
// separate from the fixed palms so the forearms never let go when braking.
export function rideGloves(outside=false){
 return chunkGroup(root=>{
  root.userData.press=[];
  for(let s of [-1,1]){
   const p=outside?(x,y,z)=>[s*(.269+x),1.116+y,-.503+z+.24*x]:(x,y,z)=>[s*(.299+x),-.374+y+.094*x,-.581+z+.241*x];p.flip=s<0;
   const axis=(u,v,w)=>p(u,v,w);
   band(p,[[0,.02,-.016,.033,.009],[0,.021,-.005,.042,.013],[.001,.012,.022,.047,.022],[.002,.007,.062,.043,.029],[.004,0,.088,.037,.026],[.006,-.004,.101,.034,.022]],glove);
   fingers(p,true);
   const origin=p(-.02,.018,-.011);
   const leverHand=chunkGroup(()=>{
    for(let i=0;i<2;i++){
     const x=-.031+i*.0195;
     const pt=(u,v,w)=>p(x+u,v,w).map((n,j)=>n-origin[j]);
     const a=pt(0,.016,.01),b=pt(0,.029,-.012),c=pt(.002,.025,-.042),
      d=pt(.003,.014,-.070+i*.003),e=pt(.003,-.008,-.069+i*.003),f=pt(.003,-.015,-.056+i*.003);
     beam(a,b,.012,.012,glove,'cockpit',9);beam(b,c,.012,.0107,glove,'cockpit',9);
     beam(c,d,.0104,.0097,skin,'cockpit',9);beam(d,e,.0098,.0087,warm,'cockpit',9);
     beam(e,f,.0088,.0078,warm,'cockpit',9);
     knuckle(b,.0121,glove);knuckle(c,.0109,glove);knuckle(d,.0099,warm);
     knuckle(e,.0089,warm);knuckle(f,.0079,warm);
     knuckle(pt(.002,.015,-.074+i*.003),.0061,nail,.85,.57)
    }
   },false);
   leverHand.position.set(...origin);leverHand.name='braking fingers '+s;
   root.userData.press.push(leverHand);root.add(leverHand);
   beam(p(-.026,.012,.055),p(-.047,.004,.027),.019,.016,glove,'cockpit',10);
   beam(p(-.047,.005,.028),p(-.052,-.014,.004),.014,.013,warm,'cockpit',9);
   beam(p(-.052,-.014,.004),p(-.041,-.013,-.016),.012,.009,skin,'cockpit',8);
   knuckle(p(-.047,.004,.027),.016,glove);knuckle(p(-.052,-.014,.004),.0128,warm);
   band(p,[[.004,0,.083,.039,.028],[.008,-.005,.096,.04,.026],[.009,-.008,.104,.037,.028]],['#162729',cuff]);
   edge(axis,[[-.034,.029,.007],[-.022,.033,.034],[-.006,.034,.052],[.03,.024,.064]],.0025,'#ca9258');
   edge(axis,[[-.027,.032,.008],[0,.034,.021],[.021,.033,.027]],.00136,'#72958e');
   for(let i=0;i<5;i++)for(let k=0;k<3;k++){
    const x=(i-2)*.009,y=.0325-(i-2)**2*.00074,z=.029+k*.007;
    knuckle(p(x,y,z),.00132,'#15292b',.64,1.3)
   }
   for(let i=0;i<9;i++){
    const a=i*.006;
    beam(p(-.027+a,.023,.087),p(-.024+a,.023,.087),.00071,.00071,'#afaa8e','cockpit',4)
   }
   // The skinned wrist meets the inside of the glove. Do not extend a
   // second rigid cylinder of skin past the wrist when steering at lock.
   band(p,[[.008,-.006,.097,.041,.028],[.008,-.008,.108,.039,.029],[.008,-.009,.112,.033,.024]],[glove,cuff]);
   knuckle(p(.007,-.009,.095),.039,glove,.855,1.022);
  }
 },false)
}
// The skin's forearm is stretched to the actual glove socket. The
// exported control point is local to the bars, not latched to the screen.
export const gripSocket=(j,v)=>v.set(j?.307:-.307,-.391,-.491);
export function driverHands(){
 const result=[];
 for(let s of [-1,1]){
  const g=chunkGroup(()=>{
   // Local Z points towards the driver. Fingers wrap into the screen.
   const p=(u,v,d)=>[s*(.156+v),.015-u,d];p.flip=s<0;
   fingers(p,false);
   band(p,[[0,.018,-.016,.032,.011],[0,.022,-.004,.04,.013],[.002,.017,.012,.047,.022],[.007,.012,.036,.049,.029],[.024,.008,.064,.041,.028],[.044,.011,.083,.034,.023],[.083,.018,.132,.035,.031],[.179,.07,.306,.05,.053]],['#cb9b7c',warm,warm,skin,warm,skin,skin]);
   const A=p(.011,-.003,.051),B=p(-.019,-.015,.041),C=p(-.04,-.014,.025),D=p(-.052,-.008,.013);
   beam(A,B,.022,.017,warm,'cockpit',12);beam(B,C,.017,.0138,warm,'cockpit',12);
   beam(C,D,.0138,.0107,warm,'cockpit',12);
   knuckle(A,.022,warm);knuckle(B,.0174,warm);knuckle(C,.0139,warm);knuckle(D,.0109,warm);
   knuckle(p(-.045,-.014,.0327),.0076,nail,1.15,.485);
   if(s===-1){
    band(p,[[.06,.015,.105,.036,.028],[.071,.017,.122,.038,.031]],'#3f322c');
    beam(p(.055,.018,.123),p(.039,.021,.133),.021,.021,'#9f926c','cockpitMetal',16);
    beam(p(.039,.021,.134),p(.037,.021,.136),.018,.018,'#2a3739','cockpit',16)
   }
   band(p,[[.083,.019,.13,.047,.044],[.091,.022,.143,.054,.046],[.106,.023,.172,.054,.047],[.111,.031,.18,.063,.053],[.148,.06,.239,.066,.061],[.199,.084,.34,.084,.078]],['#57738a','#74909e','#344c62',blue,'#415974'])
  },false);
  g.position.set(0,-.26,-.413);g.rotation.x=-.201;
  g.name='steering grip '+s;
  // Only the cuff and forearm need interpolation. All finger joints are
  // carried by the rim; the elbow is anchored in the driver's seat.
  g.userData.skin=g.children.map(mesh=>{
   const {position,normal}=mesh.geometry.attributes;
   const rest=position.array.slice(),normals=normal.array.slice(),blended=[];
   for(let i=0;i<rest.length;i+=3)if(rest[i+2]>.109){
    const t=Math.min(1,(rest[i+2]-.109)/.217);
    blended.push([i,t*t*(3-2*t)])
   }
   return {position,normal,rest,normals,blended}
  });
  result.push(g)
 }
 return result
}
// Steering stroke is one-to-one near centre. For a parking turn beyond
// comfortable arm reach, each hand shuffles around the circular rim instead
// of rotating both elbows through the instrument panel.
export function gripTurn(g,angle,side){
 const travel=Math.abs(angle),sign=Math.sign(angle);
 const shift=Math.max(0,travel-.57),hand=side*sign;
 const tilt=shift?sign*(.57+.285*Math.tanh(shift*3.5)+hand*.114*Math.sin(shift*3.2)**2):angle;
 if(g.rotation.z===tilt)return;
 g.rotation.z=tilt;const c=Math.cos(tilt),s=Math.sin(tilt);
 for(const {position,normal,rest,normals,blended} of g.userData.skin){
  if(!blended.length)continue;
  const P=position.array,N=normal.array;
  for(const [i,k]of blended){
   const a=1+(c-1)*k,b=s*k;
   P[i]=a*rest[i]+b*rest[i+1];P[i+1]=a*rest[i+1]-b*rest[i];
   N[i]=a*normals[i]+b*normals[i+1];N[i+1]=a*normals[i+1]-b*normals[i]
  }
  position.needsUpdate=normal.needsUpdate=true
 }
}
