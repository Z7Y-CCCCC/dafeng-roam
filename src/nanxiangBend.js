// Terrain beyond the public right of way. Never paints the carriageway.
import {T,canvas,grain,material,mats,quad,poly,plane,face,beam,post,strip,shade,oval} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
import {nightPaint} from './urbanPaint.js';
import {livingTree} from './foliage.js';
import {register,bin,wet,onRoad,touchesOutline,streets} from './town.js';
import {pavementHeight} from './kerbs.js';
import {flareWidth} from './servicePlan.js';
import {nanxiangBendBlocks,nanxiangBendPonds,nxPoint,nxPoly,nxWalks} from './nanxiangBendPlan.js';
const W='#ffffff',sides=[-1,1],chalk='#e8e7df',steel='#354143';
function shift(o,x,z,delta=0){
 const c=Math.cos(o.a),s=Math.sin(o.a);
 return {x:o.x+c*x-s*z,z:o.z+s*x+c*z,a:o.a+delta}
}
function at(o,x,y,z){const p=shift(o,x,z);return [p.x,y,p.z]}
function wall(o,x,y,z,w,h,c,m='fine',u=1,v=1){
 const p=shift(o,x,z);face(p.x,y,p.z,w,h,c,m,-p.a,u,v)
}
function deck(o,x,z,w,d,y,c,m='base',repeat=0){
 const p=shift(o,x,z);plane(p.x,y,p.z,w,d,c,m,repeat,o.a)
}
function box(o,x,y,z,w,h,d,c,m='fine',t=0){
 const a=x-w*.5,b=x+w*.5,l=y-h*.5,r=y+h*.5,u=z-d*.5,v=z+d*.5;
 const p=(a,b,c)=>at(o,a,b,c);
 const P=[p(a,l,v),p(b,l,v),p(b,r,v),p(a,r,v),p(a,l,u),p(b,l,u),p(b,r,u),p(a,r,u)];
 const q=(a,b,j,k,w,h)=>quad([P[a],P[b],P[j],P[k]],c,m,t?[0,0,w/t,0,w/t,h/t,0,h/t]:undefined);
 q(0,1,2,3,w,h);q(5,4,7,6,w,h);q(1,5,6,2,d,h);q(4,0,3,7,d,h);
 q(3,2,6,7,w,d);if(l>.226)q(4,5,1,0,w,d)
}
const rod=(a,b,r,c,m='fine',n=5)=>beam(a,b,r,r,c,m,n);
export function paint(){
 if(mats.nbClay)return;
 const r=seeded(744715);
 const make=(name,w,h,draw,options)=>material(name,canvas(w,h,(g,w,h)=>{
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const gradient=(y,h,colors)=>{
   const f=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
  };draw(g,rect,gradient,w,h)
 },true),options);
 make('nbClay',384,256,(g,f,q,w,h)=>{
  f(0,0,w,h,'#494643');
  for(let j=0;j<8;j++)for(let i=0;i<12;i++){
   const x=i*32,y=j*32,v=Math.floor(189+32*r());
   f(x,y,31.7,31.1,'rgb('+v+','+(v+2)+','+(v-1)+')');
   f(x,y,31,30.4,q(y,31,['#0000006a','#00000031','#00000000','#ffffff2d']));
   f(x+1,y,4,31,'#ffffff3b');f(x+25,y,7,31,'#30221b4f');f(x+21,y+1,2,28,'#f2f4fa40');
   f(x,y+29.2,26,.96,'#ffffff61')
  }grain(g,w,h,26,r)
 },{side:T.DoubleSide});
 make('nbPlaster',384,384,(g,f,q,w,h)=>{
  f(0,0,w,h,'#e9e7e0');
  for(let j=0;j<440;j++){
   g.beginPath();g.ellipse(r()*w,r()*h,3+17*r(),5+16*r(),r()*PI,0,TAU);g.fillStyle=r()<.5?'#fffdf50e':'#574b3406';g.fill()
  }
  for(let j=0;j<140;j++)f(r()*w,r()*h,1.43+r()*2,3+r()*34,'#8270570b');
  grain(g,w,h,17,r)
 });
 make('nbPorcelain',384,384,(g,f,q,w,h)=>{
  f(0,0,w,h,'#a9a7a0');
  for(let i=0;i<12;i++)for(let j=0;j<16;j++){
   const x=i*32,y=j*24,n=229+Math.floor(r()*13);
   f(x+.41,y+.43,31.26,23.13,'rgb('+n+','+n+','+(n-4)+')');
   f(x+.51,y+.91,31,.78,'#fffef6')
  }grain(g,w,h,8,r)
 });
 make('nbIron',256,256,(g,f,q,w,h)=>{
  f(0,0,w,h,'#e0e3e2');
  for(let x=0;x<w;x+=16){f(x,0,3,h,'#767d7c');f(x+3,0,5,h,'#a7acab');f(x+8,0,3,h,'#f9fbf5')}
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)f(i*64+3,j*128+6,2.7,3,'#52595b');
  grain(g,w,h,7,r)
 },{side:T.DoubleSide});
 nightPaint(make('nbSash',384,256,(g,f,q,w,h)=>{
  f(0,0,w,h,'#48443d');f(4,5,376,246,'#938e80');
  for(let i=0;i<4;i++){
   const x=9+92*i;f(x,11,88,233,q(11,233,['#1c2530','#6d8695','#465356','#1e2a33','#27313a']));
   f(x+4,72,24+(i%3)*12,165,i%2?'#e4dac953':'#c5d3df27');
   f(x+3,50,83,9,'#55544d');f(x+3,59,83,2,'#c8caca');
   f(x+19,140,17,95,'#383d421f');f(x-4,10,3,235,'#e3ded3');
   f(x+3,236,83,4,'#2c393e')
  }
  grain(g,w,h,6,r)
 },{shadow:false}),.35,true);
 make('nbEntry',256,384,(g,f,q,w,h)=>{
  f(0,0,w,h,'#292522');
  for(let i=0;i<2;i++){const x=7+i*122;
   f(x,8,119,367,'#5b4634');f(x+9,21,99,221,q(21,221,['#303235','#38484c','#27404a','#2f302f']));
   f(x+12,258,93,98,'#34281f');f(x+16,263,85,89,'#594331');
   f(x+53,20,6,214,'#463b2d');f(x+9,82,100,7,'#45382e');
   f(i?143:111,179,3.72,53,'#d9bf89')
  }
  for(const x of [0,243]){f(x,15,13,344,'#a32c2c');for(let i=0;i<9;i++)f(x+3.36,29+i*37,6,17,'#dfb67a')}
  grain(g,w,h,7,r)
 });
 make('nbLamp',384,384,(g,f,q,w,h)=>{
  f(0,0,w,h,'#dfe3dd');
  for(let i=0;i<12;i++){
   f(i*32,0,2.9,h,'#233030');f(i*32+3,0,1.6,h,'#4c5856');
   f(i*32+5,0,4,h,'#bec7c4');f(i*32+25,0,3,h,'#f3f1ec')
  }
  for(let i=0;i<9;i++){f(0,i*42.666,w,2.78,'#333b39');f(0,i*42.666+3,w,1.7,'#8e9791')}
  grain(g,w,h,6,r)
 },{shadow:false});
 make('nbPress',1024,192,(g,f,q,w,h)=>{
  f(0,0,w,h,q(0,h,['#97293f','#b72a42','#b33a45']));f(0,0,466,h,q(0,h,['#1e4785','#321c57','#7e326b']));
  g.font='bold 65px Microsoft YaHei, sans-serif';g.textBaseline='middle';g.textAlign='center';
  g.fillStyle='#ddd766';g.fillText('出',218,84);g.fillStyle='#e95254';g.fillText('彩',309,84);
  g.fillStyle='#fff1d6';g.fillText('凤凰传奇 · 传媒',746,83,486);
  g.font='31px Microsoft YaHei, sans-serif';g.fillText('广告发布',746,142);
  for(let i=0;i<100;i++){const x=r()*w;f(x,0,1.91,h,'#1013280c')}grain(g,w,h,13,r)
 },{shadow:false});
 nightPaint(mats.nbLamp,.56);
 // Individual stems with an uneven silhouette for a dry verge and the pond
 // edge. The tint and height are varied per patch, not with the camera.
 make('nbGrass',512,160,(g,f,q,w,h)=>{
  for(let j=0;j<338;j++){
   const x=r()*w,l=(.28+.72*r())*h*(.85+.15*Math.sin(x*.047));
   const f=x+(r()-.52)*l*.423,m=x+(r()-.5)*l*.15;
   g.beginPath();g.moveTo(x-1.51,h+3);g.quadraticCurveTo(m,h-l*.41,f,h-l);
   g.quadraticCurveTo(m+1.36,h-l*.47,x+1.67,h+4);g.closePath();
   g.fillStyle=['#a5874e','#d2bd74','#a8c16d','#749249','#97b962','#83a85e','#c9b67a'][j%7];g.fill()
  }
 },{alphaTest:.34,side:T.DoubleSide,shadow:false});
 make('nbTurf',512,512,(g,f,q,w,h)=>{
  f(0,0,w,h,'#859450');
  for(let j=0;j<1100;j++){
   const x=r()*w,y=r()*h,b=r()**3*25+3;
   g.fillStyle=['#cebb583f','#3b653c34','#aab56727','#605e3f36'][j%4];
   g.beginPath();g.ellipse(x,y,b,b*.69,r()*PI,0,TAU);g.fill()
  }
  for(let j=0;j<27000;j++){
   const x=r()*w,y=r()*h,a=(r()-.51)*5;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+a,y-(1+r()*3.82));
   g.lineWidth=.69+.97*r();g.strokeStyle=['#eece7079','#33492997','#d7c77f6a','#42692c92','#eeeda288'][j%5];g.stroke()
  }
  grain(g,w,h,34,r)
 },{shadow:false});
 make('nbArc',1024,192,(g,f,q,w,h)=>{
  f(0,0,w,h,q(0,h,['#ad212d','#c92d37','#c32331','#aa2431']));
  for(let j=0;j<16;j++){
   g.beginPath();g.moveTo(0,117+j*4);g.bezierCurveTo(336,228+j,677,174-j,1024,93+j*6);
   g.lineTo(1024,192);g.lineTo(0,192);g.closePath();g.fillStyle='#ffb8450c';g.fill()
  }
  g.fillStyle='#fff2cd';g.textBaseline='middle';g.textAlign='center';g.font='bold 49px Microsoft YaHei, sans-serif';
  g.fillText('百年征程波澜壮阔',512,59,877);g.fillText('百年初心历久弥坚',512,127,877);
  for(let j=0;j<88;j++){const x=r()*w;f(x,0,1.86,h,r()<.5?'#0c11150a':'#fffede0d')}grain(g,w,h,11,r)
 },{shadow:false});
 make('nbSilt',384,384,(g,f,q,w,h)=>{
  f(0,0,w,h,'#ac9a7c');
  for(let i=0;i<5500;i++){
   const x=r()*w,y=r()*h,l=r()**6*31+1.8;
   g.fillStyle=['#c5b7954f','#624e3e2a','#d5c29261','#64684737','#77794244'][i%5];
   g.beginPath();g.ellipse(x,y,l,l*(.23+.67*r()),r()*PI,0,TAU);g.fill()
  }grain(g,w,h,54,r)
 },{shadow:false});
 make('nbTaiFeng',768,512,(g,f,q,w,h)=>{
  f(0,0,w,h,q(0,h,['#1264a8','#438ac4','#7fbce0','#d9e9e9','#52a1b4']));
  for(let i=0;i<97;i++){
   const x=r()*w,y=208+r()*141;
   g.fillStyle='#fffff819';g.beginPath();g.ellipse(x,y,11+r()*87,3+r()*16,0,0,TAU);g.fill()
  }
  for(let i=0;i<59;i++){
   const x=15+r()*735,a=r()*123+18;
   f(x,463-a,12+r()*16,a,i%2?'#477f9086':'#35738267');
   for(let j=0;j<a-6;j+=11)f(x+3,462-a+j,7,3,'#e6f5ed86')
  }
  f(0,456,w,49,q(456,49,['#1d6d7773','#6cb59f','#c1e3dd']));
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.font='bold 132px KaiTi, STKaiti, serif';
  for(let [t,y] of [['泰 丰 人 民',166],['欢 迎 您',326]]){
   g.lineWidth=11;g.strokeStyle='#254774';g.strokeText(t,388,y+6,673);
   g.lineWidth=7;g.strokeStyle='#fff4d8';g.strokeText(t,384,y,673);
   g.fillStyle='#ae5156';g.fillText(t,384,y,673)
  }
  g.lineWidth=5;g.strokeStyle='#dfdccc';g.strokeRect(7,7,w-14,h-14);grain(g,w,h,19,r)
 },{shadow:false});
 make('nbWireFence',384,188,(g,f,q,w,h)=>{
  for(let i=0;i<16;i++){
   f(i*24+1,0,4,h,'#454545');f(i*24+2,0,1.2,h,'#9b9a8c');
   f(i*24,1,6,7,'#6d695d')
  }
  for(let y of [19,31,152,173]){f(0,y,w,5,'#414441');f(0,y,w,1.3,'#bbb7a9')}
 },{alphaTest:.44,side:T.DoubleSide});
}
function pitched(b,high,run,H,roof,hip){
 const w=b.W*.5+.335,d=b.D*.5+.366;
 const crown=Math.max(.65,w-(hip?Math.min(w*.719,d*.954):0));
 const l=high+.061,u=l+H;
 for(const s of sides){
  const o=shift(b,0,0,s===1?0:PI);
  quad([at(o,-w,l,d),at(o,w,l,d),at(o,crown,u,0),at(o,-crown,u,0)],roof,'nbClay',[0,0,w/.979,0,(w+crown)/1.958,d/1.55,(w-crown)/1.958,d/1.55]);
  box(o,0,l-.045,d-.047,2*w+.105,.167,.158,'#5a5249');
  box(o,0,l-.151,d-.109,2*w,.067,.131,'#e4dfd1');
  const end=shift(o,0,0,-PI/2);
  if(hip){
   quad([at(end,-d,l,w),at(end,d,l,w),at(end,0,u,crown)],roof,'nbClay',[0,0,d/.979,0,d/1.958,d/1.55]);
   for(const a of sides)rod(at(end,a*d,l,w),at(end,0,u,crown),.082,'#5a5045')
  }else{
   quad([at(end,-d+.243,l-.099,w-.337),at(end,d-.243,l-.099,w-.337),at(end,0,u-.076,w-.337)],'#f7f4ed','nbPlaster',[0,0,d*.41,0,d*.206,.43]);
   for(const a of sides)rod(at(end,a*d,l,w),at(end,0,u,w),.072,'#ede9de')
  }
 }
 rod(at(b,-crown-.12,u+.031,0),at(b,crown+.12,u+.031,0),.117,'#574d45','fine',7)
}
function building(b,k){
 const {type,w:bound,W:w,D:d,h,roof,entry}=b;
 const works=type==='works'||type==='shed',big=type==='works',upper=type==='home'||type==='porch',porch=type==='porch';
 const iron=type==='blue'||type==='shed',mat=iron?'nbIron':upper?'nbPorcelain':'nbPlaster';
 const wallColor=iron?'#b4c2ca':upper?'#f1f0e9':big?'#c8cbca':'#fffefa';
 const rid=iron?.556:upper?1.749:big?1.514:1.324,Y=h-rid;
 if(!k){
  box(b,0,Y/2-.025,0,w,Y+.049,d,wallColor,mat,iron?2.9:upper?2.51:4.37);
  box(b,0,.204,0,w+.064,.435,d+.064,iron?'#656965':'#99948b','nbPlaster',3.527);
  if(!iron)pitched(b,Y,w,rid,roof,type==='home');
  else{
   for(const s of sides){
    const o=shift(b,0,0,s===1?0:PI);
    quad([at(o,-w*.5-.17,Y,d/2+.257),at(o,w*.5+.17,Y,d/2+.257),at(o,w*.5+.17,h,0),at(o,-w*.5-.17,h,0)],roof,'nbIron',[0,0,w/3.91,0,w/3.91,d/6.49,0,d/6.49]);
    box(o,0,Y,d*.5+.19,w+.449,.143,.16,'#808c92')
   }
  }
 }
 for(let i=0;i<4;i++){
  const outer=shift(b,0,0,i*PI/2),width=i%2?d:w,depth=(i%2?w:d)*.5;
  const o=shift(outer,0,depth),front=i===entry,n=Math.max(1,Math.floor(width/(big?5.31:4.071))),unit=width/n;
  if(!k){
   if(upper)box(o,0,Y*.525,.027,width+.086,.142,.122,'#c9c4b9');
   if(iron&&!front||front&&b.u===4633.72)continue;
   for(let j=0;j<n;j++){
    const x=unit*(j+.5)-width/2,door=front&&j===Math.floor(n/2);
    if(door){
     if(works||iron)wall(o,x,1.679,.037,Math.min(4.179,unit*.869),3.221,'#8a9393','nbIron',1.7,1);
     else{
      wall(o,x,1.359,.033,1.964,2.627,W,'nbEntry');
      box(o,x,.093,.326,2.326,.187,.733,'#aaa69b');
      if(!upper)box(o,x,2.783,.29,2.417,.141,.638,'#656768')
     }
    }else if(big||i%2===0||j%2===1){
     const wh=Math.min(upper?2.095:1.716,.6*unit);
     wall(o,x,big?Y-.973:1.841,.036,wh,big?.856:1.358,big?'#889ea7':'#c9d0cb','nbSash');
     box(o,x,big?Y-1.446:1.123,.064,wh+.216,.093,.139,'#b2b1ab')
    }
    if(upper)wall(o,x,Y-.978,.037,Math.min(3.062,unit*.76),1.619,'#c7d6dc','nbSash');
   }
   if(upper&&front){
    const length=porch?width*.71:width*.496;
    box(o,0,3.69,.423,length,.808,.978,'#e4e3e0','nbPorcelain',2.41);
    box(o,0,Y-.018,.458,length+.289,.177,1.137,'#cbc5bd');
    wall(o,0,4.061+(Y-4.173)/2,.931,length-.114,Y-4.173,'#eff9fa','nbSash',Math.max(1,Math.round(length/3.68)));
    for(let s of sides)box(o,s*(length*.5-.085),Y*.506,.437,.197,Y,.23,'#e2ddd1')
   }
  }else{
   deck(o,0,.559,width+.804,1.889,.031,'#aaa9a1','lowAO');
   if(i%2||works||iron)continue;
   for(let s of sides)rod(at(o,s*(width/2-.269),.186,.056),at(o,s*(width/2-.269),Y,.056),.048,'#b0b0a8');
   if(!upper||front)continue;
   const x=.24*width;
   box(o,x,Y-.94,.279,.927,.521,.437,'#c3c6c1');
   wall(o,x,Y-.941,.503,.842,.44,'#a1a6a2','nbIron')
  }
 }
}

// Use small, independently streamed plots. All opaque soil is below both
// standing water (-.007) and public paving; only the dry walks rise above.
function tilePlot(put,u,v,U,V,y,c,m,tile){
 if(U<=u||V<=v)return;
 const cols=Math.ceil((U-u)/54),rows=Math.ceil((V-v)/56);
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const a=u+(U-u)*i/cols,b=u+(U-u)*(i+1)/cols,l=v+(V-v)*j/rows,h=v+(V-v)*(j+1)/rows;
  const P=[[a,h],[b,h],[b,l],[a,l]].map(([u,v])=>{const p=nxPoint(u,v);return [p.x,y,p.z]});
  put(nxPoint((a+b)/2,(l+h)/2),k=>{
   if(!k)quad(P,c,m,[a/tile,-h/tile,b/tile,-h/tile,b/tile,-l/tile,a/tile,-l/tile],[0,1,0])
  })
 }
}
function addSurface(put,P,y,c,m,t){
 const p=nxPoly(P),x=p.reduce((a,q)=>a+q[0],0)/p.length,z=p.reduce((a,q)=>a+q[1],0)/p.length;
 put({x,z},k=>{if(!k)poly(p,y,c,m,t)})
}
function trace(put,P,width,y,c,m,tile){
 let d0=0;
 for(let j=1;j<P.length;j++){
  const [x,z]=P[j-1],[X,Z]=P[j],L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L;
  const n=Math.ceil(L/44),w=width*.5;
  const p=(a,b)=>[x+u*a-v*b,y,z+v*a+u*b];
  for(let i=0;i<n;i++){
   const a=i*L/n,b=(i+1)*L/n,F=(d0+a)/tile,H=(d0+b)/tile,D=width/tile;
   const pos=p((a+b)*.5,0);
   put({x:pos[0],z:pos[2]},k=>{
    if(k)return;
    quad([p(a,w),p(b,w),p(b,-w),p(a,-w)],c,m,[F,0,H,0,H,D,F,D],[0,1,0]);
    if(i===0&&j>1)oval(x,y-.001,z,w,w,c,m,10,tile)
   })
  }
  d0+=L
 }
}
const mainAxes=streets.filter(e=>e.controlled===124||e.controlled===125);
function lip(u,s){
 const e=mainAxes.find(e=>e.a.x<=u+.000001&&e.b.x>=u-.000001);
 if(!e)return 13;
 const t=(u-e.a.x)/e.u,w=flareWidth(e,t,s);
 if(w>0)return e.w*.5+w;
 return s>0&&u>=4018&&u<=4561?22.46:s<0&&u>=4112&&u<=4650?22.38:e.w*.5
}
// In the flares and bends the masonry changes direction. A fixed offset
// left a triangle of turf between the stone kerb and its new paving. The
// underlay starts OUTSIDE the wheel line; the solid kerb remains visible.
function backwalk(put,s,a,b){
 const ends=[a,b];
 for(const e of mainAxes)for(const f of e.flares||[])if(f.side===s){
  for(let t of [f.l,f.h]){const u=e.a.x+e.u*t;if(u>a&&u<b)ends.push(u)}
 }
 for(let j=a+13.73;j<b;j+=13.73)ends.push(j);
 ends.sort((a,b)=>a-b);
 for(let i=1;i<ends.length;i++){
  const u=ends[i-1],v=ends[i];if(v-u<.001)continue;
  const l=lip(u+.00001,s),h=lip(v-.00001,s);
  const p=(t,d,y)=>{const q=nxPoint(t,d*s);return [q.x,y,q.z]};
  const c=nxPoint((u+v)/2,s*((l+h)*.5+2.48));
  put(c,k=>{
   if(k)return;
   function band(x,X,z,Z,Y,tint,tex,t){
    const pts=[p(u,x,Y),p(v,X,Y),p(v,Z,Y),p(u,z,Y)];
    const uv=[[u/t,x/t],[v/t,X/t],[v/t,Z/t],[u/t,z/t]];
    if(s>0){pts.reverse();uv.reverse()}
    quad(pts,tint,tex,uv.flat(),[0,1,0])
   }
   const end=d=>Math.max(d+4.71,Math.min(26.99,d+6.39));
   const r=end(l),R=end(h);
   band(l+.019,h+.019,r,R,.0117,'#d9d8d0','walk',4.14);
   band(r,R,r+.106,R+.106,.0127,'#c4c5bb','edgeStone',2.27);
   if(r<26.94||R<26.94)band(r+.106,R+.106,27.21,27.21,-.032,'#cfcdaf','nbTurf',5.41)
  })
 }
}
function grounds(put){
 const r=seeded(6433629),rect=(a,b,c,d,y,h,m,t)=>tilePlot(put,a,b,c,d,y,h,m,t);
 const field=(a,b,c,d,col,t=8.2)=>rect(a,b,c,d,-.0275,col,'grainRows',t);
 const soil=(a,b,c,d,col,y=-.0387)=>rect(a,b,c,d,y,col,'nbSilt',7.83);
 const apron=(a,b,c,d,col='#f3f2ee',y=.006)=>rect(a,b,c,d,y,col,'laneSlab',8.76);
 const grass=(a,b,c,d,col='#b8b98f',y=-.045)=>rect(a,b,c,d,y,col,'nbTurf',7.44);
 // Shoulder brick continues out to the photo's back line, not across the
 // side road, dry entry or the two turning slipways at either end.
 for(let [s,a,b]of [[1,3988.2,4352.03],[1,4372,4654.77],[-1,3990.73,4694.36]])backwalk(put,s,a,b);
 // Follow both sides of the angled slipway, under its own stone border.
 addSurface(put,[[4645.51,25.19],[4651.21,22.42],[4656.71,21.29],[4669.21,19.97],[4683.94,16.08],[4693.94,13.27],[4698.18,18.01],[4693.71,38.78],[4684.31,41.36],[4665,32.84],[4655.73,26.92]],.0108,'#d6d4cb','walk',4.14);
 // The main fields west of the branch retain the long narrow banks in
 // the aerial. Keep the bare lot adjacent to E1011 visibly separate.
 grass(3961,25.94,4354,199.97,'#a2a979',-.058);
 grass(4371,26.88,4698,216.17,'#a3b08e',-.058);
 const colors=['#d2c7ae','#9ba77a','#c3b592','#a8ab83','#aabd89','#b6af85'];
 const X=[3963,4014.1,4056.82,4117.16,4180.2,4242.05,4275.77];
 for(let i=1;i<X.length;i++){
  const a=X[i-1],b=X[i],v=i<2?69.1:54.4+r()*2.1;
  if(i===1){grass(a,v,b,185.97,'#bdc59e');continue}
  const e=i<4?185.46:183.9;
  soil(a,v,b-1.5,e,i===4?'#c7b39b':'#c1bb9d');
  if(i!==5)field(a+1,v+2.7,b-2.1,e-3,colors[i-1],7.5+i*.78);
  else{
   field(a+2,v+2.21,b-2,93.57,'#b1b488');
   field(a+2.56,95.68,b-3,e-2,'#c3b08e',9.5)
  }
  for(let k=0;k<2;k++)rect(b-1.5+k*.53,v+1,b-1.04+k*.53,e-.4,-.032,'#929564','grass',4.13)
 }
 soil(4276.41,54.27,4338.231,176.26,'#90857f');
 addSurface(put,[[4281,80],[4296,72],[4328,67],[4331,90],[4326,155],[4312,169],[4282,160]],-.022,'#d7c297','roughTrack',8.867);
 for(let i=0;i<33;i++){
  const o=nxPoint(4283+r()*41,68+r()*98,r()*1.41),a=1.28+4.1*r(),b=1.59+r()*5.3,H=.19+r()**2*2.36;
  put(o,k=>{
   if(k)return;
   const point=(j,high)=>at(o,Math.cos(j*TAU/8)*a*(high?.43:1),high?H:-.043,Math.sin(j*TAU/8)*b*(high?.413:1));
   for(let j=0;j<8;j++){
    quad([point(j,0),point(j,1),point(j+1,1),point(j+1,0)],['#978572','#dacbb3','#ccbdac','#9a8f7b'],'nbSilt',[0,0,0,1,1,1,1,0]);
    quad([point(j,1),at(o,0,H*1.176,0),point(j+1,1)],'#dbcab0','nbSilt')
   }
  })
 }
 field(4376.316,54.13,4408.23,188.3,'#adb67e');
 field(4410.47,54.75,4450.06,103.12,'#c1ad91',6.43);
 field(4410.72,104.61,4450.1,184.16,'#929e79',7.12);
 field(4462.95,100.14,4480.9,143.43,'#d5c09f',4.54);
 field(4491.03,57.78,4515.62,118.18,'#c8b08e',6.27);
 field(4525.55,59.76,4545.9,203.51,'#afb080',5.8);
 field(4582.4,48.13,4622.81,78.67,'#8eaa7b',4.971);
 field(4607.63,27.63,4624.126,46.95,'#96a886',5.15);
 field(4613.42,80.16,4653.61,100.1,'#b5a37b');
 field(4625.93,50.18,4655.93,78.21,'#bab584');
 field(4583.74,128.72,4617.29,190.19,'#b2ad85');
 field(4620.08,141.22,4653.84,201.48,'#beb185',9.13);
 // Public-facing yards. A rectangle that connects the porch to the walk
 // is not a vehicle graph, an invented POI, or an entrance into a home.
 for(const [j,b]of nanxiangBendBlocks.entries()){
  if(b.v<0||b.entry!==1&&b.entry!==3)continue;
  const east=b.entry===3,edge=b.u+(east?1:-1)*b.W*.5,aim=b.u>4638?4687.2:b.u>4524?4570.341:4485.09;
  if(Math.abs(edge-aim)>12.84)continue;
  const s=east?1:-1,V=b.v+.31+(j%3-1)*.88;
  apron(Math.min(edge,aim)-.36,V-2.242,Math.max(edge,aim)+.29,V+2.48,j%3?'#ebe8e4':'#d0d1ce',.0021+j%4*.00049);
  if(j%2)soil(Math.min(edge,aim)+1.78,V+2.55,Math.max(edge,aim)-1.663,V+3.17,'#988e77')
 }
 apron(4584.33,27.16,4604.69,46.27,'#c1bbb0',.00321);
 apron(4626.9,27.16,4638.811,34.82,'#d6d6cd',.00305);
 // North-west service yard and the irregular training pavement above
 // the water. Even the turns come from the visible lighter/darker tracks.
 grass(3961,-207.46,4695,-26.87,'#acb494',-.056);
 soil(3960,-196.52,4044.34,-51.36,'#b9b4a5');
 apron(3959.9,-144.03,4002.93,-56.11,'#c1bab2',-.0113);
 addSurface(put,[[3959.35,-59],[3963.24,-44.74],[3984.06,-32.02],[4026.65,-30.59],[4021.86,-54.12]],-.015,'#c1bbab','roughTrack',6.25);
 field(4049.71,-198.78,4090.39,-49.8,'#aba888');
 field(4011.23,-134.13,4044.16,-69.3,'#999e72');
 apron(4101.15,-175.18,4300.37,-108.61,'#c5c3bc',-.018);
 apron(4158.26,-112.71,4191.76,-51.12,'#e0dfd6',-.011);
 soil(4104.87,-173.22,4195.88,-121.99,'#dcc7a4',-.0122);
 const drive=[[4111.65,-124.75],[4107.44,-126.34],[4107.03,-130.19],[4109.38,-132.67],[4118.71,-135.13],[4119.7,-138.2],[4113.68,-146.58],[4113.2,-150.16],[4116.48,-154.63],[4124.5,-156.04],[4145.04,-156.26],[4148.92,-158.94],[4154.46,-159.14],[4173.11,-151.96],[4184.28,-151.51],[4192.84,-156.93],[4195.28,-151.29],[4195.15,-129.11],[4190.82,-125.61],[4111.65,-124.75]];
 trace(put,nxPoly(drive),4.41,.0034,'#99938d','street',6.15);
 trace(put,nxPoly([[4123.09,-135.19],[4156.97,-135.34],[4184.95,-135.9],[4195.16,-140.44]]),4.21,.0048,'#918f88','street',5.96);
 for(let x of [4214.7,4234.62,4255.4,4276.55]){
  for(let i=0;i<4;i++){
   const u=x+i*3;
   rect(u,-153.8,u+.099,-148.1,.0031,'#b3ada5','linePaint',1)
  }
  rect(x,-148.165,x+9.08,-148.071,.0031,'#b3ada5','linePaint',1)
 }
 field(4404.33,-92.57,4457.31,-51.66,'#cfbc99');
 field(4460.6,-97.21,4493.73,-51.31,'#b5af8d');
 field(4495.41,-96.8,4557.77,-51.37,'#c5ae93');
 field(4588.37,-122,4672.79,-60.88,'#b1aa85');
 addSurface(put,[[4334.6,-192],[4413.6,-170.02],[4453.88,-155.16],[4456.6,-135.9],[4391.34,-156.3],[4334.6,-174.4]],-.025,'#beaa84','grainRows',6.13);
 addSurface(put,[[4398.855,-139.081],[4551,-102.13],[4556.26,-78.16],[4403.16,-111.48]],-.022,'#8f9968','grainRows',5.1);
 trace(put,nxPoly([[4330.22,-170.16],[4454.33,-132.56],[4553.51,-103.73],[4571.8,-93.14],[4624.16,-79.62]]),2.89,-.0119,'#e0d8c3','roughTrack',4.78);
 for(const [j,[w,P,m]]of nxWalks.entries()){
  const concrete=m==='laneSlab';
  trace(put,P,w+.79,-.012+j*.00034,concrete?'#c1bca3':'#94896b','nbSilt',3.97);
  trace(put,P,w,.0157+j*.00051,concrete?'#fff9ee':'#dfd6be',m,concrete?7.83:4.66)
 }
}

const tracks=nxWalks.flatMap(([w,P],idx)=>P.slice(1).map(([X,Z],i)=>{
 const [x,z]=P[i],u=X-x,v=Z-z;
 return {x,z,u,v,w:w*.5,key:idx,l:u*u+v*v}
}));
function inWalk({x,z},r){
 return tracks.some(t=>{
  const s=Math.max(0,Math.min(1,((x-t.x)*t.u+(z-t.z)*t.v)/t.l));
  return (x-t.x-t.u*s)**2+(z-t.z-t.v*s)**2<(r+t.w)**2
 })
}
function clear(o,r=.32){
 const {x,z}=o;
 if(onRoad(x,z,r)||wet(x,z,r)||inWalk(o,r))return false;
 const q=bin(x,z);
 return !q.buildings.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r&&(!b.outline||touchesOutline(x,z,r,b.outline)))&&
  !q.trees.some(b=>(x-b.x)**2+(z-b.z)**2<(r+b.r+.319)**2)
}
function pin({x,z},r,type){
 register('trees',{x,z,r,nanxiangBendTree:type},x,z,2+r,2+r)
}
function screen(o,w,d,surface,crest){
 const c=Math.abs(Math.cos(o.a)),s=Math.abs(Math.sin(o.a));
 const p={x:o.x,z:o.z,w:c*w+s*d,d:c*d+s*w,nanxiangBendEdge:true};
 if(surface){p.climbSurface=surface;p.crest=crest}
 p.outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const x=shift(o,a*w/2,b*d/2);return [x.x,x.z]});
 register('buildings',p,p.x,p.z,p.w/2+2,p.d/2+2)
}
export function cup(p,y,k){
 if(!mats.nbLamp)paint();
 const {x,z}=p,pole='#263638',cap='#182524';
 const taper=(a,b,d,e,c,m='fine',n=10)=>beam([x,y+a,z],[x,y+b,z],d,e,c,m,n);
 if(!k){
  taper(-.07,.733,.187,.167,pole);
  taper(.73,.807,.19,.134,cap);
  taper(.796,2.833,.138,.124,'#fffcf4','nbLamp',12);
  taper(2.801,2.866,.165,.158,pole);
  taper(2.858,3.264,.131,.174,'#fffcf4','nbLamp',12);
  taper(3.258,3.689,.172,.328,'#fffcf4','nbLamp',12);
  taper(3.679,3.72,.343,.346,cap,undefined,12);
  oval(x,y+3.718,z,.335,.335,'#a9aeae','fine',12)
 }else{
  for(const [v,r]of [[.101,.194],[.69,.186],[.817,.145],[1.77,.139],[2.744,.151],[3.129,.175],[3.351,.218],[3.513,.281]]){
   taper(v,v+.022,r,r,cap,undefined,12)
  }
  plane(x,y+.029,z,1.16,.991,W,'lowAO');
  plane(x,y+.071,z,6.81,7.59,W,'lightCone')
 }
}
function tuft(o,w,h,a,tint,m='nbGrass'){
 for(let i=0;i<2;i++)face(o.x,h*.467-.01,o.z,w,h,tint,m,-a-1.39*i);
}
function clump(o,w,h,tint,seed){
 const r=seeded(seed);
 for(let i=0;i<4;i++){
  const a=o.a+i*PI*.25+r()*.24,p=shift(o,w*(r()-.5)*.38,w*(r()-.5)*.38);
  face(p.x,h*(.427+r()*.18),p.z,w*(1+r()*.37),h*(1.1+r()*.36),shade(tint,.82+.38*r()),i%2?'planeTree':'urbanLeaf',-a)
 }
 deck(o,0,0,w*1.63,w*1.51,.027,W,'lowAO')
}
function crown(o,h,w,tint,seed){
 const r=seeded(seed),n=7,a=o.a+r()*PI;
 const l=[[-.017,.65,.34],[.456,1,.79],[.864,.759,1.053]];
 const points=l.map(([H,R,Y],j)=>Array.from({length:n},(_,i)=>{
  const t=a+i*TAU/n,u=Math.sin(t),v=Math.cos(t),s=w*R*(.9+r()*.166),ny=[-.28,.073,.739][j],d=Math.sqrt(1-ny*ny);
  return [[o.x+u*s,h*(H+.072*(r()-.5)),o.z+v*s],shade(tint,Y*(.878+r()*.168)),[u*d,ny,v*d]]
 }));
 const tip=[[o.x,h*1.043,o.z],shade(tint,1.19),[0,1,0]];
 for(let i=0;i<n;i++){
  const j=(i+1)%n,F=i/n*3,G=(i+1)/n*3;
  for(let m=0;m<3;m++){
   const q=m<2?[points[m][i],points[m][j],points[m+1][j],points[m+1][i]]:[points[2][i],points[2][j],tip];
   quad(q.map(a=>a[0]),q.map(a=>a[1]),'hedge',[F,m*.4,G,m*.4,G,.4+m*.4,F,.4+m*.4],q.map(a=>a[2]))
  }
 }
 for(let i=0;i<3;i++){
  const t=a+TAU/3*i;face(o.x+w*Math.sin(t)*.581,h*.68,o.z+w*Math.cos(t)*.609,w*1.46,h*.872,shade(tint,1.343),'planeTree',t)
 }
 deck(o,0,0,w*3.77,w*3.78,.024,W,'lowAO')
}
function bankPlants(put,r){
 for(const [idx,[,P]]of nanxiangBendPonds.entries()){
  let area=0;
  for(const [i,[x,z]]of P.entries()){const [X,Z]=P[(i+1)%P.length];area+=x*Z-X*z}
  for(const [i,[x,z]]of P.entries()){
   const [X,Z]=P[(i+1)%P.length],L=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x),out=area>0?-1:1;
   const d=idx<6?1.18:.714;
   const N=Math.ceil(L/(idx>=6?2.88:3.69));
   for(let j=0;j<N;j++){
    const t=(j+.5)/N,o={x:x+t*(X-x),z:z+t*(Z-z),a},q=shift(o,0,out*d*.704);
    const p=shift(o,0,out*(.121+.341*r()),r()*.442),tall=r(),h=(idx<6?.249:.132)+.518*tall;
    if(inWalk(q,.21))continue;
    put(o,k=>{
     if(!k){
      deck(o,0,out*d*.535,L/N+.085,d*1.47,-.0146,'#b1aa91','nbSilt',3.16);
      deck(o,0,out*d*.239,L/N+.129,d*.589,-.0108,'#7b795e','roughTrack',2.82);
      if(tall>.37)tuft(p,2.27,h,p.a,'#bcc190')
     }else{
      const s=shift(q,rnd*.331,.117*out);
      tuft(s,1.46,h*.67,s.a+.418,'#c2be88');
      if(tall>.81)tuft(q,2.13,h*.94,q.a,'#b2be86','planeTree')
     }
    });
    const rnd=r()-.5
   }
  }
 }
}
function green(put){
 const r=seeded(917736),leaves=['#dce5c8','#e5ecbd','#d1e4b6','#d2deb0','#c2d8b7','#edf0c5'],deep=['#99b880','#b0c492','#bac884','#9db482','#b6b886'];
 const pick=a=>a[Math.floor(r()*a.length)];
 const plant=(o,h,w,kind,col,well=false,slim=false)=>{
  if(!clear(o,well?.481:.65))return;
  const {x,z}=o,A=r()*PI,y=well?Math.max(.013,pavementHeight(x,z)):-.012;
  pin(o,Math.max(.119,h*.019),kind);
  put(o,k=>{
   if(!k)livingTree(x,z,h,w,A,col,kind,y,slim,well?o.a:null);
   else if(well&&x<4459&&z>2397&&z<2474){
    // The eastbound tree wells in the summer view have soft low tufts
    // instead of a dark empty pit; keep them within the stone surround.
    const R=seeded(Math.floor(x*86+z*147));
    for(let i=0;i<9;i++){
     const t=A+i*2.399,r=.16+.275*R(),a=shift(o,r*Math.cos(t),r*Math.sin(t)),h=.126+R()*.127;
     face(a.x,y+h*.51+.021,a.z,.447,h,'#b8dc83','planeTree',-A-i*1.35)
    }
   }
  })
 };
 const bush=(o,w,h,col,round=false)=>{
  if(!clear(o,Math.min(.62,w*.4)))return;
  const seed=~~(r()*1000007);
  put(o,k=>{if(!k){if(round)crown(o,h,w,col,seed);else clump(o,w,h,col,seed)}})
 };
 const sapling=(o,h=6.74,w=2.74)=>plant(o,h,w,'street',pick(leaves),true);
 const cupAt=o=>{
  if(!clear(o,.42))return;
  const y=Math.max(.011,pavementHeight(o.x,o.z));
  pin(o,.18,'lamp');
  put(o,k=>cup(o,y,k))
 };
 // The offset crossing has two independent approaches. Do not drop a
 // well at either end, or across the mouth of E1011, even on low detail.
 for(const [s,a,b,step]of [[1,4002.66,4347.86,6.19],[1,4376.9,4451.8,6.07],[1,4456.5,4663.7,6.41],[-1,4012.8,4111.1,6.36],[-1,4114.73,4685.7,6.31]]){
  for(let j=0,u=a;u<=b;j++,u=a+j*step){
   if(Math.abs(u-(s<0?4327:4311.8))<4.81)continue;
   if(s===1&&(Math.abs(u-4570.5)<3.5||u>4650&&u<4674))continue;
   if(s<0&&Math.abs(u-4178)<6.55)continue;
   const h=5.58+1.81*r();
   const slope=Math.atan((lip(u+.29,s)-lip(u-.29,s))*s/.58);
   sapling(nxPoint(u,s*(lip(u,s)+1.086),slope),h,h*(.236+.164*r()));
   if(j%6===2&&u+1.43<b&&(s<0||Math.abs(u-4573.24)>15))cupAt(nxPoint(u+1.63,s*(lip(u+1.63,s)+.661)))
  }
 }
 // A cup on the east lip of the village mouth appears in both directions.
 cupAt(nxPoint(4574.286,23.114));
 for(let [a,b]of [[4033.87,4308.3],[4315.39,4348.841],[4374.2,4449.54]]){
  // Lawn, low rose-and-privet bank, evergreen understory, then the taller
  // broad-leaf edge. Intervals are deliberately different on all four rows.
  tilePlot(put,a,27.06,b,31.79,-.0392,'#f0dabc','nbTurf',4.912);
  tilePlot(put,a,31.75,b,47.87,-.0405,'#b5be92','nbTurf',7.12);
  for(let u=a+.47;u<b;u+=.91+r()*1.67){
   const o=nxPoint(u,30.27+r()*3.01,r()*.37),w=1.56+r()*1.35,h=.33+r()*.744;
   bush(o,w,h,pick(['#d3dd8c','#cadb95','#e1d684','#97ad65','#93b570']))
  }
  for(let u=a+1.39;u<b;u+=3.85+r()*4.89){
   const o=nxPoint(u,33.37+r()*3.77);
   bush(o,1.06+r()*1.176,1.22+1.69*r(),pick(deep),Math.floor(u)%3===0)
  }
  for(let u=a+1.78;u<b;u+=5.79+r()*2.146)plant(nxPoint(u,36.226+4.22*r()),6.16+r()*3.45,2.66+r()*1.31,'setback',pick(leaves));
  for(let j=0;j<2;j++)for(let u=a+2.23;u<b;u+=4.17+r()*3.17)plant(nxPoint(u,42.46+j*3.97+1.77*r()),8.14+r()*4.76,3.13+r()*1.83,'back',pick(deep))
 }
 // Scrub and staked young trees along the north pond bank. The central
 // entrance and the track beside the eastern water remain entirely open.
 for(let [a,b]of [[3967.32,4007.93],[4034.11,4170.32],[4185.3,4323.2],[4331.54,4567.46],[4574.91,4689.33]]){
  tilePlot(put,a,-45.45,b,-27.1,-.0413,'#c1bc87','nbTurf',5.49);
  tilePlot(put,a,-32.87,b,-27.11,-.0284,'#d0bc9e','nbSilt',5.48);
  for(let u=a+1.34;u<b;u+=1.52+r()*4.88){
   const o=nxPoint(u,-29.46-4.68*r(),r()*.89),w=1.54+1.42*r(),h=.13+.317*r();
   if(clear(o,.29))put(o,k=>{if(!k)tuft(o,w,h,o.a,'#beaf83')})
  }
  for(let u=a+1.34;u<b;u+=5.46+r()*2.19){
   const o=nxPoint(u,-34.58-r()*2.66);
   if(r()>.51)bush(o,1.17+.49*r(),.653+1.404*r(),pick(['#ce8780','#bac077','#ad8580','#b6ca75']),r()>.67)
  }
  for(let j=0;j<2;j++)for(let u=a+j*1.87;u<b;u+=4.94+.37*r()){
   const p=nxPoint(u,-37.56-4.263*j-.319*r());
   plant(p,5.63+r()*2.42,1.96+.74*r(),j?'back':'setback',pick(leaves),false,true);
   if(j||u+5.25>=b||u<4082||u>4560||!clear(shift(p,2.57,0),.38))continue;
   put(p,k=>{
    if(!k)return;
    for(let d of [1.218,1.623])rod(at(p,0,d,-.22),at(p,5.27,d,-.22),.027,'#8a7353','bark',4);
    rod(at(p,.156,-.04,-.286),at(p,.164,2.106,-.286),.044,'#836a44','bark',5)
   })
  }
  for(let u=a;u<b;u+=3.876+r()*2.95)plant(nxPoint(u,-43.19-1.259*r()),7.023+r()*4.85,2.91+1.03*r(),'back',pick(deep))
 }
 // Only the branch's mouth is covered by the road panorama. The aerial
 // gives irregular rows and a disturbed surface, not shop signs or lamps.
 const e=streets[1011];
 for(const s of sides)for(let t=13.62+s*2.69;t<e.L-12.88;t+=7.005+r()*1.43){
  const o={...e.point(t,s*8.256),a:e.angle};
  sapling(o,5.023+r()*1.8,1.691+r()*.92);
  for(let j=0;j<3;j++){
   const a=e.point(t+j*1.992,s*(10.969+2.63*r()));
   bush({...a,a:e.angle},1.992+r()*.6,.571+1.49*r(),pick(deep))
  }
  const b=e.point(t+3.276,s*(14.21+2.68*r()));
  plant({...b,a:e.angle},6.19+r()*3.42,2.51+r()*.96,'back',pick(leaves))
 }
 // Rows separating the fields and yards, outside the paths and driveways.
 for(const [x,start,end,step]of [[4043,-184,-46,5.8],[4096,-193,-37,5.48],[4303,-198,-57,4.66],[4395,-193,-158,3.45],[4405,-199,-154,3.57],[4412,-200,-153,4.41],[4421,-202,-152,3.88],[4429,-201,-161,3.32],[4450,51,201,7.47],[4515,66,194,10.21],[4694,78,198,4.91],[4582,51,191,9.86],[4340,58,179,8.36],[4055,65,166,13.813],[4180,57,182,19.14]]){
  for(let v=start;v<end;v+=step*(.85+r()*.34))plant(nxPoint(x+r()*1.76,v),6.28+4.861*r(),2.342+1.57*r(),'back',pick(leaves))
 }
 for(const s of sides){
  const e=streets[s===1?429:412],v=s===1?1:-1;
  for(let t=74.28;t<219.17;t+=6.49){
   const o={...e.point(t,v*(e.w*.5+1.27)),a:e.angle};
   sapling(o,6.81+2.38*r(),2.362+1.19*r())
  }
 }
 bankPlants(put,r)
}


// The domestic hot-water cylinder sits on a tilted tube rack. It is a
// silhouette on the two-storey roofs, not an identical prop on every house.
function solar(b,o=shift(b,b.W*.092,.57)){
 const y=b.h+.628;
 const body=(x,h,z)=>at(o,x,h,z),tank='#e3dfcf';
 rod(body(-.936,y,0),body(.936,y,0),.227,tank,'fine',10);
 for(let s of sides){
  rod(body(s*.889,y,0),body(s*.955,y,0),.233,'#6e777a','fine',10);
  rod(body(s*.956,y,0),body(s*.965,y,0),.197,'#c8cecb','fine',10);
  for(let v of [-.32,1.27])rod(body(.736*s,y-.22,0),body(.736*s,b.h-.41-v*.326,v),.032,'#807d74');
  rod(body(.872*s,y-.06,.119),body(.872*s,y-1.134,1.34),.036,'#454e56')
 }
 for(let i=0;i<15;i++){
  const x=(i-7)*.111;
  rod(body(x,y-.041,.15),body(x,y-1.114,1.31),.048,i%2?'#223953':'#32455a','fine',5)
 }
 rod(body(-.934,y-1.136,1.35),body(.934,y-1.136,1.35),.066,'#9ca4a4')
}
function yardWall(put,u,v,a,b,h,fence=false,blue=false){
 const A=nxPoint(u,v),B=nxPoint(a,b),w=Math.hypot(B.x-A.x,B.z-A.z);
 const o={x:(A.x+B.x)/2,z:(A.z+B.z)/2,a:Math.atan2(B.z-A.z,B.x-A.x)};
 screen(o,w,.226,blue?null:fence?'rail':'stone',fence?2.082:h+.071);
 put(o,k=>{
  const y=fence?.681:h;
  if(!k){
   box(o,0,y*.5-.017,0,w,y+.08,.226,fence?'#dcded8':'#ada897',fence?'nbPorcelain':'nbPlaster',fence?2.57:3.6);
   box(o,0,.187,0,w,.384,.254,fence?'#9a9a90':'#7f7c6f');
   box(o,0,y+.036,0,w+.046,.071,.298,'#aaa99e');
   if(fence){
    wall(o,0,y+.586,0,w,1.137,'#c0b8a3','nbWireFence',Math.max(1,Math.round(w/2.04)));
    const n=Math.ceil(w/3.86);
    for(let i=0;i<=n;i++){
     const u=-w*.5+w*i/n;
     box(o,u,1.008,0,.317,2.047,.317,'#e4e1d4','nbPorcelain',2.554);
     box(o,u,2.033,0,.381,.093,.373,'#8b8c80')
    }
   }
   if(blue)box(o,0,h+.633,.08,w,.987,.063,'#417ba8','nbIron',2.47)
  }else{
   deck(o,0,0,w+.886,1.831,.031,W,'lowAO');
   if(fence)return;
   for(let i=-w*.5+.8;i<w*.5;i+=4.351)box(o,i,y*.486,0,.258,y+.056,.288,'#a5a295','nbPlaster',1.58)
  }
 })
}
function willow(o,h,w,seed){
 const r=seeded(seed),x=o.x,z=o.z,t=[x+.17,h*.629,z+.064],base=[x-.084,h*.297,z+.194];
 beam([x,-.07,z],base,.144,.118,'#cfc9b8','bark',7);
 beam([x,.003,z],[x-.059,1.071,z+.125],.148,.139,'#e8e5de','fine',7);
 beam(base,t,.119,.059,'#c5b59e','bark',6);
 for(let j=0;j<13;j++){
  const a=j*2.399+r()*.143,X=Math.cos(a),Z=Math.sin(a),l=w*(.617+.283*r()),Y=h*(.657+.185*r()),L=Math.min(Y-.912,h*(.312+.49*r())),c=j%2?'#e5ecae':'#c1db82';
  const end=[x+l*X,Y,z+l*Z],bend=[x+l*X*.461,Y+.174,z+l*Z*.461];
  if(j%2===0){
   beam(j%4?base:t,bend,.056,.034,'#c2b195','bark',4);beam(bend,end,.037,.012,'#cbb697','bark',4)
  }
  const W=1.487+r()*.766;
  face(end[0],Y-L*.418,end[2],W,L,c,'willow',-a+1.551);
  if(j%3===0)face(bend[0],Y+.058,bend[2],w*1.326,h*.442,c,'leaf2',-a+.528)
 }
 for(const s of sides){
  const p=at(o,.288*s,0,-.582*s);
  rod(p,at(o,-.022,2.273,.126),.036,'#8f7b53','bark',4)
 }
 deck(o,0,0,5.39,4.4,.031,W,'lowAO')
}
function cable(o,p,h,off,j,k){
 const n=7;
 const pt=t=>[o.x*(1-t)+p.x*t+off,h-.676*4*t*(1-t)-.038*j,o.z*(1-t)+p.z*t];
 for(let i=0;i<n;i++)rod(pt(i/n),pt((i+1)/n),k,'#3c3b37','fine',3)
}
function wires(put,P,H,perp=false){
 const pos=P.map(([u,v])=>nxPoint(u,v,perp?PI/2:0));
 for(const [i,o]of pos.entries()){
  if(clear(o,.183))pin(o,.155,'concretePole');
  put(o,k=>{
   if(!k){
    const a=at(o,0,-.059,0),b=at(o,0,H,0);
    beam(a,b,.175,.094,'#a4a096','nbPlaster',8);
    for(let y of [H-2.06,H-.69])box(o,0,y,0,1.78,.091,.091,'#615f55');
    for(let m of [-.766,0,.766])for(let y of [H-2.023,H-.658]){
     rod(at(o,m,y,0),at(o,m,y+.212,0),.043,'#625e51');
     rod(at(o,m,y+.103,0),at(o,m,y+.216,0),.064,'#908e83')
    }
   }else{
    for(let y of [1.577,H-2.108,H-.737])rod(at(o,0,y,0),at(o,0,y+.043,0),y<2?.186:.136,'#525754');
    deck(o,0,0,.878,.961,.037,W,'lowAO')
   }
  });
  if(!i)continue;
  const a=pos[i-1];
  put(shift(a,0,0),k=>{
   const trans=o=>({x:o.z,z:o.x});
   const q=perp?trans(a):a,t=perp?trans(o):o;
   for(const j of k?[0]:[-1,1]){
    for(const y of k?[H-1.813]:[H-.462,H-1.813]){
     if(!perp)cable(q,t,y,j*.764,j,.0127);
     else{
      const pt=s=>[q.z*(1-s)+t.z*s,y-.419*4*s*(1-s),q.x*(1-s)+t.x*s+j*.764];
      for(let l=0;l<7;l++)rod(pt(l/7),pt((l+1)/7),.011,'#3c3832','fine',3)
     }
    }
   }
  })
 }
}
function village(put){
 const r=seeded(759168),sign=nxPoint(4564.806,27.918,PI+.294);
 screen(sign,3.914,.113);
 put(sign,k=>{
  if(!k){
   for(const s of sides){
    const p=shift(sign,s*1.861,0);
    post(p.x,p.z,-.021,3.34,.055,steel,'fine',7);
    box(sign,0,s<0?.742:3.241,0,4.123,.068,.076,steel)
   }
   box(sign,0,1.984,-.03,3.573,2.315,.067,'#6d777b');
   wall(sign,0,1.985,.012,3.567,2.307,W,'nbTaiFeng');
   for(let x of [-1.118,0,1.118])box(sign,x,1.978,-.105,.061,2.31,.053,steel);
   for(let y of [1.277,1.982,2.771])box(sign,0,y,-.127,3.612,.061,.051,'#525d5e')
  }else{
   for(let x of [-1.51,-.736,.734,1.511])for(let y of [.791,3.158])box(sign,x,y,.043,.026,.179,.025,'#a7a6a0');
   deck(sign,0,0,4.97,1.81,.03,W,'lowAO')
  }
 });
 for(const [u,v]of [[4567.13,23.218],[4567.09,23.983],[4573.692,23.996],[4573.701,23.187]]){
  const o=nxPoint(u,v);
  if(!clear(o,.23))continue;
  const y=Math.max(.019,pavementHeight(o.x,o.z));
  pin(o,.178,'stone');
  put(o,k=>{if(!k)box(o,0,y+.162,0,.313,.374,.264,'#aaa99e','nbPlaster',.443)})
 }
 wires(put,[[4567.68,28.73],[4566.72,55.81],[4566.76,82.31],[4566.86,113.26],[4566.48,143.43],[4566.59,174.42],[4566.62,204.66]],8.762);
 wires(put,[[4465.74,28.544],[4502.48,28.558],[4536.5,28.67],[4567.68,28.73],[4574.45,28.73],[4610.91,28.775],[4649.27,28.83]],9.68,true);
 for(let [u,v,U,V,H,g,blue]of [
  [4530.74,31.674,4551.6,31.674,1.991],[4551.6,31.674,4558.18,31.674,1.72,true],
  [4564.73,43.186,4564.73,49.117,1.611,true],[4564.73,49.117,4564.73,61.091,2.079,false,true],
  [4564.71,61.091,4564.71,73.148,1.925,true],[4564.71,79.91,4564.71,85.65,1.701,true],
  [4564.44,115.93,4564.44,127.24,2.018,true],[4564.48,133.97,4564.48,139.38,1.86,true],
  [4564.44,140.43,4564.44,148.37,1.82,true],[4564.53,156.49,4564.53,163.9,1.93,true],
  [4564.51,164.61,4564.51,170.22,1.6,true],[4564.57,177.46,4564.57,186.97,1.876],
  [4460.26,30.819,4478.34,30.819,1.649],[4494.46,30.566,4506.89,30.566,1.77],
  [4482.61,48.47,4482.61,57.445,1.59,true],[4482.59,66.93,4482.59,73.788,1.77]
 ])yardWall(put,u,v,U,V,H,g,blue);
 for(let v of [73.127,79.922,127.26,133.99,148.38,156.49,170.22,177.46]){
  const o=nxPoint(4564.62,v,PI/2);
  pin(o,.249,'gate');
  put(o,k=>{
   if(!k){
    box(o,0,1.015,0,.503,2.087,.539,'#a46351','nbPorcelain',1.29);
    box(o,0,2.045,0,.567,.092,.594,'#8f7970');
    const p=at(o,0,2.127,0),q=at(o,0,2.368,0);
    beam(p,q,.135,.091,'#f7e7bc','litDecor',7)
   }
  })
 }
 for(const b of nanxiangBendBlocks){
  if(b.v<=0)continue;
  if((b.type==='porch'||b.type==='home')&&(b.u>4530&&b.v<162||b.u<4490&&b.v<50))put(b,k=>{if(!k)solar(b)});
  if(b.type==='blue'&&b.v<100||b.type==='cottage'&&b.v>80&&b.v<130&&b.u>4540&&b.u<4570){
   const o=shift(b,0,0,b.entry*PI/2),d=(b.entry%2?b.W:b.D)*.5;
   const width=Math.min(7.17,(b.entry%2?b.D:b.W)-.62),y=Math.min(2.881,b.h-.467);
   put(b,k=>{
    if(!k){
     const c=b.u>4580?'#6c9fc5':'#3777a6';
     quad([at(o,-width/2,y-.225,d+1.216),at(o,width/2,y-.225,d+1.216),at(o,width/2,y,d),at(o,-width/2,y,d)],c,'nbIron',[0,0,width/1.23,0,width/1.23,1,0,1]);
     box(o,0,y-.255,d+1.246,width,.124,.069,c);
     for(const s of sides)rod(at(o,s*(width/2-.117),y-.58,d+.023),at(o,s*(width/2-.117),y-.229,d+1.242),.024,'#586467')
    }
   })
  }
 }
 for(let v=36.257;v<194;v+=6.39+.94*r()){
  const o=nxPoint(4574.44+.43*r(),v),seed=~~(r()*1e6),h=5.89+r()*2.113,w=2.46+r()*.81;
  if(!clear(o,.644))continue;
  pin(o,.149,'willow');
  put(o,k=>{if(!k)willow(o,h,w,seed)});
  const t=shift(o,.29,2.32),q=shift(o,-.66,-1.69);
  if(clear(t,.626))put(t,k=>{if(!k)crown(t,.598+((seed%61)/186),.664,'#d5e990',seed)});
  if(clear(q,.34))put(q,k=>{if(!k)clump(q,1.636,.419,'#a1ce70',seed+179)})
 }
 for(let v=33.57;v<195.18;v+=1.746+r()*1.391){
  const o=nxPoint(4573.103+.78*r(),v,PI*.5),p=nxPoint(4565.306+1.299*r(),v,PI*.5);
  const seed=~~(r()*10000),g=r();
  if(clear(o,.491))put(o,k=>{
   if(k)return;
   const rng=seeded(seed);
   for(let n=0;n<5;n++){
    const q=shift(o,(n-2)*.419,(rng()-.57)*.42),h=.151+g*.174+rng()*.133;
    face(q.x,h*.367,q.z,.971+g*.359,h*1.352,'#c9e598','planeTree',-o.a+.643*(rng()-.5));
    face(q.x,h*.261,q.z,.609+g*.207,h*1.132,'#b9db81','urbanLeaf',-o.a+1.452+rng()*.17)
   }
  });
  const s=nanxiangBendBlocks.some(b=>b.v>0&&b.u>4540&&b.u<4565&&Math.abs(v-b.v)<3.42);
  if(!s&&clear(p,.67))put(p,k=>{if(!k)clump(p,1.989,.586+g*.76,'#a9c989',seed)})
 }
 for(const [a,b]of [[4456.24,4481.7],[4488.39,4512.5],[4527.7,4561.68],[4581.24,4586.32],[4604.7,4623.6],[4641.69,4652.41]]){
  for(let u=a;u<b;u+=.987+r()*1.97){
   const o=nxPoint(u,28.153+1.673*r()),s=~~(r()*10000011),h=.226+r()*.526;
   if(clear(o,.51))put(o,k=>{if(!k)clump(o,2.281,h,'#b9d381',s)})
  }
 }
}


// Arced boards are two different structures at opposite corners. The
// photographs do not warrant a current business POI or a telephone number.
function banner(put,centre,radius,span,h,y,material){
 const N=15;
 const sample=t=>{const a=(t-.5)*span;return shift(centre,Math.sin(a)*radius,(Math.cos(a)-1)*radius,-a)};
 for(let i=0;i<N;i++){
  const A=sample(i/N),B=sample((i+1)/N),C=sample((i+.5)/N),w=Math.hypot(A.x-B.x,A.z-B.z);
  const point=(p,H,d=.02)=>at(p,0,H,d);
  screen(C,w,.297);
  put(C,k=>{
   if(!k){
    quad([point(A,y),point(B,y),point(B,y+h),point(A,y+h)],W,material,[i/N,0,(i+1)/N,0,(i+1)/N,1,i/N,1]);
    quad([point(B,y,-.256),point(A,y,-.256),point(A,y+h,-.256),point(B,y+h,-.256)],'#8f9797','nbIron',[0,0,1,0,1,2,0,2]);
    quad([point(A,y+h),point(B,y+h),point(B,y+h,-.256),point(A,y+h,-.256)],'#9c9c91','fine');
    rod(point(A,y,-.04),point(B,y,-.04),.075,'#9a9b98');
    rod(point(A,y+h,-.06),point(B,y+h,-.06),.077,'#b8b6ac');
    if(i%2===0){
     rod(point(A,-.063,-.226),point(A,y+h,-.226),.129,'#737670','fine',6);
     rod(point(A,.03,-.622),point(A,y+.79,-.248),.10,'#656968','fine',5)
    }
   }else{
    for(let j=0;j<3;j++){
     const a=y+h*j/3,b=y+h*(j+1)/3;
     rod(point(A,a,-.31),point(B,a,-.31),.046,'#667071');
     rod(point(A,a,-.31),point(B,b,-.31),.031,'#808989')
    }
    if(!(i%2)){
     rod(point(C,y+h,.014),point(C,y+h+.207,.482),.033,'#555651');
     box(C,0,y+h+.206,.511,.411,.126,.24,'#353b3b')
    }
   }
  })
 }
}
function yards(put){
 banner(put,nxPoint(4012.1,42.37,PI-.486),34.836,1.08,6.35,1.639,'nbArc');
 banner(put,nxPoint(3980.13,-30.217,.384),26.98,1.393,6.891,.925,'nbPress');
 tilePlot(put,3988,26.67,4033.79,62.23,-.0474,'#b2ca9c','nbTurf',5.816);
 trace(put,nxPoly([[3996.17,27.33],[3990.82,32.18],[3982.47,42.43],[3970.54,59.12],[3960.7,69.7]]),2.14,.0082,'#bcbaa8','walk',4.373);
 for(let i=0;i<24;i++){
  const q=(i/23-.5)*1.07;
  const o=shift(nxPoint(4012.1,42.37,PI-.486),Math.sin(q)*37.43,Math.cos(q)*37.43-34.836,-q);
  if(clear(o,.58))put(o,k=>{if(!k){
   if(i%7===1||i%7===2||i%7===5)crown(o,1.436+Math.sin(i)*.391,1.257,'#9bad73',19231+i);
   else clump(o,2.134,.59,'#d1de81',33351+i)
  }})
 }
 // The yellow steel trusses can be seen from both roads. There is no
 // reliable evidence that the cranes from the older frame are still there.
 const truss=(p,l,w,h,y)=>{
  for(let a of sides)for(let b of sides)rod(at(p,-l/2,y+h*.5*a,b*w/2),at(p,l/2,y+h*.5*a,b*w/2),.071,'#cb8e29');
  const n=Math.ceil(l/2.61);
  for(let i=0;i<n;i++)for(let b of sides){
   const x=l*(i/n-.5),X=l*((i+1)/n-.5),t=(i%2?1:-1)*h*.5;
   rod(at(p,x,y-t,b*w/2),at(p,X,y+t,b*w/2),.047,'#d1a444','fine',4);
   rod(at(p,x,y+t,b*w/2),at(p,x,y-t,b*w/2),.041,'#e1ab45','fine',4)
  }
 };
 for(let [u,v,w,angle,n]of [[4012.67,-48.19,14.61,0,2],[4015.75,-54.043,16.571,0,3],[4028.031,-63.77,32.64,PI*.5,2],[4023.637,-73.517,17.51,PI*.5,1]]){
  const o=nxPoint(u,v,angle);
  screen(o,w,1.67);
  put(o,k=>{if(!k)for(let j=0;j<n;j++)truss(o,w,1.421,1.277,j*1.391+.686)})
 }
 yardWall(put,3997.11,-28.764,4005.89,-28.764,2.068);
 yardWall(put,4005.97,-28.764,4011.21,-28.764,2.076,false,true);
 yardWall(put,4011.3,-28.764,4034.81,-28.764,2.072);
 // At the eastern corner the blue sign only identifies the visible trade.
 // Reproduce the lean-to, roller and tall panes, not the illegible owner.
 const b=nanxiangBendBlocks.find(q=>q.u===4633.72),o=shift(b,0,-b.D*.5,PI);
 for(const [x,z,w]of [[-6.864,1.951,1.42],[4.24,2.185,2.81],[6.139,2.142,1.101]])screen(shift(o,x,z),w,.379);
 put(b,k=>{
  if(!k){
   const w=b.W/2+.093;
   quad([at(o,-w,2.848,2.71),at(o,w,2.848,2.71),at(o,w,3.524,.16),at(o,-w,3.524,.16)],'#939a9c','nbIron',[0,0,w/.979,0,w/.979,1,0,1]);
   box(o,0,2.807,2.712,b.W+.271,.113,.178,'#6f777b');
   for(let x of [-6.897,-1.994,2.154,6.91])rod(at(o,x,2.155,.011),at(o,x,2.832,2.642),.037,'#6e7773');
   wall(o,-5.297,1.71,.037,1.167,1.629,'#aeb5ad','nbSash');
   wall(o,4.53,1.739,.036,1.206,1.39,'#a6b0ab','nbSash');
   wall(o,-2.596,1.233,.037,1.349,2.371,'#988e80','nbEntry');
   box(o,.436,1.204,.031,2.81,2.44,.094,'#726e6a');
   box(o,.437,1.203,.092,2.698,2.291,.051,'#adb0ac','nbPlaster',2.7);
   for(let j=0;j<29;j++)box(o,.439,.078+.078*j,.128,2.643,.009,.017,'#777975');
   box(o,-4.726,2.536,2.599,4.831,.541,.081,'#276286');
   for(const [x,z,w,h]of [[-7.091,1.951,.68,1.451],[-6.331,1.951,.67,1.543],[3.606,2.176,1.234,1.786],[4.602,2.361,1.654,1.12],[6.16,2.142,.99,2.11]]){
    box(o,x,h*.5+.033,z,w,h,.063,'#465656');
    wall(o,x,h*.5+.067,z+.039,w-.071,h-.094,'#afc9cd','screenGlass')
   }
  }else{
   deck(o,0,1.814,b.W+.457,3.926,.035,W,'lowAO');
   for(let j=0;j<3;j++)box(o,4.792,.079+j*.231,2.873,2.584,.216,.51,j===2?'#57859b':'#b2bdbc')
  }
 });
 // Tall crops and the entrance-field edges: keep the dry farm track,
 // centre of the planting and footbridge gaps intact.
 const R=seeded(3161421);
 for(const [A,B,u,v,n]of [[4607,4623,28.59,43.81,9],[4584,4621,49.27,71.29,8],[4463,4479,103.17,141,5],[4526,4544,61.055,165.19,18],[4378,4444,56.77,98.2,8],[4060,4175,57.085,145.51,13]]){
  for(let i=0;i<n;i++){
   const z=u+(v-u)*(i+.5)/n,H=u<45?1.281:u<50?.567:.317;
   for(let x=A+1.1;x<B;x+=2.613){
    const o=nxPoint(x,z+.217*(R()-.5)),h=H*(.741+R()*.397),c=R()>.486?'#d0df90':'#abd283';
    if(!clear(o,.552))continue;
    put(o,k=>{
     if(!k){
      face(o.x,h*.433,o.z,3.06,h,c,'planeTree',-o.a+.115);
      if(h>.431)face(o.x,h*.619,o.z,2.711,h,'#bbd57c','urbanLeaf',-o.a-.184)
     }
    })
   }
  }
 }
}

export function initNanxiangBend(entry){
 const put=(o,fn)=>{const c=entry(o.x,o.z);(c.nanxiangBend??=[]).push(fn)};
 grounds(put);village(put);yards(put);green(put);
 for(const b of nanxiangBendBlocks)put(b,k=>building(b,k))
}
export function* drawNanxiangBend(list,detail){
 paint();yield;
 for(const fn of list){fn(detail);yield}
}
