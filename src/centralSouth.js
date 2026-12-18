// Health East, Daxin mouth to Junzheng. Geometry, typography and materials
// drawn locally; no map bitmap, photo, contact information or faces shipped.
import {PI,TAU,seeded,slope} from './layout.js';
import {mats,canvas,material,grain,box,post,quad,plane,face,beam,ring,oval} from './gfx.js';
import {livingTree} from './foliage.js';
import {register} from './town.js';
import {planar,scooter} from './streetLife.js';
import {customFronts} from './civicPlaces.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {linkBox} from './centralLinksPlan.js';
import {csFaces,csAxis,csMove,csRails,centralSouthBlocks} from './centralSouthPlan.js';
import {returnWall,initReturnWalk} from './centralReturn.js';
const both=[-1,1],W='#fff',cream='#e6e1d4',ink='#262d32',rim='#656971',copper='#62483c',wine='#7d2823',tin='#b8b7ae',jade='#205741';
const ctx=o=>planar(o.x,o.z,-o.a);
function pad(o,u,v,w,d,y,col,m='base',t=0){
 const q=csMove(o,u,v);plane(q.x,y,q.z,w,d,col,m,t,q.a)
}
const portalColors=['#4787b2','#d66438','#709576','#c18e57','#c3a552','#a5a395','#bc4549','#746e89'];
export function paint(){
 if(mats.csStucco)return;
 const R=seeded(258391);
 const swatch=(name,w,h,cb)=>material(name,canvas(w,h,(g,w,h)=>{
  const r=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const grad=(x,y,X,Y,...c)=>{const k=g.createLinearGradient(x,y,X,Y);c.forEach((s,i)=>k.addColorStop(i/(c.length-1),s));return k};
  cb(r,grad,g,w,h);grain(g,w,h,9,R)
 },true));
 for(const [name,n,m]of [['csStucco',4,6],['csPorcelain',16,28],['csMetal',15,3]]){
  swatch(name,268,268,(r,G,g,w,h)=>{
   r(0,0,w,h,'#989899');
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const X=w/n,Y=h/m,x=i*X,y=j*Y,q=221+~~(R()*24);
    r(x+.57,y+.57,X-1.13,Y-.998,'rgb('+q+','+(q-1)+','+(q-3)+')');
    r(x+.57,y+.57,X-1,.955,'#ffffffe8');
    r(x+.81,y+Y-1.25,X-1.3,.76,'#5e4e4258');
    if(R()>.38)r(x+.7,y+.52,X*.58,Y*.56,G(x,y,x,y+Y*.56,'#69594c12','#53515f00'))
   }
   for(let i=0;i<83;i++)r(w*R(),R()*h,.44+R()*2,2+33*R(),'#55412d0c')
  })
 }
 swatch('csWood',235,158,(r,G,g,w,h)=>{
  r(0,0,w,h,G(0,0,w,0,'#4c3e3c','#987461','#563e37','#705041'));
  for(let i=0;i<108;i++)r(R()*w,0,R()*2.51,h,R()>.43?'#221a2015':'#fad9b018');
  for(let i=0;i<8;i++){r(i*w/8,0,2,h,'#251b1c89');r(i*w/8+2,0,.71,h,'#edc79b9a')}
 });
 swatch('csBrick',253,128,(r,G,g,w,h)=>{
  r(0,0,w,h,'#77635b');
  for(let j=0;j<7;j++)for(let i=-1;i<7;i++){
   const x=i*w/7+(j%2)*w/14,y=h*j/7;
   r(x+.6,y+.74,w/7-1.25,h/7-1.18,['#b6745b','#b07868','#a07058','#cca888','#b6947a'][~~(R()*5)]);
   r(x+.7,y+1,w/7-1.4,.874,'#efd8c677')
  }
 });
 swatch('csShutter',198,272,(r,G,g,w,h)=>{
  r(0,0,w,h,G(0,0,0,h,'#5a5553','#a9a8a4','#c2beb6','#878783'));
  for(let y=0;y<h;y+=7.18){r(0,y,w,1.47,'#2e2d3061');r(0,y+1.7,w,1.23,'#ffffdd93')}
  for(let x of [2,w-6])r(x,0,3.3,h,'#3b353692');
  for(let j=0;j<72;j++)r(w*R(),R()*h,1+R(),2+R()*57,'#7e59400d')
 });
 swatch('csFan',141,94,(r,G,g,w,h)=>{
  r(0,0,w,h,'#d6d0c4');r(6,4,87,86,'#b1b0ab');r(103,9,30,10,'#717e87');r(104,80,26,4,'#868983');
  g.fillStyle='#4a5052';g.beginPath();g.arc(49,47,38,0,TAU);g.fill();
  for(let k=0;k<5;k++){g.save();g.translate(49,47);g.rotate(k*TAU/5+.23);g.beginPath();g.ellipse(19,1,16,8,.68,0,TAU);g.fillStyle='#778086';g.fill();g.restore()}
  for(let i=3;i<39;i+=3){g.beginPath();g.arc(49,47,i,0,TAU);g.strokeStyle='#d8d8d2';g.lineWidth=1.01;g.stroke()}
 });
 const labels=['大新南路','健康东路','军政巷','医院','SpiderKing 蜘蛛王','Fast Fish 快鱼','非机动车','P','健康路营业厅','入口','2F','温馨家园时尚餐厅','DFRCB','禁止停车','健桥大药房'];
 nightPaint(atlas('csSmall',[4,4,356,93],labels,(g,w,h,t,i)=>{
  const p=i===4?'#474755':i===5?'#237fac':i===11?'#a13029':i===12?'#493831':i===14?'#176765':i===0||i===2?'#23624c':'#225797';
  g.fillStyle=p;g.fillRect(0,0,w,h);g.fillStyle=i===12?'#aec3f2':'#faf6e9';
  if(i<4||i===7||i===13){g.strokeStyle='#e5efea';g.lineWidth=2.6;g.strokeRect(5.3,5.4,w-10.6,h-10.8)}
  g.font='bold '+(i===7?77:i===12?53:50)+'px '+F;g.fillText(t,w*.5,h*.53,w*.89)
 }),.58);
 // Glazing is not a sticker: shelves below, lamps on the soffit and
 // reflected street silhouettes are painted at different contrasts.
 nightPaint(atlas('csShop',[4,3,298,235],Array.from({length:12},(_,k)=>k),(g,w,h,_,i)=>{
  const r=(x,y,W,H,f)=>{g.fillStyle=f;g.fillRect(x,y,W,H)};
  const grad=(...c)=>{const k=g.createLinearGradient(0,0,0,h);c.forEach((s,j)=>k.addColorStop(j/(c.length-1),s));return k};
  r(0,0,w,h,grad(i>6?'#47484a':'#625f55','#2e3840','#303737','#4b4b44'));
  const c=portalColors[i%8];
  for(let k=0;k<3;k++){
   const y=14+26*k;
   r(18+R()*20,y,w-74-R()*34,2.9,'#ecdcb599');
   r(52+R()*66,y+2,42+R()*47,1,'#fff4dc')
  }
  if(i===5){
   for(let j=0;j<3;j++){
    const y=97+j*29;r(4,y+1,w-8,4,'#685e53');r(5,y+1,w-9,1.313,'#e4c68e');
    for(let k=0;k<5;k++){
     const x=13+k*56;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y-16);g.lineTo(x+14,y-11);g.lineTo(x+21,y-14);
     g.quadraticCurveTo(x+25,y-8,x+38,y-7);g.quadraticCurveTo(x+47,y-5,x+44,y);
     g.fillStyle=['#beae94','#61342b','#24282a','#834937','#a1a293'][~~(R()*5)];g.fill();
     r(x,y-1,43,1.9,'#d4cbc1');r(x+17,y-8,11,1.3,'#d9d5c0')
    }
   }
  }else if(i===1){
   for(let k=0;k<4;k++){
    const x=14+k*69;r(x,62,60,82,'#293a45');r(x+2,64,56,78,['#718699','#737c98','#625779','#456e7b'][k]);
    r(x+16,79,28,49,'#273238');r(x+18,81,24,43,'#8ca0b0');r(x+19,82,22,8,'#d3c6b9');
    r(x+10,136,34,2,'#eee3d6');r(x+43,132,11,3,'#9a594a')
   }
   r(8,155,274,6,'#ddcfb2');r(12,144,12,11,'#4d5962');r(129,144,17,10,'#b5c4ca')
  }else if(i===0){
   for(let j=0;j<3;j++)for(let k=0;k<5;k++){
    const x=28+k*57,y=89+j*27;g.lineWidth=2;g.strokeStyle=k%3===0?'#b7ab96':'#677d87';
    for(let s of both){g.beginPath();g.ellipse(x+s*9,y,8.3,6.1,0,0,TAU);g.stroke()}
    r(x-2,y-1,4,2,'#bbb5ad');r(x-21,y+10,42,2.3,'#c6b194')
   }
  }else if(i===4){
   for(let k=0;k<22;k++){const x=9+12.7*k,h=35+24*R();r(x,103,13,h,portalColors[~~(R()*8)]);r(x+1,102,2,h,'#16151745')}
   r(0,99,w,4,'#9c876f')
  }else if(i<7){
   for(let k=0;k<3;k++){let y=109+k*26;
    for(let x=9;x<w-7;x+=8+R()*6){let h=6+R()*15;r(x,y-h,5+R()*5,h,i<2?'#bfcacf':portalColors[~~(R()*8)]);r(x+.42,y-h+1,4,1.62,'#efe6d9bd')}
    r(4,y,w-8,3.81,'#997957');r(6,y,w-10,1.39,'#dac6a9')
   }
  }else{r(47,71,81,46,'#292e31');r(49,73,77,42,i===9?'#815f50':'#525f67');r(151,70,38,91,'#343736')}
  r(7,170,268,38,'#827969');r(7,168,268,6,'#cfb890');r(24,176,198,29,c+'77');r(60,121,49,35,'#21272a');r(66,126,37,23,'#535c61');
  for(let j=0;j<11;j++){
   let x=j*29,y=38+R()*44;r(x,y,29,h-y,'#91aec326');
   for(let k=0;k<4;k++)r(x+5,y+9+k*25,17,11,'#1f253024')
  }
  g.fillStyle='#bedbfa18';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,59);g.lineTo(0,161);g.fill();
  r(0,0,w,h,grad('#170f163d','#76a2be08','#20273127'));grain(g,w,h,8,R)
 }),.486);
 nightPaint(atlas('csPane',[4,2,195,162],[0,1,2,3,4,5,6,7],(g,w,h,t,i)=>{
  const r=(x,y,W,H,f)=>{g.fillStyle=f;g.fillRect(x,y,W,H)};
  const c=g.createLinearGradient(0,0,w*.16,h);c.addColorStop(0,i===3?'#acc3c5':'#7a94a0');c.addColorStop(1,i===6?'#4d4f4c':'#38484e');r(0,0,w,h,c);
  for(let j=0;j<9;j++){const y=43+R()*49,x=23*j;r(x,y,23,160-y,'#425b65a3');for(let k=0;k<3;k++)r(x+3,y+13+k*20,16,10,'#373b4a68')}
  if(i!==3&&i!==4)for(let s of [0,1]){let a=s?16+R()*74:21+R()*38;for(let j=0;j<a;j+=5.42)r(s?w-j-5:j,18,5.42,h-18,j%3>1.4?'#d6cab963':'#a9a59166')}
  if(i===1||i===6)for(let y=17;y<h;y+=6.3)r(0,y,w,3.35,'#aeb1a99a');
  r(0,0,w,8,'#25272b');r(0,8,w,2,'#bbb8ab');r(0,0,5,h,'#48494a');r(w-5,0,5,h,'#48494a');r(0,h-7,w,7,'#2a3032');r(w*.52,0,5.7,h,'#333b3f');r(w*.52+1,0,1,h,'#d3cdc2');r(0,h*.28,w,3.28,'#363a3c');
  if(i===5)for(let x=7;x<w;x+=13.4)r(x,0,2,h,'#777574');
  grain(g,w,h,7,R)
 }),.245);
 swatch('csLeaves',256,80,(r,G,g,w,h)=>{
  r(0,0,w,h,'#392e27');
  for(let i=0;i<39;i++){
   const x=9+R()*(w-18),y=R()*(h-8)+4,a=7+R()*14,t=R()>.57;
   for(let k=0;k<9;k++){
    const b=k/8*TAU+R()*.25,q=(k%2?.73:1)*a;
    g.beginPath();g.ellipse(x+Math.cos(b)*q*.409,y+Math.sin(b)*q*.409,q*.6,q*.39,b,0,TAU);
    g.fillStyle=t?(k%2?'#7c4055':'#5c3045'):(k%2?'#536341':'#40533a');g.fill();g.lineWidth=.79;g.strokeStyle=t?'#c48895':'#94a276';g.stroke()
   }
  }
 });
 swatch('csSlats',320,144,(r,G,g,w,h)=>{
  r(0,0,w,h,'#8c766b');
  for(let j=0;j<6;j++){
   const y=j*24;r(0,y,w,22.4,G(0,y,0,y+23,'#fff4e8','#dfc9b7','#ead7c6','#d6b8a7'));
   r(0,y+19.8,w,1,'#a37b623d')
  }
  for(let i=0;i<83;i++)r(R()*w,h*R(),R()*19+1,.625,R()>.53?'#8b694f3c':'#fffcf559')
 });

 swatch('csNotice',338,175,(r,G,g,w,h)=>{
  r(0,0,w,h,'#ded4bb');r(7,7,w-14,h-14,'#8f261d');
  for(let i=0;i<5;i++){const x=15+i*62;r(x,24,56,130,'#d2bb7c');r(x+4,32,48,42,'#ede1c6');for(let j=0;j<10;j++)r(x+6,83+j*6,39-R()*11,2.8,'#a87f53')}
 });
 swatch('csWash',338,175,(r,G,g,w,h)=>{
  r(0,0,w,h,'#f0e5d0');r(9,8,w-18,h-16,'#ebe8d8');g.strokeStyle='#4d4239';g.lineWidth=3;
  for(let i=0;i<9;i++){const x=37+i*28,y=149-i*9+R()*14;
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+32,y-32,x+39,y-14);g.stroke();
   for(let k=0;k<6;k++){g.fillStyle=k<3?'#a73124':'#ad5342';g.beginPath();g.ellipse(x+27+R()*28,y-14-R()*33,6.6,3.6,R()*2.6,0,TAU);g.fill()}}
 });
}
function fan(q,x,y,v=.264){
 q.B(x,y,v,.814,.552,.414,'#aaa89c','fine',true);q.F(x,y,v+.212,.76,.487,W,'csFan');
 for(const s of both)q.B(x+s*.282,y-.31,v,.05,.053,.522,'#77726d')
}
function threshold(q,x,w,n=1){
 for(let j=0;j<n;j++)q.B(x,.084+.107*j,.49-.11*j,w,.124,.991-.22*j,j%2?'#aaa398':'#928c83');
}
function panelFrame(q,x,y,v,w,h,col=cream){
 q.B(x,y,v,w,h,.193,col,'fine',true);
 q.B(x,y-h/2-.047,v+.059,w+.013,.069,.193,'#554731','fine',true)
}
// Local tangent runs east on the north bank, west on the south bank.
// Each interval is an observed opening or an unnamed, closed span.
const lower={
 plaza:[[2727,2744.25,7,'#664136'],[2744.25,2751.42,0,'#703731'],[2751.42,2765.39,4,'#d6cdbe'],[2765.39,2772.06,8,'#242326'],[2772.06,2777,9,'#8a3628']],
 phone:[[2723.5,2726.71,-1,'#1b79aa'],[2726.71,2735.21,1,'#e0ddd7'],[2735.21,2750.18,1,'#265087'],[2750.18,2754.61,1,'#215490'],[2754.61,2756.05,7,'#23508a'],[2756.05,2762.5,0,wine]],
 fast:[[2719.64,2723.48,4,'#187d9b']],king:[[2662.39,2671.17,-1,'#39574c'],[2671.17,2676.43,7,'#28282d'],[2676.43,2684.45,6,'#373338'],[2684.45,2691.81,1,'#1f518c'],[2691.81,2701.54,5,'#3f4754']],
 inn:[[2768.57,2770.4,-1,wine],[2770.4,2774.46,8,'#e4c163']],
 drugs:[[2774.5,2780.26,10,'#225c51'],[2780.26,2785.43,-1,'#225c51'],[2785.43,2793.21,10,'#225c51'],[2793.21,2803.5,2,'#15736e']],
 bank:[[2810.5,2820.27,3,'#238886'],[2820.27,2822.35,-1,'#225556'],[2822.35,2830.21,2,'#452e27'],[2830.21,2833.92,10,'#453126'],[2833.92,2838.3,7,'#186045'],[2838.3,2844.16,0,'#eeeae4'],[2844.16,2850.49,7,'#313738']],
 hotel:[[2785.51,2792.11,9,'#a43426'],[2792.11,2798.62,9,'#ae362a'],[2798.62,2803,8,'#a53224'],[2803,2813.8,2,'#307743']]
};
const front=b=>['hotel','plaza','tower','hall','booth'].includes(b.type)?1:-1;
function bay(q,x,w,k,col,d,num){
 const {B,A,F}=q,n=Math.max(1,Math.round(w/(k<0?3.04:2.61))),a=w/n;
 if(!d){
  B(x,1.478,.056,w,2.966,.116,'#45413e');
  B(x,3.58,.131,w-.005,1.388,.226,col,'fine',true);
  B(x,4.314,.242,w+.028,.122,.588,ink,'fine',true);
  B(x,2.89,.234,w+.037,.116,.502,'#525050','fine',true);
  B(x-w/2+.07,1.484,.162,.159,2.916,.294,k>=7?'#695849':tin);
  threshold(q,x,w,num);
  for(let i=0;i<n;i++){
   const u=x-w*.5+a*(i+.5);
   if(k<0)F(u,1.516,.137,a-.146,2.661,'#dedace','csShutter');
   else A('csShop',n>1&&i===Math.floor(n/2)?(k===7?8:10):k,u,1.512+num*.039,.135,a-.113,2.667-num*.064);
   B(u-a*.5+.036,1.539,.151,.093,2.736,.109,ink);
   if(k>=0)B(u,2.344,.161,a-.061,.058,.081,'#3b3a39')
  }
 }else if(k>=0){
  for(let i=0;i<n;i++){
   const u=x-w*.5+a*(i+.5);
   B(u,1.242,.159,.048,2.014,.067,'#46474a');
   if(i!==Math.floor(n/2)){B(u,1.067,.164,a-.115,.085,.03,col);continue}
   for(let s of both){
    const p=u+s*.116;
    B(p,1.29,.26,.023,.701,.045,'#c4b8a3');for(let y of [.956,1.62])B(p,y,.219,.023,.031,.094,tin)
   }
   B(u,2.807,.288,.796,.046,.068,'#fff3c7','litDecor')
  }
 }
}
function carcass(b,d){
 if(b.returnWall)return returnWall(b,d);
 const {x,z,w,h,d:t,type:k}=b,s=front(b);
 const col=({hotel:'#d9b69b',tower:'#dbd4c6',hall:'#e4d5ba',phone:'#cbc7bc',plaza:'#e1cdb9',fast:'#777578',king:'#ddd0bf',kingBack:'#d8cdbd',bank:'#d1cec6',drugs:'#d6c8af'})[k]||'#c2b6a5';
 if(!d){
  box(x,h*.5,z,w,h,t,col,k==='bank'||k==='drugs'?'csPorcelain':'csStucco',4.23);
  box(x,h+.035,z,w+.188,.187,t+.21,'#98948a','fine');
  box(x,.192,z,w+.089,.384,t+.1,'#857c71','fine');
  for(const [ang,width,T]of [[s>0?PI:0,w,t],[PI/2,t,w],[-PI/2,t,w]]){
   if(k==='booth'||k==='fast'&&ang===-PI/2||(k==='king'||k==='kingBack'||k==='bank')&&ang===PI/2||k==='plaza'&&ang===-PI/2)continue;
   const P=planar(x,z,ang),n=Math.max(1,Math.floor(width/4.03)),m=Math.max(1,Math.floor((h-3.8)/3.31));
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const u=width*((i+.5)/n-.5),y=3.751+(j+.49)*(h-3.75)/m;
    P.A('csPane',(i+2*j)%8,u,y,T/2+.023,Math.min(2.011,width/n*.76),1.694)
   }
  }
 }
 const q=planar(x,z+s*t*.5,s===1?0:PI);
 for(const [l,r,k2,c] of lower[k]||[])bay(q,((l+r)*.5-x)*s,r-l,k2,c,d,k==='phone'||k==='plaza'?3:1);
 switch(k){
  case 'plaza':mall(q,b,d);break;
  case 'hotel':pink(q,b,d);break;
  case 'hall':case 'tower':case 'booth':hospital(q,b,d);break;
  case 'drugs':case 'inn':case 'phone':case 'bank':above(q,b,d);break;
  case 'fast':case 'king':case 'kingBack':mouth(q,b,d)
 }
}
function mall(q,b,d){
 const {B,A,F}=q;
 if(!d){
  B(-16.36,3.639,.163,17.45,1.377,.32,'#c39881','csBrick',true);
  B(-16.37,4.48,.268,17.71,.24,.69,ink);
  B(-10.77,12.817,.075,28.48,16.738,.195,'#d8c5af');
  B(-18.56,11.087,.178,12.83,13.013,.165,'#4e4742');
  for(let j=0;j<3;j++)for(let i=0;i<14;i++){
   const a=planar(b.x-24.622+i*.937,451.425,-.491);
   a.B(0,6.69+j*4.257,0,1.04,4.119,.11,'#e7e1d9','csMetal')
  }
  for(let j=0;j<4;j++)B(-18.51,4.628+j*4.257,.357,13.32,.152,.844,'#503e37','fine',true);
  for(let i=0;i<6;i++){
   const u=-11.65+i*6.99;
   B(u,13.08,.189,.602,16.86,.497,'#d2c2af');B(u-.25,13.08,.447,.082,16.86,.098,'#a89280')
  }
  B(18.99,6.437,.145,12.06,4.159,.297,'#3e3935');
  for(let i=0;i<5;i++)A('csPane',i,14.29+i*2.408,6.402,.326,2.19,3.926);
  for(let j=0;j<3;j++)B(6.59,8.63+4.218*j,.091,36.63,.12,.186,'#b19a86');
  for(let i=0;i<3;i++)B(-19.37+i*4.94,1.57,.212,.567,3.001,.44,'#887367')
 }else{
  for(let j=0;j<8;j++)fan(q,-23.77+j*1.43,4.999,.771);
  for(let j=0;j<4;j++)B(-23.59+j*3.27,2.93,.412,.193,.051,.165,'#fbc48d','litDecor');
  for(let i=0;i<4;i++)B(2+i*2.51,2.788,.329,2.48,.174,.18,'#93362a')
 }
}
function pink(q,b,d){
 const {B,A}=q;
 if(!d){
  for(let i=0;i<8;i++){
   const u=-12.413+i*3.54;
   if(i!==4)B(u-1.569,8.487,.169,.408,8.414,.516,'#d89b81','fine',true);
   if(Math.abs(u-.08)<1.79)continue;
   for(let j=0;j<2;j++){const y=6.276+4.03*j;A('csPane',(i+j)%6,u,y,.044,2.481,3.084);
    B(u,y,.102,.149,3.24,.187,'#d8c1a1');B(u,y+1.613,.167,3.289,.128,.381,'#c7b08c')}
  }
  B(-.215,8.365,.131,2.573,7.847,.192,'#79594b');
  B(0,12.811,.266,b.w+.311,.383,.731,'#d79177','fine',true);
  B(0,8.248,.115,b.w,.237,.299,'#b98975')
 }else for(let x of [-9.102,-5.68,5.477,10.834])fan(q,x,8.845,.475)
}
function hospital(q,b,d){
 const {A,B,L}=q,{w,h,type:k}=b;
 if(k==='booth'){
  if(!d){
   A('csPane',5,0,1.768,.072,2.498,1.568);B(0,.47,.131,2.714,.94,.35,'#977d65','csBrick');
   B(0,3.139,0,w+.478,.206,1.54,'#706157');B(0,2.747,.075,2.75,.27,.16,'#963430')
  }return
 }
 if(k==='tower'){
  if(!d){
   for(let i=0;i<12;i++){
    const u=w*((i+.5)/12-.5);
    B(u-w/24+.058,19.92,.034,.196,32.61,.373,'#baac9c');
    for(let j=0;j<8;j++){const y=8.729+j*3.432;
     A('csPane',(i*3+j)%8,u,y,.058,2.203,2.157);
     if(i%4<2)B(u,y-1.167,.176,2.516,.114,.416,'#b9aa96','fine',true)
    }
   }
   B(0,32.95,.136,13.76,7.21,.616,'#c3b69d');
   for(let j=0;j<5;j++)A('csPane',1,(j-2)*2.28,32.53,.46,2.144,5.284);
   B(0,37.27,-.22,14.318,.294,2.367,cream,'fine',true)
  }return
 }
 // Long, low public building with a dark central stairwell and cantilever
 // eaves. No pharmacy, bank or shop inferred under the unlettered panes.
 const N=8,a=w/N,iron='#3c3c38';
 if(!d){
  B(0,h-.218,.512,w+1.267,.285,2.149,'#52463b','fine',true);
  B(0,5.195,.046,w,.523,.142,'#9e8466');
  for(let i=0;i<N;i++){
   const u=(i+.5-N/2)*a;
   for(let j=0;j<2;j++){
    const y=j===0?2.434:7.089;
    B(u,y,.067,a-.439,3.394,.174,iron);
    for(let k=0;k<3;k++)A(j?'csPane':'csShop',j?(i+k)%6:7,u+(k-1)*(a-.609)/3,y,.157,(a-.695)/3,3.17)
   }
   B(u-a*.5+.107,5.12,.224,.398,10.011,.483,'#d4b695')
  }
  B(0,5.049,.288,10.19,9.753,.423,iron);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)A('csPane',4,(i-1.5)*2.465,1.932+3.135*j,.516,2.364,3.04);
  B(0,4.252,1.459,11.173,.248,3.172,'#443d36','fine',true);
  B(0,4.129,1.49,10.9,.073,3.057,'#847d70','fine',true);
  for(let s of both)B(s*5.022,2.073,2.637,.202,4.175,.258,'#4c4844');
  for(let i=0;i<4;i++)B(0,.073+i*.095,1.74-i*.203,15.741,.132,3.56-i*.401,'#b2a38d');
  for(let j of [-1,1])for(let i=0;i<3;i++)B(j*13.281+i*.344,5.02,.185,.093,9.991,.154,'#625652')
 }else{
  for(let i=0;i<8;i++)B(i*1.233-4.249,4.059,2.282,.803,.037,.132,'#fff2cb','litDecor');
  for(let i=0;i<3;i++)for(let s of both)L(s*(.104+i*2.529-2.52),1.241,.613,s*(.104+i*2.529-2.52),1.97,.613,.024,tin)
 }
}

function above(q,b,d){
 const {B,A,F}=q,{w,h,type:k}=b;
 if(k==='phone'){
  if(!d){
   B(0,4.441,.161,w+.111,.092,.547,cream,'fine',true);
   B(12.141,3.867,.117,8.493,1.956,.267,'#e9e3d9');
   for(let j=0;j<4;j++){
    const y=6.35+3.727*j;
    B(0,y,.047,w-.25,2.221,.169,'#49484a');
    for(let i=0;i<17;i++)A('csPane',(j*6+i)%5,(i-8)*2.255,y,.14,2.138,2.066);
    B(0,y-1.238,.155,w-.154,.174,.451,'#aba396','fine',true)
   }
   for(let i=0;i<7;i++)B(-18.38+i*6.096,12.297,.219,.317,15.528,.427,'#ccc2ad');
   B(4.94,5.266,.278,12.18,.968,.207,'#ba5633');
   B(6.42,8.785,.223,7.44,1.057,.247,'#285348')
  }else{
   for(let i=0;i<5;i++)fan(q,-17.67+i*5.671,10.983,.449);
   A('csSmall',8,6.77,3.165,.543,1.552,.228);
   for(let s of both){B(12.17+s*3.398,1.664,.204,.671,2.429,.184,'#aca89f');B(12.17+s*3.398,1.721,.313,.517,1.996,.071,'#9eacd8','litDecor')}
  }return
 }
 if(k==='drugs'||k==='inn'){
  if(!d){
   const n=k==='inn'?2:8;
   for(let j=0;j<2;j++){
    const y=6.036+j*3.259;
    for(let i=0;i<n;i++){
     const x=(i+.5-n/2)*w/n;A('csPane',(i+j)%6,x,y,.048,w/n-.471,2.204);
     B(x,y-1.294,.134,w/n-.052,.266,.323,'#b4ab99','fine',true)
    }
   }
   if(k==='drugs'){
    const R=planar(2803.5,495.07,PI/2);R.B(0,3.614,.144,11.92,1.411,.324,'#186458');R.A('csSmall',14,3.098,3.619,.319,4.934,1.104);
    for(let i=0;i<6;i++)R.A('csPane',5,(i-2.5)*1.86,1.59,.043,1.354,1.227)
   }
   for(let v of [-1,1])B(v*(w/2-.125),7.45,.183,.189,6.254,.327,'#b8aa9a')
  }else{
   if(k==='drugs')for(let u of [-6,-1,3.37,11])fan(q,u,7.256);
   else q.B(.22,2.391,.215,.117,.236,.073,'#eabc6b')
  }return
 }
 // The east return is a bank. Its entrance and the two waiting bays share
 // one vestibule and brass handrail. The anonymous bays are not civic shops.
 const end=2850.541,mid=b.x-(end+2875.5)/2,L=2875.5-end;
 if(!d){
  const wd=end-2810.5;
  B((b.x-2810.5)-wd/2,13.917,.032,wd,18.751,.087,'#d0cbc4','csPorcelain');
  for(let j=0;j<5;j++)for(let i=0;i<16;i++){
   const x=b.x-2810.5-(i+.5)*wd/16,y=6.01+j*3.771;
   if(i<14)A('csPane',j<2?5:(i+j)%7,x,y,.14,1.116,2.286);
   else if(i===14){B(x-1.25,y,.178,4.931,3.813,.149,'#cfb585');B(x-1.25,y,.272,3.422,3.754,.073,'#59413a')}
   B(x,y-1.194,.085,1.295,.104,.206,'#aa9c8e')
  }
  B(15.338,4.201,.227,34.211,.114,.209,'#bfb198');
  for(let x of [13.715,9.003,4.107])B(x,3.55,.278,x===4.107?1:4.247,1.294,.104,'#453130');
  B(6.94,2.764,.242,4.151,.212,.174,'#8c251b','litDecor');
  // A white, lightly fluted storey over the dark bank lobby.
  // Paired glazing and metal blades on the bank portion only.
  B(mid,14.953,.067,L,18.197,.212,'#998972');
  for(let i=0;i<9;i++){
   const u=mid+(i-4)*2.738;
   B(u,15.184,.134,2.45,17.25,.246,'#b5a384');
   for(let j=0;j<4;j++)A('csPane',4,u,9.23+j*3.931,.263,2.095,3.47);
   B(u-1.22,14.946,.258,.257,17.927,.414,'#594e47')
  }
  B(mid,3.306,.046,L,6.626,.079,'#593c36','csWood');
  for(let i=0;i<7;i++)bay(q,mid+(i-3)*3.551,3.551,10,'#4a3531',false,2);
  for(let i=0;i<7;i++){const u=mid+(i-3)*3.551;
   B(u,1.055,.217,3.486,.098,.041,'#7c372c');B(u,2.39,.178,3.452,.077,.068,'#463a31');
   if(i<3)B(u,2.524,.224,1.942,.116,.068,'#f6be7b','litDecor')
  }
  for(let i=0;i<5;i++)B(mid-10.68+i*5.313,1.778,.306,.485,3.567,.478,'#5e3f33','csWood');
  B(mid,3.82,.666,L+.333,.252,1.649,'#36464b','fine',true);
  B(mid,3.959,.659,L+.338,.074,1.732,'#919692','fine',true);
  B(mid-5.815,5.477,.296,12.886,2.108,.507,'#583f32','csWood');
  B(mid-5.815,3.47,.334,11.382,.162,.164,'#a92b26','litDecor');
  A('csSmall',12,mid-5.935,4.603,.572,3.114,.442);
  for(let i=0;i<3;i++)B(mid-5.93,.086+i*.109,.87-i*.21,9.029,.127,1.87-.419*i,'#8c7d71');
  const east=planar(2875.5,503,PI/2);
  east.B(0,3.345,.123,26.031,6.696,.253,'#654c41','csWood');
  east.B(0,3.834,.549,26.68,.257,1.33,'#394144','fine',true);
  for(let i=0;i<7;i++)east.A('csShop',10,(i-3)*3.665,1.647,.256,3.41,2.785);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++)east.A('csPane',3,(i-3.5)*3.182,9.22+j*3.915,.04,2.016,3.489)
 }else{
  for(let [i,j]of [[2,2],[4,1],[8,3],[11,1],[12,2],[1,3],[7,1],[13,4]])fan(q,b.x-2810.5-(i+.5)*40/16,5.08+j*3.765,.392);
  for(let i=0;i<11;i++){
   const x=-31.23+i*2.234;
   B(x,3.751,1.096,.071,.207,1.029,'#5a5c58','fine',true);
   if(i%2===0)B(x+.532,3.681,1.211,.634,.044,.15,'#f7deb9','litDecor')
  }
  for(let i=0;i<3;i++)for(let s of both){
   const x=mid+(i-3)*3.551+s*.127;
   B(x,1.387,.255,.031,.756,.061,'#cfbe9d');B(x,1.69,.228,.036,.032,.138,'#b29968');
  }
  for(let i=0;i<4;i++){
   const x=-29.31+i*2.342;
   for(let z of [.71,1.553])q.L(x,.159,z,x,1.093,z,.026,tin);
   for(let y of [.711,1.073])q.L(x,y+.111,.387,x,y,1.742,.024,tin)
  }
 }
}
// A faceted cylinder with explicit surrounds creates the vertical key in
// the distant silhouette. Shorter matching drum at the west end of the row.
function drum(x,z,r,base,h,top,d){
 const N=24,R=r*Math.cos(PI/N),width=r*2*Math.sin(PI/N)+.011;
 if(!d){
  post(x,z,base,h-base,r-.075,'#cabfae','fine',N);
  post(x,z,h,.166,r+.123,ink,'fine',N);
  post(x,z,h+.159,top-.121,r+.033,'#4c535b','fine',N);
  oval(x,h+top+.071,z,r+.121,r+.121,'#6e7377','fine',N);
  for(let i=0;i<N;i++){
   const a=(i+.5)*TAU/N,p=planar(x,z,a);
   p.B(0,(base+h)*.5,R-.081,width,h-base,.176,'#dbd0c1','csStucco');
   if(i===8||i===9||i===21||i===22){
    for(let j=1;j<=6;j++)p.A('csPane',4,0,base+(h-base)*(j-.5)/6,R+.021,width-.034,(h-base)/6-.061)
   }
   p.A('csPane',3,0,h-.987,R+.023,width-.019,1.808)
  }
  for(let j=0;j<8;j++){const y=h+.219+j*top*.124;
   ring(x,y,z,r+.319,r+.319,r+.024,r+.024,'#434444','fine',0,TAU,N);
   post(x,z,y-.068,.084,r+.306,'#545656','fine',N)}
 }else for(let i=0;i<12;i++){
  const a=i*TAU/12;post(x+(r+.316)*Math.sin(a),z+(r+.316)*Math.cos(a),h+.113,top+.026,.022,'#404142','fine',4)
 }
}
function mouth(q,b,d){
 const {A,B,F}=q,{w,h,type:k}=b;
 if(k==='fast'){
  const f=planar(2719.64,502,-PI/2);
  if(!d){
   for(let i=0;i<6;i++)bay(f,(i-2.5)*3.992,3.992,4,'#197eaa',false,1);
   f.A('csSmall',5,-6.413,3.612,.275,8.819,1.224);
   for(const [P,n]of [[q,4],[f,21]])for(let i=0;i<n;i++){
    const a=P===q?w/n:23.977/n,x=(i-(n-1)/2)*a;
    P.B(x,6.396,.118,a-.055,4.098,.256,'#55575e');
    P.B(x,6.294+(i%2)*.441,.204,a-.114,3.24,.154,'#727578','csMetal');
    P.B(x,5.573+(i%2)*1.402,.296,a-.101,.043,.061,'#3c3434')
   }
   B(0,5.228,.315,w-.44,1.322,.111,'#aaa9a7')
  }
  return
 }
 const west=planar(2701.54,b.z,PI/2),t=b.d;
 if(!d){
  for(let j=0;j<3;j++){const y=6.172+3.22*j;
   west.B(0,y,.066,t,1.816,.23,ink);const n=Math.round(t/2.39);
   for(let i=0;i<n;i++)west.A('csPane',3,(i+.5-n/2)*t/n,y,.187,t/n-.054,1.712);
   west.B(0,y-1.489,.103,t+.016,.96,.251,'#d0c7b5')
  }
  const m=Math.round(t/3.904);
  for(let i=0;i<m;i++)bay(west,(i+.5-m/2)*t/m,t/m,k==='king'?5:(i%2?7:6),k==='kingBack'?'#965e4b':'#434851',false,1);
  if(k==='king')west.A('csSmall',4,2.04,3.571,.271,8.89,1.267)
 }else for(let i=0;i<3;i++)fan(west,(i-1)*2.46,4.671,.425);
 if(k==='kingBack')return;
 if(!d){
  B(0,9.079,.134,w-.222,9.309,.304,'#343b42');
  for(let i=0;i<17;i++){
   const x=(i-8)*w/17;
   A('csPane',4,x,8.886,.292,w/17-.128,8.783);
   B(x-w/34,9.049,.361,.102,9.207,.187,ink)
  }
  for(let j=0;j<18;j++)B(0,4.638+.411*j,.486,w+.127,.159,.247,'#31363e','fine',true);
  B(0,14.467,.126,w+.097,1.862,.292,'#dad2c5','csStucco');
  B(0,15.464,.224,w+.27,.143,.751,'#977e6e','fine',true)
 }
 drum(2700.483,490.814,2.674,4.351,17.429,2.066,d);
 drum(2679.26,493.749,4.224,12.036,16.69,1.08,d);
}
function gate(d){
 const q=planar(2765.54,489.41,PI),{B,L}=q;
 if(!d){
  B(0,4.227,-.387,6.617,1.684,.886,'#44302a','csWood',true);
  for(let j=0;j<3;j++)B(0,5.09+j*.115,-.378,6.946-j*.241,.147,1.38-j*.347,'#49433c','fine',true);
  for(let s of both)B(s*3.009,1.76,-.654,.373,3.556,1.188,'#d1bc9d');
  for(let s of both)B(s*3.039,1.144,-11.919,.125,2.373,22.214,'#cabba4','csStucco');
  plane(2765.54,.052,504.62,6.181,33.22,'#b6b2ab','street',5.28);
  for(let j=0;j<9;j++){
   B(2.521,1.018,-4.601-j*.514,.084,1.902,.065,tin);
   for(let s of both)L(2.529,.962+s*.885,-4.614-j*.514,2.53,.962-s*.885,-5.128-j*.514,.013,ink)
  }
 }else{
  for(let j=-11;j<=11;j++)L(j*.286,5.13,.353,j*.286,5.381,-.384,.035,'#645e58');
  for(let s of both)B(s*3.015,1.905,-.04,.154,1.966,.053,'#794133')
 }
}
function sign(q,d){
 const P=planar(q.fx,q.fz,q.angle),{B,A}=P;
 if(!d){
  B(0,q.y,-.152,q.w+.02,q.height+.042,.286,q.bg,'fine',true);
  A(q.tint,q.number,0,q.y,0,q.w-.012,q.height)
 }else for(let s of both)B(0,q.y+s*(q.height*.5+.018),-.061,q.w+.033,.028,.149,s===1?tin:ink)
}

function flowerRail(o,d){
 const {B,P}=ctx(o),n=Math.max(2,Math.round(o.W/1.669)),l=o.W/n,bone='#e6d2c1',shadow='#957d6e';
 if(!d){
  B(0,.093,0,o.W,.182,.568,'#a59e91');
  B(0,.217,0,o.W,.077,.328,'#796453');
  for(let s of both)B(0,.213,s*.239,o.W,.045,.05,'#897a6b')
 }
 for(let i=0;i<n;i++){
  const x=(i+.5)*l-o.W/2,tower=i%6===2,p=tower?.078:0,w=l-.029,T=.764+p;
  if(!d){
   B(x,(T+.242)*.5,0,w,T-.242,.473,bone,'csSlats');
   for(let s of both)B(x+s*(w*.5-.033),(T+.181)*.5,0,.063,T-.181,.491,'#dbc6b6');
   B(x,T-.024,0,w+.021,.053,.543,cream);
   pad(o,x,0,w-.094,.446,T+.005,i%3===0?'#e7d7d7':W,'csLeaves');
  }else{
   for(let s of both){
    B(x,T-.064,s*.244,w,.032,.029,shadow);
    B(x,T+.004,s*.258,w,.018,.023,bone);
    B(x+s*(w*.5-.034),T+.007,0,.031,.024,.521,bone)
   }
   for(let k=-1;k<=1;k++){
    const u=x+k*.468,l=u-.253,h=u+.254;
    quad([P(l,T+.007,.202),P(h,T+.007,.202),P(h,T+.056,0),P(l,T+.063,0)],k?'#d2c5b8':W,'csLeaves');
    quad([P(l,T+.063,0),P(h,T+.056,0),P(h,T+.009,-.202),P(l,T+.009,-.202)],W,'csLeaves')
   }
  }
 }
}
const lift=.151;
const roadY=x=>csAxis(x).z;
function offset(x,s){return s===-1?11.858:11.831-Math.min(1.536,Math.max(0,(x-2718.3)*.0392))-Math.max(0,(x-2795)*.0076)}
// Surveyed strips taper on the south side as the building line closes in.
// Model the shoulder edge and the contact sampler from the same cross-section.
const walks=[
 [-1,2720.08,2776.82,450.82],[-1,2785.69,2817.41,453.69],[-1,2817.42,2861.49,452.55],
 [1,2719.61,2762.12,490.16],[1,2769.13,2803.31,489.21],[1,2810.61,2875.038,490.22]
];
function crossSection(x,s){return roadY(x)+s*offset(x,s)}
function top(x,s,l,r,end,z){
 const k=(z-crossSection(x,s))*s,m=(end-z)*s;
 return k>=0&&m>=0?lift*Math.min(1,(x-l)/1.06,(r-x)/1.06,.31+k/.36):0
}
function walk(strip,d){
 const [s,l,r,end]=strip,sign=s===1?-1:1;
 const N=Math.ceil((r-l)/2.56),U=(r-l)/N;
 if(!d){
  const cuts=[l,l+.53,l+1.06,...Array.from({length:N-1},(_,i)=>l+(i+1)*U),r-1.06,r-.53,r].sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j++){
   const a=cuts[j-1],b=cuts[j];
   const Q=(x,v,y=0)=>[x,y+lift*Math.max(0,Math.min(1,(x-l)/1.06,(r-x)/1.06)),v<20?crossSection(x,s)+v*s:end];
   for(const [l,r,y,col,tile]of [[0,.205,.006,'#b59c69',.84],[.205,.332,0,'#adaca2',.84],[.332,42,0,'#d5d0c7',3.6]]){
    const P=s<0?[Q(a,l,y),Q(b,l,y),Q(b,r,y),Q(a,r,y)]:[Q(a,r,y),Q(b,r,y),Q(b,l,y),Q(a,l,y)];
    quad(P,col,r>41?'walk':'fine',P.flatMap(([x,y,z])=>[x/tile,-z/tile]))
   }
   const u=Q(a,0,.006),v=Q(b,0,.006),A=[a,.005,u[2]],B=[b,.005,v[2]];
   quad(sign>0?[A,B,v,u]:[B,A,u,v],'#a78754','fine');
  }
 }
 if(d){
  for(let j=0;j<N;j++){
   const x=l+(j+.5)*U,p=crossSection(x,s);
   if(x<l+1.484||x>r-1.49)continue;
   plane(x,lift+.009,p+s*.159,.013,.289,'#837461');
   if(j%4===2){
    plane(x,.053,p-s*.219,.638,.253,'#56585b','fine',0,.01);
    for(let i=0;i<9;i++)plane(x+(i-4)*.062,.0562,p-s*.218,.033,.217,'#313539')
   }
  }
 }
}
function cycle(l,r,s,d){
 if(d)return;
 const n=Math.ceil((r-l)/6.55);
 for(let i=0;i<n;i++){
  const a=l+i*(r-l)/n,b=l+(i+1)*(r-l)/n;
  const V=(x,n)=>[x,.0477,s*(n?offset(x,s)+.091:7.369)+roadY(x)];
  const P=s>0?[V(a,1),V(b,1),V(b,0),V(a,0)]:[V(a,0),V(b,0),V(b,1),V(a,1)];
  quad(P,'#c3c2be','street',P.flatMap(([x,y,z])=>[x/6.29,-z/6.29]))
 }
}
function road(r,d){
 const [s,l,h]=r;
 if(!d){
  const n=Math.max(2,Math.round((h-l)/.913));
  for(let i=0;i<=n;i++){
   const x=l+(h-l)*i/n,p=crossSection(x,s);
   const len=s<0?2.08:Math.min(1.976,Math.abs((x>2768.59&&x<2804?489:490)-p)-.781);
   plane(x,lift+.007,p+s*(.316+len/2),.043,len,'#eedfc4','linePaint',0,.0083);
   if(i<n)plane(x+(h-l)/n*.5,lift+.006,p+s*(.316+len),(h-l)/n+.009,.037,'#eadcca','linePaint',0,.011)
  }
 }
}
function streetLamp(p,s,d){
 const {x,z}=p;
 if(!d){
  post(x,z,.019,2.97,.091,'#1d544a','fine',9);
  beam([x,2.958,z],[x,8.602,z],.088,.065,'#c6c5c0','fine',9);
  for(let [z0,y,Z,Y]of [[0,7.632,.275,8.149],[.275,8.149,.827,8.493],[.827,8.493,2.173,8.716]]){
   beam([x,y,z-s*z0],[x,Y,z-s*Z],.045,.038,'#aaa9a2','fine',7)
  }
  box(x,8.757,z-2.277*s,.312,.117,.67,'#aaa9a2','fine');box(x,8.69,z-2.277*s,.254,.043,.584,'#f9e1aa','litDecor')
 }else{
  for(let k of [.174,.234,2.941])post(x,z,k,.035,.113,'#4d5453','fine',8);
  box(x,.268,z,.361,.36,.343,'#adb0a8','csStucco')
 }
}
function utility(o,d,heavy){
 const {x,z}=o;
 if(!d){
  beam([x,.035,z],[x,9.15,z],.169,.094,'#a49e94','fine',9);
  for(let j=0;j<5;j++)post(x,z,.174+.262*j,.264,.181,j%2?'#c49536':ink,'fine',9);
  box(x,8.911,z,.112,.15,1.71,rim);
  for(let i of [-1,0,1])post(x,z+.623*i,8.935,.371,.062,ink,'fine',6);
  if(heavy){
   box(x,4.941,z,1.062,.972,.682,'#656e6e','csMetal');box(x,4.415,z,1.328,.103,.89,rim);
   box(x,5.479,z,1.277,.117,.782,'#555f61');
   for(let i=0;i<4;i++)post(x-.388+i*.226,z,5.494,.292,.046,ink,'fine',6)
  }
 }else for(let j=0;j<4;j++)post(x,z,2.86+j*.036,.021,.155,'#504844','fine',7)
}
function span(a,b,d){
 for(let i=d?2:0;i<(d?5:2);i++){
  const point=t=>[a.x+t*(b.x-a.x),i<3?9.316-.473*Math.sin(PI*t):5.448-.319*Math.sin(PI*t),a.z+t*(b.z-a.z)+(i<3?(i-1)*.623:.224*(i-3))];
  for(let j=0;j<7;j++)beam(point(j/7),point((j+1)/7),i===3?.021:.01,i===3?.021:.01,'#312e30','fine',3)
 }
}
function notice(o,d){
 const {B,A,F,L}=ctx(o);
 if(!d){
  for(let j of [-1,0,1]){B(j*2.324,1.343,0,.143,2.612,.182,'#572721');B(j*2.324,.207,0,.273,.288,.299,'#817976')}
  for(let s of both){
   B(s*1.161,1.483,0,2.228,1.224,.137,'#722c27','fine',true);
   F(s*1.161,1.472,.073,2.084,1.044,W,s<0?'csWash':'csNotice');
   L(s*1.165,.777,0,s*2.28,.511,0,.033,'#5f3531');L(s*1.165,.777,0,0,.524,0,.033,'#5f3531')
  }
  B(0,2.487,0,4.982,.153,.291,'#542d25','fine',true)
 }else B(0,2.585,0,5.117,.068,.414,'#613930','fine',true)
}
function official(o,i,d){
 const {B,A}=ctx(o);
 if(!d){
  B(0,1.844,0,.074,3.665,.072,'#a4a5a0');
  if(i===3){B(0,3.221,0,.875,.883,.116,ink);A('csSmall',3,0,3.225,.061,.844,.812)}
  else{
   B(0,2.941,0,1.767,.38,.117,ink);A('csSmall',1,0,2.944,.061,1.741,.358);
   const p=planar(o.x,o.z,Math.PI*.5);
   p.B(0,3.411,0,1.788,.358,.115,ink);p.A('csSmall',i,0,3.411,.059,1.746,.344);p.A('csSmall',i,0,3.411,-.059,1.746,.344,PI)
  }
 }else{for(let j of [.053,.221])post(o.x,o.z,j,.19,.084,'#7e837f','fine',7)}
}
function hydrant(o,d){
 const {x,z}=o;
 if(!d){
  post(x,z,lift,.521,.119,'#b62920','fine',10);
  for(let h of [.242,.498,.658])post(x,z,h,.061,.146,h===.498?'#d49347':'#aa2c21','fine',10);
  beam([x-.238,.556,z],[x+.238,.556,z],.076,.076,'#b02920','fine',9);
  post(x,z,.716,.066,.098,'#c53627','fine',9)
 }else for(let s of both)beam([x+.204*s,.569,z],[x+.238*s,.569,z],.112,.112,'#ba8a4d','fine',8)
}
function litter(o,d){
 const {B}=ctx(o);
 if(!d){
  B(0,.563,0,1.198,.872,.428,'#8e8e87');
  for(let i=0;i<3;i++){const u=(i-1)*.389;B(u,.638,.233,.33,.561,.056,['#28587b','#aa2a22','#225849'][i]);B(u,.813,.269,.234,.112,.035,ink)}
 }else for(let j=-1;j<2;j++)B(j*.389,.532,.271,.181,.162,.014,'#d5d1bb')
}
function pylon(o,d){
 const {P,B,L,A}=ctx(o);
 if(!d){
  B(0,3.494,0,.212,6.964,.195,'#3f3e3a');B(0,.734,0,.307,1.398,.324,'#423c38');
  B(-2.546,6.94,0,5.243,.104,.154,ink);B(-3.149,5.733,0,3.496,1.783,.123,'#22568a','fine',true);
  B(-3.149,5.122,.062,3.3,.47,.034,'#812e27');
  for(let i=0;i<3;i++)B(-3.149,5.554+i*.293,.071,2.484,.059,.023,'#d5dde3')
 }else for(let t of [-1.553,-4.695])L(t,6.389,0,t,6.941,0,.024,ink)
}

function fore(o,d){
 if(!d){
  plane(2710.526,.0477,496.288,18.551,17.494,'#c0baab','walk',3.04,.01255);
  for(let i=-2;i<=2;i++)plane(2710.646+i*2.914,.053,496.683,.091,16.334,'#e4dcd3','linePaint',0,.01255);
  for(let j=0;j<8;j++)plane(2710.59-.025*j,.054,489.052+j*2.042,17.62,.076,'#ded5c8','linePaint',0,.01255);
  for(let i=0;i<2;i++)plane(2710.703+i*3.419-1.711,.05,496.619,2.96,16.482,'#a38b78','walk',3.65,.01255);
  for(let i=0;i<9;i++){
   const x=2691.592+i*1.221,z=486.952+(x-2710.9)*.02989;
   post(x,z,.045,.418,.055,'#f3ede5','fine',8);post(x,z,.294,.103,.058,'#ad392f','fine',8);
   if(i<8)beam([x,.382,z],[x+1.224,.382,z+.0365],.036,.036,cream,'fine',7)
  }
 }else for(let j=0;j<8;j++){
  const x=2691.613+j*1.221;beam([x+.477,.382,486.952+(x-2710.9)*.02989+.01421],[x+.742,.382,486.952+(x-2710.9)*.02989+.02218],.037,.037,'#b3362e','fine',7)
 }
}
function tallTree(p,h,r,d){
 const {x,z}=p;
 if(!d){
  livingTree(x,z,h,r,(x*.754)%PI,(x%5>2?'#a1bc82':'#b2c281'),'street',lift,false,.0097);
  post(x,z,lift,1.147,.167,'#dddcd3','fine',9);
  plane(x,lift+.01,z,.999,1.169,'#766b52','fine');
  for(let s of both){box(x+s*.539,lift+.034,z,.071,.052,1.25,'#b5b4aa','fine');box(x,lift+.037,z+s*.591,1.11,.049,.067,'#b5b6ae','fine')}
 }else for(let i=0;i<7;i++)plane(x+(i-3)*.123,lift+.011,z,.031,1.096,'#565343')
}
function approach(b){
 const s=front(b),z0=b.z+s*b.d*.5;
 if(b.type==='tower'||b.type==='kingBack'||b.type==='booth')return;
 const h=b.type==='plaza'||b.type==='phone'?.359:b.type==='hall'?.391:.169;
 slope(b.x,z0+s*1.4,b.w+1.31,4.48,(x,z)=>{
  const a=Math.max(0,Math.min(1,(b.w*.5+.073-Math.abs(x-b.x))/.447));
  const v=(z-z0)*s;
  return v<-.115?0:a*h*Math.min(1,Math.max(0,1-v/(b.type==='hall'?3.55:1.037)))
 })
}
export function centralSouthFace(b,d){
 if(b.x<2726||b.x>2844||b.z<415||b.z>504)return false;
 const key=b.x===2752&&b.z===416?'plaza':b.x===2743&&b.z===502?'phone':b.x===2843&&b.z===503?'bank':null;
 if(!key)return false;paint();carcass(csFaces[key],d);return true
}
export function initCentralSouth(entry){
 const put=(p,f)=>{const c=entry(p.x,p.z);(c.centralSouth??=[]).push(f)};
 const solid=(p,w,t,h,object)=>{const b={...linkBox(p,w,t,h),object};register('buildings',b,p.x,p.z,b.w/2+1.914,b.d/2+1.914)};
 const disc=(p,r,object)=>register('trees',{x:p.x,z:p.z,r,object},p.x,p.z,r+1.52,r+1.52);
 for(const b of centralSouthBlocks)put(b,d=>carcass(b,d));
 initReturnWalk(put);
 for(const b of Object.values(csFaces))if(!b.open)approach(b);
 for(const q of customFronts('centralSouth'))put({x:q.fx,z:q.fz},d=>sign(q,d));
 put(csFaces.yard,gate);
 for(let s of both)solid({x:2765.54+s*3.009,z:490.064,a:0},.373,1.188,3.556,'yard pier');
 solid({x:2763.019,z:496.1,a:0},.147,4.689,1.993,'folded gate');
 for(let s of both)solid({x:2840.28+s*5.022,z:455.408,a:0},.214,.28,4.174,'hall beam');
 for(const q of csRails)put(q,d=>flowerRail(q,d));
 for(let [s,l,r,end] of walks){
  const p=csAxis((l+r)*.5,s*14.91);
  put(p,d=>walk([s,l,r,end],d));
  slope(p.x,p.z,r-l+.45,24.5,(x,z)=>x<l||x>r?0:top(x,s,l,r,end,z))
 }
 for(const s of both)for(const [a,b]of [[2743.68,2794],[2794,2840],[2840,2879.12]])put(csAxis((a+b)/2),d=>cycle(a,b,s,d));
 for(let [x,z,w,t]of [[2781.211,437.014,8.76,55.61],[2806.968,501.933,7.187,31.918],[2872.369,440.63,19.186,50.33],[2765.424,486.217,8.58,7.31],[2680.995,487.941,42.362,3.87]]){
  put({x,z},d=>{if(!d)plane(x,.0461,z,w,t,'#c7c1b3','walk',4.277)})
 }
 const items=[];
 const trees=[
  [-1,[2731.16,2739.95,2754.25,2774.581,2788.08,2806.63,2813.42,2825.67,2844.16,2858.51]],
  [1,[2727.451,2744.57,2757.142,2773.53,2788.148,2799.682,2814.161,2828.655,2842.835,2856.8,2871.18]]
 ];
 const R=seeded(2516924);
 for(let [s,L]of trees)for(let x of L){
  const z=crossSection(x,s)+s*.878,h=8.469+R()*3.23,r=2.912+R()*.76;
  const p={x,z,a:0};items.push(p);put(p,d=>tallTree(p,h,r,d));disc(p,.174,'plane')
 }
 for(let [x,s]of [[2730.7,-1],[2752.39,-1],[2794.37,-1],[2837.18,-1],[2737.81,1],[2777.41,1],[2818.96,1],[2854.56,1]]){
  const o=csAxis(x,s*7.171);put(o,d=>streetLamp(o,s,d))
 }
 let prev;
 for(let x of [2772.281,2797.342,2827.288,2854.883,2873.581]){
  const p={x,z:crossSection(x,1)+.601,a:0},a=prev;items.push(p);disc(p,.18,'service pole');
  put(p,d=>utility(p,d,x===2827.288));if(a)put(p,d=>span(a,p,d));prev=p
 }
 const board={x:2723.23,z:487.937,a:PI};
 solid(board,4.907,.224,2.619,'notice');put(board,d=>notice(board,d));items.push(board);
 const name={x:2718.826,z:487.648,a:PI};
 disc(name,.084,'road sign');put(name,d=>official(name,0,d));
 const turn={x:2874.461,z:487.387,a:PI};disc(turn,.083,'road sign');put(turn,d=>official(turn,2,d));items.push(turn);
 const medic=csAxis(2851.591,7.317);medic.a=PI*.5;put(medic,d=>official(medic,3,d));
 const over=csAxis(2786.772,-7.228);over.a=PI*.5;put(over,d=>pylon(over,d));
 for(const [x,s]of [[2759.183,1],[2849.733,1],[2776.326,-1]]){
  const p={x,z:crossSection(x,s)+s*.555,a:0};items.push(p);put(p,d=>hydrant(p,d));disc(p,.159,'fire plug')
 }
 for(const [x,s]of [[2755.304,1],[2772.56,-1],[2831.163,-1],[2859.61,1]]){
  const p={x,z:crossSection(x,s)+s*.626,a:s>0?PI:0};items.push(p);solid(p,1.216,.525,1.037,'bins');put(p,d=>litter(p,d))
 }
 const q={x:2710.55,z:494.857,a:0};put(q,d=>fore(q,d));
 solid({x:2696.47,z:486.514,a:.02989},9.93,.138,.485,'red white rail');
 // The stand widths differ. Parking gaps intentionally include the passable
 // folded gate, drugstore lane, mall passage and the apron west of the bank.
 for(const [s,l,r,picks]of [
  [-1,2727.194,2730.14,[0,2]],[-1,2732.05,2739.02,[0,1,3,4,6]],[-1,2741.13,2752.86,[0,4,5,8,10]],[-1,2755.68,2771.39,[1,2,7,11,12,14]],
  [-1,2787.04,2805.16,[0,3,5,6,8,11,14,15,17]],[-1,2807.86,2812.181,[0,2]],[-1,2819.134,2824.451,[0,1,3,4]],[-1,2826.89,2830.03,[0,2]],[-1,2832.49,2843.25,[0,2,3,5,7,9,10]],[-1,2845.32,2857.62,[0,1,4,6,8,9,11]],
  [1,2726.397,2728.213,[1]],[1,2730.52,2742.857,[0,4,8]],[1,2745.97,2754.203,[1,3,6]],[1,2760.051,2761.56,[0]],[1,2775.234,2786.74,[0,2,4,8,11]],
  [1,2789.248,2797.01,[0,2,5,6]],[1,2800.874,2802.886,[0]],[1,2811.96,2813.279,[0]],[1,2815.38,2826.097,[0,1,3,5,8]],[1,2830.02,2841.824,[0,1,3,4,6,8,10,11]],[1,2844.255,2848.747,[0,1,2,3]],[1,2850.69,2853.57,[0,2]],[1,2857.79,2858.934,[0]],[1,2860.731,2868.461,[0,1,3,5,6,7]],[1,2870.947,2872.851,[0,1]]
 ]){
  const n=Math.max(2,Math.round((r-l)/.913));put(csAxis((l+r)/2),d=>road([s,l,r],d));
  for(let i of picks){
   const x=l+(Math.min(i,n-1)+.5)*(r-l)/n,z=crossSection(x,s)+s*(1.118+R()*.091);
   if(items.some(t=>Math.hypot(t.x-x,t.z-z)<1.03))continue;
   const a=(s>0?0:PI)+.012+(R()-.5)*.266,p={x,z,a},id=~~(R()*64);
   items.push(p);solid(p,.601,1.564,1.29,'scooter');
   put(p,d=>{if(d)scooter(x,z,-a,id,lift+.004)})
  }
 }
}
export function* drawCentralSouth(list,detail){
 paint();for(const f of list){f(detail);yield}
}
