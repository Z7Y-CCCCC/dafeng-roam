// Original texture studies. No raster map or panorama is sampled at runtime.
import {T,mats,canvas,grain,material} from './gfx.js';
import {seeded} from './layout.js';
import {F,nightPaint} from './urbanPaint.js';
export function channelSkin(){
 if(mats.chWall)return;
 const r=seeded(24693);
 const both={side:T.DoubleSide};
 // U runs along the road (14.8 m); V spans both pours. The towpath
 // has pale worn cement, an irregular dusty margin, no painted divider.
 material('chConcrete',canvas(1024,448,(g,w,h)=>{
  const R=seeded(47239),tau=2*Math.PI;
  g.fillStyle='#c5c2b9';g.fillRect(0,0,w,h);
  const b=g.createLinearGradient(0,0,0,h);
  for(const [s,c]of [[0,'#77563980'],[.052,'#735a3324'],[.11,'#ffd79508'],[.184,'#534c451a'],[.256,'#fff7e104'],[.38,'#504c4617'],[.49,'#eee6d90f'],[.62,'#554c4419'],[.73,'#fff9e50a'],[.86,'#554d4217'],[.95,'#78532e20'],[1,'#7756398d']])b.addColorStop(s,c);
  g.fillStyle=b;g.fillRect(0,0,w,h);
  for(let j=0;j<12200;j++){
   const x=R()*w,y=R()*h,n=R()**6;
   g.fillStyle=['#8979630b','#fff4e412','#dbd7c111','#574e470b'][j%4];
   g.beginPath();g.ellipse(x,y,.73+n*32,.46+n*9,(R()-.5)*.48,0,tau);g.fill()
  }
  for(let j=0;j<3200;j++){
   const x=R()*w,y=R()*h;
   g.fillStyle=j%2?'#fffff510':'#584c3e12';g.fillRect(x,y,.4+R()*.84,2+R()*16)
  }
  for(let j=0;j<2;j++){
   const y=j*h,sg=j?-1:1;
   for(let i=0;i<4500;i++){
    const x=R()*w,t=x*tau/w,k=10+4*Math.sin(t*8)+6*Math.sin(t*3)+4*Math.cos(15*t);
    const z=y+sg*R()**2*(17+1.23*k);
    g.fillStyle=['#a87c4552','#94755248','#fff4cd52','#54453a48'][i%4];g.fillRect(x,z,R()*5+.39,.78+R()*2.2)
   }
  }
  for(const x of [134,470,810]){
   g.fillStyle='#5446394a';g.fillRect(x,0,1.06,h);g.fillStyle='#fff9ed82';g.fillRect(x+1.07,0,.93,h)
  }
  g.fillStyle='#5c534a7c';g.fillRect(0,h/2-1,w,1.32);
  g.fillStyle='#fff5dcb0';g.fillRect(0,h/2+.35,w,.83);
  for(let j=0;j<610;j++){
   const x=w*R();g.fillStyle='#64523c36';g.fillRect(x,h*.5-2*R(),.35+R()*4,1+R()**4*4)
  }
  for(const [x,y,u,v,n]of [[470,145,1,2,29],[712,0,-1,3,38],[890,448,-.94,-3.4,14],[129,225,-2,2,23]]){
   let a=x,c=y;g.beginPath();g.moveTo(x,y);
   for(let k=0;k<n;k++){a+=u+R()*6-3;c+=v+R()*5-2.5;g.lineTo(a,c)}
   g.strokeStyle='#554b4069';g.lineWidth=.94;g.stroke()
  }
  grain(g,w,h,25,R)
 }),{shadow:false});
 for(const m of ['chBed','chDust'])material(m,canvas(512,512,(g,w,h)=>{
  const R=seeded(250639),earth=m==='chDust';
  g.fillStyle=earth?'#bdab8d':'#80954f';g.fillRect(0,0,w,h);
  for(let j=0;j<7500;j++){
   const x=R()*w,y=R()*h,a=R()**6;
   g.fillStyle=(earth?['#c0885a24','#51453925','#fff1c942','#bda78b2a']:['#bfad643f','#d1cb6b46','#233b2234','#39422231'])[j%4];
   g.beginPath();g.ellipse(x,y,1.08+a*17,.768+a*9,R()*5.32,0,6.29);g.fill()
  }
  grain(g,w,h,39,R)
 }),{shadow:false});
 material('chBush',canvas(256,192,(g,w,h)=>{
  const R=seeded(22082);
  for(let j=0;j<70;j++){
   const v=R()*5.76,u=R()**.71;
   const x=w*(.5+.4*u*Math.cos(v)),y=h*(.545+.37*u*Math.sin(v));
   g.strokeStyle='#654639';g.lineWidth=1.67;g.beginPath();g.moveTo(128,192);g.lineTo(x,y);g.stroke();
   for(let k=0;k<33;k++){
    g.fillStyle=['#a46853','#683c38','#8e4240','#6d573b','#90352b','#96514a'][Math.floor(R()*6)];
    g.beginPath();g.ellipse(x+R()*37-18,y+R()*28-16,3+R()*3,2+R()*2,R()*5,0,6.29);g.fill()
   }
  }
 }),{side:T.DoubleSide,alphaTest:.44,shadow:false});
 material('chBlue',canvas(768,192,(g,w,h)=>{
  g.fillStyle='#30649b';g.fillRect(0,0,w,h);
  const R=seeded(2104);
  for(let j=0;j<105;j++){
   const x=w*R(),y=h*R(),k=R()<.48?0:h,t=(x-w*.5)*.24;
   g.fillStyle=j%2?'#cadeff19':'#13284220';g.beginPath();
   g.moveTo(x,k);g.lineTo(x+1.3+4*R(),k);g.lineTo(x-t*R(),y);g.fill()
  }
  for(let x of [12,334,514,756]){g.fillStyle='#203b5959';g.fillRect(x,0,3,h);g.fillStyle='#9ebee692';g.fillRect(x+3,0,1,h)}
  g.strokeStyle='#192b4d88';g.lineWidth=6;g.strokeRect(2,2,w-4,h-4);grain(g,w,h,15,R)
 }),both);
 material('chPost',canvas(256,640,(g,w,h)=>{
  g.fillStyle='#812a36';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=31){
   g.fillStyle='#491f2b';g.fillRect(0,y,w,2.8);g.fillStyle='#bc696a';g.fillRect(0,y+3,w,1.5)
  }
  g.fillStyle='#fffcf0';g.textAlign='center';g.textBaseline='middle';g.font='bold 88px '+F;
  g.shadowColor='#491620';g.shadowOffsetX=3;g.shadowOffsetY=5;g.shadowBlur=3;
  Array.from('峰杰机械').forEach((k,i)=>g.fillText(k,148,85+126*i,86));
  g.fillStyle='#f4e8df';g.fillRect(22,32,5,468);g.fillRect(40,32,3,468);g.fillRect(22,518,207,4);
  g.beginPath();g.moveTo(28,578);g.lineTo(94,548);g.lineTo(94,567);g.lineTo(218,567);g.lineTo(218,589);g.lineTo(94,589);g.lineTo(94,608);g.fill();
  grain(g,w,h,17,seeded(47312))
 }),{shadow:false,wrap:false});
 material('chFascia',canvas(1024,144,(g,w,h)=>{
  const R=seeded(49451);
  g.fillStyle='#895e5d';g.fillRect(0,0,w,h);
  for(let j=0;j<380;j++){
   g.fillStyle=j%2?'#ffecdd13':'#39252111';g.fillRect(w*R(),0,R()*4+1,R()*h)
  }
  g.fillStyle='#edbf5b';g.textBaseline='middle';g.textAlign='center';g.font='bold 98px '+F;
  g.shadowColor='#49271e';g.shadowBlur=5;g.shadowOffsetX=4;g.shadowOffsetY=6;
  Array.from('双沟珍宝坊').forEach((k,i)=>g.fillText(k,98+132*i,77));
  // Only the old advertisement is legible. Leave the shop-name end blank.
  g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0;g.fillStyle='#e6dbcb8f';
  g.fillRect(704,27,3,91);g.fillRect(9,4,w-18,3);g.fillRect(9,h-9,w-18,3);grain(g,w,h,18,R)
 }),{shadow:false,wrap:false});
 material('chPoster',canvas(192,256,(g,w,h)=>{
  const R=seeded(3536);g.fillStyle='#dddbcb';g.fillRect(0,0,w,h);
  for(let i=0;i<6;i++){g.fillStyle=['#334c72','#d1a961','#ba4934'][i%3];g.fillRect(8,9+i*34,176,7+i*4)}
  for(let i=0;i<30;i++){g.fillStyle='#faf3dd9a';g.fillRect(13+R()*142,33+R()*202,5+R()*18,1+R()*9)}
  grain(g,w,h,30,R)
 }),{shadow:false});
 material('chGlass',canvas(256,384,(g,w,h)=>{
  const R=seeded(2215),b=g.createLinearGradient(0,0,0,h);
  for(const [k,c]of [[0,'#384a4e'],[.23,'#708285'],[.43,'#45504a'],[.59,'#758278'],[.61,'#a09a83'],[.73,'#807b6a'],[1,'#263030']])b.addColorStop(k,c);
  g.fillStyle=b;g.fillRect(0,0,w,h);
  for(let i=0;i<105;i++){
   g.fillStyle=i%2?'#152d2877':'#3f502c52';g.beginPath();g.arc(w*R(),135+R()*82,3+R()*17,0,6.29);g.fill()
  }
  for(let x of [27,152,186]){g.fillStyle='#e6f2fa18';g.beginPath();g.moveTo(x,h);g.lineTo(x+26,h);g.lineTo(x+77,0);g.lineTo(x+51,0);g.fill()}
  g.strokeStyle='#263737';g.lineWidth=9;g.strokeRect(0,0,w,h);grain(g,w,h,11,R)
 }),{shadow:false});
 material('chWall',canvas(512,384,(g,w,h)=>{
  g.fillStyle='#eeede5';g.fillRect(0,0,w,h);
  let b=g.createLinearGradient(0,0,0,h);
  for(const [p,c]of [[0,'#31281d54'],[.068,'#4034250d'],[.28,'#877e7104'],[.81,'#786b4f09'],[.947,'#675f4e32'],[1,'#58492849']])b.addColorStop(p,c);
  g.fillStyle=b;g.fillRect(0,0,w,h);
  for(let i=0;i<800;i++){
   const x=r()*w,y=h-r()**2*65,len=1+r()**3*54;
   g.fillStyle=i%2?'#d2cab617':'#6d624c0d';g.fillRect(x,y,1+r()*5,len);
   if(i<90){g.fillStyle='#6759440d';g.fillRect(x,0,r()*4+1,r()**2*134)}
  }
  for(let i=0;i<35;i++){g.fillStyle='#f8f3ea14';g.fillRect(w*r(),r()*h,r()*93,r()*82)}
  grain(g,w,h,14,r)
 }),both);
 // Pressed double leaves; all paint is neutral so one map works with
 // several weathered colours. No unit numbers, couplets or shop names.
 material('chLeaves',canvas(384,480,(g,w,h)=>{
  const R=seeded(7897421);
  g.fillStyle='#383c3c';g.fillRect(0,0,w,h);
  for(const x of [6,195]){
   const grad=g.createLinearGradient(x,0,x+182,0);
   for(const [at,c]of [[0,'#777c79'],[.052,'#cdcfcb'],[.065,'#c1c8c6'],[.7,'#e6e9e6'],[.92,'#d5d6cc'],[1,'#888b86']])grad.addColorStop(at,c);
   g.fillStyle=grad;g.fillRect(x,5,183,471);
   for(const [y,h]of [[26,272],[323,121]]){
    g.strokeStyle='#e6edee';g.lineWidth=4;g.strokeRect(x+18,y,147,h);
    g.strokeStyle='#757979';g.lineWidth=5;g.strokeRect(x+16,y-2,147,h);
    g.strokeStyle='#edf0eb';g.lineWidth=4;g.strokeRect(x+22,y+4,135,h-12);
    g.fillStyle='#6d787829';g.fillRect(x+26,y+7,128,h-19);
    for(let i=0;i<3;i++){
     const u=x+35+39*i;
     g.fillStyle='#52585865';g.fillRect(u,y+20,30,h-41);
     g.fillStyle='#e2e5df';g.fillRect(u+2,y+22,28,h-40);
     g.fillStyle='#bec3bf';g.fillRect(u+2,y+22,25,h-44)
    }
   }
   g.fillStyle='#77776f';g.fillRect(x,458,183,4)
  }
  const dark=g.createLinearGradient(0,0,0,h);
  for(const [f,c]of [[0,'#12150f8c'],[.13,'#201c141a'],[.72,'#0e161410'],[.93,'#31211327'],[1,'#291d0e7d']])dark.addColorStop(f,c);
  g.fillStyle=dark;g.fillRect(0,0,w,h);
  for(let j=0;j<150;j++){g.fillStyle='#73543840';g.fillRect(R()*w,h-R()**2*38,R()*3,R()*31)}
  grain(g,w,h,14,R)
 }),{shadow:false,wrap:false});
 material('chPlinth',canvas(384,96,(g,w,h)=>{
  const R=seeded(435681);
  const t=g.createLinearGradient(0,0,0,h);
  for(const [at,c]of [[0,'#cac8b9'],[.07,'#929085'],[.42,'#aaa996'],[.83,'#79796b'],[1,'#535145']])t.addColorStop(at,c);
  g.fillStyle=t;g.fillRect(0,0,w,h);
  for(let i=0;i<1300;i++){
   const x=R()*w,y=h-R()**2*100;
   g.fillStyle=i%2?'#e2d5ae1d':'#4f573b23';g.beginPath();g.ellipse(x,y,1+R()*5,1+R()*7,.51*R(),0,6.29);g.fill()
  }
  grain(g,w,h,26,R)
 }),{shadow:false});
 material('chRidge',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#5e5048';g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++)for(let j=0;j<11;j++){
   const x=i*32,y=j*48,t=174+Math.floor(r()*27),fill=g.createLinearGradient(x,0,x+32,0);
   for(const [k,f] of [[0,.56],[.12,.78],[.32,.94],[.55,.98],[.72,.93],[.84,.8],[.9,1.17],[1,1.04]]){
    const a=Math.floor(t*f);fill.addColorStop(k,'rgb('+a+','+a+','+a+')')
   }
   g.fillStyle=fill;g.fillRect(x,y,32,48);g.fillStyle='#332a2763';g.fillRect(x,y,32,2);
   g.fillStyle='#fffce34d';g.fillRect(x+4,y+2,19,1);
   g.fillStyle='#352c2818';g.fillRect(x+4,y+41,17,6)
  }
  grain(g,w,h,19,r)
 }),both);
 material('chShut',canvas(384,384,(g,W,H)=>{
  g.fillStyle='#c0c4c1';g.fillRect(0,0,W,H);
  const grad=g.createLinearGradient(0,0,W,0);
  [[0,'#596160'],[.045,'#b6bbb7'],[.6,'#dbdcdb'],[.94,'#a8b1ac'],[1,'#49585a']].forEach(([p,c])=>grad.addColorStop(p,c));
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=10){
   g.fillStyle='#525553a6';g.fillRect(0,y,W,1.75);
   g.fillStyle='#fff9';g.fillRect(0,y+1.75,W,1.19);
   g.fillStyle='#66594435';g.fillRect(0,y+7,W,3)
  }
  g.fillStyle='#565b59';g.fillRect(0,H-15,W,13);
  g.fillStyle='#303431';g.fillRect(W*.5-21,H-37,42,7);
  grain(g,W,H,12,r)
 }),both);
 nightPaint(material('chWindow',canvas(256,192,(g,w,h)=>{
  g.fillStyle='#c5c7bc';g.fillRect(0,0,w,h);
  for(let j=0;j<3;j++){
   let a=7+j*81.4;
   const p=g.createLinearGradient(0,0,20,191);
   p.addColorStop(0,'#729198');p.addColorStop(.6,'#435657');p.addColorStop(1,'#27312f');
   g.fillStyle=p;g.fillRect(a,6,75,179);
   g.fillStyle='#adc0bf29';g.beginPath();g.moveTo(a,115);g.lineTo(a+74,40);g.lineTo(a+74,55);g.lineTo(a,162);g.fill();
   for(let t=0;t<11;t++){g.fillStyle='#202b2359';g.fillRect(a+7*t,89+r()*30,6.97,45)}
   g.fillStyle='#f6eaca33';g.fillRect(a,53,11+j*9,131);
   g.fillStyle='#252e2e';g.fillRect(a-3,0,3,190)
  }
  g.fillStyle='#d9d8cb';g.fillRect(0,47,256,6);
  g.fillStyle='#424849';g.fillRect(0,53,256,2);grain(g,w,h,8,r)
 }),{shadow:false}),.64,true);
 material('chGuide',canvas(768,440,(g,w,h)=>{
  g.fillStyle='#204385';g.fillRect(0,0,w,h);
  g.strokeStyle='#dae2db';g.lineWidth=5;g.strokeRect(9,9,w-18,h-18);
  g.textAlign='center';g.textBaseline='middle';
  const word=(s,x,y,f,c='#f5f6ed')=>{g.fillStyle=c;g.font='bold '+f+'px '+F;g.fillText(s,x,y)};
  word('黄海路',381,60,53);word('育红路',381,121,53);
  word('常新路',158,251,56);word('人民路',605,224,62);
  g.fillStyle='#2b7e58';g.fillRect(42,148,224,62);word('沿海高速',155,181,43);
  g.fillStyle='#e7ece4';g.fillRect(367,183,26,190);g.fillRect(176,277,407,25);
  for(let [x,y,a]of [[380,154,0],[148,289,-1.571],[612,289,1.571]]){
   g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(-28,49);g.lineTo(28,49);g.fill();g.restore()
  }
  g.fillStyle='#1e4273';g.fillRect(298,262,163,56);word('南翔路',380,290,41);
  grain(g,w,h,18,r)
 }),{shadow:false,wrap:false});
 material('chCotton',canvas(512,192,(g,w,h)=>{
  g.fillStyle='#a1a7a3';g.fillRect(0,0,w,h);
  for(let j=0;j<26;j++){
   const x=j*20;g.fillStyle=j%4?'#d2d5ce':'#b8bbb2';g.fillRect(x,0,18,h);
   g.fillStyle='#fff6';g.fillRect(x,0,3,h);g.fillStyle='#5a606753';g.fillRect(x+15,0,4,h)
  }
  grain(g,w,h,17,r)
 }),both);
 for(const kind of ['chVerge','chCrop','chBloom'])material(kind,canvas(512,224,(g,w,h)=>{
  // Split the silhouette into tufts. No opaque rectangle or square-cut ends.
  const R=seeded(12649+(kind==='chCrop'?84:0)),crop=kind==='chCrop',bloom=kind==='chBloom';
  for(let j=0;j<28;j++){
   const base=(.071+R()*.858)*w,m=Math.min(1,base/115,(w-base)/115);
   const H=(.28+.57*R())*m*h;
   for(let i=0;i<31;i++){
    const x=base+(R()-.5)*42,y=h-H*(.5+.66*R()),u=x+R()*48-24,t=crop?4:2.3;
    const a=g.createLinearGradient(0,y,0,h);
    a.addColorStop(0,['#bac46b','#87a74a','#6a913d','#95ac48','#a2b66c'][Math.floor(R()*5)]);
    a.addColorStop(.62,crop?'#55712d':'#587b31');a.addColorStop(1,'#294329');
    g.fillStyle=a;g.beginPath();g.moveTo(x-t,h);g.quadraticCurveTo(x-t*2.8,h*.24+y*.76,u,y);
    g.quadraticCurveTo(x+t*1.3,h*.28+y*.72,x+t,h);g.fill();
    if(i%4===0||crop){
     g.beginPath();g.ellipse(u,y+7,crop?4:2,4+R()*10,R()*2-1,0,6.29);g.fill()
    }
    if(bloom&&i%4===0&&y<h*.62){
     for(let k=0;k<4;k++){g.fillStyle=k%2?'#f6dc41':'#efb62a';g.beginPath();g.arc(u+R()*11,y-3-R()*9,1.62+R()*2,0,6.29);g.fill()}
    }
   }
  }
 }),{side:T.DoubleSide,alphaTest:.38,shadow:false})
}

