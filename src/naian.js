// The city park on Xingfu East Street, not the memorial in Baiju.
// Paired walks, the gate silhouette and the cluster lights follow public views.
// Architectural intervals and the detailed arrangement remain illustrative.
import {T,mats,material,grain,canvas,box,beam,post,plane,oval,ring,face,quad,strip,shade,sign,atlas,labelFace,F,PI,TAU,seeded,hip,railing,planter,nightPaint} from './siteKit.js';
import {park,gazebo} from './parkGround.js';
import {naianArt,lampCrown,galleryTrim} from './parkDetail.js';
import {trailLamp,willow,nearPath} from './outdoors.js';
import {sedge,fountain,lotusBatch,flock} from './blueHours.js';
const ash='#e4dac9',warm='#c2b098',ink='#453e37',bronze='#99703a',gold='#d7b26b',cream='#f4ead3',light='#fff3ba',blue='#293e4c',red='#9d4c39';
const kai='KaiTi,STKaiti,"Microsoft YaHei",serif';
function globe(x,y,z,R,C=light,m='litDecor',n=8){
 for(let i=0;i<6;i++){
  let f=i=>Math.PI*(i/6-.5);
  beam([x,y+R*Math.sin(f(i)),z],[x,y+R*Math.sin(f(i+1)),z],Math.max(.004,Math.cos(f(i))*R),Math.max(.004,Math.cos(f(i+1))*R),C,m,n)
 }
}
function crownLight(k,x,z,H=6.22){
 const c='#bf9752',d='#a27536';
 lampCrown(x,z,H);
 post(x,z,.052,.158,.339,'#968876','slate',9);post(x,z,.193,.6,.222,d,'solid',9);
 beam([x,.51,z],[x,H-.981,z],.149,.102,c,'solid',9);
 for(let y of [.82,.902,H-1.31,H-1.21,H-.932,H-.76])post(x,z,y,.052,.208,gold,'fine',10);
 for(let i=0;i<6;i++){
  const a=i*PI/3,point=(u,h)=>[x+Math.sin(a)*u,H+h,z+Math.cos(a)*u];
  for(let j=0;j<4;j++){
   const p=t=>point(.127+t*.712,-1.148+.784*t*t-.243*t);
   beam(p(j/4),p((j+1)/4),.036,.036,c,'fine',6)
  }
  let [X,y,Z]=point(.839,-.597);
  post(X,Z,y-.043,.162,.079,d,'solid',7);
  globe(X,y+.305,Z,.203)
 }
 beam([x,H-1.13,z],[x,H-.767,z],.147,.237,d,'solid',10);
 post(x,z,H-.6,.53,.068,gold,'solid',8);globe(x,H+.066,z,.283);
 plane(x,.134,z,H*1.85,H*1.84,'#ffffd9','lightCone');k.circle(x,z,.179)
}
function gate(p){
 const {k,r,s}=p;
 const [x,z]=p.pad(3221,20.22,60,54,.098,'#ffefdb','plaza');
 s.parkBuildings=[[x-12,z,13.8,4.981,'#b5a386'],[x+12,z,13.8,4.981,'#b5a386']];
 const Y=.099;
 plane(x,.106,z,6.15,53.712,'#d49682','walk',3.119);
 for(let a of [-1,1])for(let t of [5.1,7,9.1,18.7])plane(x+a*t,.108,z,.144,53.76,'#d4b992','base');
 const glaze='#d9d6c1',stone=['#d1c3ae','#ddd2bf','#c4b5a1','#dfd3c3','#dbcab6'];
 const B=z-3.62;
 function arch(x,z,y,a,b,w,d,segments=21,full=false){
  const len=full?TAU:PI,pt=(j,u,v)=>[x+Math.cos(len*j/segments)*(a+u),y+Math.sin(len*j/segments)*(b+u),z+v];
  for(let j=0;j<segments;j++){
   const l=j+.011,h=j+.989,c=stone[~~(r()*5)];
   for(let sign of [-1,1]){
    const v=sign*d/2,q=[pt(l,0,v),pt(l,w,v),pt(h,w,v),pt(h,0,v)];
    quad(sign===1?q:q.reverse(),c,'naianAshlar',[0,0,.57,0,.57,.45,0,.45]);
    const u=sign===1?w:0,t=[pt(l,u,-d/2),pt(h,u,-d/2),pt(h,u,d/2),pt(l,u,d/2)];
    quad(sign===1?t:t.reverse(),shade(c,.87),'naianAshlar');
    if(j%3===0)beam(pt(l,w*.77,v*1.004),pt(h,w*.77,v*1.004),.017,.017,'#ffe5a6','litDecor',4)
   }
  }
 }
 const column=(X,Z,w,d,H)=>{
  let n=Math.ceil(H/.658);
  for(let i=0;i<n;i++)box(X,Y+(i+.5)*H/n,Z,w-.007,H/n-.009,d,stone[~~(r()*5)],'naianAshlar',1.637);
  k.wall(X,Z,w,d,H+.134);
  for(let t of [-1,1]){
   const x1=X+t*(w*.5-.023);
   box(x1,H*.49,Z+d*.5+.013,.019,H*.976,.033,'#998675','fine')
  }
 };
 for(let j of [0,1]){
  const Q=B-2.642*j;
  for(let a of [-1,1]){
   const X=x+a*3.664;
   column(X,Q,.913,.991,7.196);
   if(!j){
    box(X,2.994,Q+.564,.276,.77,.224,ink);
    box(X,3.07,Q+.677,.178,.429,.067,light,'litDecor');
    box(X,3.477,Q+.586,.38,.088,.379,bronze);
    for(let i=0;i<9;i++){
     let Z=Q-2.44-i*.288;
     post(X,Z,.131,2.49+.13*Math.sin(i*.509),.018,'#2d3738','solid',5)
    }
    k.wall(X,Q-3.54,.114,2.74,2.763)
   }
   beam([X,7.084,B],[X,7.084,B-2.638],.11,.113,'#998770','solid',6)
  }
  arch(x,Q,7.272,3.207,3.812,.909,.987,21);
  arch(x,Q+.518,11.173,1.206,1.576,.542,.466,29,true)
 }
 for(let a of [-1,1]){
  const X=x+a*8.124;
  arch(X,B,5.983,1.964,2.33,.714,.785,17);
  arch(x+a*4.863,B,6.797,.673,.827,.459,.626,16,true);
  for(let j of [-1,1])column(X+j*2.321,B,.697,.78,5.888);
  const Q=x+a*12.419;
  k.solid(Q,2.942,B-2.368,13.21,5.72,4.79,'#cdbca5','naianAshlar',1.78);
  box(Q,5.829,B-2.36,13.269,.139,5.12,'#f0debe');
  for(let n=0;n<4;n++)box(Q,1.353+n*1.053,B+.055,13.259,.028,.031,'#8c7d68','fine');
  for(let n=0;n<8;n++)box(Q+(n-3.5)*1.679,3.232,B+.056,.027,5.105,.035,'#93816d','fine');
  box(X,2.836,B+.139,3.829,2.847,.222,'#eff4ff','naianGlass');
  for(let j=-1;j<2;j++)box(X+j*1.24,2.84,B+.271,.045,2.826,.041,glaze);
  box(X,3.167,B+.269,3.798,.057,.042,glaze);
  box(X,2.021,B+.269,3.798,.052,.041,glaze);
  for(let h of [1.371,4.293])box(X,h,B+.224,3.901,.093,.174,'#dfdac9','naianAshlar');
  for(let i of [-1,1])box(X+i*1.903,2.812,B+.267,.091,2.966,.09,glaze);
  for(let j=0;j<7;j++){
   const w=.472+j*.045,X1=X+a*(2.076+j*.475),h=2.843-1.813*Math.sqrt(j/6);
   box(X1,h*.5,B+.342,w,h,.533,ash,'naianAshlar',1.74)
  }
  let V=x+14.84*a;
  sign(a>0?'施耐庵公园':'大丰烈士陵园',V,4.594,B+.171,7.396,1.284,0,{font:kai,gold:true,shadow:true});
  if(a>0)sign('SHI NAIAN   PARK',V,3.35,B+.171,6.964,.539,0,{fg:'#634935',shadow:false});
  sign('施耐庵公园',V,3.977,B-4.783,7,.89,PI,{fg:'#fff0c4',font:kai});
  k.solid(V,1.366,B+.622,6.926,.542,1.122,'#49483f','slate',2.16);
  k.solid(V,.686,B+.493,6.56,1.267,.967,'#b7aa90','naianAshlar',2.12);
  box(V,1.65,B+.63,6.69,.064,1.08,'#68804b','hedge',2.16);
  for(let i=0;i<9;i++)sedge(V+(i-4)*.721,B+.649,.561,1,1.578,r()*.25);
  crownLight(k,x+a*21.57,B+4.517,7.112);
  const U=x+2.812*a;
  beam([U,.159,B+1.277],[U,.978,B+1.277],.257,.421,'#ba9d6b','solid',10);
  post(U,B+1.277,.887,.157,.476,'#bca673','slate',13);
  sedge(U,B+1.277,.655,1,1.008);k.circle(U,B+1.25,.436);
  for(let i=0;i<7;i++){
   let u=x+a*(19.539+i*1.491);
   post(u,B-1.874,0,2.461,.068,blue,'fine',6);
   for(let v=0;v<7;v++)post(u+a*v*.217,B-1.874,0,2.026,.018,blue,'fine',5)
  }
  for(let h of [.29,1.71])box(x+a*24.54,h,B-1.881,10.17,.048,.049,blue);
  k.wall(x+a*24.54,B-1.88,10.17,.112,2.218,-1,'rail');
 }
 p.mark('施耐庵公园 · 幸福东大街南门',3221,44.72,0,.172,.098,[58,39],'石拱门');
 k.name('施耐庵公园 · 南门广场',x,z-3.9,54,28);
 p.stand(3229,2,['中心大道  ↑','←  梅园','滨水区  →'])
}
function avenues(p){
 const {k}=p;
 // Two lanes flank the long landscaped median. A break at each cross path
 // allows changing sides and crossing the public road, not phasing through it.
 p.route([[3221,46.4],[3221,11],[3221,-4],[3216.5,-23],[3216.5,-73],[3216.5,-123],[3216.5,-140],[3221,-150]],6.1,'plaza','#e8e2d6');
 p.route([[3221,10],[3225.5,-23],[3225.5,-70],[3225.5,-121],[3225.5,-139],[3221,-150]],6.1,'plaza','#eee7df');
 p.route([[3221,-148],[3221,-154]],9.83,'plaza');
 p.arc(3221,-161.55,15.8,9.86,.327,true);
 p.route([[3221,-168.75],[3221,-178.71]],9.8,'street','#cdced2',false,.019);
 p.route([[3221,-178.7],[3221,-191],[3216.5,-207],[3216.5,-239],[3216.5,-270],[3221,-276]],6.56,'plaza');
 p.route([[3221,-178.7],[3221,-191],[3225.5,-207],[3225.5,-239],[3225.5,-270],[3221,-276]],6.56,'plaza');
 p.route([[3221,-330],[3221,-393]],7.57,'plaza');
 for(let [a,b]of [[-21,-53],[-62,-87],[-99,-137],[-206,-225],[-235,-265]]){
  const [x,z]=p.O(3221,(a+b)*.5);
  box(x,.122,z,2.438,.245,a-b,'#c9c7b2','walk',3.23);
  box(x,.287,z,2.012,.279,a-b-.323,'#b9d88c','hedge',2.14);
  for(let j=0;j<a-b-2;j+=1.171){
   const X=x+Math.sin(j*2)*.357,Z=a-p.s.z-j-1.141;
   sedge(X,Z,.724,j%3<1.73?1:0,.288,p.r()*2.87)
  }
  p.keep(3221,(a+b)*.5,3.48,a-b+.5)
 }
 for(let sign of [-1,1]){
  for(let i=0;i<23;i++){
   let Z=-10-i*11.76;
   if(Math.abs(Z+164)<26||Math.abs(Z+90)<7||Math.abs(Z+56)<7||Math.abs(Z+233)<5||Math.abs(Z+45)<3)continue;
   let [x,z]=p.O(3221+sign*10.271,Z);
   if(i%3===0)crownLight(k,x,z,5.482);else k.tree(x,z,8.211+p.r()*3.701,3.863+p.r()*.933,false);
   p.keep(3221+sign*10.271,Z,4.51)
  }
 }
 for(let z of [-58,-93,-230])p.route([[3216.49,z],[3225.53,z]],5.827,'walk');
 for(let z of [-64,-106,-242])for(let a of [-1,1])p.benches(3221+a*8.43,z,-a*PI/2);
 k.name('施耐庵公园 · 中心大道',0,-111,18,134);
 k.name('施耐庵公园 · 跨河桥',0,-199.4,10,16,.34);
 p.mark('施耐庵公园 · 中心大道',3216.5,-17.89,.024,.069,0,0,'双行林道');
 p.mark('施耐庵公园 · 跨河桥',3221,-158.23,.025,.018,.498,0,'滨水')
}
function culture(p){
 const {k,r,s}=p;
 let [x,z]=p.pad(3194,-29,27.49,18.2,.143,'#ededdf','walk');
 // A public, open-sided reading gallery. No claim of a surveyed exhibition interior.
 s.parkBuildings.push([x,z-1.414,25,11,'#b58968']);
 hip(x,4.223,z-1.194,26.874,11.69,2.548,'#57615a','roofTin');
 for(let a of [-1,1])for(let j=-3;j<=3;j++){
  let u=x+j*4.069,v=z-1.27+a*4.767;
  post(u,v,.117,4.069,.193,'#843e2d','solid',9);k.circle(u,v,.189);
  post(u,v,.115,.341,.269,'#a9a699','slate',9);
  box(u,3.971,v,.583,.247,.526,'#ddae66');
  if(j<3)box(u+2.036,3.874,v,4.02,.288,.223,'#87432f')
 }
 box(x,2.03,z-5.222,24.691,3.777,.212,'#cfbaa1','wall',4.5);k.wall(x,z-5.221,24.62,.214,4.144);
 for(let j=-3;j<=3;j++){
  let X=x+j*3.451,Z=z-5.044;
  box(X,2.214,Z,3.274,2.491,.174,'#693f2c','deckTimber',2.13);
  labelFace('naianPrint',j+3,X,2.255,Z+.099,2.911,2.126)
 }
 galleryTrim(x,z);
 sign('水 浒 文 化',x,3.676,z+3.97,5.217,.797,0,{font:kai,fg:'#ecd598',bg:'#483527'});
 for(let v of [-7.91,7.91])k.seat(x+v,z-2.952,0,.151);
 for(let a of [-1,1]){
  let u=x+a*4.07,v=z+3.511;
  post(u,v,2.921,.306,.124,gold,'solid',7);globe(u,2.834,v,.266,'#e97944','litDecor');
  post(u,v,2.389,.232,.031,'#ac4d2f','fine',5)
 }
 p.route([[3216.5,-16],[3207,-12],[3193,-14],[3189,-19],[3188,-29]],3.69);
 p.route([[3188,-18],[3175,-9],[3172,8],[3181,11],[3201,6],[3221,3]],3.125);
 p.mark('施耐庵公园 · 水浒文化廊',3192.3,-17.103,.154,.107,0,0,'陈设示意');k.name('施耐庵公园 · 水浒文化廊',x,z,27.56,19);
 p.route([[3225.5,-26],[3236,-34],[3252,-39],[3277,-39],[3306,-44],[3326,-56],[3344,-84],[3345,-116],[3343,-139],[3341,-144.41]],4.447);
 p.route([[3225.5,-93],[3240,-93],[3248,-96],[3253,-83],[3263,-60],[3277,-39]],4.448);
 p.route([[3248,-96],[3249,-110],[3261,-122],[3286,-127],[3297,-124],[3296,-137],[3297,-144.43],[3260,-147],[3221,-150]],3.994);
 p.arc(3321,-144.43,39.07,4.183,.931);p.route([[3297,-144.43],[3301.56,-144.43]],4.052);
 p.route([[3340.32,-144.43],[3344.4,-137.58]],3.852);
 p.mark('施耐庵公园 · 湖边石径',3255,-77.16,1.288,.018,0,24,'东南水岸');
 p.mark('施耐庵公园 · 柳岸小桥',3306.47,-144.43,1.595,.026,.571,0,'东岸');
 for(let [X,Z]of [[3267,-59],[3250,-105],[3294,-120],[3307,-52],[3339,-96],[3325,-89]]){const [x,z]=p.O(X,Z);if(!p.wet(x,z))willow(k,x,z,7.88+r()*3.12,4.42)}
 let [U,V]=p.O(3294,-84);
 fountain(k,p.root,U,V,32.5,8.218,.829,.014);flock(k,p.root,U,V,21.35,14.2,3,2.349);
 lotusBatch(k,U-11,V-19,17.1,8.478,212,.015,p.wet);
 p.mark('施耐庵公园 · 音乐喷泉',3279.11,-48.746,.414,.064,0,28,'湖畔');
 p.stand(3248,-89.8,['滨水区  →','←  中心大道'],PI*.5)
}
function western(p){
 const {k,r}=p;
 p.route([[3216.5,-93],[3201,-93],[3185,-95],[3174,-95]],4.313);
 p.route([[3221,-149],[3179,-146],[3160,-138],[3157,-127],[3154,-113]],3.766);
 p.route([[3153,-113],[3169,-108],[3174,-95],[3167,-83],[3154,-79],[3141,-85],[3138,-96],[3143,-108]],4.27,'plaza','#f0ddbf',true);
 p.route([[3154,-79],[3155,-57],[3156,-22],[3157,14],[3165,14],[3175,11],[3193,7]],4.007);
 p.route([[3156,-59],[3136,-60]],3.955);
 p.arc(3127.04,-60,18.721,4.08,.624);
 p.route([[3117.72,-60],[3106,-64],[3100,-83],[3096,-111],[3098,-140],[3118,-143]],3.81);
 p.route([[3117.68,-60],[3114,-58],[3114,-25],[3104,-24]],3.478);
 p.route([[3117.99,-140],[3118,-116],[3117,-89],[3112,-66]],3.48);
 p.mark('施耐庵公园 · 梅园',3156.665,-79.164,-.06,.139,0,[48,50],'西侧花径');
 p.mark('施耐庵公园 · 西支河',3142.86,-59.87,-1.607,.032,0,0,'小木桥');
 p.grove(3156,-96,14.106);
 for(let a=0;a<17;a++){
  let t=a*2.4,L=2.1+Math.sqrt(a)*2.382,[x,z]=p.O(3156+Math.sin(t)*L,-96+Math.cos(t)*L);
  const h=3.397+r()*3.11;
  for(let j=0;j<5;j++){
   let q=t+1.257*j,u=x+1.823*Math.cos(q),v=z+1.846*Math.sin(q);
   beam([x,.33*h,z],[u,h*.73,v],.083,.026,'#835e47','bark',6);
   for(let n of [0,1])face(u,h*.73,v,3.74,3.59,'#f8f4e5','plum',q+n*PI*.5)
  }
  post(x,z,0,h*.5,.118,'#6a4d3c','bark',7);k.circle(x,z,.121);
  (k.s.weatherTrees??=[]).push([x+k.s.x,z+k.s.z,3.46])
 }
 const [X,Z]=p.O(3152,-83.93);k.solid(X,.65,Z,2.391,1.381,.833,'#ccc0aa','slate',2.58);
 sign('梅 园',X,.899,Z+.428,1.738,.653,0,{font:kai,fg:'#943825',shadow:false});
 p.stand(3158.767,-71,['←  西支河','梅园  ↑','中心大道  →']);
 gazebo(p,3107,-108,8.86);
 let [u,v]=p.O(3107,-108);
 for(let i of [-1,1]){
  const centre=u+i*1.48; // leave a walkable aisle in front of both benches
  k.solid(centre,.478,v,.359,.945,.366,'#69432e');
  box(centre,1.017,v,1.365,.119,1.275,'#bc9668','deckTimber',2.16);
  for(let a=-3;a<=3;a++){
   plane(centre+a*.112,1.079,v,.006,.833,ink);
   plane(centre,1.08,v+a*.113,.852,.006,ink)
  }
  for(let j=0;j<13;j++){let x=centre+(~~(r()*7)-3)*.112,z=v+(~~(r()*7)-3)*.113;post(x,z,1.08,.021,.047,j%2?'#343433':cream,'fine',10)}
  k.wall(centre,v,1.3,1.2,1.076);
  for(let a of [-1,1])k.solid(centre,.268,v+a*1.145,.462,.499,.461,'#927452')
 }
 p.mark('施耐庵公园 · 林间棋亭',3107.13,-100.59,-.014,.134,0,23,'休憩区')
}
function north(p){
 const {s,k,r}=p;
 p.route([[3221,-187],[3184,-185],[3146,-189],[3138,-209],[3138,-261],[3131,-297],[3143,-325],[3169,-347],[3221,-353]],5.33);
 p.route([[3216.5,-230],[3187,-229],[3177,-231],[3176,-260],[3183,-282],[3191,-293],[3204,-300]],4.57);
 p.route([[3225.5,-230],[3255,-231],[3263,-218],[3280,-199],[3285,-208],[3288,-228],[3286,-255],[3291.28,-270]],4.64);p.route([[3334.65,-270],[3342,-258],[3348,-297],[3343,-330],[3312,-340],[3270,-329],[3241,-304]],4.64);
 p.route([[3225.5,-207],[3255,-205],[3274,-218],[3278,-248],[3269,-269],[3242,-285]],4.311);
 p.route([[3277,-247],[3274,-284],[3281,-316],[3290,-342],[3269,-353],[3221,-353]],3.89);
 p.route([[3183,-282],[3167,-272],[3140,-270],[3100,-279],[3096,-304],[3129,-299]],3.92);
 p.route([[3342,-258],[3342,-207],[3333,-189],[3333,-179]],4.04);
 p.arc(3313,-270,43.47,4.564,.987,false);
 p.route([[3291.28,-270],[3277,-267],[3273,-260]],4.125);
 const [x,z]=p.pad(3221,-302.812,44,42,.119,'#e6e2d8','plaza');
 // The historical shaft is described as 19.8 metres. The plinth and wing
 // facades are interpreted, not photographic facsimiles or a stone-name list.
 for(let a of [-1,1]){
  plane(x+a*18.563,.126,z,.38,38.11,'#a4a294','slate',2.744);
  plane(x,.128,z+a*18.86,37.299,.39,'#ada392','slate',2.744)
 }
 let U=x+1.8,V=z+.249;
 for(let i=0;i<5;i++){
  const w=10.45-i*.75;
  k.solid(U,.211+i*.181,V,w,.186,w,'#d3d0c4','slate',3.281)
 }
 const body='#e3dfd3',tint='#b1ac9f';
 k.solid(U,2.211,V,6.251,2.7,6.297,body,'slate',3.22);
 box(U,3.715,V,6.94,.518,6.847,tint,'slate',2.714);
 const Q=(s,t,y,b)=>[U+s*b,y,V+t*b];
 for(let a=0;a<4;a++){
  const F=(u,y,R)=>[U+Math.cos(a*PI/2)*u*R+Math.sin(a*PI/2)*R,y,V-Math.sin(a*PI/2)*u*R+Math.cos(a*PI/2)*R];
  quad([F(-1,3.911,2.1),F(1,3.911,2.1),F(1,19.444,1.331),F(-1,19.444,1.331)],'#d7d1c1','slate',[0,0,1,0,1,4.1,0,4.1]);
  for(let i=0;i<14;i++){let y=4+i*1.094,b=2.109-i*.054;beam(F(-1,y,b),F(1,y,b),.017,.017,'#958e80','fine',5)}
 }
 box(U,19.532,V,3.04,.373,3.04,body,'slate',3.7);box(U,19.806,V,2.693,.216,2.693,tint);
 for(let [j,c]of Array.from('永垂不朽').entries()){
  let h=15.826-j*2.738;
  sign(c,U,h,V+2.14-(h-3.911)*.0495+.058,1.94,2.19,0,{fg:'#a93126',vertical:true,font:kai,shadow:false})
 }
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){
   let u=x+side*20.192,v=z-15.32+j*7.7;
   k.tree(u,v,8.07+r()*2.7,2.666);sedge(u,v,1.469,0)
  }
  for(let i=0;i<5;i++)sedge(U+side*(3+i*.463),V+5.46,.789,1,.09);
 }
 k.name('施耐庵公园 · 纪念广场',x,z,48,43);
 p.mark('施耐庵公园 · 纪念广场',3215.16,-279.35,.311,.335,0,0,'北部');
 // Route around the monument rather than walking through it.
 p.route([[3221,-276],[3213,-284],[3211,-301],[3212,-316],[3221,-330]],4.736);
 p.route([[3221,-276],[3230,-284],[3234,-301],[3234,-315],[3221,-330]],4.733);
 // Historical pavilions represented at the level of their public forecourts.
 for(let [X,Z,title,wide]of [[3102,-246,'革命烈士纪念馆',37],[3256,-378,'施耐庵史迹馆',46]]){
  let [u,v]=p.O(X,Z);
  if(X<3200){
   k.solid(u,4.111,v,wide,8.184,16.2,'#bda995','wall',5.114);
   box(u,8.251,v,wide+.653,.623,17.4,'#ddd6bf','slate',3.17)
  }
  let depth=X<3200?8.4:8.9;
  box(u,4.313,v+depth,wide-.415,6.344,.52,'#547076','screenGlass');
  for(let i=-5;i<=5;i++){
   let w=u+i*(wide-2.558)/10;
   box(w,4.073,v+depth+.43,.412,7.136,.597,ash,'slate',3.164)
  }
  box(u,7.54,v+depth+.627,wide+.147,.572,1.837,'#d5c9ae','slate',3.84);
  box(u,5.544,v+depth+.842,17.531,1.744,.328,'#695444');
  sign(title,u,5.54,v+depth+1.018,15.371,1.38,0,{font:kai,fg:'#f4ddaa',shadow:false});
  k.wall(u,v+depth,wide,2.054,8);
  p.keep(X,Z,wide+4,22);p.keep(X,Z+12.5,24,15);
  s.parkBuildings.push([u,v,wide,18,'#bba48a'])
 }
 p.route([[3139,-217],[3126,-221],[3102,-222],[3099,-235]],3.989);
 p.route([[3221,-350],[3239,-356],[3256,-357],[3256,-367]],4.37);
 p.mark('施耐庵公园 · 纪念馆前',3101.76,-220.26,.013,.147,0,24,'外观示意');
 p.mark('施耐庵公园 · 史迹馆前',3255,-355.12,.036,.192,0,21,'外观示意');
 p.mark('施耐庵公园 · 北岸林径',3277.14,-251.134,.146,.047,0,21,'树荫');
 p.mark('施耐庵公园 · 北湖桥',3293.03,-270.28,1.616,.023,.363,0,'东岸');
 p.stand(3231.22,-190.58,['纪念广场  ↑','←  运动草坪','北湖  →']);
 for(let [X,Z]of [[3290,-238],[3290,-258],[3302,-291],[3336,-305],[3334,-239],[3301,-201]]){
  const [u,v]=p.O(X,Z);if(!p.wet(u,v)&&!p.band(u,v,1.082))willow(k,u,v,8.97,4.313)
 }
 p.grove(3157,-306,16.19);
 p.mark('施耐庵公园 · 运动草坪',3158,-290.8,-.139,.03,0,29,'草坪');
 // Low-impact exercises and children's crawl-tunnels occupy a single
 // play surface. The park roster is documented; equipment is a period study.
 activity(p)
}
function activity(p){
 const {k}=p;
 let [u,v]=p.pad(3157,-237,29.688,31,.132,'#95beb5','walk',true);
 oval(u,.146,v,11.34,13.39,'#739d9b','walk',44,2.916);
 ring(u,.149,v,10.27,12.34,10.19,12.245,'#f5dfb8','base');
 for(let i of [-1,1]){
  let x=u+5.612*i;
  for(let a of [-1,1]){
   post(x+a*.808,v-5,.129,1.18,.052,'#e2c053','fine',6);
   for(let s of [-1,1])beam([x+a*.808,.239,v-5],[x+a*.808,.239,v-5+s*.446],.042,.042,'#e3bf53','fine',6)
  }
  beam([x-.814,1.292,v-5],[x+.814,1.292,v-5],.049,.049,'#377e95','solid',8);
  for(let s of [-1,1]){
   beam([x+s*.61,1.24,v-5],[x+s*.366,.372,v-5+s*.314],.042,.042,'#418ba1','solid',6);
   box(x+s*.366,.305,v-5+s*.314,.28,.088,.56,'#c89951')
  }
  k.wall(x,v-5,1.85,1.37,1.4);
  for(let a of [-1,1])for(let side of [-1,1])post(x+side*.753,v+4+a*.759,.106,2.988,.086,'#945d43','solid',6);
  box(x,1.331,v+4,1.774,.149,1.792,'#e8a742','deckTimber',2.28);
  hip(x,3.04,v+4,1.749,1.74,.98,'#bb6648','roofTin');
  for(let j=0;j<8;j++)box(x,.276+j*.142,v+6.948-j*.284,1.206,.158,.337,'#84b0a2');
  k.wall(x,v+5.48,1.979,4.697,4.17)
 }
 for(let a of [-1,1]){
  const q=(j,r,z)=>[u+j,1.99+Math.cos(j*.61)*.326+r,v+z];
  beam(q(-5.52,0,4+a*.606),q(5.52,0,4+a*.606),.057,.057,'#d9b763','solid',7);
  for(let j=0;j<14;j++){
   const x=u+(j-6.5)*.693;box(x,1.314,v+4,.663,.147,1.297,'#c49361');
   post(x,v+4+a*.594,1.281,.677,.021,'#5c6259','fine',5)
  }
 }
 k.wall(u,v+4,11,1.251,2.173);
 p.route([[3138,-235],[3143,-235],[3157,-237],[3177,-239]],3.781);
 p.mark('施耐庵公园 · 儿童与体育区',3154.36,-226.46,.234,.092,.132,[36,35],'设施示意')
}
export function buildNaian(k,root){
 const p=park(k,root);naianArt();gate(p);avenues(p);culture(p);western(p);north(p);p.finish()
}
