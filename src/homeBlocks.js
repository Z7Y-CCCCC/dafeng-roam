// Red-and-white walk-ups, individual window bays and street-front shops.
// The residential facades are exterior-only.
import {shopElevation,canalRoom,entranceReturn} from './hengdaTrim.js';
import {box,plane,quad,post,beam,face,ao,seeded,PI,TAU,labelFace,shade,oval} from './siteKit.js';
import {planar,scooter} from './streetLife.js';
import {motorBody} from './motors.js';
const white='#eeeae2',pure='#fffdf5',red=['#c15c50','#be564b','#bf5a52','#ba584f'],grey='#958e83',ink='#39474e',dark='#424b4a',steel='#abaea9',lamp='#ffedba';
const plinth=2.24,FH=2.95;
const pane=(i,x,y,z,w,h,a=0)=>labelFace('hdPane',i,x,y,z,w,h,a);
const at=(fn,len)=>{for(let i=0;i<len;i++)fn(i)};
function crownTop(x,y,z,w,c){
 // Arched canopy visible along the top line of each south-facing bay.
 const levels=7;
 for(let j=0;j<levels;j++){
  const q=j/levels-.5,t=(j+1)/levels-.5;
  const X=x+w*q,U=x+w*t,h=y-.253*q*q*4,H=y-.253*t*t*4;
  quad([[X,h,z+.84],[U,H,z+.84],[U,H,z-.94],[X,h,z-.94]],white,'two');
  quad([[U,H-.144,z+.845],[X,h-.144,z+.845],[X,h,z+.845],[U,H,z+.845]],c,'two')
 }
}
function laundry(x,y,z,v){
 const col=['#eef1fa','#6b8297','#f3c6a6','#a95a44','#8ab3bf','#fff5e3','#303e53','#dfb0b0'];
 for(let j of [-1,1])box(x+j*1.29,y,z+.247,.033,.039,.576,steel,'fine');
 box(x,y,z,2.69,.035,.032,steel,'fine');
 for(let j=-1;j<=1;j++){
  const X=x+j*.713,h=j===1?.57:.802;
  const c=col[(v+j+9)%col.length];box(X,y-h*.5,z-.031,.516,h,.039,c,'fine');
  if(j!==1)box(X,y-.174,z-.028,.824,.254,.041,c,'fine');
  for(let s of [-1,1])box(X+s*.18,y,z-.039,.028,.063,.066,s>0?'#f1b559':'#a14b34','fine')
 }
}
function canopy(x,z,Y){
 // Roof-mounted solar water heater with a tube bank facing south.
 box(x,Y+.126,z,2.16,.181,1.663,'#827e73','fine');
 for(let s of [-1,1]){
  beam([x+s*.813,Y+.167,z-.84],[x+s*.813,Y+1.238,z+.542],.042,.042,steel,'fine',5);
  box(x+s*.803,Y+.637,z+.54,.057,1.231,.065,steel,'fine')
 }
 const a=x-.863,b=x+.863;
 quad([[b,Y+.24,z-.76],[a,Y+.24,z-.76],[a,Y+1.261,z+.543],[b,Y+1.261,z+.543]],'#304451','two');
 for(let j=0;j<12;j++)beam([a+j*.15,Y+.246,z-.786],[a+j*.15,Y+1.249,z+.48],.036,.036,j%3?'#5c7e87':'#3a6777','fine',5);
 beam([x-.982,Y+1.26,z+.52],[x+.982,Y+1.26,z+.52],.197,.197,'#c5cac7','fine',9)
}
function stairBay(k,X,f,j,H,L){
 const R=1.183;
 const cut=0;
 box(X,(H+cut)*.5,f+.352,2.776,H+.118-cut,.883,'#dfdcd3');
 for(let t=0;t<L;t++){
  const y=plinth+(t+.461)*FH;
  pane(15,X,y,f+.809,1.887,2.308);
  box(X,y-1.197,f+.862,2.143,.145,.439,pure,'fine')
 }
 {
  box(X,1.275,f+.873,2.58,2.352,.324,ink);
  labelFace('hdDoor',j%3,X,1.252,f+1.053,1.629,2.19);
  k.wall(X,f+.542,2.74,1.058,3.3)
 }
 box(X,2.696,f+1.119,3.559,.241,2.664,'#d6d6c9');
 box(X,2.831,f+1.127,3.654,.08,2.776,'#858e91');
 box(X,2.583,f+2.4,3.15,.052,.045,steel,'fine');
 box(X,.117,f+1.486,3.175,.197,1.202,'#cac8b8','hdStone',3.1);
 box(X,.069,f+2.296,3.497,.099,.412,'#e9e2d1');
 k.ramp(X,f+1.41,3.21,1.334,.215);k.ramp(X,f+2.331,3.56,.48,.11);
 box(X,2.668,f+2.486,1.256,.351,.062,ink,'fine');
 labelFace('hdSmall',j<4?j:j+8,X,2.668,f+2.524,1.239,.342);
 for(let s of [-1,1]){
  box(X+s*R,1.256,f+1.078,.143,2.41,.156,'#a7a49a','fine');
  box(X+s*1.512,2.538,f+1.809,.118,.077,.556,lamp,'litDecor')
 }
 {
 box(X-.956,1.361,f+1.089,.21,.324,.075,'#26373b','fine');
 labelFace('hdBell',0,X-.956,1.361,f+1.132,.194,.301);
 face(X,1.518,f+1.068,2.593,2.121,'#fff','hdLintel');
 // The two projecting handles catch light from the lane; no enter trigger.
 for(const s of [-1,1]){
  const ux=X+.112*s;
  for(let y of [.997,1.169])box(ux,y,f+1.105,.038,.034,.097,'#acb2a9','fine');
  box(ux,1.083,f+1.158,.029,.219,.034,'#cecec3','fine');
  box(ux-.009,1.088,f+1.176,.006,.192,.009,'#f6f3dc','fine')
 }
 }
 box(X,2.518,f+1.624,.663,.115,.226,'#777c78','fine');
 box(X,2.443,f+1.626,.587,.044,.156,'#ffeab7','litDecor');
 for(const s of [-1,1])box(X+s*.863,1.306,f+1.069,.032,2.212,.029,'#869697','fine');
 for(let j=0;j<3;j++)box(X,.222,f+1.975+j*.037,3.04,.007,.014,'#807d74','fine');
 for(let zz of [2.82,3.6])plane(X,.079,f+zz,4.7,3.91,'#fff','lowAO');
 plane(X,.085,f+2.43,6.9,7.54,'#fff','lightCone')
}
function porch(k,b,j,a){
 const {x,z,w,d,row,n}=b;const width=w/n,U=x+(j+.5)*width-w/2;
 const f=z+d*.5;
 const u=U+(j%2?-1:1)*3.222;
 // A compact box of mail slots and an everyday bicycle in the shelter.
 box(u,1.27,f+.139,1.535,.946,.353,'#606d63');
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  let X=u+(i-1.5)*.371,Y=1.274+(j-1)*.302;
  box(X,Y,f+.33,.353,.279,.037,'#749180','fine');
  box(X,Y+.061,f+.352,.272,.037,.024,'#212d29','fine');
  box(X+.091,Y-.064,f+.36,.039,.042,.021,'#f6deb1','fine')
 }
 k.wall(u,f+.158,1.49,.356,1.86);
 if((a+j)%4!==1){
  const X=U-(j%2?-1:1)*3.42;
  scooter(X,f+1.36,-1.29+j*.073,(a*2+j+1)%21,.093);k.wall(X,f+1.36,1.826,.81,1.13)
 }
}
function sunroom(x,f,Y,w,t,v,c,last){
 // Stepped balcony sills, side windows and iron enclosures.
 const h=2.151;
 const u=f-1.188;
 box(x,Y+1.41,f-.628,w,2.823,1.203,white);
 box(x,Y+.412,u-.124,w+.018,.749,.227,c,'hdPlaster',6.6);
 box(x,Y+.064,f-.712,w+.334,.244,1.597,pure);
 box(x,Y+.814,f-.721,w+.203,.119,1.498,pure,'fine');
 pane(t<2?v%5:5+v%10,x,Y+1.827,u-.084,w-.144,h-.209,PI);
 for(let s of [-1,1]){
  pane((v+3)%15,x+s*(w*.5+.013),Y+1.819,f-.668,1.084,1.937,s*PI*.5);
  box(x+s*(w*.5-.023),Y+1.801,u-.091,.129,2.115,.128,white,'fine')
 }
 if(last)crownTop(x,Y+3.181,f-.778,w+.594,steel)
}
function storefront(k,b,seed){
 const {x,z,d,w}=b;
 // From the north gate: two bays for the stationery shop, two for the
 // breakfast shop, one each for the next two. The glass stair spine is
 // directly east of the red restaurant fascia. On the opposite wing the
 // gold corner, charcoal face and red/gold supermarket are unequal spans.
 const f=z+d*.5,n=b.number===19?26:14,dx=w/n;
 box(x,1.674,f+.06,w-.14,3.34,.41,'#4a5053');
 k.wall(x,f+.231,w-.14,.526,4.25);
 for(let i=0;i<n;i++){
  let u=x+(i+.5)*dx-w*.5,j=(seed*5+i*7+3)%16;
  labelFace('shoprow',j,u,1.779,f+.276,dx-.2,3.391);
  const hotel=b.number===18&&i>=12,supermarket=b.number===18&&i<5;
  const band=hotel?'#d8b66b':supermarket?'#98252a':b.number===18?'#252c34':
   i<2?'#962b3d':i<5?'#962322':i===5?'#595c62':i<8?'#292731':
   i<10?'#9d322c':i<12?'#282420':i<14?'#373d40':i<16?'#7b2121':
   i<18?'#c89430':i===18?'#813d2c':i===19?'#272420':i<22?'#498732':i===22?'#9b3530':i<25?'#185b42':'#722e2b';
  box(u,3.294,f+.371,dx-.016,1.223,.424,band,'fine');
  box(u-dx*.5+.028,1.36,f+.446,.184,2.586,.32,supermarket?'#dea127':b.number===19&&i<2?'#955867':'#a8a49c');
  box(u,2.667,f+.485,dx-.083,.097,.62,supermarket?'#d19d25':'#575e5b');
  box(u,2.599,f+.742,dx-.27,.032,.061,'#fff0c4','litDecor');
  if(b.number===19&&i>=14&&i<16){
   box(u,2.501,f+.773,dx,.164,.912,'#792e29');
   for(let v=0;v<19;v++)box(u+((v+.5)/19-.5)*dx,2.591,f+.786,.113,.073,.917,'#92443b','fine')
  }
 }
}
export function homeBlock(k,b,i){
 const {x,z,w,d,levels:L,row,n,column}=b,a=seeded(1884+i*781);
 const c=row===6?['#a94c41','#a24a41','#af554c','#a14b42'][i%4]:!row?'#c6c4bc':red[(i*7+1)%4],H=plinth+L*FH+(b.number===19?1.12:0),f=z+d*.5,u=z-d*.5,bay=w/n,plinthH=row===0?3.844:plinth;
 
 {
 k.wall(x,z,w,d,H);
 box(x,H*.5,z,w,H,d,c,'hdPlaster',5.9);
 box(x,plinthH*.5,z,w+.143,plinthH,d+.128,'#f3efed','hdStone',4.17);
 box(x,plinthH+.057,z,w+.29,.133,d+.301,white);
 }
 const upper=row===6?5.932:3.39;
 box(x,H+.025-upper*.5,z,w+.029,upper,d+.029,white,'hdPlaster',5.9);
 box(x,H+.132,z,w+.716,.307,d+.643,'#d6d4cb');
 box(x,H+.326,z,w+.374,.11,d+.338,grey,'fine');
 if(b.number===18)box(x+w*.287,H+1.297,z,w*.183,2.027,d*.41,'#a9a8a2');
 else box(x,H+.867,z,.338*w,1.097,.36*d,'#c7c3ba');
 plane(x,.052,z,w+4,d+5.73,'#dfddd4','walk',4.7);
 plane(x,.067,u-1.021,w+3.48,5.93,'#fff','lowAO');
 if(!row){storefront(k,b,i);shopElevation(b,f,H,plinth,FH);entranceReturn(k,b,H)}
 // Number all mapped blocks with the same civic blue plaques. A public building
 // number never identifies an occupant; no personal pin exists in this layer.
 
 for(const s of [-1,1]){
  if(!row&&s===Math.sign(-x))continue;
  const X=x+s*(w*.5+.14),Z=z-1.71;
  box(X,3.53,Z,.13,1.459,1.372,'#e4e5db','fine');
  labelFace('hdNumber',b.number-1,X+s*.072,3.528,Z,1.324,1.401,s*PI*.5)
 }
 const bx=x-w*.5+1.774,by=row?3.23:4.668,bz=f+(row?.23:.511);
 box(bx,by,bz,1.162,.684,.131,'#eeeede','fine');
 labelFace('hdNumber',b.number-1,bx,by,bz+.073,1.109,.65);
 if(row){for(let j=0;j<n;j++){
  const X=x+(j+.5)*bay-w*.5;
  labelFace('hdNumber',b.number-1,X+2.041,2.046,f+.119,.463,.484);
  box(X+2.041,2.046,f+.071,.503,.526,.085,'#d5d8cc','fine')
 }}
 for(let j=0;j<n;j++){
  const X=x+(j+.5)*bay-w*.5;
  if(row)stairBay(k,X,f,j,H,L);
  for(let t=0;t<L;t++){
   let Y=plinth+FH*t,high=Y+1.638;
   for(let s of [-1,1]){
    const U=X+s*bay*.255;
    const v=~~(a()*179);
    if(row===6)canalRoom(U,u,Y,Math.min(bay*.319,5.37),t,v,c,t===L-1,s);
    else sunroom(U,u,Y,Math.min(bay*.319,5.37),t,v,c,t===L-1);
    if(s===1)pane(v%15,X,high,u-.047,Math.min(2.436,bay*.166),1.684,PI);
    if(row){
     pane(t<=1?v%5:v%13,U,high,f+.092,bay*.201,1.703);
     box(U,Y+.726,f+.139,bay*.22,.109,.343,pure,'fine');
     const V=X+s*bay*.407;
     pane((v+7)%12,V,high,f+.091,1.49,1.652);
     if(t===0&&row){
      box(V,.941,f+.092,1.749,1.582,.102,steel,'fine');
      if(t===0)face(V,.965,f+.157,1.711,1.614,'#d6d2ca','hdLines')
     }
    }
   }
  }
  k.wall(X,u-.714,bay*.92,1.533,H);
  // Side of a bay facing the main avenue, and two neutral downpipes.
  for(let s of [-1,1]){
   let U=X+s*(bay*.5-.169);
   box(U,H*.5,u-.086,.217,H+.144,.298,white);
   if(row)box(U,H*.5,f+.088,.216,H+.135,.281,white)
  }
 }
 for(let s of [-1,1]){
  if(!row&&s===Math.sign(-x))continue;
  const V=x+s*(w*.5+.023);
  const X=x+s*(w*.5-.693);
  box(V,H*.5,z+1.328,.17,H-.104,2.45,white);
  box(V+s*.21,H*.5,u+1.137,.445,H-.008,1.952,white);
  for(let t=0;t<L;t++){
   let h=plinth+(t+.501)*FH;
   if(t>0||row)pane(t<2?0:13,V+s*.106,h,z+1.304,1.984,2.217,s*PI*.5);
   pane(t%5,V+s*.447,h,u+1.183,1.737,2.74,s*PI*.5);
   box(V+s*.267,h-1.439,u+1.158,.746,.145,2.151,white,'fine');
  }
  box(X,H*.5,u-.538,1.272,H,1.484,white);
  for(let t=0;t<L;t++)pane(t%5,X,plinth+(t+.5)*FH,u-1.309,1.173,2.702,PI);
  k.wall(X,u-.6,1.28,1.41,H)
 }
 k.detail(x,z,4,Math.max(81,w+31),87,()=>{
  for(let j=0;j<n;j++){
   const X=x+(j+.5)*bay-w*.5;
   if(row){canopy(X-4.132,z-3.4,H+.415);canopy(X+2.727,z-3.5,H+.416)}
   if(row)porch(k,b,j,i);
   for(let s of [-1,1]){
    let U=X+s*(bay*.5-.287);
    for(let side of [-1,1]){
     const Z=z+side*(d*.5+.326);
     post(U,Z,.15,H-.216,.071,'#dcdcd5','fine',6);
     for(let t=1;t<L;t++)box(U,plinth+FH*t,Z,.197,.075,.195,steel,'fine')
    }
    for(let t=0;t<L;t++){
     let Y=plinth+FH*t,v=~~(a()*42),V=X+s*bay*.128;
     // Multipane shop windows have a narrow stone sill, not a floating
     // condenser in the middle of every second pane.
     if(!row&&t>0&&v%4&&!(b.number===19&&j===3)){
      const p=X+s*bay*.184,h=Y+.357;
      box(p,h,f+.668,.894,.54,.404,'#b1b1a8','fine');
      labelFace('hdBox',v%4,p,h,f+.878,.876,.537);
      box(p,h-.312,f+.536,.98,.086,.784,'#525956','fine');
      for(const q of [-1,1])box(p+q*.359,h-.12,f+.871,.041,.376,.053,'#8c8e86','fine')
     }else if(row&&v%4){
      box(V,Y+1.224,f+.343,.911,.586,.487,'#c4c3ba','fine');
      labelFace('hdBox',v%4,V,Y+1.224,f+.593,.895,.579);
      box(V,Y+.921,f+.352,.987,.071,.564,ink,'fine')
     }
     if(t>0&&v%6===2)laundry(X+s*bay*.251,Y+2.18,u-2.04,v);
     if(v%3!==2){
      box(U-s*.581,Y+.541,u-.408,.949,.596,.551,pure,'fine');
      labelFace('hdBox',v%4,U-s*.581,Y+.541,u-.699,.941,.59,PI)
     }
    }
   }
  }
 })
}

