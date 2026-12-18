// Hand-drawn, reusable prepared-food cases. No photographs or catalogue
// pictures are shipped. All labels and the small printed prices are props.
import {T,sim,material,mats,canvas,box,beam,post,oval,ring,face,plane,quad,shade,PI,TAU,seeded,atlas,nightPaint,labelFace,sign,placard,chunkGroup,F} from './siteKit.js';
import {diskTop} from './retail.js';
const ink='#393632',cream='#ffefcf',steel='#b9c5bd',warm='#fff2cb',rice='#fcf7e5',dark='#46423d';
const cake=['鲜肉月饼','红豆面包','原味蛋挞','黄油吐司','法式长棍','芝麻餐包','葱香肉松','老式蛋糕','桂花米糕','麻薯','小桃酥','绿豆糕'];
const deli=['卤香鸭腿','盐水鸭','梅干菜烧肉','家常小炒','盐焗鸡','五香牛肉','香酥藕合','凉拌素什锦'];
const colors=['#bc6f31','#c47e37','#fdba45','#e29b4c','#d69c49','#c37535','#c68d3f','#eab447','#faf2d3','#f6e4bd','#bc7939','#b9c181'];
const palette=['#a85928','#deab7a','#8e4325','#599739','#e09947','#964922','#d19941','#78984a'];
function cards(){
 if(mats.cakeNotes)return;
 let items=[...cake,...deli,'花鲫鱼','鲜鲈鱼','黄鱼','鳊鱼','南美白虾','梭子蟹','花蛤','带鱼'];
 const m=atlas('cakeNotes',[4,7,268,149],items,(g,w,h,label,i)=>{
  g.fillStyle='#fff7d7';g.fillRect(0,0,w,h);
  g.fillStyle=i<12?'#8c4c26':i<20?'#913024':'#205f69';g.fillRect(0,0,w,60);
  g.font='bold 34px '+F;g.fillStyle='#ffeed1';g.fillText(label,w/2,30,w-18);
  g.fillStyle='#983e25';g.font='bold 48px Arial';g.fillText('¥ '+([4.8,5.9,3.5,7.9,9.8,6.8][i%6]+(i>11?9:0)).toFixed(1),w*.39,103,w*.61);
  g.fillStyle='#5f5549';g.font='21px '+F;g.fillText(i<12?' / 份':' / 斤',w*.8,108)
 });nightPaint(m,.67);
 placard('foodSign',['今日现烤','面包出炉','手作糕点','熟食卤味','热菜小炒','活鱼水产','鲜虾贝类','海鲜冰台'],['#9c5128','#885728','#9b4629','#8a2e26','#9d3f28','#116879','#216776','#287285'],'#fff2cf',4,454,132);
 const glass=material('blueTank',null,{transparent:true,depthWrite:false,opacity:.26,shadow:false,side:T.DoubleSide});
 nightPaint(glass,.28);
 const line=material('fishWave',canvas(512,256,(g,w,h)=>{
  const r=seeded(6592);g.fillStyle='#338994';g.fillRect(0,0,w,h);
  for(let i=0;i<232;i++){
   const x=r()*w,y=r()*h;g.strokeStyle=i%2?'#e5fff04d':'#c8fff924';g.lineWidth=1.37+r()*2.71;
   g.beginPath();g.moveTo(x-74,y);g.quadraticCurveTo(x-18,y-22,x+5,y+9);g.quadraticCurveTo(x+36,y+20,x+74,y-14);g.stroke()
  }
 }),{shadow:false});nightPaint(line,.51)
}
function loaves(X,y,Z,t,r){
 const light=colors[t];
 if(t===4||t===3){
  for(let i=0;i<6;i++){
   const v=Z+(i-2.5)*.23;
   beam([X-.374,y+.103,v-.052],[X+.374,y+.103,v+.055],.101,.096,shade(light,1+r()*.138),'litWall',8);
   for(let d=-2;d<=2;d++)beam([X+.131*d-.023,y+.196,v+.017*d+.05],[X+.131*d+.03,y+.196,v+.017*d-.046],.012,.023,'#ffdf94','martWhite',5)
  }
 }else for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
  let x=X+i*.31+(r()-.5)*.031,z=Z+j*.276+(r()-.5)*.023;
  const H=t===0||t===10||t===2?.057:.113;
  beam([x,y,z],[x,y+H,z],.117,.129,shade(light,.917+r()*.17),'litWall',10);
  beam([x,y+H,z],[x,y+H+.052,z],.126,.067,light,'litWall',10);
  oval(x,y+H+.054,z,.072,.072,t===2?'#ffdf69':shade(light,1.16),'martWhite',10);
  if(t===2||t===0)ring(x,y+H+.04,z,.095,.095,.082,.082,t===2?'#bc7727':'#8a4825','litWall',0,TAU,12);
  if(t===1||t===5||t===6){
   for(let i=0;i<4;i++){
    const a=r()*TAU;oval(x+Math.sin(a)*.041,y+H+.056,z+Math.cos(a)*.038,.006,.017,i%2?cream:ink,'base',5)
   }
  }
 }
}
export function bakeDisplay(k,x,y,z,flavour=0,dry=false){
 cards();
 const r=seeded(95842+x*403),N=5,w=5.71;
 k.solid(x,y+.447,z,w,.902,1.868,'#956235','deckTimber',2.9);
 box(x,y+.099,z,w+.11,.162,1.883,ink,'litWall');
 box(x,y+.928,z,w+.15,.066,1.992,cream,'martWhite');
 for(let s of [-1,1]){
  box(x,y+.818,z+s*.936,w-.02,.043,.034,'#ffdb8e','litDecor');
  for(let a of [-1,1]){
   box(x+a*w*.493,y+1.346,z+s*.943,.042,.812,.041,'#7e5637','litWall');
   if(s<0)post(x+a*2.234,z-.772,y+.947,2.054,.029,ink,'fine',7)
  }
  box(x,y+1.373,z+s*.95,w,.767,.017,'#d3ecdb','clearPane');
  box(x,y+1.737,z+s*.936,w+.048,.059,.041,'#baa379','litWall')
 }
 box(x,y+1.773,z,w+.082,.037,1.924,'#cff2ee','clearPane');
 box(x,y+1.715,z-.89,w-.127,.041,.076,'#ffe5a2','martLight');
 box(x,y+2.884,z-.774,4.602,.722,.096,'#8e492b','litWall');
 for(let s of [-1,1])labelFace('foodSign',dry?3+(flavour%2):flavour%3,x,y+2.886,z-.774+.053*s,4.601,.726,s>0?0:PI);
 for(let a=0;a<N;a++){
  const X=x+(a-2)*1.107,t=(flavour*4+a)%(dry?8:12);
  box(X,y+.996,z,1.064,.054,1.536,dry?steel:'#845531','litWall');
  for(let s of [-1,1]){
   box(X,y+1.043,z+s*.741,1.066,.104,.052,dry?steel:'#dda96f','litWall');
   box(X+s*.51,y+1.04,z,.038,.117,1.542,dry?steel:'#d79c5a','litWall');
   const A=z+s*.964;
   labelFace('cakeNotes',t+(dry?12:0),X,y+1.107,A,.457,.265,s>0?0:PI)
  }
  k.detail(X,z,y+.99,26.4,4.01,()=>{
   if(!dry)loaves(X,y+1.032,z,t,r);
   else for(let j=0;j<57;j++){
    let u=X+(r()-.5)*.853,v=z+(r()-.5)*1.274,H=y+1.113+.094*r();
    let a=r()*TAU,d=.086+r()*.103;
    let col=j%11?shade(palette[t],.75+r()*.52):t%2?'#d64526':'#628c35';
    beam([u,H,v],[u+Math.sin(a)*d,H+.017,v+Math.cos(a)*d],.073,.051,col,'litWall',6)
   }
  })
 }
}
// Dark trays, crushed ice, flaked fish scales and real animated fish in the
// transparent live tank. The solid dimensions include the glass, not the labels.
export function fishCounter(k,x,y,z,baseIndex=0){
 cards();const r=seeded(4215+baseIndex);
 const w=7.06,glass='#91d9d9',back='#216677';
 k.solid(x,y+.532,z,w,1.059,2.071,back,'litWall');
 k.wall(x,z,w,1.995,y+1.886,y);
 box(x,y+.196,z,7.076,.223,2.099,'#204353','litWall');
 box(x,y+1.104,z,7.169,.143,2.174,steel,'martWhite');
 box(x,y+1.586,z,7.015,.891,1.935,glass,'blueTank');
 box(x,y+1.631,z-.998,7.134,.974,.056,'#fbffff','fishWave',2.98);
 for(let s of [-1,1]){
  box(x,y+2.083,z+s*1.011,7.203,.107,.098,'#cad8d5','martWhite');
  box(x,y+2.031,z+s*.984,7.144,.048,.065,'#e7fcff','martLight')
 }
 for(let j=-2;j<=2;j++){
  const X=x+j*1.763;
  box(X,y+1.596,z,.054,.943,2.093,glass,'blueTank');
  for(let s of [-1,1])box(X,y+1.627,z+s*1.018,.052,.912,.056,steel,'litWall')
 }
 const swarms=[];
 for(let j=0;j<4;j++){
  let X=x+(j-1.5)*1.765;
  for(let s of [-1,1])labelFace('cakeNotes',20+(j+baseIndex)%4,X,y+.954,z+1.096*s,.639,.369,s===1?0:PI);
  const body=['#596459','#394542','#b08d47','#63736f'][j];
  for(let i=0;i<6;i++)swarms.push([X,(i*.482+2.61*j)*PI,.245+r()*.252,.921+r()*.198,body,j]);
  for(let t=0;t<13;t++){
   const Z=z-.728+r()*.759;
   const a=X+.74*(r()>.5?1:-1)+(r()-.5)*.096;
   const u=y+1.157+r()*.736;
   oval(a,u,Z,.012+r()*.018,.019,'#d1f7ee','martLight',6)
  }
 }
 const group=k.detail(x,z,y+1.5,33,3.446,()=>{
  for(let [X,,R,f,c]of swarms){
   const a=r()*TAU,Z=z+(r()-.5)*1.425,h=y+1.326+r()*.475,T0=X+(r()-.5)*.844,sgn=r()>.5?1:-1;
   for(let e of [-1,1]){
    let q=(u,v,m=0)=>[T0+sgn*R*u,h+v*R,Z+e*m*R];
    const A=q(-.53,0),B=q(.51,.03),C=q(-.088,.239),D=q(-.014,-.231),E=q(.053,.014,.152);
    const skin=shade(c,1.28);
    quad([A,C,E],skin,'two');quad([B,E,C],skin,'two');quad([A,E,D],'#b4bdae','two');quad([D,E,B],'#c3cbb8','two');
    quad([q(-.424,.012),q(-.791,-.221,.062),q(-.742,.261,.043)],c,'two');
    quad([q(0,.084,.079),q(-.257,-.123,.211),q(.223,-.03,.103)],c,'two');
    const eye=q(.303,.071,.094);beam(eye,[eye[0]+.001,eye[1]+.016,eye[2]],.014,.009,ink,'fine',5)
   }
  }
 });
 // Natural, shallow movement; the stock never clips a divider.
 k.tick((t,p)=>{if(!group.visible)return;group.position.set(.038*Math.sin(t*.983),.033*Math.sin(t*1.51),.074*Math.cos(t*.823))});
 box(x,y+3.268,z-.276,5.464,.857,.126,back,'litWall');
 for(let s of [-1,1]){
  post(x+s*2.592,z-.247,y+2.03,1.25,.032,steel,'fine',6);
  labelFace('foodSign',5,x,y+3.264,z-.276+s*.072,5.421,.809,s>0?0:PI)
 }
}
export function seafoodIce(k,x,y,z,alt=0){
 cards();let r=seeded(23692+x*71);
 k.solid(x,y+.42,z,7.888,.842,2.595,'#206475','litWall');
 box(x,y+.888,z,8.031,.149,2.697,'#e6eeed','martWhite');
 for(let s of [-1,1]){
  box(x,y+1.104,z+s*1.307,7.992,.378,.084,steel,'martWhite');
  box(x,y+1.026,z+s*1.364,7.97,.052,.033,'#e2f6f6','martLight')
 }
 for(let j=0;j<4;j++){
  const X=x+(j-1.5)*1.985;
  k.detail(X,z,y+1,30,3.931,()=>{
   for(let i=0;i<127;i++){
    let a=X+(r()-.5)*1.767,b=z+(r()-.5)*2.266;
    const H=y+1.019+r()*.139;
    beam([a,H-.085,b],[a+.042,H+.09,b-.03],.112,.087,i%2?'#e1ece9':'#b8dee5','martWhite',5)
   }
   for(let i=0;i<26;i++){
    let a=X+(r()-.5)*1.526,b=z+(r()-.5)*1.818;
    const H=y+1.209+r()*.093;
    if((j+alt)%2){
     beam([a-.16,H,b-.102],[a+.08,H,b+.072],.069,.103,'#547785','litWall',8);
     beam([a+.08,H,b+.072],[a+.232,H,b+.173],.1,.027,'#a6b7b5','martWhite',7);
     beam([a+.215,H,b+.141],[a+.251,H+.014,b+.176],.027,.094,'#748f9e','litWall',5)
    }else{
     beam([a-.038,H,b-.062],[a+.03,H,b+.036],.055,.097,'#a99874','litWall',7);
     beam([a+.029,H,b+.033],[a+.146,H,b+.012],.103,.024,'#ceb073','litWall',6)
    }
   }
  });
  for(let s of [-1,1])labelFace('cakeNotes',24+j,X,y+1.172,z+1.374*s,.587,.337,s===1?0:PI)
 }
 for(let t of [-2,-1,0,1,2])box(x+t*1.986,y+1.103,z,.084,.356,2.704,steel,'martWhite');
 for(let s of [-1,1]){
  post(x+s*2.27,z-.041,y+1.06,2.28,.035,ink,'fine',6);
  labelFace('foodSign',alt?6:7,x,y+3.167,z+s*.098,4.684,.763,s===1?0:PI)
 }
 box(x,y+3.163,z,4.704,.792,.174,'#277084','litWall')
}
