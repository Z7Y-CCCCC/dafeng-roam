// Ruifeng Road, the south-bank works and the two north/south service lanes.
// The individually checked sites, bearings and dated sources are recorded in
// research/civic/southAudit. Imagery is a visual reference, not a texture.
// Unreadable labels, house numbers and inaccessible interiors are omitted.
import {PI,seeded} from './layout.js';
import {T,canvas,material,mats,grain,quad,plane,strip,face,post,beam,shade,poly} from './gfx.js';
import {F,atlas,nightPaint} from './urbanPaint.js';
import {planar,parked} from './streetLife.js';
import {livingTree} from './foliage.js';
import {willow} from './outdoors.js';
import {bin,blocks,register,streets,onRoad,wet} from './town.js';
const paint='#f2efe6',dark='#384146';
const names=['华英股份','亿铭通机械','珍汇包装','瑞丰路','富康路','创业路','滨河路'];
function materials(){
 if(mats.sfStone)return;
 const rand=seeded(229033);
 material('sfStone',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#eeeee9';g.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<4;i++){
   const v=225+Math.floor(rand()*24);g.fillStyle='rgb('+v+','+v+','+(v-1)+')';g.fillRect(i*64,j*32,64,32);
   g.fillStyle='#999a93';g.fillRect(i*64,j*32,64,1.1);g.fillRect(i*64,j*32,1.1,32);
   g.fillStyle='#fff7';g.fillRect(i*64+1,j*32+1,62,1);
  }
  for(let j=0;j<370;j++){g.fillStyle=j%2?'#878f8b17':'#f7f7f721';g.fillRect(w*rand(),h*rand(),.84+rand()*1.46,1+rand()*15)}
  grain(g,w,h,11,rand)
 }));
 // Four different panes in the reflection, including spandrel glass,
 // vent casements, weather seals and foil mullions. A different silhouette
 // from the small workshop strip, even when seen at the end of a street.
 nightPaint(material('sfGlass',canvas(512,384,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(const [t,c] of [[0,'#394f60'],[.12,'#7d9ca9'],[.54,'#8cabb8'],[.77,'#6c8797'],[1,'#435965']])grad.addColorStop(t,c);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
   const x=i*128;
   g.fillStyle=['#21333f2c','#5f819522','#667b9c36','#333d5934'][i];g.fillRect(x,0,128,h);
   if(i===0||i===3){
    g.fillStyle='#d6d1be32';g.fillRect(x+5,103,117,171);
    for(let j=105;j<275;j+=6){g.fillStyle='#1c25381c';g.fillRect(x+5,j,117,2)}
   }
   g.fillStyle='#18252f';g.fillRect(x,0,6,h);g.fillRect(x,87,128,6);g.fillRect(x,h-7,128,7);
   g.fillStyle='#9caaa9';g.fillRect(x+5,0,1.54,h);g.fillRect(x,92,128,1.3);
   if(i%2){
    g.fillStyle='#22353f';g.fillRect(x,272,128,5);
    g.strokeStyle='#344c57';g.lineWidth=4;g.strokeRect(x+8,98,113,172);
   }
   g.fillStyle='#334756';g.fillRect(x+6,328,122,49);
  }
  grain(g,w,h,6,rand)
 })),.51,true);
 material('sfPickets',canvas(512,192,(g,w,h)=>{
  for(let i=0;i<24;i++){
   let x=i*w/24+6;
   g.fillStyle='#39454a';g.fillRect(x,14,4.2,177);
   g.fillStyle='#768489';g.fillRect(x,14,1.26,173);
   g.beginPath();g.moveTo(x-3,17);g.lineTo(x+2,1);g.lineTo(x+7,17);g.fillStyle='#38474c';g.fill()
  }
  for(const y of [32,157]){g.fillStyle='#384249';g.fillRect(0,y,w,5.6);g.fillStyle='#8a9b9b';g.fillRect(0,y,w,1.25)}
 }),{alphaTest:.32,side:T.DoubleSide,shadow:false});
 material('sfSolar',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#829295';g.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<6;i++){
   g.fillStyle=['#344661','#303e55','#354865','#2d435e'][(i*7+j)%4];g.fillRect(3+i*42,3+j*31.5,41,30);
   g.fillStyle='#b1bac027';g.fillRect(22+i*42,4+j*31.5,1.5,30)
  }
  g.strokeStyle='#b8bab7';g.lineWidth=3;g.strokeRect(1,1,w-2,h-2)
 }),{side:T.DoubleSide,shadow:false});
 material('sfSigns',canvas(512,256,(g,w,h)=>{
  g.textAlign='center';g.textBaseline='middle';
  function tri(x,y,size,c){g.fillStyle=c;g.beginPath();g.moveTo(x-size/2,y);g.lineTo(x+size/2,y);g.lineTo(x,y+size*.87);g.closePath();g.fill()}
  tri(128,13,248,'#eae6df');tri(128,17,236,'#b62e28');tri(128,34,174,'#faf5ed');
  g.fillStyle='#21242b';g.font='bold 73px '+F;g.fillText('让',128,84);
  for(let [r,c] of [[120,'#eef1e9'],[117,'#ad261d'],[99,'#f6f5e9']]){
   g.fillStyle=c;g.beginPath();g.arc(384,128,r,0,PI*2);g.fill()
  }
  g.fillStyle='#27282b';g.font='bold 126px Arial';g.fillText('15',384,133);
 }),{wrap:false,shadow:false,alphaTest:.46});
 atlas('sfVertical',[4,1,128,128],[...'珍汇包装'],(g,w,h,t)=>{
  g.fillStyle='#d4b675';g.font='bold 101px '+F;g.fillText(t,w/2,h*.505)
 },{alphaTest:.27});
 nightPaint(atlas('sfLetter',[1,7,768,144],names,(g,w,h,t,j)=>{
  if(j===0){
   g.fillStyle='#572b32';g.strokeStyle='#52282d';g.lineWidth=13;g.lineJoin='round';
   g.save();g.translate(85,72);g.rotate(-PI/4);g.strokeRect(-39,-54,68,83);g.strokeRect(-25,-27,68,82);g.restore();
   g.font='900 119px '+F;for(let i=0;i<4;i++)g.fillText(t[i],231+150*i,72);
  }else if(j<=2){
   g.fillStyle='#f5f1e5';g.fillRect(0,0,w,h);g.fillStyle=j===1?'#212524':'#ab7428';g.font='700 105px '+F;g.fillText(t,w/2,72,w*.91)
  }else{
   g.fillStyle='#f4f7ef';g.fillRect(0,0,w,h);g.fillStyle='#164e86';g.fillRect(7,7,w-14,h-14);
   g.fillStyle='#f4f5ed';g.font='bold 88px '+F;
   for(let i=0;i<3;i++)g.fillText(t[i],225+160*i,67);
   g.font='bold 49px Arial';g.fillText(j===3?'W':'S',49,70);g.fillText(j===3?'E':'N',w-49,70)
  }
 },{alphaTest:.31}),.43);
}
function facadeFit(b){
 const i=b.i;
 if(i===30044||i===30045)return 'hy';
 if(i===30036||i===30041)return 'campus';
 if([30084,30085].includes(i)||!b.infill&&[[3159,4502],[3160,4432],[3162,4369]].some(([x,z])=>x===b.x&&z===b.z))return 'red';
 if([30081,30082,30089].includes(i)||!b.infill&&((b.x===3276&&b.z===4501)||(b.x===3280&&b.z===4396)))return 'canal';
 if(b.x>2960&&b.x<3134&&b.z>3595&&b.z<4597&&b.w>15&&b.d>14&&b.x+b.w/2>=3041&&b.x-b.w/2<3084)return 'works';
 return ''
}
function vertices(b){
 const {x,z,w,d}=b,l=x-w/2,r=x+w/2,n=z-d/2,s=z+d/2;
 return b.outline||[[r,n],[l,n],[l,s],[r,s]]
}
const tin=new Map([
 [30000,'#d85c28'],[30001,'#d65a22'],[30003,'#954835'],[30004,'#8c493a'],
 [30005,'#bec7cc'],[30007,'#28539a'],[30008,'#3a64a0'],[30010,'#d6d7d1'],[30011,'#c3c7c4'],
 [30016,'#77a4d0'],[30017,'#849ead'],[30018,'#a6acac'],[30023,'#677b8e'],[30024,'#51769e'],
 [30025,'#7f9bb8'],[30026,'#4e83ae'],[30027,'#86a5bc'],[30031,'#5795c8'],[30032,'#6095bc'],
 [30039,'#6185b2'],[30040,'#527495'],[30042,'#658ec1'],[30051,'#a9b9cb'],[30055,'#5489b4'],
 [30058,'#914537'],[30062,'#3666ac'],[30064,'#9f9d94'],[30070,'#386da4']
]);
function sheet(b,detail){
 const c=tin.get(b.i),h=b.h+.109;
 if(!detail){poly(b.outline,h,c,'roofTin',3.2);return}
 if(b.i===30000||b.i===30001||b.i===30005){
  const large=b.i===30005,ang=large?-.021:-.023,{B}=planar(b.x,b.z,ang);
  B(0,h+.087,0,large?68.8:49.45,.14,.38,shade(c,1.2));
  if(large){
   for(const u of [-17,17])for(let v=-84;v<78;v+=12)B(u,h+.115,v,19.5,.182,11,'#fff','sfSolar');
   for(let v=-82;v<=82;v+=42)B(0,h+.366,v,1.42,.627,3.53,'#b1bcbc')
  }else{
   for(let u=-21;u<=21;u+=4.2)B(u,h+.031,0,.103,.07,40.8,'#ee8046')
  }
 }
}

function factory(b,kind,detail){
 const p=vertices(b),{i}=b,hy=kind==='hy',red=kind==='red',canal=kind==='canal',work=kind==='works';
 const high=work&&b.x>3066&&b.d>24;
 const H=work?high?10.4:6.44:red?17.6:canal?16.4:b.h;
 const wall=hy?'#c3a99b':red?'#ab6560':canal?'#cfc7b6':work?(i%2?'#d9d9d3':'#cfcfc8'):'#d6cbbb';
 if(!detail)poly(p,H+.017,work?(tin.get(i)||'#9ca9b0'):'#888d8c',work?'roofTin':'fine',3.8);
 for(let j=0;j<p.length;j++){
  let [x,z]=p[j],[X,Z]=p[(j+1)%p.length],w=Math.hypot(X-x,Z-z);
  if(w<.11)continue;
  const c=(X-x)/w,s=(Z-z)/w,a=-Math.atan2(s,c),m=planar((x+X)/2,(z+Z)/2,a);
  const {P,B,L,F,A}=m,q=w/2,north=c<-.85,east=s<-.85,west=s>.85;
  const panel=(u,y,v,W,h,color,key='sfStone',tiles=4.56,vert=3.6)=>{
   if(W<.01||h<.01)return;
   face(...P(u,y,v),W,h,color,key,a,W/tiles,h/vert)
  };
  const glass=(u,y,v,W,h,tint='#f5faff',nx=1,ny=1)=>{
   if(W<.01||h<.01)return;
   face(...P(u,y,v),W,h,tint,'sfGlass',a,nx,ny)
  };
  if(!detail){
   const siding=work&&!high&&i%3!==2;
   panel(0,(H-.1)/2,0,w,H+.1,wall,siding?'roofTin':'sfStone',siding?3.81:5.1,siding?5.64:4.3);
   panel(0,.467,.018,w,.95,work?'#97958d':red?'#5b5154':'#857f75','sfStone',4.2,4.2);
   B(0,H,.023,w+.05,.194,.29,work?'#687277':'#bbb7ac');
  }
  if(w<2.8||w<5&&work)continue;
  if(detail){
   quad([P(-q,.018,.02),P(q,.018,.02),P(q+.08,.018,1.14),P(-q-.08,.018,1.14)],'#fff','wallFoot');
   L(q-.17,.144,.105,q-.17,H-.08,.105,.052,work?'#a1a8aa':'#8f8d83');
   for(let f=.503;f<H;f+=3.7)B(q-.17,f,.103,.196,.065,.176,'#72746f');
  }
  if(work){
   const front=east&&b.x<3066||west&&b.x>3066||north&&b.z>4545||c>.85&&b.z>4460;
   const count=Math.max(1,Math.floor(w/(front?12.6:18.3))),d=w/count;
   for(let t=0;t<count;t++){
    let bay=(t+.5)*d-q;
    if(!detail){
     if(front&&d>7){
      const dx=bay-d*.152;
      B(dx,2.096,.055,4.087,4.191,.142,'#566165');
      panel(dx,2.016,.134,3.784,3.95,'#bfc1ba','roofTin',4.44,3.5);
      B(dx,4.292,.348,4.63,.117,.85,'#77838b');
     }
     if(d>5)glass(bay+(front?d*.279:0),2.04,.040,front?Math.min(2.09,d*.27):d*.68,1.57,'#ddd7c6',front?1:Math.max(1,Math.round(d/4.1)),1);
     if(high){
      for(let h of [5.25,8.14]){
       const count=Math.max(1,Math.round(d/3.9));
       for(let l=0;l<count;l++){
        const u=bay+d*((l+.5)/count-.5);
        glass(u,h,.038,Math.min(2.66,d/count*.656),1.83,'#ded7c4',.75,1);
        B(u,h-.963,.076,Math.min(2.8,d/count*.709),.104,.19,'#aaa99d')
       }
      }
     }else glass(bay,5.31,.044,d*.605,.71,'#b3bbb7',Math.ceil(d/5),1)
    }else if(front&&d>7){
     let u=bay+d*.279;
     for(let k=-4;k<=4;k++)B(u+k*.204,2.05,.111,.021,1.67,.042,'#77766e');
     B(u,1.43,.111,1.82,.038,.045,'#656967');
     B(u,2.51,.111,1.82,.038,.045,'#656967');
     B(bay-d*.152,.217,.154,3.76,.19,.057,'#92968e');
    }
   }
   if(!detail&&west&&b.x>3090&&b.z===3696){
    B(-w*.32,6.27,.124,1.64,5.8,.29,'#b6b09c');
    for(let k=0;k<4;k++)A('sfVertical',k,-w*.32,8.22-1.288*k,.297,1.19,1.21)
   }
   continue
  }
  if(hy&&i===30045&&north){
   // Photograph from the north arm: the glazed corner is set back
   // inside a deep header. The roof sign sits on a separate steel cage.
   if(!detail){
    B(0,10.07,.097,w-.15,4.19,.241,'#495765');
    glass(0,10.07,.231,w-.34,4.02,'#d6ebf9',3,1);
    glass(0,15.27,.091,w-1.67,6.89,'#c2d9ee',3,2);
    for(let k of [-1,1])B(k*(q-.53),15.62,.409,1.09,8.67,.831,'#95766d','sfStone');
    for(let y of [11.72,19.27])B(0,y,.423,w,y>16?1.12:.65,.83,'#927875','sfStone',true);
    for(let k=0;k<5;k++)glass((k-2)*2.55,5.27,.04,1.5,3.18,'#c2dbef');
    glass(0,1.74,.034,w-.756,2.94,'#adb2b6',4,1);
    A('sfLetter',0,0,H+1.762,.26,w-.52,2.78);
    for(let k=-2;k<=2;k++){
     const u=k*2.58;
     L(u,H-.05,.05,u,H+2.987,.05,.033,'#676668');
     L(u,H+.19,-1.27,u,H+2.094,.036,.033,'#666866');
    }
    for(let y of [.59,2.9])L(-q+.31,H+y,.036,q-.31,H+y,.036,.031,'#737379');
   }else for(let k=0;k<3;k++){
    const u=-4.22+k*1.27;B(u,8.59,.497,1.083,.723,.597,'#c2c2b5');
    F(u,8.59,.805,.904,.565,'#575e62','roofTin')
   }
   continue
  }
  if(hy&&i===30045&&east){
   if(!detail){
    glass(0,10.02,.041,w-.139,3.55,'#dae7e9',10,1);
    const tip=q-10.78;
    B(tip,15.77,.505,21.57,8.309,1.08,'#d3c7b9','sfStone',true);
    for(let k=0;k<8;k++){
     glass(tip-8.833+k*2.514,15.58,1.057,1.122,6.2,'#d9e3e8',.5,2);
     B(tip-9.43+k*2.514,15.58,1.151,.082,6.2,.221,'#7c726a')
    }
    for(let k=0;k<7;k++)glass(-q+1.812+3.106*k,15.76,.047,1.83,6.71,'#c1cacc',.75,2);
    for(let k=0;k<15;k++)glass(-q+1.619+k*2.907,5.103,.051,1.477,3.106,'#d9e4e1');
    glass(0,1.742,.056,w-.583,2.89,'#a9b2b2',10,1)
   }
   continue
  }
  const corner=red&&(east||Math.abs(c)>.85),end=corner&&!east&&w>30,sign=end?(c>0?1:-1):0;
  const piers=Math.max(1,Math.floor(w/(red?3.19:3.653))),pitch=w/piers;
  const n=hy?5:4,fh=(H-.63)/n;
  if(!detail){
   if(hy&&north){
    const dx=i===30044?-q+2.85:q-2.82;
    glass(dx,H*.5,.073,5.68,H-.72,'#b4d3ed',1,5);
   }
   if(red&&end){
    const u=sign*(q-9.17);
    B(u,H*.596,.294,18.40,H*.817,.68,'#ad6762','sfStone',true);
    glass(u,H*.597,.646,14.834,H*.645,'#e4eaf0',4,3);
    for(let k=-2;k<=2;k++)B(u+2.91*k,H*.598,.71,.825,H*.67,.184,'#b16a60','sfStone');
   }
   for(let k=0;k<piers;k++){
    let u=-q+(k+.5)*pitch;
    if(end&&u*sign>q-18.7){
     glass(u,1.956,.051,pitch*.65,2.588,'#c3d6e1',.75,1);continue
    }
    if(hy&&north&&Math.abs(u-(i===30044?-q+2.85:q-2.82))<4.46)continue;
    if(red&&east)panel(u,H*.588,.038,pitch*.625,H*.708,'#4c4b4e','sfStone');
    for(let t=0;t<n;t++){
     const width=pitch*(red?.62:hy?.758:.724),h=fh*(t===0?.653:red?.739:.682);
     glass(u,(t+.502)*fh,.084,width,h,red?'#ecf5fa':'#dbe3e2',.75,1)
    }
   }
   if(red&&east||hy&&north){
    for(let side of [-1,1])B(side*(q-.528),H*.594,.214,1.087,H*.829,.502,hy?'#b79d8e':'#b46a60','sfStone');
    B(0,H-.486,.211,w,.982,.502,hy?'#b39885':'#af6e64','sfStone',true)
   }
   if(hy||canal)for(let t=1;t<n;t++)B(0,t*fh,.154,w,.237,.32,hy?'#9a8273':'#aaa89d','fine',true);
  }else if((red&&east||hy&&north)&&w>7){
   for(let k=1;k<piers-1;k+=2)for(let t=1;t<n;t++){
    const u=-q+(k+.5)*pitch;
    B(u,t*fh+.325,.483,1.429,.707,.681,'#797875');
    for(let j=0;j<4;j++)B(u,t*fh+.063+j*.148,.834,1.566,.067,.103,'#45494c');
    L(u-.69,t*fh+.19,.12,u-.69,t*fh-.19,.78,.028,'#47494a')
   }
  }
 }
}

// Two bowed white arms, the short field-road single and a post-2020
// photovoltaic conversion east of the old concrete workshop lane.
function light(x,z,a,inward,form,detail){
 const {P,B,L}=planar(x,z,a),sun=form==='solar',short=form==='short',both=form==='fork'||short;
 const H=short?6.66:sun?7.19:8.57,C=sun?'#adb4b4':'#e5e7df';
 if(!detail){
  beam(P(0,.008,0),P(0,H-.722,0),.105,.060,C,'solid',7);
  post(x,z,.03,.54,.129,form==='solar'?'#577089':'#c2c9c9','fine',7);
  const [u,,v]=P(0,0,inward*2.09);plane(u,.087,v,11.2,11.2,'#fff','lightCone')
 }else{
  B(0,.142,0,.286,.213,.286,'#a0a4a1');
  for(const j of [-1,1])for(const k of [-1,1])L(.112*j,.244,.112*k,.112*j,.287,.112*k,.014,dark);
 }
 const len=short?1.54:1.89;
 for(const side of both?[-1,1]:[inward]){
  if(!detail){
   const A=P(0,H-1.04,0),B0=P(0,H-.681,side*.174),D=P(0,H-.391,side*.605);
   beam(A,B0,.057,.053,C,'solid',6);beam(B0,D,.053,.049,C,'solid',6);
   beam(D,P(0,H-.09,side*(len-.318)),.05,.043,C,'solid',6);
   B(0,H-.015,side*len,.355,.119,.835,'#768286','fine',true);
   B(0,H-.09,side*len,.296,.053,.733,'#fff3cf','litDecor',true)
  }else if(!short){
   L(0,H-1.31,0,0,H-.606,side*.715,.019,C);
   L(0,H-.606,side*.715,0,H-.117,side*1.491,.018,C);
  }
 }
 if(sun&&!detail){
  L(0,H-.99,0,0,H+.641,0,.049,C);
  L(0,H+.293,0,0,H+.64,.292,.033,C);
  for(let sign of [-1,1])quad([P(sign*.017,H+.274,-.562),P(sign*.761,H+.274,-.562),P(sign*.761,H+.941,.562),P(sign*.017,H+.941,.562)],'#fff','sfSolar')
 }
}
function hedge(x,z,r,h,a){
 // A low clipped globe, rather than trees growing to eye level all the
 // way around the corner. The actual hedge material changes with season.
 const N=8;
 const point=(i,v,y)=>[x+Math.cos(i*PI*2/N+a)*v*r,y*h+.016,z+Math.sin(i*PI*2/N+a)*v*r];
 const bands=[[.75,.08],[1,.34],[.87,.72],[.46,.968],[.02,1]];
 for(let j=1;j<bands.length;j++)for(let i=0;i<N;i++){
  const l=bands[j-1],u=bands[j],q=i*.355;
  quad([point(i,...l),point(i,...u),point(i+1,...u),point(i+1,...l)],['#9caa73','#b7c88c','#c1d498','#d3e8a9'][j-1],'hedge',[q,l[1],q,u[1],q+.355,u[1],q+.355,l[1]])
 }
 plane(x,.035,z,2.81*r,2.81*r,'#fff','lowAO')
}
function streetNotice(x,z,a,sign,detail){
 const {P,B,L,A}=planar(x,z,a);
 if(!detail){
  L(0,.027,0,0,2.796,0,.041,'#9ea4a1','solid',7);
  if(sign>=3){
   B(0,2.561,0,1.942,.489,.105,'#acaeac');
   A('sfLetter',sign,0,2.561,.062,1.894,.444);
   A('sfLetter',sign,0,2.561,-.062,1.894,.444,PI)
  }else{
   const w=sign?.91:1.11,H=sign?2.443:2.489,t=sign?.5:0;
   quad([P(-w/2,H-w/2,.078),P(w/2,H-w/2,.078),P(w/2,H+w/2,.078),P(-w/2,H+w/2,.078)],'#fff','sfSigns',[t,0,t+.5,0,t+.5,1,t,1]);
   if(!sign)quad([P(.496,H+.44,.057),P(-.496,H+.44,.057),P(0,H-.388,.057)],'#a2a8a2','two');
   else for(let i=0;i<14;i++){
    const p=j=>P(.402*Math.cos(j*PI/7),H+.402*Math.sin(j*PI/7),.057);
    quad([P(0,H,.057),p(i+1),p(i)],'#a1a59f','two')
   }
  }
 }else{
  B(0,.12,0,.222,.208,.202,'#9c9b92');
  for(let y of [2.319,2.62])B(0,y,.008,.22,.036,.102,'#717979');
 }
}
function bump(x,z,a,width){
 const {B}=planar(x,z,a),n=Math.ceil(width/.294);
 for(let i=0;i<n;i++){
  const u=width*((i+.5)/n-.5);
  B(u,.066,0,width/n-.009,.074,.307,i%2?'#c49845':'#373939');
  if(!(i%2))B(u,.102,.073,.093,.018,.047,'#ccc6ae')
 }
}
function crossRoad(x,z,a,w,detail){
 if(detail)return;
 const {P}=planar(x,z,a),n=Math.max(6,Math.floor(w/.91));
 for(let i=0;i<n;i++){
  const [X,,Z]=P(((i+.5)/n-.5)*(w-.44),0,0);
  plane(X,.0687,Z,.418,3.58,'#e7e5dc','linePaint',0,-a)
 }
}
function lineGate(x,z,X,Z,mode,detail){
 const W=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x),{P,B}=planar((x+X)/2,(z+Z)/2,a);
 const N=Math.max(1,Math.ceil(W/4.11)),d=W/N;
 if(!detail){
  B(0,.319,0,W,.678,.31,mode===2?'#a7a8a3':'#a5a49c','sfStone');
  if(mode===2){
   B(0,1.224,0,W,1.47,.292,'#c4c0b1','sfStone');
   B(0,1.964,0,W,.107,.399,'#959893')
  }else{
   face(...P(0,1.326,0),W,1.512,'#e0e1e0','sfPickets',a,N,1);
   B(0,.666,0,W,.077,.388,'#888a84');
  }
  for(let i=0;i<=N;i++){
   const u=-W/2+i*d;
   B(u,1.049,0,.236,2.14,.304,mode===2?'#aaa89e':'#667073');
  }
 }else{
  for(let i=0;i<=N;i++){const u=-W/2+i*d;B(u,2.115,0,.275,.102,.39,mode===2?'#c9c9bb':'#92968d')}
  for(const s of [-1,1])quad([P(-W/2,.018,s*.159),P(W/2,.018,s*.159),P(W/2,.018,s*1.098),P(-W/2,.018,s*1.098)],'#fff','wallFoot')
 }
}
function collision(x,z,X,Z,width,height){
 const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),u=dz*width/(2*L),v=-dx*width/(2*L);
 const w=Math.abs(dx)+2*Math.abs(u),d=Math.abs(dz)+2*Math.abs(v),cx=(x+X)/2,cz=(z+Z)/2;
 const outline=[[x-u,z-v],[x+u,z+v],[X+u,Z+v],[X-u,Z-v]];
 register('buildings',{x:cx,z:cz,w,d,h:height,outline,southAccessory:true},cx,cz,w/2+1.89,d/2+1.89)
}
const fixture=(x,z,r=.13,reserve=false)=>register('trees',{x,z,r,reserve,southAccessory:true},x,z,r+1.87,r+1.87);
const inside=(x,z,r)=>bin(x,z).buildings.some(b=>Math.abs(b.x-x)<b.w/2+r&&Math.abs(b.z-z)<b.d/2+r);
const nearPost=(x,z,r)=>bin(x,z).trees.some(o=>!o.reserve&&(x-o.x)**2+(z-o.z)**2<(r+o.r)**2);
const land=(x,z,r)=>!onRoad(x,z,r)&&!wet(x,z,r)&&!inside(x,z,r);

function extension(put,x,z,X,Z,w,type){
 const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/79));
 for(let i=0;i<n;i++){
  const p=t=>[x+(X-x)*t/n,z+(Z-z)*t/n],a=p(i),b=p(i+1),u=p(i+.5);
  put(...u,detail=>{
   if(detail)return;
   const slab=type==='slab';
   strip(...a,...b,w+(type==='bank'?1.24:2.9),'#d2cfc1','walk',.0117,5.77);
   strip(...a,...b,w,slab?'#e5e3dc':'#c0c0bf',slab?'laneSlab':'street',type==='bank'?.0319:.0333,slab?8.21:7.72);
   if(type==='trunk'||type==='solar'){
    strip(...a,...b,.154,'#c7a65a',type==='solar'?'laneDash':'base',.051,8.92);
    if(type==='trunk')for(let s of [-1,1]){
     strip(a[0]+s*w*.433,a[1],b[0]+s*w*.433,b[1],.135,paint,'base',.0511);
     strip(a[0]+s*w*.208,a[1],b[0]+s*w*.208,b[1],.135,paint,'laneDash',.0511,10.45)
    }
   }
  })
 }
}
function roadside(put){
 // Match the observed course beyond the playable southern line. The west
 // river road turns *before* the canal instead of running across the water.
 for(let [x,X,Z,w,type]of [
  [2249.6,2246,4759,8.4,'slab'],[2524.9,2522.9,4656,7.6,'slab'],
  [2599.3,2596.2,4789,20,'trunk'],[2954.2,2951.4,4774,10,'slab'],
  [3053,3049.7,4777,7.8,'slab'],[3210.9,3206.5,4780,9.6,'solar'],[3313.7,3310.7,4782,10,'slab']
 ])extension(put,x,4581.88,X,Z,w,type);
 for(const p of [[2522.9,4655,2520,4679],[2520,4678,2511,4708],[2511,4707,2491,4735],[2491,4734,2462,4755],[2462,4754,2430,4765]])extension(put,...p,7.6,'slab');
 for(const p of [[1941,4748,2246,4759],[2246,4759,2430,4765],[2430,4765,2534,4768],[2571,4770,2951.4,4774],[2951.4,4774,3206.5,4780],[3206.5,4780,3590,4791]])extension(put,...p,7.27,'bank');
 extension(put,2596.2,4788,2592.7,4920,20,'trunk');
 // In the west satellite view the little concrete crossing is between
 // two fields, not a row of shops or a second east/west arterial.
 extension(put,1944.9,4500,1941,4749,4.37,'slab');
 extension(put,1941,4745,1939,4830,4.43,'slab');
}
function edges(put){
 const cf=(x,z,r)=>land(x,z,r)&&!nearPost(x,z,r+.156);
 for(let e of streets){
  const rf=e.k===70,binhe=e.k===158&&e.z>4050,fk=e.k===288,cy=e.k===289;
  if(!rf&&!binhe&&!fk&&!cy)continue;
  e.profile.lamps='none';
  if(rf&&e.x<2249){e.profile.lamps='paired';continue}
  const ia=e.a.links.length>2?Math.max(11.09,e.a.w*.51+5):3.1,ib=e.b.links.length>2?Math.max(11.09,e.b.w*.51+5):3.1;
  const n=Math.max(0,Math.round((e.L-ia-ib)/((fk||cy)?34.5:37.3))+1);
  for(let j=0;j<n;j++){
   const t=n===1?(e.L+ia-ib)*.5:ia+(e.L-ia-ib)*j/(n-1);
   if(t<1.047||t>e.L-1.047)continue;
   const X=e.point(t),form=fk?'short':binhe?'single':cy||X.x>=3100?'solar':'fork';
   for(let side of rf?[-1,1]:[fk?(e.v>0?1:-1):e.v>0?-1:1]){
    const {x,z}=e.point(t,(e.w*.5+(fk?.347:binhe?.663:.581))*side);
    if(!cf(x,z,.18))continue;
    fixture(x,z,.108);
    put(x,z,detail=>light(x,z,-e.angle,-side,form,detail))
   }
  }
  if(!fk)continue;
  // The Huaying panorama shows a curb at the river, but every check on
  // Fukang shows a flush poured apron. Flatten BOTH the contacts and mesh.
  for(const side of e.paving)for(const r of side)r.A=r.B=0;
  // The two workshop rows are tight to the concrete apron: no ornamental
  // tree line or furniture outside the corrugated doors.
  for(let t=0;t<e.L;t+=2.47)for(const side of [-1,1]){
   const p=e.point(t,side*(e.w/2+2.9));fixture(p.x,p.z,.117,true)
  }
 }
 // The north and south approaches of two intersections are both visible
 // in the photographs. No extra generic light signals over those arms.
 for(const [x,z,w,a] of [[2525.1,4516.4,7.6,.011],[3053.8,4542.75,7.8,.02]]){
  for(let s of [-1,1]){
   const Z=z+8.631*s,X=x-s*.158;
   put(X,Z,d=>crossRoad(X,Z,-a,w,d));
   const u=x+9.116*s,v=z+.364*s;
   put(u,v,d=>crossRoad(u,v,PI/2-.042,11,d));
   put(u,v,d=>{
    if(d)return;
    const {P}=planar(x,z,-.042);
    let [m,,n]=P(s*12.232,0,-s*2.714);
    plane(m,.066,n,.284,5.16,'#eeeadd','linePaint',0,.042);
    const [cx,,cz]=P(s*27.4,0,-s*1.976);
    const {P:W}=planar(cx,cz,-.042);
    for(let j of [-1,1])for(let k of [-1,1]){
     const [X,,Z]=W(2.39*j,0,0),[u,,v]=W(0,0,k*.762);
     strip(X,Z,u,v,.117,'#e1dfd1','base',.066)
    }
   });
  }
  const bx=x+.219,bz=z-12.45;put(bx,bz,d=>{if(!d)bump(bx,bz,-a,w-.29)});
  // The bituminous through-road, not either of the two concrete arm
  // ends, is the visible top surface along the full junction apron.
  put(x,z,d=>{if(!d)plane(x,.0429,z,w+2.35,10.966,'#bdbfc0','street',7.72,x>3000?.04303:.0465)});
 }
 put(3211.44,4558.37,d=>{if(!d)bump(3211.44,4558.37,-.021,9.21)});
 const notices=[
  [2519.74,4506.12,PI-.032,0],[2515.15,4522.66,PI-.048,3],[2535.81,4509.24,PI/2-.041,6],
  [3059.03,4534.55,PI-.017,1],[3048.39,4550.43,PI/2-.019,4],[3066.93,4549.96,PI-.048,3],
  [3200.55,4542.14,1.492,5],[3205.41,4561.46,PI-.02,3]
 ];
 for(const [x,z,a,sign]of notices){
  if(!cf(x,z,.107))continue;fixture(x,z,.055);put(x,z,d=>streetNotice(x,z,a,sign,d))
 }
 for(const [x,z]of [[2516.63,4509.55],[2518.13,4509.36],[2517.32,4522.93],[2531.24,4525.3],[2530.64,4526.92],[3048.3,4533.04],[3047.32,4535.65],[3202.11,4542.32],[3204.11,4542.33],[3205.86,4560.42],[3205.29,4558.78],[3217.63,4559.54],[3218.24,4558.68]]){
  if(!cf(x,z,.093))continue;
  fixture(x,z,.053);put(x,z,d=>{if(!d){
   post(x,z,.01,.812,.049,'#f2eee2','solid',6);for(let y of [.234,.513,.747])post(x,z,y,.118,.051,'#b44237','fine',6);
  }})
 }
}

function corner(put){
 // A hoarding backed by a bare plot rather than the old inferred building.
 // Its slogan was not fully legible. Do not invent a company or a quote.
 collision(2448,4497.3,2512,4499.9,.443,4.358);
 put(2480,4498.6,detail=>{
  const {B,L}=planar(2480,4498.6,-.041);
  if(!detail){
   B(0,2.628,0,64.27,4.12,.178,'#a13e32','fine',true);
   B(0,.827,.098,64.27,.136,.042,'#c88b55');
   for(let i=-31;i<=31;i+=4.129)B(i,2.406,-.171,.172,4.73,.16,'#727879')
  }else for(let i=-31;i<=31;i+=4.129){
   L(i,.033,-1.547,i,3.58,-.213,.042,'#6f7778');B(i,2.62,.1,.035,4.12,.034,'#833830')
  }
 });
 // Public work-yard frontage visible behind the white 15 km/h sign.
 collision(3059.6,4533.4,3059.7,4529.11,.238,2.13);
 put(3059.65,4531.25,d=>{
  const {B,A}=planar(3059.65,4531.25,-PI/2-.02);
  if(!d){
   B(0,1.038,0,4.35,2.113,.23,'#e4e1d8','sfStone');
   A('sfLetter',1,0,1.188,.134,3.86,.78);
  }else B(0,2.113,0,4.54,.081,.306,'#bbbdbb');
 });
 // Keep the small corner cabinet separate from the fence and trees.
 collision(2502.31,4502.44,2504.65,4502.51,1.15,2.462);
 put(2503.48,4502.49,d=>{
  const {B}=planar(2503.48,4502.49,-.037);
  if(!d){
   B(0,.296,0,2.833,.615,1.547,'#8d908c');B(0,1.511,0,2.446,1.843,1.16,'#395b53');
   B(0,2.46,0,2.609,.121,1.269,'#52625a')
  }else{
   for(let i=0;i<4;i++){
    const u=(i-1.5)*.58;B(u,1.49,.598,.521,1.622,.042,'#4d7566');
    for(let j=0;j<6;j++)B(u,.806+j*.052,.627,.427,.023,.031,'#2a4539')
   }
  }
 });
}
function belts(put){
 const rnd=seeded(661037);
 // Endpoints are façade breaks / dark belts picked from the aerial.
 // A gate is a gap between two runs, never an overlay on a continuous wall.
 for(const [x,z,X,Z,mode=1]of [
  [1345,4471.6,1417,4473.4,2],[1427,4473.7,1514,4475.3,2],[1529,4475.6,1618,4477.4,2],
  [1342,4496.3,1389,4497.2],[1401,4497.5,1460,4498.5],[1477,4498.4,1531,4499.2],
  [1677,4479.5,1722,4480.2,2],[1732,4480.3,1784,4481.2,2],[1797,4481.4,1861,4482.4,2],
  [1972,4483.9,2024,4485.8],[2047,4486.6,2110,4489.1],[2133,4489.9,2202,4492.4],
  [1972,4510.2,2026,4512.4],[2041,4513.1,2118,4515.9],[2130,4516.6,2165,4517.7],[2191,4518.9,2233,4520.3],
  [2273,4495.7,2366,4499.2],[2387,4500.1,2436,4502.1],[2273,4518.6,2338,4521.1],
  [2357,4521.8,2409,4523.8],[2452,4525.6,2499,4527.4],[2671,4536.1,2728,4539.1],
  [2786,4541.2,2849,4544.5],[2875,4547.4,2937,4550.2],[2863,4522.6,2926,4525.7],
  [2973,4551.3,3029,4553.8],[2969,4527.9,3034,4530.4],[3071,4531.9,3101,4533.2],
  [3124,4534.2,3193,4537.3],[3122,4558.2,3196,4561.2]
 ]){
  // The facade itself remains an obstacle. No phantom collider in an
  // entrance or on the outside of a highway curve.
  const n=Math.ceil(Math.hypot(X-x,Z-z)/21);
  for(let i=0;i<n;i++){
   const p=f=>[x+(X-x)*f/n,z+(Z-z)*f/n],a=p(i),b=p(i+1),m=p(i+.5);
   if(![a,b,m].every(([u,v])=>!onRoad(u,v,.33)&&!wet(u,v,.33)&&!bin(u,v).buildings.some(o=>!o.southAccessory&&Math.abs(o.x-u)<o.w/2+.23&&Math.abs(o.z-v)<o.d/2+.23)))continue;
   collision(...a,...b,.304,2.096);put(...m,d=>lineGate(...a,...b,mode,d))
  }
 }
 const run=(x,z,X,Z,step,h,type='street')=>{
  const n=Math.max(1,Math.floor(Math.hypot(X-x,Z-z)/step));
  for(let j=0;j<n;j++){
   let q=(j+.42+.19*rnd())/n,u=x+(X-x)*q+.414*(rnd()-.5),v=z+(Z-z)*q+.462*(rnd()-.5);
   const H=h*(.862+.245*rnd()),r=H*(.307+.081*rnd()),a=rnd()*PI;
   if(!land(u,v,.638)||nearPost(u,v,1.8))continue;
   fixture(u,v,.129);
   const tint=['#c3d294','#b5d09b','#c6d196','#bdd591','#d6dfb1'][Math.floor(rnd()*5)];
   put(u,v,d=>{if(!d)livingTree(u,v,H,r,a,tint,type)})
  }
 };
 for(let row of [
  [1347,4492.1,1605,4498.1,8.47,7.6,'setback'],[1360,4474.6,1602,4479.9,10.16,5.8,'back'],
  [1679,4501.2,1848,4503.1,8.12,6.2,'back'],[1974,4505.7,2104,4511.3,8.8,7.44,'setback'],
  [2128,4512.2,2229,4516.1,7.75,6.8],[2273,4515.8,2407,4520.8,6.8,7.19],
  [2273,4498.7,2359,4502.1,9.11,5.2,'back'],[2395,4503.1,2462,4505.3,9.4,5.99,'setback'],
  [2464,4523.7,2508,4525.4,7.84,4.48,'setback'],[2504,4505.4,2518,4507.2,6,4.79],
  [2534.1,4090,2529.8,4492,8.17,7.46,'setback'],[2543,4126,2536.8,4493,10.27,6.54,'back'],
  [2535.64,4536,2534.17,4652,7.72,7.56,'back'],[2619.7,4508.6,2662,4510.72,6.5,9.56,'setback'],
  [2655,4532.2,2740,4536.7,7.56,7.5],[2782,4538.7,2942,4546.5,7.21,7.25],
  [2815,4521.2,2940,4527.28,7.04,6.83],[2968,4529.5,3038,4532.9,7.51,6.67],
  [2973,4549.2,3039,4552.41,7.43,8.37],[3074,4535.4,3111,4536.85,7.81,5.14],
  [3073,4553.4,3197,4558.55,6.32,7.34],[3130,4537,3197,4539.6,6.55,7.87],
  [3227.4,4115,3219.6,4532,7.35,6.44,'setback'],[3220,4564,3217,4755,7.6,6.04,'setback'],
  [3202.6,4564,3199,4754,7.45,6.77,'setback'],[3206.9,4472,3205.1,4533,6.92,5.8,'setback'],
  [3221.7,3599,3210.2,4052,8.01,6.2,'back'],[3239.7,3616,3226.8,4052,8.14,5.14,'setback'],
  [2623,4781,3202,4797.3,10.68,7.9,'back']
 ])run(...row);
 for(let row of [[2460,4522.1,2508,4524.1],[2518.84,4532,2517.9,4555],[2975,4548,3037,4551.1],[3065,4534.4,3107,4536.1],[3132,4556.6,3186,4558.9],[2499,4506.6,2515,4507.12]]){
  const [x,z,X,Z]=row,n=Math.floor(Math.hypot(X-x,Z-z)/2.98);
  for(let k=0;k<n;k++){
   const t=(k+.5)/n,u=x+(X-x)*t,v=z+(Z-z)*t,r=1.03+rnd()*.583,h=r*(.857+.34*rnd());
   if(!land(u,v,.68)||nearPost(u,v,.687))continue;
   put(u,v,d=>{if(!d)hedge(u,v,r,h,k)})
  }
 }
}
// The image and two rotated panoramas agree on a grassy bank under the
// willow. Do not continue the generic hardstand right up to the water.
function canalCorners(put){
 const rand=seeded(705773);
 const rows=[
  [3219.4,4539.9,3232.68,4539.9,3235.4,4460,3220.86,4460],
  [3218.58,4559.64,3232.54,4559.64,3230.37,4753,3214.11,4753],
  [3245.41,4560.41,3262.31,4561.25,3260.72,4728.02,3242.16,4727.02],
  [3246.1,4541.96,3261.48,4542.65,3262.22,4460.15,3248.13,4459.51],
  [2507.32,4525.8,2517.88,4526,2517.88,4529.22,2506.83,4528.97],
  [2499.4,4499.66,2517.88,4500.28,2517.88,4507.78,2499.4,4507.11],
  [2532.19,4530.25,2546.28,4530.66,2544.45,4638.66,2531.64,4638.65],
  [2533.42,4430.71,2547.77,4431.56,2547.32,4507.38,2532.65,4506.77]
 ];
 for(let [x,z,X,Z,U,V,u,v]of rows){
  const n=Math.ceil(Math.hypot(u-x,v-z)/57);
  for(let j=0;j<n;j++){
   const west=t=>[x+(u-x)*t/n,z+(v-z)*t/n],east=t=>[X+(U-X)*t/n,Z+(V-Z)*t/n];
   const path=[west(j),east(j),east(j+1),west(j+1)],m=west(j+.5);
   put(...m,d=>{if(!d)poly(path,.019,'#aab47d','grass',4.02)});
   for(let k=0;k<14;k++){
    const t=j+rand(),l=west(t),r=east(t),f=rand(),u0=l[0]+(r[0]-l[0])*f,v0=l[1]+(r[1]-l[1])*f;
    if(!land(u0,v0,.81)||nearPost(u0,v0,.26))continue;
    const h=.16+.34*rand(),w=1.04+1.03*rand(),a=rand()*PI;
    put(u0,v0,d=>{
     if(!d)return;
     for(let i=0;i<3;i++)face(u0,h*.479,v0,w,h,i===1?'#a5ab76':'#8f9a70','urbanLeaf',a+i*PI/3)
    })
   }
  }
 }
 for(let [x,z,h,r]of [[3227.38,4531.22,10.32,3.37],[3224.31,4577.26,9.01,3.24],[2538.66,4541.5,9.83,3.26]]){
  if(!land(x,z,.46))continue;
  fixture(x,z,.198);put(x,z,d=>{if(!d)willow({circle(){}},x,z,h,r)})
 }
 for(let [x,z,H,R]of [[3221.72,4571.41,6.5,2.3],[3230.22,4575.64,5.81,2.11],[3228.35,4600.36,6.44,2.06],[3249.98,4565.65,4.19,1.65],[3256.26,4566.62,4.28,1.95],[3248.64,4535.78,4.5,1.7],[2517.84,4528.37,4.85,2.25],[2505.5,4526.62,6.87,2.25],[2509.5,4504.5,5.79,2.42],[3038.13,4531.87,5.34,2.44],[3043.71,4530.4,5.11,2.39],[3199.42,4564.254,7.4,2.3],[3200.65,4535.65,6.11,2.37]]){
  if(!land(x,z,.31)||nearPost(x,z,1.11))continue;
  fixture(x,z,.135);
  put(x,z,d=>{if(!d)livingTree(x,z,H,R,.651,'#b0c381','setback')})
 }
 for(let [x,z,r,h] of [[2516.19,4528.43,1.8,1.49],[2519.05,4528.79,1.31,1.12],[2514.24,4527.26,1.63,1.76],[2506.73,4526.75,2.19,1.87],[2510.52,4526.58,1.71,1.3],[3044.51,4532.22,1.56,1.78],[3046.84,4531.04,1.51,1.45],[3040.42,4532.18,2.01,2.17],[3222.36,4536.69,1.87,1.69],[3226.06,4538.42,1.48,1.19],[3228.58,4566.61,1.23,1.28],[3199.56,4562.33,2.34,1.79],[3201.42,4565.54,1.5,1.41]]){
  if(!land(x,z,.21))continue;
  put(x,z,d=>{if(!d)hedge(x,z,r,h,.454)})
 }
 // Broad hard aprons and the two parallel front yards of the orange sheds.
 for(let [x,z,W,D,a]of [[1790,4472.09,117.4,19.46,.019],[1790.32,4435.94,13.32,67.9,.019],[2013.23,4478.92,40.36,12.9,.039],[2086,4471.47,71,25.81,.037],[2372.24,4520.83,31,10.43,.04],[2434.7,4537.08,30.7,34.75,.037],[2718,4510.95,54,12.88,.04]]){
  put(x,z,d=>{if(!d)plane(x,.0053,z,W,D,'#d2d0c2','laneSlab',7.44,a)})
 }
}
// A run of crossarms beyond the west edge of the narrow concrete apron.
// Each hanging span is parameterised by chainage, never across an open
// intersection. No extra pole in front of the photographed loading bay.
function serviceWires(put){
 for(const e of streets){
  if(e.k!==288||e.L<70)continue;
  const k=Math.floor((e.L-37)/41),step=(e.L-37)/k;
  let prev;
  for(let j=0;j<=k;j++){
   const point=e.point(18.6+j*step,(e.v>0?1:-1)*5.11),{x,z}=point;
   if(!land(x,z,.135)||nearPost(x,z,.477)){prev=undefined;continue}
   fixture(x,z,.112);
   put(x,z,d=>{
    if(!d){
     beam([x,.011,z],[x,8.366,z],.122,.078,'#aca396','fine',7);
     beam([x-.991,7.97,z],[x+.991,7.97,z],.044,.044,'#4e575c','fine',5);
    }else for(let y of [.22,.56,.89])post(x,z,y,.162,.127,'#ad433a','fine',7)
   });
   if(prev){
    const A=prev;
    put((x+A.x)/2,(z+A.z)/2,d=>{
     if(d)return;
     for(let sign of [-1,0,1]){
      const pos=t=>[x+(A.x-x)*t+.718*sign,8.03-4*t*(1-t)*.627,z+(A.z-z)*t];
      for(let n=0;n<5;n++)beam(pos(n/5),pos((n+1)/5),.0136,.0136,'#414242','fine',3)
     }
    })
   }
   prev=point
  }
 }
}
function staffParking(put){
 // Lay-bys visible alongside the industrial workshops. These are original
 // unmarked models, not vehicles identified from a plate or registration.
 const axis=streets.filter(e=>e.k===288);
 for(let [z,side,k]of [[3670,-1,2],[3685,1,0],[3691,-1,5],[4178,1,1],[4182,-1,6],[4202,1,4],[4436,1,2],[4452,-1,1],[4489,1,4],[4496,1,2],[4502,-1,0],[4507,1,5],[4514,-1,1],[4519,1,2]]){
  const e=axis.find(q=>z>=Math.min(q.a.z,q.b.z)&&z<=Math.max(q.a.z,q.b.z));
  if(!e)continue;
  const x=e.a.x+e.u*(z-e.a.z)/e.v+4.948*side;
  if([-2.45,0,2.45].some(j=>inside(x,z+j,1.022)||nearPost(x,z+j,.96)||wet(x,z+j,1.03)))continue;
  collision(x-.035,z-2.13,x+.035,z+2.13,1.74,1.61);
  put(x,z,d=>{if(!d)parked(x,z,(k%2?PI:0)+.019,k,undefined,false)})
 }
}
export function initSouthFringe(entry){
 const put=(x,z,fn)=>{const c=entry(x,z);(c.southFringe??=[]).push(fn)};
 for(const b of blocks){
  if(b.z<3560||b.z>4851||b.x<1170||b.x>3600)continue;
  const kind=facadeFit(b);
  if(kind){
   b.southShell=true;put(b.x,b.z,d=>factory(b,kind,d))
  }else if(tin.has(b.i))put(b.x,b.z,d=>sheet(b,d))
 }
 roadside(put);edges(put);corner(put);staffParking(put);canalCorners(put);serviceWires(put);belts(put)
}
export function* drawSouthFringe(tasks,detail){
 materials();
 for(let fn of tasks){fn(detail);yield}
}
