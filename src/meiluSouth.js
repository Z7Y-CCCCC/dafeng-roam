// South-side roof groups. A pair of shop galleries faces the public lane;
// their position and massing use the same observed rooftops as the map.
// The interiors and colours are game scenery, not a tenant survey.
import {D} from './town.js';
import {box,beam,plane,face,post,oval,PI,planter,sign,labelFace} from './siteKit.js';
import {stallBay} from './retail.js';
import {bikeRow} from './streetLife.js';
const edge='#ecd8b6',lamp='#ffda94',ink='#494f52',paving='#c3ac99',warm='#a57758';
const walls=['#c4ad91','#c9b29e','#ad8775','#b89276','#ccb495'];
function fascia(k,b,i,models,fittings){
 const [x,z,w,d,h]=b,col=walls[i%walls.length],half=d*.5,top=i>6?Math.min(h,13.65):h;
 // The upper façades are an exterior only. Each glazed ground floor unit
 // has a real doorway and the same interaction volumes as the main arcade.
 const steps=Math.max(1,Math.round(w/11.6)),bay=w/steps,deep=Math.min(10.71,d*.5-.135);
 if(i<7){
  for(let side of [1,-1]){
   const rot=side===1?0:PI;
   for(let j=0;j<steps;j++){
    const u=x+(j+.5)*bay-w*.5,v=z+side*(half-deep*.5);
    stallBay(k,u,v,bay-.038,deep,.047,rot,(25+i*7+j+(side<0?12:0))%54,models,true,fittings)
   }
  }
  k.solid(x,2.08,z,w-.133,4.1,Math.max(.23,d-2*deep),col,'wall',4.875);
  for(let t of [-1,1])k.solid(x+t*(w*.5-.052),2.11,z,.135,4.127,d,col,'mlBrick',4.1)
 }else{
  k.solid(x,2.11,z,w,4.22,d,col,'mlBrick',5.24);
  for(let side of [1,-1])labelFace('shoprow',(3*i+7+(side===1?9:0))%32,x,2.048,z+side*(half+.101),w-.228,4.064,side>0?0:PI)
 }
 box(x,(4.113+top)*.5,z,w,top-4.113,d,col,'mlBrick',5.691);
 k.wall(x,z,w,d,top,4.1);
 for(let y of [4.324,top+.234]){
  box(x,y,z,w+1.265,.452,d+1.244,edge,'litWall');
  box(x,y+.265,z,w+1.367,.089,d+1.373,'#9c775e')
 }
 box(x,top+.773,z,w*.61,.827,Math.min(8.777,d*.54),'#9e9d93','wall',3.413);
 for(let side of [-1,1]){
  const Z=z+(half+.081)*side,rot=side===1?0:PI;
  for(let j=0;j<=steps*2;j++){
   const X=x+(j-steps)*bay*.5;
   box(X,(top+4.661)*.5,Z,.372,top-4.466,.687,edge);
   if(j===0||j===2*steps||j===steps)box(X,(top+4.91)*.5,Z+.358*side,.071,top-5,.04,lamp,'litDecor')
  }
  const floors=i>6?2:4,H=(top-4.853)/floors;
  for(let r=0;r<floors;r++){
   const y=4.772+(r+.5)*H;
   face(x,y,Z,w-.425,H-.558,'#ccdadc','screenGlass',rot,steps*1.06,.949);
   box(x,y-H*.5,Z,w+.092,.292,.57,r?col:warm);
   box(x,y+.256,Z+side*.054,w-.334,.083,.072,ink);
   for(let t=-steps;t<steps;t++)box(x+(t+.5)*bay*.5,y,Z+side*.06,.093,H-.547,.083,ink)
  }
  for(let t of [-1,1]){
   const X=x+side*(w*.5+.114);
   box(X,(top+4.775)*.5,z+t*d*.36,.537,top-4.447,.765,edge);
   face(X,(top+4.775)*.5,z+t*d*.172,d*.292,top-5.742,'#d7dfd9','tenement2',side*PI*.5,Math.max(1,Math.round(d*.049))/3,floors/6)
  }
  box(x,4.615,Z+side*.39,w+.38,.05,.128,lamp,'litDecor');
  if(i<7)k.detail(x,Z,2.546,86,18,()=>{
   for(let j=0;j<=steps;j++){
    const X=x+(j-steps/2)*bay;
    box(X,4.164,Z+side*.723,.073,.091,1.573,ink);
    beam([X,4.244,Z+side*1.433],[X,5.363,Z+side*.082],.032,.031,ink,'fine',4)
   }
   box(x,4.237,Z+side*.711,w+.183,.069,1.521,'#b3d3cf','clearPane');
   box(x,4.232,Z+side*1.5,w+.27,.116,.096,ink);
   box(x,4.184,Z+side*1.54,w+.281,.046,.094,lamp,'litDecor')
  })
 }
}
export function meiluSouth(k,models,fittings){
 const wings=D.mlSouth;
 plane(0,.012,-233.66,235.85,128.352,'#e4dccd','plaza',5.43);
 // Offset between the observed blocks: there is no straight road through
 // any of the buildings or between the two interior courtyards.
 plane(12.57,.028,-228.704,8.12,137.375,'#decbb4','walk',4.47);
 for(let x of [9.412,15.998])plane(x,.041,-228.704,.137,137.375,warm);
 for(let [x,z,w]of [[-30,-204,167],[-20,-253,171]]){
  plane(x,.029,z,w,8.383,'#d4c3b3','walk',5.09);
  for(let f of [-1,1])plane(x,.037,z+3.666*f,w,.153,'#998574');
  for(let i=-6;i<=6;i++){
   let X=x+i*12.421;
   if(Math.abs(X-12)<7.2||i===-6)continue;
   plane(X,.044,z,.403,7.296,'#efdfc8');
  }
 }
 wings.forEach((b,i)=>fascia(k,b,i,models,fittings));
 const greens=[[-93,-192],[-69,-192],[-44,-192],[-19,-192],[4,-192],[34,-192],[53,-192],[96,-193],
  [-100,-244.47],[-71,-244.47],[-45,-244.47],[-27,-244.47],[-2,-244.47],[29,-244.47],[40,-244.47],[96,-244.47]];
 for(let [i,[x,z]] of greens.entries()){
  planter(k,x,z,4.559,2.296,.061);k.tree(x,z,6.176+i%4*.376,2.681+i%3*.381,!(i%5));
  if(i%2===0)k.lampPost(x-3.576,z,4.321,.03);
  if(i%3===0)k.seat(x,z-1.862,PI)
 }
 for(let [x,z]of [[-69,-182.61],[-25,-258.865],[33,-260.221],[64,-177.68]])bikeRow(k,x,z,6,0,1.013,.076);
 // A light string bends with the long pedestrian street; no hard object
 // is in the sightline down the entrance aisle.
 for(let z of [-203.4,-252.94]){
  for(let n=-5;n<=2;n++){
   const x=n*17.8+3.224;
   post(x,z+.29,.061,6.63,.091,'#856044','solid',7);k.circle(x,z+.29,.137);
   if(n===2)break;
   for(let j=0;j<13;j++){
    const p=t=>[x+17.8*t/13,6.56-1.436*Math.sin(t*PI/13),z+.29];
    beam(p(j),p(j+1),.019,.018,'#535459','fine',4);
    const [X,Y,Z]=p(j+.5);post(X,Z,Y-.196,.202,.069,j%3?lamp:'#fff3cd','litDecor',5)
   }
  }
 }
 for(let side of [-1,1]){
  const X=12.58+side*4.191;
  k.solid(X,3.167,-294.34,.571,6.224,.821,ink,'litWall');
  box(X,3.164,-294.839,.102,6.157,.087,lamp,'litDecor')
 }
 box(12.58,5.731,-294.51,9.254,1.237,.882,'#755142','litWall');
 box(12.58,6.449,-294.51,9.729,.236,1.283,'#b49b72');
 sign('中 交 金 街',12.58,5.761,-294.992,5.961,.958,PI,{gold:true});
 sign('育 红 东 路',12.58,5.766,-294.029,5.222,.838,0,{fg:'#fff4da',bg:'#43616a'});
 k.name('中交金街 · 南段',12.61,-247.687,8.59,99);
 k.name('美庐城 · 南街',-27,-253,176.21,12.2);
 k.mark('南街 · 灯下散步',-43.418,-256.552,1.568,.096);
 k.mark('育红东路 · 金街口',12.57,-294.961,PI,.069)
}
