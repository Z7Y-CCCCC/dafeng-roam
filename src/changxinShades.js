// The same four nodes on the map, under the wheels and in the mesh.
// Sources: research/civic/changxinShades/sources.json. All geometry, signs
// and materials are redrawn here; no panoramic or aerial pixels in the game.
import {T,material,canvas,grain,quad,face,plane,poly,beam,post,strip,box,oval,shade,textMat,ring} from './gfx.js';
import {nightPaint,F} from './urbanPaint.js';
import {planar,parked,scooter} from './streetLife.js';
import {livingTree} from './foliage.js';
import {topiary,clipPlanting} from './gardenBeds.js';
import {seeded} from './layout.js';
import {cxCorners,cxBlocks,cxCars,cxScooters,cxTrees,cxBins,cxCabinets,cxLamps,cxFence,cxSign,cxFloor,cxTallLight,cxPlazaLetters} from './changxinShadesPlan.js';
const pi=Math.PI,half=pi/2,white='#f5f4ea',chalk='#ebe9df',gun='#39464a',metal='#c4cdcb';
const signs=['苏州银行','浦发银行'];
function materials(){
 const r=seeded(3081222);
 textMat('cxPlace','圆鼎市民服务广场',{w:1536,h:208,fg:'#f2ead7',stroke:'#cbbd9d',size:175,weight:900,shadow:true});
 textMat('cx24','24',{w:192,h:128,fg:'#fff',size:109,weight:600,font:'Arial'});
 for(const [i,t] of ['健康西路','常新中路'].entries())textMat('cxName'+i,t,
  {w:504,h:102,bg:i?'#216b51':'#205988',fg:'#e9eee6',font:F,weight:600,size:67});
 material('cxScreen',canvas(384,256,(g,w,h)=>{
  const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,'#253784');G.addColorStop(.42,'#435baf');G.addColorStop(1,'#18385a');
  g.fillStyle=G;g.fillRect(0,0,w,h);g.fillStyle='#6881c4';g.fillRect(22,29,340,3);
  for(let j=0;j<6;j++){
   g.beginPath();g.strokeStyle='rgba(159,189,232,'+(.1+j*.027)+')';g.lineWidth=6;
   g.arc(304,300,125+j*21,0,2*pi);g.stroke()
  }
  for(let i=0;i<w;i+=3)for(let j=0;j<h;j+=3){g.fillStyle='#1d284e38';g.fillRect(i,j,1,1)}
  grain(g,w,h,6,r)
 }),{shadow:false,wrap:false});
 material('cxCloth',canvas(512,256,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  for(const [p,c]of [[0,'#eceae2'],[.053,'#faf8f2'],[.26,'#fffffa'],[.5,'#d4d0c7'],[.74,'#fffef8'],[.947,'#f7f6f0'],[1,'#ebe9e2']])sky.addColorStop(p,c);
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<=w;i+=128){
   g.fillStyle='#817c731e';g.fillRect(i,0,3,h);g.fillStyle='#ffffffcc';g.fillRect(i+1,0,1,h)
  }
  for(let i=0;i<400;i++){
   g.fillStyle=i%2?'#6563530a':'#fbfde917';g.fillRect(r()*w,r()*h,1.6,12*r()+1)
  }
  grain(g,w,h,5,r)
 }),{side:T.DoubleSide});
 material('cxAshlar',canvas(768,512,(g,w,h)=>{
  g.fillStyle='#838279';g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++)for(let k=0;k<4;k++){
   const l=192*k,t=j*h/6,b=210+Math.floor(r()*20);
   g.fillStyle='rgb('+b+','+(b-4)+','+(b-11)+')';g.fillRect(l+.94,t+1,190.47,h/6-1.84);
   g.fillStyle='#fffce17e';g.fillRect(l+1,t+1,190,1.54);
   for(let a=0;a<23;a++){
    g.fillStyle=a&1?'#64615312':'#f9efcb20';g.fillRect(l+r()*181,t+r()*h/6,r()*8+1,r()*2+.51)
   }
  }
  grain(g,w,h,15,r)
 }));
 nightPaint(material('cxPane',canvas(512,384,(g,w,h)=>{
  const base=g.createLinearGradient(0,0,0,h);
  for(const [p,c]of [[0,'#223442'],[.32,'#41606a'],[.68,'#354955'],[.86,'#2f3e44'],[1,'#192329']])base.addColorStop(p,c);
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let j=0;j<4;j++){
   const l=j*128;g.fillStyle=['#fff0b80a','#252c2e53','#9ab3c328','#202d363a'][j];g.fillRect(l,0,128,h);
   if(j<2){
    const depth=42+j*40;g.fillStyle='#cabfa236';g.fillRect(l+4,depth,119,144);
    for(let k=0;k<29;k++){g.fillStyle='#2c303430';g.fillRect(l+4,depth+5*k,120,1.78)}
   }
   g.fillStyle='#141e26';g.fillRect(l,0,5,h);g.fillStyle='#637878';g.fillRect(l+5,0,1.71,h)
  }
  for(const t of [0,68,275,377]){
   g.fillStyle='#172732';g.fillRect(0,t,w,6);g.fillStyle='#7c8886';g.fillRect(0,t+6,w,1)
  }
  grain(g,w,h,4.1,r)
 }),{shadow:false}),.31,true);
 // Keep the two readable fascia systems distinct. The white panel wraps
 // around the curved corner in one continuous UV run; it is not ten signs.
 for(const [j,txt]of signs.entries())nightPaint(material(j?'cxSpd':'cxBsz',canvas(1024,144,(g,w,h)=>{
  const fill=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  fill(0,0,w,h,j?'#262856':'#82ab37');
  if(j){
   fill(912,0,112,h,'#cb3842');
   for(let k=0;k<3;k++){g.save();g.translate(77+k*19,72);g.rotate(.5);fill(-4,-28,10,56,'#fff');g.restore()}
  }
  if(!j){
   g.fillStyle='#f4f6f2';g.beginPath();g.roundRect(86,6,858,132,65);g.fill();
   g.lineWidth=10;g.strokeStyle='#86ad29';g.beginPath();g.arc(171,72,37,0,2*pi);g.stroke();
   g.lineWidth=8;g.strokeStyle='#235f39';g.beginPath();g.moveTo(139,98);g.lineTo(168,63);g.lineTo(189,78);g.lineTo(207,46);g.stroke();
   fill(134,35,11,11,'#c3462d')
  }
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=j?'#f4f4ed':'#263e37';
  g.font=j?'700 79px '+F:'bold 86px KaiTi,STKaiti,'+F;
  g.fillText(txt,j?338:460,70,j?348:415);
  g.font=j?'500 48px Arial':'500 61px Arial';
  g.fillText(j?'SPD BANK':'BSZ',j?687:781,77,j?309:180);
  fill(0,2,w,2,'#ffffff55');fill(0,h-3,w,3,'#162e3352');grain(g,w,h,3,r)
 }),{shadow:false,wrap:false}),.63);
 material('cxBelt',canvas(256,192,(g,w,h)=>{
  const col=['#63462f','#4a674d','#707745','#718143','#83854d','#656c41'];
  g.fillStyle=col[0];g.fillRect(0,0,w,h);
  for(let i=0;i<2700;i++){
   g.fillStyle=col[Math.floor(r()*6)];g.beginPath();g.ellipse(r()*w,r()*h,r()*5+2,r()*3+2,r()*pi,0,2*pi);g.fill()
  }
  grain(g,w,h,12,r)
 }),{shadow:false})
}
function band(a,b,y,z,c,m,repeat=1){
 const [x,u]=a,[X,U]=b,L=Math.hypot(X-x,U-u);
 quad([[x,y,u],[X,y,U],[X,z,U],[x,z,u]],c,m,[0,0,L/repeat,0,L/repeat,1,0,1])
}
const paint=(a,b,w=.157,c=white,y=.069)=>strip(...a,...b,w,c,'linePaint',y);
function top(P,c,m,uv){
 const [A,B,C]=P;
 if((B[0]-A[0])*(C[2]-A[2])-(B[2]-A[2])*(C[0]-A[0])>0){
  P.reverse();uv=[uv[6],uv[7],uv[4],uv[5],uv[2],uv[3],uv[0],uv[1]]
 }
 quad(P,c,m,uv,[0,1,0])
}
const uvWorld=(P,n)=>P.flatMap(([x,,z])=>[x/n,-z/n]);
function sail({centre:[x,z],columns,angle}){
 const u=Math.cos(angle),v=Math.sin(angle),P=(a,h,b)=>[x+a*u-b*v,h,z+a*v+b*u];
 const shell=(a,b)=>{
  const p=Math.abs(b)/2.44;
  return 3.049+.729*(1-(1-p)**2)-.156*(1-(a/3.146)**2)*(.77+.23*p)
 };
 const skin=(a,b)=>P(a,shell(a,b),b);
 for(let k=0;k<8;k++){
  const a=(k/8-.5)*6.292,b=a+6.292/8;
  for(let j=0;j<12;j++){
   const l=(j/12-.5)*4.88,h=l+4.88/12;
   const corners=[skin(a,l),skin(a,h),skin(b,h),skin(b,l)];
   quad(corners,'#fffcef','cxCloth',[k/8,j/12,k/8,(j+1)/12,(k+1)/8,(j+1)/12,(k+1)/8,j/12])
  }
  for(const s of [-1,1]){
   const l=s*2.44;
   beam(skin(a,l),skin(b,l),.045,.045,metal,'fine',6);
   if(s===1)beam(skin(a,0),skin(b,0),.048,.048,chalk,'fine',6)
  }
 }
 for(const [i,[X,Z]]of columns.entries()){
  const a=2.989*(i?1:-1);
  beam(P(a,.033,0),P(a,3.036,0),.141,.116,'#efece4','solid',12);
  post(X,Z,.044,.148,.226,'#a7ada7','fine',12);
  post(X,Z,.19,.076,.182,'#c7ccc4','fine',10);
  post(X,Z,2.81,.319,.163,metal,'fine',9);
  beam(P(a,3.02,0),P(a,4.973,0),.104,.043,chalk,'solid',9);
  post(X,Z,4.693,.144,.081,'#b3bab5','fine',9);
  for(const s of [-1,1]){
   const end=P(a,4.772,0),tip=skin(a,2.216*s);
   beam(tip,end,.023,.024,'#a4aeae','solid',6);
   for(let j=0;j<8;j++){
    const l=j*.305*s,b=(j+1)*.305*s;
    const Q=v=>P(a,shell(a,v)-.067,v);
    beam(Q(l),Q(b),.101-j*.006,.096-j*.006,'#d7d9d3','solid',7);
    if(j===1||j===6)beam(P(a-.108,shell(a,l)-.053,l),P(a+.108,shell(a,l)-.053,l),.032,.032,'#858c83','fine',6)
   }
  }
  oval(X,.053,Z,.51,.51,'#fff','lowAO',12)
 }
 // A little diffuse occlusion is visible between the legs even when the
 // sun casts the real shadow outside the roof, not a fixed black rectangle.
 plane(x,.052,z,9.16,6.59,'#fff','lowAO',0,angle)
}
function ribbon(c){
 const {s,t,mid,path,refuge,rim,beds,shrubs,arrow,cut}=c;
 poly(refuge,.044,'#c3c9cc','street',7.72);
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],A=rim[i-1],B=rim[i];
  const deck=(p,d,h)=>{const [x,z]=p.at(d);return [x,h,z]};
  const bandTop=(l,r,h,k,H,K,col,m,n)=>{
   const P=[deck(a,l,h),deck(b,l,k),deck(b,r,K),deck(a,r,H)];
   top(P,col,m,uvWorld(P,n))
  };
  bandTop(-3.388,3.388,.039,.039,.039,.039,'#c3c7cc','street',7.72);
  const stone=A.p.d/5.64,end=B.p.d/5.64;
  const side=(l,r,h,k,H,K,col,m,d=1)=>{
   const P=[deck(a,l,h),deck(b,l,k),deck(b,r,K),deck(a,r,H)];
   top(P,col,m,[stone,0,end,0,end,d,stone,d])
  };
  // The ground-height ramp follows the same curved paving rather than a
  // box stamped across the skew crossing. Finish with a shallow crossfall.
  const Y=A.h,Z=B.h;
  side(3.38,3.38,-.022,-.022,Y-.014,Z-.014,'#d0a846','edgeStone',.26);
  side(3.38,3.405,Y-.014,Z-.014,Y,Z,'#ffe29c','edgeStone',.081);
  side(3.405,3.612,Y,Z,Y,Z,'#f4c351','edgeStone',.323);
  side(3.612,6.13,Y,Z,Y,Z,'#e0d9cd','rustPavers',.76);
  side(6.13,6.9,Y,Z,.006,.006,'#d3cfc9','rustPavers',.23);
  side(4.928,5.241,Y+.004,Z+.004,Y+.004,Z+.004,'#e5d5b3','tactile',1);
  side(3.032,3.378,.046,.046,.046,.046,'#fff','gutter');
  if(i>3&&i<46)paint(a.at(3.08),b.at(3.08),.117,'#eceae0',.056);
 }
 for(let i=1;i<cut.length;i++)paint(cut[i-1],cut[i],.149);
 paint(cut[0],c.P(13.32,40.15));paint(c.P(13.32,40.15),c.P(13.32,22));
 paint(cut.at(-1),c.P(47.42,6.25));paint(c.P(47.42,6.25),c.P(21.91,6.25));
 // The eight zebra areas are separate: four trunk crossings are drawn
 // by roadPaint; only the four inclined slip-road crossings are drawn here.
 const angle=Math.atan2(path[25].z-path[23].z,path[25].x-path[23].x);
 plane(mid.x,.074,mid.z,4.34,6.551,white,'stripes',1.027,angle);
 const [x,z,r]=arrow;
 plane(x,.071,z,1.944,5.19,white,'rnArrow162',0,r);
 for(const P of beds){
  poly(P,.178,'#d0b17f','cxBelt',1.464);
  for(let i=0;i<P.length;i++){
   const a=P[i],b=P[(i+1)%P.length];band(a,b,.035,.187,'#c3c5bb','edgeStone',5.6);
   strip(...a,...b,.171,'#d4d1c2','edgeStone',.187,5.78)
  }
 }
 for(const [j,[x,z,w]]of shrubs.entries()){
  post(x,z,.166,.43,.071,'#675948','bark',6);
  topiary(x,z,w,1.41*w+.33,j%2?'#89a767':'#9ebc77',.69*j+s*2+t*5);
  oval(x,.189,z,w*1.21,w*1.18,'#fff','lowAO',10)
 }
 // Low burgundy and yellow planting border; do not use a tree generator
 // on the refuge or fill the cut-through for the waiting bicycles.
 for(const [j,bed]of beds.entries()){
  const [a,b]=bed;
  for(let i=0;i<12;i++){
   const f=(i+.9)/13,x=a[0]+(b[0]-a[0])*f+(j?0:s*.299),z=a[1]+(b[1]-a[1])*f+(j?t*.329:0);
   topiary(x,z,.24+.029*Math.sin(i*2.71),.41,i%4?'#a8555b':'#dbb975',.817*i+s+t)
  }
 }
}
function metalwork(){
 for(const [x,z,u,v] of cxLamps){
  const P=(l,y)=>[x+l*u,y,z+l*v],base=cxFloor(x,z);
  beam(P(0,base-.031),P(0,9.35),.13,.057,'#e6e5db','solid',9);
  beam(P(0,base),P(0,base+.55),.172,.151,'#b2bbb5','fine',9);
  const curl=[[0,7.68],[-.34,7.98],[-.422,8.26],[-.3,8.55],[.24,8.931],[.93,9.119],[1.96,9.226]];
  for(let j=1;j<curl.length;j++)beam(P(...curl[j-1]),P(...curl[j]),.052,.044,chalk,'fine',6);
  beam(P(1.77,9.242),P(2.66,9.32),.121,.081,'#909c9f','solid',8);
  beam(P(1.85,9.15),P(2.53,9.214),.089,.064,'#fff1d9','litDecor',7)
 }
 {
  const [x,z]=cxTallLight;
  beam([x,.024,z],[x,16.77,z],.183,.087,'#efece4','solid',9);
  post(x,z,.024,.576,.217,'#bfc2b8','fine',8);
  ring(x,16.71,z,.94,.94,.747,.747,gun,'two',0,pi*2,16);
  for(let i=0;i<6;i++){
   const a=i*pi/3,u=Math.cos(a),v=Math.sin(a);
   beam([x,16.32,z],[x+.856*u,16.69,z+.856*v],.042,.042,gun,'fine',6);
   beam([x+.69*u,16.75,z+.69*v],[x+1.07*u,16.583,z+1.07*v],.142,.134,gun,'solid',7);
   beam([x+.91*u,16.57,z+.91*v],[x+1.09*u,16.501,z+1.09*v],.11,.105,'#fff0cf','litDecor',7)
  }
  // Freestanding stone letters at the corner shown in cxSpdEast.
  const [X,Z,a]=cxPlazaLetters,p=planar(X,Z,a);
  p.B(0,.105,0,11.64,.183,.733,'#afa590','edgeStone',true);
  for(let i=0;i<4;i++)p.F(0,.795,i*.043,11.19,1.349,i===3?'#fff':'#927f68','cxPlace')
 }
 for(const [x,z]of cxCabinets){
  box(x,.137,z,1.46,.289,.871,'#aaa797','fine');
  box(x,.997,z,1.417,1.442,.782,'#b4b9ae','fine');
  box(x,1.758,z,1.463,.088,.829,'#cfd1bf','fine');
  box(x,.95,z+.391,.022,1.31,.02,'#57605b','fine');
  for(const s of [-1,1]){
   box(x+s*.094,1.071,z+.403,.039,.189,.041,gun,'fine');
   for(let j=0;j<4;j++)box(x+s*.369,.46+.049*j,z+.4,.418,.023,.023,'#5c675c','fine')
  }
 }
 for(const [i,[x,z]]of cxBins.entries()){
  const base=cxFloor(x,z),color=['#667880','#537661','#4a7197','#88504a'][i];
  box(x,base+.43,z,.567,.799,.591,color,'fine');box(x,base+.867,z,.593,.115,.634,shade(color,1.35),'fine');
  box(x,base+.733,z+.292,.416,.15,.029,'#27332e','fine');
  box(x,base+.43,z+.299,.133,.156,.019,'#dbe2d7','fine')
 }
 const [x,z]=cxSign;
 post(x,z,.011,3.679,.052,metal,'fine',8);
 for(const [i,a]of [0,half].entries()){
  const y=3.168+.474*i,p=planar(x,z,a);
  p.B(0,y,0,2.213,.464,.112,'#d3d8cc');
  for(const s of [-1,1])p.F(0,y+.039,s*.064,2.17,.365,'#fff','cxName'+i,s<0?pi:0)
 }
 for(let i=1;i<cxFence.length;i++){
  const [x,z]=cxFence[i-1],[X,Z]=cxFence[i],d=Math.hypot(X-x,Z-z),n=Math.round(d/2.78);
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,a=Math.atan2(z-Z,X-x),P=planar(x+(X-x)*t,z+(Z-z)*t,a);
   const h=Math.max(.02,cxFloor(x+(X-x)*t,z+(Z-z)*t));
   P.F(0,h+.493,0,d/n,.846,'#e5f0d8','dfRail');
   P.B(-d/n/2,h+.484,0,.075,.976,.075,'#476456');
   P.B(-d/n/2,h+.088,0,.236,.119,.313,'#777c75')
  }
 }
}
function ground(){
 // Three separate forecourts. Paving stays below the road and its ramps;
 // do not connect the private parking aisles to the vehicle route graph.
 poly([[1154.37,387.14],[1285.11,368.73],[1305,382.73],[1302.61,439.56],[1154.01,444.55]],.006,'#c0b9ad','setback',7.2);
 poly([[1155.24,403.41],[1291.54,401.72],[1291.11,429.25],[1282.42,433.71],[1154.8,432.17]],.014,'#bcb9b1','street',7.71);
 poly([[1156.1,462.6],[1306.44,464.22],[1305.64,526.62],[1174.03,517.39]],.007,'#d4cbc1','setback',7.2);
 poly([[1244.46,469.09],[1279.4,468.87],[1286.07,471.09],[1294.69,479.1],[1295.7,517.4],[1274.6,516.16],[1267.7,495.4],[1244.18,494.1]],.017,'#c1beb7','street',7.71);
 poly([[1342.81,462.13],[1416.27,460.21],[1416.27,511.4],[1341.74,519.73]],.006,'#d0cbc1','setback',7.2);
 for(const z of [409.84,415.45,427.74]){
  for(let k=0;k<=43;k++){
   const x=1163.17+k*2.74;
   paint([x,z-2.573],[x,z+2.573],.073,'#dcdbcc',.021)
  }
  paint([1163.17,z-2.569],[1280.97,z-2.569],.077,'#dcdbcc',.021)
 }
 // The eastern quarter has brown beds divided by narrow cultivated strips.
 // Hold the space open: no inferred block or invented commercial frontage.
 poly([[1344.41,344.51],[1409.68,344.51],[1410.4,434.78],[1357.66,434.63],[1344.24,421.62]],-.018,'#c1b390','roughTrack',8.35);
 for(const [j,[x,w]]of [[1352.61,13.04],[1367.24,20.34],[1389.37,18.43]].entries()){
  for(let i=0;i<5;i++){
   const z=351.26+i*15.2;
   plane(x+w/2,-.005,z,w-.7,13.95,(i+j)%3===0?'#bdac85':(i+j)%2?'#bfaf77':'#a5aa72','grainRows',6.9,.017);
   for(let k=0;k<4;k++)strip(x+1,z-5.7+k*3.67,x+w-.76,z-5.53+k*3.67,.137,'#807657','roughTrack',.004,4.7)
  }
 }
 for(const [x,z,w,d]of [[1347.49,383.67,5.84,78.75],[1384.34,430.08,62.87,4.19],
  [1348.81,503.08,5.04,46.91],[1300.41,502.39,4.51,47.12],[1301.85,377.27,5.35,69.36],
  [1183.98,435.3,56.92,4.57],[1259.11,434.97,34.79,3.38]]){
  plane(x,.016,z,w,d,'#7f9460','grass',5.12)
 }
}
function decoration(){
 // The 31-degree photograph looks into a dense, low, clipped belt. It is
 // interrupted at the corner by the road-name post and at the bins, not
 // a set of isolated spheres floating over an empty field.
 for(const [x,z,w,d,h,c]of [
  [1347.52,395.84,3.01,42.61,.81,'#9cb276'],[1350.69,405.42,2.61,29.64,.69,'#b4c379'],
  [1349.65,422.09,5.73,2.33,.82,'#839963'],[1354.42,426.82,7.22,2.03,.72,'#b2c16c'],
  [1361.48,429.07,11.45,2.16,.91,'#8aa665'],[1374.84,430.67,14.18,2.45,.706,'#abc176'],
  [1396.19,431.17,27.59,2.34,.867,'#93ae64'],[1350.27,490.48,2.937,22.51,.89,'#84a053'],
  [1364.73,474.36,14.47,1.62,.664,'#adb66e'],[1386.67,470.8,22.74,2.61,.858,'#a7bc75'],
  [1299.31,500.43,1.88,24.31,.647,'#91a369'],[1252.49,435.77,26.66,1.73,.613,'#87a361']
 ])clipPlanting(x,z,w,d,h,c);
 for(const [i,[x,z]]of cxTrees.entries()){
  if(i%4===1)continue;
  for(let k=0;k<3;k++){
   const a=i*2.512+k*2.15;
   topiary(x+.98*Math.cos(a),z+.98*Math.sin(a),.731+.084*Math.cos(i),.9+.063*Math.sin(i),k?'#a3b86e':'#8ba975',a)
  }
 }
}
// The tower in cxTower is not a flat-roofed office. Its end bays project
// through a red-brown upper band into low hip roofs. Each offset is higher
// than the public footway and stays within the base envelope at ground level.
function towerCap(b){
 const hip=(x,z,w,d,y,lift)=>{
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]],L=w/2+.42,D=d/2+.29;
  const outer=corners.map(([u,v])=>[x+u*L,y,z+v*D]),inner=corners.map(([u,v])=>[x+u*L*.409,y+lift,z+v*D*.294]);
  for(let i=0;i<4;i++){
   const j=(i+1)%4,Q=[outer[i],outer[j],inner[j],inner[i]];
   top(Q,'#706957','roofTin',uvWorld(Q,4.93));
   beam(outer[i],inner[i],.089,.089,'#a9a28d','fine',6)
  }
  box(x,y+lift+.101,z,L*.861,.237,D*.636,'#8d836d','roofTin',4.49)
 };
 for(let j=0;j<3;j++){
  const x=b.l+b.w*(j+.5)/3,y=b.h+(j===1?.1:1.07);
  box(x,b.h-.227,b.z,b.w/3-.36,1.911,b.d+.026,'#9b705f','cxAshlar',4.43);
  box(x,y-.14,b.z,b.w/3+.408,.315,b.d+.712,'#c7b89e','solid');
  hip(x,b.z,b.w/3,b.d,y,2.05)
 }
 const x=b.l-.071,z=b.z;
 for(const s of [-1,1]){
  box(x-.26,20,z+s*2.133,.813,33.79,.47,'#846150','cxAshlar',4.13);
  box(x-.17,19.66,z+s*6.713,.729,33.44,.62,'#b89c84','cxAshlar',4.13)
 }
 for(let j=0;j<10;j++){
  const y=5.81+j*3.149;
  box(x-.323,y,z,.773,2.91,3.99,'#b8a487','cxAshlar',3.98);
  face(x-.721,y+.337,z,3.75,1.91,'#c3bfae','cxPane',-half,1.13,1);
  box(x-.517,y-.723,z,1.18,.139,4.88,'#987261','fine')
 }
}
// Sections face OUT from the shared polygon used for the skyline and
// collision footprint. No invisible cuboid across the curved bank entrance.
function building(b,detail){
 const {outline:P,cxType:type,h}=b,bank=type==='bsz',spd=type==='spd',drum=type==='drum',mall=type==='mall',east=type==='eastTower',high=east||type==='westTower';
 const tint=bank?'#b6a993':spd?'#c1ab97':mall?'#c99368':drum?'#6b4735':high?'#d0c2ad':'#bfae96';
 if(!detail){
  poly(P,h,'#85857d','setback',6.2);
  if(east)towerCap(b);
  else if(!drum)for(const k of [-1,1]){
   box(b.x+k*(b.w*.237),h+.87,b.z,b.w*.21,1.74,Math.min(4.23,b.d*.4),'#beb19b','cxAshlar',5.12);
   box(b.x+k*(b.w*.237),h+1.8,b.z,b.w*.21+.21,.139,Math.min(4.43,b.d*.4+.2),metal,'fine')
  }
 }
 let arc=0;
 for(let i=0;i<P.length;i++){
  const [x,z]=P[i],[X,Z]=P[(i+1)%P.length],w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x),
        nx=Math.sin(a),nz=Math.cos(a),cx=(x+X)*.5,cz=(z+Z)*.5;
  const {B,F:panel,P:pt}=planar(cx,cz,a);
  const glass=(u,y,W,H,o=.052,c='#afc3bf',n=1)=>face(...pt(u,y,o),W,H,c,'cxPane',a,n,1);
  const belt=(y,height,depth,c,m='fine')=>B(0,y,depth*.45,w+.034,height,depth,c,m,true);
  const shop=(u,y,W,H,index)=>panel(u,y,.368,W,H,'#fff',index?'cxSpd':'cxBsz');
  const curved=bank&&w<2.3&&cx>1270&&cz<494;
  const front=bank?nz<-.9||nx>.91:spd?nz>.86:mall?nz>.69:false;
  if(detail){
   if(!drum&&w>5){
    const n=Math.max(1,Math.round(w/(high?4.13:5.1)));
    for(let j=0;j<=n;j++){
     const t=(j/n-.5)*w;
     B(t,2.24,.093,.178,4.48,.271,bank?'#b0a28e':'#afa58e','cxAshlar');
     if(high&&j%3===1)B(t,h*.56,.104,.214,h*.79,.26,'#c8b8a1')
    }
    if(bank&&nz<-.98){
     for(const s of [-1,1]){
      B(s*.876,1.68,.184,1.731,3.34,.165,'#1f3435');
      glass(s*.876,1.735,1.643,3.12,.282,'#8d9e93',.49);
      B(s*.125,1.501,.363,.044,.79,.106,'#d9d4bc')
     }
     B(0,.098,.68,4.38,.19,1.34,'#918f84','edgeStone');
     B(0,.205,.37,4.18,.123,.664,'#ccc5b2','edgeStone');
     for(const s of [-1,1])B(s*2.61,1.593,.19,.437,3.018,.09,'#87382d')
    }
    const p=pt(-w*.5,.025,.39),q=pt(w*.5,.025,.39);
    strip(p[0],p[2],q[0],q[2],.79,'#fff','wallFoot',.035)
   }
   continue
  }
  face(cx,h*.5-.033,cz,w,h+.066,tint,'cxAshlar',a,w/4.57,h/3.31);
  belt(.231,.427,.17,'#767a74');belt(h-.171,.349,.35,'#dcdbcd');
  if(drum){
   if(nz>.037||nx>.43){
    belt(5.33,8.87,.038,'#d5b038');belt(10.01,.142,.103,'#564032');
    if(i%4===0)B(0,13.21,.037,.61,4.88,.059,'#382d29')
   }
   continue
  }
  if(curved){
   for(let j=0;j<2;j++)glass(0,6.947+j*3.087,w-.081,2.632,.079,'#a5afa3',.5);
   glass(0,2.076,w-.077,3.32,.08,'#a0aea0',.5);
   belt(4.699,1.687,.321,'#83a83e');
   const u=arc/10,U=(arc+1)/10;arc++;
   quad([pt(-w*.5-.04,3.951,.344),pt(w*.5+.04,3.951,.344),pt(w*.5+.04,5.462,.344),pt(-w*.5-.04,5.462,.344)],
    '#fff','cxBsz',[u,0,U,0,U,1,u,1]);
   belt(11.994,.18,.27,'#656858');
   if(arc===1||arc===6||arc===10){
    B(0,1.975,.173,.707,3.251,.106,'#882e23');B(0,1.953,.233,.081,2.714,.023,'#d69e58')
   }
   if(arc===3||arc===8){
    B(0,3.601,.136,w,.283,.151,'#471f20');
    for(let h=0;h<11;h++)B((h-5)*.159,3.612,.227,.094,.074,.017,'#df4e33','litDecor')
   }
   continue
  }
  const n=Math.max(1,Math.round(w/(high?3.89:4.51)));
  if(w>3.4){
   const floors=high?10:bank?2:spd?2:3,lower=bank?5.73:high?4.1:spd?5.78:5.12,height=(h-lower-.79)/floors;
   for(let j=0;j<floors;j++){
    if(mall&&front&&i%2===0)continue;
    for(let k=0;k<n;k++){
     const u=((k+.5)/n-.5)*w,Y=lower+(j+.5)*height;
     if(high&&w<18&&k%3!==1)continue;
     const W=w/n*(high?.675:spd?.844:.768),H=height*(spd?.544:high?.66:.78);
     glass(u,Y,W,H,.052,j%3===1?'#bdc4bd':'#aeb7af');
     B(u,Y-H*.5-.049,.081,W+.15,.101,.229,'#aaa594');
     if(high&&w>18&&k%3===1){
      B(u,Y-H*.33,.276,W+.26,.792,.469,'#b5aa94');
      B(u,Y-H*.33+.436,.301,W+.33,.081,.591,'#ebe0cc')
     }
    }
   }
   for(let k=0;k<n;k++)glass(((k+.5)/n-.5)*w,2.129,w/n*.907,3.41,.061,'#839594');
   belt(3.931,.186,.259,'#776c5e');
   if(front&&bank){
    belt(4.699,1.687,.331,'#7ea739');
    if(w>10)shop(0,4.7,Math.min(14.03,w-.45),1.52,0)
    if(w>20)panel(-w*.364,4.76,.376,1.03,.824,'#e5e8d8','cx24')
   }else if(front&&spd&&w>18){
    belt(4.738,1.699,.298,'#272954');shop(-.077*w,4.751,24.09,1.662,1)
    glass(0,h-1.767,w-.43,1.674,.073,'#bdc8c8',5);
    glass(w*.449,h*.583,2.76,h*.696,.142,'#afbec7',.76)
   }else if(mall&&front){
    belt(5.12,1.35,.193,'#806b56');
    if(w>17){
     B(0,12.91,.119,w-.16,14.1,.231,'#bc8560','cxAshlar');
     B(.142*w,12.22,.389,13.42,9.83,.346,'#322e2c');
     panel(.142*w,12.22,.569,13.05,9.47,'#fff','cxScreen');
     for(let j=0;j<13;j++)B(-w*.35+j*.716,9.202,.331,.528,8.82,.29,'#bbc4bf')
    }
   }else if(!high&&w>8)belt(4.541,1.02,.222,'#7d7865');
   if(high){
    belt(5.1,.369,.431,'#a3957b');belt(h-1.42,.213,.314,'#a39982')
    if(w>26){
     for(let k=0;k<n;k+=3){
      const u=((k+.5)/n-.5)*w;
      B(u,h*.57,.376,w/n*.87,h*.798,.749,'#a9907d','cxAshlar');
      for(let j=0;j<10;j++){
       const Y=lower+(j+.5)*height;
       glass(u,Y,w/n*.79,height*.697,.792,j%4===2?'#b0b098':'#adbaba');
       B(u,Y-height*.399,.431,w/n*.938,.141,.986,'#c8bda9')
      }
     }
     for(let j=0;j<7;j++){
      const u=((j*5+1)%n+.511)/n*w-w*.5,Y=lower+(j+.216)*height;
      B(u,Y,.216,.798,.506,.418,'#c7c7b5');B(u,Y,.431,.539,.328,.02,'#787e74')
     }
    }
   }
  }
 }
}
export function initChangxinShades(entry){
 materials();
 const add=(x,z,type,o)=>{const c=entry(x,z);(c.changxinShades??=[]).push({type,o})};
 add(1323.8,450.7,'ground');add(1323.8,450.7,'lamps');
 for(const c of cxCorners)add(c.mid.x,c.mid.z,'corner',c);
 for(const b of cxBlocks)add(b.x,b.z,'block',b);
 for(const a of cxCars)add(a[0],a[1],'car',a);
 for(const a of cxScooters)add(a[0],a[1],'scooter',a);
 for(const [i,a]of cxTrees.entries())add(a[0],a[1],'tree',[...a,i])
}
export function* drawChangxinShades(list,detail){
 for(const {type,o}of list){
  if(type==='block')building(o,detail);
  else if(detail){if(type==='ground')decoration();else continue}
  else if(type==='ground')ground();
  else if(type==='corner'){ribbon(o);yield;sail(o.canopy)}
  else if(type==='lamps')metalwork();
  else if(type==='car')parked(o[0],o[1],o[2],o[3],o[4]?.014:.017,false);
  else if(type==='scooter')scooter(...o,.044);
  else if(type==='tree'){
   const [x,z,h,r,i]=o;
   livingTree(x,z,h,r,i*2.399,['#d0dcac','#c3d59f','#bccb99','#cfdda5'][i%4],i%3?'street':'park',.016)
  }
  yield
 }
}
