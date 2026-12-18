// Street furniture visible in the December 2022 panoramas (see
// research/retail/commercial.md). Counts and offsets are illustrative: parked
// bikes, poster content and rail gaps are not permanent tenant information.
import {box,beam,post,plane,face,oval,PI,TAU,mats,material,canvas,seeded} from './siteKit.js';
import {scooter,streetscapePaint} from './streetLife.js';
const enamel='#e6e7e4',charcoal='#364044',ash='#a9aba9',gold='#eeb84d';

function art(){
 if(mats.courtStrip)return;
 material('courtStrip',canvas(512,128,(g,w,h)=>{
  g.fillStyle='#f3f4ef';g.fillRect(0,0,w,h);
  // Repeat graphic fields rather than inventing copy for illegible notices.
  for(let i=0;i<4;i++){
   const x=i*128;
   g.save();g.beginPath();g.rect(x+4,4,120,120);g.clip();
   g.fillStyle=['#2f6091','#efe0cb','#dededa','#c4d7ce'][i];g.fillRect(x,0,128,128);
   g.fillStyle=['#86b5c7','#9f4143','#467092','#498473'][i];
   for(let j=0;j<3;j++){g.beginPath();g.arc(x+16+j*55,119+j*6,43+j*6,0,TAU);g.fill()}
   g.fillStyle=['#f1ece0','#944438','#3d698a','#97624a'][i];
   g.fillRect(x+13,17,83,5);g.fillRect(x+13,28,65,3);
   g.beginPath();g.arc(x+94,54,14,0,TAU);g.fill();g.restore()
  }
 }),{shadow:false});
}
function barrier(k,x,z,n,bill=false){
 const pitch=2.45,w=n*pitch;
 face(x,.489,z,w,.844,'#fbfbfb','dfRail',0,n,1);
 box(x,.865,z,w,.04,.048,enamel,'litWall');
 box(x,.177,z,w,.039,.044,ash,'fine');
 for(let j=0;j<=n;j++){
  const X=x-w/2+j*pitch;
  box(X,.476,z,.058,.844,.06,enamel,'litWall');
  box(X,.091,z,.218,.09,.327,charcoal,'litWall');
  box(X,.787,z,.063,.058,.065,gold,'litWall')
 }
 if(bill){
  const u=w-.29;
  box(x,.491,z+.035,u,.626,.046,enamel,'litWall');
  face(x,.493,z+.063,u-.08,.558,'#fff','courtStrip',0,n,1)
 }
 plane(x,.063,z,w+.72,.67,'#fff','lowAO');
 k.wall(x,z,w+.074,.11,.92,0,'rail')
}
function stop(k,x,z){
 post(x,z,.042,.085,.117,charcoal,'litWall',8);
 post(x,z,.122,.657,.064,charcoal,'litWall',8);
 for(const h of [.244,.527,.691])post(x,z,h,.072,.066,gold,'litWall',8);
 oval(x,.782,z,.065,.065,ash,'fine',8);k.circle(x,z,.085,.79)
}
function sphere(k,x,z){
 const a=[0,.093,.213,.302,.407,.463],r=[.169,.211,.228,.212,.149,.009];
 for(let i=0;i<5;i++)beam([x,.057+a[i],z],[x,.057+a[i+1],z],r[i],r[i+1],i<2?'#929998':'#b4b6af','litWall',10);
 plane(x,.065,z,.96,.96,'#fff','lowAO');k.circle(x,z,.228,.52)
}
function bays(k,x,z,count,filled,seed,lines=true){
 const random=seeded(seed),space=1.04,left=x-count*space/2;
 if(lines){
  for(let i=0;i<=count;i++)plane(left+i*space,.059,z,.053,2.19,'#e4e5df','base');
  for(let t of [-1,1])plane(x,.058,z+t*1.089,count*space+.045,.066,'#e0e4df','base')
 }
 for(const j of filled){
  const X=left+(j+.44+random()*.13)*space,Z=z+(random()-.5)*.414;
  const a=PI+(random()-.5)*.428+(random()<.16?PI:0);
  const id=Math.floor(random()*144);
  scooter(X,Z,a,id,.054);
  // Two short footprints follow the wheels even for a skewed vehicle.
  for(const t of [-.375,.375])k.circle(X+t*Math.sin(a),Z+t*Math.cos(a),.334,id%6===3?1.64:1.19,.045)
 }
}
function mast(k,x,z){
 post(x,z,.036,.37,.148,'#717878','litWall',9);
 beam([x,.369,z],[x,6.546,z],.091,.056,enamel,'litWall',8);
 box(x,6.554,z,2.161,.073,.122,charcoal,'litWall');
 for(let i=0;i<4;i++){
  const X=x+(i-1.5)*.626;
  box(X,6.692,z,.445,.31,.191,'#222d34','litWall');
  box(X,6.669,z+.105,.37,.237,.029,'#516069','litWall');
  box(X,6.642,z+.123,.304,.153,.02,'#e0e6df','litDecor')
 }
 k.circle(x,z,.118,6.91)
}
function meilu(k){
 // mlFaceS, mlFaceSE. Rail runs behind the disc lamps. Several openings
 // connect the parking aisle to the shopfront, including the main approach.
 for(const [x,n] of [[-32.81,2],[-21.58,2],[-14.57,2],[7.89,2],[15.81,2],[26.47,2]])
  barrier(k,x,-13.721,n);
 for(const x of [-27.66,-25.87,-10.936,-4.39,4.347,11.91,20.03,22.01])sphere(k,x,-13.745);
 bays(k,-24.53,-11.706,7,[0,1,3,5,6],73,false);
 bays(k,24.404,-11.814,6,[0,2,3,4],171,false);
 for(const x of [-11.211,-9.308,8.861,10.736])stop(k,x,-3.748)
}
function wuyue(k){
 // wyFaceN, wyFaceNW: bicycle markings towards the street, white pylons,
 // then clipped hedging and narrow four-head standards behind the bays.
 bays(k,-10.368,-2.17,11,[0,1,2,5,7,8,10],545);
 bays(k,10.219,-2.02,11,[0,2,3,4,6,7,10],359);
 for(const s of [-1,1]){
  const x=s*8.171,z=-9.522;
  box(x,.12,z,6.23,.163,1.385,'#a8a69a','litWall');
  box(x,.519,z,6.098,.771,1.248,'#aec79c','hedge',2.207);
  k.wall(x,z,6.221,1.352,.923,.03);
  mast(k,s*13.506,-9.76)
 }
}
function market(k){
 // rtFace and rtcN. The west side entry, both vaults and the trolley rows
 // under the main vault remain clear. No guessed text on roadside boards.
 art();
 for(const [x,n] of [[-32.508,2],[-22.11,2],[-14.36,2],[10.67,2],[20.716,2],[30.64,2]])
  barrier(k,x,-4.241,n,true);
 for(const x of [-39.18,-6.948,6.552,14.669,25.177])stop(k,x,-4.264);
 bays(k,12.237,-7.061,6,[0,2,3,5],801,false);
 bays(k,22.944,-6.801,5,[0,2,4],553,false)
}
export function retailForecourt(k){
 streetscapePaint();
 // Registration is immediate (including solids). Distance only controls the
 // small prop draw batch; neither shopfronts nor entrances can disappear.
 const g=k.detail(0,-7,1.1,165,37,()=>({ml:meilu,wy:wuyue,rt:market})[k.s.id](k));
 g.name=k.s.id+':forecourt';
 for(const m of g.children)if(m.isMesh&&!m.isInstancedMesh)m.castShadow=!!m.material.userData.shadow
}
