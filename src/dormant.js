// Bare crowns on the existing billboards. Drawing the twigs into a second
// alpha map (rather than tinting a full green canopy grey) also thins their
// actual cast shadows in winter. No new tree or obstacle is placed here.
import {canvas,texture} from './gfx.js';
import {seeded,TAU} from './layout.js';
const seasons=new Map();
function bare(kind){
 const slim=kind==='poplar',willow=kind==='willow',broad=kind==='urbanLeaf',shrub=kind==='leaf2'||kind==='leaf';
 const r=seeded(224164+Array.from(kind).reduce((a,c)=>a*7+c.charCodeAt(0),3)),pick=a=>a[Math.floor(r()*a.length)];
 const bark=['#866f5c','#826f60','#91755e','#847361','#675a4f','#806956'];
 const bud=['#ab865e','#cd945c','#bda16f','#deb684','#c08f61'];
 return texture(canvas(willow?384:672,willow?1024:672,(g,w,h)=>{
  const line=(x,y,m,n,X,Y,size,col)=>{
   g.lineWidth=size;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(m,n,X,Y);g.stroke()
  };
  const flake=(x,y,L,a,c)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,L,L*.47,a,0,TAU);g.fill()
  };
  g.lineJoin='round';g.lineCap='round';
  if(willow){
   for(let j=0;j<9;j++){
    const x=38+r()*(w-83),top=75+r()*145,len=(.43+.52*r())*(h-top),s=(r()-.5)*53,a=r()*6.28;
    line(w*.5,0,x,top*.07,x,top,3.16,pick(bark));
    const at=u=>[x+s*u+Math.sin(u*3.16+a)*u*22,top+u*len];
    const ink=pick(bark);
    for(let i=0;i<10;i++){
     const [U,V]=at(.1*i),[X,Y]=at(.1*(i+1)),[m,n]=at(.1*i+.055);
     line(U,V,m,n,X,Y,2.91-i*.178,ink);
     if(r()>.72){const f=(r()-.5)*36;line(m,n,m+f*.54,n+26,m+f,n+40+r()*43,1.41,ink)}
     if(r()>.87)flake(m+2,n+3,5.43,1.37,pick(bud))
    }
   }
   return
  }
  const X=w*.5,Y=h*(shrub?.66:slim?.76:broad?.771:.775),n=shrub?8:13;
  function grow(x,y,angle,len,width,depth,shade){
   const x1=x+Math.cos(angle)*len*(slim?.72:1),y1=y+Math.sin(angle)*len;
   if(x1<w*.027||x1>w*.973||y1<.031*h||y1>.972*h)return;
   const m=(x+x1)*.5+(r()-.5)*len*.38,p=(y+y1)*.5+(r()-.5)*len*.36;
   line(x,y,m,p,x1,y1,width,shade);
   if(depth>1&&r()>.51)line(x,y-width*.32,m,p-width*.32,x1,y1-width*.32,width*.36,'#dddbcd');
   if(depth<=0){
    if(r()<.17)for(let k=0;k<4;k++)flake(x1+(r()-.5)*23,y1+(r()-.5)*16,3.7+4.2*r(),angle+r(),r()>.78?'#e9e9df':pick(bud));
    return
   }
   const way=angle+(r()-.5)*.62;
   grow(x1,y1,way,len*(.55+.22*r()),Math.max(1.36,width*.63),depth-1,shade);
   grow(x1,y1,way+(r()>.5?.96:-.92)*(.47+r()*.66),len*(.52+.24*r()),Math.max(1.24,width*.56),depth-1,shade);
   if(depth>1&&r()>.49)grow(m,p,way+(r()>.5?.81:-.84),len*.79,Math.max(1.19,width*.49),depth-2,shade)
  }
  for(let j=0;j<n;j++){
   const f=(j+r()*.86)/n,a=-Math.PI/2+(f-.5)*(slim?1.54:shrub?3.99:3.12),length=(.138+r()*.082)*h*(slim?1.14:1);
   grow(X+(r()-.5)*11,Y+(r()-.5)*18,a,length,5.62+r()*3.42,shrub?3:5,pick(bark))
  }
 }),false)
}
export function setCanopies(mats,winter){
 for(const key of ['urbanLeaf','planeTree','poplar','leaf','leaf2','plum','willow']){
  const m=mats[key];if(!m?.map)continue;
  if(!seasons.has(key))seasons.set(key,{full:m.map,cut:m.alphaTest});
  const q=seasons.get(key);
  if(winter&&!q.winter)q.winter=bare(key);
  m.map=winter?q.winter:q.full;
  m.alphaTest=winter?key==='willow'?.145:.214:q.cut
 }
}