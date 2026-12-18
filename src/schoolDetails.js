// Shared paper ephemera and original display cases for the two smaller schools.
import {T,sim,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,PI,TAU,clamp,seeded,atlas,nightPaint,labelFace,F,sign} from './siteKit.js';
const paper='#f6f0dc',pale='#d6e6e2',ink='#2a4f50',frame='#819292',oak='#946541';
const pens=['#e26548','#3e9bb7','#e7a13c','#3f7565','#d492a9','#6a629e'];
const titles=['校园里的四季','科学小天地','今天我来讲','运动与健康','书香小报','美术作品展','奇妙的声音','想象中的城市','一片叶子的旅行','共读一本书','信息小天地','光与影','科技与生活','社团风采'];
const chalk=['校园四季','角的世界','认识周长','水的形态','发芽日记','圆与面积','平行线','一次函数','元素周期表','节奏与旋律','色彩与明暗','种子发芽','读书小记','输入与输出','光的折射','桥的结构','校园社团'];
export function schoolPrint(){
 const r=seeded(4951);
 const roll=atlas('lessonWall',[3,5,512,337],titles,(g,w,h,t,j)=>{
  const c=['#296d6c','#376384','#b66a3c','#536642','#3d777e','#7a5560'][j%6];
  g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#fff7d9';g.font='bold 35px '+F;g.fillText(t,w/2,43,w-32);
  g.strokeStyle='#fcf4b18f';g.lineWidth=2;g.strokeRect(9,9,w-18,h-18);
  for(let v=0;v<3;v++){
   g.save();g.translate(102+153*v,190);g.rotate(.155*(r()-.5));g.fillStyle=paper;g.fillRect(-68,-103,136,209);
   g.fillStyle=pens[(j+v)%6];g.fillRect(-19,-113,38,16);
   g.fillStyle=c;g.font='bold 19px KaiTi,'+F;g.fillText(chalk[(j+v*3)%chalk.length],0,-74,123);
   let n=(j+v)%4;
   if(n===0){for(let i=0;i<7;i++){g.fillStyle=pens[i%6];g.beginPath();g.arc((r()-.5)*77,(r()-.45)*62,10+14*r(),0,TAU);g.fill()}}
   else if(n===1){g.strokeStyle=c;g.lineWidth=3;for(let i=0;i<3;i++){g.beginPath();g.arc(0,-2,41-i*10,0,TAU);g.stroke()}g.strokeRect(-29,-31,58,58)}
   else if(n===2){
    for(let i=0;i<6;i++){const a=i*TAU/6;g.fillStyle=pens[i];g.beginPath();g.ellipse(29*Math.sin(a),29*Math.cos(a),17,22,-a,0,TAU);g.fill()}
    g.fillStyle='#ffeb99';g.beginPath();g.arc(0,0,17,0,TAU);g.fill()
   }else{
    for(let s of [-1,1]){g.save();g.rotate(-s*.171);g.fillStyle=s>0?'#d69951':'#529da3';g.fillRect(0,-44,s*46,73);g.restore()}
   }
   g.fillStyle='#4d6059';for(let k=0;k<5;k++)g.fillRect(-52,56+k*8,57+45*r(),2);
   g.restore()
  }
  for(let n=0;n<140;n++){g.fillStyle='#fffce824';g.fillRect(r()*w,r()*h,1.7,1.3)}
 });nightPaint(roll,.372);
 const notice=atlas('classNews',[2,3,640,243],['阳光体育节','每周一书','科技艺术节','校园小记者','读书与思考','实验小组'],(g,w,h,t,i)=>{
  const c=['#2e7163','#b2754f','#43678a','#296680','#876547','#3f675d'][i];
  g.fillStyle='#f8f3e1';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,0,w,56);
  g.fillStyle=paper;g.font='bold 29px '+F;g.fillText(t,155,28);g.font='17px '+F;g.fillText('校 园  •  一 周',542,28);
  for(let j=0;j<4;j++){
   g.fillStyle=['#f2e9d1','#c7dedc','#ded6bf','#c4dce5'][j];g.fillRect(19+j*155,71,141,149);
   let x=90+j*155;
   g.fillStyle=c;g.font='600 21px '+F;g.fillText(['看一看','想一想','做一做','写一写'][j],x,96);
   for(let k=0;k<6;k++)g.fillRect(x-58,124+k*13,83+r()*32,2.25)
  }
 });nightPaint(notice,.383);
 const m=atlas('studentBook',[3,2,180,254],['语文','数学','科学','英语','物理','美术'],(g,w,h,t,i)=>{
  let c=['#a54a38','#43778a','#25867c','#4473a8','#358478','#c09934'][i];
  g.fillStyle=c;g.fillRect(0,0,w,h);g.strokeStyle='#fff9de';g.lineWidth=1;g.strokeRect(6,6,w-12,h-12);
  g.fillStyle=paper;g.font='bold 54px KaiTi,'+F;g.fillText(t,w/2,68,w-33);
  g.font='16px '+F;g.fillText('课   堂   笔   记',w/2,113,w-21);
  for(let j=0;j<3;j++){
   let y=175+j*28;g.fillStyle=['#e3b260','#d5e5d4','#528a88'][j];
   g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(54,y-64+j*17,109,y-23);g.lineTo(w,y-35);g.lineTo(w,h);g.lineTo(0,h);g.fill()
  }
 });nightPaint(m,.341);
 const time=material('wallClock',canvas(224,224,(g,W,H)=>{
  g.translate(112,112);g.fillStyle=paper;g.beginPath();g.arc(0,0,111,0,TAU);g.fill();g.lineWidth=9;g.strokeStyle='#324746';g.stroke();
  g.font='bold 19px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#344349';
  for(let j=0;j<60;j++){
   g.fillRect(-1,-103,j%5===0?3:1,j%5===0?11:5);if(j%5===0)g.fillText(j/5||12,0,-78);
   g.rotate(TAU/60)
  }
  g.save();g.rotate(2.168);g.fillRect(-3,-47,6,62);g.restore();g.rotate(-.542);g.fillRect(-2,-70,4,85)
 }),{shadow:false,alphaTest:.53,wrap:false});nightPaint(time,.21)
}
function cover(x,y,z,id){
 const c=id%3,b=Math.floor(id/3),u=(c+.01)/3,v=1-(b+.01)/2,U=u+.98/3,V=v-.98/2;
 quad([[x-.159,y,z+.107],[x+.159,y,z+.107],[x+.159,y,z-.107],[x-.159,y,z-.107]],'#fff','studentBook',[u,v,u,V,U,V,U,v],[0,1,0])
}
function bag(x,z,colour){
 box(x,.526,z,.336,.363,.142,colour,'inside');
 box(x,.712,z,.297,.069,.121,shade(colour,1.183),'inside');
 box(x,.473,z+.084,.271,.158,.048,shade(colour,.657),'inside');
 box(x,.545,z+.114,.257,.019,.012,paper,'inside');
 box(x,.623,z+.074,.127,.044,.012,paper,'inside');
 for(let s of [-1,1])beam([x+s*.133,.708,z],[x+s*.174,.397,z-.087],.018,.021,shade(colour,.521),'inside',5)
}
export function trinkets(x,z,h,i,j,code,r,primary,bookH){
 if(bookH>0)cover(x-.169,bookH+.006,z,(i+j+(primary?0:2))%6);
 if((i*2+j+code*3+(primary?1:0))%7===2)bag(x,z+.628,pens[(i+j+code)%6]);
 if(code===5)return;
 if(code===1){
  box(x+.193,h+.044,z,.359,.038,.123,'#3b4242','inside');
  for(let l=0;l<11;l++)box(x+.044+l*.029,h+.069,z+.008,.022,.021,.093,paper,'inside')
 }else if(code===2){
  post(x+.276,z-.132,h+.013,.146,.063,'#b37546','inside',8);
  for(let n=-2;n<=2;n++)
   beam([x+.276+n*.017,h+.109,z-.132],[x+.276+n*.032,h+.269+r()*.07,z-.14+r()*.033],.009,.008,pens[n+2],'inside',5)
 }else if(code===6){
  box(x+.221,h+.038,z,.253,.057,.201,ink,'inside');post(x+.168,z,h+.067,.246,.013,frame,'fine',6);
  beam([x+.17,h+.287,z],[x+.29,h+.287,z],.011,.011,steel,'fine',5);
  post(x+.268,z,h+.061,.114,.03,'#79b7c2','inside',7)
 }else if((i*3+j)%4===0){
  post(x+.288,z-.155,h+.022,.237,.046,pens[(i+j)%6],'inside',9);
  post(x+.288,z-.155,h+.26,.043,.048,paper,'inside',9)
 }else if(r()>.42){
  box(x+.171,h+.037,z+.044,.253,.041,.082,pens[(i*5+j)%6],'inside');
  box(x+.17,h+.06,z+.052,.251,.006,.009,paper,'inside')
 }
}
const steel='#505d62';
export function classroomDressing(primary,code){
 for(let s of [-1,1]){
  const X=s*5.857,dir=-s*PI/2;
  for(let j=-1;j<=1;j++){
   const z=j*2.331;
   box(X,2.09,z,.055,1.348,1.936,'#b3865b','inside');
   labelFace('lessonWall',code?code+5:((primary?0:3)+(j+1)+(s===1?2:0))%6,X-s*.032,2.086,z,1.83,1.221,dir)
  }
  box(s*5.844,.512,0,.077,.946,7.808,primary?'#b3d4c9':'#bbcec4','inside');
  box(s*5.792,.986,0,.055,.074,7.817,frame,'inside');
  box(s*5.79,.074,0,.055,.147,7.83,steel,'inside')
 }
 face(0,3.227,3.857,.44,.44,'#fff','wallClock',PI);
 for(let n of [-1,1])labelFace('classNews',(n===1?0:1)+(primary?0:2)+(code===5?2:0),n*3.048,2.34,3.855,1.325,.566,PI);
 for(let s of [-1,1]){
  box(3.278*s,1.781,3.844,.452,.543,.097,'#95735a','inside');
  for(let t=0;t<3;t++)box(3.275*s,1.916-t*.152,3.791,.405,.091,.023,paper,'inside')
 }
 if(code===1){
  box(3.741,.536,-3.239,1.84,1.093,.578,'#3a332f','inside');box(3.741,.758,-2.921,1.832,.084,.292,paper,'inside');
  for(let n=0;n<16;n++)box(2.965+n*.105,.809,-2.976,.034,.044,.169,'#253036','inside')
 }
 const c=primary?'#76a4a4':'#487690';
 for(let x of [-1.111,-.727,-.426]){
  box(x,1.146,-3.793,.162,.049,.051,paper,'inside')
 }
 box(.86,.972,-3.07,.223,.033,.102,c,'inside');
 for(let n=-1;n<=1;n++)box(.86,1.002,-3.078+n*.038,.137,.016,.015,n===1?'#dfa9a5':paper,'inside')
}
export function corridorTrim(primary,k,xx,y,zf,j,fl){
 const c=primary?'#c87e42':'#517889';
 let x=xx+(j%2?-1:1)*2.694;
 box(x,y+1.818,zf+.236,1.649,1.02,.112,c,'litWall');
 labelFace('lessonWall',(fl+j+(primary?0:3))%6,x,y+1.816,zf+.297,1.553,.951);
 for(let i=-2;i<=2;i++)box(xx+i*1.066,y+1.991,zf+.206,.051,1.634,.048,'#e8eded','fine');
 box(xx,y+2.464,zf+.223,5.438,.048,.049,'#e8eded','fine');
 box(xx,y+1.054,zf+.201,6.318,.048,.067,c,'fine');
 box(xx,y+.571,zf+.201,3.854,.748,.081,'#ad8561','fine');
 labelFace('classNews',(j+fl)%6,xx,y+.588,zf+.249,3.733,.678);
 for(let s of [-1,1])box(xx+s*3.653,y+1.579,zf+.154,.12,3.175,.148,c,'fine')
}
