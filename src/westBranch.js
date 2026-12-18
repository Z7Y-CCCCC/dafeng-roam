// 长安公园北岸与北大街的两端。照片与影像只供核对，面材均在本地绘制。
import {T,mats,material,canvas,grain,plane,face,quad,beam,post,strip,poly,oval,ring} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
import {nightPaint,atlas,labelFace,F} from './urbanPaint.js';
import {customFronts} from './civicPlaces.js';
import {livingTree} from './foliage.js';
import {register,streets,bin,wet,onRoad,touchesOutline} from './town.js';
import {branchRoad,station,local,rect,westBranchBlocks,branchPaths,westBranchLaneEdges,hotelBase,eastStone,northStone,venueStone} from './westBranchPlan.js';
const W='#ffffff',chalk='#e8e4da',slate='#57626a',ink='#26343e',ash='#a5acae',both=[-1,1];
const world=(o,u,y,v)=>{const {x,z}=local(o,u,v);return [x,y,z]};
function panel(o,u,y,v,w,h,c,m='fine',a=1,b=1){
 const {x,z}=local(o,u,v);face(x,y,z,w,h,c,m,-o.a,a,b)
}
function floor(o,u,v,w,d,y,c,m='base',tile=0){
 const {x,z}=local(o,u,v);plane(x,y,z,w,d,c,m,tile,o.a)
}
function solid(o,x,y,z,w,h,d,c,m='fine',tile=0){
 const u=x-w*.5,v=x+w*.5,l=y-h*.5,r=y+h*.5,n=z-d*.5,s=z+d*.5;
 const q=(u,h,v)=>world(o,u,h,v),uv=(a,b)=>tile?[0,0,a/tile,0,a/tile,b/tile,0,b/tile]:undefined;
 const p=[q(u,l,s),q(v,l,s),q(v,r,s),q(u,r,s),q(u,l,n),q(v,l,n),q(v,r,n),q(u,r,n)];
 const surf=(a,b,e,f,W,H)=>quad([p[a],p[b],p[e],p[f]],c,m,uv(W,H));
 surf(0,1,2,3,w,h);surf(5,4,7,6,w,h);surf(1,5,6,2,d,h);surf(4,0,3,7,d,h);
 surf(3,2,6,7,w,d);if(l>.17)surf(4,5,1,0,w,d)
}
function sides(b){
 return b.outline.map(([x,z],i,P)=>{
  const [X,Z]=P[(i+1)%P.length];
  return {x:(x+X)*.5,z:(z+Z)*.5,a:Math.atan2(z-Z,x-X),width:Math.hypot(X-x,Z-z),i}
 })
}
const arcBand='#f0ebe0',tan='#b9af9e',smoke='#665d5a',cocoa='#503f3c',roofGold='#d5a859';
const rod=(A,B,r,c,m='fine',n=6)=>beam(A,B,r,r,c,m,n);
const tag=(o,u,y,v,w,h,id,c=W)=>{const p=local(o,u,v);labelFace('wbPlaques',id,p.x,y,p.z,w,h,-p.a,c)};
export function paint(){
 if(mats.wbTile)return;
 const R=seeded(164688);
 const make=(id,w,h,draw,opts={})=>material(id,canvas(w,h,(g,w,h)=>{
  const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const grad=(y,h,cols)=>{let d=g.createLinearGradient(0,y,0,y+h);cols.forEach((c,i)=>d.addColorStop(i/(cols.length-1),c));return d};
  draw(g,w,h,r,grad)
 },true),opts);
 make('wbTile',384,384,(g,w,h,r)=>{
  r(0,0,w,h,'#b5ada2');
  for(let a=0;a<6;a++)for(let b=0;b<6;b++){
   const x=a*64,y=b*64,j=231+Math.floor(R()*10);
   r(x+.54,y+.54,63.05,63.05,'rgb('+j+','+(j-3)+','+(j-9)+')');
   r(x+.6,y+1,63,.705,'#fffbf5');r(x+.63,y+1,.805,63,'#f9f8f3');
   if(R()<.19)r(x+R()*60,y+1,1.1,R()*44,'#6c634815')
  }grain(g,w,h,9,R)
 });
 // Reflected sky, dark sill and curtains are part of the repeating module;
 // the projecting piers, awning, letters and arches are separate geometry.
 nightPaint(make('wbBays',512,512,(g,w,h,r,gradient)=>{
  r(0,0,w,h,'#ded8cd');
  for(let j=0;j<2;j++)for(let a=0;a<2;a++){
   const x=a*256,y=j*256;
   for(let k=0;k<4;k++){
    r(x+k*64,y,1.5,256,'#918d835d');r(x,y+k*64,256,1.6,'#908c8352')
   }
   r(x+22,y+24,212,169,'#a8a194');r(x+24,y+28,208,161,'#253039');
   const colors=[['#192d3f','#5e8099','#3f5667','#172532'],['#29383e','#85a1ba','#536d7e','#24323d'],['#192631','#5a778a','#495c65','#1c2a32'],['#243846','#aac5d8','#779aaf','#344756']][a+2*j];
   r(x+32,y+36,192,145,gradient(y+36,145,colors));
   r(x+39,y+81,32,98,'#f5f1de22');r(x+80,y+81,43,98,'#26313e24');
   for(let u of [33,105,151,220]){r(x+u,y+33,4,151,'#263540');r(x+u+4,y+34,1.5,151,'#94a7ae')}
   r(x+29,y+76,199,5,'#2b3239');r(x+29,y+81,199,1.7,'#a3b3bb');
   r(x+19,y+188,219,5,'#ada799');r(x+17,y+193,222,4,'#fcf7ed');
   r(x+19,y+197,218,9,gradient(y+197,9,['#392b2044','#342f2700']));
   if(a+j===1){r(x+39,y+147,180,2.9,'#96a6a4');for(let i=0;i<14;i++)r(x+40+i*13.5,y+147,1.8,37,'#94a4a0')}
  }grain(g,w,h,6,R)
 },{shadow:false}),.54,true);
 nightPaint(make('wbCurtain',512,384,(g,w,h,r,gradient)=>{
  r(0,0,w,h,gradient(0,h,['#344755','#486e88','#839eb0','#4b6378','#283949']));
  for(let j=0;j<8;j++){
   let x=j*64;
   r(x,0,64,h,['#29344018','#e7f5fd0f','#091d332a','#aabdc61f'][j%4]);
   for(let i=0;i<4;i++){
    const y=i*96;r(x,y,64,5,'#253541');r(x,y+5,64,1.8,'#8e9ba3');
    if(R()<.29)r(x+6,y+8,50,74,'#cad1d02b');
    r(x+7,y+69,50,17,'#2739483d')
   }
   r(x,0,3.3,h,'#1b2b36');r(x+3,0,1.2,h,'#b1bfc3');r(x+62,0,1.23,h,'#61737e')
  }grain(g,w,h,4,R)
 },{shadow:false}),.69,true);
 nightPaint(make('wbGlassDoor',512,384,(g,w,h,r,gradient)=>{
  r(0,0,w,h,gradient(0,h,['#191b20','#25333e','#3b5665','#223949','#314049']));
  for(let i=0;i<6;i++){
   const x=i*w/6;
   r(x+3,29,78,344,i===2||i===3?'#1f263947':'#668a9821');
   r(x+4,75,18,201,'#2128308d');r(x+26,86,2,279,'#97aab042');
   r(x,0,7,384,'#29262a');r(x+7,0,2,384,'#938071');
   r(x+10,198,71,9,'#325a79');r(x+20,202,42,1.5,'#e3efeccc');
   if(i===0||i===5){r(x+19,103,52,71,'#ece8df20');r(x+22,106,47,68,'#98b5bd50')}
  }
  r(0,64,w,8,'#27262b');r(0,72,w,1.3,'#998f7b');r(0,372,w,12,'#292a2f');
  for(let x of [236,275]){r(x,175,4.8,96,'#a4a093');r(x+2,176,2,94,'#ebe4d6')}
  grain(g,w,h,5,R)
 },{shadow:false}),.47,true);
 make('wbShell',384,384,(g,w,h,r,gradient)=>{
  r(0,0,w,h,'#bdbcb7');
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=96*i,y=96*j;r(x+8,y+11,81,65,'#65686a');
   r(x+9,y+14,76,61,gradient(y+12,62,['#171d21','#252831','#38393b']));
   r(x+7,y+77,82,3,'#e4e0d8');r(x,y+92,96,2,'#959590');
   for(let q=0;q<7;q++)r(x+7+R()*80,y+77,.9+R()*2,3+R()*16,'#554b3b26');
   if(R()<.36)r(x+10,y+51,75,3,'#545956')
  }grain(g,w,h,17,R)
 });
 make('wbAwning',384,128,(g,w,h,r,gradient)=>{
  r(0,0,w,h,gradient(0,h,['#c3b2b3','#ece1da','#decfd0','#c7b2b9']));
  for(let x=0;x<w;x+=32){r(x,0,.95,h,'#5e47483c');r(x+1,0,.62,h,'#ffefe8')}
  grain(g,w,h,9,R)
 },{side:T.DoubleSide,shadow:false});
 nightPaint(atlas('wbPlaques',[1,4,1024,140],['长 安 公 园','大 丰 华 东 国 际 会 议 中 心','East China International Conference Center','长安公园'],(g,w,h,s,j)=>{
  g.fillStyle='#ffffff';g.font=j===0||j===3?'bold 116px KaiTi,STKaiti,serif':j===1?'bold 85px '+F:'600 61px Arial';
  g.fillText(s,w/2,h*.549,w*.937)
 },{alphaTest:.28}),.41);
 make('wbKnot',256,384,(g,w,h,r)=>{
  const loop=(x,y,a,b,c,m)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.strokeStyle=c;g.lineWidth=m;g.stroke()};
  for(let i=0;i<2;i++){
   let X=i?193:63;
   loop(X,103,51,45,'#bc1923',12);loop(X,103,31,25,'#cb2c2d',7);
   g.save();g.translate(X,168);g.rotate(i?-.071:.071);
   for(let a=-13;a<=13;a+=3)r(a,0,3.8,199+(i?1:-1)*a*.39,a%2?'#d6232b':'#b82123');
   r(-16,1,32,8,'#e6a743');g.restore()
  }
  loop(128,51,19,40,'#cf2726',7);loop(128,151,19,40,'#cf2726',7);
  g.save();g.translate(128,103);g.rotate(PI/4);
  r(-53,-53,106,106,'#b32120');for(let j=-53;j<=53;j+=12){r(j,-56,6,112,'#e63b32');r(-56,j,112,5,'#d32c26')}
  g.restore()
 },{side:T.DoubleSide,alphaTest:.38,shadow:false});
 // Coarse mineral clouds, angular mica and pin-sized grains. Every mark at
 // a tile boundary is also painted on its opposite edge. Neither of these
 // surfaces shares grout lines with the building or the paving.
 for(const sand of [true,false])make(sand?'wbSand':'wbRock',384,384,(g,w,h,r)=>{
  r(0,0,w,h,sand?'#f4eddf':'#eee9e3');
  const q=seeded(sand?187342:217934);
  for(let i=0;i<(sand?342:672);i++){
   const x=q()*w,y=q()*h,b=2+q()*q()*(sand?21:33),a=b*(sand?.24+q()*.58:.56+q()*.53);
   g.fillStyle=q()<.5?(sand?'#67573109':'#58494010'):(sand?'#fffbea41':'#fffdfa4c');
   const angle=sand?q()*.26-.19:q()*PI;
   for(const u of [0,x<b?w:x>w-b?-w:0].slice(0,x<b||x>w-b?2:1))
    for(const v of [0,y<b?h:y>h-b?-h:0].slice(0,y<b||y>h-b?2:1)){
     g.beginPath();g.ellipse(x+u,y+v,b,a,angle,0,TAU);g.fill()
    }
  }
  const tints=sand?['#9a83534a','#69583932','#fffbeaab','#d5b0744b']:['#70595354','#594b4654','#5e585884','#fffaffdc','#b59b947c'];
  for(let i=0;i<(sand?4620:8930);i++){
   const x=q()*w,y=q()*h,b=(sand?.44:.78)+q()**3*(sand?1.4:3.05);
   r(x,y,b,b*(.44+q()*.8),tints[Math.floor(q()*tints.length)])
  }
  grain(g,w,h,sand?34:41,q)
 },{shadow:!sand});
 make('wbLattice',192,96,(g,w,h,r)=>{
  const pair=(c,n,dy)=>{
   g.strokeStyle=c;g.lineWidth=n;g.beginPath();
   for(let j=-1;j<=2;j++)for(let s of both){
    g.moveTo(j*96,11+dy);g.lineTo(j*96+s*48,82+dy)
   }g.stroke()
  };
  pair('#807e70',6,1.5);pair('#eee9d7',4,0);
  for(let y of [7,81]){r(0,y,w,8,'#898476');r(0,y,w,5,'#f4f2e5')}
 },{side:T.DoubleSide,alphaTest:.31,shadow:false})
}
// Moulding built in relief, with a cusp above every two upper windows.
function cusp(o,u,y,s,w,h,c=arcBand){
 const U=[-.5,-.483,-.433,-.354,-.257,-.158,-.066,0,.066,.158,.257,.354,.433,.483,.5];
 const Y=[0,.22,.393,.5,.556,.63,.769,1,.769,.63,.556,.5,.393,.22,0];
 for(let i=1;i<U.length;i++){
  const x=u+w*U[i-1],X=u+w*U[i],l=y+h*Y[i-1],r=y+h*Y[i];
  const A=(x,y,z)=>world(o,x,y,z);
  quad([A(x,l,s),A(X,r,s),A(X,r+.159,s),A(x,l+.159,s)],c,'fine');
  quad([A(x,l,s-.178),A(X,r,s-.178),A(X,r,s),A(x,l,s)],'#938575','fine')
 }
}
function canopy(o,u,v,w,color=W){
 const h=3.64,A=(x,y,z)=>world(o,u+x,y,v+z);
 for(let j=0;j<4;j++){
  const point=(a,l)=>A(l*w/2,h-.489*(1-Math.cos(a*PI/8)),.28+.972*Math.sin(a*PI/8));
  quad([point(j+1,-1),point(j+1,1),point(j,1),point(j,-1)],color,'wbAwning',[0,j/4,1,j/4,1,(j+1)/4,0,(j+1)/4])
 }
 panel(o,u,3.104,v+1.255,w,.156,color,'wbAwning');
 for(let s of both)rod(A(s*w*.492,2.94,.178),A(s*w*.492,3.15,1.164),.025,'#7f7677')
}
function shopRow(b,k){
 const short=b.type==='turnShop',curve=b.type==='arc';
 if(!k)poly(b.outline,b.h,'#8c8980','fine');
 for(const p of sides(b)){
  const w=p.width,front=curve?p.i>0&&p.i<b.outline.length-1:p.i===2;
  const n=curve&&front?1:front&&b.bays?2*b.bays:Math.max(2,Math.round(w/3.82)),unit=w/n;
  if(!k){
   panel(p,0,2.436,0,w,4.872,'#5a4f4d','wbTile',w/4.26,1.277);
   panel(p,0,4.236,.043,w,1.168,'#3f3437');
   solid(p,0,4.842,.082,w+.024,.119,.288,'#403b3a');
   if(!short){
    panel(p,0,4.871+(b.h-4.871)/2,0,w,b.h-4.871,'#faf7f3','wbTile',w/4.28,1.901);
    if(front||p.i===0)panel(p,0,7.734,.039,w-.014,5.791,W,'wbBays',n,1);
    const top=front&&!curve&&n>7;
    solid(p,0,b.h-.146,.12,w+.044,.189,.353,'#eeeae1');
    if(top)for(let j=0;j<n-2;j+=6){
     const a=Math.min(4,n-j-1.5);if(a<1)continue;
     solid(p,-w*.5+(j+1.36+a/2)*unit,b.h+.137,-.228,a*unit,.621,.693,chalk,'wbTile',4.23);
     solid(p,-w*.5+(j+1.36+a/2)*unit,b.h+.5,-.161,a*unit+.147,.111,.879,'#f0ece3')
    }
   }else{
    panel(p,0,5.683,.007,w,1.766,'#756869','wbTile',w/4,.46);
    solid(p,0,b.h,.075,w+.014,.178,.309,'#463f40')
   }
   if(!front)continue;
   for(let j=0;j<n;j++){
    const u=(j+.5)*unit-w/2;
    panel(p,u,1.796,.034,unit-.626,3.31,W,'wbGlassDoor');
    const col=u-unit*.5;
    solid(p,col,1.982,.057,.446,3.842,.292,'#675952','wbTile',3.4);
    if(!short){
     solid(p,col,7.859,.057,.429,5.979,.326,chalk,'wbTile',3.7);
     solid(p,col,10.837,.077,.601,.27,.443,'#ddd7cb');
     cusp(p,u,10.916,.253,unit,1.103)
    }
   }
  }else if(front){
   solid(p,0,.123,.367,w,.173,.763,'#b7b3a7','wbTile',3.85);
   if(!short){
    solid(p,0,7.344,.33,w,.028,.04,'#bf954e');
    for(let j=0;j<=n;j++){
     const col=-w/2+j*unit;
     solid(p,col,7.312,.182,.047,.061,.352,'#957b4e');
     solid(p,col,10.703,.092,.543,.069,.425,'#a59887');
     solid(p,col,10.984,.087,.654,.091,.515,'#e6dfd6');
     solid(p,col,4.562,.066,.573,.246,.36,'#514842');
     solid(p,col,.371,.109,.581,.216,.424,'#655a53')
    }
   }
   for(let j=0;j<n;j++){
    const u=(j+.5)*unit-w*.5;
    if(!short&&!(b.type==='secondRow'&&j>=8&&j<10))canopy(p,u,0,unit-.112,b.type==='secondRow'&&j===16?'#4d678c':W);
    for(let s of both)solid(p,u+.144*s,1.395,.085,.027,.692,.062,'#c5bca7');
    solid(p,u,.184,.756,unit-.439,.043,.041,'#ddd7c9')
   }
  }
 }
}
function board(q,k){
 const p={x:q.fx,z:q.fz,a:-q.angle};
 if(!k){
  solid(p,0,q.y,-.149,q.w,q.height+.042,.271,'#483b3b');
  labelFace(q.tint,q.number,q.fx,q.y,q.fz,q.w-.022,q.height,q.angle)
 }else{
  solid(p,0,q.y+q.height/2+.015,-.073,q.w+.019,.038,.194,'#918984');
  for(let s of both)solid(p,(q.w/2-.182)*s,q.y,-.188,.071,q.height+.082,.229,'#564a42')
 }
}
function block(b,k){
 if(['firstRow','secondRow','westEnd','backRow','arc','turnShop'].includes(b.type))return shopRow(b,k);
 if(b.type==='arch')return arch(b,k);
 if(b.type==='portico')return portico(b,k);
 if(b.type==='hotel'||b.type==='hotelWing')return mainWing(b,k);
 return officeShell(b,k)
}
export function initWestBranch(entry){
 const put=(o,fn)=>{const c=entry(o.x,o.z);(c.westBranch??=[]).push(fn)};
 for(const b of westBranchBlocks)put(b,k=>block(b,k));
 for(const q of customFronts('westBranch'))put({x:q.fx,z:q.fz},k=>board(q,k));
 initGrounds(put)
}
export function* drawWestBranch(tasks,detail){
 paint();yield;
 for(const fn of tasks){fn(detail);yield}
}
function crownTop(o,h,w,k){
 const H=w*.803;
 if(!k){
  solid(o,0,h+.097,0,w+.257,.229,w+.265,'#e7e2d9');
  solid(o,0,h+.339,0,w*.936,.253,w*.936,tan);
  const at=(i,t,r)=>world(o,r*Math.cos(i*PI/4),h+.392+t*H,r*Math.sin(i*PI/4));
  for(let i=0;i<8;i++)for(let [t,u,v,g]of [[0,.199,.398,.464],[.199,.435,.464,.273],[.435,.802,.273,.106],[.802,.972,.106,.033]]){
   const f=a=>(a%2?.662:1)*w;
   quad([at(i+1,t,f(i+1)*v),at(i,t,f(i)*v),at(i,u,f(i)*g),at(i+1,u,f(i+1)*g)],i%2?'#d89f4a':'#f5c56e','fine')
  }
  post(o.x,o.z,h+.362+H*.928,.778,.068,roofGold,'fine',6)
 }else{
  solid(o,0,h-.086,0,w+.125,.064,w+.125,'#8e7762')
 }
}
function arch(b,k){
 const w=b.W/2,d=b.D/2,h=b.h,y0=19.92,hi=55.32,open=11.63;
 if(k){
  for(let i=-4;i<=4;i++){
   let u=2.739*i;panel(b,u,58.339,d+.109,2.14,4.662,'#b7d1e4','wbCurtain',.225,.51);
   cusp(b,u,60.753,d+.285,2.62,.61)
  }
  for(let s of both)for(let dx of [12.157,16.33,17.472])solid(b,s*dx,35.69,d+.377,.147,52.39,.129,arcBand);
  return
 }
 solid(b,0,y0*.5,0,b.W,y0,b.D,'#d8cbb5','wbTile',5.086);
 for(let s of both){
  const x=s*((w+open)*.5),width=w-open;
  solid(b,x,(h+y0)*.5,0,width,h-y0,b.D,W,'wbTile',5.086);
  solid(b,x,h-.424,0,width+.263,1.43,b.D+.55,chalk,'wbTile',5.086);
  const j=local(b,x,d+.076);panel(j,0,38.88,.054,3.12,41.63,'#a6c4db','wbCurtain',.31,3.262);
  solid(j,0,38.827,.011,3.618,42.54,.061,'#cbc5bd','wbTile',5.061);
  cusp(j,0,59.71,.205,3.98,1.021);
  for(let a of both){
   const u=x+a*2.893;
   solid(b,u,35.8,d+.147,.421,53.28,.426,'#f0eae0','wbTile',4.82)
  }
  solid(b,x,64.22,.161,5.365,2.418,5.772,chalk,'wbTile',5.043);
  crownTop(local(b,x,.161),65.38,5.511,0)
 }
 solid(b,0,(h+hi)*.5,0,open*2,h-hi,b.D,W,'wbTile',5.086);
 solid(b,0,h+.072,0,2*w+.732,.447,2*d+.773,'#e0d8cc');
 solid(b,0,55.855,d+.287,2*open+.286,.447,.664,'#e6ddd0');
 solid(b,0,62.682,d+.254,2*open+.362,.435,.578,'#c4bbaf');
 solid(b,0,62.955,d+.212,2*open+.64,.203,.745,arcBand);
 // The portal is a through-opening, not a blue arch decal: both sky and
 // the buildings behind it remain visible when approaching around the bend.
 const y=x=>hi-12.62*(1-Math.sqrt(Math.max(0,1-Math.abs(x/open)**1.37)));
 const Q=(x,h,v)=>world(b,x,h,v);
 for(let j=0;j<36;j++){
  let a0=(j-18)*PI/36,a1=(j-17)*PI/36,x=open*Math.sin(a0),X=open*Math.sin(a1),l=y(x),r=y(X);
  const V=(x,y)=>[x/5.086,y/5.086];
  quad([Q(x,l,d),Q(X,r,d),Q(X,hi,d),Q(x,hi,d)],W,'wbTile',[...V(x,l),...V(X,r),...V(X,hi),...V(x,hi)]);
  quad([Q(X,r,-d),Q(x,l,-d),Q(x,hi,-d),Q(X,hi,-d)],W,'wbTile',[...V(X,r),...V(x,l),...V(x,hi),...V(X,hi)]);
  quad([Q(x,l,-d),Q(X,r,-d),Q(X,r,d),Q(x,l,d)],'#b59a77','wbTile',[0,0,.437,0,.437,4.87,0,4.87]);
  quad([Q(x,l,d+.104),Q(X,r,d+.104),Q(X,r+.279,d+.104),Q(x,l+.279,d+.104)],'#e4bf79','fine');
  quad([Q(x,l+.29,d+.079),Q(X,r+.29,d+.079),Q(X,r+.62,d+.079),Q(x,l+.62,d+.079)],'#e8e2d3','fine')
 }
 for(let s of both)solid(b,s*open,31.25,d+.054,.113,22.77,.114,'#e0ba83')
}
function portico(b,k){
 const d=b.D/2,w=b.W;
 if(!k){
  solid(b,0,10.887,0,w,21.774,b.D,W,'wbTile',4.411);
  panel(b,0,5.383,d+.05,w-.23,10.515,'#73858f','wbCurtain',2.8,1);
  solid(b,0,16.58,d+.17,33.64,6.462,.46,'#b3a9a0');
  panel(b,0,16.58,d+.421,32.39,5.34,'#443f3a');
  solid(b,0,21.87,.034,w+.771,.384,b.D+.565,'#dfdacf');
  for(let s of both){
   const o=local(b,s*(w/2-.933),d-.669);
   solid(o,0,11.275,0,3.112,22.55,2.031,chalk,'wbTile',4.32);
   panel(o,0,11.018,1.051,2.097,20.356,'#aac3d4','wbCurtain',.153,1.74);
   cusp(o,0,21.351,1.257,2.678,.813)
  }
  const P=[[-25.18,0],[-25.18,6.63],[-17.33,14.03],[-10.132,16.02],[10.132,16.02],[17.33,14.03],[25.18,6.63],[25.18,0]];
  const point=(i,h,f=1)=>world(b,P[i][0]*f,h,d+P[i][1]*f);
  poly(P.map((p,i)=>{let [x,y,z]=point(i,8.217);return [x,z]}),8.217,'#544437','fine');
  for(let i=0;i<P.length-1;i++){
   quad([point(i,8.22),point(i+1,8.22),point(i+1,9.046),point(i,9.046)],'#684d3f','fine');
   quad([point(i,9.046),point(i+1,9.046),point(i+1,10.79,.711),point(i,10.79,.711)],'#725a4c','wbCurtain',[0,0,1,0,1,.533,0,.533])
  }
  const cap=P.map((p,i)=>{let [x,y,z]=point(i,10.79,.711);return [x,z]});poly(cap,10.79,'#806f64','fine');
  for(let u of [-18.76,-8.22,8.22,18.76]){
   solid(b,u,4.135,d+6.24,1.09,8.27,1.082,'#544843','wbTile',4.83);
   solid(b,u,7.961,d+6.24,1.43,.626,1.466,'#9d8e71')
  }
  floor(b,0,d+10.28,51.25,23.31,.0502,'#c0b8ad','plaza',5.63);
  floor(b,0,d+6.551,52.7,24.18,.054,'#525355','lowAO')
 }else{
  for(let i=-4;i<=4;i++){
   let x=i*3.98;
   solid(b,x,3.045,d+.169,.182,6.081,.261,'#756352');
   solid(b,x,8.156,d+6.126,.539,.142,.544,'#ffead4','litDecor')
  }
  for(let i=-3;i<=3;i++){
   solid(b,i*3.172,1.999,d+.131,3.001,3.992,.127,'#544842');
   panel(b,i*3.172,1.873,d+.208,2.823,3.552,'#bac6ca','wbGlassDoor')
  }
 }
}
function mainWing(b,k){
 const {D:d,W:w,h}=b,wing=b.type==='hotelWing';
 if(!k){
  solid(b,0,h/2,0,w,h,d,W,'wbTile',5.127);
  solid(b,0,h+.093,0,w+.667,.367,d+.761,'#dfdbcf');
  solid(b,0,h-.662,0,w+.27,.326,d+.366,'#cfc6b9');
  if(wing){
   const u=b.edge*(w/2-2.653);solid(b,u,h+.137,-.151,5.183,1.546,d+.48,chalk,'wbTile',5.23);
   crownTop(local(b,u,0),h+.914,4.89,0)
  }
 }
 for(let p of sides(b)){
  const W=p.width,n=Math.round((W-1.34)/3.47),width=(W-1.34)/n;
  if(!k){
   panel(p,0,5.192,.035,W-1,10.014,'#94a8bb','wbCurtain',(W-1)/13,1);
   panel(p,0,(h+9.29)/2,.039,W-1.34,h-11.53,'#fdfbfa','wbBays',n/2,(wing?11:12)/2);
   solid(p,0,9.863,.129,W+.057,.36,.358,'#d7cdbd');
   for(let j=0;j<=n;j++){
    const u=(j-n/2)*width;
    solid(p,u,(h+9.2)/2,.1,j%3?.317:.651,h-10.383,.298,'#fbf8ee','wbTile',4.28)
   }
  }else if(p.i===2||p.i===3&&b.edge<0||p.i===1&&b.edge>0){
   const N=Math.round(W/5.244),d=W/N;
   for(let j=0;j<N;j++){
    const u=(j-(N-1)/2)*d;
    solid(p,u-d*.5,4.997,.089,.407,9.975,.49,chalk,'wbTile',4.27);
    cusp(p,u,9.024,.421,d,.798);
    solid(p,u,9.846,.198,d,.134,.384,'#d0c6b6')
   }
  }
 }
}
function officeShell(b,k){
 let {W:w,D:d,h,type}=b;
 const tower=type==='business',skeleton=type==='unclad'||type==='incomplete',short=type==='kiosk'||type==='hut',civic=type==='admin'||type==='businessAnnex',round=type.endsWith('Round');
 if(!k)poly(b.outline,h,round?'#aaaeb1':'#918f88','fine');
 for(let p of sides(b)){
  const width=p.width;
  if(skeleton){
   if(!k){
    panel(p,0,h/2,.004,width,h,W,'wbShell',Math.max(1,Math.round(width/4.13))/4,Math.ceil(h/4.69)/4);
    for(let j=0;j<3;j++)solid(p,0,h-j*.215,.049,width+.015,.158,.181,j?'#8c8c85':'#bcbfb8');
    if(type==='unclad'&&p.i===2){
     for(let i=0;i<=Math.round(width/4.1);i++)solid(p,-width*.5+i*(width/Math.round(width/4.1)),4.481,.089,.247,8.941,.383,'#c2bfb5','wbTile',4.71);
     solid(p,0,4.118,.084,width+.013,.538,.288,'#b6b5af','wbTile',4.711);
     if(b.pediment){
      solid(p,0,8.657,.111,13.56,4.632,1.329,'#a5a5a0','wbTile',5.32);
      panel(p,0,8.777,.785,11.89,3.152,'#424442');cusp(p,0,10.083,.832,13.71,2.62,'#c4c0b8');
      for(let j=-9;j<9;j++){const x=j*.744;solid(p,x+.372,10.433+1.069*(1-Math.abs((j+.5)/9)),.032,.746,.74+2.138*(1-Math.abs((j+.5)/9)),1.226,'#aba8a0','wbTile',4.3)}
     }
    }
   }continue
  }
  if(short){
   if(k)continue;
   const kiosk=type==='kiosk';panel(p,0,h/2,0,width,h,kiosk?'#635554':'#c3beb4','wbTile',width/4.3,h/4.3);
   solid(p,0,h,.094,width+.341,.197,.384,kiosk?'#413a3b':'#676864');
   panel(p,0,h*.559,.034,width*.63,h*.38,'#a6b5b9','wbCurtain',Math.max(.21,width/11),.231);
   continue
  }
  if(tower||civic){
   if(!k){
    panel(p,0,h*.5,0,width,h,tower?'#8296a5':'#a3aeb5','wbCurtain',width/12,h/14.82);
    const n=Math.round(width/(tower?2.317:3.221));
    if(p.i%2===0){
     for(let i=0;i<=n;i++){
      const u=(i/n-.5)*width;
      solid(p,u,h/2+.456,.199,tower?.666:.719,h-.649,.752,tower?'#c4c3bf':'#d2c8bf','wbTile',5.011)
     }
    }else for(let j=1;j<h/3.836;j++)solid(p,0,3.836*j,.179,width+.174,.201,.411,tower?'#425461':'#71767a');
    solid(p,0,h,.028,width+.177,.488,.563,'#798185')
   }else if(p.i===2){
    solid(p,0,5.32,.624,width*.69,.221,3.265,'#536472');
    panel(p,0,2.735,.618,width*.61,5.15,W,'wbGlassDoor',Math.round(width/7.89),1)
   }continue
  }
  if(round){
   if(!k){
    panel(p,0,h*.5,0,width+.028,h,'#bacad2','wbCurtain',.375,1);
    for(let y of [.332,h*.347,h*.661,h-.354])solid(p,0,y,.159,width+.183,.721,.433,'#c9c9c6','wbTile',4.271);
    solid(p,width/2,h/2,.218,.165,h,.189,'#99a7ad');
    const A=world(p,-width/2,h+.086,0),B=world(p,width/2,h+.086,0);
    rod(A,B,.12,'#707f81')
   }else{
    solid(p,0,h-.267,.315,width+.221,.104,.264,'#768489');
    panel(p,0,1.974,.067,width-.285,3.118,W,'wbGlassDoor')
   }continue
  }
  // Smaller stone wings and the faceted tower across the library drive.
  const faceted=type==='faceted',n=Math.max(1,Math.round(width/5.843));
  if(!k){
   panel(p,0,h/2,.015,width+.017,h,'#f0ece4','wbTile',width/4.672,h/4.672);
   solid(p,0,h-.17,.108,width+.218,.479,.541,chalk);
   solid(p,0,h-.715,.105,width+.114,.149,.372,'#a89f92');
   solid(p,0,h*.469,.114,width+.144,.441,.416,'#cfc8bd');
   for(let j=0;j<n;j++){
    const u=(j+.5-n/2)*width/n;
    panel(p,u,h*.675,.043,width/n-.919,h*.302,faceted?'#53514b':'#b5bdc3','wbCurtain',.341,.494);
    panel(p,u,h*.239,.045,width/n-1.155,h*.385,faceted?'#58524e':'#a0a4a9','wbCurtain',.323,.523);
    solid(p,u-width/(2*n),h*.475,.117,.443,h*.917,.541,'#e8e3da','wbTile',5.091)
   }
  }else{
   for(let j=0;j<n;j++){
    const u=(j+.5-n/2)*width/n;
    cusp(p,u,h*.819,.363,width/n-.168,.768);
    if(faceted){
     solid(p,u,h*.501,.311,width/n-.476,.151,.212,'#d3caba');
     for(let i=-4;i<=4;i++)solid(p,u+i*width/n*.096,h*.492,.295,.137,.844,.134,'#d0c9be')
    }
   }
  }
 }
 if((type==='faceted'||type==='westPavilion'||type==='banquet')&&!k){
  const a=type==='faceted'?[1,2,3,6]:[2,3];
  for(let j of a){
   const [x,z]=b.outline[j],q={x,z,a:b.a};
   const r=type==='faceted'?4.27:3.814;
   solid(q,0,(h+4.5)/2,0,r,h+4.5,r,'#f0ece4','wbTile',4.42);
   solid(q,0,h+2.89,0,r+.399,.221,r+.399,'#d3cec4');
   for(let t=0;t<4;t++){const p=local(q,0,0,t*PI/2);panel(p,0,h+2.91,r/2+.04,1.225,1.755,'#62584b')}
   crownTop(q,h+4.501,r+.311,0)
  }
 }
}
function globe(o,y,r,h,c,m='hedge',n=8){
 const at=(a,b)=>[o.x+Math.sin(a)*Math.cos(b)*r,y+Math.sin(b)*h,o.z+Math.cos(a)*Math.cos(b)*r];
 for(let j=0;j<4;j++)for(let i=0;i<n;i++){
  const u=i*TAU/n,v=(i+1)*TAU/n,l=PI*(j-2)/4,h=PI*(j-1)/4;
  quad([at(u,l),at(v,l),at(v,h),at(u,h)],c,m,[i/4,j/4,(i+1)/4,j/4,(i+1)/4,(j+1)/4,i/4,(j+1)/4])
 }
}
function lamp(o,decor,k,side=0){
 if(!k){
  post(o.x,o.z,.061,8.256,.079,'#d1d3ce','solid',7);post(o.x,o.z,.091,1.338,.118,'#365f53','fine',7);
  const arcs=side?[side]:both;
  for(let s of arcs){
   const y=side?7.741:s>0?7.693:5.929,q=(v,y)=>world(o,0,y,v*s);
   rod(q(0,y-.657),q(.592,y+.23),.051,'#d5dad6');
   rod(q(.592,y+.23),q(1.957,y+.525),.051,'#d5dad6');
   rod(q(0,y-.039),q(1.193,y+.367),.033,'#cdd1ce');
   solid(o,0,y+.56,1.942*s,.354,.131,.741,'#3c6e61');
   solid(o,0,y+.475,1.942*s,.318,.067,.637,'#fff3da','litDecor')
  }
  if(decor){
   const f=local(o,0,0,PI/2);
   for(let s of both){
    const p=local(f,s*.699,0);
    panel(p,0,4.699,0,1.28,2.91,W,'wbKnot');
    for(let y of [3.387,5.654])rod(world(f,0,y,0),world(f,s*1.024,y,0),.025,'#c7c8be')
   }
  }
 }else{
  for(let y of [1.318,1.417])post(o.x,o.z,y,.067,.097,'#c5c7c2','fine',8)
 }
}
function island(q,k){
 const {index,start,end,side,inner,outer}=q,t=(start+end)/2,L=end-start,w=outer-inner;
 const o=station(index,t,(inner+outer)*.5*side);
 if(!k){
  solid(o,0,.108,0,L,.154,w,index<1030?'#e8ca64':'#cec9b9','wbTile',4.876);
  floor(o,0,0,L-.22,w-.226,.187,'#715c47');
  const n=Math.ceil(L/3.523);
  for(let i=0;i<n;i++){
   const x=(L-.39)*((i+.5)/n-.5),h=.334+.069*Math.cos(x*3.148+t);
   solid(o,x,.181+h*.5,0,(L-.392)/n+.017,h,w-.286,(i+index)%3?'#bec984':'#d0d787','hedge',1.337)
  }
  for(let x of L>15?[-L/2+.852,L/2-.852,0]:[0])globe(local(o,x,0),.663,.591,.484,'#adbf7a');
  if(L>13&&(index<=1026||index>=1030&&side===-1))lamp(local(o,L*.134,0),side===-1&&index<1034,false)
 }else{
  for(let j=0;j<L-1;j+=1.885)solid(o,j+.803-L*.5,.185,0,.023,.006,w-.006,'#98835c')
 }
}
function parkRock(o,k,north){
 const A=(u,y,v)=>world(o,u,y,v),w=north?12.72:9.831,d=north?2.647:2.241;
 if(!k){
  const P=north?
   [[-.5,0],[-.493,.374],[-.446,.582],[-.406,.612],[-.335,.888],[-.274,1.015],[-.209,.994],[-.156,1.033],[-.071,.962],[.032,.939],[.146,1.022],[.239,1.004],[.348,.802],[.413,.713],[.476,.551],[.498,.497],[.5,0]]:
   [[-.5,0],[-.499,.481],[-.474,.612],[-.394,.654],[-.336,.761],[-.243,.778],[-.198,.856],[-.093,.914],[-.017,.919],[.158,1.001],[.256,1.032],[.363,.956],[.477,.767],[.497,.636],[.5,0]];
  const H=north?2.516:2.783,F=d*.433,B=-d*.428;
  const lip=(x,y,i)=>A(x,y-((i*7+2)%11*.019+.043)*Math.min(y,1),F);
  const top=(x,y,i)=>A(x,y,F-.133-(i*5%7)*.047);
  const sample=(x,y)=>[x/2.626,y/2.626];
  for(let j=0;j<P.length-1;j++){
   let [u,h]=P[j],[v,y]=P[j+1],a=u*w,b=v*w,U=H*h,V=H*y;
   const p=lip(a,U,j),q=lip(b,V,j+1),r=A(b,V*.91,B),s=A(a,U*.91,B),l=top(a,U,j),t=top(b,V,j+1);
   const front=[...sample(a,0),...sample(b,0),...sample(b,q[1]),...sample(a,p[1])];
   quad([A(a,0,F),A(b,0,F),q,p],['#baa598','#baa598','#e1d3c6','#e1d3c6'],'wbRock',front);
   quad([A(b,0,B),A(a,0,B),s,r],'#b5a99d','wbRock',[...sample(b,0),...sample(a,0),...sample(a,s[1]),...sample(b,r[1])]);
   quad([p,q,t,l],j%2?'#d6c8bd':'#c1b7ad','wbRock',[...sample(a,p[1]),...sample(b,q[1]),...sample(b,V+.116),...sample(a,U+.116)]);
   quad([l,t,r,s],j%2?'#c6bab0':'#afa096','wbRock',[...sample(a,F),...sample(b,F),...sample(b,B),...sample(a,B)])
  }
  tag(o,0,H*.437,F+.021,w*.856,north?1.261:1.532,0,'#a13934');
  const half=north?9.36:7.331;
  floor(o,0,north?.757:-1.15,2*half,north?13.74:10.588,.056,'#cace93','grass',4.161);
  if(north){
   floor(o,0,4.439,.762,6.499,.062,'#ddd9d4','wbTile',3.473);
   for(const s of both){
    const aisle=local(o,s*half,4.536,PI/2);
    panel(aisle,0,.248,0,6.19,.387,W,'wbLattice',9,1);
    panel(o,s*4.87,.248,7.62,8.987,.387,W,'wbLattice',13,1);
    panel(o,s*4.87,.248,1.439,8.987,.387,W,'wbLattice',13,1)
   }
  }else for(let s of both){
   const p=local(o,s*(w*.5+1.111),0);
   post(p.x,p.z,.015,.764,.124,'#514735','fine',6);
   globe(p,1.002,1.348,.841,'#9da970','hedge',12)
  }
 }else{
  if(north)for(const s of both)for(const y of [1.437,7.625])for(let i=0;i<5;i++){
   const p=local(o,s*(.374+i*2.246),y);post(p.x,p.z,.039,.443,.024,'#dddbd1','fine',5)
  }
  for(let j of north?[-4.415,4.415]:[-1.444,0,1.444]){
   const a=local(o,j,2.113);
   post(a.x,a.z,.041,.218,.043,slate,'fine',5);
   rod(world(a,0,.225,.04),world(a,0,.298,-.135),.151,'#3c4446','fine',8);
   panel(a,0,.266,-.124,.231,.161,'#ffeccc','litDecor')
  }
 }
}
function courtSign(o,k){
 if(k){
  const p=local(o,0,-3.458);
  for(let u of [-.593,.593])for(let v of [-.346,.346])solid(p,u,2.371,v,.192,1.276,.24,'#776853');
  solid(p,0,3.088,0,1.829,.892,1.23,'#887d6d','wbTile',2.579);
  solid(p,0,3.589,0,2.146,.161,1.416,'#625f51');
  for(let u of [-.834,.834])solid(p,u,3.921,0,.218,.62,.419,'#756856');
  return
 }
 solid(o,0,1.139,0,20.71,2.278,1.7,'#826b62','wbTile',5.06);
 solid(o,0,.133,0,21.53,.21,2.199,'#a59283','wbTile',4.536);
 tag(o,0,1.52,.866,15.84,1.071,1,'#eee7d9');
 tag(o,0,.793,.868,15.54,.699,2,'#f3e4d5');
 for(let s of both){
  const f=local(o,s*13.88,-.675);
  solid(f,0,.226,0,6.237,.402,3.563,'#8a746c','wbTile',4.64);
  solid(f,0,.643,0,5.957,.639,3.261,'#bec28d','hedge',1.563);
  solid(f,0,1.343,0,1.951,1.995,2.651,'#a0af85','hedge',1.717)
 }
}
function flood(o,k){
 if(k)return;
 post(o.x,o.z,.02,19.97,.171,'#aeb4af','solid',9);
 for(let i=0;i<8;i++){
  let a=i*PI/4,p=local(o,1.592*Math.sin(a),1.592*Math.cos(a),-a);
  rod([o.x,19.933,o.z],[p.x,19.984,p.z],.044,'#b1b1a9');
  solid(p,0,19.891,0,.717,.338,.489,'#737975');solid(p,0,19.692,0,.638,.123,.441,'#ffefd0','litDecor')
 }
}
function membrane(o,k){
 if(k)return;
 // Two white saddle roofs visible through the trees from the north gate.
 for(let s of both){
  const q=local(o,s*7.215,0,s*.136);
  const at=(u,v)=>world(q,7.112*u,5.45+3.068*u*v+1.044*(u*u+v*v),6.114*v);
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
   const a=i/5-1,b=j/5-1;
   quad([at(a,b+.2),at(a+.2,b+.2),at(a+.2,b),at(a,b)],'#f9f4e9','two')
  }
  for(let a of both)for(let b of both){
   const p=at(a,b);
   rod(world(q,6.806*a,.022,5.882*b),p,.098,'#e5e2d8');
   if(a*b>0)rod(p,world(q,7.201*a,p[1]+1.094,6.202*b),.054,'#dddacf')
  }
 }
}
function walkway(A,B,w,k){
 const [x,z]=A,[X,Z]=B,L=Math.hypot(X-x,Z-z),o={x:(x+X)*.5,z:(z+Z)*.5,a:Math.atan2(Z-z,X-x)};
 if(!k){
  floor(o,0,0,L+.015,w,.043,'#dfdfd6','plaza',5.19);
  oval(x,.045,z,w*.5,w*.5,'#dfdfd6','plaza',14,5.19);
  for(let s of both)floor(o,0,s*(w/2-.192),L,.166,.051,'#afb0ac','slate',4.933)
 }else{
  for(let t=1.363;t<L-.241;t+=4.871)floor(o,t-L/2,0,.036,w-.562,.052,'#aaa59c')
 }
}
function farm(o,s,k){
 if(k)return;
 floor(o,0,s*61,17.07,109.45,.009,'#ac8e61','roughTrack',5.65);
 for(let j=0;j<7;j++){
  const near=7.16+j*15.73;
  floor(o,0,s*(near+7.42),16.884,14.798,.016,j%4===0?'#c9d288':j%3===1?'#c6d989':'#dcd396','grainRows',7.415);
  for(let a=0;a<8;a++)floor(o,0,s*(near+a*1.854),16.932,.112,.0191,'#a28660','roughTrack',4.115)
 }
}
function plaza(k){
 const o=station(1244,0),ca=(x,y,z,w,h,d,c,m='wbTile')=>solid(o,x,y,z,w,h,d,c,m,4.4);
 if(!k){
  for(let [t,u]of [[3.44,84.55],[100.24,183.33],[188.198,207.74]]){
   floor(o,(u+t)/2,-16.78,u-t,14.487,.0454,'#ddd9d6','plaza',4.782);
   for(let j=t+3.195;j<u-2.854;j+=3.138){
    floor(o,j,-14.58,.089,5.478,.051,'#bba776');
    floor(o,j+1.56,-17.318,3.097,.093,.051,'#bba776')
   }
  }
  for(let [c,w] of [[89.044,8.64],[185.712,4.437]]){
   floor(o,c,-28.738,w,42.77,.0586,'#5f6163','wbTile',6.852);
   for(let s of both)floor(o,c+s*(w/2-.218),-27.37,.102,38.631,.0644,'#e5e4de');
   for(let n=0;n<4;n++)for(let s of both){
    let t=c+s*(w/2+.412),d=-12.161-3.12*n;
    ca(t,.377,d,.302,.679,.293,'#ccc8bf')
   }
  }
  for(let t of [34.92,72.27,122.47,165.76,193.65]){
   const p=local(o,t,-9.935);post(p.x,p.z,.07,.491,.134,'#a83d30','fine',7);
   ca(t,.496,-9.94,.434,.152,.235,'#be5036','fine')
  }
  for(let x=18.309;x<202.44;x+=3.971){
   ca(x,1.119,12.949,3.947,2.203,.198,'#bfbbb1');ca(x,2.225,12.949,3.961,.122,.248,'#aeb0ac')
  }
  for(let [i,t] of [[1244,18.16],[1244,64.42],[1244,117.63],[1244,162.81],[1244,209.33]]){
   lamp(station(i,t,8.83),false,0,-1)
  }
  const pc=local(o,111,-78);
  floor(pc,0,0,166.87,72.21,.032,'#969791','slate',5.652);
  for(let r=0;r<8;r++)for(let c=-8;c<8;c++){
   floor(pc,r*18.222-66.017,c*3.249,11.708,.098,.036,'#e3e2dd')
  }
 }else{
  for(let x=18.369;x<202.44;x+=3.971){
   ca(x-1.985,1.131,12.949,.211,2.246,.289,'#aaa59a')
  }
 }
}
function initGrounds(put){
 const collision=(o,w,d,h)=>{
  const p={...rect(o,w,d,h),westBranchDetail:true};
  register('buildings',p,p.x,p.z,p.w/2+2.57,p.d/2+2.57)
 };
 const trunk=(o,r)=>register('trees',{x:o.x,z:o.z,r,westBranchTree:true},o.x,o.z,r+2.29,r+2.29);
 const centre=(A,B)=>({x:(A[0]+B[0])/2,z:(A[1]+B[1])/2});
 const paths=[];
 for(const [width,P]of branchPaths){
  for(let j=1;j<P.length;j++){
   const A=P[j-1],B=P[j],o=centre(A,B),u=B[0]-A[0],v=B[1]-A[1];
   put(o,k=>walkway(A,B,width,k));paths.push([A[0],A[1],u,v,u*u+v*v,width/2+.821])
  }
 }
 const inPath=(x,z)=>paths.some(([a,b,u,v,h,r])=>{
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/h));
  return (x-a-t*u)**2+(z-b-t*v)**2<r*r
 });
 const near=(x,z)=>bin(x,z).buildings.some(b=>Math.abs(x-b.x)<b.w/2+1.152&&Math.abs(z-b.z)<b.d/2+1.152&&(!b.outline||touchesOutline(x,z,1.142,b.outline)));
 const tree=(o,h,r,color,kind='setback',Y=.018,well=null,slim=false)=>{
  const {x,z}=o;
  if(wet(x,z,.67)||onRoad(x,z,.439)||inPath(x,z)||near(x,z))return;
  if(bin(x,z).trees.some(t=>!t.reserve&&Math.hypot(t.x-x,t.z-z)<2.486))return;
  const angle=(z*1.283-x*.399)%TAU;
  trunk(o,kind==='back'?.119:.147);put(o,k=>{if(!k)livingTree(x,z,h,r,angle,color,kind,Y,slim,well)})
 };
 const R=seeded(10241019),rnd=()=>['#c0d18e','#a2bd8d','#b4c88a','#b6cb9b','#d6d594'][Math.floor(R()*5)];
 for(const q of westBranchLaneEdges)put(station(q.index,(q.start+q.end)/2,q.side*4.84),k=>island(q,k));
 for(let index=1019;index<=1036;index++)for(let s of both){
  const road=branchRoad(index);
  for(let t=3.79;t<road.L-1;t+=8.313+R()*2.147){
   if(index===1019&&t<16||index===1027||index===1028&&t<20.86||index===1026&&t>39||index===1024&&t<15.2||index===1025&&t<21.1||index===1036&&t<33&&s>0||index===1035&&t>31.4||index===1021&&t>5.1&&t<21.53||index===1029&&t>36.1)continue;
   const p=station(index,t,s*(10.91+R()*.29));
   tree(p,5.33+R()*2.227,2.51+R()*.641,rnd(),'street',.121,road.a,s===-1);
   if(index===1036&&s===-1)continue;
   const o=station(index,t,s*(14.31+R()*2.667));
   tree(o,7.143+R()*2.248,2.611+R()*1.318,rnd(),s===1?'setback':'back')
  }
 }
 // The broad front drive and a second gap by the low corner bay.
 const W=station(1244,0);
 put(local(W,102,-6),plaza);collision(local(W,110.626,12.95),186.55,.212,2.32);
 for(let i of [-1,1])for(let t=8.3;t<215;t+=8.313){
  if(t>79.11&&t<101.12||t>178.17&&t<193.12||i===1&&t<17.651)continue;
  tree(local(W,t,i===1?10.85:-8.992),4.988+1.77*R(),2.176+R()*.75,rnd(),'street',i===1?.054:.122,W.a,true)
 }
 for(let [x,w]of [[89.044,8.64],[185.712,4.437]])for(let n=0;n<4;n++)for(let s of both){
  const o=local(W,x+s*(w/2+.412),-12.161-3.12*n);collision(o,.302,.293,.734)
 }
 for(let [x,z]of [[34.92,-9.935],[72.27,-9.935],[122.47,-9.935],[165.76,-9.935],[193.65,-9.935]])trunk(local(W,x,z),.138);
 for(let t of [18.16,64.42,117.63,162.81,209.33])trunk(local(W,t,8.83),.102);
 // No guessed shops on this half of 北大街. The two sides of the road
 // were photographed as fields, cultivated rows, overhead wires and trees.
 for(let s of both){
  for(let t=17.81;t<289;t+=11.373+R()*.748){
   const o=station(1243,t,s*9.032);
   tree(o,5.921+2.68*R(),2.478+.733*R(),rnd(),'street',.12,o.a)
  }
  for(let t=45.51;t<268;t+=17.072){
   const o=station(1243,t,s*5.867);put(o,k=>farm(o,s,k))
  }
  for(let t=26.87;t<284;t+=47.675){
   const o=station(1243,t,s*10.93);trunk(o,.107);put(o,k=>lamp(o,false,k,-s))
  }
 }
 for(let [o,h,north]of [[northStone,2.44,true],[eastStone,2.937,false]]){
  collision(o,north?12.548:9.663,north?2.237:1.902,h);
  put(o,k=>parkRock(o,k,north));
  put(o,k=>{
   if(k)return;
   const size=north?51.028:29.43;
   floor(o,0,north?-14.661:-6.324,size,north?51.8:26.21,.0386,'#e0ddd8','plaza',6.824);
   if(north)for(let side of both){
    const x=side*20.011;solid(o,x,.319,-4.441,3.309,.527,12.242,'#bdb3a2','wbTile',4.43);
    solid(o,x,.847,-4.63,2.967,.561,11.804,'#b9be80','hedge',1.375);
    for(let j of [-8,-2])globe(local(o,x,j),1.379,1.083,1.025,'#b9c781')
   }
  });
  for(let s of both){
   if(north){
    collision(local(o,s*20.011,-4.44),3.31,12.24,1.28);
    const q=local(o,s*24.271,-9.811);trunk(q,.181);put(q,k=>flood(q,k));
    for(let i=0;i<5;i++){
     const p=local(o,s*(i<2?23.659:20.841),-i*7.296+2.331);
     tree(p,6.29+R()*1.431,2.693,rnd())
    }
    for(let i=0;i<4;i++){
     const p=local(o,s*(6.71+R()*1.481),-10.42-i*6.721);
     tree(p,6.226+R()*3.161,2.836+R()*.739,rnd())
    }
   }else{
    // At the east approach there are separate square wells, not two
    // continuous hedge walls. There is a side path behind the south pair.
    for(let i=0;i<(s<0?2:3);i++){
     const t=local(o,s*13.479,-i*8.41),color=rnd(),h=5.908+1.166*R();
     collision(t,3.228,3.185,.947);
     put(t,k=>{
      if(!k){
       solid(t,0,.451,0,3.228,.823,3.185,'#d3cebf','wbTile',4.18);
       solid(t,0,.892,0,3.29,.113,3.239,'#dcd9cd');
       floor(t,0,0,2.881,2.832,.953,'#928865','grass',3.33);
       livingTree(t.x,t.z,h,2.334,s*(i+.837),color,'setback',.926,true)
      }else for(const y of [.225,.437,.652,.843])solid(t,0,y,0,3.241,.038,3.206,'#665e56')
     })
    }
    for(let i=0;i<6;i++)tree(local(o,s*(16.637+R()*1.621),-i*6.366+1.716),6.18+R()*2.543,2.757+R()*.83,rnd())
   }
  }
 }
 const sail={x:-3454.5,z:2670.69,a:-.349};
 put(sail,k=>membrane(sail,k));
 for(let j of both)for(let a of both)for(let b of both)trunk(local(local(sail,j*7.215,0,j*.136),6.806*a,5.882*b),.094);
 put(venueStone,k=>courtSign(venueStone,k));collision(venueStone,21.38,1.936,2.28);
 for(let s of both)collision(local(venueStone,s*13.88,-.675),6.068,3.49,1.963);
 for(let u of [-18.76,-8.22,8.22,18.76])collision(local(hotelBase,u,41.921),1.09,1.082,8.27);
 put(hotelBase,k=>{
  if(k)return;
  floor(hotelBase,0,49.46,108.62,71.01,.0368,'#d8d4ce','plaza',6.315);
  for(let i=0;i<3;i++){
   let a=local(hotelBase,0,80.94);ring(a.x,.043,a.z,9.19+i*1.146,9.19+i*1.146,8.986+i*1.146,8.986+i*1.146,'#887f70','base',0,TAU,48)
  }
 });
 for(let s of both){
  for(let t=0;t<7;t++){
   const o=local(hotelBase,s*(31.728+t*3.103),47.82+R()*10.75);
   tree(o,6.26+R()*3.49,2.327+R()*1.13,rnd())
  }
 }
 // The pale sand is between the outer paved path and the surveyed lake
 // ring, not a change to the water mesh or to its collision.
 const beach=[[-3553.2,2786.7],[-3546.57,2766.66],[-3556.221,2733.24],[-3545.071,2716.25],[-3524.021,2702.18],[-3506.274,2697.53],[-3494.3,2703.691],[-3507.1,2707.9],[-3518.6,2717],[-3524.8,2731.2],[-3525.3,2745.7],[-3518.2,2760.5],[-3518.4,2781.4],[-3529.6,2800.5],[-3545.1,2812.2],[-3564.9,2814.8],[-3574.96,2812.11]];
 put({x:-3538,z:2750},k=>{
  if(k)return;
  const dry='#ead5b6',damp='#ae8d68',tile=4.639;
  poly(beach,.026,dry,'wbSand',tile);
  // Expand only onto dry land. Both edges of the dark band follow the
  // original pond vertices, and the UVs continue across the colour blend.
  const ridge=beach.slice(6,16).map(([x,z],i,p)=>{
   const [a,b]=p[Math.max(0,i-1)],[c,d]=p[Math.min(p.length-1,i+1)];
   const f=(i===0||i===p.length-1?.062:1.68+.48*Math.sin(4.121*i))/Math.hypot(c-a,d-b);
   return [[x,.0291,z],[x-(d-b)*f,.0291,z+(c-a)*f]]
  });
  for(let i=1;i<ridge.length;i++){
   const [a,b]=ridge[i-1],[c,d]=ridge[i],P=[a,b,d,c];
   quad(P,[damp,dry,dry,damp],'wbSand',P.flatMap(([x,y,z])=>[x/tile,-z/tile]),[0,1,0])
  }
 });
 const P=branchPaths[0][1];
 for(let i=1;i<P.length;i++){
  const [a,b]=P[i-1],[x,z]=P[i],L=Math.hypot(x-a,z-b),o={x:a,z:b,a:Math.atan2(z-b,x-a)};
  for(let j=3.97;j<L;j+=6.272+R()*2.946){
   let p=local(o,j,-6.79-R()*3.96);
   if(i<9||i>15)tree(p,5.533+3.767*R(),2.618+1.382*R(),rnd(),'setback');
   if(i<9||i>16)for(let k=0;k<2;k++){
    let q=local(o,j+R()*6.965,-13.69-17.671*R());
    tree(q,6.91+4.122*R(),2.797+1.945*R(),rnd(),'back')
   }
  }
  if(i%2===1){
   let q=local(o,L*.505,-3.196);
   if(!wet(q.x,q.z)&&!onRoad(q.x,q.z,.648)&&!near(q.x,q.z)){
    trunk(q,.053);
    put(q,k=>{
     if(k)return;post(q.x,q.z,.021,3.421,.043,'#354346','fine',6);
     beam([q.x,3.415,q.z],[q.x,3.896,q.z],.071,.345,'#ffe8bc','litDecor',9);
     post(q.x,q.z,3.887,.097,.384,'#39484c','fine',9)
    })
   }
  }
 }
}
