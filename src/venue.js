// Interpretive multi-use hall, not an architectural survey. The proscenium,
// wide LED wall and low stage take their cue from the 2026 campus arts festival.
import {PI,TAU,block,slope,seeded} from './layout.js';
import {T,scene,cam,box,face,post,plane,beam,ring,material,canvas,grain,commit,textMat,ao} from './gfx.js';
const floor=.584,stageH=1.604,rng=seeded(7653);
const ink='#183d51',navy='#245164',silver='#c1cacb',cream='#efe9dc';
let inside=[],present=false;
export function venueVisibility(){
 const {x,z}=cam.position;
 const k=present?12:0;
 const show=x>-269-k&&x<-147+k&&z>-166-k&&z<8+k;
 if(show===present&&inside[0]?.visible===show)return;
 present=show;for(let m of inside)m.visible=show;
}
function materials(){
 // Warm bounced light, independent of the occlusion atlas used outdoors.
 const shaded=(name,img=null,sides=T.FrontSide)=>{
  const m=material(name,img,{side:sides,shadow:false,receive:false});
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 arenaPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\narenaPos=position;');
   s.fragmentShader='varying vec3 arenaPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
    'vec3 pp=arenaPos-vec3(-208.,.58,-105.);',
    'float edge=min(25.35-abs(pp.x),28.3-abs(pp.z));',
    'float fill=.19+.23*smoothstep(-1.,8.,edge)+.12*smoothstep(4.,9.,pp.y);',
    'float pool=.24*exp(-abs(pp.z+19.)*.17)+.15*exp(-abs(pp.z-26.)*.37);',
    'outgoingLight=outgoingLight*.46+diffuseColor.rgb*(vec3(1.,.986,.955)*fill+vec3(1.,.91,.76)*pool+.035);',
    'outgoingLight*=.71+.29*smoothstep(0.,.8,max(pp.y,edge));',
    '#include <opaque_fragment>'
   ].join('\n'));
  };return m
 };
 shaded('arena');
 shaded('perforated',canvas(512,256,(g,w,h)=>{
  g.fillStyle='#cba373';g.fillRect(0,0,w,h);
  for(let j=0;j<40;j++){
   const x=j*w/40;g.fillStyle=j%5===0?'#6f5943':'#98764d';g.fillRect(x,0,3,h);
   g.fillStyle='rgba(255,239,198,.37)';g.fillRect(x+3,0,1.8,h)
  }
  for(let y=1;y<=h;y+=128){g.fillStyle='#8c7157';g.fillRect(0,y,w,2)}
  grain(g,w,h,12,rng)
 }));
 material('highWindows',canvas(512,256,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#94b5ca');a.addColorStop(.58,'#d3e7ed');a.addColorStop(1,'#b4c8c4');
  g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++){g.fillStyle='rgba(255,255,234,'+rng()*.34+')';g.fillRect(j*w/6,0,w/6,h)}
  g.fillStyle='#62757c';for(let j=0;j<6;j++)g.fillRect(j*w/6,0,5,h);
  for(let y of [0,88,251])g.fillRect(0,y,w,5);
  grain(g,w,h,6,rng)
 }),{shadow:false,flat:true});
 const wood=material('maple',canvas(1024,1024,(g,w,h)=>{
  g.fillStyle='#88592f';g.fillRect(0,0,w,h);
  for(let j=0;j<64;j++){
   const y=j*16;
   for(let x=-rng()*134;x<w;){
    let L=112+~~(rng()*99),v=~~(rng()*17);
    g.fillStyle='rgb('+(211+v)+','+(159+v)+','+(98+v)+')';g.fillRect(x,y,L-.68,15.35);
    g.fillStyle='rgba(252,245,196,.17)';g.fillRect(x,y+.57,L-.76,.66);
    for(let k=0;k<12;k++){g.fillStyle=rng()<.48?'#99603824':'#fff3ce2b';g.fillRect(x+rng()*L*.51,y+rng()*15,2+rng()*L*.45,.35+rng()*.86)}
    x+=L
   }
  }
  grain(g,w,h,10,rng)
 }),{flat:true,shadow:false});
 wood.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 fp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fp=position;');
  s.fragmentShader='varying vec3 fp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
   'vec2 court=fp.xz+vec2(208.,105.);',
   'float border=min(18.55-abs(court.x),22.4-abs(court.y));',
   'float light=(.67+.26*smoothstep(0.,7.,border))*(.92+.08*cos(court.y*.76));',
   'vec3 eye=normalize(cameraPosition-fp);vec2 proj=court-eye.xz*9./max(.08,eye.y);',
   'vec2 lamp=abs(mod(proj+vec2(3.,3.5),vec2(6.,7.))-vec2(3.,3.5));',
   'float gloss=exp(-lamp.x*lamp.x*1.1-lamp.y*lamp.y*2.6)*(1.-smoothstep(17.,26.,max(abs(proj.x),abs(proj.y))));',
   'float lightBand=exp(-abs(proj.y+23.)*.15-abs(proj.x)*.066);',
   'outgoingLight=outgoingLight*light+gloss*vec3(.12,.117,.109)+lightBand*vec3(.026,.08,.106);',
   '#include <opaque_fragment>'
  ].join('\n'))
 };
 material('stageArt',canvas(1536,768,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#123d55');a.addColorStop(.52,'#2d7785');a.addColorStop(1,'#173c53');
  g.fillStyle=a;g.fillRect(0,0,w,h);
  const b=g.createRadialGradient(1093,435,5,1093,435,364);
  b.addColorStop(0,'#ffd6958f');b.addColorStop(1,'#ffcc8e00');g.fillStyle=b;g.fillRect(0,0,w,h);
  g.fillStyle='#ffdda3';g.beginPath();g.ellipse(1113,433,124,145,0,0,TAU);g.fill();
  function school(x,y,W,rows,c){
   const H=rows*37;g.fillStyle=c;g.fillRect(x,y-H,W,H);g.beginPath();g.moveTo(x-17,y-H);g.lineTo(x+53,y-H-35);g.lineTo(x+W-53,y-H-35);g.lineTo(x+W+17,y-H);g.fill();
   for(let j=0;j<rows;j++)for(let k=0;k<Math.floor(W/43);k++){
    g.fillStyle=rng()>.76?'#f7cb83':'#77a7a7';g.fillRect(x+7+k*43,y-H+9+j*37,29,18)
   }
  }
  for(let i=0;i<134;i++){
   const x=rng()*w;g.fillStyle=i%2?'#28595f':'#437777';g.beginPath();g.arc(x,571+rng()*130,46+rng()*44,0,TAU);g.fill()
  }
  school(652,644,388,4,'#16495a');school(1035,651,306,4,'#215769');school(1295,650,261,3,'#346575');
  for(let i=0;i<9;i++){
   const X=780+rng()*321,Y=199+rng()*108;
   g.strokeStyle='#eff4dc';g.lineWidth=2.5;g.beginPath();g.moveTo(X-14,Y-4);g.quadraticCurveTo(X-6,Y-4,X,Y+4);g.quadraticCurveTo(X+4,Y-5,X+14,Y-8);g.stroke()
  }
  g.fillStyle='#153e50';g.fillRect(0,638,w,132);
  for(let j=0;j<138;j++){
   let x=rng()*w,y=641+rng()*126;g.fillStyle=rng()>.7?'#eac17e58':'#8ec9c461';g.fillRect(x,y,rng()*52,1+rng()*3)
  }
  g.fillStyle='#fff9db';g.font='bold 119px KaiTi, STKaiti, serif';g.fillText('明 德 至 善',96,326);
  g.fillStyle='#f6d390';g.fillRect(108,368,502,3);
  g.font='37px "Microsoft YaHei",sans-serif';g.fillStyle='#fff7df';g.fillText('江 苏 省 大 丰 高 级 中 学',106,439);
  grain(g,w,h,4,rng)
 }),{wrap:false,flat:true,shadow:false});
 material('midSeal',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#e8e4ca';g.beginPath();g.arc(192,192,190,0,TAU);g.fill();g.fillStyle='#216065';g.beginPath();g.arc(192,192,178,0,TAU);g.fill();
  g.strokeStyle='#f4d799';g.lineWidth=3;g.beginPath();g.arc(192,192,159,0,TAU);g.stroke();
  g.textAlign='center';g.fillStyle='#f9edcd';g.font='bold 120px KaiTi,serif';g.fillText('丰中',192,216);
  g.fillStyle='#fbda8e';g.font='bold 36px Georgia,serif';g.fillText('1 9 3 8',192,276)
 }),{flat:true,wrap:false,alphaTest:.5,shadow:false});
}
function walls(x,z,w,d){
 for(let side of [-1,1]){
  let X=x+side*(w*.5-.595),a=-side*PI/2;
  face(X,6.43,z,d-.99,11.85,cream,'arena',a);
  face(X-side*.074,4.01,z,d-1.18,6.75,'#fff','perforated',a,11,2);
  face(X-side*.083,9.31,z,d-1.2,3.61,'#fff','highWindows',a,11);
  for(let j=0;j<=12;j++){
   const Z=z+(j/12-.5)*(d-1.59);
   box(X-side*.24,6.18,Z,.51,11.96,.56,'#eee7da','arena');
  }
  for(let h of [7.31,11.13])box(X-side*.19,h,z,.46,.25,d-.89,'#efece5','arena');
  const sw=(w-5.44)*.5,xx=x+side*(sw+5.44)/2;
  face(xx,4.16,z+d*.5-.56,sw,7.23,'#fbf5ec','perforated',PI,4,3);
  face(x+side*6.1,2.59,z+d*.5-.608,6.63,3.94,'#fbf5e9','porchDoors',PI);
  box(xx,1.12,z+d*.5-.57,sw,1.14,.18,navy,'arena');
 }
 face(x,9.85,z+d*.5-.639,w-1.28,4.58,'#fff','highWindows',PI,10);
 face(x,6.11,z+d*.5-.58,5.5,3.17,'#fff','perforated',PI);
 textMat('gymExit','出  口',{w:320,h:128,bg:'#267760',size:74,fg:'#ffffff',font:'"Microsoft YaHei",sans-serif'});
 face(x,4.9,z+d*.5-.615,1.28,.44,'#fff','gymExit',PI);
 box(x,12.093,z,w-.95,.32,d-.9,'#9baab2','arena');
 for(let j=-3;j<=3;j++){
  const Z=z+7*j;
  for(let y of [10.7,11.87])box(x,y,Z,w-.96,.145,.126,silver,'arena');
  for(let i=0;i<24;i++){
   const X=x+(i-12)*2.06;
   beam([X,10.74,Z],[X+1.03,11.84,Z],.059,.06,silver,'arena',5);
   beam([X+1.03,11.84,Z],[X+2.06,10.74,Z],.059,.059,silver,'arena',5)
  }
  for(let i=-3;i<=3;i++){
   const X=x+6*i;
   box(X,10.52,Z,2.42,.24,.684,'#485863','arena');
   box(X,10.382,Z,2.28,.063,.579,'#fffbe7','glow')
  }
 }
 for(let j=-5;j<=5;j++)box(x+j*4.38,11.77,z,.105,.206,d-.97,'#c5ced0','arena');
}
import {eyeFlight} from './motion.js';
function stage(x,z){
 const back=z-27.42,front=z-18.54,h=stageH-floor;
 eyeFlight({x,z:front+6*.405},{x,z:front},13.14,floor,stageH);
 box(x,6.29,back,49.9,11.5,.74,'#353744','arena');block(x,back,49.87,.8);
 box(x,stageH-h*.5,(back+front)*.5,33,h,front-back,'#875943','arena');
 slope(x,(back+front)/2,33,front-back,stageH);
 plane(x,stageH+.012,(back+front)*.5,32.9,front-back,'#e3caaf','maple',8.6);
 for(let j=0;j<6;j++){
  const y=(j+1)*h/6,Z=front+(5.5-j)*.405;
  box(x,floor+y/2,Z,13.14,y,.416,'#98704f','arena');
  box(x,floor+y-.011,Z+.185,13.22,.039,.069,'#ece1ba','glow');
  slope(x,Z,13.14,.416,y+floor)
 }
 for(let s of [-1,1]){
  box(x+s*11.53,1.081,front+.033,9.89,.987,.121,ink,'arena');
  box(x+s*14.86,6.27,back+1.99,3.39,9.37,1.12,'#622b32','arena');
  for(let i=0;i<11;i++){
   const X=x+s*(13.26+i*.315);
   post(X,back+2.58,1.62,9.23,.174,i%2?'#893d42':'#7f3135','arena',8)
  }
  block(x+s*14.95,back+2.61,3.5,.89,11.3);
  for(let j=0;j<5;j++){
   const X=x+s*15.34,Y=8.9-j*.493;
   box(X,Y,back+3.44,.89,.468,.81,'#202532','arena');
   box(X,Y,back+3.86,.72,.346,.05,'#37414c','arena')
  }
  for(let k=0;k<3;k++){
   const X=x+s*(4.27+k*4.12),Z=front-.89;
   box(X,stageH+.195,Z,.79,.39,.5,'#30323a','arena');block(X,Z,.81,.54,stageH+.43);
   face(X,stageH+.208,Z+.253,.699,.293,'#17232a','arena')
  }
 }
 box(x,6.06,back+2.05,26.69,8.85,.46,'#151c27','arena');
 face(x,6.06,back+2.297,19.55,8.36,'#fffffe','stageArt');
 for(let s of [-1,1]){
  box(x+s*9.84,6.06,back+2.31,.069,8.45,.06,'#506f78','arena');
  for(let i=0;i<5;i++)box(x+s*(10.13+i*.64),6.06,back+2.306,.059,8.49,.061,'#2c343f','arena');
  // Short warm edge lights frame the stage stairs.
  for(let j=0;j<7;j++)box(x+s*(7.08+j*1.44),1.454,front+.101,.63,.037,.025,'#efca8a','glow')
 }
 block(x,back+2.08,26.72,.5,10.65);
 box(x,10.81,front+1.52,34.82,.22,.277,ink,'arena');
 for(let j=-9;j<=9;j++){
  const X=x+j*1.72;
  box(X,10.44,front+1.55,.384,.681,.414,'#25343b','arena');
  box(X,10.099,front+1.55,.335,.038,.369,j%3?'#ffe6c0':'#cbebff','glow')
 }
}
function seats(x,z){
 for(let s of [-1,1]){
  const start=17.88;
  for(let row=0;row<7;row++){
   const X=x+s*(start+.87*row),y=floor+(row+1)*.35;
   box(X,(floor+y)*.5,z,.88,y-floor,36.5,'#9d9e9c','arena');
   slope(X,z,.88,36.5,y);
   for(let j=-2;j<2;j++){
    const Z=z+(j+.5)*9.10;
    box(X,y+.169,Z,.54,.174,7.22,navy,'arena');
    block(X,Z,.62,7.33,y+1.17);
    for(let i=0;i<12;i++){
     const P=Z+(i-5.5)*.607,c=(row+Math.floor(i/4)+j+6)%5===0?'#73abc7':row<2?'#23648f':'#4786a6';
     box(X-s*.045,y+.29,P,.58,.127,.566,c,'arena');
     box(X+s*.217,y+.544,P,.11,.49,.553,c,'arena');
     box(X+s*.218,y+.792,P,.122,.058,.529,'#a3c8d9','arena');
    }
   }
   for(let k=-2;k<=2;k++)box(X-.392*s,y+.013,z+k*9.085,.072,.025,k===2||k===-2?1.01:1.7,'#ffdb87','arena')
  }
  box(x+s*23.95,floor+1.22,z,.99,2.45,36.54,'#afb0aa','arena');
  slope(x+s*23.95,z,1.02,36.54,floor+2.45);
  for(let side of [-1,1]){
   const Z=z+side*18.34;
   for(let i=0;i<8;i++){
    const X=x+s*(17.47+i*.857);
    post(X,Z,floor+.35*(i+.8),1.03,.049,silver,'arena');
   }
   beam([x+s*17.47,floor+1.31,Z],[x+s*23.469,floor+3.76,Z],.065,.065,silver,'arena',7);
   block(x+s*20.98,Z,7.26,.128,4.42);
  }
 }
}
function court(x,z){
 const hh=floor+.032,paint='#fff3d9',azur='#267582';
 const line=(X,Z,w,d,col=paint,dy=0)=>plane(x+X,hh+dy,z+Z,w,d,col,'glow');
 plane(x,floor+.009,z,49.78,55.87,'#faf6ee','maple',11.42);
 for(let s of [-1,1]){
  line(0,7.89*s,29.46,.8,azur,-.009);line(14.35*s,0,.71,15.8,azur,-.008);
  line(0,7.51*s,28.09,.087);line(14*s,0,.089,15.09);
  line(11.08*s,0,5.75,4.86,azur,-.007);
  for(let k of [-1,1])line(11.1*s,2.45*k,5.81,.075);
  line(8.2*s,0,.074,4.93);line(12.58*s,6.607,2.84,.075);line(12.58*s,-6.607,2.84,.075);
  ring(x+8.198*s,hh+.005,z,1.85,1.85,1.77,1.77,paint,'glow',0,TAU,54);
  ring(x+12.42*s,hh+.006,z,6.78,6.78,6.70,6.70,paint,'glow',s>0?PI+.19:.19,s>0?TAU-.19:PI-.19,77);
  const X=x+s*15.96;
  ao(X,z,5.26,2.81,floor+.021);
  ao(x+s*17.56,z,3.5,47,floor+.022);
  box(X,floor+.397,z,1.83,.79,1.07,ink,'arena');block(X,z,1.92,1.16,2.75);
  box(X+s*.4,floor+1.859,z,.396,2.976,.463,navy,'arena');
  box(X-s*1.296,floor+3.34,z,3.82,.196,.232,navy,'arena');
  beam([X+s*.41,floor+1.32,z],[X-s*2.84,floor+3.34,z],.11,.11,navy,'arena',6);
  beam([X+s*.41,floor+3.92,z],[X-s*2.63,floor+3.39,z],.059,.059,silver,'arena',6);
  const board=x+s*12.85;
  box(board,floor+3.469,z,.10,1.19,1.82,'#a7c4cf','arena');
  face(board-s*.058,floor+3.469,z,1.82,1.20,'#fff','backboard',-s*PI/2);
  const rim=board-s*.352;
  ring(rim,floor+3.05,z,.25,.25,.207,.207,'#ea6033','two',0,TAU,28);
  box(board-s*.106,floor+3.035,z,.18,.062,.18,'#d54830','arena');
  for(let i=0;i<12;i++)for(let a of [-1,1]){
   let u=i*PI/6,v=u+a*.77;
   beam([rim+.232*Math.cos(u),floor+3.05,z+.232*Math.sin(u)],[rim+.13*Math.cos(v),floor+2.676,z+.13*Math.sin(v)],.008,.008,cream,'arena',4)
  }
 }
 line(0,0,.082,15.14);
 ring(x,hh+.007,z,1.91,1.91,1.83,1.83,azur,'glow',0,TAU,64);
 plane(x,hh+.011,z,3.57,3.57,'#fff','midSeal');
}
export function venue({x,z,w,d}){
 commit();
 const start=scene.children.length;
 materials();walls(x,z,w,d);stage(x,z);seats(x,z+.89);court(x,z+1.89);
 commit();inside=scene.children.slice(start);
 for(const m of inside){m.castShadow=false;m.receiveShadow=false;m.userData.skipMirror=true}
 venueVisibility()
}
