// All of these surfaces are painted locally. No panorama, map tile, face,
// plate or advertisement from the study is embedded in the game.
import {canvas,material,mats,grain,T,textMat} from './gfx.js';
import {PI,seeded} from './layout.js';
import {atlas,F,nightPaint} from './urbanPaint.js';
export function ywMaterials(){
 if(mats.ywAheadRight)return;
 const rnd=seeded(506711);
 material('ywAheadRight',canvas(224,512,(g,w,h)=>{
  g.fillStyle='#f9f8f0';g.beginPath();
  for(const [x,y]of [[69,5],[129,183],[89,155],[89,319],[123,259],[114,239],[219,207],[198,314],[172,296],[89,393],[89,506],[49,506],[49,155],[9,183]])g.lineTo(x,y);
  g.closePath();g.fill();
  for(let j=0;j<916;j++)g.clearRect(rnd()*w,rnd()*h,rnd()*3.2,rnd()*5.6)
 }),{alphaTest:.4,wrap:false,shadow:false});
 material('ywPanel',canvas(256,256,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,w*.2,h);
  a.addColorStop(0,'#324967');a.addColorStop(.37,'#405979');a.addColorStop(1,'#223753');
  g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#b3c0c7';
  for(let j=0;j<8;j++){
   g.fillStyle=j%4?'#9fb0c78a':'#b9c3cb';g.fillRect(32*j,0,j%4?1:3,h);
   g.fillStyle=j%4?'#9fb0c770':'#b9c3cb';g.fillRect(0,32*j,w,j%4?1:3)
  }
  grain(g,w,h,11,rnd)
 }),{side:T.DoubleSide,shadow:false});
 material('ywSteel',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#e3e3df';g.fillRect(0,0,w,h);
  for(let i=0;i<24;i++){
   const x=i*16;
   g.fillStyle='#f2f1ec';g.fillRect(x,0,3.2,h);g.fillStyle='#aeaead';g.fillRect(x+3.2,0,2.1,h);
   g.fillStyle='#c9c8c2';g.fillRect(x+5.3,0,1.7,h);
   if(i%6===0){g.fillStyle='#777871';g.fillRect(x+4.2,0,1,h)}
   for(const y of [13,195]){
    g.fillStyle='#757773';g.fillRect(x+1,y,2.6,2.7);g.fillStyle='#f2f2ee';g.fillRect(x+1,y,1.8,1.2)
   }
  }
  g.fillStyle='#60635e40';g.fillRect(0,0,w,1.5);grain(g,w,h,12,rnd)
 }));
 nightPaint(material('ywClerestory',canvas(512,176,(g,w,h)=>{
  g.fillStyle='#434e52';g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++){
   const x=w*j/6,gr=g.createLinearGradient(x,0,x+24,h),b=18+Math.floor(rnd()*30);
   gr.addColorStop(0,'#34404a');gr.addColorStop(.5,'rgb('+(b+25)+','+(b+40)+','+(b+53)+')');gr.addColorStop(1,'#243036');
   g.fillStyle=gr;g.fillRect(x+4,6,w/6-7,h-12);
   g.fillStyle='#a8ada6';g.fillRect(x+2,5,1.7,h-10);
   if(j%2===0){g.fillStyle='#37444a';g.fillRect(x,49,w/6,5);g.fillStyle='#82898a';g.fillRect(x,54,w/6,2)}
  }
  g.fillStyle='#202a2c';g.fillRect(0,0,w,5);g.fillRect(0,h-8,w,8);
  grain(g,w,h,7,rnd)
 }),{shadow:false}),.307,true);
 material('ywStone',canvas(512,256,(g,w,h)=>{
  g.fillStyle='#e1d7c1';g.fillRect(0,0,w,h);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*w/4,y=j*h/4;
   g.fillStyle='rgba(78,71,57,'+(.015+.073*rnd())+')';g.fillRect(x,y,w/4,h/4);
   g.fillStyle='#b4aa962f';g.fillRect(x,y,w/4,2.8);g.fillRect(x,y,2.5,h/4);
   g.fillStyle='#6963567f';g.fillRect(x,y,w/4,1);g.fillRect(x,y,.98,h/4);
   g.fillStyle='#fffdf166';g.fillRect(x,y+1.31,w/4,1.6)
  }
  grain(g,w,h,16,rnd)
 }));
 // The two lines are legible in gold / yong2W; the court's own dated
 // notice independently confirms the exact institution and street.
 material('ywCourtName',canvas(1024,218,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,.73*h);
  grad.addColorStop(0,'#433832');grad.addColorStop(.67,'#5d5350');grad.addColorStop(1,'#413534');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let i=0;i<5432;i++){
   g.fillStyle=i%2?'#c8bda02e':'#1e1c1a31';g.fillRect(rnd()*w,rnd()*h,rnd()*3,rnd()*2.5)
  }
  grain(g,w,h,19,rnd);g.textBaseline='middle';g.textAlign='left';
  for(const [text,x,y,size]of [['盐城市大丰区人民法院',47,48,47],['经济开发区人民法庭',39,140,93]]){
   g.font='bold '+size+'px KaiTi,STKaiti,'+F;
   for(let i=0;i<text.length;i++){
    const x0=x+i*size*1.122;g.fillStyle='#281d18';g.fillText(text[i],x0+3,y+5);
    g.fillStyle='#b59050';g.fillText(text[i],x0+1,y+2);g.fillStyle='#f9e3aa';g.fillText(text[i],x0,y)
   }
  }
 }),{wrap:false});
 material('ywWind',canvas(360,128,(g,w,h)=>{
  g.font='bold 106px '+F;g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#1a3961';g.fillText('金 风',180,68)
 }),{alphaTest:.37,wrap:false,side:T.DoubleSide});
 // Only the short form on the east side is legible. This is ordinary
 // type, not a reconstruction of a company's logo or registration name.
 textMat('ywEastName','江苏世纪鑫源工程公司',{w:1536,h:137,size:106,fg:'#9b322d',font:F,weight:800,stroke:'#7d2823'});
 textMat('ywRailName','中国中车',{w:576,h:144,size:115,fg:'#af2e24',font:F,weight:800});
 material('ywMesh',canvas(320,320,(g,w,h)=>{
  g.fillStyle='#838883';g.fillRect(0,0,w,h);
  for(let n=0;n<48;n++){
   const a=n/48*w,r=n%12?1:3;
   g.fillStyle=n%12?'#575e5b':'#343c3e';g.fillRect(a,0,r,h);g.fillRect(0,a,w,r);
   g.fillStyle='#c2c6be';g.fillRect(a+r,0,1,h);g.fillRect(0,a+r,w,1)
  }
  grain(g,w,h,23,rnd)
 }));
 nightPaint(material('ywCurtain',canvas(512,256,(g,w,h)=>{
  g.fillStyle='#303c43';g.fillRect(0,0,w,h);
  for(let i=0;i<8;i++){
   const v=i*w/8,st=g.createLinearGradient(v,0,v+7,h);
   st.addColorStop(0,'#667d8a');st.addColorStop(.21,'#536670');st.addColorStop(.29,'#3d515f');st.addColorStop(.68,'#455861');st.addColorStop(1,'#24333b');
   g.fillStyle=st;g.fillRect(v+1,1,62,253);
   g.fillStyle='rgba(184,208,216,'+rnd()*.12+')';g.fillRect(v+1,1,62,253);
   g.fillStyle='#9aa8a9';g.fillRect(v+1,0,1.63,h);
   if(rnd()<.39){
    g.fillStyle='#c4cecc42';g.fillRect(v+4,64,58,rnd()*59+11)
   }
  }
  for(const y of [1,56,199,248]){
   g.fillStyle='#293942';g.fillRect(0,y,w,5);g.fillStyle='#677b80';g.fillRect(0,y,w,1.3)
  }
  grain(g,w,h,7,rnd)
 }),{shadow:false}),.293,true);
 // The artwork visible through the trees is not legible. Draw a local,
 // wordless shoreline with turbine silhouettes rather than invent a slogan.
 material('ywFresco',canvas(1024,168,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#90bfd4');sky.addColorStop(.72,'#ebf1e9');sky.addColorStop(1,'#b2d4d9');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  g.fillStyle='#fff4c69c';g.beginPath();g.arc(286,71,35,0,PI*2);g.fill();
  for(const [i,col]of ['#b0c6ae','#78acb8','#6795a4','#507b8b'].entries()){
   g.beginPath();g.moveTo(0,h);
   for(let x=0;x<=w;x+=4)g.lineTo(x,111+13*i+6*Math.sin(x/103+i*.77)+4*Math.sin(x/41+.7*i));
   g.lineTo(w,h);g.fillStyle=col;g.fill()
  }
  for(const [x,y,r] of [[117,51,38],[212,73,28],[614,83,23],[715,68,29],[869,47,40]]){
   g.strokeStyle='#547b88';g.lineWidth=3;g.beginPath();g.moveTo(x,131);g.lineTo(x,y);g.stroke();
   for(let j=0;j<3;j++){
    const a=2*PI*j/3+.7*x;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);
    g.lineTo(x+Math.cos(a+.21)*r*.34,y+Math.sin(a+.21)*r*.34);g.fillStyle='#547b88';g.fill()
   }
  }
  g.strokeStyle='#f8f7e9';g.lineWidth=2;
  for(let j=0;j<9;j++){
   const x=340+34*j,y=64+Math.sin(.852*j)*15+j*2;
   g.beginPath();g.moveTo(x-10,y-5);g.lineTo(x,y);g.lineTo(x+11,y-8);g.stroke()
  }
  grain(g,w,h,11,rnd)
 }),{wrap:false});
 material('ywRoute',canvas(640,414,(g,w,h)=>{
  g.fillStyle='#145a9d';g.fillRect(0,0,w,h);g.strokeStyle='#f8f9ee';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);
  g.fillStyle='#f9fbf3';g.textAlign='center';g.textBaseline='middle';g.font='bold 54px '+F;
  g.fillText('幸福西大街',320,55);g.font='bold 39px '+F;g.fillText('申丰路',109,260);g.fillText('申丰路',531,260);
  g.font='bold 34px '+F;g.fillText('永为路',320,371);
  for(let a of [0,PI*.5,-PI*.5]){
   g.save();g.translate(320,210);g.rotate(a);
   g.fillRect(-7,-85,14,91);g.beginPath();g.moveTo(0,-119);g.lineTo(-22,-73);g.lineTo(22,-73);g.fill();g.restore()
  }
  g.fillRect(313,210,14,112)
 }),{wrap:false,shadow:false});
 // Six small, original landscape prints. Neither the words nor service
 // number in the timetable can be read; it is not an invented transit stop.
 atlas('ywArt',[3,2,152,228],[0,1,2,3,4,5],(g,w,h,j)=>{
  const base=['#4f9da5','#dfdbc7','#3b516d','#b1d8dc','#cee2cd','#edd4bd'][j];
  const col=['#ae5449','#5e9058','#ead490','#678491','#508c82','#cd7879'][j];
  const d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,base);d.addColorStop(1,j===2?'#546a83':'#f3e9de');
  g.fillStyle=d;g.fillRect(0,0,w,h);g.fillStyle=col;
  g.beginPath();g.arc(w*(.34+j*.059),h*(.43+.143*Math.sin(j)),j===2?26:33,0,2*PI);g.fill();
  g.fillStyle=j===2?base:'#fff8e284';g.beginPath();g.arc(w*(.38+j*.059),h*(.395+.143*Math.sin(j)),j===2?23:14,0,2*PI);g.fill();
  for(let k=0;k<4;k++){
   const y=166+k*18;g.fillStyle=[col,'#e5d278','#8aaea4','#315967'][k];g.beginPath();g.moveTo(0,y);
   g.bezierCurveTo(50,y-55+30*Math.cos(k+2*j),81,y+31,w,y-47*Math.sin(.8*j+k));g.lineTo(w,h);g.lineTo(0,h);g.fill()
  }
  grain(g,w,h,15,rnd)
 });
}
