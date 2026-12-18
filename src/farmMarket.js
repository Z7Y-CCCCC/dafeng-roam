// A public wet-market hall and its smaller produce annex. Roof centroids are
// mapped, aisle widths, stall divisions, prices and labels are creative dressing.
import {PI,TAU,plane,box,beam,post,oval,ring,quad,face,labelFace,sign,ao,chunkGroup,shade,seeded} from './siteKit.js';
import {mound} from './market.js';
import {planar} from './streetLife.js';
const green='#226558',teal='#267570',jade='#559b82',cream='#f3e5c7',milk='#f3eee2',slate='#48555a',iron='#676963',oak='#ac7a4a',lamp='#ffefbc',red='#b6442d';
const cols=['#ca4b2a','#ec8e28','#e9cb62','#558037','#f98263','#595482','#679a4c','#d65537','#467a35','#73395c','#fada4d','#75527c','#e5bc85','#fff1cf','#da9453','#966953'];
function dried(t){
 const r=seeded(3022+t*333);
 return chunkGroup(()=>{
  const egg=t===12,bean=t===14,mushroom=t===15,n=egg?10:bean?14:6,m=egg?8:bean?11:5;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   let x=(i-(n-1)/2)*1.524/n,z=(j-(m-1)/2)*1.176/m,y=.038+r()*.043;
   if(t===13){
    box(x,.103,z,.236,.166,.215,shade('#fff1d6',.91+r()*.154),'litWall');
    box(x,.188,z,.204,.014,.189,'#fff1d9','litWall')
   }else if(mushroom){
    const c=shade('#986342',.643+r()*.582);
    post(x,z,y,.116,.047,'#ffe5b5','litWall',6);
    beam([x,y+.086,z],[x,y+.155,z],.114,.092,c,'litWall',8);
    beam([x,y+.155,z],[x,y+.206,z],.092,.019,shade(c,1.501),'litWall',8);
    oval(x,y+.206,z,.021,.023,'#c79567','litWall',7)
   }else{
    if(bean){x+=.05*(r()-.5);z+=.05*(r()-.5);y+=Math.max(0,.17-Math.hypot(x,z)*.26)}
    const C=shade(cols[t],.778+r()*.581),a=egg?.066:.054,H=egg?.178:.1;
    let stack=egg?[[0,.49],[.19,.869],[.47,1],[.8,.763],[.969,.36],[1,.01]]:[[0,.57],[.44,.979],[.89,.783],[1,.04]];
    for(let u=1;u<stack.length;u++){
     let [h,w]=stack[u-1],[H1,W]=stack[u];
     beam([x,y+H*h,z],[x,y+H*H1,z],w*a,W*a,shade(C,.636+H1*.566),'litWall',egg?7:5)
    }
   }
  }
 },false)
}
function trays(k,models,x,z,t,s,board){
 const W=1.723,D=1.377;
 box(x,1.056,z,W,.237,D,'#384a3c','litWall');
 box(x,1.149,z,W-.126,.076,D-.11,shade(cols[t],.4),'litWall');
 for(let m of [-1,1]){
  box(x+m*(W*.5-.031),1.173,z,.062,.194,D,jade,'litWall');
  box(x,1.168,z+m*(D*.5-.046),W,.176,.092,'#396755','litWall');
  for(let i=-3;i<=3;i++)box(x+i*.238,1.184,z+m*D*.5,.125,.047,.017,'#203a36','fine')
 }
 k.instance(models[t],x,z,1.162,34.15,12,0);
 const f=board+s*.145;
 box(x,.861,f,.733,.358,.069,cream);
 labelFace('produceTag',t,x,.861,f+.041*s,.714,.353,s>0?0:PI)
}
function scale(x,z,s,id){
 box(x,1.213,z,.587,.215,.506,'#9fa8a1','litWall');
 box(x,1.362,z,.673,.058,.558,'#c0c4c1','litWall');
 box(x,1.623,z-.19*s,.049,.842,.071,iron);
 box(x,2.028,z-.19*s,.57,.236,.134,'#bfd1c2','litWall');
 for(let u of [-1,1])labelFace('laneWeigh',id%4,x,2.028,z-.19*s+.073*u,.52,.19,u>0?0:PI)
}
function shadeLamp(x,z,y){
 post(x,z,y+.071,.762,.017,slate,'fine',6);
 beam([x,y-.106,z],[x,y+.052,z],.291,.102,'#b84228','litWall',12);
 post(x,z,y-.193,.089,.161,lamp,'litDecor',10);
 plane(x,.103,z,6.207,6.118,'#fff','lightCone')
}
const goods=[
 [6,7,8,9,6,7],[0,2,4,1,10,11],[12,14,15,14,12,15],[13,13,12,12,13,13],
 [9,6,8,7,8,6],[0,1,2,3,4,11],[14,15,14,13,15,14],[12,15,12,15,12,15]
];
function stall(k,lib,x,z,id,small){
 const W=small?5.507:5.742,D=small?2.16:3.191;
 const tone=[green,'#26665d','#9e5b31','#5a8047','#346579'][id%5];
 k.solid(x,.544,z,W,.978,D,tone,'litWall');
 box(x,.265,z,W+.046,.165,D+.094,'#687370');
 box(x,.97,z,W+.17,.128,D+.17,milk,'litWall');
 for(let s of [-1,1]){
  const a=s<0?PI:0;
  if(small&&s<0)continue;
  let V=z+s*(small?.286:.819);
  for(let j=-1;j<=1;j++){
   let U=x+j*1.803,t=goods[id][j+1+(s<0?3:0)];
   trays(k,lib,U,V,t,s,z+s*D*.5)
  }
  if(!small||s>0){
   let F=z+s*(D*.5+.062);
   box(x,.522,F,4.905,.055,.067,'#a0c2a2','fine');
   box(x,.439,F,3.08,.031,.062,'#a7ccab','fine')
  }
  shadeLamp(x+s*1.753,z,2.663)
 }
 if(!small)scale(x+.859,z,1,id);else scale(x-.886,z-.731,1,id);
 for(let s of [-1,1]){
  const U=x+s*2.709;
  post(U,z,1,2.687,.044,'#9ab2ae','fine',7);
  box(U,2.725,z,.163,.337,.179,tone)
 }
 box(x,3.32,z,W,.663,.145,tone,'litWall');
 box(x,3.675,z,W+.154,.095,.328,cream);
 const line=['鲜蔬直供','四季时果','干货禽蛋','豆制品','时令蔬菜','本地鲜果','南北干货','禽蛋鲜菇'];
 for(let s of [-1,1])sign(line[id%8],x,3.317,z+s*.098,2.975,.538,s>0?0:PI,{fg:'#fffbda'});
 plane(x,.094,z,W+1.69,D+1.89,'#fff','lowAO')
}
function hall(k,b,models,main){
 const {x,z,w,d}=b,ceiling=4.437;
 plane(x,.068,z,w+.43,d+.418,'#e9e6dc','laneChip',6.57);
 box(x,ceiling,z,w+.545,.28,d+.553,main?'#d3dfd9':'#a9bcb9','litWall');
 for(let s of [-1,1]){
  const F=z+s*d*.5,X=x+s*w*.5;
  for(let u of [-1,1]){
   const W=(w-6.092)*.5,D=(d-(main?5.176:3.954))*.5;
   const U=x+u*(w-W)*.5,V=z+u*(d-D)*.5;
   k.solid(U,1.967,F,W,3.977,.28,milk,'laneChip',3.561);
   k.solid(X,1.967,V,.28,3.977,D,teal,'laneChip',3.48);
   for(let i of [-1,1]){
    box(U,2.162,F+i*.184,W-.328,2.032,.103,'#879fa7','screenGlass');
    box(U,1.138,F+i*.216,W-.171,.142,.151,teal);
    for(let l=-2;l<=2;l++)box(U+l*(W-.268)/5,2.185,F+i*.246,.063,2.077,.073,'#e5e6dc');
    box(X+i*.162,2.161,V,.085,2.126,D-.396,'#8ea9a7','screenGlass');
    for(let l=-2;l<=2;l++)box(X+i*.251,2.161,V+l*(D-.323)/5,.078,2.197,.076,cream,'fine')
   }
   box(x+u*3.102,1.871,F,.408,3.766,.488,teal);
   box(X,1.869,z+u*(main?2.646:2.052),.488,3.775,.311,green)
  }
  box(x,3.922,F,w+.681,.898,.787,teal,'litWall');
  box(X,3.954,z,.767,1.033,d+.924,teal,'litWall');
  box(x,3.248,F+s*.806,w+.733,.135,1.789,'#5f9b8a');
  box(X+s*.756,3.317,z,1.742,.133,d+.749,'#5a9386');
  box(X+s*1.491,3.251,z,.086,.068,d+.607,lamp,'litDecor');
  box(x,3.176,F+s*1.595,w+.605,.097,.064,lamp,'litDecor');
  sign(main?'恒生农贸市场':'鲜蔬水果',x,3.946,F+s*.413,main?8.73:5.86,.868,s>0?0:PI,{fg:'#fffbdd'});
  sign(main?'恒生农贸市场':'鲜蔬水果',X+s*.403,3.941,z,main?8.529:5.76,.949,s*PI*.5,{fg:'#fffbdd'});
  plane(X+s*1.57,.058,z,6.183,6.734,'#fff','lightCone');
  for(let i=-1;i<=1;i++)box(x+s*3.427,4.241,z+i*d*.326,5.342,.084,.141,lamp,'litDecor')
 }
 for(let i=-2;i<=2;i++){
  box(x,4.073,z+d*.196*i,w,.374,.14,'#bac4b9');
  box(x+i*w*.19,4.027,z,.147,.401,d,'#b5c2b8')
 }
 if(main){
  let h=13.46;
  box(x,4.484+h/2,z,w,h,d,'#d5cec3','laneChip',3.86);
  for(let s of [-1,1]){
   face(x,11.281,z+s*(d/2+.037),w-.239,h-.327,'#eee7dc','tenement0',s>0?0:PI,1,4/6);
   face(x+s*(w/2+.035),11.281,z,d-.26,h-.327,'#efe1cc','tenement0',s*PI*.5,1.5,4/6)
  }
  box(x,18.04,z,w+.483,.232,d+.574,'#ece4d2');
  let order=[0,4,1,5,6,2,3,7],id=0;
  for(let j of [-1,1])for(let s of [-1,1])for(let v of [4.865,10.052])stall(k,models,x+s*4.779,z+j*v,order[id++],false);
  // A separate double-sided sign over each bank, clear of the walking plane.
  for(let [u,v,t]of [[-4.7,-7.34,0],[4.7,-7.34,1],[-4.7,7.38,2],[4.7,7.38,3]]){
   let X=x+u,Z=z+v;
   for(let s of [-1,1])post(X,Z+s*1.023,3.31,.926,.016,slate,'fine',5);
   box(X,3.018,Z,.084,.934,2.789,'#e2d7ba');
   for(let s of [-1,1])labelFace('farmHang',t,X+s*.046,3.019,Z,2.752,.922,s*PI*.5)
  }
  for(let s of [-1,1]){
   const qz=z+2.44*s;
   box(x+s*5.341,.253,qz,1.729,.323,1.248,'#bb835c');
   k.wall(x+s*5.341,qz,1.749,1.255,.572);
   for(let j=-1;j<=1;j++)box(x+s*5.341+j*.532,.519,qz,.469,.393,1.121,['#709472','#c7a373','#dc7848'][j+1],'litWall')
  }
  for(let j of [-1,1]){
   const u=x+7.664*j;box(u,1.786,z-d*.5+.317,2.098,1.649,.144,green);
   labelFace('laneNotice',2,u,1.783,z-d*.5+.405,1.953,1.416)
  }
 }else{
  for(let j of [-1,1])for(let s of [-1,1])stall(k,models,x+s*5.461,z+j*3.372,j===s?1:5,true);
  box(x,4.597,z,w+.84,.275,d+.83,'#5e8b89','roofTin',4.307)
 }
 for(let i=0;i<4;i++){
  const t=i*PI/2,s=Math.round(Math.sin(t)),c=Math.round(Math.cos(t));
  k.s.quarterGates.push({name:main?'恒生农贸市场':'果蔬附厅',way:b.way,x:x+s*w*.5,z:z+c*d*.5,dx:s,dz:c})
 }
 k.name(main?'恒生农贸市场':'恒生 · 果蔬附厅',x,z,w+.119,d+.132)
}
export function farmMarket(k,model){
 const {rows,P,mark,walk}=model;
 const m=Array.from({length:16},(_,t)=>t<12?mound(t):dried(t));
 const main=rows.find(b=>b.kind==='market'),annex=rows.find(b=>b.kind==='annex');
 hall(k,main,m,true);hall(k,annex,m,false);
 const {x,z}=main;
 mark('恒生农贸市场 · 西口',2125.11,541.04,1.648,.127);
 mark('菜场 · 时蔬摊',2144.17,541.21,-.662,-.055);
 mark('果蔬附厅 · 鲜果摊',2171.63,539.22,2.22,-.113);
 mark('早市 · 两厅之间',2157.38,550.52,-.254,.044);
 walk(6,[2144.1,525.21],[2143.69,551.89],[2143.84,559.939]);
 walk(3,[2129.794,540.83],[2142.5,540.663],[2157,540.61]);
 walk(4,[2157.92,517.15],[2157.8,538],[2157.41,558.16]);
 walk(3,[2161.1,538.98],[2183.75,538.91]);
 for(let [a,b,idx,yaw]of [[2138.2,534.02,2,2.815],[2149.41,534.112,5,.294],[2137.41,549.54,6,1.372],[2149.37,549.12,3,2.649],[2166,540.23,5,2.845],[2178.1,538.192,7,.12]]){
  const [u,v]=P(a,b);
  k.s.standers.push({x:u,z:v,angle:yaw,idx})
 }
}

