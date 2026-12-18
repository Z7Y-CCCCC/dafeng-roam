// E1211. All elevations and lettering are redrawn here, using the dated
// study in research/civic/southAudit/branch. No photograph goes in the game.
import {trafficAlleyBlocks as blocks,trafficAxis as axis} from './trafficAlleyPlan.js';
import {easternFixtures,easternShell} from './trafficAlleyEast.js';
import {initReturn,returnShell} from './huanghaiReturn.js';
import {planar,parked,scooter} from './streetLife.js';
import {paintFronts} from './civicPlaces.js';
import {register} from './town.js';
import {pavementHeight} from './kerbs.js';
import {PI,TAU,seeded} from './layout.js';
import {T,canvas,material,mats,grain,quad,box,plane,face,beam,post,strip,ao,shade,oval} from './gfx.js';
import {atlas,nightPaint,F} from './urbanPaint.js';
const gray='#797d7b',ink='#343c3e',white='#ffffff',sand='#d6c09e',rust='#a45942',wire='#353432',nickel='#a7a9a2';
const north=q=>planar(q.x,q.z-q.d/2,PI);
const east=q=>planar(q.x+q.w/2,q.z,PI/2),west=q=>planar(q.x-q.w/2,q.z,-PI/2);
const roofmark='xpSigns',panel='xpWindow';
// Keep the depth of the reflected street without copying photographed
// interiors. Draw silhouettes of counters, curtains and products behind it.
function retailPaint(rng){
 nightPaint(atlas('xpRetail',[4,2,424,312],[0,1,2,3,4,5,6,7],(g,w,h,i)=>{
  const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const trim=['#897759','#bda878','#bcd5d9','#647773','#ab845d','#85827a','#bca6a7','#836853'][i];
  const wallpaper=['#907863','#b09a76','#c8d6db','#6a786e','#835445','#7b775e','#a48d85','#856f5d'][i];
  rect(0,0,w,h,'#242828');rect(55,52,314,190,wallpaper);
  const panel=(points,c)=>{g.fillStyle=c;g.beginPath();for(const [a,b]of points)g.lineTo(a,b);g.closePath();g.fill()};
  panel([[0,0],[w,0],[369,52],[55,52]],'#5b6263');
  panel([[0,h],[w,h],[369,238],[55,238]],'#675f54');
  panel([[0,0],[55,52],[55,238],[0,h]],'#585750');
  panel([[w,0],[369,52],[369,238],[w,h]],'#555753');
  for(let j=0;j<4;j++){
   const a=j*81+70;rect(a,23,43,4.3,i===2?'#f8ffff':'#ffe6c0');rect(a+8,44,32,2.4,'#f1d8b3');
   rect(57,55+j*42,310,1.62,'#0002');rect(59+j*86,53,1,188,'#fff2')
  }
  if(i===5){
   for(let j=0;j<53;j++){const a=j*8;rect(a,43,7+rng()*2,h-56,'#8b8c82');rect(a,42,3+rng()*2,h-54,'#b8b5a4');rect(a+4,41,2,h-65,'#5d615d')}
  }else{
   if([2,3,4,6,7].includes(i)){
    const goods=i===4?['#672e25','#e6be75','#992b17','#c7a568','#cca681']:i===2?['#5f88a4','#bfdee8','#2d5b73','#d7d4b5']:['#577877','#aca387','#866552','#e2cebd','#45544c'];
    for(let side of [-1,1]){
     const X=side<0?38:286,src=side<0?30:280;
     rect(src,67,115,143,'#343a38');
     for(let j=0;j<4;j++){
      const yy=98+32*j;rect(src,yy,116,4,trim);
      for(let k=0;k<9;k++){const H=rng()*16+7;rect(X+11.5*k,yy-H,7+rng()*3,H,goods[~~(rng()*5)]);rect(X+11.5*k+1,yy-H*.78,4,1.9,'#e2dfbd')}
     }
    }
   }
   const my=i===1?147:162;rect(80,my,266,63,trim);rect(80,my,266,10,'#c4c0a7');
   rect(88,my+11,252,42,i===2?'#588088':'#493832');
   for(let n=0;n<6;n++){rect(89+n*42,my+14,36,35,wallpaper);rect(90+n*42,my+15,34,2,trim)}
   if(i===1||i===0){rect(115,my-22,36,23,'#343837');rect(119,my-20,28,18,'#68818d');rect(124,my-4,19,4,'#313c3b')}
   if(i===3||i===7)for(let j=0;j<4;j++){rect(25+j*40,185+j*8,40,53,['#846945','#9d794d','#b99968','#855f3d'][j]);rect(29+j*40,185+j*8,10,51,'#e6c08b42')}
  }
  const reflection=g.createLinearGradient(0,0,0,h);
  for(const [y,col]of [[0,'#17222be3'],[.25,'#202e39ae'],[.56,'#31404cc9'],[.83,'#1b252dc0'],[1,'#222830c8']])reflection.addColorStop(y,col);
  rect(0,0,w,h,reflection);
  for(let j=0;j<6;j++){
   const x=j*87+rng()*6,y=45+rng()*18;
   for(let k=0;k<2;k++){rect(x,y+k*45,56,27,'#bccad115');rect(x+22,y+k*45,2,28,'#2d3b4242')}
  }
  for(let x of [4,106,209,315,416]){rect(x,0,5,h,'#242927');rect(x+5,0,1.32,h,'#bfbfb87e')}
  for(let y of [0,43,h-16])rect(0,y,w,6,'#20282c');
  for(let j=0;j<4;j++){let x=134*j-17;panel([[x,49],[x+17,49],[x-84,h],[x-127,h]],'#d8edf30d')}
  if(i===2||i===6)for(let n=0;n<2;n++){const x=28+322*n;rect(x,90,48,104,'#a3bac6');rect(x+2,93,44,73,n?'#426978':'#788faa');rect(x+5,171,38,3,'#f4f7e5');rect(x+5,177,29,2,'#557476')}
  grain(g,w,h,10,rng)
 }),.744);
}
function quadCap(x,z,y,r,c){
 for(let j=0;j<20;j++){
  const p=n=>[x+Math.sin(TAU*n/20)*r,y,z+Math.cos(TAU*n/20)*r];
  quad([p(j+1),p(j),[x,y,z]],c,'solid')
 }
}

function paints(){
 if(mats[roofmark])return;
 const rng=seeded(4920111);retailPaint(rng);
 nightPaint(atlas(roofmark,[2,4,624,157],['汇贤居宾馆','天缘宾馆','交通小区','交通小区','朝阳宾馆','白玉兰酒店','达尔闻教育','金巷子土菜馆'],(g,w,h,t,i)=>{
  if(i===2||i===3){
   g.fillStyle='#ece7d8';g.fillRect(0,0,w,h);g.fillStyle='#2c425c';g.fillRect(4,4,w*.74-4,h-8);
   g.font='700 82px '+F;g.fillStyle='#ede9df';g.fillText(t,w*.366,h*.53);
   g.fillStyle='#8c4538';g.font='114px Georgia';g.fillText(i===2?'12':'11',w*.873,h*.544);return
  }
  if(i!==0&&i!==5){g.fillStyle=({1:'#ae7165',4:'#8b302b',6:'#e8e6df',7:'#35322d'})[i];g.fillRect(0,0,w,h)}
  g.fillStyle=i===0?'#9c3733':i===5?'#3c3133':i===6?'#272d31':'#f4ebdb';
  g.shadowBlur=4;g.shadowColor='#1f1a1b';g.shadowOffsetY=3.3;
  g.font=(i===5?'italic 73px Georgia':i===0?'bold 117px KaiTi,'+F:'bold 103px '+F);
  if(i===5)g.fillText('Magnolia Hotel',w*.5,h*.5,w*.89);
  else for(let n=0;n<t.length;n++)g.fillText(t[n],(n+.5)*w/t.length,h*.536,w/t.length*.95)
 },{alphaTest:.32,side:T.FrontSide}),.41);
 nightPaint(atlas(panel,[4,2,231,253],[0,1,2,3,4,5,6,7],(g,w,h,i)=>{
  const pane=g.createLinearGradient(0,0,0,h);
  pane.addColorStop(0,i===7?'#495257':'#728696');pane.addColorStop(.45,i>2?'#53606b':'#50657a');pane.addColorStop(1,i===7?'#333a3a':'#283847');
  g.fillStyle=pane;g.fillRect(0,0,w,h);
  for(let j=0;j<26;j++){g.fillStyle='#20323b3c';g.fillRect(j*10,h*(.54+.17*rng()),10,h)}
  if(i===0||i===3||i===5||i===6){
   const N=i===6?34:i===3?17:9;
   for(let j=0;j<N;j++){
    g.fillStyle=['#d2ba998d','#9bacb580','#d1c4b2a0'][i%3];g.fillRect(j*7.26,6,7.3,h);
    g.fillStyle='#302c302c';g.fillRect(j*7.26,6,1.8+rng()*2,h)
   }
  }
  if(i===2||i===4)for(let j=0;j<16;j++){g.fillStyle=j%2?'#372f2b38':'#96a29e47';g.fillRect(0,j*16,w,13)}
  g.fillStyle='#172533cd';for(let x of [0,w-7,w*(i===7?.46:.585)])g.fillRect(x,0,6.2,h);
  g.fillRect(1,i===7?h*.22:h*.28,w,4);g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7);
  g.fillStyle='#ecf3ed59';g.fillRect(6,2,2,h);g.fillRect(0,h-9,w,2);
  for(let j=0;j<337;j++){g.fillStyle='#bfc4bf12';g.fillRect(rng()*w,rng()*h,.3+rng()*1.8,rng()*10)}
  grain(g,w,h,11,rng)
 }),.59,true);
 material('xpRender',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#f4f0eb';g.fillRect(0,0,w,h);
  for(let j=0;j<1190;j++){g.fillStyle=j%2?'#57524f0a':'#352f2a09';g.fillRect(rng()*w,rng()*h,.42+7*rng(),.43+rng()*9)}
  for(let j=0;j<8;j++){g.fillStyle='#6d5b4b1e';g.fillRect(0,j*48,w,1.1);g.fillRect(j*48,0,.82,h)}
  grain(g,w,h,12,rng)
 }));
 material('xpStain',canvas(448,256,(g,w,h)=>{
  g.fillStyle='#e2ddd5';g.fillRect(0,0,w,h);
  for(let j=0;j<720;j++){
   let x=rng()*w,y=rng()<.82?0:h,n=rng()**4;
   const a=g.createLinearGradient(0,y,0,y+(y?-1:1)*(13+n*186));
   a.addColorStop(0,y?'#36453144':'#392d292c');a.addColorStop(1,'#51453400');g.fillStyle=a;
   g.fillRect(x,0,.4+3.4*rng(),h)
  }
  for(let j=0;j<400;j++){g.fillStyle=j%3?'#59514016':'#fffdfa5c';g.fillRect(w*rng(),rng()*h,rng()*10+3,rng()*6)}
  grain(g,w,h,19,rng)
 }));
 material('xpShutter',canvas(288,224,(g,w,h)=>{
  for(let j=0;j<32;j++){
   const y=j*7;g.fillStyle='#adafa9';g.fillRect(0,y,w,7);
   g.fillStyle='#6c716f';g.fillRect(0,y,w,1.23);g.fillStyle='#ebe8df';g.fillRect(0,y+1.9,w,1)
  }
  grain(g,w,h,12,rng)
 }));
 material('xpFan',canvas(256,160,(g,w,h)=>{
  g.fillStyle='#d9d5c9';g.fillRect(0,0,w,h);
  {
   g.save();g.translate(91,80);g.fillStyle='#393f40';g.beginPath();g.arc(0,0,68,0,TAU);g.fill();
   for(let n=0;n<5;n++){g.rotate(TAU/5);g.fillStyle='#6b706b';g.beginPath();g.ellipse(8,34,19,30,.44,0,TAU);g.fill()}
   g.strokeStyle='#acaaa3';g.lineWidth=1.82;
   for(let r=8;r<71;r+=5){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
   g.restore()
  }
  g.fillStyle='#607d90';g.fillRect(191,12,54,18);g.fillStyle='#9b9991';g.fillRect(171,0,2.7,h);
  grain(g,w,h,9,rng)
 }));
}
function outsideFan(p,u,y,d=.05){
 const {B,F,L}=p;
 B(u,y,d+.23,.895,.578,.427,'#b8b9b0','solid',true);F(u,y,d+.446,.879,.551,white,'xpFan');
 for(let j of [-.26,.26]){B(u+j,y-.326,d+.219,.046,.059,.526,gray);L(u+j,y-.341,d+.392,u+j,y-.625,d,.019,gray)}
 L(u+.42,y,d+.28,u+.56,y-.13,d+.091,.042,'#c7c3ad')
}
function cage({B,F},u,y,w,h,d=.12){
 B(u,y-h/2-.043,d+.128,w+.146,.097,.47,gray,'fine',true);
 for(let j of [-1,1]){
  B(u,y+j*(h/2-.021),d+.335,w+.095,.046,.058,nickel);
  B(u+j*(w/2+.028),y,d+.198,.043,h,.314,nickel)
 }
 const N=Math.ceil(w/.17);
 for(let n=0;n<=N;n++)F(u-w/2+w*n/N,y,d+.369,.026,h,'#afb2af')
}
function streetDoor(p,x,w,y=2.95,metal=false,detail=false,j=0,preset=0){
 const {B,F,A}=p;
 if(!detail){
  B(x,y*.5,.054,w-.03,y,.097,'#4b504e');
  if(metal)F(x,y*.5,.119,w-.19,y-.16,white,'xpShutter');
  else A('xpRetail',preset,x,y*.5+.046,.122,w-.183,y-.17);
  B(x-w/2+.049,y*.5,.123,.182,y,.226,j%3?'#b8b3a4':'#777971');
  B(x,y-.021,.18,w,.13,.28,ink,'fine',true)
 }else if(!metal){
  for(let k of [-1,1])B(x+k*.083,1.283,.23,.033,.56,.062,'#b69b72');
  B(x,1.006,.15,w-.33,.035,.013,j%2?'#beae79':'#d3d3c5');
  B(x,.096,.231,w-.177,.182,.34,'#726c5f');
  for(let sign of [-1,1])B(x+sign*w*.249,y*.467,.145,.037,y*.876,.062,preset===5?'#445053':'#2a3335');
  B(x,y*.829,.15,w-.094,.063,.056,'#464b49')
 }
}
function flank(q,p,w,rows,base=4.88,dh=3.17){
 const count=Math.floor(w/3.9),unit=w/count;
 for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
  const x=i*unit-w*.5+unit*.5,y=base+dh*j;
  p.A(panel,(q.i+3*i+j*7)%7,x,y,.038,unit*.544,1.592)
 }
}

function hotel(q,detail){
 const {x,z,w,d,h}=q,p=north(q),{B,A,F,L}=p;
 if(!detail){
  box(x,h*.5,z,w,h,d,'#cfb993','xpRender',5.3);
  box(x,h+.177,z,w+.43,.354,d+.36,'#ad9c80');
  box(x,h+.417,z,w+.82,.183,d+.72,sand);
  flank(q,planar(x,z+d/2),w,6,6.02,3.15);flank(q,east(q),d,6,6.02,3.15);flank(q,west(q),d,6,6.02,3.15);
  for(let k=0;k<6;k++){
   const y=6.575+k*3.117;
   for(let j=0;j<6;j++){
    const u=(j-2.5)*4.78;
    B(u,y,.091,4.21,2.482,.128,'#7b6e60');A(panel,(j*3+k)%6,u,y,.17,4.053,2.361);
    B(u,y-1.229,.213,4.27,.116,.245,'#9e8f76');
    B(u,y+1.272,.228,4.237,.143,.29,'#d7c29e','solid',true)
   }
  }
  for(let n=-3;n<=3;n++){
   const u=n*4.78;
   B(u,14.67,.211,.64,19.343,.618,'#c8b08d','solid');
   for(let a of [-1,1])B(u+.228*a,14.67,.54,.073,19.375,.12,'#e6d2ad');
   for(const y of [5.24,23.66,24.19])B(u,y,.34,.974,.19,.758,'#ebd5ac')
  }
  // Segment the two round corners. Straight glazing chords sit between
  // narrow upright stone ribs. Only the bowed portions project off the wall.
  for(let side of [-1,1]){
   let cx=x+side*17.932,cz=z-d/2+2.194,R=3.49;
   const start=side>0?8.52:5.066;
   post(cx,cz,start,24.36-start,R-.037,'#bca785','solid',20);
   for(let row=side>0?1:0;row<6;row++)post(cx,cz,Math.max(5.02,4.771+row*3.217),.718,R+.136,'#d8c3a4','solid',20);
   for(let n=-4;n<5;n++){
    const a=PI+n*PI/10,xx=cx+Math.sin(a)*R,zz=cz+Math.cos(a)*R,P=planar(xx,zz,a);
    for(let k=side>0?1:0;k<6;k++)P.A(panel,k%3?1:6,0,6.709+k*3.217,.012,1.128,2.425);
    P.B(-.548,(24.284+start)/2,.058,n%2?.227:.112,24.284-start,.212,'#d9c4a5','solid');
   }
   post(cx,cz,24.021,.47,R+.35,sand,'solid',20);post(cx,cz,24.463,.251,R+.522,'#c8b293','solid',20);
   oval(cx,24.711,cz,R+.522,R+.522,'#928671','solid',20);quadCap(cx,cz,24.449,R+.524,'#b4a489');quadCap(cx,cz,start,R+.044,'#b9a886')
  }
  // Projecting, lower entrance block at the east end. The named bank and
  // hotel boards are supplied by the shared audited-frontage compiler.
  B(-14.21,6.696,.547,13.458,3.536,1.379,'#ceb895','solid',true);
  for(let a of [5.126,7.827,8.119,8.55])B(-14.21,a,.64,13.93,.185,1.579,'#e1cdac','solid',true);
  for(let j=-2;j<3;j++){
   B(-14.21+2.303*j,2.422,.109,2.301,4.84,.18,'#9c8151');
   A('xpRetail',Math.abs(j)===2?5:1,-14.21+2.303*j,2.462,.219,2.169,4.52)
  }
  for(let k of [-1,1]){
   const u=-14.21+k*6.194;
   B(u,4.289,.355,.832,8.598,.97,'#d3bf9d','solid');
   B(u,3.58,.829,.638,6.553,.835,'#d4c19f','solid');
   for(const [y,H,W]of [[.326,.62,1.046],[.695,.121,1.24],[.824,.169,.911],[6.496,.173,.943],[6.722,.242,1.125],[6.917,.12,1.262],[8.559,.25,1.156]])B(u,y,.786,W,H,W,'#c4ac86','solid',true);
   for(let n=-1;n<=1;n++)B(u+.136*n,3.61,1.254,.031,5.408,.044,'#b49d7c')
  }
  A(roofmark,5,-14.186,5.493,1.311,7.267,.803);
  B(-14.21,4.489,1.033,11.504,.432,2.253,'#b9a37d','solid',true);
  B(-14.21,4.274,2.135,11.662,.059,.164,'#f4c891','litDecor');
  B(-14.21,2.052,.295,5.051,.148,.259,'#a78c60');
  B(-14.21,.115,.695,11.789,.23,1.555,'#726b63');B(-14.21,.066,1.628,11.87,.132,.398,'#918778')
 }else{
  for(let j=0;j<6;j++)for(let k=0;k<5;k++){
   const u=(j-2.5)*4.78,y=8.12+k*3.117;
   for(let sign of [-1,1])L(u+sign*.6,y-.118,.227,u+sign*1.603,y+.163,.227,.054,'#cdb992')
  }
  for(let j of [-1,1]){
   const u=-14.21+j*2.269;
   for(let k=0;k<18;k++){
    const v=a=>[u+2.173*Math.cos(a),8.515+1.331*Math.sin(a),1.619];
    L(...v(k*PI/18),...v((k+1)*PI/18),.177,'#d9c298','solid',5)
   }
  }
  const s=east(q);
  for(let k=0;k<5;k++)for(let j of [-3.3,5.17])outsideFan(s,j,5.67+k*3.189);
  for(let u of [-1.883,1.397])s.L(u,.323,.29,u,24.56,.29,.118,nickel);
  s.B(-5.928,3.439,.798,9.957,.156,2.055,'#575d5b','solid',true)
 }
}
function commercial(q,detail){
 const {x,z,w,d,h}=q,p=north(q);
 if(q.type==='ribbon'){
  const cut=5.492;
  if(!detail){
   box(x+cut*.5,2.352,z,w-cut,4.704,d,'#c18766','xpRender',5.627);
   box(x-w/2+cut/2,2.352,z-d/2+3.199,cut,4.704,6.398,'#c18766','xpRender',5.63);
   box(x+cut*.5,(h+4.704)/2,z,w-cut,h-4.704,d,'#c28666','xpRender',5.627);
   box(x+cut*.5,h+.081,z,w-cut+.38,.161,d+.31,'#bd8768');
   for(let k=0;k<3;k++){
    const y=5.949+3.385*k,W=w-cut;
    p.B(-cut/2,y,.043,W-.08,2.063,.17,'#5c5148');
    for(let i=0;i<33;i++){
     const u=(i+.5)*W/33-w/2;
     p.A(panel,i===6||i%9===3?4:7,u,y,.147,W/33-.038,1.936);
     p.B(u-W/66,y,.152,.038,1.985,.022,'#aca497')
    }
    for(let side of [-1,1]){
     const pp=planar(x+(side>0?w/2:-w/2+cut),z,PI/2*side);
     for(let j=0;j<7;j++)pp.A(panel,7,(j-3)*2.165,y,.024,2.096,1.934)
    }
   }
   p.B(-cut/2,4.673,.08,w-cut,.22,.213,'#c89171');
   flank(q,planar(x+cut/2,z+d/2),w-cut,3,5.85,3.385);
   const k=west(q);
   k.B(-4.619,2.262,.053,6.084,4.52,.137,'#666565');k.A(roofmark,6,-4.64,3.98,.2,5.997,1.73)
  }
  for(let j=0;j<13;j++)streetDoor(p,(j-6)*w/13,w/13,3.125,j===2||j===6,detail,j,[2,2,5,5,3,4,0,2,0,6,5,5,5][j]);
 }else if(!detail){
  box(x,h/2,z,w,h,d,'#cf8f70','xpRender',6.489);box(x,h+.13,z,w+.392,.26,d+.292,'#a96e54');
  flank(q,west(q),d,3,5.251,3.52);flank(q,planar(x,z+d/2),w,3,5.251,3.52);
  if(q.type==='kitchen'){
   const W=west(q);
   W.B(2.915,3.274,.955,14.413,.162,2.07,'#797e7b','solid',true);
   W.B(1.469,4.11,.499,10.8,.53,.557,nickel,'solid',true);
   W.B(-4.083,4.762,.503,.525,1.817,.553,nickel,'solid',true);
   W.B(6.779,3.813,.499,.539,1.108,.557,nickel,'solid',true);
   W.A(roofmark,7,-7.25,7.657,.299,3.221,1.388);
   for(let u of [-2.394,2.792,5.15,8.223])W.A(panel,7,u,1.849,.041,1.484,.779)
  }
 }else if(q.type==='kitchen'){
  const W=west(q);
  for(let j=0;j<7;j++){const u=j*2.09-3.79;W.L(u,2.436,.15,u,3.198,1.71,.032,gray);W.B(u,4.11,.501,.067,.571,.592,'#777a76')}
  for(let j of [-5.097,7.328])W.L(j,.08,.045,j,14.6,.045,.055,'#a37e65');
  outsideFan(W,8.185,2.756);outsideFan(W,3.497,7.394);
  for(let i=0;i<5;i++)W.B(-4.29+i*.137,5.773,.798,.049,.627,.065,nickel)
 }
}

function hip(q){
 const {x,z,w,d,h}=q,v=w>d,dx=w/2+.347,dz=d/2+.344;
 const ridge=Math.min(dx,dz)*.68,dr=1.609;
 const A=[x-dx,h,z-dz],B=[x+dx,h,z-dz],C=[x+dx,h,z+dz],D=[x-dx,h,z+dz];
 const a=[x-(v?dx-ridge:0),h+dr,z-(v?0:dz-ridge)],b=[2*x-a[0],h+dr,2*z-a[2]];
 const edge=(M,N,F,G,len)=>quad([M,N,F,G],'#af8270','tile',[0,0,len,0,len,2.5,0,2.5]);
 edge(B,A,a,v?b:a,w/2.88);edge(D,C,b,v?a:b,w/2.88);
 edge(A,D,v?a:b,a,d/2.68);edge(C,B,v?b:a,b,d/2.68);
 beam(a,b,.132,.132,'#893d2f','solid',5);
 for(let [m,n] of [[A,a],[B,v?b:a],[C,b],[D,v?a:b]])beam(m,n,.089,.089,'#894635','fine',5)
}
function lowHomes(q,detail){
 const {x,z,w,d,h}=q,shed=q.type==='shed',W=w/2+.217,D=d/2+.236,peak=shed?.253:.938;
 const side=q.x>2120?-1:1,face=side>0?east(q):west(q);
 if(!detail){
  const c=['#baa792','#c5b69f','#c3baab','#a5907c','#b5aa9a'][q.i%5];
  box(x,h*.5,z,w,h,d,c,'xpRender',4.779);
  box(x,.456,z,w+.107,.912,d+.107,'#928779','xpStain',3.146);
    // Seal the 22 cm overhang below the gable; it is seen from the lane.
    box(x,h-.048,z,2*W,.101,2*D,shed?'#455f71':'#655950','solid');
  const verts=(a,t)=>[x+a*W,h+peak*(1-Math.abs(t)),z+D*t];
  for(const s of [-1,1]){
   const a=verts(-1,s),b=verts(1,s),m=verts(1,0),n=verts(-1,0);
   const roof=shed?'#4e7188':q.roofTone?'#625e5c':'#a45942';
   const v=s>0?[a,b,m,n]:[b,a,n,m];
   quad(v,roof,q.roofTone||shed?'xpRender':'tile',[0,0,w/3.2,0,w/3.2,d/5.92,0,d/5.92]);
   box(x,h-.092,z+s*D,w+.437,.189,.086,shed?'#4e6470':'#74655b');
   const points=[verts(s,-1),verts(s,1),verts(s,0)];if(s>0)points.reverse();quad(points,c,'xpRender');
   for(let t of [-1,1])beam(verts(s,t),verts(s,0),.058,.058,roof,'fine',4)
  }
  box(x,h+peak+.028,z,w+.526,.113,.114,'#706558');
  for(const P of [north(q),planar(x,z+d/2)]){
   const N=Math.round(w/(shed?3.05:3.23)),unit=w/N;
   for(let i=0;i<N;i++){
    const u=unit*(i+.5)-w/2;
    if(shed){P.F(u,1.311,.07,unit-.197,2.488,shade(white,.79+(i%3)*.078),'xpShutter');continue}
    if((i+q.i)%3===1){P.B(u,1.127,.058,1.35,2.212,.126,'#615e53');P.A(panel,7,u,1.669,.129,1.007,.826)}
    else P.A(panel,(i*3+q.i)%6,u,1.739,.085,1.36,1.295);
    P.A(panel,(q.i+i)%6,u,4.525,.081,1.469,1.581)
   }
  }
  if(shed)face.F(0,1.38,.114,d-.312,2.606,'#adaeaa','xpShutter');
  else{
   face.A(panel,(q.i+2)%7,0,4.495,.073,1.677,1.42);
   face.A(panel,7,-.692,1.897,.071,1.212,.781);
   face.B(0,3.132,.069,d,.16,.115,'#d3c9b1')
  }
 }else if(!shed){
  const u=d*.5-.544;
  face.L(u,.22,.103,u,h,.103,.06,'#acaaa0');
  if(q.i%3===0)outsideFan(face,-1.392,3.95);
  if(q.i%3!==0)cage(face,-.692,1.897,1.254,.83)
 }
}
function groundFloor(q,detail){
 const {x,z,d,w,i}=q;
 for(const [p,n]of [[north(q),w],[planar(x,z+d/2),w],[east(q),d],[west(q),d]]){
  const count=Math.floor(n/3.54),unit=n/count;
  for(let j=0;j<count;j++){
   const u=(j+.5)*unit-n/2;
   if(!detail){
    if((i+j)%5===0&&n===w){
     p.B(u,1.291,.091,2.188,2.58,.181,'#444a49');p.A(panel,7,u,1.393,.195,1.821,2.358);
     p.B(u,2.734,.359,2.701,.172,.914,'#9f998a','solid',true)
    }else{
     p.A(panel,5,u,1.816,.086,1.449,1.047);
     p.B(u,1.224,.16,1.527,.1,.264,'#9c9789')
    }
   }else if(n===d){
    if(j%2===0)cage(p,u,1.816,1.457,1.097);
    if(j===0)p.L(u-.95,.08,.167,u-.95,q.h-.385,.167,.055,'#a09985');
    if(j===1)outsideFan(p,u+.627,4.131)
   }
  }
 }
}

function housing(q,detail){
 if(q.type==='low'||q.type==='shed')return lowHomes(q,detail);
 if(q.type==='court')groundFloor(q,detail);
 const {type:t,x,z,w,d,h}=q,red=['inn','morning','rotisserie'].includes(t),open=t!=='court',number=t==='twelve'?2:t==='eleven'?3:0;
 const p=red?east(q):west(q),{B,A,F,L}=p;
 const k=t==='inn'?0:t==='morning'?1:2,base=red?5.199:4.829;
 if(!detail){
  const tint=red?['#c6876a','#ae7057','#c48569'][k]:t==='twelve'?'#d7b0a3':t==='eleven'?'#b6a697':'#c1b8a5';
  box(x,h/2,z,w,h,d,tint,'xpRender',6.31);
  box(x,h-.143,z,w+.437,.285,d+.524,'#d8cbb3','solid');
  box(x,1.695,z,w+.081,3.388,d+.077,red?k?'#c9bfb3':'#d0bd9d':'#bdb1a0','xpStain',4.44);
  hip(q);
  for(let j=1;j<=4;j++)box(x,3.15*j+.112,z,w+.177,red?.221:.112,d+.178,red?'#dbcebd':'#bbaea1','fine');
  for(const P of [north(q),planar(x,z+d/2)])flank(q,P,w,4,base,3.12);
  flank(q,red?west(q):east(q),d,4,base,3.12);
  if(red){
   B(.13,3.176,.178,d-.358,.413,.514,'#d8ccbc','solid',true);
   B(0,3.639,.248,d-.24,.185,.281,'#a69e90','solid',true);
   for(let u of [-d/2+1.44,d/2-1.473]){
    B(u,10.34,.174,2.665,13.162,.461,'#deb9a1');
    for(let j=0;j<4;j++)A(panel,(j+3*k)%7,u,base+j*3.12,.418,1.836,1.835)
   }
  }
  if(number){
   const u=number===2?4.963:5.205;
   B(u,4.616,.141,1.557,.582,.112,gray);A(roofmark,number,u,4.616,.204,1.53,.552)
  }
 }
 if(red){
  const N=Math.round(d/3.417);
  for(let j=0;j<N;j++)streetDoor(p,(j+.5)*d/N-d/2,d/N,2.917,k===1?j>1:k===2?j<N-2:j===2,detail,k+j,k===0?5:k===1?1:7);
  if(!detail&&k<2){
   // A projecting blade hangs off the jamb, not down the middle of
   // the wall-mounted sign; keep both readable from opposite bearings.
   const u=k?3.289:1.706,y=k?3.938:4.338;
   B(u,y,1.311,.13,.939,1.46,k?'#7c3531':'#a57667','solid',true);
   A(roofmark,k?4:1,u+.073,y,1.31,1.434,.856,PI/2);
   A(roofmark,k?4:1,u-.073,y,1.31,1.434,.856,-PI/2);
   L(u,y-.48,.053,u,y-.48,1.997,.037,wire)
  }
 }
 const N=Math.ceil(d/3.7),unit=d/N;
 for(let j=0;j<N;j++){
  const u=(j+.5)*unit-d*.5;
  if(red&&(j===0||j===N-1)||number&&j===N-1)continue;
  for(let v=0;v<4;v++){
   const H=base+v*3.12,W=1.21+((j*9+q.i+v)%2)*.288;
   if(!detail){
    A(panel,(q.i+3*j+v)%7,u,H,.044,W,1.505);
    B(u,H-.783,.12,W+.101,.071,.266,'#d4cebf');
   }else if(open&&(v===0||(q.i+v+j)%4===2))cage(p,u,H,W,1.59);
   if(detail&&open&&(j*3+v+q.i)%5===0)outsideFan(p,u+W*.804,H-.312)
  }
 }
 if(!open)return;
 if(detail){
  for(let sign of [-1,1])L(sign*(d/2-2.748),.22,.249,sign*(d/2-2.748),h-.26,.249,.064,sign<0?'#876553':'#c4b69e');
  if(red){
   for(let u of [-d/2+1.44,d/2-1.473])for(let j=0;j<3;j++)cage(p,u,base+j*3.12,1.997,2.017,.424);
   for(let j=0;j < 5;j++)B((j-2)*d*.185,4.097,.302,.044,1.063,.033,gray);
   B(0,4.615,.299,d-.388,.036,.059,'#8c8c86')
  }else{
   for(let i=0;i<4;i++){
    const y=3.1+i*.059;
    L(-d/2,y+.176,.41,0,y,.327,.024,wire);L(0,y,.327,d/2,y+.188,.41,.024,wire)
   }
  }
 }
}
function across(detail){
 const z=956.247,x=axis(z),{B,F,A,L}=planar(x,z,PI);
 if(!detail){
  // Lettering is on a still extant bracket, not a duplicate hotel POI.
  for(let i=-11;i<=11;i++)B(i*.287,5.211,.026,.204,1.625,.067,'#bfb4a0','solid');
  A(roofmark,0,0,5.256,.129,6.362,1.324);
  for(let side of [-1,1]){
   B(side*3.958,4.748,.028,.091,1.304,.095,'#65463c','solid');
   for(let h of [4.287,4.692])B(0,h,side*.149,9.594,.074,.065,'#67483e','solid');
   B(0,6.026,side*.083,6.603,.053,.046,'#5c4c45')
  }
 }else{
  for(let i=-12;i<12;i++)L(i*.396,4.318,.142,(i+.47)*.396,4.689,.142,.021,'#5b443c');
  for(let i of [-1,1]){L(i*4.545,3.184,.009,i*3.744,4.395,.015,.043,'#65463c');L(i*4.545,3.184,.009,i*4.545,4.692,.009,.048,'#65463c')}
  for(const [s,y,dist]of [[932,7.44,2.35],[939,7.24,-2.81],[943,5.5,2.47],[956,7.7,1.26],[958,8.82,-1.57],[983,7.25,-1.45],[992,8.2,1.45],[1001,6.77,2.36]]){
   for(let j=0;j<2;j++)for(let k=0;k<6;k++){
    const pt=t=>[axis(s)+12*(t-.5),y-.82*Math.sin(t*PI)+j*.101,s+t*dist+j*.287];
    beam(pt(k/6),pt((k+1)/6),.012,.012,wire,'fine',4)
   }
  }
 }
}

function sunHotel(q,detail){
 const {x,z,w,h,d,type}=q,p=north(q),{B,A,F,L}=p,hotel=type==='junyi',left=type==='arcadeW';
 if(!detail){
  box(x,h/2,z,w,h,d,hotel?'#c69f77':'#8c8377','xpRender',5.18);
  box(x,h-.469,z,w+.16,.987,d+.31,hotel?'#e9d4ad':'#c1bfbb','solid');
  flank(q,planar(x,z+d/2),w,hotel?5:3,6.26,3.31);
  flank(q,west(q),d,hotel?5:3,6.26,3.31);flank(q,east(q),d,hotel?5:3,6.26,3.31);
  if(hotel){
   B(6.694,13.137,.191,3.234,15.813,.476,'#d0a96f','solid');
   F(6.694,13.23,.474,2.211,14.247,white,'xpJunyi');
   for(let u of [-7.997,-4.77,-.257,4.91,8.099]){
    B(u,13.437,.161,.664,16.408,.729,'#d9af68','solid');
    for(let k=-1;k<=1;k++)B(u+.146*k,13.592,.535,.046,16.014,.052,'#b7864c')
   }
   B(0,21.963,.253,w+.424,.227,.774,'#e8d6bd','solid');
   B(4.917,3.338,.064,7.105,.518,.164,'#30282a');B(4.917,3.353,.164,6.74,.052,.041,'#df6851','litDecor');
  }
  const n=hotel?5:left?6:13,W=hotel?13.046:w;
  for(let j=0;j<n;j++){
   const u=(j+.5)*W/n-w/2;
   if(!hotel)B(u-W/n*.5,10.146,.09,.277,9.519,.506,'#b3afa6','xpStain',true);
   for(let k=0;k<(hotel?5:3);k++){
    const y=6.42+(hotel?3.056:3.446)*k;
    A(panel,(k*5+j)%7,u,y,.076,hotel?1.872:1.313,1.713);
    if(hotel){
     B(u,y-.914,.142,2.08,.181,.33,'#e6d8be');B(u,y+.886,.126,2.032,.122,.29,'#e3d1b6');
     for(let n=0;n<9;n++){
      const v=a=>[u+.915*Math.cos(a),y+.925+.678*Math.sin(a),.139];
      L(...v(n*PI/9),...v((n+1)*PI/9),.086,'#e9d7bc')
     }
    }
   }
  }
 }else if(hotel){
  for(let u of [-5.884,1.524])for(let k=0;k<4;k++)outsideFan(west(q),u,5.328+3.187*k);
  for(let u of [1.897,7.892]){
   B(u,.404,.689,.836,.808,.805,'#8d8778','solid');
   B(u,.829,.688,.926,.127,.923,'#beb7a5');
   for(let [l,y,m,d,H,f] of [[0,1.071,.673,.638,.426,.582],[0,1.351,.717,.559,.536,.493],[0,1.704,.802,.618,.548,.486],[0,1.658,1.018,.42,.196,.28],[-.182,1.111,.988,.123,.429,.175],[.182,1.111,.988,.123,.429,.175]]){
    B(u+l,y,m,d,H,f,'#9a9585','solid')
   }
   for(let s of [-1,1])B(u+s*.257,1.806,.872,.221,.225,.254,'#bcb3a2')
  }
 }
 const N=hotel?4:left?3:7,W=w/N;
 for(let i=0;i<N;i++)streetDoor(p,(i+.5)*W-w*.5,W,3.229,!hotel&&!left&&[0,1,3,6].includes(i),detail,i+3,hotel?(i>1?1:4):left?2:i===2?4:3);
 if(left&&!detail){
  const V=planar(2158.49,916.1,PI);
  V.B(0,9.386,-7.33,5.596,12.232,14.677,'#d2ccc2','xpRender',true);
  for(let i=0;i<3;i++){
   V.B(0,6.521+i*3.234,.08,5.586,1.963,.311,'#254265');
   for(let j=-2;j<3;j++)V.A(panel,1,j*1.11,6.528+i*3.234,.245,1.066,1.763)
  }
  V.B(0,4.411,.086,5.608,1.965,.456,gray);V.F(0,4.411,.337,5.491,1.87,white,'xpForest');
  V.B(0,3.266,-6.554,.225,.087,10.958,'#c4c0ad','litDecor');
  plane(2158.49,.036,923.573,5.57,16.266,'#a6a4a5','slate',4.644)
 }
}
function wall(P,W,H,detail,kind='plain'){
 const {B,F,A,L}=P;
 if(!detail){
  B(0,H*.5,0,W,H,.208,'#b0a493','xpStain');
  B(0,H,.017,W+.018,.13,.341,kind==='blue'?'#527799':'#746958','solid');
  if(kind==='blue'){
   B(0,H+.093,-.522,W+.084,.083,1.834,'#547ca1','solid',true);
   for(let u=-W/2+.12;u<W/2;u+=.3)B(u,H+.149,-.514,.044,.037,1.85,'#7194af');
   for(let j=0;j<Math.floor(W/4);j++)A(panel,7,-W*.5+1.728+j*4.066,1.413,.12,.629,.637)
  }
 }else{
  for(let a=-W/2+.042;a<W/2;a+=4.194)B(a,H*.495,.069,.217,H,.306,'#ab9e8c');
  B(0,.148,.124,W,.294,.112,'#837769')
 }
}
function fir(x,z,index){
 const rand=seeded(1129+index*491),h=5.632+rand()*2.947,R=.861+rand()*.527,y=pavementHeight(x,z)+.109;
 post(x,z,.021,h*.879,.107,'#b3a89a','bark');
 for(let i=0;i<7;i++){
  const a=PI*i*.2857,W=R*(1.863+rand()*.39),H=h*(.925+.074*rand());
  face(x+(rand()-.5)*.126,y+H*.5+.264,z+(rand()-.5)*.129,W,H,shade('#b1c48a',.582+rand()*.46),'xpFir',a)
 }
 ao(x,z,2.505,2.475,.192)
}
export function gear(){
 if(mats.xpFir)return;
 const rand=seeded(18566);
 material('xpFir',canvas(233,548,(g,w,h)=>{
  for(let i=0;i<18672;i++){
   const v=rand(),r=w*.45*Math.pow(Math.sin(.015+v*PI*.807),1.26)*(1.368-v*.451),u=(rand()*2-1)*r;
   const f=Math.max(.021,.81+.233*(-u/r)+(rand()-.4)*.956);
   g.fillStyle='rgb('+~~(72*f)+','+~~(115*f)+','+~~(71*f)+')';g.beginPath();
   g.ellipse(w*.5+u,h*(v*.948+.013),1.54+rand()*2.631,3+rand()*6,-u/r*.887,0,TAU);g.fill()
  }
 }),{side:T.DoubleSide,alphaTest:.42});
 nightPaint(material('xpJunyi',canvas(165,945,(g,w,h)=>{
  g.textBaseline='middle';g.textAlign='center';g.font='bold 128px '+F;g.fillStyle='#a53733';g.shadowColor='#371b18';g.shadowBlur=2;g.shadowOffsetX=3;g.shadowOffsetY=4.8;
  [...'骏怡连锁酒店'].forEach((ch,i)=>g.fillText(ch,w/2,(i+.5)*h/6,w*.928))
 }),{alphaTest:.311,shadow:false}),.54);
 nightPaint(material('xpForest',canvas(570,176,(g,w,h)=>{
  g.fillStyle='#c9ccc3';g.fillRect(0,0,w,h);g.fillStyle='#254e43';g.textBaseline='middle';g.textAlign='center';
  g.font='bold 79px '+F;g.fillText('森林旅馆',w/2,h*.676,w*.861);
  g.font='italic 37px Georgia';g.fillText('Senlin hotel',w/2,h*.195,w*.822);grain(g,w,h,11,rand)
 }),{shadow:false}),.453)
}

function furniture(put){
 const solid=(x,z,r)=>register('trees',{x,z,r},x,z,r+1.363,r+1.363);
 function barrier(x,z,a,w,d){
  const {P}=planar(x,z,a),r=d*.517;
  const n=Math.max(1,Math.ceil((w-d)/(1.59*r)));
  for(let j=0;j<=n;j++){
   const [X,,Z]=P((j/n-.5)*(w-d),0,0);solid(X,Z,r)
  }
 }
 for(const [s,t,side,dx,h,kind]of [
  [940.12,950.625,1,4.569,2.17,'plain'],[950.63,967.76,1,4.727,2.29,'blue'],[968.645,987.67,1,4.685,2.32,'blue'],
  [987.68,995.3,1,4.625,2.028,'plain'],[997.2,1012.71,1,4.793,2.17,'plain'],[1015.4,1021.67,1,4.897,2.008,'plain'],
  [1067.1,1085.21,1,4.96,2.013,'plain'],[1087.65,1107.97,1,4.782,1.915,'plain'],[1109.67,1133.997,1,4.797,2.067,'plain'],
  [1014,1028.31,-1,4.834,1.686,'plain'],[1046,1056,-1,4.59,1.827,'plain'],[1074,1086.55,-1,4.722,1.864,'plain'],
  [1105.18,1115.2,-1,4.881,1.829,'plain']
 ]){
  const z=(s+t)/2,x=axis(z)+dx*side,a=-side*PI*.5-.02167;
  barrier(x,z,a,t-s,.324);put(x,z,detail=>wall(planar(x,z,a),t-s,h,detail,kind))
 }
 for(let [j,z] of [959.637,964.888,970.46,978.452,982.351,988.83,994.3,1001.42,1008.513,1015.05].entries()){
  const x=axis(z)+3.797+.117*Math.sin(j*1.91);
  solid(x,z,.179);put(x,z,detail=>{if(!detail)fir(x,z,j)})
 }
 const vehicle=(x,z,a,c,marked=false)=>{
  barrier(x,z,a+PI/2,4.259,1.758);
  put(x,z,detail=>{if(!detail)parked(x,z,a,c,{street:.041},marked)})
 };
 easternFixtures(put,{solid,barrier,vehicle});
 for(let [i,x] of [2009.97,2012.73,2015.499,2022.734,2028.377,2031.389,2034.372,2046.653].entries())vehicle(x,910.155,PI+(i%3-1)*.018,[5,1,7,4,7,8,5,5][i],true);
 for(let [i,z] of [953.883,964.169,982.747,1004.419,1025.608].entries())vehicle(axis(z)+2.689,z,i%2?.039:PI+.016,[1,5,11,7,6][i]);
 for(let [j,x]of [2063.016,2081.83,2098.182,2101.067].entries())vehicle(x,909.27,(j-1)*.021,[7,0,5,1][j]);
 for(let [j,x]of [2138.043,2148.563,2179.193].entries())vehicle(x,913.702,PI/2,[5,7,0][j]);
 for(let k=0;k<3;k++){
  const z=948.33+1.04*k,x=axis(z)+3.418;solid(x,z,.375);
  put(x,z,d=>{
   if(d)return;
   const p=planar(x,z,-PI/2,Math.max(.041,pavementHeight(x,z)));
   p.B(0,.532,0,.687,.986,.727,k===2?'#3a6194':'#424746','solid');
   p.B(0,1.05,0,.759,.117,.796,k===2?'#3867ae':'#282e2f');
   for(const a of [-1,1])p.B(a*.311,.117,-.283,.064,.221,.218,ink)
  })
 }
 for(let [x,z,a,j]of [[2050.186,931.23,.071,4],[2050.032,933.386,.216,7],[2056.687,937.789,-.487,5],[2049.537,960.271,.087,1],[2055.382,974.573,-.327,8],[2055.219,976.622,.11,9],[2048.643,980.71,.099,4],[2055.218,993.04,.095,4],[2048.177,1002.582,.19,11],[2071.914,907.867,-.023,2],[2073.693,907.797,-.136,4],[2107.2,908.626,-.135,8],[2111.94,909.295,.149,10],[2113.266,909.332,-.208,3],[2132.29,911.613,-.121,4],[2176.99,911.627,-.228,1]]){
  barrier(x,z,a+PI/2,1.486,.519);
  put(x,z,detail=>{if(!detail)scooter(x,z,a,j,Math.max(.042,pavementHeight(x,z)))})
 }
 // Portico feet are not abstract façade pixels; leave the doorway clear.
 for(let x of [2035.615,2048.001])barrier(x,913.853,PI/2,1.176,.765);
 for(let x of [2126.648,2132.643])solid(x,915.42,.381);
 for(let x of [2027.6,2086.8,2156]){
  const l=x<2050?2005.519:x<2110?2058.018:2125.718,r=x<2050?2049.986:x<2110?2117.419:2188.3;
  const z=x<2050?910.595:x<2110?909.86:912.874;
  put(x,z,d=>{
   if(d)return;
   plane((l+r)/2,.033,z,r-l,8.559,'#bdb9b1','slate',5.979);
   if(x>2050){
    const y=x<2110?907.811:911.403;
    for(let j=0;j<(x<2110?54:20);j++){
     const u=l+1.736+j*(x<2110?1.013:2.788);
     if(x>2120&&u>2154&&u<2162)continue;
     let A=y-.861,H=y+.889;
     for(let q=0;q<4;q++){
      const m=A+q*(H-A)*.25,n=m+(H-A)*.255;
      const at=(X,Z)=>[X,Math.max(.039,pavementHeight(X,Z)+.007),Z];
      quad([at(u-.03,n),at(u+.03,n),at(u+.03,m),at(u-.03,m)],'#e0ddcf','base')
     }
    }
   }
  })
 }
}
function paintEdge(a,b,side,detail){
 if(detail){
  for(let s=a+2.33;s<b-3;s+=19.876){
   const X=axis(s)+side*2.453;
   plane(X,.048,s,.412,.677,'#5b5d5b');
   for(let j=-3;j<4;j++)plane(X,.05,s+j*.075,.33,.042,'#343b3c')
  }
  return
 }
 const m=2.31*side;
 const skip=side<0?[[946.26,949.679],[961.69,966.25],[984.87,989.64]]:[[994.95,997.307],[1012.76,1015.613],[1085.034,1087.7]];
 let z=a;
 for(let [s,t]of [...skip,[b,b]]){
  if(t<=a||s>=b&&s!==b)continue;
  if(s>z)strip(axis(z)+m,z,axis(s)+m,s,.094,'#d6a64f','linePaint',.048);
  z=Math.max(z,t)
 }
}
// Shared local shopfront primitives. Loading Nanxiang first must not
// depend on whether a Huang Hai tile happened to be visited previously.
export {paints as alleyMaterials,streetDoor,outsideFan,cage,flank};
export function initTrafficAlley(entry){
 const put=(x,z,fn)=>{const c=entry(x,z);(c.trafficAlley??=[]).push(fn)};
 const kit={streetDoor,outsideFan,flank,cage,hip};
 initReturn(put,kit);
 for(const q of blocks){
  const draw=q.returnShell?returnShell:q.type==='magnolia'?hotel:['ribbon','return','kitchen'].includes(q.type)?commercial:['junyi','arcadeE','arcadeW'].includes(q.type)?sunHotel:q.x>2190&&q.type!=='low'?easternShell:housing;
  put(q.x,q.z,detail=>{draw(q,detail,kit);if(!detail)paintFronts(q)})
 }
 put(axis(956),956,across);
 for(let side of [-1,1])for(let [a,b]of [[910.376,979],[979,1058],[1058,1138.09]])put(axis((a+b)/2),(a+b)/2,d=>paintEdge(a,b,side,d));
 furniture(put)
}
export function* drawTrafficAlley(tasks,detail){
 paints();gear();
 for(const fn of tasks){fn(detail);yield}
}
