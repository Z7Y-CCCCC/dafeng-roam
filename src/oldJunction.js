// Modelled from public viewpoints at the two ends of 人民桥, rather than a
// seeded building style. Dimensions between roof corners are visual estimates.
// Reference IDs/years, including cases where signs have changed: fieldnotes.md.
import {T,canvas,material,mats,box,quad,face,beam,post,plane,oval,grain,shade} from './gfx.js';
import {PI,seeded} from './layout.js';
import {planar} from './streetLife.js';
import {nightPaint,F,atlas,labelFace} from './urbanPaint.js';
import {zooCorner} from './hongjiPlan.js';
import {sign} from './siteKit.js';
const cream='#e5d9c3',ink='#26313b',brass='#baa384',zinc='#868680',gold='#e8d0a1',bone='#e9e6de',bottle='#0d5143';
function finish(){
 if(mats.jnCurtain)return;
 const r=seeded(2617795);
 // Blue-grey insulated glass with broken-up reflections under the external fins.
 const blue=canvas(768,896,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  for(let [k,c] of [[0,'#416379'],[.28,'#628cb5'],[.63,'#90b3cd'],[.96,'#334c62'],[1,'#172a36']])sky.addColorStop(k,c);
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=-2;i<24;i++){
   let x=i*39,y=340+r()*220;
   g.fillStyle='rgba(28,53,75,'+(.14+.36*r())+')';g.fillRect(x,y,35,h-y);
   for(let j=0;j<6;j++){g.fillStyle='#cee7ec22';g.fillRect(x+2,y+11+j*58,31,24)}
  }
  for(let i=0;i<6;i++){
   g.fillStyle=i%3===2?'#09263c40':i%2?'#16293630':'#d9e5ef14';g.fillRect(i*128,0,128,h);
   g.fillStyle='#112732';g.fillRect(i*128,0,5,h);g.fillStyle='#a5b4b8';g.fillRect(i*128+1,0,1,h);
  }
  for(let j=0;j<5;j++){g.fillStyle='#1d313f';g.fillRect(0,j*h/5,w,6);g.fillStyle='#798e96';g.fillRect(0,j*h/5,w,1.6)}
  grain(g,w,h,6,r)
 });
 nightPaint(material('jnCurtain',blue,{shadow:false}),.47,true);
 const sash=atlas('jnSash',[4,2,304,256],Array.from({length:8},(_,j)=>j),(g,w,h,i)=>{
  let dark=['#40515d','#36444e','#515457','#52626b','#46514f','#4c5d65','#3a474e','#4f5451'][i];
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  rect(0,0,w,h,'#515759');rect(4,5,w-8,h-12,'#c4c4bb');
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#81969d');sky.addColorStop(.45,dark);sky.addColorStop(1,'#283338');rect(10,11,w-20,h-20,sky);
  for(let j=0;j<3;j++){
    const x=11+j*95;
    if(r()<.68){let L=18+r()*72;rect(x,12,L,h-24,i%2?'#b8ae9c90':'#abb2b570');for(let a=0;a<L;a+=9)rect(x+a,12,4,h-24,'#1d28231a')}
    if(r()<.28)rect(x,11,87,42+~~(r()*134),'#c8c4bbac');
    rect(x,9,5,h-18,'#343e42');rect(x,9,2.2,h-18,'#c1beb4')
  }
  rect(8,48,w-16,8,'#2f3a40');rect(8,48,w-16,2.3,'#b2b1a5');rect(6,8,w-12,11,'#131c2045');
  if(i===3||i===7)for(let k=0;k<14;k++)rect(5+k*22,6,3,h-12,'#a8aba2');
  rect(1,h-6,w,5,'#989286');grain(g,w,h,8,r)
 });
 nightPaint(sash,.34,true);
 // Numeric fan grille; there is no random shop or phone text on the equipment.
 material('jnAC',canvas(152,112,(g,w,h)=>{
  g.fillStyle='#d8d6cb';g.fillRect(0,0,w,h);g.beginPath();g.arc(54,57,46,0,7);g.fillStyle='#606360';g.fill();
  for(let i=4;i<=46;i+=3.15){g.beginPath();g.arc(54,57,i,0,7);g.strokeStyle='#ccc9be';g.lineWidth=1.2;g.stroke()}
  for(let i=0;i<10;i++){let a=i*PI/5;g.beginPath();g.moveTo(54,57);g.lineTo(54+Math.cos(a)*46,57+Math.sin(a)*46);g.stroke()}
  g.fillStyle='#908f87';g.fillRect(106,7,1.7,98);g.fillStyle='#656e6e';g.fillRect(113,15,24,7)
 }),{shadow:false});
 nightPaint(material('jnScreen',canvas(896,496,(g,w,h)=>{
  // Original light study for the physical LED screen; no invented advertising.
  const sky=g.createLinearGradient(0,0,w*.66,h);sky.addColorStop(0,'#611723');sky.addColorStop(.54,'#bd3731');sky.addColorStop(1,'#e97749');
  g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle='#fce7a2';g.beginPath();g.arc(657,218,93,0,7);g.fill();
  for(let k=0;k<4;k++){g.beginPath();g.moveTo(0,h);for(let j=0;j<=w;j+=8)g.lineTo(j,293+51*k+24*Math.cos(j*.009+k*.9)+14*Math.cos(.022*j-k));g.lineTo(w,h);g.fillStyle=['#fdc174','#e98c4b','#a63328','#78202b'][k];g.fill()}
  g.textAlign='left';g.textBaseline='middle';g.font='700 119px KaiTi,STKaiti,'+F;g.fillStyle='#fff4ce';g.fillText('大  丰',93,203);
  g.font='500 23px Arial';g.fillText('D  A  F  E  N  G',115,293);
  g.fillStyle='#1700122d';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,.85)
 }),{shadow:false,wrap:false}),1.68);
 nightPaint(material('jnDeer',canvas(768,446,(g,w,h)=>{
  g.fillStyle='#d5d0be';g.strokeStyle='#ccc7b7';g.lineCap='round';g.lineJoin='round';
  const brush=(W,...ar)=>{g.beginPath();g.moveTo(ar[0],ar[1]);for(let i=2;i<ar.length;i+=2)g.lineTo(ar[i],ar[i+1]);g.lineWidth=W;g.stroke()};
  g.beginPath();g.ellipse(345,246,164,56,-.075,0,7);g.fill();
  brush(60,455,234,501,182,522,125);brush(32,519,118,580,144);brush(19,547,132,604,137);
  brush(13,506,122,462,88,440,36,455,22);brush(10,471,96,423,76,396,41);brush(10,468,83,480,43,470,20);brush(11,521,110,548,64,543,26);brush(9,544,72,585,52,600,28);brush(8,532,85,513,65,502,23);
  brush(18,188,229,148,252,137,296);for(let [x,d] of [[231,-45],[269,25],[414,-23],[450,43]]){brush(22,x,262,x+d,327);brush(13,x+d,324,x+d*1.39,403,x+d*1.39+17,407)}
 }),{alphaTest:.36,shadow:true,side:T.DoubleSide,wrap:false}),.65);
 nightPaint(atlas('jnCrown',[4,1,182,184],Array.from('大丰邮政'),(g,w,h,t)=>{
  g.fillStyle='#30302c';g.beginPath();g.arc(w*.5,h*.5,w*.485,0,7);g.fill();g.strokeStyle='#93826c';g.lineWidth=3;g.stroke();
  g.fillStyle='#ffdc58';g.font='700 124px '+F;g.fillText(t,w*.5,h*.56)
 },{alphaTest:.39}),1.35)
}
function sash(P,i,x,y,W,H,v=.072){
 P.B(x,y,v-.052,W+.134,H+.137,.101,'#877f74');
 P.A('jnSash',i%8,x,y,v+.002,W,H);
 P.B(x,y-H*.5-.034,v+.011,W+.178,.083,.24,'#c8c2af')
}
function cooler(P,u,y,v=.249){
 P.B(u,y,v,.912,.63,.427,'#b2b1a6');
 P.F(u,y,v+.215,.882,.607,'#eeeae1','jnAC');
 P.B(u,y-.336,v+.005,.986,.054,.47,'#595f5c')
}
function streetBay(P,t,w,h=3.62,i=0){
 P.A('shoprow',i%56,t,h*.5+.122,.047,w-.025,h);
 for(let s of [-1,1])P.B(t+s*(w*.5-.1),h*.5+.12,.083,.19,h+.19,.288,'#b2aaa0');
 P.B(t,.126,.189,w,.19,.52,'#aba89f');
 P.B(t,h+.159,.19,w,.16,.438,'#5f6060')
}
function bulk(b,c,mat='wall'){
 const {x,z,w,d,h}=b;
 box(x,h*.5-.032,z,w,h+.064,d,c,mat,4.8);
 box(x,h+.09,z,w+.31,.202,d+.31,'#aea89e');
 plane(x,.009,z,w+5.15,d+5.23,'#d6cdc2','walk',5.5)
}
function corners(b){
 const {x,z,d,w}=b;
 return [[planar(x,z+d/2),w],[planar(x+w/2,z,PI/2),d],[planar(x,z-d/2,PI),w],[planar(x-w/2,z,-PI/2),d]]
}
// At the southeast corner the wide north face is the public entrance.
// The view from the road sees 百货大楼 on the left, 苏宁易购 on the right.
function department(b,close){
 const {x,z,h,w,d}=b,X=x-w/2,Z=z-d/2;
 const [[S],[E],[N],[W]]=corners(b);
 if(!close){
  bulk(b,'#ad9a7d');
  plane(2676,.018,925.75,39.45,12.32,'#cbc8bd','plaza',4.72);
  plane(2654,.018,945.34,6.018,30.2,'#d7d3c6','plaza',4.87);
  for(const [P,span]of [[N,w],[W,d],[E,d],[S,w]]){
   let front=P===N,side=P===W,sz=front?2.81:2.17;
   const count=Math.round((span-3.76)/sz),bay=(span-3.76)/count;
   P.B(0,2.144,.063,span,4.298,.133,'#423f3a');
   for(let j=0;j<8;j++)P.A('shoprow',4+(j*4+3)%14,(j-3.5)*span/8,2.153,.143,span/8-.02,4.08);
   P.B(0,4.439,.29,span+.34,.469,.881,brass,'solid',true);
   P.B(0,4.166,.661,span,.054,.085,gold,'litDecor');
   const low=4.777,top=h-.305,Y=(low+top)/2,H=top-low;
   P.F(0,Y,.195,span-3.54,H,front||side?'#869dc3':'#a6b7cd','jnCurtain');
   for(let j=0;j<=count;j++){
    let u=bay*(j-count*.5);
    P.B(u,Y,.35,.142,H+.24,.39,'#263746');
    if(j<count&&j%2===0)P.B(u+bay*.72,Y-.61,.398,.084,H-1.1,.462,'#34495c')
   }
   for(let s of [-1,1]){
    const u=(span*.5-.972)*s;
    P.B(u,h*.5,.201,1.963,h+.56,.544,'#c2ae90','fine');
    for(let j=-3;j<=3;j++)P.B(u+j*.26,h*.5,.521,.049,h+.337,.11,'#8d795f')
   }
   P.B(0,h-.189,.231,span,.266,.661,'#9f9a89');
   P.B(0,h*.5+2.293,.361,span-4,.116,.173,'#1f3545')
  }
  // Rounded glass return, not a right-angled second shop.
  const ax=X+.599,az=Z+.597;
  for(let j=0;j<11;j++){
   const a=PI+j*PI/22,b=PI+(j+1)*PI/22;
   const pos=(s,y)=>[ax+Math.sin(s)*1.26,y,az+Math.cos(s)*1.26];
   quad([pos(a,.014),pos(b,.014),pos(b,h+.56),pos(a,h+.56)],'#849db5','jnCurtain',[j/11,0,(j+1)/11,0,(j+1)/11,1,j/11,1]);
   if(j%3===0)beam(pos(a,.08),pos(a,h+.62),.045,.045,ink)
  }
  for(let s of [1,-1]){
   const R=s>0?N:W,u=s>0?w*.5-.23:-d*.5+.23;
   R.B(u,h*.5,.576,.512,h+.56,.124,'#b49e81');
   R.B(u,h*.5,.644,.14,h+.63,.052,'#d3bd9a')
  }
  for(const [u,t] of [[-17.71,'百货大楼'],[17.71,'苏宁易购']])sign(t,...N.P(u,h-5.355,.632),1.779,8.348,PI,{vertical:true,fg:'#303947',stroke:'#e9dec7'});
  N.B(-.635,11.237,.878,15.267,8.28,.923,ink);
  N.F(-.635,11.237,1.345,14.874,7.899,'#fff','jnScreen');
  N.B(-.635,6.417,.74,14.76,1.125,.793,'#564b46');
  sign('百 货 大 楼',...N.P(-.635,6.439,1.153),7.02,.987,PI,{fg:'#eee3bd'});
  N.F(2.018,h+1.79,.29,7.887,4.371,'#eae5d6','jnDeer');
  for(let j=-2;j<=2;j++)N.B(2.22+j*1.01,h+.36,.182,.057,1.338,.073,'#686253');
  N.B(-.635,4.717,.72,15.83,.647,1.919,'#ab9472','solid',true);
  N.B(-.635,4.408,1.656,15.87,.096,.163,'#ffedc9','litDecor');
  for(let j=-3;j<=3;j++){
   let u=-.635+j*1.878;
   N.F(u,2.11,.247,1.833,3.968,'#b5c9d1','screenGlass');
   N.B(u+.919,2.17,.309,.064,4.162,.128,'#987f64')
  }
  for(let j=0;j<3;j++)N.B(-.635,.055+j*.058,1.49-j*.432,14.66,.109,.466,'#b7b1a4')
 }else{
  for(let j=-3;j<=3;j++){
   let u=-.635+j*1.878;
   for(let s of [-1,1])N.B(u+s*.123,1.254,.373,.036,.788,.064,gold);
   N.B(u,1.148,.342,1.851,.12,.029,'#8e3c37');N.B(u,3.349,.284,1.873,.076,.09,brass)
  }
  for(let i=0;i<10;i++)N.B(-.635+(i-4.5)*1.482,4.373,1.12,.224,.034,.163,'#ffefcf','litDecor',true)
 }
}

// The green fascia follows the curved south-east return. The four roundels
// are faces, not text stretched across a flat rectangular building.
function postOffice(b,close){
 const cx=2616.1,cz=799.6,R=7.9,H=b.h,ivory='#ecdfc4';
 const south=planar(2604.05,807.5),east=planar(2624,786.55,PI/2);
 const arc=(a,r,y)=>[cx+Math.sin(a)*r,y,cz+Math.cos(a)*r];
 const band=(y,h,r,c,m='solid',full=false)=>{
  let end=full?56:14;
  for(let j=0;j<end;j++){
   let a=j*PI/28,t=(j+1)*PI/28;
   quad([arc(a,r,y),arc(t,r,y),arc(t,r,y+h),arc(a,r,y+h)],c,m);
   if(r>R)quad([arc(a,R-.05,y),arc(t,R-.05,y),arc(t,r,y),arc(a,r,y)],c,'two')
  }
 };
 if(!close){
  box(2608,H/2,786.55,32,H,26.1,ivory,'wall',6);
  box(2604.05,H/2,803.55,24.1,H,7.9,ivory,'wall',6);
  plane(2609,.011,807.3,39.5,7.83,'#b8b5aa','plaza',3.8);
  plane(2626,.011,790.5,5.3,34.1,'#c2bfb0','plaza',3.8);
  for(let [P,W,dir]of [[south,24.1,0],[east,26.1,PI/2]]){
   const d=W/6;
   P.B(0,3.821,.338,W,1.169,.843,bottle,'solid',true);
   P.B(0,3.212,.736,W,.112,.097,'#dfca8c','litDecor');
   for(let f of [4.462,11.81,12.732,13.079])P.B(0,f,.075,W+.05,.157,.38,'#c2b493');
   for(let i=0;i<6;i++){
    let x=d*(i-2.5);streetBay(P,x,d,2.92,i+11);
    for(let y of [6.375,9.75]){
     sash(P,(i*3+~~y),x,y,2.39,2.17);
     P.B(x,y+1.24,.129,2.88,.182,.46,'#d1c4ac','fine',true)
    }
    P.B(x-d/2,8.5,.122,.516,8.076,.435,'#f1e6cf');
   }
   sign('中国邮政',...P.P(0,3.834,.775),6.744,.806,dir,{fg:'#efe8bd'})
  }
  for(let [P,D]of [[planar(2592,790.5,-PI/2),34],[planar(2608,773.5,PI),32]])
   for(let i=0;i<7;i++)for(let y of [2.23,6.38,9.74])sash(P,i+1,(i-3)*D/7,y,2.47,1.77);
  band(.005,H,R,ivory);
  band(3.194,.101,R+.71,'#d4bd91','litDecor');
  band(3.286,1.122,R+.726,bottle);
  for(let y of [4.436,7.892,11.611,12.904])band(y,.166,R+.137,'#c7bba2');
  for(let i=0;i<5;i++){
   let a=(i+.5)*PI/10;
   const X=planar(cx+Math.sin(a)*R,cz+Math.cos(a)*R,a);
   X.F(0,1.649,.054,2.46,3.044,'#a9b7b3','screenGlass');
   for(let y of [6.279,9.616])sash(X,i+2,0,y,2.31,1.96,.087);
   for(let h of [.174,2.737])X.B(0,h,.134,2.502,.074,.15,'#6e786e');
   X.B(0,1.706,.171,.072,2.971,.11,'#827c6e')
  }
  for(let i=0;i<=5;i++){
   let a=i*PI/10,P=planar(cx+Math.sin(a)*R,cz+Math.cos(a)*R,a);
   P.B(0,8.821,.097,.391,8.777,.423,'#ad9f82');
   for(let y of [4.591,12.237])P.B(0,y,.164,.536,.235,.531,'#efe4cf')
  }
  // Rotunda and projecting cornice, ringed by four individual gold characters.
  band(H-.123,3.05,R-.16,'#ddcfb6','solid',true);
  for(let [y,h,r,c]of [[H-.14,.36,8.23,cream],[H+.39,.155,7.912,'#726355'],[H+2.65,.171,7.971,'#675e58'],[H+2.81,.381,8.147,'#d3c4a9']])band(y,h,r,c,'solid',true);
  oval(cx,H+3.194,cz,8.16,8.16,'#e7ddca','solid',56);
  for(let j=0;j<4;j++){
   let a=PI*.25+(j-1.5)*.29;
   labelFace('jnCrown',j,...arc(a,R+.14,H+1.545),2.118,2.118,a)
  }
 }else{
  for(let [P,W]of [[south,24.1],[east,26.1]]){
   for(let i=0;i<6;i++){
    let x=(i-2.5)*W/6;
    if(i%3===0)cooler(P,x+.97,5.12);
    for(let y of [5.548,8.86]){
     P.B(x,y,.428,2.71,.063,.075,'#49534c');
     for(let j=-4;j<=4;j++)P.B(x+j*.3,y-.262,.428,.027,.551,.036,'#5b5b51')
    }
   }
  }
 }
}
function redCorner(b,close){
 let {x,z,w,d,h}=b;
 const [[S],[E],[N],[W]]=corners(b);
 if(!close){
  bulk(b,'#bc8171','brick');
  box(x,h-1.48,z,w+.066,3.146,d+.071,'#ccac88','wall',5.51);
  for(let [P,span] of [[W,d],[E,d],[S,w],[N,w]]){
   let n=span===w?10:3,unit=span/n;
   for(let j=0;j<n;j++){
    const u=unit*(j+.5)-span/2;
    if(P===S||P===E)streetBay(P,u,unit,3.23,j+4);
    for(let f=0;f<5;f++){
     let y=5.539+f*3.108;
     if(P===W&&j===1&&f<4)continue;
     const wide=f===0&&span===w;
     sash(P,j*3+f*5,u,y,wide?unit-.279:span===w?1.988:1.49,wide?2.52:1.778,.097);
     if(P===S&&f>0&&j%3!==0){
      P.B(u,y-.951,.28,2.34,.258,.647,'#918479','fine',true);
      P.B(u,y+.991,.19,2.37,.12,.467,'#927e70','fine',true)
     }
    }
    if(j%2===0)P.B(u-unit*.48,11.83,.084,.118,15.77,.166,'#987163')
   }
   P.B(0,3.944,.166,span,.248,.577,'#d5bc95','fine',true);
   P.B(0,h-.115,.136,span+.268,.207,.511,'#d6c29e');
   if(P===W||P===E){
    const pt=(u,y)=>P.P(u,y,.001);
    quad([pt(-d/2,h),pt(d/2,h),pt(0,h+2.074)],'#c5a583','two');
    for(let s of [-1,1])P.L(0,h+2.079,.131,s*(d/2+.19),h,.131,.105,'#bda480')
   }
  }
  for(let s of [-1,1])quad([[x-w/2-.18,h,z+s*(d/2+.2)],[x+w/2+.18,h,z+s*(d/2+.2)],[x+w/2+.18,h+2.076,z],[x-w/2-.18,h+2.076,z]],'#685548','two');
  plane(x,.017,805.538,w+5.31,11.77,'#c2b6a8','plaza',4.25)
 }else for(let j=0;j<10;j++)for(let f=1;f<5;f++){
  let u=(j-4.5)*3.6,y=5.539+f*3.108;
  if(j%3!==0){
   for(let k of [-1,1])S.B(u+k*1.091,y,.52,.048,1.892,.082,'#4c4640');
   if((j*3+f)%5!==1)cooler(S,u+1.175,y-.584,.477)
  }
 }
}
function retailRow(b,close,pink){
 const {x,z,w,d,h}=b,[[S],[E],[N],[W]]=corners(b);
 const color=pink?'#caa095':'#e59b77',frame=pink?'#ae877e':'#eee5d9',n=pink?5:4;
 if(!close){
  bulk(b,color);
  for(let [P,L]of [[S,w],[W,d],[E,d],[N,w]]){
   const num=Math.round(L/(pink?5.18:4.13)),unit=L/num,dy=(h-4.2)/(n-1);
   for(let j=0;j<num;j++){
    const u=(j+.5)*unit-L/2;
    if(P===S||P===W||P===E&&!pink)streetBay(P,u,unit,3.652,j+3);
    for(let k=0;k<n-1;k++){
     let y=4.18+dy*(k+.478);
     P.B(u,y,.057,unit-.055,dy*.702,.143,frame);
     sash(P,j+3*k,u,y,unit-.37,dy*.562,.148)
    }
    if(j%3===0||j===num-1)P.B(u-unit*.481,h*.5+2,.179,.189,h-3.711,.388,color)
   }
   P.B(0,4.069,.211,L,.249,.581,'#b2a499');
   P.B(0,h-.24,.075,L,.378,.244,frame)
  }
  const l=z+d/2;
  plane(x,.017,(l+811.73)*.5,w+1.02,Math.max(1,811.73-l),'#c9bfb6','plaza',4.26);
  if(pink){
   // Glass stack on the east return of the long pink street wall.
   post(x+w*.5-.817,l-.466,.26,h+.189,1.201,'#9cb2b5','screenGlass',17);
   for(let y of [4.01,h+.25])post(x+w*.5-.817,l-.466,y,.174,1.275,'#877f73','fine',17);
  }else{
   const cx=x-w*.5+.597;post(cx,l-.429,.086,h-.18,1.327,'#9aadb2','screenGlass',20);
   for(let i=0;i<=3;i++)post(cx,l-.429,3.931+i*3.91,.749,1.355,color,'solid',20);
  }
 }else{
  let num=Math.round(w/(pink?5.18:4.13));
  for(let i=0;i<num;i++){
   let u=(i+.63)*w/num-w/2;
   for(let j=0;j<n-2;j++)if((i+j*2)%5<(pink?3:1))cooler(S,u,4.32+(j+.897)*(h-4.2)/(n-1),.358)
  }
 }
}
// The little former Zoo storefront turns the corner into Junzheng Lane.
// It is not a zoo attraction. The flat sides and the curved bay share piers.
function zooReturn(b,close){
 const {cx,cz,r}=zooCorner,n=16,ivory='#e8d5bd',dark='#544438';
 const p=(a,d,y)=>[cx+Math.sin(a)*d,y,cz+Math.cos(a)*d];
 const span=(i,r,y,h,c,m='solid')=>{
  const a=(i/n-1)*PI/2,t=((i+1)/n-1)*PI/2;
  quad([p(a,r,y),p(t,r,y),p(t,r,y+h),p(a,r,y+h)],c,m,[i/n,0,(i+1)/n,0,(i+1)/n,1,i/n,1])
 };
 const x=b.x+b.w/2,z=b.z-b.d/2,w=x-cx,D=cz-z,H=b.h;
 if(!close){
  box((x+cx-r)/2,H/2,(cz+z)/2,w+r,H,D,ivory,'wall',4.8);
  box((x+cx)/2,H/2,cz+r/2,w,H,r,ivory,'wall',4.8);
  plane((x+cx-r)/2,.018,804.18,w+r+4.5,21.75,'#cdc2b5','plaza',3.51);
  for(let i=0;i<n;i++){
   span(i,r-.01,.001,3.526,'#44372e');span(i,r+.245,3.401,H-3.401,ivory);
   for(let [Y,d,t,C]of [[3.33,.32,.157,'#988471'],[3.53,.42,.084,'#deccb4'],[H-.24,.33,.16,'#a79589'],[H-.042,.431,.125,'#e6cfb1']])span(i,r+d,Y,t,C);
   const a=(i/n-1)*PI/2,t=((i+1)/n-1)*PI/2;
   quad([p(a,r+.313,3.34),p(t,r+.313,3.34),p(t,r-.4,3.34),p(a,r-.4,3.34)],'#796758','two');
   quad([p(a,r+.38,H),p(t,r+.38,H),[cx,H,cz]],'#cbc0af','two')
  }
  for(let j=0;j<8;j++){
   const a=((j+.5)/8-1)*PI/2,U=planar(cx+r*Math.sin(a),cz+r*Math.cos(a),a);
   U.F(0,1.708,.049,1.64,3.061,j===3||j===4?'#baaa8d':'#9f9685','screenGlass');
   U.B(-.811,1.751,.064,.121,3.379,.241,j%2?'#776854':'#d6c2a8');
   U.B(.013,3.009,.076,1.655,.121,.119,'#806f61');
   if(j===1||j===6){
    U.B(0,5.618,.305,1.136,1.889,.196,'#827361');U.B(0,5.61,.409,.966,1.697,.054,'#cfc5b3')
   }
   if(j===4||j===3)U.B(j===4?-.587:.587,1.358,.203,.05,.836,.082,'#d6b466')
  }
  const ang=-PI/4;
  for(let j=0;j<3;j++){
   const a=ang+(j-1)*.144;
   sign('Zoo'[j],...p(a,r+.348,4.931),1.061,1.279,a,{fg:'#b85669',stroke:'#934154'})
  }
  const facet=(u,y)=>[cx+Math.sin(ang)*(r+.018)+u*Math.cos(ang),y,cz+Math.cos(ang)*(r+.018)-u*Math.sin(ang)];
  quad([facet(-3.51,H-.025),facet(3.51,H-.025),facet(0,H+1.558)],'#cebaa2','two');
  for(let s of [-1,1]){
   beam(facet(s*3.558,H-.017),facet(0,H+1.59),.092,.092,'#efe1cb');
   beam(facet(s*2.647,H+.036),facet(0,H+1.233),.046,.046,'#9b826c')
  }
  for(const [P,W]of [[planar(cx-r,cz-D/2,-PI/2),D],[planar(cx+w/2,cz+r),w]]){
   P.B(0,5.416,.127,W,3.932,.29,ivory);
   for(let i=-1;i<=1;i++){streetBay(P,i*W/3,W/3,3.081,6+i);sash(P,i+1,i*W/3,5.38,W/3-.79,1.693,.277)}
   P.B(0,3.412,.23,W,.274,.512,'#bcaa94','solid',true);
   P.B(0,H-.11,.269,W,.197,.399,'#dfc8ad')
  }
  for(const [P,W]of [[planar(x,(z+cz+r)/2,PI/2),D+r],[planar((x+cx-r)/2,z,PI),w+r]]){
   for(let j=-2;j<=2;j++)sash(P,j+3,j*W/5,5.34,1.87,1.48);
   P.B(0,H-.038,.053,W,.218,.32,'#dfc8ad')
  }
 }else{
  for(let j=0;j<5;j++){
   const a=-1.25+j*.258,[X,,Z]=p(a,r+2.316,0);
   post(X,Z,.019,.108,.249,'#817e72','fine',9);
   for(let i=0;i<5;i++){
    const s=i*.6283185-PI/2,t=s+.6283185;
    beam([X,.354+.286*Math.sin(s),Z],[X,.354+.286*Math.sin(t),Z],Math.max(.002,.317*Math.cos(s)),Math.max(.002,.317*Math.cos(t)),'#aeaa9d','solid',9)
   }
  }
 }
}
function riverBank(b,close){
 const {x,z,w,d,h}=b,[[S],[E],[N],[W]]=corners(b);
 if(!close){
  bulk(b,'#d8d4ce','slate');
  for(let [P,L] of [[W,d],[S,w],[N,w],[E,d]]){
   let front=P===W,count=front?11:6,bay=(L-2.09)/count;
   for(let f=0;f<4;f++){
    const Y=5.687+f*3.748;
    P.B(0,Y,.053,L-1.476,2.089,.122,'#162b39');
    for(let i=0;i<count;i++){
     const u=(i+.5-count*.5)*bay;
     P.F(u,Y,.126,bay-.094,1.973,front?'#789abb':'#9babb4','screenGlass');
     P.B(u,Y+.298,.172,bay+.011,.082,.083,'#28343a');
     P.B(u,Y,.16,.054,1.956,.07,'#28343a');
     P.B(u-bay*.5,Y,.169,.097,2.016,.094,'#3e4949')
    }
    P.B(0,Y+1.072,.146,L-1.39,.189,.388,'#544e4c','solid',true)
   }
   for(let s of [-1,1])P.B(s*(L*.5-.49),h/2+1.98,.188,.98,h-3.74,.377,'#c6bfb3');
   P.B(0,h-.128,.118,L+.148,.206,.466,'#ded8cb');
   P.B(0,1.455,.039,L,2.915,.126,'#948574','wall');
   if(!front)for(let j=-2;j<=2;j++)sash(P,j+3,j*L/5,1.69,2.153,1.746,.187)
  }
  W.B(0,3.725,.219,d,1.648,.517,'#eeeae6','solid',true);
  for(let j=0;j<3;j++)W.B(0,.051+.039*j,.97-.255*j,d-.683,.098,.43,'#b7ac9a');
  plane(2654.77,.018,647.11,7.31,26.42,'#c2b8a9','plaza',3.4)
 }else{
  for(let k=-2;k<=2;k++){
   const x=k*3.334+1;
   W.B(x,2.868,.413,2.794,.082,.208,'#c2ab86');
   W.B(x,2.821,.443,2.56,.021,.093,'#fff2cc','litDecor',true)
  }
 }
}

export function bridgeQuarter(b,detail){
 const {x,z}=b;
 if(x===zooCorner.x&&z===zooCorner.z){finish();zooReturn(b,detail)}
 else if(x===2666&&z===647){finish();riverBank(b,detail)}
 else if(x===2676&&z===946){finish();department(b,detail)}
 else if(x===2608&&z===790.5){finish();postOffice(b,detail)}
 else if(x===2676&&z===795){finish();redCorner(b,detail)}
 else if(x===2754&&z===788||x===2829&&z===801){finish();retailRow(b,detail,x===2829)}
 else return false;
 return true
}
export {finish as riverPaint,sash,cooler,streetBay};
