// All package designs and illustrations below are original vector paintings.
// Nothing here is a cropped shop photo, an advert or a link to an outside service.
import {mats,material,canvas,grain,box,beam,quad,post,plane,face,shade,PI,TAU,clamp,seeded,atlas,nightPaint,labelFace,F} from './siteKit.js';
import {showcase} from './retailIdentity.js';
import {packages} from './retailStock.js';
const title=['麦穗','咸香','薄脆','轻盐','原谷','醇香','水乡','小榨','海风','老抽','甜橙','茉莉','牧场','浓醇','清新','山茶','绘彩','奇妙','柔韧','家居','阳光','甄选','香草','家乡'];
const small=['WHEAT','PEANUTS','WAFERS','CRACKERS','OATMEAL','CACAO','RICE','CANOLA','SEA SALT','SOY SAUCE','ORANGE','JASMINE','MILK','YOGURT','LIME','CAMELLIA','COLOUR','PLAY','SOFT','HOME','MANGO','NUTS','ICE CREAM','DUMPLINGS'];
const circle=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()};
const oval=(g,x,y,r,d,a,c)=>{g.beginPath();g.ellipse(x,y,r,d,a,0,TAU);g.fillStyle=c;g.fill()};
const rounded=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const cream='#fff3d7',ink='#243932';
function artwork(g,w,h,i,colour){
 const d=g.createLinearGradient(0,0,w*.7,h);d.addColorStop(0,colour);d.addColorStop(.356,colour);d.addColorStop(1,'#273e40');
 g.fillStyle=d;g.fillRect(0,0,w,h);
 const dark=[6,8,12,15,18].includes(i);
 const paper=dark?'#276a75':'#fff4de',s0=dark?'#519089':'#503122';
 const a=i%6;
 g.fillStyle=colour;g.fillRect(4,5,w-7,h-33);
 g.save();g.translate(w/2,h*.64);g.rotate((a-2.5)*.058);
 circle(g,0,0,w*.408,'#fff3c882');
 circle(g,0,0,w*.354,'#fffbed');
 if([8,10,11,14,15,20].includes(i)){
  let c=[8,11,14].includes(i)?'#7dab3f':i===15?'#e48687':'#f2a72a';
  circle(g,-4,3,47,c);circle(g,-5,4,43,cream);
  for(let j=0;j<8;j++){
   let f=TAU*j/8;g.beginPath();g.moveTo(-3.5,3.4);g.arc(-4,3,39,f+.041,f+TAU/8-.032);g.fillStyle=c;g.fill()
  }
  oval(g,24,-38,31,11,-.68,'#336a40')
 }else if(i===12||i===13){
  for(let [y,c]of [[-8,'#82c7d5'],[19,'#7aaa53'],[44,'#468553']])oval(g,-5,y,62,26,-.16,c);
  rounded(g,-26,-20,51,37,3,'#fff5dc');g.fillStyle='#a43626';g.beginPath();g.moveTo(-34,-18);g.lineTo(0,-48);g.lineTo(34,-18);g.fill();
  g.fillStyle='#2d4b54';g.fillRect(-10,-7,19,24)
 }else if(i===16||i===17||i===19){
  for(let j=-2;j<=2;j++)rounded(g,j*19-8,-30+j*4,17,74,4,['#c53c3b','#e88b4e','#e3c75e','#7ab18b','#477f9f'][j+2])
 }else{
  for(let j=0;j<6;j++){
   const a=j*2.399,R=17+j*3;
   let x=Math.cos(a)*R,y=Math.sin(a)*R;
   oval(g,x,y+4,24,15,a,'#934b24');oval(g,x,y,23,14,a,'#e3ab54');oval(g,x-2,y-4,16,8,a,'#f8de99');
   for(let k=-1;k<2;k++)circle(g,x+k*6,y,1.84,'#83512e')
  }
 }
 g.restore();
 rounded(g,13,22,w-26,h*.262,12,paper);
 g.fillStyle=dark?'#fffce8':s0;g.font='900 40px '+F;g.fillText(title[i],w/2,51,w-34);
 g.font='bold 14px Arial';g.fillText(small[i],w/2,83,w-34);
 g.fillStyle=paper;g.font='600 15px '+F;g.fillText('大 丰   •   好 物',w/2,h-25);
 for(let x=7;x<w-7;x+=4){g.fillStyle='#fff7db7c';g.fillRect(x,3,2,8);g.fillRect(x,h-9,2,6)}
 const glass=g.createLinearGradient(0,0,w,0);
 glass.addColorStop(0,'#180c069c');glass.addColorStop(.08,'#fcfff871');glass.addColorStop(.19,'#fff9da0a');glass.addColorStop(.82,'#fff7da18');glass.addColorStop(1,'#2e152777');
 g.fillStyle=glass;g.fillRect(0,0,w,h)
}
export function marketPrint(goods,hue){
 packages(goods,hue,artwork);
 const sale=atlas('aisleSale',[2,3,424,616],['本周特惠','大丰好物','生鲜直送','每日低价','超值换购','当季上新'],(g,w,h,t,i)=>{
  let bg=['#b82824','#103f76','#32805c','#c93f26','#af2521','#a72128'][i];
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#fff2c4';g.font='900 85px '+F;g.fillText(t,w*.5,h*.166,w*.89);
  g.font='600 25px Arial';g.fillText('M A R K E T     •     D A F E N G',w*.5,186,w*.8);
  circle(g,w*.52,h*.59,149,'#ffdaa5');circle(g,w*.52,h*.59,133,'#fff8da');
  for(let j of [-1,1,0]){
   const k=[2,6,10,8,13,11][i]+j;
   g.save();g.translate(212+j*78,363+Math.abs(j)*23);g.rotate(j*.291);g.scale(j===0?.757:.55,j===0?.757:.55);g.translate(-80,-140);artwork(g,160,280,k,hue[k]);g.restore()
  }
  g.font='bold 36px '+F;g.fillStyle='#fff6e3';g.fillText('好 生 活    逛 大 润 发',w/2,562,w*.87);
  g.strokeStyle='#ffefa8';g.lineWidth=3;g.strokeRect(11,11,w-22,h-22)
 });nightPaint(sale,.781)
}
export function aisleFlags(){
 for(let s of [-1,1]){
  for(let i=0;i<7;i++){
   const x=s*3.289,z=-35.4-i*10.884,side=s===1?0:1;
   const h=4.124+(i%2)*.13;
   box(x,h,z,1.454,2.137,.049,'#b73a21','litWall');
   for(let t of [-1,1]){
    labelFace('aisleSale',(i+side*3)%6,x,h,z+t*.031,1.449,2.131,t===1?0:PI);
    post(x+.488*t,z,h+1.071,6.015-h-1.071,.011,'#6e736e','fine',5);
    box(x,h+t*1.087,z,1.527,.029,.052,'#c9bfab','martWhite')
   }
  }
 }
}
export function retailCards(){
 const list=['金饰系列','腕表上新','夏日新装','棉麻新品','本周新书','木制玩具','茶与点心','特色小吃','春日花束','咖啡饮品','黑胶唱片','新鲜出炉','初夏花香'];
 const m=atlas('mallCards',[4,4,304,472],list,(g,w,h,t,i)=>{
  const pair=[['#42272d','#bd8759'],['#345c67','#dda773'],['#b2bead','#547967'],['#ba805b','#8b3d42'],['#264b50','#c5a161'],['#37728e','#e6a64a'],['#9f4333','#db9657'],['#72534b','#507267'],['#507580','#e2a0ad'],['#433934','#bd8159'],['#a47142','#235759'],['#bd6c30','#ac4236'],['#79324b','#c19e7b']][i],first=pair[0],second=pair[1];
  const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,first);bg.addColorStop(1,second);g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.lineWidth=1.83;g.strokeStyle='#ffecc689';g.strokeRect(14,14,w-28,h-28);
  g.fillStyle=cream;g.font='bold 50px '+F;g.fillText(t,152,77,268);
  g.font='15px Georgia';g.fillText('D A F E N G    •    D A Y S',152,127);
  g.save();g.translate(w/2,265);
  circle(g,0,0,98,'#ffefcc');circle(g,0,0,90,'#f1dbb5');
  if(i===12){
   rounded(g,-46,-32,92,101,13,first);rounded(g,-21,-69,42,28,6,second);rounded(g,-10,-45,20,15,2,first);rounded(g,-26,0,52,39,4,cream);
   g.fillStyle=first;g.font='bold 15px Georgia';g.fillText('EAU',0,20)
  }else if(i===1){
   rounded(g,-19,-83,38,166,11,first);circle(g,0,0,43,second);circle(g,0,0,37,cream);
   for(let n=0;n<12;n++){const a=n*TAU/12;circle(g,31*Math.sin(a),31*Math.cos(a),2,first)}
   g.strokeStyle=first;g.lineWidth=4;g.beginPath();g.moveTo(-18,-9);g.lineTo(0,0);g.lineTo(9,-22);g.stroke()
  }else if(i===0){
   for(let k of [-1,1]){g.beginPath();g.arc(k*36,0,39,0,TAU);g.strokeStyle=first;g.lineWidth=10;g.stroke();circle(g,k*37,-39,12,second)}
  }else if(i<4){
   g.beginPath();g.moveTo(-38,-63);for(let p of [[-12,-47],[12,-47],[38,-63],[79,-33],[56,-3],[43,-10],[50,70],[-50,70],[-43,-10],[-56,-3],[-79,-33]])g.lineTo(...p);
   g.fillStyle=first;g.fill();g.fillStyle=second;g.fillRect(-21,-20,42,36)
  }else if(i===4){
   for(let s of [-1,1]){g.save();g.rotate(-s*.18);g.fillStyle=s===1?second:first;g.fillRect(s*3,-55,s*61,110);g.restore()}
  }else if(i===5){
   for(const [x,y,c] of [[-51,3,first],[1,3,second],[-25,-49,'#bb5d42']]){
    rounded(g,x,y,49,49,5,c);rounded(g,x+8,y+8,33,33,3,'#fff3d7b0');circle(g,x+24,y+24,10,c)
   }
  }else if(i===7){
   oval(g,0,46,47,10,0,second);g.fillStyle=first;g.beginPath();g.arc(0,-10,61,0,PI);g.fill();
   oval(g,0,-10,61,14,0,cream);oval(g,0,-10,55,10,0,second);
   for(let j=0;j<2;j++){g.beginPath();g.moveTo(4+j*9,-8);g.lineTo(49+j*14,-56);g.lineWidth=5;g.strokeStyle=ink;g.stroke()}
  }else if(i===10){
   rounded(g,-65,-64,107,126,4,first);rounded(g,-54,-53,86,104,2,second);
   circle(g,18,1,59,'#222834');for(const r of [33,39,46,51]){g.beginPath();g.arc(18,1,r,0,TAU);g.strokeStyle='#ffffff22';g.lineWidth=2;g.stroke()}
   circle(g,18,1,19,'#d99651');circle(g,18,1,4,ink)
  }else if(i===11){
   oval(g,0,5,70,36,-.36,second);oval(g,-1,0,67,30,-.36,'#df9943');
   for(let n=-1;n<=1;n++)oval(g,n*26,-5-n*10,6,20,-.81,'#ffe0a3')
  }else if(i===8){
   for(let j=0;j<10;j++){const a=j*TAU/10;oval(g,42*Math.cos(a),42*Math.sin(a),36,16,a,j%2?first:second)}
   circle(g,0,0,21,'#dba136')
  }else{
   g.strokeStyle=first;g.lineWidth=12;g.beginPath();g.arc(51,2,25,0,TAU);g.stroke();
   rounded(g,-56,-26,109,84,23,first);oval(g,0,-26,54,15,0,cream);oval(g,0,-27,48,10,0,second);
   for(let j=-1;j<=1;j++){g.strokeStyle='#ffffef';g.lineWidth=4;g.beginPath();g.moveTo(j*23,-51);g.bezierCurveTo(j*23-16,-60,j*23+19,-69,j*23,-76);g.stroke()}
  }
  g.restore();g.fillStyle=cream;g.font='600 24px '+F;g.fillText(['当 季 精 选','城 市 限 定','今 日 推 荐'][i%3],152,406);
  g.fillRect(105,437,94,1.7)
 });nightPaint(m,.729);
 const shelf=atlas('mallCounter',[3,5,656,272],Array.from({length:13},(_,i)=>i),(g,w,h,t,i)=>{
  showcase(i,g,w,h)
 });nightPaint(shelf,.597)
}


// Long-format counter menus and trade-specific prints. They are legible from
// the thresholds, not dependent on very close 3D product instances.
export function counterArt(){
 if(mats.shopPrints)return;
 const boards=[
  ['金饰系列','黄金','对戒','项链','手链','#473127','#e4b16a','G O L D   &   C R A F T'],
  ['钟表眼镜','镜框','腕表','饰品','礼盒','#19384a','#bfcac8','T I M E   &   O P T I C S'],
  ['夏日新装','短袖','连衣裙','长裤','衬衣','#574b44','#e8cba5','F A S H I O N'],
  ['天然织物','棉麻','针织','休闲','衬衣','#725344','#edc986','N A T U R A L'],
  ['本周好书','散文','旅行','少儿','文学','#164641','#d8995d','B O O K S'],
  ['益智玩具','积木','拼图','手作','绘画','#335477','#ffb65a','P L A Y   /   M A K E'],
  ['茶  点','茉莉茶','梅子饮','芋圆','桂花糕','#3d4834','#f6ba67','T E A   H O U S E'],
  ['今日小食','鱼汤面','馄饨','小吃','热汤','#93362a','#e5b15a','L O C A L   S N A C K S'],
  ['鲜花花束','郁金香','雏菊','绣球','向日葵','#456350','#ebad9f','F L O W E R S'],
  ['今日咖啡','美式','拿铁','手冲','可可','#452e25','#d8925a','C O F F E E   B A R'],
  ['音像唱片','黑胶','专辑','爵士','古典','#273848','#c99260','R E C O R D S'],
  ['新鲜出炉','香酥饼','牛角包','吐司','曲奇','#8a4e2a','#f5ca73','B A K E R Y'],
  ['初夏花香','橙花','雪松','白茶','茉莉','#62334b','#c48974','S C E N T S']
 ];
 const m=atlas('shopPrints',[2,7,928,240],boards,(g,w,h,b,j)=>{
  let [name,...v]=b;const back=b[5],accent=b[6],cream='#fff0ce';
  let wash=g.createLinearGradient(0,0,w,0);wash.addColorStop(0,back);wash.addColorStop(.18,back);wash.addColorStop(.99,'#26302f');g.fillStyle=wash;g.fillRect(0,0,w,h);
  g.strokeStyle=accent;g.lineWidth=2.33;g.strokeRect(8,8,w-16,h-16);g.strokeRect(16,16,w-32,h-32);
  g.fillStyle=cream;g.font='bold 42px '+F;g.fillText(name,143,97,224);
  g.fillStyle=accent;g.font='18px Georgia';g.fillText(b[7],143,151,193);
  g.fillRect(66,188,156,2.4);g.fillRect(263,34,1.5,h-68);
  for(let i=0;i<4;i++){
   let cx=354+i*153;g.save();g.translate(cx,101);
   circle(g,0,0,57,cream);circle(g,0,0,51,accent);circle(g,0,0,47,'#faefd5');
   if(j===12){
    rounded(g,-23,-14,46,44,5,back);rounded(g,-8,-27,16,15,2,accent);rounded(g,-12,-34,24,11,2,back);rounded(g,-15,-3,30,19,2,cream)
   }else if(j<2){
    g.strokeStyle='#805332';g.lineWidth=6;g.beginPath();g.arc(0,4,25+i,0,TAU);g.stroke();
    circle(g,0,-22,11,accent);circle(g,-2,-26,4,'#fff')
   }else if(j<4){
    rounded(g,-20,-25,40,53,3,back);for(let s of [-1,1]){g.save();g.rotate(s*.51);rounded(g,-s*21-8,-14,18,27,3,back);g.restore()}
    circle(g,0,-24,9,cream);g.fillStyle=accent;g.fillRect(-11,-3,22,11)
   }else if(j===4||j===5){
    for(let s of [-1,1]){g.save();g.rotate(-.19*s);rounded(g,s>0?1:-33,-24,32,49,5,s>0?back:accent);g.fillStyle=cream;g.fillRect(s>0?6:-27,-12,19,2);g.restore()}
   }else if(j===7||j===11){
    if(j===7){
     circle(g,0,1,35,'#be713a');circle(g,0,0,30,'#f6d488');
     let R=seeded(i+582);for(let n=0;n<8;n++){g.strokeStyle='#fff5c5';g.lineWidth=2.7;g.beginPath();g.arc(R()*15-8,R()*15-7,8+R()*14,.6,5.77);g.stroke()}
     for(let n=0;n<7;n++){circle(g,R()*30-15,R()*24-14,4+n%3,n%2?'#8d5432':'#7a993c')}
     g.strokeStyle='#5a362d';g.lineWidth=3.2;for(let a of [0,6]){g.beginPath();g.moveTo(2+a,1);g.lineTo(34+a,-37);g.stroke()}
    }else{
     for(let a=-1;a<=1;a++){
      oval(g,0,a*14,34,16,.44,'#b8762b');oval(g,-1,a*14-4,32,14,.44,'#eda342');
      for(let x of [-11,0,11])oval(g,x,a*14-6+x*.36,6,1.6,-.64,'#ffe5aa')
     }
    }
   }else if(j===8){
    for(let k=0;k<9;k++){const a=k*TAU/9;oval(g,Math.cos(a)*19,Math.sin(a)*19,18,9,a,k%2?accent:'#bd6046')}
    circle(g,0,0,10,'#fff5b1')
   }else if(j===10){
    circle(g,0,0,38,'#232528');for(let n of [15,19,25,31]){g.strokeStyle='#62625d';g.lineWidth=1.6;g.beginPath();g.arc(0,0,n,0,TAU);g.stroke()}
    circle(g,0,0,12,accent);circle(g,0,0,3,cream)
   }else{
    g.strokeStyle=back;g.lineWidth=5;g.beginPath();g.arc(19,6,11,0,TAU);g.stroke();
    rounded(g,-24,-11,46,39,10,back);oval(g,0,-11,23,7,0,cream);oval(g,0,-11,20,5,0,accent);
    for(let a=-1;a<=1;a++){g.strokeStyle=accent;g.lineWidth=2.8;g.beginPath();g.moveTo(a*9,-19);g.bezierCurveTo(a*9-8,-27,a*9+5,-28,a*9,-35);g.stroke()}
   }
   g.restore();g.font='bold 26px '+F;g.fillStyle=cream;g.fillText(v[i],cx,189,130)
  }
 });nightPaint(m,.91)
}
