// Treat the strips outside measured roads as streetscape types, never as a
// surveyed plan of a compound. The hardstands carry no invented addresses.
// References: 幸福西大街校门东西两侧街景、幸福东大街与人民路骑行实拍。
import {PI,seeded} from './layout.js';
import {bin,onRoad,siteAt,wet,landAt,closestRoad} from './town.js';
import {canvas,material,mats,grain,quad,plane,face,shade,T,beam} from './gfx.js';
import {planar} from './streetLife.js';

export function setbackPaint(){
 const r=seeded(310153);
 // A worn stretcher bond across large hardstands. It replaces the former
 // 50-metre sheets of identical cream kitchen tiles. Joints are world-fixed.
 material('setback',canvas(1024,1024,(g,w,h)=>{
  g.fillStyle='#777977';g.fillRect(0,0,w,h);
  for(let row=0;row<28;row++){
   let y=h*row/28;
   for(let i=-1;i<14;i++){
    const x=(i+(row%2)*.5)*w/14;
    const v=Math.floor((r()+r()-.96)*13)+177,red=~~(r()*6);
    g.fillStyle='rgb('+(v+red)+' '+(v+1)+' '+(v-4)+')';g.fillRect(x+.93,y+.93,w/14-1.86,h/28-1.86);
    g.fillStyle='#faf5dd55';g.fillRect(x+1,y+1,w/14-2,.87);
    g.fillStyle='#24283225';g.fillRect(x+1,y+h/28-2,w/14-2,1.2);
    if(r()<.41){
     g.fillStyle='#655e543b';g.beginPath();g.moveTo(x+1,y+1);g.lineTo(x+1+r()*7,y+1);g.lineTo(x+1,y+1+r()*6);g.fill()
    }
   }
  }
  for(let i=0;i<18000;i++){
   g.fillStyle=i&1?'#4e493d30':'#fcfff533';g.fillRect(r()*w,r()*h,.5+r()*2,.5+r()*2)
  }grain(g,w,h,26,r);
 }),{shadow:false});
 material('wallFoot',canvas(256,128,(g,w,h)=>{
  let gr=g.createLinearGradient(0,h,0,0);
  for(const [s,c]of [[0,'#191309b9'],[.12,'#2625206f'],[.32,'#26251e3a'],[.64,'#2b291b10'],[1,'#25231600']])gr.addColorStop(s,c);
  g.fillStyle=gr;g.fillRect(0,0,w,h)
 }),{flat:true,shadow:false,receive:false,transparent:true,depthWrite:false,side:T.DoubleSide,wrap:false});
 const lens=canvas(128,128,(g,w,h)=>{
  for(const [v,c]of [[64,'#343738'],[60,'#707375'],[57,'#202020'],[51,'#aeb1ae']]){
   g.fillStyle=c;g.beginPath();g.arc(64,64,v,0,2*PI);g.fill()
  }
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(i*i+j*j<=38){
   g.fillStyle='#ffffff';g.beginPath();g.arc(64+i*8,64+j*8,3.55,0,2*PI);g.fill()
  }
 });
 let lensTex;
 for(const key of ['signalA','signalB','laneGreen0','laneGreen1','laneAmber0','laneAmber1','cityBulb']){
  const m=mats[key];if(!m)continue;
  if(!lensTex){lensTex=new T.CanvasTexture(lens);lensTex.colorSpace=T.SRGBColorSpace}
  m.map=lensTex;m.alphaTest=.29;m.needsUpdate=true
 }
}
// The base of a building should connect to the surrounding paving even at
// noon and on direct-render mode. No street or footprint is relocated.
export function plinthShadow(b){
 const {x,z,w,d,k}=b;
 if(k===3||z<-2350)return;
 for(let i=0;i<4;i++){
  const a=i*PI/2,Nx=Math.round(Math.sin(a)),Nz=Math.round(Math.cos(a)),W=i%2?d:w;
  const X=x+Nx*w*.5,Z=z+Nz*d*.5;
  let depth=Math.min(3.32,1.21+b.h*.074);
  const p=(u,v)=>[X+Nx*v+Nz*u,.009,Z+Nz*v-Nx*u];
  quad([p(-W*.5,.002),p(W*.5,.002),p(W*.5+.18,depth),p(-W*.5-.18,depth)],'#fff','wallFoot')
 }
}
// The school reach has a second row over a low, irregular layer of undergrowth.
// Keep a walkable, hard-paved path between that row and the first verge.
// Never infer planting inside 幸福小区、恒达 or any named site.
export function planBorders(row){
 const {e,start,end}=row;
 if(e.k!==0||e.x<-1440||e.x>1230||e.L<82)return;
 for(const s of [-1,1]){
  const r=seeded(13637+e.index*8473+s*1381+Math.round(start*14));
  const edge=(t,u)=>e.point(t,s*(e.w*.5+u));
  const available=t=>{
   if(e.aprons.some(([v,w])=>Math.abs(v-t)<w+4.76))return false;
   for(const u of [7.94,10.49]){
    const {x,z}=edge(t,u);
    if(siteAt(x,z,1.9)||onRoad(x,z,5.25)||wet(x,z,1.7)||Math.abs(x)<41&&z<61&&z>-8)return false;
    const area=bin(x,z);
    if(area.buildings.some(b=>Math.abs(x-b.x)<b.w/2+4&&Math.abs(z-b.z)<b.d/2+4))return false;
    if(area.trees.some(a=>a.reserve&&(x-a.x)**2+(z-a.z)**2<64))return false;
   }
   return true
  };
  const maxT=Math.min(end-.09,e.L-e.b.w*.54-10);
  for(let t=Math.max(start+.09,e.a.w*.54+10);t<maxT-2;t+=1.35+r()*2.6){
   if(!available(t))continue;
   const desired=13+r()*19;let v=t;
   while(v+1.31<maxT&&v-t<desired&&available(v+1.31))v+=1.31;
   const L=v-t;if(L<3.81){t=v;continue}
   const q=edge((v+t)/2,9.27),rot=-e.angle+(s>0?0:PI);
   (row.borders||(row.borders=[])).push({q,rot,L,seed:Math.floor(r()*100000000)});
   for(let k=t;k<v+.95;k+=1.5){
    const p=edge(Math.min(k,v),9.27);
    for(const o of bin(p.x,p.z).trees){
     if(!o.verge||!o.park)continue;
     const xx=o.x-q.x,zz=o.z-q.z;
     if(Math.abs(xx*e.u+zz*e.v)<L*.5+.68&&Math.abs(zz*e.u-xx*e.v)<2.15)o.inBorder=true
    }
   }
   t=v
  }
 }
}
export function backVerge({e,borders}){
 if(!borders)return;
 for(const {q,rot,L,seed} of borders){
   const {P,B}=planar(q.x,q.z,rot,0),r=seeded(seed);
   // A street-facing stone strip and a shaded sub-canopy. Clear ends at
   // junctions and crossings and keep the blind path completely separate.
   plane(q.x,.006,q.z,L,2.95,'#655f47','fine',2.3,e.angle);
   for(const k of [-1,1]){
    B(0,.027,k*1.418,L,.161,.111,'#99998b','fine');
    B(k*(L*.5-.053),.024,0,.106,.149,2.882,'#aaa89a','fine')
   }
   const tint=['#a1b782','#b7c287','#939f74','#819369','#b6b774','#abb790'][Math.floor(r()*6)];
   for(let i=0;i<L;i+=1.23+r()*.75){
    const u=i-L*.5+.65,high=.63+r()*.68;
    for(let j=0;j<3;j++){
     const p=P(u+(r()-.5)*.72,high*(.45+.16*r()),(j-1)*.72+(r()-.5)*.33);
     const c=shade(tint,.76+r()*.53);
     face(...p,2.59+r()*.68,high*(1.26+r()*.26),c,j===1?'urbanLeaf':'planeTree',rot+(j===1?1.33:-.58)+r()*1.13)
    }
    const p=P(u,.029,0);plane(p[0],p[1],p[2],3.93,3.3,'#fff','lowAO',0,e.angle)
   }
 }
}

