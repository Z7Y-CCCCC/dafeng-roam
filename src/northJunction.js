// Street by street, looking out of town. The wood gateway stands on
// Huaihai Avenue, NOT at the pedestrian turnstiles inside the flower park.
// Angles, panorama IDs and aerial controls are in civic/coverage/northReview.
import {PI,TAU,seeded} from './layout.js';
import {T,material,mats,canvas,grain,quad,beam,post,strip,poly,plane,face,ao,shade} from './gfx.js';
import {at,shift,gate,screen,refuge,portal,archHalf,northBlocks} from './northJunctionPlan.js';
import {register,bin,wet,onRoad,siteAt,streets} from './town.js';
import {livingTree} from './foliage.js';
import {planar} from './streetLife.js';
import {nightPaint,atlas,F} from './urbanPaint.js';
import {pavementHeight} from './kerbs.js';
const both=[-1,1],iron='#333d42',stone='#e1d5bb',milk='#f4efe5',bronze='#a07b46',grey='#747a7a',timber='#6b3b28',rim='#43261d',slate='#424959';
const ctx=o=>planar(o.x,o.z,-o.a);
const px=(o,x,z)=>{const p=shift(o,x,z);return [p.x,p.z]};
const patch=(o,x,z,w,d,y,c,m='base',tile=0)=>{const q=shift(o,x,z);plane(q.x,y,q.z,w,d,c,m,tile,q.a)};
function surface(o,pts,y,c,m='base',tile=1){poly(pts.map(p=>px(o,...p)),y,c,m,tile)}
function rail(o,l,r,w,y,c,m='base'){
 const [x,z]=px(o,...l),[X,Z]=px(o,...r);strip(x,z,X,Z,w,c,m,y)
}
function shape(x,y,z,a,b,d,col,m='fine',N=7,M=4){
 // Use true triangles on both caps. A quad with two coincident points at
 // the top pole gives a zero normal and black triangles on a sunny day.
 const node=(i,j)=>{
  const t=i*TAU/N,g=(j/M-.5)*PI,u=Math.cos(t)*Math.cos(g),v=Math.sin(g),w=Math.sin(t)*Math.cos(g);
  const r=1/Math.hypot(u/a,v/b,w/d);
  return {point:[x+a*u,y+b*v,z+d*w],normal:[u/a*r,v/b*r,w/d*r],uv:[i/N*(m==='hedge'?Math.PI*(a+d)/1.91:1),j/M*(m==='hedge'?b*1.63:1)]}
 };
 const rows=Array.from({length:M+1},(_,j)=>Array.from({length:N+1},(_,i)=>node(i,j)));
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  const corners=[rows[j][i],rows[j+1][i],rows[j+1][i+1],rows[j][i+1]];
  if(j===M-1)corners.splice(2,1);else if(j===0)corners.pop();
  quad(corners.map(v=>v.point),col,m,corners.flatMap(v=>v.uv),corners.map(v=>v.normal))
 }
}
function hedge(o,x,y,z,w,h,d,c,repeat=1.79){
 const {P}=ctx(o),u=w*.5,v=d*.5,H=h*.5,p=(a,b,k)=>P(x+a*u,y+b*H,z+k*v);
 const tile=(q,W,D)=>quad(q,c,'hedge',[0,0,W/repeat,0,W/repeat,D/repeat,0,D/repeat]);
 tile([p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)],w,d);
 for(const s of both){
  tile([p(-s,-1,s),p(s,-1,s),p(s,1,s),p(-s,1,s)],w,h);
  tile([p(s,-1,s),p(s,-1,-s),p(s,1,-s),p(s,1,s)],d,h)
 }
}
function ledge(x,z,w,d,h,r){
 const pts=[];
 for(let i=0;i<9;i++){
  const a=TAU*i/9,f=.78+.29*r();
  pts.push([w*Math.cos(a)*f,d*Math.sin(a)*f,r()*.146]);
 }
 const rings=[[-.256,.73,.01],[.078,1,.02],[.48,.98,.05],[.675,.69,.14],[.73,.74,.105],[.88,.67,.127],[1,.32,.16]];
 const ring=([e,R,X])=>pts.map(([u,v,Y])=>[x+u*R+X*w,(e+Y*R)*h,z+v*R]);
 const stack=rings.map(ring),draw=(p,k)=>quad(p,shade('#cac8bd',k),'njLedge',p.flatMap(([x,y,z])=>[(x*.63+z*.28),y*.72+z*.042]));
 for(let j=0;j<stack.length;j++)for(let i=0;i<9;i++){
  const n=(i+1)%9,a=stack[j],b=stack[j+1];
  draw(b?[a[i],b[i],b[n],a[n]]:[a[i],[x+w*.19,h*1.12,z],a[n]],(.68+.31*r())*(j===3?.73:1))
 }
 ao(x,z,w*3.04,d*3.04,.069)
}
function underplant(o,H,R,r,lush=false){
 const c=shade(lush?'#d6e59f':'#bdd494',.65+r()*.37),a=o.a+r()*PI;
 for(let k=0;k<3;k++){
  const d=(k-1)*R*.23,t=a+k*1.19;
  face(o.x+d*Math.sin(t),H*.48+.012,o.z+d*Math.cos(t),R*(1.62+.32*r()),H*(.86+.31*r()),c,k%2?'urbanLeaf':'leaf2',t)
 }
}
export function paint(){
 if(mats.njWood)return;
 const r=seeded(24678),two={side:T.DoubleSide};
 material('njWood',canvas(512,256,(g,w,h)=>{
  g.fillStyle='#ebd9c7';g.fillRect(0,0,w,h);
  for(let i=0;i<803;i++){
   const y=r()*h,x=r()*w;g.strokeStyle=i%3?'#4b190c16':'#ffe9ba3d';g.lineWidth=.32+r()*1.2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-94,y-1.91+r()*3.8,x-246,y+r()*1.8);g.stroke()
  }
  for(let i=0;i<=4;i++){g.fillStyle='#35160f4f';g.fillRect(0,i*64-1.7,w,1.7);g.fillStyle='#ffe7be63';g.fillRect(0,i*64,w,1.1)}
  grain(g,w,h,17,r)
 }),two);
 material('njRock',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#6e6156';g.fillRect(0,0,w,h);
  const colors=['#b4937d','#9a7a64','#d4b995','#c3a07d','#96796c','#ae8665','#d0ab8b','#bda188'];
  for(let j=0;j<16;j++){
   let y=j*32;
   for(let x=-(r()*72);x<w;){
    let W=37+r()*70;g.fillStyle=colors[~~(r()*colors.length)];g.beginPath();g.moveTo(x+2,y+3);g.lineTo(x+W-4,y+1);g.lineTo(x+W-1,y+28);g.lineTo(x+3,y+31);g.fill();
    g.fillStyle='#ffe9c849';g.fillRect(x+3,y+3,W-7,1.8);g.fillStyle='#5535244a';g.fillRect(x+2,y+28,W-5,2);x+=W
   }
  }grain(g,w,h,31,r)
 }),two);
 material('njBedding',canvas(128,72,(g,w,h)=>{
  for(let j=0;j<96;j++){
   const x=r()*w,y=h*.86-r()*h*.72;
   g.strokeStyle=j%2?'#537532':'#345425';g.lineWidth=1.61;g.beginPath();g.moveTo(x+3,h);g.lineTo(x,y);g.stroke();
   g.fillStyle=j%3?'#6d8a3d':'#324d2e';g.beginPath();g.ellipse(x,y+8,6,3,j%2?.7:-.7,0,TAU);g.fill();
   if(j%3){g.fillStyle=['#a12248','#d31b38','#e9475a','#991831','#fc6989'][j%5];g.beginPath();g.ellipse(x,y,4+r()*3.1,4+r()*2,r(),0,TAU);g.fill()}
  }
 }),{side:T.DoubleSide,wrap:false,alphaTest:.49,shadow:false});
 material('njLedge',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#bab6ad';g.fillRect(0,0,w,h);
  for(let j=0;j<152;j++){
   const y=r()*h,A=r()*6-3;g.beginPath();g.moveTo(-1,y);g.bezierCurveTo(91,y+A,168,y-A,w+1,y);
   g.strokeStyle=j%3?'#605d5849':'#fff5dc7d';g.lineWidth=.61+r()*2.73;g.stroke()
  }
  for(let i=0;i<384;i++){g.fillStyle=i%3?'#191a1928':'#e1dfcc46';g.fillRect(r()*w,r()*h,1+r()*12,1.53+r()*2.19)}
  grain(g,w,h,42,r)
 }),two);
 // Two hanging panels are visible west of S226. Their changing copy is
 // illegible in the source, so show only the dark/light colours and motifs.
 atlas('njFlag',[2,1,144,352],['navy','sky'],(g,w,h,label,i)=>{
  const s=g.createLinearGradient(0,0,0,h);
  s.addColorStop(0,i?'#ecf2e8':'#203a60');s.addColorStop(.7,i?'#b0d7da':'#385574');s.addColorStop(1,i?'#709f9f':'#1f334b');
  g.fillStyle=s;g.fillRect(0,0,w,h);
  g.strokeStyle=i?'#5d8e896b':'#a6c6ce83';g.lineWidth=2.1;
  for(let j=0;j<7;j++){g.beginPath();g.moveTo(-2,239+j*10);g.bezierCurveTo(55,209+j*11,83,269+j*11,w+3,230+j*10);g.stroke()}
  for(let k=0;k<4;k++){
   const X=33+r()*78,Y=59+r()*94,L=9+r()*14;g.lineWidth=2+r()*2;
   g.strokeStyle=i?'#284965c9':'#d9e4dfd6';g.beginPath();g.moveTo(X-L,Y-5);g.quadraticCurveTo(X-7,Y-6,X,Y+4);g.quadraticCurveTo(X+6,Y-6,X+L,Y-5);g.stroke()
  }
  grain(g,w,h,12,r)
 });
 material('njSheet',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#c8c4bb';g.fillRect(0,0,w,h);
  for(let j=0;j<w;j+=24){g.fillStyle='#5b5e5f';g.fillRect(j,0,3,h);g.fillStyle='#ece8dc';g.fillRect(j+3,0,2,h)}
  for(let y=0;y<h;y+=192){g.fillStyle='#6f6f706e';g.fillRect(0,y,w,1.74)}grain(g,w,h,13,r)
 }),two);
 nightPaint(atlas('njBay',[3,3,256,288],['window','arch','pavement','wide','cream','rural','hall','panel','service'],(g,w,h,label,i)=>{
  const red=i===0||i===1||i===3,simple=i===4||i===5||i===7||i===8;
  g.fillStyle=red?'#974938':i===5?'#d8c9b2':i===6?'#c4c4bf':'#e5dfd4';g.fillRect(0,0,w,h);
  const rows=red?37:i===6?11:8,cols=red?13:i===6?19:6;
  for(let j=0;j<rows;j++)for(let n=-1;n<=cols;n++){
   let W=w/cols,H=h/rows,x=(n+(red&&(j%2)?.5:0))*W,y=j*H;
   g.fillStyle=red?'#32181230':'#4e4b4333';g.fillRect(x,y,W,1.14);g.fillRect(x,y,1.12,H);
   g.fillStyle=(j+n)%2?'rgba(255,236,217,'+r()*.09+')':'rgba(44,31,25,'+r()*.087+')';g.fillRect(x+1,y+1,W-1,H-1)
  }
  const W=i===3||i===7?238:i===2?187:i===6?214:i===5?121:135,H=i===2?244:i===1?211:i===3?196:i===6?76:i===8?54:i===5?114:159,
   x=(w-W)/2,y=i===2?h-H-4:i===6?85:(h-H)*.492,arch=i===1;
  function pane(edge,color){
   let a=x-edge,b=y-edge,W0=W+edge*2,H0=H+2*edge;
   g.fillStyle=color;g.beginPath();g.moveTo(a,b+H0);
   if(arch){g.lineTo(a,b+W0*.5);g.arc(a+W0*.5,b+W0*.5,W0*.5,PI,TAU)}else{g.lineTo(a,b);g.lineTo(a+W0,b)}
   g.lineTo(a+W0,b+H0);g.closePath();g.fill()
  }
  pane(simple?5:13,'#372e29');pane(simple?3:10,red?'#edd9b9':'#c4bdb2');pane(3,'#242c34');pane(-2,'#5c7682');
  g.save();g.clip();let glass=g.createLinearGradient(0,y,0,y+H);
  for(const [t,c]of [[0,'#243541'],[.18,'#5b7483'],[.46,'#728da0'],[.67,'#425965'],[1,'#25333a']])glass.addColorStop(t,c);
  g.fillStyle=glass;g.fillRect(x,y,W,H);
  for(let j=0;j<10;j++){g.fillStyle=j%2?'#d4e6e911':'#202b3612';g.fillRect(x+r()*W,y,4+r()*27,H)}
  for(let j=0;j<27;j++){
   g.fillStyle='#152b31'+(j%2?'32':'16');g.beginPath();g.ellipse(x+r()*W,y+H*(.68+r()*.38),6+r()*26,9+r()*36,0,0,TAU);g.fill()
  }
  let n=[2,2,3,5,2,3,7,5,3][i];
  g.fillStyle='#253138';for(let j=1;j<n;j++)g.fillRect(x+j*W/n-2,y,4,H);
  g.fillRect(x,y+H*(arch?.34:.31),W,4);
  if(i===2||i===3||i===7)g.fillRect(x,y+H*.69,W,3);
  g.fillStyle='#d9eef189';g.fillRect(x+2,y+1,2,H);g.fillRect(x+W*.5+2,y,1.4,H);g.restore();
  g.fillStyle='#705e4c';g.fillRect(x-9,y+H+5,W+18,4.3);
  g.fillStyle='#eee5d0';g.fillRect(x-11,y+H+4,W+22,3.31);
  let shade=g.createLinearGradient(0,0,0,43);shade.addColorStop(0,'#18162246');shade.addColorStop(1,'#18162200');g.fillStyle=shade;g.fillRect(0,0,w,43);
  grain(g,w,h,10,r)
 }),.59,true);
}
export function billboard(){
 if(mats.njPetals)return;
 const r=seeded(1514);
 // The screen carries rotating advertisements. Rebuild the wetland motif,
 // not any of the individual portraits or changing advertising frames.
 nightPaint(material('njPetals',canvas(1536,672,(g,w,h)=>{
  let s=g.createLinearGradient(0,0,0,h);for(const [v,c]of [[0,'#7cbcc1'],[.33,'#b2dce3'],[.53,'#fae5ba'],[.72,'#e6bd9b'],[.74,'#8fbebd'],[1,'#9cb874']])s.addColorStop(v,c);g.fillStyle=s;g.fillRect(0,0,w,h);
  let t=g.createLinearGradient(0,0,w,0);for(const [v,c]of [[0,'#efad6291'],[.32,'#c4eefc21'],[.54,'#caedef20'],[1,'#f0786788']])t.addColorStop(v,c);g.fillStyle=t;g.fillRect(0,0,w,h);
  for(let i=0;i<400;i++){g.fillStyle=i%2?'#fdfaf563':'#488b9c57';g.fillRect(r()*w,498+139*r(),6+r()*67,r()*2.8)}
  for(let i=0;i<1200;i++){
   const x=r()*w,y=h-12-r()*51*(1+.93*Math.cos(x*.009));
   g.strokeStyle=i%2?'#496b48':'#738958';g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x-6,y+21,x-12,y);g.stroke();
   if(i%3){g.fillStyle=['#d83853','#f18866','#f5c420','#b33b6c'][i%4];g.beginPath();g.ellipse(x-13,y,3+r()*4,5+r()*5,-.35,0,TAU);g.fill()}
  }
  for(const [x,y,R]of [[216,372,49],[305,402,31],[1199,408,48],[1297,374,36],[1342,406,23]]){
   g.strokeStyle='#4b6679';g.lineWidth=4;g.beginPath();g.moveTo(x-R,y-14);g.quadraticCurveTo(x-6,y-12,x,y+5);g.quadraticCurveTo(x+12,y-10,x+R,y-21);g.stroke()
  }
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(let j=0;j<4;j++){
   const pair=['多彩','湿地','花里','大丰'][j],x=w*.5+(j-1.5)*176.5;
   g.font='700 72px KaiTi,STKaiti,'+F;g.strokeStyle='#fff4d9';g.lineWidth=6.2;
   g.strokeText(pair,x,425,144);g.fillStyle='#b84139';g.fillText(pair,x,425,144)
  }
  grain(g,w,h,9,r)
 }),{wrap:false,shadow:false,side:T.DoubleSide}),1.19)
}
function tapered(o,W,D,w,d,y,H,c,m='two',tile=2.91){
 const {P}=ctx(o),v=(q,a,b,h)=>[[-a/2,h,b/2],[a/2,h,b/2],[a/2,h,-b/2],[-a/2,h,-b/2]].map(r=>q(...r)),A=v(P,W,D,y),B=v(P,w,d,y+H);
 for(let i=0;i<4;i++){
  const j=(i+1)%4,l=(i%2?D:W)/tile,a=(i%2?d:w)/tile;
  quad([A[i],A[j],B[j],B[i]],c,m,[0,0,l,0,(l+a)/2,H/tile,(l-a)/2,H/tile])
 }
 if(w>.02&&d>.02)quad(B,c,m)
}
function plank(o,a,b,z,h,d,c=timber,m='njWood'){
 const {P}=ctx(o),x=b[0]-a[0],y=b[1]-a[1],L=Math.hypot(x,y),u=-h*.5*y/L,v=h*.5*x/L;
 const Q=(p,k,Z)=>P(p[0]+k*u,p[1]+k*v,Z);
 const face=(l,r,f,n)=>quad([l,r,f,n],c,m,[0,0,L/3.27,0,L/3.27,h/1.49,0,h/1.49]);
 for(const s of both){
  const Z=z+s*d*.5;
  face(Q(a,-1,Z),Q(b,-1,Z),Q(b,1,Z),Q(a,1,Z));face(Q(a,s,z-d*.5),Q(b,s,z-d*.5),Q(b,s,z+d*.5),Q(a,s,z+d*.5))
 }
 for(const t of [a,b])quad([Q(t,-1,z-d*.5),Q(t,-1,z+d*.5),Q(t,1,z+d*.5),Q(t,1,z-d*.5)],c,m)
}
function globe(o,r=.172,y=9.7){
 shape(o.x,y,o.z,r,r*1.119,r,'#fff1cd','litDecor',6,4)
}

function entryArch(detail){
 const {P,B,L}=ctx(gate),top=u=>22.95-Math.abs(u)*.586,arch=u=>10.21-3.87*(u/15.37)**2;
 if(!detail){
  for(const s of both){
   const q=shift(gate,15.34*s,0);
   tapered(q,4.03,9.74,2.86,8.54,.011,6.28,'#dfccba','njRock');
   B(s*15.34,6.43,0,3.99,.44,9.18,rim,'solid',true);
   B(s*15.34,6.76,0,4.48,.27,9.55,timber,'solid',true);
   const u=s*27.24,cap=top(u);
   const roof=(y,c,m,d)=>quad([P(0,22.95+y,-d),P(u,cap+y,-d),P(u,cap+y,d),P(0,22.95+y,d)],c,m,[0,0,12,0,12,3.2,0,3.2],[Math.cos(gate.a)*s*.508,.862,Math.sin(gate.a)*s*.508]);
   roof(.12,'#564e44','njSheet',5.78);roof(-.54,'#603722','njWood',5.73);
   plank(gate,[u,cap-.22],[u+s*.16,cap-.31],0,.71,11.51,rim);
   for(const z of [-5.48,5.48]){
    plank(gate,[0,top(0)-.55],[u,cap-.55],z,1.57,.87,rim);
    plank(gate,[0,top(0)-1.65],[u,cap-1.65],z,.64,.94,timber);
    plank(gate,[0,top(0)-2.37],[u*.92,top(u*.92)-2.37],z,.27,.76,rim);
    for(let i=0;i<12;i++){
     const a=i*15.68/12*s,b=(i+1)*15.68/12*s;
     plank(gate,[a,arch(a)+.57],[b,arch(b)+.57],z-.32*Math.sign(z),1.64,.91,i%2?'#65321f':'#693422');
    }
    for(const [x1,x2,w]of [[0,4.76,.41],[4.76,5.52,.69],[9.71,7.26,.69],[9.71,10.65,.42],[13.84,13.14,.75],[14.59,16.64,.75]]){
     plank(gate,[x1*s,arch(x1)+.86],[x2*s,top(x2)-2.14],z-.56*Math.sign(z),w,.72,timber)
    }
    plank(gate,[15.34*s,6.55],[15.34*s,top(15.34)-1.65],z-.88*Math.sign(z),1.72,1.46,rim)
   }
   const x=s*25.46;
   B(x,5.43,-.82,.64,10.86,1.16,rim,'solid');
   B(x,.43,-.82,.94,.89,1.42,'#b49c82','njRock');
   B(x,.96,-.82,.83,.19,1.33,timber,'solid',true);
   B(s*20.69,11.11,-.82,11.35,.51,5.91,'#44291f','solid',true);
   for(const a of both){
    quad([P(s*11.35,13.84,-.82),P(s*26.57,13.84,-.82),P(s*26.57,11.22,-.82+3.39*a),P(s*11.35,11.22,-.82+3.39*a)],'#4b392c','two')
   }
   for(let j=0;j<4;j++){
    const x=s*(16.27+3.01*j);
    L(x,8.54,-.82,x,11.26,-.82,.173,rim,'solid',5)
   }
  }
  for(const z of [-4.95,4.95]){
   B(0,16.22,z,1.13,9.58,1.04,rim,'solid');
   B(0,11.54,z,1.59,.57,1.29,rim,'solid');
  }
  for(const x of [-14.31,-8.14,0,8.14,14.31]){
   B(x,arch(x)+.69,0,.485,.732,10.37,rim,'solid',true)
  }
  for(const x of [-17.33,-12.86])B(x,13.23,-.56,.91,13.16,.96,timber,'solid');
  const {x,z}=shift(gate,-15.23,-.46);
  post(x,z,10.12,7.66,1.92,'#713b2b','solid',18);
  post(x,z,17.78,3.56,1.73,'#385777','glass',18);
  for(const [y,h,R,c]of [[16.4,.133,1.97,stone],[17.67,.313,2.03,bronze],[21.33,.48,1.99,stone],[21.81,.28,2.18,slate],[22,.189,2.04,bronze]])post(x,z,y,h,R,c,'solid',16);
  beam([x,22.12,z],[x,28.92,z],2.02,.041,'#3b4143','solid',18);
  return
 }
 for(const s of both){
  for(const z of [-5.976,5.976]){
   for(const y of [-.93,-.35,.02])plank(gate,[0,top(0)+y],[27.22*s,top(27.22)+y],z,.117,.118,y===-.93?'#b58051':'#8d5b38');
   for(let j=0;j<16;j++){
    let x=(j+.22)*s*1.7;
    B(x,top(x)-1.87,z*.89,.24,.37,.86,'#583625','fine',true);
    if(j<9){
     let d=Math.sign(z);
     L(x,arch(x)+.61,5.67*d,x,arch(x)+.61,5.76*d,.104,'#ad8755','fine',6);
     L(x,top(x)-2.31,5.67*d,x,top(x)-2.31,5.78*d,.079,'#98734c','fine',6)
    }
   }
   for(let j=0;j<18;j++){
    let a=15.28*j/18*s,b=15.28*(j+1)/18*s;
    plank(gate,[a,arch(a)-.17],[b,arch(b)-.17],z*.904,.117,.18,'#d9a35a','litDecor')
   }
  }
  for(let j=0;j<34;j++){
   const t=s*(13.73+.394*j);
   for(let d of both)L(t,13.97,-.82,t,11.13,-.82+d*3.46,.111,slate,'fine',4)
  }
  const q=shift(gate,15.34*s);
  ao(q.x,q.z,9.15,7,.191);
 }
 for(let i=0;i<10;i++){
  const t=i*TAU/10,X=shift(gate,-15.23+Math.sin(t)*1.753,-.46+Math.cos(t)*1.753);
  post(X.x,X.z,17.76,3.68,.118,rim,'fine',5)
 }
 for(let i=0;i<=10;i++){
  const z=i-5;
  for(const s of both)plank(gate,[0,top(0)-.84],[26.43*s,top(26.43)-.84],z,.22,.22,rim)
 }
}
function petalWall(){
 billboard();
 const {P,B}=ctx(screen),w=screen.W;
 const leaf=[5.21,7.98,9.26,11.28,10.26,9.44,7.3,5.54];
 const widths=[2.81,3.15,3.62,4.81,4.46,3.62,3.35,2.91], H=11.49,metal='#28483d';
 const col='#355943';
 B(0,.99,0,w,.95,1.26,metal,'solid');
 for(let i=0;i<8;i++){
  const c=w*(-.4375+i/8),h=leaf[i],lean=(3.5-i)*.227,d=i%2?.49:.67,wide=widths[i]*.547;
  const point=(s,t)=>[c+lean*t+s*wide*Math.sin(.614*PI*(1-t)+.08)*Math.pow(1-t*.49,.64),1.36+t*h];
  for(let j=0;j<14;j++){
   let a=j/14,b=(j+1)/14,q=[point(-1,a),point(1,a),point(1,b),point(-1,b)];
   if(j===13)q[2]=q[3]=[c+lean,h+1.36];
   const uv=q.flatMap(([x,y])=>[.5+x/(w+.99),(y-1.36)/(H+.1)]);
   quad(q.map(([x,y])=>P(x,y,d)),'#fff','njPetals',uv);
   quad(q.map(([x,y])=>P(x,y,-.62)).reverse(),col,'two');
   for(const [n,m]of [[0,3],[2,1]]){
    const [x,y]=q[n],[X,Y]=q[m];
    quad([P(x,y,d),P(X,Y,d),P(X,Y,-.62),P(x,y,-.62)],col,'two');
    const side=x<c?-1:1;
    quad([P(x,y,d+.025),P(X,Y,d+.025),P(X-.096*side,Y,d+.047),P(x-.096*side,y,d+.047)],metal,'two')
   }
  }
 }
}
function ornate(o,detail,banner){
 const {x,z}=o,H=9.64,{P,B,A,L}=ctx(o);
 if(!detail){
  post(x,z,-.06,H+.13,.105,milk,'solid',7);
  beam([x,.02,z],[x,.88,z],.298,.157,bronze,'solid',7);
  beam([x,H-1.21,z],[x,H-.47,z],.168,.258,bronze,'solid',7);
  beam([x,H-.53,z],[x,H+.24,z],.338,.534,'#a2793c','fine',7);
  post(x,z,H+.23,.12,.544,'#6e5636','fine',7);
  globe(o,.177,H+.661);
  for(let i=0;i<6;i++){
   const t=TAU*i/6,a=Math.sin(t),b=Math.cos(t),q=shift(o,a*1.229,b*1.229);
   L(a*.26,H-.21,b*.26,a*.83,H-.11,b*.83,.035,bronze);L(a*.83,H-.11,b*.83,a*1.229,H+.151,b*1.229,.035,bronze);
   globe(q,.168,H+.302)
  }
  return
 }
 for(let i=0;i<6;i++){
  const t=TAU*i/6,a=Math.sin(t),b=Math.cos(t),q=shift(o,a*1.229,b*1.229);
  for(let j=0;j<5;j++){
   const bend=u=>[a*(.26+.969*u),H-.24-.314*Math.sin(PI*u)+.33*u,b*(.26+.969*u)];
   L(...bend(j/5),...bend((j+1)/5),.024,bronze,'fine',4)
  }
  post(q.x,q.z,H+.058,.098,.083,bronze,'fine',5);
  const p=shift(o,.424*a,.424*b,-t);
  const {F}=ctx(p);F(0,H-.052,.036,.338,.467,'#f6dfb1','litDecor')
 }
 for(const y of [.18,.83,H-.88,H+.37])post(x,z,y,.071,y>.95?.236:.241,'#bd995d','fine',7);
 if(banner){
  for(let s of both){
   B(.48*s,4.86,.02,.816,2.31,.069,s<0?'#264763':'#dddecf','fine');
   for(let d of both)A('njFlag',s<0?0:1,.48*s,4.849,d*.065,.792,2.278,d<0?PI:0)
  }
  for(let h of [3.67,6.04])L(-.961,h,0,.961,h,0,.032,grey)
 }
}
function grid(o,T){
 const yellow='#e2b759',h=.0615;
 // Clip each slash to the actual trapezoid. No box across a vehicle lane.
 for(let i=0;i<T.length;i++)rail(o,T[i],T[(i+1)%T.length],.151,h,yellow);
 for(let s of both)for(let d=-5.83;d<72;d+=2.153){
  const pts=[];
  for(let i=0;i<T.length;i++){
   const [a,b]=T[i],[x,z]=T[(i+1)%T.length],f=a+s*b-d,g=x+s*z-d;
   if(f*g>0||Math.abs(f-g)<.00001)continue;
   const t=f/(f-g);pts.push([a+(x-a)*t,b+(z-b)*t])
  }
  if(pts.length>=2)rail(o,pts[0],pts[1],.116,h+.0007,yellow)
 }
}
function island(detail){
 const o=at(668),{B}=ctx(refuge);
 if(!detail){
  grid(o,[[1.4,-.17],[20.56,-2.91],[20.56,2.91],[1.4,.17]]);
  grid(o,[[44.45,-2.91],[60.91,-2.91],[63.05,2.91],[44.45,2.91]]);
  for(const s of both)rail(o,[20.56,3*s],[44.47,3*s],.153,.061,'#e0b455');
  B(0,.138,0,23,.219,5.2,'#b0ada0');
  hedge(refuge,0,.438,0,22.66,.489,4.76,'#bec283');
  return
 }
 for(const s of both){
  for(let i=0;i<21;i++)B((i-10)*1.092,.189,2.52*s,1.072,.27,.158,i%4?'#c9c5b8':'#b3b0a5');
  B(s*11.4,.183,0,.18,.263,5.13,'#b3b1a8')
 }
 const r=seeded(641);for(let i=0;i<65;i++){
  const x=(r()-.5)*20.97,z=(r()-.5)*3.38,p=shift(refuge,x,z);
  shape(p.x,.621,p.z,.67+r()*.33,.12+r()*.27,.706,i%4?'#c9c27b':'#cc987c','hedge',6,3);
  if(i%2===1)underplant(p,.82+r()*.295,.97,r)
 }
}

function hip(o,W,D,y,h,c='#546071',inset=1.85){
 const {B}=ctx(o);
 B(0,y-.077,0,W+.41,.282,D+.41,stone,'solid',true);
 tapered(o,W+.65,D+.65,Math.max(.31,W-2*inset),Math.max(.31,D-2*inset),y+.04,h,c,'njSheet');
 B(0,y+.058,0,W+.739,.183,D+.739,slate,'fine');
 B(0,y+h+.097,0,Math.max(.334,W-2*inset),.111,Math.max(.334,D-2*inset),c,'fine')
}
function tower(o,tall){
 const {B,P}=ctx(o),w=tall?7.55:3.72,y=tall?21.21:19.84,cap=tall?10.84:4.16;
 B(0,y*.5,0,w,y,w,tall?'#874c3c':'#823d30','solid');
 for(const Y of tall?[5.6,13.8,15.11,y]:[5.85,10.31,13.81,17.79,y]){
  B(0,Y,0,w+.356,.28,w+.356,stone,'fine',true);B(0,Y+.229,0,w+.17,.184,w+.17,'#b6a688')
 }
 for(let i=0;i<4;i++){
  const {A,B}=ctx(shift(o,0,0,i*PI/2));
  if(tall){
   for(const t of both)for(const Y of [7.77,11.53,17.87])A('njBay',1,t*1.603,Y,w/2+.027,3.112,3.62);
   B(0,15.317,w/2+.08,1.24,1.27,.12,'#d3cbaa')
  }else{
   for(const [y,h,id]of [[3.09,5.42,2],[8.14,4.13,1],[12,3.36,0],[15.88,3.58,0]])A('njBay',id,0,y,w/2+.021,w-.18,h);
   B(0,18.728,w/2+.073,w*.743,1.122,.126,'#c3b596')
  }
 }
 tapered(o,w+.56,w+.56,tall?.37:1.016,tall?.37:1.016,y+.15,cap,'#354455','njSheet');
 const Y=y+.15+cap;
 post(o.x,o.z,Y-.13,.722,tall?.28:.463,bronze,'solid',10);
 shape(o.x,Y+.65,o.z,.423,.451,.423,'#cba65a','fine',8,5);
 post(o.x,o.z,Y+.819,1.129,.041,bronze,'fine',6)
}
function pediment(o,u,z,w,round=false){
 const {P,L,B,A}=ctx(o),f=z+.55;
 const outline=round?[[-.5,0],[-.407,1.88],[-.361,3.15],[-.296,4.88],[-.246,5.36],[-.12,5.92],[0,6.01],[.12,5.92],[.246,5.36],[.296,4.88],[.361,3.15],[.407,1.88],[.5,0]]:[[-.5,0],[-.192,5.27],[-.133,5.64],[.133,5.64],[.192,5.27],[.5,0]];
 for(let i=1;i<outline.length;i++){
  const [a,b]=outline[i-1],[x,y]=outline[i],X=u+a*w,U=u+x*w,l=10.47;
  const front=[P(X,l,f),P(U,l,f)];
  if(y>0)front.push(P(U,l+y,f));if(b>0)front.push(P(X,l+b,f));
  quad(front,'#8d392c','two');
  quad([P(X,l+b,f),P(U,l+y,f),P(U,l+y,z),P(X,l+b,z)],'#744331','two');
  L(X,l+b,f+.042,U,l+y,f+.042,.124,'#e6d2ac','solid',6);
  if(round&&y>=4.88&&b>=4.88)quad([P(X,l+4.78,f+.019),P(U,l+4.78,f+.019),P(U,l+y,f+.019),P(X,l+b,f+.019)],stone,'two');
 }
 A('njBay',round?1:0,u,12.73,f+.08,w*.371,3.22);
 B(u,10.42,f,w+.1,.221,.317,stone,'fine',true)
}
function facade(o,w,h,style='terrace',front=true,detail=false){
 const {A,B}=ctx(o),classic=style==='terrace'||style==='portal',res=style==='house',shed=style==='hall',dark=style==='gable';
 let n=classic?4:res?Math.max(2,Math.round(h/3.59)):shed?2:style==='gallery'?1:Math.round(h/3.67);
 let m=Math.max(1,Math.round(w/(res?3.34:shed?7.11:classic?3.89:4.18)));
 let W=w/m,Y=0;
 if(!detail){
  for(let j=0;j<n;j++){
   let H=classic?(j===0?5.88:(h-5.88)/3):h/n;
   for(let k=0;k<m;k++){
    const u=(k+.5)*W-w*.5;
    const id=classic?j===0?2:j===1&&k%5===3?1:j===1&&k>m-4&&style!=='portal'?3:0:
     shed?j?6:8:res?5:dark?(j?0:2):style==='gallery'?2:4;
    A('njBay',id,u,Y+H/2,.019,W+.008,H+.011)
   }
   Y+=H
  }
  return
 }
 if(!front&&!classic)return;
 if(classic){
  for(let v of [5.873,10.184,13.98,17.812]){
   B(0,v,.089,w+.027,.168,.219,stone,'fine',true);
   B(0,v-.121,.054,w+.025,.094,.158,'#ac9279')
  }
  for(let i=0;i<=m;i++)B(i*W-w*.5,2.89,.153,.296,5.75,.316,stone,'solid',true);
  for(let i=0;i<5;i++)B(0,.33+i*1.096,.059,w,.031,.073,'#948977');
  B(0,.22,.145,w,.29,.31,'#867e72');
  for(let i=0;i<=m;i+=3)B(i*W-w*.5,12.11,.121,.116,11.81,.163,'#ab8c72');
 }else if(!res){
  B(0,h-.14,.109,w,.22,.322,shed?'#b83936':'#bdbdb4','fine',true);
  if(dark)for(let s of both)B(s*(w*.5-.22),h*.5,.13,.42,h,.26,'#d9d5c9')
 }
}
function shell(b,detail){
 const {W:w,D:d,h,type}=b,{B,A,P,L}=ctx(b),special=type==='portal'||type==='terrace',roof=type==='gable',rural=type==='house',palace=type==='palace'||type==='pavilion';
 if(['wingPost','screen','shoe','refuge'].includes(type))return;
 const wall=palace?'#dbd7c9':special?'#824437':roof?'#935641':rural?'#e4d7c3':'#dedacb';
 if(!detail){
  B(0,h*.5,0,w-.012,h,d-.012,wall,'solid');
  if(palace){
   const p=type==='palace';hip(b,w,d,h,p?6.32:10.8,'#414453',p?5.88:7.637);
   if(p){
    for(let s of both){
     B(s*40.22,19.28,d*.5+.27,6.62,38.4,3.174,'#c8bba6','solid');
     B(s*40.22,38.28,d*.5+1.44,8.41,.936,5.12,stone,'solid',true)
    }
    let q=shift(b,0,0);tapered(q,29.12,13.32,9.12,7.12,h+1,8.13,'#5d6b78','njSheet');
    post(q.x,q.z,h+7.15,8.12,4.17,'#c0b8a7','solid',12);
    beam([q.x,h+15.26,q.z],[q.x,h+18.76,q.z],4.42,.25,'#a4a79f','solid',12);
    post(q.x,q.z,h+18,3.05,.166,bronze,'fine',6)
   }
  }else if(type==='hall'){
   hip(b,w,d,h,2.51,'#557092',d*.47);
   B(-4.04,h+2.77,0,7.16,.391,5.28,'#334c60','solid',true)
  }else if(type==='gallery'||type==='annex'){
   B(0,h+.178,0,w+.44,.274,d+.44,'#c0c6c6','solid',true);
   B(0,h+.46,0,w*.36,.54,d*.45,'#a3a6a8','fine')
  }else{
   const c=rural?(b.i%4?'#994d39':'#545765'):roof?(b.i%3?'#9d4736':'#4b5369'):'#4b5262';
   hip(b,w,d,h,rural?2.249:roof?5.84:2.938,c,rural?Math.min(d,w)*.47:roof?Math.min(w,d)*.468:3.34)
  }
  if(type==='gable'&&w<17&&d<27)tower(shift(b,0,d*.29),true);
  if(b.gable||b.eastGable)for(let j=0;j<3;j++)pediment(b,(b.gable?-15.8:1.48)+j*8.18,d/2,8.28,j===1);
  if(rural&&h>9){
   for(const t of [-8.06,0,8.06]){
    const g=shift(b,t,d*.431);tapered(g,7.05,4.71,.26,4.02,h-1.41,4.24,'#9a4837','njSheet');
    const {B,A}=ctx(g);B(0,h-2.01,0,6.81,2.13,4.31,stone,'solid');A('njBay',0,0,h-.424,2.21,3.34,2.86)
   }
  }
 }
 for(let j=0;j<4;j++){
  const o=shift(b,0,0,j*PI/2),W=j%2?d:w,D=j%2?w:d;
  if(type==='portal'&&(b.s===1&&j===1||b.s===-1&&j===3))continue;
  if(type==='palace'&&j===0){if(!detail)grandFront(b);continue}
  if(type==='pavilion'&&j%2===1){if(!detail){
   const {B}=ctx(o);
   for(const t of [-7.42,7.42])B(t,h*.48,D/2+.07,1.81,h*.92,.18,'#aea698');
   for(let i=1;i<14;i++)B(0,i*3.44,D*.5+.134,W,.123,.231,'#b2aca3')
  }continue}
  facade(shift(o,0,D/2),W,h,rural&&h>9?'gable':type,j<2,detail)
 }
 if(!detail)return;
 for(const s of both){
  B(s*(w*.5-.138),h*.5,d*.5+.081,.241,h,.182,stone);
  B(s*(w*.5-.138),h*.5,-d*.5-.078,.241,h,.182,stone)
 }
}
function twinTower(detail){
 const o=portal,{B,L,P,A}=ctx(o),R=archHalf;
 const y=t=>3.11+1.98*Math.sqrt(Math.max(0,1-(t/R)**2));
 if(!detail){
  // The opening is a real passage, open all the way into the court.
  B(0,11.99,-9.23,R*2.02,13,18.46,'#8b4536','solid',true);
  hip(shift(o,0,-9.23),2*R+.18,18.46,18.47,2.98,'#4b5262',3.31);
  for(let i=0;i<20;i++){
   const x=R*(i*.1-1),X=R*((i+1)*.1-1);
   for(const z of [.1,-18.51]){
    quad([P(x,y(x),z),P(X,y(X),z),P(X,5.91,z),P(x,5.91,z)],stone,'two');
    L(x,y(x)+.24,z+.022,X,y(X)+.24,z+.022,.224,'#b5aa90','solid',6)
   }
   quad([P(x,y(x),.1),P(X,y(X),.1),P(X,y(X),-18.51),P(x,y(x),-18.51)],'#afaa9b','two')
  }
  for(let s of both){
   tower(shift(o,s*10.55,1.04),false);
   B(s*R,1.6,-9.23,.12,3.23,18.65,stone)
  }
  for(let y of [5.9,10.13,13.814,17.833])B(0,y,.14,2*R+.29,.189,.28,stone,'fine',true);
  for(let j=0;j<3;j++)for(let k of both)A('njBay',0,k*R*.5,7.985+j*4.06,.036,R+.011,4.057);
  patch(o,0,-6.37,2*R+.06,37.53,.091,'#ded8ce','plaza',5.46);
  return
 }
 for(let j=0;j<35;j++)B((j-17)*.451,10.74,.419,.108,1.02,.114,stone);
 B(0,11.24,.38,15.95,.131,.266,stone,'fine',true);
 for(let i=0;i<6;i++)for(let s of both)B(s*(R-.077),2.91,-1.53-3*i,.221,.201,.421,'#ffeab7','litDecor')
}
function amberBloom(o,H=3.84,big=false){
 const {P,L}=ctx(o),k=H/3.84;
 for(let i=0;i<9;i++){
  const t=a=>[.14*k*Math.sin(PI*a),H*a,a*a*k*.625];
  L(...t(i/9),...t((i+1)/9),.075*k,big?bronze:'#28553a','solid',6)
 }
 if(big){
  const stem=(i,t)=>P(Math.sin(i)*2.68*t,H*(.38+.62*t),Math.cos(i)*2.68*t+.6);
  for(let n=0;n<12;n++){
   const t=TAU*n/12;beam(stem(t,0),stem(t,1),.08,.036,bronze,'solid',5);beam(stem(t,.31),stem(t+.9,.81),.062,.041,bronze,'fine',5);
   beam(stem(t,1),stem(t+TAU/12,1),.042,.042,bronze,'fine',5)
  }
 }
 const N=big?9:5;
 for(let i=0;i<N;i++){
  const a=i*TAU/N,R=(big?1.29:1.07),s=Math.sin(a),c=Math.cos(a);
  const p=(x,y,z)=>P(c*x+s*y*R,H+c*y*R-s*x,.579*k+z+(big?y**2*.85:-y*.368));
  for(let j=0;j<5;j++){
   let t=j/5,T=(j+1)/5,W=t=>.389*Math.sin(t*PI)**.61+.05;
   for(let q of both)quad([p(0,t,.134),p(q*W(t),t,.022),p(q*W(T),T,.022),p(0,T,.134)],big?(q<0?'#ec76af':'#bd4872'):q<0?'#e3382f':'#bc382a','two')
  }
 }
 const [x,y,z]=P(0,H,.714*k);shape(x,y,z,.292,.309,.298,big?'#f674b5':'#dae0d4','fine',9,4)
}
function flowerStrip(g){
 const {B}=ctx(g),r=seeded(4241);
 for(const [y,h,d,c]of [[.196,.255,1.78,'#969995'],[.34,.103,1.631,'#d0cdc0']]){
  B(-11.2,y,0,22.4,h,d,c);
  for(const x of [0,-22.4]){
   const q=shift(g,x);
   post(q.x,q.z,y-.5*h,h,d*.5,c,'fine',18);
   const {P}=ctx(q);
   for(let j=0;j<18;j++){
    const t=u=>P(.5*d*Math.cos(u*TAU/18),y+h*.5,.5*d*Math.sin(u*TAU/18));
    quad([P(0,y+h*.5,0),t(j+1),t(j)],c,'fine')
   }
  }
 }
 hedge(g,-11.2,.431,0,22.39,.168,1.403,'#b29270');
 for(let j=0;j<151;j++){
  const x=-r()*22.62+.12,z=(r()-.5)*1.413,h=.143*r()+.166;
  for(let a of [0,1.67]){
   const {x:X,z:Z}=shift(g,x,z);
   face(X,.415+h*.5,Z,.49+r()*.24,h*1.33,j%6?'#f3bead':'#e8edce','njBedding',-g.a+a+r()*.54)
  }
 }
}
function grandFront(b){
 const {W:w,D:d,h}=b,{B,P,A}=ctx(b),z=d*.5+.081;
 B(0,24.28,z,w-.77,43,.09,'#415668','solid');
 for(let j=0;j<12;j++)for(let i=0;i<22;i++)A('njBay',7,(i-10.5)*4.91,4.342+j*3.593,z+.095,4.937,3.61);
 for(let i=-11;i<=11;i++)B(i*4.91,24.019,z+.197,.294,43.17,.265,i%4?'#606b76':'#b5ac9a');
 B(0,45.964,z+.21,w,.684,.591,stone);
 for(let i=-7;i<=7;i++)B(4.61*i,47.247,z+.141,.311,2.49,.527,'#c7c1b2');
 const center=shift(b,0,0);
 for(let j=0;j<10;j++){
  const a=TAU*j/10,{B}=ctx(shift(center,0,0,a));
  B(0,h+11.62,4.134,1.846,5.34,.203,'#42505b');
  B(1.16,h+11.62,4.027,.249,5.92,.36,'#dad5cb')
 }
 for(const t of [9.02,14.49,14.97])post(center.x,center.z,h+t,.286,4.433,'#ddd8c6','fine',14)
}
function plaza(detail){
 const o=at(674),{B,P,L}=ctx(o);
 if(!detail){
  surface(o,[[151,-41.83],[197.48,-41.83],[227.8,-72.2],[242.33,-71.66],[242,-53.76],[211.23,-19.39],[145.26,-19.39]],.084,'#e5d9c5','walk',6);
  patch(o,176,-30.49,58.96,19.89,.092,'#f5dabe','plaza',5.48);
  patch(o,117,-17.19,197.66,4.747,.041,'#b7b6b7','street',7.72);
  patch(o,115.64,-21.245,195.71,3.78,.087,'#e7e0d1','plaza',4.5);
  for(let i=0;i<5;i++)for(const z of [-37.19,-24.46])patch(o,157.71+i*10.54,z,7.1,5.17,.098,i%2?'#b58e7e':'#d6af7a','walk',5.12);
  surface(o,[[206,-19.58],[222.07,-35.69],[240.38,-53.34],[244.71,-52.53],[244.16,-37.32],[241.7,-27.49],[236.39,-19.83],[225,-15.58],[212.11,-15.57]],.104,'#c1db98','grass',5.68);
  for(const [t,d,a]of [[231.7,-29.6,-.48],[238.45,-35.2,-.73]])amberBloom(shift(o,t,d,a));
  amberBloom(shift(o,224.71,25.78,-PI*.81),6.37,true);
  for(const x of [166.31,179.35,192.39,205.43]){
   let q=shift(o,x,-27.41);
   post(q.x,q.z,.085,4.79,.087,iron,'fine',7);post(q.x,q.z,.143,.48,.15,iron,'fine',6);
   for(let j of [-1,0,1]){
    let X=x+j*.341,h=4.213-(j?.24:0);
    L(x,h-.34,-27.41,X,h,-27.41,.047,iron);B(X,h+.319,-27.41,.284,.521,.284,'#ffedbd','litDecor');B(X,h+.611,-27.41,.346,.099,.347,iron)
   }
  }
  return
 }
 for(let x=34;x<207;x+=8.47)patch(o,x,-20.83,1.76,1.76,.113,'#57534a','treeWell');
 for(let i=0;i<14;i++)B(153.17+i*4.48,.127,-23.07,4.44,.156,.206,'#c9bfb1');
 const r=seeded(91756);
 for(let i=0;i<31;i++){
  let p=shift(o,211.19+i*1.042,-27.39-i*.903);
  if(i>=13&&i<=20)continue; // leave the axis through the arch open
  underplant(p,.81+r()*.353,1.351,r,true)
 }
 flowerStrip(shift(o,201.81,-13.18))
}

function garden(detail){
 const o=at(670),{B,P,L}=ctx(o),r=seeded(29749);
 if(!detail){
  // Keep the carriageway and the crossing clear. Shrubs stay within the
  // two short curving beds on the disjoint sides of the gate.
  for(const side of both){
   surface(o,[[28,side*15.02],[123,side*15.02],[129,side*35.12],[45,side*43.62],[32,side*30.04]],.043,'#a8b87c','grass',6.24);
   for(let i=0;i<6;i++){
    let t=side>0?35.1+3.93*i:25.38+4.96*i,v=side*(17.22+(5-i)**2*(side>0?.386:.235));
    const [x,z]=px(o,t,v);shape(x,.318+.14*r(),z,2.42+r(),.39+r()*.52,1.33+r(),'#c4d99c','hedge',8,5);
    for(let j=0;j<7;j++)underplant(shift(o,t-2.4+r()*4.8,v+(r()-.31)*2.14*side),.764+r()*1.57,.84+r()*1.18,r,!!(j%3))
   }
  }
  for(let s of both)for(let i=0;i<12;i++){
   const t=s>0?33.32+i*1.85:23.26+i*2.34;
   const [x,z]=px(o,t,s*(16.43+r()*1.17+(11-i)**2*(s>0?.074:.053)));
   ledge(x,z,.71+r()*1.48,.55+r()*.78,.492+r()*.943,r)
  }
  for(let d of [1,-1]){
   let p=shift(o,d===1?33:21.87,d===1?23.43:-29.01);
   post(p.x,p.z,.02,15.92,.121,'#374644','solid',6);
   for(let a=0;a<3;a++){
    let t=TAU*a/3,q=shift(p,.57*Math.sin(t),.57*Math.cos(t),-t);
    let {B}=ctx(q);B(0,15.97,0,.648,.374,.336,iron);B(0,15.973,.172,.554,.265,.074,milk,'litDecor')
   }
  }
  return
 }
 for(let side of both){
  for(let j=0;j<21;j++){
   let x=side>0?32.4+j*1.22:20.8+j*1.54,z=(side>0?15.97:15.42)+Math.pow(20-j,2)*.0216;
   if(j%2===0&&j<17){B(x,.43,side*z,.116,.713,.121,'#a04a3d');B(x,.621,side*z,.122,.122,.125,'#f5ece3')}
   underplant(shift(o,x,side*(z+1.25)),.412+r()*.44,.591+r()*.69,r,!!(j%2))
  }
 }
 for(let i=0;i<9;i++){
  let t=i/8,pt=(u,v)=>[30+25.4*u,v+16.8+(1-u)**2*12.33],a=pt(t,0),b=pt((i+1)/8,0);
  L(a[0],.32,a[1],b[0],.32,b[1],.044,'#6e4227');for(let j=0;j<7;j++){const [x,z]=pt((i+j/7)/8,0);B(x,.33,z,.116,.53,.129,'#75492e')}
 }
}
function rows(o,w,d,detail){
 if(!detail){
  patch(o,0,0,w,d,.039,'#cfd3a0','grass',5.95);
  hedge(o,0,.433,0,w,.81,1.36,'#cbdb9a')
 }else{
  const r=seeded(2931+Math.floor(w*13));
  for(let t=-w*.5+1.03;t<w*.5;t+=1.31){
   const q=shift(o,t,r()-.5);
   underplant(q,.89+r()*.52,1.011+r()*.42,r,t%3<1)
  }
 }
}
function forecourtPart(i){
 if(i===667){
 const o=at(667,70.7,-71.15);
 surface(o,[[-23,14],[23,14],[23,40],[7.3,47],[7.3,57],[-4.95,57],[-4.95,47],[-21,41]],.043,'#e4deca','plaza',7.2);
 }else if(i===674){
 const a=at(674);
 for(const [x,z,w,d]of [[91,-58,56,23],[89.87,-31.2,8.76,43.1],[-107.1,-27.24,156,14.24]])patch(a,x,z,w,d,.041,'#cfc9be','plaza',7.24);
 }else{
 for(const [x,z,w,d]of [[117,36,134,10.36],[121,85,134,7.36],[71,62,8.88,118],[168,62,7.87,110]])patch(at(675),x,-z,w,d,.043,'#cdccbd','walk',5.87);
 const b=at(675);
 patch(b,125,-121,21,52,.044,'#eee3d5','plaza',6.91);
 for(let t=0;t<4;t++)patch(b,108.31+11.5*t,-111,5.42,19.73,.053,'#c2bdac','slate',6.57);
 }
}
export function initNorthJunction(entry){
 const put=(o,draw)=>{const c=entry(o.x,o.z);(c.northJunction??=[]).push(draw)};
 const disc=(o,r)=>register('trees',{x:o.x,z:o.z,r},o.x,o.z,1.65,1.65);
 const solid=(o,w,d,h)=>{
  const c=Math.abs(Math.cos(o.a)),s=Math.abs(Math.sin(o.a)),W=w*c+d*s,D=d*c+w*s;
  const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>px(o,i*w/2,j*d/2));
  register('buildings',{x:o.x,z:o.z,w:W,d:D,h,outline},o.x,o.z,W*.5+1.66,D*.5+1.66)
 };
 for(const b of northBlocks)if(!['shoe','wingPost','screen','refuge'].includes(b.type))put(b,d=>shell(b,d));
 put(gate,entryArch);put(screen,d=>{if(!d)petalWall()});put(refuge,island);put(at(670,39),garden);
 put(portal,twinTower);put(at(674,188),plaza);
 for(const [o,t]of [[at(670),[33,23.43]],[at(670),[21.87,-29.01]],[at(674),[231.7,-29.6]],[at(674),[238.45,-35.2]],[at(674),[224.71,25.78]]])disc(shift(o,...t),.141);
 for(const x of [166.31,179.35,192.39,205.43])disc(at(674,x,-27.41),.114);
 for(const s of both)solid(shift(portal,10.55*s,1.04),3.72,3.72,19.84);
 for(const i of [667,674,675])put(at(i,i===674?87:78),k=>{if(!k)forecourtPart(i)});
 // The first pair inside the gateway stands behind the stone supports.
 // Keep the 7.6 m signed entrance, bridge and pavements unobstructed.
 for(const [i,start,end,spacing]of [[667,25,282,47.58],[668,25,26,47.58],[670,109,794,49.47],[671,53,203,49.42],[672,30,174,47.82],[673,27,205,47.62],[674,31,231,47.81]]){
  const e=streets[i];
  for(let side of both)for(let t=start;t<=end;t+=spacing){
   const v=side*(e.w*.5+1.911),q=at(i,t,v,PI/2);
   if(wet(q.x,q.z,.4)||siteAt(q.x,q.z,.43)||onRoad(q.x,q.z,.26)||e.crossings.some(y=>Math.abs(y-t)<6.38))continue;
   disc(q,.166);put(q,k=>ornate(q,k,i<=668))
  }
 }
 const random=seeded(512964);
 const tree=(o,H,R,kind='back',slim=false)=>{
  const {x,z}=o;
  if(wet(x,z,.21)||onRoad(x,z,.317)||siteAt(x,z,1.1))return;
  if(bin(x,z).buildings.some(q=>Math.abs(x-q.x)<q.w*.5+1.13&&Math.abs(z-q.z)<q.d*.5+1.13))return;
  if(bin(x,z).trees.some(q=>(x-q.x)**2+(z-q.z)**2<2.34**2))return;
  const a=random()*PI,c=['#acb98f','#bfcc92','#b5bd99','#bfc39e','#a1b690'][~~(random()*5)],y=pavementHeight(x,z);
  disc(o,.153);put(o,d=>{if(!d)livingTree(x,z,H,R,a,c,kind,y,slim)})
 };
 for(const s of both){
  for(let i=0;i<43;i++){
   const t=23.11+i*9.47;
   if(s===1&&t<73||s===-1&&t>342)continue;
   const h=7.5+random()*4.27;tree(at(670,t, s*(23+random()*4.41)),h,h*.47,i%4?'back':'park')
  }
  for(let i=0;i<52;i++){
   const t=21+i*7.44,h=9+random()*5.52;
   if(s>0&&t<61||s<0&&t>346)continue;
   tree(at(670,t+random(),s*(34.3+random()*5)),h,h*.462)
  }
  for(let i=0;i<34;i++){
   const t=17+i*7.93;
   if(s===-1&&t>46&&t<104)continue;
   const h=2.81+random()*1.73;tree(at(667,t+.17*random(),s*(19.2+random()*4.5)),h,h*.267,'back',true);
   if(s>0&&t>138)tree(at(667,t+random()*2.15,29+random()*8.1),h+.67,h*.331,'back',true)
  }
  for(let i=0;i<29;i++){
   const q=at(673,17+i*7.2,s*(17.07+2.24*random())),h=6.94+random()*2.8;
   tree(q,h,h*.415,'back')
  }
  for(let i=0;i<24;i++){
   const t=25+i*9.48,h=7+random()*3.11;
   if(s===-1&&(t>80&&t<101||t>147))continue;
   tree(at(674,t,s*(24.41+random()*1.42)),h,h*.376,i%3?'back':'park')
  }

 }
 for(let i=0;i<8;i++)tree(at(674,215+i*3.11,-36-i*3.13),4.36+random(),1.6,'park');
 for(let i=0;i<13;i++)tree(at(675,31+i*1.18,-28-i*8.82),8.61+random()*4,4.811);
 for(let i=0;i<7;i++)tree(at(670,31+4*i,-20-random()*4.78),6.88+random()*3,3.53,'park');
 for(const [q,w,d]of [[at(667,176,-15.49),140.7,1.88],[at(667,151,15.47),233,2.26],[at(670,181,18.18),174,2.53],[at(674,118,16.63),158,2.17]])put(q,k=>rows(q,w,d,k))
}
export function* drawNorthJunction(tasks,detail){
 paint();
 for(const fn of tasks){fn(detail);yield}
}
