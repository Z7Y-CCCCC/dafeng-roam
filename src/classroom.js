// Furniture is built in the local coordinate frame of the first walk-in room.
// Templates share geometry across teaching floors; the rooms themselves are distinct.
import {studyFront,studyMaterials,blades} from './roomLight.js';
import {PI,TAU,seeded,block,collisions} from './layout.js';
import {T,material,mats,scene,canvas,grain,box,face,quad,beam,plane,post,ao,textMat,shade,oval,ring,template} from './gfx.js';
const ivory='#edeae0',mint='#c1d4cc',metal='#686e6d',trim='#edeee7';
let rng=seeded(71123);
export function interiorMaterials(){
 material('inside',null,{emissive:0x242624,shadow:false});
 material('wood',canvas(512,256,(g,w,h)=>{
  g.fillStyle='#dfad6b';g.fillRect(0,0,w,h);
  for(let j=0;j<240;j++){
   g.strokeStyle=rng()>.5?'rgba(90,48,18,.10)':'rgba(255,222,160,.22)';g.lineWidth=rng()*1.8;
   let y=rng()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(150,y-1,225,y+4,w,y);g.stroke()
  }
  grain(g,w,h,12,rng)
 }),{emissive:0x291e10,shadow:false});
 material('terrazzo',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#bdbeb4';g.fillRect(0,0,w,h);
  for(let i=0;i<27400;i++){
   g.fillStyle=['#a4a7a4','#989b9b','#d1d1c4','#e5e9d9','#bab2aa'][~~(rng()*5)];
   g.globalAlpha=.64;g.fillRect(rng()*w,rng()*h,1+rng()*2,1+rng()*1.5)
  }
  g.fillStyle='#858580';for(let i=0;i<4;i++){g.fillRect(i*128,0,1.3,h);g.fillRect(0,i*128,w,1.3)}
 }),{emissive:0x292b28,shadow:false});
 material('blackboard',canvas(2048,512,(g,w,h)=>{
  const d=g.createLinearGradient(0,0,w,h);d.addColorStop(0,'#224742');d.addColorStop(.47,'#2c554b');d.addColorStop(1,'#1c403b');g.fillStyle=d;g.fillRect(0,0,w,h);
  for(let i=0;i<240;i++){
   g.save();g.translate(rng()*w,rng()*h);g.rotate(rng()-.5);g.fillStyle='rgba(215,229,215,.022)';g.fillRect(-96,-16,192,32);g.restore()
  }
  g.textBaseline='middle';g.textAlign='center';g.fillStyle='#f5f4df';
  g.font='bold 125px "KaiTi", "STKaiti",serif';g.fillText('明 德 至 善',1034,233);
  g.lineWidth=3.3;g.strokeStyle='#d4dfbd';g.beginPath();g.moveTo(650,348);g.lineTo(1376,338);g.stroke();
  g.font='48px "KaiTi","STKaiti",serif';g.fillStyle='#ece8b8';g.fillText('勤奋   自主   合作   进取',1012,410);
  g.strokeStyle='#c5d9cf';g.lineWidth=3;
  g.beginPath();g.moveTo(24,386);g.lineTo(109,386);g.lineTo(139,324);g.lineTo(154,386);g.lineTo(177,289);g.lineTo(210,386);g.lineTo(240,386);
  for(let i=0;i<3;i++){
   let x=247+i*95;g.moveTo(x,389);g.lineTo(x,271);g.lineTo(x+94,271);g.lineTo(x+94,389);
   for(let j=0;j<3;j++){g.moveTo(x,295+j*31);g.lineTo(x+94,295+j*31)}
  }
  g.moveTo(230,273);g.lineTo(280,242);g.lineTo(490,242);g.lineTo(546,273);g.closePath();g.stroke();
  g.lineWidth=4;
  for(let i=0;i<3;i++){
   let x=1560+i*117,y=158+Math.sin(i*1.6)*90;g.beginPath();g.moveTo(x-35,y-12);g.quadraticCurveTo(x-12,y-12,x,y+9);g.quadraticCurveTo(x+15,y-13,x+39,y-14);g.stroke()
  }
  g.strokeStyle='#d1e0cb';g.lineWidth=4;g.beginPath();g.moveTo(1540,379);g.lineTo(1892,236);g.lineTo(1798,380);g.lineTo(1714,338);g.lineTo(1650,401);g.lineTo(1661,331);g.lineTo(1892,236);g.lineTo(1714,338);g.stroke();
  grain(g,w,h,13,rng)
 }),{wrap:false,shadow:false,emissive:0x0a1412});
 material('clockface',canvas(256,256,(g,w,h)=>{
  g.translate(128,128);g.fillStyle='#fbfbeb';g.beginPath();g.arc(0,0,123,0,TAU);g.fill();g.strokeStyle='#444e52';g.lineWidth=11;g.stroke();
  g.fillStyle='#203238';g.textAlign='center';g.textBaseline='middle';g.font='600 27px Arial';
  for(let i=1;i<=12;i++)g.fillText(i,92*Math.sin(i*PI/6),-92*Math.cos(i*PI/6));
  for(let [a,l,c,b]of [[1.99,57,'#283238',9],[-1.2566,81,'#354046',6],[2.9,80,'#ce4837',2]]){
   g.fillStyle=c;g.save();g.rotate(a);g.fillRect(-b/2,-l,b,l+10);g.restore()
  }
 }),{wrap:false,shadow:false,flat:true,alphaTest:.4});
 material('drape',canvas(384,256,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,0);for(let i=0;i<=12;i++)grad.addColorStop(i/12,i%2?'#437b81':'#9cc3c3');
  g.fillStyle=grad;g.fillRect(0,0,w,h);grain(g,w,h,12,rng)
 }),{shadow:false,side:T.DoubleSide,emissive:0x131e20});
 textMat('classTag','教 室',{w:576,h:192,fg:'#fffef4',bg:'#245b60',size:127,font:'"Microsoft YaHei",sans-serif'});
 textMat('classMotto','勤奋　自主　合作　进取',{w:2048,h:165,fg:'#ba3e2d',size:126,weight:600,font:'"KaiTi","Microsoft YaHei",serif'});
 textMat('roomDir','教室  →',{w:512,h:142,fg:'#fffef7',bg:'#225954',size:82,font:'"Microsoft YaHei",sans-serif'})
}
function teachingDesk(x,z){
 const xleg=x-.125;
 box(x,.902,z,.704,.081,.685,'#d2ab86','wood');
 box(x,.944,z,.733,.019,.701,'#f5eddd','wood');
 box(x,.835,z,.66,.117,.641,'#b68554','inside');
 box(x,.731,z,.61,.042,.57,'#a58867','inside');
 for(let s of [-1,1]){
  box(x+.134,.453,z+s*.273,.058,.644,.051,metal,'inside');
  box(x+.015,.166,z+s*.273,.5,.056,.066,'#5a6769','inside');
  box(x-.147,.705,z+s*.273,.063,.293,.045,metal,'inside')
 }
 box(x+.233,.64,z,.045,.345,.571,'#9c7046','inside');
 box(xleg-.387,.557,z,.37,.057,.40,'#f5c46e','wood');
 box(xleg-.571,.823,z,.047,.273,.441,'#ffce85','wood');
 for(let s of [-1,1]){
  box(xleg-.571,.549,z+s*.184,.043,.805,.042,metal,'inside');
  box(xleg-.24,.335,z+s*.184,.045,.434,.045,metal,'inside');
  box(xleg-.399,.135,z+s*.184,.412,.036,.042,metal,'inside')
 }
 if(rng()>.43 && !(Math.abs(x-69.445)<.1&&Math.abs(z+123.20)<.15)){
  let count=1+~~(rng()*4),Z=z+(rng()-.5)*.25;
  for(let j=0;j<count;j++){
   let x0=x+.055+rng()*.065,z0=Z+rng()*.028;
   box(x0,.973+j*.041,z0,.274,.034,.195,'#fcf6e2','inside');
   box(x0,.994+j*.041,z0,.285,.008,.208,['#35777a','#527289','#b55136','#4c7655','#6e8fa7','#d7ba65'][~~(rng()*6)],'inside')
  }
 }
 ao(x-.17,z,1.48,1.03,.134);
 block(x-.166,z,1.10,.655,1.1)
}

const library=new Map();
function ceilingLight(x,z){
 box(x,3.51,z,1.41,.085,.28,'#d4d7cf','inside');
 for(let s of [-1,1]){
  box(x,3.445,z+s*.083,1.29,.06,.067,'#ffffee','glow');
  box(x+s*.538,3.72,z,.014,.39,.014,'#717970','inside')
 }
}
function waterBottle(x,z,colour){
 post(x,z,.958,.214,.041,colour,'inside',10);post(x,z,1.168,.046,.044,'#384e50','inside',10);
 post(x,z,1.135,.011,.042,'#deded4','inside',10);
 oval(x,1.215,z,.044,.044,'#495956','inside',10)
}
function schoolBag(x,z,tone){
 box(x,.776,z,.23,.384,.367,tone,'inside');box(x-.135,.734,z,.083,.204,.302,shade(tone,.85),'inside');
 box(x-.18,.79,z,.011,.011,.27,'#c2ae81','inside');box(x-.18,.713,z,.01,.055,.099,'#e1d3af','inside');
 beam([x,.966,z-.059],[x,1.0,z-.048],.011,.012,tone,'inside',5);beam([x,1,z-.048],[x,1,z+.056],.012,.012,tone,'inside',5);
 beam([x,1,z+.056],[x,.966,z+.072],.012,.012,tone,'inside',5)
}
function stacks(x,z,h,w,d,n){
 const c=['#923e33','#667660','#e3ce9b','#345d60','#473d43','#a9945a','#547486','#d1a165'];
 for(let j=0;j<n;j++){
  let k=j*.047,z0=z+(rng()-.5)*.078;
  box(x,h+k+.021,z0,w,.041,d,'#ece2c3','inside');
  box(x,h+k+.045,z0,w+.009,.006,d+.005,c[~~(rng()*c.length)],'inside');
  box(x-w*.5,h+.02+k,z0,.012,.043,d+.006,c[~~(rng()*c.length)],'inside')
 }
}
function bookcase(x,z,w){
 box(x,.878,z,.362,1.56,w,'#976538','wood');
 for(let edge of [-1,1])box(x+.116,.892,z+edge*(w*.5-.028),.402,1.57,.052,'#f1d5b1','wood');
 for(let i=0;i<5;i++)box(x+.105,.154+i*.371,z,.455,.051,w,'#f4e4c7','wood');
 const colors=['#406373','#e0c684','#793b32','#517974','#ede2c5','#697f9a','#833425','#b67650','#546650'];
 for(let j=0;j<4;j++){
  let u=-w*.5+.08;
  while(u<w*.5-.105){
   let h=.201+rng()*.098,d=.03+.047*rng();u+=d/2;
   box(x+.232,.185+j*.371+h/2,z+u,.181,h,d,colors[~~(rng()*colors.length)],'inside');
   if(rng()>.42)box(x+.324,.21+j*.371+.034,z+u,.008,.018,d*.78,'#e3d8be','inside');
   u+=d/2+(rng()>.94?.127:.003)
  }
 }
 block(x+.05,z,.52,w,1.7)
}
function sunPlant(x,y,z){
 post(x,z,y,.137,.092,'#b9704c','inside',10);post(x,z,y+.116,.034,.108,'#dda27a','inside',10);
 oval(x,y+.15,z,.101,.101,'#594733','inside',12);
 for(let j=0;j<13;j++){
  let ang=j*2.411,k=.06+rng()*.083,l=.107+rng()*.17,dx=Math.sin(ang),dz=Math.cos(ang);
  let at=(a,b,h)=>[x+dx*a+dz*b,y+.139+h,z+dz*a-dx*b];
  let v=[at(0,0,0),at(k*.65,.036,l*.71),at(k,0,l),at(k*.65,-.036,l*.71)];
  quad(v,j%2?'#688457':'#739657','drapeLeaf')
 }
}
function studyTables(style){
 const lab=style===6;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  let x=68.67+i*2.85,z=-128.83+j*3.23;
  box(x,.938,z,1.4,.078,1.98,lab?'#404c51':'#eef1db',lab?'inside':'wood');
  for(let a of [-1,1]){
   box(x,.514,z+a*.83,1.16,.814,.139,lab?'#a3bbb6':'#6a7a78','inside');
   box(x+a*.908,.57,z,.421,.105,.86,'#ae8453','wood');
   box(x+a*.908,.338,z,.082,.454,.65,'#586766','inside')
  }
  block(x,z,2.16,1.96,1.12);ao(x,z,2.74,2.81,.132);
  if(lab){
   box(x,1.076,z,.32,.244,.23,'#e8e5d4','inside');
   post(x,z,.99,.56,.018,'#a8997a','inside');beam([x,1.516,z],[x+.24,1.516,z],.02,.021,'#969890','inside');
   for(let j=0;j<3;j++)waterBottle(x-.35,z+.19+.14*j,j%2?'#6f918e':'#be8347')
  }else{
   stacks(x-.07,z+.56,.982,.33,.235,1+~~(rng()*4));stacks(x+.22,z-.56,.982,.323,.238,1+~~(rng()*3));
   box(x-.364,.987,z+.055,.24,.019,.35,'#fff6df','inside');
   for(let k=0;k<6;k++)box(x-.416+k*.026,1.0,z+.047,.004,.005,.262,'#adb4a4','inside')
  }
 }
}
function curtains(){
 for(let X of [68.25,72.37,76.49]){
  for(let a of [-1,1]){
   let x=X+a*1.763;
   // Pleated cloth, tied at the waist, with free hems and a stitched border.
   const pt=(u,y)=>{
    let edge=.47+.23*Math.pow(Math.abs(y-.387),1.36),curl=Math.sin((u*7.5+.031*y)*TAU);
    return [x+a*(.232-edge*u),.962+y*2.48+.023*Math.sin(24*u),-120.39+.046*curl-.058*Math.abs(y-.42)]
   };
   for(let j=0;j<16;j++)for(let i=0;i<3;i++){
    let v=[0,.397,.48,1],u=j/16,U=(j+1)/16;
    quad([pt(u,v[i]),pt(U,v[i]),pt(U,v[i+1]),pt(u,v[i+1])],i===1?'#71928e':'#dbe4db','drape',[u,v[i],U,v[i],U,v[i+1],u,v[i+1]])
   }
   box(x,1.976,-120.49,.55,.067,.061,'#47716b','inside')
  }
 }
 beam([66.43,3.51,-120.412],[78.18,3.51,-120.412],.026,.026,'#9ba19c','inside',8)
}
function detailBoard(style){
 const id='lesson'+style;
 if(mats[id])return id;
 const topics=['函数与图像','向量与几何','诗词赏读','力的合成','平面解析几何','阅读与摘记','观察与实验','自习'];
 material(id,canvas(2048,512,(g,w,h)=>{
  const r=seeded(411+style),grad=g.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#24463f');grad.addColorStop(.56,'#305549');grad.addColorStop(1,'#1e403b');g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let i=0;i<230;i++){
   g.save();g.translate(r()*w,r()*h);g.rotate(r()-.52);g.fillStyle='rgba(215,229,215,.024)';g.fillRect(-141,-12,282,24);g.restore()
  }
  const line=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
  const label=(s,x,y,size=42,c='#e7e6d5')=>{g.font=size+'px KaiTi, STKaiti, serif';g.fillStyle=c;g.fillText(s,x,y)};
  g.strokeStyle='#ebedda';g.lineWidth=3.1;
  label(topics[style],93,103,65,'#ffe6a2');line(88,134,516,127);
  if([0,1,3,4].includes(style)){
   label(['y = sin x','','','F = F₁ + F₂','x² / a² + y² / b² = 1'][style]||'a + b = c',98,238,54);
   label(['周期   T = 2π','三角形法则','','平行四边形定则','a > b > 0'][style],97,344,43,'#c0d9d1');
   const x=1167,y=277;line(671,y,1647,y);line(x,65,x,461);line(1647,y,1627,y-10);line(x,65,x-9,84);
   label('x',1654,y+40,38);label('y',x+28,67,38);
   if(style===4){g.beginPath();g.ellipse(x,y,360,159,0,0,TAU);g.stroke()}
   else if(style===0){g.beginPath();for(let a=-460;a<450;a+=3)g.lineTo(x+a,y-155*Math.sin(a/102));g.stroke()}
   else{line(x,y,1432,132);line(x,y,1471,386);g.setLineDash([12,9]);line(1432,132,1736,241);line(1471,386,1736,241);g.setLineDash([]);g.strokeStyle='#ffe49a';line(x,y,1736,241)}
  }else if(style===2){
   label('春江潮水连海平，海上明月共潮生。',102,258,57);
   label('滟滟随波千万里，何处春江无月明。',102,366,57);label('张若虚《春江花月夜》',1231,437,43,'#eddbad');
   g.beginPath();g.arc(1558,150,64,0,TAU);g.stroke();for(let i=0;i<7;i++)line(1450+i*11,259+i*13,1774-i*29,259+i*13)
  }else{
   label(style===6?'提出问题　　　记录现象　　　分析结果':style===7?'保持安静　　轻声慢行':'读书不觉已春深，一寸光阴一寸金。',119,275,64);
   label(style===6?'实验结束后，请整理好桌面。':style===7?'离开时带好随身物品。':'王贞白《白鹿洞》',1161,421,40,'#dbd9ac')
  }
  g.strokeStyle='#d3d4bd77';line(1835,38,1830,473);label('值日',1870,101,43);for(let j=0;j<4;j++)line(1877,187+j*70,1992,185+j*70);
  grain(g,w,h,12,r)
 }),{wrap:false,shadow:false,emissive:0x0a1412});
 return id
}
export function furnishInit(){
 interiorMaterials();studyMaterials();
 material('drapeLeaf',null,{shadow:false,side:T.DoubleSide,emissive:0x152519});
}
export function furnishing(style){
 if(library.has(style))return library.get(style);
 rng=seeded(71123+style*17437);
 const start=collisions.length;
 const proto=template(group=>{
  const bz=-125.59;
  curtains();
  if(style>=5)studyTables(style);
  else{
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    let X=68.12+i*1.325,Z=-129.57+j*.924+Math.floor(j/2)*1.335;
    teachingDesk(X,Z);
    if((i*9+j+style)%11===4)waterBottle(X+.22,Z+.238,['#5c8e87','#7a5852','#869aa1'][j%3]);
    if((i*7+j+style*3)%8===2)schoolBag(X-.489,Z,['#4b5960','#43576d','#7b5043','#516156'][i%4])
   }
  }
  box(78.205,2.043,bz,.15,2.015,6.83,'#abaca0','inside');
  face(78.113,2.027,bz,6.66,1.869,'#fff',style===0?'blackboard':detailBoard(style),-PI/2);
  box(78.021,1.064,bz,.24,.071,6.82,'#aeb1ac','inside');box(77.97,1.135,bz+.71,.116,.058,.29,'#d2aa62','inside');
  studyFront(bz);
  box(76.693,.686,bz,.756,1.093,1.69,'#bf8860','inside');box(76.693,1.24,bz,.918,.094,1.87,'#ede0c2','wood');
  box(76.33,.774,bz,.035,.681,1.19,'#915b3e','inside');block(76.695,bz,.916,1.89,1.3);ao(76.68,bz,2.2,3.4,.132);
  for(let i=0;i<2;i++)box(76.52,1.31+i*.036,bz+.32,.294,.037,.381,i?'#91b3b5':'#f0e9d9','inside');
  face(66.374,2.80,-121.884,.58,.58,'#fff','clockface',PI/2);
  face(72.21,2.3,-131.019,2.49,1.324,'#fff','roomNotes');
  face(66.374,2.18,-128.323,3.64,1.24,'#fff','board',PI/2);
  if(style>4)bookcase(66.45,-122.16,2.52);
  for(let X of [68.92,72.12,75.32])for(let Z of [-129,-125.89,-122.28])ceilingLight(X,Z);
  for(let X of [69.43,73.87])for(let Z of [-127.34,-123.66]){
   post(X,Z,3.047,.84,.035,'#7d8d89','inside',6);box(X,3.073,Z,.25,.171,.25,'#e4e5df','inside');
   blades(X,Z,group)
  }
  for(let j=0;j<2;j++)sunPlant(67.08+j*9.98,1.32,-120.353);
  sunPlant(76.71,1.295,-126.234);
 });
 const entry={proto,obstacles:collisions.splice(start)};
 library.set(style,entry);return entry
}
