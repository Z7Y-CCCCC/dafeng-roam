// Unidentified street elevations. These variations describe construction only.
// No business names, logos, menus, merchandise, price cards or business-type hints.
// Named fronts are a separate opt-in layer, keyed to one surveyed side of one roof.
import {seeded} from './layout.js';
import {grain} from './gfx.js';
export function shopPicture(g,w,h,_,i){
 const r=seeded(218732+i*239);
 const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
 const gradient=(x,y,X,Y,...v)=>{const a=g.createLinearGradient(x,y,X,Y);v.forEach((c,i)=>a.addColorStop(i/(v.length-1),c));return a};
 const masonry=['#c2bbaa','#adaca6','#898f8e','#d0c6ad','#94887c','#b3b0a3','#b4b7b3','#bcb4a7'][i%8];
 const metal=['#545954','#514f4c','#4a555d','#5a5147','#353f41','#797c76'][i%6];
 const edge=['#d2cec6','#9d9e9b','#acb6b2','#a99683'][i%4];
 const pilaster=i%4===1?25:10,head=i%5===1?36:47,foot=177;
 rect(0,0,w,h,masonry);
 rect(pilaster,head,w-pilaster*2,foot-head,gradient(0,head,0,foot,'#475960','#718589','#35474c','#192426'));
 // Reflected opposite eaves, street trees, exterior blinds and aluminium sash.
 for(let j=0;j<10;j++){
  const x=j*57-34,top=84+r()*35;
  rect(x,top,61,86,'#253338aa');rect(x-1,top,62,3,'#2933339c');
  for(let k=0;k<5;k++)rect(x+4+k*11,top+7,6,15,'#73888c53')
 }
 for(let j=0;j<5;j++){
  const x=r()*w,wide=12+r()*42,top=87+r()*33;
  rect(x,top,3,70,'#252c2ccc');
  for(let m=0;m<13;m++){
   g.beginPath();g.ellipse(x+(r()-.5)*wide*2,top+(r()-.5)*29,7+r()*20,6+r()*12,0,0,Math.PI*2);
   g.fillStyle=r()<.5?'#1a312c72':'#263f384c';g.fill()
  }
 }
 rect(0,75,w,99,gradient(0,70,0,172,'#9bb0ba2b','#7d878500','#ceb9941c','#9d999950'));
 for(let x=15;x<w;x+=59)rect(x,head+1,22+r()*20,foot-head-2,gradient(x,0,x+54,0,'#b4cbd31c','#ccd6d500'));
 const n=i%3===1?8:6,bay=(w-2*pilaster)/n;
 for(let k=0;k<n;k++){
  const x=pilaster+bay*k;
  if((i%5===0&&k<n/2-1)||(i%7===3&&k>n/2)||(i%13===7)){
   const y=i%7===3?head+4:head+29;
   rect(x,y,bay+1,foot-y,gradient(x,0,x+bay,0,'#747c79','#a6a49a','#90948d'));
   for(let Y=y;Y<foot;Y+=3.1){rect(x,Y,bay+1,.94,'#4c54548f');rect(x,Y+1.1,bay+1,.74,'#f7f4db66')}
  }else if(k!==n/2-1&&k!==n/2&&r()>.53){
   const H=13+r()*61;
   rect(x,head,bay,H,'#ddd9cab7');for(let y=head;y<head+H;y+=2.5)rect(x,y,bay,.55,'#444d495c')
  }
 }
 for(let k=0;k<=n;k++){const x=pilaster+bay*k;rect(x-2,head,4,foot-head,metal);rect(x-1.1,head,.81,foot-head,edge)}
 rect(pilaster,head+26,w-pilaster*2,3.4,metal);rect(pilaster,head+26,w-pilaster*2,.67,edge);
 if(i%13!==7)for(let k of [-1,1]){
  rect(w/2+k*7,118,2.9,22,'#222d30');rect(w/2+k*7,118,1.5,21,'#d2cbbb');
  rect(w/2+k*7,139,2.9,2,edge)
 }
 rect(0,0,w,head,gradient(0,0,0,head,'#414844',masonry,masonry,'#918f86'));
 for(let x=0;x<w;x+=64*(i%3+1))rect(x,2,1.1,head-4,'#53524f6f');
 rect(0,head-5,w,5,metal);rect(0,head-6,w,1.2,'#e9ebdc');rect(0,head,w,13,gradient(0,head,0,head+13,'#131719ab','#272d2900'));
 for(let x of [0,w-pilaster]){rect(x,0,pilaster,foot,masonry);rect(x+1,6,1,foot-6,'#ffffff44');rect(x+pilaster-3,0,3,foot,'#00000030');for(let y=15;y<foot;y+=22)rect(x,y,pilaster,.85,'#55585382')}
 rect(0,foot,w,h-foot,gradient(0,foot,0,h,'#87877f','#5a6062','#484e4d'));rect(0,foot+2,w,1,'#c7c1ad');rect(0,foot+8,w,1,'#40423f');
 grain(g,w,h,7,r)
}
