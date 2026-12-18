// All graphics are local. A SKU has one price, one drawing and one size
// across a near 3-D package, distant shelf and the end of a gondola.
import {material,mats,atlas,nightPaint,quad,box,post,beam,seeded,TAU,F,grain,labelFace,PI} from './siteKit.js';
import {attract} from './retailIdentity.js';
const alt=['#bc7835','#a62d2f','#69342d','#276b75','#597144','#bb8552','#a46b37','#cc6337','#428d91','#762c32','#ca5240','#5f8d4d','#7c999f','#374b87','#365d8d','#467566','#bd593c','#386f84','#9f6682','#517459','#e37824','#8e502d','#7b4b73','#385698'];
const second=['#366f74','#876d3e','#cb493a','#d5a544','#326890','#453941','#4d866c','#d19f3d','#29436b','#a86434','#deab3e','#a28447','#529269','#618aa9','#8c5477','#87717b','#3c736c','#a65230','#567998','#668598','#a74756','#4a794d','#517383','#9f4245'];
let colors;
const bottle=i=>[7,9,10,11,14,15].includes(i%24);
const code=(id,row,slot)=>((id^((row+(slot>=6?1:0))%2))%24)+24*((id+row*2+Math.floor(slot/4))%3);
const price=i=>(Math.round((3.9+((i%24)*7.9)%26+Math.floor(i/24)*1.2)*10)*.1).toFixed(2);
const height=(i,n,u)=>.264+.111*(.5+.5*Math.sin(i*19.713+n*5.42+u*.177));
function icon(g,x,y,a,b,c){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()
}
function alternate(g,w,h,name,k,c,r){
 const style=Math.floor(k/24),id=k%24;
 const R=(x,y,W,H,p)=>{g.fillStyle=p;g.fillRect(x,y,W,H)};
 const txt=(s,x,y,size,p)=>{g.font='bold '+size+'px '+F;g.fillStyle=p;g.fillText(s,x,y,w-17)};
 R(0,0,w,h,c);
 if(style===1){
  R(9,8,142,261,'#f6ecd0');R(11,12,138,65,c);
  txt(name,80,43,37,'#f9f2dc');txt(['原味','精选','家常','分享装'][id%4],80,96,19,c);
  R(9,215,142,42,c);txt('味道 · 日常',80,237,17,'#fff0d1')
 }else{
  for(let j=0;j<5;j++){
   g.fillStyle=j%2?'#ffffff10':'#24242413';g.fillRect(32*j,0,32,h)
  }
  R(0,18,160,7,'#f5c57a');txt(name,80,59,43,'#fff4d3');
  R(18,84,124,1.6,'#efdaa8');txt('日 常 甄 选',80,242,16,'#ffeec4')
 }
 const milk=id===12||id===13,home=id>=14&&id<=19;
 if(home){
  for(let j=0;j<7;j++){
   let a=j*TAU/7;icon(g,80+Math.cos(a)*30,158+Math.sin(a)*30,15+6*r(),15,'#e7f0e8d7');
   icon(g,80+Math.cos(a)*33,152+Math.sin(a)*30,7,9,'#86b8c596')
  }
  icon(g,80,158,23,21,'#d7af58')
 }else if(milk||id===8||id===11){
  icon(g,78,151,49,42,'#b0d9dc');icon(g,77,180,52,22,'#5a9068');
  R(61,134,38,43,'#fffbe6');R(59,130,42,10,'#a33c23');R(77,155,10,23,'#38636b')
 }else if(id===2||id===3||id===5){
  for(let j=0;j<4;j++){
   g.save();g.translate(78,137+13*j);g.rotate(-.17);R(-49,-10,98,20,'#774226');R(-49,-8,97,9,'#e2b367');R(-49,4,97,3,'#fff3bd');g.restore()
  }
 }else{
  const fruit=id===10||id===20,main=fruit?'#e28b31':'#c68c4b';
  for(let j=0;j<8;j++){
   const t=j*2.399,X=80+Math.sin(t)*(11+j*4.6),Y=160+Math.cos(t)*(12+j*4);
   icon(g,X,Y,20,17,'#754121');icon(g,X,Y-2,19,16,main);
   icon(g,X-4,Y-8,8,3,'#fcd392');if(fruit)icon(g,X+9,Y-17,9,4,'#5a9141')
  }
 }
 for(let x=2;x<w;x+=5)R(x,h-10,2,7,'#fffdf067');
 const edge=g.createLinearGradient(0,0,w,0);
 for(let [a,c] of [[0,'#32171387'],[.085,'#fff9bd2b'],[.34,'#ffffeb05'],[.871,'#ffffff1e'],[1,'#3128217b']])edge.addColorStop(a,c);
 R(0,0,w,h,edge);grain(g,w,h,7,r)
}
function frozenArt(g,w,h,i){
 const ice=i%24===22,style=~~(i/24),r=seeded(82431+i);
 const bg=ice?['#a45239','#664883','#497892'][style]:['#29738a','#93503d','#3a745b'][style];
 const text=(str,y,max,size,c)=>{g.font='bold '+size+'px '+F;g.fillStyle=c;g.fillText(str,w/2,y,max)};
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,bg);grad.addColorStop(.63,bg);grad.addColorStop(1,'#273a4c');
 rect(0,0,w,h,grad);
 rect(5,6,w-10,h-12,'#fff5de');rect(8,9,w-16,h-18,bg);
 text(ice?'冰淇淋':'手工水饺',46,132,34,'#fffde8');
 text(ice?['香 草 味','雪 融 巧 克 力','海 盐 牛 乳'][style]:['韭 菜 鲜 肉','玉 米 鲜 肉','白 菜 鲜 肉'][style],82,121,16,'#ffe2a0');
 icon(g,80,163,67,63,'#ffefc5');icon(g,80,163,62,58,'#d5ede4');
 if(ice){
  g.fillStyle='#cb7d31';g.beginPath();g.moveTo(48,154);g.lineTo(81,224);g.lineTo(112,154);g.fill();
  for(let i=0;i<5;i++)for(let j=0;j<5-i;j++)icon(g,58+j*11+5.5*i,166+i*10,4,3,'#ffe4ae');
  for(let [x,y,c] of [[58,153,'#e49891'],[94,151,'#fad294'],[78,128,style===1?'#8f5431':'#fff2ce']]){
   icon(g,x,y,23,21,c);icon(g,x-5,y-9,11,5,'#fffced85');
   for(let i=0;i<8;i++)icon(g,x+r()*26-13,y+r()*24-12,2,2,'#7e45358a')
  }
 }else{
  for(let j=0;j<5;j++){
   let x=47+(j%3)*32+(j>2?14:0),y=141+(j>2?39:0)+r()*8;
   g.save();g.translate(x,y);g.rotate((r()-.45)*1.83);icon(g,0,3,24,15,'#a39b7f');
   icon(g,0,0,23,15,'#eee1be');icon(g,0,-3,20,12,'#fffce3');
   for(let i=-3;i<=3;i++)icon(g,i*6,-11+i*i*.83,2.8,4.1,'#cfbf99');g.restore()
  }
  for(let i=0;i<17;i++)icon(g,44+74*r(),141+58*r(),2.4,2.8,'#5f8d4b')
 }
 text(ice?'ICE  CREAM':'DUMPLINGS',243,134,16,'#fff4d5');
 for(let x=3;x<w;x+=5)rect(x,h-14,2,9,'#ffe9b87f');
 grain(g,w,h,8,r)
}
export function packages(goods,hue,art){
 colors=hue.concat(alt,second);
 const list=Array.from({length:72},(_,i)=>goods[i%24]);
 const p=atlas('packageFront',[9,8,160,280],list,(g,w,h,t,i)=>{
  if(i%24>=22)frozenArt(g,w,h,i);else if(i<24)art(g,w,h,i,hue[i]);else alternate(g,w,h,t,i,colors[i],seeded(4759+i))
 });
 nightPaint(p,.57);attract(p,.215);
 const prices=atlas('marketPrice',[8,9,222,67],list,(g,w,h,t,i)=>{
  const deal=i%7===3||i%9===1;
  g.fillStyle=deal?'#ffed8c':'#fffbe9';g.fillRect(0,0,w,h);
  g.fillStyle=deal?'#c33522':'#316655';g.fillRect(1,1,8,h);
  g.font='bold 18px '+F;g.fillStyle='#242f2b';g.fillText(t,47,19,56);
  g.font='bold 34px Arial';g.fillStyle=deal?'#ae1c19':'#252c31';g.fillText('¥'+price(i),149,35,132);
  for(let j=0;j<17;j++){g.fillStyle='#43362e';g.fillRect(19+3.32*j,36,j%3===2?2.8:1.24,17)}
  g.font='7px Arial';g.fillText('69 028 '+(78354+i*21),47,60,67)
 });
 nightPaint(prices,.577);attract(prices,.19)
}
function paintRow(g,w,h,id,end){
 const a=mats.packageFront.map.image,b=mats.marketPrice.map.image,pad=end?4:0,count=end?6:11;
 const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
 rect(0,0,w,h,'#292928');
 for(let j=0;j<4;j++){
  const y=h-(j+.085)*h/4,d=h/4,dx=(w-2*pad)/count;
  const grad=g.createLinearGradient(0,y-d,0,y);grad.addColorStop(0,'#231c1a');grad.addColorStop(.54,'#887965');grad.addColorStop(1,'#433b32');
  rect(0,y-d+3,w,d-4,grad);
  for(let i=0;i<count;i++){
   const slot=end?i*2:i,k=code(id,j,slot),H=height(k,j,slot)/.451*d,X=pad+(i+.5)*dx,W=dx*.876;
   const r=bottle(k),q=y-H,W0=W*.86;
   if(r){
    rect(X-W*.21,q,W*.42,H*.25,'#e9edd9');rect(X-W*.416,q+H*.177,W*.832,H*.823,colors[k])
   }
   g.drawImage(a,k%9*160,Math.floor(k/9)*280,160,280,X-(r?W0:W)*.5,q+(r?H*.26:0),r?W0:W,r?H*.664:H)
  }
  rect(0,y,w,d*.117,'#dbd9c7');rect(0,y+d*.068,w,d*.04,'#807769');
  if(!end)for(let k=0;k<3;k++){
   const idx=code(id,j,1+k*4),W=d*.537;
   g.drawImage(b,idx%8*222,Math.floor(idx/8)*67,222,67,w*(k+.5)/3-W*.5,y-.9,W,W*.30)
  }
  const shade=g.createLinearGradient(0,y-d,0,y-d*.554);shade.addColorStop(0,'#100b096a');shade.addColorStop(1,'#1d151300');
  rect(0,y-d,w,d*.446,shade)
 }
}
export function stockedRows(goods){
 for(let end of [false,true]){
  const m=atlas(end?'endDisplay':'groceryRow',[4,6,end?284:484,352],goods,(g,w,h,t,i)=>paintRow(g,w,h,i,end));
  nightPaint(m,.537);attract(m,.186)
 }
}
export function endTags(id,row,x,y,z,s){
 for(let k=0;k<2;k++)labelFace('marketPrice',code(id,row,k*6+2),x+s*(k-.5)*.632,y,z+s*.091,.284,.088,s>0?0:PI)
}
export function productLine(id,y,s,row){
 for(let t=0;t<3;t++){
  const k=t*4+1;
  labelFace('marketPrice',code(id,row,k),s*.762,y-.028,(k-5)*.213,.256,.078,s*PI/2)
 }
 for(let k=0;k<11;k++){
  const sku=code(id,row,k),z=(k-5)*.213,C=colors[sku],h=height(sku,row,k);
  if(bottle(sku)){
   const x=s*.558;
   post(x,z,y,h*.783,.073,C,'litWall',6);
   beam([x,y+h*.783,z],[x,y+h*.963,z],.073,.043,C,'litWall',6);
   post(x,z,y+h*.958,.027,.038,sku%2?'#eee6d4':'#446c61','martWhite',6);
   post(x,z,y+.055,h*.51,.075,'#fff0d1','martWhite',6);
   labelFace('packageFront',sku,x+s*.078,y+h*.453,z,.119,h*.583,s*PI/2)
  }else{
   const x=s*(.569+.013*Math.sin(8.43*k+sku)),w=.172+.014*(sku%3-1);
   box(x,y+h*.5,z,.171,h,w,C,'litWall');
   labelFace('packageFront',sku,x+s*.088,y+h*.501,z,w-.002,h*.989,s*PI/2)
  }
 }
}
export function topArt(m,index,x,y,z,w,d,a=0){
 const [cols,rows]=mats[m].userData.grid;
 const u=(index%cols+.009)/cols,v=1-(Math.floor(index/cols)+.013)/rows,U=u+.982/cols,V=v-.974/rows;
 const at=(i,j)=>[x+i*w*Math.cos(a)-j*d*Math.sin(a),y,z+j*d*Math.cos(a)+i*w*Math.sin(a)];
 quad([at(-.5,.5),at(.5,.5),at(.5,-.5),at(-.5,-.5)],'#fff',m,[u,V,U,V,U,v,u,v],[0,1,0])
}
export function freshSkin(){
 if(mats.orchard)return;
 const material0=material('orchard',null,{shadow:false});
 nightPaint(material0,.604);
 const before=material0.onBeforeCompile;
 material0.customProgramCacheKey=()=> 'crated-fruit-v3';
 material0.onBeforeCompile=(s,g)=>{
  before.call(material0,s,g);
  s.vertexShader='varying vec3 fruitP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fruitP=position;');
  s.fragmentShader='varying vec3 fruitP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   {
    float peel=fract(sin(dot(floor(fruitP*367.),vec3(5.53,45.56,29.03)))*717.1);
    vec3 eye=normalize(vViewPosition);
    vec3 key=normalize((viewMatrix*vec4(normalize(vec3(.36,.91,.181)),0.)).xyz);
    float ndl=clamp(dot(normalize(normal),key),0.,1.);
    float spec=pow(max(.0,dot(normalize(normal),normalize(key+eye))),28.);
    vec3 color=diffuseColor.rgb;
    float blend=1.-smoothstep(4.,10.,length(vViewPosition));
    outgoingLight=outgoingLight*.68+color*(.135+.486*ndl+.088*peel*blend);
    outgoingLight+=vec3(.22,.193,.159)*spec*(.68+.41*peel*blend);
   }
   #include <opaque_fragment>`)
 }
}

