// B1 Jiajiayue. The floor and tenant are documented; the marked
// circulation and fixtures are a playable interpretation, not a tenant plan.
import {box,post,beam,quad,oval,ring,plane,face,material,mats,atlas,canvas,nightPaint,F,sign,labelFace,placard,seeded,PI,TAU,shade,chunkGroup} from './siteKit.js';
import {floorTile,diskTop,pot} from './retail.js';
import {marketPaint,shelf,mound,stockModel,cartPrototype} from './market.js';
import {bakeDisplay,fishCounter,seafoodIce} from './foodHall.js';
import {basement as Y,groceryBox as bounds} from './liftPlan.js';
const berry='#af2928',cream='#fff0d7',ink='#384740',sage='#37765a',dark='#253535',silver='#bbc5b8',wheat='#c78e4b';
const label=['家家悦超市','果蔬鲜市','面包工坊','冷藏鲜奶','鲜活水产','粮油米面','休闲零食','纸品家清','酒水饮料','熟食小厨','收银出口','自助收银','会员服务','手推车','冷冻食品','日用百货'];
const sub=['JIAJIAYUE','FRESH MARKET','BAKERY','CHILLED','SEAFOOD','GROCERY','SNACKS','HOME CARE','BEVERAGES','KITCHEN','CHECKOUT','SELF CHECKOUT','SERVICE','CARTS','FROZEN','HOUSEHOLD'];
const paint=()=>{
 marketPaint();if(mats.jjySigns)return;
 const m=atlas('jjySigns',[4,4,445,159],label,(g,w,h,text,j)=>{
  const C=j===1?sage:j===2||j===9?'#854928':j===3||j===4||j===14?'#17576a':j>4&&j<9?'#35453f':berry;
  g.fillStyle=C;g.fillRect(0,0,w,h);g.fillStyle='#fff9ec';g.font='bold 65px '+F;g.fillText(text,w/2,h*.402,w-45);
  g.font='bold 21px Arial';g.fillText(sub[j].split('').join(' '),w/2,h*.768,w-40);
  g.fillStyle='#ffe7a7';g.fillRect(18,20,3,h-40);g.fillRect(w-21,20,3,h-40)
 });nightPaint(m,.872);
 placard('jjyLanes',Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')),berry,'#ffefda',6,177,143)
}
const y=h=>Y+h;
function gondola(k,x,z,j){
 const w=5.864,d=3.004;
 k.solid(x,y(.428),z,w,.863,d,'#66503d','litWall');
 box(x,y(.59),z,w+.042,.565,d+.04,'#c2894b','deckTimber',2.2);
 box(x,y(.922),z,w+.17,.149,d+.126,ink,'litWall');
 for(let n=-5;n<=5;n++)for(let q of [-1,1])box(x+n*.514,y(.41),z+q*1.515,.046,.674,.059,'#a46538','litWall');
 const produce=k.s.fruit??=Array.from({length:12},(_,i)=>mound(i));
 for(let a=-1;a<=1;a++)for(let b of [-1,1]){
  let X=x+a*1.872,Z=z+b*.729,t=(j+(a+1)*3+(b===1?2:0))%12;
  box(X,y(1.023),Z,1.79,.112,1.42,['#ae5c35','#c9a14d','#afb945','#758434'][t%4],'litWall');
  k.instance(produce[t],X,Z,y(1.061),23.3,3.16);
  labelFace('freshCards',t,X,y(.99),z+1.587*b,.651,.387,b>0?0:PI);
  box(X,y(1.066),z+b*1.401,1.731,.119,.082,'#855432','litWall')
 }
 for(let a of [-1,1]){
  let X=x+a*1.635;
  post(X,z,y(.971),1.192,.024,ink,'fine',6);
  box(X,y(2.187),z,1.199,.726,.052,sage,'litWall');
  for(let b of [-1,1])labelFace('freshCards',(j+(a+1)*3+(b===1?2:0))%12,X,y(2.187),z+b*.034,1.159,.683,b>0?0:PI)
 }
}
function department(x,z,id,W=4.8,H=3.568){
 box(x,y(H),z,W+.055,1.055,.129,ink,'litWall');
 for(let s of [-1,1]){
  labelFace('jjySigns',id,x,y(H),z+s*.074,W,1.017,s>0?0:PI);
  post(x+s*W*.39,z,y(H+.52),4.596-H-.511,.023,ink,'fine',5)
 }
}
function lobby(k){
 // A clear axis through the foyer, the checkout bank and the centre aisle.
 for(let s of [-1,1]){
  let x=s*31.78;
  k.solid(x,y(2.15),-46.56,47.605,4.311,.312,'#e4ddce','martWhite');
  box(x,y(1.51),-46.392,46.922,2.718,.12,'#4a665a','litWall');
  box(x,y(1.47),-46.301,46.875,2.689,.064,'#aac9c3','screenGlass');
  for(let j=0;j<12;j++){
   const X=s*(9.87+3.942*j);
   box(X,y(1.541),-46.203,.071,2.761,.12,silver,'martWhite');
   box(X,y(1.032),-46.162,3.989,.135,.088,berry,'litWall');
   if(j%3===1)labelFace('jjySigns',[2,1,4,9][~~(j/3)],X,y(2.031),-46.127,3.638,1.026,0)
  }
  for(let n=0;n<2;n++)k.solid(s*(3.021+n*4.251),y(.912),-47.088,.124,1.84,.594,'#9aa797','martWhite');
  for(let n=0;n<5;n++){
   const u=s*(10.348+n*4.731),id=s>0?n:n+5;
   k.solid(u,y(.472),-52.735,1.311,.944,3.807,n>2?'#455957':berry,'litWall');
   box(u,y(.991),-52.727,1.429,.117,3.852,'#ccd2ca','martWhite');
   box(u,y(1.084),-53.142,1.188,.078,2.676,'#394141','litWall');
   box(u,y(1.439),-51.784,.612,.443,.127,dark,'litWall');
   box(u,y(1.387),-51.853,.527,.329,.023,'#c6f8df','litDecor');
   box(u,y(1.211),-51.783,.056,.42,.11,ink,'litWall');
   post(u+.413,-52.451,y(1.034),1.988,.033,silver,'fine',6);
   box(u+.414,y(2.892),-52.458,.819,.791,.094,berry,'litWall');
   for(let n of [-1,1])labelFace('jjyLanes',id,u+.414,y(2.892),-52.458+n*.056,.773,.689,n>0?0:PI);
   if(n<2)continue;
   for(let l=0;l<6;l++)box(u+.135*(l-2.5),y(1.298),-53.481,.122,.328,.138,l%2?cream:'#e58244','martWhite')
  }
  department(18.11*s,-55.148,s<0?11:10,6.549,3.601);
 }
 box(0,y(3.637),-46.57,34.65,1.432,.73,berry,'litWall');
 box(0,y(2.904),-46.54,34.712,.117,.899,'#fff2ce','martLight');
 sign('家 家 悦 超 市',0,y(3.694),-46.193,8.684,1.105,0,{fg:'#fff9ed',shadow:true});
 sign('↑   超市入口',8.471,y(3.634),-46.189,3.968,.733,0,{fg:cream});
 sign('↑   收银出口',-8.471,y(3.634),-46.189,3.976,.685,0,{fg:cream});
 sign('←  直梯   B1 – 4F　　出口  ↑',0,y(3.671),-46.954,11.366,.883,PI,{fg:'#fff8db'});
 sign('←   客梯',-2.41,y(2.64),-29.858,5.101,1.177,PI,{fg:cream,bg:'#845530'});
 const cart=cartPrototype();
 for(let i=0;i<5;i++){
  const x=14.699+i*.911;
  for(let j=0;j<8;j++)k.instance(cart,x,-42.142+.414*j,Y,25,3.436);
  k.wall(x,-40.663,.642,4.171,y(1.114),Y)
 }
 department(16.561,-42,13,5.278,3.424);
 k.solid(-16.022,y(.578),-41.428,10.716,1.143,2.145,berry,'litWall');
 box(-16.022,y(1.184),-41.428,10.879,.089,2.311,'#e8dec6','martWhite');
 for(let j=-1;j<=1;j++){
  const u=-16.055+3.342*j;
  box(u,y(1.461),-41.67,.039,.487,.07,ink,'litWall');box(u,y(1.663),-41.641,.641,.452,.112,dark,'litWall');
  box(u,y(1.633),-41.579,.566,.377,.022,'#7fabb6','litDecor')
 }
 department(-16.022,-41.44,12,6.352,3.47);
 for(let j=0;j<2;j++)for(let s of [-1,1]){
  const X=s*(32.229+11.757*j);
  k.solid(X,y(1.219),-33.541,10.81,2.425,.959,'#786559','litWall');
  for(let n=0;n<12;n++)for(let t=0;t<5;t++){
   const u=X+(n-5.5)*.874;
   box(u,y(.373+t*.446),-34.048,.848,.417,.071,t%2?'#e7dfc4':'#ccb592','martWhite');
   box(u-.261,y(.381+t*.446),-34.092,.095,.117,.038,dark,'litWall')
  }
  sign('存包柜',X,y(2.92),-33.984,3.46,.7,PI,{fg:cream,bg:'#6b564a'})
 }
}
function ceiling(k){
 const {x,z,w,d}=bounds;
 floorTile(k,x,z,w,d,Y,'#eeeade');
 box(x,y(4.736),z,w,.25,d,'#dddcd4','martWhite');
 for(let s of [-1,1]){
  k.solid(s*(w*.5-.107),y(2.34),z,.216,4.728,d,'#d6e7dc','martWhite');
  k.solid(x,y(2.34),z+s*(d*.5-.107),w,4.728,.214,'#e9dfd2','martWhite');
  for(let j=0;j<20;j++){
   let X=s*(4.41+2.619*j);
   box(X,y(4.535),z,.075,.104,d,'#798279','litWall');
   if(j%2)continue;
   for(let i=0;i<10;i++){
    let u=-34.231-8.81*i;
    box(X,y(4.382),u,.258,.117,7.028,ink,'litWall');
    box(X,y(4.311),u,.219,.051,6.977,'#fffae8','martLight')
   }
  }
  for(let i=0;i<11;i++){
   const u=-31.71-i*8.587;
   box(0,y(4.488),u,w,.153,.11,'#a99887','litWall');
   if(i%3===1){
    box(s*24.626,y(4.103),u,47.326,.394,1.011,'#deded1','martWhite');
    for(let j=0;j<5;j++)box(s*(5.03+9.63*j),y(3.895),u,2.392,.043,.572,'#7e9088','litWall')
   }
  }
  for(let X of [4.827,48.22])for(let u of [-55.75,-84.46,-104.41]){
   let a=s*X;
   k.solid(a,y(2.246),u,.926,4.526,.913,'#e6dbbf','martWhite');
   box(a,y(1.166),u,.963,2.261,.954,'#ae9565','deckTimber',2.6);
   box(a,y(2.481),u,.978,.36,.975,s<0?berry:sage,'litWall');
   box(a,y(2.733),u,.979,.046,.976,warm,'martLight')
  }
 }
 for(let a of [-3.31,3.31])for(let t of [-51.62,-61.29,-70.88,-80.504,-90.168,-99.81,-109.388]){
  plane(a,y(.015),t,.104,7.565,'#cc9867','base');plane(a-.216,y(.015),t,.046,7.565,'#76513e','base')
 }
}
const warm='#fff6d8';
function shopFloor(k){
 const models=Array.from({length:20},(_,j)=>stockModel(j));
 for(let i=0;i<8;i++){
  let x=-10.99-i*4.716;
  for(let [j,zc] of [-68.664,-89.976].entries()){
   let id=(i+4*j)%10;shelf(k,x,zc,id,6,models,Y);
   if(i%2===0)department(x-1.817,zc+7.427,[6,5,8,7,8,15,7,6][i/2+j*4],5.346,3.33)
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)gondola(k,11.911+i*10.027,-62.56-j*7.226,j*4+i);
 for(let a=0;a<3;a++)department(11.411+15.302*a,-59.436,1,5.131,3.322);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=11.62+i*10.168,z=-86.37-j*4.271;
  k.solid(x,y(.51),z,2.779,1.031,4.044,'#dadfd4','martWhite');
  box(x,y(.947),z,2.871,.201,4.151,'#71a4a9','martWhite');
  for(let a of [-1,1])for(let n=0;n<10;n++){
   let u=x+.661*a,v=z+.394*(n-4.5);
   box(u,y(1.099),v,1.194,.115,.364,['#a95033','#b3bea6','#4b9b92','#dcaf6d'][(i+j+n)%4],'litWall');
   box(u,y(1.175),v,.441,.048,.248,white,'martWhite')
  }
  box(x,y(1.229),z,2.887,.066,4.138,'#d4efee','clearPane');
  for(let a of [-1,0,1])box(x+a*1.439,y(1.217),z,.054,.112,4.194,silver,'litWall');
  if(!j)department(x,z+2.119,i%2?14:3,4.328,3.46)
 }
 for(let s of [-1,1]){
  k.solid(s*54.119,y(1.4),-82.631,1.524,2.79,62.99,s<0?dark:'#28546a','litWall');
  for(let j=0;j<23;j++){
   let z=-54.1-j*2.718;
   labelFace('groceryRow',s<0?(3+j)%20:12+j%2,s*53.322,y(1.434),z,2.677,2.341,-s*PI/2);
   if(s>0)box(53.266,y(1.422),z,.043,2.379,2.691,'#a7dcf2','clearPane')
  }
 }
 for(let j=0;j<13;j++){
  let x=-44.698+7.45*j;
  k.solid(x,y(1.287),-116.986,7.327,2.557,1.916,j<4?'#7e4d2c':j<7?berry:'#1b636e','litWall');
  for(let t of [-1,1])labelFace('groceryRow',j<4?2:j<7?7:23,x+t*1.749,y(1.374),-115.979,3.471,1.966);
  box(x,y(2.667),-116.54,7.424,.083,1.696,warm,'martLight');
  if(j%2===0)labelFace('jjySigns',j<4?2:j<7?9:4,x,y(3.546),-116.055,5.82,1.231)
 }
 for(let i=0;i<3;i++)bakeDisplay(k,-42.93+i*9.197,Y,-106.014,i);
 for(let i=0;i<2;i++)bakeDisplay(k,-13.628+i*10.019,Y,-106.014,i,true);
 fishCounter(k,9.632,Y,-106.014);seafoodIce(k,23.104,Y,-106.013);seafoodIce(k,36.8,Y,-106.013,1)
}
const white='#f9f9ed';
export function jiajiayue(k){
 paint();k.detail(0,-74,Y+1.677,103,3.248,()=>{ceiling(k);lobby(k);shopFloor(k)});
 for(let [name,x,z,w,d]of [['果蔬鲜市',27,-69.12,47,22],['零食与粮油',-28.39,-69.12,46,21.35],['家清与百货',-28.44,-89.67,46,21.317],['冷藏鲜奶',27.45,-90.483,46.7,20.074],['鲜活水产',22.65,-108.41,44.36,16.866],['面包工坊',-34.87,-108.416,30.15,16.86],['熟食小厨',-9.92,-108.41,20,16.861],['收银出口',0,-52.97,78,9.382]]){
  k.name('家家悦 · '+name,x,z,w,d,Y)
 }
 k.name('吾悦 B1 · 家家悦超市',0,-74,111.2,89,Y);
 for(let [name,x,z,yaw,pitch]of [['家家悦入口',-.054,-33.365,0,.084],['会员服务',-12.616,-37.314,-.627,-.025],['收银出口',-7.568,-57.948,-2.673,.074],['果蔬鲜市',7.522,-60.384,.987,-.019],['零食与粮油',-13.339,-60.765,.023,-.055],['冷藏鲜奶',16.62,-78.942,-.386,.01],['熟食小厨',-9.491,-102.631,-.821,-.069],['鲜活水产',8.392,-101.045,.192,-.027],['面包工坊',-31.294,-101.626,-.418,-.09]])k.mark('家家悦 · '+name,x,z,yaw,pitch,Y);
 const routes=k.s.footTraffic??=[];
 for(let [x,z,u,v,n]of [[-.91,-34.78,-.91,-111.22,5],[1.78,-46,1.78,-102,4],[-46.86,-58.42,44.311,-58.42,5],[-48,-100.21,47,-100.21,5],[-6.58,-80.768,49,-80.768,3],[-16.072,-111.217,-40.93,-111.217,2],[16.629,-63.814,16.629,-97,2]])routes.push([[[x,z],[u,v]],n,Y])
}
