// Original material studies. Lighting and perspective stay live: the painted
// layers describe surfaces and interior contents, not photographed buildings.
import {canvas,grain} from './gfx.js';
import {seeded,TAU} from './layout.js';
function kit(g){
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const ramp=(x,y,a,b,...stops)=>{
  let k=g.createLinearGradient(x,y,a,b);
  for(let i=0;i<stops.length;i++){
   const s=stops[i];k.addColorStop(typeof s==='string'?i/(stops.length-1):s[0],typeof s==='string'?s:s[1])
  }
  return k
 };
 const band=(x,y,w,h,...stops)=>R(x,y,w,h,ramp(x,y,x,y+h,...stops));
 const path=(points,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();points.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
 return {R,ramp,band,path}
}
// A window has a metal reveal, hopper light, sliding panes, and one of
// several ways to see into a shaded room. One atlas is shared by all floors.
function glazing(g,x,y,w,h,n,r,kind){
 const {band,R,ramp}=kit(g),open=kind===3||r()<.16,screen=r()<.38,fold=r()<.48;
 // Deep dark recessed architectural glass (#121c24-#263e4f) calibrated so linear
 // blue-green response still triggers night-light and Fresnel glass reflections.
 const c=['#1d3140','#223848','#192c3a','#243c4c','#1b2f3d','#213646'][~~(r()*6)];
 const mid=['#243d4f','#284254','#1f3545','#264052'][~~(r()*4)];
 const color=['#e5dac4','#c5cfc1','#ddd0c4','#d2d5d4','#95aba6','#b2c2c6'][~~(r()*6)];
 const trim=kind===2?'#b9b5aa':kind===4?'#4d555b':kind===1?'#53595e':kind===3?'#4b545a':'#5b6266';
 const hiTrim=kind===2?'#e2dfd6':'#cfd3ce';
 const k=w/n,dx=kind===5?.83:1;
 g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
 band(0,0,w,h,'#121c24',c,mid,'#162632');
 const shift=~~(r()*4);
 for(let j=0;j<n;j++){
  let a=j*k,cut=r()>.64,off=j===n-1||j===0;
  R(a,0,k,h,'rgba(7,12,16,'+(.06+.22*r())+')');
  // Subtle recessed room depth: dark interior cavity + occasional warm ambient bounce.
  if(cut){
   R(a+2,h*.24,k-4,h*.68,'rgba(12,20,26,.46)');
   if(r()<.45)band(a+4,h*.28,k-8,h*.52,'rgba(218,176,120,.11)','rgba(180,145,98,.03)','rgba(14,20,24,0)');
  }
  const t=.26*h;
  // Subtle interior ceiling line / blind rail
  if(r()<.48)R(a+4,.13*h,k*.78,1.2,'rgba(188,204,208,.28)');
  if((j+shift)%3===0||cut)R(a+2,h*.70,k-4,h*.30,'rgba(12,19,24,.66)');
  R(a,.67*h,k,h*.022,'rgba(165,190,198,.16)');
  // Interior furniture / desk silhouettes in shaded depth
  for(let q=0;q<4;q++){
   const A=a+(q+.06)*k/4,m=h*(.04+r()*.12);
   R(A,.84*h-m,k*(.11+r()*.09),m,r()>.68?'rgba(142,148,144,.22)':'rgba(10,17,23,.54)')
  }
  // Recessed curtains / sheer drapes inside glass
  if(off&&fold||r()<.20){
   const l=(.19+r()*.74)*k,b=j===0?a:a+k-l;
   g.save();g.globalAlpha=.24+r()*.26;R(b,t,l,h-t,color);
   for(let z=0;z<l;z+=Math.max(2.6,w/92)){
    const p=b+z,v=Math.max(2.6,w/92);
    R(p,t,v,h-t,ramp(p,t,p+v,t,'rgba(14,19,22,.56)','rgba(248,238,224,.28)','rgba(28,32,36,.12)'))
   }
   g.restore()
  }else if(screen&&r()<.68){
   const hh=(.22+.48*r())*h;
   R(a,t,k,hh,'rgba(142,154,158,.46)');
   for(let d=0;d<hh;d+=Math.max(2.6,h/38))R(a,t+d,k,.85,'rgba(14,21,26,.46)');
   R(a,t+hh,k,1.6,'rgba(196,200,192,.72)')
  }
  if(open&&j===shift%n){
   const sx=a+(j%2?.03:.20)*k,sw=k*(.54+r()*.20);
   band(sx,t,sw,h-t,'#0e151a','#162128','#0c1217');
   R(sx+sw*.07,t+h*.18,sw*.82,h*.34,'rgba(64,78,84,.28)');
   R(sx+sw*.07,t+h*.30,sw*.82,h*.024,'rgba(16,23,29,.72)');
   R(sx+sw*.08,h*.79,sw*.74,h*.10,'rgba(88,78,66,.46)');
   R(sx+sw,t,dx*2.4,h-t,trim);R(sx+sw+1.6,t,1.3,h-t,'#182024')
  }
  // Subtle diagonal glass specular reflection
  if(r()>.58)R(a+2,.03*h,k*.52,.22*h,'rgba(196,216,226,.11)');
  // Casement latch hardware
  if(r()>.76){
   let g0=h*.64;
   R(a+1.4,g0,2.5,h*.09,'#1f2629');R(a+2.0,g0,1.0,h*.075,'#aeb4ae')
  }
 }
 // Crisp inner window mullion frames & transoms
 const th=Math.max(2.1,w/(n*27));
 for(let j=0;j<=n;j++){
  let a=j*k-th*.5;
  R(a+.72*th,0,th*1.65,h,'rgba(8,13,17,.68)');
  R(a,0,th,h,trim);
  R(a,0,th*.30,h,hiTrim)
 }
 for(let ty of [0,h*.235,h-th]){
  R(0,ty+th*.65,w,th*1.15,'rgba(10,16,20,.65)');
  R(0,ty,w,th,trim);
  R(0,ty,w,th*.32,hiTrim)
 }
 // Strong recessed lintel overhang shadow + side jamb reveals inside glazing
 band(0,0,w,h*.30,'rgba(8,12,16,.76)','rgba(11,17,22,.28)','rgba(14,20,24,0)');
 R(0,0,Math.max(2.5,w*.022),h,'rgba(8,12,16,.44)');
 R(w-Math.max(2.5,w*.022),0,Math.max(2.5,w*.022),h,'rgba(8,12,16,.38)');
 R(0,h*.94,w,h*.06,'rgba(130,148,154,.24)');
 g.restore()
}
function acCage(g,X,Y,W,H,frameCol,slatCol){
 const {R,band}=kit(g);
 // Cast shadow on wall
 R(X+4,Y+4,W+1,H+1,'rgba(24,26,28,.44)');
 // Dark recessed mechanical enclosure
 R(X,Y,W,H,'#22292d');
 // Faint AC outdoor unit body & fan visible behind louver blades
 R(X+4,Y+4,W-8,H-7,'#cfd2cb');
 g.beginPath();g.arc(X+W*.36,Y+H*.52,Math.min(W,H)*.31,0,TAU);g.fillStyle='#3d4549';g.fill();
 R(X+W*.68,Y+H*.24,W*.20,H*.14,'#475359');
 // Crisp horizontal architectural louver slats (空调外机格栅)
 for(let sy=Y+3;sy<Y+H-2;sy+=3.4){
  R(X+2,sy,W-4,1.5,slatCol);
  R(X+2,sy+1.5,W-4,1.1,'rgba(16,20,24,.68)')
 }
 // Outer aluminum cage frame with top highlight
 R(X,Y,W,2.6,frameCol);R(X,Y+H-2.6,W,2.6,frameCol);
 R(X,Y,2.6,H,frameCol);R(X+W-2.6,Y,2.6,H,frameCol);
 R(X,Y,W,1.0,'rgba(236,238,232,.55)');
 band(X,Y+H,W,6,'rgba(20,22,24,.36)','rgba(20,22,24,0)')
}
function runoff(g,x,y,w,h,r,force=1){
 const {band}=kit(g);
 for(let j=0;j<10;j++){
  let a=x+w*(r()**2.6*(r()<.5?1:-1)+1)*.5;
  const length=(.17+r()*.83)*h;
  band(a,y,.46+w*.29*r(),length,'rgba(57,48,43,'+(.14*r()*force)+')','#39362e00')
 }
}
export function campusBays(){
 const r=seeded(1281237);
 return canvas(2048,1024,(g,w,h)=>{
  for(let i=0;i<16;i++){
   const x=i%4*512,y=~~(i/4)*256;
   g.save();g.translate(x,y);
   const {R,band}=kit(g);
   R(0,0,512,256,'#878c87');glazing(g,5,5,502,242,4,r,i%5?5:3);
   band(0,0,512,41,'#0a151b64','#181e2100');
   R(0,245,512,8,'#c8c7bc');R(0,248,512,6,'#93988f');
   R(4,225,503,3,'#2d3940ad');R(4,223,503,2,'#adbbb7');
   g.restore()
  }
  grain(g,w,h,7,r)
 })
}
function cladding(g,type,i,j,r){
 const {R,band}=kit(g),m=192;
 // Authentic modern Jiangsu county-city facade variety:
 // 0: warm terracotta ceramic-tile residential
 // 1: warm ochre/sandstone modern high-rise residential
 // 2: champagne-grey aluminum/stone glass tower curtain wall
 // 3: clean concrete/industrial civic bay
 // 4: clean cream stucco with warm stone pilasters & dark trim
 // 5: warm sandstone gable/end wall with dark slate floor accents
 const facade=['#dfcab5','#e2d2bc','#42525b','#d4d8d5','#ece5d8','#e3d9c8'][type];
 R(0,0,m,m,facade);
 const tile=type===0||type===5;
 if(tile){
  const s=type===0?16:24;
  for(let k=0;k<m;k+=s){
   R(k,0,.95,m,'rgba(72,54,44,.18)');
   for(let y=0;y<m;y+=s*.5){
    const rv=r();
    if(type===0&&rv<.34)R(k+1,y+1,s-1,s*.5-1,rv<.16?'rgba(176,102,72,.14)':'rgba(148,108,82,.10)');
    else if(rv<.24)R(k+1,y+1,s-1,s*.5-1,'rgba(72,66,56,'+(.045*r())+')')
   }
  }
  for(let y=0;y<m;y+=s*.5)R(0,y,m,.82,'rgba(68,52,42,.16)')
 }else if(type===1){
  // Warm ochre/sandstone stone-coat architectural panels with crisp reveal joints
  for(let y=0;y<m;y+=48){R(0,y,m,1.4,'rgba(82,66,48,.22)');R(0,y+1.4,m,.8,'rgba(255,248,236,.38)')}
  for(let k=0;k<m;k+=64)R(k,0,1.2,m,'rgba(78,64,48,.16)');
  R(0,0,m,192,'rgba(196,158,108,.07)')
 }else if(type===4){
  // Clean cream stucco with subtle fine plaster variation
  for(let y=0;y<m;y+=64)R(0,y,m,1.1,'rgba(88,78,66,.15)')
 }
 if(type!==2){
  // Floor-slab horizontal belt shadow + architectural stringcourse highlight
  band(0,0,m,12,'rgba(62,54,46,.24)','rgba(72,62,52,0)');
  R(0,0,m,2.0,'rgba(56,50,44,.26)');
  R(0,2.2,m,1.1,'rgba(252,249,242,.72)')
 }
 if(type===2){
  // Champagne-grey aluminum & deep reflective glass curtain wall
  glazing(g,0,0,192,158,2,r,type);
  R(0,157,m,35,'#3c474f');
  R(0,157,m,4,'#252e34');
  band(0,161,m,24,'#4a565e','#343f46');
  R(0,185,m,7,'#b8b2a4');R(0,185,m,1.8,'#e5e0d4');
  // Champagne aluminum vertical fin mullions
  R(0,0,4.5,m,'#c4beb0');R(0,0,1.5,m,'#ede9de');R(4.5,0,2,m,'rgba(16,22,28,.45)');
  R(94,0,3.2,m,'#b6b0a3');R(94,0,1.1,m,'#e2ded2');
  return
 }
 if(type===5){
  // Dark slate podium/floor band accents on gable walls
  if(j===5){R(0,148,m,44,'#474e53');R(0,146,m,3,'#9da19e');R(0,149,m,2,'#262c30')}
  if(i===0||i===5){R(i===5?174:0,0,18,m,'rgba(78,68,58,.14)');return}
  if(i!==1&&i!==4)return;
  if(j%2===0)R(0,0,m,6,'#52585c');
 }
 const x=type===3?11:type===1?9:type===5?64:type===4?38:28,
  y=type===3?26:type===1?20:type===4?28:28,w=192-x*2,h=type===3?48:type===1?126:type===5?84:type===4?94:102;
 // Strong lintel brow shadow + recessed architectural window reveal
 band(x-6,y-8,w+12,8,'rgba(36,30,26,.42)','rgba(36,30,26,0)');
 R(x-6,y-5,w+12,h+11,'#6d665e');
 R(x-4,y-3,w+8,h+7,'#d0cbc0');
 R(x-2.5,y-2.5,w+5,h+5,'#1d2327');
 glazing(g,x,y,w,h,type===5?2:type===1||type===3?4:3,r,type);
 // Projecting stone sill + stronger drop shadow underneath
 band(x-6,y+h+5,w+14,17,'rgba(24,22,20,.64)','rgba(32,28,24,.18)','rgba(42,36,30,0)');
 R(x-6,y+h+2,w+12,4.0,'#ebe6dc');
 R(x-6,y+h+6,w+12,2.0,'#8d887e');
 for(let a of [x-5,x+w-8])runoff(g,a,y+h+8,16,44,r,1.15);
 if(type===1){
  if(i!==2&&i!==3){
   // Modern high-rise tinted glass balcony balustrade & dark bronze mullions
   R(0,128,192,48,'rgba(24,38,48,.58)');
   for(let k=0;k<16;k++){
    R(k*12,128,1.8,46,'#2d363c');R(k*12+.7,128,.7,46,'#8d989d')
   }
   R(0,127,192,3.4,'#2b3338');R(0,126,192,1.3,'#b6b8b2');
   R(0,174,192,12,'#cfc5b3');R(0,174,192,2.8,'#f3efe6');R(0,186,192,6,'#7e7970')
  }else{
   // Integrated vertical AC equipment louver cage bay on high-rise flanks
   acCage(g,12,134,54,36,'#5b554c','#7c766b');
   R(0,172,192,20,'rgba(98,90,78,.28)');R(0,169,192,3,'#635d53')
  }
 }else if(type===3){
  for(let yy=86;yy<m;yy+=10)R(0,yy,m,1.8,'#686e721e');
  for(let xx=3;xx<m;xx+=16)R(xx,78,2,m-78,'#50586138')
 }else if(type===4){
  // Warm sandstone/bronze pilaster band & dark slate horizontal stringcourse
  R(0,0,8,192,'rgba(94,76,58,.24)');R(6,0,2.2,192,'#f7f3ea');
  R(184,0,8,192,'rgba(82,68,54,.18)');
  R(0,170,192,9,'#5c5852');R(0,170,192,2,'#d8d1c2');
  band(0,179,192,10,'rgba(24,22,20,.36)','rgba(24,22,20,0)')
 }
 // Crisp AC outdoor unit louver cages (空调外机格栅) on residential bays
 if((type===0||type===4)&&r()<.68){
  const X=r()<.52?16:124,Y=144;
  acCage(g,X,Y,52,32,type===4?'#545b60':'#685a50',type===4?'#8f979a':'#a6988c')
 }
}
export function cityWall(type){
 const r=seeded(583612+type*2521);
 return canvas(1152,1152,(g,w,h)=>{
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   g.save();g.translate(i*192,j*192);g.beginPath();g.rect(0,0,192,192);g.clip();
   cladding(g,type,i,j,r);g.restore()
  }
  grain(g,w,h,type===2?5:10,r)
 })
}

