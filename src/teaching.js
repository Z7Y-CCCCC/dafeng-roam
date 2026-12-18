// Four floors in each of the eight academic wings. All 105 rooms use real
// openings, shared circulation and the player's usual physics, never portals.
// Only the total / class count is historically informed. The layout is original.
import {PI,TAU,seeded,block,disk,footprints,collisions,slope,clamp} from './layout.js';
import {T,cam,sim,scene,template,canvas,material,mats,textMat,grain,box,plane,face,quad,post,beam,ao,shade} from './gfx.js';
import {bay} from './details.js';
import {furnishInit,furnishing} from './classroom.js';
import {eyeFlight} from './motion.js';
const ivory='#f2f0e6',mint='#b7cfc5',trim='#eef0e8',edge='#7c6250',enamel='#496d6a';
const floors=[.12,4.04,7.86,11.68],X0=72.37,H=3.82,levels=['一','二','三','四'];
export const rooms=[],wings=[];
const r=seeded(201409),shells=new Map(),detailGroups=[];
let signs,draw;
function prepare(){
 signs=canvas(2240,2688,()=>{});draw=signs.getContext('2d');
 material('doorTitles',signs,{shadow:false,wrap:false,emissive:0x19221e});
 material('aisle',null,{shadow:false,emissive:0x272824});
 material('roomWall',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#f7f5ee';g.fillRect(0,0,w,h);grain(g,w,h,6)
 }),{shadow:false,emissive:0x2c2b28});
 furnishInit();
 for(let i=0;i<4;i++){
  textMat('numberFloor'+i,(i+1)+' F',{w:192,h:192,fg:'#fffee8',bg:'#2f6058',size:81,font:'Arial'});
  textMat('wayFloor'+i,i===3?'楼梯   ↓':'楼梯   ↑',{w:512,h:134,fg:'#fffbe7',bg:'#2a625a',size:78,font:'"Microsoft YaHei"'})
 }
 textMat('exitYard','内院',{w:352,h:136,fg:'#fffbe7',bg:'#438277',size:89});
 textMat('entryHall','教室  →',{w:512,h:142,fg:'#fffef7',bg:'#225954',size:82,font:'"Microsoft YaHei",sans-serif'});
 textMat('restspace','读书角',{w:412,h:143,fg:'#fffbea',bg:'#397069',size:96});
}
function plaque(room,x,y,z,a,w,h){
 const i=room.index,U=i%5*448,V=Math.floor(i/5)*128;
 if(!room.printed){
  const g=draw;g.save();g.translate(U,V);
  g.fillStyle=room.grade?['','#265953','#225167','#68463e'][room.grade]:'#4e594b';g.fillRect(0,0,448,128);
  g.lineWidth=2;g.strokeStyle='#e4dcb8';g.strokeRect(9,9,430,110);
  g.fillStyle='#fff9e6';g.textAlign='center';g.textBaseline='middle';g.font='600 66px "Microsoft YaHei",sans-serif';
  g.fillText(room.name,224,65,380);g.fillStyle='#d4bf86';
  for(let t of [21,427]){g.beginPath();g.arc(t,66,3.8,0,TAU);g.fill()}
  g.restore();room.printed=true
 }
 const u=(U+2)/2240,v=1-(V+126)/2688,k=444/2240,l=124/2688;
 const A=w/2*Math.cos(a),B=-w/2*Math.sin(a);
 quad([[x-A,y-h/2,z-B],[x+A,y-h/2,z+B],[x+A,y+h/2,z+B],[x-A,y+h/2,z-B]],'#fff','doorTitles',[u,v,u+k,v,u+k,v+l,u,v+l])
}
function shell(sideDoor){
 if(shells.has(sideDoor))return shells.get(sideDoor);
 const start=collisions.length;
 const proto=template(()=>{
  plane(X0,.121,-125.64,12.30,11.47,'#fafcf9','terrazzo',4.12);
  box(X0,3.838,-125.61,12.30,.153,11.3,'#fdfbef','roomWall',3.7);
  function wall(x,z,w,d,base=.117,top=3.84,c=ivory){
   box(x,(base+top)/2,z,w,top-base,d,c,'roomWall',3.22);
   if(base<.2&&top>1.5){
    box(x,.766,z,w+.016,1.25,d+.016,mint,'inside');
    box(x,.206,z,w+.023,.174,d+.023,'#778980','inside');
    box(x,1.409,z,w+.021,.049,d+.021,'#a59a7e','inside')
   }
   if(base<1.7)block(x,z,w,d,3.82,.04)
  }
  wall(78.418,-125.66,.201,11.23);
  if(sideDoor){
   wall(66.281,-121.94,.122,3.89);
   wall(66.281,-128.414,.122,5.72);
   wall(66.281,-124.728,.124,1.684,2.87,3.84);
   for(let z of [-123.895,-125.551])box(66.284,1.522,z,.181,2.85,.092,enamel,'inside');
   box(66.281,2.914,-124.728,.16,.116,1.74,enamel,'inside')
  }else wall(66.281,-125.64,.123,11.25);
  // Every room has two passages from the gallery, even the smaller seminars.
  const z=-131.18;
  for(const [a,b]of [[66.22,66.694],[68.712,75.198],[77.358,78.52]])wall((a+b)*.5,z,b-a,.236);
  wall(X0,z,12.3,.238,2.84,3.82);
  for(let x of [66.711,68.696,75.21,77.341]){
   box(x,1.497,z,.09,2.856,.328,enamel,'inside');
   box(x,2.932,z,.127,.073,.342,trim,'inside')
  }
  for(let x of [67.701,76.273]){
   box(x,2.852,z,2.11,.119,.333,enamel,'inside');
   box(x,.128,z,2.03,.018,.253,'#979c97','inside')
  }
  // Metal frames and clear panes: the view through these openings is the
  // actual campus. The exterior glass shader is only front-facing.
  const Z=-120.13;
  wall(X0,Z,12.3,.252,.044,1.267);
  wall(X0,Z,12.3,.252,3.292,3.86);
  box(X0,1.282,Z-.036,12.3,.079,.539,'#e1dfcf','inside');
  box(X0,1.137,Z-.125,12.25,.12,.085,'#f3eddf','inside');
  for(let i=0;i<3;i++){
   let x=68.27+i*4.1;
   for(let y of [1.311,2.873,3.29])box(x,y,Z,4.07,.073,.232,'#c7cdcb','inside');
   for(let k=-2;k<=2;k++){
    let p=x+k*1.025;
    box(p,2.24,Z,Math.abs(k)===2?.19:.057,2.19,.223,'#d6d8d0','inside');
    if(k===2)continue;
    box(p+.494,1.725,Z-.104,.962,.028,.035,'#989f9a','inside');
    if(k!==0)box(p+.06,1.742,Z-.141,.022,.219,.033,'#656c65','inside')
   }
  }
 });
 const ret={proto,obstacles:collisions.splice(start)};shells.set(sideDoor,ret);return ret
}
function copyRoom(room,item,always=false){
 const {dir,x,front,level,scale}=room;
 const group=item.proto.clone();
 group.position.set(x-X0*dir*scale,level-.12,front+120*dir);
 group.rotation.y=dir===1?0:PI;group.scale.x=scale;group.name=(always?'shell:':'furnish:')+room.id;
 group.updateMatrix();group.matrixAutoUpdate=false;
 if(!always){
  group.userData.skipMirror=true;group.visible=false;room.furniture=group;room.fans=group.children.filter(e=>e.name==='ceiling-fan');
 }else{group.userData.skipMirror=true;group.visible=false;room.shell=group}
 scene.add(group);
 for(let a of item.obstacles){
  const X=x+(a.x-X0)*dir*scale,Z=front+(a.z+120)*dir;
  block(X,Z,2*a.a*scale,2*a.b,level+a.top-.12,level-.082)
 }
}
function newRoom(wing,j,slot){
 const {row,s,front,dir}=wing,level=floors[j],grade=slot<3&&row<3?row+1:0;
 const num=grade?j*6+(s===1?4:1)+slot:slot===3?(row===0?1:2+j*2+(s===1?1:0)):1+j*6+(s===1?3:0)+slot;
 const small=slot===3,idx=grade?num:small?24+num:num;
 const name=grade?'高'+levels[grade-1]+'（'+num+'）班':(small?'研习室':'自习室')+String(num).padStart(2,'0');
 const id='room-'+grade+'-'+idx,scale=small?8.63/12.3:1;
 const x=s*[55.5,72.37,84.67,45.035][slot],z=front-5.59*dir;
 const mark=grade===1&&num===5?1:grade===2&&num===7?2:grade===3&&num===7?3:0;
 const X=v=>x+dir*(v-X0)*scale,Z=v=>front+dir*(v+120);
 const style=mark?0:grade?(grade*3+num+slot)%5:small?6:(idx%2?5:7);
 const sideDoor=slot===1&&dir===s||slot===0&&dir!==s;
 const room={id,index:rooms.length,name,x,z,grade,number:num,code:idx,scale,front,dir,level,floor:j+1,side:s,row,mark,style,sideDoor,wing};
 const ready={x:X(66.991),z:Z(-124.55),yaw:dir*1.48,pitch:-.071,level,id,name,room:true};
 if(style>=5){ready.x=X(67.107);ready.z=Z(-124.1)}
 room.dest=ready;
 room.entry={x:X(67.697),z:Z(-133.8),yaw:dir>0?PI:0,pitch:-.025,level};
 room.frontDoor={x:X(76.28),z:Z(-133.18),yaw:dir>0?PI:0,pitch:0,level};
 room.seat={x:X(69.447),z:Z(-123.204),h:level+.858};
 rooms.push(room);wing.rooms.push(room);
 copyRoom(room,shell(sideDoor),true);copyRoom(room,furnishing(style));
 for(let u of [67.7,76.255]){
  const xx=X(u);
  box(xx,level+3.095,Z(-131.319),1.57,.478,.076,'#f3e9c9','aisle');
  plaque(room,xx,level+3.095,Z(-131.363),dir===1?PI:0,1.515,.425)
 }
 plaque(room,X(72.37),level+2.33,Z(-131.325),dir===1?PI:0,2.13,.61);
 plaque(room,X(67.54),level+3.095,Z(-131.034),dir===1?0:PI,1.23,.36);
 if(sideDoor)plaque(room,X(66.203),level+2.504,Z(-123.19),-dir*PI/2,.943,.284);
 // A restrained class card next to the board. No personal information is
 // printed on the public wall, the door or the class directory.
 plaque(room,X(78.19),level+3.151,Z(-128.351),-dir*PI/2,1.3,.379);
 // From a distance an inexpensive closed shell keeps the building solid.
 // It only renders on the exterior; the real furnished rooms replace it up close.
 for(let i=0;i<3;i++){
  const u=68.27+i*4.1,xx=X(u),height=level+2.138;
  bay(xx,height,front+dir*.013,3.941*scale,2.04,['#f7f8fa','#d7e0e2','#e1e9f4','#d8dcde'][~~(r()*4)],dir===1?0:PI);
  box(xx,level+1.165,front+dir*.061,4.10*scale,.107,.256,'#e8e5d8','fine');
  box(xx,level+3.193,front+dir*.044,4.12*scale,.111,.15,'#ede6d2','fine');
  box(xx-1.987*scale,level+2.09,front,scale*.17,2.19,.136,'#f1e8dc','fine')
 }
 // Backing above and below each window is always present, including at low LOD.
 box(x,level+.58,front-.06*dir,12.3*scale,1.176,.137,'#fff4e8','wall',4.7);
 box(x,level+3.488,front-.06*dir,12.3*scale,.65,.137,'#fff8e8','wall',4.7);
}
function buildSteps(wing){
 const {s,front,dir}=wing;
 const X=u=>s*u,Z=d=>front-dir*d;
 const outside=36.32,inner=40.70,middle=38.51,A=37.44,B=39.58;
 const dark='#475e5e',oak='#8c5d36',steel='#a1b0ae',cream='#e6ded0';
 for(let x of [outside,inner]){
  box(X(x),7.79,Z(5.66),.174,15.58,11.42,'#edebdc','roomWall',4.22);
  block(X(x),Z(5.66),.188,11.42,15.71)
 }
 // Waist high landing windows let in daylight. Split flights stay separate
 // on the height grid so the next storey never steals a grounded player.
 box(X(38.51),7.7,Z(3.509),4.36,15.48,.146,'#f1ecdd','roomWall',4.12);
 block(X(38.51),Z(3.509),4.36,.146,16.1);
 for(let j=0;j<3;j++){
  const h=floors[j],H=floors[j+1],mid=(h+H)*.5,start=11.29,bend=5.86,L=start-bend;
  box(X(middle),mid-.122,Z(4.69),4.23,.245,2.41,'#d7d1c5','aisle');
  plane(X(middle),mid+.014,Z(4.693),4.24,2.411,'#fbf5ed','terrazzo',3.37);
  slope(X(middle),Z(4.692),4.34,2.464,mid,true);
  face(X(middle),mid+1.57,Z(3.594),.9,.884,'#fff','numberFloor'+(j+1),dir===1?PI:0);
  for(let flight=0;flight<2;flight++){
   const xx=flight?B:A,n=12,dh=(H-h)/2/n,dd=L/n;
   const at=k=>flight?bend+k*dd:start-k*dd;
   eyeFlight({x:X(xx),z:Z(at(0))},{x:X(xx),z:Z(at(n))},2.115,flight?mid:h,flight?H:mid,true);
   for(let i=0;i<n;i++){
    const height=(flight?mid:h)+(i+1)*dh,depth=at(i+.5);
    const edgeZ=Z(at(i));
    box(X(xx),height-.176,Z(depth),2.065,.35,dd+.015,i%2?'#b6b9ae':'#bbbcb5','aisle');
    box(X(xx),height-.027,edgeZ,2.062,.055,.088,'#d8cdb0','aisle');
    box(X(xx),height+.003,Z(at(i+.26)),2.06,.008,.038,dark,'aisle');
    slope(X(xx),Z(depth),2.115,dd+.018,height,true);
    if(i%2===0)for(let off of [-.942,.942]){
     const railY=(flight?mid:h)+(i+.5)*dh+.936;
     post(X(xx+off),Z(depth),height,Math.max(.3,railY-height),.024,steel,'aisle',5)
    }
   }
   for(let off of [-.94,.94]){
    const ax=X(xx+off),aa=flight?mid:h,bb=flight?H:mid;
    beam([ax,aa+.97,Z(at(0))],[ax,bb+.97,Z(at(n))],.054,.054,oak,'aisle',8);
    beam([ax,aa+.59,Z(at(0))],[ax,bb+.59,Z(at(n))],.018,.018,steel,'aisle',6);
   }
  }
 }
 block(X(middle),Z(8.595),.218,5.392,15.57);
 // No downward flight below ground and no upward flight above floor four.
 for(let [x,j] of [[B,0],[A,3]]){
  const h=floors[j];
  box(X(x),h+.514,Z(11.18),2.13,1.06,.136,'#c6c5b9','aisle');
  box(X(x),h+1.059,Z(11.18),2.16,.081,.225,oak,'aisle');
  block(X(x),Z(11.18),2.19,.151,h+2.05,h-.051)
 }
 for(let i=0;i<4;i++){
  const h=floors[i];
  face(X(38.51),h+2.877,Z(11.428),1.536,.387,'#fff','wayFloor'+i,dir>0?PI:0);
  box(X(38.51),h+3.06,Z(11.349),4.32,.817,.144,'#ddd6c6','aisle');
  box(X(38.51),h+3.047,Z(13.77),1.13,.074,.246,'#ffffe5','glow');
  face(X(36.459),h+1.8,Z(13.52),.855,.84,'#fff','numberFloor'+i,s*PI/2)
 }
 wing.stair={a:X(A),b:X(B),middle:X(middle),entry:Z(12.72),turn:Z(4.721),dir};
}
function readingNook(wing,j){
 const {s,front,dir}=wing,x=s*45.035,Z=u=>front-u*dir,h=floors[j];
 slope(x,Z(5.64),8.71,11.34,h,j>0);
 plane(x,h+.008,Z(5.6),8.6,11.4,'#eee1d1','terrazzo',4.21);
 box(x,h+3.637,Z(5.6),8.65,.207,11.4,'#f3efe1','aisle');
 box(x,h+1.82,Z(.104),8.67,3.82,.23,'#e4e5d9','roomWall',4.4);
 block(x,Z(.106),8.63,.238,h+3.78,h-.083);
 face(x,h+2.02,Z(.226),4.73,2.26,'#fffeef','board',dir===1?PI:0);
 box(s*49.31,h+1.84,Z(5.59),.13,3.78,11.21,'#d3dace','roomWall',3);
 block(s*49.31,Z(5.59),.145,11.21,h+3.71,h-.08);
 for(let i of [-1,1]){
  let u=x+2.83*i;
  for(let v of [3.62,7.76]){
   box(u,h+.495,Z(v),.782,.107,3.39,'#fce3c9','wood');
   box(u+i*.36,h+.765,Z(v),.077,.559,3.36,'#ddbb8c','wood');
   for(let t of [-1,1])box(u,h+.243,Z(v+t*1.39),.572,.487,.195,'#676a5d','aisle');
   block(u,Z(v),.8,3.41,h+1.08,h-.042)
  }
 }
 for(let v of [3.42,7.82])box(x,h+3.479,Z(v),1.25,.085,.235,'#fff9e5','glow');
 box(x,h+3.156,Z(11.16),8.632,.746,.17,'#e9decb','aisle');
 face(x,h+3.129,Z(11.26),1.14,.366,'#fff','restspace',dir>0?PI:0);
 for(let i of [-1,1])bay(x+i*2.05,h+2.11,Z(-.038),3.32,1.937,'#e7e4db',dir>0?0:PI)
}
export function schoolWing(x,z,w,d,name,hip,ac){
 if(!signs)prepare();
 const row=[-128,-175,-240,-286].indexOf(z),s=Math.sign(x),dir=row%2?-1:1,front=z+d*.5*dir;
 const wing={x,z,w,d,front,row,s,dir,rooms:[],title:(s>0?'东':'西')+levels[row]+'区'};
 wings.push(wing);footprints.push({x,z,w,d,name,style:'main'});
 const Z=u=>front-dir*u,X=u=>s*u,a=dir===1?0:PI;
 buildSteps(wing);
 const beyond=d-11.24,mid=11.24+beyond/2;
 for(let j=0;j<4;j++){
  const h=floors[j],next=j===3?15.5:floors[j+1];
  for(let i=0;i<3;i++)newRoom(wing,j,i);
  if(row===3||(row===0&&s===1&&j===0))newRoom(wing,j,3);else readingNook(wing,j);
  // Gallery, crossing and foyer floors share the same support height.
  slope(x,Z(mid),w-.029,beyond+.193,h,j>0);
  slope(X(66.04),Z(5.66),49.43,11.52,h,j>0);
  plane(x,h+.009,Z(mid),w-.07,beyond+.226,'#f2f0df','terrazzo',4.16);
  plane(X(63.94),h+.01,Z(5.65),4.68,11.4,'#fff','terrazzo',4.166);
  box(x,next-.171,Z(mid),w,.266,beyond+.09,'#eee8da','aisle');
  box(X(63.94),next-.174,Z(5.62),4.64,.267,11.3,'#efeadd','aisle');
  for(let i=0;i<8;i++){
   let xx=x-23.23+i*6.63;
   box(xx,h+3.398,Z(mid),1.45,.114,.327,'#b4aba0','aisle');
   box(xx,h+3.326,Z(mid),1.373,.036,.227,'#fffbe8','glow')
  }
  for(let u of [2.18,5.497,8.78]){
   box(X(63.96),h+3.385,Z(u),1.452,.122,.347,'#bcbfb8','aisle');
   box(X(63.96),h+3.31,Z(u),1.35,.044,.248,'#fffbe1','glow')
  }
  // A sheltered doorway to each courtyard, with long windows along the hall.
  for(let k=0;k<2;k++){
   const A=k?72.23:36.23,B=k?91.72:57.58;
   const width=B-A,xx=X((A+B)/2);
   box(xx,h+.49,Z(d-.12),width,.996,.214,'#edddca','aisle');
   box(xx,h+3.391,Z(d-.12),width,.867,.214,'#f3d5ba','aisle');
   block(xx,Z(d-.12),width,.218,h+3.73,h-.082);
   for(let t=0;t<5;t++){
    let xx=X(A+(t+.5)*width/5);
    bay(xx,h+1.966,Z(d+.004),width/5-.095,1.989,'#e6eef3',dir===1?PI:0);
    box(X(A+t*width/5),h+1.92,Z(d-.12),.112,2.06,.239,trim,'aisle')
   }
   for(let t=0;t<=20;t++)box(X(A+t*width/20),h+1.956,Z(d-.13),.047,2.025,.092,'#c2ccc1','aisle');
   box(xx,h+2.541,Z(d-.147),width,.045,.124,'#b8bbb3','aisle');
   box(xx,h+.962,Z(d-.133),width,.084,.32,'#cfcebd','aisle')
  }
  for(let u of [57.61,72.2]){
   box(X(u),h+1.8,Z(d-.135),.294,3.69,.433,'#f4eddf');
   block(X(u),Z(d-.135),.306,.44,h+3.74,h-.089)
  }
  box(x,h+3.388,Z(d-.14),15.21,.769,.26,'#eed5be','aisle');
  face(x,h+3.324,Z(d-.002),1.46,.415,'#fff','exitYard',dir===1?PI:0);
  for(let lo of [36.32,91.64]){
   const n=lo>50?s:-s,xx=X(lo);
   box(xx,h+1.83,Z(mid),.187,3.87,beyond+.1,'#f9f6ea','wall',3.7);
   block(xx,Z(mid),.19,beyond+.18,h+3.8,h-.09);
   for(let i=0;i<3;i++)bay(xx+n*.12,h+2.1,Z(2.94+i*5.04),3.31,2.17,'#d9dee1',n*PI/2)
  }
  // A narrow visual return at the end of the classroom row.
  box(X(91.29),h+1.86,Z(5.59),.94,3.87,11.26,'#f8f3e9','wall',4.46);
  block(X(91.29),Z(5.586),.944,11.29,h+3.84,h-.074);
  if(j===0){
   box(X(63.94),3.52,Z(.03),4.82,.904,.266,ivory,'aisle');
   face(X(63.94),3.504,Z(-.113),1.88,.528,'#fff','entryHall',a);
   box(X(63.94),3.81,Z(-.815),6.253,.246,2.052,'#f7f4e7');
   for(let t of [-1,1]){
    let xx=X(63.94+t*2.272);
    box(xx,1.848,Z(-.163),.325,3.695,.507,'#f8f6ed');
    block(xx,Z(-.163),.343,.516)
   }
  }else{
   box(X(63.94),h+.521,Z(.063),4.61,1.07,.189,'#fff8ed','wall',4.1);
   box(X(63.94),h+3.395,Z(.063),4.61,.848,.196,'#fff8ed','wall',4.1);
   bay(X(63.94),h+2.023,Z(-.054),4.41,2.02,'#e8eff1',a);
   for(let v=-2;v<=2;v++)box(X(63.94+v*1.083),h+2.029,Z(.15),.074,2.115,.158,'#c3c7bd','aisle');
   block(X(63.94),Z(.065),4.659,.221,h+3.8,h-.077)
  }
  box(X(38.53),h+1.877,Z(.053),4.46,3.88,.23,'#f7f3ed','wall',5.41);
  if(!name)bay(X(38.55),h+2.09,Z(-.088),3.33,2.202,'#e0e4db',a);
  for(let l of [36.66,40.732,49.34,61.582,66.202,78.491,91.38]){
   const xx=X(l);
   box(xx,h+1.857,Z(-.123),.37,3.771,.314,'#fffcf4');
   box(xx,next-.25,Z(-.204),.638,.348,.445,'#eed3b3','fine')
  }
  for(let lo of [36.29,91.75])box(X(lo),next-.14,z,.57,.418,d+.58,'#ebd4b6');
  for(let s0 of [-1,1]){
   const zz=z+s0*d*.5;
   box(x,next-.125,zz,w+.446,.402,.53,'#e5c29f');
   box(x,next+.075,zz,w+.564,.094,.615,'#fffdf6','fine')
  }
  if(j&&dir>0)for(let u of [52.4,59.79,73.23,81.39,88.47])ac(X(u),h+.635,front+.36);
 }
 if(name){
  const xx=X(38.69);
  box(xx,7.89,front+.171,3.57,15.131,.358,'#faf5eb');
  const id=textMat('building-'+name,name,{w:256,h:1024,vertical:true,fg:'#17665e',shadow:true});
  face(xx,11.345,front+.361,1.694,5.779,'#fff',id);
  box(xx-.59,7.807,front+.361,.312,.761,.079,'#22726b','fine')
 }
 for(let u of [36.24,91.71]){
  box(X(u),7.789,z,.297,15.587,.239,'#f1e6d7');
  box(X(u),.277,z,.483,.574,d+.332,'#828882')
 }
 for(let q of [49.334,90.983])box(X(q),.221,Z(-.092),q<50?25.16:1.52,.472,.241,'#989992');
 hip(x,16.171,z,w+2.40,d+2.36,Math.min(3.2,d*.2),'#fff9f2');
 box(x,15.506,z,w+.426,.361,d+.296,'#ecd3b3');
}
export function roomAt(x,z,h){
 if(Math.abs(x)<40.55||Math.abs(x)>90.89||z>-119.95||z< -293.9)return null;
 for(const wing of wings){
  const depth=(wing.front-z)*wing.dir;
  if(x*wing.s<0||depth<.02||depth>11.25)continue;
  for(const room of wing.rooms)if(Math.abs(x-room.x)<6.15*room.scale&&h>room.level-.33&&h<room.level+2)return room
 }
 return null
}
export function schoolFrame(t){
 const q=cam.position;
 for(const room of rooms){
  const dx=Math.abs(room.x-q.x),dz=Math.abs(room.z-q.z),dy=Math.abs(room.level+1.73-q.y);
  const inside=dx<7.75&&dz<7&&dy<3.15;
  // Shells, furniture and their unique chalkboards only need to be submitted
  // for the rooms that can be seen through open doorways near the viewer.
  // The door may be several metres nearer than the centre of its room.
  // Decide before entering the gallery, independent of gaze. On the way
  // out keep the last row alive through the next landing / turn.
  const door=room.frontDoor,doorDist=Math.max(Math.abs(q.x-door.x),Math.abs(q.z-door.z));
  const a=room.shell.visible?5.6:0,b=room.furniture.visible?4.8:0;
  const show=inside||dy<5.21+a*.09&&(dx<29.3+a&&dz<22.51+a||doorDist<21.35+a);
  room.shell.visible=show;room.furniture.visible=show&&(inside||dy<3.39+b*.089&&(dx<23.62+b&&dz<17.75+b||doorDist<16.17+b));
  if(room.furniture.visible)for(let i=0;i<room.fans.length;i++)room.fans[i].rotation.y=t*(i%2?2.48:2.75)+i+room.index*.271
 }
}
export const roomPoint=(r,u,v,h)=>[r.x+r.dir*(u-X0)*r.scale,r.level+h-.12,r.front+r.dir*(v+120)];
