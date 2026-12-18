// Street-level infill on the *opposite* side of the Jinyu gate. These
// buildings were missing from the roof extraction, not a vacant field.
// All fasciae with readable names use the normal surveyed address atlas.
import {box,beam,face,quad,post,plane} from './gfx.js';
import {PI} from './layout.js';
import {closestRoad,register} from './town.js';
import {pavementHeight} from './kerbs.js';
import {jyCornerFace} from './jinyuCorner.js';
const dark='#343638',zinc='#949896',ivory='#d9d4c5';
// Solar glare hides the writing on several awnings, but the silhouettes
// of the two single-arm lights and spacing of the trunks are visible
// from both approaches. Distances are on the shared curb, not a straight
// line through the shifted eastern part of the frontage.
export function initJySouth(entry){
 const edge=(x,m)=>{
  const {e}=closestRoad(x,1230,true,'育红西路');
  return e.a.z+(x-e.a.x)*e.v/e.u+(e.w*.5+m)/Math.abs(e.u)
 };
 for(const [x,h,u]of [[1770.25,8.36,2.81],[1778.47,8.16,2.74],[1792.39,8.98,2.93],[1800.63,8.84,3.06],[1810.14,8.56,2.87]]){
  const z=edge(x,.94),o={x,z,h,u,a:x*.72,color:'#d5dfb3',r:.16,park:false};
  entry(x,z).trees.push(o);register('trees',o,x,z,1.58,1.58)
 }
 for(const [x,a]of [[1740.8,'light'],[1750.62,'power'],[1777.22,'light'],[1796.36,'power']]){
  const z=edge(x,.86),o={x,z,a,r:a==='power'?.158:.121},c=entry(x,z);
  (c.jySouth??=[]).push(o);register('trees',o,x,z,1.7,1.7)
 }
}
export function drawJySouth(items){
 for(const {x,z,a}of items){
  const base=Math.max(.02,pavementHeight(x,z));
  if(a==='power'){
   beam([x,base,z],[x,10.91,z],.159,.11,'#969282','fine',9);
   for(let j=0;j<5;j++)post(x,z,base+j*.279,.283,.162-j*.001,j%2?'#34403f':'#c5a849','fine',9);
   for(let k=0;k<2;k++){
    const y=10.29-k*.813;
    box(x,y,z,.073,.072,1.62,dark,'fine');
    for(let side of [-1,1])post(x,z+side*.674,y+.032,.163,.063,'#615c54','fine',6)
   }
  }else{
   beam([x,base,z],[x,8.59,z],.104,.058,ivory,'fine',8);
   post(x,z,base,.596,.141,'#525653','fine');
   beam([x,7.717,z],[x,8.472,z-.858],.05,.039,'#afb2ad','fine',6);
   let p=[x,8.043,z];
   for(let i=1;i<=6;i++){
    const t=i/6,q=[x,8.043+t*(1.383-.565*t),z-t*1.846];
    beam(p,q,.042,.039,ivory,'fine',6);p=q
   }
   box(x,8.877,z-1.94,.289,.118,.732,'#616662','fine');
   box(x,8.803,z-1.957,.261,.049,.682,'#fff4d2','litDecor');
   plane(x,.074,z-2.306,12,12,'#fff','lightCone')
  }
 }
}
function hoop({x,z,w,d,h},flower){
 const base=h-1.316,A=x-w/2,B=x+w/2;
 box(x,base*.5,z,w,base,d,flower?'#716653':'#494b45','roofTin',4.7);
 const point=(t,X)=>[X,base+(h-base)*Math.sin(t),z-(d*.5+.092)*Math.cos(t)];
 // Opaque ridge covers, with eave and gable end closures. Draw each
 // rib against the same sampled arch as the metal/canvas roof.
 for(let i=0;i<16;i++){
  const a=i*PI/16,b=(i+1)*PI/16;
  const C=flower?'#b09872':'#79827c';
  quad([point(a,A),point(b,A),point(b,B),point(a,B)],C,'roofTin',[0,i/12,0,(i+1)/12,w/3,(i+1)/12,w/3,i/12]);
  for(let X of [A,B]){
   const u=point(a,X),v=point(b,X);
   quad([[X,base,u[2]],u,v,[X,base,v[2]]],C,'two');
   beam(u,v,.029,.029,zinc,'fine',5)
  }
 }
 for(const s of [-1,1]){
  const Z=z+s*(d/2+.071);
  for(let j=0;j<7;j++)box(A+(j+.5)*w/7,base*.509,Z,.036,base,.033,dark,'fine');
  box(x,base-.021,Z,w,.079,.102,'#767676','fine')
 }
}
function gable({x,z,w,d,h},color,tin){
 const y=h-.959,A=x-w*.5,B=x+w*.5,n=z-d/2,t=z+d/2;
 box(x,y/2,z,w,y,d,color,'fine',3.4);
 const ridge=h-.035,paint=tin?'#6683a4':'#686965';
 for(const s of [-1,1]){
  const e=s===1?t+.18:n-.18;
  const points=[[A-.082,y,e],[A-.082,ridge,z],[B+.082,ridge,z],[B+.082,y,e]];
  quad(points,paint,'roofTin',[0,0,0,d/6.5,w/3.8,d/6.5,w/3.8,0]);
  for(let j=1;j<8;j++){
   const Y=y+(ridge-y)*j/8,Z=e+(z-e)*j/8;
   box(x,Y,Z,w+.16,.043,.093,tin?'#6c8ead':'#525554','fine')
  }
  box(x,y-.038,e,w+.241,.102,.122,'#77756d','fine');
  const X=x+s*w/2;
  quad([[X,y,n],[X,ridge,z],[X,y,t],[X,y,n]],color,'two');
  for(let k of [-1,1])beam([X,y,z+k*(d/2+.143)],[X,ridge,z],.046,.046,'#727574','fine',5)
 }
 box(x,ridge+.016,z,w+.18,.086,.146,zinc,'fine');
 // A high, nondescript rear wall. No doors or private references.
 for(let j=0;j<=3;j++)box(A+j*w/3,y*.5,t+.032,.087,y,.094,'#a59b88','fine')
}
const rows={
 rice:[['#a84c3b',.5],['#973e32',.5]],grill:[['#e7e5dc',1]],
 blue:[['#4389ac',.392],['#cf9c31',.608]],flower:[['#555754',1]],
 ticket:[['#3c4043',.333],['#dddacf',.333],['#b33c2f',.334]],
 gifts:[['#d0bda8',.302],['#57556a',.412],['#893e39',.286]],
 fruit:[['#6d8539',1]],
 meal:[['#aa4638',.28],['#d4cbb1',.31],['#884537',.41]],
 wave:[['#343435',.48],['#232426',.225],['#96493c',.295]],
 gravy:[['#cc913f',.34],['#424b5d',.33],['#873b32',.33]]
};
export function jySouthFace(b,detail){
 if(jyCornerFace(b,detail))return true;
 if(!b.frontage?.startsWith?.('jy-'))return false;
 // Keep even the smaller silhouettes in the building pass. No stage
 // at which the grey generic commercial block can replace the flower hoop.
 if(detail)return true;
 const key=b.frontage.slice(3),{x,z,w,d}=b,n=z-d/2,flower=key==='flower';
 if(flower||key==='hoop'){
  hoop(b,flower);
  if(!flower)return true
 }else gable(b,key==='ticket'?'#c7ad90':'#d1c6b1',key==='blue'||key==='fruit');
 let l=x-w/2;
 for(const [i,[c,portion]]of rows[key].entries()){
  const W=w*portion,X=l+W/2,green=key==='fruit',shutter=key==='grill',roll=key==='wave'&&i===2||key==='gravy'&&i>0;
  l+=W;
  box(X,1.54,n-.074,W-.025,3.07,.143,c,'fine');
  box(X,3.378,n-.079,W-.025,key==='ticket'?1.305:1.397,.181,c,'fine');
  const glass=W-(green?.685:.477),count=green?7:W>7?4:2;
  if(roll){
   box(X,1.366,n-.163,glass,2.553,.051,'#93948f','fine');
   for(let j=0;j<19;j++)box(X,.197+j*.132,n-.194,glass-.02,.013,.015,'#5f6060','fine');
   continue
  }
  face(X,1.463,n-.159,glass,2.407,green?'#736f50':flower?'#8b8c85':'#706d69','screenGlass',PI);
  box(X,.139,n-.189,W-.017,.27,.409,'#a3a09a','fine',1.93);
  box(X,2.721,n-.233,W-.022,.113,.469,key==='ticket'&&i===2?'#254d6d':dark,'fine');
  for(let j=0;j<=count;j++){
   box(X+glass*(j/count-.5),1.469,n-.206,j===0||j===count?.071:.039,2.422,.081,key==='blue'&&i===0?c:flower?'#b0b3ad':dark,'fine')
  }
  for(let side of [-1,1]){
   const u=X+side*.109;
   box(u,1.143,n-.274,.025,.432,.037,'#beb7a6','fine');
   if(flower)box(X+side*W*.349,1.386,n-.251,W*.228,2.247,.057,side>0?'#494740':'#c7c5b6','fine')
  }
  if(shutter||green||key==='blue'&&i>0){
   box(X,1.132,n-.225,glass,.065,.047,green?'#907343':'#b6aa97','fine');
   for(let j=0;j<7;j++)box(X+W*(.145+j*.031),1.291,n-.223,.022,2.007,.058,'#515146','fine')
  }
  if(key==='ticket'&&i===1||key==='gifts'&&i===1){
   box(X,2.533,n-.25,W-.125,.293,.135,'#30272c','fine');
   for(let j=0;j<13;j++)box(X+W*(j/14-.4285),2.527,n-.323,W*.037,.037,.018,'#bb4137','litDecor')
  }
 }
 return true
}
