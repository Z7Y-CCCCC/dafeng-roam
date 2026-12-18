import {PI,TAU,seeded,rand,between,choose,footprints,block,disk,slope} from './layout.js';
import {T,box,beam,face,plane,post,ring,oval,quad,strip,canvas,material,grain,shade,textMat,ao} from './gfx.js';
import {light,tree,hedge,bench} from './nature.js';
import {venue} from './venue.js';
import {fzCourts,fzTrack,fzRacket,fzApron,fzTrackBase} from './schoolPlan.js';
export const track=fzTrack,gym={x:-208,z:-105,w:51,d:57};
const stripe='#fff7e4',red='#fff2e7';
function surface(name,c){
 material(name,canvas(512,512,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);grain(g,w,h,36,seeded(517))}),{shadow:false})
}
function goal(x,z,s){
 for(let a of [-1,1]){
  post(x+3.66*a,z,.077,2.44,.065,'#fff','solid',8);
  post(x+3.66*a,z+s*1.88,.077,1.95,.055,'#eee','solid',8);
  beam([x+3.66*a,2.52,z],[x+3.66*a,2.03,z+s*1.88],.061,.061,'#fafafa');
  disk(x+3.66*a,z,.084)
 }
 box(x,2.51,z,7.44,.132,.14,'#fafaf7');
 face(x,1.03,z+s*1.87,7.32,1.9,'#fff','net',s>0?0:PI,7.32,1.9);
 for(let a of [-1,1])face(x+3.66*a,1.12,z+s*.93,1.86,2.1,'#f9f9ef','net',PI/2,1.86,2.1);
 quad([[x-3.66,2.52,z],[x+3.66,2.52,z],[x+3.66,2.03,z+s*1.88],[x-3.66,2.03,z+s*1.88]],'#fff','net',[0,0,7.32,0,7.32,1.88,0,1.88]);
 block(x,z+1.87*s,7.31,.08,2.03)
}
function football(){
 const {x,z,r,l,lanes,width}=track,outer=r+lanes*width;
 const paint=(a,b,w,d,c=stripe,h=.107)=>plane(x+a,h,z+b,w,d,c);
 plane(x,.03,z,fzTrackBase[2],fzTrackBase[3],'#d1c2ad','walk',5.1);
 plane(x,.045,z,2*outer,l*2,red,'track',5.3);
 for(let s of [-1,1])ring(x,.045,z+s*l,outer,outer,0,0,red,'track',s<0?PI/2:-PI/2,s<0?1.5*PI:PI/2,76,5);
 for(let i=0;i<=lanes;i++){
  const line=r+i*width;
  for(let s of [-1,1]){
   paint(line*s,0,.078,l*2,stripe,.071);
   ring(x,.073,z+l*s,line+.04,line+.04,line-.04,line-.04,stripe,'base',s<0?PI/2:-PI/2,s<0?PI*1.5:PI/2,88)
  }
 }
 for(let s of [-1,1]){
  ring(x,.055,z+s*l,r-.065,r-.065,0,0,'#f5c2af','track',s<0?PI/2:-PI/2,s<0?1.5*PI:PI/2,60,6);
  paint(s*(r+width*lanes/2),l-.92,lanes*width,.122,stripe,.083);
  for(let i=0;i<lanes;i++){
   let at=x+(r+width*(i+.5))*s;
   const key='lane'+i;
   if(s===-1)textMat(key,String(i+1),{w:128,h:180,size:116,font:'Arial',fg:'#ffffff'});
   plane(at,.083,z+l-1.82,.78,1.15,'#fff',key,0,s===-1?PI:0);
   for(let j=-3;j<=3;j++)plane(at,.082,z+j*9.2,.45,.083,j%2?'#f5d388':'#eeeeeb')
  }
 }
 for(let j=0;j<18;j++){
  const size=97.2/18,cz=-48.6+size*(j+.5);
  plane(x,.089,z+cz,63.92,size+.003,j%2?[.112,.738,.241]:[.087,.55,.18],'grass',5.5)
 }
 for(let s of [-1,1]){
  paint(30.88*s,0,.149,95.2);paint(0,47.6*s,61.76,.15);
  for(let [w,d]of [[40.3,16.5],[18.3,5.5]]){
   for(let k of [-1,1])paint(w*.5*k,(47.6-d*.5)*s,.145,d);
   paint(0,(47.6-d)*s,w,.145)
  }
  oval(x,.113,z+36.6*s,.19,.19,stripe);
  let start=s>0?PI-.89:-.89;
  ring(x,.111,z+36.6*s,9.15,9.15,8.99,8.99,stripe,'base',start,start+1.78,36);
  goal(x,z+s*47.6,s)
 }
 paint(0,0,61.76,.156);oval(x,.115,z,.19,.19,stripe);
 ring(x,.112,z,9.15,9.15,8.99,8.99,stripe,'base',0,TAU,64);
 for(let s of [-1,1])for(let q of [-1,1]){
  let X=x+30.88*s,Z=z+47.6*q;
  post(X,Z,.105,1.38,.022,'#eee','fine');face(X+.165,1.38,Z,.33,.23,'#ffc030','two')
 }
 for(let s of [-1,1])for(let a of [-1,1]){
  let X=x+42*s,Z=z+62*a;
  post(X,Z,.05,19,.19,'#aab7ba');disk(X,Z,.22);
  for(let k=-2;k<=2;k++)for(let j=0;j<3;j++){
   let Y=18.4+j*.72;
   box(X+k*.81,Y,Z,.73,.64,.28,'#63747c');face(X+k*.81,Y,Z-a*.16,.63,.54,'#fffbea','glow',a<0?0:PI)
  }
 }
}
function grandstand(){
 const x=-341.5,z=track.z;
 footprints.push({x,z,w:10.3,d:71,style:'service'});
 for(let j=0;j<10;j++){
  let X=x+4.5-j*.94,h=.39+j*.405;
  box(X,h/2,z,1,h,70,'#c4c4bc');
  slope(X,z,.951,70,h);
  for(let k=-3;k<=3;k++){
   let Z=z+k*10;box(X,h+.092,Z,.51,.2,8.23,j%3===0?'#8ac5df':'#3f85a9');
   box(X-.21,h+.286,Z,.1,.42,8.22,j%3===0?'#78bdd7':'#397da1')
  }
 }
 for(let j=-4;j<=4;j++){
  let Z=z+j*8.47;post(x-4,Z,.07,8.64,.174,'#e0e5e5');disk(x-4,Z,.26);
  beam([x-4,6.42,Z],[x+4.23,9.14,Z],.112,.11,'#e8e1da');
  beam([x-4,8.61,Z],[x+6.54,9.37,Z],.104,.104,'#d3dadd')
 }
 quad([[x-5,8.73,z+35],[x+6.64,9.52,z+35],[x+6.64,9.52,z-35],[x-5,8.73,z-35]],'#e9f3ee','two');
 box(x+6.57,9.5,z,.23,.45,70,'#e6ebe9');
 block(x-4.72,z,.3,70,5.1)
}
function court(x,z,scale=1){
 let w=15*scale,d=28*scale;
 const p=(X,Z,W,D,c,y=.081)=>plane(x+X*scale,y,z+Z*scale,W*scale,D*scale,c);
 plane(x,.045,z,w+2.38,d+3.63,'#d89a86','track',4);
 plane(x,.061,z,w,d,'#799786','court',5.4);
 for(let a of [-1,1]){
  p(a*7.48,0,.098,28,stripe);p(0,a*13.97,15,.102,stripe);
  p(0,a*11.02,4.9,5.8,'#fff1ea',.068);
  p(0,a*11.02,4.67,5.66,'#fff2e7',.072);
  plane(x,.075,z+a*11*scale,4.68*scale,5.73*scale,'#f1b99d','track',4.2);
  ring(x,.084,z+a*8.2*scale,1.8*scale,1.8*scale,1.7*scale,1.7*scale,stripe,'base',0,TAU,30);
  const start=a>0?PI/2:PI*1.5;
  ring(x,.081,z+a*12.36*scale,6.68*scale,6.68*scale,6.57*scale,6.57*scale,stripe,'base',start,start+PI,46);
  const Z=z+a*14.99*scale;
  post(x,Z,.086,3.21,.12,'#0f7569','solid',8);disk(x,Z,.25);
  box(x,.46,Z,.47,.87,.51,'#0b705d');
  beam([x,2.66,Z],[x,3.60,Z-1.82*a],.083,.083,'#3f8569');
  box(x,3.54,Z-.87*a,.12,.13,1.89,'#237462');
  box(x,3.52,Z-1.88*a,1.88,1.21,.08,'#eeece2');face(x,3.52,Z-1.93*a,1.92,1.25,'#fff','backboard',a<0?0:PI);
  ring(x,3.10,Z-2.16*a,.262,.262,.221,.221,'#e34e23','two',0,TAU,22);
  for(let j=0;j<10;j++){
   let t=j*TAU/10;
   beam([x+.23*Math.cos(t),3.10,Z-2.16*a+.23*Math.sin(t)],[x+.14*Math.cos(t+.3),2.72,Z-2.16*a+.14*Math.sin(t+.3)],.01,.01,'#eee','fine',4)
  }
 }
 p(0,0,15,.105,stripe);ring(x,.086,z,1.8,1.8,1.7,1.7,stripe,'base',0,TAU,32)
}
function athleticsHall(){
 let {x,z,w,d}=gym;
 const gate=5.44,F=z+d*.5,inner=(w-gate)/2;
 footprints.push({x,z,w,d,style:'service'});
 // Hollow shell: the front steps run continuously into the court.
 box(x,6.5,z-d*.5+.25,w,13,.5,'#d8d6d3','wall',6);
 block(x,z-d*.5+.25,w,.5);
 box(x,8.76,F-.25,gate,8.48,.5,'#d8d6d3','wall',6);
 block(x,F-.25,gate,.5,13,4.52);
 box(x,.29,z,w,.58,d,'#928c80');
 slope(x,z,w,d+.25,.584);
 box(x,.292,F+1.68,21.25,.584,3.56,'#b6b6ac');
 slope(x,F+1.68,21.25,3.56,.584);
 for(let a of [-1,1]){
  const X=x+a*(w*.5+.1),Z=z+a*(d*.5+.12);
  const P=x+a*(gate+inner)/2;
  box(P,6.5,F-.25,inner,13,.5,'#d8d6d3','wall',6);
  block(P,F-.04,inner,.93);
  box(P,.78,F+.026,inner,1.56,.45,'#83786f');
  box(X-a*.34,6.5,z,.5,13,d,'#d8d6d3','wall',6);
  block(X-a*.17,z,.97,d);
  box(X-a*.096,.78,z,.43,1.56,d+.18,'#83786f');
  if(a<0)face(x,6.4,Z,w-3,10.25,'#bad4de','glass',PI,10,3);
  else{
   for(let s of [-1,1])face(x+s*(w+gate-3)/4,6.4,Z,(w-3-gate)/2,10.25,'#bad4de','glass',0,4.5,3);
   face(x,8.25,Z,gate,6.55,'#bad4de','glass',0,1,2);
  }
  face(X,7.2,z,d-3.1,8.8,'#d0dfed','glass',a*PI/2,12,3);
  for(let j=0;j<15;j++){
   let k=j/14-.5;
   if(a<0||j!==7)box(x+k*(w-2),6.99,Z+.24*a,.69,13.24,.64,'#ecefe9');
   else box(x,9.41,Z+.24,.69,8.46,.64,'#ecefe9');
   box(X+.23*a,6.99,z+k*(d-2),.68,13.24,.74,'#e5e7e1');
  }
  for(let j=0;j<2;j++){
   box(x+(j?1:-1)*20,6.13,Z+.56*a,8.25,12.31,1.18,'#b9694f');
   block(x+(j?1:-1)*20,Z+.56*a,8.28,1.2);
   for(let k=0;k<4;k++)box(x+(j?1:-1)*20,3+k*2.48,Z+a*1.18,7.52,.14,.15,'#d8b391','fine')
  }
 }
 for(let i=0;i<20;i++){
  let u=i/10-1,v=(i+1)/10-1,h=k=>13.64+2.35*(1-k*k),L=w/2+1.65,D=d/2+1.4;
  quad([[x+u*L,h(u),z+D],[x+v*L,h(v),z+D],[x+v*L,h(v),z-D],[x+u*L,h(u),z-D]],i%2?'#e7ebe7':'#f6f7f4','two');
  for(let a of [1,-1])quad([[x+u*L,12.1,z+a*D],[x+v*L,12.1,z+a*D],[x+v*L,h(v),z+a*D],[x+u*L,h(u),z+a*D]],'#eeeae4','two')
 }
 // The six pairs of dark strips on the light centre of the roof and
 // the red perimeter are visible in fz-track.jpg. Their use is unknown.
 for(let i=-5;i<=5;i+=2)for(let side of [-1,1]){
  const u=side*.085,v=side*.544,h=t=>13.64+2.35*(1-t*t)+.033;
  const X=t=>x+t*(w/2+1.65),a=z+3.483*i;
  quad([[X(u),h(u),a-.692],[X(v),h(v),a-.692],[X(v),h(v),a+.692],[X(u),h(u),a+.692]],'#555f60','two')
 }
 for(let a of [-1,1]){
  box(x+a*(w/2+1.664),13.612,z,.43,.523,d+3.24,'#9d564a');
  box(x,13.312,z+a*(d/2+1.474),w+3.59,.389,.413,'#9b5546')
 }
 box(x,12.33,z,w+3.3,.35,d+2.84,'#c0c6c7');
 box(x,5.45,F+2.13,24,.58,5.21,'#dbd8ce');
 box(x,7.95,F+.84,20.46,3.36,.58,'#ece5db');
 textMat('gymName','体艺馆',{w:960,h:206,fg:'#31545c',shadow:true,size:173});
 face(x,7.94,F+1.18,11.45,2.54,'#fff','gymName');
 for(let s of [-1,1]){
  box(x+s*10.92,2.73,F+3.56,.61,5.46,.66,'#e1e0da');block(x+s*10.92,F+3.56,.68,.7);
  box(x+s*6,2.59,F+.92,6.4,4.63,.6,'#576974');
  face(x+s*6,2.63,F+1.25,6.16,4.10,'#f0f9ff','porchDoors');
  block(x+s*6,F+.67,6.4,1.16);
  box(x+s*2.747,2.571,F+.56,.18,4.02,1.71,'#43757c');
  face(x+s*2.645,2.529,F+.48,1.85,3.87,'#e4f1f1','porchDoors',-s*PI/2);
  block(x+s*2.733,F+.51,.218,1.88,4.6);
  for(let k=0;k<3;k++)box(x+s*(1.48+3.45*k),5.12,F+2.75,1.63,.078,.396,'#fff4da','glow')
 }
 box(x,4.81,F+.76,5.69,.58,1.46,'#36666b');
 textMat('gymPortal','入口',{fg:'#fffbe6',w:260,h:100,size:75,font:'"Microsoft YaHei",sans-serif'});
 face(x,4.803,F+1.50,1.18,.47,'#fff','gymPortal');
 for(let i=0;i<4;i++){
  let h=(4-i)*.146;box(x,h*.5,F+3.44+i*.87,21.3,h,.96,'#c4c5bc');slope(x,F+3.44+i*.87,21.3,.96,h)
 }
 plane(x,.029,z+36,59,15,'#dbd9ce','plaza',7.2);
 for(let s of [-1,1])for(let i=0;i<3;i++)tree(x+s*(16+i*3.84),F+7.22,5.85,1.95,'broad',1);
 venue(gym)
}
export function sports(){
 surface('track','#c86047');surface('court','#499d94');
 material('net',canvas(160,160,(g,w,h)=>{
  g.strokeStyle='#f9ffe9';g.lineWidth=1.4;
  for(let i=0;i<=9;i++){
   g.beginPath();g.moveTo(i*w/9,0);g.lineTo(i*w/9,h);g.moveTo(0,i*h/9);g.lineTo(w,i*h/9);g.stroke()
  }
 }),{alphaTest:.37,side:T.DoubleSide,shadow:false});
 material('backboard',canvas(256,168,(g,w,h)=>{
  g.fillStyle='#e0edeb';g.fillRect(0,0,w,h);g.strokeStyle='#234e4b';g.lineWidth=9;g.strokeRect(4,4,w-8,h-8);g.strokeStyle='#bb533f';g.lineWidth=6;g.strokeRect(85,67,86,66)
 }),{wrap:false,shadow:false});
 football();grandstand();athleticsHall();
 // The north row is continuous except for the N/S access to the track.
 // South of the hall: green apron with narrow pale edge markings and
 // one purple-bordered rectangular court, not three more basketball courts.
 for(const [x,z,r]of fzCourts)court(x,z,r);
 const [x,z,w,d]=fzRacket,[ax,az,aw,ad]=fzApron;
 plane(ax,.041,az,aw,ad,'#719777','court',4.33);
 for(const s of [-1,1]){
  const at=ax+s*(aw*.5-3.863);
  for(let i=0;i<8;i++)plane(at,.063,az-10.3+i*2.87,5.66,.093,'#ecebd7');
  for(let j of [-1,1])plane(at+j*2.79,.062,az-.24,.088,20.23,'#ecebd7')
 }
 plane(x,.046,z,w,d,'#b281a2','walk',4.31);
 plane(x,.052,z,11.38,24.36,'#59977b','court',4);
 for(let s of [-1,1]){
  for(const a of [4.12,5.486])plane(x+a*s,.069,z,.066,23.78,stripe);
  for(const a of [6.438,11.891])plane(x,.071,z+a*s,a>10?11:8.27,.072,stripe);
  post(x+s*6.38,z,.049,1.127,.043,'#39484a','solid',7);disk(x+s*6.38,z,.079,1.193)
 }
 plane(x,.071,z,.066,12.87,stripe);
 face(x,.567,z,12.766,.887,'#c5cbcc','net',0,12.7,.846);
 block(x,z,12.76,.037,1.057);
 for(const s of [-1,1])beam([x+6.38*s,1.052,z],[x,.973,z],.026,.026,stripe,'fine',6);
 for(let a of [-1,1]){
  const x=track.x+13.77*a,z=track.z+53.8;
  quad([[x-5.2*a,.071,z-2.6],[x+6.4*a,.071,z-2.6],[x-3.3*a,.071,z+4.1]],'#b2ad88','two')
 }
 for(let i=0;i<2;i++){light(-237.5,-39-i*119,8.4,true);bench(-175.15,-38-i*118,PI/2)}
 for(let i=0;i<3;i++)bench(-241.5,-63-i*24,PI/2)
}
