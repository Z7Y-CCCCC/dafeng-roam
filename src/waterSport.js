// Aerial and street anchors: research/civic/waterSport. Exterior reconstruction;
// no photographs, copied artwork or commercial tiles are embedded here.
import {T,mats,material,canvas,grain,plane,face,quad,beam,post,oval,ring,strip,poly} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
import {nightPaint,atlas,labelFace,F} from './urbanPaint.js';
import {livingTree} from './foliage.js';
import {register,streets,bin,wet,onRoad} from './town.js';
import {waterSportBlocks,waterSportPitches,waterSportLaneEdges,sportStreet,sportPoint,sportRect} from './waterSportPlan.js';
const W='#ffffff',ash='#a3a8ab',ink='#28333e',chalk='#edece6',coal='#3b4046',stone='#c7c2b6';
const bands=['#275da9','#ffcb26','#913342'],both=[-1,1],C=-.47083;
function paint(){
 if(mats.wsGlass)return;
 const R=seeded(1268654);
 function panel(id,w,h,draw,opts={}){
  return material(id,canvas(w,h,(g,w,h)=>{
   const r=(x,y,k,l,c)=>{g.fillStyle=c;g.fillRect(x,y,k,l)};
   draw(g,w,h,r)
  }),opts)
 }
 panel('wsStone',512,384,(g,w,h,r)=>{
  r(0,0,w,h,'#a6a5a1');
  for(let j=0;j<6;j++)for(let i=-1;i<4;i++){
   const x=128*i+(j%2)*64,y=j*64,n=232+Math.floor(10*R());
   r(x+.62,y+.71,126.86,62.8,'rgb('+n+','+n+','+(n+2)+')');
   r(x+2,y+.66,125.4,1,'#ffffffac');r(x+.67,y+62.4,126.6,.98,'#3e444728')
  }grain(g,w,h,9,R)
 });
 nightPaint(panel('wsGlass',512,384,(g,w,h,r)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(let [p,c]of [[0,'#273947'],[.18,'#456683'],[.45,'#7091a8'],[.7,'#455c72'],[.98,'#1a2936']])grad.addColorStop(p,c);
  r(0,0,w,h,grad);
  for(let j=0;j<8;j++){
   let x=64*j,k=R()*53+183;
   r(x,0,64,h,['#dde8ec0c','#0c243930','#cadcd608','#25324128'][j%4]);
   r(x+4,k,56,324-k,'#1c303833');r(x+5,k+1,2.1,323-k,'#cfdcdf38');
   r(x,0,2.72,h,'#182430');r(x+3,0,1.14,h,'#abbdc8');
   if(j===1||j===4)r(x+3,2,58,117,'#b1c3cf36');
   for(let i=0;i<=3;i++){
    r(x,127.3*i,64,3.7,'#182531');r(x,127.3*i+3.76,64,1,'#9db1c1')
   }
  }grain(g,w,h,4,R)
 },{shadow:false}),.61,true);
 panel('wsShell',384,384,(g,w,h,r)=>{
  r(0,0,w,h,'#bfb9ae');
  for(let x=0;x<384;x+=96)for(let y=0;y<384;y+=96){
   r(x,y,95,95,'#cec9bd');r(x+8,y+9,81,71,'#514f4a');r(x+9,y+16,74,64,'#222527');
   r(x+9,y+17,73,37,'#191c20');r(x+8,y+78,80,3,'#817c72');r(x+9,y+83,80,2,'#dfd9c9');
   if(R()<.29)r(x+11,y+48,70,2.8,'#424743');
   for(let n=0;n<6;n++)r(x+6+R()*84,y+82,1+R()*1.5,3+R()*15,'#685d511d')
  }grain(g,w,h,12,R)
 });
 panel('wsSteel',256,256,(g,w,h,r)=>{
  r(0,0,w,h,'#c9cccf');
  for(let i=0;i<256;i+=16){r(i,0,3,h,'#757f86');r(i+3,0,3,h,'#f4f4ef')}
  grain(g,w,h,5,R)
 });
 panel('wsGrille',384,256,(g,w,h,r)=>{
  for(let i=0;i<=12;i++){
   r(i*32-1.7,6,3.48,h,'#48545b');r(i*32,.4,1.2,h,'#98a09f');
   g.fillStyle='#545857';g.beginPath();g.moveTo(i*32-3,14);g.lineTo(i*32,0);g.lineTo(i*32+3,14);g.fill()
  }
  for(let y of [36,219]){r(0,y,w,5,'#545d61');r(0,y,w,1.55,'#aeb8b7')}
 },{side:T.DoubleSide,alphaTest:.36,shadow:false});
 panel('wsGoal',256,256,(g,w,h,r)=>{
  for(let k=0;k<=8;k++){r(k*32-1,0,2,h,W);r(0,k*32-1,w,2,W)}
 },{alphaTest:.41,side:T.DoubleSide,shadow:false});
 panel('wsRail',384,172,(g,w,h,r)=>{
  r(0,0,w,h,'#e0d7cd');r(4,3,w-8,3,'#fff5df');r(0,h-10,w,7,'#a79d95');
  for(let cx of [95,289]){
   g.save();g.translate(cx,86);
   for(let l=0;l<2;l++){
    g.globalCompositeOperation=l?'destination-out':'source-over';g.fillStyle=l?'#000':'#706961';
    for(let k=-1;k<=1;k++){
     g.beginPath();g.ellipse(k*24,0,17.2+(1-l)*3,17+(k===0?4:0)+(1-l)*3,0,0,TAU);g.fill()
    }
   }g.restore()
  }
  grain(g,w,h,11,R)
 },{side:T.DoubleSide,alphaTest:.44});
 panel('wsFootball',384,192,(g,w,h,r)=>{
  r(0,0,w,h,'#f4f4ef');
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   g.fillStyle='#1d222b';g.beginPath();
   for(let k=0;k<5;k++){const a=TAU*k/5-.72;g.lineTo(j*64+16+(i%2)*32+16*Math.sin(a),23.5+i*48+17.4*Math.cos(a))}
   g.closePath();g.fill()
  }
 });
 atlas('wsSport',[3,2,192,192],['run','kick','reach','pass','shield','shield2'],(g,w,h,id,i)=>{
  if(i>=4){
   g.strokeStyle='#efece1';g.lineWidth=8;g.fillStyle=i===4?'#863b42':'#374e7c';
   g.beginPath();g.moveTo(99,12);g.lineTo(168,34);g.quadraticCurveTo(166,137,98,170);g.quadraticCurveTo(30,137,28,34);g.closePath();g.fill();g.stroke();
   g.strokeStyle='#eddebb';g.lineWidth=3;g.beginPath();g.moveTo(48,63);g.lineTo(148,63);g.moveTo(64,112);g.lineTo(132,112);g.stroke();
   g.strokeStyle='#ebdbbc';g.lineWidth=3.2;
   for(let y of [78,89,99]){g.beginPath();g.moveTo(63,y);g.lineTo(133,y);g.stroke()}return
  }
  const poses=[
   [103,29,93,54,84,100,49,60,24,80,130,73,151,56,50,130,27,155,111,126,127,159,0,0],
   [91,29,86,53,98,100,61,78,34,74,124,56,147,37,66,130,61,168,133,103,166,83,171,61],
   [85,33,84,59,103,101,52,53,42,24,122,35,140,9,84,132,42,153,129,128,141,159,25,20],
   [99,31,95,57,101,101,61,65,38,47,132,69,153,94,77,128,29,134,123,135,145,162,15,141]
  ][i];
  const a=poses,p=(k)=>[a[2*k],a[2*k+1]];
  g.strokeStyle=g.fillStyle='#fff';g.lineCap='round';g.lineJoin='round';
  const dot=(k,r)=>{g.beginPath();g.arc(...p(k),r,0,TAU);g.fill()};
  const limb=(k,j,l,r)=>{g.lineWidth=r;g.beginPath();g.moveTo(...p(k));g.lineTo(...p(j));g.lineTo(...p(l));g.stroke()};
  dot(0,13.2);limb(1,1,2,25);limb(1,3,4,10);limb(1,5,6,10);limb(2,7,8,14);limb(2,9,10,14);if(i>0)dot(11,10)
 },{side:T.DoubleSide,alphaTest:.38});
 nightPaint(atlas('wsSigns',[1,4,1024,128],['大丰华东文化中心','检  票  口    T I C K E T    E N T R A N C E','售   票   处','大丰青少年足球训练基地'],(g,w,h,label,i)=>{
  g.font=i===0?'bold 100px KaiTi,STKaiti,serif':'bold '+[0,57,85,81][i]+'px '+F;g.fillStyle=W;
  g.fillText(label,w*.5,h*.522,w*.946)
 },{alphaTest:.38}),.37);
}
const world=(o,x,y,z)=>{let [X,Z]=sportPoint(o,x,z);return [X,y,Z]};
const local=(o,u,v,a=0)=>{const [x,z]=sportPoint(o,u,v);return {x,z,a:o.a+a}};
const xy=(o,u,v)=>sportPoint(o,u,v);
const rod=(A,B,r,c,m='fine',n=6)=>beam(A,B,r,r,c,m,n);
function panel(o,x,y,z,w,h,c,m='fine',u=1,v=1,a=0){
 const [X,Z]=xy(o,x,z);face(X,y,Z,w,h,c,m,a-o.a,u,v)
}
function floor(o,x,z,w,d,h,c,m='base',tile=0){
 const [X,Z]=xy(o,x,z);plane(X,h,Z,w,d,c,m,tile,o.a)
}
function sign(o,x,y,z,w,h,id,c=W,mat='wsSigns'){
 const [X,Z]=xy(o,x,z);labelFace(mat,id,X,y,Z,w,h,-o.a,c)
}
function solid(o,x,y,z,w,h,d,c,m='fine',tile=0){
 const u=x-w*.5,v=x+w*.5,l=y-h*.5,r=y+h*.5,n=z-d*.5,s=z+d*.5;
 const q=(u,h,v)=>world(o,u,h,v),uv=(a,b)=>tile?[0,0,a/tile,0,a/tile,b/tile,0,b/tile]:undefined;
 const p=[q(u,l,s),q(v,l,s),q(v,r,s),q(u,r,s),q(u,l,n),q(v,l,n),q(v,r,n),q(u,r,n)];
 const surf=(a,b,e,f,W,H)=>quad([p[a],p[b],p[e],p[f]],c,m,uv(W,H));
 surf(0,1,2,3,w,h);surf(5,4,7,6,w,h);surf(1,5,6,2,d,h);surf(4,0,3,7,d,h);
 surf(3,2,6,7,w,d);if(l>.17)surf(4,5,1,0,w,d)
}
function globe(x,y,z,r,c,m='fine',n=8,h=r){
 const at=(a,b)=>[x+Math.cos(b)*Math.sin(a)*r,y+Math.sin(b)*h,z+Math.cos(b)*Math.cos(a)*r];
 for(let i=0;i<n;i++)for(let j=0;j<n/2;j++){
  const U=i/n,V=2*j/n,u=(i+1)/n,v=(2*j+2)/n;
  const L=(V-.5)*PI,H=(v-.5)*PI;
  quad([at(U*TAU,L),at(u*TAU,L),at(u*TAU,H),at(U*TAU,H)],c,m,[U,V,u,V,u,v,U,v])
 }
}
function leftFront(b,side){
 const q=side===0?0:side===1?PI*.5:side===2?PI:-PI*.5;
 return local(b,-Math.sin(q)*(side%2?b.W:b.D)*.5,Math.cos(q)*(side%2?b.W:b.D)*.5,q)
}
const sides=o=>[0,1,2,3].map(i=>[leftFront(o,i),i%2?o.D:o.W,i]);
function hall(b,detail){
 const {W:w,D:d,h}=b,primary=b.type==='hall';
 if(!detail){
  solid(b,0,h/2,0,w,h,d,'#909397','wsStone',5.6);
  solid(b,0,h+.255,0,w+7.29,1.06,d+7.48,'#a6a8a9','wsStone',6.4);
  solid(b,0,h-.353,0,w+7.08,.142,d+7.31,coal);
  for(const [o,L,i]of sides(b)){
   const q=i===1&&primary;
   panel(o,0,h-2.18,.043,L-.36,3.114,'#8aa2b8','wsGlass',Math.round(L/10),1);
   panel(o,0,2.83,.051,L-.24,5.28,'#778492','wsGlass',Math.round(L/9),1);
   solid(o,0,5.41,.62,L+.4,.49,1.97,'#783a40');
   for(let k of both){
    const x=k*(L*.5-6.81);
    panel(o,x,h*.5,.113,13.51,h-.38,'#d6e7fd','wsGlass',1.74,2);
    for(let j=0;j<3;j++)solid(o,x,h-4.21-j*1.33,.668,14.87,.298,1.96,bands[[2,0,1][j]])
   }
   if(q||i===0||i===2){
    const start=i===1?L*.5-16.64:i===2?0:L*.17;
    for(let j=0;j<3;j++){
     const F=start+(j-1)*2.157;
     solid(o,F,h*.5,.562,1.035,h,1.168,bands[j]);
     solid(o,F,h+.276,2.194,2.162,1.077,3.317,bands[j]);
    }
   }
   for(let row=0;row<3;row++){
    let m=Math.round((L-30)/12.58);
    for(let j=0;j<m;j++){
     let x=(j-(m-1)*.5)*(L-32)/m+(row===1?2:-1.24);
     if(i===1&&x>L*.5-21)continue;
     panel(o,x,8.42+row*3.13,.042,4.59,.877,'#455569','wsGlass',.567,.417)
    }
   }
  }
 }else{
  for(const [o,L,i]of sides(b)){
   const n=Math.max(2,Math.round((L-27)/7.78));
   for(let j=0;j<=n;j++){
    const x=(j/n-.5)*(L-27);
    solid(o,x,2.649,.24,.41,5.298,.61,'#848382');
    solid(o,x,h-2.18,.177,.39,3.2,.47,'#898c91')
   }
   for(let j=0;j<L;j+=5.4){
    solid(o,j-L/2,h-.43,1.654,.083,.106,3.92,'#676b70');
    solid(o,j-L/2,h-.49,2.631,.49,.04,.226,'#f0eed9','litDecor')
   }
   if(i===1&&primary)continue;
   for(let j=0;j<3;j++){
    let x=(j-1)*(L-36)*.33;
    panel(o,x,1.875,.17,5.163,3.61,'#c3d4d5','wsGlass',1,1);
    solid(o,x,3.857,.48,5.64,.16,1.146,'#626567')
   }
  }
 }
}
function ticket(b,detail){
 const {W:w,D:d,h,type}=b,p=leftFront(b,0),center=type==='check';
 if(!detail){
  solid(b,0,h*.5,0,w,h,d,'#8e9399','wsStone',4.3);
  solid(b,0,h+.169,.519,w+.13,.529,d+2.281,'#81373f','solid');
  solid(p,0,h-.11,.98,w,.135,1.938,coal);
  if(center){
   for(let i=-2;i<=2;i++){
    const x=i*5.95;
    panel(p,x,2.33,.061,5.833,4.66,'#d0cfd0','wsSteel',.31,1,0);
    for(let j=0;j<14;j++)panel(p,x,.238+j*.313,.075,5.807,.027,'#929699')
   }
   sign(p,0,h+1.335,1.124,w*.9,2.2,1);
   for(let i=-3;i<=3;i++)solid(p,i*4,h+.83,1.042,.063,1.114,.089,ash)
  }else{
   for(let k of both){
    panel(p,k*(w*.5-5.3),1.838,.043,9.97,3.642,'#a0b4c5','wsGlass',1.23,1);
    solid(p,k*(w*.5-5.3),h-.436,.17,10.19,.678,.428,'#234a73');
    for(let j=0;j<3;j++)solid(p,k*(w*.5-6.51+j*.603),h*.443,.212,.566,h*.887,.521,bands[j])
   }
   for(let j=-1;j<=1;j++)panel(p,j*2.581,1.97,.061,1.18,2.09,'#566676','wsGlass',.24,1);
   if(type==='ticket')sign(p,9.33,h+1.14,.68,7.766,1.48,2,'#a44647')
  }
 }else{
  for(let i=0;i<7;i++)solid(p,i*4.761-14.283,h-.22,1.467,1.84,.032,.105,'#fff0d7','litDecor');
  if(center)for(let k=-2;k<=2;k++)for(let i=-1;i<=1;i++)solid(p,k*5.95+i*2.69,2.34,.075,.068,4.631,.067,'#696e76')
 }
}
function smallBuilding(b,detail){
 const {W:w,D:d,h,type}=b;
 const tower=type==='tower',open=tower||type==='stoneFront'||type==='podium'||type==='villa';
 const orange=type==='return'||type==='eastarm'||type==='corner',shed=type==='store'||type==='utility';
 if(!detail){
  if(type==='podium'){
   // The unfinished ground floor is all columns and no invented businesses.
   for(let i=0;i<10;i++)for(let k of both)solid(b,(i/9-.5)*(w-.48),h/2,k*(d/2-.41),.53,h,.58,'#a49e8d','wsStone',3.12);
   solid(b,0,h-.451,0,w,.91,d,'#aea496','wsStone',4);return
  }
  const wall=open?'#b3ad9f':orange?'#daad80':shed?'#e3ddc6':'#c7b39a';
  solid(b,0,h/2,0,w,h,d,wall,'wsStone',open?3.59:4.94);
  solid(b,0,h+.129,0,w+.434,.269,d+.412,open?'#aaa192':'#8a8983');
  if(shed)solid(b,0,h-.527,0,w+.056,.796,d+.064,'#83aaad');
  for(const [o,L,i]of sides(b)){
   if(open){
    const villas=type==='villa',front=type==='stoneFront';
    const n=Math.max(1,Math.round(L/(tower?3.18:3.61))),H=h-.811;
    if(i%2&&front||i%2&&tower&&h<40){panel(o,0,h*.5,.052,1.13,h-4,'#625f56');continue}
    panel(o,0,h*.5-.18,.038,L-.562,H,'#f4f2e8','wsShell',n/4,Math.round(H/(tower?3.08:3.72))/4);
    if(i%2)continue;
    const m=Math.max(2,Math.round(L/(tower?13:10)));
    for(let j=0;j<=m;j++){
     const x=(j/m-.5)*(L-.669);
     solid(o,x,h*.5,.234,tower?1.234:.56,h+.21,.672,tower?'#9b998f':'#cac5b9','wsStone',4.38)
    }
    if(tower){
     for(let j=0;j<h/3-1;j+=5)solid(o,0,j*3+.61,.385,L,.278,.96,'#a59e92')
    }else if(villas){
     for(let k of both){
      solid(o,k*L*.257,3.277,.71,L*.306,.376,1.623,'#afaaa0');
      solid(o,k*L*.257,6.398,.71,L*.306,.376,1.623,'#b0aaa1')
     }
    }else{
     solid(o,0,h-.45,.27,L,.69,.96,'#ccc7c1','wsStone',4);
     solid(o,0,4.046,.31,L,.421,.95,'#bdb9ae')
    }
   }else{
    let levels=Math.max(1,Math.round((h-.7)/3.63));
    for(let j=0;j<levels;j++){
     const y=1.981+j*(h-.765)/levels;
     if(shed&&i%2===1)continue;
     panel(o,0,y,.051,L-.746,shed?1.39:1.863,orange?'#b6c8ce':'#83959e','wsGlass',Math.max(1,Math.round(L/9)),.66)
    }
    if(orange)for(let k of both)solid(o,k*(L*.5-1.871),h/2+.284,.221,2.721,h+.568,.615,'#a36450','wsStone',3.03)
   }
  }
  if(type==='stoneFront'){
   const q=local(b,13.24,d/2-2.37);
   solid(q,0,h+2.41,0,5.24,5.272,5.027,'#d3cebf','wsStone',3.41);
   panel(q,0,h+1.38,2.539,.841,1.69,ink);
   hip(q,5.758,5.634,h+5.059,2.59,.124,.109,'#344758')
  }
  if(type==='villa')for(let j=0;j<3;j++){
   let o=local(b,(j-1)*w/3,0);
   hip(o,w/3-.048,d+.16,h+.21,3.627,7.421,7.106,'#716f69');
   solid(o,3.59,h+2.28,-4.431,.96,4.337,1.2,'#beb9ae')
  }
  if(tower)for(let k of both){
   solid(b,k*w*.239,h+1.73,-d*.129,7.738,3.46,7.19,'#b0ab9e','wsStone',4.89);
   solid(b,k*w*.239,h+3.502,-d*.129,8.117,.26,7.54,'#958f80')
  }
 }else if(type==='podium'){
  for(let j=0;j<10;j++)for(let side of both)for(let a of both){
   let [x,z]=xy(b,(j/9-.5)*(w-.48)+a*.159,side*(d/2-.42));
   post(x,z,h,1.004+(j%4)*.375,.034,'#7f614a','fine',4)
  }
 }else if(!open){
  const o=leftFront(b,0);
  solid(o,0,3.319,1.086,Math.min(8.6,w-.27),.23,2.772,ash);
  panel(o,0,1.62,.077,Math.min(5.22,w-.84),3.05,W,'wsGlass',1,1)
 }
}
function hip(b,w,d,y,h,u,v,c){
 const row=(W,D,Y)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([k,l])=>world(b,k*W/2,Y,l*D/2));
 const P=row(w,d,y),Q=row(u,v,y+h);
 for(let j=0;j<4;j++)quad([P[j],P[(j+1)%4],Q[(j+1)%4],Q[j]],c,'wsStone',[0,0,2.83,0,2.5,.97,.322,.97]);
 quad(Q,c,'fine')
}
function hallGate(o,detail){
 // The logo is a freestanding stack of offset, rotating metal lamellae.
 if(!detail){
  solid(o,0,.935,0,10.837,1.87,1.01,'#5a6069','wsStone',4.426);
  solid(o,0,.98,.554,7.964,1.452,.192,'#e2d2b8','wsStone',8.637);
  sign(o,0,1.004,.664,7.471,.966,0,'#5e302b');
  for(let k of both)for(let j=0;j<3;j++)solid(o,k*(4.314+j*.218),.952,.551,.211,1.899,.175,bands[2-j]);
  const [x,z]=xy(o,0,-1.307);
  post(x,z,.032,1.859,.513,'#56616a','solid',10);
  for(let j=0;j<38;j++){
   let u=j/37,c=Math.sin(u*PI*3.61),q=local(o,c*.356,-1.269+.201*Math.cos(TAU*u),u*PI*3.19+.35);
   solid(q,0,1.913+j*.151,0,1.534-.359*Math.sin(u*PI),.096,.801,j%2?'#a9b0b2':'#818c93')
  }
  for(let k of both){
   const a=local(o,k*9.366,-.475);
   solid(a,0,.168,0,7.878,.143,.318,ink);
   for(let j=0;j<=10;j++){
    let s=j*.779-3.89;solid(a,s,.894,0,.086,1.613,.239,'#65686a');
    if(j<10)for(let d of both)rod(world(a,s,.85+d*.686,.022),world(a,s+.776,.85-d*.686,.022),.044,'#414b55','fine',4)
   }
  }
 }else{
  for(let j=0;j<49;j++)solid(o,(j-24)*.545,.067,11.527,.541,.079,.294,j%2?'#453f34':'#d3ac3f');
  for(let k of both)for(let j=0;j<11;j++){
   let x=k*(5.476+j*.777);globe(...world(o,x,.107,-.455),.082,coal,'fine',6)
  }
 }
}
function fence(o,L,detail){
 const n=Math.max(1,Math.round(L/4.339)),span=L/n;
 if(!detail){
  solid(o,0,.302,0,L,.604,.342,'#689487','wsStone',3.17);
  panel(o,0,1.418,0,L,1.77,'#f4f1e3','wsGrille',n,1);
  for(let j=0;j<=n;j++){
   let x=j*span-L/2,k=j%3,col=['#aacdd1','#dec188','#a0624c'][k];
   solid(o,x,1.295,0,.543,2.59,.583,col,'wsStone',3.18);
   solid(o,x,2.595,0,.687,.117,.724,col);
   solid(o,x,2.741,0,.35,.182,.373,ash);
   const B=world(o,x,3.063,0);
   globe(...B,.255,W,'wsFootball',8);
   if(j<n)sign(o,x+span/2,j%2?1.421:1.81,.062,j%2?1.71:1.022,j%2?1.69:1.076,j%2?((j-1)/2%4):4+(j%4===2?1:0),j%2?j%6===3?'#acd5dd':'#ebc55a':W,'wsSport')
  }
 }else{
  for(let j=0;j<n;j++){
   let x=j*span-L/2;
   rod(world(o,x,2.123,.029),world(o,x+span,2.123,.029),.022,'#858a88','fine',4)
  }
 }
}
function bridge(o,L,detail){
 if(!detail){
  floor(o,0,-.182,L+.052,1.339,.11,'#ccafa0','brick',2.66);
  solid(o,0,.161,0,L,.305,.449,'#b9ada0','wsStone',4.07);
  const n=12,step=L/n;
  for(let j=0;j<n;j++){
   let x=(j+.5)*step-L/2;
   for(let side of [0,PI])panel(o,x,.623,side?-.084:.084,step-.127,.677,W,'wsRail',1,1,side);
   solid(o,x,.986,0,step,.103,.214,'#e1d4c7');
   solid(o,x,.304,0,step,.09,.247,'#b7a899')
  }
  for(let j=0;j<=n;j++){
   let x=j*step-L/2;
   solid(o,x,.672,0,.206,1.168,.247,'#d9cebf','wsStone',3.172);
   solid(o,x,1.246,0,.251,.085,.286,'#cdbfaf');
   solid(o,x,1.311,0,.215,.066,.244,'#e1d6c8')
  }
 }else{
  rod(world(o,-L/2,.29,-.354),world(o,L/2,.29,-.354),.091,ash,'fine',7);
  for(let j=0;j<7;j++)solid(o,(j/6-.5)*L,.219,-.264,.094,.178,.294,'#8a8d89')
 }
}
function flood(x,z,H,detail){
 if(!detail){
  beam([x,.02,z],[x,H,z],.194,.098,'#d3d3cd','solid',8);
  post(x,z,H-.703,.28,.944,'#686b6f','fine',10);post(x,z,H,.873,.06,ash);
  for(let j=0;j<8;j++){
   const a=TAU*j/8;let o={x:x+1.132*Math.sin(a),z:z+1.132*Math.cos(a),a:-a};
   solid(o,0,H-.167,0,.617,.455,.247,'#6c7479');
   panel(o,0,H-.167,.133,.514,.349,'#f9f8e9','litDecor')
  }
 }else for(let j=0;j<10;j++){
  let at=k=>[x+1.012*Math.sin(k*TAU/10),H-.18,z+1.012*Math.cos(k*TAU/10)];
  rod(at(j),at(j+1),.026,ash,'fine',4)
 }
}
function streetPlant(q,detail){
 const {index,start,end,side,inner,outer}=q,t=(start+end)/2,d=(inner+outer)*.5*side,L=end-start,w=outer-inner;
 const o=sportStreet(index,t,d);
 if(!detail){
  solid(o,0,.101,0,L,.144,w,'#b4ad9e','wsStone',3.7);
  floor(o,0,0,L-.32,w-.22,.176,'#7b654e','base');
  const pieces=Math.ceil((L-1.956)/3.58);
  for(let j=0;j<pieces;j++){
   const s=(L-1.956)/pieces,h=index===1268?.428:.351;
   solid(o,(j-(pieces-1)/2)*s,.18+h*.5,0,s+.016,h,w-.278,index===1268?'#b2b779':j%2?'#bcc87c':'#ced681','hedge',1.41)
  }
  if(index!==1268)for(let x of [-L/2+.772,L/2-.772,0]){
   const [X,Z]=xy(o,x,0);
   globe(X,.689,Z,.642,'#bcc785','hedge',8,.553)
  }
  if(L<17||index===1268)return;
  const [X,Z]=xy(o,.643,0);
  post(X,Z,.04,8.436,.083,'#d3d8d9','solid',7);post(X,Z,.078,1.368,.132,'#325b52','fine',7);
  for(let k of both){
   const y=k===1?7.64:5.63,arm=k===1?1.921:1.396;
   const a=(t,h)=>world(o,.643,h,k*t*arm);
   rod(a(0,y-.844),a(.36,y+.245),.05,'#c7cbd1');
   rod(a(.36,y+.245),a(.77,y+.546),.05,'#c5c8c8');
   rod(a(.77,y+.546),a(1,y+.631),.049,'#c7cdd2');
   rod(a(0,y-.217),a(.77,y+.546),.038,'#c7cbcf');
   solid(o,.643,y+.661,k*arm,.366,.153,.773,'#3f705d');
   solid(o,.643,y+.577,k*arm,.308,.067,.623,'#fff1d7','litDecor')
  }
 }else{
  for(let j=0;j<Math.floor(L/1.382);j++){
   let t=1.387*j+.75;
   if(t<L-.2)solid(o,-L/2+t,.174,0,.019,.005,w,'#7c766c')
  }
 }
}
function pitch(o,detail){
 const w=o.W,d=o.D,side=w*.5-2.75,end=d*.5-3.15;
 if(!detail){
  const q=[W,'base'];
  floor(o,0,0,w+2.572,d+2.576,.014,'#a59e8d','slate',4.83);
  floor(o,0,0,w,d,.024,'#a6e7ba','grass',5.65);
  for(let k=0;k<12;k+=2)floor(o,0,((k+.5)/12-.5)*d,w,d/12,.031,'#9aced1','grass',5.65);
  floor(o,0,0,side*2,.127,.048,...q);
  ring(o.x,.046,o.z,9.16,9.16,9.036,9.036,W,'base',0,TAU,49);
  oval(o.x,.048,o.z,.194,.194,W,'base',12);
  for(let k of both){
   floor(o,k*side,0,.129,end*2,.046,...q);floor(o,0,k*end,side*2,.139,.046,...q);
   const [x,z]=xy(o,0,k*(end-11));oval(x,.048,z,.17,.17,W,'base',11);
   for(let [a,b]of [[40.32,16.5],[18.32,5.5]]){
    floor(o,0,k*(end-b),a,.114,.046,...q);
    for(let t of both)floor(o,t*a*.5,k*(end-b*.5),.126,b,.046,...q)
   }
   const goal=local(o,0,k*end,k>0?0:PI);
   for(let u of both)rod(world(goal,3.66*u,.029,0),world(goal,3.66*u,2.48,0),.061,W);
   rod(world(goal,-3.69,2.48,0),world(goal,3.69,2.48,0),.062,W);
   panel(goal,0,1.203,1.684,7.33,2.32,'#e1e3db','wsGoal',8,3);
   for(let u of both){
    rod(world(goal,3.66*u,2.48,0),world(goal,3.66*u,2.262,1.712),.031,chalk);
    rod(world(goal,3.66*u,.037,1.712),world(goal,3.66*u,2.262,1.712),.035,chalk);
    panel(goal,u*3.66,1.192,.842,1.689,2.3,'#d2cfc4','wsGoal',2.2,3,PI/2)
   }
   let f=local(o,0,k*(d*.5+.23),k<0?PI:0);
   for(let j=0;j<=7;j++){
    let [x,z]=xy(f,(j/7-.5)*w,0);post(x,z,.028,6.476,.061,'#3d6764','fine',5)
   }
   panel(f,0,3.249,0,w,6.431,'#577975','wsGoal',66,6)
  }
 }else{
  for(let k of both)for(let u of both){
   const [x,z]=xy(o,k*side,u*end);post(x,z,.025,1.5,.022,W,'fine',4);
   panel(o,k*side+.167,1.396,u*end,.334,.208,'#f1ae5a','two')
  }
 }
}
function tent(o,L,detail){
 const n=12,span=L/n;
 for(let j=0;j<n;j++){
  const x=j*span-L*.5,A=(p,v,y)=>world(o,x+p*span,y,v);
  if(!detail){
   const i=j%2===1?.075:-.075;
   quad([A(0,2.85,3.074),A(.5,2.85,3.703+i),A(.5,-2.85,3.703+i),A(0,-2.85,3.074)],'#e8e4d5','two');
   quad([A(.5,2.85,3.703+i),A(1,2.85,3.074),A(1,-2.85,3.074),A(.5,-2.85,3.703+i)],'#ece8dc','two');
   rod(A(0,0,.026),A(0,0,5.627),.079,chalk,'solid');
   for(let k of both)rod(A(0,0,1.773),A(0,k*2.731,3.104),.058,chalk)
  }else{
   for(let k of both)rod(A(0,0,5.623),A(.91,k*2.742,3.217),.019,'#aab7b6','fine',4);
   rod(A(0,0,5.623),A(1,0,5.623),.021,'#b6c1c1','fine',4)
  }
 }
}
function forecourt(detail){
 const west=sportStreet(1057,137.12,22.9);
 if(!detail){
  poly([[-3549.48,3220.6],[-3470.25,3182.21],[-3396.08,3299.35],[-3493.92,3351.83],[-3505.19,3342.2]],.011,'#c4c4be','street',4.82);
  // Orient all three rows on the built courtyard rather than the street.
  const bays={x:-3476.96,z:3269.83,a:-.461};
  for(let j=0;j<3;j++){
   let x=(j-1)*23.13;
   floor(bays,x,0,1.604,77.7,.032,'#a7b78c','grass',3);
   for(let N=0;N<12;N++)solid(bays,x,.34,(N-5.5)*6.34,1.239,.663,5.271,'#aabc87','hedge',1.69);
   if(j<2)for(let n=0;n<=22;n++){
    const q=local(bays,x+6.13,(n-11)*3.36,-.48);floor(q,0,0,10.04,.105,.039,'#ebe8db')
   }
  }
  floor(west,0,6.975,27.186,14.886,.028,'#cdc9c0','street',4.82);
  floor(sportStreet(1057,75.04,14.22),0,0,100.987,5.691,.021,'#dad7ce','plaza',4.357);
  const track={x:-3291.72,z:3166.45,a:.0825};
  floor(track,0,0,27.06,126.49,.018,'#a56152','wsStone',6.01);
  floor(track,0,0,19.81,117.94,.026,'#b5896c','wsStone',6.12);
  for(let j of both)for(let k of [0,1,2])floor(track,j*(11.06+k*.892),0,.069,111.84,.043,'#d2b7a2');
  floor({x:-3116.35,z:3221.56,a:-.47},0,0,96.47,47.39,.019,'#c3b79f','plaza',5.11);
  for(let x of [-1,1])floor({x:-3116.35,z:3221.56,a:-.47},x*46,0,.11,44,.034,'#f1efe3');
  floor({x:-3116.35,z:3221.56,a:-.47},0,0,1.348,1.348,.034,'#efede2')
 }
}
function panels(o,L,n,unfinished,detail){
 if(!detail){
  solid(o,0,.986,0,L,1.971,.247,unfinished?'#bfb7a3':'#aaa18c','wsStone',4.085);
  solid(o,0,2.012,0,L,.105,.367,unfinished?'#c9c5bc':'#c1b8a4');
  for(let j=0;j<=n;j++){
   const x=(j/n-.5)*L;
   solid(o,x,1.034,0,.242,2.068,.356,'#b6af9f','wsStone',4.23);
   if(unfinished&&j<n)panel(o,x+L/(2*n),1.091,.143,L/n-.3,1.687,j%4===1?'#296493':'#839398','wsSteel',1.18,1)
  }
 }else for(let j=0;j<n;j++)solid(o,((j+.5)/n-.5)*L,.2,.16,L/n,.31,.064,'#8a8073')
}
function eastEntry(o,detail){
 if(!detail){
  solid(o,0,.959,0,11.729,1.912,.457,'#394652','wsStone',3.952);
  sign(o,0,.847,.257,10.761,1.299,3,'#efe1b0');
  sign(o,0,1.57,.251,.553,.556,4,W,'wsSport');
  const f=local(o,-12.16,-.56);
  for(let j=0;j<16;j++){
   const x=(j/15-.5)*12.48;
   solid(f,x,.936,0,.076,1.871,.143,'#819496');
   if(j!==15)for(let s of both)rod(world(f,x,.887+s*.717,0),world(f,x+.831,.887-s*.717,0),.039,'#777f84')
  }
 }
}
export function initWaterSport(entry){
 const put=(o,fn)=>{const c=entry(o.x,o.z);(c.waterSport??=[]).push(fn)};
 const occupy=(o,w,d,h=2)=>{
  const q={...sportRect(o,w,d,h),waterSportDetail:true};
  register('buildings',q,q.x,q.z,q.w/2+2.185,q.d/2+2.185)
 };
 const mark=(x,z,r,reserve=false)=>register('trees',{x,z,r,reserve},x,z,r+2.76,r+2.76);
 const set=(o,L,fn,d=.379)=>{occupy(o,L,d,2.67);put(o,k=>fn(o,L,k))};
 const wall=(i,low,high,offset,f,n=0)=>{
  const o=sportStreet(i,(low+high)*.5,offset),L=high-low;
  if(f==='sport')set(o,L,fence,.477);
  else set(o,L,(o,L,k)=>panels(o,L,n||Math.round(L/5.7),f==='site',k))
 };
 for(const b of waterSportBlocks){
  const fn=b.type.startsWith('hall')?hall:['lobby','ticket','check'].includes(b.type)?ticket:smallBuilding;
  put(b,detail=>fn(b,detail))
 }
 for(const q of waterSportLaneEdges)put(sportStreet(q.index,(q.start+q.end)/2,q.side*5),k=>streetPlant(q,k));
 for(let sign of both){
  const o=sportStreet(1268,15.891,sign*11.712);
  set(o,31.663,bridge,.292);
 }
 put(sportStreet(1268,15.78,0),k=>{
  if(!k)for(let t of [1.965,11.086,20.441,29.672]){
   let o=sportStreet(1268,t,.01);floor(o,0,0,.18,18.31,.047,'#d6d7d1');
   floor(o,0,0,.047,18.31,.051,'#676a64')
  }
 });
 // These reserve markers keep the automatic trees off the masonry,
 // not on the road: the strips themselves use the shared curb collision.
 for(let i of [1057,1018,1268])for(let s of both){
  for(let t=3;t<streets[i].L-3;t+=3.521){
   const p=sportStreet(i,t,s*10.682);mark(p.x,p.z,.338,true)
  }
 }
 const gate=sportStreet(1057,137.17,22.91);
 put(gate,k=>hallGate(gate,k));occupy(gate,10.917,1.414,2.19);
 for(let s of both)occupy(local(gate,9.353*s,-.461),7.971,.36,1.811);
 const westFence=sportStreet(1057,210.543,12.215);
 set(westFence,125.542,fence,.556);
 const end=local(westFence,62.771,0),P=local(gate,-13.314,-.458);
 const joint={x:(end.x+P.x)/2,z:(end.z+P.z)/2,a:Math.atan2(P.z-end.z,P.x-end.x)};
 set(joint,Math.hypot(P.x-end.x,P.z-end.z),fence,.54);
 wall(1057,25.67,174.34,-12.492,'low');wall(1057,183.64,231.28,-12.487,'low');
 wall(1057,241.82,271.29,-12.491,'low');
 wall(1018,3.86,302.43,-13.811,'site');wall(1018,3.55,39.26,12.57,'site');wall(1018,49.92,217.97,12.657,'site');
 const awning={x:-3515.21,z:3295.47,a:1.096};
 put(awning,k=>tent(awning,84.46,k));
 for(let n=0;n<12;n++){const [x,z]=xy(awning,(n/12-.5)*84.46,0);mark(x,z,.112)}
 put({x:-3459,z:3261},forecourt);
 for(const o of waterSportPitches){
  put(o,k=>pitch(o,k));
  for(let s of both){
   occupy(local(o,0,s*(o.D/2+.23)),o.W,.139,6.498);
   for(let a of both){let [x,z]=xy(o,a*3.66,s*(o.D/2-3.15));mark(x,z,.069)}
  }
 }
 for(let [x,z,H]of [[-3467.87,3294.73,18.01],[-3503.47,3254.85,18.08],[-3357.68,3128.77,17.56],[-3300.31,3243.11,17.7],[-3182.3,3189.89,17.34],[-3113.9,3045.89,17.77],[-3455.87,3454.81,19.1]]){
  if(onRoad(x,z,1.5)||wet(x,z,.411))continue;
  mark(x,z,.163);put({x,z},k=>flood(x,z,H,k))
 }
 // Keep the verified sign legible. The photographed tree is beyond the
 // right end of the plaque; don't put an extra procedural trunk in its text.
 for(let t=86.1;t<116;t+=2.91)for(let a of [6.28,8.37,10.45,12.87]){
  const p=sportStreet(1048,t,a);mark(p.x,p.z,.163,true)
 }
 const east=sportStreet(1048,93.72,16.35);
 put(east,k=>eastEntry(east,k));occupy(east,11.801,.49,2.01);occupy(local(east,-12.16,-.56),12.542,.298,1.912);
 wall(1048,16.94,87.831,16.356,'sport');wall(1048,112.457,245.62,16.356,'sport');
 // Keep the road side of the wall and the two gate approaches walkable.
 for(let [i,q,r,S,d,v]of [[1057,33,253,-1,10.987,13.292],[1057,154,249,1,10.921,12.515],[1018,16,273,-1,11.01,11.853],[1048,122,231,1,10.945,12.826]]){
  for(let t=q;t<r;t+=v){
   if(i===1057&&S===-1&&t>164&&t<192||i===1018&&t>66&&t<98)continue;
   const p=sportStreet(i,t,S*d);
   if(wet(p.x,p.z,.493)||bin(p.x,p.z).trees.some(a=>!a.reserve&&Math.hypot(a.x-p.x,a.z-p.z)<1.8))continue;
   mark(p.x,p.z,.139);put(p,k=>{if(!k)livingTree(p.x,p.z,5.651+.69*Math.sin(t),2.015,t*.117,'#b8cb93','street',.133,true,streets[i].angle)})
  }
 }
 // East bank: a continuous poplar line between canal and training grounds.
 // West bank: field beds on one side, open foundations and reeds on the other.
 const bank={x:-3569.09,z:3209.19,a:Math.atan2(-829.1,1750.8)},R=seeded(31884);
 for(let u=-175;u<463;u+=6.09+R()*3.7){
  if(u>-24&&u<18)continue;
  const o=local(bank,u,8.99+R()*1.661),h=5.24+R()*4.23,r=1.31+R()*1.13;
  if(wet(o.x,o.z,.412)||onRoad(o.x,o.z,4.988))continue;
  if(bin(o.x,o.z).buildings.some(b=>Math.abs(b.x-o.x)<b.w/2+1.01&&Math.abs(b.z-o.z)<b.d/2+1.01))continue;
  if(u>0||R()>.786){
   mark(o.x,o.z,.111);
   put(o,k=>{if(!k)livingTree(o.x,o.z,h,r,u*.053,'#adc792','setback',.018)})
  }
 }
 for(let t=-189;t<470;t+=12){
  if(t>-24&&t<23)continue;
  for(let s of both){
   const o=local(bank,t,s*7.067);
   if(onRoad(o.x,o.z,10.12))continue;
   put(o,k=>{
    if(!k)floor(o,0,0,12.013,2.088,.007,s===1?'#acc38b':'#aab282','grass',4.27);
    if(!k)for(let j=0;j<6;j++)panel(o,j*1.78-4.392,.341+.081*Math.cos(t+j),-.528*s,2.238,.716+.113*Math.sin(t+j),'#bdce87','rosetteGrass',1,1,(j%2?1:-1)*.396)
   })
  }
 }
 for(let j=0;j<10;j++){
  const o=local(bank,-84.002,14.21+j*4.147);
  put(o,k=>{
   if(k)return;
   floor(o,0,0,96.9,4.179,.0164,'#a28c65','wsStone',8.138);
   for(let i=-2;i<=2;i++)floor(o,0,i*.774,96.81,.694,.022,['#84a06b','#86ad59','#9cad6d'][j%3],'grass',3.77)
  })
 }
 for(let [x,z,h,r]of [[-3544.1,3219.58,5.88,2.33],[-3536.84,3213.1,7.1,2.41],[-3532.19,3209.4,6.65,2.91],[-3627.75,3237.6,6.11,2.46],[-3641.68,3242.8,7.28,2.4],[-3622.33,3226.21,5.8,2.73]]){
  if(wet(x,z,.411)||onRoad(x,z,4.9))continue;
  mark(x,z,.124);put({x,z},k=>{if(!k)livingTree(x,z,h,r,z*.052,'#a6be91','setback',.02)})
 }
}
export function* drawWaterSport(tasks,detail){
 paint();yield;
 for(const fn of tasks){fn(detail);yield}
}
