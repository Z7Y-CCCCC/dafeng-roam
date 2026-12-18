import {PI,TAU,mix,clamp,seeded,pools,disk,block,inPoly} from './layout.js';
import {T,mats,material,texture,canvas,grain,shade,box,plane,face,beam,post,quad,strip,oval,ao} from './gfx.js';
const fir=seeded(1953);
export function roundShores(){
 for(let p of pools){
  for(let k=0;k<2;k++){
   const segments=[];
   for(let i=0;i<p.length;i++){
    let a=p[i],b=p[(i+1)%p.length];
    for(let u of [.22,.78])segments.push([mix(a[0],b[0],u),mix(a[1],b[1],u)])
   }
   p.splice(0,p.length,...segments)
  }
 }
}
function grassClump(x,z,h,a){
 const base=.108;
 for(let i=0;i<10;i++){
  const u=fir()*TAU,q=fir()*.45,k=(fir()*.72+.28)*h,X=x+q*Math.sin(u),Z=z+q*Math.cos(u);
  const w=.014+fir()*.035,dx=w*Math.cos(u),dz=w*Math.sin(u),L=.11+.28*fir();
  const p0=[X-dx,base,Z-dz],p1=[X+dx,base,Z+dz],p2=[X+Math.cos(u)*L,base+k,Z+Math.sin(u)*L];
  quad([p0,p1,p2],['#335c2b','#507333',fir()>.5?'#bfd671':'#86ac56'],'two')
 }
 if(fir()<.32)beam([x,.13,z],[x+a*.048,h+.19,z-.035],.013,.014,'#918342','fine',4)
}
export function coping(p,index){
 const n=p.length;
 let dirs=[];
 for(let i=0;i<n;i++){
  let [x,z]=p[i],[X,Z]=p[(i+1)%n],l=Math.hypot(X-x,Z-z);
  dirs.push([-(Z-z)/l,(X-x)/l,l])
 }
 const normals=dirs.map(([a,b],i)=>{
  let [x,z]=dirs[(i+n-1)%n],u=a+x,v=b+z,d=u*a+v*b;
  return [u/d,v/d]
 });
 let orient=1;
 let mid=[mix(p[1][0],p[2][0],.5),mix(p[1][1],p[2][1],.5)];
 if(inPoly(mid[0]+.12*dirs[1][0],mid[1]+.12*dirs[1][1],p))orient=-1;
 const P=(i,d,y)=>[p[i][0]+normals[i][0]*d*orient,y,p[i][1]+normals[i][1]*d*orient];
 let u=0;
 for(let i=0;i<n;i++){
  let j=(i+1)%n,[nx,nz,l]=dirs[i],h=index?.296:.331;
  const band=(a,b,y,Y,col,m,tile,dt=0)=>{
   let v=dt||Math.hypot(a-b,y-Y);
   quad([P(i,a,y),P(j,a,y),P(j,b,Y),P(i,b,Y)],col,m,[u/tile,0,(u+l)/tile,0,(u+l)/tile,v/tile,u/tile,v/tile])
  };
  band(-.19,-.19,.027,h,[2.9,4.18,6.52],'bank',2.9);
  band(.27,.27,h,-.023,[2.9,4.18,6.52],'bank',2.9);
  band(-.233,-.233,h-.03,h+.046,'#c8beb1','two',1);
  band(.31,.31,h+.046,h-.046,'#ada697','two',1);
  band(-.233,.31,h+.046,h+.046,'#e9e7de','coping',1.05);
  if(index===0||index===3)band(.31,2.40,.021,.021,'#eae8d9','promenade',3.6);
  for(let k=0;k<Math.ceil(l/.88);k++){
   let t=(k+.5)/Math.ceil(l/.88),X=mix(p[i][0],p[j][0],t),Z=mix(p[i][1],p[j][1],t);
   if(fir()<.45&&(index===3||index===0&&(Z>-19||X<-137||X>-54))){
    const r=.67+fir()*.71;
    grassClump(X-nx*orient*r,Z-nz*orient*r,.23+fir()*.63,orient)
   }
  }
  u+=l
 }
}
export function shoreMaterials(){
 material('bank',mats.rock.map,{side:T.DoubleSide,shadow:false});
 material('promenade',mats.walk.map,{side:T.DoubleSide,shadow:false});
 material('coping',canvas(256,128,(g,w,h)=>{
  g.fillStyle='#c4bcb0';g.fillRect(0,0,w,h);grain(g,w,h,25,fir);
  g.fillStyle='#837d70';g.fillRect(0,0,2,h);g.fillStyle='#dedbd3';g.fillRect(2,0,1,h)
 }),{side:T.DoubleSide,shadow:false});
}
