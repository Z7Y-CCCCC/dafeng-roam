// Hand-painted, offline park finishes. References are used to read forms
// and colours only. No image, copied mural or external link is used in game.
import {T,mats,material,canvas,grain,seeded,quad,beam,plane,ring,atlas,nightPaint,labelFace,F,TAU,PI} from './siteKit.js';
import {sedge} from './blueHours.js';
const artFont='KaiTi,STKaiti,"Microsoft YaHei",serif';
function brush(g){
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const O=(x,y,w,h,c,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=c;g.fill()};
 const P=(points,c,t)=>{g.beginPath();for(let [x,y]of points)g.lineTo(x,y);g.lineWidth=t;g.strokeStyle=c;g.stroke()};
 const T=(text,x,y,w,h,c,f=artFont)=>{g.fillStyle=c;g.font='bold '+h+'px '+f;g.fillText(text,x,y,w)};
 return {R,O,P,T}
}
// Local news photos show a narrow vermilion jogging lane along the water,
// dark relief aggregate beside it and a linked, chalk-edged floral painting.
function track(g,w,h){
 const {R,O,P,T}=brush(g),r=seeded(302511),chalk='#f6ecde',stem='#78a984';
 g.textAlign='center';g.textBaseline='middle';g.lineCap='round';g.lineJoin='round';
 R(0,0,w,h,'#606364');R(0,0,w,157,'#cb5c50');
 for(let i=0;i<2488;i++)O(w*r(),h*r(),7+24*r(),.5+3.3*r(),i%2?'#2515190a':'#faf7eb0c',.2*r());
 R(0,149,w,6, chalk);R(0,3,w,6,'#dbd2bc');R(0,493,w,15,'#dbd6c9');
 const steps=['立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至','小寒','大寒'];
 const palette=['#d8717f','#db9da7','#e68557','#e4b657','#d36948','#a588a3','#519f9b','#6ba396','#db8f61','#e3b346','#cd6d53','#719195'];
 const stemY=x=>323+39*Math.sin(x*TAU*5/w)+14*Math.sin(x*TAU*13/w);
 const vine=[];for(let x=0;x<=w;x+=4)vine.push([x,stemY(x)]);
 P(vine,'#e7efd3',9.4);P(vine,stem,6.3);
 function leaf(x,y,a,len,c){
  g.save();g.translate(x,y);g.rotate(a);
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(len*.29,-len*.34,len*.78,-len*.37,len,0);g.bezierCurveTo(len*.73,len*.237,len*.365,len*.304,0,0);
  g.fillStyle=c;g.fill();g.strokeStyle='#cfe2be';g.lineWidth=1.45;g.stroke();P([[0,0],[len*.7,-2]],'#f2eed096',1.2);g.restore()
 }
 function blossom(x,y,R,c,n){
  g.save();g.translate(x,y);g.rotate(.45*r());
  for(let i=0;i<n;i++){
   g.rotate(TAU/n);const L=R*(.91+r()*.125),b=R*(n>6?.346:.48);
   g.beginPath();g.moveTo(-b*.32,-R*.15);g.bezierCurveTo(-b*1.4,-L*.75,-b,-L*1.23,0,-L*.969);g.bezierCurveTo(b,-L*1.19,b*1.38,-L*.67,b*.32,-R*.17);
   g.fillStyle=c;g.fill();g.strokeStyle=chalk;g.lineWidth=2.3;g.stroke();
   P([[0,-R*.15],[-b*.16,-R*.61]],'#ffebcdd5',1.93);
   P([[0,-R*.17],[b*.28,-R*.462]],'#fff5cb6e',1.41)
  }
  O(0,0,R*.267,R*.267,chalk);O(0,0,R*.22,R*.22,'#deb151');
  for(let i=0;i<9;i++)O(Math.cos(i*.698)*R*.145,Math.sin(i*.698)*R*.145,1.75,1.75,'#b16b48');
  g.restore()
 }
 for(let i=0;i<24;i++){
  const dx=w/24,x=(i+.5)*dx,s=i%2?-1:1,y=stemY(x)+s*26;
  if(i%4===0){const u=x-dx*.5;R(u,157,5,333,'#e3ddc6');R(u+6,157,2,333,'#433e36')}
  for(let j=0;j<4;j++){
   let X=x+dx*(r()-.5)*.75,sign=j%2?1:-1;
   leaf(X,stemY(X),sign*(.535+.794*r()),44+48*r(),j%3?'#558f80':'#79a96b')
  }
  blossom(x,y,50+13*r(),palette[(i*7)%12],5+i%4);
  blossom(x-54,y-s*51,24+9*r(),palette[(i+3)%12],5);
  let a=x-12,b=324-s*111;
  O(a,b,32,32,'#f4edd5');O(a,b,29.2,29.2,['#789869','#588b8b','#bf7849','#688999'][~~(i/6)]);
  g.save();g.translate(a,b);g.rotate(PI/2);T(steps[i],0,1,48,21,'#fff9e6');g.restore()
 }
 // Dappled abrasion, infrequent expansion joints and sealed shoulders.
 for(let j=0;j<19811;j++){
  const y=13+r()*473,x=r()*w;
  O(x,y,.33+r()*1.32,.36+r(),j%3?'#272c3536':'#fffde443',r()*PI)
 }
 for(let i=0;i<64;i++)R(i*w/64,493,1.6,17,'#797870');
 grain(g,w,h,29,r)
}
function reading(g,w,h,t,j){
 const {R,O,P,T}=brush(g),brown='#4f2923',cream='#f3ecde';
 function frame(inset,dye){
  g.beginPath();g.moveTo(inset,48+inset*.69);g.quadraticCurveTo(w*.26,3+inset,w*.5,42+inset);
  g.quadraticCurveTo(w*.74,3+inset,w-inset,48+inset*.69);
  g.lineTo(w-inset,h-26-inset);g.quadraticCurveTo(w*.75,h-54-inset,w*.5,h-24-inset);
  g.quadraticCurveTo(w*.25,h-54-inset,inset,h-26-inset);g.closePath();g.fillStyle=dye;g.fill()
 }
 frame(1,'#312525');frame(11,'#e8cc9e');frame(14,brown);frame(29,cream);
 T('好书推荐',w*.5,93,126,21,'#665244',F);T('《'+t+'》',w*.5,145,w-79,39,'#352f2b');
 T('读  书  与  运  动  同  在  路  上',w*.5,190,w-100,17,'#985239',F);
 O(w*.5,61,7,7,'#c39463');P([[w*.5,50],[w*.5,59]],'#e7d1b1',1.5)
}
export function lakeCraft(){
 if(mats.lakeRibbon)return;
 material('lakeRibbon',canvas(4096,512,track,true),{shadow:false});
 const m=atlas('lakeReading',[4,2,362,264],['心灵奇景','朝花夕拾','水浒传','昆虫记','海底两万里','西游记','繁星','春水'],reading,{alphaTest:.42,side:T.DoubleSide});nightPaint(m,.18);
 material('silverLitter',canvas(96,96,(g,w,h)=>{
  g.translate(48,76);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-9,-13,-45,-21,-42,-48);
  g.quadraticCurveTo(-27,-72,-4,-61);g.lineTo(0,-36);g.lineTo(5,-64);
  g.quadraticCurveTo(29,-68,41,-47);g.quadraticCurveTo(42,-23,0,0);g.fillStyle='#fffcd6';g.fill();
  g.lineCap='round';g.lineWidth=2.1;
  for(let i=-5;i<=5;i++){g.beginPath();g.moveTo(0,0);g.lineTo(i*7,-52+2*Math.abs(i));g.strokeStyle='#afa46a';g.stroke()}
  g.beginPath();g.moveTo(0,-3);g.lineTo(0,17);g.stroke()
 }),{shadow:false,alphaTest:.32,wrap:false,side:T.DoubleSide});
 material('lakeAggregate',canvas(384,384,(g,w,h)=>{
  const r=seeded(8231),{R,O}=brush(g);R(0,0,w,h,'#d9e0df');
  for(let i=0;i<35848;i++){
   const x=w*r(),y=h*r();O(x,y,.36+r()*1.167,.39+r()*1.12,['#99a29bd3','#74848976','#fcf8ecca','#fffee6b9'][i%4],r()*PI)
  }
  grain(g,w,h,21,r)
 }),{shadow:false})
}
export function bookLamp(x,z,dx,dz,id){
 const a=Math.atan2(dx,dz),H=1.119,d=.13,w=1.075;
 for(let t of [0,PI]){
  const b=a+t;labelFace('lakeReading',id%8,x+Math.sin(b)*d,H,z+Math.cos(b)*d,w,.798,b)
 }
 for(let h of [.866,1.345])beam([x-Math.cos(a)*.449,h,z+Math.sin(a)*.449],[x+Math.cos(a)*.449,h,z-Math.sin(a)*.449],.092,.092,'#553431','fine',6)
}
export function shadeMast(x,z,a,b,f,j){
 const A=(t,r,h)=>[x+Math.sin(t)*r,h,z+Math.cos(t)*r],c='#e9e8df',s='#acb1ad';
 const foot=A(a,18.891,.266),cap=A(a,19.234,9.876+.49*Math.sin(j*1.03));
 const lower=A(a,18.936,1.006);
 beam(foot,lower,.257,.211,s,'solid',10);
 beam(lower,cap,.139,.079,c,'solid',9);
 for(let i of [0,.542,1]){
  const p=f(i,i===0?1:0);
  beam(cap,p,i===.542?.021:.034,.036,c,'fine',6);
  beam(p,[p[0],p[1]+.132,p[2]],.04,.054,s,'fine',6)
 }
 const N=12;
 for(let j=0;j<N;j++){
  const P=t=>{const [u,h,v]=f(.5,t);return [u,h-.037,v]};
  beam(P(j/N),P((j+1)/N),.028,.028,s,'fine',5)
 }
}
export function activityMark(x,z,j){
 const C='#b6d6dd';
 const radius=j===0?3.659:2.18;
 ring(x,.097,z,radius,radius,radius-.041,radius-.041,C,'base',0,TAU,38);
 if(!j)for(let i=0;i<8;i++){
  let a=i*PI/4;plane(x+Math.cos(a)*3.42,.102,z+Math.sin(a)*3.42,.292,.048,'#cde5e0','base',0,a);
  const r=1.234;const f=(n,S)=>[x+S*Math.sin(n),.102,z+S*Math.cos(n)];
  quad([f(a,r*.41),f(a+.392,r),f(a+.785,r*.41)],'#cde5e0','base',undefined,[0,1,0])
 }
 plane(x,.101,z,4.427,2.84,'#fff','lowAO')
}
export function softBank(X,Z,H,angle,seed){
 // A small asymmetrical margin which grows along the bank, not over a path.
 const r=seeded(seed),L=Math.cos(angle),D=Math.sin(angle);
 for(let i=0;i<5;i++){
  const t=(i-2)*.391,x=X+t*L,z=Z+t*D;
  sedge(x,z,H*(.46+.36*r()),0,-.041,angle+.61*r(),['#c8d5b8','#dfeac4','#ccdbb7'][i%3])
 }
}

