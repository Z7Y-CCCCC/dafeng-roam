// Happiness East, from the pharmacy to Weixiao. The photographic sources
// and the bay-by-bay omissions are recorded in research/civic/yongwei/.
// All geometry and surfaces below are local drawings. Sign faces come
// exclusively from the reviewed public frontage atlas.
import {PI,TAU,seeded} from './layout.js';
import {mats,canvas,material,grain,box,face,plane,quad,post,beam} from './gfx.js';
import {atlas,nightPaint,F} from './urbanPaint.js';
import {planar} from './streetLife.js';
import {register,streets} from './town.js';
import {pavementHeight} from './kerbs.js';
const ivory='#e4d5bb',stone='#a69e90',rim='#726e69',dark='#383d40',iron='#666869',white='#fcf9ec',red='#963f35';
const tint=['#fbf9ea','#ded7cb','#b6aba1','#dcd7d0','#f9eee2','#d3d5d3','#eee2da'];
const named=['xf-corner','xf-terrace','xf-east','xf-red','xf-eastCorner'];
function textures(){
 if(mats.xfTile)return;
 const R=seeded(12202022);
 const swatch=(id,w,h,draw)=>material(id,canvas(w,h,(g,w,h)=>{
  const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const fade=(x,y,X,Y,...c)=>{const d=g.createLinearGradient(x,y,X,Y);c.forEach((v,i)=>d.addColorStop(i/(c.length-1),v));return d};
  draw(g,r,fade,w,h);grain(g,w,h,8,R)
 },true));
 swatch('xfTile',384,256,(g,r,G,w,h)=>{
  r(0,0,w,h,'#877d75');
  for(let j=0;j<22;j++)for(let i=-1;i<14;i++){
   const x=w*(i+(j%2)*.5)/14,y=h*j/22,k=208+~~(R()*35);
   r(x+.61,y+.66,w/14-1.03,h/22-1.1,'rgb('+k+','+(k-5)+','+(k-7)+')');
   r(x+.87,y+.68,w/14-1.89,.64,'#fbf3df80')
  }
  for(let i=0;i<190;i++)r(R()*w,R()*h,1+R()*5,11+R()*56,'#5c493719')
 });
 swatch('xfPantile',272,240,(g,r,G,w,h)=>{
  for(let j=0;j<8;j++)for(let i=0;i<16;i++){
   const x=i*17,y=j*30;
   r(x,y,17,30,G(x,y,x+17,y,'#afa399','#eee8dd','#d7ccc1','#a09994','#a49e98'));
   r(x,y,17,30,'rgba(45,37,29,'+R()*.137+')');r(x,y+26.5,17,3.5,'#352c286f');r(x,y+24.7,17,1.8,'#faeae557')
  }
 });
 swatch('xfSash',440,310,(g,r,G,w,h)=>{
  r(0,0,w,h,'#3f3b39');r(10,11,w-19,h-21,'#c2bdb0');
  for(let i=0;i<3;i++){
   const x=15+138*i;
   r(x,16,134,280,G(0,15,0,296,'#33393c','#697077','#424c55','#363d3d'));
   if(i!==1)for(let l=0;l<14;l++){
    const k=75+Math.sin(l*1.51)*11+~~(R()*19);
    r(x+l*9.38,33+R()*6,9.6,251,'rgb('+(k+6)+','+(k+3)+','+k+')')
   }
   r(x,19,134,51,G(0,19,0,70,'#22292fca','#77858b45'));r(x,70,134,5,'#a9a698');
   r(x+1,15,134,7,'#262b2dae');r(x+1,75,9,219,'#22252c72');r(x+1,291,135,7,'#605d57')
  }
  g.fillStyle=G(60,40,255,290,'#c7d9e131','#b6d4dc07','#bceafb1a','#bce3ec08');
  g.beginPath();g.moveTo(18,19);g.lineTo(386,19);g.lineTo(87,284);g.lineTo(15,284);g.fill();
 });
 swatch('xfBars',288,260,(g,r,G,w,h)=>{
  r(0,0,w,h,'#383738');r(7,7,w-15,h-15,'#63686b');
  for(let i=0;i<3;i++)r(12+i*90,16,81,h-32,G(0,0,0,h,'#202528','#727572','#343535'));
  for(let j=0;j<11;j++){r(8+j*26.55,6,4.4,h-12,'#363533');r(8+j*26.55,6,1.87,h-12,'#bebdaf')}
  for(let j=0;j<4;j++){r(5,15+j*76.67,w-10,4.44,'#323732');r(5,15+j*76.67,w-10,1.76,'#d6d1c6')}
 });
 swatch('xfShutters',260,233,(g,r,G,w,h)=>{
  r(0,0,w,h,G(0,0,0,h,'#575757','#c3c2bf','#bcb9b1','#9b9893'));
  for(let y=2;y<h;y+=5.7){r(1,y,w-2,1.12,'#584f4880');r(0,y+1.2,w,1.13,'#fff8e984')}
  for(let i=0;i<130;i++)r(R()*w,R()*h,R()*4,3+R()*71,'#7f644a0f');
  for(const x of [0,w-6])r(x,0,6,h,'#555653')
 });
 swatch('xfGlass',380,225,(g,r,G,w,h)=>{
  r(0,0,w,h,G(0,0,0,h,'#24252a','#41464a','#3f4646','#323635'));
  for(let j=0;j<5;j++){
   const y=74+j*24;
   for(let i=0;i<16;i++)r(4+i*24,y+R()*4,8+R()*12,12+R()*5,['#837b67','#414c53','#8f8672','#5c423c','#545743','#37484b'][~~(R()*6)]);
   r(1,y+20,w-2,2.8,'#313339');r(1,y+20,w-2,1,'#bfaf975d')
  }
  r(0,0,w,h,G(0,0,45,h,'#2335402b','#32454b85','#43585e39','#353a40c9'));
  for(const x of [22,150,281])r(x,19+R()*5,74,2.5,'#f4e4bccc');
  for(let x=0;x<380;x+=94){r(x,1,5,h,'#252c2b');r(x,2,1.9,h,'#9b9a90')}
  for(const y of [3,47,216])r(0,y,w,3,'#8b8c88');
  for(let i=0;i<68;i++)r(R()*w,h*.43+R()*24,1+R()*23,1+R()*8,'#222a2088')
 });
 swatch('xfPanel',190,106,(g,r,G,w,h)=>{
  r(0,0,w,h,G(0,0,w,h,'#435767','#263347','#516079','#252d39'));
  for(let x=0;x<=w;x+=w/15)r(x,0,1.38,h,'#98adc6');
  for(let y=0;y<=h;y+=h/4)r(0,y,w,.95,'#8a8e91')
 });
 swatch('xfAir',136,91,(g,r,G,w,h)=>{
  r(0,0,w,h,G(0,0,0,h,'#e2dfcc','#adafa7'));r(99,10,29,7,'#657884');r(104,76,22,7,'#727973');
  g.fillStyle='#404746';g.beginPath();g.arc(47,46,37,0,TAU);g.fill();
  for(let i=3;i<39;i+=3.1){g.strokeStyle='#a7aba3';g.beginPath();g.arc(47,46,i,0,TAU);g.stroke()}
  r(46,9,1.58,74,'#ddd6be');r(10,46,74,1.3,'#dad8cd')
 });
 material('xfFlowersDir',canvas(452,302,(g,w,h)=>{
  g.fillStyle='#6d4736';g.fillRect(0,0,w,h);g.strokeStyle=white;g.lineWidth=5;g.strokeRect(10,11,w-20,h-22);
  g.fillStyle=white;g.textAlign='center';g.font='bold 68px '+F;g.fillText('荷 兰 花 海',225,105,352);
  g.font='34px Arial';g.fillText('Holland Flower Park',222,155,360);g.font='bold 65px Arial';g.fillText('7 km',218,250);
  g.lineWidth=13;g.beginPath();g.moveTo(356,262);g.lineTo(356,196);g.moveTo(329,219);g.lineTo(356,190);g.lineTo(383,219);g.stroke();
  g.beginPath();g.ellipse(84,228,23,15,-.4,0,TAU);g.fill();g.lineWidth=4;g.beginPath();g.moveTo(89,226);g.lineTo(110,193);g.stroke()
 }),{wrap:false});
 material('xfUturn',canvas(144,144,(g,w,h)=>{
  g.fillStyle='#214f93';g.fillRect(0,0,w,h);g.strokeStyle='#f6f5e8';g.lineWidth=14;
  g.beginPath();g.moveTo(111,118);g.lineTo(111,61);g.arc(75,61,36,0,PI,true);g.lineTo(39,113);g.moveTo(16,87);g.lineTo(39,113);g.lineTo(62,87);g.stroke()
 }),{wrap:false});
 nightPaint(atlas('xfStopPosters',[3,2,142,223],['文明出行','反诈防骗','文明城市','文明乘车','公交出行','排队候车'],(g,w,h,t,i)=>{
  g.fillStyle=['#abcad0','#dedace','#972a24','#739678','#932e21','#eee3c8'][i];g.fillRect(0,0,w,h);
  g.fillStyle=i===2||i===4?'#ebd4a4':'#813534';g.font='bold 29px '+F;
  for(let j=0;j<4;j++)g.fillText(t[j],w*.5,38+36*j);
  for(let k=0;k<9;k++){g.fillStyle=['#5a625a','#c1bb8e','#9b5c43'][k%3];g.fillRect(k*17,h-11-R()*27,15,49)}
 }),.33)
}
const front=(x,y,z,w,h,c,m,s=1)=>face(x,y,z,w,h,c,m,s===1?0:PI);
function roof(x,z,w,d,h,r,c){
 const l=x-w/2-.18,u=x+w/2+.18,k=d*.5+.22;
 for(const s of [-1,1]){
  const X=s<0?u:l,Y=s<0?l:u,f=z+s*k;
  quad([[X,h,f],[Y,h,f],[Y,h+r,z],[X,h+r,z]],c,'xfPantile',[0,0,w/3,0,w/3,d/5,0,d/5]);
  box(x,h-.045,f,w+.44,.148,.155,'#b3aaa0','fine');
  const a=s<0?l:u;
  quad([[a,h,f],[a,h,z-s*k],[a,h+r,z],[a,h+r,z]],'#c9c1af','fine',[0,0,d,0,d/2,1,d/2,1],[s,0,0])
 }
 box(x,h+r+.048,z,w+.48,.145,.202,c,'fine')
}
function solar(x,z,h){
 const a=x-.77,b=x+.77;
 beam([a-.09,h+.842,z],[b+.09,h+.842,z],.208,.208,'#d6d5c9','fine',9);
 for(const u of [a,b]){
  beam([u,h+.842,z],[u,h,z+.3],.037,.033,iron,'fine',5);
  beam([u,h+.796,z],[u,h+.008,z+1.329],.033,.037,stone,'fine',5)
 }
 quad([[a,h+.007,z+1.29],[b,h+.007,z+1.29],[b,h+.774,z+.06],[a,h+.774,z+.06]],'#c9d6e7','xfPanel')
}
function ac(x,y,z,s){
 box(x,y,z+.187*s,.761,.517,.376,'#a39e93','fine');
 front(x,y,z+.381*s,.727,.48,'#eee9d8','xfAir',s);
 box(x,y-.291,z+.174*s,.79,.056,.389,'#7a746e','fine')
}
function housing(b,detail){
 const {x,z,d,w,h}=b,n=x-w/2,a=z-d/2,f=z+d/2;
 const floors=h>17?6:5,step=(h-.2)/floors,count=Math.round(w/3.47),bay=w/count;
 if(!detail){
  box(x,h/2,z,w,h,d,'#a04437','xfTile',3.23);
  box(x,h-step*.506,z,w+.035,step+.22,d+.043,'#f5e6cc','xfTile',3.23);
  box(x,1.36,z,w+.091,2.72,d+.095,'#dfceba','xfTile',3.57);
  box(x,h+.009,z,w+.32,.23,d+.385,ivory,'fine');
  if(x!==3472)roof(x,z,w,d,h+.16,1.87,'#8e4b42');
  else box(x,h+.159,z,w,.092,d,'#898686','fine')
 }
 for(let i=0;i<count;i++){
  const X=n+(i+.5)*bay,shaft=i%4===1;
  if(!detail&&shaft){
   box(X,h*.506,a-.053,bay*.77,h*.97,.157,'#762e2b','xfTile',3.74);
   box(X,1.16,a-.195,1.415,2.263,.156,'#373738','xfShutters');
   box(X,2.435,a-.36,2.05,.142,.759,'#acaa9c','fine')
  }
  for(let k=0;k<floors;k++){
   const H=k*step+1.51+(shaft&&k?-.31:0),u=shaft?.94:i%3===1?1.664:1.395,v=shaft?.851:1.552;
   const guard=(i*7+k*11)%5<2&&k<floors-1;
   if(!detail){
    if(k||!shaft)front(X,H,a-(shaft?.144:k?.033:.064),u,v,tint[(i*19+k*3)%7],guard?'xfBars':'xfSash',-1);
    if(k||i%4)front(X,H,f+(k?.032:.063),bay*.727,1.77,tint[(i+k)%7],'xfSash')
   }else if(k||!shaft){
    box(X,H-v*.5-.052,a-(shaft?.157:.087),u+.161,.09,.185,'#9c8171','fine');
    if(guard){
     box(X,H+v*.5,a-.13,u+.064,.047,.255,rim,'fine');
     for(let s of [-1,1])box(X+s*u*.495,H,a-.221,.031,v+.064,.051,rim)
    }
    if(k>0&&(i*11+7*k)%8===0)ac(X+1.217,H-.56,a,-1)
   }
  }
  if(detail&&i%3===0){
   const p=X+bay*.396;
   post(p,a-.155,2.69,h-2.7,.051,'#dad4c6','fine',6);
   for(let l=1;l<floors;l++)box(p,l*step+.647,a-.149,.156,.05,.176,'#8a8279')
  }
  if(i%2===0&&!detail)solar(X+.65,z+(x===3472?-4.15:-.84),h+(x===3472?.257:1.976))
 }
 for(let s of [-1,1])for(let k=1;k<floors;k++)for(let j=0;j<2;j++)if(!detail)
  face(x+s*(w/2+.033),1.53+k*step,z+d*(j?-.25:.25),1.64,1.45,tint[(j*3+k)%7],'xfSash',s*PI*.5);
 if(detail)for(let j=0;j<3;j++){
  const y=2.89+j*.11;
  for(let i=0;i<6;i++){
   const a0=i/6,b0=(i+1)/6;
   beam([n+a0*w,y-.43*Math.sin(a0*PI),a-.322],[n+b0*w,y-.43*Math.sin(b0*PI),a-.322],.013,.013,'#494748','fine',4)
  }
 }
}
const frontages={
 corner:[[-14.55,-.34,'#146846'],[-.34,6.4,'#ded5c4',1],[6.4,14.55,'#e1ded1']],
 terrace:[[-34.9,-21.5,'#323538',2],[-21.5,-17.8,'#323538',2],[-17.8,-13.65,'#db922a'],[-13.65,-9,'#245583'],[-9,-5.5,'#433f43'],[-5.5,-1.5,'#9a2d24',1],[-1.5,3.1,'#184f3c'],[3.1,7.69,'#343638'],[7.69,11.2,'#305060'],[11.2,15.66,'#954328'],[15.66,19.9,'#28446b'],[19.9,26.2,'#272528',1],[26.2,34.9,'#972923']],
 east:[[-23.5,-15.37,'#95272c'],[-15.37,-10.84,'#2d3848'],[-10.84,-6.43,'#662536'],[-6.43,-1.79,'#234781'],[-1.79,5.75,'#bd852d',1],[5.75,9.65,'#373a36'],[9.65,12.8,'#28548d'],[12.8,19.43,'#7b3530'],[19.43,23.5,'#35383e',1]],
 eastCorner:[[-26.5,-18,'#232d39',1],[-18,-13.3,'#145261'],[-13.3,-4.9,'#345780'],[-4.9,1.4,'#254578'],[1.4,6.54,'#572e2c'],[6.54,12.43,'#2b6152'],[12.43,18.6,'#2f5186'],[18.6,26.5,'#c39337']],
 flowers:[[-8.5,-3.5,'#81796b',1],[-3.5,.64,'#928779',2],[.64,8.5,'#8a2928']],
 cars:[[-8.4,-2.67,'#252426',1],[-2.67,3.18,'#2b2c28'],[3.18,8.4,'#7198ae']],
 little:[[-9.2,-4.96,'#21604c'],[-4.96,-2.19,'#832f2b'],[-2.19,1.33,'#2c4179'],[1.33,5.09,'#1b6b4b'],[5.09,9.2,'#9b3032']],
 food:[[-14,-9.22,'#1e5643'],[-9.22,-5.49,'#d3cdb7'],[-5.49,-.93,'#a22e29'],[-.93,3.37,'#d7d5cb'],[3.37,7.33,'#ab3330',1],[7.33,10.75,'#6b3333'],[10.75,14,'#79342e',1]]
};
function bays(b,k,detail,s){
 const z=b.z+s*b.d/2,D=k==='east'?.507:.302;
 for(const [a,c,col,closed]of frontages[k]){
  const x=b.x+(a+c)/2,w=c-a,n=Math.max(1,Math.round(w/4.05));
  if(!detail){
   box(x,3.447,z+s*(D-.087),w-.054,1.31,.136,col,'fine');
   box(x,2.714,z+s*(D-.056),w-.046,.097,.482,'#9e9788','fine')
  }
  for(let i=0;i<n;i++){
   const W=w/n,X=b.x+a+(i+.5)*W,g=closed===2;
   if(!detail){
    front(X,g?1.612:1.377,z+s*.037,W-.322,g?1.51:2.498,g?'#cac4bc':closed?'#c4b9a9':'#efece4',g?'xfBars':closed?'xfShutters':'xfGlass',s);
    box(X-W/2+.012,1.39,z+s*.065,.212,2.776,.215,'#b9ac9a','fine')
   }else if(!g){
    box(X,.096,z+s*.221,W-.264,.175,.467,'#b3a797','fine');
    box(X,2.641,z+s*.178,W-.181,.137,.296,iron,'fine');
    if(!closed){
     box(X,1.408,z+s*.117,.051,2.463,.051,rim);
     for(let t of [-1,1])box(X+t*.138,1.28,z+s*.185,.034,.48,.085,ivory,'fine');
     box(X,1.093,z+s*.099,W-.27,.064,.044,col,'fine')
    }
   }
  }
 }
}
function north(b,k,detail){
 const {x,z,w,d,h}=b,f=z+d/2,n=x-w/2,terrace=k==='terrace',corner=k==='corner',east=k==='east',turn=k==='eastCorner';
 if(!detail){
  box(x,h*.5,z,w,h,d,corner||turn||terrace?'#a94d40':'#ae7b6e','xfTile',3.5);
  box(x,2.058,z,w+.04,4.11,d+.04,corner?'#f9e8c5':'#ccc6b8','xfTile',3.91);
  if(!corner)box(x,h-1.1,z,w+.039,2.27,d+.046,'#e3d5bd','xfTile',3.25);
  if(terrace||turn)roof(x,z,w,d,h+.063,turn?1.76:1.83,'#873e34');
  else box(x,h+.119,z,w+.462,.229,d+.471,ivory,'fine')
 }
 bays(b,k,detail,1);
 if(corner&&!detail){
  for(let X of [n+2.946,x+w*.5-2.92]){
   post(X,f-2.24,4.113,h-3.406,3.029,red,'fine',18);
   for(let j=0;j<3;j++)post(X,f-2.24,h+.233+j*.221,.145,3.084+.094*j,ivory,'fine',18)
  }
  box(n-.077,3.474,z,.296,1.422,d,'#d1c8b6','fine');
  for(let i=0;i<4;i++)face(n-.044,1.375,z+(i-1.5)*4.477,4.23,2.536,tint[i],'xfGlass',-PI/2);
 }
 const count=terrace?6:turn?5:corner?3:8,step=w/count,levels=terrace?4:turn?5:corner?2:1,dy=(h-4.119)/levels;
 for(let i=0;i<count;i++){
  const X=n+(i+.5)*step,B=step*(corner?.56:east?.89:.745);
  if(terrace&&!detail){
   const l=X-B*.5,r=X+B*.5,y=h-.023,D=f+.377;
   quad([[l,y,D],[r,y,D],[X,y+1.825,D],[X,y+1.825,D]],ivory,'fine',[0,0,1,0,.5,1,.5,1],[0,0,1]);
   for(const s of [-1,1])beam([X,y+1.84,D],[X+s*B*.517,y,D],.121,.113,'#9f998d','fine',5)
  }
  for(let j=0;j<levels;j++){
   const H=4.12+(j+.5)*dy,outer=east?.169:corner?.091:turn?.358:.321,span=B-.19;
   if(!detail){
    if(!east&&!corner)box(X,H,f+.122,B,dy-.035,.256,ivory,'xfTile',3.92);
    const cols=corner||east?2:3;
    for(let a=0;a<cols;a++)front(X+span*((a+.5)/cols-.5),H,f+outer,span/cols-.06,dy*.624,tint[(i*9+j*2+a)%7],'xfSash');
    if(!corner&&!east)box(X,H-dy*.37,f+outer-.133,B+.04,.162,.433,ivory,'fine');
    if(!corner&&!east&&i<count-1)front(X+step*.5,H,f+.036,step*.148,1.479,tint[j],'xfSash')
   }else{
    if(!east&&!corner){
     const Y=H-dy*.332;
     box(X,Y+.382,f+outer+.141,span,.036,.046,rim,'fine');
     for(let k=0;k<9;k++)box(X+(k-4)*span/8.2,Y+.181,f+outer+.141,.031,.406,.035,rim,'fine')
    }
    if(i<count-1&&(i*5+j*7)%3!==0)ac(X+step*.397,H-.787,f,1)
   }
  }
 }
 if(!detail)for(const s of [-1,1])for(let j=0;j<levels;j++)for(let k=0;k<Math.round(d/4.83);k++)
  face(x+s*(w/2+.039),4.12+(j+.5)*dy,z+(k+.5)*4.83-d*.5,1.57,1.72,tint[(j+k)%7],'xfSash',s*PI/2);
 if(east&&!detail){
  box(x+12,h+1.818,z+6,6.77,3.68,5.7,'#b9b4a7','xfTile',3.83);
  front(x+11.89,h+1.91,z+8.877,5.54,2.44,'#a4abae','xfBars')
 }
}
function low(b,k,detail){
 const {x,z,w,d,h}=b,f=z-d/2,old=k==='back'||k==='rear',screen=k==='screen';
 if(!detail){
  const C=old?tint[Math.round(z)%7]:k==='cars'?'#e1b0a2':k==='flowers'?'#d5c8b5':'#d1cab5';
  box(x,h*.5,z,w,h,d,C,'xfTile',3.6);
  const tile=k==='screen'||k==='rear'||old&&x<3600?'#8c493f':'#56585a';
  roof(x,z,w,d,h,k==='rear'?1.82:1.32,tile);
  if(old&&x>3610&&z<132&&Math.round(x)%3!==1){
   const a=x-w*.361,c=x+w*.36;
   quad([[a,h+.04,z+d*.485],[c,h+.04,z+d*.485],[c,h+1.49,z+.12],[a,h+1.49,z+.12]],white,'xfPanel',[0,0,w/4,0,w/4,2,0,2]);
  }
  if(!screen&&!old)for(let j=0;j<w/8-1;j++)solar(x-w*.33+j*7.4,z-.91,h+1.438);
  if(k==='flowers')for(let i=0;i<4;i++)front(x+(i-1.5)*3.76,5.031,f-.052,1.48,1.242,tint[i],'xfBars',-1)
 }
 if(!old&&!screen)bays(b,k,detail,-1);
 if(screen&&!detail){
  box(x+.46,1.862,f-.243,w-1.093,3.71,.114,'#1a534d','fine');
  box(x+2.4,3.93,f+.231,w-5.34,.76,.784,'#30668d','fine');
  for(let i=0;i<13;i++)box(x-8.55+i*1.483,1.77,f-.331,.046,3.48,.11,'#3f5e58','fine')
 }
 if(!detail&&(old||screen))for(let i=0;i<Math.floor(w/3.6);i++){
  const X=x-w/2+2.2+3.55*i;
  if(X+1>x+w/2)break;
  front(X,1.67,f-.042,1.67,1.513,tint[i%7],'xfBars',-1);
  if(h>5.61)front(X,4.45,f-.049,1.79,1.54,tint[(i+1)%7],'xfSash',-1)
 }
 for(const s of [-1,1]){
  if(!detail)for(let j=0;j<Math.max(1,Math.floor(d/4));j++){
   const Z=z-d/2+2.26+j*4;
   if(Z+1.02>z+d/2)continue;
   face(x+s*(w*.5+.034),1.69,Z,1.392,1.36,tint[(j+3)%7],'xfBars',s*PI/2);
   if(h>5.77)face(x+s*(w*.5+.034),4.415,Z,1.636,1.5,tint[(j+1)%7],'xfSash',s*PI/2)
  }
  if(detail)post(x+s*(w/2-.32),f-.108,.18,h-.1,.05,ivory,'fine',5)
 }
 if((k==='little'||k==='food')&&detail){
  const X=x+(k==='little'?-1.89:3.14);
  for(let j=0;j<11;j++)post(X,f-.418,1.637+j*.083,.084,.092,[white,'#b72639',white,'#343d87'][j%4],'litDecor',7);
  box(X,2.563,f-.267,.19,.083,.416,rim,'fine')
 }
}
export function xfFrontFace(b,detail){
 if(!b.frontage?.startsWith?.('xf-'))return false;
 const k=b.frontage.slice(3);
 textures();
 if(k==='red')housing(b,detail);
 else if(named.includes(b.frontage))north(b,k,detail);
 else low(b,k,detail);
 return true
}
// Positions are shared with collision and kept off both QA walk spines.
const posts=[
 [3617.88,54.97,'flower',.127],[3594.85,79.82,'notice',.124],
 [3686.69,67.73,'turn',.065],[3647.13,87.79,'lantern',.133],
 [3610.87,88.13,'lantern',.138],[3676.61,87.52,'lantern',.128]
];
export function initXfFronts(entry){
 const e=streets[34];
 for(const [t,s]of [[-9.74,-1],[7.91,1]]){
  const {x,z}=e.point(t,s*10.186);register('trees',{x,z,r:.136},x,z,1.5,1.5)
 }
 for(const [x,z,k,r]of posts){
  (entry(x,z).xfNotes??=[]).push({x,z,k});
  if(k!=='turn')register('trees',{x,z,r},x,z,1.5,1.5)
 }
 // Satellite resolves the alley mouths and parallel roofs. The roof
 // depths behind the first bend are only indicative; no motor shortcut.
 const c=entry(3610,100);
 c.xfLanes=true
}
export function xfFrontNote({x,z,k}){
 textures();
 const y=Math.max(.026,pavementHeight(x,z));
 if(k==='flower'){
  post(x,z,y,6.644,.093,'#858684','fine',8);
  for(let h of [4.56,6.08])beam([x,y+h,z],[x,y+h,z+3.7],.063,.059,iron,'fine',7);
  box(x,y+5.227,z+1.88,.119,2.094,3.05,'#aca79a','fine');
  face(x+.071,y+5.227,z+1.884,3.029,2.063,white,'xfFlowersDir',PI*.5)
 }else if(k==='turn'){
  for(let i=0;i<9;i++)post(x,z,y+i*.225,.225,.048,i%2?ivory:'#92352a','fine',6);
  box(x,2.24,z,.075,.776,.785,ivory);face(x-.044,2.24,z,.752,.745,white,'xfUturn',-PI*.5)
 }else if(k==='notice'){
  const q=planar(x,z,PI*1.21,y),C='#90362e';
  for(let s of [-1,1])q.B(s*.532,1.11,0,.054,2.18,.063,C);
  q.B(0,1.318,0,1.02,1.57,.095,C);
  q.A('xfStopPosters',5,0,1.317,.057,.932,1.43);
  for(let h of [.446,2.158,2.252])q.B(0,h,0,1.22,.069,.09,C)
 }else{
  post(x,z,y,4.378,.098,dark,'fine',7);
  post(x,z,y,1.411,.157,'#3a4243','fine',7);
  box(x,y+3.744,z,.268,1.516,.268,'#adb4a8','litDecor');
  for(let i=0;i<=6;i++)box(x,y+2.967+i*.254,z,.292,.025,.292,dark,'fine');
  for(let s of [-1,1])for(let t of [-1,1])box(x+s*.129,y+3.733,z+t*.129,.022,1.542,.022,dark,'fine');
  post(x,z,y+4.522,.092,.32,dark,'fine',9)
 }
}
export function drawXfLanes(){
 for(const [x,a,w]of [[3570,163,3.67],[3591.26,161,4.03],[3612.4,161,3.54],[3636.904,161,3.85],[3658.525,144,1.72]]){
  const z=(a+87.48)/2,d=a-87.48;
  plane(x,.023,z,w,d,'#bfb8a9','walk',4.15);
  for(const sign of [-1,1]){
   plane(x+sign*(w*.5-.109),.027,z,.121,d,'#86817c','fine');
   for(let p=91.24;p<a-1;p+=4.51)plane(x,.029,p,w-.36,.013,'#878074','fine')
  }
 }
 for(const [a,b] of [[3572,3589],[3593.7,3610.5],[3614.63,3634.6],[3639.2,3657.6],[3659.7,3687.76]]){
  const x=(a+b)*.5,w=b-a;
  plane(x,.035,87.58,w,4.1,'#b9aa98','walk',3.52);
  plane(x,.036,85.58,w,.126,'#b69b60','fine')
 }
}
// Two low, dark bays, not the large generic fabric pavilion. Keep the
// same collision strips for the glass backs and the central bench.
export function xfStation(x,z,rot){
 textures();
 const q=planar(x,z,rot,.04);
 for(let j=0;j<2;j++){
  const a=1.798*(j?1:-1),C='#2b3b43';
  for(let s of [-1,1]){
   q.B(a+s*1.472,1.382,-.803,.099,2.73,.125,C);
   q.L(a+s*1.472,2.478,-.82,a+s*1.472,2.79,.981,.043,C)
  }
  q.B(a,1.527,-.812,3.29,1.929,.122,C,'fine',true);
  q.B(a,2.796,.045,3.556,.151,2.521,C,'fine',true);
  q.B(a,2.891,.045,3.575,.064,2.542,'#60717b','fine',true);
  q.B(a,2.742,.763,3.326,.033,.121,'#e3e4d2','litDecor',true);
  for(let i=0;i<3;i++){
   const u=a+(i-1)*1.046;
   q.A('xfStopPosters',i+j*3,u,1.545,-.736,.958,1.732);
   q.B(u-.502,1.531,-.715,.036,1.868,.067,dark)
  }
  for(let offset of [.068,.181,.294])q.B(a,.478,-offset,3.16,.074,.099,'#8a6a42','fine',true);
  for(let side of [-1,1])q.B(a+side*1.169,.218,-.18,.104,.455,.293,C)
 }
 plane(x,.064,z,8.358,2.927,'#fff','lowAO',0,-rot)
}
