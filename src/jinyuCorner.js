// Yuhong West × Jinfeng South, NW corner. The east and south images
// show different window grids, heights and a clipped hotel entrance.
// Positions of the nine surveyed boards remain in the civic atlas.
// See research/civic/jinyuGate/cornerProof.cjs for the source stations.
import {box,quad,poly,post,mats,canvas,material,grain} from './gfx.js';
import {PI,seeded} from './layout.js';
import {planar} from './streetLife.js';
import {sash,cooler,riverPaint} from './oldJunction.js';
import {sign} from './siteKit.js';
import plan from './jinyuWings.json';
const frame='#37383a',slate='#343335',ivory='#e0d9c7',alloy='#a7acac',tan='#d7be9b';
const south=1205.5,east=1951.5;
const S=planar(0,south),E=planar(east,0,PI/2);
// Material scale and geometry are shared by both returns. Small differences
// in colour and vertical water marks stop the panel grid from looking drawn.
function tile(){
 if(mats.jyAshlar)return;
 const random=seeded(19511205);
 for(const [key,n,m,d]of [['jyAshlar',5,7,.77],['jyWhiteTile',13,22,1.29]]){
  const tex=canvas(512,512,(g,w,h)=>{
   g.fillStyle='#f6f5f3';g.fillRect(0,0,w,h);
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const x=i*w/n,y=j*h/m;
    g.fillStyle='rgba(76,70,49,'+(.063*random())+')';g.fillRect(x,y,w/n,h/m);
    g.fillStyle='#35312639';g.fillRect(x,y,d,h/m);g.fillRect(x,y,w/n,d);
    g.fillStyle='#fff7';g.fillRect(x+d,y+d,w/n-d,1);
    if(random()>.57){
     const dirty=g.createLinearGradient(0,y,0,y+h/m);
     dirty.addColorStop(0,'#4d443510');dirty.addColorStop(1,'#615b4900');
     g.fillStyle=dirty;g.fillRect(x+w/n*.7,y+1,w/n*.29,h/m-1)
    }
   }
   grain(g,w,h,6,random)
  });
  material(key,tex,{shadow:true})
 }
}
function edge(p,q,m,h,col,tileSize){
 const [x,z]=p,[X,Z]=q,L=Math.hypot(x-X,z-Z),v=L/tileSize,u=h/tileSize;
 quad([[x,-.04,z],[X,-.04,Z],[X,h,Z],[x,h,z]],col,m,[0,0,v,0,v,u,0,u]);
 const M=planar((x+X)*.5,(z+Z)*.5,Math.atan2(z-Z,X-x));
 M.B(0,h-.032,.017,L+.021,.123,.235,'#a39b8e');
 return M
}
// Doors, transoms and shop returns are shaped independently of lettering.
// This includes a faded, undeciphered sign west of the red tobacco shop.
function shop(P,u,w,c,panes=4,tint='#747674'){
 P.B(u,1.51,.044,w,3,.079,c);
 P.F(u,1.519,.092,w-.3,2.573,tint,'screenGlass');
 P.B(u,.142,.14,w-.038,.208,.427,'#aaa496');
 P.B(u,2.849,.121,w,.13,.28,c);
 P.B(u,2.359,.146,w-.267,.078,.076,c);
 for(let j=0;j<=panes;j++){
  const edge=j===0||j===panes;
  P.B(u+(w-.302)*(j/panes-.5),1.523,.145,edge?.118:.043,2.561,edge?.15:.08,edge?c:frame)
 }
 for(let s of [-1,1]){
  P.B(u+s*.111,1.305,.219,.034,.56,.052,alloy);
  P.B(u+s*(w*.5-.049),1.456,.117,.099,2.88,.224,c)
 }
}
function balcony(P,x,Y,w){
 P.B(x,Y,.521,w+.159,.204,1.104,tan,'solid',true);
 P.B(x,Y+.196,1.004,w+.181,.289,.175,'#d9c5a7');
 P.B(x,Y+.974,1.065,w+.153,.081,.099,frame);
 for(let j=0;j<=4;j++){
  const u=x+(j/4-.5)*(w+.043);
  P.B(u,Y+.617,1.061,.059,.661,.068,frame);
  if(j<4)P.F(u+(w+.043)/8,Y+.621,1.034,(w+.043)/4-.046,.619,'#888980','screenGlass')
 }
 for(const s of [-1,1])P.B(x+s*(w/2+.018),Y+.979,.574,.08,.081,.991,frame)
}
function hotelSouth(){
 const left=1895.04,w=45.95;
 S.B(left+w/2,4.247,.325,w,.318,1.004,'#ceb18e','solid',true);
 S.B(left+w/2,4.082,.374,w,.069,.95,'#65584a');
 // Western pair, broad pharmacy and its recessed double-door opening.
 shop(S,1897.87,5.018,'#703733');
 shop(S,1903.003,5.132,'#9d3831');
 S.B(1903.03,1.801,.223,3.796,1.57,.052,'#cfc3b3');
 S.B(1903.03,.57,.218,3.796,.802,.072,'#953a2e');
 for(let j=0;j<14;j++)S.F(1903.03,1.072+j*.111,.253,3.771,.014,'#8b8987');
 S.B(1903.03,2.714,.266,4.843,.236,.167,'#26232b');
 for(const [x,w]of [[1907.989,4.31],[1912.23,4.166],[1916.542,4.416],[1921.119,4.69]]){
  shop(S,x,w,'#547870',4,'#5c685d');
  if(x===1916.542)continue;
  for(let j=0;j<=16;j++)S.B(x+(w-.4)*(j/16-.5),1.486,.264,.034,2.507,.036,'#918d7e');
  S.B(x,1.893,.271,w-.235,.054,.063,'#898777')
 }
 for(const x of [1910.12,1914.34,1918.763,1923.29]){
  S.B(x,1.502,.289,.467,2.765,.205,'#40796c');
  S.B(x,1.491,.4,.362,2.605,.022,'#548a77')
 }
 shop(S,1927.02,6.882,'#827155',4,'#73675b');
 S.B(1927.02,3.481,.204,6.795,1.148,.355,'#a78351');
 S.B(1927.02,3.491,.389,6.246,.895,.012,'#b5986e');
 for(const x of [1933.046,1938.021])shop(S,x,4.972,'#705648',4,'#716b62');
 shop(S,1942.228,3.128,slate,2,'#45443f');
 S.B(1942.228,3.267,.189,3.176,.642,.457,'#2d2929','solid',true);
 S.B(1942.228,3.729,.31,3.442,.25,.716,'#433b36','solid',true);
 // The 2nd floor has continuous broad openings; the upper floors are
 // grouped in pairs. Only the three high western balconies project.
 for(let j=0;j<10;j++)sash(S,j+1,1897.834+j*4.461,5.898,3.708,2.131,.051);
 for(let j=0;j<4;j++){
  const y=9.087+j*3.338;
  S.B(1897.67,y+.17,.029,2.193,.552,.093,frame);
  S.F(1897.67,y+.17,.082,1.998,.391,'#889291','screenGlass');
  for(let b=0;b<4;b++)for(let s of [-1,1])sash(S,j*3+b+(s>0?3:0),1904.938+9.618*b+s*1.727,y,2.771,2.201,.042);
  if(j>0)balcony(S,1904.938,y-1.064,6.492);
  sash(S,j+1,1940.318,y,1.132,2.234,.047)
 }
 S.B(1937.638,13.052,.133,.186,17.224,.349,'#c3ad90')
}
function hotelEast(){
 // The bank is under three pairs of openings. An offset white portal
 // occupies the southern half. The north end is service doors, not glazing.
 const c=-1190.83;
 E.B(c,1.5,.037,19.74,3.08,.091,'#b5b4aa');
 E.B(c,2.858,.217,19.64,.192,.412,slate,'solid',true);
 E.B(c,4.834,.189,19.767,.101,.478,'#d4d2cd');
 E.B(c,2.748,.273,19.359,.04,.133,'#e6e1d1','litDecor');
 for(const [u,w]of [[-1198.648,3.65],[-1193.316,6.978],[-1187.89,3.688]]){
  shop(E,u,w,'#d1d1c7',w>5?6:2,'#5e7380');
  E.B(u,1.031,.185,w-.369,.104,.062,'#326180');
  if(w>5){
   for(let s of [-1,1])E.B(u+s*(w/2-.142),1.476,.237,.309,2.789,.391,ivory);
   E.B(u,2.698,.263,w-.01,.119,.397,ivory);
   for(const s of [-1,1])E.B(u+s*1.031,1.336,.233,.082,2.379,.115,'#c7cacc')
  }
 }
 for(let j=0;j<4;j++){
  const x=-1185.32+1.206*j;
  E.B(x,1.408,.113,1.153,2.526,.142,'#d6d1c1');
  E.B(x,1.547,.204,.293,.316,.059,'#747675')
 }
 for(let j=0;j<5;j++)sash(E,j+3,-1198.962+j*3.956,5.688,3.301,2.274,.058);
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)for(let s of [-1,1])
  sash(E,5+j*3+k+(s>0?3:0),-1197.224+k*6.725+s*1.291,9.094+j*3.338,2.056,2.334,.054);
 // The narrow vertical strip is seen both frontally and in oblique views.
 E.B(-1201.047,13.924,-.542,2.447,18.628,1.804,tan,'solid',true);
 E.B(-1200.473,13.652,.402,.315,18.196,.169,'#745f4d');
 for(let j=0;j<5;j++)sash(E,j,-1201.439,5.941+j*3.398,.856,2.077,.394)
}
function hotel(b){
 const ring=b.outline;
 poly(ring,b.h,'#827765','roofTin',3.92);
 for(let i=0;i<ring.length;i++){
  const p=ring[i],q=ring[(i+1)%ring.length],P=edge(p,q,'jyAshlar',b.h,tan,5.75);
  const L=Math.hypot(q[0]-p[0],q[1]-p[1]);
  if(i===1){
   P.B(0,3.647,.022,L,7.356,.104,slate);
   P.B(0,7.206,.209,L+.257,.886,.496,'#403d3c','solid',true);
   const bay=(L-.531)/6;
   for(let j=0;j<6;j++){
    const x=(j-2.5)*bay;
    P.F(x,3.516,.087,bay-.077,6.204,'#726d62','screenGlass');
    P.B(x-bay*.5,3.569,.143,.086,6.436,.118,'#252526')
   }
   for(const y of [.31,2.827,3.727,6.644])P.B(0,y,.165,L-.419,.108,.121,'#2c2e2d');
   for(let j=0;j<4;j++)for(let k=0;k<2;k++)sash(P,6+j+k,(k-.5)*4.25,9.057+j*3.344,3.586,2.281,.047)
  }
  if(i>2&&i!==4){
   const m=Math.max(1,Math.floor(L/4.623));
   for(let j=0;j<m;j++)for(let k=0;k<5;k++)P.A('jnSash',(2*j+3*k)%8,L*((j+.5)/m-.5),5.909+3.31*k,.029,Math.min(2.24,L/m-.54),1.838)
  }
 }
 hotelSouth();hotelEast();
 // The south-facing name is fixed to the projecting black canopy, not
 // suspended in front of the chamfer. Walkable area under the canopy.
 box(1946.729,4.149,1203.527,7.802,1.016,4.474,'#312f2f','fine');
 box(1946.729,3.595,1203.488,7.882,.116,4.549,'#544e46','fine');
 for(const [x,z]of plan.porch){
  post(x,z,.057,3.491,.196,'#343233','fine',12);
  post(x,z,.033,.268,.221,'#252529','fine',12);
  box(x,3.511,z+.122,.241,.019,.12,'#ead4b4','litDecor')
 }
 for(let k=0;k<6;k++)box(1943.786+k*1.173,3.523,1204.76,.317,.035,.14,'#eddfbe','litDecor')
}
function white(b){
 const {x,z,w,d,h}=b,s=z+d/2,n=z-d/2,y=h-3.171,len=14.1,hi=s-len*.5;
 box(x,y/2,z,w,y,d,'#e0ddd2','jyWhiteTile',3.752);
 box(x,(y+h)/2,hi,w,h-y,len,'#e0ddd2','jyWhiteTile',3.752);
 for(const [Z,L,H]of [[hi,len,h],[n+(d-len)/2,d-len,y]])box(x,H-.046,Z,w+.216,.164,L+.131,'#838485');
 for(let j=0;j<5;j++){
  const u=-s+d*(j+.5)/5;
  for(let i=0;i<(j>2?3:4);i++){
   const H=5.481+i*3.188;
   E.B(u,H,.017,2.333,2.052,.079,'#a49d90');
   E.F(u,H,.063,2.218,1.965,(i+j)%4?'#3c5651':'#5b7964','screenGlass');
   E.B(u,H,.12,.085,1.982,.097,ivory);
   E.B(u,H+.396,.12,2.261,.076,.104,ivory);
   E.B(u,H-1.011,.088,2.413,.082,.179,'#b6ac99')
  }
  if(j===0||j===2){
   for(let s of [-1,1])cooler(E,u+s*.491,7.215,.368);
   E.L(u+1.336,7.222,.087,u+1.336,9.249,.087,.033,'#746f66');
   E.L(u+.521,7.189,.146,u+1.336,7.222,.087,.031,'#6d685e')
  }
 }
 for(const [u,w,color]of [[-1171.69,8.253,'#305976'],[-1165.34,4.229,'#553b33'],[-1160.81,4.677,'#845628'],[-1155.395,5.992,'#7d3c35']]){
  shop(E,u,w,color,w>6?6:4);
  if(u===-1171.69){
   E.B(u,2.684,.23,w,.404,.491,'#305067','solid',true);
   E.B(u,1.157,.237,w-.399,.071,.043,'#7599b6')
  }
  if(u===-1155.395){
   E.B(u,3.44,.178,w,1.309,.404,'#81302e','solid',true);
   // Only the large commodity line is legible across both obliques.
   // Do not publish the smaller, occluded name as a new merchant.
   sign('水暖洁具管材配件',...E.P(u,3.437,.392),w-.222,.986,PI/2,{fg:'#f7efdf'});
   E.B(u,2.412,.321,w,.159,.721,'#867d66','solid',true)
  }
 }
 const N=planar(x,n,PI),W=planar(x-w/2,z,-PI/2),B=planar(x,s);
 for(const [P,L,m,f]of [[N,w,4,3],[B,w,4,4],[W,d,5,4]])for(let j=0;j<m;j++)for(let k=0;k<f;k++){
  if(P===W&&k===3&&j<2)continue;
  P.A('jnSash',(k+j*3)%8,L*((j+.5)/m-.5),5.481+3.188*k,.034,2.049,1.961)
 }
 for(const x of [1935.471,1943.364])post(x,s-4.54,h-.05,2.109,.036,frame,'fine');
 // A low aluminium shutter on the bank side, a narrow return below the
 // blue fascia, and an exterior steel stair visible above the gap.
 E.B(-1177.297,3.593,.161,2.554,1.788,.253,'#7894a7','solid',true);
 E.B(-1177.297,2.637,.187,2.608,.186,.551,'#343444','solid',true);
 E.B(-1179.234,2.804,.153,1.433,.189,.438,'#7b7a70','solid',true);
 E.B(-1179.234,1.421,-.158,1.352,2.752,.362,'#d2cfc4');
 for(let k=0;k<25;k++)E.F(-1179.234,.142+k*.104,.036,1.323,.016,'#aaa79f');
 for(let k=0;k<4;k++){
  const h=k*3.188+3.364;
  B.B(5.691,h,.739,2.736,.156,1.554,'#4c565a','solid',true);
  B.B(5.691,h+.599,1.436,2.736,1.086,.161,'#b4b4ab');
  B.B(7.011,h+.599,.738,.157,1.086,1.551,'#b4b4ab');
  if(k===3)break;
  for(let j=0;j<2;j++){
   const y=h+j*1.594,t=j===0?1:-1,v=.856+j*1.041;
   const X=a=>2.941+t*2.483*(a-.5);
   for(let i=0;i<10;i++){
    B.B(X(i/10),y+i*.1594,v,.258,.055,.95,'#454342');
    if(i%3===0)B.B(X(i/10),y+.409+i*.1594,v+.451,.028,.833,.03,frame)
   }
   for(const a of [-.454,.455])B.L(X(0),y-.034,v+a,X(1),y+1.56,v+a,.058,frame);
   B.L(X(0),y+.809,v+.451,X(1),y+2.403,v+.451,.035,frame)
  }
 }
 // The side street starts with a dark blue projecting category board
 // and shallow blue eave. Do not substitute more names from search.
 for(let j=0;j<4;j++){
  const u=(j-1.5)*4.345;
  if(j===1)shop(N,u,4.264,'#696b63');
  else{
   N.B(u,1.473,.098,4.245,2.895,.218,j===0?'#94958e':'#acaaa4');
   for(let k=0;k<19;k++)N.F(u,.222+k*.131,.214,4.201,.011,'#797874')
  }
 }
 N.B(1.482,2.894,.317,14.735,.266,.843,'#2f586b','solid',true);
 N.B(-6.437,3.452,.188,4.579,1.277,.38,'#24365a','fine',true);
 sign('水暖配件',...N.P(-6.437,3.469,.394),4.102,.942,PI,{fg:'#dbdbe9'})
}
function rear({x,z,w,d,h}){
 // Only the roof outline/colour can be read from above. No name, imagined
 // shop, gate, use or signed address in this interior return.
 const y=h-1.394;
 box(x,y*.5,z,w,y,d,'#c7bbaa','wall',4.838);
 for(let s of [-1,1]){
  const X=x+s*(w/2+.066),Z=z+s*(d/2+.23);
  const p=[[x-w/2-.132,y,Z],[x-w/2-.132,h,z],[x+w/2+.132,h,z],[x+w/2+.132,y,Z]];
  if(s>0)p.reverse();
  quad(p,'#a36654','roofTin',[0,0,0,d/6.8,w/4.16,d/6.8,w/4.16,0]);
  quad([[X,y,z-d/2],[X,h,z],[X,y,z+d/2],[X,y,z-d/2]],'#ccc0b2','two');
  box(x,y-.056,Z,w+.35,.135,.159,'#837668','fine');
  const P=planar(x,z+s*d/2,s<0?PI:0);
  for(let i=0;i<12;i++)P.A('jnSash',(i+2)%8,(i-5.5)*w/12,4.739,.033,2.292,1.776)
 }
 box(x,h+.019,z,w+.43,.124,.218,'#975f4b','fine')
}
export function jyCornerFace(b,detail){
 if(b.x===plan.shutter[0]&&b.z===plan.shutter[1]){
  if(!detail)box(b.x,b.h*.5,b.z,b.w,b.h,b.d,'#c1b9aa','wall',2.37);
  return true
 }
 if(b.x<1898||b.x>1943||b.z<1161||b.z>1193)return false;
 const draw=b.x===plan.corner[0]&&b.z===plan.corner[1]?hotel:
  b.x===plan.white[0]&&b.z===plan.white[1]?white:
  b.x===plan.rear[0]&&b.z===plan.rear[1]?rear:null;
 if(!draw)return false;
 if(!detail){tile();riverPaint();draw(b)}
 return true
}
