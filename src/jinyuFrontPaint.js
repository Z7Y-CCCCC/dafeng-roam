// Repainter for the Yuhong West Road photographs, not street imagery.
// Text on a product advertisement is expressly not a POI or search term.
import {PI,seeded,mats,atlas,nightPaint,grain,F} from './siteKit.js';
const script='STXingkai,KaiTi,STKaiti,'+F;
export function jyPaint(){
 if(mats.jyBoard)return;
 const r=seeded(20713);
 nightPaint(atlas('jyBoard',[3,3,608,226],['seed','clinic','noodle','garage','blue','foot','green','blank','boutique'],(g,w,h,key)=>{
  const rect=(c,x=0,y=0,W=w,H=h)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const line=(words,x,y,sz,gap,c,font=F,stroke=null,stretch=1)=>{
   g.save();g.translate(x,y);g.scale(stretch,1);g.font='bold '+sz+'px '+font;g.lineJoin='round';
   g.shadowColor='#080805aa';g.shadowOffsetY=4.1;g.shadowOffsetX=2.4;g.shadowBlur=4;
   g.fillStyle=c;g.lineWidth=sz*.064;g.strokeStyle=stroke||c;
   for(let i=0;i<words.length;i++){
    const a=(i-(words.length-1)/2)*gap;
    if(stroke){g.lineWidth=sz*(key==='blue'?.107:.064);g.strokeText(words[i],a,0);g.shadowColor='transparent'}
    g.fillText(words[i],a,0)
   }g.restore()
  };
  const ribs=(base,vertical=false,d=8)=>{
   rect(base);for(let i=0;i<(vertical?w:h);i+=d){
    if(vertical){rect('#00000034',i,0,1.6,h);rect('#fff7de1e',i+2,0,1.6,h)}
    else{rect('#10090959',0,i,w,1.7);rect('#fffcec38',0,i+2,w,1.4)}
   }
  };
  if(key==='seed'){
   ribs('#185536',false,7.6);
   line('农家福',235,107,100,121,'#fff7e8',F,null,.97);line('种业',486,114,73,78,'#fff7e8');
  }else if(key==='blue'){
   rect('#325c96');
   for(let y=-8;y<h+9;y+=18)for(let x=-4;x<w+9;x+=19){
    const p=g.createRadialGradient(x-3.2,y-3.8,1,x,y,10.6);
    p.addColorStop(0,'#93b3d4');p.addColorStop(.67,'#537caf');p.addColorStop(1,'#284979');
    rect(p,x-9.5,y-9,19,18)
   }
   line('蓝色经典',166,77,48,62,'#313c78',script,'#edeafc',1.08);
   line('·',312,77,49,54,'#e1e1db');
   line('天之蓝',452,74,59,78,'#ffca4a',script,'#8f5f1e',1.16);
   // The street tree hides a character in the business name. Only the
   // unoccluded product description is used on the lower line.
   line('超市',174,159,31,44,'#493979',F,'#dfd4f8',1.19);
   line('名烟名酒',374,159,31,44,'#493979',F,'#dfd4f8',1.19);
  }else if(key==='clinic'){
   ribs('#1e2a62',true,5.2);line('小杨口腔',304,106,116,144,'#fff9ef',script,null,1.08)
  }else if(key==='noodle'){
   ribs('#d7ab4b',true,11);
   line('老成都',198,56,51,64,'#efe1bf',script,'#503423',1.79);
   line('担担面',299,144,86,103,'#fff1c7',script,'#3a2519',1.69);
   g.beginPath();g.ellipse(493,56,55,24,.03,0,PI);g.fillStyle='#ad4c35';g.fill();
   g.beginPath();g.ellipse(493,55,55,10,0,0,PI*2);g.fillStyle='#ffddd0';g.fill()
  }else if(key==='garage'){
   ribs('#ca8024');
   for(const [i,color]of ['#355a3b','#407ea5','#bf4e39','#285b39','#347ca8'].entries())
    line('机油快修站'[i],171+i*88,63,75,78,color);
   for(const [rad,c]of [[40,'#f1db59'],[29,'#3c7351'],[18,'#faf0b9'],[8,'#2a383d']]){
    g.fillStyle=c;g.beginPath();g.arc(66,66,rad,0,PI*2);g.fill()
   }
   g.beginPath();g.moveTo(0,h);g.lineTo(82,116);g.lineTo(w,116);g.lineTo(w,h);g.fillStyle='#21548c';g.fill();
   line('钱龙汽修',354,165,61,79,'#fffaeb');
   g.lineWidth=4;g.strokeStyle='#e7eadb';g.beginPath();g.moveTo(80,172);g.quadraticCurveTo(125,125,184,162);
   g.lineTo(138,162);g.quadraticCurveTo(110,160,80,172);g.stroke()
  }else if(key==='foot'){
   rect('#e5a031');rect('#a33831',44,60,77,88);rect('#ffd295',54,72,6,64);line('陈勇脚艺',358,112,99,111,'#fff9e7',script,'#734023')
  }else if(key==='green'){
   rect('#47892e');line('水果直销',298,88,81,112,'#ffda54');rect('#19251e',0,168,w,58);
   line('水果直接批发',285,196,32,45,'#84d288')
  }else if(key==='blank'){
   rect('#b44d4d');rect('#e3ddd0',0,0,535,170);rect('#ded5c7',12,8,502,147);
   for(let j=0;j<200;j++)rect('#43362616',r()*w,r()*h,1+r()*3,10+r()*36)
  }else{
   rect('#d8c2a1');rect('#927f69',371,112,211,39);rect('#bfa98c',375,120,208,30);
   line('BOUTIQUE',157,126,24,22,'#312a22','Georgia')
  }
  const glaze=g.createLinearGradient(0,0,0,h);
  glaze.addColorStop(0,'#fff6d528');glaze.addColorStop(.25,'#fff6de05');glaze.addColorStop(.93,'#160e1114');glaze.addColorStop(1,'#080b144a');
  rect(glaze);grain(g,w,h,9,r)
 }),.53);
 // Closed roll door, privacy curtain, stacked drink cartons and a recessed
 // workshop are deliberately opaque. The flats and shops are not enterable.
 const panes=['shutter','curtain','cartons','workshop','produce','sand'];
 atlas('jyGlass',[2,3,556,288],panes,(g,w,h,key)=>{
  const rect=(c,x=0,y=0,W=w,H=h)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  if(key==='shutter'){
   rect('#cfc7b7');for(let y=0;y<h;y+=6.2){
    rect('#847969',0,y,w,1);rect('#efe7d6',0,y+1.3,w,1.42);rect('#b6ad9f',0,y+5,w,.8)
   }
   const edge=g.createLinearGradient(0,0,w,0);
   for(const [a,c]of [[0,'#161613a2'],[.054,'#2822193a'],[.48,'#fff5df0e'],[.95,'#45382e23'],[1,'#110f0c6f']])edge.addColorStop(a,c);
   rect(edge)
  }else if(key==='curtain'){
   rect('#776e62');
   for(let x=0;x<w;){
    const dx=11+r()*9,p=g.createLinearGradient(x,0,x+dx,0);
    p.addColorStop(0,'#736d60');p.addColorStop(.53,'#cec9af');p.addColorStop(1,'#918f7d');
    rect(p,x,0,dx+.8,h);x+=dx
   }
   rect('#36424438')
  }else if(key==='sand'){
   rect('#cdb594');g.fillStyle='#352e26';g.beginPath();g.roundRect(26,23,193,h+30,[81,77,0,0]);g.fill();
   g.fillStyle='#534a3e';g.beginPath();g.roundRect(250,20,274,248,[0,0,0,91]);g.fill();
   rect('#736b55',468,20,29,245);rect('#b29a7e',499,20,16,245);
   for(const [y,t]of [[71,11],[87,19],[103,6],[119,34],[135,10],[151,8],[167,11],[183,21],[199,32],[215,36]])rect('#c4b998',428-t,y,2*t,17)
  }else if(key==='workshop'){
   rect('#1a1614');rect('#43342a',0,0,71,h);rect('#342923',76,0,94,h);rect('#322a23',474,0,82,h);
   rect('#762d20',343,0,63,h);rect('#c0a47e',352,51,45,175);g.font='bold 30px '+F;g.fillStyle='#7a2f29';
   for(let i=0;i<4;i++)g.fillText('汽车快修'[i],374,77+i*41);
   for(let j=0;j<4;j++){rect('#261e19',63,198+j*22,37,21);rect('#80492b',64,201+j*22,35,8)}
   rect('#100e0c85')
  }else{
   rect('#252621');
   const produce=key==='produce';
   for(let i=0;i<14;i++){
    const x=8+i*39,H=18+~~(r()*39);
    for(let j=0;j<1+~~(r()*3);j++){
     let y=h-(j+1)*H,cols=['#94714c','#5a6859','#845244','#506074','#582b29','#6f593b'];
     rect(cols[~~(r()*cols.length)],x,y,36,H-2);rect('#efdda180',x+4,y+3,13,6);rect('#00000047',x+26,y,8,H);
     if(produce)for(let k=0;k<19;k++){g.fillStyle=['#b64b38','#a73424','#c48c46','#9caa4b'][~~(r()*4)];g.beginPath();g.arc(x+4+r()*29,y-r()*14,3.9,0,2*PI);g.fill()}
    }
   }
   rect('#a489632b',0,0,156,71);rect('#9474542e',372,0,200,76)
  }
  const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#06070adb');s.addColorStop(.28,'#130e1020');s.addColorStop(.81,'#15120b0b');s.addColorStop(1,'#160e124f');
  rect(s);grain(g,w,h,11,r)
 })
}
