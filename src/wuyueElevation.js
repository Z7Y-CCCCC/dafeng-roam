// 新村西路 · 南面。From the two broad glazed wings and the white central
// saddle in wyFaceNW / wyFaceN / wyFaceNE. The three campaign panels are
// original illustration, not pixels from the recorded advertisements.
import {T,box,face,quad,post,plane,material,mats,canvas,grain,seeded,TAU,PI,doors,atlas,nightPaint,labelFace,F} from './siteKit.js';
import {elevationPaint,glassBay,streetBay,shopLetter} from './retailElevation.js';
import {retailForecourt} from './retailForecourt.js';
const pearl='#fcfcfc',grey='#9da1a8',inky='#25333d',cream='#e7d5ae',ice='#e4edf1';
function skinPaint(){
 elevationPaint();if(mats.wyDiamond)return;
 const r=seeded(64153);
 const skin=material('wyDiamond',canvas(672,840,(g,w,h)=>{
  const a=56,b=70;
  g.fillStyle='#c5c7c8';g.fillRect(0,0,w,h);
  for(let j=-1;j<=12;j++)for(let i=-1;i<=6;i++){
   const x=2*i*a+(j&1)*a,y=b*j;
   const v=g.createLinearGradient(x-a,y-b,x+a,y+b);
   v.addColorStop(0,'#f9f9f8');v.addColorStop(1,['#dededc','#e0e2e2','#e6e5e4','#e2e2e0'][~~(r()*4)]);
   g.fillStyle=v;g.beginPath();g.moveTo(x,y-b+1);g.lineTo(x+a-1,y);g.lineTo(x,y+b-1);g.lineTo(x-a+1,y);g.closePath();g.fill();
   g.strokeStyle='#ffffffe3';g.lineWidth=1.15;g.beginPath();g.moveTo(x-a+2,y);g.lineTo(x,y-b+2);g.stroke();
   if((i+3*j)%7===0){g.fillStyle='#b1b2b3';g.beginPath();g.arc(x,y-b+2,1.2,0,TAU);g.fill()}
  }
  grain(g,w,h,5,r)
 }),{side:T.DoubleSide});nightPaint(skin,.49);
 nightPaint(atlas('wyStreetArt',[3,2,304,524],[0,1,2,3,4,5],(g,w,h,t,i)=>{
  // The small street pylons carry different campaigns from the mall wall.
  // Keep the observed colour masses, not invented campaign or brand names.
  if(i>=3){
   const col=['#a33c42','#5f727c','#396a83'][i-3];
   g.fillStyle=i===3?'#f6f3ee':'#dce8e9';g.fillRect(0,0,w,h);g.fillStyle=col;
   g.fillRect(48,51,135,10);g.fillRect(48,74,99,5);
   if(i===3){
    g.fillStyle='#f0e2d9';g.beginPath();g.arc(152,266,121,0,TAU);g.fill();
    for(const [x,y,s] of [[178,252,1.21],[99,304,.83]]){
     g.save();g.translate(x,y);g.scale(s,s);g.rotate(.11);
     g.fillStyle=col;g.beginPath();g.moveTo(-44,-74);g.lineTo(44,-74);g.lineTo(33,72);g.lineTo(-33,72);g.fill();
     g.fillStyle='#efe8db';g.fillRect(-46,-82,92,12);g.fillRect(13,-124,5,47);
     g.fillStyle='#c5946c';g.fillRect(-32,-13,64,31);g.restore()
    }
   }else{
    const bg=g.createLinearGradient(0,90,0,420);
    bg.addColorStop(0,i===4?'#536069':'#3b809d');bg.addColorStop(1,i===4?'#846052':'#b5ccb7');
    g.fillStyle=bg;g.fillRect(0,105,w,313);
    for(let j=0;j<5;j++){g.fillStyle=j%2?'#e2e6ce96':'#23334348';g.beginPath();g.ellipse(125+j*19,293,40+j*13,96,-.42+j*.31,0,TAU);g.fill()}
   }
   g.fillStyle=col;g.fillRect(48,448,209,5);g.fillRect(48,467,142,3);grain(g,w,h,6,r);return
  }
  const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,['#e0cbbf','#d6e6f2','#fcf1de'][i]);
  grad.addColorStop(1,['#aa938a','#a6b5d2','#dfbdad'][i]);g.fillStyle=grad;g.fillRect(0,0,w,h);
  if(i===2){
   g.fillStyle='#a6382b';g.fillRect(10,14,w-20,89);
   g.fillStyle='#ffead7';g.font='bold 56px '+F;g.fillText('七欣天',w/2,59);
   g.fillStyle='#71342b';g.beginPath();g.ellipse(154,286,144,123,-.11,0,TAU);g.fill();
   for(let j=0;j<91;j++){
    const a=r()*TAU,d=Math.sqrt(r())*118,x=153+Math.sin(a)*d,y=271+Math.cos(a)*d*.806;
    g.fillStyle=['#dd6b32','#cb3925','#f3ac60','#904928','#f2c997','#587442'][~~(r()*6)];
    g.beginPath();g.ellipse(x,y,7+r()*21,5+r()*8,r()*PI,0,TAU);g.fill()
   }
   g.fillStyle='#bc4430';g.fillRect(0,449,w,72);g.fillStyle='#fffceb';g.font='700 41px '+F;g.fillText('4F',w/2,485)
  }else{
   // Unidentified faces are not reconstructed. Use a folded shirt on a
   // colour field with the same dark/light hierarchy, not another movie card.
   g.save();g.translate(149,195);g.rotate(i?-.18:.12);
   g.fillStyle=i?'#6382a1':'#362e34';g.beginPath();g.moveTo(-46,-125);g.lineTo(-122,-75);g.lineTo(-159,45);g.lineTo(-87,61);g.lineTo(-85,154);g.lineTo(85,154);g.lineTo(88,56);g.lineTo(157,47);g.lineTo(126,-79);g.lineTo(42,-125);g.closePath();g.fill();
   g.fillStyle=i?'#e0e7ec':'#77625a';g.beginPath();g.moveTo(-43,-124);g.lineTo(0,-42);g.lineTo(42,-124);g.closePath();g.fill();
   g.strokeStyle=i?'#9dadbc':'#564950';g.lineWidth=4;g.beginPath();g.moveTo(0,-50);g.lineTo(0,149);g.stroke();
   for(let j=0;j<5;j++){g.fillStyle='#ded7c4';g.beginPath();g.arc(7,-28+j*39,2.4,0,TAU);g.fill()}g.restore();
   g.fillStyle='#efede5';g.fillRect(0,368,w,155);
   if(i){g.fillStyle='#303749';g.font='92px Georgia';g.fillText('G A P',w/2,438,225)}
   else{g.fillStyle='#75665c';for(let v of [0,1])g.fillRect(v?95:52,428+v*23,v?118:202,4)}
  }
  grain(g,w,h,7,r)
 }),.48)
}
function ease(t){return t<=0?0:t>=1?1:t*t*(3-2*t)}
function profile(u){
 const t=Math.min(1,Math.max(0,(u-54)/10.33)),a=t*PI/2;
 const x=Math.min(u,54)+6.53*Math.sin(a),z=-25.816-6.532*(1-Math.cos(a));
 const lobe=ease((u-15.6)/13.6)*(1-ease((u-48.6)/9.42));
 const lo=6.688+lobe*10.456,hi=18.391+4.824*ease(u/25.967);
 return {x,z,lo,hi}
}
function fold(s,u,v){
 // Sample the envelope continuously. Each fold retains the same UV scale:
 // the diamond seams and night trim do not restart at every segment.
 const A=profile(u),B=profile(v);
 function stripe(L,R,U,V,depth,c,m='litWall',tiled=false){
  let p=[[s*A.x,L,A.z+depth],[s*B.x,R,B.z+depth],[s*B.x,V,B.z+depth],[s*A.x,U,A.z+depth]];
  let uv=tiled?[u/7.31,L/9.141,v/7.31,R/9.141,v/7.31,V/9.141,u/7.31,U/9.141]:[0,0,1,0,1,1,0,1];
  if(s<0){p=[p[1],p[0],p[3],p[2]];uv=[uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]]}
  quad(p,c,m,uv)
 }
 stripe(A.lo,B.lo,A.hi,B.hi,0,pearl,'wyDiamond',true);
 stripe(A.hi-.182,B.hi-.182,A.hi+.012,B.hi+.012,.026,'#e3e4e6');
 stripe(A.lo-.176,B.lo-.176,A.lo,B.lo,.026,'#494852');
 stripe(A.lo-1.16,B.lo-1.16,A.lo-.174,B.lo-.174,-.115,pearl,'wyDiamond',true);
 stripe(A.lo-1.275,B.lo-1.275,A.lo-1.159,B.lo-1.159,-.094,'#6c6261');
 stripe(A.lo-1.845,B.lo-1.845,A.lo-1.273,B.lo-1.273,-.329,cream);
 stripe(A.lo-1.902,B.lo-1.902,A.lo-1.844,B.lo-1.844,-.306,inky);
 // Keep the earlier night show, now clipped to the actual folded surface.
 stripe(A.lo+.09,B.lo+.09,A.hi-.201,B.hi-.201,.038,pearl,'wyLED',true);
 const ret=(a,b,d1,d2,c)=>quad([[s*A.x,a,A.z+d1],[s*B.x,b,B.z+d1],[s*B.x,b,B.z+d2],[s*A.x,a,A.z+d2]],c,'two');
 ret(A.hi,B.hi,0,-2.91,'#d9dde0');ret(A.lo-.174,B.lo-.174,.024,-.131,'#666368');
 ret(A.lo-1.274,B.lo-1.274,-.073,-.347,'#808184');ret(A.lo-1.9,B.lo-1.9,-.294,-2.81,'#c3baa9')
}
function pinholes(){
 // Projecting triangular tabs sit in a graduated patch beneath the title.
 for(let s of [-1,1])for(let j=0;j<12;j++)for(let n=0;n<50;n++){
  const u=.79+1.132*n+(j%2?.566:0),h=7.379+j*.788;
  const {z,lo}=profile(u);
  if(h<lo+.497||h>14.8+1.08*Math.sin(.4*u)||u>54)continue;
  if(u<15.98&&u>2.1&&h>8.5&&h<15.78)continue;
  const X=s*u,A=[X-.285,h+.104,z+.093],B=[X+.285,h+.104,z+.093],C=[X,h-.262,z+.06];
  quad([A,B,C],'#a4a6aa','two');quad([[X-.268,h+.159,z+.097],[X+.268,h+.159,z+.097],[X,h-.113,z+.257]],'#eeece9','two')
 }
}
function campaigns(){
 const z=-25.654;
 for(let s of [-1,1]){
  box(s*9.308,11.787,z,13.366,6.771,.218,'#abaeb0','litWall');
  box(s*9.308,11.795,z+.116,13.129,6.539,.091,'#e1e1df','litWall')
 }
 for(let i=0;i<3;i++){
  const x=4.99+4.347*i;
  labelFace('wyStreetArt',i,x,11.781,z+.186,4.158,6.327);
  box(x-2.153,11.777,z+.172,.044,6.396,.048,grey,'fine')
 }
 for(let [str,x,y,w,h] of [['星轶影城',-12.435,13.505,5.556,1.714],['STARX',-6.152,13.506,6.028,1.726],['家家悦超市',-11.759,11.573,6.601,1.376],['天空之城',-12.068,9.808,4.934,1.334]]){
  if(str==='天空之城')box(x,y,z+.198,5.038,1.423,.076,'#343439','litWall');
  shopLetter(str,x,y,z+.267,w,h)
 }
 // Both names are legible on the left directory in wyFaceNW and listed
 // in the 2020 opening report. A directory is not a floor-plan pin.
 shopLetter('多奇妙乐园',-5.781,11.572,z+.265,5.073,1.37);
 shopLetter('脉搏健身',-6.193,9.801,z+.267,5.616,1.347);
 for(let s of [-1,1]){
  const mid=37.616*s;
  shopLetter('WUYUE',mid-4.162,20.281,-25.622,10.451,2.699);
  shopLetter('吾悦广场',mid+5.316,20.249,-25.622,8.12,2.598)
 }
}
export function wuyueElevation(k){
 skinPaint();
 for(let s of [-1,1]){
  k.solid(s*35.5,10.928,-29,47.2,21.97,.657,pearl,'wyDiamond',10.14);
  k.solid(s*59.32,10.836,-75.04,.53,21.736,92.36,pearl,'wyDiamond',11.54);
  for(let t=-34;t>-119;t-=4.465)face(s*59.625,2.754,t,4.416,4.797,'#e5e7e5','screenGlass',s*PI/2);
  box(s*59.68,5.639,-75,.31,.239,92.836,'#c1b496','litDecor');
  for(let i=0;i<110;i++)fold(s,i*64.33/110,(i+1)*64.33/110);
  for(let i=0;i<7;i++){
   const u=11.9+i*6.74;
   streetBay(s<0?-u-6.74:u,s<0?-u:u+6.74,-28.502,4.389,i===3&&s>0?'#1c302c':'#47484a',i===3&&s>0?'STARBUCKS COFFEE':'',5.792,'#a1b5bd')
  }
  for(let t of [6.04,9.194]){
   const x=t*s;
   post(x,-23.385,.03,4.38,.158,'#9fa3a5','litWall',12);k.circle(x,-23.385,.16);
   post(x,-23.385,.03,.52,.191,'#626a6f','litWall',12)
  }
 }
 k.solid(0,11,-121.35,119.44,22.155,.433,pearl,'wyDiamond',10.31);
 // A physical upper wall prevents the player walking out of a floor above
 // the doorway. Its inner side is at the same line as the gallery walls.
 k.solid(0,13.506,-29.08,23.808,17.876,.236,'#698691','screenGlass');
 glassBay(-59.48,59.48,4.334,22.659,-28.305,1.239,3.022,'#c5dae7','#283d4c');
 for(let s of [-1,1])for(let i=0;i<3;i++){
  let y=4.537+i*4.112;
  box(s*37.086,y,-28.118,29.43,.225,.137,'#3b505b','litWall')
 }
 box(0,4.502,-26.701,117.765,.242,4.768,'#89949a','litWall');
 box(0,4.62,-24.269,116.913,.102,.195,'#d7d7d0','litWall');
 box(0,4.343,-24.386,116.779,.058,.145,'#ffefcf','litDecor');
 box(0,4.486,-24.48,23.964,.294,4.164,'#646f77','litWall');
 box(0,4.433,-22.342,24.022,.102,.17,'#d6d4ca','litWall');
 for(let i=-5;i<=5;i++)box(i*2.15,4.322,-25.334,.143,.063,5.348,i%2?'#ffecd3':'#555b5b',i%2?'litDecor':'litWall');
 doors(k,0,-29.12,23.76,4.477,6.94,.071,'#596669');
 pinholes();campaigns();
 // The three narrow ground-level advertising pylons beside the cycle bays.
 for(let [i,x] of [-14.48,-7.851,8.056].entries()){
  const z=-6.081;
  k.solid(x,2.338,z,1.404,4.599,.487,'#e9eae9','litWall');
  box(x,.208,z,1.512,.314,.576,'#bcbfbd','litWall');
  box(x,2.653,z+.253,1.309,3.268,.034,'#bdbfbf','litWall');
  labelFace('wyStreetArt',i+3,x,2.653,z+.284,1.239,3.212);
  for(let j=0;j<3;j++)box(x,.714+j*.084,z+.256,.707-j*.096,.03,.028,'#6b7274','fine')
 }
 retailForecourt(k);
 k.name('吾悦广场 · 南门',0,-13,60,34);
 k.mark('吾悦 · 外广场',-17.96,-1.18,.484,.166);
 k.mark('吾悦 · 正门',.24,-22.77,0,.12)
}
