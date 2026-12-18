// Details taken from the entrance and courtyard studies in research/.
// There are no new obstacles: rails, compound piers, ledges and ac brackets
// are worked into the perimeter of the pre-existing school envelope.
import {T,material,mats,canvas,grain,quad,box,post,face,beam} from './gfx.js';
import {seeded,TAU,PI} from './layout.js';
function tools(g){
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const fade=(x,y,X,Y,...colors)=>{
  const a=g.createLinearGradient(x,y,X,Y);
  colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
 };
 return {R,fade}
}
function freckles(g,w,h,r,N,colors){
 for(let n=0;n<N;n++){
  const x=r()*w,y=r()*h,z=.37+r()*r()*3.3;
  g.fillStyle=colors[~~(r()*colors.length)];
  g.fillRect(x,y,z,.66+z*r());
  if(z>1.1)g.fillRect(x+z*.29,y-.66,z*.41,2.4)
 }
}
function stains(g,w,h,r,n){
 const {R,fade}=tools(g);
 for(let j=0;j<n;j++){
  const x=w*r(),y=3+h*r()*.047,ln=h*(.083+.64*r());
  R(x,y,.63+5.7*r(),ln,fade(x,y,x,y+ln,'rgba(58,48,39,'+(.009+.064*r())+')','#43312a00'));
  R(x+r()*5,y,.64+1.5*r(),ln*.78,fade(x,y,x,y+ln,'#513b320f','#43312a00'))
 }
}
export function schoolMaterials(){
 if(mats.lodgePane)return;
 const r=seeded(42006079);
 // Aged fired clay. Cap and pantile have different radii and a lip where
 // the course below slides under the one above it.
 const tile=canvas(720,720,(g,w,h)=>{
  const {R,fade}=tools(g);R(0,0,w,h,'#773936');
  for(let j=0;j<12;j++)for(let i=0;i<18;i++){
   const x=i*40,y=j*60,z=r()*.18;
   R(x,y,40,60,fade(x,0,x+40,0,'#562f2d','#a95747','#c9735f','#a95749','#96483f','#873e35','#78342f'));
   R(x+3,y,4.6,60,'#ffdbaf16');R(x+19,y,12,60,'#46181010');
   R(x,y,40,60,fade(0,y,0,y+60,'#16090742','#341e1300','#ffebc20f'));
   R(x,y,40,60,'rgba(48,36,44,'+z+')');
   R(x,y+55,40,1.7,'#eabda457');R(x,y+56.8,40,2.8,'#491f2089');
   if(r()<.21)R(x+3+r()*19,y+54,1+r()*12,2.1,'#c9ac9276')
  }
  freckles(g,w,h,r,18500,['#4e332b31','#8c695836','#d6ad8b32']);grain(g,w,h,18,r)
 });
 // Keep the shared roof and granite material names; they receive the same
 // daylight roughness and evening lamp-field passes as the original assets.
 mats.tile.map.image=tile;mats.tile.map.needsUpdate=true;
 mats.granite.map.image=canvas(768,768,(g,w,h)=>{
  const {R}=tools(g);R(0,0,w,h,'#863c35');
  freckles(g,w,h,r,82000,['#b47b6373','#6f3c3092','#4d231e7b','#bf694c75','#daa48c9d','#1e1a176b','#4a332e4a','#97504151']);
  grain(g,w,h,24,r)
 });
 mats.granite.map.needsUpdate=true;
 material('lodgeLime',canvas(512,512,(g,w,h)=>{
  const {R,fade}=tools(g);R(0,0,w,h,'#fffefb');
  R(0,0,w,55,fade(0,0,0,55,'#53433124','#66534500'));
  stains(g,w,h,r,43);
  freckles(g,w,h,r,7100,['#76573a0c','#6d5e4b14','#836d5a1a']);
  grain(g,w,h,12,r)
 }),{side:T.DoubleSide});
 material('lodgeCourse',canvas(512,512,(g,w,h)=>{
  const {R,fade}=tools(g);
  R(0,0,w,h,'#a7907e');
  for(let j=0;j<2;j++)for(let i=0;i<1;i++){
   let y=j*256;
   R(0,y,512,256,'rgba(70,41,33,'+(.01+.095*r())+')');
   R(0,y,512,2.3,'#49382ca4');R(0,y+2.5,512,2,'#eedbca60')
  }
  R(0,0,2.25,h,'#4a392da8');R(2.25,0,1.8,h,'#eadbc576');
  stains(g,w,h,r,39);
  freckles(g,w,h,r,24700,['#422c2036','#d0b8994e','#76574049','#e6ddcb65','#66362339']);
  R(0,397,w,115,fade(0,397,0,512,'#36271700','#36271747'));
  grain(g,w,h,20,r)
 }));
 material('lodgePane',canvas(1024,384,(g,w,h)=>{
  const {R,fade}=tools(g);
  R(0,0,w,h,fade(0,0,0,h,'#39484e','#758588','#405057','#29383c','#323f43'));
  for(let i=0;i<8;i++){
   let x=i*128;R(x,0,128,h,'rgba(14,22,28,'+(.03+.117*r())+')');
   if(i%3!==1){
    const a=i<3?126:i<6?190:246;
    for(let y=106;y<a;y+=6){
     R(x,y,128,4.4,'#c3ccc843');R(x,y+4.4,128,1.6,'#101a215e')
    }
    R(x,a,128,4,'#8b999a');R(x+102,106,1,a-102,'#e0ddd099')
   }
   if(i===3||i===6){
    R(x-17,232,100,54,'#1a2428b0');R(x+28,279,8,20,'#1a2428d2');
    R(x+10,296,50,4,'#1b262a')
   }
   R(x,301,128,2,'#6470747a');R(x,304,128,73,'#17222854');
   if(i%2===0)R(x+28,49,109,3.4,'#c8dacd93')
  }
  for(let j=0;j<=8;j++){
   const x=j*128;R(x-6,0,15,h,'#17242b9e');R(x-4,0,8,h,'#aeb8b8');R(x-3,0,1.5,h,'#e6e5de');
   if(j!==0&&j!==8)R(x+6,193,2.4,27,'#b4beb8')
  }
  for(let y of [0,97,373]){
   R(0,y,w,13,'#1a242aab');R(0,y,w,8,'#aab4b2');R(0,y+1,w,2.1,'#e1e5df')
  }
  R(0,0,w,67,fade(0,0,0,67,'#0d1319a9','#14191b00'));
  stains(g,w,h,r,44);grain(g,w,h,7,r)
 }),{shadow:false,wrap:false})
}
// The side arch belongs across the arcade, i.e. along Z. Previously it was
// a third, floating arch parallel to the other two and cut into the lane.
export function lodgeArch(x,z,w,y,h,d,side=false){
 const P=(u,Y,v)=>side?[x+v,Y,z-u]:[x+u,Y,z+v],N=22,top=y+h+.272;
 const sample=(a,r,s)=>P((w*.5+r)*Math.cos(a),y+(h+r)*Math.sin(a),s);
 for(let j=0;j<N;j++){
  const a=j*PI/N,b=(j+1)*PI/N,u=w*.5*Math.cos(a),v=w*.5*Math.cos(b);
  const p=sample(a,0,d*.5),q=sample(b,0,d*.5),A=sample(a,0,-d*.5),B=sample(b,0,-d*.5);
  quad([p,q,B,A],'#eeeeea','lodgeLime',[a*.45,0,b*.45,0,b*.45,.43,a*.45,.43]);
  for(let sign of [-1,1]){
   const s=d*.5*sign,m=s+sign*.037,k=s+sign*.062;
   quad([sample(a,0,s),P(u,top,s),P(v,top,s),sample(b,0,s)],'#fcfbf4','lodgeLime',[u*.34,0,u*.34,.68,v*.34,.68,v*.34,0]);
   for(let [r,t,f,l,c] of [[0,.038,s,k,'#d1baa1'],[.038,.08,k,k,'#f8f5eb'],[.08,.101,k,m,'#d4ccbc'],[.101,.172,m,m,'#f0e1cd'],[.172,.175,m,s,'#b6a48d']]){
    quad([sample(a,r,f),sample(b,r,f),sample(b,t,l),sample(a,t,l)],c,'two')
   }
   if(j%3===0&&j>0)quad([sample(a,.105,m+.003*sign),sample(a+.004,.105,m+.003*sign),sample(a+.004,.169,m+.003*sign),sample(a,.169,m+.003*sign)],'#a5927c','two');
  }
 }
}
export function lodgeDetail(x,z,cx,s){
 const inner=s*15.95;
 for(let t of [-1,1]){
  const Z=z+t*2.61;
  box(inner,2.555,Z,.612,.128,.619,'#f3eee5','lodgeLime');
  box(inner,2.47,Z,.542,.069,.539,'#cdbfae','fine');
  box(inner,1.189,Z,.72,.043,.714,'#f5eae0','fine');
  box(inner,.132,Z,.696,.167,.692,'#877767');
  const fx=z+t*2.924;
  for(let j=-3;j<=3;j++){
   const X=x+j*.935;
   box(X,2.177,fx,j===0?.064:.034,2.112,.068,'#c8cccb','fine');
  }
  box(x,2.682,fx,7.571,.045,.074,'#b4bfbe','fine');
  box(x,1.172,fx,7.612,.054,.132,'#bdbcb2','fine');
  box(x,1.239,fx,7.571,.038,.068,'#737372','fine');
  if(t===1)for(let b of [-1,1]){
   let X=x+b*4.16;
   box(X,2.68,z, .1,.046,4.896,'#bcc3c2','fine');
   box(X,1.171,z,.139,.058,4.923,'#b7b6af','fine');
   box(X,3.29,z,.197,.177,5.556,'#e9e1d1','fine')
  }
  // Shadow line, rounded ovolo and plain fascia sit behind the tile edge.
  box(cx,3.82,z+t*3.192,13.034,.054,.228,'#7d715d','fine');
  box(cx,3.94,z+t*3.303,13.364,.072,.181,'#e9e6dd','fine');
  box(cx,4.153,z+t*3.456,13.675,.063,.16,'#b7ab96','fine');
  for(let i=0;i<11;i++){
   const xx=cx-6.2+1.24*i;
   box(xx,3.832,z+t*3.147,.154,.139,.544,'#b1a087','fine');
   box(xx,3.78,z+t*3.029,.148,.145,.367,'#f6f2e7','fine')
  }
 }
 // Corner downpipes return behind the stone casing at the floor.
 const X=x+s*3.612;
 for(let t of [-1,1]){
  const Z=z+t*3.052;
  post(X,Z,.129,3.758,.046,'#b7b7ab','fine',8);
  for(let hy of [.271,1.229,2.634,3.613])post(X,Z,hy,.063,.061,'#828a85','fine',8);
  beam([X,3.79,Z],[X,4.169,Z+t*.382],.047,.051,'#babbb0','fine',8);
  beam([X,.171,Z],[X,.119,Z+t*.097],.046,.051,'#848982','fine',8)
 }
}

