import {mallFair} from './fair.js';
import {wuyueElevation} from './wuyueElevation.js';
import {retailInside} from './retailElevation.js';
import {finishDeck} from './retailFinish.js';
import {islandPaint,plinth,wrapping,caseTrim,finishTravel} from './retailIslands.js';
import {topArt} from './retailStock.js';
import {attract} from './retailIdentity.js';
import {installLift} from './wyLift.js';
import {jiajiayue} from './jiajiayue.js';
import {childWorld,restaurant,ceilingFlowers} from './anchorShops.js';
import {quickMeal} from './quickMeals.js';
import {wyBase as base,wyRise as H} from './liftPlan.js';
// Curved shell, pink multi-storey arch gallery and the themed floors of Lianxin Court.
import {T,sim,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,PI,TAU,clamp,seeded,sites,atlas,nightPaint,labelFace,F,sign,placard,railing,stair,hip,planter,doors,timber,chunkGroup} from './siteKit.js';
import {floorTile,retailPaint,stallBay,shopModels,table,diskTop,pot,screenRoom} from './retail.js';
const ivory='#f4ede0',peach='#d09387',rose='#c48379',glow='#ffe6ad',trim='#a6805d',gold='#b68b4c',cedar='#896344',glass='#c2d7d8',grey='#5e686b',shadow='#262b30';
const side=['#b68a54','#e4aba8','#7094ad','#b4826a'];
function arc(x,y,z,w,h,depth,rot,C,mat='litWall',wire=false){
 const s=Math.sin(rot),c=Math.cos(rot);
 const pt=(angle,r,d)=>[x+Math.cos(angle)*(w/2+r)*c+s*d,y+Math.sin(angle)*(h+r),z-Math.cos(angle)*(w/2+r)*s+c*d];
 for(let i=0;i<18;i++){
  const a=i/18*PI,b=(i+1)/18*PI;
  const sa=pt(a,0,depth),sb=pt(b,0,depth),sc=pt(b,.225,depth),sd=pt(a,.225,depth);
  quad([sa,sb,sc,sd],C,'two');quad([pt(a,0,0),pt(b,0,0),sb,sa],shade(C,.88),'two');
  if(wire)beam(pt(a,-.042,depth+.025),pt(b,-.042,depth+.025),.031,.031,'#ffe7c7','coveLamp',5)
 }
}
// Decorative milu already on this plinth: shaped casting, tapered joints
// and an understated brushed-metal response instead of uncapped tubes.
function milu(mid,y){
 const M='wyCasting',gold='#d89e55',brown='#bb7c42',pale='#ecc283',hoof='#5d3928';
 if(!mats[M]){
  const mat=material(M,null,{shadow:true,side:T.DoubleSide});
  nightPaint(mat,.235);const before=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=> 'wy-cast-bronze-v1';
  mat.onBeforeCompile=(s,gl)=>{
   before.call(mat,s,gl);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 V=normalize(vViewPosition),R=inverseTransformDirection(reflect(-V,normalize(normal)),viewMatrix);
    float rim=pow(1.-clamp(dot(normal,V),0.,1.),2.24);
    float upper=smoothstep(-.24,.56,R.y),strip=exp(-pow(abs(R.y-.24)*13.,2.));
    float key=pow(max(0.,dot(R,normalize(vec3(-.3,.63,-.67)))),10.);
    vec3 castTone=diffuseColor.rgb;
    outgoingLight=mix(outgoingLight,castTone,.17);
    outgoingLight+=castTone*(.038+.214*upper+.519*strip+.264*rim)+vec3(.59,.39,.18)*key;
    #include <opaque_fragment>`)
  }
 }
 const at=(x,h,z=0)=>[x,h,mid+z];
 function volume(x,h,z,rx,ry,rz,c,tilt=0,n=12){
  const co=Math.cos(tilt),si=Math.sin(tilt),m=~~(n*.625);
  function shape(i,j){
   const a=TAU*i/n,b=PI*(j/m-.5);
   const X=Math.cos(a)*Math.cos(b),Y=Math.sin(b),Z=Math.sin(a)*Math.cos(b);
   let l=Math.hypot(X/rx,Y/ry,Z/rz);
   return [at(x+X*rx*co-Y*ry*si,h+Y*ry*co+X*rx*si,z+Z*rz),[(X/rx*co-Y/ry*si)/l,(Y/ry*co+X/rx*si)/l,Z/rz/l]]
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const f=[shape(i,j),shape(i,j+1),shape(i+1,j+1),shape(i+1,j)];
   quad(f.map(a=>a[0]),c,M,undefined,f.map(a=>a[1]))
  }
 }
 function tube(path,c,n=8){
  for(let i=0;i<path.length-1;i++){
   const a=path[i],b=path[i+1];
   beam(at(...a),at(...b),a[3],b[3],c,M,n);
   if(i>0)volume(a[0],a[1],a[2],a[3],a[3]*1.03,a[3],c,0,7)
  }
 }
 volume(-.117,2.536,0,1.536,.712,.621,brown,.042,20);
 volume(-.976,2.53,0,.69,.755,.596,brown,-.074,14);
 volume(.831,2.593,0,.577,.835,.583,gold,.045,14);
 volume(1.108,3.313,0,.436,1.036,.47,gold,-.391,14);
 volume(1.636,4.141,0,.547,.403,.379,gold,-.244,14);
 volume(2.011,3.992,0,.467,.232,.251,brown,-.245);
 volume(2.359,3.926,0,.118,.148,.205,hoof,-.2,9);
 tube([[-1.383,2.793,0,.186],[-1.63,2.368,0,.141],[-1.723,1.92,-.042,.033]],gold);
 for(let s of [-1,1]){
  const m=.36*s;
  volume(1.412,4.49,.346*s,.335,.115,.139,pale,-.521,10);
  volume(1.797,4.216,.343*s,.094,.073,.041,hoof,-.11,9);
  volume(1.819,4.239,.378*s,.019,.017,.012,'#ffdf95',0,7);
  volume(-.918,2.318,m,.45,.725,.317,brown,-.316);
  let dx=.146*s;
  tube([[-.918,2.4,m,.334],[-.8+dx,1.873,m,.219],[-1.146+dx,1.33,m,.118],[-1.02+dx,.714,m,.072],[-.953+dx,.523,m,.108]],brown,9);
  volume(-.914+dx,.592,m,.167,.087,.133,hoof,-.037,9);
  volume(.786,2.387,m,.295,.654,.249,gold,-.064);
  tube([[.786,2.34,m,.222],[.847-dx,1.761,m,.15],[.883-dx,1.395,m,.113],[.785-dx,.783,m,.072],[.865-dx,.533,m,.1]],gold,9);
  volume(.919-dx,.592,m,.166,.088,.123,hoof,-.072,9);
  tube([[1.564,4.424,.198*s,.118],[1.354,4.895,.475*s,.11],[1.027,5.234,.889*s,.088],[.67,5.787,1.152*s,.073],[.479,6.091,1.36*s,.048],[.229,6.438,1.42*s,.006]],pale);
  tube([[1.347,4.84,.457*s,.077],[1.727,5.205,.733*s,.053],[1.927,5.65,.786*s,.008]],pale);
  tube([[1.009,5.222,.886*s,.059],[.536,5.382,.776*s,.046],[.118,5.787,.77*s,.006]],pale);
  tube([[.668,5.732,1.145*s,.059],[.99,6.023,1.258*s,.05],[1.098,6.426,1.34*s,.005]],pale);
  tube([[.446,6.11,1.361*s,.039],[.068,6.245,1.546*s,.009]],pale)
 }
 // Set the name into the base on a framed, supported plaque.
 const z=mid+3.592;
 for(let s of [-1,1])box(s*.84,.751,z-.074,.071,.473,.084,'#8f744d',M);
 box(0,1.046,z,2.604,.613,.148,'#e6bd7d',M);
 box(0,1.046,z+.08,2.549,.558,.026,'#5f4735','litWall');
 sign('连 心 庭',0,1.045,z+.099,1.671,.424,0,{fg:'#fff1bf',shadow:false});
 ring(0,y+.25,mid,4.291,4.291,4.24,4.24,'#ffe2ad','coveLamp',0,TAU,68);
 ring(0,y+.406,mid,3.968,3.968,3.921,3.921,'#deae71',M,0,TAU,64)
}
function atriumShell(k){
 for(let floor=0;floor<4;floor++){
  const y=base+floor*H;
  floorTile(k,0,-41.55,118.134,24.956,y);
  floorTile(k,0,-105.524,118.133,31.177,y);
  for(let s of [-1,1])floorTile(k,s*38.544,-72,41.128,36.144,y);
  if(floor===0)floorTile(k,0,-72,36.05,36.08,y);
 }
 atriumRoof()
}
function atrium(k,models){
 const x0=18,zA=-54,zB=-90,D=zA-zB,mid=(zA+zB)*.5;
 const t=seeded(25267);
 for(let floor=0;floor<4;floor++){
  const y=base+floor*H,Y=y+H,accent=side[floor];
  for(let x of [-51,-37,-23,-9,9,23,37,51])for(let z of [-49.895,-95.1]){
   post(x,z,y,H,.329,'#e0d6c8','litWall',12);k.circle(x,z,.315,Y,y);
   for(let v of [.25,H-.19])post(x,z,y+v,.127,.379,'#c29a66','litDecor',12)
  }
  for(let s of [-1,1]){
   // Side galleries have deep pink arches and a brass / glass balustrade.
   let X=x0*s;
   if(floor){
    railing(k,X,zA,X,zB,y);
    box(X,y-.436,mid,.416,.912,D+1.14,'#f2e8e0','litWall');
    box(X-s*.21,y-.753,mid,.071,.26,D+1.16,'#a9824f','litWall');
    box(X-s*.255,y-.811,mid,.058,.048,D+1.16,'#ffda91','coveLamp');
    box(X-s*.24,y-.882,mid,.174,.055,D+1.16,'#d1ab79','litWall')
   }
   for(let j=0;j<=4;j++){
    const z=zA-j*9;
    post(X,z,y,H,.163,peach,'litWall',12);k.circle(X,z,.166,Y,y);
    post(X,z,y,.454,.235,rose,'litWall',12);
    if(j<4)arc(X,y+2.603,z-4.5,8.805,1.768,.117,-s*PI*.5,peach,'litWall',true)
   }
   for(let z of [zA,zB]){
    for(let i=0;i<3;i++)if(i!==1||z===zB){
     let u=X-s*(i+.5)*5.622;
     if(Math.abs(u)<5)continue;
     arc(u,y+2.69,z,5.381,1.664,.115,z===zA?PI:0,peach,'litWall',true);
    }
    if(floor){
     let a=z===zA?[s*8.53,s*3.78]:[s*8.53,s*3.78];
     const rail=(l,r)=>railing(k,l,z,r,z,y,true);
     rail(s*18,s*9.92);rail(s*6.87,0);
     box(s*9,y-.406,z,18.123,.809,.451,ivory,'litWall');
     box(s*9,y-.707,z,18.041,.236,.472,'#b08d5e','litWall');
     box(s*9,y-.782,z,18.051,.05,.485,'#ffdf9d','coveLamp');
     box(s*9,y-.833,z,18.049,.043,.559,'#dbb67d','litWall')
    }
   }
   for(let j=0;j<6;j++){
    const z=-45.4-j*10.451;
    if((floor===2&&s>0||floor===3&&s<0)&&j>=1&&j<=3)continue;
    if(!j&&!floor){quickMeal(k,s*53.97,z,y,10.336,9.86,-s*PI*.5,s===1?0:1);continue}
    stallBay(k,s*53.97,z,10.336,9.86,y,-s*PI*.5,floor*8+(j+(s===1?2:0))%8,models)
   }
   for(let j=0;j<3;j++){
    const x=s*(15.92+j*11.267);
    stallBay(k,x,-35.25,11.23,8.705,y,PI,floor*8+(j+(s===1?3:0))%8,models);
    if(floor<3||j>0)stallBay(k,x,-115.56,11.23,9.512,y,0,floor*8+(j+(s===1?5:1))%8,models)
   }
   for(let j=0;j<4;j++){
    let z=-58.32-j*9.063;
    if(j%2===0){k.seat(s*22.417,z,-s*PI/2,y+.032);pot(s*22.39,y,z+2.351,1.92,'#bdb7a7')}
    else if(floor!==3){planter(k,s*23.3,z,2.514,3.747,y);pot(s*23.37,y+.643,z,1.89)}
   }
   if(floor<3){
    stair(k,s*8.36,zA+.27,zB-.28,y,Y,2.892,'#859298','#31333b',true);
    finishTravel(s*8.36,zA+.27,zB-.28,y,Y,2.892,true);
    // Inset travelator spans, with strong linear safety lighting.
    for(let a of [-1,1])beam([s*8.36+a*1.369,y+.16,zA+.23],[s*8.36+a*1.369,Y+.16,zB-.232],.033,.033,'#b5eada','coveLamp',6);
    labelFace('floorsRetail',floor+1,s*8.355,y+1.536,zA-.057,.78,.596)
   }else{
    railing(k,s*9.92,zA,s*6.87,zA,y);box(s*8.35,y+.915,zA,.678,.261,.036,'#e89873','litDecor')
   }
   // Department islands, surrounded by open cross passages.
   for(let j=0;j<3;j++){
    const x=s*35,z=-55.352-j*17.277;
    k.solid(x,y+.454,z,7.198,.899,5.754,floor===0?'#946743':accent,'litWall');
    box(x,y+.925,z,7.304,.091,5.831,ivory,'litWall');
    plinth(x,y,z,7.198,5.754,.875,floor<2);
    if(!floor){
     box(x,y+1.26,z,7.089,.61,5.751,glass,'frontPane');
     caseTrim(x,y+.972,z,7.089,5.751,.593);
     for(let a=-4;a<=4;a++)for(let b of [-1,1]){
      box(x+a*.718,y+1.059,z+b*2.129,.512,.18,.519,'#653630','litWall');
      topArt('islandArt',22,x+a*.718,y+1.152,z+b*2.129,.509,.515,b>0?0:PI);
      ring(x+a*.718,y+1.167,z+b*2.129,.186,.194,.145,.153,'#ffd576','litDecor',0,TAU,13)
     }
    }else if(floor===1){
     for(let j=0;j<9;j++)pot(x+(j%3-1)*1.776,y+.967,z+(~~(j/3)-1)*1.585,1.041+t()*.451,'#f2bfac')
    }else{
     for(let i=0;i<14;i++){
      let a=x+(t()-.5)*5.8,b=z+(t()-.5)*4.34;
      box(a,y+1.221,b,.63,.544,.663,['#dfa44e','#a1cdce','#da9278','#96a970'][i%4],'litWall');
      wrapping(a,y+1.221,b,.63,.544,.663,i+j+floor);
      diskTop(a,y+1.502,b,.143,.084,'#ffe9af','litDecor',8)
     }
    }
   }
   for(let z=-45;z>=-111;z-=7){
    for(let x of [s*20.8,s*30.23,s*43.55]){
     box(x,Y-.361,z,.143,.081,5.771,'#ffecd1','coveLamp');
     box(x+.297,Y-.384,z,.036,.063,5.77,'#c6ac87','litWall')
    }
   }
   for(let z of [-43.25,-97.66,-105.41])box(s*9.267,Y-.364,z,17.825,.071,.165,'#ffedcc','coveLamp');
   for(let z of [-46.467,-99.181]){
    labelFace('floorsRetail',floor,s*22.67,y+2.684,z,1.801,1.442,s*PI);
    if(floor===3)table(s*14.01,y,z-.892,1)
   }
  }
  if(floor){
   // A display panel between the two arrivals. The south side of this
   // concourse stays open at grade; no invisible rail in the main aisle.
   labelFace('themes',floor,0,y-.511,zB+.294,6.156,.937);
   labelFace('themes',floor,0,y-.51,zA-.285,6.156,.936,PI);
  }else{
   ring(0,y+.023,mid,14.2,14.2,13.201,13.201,'#c19a65','base',0,TAU,85);
   ring(0,y+.032,mid,12.91,12.91,12.697,12.697,'#ad7f50','base',0,TAU,85);
   for(let j=0;j<12;j++){
    let a=j*PI/6;
    plane(Math.cos(a)*11.846,y+.028,mid+Math.sin(a)*11.846,1.423,.695,'#b69c78','base',0,a)
   }
   diskTop(0,y,mid,4.317,.244,'#bc9779');diskTop(0,y+.231,mid,3.97,.167,'#ebcba5');k.circle(0,mid,4.265,y+.448);
   for(let j=0;j<9;j++){
    let a=j*TAU/9;pot(3.294*Math.sin(a),y+.397,mid+3.294*Math.cos(a),1.27+t()*.4,'#c08f73')
   }
   milu(mid,y)
  }
  if(floor===1)ceilingFlowers(k,y);
  if(floor===2)childWorld(k,y);
  if(floor===3){restaurant(k,y,true);screenRoom(k,0,-111.459,y)}
  else{
   for(let j=-1;j<=1;j++)labelFace('cinemaPics',(j+floor+3)%6,j*4.015,y+2.344,-120.871,3.533,4.201);
   box(0,y+1.106,-116.712,10.73,2.184,.929,'#a38867','litWall');k.wall(0,-116.712,10.73,.83,y+2.27,y);
   labelFace('themes',floor,0,y+1.374,-116.221,6.11,1.116)
  }
  for(let z of [-50,-95])for(let x of [-4.72,4.72])pot(x,y,z,1.841);
  k.name(['连心庭 · 黄金珠宝','二楼 · 繁花似锦','三楼 · 麋鹿星空','四楼 · 餐饮影城'][floor],0,-71,118,87,y);
  k.mark('连心庭 · '+(floor+1)+'F',0,-46.301,0,floor?-.045:.113,y);
  k.mark('连心庭 · 扶梯'+floor,8.36,-52.161,0,.085,y);
  k.mark('楼层回廊'+floor,24.65,-92.632,2.203,-.074,y)
 }
 atriumPendants(mid,t)
}
function atriumRoof(){
 // The skylight is open to the real time-of-day sky, not a flat image.
 const top=base+4*H,mid=-72;
 for(let i=-8;i<=8;i++){
  const u=i*2.268;
  box(u,top+4.115-Math.abs(u)*.202,mid,.105,.136,37.24,'#63574d','litWall')
 }
 for(let s of [-1,1]){
  box(s*39.701,top+.072,-75,39.154,.567,92.921,'#f4ebdf');
  // Keep the roof behind the southern clerestory rather than hanging
  // through the curved metal skin and casting a false slab shadow.
  box(0,top+.081,s>0?-40.524:-106.217,42.571,.452,s>0?23.352:28.351,'#ecdfd4');
  for(let j=0;j<7;j++){
   let z=-54.001-j*6;beam([s*20.519,top,z],[0,top+4.152,z],.167,.167,'#887568','solid',8);
   quad([[s*20.411,top,z],[0,top+4.12,z],[0,top+4.12,z-5.87],[s*20.411,top,z-5.87]],'#b7dbe5','clearPane')
  }
 }
}
function atriumPendants(mid,t){
 const top=base+4*H;
 for(let j=0;j<6;j++){
  let y=top-2-j*1.072,R=3.107+j*.529;
  for(let i=0;i<38;i++){
   const p=t=>[Math.sin(t)*R,y+Math.sin(t*2+.754*j)*1.411,mid+Math.cos(t)*R];
   beam(p(i*TAU/38),p((i+1)*TAU/38),.081,.081,['#ffc694','#fff2b8','#ffdeb7'][j%3],'coveLamp',7)
  }
 }
 for(let j=0;j<36;j++){
  const a=t()*TAU,r=2+t()*5.711,end=9.853+t()*8.026;
  post(Math.cos(a)*r,mid+Math.sin(a)*r,end,top+1.018-end,.011,trim,'fine',4);
  diskTop(Math.cos(a)*r,end-.249,mid+Math.sin(a)*r,.113,.308,glow,'coveLamp',9)
 }
}
export function buildWuyue(k){
 retailPaint();islandPaint();attract(mats.themes,.44);attract(mats.floorsRetail,.425);
 plane(0,.019,-92,258,210,'#eae1d8','plaza',7.2);
 plane(0,.039,-6.3,130,43.991,'#fff4ef','plaza',6.37);
 for(let j=-8;j<=8;j++)plane(j*7.324,.042,-7.992,.138,39.42,'#aba295','base');
 for(let i=-3;i<=2;i++)plane(0,.046,-6.21+i*5.794,128,.201,'#968d7c','base');
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   const x=s*(18+j*8.75);
   planter(k,x,-12.81,5.58,3.66,.05);k.tree(x,-12.81,7.136,3.391);k.seat(x,-15.428,PI);k.lampPost(x+3.727,-13.175,6.53)
  }
  for(let j=0;j<10;j++){
   const Z=-26-j*15.8;
   planter(k,s*69,Z,4.36,11.23);k.tree(s*69,Z-3,8,3.471);k.tree(s*69,Z+2.754,6.272,3.018);
   k.lampPost(s*73.06,Z,7.01);k.seat(s*65.656,Z,-s*PI/2)
  }
  for(let j=0;j<5;j++){
   const x=s*99,z=-32-j*30.717;
   const openTea=s>0&&j===0;
   if(openTea){
    // Leave a full-depth gap for the walk-in tea room, not a facade door
    // painted on top of the previous solid retail mass.
    k.solid(x,7.982,z,32.112,7.36,26.685,ivory,'wall',5.132);
    k.solid(103.8,2.139,z,22.512,4.33,26.685,ivory,'wall',5.132);
    for(let e of [-1,1])k.solid(87.744,2.139,z+e*8.856,9.6,4.33,8.973,ivory,'wall',5.132);
    quickMeal(k,87.744,z,.062,8.743,9.6,-PI/2,2)
   }else k.solid(x,5.829,z,32.112,11.666,26.685,ivory,'wall',5.132);
   box(x,11.752,z,33.722,.512,27.665,'#8f806f');box(x,4.366,z,34.282,.33,28.43,'#94745a','litWall');
   for(let l=0;l<3;l++){
    if(!openTea||l!==1)labelFace('shoprow',(j*9+l+(s<0?13:0))%32,x-s*16.091,2.136,z+(l-1)*8.778,8.723,4.135,-s*PI/2);
    face(x-s*16.117,7.071,z+(l-1)*8.804,8.55,4.591,'#f4ebe9','screenGlass',-s*PI/2,2,1)
   }
  }
 }
 for(let j=0;j<6;j++){
  let x=-50+j*20;k.tree(x,-136,8.3,3.98);k.lampPost(x+5,-136,7.01)
 }
 k.solid(0,6.71,-165,134,13.41,27,'#d0c4b1','wall',6.2);
 face(0,8.981,-151.463,131,5.486,'#fff','screenGlass',0,19,1);
 for(let j=-4;j<=4;j++)labelFace('shoprow',(j+16)%32,j*14.41,2.3,-151.411,14.38,4.433);
 mallFair(k,true);wuyueElevation(k);atriumShell(k);
 retailInside(k,0,-74,8.5,152,38,g=>{
  installLift(k,g);jiajiayue(k);atrium(k,shopModels())
 });
 finishDeck(k)
}

