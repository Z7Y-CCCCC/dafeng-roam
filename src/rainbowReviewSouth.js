// 人民桥东南，黄海东路北侧小游园。 The body, angular silhouettes, cotton
// spray and basket are a new, deliberately stylised stone interpretation of
// a public landmark, not a human model or a scan of the original sculpture.
import {PI,TAU,seeded} from './layout.js';
import {beam,post,quad,oval,box,plane,shade,normal} from './gfx.js';
import {livingTree} from './foliage.js';
import {pavementHeight} from './kerbs.js';
import {register} from './town.js';
import {linkBox} from './centralLinksPlan.js';
import {planar} from './streetLife.js';
const sides=[-1,1],stone='#efebdf',soft='#dbd6c9',white='#f7f2e7',shadow='#cac6bc';
export const cotton={x:2679.49,z:885.677,a:-.168,r:1.809};
export const huanghai=x=>904+(x-2640.9)*4.166/239.71;
const rail=(l,r)=>{const x=(l+r)*.5;return {x,z:huanghai(x)-9.897,a:Math.atan(4.166/239.71),l,r}};
export const fence=[rail(2663.627,2681.042),rail(2681.042,2699.986)];
export const seats=[{x:2690.513,z:885.103,a:.027},{x:2696.022,z:884.639,a:-.203}];
export const grove=[[2659.841,878.68,7.126,2.181],[2665.53,878.11,7.904,2.775],[2675.651,877.674,8.092,2.829],
 [2682.006,877.71,9.46,3.44],[2689.476,878.006,8.902,3.029],[2695.715,878.43,8.686,3.09],[2699.856,877.98,7.21,2.659],
 [2661.62,887.224,5.582,1.835],[2669.452,890.686,5.474,1.626],[2696.147,891.74,5.89,1.824]].map(([x,z,h,r],i)=>({x,z,h,r,i}));
export const fixtures=[[2663.153,882.469],[2673.273,888.719],[2687.803,883.813],[2700.242,880.413]].map(([x,z])=>({x,z,a:0}));
const pole={x:2689.787,z:894.431,a:.016};
const S=(x,z)=>Math.max(.023,pavementHeight(x,z));
function sculpture(detail){
 const {x,z,a}=cotton,{P}=planar(x,z,a,1.485);
 function loft(rows,C,n=12,m='solid',pleat=0){
  const pts=rows.map(([h,X,Z,W,D,shift=0])=>Array.from({length:n},(_,j)=>{
   const u=j*TAU/n+shift,f=1+pleat*Math.sin(u*5+h*.481);
   return P(X+W*Math.sin(u)*f,h,Z+D*Math.cos(u)*f)
  }));
  const normals=pts.map((row,i)=>row.map((p,j)=>{
   const L=pts[i][(j+n-1)%n],R=pts[i][(j+1)%n];
   const V=pts[Math.min(i+1,pts.length-1)][j],U=pts[Math.max(i-1,0)][j];
   return normal([0,0,0],R.map((v,i)=>v-L[i]),V.map((v,i)=>v-U[i]))
  }));
  for(let i=0;i<pts.length-1;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n;
   const corners=[[i,j],[i,k],[i+1,k],[i+1,j]];
   quad(corners.map(([u,v])=>pts[u][v]),C,m,undefined,corners.map(([u,v])=>normals[u][v]))
  }
 }
 const egg=(u,h,v,w,H,d,col=stone,n=10)=>{
  const rows=[];
  for(let j=-3;j<=3;j++){
   let t=j*PI/6,s=Math.sin(t),c=Math.max(.007,Math.cos(t));
   rows.push([h+H*s,u,v,w*c,d*c])
  }
  loft(rows,col,n)
 };
 const join=(u,y,v,U,h,V,r,t,c=stone,n=10)=>beam(P(u,y,v),P(U,h,V),r,t,c,'solid',n);
 const stalk=(pts,r,c=soft,n=6)=>{for(let j=1;j<pts.length;j++)join(...pts[j-1],...pts[j],r,r,c,n)};
 const boll=(u,h,v,s)=>{
  for(let j=0;j<4;j++){
   let a=j*PI/2;
   egg(u+Math.cos(a)*s*.475,h+s*(j%2)*.224,v+Math.sin(a)*s*.46,s*.727,s*.744,s*.68,white,7)
  }
  egg(u,h+s*.51,v,s*.69,s*.703,s*.725,white,7)
 };
 if(detail){
  // Thin hems along the split collar, tied sash and trouser seams.
  for(const s of sides){
   stalk([[.045,2.565,.227],[s*.181,2.792,.24],[s*.139,2.929,.094]],.026,soft);
   for(let j=0;j<3;j++){
    const u=s*.164+(j-1)*.099;
    stalk([[u,.232,.211+s*.05],[u+.021,.7,.227+s*.06],[u-.025,1.127,.199+s*.06],[u+.009,1.796,.229]],.0098,j===0?soft:stone)
   }
  }
  for(let j=0;j<3;j++)egg(.051,2.438-j*.132,.215,.018,.017,.014,soft,6);
  // Shallow incision only. The face is carved in the same white stone.
  for(const s of sides){
   const u=.122+s*.075;
   stalk([[u-.049,3.257,.194-s*.034],[u,3.278,.216-s*.034],[u+.047,3.262,.211-s*.034]],.011,soft);
   stalk([[u-.038,3.237,.196-s*.034],[u,3.232,.207-s*.034],[u+.034,3.239,.199-s*.034]],.0075,shadow);
   egg(-.018+.174*s,3.194,.015,.031,.057,.027,stone,8)
  }
  stalk([[.081,3.138,.209],[.117,3.132,.222],[.155,3.141,.207]],.0073,soft);
  for(let j=0;j<5;j++){
   const f=j/4;
   stalk([[.664+f*.058,3.22,.228],[.67+f*.071,3.311,.247],[.663+f*.072,3.347,.225]],.014,stone,5)
  }
  for(let j=0;j<11;j++){
   const u=j*TAU/11;
   stalk([[-.363+.346*Math.cos(u),1.64,.387+.219*Math.sin(u)],[-.357+.528*Math.cos(u),1.875,.402+.348*Math.sin(u)],[-.351+.523*Math.cos(u),2.014,.396+.336*Math.sin(u)]],.011,soft,5)
  }
  for(let j=0;j<18;j++){
   const a=j*TAU/18;
   for(let [r,y,h]of [[1.818,.078,.556],[1.348,.822,.502]])post(x+r*Math.sin(a),z+r*Math.cos(a),y,h,.014,'#726d63','fine',5)
  }
  return
 }
 // Dark smooth two-tier stone plinth with rounded coping and radial joints.
 for(let [y,h,r,c]of [[-.06,.743,1.809,'#87877e'],[.662,.049,1.831,'#b6b1a6'],[.702,.059,1.796,'#a29d91'],[.747,.641,1.343,'#8e8a80'],[1.372,.07,1.399,'#b3afa2'],[1.429,.053,1.385,'#a49f90']]){
  post(x,z,y,h,r,c,'fine',36);oval(x,y+h,z,r,r,c,'slate',36,2.713)
 }
 oval(x,1.49,z,.731,.582,'#e3ded2','slate',22,1.09);
 // Weight on the right leg, leading foot turned out; long straight trousers.
 for(let s of sides){
  const u=.186*s,v=.068*s;
  egg(u+.039*s,.117,v+.114,.153,.105,.311,soft,11);
  loft([[.133,u,v,.147,.146],[.246,u,v,.166,.181],[.611,u+.007,v,.186,.182],[.896,u+.013,v+.042,.183,.198],
   [1.128,u+.031,v+.021,.201,.206],[1.514,u+.013,v,.216,.237],[1.764,u+.028,v,.226,.221],[1.929,u+.02,v,.17,.152]],stone,15,'solid',.027)
 }
 loft([[1.789,.002,0,.361,.216],[1.916,.021,0,.409,.244],[2.024,.021,.002,.412,.252],[2.198,.028,-.011,.322,.217],
  [2.372,.061,-.018,.335,.21],[2.548,.059,.008,.38,.252],[2.714,.036,.011,.397,.226],[2.823,.043,.009,.383,.189],
  [2.898,.047,.01,.228,.152],[2.928,.042,.015,.132,.107]],stone,18,'solid',.019);
 loft([[2.052,.015,.011,.404,.254],[2.143,.012,.015,.374,.243],[2.171,.022,.011,.366,.237]],soft,18);
 join(.05,2.875,.014,.061,3.061,.021,.132,.109);
 loft([[2.994,.076,.026,.071,.091],[3.042,.081,.048,.122,.131],[3.133,.063,.04,.146,.17],
  [3.251,.059,.018,.176,.196],[3.36,.042,.008,.174,.154],[3.435,.037,-.01,.119,.096],[3.463,.033,-.023,.005,.005]],white,16);
 join(.109,3.25,.182,.123,3.181,.238,.019,.042,stone,7);
 egg(.012,3.308,-.078,.197,.191,.196,soft,14);
 egg(-.117,3.239,-.166,.119,.134,.114,soft,10);
 // Raised sleeve and the cotton blossom; bent elbow below the palm.
 join(.323,2.745,.023,.605,2.663,.086,.152,.136,stone,12);egg(.351,2.752,.038,.146,.14,.146);
 egg(.638,2.679,.091,.121,.118,.12);join(.647,2.661,.098,.711,2.999,.169,.116,.093);
 join(.711,2.999,.169,.697,3.183,.208,.103,.067);
 egg(.692,3.21,.21,.075,.094,.044,white);join(.683,3.232,.212,.634,3.421,.208,.016,.012,soft);
 boll(.635,3.444,.214,.083);
 join(.646,3.349,.217,.768,3.416,.241,.017,.054,soft,7);
 // The other sleeve rests against the oval cotton basket at the hip.
 egg(-.308,2.744,.016,.136,.127,.143);
 join(-.296,2.756,.023,-.433,2.412,.144,.144,.121);
 join(-.433,2.418,.146,-.695,2.097,.397,.125,.086);
 egg(-.693,2.063,.403,.105,.093,.086);
 loft([[1.569,-.374,.387,.071,.044],[1.614,-.373,.39,.317,.206],[1.73,-.364,.399,.459,.294],
  [1.871,-.357,.402,.535,.342],[1.984,-.347,.4,.529,.348],[2.023,-.341,.399,.514,.336]],'#e0d8c7',22,'solid',.018);
 for(let j=0;j<22;j++){
  const Q=k=>[-.341+.52*Math.sin(k*TAU/22),2.016+.025*Math.sin(k*TAU/22),.4+.344*Math.cos(k*TAU/22)];
  join(...Q(j),...Q(j+1),.023,.024,'#efeadf',6)
 }
 egg(-.337,1.998,.395,.496,.082,.297,stone,14);
 for(let j=0;j<6;j++)boll(-.332+.307*Math.sin(j*TAU/6),2.058,.409+.143*Math.cos(j*TAU/6),.078);
 // Cotton plant beside the lower leg; it is sculptural support, not a second person.
 join(.458,.038,-.17,.506,1.152,-.156,.124,.063,soft);
 for(let s of sides){
  join(.52,.401,-.15,.522+s*.143,.759,-.117,.052,.028);
  join(.481,.702,-.166,.529+s*.188,1.026,-.239,.056,.029);
  boll(.529+s*.181,1.048,-.232,.105);boll(.526+s*.132,.753,-.119,.094)
 }
 boll(.505,1.222,-.156,.109);
}
function balusters(o,d){
 const A=planar(o.x,o.z,-o.a),length=(o.r-o.l)/Math.cos(o.a),n=Math.round(length/2.824),w=length/n,l=length*.5;
 const Y=.178;
 if(!d)for(let y of [.08,.267,.485,.738,.983])A.B(0,Y+y,0,length+.021,y>.9?.062:.037,.047,'#414e4d');
 for(let i=0;i<=n;i++){
  const u=i*w-l;
  if(!d){
   if(i===n&&o===fence[0])continue;
   A.B(u,Y+.473,0,.089,1.003,.089,'#384444');
   A.B(u,Y+.011,0,.147,.108,.156,'#535b56');A.B(u,Y+1.01,0,.13,.062,.125,'#53605b')
  }else if(i<n){
   const m=u+w*.5;
   for(let s of sides){
    for(let [offset,h,rise,k]of [[.008,.058,.892,.394],[.163,.062,.619,.418],[.299,.062,.398,.455],[-.053,.432,.541,.168]])
     A.L(m+offset*s,Y+h,.017,m+k*s,Y+h+rise,.017,.019,'#354541','fine',4)
   }
  }
 }
}
function settee(p,d){
 const {B}=planar(p.x,p.z,-p.a,.028);
 if(d){for(let u of [-.7,.7])B(u,.041,0,.32,.064,.525,'#8b8577');return}
 B(0,.387,0,2.633,.16,.612,'#d3c3aa','slate',true);
 for(let s of sides)B(s*.933,.166,0,.246,.382,.563,'#c2b59e')
}
function tree(p,d){
 let {x,z,h,r,i}=p,y=S(x,z);
 if(!d){
  livingTree(x,z,h,r,PI*(i*.368),i%2?'#b6c290':'#bdd298','street',y);
  if(i>=7){
   box(x,y+.033,z,1.633,.088,1.586,'#a99877','slate',1.24);
   plane(x,y+.079,z,1.443,1.401,'#816744','slate',2.462);
   post(x,z,y+.08,1.475,.114,'#43544a','fine',8)
  }
 }else if(i>=7){
  for(let j=0;j<3;j++){
   let a=j*TAU/3+.4;
   beam([x+.681*Math.cos(a),y+.084,z+.681*Math.sin(a)],[x+.056*Math.cos(a),y+1.769,z+.056*Math.sin(a)],.023,.023,'#547166','fine',5)
  }
 }
}
function mast(p,d){
 const {x,z}=p,y=S(x,z);
 if(!d){
  beam([x,y,z],[x,13.844,z],.145,.067,'#d9dad0','solid',8);post(x,z,y,.612,.188,'#d6d6ce','solid',9);
  box(x,13.878,z,1.649,.093,.142,'#95958d');
  for(let j=-2;j<=2;j++){
   box(x+j*.334,14.011,z,.296,.242,.162,'#737a7e');
   box(x+j*.334,14.012,z-.086,.261,.197,.029,'#f0e9cc','litDecor')
  }
 }
}
function pots(p,d){
 const {B}=planar(p.x,p.z,-p.a,S(p.x,p.z));
 if(!d){
  B(0,.289,0,1.437,.507,.419,'#ddddd7');B(0,.045,0,1.512,.094,.431,'#2b3538');
  for(let u of [-.487,0,.487]){
   B(u,.337,.221,.157,.429,.017,'#484c49');
   B(u,.505,0,.418,.164,.379,'#7d844e','hedge')
  }
 }else{
  for(let i=0;i<27;i++){
   const a=i*1.959,r=.14*Math.sin(a*13),m=(i%3-1)*.471;
   B(m+r,.637+.052*Math.sin(i),.135*Math.cos(a),.113,.164,.074,i%2?'#ac9b57':'#928649','hedge')
  }
 }
}
function platform(d){
 if(d)return;
 const r=seeded(9842);
 // An open expanse of small square pavers, not an invented lawn, fountain
 // or flower island. Only carry this surface across the photographed square.
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){
  const x=2658.254+5.818*i,z=878.956+j*4.453+(x-2655.31)*.01738;
  plane(x,.0304,z,5.819,4.455,shade('#b8b2aa',.912+r()*.124),'plaza',3.381,.01738)
 }
}
export function initRainbowReviewSouth(entry,lantern){
 const add=(p,f)=>{const c=entry(p.x,p.z);(c.rainbowReview??=[]).push(f)};
 const disc=(p,r,object)=>register('trees',{x:p.x,z:p.z,r,object},p.x,p.z,r+1.631,r+1.631);
 const solid=(p,w,d,h,object)=>{
  const b={...linkBox(p,w,d,h),object};register('buildings',b,p.x,p.z,b.w/2+1.92,b.d/2+1.92)
 };
 const b={...cotton,h:5.006,w:3.632,d:3.632,object:'cotton plinth',outline:Array.from({length:36},(_,j)=>[cotton.x+cotton.r*Math.sin(j*TAU/36),cotton.z+cotton.r*Math.cos(j*TAU/36)])};
 register('buildings',b,b.x,b.z,3.79,3.79);add(cotton,sculpture);add(cotton,platform);
 for(let q of fence){solid(q,q.r-q.l,.107,1.12,'street balusters');add(q,d=>balusters(q,d))}
 for(let q of seats){solid(q,2.634,.621,.473,'cotton seat');add(q,d=>settee(q,d))}
 for(let q of grove){disc(q,q.i>=7?.656:.181,'quay tree');add(q,d=>tree(q,d))}
 for(let q of fixtures){disc(q,.147,'lantern');add(q,d=>lantern(q,d))}
 disc(pole,.178,'mast');add(pole,d=>mast(pole,d));
 for(let x of [2664.756,2672.863,2684.072,2694.223]){
  const q={x,z:huanghai(x)-10.392,a:.01738};
  solid(q,1.51,.433,.744,'trough');add(q,d=>pots(q,d))
 }
}
