// Original artwork for the Jinfeng / Jianye blocks. No imported shop photographs.
import {T,mats,material,canvas,grain,seeded,PI,TAU,F,atlas,nightPaint} from './siteKit.js';
import {homePaint} from './homePaint.js';
// Category labels for illustrative stalls, never invented local tenants.
export const shopSigns=[
 ['鱼汤面','大丰早餐','手擀面 · 馄饨','b43f2d'],['小笼包','现做现蒸','汤包 · 稀饭','b85c27'],['黄桥烧饼','早点','甜馅 · 咸馅','ad392d'],['家常菜','本帮','炒菜 · 盖饭','1b615d'],
 ['女装','春夏','换季上新','914454'],['棉麻服饰','棉麻','款式自选','335665'],['童装','宝宝','纯棉 · 童鞋','de7155'],['针织衫','四季','毛衣 · 围巾','916c49'],
 ['家纺布艺','窗帘','量尺 · 定做','237e81'],['窗帘','布艺','成品 · 订制','86404b'],['棉布','面料','里布 · 花布','295782'],['家居软装','窗纱','卷帘 · 纱帘','946034'],
 ['床品','家纺','纯棉 · 被套','b53d3a'],['被褥','床品','棉被 · 蚕丝','295995'],['毛巾浴巾','纯棉','毛巾 · 浴巾','744c70'],['婚庆用品','床品','套件 · 婚庆','b82e37'],
 ['五金水电','电料','日用 · 工具','205493'],['小家电','维修','配件 · 零售','216288'],['钟表修理','修配','换带 · 电池','464b48'],['木地板','建材','安装 · 养护','813d27'],
 ['鞋类','皮鞋','单鞋 · 凉鞋','984a3b'],['童鞋','慢跑','运动 · 休闲','c87521'],['帆布鞋','运动','舒适 · 轻便','325589'],['箱包','旅行','皮具 · 箱包','77483d'],
 ['日用百货','日用','批发 · 零售','9f3a29'],['文印','打字','复印 · 装订','2d5f89'],['文具','纸品','文具 · 书包','317884'],['缝纫辅料','针线','纽扣 · 花边','476044'],
 ['鲜花','花艺','花束 · 绿植','9d4964'],['茶叶','茗茶','绿茶 · 红茶','326453'],['粮油','杂粮','米面 · 干货','9f5e2b'],['南北货','本地','果脯 · 点心','9b4a2e']
];
export const clothColors=['#2e5c71','#d9a15c','#b36260','#549187','#bdcecb','#995469','#ab9162','#c1b2ab'];
export const groceryTags=['红富士','蜜橘','香梨','西瓜','鲜桃','蓝莓','青菜','番茄','青椒','紫甘蓝','柠檬','葡萄','草鸡蛋','白豆腐','花生米','香菇'];
export function quarterPaint(){
 if(mats.laneShop)return;
 homePaint();
 const r=seeded(501984);
 const paint=(g)=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const series=n=>Array.from({length:n},(_,i)=>i);
 const draw=(g,s,x,y,sz,c,width,font=F,bold=700)=>{g.fillStyle=c;g.font=bold+' '+sz+'px '+font;g.fillText(s,x,y,width)};
 material('laneChip',canvas(672,512,(g,w,h)=>{
  const b=paint(g);
  b(0,0,w,h,'#c4bfb8');
  for(let i=0;i<14;i++)for(let j=0;j<16;j++){
   const x=48*i,y=32*j;
   b(x+.3,y+.8,46.5,30.12,['#e9e4dd','#f2f0e8','#f3f0e9','#f1eee7','#f8f4eb'][~~(r()*5)]);
   b(x+2,y+1.2,43.9,.97,'#ffffff97');b(x+46,y+1,1.2,29,'#9a958f74')
  }
  for(let j=0;j<37;j++){
   let x=r()*w,y=r()*h,H=21+r()*142,q=g.createLinearGradient(x,y,x+3.9,y+H);
   q.addColorStop(0,'#97795426');q.addColorStop(1,'#66593a00');b(x,y,1.3+r()*9,H,q)
  }
  grain(g,w,h,16,r)
 }));
 material('laneRoad',canvas(896,896,(g,w,h)=>{
  const b=paint(g);b(0,0,w,h,'#aaa99f');
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=i*w/3,y=j*h/4;
   b(x+1,y+1,w/3-2.5,h/4-2.2,['#dad8ce','#d8d7cf','#d7d6ce','#d6d5cc'][~~(r()*4)]);
   b(x+2,y+2,w/3-4,.9,'#fffef7');b(x+2,y+1,.82,h/4-2,'#f5edde')
  }
  for(let a=0;a<7;a++){
   g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);g.strokeStyle='#807f785d';g.lineWidth=1.12;
   for(let j=0;j<13;j++){x+=r()*24-8;y+=r()*21-8;g.lineTo(x,y)}g.stroke()
  }
  for(let i=0;i<790;i++){let x=r()*w,y=r()*h;b(x,y,r()*9,.77+r()*2.06,i%2?'#534f4223':'#fffffc40')}
  grain(g,w,h,34,r)
 }),{shadow:false});
 nightPaint(atlas('laneShop',[4,8,456,109],shopSigns,(g,w,h,[t,l,s,c],i)=>{
  const b=paint(g);b(0,0,w,h,'#'+c);
  let sh=g.createLinearGradient(0,0,0,h);sh.addColorStop(0,'#08080c37');sh.addColorStop(.18,'#ffffff04');sh.addColorStop(.72,'#ffffff0d');sh.addColorStop(1,'#00000025');b(0,0,w,h,sh);
  if(i%3===0)for(let x=1;x<w;x+=5)b(x,0,.9,h,'#12060217');
  b(0,4,w,1.4,'#f8f2dc8b');b(0,h-6,w,1.3,'#f8f2dc8b');
  if(i%4!==1){
   g.strokeStyle='#ffebbd';g.lineWidth=1.8;g.beginPath();g.arc(43,51,30.4,0,TAU);g.stroke();
   draw(g,l,43,53,19,'#ffdb93',54)
  }
  g.save();g.shadowColor='#25151872';g.shadowOffsetY=2.2;
  draw(g,t.split('').join(i%2?' ':' '),i%4===1?228:255,47,i%3===1?54:58,i%3===0?'#ffde85':'#fffaeb',i%4===1?387:327,i%5===1?'KaiTi, '+F:F);
  g.restore();draw(g,s,i%4===1?228:255,86,16,'#fff6dd',355,F,500)
 }),.865);
 nightPaint(atlas('laneArch',[3,2,294,276],series(6),(g,w,h,i)=>{
  let b=paint(g);b(0,0,w,h,'#e8e1cc');
  g.beginPath();g.moveTo(12,h-10);g.lineTo(12,106);g.bezierCurveTo(12,-14,w-12,-14,w-12,106);g.lineTo(w-12,h-10);g.closePath();g.clip();
  let d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,'#283c4d');d.addColorStop(.5,i%2?'#698ca4':'#93a7aa');d.addColorStop(1,'#374448');b(0,0,w,h,d);
  for(let j=0;j<9;j++){let y=131+r()*69;b(j*w/9,y,w/9+1,h-y,'#19293350')}
  if(i%3)for(let j=0;j<51;j+=4)b((i%2?0:206)+j,96,3,h,'#eed9af80');
  g.fillStyle='#ffffff17';g.beginPath();g.moveTo(155,0);g.lineTo(234,0);g.lineTo(82,h);g.lineTo(0,h);g.closePath();g.fill();
  for(let j=0;j<=4;j++){let x=j*w/4;b(x-6,0,11,h,'#344856');b(x-4,0,6,h,'#e3e9df')}
  for(let y of [89,183,251]){b(0,y,w,9,'#485760');b(0,y+1,w,5,'#e8eee8')}
  for(let j=-2;j<=2;j++){g.beginPath();g.strokeStyle='#cbd4ce';g.lineWidth=3;g.moveTo(w/2,91);g.lineTo(w/2+Math.sin(j*.6)*165,90-Math.cos(j*.6)*138);g.stroke()}
 }),.69,true);
 nightPaint(atlas('laneNumber',[5,5,155,139],series(25),(g,w,h,i)=>{
  const b=paint(g);b(0,0,w,h,'#1e537d');g.lineWidth=2.6;g.strokeStyle='#f5faf4';g.strokeRect(6,6,w-12,h-12);
  draw(g,'幸福小区',w/2,26,19,'#e9fff8',136);
  draw(g,''+(i+1),w/2,83,86,'#fffef1',129,'Arial')
 }),.45);
 nightPaint(atlas('laneWeigh',[2,2,328,122],['0.000','0.635','1.120','2.055'],(g,w,h,t,i)=>{
  const b=paint(g);b(0,0,w,h,'#152e2b');b(6,6,w-12,h-12,'#203d33');
  draw(g,'重量  kg',61,24,18,'#f2f6e8',114);
  draw(g,t,153,76,76,'#b8f384',256,'Consolas, monospace',500);
  b(276,18,33,8,'#82c262');b(276,35,33,8,i?'#bbd986':'#df8a57');
  draw(g,'净重',291,87,16,'#a8ceb0',45)
 }),.81);
 nightPaint(atlas('farmHang',[2,2,524,177],['蔬 菜 区','鲜 果 区','副 食 区','公 平 秤'],(g,w,h,t,i)=>{
  const b=paint(g),c=['#216959','#a64734','#986831','#2c6174'][i];
  b(0,0,w,h,c);g.strokeStyle='#ffe9b8';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16);
  draw(g,['01','02','03','秤'][i],85,91,i===3?67:86,'#ffedbb',119,i===3?F:'Georgia');
  b(156,28,2,h-55,'#e8d9b6');draw(g,t,334,69,53,'#fff5d7',301);
  draw(g,['青菜  番茄  椒瓜','四季时令水果','禽蛋  豆品  干货','购物复秤  方便市民'][i],336,128,23,'#ffe7b9',299,F,500)
 }),.39);
 nightPaint(atlas('produceTag',[4,4,204,106],groceryTags,(g,w,h,t,i)=>{
  const b=paint(g);b(0,0,w,h,'#585247');b(5,5,w-10,h-10,i<6?'#f5cf6e':i<12?'#dfedc5':'#fff0d3');draw(g,t,w/2,34,33,'#323127',w-18);
  draw(g,'￥'+[4.5,2.9,3.5,1.8,4,9.9,1.5,3.2,2.8,2.5,4.8,6.5,5.5,2,6,8][i].toFixed(2),83,78,36,'#a33a22',135,'Arial');draw(g,' / 斤',166,81,16,'#41352b',41)
 }),.38);
 nightPaint(atlas('laneCloth',[4,2,344,371],clothColors,(g,w,h,c,i)=>{
  const b=paint(g);b(0,0,w,h,c);
  if(i%4===0||i%4===2)for(let j=0;j<7;j++)for(let l=0;l<5;l++){
   const x=(l+.26+(j%2)*.5)*69,y=(j+.45)*53;
   for(let a=0;a<5;a++){
    let u=x+Math.cos(a*TAU/5)*9,v=y+Math.sin(a*TAU/5)*9;
    g.fillStyle=i%4===0?'#f1e5c880':'#fff3daac';g.beginPath();g.ellipse(u,v,7.8,4.9,a*TAU/5,0,TAU);g.fill()
   }b(x-3,y-3,6,6,'#e8bc67')
  }
  if(i%4===1)for(let j=0;j<14;j++){b(0,28*j,w,5,'#f8ead757');b(j*26,0,4,h,'#87533355')}
  for(let j=0;j<w;j++){let a=.09+.083*Math.cos(j*.24);b(j,0,1,h,'rgba(24,22,38,'+a+')')}
  for(let j=0;j<w;j+=9)b(j,0,1,h,'#ffffff21');for(let j=0;j<h;j+=6)b(0,j,w,.88,'#19090512')
 }),.37);
 nightPaint(atlas('laneNotice',[2,2,460,325],['球台公约','便民服务','今日菜价','露天电影'],(g,w,h,t,i)=>{
  const b=paint(g);b(0,0,w,h,['#176258','#295671','#255949','#6d3629'][i]);
  g.strokeStyle='#ede0b2';g.lineWidth=2;g.strokeRect(9,9,w-18,h-18);
  draw(g,t,w/2,52,44,'#ffeca9',w-44,'KaiTi, '+F);
  let texts=[['邻里切磋　友谊第一','球拍放好，轮流上场','午休时段　请勿打扰','小区活动角'],['修鞋　换拉链　配钥匙','自行车补胎　换气门芯','缝补衣物　裁裤脚','巷口向东'],['青　菜　　1.50 元 ／ 斤','番　茄　　3.20 元 ／ 斤','青　椒　　2.80 元 ／ 斤','新鲜上市　随行就市'],['夏夜 · 社区放映','星期六　晚上七时半','请自带小板凳','如遇下雨顺延']][i];
  for(let j=0;j<4;j++)draw(g,texts[j],w/2,113+j*54,28,j===3?'#ffdb91':'#f6f4e6',w-47,'KaiTi, '+F,500)
 }),.43)
}

