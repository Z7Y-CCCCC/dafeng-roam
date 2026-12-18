// Exterior-only generic masses. Publicly mapped coordinates are never moved;
// windows and plinths are illustrative. Only verified fronts receive lettering.
import {westFront} from './westFront.js';
import {schoolRoof} from './yuhongSchoolFront.js';
import {surveyBand,highFascia} from './civicPlaces.js';
import {eastAddition} from './eastAdditions.js';
import {eastTowerFront} from './eastFoot.js';
import {bridgeQuarter} from './oldJunction.js';
import {hdStreetHouse} from './hdStreetHouse.js';
import {retailKey,civicFront} from './renmin.js';
import {heritage,oldStore,oldTrim,hpMat} from './haipai.js';
import {specialShop,heritageStore} from './highstreet.js';
import {oldBlock} from './corners.js';
import {extraFacade,eatStreet} from './avenues.js';
import {plane,box,face,quad,shade,beam,post} from './gfx.js';
import {shopTrim,roofShape,elevation} from './streetLife.js';
import {closestRoad} from './town.js';
import {PI,seeded} from './layout.js';
import {labelFace} from './urbanPaint.js';
import {civicExterior} from './civicExteriors.js';
const palettes=[
 ['#fff8ed','#ddd1bc','#f6f6f3','#e6e0da','#e9c8ac','#c9c8b9','#d0ccc1','#f5e3cb'],
 ['#efe7dc','#e6e7e2','#f6e8cb','#f4d9c3','#eacbb2','#d7c4b1','#e7d9ca','#e3e7e8'],
 ['#f8fbff','#d5eaf1','#dce7df','#e4eef7','#f4fbfe','#ebf3f8'],
 ['#dadfe3','#e5e3e0','#cfd0c5','#cececf','#eadfc3']
];
// The visible end of a slab is not a fully glazed continuation of its
// living-room face. A gable, service stack and hollow projection communicate
// mass at a distance without any change to the mapped footprint.
function shell(b,X,Z,W,dx,dz,level,n,side,c){
 const {h,w,d,i,k}=b,r=seeded(Math.imul(i,65557)+173*side);
 const ratio=W/Math.max(w,d),tall=h>21,end=k<2&&ratio<.732,
 sideShort=k<2&&W<=Math.min(w,d)&&!end&&tall&&i%4===1;
 const p=(along,depth)=>[X+dz*along+dx*depth,Z-dx*along+dz*depth];
 const color=shade(c,.946+.062*r());
 const variant=end||sideShort?5:k===0&&(i%7===4||i%7===1||i%7===0)?4:k;
 const m='tenement'+variant;
 const count=Math.max(1,Math.round(W/(variant===5?3.76:variant===3?6:variant===1?3.68:3.42)));
 const U=(i%6)/6,V=((i+side)%6)/6;
 function panel(start,width,reach,height,layers,C){
  const [ax,az]=p(start,reach),[bx,bz]=p(start+width,reach);
  const y=level-.011,top=y+height+.022;
  let u=variant===5?0:U,v=V,L=variant===5?1:Math.max(1,Math.round(width*count/W))/6,M=layers/6;
  quad([[ax,y,az],[bx,y,bz],[bx,top,bz],[ax,top,az]],C,m,[u,v,u+L,v,u+L,v+M,u,v+M],[dx,0,dz])
 }
 function trim(t,f,y,s,H,r,C,M='fine'){
  const [ix,iz]=p(t,f);
  box(ix,y,iz,Math.abs(dz)*s+Math.abs(dx)*r,H,Math.abs(dx)*s+Math.abs(dz)*r,C,M)
 }
 const H=h-level;
 if(highFascia(b,side)){
  // Recess the service spine behind the photographed upper sign.
  panel(-W*.5,W,.003,H,n,color);
  return
 }
 if(variant===5){
  const accent=['#a09b8e','#c3bdaf','#c1b2a2','#ae9d88','#948776','#b6b5ae'][i%6];
  panel(-W*.5,W,.002,H,n,shade(color,1.013));
  const width=Math.min(3.3,W*.15);
  trim(0,.118,level+H*.5,width,H,.245,accent);
  trim(0,.235,level+H*.5,width*.68,H,.057,shade(accent,.83));
  for(let s of [-1,1])trim(s*(W*.5-.12),.074,level+H*.5,.24,H,.16,'#d5d1c4');
  return
 }
 if(k===3||W<14||H<6.7){
  panel(-W*.5,W,0,H,n,color);return
 }
 const cnt=Math.max(1,Math.round(W/(k===2?13.6:tall?14:19.6))),unit=W/cnt;
 const scale=H/n;
 // Model a few deep upright bays rather than extruding every window in
 // the city. The same geometry is used for long views and at street level.
 if(k===2){
  panel(-W*.5,W,0,H,n,color);
  for(let j=0;j<=cnt;j++)trim(-W*.5+unit*j,.165,level+H*.5,.218,H,.353,'#c0c3c0');
  if(tall)trim(0,.149,h-1.083,W,.98,.369,'#93a2a4');
  return
 }
 const neutral=['#b4ada3','#938878','#9e9e99','#b3a188','#998f7f','#c4b29e','#aba397','#9a9a8f'][i%8];
 const accent=['#a37e64','#74685e','#797972','#946550','#8b7970','#7d7364','#817a6c','#8e7060'][i%8];
 for(let j=0;j<cnt;j++){
  const loc=-W/2+j*unit,offset=tall?.48:.235;
  const group=(i+j)%4,out=group===0||group===3;
  const gap=Math.min(unit*.23,tall?2.555:1.063),width=unit-gap;
  panel(loc,width,out?offset:0,H,n,shade(color,.87+.174*r()));
  const edge=loc+width+gap*.5;
  trim(edge,.16,level+H*.5,gap,H,.36,group%2?neutral:shade(c,.88),'solid');
  if(tall){
   trim(edge,.37,level+H*.5,gap*.575,H,.11,accent);
   trim(edge,.431,level+H*.5,gap*.198,H,.028,'#514f48')
  }else trim(edge,.351,level+H*.5,.128,H,.078,'#bdbdb3');
  if(out){
   for(let s of [-1,1])trim(loc+(s<0?.047:width-.047),offset*.5,level+H*.5,.121,H,offset+.071,neutral,'solid');
   // Close the soffit where projecting bays meet a receding ground floor.
   trim(loc+width/2,offset*.5,level-.007,width+.019,.097,offset+.11,'#c4bcae');
   trim(loc+width/2,offset*.5,h+.13,width+.34,.31,offset+.49,shade(c,1.07));
   if(tall&&group===0)trim(loc+width/2,offset*.5,h+.463,width+.15,.495,offset+.19,neutral)
  }
  if(!tall&&i%3===2){
   trim(loc+width/2,.288,h-.372,width,.64,.635,neutral);
   trim(loc+width/2,.417,h-.686,width,.066,.691,'#74716a')
  }
 }
 if(!tall&&i%2)trim(0,.205,level+scale,W+.086,.168,.713,neutral);
 if(tall){
  const split=Math.max(2,Math.floor(n*.35));
  trim(0,.253,level+split*scale,W+.111,.388,.697,neutral);
  trim(0,.253,level+split*scale+.185,W+.193,.076,.76,'#e7e1d2');
  trim(0,.182,h-.171,W+.066,.338,.669,shade(c,.67))
 }
}
export function house(b,detail){
 if(civicExterior(b,detail))return;
 if(b.x===3010&&b.z===1249)return schoolRoof(b,detail);
 if(hdStreetHouse(b,detail))return;
 if(b.middleFront)return b.middleFront(b,detail);
 if(eastTowerFront(b,detail))return;
 if(eastAddition(b,detail)||bridgeQuarter(b,detail)||westFront(b,detail))return;
 const retail=retailKey(b);if(retail){civicFront(b,detail,retail);return}
 const {x,z,h,w,d,i,k}=b,r=seeded(Math.imul(i,733441)+53196);
 const fronts=palettes[k],c=fronts[~~(r()*fronts.length)],rim=k===2?'#dbdfdf':k===3?'#7c898f':'#e7e3d6';
 const nearRoad=k<=2&&closestRoad(x,z,false);
 const hp=heritage(b),special=specialShop(b);
 const housingOnly=(b.x===3421&&b.z===94)||(b.x===3472&&b.z===92);
 const fascia=surveyBand(b);
 const shop=!housingOnly&&!fascia?.service&&(fascia||hp||nearRoad&&nearRoad.d<Math.max(w,d)*.5+19&&(h>=7||h>=5.5&&eatStreet(nearRoad.e)));
 const level=fascia?Math.min(h-.42,fascia.level):shop?4.26:.336,mat=hp?hpMat(b):'tenement'+k;
 
 if(!detail){
  // Eight vertices per façade pair, rather than hundreds of modelled windows.
  for(let j=0;j<4;j++){
   let a=j*PI*.5,dx=Math.round(Math.sin(a)),dz=Math.round(Math.cos(a)),W=j%2?d:w;
   const X=x+dx*w*.5,Z=z+dz*d*.5,n=Math.max(1,Math.round((h-level)/(k===3?4.96:3.16)));
   if(hp)face(X,(h+level)*.5,Z,W,h-level+.022,'#fff',mat,a,Math.max(1,Math.round(W/3.54))/3,Math.max(1,Math.round((h-level)/3.62))/3);
   else shell(b,X,Z,W,dx,dz,level,n,j,c);
   face(X,level*.5-.014,Z,W,level+.07,k===2?'#abbec3':'#9d978c','solid',a);
    if(shop&&!(special&&j===(special===3?1:3))){
    const num=Math.max(1,Math.round(W/10.8)),S=W/num;
    for(let v=0;v<num;v++){
     const t=(v+.5)*S-W*.5;
     if(hp)oldStore(b,v,X+dx*.084+t*dz,Z+dz*.084-t*dx,S,a);
     else labelFace('shoprow',(i*5+j*13+v*7)%56,X+dx*.084+t*dz,2.069,Z+dz*.084-t*dx,S-.03,3.946,a)
    }
   }
  }
  if(special)heritageStore(b,special,false);
  plane(x,h,z,w,d,k===3?'#8ba3b4':'#aca699',k===3?'roofTin':'solid',4.5);
  box(x,h+.21,z,w+.55,.41,d+.55,rim,'solid');
  roofShape(b,c);
  if(h>21){
   box(x,h+1.44,z,Math.min(w*.65,9),2.7,Math.min(d*.72,6.7),'#bcbfbd','fine');
   if(k===2)box(x,h+2.93,z,Math.min(w*.7,9.4),.35,Math.min(d*.75,6.96),'#545f60','fine');
   else if(r()>.66)post(x+1,z,h+2.72,4,.061,'#777675','fine',4)
  }
  if((shop||fascia?.service)&&!special)box(x,level-.045,z,w+1.02,.27,d+.97,'#d8d0bd','solid');
  if(h>12&&k!==3&&hp)for(let y=level+9.7;y<h-1;y+=13.1)box(x,y,z,w+.34,.181,d+.34,shade(rim,.83),'fine');
  if(k!==3)plane(x,.001,z,w+6.53,d+6.53,'#d7d4c9','walk',4.8);
  else plane(x,.002,z,w+3.92,d+4.44,'#bcc4c5','street',7.5);
  return
 }
 if(special){heritageStore(b,special,true);return}
 if(hp){oldTrim(b,fascia,highFascia(b,b.x<2648-b.z*.012?1:3));return}
 if(k===3){
  let W=Math.min(w*.42,8);
  face(x,2.184,z+d*.5+.096,W,4.44,'#87939d','roofTin',0,1,1);
  box(x,4.58,z+d*.5+.658,W+.24,.166,1.48,'#555e67');return
 }
 const q=closestRoad(x,z,false);if(!q||q.d>Math.max(w,d)*.5+37)return;
 const j=Math.abs(q.z-z)>Math.abs(q.x-x)?(q.z>z?0:2):(q.x>x?1:3);
 const a=j*PI/2,s=Math.round(Math.sin(a)),c0=Math.round(Math.cos(a)),W=j%2?d:w;
 const X=x+s*w*.5,Z=z+c0*d*.5;
 const at=(t,f)=>[X+t*c0+s*f,Z-t*s+c0*f];
 const trim=(t,f,y,width,height,depth,C,M='fine')=>{const [U,V]=at(t,f);box(U,y,V,Math.abs(c0)*width+Math.abs(s)*depth,height,Math.abs(s)*width+Math.abs(c0)*depth,C,M)};
 if(fascia?.service){
  // For the street-side civic plaques: plain masonry openings rather
  // than a striped retail canopy cutting across the original lettering.
  const N=Math.max(2,Math.round(W/4.1)),dw=W/N;
  for(let i=0;i<N;i++){
   const t=(i+.5)*dw-W*.5,door=i===Math.floor(N*.5);
   trim(t,.049,door?.967:1.27,dw-.512,door?1.88:1.184,.116,'#394750');
   trim(t,.112,door?.98:1.27,dw-.702,door?1.754:1.032,.046,'#81969b','screenGlass');
   trim(t,.144,door?.984:1.27,.055,door?1.761:1.06,.04,'#535d64')
  }
  return
 }
 if(shop){
  const num=Math.max(1,Math.round(W/10.8)),S=W/num;
  for(let k=0;k<num;k++){
   let t=(k+.5)*S-W*.5;
   if(!fascia&&!oldBlock(...at(t,1.29)))shopTrim(b,at,trim,W,S,t,k,r,a);
   const soffit=fascia?.soffit??2.846;
   if(soffit>=2.446){
    trim(t,.477,soffit,S-.164,.091,.893,k%2?'#505858':'#636456');
    trim(t,.915,soffit-.097,S-.18,.138,.056,k%2?'#947357':'#6c777a')
   }
   trim(t,.335,.103,S-.037,.198,.719,'#beb5a5');
   for(let u of [-1,1])trim(t+u*(S/2-.091),.126,1.47,.178,2.89,.369,'#e1ded2');
   if(k%2===0){trim(t,.106,1.44,.061,2.581,.13,'#2e383e');trim(t+.114,.18,1.16,.034,.416,.05,'#e1c791')}
  }
 }
 const ceiling=highFascia(b,j);
 const above=ceiling?level+Math.ceil((ceiling-level)/3.16)*3.16:level;
 if(h-above>1.52){
  extraFacade(b,at,trim,W,above,a,shop,q.e);
  for(let t of [-W/2+.15,W/2-.15])trim(t,.071,(h+above)/2,.244,h-above,.21,'#cdc6b9');
  elevation(b,at,trim,W,above,a,shop||!!ceiling,c)
 }
}
