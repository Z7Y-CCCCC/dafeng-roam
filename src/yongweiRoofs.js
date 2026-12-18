// Exterior architecture only. Heights, mullions and cladding are estimates
// informed by two elevations and the shadows, not a survey of the interiors.
import {PI} from './layout.js';
import {face,beam,plane,quad} from './gfx.js';
import {planar} from './streetLife.js';
import {ywMove} from './yongweiPlan.js';
const both=[-1,1],cream='#e5ded0',graphite='#4d5356',white='#f0efe8';
const frame=o=>planar(o.x,o.z,-o.a);
const flat=(o,w,d,y,c,m='base',rep=0)=>plane(o.x,y,o.z,w,d,c,m,rep,o.a);
function tin(b,detail){
 const {P,F,B,L}=frame(b),{W:w,D:d,h,bay,type}=b;
 const long=type==='works',small=type==='annex',east=type==='plant',blue=type==='blue';
 const skin=small?'#d3d2c9':long?'#ece9dc':blue?'#f7f8fa':'#dcdfe1',H=long?1.37:small?.52:1.041;
 const top=b.roof||(blue?'#7d9dbe':long?'#b4b2ab':small?'#989f9f':'#a2a8aa');
 if(detail){
  flat(b,w+4.64,d+4.92,.049,'#fff','lowAO');
  for(const s of both){
   if(long&&s>0)continue;
   const n=Math.ceil(w/(small?7.33:12.78));
   for(let j=0;j<n;j++){
    const x=(j+.03)*w/n-w/2;
    L(x,.12,s*(d/2+.094),x,h-.12,s*(d/2+.094),small?.043:.067,'#8b9190');
    L(x,h-.65,s*(d/2+.094),x,h-.27,s*(d/2+.217),.067,'#a9aaaa')
   }
   F(0,.721,s*(d/2+.115),w,1.44,white,'wallFoot',s<0?PI:0);
   if(!small){
    for(const y of [2.51,h-3.95]){
     B(0,y-.959,s*(d/2+.153),w-.34,.091,.304,'#afb2ae','fine',true);
     B(0,y+.987,s*(d/2+.083),w-.32,.095,.169,'#81888b','fine',true)
    }
   }
  }
  return
 }
 const T=(x,z,Y,W,H,M,col,rot,rep,repY)=>face(...P(x,Y,z),W,H,col,M,-b.a+rot,rep,repY);
 // Two separate rows of high, nearly black continuous factory glazing.
 for(const s of both){
  const z=s*d/2,rot=s>0?0:PI;
  T(0,z,h/2-.013,w,h+.061,'ywSteel',skin,rot,w/5.431,h/6.08);
  B(0,.527,z,w,1.092,.152,'#a5a5a1');
  B(0,h-.027,z,w,.234,.354,blue?'#5d7693':'#8b9192','solid',true);
  if(!small)for(const Y of [2.51,h-3.95]){
   const margin=long?.194:2.037;
   T(0,z+s*.036,Y,w-margin*2,1.857,'ywClerestory',long?'#b6b6ad':'#efefed',rot,Math.max(1,Math.round((w-margin*2)/6.8)),1)
  }
  if(!long||s<0&&b.bay===1||s>0&&b.bay===6){
   T(s*w/2,0,h/2-.01,d,h+.061,'ywSteel',skin,s*PI/2,d/5.43,h/6.08);
   quad([P(s*w/2,h,s*d/2),P(s*w/2,h,-s*d/2),P(s*w/2,h+H,0)],skin,'two');
   if(small)T(s*(w/2+.032),0,1.79,d*.52,3.487,'ywSteel','#758d97',s*PI/2,1,1);
   else for(let j=0;j<Math.floor(d/16);j++){
    const v=(j+.5)*d/Math.floor(d/16)-d/2;
    T(s*(w/2+.023),v,h-4.1,10.63,1.885,'ywClerestory','#dfdfe0',s*PI/2,2,1);
    if(long||b.production||east)T(s*(w/2+.031),v,3.65,6.57,7.27,'ywSteel','#87919a',s*PI/2,1,1)
   }
  }
  const X=w/2+(long?0:.197),Z=s*(d/2+.209);
  const point=(x,v,offset=0)=>P(s*x,h+H*(1-Math.abs(v)/(d/2+.209))+offset,s*v);
  const strip=(x,W,a,c,height,tone,m,U,V)=>quad([
   point(x-W*.5,c,height),point(x+W*.5,c,height),point(x+W*.5,a,height),point(x-W*.5,a,height)
  ],tone,m,[0,0,U,0,U,V,0,V]);
  strip(0,X*2,0,Math.abs(Z),0,top,'roofTin',w/4.15,d/8.82);
  if(long&&b.pv){
   // Four banks per pitch, each split into rows. No new panels on the
   // blank west extension or on the clear strips along the eaves.
   const N=Math.round(b.pv/5.67),W=b.pv/N;
   for(let j=0;j<N;j++)strip((j+.5-N*.5)*W,W-.498,3.15,30.94,.139,'#eceefa','ywPanel',2,9)
  }
  if(east)for(let j=-5;j<=5;j++)strip(j*11.4,10.18,2.47,d*.5-3.42,.14,'#d7e0ee','ywPanel',4,9);
  if(long&&bay<6)L(-s*(X-.39),h+H+.069,0,-s*(X-.39),h+.079,Z,.139,'#757e80','solid');
 }
 B(0,h+H+.039,0,w+.012,.177,.418,blue?'#809bb8':graphite);
 if(east)F(-w*.5+13.04,h-1.492,-d*.5-.138,18.24,2.005,'#fff','ywRailName',PI);
 if(blue&&!b.production){
  for(const s of both)for(let j=0;j<=5;j++)B(w*(j/5-.5),h/2,s*(d/2+.141),.367,h,.381,white);
  if(!b.large){
   B(0,h-.654,d/2+.15,13.132,1.719,.318,'#e8e9e8');
   F(0,h-.603,d/2+.33,4.8,1.578,'#fff','ywWind')
  }
 }
}
function curtain(b,detail){
 const {P,B,L,F}=frame(b),{W:w,D:d,h}=b,trim='#dcded7',blue='#4b5b64';
 if(detail){
  flat(b,w+4.22,d+4.23,.038,'#fff','lowAO');
  for(const s of both)for(let j=0;j<=Math.round(w/3.984);j++){
   const q=w*(j/Math.round(w/3.984)-.5);
   B(q,6.711,s*(d*.5+.153),.084,12.017,.152,'#60717a')
  }
  if(b.front)for(let j=0;j<10;j++){
   const z=3.652-3.512*j;
   for(const k of both){
    L(w*.5-.912,h,z+k*1.097,w*.5-.912,h+2.891,z+k*1.097,.031,'#676864');
    L(w*.5-2.578,h+.132,z+k*1.097,w*.5-.912,h+2.157,z+k*1.097,.026,'#73746e')
   }
   for(const y of [.89,2.757])L(w*.5-.934,h+y,z-1.1,w*.5-.934,h+y,z+1.1,.027,'#797975')
  }
  return
 }
 // Box out only three storeys. The fourth is inset behind a separate
 // ivory lintel and piers. Solar banks stop inside the parapet on all legs.
 const wing=(s,side)=>{
  const W=side?d:w,z=s*(side?w:d)/2;
  const xy=(x,v)=>side?[z+s*v,-x*s]:[x*s,z+s*v];
  const facade=(x,y,v,w,h,rep,col)=>{
   const [X,Z]=xy(x,v),a=side?s*PI*.5:s<0?PI:0;
   face(...P(X,y,Z),w,h,col,'ywCurtain',a-b.a,rep,1)
  };
  const bar=(x,y,v,len,h,depth,color)=>{
   const [X,Z]=xy(x,v);B(X,y,Z,side?depth:len,h,side?len:depth,color)
  };
  for(let j=0;j<3;j++){
   const y=2.502+j*4.054;
   facade(0,y,.13,W+.236,4.077,Math.round(W/9.43),'#d7e1e5');
   bar(0,y-2.007,.166,W+.32,.141,.21,'#586269')
  }
  bar(0,.219,.079,W+.157,.471,.258,'#696c65');
  bar(0,12.734,.162,W+.38,.301,.667,blue);
  facade(0,14.582,-.073,W,3.563,Math.round(W/9.43),'#ecf2ee');
  for(let j=0;j<=Math.round(W/8.022);j++)bar(W*(j/Math.round(W/8.022)-.5),14.59,.043,.555,3.774,.536,trim);
  bar(0,16.442,.071,W+.32,.94,.447,trim)
 };
 for(const s of both){wing(s,false);wing(s,true)}
 B(0,h-.22,0,w,.378,d,'#9e9a8d');
 for(let j=0;j<4;j++)flat(ywMove(b,0,(j-1.5)*(d-3.692)/4),w-3.628,(d-3.692)/4-.37,h+.067,'#e1e7ed','ywPanel',2.383);
 if(!b.front)return;
 F(w*.5-.804,h+1.791,-12.154,35.12,2.716,'#fff','ywEastName',Math.PI/2);
 for(const y of [.576,1.779])L(w*.5-.913,h+y,4.77,w*.5-.913,h+y,-29.074,.038,graphite);
 // A second, much longer array on the south face is unreadable. Retain
 // the slender mounting frames but do not transpose the east-side text.
 for(let j=0;j<24;j++){
  const x=(j-11.5)*2.97;
  L(x,h,d*.5-.98,x,h+1.587,d*.5-.98,.036,'#83655d');
  L(x,h+.037,d*.5-2.44,x,h+1.385,d*.5-.98,.042,'#6d6e6b')
 }
 for(const y of [.44,1.552])L(-34.16,h+y,d*.5-.98,34.16,h+y,d*.5-.98,.051,'#89544d')
}
function screen(b,detail){
 const {B,P,L}=frame(b),{W:w,D:d,h}=b,steel='#bec4bd';
 for(const side of [false,true])for(const s of both){
  const W=side?d:w,z=(side?w:d)/2;
  const p=(u,y,v)=>side?P(s*(z+v),y,-u*s):P(u*s,y,s*(z+v));
  const bar=(u,y,U,Y,r,c)=>beam(p(u,y,.125),p(U,Y,.125),r,r,c,'fine',5);
  if(!detail){
   face(...p(0,h*.5,0),W,h,'#dddeda','ywMesh',(side?s*PI/2:s<0?PI:0)-b.a,2,6);
   for(const j of [-1,0,1])bar(j*W/2,.09,j*W/2,h,.094,steel);
   for(let i=0;i<3;i++){
    const y=i*h/3,Y=y+h/3;
    bar(-W/2,y,W/2,y,.082,steel);
    for(const k of both)bar(k*W*.5,y,-k*W*.5,Y,.085,steel)
   }
  }else for(let j=1;j<12;j++)bar(-W/2,j*h/12,W/2,j*h/12,.039,'#575c5b')
 }
 if(detail){flat(b,w+4.44,d+4.44,.045,'#fff','lowAO');return}
 B(0,h-.143,0,w+.362,.363,d+.369,steel);B(0,.238,0,w+.513,.572,d+.513,'#a59e90');
 for(const k of both)L(k*(w*.5-.57),h,-d*.38,-k*(w*.5-.57),h+.28,d*.38,.183,'#858e8c')
}
function lodge(b,detail){
 const {B,L,F}=frame(b),{W:w,D:d,h}=b,clad='#977655';
 if(!detail){
  B(0,h/2,0,w,h,d,clad);B(.28,h-.282,0,w+1.386,.698,d+.51,'#8b6a4b','solid',true);
  F(w/2+.045,1.756,d*.211,d*.505,3.269,'#a7b6ba','ywCurtain',PI/2);
  F(w/2+.048,1.751,-d*.257,d*.448,3.318,'#75889a','ywClerestory',PI/2);
  F(.26,1.785,d*.5+.072,w-.369,3.164,'#bec7cd','ywClerestory');
  for(let j=0;j<7;j++)B(w*.5+.267,1.968,-6.719+j*1.057,.54,3.94,.239,'#856549');
  B(0,.236,0,w+.183,.48,d+.294,'#615d57');return
 }
 for(let j=0;j<5;j++)L(w*.5+.162,.07,.393+j*1.47,w*.5+.162,3.67,.393+j*1.47,.045,'#8a8984');
 B(w*.5+.15,1.742,d*.228,.067,.117,6.783,'#8a8984');
 flat(b,w+3.76,d+3.72,.047,'#fff','lowAO')
}
function offices(b,detail){
 const {P,B,L,F}=frame(b),{W:w,D:d,h,type}=b;
 const small=type==='guard'||type==='kiosk',main=type==='court',wing=type==='wing',office=type==='campus',stair=type==='stair';
 const shell=office?'#e6e2d8':type==='kiosk'?'#c0c3bf':cream;
 const trim=office?'#655d55':'#ae9d83',n=office?Math.round(h/4.29):small?1:2;
 function window(x,y,z,W,H,o=0,n=1){
  face(...P(x,y,z),W,H,office?'#e4ecf2':'#b8c0c4','ywClerestory',-b.a+o,n,1)
 }
 if(detail){
  flat(b,w+3.02,d+3.14,.061,'#fff','lowAO');
  for(const s of both){
   F(0,.598,s*(d/2+.136),w,1.19,'#faf9ed','wallFoot',s===1?0:PI);
   L(s*(w/2-.26),.13,d/2+.096,s*(w/2-.26),h-.346,d/2+.096,.048,trim);
   if(!small)B(s*(w/2-.22),h*.5,d/2+.086,.36,h,.183,cream)
  }
  return
 }
 // The masonry joints use real world scale on all four faces of each wing.
 for(const s of both){
  const rot=s<0?PI:0;
  face(...P(0,h*.5-.034,s*d/2),w,h+.07,'#fff','ywStone',-b.a+rot,w/5.33,h/2.66);
  face(...P(s*w/2,h*.5-.034,0),d,h+.07,'#fff','ywStone',-b.a+s*PI/2,d/5.33,h/2.66);
  if(small){
   window(0,1.859,s*(d/2+.034),w*.719,1.757,rot,1);
   window(s*(w/2+.033),1.859,0,d*.636,1.757,s*PI/2,1);
   B(s*(w*.5-.203),h*.5,d/2+.039,.297,h,.24,shell);
   continue
  }
  const bays=Math.max(1,Math.floor(w/(office?3.337:3.093))),ends=Math.max(1,Math.floor(d/3.231));
  for(let j=0;j<n;j++){
   const y=(j+.54)*h/n,hh=stair?3.39:office?2.41:2.615;
   if(office){
    window(0,y,s*(d/2+.032),w-1.48,hh,rot,Math.ceil(w/6.9));
    B(0,y-hh*.5-.134,s*(d/2+.09),w-.349,.252,.424,trim)
   }else for(let i=0;i<bays;i++){
    const x=(i+.5-bays/2)*w/bays;
    if(s>0&&main&&Math.abs(x)<7.97)continue;
    window(x,y,s*(d/2+.045),stair?1.087:1.647,hh,rot,.496);
    B(x,y-hh/2-.035,s*(d/2+.077),1.875,.094,.199,shell)
   }
   for(let i=0;i<ends;i++){
    const v=d*((i+.5)/ends-.5);
    if(wing){
     for(const t of both)window(s*(w/2+.053),y,v+t*.619,.651,hh-.52,s*PI/2,.225)
    }else window(s*(w/2+.029),y,v,1.74,hh,s*PI/2,.55)
   }
  }
 }
 B(0,.313,0,w+.15,.641,d+.16,trim);
 B(0,h-.331,0,w+.26,.29,d+.27,trim,'solid',true);
 B(0,h,0,w+(small?.8:.44),.31,d+(small?.8:.46),shell,'solid',true);
 B(0,h+.184,0,w+.16,.112,d+.15,type==='kiosk'?'#64758a':'#77746e');
 if(office){
  for(let j=0;j<Math.ceil(w/6.37);j++){
   const x=w*((j+.5)/Math.ceil(w/6.37)-.5);
   B(x,h/2,d/2+.195,.344,h,.433,cream)
  }
  if(b.pv)for(let j=0;j<4;j++)flat(ywMove(b,0,(j-1.5)*(d-3.2)/4),w-4.3,(d-3.2)/4-.473,h+.319,'#e6ebef','ywPanel',2.471)
 }
 if(!main)return;
 const f=d/2;
 // Recessed glazing, projecting cream pillars and a shallow pediment
 // frame the darker horizontal lintel visible from the street.
 window(0,4.251,f+.091,15.77,8.127,0,3);
 for(const x of [-7.83,-5.08,5.08,7.83]){
  B(x,4.65,f+.981,.878,9.33,1.221,cream);
  for(const y of [.374,8.932])B(x,y,f+.975,1.196,.682,1.516,'#c9bda9')
 }
 B(0,4.23,f+.637,15.74,.989,1.204,cream);
 B(0,4.246,f+1.37,8.898,.845,.242,'#5c4036');
 B(0,h-.255,f+.801,17.73,.837,2.36,cream,'solid',true);
 const rise=3.69,base=h+.13,peak=base+rise;
 for(const s of both){
  const Z=s>0?f+1.889:f-2.621;
  quad([P(-8.691,base,Z),P(8.691,base,Z),P(0,peak,Z)],'#ddcdb1','two');
  quad([P(s*8.817,base+.061,f+2.075),P(0,peak+.117,f+2.075),P(0,peak+.117,f-2.921),P(s*8.817,base+.061,f-2.921)],'#807569','two');
  L(s*8.89,base,f+1.953,0,peak+.097,f+1.953,.173,'#b5a28a','solid');
  L(s*8.196,base-.082,f+1.963,0,peak-.225,f+1.963,.072,'#fcf2d5')
 }
 beam(P(0,base+1.311,f+1.872),P(0,base+1.311,f+2.006),.786,.758,'#b89252','fine',16);
 beam(P(0,base+1.311,f+2.001),P(0,base+1.311,f+2.054),.663,.652,'#a44332','fine',16);
 // Cylindrical beams have no end caps. Model just the two visible colours
 // of the roundel, not a guessed version of the fine official insignia.
 for(const [r,z,tone]of [[.758,2.007,'#d2ac57'],[.653,2.055,'#a44332']]){
  const p=t=>P(r*Math.cos(t),base+1.311+r*Math.sin(t),f+z);
  for(let i=0;i<16;i++)quad([P(0,base+1.311,f+z),p(i*PI/8),p((i+1)*PI/8)],tone,'fine')
 }
 for(let j=0;j<4;j++)B(0,.083+j*.113,f+3.28-j*.503,13.533-.311*j,.153,.533,'#b6b3ab');
}
export function ywBuilding(b,d){
 if(b.type==='tower')screen(b,d);else if(b.type==='glass')curtain(b,d);
 else if(b.type==='lodge')lodge(b,d);else if(b.k===3)tin(b,d);else offices(b,d)
}
