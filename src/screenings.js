// Two original, silent landscape loops; no film frames or online playlists.
// Projected only when a visitor is on the cinema floor, and capped at 12 fps.
import {T,mats,material,canvas,box,post,beam,quad,oval,ring,plane,face,PI,TAU,clamp,seeded,atlas,nightPaint,labelFace,sign,placard,F,shade} from './siteKit.js';
const halls=[];
const gold='#d0a162',champagne='#eecf94',paper='#fffbeb',ink='#222735',charcoal='#272b33';
export function theatreAt(p){
 if(p.h<14||p.h>17.13)return null;
 for(let a of halls){
  if(Math.abs(a.y-p.h)>.49)continue;
  const w=a.s.local(p.x,p.z);
  if(Math.abs(w.x-a.x)<a.w*.5&&Math.abs(w.z-a.z)<a.d*.5-.12)return a
 }
 return null
}
export function cinemaSeat(a,p){
 const l=a.s.local(p.x,p.z),i=clamp(Math.round((l.z-a.z)/1.589),-1,2),side=l.x>=a.x?1:-1;
 const x=a.x+side*(a.w*.24-a.w*.136),z=a.z+i*1.589-.118;
 // Keep the eye above the row ahead; the visitor's feet stay in the aisle.
 return {...a.s.world(x,z),y:a.y+1.536,room:a.s.id+':screen',yaw:p.yaw,pitch:p.pitch,cinema:true,
  watchYaw:Math.atan2(a.x-x,z-a.z+a.d/2-.34)-a.s.rot,watchPitch:.056}
}
function projection(k,x,y,z,w,h,ml){
 const name=ml?'oldTownMovie':'flowerMovie',W=1024,H=360;
 let R=seeded(ml?3717:16809);
 const landscape=canvas(W,H,(g)=>{
  const q=g.createLinearGradient(0,0,0,H);
  for(let [t,a,b]of [[0,'#151a43','#3988b5'],[.51,'#b55471','#aadcd7'],[.669,'#ffb567','#ffedb3'],[1,'#21304b','#386e40']])q.addColorStop(t,ml?a:b);
  g.fillStyle=q;g.fillRect(0,0,W,H);
  for(let i=0;i<48;i++){
   let x=R()*W,Y=R()*157;
   if(ml){g.fillStyle='#fdeeb9';g.fillRect(x,Y,1.45,1.45)}
   else{
    g.fillStyle='#f8fbef32';g.beginPath();g.ellipse(x,Y,15+R()*73,1+R()*7,-.11,0,TAU);g.fill()
   }
  }
  const a=ml?715:265,b=ml?186:114;
  let glow=g.createRadialGradient(a,b,10,a,b,143);
  glow.addColorStop(0,'#ffefbffc');glow.addColorStop(1,'#ffdb9b00');
  g.fillStyle=glow;g.fillRect(a-153,0,306,H);
  g.fillStyle=ml?'#ffe4a4':'#fffae0';g.beginPath();g.arc(a,b,ml?44:32,0,TAU);g.fill();
  if(ml){
   for(let n=0;n<2;n++)for(let i=0,X=-20;X<W;i++){
    let w=8+R()*39,h=14+R()*(n?59:121),Y=237-h;
    g.fillStyle=n?'#183047':'#514164';g.fillRect(X,Y,w+1,h);
    if(i%4===1)g.fillRect(X+w*.45,Y-10,2,11);
    for(let u=0;u<w-6;u+=6)for(let v=0;v<h-6;v+=8)if(R()>.59){g.fillStyle=R()>.57?'#f6d883':'#e49d61';g.fillRect(X+u+2,Y+v+3,3.571,2.41)}
    X+=w
   }
   const river=g.createLinearGradient(0,237,0,H);river.addColorStop(0,'#794156');river.addColorStop(1,'#142343');g.fillStyle=river;g.fillRect(0,237,W,133);
   g.strokeStyle='#162434';g.lineWidth=6;g.beginPath();g.moveTo(-42,254);g.quadraticCurveTo(206,179,455,254);g.stroke();
   g.lineWidth=2.5;
   for(let i=-1;i<=19;i++){let X=i*24,Y=216+39*((X-206)/248)**2;g.fillStyle='#142b3a';g.fillRect(X,Y,3.5,10);g.fillStyle='#ffdf84';g.beginPath();g.arc(X,Y-1,2.777,0,TAU);g.fill()}
   for(let i=0;i<1253;i++){
    let X=R()*W,Y=240+R()*120;g.fillStyle=['#f6b4596b','#dd5d6258','#26345394','#d0874e55'][i%4];g.fillRect(X,Y,4+R()*8,1.514)
   }
  }else{
   for(let p=0;p<3;p++){
    g.beginPath();g.moveTo(0,H);
    for(let j=0;j<=W;j+=3)g.lineTo(j,183+p*21+Math.sin(j*.014+p)*12-R()*13);g.lineTo(W,H);g.fillStyle=['#698f7b','#52816c','#315b49'][p];g.fill()
   }
   for(let [X,f]of [[864,.45],[491,.68],[688,1]]){
    g.save();g.translate(X,237);g.scale(f,f);
    g.fillStyle='#dec6a1';g.beginPath();g.moveTo(-28,0);g.lineTo(-14,-108);g.lineTo(14,-108);g.lineTo(28,0);g.fill();
    g.fillStyle='#9a442e';g.beginPath();g.moveTo(-24,-106);g.lineTo(0,-129);g.lineTo(24,-106);g.fill();
    for(let e=0;e<3;e++){g.fillStyle='#47332a';g.fillRect(-5,-27-e*32,10,17)}
    g.restore()
   }
   for(let i=0;i<11;i++){
    const p=-60+i*113;
    g.fillStyle=['#e27664','#ffcd72','#f396a3','#feeee2','#ca4c59','#ec9d4b'][i%6];
    g.beginPath();g.moveTo(p,230);g.lineTo(p+96,230);g.lineTo(p*2-500+210,367);g.lineTo(p*2-500,367);g.fill()
   }
   for(let j=0;j<4914;j++){
    const X=R()*W,Y=232+R()*128;g.fillStyle=['#f7e681a1','#fff9d683','#b63b4978','#793f2466'][j%4];g.fillRect(X,Y,1.33+R()*5,.821+R()*2.631)
   }
  }
 });
 const movie=canvas(W,H,g=>g.drawImage(landscape,0,0)),g=movie.getContext('2d');
 const m=material(name,movie,{wrap:false,shadow:false,flat:true});m.map.generateMipmaps=false;m.map.minFilter=T.LinearFilter;
 face(x,y,z,w,h,'#ffffff',name);
 const ripples=Array.from({length:440},()=>[R()*W,239+R()*119,R()*47,R()*TAU]);
 let prev=-100;
 k.tick((t,p,Y)=>{
  if(Math.abs(Y-y)>3.42||Math.abs(p.x-x)>19||Math.abs(p.z-z)>29||Math.abs(t-prev)<1/12)return;
  prev=t;g.drawImage(landscape,0,0);
  if(ml){
   for(let [x,y,f,a]of ripples){
    const q=x+Math.sin(a+t*1.2)*8;
    g.fillStyle=Math.abs(716-x)<26+(y-237)*.22?'#ffdc72aa':Math.sin(a+t)>.2?'#ffc38d67':'#c2858659';
    g.fillRect(q,y,4+f*.43*(1+.33*Math.sin(a+t)),1.4)
   }
   const X=((t*8+517)%1240)-110;g.save();g.translate(X,299+1.4*Math.sin(t*.6));
   g.fillStyle='#112239';g.beginPath();g.moveTo(-53,0);g.lineTo(54,0);g.lineTo(38,11);g.lineTo(-37,11);g.fill();
   g.fillRect(-34,-19,68,21);g.fillStyle='#ffc981';
   for(let i=0;i<5;i++)g.fillRect(-30+i*13,-16,10,11);
   g.restore()
  }else{
   for(let [X,f]of [[864,.45],[491,.68],[688,1]]){
    g.save();g.translate(X,237-101*f);g.scale(f,f);g.rotate(t*.362+f*3.6);
    for(let j=0;j<4;j++){
     g.rotate(PI/2);g.fillStyle='#6f412a';g.fillRect(-1,-88,3,89);g.fillStyle='#c58346';g.fillRect(1,-86,10,58);
     for(let u=0;u<7;u++){g.fillStyle='#814e2c';g.fillRect(1,-85+u*9,14,1.6)}
    }
    g.fillStyle='#523523';g.beginPath();g.arc(0,0,6.5,0,TAU);g.fill();g.restore()
   }
  }
  for(let i=0;i<7;i++){
   const X=(t*27+217+(i%4)*31)%1200-47,Y=86+14*Math.sin(t*.52+i*.65)+Math.abs(i-3)*10,S=Math.cos(t*5+i)*8;
   g.strokeStyle=ml?'#ffd9ae':'#384659';g.lineWidth=1.916;g.beginPath();g.moveTo(X-12,Y-S);g.quadraticCurveTo(X-5,Y-5,X,Y);g.quadraticCurveTo(X+3,Y-6,X+12,Y-S);g.stroke()
  }
  m.map.needsUpdate=true
 })
}
function details(){
 if(mats.cineKiosk)return;
 const screen=atlas('cineKiosk',[2,2,448,350],['自助取票','今日放映','饮品与爆米花','现场购票'],(g,w,h,t,j)=>{
  g.fillStyle='#14253a';g.fillRect(0,0,w,h);g.fillStyle='#244458';g.fillRect(0,0,w,72);
  g.fillStyle='#fce1ad';g.font='bold 37px '+F;g.fillText(t,w/2,37);
  const lines=[['选择影片','选择座位','确认取票','打 印'],['海岸线      10 : 30','八月晴空   13 : 15','一城灯火   18 : 50','回到春天   20 : 30'],['海盐焦糖爆米花','拿铁   ·   气泡水','小份双人餐','热饮'],['八月晴空      2D','一城灯火      2D','海岸线         2D','回到春天      2D']][j];
  for(let i=0;i<4;i++){
   g.fillStyle=i%2?'#1b3449':'#1d394d';g.fillRect(8,78+67*i,w-16,61);g.fillStyle=i===2?'#ffca7e':'#fcf5df';g.font='bold 27px '+F;g.fillText(lines[i],w/2,111+67*i,w-22)
  }
 });nightPaint(screen,1.38);
 placard('movieHallSigns',['检 票','取 票','卖 品','1 号厅','售 票','亲子座'],['#543443','#7b413c','#694633'],'#fce5ad',3,317,122);
 const fabric=material('auditoriumTwill',canvas(192,192,(g,w,h)=>{
  g.fillStyle='#fff';g.fillRect(0,0,w,h);
  for(let i=0;i<48;i++){g.fillStyle=i%2?'#15131c27':'#51405429';g.fillRect(i*4,0,1,192);g.fillRect(0,i*4,192,1.5)}
 }),{shadow:false});nightPaint(fabric,.255)
}
function foyer(k,x,y,z,ml){
 const band=ml?'#813c32':'#273b50',accent=ml?'#efc78d':'#82cddd',name=ml?'中影·环球影城':'星轶 STARX 影城';
 const B=(X,h,d,w,H,D,c,m='litWall')=>box(x+X,y+h,z+d,w,H,D,c,m);
 const S=(X,h,d,w,H,D,c,m='litWall')=>k.solid(x+X,y+h,z+d,w,H,D,c,m);
 const banner=ml?12.632:13.178;
 B(0,3.869,.411,22.756,1.064,.72,band);
 for(let j of [-1,1]){
  B(0,3.855+j*.541,.633,22.916,.045,.341,accent,'litDecor');
  B(j*10.47,1.713,.196,.421,3.411,.825,band);
  for(let a of [-1,1])B(j*10.47+a*.19,1.684,.624,.035,3.277,.039,accent,'litDecor')
 }
 sign(name,x,y+3.889,z+.788,banner,.881,0,{fg:ml?'#ffdfa1':'#ecfbff',shadow:false});
 for(let j=-15;j<=15;j++){
  B(j*.653,3.262,.666,.063,.081,.125,champagne,'litDecor')
 }
 // Ticket machines on one side and a glass-fronted popcorn counter on the other.
 for(let j=0;j<3;j++){
  const X=-9.279+j*1.471;
  S(X,1.008,1.392,1.053,2.024,.692,j===1?band:'#473d3c');
  B(X,1.448,1.758,.965,.938,.079,ink);
  labelFace('cineKiosk',0,x+X,y+1.463,z+1.807,.889,.797);
  B(X,.901,1.769,.838,.123,.168,accent,'litDecor');
  B(X,.643,1.762,.44,.064,.062,charcoal);
  B(X,2.061,1.411,1.084,.078,.802,accent,'litDecor')
 }
 labelFace('movieHallSigns',1,x-7.822,y+2.693,z+.288,3.72,.652);
 S(7.662,.568,1.585,5.573,1.144,1.717,band);
 B(7.662,1.183,1.585,5.697,.089,1.797,cream);
 B(7.662,.315,2.452,5.555,.038,.061,accent,'litDecor');
 for(let i=-5;i<=5;i++)B(7.654+.512*i,.746,2.461,.024,.768,.043,gold);
 for(let i=0;i<3;i++){
  const X=5.943+i*1.742;
  B(X,2.391,.342,1.681,1.117,.143,ink);
  labelFace('cineKiosk',i===1?2:1,x+X,y+2.391,z+.426,1.589,1.042)
 }
 const r=seeded(ml?571:1836);
 B(9.184,1.768,1.841,1.51,1.105,1.008,'#ffdf85','clearPane');
 B(9.184,2.343,1.841,1.603,.144,1.049,band);
 B(9.184,2.257,1.843,1.527,.055,.988,'#ffeea1','litDecor');
 for(let e of [-1,1])for(let a of [-1,1])B(9.184+e*.735,1.769,1.841+a*.499,.044,1.154,.043,gold);
 k.detail(x+8,z+1.5,y+1.561,34,3.821,()=>{
  for(let i=0;i<262;i++){
   let u=x+9.187+(r()-.5)*1.32,v=z+1.83+(r()-.5)*.797,h=y+1.252+r()*.493;
   beam([u-.018,h,v],[u+.024,h+.07,v-.027],.057,.042,i%3?'#f2c479':'#ffe9bc','litWall',5)
  }
 });
 for(let i=0;i<5;i++){
  let u=x+5.704+i*.424,v=z+2.033;
  beam([u,y+1.229,v],[u,y+1.617,v],.124,.163,i%2?band:'#b34f32','litWall',12);
  oval(u,y+1.624,v,.171,.171,paper,'litDecor',12);
  post(u,v,y+1.623,.197,.011,accent,'fine',6)
 }
 // A queue beside the centre lane rather than across the entrance.
 for(let s of [-1,1])for(let j=0;j<3;j++){
  const X=3.173*s,Z=1.426+j*1.729;
  post(x+X,z+Z,y,.092,.237,gold,'litWall',10);post(x+X,z+Z,y,.984,.033,champagne,'litWall',8);
  post(x+X,z+Z,y+.98,.091,.077,champagne,'litDecor',9);
  if(j>0)B(X,.967,Z-.864,.058,.077,1.731,band);
  k.circle(x+X,z+Z,.184,y+1.109,y)
 }
 k.name(name+' · 售票大厅',x,z+3.68,22.8,7.31,y);
 k.mark(name,x+.032,z+8.174,-.01,.124,y);
 k.mark('自助取票',x-6.612,z+5.818,-.234,.096,y);
 k.mark('爆米花柜台',x+7.218,z+5.711,.075,.034,y)
}
const cream='#fff3da';
export function movieHall(k,x,z,y,small=false){
 details();
 const w=small?16:23,d=small?12:18,ml=k.s.id==='ml',a=ml?'#742f39':'#254265',b=ml?'#b14a50':'#486888',trim=ml?'#e8a658':'#8eddea';
 const front=z+d*.5,back=z-d*.5;
 k.solid(x-w*.5,y+2.084,z,.234,4.268,d,ink);
 k.solid(x+w*.5,y+2.084,z,.234,4.268,d,ink);
 k.solid(x,y+2.084,back,w,4.268,.26,'#151a22');
 box(x,y+4.167,z,w,.207,d,'#131824','solid');
 plane(x,y+.033,z,w-.148,d-.083,ml?'#743442':'#293553','auditoriumTwill',2.82);
 box(x,y+2.146,back+.166,14.951,3.746,.13,'#121725','litWall');
 projection(k,x,y+2.199,back+.253,13.573,3.232,ml);
 const r=seeded(67128);
 for(let s of [-1,1]){
  k.solid(x+s*(w*.25+1.01),y+1.706,front,w*.5-2.025,3.416,.298,'#312e33','litWall');
  box(x+s*2.05,y+1.694,front+.157,.139,3.333,.167,trim,'litDecor');
  sign('出口',x+s*2.823,y+2.713,front-.174,1.165,.492,PI,{bg:'#186b52',fg:'#e3ffdd'});
  for(let j=0;j<25;j++){
   const X=x+s*(w*.5-.193),Z=back+.429+j*.692;
   box(X,y+2.031,Z,.112+j%2*.119,4.002,.736,j%2?'#302b35':'#232331','auditoriumTwill',2.344);
   if(j%5===2)box(X-s*.189,y+1.891,Z,.041,.87,.069,trim,'litDecor')
  }
  for(let j=0;j<12;j++){
   let X=x+s*(7.09+j*.316);
   box(X,y+2.03,back+.448+.116*Math.cos(j*2.56),.344,4.062,.322,j%2?a:shade(a,.7),'auditoriumTwill',1.62)
  }
  for(let i=0;i<5;i++){
   const Z=z+(i-2)*1.589;
   k.wall(x+s*w*.24,Z,w*.345,.617,y+1.42,y-.011);
   for(let j=0;j<5;j++){
    let X=x+s*w*.24+w*.068*(j-2);
    box(X,y+.334,Z,w*.056,.639,.628,'#282634','litWall');
    box(X,y+.552,Z-.085,w*.057,.206,.664,a,'auditoriumTwill',1.2);
    box(X,y+.834,Z+.257,w*.06,1.044,.194,b,'auditoriumTwill',1.232);
    box(X,y+1.314,Z+.221,w*.057,.144,.239,a,'auditoriumTwill',2.216);
    box(X,y+1.149,Z+.362,w*.047,.134,.023,ml?'#803a41':'#263a55','litWall');
    for(let t of [-1,1]){
     let u=X+t*w*.029;
     box(u,y+.659,Z,.107,.162,.707,charcoal,'litWall');
     ring(u,y+.751,Z-.234,.064,.064,.044,.044,gold,'litWall',0,TAU,9)
    }
   }
   box(x+s*1.391,y+.064,Z,.077,.04,.272,trim,'litDecor')
  }
  box(x+s*1.285,y+.046,z,.056,.022,11.62,trim,'litDecor')
 }
 for(let i=0;i<131;i++)box(x+(r()-.5)*21,y+4.049,z+(r()-.5)*17.73,.028,.027,.026,ml?paper:'#afc9fb','litDecor');
 for(let j=-3;j<=3;j++)box(x,y+3.986,z+2.21*j,w-.641,.134,.206,'#232937','solid');
 halls.push({s:k.s,x,y,z,w,d,title:ml?'一城灯火':'八月晴空'});
 k.name('电影放映厅',x,z,w,d,y);
 k.mark('影厅',x,z+4.81,.01,.046,y);
 foyer(k,x,y,front,ml)
}
