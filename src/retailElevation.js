// The three high streets share only the glazing system and the sign atlas.
// Geometry and captions are based on the views indexed in research/civic/east;
// the photographs themselves are deliberately NOT textures in the game.
import {T,box,face,quad,canvas,material,mats,grain,seeded,atlas,nightPaint,labelFace,F,PI,TAU} from './siteKit.js';
const slate='#28363f',milk='#f3f0e9';
const labels=[
 ['大润发','#df3841'],['RT-Mart','#d9343e','italic bold','Georgia'],['中福华晓药房',milk],['KFC','#fffbf1','italic bold','Georgia'],
 ['肯 德 基',milk],['大 娘 水 饺',milk],['P   停车入口  ↑',milk],
 ['大娘水饺',milk],['植物医生','#d9e6d7'],['美甲','#f4ded7'],['中国黄金',milk],['吾悦广场','#282a36'],['星轶影城','#242634'],['STARX','#1c5181','bold','Arial'],['家家悦超市','#a83031'],['天空之城','#edaf27'],['GAP','#33435a','500','Georgia'],['七欣天','#aa3028'],
 ['STARBUCKS COFFEE',milk,'600','Arial'],['中交美庐城','#c8392d'],['luckin coffee','#fffaf1','600','Arial'],['正新鸡排','#fff6dc'],['塔斯汀','#41535b'],['mi','#fffbef','bold','Arial'],['绿色','#345338'],
 ['绿苏','#345338'],['中国牛','#dcca83'],['大润发',milk],['大丰店',milk],['吾悦广场',milk],
 ['WUYUE'],['入口',milk],['出口',milk],['绵柔 · 绿苏','#283b32'],
 ['多奇妙乐园','#a55733'],['脉搏健身','#37373a'],
];
// Keep gameplay geometry (decks, entrances, roof and skyline) in the outer
// batch. The heavy fittings are built once with the same local coordinates.
// k.detail normally disables shadow casting for small decorations; this
// room-sized batch must retain the original material response up close.
export function retailInside(k,x,z,y,range,maxY,build){
 const g=k.detail(x,z,y,range,maxY,build);
 for(const m of g.children)if(m.isMesh&&!m.isInstancedMesh)m.castShadow=!!m.material.userData.shadow;
 g.name=k.s.id+':interior';
 return g
}
export function shopLetter(t,x,y,z,w,h){
 const index=labels.findIndex(l=>l[0]===t);
 if(index<0)throw Error('Missing retail lettering: '+t);
 labelFace('retailStreetLetters',index,x,y,z,w,h)
}
export function elevationPaint(){
 if(mats.retailStreetLetters)return;
 nightPaint(atlas('retailStreetLetters',[4,9,480,128],labels,(g,w,h,[t,c,bold='bold',font=F])=>{
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=c||milk;
  const type=bold+' 96px '+font;g.font=type;
  // Treat the atlas cell as a normalised design rather than stretching the
  // letter pixels anew for each placement. A small edge shadow gives depth.
  g.shadowColor='rgba(16,15,18,.68)';g.shadowBlur=1.75;g.shadowOffsetY=3;g.shadowOffsetX=1.7;
  if(t==='WUYUE'){
   g.font='bold 98px "Trebuchet MS",Arial';const hues=['#e79766','#df785c','#a6506c','#515490','#3185a6'];
   for(let j=0;j<5;j++){g.fillStyle=hues[j];g.fillText(t[j],(j+.5)*96,68,91)}
  }else{
   g.translate(w*.5,h*.516);g.scale((w-24)/g.measureText(t).width,1);g.fillText(t,0,0)
  }
 },{alphaTest:.36}),.97);
 // Subtle skyline response comes from the same world-space glass pass as
 // the other buildings; the neutral pane grain avoids baked-in false shops.
 const r=seeded(8445);
 nightPaint(material('retailLowE',canvas(512,512,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#86a5b5');grad.addColorStop(.57,'#648393');grad.addColorStop(1,'#435c69');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let j=0;j<16;j++){
   const x=j*w/16;
   g.fillStyle='rgba(212,215,207,'+(.015+r()*.071)+')';g.fillRect(x,0,w/16-.5,h);
   g.fillStyle='#1726312f';g.fillRect(x+.3,0,1.1,h)
  }
  for(let i=0;i<60;i++){g.fillStyle='#abc2ca09';g.fillRect(r()*w,0,1+r()*5,h)}
  grain(g,w,h,4,r)
 }),{shadow:false,side:T.DoubleSide}),.38,true);
 nightPaint(material('streetStone',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#9b8c79';g.fillRect(0,0,w,h);
  for(let y=0;y<8;y++)for(let x=0;x<5;x++){
   g.fillStyle=['#ddc8ae','#dfcbb1','#d9c3a9','#dec7ad','#e0c8ad'][~~(r()*5)];
   g.fillRect(x*102.4+1,y*64+1,101.3,62.92);
   g.fillStyle='#ffecd570';g.fillRect(x*102.4+2,y*64+1.2,99.8,1.3)
  }
  grain(g,w,h,9,r)
 })),.24)
}
// Common modular curtain wall, in site coordinates; recessed edge seals and
// distinct seam depths read from the footpath as well as from across the road.
export function glassBay(lo,hi,base,top,z,pitch=1.69,step=3.25,tint='#cad8e2',frame=slate){
 const W=hi-lo,H=top-base,X=(hi+lo)*.5,Y=(top+base)*.5;
 const n=Math.max(1,Math.round(W/pitch)),m=Math.max(1,Math.round(H/step));
 face(X,Y,z,W,H,tint,'retailLowE',0,n/16,1);
 for(let j=0;j<=n;j++){
  const x=lo+j*W/n;
  box(x,Y,z+.045,j===0||j===n?.127:.068,H,.129,frame,'litWall');
  if(j%3===0)box(x-.029,Y,z+.115,.018,H,.018,'#87959a','fine')
 }
 for(let j=0;j<=m;j++){
  const y=base+j*H/m;
  box(X,y,z+.049,W,j===0||j===m?.153:.088,.13,frame,'litWall');
  if(j>0&&j<m)box(X,y-.116,z+.015,W,.158,.049,'#36474f','fine')
 }
}
// The lower bays are neutral glazing unless a photographed fascia is legible.
export function streetBay(lo,hi,z,h,col='#383e43',label='',width=0,tint='#acbcc3'){
 const w=hi-lo,x=(hi+lo)/2;
 glassBay(lo,hi,.16,h-.95,z,1.56,2.88,tint);
 box(x,.161,z+.051,w,.236,.234,'#554f48','litWall');
 box(x,h-.513,z+.212,w,.985,.677,col,'litWall');
 box(x,h-.994,z+.33,w,.084,.512,'#353330','litWall');
 box(x,h-1.025,z+.465,w-.31,.035,.068,'#fff0ca','litDecor');
 if(label)shopLetter(label,x,h-.503,z+.57,width||w*.72,.803);
 for(const edge of [lo,hi])box(edge,1.66,z+.083,.113,3.216,.228,'#5d5952','litWall')
}
export function steelLoop(x,y,z,rx,rz,dy,thick,c,segments=44){
 const at=(q,offset,h)=>[x+(rx+offset)*Math.sin(q),y+dy*Math.sin(q)+h,z+(rz+offset)*Math.cos(q)];
 for(let j=0;j<segments;j++){
  const a=j*TAU/segments,b=(j+1)*TAU/segments;
  quad([at(a,0,0),at(b,0,0),at(b,0,thick),at(a,0,thick)],c,'two');
  quad([at(a,0,thick),at(b,0,thick),at(b,-thick,thick),at(a,-thick,thick)],c,'two');
  quad([at(a,0,0),at(b,0,0),at(b,-thick,0),at(a,-thick,0)],c,'two')
 }
}
