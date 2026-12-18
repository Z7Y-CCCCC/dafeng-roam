// Huanghai Rd, south bank. Distances in the frontage drawings run west to
// east. A red-roofed walk-up is set BACK behind the two-storey shopfront;
// its roof must not be extruded up from the public fascia. See field notes.
import {box,plane,beam,quad,face} from './gfx.js';
import {PI} from './layout.js';
import {planar} from './streetLife.js';
import {riverPaint,sash,cooler} from './oldJunction.js';
const cream='#e4e0d4',stone='#b3aea4',red='#ba705f',ink='#444947',brick='#a2564a';
const signs=['#643529','#5c4d47','#2e4c6b','#2a4474','#84362f','#694f41','#ded5c5','#394e78','#ddd8cc','#ddd8cc','#9d3538','#443a36','#3c322f','#3c322f','#aaaba6','#a7aba7','#a8aba8','#a33327','#395476'];
const short=['#742e30','#8b2934','#284977','#d79f38','#d79f38','#d79f38','#c99232','#cca13c'];
function pitched(x,z,w,d,y){
 const a=x-w*.5-.381,b=x+w*.5+.381,f=z-d*.5-.429,r=z+d*.5+.429;
 const Y=y+1.666,patch=(p,c)=>quad(p,c,'tile',p.flatMap(([X,h,Z])=>[(X+Z)*.284,h*.523]));
 const A=[a,y,f],B=[b,y,f],C=[b,y,r],D=[a,y,r],L=[a+d*.256,Y,z],R=[b-d*.256,Y,z];
 patch([B,A,L,R],'#ad5f53');patch([D,C,R,L],'#a3534a');
 patch([A,D,L],'#b36655');patch([C,B,R],'#9d5147');
 box(x,Y+.055,z,b-a-d*.5,.149,.234,'#884139','fine');
 for(const [u,v]of [[A,L],[B,R],[C,R],[D,L]])beam(u,v,.097,.098,'#b67760','fine',5);
 box(x,y-.063,z,w+.884,.237,d+.914,brick);
 // Cylinders above the ridge and dark, angled panels are present in gateEastLight,
 // newBlock and cross3. The number of heaters between roof seams is approximate.
 const n=Math.floor((w-4)/4.08);
 for(let j=0;j<n;j++){
  const u=x+(j-(n-1)*.5)*4.087;
  if(j%7===5)continue;
  const h=Y+.477+(j%2)*.073;
  beam([u-1.04,h,z+.147],[u+1.04,h,z+.147],.205,.205,j%3?'#babdb7':'#a9aea9','fine',8);
  quad([[u-.889,h-.974,z+1.691],[u+.889,h-.974,z+1.691],[u+.889,h-.086,z+.167],[u-.889,h-.086,z+.167]],'#435a64','two');
  for(const s of [-1,1])box(u+s*.791,h-.42,z+.207,.065,.772,.064,'#787e79','fine')
 }
}
function walkup(b,rearShop,detail){
 const {x,z,w,d,h}=b,e=h-.445,north=z-d*.5,
  N=planar(x,north,PI),S=planar(x,z+d*.5),units=Math.round(w/4.13),span=w/units;
 if(!detail){
  box(x,e*.5-.041,z,w,e+.082,d,'#e1dfd6','wall',4.79);
  plane(x,.007,z,w+3.182,d+3.09,'#d0cbc1','walk',4.82);
  pitched(x,z,w,d,e);
  const floors=5,rise=(e-.214)/floors;
  for(let l=0;l<floors;l++){
   const base=.159+rise*l,y=base+rise*.536;
   box(x,base+.046,z,w+.133,.226,d+.105,red,'solid');
   if(l>0)box(x,base-.135,z,w+.129,.056,d+.11,'#bdb6a8','fine');
   for(let j=0;j<units;j++){
    const u=-w*.5+(j+.5)*span,k=(l*3+j*13)%11;
    // The attached building in front masks the lowest two floors entirely.
    if(!rearShop||l>=2){
     const service=j%4===1;
     sash(N,k%3?7:k,-u,service?y-.152:y,service?1.417:Math.min(2.385,span-.97),service?1.31:1.727,.116)
    }
    S.A('jnSash',(k+3)%8,u,y,.083,Math.min(span-.654,2.915),1.867);
    S.B(u,y-1.032,.138,Math.min(span-.32,3.071),.142,.378,cream)
   }
   for(const s of [-1,1]){
    const side=planar(x+s*w/2,z,s*PI/2);
    for(const t of [-1,1])side.A('jnSash',(l*3+2+t)%8,t*d*.235,y,.083,1.378,1.693)
   }
  }
  for(let j=0;j<=units;j+=4){
   const u=-w*.5+Math.min(w-.2,j*span+.152);
   N.B(-u,e*.5,.061,.219,e-.103,.172,'#c57e69');
   N.B(-u+.17,e*.5,.117,.084,e,.102,'#baae98')
  }
  box(x,e-.315,z,w+.166,.151,d+.171,'#c58677');
  return
 }
 const low=rearShop?2:0;
 for(let l=low;l<5;l++)for(let j=0;j<units;j++){
  const u=-w*.5+(j+.5)*span,y=.157+(e-.214)*(l+.526)/5;
  if((l*3+j*13)%7<3)cooler(N,-u+(j%4===1?1.36:1.61),y-.422,.292);
  if((j+l)%6===3)N.B(-u,y-.239,.213,2.137,.053,.077,'#aaa9a1')
 }
}
function bay(P,t,W,tag,closed=false){
 if(closed){
  P.B(t,1.398,.056,W-.072,2.733,.137,'#b8b8ae');
  for(let i=0;i<21;i++)P.B(t,.109+.128*i,.135,W-.116,.024,.028,i%2?'#999d99':'#a7a9a6');
  P.B(t,.122,.169,W-.074,.091,.077,ink)
 }else{
  P.A('shoprow',tag%56,t,1.398,.064,W-.103,2.738);
  P.B(t,1.337,.101,.063,2.533,.061,'#454b4b');
  for(const s of [-1,1])P.B(t+s*.116,1.207,.13,.024,.543,.065,'#bcb7a6')
 }
 P.B(t-W*.5+.043,1.469,.128,.151,2.899,.301,'#bab7ab');
 P.B(t,.115,.186,W-.022,.17,.386,stone);
 P.B(t,2.757,.148,W-.021,.105,.369,'#625e59','fine',true)
}
function gable(P,x,width){
 const half=width*.5,foot=6.94,peak=8.457;
 const point=(u,h,d)=>P.P(x+u,h,d);
 for(const s of [-1,1]){
  quad([point(0,foot-.055,.172),point(s*half,foot-.055,.172),point(0,peak,.172)],cream,'two');
  const pts=[point(s*(half+.03),foot,.382),point(0,peak,.382),point(0,peak+.291,.382),point(s*(half+.03),foot+.297,.382)];
  quad(pts,brick,'two');
  quad([pts[2],pts[3],point(s*(half+.03),foot+.297,-1.412),point(0,peak+.291,-1.412)],'#ad6351','two');
  P.B(x+s*half,5.852,.237,.187,3.433,.411,'#dbd9ce','solid',true)
 }
 P.B(x,6.928,.24,width,.214,.298,brick,'solid',true)
}
function apron(b,isShort,detail){
 const {x,z,w,d}=b,N=planar(x,z-d*.5,PI),col=isShort?short:signs,n=col.length,span=w/n;
 if(!detail){
  box(x,3.467,z,w,7.027,d,'#d5d1c4','wall',4.24);
  box(x,6.934,z,w+.292,.181,d+.276,'#ae6457');
  plane(x,.009,z,w+2.37,d+3.826,'#d5d1c5','walk',3.77);
  const count=isShort?2:4,cw=w/count,g=Math.min(5.387,span*1.571);
  for(let i=0;i<count;i++){
   const left=-w*.5+cw*i;
   const start=left+g*.51,end=left+cw;
   gable(N,start,g);
   const L=left+g+.103,R=end-.076;
   N.B((L+R)*.5,6.755,.373,R-L,.269,.967,'#42596c','tile',true);
   N.B((L+R)*.5,6.604,.534,R-L,.106,.728,brick,'solid',true);
   N.B((L+R)*.5,6.957,.292,R-L,.096,.931,'#955449')
  }
  for(let j=0;j<n;j++){
   const t=w*.5-(j+.5)*span;
   bay(N,t,span,j*7+(isShort?2:6),!isShort&&j===14);
   const Y=4.992;
   sash(N,j%3===1?3:j,t,Y+.394,span*.727,1.727,.118);
  }
  // The white pylons and the grey returns remain independent across the gap.
  for(const dir of [-1,1]){
   const E=planar(x+dir*w*.5,z,dir*PI*.5);
   E.B(0,6.446,.051,d,.183,.162,red);
   E.B(0,4.297,.051,d,.148,.153,red);
   E.B(-dir*(d*.5-.141),3.509,.064,.185,6.973,.154,cream);
   E.B(0,.476,.05,d,.773,.139,'#98978f');
   E.B(0,2.657,.091,2.91,2.49,.225,'#a6aaa3','roofTin');
   if(isShort&&dir<0){
    E.B(1.157,3.522,.219,4.848,1.379,.294,'#6b3432','solid');
    E.B(1.157,2.846,.232,4.932,.066,.427,stone)
   }
  }
  return
 }
 for(let i=0;i<n;i++){
  const t=w*.5-(i+.5)*span;
  if(i%4===1)cooler(N,t+1.137,5.275,.308);
  if(i%2)N.B(t,5.558,.183,span*.749,.046,.087,'#a7a795')
 }
}
// Colour backing of the physical sign bands follows the documented survey.
// Only the civic compiler paints words. A blank interval stays blank.
function boards(b,isShort){
 const {x,z,w,d}=b,N=planar(x,z-d*.5,PI),col=isShort?short:signs;
 const span=w/col.length;
 for(const [j,c]of col.entries()){
  const t=w*.5-(j+.5)*span;
  N.B(t,3.464,.197,span-.017,1.257,.368,c,'solid',true);
  N.B(t,2.809,.228,span-.021,.044,.411,'#777369','fine',true);
  if(!isShort&&j===17)N.B(t,4.346,.19,span-.126,.697,.36,c)
 }
}
// On Yuhong Rd the old grey street wall has a service stack, projecting
// grilles and a closed pair of white shutters. The shutter is not a shop.
function southRow(b,detail){
 const {x,z,w,d,h}=b,N=planar(x,z-d/2,PI),rise=(h-4.27)/4;
 if(!detail){
  box(x,h*.5-.01,z,w,h+.044,d,'#b9b7ae','wall',4.21);
  box(x,h+.127,z,w+.537,.293,d+.436,'#b3b2a9');
  plane(x,.007,z,w+2.79,d+3.151,'#d4d0c8','walk',4.16);
  const breaks=[-18,-8.6,-3.36,3.45,9.67,14.37,18],col=['#38322e','#22396b','#878681','#302e2c','#d3d1ca','#8e372b'];
  for(let i=0;i<6;i++){
   const L=breaks[i],R=breaks[i+1],n=i===5?1:2,span=(R-L)/n;
   for(let j=0;j<n;j++)bay(N,-L-(j+.5)*span,span,i*8+j*3,i===4);
   N.B(-(L+R)*.5,3.427,.202,R-L-.033,1.24,.341,col[i],'solid',true);
   if(i===2)N.B(-(L+R)*.5,3.421,.38,R-L-.132,1.119,.018,'#a19f92','wall')
  }
  for(const u of [-10.59,.431,10.297]){
   N.B(u,(h+4.07)/2,.057,.781,h-4.07,.159,'#555751');
   for(let j=0;j<4;j++)N.B(u,4.19+j*rise,.174,.846,.185,.325,'#a9a49a')
  }
  for(let l=0;l<4;l++)for(let j=0;j<12;j++){
   const u=(j-5.5)*3,y=4.19+rise*(l+.518),grille=(j*7+l*11)%5>0;
   sash(N,grille?3:j,u,y,j%3===1?1.527:2.021,1.557,grille?.241:.097);
   if(grille)for(const s of [-1,1])N.B(u+s*(j%3===1?.794:1.038),y,.153,.067,1.601,.268,stone);
   face(x+u,y,z+d*.5+.026,2.275,1.576,'#dbd1c8','screenGlass')
  }
  for(const side of [-1,1]){
   const P=planar(x+w*.5*side,z,side*PI/2);
   for(let j=-1;j<=1;j++)for(let l=0;l<4;l++)P.A('jnSash',(j+4+l)%8,j*3.679,4.26+rise*(l+.503),1/12,1.742,1.61)
  }
  return
 }
 for(let l=0;l<4;l++)for(let j=0;j<12;j++){
  const u=(j-5.5)*3,y=4.19+rise*(l+.518);
  if((j+2*l)%4===2)cooler(N,u+.848,y-.795,.467)
 }
 for(const t of [-14.69,-5.721,7.364,13.428]){
  N.B(t,10.182,.238,.08,11.577,.123,'#b9b8ac');
  for(let l=0;l<4;l++)N.B(t,4.684+l*rise,.23,.139,.08,.188,'#686961')
 }
}
export function hdStreetHouse(b,detail){
 const {x,z}=b;
 if(x===3131&&z===945.4){
  riverPaint();
  const depth=b.d-7.48,shop={...b,z:z-depth*.5,d:7.48};
  walkup({...b,z:z+3.74,d:depth},true,detail);
  apron(shop,true,detail);
  if(!detail)boards(shop,true)
 }else if(x===3184&&z===938.73){
  riverPaint();apron(b,false,detail);
  if(!detail)boards(b,false)
 }else if(x===3184&&z===950||x===3183&&z===982||x===3131&&z===982){
  riverPaint();walkup(b,z===950,detail)
 }else if(x===3071&&z===1219){
  riverPaint();southRow(b,detail)
 }else return false;
 return true
}
