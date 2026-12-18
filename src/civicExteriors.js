// Exterior-only landmark shells for mapped civic buildings.
//
// The footprint and roof height are never invented here: each entry keys an
// existing district.json building by its measured centre, width, depth and
// height.  The shell only replaces the generic façade treatment; no interior,
// floor plan, resident access or private point is added.
import {box,plane,face,post as postPillar} from './gfx.js';
import {siteText,sign} from './siteKit.js';

const defs=new Map([
 // Public schools and education sites.
 ['2760|1240',{style:'school',name:'盐城市大丰区第一小学',front:Math.PI}],
 ['3354|-450',{style:'school',name:'大丰区飞达路初级中学',front:0}],
 ['2619|-344',{style:'school',name:'盐城市大丰区人民路小学',front:Math.PI}],
 ['-3685|2695',{style:'conference',name:'大丰华东国际会议中心',front:Math.PI}],
 // Culture and public reading.
 ['5736|436',{style:'museum',name:'大丰博物馆',front:Math.PI}],
 ['5750|351',{style:'book',name:'卯酉书局',front:0}],
 // Commerce and department stores.
 ['2676|946',{style:'department',name:'大丰百货大楼',front:Math.PI}],
 ['4852|-149',{style:'mall',name:'万佳城市广场',front:Math.PI}],
 ['2545|-809',{style:'mall',name:'欧蓓莎家居广场',front:0}],
 // Financial and postal civic frontages.
 ['1258|397',{style:'bank',name:'浦发银行',front:Math.PI}],
 ['1218|490',{style:'bank',name:'苏州银行大丰支行',front:0}],
 ['1442|915',{style:'bank',name:'江苏太仓农村商业银行',front:Math.PI}],
 ['2670|3249',{style:'bank',name:'大丰农商银行',front:0}],
 ['2616|800',{style:'post',name:'大丰邮政',front:Math.PI}],
 // Small public-health buildings; the main hospital block already has its
 // own centralSouth/middleQuay exterior treatment.
 ['2195|2289',{style:'clinic',name:'红花社区卫生服务站',front:Math.PI}],
 ['3184|950',{style:'clinic',name:'哈妮宠物医院',front:0}]
]);

const key=b=>`${b.x}|${b.z}`;
const atFront=(b,a,depth=.5)=>[b.x,b.z+Math.cos(a)*(b.d*.5+depth)];
const trim=(b,a,y,w,h,d,c,m='fine')=>{
 const [x,z]=atFront(b,a,d*.5+.018);face(x,y,z,w,h,c,m,a)
};
function windows(b,a,cols,rows,base,span,glass='#688b98'){
 const W=Math.max(2,b.w-4),unit=W/cols;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=b.x-W*.5+unit*(i+.5),y=base+j*span;
  const [_,z]=atFront(b,a,.042);
  face(x,y,z,Math.max(.62,unit-.78),Math.min(1.95,span*.57),glass,'screenGlass',a);
 }
}
function sideWindows(b,front,rows,glass='#688b98'){
 const a=front+Math.PI/2,W=Math.max(2,b.d-3.2),unit=W/Math.max(2,Math.round(W/5.7));
 for(let j=0;j<rows;j++)for(let i=0;i<Math.max(2,Math.round(W/5.7));i++){
  const z=b.z-W*.5+unit*(i+.5),y=2.8+j*3.2;
  const x=b.x+Math.cos(a)*(b.w*.5+.042);
  face(x,y,z,Math.max(.62,unit-.66),1.62,glass,'screenGlass',a)
 }
}
function entrance(b,a,w=6,h=3.8,c='#355966'){
 const [x,z]=atFront(b,a,.095);
 face(x,h*.5,z,w,h,'#b8d0d5','screenGlass',a);
 trim(b,a,h-.22,w+.18,.26,.18,c,'fine');
 for(let i=-1;i<=1;i++)trim(b,a,h*.5,w/3-.14,.08,.23,c,'fine');
}
function signAt(b,a,text,y,w=8,bg='#1e5960',fg='#fff9e6'){
 const [x,z]=atFront(b,a,.19);sign(text,x,y,z,Math.min(w,b.w-2.1),.72,a,{bg,fg,shadow:true})
}
function cross(b,a,y){
 const [x,z]=atFront(b,a,.22);
 face(x,y,z,.24,1.15,'#e44b43','litDecor',a);face(x,y,z,1.15,.24,'#e44b43','litDecor',a)
}
function school(b,d){
 const body='#e8dfcf',red='#9b4e42',blue='#2a7184';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,b.h+.12,b.z,b.w+.35,.24,b.d+.35,red,'fine');
 trim(b,b.front,b.h*.47,b.w-.9,.17,.18,red);
 windows(b,b.front,Math.max(4,Math.round(b.w/7)),Math.max(1,Math.floor((b.h-3)/3.3)),2.7,3.25);
 entrance(b,b.front,Math.min(7.2,b.w*.23),Math.min(4.1,b.h*.32),blue);
 signAt(b,b.front,b.civicName,b.h*.78,Math.min(16,b.w*.68),blue);
 if(!d){
  for(let i=0;i<3;i++)postPillar(b.x-b.w*.28+i*b.w*.28,b.z+Math.cos(b.front)*(b.d*.5+.37),0,1.8,.035,red,'fine',6)
  plane(b.x,.012,b.z,b.w+3.6,b.d+3.6,'#d6d0c4','walk',4.8)
 }
 return true
}
function conference(b,d){
 const body='#e5e1d8',blue='#356a85';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 box(b.x,b.h+.18,b.z,b.w+.55,.36,b.d+.55,'#aeb9bd','fine');
 windows(b,b.front,Math.max(5,Math.round(b.w/9)),Math.max(1,Math.floor((b.h-2)/3.6)),2.5,3.55,'#547b8a');
 entrance(b,b.front,Math.min(11,b.w*.23),Math.min(4.5,b.h*.34),blue);
 signAt(b,b.front,b.civicName,b.h*.73,Math.min(22,b.w*.62),blue);
 if(!d)plane(b.x,.012,b.z,b.w+4.2,b.d+4.2,'#d4d1c7','plaza',5.2);
 return true
}
function museum(b,d){
 const stone='#4c5960',glass='#4d7985';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,stone,'fine',3.7);
 box(b.x,b.h*.34,b.z,b.w+.22,.22,b.d+.22,'#222f36','fine');
 windows(b,b.front,Math.max(4,Math.round(b.w/8)),Math.max(1,Math.floor((b.h-3)/3.8)),2.4,3.7,glass);
 entrance(b,b.front,Math.min(10,b.w*.27),Math.min(4.6,b.h*.34),'#283f49');
 signAt(b,b.front,b.civicName,b.h*.78,Math.min(16,b.w*.56),'#283f49');
 if(!d)plane(b.x,.012,b.z,b.w+3.9,b.d+3.9,'#b9b9b0','plaza',5.2);
 return true
}
function book(b,d){
 const body='#b9a78e',glass='#698994';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(2,Math.round(b.w/4)),Math.max(1,Math.floor((b.h-2)/3.3)),2.3,3.25,glass);
 entrance(b,b.front,Math.min(4.2,b.w*.6),Math.min(3.6,b.h*.45),'#496f77');
 signAt(b,b.front,b.civicName,b.h*.8,Math.min(9,b.w*1.2),'#496f77');
 if(!d)plane(b.x,.012,b.z,b.w+2.3,b.d+2.3,'#c8c0b0','walk',4.7);
 return true
}
function mall(b,d){
 const body='#d6c4ad',red='#a35a47',glass='#5b7b82';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(6,Math.round(b.w/8)),Math.max(1,Math.floor((b.h-3)/3.5)),2.5,3.45,glass);
 trim(b,b.front,b.h*.74,b.w-.5,.44,.25,red,'fine');
 entrance(b,b.front,Math.min(13,b.w*.23),Math.min(4.8,b.h*.3),red);
 signAt(b,b.front,b.civicName,b.h*.8,Math.min(19,b.w*.63),red);
 if(!d)plane(b.x,.012,b.z,b.w+5,b.d+5,'#c7c5bd','plaza',5.4);
 return true
}
function department(b,d){
 mall(b,d);
 trim(b,b.front,b.h*.52,Math.min(b.w*.56,18),.22,.2,'#e3bd54','litDecor');
 return true
}
function bank(b,d){
 const body='#d5d2c9',glass='#5c7e87',gold='#b59350';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(3,Math.round(b.w/7)),Math.max(1,Math.floor((b.h-3)/3.5)),2.5,3.4,glass);
 entrance(b,b.front,Math.min(7.5,b.w*.26),Math.min(4.2,b.h*.32),gold);
 signAt(b,b.front,b.civicName,b.h*.79,Math.min(14,b.w*.75),'#355e68');
 if(!d)plane(b.x,.012,b.z,b.w+3.2,b.d+3.2,'#c9c7bd','plaza',4.8);
 return true
}
function post(b,d){
 const body='#e6dfcf',red='#b33d3f';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 trim(b,b.front,b.h*.72,b.w-.8,.52,.18,red,'fine');
 windows(b,b.front,Math.max(2,Math.round(b.w/5)),Math.max(1,Math.floor((b.h-2)/3.5)),2.4,3.4,'#6b8588');
 entrance(b,b.front,Math.min(5.5,b.w*.38),Math.min(4,b.h*.34),red);
 signAt(b,b.front,b.civicName,b.h*.79,Math.min(11,b.w*.85),red);
 if(!d)plane(b.x,.012,b.z,b.w+2.8,b.d+2.8,'#cbc9c0','walk',4.7);
 return true
}
function clinic(b,d){
 const body='#e5e8e2',teal='#378b8b';
 box(b.x,b.h*.5,b.z,b.w,b.h,b.d,body,'fine',3.7);
 windows(b,b.front,Math.max(2,Math.round(b.w/5)),Math.max(1,Math.floor((b.h-2)/3.4)),2.3,3.35,'#6e9296');
 trim(b,b.front,b.h*.72,b.w-.7,.4,.17,teal,'fine');
 entrance(b,b.front,Math.min(5.8,b.w*.36),Math.min(4,b.h*.35),teal);
 cross(b,b.front,b.h*.76);signAt(b,b.front,b.civicName,b.h*.88,Math.min(12,b.w*.92),teal);
 if(!d)plane(b.x,.012,b.z,b.w+2.8,b.d+2.8,'#ced4cc','walk',4.7);
 return true
}

export function civicExterior(b,detail){
 const def=defs.get(key(b));if(!def)return false;
 b.front=def.front;b.civicName=def.name;
 switch(def.style){
  case 'school':return school(b,detail);
  case 'conference':return conference(b,detail);
  case 'museum':return museum(b,detail);
  case 'book':return book(b,detail);
  case 'mall':return mall(b,detail);
  case 'department':return department(b,detail);
  case 'bank':return bank(b,detail);
  case 'post':return post(b,detail);
  case 'clinic':return clinic(b,detail);
  default:return false
 }
}

export const civicExteriorCount=defs.size;

