// 南翔东路南侧 · visual controls and chronology in civic/nanxiangSouth.
// The source material is for inspection only. All glazing, signs, shadows,
// architraves and façades below are locally drawn, not image-map cutouts.
import {T,mats,material,canvas,grain,quad,face,post,strip,plane,oval,ring,ao,shade} from './gfx.js';
import {PI,TAU,seeded,slope} from './layout.js';
import {planar,parked} from './streetLife.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {customFronts} from './civicPlaces.js';
import {register,bin,onRoad,wet,siteAt} from './town.js';
import {livingTree} from './foliage.js';
import {pavementHeight} from './kerbs.js';
import {nxS,move,rect,nanxiangSouthBlocks,yardArch,foodGate,stoneGate,autoArch,station,pylon,estateGate} from './nanxiangSouthPlan.js';

const both=[-1,1],W='#ffffff',white='#eeebe2',porcelain='#d8d7cc',mid='#969697',black='#24262c',steel='#60676b',bronze='#5e4336',clay='#9c5040',brick='#7b3731',red='#bb2331',cream='#ecddc0';
const ctx=o=>planar(o.x,o.z,-o.a);
function floor(o,x,z,w,d,y,c,m='base',tile=0){const p=move(o,x,z);plane(p.x,y,p.z,w,d,c,m,tile,p.a)}
function wall(o,x,y,z,w,h,c,m,u=1,v=1,rot=0){
 const p=move(o,x,z,rot);face(p.x,y,p.z,w,h,c,m,-p.a,u,v)
}
function panel(o,x,y,z,w,h,d,c,m='fine',tile=0,bottom=false){
 const {P}=ctx(o),p=(i,j,k)=>P(x+i*w/2,y+j*h/2,z+k*d/2);
 const draw=(pts,W,H)=>quad(pts,c,m,tile?[0,0,W/tile,0,W/tile,H/tile,0,H/tile]:undefined);
 for(const s of both){
  draw([p(-s,-1,s),p(s,-1,s),p(s,1,s),p(-s,1,s)],w,h);
  draw([p(s,-1,s),p(s,-1,-s),p(s,1,-s),p(s,1,s)],d,h);
 }
 draw([p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)],w,d);
 if(bottom)draw([p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)],w,d)
}
function line(o,x,z,X,Z,w,y,c,m='base'){
 const l=move(o,x,z),r=move(o,X,Z);strip(l.x,l.z,r.x,r.z,w,c,m,y)
}
export function paint(){
 if(mats.nxsTile)return;
 const R=seeded(674028);
 const make=(id,w,h,fn,opts={})=>material(id,canvas(w,h,(g,w,h)=>{
  const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const grad=(y,h,...col)=>{const q=g.createLinearGradient(0,y,0,y+h);col.forEach((c,i)=>q.addColorStop(i/(col.length-1),c));return q};
  fn(r,grad,g,w,h);grain(g,w,h,7,R)
 },true),opts);
 make('nxsFan',128,88,(r,grad,g,w,h)=>{
  r(0,0,w,h,'#d9d4c9');r(4,4,80,80,'#b6b1a6');
  g.beginPath();g.arc(44,44,37,0,TAU);g.fillStyle='#515252';g.fill();
  for(let j=0;j<3;j++){g.save();g.translate(44,44);g.rotate(j*TAU/3);g.beginPath();g.ellipse(17,4,17,10,.45,0,TAU);g.fillStyle='#7a7770';g.fill();g.restore()}
  for(let j=6;j<39;j+=3.5){g.beginPath();g.arc(44,44,j,0,TAU);g.strokeStyle='#cccac2';g.lineWidth=1;g.stroke()}
  r(89,8,34,13,'#bdbcb4');r(96,10,19,5,'#7b6761');r(89,32,1.1,45,'#a09a8e')
 });
 make('nxsTile',256,256,(r,grad,g,w,h)=>{
  r(0,0,w,h,'#d0cdc8');
  for(let j=0;j<8;j++)for(let i=0;i<4;i++){
   const x=64*i,y=32*j,v=235+Math.floor(R()*17);
   r(x+.54,y+.61,62.84,30.88,'rgb('+v+','+(v-1)+','+(v-3)+')');r(x+.67,y+.73,62,.69,'#fffefa');r(x+1,y+30.5,62,.9,'#bbb8b332')
  }
  for(let i=0;i<26;i++)r(R()*257,R()*244,.9+R()*2,R()*42,'#52463a11')
 });
 make('nxsGold',256,256,(r,grad,g,w,h)=>{
  r(0,0,w,h,'#ece0c5');
  for(let j=0;j<24;j++)for(let i=-1;i<7;i++){
   const x=44*i+(j%2)*22,y=j*h/24,k=R();
   r(x+.75,y+.74,42.8,h/24-1.41,k>.63?'#d8ad62':k>.33?'#dfb369':'#dbae62');
   r(x+.8,y+.9,41.6,.82,'#f4c17c')
  }
 });
 make('nxsShutter',384,256,(r,grad,g,w,h)=>{
  r(0,0,w,h,grad(0,h,'#565556','#a5a3a0','#b3b1ab','#a7a7a3','#8c8b84'));
  for(let y=1;y<256;y+=7.8){r(0,y,w,1.1,'#3b3e403a');r(0,y+1.25,w,1.06,'#f4eee146')}
  for(let i=0;i<100;i++)r(R()*380,R()*249,1+R()*3,.5+R()*13,'#49433b0e');
  for(let x of [0,380])r(x,0,4,h,'#494847');
  r(0,248,w,7,'#656765');r(172,238,41,5,'#676866')
 });
 nightPaint(make('nxsPane',512,512,(r,grad,g,w,h)=>{
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const x=w/3*i,y=128*j,k=(i+j*3)%4;
   r(x,y,171,128,'#35373c');
   r(x+4,y+4,162,117,grad(y,120,'#233541',['#6f899a','#536e7f','#547488','#7e928d'][k],['#495d68','#445964','#263c4c','#384240'][k],'#24363d'));
   r(x+5,y+41,159,3.1,'#30383d');r(x+6,y+44,158,1.74,'#96a3a5');
   r(x+1,y+122,169,4.71,'#1e2528');
   for(let a of [6,59,110,162]){
    r(x+a,y+3,3.4,117,'#2c363b');r(x+a+3.5,y+4,1.3,114,'#b1bac0')
   }
   if(R()<.63){
    const a=x+10+Math.floor(R()*3)*52,L=12+R()*33;
    r(a,y+47,L,72,R()<.65?'#dbc6a760':'#151b27b0');
    for(let t=0;t<L;t+=4.34)r(t+a,y+47,1.28,72,'#3e333920')
   }
   if(R()<.5)r(x+51,y+101,44,17,'#181a1c44');
   r(x+9,y+8,150,6,'#19212449')
  }
 },{shadow:false}),.48,true);
 nightPaint(make('nxsArc',256,384,(r,grad,g,w,h)=>{
  const opening=()=>{g.beginPath();g.moveTo(7,382);g.lineTo(7,128);g.arc(128,128,121,PI,TAU);g.lineTo(249,382);g.closePath()};
  g.save();opening();g.clip();r(0,0,w,h,grad(0,h,'#313436','#696860','#424c50','#777461','#292821','#35302a'));
  for(let s of both){
   g.save();g.translate(s===1?0:256,0);g.scale(s,1);
   g.beginPath();g.moveTo(3,197);g.lineTo(99,197);g.quadraticCurveTo(76,274,31,327);g.lineTo(54,384);g.lineTo(0,384);g.fillStyle='#b2aa8c';g.fill();
   for(let x=10;x<106;x+=8){g.strokeStyle='#5d564784';g.lineWidth=2;g.beginPath();g.moveTo(x,197);g.lineTo(25,329);g.stroke()}
   g.restore()
  }
  for(let x of [6,65,126,189,245])r(x,100,3.2,283,'#9a9a89');
  r(5,129,247,4,'#beb8a8');r(5,193,247,9,'#252322');r(5,362,w,19,'#342d2d');
  g.restore();opening();g.strokeStyle='#faead1';g.lineWidth=10;g.stroke()
 },{shadow:false,alphaTest:.18}),.54,true);
 nightPaint(make('nxsDoor',384,256,(r,grad,g,w,h)=>{
  r(0,0,w,h,grad(0,h,'#191b20','#26333b','#455664','#233640','#161f25'));
  for(let x=0;x<384;x+=96){
   r(x+2,14,91,226,x%3?'#4f899b25':'#24303936');
   r(x+17,41,29,163,'#5b859445');r(x+51,69,3,175,'#bfe5ed22');
   r(x+1,1,4,253,'#292929');r(x+5,1,2,252,'#99978d');r(x+8,171,82,6,'#a63e35');
   for(let i=0;i<4;i++)r(x+8+R()*72,198,3+R()*18,13+R()*18,'#0d151951')
  }
  for(let x of [174,209]){r(x,118,3,66,'#cabca9');r(x+1.86,118,1,66,'#fcf5de')}
  r(378,0,6,h,'#353732');r(0,32,w,4,'#282826');r(0,36,w,1.6,'#a7a392');r(0,248,w,8,'#423e38')
 },{shadow:false}),.53,true);
 // Three levels per repeat. Tapered shadow reveals, asymmetric slot windows
 // and a deep central stack preserve the very vertical profiles at a distance.
 nightPaint(make('nxsFlats',320,480,(r,grad,g,w,h)=>{
  for(let i=0;i<3;i++){
   let y=i*160;
   r(0,y,320,160,'#59483d');r(7,y+3,306,149,'#322e2d');
   r(18,y+8,284,127,grad(y+8,127,'#171e27',['#5e707e','#344756','#485666'][i],'#283341','#161d25'));
   for(let x of [17,64,151,236,296]){
    r(x,y+6,6,131,'#27292b');r(x+6,y+8,2,125,'#9c9891')
   }
   r(15,y+45,286,5,'#282629');r(15,y+48,287,1.6,'#9099a2');
   const a=i===0?70:i===1?161:247;r(a,y+52,i===2?42:71,81,['#e6d8bd42','#b9bece24','#f2dda852'][i]);
   r(0,y+84,320,5,'#191d24');r(1,y+89,319,1.5,'#989d9b');r(13,y+86,292,52,'#15202c44');
   for(let j=2;j<318;j+=12.4)r(j,y+89,2.36,47,'#1a2028');
   r(0,y+133,320,9,'#493c35');r(1,y+142,318,7,'#ad9380');r(1,y+150,318,9,'#4f403b')
  }
 },{shadow:false}),.51,true);
 make('nxsDeck',512,512,(r,grad,g,w,h)=>{
  r(0,0,w,h,'#d9d6cf');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=128*i,y=128*j;
   r(x+.76,y+.76,127,127,'rgba(83,70,61,'+(.04*R()+.009)+')');
   r(x,y,128,.84,'#877e7475');r(x,y,.83,128,'#877e7471');
   for(let n=0;n<68;n++)r(x+R()*126,y+R()*126,.41+R()*1.56,R()*2.37,'#4947471c')
  }
  for(let i=0;i<22;i++){g.beginPath();g.ellipse(R()*w,R()*h,3+R()*13,2+R()*6,R()*PI,0,TAU);g.fillStyle='#332e2c08';g.fill()}
 });
 nightPaint(atlas('nxsText',[2,5,640,94],['香格里拉','早 点  快 餐  小 炒','珍寶坊 · 圣坊','中国石化   SINOPEC','凤凰城','淼','天然泉水','江苏省珍丰集团食品公司','92  汽油','5'],(g,w,h,t,i)=>{
  g.fillStyle=[red,'#f3cc58','#f2be5b',W,'#963532','#172837','#142736','#c6ad74',W,red][i];
  g.font='bold '+(i===5||i===9?86:i===0?78:65)+'px '+(i===2?'KaiTi,':'')+F;
  g.fillText(t,w*.5,h*.542,w*.953)
 },{alphaTest:.32}),.42);
 nightPaint(atlas('nxsFlag',[1,1,116,512],['凤凰城'],(g,w,h,t)=>{
  g.fillStyle='#f5dfb7';g.font='bold 72px KaiTi,'+F;
  for(let j=0;j<t.length;j++)g.fillText(t[j],w*.5,172+j*83);
  for(let j=0;j<2;j++){g.fillRect(13,81+6*j,90,2);g.fillRect(13,397-6*j,90,2)}
  g.beginPath();g.arc(w/2,115,12,0,TAU);g.strokeStyle='#ebcf91';g.lineWidth=3;g.stroke()
 },{alphaTest:.25}),.37);
 nightPaint(atlas('nxsPump',[3,1,212,496],['fuel','sign','gas'],(g,w,h,t,j)=>{
  const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const text=(n,x,y,H,c)=>{g.fillStyle=c;g.font='bold '+H+'px '+F;g.fillText(n,x,y,w*.933)};
  r(0,0,w,h,'#f5f3eb');
  if(j===1){
   g.beginPath();g.arc(106,61,45,0,TAU);g.strokeStyle='#33302f';g.lineWidth=5;g.stroke();text('SINOPEC',106,62,29,'#93272b');text('中国石化',106,131,28,'#272230');
   for(let i=0;i<4;i++){r(4,154+i*53,w-8,51,red);text(['92   汽油','95   汽油','98   汽油','柴 油'][i],105,180+i*53,28,white)}
   for(let i=0;i<4;i++){r(17+i*47,388,37,39,['#345473','#d58e39','#518471','#42647c'][i]);r(24+i*47,394,23,24,'#dddccf')}
   r(0,448,212,3,'#b8b7b2');text('SINOPEC',106,471,19,steel)
  }else{
   r(2,1,208,69,j?'#3a7661':'#33816c');text(j?'95  汽油':'92  汽油',106,34,29,white);
   r(4,82,204,269,'#283338');r(20,93,172,193,'#e5e1d8');
   for(let i=0;i<3;i++){r(57,104+i*37,123,29,'#334246');r(27,110+i*37,23,9,'#988979')}
   for(let i=0;i<4;i++)for(let k=0;k<3;k++)r(73+i*18,224+17*k,14,13,k===2?'#758a84':'#4f616c');
   r(55,309,102,14,'#bcc7c0');r(10,378,w-20,41,'#ebe8e0');text('SINOPEC',106,398,26,red);r(0,478,w,18,'#615c57')
  }
 }),.69)
}
function board(q,d){
 const o={x:q.fx,z:q.fz,a:-q.angle},{B,A}=ctx(o);
 if(!d){
  B(0,q.y,-.145,q.w,q.height+.032,.266,q.bg,'fine',true);
  A(q.tint,q.number,0,q.y,0,q.w-.01,q.height)
 }else B(0,q.y+q.height/2+.011,-.063,q.w+.018,.029,.139,'#99958e')
}
function pitched(b,w,d,h,dy,c){
 const {P,B}=ctx(b);for(const s of both){
  quad([P(-s*w/2,h,s*d/2),P(s*w/2,h,s*d/2),P(s*w/2,h+dy,0),P(-s*w/2,h+dy,0)],c,'nxsTile',[0,0,w/2,0,w/2,d/4,0,d/4]);
  quad([P(s*(w/2-.19),h,s*d/2),P(s*(w/2-.19),h,-s*d/2),P(s*(w/2-.19),h+dy,0)],porcelain,'fine');
  B(0,h-.06,s*(d/2-.05),w,.19,.21,c)
 }B(0,h+dy,0,w,.14,.19,c)
}
function tower(b,d){
 const {B}=ctx(b),{W:w,D:t,h:H,f}=b,r=t/2,base=12.49,cap=H-1.99,h=cap-base,cy=(base+cap)/2;
 const honey=b.x<2400?'#e8bd76':b.hand<0?'#e4b572':'#eeca86',cocoa='#574036',dark='#3c302b',moss='#97785d';
 if(d){
  for(const s of both){
   for(let i=0;i<4;i++)B(0,.64+i*3.013,s*(r+.08),w+.12,.105,.22,'#725c4c');
   for(const u of [-.419,-.279,.279,.419]){
    wall(b,u*w,6.61,s*(r+.16),3.4,10.93,'#999499','nxsPane',1/3,1,s>0?0:PI)
   }
  }return
 }
 B(0,base/2,0,w+.35,base,t+.15,'#725d50');
 B(0,cy,0,w-.24,h,t-2.39,honey);
 B(0,base+.056,0,w+.63,.39,t+.46,cocoa);
 B(0,H-.93,0,w-.33,2.09,t-1.75,honey);
 for(const s of both){
  const rot=s>0?0:PI;
  wall(b,s*(w*.5-.087),cy,-.23,t*.22,h-.4,'#b8afa2','nxsFlats',1,(f-4)/3,-s*PI/2);
  for(const k of both)B(s*(w*.5-.049),cy,k*(r-1.69),.32,h,.55,cocoa);
  B(s*(w*.5-.071),cy,1.98,.29,h,.38,cocoa);
  for(const [u,v,sw,c] of [[0,-1.113,.193,'#59483e'],[-.286,-.744,.122,cocoa],[.286,-.744,.122,cocoa],[-.469,-.811,.047,cocoa],[.469,-.811,.047,cocoa]]){
   const x=w*u,z=s*(r+v);
   B(x,cy,z-s*.21,w*sw,h,.42,c);
   wall(b,x,cy,z+s*.024,w*sw-.17,h-.21,u?'#e8e4d9':'#aea8a3','nxsFlats',Math.abs(u)<.11?2:1,(f-4)/3,rot)
  }
  for(const k of both){
   for(const [u,pw,proj] of [[.16,.131,.26],[.393,.098,.44]]){
    const x=w*k*u;
    B(x,cy,s*(r-.73+proj*.5),pw*w,h,1.49+proj,honey);
    for(const edge of both)B(x+edge*k*(pw*w*.5-.117),cy,s*(r+.071+proj),.279,h,.3,edge===k?cocoa:dark);
    B(x,H-1.09,s*(r-.71+proj*.5),pw*w+.08,2.25,1.49+proj,honey);
    B(x,H-.13,s*(r-.71+proj*.5),pw*w+.83,.3,2.24+proj,dark,'fine',true);
   }
  }
 }
 for(const [y,c,th]of [[cap-7.12,cocoa,.31],[cap-6.77,moss,.17],[H-1.23,cocoa,.28],[H-.18,dark,.39]])B(0,y,0,w+.46,th,t+1.11,c,'fine',true);
 for(const k of both){B(k*w*.229,H+.82,0,w*.253,1.83,t*.53,moss);B(k*w*.229,H+1.74,0,w*.27,.32,t*.569,dark)}
}

// Projecting stair crystals are five flat panels, not decals on the wall.
// The two burgundy posts and open round gable follow the east head-on view.
function glassStair(b,u,r,d){
 const {P,B,L}=ctx(b),base=4.86,top=19.26;
 if(!d){
  for(const s of both){
   B(u+s*3.69,12.73,r+.252,.48,15.91,.6,brick);
   B(u+s*3.69,20.84,r+.252,.59,.31,.71,clay);
   B(u+s*3.45,19.72,r+.18,.61,.5,.24,porcelain)
  }
  B(u,19.458,r+.242,7.32,.315,.46,brick);
  B(u,base-.092,r+.553,3.33,.198,1.131,steel,'fine',true)
 }
 const n=5,pts=Array.from({length:n+1},(_,i)=>{const a=PI*(i/n-.5);return [u+1.63*Math.sin(a),r+.068+1.094*Math.cos(a)]});
 for(let j=0;j<n;j++){
  const [x,z]=pts[j],[X,Z]=pts[j+1];
  if(!d)quad([P(x,base,z),P(X,base,Z),P(X,top,Z),P(x,top,z)],'#88b7eb','nxsPane',[0,0,1/3,0,1/3,1.25,0,1.25]);
  if(d){
   L(x,base,z,x,top,z,.045,'#9fa29d');
   if(j===n-1)L(X,base,Z,X,top,Z,.045,steel);
   for(let l=0;l<=10;l++){const y=base+l*(top-base)/10;L(x,y,z+.015,X,y,Z+.015,.046,steel)}
  }else quad([P(u,top,r),P(x,top,z),P(X,top,Z)],steel,'fine')
 }
 for(let i=0;i<12&&!d;i++){
  const p=a=>[u+2.75*Math.cos(a*PI/12),19.49+1.52*Math.sin(a*PI/12)],a=p(i),e=p(i+1);
  quad([P(u,19.49,r+.154),P(...a,r+.154),P(...e,r+.154)],'#5982a0','fine');
  L(...a,r+.193,...e,r+.193,.09,brick)
 }
}
function trimArc(b,u,y,z,w,h,c){
 const {L,B}=ctx(b),pt=i=>[u+w*Math.cos(PI*i/8),y+h*Math.sin(PI*i/8),z];
 for(let i=0;i<8;i++)L(...pt(i),...pt(i+1),.054,c,'fine',4);
 B(u,y,z,2*w+.234,.108,.152,c);B(u,y+h,z,.174,.226,.151,c)
}
function sash(b,u,y,z,w,h,grille,ac,classic){
 const {B,F,L}=ctx(b),c=classic?'#e8decb':mid;
 B(u,y-h/2-.045,z+.111,w+.14,.083,.224,c,'fine',true);
 if(classic)trimArc(b,u,y+h/2+.047,z+.12,w*.494,.481,c);
 if(grille){
  for(const x of both)B(u+w*.497*x,y,z+.12,.04,h,.216,steel);
  for(let j=0;j<12;j++)B(u+w*(j/11-.5),y,z+.249,.027,h,.031,'#999b98');
  for(let m of [-.49,.22,.49])B(u,y+h*m,z+.249,w+.019,.047,.054,'#949896')
 }
 if(ac){
  const x=u+w*.5+.526,H=y-.437;
  B(x,H,z+.263,.852,.585,.452,'#c1bbb1','fine',true);
  F(x,H,z+.5,.823,.54,white,'nxsFan');
  L(x-.413,H+.117,z+.36,x-.561,H+.29,z+.34,.038,steel);
  L(x-.56,H+.29,z+.34,x-.65,H+.93,z+.02,.038,steel)
 }
}
function houses(b,d){
 const {P,B,L,A}=ctx(b),{type:k,W:w,D:t,h}=b,r=t*.5,g=k==='gallery',acl=k==='inn',tt=k==='tea';
 if(g){
  for(let s of both)glassStair(b,s*w*.2931,r,d);
  if(!d){
   B(0,3.335,r+.153,w,.287,.244,'#74342b');
   B(0,19.19,r+.149,w+.241,.35,.42,clay);
   B(0,19.03,r+.239,w+.3,.073,.412,porcelain);
   const j=w/14;
   B(-3.51*j,3.97,r+.231,j-.017,1.52,.42,'#93223a');A('nxsText',2,-3.51*j,4.02,r+.455,j*.917,.77);
   B(-w/2-.079,3.969,r-.642,.21,1.511,1.227,'#a62021');
   const q=move(b,-w/2-.19,r-.642,-PI/2);
   ctx(q).A('nxsText',1,0,3.98,0,1.19,.776)
  }
 }
 const n=g?14:tt?10:12;
 if(!d){
  for(let i=0;i<=n;i++){
   const u=(i-n/2)*w/n;
   B(u,acl?1.945:1.65,r+.086,acl?.436:g?.127:.19,acl?3.87:3.28,acl?.396:.22,acl?'#443b35':g?'#b79185':'#ae9b88');
   if(acl){
    B(u,3.813,r+.117,.534,.19,.43,white);
    B(u,.273,r+.122,.551,.49,.462,'#51433c')
   }
  }
  return
 }
 for(let j=0;j<n;j++){
  const u=(j+.5-n/2)*w/n;
  if(g&&Math.abs(Math.abs(u)-w*.2931)<1.67)continue;
  if(tt&&j>=7){sash(b,u,5.84,r,3.21,1.76,true,false,false);continue}
  const high=g?5:tt?3:4;
  for(let m=0;m<high;m++){
   const y=acl?9.34+m*3.093:(g?5.98:5.84)+(g?2.969:3.18)*m;
   if(acl){sash(b,u,y,r,2.15,1.92,false,false,true);continue}
   const metal=g?m<3&&(j+m*5)%3===1:((j*m+1)%4<2||j<2);
   sash(b,u,y,r,g?2.51:3.21,1.76,metal,(g?j<13&&(j*4+5*m)%7===0:((m+j*2)%3===1)),tt)
  }
 }
 if(!acl)for(let j=0;j<3;j++){
  let Y=g?4.88+.072*j:4.55+.048*j,prev=null;
  for(let i=0;i<=n;i++){
   const pt=[(i-n/2)*w/n,Y+(i%3===2?.087:0),r+.108];
   if(prev)L(...prev,...pt,.013,black,'fine',4);
   prev=pt
  }
 }
 for(let s of both){
  const x=s*(w/2-.335);
  L(x,.11,r+.105,x,tt&&s>0?7.6:h-1.22,r+.105,.062,steel,'fine',6)
 }
 if(tt||g){
  B(0,.115,r+.328,w+.19,.188,.671,'#ada69c');
  B(0,.057,r+.793,w+.216,.106,.313,'#bfb6aa')
 }
}
function inn(b,d){
 const {B,A,L,P}=ctx(b),{W:w,D:t,h}=b,r=t/2;
 if(d){
  for(let x of [-5.179,5.179]){
   B(x,2.17,r+.594,.426,4.32,.52,bronze);
   B(x,.213,r+.594,.514,.404,.634,'#604944')
  }
  for(const s of both)for(let j=0;j<3;j++){
   const u=s*(w/2-1.941),y=9.25+3.11*j,z=r+.131;
   for(let i=0;i<16;i++){
    const V=(a,r)=>P(u+r*Math.cos(a*TAU/16),y+r*Math.sin(a*TAU/16),z);
    quad([V(i,.88),V(i+1,.88),V(i+1,.578),V(i,.578)],cream,'fine');
    if(i%2===0)L(u,y,z,...[u+.62*Math.cos(i*TAU/16),y+.62*Math.sin(i*TAU/16),z],.054,white)
   }
  }return
 }
 for(const s of both){
  const x=s*(w*.5-1.96);
  B(x,3.573,r+.106,3.63,7.169,.19,'#3e454a');
  wall(b,x,3.61,r+.246,3.52,7,'#9e9986','nxsPane',1,1);
  for(const off of [-1.88,1.88])B(x+off,14.452,r+.115,.22,14.03,.37,cream);
  for(const y of [7.22,16.873,20.51])B(x,y,r+.175,4.31,.211,.65,cream);
  B(x,21.103,r+.055,4.16,.63,.49,cream);
  for(const k of both)L(x+2.12*k,21.42,r+.28,x,22.42,r+.28,.137,cream);
  for(const x of [2.38,6.967]){
   B(x*s,13.576,r+.299,.452,12.46,.534,white);
   for(const y of [7.547,19.673])B(x*s,y,r+.381,.691,.436,.73,white)
  }
 }
 for(const [y,h,c]of [[7.12,.144,cream],[7.35,.17,white],[19.91,.151,white],[21.39,.227,cream]])B(0,y,r+.109,w+.21,h,.412,c);
 for(const [y,h,c]of [[3.946,.11,'#947057'],[5.82,.131,'#735139'],[6.06,.084,'#c9955f']])B(0,y,r+.96,13.84,h,2.24,c,'fine',true);
 B(0,20.371,r+.351,15.47,.661,.89,cream);
 for(const k of both){
  const a=P(k*7.89,20.829,r+.39),c=P(0,22.93,r+.39),m=P(0,20.829,r+.39);
  quad(k<0?[a,m,c]:[m,a,c],'#d4a15a','fine');L(k*8,20.81,r+.47,0,23.02,r+.47,.18,cream)
 }
 A('nxsText',0,0,21.22,r+.488,6.18,1.075);
 for(let j=0;j<6;j++)B((j-2.5)*2.09,.147,r+.82,2.064,.29,1.56,'#7c7365')
}
function works(b,d){
 const {B,A,L}=ctx(b),r=b.D/2,w=b.W;
 if(b.type==='water'){
  if(!d){
   for(const s of both){
    B(6.14*s,4.22,r+.207,1.76,8.411,.324,'#294658');
    B(7.17*s,4.28,r+.31,.388,8.606,.511,'#d3d1c9');
    B(5.11*s,5.44,r+.44,.44,7.83,.932,porcelain);
    B(s*4.201,2.092,r+.86,.518,4.167,1.61,'#d4d1c9');
    for(const n of [-1,1])L(s*11.86+n*.623,4.22,r+.16,s*11.86+n*1.856,6.715,r+.16,.078,'#c9c9c0')
   }
   B(0,6.91,r+.37,9.924,4.71,.64,'#80655b');
   B(0,9.27,r+.451,10.71,.46,.987,porcelain,'fine',true);
   B(0,4.29,r+.991,10.47,.387,2.21,porcelain,'fine',true);
   for(const y of [6.068,7.67])A('nxsText',5,.05,y,r+.716,8.44,1.461);
   A('nxsText',6,3.12,5.96,r+.72,4.47,.65)
  }else{
   for(const x of [-5.11,5.11])for(let y=3.63;y<9.17;y+=.815)B(x,y,r+.912,.446,.012,.018,steel);
   for(let j=0;j<15;j++)B(0,4.94+j*.277,r+.701,9.674,.008,.02,'#543f3a')
  }
 }else if(b.type==='gateOffice'&&!d){
  const p=move(b,-w*.5+.07,r+.038);post(p.x,p.z,.016,6.142,.83,'#dddcd5','fine',14);
  oval(p.x,6.171,p.z,.837,.837,white,'fine',16);
  B(.116,4.41,r+.076,w+.16,1.491,.329,'#7a6951')
 }else if(b.type==='sales'&&!d){
  B(0,4.426,r+.129,w+.109,.265,.381,porcelain);B(0,7.83,r+.086,w+.43,.261,.412,white);
  for(let i=0;i<=9;i++)B(w*(i/9-.5),4,r+.188,.392,7.964,.382,porcelain);
  const bay=w/9;
  for(let i=0;i<9;i++){
   const x=(i-4)*bay;
   wall(b,x,6.102,r+.063,bay*.671,2.087,'#a49588','nxsPane',1/3,.25);
   B(x,5.028,r+.142,bay*.722,.129,.31,'#d2c0a0');
   wall(b,x,2.036,r+.044,bay-.551,3.682,white,'nxsDoor');
   if(Math.abs(i-4)>0){
    const {P}=ctx(b);
    for(const side of both){
     const edge=x+side*(bay*.5-.298),p=(f,y)=>P(edge-side*f,y,r+.071);
     const pts=[p(0,.296),p(0,3.742),p(1.141,3.742),p(.381,.918)];
     quad(side<0?pts.reverse():pts,'#cabfa7','shadeCloth')
    }
   }
  }
  B(0,4.14,r+.863,8.819,.184,1.736,bronze,'fine',true);
  for(const s of both){
   B(3.956*s,2.058,r+1.509,.218,4.083,.218,'#baad92');
   const p=move(b,s*2.78,r+1.119);
   post(p.x,p.z,3.237,.532,.326,'#a22e22','fine',9);
   post(p.x,p.z,3.124,.134,.192,'#cd9344','litDecor',8);
   post(p.x,p.z,3.762,.316,.094,bronze,'fine',7)
  }
  for(let i=-3;i<=3;i++)B(i*2.21,8.84,r-.31,.074,1.72,.13,steel);
  A('nxsText',4,0,9.226,r-.078,10.6,1.729);
  for(let j=0;j<3;j++)B(0,.091+j*.104,r+1.16-j*.317,15.8-j*.442,.176,2.53-j*.639,'#b7ab9a')
 }
}

function base(b,d){
 const {B}=ctx(b),{type:k,W:w,D:t,h}=b,r=t/2;
 if(k==='tower')return tower(b,d);
 if(['inn','tea','gallery'].includes(k))houses(b,d);
 if(k==='inn')inn(b,d);
 if(['water','gateOffice','sales'].includes(k))works(b,d);
 if(d)return;
 const low=k==='shed',acl=k==='inn',g=k==='gallery',tt=k==='tea',glass=k==='water'||k==='sales';
 const top=h-(low?.84:g||k==='sales'?1.16:.26);
 if(tt){
  panel(b,-w*.15,top*.5,0,w*.7,top,t,'#d8c8a8','nxsTile',3.38);
  panel(b,w*.35,3.82,0,w*.3,7.64,t,'#d0c0a3','nxsTile',3.38);
  B(w*.35,7.718,0,w*.302,.223,t+.227,cream);
  for(let j=0;j<32;j++)B(w*.206+j*.462,8.071,r-.049,.085,.634,.102,porcelain);
  B(w*.35,8.417,r-.052,w*.301,.103,.188,cream)
 }else panel(b,0,top*.5,0,w,top,t,acl?W:tt?'#d8c8a8':g?'#eee8e1':low?'#d3d3c8':glass?'#efe8da':'#f2f0eb',acl?'nxsGold':'nxsTile',acl?2.6:3.38);
 if(g||low||k==='sales')pitched(b,w+.48,t+.52,top+.023,h-top,g||!low?clay:b.paint);
 else B(tt?-w*.15:0,h-.177,0,w*(tt?.7:1)+.32,.384,t+.3,k==='kiosk'?'#5181a2':porcelain);
 if(low){
  wall(b,0,top*.67,r+.042,w-.86,1.46,'#b1b9b9','nxsPane',Math.max(1,Math.round(w/8))/3,.25);
  const k=Math.min(w-.8,3.46);wall(b,0,top*.251,r+.067,k,top*.5,white,'nxsShutter');return
 }
 if(k==='sales')return;
 const n=g?14:tt?10:acl?12:glass?7:Math.max(1,Math.round(w/4.93));
 for(let j=0;j<n;j++){
  const u=(j+.5-n/2)*w/n,shut=g&&[0,1,3,8,9,11,12,13].includes(j)||tt&&[2,6,9].includes(j)||k==='garage'&&j===1;
  const a=acl?6.88:glass?4.11:g?3.17:Math.min(h-.52,3.15);
  wall(b,u,a*.5+.09,r+.041,w/n-.24,a,shut?'#e4e1df':W,acl?'nxsArc':shut?'nxsShutter':'nxsDoor');
  B(u,.117,r+.048,w/n-.12,.2,.31,steel);
  if(g||tt){
   for(let m=0;m<(g?5:tt&&j>=7?1:3);m++){
    let y=(g?5.98:5.84)+(g?2.969:3.18)*m;
    wall(b,u,y,r+.027,w/n*.647,1.76,g?'#aac5b8':'#c2b8ac','nxsPane',1/3,.25);
   }
  }
 }
 if(acl){
  // A brass-framed doorway under the actual copper canopy.
  B(0,2.012,r+.195,7.31,3.824,.248,'#3d2b21');
  wall(b,0,2.083,r+.327,6.957,3.471,'#bac6cd','nxsDoor');
  for(const edge of both){
   B(edge*1.758,2.054,r+.363,.119,3.581,.079,'#af9066');
   B(edge*3.504,2.054,r+.383,.148,3.581,.112,'#966e4b');
   B(edge*.242,1.577,r+.421,.051,.814,.078,'#c8ae78');
   B(edge*3.21,3.395,r+1.262,.442,.62,.443,'#fff0c4','litDecor',true)
  }
  B(0,4.94,r+.85,13.42,1.98,1.884,'#3b2824','fine',true);
  for(let j=0;j<12;j++)for(let m=0;m<4;m++)wall(b,(j+.5-6)*w/12,9.34+m*3.093,r+.036,2.15,1.92,'#d2cfc3','nxsPane',1/3,.25);
 }
 if(glass)wall(b,0,5.71,r+.034,w-1.64,2.017,W,'nxsPane',Math.round(w/4.5)/3,.25);
 if(g||tt||acl){
  for(const s of both){
   if(acl)for(let j=0;j<5;j++)B(s*(w/2+.036),6.881+j*3.09,0,.14,.094,t+.064,cream);
   const H=tt&&s>0?7.6:top;
   wall(b,s*(w*.5+.03),H*.582,0,Math.min(4.27,t*.39),H*.685,porcelain,'nxsPane',.666,tt&&s>0?.5:1,-s*PI/2);
   B(w*.498*s,H/2,r-.08,.139,H,.24,white)
  }
  wall(b,tt?-w*.15:0,h*.561,-r-.035,w*(tt?.7:1)-.9,h*.74,porcelain,'nxsPane',Math.round(w/4)/3,1,PI);
  if(tt)wall(b,w*.35,4.46,-r-.035,w*.3-.9,3.74,porcelain,'nxsPane',1,.5,PI);
 }
}
function fuel(d){
 const {B,A}=ctx(station);
 if(d)return;
 B(0,6.775,0,27.64,1.221,24.47,red,'fine',true);
 B(0,7.421,0,27.89,.125,24.66,white);
 B(0,6.141,0,27.51,.087,24.32,white,'fine',true);
 for(const s of both){
  A('nxsText',3,s*13.843,6.79,-s*4.95,8.48,1.067,s*PI/2);
  for(const t of both)B(s*7.19,3.15,t*6.66,.83,6.3,.83,white);
  for(let z of [-6.66,6.66]){
   const x=s*7.19;
   B(x,.118,z,1.64,.23,5.37,'#a7acac');B(x,1.249,z+1.35,1.29,2.17,.721,'#e0e0dc');
   for(const q of both)A('nxsPump',s<0?0:2,x,1.302,z+1.35+q*.377,1.247,2.11,q===1?0:PI);
  }
 }
 floor(station,0,-.74,79.8,46.23,.039,'#d6d3cd','nxsDeck',13.6);
 const p=ctx(pylon);p.B(0,5.07,0,2.37,6.49,.52,white);
 for(const s of both){
  p.B(s*.87,.99,0,.23,2.02,.37,porcelain);p.A('nxsPump',1,0,5.07,s*.278,2.281,6.26,s>0?0:PI)
 }
}
function gate(o,w,h,c,d){
 const {B}=ctx(o);if(!d){
  for(const s of both)B((w/2-.19)*s,h*.5,0,.37,h,.34,c);
  B(0,h-.659,0,w,1.318,.324,c,'fine',true)
 }
}

// Service apron: shaded dispenser islands with individual hoses and corner
// guards. All tall pieces have ground-level blockers; the roof does not.
function hardware(d){
 const {B,L}=ctx(station);
 if(!d){
  floor(station,0,0,29.8,27.1,.051,'#b4b0aa','nxsDeck',11.69);
  for(let i=0;i<5;i++){
   const x=(i-2)*5.16;
   for(let j of [-1,0,1]){
    B(x,6.076,j*8.31,1.241,.063,.519,steel,'fine',true);
    B(x,6.03,j*8.31,1.132,.039,.417,'#eee2bd','litDecor',true)
   }
  }
  for(const s of both){
   B(0,7.369,12.249*s,27.71,.051,.114,'#d7433d');
   for(let j of [-1,1]){
    const x=s*7.19,z=j*6.66;
    for(let f of both){
     B(x,.77,z+f*.44,.941,1.53,.157,'#dad5c7');
     B(x,.49,z+f*2.39,1.321,.104,.112,'#ad2830');
     for(const edge of both)B(x+edge*.608,.35,z+f*2.39,.107,.494,.114,'#af3331')
    }
    B(x,1.421,z-1.376,.822,2.407,.715,'#f1f0eb');
    B(x,1.679,z-1.772,.72,.722,.067,'#375047');
    B(x,2.619,z-1.38,.902,.167,.814,'#41735d');
    B(x,2.486,z+1.35,1.613,.284,.977,'#3c815e');
    B(x,.508,z,1.099,.78,1.019,porcelain);
    B(x,2.089,z,.852,.118,.86,red);
    B(x,5.84,z,1.13,.46,1.13,'#d1cfc8');
    B(x,5.978,z,1.5,.213,1.5,white);
    for(const k of both)line(station,x+k*1.86,z-2.96,x+k*1.86,z+2.96,.098,.059,'#cfaf56');
   }
  }
  for(let j=-2;j<=2;j++){
   line(station,j*3.41-2.08,-11.622,j*3.41-2.08,-9.57,.073,.061,'#e8dec8');
   line(station,j*3.41-2.08,9.57,j*3.41-2.08,11.622,.073,.061,'#e8dec8')
  }
  return
 }
 for(const s of both){
  for(const j of both){
   const x=s*7.19,z=j*6.66;
   for(const k of both){
    const v=z+1.25;
    const hose=[[.61,2.31,0],[.91,2.179,0],[1.022,1.67,.07],[.988,.816,.155],[.858,.451,.2],[.748,.464,.23],[.719,.856,.282],[.698,1.67,.325]];
    for(let i=1;i<hose.length;i++){
     const point=([a,h,b])=>[x+k*a,h,v+b];L(...point(hose[i-1]),...point(hose[i]),.037,black)
    }
    L(x+k*.699,1.455,v+.28,x+k*.662,1.858,v+.35,.073,k>0?'#26654e':red);
    B(x+k*.671,1.62,v+.342,.081,.272,.081,'#262d30');
    B(x+k*.424,1.15,z,.038,1.67,.124,mid)
   }
  }
 }
 for(let j=-9;j<=9;j++)B(.033,6.079,j*1.224,27.26,.017,.026,'#969793')
}
function springRail(o,w,d){
 const {B,L,P}=ctx(o),n=Math.max(1,Math.round(w/4.34)),step=w/n;
 if(!d){
  B(0,.212,0,w,.377,.44,porcelain);
  for(let j=0;j<=n;j++){
   const x=-w/2+step*j;
   B(x,1.071,0,.643,2.142,.711,'#e0ddd2');
   B(x,2.2,0,.714,.153,.779,'#d4d1c7');
   const p=(s,h,v,r)=>P(x+s*r,h,v*r);
   for(let s of both){
    quad([p(-s,2.263,s,.36),p(s,2.263,s,.36),p(s,2.728,s,.562),p(-s,2.728,s,.562)],white,'fine');
    quad([p(s,2.263,s,.36),p(s,2.263,-s,.36),p(s,2.728,-s,.562),p(s,2.728,s,.562)],white,'fine')
   }
   B(x,2.766,0,1.17,.092,1.164,porcelain)
  }
  for(let y of [.527,1.83])B(0,y,0,w,.066,.067,'#747f82');
  const m=Math.round(w/.257);
  for(let j=0;j<m;j++)B((j+.5)*w/m-w*.5,1.266,0,.038,1.763,.048,'#758283')
 }else{
  for(let j=0;j<n;j++)B(-w/2+step*(j+.5),1.48,.072,step,.032,.045,steel)
 }
}
function retract(o,w,d,colour=steel){
 const {B,L}=ctx(o),n=Math.max(1,Math.round(w/.42)),span=w/n;
 if(!d){
  B(-w/2,1.035,0,.48,1.966,.54,colour);
  B(-w/2,1.736,.268,.367,.152,.031,'#927353');
  for(let i=0;i<=n;i++){
   const u=i*span-w/2;
   B(u,.91,0,.046,1.591,.297,colour);
   if(i%2===0)B(u,.163,0,.148,.228,.262,black);
   if(i<n){
    L(u,.237,.181,u+span,1.42,.181,.024,colour);
    L(u,1.42,.191,u+span,.237,.191,.024,colour)
   }
  }
  B(0,1.633,0,w,.053,.342,colour)
 }
}
function fuelscape(d){
 const o=nxS(2378.97,29.87),{B}=ctx(o);
 if(!d){
  floor(o,0,0,44.55,6.13,.051,'#76685a','plaza',9.74);
  for(const s of both){
   B(0,.113,s*3.06,44.72,.214,.173,mid);
   B(s*22.31,.106,0,.219,.206,6.09,mid)
  }
  const rr=seeded(8094);
  for(let i=0;i<22;i++){
   const x=(i-10.5)*1.939,h=.194+.279*rr();
   for(const s of both)panel(o,x,.129+h/2,s*2.18,1.978,h,1.473,i%2?'#c99577':'#b9bb8a','hedge',1.07)
  }
  for(let s of both){
   const f=move(o,s*22.31,2.56,s<0?PI/2:-PI/2),p=ctx(f);
   p.B(0,.49,0,.085,.967,.091,steel);p.B(0,.966,0,.827,.92,.116,red);
   p.B(0,1.568,0,.895,.828,.118,white);p.A('nxsText',9,0,1.581,.074,2.86,.746);
   p.B(0,.918,.077,.572,.093,.021,white);p.B(.209,1.009,.078,.096,.228,.022,white);
   p.A('nxsText',9,0,1.581,-.074,2.86,.746,PI);p.B(0,.912,-.074,.489,.083,.025,white)
  }
 }
}
function parkSide(d){
 // Shape only: the paved circle and planted edges are visible in the
 // overhead. No guessed statue, pavilion, gate inscription or building.
 const o=nxS(2571.15,40.09),{B}=ctx(o);
 if(!d){
  floor(o,0,0,29.32,40.67,.028,'#afbc89','hedge',4.7);
  floor(o,.1,-.18,3.26,40.18,.038,'#c0bbaa','plaza',5.79);
  floor(o,0,0,28.04,3.68,.04,'#c9c0ac','plaza',5.4);
  oval(o.x,.044,o.z,8.284,8.284,'#d7cdba','plaza',36,5.21);
  oval(o.x,.046,o.z,5.82,5.82,'#a6ae78','hedge',32,3.45);
  ring(o.x,.059,o.z,6.26,6.26,5.711,5.711,porcelain,'fine',0,TAU,40,2.79);
  for(let j=0;j<8;j++){
   const a=j*TAU/8+PI/8,p=move(o,Math.cos(a)*4.33,Math.sin(a)*4.33,a);
   panel(p,0,.268,0,1.08,.475,3.41,j%3?'#bdc982':'#cbac70','hedge',1.51)
  }
  for(let k of both)B(k*14.63,.075,0,.226,.164,40.421,mid)
 }
}
function salesCourt(d){
 const o=nxS(2529.3,25.39),{B,P,L}=ctx(o);
 if(!d){
  floor(o,0,-.61,53.4,19.41,.041,'#c7c3b6','nxsDeck',9.45);
  for(let j=0;j<6;j++)floor(o,.1,6.83-2.74*j,4.41,2.63,.047,j%2?'#dfd5c1':'#d1cabd','plaza',5.72);
  const walk=nxS(2440.43,67.18);
  floor(walk,0,0,10.52,85.31,.039,'#a6a4a0','nxsDeck',9.81);
  for(const k of both)floor(walk,k*6.07,0,1.58,85.26,.041,'#bebdb5','plaza',4.88);
  // Only the two walks traceable to the north entrance on the public map.
  // No street centreline or navigable link is invented within the estate.
  const cross={x:2444.78,z:2442.34,a:Math.PI-.024};
  floor(cross,0,0,186.76,5.7,.036,'#b8b6af','nxsDeck',9.53);
  for(const k of both)floor(cross,0,3.31*k,186.76,.93,.038,'#ccc9c0','plaza',3.73);
  for(let j=0;j<4;j++){
   const x=-17.03-j*2.78;line(o,x,-6.24,x,-.72,.079,.046,'#ece3c9');
   line(o,x,-6.24,x+2.86,-6.24,.087,.046,'#ece3c9')
  }
  for(let k of both){
   floor(o,k*13.47,1.31,10.31,12.44,.046,'#9aab72','hedge',3.22);
   panel(o,k*13.47,.397,6.87,10.57,.642,1.313,'#a27868','hedge',1.42);
   for(let j=0;j<3;j++){
    let u=k*(9.31+j*4.22);
    L(u,.073,5.06,u,6.092,5.06,.05,steel);
    const p=(x,y,z)=>P(u+x,y,5.06+z);
    quad([p(.061,1.312,.011),p(1.011,1.311,-.127),p(1.076,5.857,.135),p(.076,5.88,0)],'#c8312b','shadeCloth');
    for(let m=0;m<2;m++)B(u+.521,5.3+m*.173,5.217,.713,.031,.016,'#ffdeb4');
    ctx(o).A('nxsFlag',0,u+.555,3.488,5.199,.794,4.057)
   }
  }
 }
}
function perimeter(o,w,d){
 if(d)return;const {B}=ctx(o);
 B(0,1.108,0,w,2.201,.323,porcelain);B(0,2.25,0,w+.027,.118,.471,mid);
 for(let i=-w*.5+.7;i<w*.5;i+=5.63)B(i,1.12,0,.247,2.29,.459,'#c7c4bb')
}
function industrial(d){
 if(d)return;
 const o=nxS(2192.74,26.85),{B,A}=ctx(o);
 B(0,.84,0,18.55,1.631,.677,'#70534a');B(0,1.696,0,18.692,.077,.747,'#5e4842');
 A('nxsText',7,0,1.055,.356,14.1,.724)
}

function footsteps(b){
 // Walk from the apron onto the real raised thresholds. Interpolate between
 // each visible nose so the camera need not step up by 20–30 cm in one frame.
 const c=Math.cos(b.a),s=Math.sin(b.a),raw=b.type;
 const profile=raw==='inn'?[6.23,1.601,.294]:raw==='sales'?[7.617,2.427,.386]:raw==='tea'||raw==='gallery'?[b.W/2,.951,.204]:null;
 if(!profile)return;
 const [w,d,h]=profile,o=move(b,0,b.D/2+d*.5),bounds=rect(o,2*w,d,h);
 slope(o.x,o.z,bounds.w+.48,bounds.d+.48,(x,z)=>{
  const dx=x-b.x,dz=z-b.z,along=Math.abs(dx*c+dz*s),v=-dx*s+dz*c-b.D/2;
  if(along>w+.197||v<-.21||v>d+.17)return 0;
  const edge=Math.max(0,Math.min(1,(w+.192-along)/.31)),blend=Math.max(0,Math.min(1,(d+.16-v)/(raw==='inn'?.612:d+.03)));
  return h*blend*edge
 })
}
function extras(put,solid){
 // On the north edge of the service apron the hedge is interrupted by two
 // full-width entrances. Keep both islands and the pumps out of the throat.
 put(station,hardware);put(station,fuelscape);put(nxS(2567,42),parkSide);put(nxS(2528,32),salesCourt);
 const fence=(o,len,fn=perimeter,h=2.31)=>{put(o,d=>fn(o,len,d));solid(o,len,.376,h)};
 for(const [x,len]of [[2306.21,13.53],[2327.37,5.97]])fence(nxS(x,27.65),len,springRail,2.7);
 for(const [x,len]of [[2313.79,1.54],[2323.82,1.48]])fence(nxS(x,27.65),len,retract,1.68);
 fence(nxS(2299.67,47.04,PI/2),38.7);
 const plate=nxS(2192.74,26.85);put(plate,industrial);solid(plate,18.55,.68,1.73);
 fence(nxS(2208.65,26.92),12.83,springRail,2.63);
 fence(nxS(2181.14,26.85),3.84,retract,1.65);
 fence(nxS(2166.33,27.53),4.36,retract,1.65);
 fence(nxS(2424.29,50.77,PI/2),43.06);
 fence(nxS(2428.71,28.89),8.19);
 // Back boundary and end returns, not a solid wall across the north drive.
 fence(nxS(2402.17,73.31),42.21);fence(nxS(2362.03,73.31),37.23);
 fence(nxS(2342.08,59.84,PI/2),26.69);
 const random=seeded(78123),disc=(p,r)=>register('trees',{x:p.x,z:p.z,r},p.x,p.z,r+1.8,r+1.8);
 const tree=(o,h,w,kind='street')=>{
  const {x,z}=o;if(wet(x,z,.5)||onRoad(x,z,.25)||siteAt(x,z,.2))return;
  const c=bin(x,z);
  if(c.buildings.some(p=>Math.abs(x-p.x)<p.w/2+.36&&Math.abs(z-p.z)<p.d/2+.36)||c.trees.some(q=>(q.x-x)**2+(q.z-z)**2<2.64**2))return;
  const a=random()*PI,col=['#b9c887','#adb884','#aec186','#aabd87'][Math.floor(random()*4)];
  disc(o,.124);put(o,d=>{if(!d)livingTree(x,z,h,w,a,col,kind,kind==='street'?pavementHeight(x,z):.052,false,kind==='street'?o.a:null)})
 };
 // South footway trees from the repeated forward views: large gaps before
 // the roll-up shops, across the drive and the two service station aprons.
 for(const x of [2111.04,2135.08,2156.77,2187.34,2205.34,2229.16,2302.84,2311.31,2329.49,2361.28,2370.23,2386.4,2396.09,2426.3,2451.14,2460.52]){
  tree(nxS(x,23.94),5.16+random()*1.67,1.43+random()*.67)
 }
 for(const [x,v]of [[2365.11,29.89],[2394.6,29.65],[2464.82,27.31],[2483.22,26.63],[2503.08,29.88],[2520.12,27.17],[2536.92,27.53],[2547.43,26.13],[2557.77,23.11],[2582.67,38.24],[2575.87,58.82],[2563.81,54.6],[2579.18,27.12]])tree(nxS(x,v),5.033+random()*1.81,2.057+random()*.354,'park');
 for(let j=0;j<9;j++)tree(nxS(2572.08+random()*7.75,70.44+j*8.14),6.36+random()*2.45,2.41+random(),j%2?'back':'park');
 for(let j=0;j<5;j++)tree(nxS(2453.61+j*7.14,34.89+random()*1.99),4.81+random()*2.4,1.72+random()*.49,'park');
 for(const [x,v,theta,id] of [
  [2008.78,34.72,.04,11],[2012.02,34.96,.04,6],[2024.54,33.76,3.072,0],[2037.37,26.55,3.131,0],
  [2049.43,26.93,.065,5],[2053.04,26.79,3.177,7],[2056.03,26.8,.031,2],[2060.01,27.13,.064,0],[2082.11,27.14,3.112,7],[2085.04,26.83,.081,8],[2088.37,26.98,.048,5],
  [2188.11,35.33,.067,5],[2207.16,36.91,.071,4],[2226.86,39.4,.035,5],[2227.2,45.41,3.038,6],
  [2305.96,42.3,.086,5],[2311.84,42.23,3.175,4],[2326.08,42.153,3.191,11],[2331.67,42.27,3.097,7],
  [2366.48,59.03,1.611,7],[2414.69,57.86,3.131,0],[2418.04,57.95,3.195,5],[2493.84,35.8,3.09,7],[2504.84,37.12,.126,5],[2553.01,29.11,3.13,2],[2549.84,29.26,3.122,0]
 ]){
  const p=nxS(x,v,theta);solid(p,1.91,4.46,1.54);
  put(p,d=>{if(!d)parked(p.x,p.z,-p.a,id,{street:x>=2345&&x<=2422?.039:x>2501&&v<34?.041:.02},false)})
 }
}
export function initNanxiangSouth(entry){
 const put=(o,fn)=>{const c=entry(o.x,o.z);(c.nanxiangSouth??=[]).push(fn)};
 const solid=(o,w,d,h)=>{const b=rect(o,w,d,h);register('buildings',b,o.x,o.z,b.w/2+2,b.d/2+2)};
 for(const b of nanxiangSouthBlocks){footsteps(b);put(b,d=>base(b,d))}
 for(const q of customFronts('nanxiangSouth'))put({x:q.fx,z:q.fz},k=>board(q,k));
 put(station,fuel);extras(put,solid);
 for(const s of both)for(const k of both)solid(move(station,s*7.19,k*6.66),1.64,5.37,2.17);
 solid(pylon,2.39,.55,8.26);
 for(const [p,w,h,c] of [[autoArch,9.22,5.62,black],[yardArch,8.42,5.21,red]]){
  put(p,d=>gate(p,w,h,c,d));for(const s of both)solid(move(p,s*(w*.5-.19),0),.37,.34,h)
 }
}
export function* drawNanxiangSouth(list,detail){
 paint();for(const fn of list){fn(detail);yield}
}
