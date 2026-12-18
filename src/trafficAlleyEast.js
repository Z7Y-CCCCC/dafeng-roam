// Huanghaidong Road, below the bridge crossing and west of Meilucheng.
// Local reconstruction from the 2022-12 road sequence and roof studies.
// No raster, ad telephone number, resident or inferred hospital POI shipped.
import {jiangongAxis as axis} from './trafficAlleyPlan.js';
import {PI,TAU,seeded} from './layout.js';
import {T,mats,material,canvas,grain,box,post,beam,face,plane,quad,shade,ao} from './gfx.js';
import {planar,scooter} from './streetLife.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {livingTree} from './foliage.js';
import {pavementHeight} from './kerbs.js';

const north=q=>planar(q.x,q.z-q.d/2,PI),south=q=>planar(q.x,q.z+q.d/2);
const east=q=>planar(q.x+q.w/2,q.z,PI/2),west=q=>planar(q.x-q.w/2,q.z,-PI/2);
const bright='#f9f8f2',cable='#302e2b',nickel='#9ea19d',blue='#263e6b',slate='#686d71',bone='#e1ded3',panel='xpWindow';
const boards='jgBoards';
const NS='国泰宾馆',small='烟酒商行',seven='7天优品酒店';
export function paints(){
 if(mats.jgBoards)return;
 const r=seeded(1244011);
 nightPaint(atlas(boards,[2,4,688,171],[NS,'金福缘菜馆','建工巷','国泰花园',small,NS,seven,'Flower Field'],(g,w,h,t,i)=>{
  if(i===0||i===1){
   g.fillStyle=i?'#522d30':blue;g.fillRect(0,0,w,h);
   for(let j=4;j<h;j+=10){g.fillStyle='#090d1652';g.fillRect(0,j,w,2.9);g.fillStyle='#ced2ee2e';g.fillRect(0,j+3,w,1.6)}
   g.font='bold '+(i?'95':'99')+'px '+F;
   g.shadowColor='#161628';g.shadowOffsetY=4;g.shadowOffsetX=2;g.shadowBlur=5;
   g.fillStyle='#dfddd1';
   for(let k=0;k<t.length;k++)g.fillText(t[k],w*.5+((k+.5)/t.length-.5)*w*(i?.847:.964),i?h*.538:h*.445);
   if(!i){g.font='bold 24px '+F;g.fillStyle=bone;g.fillText('客 房   餐 饮   停 车',w*.22,h*.881)}
  }else if(i===2){
   g.fillStyle='#f5f2e7';g.fillRect(0,0,w,h);g.fillStyle='#318763';g.fillRect(4,4,w-8,h*.68);
   g.fillStyle=bright;g.font='bold 76px '+F;g.fillText('建  工  巷',w*.51,h*.39);
   g.font='bold 41px '+F;g.fillText('北',w*.105,h*.39);g.fillText('南',w*.895,h*.39);
   g.fillStyle='#394149';g.font='bold 27px Arial';g.fillText('N         J I A N G O N G    X I A N G         S',w*.51,h*.86,w*.953)
  }else if(i===3){
   g.fillStyle='#ddceaf';g.fillRect(0,0,w,h);g.fillStyle='#8f6f3b';g.font='bold 92px '+F;
   for(let k=0;k<t.length;k++)g.fillText(t[k],(k+.5)*w/t.length,h*.527);
  }else if(i===7){
   g.fillStyle='#29262a';g.fillRect(0,0,w,h);g.fillStyle='#ebe5d6';g.font='italic 74px Georgia';g.fillText(t,w/2,h*.52)
  }else{
   g.fillStyle=i===6?'#b95036':blue;g.fillRect(0,0,w,h);
   g.font='bold 114px '+F;g.fillStyle=i===5?'#e1ac36':'#f1efde';g.fillText(t,w*.5,h*.538,w*.918)
  }
  grain(g,w,h,8,r)
 }),.677);
 nightPaint(atlas('jgUpright',[4,1,143,732],[seven,small,NS,'大徐通讯'],(g,w,h,t,i)=>{
  g.fillStyle=i===0?'#ac5237':'#233860';g.fillRect(0,0,w,h);
  g.font='bold 105px '+F;g.fillStyle=i===2?'#e6b345':'#f3efdf';
  g.shadowColor='#30272c';g.shadowOffsetX=3;g.shadowOffsetY=5;g.shadowBlur=3;
  for(let k=0;k<t.length;k++)g.fillText(t[k],w*.5,h*(.032+.937*(k+.5)/t.length),w*.87);
  grain(g,w,h,8,r)
 }),.537);
 nightPaint(atlas('jgSeven',[2,1,367,375],[0,1],(g,w,h,i)=>{
  g.fillStyle=i?'#f1eae1':'#ad4e33';g.beginPath();g.roundRect(2,2,w-4,h-4,32);g.fill();
  g.fillStyle=i?'#bb4534':'#e9e1d6';g.shadowColor='#48281f5c';g.shadowOffsetY=6;g.shadowOffsetX=3;
  g.font='italic 900 358px Arial';g.fillText('7',w*.47,h*.564,w*.825);grain(g,w,h,9,r)
 },{alphaTest:.346,side:T.FrontSide}),.736);
 // Redrawn printed hoardings. Keep them pale, sun-faded and unlit.
 atlas('jgPosters',[1,3,902,225],[
  ['创建文明城市','建设美好家园'],['创建文明典范城市','做文明有礼的大丰人'],['你我共建','文明城市']
 ],(g,w,h,row,i)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,i===1?'#3e90b9':'#86bdd2');sky.addColorStop(.55,'#d6e6df');sky.addColorStop(1,'#c1cdb5');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let j=0;j<71;j++){
   g.fillStyle=j%3?'#fff2':'#e2f1f481';g.beginPath();g.ellipse(r()*w,r()*h*.48,15+r()*51,1+r()*6,0,0,TAU);g.fill()
  }
  for(let k=0;k<3;k++){
   g.fillStyle=['#9cac72','#91ad5b','#699251'][k];g.beginPath();g.moveTo(-3,h);
   for(let j=0;j<=52;j++)g.lineTo(j*w/52,h*(.866+.035*k)+6*Math.sin(j*.427+k*2));
   g.lineTo(w,h);g.closePath();g.fill()
  }
  for(let j=0;j<174;j++){
   const x=r()*w,y=h*(.855+.139*r());g.fillStyle=j%2?'#93bb55':'#507e4f';g.fillRect(x,y,1.7,11);
   if(j%3===1){g.fillStyle=j%2?'#d9877c':'#f5d3a2';g.fillRect(x-1.7,y-4,4.3,4.2)}
  }
  g.fillStyle='#799fa762';for(let j=0;j<36;j++){const x=w*r(),H=5+r()*22;g.fillRect(x,h*.853-H,8+r()*31,H)}
  g.shadowColor='#e8e1cc';g.shadowOffsetY=1.8;g.fillStyle='#aa3e3f';g.font='bold '+(i===2?65:i===1?54:63)+'px '+F;
  if(i===2){g.translate(w*.5,h*.5);g.scale(2.32,.947);g.translate(-w*.5,-h*.5)}
  else if(!i){g.translate(w*.5,h*.5);g.scale(.94,1.21);g.translate(-w*.5,-h*.5)}
  if(!i)g.fillText(row.join('    '),w*.5,h*.493,w*.925);
  else row.forEach((t,j)=>g.fillText(t,w*.52,h*(.287+j*.334),w*.927));
  for(let j=0;j<57;j++){g.fillStyle='#ebe3cd17';g.fillRect(r()*w,0,1+r()*4,h)}
  grain(g,w,h,10,r)
 });
 material('jgWard',canvas(382,312,(g,w,h)=>{
  g.fillStyle='#d9d8d1';g.fillRect(0,0,w,h);
  for(let i=0;i<610;i++){
   const a=r()*w,b=i%2?r()*16:h-r()*88;
   g.fillStyle=i%2?'#584e3827':'#42362921';g.fillRect(a,b,r()*5,1+Math.pow(r(),3)*91)
  }
  g.fillStyle='#6f94a3';g.fillRect(0,h*.566,w,h*.434);
  for(let j=0;j<275;j++){
   let x=r()*w,y=h*(.545+r()*.46),R=1+9*r()**4;
   g.fillStyle=['#cdcdc0','#a6aaa1','#d5cec1','#979a97'][j%4];
   for(let i=0;i<8;i++)g.fillRect(x+(r()-.5)*R*2,y+(r()-.5)*R*2,R*r()+.9,R*r()+1.32)
  }
  grain(g,w,h,22,r)
 }));
 material('jgBrick',canvas(380,260,(g,w,h)=>{
  g.fillStyle='#c6ab97';g.fillRect(0,0,w,h);
  for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
   const x=(i+(j%2)/2)*38,y=j*13;
   g.fillStyle=['#b47d66','#ac725e','#a56e5b','#a86e57','#b27659','#b68672'][~~(r()*6)];
   g.fillRect(x,y,37,12);g.fillStyle='#39261d3c';g.fillRect(x,y+11,37,1.1)
  }
  grain(g,w,h,12,r)
 }));
 material('jgCladding',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#d5b685';g.fillRect(0,0,w,h);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const x=64*i,y=64*j;
   g.fillStyle=['#c7ac87','#c7ae8d','#cbb090','#c9ac8f'][~~(4*r())];g.fillRect(x,y,64,64);
   g.fillStyle='#715a49a3';g.fillRect(x,y,64,1.443);g.fillRect(x,y,1.393,64);
   g.fillStyle='#ead7b873';g.fillRect(x+1.282,y+1.385,63,1.15)
  }
  for(let i=0;i<257;i++){g.fillStyle='#4c392a09';g.fillRect(r()*w,r()*h,r()*8,16+r()*75)}
  grain(g,w,h,10,r)
 }));
 // A separate window atlas keeps the slender dark aluminium bar, pale
 // curtains and low frosted transom of the hotel distinct from the lane.
 nightPaint(atlas('jgPane',[4,2,136,180],Array.from({length:8},(_,i)=>i),(g,w,h,i)=>{
  const glass=g.createLinearGradient(0,0,0,h);glass.addColorStop(0,'#6c7f8b');glass.addColorStop(.68,'#495966');glass.addColorStop(1,'#303a40');
  g.fillStyle=glass;g.fillRect(0,0,w,h);
  for(let j=0;j<28;j++){
   const u=j*5;
   if(i===7||i===3&&j>3&&j<23||i<3&&j>4+i&&j<7+i*4)continue;
   g.fillStyle=j%2?'#bdc6c29e':'#dee0dba6';g.fillRect(u,5,5.12,h*.68);
   g.fillStyle='#3e494451';g.fillRect(u+2*r(),8,2*r(),h*.68)
  }
  g.fillStyle=i%3?'#91a1a44e':'#c2d1cf82';g.fillRect(0,h*.732,w,h*.269);
  g.fillStyle='#293336';for(let x of [0,65,w-5])g.fillRect(x,0,4.7,h);
  for(let y of [0,h*.703,h-5])g.fillRect(0,y,w,5);
  for(let j=0;j<6;j++){g.fillStyle='#d2d4c646';g.fillRect(j*22.6,h*.743,1.8,h*.267)}
  grain(g,w,h,8,r)
 }),.47,true)
}

// A portal drawn between two physical return walls. Only the cladding of
// the two glazed bays uses this cut-out; it is not a walk-through POI.
function curved(p,u,base,W,H,D,c,detail,mat=panel){
 const R=W*.455,cy=base+H-R*.739;
 if(!detail){
  if(mat==='xpRetail')p.A(mat,0,u,base+H*.503,.126,W-.115,H-.073);
  else p.A(mat,6,u,base+H*.5,.126,W-.1,H-.061);
  p.B(u,base+H*.5,.091,W,H,.049,'#354342');
  for(let s of [-1,1])p.B(u+s*(W*.5-.031),base+H*.5,D,.184,H+.047,.095,c);
  for(let k=0;k<16;k++){
   const edge=j=>{const t=j*PI/16;return [u+R*Math.cos(t),cy+R*.739*Math.sin(t)]};
   const a=edge(k),b=edge(k+1),top=base+H+.073;
   quad([p.P(...b,D),p.P(...a,D),p.P(a[0],top,D),p.P(b[0],top,D)],c,'fine');
   p.L(...a,D+.052,...b,D+.052,.064,c)
  }
  p.B(u,base,D,W+.165,.093,.168,c)
 }else{
  p.B(u,base+H*.416,.162,.054,H*.781,.071,'#86775d');
  for(let j of [-1,1])p.B(u+j*W*.248,base+H*.414,.161,.028,H*.746,.048,'#696159');
  p.B(u,cy-.055,.166,W-.13,.043,.044,'#827562')
 }
}
function hotel(q,detail,{streetDoor,outsideFan,flank}){
 const {x,z,w,d,h}=q,N=north(q),S=south(q),W=west(q),E=east(q),{B,A,L}=N;
 const n=29,unit=(w-.737)/n;
 if(!detail){
  box(x,h/2,z,w,h,d,bright,'jgCladding',4.74);
  box(x,h-.159,z,w+.336,.327,d+.33,'#bfa47f');
  box(x,h+.114,z,w+.544,.209,d+.446,'#e2c79f');
  flank(q,S,w,5,5.583,3.008);flank(q,E,d,5,5.583,3.008);
  for(let j=0;j<5;j++){
   const y=5.57+3.035*j;
   for(let u of [-1.669,1.05,3.079])W.A('jgPane',(q.i+j)%7,u,y,.041,1.462,1.896);
   W.B(-.295,y-1.049,.113,8.381,.217,.238,'#b89b7a');
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*unit;
    B(u,y,.025,1.246,1.961,.092,'#5b5149');
    A('jgPane',(j*11+i*3+i*j)%8,u,y,.082,1.167,1.869);
    B(u,y-.991,.1,1.241,.073,.214,'#a48c75')
   }
  }
  // Pair the vertical returns rather than striping the entire wall.
  for(let v of [-14.5,-11.5,-8.5,-5.5,-2.5,2.5,5.5,8.5,11.5,14.5]){
   const u=v*unit;
   B(u,12.364,.135,.316,16.301,.357,'#c2a685','solid');
   for(let k of [-1,1])B(u+.128*k,12.517,.311,.064,15.869,.075,'#d1b792')
  }
  for(let v of [-5.744,-2.94,4.87,6.725])W.B(v,11.514,.134,.247,17.645,.335,'#c4a988','solid');
  for(const P of [N,S]){
   P.B(0,19.787,.033,w,1.134,.175,'#4b5050');
   P.B(0,19.875,.134,w,.088,.077,'#a9947f');
   for(let j=0;j<60;j++)P.B((j-29.5)*(w/60),19.816,.121,.099,1.106,.136,'#cfb490')
  }
  for(let [u,len]of [[21.035,3.516],[.016,7.324],[-20.954,3.581]]){
   const y=Math.abs(u)<1?7.01:3.787;
   B(u,y,.132,len,.974,.272,'#bb9e80');
   for(let j=-len*.468;j<len*.5;j+=.274)B(u+j,y,.275,.036,.928,.047,'#9c826b')
  }
  B(-.04,18.241,.392,5.742,5.941,.787,'#864231','solid',true);
  A('jgSeven',0,-.04,18.238,.807,5.741,5.937);
  W.B(-4.947,12.791,.224,2.216,10.317,.568,'#913d28','solid',true);
  W.A('jgUpright',0,-4.947,12.791,.522,2.194,10.244);
  W.B(-1.431,1.532,.041,1.458,2.931,.109,'#d8d5ce');
  W.A('jgPane',6,-1.427,2.312,.105,1.213,1.232);
  for(let k of [.536,2.518])W.A('jgPane',7,k,2.389,.054,1.399,1.12);
  // Blue mobile fascia with a small vertical return facing the carriageway.
  B(3.277,3.844,.27,.126,1.503,.514,blue);
  A('jgUpright',3,3.206,3.848,.286,.475,1.467,-PI/2);
  A('jgUpright',3,3.351,3.848,.286,.475,1.467,PI/2);
  A(boards,7,1.639,3.803,.394,2.933,1.42);
  B(1.612,3.844,.183,3.021,1.484,.39,'#29272b');
  B(-11.503,1.629,.048,5.514,3.263,.111,'#d4c5aa','solid');
  B(-11.503,2.948,.11,5.518,.379,.252,'#ddd0b5');
  B(-18.546,2.948,.264,8.354,.342,.942,'#694235','solid',true);
  B(-18.546,2.813,.719,8.367,.065,.069,'#f5c18b','litDecor');
  B(-22.377,3.726,.663,.841,1.012,.175,'#eee2d5','solid',true);
  A('jgSeven',1,-22.377,3.726,.762,.833,.989);
  for(const sk of [-1,1])B(-18.483+sk*3.889,1.544,.264,.353,2.933,.659,'#6e5c49');
  // Lower western service bay is recessed; no invented shop here.
  B(20.651,1.676,.047,4.287,3.338,.128,'#a88f74','solid');
  B(21.848,1.371,.123,1.128,2.746,.112,'#403c39');
  N.F(19.476,1.306,.133,1.044,2.361,'#c5c0af','xpShutter')
 }
 for(let i=0;i<2;i++)curved(N,-11.53+(i-.5)*2.602,.135,2.342,2.547,.251,'#d6c6a7',detail,'xpRetail');
 for(let [a,b,doors,m,style]of [
  [-18.472,-15.423,1,0,0],[-15.38,-9.425,2,0,0],[-9.391,-3.29,2,0,2],[-3.193,.078,1,0,6],
  [.107,5.311,2,2,4],[5.326,8.768,1,0,3],[14.282,22.707,3,0,1]
 ]){
  const pitch=(b-a)/doors;
  for(let j=0;j<doors;j++)streetDoor(N,-a-(j+.5)*pitch,pitch,2.958,m===j+1,detail,j+1,style)
 }
 if(detail){
  for(let i=0;i<9;i++){
   const u=(i-4)*3*unit;
   for(let row=1;row<5;row++){
    if(row>3&&Math.abs(u)<3.1)continue;
    const y=4.398+row*3.035;
    outsideFan(N,u-.453,y,.154);
    if((i+row)%4!==1)outsideFan(N,u+.513,y,.125)
   }
   if(i!==4)L(u+.028,4.686,.106,u+.028,19.474,.104,.042,'#b99d7d')
  }
  for(const u of [-3.664,3.537])for(let j=0;j<4;j++)outsideFan(S,u,5.01+j*3.076,.058);
  for(const u of [-1.239,1.836])for(let j=0;j<4;j++)outsideFan(E,u,5.192+j*3.133);
  for(let k=0;k<5;k++)B(-18.437+.813*(k-2),2.691,.445,.213,.027,.163,'#f0ca92','litDecor',true)
 }
}

function clinic(q,detail,{outsideFan,cage,flank}){
 const {x,z,w,d,h,type:t}=q,N=north(q),S=south(q),E=east(q),W=west(q);
 const left=t==='wardLeft',right=t==='wardRight',front=left||right,rear=t==='wardRear',side=t==='wardSide';
 const pale=front?'#d4dadd':rear?'#dadcd9':'#d9d6ce';
 if(!detail){
  box(x,h*.5,z,w,h,d,pale,'xpRender',6.438);
  box(x,h-.072,z,w+.248,.152,d+.24,front?'#d5d9d9':'#96958c');
  if(rear){
   // The stair-head and antenna silhouette rise above the low lintel.
   box(x+3.99,h+1.398,z-.016,13.927,2.916,d-.82,'#d5d8d7','xpRender',4.993);
   box(x+3.99,h+2.876,z-.016,14.513,.332,d-.39,'#e1dfd8');
   for(let j=0;j<10;j++)N.A(panel,6,-3.976+(j-4.5)*1.231,h+1.477,-.393,1.15,1.419);
   for(let u of [-1.118,1.916,5.618,9.366]){
    post(x+u,z,h+2.993,1.631,.048,nickel,'fine',5);
    box(x+u,h+4.345,z,.272,1.34,.328,'#c1bfad')
   }
   for(let k=0;k<5;k++){
    const Y=1.718+k*3.266;
    N.B(0,Y,.039,w-.684,1.948,.089,'#4c5558');
    for(let j=0;j<27;j++){
     const u=(j-13)*(w-.796)/27;
     N.A(panel,(j+7*k)%7,u,Y,.096,(w-.979)/27-.048,1.794)
    }
    N.B(0,Y-.988,.097,w-.239,.139,.244,'#e6e4da')
   }
   flank(q,E,d,5,1.764,3.275);flank(q,W,d,5,1.764,3.275)
  }else if(front){
   N.B(0,3.477,.559,w,.315,1.176,'#d4d9d9','solid',true);
   N.B(0,3.67,.067,w,.072,.128,bright);
   N.B(0,1.556,.087,w-.024,3.106,.186,'#4b5358','solid');
   const n=left?6:7,step=(w-.537)/n;
   for(let i=0;i<n;i++){
    const u=(i+.5)*step-(w-.537)/2;
    N.B(u,5.657,.041,1.943,2.231,.112,bright);
    N.A(panel,6,u,5.658,.113,1.837,2.104);
    N.B(u,5.657,.129,.056,2.187,.05,bright);
    N.B(u,5.163,.132,1.879,.058,.048,bright);
    N.B(u,1.688,.208,.211,3.288,.137,'#aeaeaa')
   }
   const l=w*.5-.053,H=3.191;
   N.B(0,H/2,.799,w-.084,H,.093,'#949584','solid',true);
   if(left){
    N.A('jgPosters',0,-.107,.978,.859,w-.313,1.573);
    N.A('jgPosters',1,-.111,2.452,.859,w-.309,1.35)
   }else{
    N.A('jgPosters',1,.008,1.62,.859,w-7.796,3.111);
    for(let u of [-l+1.909,l-1.908])N.A('jgPosters',2,u,1.625,.859,3.788,3.132)
   }
   if(left)passage();
   flank(q,W,d,2,1.846,3.86);
   if(right)flank(q,E,d,2,1.816,3.869)
  }else{
   flank(q,N,w,2,1.742,3.466);flank(q,W,d,2,1.785,3.129);
   E.B(0,1.819,.058,d,3.633,.142,side?'#b7ad9e':'#cbc9c2','xpStain');
   E.B(0,6.981,.179,d+.041,.178,.439,'#929088','solid',true);
   for(let j=0;j<Math.floor(d/3.249);j++){
    const u=(j+.5)*d/Math.floor(d/3.249)-d*.5,y=j%3===1?1.909:2.518;
    E.A(panel,7,u,y,.139,1.356,j%3===1?1.609:.827);
    if(j%3===0)E.A(panel,5,u,5.225,.046,1.466,1.692)
   }
  }
  flank(q,S,w,rear?5:2,1.844,rear?3.222:3.578)
 }else if(front){
  for(let u=-w/2+.45;u<w*.5;u+=3.07){
   N.L(u,.068,.901,u,3.186,.905,.024,'#90968d');N.L(u,3.136,.913,u,3.438,.275,.034,'#878a88')
  }
  for(let u of [-w/2+.434,w/2-.361])N.L(u,3.36,.249,u,h,.124,.061,'#adaeac')
 }else if(!rear){
  const cnt=Math.floor(d/3.249);
  for(let j=0;j<cnt;j++){
   const u=(j+.5)*d/cnt-d*.5,y=j%3===1?1.909:2.518;
   cage(E,u,y,1.469,j%3===1?1.663:.876,.084);
   if(j%4===1)outsideFan(E,u+1.442,4.376,.054)
  }
  for(let j=0;j<3;j++){
   const u=3.27+j*.063;
   E.L(-d*.5,u+.388,.329,.178,u,.321,.017,cable);E.L(.178,u,.321,d*.5,u+.173,.331,.016,cable)
  }
  for(let u of [-d*.426,d*.402])E.L(u,.215,.132,u,h,.115,.059,'#a39382')
 }
}
function passage(){
 const n=planar(2219.136,917.46,PI);
 n.B(0,5.673,-4.935,6.043,4.165,9.87,'#d4d9dc','solid',true);
 n.B(0,5.752,.028,5.204,2.288,.104,bright);
 for(let j=-2;j<=2;j++){
  n.A(panel,6,j*1.024,5.749,.097,.963,2.172);
  n.B(j*1.024,5.258,.113,1.005,.064,.047,bright)
 }
 n.B(0,3.64,-4.927,6.02,.149,9.814,'#9d9fa1','solid',true);
 for(let t of [-2.04,-6.882])n.B(0,3.537,t,.868,.053,.137,'#ebe4ca','litDecor',true);
 plane(2219.136,.035,924.314,6.022,17.158,'#a2a6a5','slate',4.7);
 for(let s of [-1,1])n.B(s*2.942,1.805,-4.954,.152,3.64,9.854,'#b3b5b3','xpStain')
}

function shopRange(q,detail,{cage,outsideFan,streetDoor}){
 const {x,z,w,d,h,type:t,i}=q,hotel=t==='guotai',end=t==='bfm',p=west(q),{B,A,L}=p;
 const n=hotel?4:end?3:t==='workshop'?5:t==='kitchenSouth'?6:7,u0=d/n;
 if(!detail){
  box(x,h*.5,z,w,h,d,hotel?'#f9f0e5':'#f7eae2','jgBrick',2.88);
  box(x,1.488,z,w+.064,2.976,d+.008,'#6d645c','xpStain',3.177);
  box(x,h-.254,z,w+.318,.22,d+.02,'#bcab93');
  box(x,h-.073,z,w+.558,.177,d+.026,'#867a6e');
  B(0,3.031,.149,d,.161,.392,'#a19380','solid',true);
  B(0,7.163,.162,d,.097,.293,'#c3b39b','solid',true);
  if(t==='kitchenSouth'){
   const N=north(q);
   for(let [u,H]of [[-1.162,4.731],[.288,5.345],[.431,4.158]])outsideFan(N,u,H,.134);
   N.A('xpRetail',7,1.557,1.492,.179,2.615,2.653);
   N.B(1.539,1.221,.197,2.594,.124,.052,'#9d3337');
   B(-2.471,3.462,.195,3.87,1.021,.293,'#355b49','solid');
  }
  if(hotel){
   const N=north(q);
   N.B(1.918,5.872,.177,2.135,3.67,.47,'#172c4c','solid',true);
   N.A('jgUpright',2,2.437,5.893,.422,1.04,3.596);
   N.A('jgUpright',1,1.401,5.893,.421,1.039,3.596);
   N.B(-.038,2.872,.746,w+.21,.107,1.934,'#8d877a','roofTin',true);
   for(let j of [-1.866,-.137])N.A(panel,6,j,5.682,.082,1.229,1.724)
  }
  // Worn black-and-cream square threshold, kept against the shopfronts.
  if(t==='massage'||end){
   let count=Math.ceil(d/.465),depth=.416;
   for(let j=0;j<count;j++)for(let n=0;n<3;n++){
    const width=d/count,X=x-w*.5-(n+.5)*depth,Z=z+(j+.5)*width-d/2;
    const point=(u,v)=>{const x=X+u*depth*.496,z=Z+v*width*.496;return[x,Math.max(.037,pavementHeight(x,z)+.008),z]};
    quad([point(-1,1),point(1,1),point(1,-1),point(-1,-1)],(n+j)%2?'#ded2bd':'#666561','base')
   }
  }
 }
 for(let j=0;j<n;j++){
  const u=(j+.5)*u0-d*.5;
  if(!detail&&t==='stripSouth'){
   B(u,3.444,.167,u0-.106,.93,.27,['#a49380','#556164','#a49e8b','#898477'][(j+i)%4],'solid',true);
   B(u,2.953,.122,u0-.042,.071,.423,'#76685a','solid',true)
  }
  const shutter=hotel?j===3:end?j===2:t==='workshop'?j===3||j===4:j%3===2;
  streetDoor(p,u,u0,2.845,shutter,detail,i+j,hotel?j===0?1:j===1?4:5:j%4===1?0:5);
  if(!detail){
   const y=5.488;
   B(u,y,.03,2.279,2.216,.087,'#bca887');
   A(panel,(q.i+j)%7,u,y,.088,1.954,1.989);
   B(u,y-1.102,.119,2.368,.097,.269,'#bca488');
   B(u,y+1.115,.12,2.349,.108,.278,'#cec0a5');
   for(let k of [-1,1])B(u+1.042*k,y,.096,.098,2.169,.105,'#c8b69d');
   east(q).A(panel,(q.i+j*2)%6,u,5.619,.042,1.846,1.662)
  }else{
   if(!hotel||j===2)cage(p,u,5.521,2.041,2.132,.143);
   if(j%2===0)outsideFan(p,u+u0*.349,5.483,.103);
   if((j+i)%2)L(u-u0*.435,.297,.19,u-u0*.435,7.493,.16,.055,'#9f917a');
   if(j%3===0){
    L(u+1.101,4.611,.058,u+1.647,4.368,.06,.026,cable);
    L(u+1.647,4.368,.06,u+1.971,4.486,.058,.024,cable)
   }
  }
 }
 if(detail){
  for(let j=0;j<3;j++){
   let y=2.682+j*.061;
   L(-d*.5,y+.325,.256,.056,y,.273,.021,cable);
   L(.056,y,.273,d*.5,y+.325,.256,.021,cable)
  }
 }
}
function courtyard(q,detail,{cage,outsideFan,hip,flank}){
 const {x,z,w,d,h}=q;
 if(!detail){
  box(x,h/2,z,w,h,d,'#ede3d4','jgBrick',3.68);
  box(x,h-1.518,z,w+.081,3.058,d+.081,'#e5d9c4','xpRender',3.497);
  box(x,1.45,z,w+.192,2.92,d+.19,'#a49583','xpStain',4.517);
  for(let y of [2.97,15.444,h-.048])box(x,y,z,w+.395,.172,d+.395,'#e0d4bb');
  hip(q);
  for(const P of [north(q),south(q)]){
   for(let j=0;j<11;j++){
    const u=(j-5)*(w-.194)/11;
    for(let k=0;k<6;k++){
     let y=1.661+k*3.02;
     if(j%4===2&&k===0){P.B(u,1.39,.17,1.83,2.71,.212,'#3c3f3e');P.B(u,2.786,.413,2.471,.121,1.058,'#a19382','solid',true);continue}
     P.B(u,y,.101,1.904,1.782,.081,'#e5d8c5');P.A(panel,(q.i+j*2+k)%7,u,y,.162,1.726,1.601)
    }
   }
   for(let u of [-w*.269,.058,w*.277])P.L(u,.295,.269,u,h-.182,.236,.069,'#d6c6af')
  }
  for(const P of [east(q),west(q)])flank(q,P,d,6,1.724,3.021)
 }else for(let k=0;k<6;k++){
  for(let j=0;j<3;j++){
   const y=1.713+k*3.026,u=(j-1)*(d/3);
   if((k+j+q.i)%3===2)cage(west(q),u,y,1.937,1.697,.098);
   if((k+j+q.i)%5===2)outsideFan(west(q),u+1.106,y-.091)
  }
  for(let i of [1,5,9])if((q.i+k+i)%3===1)outsideFan(north(q),(i-5)*(w-.194)/11+1.323,1.494+k*3.02)
 }
}
function sentry(q,detail){
 const {x,z,w,d,h}=q,W=west(q),N=north(q),C='#ddd5be';
 if(!detail){
  box(x,h*.5,z,w,h,d,'#afa698','xpRender',4.624);
  box(x,h-.095,z,w+.212,.256,d+.247,'#ddd3be');
  box(x,h+.117,z,w+.34,.187,d+.369,'#746c63');
  box(x,3.411,z,w+.238,.136,d+.242,'#81796d');
  W.B(0,3.97,.038,3.119,.489,.136,'#c8b9a6');
  for(let k=0;k<12;k++){
   const a=t=>[2.897*Math.cos(t),3.938+.642*Math.sin(t),.139];
   W.L(...a(k*PI/12),...a((k+1)*PI/12),.075,'#756c61')
  }
  W.B(0,4.143,.097,.615,.557,.176,'#534e4b');
  W.B(0,4.142,.178,.389,.349,.128,'#e1dacd');
  N.B(2.672,1.387,.13,1.309,2.744,.317,'#383431')
 }
 for(let u of [-2.68,.041,2.764])curved(W,u,.911,1.813,2.106,.241,C,detail);
 curved(N,-1.426,.848,2.214,2.121,.215,C,detail)
}
export function easternShell(q,detail,kit){
 paints();
 if(q.type==='seven')hotel(q,detail,kit);
 else if(q.type.startsWith('ward'))clinic(q,detail,kit);
 else if(q.type==='courtyardRed')courtyard(q,detail,kit);
 else if(q.type==='keeper')sentry(q,detail);
 else shopRange(q,detail,kit)
}

function oldGate(x,z,detail){
 const {B,A,L}=planar(x,z,PI+.02698);
 if(!detail){
  for(let a of [-1,1]){
   B(a*2.987,2.472,0,.613,4.944,.967,'#bcbdbb','solid');
   for(let k=0;k<8;k++)B(a*2.987,.339+.605*k,.004,.633,.582,.979,'#c1c4c3','solid');
   B(a*2.987,.117,.012,.648,.234,1.004,'#8d8d88');
   B(a*2.987,4.81,-.055,.682,.17,1.054,'#999c9e')
  }
  B(0,5.63,-.036,6.791,1.584,.998,'#4a5059','solid',true);
  A(boards,0,0,5.645,.484,6.748,1.547);
  for(let y of [4.817,6.428])B(0,y,.021,6.895,.073,1.118,'#9f9d94','solid',true);
  for(let j=-3;j<=3;j++)B(j*.899,5.624,-.566,.06,1.597,.081,'#73777c')
 }else{
  for(let y of [4.844,6.416])L(-3.445,y,.555,3.445,y,.555,.022,'#bfc2b8');
  for(let j=0;j<11;j++){
   const m=(j-5)*.484;
   L(m-.234,4.835,-.418,m+.208,4.831,.433,.018,'#77746f')
  }
  for(let i=-2;i<3;i++){
   B(i*1.343,6.471,.328,.086,.128,.664,slate);
   B(i*1.343,6.464,.659,.277,.139,.172,'#687071');
   B(i*1.343,6.387,.659,.226,.032,.128,'#e6dbba','litDecor',true)
  }
 }
}
function secondaryGate(x,z,detail){
 const {B,A,L}=planar(x,z,PI+.02597);
 if(!detail){
  for(let side of [-1,1]){
   B(side*4.293,2.836,.041,.148,5.657,.167,'#5b453b','solid');
   B(side*4.293,.191,.041,.301,.382,.314,'#716961','solid');
   L(side*4.277,3.738,0,side*3.727,4.751,0,.059,'#754c3e')
  }
  B(0,5.153,-.066,8.752,1.229,.33,'#4c3a35','solid',true);
  A(boards,1,0,5.163,.108,8.634,1.171);
  for(let k=0;k<6;k++)B((k-2.5)*1.589,5.168,-.264,.078,1.226,.076,'#794d41')
 }else for(let j=0;j<5;j++)L(-4.304+j*1.72,4.599,-.275,-2.597+j*1.72,5.644,-.275,.03,'#62473b')
}
function stall(x,z,detail){
 const P=planar(x,z,PI),{A,L,B}=P;
 if(!detail){
  B(0,1.204,.021,2.769,2.385,1.742,'#6e7468','solid');
  B(0,2.446,.149,3.152,.191,2.425,'#a2a68e','solid',true);
  B(0,2.348,.283,3.044,.065,2.049,'#d3bc81','solid',true);
  B(0,.536,.948,2.638,.878,.171,'#7c4b37');
  A('xpRetail',4,0,1.462,.904,2.507,1.456);
  for(let u of [-1.303,1.303])B(u,1.209,.93,.104,2.259,.155,'#a4a189');
  B(0,1.024,1.003,2.701,.079,.36,'#acab9c');
  B(0,.832,1.043,2.456,.049,.037,'#d09656')
 }else{
  for(let i=0;i<10;i++)B((i-4.5)*.215,1.173,1.008,.185,.232+(i%3)*.046,.022,['#bb8660','#95835c','#beafa0'][i%3]);
  B(0,2.156,1.18,2.701,.174,.514,'#888e75','fine',true);
  for(let u of [-1.247,1.229])L(u,1.687,.949,u,2.114,1.327,.029,'#999689')
 }
}
function routePlaque(x,z,detail){
 const {B,L,A}=planar(x,z,-PI/2);
 if(!detail){
  B(0,1.773,0,.123,3.519,.117,'#dddccc','solid');
  B(1.064,3.162,0,2.174,.632,.067,'#cccaba','solid',true);
  A(boards,2,1.064,3.162,.041,2.159,.622);
  A(boards,2,1.064,3.162,-.044,2.159,.622,PI);
  B(0,.146,0,.202,.237,.205,'#bcbdb2','solid')
 }else for(let h of [2.883,3.415])L(0,h,-.039,2.13,h,-.04,.023,nickel)
}

function courtyardWall(x,z,a,len,H,t,detail){
 const {B,A,L,F}=planar(x,z,a);
 const n=Math.ceil(len/3.612),u=len/n;
 if(!detail){
  B(0,H*.5,0,len,H,.201,'#c8bdaf','xpStain');
  B(0,H-.014,0,len+.086,.143,.372,t===1?'#536f84':'#655f56','solid',true);
  B(0,.154,.1,len,.305,.126,'#837f71');
  for(let j=0;j<n;j++){
   let v=(j+.5)*u-len*.5;
   F(v,H*.49,.108,u+.003,H*.959,t===1?bright:'#99948c',t===1?'jgWard':'xpStain');
   if((j===1||j===3)&&t===1){
    A(panel,7,v,H*.7,.113,1.18,.841);
    for(let k=-3;k<=3;k++)B(v+k*.156,H*.7,.135,.026,.883,.048,'#775947')
   }
  }
  if(t===1){
   B(0,H+.047,-.343,len+.073,.088,1.24,'#54718c','roofTin',true);
   B(0,H+.049,.232,len+.106,.134,.137,'#466386')
  }
  if(t===2)F(0,H*.446,.137,2.041,H*.794,'#a3a195','xpShutter')
 }else{
  for(let j=0;j<n;j++)B(j*u-len*.5+.045,H*.5,.059,.172,H,.222,'#a79f91','xpStain');
  if(t===1){
   B(.758,2.732,.273,.558,.468,.294,'#9fa7a6','solid',true);
   for(let j=-3;j<=3;j++)F(.773+j*.059,2.735,.426,.022,.254,'#616567');
   L(.513,2.782,.267,-1.294,3.056,.188,.027,cable);
   L(-1.294,3.056,.188,-len/2,3.311,.18,.024,cable)
  }
 }
}
function wallDoor(x,z,detail){
 const {B,L}=planar(x,z,PI/2+.02613);
 if(!detail){
  for(let u of [-1.211,1.211])B(u,1.282,.076,.331,2.555,.418,'#dfd6c2','xpRender');
  B(0,1.21,-.156,2.134,2.42,.136,'#604638','solid');
  B(0,2.462,.054,2.796,.139,.751,'#605242','solid',true);
  for(let k=-9;k<=9;k++){
   const u=k*.155;
   L(u,2.483,.52,u,2.791,-.147,.083,'#a2533f','fine',6);
   L(u,2.791,-.147,u,2.581,-.667,.072,'#894533','fine',5)
  }
  L(-1.476,2.825,-.147,1.476,2.825,-.147,.108,'#944a3b')
 }else{
  for(let k=-6;k<=6;k++)B(k*.155,1.211,-.077,.022,2.372,.025,'#4f352b');
  for(let s of [-1,1])B(.973*s,1.628,-.058,.088,1.087,.057,'#944438')
 }
}
function wires(detail){
 // Service drops across the short street only. No crossing below a gate.
 for(let [s,e,y]of [[922.5,926.616,8.29],[941.473,937.391,7.376],[949.27,947.087,7.11],[957.261,957.714,6.489],[978.462,981.575,7.527],[993.786,997.916,8.109],[1011.21,1021.25,6.872],[1028.362,1035.055,7.378],[1046.192,1047.983,6.781]]){
  let a=axis(s)-5.041,b=axis(e)+5.481;
  // A wire must terminate on masonry or a bracket, never mid-air
  // above the open yards or past a short shop return.
  if(s<930){a=2244.926;b=2255.448}
  else if(s>1020){a=axis(s)-3.647;b=axis(e)+4.564}
  else if(s>970&&s<980){a=2243.624;b=2253.034}
  for(let j=0;j<(detail?2:1);j++){
   const pt=t=>[a+(b-a)*t,y-(detail?.167+.06*j:0)-Math.sin(t*PI)*.667,s+(e-s)*t+(detail?.235+.107*j:0)];
   for(let k=0;k<8;k++)beam(pt(k/8),pt((k+1)/8),detail?.012:.024,detail?.012:.024,cable,'fine',4)
  }
 }
 if(detail)return;
 for(let [s,e,y]of [[941.473,937.391,7.376],[978.462,981.575,7.527],[993.786,997.916,8.109],[1028.362,1035.055,7.378],[1046.192,1047.983,6.781]]){
  const a=axis(s)-(s>1020?3.647:5.041),b=axis(e)+(s>1020?4.564:5.481);
  if(s>=978)post(a,s,0,y+.12,.054,'#786b5e','fine',6);
  if(s<949||s>1020)post(b,e,0,y+.103,.068,'#786b5e','fine',6)
 }
 for(let [s,t]of [[921,942],[942,963],[963,989],[989,1017],[1017,1047]]){
  const at=v=>{const a=s+(t-s)*v;return [axis(a)-3.596,5.74-.533*Math.sin(PI*v),a]};
  for(let j=0;j<9;j++)beam(at(j/9),at((j+1)/9),.027,.027,cable,'fine',4)
 }
 for(let z of [921,942,963,989,1017,1047]){
  const x=axis(z)-3.647;
  post(x,z,.12,5.837,.058,'#696358','fine',6);
  box(x,5.734,z,.433,.072,.063,'#59584d')
 }
}
function tower(x,z,detail){
 const y=1.197;
 const corner=(j,k)=>{const t=k/10,R=1.739*(1-t)+.46;return [x+(j%2?1:-1)*R,y+2.761*k,z+(j===0||j===1?1:-1)*R]};
 if(!detail){
  for(let j=0;j<4;j++){
   beam(corner(j,0),corner(j,10),.09,.053,'#847d75','solid',5);
   for(let k=0;k<10;k++){
    const next=[1,3,0,2][j];
    beam(corner(j,k),corner(next,k),.041,.041,'#7a7871','fine',4);
    beam(corner(j,k),corner(next,k+1),.032,.032,'#8b8881','fine',4)
   }
  }
  post(x,z,28.634,6.093,.092,'#aaa9a4','fine',5);
  box(x,27.32,z,2.054,.26,2.066,'#918d85');
  for(let j=0;j<3;j++){
   const a=j*TAU/3;
   box(x+.326*Math.sin(a),30.468,z+.326*Math.cos(a),.288,2.111,.341,'#dedbd0')
  }
 }else for(let k=3;k<10;k++)for(let j=0;j<4;j++)beam(corner(j,k+1),corner([1,3,0,2][j],k),.019,.019,'#777972','fine',4)
}
const ground=(x,z)=>Math.max(.041,pavementHeight(x,z));
function parking(detail){
 if(!detail){
  plane(2277.752,.034,917.032,48.661,10.986,'#9c9d97','slate',4.775);
  plane(2277.39,.033,939.192,48.401,7.526,'#a2a19b','slate',5.568);
  for(let [X,Z,W,D]of [[2279.635,945.114,39.885,4.639],[2279.566,969.812,40.776,21.056],[2279.39,1003.466,41.526,22.135],[2277.123,1038.426,48.874,23.295]]){
   plane(X,.032,Z,W,D,'#aaa9a2','slate',5.931)
  }
  plane(2219.435,.032,914.676,53.046,7.299,'#bab4a4','slate',4.379);
  plane(2191.154,.033,925.604,6.583,29.031,'#a9a39c','slate',5.863);
  plane(2216.573,.033,934.035,43.938,13.371,'#9b9d9d','slate',5.382);
  for(let i=0;i<16;i++){
   const x=2255.32+(i+.5)*2.737;
   for(let d of [-1,1])plane(x,.044,915.644+d*2.591,2.751,.086,'#e5dfd5');
   plane(x-1.369,.044,915.641,.084,5.238,'#e5dfd5')
  }
  plane(2299.119,.044,915.641,.084,5.238,'#e5dfd5')
 }
 // Thin horizontal rails follow the sloping pavement rather than floating
 // at the elevation of the road's highest edge.
 for(let i=0;i<46;i++){
  const x=2254.733+i*.984,z=912.327+(x-2254)*.007;
  if(!detail){
   for(let j=0;j<6;j++){
    const zz=z+(j-3)*.247,pt=(dx,dz)=>[x+dx,ground(x+dx,zz+dz)+.005,zz+dz];
    quad([pt(-.031,.251),pt(.031,.251),pt(.031,0),pt(-.031,0)],'#e0dbcd','base')
   }
  }
  if(i%3!==1||i===13||i===37)continue;
  const y=ground(x,z-.556);
  for(let s of [-1,1]){
   post(x+s*.654,z-.556,y,.298,.035,'#e4ded3','fine',6);
   if(detail)post(x+s*.654,z-.556,y+.185,.082,.036,'#a58c61','fine',6)
  }
  if(!detail)beam([x-.652,y+.297,z-.556],[x+.652,y+.297,z-.556],.042,.042,'#e4ddcd','fine',6);
  else for(let s of [-1,1])beam([x+s*.227,y+.297,z-.556],[x+s*.413,y+.297,z-.556],.044,.044,'#836755','fine',6)
 }
}
export function easternFixtures(put,{solid,barrier,vehicle}){
 // Task registration happens once, independently of streamed draw passes.
 const add=(x,z,fn)=>put(x,z,detail=>{paints();fn(detail)});
 for(let [z,fn,s,r]of [[916.08,oldGate,2.987,.32],[1049.114,secondaryGate,4.293,.123]]){
  const x=axis(z);add(x,z,d=>fn(x,z,d));
  for(let a of [-1,1])barrier(x+a*s,z+a*s*.0269,PI/2,z<1000?.983:.282,2*r)
 }
 southernEdge(add,solid,barrier,vehicle);
 add(2277.092,916.307,parking);
 add(2248.82,984.71,wires);
 add(2229.286,963.02,d=>tower(2229.286,963.02,d));
 add(2196.082,915.306,d=>stall(2196.082,915.306,d));
 barrier(2196.082,915.306,0,2.793,1.745);
 const sx=2253.572,sz=911.863;
 solid(sx,sz,.105);add(sx,sz,d=>routePlaque(sx,sz,d));
 for(const [s,t,offset,h,kind]of [
  [916.755,933.373,3.744,3.864,1],[951.674,955.809,3.832,2.976,0],
  [977.612,982.711,3.994,2.822,0],[994.731,1002.045,4.244,2.793,2],
  [1010.63,1027.674,4.734,2.534,0],[1027.661,1037.845,4.719,2.601,0],[1040.599,1053.373,4.728,2.479,0]
 ]){
  const z=(s+t)/2,x=axis(z)-offset,a=PI/2+.02634;
  barrier(x,z,a,t-s,.309);add(x,z,d=>courtyardWall(x,z,a,t-s+.017,h,kind,d))
 }
 const hx=axis(1039.221)-4.729;
 barrier(hx,1039.221,PI/2,2.743,.34);add(hx,1039.221,d=>wallDoor(hx,1039.221,d));
 // Both actual groups: small stock on the hotel's frontage, larger trees
 // in front of the old clinic. The seasonal leaf system covers all of them.
 for(let [i,[x,z,H,R]]of [
  [2193.562,911.962,8.096,2.999],[2204.314,911.968,8.841,2.904],[2227.557,912.221,8.352,2.999],
  [2243.136,912.608,8.731,3.014],[2245.948,927.263,7.867,2.461],[2256.172,912.853,5.546,1.394],
  [2265.866,912.765,5.361,1.443],[2276.284,912.902,5.582,1.372],[2287.118,912.989,5.543,1.513],[2297.664,913.048,5.751,1.629]
 ].entries()){
  solid(x,z,i<5?.186:.115);
  add(x,z,detail=>{
   const y=ground(x,z);
   if(!detail)livingTree(x,z,H,R,.641*i,'#d3dcaa','street',y,i>=5,i===4?null:.015);
   else if(i>=5){
    for(let j=0;j<3;j++){
     const a=TAU*j/3+.336;
     beam([x+.496*Math.sin(a),y,z+.478*Math.cos(a)],[x,y+1.567,z],.032,.028,'#a7926e','fine',5)
    }
    post(x,z,y+1.396,.279,.117,'#b6ae92','fine',6)
   }
  })
 }
 // All through lanes remain open. Do not count parked cars or isolated
 // scooters as proof of another shop.
 for(let [i,col]of [1,6,11,0,7,6,11,1,6,7,0,11,7,0,6,4].entries()){
  if(i===4||i===10)continue;
  const x=2255.32+(i+.5)*2.737;
  vehicle(x,915.382+.088*Math.sin(i*3.81),i===0?PI+.029:(i%4===1?PI:0)+.026*Math.sin(i*3.389),col)
 }
 for(let [x,z,a,c]of [[2234.414,914.442,1.578,7],[2240.97,914.532,1.583,4],[2252.793,925.21,PI+.025,7],[2263.88,939.192,3.058,11],[2269.665,939.153,3.139,7],[2288.724,939.081,-.054,0],[2275.638,972.31,.033,6],[2280.644,972.362,.032,11],[2263.746,1028.626,1.592,11],[2263.54,1032.264,1.643,5],[2269.743,1032.154,1.59,7]])vehicle(x,z,a,c);
 for(let [x,z,a,j]of [
  [2201.719,914.692,-1.439,1],[2203.354,914.289,.117,11],[2228.951,914.622,.149,3],[2230.411,914.698,.214,8],
  [2254.814,931.618,.084,7],[2254.607,933.325,-.143,5],[2254.664,941.688,1.393,3],[2264.771,912.217,PI+.053,1],
  [2245.738,947.373,.277,2],[2245.514,951.387,-.034,4],[2245.323,958.763,.156,6],[2245.31,960.627,-.196,9],
  [2245.108,963.141,.19,4],[2244.893,965.019,.073,5],[2244.914,966.889,.337,1],[2251.277,971.697,.296,5],[2251.2,973.88,.204,3],
  [2250.903,983.374,.115,8],[2250.84,987.416,-.304,1],[2250.441,1005.726,.482,9],[2250.327,1008.088,-.137,11],[2243.593,1023.287,-.086,1]
 ]){
  barrier(x,z,a+PI/2,1.443,.478);
  add(x,z,d=>{if(!d)scooter(x,z,a,j,ground(x,z))})
 }
 // The open residential entrance has a paired limestone pilaster, not a
 // new road. Walk or ride into the hardstand on its north side.
 for(let z of [1026.491,1038.585]){
  const x=2252.446;
  solid(x,z,.583);add(x,z,detail=>{
   if(!detail){
    box(x,.385,z,1.052,.77,1.04,'#bfb097','xpRender',1.83);
    for(let side of [-1,1])post(x,z+side*.213,.734,2.259,.227,'#e0d5b9','solid',10);
    for(let y of [.74,.881,2.872,3.082])box(x,y,z,.937,.152,.94,'#e3d8bb');
    box(x,3.377,z,1.05,.504,1.066,'#d2c1a0','xpRender',2.36)
   }else for(let j=0;j<8;j++)post(x-.222,z+(j-3.5)*.099,.866,1.963,.02,'#bda989','fine',4)
  })
 }
}
// Narrow three-wheel delivery truck at the garden gate (h47b). It is
// fixed scenery; the occluding body and footprint are registered together.
function carrier(x,z,detail){
 const deck=ground(x,z),{L,B,P,F}=planar(x,z,PI+.079,deck),tone='#397c79';
 if(!detail){
  B(0,.495,-.042,1.542,.208,3.175,'#454941','solid',true);
  B(0,.887,.928,1.526,.665,1.351,tone,'solid',true);
  B(0,1.466,.919,1.484,.709,1.286,'#314248','solid');
  B(0,1.854,.881,1.638,.117,1.516,tone,'solid',true);
  B(0,1.187,1.601,1.538,.084,.157,tone);
  B(0,.842,1.609,1.44,.244,.107,'#28383b');
  B(0,.612,1.639,1.48,.137,.165,'#424b4e');
  for(let s of [-1,1]){
   L(.716*s,1.146,1.602,.716*s,1.86,1.505,.056,tone);
   L(.729*s,1.099,.414,.729*s,1.851,.413,.048,tone);
   B(.608*s,.909,1.674,.202,.145,.097,'#ddd1b3');
   B(.751*s,.747,-.677,.081,.545,1.929,tone,'solid');
   L(.749*s,1.031,-1.62,.749*s,1.031,.172,.04,'#9eb3a0')
  }
  B(0,.835,-1.614,1.46,.402,.083,tone);
  B(0,1.394,-.709,1.444,.917,1.751,'#345c92','solid');
  for(let [v,u]of [[1.036,0],[-1.122,-.71],[-1.122,.71]]){
   L(u-.141,.318,v,u+.141,.318,v,.318,'#232727','solid',12);
   for(let s of [-1,1]){
    const h=u+.14*s;
    L(h,.318,v,h+s*.032,.318,v,.205,'#8c9591','fine',10);
    for(let j=0;j<12;j++){
     const point=i=>P(h+s*.018,.318+.299*Math.cos(i*PI/6),v+.299*Math.sin(i*PI/6));
     const c=P(h+s*.018,.318,v);
     quad(s<0?[point(j+1),point(j),c]:[point(j),point(j+1),c],'#22282a','fine')
    }
   }
  }
  ao(x,z,3.091,4.374,deck+.018)
 }else{
  for(let s of [-1,1]){
   B(.783*s,1.137,.926,.033,.048,1.194,'#d8d0b9');
   B(.737*s,1.405,-.729,.064,.954,.075,'#6b7e8a');
   for(let k=0;k<3;k++)B(.797*s,.658+k*.135,-.698,.046,.042,1.808,'#296765');
   L(.762*s,1.346,1.466,.989*s,1.435,1.472,.021,'#2c3132');B(1.017*s,1.513,1.463,.136,.219,.061,'#434544');
   for(let j=0;j<4;j++)B(.783*s,.757,-1.491+.547*j,.045,.493,.062,'#43827a')
  }
  for(let j=-2;j<3;j++)B(.188*j,.851,1.667,.059,.132,.039,'#506563')
 }
}
function gardenSign(x,z,detail){
 const p=planar(x,z,-PI/2+.026);
 if(!detail){
  p.B(0,1.077,0,5.383,2.161,.253,'#ddceaf','xpRender');
  p.B(0,2.182,0,5.489,.092,.332,'#e7d3ad');
  p.A(boards,3,0,1.241,.133,4.417,1.053);
  for(let n=0;n<7;n++)p.B(2.251+.134*n,.916,-.616,.052,1.773,.388,'#373832','solid')
 }else for(let v of [-2.621,2.612])p.B(v,1.136,.068,.134,2.243,.28,'#b3a88e')
}
function southernEdge(put,solid,barrier,vehicle){
 const a=PI/2+.026;
 const x=2251.272,z=1044.857;
 barrier(x,z,PI/2-.078,3.412,1.476);put(x,z,d=>carrier(x,z,d));
 barrier(2251.148,1024.807,PI/2,5.416,.285);put(2251.148,1024.807,d=>gardenSign(2251.148,1024.807,d));
 for(const [s,t,m,h,b]of [
  [1053.332,1060.533,4.735,2.927,1],[1060.542,1065.641,4.754,2.481,2],
  [1067.392,1076.33,4.682,2.443,0],[1076.325,1088.863,4.725,2.789,1],
  [1088.879,1096.851,4.724,2.424,2],[1097.896,1108.817,4.628,2.806,0],
  [1108.818,1117.629,4.694,2.507,0],[1118.557,1134.943,4.753,2.825,0]
 ]){
  const z=(s+t)/2,x=axis(z)-m;
  barrier(x,z,a,t-s,.286);
  put(x,z,d=>courtyardWall(x,z,a,t-s+.031,h,b,d))
 }
 for(let [i,z]of [1054.794,1058.472,1066.588,1078.373,1092.457,1105.48,1112.917].entries()){
  const sign=i%3===0?-1:1,X=axis(z)+sign*(i%2===0?3.751:3.952),rotation=i*.096-.232;
  barrier(X,z,PI/2+rotation,1.474,.495);put(X,z,d=>{if(!d)scooter(X,z,rotation,2+i,ground(X,z))})
 }
 for(let [i,z]of [1075.498,1106.266,1131.821].entries()){
  const X=axis(z)+(i===2?3.841:-3.52);
  vehicle(X,z,i===1?.018:PI+.018,[7,6,11][i])
 }
 for(let [s,t]of [[1047,1062.3],[1062.3,1086.65],[1086.65,1111.738],[1111.738,1133.021]]){
  const Z=(s+t)/2,X=axis(Z)-4.209;
  solid(axis(t)-4.206,t,.092);
  put(X,Z,d=>{
   if(!d){
    post(axis(t)-4.206,t,.072,6.231,.118,'#867a66','fine',6);
    box(axis(t)-4.206,5.873,t,1.032,.069,.087,'#594e43')
   }
   for(let j=0;j<(d?3:1);j++){
    const v=d?(j-1)*.23+.107:0,Y=d?5.861:5.72;
    const at=k=>[axis(s+(t-s)*k)-4.206+v,Y-.537*Math.sin(PI*k),s+(t-s)*k];
    for(let k=0;k<8;k++)beam(at(k/8),at((k+1)/8),d?.011:.023,d?.011:.023,cable,'fine',4)
   }
  })
 }
 put(2273.478,1082.28,d=>{
  if(d)return;
  plane(2277.52,.035,1075.475,42.011,20.266,'#aaa7a0','slate',5.107);
  plane(2277.35,.036,1108.48,42.468,20.646,'#aaada6','slate',5.759)
 });
 // The smaller second red frame behind the restaurant is legible in
 // silhouette only, so it is not assigned to another named premises.
 const U=axis(1071.827);
 solid(U+4.25,1071.827,.091);solid(U-4.25,1071.827,.091);
 put(U,1071.827,d=>{
  if(d)return;
  const P=planar(U,1071.827,PI+.026);
  for(let s of [-1,1])P.B(4.25*s,2.779,0,.131,5.558,.132,'#60473e','solid');
  P.B(0,5.174,0,8.631,.987,.212,'#843c35','solid',true);
  for(let y of [4.714,5.653])P.B(0,y,.111,8.596,.046,.041,'#b88559')
 })
}

