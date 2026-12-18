// 南门 / 梅花湾. The road mesh, crossings and through markings are made
// by streets.js. Authored geometry below uses the same local survey frame.
// The historical photographs are references only; all surfaces are local.
import {PI,TAU,seeded} from './layout.js';
import {T,sim,canvas,material,mats,grain,quad,plane,strip,beam,shade,poly,textMat} from './gfx.js';
import {nightPaint} from './urbanPaint.js';
import {planar,parked} from './streetLife.js';
import {pavementHeight} from './kerbs.js';
import {livingTree} from './foliage.js';
import {topiary} from './gardenBeds.js';
import {register} from './town.js';
import {meihuaPoint as point,meihuaAngle as A,meihuaBlocks} from './meihuaPlan.js';
const white='#ffffff',ink='#394046',putty='#ebdfc4',iron='#474d50';
const loc=(u,s,ang=0,y=0)=>planar(...point(u,s),A+ang,y);
function pad(u,s,w,d,y,c,m='base',tile=0,ang=0){
 const [x,z]=point(u,s);plane(x,y,z,w,d,c,m,tile,-A-ang)
}
function solid(u,s,r){
 const [x,z]=point(u,s);register('trees',{x,z,r},x,z,r+1.35,r+1.35)
}
function path(points,w,c,m='base',y=.039,tile=0){
 for(let i=1;i<points.length;i++)strip(...point(...points[i-1]),...point(...points[i]),w,c,m,y,tile)
}
function materials(){
 if(mats.mhRoof)return;
 const rand=seeded(317032);
 // Black clay crests and shallow tile pans. The curved ridges are mesh,
 // but individual weathered tile lips remain visible from underneath.
 material('mhRoof',canvas(512,512,(g,w,h)=>{
  for(let i=0;i<8;i++){
   const x=i*64,G=g.createLinearGradient(x,0,x+64,0);
   for(const [p,c]of [[0,'#282a2b'],[.09,'#4e5357'],[.29,'#666b6c'],[.36,'#555b5d'],[.55,'#343b3f'],[.66,'#24262a'],[.81,'#515659'],[.962,'#787d7d'],[1,'#3a4043']])G.addColorStop(p,c);
   g.fillStyle=G;g.fillRect(x,0,64,h);
   for(let j=-1;j<9;j++){
    const y=j*64+(i%3)*1.79;
    g.fillStyle='rgba(27,33,34,'+rand()*.135+')';g.fillRect(x,y,64,64);
    g.fillStyle='#252a2ec4';g.fillRect(x,y,64,3.7);g.fillStyle='#c9cccc42';g.fillRect(x+5,y+3,56,1.3);
    g.strokeStyle='#242b2f95';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+22,y+9,x+43,y);g.stroke()
   }
  }
  grain(g,w,h,11,rand)
 }),{side:T.DoubleSide});
 material('mhStone',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#d6c49f';g.fillRect(0,0,w,h);
  for(let i=0;i<1570;i++){
   const x=rand()*w,y=rand()*h,k=rand()*19;
   g.fillStyle=i%2?'#f5efda19':'#896e4c0f';g.fillRect(x,y,1.03+k,1.15+k*.23)
  }
  for(let i=0;i<36;i++){
   let x=rand()*w,y=rand()*h;
   g.strokeStyle=i%2?'#98765116':'#fffcec26';g.lineWidth=.35+rand()*1.26;g.beginPath();g.moveTo(x,y);
   for(let j=0;j<12;j++){x+=7+rand()*17;y+=(rand()-.38)*21;g.lineTo(x,y)}g.stroke()
  }
  grain(g,w,h,14,rand)
 }));
 // Weathered standing stones below the red circle. A seamless quartz vein
 // pattern follows one world-space projection across adjoining facets.
 material('mhQuartz',canvas(512,512,(g,w,h)=>{
  const rng=seeded(173419),im=g.createImageData(w,h),D=im.data;
  const field=Array.from({length:7},(_,i)=>{
   const n=2<<i,b=Array.from({length:n*n},()=>rng()-.5);
   return (x,y)=>{
    x=(x+4)*n;y=(y+4)*n;
    const i=Math.floor(x),j=Math.floor(y),at=(a,b0)=>b[(a%n)+(b0%n)*n];
    const fx=x-i,fy=y-j,X=fx*fx*(3-2*fx),Y=fy*fy*(3-2*fy);
    return (at(i,j)*(1-X)+at(i+1,j)*X)*(1-Y)+(at(i,j+1)*(1-X)+at(i+1,j+1)*X)*Y
   }
  });
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h,k=4*(x+y*w);
   const a=field[0](u,v),b=field[1](u,v),c=field[2](u,v),d=field[3](u,v),e=field[4](u,v);
   const vein=Math.abs(Math.sin(Math.PI*(3*u+2*v+a*.89+b*.55+c*.36+d*.205+e*.137)));
   const flecks=rng(),grit=field[5](u,v)*21+field[6](u,v)*19+(rng()-.5)*19;
   const n=a*55+b*34+c*35+d*24+e*22+grit+(flecks<.011?-44:flecks>.991?28:0);
   const trace=Math.max(0,1-vein/.177),tint=trace*trace;
   D[k]=206+n-30*tint;D[k+1]=188+n-38*tint;D[k+2]=153+n-42*tint;D[k+3]=255
  }
  g.putImageData(im,0,0)
 }));
 // Carved branch and blossom relief, not a guessed inscription. Two offsets
 // give it a shallow lip against the same limestone as the door beam.
 material('mhRelief',canvas(896,216,(g,w,h)=>{
  const r=seeded(650147);
  g.fillStyle='#d6c49f';g.fillRect(0,0,w,h);
  const twigs=Array.from({length:14},(_,j)=>{
   const x=31+j*62,y=149-65*x/w+Math.sin(x*.014)*11,side=j%2?-1:1;
   return [x,y,x+42+r()*32,Math.min(179,Math.max(27,y+side*(36+r()*69))),r()*1.93]
  });
  for(const [dy,c]of [[3.4,'#aa9677'],[-2,'#ecddc0'],[0,'#d4c19d']]){
   g.save();g.translate(0,dy);g.fillStyle=c;g.strokeStyle=c;g.lineCap='round';
   g.beginPath();g.moveTo(16,159);g.bezierCurveTo(219,160,319,112,503,111);g.bezierCurveTo(633,110,720,59,878,85);g.lineWidth=11;g.stroke();
   for(let [x,y,X,Y,a]of twigs){
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+32,y+(Y-y)*.174,X,Y);g.lineWidth=5.5;g.stroke();
    for(let n=0;n<3;n++){
     const u=X-(n===1?28:n===2?-11:0),v=Y+(n===1?11:n===2?21:0),R=n===0?10.9:5.7;
     for(let j=0;j<5;j++){
      const t=j*TAU/5+a;
      g.beginPath();g.ellipse(u+R*Math.cos(t),v+R*Math.sin(t),R*.77,R*.623,t,0,TAU);g.fill()
     }
    }
   }
   g.restore()
  }
  grain(g,w,h,14,r)
 }),{shadow:false});
 // The February 2024 event photo shows six lamps; street panoramas do not.
 // A single seasonal batch keeps brackets, ribbons and cords together even
 // if a season changes without rebuilding the tile or moving the player.
 const festive=nightPaint(material('mhFestive',null,{shadow:false}),.79);
 Object.defineProperty(festive,'visible',{get(){return sim.season===3},configurable:true});
 textMat('mhInscription','梅花湾',{w:1408,h:264,size:211,weight:600,gold:true,bg:'#505255',paint(g,w,h){
  const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#383b3e');bg.addColorStop(.58,'#55575a');bg.addColorStop(1,'#444749');g.fillStyle=bg;g.fillRect(0,0,w,h);
  for(const p of [4,12]){g.strokeStyle=p===4?'#231e19':'#8b7654';g.lineWidth=3;g.strokeRect(p,p,w-2*p,h-2*p)}
  grain(g,w,h,11,rand)
 }});
 // Do not invent an illegible couplet. A translucent plum-branch pattern
 // carries the visible pink, carmine and ivory colours of the street flags.
 nightPaint(material('mhBanner',canvas(256,768,(g,w,h)=>{
  const bg=g.createLinearGradient(0,0,0,h);
  for(const [t,col]of [[0,'#dfb0a2'],[.25,'#f7e8d3'],[.76,'#f7e4d3'],[1,'#b93c53']])bg.addColorStop(t,col);
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.lineCap='round';g.strokeStyle='#865252';g.lineWidth=6;
  g.beginPath();g.moveTo(-15,672);g.bezierCurveTo(45,651,137,503,114,431);g.bezierCurveTo(98,364,206,317,225,207);g.stroke();
  for(let i=0;i<18;i++){
   let y=65+rand()*605,x=rand()*w,R=9+rand()*15;
   if(i<2){x=123;y=i===0?92:644;R=41}
   g.save();g.translate(x,y);g.rotate(rand()*5);g.fillStyle=['#a42c3c','#b93a50','#c97878','#9d2d42'][i%4];
   for(let j=0;j<5;j++){g.rotate(TAU/5);g.beginPath();g.ellipse(0,R*.73,R*.58,R*.74,0,0,TAU);g.fill()}
   g.fillStyle='#e9b561';g.beginPath();g.arc(0,0,R*.238,0,TAU);g.fill();g.restore()
  }
  g.strokeStyle='#97363f';g.lineWidth=4.5;g.strokeRect(8,8,w-16,h-16);grain(g,w,h,7,rand)
 }),{side:T.DoubleSide,shadow:false}),.13);
 nightPaint(material('mhLamp'),.96);
 nightPaint(material('mhPane',canvas(256,256,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  for(const [n,c]of [[0,'#33434b'],[.53,'#74909a'],[.68,'#4b6564'],[1,'#30404a']])sky.addColorStop(n,c);
  g.fillStyle=sky;g.fillRect(0,0,w,h);g.fillStyle='#29303166';g.fillRect(0,h*.64,w,4);
  for(let n=0;n<4;n++){g.fillStyle='#2c3230';g.fillRect(n*w/4,0,6,h);g.fillStyle='#d4d0b94d';g.fillRect(n*w/4+5,0,1.4,h)}
  g.fillStyle='#28312f';g.fillRect(0,0,w,6);g.fillRect(0,52,w,7);g.fillRect(0,246,w,10);grain(g,w,h,7,rand)
 }),{shadow:false}),.39,true)
}
// Swept eaves: vary crest height, sagitta and the flare at the hip tips.
// The eaves over the minor gates have their own lower ridge and bracket set.
function roof(local,w,d,y,rise,lift,detail,ornate=false,wing=0){
 const {P,B}=local,hw=w/2,hd=d/2,hip=Math.min(w*.205,d*.484);
 const n=ornate?14:8,m=ornate?4:3,edge='#45484a',soffit='#292b2a';
 const at=(f,t,side,down=0)=>{
  const j=Math.abs(f),q=1-t,inner=f*wing<0,tip=inner?0:lift*Math.pow(j,7);
  return P(f*(hw-hip*t-(inner?.512*q:0)),y+rise*(.51*t+.49*t*t)+tip*(q*q+.056*t)-down,side*hd*q)
 };
 const rail=(p,q,r,c)=>beam(p,q,r,r,c,'fine',5);
 if(!detail){
  for(const side of [-1,1]){
   for(let j=0;j<n;j++){
    const f=j*2/n-1,F=(j+1)*2/n-1;
    for(let k=0;k<m;k++){
     const t=k/m,T=(k+1)/m;
     const band=(a,v)=>[a*(hw-hip*v)/1.79,v*d/4.6];
     const rows=[[f,t],[F,t],[F,T],[f,T]];if(side<0)rows.reverse();
     quad(rows.map(([a,v])=>at(a,v,side)),white,'mhRoof',rows.flatMap(([a,v])=>band(a,v)))
    }
    const v=[at(f,0,side,.189),at(F,0,side,.189),at(F,0,side),at(f,0,side)];
    if(side<0)v.reverse();quad(v,edge,'solid');
    const e=[at(f,0,side,.189),at(f,.69,side,.56),at(F,.69,side,.56),at(F,0,side,.189)];
    if(side<0)e.reverse();quad(e,soffit,'solid')
   }
   for(const h of [-1,1])for(let k=0;k<m;k++)rail(at(h,k/m,side,-.027),at(h,(k+1)/m,side,-.027),.092,edge)
  }
  for(let h of [-1,1]){
   for(let k=0;k<m;k++){
    const t=k/m,T=(k+1)/m;
    const pts=[at(h,t,-1),at(h,t,1),at(h,T,1),at(h,T,-1)];
    const row=d*(1-t)/3.2,top=d*(1-T)/3.2;
    if(k===m-1)quad(pts.slice(0,3),white,'mhRoof',[-row,t,row,t,0,T]);
    else quad(pts,white,'mhRoof',[-row,t,row,t,top,T,-top,T])
   }
   if(h*wing<0||!lift)continue;
   for(let side of [-1,1]){
    const v=at(h,0,side);
    beam(v,P(h*(hw+.084),v[1]+.421,side*(hd+.134)),.118,.026,edge,'solid',6)
   }
  }
  B(0,y-.25,0,w-1.32,.46,d*.704,soffit,'solid',true);
  B(0,y+rise+.126,0,w-hip*2+.216,.244,.294,'#444748','solid',true);
  for(let j of [-1,1])if(lift)beam(P(j*(hw-hip),y+rise+.014,0),P(j*(hw-hip+.114),y+rise+.61,0),.191,.083,ink,'solid',6);
  return
 }
 if(!ornate)return;
 // A line of actual projecting rafter tails gives the gate depth from below.
 const count=Math.ceil(w/.393);
 for(const side of [-1,1]){
  for(let j=0;j<count;j++){
   const f=(j+.5)*2/count-1;
   rail(at(f,0,side,.18),at(f,.31,side,.54),.063,'#554535')
  }
  for(let j=0;j<n;j++){
   const a=j*2/n-1,b=(j+1)*2/n-1;
   rail(at(a,0,side,.132),at(b,0,side,.132),.026,'#a9946d')
  }
 }
}
function pillar(q,detail){
 const {B,F}=loc(q.u,q.s),main=q.type==='post',h=q.h,k=main?1.036:.96;
 if(!detail){
  B(0,h*.5,0,k,h,1.292,white,'mhStone');
  for(let [H,W,D,col] of [[.269,1.414,3.047,'#bba886'],[.64,1.315,2.63,'#cbb898'],[.83,1.259,2.52,'#daccae'],[1.23,1.093,1.872,'#ccbd9f']])B(0,H,0,W,H<.6?.54:H<.7?.241:H<.9?.168:.667,D,col,'solid');
  B(0,h-.279,0,1.286,.633,1.899,putty,'mhStone');
  if(main)F(0,4.241,.687,.844,4.383,'#e8b2bc','mhBanner');
  return
 }
 for(const f of [-1,1]){
  for(const [v,y,w,d]of [[1.512,.438,1.42,.106],[1.32,.758,1.318,.088],[.966,1.497,1.138,.105],[.717,1.604,1.128,.08]])B(0,y,f*v,w,.085,d,'#bbab90');
  for(let j=0;j<6;j++)B(0,1.86+.776*j,f*.647,k,.012,.01,'#ada086');
  if(main){
   for(let a of [-1,1])B(a*.44,4.237,.667,.033,4.421,.053,'#84594a');
   for(let y of [2.021,6.452])B(0,y,.658,.922,.061,.07,'#7f5a49');
  }
 }
}
function festivalLamps(m){
 const {P,L}=m,mat='mhFestive',gold='#e8ae4b',red='#bb211a';
 const rings=[[-.442,.179],[-.391,.361],[-.301,.513],[-.153,.632],[0,.665],[.154,.632],[.301,.516],[.399,.346],[.443,.172]];
 for(const x of [-8.07,-4.82,-1.606,1.606,4.82,8.07]){
  const H=5.394,v=.218,n=32;
  const rim=([y,r],j)=>{const a=j*TAU/n,k=r*(j%2?1:.957);return P(x+Math.sin(a)*k,H+y,v+Math.cos(a)*k)};
  for(let k=1;k<rings.length;k++)for(let j=0;j<n;j++){
   const p=rings[k-1],q=rings[k];
   quad([rim(p,j),rim(p,j+1),rim(q,j+1),rim(q,j)],j%2?'#d52a22':'#be1b1e',mat)
  }
  L(x,H+.408,v,x,6.248,v,.019,'#792a25',mat);
  for(let sign of [-1,1]){
   const h=H+sign*.428;
   L(x,h-.035,v,x,h+.035,v,.193,gold,mat,12);
   L(x,h-.018,v,x,h+.021,v,.196,'#983b29',mat,12)
  }
  L(x,H-.411,v,x,H-.549,v,.065,red,mat,8);
  beam(P(x,H-.482,v),P(x,H-.547,v),.026,.061,gold,mat,7);
  beam(P(x,H-.548,v),P(x,H-.761,v),.046,.082,gold,mat,8)
 }
}
function gate(detail){
 const core=loc(0,100),{B,F}=core;
 roof(core,26.16,7.721,9.972,2.092,.99,detail,true);
 for(let sign of [-1,1])roof(loc(14.584*sign,100),7.687,6.935,6.662,2.015,.743,detail,true,sign);
 for(const q of meihuaBlocks.slice(0,4))pillar(q,detail);
 if(!detail){
  B(0,7.65,0,22.713,2.772,1.16,white,'mhStone',true);
  B(0,6.37,0,21.838,.322,1.486,'#d7c5a4','solid',true);
  B(0,8.971,0,23.975,.425,1.767,'#c5b28e','solid',true);
  for(let k=0;k<3;k++)B(0,9.192+.152*k,0,24.275+k*.335,.169,2.192+.896*k,k%2?'#504336':'#6d5b47','solid',true);
  B(0,7.595,.642,8.365,1.45,.23,'#81755d','solid',true);
  F(0,7.596,.759,8.079,1.315,white,'mhInscription');
  festivalLamps(core);
  for(const side of [-1,1]){
   F(side*7.421,7.595,.591,5.876,1.424,white,'mhRelief');
   B(14.15*side,4.886,0,5.735,1.614,1.166,white,'mhStone',true);
   B(14.204*side,4.134,0,5.228,.196,1.36,'#d7c8a9','solid',true);
   B(14.16*side,5.793,0,6.76,.425,1.79,'#bdad8c','solid',true);
   B(14.28*side,6.165,0,6.992,.449,3.449,'#5b4a3b','solid',true);
   for(let j=0;j<4;j++){
    B((10.79-j*.165)*side,5.79+j*.108,0,.84+j*.316,.124,.962,'#aa9675','solid',true);
    B((16.36-j*.108)*side,3.761+j*.087,0,.421+j*.21,.12,.924,'#ad9d80','solid',true)
   }
  }
  return
 }
 for(let dir of [-1,1]){
  for(let H of [6.568,8.587])B(0,H,.597*dir,21.484,.041,.078,'#9e8b70');
  for(let sign of [-1,1]){
   for(let H of [6.827,8.361])B(sign*7.421,H,.605*dir,6.042,.074,.078,'#e3d2af');
   for(let x of [4.426,10.416])B(sign*x,7.595,.605*dir,.063,1.569,.078,'#e5d7b8');
   for(let H of [4.442,5.422])B(sign*14.077,H,.598*dir,4.125,.058,.071,'#bda686');
   for(let j=0;j<5;j++)B((11.283+j*1.24)*sign,6.205,2.009*dir,.18,.47,1.129,'#48392e','fine',true)
  }
  for(let j=-9;j<=9;j++){
   const x=j*1.266;
   B(x,9.379,1.518*dir,.22,.415,1.62,'#423831','fine',true);
   B(x,9.354,2.307*dir,.482,.144,.166,'#8f7456','fine',true);
   B(x,9.179,1.987*dir,.355,.136,.686,'#8b7456','fine',true)
  }
 }
}
function booth(detail){
 const m=loc(-14.97,95.78),{B,F}=m;
 roof(m,2.685,2.994,2.818,.564,0,detail);
 if(!detail){
  B(0,1.341,0,2.12,2.682,2.42,'#4d5459','solid');
  B(0,2.671,0,2.414,.176,2.727,'#32393d','solid',true);
  B(0,.23,0,2.26,.46,2.57,'#62645e','solid');
  for(let a of [-1,1]){
   F(0,1.784,1.214*a,1.691,1.086,white,'mhPane',a<0?PI:0);
   F(1.067*a,1.784,0,1.872,1.086,white,'mhPane',a*PI/2)
  }
  return
 }
 for(let side of [-1,1]){
  for(let x of [-.894,.894])B(x,1.785,1.226*side,.054,1.169,.049,'#d8dbd7');
  for(let y of [1.187,2.35])B(0,y,1.246*side,1.848,.064,.079,'#c6c7bd');
  B(1.069*side,1.186,0,.069,.069,1.993,'#c6c7bd')
 }
}
function house(q,detail){
 let {u,s,W,D,h}=q,rot=D>W?PI/2:0;
 if(rot)[W,D]=[D,W];
 const m=loc(u,s,rot),{B,F}=m,base=h-Math.min(2.24,D*.221);
 roof(m,W+1.38,D+1.74,base+.119,h-base,.375,detail);
 if(!detail){
  B(0,base*.5,0,W,base,D,'#e8e6d9','solid');B(0,.39,0,W+.094,.784,D+.094,'#636967','solid');
  B(0,base-.392,0,W+.39,.21,D+.42,ink,'solid',true);
  for(let side of [-1,1]){
   const windows=side=>side>0?0:PI,n=Math.floor(W/3.73);
   for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*W/n;
    F(x,2.147,side*(D*.5+.012),W/n*.729,2.35,white,'mhPane',windows(side));
    if(base>5.39)F(x,4.476,side*(D*.5+.012),W/n*.735,1.255,white,'mhPane',windows(side))
   }
  }
  return
 }
 const n=Math.floor(W/3.73);
 for(let j of [-1,1]){
  for(let i=0;i<=n;i++)B((i-n*.5)*(W-.182)/n,base*.48,j*(D*.5+.061),.188,base*.96,.192,'#5d4035');
  for(let y of [1.01,3.329])B(0,y,j*(D*.5+.093),W,.107,.163,'#674f40','fine',true);
  for(let k of [-1,1])F(j*(W*.5+.016),2.22,k*D*.223,Math.min(2.48,D*.34),2.07,white,'mhPane',j*PI/2)
 }
}
function lamp(sign,Y,detail,m){
 const {P,L,B,F}=m,x=-sign;
 if(!detail){
  beam(P(0,-.012,0),P(0,11.592,0),.142,.082,'#83898b','solid',7);
  B(0,.394,0,.49,.787,.49,iron,'solid');
  L(-1.17*x,10.598,0,2.81*x,11.377,0,.071,iron);
  B(2.625*x,11.399,0,.84,.118,.304,'#41474b','fine',true);
  B(2.653*x,11.333,0,.709,.057,.277,'#f4eccc','mhLamp',true);
  for(const side of [-1,1])F(side*.537,4.487,0,.678,2.031,white,'mhBanner');
  return
 }
 for(let side of [-1,1]){
  for(let y of [3.43,5.54])L(0,y,0,side*.969,y,0,.029,iron);
  B(side*.719,10.488,0,.237,.158,.206,'#bfc2bf','fine',true);
  L(side*.586,10.49,0,0,10.811,0,.036,iron)
 }
 B(0,.81,0,.52,.068,.52,'#aba490');B(0,1.336,0,.276,1.136,.276,'#474441')
}
// West of the first crossing: the circular vermilion frame, overhanging
// tiled cap and a group of pale standing rocks share a diagonal alignment.
function moon(detail){
 const m=loc(-31.7,28.27,.758),{P,B}=m;
 roof(m,8.739,1.93,7.104,.697,.196,detail,true);
 if(detail)return;
 const at=(j,r,z)=>P(r*Math.cos(j),3.201+r*Math.sin(j),z);
 for(let i=0;i<52;i++){
  const j=i*TAU/52,k=(i+1)*TAU/52;
  for(const side of [-1,1]){
   const p=[at(j,3.715,side*.41),at(k,3.715,side*.41),at(k,3.27,side*.41),at(j,3.27,side*.41)];
   if(side<0)p.reverse();
   quad(p,'#9f392e','solid')
  }
  quad([at(j,3.715,-.41),at(k,3.715,-.41),at(k,3.715,.41),at(j,3.715,.41)],'#8b3329','solid');
  quad([at(k,3.27,-.41),at(j,3.27,-.41),at(j,3.27,.41),at(k,3.27,.41)],'#a44d35','solid')
 }
 B(0,.213,0,6.942,.462,1.428,'#b9aa8c','solid');
 for(let [x,z,rx,h,rz]of [[-1.88,.19,1.57,6.188,1.57],[-3.457,.313,1.396,3.77,1.272],[-4.88,.22,1.46,2.62,1.24],[-6.49,.44,1.174,1.511,.963],[-.793,.597,.888,1.514,.784],[-2.682,1.103,.797,2.199,.804]]){
  const rng=seeded(301+~~(h*549)),corners=10;
  const rim=Array.from({length:corners},(_,i)=>{const a=TAU*i/corners,r=.79+rng()*.328;return [r*Math.cos(a),r*Math.sin(a)]});
  const rows=[[-.055,.94,0],[.232,.868,-.08],[.618,.588,.189],[.757,.389,.296],[.966,.238,.389],[1,.03,.393]];
  let prev;
  for(let [v,r,t]of rows){
   const next=rim.map(([a,b])=>P(x+(a*r+t)*rx,h*(v+(rng()-.52)*r*.157),z+b*r*rz));
   if(prev)for(let j=0;j<corners;j++){
    const k=(j+1)%corners,p=[prev[j],next[j],next[k],prev[k]];
    quad(p,shade(white,.826+rng()*.27),'mhQuartz',p.flatMap(([x,y,z])=>[(x-z)/3.28,y/3.483]))
   }
   prev=next
  }
 }
 for(let [l,v,r,h]of [[-6.37,1.132,.94,.477],[-5.03,1.35,1.185,.592],[-3.208,1.616,.937,.689],[-1.55,1.344,.812,.627],[-.772,1.085,.619,.42],[-3.684,-1.164,1.51,.756],[3.316,-.444,.927,.68],[4.622,-.628,.923,.437]]){
  const [x,,z]=P(l,0,v);topiary(x,z,r,h,r>.96?'#acca75':'#adc783',l*.918)
 }
}
function garden(put){
 const rand=seeded(125819);
 function tree(u,s,h,r,kind='back',Y=.007,w=false){
  const [x,z]=point(u,s),a=rand()*PI,c=['#c3cd99','#9abc83','#b3cd93','#c6d89d'][Math.floor(rand()*4)];
  solid(u,s,Math.max(.091,h*.0178));
  put(u,s,d=>{if(!d)livingTree(x,z,h,r,a,c,kind,Y,false,w?-A:null)})
 }
 // Spacing follows the regular pairs of street-tree shadows. Keep the free
 // walking line behind the pits and through the two smaller side openings.
 for(let side of [-1,1]){
  for(let j=0;j<44;j++){
   const s=48.1+j*7.958,u=11.852*side;
   if(Math.abs(s-100)<7.9)continue;
   const [x,z]=point(u,s);
   tree(u,s,4.576+rand()*1.605,1.438+rand()*.621,'street',pavementHeight(x,z),true)
  }
  for(let j=0;j<11;j++){
   const s=45.34+j*31.891,u=11.246*side;
   if(Math.abs(s-100)<5.3)continue;
   const Y=pavementHeight(...point(u,s)),m=loc(u,s,0,Y);
   solid(u,s,.158);put(u,s,d=>lamp(side,Y,d,m))
  }
  for(let j=0;j<61;j++){
   const s=42+5.82*j+rand()*2,u=(34.69+rand()*7.34)*side;
   if(side<0&&s>383||side>0&&s>269&&s<351)continue;
   tree(u,s,6.82+rand()*4.2,2.88+rand()*1.86,j%6?'back':'setback');
   if(j%2===0)tree(u+side*(4.91+rand()*2.31),s+3.87,6.626+rand()*4.379,3.117+rand()*2.21)
  }
  for(let j=0;j<28;j++){
   const s=43.6+j*12.48+rand()*4,u=side*(18.5+rand()*6.3);
   if(s>87&&s<114||s>185&&s<350)continue;
   const w=rand()*1.27+1.03;
   put(u,s,d=>{if(!d)topiary(...point(u,s),w,.91+w*.367,j%2?'#aed578':'#a5bd81',j*.93)})
  }
 }
 for(let j=0;j<10;j++){
  const s=405+j*5.78;
  tree(35.15+rand()*6.9,s,6.5+rand()*3.92,3.08+rand()*1.2)
 }
 // Fragmented pale paths visible between the planting bands. Do not invent
 // an east/west link where the canopies obscure their continuation.
 const paths=[
  [[14.4,135],[17.58,136.6],[20.51,139.3],[22.12,142.7],[22.56,147.5],[21.3,152.9],[20.9,157.8],[22.1,160.8],[24.4,161.5],[27.4,160.1],[29.56,159.58]],
  [[-14.3,191.5],[-18.2,192.6],[-20.6,194.7],[-22,198.1],[-22.78,203.5],[-22.1,212.8],[-23.26,217.1],[-26.2,220.1],[-31.6,224.6],[-34.7,228.4],[-36.8,233.7],[-37.1,238.4],[-35.5,242.9],[-32.3,247.5],[-26.7,251.8],[-23.6,255.6],[-22.79,260.7],[-23.6,265.2],[-25.71,270.2],[-25.8,273.4],[-23.4,279.3],[-23.4,283.8],[-25.2,290.4],[-26.2,294.4],[-25.5,297.7],[-22,300.3],[-18.2,301.5],[-14.3,301.7]],
  [[14.36,278.2],[18.37,279.6],[21.38,282.6],[23,286.5],[26.2,289.7],[31.1,292.3],[31.5,302.6],[30.6,310.6],[28.8,313.7],[25.3,316.8],[25.1,328.2],[22.61,336.4],[20.39,340.7],[16.52,343.2],[14.36,344.1]]
 ];
 for(let p of paths)put(...p[Math.floor(p.length/2)],d=>{
  if(d)return;
  for(let j=1;j<p.length;j++){
   const [u,s]=p[j],[U,S]=p[j-1],k=.336/Math.hypot(u-U,s-S);
   path([[U-(u-U)*k,S-(s-S)*k],[u+(u-U)*k,s+(s-S)*k]],1.32,'#f0e4c8','walk',.023,5.25)
  }
 });
 for(const side of [-1,1]){
  for(let i=0;i<19;i++){
   const u=side*(11.69+rand()*21.94),s=side>0?615+rand()*8.99:620+rand()*8.83;
   if(Math.abs(u)<16.92)continue;
   tree(u,s,7.16+rand()*4.616,3.98+rand()*2.17)
  }
  for(let j=0;j<8;j++)tree(side*(14.48+rand()*.921),626.29+j*8.673,7.31+rand()*1.95,2.826,'setback')
 }
}
function bays(put){
 const rnd=seeded(511724);
 // Two access cuts at the south end. Each drive aisle has parking on
 // both sides and pervious strips with trees between short groups of bays.
 for(let u of [-74.5,-57.9]){
  const east=u>-60;
  const start=east?12.27:11.28;
  put(u,24,d=>{
   if(d)return;
   pad(u,(start+36.5)/2,east?6.05:6.87,36.5-start,.046,'#d0cfca','street',6.181)
  });
  for(let k=0;k<12;k++){
   const s=36.35+26*k;
   put(u,s+13,d=>{
    if(d)return;
    pad(u,s+13,5.424,26.024,.024,'#c7c6c5','street',7.211);
    for(let sign of [-1,1]){
     const x=u+5.432*sign;
     pad(x,s+13,5.402,26.019,.024,'#b8beb1','slate',5.636);
     for(let j=0;j<10;j++){
      const z=s+2.6*j;
      if(j===0||j===5)pad(x,z+1.216,5.003,2.09,.029,'#a3a271','grass',3.43);
      else pad(x,z,4.954,.089,.032,'#e8e6d9')
     }
     pad(u+2.722*sign,s+13,.087,26.004,.033,'#deddd1')
    }
   });
   for(let sign of [-1,1])for(let j=0;j<2;j++){
    const U=u+sign*(4.829+rnd()*.943),S=s+j*13+1.311;
    const h=4.757+rnd()*1.743,r=1.7+rnd()*.847;
    solid(U,S,.11);
    put(U,S,d=>{if(!d)livingTree(...point(U,S),h,r,S*.439,'#adc88e','back',.029)})
   }
  }
 }
 // Large vehicle bays at the north end, then the two different paths
 // around the courtyard. These are parking aisles, not public streets.
 put(-69,371,d=>{
  if(d)return;
  pad(-69.62,361.932,43.124,27.436,.025,'#c8c9ca','street',7.364);
  for(let j=0;j<9;j++)pad(-85.26+3.387*j,369.45,.113,11.902,.034,'#f4efe2');
  for(let s of [363.538,375.361])pad(-71.71,s,27.18,.116,.035,'#f0eee3');
  for(let s of [351.361,362.746,374.151])pad(-51.318,s,5.438,.115,.037,'#ece6d5');
  path([[-57.34,374],[-56.96,381.1],[-55.45,384.17],[-49.01,389.02],[-35.31,397.84],[-32.1,401.31]],5.54,'#bfc1bd','street',.025,6.751);
  path([[-88.03,374.1],[-92.56,384.1],[-96.38,395.3],[-98.5,409.4],[-98.5,438.6],[-97.39,448.3],[-94.68,453.5],[-88.48,458.43],[-84.3,465.45]],5.71,'#c9c5bd','street',.026,6.451)
 });
 for(let side of [-1,1]){
  const u=side*91.59;
  put(u,482,d=>{
   if(d)return;
   pad(u,485.4,63.77,36.04,.023,'#d8d3c5','plaza',5.557);
   pad(u,469.69,62.56,7.578,.028,'#cdc9bc','street',6.72);
   pad(side*56.31,476.8,29.9,13.7,.029,'#c9c8bd','plaza',5.69);
   for(let j of [0,1])for(let n=0;n<15;n++){
    const x=(70.7+n*3.237)*side,s=485.95+5.27*j;
    pad(x,s,3.188,5.08,.028,'#a2ad9d','slate',4.7);
    pad(x+1.55,s,.086,5.185,.031,'#f2efdf')
   }
  });
  for(let j=0;j<7;j++)for(let s of [469.65,488.74,502.24]){
   const x=side*(70.65+j*7.596);
   if(side<0&&s===469.65&&j===3)continue;
   solid(x,s,.116);
   put(x,s,d=>{if(!d)livingTree(...point(x,s),5.591,2.357,j*3.063,'#b1cb9f','back',.026)})
  }
 }
 // Only a sparse, illustrative set of parked vehicles. No real plates.
 for(let [u,s,j,a]of [[-79.83,45.47,4,-1],[-69.19,50.65,10,1],[-52.61,84.45,5,1],[-63.28,141.65,2,-1],[-79.98,225.04,3,-1],[-52.7,284.67,0,1],[-69.07,318.46,5,-1],[-63.16,339.2,4,1],[-59.62,368.62,9,0],[-62.86,368.46,4,0],[-81.6,469.62,2,0],[-96.5,469.48,7,0],[89.82,486.17,7,0],[104.69,469.94,9,0]]){
  const ang=a*PI*.5;
  for(let k of [-1.5,-.592,.381,1.416])solid(u+Math.sin(ang)*k,s-Math.cos(ang)*k,.887);
  put(u,s,d=>{if(!d)parked(...point(u,s),A+ang,j,.031,false)})
 }
}
function radial(t,r,d,s=460.91){return [r*Math.sin(t),s+d*Math.cos(t)]}
function court(put){
 // Granite grid, five tapered petals and the central crescent bed are
 // drawn in world space so that the paving continues across tile edges.
 put(0,431,d=>{
  if(d)return;
  pad(-7.61,429.5,75.22,61.3,.027,'#f5edda','plaza',5.31);
  pad(-36.363,429.66,17,61.08,.029,'#e2ddd1','slate',6.137);
  for(let i=0;i<9;i++)pad(.799,405.489+i*6.407,57.39,.158,.038,'#807569');
  for(let j=0;j<46;j++)pad(-27.89+j*1.274,429.674,.047,58.42,.036,'#a39a8d');
  for(let x of [-39.55,-37.35,-35.15,-32.95,-30.75,-28.55])pad(x,429.68,.129,60.98,.035,'#7d766c')
 });
 put(0,478,d=>{
  if(d)return;
  const arc=(w,h,s,n=40)=>Array.from({length:n+1},(_,i)=>radial((i/n-.5)*PI,w,h,s));
  const base=[[-56,459.68],...arc(56,46.947,459.79),[56,459.68]];
  poly(base.map(p=>point(...p)),.031,'#e7d9bb','plaza',5.13);
  path(arc(47.65,40.887,459.8),.315,'#806e57','base',.046);
  path(arc(26.565,23.392,459.74),.262,'#897057','base',.046);
  const petals=5;
  for(let n=0;n<petals;n++){
   const alpha=(n-2)*.536,corner=radial(alpha,47.52,40.82,459.8);
   for(let sign of [-1,1]){
    const a=radial(alpha+sign*.217,26.527,23.47,459.734),mid=radial(alpha+sign*.135,38.9,33.1,459.745);
    const line=Array.from({length:11},(_,j)=>{
     const t=j/10;
     return a.map((x,i)=>x*(1-t)**2+2*mid[i]*(1-t)*t+corner[i]*t*t)
    });
    path(line,.303,'#77634c','base',.047)
   }
  }
  const bed=arc(20.933,14.962,464.61,27);
  poly(bed.map(p=>point(...p)),.057,'#807855','grass',4.81);
  bed.push(bed[0]);
  path(bed,.64,'#dad2bd','plaza',.087,3.342);
  for(let i=1;i<bed.length;i++){
   let [x,z]=point(...bed[i-1]),[X,Z]=point(...bed[i]);
   const a=Math.atan2(z-Z,X-x);
   planar((x+X)*.5,(z+Z)*.5,a).B(0,.194,0,Math.hypot(X-x,Z-z)+.057,.347,.49,'#b7ae97','solid')
  }
  for(let [u,s,w,h]of [[-16,466.73,1.68,1.625],[-13.27,467.65,1.851,2.18],[-10.53,467.97,1.4,1.33],[1.51,469.48,2.15,2.073],[4.82,468.19,1.903,1.7],[11.3,467.61,2.31,2.23],[15.48,467.38,1.636,1.97]]){
   topiary(...point(u,s),w,h,'#b7c98e',s*.934)
  }
 });
 for(let [u,s,h,r]of [[-8.18,472.7,6.91,3.21],[-2.6,472.16,5.785,3.15],[6.1,470.44,5.46,2.36]]){
  solid(u,s,.147);put(u,s,d=>{if(!d)livingTree(...point(u,s),h,r,s*.346,'#a3c58d','setback',.06)})
 }
 for(let s=465;s<479;s+=1.5){
  const w=20.59*Math.sqrt(Math.max(0,1-((s-464.61)/14.96)**2));
  for(let u=-w+.34;u<w;u+=1.41)solid(u,s,.937)
 }
 for(let side of [-1,1])for(let j=0;j<9;j++){
  const u=(16.628+j*4.198)*side,s=505.387-9.65*(j/8)**1.4,kind=j%2?'back':'setback';
  solid(u,s,.152);
  put(u,s,d=>{if(!d)livingTree(...point(u,s),7.882+Math.sin(j),3.763,j*.516,'#a9c692',kind,.008)})
 }
 const slips=[
  [[40.2,484.7],[54.34,503.97],[62.44,515.657],[69.572,521.581],[85.089,527.67],[97.45,532.369],[106.7,536.6],[120.43,544.5]],
  [[-40.13,484.6],[-46.63,500.72],[-51.45,507.35],[-63.544,514.34],[-72.343,517.6],[-89.115,522.448],[-100.41,527.19],[-119.5,536.5]]
 ];
 for(const coords of slips)put(...coords[3],d=>{if(!d)path(coords,5.419,'#bfbfc1','street',.036,6.396)})
}
function bridge(put){
 // The dark crosswise roof ends before the water. Only its shape is
 // discernible, so leave the passage open and omit booths and wording.
 const s0=510,s1=620,step=(s1-s0)/11;
 const porch=loc(-1.924,505.905);
 put(-1.924,505.905,d=>{
  roof(porch,29.51,5.83,4.579,1.006,.161,d);
  if(!d){
   const {B}=porch;
   B(0,4.278,0,28.238,.418,4.782,'#4d3a2c','solid',true);
   pad(-1.647,505.549,31.78,10.379,.032,'#e7dbc7','plaza',5.64);
   for(const u of [-15.2,-10.778,-5.405,5.405,10.779])for(let sign of [-1,1]){
    B(u+1.924,2.121,1.884*sign,.381,4.259,.381,'#6a4939','solid');
    B(u+1.924,.484,1.884*sign,.563,.971,.563,'#958a7c','solid')
   }
  }
 });
 for(let u of [-15.2,-10.778,-5.405,5.405,10.779])for(let sign of [-1,1])solid(u,505.905+1.884*sign,.289);
 for(let i=0;i<11;i++){
  const s=s0+(i+.5)*step;
  put(0,s,d=>{
   if(!d){
    pad(0,s,19.56,step+.008,.04,'#f0dfc9','plaza',5.772);
    pad(0,s-step*.5,18.723,.684,.052,'#ad9783','slate',4.491);
    for(const sign of [-1,1]){
     pad(sign*5.476,s,.648,step,.0531,'#bfaf95','slate',4.037);
     pad(sign*5.45,s-.5*step,1.169,1.174,.061,'#735e47','slate',3.125);
     pad(sign*7.712,s,1.961,step,.049,'#ccbdad','plaza',3.812)
    }
   }else{
    for(let n=-2;n<=2;n++)for(let k=-2;k<=2;k++)if((n+k)%2===0){
     pad(n*1.67,s+k*1.613,.473,.472,.056,'#938778','slate',2.81,PI*.25)
    }
   }
  })
 }
 for(let side of [-1,1]){
  const u=side*9.251;
  for(let j=0;j<=230;j++)solid(u,s0+(s1-s0)*j/230,.194);
  for(let n=0;n<10;n++){
   const s=s0+n*11+5.5,{B}=loc(u,s);
   put(u,s,d=>{
    if(!d){
     B(0,.216,0,.611,.356,11,'#afa89b','solid');
     B(0,.539,0,.211,.297,11,'#d6cebc','solid');
     B(0,.938,0,.226,.161,11,'#dfd6c1','solid',true);
     for(let j=0;j<5;j++)B(0,.605,5.5-j*2.2,.339,1.141,.343,'#c7bcab','solid');
     if(n===9)B(0,.605,-5.5,.339,1.141,.343,'#c7bcab','solid');
     for(let i of [5.46,-5.46])B(0,.784,i,.54,1.463,.582,'#dbd1bc','solid')
    }else{
     for(let j=0;j<5;j++){
      const z=5.5-j*2.2;
      B(0,1.152,z,.406,.118,.41,'#ded5c0');
      for(let k of [.758,1.442])B(0,.762,z-k,.104,.231,.18,'#d0c7b6')
     }
     for(let z of [5.48,-5.48])B(0,1.515,z,.687,.113,.714,'#dbcebb')
    }
   })
  }
 }
 put(0,641,d=>{
  if(d)return;
  pad(0,649.497,20.448,59.222,.032,'#ebdbc4','plaza',5.736);
  for(let sign of [-1,1])pad(10.945*sign,653.74,5.387,50.778,.029,'#dacfb9','plaza',5.734)
 });
 const rnd=seeded(723920);
 for(let side of [-1,1])for(let j=0;j<22;j++){
  const u=(22.11+j*4.227)*side,s=side<0?625.32+Math.max(0,j-9)**1.37*.777:628.28+Math.max(0,j-4)**1.36*1.323;
  for(let k=0;k<2;k++){
   const z=s+k*6.234+rnd()*5.951,h=7.413+rnd()*6.369,r=3.028+rnd()*2.601;
   solid(u,z,.14);put(u,z,d=>{if(!d)livingTree(...point(u,z),h,r,j*.917,'#aac285','back')})
  }
 }
}
export function initMeihua(entry){
 const put=(u,s,task)=>{const c=entry(...point(u,s));(c.meihua??=[]).push(task)};
 put(0,100,gate);put(-14.97,95.78,booth);put(-31.7,28.27,moon);
 const {P}=loc(-31.7,28.27,.758);
 for(const [l,h,w]of [[-6.877,-1.365,1.12],[-.823,3.255,.421]]){
  for(let n=l;n<h;n+=w*.963){const [x,,z]=P(n,0,0);register('trees',{x,z,r:w},x,z,w+1,w+1)}
 }
 for(let q of meihuaBlocks.slice(5))put(q.u,q.s,d=>house(q,d));
 garden(put);bays(put);court(put);bridge(put)
}
export function* drawMeihua(tasks,detail){
 materials();
 for(const fn of tasks){fn(detail);yield}
}
