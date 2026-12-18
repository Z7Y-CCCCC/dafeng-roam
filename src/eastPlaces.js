// South approach on Yuhong West Road. No apartment identifiers, interiors
// or inferred park furniture. The roof centres below are the local CBRA set.
import {PI,box,beam,post,plane,face,strip,oval,ao,labelFace,sign,seeded} from './siteKit.js';
import {homePaint} from './homePaint.js';
import {eastPaint} from './eastPaint.js';
import {jyRoofs,jyLanes} from './eastData.js';
import {jyGateShops} from './jinyuFrontPlan.js';
import {jinyuFront} from './jinyuFront.js';
import {jinyuWings} from './jinyuWings.js';
export {buildLibrary} from './eastLibrary.js';
const white='#ede6d9';
function arch(k){
 // Paired stone uprights and four bent stainless strips, not a closed
 // motor gate. Leave the entire clear opening usable in both directions.
 for(let side of [-1,1]){
  const x=side*2.395;
  k.solid(x,1.944,-.24,.684,3.888,.717,'#c6ab8f','eastFlamed',1.76);
  box(x,.12,-.24,.721,.228,.77,'#877359','eastFlamed',1.8);
  box(x,3.918,-.24,.757,.088,.79,'#ad9e85','fine');
  for(let y of [.69,1.33,1.97,2.61,3.25])box(x,y,.123,.674,.011,.012,'#80705e','fine');
  if(side<0){
   // No house or contact numbers. Small field of the street plaque only.
   box(x,2.963,.142,.566,.361,.036,'#c9c7bb','fine');
   face(x,2.963,.167,.523,.33,'#182f5a','fine');
   sign('育红西路',x,3.031,.175,.436,.127,0,{w:226,h:67,fg:'#f1efdb'});
   box(x,.92,.137,.261,.133,.033,'#463d33','fine')
  }else{
   face(x,1.656,.141,.479,.675,'#a0cbbf','fine');
   for(let i=0;i<7;i++)box(x,1.896-i*.068,.15,.377-(i%3)*.034,i?.008:.019,.008,i?'#779b8f':'#407c70','fine')
  }
  for(let y of [3.49,3.79])box(x,y,-.2,.834,.048,.54,'#a6a9a4','fine');
  const [X,width]=jyGateShops[side<0?0:1];
  k.solid(X,1.914,-7.8,width,3.84,15.52,'#6e7270','eastBrick',3.05);
  box(X,3.814,-7.8,width+.046,.501,15.59,white,'hdPlaster',2.96);
  box(X,4.088,-7.8,width+.12,.081,15.73,'#a9acab','fine');
  for(let i=0;i<6;i++)box(side*2.712,.48+i*.52,-8,.048,.023,14.73,'#848986','fine');
  ao(x,-.28,2.22,2.02,.075)
 }
 const curve=x=>4.19-.125*x*x;
 for(let i=0;i<4;i++)for(let n=0;n<18;n++){
  const x=-2.48+n*4.96/18,X=x+4.96/18;
  beam([x,curve(x)+.125*i,-.196],[X,curve(X)+.125*i,-.196],.0195,.0195,i%2?'#eeeee6':'#b8bbb8','solid',6)
 }
 for(let i=0;i<4;i++){
  const x=(i-1.5)*1.162;
  sign('金宇景苑'[i],x,curve(x)+.176,-.129,.92,.932,0,{gold:true,font:'STXingkai, KaiTi, STKaiti, serif',weight:500})
 }
 // A raised parking arm and box are visible in the entrance photograph.
 k.solid(-1.79,.524,-10.72,.36,1.042,.4,'#343f44');
 for(let i=0;i<9;i++)box(-1.73,1.072+.304*i,-10.72,.103,.307,.093,i%2?'#bf5744':'#deded0','fine');
 strip(-1.352,-1,-1.352,-14,.072,'#bba76e','base',.057);
 k.name('金宇景苑 · 育红西路南门',0,-6.8,18,25,0);
 k.mark('金宇景苑 · 沿街拱门',-.75,5.68,.109,.257);
 k.mark('金宇景苑 · 住宅巷道',.23,-18.76,.033,.142)
}
function flats(k,x,z,w,d,i){
 // Tile-fronted six-storey blocks, enclosed projecting bays, AC cages and
 // top-floor terraces follow the public gallery, not numbered residences.
 const r=seeded(57049+139*i),F=3.01,n=5+(i%6!==4?1:0),H=n*F+.6;
 const tint=['#d2aa91','#d8b198','#cb9f87','#dec3a8'][i%4];
 const shop=i>25;
 k.solid(x,H/2,z,w,H,d,tint,'eastBrick',3.13);
 box(x,1.627,z,w+.123,3.247,d+.106,shop?'#536d71':'#8e8075','eastBrick',3.1);
 box(x,H-.36,z,w+.327,.57,d+.343,white,'hdPlaster',2.94);
 box(x,H+.071,z,w+.542,.19,d+.636,'#ceccc2');
 box(x,H+.18,z,w-.41,.089,d-.432,'#9d9b94','fine');
 for(let j=1;j<n;j++)box(x,j*F+.243,z,w+.174,.129,d+.181,white,'fine');
 for(let s of [-1,1])for(let X of [x-w/2,x+w/2])box(X,H/2,z+s*(d/2-.049),.173,H,.186,'#eee6dc','fine');
 for(let s of [-1,1]){
  const count=Math.max(3,Math.round(w/3.76)),pitch=w/count;
  for(let j=0;j<count;j++){
   const X=x-w/2+pitch*(j+.5),bay=(j%4===0||j%4===3),extent=bay?(s===1?.71:.37):.036,Z=z+s*(d/2+extent),W=pitch*(bay?.82:.545);
   if(bay){
    box(X,(H+3.41)/2,z+s*(d/2+extent*.465),W+.124,H-3.29,extent+.092,white,'hdPlaster',3.16);
    box(X,3.38,z+s*(d/2+extent*.465),W+.286,.15,extent+.237,'#b7b2a1','fine')
   }
   for(let floor=1;floor<n;floor++){
    const Y=floor*F+1.8,wide=bay&&s===1;
    labelFace('hdPane',~~(r()*16),X,Y,Z+s*.078,W,wide?2.48:1.859,s===1?0:PI);
    if(bay)box(X,Y-1.273,Z,.098+W,.134,.267,'#d4d1c9','fine')
   }
   if(shop&&s===1){
    if(i>=26)continue;
    face(X,1.366,Z+.12,pitch-.16,2.503,'#898d8f','screenGlass');
    box(X,2.886,Z+.188,pitch-.048,.884,.107,'#718484','fine');
    box(X,2.48,Z+.243,pitch-.071,.042,.04,'#bec7bb','fine');
    box(X,2.342,Z+.163,pitch,.112,.47,'#d7d3c8','fine');
    box(X+pitch*.467,1.22,Z+.123,.121,2.44,.134,'#ebdcc9','fine')
   }else if(j%4===1){
    labelFace('hdDoor',(i+j)%3,X,1.379,z+s*(d/2+.09),1.81,2.59,s===1?0:PI);
    box(X,2.764,z+s*(d/2+.279),2.34,.157,.798,'#d4d2c7')
   }else{
    labelFace('hdPane',15,X,1.42,z+s*(d/2+.094),pitch-.214,2.591,s===1?0:PI)
   }
  }
  const countWest=Math.max(1,Math.round(d/6));
  for(let j=0;j<countWest;j++){
   let Z=z+(j-(countWest-1)/2)*d/countWest;
   for(let h=1;h<n;h++)labelFace('hdPane',(i+j+h*3)%16,x+s*(w/2+.081),h*F+1.78,Z,2.043,1.846,s*PI/2)
  }
 }
 for(let j=0,n=Math.max(1,Math.floor(w/17));j<n;j++){
  const u=x+(j-(n-1)/2)*w/n;
  box(u,H+.976,z,4.87,1.72,4.4,white,'hdPlaster',3.5);
  box(u,H+1.899,z,5.078,.177,4.583,'#40505b');
  for(let s of [-1,1])labelFace('hdPane',(i+j)%16,u,H+1.141,z+s*2.211,3.669,1.064,s===1?0:PI)
 }
 k.detail(x,z,8.6,43+w*.47,27,()=>{
  for(let s of [-1,1]){
   const count=Math.max(3,Math.round(w/3.76)),pitch=w/count;
   for(let j=0;j<count;j++){
    const X=x-w/2+pitch*(j+.5),bay=j%4===0||j%4===3,e=bay?(s===1?.71:.37):.036,Z=z+s*(d/2+e+.08);
    if(j%4===1)post(X+pitch*.445,z+s*(d/2+.138),.24,H-.459,.058,'#d2cebe','fine',6);
    for(let h=1;h<n;h++){
     const y=h*F+1.8;
     if(!bay&&(i+j+h)%4===1){
      const xx=X-pitch*.153,zz=Z+s*.154;
      box(xx,y-1.158,zz,.936,.639,.452,'#cecac0','fine');
      labelFace('hdBox',(i+j+h)%4,xx,y-1.158,zz+s*.229,.887,.595,s===1?0:PI)
     }
     if((i+j+h)%3)continue;
     let W=pitch*(bay?.837:.565),H0=bay&&s===1?2.46:1.85;
     for(let f of [-1,1])box(X,y+f*H0/2,Z+s*.125,W,.046,.294,'#919b9b','fine');
     for(let k=0;k<=8;k++)box(X+(k/8-.5)*W,y,Z+s*.248,.025,H0,.023,'#a8b1ad','fine')
    }
   }
  }
 })
}
export function buildJinyu(k){
 homePaint();eastPaint();
 const X=k.s.x,Z=k.s.z;
 // Neutral shared paving only. No guessed ornamental lawn, pavilion or
 // residential interior, and no residential pin is stored in the scene.
 for(let [i,[x,z,w,d]]of [[1810,1134,244,159],[1841,1008,175,101],[1902,1077,57,45]].entries())
  plane(x-X,.006+i*.002,z-Z,w,d,'#d2cec5','plaza',6.41);
 const path=(a,b,w=5.3)=>{
  const [x,z]=[a[0]-X,a[1]-Z],[u,v]=[b[0]-X,b[1]-Z];
  strip(x,z,u,v,w+.47,'#b1afa9','walk',.021,3.67);
  strip(x,z,u,v,w,'#c2c3bc','plaza',.025,5.91);
  oval(x,.026,z,w*.5,w*.5,'#c2c3bc','plaza',14,5.91)
 };
 for(let line of jyLanes){
  for(let j=1;j<line.length;j++)path(line[j-1],line[j],line[0][0]===1758&&line[0][1]===1216.5?4.05:4)
 }
 jyRoofs.forEach(([x,z,w,d],i)=>flats(k,x-X,z-Z,w,d,i));
 arch(k);jinyuFront(k);jinyuWings(k);
 // Only the two crowns visible through the arch (gallery4). Their placement
 // relative to the end of the shop walls is approximate, not surveyed.
 for(const [x,z,h,r]of [[-3.69,-24.14,7.35,3.63],[4.38,-26.8,7.91,3.66]]){
  oval(x,.053,z,.83,.83,'#786551','base',17);
  k.tree(x,z,h,r)
 }
 // A setback between the two occupied frontages is visible through the
 // photographed gate. No vehicle lanes are added to the routing network.
 k.name('金宇景苑 · 公共巷道（示意）',0,-94,25,149,0)
}
