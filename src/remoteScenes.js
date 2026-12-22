// Exterior-only architectural scenes for the 12 isolated Dafeng attractions.
// Every attraction preserves its documented footprint, opens with a clear
// walkable arrival plaza at local (0, 0) facing -Z, and builds recognizable
// offline procedural landmarks modeled on real Dafeng scenic destinations.
import {
 box,beam,quad,post,plane,face,strip,oval,ring,shade,ao,
 sign,hip,railing,stair,timber,PI,TAU
} from './siteKit.js';

// ---------- Shared Architectural Helpers ----------

const fence=(k,x,z,w,d,c='#d9c68e',step=28)=>{
 const nx=Math.max(2,Math.round(w/step)),nz=Math.max(2,Math.round(d/step));
 for(const s of [-1,1]){
  const Z=z+s*d*.5;
  for(let i=0;i<=nx;i++)post(x-w*.5+w*i/nx,Z,.02,1.25,.055,c,'fine',4);
  beam([x-w*.5,1.05,Z],[x+w*.5,1.05,Z],.038,.038,c,'fine',4);
 }
 for(const s of [-1,1]){
  const X=x+s*w*.5;
  for(let i=0;i<=nz;i++)post(X,z-d*.5+d*i/nz,.02,1.25,.055,c,'fine',4);
  beam([X,1.05,z-d*.5],[X,1.05,z+d*.5],.038,.038,c,'fine',4);
 }
};

function title(k,text,x,z,w,y=5.4,bg='#205f56',fg='#fff4d4'){
 k.name(text,x,z,Math.max(28,w*1.6),18,0);
 sign(text,x,y,z+.14,w,Math.max(1.1,w*.095),0,{bg,fg});
 sign(text,x,y,z-.14,w,Math.max(1.1,w*.095),PI,{bg,fg});
}

function gabledRoof(x,y,z,w,d,h,col='#a54c38',mat='tile',wallCol='#e5d9c6',wallMat='wall',axis='x'){
 const ov=.65;
 if(axis==='x'){
  const L=x-w*.5-ov,R=x+w*.5+ov,F=z+d*.5+ov,B=z-d*.5-ov;
  quad([[L,y,F],[R,y,F],[R,y+h,z],[L,y+h,z]],col,mat,[0,0,w/4,0,w/4,d/4,0,d/4]);
  quad([[R,y,B],[L,y,B],[L,y+h,z],[R,y+h,z]],col,mat,[0,0,w/4,0,w/4,d/4,0,d/4]);
  const wL=x-w*.5,wR=x+w*.5,wF=z+d*.5,wB=z-d*.5;
  quad([[wL,y,wB],[wL,y,wF],[wL,y+h,z]],wallCol,wallMat,[0,0,1,0,.5,1]);
  quad([[wR,y,wF],[wR,y,wB],[wR,y+h,z]],wallCol,wallMat,[0,0,1,0,.5,1]);
  beam([L,y+h+.06,z],[R,y+h+.06,z],.13,.13,shade(col,.82),'fine',6);
 }else{
  const L=x-w*.5-ov,R=x+w*.5+ov,F=z+d*.5+ov,B=z-d*.5-ov;
  quad([[L,y,B],[L,y,F],[x,y+h,F],[x,y+h,B]],col,mat,[0,0,d/4,0,d/4,w/4,0,w/4]);
  quad([[R,y,F],[R,y,B],[x,y+h,B],[x,y+h,F]],col,mat,[0,0,d/4,0,d/4,w/4,0,w/4]);
  const wL=x-w*.5,wR=x+w*.5,wF=z+d*.5,wB=z-d*.5;
  quad([[wL,y,wF],[wR,y,wF],[x,y+h,wF]],wallCol,wallMat,[0,0,1,0,.5,1]);
  quad([[wR,y,wB],[wL,y,wB],[x,y+h,wB]],wallCol,wallMat,[0,0,1,0,.5,1]);
  beam([x,y+h+.06,B],[x,y+h+.06,F],.13,.13,shade(col,.82),'fine',6);
 }
}

function dome(x,y,z,rx,ry,rz,col,mat='solid',segU=14,segV=6,v0=0,v1=PI*.5){
 for(let j=0;j<segV;j++){
  const a0=v0+(v1-v0)*j/segV,a1=v0+(v1-v0)*(j+1)/segV;
  const r0x=Math.cos(a0)*rx,r0z=Math.cos(a0)*rz,y0=y+Math.sin(a0)*ry;
  const r1x=Math.cos(a1)*rx,r1z=Math.cos(a1)*rz,y1=y+Math.sin(a1)*ry;
  const tone=shade(col,.88+.12*(j/segV));
  for(let i=0;i<segU;i++){
   const t0=i*TAU/segU,t1=(i+1)*TAU/segU;
   const p0=[x+Math.sin(t0)*r0x,y0,z+Math.cos(t0)*r0z];
   const p1=[x+Math.sin(t1)*r0x,y0,z+Math.cos(t1)*r0z];
   const p2=[x+Math.sin(t1)*r1x,y1,z+Math.cos(t1)*r1z];
   const p3=[x+Math.sin(t0)*r1x,y1,z+Math.cos(t0)*r1z];
   quad([p0,p1,p2,p3],tone,mat);
  }
 }
}

function pagodaRoof(x,y,z,w,d,h,col='#464f57',mat='tile'){
 hip(x,y,z,w,d,h,col,mat);
 const rx=w*.5+.65,rz=d*.5+.65;
 // Upturned Song/Ming eaves tips at the four corners
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const base=[x+sx*(rx-.5),y+.1,z+sz*(rz-.5)];
  const tip=[x+sx*(rx+1.1),y+.85,z+sz*(rz+1.1)];
  beam(base,tip,.18,.07,col,'fine',6);
  post(tip[0],tip[2],tip[1]-.05,.38,.08,'#d4a957','fine',5);
 }
 // Ornamental ridge finials
 const t=Math.max(.1,(w-d)*.5);
 for(const sx of [-1,1])post(x+sx*t,z,y+h-.05,.65,.12,'#d4a957','fine',6);
}

function octPavilion(k,x,z,r=6.4,h=4.6,baseY=.55,roofCol='#464e56',pillarCol='#9c3428',tiers=1){
 // Stepped stone plinth & walkable deck
 oval(x,baseY-.02,z,r+1.1,r+1.1,'#d5cdbe','plaza',16,4);
 post(x,z,0,baseY-.02,r+1.05,'#c8bfb0','slate',16);
 k.deck(x,z,r*1.65,r*1.65,baseY,'#ded7c8','plaza',.14,4);
 const stepZ=z+r*.95;
 stair(k,x,stepZ+1.8,stepZ-.1,.05,baseY,3.2,'#d5cdbd','#8a5c38');
 const seg=8;
 let curY=baseY,curR=r,curH=h;
 for(let tier=0;tier<tiers;tier++){
  for(let i=0;i<seg;i++){
   const a=i*TAU/seg+PI/seg;
   const px=x+Math.sin(a)*(curR-.55),pz=z+Math.cos(a)*(curR-.55);
   post(px,pz,curY,curH,.22,pillarCol,'solid',7);
   post(px,pz,curY,.28,.34,'#d7cfc0','fine',7);
   if(tier===0)k.circle(px,pz,.24,curY+curH,curY-.1);
   const b=(i+1)*TAU/seg+PI/seg;
   const qx=x+Math.sin(b)*(curR-.55),qz=z+Math.cos(b)*(curR-.55);
   // Top eave beam + railing (leave south & north open on ground tier)
   beam([px,curY+curH-.25,pz],[qx,curY+curH-.25,qz],.16,.16,'#7a2b22','fine',5);
   const midA=(a+b)*.5;
   const isEntry=tier===0&&(Math.abs(Math.sin(midA))<.35);
   if(!isEntry){
    beam([px,curY+.92,pz],[qx,curY+.92,qz],.06,.06,'#9b4432','fine',5);
    beam([px,curY+.42,pz],[qx,curY+.42,qz],.045,.045,'#c79a5b','fine',5);
   }
  }
  // Upper-tier walkable viewing floor slab
  if(tier>0){
   oval(x,curY+.02,z,curR+.35,curR+.35,'#c29864','deckTimber',16,3);
   k.deck(x,z,curR*1.55,curR*1.55,curY,'#c29864','deckTimber',.18,3);
  }
  // Octagonal upturned eaves roof
  const eaveR=curR+1.65,topR=tier<tiers-1?curR*.72:.18,roofH=tier<tiers-1?2.1:curR*.62;
  const eaveY=curY+curH;
  for(let i=0;i<seg;i++){
   const a=i*TAU/seg+PI/seg,b=(i+1)*TAU/seg+PI/seg;
   const p0=[x+Math.sin(a)*eaveR,eaveY-.28,z+Math.cos(a)*eaveR];
   const p1=[x+Math.sin(b)*eaveR,eaveY-.28,z+Math.cos(b)*eaveR];
   const p2=[x+Math.sin(b)*topR,eaveY+roofH,z+Math.cos(b)*topR];
   const p3=[x+Math.sin(a)*topR,eaveY+roofH,z+Math.cos(a)*topR];
   quad([p0,p1,p2,p3],shade(roofCol,.92+(i%2)*.08),'tile');
   beam(p0,[x+Math.sin(a)*(eaveR+.72),eaveY+.18,z+Math.cos(a)*(eaveR+.72)],.13,.05,roofCol,'fine',5);
   beam(p0,p3,.11,.08,shade(roofCol,.82),'fine',5);
  }
  curY=eaveY+roofH*.72;
  curR*=.76;
  curH*=.82;
 }
 // Golden lotus spire finial
 post(x,z,curY+.2,1.9,.16,'#d8ae55','fine',8);
 dome(x,curY+1.55,z,.45,.45,.45,'#e8c064','fine',8,4,-PI*.5,PI*.5);
}

function footbridge(k,x1,z1,x2,z2,w=4.6,archH=1.55,baseY=.06,deckCol='#b4895b',railCol='#7d5333',stone=false){
 const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);
 if(L<.5)return;
 const segs=Math.max(8,Math.min(18,Math.round(L/2.6)));
 const ux=dx/L,uz=dz/L,nx=-uz,nz=ux;
 const mat=stone?'plaza':'deckTimber';
 const hAt=t=>baseY+Math.sin(t*PI)*archH;
 for(let i=0;i<segs;i++){
  const t0=i/segs,t1=(i+1)/segs;
  const ax=x1+dx*t0,az=z1+dz*t0,bx=x1+dx*t1,bz=z1+dz*t1;
  const y0=hAt(t0),y1=hAt(t1);
  const p0=[ax-nx*w*.5,y0,az-nz*w*.5],p1=[ax+nx*w*.5,y0,az+nz*w*.5];
  const p2=[bx+nx*w*.5,y1,bz+nz*w*.5],p3=[bx-nx*w*.5,y1,bz-nz*w*.5];
  quad([p0,p1,p2,p3],deckCol,mat,[0,0,w/3,0,w/3,L/segs/3,0,L/segs/3]);
  // Side apron skirt
  for(const s of [-1,1]){
   const q0=[ax+s*nx*w*.5,y0,az+s*nz*w*.5],q1=[bx+s*nx*w*.5,y1,bz+s*nz*w*.5];
   const q2=[bx+s*nx*w*.5,y1-.42,bz+s*nz*w*.5],q3=[ax+s*nx*w*.5,y0-.42,az+s*nz*w*.5];
   quad(s>0?[q0,q1,q2,q3]:[q1,q0,q3,q2],shade(deckCol,.78),stone?'slate':'solid');
   beam([q0[0],q0[1]+1.02,q0[2]],[q1[0],q1[1]+1.02,q1[2]],.065,.065,railCol,'fine',5);
   beam([q0[0],q0[1]+.52,q0[2]],[q1[0],q1[1]+.52,q1[2]],.04,.04,railCol,'fine',5);
   if(i%2===0)post(q0[0],q0[2],q0[1],1.06,.075,railCol,'fine',5);
  }
  if(i===segs-1){
   for(const s of [-1,1])post(bx+s*nx*w*.5,bz+s*nz*w*.5,y1,1.06,.075,railCol,'fine',5);
  }
 }
 // Support piers under span
 for(const f of [.22,.5,.78]){
  const px=x1+dx*f,pz=z1+dz*f,py=hAt(f)-.3;
  for(const s of [-1,1])post(px+s*nx*(w*.38),pz+s*nz*(w*.38),-.05,py+.05,stone?.32:.16,stone?'#9a9588':'#5c432c','solid',6);
 }
 // Walkable ramp collider aligned to span
 const cx=(x1+x2)*.5,cz=(z1+z2)*.5;
 if(Math.abs(dx)>=Math.abs(dz)){
  k.ramp(cx,cz,Math.abs(dx)+.8,w+.4,(u)=>{
   const t=Math.max(0,Math.min(1,(u-Math.min(x1,x2))/Math.abs(dx)));
   return baseY+Math.sin(t*PI)*archH;
  },false);
 }else{
  k.ramp(cx,cz,w+.4,Math.abs(dz)+.8,(_u,v)=>{
   const t=Math.max(0,Math.min(1,(v-Math.min(z1,z2))/Math.abs(dz)));
   return baseY+Math.sin(t*PI)*archH;
  },false);
 }
}

function boardwalk(k,x1,z1,x2,z2,w=4.4,y=.32,col='#b68c5e',rail=true){
 const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);
 if(L<.5)return;
 const cx=(x1+x2)*.5,cz=(z1+z2)*.5,ang=Math.atan2(dz,dx);
 plane(cx,y,cz,L,w,col,'deckTimber',3.5,ang);
 // Side fascia beams & pilings
 const ux=dx/L,uz=dz/L,nx=-uz,nz=ux;
 const np=Math.max(2,Math.round(L/7.5));
 for(const s of [-1,1]){
  const ox=s*nx*w*.48,oz=s*nz*w*.48;
  beam([x1+ox,y-.08,z1+oz],[x2+ox,y-.08,z2+oz],.08,.08,'#6c4e33','fine',5);
  if(rail)beam([x1+ox,y+.92,z1+oz],[x2+ox,y+.92,z2+oz],.048,.048,'#85603e','fine',5);
  for(let i=0;i<=np;i++){
   const f=i/np,px=x1+dx*f+ox,pz=z1+dz*f+oz;
   post(px,pz,-.08,rail?y+1.04:y+.12,.075,'#5e432b','fine',5);
  }
 }
 if(Math.abs(dx)<.2||Math.abs(dz)<.2){
  k.ramp(cx,cz,Math.abs(dx)+w,Math.abs(dz)+w,y,false);
 }else{
  const steps=Math.max(3,Math.ceil(L/8));
  for(let i=0;i<steps;i++){
   const f=(i+.5)/steps;
   k.ramp(x1+dx*f,z1+dz*f,w+2.5,w+2.5,y,false);
  }
 }
}

function pergola(k,x,z,len,w=4.6,h=3.6,axis='x',col='#8d5d38',rafterCol='#b28050'){
 const bays=Math.max(3,Math.round(len/4.8));
 for(let i=0;i<=bays;i++){
  const t=-len*.5+len*i/bays;
  for(const s of [-1,1]){
   const px=axis==='x'?x+t:x+s*w*.5;
   const pz=axis==='x'?z+s*w*.5:z+t;
   post(px,pz,.04,h,.15,col,'solid',6);
   k.circle(px,pz,.18,h,0);
  }
  const a=axis==='x'?[x+t,h,z-w*.58]:[x-w*.58,h,z+t];
  const b=axis==='x'?[x+t,h,z+w*.58]:[x+w*.58,h,z+t];
  beam(a,b,.11,.11,rafterCol,'fine',5);
 }
 // Longitudinal purlins
 for(const s of [-1,-.35,.35,1]){
  const a=axis==='x'?[x-len*.5-.4,h+.12,z+s*w*.5]:[x+s*w*.5,h+.12,z-len*.5-.4];
  const b=axis==='x'?[x+len*.5+.4,h+.12,z+s*w*.5]:[x+s*w*.5,h+.12,z+len*.5+.4];
  beam(a,b,.09,.09,col,'fine',5);
 }
}

function curtainHall(k,x,z,w,d,h,wallCol='#dce4e6',glassCol='#7fa9b8',roofCol='#3b525f',trimCol='#eef3f4'){
 // Plinth + core structure
 k.solid(x,.25,z,w+2,0.5,d+2,'#c7c3b8','plaza',4);
 k.solid(x,.5+h*.5,z,w,h,d,wallCol,'wall',4);
 // Recessed glazed curtain facade bands on front & back
 for(const s of [-1,1]){
  const Z=z+s*(d*.5+.09);
  face(x,.5+h*.52,Z,w-.6,h*.74,glassCol,'screenGlass',s>0?0:PI,Math.max(2,Math.round(w/8)),Math.max(1,Math.round(h/5)));
  const cols=Math.max(4,Math.round(w/6.5));
  for(let i=0;i<=cols;i++){
   const px=x-w*.5+.3+(w-.6)*i/cols;
   box(px,.5+h*.5,Z+s*.06,.24,h,.26,trimCol,'fine');
  }
 }
 // Side glass strips
 for(const s of [-1,1]){
  const X=x+s*(w*.5+.09);
  face(X,.5+h*.52,z,d-.8,h*.72,glassCol,'screenGlass',s>0?PI*.5:-PI*.5,Math.max(2,Math.round(d/8)),Math.max(1,Math.round(h/5)));
 }
 // Cantilevered cornice & roof
 box(x,.5+h+.42,z,w+2.8,.86,d+2.8,roofCol,'fine');
 box(x,.5+h-.05,z,w+2.4,.14,d+2.4,'#fff4d4','litDecor');
}

function cottage(k,x,z,w,d,h,wallCol='#e8dcc8',roofCol='#a84c3a',trimCol='#f5efe2',awningCol=null,axis='x'){
 k.solid(x,h*.5+.05,z,w,h,d,wallCol,'wall',4);
 gabledRoof(x,h+.05,z,w,d,Math.min(w,d)*.36,roofCol,'tile',wallCol,'wall',axis);
 // Corner pilasters
 for(const sx of [-1,1])for(const sz of [-1,1]){
  box(x+sx*(w*.5+.02),h*.5+.05,z+sz*(d*.5+.02),.42,h,.42,trimCol,'fine');
 }
 // Front & back windows
 const nWin=Math.max(2,Math.round(w/4.8));
 for(const sz of [-1,1]){
  const Z=z+sz*(d*.5+.08);
  for(let i=0;i<nWin;i++){
   const wx=x-w*.38+w*.76*(i+.5)/nWin;
   box(wx,h*.62,Z,1.55,1.85,.12,'#5e8394','screenGlass');
   box(wx,h*.62-.98,Z+sz*.06,1.8,.16,.24,trimCol,'fine');
   if(h>6.2){
    box(wx,h*.28,Z,1.55,1.65,.12,'#587c8c','screenGlass');
   }
  }
  if(awningCol){
   const aY=2.95,aD=1.6;
   quad([
    [x-w*.46,aY+.55,Z],[x+w*.46,aY+.55,Z],
    [x+w*.46,aY,Z+sz*aD],[x-w*.46,aY,Z+sz*aD]
   ],awningCol,'two');
  }
 }
 // Chimney
 box(x+w*.28,h+Math.min(w,d)*.24,z-d*.16,1.1,2.6,1.1,'#96523e','brick',2);
}

function windmill(k,x,z,h=16,rBase=3.6,yaw=0,bodyCol='#dfd3be',roofCol='#465664'){
 const rTop=rBase*.52;
 k.circle(x,z,rBase+.4,h+2,0);
 // Tapered octagonal tower
 const seg=8;
 for(let i=0;i<seg;i++){
  const a=i*TAU/seg,b=(i+1)*TAU/seg;
  const p0=[x+Math.sin(a)*rBase,.05,z+Math.cos(a)*rBase];
  const p1=[x+Math.sin(b)*rBase,.05,z+Math.cos(b)*rBase];
  const p2=[x+Math.sin(b)*rTop,h,z+Math.cos(b)*rTop];
  const p3=[x+Math.sin(a)*rTop,h,z+Math.cos(a)*rTop];
  quad([p0,p1,p2,p3],shade(bodyCol,.9+(i%2)*.08),'wall');
 }
 // Timber gallery ring mid-height
 const gy=h*.42,gr=rBase*.78+1.1;
 ring(x,gy,z,gr,gr,rBase*.74,rBase*.74,'#a4784d','deckTimber',0,TAU,12,2);
 // Cap dome
 dome(x,h-.1,z,rTop+.35,rTop*1.15,rTop+.35,roofCol,'fine',10,5);
 // Hub & 4 wooden lattice sails facing `yaw`
 const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
 const hx=x+fx*(rTop+.85),hy=h-.9,hz=z+fz*(rTop+.85);
 beam([x,hy,z],[hx,hy,hz],.32,.26,'#5b422d','solid',7);
 const sailL=h*.54;
 for(let s=0;s<4;s++){
  const ang=s*PI*.5+PI*.25;
  const ca=Math.cos(ang),sa=Math.sin(ang);
  const tip=[hx+rx*ca*sailL,hy+sa*sailL,hz+rz*ca*sailL];
  beam([hx,hy,hz],tip,.14,.09,'#634329','fine',5);
  // Sail vane panel offset alongside spar
  const px=-sa,py=ca;
  const b0=[hx+rx*ca*1.6,hy+sa*1.6,hz+rz*ca*1.6];
  const b1=tip;
  const b2=[tip[0]+rx*px*1.35,tip[1]+py*1.35,tip[2]+rz*px*1.35];
  const b3=[b0[0]+rx*px*1.35,b0[1]+py*1.35,b0[2]+rz*px*1.35];
  quad([b0,b1,b2,b3],'#f4ebd8','two');
  beam(b3,b2,.055,.055,'#7d5837','fine',4);
 }
}

function sculptedDeer(x,y,z,scale=1,yaw=0,stag=true,col='#b8844f'){
 const s=scale,co=Math.cos(yaw),si=Math.sin(yaw);
 const pt=(u,v,w)=>[x+u*co+w*si,y+v,z-u*si+w*co];
 // Four legs
 for(const [lu,lw]of [[-.32,-.55],[.32,-.55],[-.3,.52],[.3,.52]]){
  beam(pt(lu*s,0,lw*s),pt(lu*s*.9,1.15*s,lw*s*.9),.08*s,.11*s,shade(col,.82),'solid',5);
 }
 // Torso & chest
 beam(pt(0,1.25*s,-.62*s),pt(0,1.35*s,.58*s),.38*s,.42*s,col,'solid',7);
 // Neck & head
 const neckBase=pt(0,1.4*s,.48*s),neckTop=pt(0,2.22*s,.92*s),snout=pt(0,2.14*s,1.42*s);
 beam(neckBase,neckTop,.24*s,.16*s,shade(col,.95),'solid',6);
 beam(neckTop,snout,.18*s,.1*s,shade(col,.9),'solid',6);
 // Tail
 beam(pt(0,1.22*s,-.62*s),pt(0,.88*s,-.92*s),.07*s,.04*s,shade(col,.75),'fine',4);
 // Swept-back branching Milu antlers for stags
 if(stag){
  const antCol='#dfd0b2';
  for(const side of [-1,1]){
   const a0=pt(side*.12*s,2.34*s,.96*s);
   const a1=pt(side*.46*s,2.88*s,.72*s);
   const a2=pt(side*.78*s,3.42*s,.44*s);
   const a3=pt(side*.42*s,3.25*s,1.18*s);
   beam(a0,a1,.055*s,.042*s,antCol,'fine',5);
   beam(a1,a2,.042*s,.024*s,antCol,'fine',5);
   beam(a1,a3,.036*s,.022*s,antCol,'fine',5);
  }
 }
}

function pearTree(k,x,z,scale=1){
 const s=scale;
 post(x,z,.02,2.1*s,.16*s,'#5b4635','bark',6);
 k.circle(x,z,.22*s,2.6*s,0);
 // Forked branches
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.4;
  beam([x,1.7*s,z],[x+Math.sin(a)*1.15*s,2.85*s,z+Math.cos(a)*1.15*s],.11*s,.06*s,'#5e4937','bark',5);
 }
 // Snowy-white pear blossom clusters with subtle pink blush
 dome(x,2.6*s,z,2.35*s,1.65*s,2.35*s,'#faf8f3','fine',6,3,-PI*.22,PI*.5);
 dome(x+.78*s,2.9*s,z+.45*s,1.45*s,1.15*s,1.45*s,'#fff2f5','fine',5,2,-PI*.2,PI*.5);
 dome(x-.72*s,2.8*s,z-.52*s,1.42*s,1.1*s,1.42*s,'#f4f2eb','fine',5,2,-PI*.2,PI*.5);
 ao(x,z,4.6*s,4.6*s,.072);
}

function bambooCluster(x,z,n=7,h=6.8){
 for(let i=0;i<n;i++){
  const a=i*2.399,r=.35+(i%3)*.55;
  const bx=x+Math.cos(a)*r,bz=z+Math.sin(a)*r,bh=h*(.78+(i%3)*.14);
  post(bx,bz,.02,bh,.075,'#5c8d47','fine',5);
  // Crown foliage tuft
  box(bx,bh-.4,bz,1.35,.72,1.35,'#72a853','hedge',2);
 }
}

function lanternString(x1,z1,x2,z2,y,n=6){
 beam([x1,y,z1],[x2,y,z2],.022,.022,'#3c342e','fine',4);
 for(let i=1;i<=n;i++){
  const f=i/(n+1),lx=x1+(x2-x1)*f,lz=z1+(z2-z1)*f;
  post(lx,lz,y-.62,.58,.26,'#c92b22','litDecor',6);
  post(lx,lz,y-.74,.14,.1,'#f2c24d','fine',5);
 }
}

function gantryCrane(k,x,z,h=36,boomOut=34,col1='#cd3528',col2='#f3f0e9'){
 // Portal legs straddling quay lane (clear pass-through underneath!)
 const spanX=11.5,spanZ=13;
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const px=x+sx*spanX*.5,pz=z+sz*spanZ*.5;
  k.solid(px,1.4,pz,1.8,2.8,1.8,'#424c52','solid');
  beam([px,2.2,pz],[x+sx*spanX*.38,h*.72,z+sz*spanZ*.42],.65,.52,col1,'solid',6);
  beam([x+sx*spanX*.38,h*.72,z+sz*spanZ*.42],[x+sx*spanX*.36,h,z+sz*spanZ*.15],.46,.38,col2,'solid',6);
 }
 // Horizontal portal cross-beams & X-bracing
 for(const ly of [10,20,h*.72]){
  const wAt=spanX*(ly<15?.92:.78),dAt=spanZ*(ly<15?.94:.84);
  const c=ly===20?col2:col1;
  beam([x-wAt*.5,ly,z-dAt*.5],[x+wAt*.5,ly,z-dAt*.5],.45,.45,c,'fine',5);
  beam([x-wAt*.5,ly,z+dAt*.5],[x+wAt*.5,ly,z+dAt*.5],.45,.45,c,'fine',5);
  beam([x-wAt*.5,ly,z-dAt*.5],[x-wAt*.5,ly,z+dAt*.5],.42,.42,c,'fine',5);
  beam([x+wAt*.5,ly,z-dAt*.5],[x+wAt*.5,ly,z+dAt*.5],.42,.42,c,'fine',5);
 }
 // Top A-frame apex beam
 beam([x-spanX*.36,h,z],[x+spanX*.36,h,z],.42,.42,col1,'fine',6);
 // Cantilevered horizontal boom extending seaward (-Z) and landward (+Z)
 const boomY=h*.66,zSea=z-boomOut,zLand=z+16;
 for(const sx of [-1,1]){
  const bx=x+sx*2.6;
  beam([bx,boomY,zLand],[bx,boomY,zSea],.48,.42,col1,'solid',6);
  // Diagonal forestay & backstay tie-rods from top apex
  beam([x+sx*spanX*.35,h,z],[bx,boomY+.4,zSea+4],.18,.18,col2,'fine',5);
  beam([x+sx*spanX*.35,h,z],[bx,boomY+.4,zLand-2],.18,.18,col2,'fine',5);
 }
 // Machinery house & suspended operator cab + spreader
 box(x,boomY+2.4,z+2,6.4,3.8,9.2,col2,'fine');
 box(x,boomY-1.8,z-15,3.2,2.4,3.8,'#f0c546','fine');
 for(const sx of [-1.2,1.2])beam([x+sx,boomY-2.8,z-15],[x+sx,boomY-12,z-15],.07,.07,'#2c3338','fine',4);
 box(x,boomY-12.5,z-15,3.6,.9,8.5,'#e0a42a','fine');
}

function lighthouse(k,x,z,h=34,rBase=5.2,rTop=2.6){
 k.circle(x,z,rBase+1.5,h+6,0);
 // Octagonal stone pedestal
 oval(x,1.4,z,rBase+1.8,rBase+1.8,'#9ea5a6','slate',12,3);
 box(x,1.3,z,rBase*2.1,2.6,rBase*2.1,'#90999b','slate',3);
 // Tapered red-and-white banded shaft (6 alternating bands)
 const bands=6,seg=12;
 for(let b=0;b<bands;b++){
  const f0=b/bands,f1=(b+1)/bands;
  const y0=2.5+f0*(h-7.5),y1=2.5+f1*(h-7.5);
  const r0=rBase+(rTop-rBase)*f0,r1=rBase+(rTop-rBase)*f1;
  const col=b%2===0?'#f4f2eb':'#c7332a';
  for(let i=0;i<seg;i++){
   const a=i*TAU/seg,c=(i+1)*TAU/seg;
   quad([
    [x+Math.sin(a)*r0,y0,z+Math.cos(a)*r0],
    [x+Math.sin(c)*r0,y0,z+Math.cos(c)*r0],
    [x+Math.sin(c)*r1,y1,z+Math.cos(c)*r1],
    [x+Math.sin(a)*r1,y1,z+Math.cos(a)*r1]
   ],col,'solid');
  }
 }
 // Gallery deck, lantern room & crimson dome
 const galY=h-5;
 ring(x,galY,z,rTop+1.6,rTop+1.6,0,0,'#465159','fine',0,TAU,12,2);
 post(x,z,galY,.55,rTop+1.65,'#353f46','fine',12);
 // Glowing glass lantern room
 post(x,z,galY+.5,3.4,rTop*.78,'#fff0b5','litDecor',10);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  post(x+Math.sin(a)*(rTop*.86),z+Math.cos(a)*(rTop*.86),galY+.5,3.5,.09,'#2e383f','fine',4);
 }
 dome(x,galY+3.9,z,rTop*.92,2.2,rTop*.92,'#c7332a','fine',10,5);
 post(x,z,galY+6.0,2.2,.08,'#eef2f4','fine',5);
}

function gatewayArch(k,x,z,clearW=16,h=8.5,pierW=3.4,pierD=3.6,col='#d4c6ab',roofCol='#3f4e52',label='',bg='#1f5e55'){
 // Walk-through piers flanking central opening
 for(const s of [-1,1]){
  const px=x+s*(clearW*.5+pierW*.5);
  k.solid(px,h*.5+.05,z,pierW,h,pierD,col,'wall',3);
  box(px,.45,z,pierW+.8,.9,pierD+.8,'#8c897e','slate',3);
  box(px,h+.22,z,pierW+.7,.45,pierD+.7,roofCol,'fine');
 }
 // Overhead lintel beam & fascia (always well above player height)
 const spanW=clearW+pierW*2+2.4;
 box(x,h-.7,z,spanW,2.0,pierD*.82,col,'solid');
 box(x,h+.55,z,spanW+1.2,.65,pierD+1.0,roofCol,'fine');
 if(label)title(k,label,x,z,Math.min(clearW+2,24),h-.65,bg,'#fff4d4');
}

// ---------- 1. 大丰港 (port: 1320 x 860) ----------
function port(k){
 const w=1320,d=860;
 k.deck(0,0,w,d,.04,'#b9c7c1','plaza',.22,16);
 // Deepwater harbor basin across the north half
 plane(0,.09,-286,w-24,268,'#4f8ca1','water',24);
 // Heavy quay coping & safety promenade strip
 box(0,.22,-152,w-24,.38,3.6,'#8d9897','slate',4);
 plane(0,.075,-138,w-40,22,'#c9d2ce','plaza',6);
 // Yellow quay safety edge striping
 for(let x=-540;x<=540;x+=36)plane(x,.09,-149,18,.9,'#e4b93c','base');
 // Cast-iron quay bollards & harbor light standards
 for(let x=-500;x<=500;x+=28){
  if(Math.abs(x)<12)continue;
  post(x,-148,.12,.85,.34,'#333d42','solid',7);
  if(Math.abs(x)%56===0)k.lampPost(x,-130,9.5,0);
 }
 // Central arrival plaza (clear around 0,0) & seafront viewing pier extending north
 plane(0,.075,0,84,84,'#d2dad5','plaza',6);
 plane(0,.082,-76,20,140,'#c6d0cc','walk',4);
 // Seafront viewing pier projecting into the harbor basin
 boardwalk(k,0,-150,0,-248,16,.38,'#c8d2ce',true);
 k.deck(0,-256,28,22,.38,'#d4ddd8','plaza',.26,5);
 railing(k,-13.5,-266.5,13.5,-266.5,.38,false,1.15,'#3b5362');
 railing(k,-13.5,-245.5,-13.5,-266.5,.38,false,1.15,'#3b5362');
 railing(k,13.5,-245.5,13.5,-266.5,.38,false,1.15,'#3b5362');
 title(k,'大丰港观海栈桥',0,-264,14,3.4,'#1d556b','#fff4d4');
 k.name('观海栈桥',0,-220,30,110,0);

 // 4 Iconic Red-and-White Container Gantry Cranes (集装箱岸桥)
 for(const cx of [-250,-115,115,250])gantryCrane(k,cx,-138,38,38,'#cc3426','#f5f2ea');
 k.name('深水集装箱泊位 · 岸桥群',0,-142,600,32,0);

 // 2 Moored Container Feeder Vessels in the basin
 for(const sx of [-182,182]){
  const sz=-202;
  box(sx,2.2,sz,78,4.6,18,'#2c4152','solid');
  box(sx,4.9,sz,78,.9,18,'#b53b2c','fine');
  box(sx+26,9.2,sz,14,8.2,14,'#f0f2ee','wall',3);
  box(sx+24,11.2,sz,14.4,1.8,14.4,'#5d8aa0','screenGlass');
  box(sx+29,14.8,sz,4.2,3.6,3.8,'#cc3828','fine');
  const deckCols=['#247b7d','#c24a34','#d49530','#2c4e74'];
  for(let r=0;r<4;r++)for(let c=0;c<2;c++){
   box(sx-22+r*11,6.9+c*2.7,sz+(r%2===0?-3.8:3.8),9.6,2.5,5.8,deckCols[(r+c)%4],'solid');
  }
 }

 // Multi-colored Stacked Shipping Container Yards (west & east)
 const cPal=['#1f7a7c','#b84632','#d29634','#284c72','#2f6f52','#c76430'];
 for(const side of [-1,1]){
  for(let row=0;row<4;row++){
   for(let bay=0;bay<4;bay++){
    const cx=side*(92+bay*52),cz=-84+row*44;
    const stacks=2+((row+bay)%2);
    for(let st=0;st<stacks;st++){
     const col=cPal[(row*3+bay*2+st+(side>0?2:0))%cPal.length];
     box(cx,1.45+st*2.75,cz,12.2,2.65,5.2,col,'solid');
     box(cx,1.45+st*2.75,cz+6.4,12.2,2.65,5.2,cPal[(row+bay+st+1)%cPal.length],'solid');
    }
    k.wall(cx,cz+3.2,12.4,11.8,9,0);
   }
  }
 }
 k.name('集装箱堆场区',-200,-18,220,170,0);
 k.name('集装箱堆场区',200,-18,220,170,0);

 // Tall Striped Coastal Harbor Lighthouse on the eastern pier headland
 k.deck(355,-185,46,66,.26,'#9ba6a4','slate',.3,5);
 boardwalk(k,355,-150,355,-165,12,.26,'#9ba6a4',false);
 lighthouse(k,355,-195,36,5.4,2.7);
 k.name('大丰港灯塔',355,-195,40,40,0);

 // Harbor Welcome Portal ahead of spawn (walk-through clear 20m!)
 gatewayArch(k,0,-34,20,8.2,3.4,3.4,'#dde4e2','#285d6e','大丰港','#1c4f63');

 // Port Administration Glass Building on the south plaza
 curtainHall(k,0,128,118,32,22,'#dbe4e6','#6899ad','#2e4756','#eef4f5');
 box(0,5.2,107,26,.6,10,'#d8e2e4','fine');
 for(const sx of [-11,11])post(sx,103,.04,5.2,.32,'#465862','solid',6);
 sign('大丰港航运中心',0,24.8,111.5,24,2.4,0,{bg:'#1b4e63',fg:'#fff7dc'});
 k.name('港务行政中心',0,128,130,52,0);

 // Southern green buffer & boulevard trees
 for(let i=-5;i<=5;i++){
  if(Math.abs(i)<=1)continue;
  k.tree(i*92,220+(i%2)*24,10.5,3.8);
 }
 k.name('中央大道1号 · 港区广场',0,0,70,56,0);
}

// ---------- 2. 大丰港动物园 (zoo: 740 x 450) ----------
function zoo(k){
 const w=740,d=450;
 k.deck(0,0,w,d,.05,'#93b778','grass',.22,14);
 fence(k,0,0,w-12,d-12,'#b59a69',24);
 // Open Arrival Forecourt at (0, 0)
 plane(0,.08,0,64,46,'#dfd3b8','walk',5);
 plane(0,.085,-62,16,96,'#d8cab0','walk',4);
 plane(0,.085,78,16,120,'#d8cab0','walk',4);
 plane(0,.085,-82,250,12,'#d8cab0','walk',4);
 plane(0,.085,82,310,12,'#d8cab0','walk',4);

 // Sculpted Eco-Timber Arched Entrance Gatehouse at (0, -34)
 for(const s of [-1,1]){
  // Stone-and-timber gate wings flanking an 18m open central entry
  k.solid(s*15,3.2,-34,11,6.4,9,'#c8a77b','wall',3);
  gabledRoof(s*15,6.4,-34,11.6,9.6,3.4,'#8f5b34','deckTimber','#d9be94','wall','x');
  // Dramatic laminated-timber sweeping arch ribs over the central roadway
  for(const dz of [-2.4,0,2.4]){
   const segs=12;
   for(let i=0;i<segs;i++){
    const a0=PI*i/segs,a1=PI*(i+1)/segs;
    if(s<0)beam(
     [Math.cos(a0)*11,2.2+Math.sin(a0)*8.8,-34+dz],
     [Math.cos(a1)*11,2.2+Math.sin(a1)*8.8,-34+dz],
     .36,.36,'#8d5730','solid',6
    );
   }
  }
 }
 // Crown roof deck atop timber arch + welcome plaque
 box(0,11.2,-34,20,.65,7.4,'#9e683a','deckTimber',3);
 title(k,'大丰港动物园',0,-34,18,8.6,'#2d6a49','#fff5d6');

 // Panda Pavilion (大熊猫乐园) — West (-135, -96)
 plane(-135,.082,-96,112,78,'#c8d4b4','plaza',5);
 // Curving white-and-bamboo courtyard wall (open on south & east)
 for(let i=0;i<14;i++){
  const a=PI*.25+i*PI*1.35/14;
  const wx=-135+Math.cos(a)*42,wz=-96+Math.sin(a)*30;
  box(wx,1.65,wz,8.8,3.2,.8,'#f2eee3','wall',3);
  box(wx,3.35,wz,9.1,.28,1.1,'#4d575e','fine');
 }
 // Twin white-walled Panda Exhibition Halls with curved tile roofs
 k.solid(-156,3.6,-112,28,7.2,18,'#f3efe5','wall',3);
 pagodaRoof(-156,7.2,-112,28,18,4.2,'#465159','tile');
 face(-156,3.4,-102.9,18,4.2,'#6e9ea6','screenGlass',0,3,1);
 k.solid(-114,3.2,-112,24,6.4,16,'#f3efe5','wall',3);
 pagodaRoof(-114,6.4,-112,24,16,3.8,'#465159','tile');
 // Stylized Bamboo Courtyard & Panda Sculpture centerpiece
 oval(-135,.09,-88,16,12,'#84af68','grass',20,4);
 box(-135,1.2,-88,2.2,2.2,2.8,'#f6f6f2','fine');
 box(-135,2.5,-86.8,1.6,1.5,1.6,'#f6f6f2','fine');
 for(const s of [-.7,.7])box(-135+s,3.2,-86.8,.45,.45,.35,'#262a2d','fine');
 box(-135,1.2,-88,2.35,.85,1.2,'#262a2d','fine');
 for(const [bx,bz]of [[-168,-74],[-158,-66],[-112,-68],[-96,-88],[-172,-122],[-136,-126],[-98,-122]])bambooCluster(bx,bz,8,7.6);
 title(k,'大熊猫乐园',-135,-64,12,4.2,'#2d6e4e','#fff6dc');
 k.name('大熊猫乐园',-135,-96,115,82,0);

 // Wetland Bird Island (珍禽园) — East (+142, -92)
 oval(142,.08,-92,98,64,'#6cb2ba','water',40,14);
 oval(142,.22,-92,40,26,'#8ab06e','grass',28,8);
 k.deck(142,-92,52,32,.24,'#8ab06e','grass',.22,6);
 // Airy white arched aviary canopy on Bird Island
 for(let i=0;i<6;i++){
  const a=i*PI/6;
  const r=15;
  for(let j=0;j<8;j++){
   const t0=PI*j/8,t1=PI*(j+1)/8;
   beam(
    [142+Math.cos(a)*Math.cos(t0)*r,.25+Math.sin(t0)*11.5,-92+Math.sin(a)*Math.cos(t0)*r],
    [142+Math.cos(a)*Math.cos(t1)*r,.25+Math.sin(t1)*11.5,-92+Math.sin(a)*Math.cos(t1)*r],
    .12,.12,'#eef4f2','fine',5
   );
  }
 }
 // Arched timber footbridges connecting Bird Island west & south
 footbridge(k,42,-92,108,-92,4.4,1.6,.08,'#b58758','#7c5331');
 footbridge(k,142,-26,142,-68,4.4,1.5,.08,'#b58758','#7c5331');
 k.tree(158,-98,7.5,2.8);k.tree(126,-84,6.8,2.5);
 title(k,'珍禽园 · 湿地鸟岛',142,-22,14,4.0,'#216b73','#fff6dc');
 k.name('珍禽园',142,-92,180,120,0);

 // Savanna Enclosure Viewing Boardwalks with Shade Pavilions — South-West (-155, +105)
 plane(-155,.075,112,210,115,'#cbb578','grass',10);
 fence(k,-155,112,208,112,'#a88a58',22);
 boardwalk(k,-235,50,-55,50,4.8,.38,'#b5895b',true);
 for(const px of [-200,-125]){
  // Thatched-look eco shade pavilions along viewing boardwalk
  for(const sx of [-3.6,3.6])for(const sz of [-2.8,2.8])post(px+sx,50+sz,.36,3.6,.16,'#6e492a','solid',6);
  hip(px,3.96,50,8.2,6.6,2.2,'#c79e59','tile');
 }
 for(const [rx,rz]of [[-188,108],[-122,126],[-96,95]])box(rx,1.1,rz,6.5,2.2,5.2,'#968d7b','rock',3);
 k.name('猛兽与草原动物区',-155,112,210,120,0);

 // Milu Deer Pasture (乌邦斯麋鹿苑) — South-East (+155, +112)
 plane(155,.075,112,210,115,'#86ac6b','grass',10);
 oval(195,.09,125,46,28,'#72b0b4','water',24,10);
 fence(k,155,112,208,112,'#b89b6a',22);
 boardwalk(k,65,50,240,50,4.6,.36,'#b5895b',true);
 for(const [dx,dz,sc,yw,st]of [[110,98,1.35,.5,true],[132,114,1.2,-.8,false],[152,92,1.4,1.2,true],[170,138,1.15,2.1,false],[124,136,1.3,.1,true]]){
  sculptedDeer(dx,.08,dz,sc,yw,st,'#b68452');
 }
 k.name('乌邦斯麋鹿苑',155,112,210,120,0);

 // Perimeter trees & arrival lamps
 for(let i=-5;i<=5;i++){
  if(Math.abs(i)>1)k.tree(i*62,-182+(i%2)*14,8.5,3.2);
  k.tree(i*62,192+(i%2)*12,8.2,3.1);
 }
 for(const sx of [-14,14])for(const sz of [-12,12])k.lampPost(sx,sz,5.4,0);
}

// ---------- 3. 大丰港海洋世界 (ocean: 700 x 333.333) ----------
function ocean(k){
 const w=700,d=333.333;
 k.deck(0,0,w,d,.05,'#b9d0c8','plaza',.22,12);
 fence(k,0,0,w-12,d-12,'#d7c799',26);
 // Wave-patterned central arrival promenade (clear at 0,0)
 plane(0,.075,0,92,54,'#d9e4e0','plaza',6);
 for(let i=-2;i<=2;i++)plane(i*14,.082,12,4,22,'#7bb2bf','base');
 plane(0,.078,-55,340,18,'#cddcd8','plaza',6);

 // Central Sculpted Breaching Whale & Wave Fountain Plaza at (0, -38)
 oval(0,.09,-38,17.5,17.5,'#57a8bc','water',36,6);
 ring(0,.55,-38,18.2,18.2,17.0,17.0,'#e8e4d8','plaza',0,TAU,36,4);
 k.circle(0,-38,18.1,1.2,0);
 // Sculpted curling translucent waves around the breaching whale
 for(let i=0;i<5;i++){
  const a=i*TAU/5+.3;
  const wx=Math.sin(a)*7.5,wz=-38+Math.cos(a)*7.5;
  beam([wx,.3,wz],[wx*.55,3.8,wz*.55+(-38)*.45],1.2,.45,'#72c7db','fine',6);
 }
 // Sculpted breaching blue-and-ivory whale arching dynamically toward +Z
 const whalePts=[[0,1.2,-44.5],[0,5.2,-42.5],[0,8.8,-39.5],[0,10.2,-35.8],[0,8.2,-32.5],[0,5.2,-30.8]];
 const whaleR=[.55,1.25,2.2,2.45,1.85,1.05];
 for(let i=0;i<whalePts.length-1;i++){
  beam(whalePts[i],whalePts[i+1],whaleR[i],whaleR[i+1],i<3?'#23597a':'#2d6f96','solid',10);
 }
 // Belly ivory highlight & twin pectoral fins + tail flukes
 beam([0,4.8,-41.5],[0,8.4,-34.8],1.2,1.65,'#eaf2f5','fine',8);
 for(const s of [-1,1]){
  beam([s*1.6,7.6,-36.2],[s*5.2,5.6,-38.2],.7,.22,'#266184','fine',6);
  beam([0,1.4,-44.5],[s*3.6,2.8,-46.4],.5,.18,'#1e4e6c','fine',6);
 }
 // Sparkling water fountain jet arcs
 for(let i=0;i<8;i++){
  const a=i*TAU/8,r0=14.2,r1=6.5;
  for(let j=0;j<5;j++){
   const t0=j/5,t1=(j+1)/5;
   const p=t=>[Math.sin(a)*(r0+(r1-r0)*t),.55+Math.sin(t*PI)*4.6,-38+Math.cos(a)*(r0+(r1-r0)*t)];
   beam(p(t0),p(t1),.07,.06,'#dff8ff','litDecor',4);
  }
 }
 k.name('鲸跃海浪喷泉广场',0,-38,44,44,0);

 // Signature Sculptural Curved Wave-Roof Marine Science Museum (海洋科技馆) at (0, -106)
 k.solid(0,6.5,-108,144,13,56,'#d8e7eb','wall',5);
 // Sweeping blue glass curtain facade facing +Z
 face(0,6.4,-79.8,136,10.4,'#609cb2','screenGlass',0,18,2);
 for(let i=-8;i<=8;i++)box(i*8.2,6.5,-79.6,.35,12.8,.45,'#eef5f6','fine');
 // Tiered sculptural curved white ocean-wave roof ribs
 const ribs=19;
 for(let i=0;i<ribs;i++){
  const rx=-76+i*(152/(ribs-1));
  const crest=Math.sin((i/(ribs-1))*PI*2)*3.8+Math.sin((i/(ribs-1))*PI)*5.5;
  const hPeak=14.8+crest;
  // Curved roof rib from front overhang (-72) over peak (-104) to back (-142)
  const pts=[[rx,13.6,-72],[rx,hPeak,-94],[rx,hPeak+1.2,-112],[rx,13.2,-142]];
  for(let j=0;j<pts.length-1;j++)beam(pts[j],pts[j+1],.48,.48,'#f4f8f9','solid',6);
  if(i<ribs-1){
   const rx2=-76+(i+1)*(152/(ribs-1));
   const crest2=Math.sin(((i+1)/(ribs-1))*PI*2)*3.8+Math.sin(((i+1)/(ribs-1))*PI)*5.5;
   const hPeak2=14.8+crest2;
   const pts2=[[rx2,13.6,-72],[rx2,hPeak2,-94],[rx2,hPeak2+1.2,-112],[rx2,13.2,-142]];
   for(let j=0;j<pts.length-1;j++){
    quad([pts[j],pts2[j],pts2[j+1],pts[j+1]],j===1?'#eef6f8':'#d9eaef','solid');
   }
  }
 }
 // Wide welcoming museum entry steps & glowing title
 stair(k,0,-69,-78,.05,1.2,24,'#dce5e3','#4e7d8f');
 title(k,'大丰港海洋世界 · 海洋科技馆',0,-75,30,15.2,'#145c7a','#fff7dd');
 k.name('海洋科技馆',0,-106,156,74,0);

 // Circular Ocean Theater Dome (海洋剧场) — East (+155, -52)
 k.circle(155,-52,32,20,0);
 post(155,-52,.05,8.4,31.5,'#e2ecee','wall',24);
 // Colonade ring & aqua glass strip
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  post(155+Math.sin(a)*33.2,-52+Math.cos(a)*33.2,.05,8.8,.55,'#f4f7f8','solid',6);
 }
 ring(155,8.9,-52,34.8,34.8,29.5,29.5,'#d4e3e6','fine',0,TAU,24,4);
 dome(155,8.6,-52,31.5,14.5,31.5,'#ecf5f7','solid',20,7);
 // Sculptural teal shell rib accent on dome
 for(let i=0;i<10;i++){
  const a=i*TAU/10;
  for(let j=0;j<6;j++){
   const t0=j*PI*.5/6,t1=(j+1)*PI*.5/6;
   beam(
    [155+Math.sin(a)*Math.cos(t0)*31.8,8.6+Math.sin(t0)*14.8,-52+Math.cos(a)*Math.cos(t0)*31.8],
    [155+Math.sin(a)*Math.cos(t1)*31.8,8.6+Math.sin(t1)*14.8,-52+Math.cos(a)*Math.cos(t1)*31.8],
    .26,.22,'#2c88a1','fine',5
   );
  }
 }
 title(k,'海洋剧场',155,-16,14,6.4,'#186882','#fff6dc');
 k.name('海洋剧场',155,-52,72,72,0);

 // Underwater Tunnel Arch Entrance (海底隧道) — West (-145, -52)
 k.solid(-172,5.5,-52,36,11,54,'#3a7e94','wall',4);
 box(-172,11.3,-52,38,.7,56,'#e8f1f2','fine');
 // Dramatic glowing arched underwater tunnel ribs leading into aquarium
 for(let kIdx=0;kIdx<6;kIdx++){
  const tx=-112-kIdx*8.5;
  const segs=12;
  for(let j=0;j<segs;j++){
   const a0=PI*j/segs,a1=PI*(j+1)/segs;
   const p0=[tx,.05+Math.sin(a0)*9.5,-52+Math.cos(a0)*9.5];
   const p1=[tx,.05+Math.sin(a1)*9.5,-52+Math.cos(a1)*9.5];
   beam(p0,p1,.32,.32,kIdx%2===0?'#65c5dc':'#e8f5f7','litDecor',5);
   if(kIdx<5){
    const p2=[tx-8.5,.05+Math.sin(a1)*9.5,-52+Math.cos(a1)*9.5];
    const p3=[tx-8.5,.05+Math.sin(a0)*9.5,-52+Math.cos(a0)*9.5];
    quad([p0,p1,p2,p3],'#8fd6e6','clearPane');
   }
  }
 }
 title(k,'海底隧道水族馆',-110,-52,14,10.6,'#156680','#fff6dc');
 k.name('海底隧道 · 水族馆',-150,-52,90,64,0);

 // Visitor Service Pavilion & Seaside Palm/Pine Promenade on the south
 curtainHall(k,0,108,88,24,8.5,'#e8dec9','#6ca4b5','#2f6f82','#f4f1e6');
 k.name('游客中心 · 滨海大道',0,95,240,68,0);
 for(let i=-6;i<=6;i++){
  if(Math.abs(i)<=1)continue;
  k.tree(i*48,54+(i%2)*10,8.2,3.0);
  k.tree(i*48,-148+(i%2)*8,7.4,2.8);
 }
 for(let i=-4;i<=4;i++)if(i!==0)k.lampPost(i*32,26,6.2,0);
}

// ---------- 4. 上海知青纪念馆 (zhiqing: 430 x 136.434) ----------
function zhiqing(k){
 const w=430,d=136.434;
 k.deck(0,0,w,d,.05,'#a6be84','grass',.22,10);
 fence(k,0,0,w-10,d-10,'#9e7355',22);

 // Tree-Lined Nostalgic Avenue (east-west along z=+28) & Central Stele Plaza (clear at 0,0)
 plane(0,.076,28,w-24,14,'#cbc4b4','walk',4);
 plane(0,.08,-6,76,54,'#d2cbc0','plaza',4);

 // Red-Star Memorial Stele Plaza at (0, -19) — directly ahead of (0,0)
 box(0,.35,-19,14,.62,10,'#c4bdb1','plaza',3);
 k.solid(0,3.8,-19,3.2,6.6,1.4,'#8f3b32','granite',2);
 box(0,7.4,-19,3.7,.45,1.8,'#d7cdb9','fine');
 // Sculpted Crimson Five-Pointed Red Star crowning the memorial stele
 for(let i=0;i<5;i++){
  const a=i*TAU/5+PI*.5;
  beam([0,8.45,-19],[Math.cos(a)*1.15,8.45+Math.sin(a)*1.15,-19],.22,.05,'#cf2820','litDecor',5);
 }
 sign('上海知青纪念馆',0,4.6,-18.2,4.4,1.2,0,{bg:'#8e2820',fg:'#ffe89e'});
 k.name('知青纪念碑广场',0,-6,72,38,0);

 // Authentic 1960s Red-Brick Memorial Auditorium (知青大礼堂) at (0, -47)
 const aw=62,ad=24,ah=10.5;
 k.solid(0,ah*.5+.3,-47,aw,ah,ad,'#a84e3d','brick',3.2);
 box(0,.22,-47,aw+3,.44,ad+3,'#c5beb0','slate',4);
 gabledRoof(0,ah+.3,-47,aw,ad,5.6,'#9e4631','tile','#b05643','brick','x');
 // Stepped classic 1960s front gable pediment with white pilasters & arched windows
 box(0,ah+1.6,-34.8,20,4.4,1.1,'#a84e3d','brick',2.5);
 box(0,ah+3.9,-34.8,21.2,.45,1.4,'#eee6d4','fine');
 for(let i=0;i<5;i++){
  const a=i*TAU/5+PI*.5;
  beam([0,ah+2.0,-34.1],[Math.cos(a)*.95,ah+2.0+Math.sin(a)*.95,-34.1],.18,.04,'#d62a22','litDecor',5);
 }
 for(let i=-4;i<=4;i++){
  const px=i*6.8;
  box(px,ah*.5+.3,-34.85,.62,ah,.55,'#ede6d6','fine');
  if(i<4){
   const wx=px+3.4;
   // Tall vintage arched window recess
   box(wx,5.6,-34.9,2.8,4.6,.18,'#4f6d79','screenGlass');
   box(wx,8.05,-34.85,3.1,.32,.28,'#ede6d6','fine');
   box(wx,3.2,-34.85,3.1,.24,.28,'#ede6d6','fine');
  }
 }
 // Entrance portico & plaque
 box(0,4.2,-32.6,12,.55,4.2,'#eae2d1','fine');
 for(const sx of [-5.2,-2.2,2.2,5.2])post(sx,-30.8,.05,4.1,.24,'#ebe4d4','solid',6);
 title(k,'知青大礼堂',0,-31.8,14,5.4,'#8f2820','#ffeaa4');
 k.name('知青大礼堂',0,-47,68,32,0);

 // Symmetrical Brick Farm-Headquarters Courtyard Wings (场部旧址)
 for(const s of [-1,1]){
  const wx=s*96,wz=-32;
  k.solid(wx,3.4,wz,62,6.8,16,'#b35946','brick',3);
  gabledRoof(wx,6.8,wz,62,16,3.4,'#9e4833','tile','#b85e4a','brick','x');
  // White horizontal cornice & pilaster rhythm
  box(wx,6.75,wz,62.6,.35,16.6,'#ece5d6','fine');
  for(let i=-3;i<=3;i++){
   box(wx+i*8.6,3.4,wz+8.1,.45,6.8,.32,'#ece5d6','fine');
   if(i<3)box(wx+i*8.6+4.3,3.8,wz+8.08,3.2,2.4,.14,'#537380','screenGlass');
  }
  // Covered brick veranda facing the courtyard
  box(wx,3.4,wz+10.2,58,.32,4.4,'#9e4833','fine');
  for(let i=-3;i<=3;i++)post(wx+i*8.8,wz+12,.05,3.35,.2,'#ebe3d4','solid',6);
  // Connecting side brick wall with arched courtyard gateway
  k.solid(wx-s*42,1.6,wz+16,18,3.2,1.1,'#aa5442','brick',2.5);
  k.name(s<0?'上海农场场部旧址':'知青主题展馆',wx,wz,66,30,0);
 }

 // Iconic Vintage Cylindrical Brick Water Tower on the east (+158, -34)
 const tx=158,tz=-34;
 k.circle(tx,tz,4.2,24,0);
 // Tapered red-brick shaft
 for(let i=0;i<10;i++){
  const a=i*TAU/10,b=(i+1)*TAU/10;
  quad([
   [tx+Math.sin(a)*3.4,.05,tz+Math.cos(a)*3.4],
   [tx+Math.sin(b)*3.4,.05,tz+Math.cos(b)*3.4],
   [tx+Math.sin(b)*2.5,14.5,tz+Math.cos(b)*2.5],
   [tx+Math.sin(a)*2.5,14.5,tz+Math.cos(a)*2.5]
  ],'#a44b3a','brick');
 }
 // Corbeled brick collar + cantilevered cylindrical tank drum + conical terracotta roof
 post(tx,tz,14.2,1.1,3.2,'#c7b89f','fine',10);
 post(tx,tz,15.3,4.8,3.7,'#ad5240','brick',12);
 dome(tx,20.0,tz,4.1,2.9,4.1,'#964330','tile',12,4);
 post(tx,tz,22.8,2.2,.07,'#3d454a','fine',5);
 k.name('老水塔 · 农场旧址',tx,tz,24,24,0);

 // West nostalgic brick barn & vintage farm yard (-162, -32)
 cottage(k,-162,-32,34,16,6.4,'#b25b48','#964532','#eae1cf',null,'x');
 k.name('知青影视基地外部',-162,-32,44,32,0);

 // Nostalgic Tree-Lined Avenue trees, benches & vintage lamps
 for(let i=-7;i<=7;i++){
  const ax=i*26;
  if(Math.abs(ax)>16)k.tree(ax,16,8.2+(i%2),3.0);
  k.tree(ax,42,8.6+((i+1)%2),3.1);
  if(i%2===0){
   k.lampPost(ax,21.5,5.6,0);
   if(Math.abs(ax)>14)k.seat(ax,35.5,PI,.07);
  }
 }
}

// ---------- 5. 中华麋鹿园 (milu: 5200 x 5130.769) ----------
function milu(k){
 const w=5200,d=5130.7692308;
 k.deck(0,0,w,d,.02,'#82a56b','grass',.2,28);
 fence(k,0,0,w-18,d-18,'#bca77b',140);

 // Clear Arrival Welcome Plaza around (0, 0)
 plane(0,.065,0,76,60,'#d7ceb9','plaza',6);
 plane(0,.07,-26,22,52,'#cfc5af','walk',4);

 // Iconic Giant Sculpted Milu Antler Gateway Arch (中华麋鹿园巨型鹿角牌楼) at (0, -32)
 const gw=22,gh=9.5;
 for(const s of [-1,1]){
  const px=s*(gw*.5+2.4);
  k.solid(px,gh*.5,-32,4.4,gh,4.8,'#c8b594','wall',3);
  box(px,.55,-32,5.6,1.1,6.0,'#8d887a','slate',3);
  // Giant soaring sculptural branching Milu antlers sweeping outward & skyward!
  const b0=[px,gh-.4,-32];
  const b1=[px+s*4.2,gh+4.8,-32];
  const b2=[px+s*11.5,gh+9.8,-32];
  const b3=[px+s*16.2,gh+13.8,-32];
  beam(b0,b1,1.05,.82,'#dfd2b5','solid',8);
  beam(b1,b2,.82,.56,'#e4d8bd','solid',8);
  beam(b2,b3,.54,.22,'#ebe1c9','solid',7);
  // Sweeping inner brow tines curving across the arch
  beam(b1,[s*6.2,gh+7.4,-32],.55,.26,'#e5d9be','solid',6);
  beam(b2,[px+s*7.4,gh+13.2,-32],.44,.2,'#ece2ca','solid',6);
  beam(b2,[px+s*14.6,gh+7.6,-32],.4,.18,'#e5d9be','solid',6);
 }
 // Curved timber-and-stone arch span & golden title
 box(0,gh-.6,-32,gw+5.2,2.2,3.4,'#8f5d38','solid');
 box(0,gh+.75,-32,gw+7.4,.65,4.4,'#475259','fine');
 title(k,'中华麋鹿园',0,-32,20,gh-.55,'#1d5948','#ffefa8');
 k.name('中华麋鹿园 · 鹿角牌楼',0,-20,76,46,0);

 // Visitor Cultural Hall (麋鹿文化馆) on the west of arrival court (-94, -14)
 curtainHall(k,-94,-14,58,28,9.2,'#d8cbb4','#67999c','#4c5957','#ede5d6');
 hip(-94,10.2,-14,61,31,4.6,'#4d595a','tile');
 title(k,'麋鹿文化馆',-94,3,14,5.4,'#225e4c','#fff4d4');
 k.name('麋鹿文化馆',-94,-14,72,44,0);

 // Lotus & Reed Wetland Ponds surrounding the central boardwalk & tower
 for(const [px,pz,rx,rz]of [
  [-62,-112,56,42],[64,-114,58,44],[0,-152,115,66],[-135,-175,78,52],[142,-172,82,54]
 ]){
  oval(px,.07,pz,rx,rz,'#63a6a8','water',32,12);
 }
 // Floating lotus pads & pink blooms on near ponds
 for(let i=0;i<22;i++){
  const a=i*2.399,r=14+(i%5)*7.5;
  const lx=(i%2===0?-58:60)+Math.cos(a)*r,lz=-108+Math.sin(a)*(r*.65);
  oval(lx,.095,lz,1.6,1.6,'#598e4e','base',8);
  if(i%3===0)box(lx,.24,lz,.55,.32,.55,'#f39cb4','fine');
 }

 // Winding Elevated Wetland Timber Boardwalks over the lotus/reed ponds
 boardwalk(k,0,-44,0,-128,6.2,.34,'#b6895b',true);
 boardwalk(k,-2,-86,-105,-86,4.2,.34,'#b6895b',true);
 boardwalk(k,2,-86,108,-86,4.2,.34,'#b6895b',true);
 boardwalk(k,-105,-86,-105,-168,4.2,.34,'#b6895b',true);
 boardwalk(k,108,-86,108,-168,4.2,.34,'#b6895b',true);
 boardwalk(k,-105,-168,108,-168,4.4,.34,'#b6895b',true);
 k.name('湿地九曲木栈道',0,-95,220,76,0);

 // Multi-Story Octagonal Wooden 望鹿楼 (Deer-Watching Observation Tower) at (0, -148)
 oval(0,.22,-148,22,20,'#88ab6e','grass',24,6);
 k.deck(0,-148,28,26,.28,'#d2c8b4','plaza',.24,5);
 octPavilion(k,0,-148,9.8,5.8,.58,'#455159','#963b2d',3);
 title(k,'望鹿楼',0,-132,10,5.2,'#6b3222','#ffefa8');
 k.name('望鹿楼 · 观鹿塔',0,-148,40,40,0);

 // Stylized Sculptural Milu Deer Herds grazing on wetland meadow islands
 const herds=[
  [-58,-64,1.3,.4,true],[-46,-58,1.15,-.5,false],[-70,-56,1.25,1.1,true],
  [62,-62,1.35,-1.2,true],[76,-54,1.2,.2,false],[48,-52,1.1,2.4,false],
  [-86,-208,1.4,.6,true],[-72,-216,1.2,-.3,false],[-98,-218,1.3,1.8,true],
  [88,-210,1.38,-1.5,true],[104,-204,1.22,.8,false],[74,-222,1.25,2.2,true],
  [124,-34,1.32,-.7,true],[136,-22,1.15,.9,false]
 ];
 for(const [dx,dz,sc,yw,st]of herds)sculptedDeer(dx,.07,dz,sc,yw,st,'#ba8752');

 // Wetland trees around the core sanctuary
 for(let i=-4;i<=4;i++){
  if(Math.abs(i)>1)k.tree(i*58,48+(i%2)*14,9.2,3.4);
  k.tree(i*64,-248+(i%2)*18,9.5,3.5);
 }
 // Broad outer UNESCO wetland lagoons & wooded hammocks for high-altitude jetpack vistas
 for(const [x,z,rx,rz]of [
  [-1150,-900,740,240],[-380,820,880,260],[980,-460,660,210],[1220,1040,560,240],[-1300,620,620,240]
 ]){
  oval(x,.06,z,rx,rz,'#6eaeb0','water',36,24);
 }
 for(let i=0;i<24;i++){
  const x=-w*.42+(i%6)*w*.165,z=-d*.40+Math.floor(i/6)*d*.26;
  if(Math.hypot(x,z)<320)continue;
  k.tree(x,z,11+(i%4),4.2);
 }
}

// ---------- 6. 希望的田野 (hope: 974.7 x 974.7) ----------
function hope(k){
 const w=974.7,d=974.7;
 k.deck(0,0,w,d,.04,'#97b97e','grass',.2,18);
 fence(k,0,0,w-18,d-18,'#b79b69',36);

 // Clear Central Garden Plaza around (0, 0) & main axes
 plane(0,.075,0,58,48,'#ddd3be','walk',5);
 plane(0,.072,-32,16,84,'#d8ceb8','walk',4);
 plane(0,.072,0,460,12,'#d8ceb8','walk',4);
 plane(0,.072,110,14,220,'#d8ceb8','walk',4);

 // Iconic Pitched Glass Botanical Conservatory Greenhouse (植物园玻璃温室) at (0, -78)
 const gw=76,gd=34,gh=11.5;
 // Stone conservatory base plinth & glass envelope
 k.solid(0,1.1,-78,gw+2,2.2,gd+2,'#cfc8b8','plaza',4);
 k.solid(0,2.2+gh*.42,-78,gw-2,gh*.84,gd-2,'#93c1c8','clearPane');
 // Pitched steel-and-glass gable roof nave + dramatic higher central crystal lantern
 gabledRoof(0,2.2+gh*.82,-78,gw,gd,6.2,'#a4d1d9','clearPane','#a4d1d9','clearPane','x');
 // Central tall glazed gable transept projecting forward toward (0,0)
 k.solid(0,2.2+gh*.52,-68,26,gh*1.04,36,'#8abac4','clearPane');
 gabledRoof(0,2.2+gh*1.04,-68,26.4,36.4,6.4,'#b0dbe3','clearPane','#b0dbe3','clearPane','z');
 // Crisp white steel greenhouse mullions & arched trusses
 for(let i=-6;i<=6;i++){
  const gx=i*6.2;
  post(gx,-60.8,2.1,gh*.85,.18,'#f0f5f4','fine',5);
  post(gx,-95.2,2.1,gh*.85,.18,'#f0f5f4','fine',5);
  beam([gx,2.2+gh*.82,-60.8],[gx,2.2+gh*.82+6.2,-78],.16,.16,'#eef4f3','fine',5);
  beam([gx,2.2+gh*.82,-95.2],[gx,2.2+gh*.82+6.2,-78],.16,.16,'#eef4f3','fine',5);
 }
 // Lush indoor tropical palms visible inside the glass conservatory!
 for(const [tx,tz]of [[-22,-78],[0,-78],[22,-78],[-11,-74],[11,-82]]){
  post(tx,tz,2.1,7.5,.28,'#6a523c','bark',5);
  dome(tx,9.6,tz,4.2,2.8,4.2,'#5e9653','hedge',8,4,-PI*.2,PI*.5);
 }
 title(k,'希望的田野 · 植物园温室',0,-46,24,6.2,'#286d54','#fff5d6');
 k.name('植物园玻璃温室',0,-78,84,48,0);

 // Vivid Multicolored Geometric Flower-Field Strips (lavender, marigold, rose, tulip)
 const flowerPal=['#8d68bf','#e8a328','#d95b7e','#cb3e4a','#efd046','#b96ac9','#e87938','#7cb874'];
 for(const side of [-1,1]){
  for(let r=0;r<12;r++){
   const fx=side*(66+r*19);
   const colN=flowerPal[(r+(side>0?2:0))%flowerPal.length];
   const colS=flowerPal[(r+4+(side>0?1:0))%flowerPal.length];
   // North flower strips
   plane(fx,.085,-145,13,180,colN,'base');
   // South flower strips
   plane(fx,.085,125,13,165,colS,'base');
   // Low raised floral hedge accents along near edges
   box(fx,.36,-58,12.2,.56,4.2,colN,'hedge',2);
   box(fx,.36,44,12.2,.56,4.2,colS,'hedge',2);
  }
 }
 k.name('七彩花田景观带',-170,-140,210,190,0);
 k.name('七彩花田景观带',170,-140,210,190,0);

 // Wooden Waterwheel Canal on the west-south (-115, +35)
 plane(-115,.08,35,20,175,'#64a8b3','water',12);
 footbridge(k,-130,35,-100,35,4.8,1.5,.08,'#b58758','#7c5331');
 // Timber Mill Shelter & 7.5m Spoked Wooden Waterwheel beside the canal
 cottage(k,-94,16,14,12,5.2,'#dfd2ba','#9d5238','#f3ecdd',null,'z');
 const wx=-102.5,wy=3.8,wz=16,wr=3.6;
 beam([wx-1.6,wy,wz],[wx+1.6,wy,wz],.28,.28,'#5b3f28','solid',7);
 for(let i=0;i<10;i++){
  const a=i*TAU/10,b=(i+1)*TAU/10;
  const p0=[wx,wy+Math.sin(a)*wr,wz+Math.cos(a)*wr];
  const p1=[wx,wy+Math.sin(b)*wr,wz+Math.cos(b)*wr];
  beam([wx,wy,wz],p0,.1,.09,'#7e5634','fine',5);
  beam(p0,p1,.16,.16,'#6e492b','fine',5);
  box(p0[0],p0[1],p0[2],1.4,.18,.65,'#a67b4d','fine');
 }
 k.name('水车溪渠 · 农耕文化区',-112,26,56,140,0);

 // Timber Agro-Cultural Pavilions & Pergolas
 for(const [px,pz]of [[-132,-242],[132,-242],[118,52]]){
  octPavilion(k,px,pz,5.8,4.2,.48,'#8c5634','#6e4528',1);
 }
 pergola(k,64,28,36,4.8,3.6,'x','#8b5b36');
 pergola(k,-64,-24,32,4.8,3.6,'x','#8b5b36');

 // Shaded Orchard Paths around outer garden
 for(let i=-6;i<=6;i++){
  k.tree(i*56,245+(i%2)*16,8.2,3.1);
  if(Math.abs(i)>1)k.tree(i*56,-275+(i%2)*16,8.4,3.2);
 }
 for(const sx of [-16,16])for(const sz of [-16,16])k.lampPost(sx,sz,5.4,0);
}

// ---------- 7. 黄海野鹿荡 (wild: 2828.4 x 707.1) ----------
function wild(k){
 const w=2828.4,d=707.1;
 k.deck(0,0,w,d,.02,'#6f9668','grass',.16,28);
 fence(k,0,0,w-24,d-24,'#9e8f68',80);

 // Sweeping Tidal Wetland Channels & Pools
 for(const [px,pz,rx,rz]of [
  [-240,-95,180,92],[230,-88,185,95],[0,-112,138,76],
  [-820,25,460,165],[840,-20,440,160],[-110,128,155,68],[155,134,148,65]
 ]){
  oval(px,.065,pz,rx,rz,'#5c999c','water',36,16);
 }

 // Authentic Crimson Suaeda salsa (盐蒿红滩) Salt-Marsh Patches along tidal flats
 const redMarsh=['#9c2c33','#b83b3e','#7e222b','#c24c42','#8d2830'];
 for(const [mx,mz,rx,rz,ci]of [
  [-92,-48,46,24,0],[96,-52,52,26,1],[-165,-145,78,34,2],[168,-150,82,36,3],
  [-48,-178,56,22,1],[52,-182,58,24,0],[-285,-32,96,42,4],[298,-26,92,40,1],
  [-72,72,44,20,3],[82,76,48,22,0],[-380,95,125,48,2],[410,88,120,46,4]
 ]){
  oval(mx,.078,mz,rx,rz,redMarsh[ci],'base',24);
 }
 k.name('盐蒿红滩 · 滨海湿地',-95,-52,120,75,0);

 // Clear Timber Arrival Deck at (0, 0) (walkable at y=0.22)
 k.deck(0,0,38,30,.22,'#b58b5f','deckTimber',.24,4);
 title(k,'黄海野鹿荡 · 暗夜星空保护地',0,-18,22,4.4,'#1e4254','#f7e7ba');

 // Sweeping Elevated Wooden Bird-Watching Boardwalks radiating across tidal marshes
 boardwalk(k,0,-15,0,-78,5.2,.34,'#b4885a',true);
 boardwalk(k,-18,-6,-165,-68,4.0,.34,'#b4885a',true);
 boardwalk(k,18,-6,158,-68,4.0,.34,'#b4885a',true);
 boardwalk(k,-24,-104,-140,-104,3.8,.34,'#b4885a',true);
 boardwalk(k,24,-104,64,-104,4.2,.34,'#b4885a',true);

 // Dedicated Dark-Sky Circular Stargazing Platform (暗夜星空观星台) at (0, -104)
 oval(0,.34,-104,25,25,'#57636c','slate',36,5);
 k.deck(0,-104,42,42,.34,'#57636c','slate',.28,5);
 // Celestial compass rings inlaid on the stargazing deck
 ring(0,.37,-104,22.5,22.5,21.6,21.6,'#d8c28c','base',0,TAU,36,4);
 ring(0,.37,-104,13.5,13.5,12.8,12.8,'#c8b37e','base',0,TAU,32,4);
 ring(0,.37,-104,5.5,5.5,4.9,4.9,'#e4cf98','base',0,TAU,24,3);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  strip(Math.sin(a)*5.5,-104+Math.cos(a)*5.5,Math.sin(a)*22,-104+Math.cos(a)*22,.32,'#d4be86','base',.375);
  // Low unlit dark-sky timber benches along the outer rim (skipping boardwalk openings)
  if(i%2===1)k.seat(Math.sin(a)*19.5,-104+Math.cos(a)*19.5,a+PI,.35);
 }
 k.name('暗夜星空观星台',0,-104,52,52,0);

 // Geodesic-Style Observatory Dome (星空观测穹顶) at (+76, -104)
 k.circle(76,-104,9.8,16,0);
 oval(76,.35,-104,13.5,13.5,'#c8c4b6','plaza',24,4);
 post(76,-104,.35,5.8,9.2,'#e8e6de','wall',18);
 // Faceted Geodesic Observatory Hemisphere Dome with slit shutter
 dome(76,6.1,-104,9.4,8.6,9.4,'#f2f4f5','solid',16,6);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  for(let j=0;j<5;j++){
   const t0=j*PI*.5/5,t1=(j+1)*PI*.5/5;
   beam(
    [76+Math.sin(a)*Math.cos(t0)*9.55,6.1+Math.sin(t0)*8.75,-104+Math.cos(a)*Math.cos(t0)*9.55],
    [76+Math.sin(a)*Math.cos(t1)*9.55,6.1+Math.sin(t1)*8.75,-104+Math.cos(a)*Math.cos(t1)*9.55],
    .11,.11,'#6d7e8a','fine',4
   );
  }
 }
 // Dark vertical telescope slit shutter curving over the dome
 for(let j=0;j<5;j++){
  const t0=j*PI*.5/5,t1=(j+1)*PI*.5/5;
  beam([76,6.1+Math.sin(t0)*8.85,-104+Math.cos(t0)*9.65],[76,6.1+Math.sin(t1)*8.85,-104+Math.cos(t1)*9.65],.85,.72,'#26343f','fine',5);
 }
 title(k,'星空观测台',76,-91,10,4.2,'#1e3b52','#f5e6ba');
 k.name('星空观测穹顶',76,-104,28,28,0);

 // Reed-Fringed Timber Bird Hides (观鸟屋) overlooking the marshes
 for(const [hx,hz,rot]of [[-168,-72,0],[162,-70,0],[-142,-106,0]]){
  k.solid(hx,2.2,hz,11,3.8,6.5,'#7f5c3c','deckTimber',3);
  // Horizontal viewing slit window
  box(hx,2.6,hz-3.32,8.4,.75,.14,'#253034','fine');
  gabledRoof(hx,4.1,hz,11.6,7.2,1.9,'#5c432c','deckTimber','#7f5c3c','solid','x');
  // Golden marsh reed clumps around each bird hide
  for(let r=0;r<10;r++){
   const a=r*TAU/10,rx=hx+Math.cos(a)*8.2,rz=hz+Math.sin(a)*5.6;
   post(rx,rz,.04,1.9+(r%3)*.45,.18,'#bfa868','fine',4);
  }
 }
 k.name('滨海湿地观鸟屋',-160,-82,56,56,0);

 // Wild Sculpted Milu Deer Herds on the tidal flats
 for(const [dx,dz,sc,yw,st]of [
  [-62,-142,1.35,.5,true],[-48,-150,1.2,-.7,false],[-78,-152,1.3,1.4,true],
  [128,-148,1.38,-1.1,true],[144,-142,1.22,.3,false],[-195,-128,1.32,2.0,true]
 ]){
  sculptedDeer(dx,.07,dz,sc,yw,st,'#b08252');
 }

 // Sparse coastal wetland trees & salt-marsh groves
 for(let i=0;i<22;i++){
  const x=-w*.44+(i%11)*w*.088,z=(i<11?-245:230)+(i%3)*18;
  k.tree(x,z,8+(i%3),3.2);
 }
}

// ---------- 8. 梦幻迷宫 (dream: 748.3 x 748.3) ----------
function dream(k){
 const w=748.3;
 k.deck(0,0,w,w,.04,'#81aa6e','grass',.2,20);
 fence(k,0,0,w-18,w-18,'#b89a6b',32);

 // Clear Fairytale Welcome Square at (0, 0)
 plane(0,.078,0,58,48,'#e0d7c3','plaza',5);
 plane(0,.08,-38,16,38,'#dbd0b8','walk',4);
 gatewayArch(k,0,-26,16,7.6,3.0,3.0,'#ebd9b6','#c4573e','梦幻迷宫','#226853');

 // REAL Walkable Multi-Ring Manicured Hedge Maze centered at (0, -124)
 const mx=0,mz=-124;
 plane(mx,.076,mz,148,148,'#d6ccb4','walk',5);
 // Helper to build a square-ring hedge wall with an open walkable doorway on one side!
 function hedgeRing(half,openSide,h=2.7,thick=2.0,gap=8.4){
  const span=half*2+thick;
  const sides=[
   ['s',mx,mz+half,span,thick,true],
   ['n',mx,mz-half,span,thick,true],
   ['w',mx-half,mz,thick,span,false],
   ['e',mx+half,mz,thick,span,false]
  ];
  for(const [id,cx,cz,bw,bd,horiz]of sides){
   if(id===openSide){
    const segLen=((horiz?bw:bd)-gap)*.5;
    for(const s of [-1,1]){
     const off=s*(gap*.5+segLen*.5);
     if(horiz)k.solid(cx+off,h*.5+.04,cz,segLen,h,bd,'#427744','hedge',3);
     else k.solid(cx,h*.5+.04,cz+off,bw,h,segLen,'#427744','hedge',3);
    }
    // Decorative topiary arch framing each ring's doorway
    if(horiz)box(cx,h+.55,cz,gap+1.4,.9,thick+.3,'#38683a','hedge',2);
    else box(cx,h+.55,cz,thick+.3,.9,gap+1.4,'#38683a','hedge',2);
   }else{
    k.solid(cx,h*.5+.04,cz,bw,h,bd,'#427744','hedge',3);
   }
  }
 }
 // 4 Concentric Solvable Rings: Enter South -> East -> North -> West -> Central Tower!
 hedgeRing(68,'s',2.8,2.2,9.2);
 hedgeRing(52,'e',2.7,2.0,8.6);
 hedgeRing(36,'n',2.6,2.0,8.4);
 hedgeRing(21,'w',2.5,1.8,8.0);
 // Strategic corridor baffles (100% solvable winding path: S -> E -> N -> W -> Center Tower!)
 k.solid(mx-24,1.35,mz+60,2.0,2.7,14,'#3d6f3f','hedge',3);
 k.solid(mx+44,1.35,mz+22,14,2.7,2.0,'#3d6f3f','hedge',3);
 k.solid(mx+18,1.35,mz-28.5,2.0,2.6,13,'#3d6f3f','hedge',3);
 k.name('大型植物迷宫',mx,mz,148,148,0);

 // Central Elevated Circular Observation Tower / Pavilion at (0, -124)
 oval(mx,.16,mz,15,15,'#dcd3c0','plaza',24,4);
 // Raised circular viewing platform at y = 4.6m + walkable stair on the west side
 post(mx,mz,.05,4.6,8.2,'#d4c7b0','wall',16);
 k.circle(mx,mz,8.0,4.5,0);
 oval(mx,4.62,mz,9.4,9.4,'#c29868','deckTimber',20,3);
 k.deck(mx,mz,13.6,13.6,4.6,'#c29868','deckTimber',.24,3);
 // Walkable stair climbing from maze center floor (west approach) up to observation deck
 stair(k,mx-10.2,mz+12,mz+1.2,.08,4.6,3.4,'#d7cdb9','#8c5d39');
 k.deck(mx-8.6,mz,4.6,4.4,4.6,'#c29868','deckTimber',.2,3);
 // Viewing pavilion columns & fairytale conical spire roof overlooking the whole maze!
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  const px=mx+Math.sin(a)*8.2,pz=mz+Math.cos(a)*8.2;
  post(px,pz,4.6,4.4,.22,'#efe6d5','solid',6);
  const b=(i+1)*TAU/8;
  const qx=mx+Math.sin(b)*8.2,qz=mz+Math.cos(b)*8.2;
  // Leave west entry open for stairs
  if(Math.sin((a+b)*.5)>-.82)beam([px,5.65,pz],[qx,5.65,qz],.065,.065,'#8e5e38','fine',5);
 }
 dome(mx,8.9,mz,9.6,5.8,9.6,'#c7543c','tile',12,5);
 post(mx,mz,14.5,2.2,.1,'#e6be58','fine',6);
 k.name('迷宫中心观景塔',mx,mz,26,26,4.6);

 // Colorful Floral Parterres flanking the welcome square
 const parCols=['#e2587c','#f2be38','#9568c7','#ef7b45'];
 for(const side of [-1,1]){
  const px=side*118,pz=-18;
  plane(px,.078,pz,72,56,'#dbd2be','walk',5);
  for(let r=0;r<2;r++)for(let c=0;c<2;c++){
   const bx=px+(c-.5)*30,bz=pz+(r-.5)*22;
   plane(bx,.095,bz,22,15,parCols[(r*2+c+(side>0?1:0))%4],'base');
   box(bx,.34,bz,16,.48,9,parCols[(r*2+c+2)%4],'hedge',2);
  }
 }
 k.name('梦幻花园',-118,-18,76,62,0);
 k.name('梦幻花园',118,-18,76,62,0);

 // Fairytale Timber Cottages & Decorative Windmills
 cottage(k,-132,-104,24,14,6.4,'#f0e4ce','#c9543e','#fff6e6','#2f867a','x');
 cottage(k,132,-104,24,14,6.4,'#ebd8c3','#4d6c82','#fff6e6','#d68a38','x');
 cottage(k,-112,68,26,15,6.6,'#e8e0cf','#b3503b','#fff5e2','#c94a5a','x');
 cottage(k,112,68,26,15,6.6,'#ece3d2','#547560','#fff5e2','#3c7996','x');
 windmill(k,-168,-48,18,3.8,PI*.25,'#eadcc4','#c2503a');
 windmill(k,168,-48,18,3.8,-PI*.25,'#eadcc4','#3c6a7d');

 // Twin south reflection ponds & park trees
 oval(-190,.08,145,62,38,'#68a8ad','water',28,12);
 oval(190,.08,145,62,38,'#68a8ad','water',28,12);
 for(let i=-5;i<=5;i++){
  if(Math.abs(i)>1)k.tree(i*58,125+(i%2)*18,8.5,3.2);
  k.tree(i*58,-245+(i%2)*18,8.5,3.2);
 }
}

// ---------- 9. 中华水浒园 (water-margin: 560 x 250) ----------
function waterMargin(k){
 const w=560,d=250;
 k.deck(0,0,w,d,.04,'#96b67f','grass',.2,12);
 fence(k,0,0,w-12,d-12,'#8d887e',24);

 // Clear Ancient Stone Entry Courtyard at (0, 0)
 plane(0,.076,0,52,26,'#c8c4b8','slate',4);
 // East-West Moat Canal at z = -22
 plane(0,.08,-22,w-24,15,'#5e9fa6','water',12);
 // Graceful Song-Dynasty Stone-Arch Bridge spanning the moat directly ahead of (0,0)
 footbridge(k,0,-12,0,-32,8.4,1.45,.07,'#d4cec2','#b8b2a5',true);

 // Authentic Song-Dynasty Grey-Brick Fortress Gate & Crenelated Ramparts at z = -44
 const rampH=7.4,gateGap=9.2;
 // Ramparts stretching east & west from the vaulted gate opening
 for(const s of [-1,1]){
  const rw=132,rx=s*(gateGap*.5+rw*.5);
  k.solid(rx,rampH*.5,-44,rw,rampH,7.6,'#7d8386','slate',4);
  // Crenelated merlons (垛口) along the top of the Song rampart
  for(let m=0;m<18;m++){
   const mx=s*(gateGap*.5+3.5+m*7.1);
   box(mx,rampH+.65,-40.5,3.6,1.3,1.1,'#6d7478','slate',2);
  }
  // Flanking corner watch-bastions
  k.solid(s*142,rampH*.5+1,-44,14,rampH+2,14,'#757c80','slate',4);
  pagodaRoof(s*142,rampH+2,-44,13,13,3.8,'#42494f','tile');
 }
 // Vaulted Gate Arch overhead bridge + Double-Eave Song Gatehouse Watchtower
 box(0,rampH-1.2,-44,gateGap+4,2.4,8.2,'#7b8185','slate',3);
 box(0,rampH+2.6,-44,24,5.2,9.8,'#9d352a','wall',3);
 for(let i=-3;i<=3;i++)post(i*3.4,-39.0,rampH,5.2,.24,'#a83226','solid',6);
 pagodaRoof(0,rampH+5.2,-44,26,11.6,3.4,'#424a52','tile');
 box(0,rampH+8.8,-44,16,3.2,7.2,'#9c3429','wall',3);
 pagodaRoof(0,rampH+10.4,-44,18,8.8,3.2,'#3c444c','tile');
 title(k,'中华水浒园',0,-39.6,14,rampH+2.4,'#7c221b','#ffe89b');
 k.name('水浒城门 · 城墙',0,-44,180,22,0);

 // Courtyard Flagstone Plaza & Grand 忠义堂 (Hall of Loyalty & Righteousness) at (0, -88)
 plane(0,.076,-78,136,54,'#cbc6b9','slate',4);
 k.deck(0,-88,50,24,1.2,'#d4cec1','plaza',.3,4);
 stair(k,0,-70,-76,.07,1.2,10,'#d4cec1','#8c5f3a');
 // Vermilion-pillared main hall with upturned double-eave Song roof
 k.solid(0,6.4,-90,42,10.4,18,'#9e3428','wall',3);
 for(let i=-4;i<=4;i++)post(i*4.8,-80.2,1.2,6.4,.32,'#a63024','solid',7);
 pagodaRoof(0,7.8,-90,46,22,3.4,'#3f4850','tile');
 box(0,11.6,-90,32,3.4,13,'#983328','wall',3);
 pagodaRoof(0,13.4,-90,35,16,4.2,'#39424a','tile');
 title(k,'忠 义 堂',0,-80,12,7.8,'#7b201a','#ffea9d');
 k.name('忠义堂',0,-88,58,34,1.2);

 // Red-Pillared Covered Corridors (连廊) enclosing the inner courtyard
 for(const s of [-1,1]){
  const cx=s*58;
  for(let z=-56;z>=-96;z-=8){
   post(cx-2.4,z,.05,4.2,.18,'#a33428','solid',6);
   post(cx+2.4,z,.05,4.2,.18,'#a33428','solid',6);
  }
  gabledRoof(cx,4.25,-76,5.8,44,1.6,'#444d54','tile','#a33428','solid','z');
 }

 // Twin Riverside 施耐庵文化亭台 beside Lotus Ponds (west & east)
 for(const s of [-1,1]){
  const px=s*126,pz=24;
  oval(px,.08,pz,42,32,'#62a4aa','water',28,10);
  octPavilion(k,px,pz,6.2,4.4,.55,'#434c54','#9e3327',1);
  boardwalk(k,s*82,24,s*118,24,3.6,.34,'#a87e52',true);
  k.name('施耐庵文化亭台',px,pz,64,56,0);
 }

 // Red-Lantern Ancient Commercial Street (水浒古街) along z = +56
 plane(0,.078,56,280,16,'#c5c0b4','slate',4);
 for(let i=-3;i<=3;i++){
  if(i===0)continue;
  const sx=i*36;
  // South & north ancient Song shopfronts
  cottage(k,sx,76,28,14,6.4,'#d9d2c3','#454e56','#7a766d','#9e3428','x');
  if(Math.abs(i)>=2){
   cottage(k,sx,36,24,12,5.8,'#d6cfc0','#454e56','#7a766d','#8c3b2b','x');
  }
  lanternString(sx-12,67,sx+12,67,5.2,4);
 }
 lanternString(-34,48,34,48,5.8,8);
 k.name('水浒古街 · 施耐庵文化区',0,56,220,42,0);

 // Classical weeping willows & park trees
 for(let i=-4;i<=4;i++){
  if(Math.abs(i)>0)k.tree(i*58,102,8.0,3.1);
  if(Math.abs(i)>=2)k.tree(i*56,-98,8.2,3.1);
 }
}

// ---------- 10. 日月湖 (daymoon: 1400 x 857.143) ----------
function daymoon(k){
 const w=1400,d=857.1428571;
 k.deck(0,0,w,d,.03,'#9fc084','grass',.2,18);
 fence(k,0,0,w-18,d-18,'#b9a776',48);

 // Signature Sun Lake (circular north-west) + Moon Lake (crescent south-east) + Central Channel
 oval(-225,.07,-145,255,205,'#64aebd','water',48,16);
 oval(0,.07,-64,135,52,'#64aebd','water',32,12);
 oval(235,.07,95,285,205,'#64aebd','water',48,16);
 // Landscaped peninsula carving the eastern side of Moon Lake into a graceful crescent silhouette!
 oval(345,.15,175,155,112,'#96ba7c','grass',32,12);
 k.name('日湖水域',-225,-145,260,210,0);
 k.name('月湖水域',195,75,240,190,0);

 // Clear Lakeside Arrival Promenade Plaza at (0, 0)
 plane(0,.08,6,74,46,'#ded8cb','plaza',5);
 title(k,'日 月 湖',0,-16,14,4.8,'#1b6273','#fff5d6');

 // Graceful White Cable-Stayed / Arched Pedestrian Bridge straight ahead from (0, -24) to (0, -104)
 footbridge(k,0,-24,0,-104,7.6,2.8,.08,'#e6e8e6','#cfd8dc',true);
 // Twin soaring sculptural curved white pylons & fanned steel stay cables!
 for(const pyZ of [-48,-80]){
  for(const s of [-1,1]){
   // Lean gracefully inward toward the crown
   beam([s*5.2,.05,pyZ],[s*3.4,13.5,pyZ],.72,.52,'#f2f6f7','solid',8);
   beam([s*3.4,13.5,pyZ],[s*.6,26.5,pyZ],.52,.32,'#f5f8f9','solid',8);
  }
  beam([-3.2,14.2,pyZ],[3.2,14.2,pyZ],.38,.38,'#dce6ea','fine',6);
  // Fanned cable stays descending from pylon masthead to bridge deck edges
  for(const dz of [-18,-12,-6,6,12,18]){
   const tz=pyZ+dz;
   if(tz<-102||tz>-26)continue;
   const dy=.08+Math.sin(((tz+104)/80)*PI)*2.8;
   for(const s of [-1,1]){
    beam([s*.9,24.8-Math.abs(dz)*.22,pyZ],[s*3.75,dy+.4,tz],.065,.065,'#eaf2f5','fine',4);
   }
  }
 }
 k.name('日月湖白帆斜拉人行桥',0,-64,26,84,2.0);

 // Central Landscaped Island at (0, -142) with Tiered Fountain & Lakeside Pavilion
 oval(0,.16,-142,56,42,'#8cb372','grass',32,8);
 k.deck(0,-142,76,56,.18,'#8cb372','grass',.22,8);
 plane(0,.22,-136,36,36,'#dfd8cb','plaza',4);
 // Tiered White-Marble Fountain at (0, -132)
 oval(0,.26,-132,9.2,9.2,'#62b3c2','water',24,4);
 ring(0,.78,-132,9.8,9.8,8.8,8.8,'#ebe6da','plaza',0,TAU,24,4);
 k.circle(0,-132,9.6,1.2,0);
 post(0,-132,.26,2.2,3.4,'#ede8dc','fine',12);
 post(0,-132,2.46,1.8,1.7,'#f3efe5','fine',10);
 post(0,-132,4.26,1.6,.55,'#f7f4ec','fine',8);
 dome(0,5.9,-132,1.1,1.3,1.1,'#daf5ff','litDecor',8,4);
 // Octagonal Pavilion overlooking Sun Lake on the north side of the island
 octPavilion(k,0,-162,6.4,4.4,.52,'#465863','#c4a068',1);
 k.name('湖心岛 · 喷泉广场',0,-142,88,72,0);

 // Sculptural White Sail-Shaped East-Bank Waterfront Gallery (东岸白帆艺术长廊) at (+115, -72)
 boardwalk(k,34,0,104,-38,5.4,.32,'#b78c5f',true);
 k.deck(118,-72,48,74,.32,'#d9d4c6','plaza',.28,5);
 k.solid(124,4.2,-72,22,8.2,58,'#e9eff1','wall',4);
 face(112.9,4.2,-72,54,6.4,'#6da6ba','screenGlass',-PI*.5,8,2);
 // 3 Billowing White Sculptural Sail Roofs rising 19m above the east-bank gallery!
 for(let sIdx=0;sIdx<3;sIdx++){
  const sz=-94+sIdx*22;
  // Tall curved mast & billowing double-sided white sail membrane
  beam([114,.35,sz],[114,20.5,sz],.28,.16,'#eef4f6','solid',6);
  const a0=[114,5.2,sz-9.5],a1=[114,5.2,sz+9.5],a2=[134,11.5,sz+8.5],a3=[134,11.5,sz-8.5],peak=[114,19.8,sz];
  quad([a0,peak,a3],'#f5f9fa','two');
  quad([peak,a1,a2],'#eaf2f4','two');
  quad([peak,a2,a3],'#f1f6f8','two');
  beam(peak,a2,.14,.14,'#d2dfe4','fine',5);
  beam(peak,a3,.14,.14,'#d2dfe4','fine',5);
 }
 title(k,'东岸白帆水岸展廊',110,-46,16,5.8,'#1b6273','#fff6dc');
 k.name('东岸白帆水岸长廊',118,-72,56,78,0);

 // Scenic Lakeside Cherry & Willow Promenade wrapping the banks
 for(let i=-6;i<=6;i++){
  if(Math.abs(i)>1){
   const tx=i*72,tz=36+(i%2)*14;
   k.tree(tx,tz,8.5,3.2);
   if(i%2===0)pearTree(k,tx+18,tz-8,.95);
   k.lampPost(tx-10,24,6.0,0);
  }
 }
 for(const [bx,bz]of [[-92,20],[-52,20],[52,20],[88,16]])k.seat(bx,bz,0,.07);
}

// ---------- 11. 恒北村梨园风光 (hengbei: 340 x 219.608) ----------
function hengbei(k){
 const w=340,d=219.6078431;
 k.deck(0,0,w,d,.05,'#9dc27e','grass',.2,10);
 fence(k,0,0,w-10,d-10,'#a68e68',18);

 // Neat Village Stone-Paved Courtyard Plaza around (0, 0)
 plane(0,.08,0,46,34,'#d8d1c2','plaza',4);
 plane(0,.078,24,180,10,'#cfc8b9','walk',4);
 plane(0,.078,-84,220,9,'#cfc8b9','walk',4);
 // Carved Rural Welcome Archway at (0, -18)
 gatewayArch(k,0,-18,12,6.4,2.2,2.2,'#eae2d3','#485157','恒北村梨园风光','#2a6a4d');
 k.name('恒北村石板广场',0,0,48,36,0);

 // Central Lotus Pond & Traditional Octagonal Lakeside Pavilion (湖心亭) at (0, -54)
 oval(0,.082,-54,54,28,'#66aab0','water',36,10);
 octPavilion(k,0,-54,5.4,4.0,.5,'#454e55','#9a362a',1);
 k.name('湖心亭 · 九曲桥',0,-54,96,58,0);

 // Classic Zigzag Bridge (九曲桥) linking south plaza (-24) -> Pavilion (-54) -> north orchard (-82)
 boardwalk(k,0,-23,12,-35,3.2,.32,'#c7beb0',true);
 boardwalk(k,12,-35,0,-47,3.2,.32,'#c7beb0',true);
 boardwalk(k,0,-61,-12,-71,3.2,.32,'#c7beb0',true);
 boardwalk(k,-12,-71,0,-83,3.2,.32,'#c7beb0',true);

 // Timber 梨文化长廊 (Pear Culture Pergola) running along the south promenade (z = +26)
 pergola(k,-44,26,48,4.6,3.5,'x','#8b5c37','#b38456');
 pergola(k,44,26,48,4.6,3.5,'x','#8b5c37','#b38456');
 lanternString(-66,26,-22,26,3.2,6);
 lanternString(22,26,66,26,3.2,6);
 for(const sx of [-54,-34,34,54])k.seat(sx,26,0,.07);
 title(k,'梨文化长廊',0,26,11,4.2,'#5e462c','#fff4d6');
 k.name('梨文化长廊',0,26,144,18,0);

 // Jiangnan White-Wall Grey-Tile Village Tea Houses flanking the courtyard
 cottage(k,-98,42,24,14,5.6,'#f1ede3','#475058','#dbd5c8','#8f5e38','x');
 cottage(k,98,42,24,14,5.6,'#f1ede3','#475058','#dbd5c8','#8f5e38','x');

 // Expansive Blossoming White Pear Orchard Groves in neat geometric rows!
 // West orchard grove
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){
  const px=-148+c*24,pz=-82+r*36;
  if(Math.hypot(px+98,pz-42)<20)continue;
  pearTree(k,px,pz,1.02+(r+c)%2*.14);
 }
 // East orchard grove
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){
  const px=74+c*24,pz=-82+r*36;
  if(Math.hypot(px-98,pz-42)<20)continue;
  pearTree(k,px,pz,1.02+(r+c)%2*.14);
 }
 // North & South orchard rows
 for(let i=-5;i<=5;i++){
  if(Math.abs(i)>0)pearTree(k,i*26,-96,.98+(Math.abs(i)%2)*.14);
  pearTree(k,i*26,76,1.04+(Math.abs(i)%2)*.12);
 }
 k.name('百年梨园花海',-112,-24,84,140,0);
 k.name('百年梨园花海',112,-24,84,140,0);
 for(const sx of [-16,16])for(const sz of [-12,12])k.lampPost(sx,sz,4.8,0);
}

// ---------- 12. 麋鹿风情小镇 (milu-town: 2400 x 1595.833) ----------
function miluTown(k){
 const w=2400,d=1595.8333333;
 k.deck(0,0,w,d,.03,'#88aa71','grass',.2,26);
 fence(k,0,0,w-24,d-24,'#bba779',85);

 // Clear Arrival Forecourt at (0, 0) & Town Boulevard
 plane(0,.076,0,58,42,'#dcd5c5','plaza',5);
 plane(0,.076,-60,26,115,'#d7d0c0','walk',4);

 // Iconic Milu Town Archway (麋鹿风情小镇牌坊) at (0, -24)
 gatewayArch(k,0,-24,18,8.2,3.4,3.4,'#e4d8c2','#3d6673','麋鹿风情小镇','#1e5864');
 // Sculpted golden antler crest crowning the town archway
 for(const s of [-1,1]){
  beam([s*2.2,8.8,-24],[s*6.8,11.8,-24],.34,.16,'#dfb559','fine',6);
  beam([s*4.5,10.3,-24],[s*3.4,12.4,-24],.2,.1,'#e8c46e','fine',5);
 }

 // Central European/Coastal Entrance Clocktower Plaza centered at (0, -82)
 oval(0,.085,-82,40,40,'#ddd5c4','plaza',36,5);
 ring(0,.095,-82,36,36,34.5,34.5,'#b89b72','base',0,TAU,36,4);
 // Tiered Plaza Fountain at (0, -64)
 oval(0,.12,-64,7.6,7.6,'#62acb8','water',20,4);
 ring(0,.62,-64,8.2,8.2,7.3,7.3,'#e6dfd1','plaza',0,TAU,20,3);
 k.circle(0,-64,8.0,1.2,0);
 post(0,-64,.12,2.8,1.8,'#ede6d8','fine',10);
 dome(0,3.1,-64,.85,1.0,.85,'#ddf6ff','litDecor',8,4);

 // Soaring 28m Coastal Brick-and-Cream Clocktower at (0, -98)
 const cx=0,cz=-98;
 k.solid(cx,3.2,cz,9.6,6.4,9.6,'#d9cfc0','wall',3);
 k.solid(cx,12.6,cz,7.6,12.8,7.6,'#b9654b','brick',3);
 box(cx,19.2,cz,8.4,.7,8.4,'#ede5d4','fine');
 // Clock Face Chamber with 4 Crisp Clock Dials
 box(cx,21.6,cz,7.2,4.4,7.2,'#ece4d3','wall',3);
 for(const [dx,dz,a]of [[0,3.68,0],[0,-3.68,PI],[3.68,0,PI*.5],[-3.68,0,-PI*.5]]){
  face(cx+dx,21.6,cz+dz,3.2,3.2,'#fbf7eb','litDecor',a);
  box(cx+dx*1.02,22.1,cz+dz*1.02,a===0||a===PI?.16:.08,1.15,a===0||a===PI?.08:.16,'#273138','fine');
  box(cx+dx*1.02,21.6,cz+dz*1.02,a===0||a===PI?.95:.08,.14,a===0||a===PI?.08:.95,'#273138','fine');
 }
 // Stepped Copper-Teal Spire Cupola & Finial
 dome(cx,23.8,cz,4.2,4.8,4.2,'#3c7b79','fine',8,5);
 post(cx,cz,28.4,2.8,.1,'#e2be62','fine',6);
 k.name('钟楼广场 · 麋鹿风情小镇',0,-82,82,82,0);

 // Pitched-Roof Nordic-Coastal Boutique Town Blocks flanking west & east with warm arcades & awnings
 const westBlocks=[
  [-62,-44,28,16,8.2,'#ede2ce','#b6503b','#2b7778'],
  [-64,-76,26,18,9.2,'#e3d3b8','#475d6e','#c95c3c'],
  [-62,-108,28,16,8.4,'#d9e0dc','#a84a39','#d49336'],
  [-98,-60,26,18,7.8,'#ebd8c4','#4b6b5c','#b94a48'],
  [-98,-96,26,18,8.6,'#efe6d4','#b5583c','#366f87']
 ];
 const eastBlocks=[
  [62,-44,28,16,8.2,'#e8dcc8','#486072','#c9593c'],
  [64,-76,26,18,9.2,'#efe4d0','#b3503b','#2b7876'],
  [62,-108,28,16,8.4,'#e3d5be','#4d6c5d','#d69138'],
  [98,-60,26,18,7.8,'#dae2de','#a84d3c','#3a7188'],
  [98,-96,26,18,8.6,'#eddcc6','#465c6d','#c24c48']
 ];
 for(const [bx,bz,bw,bd,bh,wc,rc,ac]of [...westBlocks,...eastBlocks]){
  cottage(k,bx,bz,bw,bd,bh,wc,rc,'#f6f0e4',ac,'x');
 }
 // South-side boutique hospitality pavilions
 cottage(k,-76,42,34,16,7.6,'#ece1cc','#b04f3a','#f6f0e4','#2f7a78','x');
 cottage(k,76,42,34,16,7.6,'#e4d8c2','#476072','#f6f0e4','#c8603a','x');
 k.name('北欧湿地风情商业街',-76,-76,72,96,0);
 k.name('北欧湿地风情商业街',76,-76,72,96,0);

 // Winding Canal Walkway with Timber Footbridges wrapping north, west & east
 plane(0,.075,-150,420,22,'#5ea4b0','water',14);
 plane(-152,.075,-60,20,196,'#5ea4b0','water',14);
 plane(152,.075,-60,20,196,'#5ea4b0','water',14);
 // Granite canal-side promenade paths
 plane(0,.08,-135,340,7.5,'#d4cec0','walk',4);
 plane(0,.08,-165,340,7.5,'#d4cec0','walk',4);
 // 3 Arched Timber Footbridges across the winding town canals
 footbridge(k,0,-136,0,-164,6.0,1.65,.08,'#b5895b','#7c5332');
 footbridge(k,-138,-72,-166,-72,4.8,1.5,.08,'#b5895b','#7c5332');
 footbridge(k,138,-72,166,-72,4.8,1.5,.08,'#b5895b','#7c5332');
 k.name('风情水街运河步道',0,-150,360,36,0);

 // Sculpted Milu welcome pair & town promenade lamps + coastal trees
 sculptedDeer(-24,.08,-42,1.25,.6,true,'#b98652');
 sculptedDeer(24,.08,-42,1.15,-.6,false,'#b98652');
 for(let i=-6;i<=6;i++){
  if(Math.abs(i)>1)k.tree(i*58,-182+(i%2)*14,9.0,3.3);
  k.tree(i*64,95+(i%2)*18,9.2,3.4);
 }
 for(const lx of [-24,24])for(const lz of [-44,-72,-104,-132])k.lampPost(lx,lz,6.2,0);
 // Outer town planning blocks & wetlands for soaring jetpack views
 for(const [x,z,ww,dd]of [[-420,-280,140,72],[420,-280,140,72],[-380,260,150,76],[380,260,150,76]]){
  cottage(k,x,z,ww*.42,dd*.42,9.2,'#dfd2be','#9d523d','#f2eadc',null,'x');
 }
 for(const [x,z,rx,rz]of [[-680,-420,260,130],[680,-420,260,130],[-640,420,280,140],[640,420,280,140]]){
  oval(x,.06,z,rx,rz,'#67a8ae','water',28,18);
 }
}

const makers={
 port,zoo,ocean,zhiqing,milu,hope,wild,dream,
 'water-margin':waterMargin,daymoon,hengbei,'milu-town':miluTown
};

export function buildRemote(k){
 timber();
 const fn=makers[k.s.remote.style];
 if(fn)fn(k);
}
