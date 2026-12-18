// 大红线 · picture references and the limits of the ground survey are
// recorded in research/civic/flowerLinks. No map raster is bundled.
import {PI,seeded} from './layout.js';
import {plane,quad,post,face,beam,shade,oval,ao} from './gfx.js';
import {register,bin,onRoad,wet,touchesOutline} from './town.js';
import {planar,parked,scooter} from './streetLife.js';
import {livingTree} from './foliage.js';
import {move,rect} from './nanxiangSouthPlan.js';
import {chAt,chDeck,chBlocks} from './channelPlan.js';
import {channelSkin} from './channelSkin.js';
import {initFields} from './channelFields.js';
const both=[-1,1],white='#fff',trim='#e2ddd0',metal='#717571',dark='#3c4141',cable='#343332';
const roofs=['#bb6458','#989997','#5286b3','#6f7070','#bf6952'];
const frame=p=>planar(p.x,p.z,-p.a);
const pad=(p,w,d,y,c,m='roughTrack',r=4.14)=>plane(p.x,y,p.z,w,d,c,m,r,p.a);
const pin=(p,r,part)=>register('trees',{x:p.x,z:p.z,r,chPart:part},p.x,p.z,r+1.32,r+1.32);
function solid(p,w,d,h,part){
 const b={...rect(p,w,d,h),chPart:part};
 register('buildings',b,b.x,b.z,b.w*.5+1.4,b.d*.5+1.4)
}
function clean(p,r){
 const {x,z}=p,q=bin(x,z);
 return !onRoad(x,z,r)&&!wet(x,z,r)&&!q.trees.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+r+.43)&&
  !q.buildings.some(b=>Math.abs(b.x-x)<b.w*.5+r&&Math.abs(b.z-z)<b.d*.5+r&&(!b.outline||touchesOutline(x,z,r,b.outline)))
}
function house(b,detail){
 const {B,P,F,L}=frame(b),w=b.W*.5,d=b.D*.5,east=b.off>0;
 const r=seeded(b.i*37649),tint=['#f7f4e9','#f9f9f0','#ece7d9','#e7e4d9','#f4efe1','#ddd7c7'][Math.floor(6*r())];
 const col=shade(roofs[b.paint],.83+.29*r()),top=b.h+.28,hip=b.paint===4,metallic=b.paint===2||b.type!=='home';
 const slope=metallic?.56:Math.min(d*.37,1.64),h=top-slope+.21,cap=hip?Math.min(w*.69,d*.67):0;
 const a=w+.228,c=d+.348;
 if(!detail){
  // Roofs and windows belong to the same retained layer. No blank
  // untextured substitute sticks around while a close tile is building.
  B(0,h*.5,0,w*2,h,d*2,tint,'chWall');B(0,.167,0,w*2+.07,.42,d*2+.07,'#e8e8df','chPlinth');
  const m=metallic?'roofTin':'chRidge',u=b.W/(metallic?2.14:3.65),v=d/3.95;
  for(let s of both){
   const points=[P(-a*s,h-.051,c*s),P(a*s,h-.051,c*s),P((a-cap)*s,top,0),P((cap-a)*s,top,0)];
   quad(points,col,m,[0,0,u,0,u-cap/3.65,v,cap/3.65,v]);
   const k=s*(w-.008),q=hip?P((a-cap)*s,top,0):P(k,top-.007,0);
   const p=hip?a*s:k,D=hip?c:d;
   quad([P(p,h-.049,s*D),P(p,h-.049,-s*D),q,q],hip?col:tint,hip?m:'chWall',[0,0,2,0,1,1,1,1]);
   B(0,h-.114,s*(c-.069),a*2,.162,.137,metallic?'#a9aca3':'#5f5149');
   if(!hip)for(let j of both)L(k,h-.031,c*j,k,top+.018,0,.069,metallic?'#979d9a':'#d3cec0');
  }
  B(0,top+.03,0,2*(a-cap)+.071,.137,.155,metallic?'#8f9394':'#674a3f');
  if(metallic&&b.type!=='home')return;
  const bays=Math.max(2,Math.round(b.W/3.76)),stride=b.W/bays,door=Math.floor(bays*.38),high=h/b.f;
  for(let n=0;n<b.f;n++){
   for(let i=0;i<bays;i++){
    const x=-w+(i+.5)*stride,isDoor=i===door&&!n;
    if(isDoor){
     const color=r()>.58?'#657e81':'#865b4b';
     B(x,1.08,d+.027,1.695,2.163,.072,'#484942');
     F(x,1.119,d+.073,1.634,2.061,color,'chLeaves')
    }
    else F(x,high*(n+.509),d+.032,Math.min(2.04,stride*.62),Math.min(high*.52,1.55),white,'chWindow')
   }
   // Gables facing the towpath have fewer openings than the long south wall.
   const face=move(b,east?-w-.029:w+.029,0,east?PI/2:-PI/2);
   const side=frame(face),s=n?1:0;
   if(n||b.i%4!==0)side.F(0,high*(n+.52),.017,Math.min(1.74,b.D*.289),Math.min(high*.47,1.42),white,'chWindow');
   if(n)B(0,high*s,0,2*w+.12,.117,2*d+.13,trim)
  }
  return
 }
 if(b.type!=='home')return;
 const high=h/b.f;
 if(b.branch){
  const n=Math.max(2,Math.round(b.W/3.76)),spacing=b.W/n;
  // Closed, modest south-facing bays. No extrapolated signs or house
  // numbers; a little reveal, a real sill and a shadow along the eave.
  B(0,h-.208,d+.067,b.W+.112,.089,.163,'#aaa394', 'fine',true);
  B(0,h-.294,d+.02,b.W+.054,.072,.063,'#c4bcac');
  for(const s of both)B(s*(w-.119),h*.5,d+.028,.146,h-.164,.09,'#c8c5b6');
  B(0,h-.085,d+.343,b.W+.36,.096,.085,'#77736a','fine',true);
  for(let j=0;j<n;j++){
   const x=(j+.5-n*.5)*spacing;
   if(j===Math.floor(n*.38)){
    B(x,.109,d+.246,1.938,.177,.517,'#8b8a81','chPlinth');
    B(x,.213,d+.273,2.022,.058,.551,'#b7b6aa');
    B(x,2.255,d+.288,2.112,.104,.669,'#bfb9aa','fine',true);
    B(x,2.214,d+.609,2.12,.039,.048,'#93948e');
    B(x,1.1,d+.083,.028,2.039,.041,'#403f39');
    for(const s of both){
     B(x+s*.887,1.149,d+.051,.101,2.098,.135,'#b7b4a9');
     B(x+s*.078,1.014,d+.109,.044,.251,.042,'#4e5351');
     L(x+s*.078,.94,d+.149,x+s*.078,1.103,d+.149,.013,'#ced0c4');
     for(const H of [.59,1.756])B(x+s*.812,H,d+.101,.071,.086,.048,'#4f5351');
     if(b.i%2===0)L(x+s*.831,1.924,d+.082,x+s*.831,2.187,d+.553,.023,'#737b76')
    }
    const box=x+1.225;
    if(b.i%3!==0){
     B(box,1.787,d+.086,.293,.391,.176,'#71776d');
     B(box,1.787,d+.179,.264,.35,.032,'#b3b4a8');
     B(box,1.845,d+.202,.157,.123,.021,'#393f3a');
     L(box,1.949,d+.094,box,h-.24,d+.094,.021,'#6c736d')
    }
    const p=move(b,x,d+.283);plane(p.x,.047,p.z,3.61,1.346,white,'lowAO',0,b.a)
   }else{
    const W=Math.min(2.04,spacing*.62),s=high*.509-Math.min(high*.52,1.55)/2;
    B(x,s-.053,d+.086,W+.167,.092,.193,'#c5c0af');
    const wh=Math.min(high*.52,1.55);
    for(const side of both)B(x+side*(W*.5+.032),high*.509,d+.042,.079,wh+.054,.092,'#b9b5a7');
    B(x,s+wh+.038,d+.072,W+.183,.088,.182,'#cac7b9','fine',true);
    if(b.i%3===0){
     for(let k=-4;k<=4;k++)L(x+k*W*.108,s,d+.145,x+k*W*.108,s+wh,d+.145,.012,'#6d736f');
     for(let k of [.17,.83])B(x,s+k*wh,d+.146,W+.111,.025,.019,'#626865')
    }
   }
  }
 }
 if(b.i%3!==1){
  L(w-.189,.196,d+.131,w-.189,h-.26,d+.131,.048,'#838881');
  L(w-.189,h-.261,d+.129,w-.189,h-.097,d+.351,.049,'#838881');
  L(w-.189,.203,d+.131,w-.189,.118,d+.292,.048,'#777e76');
  for(const y of [.57,h-.443])B(w-.187,y,d+.124,.116,.062,.123,'#646962')
 }
 const side=frame(move(b,east?-w:w,0,east?PI/2:-PI/2));
 for(let n=0;n<b.f;n++){
  if(!n&&b.i%4===0)continue;
  const y=high*(n+.52),dh=Math.min(high*.47,1.42)*.5;
  side.B(0,y-dh-.036,.092,1.956,.089,.204,'#c4c4b7');
  side.B(0,y+dh+.048,.087,1.953,.104,.183,trim);
  if(!n&&b.i%3===0)for(let j=-4;j<=4;j++)side.L(j*.191,y-dh,.112,j*.191,y+dh,.112,.0125,'#515451')
 }
 if(b.i%4===2){
  const k=d*.62;
  side.B(k,1.893,.244,.775,.53,.444,'#d2d3c7');
  for(let j=0;j<6;j++)side.B(k,1.769+j*.058,.477,.627,.019,.04,'#898b83')
 }
}
function shutter(b,detail){
 const p=move(b,b.W*.5,0,-PI/2),{B,F,L,P}=frame(p),w=b.D*.5;
 if(!detail){
  B(0,3.1,.082,b.D,.916,.16,'#e0dfd9','chCotton');
  B(0,3.618,.256,b.D+.176,.106,.81,'#9b9f99');
  if(b.type==='oldShop'){
   B(0,2.892,.199,b.D-.07,.819,.207,'#815952');
   F(0,2.892,.311,b.D-.124,.793,white,'chFascia');
   B(0,4.168,.031,b.D-.27,1.32,.117,'#d1bbb5');
   B(0,4.819,.054,b.D-.16,.068,.144,'#82776d');
   for(let j=-3;j<=3;j++)B(j*1.026,4.157,.104,.022,1.307,.031,'#968982');
   B(0,1.239,.059,3.956,2.449,.145,'#302e2a');
   for(const s of both){
    F(s*(w*.735),1.224,.077,w*.48,2.419,white,'chShut');
    B(s*1.815,1.229,.157,.384,2.46,.088,'#a39678','chCotton')
   }
   for(let i=0;i<2;i++){
    const k=i?-.87:.87;
    B(k,.88,.154,1.635,1.683,.039,'#737266','chGlass');
    B(k,.736,.191,.807,1.244,.047,i?'#6a5547':'#384642','fine');
    B(k,.581,.227,.767,1.134,.071,i?'#a78c52':'#495970','chCotton');
    for(let j=-5;j<=5;j++){
     const x=k+j*.153,t=k+j*.035,y=.998+.07*Math.cos(j*1.9);
     const c=['#c1a88a','#9e8567','#b99d76','#ac916e'][(j+5)%4];
     const v=.268+.026*Math.cos(j*1.63);
     quad([P(t-.025,y,v),P(t+.025,y,v),P(x+.084,2.448,.273),P(x-.084,2.448,.273)],c,'chWall')
    }
    B(k,.951,.271,.448,.069,.07,'#967b5e')
   }
   return
  }
  for(let i=0;i<4;i++){
   const x=(i-1.5)*b.D/4;
   F(x,1.349,.047,b.D/4-.052,2.666,white,i===1||i===3?'chShut':'chGlass');
   B(x-b.D/8,1.373,.049,.063,2.77,.087,metal)
  }
 }else{
  B(0,.126,.21,b.D+.102,.16,.414,'#9a9a8f');
  if(b.type==='stall'){
   B(0,2.836,1.173,b.D+.31,.19,2.486,'#506a72','roofTin',true);
   for(let s of both)L(s*(w-.157),.026,2.059,s*(w-.157),2.78,2.059,.036,'#545757')
  }
  if(b.type==='oldShop'){
   F(-2.884,1.371,.118,.822,.709,white,'chPoster');
   F(1.658,1.297,.226,.409,1.298,white,'chPoster');
   for(let i of [-1,1]){
    B(i*3.16,3.447,.408,.36,.123,.291,dark);
    L(i*3.19,3.382,.195,i*3.16,3.448,.366,.048,metal)
   }
  }else if(b.type==='shutters'){
   for(let i of [0,2]){
    const x=(i-1.5)*b.D/4;L(x+.42,1.1,.109,x+.42,1.46,.109,.017,'#c1c9c2')
   }
  }
 }
}
function tuft(p,w,h,angle,c,mat,seed){
 // Irregular grass clumps with narrow roots and splayed tips. Broad
 // crossed billboard stars are conspicuous when looking down on a bank.
 const r=seeded(seed|0);
 const gap=mat==='chVerge'?.68:.52,n=mat==='chVerge'?4:3;
 for(let j=0;j<n;j++){
  const a=angle+j*1.074+r()*.68,u=p.x+(r()-.5)*w*gap,v=p.z+(r()-.5)*w*gap;
  const H=h*(.727+r()*.557),w1=Math.min(H*(2.17+r()*.92),w*(.489+r()*.192))*.5;
  const dx=w1*Math.cos(a),dz=-w1*Math.sin(a),k=H*(r()-.5)*.47;
  const tx=u+k*Math.sin(a),tz=v+k*Math.cos(a),Y=H-.031;
  const col=shade(c,.96+r()*.36);
  quad([[u-.71*dx,-.043,v-.71*dz],[u+.71*dx,-.043,v+.71*dz],[tx+dx,Y,tz+dz],[tx-dx,Y,tz-dz]],col,mat,undefined,[0,1,0])
 }
}
function terracedEdge(p,D,side,tint,R){
 // A broken grass/earth contact line instead of a paving-stone shoulder.
 const {P}=frame(p),n=Math.ceil(D/1.71),w=D/n,H=.024;
 const pt=(t,a)=>P(a*side,H,-D*.5+w*t);
 const q=seeded(R),height=t=>4.21+.42*Math.sin(t*.39+p.z*.046)+q()*.79;
 let start=height(0);
 for(let i=0;i<n;i++){
  const next=height(i+1),outside=side>0?8.184:8.923;
  const A=pt(i,start),B=pt(i+1,next),C=pt(i+1,outside),D1=pt(i,outside);
  const points=side>0?[A,B,C,D1]:[D1,C,B,A];
  quad(points,tint,'chBed',points.flatMap(([x,,z])=>[x*.286,z*.286]),[0,1,0]);
  start=next
 }
}
function banks(put){
 const strips=[[2341.25,2556.91],[2567.76,2794.89],[2808.14,3266.37],[3297.2,3512.54],[3525.36,3752.99],[3776.2,3996.82]];
 const r=seeded(6512);
 for(const [start,end]of strips){
  const n=Math.ceil((end-start)/43);
  for(let i=0;i<n;i++){
   const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n,z=(a+b)*.5,p=chAt(z),D=b-a+.041;
   const watered=z>=2370&&z<3730,greenWest=z>2365&&z<3749&&!(a<2452&&b>2436);
   put(p,near=>{
    if(near)return;
    const place=(lo,hi,h,c,m,rep)=>pad(move(p,(lo+hi)*.5,0),hi-lo,D,h,c,m,rep);
    place(-7.14,-3.092,.017,'#fff8eb','chDust',5.74);
    place(3.092,watered?6.101:6.95,.017,'#fff9ea','chDust',5.74);
    if(greenWest)terracedEdge(p,D,-1,'#b5c787',Math.round(z*14.455));
    if(watered){
     terracedEdge(p,D,1,'#b3c37f',Math.round(z*19.74));
     place(19.126,22.794,.013,'#ced995','chBed',3.51);
     place(22.74,24.18,.018,'#e5dabc','chDust',5.9)
    }
   });
   for(let s of [1,0,-1]){
    if(!watered)continue;
    if(!s&&!greenWest)continue;
    for(let t=a+.47;t<b-.31;t+=.857+r()*1.86){
     const o=chAt(t,s===1?19.74+r()*1.53:s===-1?6.06+r()*1.87:-5.84-r()*2.92);
     const w=2.41+r()*2.07,h=.271+.476*r()+(s===1?.148:0),k=r(),K=Math.round(8354*t);
     if(onRoad(o.x,o.z,1.92)||Math.abs(t-2562.4)<4.62)continue;
     const light=s===1?'#d2dd9d':s===-1?'#d1ce8f':'#b5d89a';
     put(o,near=>{
      if(near)tuft(o,w,h,o.a+PI*.5+k,light,'chVerge',K);
      else if(k>.56)face(o.x,h*.39,o.z,w*1.3,h*.927,light,'chVerge',PI*.5+k*.45)
     })
    }
    if(s===-1)for(let t=a+2.5;t<Math.min(b,2592);t+=4.43+r()*3.21){
     const q=chAt(t,6.615+r()*.58),scale=.79+r()*.55,dark=r()>.42?'#e7ae84':'#bfa76b';
     put(q,near=>{if(near){
      for(let j=0;j<4;j++){
       const u=move(q,.11*Math.cos(j*2.3),j*.236-.36);
       face(u.x,.31*scale,u.z,1.362*scale,.741*scale,dark,'chBush',.6+j*.94)
      }
     }})
    }
   }
  }
 }
 // A very small number of open mouths, in place of a blanket sidewalk.
 for(const b of chBlocks){
  if(b.branch)continue;
  const east=b.off>0,front=Math.abs(b.off)-b.W*.5,start=east&&b.station<3750?24:6.557;
  if(front<=start+.135)continue;
  const depth=front-start+.038,w=Math.min(b.D,5.61);
  const p=chAt(b.station,(east?1:-1)*(start+depth*.5));
  put(p,d=>{if(!d)pad(p,depth,b.type==='home'?w*.49:w,.028,b.type==='home'?'#e7dcbd':'#e0dfd2',b.type==='home'?'roughTrack':'laneSlab',4.91)})
 }
 // In the survey this span carries a local entrance only. The two
 // through links further south already receive an engine-built deck.
 const {W,D}=chDeck;
 put(chDeck,near=>{
  if(near)return;
  const {B,P}=frame(chDeck);
  // A van is visible crossing in both redDeck and redDeckN. The grass
  // ends directly at the slab; the contrasting pale object is NOT a rail.
  const w=W*.5,d=D*.5;
  quad([P(-w,.048,d),P(w,.048,d),P(w,.048,-d),P(-w,.048,-d)],'#f8f4e7','chConcrete',[0,0,W/14.8,0,W/14.8,1,0,1],[0,1,0]);
  for(const s of both){
   B(-5.41,-.063,s*(d-.018),13.511,.204,.134,'#aca692');
   pad(move(chDeck,-5.31,s*(d+.34)),14.172,.724,.027,'#d1d796','chBed',3.4)
  }
 });
 // The banks turn in towards the crossing. The small service box stands
 // on the south side; it must not close off either entrance.
 for(const sign of both){
  const q=move(chDeck,-4.43,sign*4.868);
  put(q,near=>{
   for(let i=0;i<22;i++){
    const f=move(chDeck,-13.14+i*1.261,sign*(3.254+.41*Math.sin(i*13.1)));
    const h=.35+.165*Math.cos(i*1.31+sign);
    if(near)tuft(f,2.248,h,1.46,'#d6d491','chVerge',i+128);
    if(i<4||i>=15){
     if(!near)pad(move(f,0,sign*1.614),1.494,3.82,.025,'#d3e1ac','chBed',2.47);
     else tuft(move(f,0,sign*2.271),2.616,h+.249,.143,'#bdcd99','chCrop',i+2098)
    }
   }
  })
 }
 const box=chAt(2566.77,5.31);
 solid(box,1.275,1.174,1.242,'canalBox');
 put(box,near=>{
  const {B,P}=frame(box);
  if(!near){
   B(0,.575,0,1.275,1.141,1.174,'#eee1b9','chWall');
   B(0,1.159,0,1.344,.073,1.22,'#524e43');
   quad([P(-.682,1.022,.647),P(.682,1.022,.647),P(.682,1.323,-.644),P(-.682,1.323,-.644)],'#696557','chWall');
   return
  }
  B(0,1.314,-.607,1.338,.045,.032,'#89857a');
  for(let j of both)B(j*.289,1.234,-.066,.263,.026,.1,'#343633')
 });
}
function lines(put){
 // Seven observed street views agree on the western cable run.
 const poles=[2352.8,2389.57,2426.11,2458.7,2496.31,2532.06,2574.19].map((z,i)=>({...chAt(z,-5.185),y:8.7+.35*Math.sin(i)}));
 for(let i=0;i<poles.length;i++){
  const p=poles[i];pin(p,.155,'pole');const next=poles[i+1];
  put(p,near=>{
   const {B,P}=frame(p);
   if(!near){
    beam(P(0,.024,0),P(0,p.y+.328,0),.144,.091,'#99998e','fine',8);
    B(0,p.y,0,2.242,.081,.077,dark);B(0,p.y-1.48,0,.786,.091,.078,dark);
    return
   }
   for(const u of [-.91,0,.91])B(u,p.y+.158,0,.097,.21,.087,'#54514b');
   if(i===1||i===2||i===5){
    const circle=(u,y,v,t,r)=>P(u+Math.cos(t)*r,y+Math.sin(t)*r,v);
    for(let [u,y,v,r]of [[.261,6.67,.094,.343],[-.276,7.1,.32,.285],[-.29,6.52,.12,.33]]){
     for(let j=0;j<14;j++)beam(circle(u,y,v,j*PI/7,r),circle(u,y,v,(j+1)*PI/7,r),.027,.027,cable,'fine',5)
    }
    B(.056,4.919,.133,.3,.538,.232,'#89908f')
   }
   if(!next)return;
   for(const [u,h,sag,size]of [[-.91,.26,.39,.012],[0,.26,.37,.012],[.91,.26,.39,.012],[-.26,-1.45,.688,.035],[.19,-1.51,.538,.019]]){
    const pos=t=>[p.x+(next.x-p.x)*t+u,p.y+(next.y-p.y)*t+h-4*t*(1-t)*sag,p.z+(next.z-p.z)*t];
    for(let j=0;j<6;j++)beam(pos(j/6),pos((j+1)/6),size,size,cable,'fine',4)
   }
  })
 }
 const p=chAt(2393.31),{B,F,L}=frame(p);
 for(let s of both)pin(move(p,s*3.93,0),.099,'gate');
 put(p,near=>{
  if(!near){
   for(const s of both)L(s*3.93,.03,0,s*3.93,6.09,0,.097,'#603e35');
   B(0,5.506,0,7.998,1.58,.184,white,'chBlue',true);
   B(0,4.696,0,8.047,.064,.215,'#485761');return
  }
  for(let i=-3;i<=3;i++)B(i,5.51,-.103,.031,1.537,.052,metal)
 });
 // A wayfinding board on the verge, not a shop or the factory address.
 const post=chAt(2568.4,-5.55);post.a+=.123;pin(post,.119,'mechanicalSign');
 put(post,near=>{
  const {L,B,F}=frame(post);
  if(!near){
   L(0,.025,0,0,5.93,0,.076,'#8b9090','fine',8);
   B(0,4.349,.013,1.296,3.345,.179,'#6e202d','fine',true);
   F(0,4.349,.112,1.245,3.29,white,'chPost');
   return
  }
  B(0,2.68,0,1.31,.072,.212,'#692434');
  for(let y of [3.116,4.523,5.647])B(0,y,-.139,1.084,.067,.054,'#8c8b80');
  ao(post.x,post.z,1.43,1.37,.041)
 });
 const q=chAt(2416.7,4.197);pin(q,.122,'guide');
 put(q,near=>{
  if(near)return;
  const {B,F,L}=frame(q);
  L(0,.023,0,0,6.997,0,.115,'#c6cbc5');
  for(const y of [5.533,6.542])L(0,y,0,-2.97,y,0,.061,'#9fa8a5');
  B(-2.968,6.031,.08,3.115,1.826,.116,'#949b9a','fine',true);
  F(-2.968,6.031,.146,3.081,1.785,white,'chGuide')
 });
 // Curled white standards only where the old ground pictures show them.
 for(const z of [2473.55,2520.19,2579.73]){
  const a=chAt(z,4.733);pin(a,.097,'streetlamp');
  put(a,near=>{
   if(near)return;const {L,B}=frame(a);L(0,.022,0,0,7.369,0,.073,'#d4d8ce');
   const hook=[[-.001,7.36],[-.054,7.601],[-.143,7.77],[-.327,7.89],[-.612,7.975],[-1.092,8.03],[-1.784,8.016]];
   for(let i=1;i<hook.length;i++)L(...hook[i-1],0,...hook[i],0,.047,metal);
   for(let i=0;i<3;i++){
    const y=6.617+i*.289;L(0,y,0,.19,y+.017,0,.027,'#aab1a8');L(.19,y+.017,0,.34,y+.174,0,.026,metal);L(.34,y+.174,0,.34,y+.32,0,.029,metal)
   }
   L(.34,7.496,0,.013,7.633,0,.032,metal);
   B(-1.839,7.946,0,.986,.124,.308,'#616963');B(-1.891,7.884,0,.802,.047,.247,'#ffebc6','litDecor',true)
  })
 }
}
function plants(put){
 const r=seeded(83578);
 function tree(z,off,h,radius,young){
  const p=chAt(z,off);if(!clean(p,.416))return;
  pin(p,young?.09:.149,'tree');
  const c=['#bfce89','#d5db95','#b8d88d','#c9db9c'][Math.floor(r()*4)];
  put(p,near=>{
   if(!near)livingTree(p.x,p.z,h,radius,z*.76,c,'setback',.016,young);
  })
 }
 for(const z of [2358,2374,2386.6,2408.3,2421.06,2433.68,2456.69,2477.5,2489.82,2503.15,2515.74,2529.2,2545.31,2576.83]){
  tree(z,-6.24-r()*.46,5.214+r()*3.69,2.11+r()*.92,false)
 }
 for(let z=2346.24;z<2378;z+=7.8)tree(z,6.64+r()*4,6.95+r(),3.11,false);
 for(const z of [2394,2411,2421,2443,2464,2504,2544,2583])tree(z,20.862,4.64+r()*1.37,1.761,false);
 for(let z=2385.46;z<3725;z+=7.546+r()*9.365){
  if(Math.abs(z-2562)<8||Math.abs(z-2802)<8||Math.abs(z-3282)<17||Math.abs(z-3519)<8)continue;
  const h=(z<2578?2.977:3.71)+r()*2.28;
  tree(z,6.18+r()*.95,h,h*(.29+r()*.155),r()>.29)
 }
 for(let z=2604;z<3740;z+=21+r()*16.4){
  if(r()>.18)tree(z,-6.693-r()*.489,4.81+r()*2.9,2.326+r()*.293,false)
 }
 for(let z=2612;z<3722;z+=15.8+r()*22.2){
  if([2802,3282,3519].some(x=>Math.abs(x-z)<18))continue;
  tree(z,20.51+r()*1.29,3.753+r()*3,1.916+r()*.81,r()<.25)
 }
 // West plots are interrupted by the side doors and narrow tracks between
 // sheds. Only the near yellow field changes to flowering tops in spring.
 for(let [z,u,w,d,bloom]of [[2383.43,-8.86,7.32,8.12],[2418.52,-9.66,9.18,19.23,1],[2435.43,-10.83,9.43,4.54],[2465.71,-8.4,5.8,12.32],[2479.82,-8.7,6.89,10.11],[2508.77,-8.59,7.917,10.12],[2528.52,-10.34,9.17,14.89],[2547.08,-8.98,8.63,17.68],[2571.64,-9.68,8.23,7.07]]){
  const p=chAt(z,u);put(p,near=>{
   const r=seeded(Math.round(z*951)),rows=Math.floor(w/1.31);
   if(!near)pad(p,w,d,.034,'#c6cb98','chBed',4.5);
   for(let i=0;i<rows;i++){
    const a=move(p,-w*.5+(i+.5)*w/rows,0);
    if(!near)pad(a,w/rows-.13,d-.11,.037,i%2?'#d8e6b8':'#e2ecb5','chBed',2.08);
    for(let j=-d*.5+.61;j<d*.5;j+=1.19){
     const q=move(a,r()*.45-.226,j+.26*r()),h=.552+r()*.247,k=r();
     const m=bloom?'chBloom':'chCrop',c=bloom?'#f5ffc5':'#b7d794';
     if(near)tuft(q,2.42,h,k,c,m,q.x*271+q.z*94);
     else if(i%2===0)face(q.x,h*.4,q.z,2.88,h*.965,c,m,PI*.5+k*.24)
    }
   }
  })
 }
}
function yard(put){
 for(const [z,off,a,k]of [[2474.1,4.54,.05,1],[2597.8,-5.21,PI,6],[2625.1,22.57,PI,0]]){
  const p=chAt(z,off);p.a+=a;
  if(!clean(p,1.119))continue;
  solid(p,1.887,4.51,1.56,'parked');
  put(p,near=>{if(!near)parked(p.x,p.z,-p.a,k,.03,false)})
 }
 for(const [z,s] of [[2357.86,1],[2364.77,1],[2379.64,-1]]){
  const p=chAt(z,s*6.34);if(!clean(p,.94))continue;
  solid(p,2.6,3.54,2.26,'tarpaulin');
  put(p,near=>{
   const {B,L}=frame(p);
   if(!near){
    B(0,1.01,0,2.61,2.02,3.54,z>2360?'#438778':'#477a9a','chCotton');
    B(0,2.122,0,2.81,.186,3.71,'#476d85','roofTin')
   }else for(const i of both)L(i*1.35,.03,1.694,i*1.35,2.171,1.694,.043,'#776954')
  })
 }
 // Temporary striped awning west of the blue crossbar, as seen in redNear.
 const canopy=chAt(2402.02,-9.3);
 solid(canopy,6.61,6.43,2.6,'stripedAwning');
 put(canopy,near=>{
   const {B,L,P}=frame(canopy),cloth=['#b53538','#dfad34','#498570','#c12e35','#daa82c','#bd3834'];
  for(let j=0;j<6;j++){
   const z=(j-3)*1.084,c=cloth[j],x=3.47;
   if(!near){
    B(0,1.077,z+.542,6.573,2.053,1.087,cloth[(j+1)%6],'chCotton');
    if(j===0||j===5){
     const t=j?3.266:-3.266;
     for(let i=0;i<8;i++){
      const x=i-4,k=x+1,y=x=>2.874-.692*(x/4)**2;
      quad([P(x*.868,2.011,t),P(k*.868,2.011,t),P(k*.868,y(k),t),P(x*.868,y(x),t)],cloth[(i+1)%6],'chWall')
     }
    }
    for(let s of both){
     const v=s<0?z+1.084:z,o=s<0?z:z+1.084;
     for(let l=0;l<4;l++){
      const at=(i,t)=>P(s*x*i/4,2.874-.692*(i/4)**2,t);
      quad([at(l,o),at(l+1,o),at(l+1,v),at(l,v)],c,'chWall')
     }
     B(s*x,2.11,z+.542,.081,.235,1.087,c)
    }
   }else{
    L(3.412,.021,z,3.412,2.226,z,.018,'#9a896e');
    L(3.311,1.87,z,3.412,2.226,z,.018,'#e5dabd')
   }
  }
  if(near)ao(canopy.x,canopy.z,9.32,9.17,.053)
 })
}
export function initChannel(entry){
 channelSkin();
 const put=(o,f)=>{const c=entry(o.x,o.z);(c.channel??=[]).push(f)};
 for(const b of chBlocks)put(b,d=>{house(b,d);if(b.type!=='home')shutter(b,d)});
 banks(put);lines(put);yard(put);plants(put)
 initFields(put,{pin,clean,tuft})
}
export function* drawChannel(tasks,detail){
 for(const f of tasks){f(detail);yield}
}

