// Visible land use, not a crop survey. Keep long edges in the distance
// and break up the grass contacts in the detail ring, never the opposite.
import {seeded,PI} from './layout.js';
import {plane,face,canvas,material,mats,grain,quad} from './gfx.js';
import {fieldAt,fieldRoofs,fieldDrains,fieldPlot,groves} from './channelFieldsPlan.js';
import {livingTree} from './foliage.js';
import {move} from './nanxiangSouthPlan.js';
const pad=(p,w,d,y,c,m,r=4)=>plane(p.x,y,p.z,w,d,c,m,r,p.a);
function paint(){
 if(mats.chFallow)return;
 // A thin, broken mat of grass and bare earth. All scales wrap at the
 // boundary, including the long patches. No photographic ground tile.
 material('chMeadow',canvas(512,512,(g,w,h)=>{
  const R=seeded(478013);
  g.fillStyle='#8a8959';g.fillRect(0,0,w,h);
  for(const [count,scale]of [[95,66],[440,16],[3920,3.2],[7300,.76]]){
   for(let i=0;i<count;i++){
    const x=R()*w,y=R()*h,rx=(.42+R()*.68)*scale,ry=rx*(.27+R()*.46),angle=R()*PI;
    const k=Math.floor(6*R());
    g.fillStyle=(scale>4?['#b2895a60','#b39f6b6b','#76604746','#7376346b','#aeb87356','#52673558']:
     ['#cab4777c','#b4c77676','#222e1436','#55541a7f','#ead99c83','#4d522885'])[k];
    function spot(u,v){g.beginPath();g.ellipse(u,v,rx,ry,angle,0,2*PI);g.fill()}
    spot(x,y);
    if(x<rx||x>w-rx)spot(x+(x<rx?w:-w),y);
    if(y<rx||y>h-rx)spot(x,y+(y<rx?h:-h));
   }
  }
  grain(g,w,h,38,R)
 }),{shadow:false});
 for(const k of [0,1]){
  const R=seeded(48821+k);
  material(k?'chFurrow':'chFallow',canvas(512,512,(g,w,h)=>{
   g.fillStyle=k?'#9fa660':'#a38464';g.fillRect(0,0,w,h);
   for(let i=0;i<12;i++){
    const x=i*w/12,d=w/12;
    const grad=g.createLinearGradient(x,0,x+d,0);
    for(const [t,c]of [[0,'#3b2e2160'],[.08,'#55473576'],[.21,'#6b563138'],[.38,'#ecdc9b22'],[.8,'#eccc9031'],[1,'#3b2e2160']])grad.addColorStop(t,c);
    g.fillStyle=grad;g.fillRect(x,0,d+.52,h)
   }
   for(let i=0;i<8256;i++){
    const x=R()*w,y=R()*h,a=.72+R()**5*9;
    g.fillStyle=(k?['#513d2c3c','#d5d67746','#36472a54','#b8c16a4f']:['#4b35242e','#e8cd9743','#69574244','#f5c68f2a'])[i%4];
    g.beginPath();g.ellipse(x,y,a*.49,a,.39*R()-.21,0,6.29);g.fill()
   }
   grain(g,w,h,36,R)
  }),{shadow:false})
 }
}
function meadow(put){
 // The 10 m land-cover raster has built-up cells across the drains and
 // between the roof lines. Correct only the photographed parcels, under
 // the water (-.009) and its bedding (-.021), over groundMix (-.065).
 const R=seeded(91838);
 for(const [u0,u1,v0,v1]of [[5.1,245.28,-66.78,5.31],[5.1,243.12,5.31,234.86],[8.13,240.66,234.86,255.39]]){
  const n=Math.ceil((u1-u0)/53),m=Math.ceil((v1-v0)/53);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const dw=(u1-u0)/n,dh=(v1-v0)/m;
   const u=u0+i*dw,v=v0+j*dh,q=fieldAt(u+dw*.5,v+dh*.5);
   put(q,near=>{
    if(near)return;
    const point=(i,j)=>{
     const p=fieldAt(u+i*dw/5,v+j*dh/5);
     return [p.x,-.039,p.z]
    };
    for(let a=0;a<5;a++)for(let b=0;b<5;b++){
     const p=[point(a,b+1),point(a+1,b+1),point(a+1,b),point(a,b)];
     const col=p.map(([x,,z])=>{
      const u=Math.sin(x*.466+z*.11)+Math.cos(z*.326-x*.063)+Math.sin(x*.051+z*.079);
      return u<-.84?'#d4c8ab':u<.47?'#e8dbbd':u<1.22?'#dfdaa6':'#f2ecc6'
     });
     quad(p,col,'chMeadow',p.flatMap(([x,,z])=>[(x+.18*z)/5.6,(.18*x-z)/5.6]),[0,1,0])
    }
   })
  }
 }
 // The thin green plots between the roof row and the road have mostly
 // bare centres. Preserve the short paths across them instead of putting
 // one long impermeable hedge on the street.
 for(const [u,w,v,d]of [[20.66,5.07,-4.54,3.46],[30.87,5.44,-6.73,5.23],
  [43.1,3.76,-7.46,5.97],[52.84,5.23,-5.36,4.27],[84.82,5.72,-7.01,5.74],
  [91.62,5.53,-6.46,4.12],[117.72,4.34,-5.5,4.79],[141.85,3.77,-4.72,3.56],
  [150.07,5.21,-5.41,3.62],[171.67,4.77,-5.72,4.01],[187.07,4.24,-5.42,3.79],
  [200.16,8.21,-6.84,5.09],[224.17,8.47,-5.99,4.79],[234.96,5.21,5.47,3.88]]){
  const p=fieldAt(u,v),seed=R()*2147483647;
  put(p,near=>{
   const r=seeded(seed|0),n=Math.max(3,Math.floor(w/.86));
   if(!near)pad(p,w,d,.027,'#c4bca0','chFallow',5.64);
   for(let j=0;j<n;j++){
    const t=move(p,((j+.5)/n-.5)*w,0),height=.15+.217*r();
    if(!near)pad(t,w/n-.218,d-.21,.032,'#bca574','chFallow',2.72);
    for(let k=-d*.5+.284;k<d*.5-.11;k+=.34+r()*.282){
     const o=move(t,r()*.147-.075,k),h=height*(.85+r()*.45),angle=r()*6.28;
     if(!near){
      face(o.x,h*.43+.022,o.z,.744,h,'#d9eea7','chCrop',angle);
      continue
     }
     // The inset plots are visible from above at arm's length. A fan
     // of folded, tapered leaves reads correctly from every direction.
     const base=[o.x,.026,o.z],R=seeded((o.x*8754+o.z*7168)|0);
     for(let k=0;k<7;k++){
      const t=angle+k*2.394,c=Math.cos(t),s=Math.sin(t),width=.049+R()*.041;
      const length=(.112+.145*R())*(1-k/12),height=h*(.62+.51*R());
      const point=(z,y,x)=>[o.x+c*length*z-s*width*x,y+.033,o.z+s*length*z+c*width*x];
      const end=point(1,height*(.51+k*.079),0),mid=point(.551,height*.76,0);
      const colors=['#527030','#c1d49c','#f4eeb9','#91ba68'];
      for(const a of [-1,1]){
       const flank=point(.568,height*.606,a);
       const pts=a>0?[base,flank,end,mid]:[base,mid,end,flank];
       quad(pts,colors,'chBed',pts.flatMap(([x,,z])=>[x*1.04,z*1.01]),[0,1,0])
      }
     }
    }
   }
  })
 }
}
export function initFields(put,{pin,clean,tuft}){
 paint();meadow(put);
 // A crumbling, narrow margin, interrupted by short driveway slabs.
 for(let s of [-1,1])for(let j=0;j<8;j++){
  const p=fieldAt(3.64+(j+.5)*30.23,s*2.315);
  put(p,near=>{
   const R=seeded(59032+j+29*s);
   if(!near){
    pad(move(p,0,s*.82),30.243,1.74,.0162,'#e2dabc','chDust',5.37);
    // The near edge wanders with the worn shoulder. Keep the same
    // world-space UVs across cells so the strip never has panel seams.
    const pt=(i,z)=>{const a=move(p,30.23*(i/32-.5),s*z);return [a.x,.0182,a.z]};
    const tip=t=>.82+.27*Math.sin(t*.73)+.245*Math.sin(t*2.61)+.19*Math.sin(t*.22);
    for(let i=0;i<32;i++){
     const k=j*32+i,ring=[pt(i,tip(k)),pt(i+1,tip(k+1)),pt(i+1,2.239),pt(i,2.239)];
     if(s>0)ring.reverse();
     quad(ring,'#f9f1c4','chMeadow',ring.flatMap(([x,,z])=>[x/3.68,-z/3.68]),[0,1,0])
    }
   }
   for(let i=0;i<38;i++){
    const z=.69+R()*1.386,x=-14.95+.79*i+.38*R();
    const f=move(p,x,s*z),w=.79+R()*.798,h=.136+R()*.27;
    const occupied=s<0&&fieldRoofs.some(b=>b.v<0&&b.v>-17.1&&Math.abs(b.u-(3.64+(j+.5)*30.23+x))<b.W*.5-.87);
    if(occupied||R()>.88)continue;
    if(near)tuft(f,w,h,.157,i%5?'#dfe7b3':'#e9d998','chVerge',i*9+j*45);
    else if(i%3===0)face(f.x,h*.368,f.z,w,h,'#e4e4b9','chVerge',.037)
   }
  })
 }
 // Shallow extensions to the near row of houses only. No private rooms.
 for(const b of fieldRoofs.filter(q=>q.v<0&&q.v>-17.1)){
  const z=b.v+b.D*.5-.168,d=-z-2.295;
  const p=fieldAt(b.u,z+d*.5);
  put(p,near=>{
   const n=Math.max(2,Math.round(b.W/3.76)),t=(Math.floor(n*.38)+.5-n*.5)*b.W/n;
   if(near){
    const R=seeded(b.i*9);
    for(let j=0;j<26;j++){
     const x=(j%2?1:-1)*(b.W*.5-.29-R()*.67),z=(R()-.5)*d;
     tuft(move(p,x,z),.88+R()*.5,.14+R()*.176,R(),'#d0d59c','chVerge',b.i+j)
    }
    return
   }
   pad(p,b.W-.72,d,.021,b.i%2?'#eee7d8':'#d9d2bf','chDust',5.27);
   pad(move(p,t,0),1.858,d,.036,'#eee7d9','laneSlab',6.15);
   for(const sign of [-1,1]){
    const q=move(p,sign*(b.W*.5-.47),0);
    pad(q,.647,d,.024,'#dddbac','chMeadow',2.36)
   }
  })
 }
 // Each strip has its own orientation, earthen boundaries and central
 // furrows. Only the closer strips need full plants at eye height.
 for(const [j,[u0,u1,v0,v1,type,c,step]]of fieldPlot.entries()){
  const a=fieldAt((u0+u1)*.5,(v0+v1)*.5),w=u1-u0,d=v1-v0;
  put(a,near=>{
   const R=seeded(91493+j*152);
   if(!near){
    pad(a,w+.23,d+.19,.009,'#d3ba9b','chDust',3.69);
    pad(a,w-.53,d-.62,.014,c,type?'chFurrow':'chFallow',step*6.77);
    for(let s of [-1,1]){
     pad(move(a,s*(w*.5-.14),0),.28,d,.019,'#cbc494','chBed',1.66);
     pad(move(a,0,s*(d*.5-.18)),w,.39,.018,'#c9cc91','chBed',1.66)
    }
   }
   for(let x=-w*.5+.25;x<w*.5;x+=2.156+R()*1.669){
    const q=move(a,x,-d*.5+.211),t=.213+R()*.289;
    if(!near)face(q.x,t*.41,q.z,3.264,t,'#cac997','chVerge',.128);
    else tuft(q,2.931,t,.11,'#dbd5a3','chVerge',j*60+x*39)
   }
   if(type!==2&&!(type===1&&v0<10))return;
   const n=Math.floor(d/step);
   for(let i=0;i<n;i++){
    const v=(i+.5)*d/n-d*.5;
    if(!near&&i%2===0)pad(move(a,0,v),w-.91,.72,.025,'#d9d9a3','chBed',2.35);
    for(let u=-w*.5+1.43;u<w*.5-.5;u+=2.138){
     const q=move(a,u+R()*.185,v+R()*.246),h=.27+R()*.187;
     if(near)face(q.x,h*.411,q.z,3.063,h,'#c4d495','chCrop',R()*.338-.181);
     else if(i%3===0)face(q.x,h*.43,q.z,3.291,h,'#bfcd86','chCrop',.018)
    }
   }
  })
 }
 // Two parallel drains and a transverse one. Bank tufts follow the
 // exact water polyline; no hedge or street railing on these fields.
 for(const [id,[,width,line]]of fieldDrains.entries())for(let j=1;j<line.length;j++){
  const [x,z]=line[j-1],[X,Z]=line[j],a=Math.atan2(Z-z,X-x),D=Math.hypot(Z-z,X-x);
  const r=seeded(6375+id*199+j*499);
  // Keep the very ends of the drains soft without covering the road,
  // stretching the water collider or extending the ditch into a yard.
  for(const s of [-1,1]){
   if(s<0?j!==1:j!==line.length-1)continue;
   const p={x:s<0?x:X,z:s<0?z:Z,a};
   put(p,near=>{
    const R=seeded(37944+id*31+s);
    if(!near)pad(move(p,.647*s,0),1.47,width+1.956,-.003,'#eee5bf','chMeadow',2.9);
    for(let n=-width*.56;n<width*.56;n+=.338+.387*R()){
     const d=.184+R()*.72,q=move(p,s*d,n),h=.236+R()*.678;
     if(near)tuft(q,1.64,h,-a+1.54,'#e5e2a7','chVerge',q.z*23+q.x*43);
     else face(q.x,h*.41,q.z,1.411,h,'#dce5ab','chVerge',-a+1.57)
    }
   })
  }
  for(const s of [-1,1]){
   const o=move({x:(X+x)*.5,z:(Z+z)*.5,a},0,s*(width*.5+1.08));
   put(o,near=>{
    if(!near)pad(o,D+.231,1.98,.008,'#d7d2a8','chBed',3.19);
    const R=seeded(516+s*86+j*35);
    for(let u=-D*.5+.332;u<D*.5;u+=.996+1.445*R()){
     const p=move(o,u,s*(.96*R()-.78)),h=.26+.41*R(),w=2.13+R()*1.533;
     if(near)tuft(p,w,h,-a,'#cad89b','chVerge',j*3971+u*561);
     else face(p.x,h*.415,p.z,w,h,'#becf9e','chVerge',-a+R()*.316)
    }
   })
  }
 }
 // Aerial foliage masses only: crown shapes and heights are estimates.
 const R=seeded(641875);
 for(const [u0,u1,v0,v1,step]of groves){
  for(let u=u0+.6;u<u1;u+=step)for(let v=v0+.79;v<v1;v+=step*.806){
   const q=fieldAt(u+R()*2.21,v+R()*2.46);
   if(!clean(q,.674))continue;
   const h=5.86+R()*4.74,r=h*(.29+R()*.153),a=R()*PI,c=['#b9d091','#ccdb9f','#b6c589','#aec58a'][Math.floor(R()*4)];
   pin(q,.159,'shelterbelt');
   put(q,near=>{if(!near)livingTree(q.x,q.z,h,r,a,c,'setback',.013,false)})
  }
 }
}
