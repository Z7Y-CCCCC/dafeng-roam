// Optional desktop atlas overlay. The raster is created only on demand.
// Sample the same post-grading surface as the world, not a second DEM.
import {terrainY} from './terrain.js';
import {townBounds} from './town.js';
const x0=-4070,z0=-7500,dx=10;
const ramp=[[-1.5,34,111,132],[-.8,65,155,149],[-.4,155,197,156],
 [0,236,223,174],[.4,222,168,104],[.8,175,100,65],[1.2,137,76,56]];
let sheet=null;
function makeSheet(){
 const c=document.createElement('canvas'),w=c.width=1114,h=c.height=1220;
 const g=c.getContext('2d'),im=g.createImageData(w,h),px=im.data;
 for(let j=0;j<h;j++){
  const z=z0+(j+.5)*dx;
  for(let i=0;i<w;i++){
   const x=x0+(i+.5)*dx;
   if(!townBounds(x,z))continue;
   const y=terrainY(x,z);
   let t=1;while(t<ramp.length-1&&ramp[t][0]<y)t++;
   const a=ramp[t-1],b=ramp[t],f=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
   const k=(j*w+i)*4;
   for(let q=0;q<3;q++)px[k+q]=a[q+1]+(b[q+1]-a[q+1])*f;
   px[k+3]=186
  }
 }
 g.putImageData(im,0,0);return c
}
export function paintRelief(g,X,Z,k){
 sheet??=makeSheet();
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(sheet,X(x0),Z(z0),sheet.width*dx*k,sheet.height*dx*k);g.restore()
}
export function reliefText(x,z,source){
 if(!townBounds(x,z))return '游览范围外';
 const h=Math.round(terrainY(x,z)*10)/10;
 return source+'  '+(h>0?'+':'')+h.toFixed(1)+' m'
}
