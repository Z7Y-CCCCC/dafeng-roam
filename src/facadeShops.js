// Unidentified street elevations. These variations describe construction only.
// No business names, logos, menus, merchandise, price cards or business-type hints.
// Named fronts are a separate opt-in layer, keyed to one surveyed side of one roof.
import {seeded} from './layout.js';
import {grain} from './gfx.js';
export function shopPicture(g,w,h,_,i){
 const r=seeded(218732+i*239);
 const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
 const gradient=(x,y,X,Y,...v)=>{const a=g.createLinearGradient(x,y,X,Y);v.forEach((c,k)=>a.addColorStop(k/(v.length-1),c));return a};
 // Tasteful Jiangsu commercial streetfront fascia schemes (no business names/logos):
 // deep burgundy, coastal navy, jade teal, warm walnut timber, cream backlit box,
 // matte charcoal/oak, terracotta ochre, deep pine slate.
 const fascias=[
  {bg:'#6d2329',hi:'#822d34',lo:'#4e171b',border:'#d9b980',accent:'#e8d3a8',timber:false,lit:false},
  {bg:'#1e364d',hi:'#284764',lo:'#142536',border:'#d9d7ce',accent:'#9cb8cc',timber:false,lit:false},
  {bg:'#1e544f',hi:'#286a64',lo:'#143b37',border:'#ebe2cf',accent:'#cfa96e',timber:false,lit:false},
  {bg:'#603e29',hi:'#774e34',lo:'#432a1b',border:'#2d3337',accent:'#c9a273',timber:true,lit:false},
  {bg:'#f1e9d7',hi:'#faf5e8',lo:'#dfd5be',border:'#2c3338',accent:'#946d46',timber:false,lit:true},
  {bg:'#2a3137',hi:'#3a434a',lo:'#1c2227',border:'#d4b37a',accent:'#92643d',timber:false,lit:false},
  {bg:'#924632',hi:'#ab563e',lo:'#6c3122',border:'#efe6d6',accent:'#e2c28d',timber:false,lit:false},
  {bg:'#274139',hi:'#34554b',lo:'#1a2c27',border:'#dcd6c6',accent:'#c4a46d',timber:false,lit:false}
 ];
 const scheme=fascias[i%fascias.length];
 const masonry=['#4c5154','#5e5a54','#454c50','#726b61','#3e4548','#6a665f','#53585a','#7a7165'][i%8];
 const metal=['#31383c','#3a3836','#2b343b','#423b35','#252d30','#4c5256'][i%6];
 const edge=['#d2cfc6','#b8b4aa','#c5c9c4','#c9b594'][i%4];
 const pilaster=i%4===1?22:13,head=i%5===1?50:58,foot=177;
 rect(0,0,w,h,masonry);
 // Deep architectural storefront display glass (tuned for live Fresnel reflections)
 rect(pilaster,head,w-pilaster*2,foot-head,gradient(0,head,0,foot,'#172731','#233946','#1b2d36','#101a1e'));
 // Warm amber interior ambient glow behind the glass (dimmed on fully shuttered bays)
 const closedAll=i%13===7;
 if(!closedAll){
  const glowA=.20+r()*.18;
  rect(pilaster+4,head+26,w-pilaster*2-8,foot-head-28,gradient(0,head+26,0,foot,'rgba(248,194,108,'+glowA+')','rgba(224,152,72,'+(glowA*.55)+')','rgba(64,42,24,.12)'));
  // Subtle recessed interior ceiling downlights & warm back-wall depth
  const lights=i%3===1?5:4;
  for(let k=0;k<lights;k++){
   const lx=pilaster+(k+.5)*(w-pilaster*2)/lights;
   const pool=g.createRadialGradient(lx,head+30,3,lx,head+56,56);
   pool.addColorStop(0,'rgba(255,222,154,.44)');
   pool.addColorStop(.5,'rgba(232,164,84,.16)');
   pool.addColorStop(1,'rgba(220,140,60,0)');
   rect(lx-60,head+22,120,96,pool);
   rect(lx-9,head+27,18,3,'rgba(255,236,188,.68)')
  }
  // Faint interior counter / shelving silhouette inside warm amber depth
  rect(pilaster+10,foot-38,w-pilaster*2-20,38,'rgba(26,24,22,.34)');
  for(let sx=pilaster+24;sx<w-pilaster-28;sx+=66)rect(sx,head+58,42,42,'rgba(44,36,28,.24)')
 }
 // Subtle reflected opposite eaves & street trees across storefront glass
 for(let j=0;j<8;j++){
  const x=j*68-24,top=86+r()*32;
  rect(x,top,58,82,'rgba(22,36,44,.42)');rect(x-1,top,59,2.5,'rgba(28,42,48,.48)');
  for(let k=0;k<4;k++)rect(x+5+k*12,top+7,6,14,'rgba(116,144,154,.24)')
 }
 for(let j=0;j<4;j++){
  const x=r()*w,wide=12+r()*36,top=90+r()*30;
  for(let m=0;m<10;m++){
   g.beginPath();g.ellipse(x+(r()-.5)*wide*2,top+(r()-.5)*24,7+r()*18,5+r()*10,0,0,Math.PI*2);
   g.fillStyle=r()<.5?'rgba(20,42,38,.30)':'rgba(32,58,52,.22)';g.fill()
  }
 }
 // Diagonal glass reflection sheen bands
 for(let x=18;x<w;x+=68)rect(x,head+2,20+r()*20,foot-head-4,gradient(x,0,x+48,0,'rgba(186,214,226,.14)','rgba(204,220,224,0)'));
 const n=i%3===1?8:6,bay=(w-2*pilaster)/n;
 const doorL=n/2-1,doorR=n/2;
 for(let k=0;k<n;k++){
  const x=pilaster+bay*k;
  const isDoor=!closedAll&&(k===doorL||k===doorR);
  // Semi-rolled or closed corrugated metal shutters on selected bays
  const fullShutter=closedAll||(i%5===0&&k<doorL)||(i%7===3&&k>doorR);
  const halfShutter=!fullShutter&&!isDoor&&(i%4===2&&k===0||i%6===4&&k===n-1);
  if(fullShutter||halfShutter){
   const y0=head+3,y1=halfShutter?head+Math.round((foot-head)*(.42+r()*.22)):foot;
   rect(x,y0,bay+1,y1-y0,gradient(x,0,x+bay,0,'#636a6c','#959994','#7b807d'));
   for(let Y=y0;Y<y1-3;Y+=3.2){
    rect(x,Y,bay+1,1.0,'rgba(44,50,52,.58)');
    rect(x,Y+1.1,bay+1,.8,'rgba(244,242,232,.42)')
   }
   // Heavy bottom shutter lock rail + drop shadow on lower glass
   rect(x,y1-4,bay+1,4,'#404648');
   rect(x,y1-4,bay+1,1,'#c9ccc6');
   if(halfShutter)rect(x,y1,bay+1,11,gradient(0,y1,0,y1+11,'rgba(12,16,18,.58)','rgba(12,16,18,0)'))
  }else if(isDoor){
   // Glass double doors with stronger warm amber interior glow & brushed kickplate
   rect(x+2,head+28,bay-4,foot-head-30,gradient(0,head+28,0,foot,'rgba(255,204,120,.30)','rgba(232,164,80,.18)','rgba(110,72,38,.12)'));
   rect(x+1,foot-15,bay-2,15,gradient(0,foot-15,0,foot,'#7f8588','#495054'));
   rect(x+1,foot-15,bay-2,1.2,'#cfd3ce');
   // Inner door stile frame
   rect(x+2,head+28,2.2,foot-head-28,metal);
   rect(x+bay-4.2,head+28,2.2,foot-head-28,metal)
  }else if(r()>.56){
   // Partial upper interior blind
   const H=14+r()*46;
   rect(x,head+28,bay,H,'rgba(224,218,204,.62)');
   for(let y=head+28;y<head+28+H;y+=2.6)rect(x,y,bay,.6,'rgba(52,60,58,.36)')
  }
 }
 // Crisp vertical mullions & transom bar
 for(let k=0;k<=n;k++){
  const x=pilaster+bay*k;
  rect(x-2.2,head,4.4,foot-head,metal);
  rect(x-1.2,head,.9,foot-head,edge)
 }
 rect(pilaster,head+25,w-pilaster*2,3.8,metal);
 rect(pilaster,head+25,w-pilaster*2,.9,edge);
 // Sleek double-door push/pull handles
 if(!closedAll)for(let k of [-1,1]){
  rect(w/2+k*8-1,114,3.4,26,'#1c2326');
  rect(w/2+k*8,114,1.8,24,scheme.border);
  rect(w/2+k*8-1,114,3.4,2,edge);
  rect(w/2+k*8-1,138,3.4,2,edge)
 }
 // Color-blocked commercial fascia band (y = 0..head)
 rect(0,0,w,head,gradient(0,0,0,head,scheme.hi,scheme.bg,scheme.lo));
 if(scheme.timber){
  // Vertical fluted warm walnut timber slats
  for(let sx=pilaster;sx<w-pilaster;sx+=6){
   rect(sx,3,2.0,head-8,'rgba(28,16,8,.42)');
   rect(sx+2.2,3,1.2,head-8,'rgba(222,178,132,.18)')
  }
 }else{
  // Crisp architectural composite panel seams
  for(let sx=pilaster;sx<w-pilaster;sx+=64*(i%2+1))rect(sx,4,1.2,head-9,'rgba(18,22,26,.28)')
 }
 // Recessed architectural signboard frame / backlit box border (no text/logos)
 const bx=pilaster+8,bw=w-pilaster*2-16,by=7,bh=head-15;
 if(scheme.lit){
  rect(bx-2,by-2,bw+4,bh+4,scheme.border);
  rect(bx,by,bw,bh,gradient(0,by,0,by+bh,'#fbf6ea','#f2e9d6','#e3d7bd'));
  rect(bx+4,by+4,bw-8,bh-8,'rgba(164,132,90,.12)');
  rect(bx+4,by+bh-6,bw-8,1.5,scheme.accent)
 }else{
  // Subtle recessed architectural trim border & corner accent bar
  rect(bx,by,bw,1.6,scheme.border);
  rect(bx,by+bh-1.6,bw,1.6,scheme.border);
  rect(bx,by,1.6,bh,scheme.border);
  rect(bx+bw-1.6,by,1.6,bh,scheme.border);
  // Tasteful geometric accent panel bar (pure architectural molding)
  if(i%3===0){
   rect(bx+10,by+bh*.5-1.5,bw*.18,3,scheme.accent);
   rect(bx+bw-10-bw*.18,by+bh*.5-1.5,bw*.18,3,scheme.accent)
  }else if(i%3===1){
   rect(bx+6,by+5,5,bh-10,scheme.accent);
   rect(bx+bw-11,by+5,5,bh-10,scheme.accent)
  }
 }
 // Top fascia drip cap & sleek bottom canopy fascia rail with strong underside shadow
 rect(0,0,w,3.2,'#262c30');rect(0,3.2,w,1.1,'rgba(245,244,238,.45)');
 rect(0,head-5.5,w,5.5,metal);rect(0,head-6.5,w,1.3,edge);
 rect(0,head,w,16,gradient(0,head,0,head+16,'rgba(10,14,17,.74)','rgba(18,24,26,.18)','rgba(20,24,26,0)'));
 // Side stone pilasters with ashlar joint rhythm
 for(let x of [0,w-pilaster]){
  rect(x,0,pilaster,foot,masonry);
  rect(x+1,4,1.2,foot-4,'rgba(255,255,250,.22)');
  rect(x+pilaster-3,0,3,foot,'rgba(0,0,0,.32)');
  for(let y=16;y<foot;y+=21)rect(x,y,pilaster,1.0,'rgba(24,26,28,.42)')
 }
 // Dark honed granite/basalt base plinth (y = foot..h)
 rect(0,foot,w,h-foot,gradient(0,foot,0,h,'#394044','#252b2e','#181c1f'));
 rect(0,foot,w,1.8,'#9ea4a5');
 rect(0,foot+2,w,1.0,'#1b2023');
 for(let sx=0;sx<w;sx+=48)rect(sx,foot+2,1.1,h-foot-2,'rgba(14,16,18,.55)');
 grain(g,w,h,6,r)
}
