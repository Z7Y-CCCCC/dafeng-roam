// Original textures from observation: split sliding panes, white iron grilles,
// curtains behind glass, patterned doors, weathered band tiles and quiet retail.
import {T,mats,material,canvas,grain,atlas,nightPaint,F,seeded,PI,TAU} from './siteKit.js';
export function homePaint(){
 if(mats.hdPane)return;
 const r=seeded(2009176),range=n=>Array.from({length:n},(_,i)=>i);
 const pick=a=>a[~~(r()*a.length)];
 const brush=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const disc=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()};
 const stone=material('hdStone',canvas(792,536,(g,w,h)=>{
  const b=brush(g);
  b(0,0,w,h,'#766e67');
  for(let j=0;j<9;j++)for(let i=-1;i<4;i++){
   let x=i*264+(j%2)*132,y=j*h/9;
   b(x+1,y+1,262,h/9-3,pick(['#a29d95','#9c9890','#a8a197','#a19d98']));b(x+1,y+1,262,1.1,'#e4ddd0');b(x+1,y+h/9-4,263,1.3,'#827e78')
  }grain(g,w,h,15,r)
 }),{shadow:true});
 material('hdPlaster',canvas(640,576,(g,w,h)=>{
  const b=brush(g);b(0,0,w,h,'#faf8f5');
  for(let i=0;i<2300;i++)b(~~(r()*w),~~(r()*h),1+r()*35,1.13,r()>.5?'#a88d6c09':'#ffffff32');
  for(let y of [1,289]){b(0,y,w,1.31,'#7b645e62');b(0,y+2,w,.88,'#ffffffbc')}
  for(let i=0;i<12;i++){let x=r()*w;let f=g.createLinearGradient(x,0,x+4,148);f.addColorStop(0,'#805a4b21');f.addColorStop(1,'#806b5f00');b(x,0,r()*8,146,f)}
  grain(g,w,h,14,r)
 }));
 nightPaint(atlas('hdNumber',[6,4,182,190],range(24),(g,w,h,i)=>{
  g.fillStyle='#1d5671';g.fillRect(0,0,w,h);
  g.strokeStyle='#e3f2ed';g.lineWidth=4;g.strokeRect(7,7,w-14,h-14);
  g.fillStyle='#fffef5';g.font='bold 108px Arial';g.fillText(i+1,w*.5,80,154);
  g.font='bold 32px '+F;g.fillText('号 楼',w*.5,151,w-32)
 }),.6);
 const pane=atlas('hdPane',[4,4,372,250],range(16),(g,w,h,i)=>{
  const b=brush(g);
  const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#415869');a.addColorStop(.38,pick(['#8aa0ac','#80909c','#758f9b','#739195']));a.addColorStop(1,'#283b45');b(0,0,w,h,a);
  // Sky reflection, privacy curtains and the outline of distant eaves.
  for(let n=0;n<10;n++){
   let y=h*(.44+r()*.32);b(n*w*.1,y,w*.101,h-y,'#19273332');b(n*w*.1,y,w*.1,2,'#26374527')
  }
  let drape=pick(['#e8ddbc86','#d9cdc19c','#aa958653','#d2b4b05b','#c9d8d240']);
  for(let sign of [1,-1]){
   let drop=(i===11?.47:.035+r()*.27)*w;
   for(let j=0;j<drop;j+=4.5){
    const x=sign>0?j:w-j;b(x,0,5,h,drape);b(x,0,1.44,h,'#51453d26');
    if(j%18===0)b(x,0,4,h,'#fff6c23c')
   }
  }
  g.fillStyle='#f1faff15';g.beginPath();g.moveTo(w*.31,0);g.lineTo(.67*w,0);g.lineTo(.34*w,h);g.lineTo(0,h);g.closePath();g.fill();
  let q=g.createLinearGradient(0,0,0,67);q.addColorStop(0,'#0e1926bf');q.addColorStop(1,'#1d2c3400');b(0,0,w,66,q);
  if(i%5===0){
   for(let j=0;j<5;j++){let x=56+r()*254;disc(g,x,216,r()*10+10,'#556e43');b(x-10,222,20,22,'#9a6548')}
  }
  const cols=i===15?2:i%2?4:3;
  const v=(x,p=8)=>{b(x-p*.5-1.4,0,p+4,h,'#384548');b(x-p*.5,0,p,h,'#aeb7b3');b(x-p*.5,0,2,h,'#edece1')};
  const u=(y,p)=>{b(0,y-2,w,p+4,'#425158');b(0,y,w,p,'#bdc4bf');b(0,y,w,2,'#f6f3ea')};
  for(let j=0;j<=cols;j++)v(j*w/cols,7.5);
  u(0,7);u(h-7,7);u(i%3===1?179:53,5.66);
  if(i===15)for(let j=0;j<5;j++)u(40+j*39,3.16);
  if(i<6||i===12||i===13){
   for(let j=0;j<=16;j++){
    let x=w*j/16;b(x-2,0,4.6,h,'#4b5454');b(x-1,0,2.46,h,'#d3d3c9')
   }
   for(let y of [20,31,199,209,228])u(y,2.27)
  }
 });
 nightPaint(pane,.85,true);
 // Dull paint, wired glass, a raised grille and a curling property notice.
 nightPaint(atlas('hdDoor',[3,1,528,718],range(3),(g,w,h,i)=>{
  const brushR=seeded(76174+i*103),b=brush(g);
  const metal=['#536665','#536f72','#4e5e61'][i],dim='#263539',bright='#96a8a2';
  const grad=(x,y,X,Y,a)=>{let p=g.createLinearGradient(x,y,X,Y);a.forEach((c,j)=>p.addColorStop(j/(a.length-1),c));return p};
  const bevel=(x,y,w,h,c,a,l)=>{
   b(x,y,w,h,c);b(x,y,w,2,l);b(x,y,2,h,l);b(x,y+h-2,w,2,a);b(x+w-2,y,2,h,a)
  };
  b(0,0,w,h,'#273738');
  bevel(4,6,w-8,h-19,metal,'#1f2f30','#8c9f9c');
  bevel(13,16,w-26,h-37,dim,'#4c5c5d','#172426');
  for(let j=0;j<2;j++){
   let x=22+j*242;
   bevel(x,24,237,671,grad(x,0,x+234,0,[dim,metal,metal,'#3f5454']),dim,bright);
   bevel(x+13,36,211,400,'#172928',bright,'#1a2e32');
   b(x+18,41,201,390,grad(0,42,0,434,['#394d59','#82949a','#738992','#364c54']));
   // Alternating distant roofs and leaves reflected in the glass.
   g.save();g.beginPath();g.rect(x+18,41,201,390);g.clip();
   b(x+18,228+31*j,201,202,'#273f5142');
   for(let n=0;n<300;n++){
    const X=x+18+brushR()*204,Y=173+brushR()*228+35*Math.sin(.015*X+.3*i);
    disc(g,X,Y,2+brushR()*8,brushR()>.5?'#263e3954':'#b5c49723')
   }
   g.fillStyle='#faffff17';g.beginPath();g.moveTo(x+121,41);g.lineTo(x+184,41);g.lineTo(x+33,432);g.lineTo(x-19,432);g.fill();g.closePath();
   g.restore();
   for(let v=0;v<9;v++){
    let X=x+23+v*23.32;b(X+4,40,8.5,392,'#17232574');
    bevel(X,39,6.5,395,'#34494d','#192c34','#6d8080')
   }
   for(let y of [87,103,270,285,401])bevel(x+15,y,206,7,'#344c52','#162a30','#748889');
   for(let y of [472,574]){
    bevel(x+16,y,204,91,metal,bright,'#1f353b');
    bevel(x+23,y+8,190,75,grad(0,y+6,0,y+79,['#384e4d','#405354','#47605b']),dim,'#8a9792');
    b(x+27,y+13,182,3,'#18272838')
   }
   b(x+13,451,210,2,'#9ca8a6');
   const U=j?x+28:x+207;
   bevel(U-13,380,26,91,'#354447','#182026','#96a59f');disc(g,U,455,6,'#cab68a');disc(g,U,455,3,'#363b37');
   for(let k=0;k<63;k++){
    const y=631+brushR()*61,u=x+brushR()*232;
    b(u,y,.7+brushR()*3,1+brushR()*6,brushR()>.44?'#b9967654':'#263733a9')
   }
  }
  b(4,690,w-8,18,grad(0,690,0,706,['#233036','#85948e','#35484a']));
  for(let k=0;k<5;k++)b(17,692+k*3,w-34,1.2,'#1b2d3099');
  g.save();g.translate(i===1?337:67,i===0?132:157);g.rotate([-.027,.048,-.067][i]);
  b(4,5,121,152,'#1c303a80');
  b(0,0,121,151,grad(0,0,123,151,['#fffef7','#ece7d7','#f6f3e4']));
  b(0,0,121,4,'#e3d7bf');b(7,34,107,2,'#af382c');b(7,38,107,1,'#b55744');
  g.fillStyle='#ac3b28';g.font='bold 19px '+F;g.fillText(['温馨提示','公告','绿化养护'][i],60,21,104);
  for(let k=0;k<10;k++)b(k===0?19:10,k*8+48,(k===9?55:k===5?69:98)-(k===0?13:0),2.28,k===0?'#5b544f':'#83827b');
  g.strokeStyle='#bc4c4396';g.lineWidth=1.8;g.beginPath();g.arc(92,128,14,0,TAU);g.stroke();
  for(let u of [6,89])b(u,-5,28,11,'#e7e0bdba');g.restore();
  b(0,0,w,109,grad(0,0,0,109,['#111f25a7','#20333100']));
  if(i===2)grain(g,w*3,h,9,brushR)
 }),.34);
 // New small surface materials use a separate seed so they cannot change the
 // position, color or light state of a window somewhere else in the town.
 nightPaint(atlas('hdBell',[1,1,152,219],[0],(g,w,h)=>{
  const b=brush(g);b(0,0,w,h,'#192329');b(6,6,w-12,h-12,'#38464b');
  b(15,14,122,39,'#0d2224');b(19,17,113,31,'#477268');
  g.fillStyle='#cce7c5';g.font='bold 14px '+F;g.fillText('单 元 门',76,34);
  for(let j=0;j<4;j++)b(28,62+6*j,96,3.1,'#162328');
  for(let y=0;y<4;y++)for(let x=0;x<3;x++){
   b(29+x*33,95+y*25,26,21,'#111c20');b(29+x*33,95+y*25,25,18,'#99a09c');
   disc(g,41+x*33,104+y*25,3,'#384546')
  }
  disc(g,76,204,3.8,'#b9dec2')
 }),.53);
 material('hdLintel',canvas(392,328,(g,w,h)=>{
  const p=g.createLinearGradient(0,0,0,h);p.addColorStop(0,'#161d2bc0');p.addColorStop(.31,'#23333757');p.addColorStop(1,'#25353600');
  g.fillStyle=p;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='destination-in';
  const q=g.createLinearGradient(0,0,w,0);
  for(const [u,c] of [[0,0],[.16,1],[.84,1],[1,0]])q.addColorStop(u,'rgba(0,0,0,'+c+')');
  g.fillStyle=q;g.fillRect(0,0,w,h)
 }),{wrap:false,shadow:false,transparent:true,depthWrite:false});
 nightPaint(atlas('hdSmall',[3,5,490,139],['一单元','二单元','三单元','四单元','恒达世纪新城','恒达世纪新城南门','公共自行车','黄海东路 28 号','公 告 栏','小区慢行','南门　育红东路','北门　黄海东路','五单元','六单元','七单元'],(g,w,h,t,i)=>{
  let b=brush(g);b(0,0,w,h,i>3&&i<7?'#126c63':i===9?'#b5472e':'#254f75');
  g.lineWidth=3;g.strokeStyle='#e6f0e4';g.strokeRect(8,8,w-16,h-16);g.fillStyle='#f7faf1';g.font='600 '+(i<4?'91':'68')+'px '+F;g.fillText(t,w*.5,h*.526,w-34)
 }),.74);
 nightPaint(atlas('hdBox',[4,1,332,247],range(4),(g,w,h,i)=>{
  let b=brush(g);b(0,0,w,h,i%2?'#d5d2c9':'#c4c2bb');b(5,6,w-10,h-11,'#e4e2d9');
  disc(g,118,124,102,'#908f88');disc(g,118,124,96,'#3b4445');
  for(let t=0;t<4;t++){
   g.save();g.translate(118,124);g.rotate(t*PI*.5);g.beginPath();g.ellipse(45,0,42,16,.5,0,TAU);g.fillStyle='#697275';g.fill();g.restore()
  }
  g.strokeStyle='#ced0cb';g.lineWidth=2.4;for(let j=12;j<99;j+=6){g.beginPath();g.arc(118,124,j,0,TAU);g.stroke()}
  b(116,20,4,208,'#b7b6af');b(16,122,204,4,'#c5c5b9');b(232,7,3,h-12,'#a9a8a2');b(244,30,64,17,['#43767b','#b23331','#b5b6af','#465e79'][i]);
  for(let y=92;y<204;y+=9)b(247,y,54,3,'#a7a79d')
 }),.12);
 material('hdLines',canvas(256,128,(g,w,h)=>{
  const b=brush(g);b(0,0,w,h,'#aaaeb0');for(let j=0;j<16;j++){b(0,8*j,w,1.1,'#555859');b(0,8*j+2,w,1.5,'#e0e0dc')}
 }),{shadow:false});
 material('hdPool',canvas(512,512,(g,w,h)=>{
  const b=brush(g);b(0,0,w,h,'#57796f');
  for(let i=0;i<3100;i++)b(r()*w,r()*h,r()*53+.8,r()*2+.51,pick(['#bdddca27','#ede5c936','#162a321d','#91c1c039']))
 }),{shadow:false});
 const m=material('hdNotice',canvas(774,408,(g,w,h)=>{
  const b=brush(g);b(0,0,w,h,'#eae1cc');b(0,0,w,68,'#ae422e');g.textBaseline='middle';g.fillStyle='#fff6e8';g.textAlign='center';g.font='bold 39px '+F;g.fillText('小 区 公 告 栏',w/2,36);
  for(let j=0;j<4;j++){
   let x=23+187*j,y=93+r()*25;b(x+3,y+5,162,225,'#42393444');b(x,y,162,225,['#ffffff','#e7f2e1','#e4ecfb','#fff8ce'][j]);disc(g,x+79,y+5,4,'#ac503d');g.fillStyle='#364d50';g.font='bold 21px '+F;g.fillText(['温馨提示','绿化养护','文明停车','节约用水'][j],x+81,y+39);
   for(let k=0;k<9;k++)b(x+13+(k===0?11:0),y+67+k*13,125-r()*27,3.1,'#686d66aa');
   g.font='11px '+F;g.fillText('物业服务',x+119,y+204)
  }
 }),{wrap:false,shadow:false});nightPaint(m,.3)
}

