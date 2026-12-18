// The sharp distinctions between agricultural land, workshops, high slabs,
// an athletics ground and the low tiled quarter come from the aerial review.
// A 2022 ground view at Chunliu provides the bracket shape of the lamps and
// the supported saplings. Doors, glazing and planting distances are artistic.
import {PI,TAU,seeded,slope} from './layout.js';
import {face,plane,quad,beam,post,ring,shade} from './gfx.js';
import {livingTree} from './foliage.js';
import {planar,parked} from './streetLife.js';
import {lamp} from './urbanPaint.js';
import {initKerbs,pavementHeight} from './kerbs.js';
import {flareWidth} from './servicePlan.js';
import {bin,register,wet,onRoad,siteAt,streets,rivers,touchesOutline,project} from './town.js';
import {bxAt,bxMove,bxRect,northLinksBlocks,northLinksSpans,northLinksStripes,northLinksT} from './northLinksPlan.js';
import {marshPaint,sedge} from './blueHours.js';
const both=[-1,1],ivory='#dedbd0',edge='#898982';
const frame=(o,y=0)=>planar(o.x,o.z,-o.a,y);
const patch=(o,w,d,y,c,m='base',u=0)=>plane(o.x,y,o.z,w,d,c,m,u,o.a);
function solid(o,w,d,h,tag){
 const b={...bxRect(o,w,d,h),bxFixture:tag};
 register('buildings',b,o.x,o.z,b.w*.5+1.52,b.d*.5+1.52)
}
function pin(o,r,tag){register('trees',{x:o.x,z:o.z,r,bxFixture:tag},o.x,o.z,r+1.52,r+1.52)}
function clear(o,r){
 const {x,z}=o,g=bin(x,z);
 if(siteAt(x,z,r)||wet(x,z,r)||onRoad(x,z,r))return false;
 if(g.trees.some(p=>(p.x-x)**2+(p.z-z)**2<(r+p.r+.29)**2))return false;
 return !g.buildings.some(p=>Math.abs(p.x-x)<p.w*.5+r&&Math.abs(p.z-z)<p.d*.5+r&&(!p.outline||touchesOutline(x,z,r,p.outline)))
}
const shellColors=['#efdfc8','#dfd2ba','#eee8dc','#d9d4ca','#efe8d8','#d6d5cc'];
function slab(b,detail){
 const {W:w,D:d,h,i,k,type}=b,{P,B}=frame(b),high=type==='slab',school=type==='court',hall=type==='plinth';
 const c=school?'#dbbfa0':hall?'#cec6b6':shellColors[(i+b.variant)%6];
 const floors=Math.max(2,Math.round(h/(school?3.9:hall?4.28:3.028)));
 if(detail){
  patch(b,w+5.13,d+5.36,.059,'#fff','lowAO');
  for(const s of both){
   B(s*(w*.5-.09),h*.5,d*.5+.14,.26,h,.354,'#ece4d7');
   B(0,1.1,s*(d*.5+.079),w,.17,.163,'#aa9e88');
   if(high&&b.variant!==1)for(let j=1;j<floors;j+=3)B(0,h*j/floors+.07,s*(d*.5+.061),w,.097,.153,'#a19176');
  }
  return
 }
 const accent=school?'#955f48':hall?'#7c7468':['#a18868','#928373','#906646'][b.variant];
 // Existing six-by-six facade materials carry their own night lighting.
 // End bays use a narrow stair panel rather than full-width living rooms.
 function panel(u0,v0,u1,v1,f,m,color){
  const n=Math.max(1,Math.round(Math.hypot(u1-u0,v1-v0)/(m===5?2.83:hall?4.13:3.46)));
  const U=(i%6)/6,V=(i%5)/6,X=U+n/6,Y=V+f/6;
  quad([P(u0,-.07,v0),P(u1,-.07,v1),P(u1,h,v1),P(u0,h,v0)],color,'tenement'+m,[U,V,X,V,X,Y,U,Y])
 }
 for(const s of both){
  const W=s*w*.5,D=s*d*.5;
  panel(-W,D,W,D,floors,hall?2:school?4:s>0?1:0,c);
  panel(W,D,W,-D,floors,hall?2:5,shade(c,.955));
  B(W+s*.075,h*.5,0,.156,h,Math.min(d*.57,3.01),accent,'solid');
  B(W+s*.169,h*.5,0,.043,h,1.251,shade(accent,.792));
  const n=Math.max(1,Math.round(w/(high?12.33:16.39)));
  for(let j=0;j<n;j++){
   let u=w*((j+.5)/n-.5);
   B(u,h*.5,D+s*.117,.52,h,.24,accent,'solid');
   B(u,h*.5,D+s*.249,.336,h,.04,shade(accent,.759));
   if(high){
    B(u,h-.21,D+s*.312,3.22,1.245,.711,ivory,'solid',true);
    B(u,h+.523,D+s*.322,3.5,.17,.894,edge,'solid',true)
   }
  }
  B(0,h-.712,D+s*.14,w+.187,.326,.38,accent,'solid',true)
 }
 B(0,h,0,w+.327,.212,d+.386,school?'#575a60':'#b5ac9b','solid',true);
 if(high){
  const count=Math.max(1,Math.floor(w/20));
  for(let j=0;j<count;j++){
   const u=w*((j+.5)/count-.5);
   B(u,h+1.099,-d*.173,5.42,2.22,5.961,'#cec2ac','solid');
   B(u,h+2.38,-d*.173,5.78,.291,6.22,ivory,'solid',true)
  }
 }else if(school&&b.hip)roof(b,h+.14,'#60616a',2.58);
 if(hall){
  B(0,3.317,d*.5+.386,w+.123,.292,1.43,'#7d7b76','solid',true);
  B(0,3.488,d*.5+1.022,w+.126,.069,.194,ivory)
 }
}
function roof(b,h,c,H){
 const {W,D}=b,{P,L}=frame(b),large=W>D,w=W*.5+.238,d=D*.5+.238;
 for(const s of both){
  const g=(u,v,y)=>P(u*s*w,y,v*s*d);
  const p=large?[g(-1,1,h),g(1,1,h),g(1,0,h+H),g(-1,0,h+H)]:[g(1,1,h),g(1,-1,h),g(0,-1,h+H),g(0,1,h+H)];
  quad(p,c,'roofTin',[0,0,W/3.7,0,W/3.7,D/4.61,0,D/4.61]);
  quad(large?[g(1,1,h),g(1,-1,h),g(1,0,h+H)]:[g(-1,1,h),g(1,1,h),g(0,1,h+H)],'#c6b9a4','two')
 }
 if(large)L(-w,h+H,0,w,h+H,0,.083,shade(c,1.12));
 else L(0,h+H,-d,0,h+H,d,.084,shade(c,1.12))
}
function low(b,detail){
 const {W:w,D:d,h,i,type,paint,style}=b,{P,B,L,F}=frame(b),shed=type==='shed',small=style===2;
 const count=Math.max(2,Math.round(w/(small?4.53:shed?6.33:3.68))),unit=w/count;
 if(detail){
  patch(b,w+3.24,d+3.62,.052,'#fff','lowAO');
  if(!small)for(let s of both){
   L(s*(w*.5-.325),.16,d*.5+.112,s*(w*.5-.325),h,d*.5+.112,.056,'#a9acaa');
   B(0,h-.052,s*(d*.5+.289),w+.53,.129,.217,'#837b71');
   F(0,.523,s*(d*.5+.202),w,1.068,'#e7dcc7','wallFoot',s<0?PI:0);
   if(!shed){
    const n=Math.max(1,Math.floor(d/4.41));
    for(let j=0;j<n;j++)for(const y of [1.773,h-1.63]){
     const v=(j+.5-n*.5)*d/n;
     if(y>2&&h<5.74||j===0&&y<2)continue;
     F(s*(w*.5+.017),y,v,1.27,1.145,'#98a4a6','screenGlass',s*PI/2);
     B(s*(w*.5+.108),y-.606,v,.237,.094,1.469,ivory)
    }
   }
  }
  if(!small)for(let j=0;j<count;j++){
   const u=(j+.5-count*.5)*unit,y=h-(shed?1.13:1.74);
   if(shed&&j%4===1){
    const H=Math.min(4.56,h-.8),width=unit*.816;
    F(u,H*.5,d*.5+.188,width,H-.085,'#a6adaa','roofTin');
    B(u,.08,d*.5+.327,width+.12,.136,.614,'#85857c');
   }
   if(h>5.6){
    B(u,y-(shed?.553:.889),d*.5+.091,unit*.695,.096,.218,'#d6d4c8');
    B(u,y,d*.5+.121,.051,shed?1.032:1.704,.063,ivory);
    if(!shed)B(u,y+.483,d*.5+.114,unit*.663,.046,.061,ivory);
   }
   if(shed)continue;
   if(j===1){
    F(u,1.32,d*.5+.188,unit*.514,2.398,'#677771','screenGlass');
    B(u,1.329,d*.5+.201,.074,2.453,.081,'#5d6158');
    B(u,.058,d*.5+.284,unit*.68,.146,.565,'#bdb7a1');
   }else{
    B(u,1.123,d*.5+.093,unit*.63,.109,.197,'#c8c5b4');
    B(u,1.794,d*.5+.061,.051,1.284,.062,ivory)
   }
  }
  return
 }
 const c=shed?(small?'#b4bab7':i%2?'#c1c0b6':'#b3b7b0'):i%2?'#e8d9bf':'#d4c7b8';
 B(0,h*.5-.028,0,w,h+.056,d,c,'solid');
 const n=style===1?Math.max(2,Math.round(d/9.1)):1;
 for(let j=0;j<n;j++){
  const t=d/n,M={...bxMove(b,0,(j+.5-n*.5)*t),W:w,D:t-.083};
  roof(M,h+.008,j%2?shade(paint,.948):paint,small?.412:n>1?1.83:Math.min(w,d)*.134)
 }
 for(let j=0;j<count;j++){
  const u=(j+.5-count*.5)*unit;
  if(shed&&j%4===1||!shed&&j===1){
   const H=small?2.56:shed?Math.min(4.56,h-.8):2.59;
   B(u,H/2,d*.5+.082,unit*(shed?.83:.59),H,.194,shed?'#747e7b':'#5b5043','solid');
   B(u,H+.15,d*.5+.28,unit*.99,.167,.789,edge,'solid',true)
  }
  if(!small&&h>5.6)F(u,h-(shed?1.13:1.74),d*.5+.074,unit*.661,shed?1.01:1.7,'#9bb2c1','screenGlass');
  if(!shed&&j!==1)F(u,1.796,d*.5+.018,unit*.602,1.256,'#9fafa9','screenGlass');
  if(!small){
   if(!shed&&j%3!==1)F(u,1.694,-d*.5-.031,unit*.49,1.217,'#8e9a9a','screenGlass',PI);
   if(h>5.6)F(u,h-(shed?1.13:1.71),-d*.5-.041,unit*(shed?.581:.537),shed?.901:1.419,'#909f9e','screenGlass',PI)
  }
  if(shed)B(u-unit*.5,h*.5,d*.5+.06,.13,h,.144,'#9b9a91')
 }
 for(const s of both)B(0,.24,s*(d*.5+.092),w,.473,.183,'#988d81');
 if(n>1)for(let j=0;j<n;j++)for(const s of both)F(w*.5*s,h-1.82,d*((j+.5)/n-.5),d/n*.78,1.627,'#a5aeb3','screenGlass',PI/2*s)
}
function doubleArm(o,base,side,detail){
 const {P,B,L}=frame(o,base),iron='#363d3e';
 if(detail){
  B(0,.45,0,.226,.798,.227,'#404649');
  for(let j of [0,.061])B(0,.113+j,0,.334,.055,.329,'#727575');
  return
 }
 beam(P(0,-.067,0),P(0,10.96,0),.108,.059,iron,'solid',8);
 for(let k of both){
  const h=k===1?10.246:8.342,v=-side*k,f=k===1?1:.874;
  const knots=[[-.288,.032],[.224,.002],[.533,.072],[.955,.261],[1.589,.595],[2.012,.724],[2.529,.736]];
  for(let j=1;j<knots.length;j++){
   const [a,b]=knots[j-1],[x,y]=knots[j];
   L(0,h+b,v*a*f,0,h+y,v*x*f,.048-j*.0011,iron,'fine',5)
  }
  B(0,h+.747,v*2.531*f,.241,.104,.68,iron,'fine',true);
  B(0,h+.68,v*2.565*f,.209,.047,.573,'#fff6db','litDecor',true)
 }
 patch(bxMove(o,0,-side*2.51),14,13,.098,'#fff','lightCone')
}
// Ease the crown into the actual apron heights. A flat bank followed by the
// old 61 mm instant step was visible as a camera kick on every short span.
const blend=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function deck({L,lo},t){
 if(t<0)return .043*blend((lo+t-9.35)/1.076);
 if(t>L)return .026*blend((L+5.025-t)/1.085);
 const f=t/L;
 return .043-.017*blend(f)+.2075*Math.sin(PI*f)**2
}
function bridge(s,put){
 const {p,q,width:w,L,c,s:st,start,lo,hi}=s;
 const mid=bxMove(p,0,L*.5);
 const ground=bxMove(start,0,(9.35+hi+5.025)*.5);
 slope(ground.x,ground.z,w+2.51,hi+5.025-9.35+1.13,(x,z)=>{
  const u=x-p.x,v=z-p.z,t=v*c-u*st;
  return Math.abs(u*c+v*st)<=w*.5+.052?deck(s,t):0
 });
 for(const k of both)solid(bxMove(mid,k*(w/2-.113)),.228,L+.12,1.22,'handrail');
 put(mid,detail=>{
  const {P}=frame(p),n=Math.ceil(L/2.614),W=w*.5;
  const pt=(x,t,y=0)=>P(x,deck(s,t)+y,t),d=s.kind==='works'||s.kind==='village';
  if(!detail){
   const a=10.426,h=lo-a,opening=w*.5+(s.kind==='fork'?3.47:1.69);
   const at=(x,t)=>frame(start).P(x,.043,t);
   // Equal world-space texel density on both halves of the flared apron.
   const w0=(opening-W)/4,w1=(opening+W)/4;
   quad([at(-W,lo+.072),at(W,lo+.072),at(opening,a),at(-opening,a)],'#cfc9bb','walk',[w0,0,w1,0,opening/2,h/4,0,h/4]);
   if(s.kind==='fork'){
    for(let j=-5;j<=5;j++)patch(bxMove(start,j*.797,9.74),.422,3.269,.069,'#eeeee9','linePaint');
    for(let k of both)patch(bxMove(start,k*4.875,9.74),.207,3.269,.07,'#eeeee9','linePaint');
   }
   // The south landings taper back to the width of the onward path. A
   // rectangular patch here made the dirt shoulder start on top of paving.
   const trail=southPaths[s.kind],W1=trail?trail[1]*.5:w*.5+.091;
   const [U,V]=[(W-W1)/3.6,(W+W1)/3.6],end=4.198;
   quad([pt(-W1,L+end),pt(W1,L+end),pt(W,L),pt(-W,L)],'#cac4b6',trail?'laneSlab':'walk',[U,0,V,0,2*W/3.6,end/3.6,0,end/3.6]);
  }
  for(let j=0;j<n;j++){
   const a=L*j/n,b=L*(j+1)/n;
   // Two shorter faces between successive posts follow the collision curve
   // without placing twice as many posts in the player's field of vision.
   if(!detail)for(let k=0;k<2;k++){
    const A=k?(a+b)*.5:a,B=k?b:(a+b)*.5;
    quad([pt(-W,B),pt(W,B),pt(W,A),pt(-W,A)],d?'#b2ada0':'#d0cabe','slate',[0,B/3.8,w/3.8,B/3.8,w/3.8,A/3.8,0,A/3.8])
   }
   for(const k of both){
    const X=k*(W-.113);
    if(!detail){
     quad([pt(W*k,a,-.37),pt(W*k,b,-.37),pt(W*k,b,.096),pt(W*k,a,.096)],'#918e81','two');
     for(const y of [.278,1.059])beam(pt(X,a,y),pt(X,b,y),.064,.064,d?edge:ivory,'solid',5);
     for(const t of j===n-1?[a,b]:[a]){
      const [x,y,z]=pt(X,t);
      post(x,z,y,1.15,d?.091:.127,d?'#a4a499':'#dad9ce','solid',5);
      post(x,z,y+1.11,.059,d?.107:.146,'#c9c9bb','solid',5)
     }
    }else{
     for(let g=1;g<9;g++){
      const t=a+(b-a)*g/9;
      beam(pt(X,t,.269),pt(X,t,1.032),.026,.026,d?'#707675':'#bdc3be','fine',4)
     }
     beam(pt(X,a,.833),pt(X,b,.833),.031,.031,d?edge:'#b2b7b2','fine',5)
    }
   }
  }
 })
}
// Vehicle bridges already have visible stonework in canals.js. Reproduce
// only its collision here, from the very same crossing and parapet formula.
function motorRails(){
 for(const i of [286,1271,1272,1279,302,328,350,351,375,392,420,856,539,541]){
  const e=streets[i];
  for(const river of rivers){
   if(Math.abs(e.u*river.u+e.v*river.v)>.745)continue;
   const det=e.u*river.v-e.v*river.u;
   if(Math.abs(det)<.001)continue;
   const x=river.a.x-e.a.x,z=river.a.z-e.a.z,t=(x*river.v-z*river.u)/det,u=(x*e.v-z*e.u)/det;
   if(t<0||t>e.L||u<0||u>river.L)continue;
   const centre=e.point(t);
   if(centre.z> -1325||centre.z< -1475)continue;
   const L=river.w/Math.abs(det)+3.8;
   for(const k of both){
    const o={...e.point(t,k*(e.w/2+e.profile.sidewalk-.164)),a:e.angle};
    solid(o,L+.348,.34,1.296,'roadRail')
   }
  }
 }
}
function field(o){
 const r=49.3,l=39.4,c='#f0e2cf',W=79.8,D=108.4;
 const bar=(x,z,w,d,y=.066,color=c,m='base',u=0)=>patch(bxMove(o,x,z),w,d,y,color,m,u);
 bar(0,0,106.4,183.5,.027,'#c36549','base');
 for(let k=0;k<16;k++)bar(0,(k-7.5)*D/16,W,D/16+.003,.059,k%2?'#6a995d':'#548550','grass',4.9);
 for(let k of both){
  for(let j=0;j<=7;j++){
   let R=r-1.04*j,v=bxMove(o,0,k*l),a=(k<0?.5:-.5)*PI-o.a;
   ring(v.x,.052,v.z,R+.049,R+.049,R-.049,R-.049,'#f6d8b8','base',a,a+PI,56);
   bar(k*R,0,.097,l*2,.052,'#f3d4b0')
  }
  bar(k*W/2,0,.124,D);bar(0,k*D/2,W,.124);
  for(const [w,d]of [[39.2,16.5],[18.44,5.5]]){
   bar(0,(D/2-d)*k,w,.123);
   for(let s of both)bar(w/2*s,(D-d)*.5*k,.116,d)
  }
 }
 bar(0,0,W,.137);ring(o.x,.067,o.z,9.22,9.22,9.08,9.08,c,'base',0,TAU,48);
 for(let k=0;k<5;k++){
  let z=(k-2)*31.34;
  bar(62.36,z,16.81,31.34,.029,'#bf7054');
  bar(62.36,z,15.3,28.55,.055,'#417d70');
  bar(62.36,z,15.19,.083);
  for(let s of both){bar(62.36+7.48*s,z,.078,28.08);bar(62.36,z+13.93*s,15,.08)}
 }
}
// [last readable path station from road centreline, path width, hard lane].
// The lane behind the two tiled clusters is pale and connects to a short
// path parallel to the water. The service bridges west of Malu open on soil.
const southPaths={works:[103,1.82,false],fork:[191,2.71,true],rows:[139,3.49,true],village:[96,3.04,true]};
function drawSouthPaths(put){
 for(const {kind,start,hi}of northLinksSpans){
  const path=southPaths[kind];if(!path)continue;
  const [b,w,hard]=path,a=hi+4.19;
  // Keep a consistent local frame. bxAt(x,midStation) is NOT the centre of
  // a segment leaving a skew bridge; it translated some lanes by over 2 m.
  const m=bxMove(start,0,(a+b)*.5),rows=kind==='rows',village=kind==='village';
  const wind=seeded(Math.round(4519+start.x));
  const tufts=[];
  for(const k of both)for(let t=a+.79;t<b-1.1;t+=.61+wind()*1.28){
   if(wind()<.17||rows&&t<44||village&&t<38)continue;
   const p=bxMove(start,k*(w*.5+.39+wind()*1.51),t);
   tufts.push([p,.274+.374*wind(),wind()*PI,wind()>.5?'#eef4d8':'#ece4bf'])
  }
  put(m,d=>{
   if(d){
    for(const [p,H,A,c]of tufts)sedge(p.x,p.z,H,0,.006,A,c);
    return
   }
   if(rows||village){
    const L=rows?93.8:39.7;
    patch(bxMove(start,rows?-21.32:-3.63,hi+2.41),L,rows?3.48:2.76,.021,'#dedbcf','laneSlab',6.54)
   }
   patch(m,w+5.61,b-a,.0062,'#b1ad80','grass',6.52);
   patch(m,w+.638,b-a,.0114,'#c8c4a5','roughTrack',5.186);
   patch(m,w,b-a,.018,hard?'#dfddcf':'#c8b897',hard?'laneSlab':'roughTrack',hard?7.428:3.84);
   if(!hard)for(const k of both)patch(bxMove(m,w*.295*k),w*.139,b-a,.0208,'#d5c4a4','roughTrack',3.68)
  })
 }
}
// Outline groups are transcribed between streets, drainage lines and the
// footpath seen in the overhead review. The fine furrows are a material
// treatment, not survey data or cadastral boundaries. Keep all cuts and
// planting within their group, clear of both sides of every crossing.
function smallholdings(put,tree){
 const r=seeded(1995368);
 // The old land-cover raster classifies the entire former settlement as
 // paving. Cover it with the observed fallow land, earth and cultivation
 // before cutting in the narrow lanes. Leave the river and towpath clear.
 for(const [x,X,v,V,col] of [
  [2049,2409,35.86,181,'#b3ae88'],[2891,3067,33.96,86.81,'#b2af8a'],
  [3104,3382,30.19,87.51,'#9caa72'],[3167,3362,87.51,151,'#aba974']
 ]){
  const o=bxAt((x+X)/2,(v+V)/2);
  put(o,d=>{if(!d)patch(o,(X-x)/Math.cos(o.a),V-v,-.0324,col,'grass',6.78)})
 }
 const bed=(l,h,a,b,group)=>{
  const centre=bxAt((l+h)*.5,(a+b)*.5),w=h-l,d=b-a,rnd=seeded(4515+Math.floor(l*1773+Math.abs(a)*193));
  const seed=~~(rnd()*5),green=['#a1b073','#bcc480','#a3af6a','#919e64','#aab67e'];
  put(centre,detail=>{
   if(!detail){
    const bare=group===1;
    patch(centre,w,d,-.014,'#b2a180','roughTrack',6.14);
    const N=Math.max(1,Math.round(w/(group===2?39:27))),step=w/N;
    for(let i=0;i<N;i++){
     const n=group===2?1:Math.max(1,Math.round(d/(16+(seed+i*7)%12))),size=d/n;
     for(let j=0;j<n;j++){
      const o=bxMove(centre,step*(i+.5-N*.5),size*(j+.5-n*.5));
      const k=(i*17+j*11+seed+Math.floor(l*.79))%17;
      const grass=group===2||!bare&&k%4>0,shade0=bare?k%3?'#a49376':'#988e6a':green[k%5];
      const m=grass?'grainRows':bare&&k%3?'grass':'roughTrack';
      const color=grass?shade(shade0,.963+.036*(k%5)):shade('#b29d81',.779+(k%7)*.044);
      patch(o,step-.79,size-.643,.0022,color,m,grass?6.54+(k%4)*.709:5.49)
     }
    }
    return
   }
   // Vary the crest of the first few rows, without blanketing the view
   // with translucent geometry or adding collisions across tilled beds.
   const s=a<0?-1:1,rows=Math.min(4,Math.floor((d-2)/2.8));
   for(let i=0;i<rows;i++)for(let u=2.11;u<w-1.34;u+=3.41){
    const k=(Math.round(4*u+Math.abs(l))+31*i)%13;
    if(k%6===0)continue;
    const v=(-d*.5+.83+2.7*i+.122*Math.sin(u*.985+i))*s;
    const p=bxMove(centre,u-w*.5,v),H=(group===1?.313:.187)+.023*k;
    if(Math.abs(l+u-2227.91)<4.49||Math.abs(l+u-2353.54)<5.18)continue;
    for(let j=-1;j<=1;j++){
     const a=bxMove(p,j*.94+.27*Math.sin(k),.31*Math.sin(u+j));
     sedge(a.x,a.z,H*(1.37+.22*Math.sin(2*k+i+j)),0,0,u*.58+j,'#e3ecc5')
    }
   }
  })
 };
 for(const p of [
  [255,359,-158,-12,1],[363,548,-161,-12,2],[653,845,-155,-13,0],
  [256,548,44.9,152,0],[256,548,154.5,244,0],[590,849,45,156,0],[590,849,158,241,0],
  [256,548,270,366,0],[256,548,368,474,0],[590,851,271,370,0],[590,851,371,463,0],
  [2049,2101,41.2,142,0],[2103,2149,46,147,1],[2150,2221,41.7,122.4,0],
  [2224,2316,53,151.35,1],[2318,2349.8,44.6,164,0],[2358,2409,41.52,177,1],
  [2280,2354,-85,-12,0],[2357,2409,-85,-11,1],
  [3203,3295,63.8,123.31,1],[3298,3327,65.95,122.6,0],[3339,3367,67.85,125.9,0],
  [3025,3049,82,118,0],[2988,3015,84,105.74,1],
  [4109,4184,-69,-20,0],[4185,4243,-111,-20,0],[4246,4303,-161,-20,0],
  [4313,4373,-163,-20,0],[4374,4434,-65,-20,1],[4446,4496,-176,-20,0],
  [4506,4561,-76,-20,0],[4572,4602,-171,-20,0],[4604,4623,-176,-57,1],
  [4633,4692,-167,-20,0],[4697,4751,-176,-70,0],[4700,4747,-67,-20,1]
 ])bed(...p);
 drawSouthPaths(put);
 // Darker, taller scrub in two uncultivated patches. Sedge tufts share the
 // park's wind and seasonal colour, and never create a wall across a path.
 const band=(x,X,a,b,n)=>{
  const o=bxAt((x+X)*.5,(a+b)*.5);
  put(o,d=>{
   const g=seeded(Math.floor(x*23.77+a)*11);
   for(let k=0;k<n;k++){
    const U=x+g()*(X-x),V=a+g()*(b-a),s=g(),p=bxAt(U,V);
    if((k%4>0)!==d)continue;
    const size=.477+Math.abs(Math.sin(U*.24)+Math.cos(V*.365))*.479+.3*s;
    sedge(p.x,p.z,size,s>.93?2:0,.002,k*1.067,s>.5?'#dcdfbf':'#c2c8a1')
   }
  })
 };
 band(2232.5,2312,57,138,398);band(2360,2401,55,139,209);
 band(3053,3071,39,80,81);band(3343,3355,35.3,46,29);
 for(const [x,v,h,w]of [[2223,44.2,4.49,1.81],[2223.4,56,5.67,2.24],[2231.87,60.63,4.77,1.99],
  [2347.4,50.94,5.58,2.46],[2357.63,74.23,4.573,1.85],[2346.9,102.36,5.11,2.35],
  [3025.94,68.73,4.74,2.37],[3051.9,76.74,4.27,1.89],[3324.93,42.5,5.04,2.29],
  [3345.71,40.03,5.38,2.55],[3342.5,56.27,4.369,1.881],[3363.93,74.65,5.02,1.93]
 ])tree(bxAt(x,v),h,w,'back');
 for(const [x,a,b,spacing]of [[2117,57,145,8.62],[2141,108,158,8.5],[2404,45,178,7.85],
  [4195,-99,-78,8.16],[4363,-172,-89,6.38],[4406,-172,-65,8.17],[4616,-171,-59,6.59],[4707,-81,-67,7.92],
  [807.2,48.1,115.6,9.21],[3059,38.58,81,6.11],[3127,40.3,77.21,7.22],[3171,40.13,73,7.1]]){
  for(let v=a;v<b;v+=spacing+r()*1.74){
   for(const k of both)tree(bxAt(x+k*(2.47+3.37*r()),v+r()*4),5.8+r()*3.5,2.64+r()*1.317,'back');
  }
 }
 // The view across the two short bridges is open ground with vegetated
 // edges, not the continuous paved courtyard generated by the old mask.
 for(let x=2043;x<2405;x+=4.19+r()*2.59){
  if(Math.abs(x-2353.54)<8.13||Math.abs(x-2227.91)<5.93)continue;
  const p=bxAt(x,37.01+r()*1.156),H=.49+r()*.71;
  if(wet(p.x,p.z,.3)||onRoad(p.x,p.z,1))continue;
  put(p,d=>{
   for(let j=-2;j<=2;j++)if(d?j!==0:j===0){
    const q=bxMove(p,j*.96,.48*Math.cos(j+H));
    sedge(q.x,q.z,H*(1.17+j*.059),0,.002,H*3+j,'#e4e5be')
   }
  });
 }
 // An intermittent run of trees between the school setback and the canal.
 for(let x=898;x<1299;x+=6.31+r()*.94){
  if(Math.abs(x-1210)<7)continue;
  tree(bxAt(x,47.27+r()*1.66),5.6+2.15*r(),2.06+.64*r(),'back')
 }
 // Low blue roof, adjacent to but independent of the works footspan.
 // It is visibly over the water. Do not turn it into another crossing.
 const o=bxAt(2256.3,27.36),w=12.8,D=15.14;
 solid(o,w,D,4.19,'coveredChannel');
 put(o,detail=>{
  const {B,L}=frame(o);
  if(!detail){
   for(const k of both)for(const j of both)B(k*5.56,1.82,j*6.6,.447,4.07,.447,'#adb0a9','solid');
   B(0,2.16,0,w,2.17,D,'#c4c0b1','solid',true);
   roof({...o,W:w,D},3.29,'#566e91',1.19)
  }else for(const k of both)for(let j=0;j<6;j++)L(-5.92,1.52+j*.212,k*7.638,5.92,1.52+j*.212,k*7.638,.072,'#667575')
 })
}
export function initNorthLinks(entry){
 marshPaint();
 const rnd=seeded(805303),put=(o,f)=>{const cell=entry(o.x,o.z);(cell.northLinks??=[]).push(f)};
 for(const b of northLinksBlocks)put(b,d=>(b.type==='slab'||b.type==='plinth'||b.type==='court'?slab:low)(b,d));
 for(const [i,x]of northLinksStripes){
  const e=streets[i],t=project(e,x,bxAt(x).z);
  if(!e.crossings.some(u=>Math.abs(u-t)<1.4))e.crossings.push(t)
 }
 for(const i of new Set(northLinksStripes.map(([i])=>i)))initKerbs(streets[i]);
 // The general-purpose markings skip lanes and very short approaches.
 // Use the terminal apron already used by kerbs.js, not e.crossings: that
 // list would produce a second, wrong-way stop bar in the middle of the T.
 for(const [i,node]of northLinksT){
  const e=streets[i],q=e.b.i===node?1:-1,v=q===1?e.b:e.a;
  if(v.i!==node)throw Error('Check Beixing south approach E'+i);
  const t=(q===1?e.L:0)-q*(v.w*.52+3.56),m=e.point(t);
  const at=t-q*3.78,A=e.profile.lane0,B=e.profile.lane1,stop=e.point(at,q*(A+B)*.5);
  e.bxSouth={t,at,q,node};
  put(m,d=>{
   if(d)return;
   plane(m.x,.066,m.z,4.59,e.w-.69,'#f2efe6','stripes',1.048,e.angle);
   plane(stop.x,.065,stop.z,.337,B-A+.155,'#f2efe6','linePaint',0,e.angle)
  })
 }
 for(const s of northLinksSpans)bridge(s,put);
 motorRails();
 const track=bxAt(1198.34,151.63);
 put(track,d=>{if(!d)field(track)});
 // Red-brown athletics ground, two separate courtyards and north boundary.
 // The short crossing reaches the bank, NOT the athletics track's interior.
 const fence=(x,X,v)=>{
  const o=bxAt((x+X)/2,v),w=(X-x)/Math.cos(o.a);
  solid(o,w,.163,1.83,'fieldFence');
  put(o,d=>{
   const {B}=frame(o);if(d)return;
   B(0,.17,0,w,.387,.18,'#bdb4a5');
   B(0,1.893,0,w,.061,.068,'#65736c');
   face(o.x,1.09,o.z,w,1.561,'#65756c','quayRail',-o.a,Math.max(1,Math.round(w/3.3)));
   const n=Math.round(w/4.88);for(let j=0;j<=n;j++)B((j/n-.5)*w,.982,0,.096,1.931,.093,'#53675c')
  })
 };
 for(let x=887;x<1302;x+=79.51)fence(x,Math.min(x+79.51,1302),54.23);
 for(const [x,X,near,far,c] of [
  [551,647,10.53,115,'#b6ad9b'],[892,1212,10.54,122.65,'#c1beb3'],[1378,1580,10.56,132,'#c0bcae'],
  [1580,1814,10.57,130,'#c0bcae'],[2100,2275,10.54,144,'#b9b2a2'],[2688,2890,10.54,76,'#b8ae9e'],
  [3420,3614,10.54,96,'#b8b5aa'],[3614,3707,10.54,96,'#b8b5aa'],[4033,4105,20.58,146,'#bbb6a9']
 ]){
  const o=bxAt((x+X)/2,-(near+far)/2);
  put(o,d=>{if(!d)patch(o,(X-x)/Math.cos(o.a),far-near,.008,c,'plaza',6.74)})
 }
 // Parking is confined to the strips that can actually be seen in the
 // imagery, not random bays on each side of every road.
 for(const [x,count,v]of [[1480.6,12,-15.61],[1522.45,17,-15.73],[1580.57,18,-15.69],[1652.32,12,-15.66],[1745.69,13,-15.44],[2779.8,8,-20.46],[2839.32,12,-20.67]]){
  for(let j=0;j<count;j++){
   const p=bxAt(x+2.71*j,v,(j%3?0:PI)+.028*(rnd()-.5)),index=(3*j+count)%11;
   if(j%11===2||j%7===3||!clear(p,1.361))continue;
   solid(p,1.947,4.55,1.58,'parked');put(p,d=>{if(!d)parked(p.x,p.z,-p.a,index,{street:.023},true)})
  }
 }
 const bankGap=x=>northLinksSpans.some(s=>Math.abs(x-s.x)<s.width*.5+3.2)||
  Math.abs(x-2430)<19||Math.abs(x-3968)<12||Math.abs(x-2256.3)<9||
  Math.abs(x-2545.26)<7||Math.abs(x-3893.6)<9;
 const tree=(o,h,w,kind='street',brace=false)=>{
  if(!clear(o,.493))return;
  const Y=Math.max(-.057,pavementHeight(o.x,o.z)),c=['#baca92','#a5b783','#b4c98d','#b4be83'][~~(rnd()*4)],a=rnd()*TAU;
  pin(o,h>9.55?.174:.126,'tree');
  put(o,d=>{
   if(!d)livingTree(o.x,o.z,h,w,a,c,kind,Y,false,null);
   else if(brace){
    const {P}=frame(o,Y);
    for(let k=0;k<3;k++){
     const t=k*TAU/3+a;
     beam(P(Math.sin(t)*.913,0,Math.cos(t)*.913),P(.026,1.523,.043),.029,.023,'#9c825f','fine',4)
    }
   }
  })
 };
 for(const i of [535,536,1307,537,538,539,540,541,542]){
  const e=streets[i],left=e.a.x,right=e.b.x;
  const gap=x=>bankGap(x)||e.crossings.some(t=>Math.abs(t-(x-e.a.x)/e.u)<5.08);
  const margin=i===535||i===538||i===539||i===540||i===542||i===1307?45.16:30.67;
  for(let s of both){
   const n=Math.max(1,Math.round((right-left-2*margin)/38));
   for(let j=0;j<=n;j++){
    const x=left+margin+(right-left-2*margin)*j/n;
    const o=bxAt(x,(8.513+flareWidth(e,(x-e.a.x)/e.u,s))*s);
    if(gap(x)||!clear(o,.282))continue;
    const y=Math.max(.021,pavementHeight(o.x,o.z));
    if(y<.12)continue;
    pin(o,.119,'lamp');put(o,d=>doubleArm(o,y,s,d))
   }
  }
  // Mid-route and east: the double row is along the SOUTH drainage canal.
  // The northern wall of trees starts beyond Dongning, alongside fields.
  for(let x=left+margin;x<right-margin;x+=5.99+rnd()*.529){
   if(gap(x))continue;
   const east=i===542,old=i===539&&x<2320;
   tree(bxAt(x,11.973+.33*rnd()),(old?4.8:6.1)+1.92*rnd(),(old?1.25:1.71)+rnd()*.59,'street',east);
   if(east)tree(bxAt(x+1.171,-13.98+rnd()*.9),5.26+2.04*rnd(),1.66+rnd()*.49,'street',true)
  }
  for(let x=left+20.42;x<right-21;x+=7.77+3.34*rnd()){
   if(gap(x))continue;
   const v=i===540||i===541?15.45:18.257;
   tree(bxAt(x,v+1.246*rnd()),5.37+2.46*rnd(),2.13+rnd()*.94,'park');
   if(i<539||i===542||i===1307)tree(bxAt(x,39.537+2.04*rnd()),6.31+2.86*rnd(),2.65+rnd()*.953,'back')
  }
  // Low ground-cover bands leave a walkable hard surface on the footway.
  for(let x=left+17.21;x<right-17.3;x+=4.86){
   if(gap(x)||gap(x-2.43)||gap(x+2.43))continue;
   const o=bxAt(x,13.095),far=i===540||i===541?3.89:4.783;
   if(wet(o.x,o.z,2.33)||onRoad(o.x,o.z,3.12))continue;
   const c=shade('#a0b277',.87+rnd()*.15);
   put(o,d=>{
    if(!d)patch(o,4.869,far,.001,c,'grass',4.5);
    else for(let k of both){
     const p=bxMove(o,1.22*k,.62*k);face(p.x,.289,p.z,3.438,.644,c,'rosetteGrass',-o.a+k*.117)
    }
   })
  }
 }
 const e=streets[800];
 smallholdings(put,tree);
 for(let t=21;t<e.L-3;t+=6.132+rnd()*.66){
  const z=e.point(t).z;
  if(Math.abs(z+1190)<5.84)continue;
  for(let s of both){
   const p={...e.point(t,s*(8.138+rnd()*.276)),a:e.angle};
   tree(p,6.269+rnd()*2.246,1.918+rnd()*.746,'street');
   if(s<0)tree(bxMove(p,2.824,-6.029-rnd()*2),7.379+rnd()*3.362,2.89+rnd()*.69,'back')
  }
 }
 for(let t=28;t<e.L-16;t+=42.9){
  const p=e.point(t,5.429);if(!clear(p,.25))continue;
  const y=pavementHeight(p.x,p.z);if(y<.12)continue;
  pin(p,.107,'lamp');put(p,d=>{if(!d)lamp(p.x,p.z,7.061,-PI/2,y)})
 }
}
export function* drawNorthLinks(tasks,detail){
 for(const fn of tasks){fn(detail);yield}
}
