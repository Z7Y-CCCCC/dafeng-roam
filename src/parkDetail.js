// Schematic detail inside the established park footprints. Public references:
// the double arches / blue gate windows and lanterns at Xingfu East Street,
// the existing gallery. The painted panels are original illustrations.
import {T,mats,material,canvas,grain,seeded,box,beam,post,plane,atlas,nightPaint,TAU,PI} from './siteKit.js';
const calligraphy='KaiTi,STKaiti,"Microsoft YaHei",serif';
const palettes=[
 ['#eae4cb','#c1c2b6','#879c9d','#325551','#243f39','#ad4b32'],
 ['#e4dcc4','#cebf99','#b29569','#7a6b40','#464930','#d48643'],
 ['#53627a','#787b86','#445865','#323344','#242636','#f6dca5'],
 ['#efe1c1','#d1a377','#a17243','#65482e','#332825','#bf4f35'],
 ['#e5ddcc','#c1bbb3','#9d9c8a','#626957','#413a33','#c06741'],
 ['#e4edcc','#bbcca0','#7da17b','#427664','#25453a','#d08496'],
 ['#f0daca','#c6afa1','#8c796e','#642f26','#392c28','#e1954c']
];
function washes(g,w,h,title,j){
 const r=seeded(94847+j*51),[paper,mist,bank,paint,ink,sun]=palettes[j];
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const point=(x,y,w,h,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()};
 const line=(p,c,t=2)=>{g.beginPath();for(const [x,y]of p)g.lineTo(x,y);g.strokeStyle=c;g.lineWidth=t;g.stroke()};
 const shape=(p,c)=>{g.beginPath();for(const [x,y]of p)g.lineTo(x,y);g.fillStyle=c;g.fill()};
 const d=g.createLinearGradient(0,0,w*.22,h);d.addColorStop(0,paper);d.addColorStop(.46,mist);d.addColorStop(.72,paper);d.addColorStop(1,mist);
 rect(0,0,w,h,d);g.lineCap='round';
 point(234+j%3*86,71+j%3*21,j===2?42:27,j===2?42:27,sun);
 for(let n=0;n<3;n++){
  let p=[[0,241]];
  for(let i=-1;i<124;i++){let x=i*4.2;p.push([x,144+n*32-17*Math.sin(x*.028+j)-19*Math.sin(x*.009+1.71*n+j)-4.74*r()])}
  p.push([w,245]);shape(p,[mist,bank+'66',bank+'b3'][n])
 }
 for(let i=0;i<165;i++){
  const x=w*r(),y=244+r()*121;
  line([[x,y],[x+4+r()*66,y+1.3*r()]],i%2?paint+'72':paper+'a1',r()*2.81)
 }
 if(j<3){
  for(let b=0;b<1+j;b++){
   const X=293-b*82,Y=251+b*27;
   shape([[X-53,Y],[X-41,Y+11],[X+28,Y+11],[X+44,Y-2],[X+22,Y+3],[X-30,Y+3]],ink);
   if(j===0||j===2){line([[X-3,Y],[X-3,Y-115]],ink,3.3);shape([[X-7,Y-112],[X-7,Y-6],[X-63,Y-10]],paper);shape([[X+1,Y-93],[X+2,Y-6],[X+31,Y-9]],mist)}
   else{line([[X-39,Y-3],[X-24,Y-27],[X+10,Y-27],[X+32,Y-3]],ink,5.1);rect(X-26,Y-26,36,22,paint)}
   if(j===2){point(X+1,Y-8,5,7,'#ffdc8e');for(let n=0;n<7;n++)line([[X-11+r()*6,Y+18+n*5],[X+7+r()*13,Y+18+n*5]],'#ffe08eab',1.9)}
  }
 }
 if(j===3){
  for(let i=0;i<4;i++){
   const x=144-i*4,y=191+29*i;rect(x,y,221,33,ink);rect(x+12,y+2,194,25,paper);
   for(let n=0;n<5;n++)rect(x+14,y+3+n*4.1,184,.78,bank);
   rect(x+188,y,12,32,paint)
  }
  shape([[144,191],[210,127],[419,127],[365,191]],'#524028');shape([[238,172],[354,172],[376,144],[267,144]],paper);
  for(let i=0;i<7;i++)rect(136,189+13*i,4,3,paper)
 }
 if(j===4||j===6){
  for(let i=0;i<(j===4?5:1);i++){
   const x=j===6?271:135+i*76,y=j===6?211:231+13*(i%2),R=j===6?113:45+r()*15;
   rect(x-R*.68,y,R*1.36,R*.8,paper);for(let s of [-1,0,1])rect(x+R*.56*s-4,y,9,R*.804,paint);
   shape([[x-R,y-6],[x-R*.62,y-R*.15],[x,y-R*.57],[x+R*.61,y-R*.15],[x+R,y-6],[x+R*.69,y+5],[x-R*.7,y+5]],ink);
   rect(x-R*.83,y+R*.72,R*1.66,11,ink);
   if(j===6){rect(x-3,y-85,6,27,ink);for(let n=0;n<4;n++)rect(x-R*.7,y+R*.55+8*n,R*1.4,3.4,paint)}
  }
 }
 if(j===5)for(let j=0;j<21;j++){
  let x=56+411*r(),y=245+r()*110;
  line([[x,357],[x-4,y-27]],paint,2.2);point(x,y,r()*37+17,11+r()*16,j%2?paint:bank,.36*r()-.16);
  if(j%4===0)for(let i=-3;i<=3;i++)point(x-7+5*i,y-40-15*Math.cos(i*.5),7,18,i%2?'#ffc1b8':sun,i*.31)
 }
 for(let k=0;k<2;k++)for(let i=0;i<(j===1?44:23);i++){
  const x=k?w-13-r()*90:18+r()*66,y=167+128*r(),u=x+(r()-.47)*85;
  g.beginPath();g.strokeStyle=ink;g.lineWidth=1.2+r()*1.8;g.moveTo(x,h-13);g.quadraticCurveTo(x-5,y+45,u,y);g.stroke();
  point(u,y,2+r()*2.4,10+r()*12,paint,(u-x)*.022)
 }
 for(let i=0;i<7;i++){const x=117+r()*252,y=47+r()*84;line([[x-7,y-4],[x,y],[x+8,y-6]],ink,1.3)}
 g.fillStyle=j===2?'#fff6d8':ink;g.font='700 42px '+calligraphy;
 Array.from(title).forEach((a,i)=>g.fillText(a,61,55+i*43));rect(48,56+title.length*43,26,26,'#ac3928');rect(57,61+title.length*43,2,14,paper);
 g.strokeStyle=ink;g.lineWidth=3.1;g.strokeRect(12,12,w-24,h-24);grain(g,w,h,21,r)
}
export function naianArt(){
 if(mats.naianPrint)return;
 const m=atlas('naianPrint',[4,2,502,383],['水泊','芦汀','渔火','水浒传','故里','风荷','长亭'],washes);
 nightPaint(m,.437);m.emissiveMap=m.map;m.emissive.setRGB(.109,.094,.073);
 const stone=material('naianAshlar',canvas(512,512,(g,w,h)=>{
  const r=seeded(87411);
  g.fillStyle='#fffcef';g.fillRect(0,0,w,h);
  for(let j=0;j<12004;j++){
   g.fillStyle=['#94725c27','#967f675e','#64594b22','#ffffffd1'][j%4];
   const x=r()*w,y=r()*h;g.fillRect(x,y,1+r()*2.39,.54+r()*1.5)
  }
  for(let j=0;j<11;j++){
   g.strokeStyle='#907c6722';g.lineWidth=r()*1.7;g.beginPath();
   let y=r()*h;
   for(let i=0;i<=16;i++){y+=(r()-.43)*17;g.lineTo(i*w/16,y)}g.stroke()
  }
  grain(g,w,h,13,r)
 }),{side:T.DoubleSide});
 nightPaint(stone,.106);stone.color.setRGB(1.096,1.097,1.106);
 const dark=material('naianGlass',canvas(512,384,(g,w,h)=>{
  const r=seeded(71512),d=g.createLinearGradient(0,0,w*.2,h);
  for(let [s,c]of [[0,'#263940'],[.22,'#2a476a'],[.511,'#55769c'],[.57,'#425f83'],[.9,'#24324e'],[1,'#182d40']])d.addColorStop(s,c);
  g.fillStyle=d;g.fillRect(0,0,w,h);
  for(let i=0;i<30;i++){
   const x=w*r(),y=209+37*r();g.fillStyle='#102c3794';g.fillRect(x,y,27+r()*25,h-y)
  }
  for(let s=0;s<4;s++){
   g.fillStyle='#afdee91d';g.beginPath();g.moveTo(s*144,0);g.lineTo(s*144-78,h);g.lineTo(s*144-51,h);g.lineTo(s*144+27,0);g.fill()
  }
  grain(g,w,h,8,r)
 }),{shadow:false});
 nightPaint(dark,.565);dark.emissiveMap=dark.map;dark.emissive.setRGB(.14,.205,.216)
}
export function lampCrown(x,z,H){
 // Paired, drooping scrolls and a fluted lantern below the round globes.
 const c='#cfaa61',shade='#a38341';
 for(let i=0;i<6;i++){
  let a=i*TAU/6;
  const p=(u,h,b=0)=>[x+Math.sin(a)*u+b*Math.cos(a),H+h,z+Math.cos(a)*u-b*Math.sin(a)];
  const strip=t=>p(.142+t*.697,-.485-.211*t-.444*Math.sin(PI*t),.075*Math.sin(PI*t));
  for(let n=0;n<5;n++)beam(strip(n*.2),strip((n+1)*.2),.025,.027,c,'fine',5);
  beam(p(.091,-1.393),p(.191,-.459),.036,.039,shade,'fine',5)
 }
 post(x,z,H-1.33,.86,.147,'#f4dda1','litDecor',10);
 post(x,z,H-.506,.076,.229,'#dab964','solid',9);
 post(x,z,H-.446,.366,.087,c,'solid',8)
}
export function galleryTrim(x,z){
 for(let a of [-1,1]){
  let Z=z-1.27+a*4.767;
  for(let j=-3;j<=3;j++){
   let X=x+j*4.069;
   for(let d of [-1,1]){
    if(j===3&&d===1||j===-3&&d===-1)continue;
    beam([X,3.097,Z],[X+d*.883,3.842,Z],.054,.077,'#763e2d','solid',6)
   }
   box(X,3.891,Z,.642,.111,.483,'#e4b46a');box(X,3.765,Z,.476,.089,.419,'#7e3830')
  }
  for(let j=-2;j<=2;j++){
   const X=x+(j+.51)*4.069;
   if(a>0&&Math.abs(X)<.001)continue;
   for(let v=-4;v<=4;v++)box(X+v*.343,3.812,Z,.023,.234,.038,'#d8aa6a','fine')
  }
  box(x,4.15,Z,25.49,.116,.716,'#773a2b');
  box(x,4.197,Z+a*.678,26.117,.119,.155,'#835342')
 }
 const Z=z+3.851;
 box(x,3.676,Z,5.419,.978,.161,'#533324');box(x,3.676,Z+.084,5.321,.903,.045,'#e1bf7d');
 for(let j=-3;j<=3;j++){
  const X=x+j*3.451;
  for(let t of [-1,1])box(X,2.255+t*1.154,z-4.926,3.106,.029,.031,'#d0a968','fine');
  plane(X,.15,z-4.63,4.84,2.25,'#fff','lowAO')
 }
}

