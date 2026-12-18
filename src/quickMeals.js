// Real business names and publicly documented buildings/floors. All art,
// placements, room sizes, counters and meals are our own game interpretation.
import {mats,atlas,nightPaint,labelFace,post,oval,ring,beam,quad,PI,TAU,seeded,F} from './siteKit.js';
import {store} from './anchorShops.js';
import {diskTop} from './retail.js';

const dark='#303836',pale='#fff4e4',wood='#b27b53',milk='#e2bb89',amber='#f6b932';
const red='#b53827',cedar='#865538',pine='#22614c',brass='#daa852',silver='#b8baba';
function menu(){
 if(mats.kitchenMenus)return;
 const sections=['香酥鸡块','鸡肉卷','脆皮鸡排堡','薯条小食','芝士牛肉堡','双层汉堡','冰爽饮品','早餐热咖啡','红茶拿铁','珍珠奶茶','柠檬绿茶','四季春茶'];
 const panel=atlas('kitchenMenus',[4,3,448,337],sections,(g,w,h,t,i)=>{
  let j=i%4,r=seeded(i+3003),tea=i>=8,col=tea?pine:i<4?red:'#644538';
  g.fillStyle=tea?'#f1e9d4':i>3?'#32261f':'#fff9ee';g.fillRect(0,0,w,h);
  g.fillStyle=tea?'#cce0c4':i<4?'#fbe7cd':'#523b30';g.beginPath();g.arc(w*.5,h*.47,121,0,TAU);g.fill();
  g.fillStyle=tea?'#cba34b':i<4?'#aa2c21':'#fdd575';
  g.font='bold 23px '+F;g.fillText('0'+(j+1),39,32);
  const pill=(x,y,W,H,a,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,W,H,a);g.fill()};
  if(i>=6){
   const C=['#513529','#ead4b2','#dca778','#d9b590','#a6b25c','#dfa454'][i-6];
   g.fillStyle=C;g.beginPath();g.moveTo(153,81);g.lineTo(295,81);g.lineTo(281,227);g.lineTo(168,227);g.fill();
   pill(147,66,155,21,11,'#fffcf0');pill(165,91,9,102,4,'#ffffff70');
   pill(183,123,82,42,21,tea?'#32705a':'#96512c');
   g.fillStyle='#f5edd2';g.font='bold 24px '+F;g.fillText(tea?'茶':'饮',224,145);
   if(tea){pill(229,13,14,55,6,'#345f52');for(let n=0;n<28;n++){let x=177+r()*99,y=201+r()*22;g.beginPath();g.arc(x,y,5+r()*3,0,TAU);g.fillStyle=i===9?'#44322d':'#6a783a';g.fill()}}
  }else if(i===3){
   for(let n=0;n<22;n++){g.save();g.translate(164+n*5.88,149);g.rotate((r()-.5)*.57);pill(-5,-99+r()*26,11,112,4,n%2?'#ffcd48':'#e9a636');g.restore()}
   pill(152,135,145,89,12,red);pill(194,169,62,10,5,'#ffdf9b')
  }else if(i<2){
   for(let n=0;n<(i?2:6);n++){
    g.save();g.translate(i?178+n*85:152+n%3*66,145+(i?0:Math.floor(n/3)*55-26));g.rotate(i?-.6:n*.72);
    pill(-34,i?-83:-25,70,i?161:56,23,i?'#f2c982':n%2?'#bb6626':'#db8d39');
    for(let j=0;j<17;j++)pill(-26+r()*51,i?-67+r()*110:-19+r()*34,7,4,2,'#ffdfa6aa');g.restore()
   }
  }else{
   pill(123,191,201,40,21,'#d78c3e');pill(112,168,222,27,16,'#9bba4a');pill(115,136,219,41,18,'#6e3523');
   pill(126,125,204,18,7,'#fbc03e');pill(121,106,208,19,10,'#c54325');
   pill(119,52,210,59,[66,66,12,12],'#eba454');
   for(let n=0;n<47;n++)pill(146+r()*152,63+r()*32,7,3,2,'#ffe2a3')
  }
  g.fillStyle=i>=4&&i<8?'#ffdfac':col;g.font='bold 42px '+F;g.fillText(t,w/2,284,w-32)
 });
 nightPaint(panel,1.18)
}
function drink(h,u,y,v,tea=false){
 const [X,Z]=h.P(u,v),Y=h.y+y,r=.088;
 beam([X,Y,Z],[X,Y+.236,Z],.062,r,tea?milk:'#fff4dc','litWall',12);
 diskTop(X,Y+.235,Z,r+.007,.018,tea?pine:pale);
 diskTop(X,Y+.060,Z,.082,.074,tea?pine:red);
 beam([X,Y+.25,Z],[X+.026,Y+.366,Z],.008,.008,tea?'#263c28':red,'fine',6);
 if(tea)for(let i=0;i<9;i++){
  let t=i*TAU/9;post(X+.065*Math.sin(t),Z+.065*Math.cos(t),Y+.014+i%2*.012,.016,.01,'#493229','litWall',5)
 }
}
function tray(h,u,v,variant){
 const {P,B,y}=h,Y=y+.848;
 B(u,.825,v,.759,.046,.486,variant===1?cedar:variant?pine:'#813a2f');
 B(u,.849,v,.705,.006,.441,'#f6edd9');
 if(variant===2){
  drink(h,u-.15,.855,v,true);drink(h,u+.143,.855,v-.076,true);
  B(u+.157,.865,v+.098,.199,.016,.094,pale);return
 }
 const [x,z]=P(u-.169,v-.039);
 for(const [i,c]of ['#d99547','#6d8e42','#7f3a24','#ddbb3e','#df9544'].entries())
  diskTop(x,Y+.006+i*.035,z,.124+.007*(i%3),i===4?.054:.032,c,'litWall',12);
 for(let i=0;i<12;i++){
  let a=i*2.41;oval(x+Math.sin(a)*.079,Y+.201,z+Math.cos(a)*.066,.011,.005,pale,'litWall',6)
 }
 B(u+.041,.889,v+.086,.13,.084,.171,red);
 for(let i=0;i<7;i++)B(u+.04+(i%3-1)*.042,.962+i*.003,v+.073+(i%2)*.051,.031,.16+i*.01,.033,amber);
 drink(h,u+.218,.855,v-.074)
}
function booth(h,u,v,style,flip){
 const {B,S,L,P,y,chair}=h,tea=style===2,colour=tea?pine:style===1?'#ab7240':'#aa4635';
 S(u,.396,v,1.28,.79,.82,wood,'deckTimber');B(u,.764,v,1.394,.091,.926,tea?'#e9d7ad':'#f1cfa0');
 for(let side of [-1,1]){
  S(u,.294,v+side*.938,1.402,.588,.592,colour,'litWall');
  B(u,.829,v+side*1.217,1.423,.856,.142,colour);
  B(u,.602,v+side*.941,1.391,.087,.596,tea?'#91a184':'#bd7f59');
  for(let j=-2;j<=2;j++)B(u+j*.244,.97,v+side*1.141,.02,.456,.016,tea?'#528472':'#ca9866');
  chair(u,v+side*.958,u,v,u-Math.sign(u)*1.178,v+side*.954,1.356)
 }
 tray(h,u,v,style);
 const [x,z]=P(u,v);post(x,z,y+2.765,1.29,.015,dark,'fine',5);
 beam([x,y+2.513,z],[x,y+2.79,z],.307,.111,tea?pine:flip?dark:colour,'litWall',16);
 oval(x,y+2.502,z,.31,.31,'#fff4c9','litDecor',19)
}
export function quickMeal(k,x,z,y,w,d,a,style=0){
 menu();
 const tea=style===2,wy=k.s.id==='wy',tone=tea?pine:style===1?'#41372d':red;
 const name=['肯德基','麦当劳','1点点'][style];
 const subtitle=tea?(wy?'金街 109':'16 幢 122'):style===1?'1F':wy?'1F   1001':'13 号楼 1F';
 const h=store(k,{name,subtitle,x,z,y,w,d,a,tone,id:114+style,floor:tea?0:1});
 const {B,S,label,line,P,L,f}=h;
 const counter=-(f-2.171);
 const wall=-f+.279;
 const woodTone=tea?'#ae895c':style===1?'#865c42':'#b14732';
 B(0,1.944,wall,w-.46,3.84,.137,tea?'#dae5d1':style===1?'#483628':'#eee0ce');
 for(let j=-2;j<=2;j++){
  B(j*(w-.74)*.185,1.165,wall+.217,(w-.74)*.171,2.346,.348,silver);
  B(j*(w-.74)*.185,1.64,wall+.4,(w-.74)*.15,.899,.028,'#47514e');
  for(let n=0;n<3;n++)B(j*(w-.74)*.185,1.304+n*.292,wall+.429,(w-.74)*.152,.035,.042,pale)
 }
 // Four separate illustrated, back-lit menu panels and a matching pickup desk.
 const tile=(w-1.143)/4,faceV=wall+.622;
 for(let i=0;i<4;i++){
  const U=(i-1.5)*tile;
  B(U,2.891,faceV,tile-.02,1.497,.163,dark);
  const [x,z]=P(U,faceV+.088);labelFace('kitchenMenus',i+style*4,x,y+2.891,z,tile-.116,1.344,a)
 }
 S(0,.501,counter,w-1.14,1.028,1.067,woodTone,'deckTimber');
 B(0,1.044,counter,w-1.064,.101,1.176,tea?'#f0d9ac':pale);
 B(0,.823,counter+.546,w-1.2,.035,.047,'#ffdead','litDecor');
 for(let j=-17;j<=17;j++)B(j*(w-1.39)/34,.466,counter+.543,.036,.599,.032,tea?'#916d42':style===1?'#c38446':'#813e2e');
 for(let a of [-1,1]){
  const u=L*.531*a;
  label(a<0?'点 餐':tea?'取 茶':'取 餐',u,.641,counter+.563,1.218,.395,tone);
  if(a<0){
   B(u,1.267,counter,.143,.416,.126,dark);
   B(u,1.595,counter,.887,.566,.119,dark);
   label('欢迎光临',u,1.601,counter+.068,.827,.449,tone)
  }else{
   for(let i=-1;i<=1;i++){
    B(u+i*.452,1.352,counter,.39,.502,.356,i%2?'#e2bd86':pale);
    B(u+i*.452,1.501,counter+.181,.316,.063,.019,tone);
    for(let e of [-1,1])line(u+i*.452+e*.111,1.608,counter,u+i*.452+e*.088,1.755,counter,.012,wood);
    line(u+i*.452-.088,1.755,counter,u+i*.452+.088,1.755,counter,.012,wood)
   }
  }
 }
 for(let i=-2;i<=2;i++)drink(h,i*.246,1.101,counter+.24*(i%2),tea);
 if(tea){
  for(let j=-2;j<=2;j++){
   const [X,Z]=P(j*.52,counter-.858);
   diskTop(X,y+1.041,Z,.224,.53,['#a97a45','#8d6344','#7f9049','#deb579','#896748'][j+2]);
   diskTop(X,y+1.574,Z,.231,.042,silver)
  }
  for(let i=0;i<3;i++)label(['热饮','少冰','常温'][i],L-.487,1.41+i*.404,.12,.609,.253,tone)
 }else{
  // A freestanding ordering terminal faces the entrance.
  const u=-1.468,v=f-1.53;
  S(u,1.083,v,.61,2.138,.26,dark,'litWall');
  B(u,1.539,v+.144,.534,.967,.044,pale);
  label('自助点餐',u,1.889,v+.175,.491,.157,tone);
  for(let j=0;j<2;j++)for(let e of [-1,1]){
   const [x,z]=P(u+.116*e,v+.173);labelFace('kitchenMenus',style*4+2*j+(e<0?0:1),x,y+1.254+j*.287,z,.208,.207,a)
  }
  B(u,.918,v+.194,.322,.116,.14,silver)
 }
 for(let t of [-1,1]){
  const u=t*(L-1.218);
  booth(h,u,.262,style,t>0);
  if(!tea&&d>9.7)booth(h,u,3.102,style,t<0);
  for(let j=0;j<12;j++)B(t*(L-.237),1.615,-1.27+j*.297,.075,3.194,.092,wood,'deckTimber')
 }
 h.mark(name+' · 柜台',.321,1.391,-.033,-.037)
}
