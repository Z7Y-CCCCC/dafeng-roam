// Surveyed public exteriors only: see research/east/additional/missing-shells.json.
// Photos are not bundled. Floor and trim dimensions are visual estimates in game metres.
// Permanent forms and lettering go into the far batch. Only fine grilles/metalwork
// arrive with the near layer; a business never changes identity on approach.
import {mats,material,canvas,box,plane,face,quad,beam,poly,grain} from './gfx.js';
import {nightPaint} from './urbanPaint.js';
import {PI,seeded} from './layout.js';
import roofs from './eastExtraRoofs.json';
const sites=new Map(roofs.map(([x,z],i)=>[x+','+z,i]));
const cold='#c3c7c8',ink='#23313a',steel='#667078',ivory='#ece9de';
function bankGlass(){
 if(mats.eaSash)return;
 const rand=seeded(33451);
 const img=canvas(720,512,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  for(const [t,c] of [[0,'#2c404e'],[.34,'#637f97'],[.62,'#949da3'],[.71,'#526774'],[1,'#22323c']])sky.addColorStop(t,c);
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<22;i++){
   let x=i*35,top=h*(.38+rand()*.3),lift=22+rand()*12;
   g.fillStyle='rgba(23,37,50,'+(.18+rand()*.21)+')';g.fillRect(x,top,lift,h-top);
   g.fillStyle='#d1d5d738';for(let y=top+10;y<h;y+=29)g.fillRect(x+5,y,lift*.49,9)
  }
  for(let i=0;i<4;i++){let x=i*w/4;g.fillStyle=i%2?'#61778327':'#2134442d';g.fillRect(x,0,w/4,h);g.fillStyle='#222e35';g.fillRect(x,0,7,h);g.fillStyle='#a2acaf';g.fillRect(x+6,0,2,h)}
  for(let y of [1,110,h-7]){g.fillStyle='#202833';g.fillRect(0,y,w,7);g.fillStyle='#98a4a9';g.fillRect(0,y+5,w,2)}
  grain(g,w,h,6,rand)
 });
 nightPaint(material('eaSash',img,{shadow:false}),.36,true)
}
function sign(id,name,sub,color,ratio,school=false){
 if(mats[id])return id;
 const W=1536,H=Math.round(W/ratio),img=canvas(W,H,(g,w,h)=>{
  if(!school&&id!=='eaRoof'){
   let a=g.createLinearGradient(0,0,0,h);
   a.addColorStop(0,'#e7ecf0');a.addColorStop(.36,'#fcfcf9');a.addColorStop(1,'#ced6da');
   g.fillStyle=a;g.fillRect(0,0,w,h);
   g.fillStyle='#929eab45';for(let i=0;i<=9;i++)g.fillRect(i*w/9,0,1,h)
  }
  g.textAlign='center';g.textBaseline='middle';
  g.shadowColor=school?'#291908':'#4352616b';g.shadowBlur=school?4:2;g.shadowOffsetY=school?5:1.8;
  const size=Math.min(h*(sub?.57:.76),w*.905/Array.from(name).length);
  const font=school?'KaiTi,STKaiti,SimSun,serif':'"Microsoft YaHei","PingFang SC",sans-serif';
  g.font='bold '+size+'px '+font;g.fillStyle=color;
  if(school){
   const gold=g.createLinearGradient(0,0,0,h);
   for(const [p,c] of [[0,'#b38235'],[.28,'#ffedac'],[.55,'#eec678'],[1,'#b37325']])gold.addColorStop(p,c);
   g.fillStyle=gold;
  }
  const chars=Array.from(name),step=Math.min(size*1.132,w*.93/chars.length);
  for(let j=0;j<chars.length;j++)g.fillText(chars[j],w/2+(j-(chars.length-1)/2)*step,h*(sub?.401:.52));
  if(sub){g.shadowColor='transparent';g.font='600 '+Math.floor(h*.185)+'px Arial';g.fillText(sub,w/2,h*.806,w*.88)}
 });
 nightPaint(material(id,img,{shadow:false,wrap:false,alphaTest:school||id==='eaRoof'?.26:0}),school?.44:.75);return id
}
// A local façade basis. +u is viewer's right, +v is the street. Even at a
// chamfer all its pieces share the same normal, including the metal cap.
function wall(x,z,a){
 const c=Math.cos(a),s=Math.sin(a);
 const at=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
 function F(u,y,v,w,h,C,M='fine',U=1,V=1){face(...at(u,y,v),w,h,C,M,a,U,V)}
 function B(u,y,v,w,h,d,C,M='fine'){
  const l=u-w/2,r=u+w/2,b=v-d/2,f=v+d/2,A=y-h/2,H=y+h/2;
  const one=at(l,A,f),two=at(r,A,f),three=at(r,H,f),four=at(l,H,f),five=at(l,A,b),six=at(r,A,b),seven=at(r,H,b),eight=at(l,H,b);
  quad([one,two,three,four],C,M);quad([six,five,eight,seven],C,M);quad([two,six,seven,three],C,M);
  quad([five,one,four,eight],C,M);quad([four,three,seven,eight],C,M);quad([five,six,two,one],C,M)
 }
 return {F,B}
}
function bank(b,detail,round){
 bankGlass();
 const {x,z,w,d,h}=b,west=x-w/2,east=x+w/2,north=z-d/2,south=z+d/2;
 const tile=round?'#c3c6c4':'#e3d6c3',trim=round?'#8e9aa1':'#8c6453',r=round?4.1:2.7;
 const pts=[[east,north],[east,south]];
 if(round){
  pts.push([west,south]);
  for(let j=0;j<=7;j++){let a=PI+j*PI/14;pts.push([west+r+r*Math.cos(a),north+r+r*Math.sin(a)])}
 }else pts.push([west+r,south],[west,south-r],[west,north]);
 if(!detail){
  poly(pts,h,'#9c9b90','fine');
  plane(x,.022,z,w+3,d+3,'#d3d0ca','plaza',4.8);
  const front=round?north:south,sgn=round?-1:1;
  plane(x,.024,front+sgn*4.2,w+1.2,8.4,'#d9d7d1','plaza',4.3);
  // The small rooftop setback and plant curb are below the parapet skyline.
  box(x+3,h+.22,z,Math.min(w*.41,11),.44,Math.min(d*.37,7),'#b6b3a9')
 }
 for(let i=0;i<pts.length;i++){
  const P=pts[i],Q=pts[(i+1)%pts.length],dx=Q[0]-P[0],dz=Q[1]-P[1],W=Math.hypot(dx,dz);
  // Outline runs clockwise in plan; reversing it here puts the face outward.
  const ang=Math.atan2(-dz,dx)+PI,{F,B}=wall((P[0]+Q[0])/2,(P[1]+Q[1])/2,ang);
  const front=round?i===pts.length-1:i===1,side=round?i===2:i===3;
  const active=front||side||(round?i>2:i===2),arc=W<5;
  const top=round?5.06:4.47,base=round?3.49:3.23;
  const bays=Math.max(1,Math.round(W/(round?3.7:3.28))),unit=W/bays;
  if(!detail){
   F(0,h/2-.017,0,W+.008,h+.065,tile,'solid');
   B(0,.19,.052,W+.013,.38,.13,steel);
   B(0,h-.22,.022,W+.061,.43,.21,ivory);
   B(0,h-.44,.095,W+.05,.074,.27,trim);
   if(side&&!round){
    const roof=sign('eaRoof','大丰农商银行','D F R C B','#173a79',5.6);
    F(0,h+1.19,-.22,11.53,2.05,'#fff',roof);
    for(let j=-3;j<=3;j++){
     const u=j*1.62;
     B(u,h+1.09,-.411,.076,2.28,.078,steel);
     for(const y of [h+.402,h+1.35])B(u,y,-.41,1.639,.052,.047,steel)
    }
   }
   if(!active){F(0,h*.61,.024,W-.53,h*.42,'#c3ced0','eaSash',bays,1);continue}
   if(round){
    F(0,(top+h-.5)/2,.055,W+.012,h-.5-top,'#c8d0d2','eaSash',Math.max(1,bays),1);
    B(0,h-1.03,.091,W+.03,.082,.18,'#576970')
   }
   for(let j=0;j<bays;j++){
    const u=(j+.5)*unit-W/2,door=front&&j===Math.floor(bays/2);
    F(u,base*.5+.073,.061,unit-(arc?.024:.21),base-.19,door?'#b6d0d5':'#89969b','eaSash');
    if(!round){
     F(u,(top+h)/2-.13,.041,unit*.86,h-top-.97,ivory,'eaSash');
     B(u,top+.37,.032,unit-.1,.69,.26,trim)
    }
    if(!arc)B(u-unit/2+.1,(h-.41)/2,.127,round?.19:.33,h-.41,.29,round?cold:tile);
    if(door){
     B(u,base*.5,.146,.075,base,.138,ink);
     for(const a of [-1,1])B(u+a*.163,1.38,.259,.047,.797,.062,cold)
    }
   }
   B(0,(base+top)/2,.181,W+.072,top-base,.445,round&&side?'#416189':'#e7e8e6','solid');
   B(0,base-.157,.159,W+.075,.31,.418,'#351f25');
   B(0,base-.149,.374,W+.023,.038,.028,'#d15240','glow');
   if(front||side&&!round){
    const board=round?sign('eaTaicang','江苏太仓农村商业银行','JIANGSU TAICANG RURAL COMMERCIAL BANK','#172d4a',12.7):
      sign('eaDafeng','大丰农商银行','DFRCB','#193b76',9);
    const width=round?18.94:10.82;
    F(0,(base+top)/2,.413,Math.min(W-.24,width),top-base-.024,'#fff',board);
    if(round){
     F(-13.158,(base+top)/2,.418,6.4,top-base-.03,'#4a6ca7');
     const atm=sign('eaSelf','24小时自助银行','','#274575',6.5);
     F(-13.158,(base+top)/2,.429,5.96,1.072,'#e6ecf1',atm)
    }
   }
  }else if(active&&!arc){
   for(let j=0;j<bays;j++){
    let u=(j+.5)*unit-W/2;
    B(u,2.31,.153,unit-.18,.055,.148,steel);
    B(u,.168,.177,unit-.03,.145,.483,'#c9c6ba');
    B(u-unit/2+.12,top+(h-top)/2,.17,.064,h-top-.19,.093,round?'#e5e7df':'#a38e7a')
   }
   B(0,top+.065,.215,W+.06,.091,.514,ivory);
   B(0,base-.343,.244,W-.057,.034,.159,'#e6cfa5')
  }
 }
}
function gate(b,detail){
 bankGlass();
 const {x,z,w,d,h}=b,{F,B}=wall(x,z-d/2,PI),red='#8a4234',oxide='#722f26',stone='#bdb6a7';
 const open=11.4,m=.52;
 if(!detail){
  plane(x,.022,z-3.6,w+1.5,10.25,'#e1ded4','plaza',4.68);
  // The cited December 2022 view shows a closed folding gate. This is
  // the exterior primary school, not the enterable Yifu campus.
  B(0,5.665,-d/2,w,2.39,d,red,'solid');
  B(0,6.746,-d/2,w+.11,.13,d+.16,'#cbbeb1');
  B(0,4.429,-d/2,w-.08,.129,d+.22,'#e6dfcf');
  for(const s of [-1,1]){
   const bw=(w-open)/2+s*m,mid=s*(w/2-bw/2);
   B(mid,2.27,-d/2,bw,4.55,d,red,'solid');
   B(mid,.388,-d/2,bw+.11,.776,d+.11,stone);
   B(mid-s*(bw/2-.183),2.63,.049,.363,3.75,.131,'#dbd7ca');
   if(s>0)B(mid,2.39,.006,bw-.98,2.24,.108,oxide);else B(-8.754,3.62,-.17,5.26,7.24,.542,red,'solid')
  }
  F(0,5.64,.091,9.9,1.19,'#fff',sign('eaPrimary','盐城市大丰区第一小学','',ivory,8.28,true));
  F(8.23,2.11,.092,4.08,2.14,'#a4b4bf','eaSash');
  B(8.23,3.603,.071,4.34,1.51,.157,'#282e32');
  // Repeated silver lozenges are through geometry, not a solid painted wall.
  const N=20,U=(open+.02)/N;
  for(let i=0;i<N;i++){
   let u=-open/2-m+i*U;
   for(const a of [-1,1])beam([x-u,.152,z+.57*a],[x-u-U,1.546,z+.57*a],.039,.039,'#696f70','fine',4);
   beam([x-u,1.558,z-.54],[x-u-U,.151,z-.54],.039,.039,'#b1b3af','fine',4);
   box(x-u,.877,z-.57,.051,1.582,.064,ink,'fine')
  }
  for(const y of [.213,1.433])box(x+m,y,z-.572,open,.066,.086,'#7b8586','fine');
  for(let j=0;j<42;j++)B(-8.41+(j%7)*.343,4.931+Math.floor(j/7)*.304,.143,.135,.131,.098,'#dfd7c6')
 }else{
  for(let j=0;j<12;j++)B(0,4.62+j*.168,.01,w-.15,.008,.014,'#673328');
  for(let s of [-1,1])for(let j=0;j<18;j++){
   const bw=(w-open)/2+s*m;
   B(s*(w/2-bw/2),.89+j*.2,.011,bw-.15,.017,.025,'#643128')
  }
  for(let j=0;j<4;j++)B(6.649+j*1.054,2.11,.14,.056,2.13,.067,ivory);
  for(const j of [-1,1])B(j*9.99,5.64,.063,.061,2.03,.082,'#a76a56')
 }
}
export function eastAddition(b,detail){
 const i=sites.get(b.x+','+b.z);
 if(i===undefined)return false;
 if(i===2)gate(b,detail);else bank(b,detail,i===0);
 return true
}


