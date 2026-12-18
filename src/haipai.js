// Street-scale studies of Renmin Rd ca. 2014–16: light ceramic cladding,
// aluminum sash windows, glass rain hoods, backlit retail & external AC.
import {T,canvas,mats,material,grain,shade,box,face,plane,beam,quad} from './gfx.js';
import {seeded,TAU,PI} from './layout.js';
import {atlas,F,labelFace,nightPaint} from './urbanPaint.js';
import {planar} from './streetLife.js';
const pearl='#e9e8e1',lamp='#fff5d4',rail='#a1aab1';
function paint(){
 if(mats.rnSash0)return;
 const rnd=seeded(826001);
 for(let i=0;i<3;i++){
  const mat=material('rnSash'+i,canvas(768,768,(g,W,H)=>{
   const rect=(x,z,w,d,c)=>{g.fillStyle=c;g.fillRect(x,z,w,d)};
   rect(0,0,W,H,['#edeae2','#c9cdd0','#e7d3bf'][i]);
   for(let j=0;j<=40;j++){
    rect(0,j*19.2,W,1.1,'#60696825');
    rect(j*38.4,0,1.1,H,'#66706f1f')
   }
   for(let j=0;j<3;j++)for(let l=0;l<3;l++){
    const x=j*256,y=l*256,a=i===1?3:28,d=i===1?251:199;
    rect(x+a-5,y+38,d+9,166,'#b4b4ac');rect(x+a-2,y+43,d+4,156,'#4f6065');
    for(let q=0;q<3;q++){
     const u=x+a+q*(d/3)+3;
     let b=g.createLinearGradient(u,y+46,u+7,y+190);b.addColorStop(0,'#7994a3');b.addColorStop(.6,'#607a87');b.addColorStop(1,'#354d56');
     rect(u,y+47,d/3-5,149,b);
     if(rnd()<.37){
      const st=rnd()<.5?'#d8d3b6b3':'#cde1e6aa',j0=43+85*rnd();
      rect(u,y+48,d/3-5,j0,st);
      for(let t=0;t<j0;t+=5)rect(u,y+48+t,d/3-5,1.3,'#3943384d')
     }
     rect(u-3,y+46,3.5,151,'#d4dcdd')
    }
    rect(x+a,y+82,d,4.3,'#d7dbd7');rect(x+a,y+85,d,3,'#3f565a');
    rect(x+a-5,y+201,d+9,12,'#33333142');rect(x+a-4,y+198,d+7,8,'#f1f1ea');
    if(i===1){rect(x,y+216,256,38,'#82979f');rect(x+1,y+216,253,31,'#455d6995')}
   }
   grain(g,W,H,9);
  }),{shadow:true});nightPaint(mat,.45)
 }
 nightPaint(atlas('rnUnit',[1,1,342,199],[0],(g,w,h)=>{
  g.fillStyle='#e2e1d8';g.fillRect(0,0,w,h);g.strokeStyle='#637179';g.lineWidth=7;
  for(let i=0;i<8;i++){g.beginPath();g.arc(110,98,12+i*10,0,TAU);g.stroke()}
  g.fillStyle='#365875';g.fillRect(233,28,71,19);
  for(let i=0;i<6;i++)g.fillRect(231,109+i*7,63,2)
 }),.4)
}
export function heritage(b){
 if(b.z<62||b.z>1360||b.h<7||b.k===3||Math.abs(b.x-(2648-b.z*.012))>b.w*.5+36.66)return false;
 paint();return true
}
export const hpMat=b=>'rnSash'+(b.i%7===0||b.k===2?1:b.i%3);
export function oldStore(b,j,X,Z,W,a){
 labelFace('shoprow',(b.i*3+5*j+Math.round(2*a/PI))%56,X,2.035,Z,W-.025,3.964,a)
}
export function oldTrim(b,fascia=null,top=0){
 const side=Math.sign(2648-b.z*.012-b.x),W=b.d,a=side*PI*.5;
 if(!side||W<4.5)return;
 const {B,L,A}=planar(b.x+side*b.w*.5,b.z,a);
 const h=b.h,H=h-4.26,levels=Math.max(1,Math.round(H/3.62)),v=H/levels,n=Math.max(1,Math.round(W/3.54)),l=W/n;
 const count=Math.max(1,Math.round(W/10.8)),S=W/count;
 const sill=(fascia?.level??4.26)-.05;
 for(const y of [sill,h-.084])if(!top||y>top||y===sill)B(0,y,.267,W+.468,.294,.698,pearl,'solid');
 for(let j=0;j<count;j++){
  const x=(j+.5)*S-W/2;
  B(x,2.8,.816,S-.082,.127,1.762,'#91a9ae','screenGlass',true);
  for(let f of [-1,1]){
   const t=x+f*S*.415;
   B(t,2.775,.84,.077,.147,1.745,rail);
   // Under-slung triangular brackets on signed bays. A tie back to
   // storey two ran diagonally across the lettering on the old frontage.
   if(fascia||top){
    L(t,2.708,1.393,t,2.294,.159,.031,rail);
    B(t,2.46,.144,.109,.492,.139,rail)
   }else L(t,2.778,1.75,t,4.199,.234,.034,rail);
  }
  B(x,2.79,1.701,S-.071,.139,.097,pearl);B(x,2.689,1.317,S*.513,.045,.059,lamp,'litDecor');
  B(x-S/2+.216,1.34,.203,.332,2.696,.417,'#b6bbb9');
 }
 for(let j=0;j<levels&&j<6;j++){
  const y=4.26+(j+.226)*v;
  if(y-.51<top)continue;
  for(let i=0;i<n;i++){
   let u=(i+.5)*l-W/2;
   if(j%2===1&&(b.i+i)%3===0||j===0&&(b.i+i)%4===1){
    B(u,y+.035,.369,l*.799,.097,.74,pearl);
    for(let side of [-1,1])B(u+side*l*.354,y+.418,.684,.046,.811,.043,rail);
    for(let a of [.265,.52,.785])B(u,y+a,.691,l*.749,.047,.047,rail)
   }else if((i+j+b.i)%4===0){
    B(u+.508,y-.184,.319,.982,.59,.489,'#d9ddd8');
    A('rnUnit',0,u+.508,y-.183,.57,.964,.531);
    B(u+.507,y-.503,.28,1.086,.065,.606,rail);
    L(u+.998,y-.131,.348,u+1.235,y+.187,.07,.035,'#e6e2d8')
   }
  }
 }
}

// Surveyed elevations, 人民南路 × 健康东路, 2016. These names are deliberately
// NOT part of the generic shop atlas. The only placements are the hand-set
// frontages in highstreet / renmin; see research/east/人民南路.md for the views.
const boards=[
 ['新华书店','#ba3030','#ffede3','大丰人民南路店'],['HLA 海澜之家','#16284c','#ffcc4b'],
 ['吴良材眼镜','#e7c486','#9a2521'],['薇薇新娘','#56433b','#ebdfd8','婚庆 · 婚纱'],
 ['柯达','#edaa25','#60241a'],['银梦娇','#29252b','#e9a8ab'],['JOSINY 卓诗尼','#e4dfd9','#8e3441'],
 ['野鹿','#b22a22','#fff1e4'],['整层出租或出售','#b03946','#ebca8a'],
 ['SURE SEE  喜视眼镜','#272435','#ede7e5'],['天一美容美发','#ceac68','#902327'],
 ['金大福','#b48648','#ffe5a2'],['HUAWEI','#d9d6cc','#373635'],['罗马情缘  婚纱摄影','#302c2b','#f6eae0'],
 ['意尔康','#aa2427','#ffefda'],['mogao','#625e60','#f5f2ef'],['Meters/bonwe','#26272a','#f3eee7'],
 ['华夏百信手机连锁','#cc831e','#fff4e8'],['EICHITOO','#e0dfdc','#2b292a'],['美容美发','#7c3022','#efc261'],
 ['咖啡','#1f3775','#fbebd1'],['4G','#c68618','#fff8ea'],
 ['川悦自助餐厅','#272827','#f4eddb'],['步森','#252727','#f5eee7'],
 ['中国移动','#205381','#f5f4ee'],['银楼','#a2713c','#f8db99'],['JOEONE','#171b1c','#ebe9e6'],
 ['TUOFU    COFFEE','#1b3867','#eeeae3']
];
const letters=Array.from(new Set('大丰国际影城吴良材眼镜新华书店盐阜人民商场天上人间环球娱乐会所纽约购物中心'));
const panelIndex=new Map(boards.map(([s],i)=>[s,i]));
// Hand-painted depth cues behind the glass, not accessible interiors.
// Only shops whose use is visible in the reference receive merchandise.
function windowPicture(g,w,h,kind,i){
 const r=seeded(39701+i*86031),step=(a,b,t)=>a+(b-a)*t;
 const R=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const line=(x,y,u,v,c,b=1)=>{g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
 const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();for(const [x,y]of pts)g.lineTo(x,y);g.closePath();g.fill()};
 const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()};
 const grad=(x,y,X,Y,...cols)=>{const m=g.createLinearGradient(x,y,X,Y);cols.forEach((c,i)=>m.addColorStop(i/(cols.length-1),c));return m};
 const warm=kind==='optics'||kind==='clothes'||kind==='shoes'||kind==='hall';
 const rear=warm?'#846549':kind==='phone'?'#859395':'#4b5a5e';
 R(0,0,w,h,grad(0,0,0,h,'#161f23',rear,'#283032'));
 const cx=w*.495,cy=h*.53;
 const perspective=(s,t)=>[step(s,cx,t),step(h,cy,t)];
 poly([[0,h],[w,h],[w*.773,h*.716],[w*.227,h*.716]],grad(0,233,0,335,'#7a7465','#bbb8aa','#6f706a'));
 for(let j=-2;j<9;j++){const X=j*65;line(X,h,...perspective(X,.612),'#392d2355',1.48)}
 for(let t of [.018,.277,.448,.571])R(0,h-(h-cy)*t,w,1.2,'#1e211f61');
 for(let j=0;j<4;j++){
  const t=j/4,off=51*(1-t*.61),Y=30+j*19;
  for(let k=-3;k<=3;k++){
   let X=cx+k*off*1.21;
   oval(X,Y,8.5-j*1.51,3.511-j*.66,'#fff4ce');oval(X,Y,14-j*1.76,7.72-j*1.21,'#ffe19739')
  }
 }
 for(let d of [-1,1]){
  const x=d<0?5:w*.71,L=w*.28;
  R(x,89,L,166,grad(x,89,x+L,238,'#20262b',rear,'#14181a'));
  for(let j=0;j<5;j++){
   const y=91+31*j;R(x+4,y+26,L-8,5,'#3f3731');
   R(x+4,y+25,L-8,1.66,warm?'#d9ad71':'#bac6c5')
  }
  if(kind==='shoes'||kind==='optics'){
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    const X=x+17+k*(L-21)/3,Y=108+31*j;
    if(kind==='optics'){
     const color=['#e1bf87','#33241d','#eee6de'][Math.floor(r()*3)];
     for(let s of [-1,1]){oval(X+6*s,Y,5.57,3.956,color);oval(X+6*s,Y,4.1,2.757,'#1b293398')}
     line(X-2,Y-1,X+2,Y-1,color,1.6)
    }else{
     const c=['#cba486','#743524','#d5d4c5','#1b1918'][Math.floor(r()*4)];
     poly([[X-13,Y+3],[X-13,Y-8],[X-7,Y-6],[X+1,Y-9],[X+8,Y-2],[X+15,Y-1],[X+16,Y+4]],c);
     R(X-13,Y+4,29,2.33,'#efe5ca')
    }
   }
  }else if(kind==='phone'){
   for(let j=0;j<5;j++)for(let k=0;k<6;k++){
    const X=x+9+k*(L-13)/6,Y=94+31*j;
    R(X,Y,9.78,19.45,'#201e1d');R(X+.96,Y+1.6,7.89,15.9,['#b9d2e0','#e1ca9e','#e4e1d9'][k%3])
   }
   R(x,192,L,54,'#e3e0d8');R(x,189,L,6,'#f8e9cb');R(x+9,200,L-18,2,'#635844')
  }else if(kind==='books'){
   for(let j=0;j<5;j++){
    const y=91+31*j;
    for(let X=x+6;X<x+L-7;){
     const W=2.4+r()*6.4,H=15+r()*9.2;
     R(X,y+25-H,W-1,H,['#d9ca9f','#63493e','#74524c','#dbd5c0','#314f57'][Math.floor(r()*5)]);
     R(X,y+21,W-1,.781,'#f8e7dbbb');X+=W
    }
   }
  }else if(kind==='clothes'){
   R(x+2,94,L-4,147,'#25292c');
   for(let j=0;j<11;j++){
    let X=x+3+j*(L-9)/11;
    const c=['#ad7a65','#bfaf8d','#383637','#c1cfda','#697d8b','#a99c8f'][Math.floor(r()*6)];
    R(X,113+r()*8,9,63+r()*29,c);R(X+2,121,1.83,56,'#21191244')
   }
   const X=x+L*.51,Y=i===7?137:129,c=i===7?(d<0?'#6d8c9a':'#a19e8d'):(d<0?'#d9dad3':'#b98c6c');
   R(X-21,Y+78,14,68,'#273338');R(X+4,Y+75,16,71,'#293238');
   R(X-22,Y+144,43,6,'#d2c091');
   oval(X,Y-13,11.73,15.5,'#c7bca8');
   poly([[X-26,Y+7],[X-12,Y+1],[X-6,Y+6],[X+8,Y+6],[X+12,Y+1],[X+28,Y+7],[X+39,Y+38],[X+28,Y+43],[X+21,Y+29],[X+23,Y+87],[X-22,Y+87],[X-20,Y+29],[X-28,Y+45],[X-39,Y+39]],c);
   line(X,Y+8,X,Y+83,'#635241',1.17);for(let j=0;j<5;j++)oval(X+2,Y+19+j*11,1.45,1.45,'#786a5b')
  }else if(kind==='hall'){
   R(x+8,89,L-16,163,grad(0,80,0,245,'#29272a','#988571','#524139'));
   for(let j=0;j<4;j++){
    const X=x+5+j*(L-13)/4;
    R(X,93,5,154,'#cbb79a');R(X+6,93,3,154,'#413731');R(X+1,95,1,149,'#fbeac9')
   }
  }else{
   R(x,91,L,150,grad(0,90,0,245,'#384850','#58626a','#293539'));
   const drop=54+r()*84;
   R(x+2,90,L-4,drop,'#bbb9aab0');for(let y=91;y<90+drop;y+=4.7)R(x+3,y,L-6,.95,'#686e68')
  }
 }
 const haze=grad(0,0,0,h,'#9bbed15e','#98b2c134','#4c656b14','#50546222');R(0,0,w,h,haze);
 for(let j=0;j<12;j++){
  const x=j*w/11-13,t=106+12*Math.sin(j*.82)+r()*20;
  R(x,t,w/11,h-t,'#17283633');
  for(let m=0;m<4;m++)R(x+5,t+8+33*m,w/11-10,14,'#b9d0db23')
 }
 for(let s of [-1,1]){
  const x=cx+s*118,top=74+r()*56;
  R(x,top,3.8,h-top,'#111a1e55');
  for(let j=0;j<31;j++)oval(x+(r()-.5)*87,top+(r()-.5)*74,7+r()*16,3+r()*12,'#15272637');
 }
 for(let u of [.008,.285,.5,.715,.992]){
  R(w*u-2.84,0,5.68,h,'#21292d');R(w*u-2.01,0,1.59,h,'#d9d7c8');R(w*u+3,0,7,h,'#ffffff1b')
 }
 for(let v of [0,.221,.954,.993]){R(0,h*v-2.41,w,4.82,'#242b2f');R(0,h*v-1.8,w,1.3,'#c1b7a4')}
 for(let d of [-1,1]){const x=cx+d*13;R(x,157,5.55,83,'#212324');R(x+.9,158,2.46,81,'#d3c5a1')}
 R(0,0,w,47,grad(0,0,0,46,'#0f1418cf','#0f141800'));
 grain(g,w,h,5,r)
}
const windows=['neutral','clothes','optics','shoes','phone','hall','books','clothes'];
function display(name){
 if(/海澜|EICHITOO|mogao|bonwe|步森|野鹿|JOEONE/.test(name))return 1;
 if(/眼镜/.test(name))return 2;
 if(/意尔康|卓诗尼/.test(name))return 3;
 if(/HUAWEI|移动|手机/.test(name))return 4;
 return 0
}
export function rmPaint(){
 if(mats.rmPanel)return;
 paint();
 nightPaint(atlas('rmDisplay',[4,2,448,336],windows,windowPicture),.626);
 nightPaint(atlas('rmPanel',[4,Math.ceil(boards.length/4),544,128],boards.map(t=>t[0]),(g,w,h,t,i)=>{
  const [,bg,fg,sub]=boards[i];
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  if(i===1){
   for(let x=0;x<w;x+=9){g.fillStyle='#f0efe8';g.fillRect(x,0,4,h)}
   g.fillStyle='#252c45bb';g.fillRect(0,7,w,h-14)
  }
  if(i===3||i===15)for(let x=1;x<w;x+=9){
   g.fillStyle='#14121152';g.fillRect(x,0,3,h);g.fillStyle='#eee1ca35';g.fillRect(x+3.5,0,1,h)
  }
  const glaze=g.createLinearGradient(0,0,0,h);
  for(let [z,c] of [[0,'#fff4db28'],[.28,'#fff8ea00'],[.89,'#05070b15'],[1,'#0e101747']])glaze.addColorStop(z,c);
  g.fillStyle=glaze;g.fillRect(0,0,w,h);
  g.shadowOffsetY=3;g.shadowColor='#180f137a';g.shadowBlur=2;g.fillStyle=fg;
  const brush=[0,2,3,5,10,11,13,19,20,25].includes(i);
  g.font='bold '+(sub?69:81)+'px '+(brush?'KaiTi,STKaiti,':'')+F;
  const display=/^[\u3400-\u9fff]+$/.test(t)&&t.length<6?t.split('').join(' '):t;
  if(i===0){
   // White letters over a red door head, separate location strip below.
   g.fillStyle='#e6ded1';g.fillRect(0,h*.734,w,h*.266);
   g.fillStyle=fg;g.font='bold 78px KaiTi,STKaiti,'+F;
   g.fillText(display,w/2,h*.398,w*.92);g.fillStyle='#262929';g.shadowColor='transparent'
  }else g.fillText(display,w/2,sub?h*.38:h*.535,w*.903);
  if(sub){g.font='600 23px '+F;g.fillText(sub.split('').join(' '),w/2,i===0?111:103,w-19)}
  if(i===11||i===25){g.strokeStyle='#fddea28c';g.lineWidth=3;g.strokeRect(9.5,7,w-19,h-14)}
 }),.825);
 nightPaint(atlas('rmLetter',[8,Math.ceil(letters.length/8),142,148],letters,(g,w,h,s)=>{
  g.font='900 122px '+('新华书店大丰城吴良材眼镜盐阜人民商场'.includes(s)?'KaiTi,STKaiti,':'')+F;
  g.fillStyle='#6b2630';g.fillText(s,w/2+2,h*.566,w-13);
  g.fillStyle='#e24943';g.fillText(s,w/2,h*.532,w-13);
 },{alphaTest:.38}),1.05);
 const r=seeded(195645);
 nightPaint(atlas('rmGlass',[3,2,416,342],Array.from({length:6},(_,i)=>i),(g,w,h,i)=>{
  const R=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const sky=g.createLinearGradient(0,0,0,h);
  const tint=[['#849dab','#455b63','#223840'],['#a3b5b7','#70868a','#364c53'],['#68849b','#536674','#273843'],['#7797a8','#3e535c','#253842'],['#a7b1b5','#7a898f','#48515a'],['#696b6b','#39494d','#1b2a34']][i];
  tint.forEach((c,j)=>sky.addColorStop(j/2,c));R(0,0,w,h,sky);
  for(let j=0;j<10;j++){
   const x=j*46-13,y=r()*144+97;
   R(x,y,46,h-y,'#19303a4d');R(x+4,y-6,27,8,'#22323d44');
   for(let f=0;f<6;f++)R(x+3,y+10+f*33,37,11,'#d0cbb938')
  }
  for(let j=0;j<4;j++){
   let x=j*104;
   if(i===3||i===5){
    for(let a=0;a<3;a++){R(x+4,86+a*61,95,4,'#e9b66d52');R(x+4,81+a*61,95,2,'#ffecba42')}
    for(let a=0;a<6;a++)R(x+7+a*14,105+r()*8,9,66,['#bbcfda52','#d6ac7942','#af6a5c52'][a%3])
   }
   if(i===1||i===4){const H=88+r()*147;R(x+3,2,98,H,'#e9e8d896');for(let y=4;y<H;y+=4)R(x+4,y,96,.83,'#4556573a')}
   R(x,0,4,h,'#192a36');R(x+2,0,1.6,h,'#c4c8c1');R(x+9,0,9+r()*16,h,'#a4bbcd1f');
  }
  for(let y of [0,77,h-6]){R(0,y,w,6,'#263439');R(0,y+2,w,1.5,'#c5c7bb')}
  if(i===5||i===3)for(let s of [-1,1]){R(w/2+s*12,162,4,69,'#282725');R(w/2+s*12,162,2,69,'#dbcfad')}
  grain(g,w,h,5,r)
 }),.112,true);
 nightPaint(atlas('rmArch',[3,1,360,196],[0,1,2],(g,w,h,i)=>{
  const cx=w/2,cy=h-6,rad=167;
  g.fillStyle='#bc6757';g.fillRect(0,0,w,h);
  const colors=['#69869b','#74c0c4','#d1c9b7','#5a7378','#ba7672','#86abb9','#448d9d'];
  for(let j=0;j<6;j++){
   g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,rad,PI+j*PI/6,PI+(j+1)*PI/6);g.closePath();
   g.fillStyle=colors[(j+2*i)%7];g.fill();g.lineWidth=3;g.strokeStyle='#e1d7ca';g.stroke()
  }
  for(let [R,c,k] of [[rad+4,'#7f453d',14],[rad,'#ede4d9',9],[rad-7,'#412d2866',5],[42,'#fff2c5',3]]){
   g.beginPath();g.arc(cx,cy,R,PI,TAU);g.lineWidth=k;g.strokeStyle=c;g.stroke();
   if(R<50){g.fillStyle='#cf9f47';g.fill()}
  }
  grain(g,w,h,6,r)
 }),.26);
}
export function rmSign(P,name,u,y,v,w,h){
 const id=panelIndex.get(name);if(id===undefined)throw Error('Unknown 人民路 sign '+name);
 P.B(u,y,v-.086,w,h,.161,'#4c4841','fine',true);
 P.A('rmPanel',id,u,y,v+.006,w-.022,h-.016)
}
export function rmText(P,text,u,y,v,step,size,vertical=false){
 const L=Array.from(text),n=L.length;
 L.forEach((s,j)=>{const d=(j-(n-1)*.5)*step;
  if(!letters.includes(s))throw Error('Missing 人民路 character '+s);
  P.A('rmLetter',s,u+(vertical?0:d),y-(vertical?d:0),v,size,size*1.04)
 })
}
export function rmWindow(P,u,y,v,w,h,i=0){
 P.A('rmGlass',i,u,y,v,w,h)
}
export function rmDisplay(P,u,y,v,w,h,i=0){P.A('rmDisplay',i,u,y,v,w,h)}
export function rmBay(P,u,w,name,detail,color='#b6afa1',variant=3){
 if(!detail){
  P.B(u,1.686,.089,w,3.445,.175,color,'solid');
  const n=Math.max(1,Math.round(w/4.9)),a=(w-.156)/n,t=display(name);
  const seed=Math.floor(Math.abs(u*37+w*13.1));
  for(let j=0;j<n;j++){
   const x=u+(j+.5-n/2)*a;
   if(name||seed%3===0)rmDisplay(P,x,1.644,.184,a-.045,2.888,t===1&&j%2?7:t);
   else rmWindow(P,x,1.644,.182,a-.045,2.888,(variant+j*2+seed)%5)
  }
  if(name){
   P.B(u,3.8,.196,w-.019,1.46,.439,'#696963','solid',true);
   rmSign(P,name,u,3.789,.514,w-.024,1.397)
  }else{
   // A blank, fitted transom or louvred aluminium fascia rather than
   // inferring any business identity from adjacent mapped properties.
   const tall=seed%2===0;
   P.B(u,3.783,.191,w-.032,1.494,.413,color,'solid',true);
   if(tall)rmWindow(P,u,3.789,.413,w-.26,1.108,seed%2+2);
   for(let j=0;j<(tall?2:5);j++)P.B(u,3.183+j*(tall?1.189:.298),.417,w-.03,.056,.067,tall?pearl:'#655c50');
   for(let j=1;j<n+1;j++)P.B(u+w*(j/(n+1)-.5),3.782,.419,.035,1.238,.042,'#716b63')
  }
 }else{
  for(let s of [-1,1])P.B(u+s*(w*.5-.087),1.568,.167,.159,3.08,.345,color);
  P.B(u,3.018,.347,w-.049,.116,.712,'#605b52','fine',true);
  P.B(u,2.947,.492,w*.78,.044,.09,'#ffebcb','litDecor',true);
  if(name){
   const n=Math.max(1,Math.round(w/4.9)),a=(w-.156)/n;
   for(let j=0;j<n;j++){
    const x=u+(j+.5-n/2)*a;
    for(const s of [-1,1]){
     P.B(x+s*a*.211,1.632,.196,.043,2.796,.052,'#93938a');
     P.B(x+s*a*.029,1.363,.217,.027,.659,.058,'#cebfa8')
    }
   }
  }
  P.B(u,.115,.377,w-.014,.225,.743,'#aaa299');
  P.B(u,.217,.717,w-.014,.031,.075,'#dfd8c8')
 }
}
export function rmCore(b,h,c,open='E'){
 const {x,z,w,d}=b;
 box(x,h*.5-.026,z,w,h+.052,d,c,'solid');box(x,h+.037,z,w+.289,.212,d+.314,'#d2ccbe','solid');
 plane(x,.008,z,w+5.893,d+5.802,'#cbc4b9','walk',4.83);
 for(let [key,dx,dz,a] of [['W',-1,0,-PI/2],['E',1,0,PI/2],['N',0,-1,PI],['S',0,1,0]]){
  if(open.includes(key))continue;
  const L=dx?d:w;
  face(x+dx*(w/2+.023),h/2,z+dz*(d/2+.023),L,h,'#f2f0ec','rnSash0',a,Math.max(1,Math.round(L/3.3))/3,Math.max(1,Math.round(h/3.96))/3)
 }
}
