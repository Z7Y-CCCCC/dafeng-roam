// Original material studies: small brick courses at the entry, zinc seams on
// the blue roof, and differently loaded shelves. No photos are embedded.
import {T,mats,material,canvas,grain,seeded,atlas,nightPaint,F} from './siteKit.js';
export function eastPaint(){
 if(mats.eastAshlar)return;
 const r=seeded(378009);
 const swatch=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 material('eastFlamed',canvas(512,512,(g,w,h)=>{
  swatch(g,0,0,w,h,'#d1d1ca');
  for(let i=0;i<24600;i++){
   const u=r(),s=.4+r()*1.87;
   swatch(g,r()*w,r()*h,s*1.1,s,u<.34?'#544f485c':u<.63?'#9a908240':'#ffffff83')
  }
  grain(g,w,h,20,r)
 }));
 // Reflect the same generated city and actual sky as the street glazing.
 // The doorway remains transparent and is never part of this mesh.
 nightPaint(material('eastPane',mats.glass.map,{transparent:true,opacity:.476,depthWrite:false,side:T.DoubleSide,shadow:false}),.21,true);
 material('eastAshlar',canvas(768,512,(g,w,h)=>{
  swatch(g,0,0,w,h,'#676a69');
  for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
   const x=(i+(j%2)*.5)*48,y=j*h/48;
   const b=155+(r()-.5)*22;
   swatch(g,x+.51,y+.5,46.82,h/48-1.08,'rgb('+b+','+(b+2)+','+(b+3)+')');
   swatch(g,x+.6,y+.54,46,.72,'#e5e5d846');swatch(g,x+1,y+h/48-1.53,46,.74,'#15233145');
  }
  grain(g,w,h,16,r)
 }),{side:T.DoubleSide});
 material('eastMetal',canvas(512,512,(g,w,h)=>{
  for(let i=0;i<8;i++){
   const x=i*64;let v=g.createLinearGradient(x,0,x+64,0);
   v.addColorStop(0,'#1c2836');v.addColorStop(.054,'#6d7f91');v.addColorStop(.099,'#526373');v.addColorStop(1,'#394958');
   swatch(g,x,0,64,h,v);for(let j=0;j<4;j++)swatch(g,x+2,126*j,2,3,'#9daab4');
  }grain(g,w,h,10,r)
 }),{side:T.DoubleSide});
 const cols=['#c87553','#785044','#a9433b','#cda458','#738594','#486977','#477e7b','#69816e','#90565c','#4b5666','#cbb998','#e8dfc6','#d9d7c0','#f2e5d1','#aaa69b'];
 const labels=['海盐','地理','自然','大丰','图集','童话','风物','江苏','百年','诗选','辞典','志','散文','江海','历史','岁月','绘本','卷'];
 const m=atlas('eastStacks',[2,3,768,358],[0,1,2,3,4,5],(g,w,h,i)=>{
  const b=(...p)=>swatch(g,...p);
  b(0,0,w,h,'#493a31');
  for(let j=0;j<3;j++){
   const y=119*j;
   for(let x=5;x<w-12;){
    const f=r(),n=8+~~(r()*17),H=69+~~(r()*38),t=y+113-H;
    const c=cols[(~~(r()*cols.length)+i*2)%cols.length];
    b(x,t,n,H,c);b(x,t,2,H,'#24212271');b(x+2,t+1,1.33,H-1,'#fff8e05e');
    if(f>.14)b(x+1.8,y+94,n-3,13,'#f5ecd5');
    b(x+2,y+99,n-4,2,'#262e42');b(x+3,t+4,n-5,1.4,'#f4dab6');
    const word=labels[~~(r()*labels.length)];g.fillStyle=['#cbb998','#e8dfc6','#d9d7c0','#f2e5d1','#aaa69b'].includes(c)?'#3d4047':'#fff0d2';
    g.font='600 '+Math.min(15,n-3)+'px '+F;
    for(let k=0;k<word.length;k++)g.fillText(word[k],x+n*.53,t+14+15*k,n-3);
    x+=n+(r()<.055?14+r()*34:.67)
   }
   let v=g.createLinearGradient(0,y,0,y+110);v.addColorStop(0,'#000000a4');v.addColorStop(.33,'#05091000');v.addColorStop(.87,'#00000000');v.addColorStop(1,'#00000028');
   b(0,y,w,115,v);b(0,y+113,w,7,'#b78961');b(0,y+113,w,1.7,'#e7c694');
  }grain(g,w,h,10,r)
 });nightPaint(m,.155);
 const topics=['报刊阅览','亲子少儿','书画展厅','视障阅览','自然科学','社会科学','综合阅览','自习室','电子阅览','地方文献','音乐欣赏','多功能报告厅'];
 nightPaint(atlas('eastTopics',[3,4,400,104],topics,(g,w,h,t,i)=>{
  swatch(g,0,0,w,h,['#355d5a','#365872','#735748'][Math.floor(i/4)]);
  swatch(g,9,12,3,h-24,'#eac580');g.fillStyle='#fff8e9';g.font='600 48px '+F;g.fillText(t,226,54,307);
  g.font='bold 31px Arial';g.fillStyle='#f8d28f';g.fillText((Math.floor(i/4)+1)+'F',43,55,55)
 }),.73);
 nightPaint(atlas('eastPages',[2,2,260,184],[0,1,2,3],(g,w,h,_,i)=>{
  swatch(g,0,0,w,h,'#e8e2cf');
  for(let x of [1,132]){
   swatch(g,x,3,126,176,'#f7f0db');swatch(g,x+7,16,66,4,'#40586a');
   for(let y=32;y<=163;y+=6)swatch(g,x+7,y,76+r()*35,1.6,'#918d80')
  }
  if(i%2===0){swatch(g,138,29,99,71,'#b9cdd3');swatch(g,138,71,99,29,'#72886b')}
  swatch(g,128,2,4,179,'#bead99');grain(g,w,h,11,r)
 }),.19);
 material('eastBrick',canvas(512,512,(g,w,h)=>{
  swatch(g,0,0,w,h,'#958374');
  for(let j=0;j<36;j++)for(let i=0;i<18;i++){
   let n=219+(r()-.47)*14;
   swatch(g,i*w/18+.6,j*h/36+.68,w/18-1.1,h/36-1.2,'rgb('+n+','+(n-7)+','+(n-12)+')')
  }grain(g,w,h,14,r)
 }));
}
// Kept separate so a first visit to the residential gate does not create
// any of the public reading-house textures.
export function eastCivicPaint(){
 if(mats.eastFlute)return;
 const r=seeded(60211);
 // Grey stone on the bookstore and pale ceramic rainscreen on the museum.
 material('eastFlute',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#817d78';g.fillRect(0,0,w,h);
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
   let b=217+(r()-.48)*12,x=i*128,y=j*h/5;
   g.fillStyle='rgb('+b+','+(b-2)+','+(b-5)+')';g.fillRect(x+1,y+1,126.9,h/5-1.3);
   g.fillStyle='#fff6';g.fillRect(x+1,y+1,126.9,1.1);
   g.fillStyle='#20272b21';g.fillRect(x+.7,y+.8,1.05,h/5-.7)
  }
  grain(g,w,h,16,r)
 }),{side:T.DoubleSide});
 // Woven, tied-back curtains behind the photographed glass wall.
 material('eastVoile',canvas(320,512,(g,w,h)=>{
  for(let x=0;x<w;x++){
   const b=200+Math.sin(x*.305)*21+Math.cos(x*.079)*9+Math.sin(x*.887)*6;
   g.fillStyle='rgb('+b+','+(b+4)+','+(b+2)+')';g.fillRect(x,0,1,h)
  }
  const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#17282e77');a.addColorStop(.105,'#525b621f');
  a.addColorStop(.77,'#44434011');a.addColorStop(1,'#22354361');g.fillStyle=a;g.fillRect(0,0,w,h);
  grain(g,w,h,10,r)
 }),{side:T.DoubleSide,transparent:true,opacity:.7,depthWrite:false,shadow:false});
 // Translucent-looking roof glazing, each UV repeat corresponds to one
 // modular roof light. It is not a window into an invented exhibition.
 nightPaint(material('eastLantern',canvas(256,256,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,0,h);
  for(let [t,c]of [[0,'#678791'],[.13,'#a4c1c5'],[.53,'#c3d5d5'],[1,'#7f9ca9']])a.addColorStop(t,c);
  g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let x of [0,127,253]){g.fillStyle='#354552';g.fillRect(x,0,3,h);g.fillStyle='#e3edeb';g.fillRect(x+3,0,1,h)}
  for(let y of [0,128,254]){g.fillStyle='#4f646e';g.fillRect(0,y,w,3)}
  grain(g,w,h,8,r)
 }),{side:T.DoubleSide}),.28);
 nightPaint(material('eastExhibit',canvas(384,512,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,0,h);
  for(let [t,c]of [[0,'#6f889e'],[.2,'#8a9fb4'],[.44,'#7393a8'],[.69,'#688998'],[.84,'#5e747e'],[1,'#394d51']])a.addColorStop(t,c);
  g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++){
   g.fillStyle=j%2?'#d3ebe712':'#2d3d4519';g.fillRect(j*w/6,0,w/6,h);
   g.fillStyle='#14263542';g.fillRect(j*w/6,0,2.5,h)
  }
  for(let y of [6,107,114,252,369,487]){g.fillStyle='#1e35444a';g.fillRect(0,y,w,3.4)}
  grain(g,w,h,6,r)
 }),{side:T.DoubleSide,shadow:false}),.285,true)
}
