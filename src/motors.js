// Bus liveries are original local artwork. Stationary cars share the
// coachwork atlas and reduced meshes used by the moving fleet.
import {mats} from './gfx.js';
import {TAU} from './layout.js';
import {F,atlas,nightPaint} from './urbanPaint.js';
import {parkFleet} from './fleetRig.js';
export function fleetPaint(){
 if(mats.busArt)return;
 nightPaint(atlas('busArt',[1,2,836,240],['花开大丰','水绿盐城'],(g,w,h,t,j)=>{
  let col=j?'#046578':'#118896';g.fillStyle=col;g.fillRect(0,0,w,h);
  g.fillStyle='#9fddba';g.beginPath();g.moveTo(0,179);g.bezierCurveTo(276,66,373,270,835,108);g.lineTo(836,h);g.lineTo(0,h);g.fill();
  for(let i=0;i<30;i++){
   let a=i*2.1,x=468+i*12,y=71+Math.sin(a)*39+(i%4)*35;
   g.strokeStyle='#529c63';g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.lineTo(x-9,h);g.stroke();
   for(let k=-1;k<=1;k++){g.fillStyle=['#f8c24a','#e7754a','#f5dfc5','#f0989c'][i%4];g.beginPath();g.ellipse(x+7*k,y,9,19,k*.31,0,TAU);g.fill()}
  }
  g.fillStyle='#fff7e1';g.font='bold 75px KaiTi,'+F;g.fillText(t.split('').join(' '),231,83);g.font='24px Arial';g.fillText('D A F E N G     •     J I A N G S U',233,139)
 }),.52)
}
export const motorBody=parkFleet;
