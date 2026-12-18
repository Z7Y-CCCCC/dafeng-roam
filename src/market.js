// A walk-through RT-Mart interpretation. The storefront address is documented;
// aisle order, produce, made-up packaging and till layout are original scenery.
import {T,sim,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,PI,TAU,clamp,seeded,atlas,nightPaint,labelFace,F,sign,placard,railing,stair,planter,doors,timber,chunkGroup} from './siteKit.js';
import {marketPrint,aisleFlags} from './merchandise.js';
import {finishDeck} from './retailFinish.js';
import {productLine,stockedRows,freshSkin,topArt,endTags} from './retailStock.js';
import {attract} from './retailIdentity.js';
import {marketWest,marketWestInside,westOpening} from './marketWest.js';
import {marketElevation} from './marketElevation.js';
import {retailInside} from './retailElevation.js';
import {floorTile,retailPaint,stallBay,shopModels,table,diskTop,pot} from './retail.js';
import {scooter,parked,bikeRow,sail} from './streetLife.js';
const base=.126,red='#c22529',darkRed='#922e23',orange='#dd642d',azure='#15508a',blue='#287ba8',ink='#253439',white='#f5f2e8',mint='#e4f2ee',steel='#a3b0b4',charcoal='#424f51',warm='#ffefb9',oak='#af7542';
const cats=['休闲零食','饼干糕点','冲饮谷物','粮油米面','厨房调味','茶饮果汁','牛奶酸奶','清洁洗护','文具玩具','纸品家居','生鲜蔬果','水产鲜肉','冷藏冷冻','面包烘焙','熟食卤味','收银出口'];
const sub=['SNACKS','BISCUITS','CEREALS','RICE & OIL','SEASONING','DRINKS','DAIRY','CLEANING','TOYS','HOME','FRESH','SEAFOOD','FROZEN','BAKERY','DELI','CASHIER'];
const fruit=['红富士','砂糖橘','翠冠梨','本地西瓜','黄桃','蓝莓','生菜','番茄','青椒','紫甘蓝','柠檬','葡萄'];
const goods=['麦香','花生','威化','梳打','燕麦','可可','香米','菜油','海盐','酱油','橙汁','茉莉','鲜奶','酸奶','洁净','清香','水彩','积木','纸巾','日用','芒果','干果','冰淇淋','水饺'];
const hue=['#df4733','#f4ba31','#e07742','#649669','#ae4037','#884e3d','#cfbe93','#de9917','#55a2c3','#a54329','#ee9028','#679845','#eae7da','#6393bc','#59adba','#ded7ba','#549cbc','#b64232','#f3eeeb','#899fc9','#f09726','#ac7057','#deaf8c','#689fc2'];
const fCol=['#c63b23','#ed8f21','#d2c675','#508137','#fa9959','#3d4b78','#74a841','#dd4f30','#45843c','#843775','#f6c544','#5f4061'];
export function marketPaint(){
 if(mats.tillCards)return;
 const r=seeded(30941);marketPrint(goods,hue);
 nightPaint(atlas('marketCat',[4,4,471,141],cats,(g,w,h,t,j)=>{
  let c=j===10?'#357149':j===11?'#1b738d':j===13?'#985222':j===15?'#bc3724':j>6?'#185580':'#b84931';
  g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#fffcee';g.font='bold 64px '+F;g.fillText(t,265,55,332);
  g.font='bold 23px Arial';g.fillText(sub[j].split('').join(' '),265,110,304);
  g.fillStyle='#fff5d7';g.beginPath();g.roundRect(12,13,77,114,6);g.fill();g.fillStyle=c;g.font='bold 44px Arial';g.fillText(('0'+(j+1)).slice(-2),50,71)
 }),.75);
 placard('tillCards',Array.from({length:16},(_,i)=>'收银  '+('0'+(i+1)).slice(-2)),['#c43421','#b73125'],'#fffee8',4,228,106);
 nightPaint(atlas('freshCards',[4,3,240,132],fruit,(g,w,h,t,j)=>{
  g.fillStyle='#1f623c';g.fillRect(0,0,w,h);g.fillStyle='#f8f8ef';g.fillRect(5,5,w-10,h-10);
  g.fillStyle='#36704a';g.font='bold 34px '+F;g.fillText(t,120,32,207);g.fillStyle='#bd361f';g.font='bold 52px Arial';
  g.fillText(['5.99','4.50','3.80','1.68','6.90','12.90','1.98','4.60','3.50','2.60','4.98','8.80'][j],105,89,151);
  g.font='19px '+F;g.fillText(j===5?'元/盒':'元/斤',192,101,61)
 }),.58);
 // Full shelves at long range. Near the observer, the front row is also
 // modelled in relief, and each shelf has label rails, lips and acrylic dividers.
 stockedRows(goods);
 for(let name of ['marketCat','freshCards','tillCards','aisleSale'])attract(mats[name],.224);
 nightPaint(atlas('martPromo',[2,2,444,556],['新鲜到店','本周特选','今日烘焙','大丰好物'],(g,w,h,t,i)=>{
  const bg=['#26614b','#ae2b21','#964719','#165887'][i];
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle='#f4d4a5';g.lineWidth=3;g.strokeRect(15,15,w-30,h-30);
  g.fillStyle='#fff3d2';g.font='bold 78px '+F;g.fillText(t,w/2,107,w-58);
  g.font='bold 23px Arial';g.fillText('D A F E N G     •     M A R K E T',w/2,169);
  g.fillStyle='#f6d8a4';g.beginPath();g.arc(222,331,130,0,TAU);g.fill();
  for(let j=0;j<9;j++){
   let x=138+r()*158,y=280+r()*106,R=21+r()*41,c=fCol[(i*3+j)%12];
   let d=g.createRadialGradient(x-10,y-10,0,x,y,R);d.addColorStop(0,'#ffe9ac');d.addColorStop(.43,c);d.addColorStop(1,'#5b3824');g.fillStyle=d;
   g.beginPath();g.ellipse(x,y,R,R*.895,-.31,0,TAU);g.fill();g.fillStyle='#4f7b34';g.beginPath();g.ellipse(x+10,y-R*.885,15,7,-.31,0,TAU);g.fill()
  }
  g.fillStyle='#ffefd4';g.font='600 30px '+F;g.fillText('大润发  ·  大丰店',w/2,496)
 }),.73);
 const n=material('martWhite',null,{shadow:false});nightPaint(n,.79);
 const fixtures=material('martLight',null,{shadow:false,side:T.DoubleSide,emissive:0xcac6b7});nightPaint(fixtures,1.26)
}
function shell(k){
 plane(0,.032,-62,177.8,151.51,'#ddd9d2','plaza',6.86);
 floorTile(k,0,-69.617,121.93,93.003,base,'#f5f7f7');
 k.solid(0,6.841,-116.326,122.38,13.662,.624,'#e7dccb','wall',5.93);
 for(let s of [-1,1]){
  if(s===-1)westOpening(k);
  else k.solid(s*61.12,6.87,-69.71,.546,13.772,93.631,'#e1e0d3','wall',5.71);
  for(let j=0;j<11;j++){
   const Z=-27.69-j*8.305;
   face(s*61.422,7.106,Z,7.971,4.021,'#dbf1fa','screenGlass',s*PI*.5,2,1);
   box(s*61.583,10.82,Z,.294,.686,8.301,red,'litWall');
   if(j%3===0&&(s>0||j>3))labelFace('martPromo',(j+s+4)%4,s*61.741,6.247,Z,6.292,8.349,s*PI/2)
  }
  // The second curved shelter in the western half is a real opening.
  const span=(lo,hi)=>k.solid((lo+hi)/2,6.921,-23.136,hi-lo,13.892,.738,'#eae1ce','wall',4.243);
  if(s>0)span(11.5325,61.0535);
  else{
   span(-61.0535,-51.1);span(-39.9,-11.5325);
   k.solid(-45.5,9.108,-23.136,11.202,9.519,.738,'#eae1ce','wall',4.243)
  }
  for(let j=0;j<5;j++){
   let x=j===3&&s<0?-51.53:s*(18+j*9.357);
   if(j===4)bikeRow(k,x,-16.673,6,-.141,1.008,.058);
   else{
    let z=-8.021;
    if(j%2)planter(k,x,z,4.63,2.917,.037);
    k.tree(x,z,7.232+rnd(j+s*4)*1.796,3.189);
    k.lampPost(x+s*2.969,z,5.623);k.seat(x,z+2.494)
   }
  }
  for(let j=0;j<27;j++){
   let z=-22.221-j*3.91;
   if(j%6===0){k.tree(s*75.13,z,7.01,3.51);k.lampPost(s*71.319,z,6.453);continue}
   if(j%8===3)continue;
   const x=s*77.06;
   parked(x,z,s*(PI/2-.272),j+3,.032,false);k.wall(x,z,4.603,2.526,1.49,.03)
  }
 }
 box(0,13.937,-69.779,123.862,.557,94.775,'#c6cacc','solid');
 marketElevation(k);
 // A low white suspended grid under the tall outer shell.
 box(0,6.213,-69.682,121.891,.309,92.658,'#d9d9d1','martWhite');
 k.mark('大润发 · 大门',-8.86,5.107,.33,.213);k.name('大润发 · 服务区',0,-19.383,40,18.728)
}
function marketLights(k){
 for(let j=-9;j<=9;j++){
  const x=6.16*j;
  box(x,5.907,-70,.107,.224,91.712,'#bbc2bf','martWhite');
  for(let n=0;n<8;n++){
   const z=-30.021-n*11.348;
   box(x+.485,5.637,z,.493,.133,8.892,'#ced4cb','martWhite');
   for(let i of [-1,1])box(x+.485+i*.104,5.546,z,.138,.061,8.682,'#ffffeb','martLight')
  }
 }
 for(let z=-27.118;z>-115;z-=5.716)box(0,5.899,z,121.683,.137,.174,'#c3ceca','martWhite');
 for(let x of [-52.97,-29.24,-5.21,5.21,29.24,52.97])for(let z of [-39.719,-69.257,-96.59]){
  k.solid(x,3.011,z,.594,6.014,.594,white,'martWhite');
  for(let h of [.541,3.813])box(x,h,z,.651,.474,.653,h<1?azure:red,'litWall');
  for(let s of [-1,1])labelFace('martPromo',(Math.round(Math.abs(x))+Math.round(Math.abs(z)))%4,x,1.977,z+s*.307,.569,.842,s===1?0:PI)
 }
}
const rnd=n=>Math.abs(Math.sin(821.1*n+7.93));
export function cartPrototype(){
 return chunkGroup(()=>{
  const C='#bbc7cc';
  for(let s of [-1,1]){
   for(let f of [-1,1]){
    const x=s*.244,z=f*.389;
    beam([x-.038,.076,z],[x+.038,.076,z],.072,.072,ink,'fine',7);
    post(x,z,.082,.127,.019,C,'fine',5)
   }
   beam([s*.247,.199,-.409],[s*.247,.199,.424],.024,.024,C,'fine',6);
   beam([s*.247,.199,.16],[s*.244,1.061,.616],.022,.022,C,'fine',5);
   for(let j=0;j<=5;j++){
    let n=j/5,y=.466+n*.392,w=.232+n*.054;
    beam([s*w,y,-.393-n*.133],[s*w,y,.264+n*.162],.011,.011,C,'fine',4);
    beam([-w,y,s>0?.264+n*.162:-.393-n*.133],[w,y,s>0?.264+n*.162:-.393-n*.133],.011,.011,C,'fine',4)
   }
   for(let t=-4;t<=4;t++){
    beam([s*.233,.468,t*.079-.068],[s*.286,.858,t*.111-.07],.008,.008,C,'fine',4)
   }
  }
  beam([-.306,1.056,.618],[.306,1.056,.618],.028,.028,red,'litWall',7);
  box(0,.469,-.061,.471,.031,.681,'#aeb7b5','fine')
 },false)
}
function front(k){
 // The 64 carts remain in view well across the road, but share just two
 // instanced draws. Their parking rails stay solid at exactly the old points.
 const prototype=cartPrototype(),positions=[];
 for(let s of [-1,1])for(let n=0;n<4;n++){
  const x=s*(5.674+n*.937);
  for(let i=0;i<8;i++)positions.push(new T.Matrix4().makeTranslation(x,.048,-20.759+i*.396));
  k.wall(x,-19.338,.672,4.017,1.16)
 }
 k.detail(0,-19.338,1,146,32,group=>{
  for(let child of prototype.children){
   const carts=new T.InstancedMesh(child.geometry,child.material,positions.length);
   positions.forEach((m,i)=>carts.setMatrixAt(i,m));
   carts.receiveShadow=true;carts.computeBoundingSphere();group.add(carts)
  }
 });
 for(let s of [-1,1]){
  for(let j=0;j<7;j++){
   const i=j+(s===1?7:0),x=s*(7.714+j*4.981),z=-34.281;
   k.solid(x,.697,z,1.112,1.136,4.289,red,'litWall');
   box(x,1.296,z,1.186,.102,4.339,'#c2cbc3','martWhite');
   box(x,1.356,z-.841,.938,.046,2.452,'#414d4b','litWall');
   box(x,1.412,z+.966,.748,.169,.688,'#5e696b','litWall');
   box(x,1.816,z+1.223,.617,.449,.116,'#233234','litWall');
   labelFace('tillCards',i,x,1.816,z+1.292,.565,.407);
   post(x+.332,z+.271,1.26,1.993,.041,steel,'fine',7);box(x+.332,3.326,z+.271,1.443,.71,.393,red);
   for(let a of [-1,1])labelFace('tillCards',i,x+.332,3.326,z+.477*a,1.382,.663,a<0?PI:0);
   for(let a=0;a<5;a++){
    let u=x-.425+.211*a;box(u,1.463,z+1.618,.154,.134,.219,hue[(i+2*a)%20],'litWall')
   }
  }
  const x=49*s;
  k.solid(x,.755,-31.221,12.364,1.21,2.835,azure,'litWall');
  box(x,1.382,-31.221,12.545,.119,2.968,white,'martWhite');
  sign('服务台',x,1.034,-29.757,3.381,.601);
  for(let j=-1;j<=1;j++){
   const X=x+j*3.271;
   box(X,1.677,-31.194,.532,.583,.296,ink);
   pot(X+1.139,1.456,-30.526,.757,'#b4996a')
  }
 }
 for(let s of [-1,1])for(let x of [2.169,3.219]){
  k.solid(s*x,1.006,-36.913,.2,1.848,.564,'#d9d8d2','martWhite');
  box(s*x,1.976,-36.913,.21,.126,.557,'#68e7a1','litDecor')
 }
 k.name('大润发 · 收银区',0,-33.286,111,9.685);k.mark('收银台',-4.708,-29.546,-.921,.057,base)
}


// Reusable physical fronts for the gondola shelves use the same rhythm as the relief atlas.
export function stockModel(i){
 return chunkGroup(()=>{
  for(let s of [-1,1])for(let n=0;n<4;n++)productLine(i,.344+n*.451,s,n)
 },false)
}
export function shelf(k,x,z,id,count,models,level=.126){
 const Y=level-.126,L=count*2.426,mat=2*id+(Math.abs(Math.round(x))%2);
 k.solid(x,Y+1.037,z,1.008,1.828,L,'#7a7769','litWall');
 box(x,Y+.258,z,1.347,.233,L+.082,'#b7c1b9','martWhite');box(x,Y+2.138,z,1.379,.123,L+.084,'#d5daca','martWhite');
 for(let s of [-1,1]){
  labelFace('endDisplay',mat,x,Y+1.21,z+s*(L/2+.03),1.298,1.812,s>0?0:PI);
  for(let n=0;n<5;n++)box(x,Y+.313+n*.451,z+s*(L/2+.037),1.336,.037,.096,'#c6d0cc','martWhite');
  for(let n=0;n<4;n++)endTags(mat,n,x,Y+.313+n*.451,z+s*L*.5,s);
  for(let j=0;j<count;j++){
   const Z=z+(j-(count-1)*.5)*2.426;
   labelFace('groceryRow',mat^((j+1)%2),x+s*.509,Y+1.212,Z,2.402,1.811,s*PI/2);
   if(s===1)k.instance(models[mat^((j+1)%2)],x,Z,Y+.001,10.65,3.22)
  }
  const u=x+s*.643;
  for(let j=0;j<5;j++){
   let y=Y+.314+j*.451;
   box(u,y,z,.205,.051,L,'#e6e5d5','martWhite');
   box(u+s*.103,y,z,.017,.036,L,j%2?'#e4bd72':'#c5d5d5','litWall')
  }
 }
 for(let j=0;j<=count;j++)box(x,Y+1.171,z+(j-count*.5)*2.426,1.366,1.863,.045,white,'martWhite')
}
function signOver(x,z,id,y=3.762,W=4.39){
 box(x,y,z,W+.13,1.213,.15,'#edf1e5','martWhite');
 for(let s of [-1,1]){
  labelFace('marketCat',id,x,y,z+s*.083,W,1.153,s<0?PI:0);
  post(x+s*W*.382,z,y+.579,5.914-y-.519,.017,steel,'fine',4)
 }
}
function groceries(k){
 aisleFlags();
 const models=Array.from({length:20},(_,i)=>stockModel(i));
 for(let j=0;j<10;j++){
  const x=-9.143-j*4.468;
  for(let [l,z] of [-52.79,-81.963].entries()){
   const id=(j+l*3)%10;
   shelf(k,x,z,id,8,models);signOver(x,z+9.664,id,3.618,3.295);
   if(l)signOver(x,z-9.661,id,3.618,3.296);
   k.name('大润发 · '+cats[id],x-1.917,z,4.45,21)
  }
 }
 for(let s of [-1,1]){
  let X=s*57.2;
  k.solid(X,1.268,-68.034,1.242,2.243,69.761,'#dedfcf','martWhite');
  for(let i=0;i<26;i++){
   const z=-34.724-2.652*i;
   labelFace('groceryRow',(i+(s===1?10:3))%24,X-s*.642,1.331,z,2.635,2.086,-s*PI/2);
   if(i%6===0)labelFace('marketCat',(i/6+(s===1?2:1))%10,X-s*.673,3.148,z,4.182,1.241,-s*PI/2)
  }
  box(X-s*.601,2.477,-68.038,.33,.078,69.817,'#fff2d2','martLight')
 }
 k.mark('日用品货架',-15.736,-42.703,.055,-.014,base);
 k.mark('饮料货架',-38.149,-75.626,.403,-.021,base)
}
// Vertex normals at the pole are explicit: the old quad there had a zero
// area first triangle and produced a black lid on every piece of fruit.
export function mound(type){
 // Also used by the independent street market. Its first render must not
 // depend on a previous visit to RT-Mart / the Wuyue supermarket.
 freshSkin();
 const R=seeded(67413+type*273);
 return chunkGroup(()=>{
  const big=[3,6,9].includes(type),small=[5,11].includes(type);
  const n=big?4:small?10:type===8?8:6,D=big?3:small?8:5;
  const base=fCol[type],melon=type===3,pear=type===2,pepper=type===8,leafy=type===6||type===9;
  for(let row=0;row<D;row++)for(let col=0;col<n;col++){
   const x=(col-(n-1)/2)*(1.53/n)+(R()-.5)*.054,z=(row-(D-1)/2)*1.18/D+(R()-.5)*.053;
   const radius=Math.min(.775/n,.642/D)*(.865+.224*R());
   const height=radius*(pepper?3.07:pear?2.47:leafy?2.16:melon?1.85:type===7?1.55:1.83)*(.94+.13*R());
   const y=.019+.157*Math.max(0,1-Math.hypot(x,z)*1.37)+.047*R();
   const colr=shade(base,.8+R()*.47),offset=R()*TAU,lean=(pepper?.113:pear?.052:.019)*(R()-.5)*2;
   const seg=melon?12:leafy?10:small?5:8,rows=small?3:5;
   const levels=[];
   for(let l=0;l<=rows;l++){
    const a=(l/rows-.5)*PI,h=.5+.5*Math.sin(a),c=Math.cos(a),ring=[];
    for(let i=0;i<seg;i++){
     const t=offset+i*TAU/seg,C=Math.cos(t),S=Math.sin(t);
     let f=pear?1.11-.47*h:pepper?.56+.676*h:type===0?1+.105*Math.sin(3*t)*h:1;
     if(leafy)f*=.97+.119*Math.sin(t*5+l*.79)+.086*Math.cos(t*3+l*.3);
     let r=radius*f*c;
     const P=[x+C*r+lean*h,y+height*h,z+S*r*(melon?1.067:.91)];
     ring.push({P,N:[C*c,Math.sin(a),S*c],tint:.58+.64*h})
    }
    levels.push(ring)
   }
   for(let l=0;l<rows;l++)for(let i=0;i<seg;i++){
    const j=(i+1)%seg,a=levels[l],b=levels[l+1];
    // Triangles at the tips remove zero-area primitives as well as the
    // dark cap. The vertex colours add soft contact inside each crate.
    const v=l===0?[a[i],b[i],b[j]]:l===rows-1?[a[i],b[i],a[j]]:[a[i],b[i],b[j],a[j]];
    const tint=melon&&i%3===1?'#8bb649':leafy&&(i+l)%4===1?shade(colr,1.35):colr;
    quad(v.map(a=>a.P),v.map(a=>shade(tint,a.tint)),'orchard',undefined,v.map(a=>a.N))
   }
   if([0,1,2,4,7,8].includes(type)){
    const H=y+height,U=x+lean,L=type===7?.056:.094;
    post(U,z,H-.022,type===7?.046:.063,.009,'#705036','fine',4);
    for(let k=0;k<(type===7?4:1);k++){
     let t=offset+k*TAU/4,dx=Math.cos(t)*L,dz=Math.sin(t)*L;
     quad([[U,H+.025,z],[U+dx*.54-dz*.402,H+.047,z+dz*.54+dx*.402],[U+dx,H+.028,z+dz],[U+dx*.64+dz*.386,H+.022,z+dz*.64-dx*.386]],'#639443','two')
    }
   }
   if(leafy){
    for(let j=0;j<5;j++){
     const t=offset+j*TAU/5,dx=radius*Math.cos(t),dz=radius*Math.sin(t),H=y+height*.56;
     quad([[x+dx*.39,y+.047,z+dz*.39],[x+dx*1.08+dz*.5,H+.05,z+dz*1.08-dx*.5],
      [x+dx*1.176,H+radius*.88,z+dz*1.176],[x+dx*.993-dz*.526,H+.04,z+dz*.993+dx*.526]],
      type===6?['#d0dca1','#86b646','#97c653','#6d9f3a']:['#af8096','#ac5f91','#b9658c','#874276'],'two')
    }
   }
  }
 },false)
}
function fresh(k){
 const models=k.s.fruit??=fruit.map((_,i)=>mound(i));
 for(let j=0;j<4;j++)for(let t=0;t<3;t++){
  const x=11.617+11.213*j,z=-47.844-8.36*t,index=j+4*t;
  k.solid(x,.624,z,7.449,1.018,3.468,'#585745','litWall');
  box(x,.522,z,7.471,.683,3.501,oak,'deckTimber',2.862);box(x,1.111,z,7.665,.162,3.637,'#2b3c33','litWall');
  for(let i=0;i<4;i++)for(let s of [-1,1]){
   const X=x+(i-1.5)*1.871,Z=z+s*.879,J=(index+(i>1?1:0)+(s<0?2:0))%12;
   box(X,1.258,Z,1.768,.224,1.53,shade(fCol[J],.47),'litWall');box(X,1.303,z+s*1.652,1.756,.242,.109,'#42583a','litWall');
   box(X,1.426,z+s*1.652,1.783,.041,.121,'#748052','litWall');
   for(let u of [-1,1])box(X+.859*u,1.346,Z,.042,.209,1.547,'#485a3d','litWall');
   labelFace('freshCards',J,X,1.158,z+s*1.838,.636,.376,s>0?0:PI);
   k.instance(models[J],X,Z,1.313,19.94,5.36)
  }
  for(let l of [-1,1]){
   let u=x+1.871*l;
   post(u,z,1.139,1.426,.027,'#6f7d61','fine',6);
   for(let a of [-1,1])labelFace('freshCards',(index+(l===1?1:0)+(a<0?2:0))%12,u,2.489,z+a*.048,1.284,.784,a===1?0:PI);
   box(u,2.492,z,1.359,.831,.086,'#496749','litWall')
  }
  for(let i=0;i<4;i++){
   const X=x+(i-1.5)*1.721;
   post(X,z,3.734,2.14,.016,steel,'fine',5);
   beam([X,3.423,z],[X,3.876,z],.37,.104,t%2?'#326959':'#d8872e','litWall',12);
   diskTop(X,3.417,z,.356,.04,warm,'martLight',12)
  }
 }
 for(let j=0;j<3;j++)signOver(14.443+j*14.32,-42.74,10,3.986,5.32);
 k.name('大润发 · 生鲜蔬果',29.36,-56.172,46.15,28.482);
 k.mark('鲜果区',15.37,-42.391,.172,-.011,base)
}
function chilled(k){
 for(let i=0;i<4;i++){
  const x=12.544+i*11.241,z=-82.484;
  signOver(x,z+9.252,i%2?11:12,3.686,4.619);
  for(let j=0;j<4;j++){
   const Z=z+(j-1.5)*4.261;
   k.solid(x,.631,Z,3.137,1.068,4.211,'#e5ece6','martWhite');
   box(x,.363,Z,3.193,.221,4.197,'#237a96','litWall');
   box(x,1.181,Z,3.019,.19,4.137,'#628c95','martWhite');
   for(let n=0;n<10;n++)for(let s of [-1,1]){
    let u=x+s*.748,v=Z+(n-4.5)*.391;
    const image=22+((j+i+(n>=5?1:0))%2)+24*((i+j+(n>=5?1:0))%3);
    box(u,1.247,v,1.196,.089,.338,hue[image%24],'litWall');
    for(let t of [-1,1])topArt('packageFront',image,u+t*.279,1.295,v,.316,.534,s*PI/2)
   }
   box(x,1.379,Z,3.145,.081,4.223,'#a3c5d3','frontPane');
   for(let a of [-1,1]){
    box(x+a*1.54,1.31,Z,.06,.041,4.081,'#c1f8ff','coveLamp');
    for(let side of [-1,1]){
     const id=i+j+(side>0?1:0);
     labelFace('marketPrice',22+id%2+24*(id%3),x+a*1.605,1.235,Z+side*.946,.32,.097,a*PI/2)
    }
   }
   for(let u of [x-1.543,x,x+1.543])box(u,1.38,Z,.102,.146,4.272,'#b5bfba','martWhite')
  }
 }
 for(let j=0;j<17;j++){
  let x=(j-8)*6.532,z=-110.22,i=j<7?13:j<10?14:j<14?11:12;
  k.solid(x,1.574,z,6.447,2.897,2.062,i===13?oak:azure,'litWall');
  box(x,1.783,z+1.076,6.217,2.027,.167,'#324958','litWall');
  for(let t of [-1,1]){
   labelFace('groceryRow',i===13?2:i===12?23:10,x+t*1.51,1.764,z+1.191,2.913,1.951);
   box(x+t*1.511,1.791,z+1.244,2.935,2.11,.06,'#91b8c7','clearPane');
   box(x+t*.325,1.76,z+1.342,.056,.657,.076,white,'martWhite')
  }
  box(x,3.095,z+.856,6.439,.123,1.471,warm,'martLight');
  if(j%2===0)labelFace('marketCat',i,x,4.173,z+1.212,5.291,1.336)
 }
 // Baguettes, baskets and an illuminated bread case by the rear bakery wall.
 for(let j=0;j<3;j++){
  const x=-47.228+j*12.67,z=-101.693;
  k.solid(x,.704,z,9.649,1.13,2.223,'#a47245','deckTimber',2.51);
  box(x,1.322,z,9.748,.159,2.332,white,'martWhite');
  for(let i=0;i<37;i++){
   let u=x+(i%19-9)*.478,v=z+(~~(i/19)-.5)*.826;
   const c=i%2?'#c88336':'#ecb966';
   beam([u-.092,1.5,v-.32],[u+.126,1.515,v+.326],.155,.129,c,'litWall',7);
   for(let a=-1;a<=1;a++)box(u+a*.057,1.651,v+a*.163,.164,.019,.044,'#fde2a1','martWhite')
  }
  box(x,1.746,z,9.667,.674,2.261,'#c7dedf','clearPane');
  signOver(x,z,13)
 }
 k.name('大润发 · 烘焙坊',-35.821,-103.3,39.827,19.162);k.name('大润发 · 冷藏冷冻',26.572,-84.006,48.836,23.52);
 k.mark('冷柜',17.683,-72.566,-.059,-.052,base);k.mark('烘焙',-31.781,-97.261,-.46,-.051,base)
}
export function buildMarket(k){
 retailPaint();marketPaint();shell(k);marketWest(k);
 retailInside(k,0,-69.5,3,150,32,()=>{
  marketLights(k);marketWestInside(k);front(k);groceries(k);fresh(k);chilled(k);
  for(let j=-1;j<=1;j++)signOver(j*22.24,-36.128,15,4.167,5.271);
  for(let q of [-1,1])for(let z of [-42.481,-71.182,-99.471])labelFace('martPromo',q===1?1:3,q*53.011,3.533,z,2.107,2.674)
 });
 finishDeck(k);
 k.name('大润发 · 卖场',0,-66.797,121.58,89.271);k.mark('大润发 · 主通道',.267,-38.586,.074,.013,base)
}
