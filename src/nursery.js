// South / east agricultural precinct. The geometry and material study are
// original. See research/east/additional/nursery.md for the view controls.
import {T,material,textMat,canvas,grain,mats,box,plane,quad,beam,post,face,strip,shade} from './gfx.js';
import {seeded,PI,TAU} from './layout.js';
import {streets,bin,wet,onRoad,register} from './town.js';
import {livingTree} from './foliage.js';
import {nurseryBlocks,nurseryPonds} from './nurseryPlan.js';

const sides=[-1,1],white='#ffffff',iron='#656562',shoe='#8d8a79',wire='#55615f';
const line=(a,b,r,c=iron,m='solid',s=4)=>beam(a,b,r,r,c,m,s);
function streak(g,x,y,X,Y,c,t){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=t;g.stroke()
}
function timber(g,W,H,r){
 const h=H/9;
 for(let j=0;j<9;j++){
  const y=j*h,t=g.createLinearGradient(0,y,0,y+h);
  for(const [u,c]of [[0,'#452f29'],[.047,'#ae8462'],[.13,'#98684d'],[.93,'#8b5941'],[1,'#493329']])t.addColorStop(u,c);
  g.fillStyle=t;g.fillRect(0,y,W,h+1);
  g.fillStyle='rgba(44,29,23,'+(.04+r()*.21)+')';g.fillRect(0,y,W,h);
  for(let i=0;i<96;i++){
   const x=r()*W,d=(.08+.84*r())*h;
   streak(g,x,y+d,x+8+r()*W*.5,y+d+(r()-.5)*1.8,i%4?'#4e231825':'#ffe6af27',r()*1.5+.3)
  }
 }
}
function sheets(){
 if(mats.dfTunnel)return;
 const r=seeded(281023);
 // Film, profile ribs, scale and water streaks at a fixed metric repeat;
 // camera-angle sheen is multiplied by the actual lighting, including night.
 const film=material('dfTunnel',canvas(512,512,(g,W,H)=>{
  const tone=g.createLinearGradient(0,0,0,H);
  for(const [p,c]of [[0,'#91a5a8'],[.08,'#c5cfce'],[.32,'#edeeeb'],[.49,'#d8e1e1'],[.53,'#f1f5f3'],[.68,'#dbe4e2'],[.92,'#c9d0cd'],[1,'#97a6a4']])tone.addColorStop(p,c);
  g.fillStyle=tone;g.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){
   const x=128*i,t=g.createLinearGradient(x,0,x+128,0);
   for(let [u,c]of [[0,'#525f6499'],[.035,'#fcffff58'],[.19,'#60858716'],[.65,'#d5ecf715'],[.932,'#6991994b'],[1,'#46505468']])t.addColorStop(u,c);
   g.fillStyle=t;g.fillRect(x,0,128,H);
   streak(g,x+3,0,x+3,H,'#ffffff9e',2.2);
   for(let k=0;k<95;k++){
    const X=x+r()*130,y=r()*H;
    streak(g,X,y,X+r()*7-3,y+15+r()*83,k%4?'#f9ffff29':'#74664a1c',.27+r()*2.14)
   }
  }
  for(const y of [8,164,256,348,504]){
   streak(g,0,y,W,y,'#53626883',2.8);streak(g,0,y+2,W,y+2,'#ffffffa8',1.8)
  }
  grain(g,W,H,8,r)
 }));
 film.customProgramCacheKey=()=>'df-tunnel-v1';
 film.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
   'float skyEdge=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);',
   'outgoingLight*=vec3(1.)+skyEdge*skyEdge*vec3(.11,.17,.24);',
   '#include <opaque_fragment>'
  ].join('\n'))
 };
 // A darker translucent lower apron: interior trusses, a second rank of
 // uprights, blurred planting and damp weathering, never a shop facade.
 material('dfApron',canvas(512,384,(g,W,H)=>{
  const tint=g.createLinearGradient(0,0,0,H);
  for(const [p,c]of [[0,'#899da3'],[.08,'#b8cdce'],[.39,'#d6dddb'],[.62,'#a7b9ac'],[.83,'#8e9b85'],[1,'#505b4f']])tint.addColorStop(p,c);
  g.fillStyle=tint;g.fillRect(0,0,W,H);
  for(let i=0;i<11;i++){
   const x=r()*W;streak(g,x,28,x+4,H,'#43566839',2+r()*3);
   streak(g,x,28,x-83,109,'#3d5b6530',2.6)
  }
  for(let j=0;j<1033;j++){
   const x=r()*W,y=H*(.53+r()*.52)+Math.sin(.032*x)*13;
   g.fillStyle=j%4?'#385d431a':'#b4ce9129';g.beginPath();g.ellipse(x,y,3+r()*9,5+r()*15,r()*PI,0,TAU);g.fill()
  }
  for(let i=0;i<218;i++){
   const x=r()*W,y=H*r();
   streak(g,x,y,x+5*(r()-.5),y+42+r()*150,i%5?'#f9fff931':'#58463522',.35+r()*2.3)
  }
  for(const y of [1,16,110,292,372]){
   streak(g,0,y,W,y,'#435151b4',5);streak(g,0,y+3,W,y+3,'#f4f5edcd',2.5)
  }
  for(let x=0;x<W;x+=128){
   g.fillStyle=x%256?'#eff7f321':'#cdf9eb15';g.fillRect(x,0,128,H);
   streak(g,x,0,x,H,'#4b5553',x%256?3:7);streak(g,x+4,0,x+4,H,'#e9f2ef',2.5)
  }
  grain(g,W,H,13,r)
 }));
 material('dfCladding',canvas(512,256,(g,w,h)=>{timber(g,w,h,r);grain(g,w,h,17,r)}));
 material('dfBoulder',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#b4b0a8';g.fillRect(0,0,w,h);
  for(let j=0;j<3200;j++){
   const x=r()*w,y=r()*h,d=.66+r()**5*34;
   g.fillStyle=j%3?'#3f414216':'#ede5d31f';
   g.beginPath();g.ellipse(x,y,d,.433*d,r()-.47,0,TAU);g.fill()
  }
  for(let j=0;j<17;j++){
   let x=r()*w,y=r()*h;
   for(let k=0;k<18;k++){
    const X=x+r()*16-3,Y=y+7-r()*9;
    streak(g,x,y,X,Y,'#64594a55',r()*1.9+.41);x=X;y=Y
   }
  }
  grain(g,w,h,32,r)
 }),{side:T.DoubleSide});
 material('dfRoughSedge',canvas(384,224,(g,w,h)=>{
  const t=seeded(82231);
  for(let i=0;i<749;i++){
   const x=t()*w,y=h*(.065+t()*.79),d=(t()-.5)*74;
   g.beginPath();g.moveTo(x,h+1);g.quadraticCurveTo(x+d*.1,h*.676,x+d,y);
   g.quadraticCurveTo(x+d*.16,h*.691,x+1.16+t()*3.29,h+1);
   g.fillStyle=['#a7ae6b','#847438','#98934c','#7c9144','#c4b472','#8c923f','#616f43'][Math.floor(t()*7)];g.fill();
   if(i%8===1){g.fillStyle='#d0c693';g.beginPath();g.ellipse(x+d,y,1.478,9.41,d*.009,0,TAU);g.fill()}
  }
 }),{side:T.DoubleSide,alphaTest:.327,shadow:false});
 material('dfWire',canvas(384,192,(g,w,h)=>{
  for(let x=-h;x<=w+h;x+=16){
   for(const s of sides)streak(g,x,0,x+s*h,h,'#b2d7c5',1.8)
  }
  for(let x=0;x<w;x+=96)streak(g,x,0,x,h,'#d0decb',3.5);
  for(let y of [2,7,182,189])streak(g,0,y,w,y,'#d8eade',3.8)
 }),{side:T.DoubleSide,shadow:false,alphaTest:.148});
 material('dfPicket',canvas(384,192,(g,w,h)=>{
  for(let x=8;x<w;x+=16){
   streak(g,x,6,x,h,'#34433f',4.8);streak(g,x+2,8,x+2,h,'#698177',1.16);
   g.beginPath();g.moveTo(x-4,13);g.lineTo(x,0);g.lineTo(x+4,13);g.fillStyle='#43544b';g.fill()
  }
  for(let y of [26,34,163,168])streak(g,0,y,w,y,'#34433d',4.7)
 }),{side:T.DoubleSide,shadow:false,alphaTest:.36})
}
function nurseryBadge(){
 if(mats.dfGrapePlaque)return;
 // Only the two clearly legible characters from the entrance are transcribed.
 material('dfGrapePlaque',canvas(768,288,(g,w,h)=>{
  const r=seeded(282918);
  g.beginPath();g.moveTo(4,103);g.quadraticCurveTo(384,-79,764,103);g.lineTo(676,273);g.quadraticCurveTo(384,245,92,273);g.closePath();
  g.save();g.clip();timber(g,w,h,r);grain(g,w,h,13,r);g.fillStyle='#3d262545';g.fillRect(0,0,w,h);g.restore();
  g.strokeStyle='#4f362d';g.lineWidth=12;g.stroke();g.lineWidth=2;g.strokeStyle='#c89162';g.stroke();
  for(const side of sides){
   g.save();g.translate(w/2,0);g.scale(side,1);
   g.lineCap='round';g.strokeStyle='#eac886';g.lineWidth=6;
   g.beginPath();g.moveTo(236,213);g.bezierCurveTo(241,184,201,199,226,222);
   g.bezierCurveTo(282,257,341,108,288,102);g.bezierCurveTo(262,101,270,140,284,121);g.stroke();
   g.beginPath();g.moveTo(285,194);g.bezierCurveTo(303,172,252,145,257,173);g.bezierCurveTo(259,183,268,180,267,171);g.stroke();
   g.lineWidth=3;g.beginPath();g.moveTo(24,217);g.lineTo(184,217);g.stroke();g.restore()
  }
  g.fillStyle='#f6dca5';g.shadowColor='#301f17';g.shadowOffsetX=4;g.shadowOffsetY=5;g.shadowBlur=3;
  g.font='bold 124px KaiTi,STKaiti,"Microsoft YaHei",serif';g.textBaseline='middle';g.textAlign='center';
  g.fillText('葡',304,142);g.fillText('萄',460,142);
  g.save();g.translate(384,217);g.rotate(PI/4);g.fillRect(-7,-7,14,14);g.restore()
 }),{side:T.DoubleSide,alphaTest:.45,wrap:false});
 material('dfTrailBoard',canvas(144,320,(g,w,h)=>{
  const d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,'#f3f3db');d.addColorStop(.49,'#b6dbdb');d.addColorStop(1,'#70b2be');
  g.fillStyle=d;g.fillRect(0,0,w,h);
  const r=seeded(1243);for(let j=0;j<72;j++){
   g.fillStyle=j%3?'#668e763c':'#eff1c882';g.beginPath();g.ellipse(r()*w,232+r()*110,8+r()*17,3+r()*6,-.49,0,TAU);g.fill()
  }
  g.strokeStyle='#566a63';g.lineWidth=7;g.strokeRect(2,2,w-4,h-4)
 }),{side:T.DoubleSide,wrap:false})
}

const palette={
 poly:['#f6f6ec','#eaf1f0','#e8f0f2','#e2edef','#f7f3e9'],
 glass:['#c4d7df','#c9dedf','#d2dfe3','#dbe5e8'],
 shade:['#495456','#4b5354','#566266','#425156'],
 blue:['#668eb3','#5786b6','#89a7bf'],
 bluePoly:['#a3bfd5','#91afc8','#a5bbcb','#9bb9d6']
};
function drawBay(q,j){
 const {x,z,w,d,bays,type,h,across}=q;
 const pitch=(across?d:w)/bays,run=(across?w:d)*.5,R=pitch*.5;
 const flat=type==='glass'||type==='blue',net=type==='shade';
 const sidesill=type==='glass'?3.71:net?3.02:flat?2.91:1.78;
 const u0=(j+.5-bays*.5)*pitch;
 const pt=(u,y,v)=>across?[x+v,y,z-u0-u]:[x+u0+u,y,z+v];
 const cub=(u,y,v,U,H,V,c,m='solid',rep=0)=>box(...pt(u,y,v),across?V:U,H,across?U:V,c,m,rep);
 const r=seeded(28273+q.i*35+j),colors=palette[type],c=shade(colors[~~(r()*colors.length)],.894+r()*.114);
 const count=flat?2:net?4:8,k=Math.max(1,Math.round(2*run/6.2)),A=shade(c,.71),B=shade(c,.99);
 const point=i=>{
  const f=i*2/count-1,b=flat?1-Math.abs(f):Math.sqrt(Math.max(0,1-f*f*.895));
  const d=flat?b:(b-.324037)/.675963;
  const y=sidesill+d*(h-sidesill),u=R*f;
  const a=flat?0:Math.atan((h-sidesill)*.895*f/(b*.675963*R));
  const t=Math.sin(a),N=across?[0,Math.cos(a),-t]:[t,Math.cos(a),0];
  return {u,y,N}
 };
 let edge=point(0);
 for(let i=1;i<=count;i++){
  const L=edge,F=point(i),u=(i-1)/count,v=i/count;edge=F;
  quad([pt(L.u,L.y,-run),pt(L.u,L.y,run),pt(F.u,F.y,run),pt(F.u,F.y,-run)],c,'dfTunnel',[0,u,k,u,k,v,0,v],flat?null:[L.N,L.N,F.N,F.N]);
  for(let s of sides){
   const I=s>0?L:F,J=s>0?F:L,z=s*run;
   const tail=.22,cols=[A,A,B,B],P=[pt(I.u,tail,z),pt(J.u,tail,z),pt(J.u,J.y,z),pt(I.u,I.y,z)];
   quad(P,cols,'dfApron',[(I.u+R)/6.16,0,(J.u+R)/6.16,0,(J.u+R)/6.16,J.y/h,(I.u+R)/6.16,I.y/h])
  }
 }
 if(!j||j===bays-1||bays===1){
  for(let s of sides){
   if(s<0&&j!==0||s>0&&j!==bays-1)continue;
   const u=s*R;
   quad([pt(u,.2,s*run),pt(u,.2,-s*run),pt(u,sidesill,-s*run),pt(u,sidesill,s*run)],[A,A,B,B],'dfApron',[0,0,k,0,k,1,0,1]);
   cub(u-s*.026,.068,0,.168,.322,2*run,'#989990');
   cub(u,sidesill-.021,0,.105,.124,run*2,'#8c9b9b')
  }
 }
 // Split concrete plinth and return gutters. The back of every block is
 // closed too, but there are no guessed internal paths or entrances.
 for(let s of sides){
  const v=s*run;
  cub(0,.067,v-s*.051,pitch,.344,.218,'#a09c8e');
  cub(-R+.044,1.3,v,.102,2.55,.095,net?'#44504c':'#899692');
  if(j%3===1||bays===1){
   const hh=Math.min(2.46,h-.75),dw=Math.min(2.38,pitch*.5);
   cub(0,hh*.5,v+s*.035,dw,hh,.074,net?'#52615e':'#a6b8b9');
   for(let a of [-1,0,1]){
    cub(a*dw*.5,hh*.5,v+s*.088,.042,hh,.06,'#6c7977');
    if(a)cub(a*dw*.244,hh*.639,v+s*.081,dw*.44,hh*.48,.019,net?'#525958':'#758c92','glass')
   }
   cub(0,hh-.02,v+s*.072,dw+.18,.09,.117,'#d8d8c8');
   cub(0,hh*.393,v+s*.075,dw,.061,.075,'#758280')
  }
 }
}
function roofLodge(q){
 const {x,z,w,d}=q,e=2.96,H=4.53,S=w*.5,L=d*.5;
 box(x,.071,z,w+.17,.31,d+.17,'#888576');
 box(x,e*.5,z,w,e,d,'#fff3e2','dfCladding',1.92);
 for(const s of sides){
  const Z=z+s*L;
  quad([[x-s*S,e,Z],[x+s*S,e,Z],[x,H,Z]],'#c8b091','dfCladding',[0,0,3.8,0,1.9,.83]);
  box(x+s*(S-.041),e*.5,z,.15,e+.04,d+.045,'#916148');
  const X=x+s*(S+.35);
  quad([[X,e-.09,z+s*(L+.37)],[X,e-.09,z-s*(L+.37)],[x,H,z-s*(L+.37)],[x,H,z+s*(L+.37)]],'#a5807d','tile',[0,0,4.5,0,4.5,1.85,0,1.85]);
  box(X,e-.115,z,.096,.212,d+.77,'#d9d5c8');
  for(const a of sides){
   const p=z+a*(L+.39);line([X,e-.11,p],[x,H,p],.119,'#e0dcd2','solid',4)
  }
 }
 box(x,H+.016,z,.23,.14,d+.91,'#79453a');
 function pane(X,Z,a,W,Y,D){
  const F=(u,y,v,w,h,d,c,m='solid')=>box(X+Math.cos(a)*u+Math.sin(a)*v,y,Z-Math.sin(a)*u+Math.cos(a)*v,a?d:w,h,a?w:d,c,m);
  F(0,Y,.035,W+.13,D+.13,.07,'#543d2e');F(0,Y,.077,W,D,.035,'#c9cfd3','glass');
  for(let i=-2;i<=2;i++)F(W*i*.25,Y,.112,i%2?.024:.061,D+.09,.044,'#e7e8de');
  for(let i=-2;i<=2;i++)F(0,Y+D*i*.25,.12,W+.077,i%2?.019:.049,.042,'#e4e4d8');
  F(0,Y-D*.5-.052,.124,W+.22,.074,.157,'#dbddd7')
 }
 pane(x+.73,z+L,0,1.23,1.58,1.44);pane(x+S,z+1.66,PI/2,2.17,1.57,1.49);pane(x+S,z-2.41,PI/2,1.34,1.51,1.29);
 box(x-1.29,1.157,z+L+.062,1.2,2.22,.085,'#593b2d','dfCladding',2.8);
 box(x-1.29,1.64,z+L+.114,.87,.88,.031,'#9ea9a9','glass');
 box(x-1.29,2.276,z+L+.12,1.55,.18,.33,'#813531');
 box(x-1.685,1.1,z+L+.14,.097,.151,.089,'#e3d9b3');
 for(let a of sides)box(x+a*(S-.055),1.478,z+L+.014,.174,2.959,.139,'#e2d9bd');
 plane(x+S+1.28,-.026,z,2.59,d+1.64,'#b6ae9b','slate',1.65);
 plane(x,-.013,z+L+1.522,w,2.88,'#cbc2ad','slate',1.62)
}

// The walk is aligned with the actual road rather than with the world axes.
const vineX=z=>6494-(z+1828)*5.1/323;
const canopy=u=>3.535+1.018*Math.pow(Math.cos(Math.min(1,Math.abs(u/3.11))*PI*.5),1.392);
function twig(X,Y,Z,U,V,W,k,c='#ab9680'){
 beam([X,Y,Z],[U,V,W],k,k*.64,c,'bark',4)
}
function web(x,z,j,front){
 const r=seeded(151315+j*248),R=3.124,H=3.528;
 const f=(u,y,t=0)=>[x+u-t*.01579,y,z+t],p=(u,t=0)=>f(u,canopy(u),t);
 const metal=front?'#5e5d57':'#575451',wood=shade('#d8c5a9',.84+r()*.179);
 box(x,H,z,R*2+.35,.127,.133,metal);
 for(let a=-4;a<4;a++)line(p(a*R*.25),p((a+1)*R*.25),.028,metal,'solid',5);
 for(const s of sides){
  const u=s*R,X=x+u;
  box(X,1.753,z,.241,3.687,.226,wood,'bark',2.04);
  box(X,.11,z,.317,.319,.308,shoe);
  for(const y of [.298,.384,3.219,3.406])box(X,y,z,.266,.057,.266,metal);
  line(f(u,H-.491),f(u*.837,H-.043),.038,metal);
  line(f(u*.234,H+.03),p(u*.535),.015,wire);
  if(!front){
   line(f(u,H),f(u,H,4),.069,'#675448','solid',4);
   for(let i=1;i<=2;i++)line(p(u*i/3),p(u*i/3,4),.012,iron,'fine',3);
   if(j%3===2)line(f(u,H),f(u*.52,canopy(u*.52),4),.009,wire,'fine',3)
  }
  // Every trunk has a separate irregular path and splits at the spring line.
  if((j*3+s+10)%7!==2||front){
   let prev=f(u+s*(.13+r()*.17),-.07,r()*.48-.18);
   const turn=r()*TAU;
   for(let i=1;i<=6;i++){
    const t=i*.16667,y=t*(H+.166),a=turn+t*5.66;
    const next=f(u+Math.cos(a)*.19,y,.19*Math.sin(a));
    twig(...prev,...next,.083-.042*t);prev=next
   }
   const tip=(.17+r()*.704)*u,y=canopy(tip),dt=.79*(r()-.5);
   const end=f(tip,y+.126,dt);
   twig(...prev,...end,.051);
   const bend=f(u*.826,H+.367,1.18);
   twig(...prev,...bend,.038);twig(...bend,...f(u*.487,H+.444,2.37),.028);
   twig(...end,...f(tip-.67*s,y+.331,dt+r()*.66),.02);
   // A crossed tangle near the post and irregular fans lying on top
   // of the arch. All use the game's leaf-off textures in winter.
   const col=shade(j%3?'#c3d59d':'#e0eba9',.74+r()*.41);
   face(...f(u,H+.13,.04),2.13+r(),1.754,col,'planeTree',r()*2.79);
   face(...f(tip,y+.07,dt),2.1+r()*1.67,1.19+r()*.64,col,'urbanLeaf',r()*PI);
   for(let n=0;n<3;n++){
    const t=(n-.082+r()*.52)*1.42,A=s*(.166+r()*.541)*R;
    const P=(a,b)=>f(a,canopy(a)+.142+(r()-.5)*.184,t+b);
    const v=s*(1.11+r()*.66),w=.893+r()*.84;
    quad([P(A-v,w),P(A+v,w),P(A+v,-w),P(A-v,-w)],shade(col,.82+r()*.36),n%2?'urbanLeaf':'planeTree')
   }
  }
  plane(X,.005,z,1.26,1.217,white,'lowAO')
 }
 if(!front)line(p(0),p(0,4),.017,'#525d58','fine',3);
 if(front){
  nurseryBadge();
  face(x,4.324,z+.211,3.98,1.54,white,'dfGrapePlaque');
  const X=x-4.06;
  for(let a of [-.413,.413])box(X+a,1.81,z,.057,3.752,.061,'#484d48');
  box(X,3.381,z,.971,.079,.08,'#46423b');
  face(X,2.325,z+.05,.803,1.974,white,'dfTrailBoard')
 }
}
function rock(x,z,seed,rx,h,rz){
 const r=seeded(seed);
 const rim=Array.from({length:11},(_,i)=>{let a=i*TAU/11,b=.81+r()*.27;return [rx*Math.cos(a)*b,rz*Math.sin(a)*b,r()*.22]});
 const layer=[[1,-.16,0],[.923,.427,.086],[.62,.793,-.033],[.283,.894,.096],[0,.982,.19]];
 const p=(i,j)=>{const [a,b,f]=rim[i%11],[k,y,d]=layer[j];return [x+a*k+d*rx,y*h+f*k,z+b*k]};
 for(let j=0;j<4;j++)for(let i=0;i<11;i++){
  const P=j===3?[p(i,j),p(i,j+1),p(i+1,j)]:[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
  quad(P,shade('#8d8780',.65+r()*.46),'dfBoulder',P.flatMap(([x,y,z])=>[(x+z)*.45,y*.51]))
 }
 plane(x,.003,z,rx*2.69,rz*2.65,white,'lowAO')
}
function shrubby(x,z,h,a,r){
 const c=shade('#d9e5ac',.71+r()*.28);
 for(let i=0;i<3;i++){
  const dx=(r()-.5)*.51,dz=r()-.5,H=h*(.79+r()*.43);
  face(x+dx,H*.47-.015,z+dz,H*1.65,H,c,i%2?'urbanLeaf':'leaf2',a+i*1.183)
 }
 plane(x,.006,z,h*1.23,h*1.27,white,'lowAO')
}
function armLight(x,z){
 const color='#babeb5',edge='#7d8a83';
 post(x,z,-.066,.526,.154,edge,'solid',7);
 beam([x,.274,z],[x,7.058,z],.103,.048,color,'solid',7);
 const B=(a,b)=>line([x+a[0],a[1],z],[x+b[0],b[1],z],.033,color,'solid',5);
 const p=[[0,5.61],[-.234,5.968],[-.277,6.318],[-.212,6.54],[.029,6.81],[.526,7.047],[1.311,7.272],[1.74,7.296]];
 for(let i=1;i<p.length;i++)B(p[i-1],p[i]);
 for(let y of [5.984,6.057,6.132])B([-.216,y],[0,y]);
 box(x+1.742,7.291,z,.627,.121,.231,'#d1d0c6');
 box(x+1.759,7.214,z,.54,.063,.202,'#fff1cb','litDecor')
}
function entryLamp(x,z){
 const c='#dde2dd';
 beam([x,-.05,z],[x,8.52,z],.129,.047,c,'solid',7);
 beam([x,-.05,z],[x,1.439,z],.135,.121,'#427590','solid',7);
 line([x,7.998,z],[x+1.864,8.595,z],.039,c,'solid',5);
 line([x,7.472,z],[x+.789,8.25,z],.026,c,'solid',5);
 line([x+1.772,8.571,z],[x+2.51,8.675,z],.12,'#acb7b6','solid',6);
 box(x+2.189,8.515,z,.644,.069,.214,'#fff4da','litDecor')
}
function farmRail(z,s){
 // The new route has a very small heading offset from due east. Stay
 // outside the 12 m road across the full span, not just at the centre.
 const x=6559.6,k=4/241.5,Z=X=>z+(X-x)*k+s*6.308;
 box(x,.025,z+s*6.061,22.05,.149,.763,'#acaa9f');
 for(let n=-5;n<=5;n++){
  const X=x+n*2.12;
  box(X,.465,Z(X),.201,.958,.218,'#bfbcb0');
  box(X,.953,Z(X),.22,.048,.246,'#ddd9cc');
 }
 for(let y of [.217,.517,.802,.992])line([x-10.83,y,Z(x-10.83)],[x+10.83,y,Z(x+10.83)],y>.9?.064:.043,'#a9b1ac','solid',5)
}
function addLink(A,B,h,m,c,cap){
 const P=[A,B].map(([x,z])=>[x,-.06,z]);
 const len=Math.hypot(A[0]-B[0],A[1]-B[1]),k=len/(m==='dfPicket'?3.16:2.39);
 quad([P[0],P[1],[B[0],h,B[1]],[A[0],h,A[1]]],c,m,[0,0,k,0,k,1,0,1]);
 if(cap)line([A[0],h,A[1]],[B[0],h,B[1]],.026,cap,'solid',4);
 post(A[0],A[1],-.064,h+.186,.046,cap||'#334942','solid',5)
}


// Original, tiled cement-fibre and ceramic panels for the two workshops.
function industrialMaterials(){
 if(mats.dfYardWall)return;
 const r=seeded(94993);
 material('dfYardWall',canvas(384,384,(g,w,h)=>{
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   const x=64*i,y=64*j,f=223+r()*9;
   g.fillStyle='rgb('+f+' '+(f-2)+' '+(f-9)+')';g.fillRect(x,y,64,64);
   g.fillStyle='#746c605c';g.fillRect(x,y,64,1.16);g.fillRect(x,y,1.11,64);
   g.fillStyle='#fffdeb73';g.fillRect(x+1.1,y+1.17,62,1.03)
  }
  for(let i=0;i<176;i++){
   const x=r()*w,y=r()*h;
   streak(g,x,y,x-.2,y+12+77*r(),i%3?'#8e7b5814':'#fffeee21',r()*2.3+.45)
  }
  grain(g,w,h,10,r)
 }));
 material('dfYardWindow',canvas(384,256,(g,w,h)=>{
  const d=g.createLinearGradient(0,0,0,h);
  for(let [u,c]of [[0,'#263b49'],[.09,'#6d8693'],[.5,'#546f81'],[.88,'#465f69'],[1,'#293843']])d.addColorStop(u,c);
  g.fillStyle=d;g.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
   const x=i*96;
   if(i===2||i===1){
    const d=g.createLinearGradient(x,0,x+68,0);
    d.addColorStop(0,'#dad0b82a');d.addColorStop(.25,'#dddcd42e');d.addColorStop(1,'#cec6b400');
    g.fillStyle=d;g.fillRect(x,19,83,h-24)
   }
   g.fillStyle=i%3?'#46849f18':'#0b16272a';g.fillRect(x,0,96,h);
   streak(g,x,0,x,h,'#29323a',7);streak(g,x+4,0,x+4,h,'#b4bdbc',2)
  }
  for(let y of [3,79,246]){streak(g,0,y,w,y,'#232b31',6);streak(g,0,y+4,w,y+4,'#a5aba9',2)}
  grain(g,w,h,6,r)
 }));
 material('dfYardTin',canvas(384,384,(g,w,h)=>{
  for(let j=0;j<18;j++){
   const x=w/18*j,d=g.createLinearGradient(x,0,x+w/18,0);
   for(let [u,c]of [[0,'#9fa3a6'],[.116,'#c6cbcf'],[.153,'#f9f9f9'],[.581,'#e9e8e4'],[.76,'#aeb1b4'],[1,'#929a9e']])d.addColorStop(u,c);
   g.fillStyle=d;g.fillRect(x,0,w/18+1,h)
  }
  g.fillStyle='#56647555';g.fillRect(0,11,w,2);g.fillRect(0,319,w,2);
  grain(g,w,h,8,r)
 }),{side:T.DoubleSide});
 material('dfFoldGate',canvas(384,192,(g,w,h)=>{
  for(let i=0;i<7;i++){
   const x=i*w/7;
   for(let s of sides)for(let j=0;j<2;j++){
    const y=46+j*46;
    streak(g,x-6,y,x+60,y+s*77,'#4c5456',3.8);
    streak(g,x-6,y-1,x+60,y-1+s*77,'#dee2de',2.8)
   }
   for(let u of [x,x+3,x+6])streak(g,u,17,u,h,u===x+3?'#eff2f1':'#676f6f',3.3);
   g.beginPath();g.ellipse(x+30,18,27,14,0,PI,TAU);g.lineWidth=4;g.strokeStyle='#d8d9cb';g.stroke();
   for(let y of [46,93,145]){g.fillStyle='#5c625f';g.fillRect(x-1,y-3,8,6)}
   g.fillStyle='#444846';g.fillRect(x-1,h-19,8,19)
  }
 }),{side:T.DoubleSide,alphaTest:.23,shadow:true})
}
function workshop(q){
 const {x,z,w,d,h,type}=q,high=type==='high',horiz=w>d,wall=high?'#faf9ed':'#eef0ee';
 const roof={metal:'#7398c3',charcoal:'#61717b',brown:'#a36f56',high:'#e1e5e4'}[type]||'#e8edf1';
 const e=h-(high?.12:Math.min(1.56,Math.min(w,d)*.075));
 const a=horiz?w*.5:d*.5,b=horiz?d*.5:w*.5;
 const P=(u,y,v)=>horiz?[x+u,y,z+v]:[x+v,y,z-u];
 const B=(u,y,v,U,H,V,c,m='solid',f=0)=>box(...P(u,y,v),horiz?U:V,H,horiz?V:U,c,m,f);
 B(0,e*.5-.045,0,2*a,e+.09,2*b,wall,'dfYardWall',5.4);
 B(0,.231,0,2*a+.08,.611,2*b+.08,'#787f80');
 for(let s of sides){
  const b1=s*(b+.21),k=2*a/4.25,t=b/5;
  const V=[P(-a-.176,e,b1),P(a+.176,e,b1),P(a+.176,h,0),P(-a-.176,h,0)];
  if(s<0)V.reverse();
  quad(V,roof,'dfYardTin',[0,0,k,0,k,t,0,t]);
  quad([P(s*a,e,-s*b),P(s*a,h,0),P(s*a,e,s*b)],wall,'dfYardWall',[0,0,b/4.25,.37,2*b/4.25,0]);
  B(0,e-.128,b1,2*a+.45,high?.927:.264,.14,high?'#c64044':'#828c90');
  B(s*a,e-.128,0,.144,high?.927:.264,2*b+.28,high?'#c64044':'#838c91');
  const nodes=Math.max(1,Math.round(a/5.96)),dx=2*a/nodes;
  for(let i=0;i<nodes;i++){
   const u=-a+(i+.5)*dx;
   if(!high&&i>0)B(u-dx*.5,e*.5,b1-s*.138,.205,e-.19,.238,'#c0c4c2');
   const levels=high?6:e>11?2:1;
   for(let j=0;j<levels;j++){
    const y=high?e-3.05-j*3.72:e-1.53-j*2.26;
    if(y<1.48)continue;
    face(...P(u,y,s*(b+.032)),high?2.41:dx*.68,high?1.05:1.168,high?'#c6c5be':white,'dfYardWindow',(horiz?0:PI*.5)+(s<0?PI:0),high?1:Math.max(1,Math.round(dx/3.5)))
   }
  }
  if(!high&&e>=5&&b>4.31){
   const nr=Math.max(1,Math.round(b/8.59)),dz=b*2/nr;
   for(let i=0;i<nr;i++){
    const v=-b+(i+.5)*dz;
    const H=Math.min(e-.9,4.473);
    B(s*(a+.048),H*.5,v,.119,H,Math.min(5.38,dz*.62),'#97a3ab','dfYardTin',4.22);
    B(s*(a+.371),H+.081,v,.829,.108,Math.min(5.69,dz*.64),'#8d999e')
   }
  }
 }
 B(0,h,0,a*2+.279,.116,.33,roof);
 plane(x,-.033,z,w+1.348,d+1.384,'#93958e','slate',4.96)
}
function frontage(q){
 const {x,z,w,d,h,type}=q,other=type==='tongwei',n=other?6:5,t=h/n,L=x-w*.5,R=x+w*.5,F=z+d*.5;
 const win=(X,Y,Z,u,v,a=0,count=1)=>face(X,Y,Z,u,v,other?'#c5d5e6':'#c4c7c6','dfYardWindow',a,count);
 box(x,h*.5-.046,z,w,h+.092,d,'#f7f3e8','dfYardWall',4.225);
 box(x,.283,z,w+.14,.62,d+.14,'#777a78');
 box(x,h+.072,z,w+.3,.189,d+.34,'#e1ded1');
 const curtainWidth=other?7.55:11.14;
 for(let row=0;row<n;row++){
  const y=t*(row+.539);
  if(other)for(let i=0;i<4;i++){
   const Z=z+(i-1.5)*2.727;
   box(L-.063,y,Z,.132,2.537,2.368,'#817e73');win(L-.137,y,Z,2.228,2.407,-PI*.5)
  }
  else for(let i=-1;i<=1;i++)win(R+.032,y,z+i*3.541,1.67,1.869,PI*.5);
  for(let s of sides){
   const half=(w-curtainWidth)*.5-2.576,modules=other?5:7;
   for(let j=0;j<modules;j++){
    const u=x+s*(curtainWidth*.5+1.18+(j+.5)*half/modules),width=half/modules-(other?.83:.49);
    win(u,y,F+.036,width,other?2.381:1.737,0,other?2:1);
    if(other&&row===0)box(u+width*.5+.275,y,F+.138,.373,t+.081,.312,'#d6d0c3');
    if(!other&&(row+j)%4===1&&row>0){
     box(u+.39,y-1.254,F+.231,.931,.547,.445,'#c4c3bc');
     face(u+.39,y-1.254,F+.46,.68,.409,'#bbc0c2','dfYardTin')
    }
   }
  }
  win(x,y,F+.089,curtainWidth,t+.032,0,4)
 }
 for(let s of sides)box(x+s*(curtainWidth*.5+.38),h*.5,F+.781,.756,h+.473,1.86,'#e2dece','dfYardWall',4);
 box(x,4.21,F+2.362,curtainWidth+3.29,.717,5.27,'#e0dccc','dfYardWall',4);
 for(let s of sides)box(x+s*curtainWidth*.487,2.04,F+4.366,.418,4.11,.458,'#655f58');
 for(let j=0;j<3;j++)box(x,.068+.112*j,F+4.05-.258*j,curtainWidth+1.96,.173,3.18-j*.47,'#a4a09b');
 if(other){
  textMat('dfTongCan','通威，为了生活更美好！',{vertical:true,w:128,h:1536,fg:'#a14233',size:95,font:'"Microsoft YaHei",sans-serif'});
  face(L-.052,h*.548,F-1.75,2.12,h*.858,white,'dfTongCan',-PI*.5);
  textMat('dfTongHead','大丰通威',{w:512,h:128,fg:'#432f29'});
  face(L+4.13,h-.744,F+.114,6.631,1.125,white,'dfTongHead');
  box(x,h+1.379,F-.427,w*.641,.24,1.971,'#64655f');
  for(let j=0;j<22;j++)box(x+(j-10.5)*w*.029,h+.705,F-.265,.095,1.398,.104,'#575857');
 }else{
  textMat('dfQrRoof','江苏权润',{w:1024,h:192,fg:'#cc4637',font:'"Microsoft YaHei",sans-serif'});
  for(let i=0;i<4;i++){
   const X=x+6.02*(i-1.5)+4.397;
   line([X,h,z+.5],[X,h+3.433,F-.931],.051,'#737571');
   line([X,h,F-.89],[X,h+3.433,F-.89],.041,'#737571')
  }
  face(x+4.397,h+2.14,F-.791,22,3.75,white,'dfQrRoof')
 }
}
function gate(q){
 const {x,z,w,d,h,type}=q,west=type==='gateW',a=west?PI*.5:-PI*.5,s=west?1:-1;
 const X=x+s*w*.5;
 box(x,h*.49,z,w,h,d,'#e8e5d8','dfYardWall',3.42);
 box(x,h-.435,z+.448,w+.166,.927,d+1.339,'#f3efdf','dfYardWall',3.42);
 for(let j=0;j<(west?4:2);j++){
  const Z=z+(j-(west?1.5:.5))*2.11;
  box(X+s*.037,1.68,Z,.086,1.963,1.687,'#514c45');
  face(X+s*.085,1.68,Z,1.516,1.879,'#888f92','dfYardWindow',a,1)
 }
 face(x,1.56,z+d*.5+.039,w-.848,1.758,'#888f92','dfYardWindow',0,2);
 const Z=z+d*.5+.524;
 for(let a of sides)box(x+a*(w*.5-.128),1.583,Z+.469,.247,3.257,.258,'#eee7d6');
 textMat('dfFactoryGate'+s,west?'1':'2',{bg:'#1f355d',fg:'#d2e9f1',w:128,h:96});
 face(X+s*.106,h-.423,Z-.532,.515,.344,white,'dfFactoryGate'+s,a);
 if(west){
  const U=z-d*.5;
  box(x,h+.499,z-.816,w+.135,1.32,2.352,'#d9d6c7','dfYardWall',3.42);
  for(let i=-1;i<=1;i++)face(X+.088,h+.51,z-.816+i*.591,.272,.651,'#797e81','dfYardWindow',a);
  const A=U-2.337;
  for(let i of sides){
   const X=x+i*w*.5;
   const pts=[[X,0,A],[X,0,U],[X,5.57,U],[X,.318,A]];
   if(i>0)pts.reverse();
   quad(pts,'#e3decf','dfYardWall',pts.flatMap(([,y,Z])=>[(U-Z)/3.42,y/3.42]))
  }
  quad([[x-w*.5,.318,A],[x-w*.5,5.57,U],[x+w*.5,5.57,U],[x+w*.5,.318,A]],'#e4decd','dfYardWall',[0,0,0,1.7,1.48,1.7,1.48,0]);
  box(x,.14,A,w,.362,.084,'#c6c0ae');
  box(x,4.615,U+.814,w,1.913,1.73,'#e3decf','dfYardWall',3.42)
 }
}
function works(q){
 industrialMaterials();
 if(q.type==='tongwei'||q.type==='quanrun')frontage(q);
 else if(q.type==='gateW'||q.type==='gateE')gate(q);
 else workshop(q)
}
function gateApproach(){
 industrialMaterials();
 textMat('dfTongPanel','通威（大丰）饲料有限公司',{vertical:true,w:144,h:1728,fg:'#303a38'});
 textMat('dfQuanrunPanel','江苏权润大自然生物科技有限公司',{w:1536,h:128,fg:'#f0d59a',font:'KaiTi, STKaiti,serif'});
 box(6743.14,3.787,-1579.466,.87,7.679,2.641,'#e1ded1','dfYardWall',3);
 face(6742.687,4.044,-1579.89,1.124,6.194,white,'dfTongPanel',-PI*.5);
 face(6742.672,3.321,-1578.754,.686,6.421,'#6e879c','dfYardWindow',-PI*.5,1,4);
 box(6715.14,.901,-1575.85,.857,1.911,12.658,'#48453e');
 face(6715.579,1.018,-1575.85,11.68,1.145,white,'dfQuanrunPanel',PI*.5);
 for(const [x,a,b]of [[6715.11,-1592.99,-1582.2],[6744.22,-1590.21,-1580.569]]){
  const z=(a+b)*.5;
  face(x,.804,z,b-a,1.676,white,'dfFoldGate',PI*.5,(b-a)/3.054);
  box(x,.594,b-.132,.36,1.227,.277,'#b1b6b1');
  box(x,.966,b-.135,.373,.255,.207,'#373938')
 }
 plane(6696,.024,-1590.762,61.169,15.435,'#c8c9c4','laneSlab',6.412);
 plane(6784,.019,-1574.5,99,28.4,'#d4d4ce','laneSlab',6.214);
 plane(6750,.026,-1589,25.4,13,'#d4d3cd','laneSlab',6.33);
 plane(6704,-.017,-1600.291,38.362,17.4,'#b8bbb8','laneSlab',6.412);
 box(6715.946,.229,-1575.576,.741,.563,12.718,'#bfc88d','hedge',1.823);
 plane(6715.947,.007,-1575.74,1.778,15.156,white,'lowAO');
 for(let j=0;j<7;j++)shrubby(6715.994,-1569.56-j*1.89,.616,.763*j,seeded(7041+j));
 for(let j=0;j<10;j++)shrubby(6742.563,-1599.885-j*1.701,.88,.323*j,seeded(7439+j));
 box(6742.865,.774,-1590.52,.476,1.564,.392,'#b99442');
 box(6742.862,1.063,-1588.577,.067,.086,3.868,'#d7cfac');
 for(let j=0;j<6;j++)box(6742.856,1.065,-1590.244+j*.579,.073,.09,.304,'#994c3b');
 for(let i=0;i<21;i++)box(6741.867,.069,-1598.921-i*.746,.251,.218,.756,i%2?'#44433c':'#d4a72b')
}

function vergeSection(A,B,s,j){
 const r=seeded(18413+j),dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);
 const x=(A[0]+B[0])*.5,z=(A[1]+B[1])*.5;
 const angle=-Math.atan2(dz,dx);
 strip(...A,...B,s>0?1.47:2.033,s>0?'#c6be92':'#c1cb9b','grass',-.026,6.32);
 for(let i=0;i<6;i++){
  const k=r(),X=A[0]+dx*k+.64*(r()-.5),Z=A[1]+dz*k,H=.33+r()*.61;
  face(X,H*.45-.04,Z,1.22+r()*.72,H,shade('#d2e5b1',.67+r()*.47),'dfRoughSedge',angle+(r()-.5)*1.783)
 }
 if(s<0)face(x-.43,.19,z,l,.49,'#adb985','lowGreen',angle,1.4)
}
function channel(A,B,j){
 const r=seeded(88462+j*319),dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);
 const angle=-Math.atan2(dz,dx);
 strip(...A,...B,.63,'#a6a06c','grass',.002,3.771);
 for(let i=0;i<l/5.6;i++){
  const k=r(),x=A[0]+dx*k,z=A[1]+dz*k,H=.224+r()*.556;
  face(x,H*.46-.02,z,1.46+r()*1.9,H,shade('#dee6b0',.78+r()*.42),'rosetteGrass',angle+(r()-.5)*.584)
 }
}
function field(l,n,w,d,j){
 const r=seeded(74759+j),b=3+Math.floor(r()*4),color=['#b3b899','#aca480','#94a689','#989370','#a5af8d'][j%5];
 plane(l+w/2,-.049,n+d/2,w,d,'#a79879','grass',8.86);
 for(let i=0;i<b;i++){
  const a=w/b,x=l+(i+.5)*a,h=d-1.6-r()*1.9;
  plane(x,-.034,n+.5*d,h,a-.38,shade(color,.69+r()*.48),'grainRows',6.79,PI*.5);
  if(r()<.57)for(let f=-2;f<3;f++){
   face(x+a*f*.19,.117,n+.5*d,h,.372,shade('#b6ba8a',.7+r()*.24),'lowGreen',PI*.5,h/4.69)
  }
 }
}
function fallow(x,z,w,d,j){
 const r=seeded(83136+391*j);
 plane(x,-.035,z,w,d,shade('#b3ae83',.875+r()*.051),'grass',7.965);
 for(let k=0;k<w*d/8.79;k++){
  const X=x+(r()-.5)*w,Z=z+(r()-.5)*d,b=.239+r()*.567;
  const yaw=r()*PI,c=shade('#e1daaa',.76+r()*.34);
  face(X,b*.464-.042,Z,1.861+r()*3.341,b,c,'dfRoughSedge',yaw);
  if(k%3===2)face(X,b*.391-.047,Z,1.442+r()*2.579,b*.849,c,'dfRoughSedge',yaw+1.539)
 }
}
function inhabitable(x,z,r=.42){
 if(onRoad(x,z,r)||wet(x,z,.24))return false;
 const b=bin(x,z);
 if(b.buildings.some(q=>Math.abs(q.x-x)<q.w*.5+r&&Math.abs(q.z-z)<q.d*.5+r))return false;
 return !b.trees.some(q=>!q.reserve&&(q.x-x)**2+(q.z-z)**2<(q.r+r)**2)
}
export function initNursery(entry){
 const put=(x,z,fn)=>{const c=entry(x,z);(c.nursery??=[]).push(fn)};
 const solid=(x,z,r,u=0)=>register('trees',u?{x,z,r,u}:{x,z,r},x,z,1.62+r,1.62+r);
 const fence=(A,B,h,m,c,cap)=>{
  const n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.542);
  for(let i=0;i<n;i++)solid(A[0]+(B[0]-A[0])*i/n,A[1]+(B[1]-A[1])*i/n,.076);
  put(...A,()=>addLink(A,B,h,m,c,cap))
 };
 const sapling=(x,z,h,u,a,c,back=false)=>{
  if(!inhabitable(x,z,.405))return;
  solid(x,z,h*.0183,u);put(x,z,()=>livingTree(x,z,h,u,a,c,back?'back':'park',-.027))
 };
 // The floorplan has already been registered once, in town.js. Batch by
 // individual span so a block straddling a tile seam isn't tied to one end.
 for(let q of nurseryBlocks){
  if(q.type==='lodge'){put(q.x,q.z,()=>roofLodge(q));continue}
  if(!palette[q.type]){
   put(q.x,q.z,()=>works(q));continue
  }
  for(let j=0;j<q.bays;j++){
   const t=(j+.5)/q.bays-.5;
   put(q.x+(q.across?0:t*q.w),q.z-(q.across?t*q.d:0),()=>drawBay(q,j))
  }
 }
 // Exclude the road-crossing short returns from the reed and bank layer.
 let id=0;
 for(const [,P]of nurseryPonds){
  for(let i=0;i<P.length;i++){
   const A=P[i],B=P[(i+1)%P.length],dx=B[0]-A[0],dz=B[1]-A[1];
   const L=Math.hypot(dx,dz);if(L<5)continue;
   const n=Math.ceil(L/37);
   for(let j=0;j<n;j++){
    const U=[A[0]+dx*j/n,A[1]+dz*j/n],V=[A[0]+dx*(j+1)/n,A[1]+dz*(j+1)/n];
    const x=(U[0]+V[0])*.5,z=(U[1]+V[1])*.5,J=id++;
    if(!onRoad(x,z,.67))put(x,z,()=>channel(U,V,J))
   }
  }
 }
 for(let [l,r]of [[6148,6205],[6216,6266],[6278,6331],[6341,6392],[6403,6473]]){
  for(let [n,s]of [[-2524,-2428],[-2425,-2333],[-2308,-2211],[-2206,l>6290?-2145:-2096]]){
   const j=id++;
   put((l+r)*.5,(n+s)*.5,()=>field(l,n,r-l,s-n,j))
  }
 }
 const random=seeded(5488);
 for(const [l,r]of [[5432,5486],[5498,5549],[5561,5609],[5622,5674],[5686,5713]]){
  for(let j=0;j<3;j++){
   const n=-2042+63.36*j,ix=id++;
   put((l+r)*.5,n+31.03,()=>field(l,n,r-l,61.21,ix))
  }
 }
 for(let [l,n,r,s]of [[5296,-1819,5552,-1660],[5299,-2046,5419,-1860],[6578,-2033,6715,-1997],[6452,-1583,6484,-1575],[6542,-2025,6551,-1856]]){
  const U=Math.ceil((r-l)/43.16),V=Math.ceil((s-n)/41.6),w=(r-l)/U,d=(s-n)/V;
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){
   const x=l+w*(i+.5),z=n+d*(j+.5),seed=id++;
   put(x,z,()=>fallow(x,z,w+.035,d+.02,seed))
  }
 }
 // Between the west fields and the long transverse channel the two tree
 // lines sit either side of the path. Keep each crossing unobstructed.
 for(let e of streets.filter(q=>[863,864,868,869,873,875,876,879,880,881].includes(q.index))){
  for(let side of sides){
   const inset=e.w*.5+.27;
   const extent=e.source===102?(side>0?15.72:8.26):e.source===100||e.source===99?9.21:6.87;
   // The coarse land-cover raster had painted pavements across these
   // strips. Reconnect the grass to the bank, under (not over) the water.
   const m=Math.ceil((e.L-16)/36.6);
   for(let j=0;j<m;j++){
    const t=8+(e.L-16)*j/m,D=(e.L-16)/m,b=e.point(t+D*.5,side*(inset+extent*.5));
    put(b.x,b.z,()=>plane(b.x,-.055,b.z,D+.055,extent,side>0?'#c7cd99':'#c5d39c','grass',7.38,e.angle))
   }
   const tree=side>0?5.74:5.18;
   for(let t=12.5+random()*3.74;t<e.L-12;t+=7.311+random()*4.263){
    const a=e.point(t,side*tree),H=3.836+random()*2.32;
    if(random()>.16)sapling(a.x,a.z,H,H*(.263+random()*.107),random()*PI,shade('#c4d98e',.735+random()*.381),false);
    const b=e.point(t,side*4.461),c=e.point(t-4.41,side*4.461),d=e.point(t+4.437,side*4.461);
    if(onRoad(b.x,b.z,1.09)||wet(b.x,b.z,.06))continue;
    const key=id++;
    put(b.x,b.z,()=>{
     const rnd=seeded(key*6629);
     strip(c.x,c.z,d.x,d.z,2.661,'#bfc599','grass',-.029,5.86);
     for(let j=0;j<5;j++){
      const p=e.point(t+(rnd()-.5)*9.1,side*(4.311+(rnd()-.5)*1.55)),H=.33+rnd()*.553;
      const a=-e.angle+(rnd()-.5)*1.53,col=shade('#e3eec1',.77+rnd()*.34);
      face(p.x,H*.47-.036,p.z,1.16+rnd()*.98,H,col,'dfRoughSedge',a);
      face(p.x,H*.39-.043,p.z,1.02+rnd()*.91,H*.87,col,'dfRoughSedge',a+1.354)
     }
    })
   }
  }
 }
 // The ornamental path is an unlabelled, walkable trace in the aerial
 // view, not an invented route, attraction or private entrance.
 for(const path of [
  [[5864,-1923],[5889,-1935],[5904,-1952],[5921,-1967],[5935,-1969],[5952,-1956],[5971,-1951],[5991,-1954],[6006,-1967],[6023,-1979],[6038,-1985],[6059,-1987],[6070,-2005],[6084,-2019],[6093,-2018],[6103,-2004]],
  [[5991,-1954],[6019,-1954],[6021,-1936],[6035,-1935],[6040,-1947],[6057,-1936],[6115,-1936]],
  [[5862,-1901],[5906,-1922],[5922,-1945],[5921,-1967]],
  [[6041,-1919],[6066,-1923],[6078,-1945],[6075,-1968],[6070,-2005]]
 ]){
  for(let i=1;i<path.length;i++){
   const A=path[i-1],B=path[i];
   put(...A,()=>strip(...A,...B,1.756,'#d7c8af','roughTrack',-.022,3.021))
  }
 }
 for(let i=0;i<97;i++){
  const x=5737+random()*370,z=-2038+random()*121;
  if(!inhabitable(x,z,1.08))continue;
  sapling(x,z,3.94+random()*4.291,1.63+random()*.932,random()*PI,'#ccdb9b',i%2!==0)
 }
 put(6731,-1588,gateApproach);
 // Keep the measured gate cuts clear of generic planting. These markers
 // only reserve space, never add a collision surface.
 for(let x=6716;x<=6744;x+=2.44)for(let z=-1604;z<=-1575;z+=2.44)register('trees',{x,z,r:0,reserve:true},x,z,2.84,2.84);
 for(let j=0;j<8;j++)solid(6742.862,-1590.52+j*.484,.094);
 for(const e of streets.filter(q=>q.source===103)){
  const span=e.L;
  for(let t=15;t<span-11;t+=36.812){
   const {x,z}=e.point(t,e.w*.5+.856);
   if(z>-1604&&z<-1570||!inhabitable(x,z,.29))continue;
   solid(x,z,.114);put(x,z,()=>entryLamp(x,z))
  }
  for(let d=8.77;d<span-8.5;d+=4.383){
   const p=e.point(d,e.w*.5+1.331),q=e.point(d,e.w*.5+2.481);
   if(p.z>-1605&&p.z<-1568||p.z>-1891&&p.z<-1871||onRoad(q.x,q.z,.499))continue;
   put(p.x,p.z,()=>{
    plane(p.x,.199,p.z,4.389,1.227,'#b5c18c','grass',2.864,e.angle);
    face(p.x+.412,.467,p.z,4.419,.692,'#c9d6a1','dfLeafBank',-e.angle,1.204);
    face(p.x-.403,.475,p.z,4.419,.714,'#c4d5a6','dfLeafBank',-e.angle,1.132);
    plane(p.x,.684,p.z,4.392,.826,'#b6c387','hedge',1.942,e.angle);
    if(d%8>.9)shrubby(q.x,q.z,1.109,1.016,seeded(79+d*277))
   });
   if(d%8>3.08&&inhabitable(q.x,q.z,.378)){
    solid(q.x,q.z,.103,1.74);
    put(q.x,q.z,()=>livingTree(q.x,q.z,4.476,1.711,d*.885,'#c7d495','setback',.015))
   }
  }
 }
 for(const [x,a,b,r]of [[6715.11,-1593.23,-1582.2,.116],[6744.22,-1590.75,-1580.54,.119],[6715.14,-1582.17,-1569.55,.414],[6743.14,-1580.79,-1578.13,.44],[6714.91,-1607.12,-1604.79,.962]]){
  for(let z=a;z<=b;z+=.43)solid(x,z,r)
 }
 for(const [x,a,b]of [[6715.53,-1796,-1607.63],[6715.53,-1569.45,-1532],[6743.8,-1804,-1598.71],[6743.83,-1578.04,-1524]]){
  const n=Math.ceil((b-a)/5.34);
  for(let j=0;j<n;j++){
   const z=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n,s=x<6730?1:-1;
   fence([x,z],[x,v],1.72,'dfPicket','#bcc3b2','#495346');
   put(x,z,()=>{
    // Approaching from 公园路 can stream this edge before either gate
    // or the adjacent works. Do not depend on another chunk's materials.
    industrialMaterials();
    box(x,.978,z,.336,2.06,.331,s<0?'#845044':'#beb6a4','dfYardWall',1.08);
    box(x,2.023,z,.438,.112,.433,s<0?'#814639':'#d8d4c5');
    face(x+.688*s,.423,(z+v)*.5,v-z,.98,'#d6e5a9','dfLeafBank',PI*.5);
    plane(x+.797*s,-.029,(z+v)*.5,2.118,v-z,'#b3cb98','grass',4.335)
   });
   if(j%2===0&&!(z>-1597&&z<-1573))sapling(x+1.286*s,z+1.08,4.37+random()*1.78,1.875,random()*PI,'#b6ce8c')
  }
 }
 // Rows and belts only where visible in the overhead reference. Do not
 // distribute the same hedge or tall tree to every side of every farm road.
 for(const [x1,z1,x2,z2,step,base]of [
  [6587,-1794,6587,-1573,8.4,4.8],[6590,-1771,6708,-1771,7.04,4.14],[6601,-1671,6700,-1671,6.89,4.3],
  [6579,-2056,6635,-2056,6.98,4.01],[6652,-2056,6723,-2055,7.09,4.25],[6574,-2031,6574,-1854,7.54,4.84],
  [6151,-2043,6478,-2039,7.59,5.483],[6241,-1836,6418,-1835,7.619,4.247],
  [6296,-1805,6461,-1806,6.92,4.36],[6237,-1601,6473,-1568,6.627,5.89],
  [6356,-1781,6356,-1621,6.14,6.047],[6403,-1734,6474,-1734,7.548,4.912],
  [6452,-1714,6459,-1587,5.9,5.636],[6469,-1562,6470,-1544,5.98,5.162],
  [5200,-1660,5248,-1660,5.97,5.877],[5142,-1661,5194,-1661,5.178,5.23],
  [5185,-2048,5195,-1865,6.77,3.88],[5242,-2048,5250,-1854,6.99,3.64]
 ]){
  const n=Math.floor(Math.hypot(x2-x1,z2-z1)/step);
  for(let j=0;j<=n;j++){
   const x=x1+(x2-x1)*j/n+random()-.5,z=z1+(z2-z1)*j/n+random()-.5,H=base*(.833+random()*.391);
   sapling(x,z,H,H*(.283+random()*.145),random()*PI,shade('#d0e1a5',.795+random()*.39),j%3!==1)
  }
 }
 for(let j=0;j<32;j++){
  const x=6495+random()*34,z=-1571+random()*39;
  if(!inhabitable(x,z,1.13))continue;
  if(j%4===2)sapling(x,z,4.9+random()*4.831,1.475+random(),random()*PI,'#bdd197',true);
  else put(x,z,()=>shrubby(x,z,1.985+Math.sin(j)*.441,j*.463,seeded(8531+j)))
 }
 for(let j=0;j<34;j++){
  const x=6386+random()*89,z=-1682+random()*96;
  if(!inhabitable(x,z,1.2))continue;
  sapling(x,z,4.87+random()*2.82,1.41+random(),random()*PI,'#c2d68e',true)
 }
 for(const e of streets)if(e.source===96){
  const half=e.w*.5,r=seeded(118341+e.index);
  const start=Math.max(9,e.a.w*.5+2.96),end=e.L-Math.max(9,e.b.w*.5+2.96),count=Math.max(1,Math.round((end-start)/4.22));
  const pt=(d,off)=>{const {x,z}=e.point(d,off);return [x,z]};
  for(let s of sides){
   const v=s*(half+.926);
   const m=Math.ceil((end-start)/31.5);
   for(let j=0;j<m;j++){
    const k=(end-start)/m,X=e.point(start+(j+.5)*k,s*(half+(s<0?3.738:1.952)));
    put(X.x,X.z,()=>plane(X.x,-.041,X.z,k+.027,s<0?7.58:4.06,'#c1d09b','grass',6.472,e.angle))
   }
   for(let j=0;j<count;j++){
    const a=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count;
    const A=pt(a,v),B=pt(b,v),J=id++;
    if(onRoad(...A,.218)||onRoad(...B,.218))continue;
    put(...A,()=>vergeSection(A,B,s,J));
    if(s>0){
     const F=pt(a,half+1.934),G=pt(b,half+1.934);
     if(!onRoad(...F,.4)&&!onRoad(...G,.4))fence(F,G,1.192,'dfWire','#488068','#3c6654')
    }
   }
   for(let t=start+r()*3;t<end;t+=5.5+r()*1.77){
    const [x,z]=pt(t,s*(half+.742+r()*.39)),H=4.31+r()*2.061;
    sapling(x,z,H,H*(.258+r()*.09),r()*PI,shade(r()<.42?'#d2e7ae':'#c1d6a5',.92+r()*.28))
   }
  }
  for(let t=start+14;t<end;t+=37.6){
   const [x,z]=pt(t,-half-1.445);
   if(inhabitable(x,z,.288)){solid(x,z,.127);put(x,z,()=>armLight(x,z))}
  }
 }
 // Only the surveyed southern walk and the short arrival court, not the
 // rest of the street, have this trellis, stone, notice and timber house.
 for(let j=0;j<=58;j++){
  const z=-1802+j*4,x=vineX(z);
  put(x,z,()=>web(x,z,j,j===58));
  for(let s of sides){
   solid(x+s*3.124,z,.155);
   if(j===58)continue;
   const p=s<0?3.61:4.71,a=x+s*p,b=vineX(z+4)+s*p;
   fence([a,z],[b,z+4],s<0?1.256:1.398,s<0?'dfPicket':'dfWire',s<0?'#a3b4a7':'#8b9383','#425c52');
   if(s<0||j>=49||j%3===0){
    const X=x+s*(s<0?4.73:4.126),Z=z+2.084,k=id++;
    put(X,Z,()=>shrubby(X,Z,s<0?1.84:1.956,k*.41,seeded(48185+k)))
   }
  }
 }
 const gate=vineX(-1570);
 for(let s of sides)solid(gate-4.06+s*.413,-1570,.049);
 solid(gate-5.446,-1568.84,1.277);solid(gate-6.74,-1568.26,.663);
 put(gate,-1570,()=>{
  rock(gate-5.446,-1568.84,771,1.77,2.027,1.273);
  rock(gate-6.74,-1568.26,186,.936,1.097,.784);
  for(let j=0;j<16;j++){
   const t=TAU*j/16,X=gate-5.715+2.149*Math.sin(t),Z=-1568.686+1.364*Math.cos(t);
   shrubby(X,Z,.483+j%3*.228,t,seeded(66320+j))
  }
  for(let j=0;j<5;j++)shrubby(gate+4.49,-1569.12+1.795*j,2.657-j*.174,.492*j,seeded(5360+j));
 });
 for(let j=0;j<18;j++){
  const z=-1559+j*1.773,x=vineX(z)+4.519+random()*.91;
  put(x,z,()=>shrubby(x,z,1.431,j*.719,seeded(83911+j)))
 }
 for(let j=0;j<41;j++){
  const z=-1807+j*6.473,x=vineX(z)-8.195-random()*6.6;
  sapling(x,z,5.52+random()*3.284,1.482+random()*.941,random()*PI,'#c4dd99',j%3!==1)
 }
 for(let j=0;j<9;j++){
  const x=6449.2+3.835*j;
  fence([x,-1542.88],[x+3.835,-1542.88],1.673,'dfPicket','#aaa793','#414238')
 }
 // Short concrete crossing seen between the two offset canal mouths.
 const cross=streets.find(q=>Math.abs(q.a.x-6497.5)<.41&&q.b.x>6730&&q.a.z<-2010);
 if(cross){
  const z=cross.a.z+(6559.6-cross.a.x)*cross.v/cross.u;
  for(let s of sides){
   put(6559.6,z,()=>farmRail(z,s));
   for(let j=-20;j<=20;j++)solid(6559.6+j*.531,z+j*.531*cross.v/cross.u+s*6.308,.107)
  }
 }
}
export function* drawNursery(items){
 sheets();yield;
 for(const fn of items){fn();yield}
}
