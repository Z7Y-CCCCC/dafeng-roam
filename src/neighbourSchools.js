import {northFrame,buildYard} from './schoolYards.js';
import {schoolSites} from './schoolPlan.js';
import {platforms} from './siteKit.js';
// Two smaller campuses. Classroom assignments and interiors are an artistic reconstruction.
import {T,sim,chunkGroup,mats,material,canvas,grain,box,beam,quad,post,plane,face,strip,oval,ring,shade,PI,TAU,clamp,seeded,sites,atlas,nightPaint,labelFace,F,sign,placard,railing,stair,hip,planter,timber,namedRooms} from './siteKit.js';
import {schoolPrint,trinkets,classroomDressing,corridorTrim} from './schoolDetails.js';
import {schoolStreet,pinkWing} from './schoolStreet.js';
const cream='#f2ede0',pale='#e3e6dc',blue='#32777e',rust='#a5533a',black='#243535',steel='#6b8484';
const CN='一二三四五六七八九十';
const zones=['音乐教室','美术教室','科学教室','图书阅览室','计算机教室','物理实验室','科技阅览室','社团活动室'];
function supplies(){
 if(mats.schoolBoard)return;timber();schoolPrint();
 const labels=Array.from({length:9},(_,i)=>CN[i]+'年级').concat(['阅读角','自然笔记','图形与颜色','科学实验','科技与生活']);
 const boards=atlas('schoolBoard',[3,5,600,195],labels,(g,w,h,t,i)=>{
  const r=seeded(i*148+81);
  g.fillStyle=i%3===0?'#23453e':'#265048';g.fillRect(0,0,w,h);
  for(let j=0;j<720;j++){g.fillStyle='rgba(235,245,219,.027)';g.fillRect(r()*w,r()*h,r()*110,1+r()*3)}
  g.fillStyle='#f6f2d9';g.font='22px KaiTi,"Microsoft YaHei"';
  const lesson=['春天在哪里','认识三角形','长方形的周长','观潮','花生的生长','圆的面积','从平行线说起','一次函数','化学实验','读书小记','叶子的秘密','红 黄 蓝','测定重力加速度','把想象变成现实'][i];
  g.fillText(lesson,179,35);g.font='17px KaiTi,"Microsoft YaHei"';
  let s=['春 风 又 绿 江 南 岸','三条边　三个角','长 × 2 ＋ 宽 × 2','钱塘江大潮','一粒种子的旅行','S = π r²','∠1 = ∠2','y = kx ＋ b','实验 → 记录 → 观察','今天，你读了哪本书？','叶脉　叶柄　叶片','色彩与明暗','s = gt² / 2','设计   制作   测试'][i];g.fillText(s,180,96);
  g.fillStyle='#dbdeb4';g.font='15px '+F;g.fillText('大 丰  ·  课 堂 笔 记',173,154);
  g.strokeStyle='#f7d693';g.lineWidth=2;g.beginPath();
  if(i%3===0){g.arc(453,96,60,0,TAU);g.moveTo(393,96);g.lineTo(513,96);g.moveTo(453,96);g.lineTo(481,43)}
  else if(i%3===1){g.moveTo(364,136);g.lineTo(523,136);g.lineTo(456,39);g.closePath();g.moveTo(456,39);g.lineTo(456,136)}
  else{g.moveTo(354,126);g.lineTo(535,126);g.moveTo(422,162);g.lineTo(422,31);g.moveTo(366,151);g.lineTo(528,42)}
  g.stroke();g.fillStyle='#f4f5db';g.font='13px Arial';g.fillText('A',443,30);g.fillText('B',532,141);
  for(let k=0;k<41;k++){g.fillStyle='#f5f0b521';g.fillRect(r()*w,r()*h,1.5,1.1)}
 });nightPaint(boards,.38);
 material('childTile',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#b3bab2';g.fillRect(0,0,w,h);
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){g.fillStyle=(i+j)%5?'#ecece3':'#e6ebe3';g.fillRect(i*32+1,j*32+1,30.8,30.8)}
 }),{shadow:false});
 const bunting=material('childPaint',canvas(1024,264,(g,w,h)=>{
  const r=seeded(101);g.fillStyle='#cee4de';g.fillRect(0,0,w,h);
  const cols=['#eba73e','#f7c85b','#59a19b','#337f7d','#d96d57'];
  for(let j=0;j<20;j++){
   let x=j*57+10,y=106+r()*86;
   g.fillStyle=cols[j%5];g.beginPath();g.moveTo(x-38,y);g.lineTo(x,y-45);g.lineTo(x+38,y);g.fill();g.fillRect(x-29,y-1,58,96);
   g.fillStyle='#fff1ce';for(let s of [-1,1])g.fillRect(x+s*12-5,y+9,10,14);
   g.fillStyle='white';g.beginPath();g.arc(x,32+61*r(),8+r()*6,0,TAU);g.fill()
  }
  g.fillStyle='#438478';g.beginPath();g.ellipse(490,260,648,53,0,0,TAU);g.fill();
  g.fillStyle='#f7f3ce';g.font='bold 26px '+F;g.fillText('在  阳  光  下  长  大',393,243)
 }),{shadow:false});nightPaint(bunting,.43)
}
function classroom(primary,special){
 const r=seeded((primary?1723:818)+special*230);
 const type=special;special=special===5?1:special===4?3:special===8?0:0;
 return chunkGroup(()=>{
  const color=primary?'#439ead':type===5?'#4d7dbe':'#a16d3b',seat=primary?'#42a6c3':type===5?'#447aa2':'#b78951',frame='#748b8c';
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   let x=-3.478+i*1.334+(i>2?.286:0),z=-1.635+j*1.07;
   const h=(primary?.698:.764);let bookH=0;
   if(special===2||special===3){
    if(j%2!==0)continue;
    box(x,h*.5,z,1.239,h,1.15,'#b7895a','inside');
    box(x,h+.035,z,1.257,.095,1.162,'#cca372','inside');
    for(let k=0;k<7;k++)box(x-.483+.154*k,h+.237,z-.31,.114,.23+r()*.23,.28,['#496b83','#cb9485','#d5ceb0','#91a6aa'][~~(4*r())],'inside');
    continue
   }
   box(x,h-.032,z,.93,.066,.547,color,'inside');box(x,h+.008,z,.906,.018,.521,special===1?'#bbcbd4':primary?'#c1dad1':'#dfb36f','inside');
   for(let s of [-1,1]){
    box(x+s*.34,h*.46,z,.042,h*.924,.051,frame,'inside');
    box(x+s*.34,.036,z,.051,.041,.433,frame,'inside')
   }
   box(x,h-.161,z-.11,.786,.186,.216,primary?'#9fc8c2':'#aa7747','inside');
   box(x,.397,z+.422,.411,.054,.342,seat,'inside');
   box(x,.222,z+.422,.3,.351,.193,frame,'inside');box(x,.591,z+.545,.444,.294,.059,seat,'inside');
   if(special===1){
    box(x,h+.24,z-.093,.477,.321,.067,'#263d46','inside');box(x,h+.251,z-.058,.433,.264,.014,j%3?'#277699':'#395763','glow');
    box(x,h+.024,z+.156,.36,.026,.106,'#283d4c','inside');box(x,h+.134,z-.106,.076,.161,.049,'#343f48','inside')
   }else if(r()>.23){
    const n=r()>.5?2:1;bookH=h+.058+(n-1)*.048;
    for(let k=0;k<n;k++){
     box(x-.169,h+.037+k*.048,z,.317,.038,.216,'#fbf2d8','inside');
     box(x-.169,h+.058+k*.048,z,.328,.008,.223,['#608f90','#5b82a8','#b95734','#cea64a'][~~(r()*4)],'inside')
    }
   }
   trinkets(x,z,h,i,j,type,r,primary,bookH);
  }
  classroomDressing(primary,type);
  box(0,.437,-3.026,1.98,.841,.652,'#996f49','inside');box(0,.906,-3.026,2.083,.114,.784,'#bb9057','inside');
  box(.27,1.031,-3.026,.367,.152,.258,'#eee5cd','inside');
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
   let x=i*3.17,z=-2.38+j*4.21;
   for(let a of [-.39,.39])box(x+a,3.369,z,.016,.336,.016,'#9aa7a8','fine');
   box(x,3.223,z,1.24,.094,.21,'#d0d2c9','inside');box(x,3.167,z,1.17,.025,.146,'#fffbe9','litDecor')
  }
  for(let s of [-1,1]){
   post(s*2.57,0,2.977,.539,.032,'#a1adac','fine',6);
   post(s*2.57,0,2.937,.123,.118,'#bbc1b7','inside',9);
   for(let i=0;i<3;i++){
    const a=i*TAU/3+.31;
    plane(s*2.57+Math.cos(a)*.364,2.955,Math.sin(a)*.364,.605,.117,'#91aba8','two',0,a)
   }
  }
  face(0,2.404,3.854,4.64,1.206,'#fffcfa','childPaint',PI);
  for(let s of [-1,1]){
   let x=s*4.491;box(x,2.422,-3.856,.819,.363,.102,'#a9846a','inside');
   for(let u of [-.216,0,.186])box(x+u,2.408,-3.785,.055,.185,.056,'#f0d7a4','inside')
  }
  plane(0,.016,-3.36,5,.928,'#fff','lowAO')
 },false)
}
function wing(k,primary,which,models,names){
 const f=schoolSites[k.s.id].wings[which][1],X=-15,H=3.82,Floors=primary?3:4;
 const y0=.126,A=-39,R=9,LEFT=-45.31,stairX=-41.12;
 const band=primary?'#eabab6':'#7da4b3',trim=primary?'#ad7170':'#546c7d',back=primary?'#f0d7d4':'#e3e6df';
 const title=primary?(which?'致远楼':'逸夫楼'):(which?'科技楼':'教学楼');
 for(let fl=0;fl<Floors;fl++){
  const y=y0+fl*H,ceiling=y+H-.178;
  k.deck(X,f-5.567,48.42,11.49,y,'#eeede8','plaza',.16,5.5);
  k.deck(-44.11,f-5.514,2.626,11.41,y,'#e5e1dc','walk');
  for(let z of [f-.854,f-10.34])k.deck(-41.08,z,4.06,2.004,y,'#e9e4dd','walk');
  if(fl<Floors-1){
   stair(k,stairX,f-1.604,f-9.427,y,y+H,3.32,'#c9c4b5','#986037');
   const a=platforms.at(-1);a.north=true;a.dx=schoolSites[k.s.id].wings[which][0];a.x+=a.dx
  }
  if(fl>0){
   railing(k,-39,f+.116,9,f+.116,y,false,1.087,'#5b716e');
   railing(k,-45.32,f+.114,-39.08,f+.114,y,false,1.087);
   railing(k,-45.32,f+.114,-45.32,f-11.225,y,false,1.087);
   railing(k,-45.32,f-11.218,-39.04,f-11.218,y,false,1.1);
   railing(k,9,f+.111,9,f-3.18,y,false,1.11)
  }
  k.wall(-39,f-7.028,.226,8.256,y+H,y-.026);
  box(-39,y+1.834,f-7.028,.226,3.74,8.256,back,'solid');
  for(let j=0;j<4;j++){
   const xx=A+6+j*12,z=f-7.117,grade=primary?which*3+fl+1:7+Math.min(fl,2),num=j+1+(!primary&&which?4:0);
   let spec=(!primary&&fl===3),titleR=spec?zones[(which?4:0)+j]:(primary?CN[grade-1]+'年级':'初'+CN[grade-7])+'（'+num+'）班';
   let special=spec?1+which*4+j:0;
   const mark=primary?'xf':'jf';
   const centre=k.s.world(xx,z),doorLocal={x:xx-4.58,z:f-3.02};
   const rec={id:mark+'-'+which+'-'+fl+'-'+j,name:titleR,site:mark,index:j,wing:which,wingTitle:title,floor:fl+1,level:y,door:k.s.world(doorLocal.x,doorLocal.z),front:k.s.world(xx+4.58,f-3.02),center:centre,dir:-k.s.rot};
   namedRooms.push(rec);k.name(titleR,xx,z,11.98,8.264,y);
   const wn=xx+6;
   k.solid(wn,y+1.814,z,.214,3.739,8.32,back);
   const zf=f-3.033;
   for(let u of [-5.683,5.683])k.solid(xx+u,y+1.816,zf,.597,3.747,.205,back);
   k.solid(xx,y+1.828,zf,7.497,3.726,.209,back,'roomWall',2.67);
   box(xx,y+.58,zf+.125,7.49,1.156,.065,primary?'#b5d3c8':'#c9d5d6','childTile',3.36);
   box(xx,y+.125,zf+.18,7.49,.242,.087,trim,'fine');
   box(xx,y+2.054,zf+.144,5.37,1.694,.09,primary?'#bfdbd6':'#d2dfe4','screenGlass');
   for(let s of [-1,1]){
    const u=xx+s*4.57;
    for(let j of [-1,1])box(u+j*.798,y+1.36,zf,.071,2.741,.249,trim);
    box(u,y+3.132,zf,1.697,.99,.221,back);box(u,y+2.615,zf,1.71,.116,.27,trim);
    box(u+s*.689,y+1.302,zf-.504,.085,2.573,.963,trim,'fine');
    box(u+s*.642,y+1.784,zf-.56,.021,.53,.681,'#819da5','fine')
   }
   corridorTrim(primary,k,xx,y,zf,j,fl);
   labelFace(primary?'xfNames':'jfNames',titleR,xx-3.068,y+2.977,zf+.201,1.349,.39);
   const bz=f-11.205;
   k.wall(xx,bz,12.04,.198,y+H,y-.02);
   box(xx,y+.549,bz,12.02,1.134,.205,back);box(xx,y+3.451,bz,12.044,.449,.212,back);
   for(let j=-1;j<=1;j++){
    let u=xx+j*3.78;
    face(u,y+2.092,bz-.102,3.636,2.094,'#dadcda','screenGlass',PI);
    for(let a=-2;a<=2;a++)box(u+a*.916,y+2.12,bz,.083,2.126,.149,'#dddacf','fine');
    box(u,y+2.61,bz,3.72,.052,.146,'#d4dddb','fine');
    for(let a of [-1,1])box(u+a*1.613,y+2.156,bz+.171,.44,2.322,.143,primary?'#a0c6bc':'#9bafbd','inside')
   }
   box(xx,y+1.864,bz+.154,6.245,3.714,.145,back,'roomWall',3.4);
   box(xx,y+2.068,bz+.202,5.895,1.664,.172,'#a79670','inside');
   labelFace('schoolBoard',spec?[9,11,10,9,13,12,13,9][special-1]:grade-1,xx,y+2.067,bz+.299,5.763,1.556);
   box(xx,y+1.233,bz+.304,5.94,.066,.113,'#bdbba9','inside');
   box(xx,y+3.281,bz+.247,.933,.639,.039,'#c8ad82','inside');face(xx,y+3.281,bz+.274,.873,.582,'#fff','smallFlag');
   for(let s of [-1,1])box(xx+s*3.26,y+2.46,bz+.203,.306,.488,.222,'#3e4b4c','inside');
   const proto=models[special];
   k.instance(proto,xx,z,y,21.7,3.8);
   for(let i=0;i<6;i++)for(let n=0;n<5;n++){
    if(special===4&&n%2)continue;
    let u=xx-3.478+i*1.334+(i>2?.286:0),v=z-1.635+n*1.07;
    k.wall(u,v+.128,special===4?1.231:.921,special===4?1.15:.727,y+.85,y-.086)
   }
   k.wall(xx,z-3.026,1.98,.72,y+.932,y-.084);
   if(spec&&[0,1,3].includes(j))k.mark(titleR,xx-4.813,z+.102,1.019,-.131,y);
   if(j===0&&fl===0)k.mark(title+' · '+titleR,xx-4.806,z+.31,.623,-.064,y);
   for(let s of [-1,1]){
    box(xx+3*s,ceiling-.075,f-1.42,1.176,.089,.165,'#fff7dc','litDecor');
    box(xx+3*s,y+1.828,f+.013,.307,3.791,.39,cream);
    k.wall(xx+3*s,f+.013,.31,.39,y+H,y-.076)
   }
  }
  box(-18,y+H-.198,f+.091,54.65,.481,.532,band);
  box(-18,y+H+.018,f+.128,54.79,.076,.63,'#f7f4e8','fine');
  box(X,y+H-.165,f-11.229,48.86,.377,.261,band);
  if(!fl){
   k.mark(title+' · 外廊',-31.838,f-1.338,1.56,.003,y);
   k.mark(title+' · 楼梯',stairX,f-.72,0,.094,y)
  }
  box(-38.951,y+2.581,f-1.156,.23,.744,.712,trim);
  face(-38.951,y+2.581,f-.79,.668,.626,'#fff','numberFloor'+fl)
 }
 const top=Floors*H+y0;
 box(-18.1,top-.089,f-5.516,55.1,.192,11.957,cream);
 if(primary){
  pinkWing(which,top,f);
 }
 else{
  box(-18,top+.236,f-5.49,54.806,.48,11.927,'#d9dacf');
  box(-18,top+.599,f-5.49,55.014,.211,12.069,'#7191a1');
  box(-41.19,top+1.106,f-5.4,7.82,2.21,9.22,'#efece1');box(-41.19,top+2.337,f-5.4,8.265,.209,9.73,blue)
 }
 for(let x of [-44.885,9.045]){
  k.solid(x,top*.5,f+.014,.522,top,.599,'#ebe5d9');
  box(x,1.135,f+.147,.734,2.27,.688,'#928c7f');
 }
 const plate=primary?.626:.37;
 box(9.059,top*.56,f+plate,1.693,6.865,.268,cream);
 sign(title,9.059,top*.56+.25,f+plate+.151,1.089,4.238,0,{vertical:true,fg:primary?'#9e4233':'#276478',font:'KaiTi,'+F});
 if(!primary){
  sign(which?'求 真　 尚 实　 乐 学　 善 思':'厚 积　 笃 行　 明 理　 尚 美',-15,top+.944,f+.258,25.65,1.23,0,{fg:'#b93b2c',font:'KaiTi,'+F});
  for(let i=0;i<13;i++)box(-27+i*2,top+.56,f+.003,.046,1.225,.07,'#6e7372','fine')
 }
}
export function buildSchool(k,group){
 const primary=k.s.id==='xf';supplies();
 const names=[];
 if(primary)for(let j=0;j<6;j++)for(let n=1;n<=4;n++)names.push(CN[j]+'年级（'+n+'）班');
 else{for(let i=0;i<3;i++)for(let n=1;n<=8;n++)names.push('初'+CN[i]+'（'+n+'）班');names.push(...zones)}
 placard(primary?'xfNames':'jfNames',names,primary?['#387d75','#9d603a','#417494']:'#295775','#fffcee',4,384,100);
 const models=Array.from({length:primary?1:9},(_,j)=>classroom(primary,j));
 schoolStreet(k,primary,primary?'盐城市大丰区幸福路小学':'盐城市大丰区实验初级中学金丰路分校');
 buildYard(k,group);
 for(let b=0;b<2;b++)northFrame(k,group,schoolSites[k.s.id].wings[b][0],0,q=>wing(q,primary,b,models,names))
}

