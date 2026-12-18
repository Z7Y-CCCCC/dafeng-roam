// Only cladding / art on existing fixtures. These are original covers,
// wrappings and displays, not a claim about the shops at a particular date.
import {mats,atlas,nightPaint,seeded,grain,F,TAU,PI,box,quad,beam,labelFace} from './siteKit.js';
import {attract} from './retailIdentity.js';
import {topArt} from './retailStock.js';
const palette=['#2f6d73','#b85945','#e0bd7c','#35566c','#817040','#4a765f','#8a4040','#377887','#e1ae6e','#404b64','#994729','#39525d'];
const title=['黄海潮汐','河岸来信','芦苇荡','看海的人','旧城信笺','湿地飞鸟','春日迟迟','岸边小记','沿海手记','夏天的风','秋日果园','走过长街','藏香','青柚','相思豆','桂月','春信','白露','灰面','精装','木格','半金','绒面','钢面'];
export function islandPaint(){
 if(mats.islandArt)return;
 const p=atlas('islandArt',[6,4,228,304],title,(g,w,h,t,j)=>{
  const rng=seeded(5816+j*79),c=palette[j%12];
  function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function E(x,y,w,h,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,rot,0,TAU);g.fill()}
  function L(x,y,u,v,c,d=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=d;g.stroke()}
  function text(t,x,y,w,h,c,f='KaiTi,'+F){g.fillStyle=c;g.font='bold '+h+'px '+f;g.fillText(t,x,y,w)}
  function grad(x,y,X,Y,colors){let g0=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>g0.addColorStop(i/(colors.length-1),c));return g0}
  R(0,0,w,h,c);
  if(j<12){
   const pale=j%3===2;
   const ink=pale?'#332921':'#fff4dc',sky=pale?'#f6ecd4':['#86a897','#dc935e','#6e8794','#70a2af'][j%4];
   R(0,0,w,h,grad(0,0,w*.31,h,[c,c,sky,sky]));
   if(j%3===1){
    E(114,197,79,79,'#f3e9ca');R(18,105,192,8,c);
    for(let i=0;i<21;i++)R(31+i*8,173+rng()*19,7,78,['#b76438','#c5945b','#544033','#426669'][i%4]);
    for(let i=0;i<9;i++)E(30+i*22,207+rng()*21,22,11,'#365b4c');
   }else{
    if(j%3===0)E(153,145,47,47,'#f2c16b');else E(73,181,51,51,'#dc784e');
    for(let k=0;k<4;k++){
     g.fillStyle=['#88aca5','#476d75','#335b5b','#23404b'][k];g.beginPath();
     g.moveTo(0,h);for(let x=0;x<=w+3;x+=3)g.lineTo(x,172+Math.sin(.021*x+j+k*1.41)*18+k*24+rng()*3);
     g.lineTo(w,h);g.fill()
    }
    for(let i=0;i<55;i++){const x=rng()*w,y=194+rng()*78;L(x,y,x+rng()*23,y,'#ffffd973',rng()*1.9)}
    for(let i=0;i<5;i++){const x=25+rng()*159,y=96+rng()*57;L(x,y,x-5,y-4,'#172f42',2);L(x,y,x+6,y-6,'#172f42',1.5)}
   }
   if(j%2===0)for(let i=0;i<21;i++){
    let x=21+rng()*61,y=154+rng()*78,a=.32+rng()*.43;L(x-47,280,x,y,'#282e24',1.3);E(x,y,2.4,13+rng()*5,'#e9c995',a)
   }
   R(0,255,w,49,j%3===1?'#fcf0d9':'#f2ebd8');R(20,46,183,1.2,ink);
   text('海  岸  文  库     /     '+String(j+1).padStart(2,'0'),114,28,165,11,ink);
   text(t,115,79,177,40,ink);text('C H R O N I C L E S    ·    S E A S I D E',113,280,184,9,'#2d4345','Arial');
   R(1,0,12,h,grad(1,0,13,0,['#3b332fa6','#fdf5d52f','#362f2564','#ffffff1a']))
  }else if(j<18){
   const tint=palette[(j+9)%12],ink='#ffedb7';
   R(0,0,w,h,grad(0,0,w,h,[c,tint,tint,c]));R(12,15,w-24,h-30,'#f1d783');
   R(14,18,w-28,h-36,tint);
   for(let q=0;q<12;q++){
    const a=q*TAU/12+.07*j;E(w*.5+Math.cos(a)*63,150+Math.sin(a)*83,10,33,'#f8ecd441',a+.51);
    E(w*.5+Math.cos(a)*42,150+Math.sin(a)*55,6,12,'#f0da8d5f',a-.66)
   }
   E(114,149,48,64,ink);E(114,149,46,61,tint);
   text(t.slice(0,1),114,124,50,38,ink);text(t.slice(1),114,170,56,37,ink);
   text('G I F T    C O L L E C T I O N',114,254,165,11,ink,'Arial');R(0,30,w,7,'#f1d783')
  }else if(j===18||j===19){
   R(0,0,w,h,j===18?'#f5eacd':'#b38a5c');
   for(let i=0;i<88;i++)R(0,rng()*h,w,.3+rng()*1.7,'#40362356');
   for(let y=0;y<h;y+=76){
    R(0,y,w,5,'#37251b');R(0,y+4,w,7,'#cba87c');
    if(j===19){R(0,y+8,w,55,'#3c4f53');text('海 岸 文 库    /   CITY  BOOKS',115,y+37,190,19,'#fbe0aa')}
   }
  }else if(j===20||j===21){
   const warm=j===20;
   R(0,0,w,h,warm?'#774522':'#684628');
   for(let i=0;i<24;i++){
    let x=9.5*i;R(x,0,8.6,h,grad(x,0,x+8.6,0,warm?['#7a533b','#d2a277','#ba8354','#65442d']:['#644e3b','#efd1a2','#e1bf8c','#896643']));
    for(let k=0;k<5;k++){let u=x+8*rng();L(u,0,u+rng()*1.41-1,h,'#64381c30',rng()*.67)}
   }
   R(0,0,w,54,grad(0,0,0,55,['#271510b3','#fff5d900']));
   R(0,h-46,w,46,grad(0,h-46,0,h,['#23181800','#1f100b91']))
  }else if(j===22){
   R(0,0,w,h,'#4c2021');R(6,8,w-12,h-16,'#b6905d');R(9,12,w-18,h-24,'#361d1d');
   R(63,h-51,102,29,'#fff0c9');text('足  金',114,h-35,70,16,'#66381f');
   for(let i=0;i<21;i++)E(116+Math.cos(i*TAU/21)*51,133+Math.sin(i*TAU/21)*69,6,8,'#dcaa59')
  }else{
   R(0,0,w,h,grad(0,0,0,h,['#778685','#bdc7c6','#747e7f','#a1afaf','#577279']));
   for(let j=0;j<182;j++)R(rng()*42,h*rng(),w,.51,'#e8faff54');
   R(0,0,w,10,'#edf0de');R(0,h-13,w,13,'#414e57');
   for(let x of [7,w-8])for(let y of [20,h-21])E(x,y,3.3,3.3,'#4a5255')
  }
  grain(g,w,h,10,rng)
 });
 nightPaint(p,.424);attract(p,.216)
}
export function plinth(x,y,z,w,d,h,gold=false){
 // This sleeve is within the overhang of the countertop on every side.
 const i=gold?21:20;
 for(let a of [-1,1]){
  let n=Math.ceil(w/2.1),m=Math.ceil(d/2.1);
  for(let j=0;j<n;j++)labelFace('islandArt',i,x+(j+.5-n/2)*w/n,y+h*.5,z+a*(d/2+.004),w/n+.002,h-.056,a<0?PI:0);
  for(let j=0;j<m;j++)labelFace('islandArt',i,x+a*(w/2+.004),y+h*.5,z+(j+.5-m/2)*d/m,d/m+.002,h-.056,a*PI/2)
 }
 box(x,y+.079,z,w+.027,.127,d+.029,'#4c3b30','litWall');
 box(x,y+h-.037,z,w+.034,.112,d+.036,'#8c693f','litWall');
 box(x,y+h-.052,z,w+.042,.022,d+.042,gold?'#ffe3a2':'#ffdb9c','coveLamp')
}
export function book(x,z,id,s){
 topArt('islandArt',id,x,1.343,z,.36,.634,-s*PI/2);
 for(let a of [-1,1]){
  labelFace('islandArt',a===s?19:18,x,1.225,z+a*.186,.622,.181,a>0?0:PI);
  labelFace('islandArt',18,x+a*.313,1.225,z,.364,.18,a*PI/2)
 }
}
export function wrapping(x,y,z,w,h,d,index){
 const i=12+index%6;
 for(let s of [-1,1]){
  labelFace('islandArt',i,x+s*(w/2+.003),y,z,d-.009,h-.015,s*PI/2);
  labelFace('islandArt',i,x,y,z+s*(d/2+.003),w-.011,h-.016,s>0?0:PI)
 }
 topArt('islandArt',i,x,y+h*.5+.003,z,w-.011,d-.008,index%2?PI:0)
}
export function caseTrim(x,y,z,w,d,h){
 for(let a of [-1,1]){
  for(let b of [-1,1])box(x+a*w*.5,y+h*.5,z+b*d*.5,.027,h,.027,'#b9a071','litWall');
  box(x+a*w*.5,y+h,z,.033,.055,d+.068,'#8e7350','litWall');
  box(x,y+h,z+a*d*.5,w+.033,.055,.033,'#a58756','litWall');
  box(x,y+h-.027,z+a*(d*.5-.01),w,.013,.044,'#fff1c6','coveLamp')
 }
}
export function finishTravel(x,z0,z1,y0,y1,w,wy){
 // Match the existing collision ramp. A thin folded cheek hides the
 // stair undersides. Nothing here affects rail or landing boundaries.
 const S=(u,t,h)=>[x+u,y0+(y1-y0)*t+h,z0+(z1-z0)*t],r=w*.5+.022;
 const panel=(u,a,b,t0,t1,c,m)=>{
  const p=[S(u,t0,a),S(u,t1,a),S(u,t1,b),S(u,t0,b)];
  quad(u>0?p:p.reverse(),c,m)
 };
 quad([S(-r,1,-.397),S(r,1,-.397),S(r,0,-.397),S(-r,0,-.397)],'#7a7770','two');
 const [n,m]=mats.islandArt.userData.grid,U=5/n,V=0;
 for(let a of [-1,1]){
  let u=a*r;
  for(let j=0;j<12;j++){
   const p=[S(u,j/12,-.4),S(u,(j+1)/12,-.4),S(u,(j+1)/12,.184),S(u,j/12,.184)];
   quad(a>0?p:p.reverse(),'#fff','islandArt',[U+.003,V+.005,.997,V+.005,.997,V+1/m-.005,U+.003,V+1/m-.005])
  }
  panel(a*(r+.006),-.31,-.282,0,1,'#564f4a','two');
  panel(a*(r+.006),.117,.147,0,1,wy?'#fff1c4':'#cef3ed','coveLamp');
  panel(a*(r-.142),.156,.189,0,1,wy?'#def8eb':'#d1f0e7','coveLamp');
  for(let j of [0,1]){
   const p=S(u,j,.49),A=S(u,j,.048),B=S(u,j,.928);
   box(p[0],p[1],p[2],.17,.891,.204,'#667275','litWall');
   box(p[0],p[1]+.223,p[2]+(j?-1:1)*.107,.114,.079,.016,'#78f2ba','coveLamp');
   beam([A[0],B[1],B[2]],[A[0]-a*.083,B[1]+.035,B[2]],.064,.065,'#32363b','litWall',7)
  }
 }
}

