// Junzheng, Feida and Linye. The street-facing bays are measured between
// photographed gaps. Different years are not treated as one continuous map.
import {box,quad,plane,face,beam,post,ao,shade} from './gfx.js';
import {PI,seeded} from './layout.js';
import {planar} from './streetLife.js';
import {laneMaterials} from './laneMaterials.js';
import fronts from './civicData.json';
import {blocks,register} from './town.js';
const cream='#e8e1d4',ink='#272b2a',metal='#a4a198',slate='#5e6261';
const A={N:PI,S:0,W:-PI/2,E:PI/2};
const cfg={
 fruit:['E','#d6a396',4],salt:['E','#deb8aa',2],dentist:['E','#dcb7ab',2],
 grain:['S','#d5cfc3',6],pantry:['W','#d7a58e',5],
 feidaLow:['N','#b6ae96',1],feidaTile:['N','#92816b',2],feidaEast:['N','#ab9880',2],ochre:['N','#dbaf6c',4],
 linyeW0:['E','#ded5c7',3],linyeW1:['E','#ded5c7',3],linyeW2:['E','#ded5c7',2],
 linyeE0:['W','#ded5c7',3],linyeE1:['W','#ded5c7',3],
 lobbyE:['W','#d1c7b8',2],lobbyW:['E','#d1c7b8',2]
};
const sides=['S','E','N','W'];
const direction=(b,j)=>planar(b.x+({E:1,W:-1}[j]||0)*b.w/2,b.z+({S:1,N:-1}[j]||0)*b.d/2,A[j]);
const width=(b,j)=>j==='E'||j==='W'?b.d:b.w;
const su=(u,side)=>u*(side==='N'||side==='E'?-1:1);
const bays=new Map();
for(const f of fronts){const k=f.x+','+f.z;if(!bays.has(k))bays.set(k,[]);bays.get(k).push(f)}
const listings=b=>bays.get(b.x+','+b.z)||[];
const goods={新中经营部:2,苏皖茶庄:1,南北水果超市:4,方便袋:2,黄海豆制品:3,盐阜特产:2,城中粮店:3,小军百味食材专卖:2,厨具王:3,大丰市调味品批发总汇:4,绿元果业:3};
const tilted=new Set(['feidaTile','feidaEast']);
const portal={
 linyeW0:[103.65,109.75],linyeE0:[104.27,110.55],linyeW1:[144.44,149.47]
};
function pileOffset(q){
 const side=q.side,u=-q.w*.295,H=goods[q.name]||0;
 return H?{u,H,x:q.fx+.98*Math.sin(A[side])+u*Math.cos(A[side]),z:q.fz+.98*Math.cos(A[side])-u*Math.sin(A[side])}:null
}
export function initLanes(){
 // Only the footprint of the goods, never the full pavement or an arch.
 for(const b of blocks)if(cfg[b.frontage]){
  for(const q of listings(b)){
   const t=pileOffset(q);if(!t)continue;
   const {x,z,H}=t,horiz=q.side==='N'||q.side==='S',a=H===4?1.26:.74;
   const w=horiz?a:.688,d=horiz?.688:a;
   register('buildings',{x,z,w,d,h:1.18,crates:true},x,z,w*.5+1.3,d*.5+1.3)
  }
 }
}
function windowPane(P,u,y,w,h,bars,ivory,close,index){
 const C=ivory?'#d1cbc0':'#4e4840';
 if(!close){
  P.B(u,y,.031,w+.13,h+.12,.1,C);
  P.F(u,y,.094,w-.01,h-.01,index%3===0?'#778183':index%3===1?'#47575c':'#646d6e','screenGlass');
  P.B(u,y-h*.5,.12,w+.24,.083,.28,ivory?'#d8d6cc':'#8b8276');
  return
 }
 P.B(u,y,.136,.052,h,.056,C);
 P.B(u,y+h*.206,.136,w,.044,.064,C);
 if(w>2.44)for(let k of [-1,1])P.B(u+k*w*.257,y,.111,.048,h,.033,C);
 if(bars){
  const n=Math.ceil(w/.168);
  for(let k=0;k<=n;k++)P.F(u-w/2+w*k/n,y,.196,.023,h+.092,'#b6b0a5');
  for(let f of [-.34,.14,.51])P.B(u,y+h*f,.193,w+.073,.037,.04,'#a29e97')
 }
}
function ac(P,u,y){
 P.B(u,y,.245,.87,.583,.498,'#b3b0a6');
 P.F(u,y,.501,.855,.576,cream,'laneAC');
 for(let f of [-.31,.31])P.B(u+f,y-.338,.249,.059,.068,.578,slate);
 P.L(u-.338,y-.13,.28,u-.58,y-.457,.204,.021,'#62584e')
}
function roll(P,u,w,h,close){
 if(!close){
  P.F(u,h*.5+.046,.165,w-.13,h-.04,'#d5d1ca','laneLock');
  P.B(u,.122,.185,w-.12,.087,.106,'#746d62')
 }else P.B(u,1.1,.185,.206,.067,.043,slate)
}
function awning(P,u,w,top,d,c,striped){
 const x0=u-w/2,x1=u+w/2,bottom=top-(d>.9?.41:.23);
 const n=striped?Math.max(3,Math.round(w/.217)):4;
 for(let i=0;i<n;i++){
  const a=x0+w*i/n,b=x0+w*(i+1)/n;
  const col=striped&&i%2?'#e5d1ac':shade(c,i%2?.945:1);
  quad([P.P(a,top,.246),P.P(b,top,.246),P.P(b,bottom,d),P.P(a,bottom,d)],col,'shadeCloth');
  quad([P.P(a,bottom,d),P.P(b,bottom,d),P.P(b,bottom-.157,d+.01),P.P(a,bottom-.157,d+.01)],col,'shadeCloth');
  if(striped)quad([P.P(a,bottom-.15,d+.01),P.P(b,bottom-.15,d+.01),P.P((a+b)/2,bottom-.202,d+.03)],col,'shadeCloth')
 }
 for(let t of [x0+.042,x1-.042])P.L(t,top-.423,.15,t,bottom-.047,d-.01,.021,'#949490');
 P.L(x0,bottom-.14,d-.033,x1,bottom-.14,d-.033,.019,'#cec5b5')
}
function pile(P,q,close){
 const t=pileOffset(q);if(!t)return;
 const {u,H,x,z}=t;
 const cc=['#38745b','#aa8758','#bea77d','#91422f','#c8af7d'];
 if(!close)ao(x,z,1.9,1.53,.054);
 const fresh=q.name==='南北水果超市'||q.name==='绿元果业';
 const n=H===4?2:1;
 for(let j=0;j<n;j++){
  const f=u+(j-(n-1)/2)*.61,cnt=j?2:Math.min(3,H);
  for(let k=0;k<cnt;k++){
   let y=.157+k*.289,v=.965+.043*(k%2),c=fresh?cc[(k+j)%2===0?0:3]:cc[(q.name.length+j+k)%5];
   if(!close){P.B(f,y,v,.578,.281,.601,c);continue}
   if(fresh){
    for(let l of [-1,0,1])P.B(f,y+l*.11,v+.31,.591,.044,.035,'#373e35');
    for(let l=-2;l<=2;l++)P.B(f+l*.115,y,v+.308,.021,.233,.023,'#202f29')
   }else{
    P.B(f,y,v+.309,.056,.285,.017,'#d6b485');P.B(f-.138,y+.016,v+.311,.118,.076,.012,'#e8d7ae')
   }
  }
  if(fresh&&close)for(let i=-1;i<=1;i++)for(let l=-1;l<=1;l++){
   const color=j?'#d39c3b':(l+i)%2?'#a0ab51':'#afb452';
   const a=P.P(f+.163*i,cnt*.29,.984+.164*l),b=[a[0],a[1]+.056,a[2]];
   beam(a,b,.065,.074,color,'fine',6);beam(b,[a[0],a[1]+.114,a[2]],.074,.026,color,'fine',6)
  }
 }
 if(q.name==='南北水果超市'){
  P.B(.85,.41,.85,.706,.795,.498,'#8a6545');P.B(.85,.82,.85,.798,.057,.647,'#b6ac91');
  P.B(.85,.918,.85,.45,.118,.365,'#859075');P.F(.85,.92,1.045,.271,.077,'#29342e');
  P.B(.85,1.01,.85,.463,.058,.412,'#d5d4c4')
 }
}
function shop(b,q,close,i){
 const P=planar(q.fx,q.fz,A[q.side]),base=q.y-q.height/2-.058,modern=b.frontage.startsWith('linye'),old=tilted.has(b.frontage);
 const cnt=Math.max(1,Math.round(q.w/(modern?4.08:3.98))),W=q.w/cnt;
 for(let j=0;j<cnt;j++){
  const u=W*(j+.5)-q.w*.5,shut=q.name==='正宗红卤小锅豆腐'||q.name==='大丰市调味品批发总汇'&&j===cnt-1;
  if(!close){
   P.B(u,base*.5,.031,W,base,.125,modern?'#433d34':'#34312d');
   if(!shut)P.A('laneInside',(i+j)%6,u,base/2+.047,.134,W-.222,base-.142);
   P.B(u-W/2+.048,base*.5,.191,.163,base,.379,modern?'#b1a695':old?'#97856f':'#bfb6a8');
   P.B(u,.091,.278,W-.084,.181,.631,'#b3ab9b');
  }
  if(shut)roll(P,u,W,base,close);
  if(close){
   if(!shut){
    const glass=modern||!goods[q.name];
    for(const v of [-1,1])P.B(u+v*W*.453,base*.5,.181,.086,base-.12,.143,modern?ink:metal);
    if(glass){
     P.B(u,base*.5,.182,.055,base-.181,.102,modern?ink:'#b0aa9d');
     P.B(u,base-.423,.184,W-.192,.067,.118,modern?ink:metal);
     for(const v of [-1,1])P.B(u+.1*v,1.28,.261,.029,.49,.053,'#c8c3b8');
     if(modern)P.B(u,1.126,.221,W-.227,.036,.044,'#a89672')
    }else{
     P.B(u,base-.198,.2,W-.22,.357,.13,'#aea8a0','laneLock');
     if((j+i)%2===0)P.B(u-W*.411,1.381,.265,.081,1.879,.036,'#992b21')
    }
   }
   if(!modern&&b.frontage!=='feidaLow'){
    const stripe=b.frontage==='pantry'||q.name==='盐阜特产';
    awning(P,u,W-.091,base-.05,old?.68:1.21,stripe?'#933b2d':'#3d6187',stripe)
   }else if(q.name==='金淮老鸭粉丝汤'&&j===0)awning(P,u,W-.145,base-.086,.94,'#9d3536',false)
  }
 }
 pile(P,q,close)
}
function gable(b){
 const {x,z,w,d,h}=b,x0=x-w/2-.23,x1=x+w/2+.23,y=h+1.466;
 for(const s of [-1,1]){
  const v=z+s*(d/2+.366);
  const c=b.frontage==='feidaTile'?'#7d716a':'#90837c';
  quad([[x0,h-.041,v],[x1,h-.041,v],[x1,y,z],[x0,y,z]],c,'laneTiles',[0,0,w/4.7,0,w/4.7,1.49,0,1.49],[0,.965,s*.25]);
  box(x,h-.037,v,w+.53,.137,.148,'#574f46');
  const X=x+s*w/2;
  quad([[X,h-.03,z-d/2],[X,h-.03,z+d/2],[X,y,z]],'#9f8c74','shadeCloth')
 }
 box(x,y+.016,z,w+.725,.165,.189,'#63594e');
 for(let j=1;j<3;j++)for(let s of [-1,1]){
  const X=x0+(x1-x0)*j/3;
  beam([X,h-.01,z+s*(d/2+.37)],[X,y+.039,z],.061,.067,'#c3b9a2','fine',5)
 }
}
function arch(b,P,side,close){
 const gap=portal[b.frontage];if(!gap)return;
 const W=gap[1]-gap[0],f=su((gap[0]+gap[1])/2-b.z,side),y=5.78,h=b.h-y;
 if(!close){
  P.B(f,y+h/2,-b.w/2,W+.02,h,b.w,'#ded4c4','laneStone',true);
  P.B(f,y+.135,-b.w/2,W+.036,.246,b.w+.29,'#b5a89a','fine',true);
  P.B(f,b.h+.1,-b.w/2,W+.07,.26,b.w+.515,'#d3c8b4');
  P.B(f,.012,-b.w/2,W,.041,b.w+9,'#98948d','street');
  for(let u=-1;u<=1;u+=2){
   P.B(f+u*(W*.5-.092),y*.5,.09,.29,y,.362,'#c9bfb0');
   P.B(f+u*(W*.5-.264),.171,1.621,.184,.336,3.52,'#cabfb1')
  }
 }else{
  for(let j=0;j<4;j++)P.B(f,y-.049,-1.27-j*2.751,1.24,.066,.149,'#ffe6ba','litDecor',true);
  for(let j=-1;j<=1;j++)windowPane(P,f+j*1.478,7.27,1.35,1.456,false,false,false,j+4);
  P.B(f,6.04,.212,W+.181,.054,.091,'#978874')
 }
}
function dressed(b,P,W,h,dark,close){
 const seg=Math.max(2,Math.round(W/3.79)),step=W/seg,top=h>10;
 for(let j=0;j<=seg;j++){
  const u=-W/2+step*j;
  if(j<seg){
   windowPane(P,u+step*.5,5.772,step*.69,1.837,false,false,close,j+1);
   if(top)windowPane(P,u+step*.5,8.948,step*.69,1.963,false,false,close,j+2);
   if(!close){
    P.B(u+step*.5,1.911,.064,step-.151,3.695,.158,'#4c4843');
    P.F(u+step*.5,1.797,.16,step-.49,2.96,'#627075','screenGlass')
   }
  }
  const thick=j===0||j===seg||j%3===0;
  if(!close){
   P.B(u,h/2,.126,thick?.719:.281,h+.43,thick?.614:.384,dark?'#c3b6a4':'#d8cfc1','laneStone');
   P.B(u,.435,.272,thick?.812:.426,.836,.65,'#665f58');
   if(thick){
    P.B(u,h-.16,.335,.766,.579,.586,'#b7a994');
    P.B(u,h+.226,.357,.864,.246,.694,'#d1c8b9')
   }
  }else if(thick){
   P.B(u,3.39,.454,.171,.698,.129,ink);P.B(u,3.39,.519,.111,.609,.025,'#f0dba2','litDecor');
   P.B(u,h-.966,.43,.18,1.331,.027,'#b7a993')
  }
 }
 if(!close){
  P.B(0,4.464,.126,W,.221,.33,'#aba18e');
  P.B(0,h-.331,.101,W,.131,.219,'#a1937c')
 }
}
function gateHouse(P,b,close){
 const W=b.d;
 if(!close){
  for(const s of [-1,1]){
   P.B(s*W*.346,4.62,.305,W*.297,9.24,.814,'#e7dfd2','laneStone');
   P.B(s*W*.346,9.27,.504,W*.329,.428,1.27,'#b5ae9f');
   P.B(s*W*.24,3.875,.485,.68,7.72,.766,'#d2c5ab');
   P.B(s*W*.231,5.566,.929,.25,.91,.216,ink);
   P.B(s*W*.231,5.566,1.054,.187,.784,.053,'#e1c580','litDecor')
  }
  P.B(0,4.315,.591,W*.683,.632,1.941,'#b2a492','fine',true);
  P.B(0,2.05,.076,W*.422,3.99,.071,'#283035');
  P.F(0,2.074,.126,W*.405,3.73,'#596264','screenGlass');
  P.B(0,7.596,.089,W*.354,5.769,.232,'#3e322b');
  P.F(0,8.16,.229,W*.295,4.37,'#869194','screenGlass');
  quad([P.P(-W*.25,10.51,.25),P.P(W*.25,10.51,.25),P.P(0,12.61,.25)],'#50453a','shadeCloth');
  quad([P.P(-W*.182,10.54,.271),P.P(W*.182,10.54,.271),P.P(0,12.2,.271)],'#91a1a0','shadeCloth');
  for(let v of [-1,1])P.L(0,12.65,.35,v*W*.28,10.43,.35,.144,'#53473b');
 }else{
  for(let j=-2;j<=2;j++)P.B(j*1.063,8.26,.316,.128,4.717,.224,'#59493e');
  for(let j=-3;j<=3;j++)P.B(j*.864,2.087,.19,.063,3.88,.109,ink);
 }
}
export function shopHouse(b,detail){
 const {x,z,w,d,h,i,frontage:key}=b,def=cfg[key];if(!def)return false;
 laneMaterials();
 const [side,c,floors]=def,W=width(b,side),P=direction(b,side),r=seeded(6638+i);
 const modern=key.startsWith('linye'),lobby=key.startsWith('lobby'),tile=tilted.has(key),off=key==='ochre',glazed=key==='dentist'||key==='salt';
 if(!detail){
  box(x,h/2-.014,z,w,h+.028,d,c,modern||lobby?'laneStone':'laneWall',modern||lobby?4.4:6.21);
  plane(x,.006,z,w+5.45,d+5.14,modern?'#bdb2a2':'#cac5b7','walk',4.61);
  if(tile)gable(b);
  else box(x,h+.118,z,w+.24,.248,d+.24,modern?'#d6cebf':shade(c,1.05));
  for(const j of sides)if(j!==side&&h>5.61){
   const B=direction(b,j),L=width(b,j);
   const simple=tile&&(j==='E'||j==='W');
   if(!simple&&!lobby){
    face(...B.P(0,h*.518,.009),L-.424,h*.933,modern?'#b5a99a':off?'#e1b875':shade(c,1.13),'tenement'+(modern?1:0),A[j],Math.max(2,Math.round(L/3.655))/6,floors/6)
   }
  }
 }
 if(lobby){gateHouse(P,b,detail);return true}
 if(modern){dressed(b,P,W,h,key.includes('E'),detail);arch(b,P,side,detail)}
 else{
  const n=Math.max(2,Math.round(W/(glazed?2.19:tile?3.9:off?3.29:3.46))),g=W/n,level=off?.28:4.145;
  const rows=off?floors:floors-1,dy=(h-level)/Math.max(1,rows);
  if(!detail){
   P.B(0,1.868,.011,W-.084,3.723,.041,off?'#cb9e55':tile?'#746b61':'#69625b');
   if(!off)for(let j=0;j<n;j++)P.A('shoprow',(j*13+i)%56,(j+.5)*g-W*.5,1.96,.049,g-.08,3.81);
   if(glazed)P.B(0,4.19,.21,W+.116,.198,key==='dentist'?1.16:.53,'#928b82','fine',true);
   if(off){
    P.B(0,h+.272,0,W+.18,.572,.57,'#a67959');P.B(0,3.043,.64,W*.34,.396,1.65,'#945848','fine',true);
    P.B(0,1.477,.148,W*.242,2.791,.23,'#41433e');
    for(let v of [-1,1])P.B(v*W*.144,1.468,.715,.262,2.939,.26,'#c1ad92')
   }
  }
  for(let j=0;j<n;j++){
   const u=(j+.5)*g-W*.5;
   if(off&&!detail)P.B(u-g/2,6.73,.15,.197,13.42,.328,'#d0996e');
   for(let k=0;k<rows;k++){
    const y=level+(k+.49)*dy;
    if(off&&k===0&&Math.abs(u)<W*.162)continue;
    const nw=glazed?g-.116:tile?1.237:off?g*.825:g*(.614+r()*.172),nh=glazed?1.535:tile?1.427:off?1.801:1.667;
    windowPane(P,u,y,nw,nh,!glazed&&!off&&(k+j)%3!==1,!tile,detail,j+k);
    if(detail&&!glazed&&k!==0&&j%3===0&&(j+k)%3!==1)ac(P,u+g*.382,y-.65);
    if(detail&&tile&&(j===1||j===3||j===4))ac(P,u+1.092,y-.52);
   }
   if(detail&&j!==0&&j%5===0)P.L(u-g*.5,4.137,.281,u-g*.5,h-.07,.281,.042,'#806e60')
  }
  if(!detail&&key==='grain'){
   const B=direction(b,'W');
   B.B(.33,3.565,.089,d-1.062,1.338,.421,'#d49c2a');
   P.B(-W*.384,3.565,.094,7.888,1.336,.4,'#dfad34');
   for(let j=0;j<3;j++)P.B(-W*.45+j*2.235,1.164,.245,.153,2.328,.346,'#c4baa5')
  }
 }
 for(const [j,q]of listings(b).entries())shop(b,q,detail,j+1);
 return true
}
