// The vendor's public post places the dumpling shop beside 泸溪河 by
// the west entrance. Their order, frontage dimensions and fittings are not
// surveyed. Both have a full walk-in doorway off the same covered pavement.
import {T,mats,material,canvas,box,post,plane,beam,face,quad,oval,ring,PI,TAU,seeded,sign,atlas,labelFace,nightPaint,placard,shade,F} from './siteKit.js';
import {pot,diskTop,table,floorTile} from './retail.js';
import {bakeDisplay,fishCounter,seafoodIce} from './foodHall.js';
import {mound} from './market.js';
const red='#bf342b',blue='#215079',navy='#24364a',white='#faf3e2',warm='#ffdf9f',slate='#556269',gold='#cda360',coffee='#72462c',steel='#c9c9bd',base=.126;
export const westZ=-27.367;
function highlights(){
 if(mats.cornerBill)return;
 const bills=[['原味桃酥','绿豆冰糕','麻薯','鲜肉月饼'],['手工水饺','鲜肉馄饨','汤面','拌饺']];
 nightPaint(atlas('cornerBill',[2,1,490,435],['糕点出炉','现包现煮'],(g,w,h,t,j)=>{
  let ink=j?'#8b281d':'#5b3d22';g.fillStyle=j?'#fcf1d6':'#f5e2bb';g.fillRect(0,0,w,h);g.lineWidth=2;g.strokeStyle=ink;g.strokeRect(11,11,w-22,h-22);
  g.fillStyle=ink;g.fillRect(22,22,w-44,81);g.font='bold 49px KaiTi,'+F;g.fillStyle='#fff1ce';g.fillText(t,w/2,65);
  for(let i=0;i<4;i++){
   const Y=151+72*i;g.fillStyle=ink;g.font='bold 36px '+F;g.fillText(bills[j][i],w*.57,Y,316);
   g.fillStyle=j?'#b14631':'#dca956';g.beginPath();g.arc(83,Y,27,0,TAU);g.fill();
   g.fillStyle='#fff3d7';if(!j){for(let a=0;a<5;a++){let A=a*TAU/5;g.fillRect(79+14*Math.sin(A),Y+14*Math.cos(A),8,6)}}else{
    g.beginPath();g.arc(83,Y,18,0,PI);g.fill();g.fillRect(68,Y-6,32,4)
   }
   if(i!==3){g.strokeStyle='#c6a782';g.beginPath();g.moveTo(35,Y+35);g.lineTo(w-35,Y+35);g.stroke()}
  }
 }),.719)
}
export function westOpening(k){
 const x=-61.12,z=westZ,G=7.878;
 const span=(a,b)=>k.solid(x,6.87,(a+b)*.5,.546,13.772,b-a,'#e1e0d3','wall',5.71);
 span(-116.526,z-G/2);span(z+G/2,-22.894);
 k.solid(x,8.964,z,.546,9.685,G+.034,'#e9e5d9','wall',5.71);
 for(let a of [-1,1]){
  k.solid(x,2.078,z+a*3.247,.181,4.24,1.346,slate,'litWall');
  box(x-.121,1.998,z+a*3.198,.148,3.909,1.308,'#a9c7d5','screenGlass');
  box(x-.205,1.389,z+a*3.191,.057,.119,1.316,red,'litWall');
  box(x-.218,2.078,z+a*2.514,.083,4.182,.119,steel,'martWhite');
  box(x-.207,2.078,z+a*3.861,.083,4.174,.131,steel,'martWhite');
  box(x-.319,2.374,z+a*4.038,.674,4.716,.318,blue,'litWall');
  box(x-.669,2.412,z+a*3.986,.072,4.631,.061,warm,'litDecor')
 }
 box(x-.394,4.624,z,.88,1.285,8.846,red,'litWall');
 box(x-.444,5.373,z,.971,.205,9.015,blue,'litWall');
 box(x-.731,4.041,z,.298,.082,8.784,'#ffebbb','martLight');
 sign('大润发   ·   西入口',x-.849,4.688,z,7.86,.927,-PI/2,{fg:'#fffff1',shadow:false});
 sign('西出口   ↑',x+.285,4.495,z,5.434,.741,PI/2,{fg:paper,bg:blue});
 plane(-65.032,.084,z,9.92,8.33,'#d9d6c5','walk',4.6);
 plane(-60.528,.146,z,3.538,4.639,'#9c423b','walk',1.84);
 plane(-60.466,.156,z,3.368,4.44,'#943129','base');
 for(let s of [-1,1]){
  plane(-60.448,.158,z+s*2.13,3.217,.037,'#e7b78a','base');
  for(let t=0;t<9;t++)plane(-60.463,.162,z+s*(.427+t*.17),2.949,.022,'#7d302a','base')
 }
 // Thin awning that does not cut through the sign or west-facing panels.
 box(-65.03,5.902,-37.462,8.392,.282,29.772,'#534434','litWall');
 box(-69.216,5.836,-37.462,.162,.382,30.08,'#b38e61','litWall');
 for(let n=0;n<14;n++)box(-65.28,5.707,-23.559-n*2.11,7.546,.13,.101,'#715c47','litWall');
 for(let n of [-23.019,-31.564,-41.78,-51.863]){
  post(-68.94,n,.041,5.799,.108,'#866543','litWall',8);k.circle(-68.94,n,.121)
 }
 for(let n of [-23.879,-30.85])box(-65.18,5.619,n,6.607,.073,.257,warm,'martLight');
 for(let u=0;u<6;u++)plane(-70.772,.066,-23.826-u*5.271,1.745,.323,'#e3bb64','walk',2.321);
 k.name('大润发 · 西入口',-63.404,z,12.286,G,base);
 k.mark('西入口',-72.076,z+.872,1.637,.152,.063)
}
const paper='#fff4df';
function oven(k,z,j){
 const r=seeded(281+j);
 const x=-62.569,w=7.663,col=j?'#a24233':'#744a32';
 k.solid(x,.683,z,1.587,1.132,w,col,'litWall');
 box(x,1.278,z,1.69,.12,w+.096,'#eee1c6','martWhite');
 box(-61.662,1.558,z,.194,2.816,w+1.461,'#dbcbb3','litWall');
 box(-61.826,2.226,z,.227,1.318,w-.043,col,'litWall');
 for(let n=-2;n<=2;n++){
  const v=z+n*1.458;
  box(-61.979,2.289,v,.138,1.087,1.343,'#ffebcb','martLight');
  labelFace('cornerBill',j,-62.059,2.284,v,1.22,.992,-PI/2)
 }
 if(j){
  for(let n=0;n<3;n++){
   let Z=z-2.267+n*2.256;
   diskTop(x,1.333,Z,.581,.334,'#aeb7b8','litWall',17);
   ring(x,1.691,Z,.595,.596,.543,.544,'#dce4da','martWhite',0,TAU,24);
   oval(x,1.681,Z,.521,.521,n===0?'#bd652b':'#edcf90','litWall',24);
   for(let q=0;q<10;q++){
    const a=q*2.4,b=.145+.227*r(),X=x+Math.cos(a)*b,V=Z+Math.sin(a)*b;
    beam([X-.062,1.691,V-.035],[X+.068,1.716,V+.025],.059,.071,q%6?white:'#689354','litWall',6)
   }
   for(let i=0;i<8;i++)beam([x+.636,1.37,Z-.748+i*.078],[x+.816,1.648,Z-.883+i*.073],.01,.01,'#ae8655','fine',4)
  }
 }else{
  for(let t=0;t<8;t++){
   const v=z+(t-3.5)*.921;
   for(let s=0;s<2;s++){
    const h=1.378+s*.349;
    box(x,h,v,1.398,.082,.868,'#bc8c57','litWall');
    for(let col=0;col<4;col++)for(let row=0;row<3;row++){
     const X=x+(col-1.5)*.314,Z=v+(row-1)*.265;
     diskTop(X,h+.049,Z,.116,.11,['#ce7734','#e8bd74','#de9443','#ae7445'][(s+t)%4],'litWall',10);
     for(let u of [-1,1])oval(X+.043*u,h+.163,Z+.031,.012,.024,'#f8dd9c','martWhite',6)
    }
   }
  }
  box(x,1.722,z,1.541,.825,7.576,'#d3e8ed','clearPane');
  for(let a of [-1,1]){
   box(x+a*.776,2.142,z,.047,.067,7.674,gold,'litWall');
   for(let n=-3;n<=3;n+=3)box(x+a*.776,1.69,z+n*1.249,.045,.813,.047,gold,'litWall')
  }
 }
}
function neighbour(k,j){
 const z=-36.85-j*9.926,x=-65.248,w=9.901,d=7.559,f=x-d/2,y=base;
 const name=j?'十三姨手工饺子馄饨':'泸溪河桃酥',tone=j?'#a33121':'#69422e',trim=j?'#edbd7c':'#d9ac57';
 floorTile(k,x,z,d,w,y,'#f7eedd');
 box(x,4.764,z,d+.23,.244,w,'#fff0dc','martWhite');
 for(let side of [-1,1]){
  k.solid(x,2.475,z+side*w*.494,d+.134,4.689,.136,'#e3d4bf','litWall');
  k.solid(f,1.693,z+side*3.243,.087,3.161,3.321,'#b4ced1','clearPane');
  box(f-.018,1.559,z+side*1.659,.174,3.131,.098,tone,'litWall');
  box(f-.04,.238,z+side*3.279,.226,.311,3.322,tone,'litWall');
  box(f-.046,1.043,z+side*3.279,.112,.059,3.318,trim,'litWall');
  box(x,4.549,z+side*2.147,d-.697,.095,.169,'#fff8d6','martLight');
  let zu=z+side*4.263;
  box(f-.091,1.936,zu,.121,2.099,.933,trim,'litWall');
  labelFace('cornerBill',j,f-.164,1.923,zu,.872,1.367,-PI/2)
 }
 box(f,3.772,z,.487,1.192,w-.03,tone,'litWall');
 for(let h of [3.198,4.361])box(f-.219,h,z,.116,.057,w-.107,trim,'litDecor');
 sign(name,f-.258,3.815,z,j?7.914:6.955,.822,-PI/2,{fg:j?'#fff8d6':'#f8d37d',shadow:false});
 for(let i=-4;i<=4;i++){
  let V=z+i*1.041;
  post(f-.369,V,2.993,.168,.026,steel,'fine',6);
  beam([f-.369,2.898,V],[f-.369,3.021,V],.136,.061,tone,'litWall',9);
  oval(f-.369,2.893,V,.131,.131,'#ffe6b8','martLight',10)
 }
 oven(k,z,j);
 if(j)for(let s of [-1,1]){
  const Z=z+s*3.155;
  table(-66.711,base,Z,1);k.wall(-66.711,Z,2.744,1.438,base+1.044,base);
  for(let d of [-1,1]){
   const u=-66.711+d*.326;
   beam([u,.935,Z],[u,1.074,Z],.071,.163,'#fff9e4','litWall',10);
   oval(u,1.081,Z,.14,.14,'#e8b362','litWall',11)
  }
 }else for(let s of [-1,1]){
  k.solid(-66.468,.653,z+s*2.991,2.459,1.031,1.211,'#b78051','deckTimber',2.1);
  for(let h=0;h<3;h++)for(let i=0;i<4;i++){
   box(-67.247+i*.51,1.248+h*.16,z+s*2.924,.472,.149,.832,h%2?'#a54028':'#edad59','litWall');
   box(-67.247+i*.51,1.254+h*.16,z+s*2.949,.132,.161,.842,'#eecd93','martWhite')
  }
 }
 k.s.westStores.push({x,z,w:d,d:w,name});
 k.name(name,x,z,d,w,y);k.mark(name,-67.912,z,PI*.5,.045,y)
}
export function marketWest(k){
 highlights();k.s.westStores=[];
 for(let i=0;i<2;i++)neighbour(k,i);
 k.mark('西入口 · 两家相邻小店',-73.252,-30.137,2.56,.117,.03);
 k.mark('会员服务台',-46.296,-26.757,-.325,.073,base);
 k.name('大润发 · 服务台',-48.527,-28.68,15.218,5.488,base);
}
export function marketWestInside(k){
 const fresh=k.s.fruit??=Array.from({length:12},(_,i)=>mound(i));
 for(let i=0;i<3;i++){
  const x=13.746+i*9.158,z=-39.164;
  k.solid(x,.626,z,6.979,.982,1.763,'#62704b','litWall');
  box(x,1.132,z,7.132,.154,1.874,'#473f29','litWall');
  for(let j=0;j<4;j++){
   const u=x+(j-1.5)*1.635,J=(i*4+j);
   box(u,.791,z+.885,1.595,.583,.091,'#be8f58','deckTimber',1.94);
   labelFace('freshCards',J,u,1.023,z+.973,.513,.296,0);
   labelFace('freshCards',J,u,1.063,z-.973,.513,.296,PI);
   k.instance(fresh[J],u,z,1.161,22.118,4.267)
  }
  labelFace('marketCat',10,x,3.261,z-.042,4.75,1.122,PI)
 }
 for(let j=0;j<3;j++)bakeDisplay(k,-44.717+11.411*j,base,-38.914,j);
 k.name('大润发 · 前场现烤',-33.556,-39.186,32.33,5.162,base);
 k.name('大润发 · 前场生鲜',23.19,-39.765,32.193,5.861,base);
 k.mark('前场现烤',-31.92,-41.899,-2.791,-.021,base);
 k.mark('前场生鲜',8.064,-41.546,2.024,-.067,base);
 for(let j=0;j<2;j++)bakeDisplay(k,-9.71+8.293*j,base,-101.695,j,true);
 fishCounter(k,12.079,base,-101.719);seafoodIce(k,25.93,base,-101.719);seafoodIce(k,39.734,base,-101.719,1);
 k.name('大润发 · 水产鲜柜',24.87,-100.168,41.368,10.973,base);
 k.name('大润发 · 熟食卤味',-5.287,-100.162,17.464,10.768,base);
 k.mark('水产鲜柜',10.856,-97.102,.197,-.022,base);
 k.mark('海鲜冰台',30.791,-97.411,-.744,-.116,base);
 k.mark('熟食卤味',-12.092,-97.405,.449,-.093,base);
 k.s.footTraffic=[[[[-72.59,-27.193],[-6.77,-27.193]],4],[[[-49.363,-42.014],[-49.364,-65.123]],2],[[[-21.979,-94.484],[43.19,-94.484]],3],[[[-72.831,-49.519],[-72.839,-27.71]],2]];
}
