// West neighbourhood elevations, traced from the public street directions in
// research/east/schoolCorridors.json. Shells keep district.json's exact plan;
// this module draws no text, generic business labels, POIs or collision volumes.
import {mats,canvas,material,grain,box,plane,quad,face,beam,post,shade} from './gfx.js';
import {atlas,nightPaint,labelFace} from './urbanPaint.js';
import {PI,seeded} from './layout.js';
const pearl='#e5e3d9',dark='#343d40',gray='#898987',zinc='#615d57',bronze='#8b684f';
const profiles=new Map();
const use=(style,side,roofs)=>roofs.forEach(([x,z])=>profiles.set(x*10000+z,{style,side}));
use('book','W',[[249,-41],[251,-63],[252,-112]]);
use('rui','S',[[278,-26],[361,-25],[451,-25]]);
use('garden','N',[[294,482],[442,489]]);
use('tong','N',[[1800,-885],[1861,-880]]);
use('office','W',[[2067,110]]);
use('life','W',[[2048,184]]);
use('telecom','E',[[1910,106]]);
use('transport','N',[[1821,92]]);
use('grid','S',[[1939,-29]]);
use('tax','E',[[1934,-306]]);
use('peace','S',[[774,-56]]);
use('band','N',[[1250,73]]);
export function paint(){
 if(mats.wfSash)return;
 const r=seeded(861207);
 // A shaded, green-grey enamel roof, narrow interlocking slates and a
 // lighter edge of wear. Same local tile scale on both opposite slopes.
 material('wfSlate',canvas(384,256,(g,w,h)=>{
  g.fillStyle='#434444';g.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=-1;i<8;i++){
   const x=i*48+24*(j%2),y=j*32;
   g.fillStyle=['#535451','#5a5854','#4c4b49','#565655'][~~(r()*4)];g.fillRect(x+.5,y+.8,47,30.8);
   g.fillStyle='#dcd9ce27';g.fillRect(x,y+29.6,48,1);g.fillStyle='#20282a6e';g.fillRect(x,y+30.5,48,1.5)
  }grain(g,w,h,13,r)
 }));
 material('wfStone',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#bbbcb9';g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   const l=220+~~(r()*13);g.fillStyle='rgb('+l+','+(l-1)+','+(l-4)+')';g.fillRect(i*64+.8,j*64+.8,62.5,62.5);
   g.fillStyle='#ffffff6a';g.fillRect(i*64+.8,j*64+.8,63,1.31)
  }
  for(let i=0;i<140;i++){g.fillStyle='#3e3a3409';g.fillRect(r()*w,r()*h,2+r()*4,6+r()*45)}
  grain(g,w,h,7,r)
 }));
 nightPaint(atlas('wfSash',[4,3,248,240],Array.from({length:12},(_,i)=>i),(g,w,h,i)=>{
  const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const stripe=(x,y,W,H,C)=>{const a=g.createLinearGradient(x,y,x+W,y);a.addColorStop(0,'#272d3194');a.addColorStop(.21,C);a.addColorStop(.8,C);a.addColorStop(1,'#101e2b6a');rect(x,y,W,H,a)};
  const type=i<4?'grille':i<8?'balcony':'office',light=i===4||i===6||i===9;
  const rim=type==='office'?'#98a5a4':i===2?'#858481':'#e6e5d9',bar=type==='office'?2.2:4;
  rect(0,0,w,h,'#6f7473');rect(4,5,w-8,h-9,rim);
  let n=type==='balcony'?5:type==='grille'?3:4;
  for(let k=0;k<n;k++){
   const W=(w-12)/n-bar,x=7+k*(W+bar);
   const a=g.createLinearGradient(0,5,0,h);
   const colors=type==='office'?['#8eb7c6','#749da9','#567a85']:
    light?['#8c999c','#717e80','#495050']:['#6d7e85','#4b5e64','#313d43'];
   a.addColorStop(0,colors[0]);a.addColorStop(.47,colors[1]);a.addColorStop(1,colors[2]);rect(x,8,W,h-16,a);
   if(type!=='office'&&r()<.72){
    const y=37+r()*52,c=['#d5cbb191','#d6d0c8a5','#f1eee66a','#98745a66'][~~(4*r())],l=r()*W*.51+W*.33;
    stripe(x,y,l,h-y-8,c);
    for(let u=1;u<l;u+=5+r()*4)rect(x+u,y,2,h-y-8,'#30353327')
   }
   if(type==='office'){
    for(let l=0;l<5;l++){
     const y=76+r()*34,X=x+l*W/5;rect(X,y,W/5+.51,h-y-9,'#1c3e503c');
     for(let b=0;b<6;b++)rect(X+2,y+b*23+4,5,6,'#c3d4c520')
    }
    rect(x+5,8,1.7,h-16,'#f5fbff33')
   }
  }
  if(type!=='office'){rect(2,53,w-4,3,'#36383685');rect(4,56,w-8,4,rim)}
  if(type==='grille'&&i!==1){
   for(let x=6;x<w;x+=13.5){rect(x,7,3,h-14,'#22262599');rect(x+.2,7,1.15,h-14,'#b7bcb3')}
   for(let y=9;y<h;y+=58){rect(5,y,w-10,3,'#302e2f7b');rect(6,y-1,w-12,1.4,'#bec0b9')}
  }
  if(type==='balcony'){
   if(i===4||i===6){rect(0,120,w,2,'#272c287f');for(let k=0;k<3;k++){
    let x=26+k*58+r()*16,c=['#bb7a71','#d1b79f','#c2c4bd','#637884'][~~(r()*4)];
    rect(x,121,25,35+29*r(),c);rect(x-6,123,37,11,c)
   }}
   rect(0,165,w,68,'#2e312f59');
   for(let x=3;x<w;x+=13.4)stripe(x,167,7,67,'#e5e1d2');
   rect(0,160,w,8,'#e9e7df');rect(0,168,w,2,'#3e3f3e');rect(0,h-10,w,6,'#d1d2cc')
  }
  const vignette=g.createLinearGradient(0,0,0,h);vignette.addColorStop(0,'#11191d7d');vignette.addColorStop(.12,'#2b33340c');vignette.addColorStop(.86,'#1d253111');vignette.addColorStop(1,'#27241e54');rect(0,0,w,h,vignette);grain(g,w,h,5,r)
 }),.4,true);
 material('wfAC',canvas(144,100,(g,w,h)=>{
  g.fillStyle='#bbbcb2';g.fillRect(0,0,w,h);g.fillStyle='#e1dfd7';g.fillRect(0,0,w,4);
  for(let t=0;t<5;t++){g.fillStyle='#4548446a';g.fillRect(104+t*4,15,2,69)}
  for(let i=43;i>3;i--) {
   g.beginPath();g.arc(50,51,i,0,PI*2);g.fillStyle=i%3?'#606661':'#b1b5af';g.fill()
  }
  g.translate(50,51);for(let i=0;i<7;i++){g.rotate(PI*2/7);g.fillStyle='#25363959';g.beginPath();g.ellipse(21,4,19,4,.36,0,PI*2);g.fill()}
  g.fillStyle='#c9bfb3';g.fillRect(-8,-6,15,12)
 }),{shadow:false});
 // Amber arched windows with a carved keystone and a dark deep reveal.
 nightPaint(material('wfArch',canvas(248,454,(g,w,h)=>{
  g.fillStyle='#ede7d8';g.fillRect(0,0,w,h);
  for(let [t,c]of [[2,'#9b8568'],[5,'#dfcfb4'],[10,'#f7efe1'],[17,'#756651'],[20,'#cbad6b']]){
   g.fillStyle=c;g.beginPath();g.moveTo(t,h);g.lineTo(t,129);g.arc(124,129,124-t,PI,2*PI);g.lineTo(248-t,h);g.fill()
  }
  g.save();g.clip();let a=g.createLinearGradient(0,14,0,452);
  a.addColorStop(0,'#c1a065');a.addColorStop(.48,'#dab86b');a.addColorStop(1,'#876834');g.fillStyle=a;g.fillRect(17,14,214,435);
  for(let i=0;i<6;i++){g.fillStyle='#ffe3b585';g.fillRect(20+i*41.5,15,2.7,445)}
  for(let i=0;i<8;i++){g.fillStyle='#85603a70';g.fillRect(20,128+i*45,210,1.5)}
  g.restore();grain(g,w,h,7,r)
 })),.3);
 // Stationery and bookshop interiors only at the three identified bays.
 // Glazed 3D shopfront trim overlays original, deliberately unreadable stock.
 nightPaint(atlas('wfPaper',[3,1,512,256],[0,1,2],(g,w,h,id)=>{
  const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
  const grad=(x,X,...v)=>{const a=g.createLinearGradient(0,x,0,X);v.forEach((c,i)=>a.addColorStop(i/(v.length-1),c));return a};
  rect(0,0,w,h,grad(0,h,'#393e3c','#655c4d','#a69073','#635a48'));
  for(let k=0;k<3;k++)rect(32+k*170,22+4*(k%2),102,3.6,'#fff2cf');
  for(const [l,p]of [[18,164],[335,160]]){
   rect(l,46,p,177,'#393e38');
   for(let j=0;j<5;j++){
    const bottom=78+j*34;
    for(let x=l+5;x<l+p-5;){
     const W=3+~~(8*r()),H=14+~~(16*r()),t=bottom-H;
     const c=['#c7a96c','#d7d1b8','#c5c0a0','#aa4d3e','#6c858d','#809c8e','#9c8d70','#c66855','#c6c5bd','#58738f'][~~(r()*10)];
     rect(x,t,W-.5,H,c);rect(x,t+3,W-.7,1.6,'#ebdecbab');rect(x,bottom-4,W-.7,.83,'#594e44b9');x+=W+.873
    }
    rect(l,bottom,p,3.75,'#ceb98e');rect(l,bottom+3,p,1.5,'#201e1b')
   }
  }
  for(let j=0;j<3;j++){
   let x=191+j*46;rect(x,75,43,107,'#5b4e3f');rect(x+3,84,37,47,'#756c57');
   for(let k=0;k<2;k++)rect(x+6,90+18*k,28,14,'#d3bba28f')
  }
  for(let x of [14,348]){
   rect(x,193,157,35,'#9b8d74');
   for(let k=0;k<5;k++){
    let X=x+k*30+5,top=162+~~(16*r());
    rect(X,top,26,194-top,['#b59b6a','#cec4a9','#984540','#78978f','#c3bbb2'][(id+k)%5]);rect(X+4,top+3,17,3,'#eee1c5c7')
   }
  }
  rect(0,0,w,h,grad(0,h,'#647b899c','#5a727f66','#58676052','#1e232859'));
  for(let i=0;i<5;i++){
   const x=r()*w,top=r()*89;
   for(let j=0;j<17;j++){g.fillStyle='#1a2c2a15';g.beginPath();g.ellipse(x+(r()-.5)*87,top+(r()-.5)*58,12+r()*21,5+r()*17,r(),0,2*PI);g.fill()}
  }
  for(let i=0;i<=6;i++){let x=i*w/6;rect(x-2.5,0,5,h,'#383a38');rect(x+.94,0,1.51,h,'#bcbbb0')}
  for(let y of [0,44,246]){rect(0,y,w,6,'#333733');rect(0,y,w,1.3,'#a29a88')}
  for(const k of [-1,1]){rect(w/2+7*k,122,3.1,47,'#322c24');rect(w/2+7*k,122,1.39,47,'#e4cd9c')}
  rect(0,209,w,2.51,'#cab4848e');grain(g,w,h,7,r)
 }),.77);
}
function front(b,side){
 const {x,z,w,d}=b,horiz=side==='N'||side==='S',nx=side==='E'?1:side==='W'?-1:0,nz=side==='S'?1:side==='N'?-1:0;
 const a=Math.atan2(nx,nz),W=horiz?w:d,D=horiz?d:w;
 // u always increases along map +x or +z, exactly like the sign binder.
 const p=(u,y,v)=>[x+(horiz?u:nx*(D/2+v)),y,z+(horiz?nz*(D/2+v):u)];
 const B=(u,y,v,l,H,e,c,m='fine',tile=0)=>box(...p(u,y,v),horiz?l:e,H,horiz?e:l,c,m,tile);
 const F=(u,y,v,l,H,c,m='fine',U=1,V=1)=>face(...p(u,y,v),l,H,c,m,a,U,V);
 const A=(k,u,y,v,l,H,c='#fff')=>labelFace('wfSash',k,...p(u,y,v),l,H,a,c);
 return {W,D,a,p,B,F,A,side}
}
function back(b,side,h,color,apart=true){
 const {W,F}=front(b,side),n=Math.max(1,Math.round(W/(apart?3.8:4.45))),layers=Math.max(1,Math.round(h/(apart?3.1:3.84)));
 F(0,h*.5-.02,.003,W,h+.064,color,apart?'tenement0':'tenement2',n/6,layers/6)
}
function sill(P,u,y,w,h,v=0){
 P.B(u,y-h*.5-.034,v+.119,w+.123,.091,.296,'#d8d5c9')
}
function ac(P,u,y,v=.25){
 P.B(u,y,v,.873,.608,.395,'#babbb2');P.F(u,y,v+.204,.861,.584,'#fff','wfAC');P.B(u,y-.325,v,.964,.046,.457,gray)
}
function shops(b,P,detail,k,low=false){
 const {W,A,B,F,p}=P;
 const paper=P.side==='W'&&(b.x===249||b.x===278);
 const n=paper?(b.x===249?1:2):Math.max(1,Math.round(W/(low?5.91:7.15))),w=W/n;
 for(let i=0;i<n;i++){
  const u=(i+.5)*w-W/2;
  if(!detail){
   if(paper)labelFace('wfPaper',b.x===249?0:i+1,...p(u,1.524,.049),w-.077,2.717,P.a);
   else labelFace('shoprow',(k+7*i)%56,...p(u,1.497,.043),w-.02,2.83,P.a);
   B(u,3.512,.023,w-.016,1.135,.084,['#635d54','#7e8077','#4d5657','#54473f'][(k+i)%4]);
   F(u,2.81,.064,w-.073,.117,'#342e2a')
  }else{
   for(const s of [-1,1])B(u+s*(w/2-.079),1.478,.092,.168,2.938,.196,'#b4aca0');
   B(u,2.878,.238,w-.085,.093,.54,dark);B(u,2.809,.496,w-.168,.054,.068,'#baaea0');
   B(u,.109,.189,w-.054,.184,.4,'#aea89d');B(u,.199,.288,w-.133,.028,.22,'#d2cfc3');
   if(i%3===0){B(u+.43,1.246,.096,.045,2.45,.084,'#535858');B(u+.514,1.129,.126,.039,.418,.062,'#ddcfb1')}
   if(paper){
    for(const s of [-1,1]){B(u+s*w*.1667,1.502,.074,.071,2.647,.072,'#717370');B(u+s*.115,1.32,.123,.035,.499,.096,'#d1c4a3')}
    B(u,2.703,.183,w-.143,.067,.366,'#373735');
    B(u,2.675,.256,w-.393,.022,.043,'#fdedcf','litDecor')
   }
  }
 }
 if(!detail)B(0,4.165,.169,W+.086,.214,.557,pearl,'solid')
}
function roof(b,P,h,detail,dormers=true){
 const {W,D,p,B,A}=P,ratio=Math.min(2.97,D*.222),slope=Math.min(3.4,D*.41),t=W*.5+.21;
 const q=(a,b,c,d)=>quad([a,b,c,d],'#cfcac2','wfSlate',[0,0,W/3.57,0,W/3.57,slope/2.77,0,slope/2.77],[0,1,0]);
 if(!detail){
  // Use a thin masonry drip edge and hip on each of the paired roof fronts.
  for(let s=0;s<2;s++){
   const e=s?-D-.28:.28,r=s?-D+slope:-slope;
   let a=p(-t,h,e),b=p(t,h,e),c=p(t-.18,h+ratio,r),d=p(-t+.18,h+ratio,r);
   const cross=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]);
   if(cross>0)q(a,b,c,d);else q(b,a,d,c);
   B(0,h-.049,e,W+.37,.19,.264,'#dcdacd','solid')
  }
  B(0,h+ratio-.074,-D/2,W,.15,D-2*slope+.12,'#5b5c59','solid');
  for(let s of [-1,1]){
   const a=s*(W/2+.014);
   quad([p(a,h-.02,.155),p(a,h-.02,-D-.155),p(a,h+ratio,-D+slope),p(a,h+ratio,-slope)],'#696662','two')
  }
 }
 if(!dormers||!detail)return;
 const n=Math.max(1,Math.round(W/4.17));
 for(let i=0;i<n;i++){
  const u=(i+.5)*W/n-W*.5;
  B(u,h+.671,-.945,.985,.766,.94,pearl);A(2,u,h+.692,-.461,.73,.581);
  for(let s of [-1,1])quad([p(u+s*.692,h+1.047,-.336),p(u,h+1.438,-.336),p(u,h+1.438,-1.66),p(u+s*.692,h+1.047,-1.66)],'#cec8b9','two');
  quad([p(u-.567,h+1.052,-.432),p(u+.567,h+1.052,-.432),p(u,h+1.397,-.432)],'#eeeae1','two',[0,0,1,0,.5,1])
 }
}
function terraces(b,style,P,detail){
 const {B,F,A,W,p}=P,garden=style==='garden',book=style==='book',tong=style==='tong',rui=style==='rui';
 const levels=book?2:garden?10:tong?5:4,H=book?3.406:garden?2.943:tong?2.956:3.034,h=4.267+levels*H;
 const n=Math.max(1,Math.round(W/(book?5.66:garden?3.813:tong?3.57:4.4))),w=W/n;
 const paint=book?'#e7e1d6':garden?'#e1c8a0':tong?'#dddbca':'#a76251';
 if(!detail){
  core(b,h,paint,P,true);
  if(rui)F(0,h-1.837,.02,W,3.64,'#e4dcc8');
  if(tong){F(0,4.536,.049,W,.52,'#616468');F(0,h-1.508,.02,W,3.017,'#eeeae1')}
 }
 if(book||garden||tong||b.x===361)shops(b,P,detail,b.i,book);
 else if(!detail)F(0,2.048,.031,W,4.143,'#b6ab91','tenement0',Math.max(1,Math.round(W/3.5))/6,1/6);
 if(rui&&b.x===278){
  const west=front(b,'W');
  shops(b,west,detail,b.i,true);
  if(!detail){
   west.F(0,7.67,.015,west.W,6.855,'#e6deca');
   for(let k=0;k<3;k++)for(let i=0;i<2;i++){
    const x=(k-1)*(west.W/3),y=5.93+3.367*i;
    west.A(4+(i*3+k)%4,x,y,.044,west.W/3-.381,2.795);
    west.B(x,y-1.359,.103,west.W/3-.04,.143,.324,'#e5ddcc')
   }
   west.B(0,11.104,.126,west.W+.059,.224,.502,'#e7dfd1')
  }
 }
 for(let j=0;j<n;j++){
  const u=(j+.5)*w-W/2,bay=book||rui&&j%3!==1,salt=(b.i*19+j*11)%16;
  if(!detail&&(j===0||j===n-1||j%(garden?4:3)===0))B(u-w*.5+.159,(h+4.232)*.5,.12,.33,h-4.232,.332,garden?'#b39b7f':pearl);
  for(let layer=0;layer<levels;layer++){
   const y=4.273+(layer+.5)*H,t=(salt+layer*23)%16;
   const balcony=bay||garden&&j%5===3,deep=book?.242:garden?.213:rui?.306:.047;
   const width=w*(book?.923:balcony?.794:tong?.473:garden?.594:.632),height=H*(book?.828:balcony?.726:tong?.53:.611);
   const v=balcony?deep:.055;
   if(!detail){
    if(balcony){B(u,y,.066,width+.173,height+.211,.211,book?'#dbd7cd':garden?'#b29b7b':'#dfd9cb')}
    A((balcony?4:0)+t%4,u,y,v+.027,width,height);
   }else{
    if(balcony||(!garden&&j%2===0))sill(P,u,y,width,height,v-.02);
    if(!book&&t%5===0&&!balcony)ac(P,u+.43*w,y-.672,.25);
    if(garden&&balcony){B(u,y-height*.5+.577,.366,width,.042,.048,'#3a3630');B(u,y-height*.5+.121,.359,width,.042,.051,bronze)}
   }
  }
  if(detail&&j%4===0)B(u-w*.43,(4.307+h)/2,.301,.096,h-4.307,.094,'#bcb4a5');
 }
 if(book||rui)roof(b,P,h,detail,true);
 if(!detail&&garden){
  B(0,h+.127,-P.D*.5,W+.871,.308,P.D+.685,'#b3a081','solid');
  for(let j=-1;j<=1;j++){
   const u=j*W*.324,l=Math.min(W*.239,14.67);
   B(u,h+1.253,-P.D*.486,l,2.591,P.D*.839,'#dbc6a1','solid');B(u,h+2.614,-P.D*.486,l+.667,.244,P.D*.89,'#c2ac8c');
   for(let a of [-1,0,1])A(1,u+a*l*.301,h+1.4,-P.D*.066+.064,1.52,1.71)
  }
 }
 if(detail&&tong)for(let j=0;j<n;j+=3){
  const u=(j+.5)*w-W/2;
  B(u,h+.419,-1.881,1.542,.955,.447,'#4b5962');B(u,h+1.015,-1.877,1.782,.3,.339,'#bfc6c3')
 }
}
function core(b,h,color,P,apart=false){
 box(b.x,h*.5-.027,b.z,b.w,h+.054,b.d,color,'solid');
 for(let face of ['N','E','S','W'])if(face!==P.side)back(b,face,h,color,apart);
 plane(b.x,.005,b.z,b.w+5.911,b.d+5.911,'#d4d0c6','walk',4.8);
 plane(b.x,h+.018,b.z,b.w,b.d,'#b9b4ac','slate',5.1)
}
// Curved ribbons of office glass. The base remains on the surveyed footprint;
// projected bays and parapets are ornament (they do not move a doorway).
function ribbon(P,u,y,v,w,h,bow,c,m,tile=1,n=16){
 const {p,side}=P,flip=side==='N'||side==='E',vertical=m==='wfStone'?h/4.3:1;
 const at=(j,t)=>{const f=j/n;return p(u+w*(f-.5),t,v+bow*4*f*(1-f))};
 for(let j=0;j<n;j++){
  const a=flip?j+1:j,b=flip?j:j+1,A=y-h/2,B=y+h/2;
  quad([at(a,A),at(b,A),at(b,B),at(a,B)],c,m,[j*tile/n,0,(j+1)*tile/n,0,(j+1)*tile/n,vertical,j*tile/n,vertical])
 }
}
function glassBand(P,u,y,v,w,h,k=0,c='#f2f7f6'){
 const N=Math.max(1,Math.round(w/4.387)),L=w/N;
 for(let j=0;j<N;j++)P.A(8+((j+k)%4),u-w/2+(j+.5)*L,y,v,L-.028,h,c)
}
function portal(P,u,w,h=3.04,v=.066){
 const {B,F}=P;
 B(u,h/2,v,w,h,.102,'#485253','solid');
 F(u,h/2+.015,v+.06,w-.198,h-.16,'#a0b2b8','screenGlass',Math.max(1,Math.round(w/5.71)),1);
 for(let s of [-1,1]){
  B(u+s*w*.484,h/2,v+.105,.13,h,.153,gray);B(u+s*.139,h*.419,v+.187,.049,.762,.08,'#d0ba94')
 }
 B(u,h*.793,v+.131,w-.098,.093,.115,gray);
 B(u,.093,v+.083,w+.23,.167,.34,'#a7a397')
}
function cladding(P,u,y,v,w,h,c='#fff'){
 P.F(u,y,v,w,h,c,'wfStone',w/4.71,h/4.71)
}
function cityOffice(b,P,detail,isLife){
 const {W,D,B,A,F,p}=P,h=isLife?22.114:25.135;
 // Life has a convex silver front. Opposite the traffic office, the
 // historical continuous band windows bow inward, not out towards the road.
 const bow=isLife?1.152:-1.154,base=isLife?.092:1.234;
 const film=isLife?'#d6f0eb':'#e0eff7',c=isLife?'#e6e5e1':'#e7e1d8';
 if(!detail){
  core(b,h,c,P);
  const height=isLife?6.147:4.695,layers=isLife?4:5,H=(h-height-(isLife?0:3.07))/layers;
  B(0,height*.5,.053,W-.37,height,.162,'#5b5954','solid');
  F(0,height*.5,.143,W-.587,height-.273,'#aabdc2','screenGlass',Math.round(W/5.76),2);
  for(let j=0;j<layers;j++){
   const y=height+(j+.5)*H;
   ribbon(P,0,y,base,W,H+.006,bow,'#f4f4f3','wfStone',W/4.3);
   ribbon(P,0,y+.084,base+.036,W-.233,H*.492,bow,film,'screenGlass',Math.round(W/5.67));
   ribbon(P,0,y-H*.499+.104,base+.069,W,.124,bow,'#a6b1ad','fine')
  }
  for(const s of [-1,1])B(s*(W*.5-.068),h*.5,base*.47,.175,h,base+.143,'#c9c9c3');
  if(isLife){
   const t=-W/2+1.236;
   B(t,h*.52,-.012,2.812,h*1.04,.391,'#d5d2c8','wfStone',4.16);
   B(t,h+1.586,-2.16,2.812,1.486,4.666,'#dae0dd','solid');
   for(let y of [5.54,13.32,21.14])B(t,y,.245,2.845,.187,.198,'#7a949d');
   B(1,h+1.343,.56,21.516,2.869,1.17,'#cacdca','solid');B(1,h+.086,.644,21.723,.21,1.535,'#278586');
   for(let s of [-1,1])for(let i=1;i<4;i++)B(s*(i*4.895+.28),3.057,.371,.456,6.147,.824,'#bebbb0','solid');
  }else{
   ribbon(P,0,h-1.47,base,W,3.237,bow,'#fff','wfStone',W/4.3);
   for(let i=0;i<10;i++){
    const u=(i+.5)*W/10-W/2,v=base+bow*(1-4*u*u/(W*W));
    A(9+i%3,u,h-1.547,v+.208,2.444,1.997,'#e9eeed')
   }
   for(let j=0;j<8;j++)B(1.8+(j-3.5)*2.132,h+1.457,-.472,.17,3.176,1.627,'#737873');
   B(1.8,26.425,-.173,16.7,2.76,.77,'#bdbdb4','solid');
   B(0,height+.109,.637,W+.209,.431,1.738,'#cecfc8','solid')
  }
  portal(P,0,isLife?6.1:7.12,3.51,.138)
 }else{
  for(let j=0;j<Math.ceil(W/4.14);j++){
   const u=(j+.5)*W/Math.ceil(W/4.14)-W/2;
   if(Math.abs(u)>3.58)B(u,isLife?2.758:2.21,.23,.081,isLife?5.43:4.333,.153,'#adaea7')
  }
  if(isLife)for(let i=0;i<5;i++){
   const x=1+(i-2)*4.516;B(x,h+.084,1.407,.37,.143,.316,'#6a6d67');B(x,h+.135,1.565,.354,.058,.107,'#fff0d9','litWall')
  }
 }
}
function supply(b,P,detail){
 const {W,D,B,F,A}=P,w=W*.675,u=(W-w)/2,h=16.696;
 if(!detail){
  core(b,h,'#daaf9c',P);
  // The partly obscured wing to the north is grey, not a continuation
  // of the pink tiled facade. Only the bank and KTV have identified signage.
  cladding(P,(w-W)*.5-u,h/2,.014,W-w,h,'#c8c8c3');
  cladding(P,u,h*.5,.021,w,h,'#eec5b1');
  for(let i=0;i<3;i++){
   const y=6.178+i*3.862;
   glassBand(P,u,y,.051,w-.886,1.798,3*i,'#d8ebe7');
   glassBand(P,-w*.5,y,.053,W-w-1.023,1.763,i,'#d2dcdc')
  }
  B(9.4,18.642,-D*.355,61.181,3.96,D*.71,'#dfb9a7','wfStone',4.1);
  glassBand(P,9.4,18.588,.031,59.842,1.703,0,'#d4f2eb');
  B(2.2,21.632,-.021,16.457,2.253,.498,'#d2c2b7','solid');
  B(31.6,22.136,-D*.211,16.688,3.264,D*.422,'#dcaf9b','wfStone',4.3);
  glassBand(P,31.6,22.107,.058,15.515,1.596,1,'#d5ece9');
  for(let j=0;j<11;j++){
   const x=-36.7+j*6.745;
   if(Math.abs(x-3)<10.29||x>20.01)continue;
   portal(P,x,6.268,3.872,.059)
  }
  // The historic entrance has a dark grey lintel and paired round columns.
  B(28.8,5.27,.169,18.1,2.924,.933,'#5b5556','solid');
  B(28.8,6.956,.236,18.67,.413,1.467,'#514d51','solid');
  B(28.8,3.855,.293,18.126,.228,.979,'#827373');
  portal(P,28.8,16.992,3.854,.085);
  for(const z of [21.268,23.13,34.47,36.332]){
   const [x,,Z]=P.p(z,0,.22);post(x,Z,.084,3.768,.284,'#736e70','solid',10);
   for(let y of [.229,3.626])B(z,y,.25,.865,.274,.868,'#858081','solid')
  }
 }else{
  for(let i=0;i<3;i++)for(let j=0;j<8;j++)if((j+i*2)%3!==1){
   const x=-11.594+j*6.165;if(x>19&&i===0)continue;
   ac(P,x,4.718+i*3.862,.29)
  }
  for(let u of [-37.18,-21.4,-14.08,18.94])B(u,8.331,.158,.13,16.68,.177,'#97918a');
  for(let j=0;j<7;j++)B(20.46+j*2.73,6.706,.837,.284,.08,.144,'#e6ddd3','litWall')
 }
}
function telecom(b,P,detail){
 const {W,D,B,F,A,p}=P,h=8.677,c='#d5d2c9',H=3.578,mid=-4.638;
 if(!detail){
  core(b,h,c,P);
  cladding(P,0,4.277,.027,W,8.626);
  F(0,8.067,.092,W,1.135,'#31558a');
  B(0,8.742,.133,W+.45,.178,.688,'#ded9c9','solid');
  F(-6.3,3.931,.082,16.703,6.941,'#9bb0bb','screenGlass',3.5,2);
  for(let i=0;i<4;i++)A(8+i,3.69+i*3.912,3.57,.056,2.147,2.947);
  portal(P,-6.3,6.19,3.56,.103);
  for(let i=0;i<5;i++)B(-14.594+i*4.146,3.665,.124,.216,7.205,.357,'#9f9789');
  const top=h+9*H,wide=22.141,off=-9.694,depth=24.826;
  B(-.141,(h+top)/2,off-depth/2,wide,top-h,depth,'#c5c6c3','wfStone',4.79);
  B(-7.431,(h+top+3.369)/2,off-depth*.5,7.56,top-h+3.369,depth+.414,'#d2c6ba','wfStone',4.4);
  for(let j=0;j<9;j++){
   const y=h+(j+.52)*H;
   glassBand(P,3.702,y,off+.03,14.031,j<4?1.713:2.199,j,'#c8d6dd');
   for(let i=0;i<3;i++)A(8+(j+i)%4,-9.66+2.218*i,y,off+.217,1.231,2.007,'#c3d1d4');
   for(let s of [-1,1]){
    const v=off-depth/2;
    const [x,Y,z]=p(s<0?-11.229:10.969,y,v);
    face(x,Y,z,depth-.463,2.013,'#becad2','screenGlass',s<0?PI:0,Math.round(depth/5),1)
   }
  }
  for(let j=0;j<8;j++)B(3.68,h+H*(j+1),off+.064,14.574,.123,.257,'#878f91');
  // Triangular mast support traced from the silhouette. Dimensions of all
  // rooftop equipment are illustrative, not specifications of the facility.
  B(2.422,top+.35,-18.3,8.42,.739,8.244,'#b9b9b0','solid');
  const m=p(2.422,top+5.27,-18.3);
  for(let i=0;i<4;i++){
   const a=i*PI/2+PI*.25;
   beam(p(2.422+4.13*Math.sin(a),top+.656,-18.3+4.13*Math.cos(a)),m,.245,.151,'#828785','solid',6)
  }
  beam(p(2.422,top+.64,-18.3),p(2.422,top+12.9,-18.3),.295,.048,'#838783','solid',8)
 }else{
  for(let j=0;j<9;j++)B(2.46,3.707,.303+j*.085,.248,6.854,.083,'#cfcec3');
  for(let s of [-1,1])B(-6.3+s*3.145,1.839,.253,.178,3.614,.487,'#babcb8');
  B(-6.3,3.66,.452,6.78,.207,1.183,'#747771')
 }
}
function gridTower(b,P,detail){
 const {W,D,B,F,A}=P,h=9.54,H=3.351,n=10,top=h+n*H,c='#e8d6b2',w=28.9,v=-6.331;
 if(!detail){
  core(b,h,'#e5ded1',P);cladding(P,0,h/2,.022,W,h,'#efeae0');
  F(0,4.265,.044,W-5.13,5.433,'#9aa3ae','screenGlass',6,2);
  portal(P,9.9,6.73,3.98,.082);B(-3,1.633,.023,18.621,3.235,.421,'#dfddd1','wfStone',4.573);
  for(let i=0;i<6;i++)B(-14.2+i*5.68,4.083,.088,.394,7.633,.485,'#dfded3','solid');
  B(0,(h+top)/2,v-D*.331,w,top-h,D*.662,c,'wfStone',5.52);
  for(let j=0;j<n;j++){
   const y=h+(j+.516)*H;
   for(let k=-1;k<=1;k++)glassBand(P,5.147*k,y,v+.042,k?4.339:5.428,1.526,j+k+1,'#c6c3c3');
   for(let s of [-1,1]){
    ribbon(P,s*(w/2-1.864),y,v+.043,3.837,H-.077,.679,'#c3d3e7','screenGlass',1,5);
    const [x,Y,z]=P.p(s*(w*.5+.015),y,v-D*.331);
    face(x,Y,z,D*.359,1.434,'#c8c9d5','screenGlass',s*PI/2,3.93,1)
   }
  }
  const crest=top+3.264;
  B(0,crest,v-D*.331,w+1.123,6.676,D*.677,'#ddd0b1','wfStone',5.323);
  for(const s of [-1,1])F(s*(w/2-1.534),crest,v+.447,3.283,5.137,'#b2c4d7','screenGlass',1.373,2.31);
  for(let j=0;j<2;j++)glassBand(P,0,top+1.707+j*3.276,v+.451,16.377,1.622,j,'#b3c1d6');
  B(0,top+6.655,v-D*.331,w+1.53,.279,D*.688,'#ccc3aa','solid')
 }else for(let i=0;i<6;i++)B(-14.2+i*5.68,6.768,.252,.511,.299,.489,'#dad5ca')
}
function taxHall(b,P,detail){
 const {W,D,B,F,A}=P,h=18.36;
 if(!detail){
  core(b,h,'#d9d7d1',P);cladding(P,0,h*.5,.02,W,h);
  for(let j=0;j<5;j++)for(let i=0;i<8;i++){
   const u=-W/2+(i+.5)*(W/8);
   if(i===5||i===6)continue;
   A(8+(j+2*i)%4,u,1.91+j*3.46,.057,2.824,j===0?2.493:1.998,'#c7ccca')
  }
  B(10.867,7.242,.097,11.164,14.523,.282,'#cecfc9','wfStone',4.597);
  F(10.867,7.32,.249,5.943,11.136,'#abbac1','screenGlass',1.524,3.6);
  B(10.867,14.625,.414,11.765,.321,.998,'#aaa79b','solid');
  B(10,1.146,.094,16.363,2.461,.496,'#4a4843','solid');
  B(1.246,1.786,.044,5.122,3.594,.158,'#444745','solid');portal(P,1.246,4.996,3.524,.097);
  B(2.142,h+1.754,-D*.375,27.536,3.585,D*.593,'#c9c7c2','wfStone',4.56);
  glassBand(P,2.142,h+1.549,-D*.0785+.047,26.936,1.922,3,'#bbc4cd');
  B(2.142,h+3.729,-D*.375,29.685,.303,D*.624,'#999b98','solid');
  for(let u of [3.25,9.524,15.798])for(let v of [-1.785,-10.334])B(u,h+2.94,v,.429,6.085,.432,'#bfc2bf','solid');
  for(let u of [3.25,15.798])B(u,h+6.088,-6.06,.667,.45,9.1,'#aeb2b1','solid');
  for(let v of [-1.785,-10.334])B(9.524,h+6.088,v,13.347,.442,.639,'#b5bab9','solid')
 }else for(let i=0;i<6;i++)B(7.876+i*1.196,7.631,.263,.066,10.51,.052,'#6c736f')
}
function peaceHotel(b,P,detail){
 const {W,D,B,F,p}=P,c='#e6dac3',buff='#f7ecd7',h=16.932,top=28.17;
 if(!detail){
  core(b,h,c,P);
  // Cream arched hall at right and the much taller glass slab on the west.
  B(-20.441,(h+top)/2,-D*.499,49.118,top-h,D*.998,c,'wfStone',4.39);
  cladding(P,-20.441,top/2,.048,49.118,top,c);
  for(let i=0;i<11;i++){
   const x=-42.21+i*4.337;
   F(x,15.126,.085,3.739,22.98,'#bbdcf0','screenGlass',1.053,7.875);
   B(x-2.079,15.31,.144,.536,23.136,.44,'#d7c6ad','solid');
   F(x,2.13,.104,3.435,2.781,'#a4bcc7','screenGlass')
  }
  B(-20.441,27.115,.256,49.79,1.02,.887,'#ded2bd','solid');
  for(let s of [-1,1])for(let i=0;i<3;i++){
   const u=-20.44+s*(10.93+i*1.786);
   B(u,top+.822+.431*i,-D*.458,2.014,1.72+.862*i,D*.921,'#e4d5bd','wfStone',4.33)
  }
  cladding(P,24.551,h/2,.022,40.721,h);
  for(let j=0;j<8;j++){
   const x=6.596+j*5.039;
   F(x,8.926,.062,3.646,7.804,'#fff9ee','wfArch');
   F(x,2.139,.054,3.442,3.68,'#beada3','screenGlass');
   B(x-2.387,8.636,.108,.528,9.83,.456,buff,'solid');
   for(let y of [4.598,13.445])B(x-2.387,y,.186,.859,.348,.68,'#efe2c7')
  }
  for(const y of [4.219,13.669,14.314,16.93])B(24.512,y,.123,41.18,.248,.772,buff,'solid');
  portal(P,20.045,4.69,3.91,.124);
  // A single small lantern cupola sits above the right of the ballroom.
  const u=33.07,back=-4.98;
  B(u,17.444,back,5.45,1.113,5.446,buff,'solid');
  for(let j=0;j<8;j++){
   const a=j*PI/4,[x,,z]=p(u+1.676*Math.cos(a),0,back+1.676*Math.sin(a));
   post(x,z,17.617,2.63,.222,buff,'solid',7)
  }
  const q=(i,j)=>{const angle=j*PI/8,r=2.012*Math.cos(i*PI/12);return p(u+r*Math.cos(angle),20.232+1.982*Math.sin(i*PI/12),back+r*Math.sin(angle))};
  for(let i=0;i<6;i++)for(let j=0;j<16;j++)quad([q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],'#e0cfb6','two');
  const [x,,z]=p(u,0,back);post(x,z,21.902,1.256,.079,'#b4a689')
 }else{
  for(let j=0;j<27;j++)B(4.721+j*1.523,13.847,.325,.371,.393,.408,'#d6c9ae');
  for(let j=0;j<7;j++)B(-20.392,4.058+3.258*j,.132,48.182,.071,.074,'#657479');
  for(let s of [-1,1])B(20.045+s*2.567,2.113,.277,.219,4.037,.473,'#cdc2a8')
 }
}
function banded(b,P,detail){
 // The property office is a name on the upper horizontal screen, not a
 // guessed street-level tenant. The other signs in this view are illegible.
 if(!detail){
  core(b,11.823,'#d2ad9e',P);cladding(P,0,7.5,.052,P.W,6.678,'#dfbdab');
  glassBand(P,0,6.165,.082,P.W-1.294,2.719,0,'#bfbabe');
  P.B(0,10.737,.065,P.W,2.174,.262,'#674a43','solid');
 }else for(let k=0;k<9;k++)P.B(0,9.73+.238*k,.218,P.W+.098,.079,.105,'#9a7063');
 shops(b,P,detail,b.i)
}
const buildings={office:supply,life:(b,P,d)=>cityOffice(b,P,d,true),transport:(b,P,d)=>cityOffice(b,P,d,false),telecom,grid:gridTower,tax:taxHall,peace:peaceHotel,band:banded};
export function westFront(b,detail){
 const entry=profiles.get(b.x*10000+b.z);
 if(!entry)return false;
 const {style,side}=entry;
 paint();
 const build=buildings[style],P=front(b,side);
 if(build)build(b,P,detail);else terraces(b,style,P,detail);
 return true
}
