// The old footprint swallowed two lower neighbours and an entrance.
// Draw only the public street side. The shop atlas is painted separately;
// a visible category or an advertiser is not automatically a destination.
import {box,face,beam,sign,labelFace} from './siteKit.js';
import wings from './jinyuWings.json';
import data from './civicData.json';
const pale='#e6ddce',ink='#343334',silver='#b5b0a6';
const signs=data.filter(q=>q.localSite==='jy');
function pane(x,z,w,y,h,colour='#77736e'){
 face(x,y,z,w,h,colour,'screenGlass');
 for(const s of [-1,1]){
  box(x+s*w*.5,y,z+.023,.061,h+.041,.043,ink,'fine');
  box(x,y+s*h*.5,z+.023,w+.05,.056,.062,ink,'fine')
 }
}
function shop(x,z,w,base,style){
 const door=style!=='roll',lintel=style==='salon'?2.71:2.61;
 box(x,1.412,z+.041,w-.018,2.83,.082,base,'fine');
 const W=w-(w<3?.27:.46);
 if(door){
  const depth=z+.099;
  if(style==='salon'){
   const L=x-w*.5;
   pane(L+w*.252,depth,w*.423,1.433,2.371);
   pane(L+w*.604,depth,w*.119,1.542,1.997);
   pane(L+w*.798,depth,w*.24,1.542,1.997)
  }else{
   const Y=lintel*.5+.063,H=lintel-.15;
   if(style==='curtain')labelFace('jyGlass','curtain',x,Y,depth-.01,W,H);
   pane(x,depth,W,Y,H,style==='clinic'?'#9c9b8e':style==='wine'?'#6c5848':'#656361');
   const n=w>4.96?4:2;
   for(let i=1;i<n;i++)box(x+(i/n-.5)*W,Y,depth+.018,.044,H,.038,ink,'fine');
   for(const side of [-1,1])box(x+side*.103,1.26,depth+.067,.032,.493,.041,silver,'fine');
   box(x,2.239,depth+.025,W,.059,.041,silver,'fine');
   if(style==='clinic')box(x,1.031,depth+.027,W,.093,.034,'#4c5078','fine')
  }
 }else{
  box(x,1.364,z+.139,W,2.579,.083,'#a4a192','fine');
  for(let j=1;j<20;j++)box(x,.106+j*.13,z+.185,W,.018,.022,'#67685f','fine')
 }
 box(x,.116,z+.142,w-.09,.213,.296,'#a2a097','eastFlamed',1.9);
 box(x,lintel+.019,z+.128,w-.075,.094,.203,ink,'fine')
}
export function jinyuWings(k){
 for(const [X,Z,w,d,h,,key]of wings.north){
  const {x,z}=k.s.local(X,Z),f=z+d/2;
  const base={gifts:'#33462c',pair:pale,wall:'#c5bda9',salon:'#ded8cd',pink:'#e0b7ad',office:'#bdab8d'}[key];
  k.solid(x,h/2,z,w,h,d,base,'hdPlaster',4.5);
  box(x,h+.035,z,w+.053,.068,d+.077,'#93948c','fine');
  if(key==='wall')continue;
  if(key==='gifts'){
   // Two pale awnings and high windows below an illegible white board.
   box(x,h-.848,f+.119,w-.09,1.553,.219,'#b8b8af','fine');
   box(x,h-.837,f+.24,w-.256,1.398,.071,'#d7cfbf','fine');
   for(let s of [-1,1]){
    const u=x+s*w*.207;
    shop(u,f,w*.367,base,'wine');
    pane(u,f+.108,w*.237,3.462,.835);
    box(u,3.466,f+.142,.07,.818,.051,pale,'fine');
    for(let j=0;j<8;j++)box(u,2.928-j*.037,f+.119+j*.14,w*.339,.076,.155,'#af9484','fine');
    sign('鲜花礼品',x+s*w*.431,3.213,f+.089,.526,2.981,0,{vertical:true,fg:'#fff4e4'})
   }
  }else if(key==='pair'){
   // Separate low white shops between the two taller apartment ends.
   for(const q of signs.filter(q=>q.x===X))shop(x+q.u,f,q.w,pale,'glass');
   box(x,h-.123,f+.032,w+.017,.133,.18,'#77746b','fine')
  }else if(key==='salon'){
   const left=x-w*.5,a=left+1.143,b=left+2.313+(w-2.313)*.5;
   shop(a,f,2.281,'#928873','glass');
   box(a,3.783,f+.149,2.312,1.687,.255,'#999387','fine');
   for(let j=0;j<12;j++)box(a,3.039+j*.131,f+.28,2.283,.016,.019,'#676760','fine');
   sign('烟花爆竹',a,3.851,f+.313,1.976,.537,0,{fg:'#e9a13a'});
   shop(b,f,w-2.313,pale,'salon');
   box(b,3.912,f+.173,w-2.306,1.896,.332,pale,'fine');
   for(let j=0;j<6;j++)box(b,2.755+.043*j,f+.054+.045*j,w-2.306,.08,.149,pale,'fine')
  }else if(key==='pink'){
   for(let i=0;i<4;i++){
    const u=x+(i-1.5)*4.1;
    shop(u,f,4.095,['#9a8050',ink,'#9a3932','#a6a093'][i],i===3?'roll':'glass');
    pane(u,f+.021,1.63,5.089,1.755,'#585c51');
    box(u,5.409,f+.085,1.694,.043,.049,silver,'fine');
    box(u+.06,4.806,f+.078,.047,1.131,.047,silver,'fine')
   }
   box(x,7.994,f+.289,w+.499,.166,.362,'#c8bdae','fine');
   for(let i=0;i<10;i++){
    const u=x+w*(i/9-.5)*.983;
    beam([u,6.803,f-.036],[u,7.97,f+.31],.103,.099,'#c6b8ad','fine',5)
   }
   box(x-1.98,6.479,f+.017,5.111,.536,.021,'#d8b99b','fine')
  }else{
   pane(x+.19,f+.046,1.029,1.649,1.246);
   box(x,2.83,f+.034,w+.103,.134,.304,'#a08e75','fine');
   for(let j=0;j<4;j++)box(x+w*(j/4-.364),3.043,f+.106,.119,.36,.307,'#a5927c','fine')
  }
 }
 // The broader black storefront west of the convenience store carries
 // product advertising. Retain it as a separate bay, not another POI.
 const west=signs.filter(q=>q.x===wings.west[0]&&q.name!=='农家福种业');
 const main=[...west,...signs.filter(q=>q.x===1839)];
 for(const q of main){
  const {x,z}=k.s.local(q.fx,q.fz),Z=z+.536;
  const fill=q.name==='1号店专业美发'?'#a68b6e':q.name==='奚新乔内科诊所'?'#8b7660':q.bg;
  box(x,1.572,z+.374,q.w+.048,3.122,.353,fill,'fine');
  shop(x,Z,q.w+.047,fill,q.name==='奚新乔内科诊所'?'clinic':'glass');
  box(x,3.345,z+.569,q.w+.044,1.749,.259,fill,'fine');
  if(q.name==='1号店专业美发')box(x,3.18,z+.713,q.w+.061,1.794,.079,fill,'fine')
 }
 const {x,z}=k.s.local(1726.51,1207.5);
 shop(x,z+.555,6.12,'#755e4b','wine');
 box(x,3.443,z+.712,6.199,1.594,.453,'#473f3d','fine');
 sign('SPA  蓓霓芬',x,3.491,z+.96,4.258,.674,0,{fg:'#e0dcd8'});
 box(x,2.521,z+.823,5.226,.188,.237,'#242224','fine')
}
