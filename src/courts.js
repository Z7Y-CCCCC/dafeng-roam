// The paired galleries and planted teaching courts are interpreted from the
// 2025 campus film (00:09–01:35). Distances and stair access are game design.
import {PI,TAU,seeded,block,disk,slope,footprints,mapPolys} from './layout.js';
import {T,canvas,material,mats,textMat,grain,box,plane,face,ring,oval,quad,beam,post,ao,shade,poly} from './gfx.js';
import {tree,shrub,bed,bench,hedge,light} from './nature.js';

const warm='#edcfb1',white='#fffaf0',steel='#4d6469',plaster='#fff9ec',fh=3.82,deck=4.04;
const rnd=seeded(32987);
const texts=['勤奋自主合作进取','大气和谐求实创新','明德至善'];
function courtMaterials(){
 material('pinkPave',canvas(768,768,(g,w,h)=>{
  const n=6;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=i*w/n,y=j*h/n,k=Math.floor(rnd()*12);
   g.fillStyle='rgb('+(194+k)+','+(194+k)+','+(187+k)+')';g.fillRect(x,y,128,128);
   g.fillStyle='rgba(87,79,73,.45)';g.fillRect(x,y,1.4,128);g.fillRect(x,y,128,1.6);
   g.fillStyle='rgba(255,252,239,.34)';g.fillRect(x+1.4,y+1.4,1.8,126);g.fillRect(x,y+1.6,128,1.5)
  }
  for(let i=0;i<6;i++){
   const k=~~(rnd()*11);
   g.fillStyle='rgb('+(185+k)+','+(149+k)+','+(136+k)+')';
   g.fillRect(0,128*i+1,39,126);g.fillRect(729,128*i+1,39,126);
   g.fillRect(128*i+1,0,126,39);g.fillRect(128*i+1,729,126,39)
  }
  g.fillStyle='#545357';for(let x of [0,706])for(let y of [0,706])g.fillRect(x,y,62,62);
  grain(g,w,h,24,rnd)
 }),{shadow:false});
 material('gallerySteel',canvas(384,192,(g,w,h)=>{
  g.fillStyle='#576369';
  for(let i=0;i<12;i++){
   g.fillStyle='#596467';g.fillRect(13+i*32,0,6,192);g.fillStyle='#9aa6a6';g.fillRect(14+i*32,0,2,192)
  }
  for(let y of [0,29,167,188]){
   g.fillStyle='#617173';g.fillRect(0,y,w,6);g.fillStyle='#aeb1a9';g.fillRect(0,y+1,w,1.5)
  }
 }),{side:T.DoubleSide,alphaTest:.42,shadow:false});
 const glyphs=[...new Set(texts.join(''))];
 const c=canvas(1024,1024,(g,w,h)=>{
  g.textAlign='center';g.textBaseline='middle';g.font='bold 130px KaiTi,STKaiti,"Microsoft YaHei",serif';
  for(let i=0;i<glyphs.length;i++){
   const x=i%5*200,y=Math.floor(i/5)*200;
   const fill=g.createLinearGradient(x,y,x,y+196);
   fill.addColorStop(0,'#b72f43');fill.addColorStop(1,'#89233b');
   g.fillStyle=fill;g.fillRect(x,y,198,198);g.strokeStyle='#daa689';g.lineWidth=3;g.strokeRect(x+7,y+7,184,184);
   g.fillStyle='#fffae1';g.fillText(glyphs[i],x+99,y+105)
  }
 });
 material('virtue',c,{shadow:false,side:T.FrontSide,wrap:false,emissive:0x100607});
 mats.virtue.userData.glyphs=glyphs;
 textMat('upTwo','二层连廊 ↑',{fg:'#fffcf3',bg:'#25655b',w:720,h:170,size:100,font:'"Microsoft YaHei",sans-serif'});
 textMat('downTwo','↓ 下楼',{fg:'#fffcf3',bg:'#25655b',w:600,h:160,size:102,font:'"Microsoft YaHei",sans-serif'});
}
function badge(x,y,z,letter,angle){
 const i=mats.virtue.userData.glyphs.indexOf(letter),u=(i%5*200+2)/1024,v=1-(~~(i/5)*200+196)/1024,k=193/1024;
 const a=.536*Math.cos(angle),b=-.536*Math.sin(angle);
 quad([[x-a,y-.45,z-b],[x+a,y-.45,z+b],[x+a,y+.45,z+b],[x-a,y+.45,z-b]],'#fff','virtue',[u,v,u+k,v,u+k,v+k,u,v+k]);
 box(x-Math.sin(angle)*.024,y,z-Math.cos(angle)*.024,Math.abs(a)*2+.017,.912,Math.abs(b)*2+.019,'#a3423d','fine')
}
// A continuous tiled walk at ground level, with a usable upstairs walkway.
// Segment axes are world-aligned, so the collision surface and mesh share endpoints.
function rail(x,z,X,Z,h,sign=false){
 const horiz=Math.abs(X-x)>Math.abs(Z-z),cx=(x+X)/2,cz=(z+Z)/2,L=Math.hypot(X-x,Z-z);
 const plank=(y,w,r,c,m)=>box(cx,y,cz,horiz?L:r,w,horiz?r:L,c,m);
 plank(h+.101,.202,.201,'#ddc1a7','fine');
 plank(h+1.115,.074,.124,steel,'fine');
 plank(h+1.043,.045,.083,'#8e9897','fine');
 face(cx,h+.594,cz,L,.87,'#eeeef1','gallerySteel',horiz?0:PI/2,L/1.85,1);
 block(cx,cz,horiz?L:.168,horiz?.168:L,h+1.155,h-.115)
}
function pier(x,z){
 box(x,7.78,z,.46,15.56,.49,white);box(x,.356,z,.548,.71,.553,'#b39885','fine');
 box(x,.76,z,.57,.083,.58,'#d6b697','fine');block(x,z,.51,.54,15.75);
}
function ledge(x,z,w,d,h,roof=false){
 box(x,h-.17,z,w,.33,d,roof?'#c9bba5':warm);
 box(x,h-.042,z,w+.048,.105,d+.048,'#f9f2e6','fine');
 if(roof)plane(x,h+.021,z,w,d,'#6f7370','slate',5.4);
 else if(h<5)plane(x,h+.023,z,w-.17,d-.17,'#e2d9c3','terrazzo',3.96);
}
function landing(s,cz,stairs){
 const X=s*41.5,Z=cz+.78,L=8.45,W=2.83;
 stairs(X,Z,W,L,deck,22);
 // The upper floor touches the last tread; a gap in the inside railing leads onto it.
 box(s*41.18,deck-.18,cz-1.17,3.83,.37,3.98,'#e6c8a4');
 slope(s*41.18,cz-1.17,3.94,4.04,deck,true);
 plane(s*41.18,deck+.034,cz-1.17,3.73,3.83,'#e9e5dc','terrazzo',4.31);
 rail(s*39.35,cz-3.04,s*43,cz-3.04,deck);
 rail(s*42.99,cz-3.04,s*42.99,cz+.81,deck);
 for(let k of [40.04,42.84]){
  box(s*k,1.91,cz-2.85,.38,3.82,.38,white);block(s*k,cz-2.85,.42,.42,deck-.14)
 }
 // Stair edges remain solid from the outside, but the under-landing space is open.

 const labelX=s*39.66;
 post(labelX,cz+9.41,.01,2.16,.047,'#365153','fine',7);
 box(labelX,2.12,cz+9.41,1.63,.43,.071,'#31534c');
 face(labelX,2.12,cz+9.453,1.59,.392,'#fff','upTwo');disk(labelX,cz+9.41,.088);
 face(s*41.36,deck+.57,cz-2.97,1.37,.4,'#fff','downTwo')
}
function cloister(s,cz,stairs,garden){
 const north=cz-(garden?15.19:15.40),south=cz+(garden?15.17:15.41),D=south-north;
 const A=36.18,B=91.75,a=39.52,b=88.41,IN=cz-11.97,IS=cz+11.97,innerW=b-a;
 const slabs=[[s*(A+B)*.5,(north+IN)*.5,B-A,IN-north],[s*(A+B)*.5,(south+IS)*.5,B-A,south-IS],
   [s*(a+A)*.5,cz,a-A+.024,IS-IN+.04],[s*(B+b)*.5,cz,B-b+.024,IS-IN+.04]];
 for(let j=0;j<slabs.length;j++){
  const [x,z,w,d]=slabs[j];
  footprints.push({x,z,w,d,style:'pass'});
  for(let i=1;i<=3;i++)slope(x,z,w+.14,d+.14,.22+i*fh,true);
  plane(x,.071,z,w+.06,d+.06,'#f4e9d7','walk',4.4);
  for(let i=1;i<=4;i++)ledge(x,z,w,d,i*fh+.22,i===4);
  for(let f=0;f<4;f++)for(let k=0;k<(j<2?7:3);k++){
   const X=x+(j<2?(k-3)*7.46:0),Z=z+(j>=2?(k-1)*7.02:0),H=f*fh;
   box(X,3.632+H,Z,j<2?1.28:.3,.085,j<2?.3:1.28,'#c7c5b6','fine');
   box(X,3.56+H,Z,j<2?1.16:.18,.052,j<2?.18:1.16,'#fff5d5','glow')
  }
 }
 const dots=[-11.97,-7.74,-3.27,1.13,6.53,11.97];
 for(let x of [A+.23,a,b,B-.23]){
  for(let t of dots){pier(s*x,cz+t)}
 }
 for(let z of [IN,IS]){
  for(let j=1;j<10;j++)pier(s*(a+innerW*j/10),z);
 }
 for(let i=1;i<4;i++){
  let h=i*fh+.22;
  for(let x of [A+.184,b,B-.184])rail(s*x,IN,s*x,IS,h);
  // At each corner, a rail on the outer edge closes the end of the balcony.
  for(let x of [A+.184,B-.184])for(let [q,Q]of [[IN,north],[IS,south]])rail(s*x,q,s*x,Q,h);
  if(i===1&&garden){
   rail(s*a,IN,s*a,cz-3.02,h);rail(s*a,cz+.86,s*a,IS,h)
  }else rail(s*a,IN,s*a,IS,h);
  for(let z of [IN,IS]){
   rail(s*a,z,s*b,z,h);
   const label=texts[(i+(z===IN?0:1))%3],step=innerW/10;
   for(let k=0;k<label.length;k++){
    const dx=(k-(label.length-1)*.5)*(label.length===4?2:1)*step;
    let X=s*(a+b)/2+dx*(z===IN?1:-1);
    if(label.length===4)X+=step*.5;
    if(Math.abs(X)<a+1||Math.abs(X)>b-1)continue;
    badge(X,h+.62,z+(z===IN?.111:-.111),label[k],z===IN?0:PI)
   }
  }
 }
 // The two full-length galleries now meet the actual doorways in teaching.js.
 if(garden)landing(s,cz,stairs)
}
function makePath(s,cz,route,width=1.68){
 const curve=new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(s*x,0,cz+z)),false,'centripetal');
 const pts=curve.getSpacedPoints(Math.max(14,Math.round(curve.getLength()*1.28))),left=[],right=[];
 for(let i=0;i<pts.length;i++){
  const t=curve.getTangentAt(i/(pts.length-1)),n=t.z*.5*width,m=-t.x*.5*width;
  left.push([pts[i].x+n,pts[i].z+m]);right.push([pts[i].x-n,pts[i].z-m]);
 }
 const shape=[...left,...right.reverse()];mapPolys.push(shape);poly(shape,.049,'#fffdf4','walk',3.3);
 for(let pt of [pts[0],pts.at(-1)])oval(pt.x,.049,pt.z,width*.5,width*.5,'#fffdf4','walk',20,3.3)
}
function gardenCourt(s,cz){
 const ox=x=>s*x,at=(u,v,h,r,kind='broad')=>tree(ox(u),cz+v,h,r,kind,2);
 plane(ox(64),.037,cz,49.67,24.73,[.278,1.13,.301],'grass',5.8);
 for(let pts of [
  [[38.7,-1.3],[46,-1.2],[50,-1.2],[55,1.65],[61.5,6.01],[66.4,6.6],[70.2,4.59],[73.1,2.14]],
  [[49.6,-1.2],[54,-4.2],[60.9,-7.68],[67,-8.03],[73.5,-5.34],[75.5,-2.08]],
  [[65,6.48],[64.45,9.44],[64.6,12.28]],
  [[76.7,2.14],[80.25,5.8],[84.2,8.01],[88.7,8.94]],
  [[76.2,-2.36],[80,-6.18],[84.9,-8.5],[88.84,-9.67]],
  [[73.5,-5.34],[77.22,-7.05],[80,-6.18]]
 ])makePath(s,cz,pts);
 const X=ox(75.25),Z=cz+.42;
 ring(X,.054,Z,4.91,4.91,2.49,2.49,'#c0c1b5','slate',0,TAU,64,3.6);
 ring(X,.061,Z,4.97,4.97,4.84,4.84,'#c5bb9b','base');
 ring(X,.061,Z,2.57,2.57,2.38,2.38,'#e4d4b5','base');
 at(75.25,.42,9.32,3.73);
 for(let j=0;j<13;j++){
  let t=j*TAU/13;
  shrub(X+2.03*Math.sin(t),Z+2.03*Math.cos(t),.55,.77,'#aed578')
 }
 for(let [x,z,h,r,k]of [[47.6,6.23,6.36,2.42,'plum'],[51.5,-8.43,5.63,2.38],[56.73,8.34,6.37,2.74],[58.6,9.6,4.72,1.85],[68.8,-9.36,5.27,1.85,'plum'],[86.03,.15,6.67,2.97],[83.7,-2.77,4.2,1.56],[81.45,9.26,4.4,1.68]])at(x,z,h,r,k);
 for(let [x,z,k]of [[51.6,4.9,7],[84.3,1.4,9],[47.5,-7.2,6],[58.4,-.92,13],[61.33,-1.4,7],[68.89,9.8,5],[75.48,-9.7,9]]){
  for(let i=0;i<k;i++){
   let u=x+(rnd()-.5)*4.05,v=z+(rnd()-.5)*2.86;
   shrub(ox(u),cz+v,.53+rnd()*.52,.67+rnd()*.75,i%3?'#99c77a':'#ddda71')
  }
 }
 for(let i=0;i<10;i++)shrub(ox(58.6+i*1.55),cz-5.26-.99*Math.sin(i*.51),.66,.84,'#a4c085');
 bench(ox(65.84),cz-9.83);bench(ox(84.31),cz+4.1);bench(ox(52.5),cz+2.97);
 light(ox(79.75),cz+8.85,3.45);light(ox(55.2),cz-10.1,3.45)
}
function pavedCourt(s,cz){
 const x=s*64;plane(x,.045,cz,49.89,24.35,'#ebedf1','pinkPave',3.66);
 for(let sign of [-1,1]){
  for(let v of [-1,1]){
   let X=x+sign*15.9,Z=cz+v*6.35;
   box(X,.146,Z,9.8,.276,5.48,'#bcb7a9');box(X,.267,Z,9.88,.082,5.58,'#e1d6bc');
   plane(X,.312,Z,9.55,5.24,[.276,1.13,.46],'grass',3.9);
   for(let a of [-1,1]){
    hedge(X,Z+2.26*a,9.28,.73,.83,'#a2cd6a',false);
    hedge(X+4.28*a,Z,.72,3.88,.83,'#a2cd6a',false)
   }
   block(X,Z,9.85,5.54,.91);
   tree(X+1.32*sign,Z,6.57,2.41,sign===v?'cedar':'broad',1);
   for(let j=0;j<3;j++)shrub(X-(j+1)*.89*sign,Z+.54*Math.cos(j),.87,1.34);
  }
  const X=x+sign*4.71;
  oval(X,.293,cz,1.36,1.36,'#b2b59e','slate',36,3.12);
  ring(X,.372,cz,1.45,1.45,1.22,1.22,'#ddd5be','base');
  for(let j=0;j<24;j++){
   const f=t=>[X+Math.cos(t)*1.42,.064,cz+Math.sin(t)*1.42],p=f(j*TAU/24),q=f((j+1)*TAU/24);
   quad([p,q,[q[0],.36,q[2]],[p[0],.36,p[2]]],'#aea195','two')
  }
  disk(X,cz,1.45,.47);tree(X,cz,5.22,1.83,sign===s?'plum':'broad',1);
  bench(x+sign*6.3,cz-9.3)
 }
}
function centerSquare(){
 plane(0,.051,-208.7,60.8,98.8,'#f8f8f4','pinkPave',3.8);
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   let x=s*15.2,z=-174.48-j*13.66;
   if(j===1||j===4)continue;
   box(x,.079,z,5.19,.157,5.27,'#c0b3a3');plane(x,.164,z,4.9,5.03,[.34,1.15,.49],'grass',3);
   if(j!==2)tree(x,z,j===0||j===5?4.9:5.86,2.19,'plum',2);
   for(let a of [-1,1])shrub(x+s*1.13,z+a*1.14,.73,.89,'#afd06d')
  }
  for(let z of [-168.54,-235.32]){
   const X=s*24.56;
   plane(X,.069,z,9.85,13.71,[.325,1.25,.57],'grass',4.36);
   for(let v of [-1,1]){shrub(X+v*2.05,z,1.42,1.94);hedge(X,z+v*5.2,8.92,1.41,.82,'#b5d776')}
  }
  for(let z of [-197.22,-219.85])bench(s*23.7,z,PI/2)
 }
 for(let z of [-195.36,-221.85]){
  let w=6.23,d=18.23;
  box(0,.134,z,w,.262,d,'#c2b7ae');
  plane(0,.275,z,w-.22,d-.26,[.315,1.17,.45],'grass',3.97);
  for(let a of [-1,1]){
   hedge(a*2.636,z,.692,17.84,.79,'#b2ce63',false);
   hedge(0,z+8.46*a,4.93,.97,.78,'#b9d574',false);
   for(let j of [-1,1])shrub(j*1.27,z+a*5.21,1.15,1.44,j===a?'#c1db74':'#98ae7f')
  }
  for(let k=0;k<3;k++)shrub(0,z+2.41*k-2.4,1.3,1.65+k*.33);
  block(0,z,w,d,.91)
 }
 box(0,.142,-208.62,7.34,.278,7.37,'#f2dfcc');plane(0,.288,-208.62,6.76,6.79,[.29,1.13,.34],'grass',3.4);
 box(0,.369,-208.62,2.87,.165,2.91,'#ab655c','granite',1.6);
 for(let s of [-1,1]){
  hedge(2.26*s,-208.62,1.28,5.79,.67,'#b2d469',false);hedge(0,-208.62+2.26*s,3.44,1.26,.67,'#b3d375',false)
 }
 block(0,-208.62,6.97,7,.82)
}
function linkHall(s,hip){
 // Two red-roofed galleries frame the tiled crossing between the academic groups.
 const x=s*43.55,z=-207.64,w=13.02,d=48.85,H=11.73;
 footprints.push({x,z,w,d,style:'main'});
 plane(x,.062,z,w,d,'#e1d5c8','walk',4.7);
 for(let j=1;j<=3;j++){
  const y=j*fh+.22;
  ledge(x,z,w,d,y);
  if(j<3)for(let side of [-1,1]){
   let X=x+side*(w/2-.24);rail(X,z-d/2,X,z+d/2,y)
  }
 }
 for(let j=0;j<11;j++){
  const Z=z-d*.5+j*d/10;
  for(let v of [-1,1]){
   const X=x+(w*.5-.28)*v;
   box(X,H*.5,Z,.54,H,.54,white);block(X,Z,.6,.6,H);
   box(X,.292,Z,.67,.584,.67,'#a68a7d')
  }
 }
 for(let t of [-1,1]){
  const Z=z+14.71*t;
  box(x,H*.5,Z,6.47,H,18.58,'#fef7ee','wall',6.8);
  block(x,Z,6.47,18.58);
  for(let j=0;j<4;j++)for(let k=0;k<3;k++){
   const z0=Z-6.98+j*4.57;
   face(x-s*3.251,2.05+k*fh,z0,3.56,2.17,'#f3f4f2','glass',-s*PI/2);
   face(x+s*3.251,2.05+k*fh,z0,3.56,2.17,'#f3f4f2','glass',s*PI/2)
  }
 }
 for(let i=0;i<8;i++)badge(x-s*6.66,8.515,z+(i-3.5)*4.886*s,texts[1][i],-s*PI/2);
 hip(x,H+.44,z,w+1.73,d+1.63,2.38);
}
export function courts(hip,stairs){
 courtMaterials();centerSquare();
 for(let s of [-1,1]){
  cloister(s,-263.02,stairs,true);gardenCourt(s,-263.02);
  cloister(s,-151.4,stairs,false);pavedCourt(s,-151.4);
  linkHall(s,hip)
 }
}
