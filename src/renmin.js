// 人民路 × 健康路 → 名都步行街, March–May 2016 references.
// No photography, original advertising or personal data is shipped.
// Roofs, public passages and estimated placement: research/east/人民南路.md.
import {box,plane,face,post,quad,beam,ring,oval,strip,material,mats,canvas,grain,ao} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
import {atlas,nightPaint,F,crown} from './urbanPaint.js';
import {planar,bikeRow,parked} from './streetLife.js';
import {register} from './town.js';
import {pavementHeight} from './kerbs.js';
import {rmPaint,rmCore,rmSign,rmWindow,rmBay,rmText,rmDisplay} from './haipai.js';
import {heritageStore,specialShop} from './highstreet.js';
const ivory='#e5e2d6',brass='#c6a05a',silver='#a3a3a0',led='#ffe3b0',ink='#252f39',slate='#434849',stone='#c9bfb5';
const mall={x:2568.42,z:392.9,r:15.61,a:-.95,b:2.473},round={x:2612.67,z:626.65,r:8.94,a:.305,b:4.2};
// Fields match immutable CBRA centres. The two anchor buildings on the
// opposite side must not get another procedural upper storey over the sign.
const key=new Map([[2541,368,1],[2612,365,2],[2548,436,3],[2609,509,4],[2612,550,5],[2612,585,6],[2581,630,7],[2573,568,8]].map(([x,z,k])=>[x*10000+z,k]));
export function retailKey(b){
 const h=specialShop(b);
 return h?8+h:key.get(b.x*10000+b.z)||0
}
export function retailClear(x,z){
 return x>2504&&x<2636.5&&z>313&&z<465.5||x>2537&&x<2633&&z>=487&&z<641
}
const forecourt={
 bikes:[[2539.44,456.01,6,0],[2578.42,455.18,5,0],[2617.21,447.57,6,-.21],[2617.06,439.78,5,-.193],[2607.21,416.8,4,-.063]],
 trees:[[2533.4,456.85,7.63,3.13],[2561.41,455.4,7.33,3.85],[2582.41,454.04,7.37,3.23],[2615.6,429.23,7.72,3.43],[2629,393.1,8.9,3.48],[2629.8,364.36,7.89,2.89],[2629.6,348.82,7.13,2.37]],
 cars:[],balls:[[2593.74,456.2],[2596.16,456.2],[2606.67,456.2],[2609.82,456.2],[2628,373.92],[2628,377.2],[2628,380.5]]
};
const entry={
 bikes:[[2625.3,515.53,4,-PI/2],[2626.9,539.14,5,-PI/2],[2626.22,633.6,6,-PI/2],[2599.7,596.65,4,PI],[2569.15,617.38,5,.13]],
 trees:[[2626.92,503.65,8.26,3.83],[2627.16,524.79,8.47,3.22],[2626.54,544.32,7.94,3.32],[2627.04,562.31,7.64,3.11],[2625.22,637.58,8.35,3.25]],
 cars:[[2626.39,551.31,1.54,0],[2626.39,554.42,1.54,3],[2626.29,557.26,1.575,7],[2613.23,614.82,2.93,8],[2609.85,614.29,2.94,1],[2606.39,614.12,2.93,4]],
 balls:[[2628.57,601.75],[2628.57,604.45],[2628.57,614.38],[2628.57,617.03],[2601.94,606.41],[2601.94,612.48]]
};
const at=({x,z,r},a,h,v=0)=>[x+Math.sin(a)*(r+v),h,z+Math.cos(a)*(r+v)];
const disk=(x,z,r)=>register('trees',{x,z,r},x,z,r+1.6,r+1.6);
export function reserveRetail(){
 // Collision volumes use the same arc, bollards, parking and tree coordinates
 // as the corresponding visible geometry. No hidden wall across either path.
 for(let c of [round,mall]){
  const n=Math.ceil(c.r*(c.b-c.a)/.414);
  for(let i=0;i<=n;i++){
   const [x,,z]=at(c,c.a+(c.b-c.a)*i/n,0);
   disk(x,z,.118)
  }
 }
 for(let s of [forecourt,entry]){
  for(let [x,z]of s.trees)disk(x,z,.196);
  for(let [x,z]of s.balls)disk(x,z,.296);
  for(let [x,z,a]of s.cars)for(let k of [-1.248,0,1.248])disk(x+Math.sin(a)*k,z+Math.cos(a)*k,.882);
  for(let [x,z,n,a]of s.bikes)for(let i=0;i<n;i++){
   const u=(i-(n-1)*.5)*.883;
   for(let v of [-.412,.406])disk(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a),.319)
  }
 }
 for(let s of [-1,1])disk(2628.57,609.55+s*2.45,.121);
 for(let i=0;i<=6;i++)disk(2622.39,600.59+i*.493,.25);
 for(let x of [2619.07,2622.31])for(let z of [598.51,601.63])disk(x,z,.083);
 disk(2624.62,448.79,.173)
}
function paint(){
 rmPaint();if(mats.rmDrum)return;
 const r=seeded(239618);
 const gloss=material('rmDrum',canvas(1024,768,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(let [t,c]of [[0,'#779bb9'],[.28,'#93b2c9'],[.46,'#a6b5bd'],[.78,'#5e7386'],[1,'#495a6b']])grad.addColorStop(t,c);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  // Several reflected roof lines at different distances. The streaks retain
  // a common horizon across the slices, unlike a repeated window texture.
  for(let j=0;j<34;j++){
   let x=j*31,y=229+79*Math.sin(j/5)+102*r();
   g.fillStyle='rgba(19,42,64,'+(.09+r()*.17)+')';g.fillRect(x,y,31,h-y);
   for(let f=0;f<8;f++){g.fillStyle=r()>.76?'#efe2bc38':'#c3d6df24';g.fillRect(x+3,y+14+f*54,22,28)}
  }
  for(let j=0;j<29;j++){g.fillStyle='#eef5fb17';g.fillRect(r()*w,0,6+r()*37,h)}
  grain(g,w,h,5,r)
 }),{shadow:false});nightPaint(gloss,.052,true);
 const curved=[['SURE SEE','喜视眼镜','#242233','#f7eee3'],['','天 一 美 容 美 发','#d7b874','#912e34']];
 nightPaint(atlas('rmCurve',[1,2,984,137],curved,(g,w,h,[s,t,b,c],i)=>{
  g.fillStyle=b;g.fillRect(0,0,w,h);
  g.fillStyle=c;g.shadowColor='#2e1e2570';g.shadowBlur=3;g.shadowOffsetY=3;
  if(!i){
   g.font='500 53px Georgia,serif';g.fillText('SUR',w*.301,h*.399);
   g.fillStyle='#dec478';g.fillText('E',w*.37,h*.393);
   g.fillStyle=c;g.fillText('SEE',w*.396,h*.716);g.font='500 54px '+F;g.fillText(t,w*.58,h*.633)
  }else{g.font='bold 79px KaiTi,STKaiti,'+F;g.fillText(t,w*.5,h*.54,w*.901)}
  g.shadowBlur=0;g.fillStyle='#fcf9e741';g.fillRect(0,0,w,2.2);g.fillStyle='#03082252';g.fillRect(0,h-4,w,4)
 }),.908);
 nightPaint(atlas('rmPanes',[3,1,256,275],['♫','♩','♪'],(g,w,h,t,i)=>{
  const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,i===0?'#12396d':'#276891');grad.addColorStop(1,i===1?'#5e96b2':'#14233d');g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++){
   g.strokeStyle='#dfedfb73';g.lineWidth=2;
   g.beginPath();g.moveTo(0,88+j*13);g.bezierCurveTo(69,232,151,27,267,146+j*13);g.stroke()
  }
  g.fillStyle='#e5eeea';g.font='110px Georgia,serif';g.fillText(t,w*.47,h*.52)
 }),.26)
}
export {paint as renminPaint};
function siteFurniture(s,detail){
 if(!detail){
  for(let [x,z,a,i]of s.cars)parked(x,z,a,i,z<600?{street:.022}:.0214,false);
  for(let [x,z,h,r]of s.trees){
   crown(x,z,h,r,x%3,'#d0e2b6');box(x,.038,z,1.71,.089,1.69,'#666459','slate');
   plane(x,.09,z,1.456,1.409,'#666c47','grass',1.4)
  }
  for(let [x,z]of s.balls){
   for(let j=0;j<7;j++){
    const r=.293,a=j*PI/7,b=(j+1)*PI/7;
    beam([x,.359-r*Math.cos(a),z],[x,.359-r*Math.cos(b),z],Math.max(.003,r*Math.sin(a)),Math.max(.003,r*Math.sin(b)),'#b2b0a4','solid',9)
   }
   post(x,z,.023,.154,.178,'#898679','solid');ao(x,z,1.23,1.23,.057)
  }
 }else for(let [x,z,n,a]of s.bikes)bikeRow(null,x,z,n,a,.883,Math.max(.031,pavementHeight(x,z)))
}
function ribbon(c,a,b,y,h,e,col,m='solid',u=0,v=1,l=0,t=1){
 quad([at(c,a,y,e),at(c,b,y,e),at(c,b,y+h,e),at(c,a,y+h,e)],col,m,[u,l,v,l,v,t,u,t])
}
function cap(c,a,b,y,from,to,col){
 quad([at(c,a,y,from),at(c,b,y,from),at(c,b,y,to),at(c,a,y,to)],col,'two')
}
function curvedTower(c,detail,shop){
 const n=shop?36:42,H=shop?16.52:21.47;
 const step=(c.b-c.a)/n;
 for(let j=0;j<n;j++){
  const a=c.a+step*j,b=a+step,f=j/n,g=(j+1)/n;
  if(!detail){
   // Atlas cells 2 (optics) and 5 (mall lobby) preserve continuity around
   // the arc. Three curtain-wall mullions frame one recessed display bay.
   const frame=shop?2:5,u=((frame%4)+(j%3+.008)/3)/4,v=((frame%4)+(j%3+.992)/3)/4;
   const bottom=frame<4?.507:.007;
   ribbon(c,a,b,.032,3.241,.005,'#fff','rmDisplay',u,v,bottom,bottom+.486);
   ribbon(c,a,b,3.27,H-3.27,.012,shop?'#d3d4d4':'#a2bad0','rmDrum',f,g);
   cap(c,a,b,H+.333,c.r*.011-c.r,.43,'#898989');
   for(let y of (shop?[3.08,4.85,7.5,10.5,11.1,12.38,14.185,15.783,16.401]:[3.11,4.412,7.88,11.436,15.044,18.675,21.308])){
    ribbon(c,a,b,y,.108,.079,shop?'#655951':'#b9ab8e');
    ribbon(c,a,b,y+.11,.025,.1,ivory,'fine')
   }
   let [x,,z]=at(c,a,.1,.081);
   post(x,z,.15,H-.124,shop?.041:.083,shop?'#534e4b':'#bcad98','solid',5);
   if(shop){
    const U=(j%12+.031)/12,V=(j%12+.967)/12;
    for(let i=0;i<2;i++){
     const y=i?7.519:3.076,h=i?1.339:1.924,v=i?.231:.462;
     ribbon(c,a,b,y,h,v,'#fff','rmCurve',U,V,i?.012:.511,i?.489:.99);
     cap(c,a,b,y,0,v,'#493e37');cap(c,a,b,y+h,v,0,'#71635a');
    }
    ribbon(c,a,b,2.789,.264,.19,'#2d252b','fine');
    for(let f=0;f<3;f++)ribbon(c,a,b,16.355+f*.28,.167,.421-f*.084,'#d1b479','solid');
    ribbon(c,a,b,16.27,.794,.17,'#493c30','solid')
   }else{
    ribbon(c,a,b,3.26,1.245,.329,'#504941','solid');
    ribbon(c,a,b,4.557,.113,.35,brass,'litDecor');
    if(j%3===0){
     let [x,,z]=at(c,a,0,.167);
     post(x,z,4.446,H-4.28,.146,'#a3947c','solid',7)
    }
    ribbon(c,a,b,21.319,.413,.427,'#d3b98f','solid')
   }
  }else{
   ribbon(c,a,b,.136,.248,.082,'#887970');
   ribbon(c,a,b,1.254,.041,.084,shop?'#aaa6a0':'#ceb997');
   if(shop)ribbon(c,a,b,2.86,.034,.218,'#e65246','litDecor');
   else for(let h of [4.43,11.554,18.65])ribbon(c,a,b,h,.049,.184,'#ffd696','litDecor');
   if(j%3===0){
    let [x,,z]=at(c,a,.23,.118);post(x,z,.23,2.863,.068,silver,'fine',6)
   }
  }
 }
 // Double-leaf glazed entrance beneath a real projecting fascia. Its
 // entire threshold is at the outside of the arc's continuous collision.
 const az=shop?2.283:.834,[mx,,mz]=at(c,az,.1,.036),front=planar(mx,mz,az);
 const wide=shop?3.747:5.24,depth=shop?1.066:1.611;
 if(!detail){
  front.B(0,1.559,.038,wide,3.099,.146,'#292929','solid');
  rmDisplay(front,0,1.539,.116,wide-.226,2.91,shop?2:5);
  front.B(0,3.036,depth*.5-.19,wide+.708,.191,depth+.58,shop?'#372d34':'#8d8578','solid',true);
  front.B(0,2.935,depth*.82,wide+.452,.052,.168,led,'litDecor',true);
  for(let s of [-1,1]){
   front.B(s*(wide/2-.048),1.527,.102,.127,3.049,.295,shop?'#554952':'#c6b495');
   front.B(s*.138,1.272,.152,.038,.945,.071,'#e9cc98')
  }
  for(let k=0;k<2;k++)front.B(0,.047+k*.069,.24-.186*k,wide+.16,.089,.699,'#b8ada2');
 }else{
  for(let k=-2;k<=2;k++){
   const x=k*(wide/4-.08);
   front.B(x,2.962,depth*.602,.049,.061,depth*.762,silver);
   front.B(x,2.907,depth*.645,.298,.033,.143,led,'litDecor',true)
  }
 }
 // Exposed support grids behind individual roof letters, never a fake gateway.
 const lines=shop?[['纽约纽约',17.94,1.27,1.59,2.283]]:[['盐阜人民商场',24.852,2.346,3.569,.834],['大丰购物中心',22.557,1.344,2.243,.824]];
 for(let [text,y,size,l,theta]of lines){
  for(let i=0;i<text.length;i++){
   const a=theta+(i-(text.length-1)/2)*l/c.r;
   const [x,,z]=at(c,a,y,.46),P=planar(x,z,a);
   if(!detail)rmText(P,text[i],0,y,.127,0,size);
   else{
    for(let s of [-1,1]){
     const u=s*size*.414;
     P.B(u,(y+size*.56+H)*.5,-.116,.049,y+size*.56-H,.046,'#716d66');
     P.L(u,H-.142,-1.583,u,y+.053,-.118,.031,'#716d66')
    }
    for(let f of [-.447,0,.472])P.B(0,y+f*size,-.13,l+.091,.059,.055,'#817a73')
   }
  }
 }
}
function apertures(P,w,h,H,rise,color,detail,style=0){
 let count=Math.round(w/(style===2?4.39:3.41)),W=w/count;
 for(let j=0;j<count;j++){
  let u=(j+.5-count/2)*W;
  if(!detail){
   P.B(u,(h+H)*.5,.021,W,H-h,.124,color);
   rmWindow(P,u,(h+H)*.5,.095,W*(style===0?.73:.981),rise,(j%4===1?4:style===0?1:2));
   P.B(u,(h+H+rise)*.5+.043,.136,W*(style===0?.82:1),.133,.287,ivory);
   P.B(u,(h+H-rise)*.5-.043,.137,W*(style===0?.8:1),.143,.311,silver);
  }else if(style===0&&j%3===2){
   const y=(h+H-rise)*.5+.44;
   P.B(u,y,.29,W*.69,.042,.087,slate);
   for(let s of [-1,0,1])P.B(u+W*.31*s,y-.162,.293,.044,.475,.053,slate);
   if(j%5===2){
    P.B(u+W*.31,y+.19,.38,.973,.657,.515,'#dfd9cc');
    P.A('rnUnit',0,u+W*.31,y+.191,.65,.954,.616)
   }
  }else if(style!==0){
   P.B(u-W*.5,h+(H-h)/2,.153,.105,H-h+.12,.158,slate)
  }
 }
}
function mallCentre(b,detail){
 if(!detail){
  rmCore(b,21.42,'#d8cebc','ES');
  for(let [x,z,a,w]of [[2541,403,0,75],[2578.5,368,PI/2,70]]){
   const P=planar(x,z,a);
   for(let j=0;j<4;j++)apertures(P,w,4.4+j*4.262,8.67+j*4.262,3.334,'#cfc3aa',false,2);
   for(let i=0;i<8;i++)rmBay(P,(i-3.5)*w/8,w/8,'',false,'#a79071');
   P.B(0,21.378,.45,w+.52,.46,.955,ivory);
   P.B(0,4.616,.877,w+.49,.241,1.855,'#9c8c73','solid',true)
  }
  plane(2555,.019,415,97,24.16,'#c8bfb3','plaza',6.37)
 }else{
  for(let [x,z,a,w]of [[2541,403,0,75],[2578.5,368,PI/2,70]]){
   const P=planar(x,z,a);
   for(let j=0;j<8;j++)P.B((j-3.5)*w/8,4.475,1.688,w/8-.41,.038,.088,led,'litDecor')
  }
 }
 curvedTower(mall,detail,false)
}
function eastWing(b,detail){
 const {x,z,w,d}=b,E=planar(x+w/2,z,PI/2),S=planar(x,z+d/2,0);
 if(!detail){
  rmCore(b,13.739,'#d2c4b2','ES');
  plane(2622,.018,365.2,21.77,90.183,'#c4bfb6','walk',4.36);
  for(const [P,W,n] of [[E,d,23],[S,w,6]]){
   P.B(0,8.69,.095,W+.034,8.919,.189,'#d1beaa');
   P.B(0,6.494,.22,W-.065,4.317,.137,'#233d75');
   const unit=W/n;
   for(let i=0;i<n;i++){
    const q=(i+.5-n/2)*unit;
    rmWindow(P,q,5.995,.299,unit-.189,2.89,4);
    if(i<Math.min(9,n-1)&&i!==0)P.A('rmPanes',i%3,q,10.292,.22,unit*.823,2.782);
    else rmWindow(P,q,10.292,.22,unit*.806,2.786,1);
    P.B(q,11.863,.366,unit*.845,.231,.542,ivory,'solid',true)
   }
   P.B(0,8.109,.28,W+.021,1.498,.297,'#1d3c78');
   for(let y of [7.41,8.813])P.B(0,y,.44,W+.033,.071,.112,brass,'fine',true);
   P.B(0,13.77,.526,W+.831,.345,1.481,'#7f807b','solid',true);
   P.B(0,13.655,1.246,W+.864,.055,.06,led,'litDecor')
  }
  rmSign(E,'TUOFU    COFFEE',-25.66,8.103,.521,18.778,1.263);
  rmSign(S,'TUOFU    COFFEE',1.787,8.1,.521,15.132,1.258);
  rmSign(E,'咖啡',-39.16,8.103,.521,5.361,1.258)
 }
 // Street to the south-west, no unrelated cinema signage on the top floor.
 for(let [start,end,name,color]of [
  [-44.5,-35.811,'SURE SEE  喜视眼镜',ink],[-35.811,-27.25,'中国移动','#365f8f'],[-27.25,-22.83,'','#22252a'],
  [-22.83,-18.616,'4G','#dea42d'],[-18.616,-11.13,'','#792931'],[-11.13,-3.177,'银楼','#ac8049'],[-3.177,5.02,'JOEONE','#232328'],
  [5.02,14.52,'','#695754'],[14.52,22.36,'','#7c8d98'],[22.36,32.61,'','#8c8f87'],[32.61,44.5,'','#858783']
 ])rmBay(E,(start+end)*.5,end-start,name,detail,color);
 for(let j=0;j<3;j++)rmBay(S,(j-1)*8,8,j===2?'SURE SEE  喜视眼镜':'',detail,j===2?ink:'#a4805c')
}
function southWing(b,detail){
 const {x,z,w,d}=b,S=planar(x,z+d/2),E=planar(x+w/2,z,PI/2);
 if(!detail){
  rmCore(b,13.589,'#d4c9b9','ES');
  plane(2580.82,.017,437.74,102.81,49.38,'#c9bfad','plaza',3.94);
  plane(2530.92,.021,451.59,49.779,22.496,'#cabda9','plaza',3.94);
  plane(2614.57,.023,435.59,34.7,53.93,'#cdc2b2','plaza',4.31);
  plane(2592.57,.015,390.41,25.32,69.32,'#ccc1b7','walk',3.78);
  for(let j=0;j<9;j++){
   const X=2592.11+j*4.12;
   strip(X,412.761,X,460.01,.189,'#a69788','slate',.026,2.53)
  }
  for(let i=0;i<11;i++)strip(2590.37,415.04+i*4.024,2630.29,415.04+i*4.024,.152,'#a69788','slate',.027,3.4);
  for(const [P,W] of [[S,w],[E,d]]){
   for(let j=0;j<2;j++)apertures(P,W,4.408+4.226*j,8.633+4.226*j,3.308,'#beb7ac',false,1);
   P.B(0,13.669,.522,W+1.057,.347,1.271,slate,'solid',true);
   P.B(0,13.489,1.133,W+1.074,.052,.064,ivory);
   P.B(0,8.102,.214,W+.047,1.034,.257,'#4e4742')
  }
  rmSign(S,'川悦自助餐厅',33.153,8.109,.463,16.027,1.051);
  rmSign(E,'川悦自助餐厅',-6.342,8.109,.463,8.927,1.051);
  rmText(S,'环球娱乐会所',-24.741,14.693,.357,2.914,1.696)
 }
 for(let j=0;j<9;j++){
  const u=(j-4)*w/9;
  rmBay(S,u,w/9,j===8?'步森':'',detail,j===8?'#3b3839':j<3?'#374f74':'#a39687')
 }
 for(let j=0;j<3;j++)rmBay(E,(j-1)*d/3,d/3,'',detail,j===0?'#2e2d2d':'#69443d');
 if(detail){
  for(let [P,W] of [[S,w],[E,d]])for(let j=0;j<2;j++)apertures(P,W,4.408+4.226*j,8.633+4.226*j,3.308,'#beb7ac',true,1);
  for(let j=0;j<6;j++){
   const u=-24.741+(j-2.5)*2.914;S.B(u,14.493,.222,.078,2.486,.062,slate);S.L(u,15.204,.186,u,13.862,-1.5,.033,silver)
  }
  // The square has one high-mast cluster; decorative stone balls keep
  // two routes into the plaza open. No modern red sculpture in 2016.
  const X=2624.62,Z=448.79;
  post(X,Z,.04,16.22,.167,'#565b5e','solid',9);
  ring(X,16.23,Z,1.941,1.941,1.82,1.82,slate,'two',0,TAU,16);
  for(let j=0;j<12;j++){
   const a=j*PI/6,P=planar(X,Z,a);
   P.B(0,16.418,1.907,.637,.447,.245,ink);
   P.F(0,16.388,2.041,.549,.344,led,'litDecor');
   if(j%3===0)P.L(0,15.24,0,0,16.233,1.861,.042,slate)
  }
 }
 siteFurniture(forecourt,detail)
}
function clothesFront(b,detail,k){
 const {x,z,d,w}=b,E=planar(x+w/2,z,PI/2),corner=k===6;
 const h=k===4?11.034:corner?12.045:14.884;
 if(!detail){
  rmCore(b,h,corner?'#d4c5ad':'#d8ceb5',corner?'ES':'E');
  plane(2623.32,.022,z,14.87,d+.31,'#c3bfb1','plaza',5.34);
  E.B(0,h+.013,.199,d+.384,.313,.548,ivory);
  if(k===5){
   rmText(E,'天上人间',-3.25,h+1.187,.151,2.884,1.853);
   E.B(8.94,6.14,.282,12.04,3.488,.354,'#813d30');
   for(let j=0;j<4;j++){
    const u=4.411+j*2.94;
    E.A('rmArch',2,u,5.474,.486,2.581,2.137)
   }
   rmSign(E,'美容美发',8.939,7.19,.557,11.917,1.025)
  }
 }
 const n=k===5?3:2;
 for(let i=0;i<n;i++)apertures(E,d,4.36+i*(h-4.36)/n,4.36+(i+1)*(h-4.36)/n,(h-4.36)/n*.667,k===4?'#e0e1da':'#ddcfac',detail,0);
 if(k===4){
  for(let [u,W,t,c]of [[-11.97,7.05,'','#262729'],[-4.431,8.017,'EICHITOO','#dddcd8'],[4.672,10.171,'','#ae9070'],[12.636,5.709,'','#b5b1a9']])rmBay(E,u,W,t,detail,c);
  if(!detail)E.B(0,7.258,.433,30.937,.158,.701,'#c3b69b','solid',true)
 }else if(k===5){
  for(let [u,W,t,c]of [[-12.06,5.827,'意尔康','#a92730'],[-6.156,5.932,'mogao','#544d4a'],[-1.548,3.18,'','#ddded6'],[4.129,8.084,'Meters/bonwe','#2a2927'],[11.653,6.653,'华夏百信手机连锁','#be8628']])rmBay(E,u,W,t,detail,c);
  if(detail)for(let j=0;j<4;j++){
   const u=-3.25+(j-1.5)*2.884;
   E.B(u,h+1.106,.046,.049,2.168,.051,slate);E.L(u,h+1.62,.042,u,h,-1.39,.038,silver)
  }
 }else{
  const S=planar(x,z+d*.5,0);
  rmBay(E,-1.363,8.195,'HUAWEI',detail,'#dedddd');
  rmBay(E,4.136,2.699,'',detail,'#dddfda');
  for(let j=0;j<4;j++)rmBay(S,(j-1.5)*7,7,j===3?'HUAWEI':'',detail,j>1?'#d4d3d0':'#7f7068');
  for(let i=0;i<2;i++)apertures(S,28,4.46+3.77*i,8.225+3.77*i,2.648,'#d4c5ae',detail);
  if(!detail){
   rmSign(E,'罗马情缘  婚纱摄影',-.937,7.395,.446,8.872,1.108);
   // The only transcribed text is the historical offer. No phone number,
   // area, price or other identifying advertisement detail is recreated.
   E.B(0,h+1.434,.099,d+.065,2.755,.173,'#a63c44','solid',true);
   S.B(0,h+1.434,.096,w+.067,2.755,.173,'#a63c44','solid',true);
   rmSign(S,'罗马情缘  婚纱摄影',7.273,7.294,.48,11.91,1.163);
   rmSign(E,'整层出租或出售',0,h+1.431,.281,10.854,2.58);
   rmSign(S,'整层出租或出售',5.91,h+1.44,.271,15.899,2.537);
   for(let j=0;j<4;j++)S.B(-13.824+j*2.371,h+1.418,.191,.036,2.641,.046,'#95343d')
  }
 }
}
function innerLane(b,detail){
 const S=planar(b.x,b.z+b.d/2);
 if(!detail)rmCore(b,12.141,'#d4cbb8','S');
 for(let j=0;j<6;j++)rmBay(S,(j-2.5)*6,6,'',detail,['#7b603f','#9b7356','#74685b'][j%3]);
 for(let i=0;i<2;i++)apertures(S,36,4.409+i*3.79,8.19+i*3.79,2.697,'#dbd1bb',detail)
}
function mingdu(b,detail){
 const {x,z,w,d}=b,N=planar(x,z-d/2,PI),E=planar(x+w/2,z,PI/2);
 if(!detail){
  rmCore(b,13.433,'#c9baa6','EN');
  N.B(0,12.793,.257,w,.593,.553,'#548090');
  for(let j=0;j<3;j++)N.B(0,4.429+j*4.011,.325,w,.113,.672,ivory,'solid',true);
  for(let y of [4.717,12.816])N.B(0,y,.573,w,.073,.067,led,'litDecor');
  E.B(0,9.48,.046,d,9.84,.259,'#e3e2d8');
  E.B(0,13.469,.167,d,.591,.495,'#5b8390');
  rmWindow(E,-6.415,9.731,.21,4.116,4.796,4);
  rmSign(E,'天一美容美发',-6.049,7.928,.449,5.863,1.398);
  // A broad, unbroken paved route to the west, not a portal painted
  // on a solid building. Keep the unknown interior traders anonymous.
  plane(2579.58,.0214,609.63,99.819,24.77,'#d7cfc2','plaza',4.66);
  plane(2611.67,.0234,600.82,36.7,21.6,'#d8cebe','plaza',4.77);
  plane(2624.134,.0213,626.81,10.029,24.38,'#c8bfb0','walk',3.61);
  for(let i=0;i<4;i++)strip(2533.33,604.29+i*3.58,2629.85,604.29+i*3.58,.293,'#ae867e','plaza',.0296,3.55);
  for(let j=0;j<15;j++){
   const X=2535.72+j*6.536;
   strip(X,601.14,X,619.17,.247,'#b89284','plaza',.0304,3.411)
  }
  for(let s of [-1,1]){
   const Z=609.55+s*2.45;post(2628.57,Z,.015,.881,.072,'#bd422e','solid',7);
   for(let j=1;j<4;j++)post(2628.57,Z,j*.201,.085,.077,ivory,'solid',7)
  }
  // Small paired street canopy documented on the north half of the
  // entrance. No identifying copy, no invented second row of stores.
  for(let x of [2619.07,2622.31])for(let z of [598.51,601.63])post(x,z,.024,2.475,.042,ivory,'solid',6);
  const peak=[2620.69,3.273,600.07];
  const corners=[[2618.75,2.476,598.24],[2622.64,2.476,598.24],[2622.64,2.476,601.93],[2618.75,2.476,601.93]];
  for(let j=0;j<4;j++){
   const a=corners[j],b=corners[(j+1)%4];quad([a,b,peak],'#bc625e','two');
   quad([a,b,[b[0],2.2,b[2]],[a[0],2.2,a[2]]],'#efe1ce','two')
  }
  box(2622.39,.517,602.076,.451,1.021,3.162,'#c6937c','solid');
  plane(2620.81,.048,600.61,4.535,5.79,'#ad4844','plaza',2.43)
 }
 for(let i=0;i<2;i++)apertures(N,76,4.473+4.001*i,8.468+4.001*i,2.984,'#dbd9d1',detail,1);
 for(let j=0;j<12;j++)rmBay(N,(-5.5+j)*w/12,w/12,'',detail,['#86665b','#928577','#d5d2c7','#817e7a'][j%4]);
 rmBay(E,-5.657,6.496,'金大福',detail,'#b58b4d');
 curvedTower(round,detail,true);
 siteFurniture(entry,detail)
}
export function civicFront(b,detail,k){
 paint();
 if(k===1)mallCentre(b,detail);
 else if(k===2)eastWing(b,detail);
 else if(k===3)southWing(b,detail);
 else if(k<=6)clothesFront(b,detail,k);
 else if(k===7)mingdu(b,detail);
 else if(k===8)innerLane(b,detail);
 else heritageStore(b,k-8,detail)
}

