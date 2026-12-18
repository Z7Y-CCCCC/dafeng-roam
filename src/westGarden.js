// 维罗纳游园 · 幸福西大街 / 西康中路东南角。
// Plan, tree belts and paved triangle: research/east/westVeronasat2.jpg.
// First-person references: pano-westVerona{N,W,NW,Read} and N/W-2016.
// The survey supports the alignments, not individual trunks or measured heights.
import {PI,seeded} from './layout.js';
import {T,plane,quad,box,face,post,shade,canvas,material,grain,mats} from './gfx.js';
import {livingTree} from './foliage.js';
import {bin,register} from './town.js';
import {planar} from './streetLife.js';

const ivory='#e2e0d5',iron='#393d39',silver='#acaea8';
const grove=[],lamps=[[224.8,64.9],[214,97.7],[213,133.2],[289.1,60.2],[279.8,86.5],[265.3,115.1],[241.3,138.3]];
// The building is visible in 2022, not in the older 2016 park photograph.
const reading=[[302.3,72.1,13.1,10.2],[312.1,73.6,6.5,15.4]];
const signs=[[230.4,70.7,-.74+PI],[216.9,117,-PI/2],[261.8,64.6,PI]];
const blocks=[[241,56,269.1,56,3.36,.72],[284,56,330,56,3.36,.71],
 [219.1,78,219.1,107,2.4,.76],[219.1,113.8,219.1,131.4,2.4,.75],
 [226,117,267,76,1.79,.58],[231.6,132.8,283.6,80.8,2.53,.67],
 [273.2,114.1,298.5,88.8,2.42,.68],[290.9,113.6,315.6,88.9,3.5,.73],
 [301.9,118.7,325.7,94.9,2.48,.65]];
const bollards=[270.1,272.2,274.3,277.7,279.8,281.9];
const planted=['#d6dfa8','#b9cf8f','#e0e6b2','#aabf8f','#c1cf9f','#d0d5aa'];
const green=[[207.3,77.8],[225.6,57.2],[238.3,44.9],[339.8,44.9],[340.3,164.2],[204.7,164.2]];
export const westGardenPlan={outline:green,name:'维罗纳游园',x:275,z:112,jump:{x:276,z:46.1,yaw:PI,pitch:.034}};
const disk=(x,z,r)=>register('trees',{x,z,r},x,z,r+1.5,r+1.5);
function art(){
 if(mats.wgArt)return;
 const r=seeded(39214);
 // A tiny original illustration for the cases. No copied poster, guessed
 // slogan, logo, shop name, address, or real-world advertising is used.
 material('wgArt',canvas(384,256,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#b5d2ce');sky.addColorStop(.75,'#ffedca');sky.addColorStop(1,'#e1e1bd');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  g.fillStyle='#db7050';g.beginPath();g.arc(245,86,31,0,2*PI);g.fill();
  for(let [x,y,c]of [[0,159,'#86aaa0'],[62,187,'#588b82'],[-30,214,'#557258']]){
   g.beginPath();g.moveTo(-5,h);g.lineTo(-5,y);
   for(let i=0;i<10;i++)g.quadraticCurveTo(x+42*i,y-38*r(),x+42*(i+1),y+16*r());
   g.lineTo(w,h);g.fillStyle=c;g.fill()
  }
  for(let i=0;i<53;i++){
   let u=r()*w,v=220+r()*42;g.beginPath();g.ellipse(u,v,8+27*r(),3+6*r(),r()*.44-.22,0,2*PI);
   g.fillStyle=i%4?'#618b67':'#90ad89';g.fill()
  }
  for(let i=0;i<12;i++){
   let u=25+r()*335,v=209+r()*45;for(let j=-2;j<3;j++){
    g.fillStyle=['#cb7371','#e2a59b','#ffd7bd'][2-Math.abs(j)];g.beginPath();g.ellipse(u+j*3,v,3.4,8.8,j*.48,0,2*PI);g.fill()
   }
  }
  grain(g,w,h,14,r)
 }),{wrap:false,shadow:false});
 material('wgTile',canvas(256,256,(g,w,h)=>{
  for(let j=0;j<12;j++)for(let i=0;i<8;i++){
   let x=32*i,y=j*h/12;const a=g.createLinearGradient(x,0,x+32,0);
   for(let [v,c]of [[0,'#383b37'],[.15,'#5a5d59'],[.45,'#858580'],[.74,'#626460'],[1,'#363735']])a.addColorStop(v,c);
   g.fillStyle=a;g.fillRect(x,y,32,h/12+1);g.fillStyle='#23282aab';g.fillRect(x,y+19.1,32,1.8);g.fillStyle='#dedbc15e';g.fillRect(x,y+18.1,32,1)
  }grain(g,w,h,13,r)
 }),{side:T.DoubleSide})
}
export function initWestGarden(entry){
 entry(275,112).westGarden=true;
 if(grove.length)return;
 art();
 for(const [x,z,w,d] of reading)register('buildings',{x,z,w,d,h:5.32},x,z,w/2+1.5,d/2+1.5);
 for(const [x,z]of lamps)disk(x,z,.222);
 for(const [x,z,a]of signs)for(const s of [-1,0,1])disk(x+s*.57*Math.cos(a),z-s*.57*Math.sin(a),.239);
 for(const x of bollards)disk(x,50.8,.162);
 for(const [x,z,X,Z,w]of blocks){
  const n=Math.ceil(Math.hypot(x-X,z-Z)/(w*.7));
  for(let k=0;k<=n;k++)disk(x+(X-x)*k/n,z+(Z-z)*k/n,w*.47)
 }
 // Suppress unrelated procedurally placed kerb furniture across the two
 // approaches. These reserve-only markers do not stop a walker or cyclist.
 for(let x=270;x<283;x+=2)register('trees',{x,z:48,r:.5,reserve:true},x,48,2.6,2.6);
 const r=seeded(23704);
 const row=(x,z,X,Z,n,H,slim=false,spread=.46)=>{
  for(let k=0;k<n;k++){
   const t=k/(n-1),u=x+(X-x)*t+(r()-.5)*spread,v=z+(Z-z)*t+(r()-.5)*spread;
   const h=H*(.84+r()*.3),R=h*(.334+.117*r()),a=r()*PI,c=planted[~~(r()*planted.length)];
   if(bin(u,v).buildings.some(b=>Math.abs(u-b.x)<b.w/2+1.5&&Math.abs(v-b.z)<b.d/2+1.5))continue;
   if(grove.some(g=>(g.x-u)**2+(g.z-v)**2<10.2))continue;
   grove.push({x:u,z:v,h,R,a,c,slim});disk(u,v,Math.min(.262,h*.0212))
  }
 };
 row(239.5,56.3,266.4,56.3,5,9);row(285.4,56.6,330.5,56.6,7,9.35);
 row(219.4,79.5,219.4,106,5,9.4);row(219.4,115,219.4,130.4,4,7.6);
 row(232,109,264,77,7,8.8);row(233.3,131,283,81.3,10,8.4,true);
 row(273.5,113.7,298.3,88.8,6,7.43,true);row(291.1,113.3,315.5,89.2,6,8.2);
 row(302.3,118.7,325.7,95,5,8.71,true);
 row(232.6,79,248.8,78.5,4,9.7,false,3);row(231.4,86,241.4,92.3,3,9.1,false,4.5);
 row(244,151.2,259.6,136.2,4,9.7,false,1.7);row(254,158,328,158.8,11,9,false,4);
 row(262,145,321,147,9,8.3,true,6.1);row(305.6,133,327.6,111,5,10,false,4.5);
 row(332.4,67,332.4,149,12,8.7,false,3);
}
function fill(shape,y,c,m,tile){
 const v=shape.map(([x,z])=>new T.Vector2(x,z));
 for(const f of T.ShapeUtils.triangulateShape(v,[])){
  const p=f.map(i=>[v[i].x,y,v[i].y]),[a,b,d]=p;
  if((b[0]-a[0])*(d[2]-a[2])>(b[2]-a[2])*(d[0]-a[0]))p.reverse();
  quad(p,c,m,p.flatMap(([x,,z])=>[x/tile,-z/tile]),[0,1,0])
 }
}
function way(x,z,X,Z,w,y,c='#e6dfce',m='plaza',trim=false){
 const a=Math.atan2(Z-z,X-x),q=(x+X)/2,t=(z+Z)/2,L=Math.hypot(X-x,Z-z);
 plane(q,y,t,L,w,c,m,6.35,a);
 if(trim)for(const k of [-1,1])for(const offset of [.11,.48]){
  let u=k*(w/2-offset);
  plane(q-u*Math.sin(a),y+.004,t+u*Math.cos(a),L,.151,'#717675','slate',3.6,a)
 }
}
function border([x,z,X,Z,w,h],i,detail){
 const a=Math.atan2(Z-z,X-x),q=(x+X)/2,t=(z+Z)/2,L=Math.hypot(X-x,Z-z);
 const {B,P}=planar(q,t,-a),r=seeded(447+i*314);
 if(!detail){
  B(0,.081,0,L+w,.205,w+.184,'#a7a391','solid');
  const n=Math.ceil((L+w)/2.16),unit=(L+w)/n;
  for(let j=0;j<n;j++){
   const u=(j+.5)*unit-(L+w)*.5,dy=h*(.85+.23*r());
   B(u,.14+dy*.43,0,unit+.04,dy*.84,w,shade(i===2||i===3?'#bc7d6e':'#97b568',.83+.21*r()),'hedge')
  }
  return
 }
 for(const s of [-1,1])B(0,.18,(w*.5+.067)*s,L+w+.196,.16,.126,'#c5c2b3');
 for(let j=0;j<L+w;j+=.956){
  const u=j-(L+w)/2+.36;
  const k=r()>.5?1:-1;
  const pt=P(u,h*.82,(w*.5-.057)*k);face(...pt,1.905,.819,shade(i===2||i===3?'#ba8171':'#a0b978',.72+.45*r()),'planeTree',-a+.73-r()*1.45)
 }
}
function lamp(x,z,detail){
 if(!detail){
  box(x,2.104,z,.41,4.212,.407,iron);
  box(x,2.242,z,.428,2.944,.428,'#eadbb1','litWall');
  for(let j=0;j<3;j++)box(x,4.234+.156*j,z,.64+.296*j,.171,.64+.296*j,iron);
  box(x,4.61,z,1.46,.093,1.46,'#64635a');return
 }
 for(let i=0;i<=8;i++)box(x,.78+i*.362,z,.455,.039,.455,iron,'fine');
 for(let j of [-1,1])for(let k of [-1,1])box(x+.212*j,2.219,z+.212*k,.042,2.992,.041,iron,'fine');
 for(let i=0;i<2;i++)box(x,.156+i*.223,z,.68-i*.137,.26,.68-i*.137,iron,'fine')
}
function readingRoom(detail){
 for(const [i,[x,z,w,d]] of reading.entries()){
  const X=w*.5+.486,Z=d*.5+.492,h=3.482,H=i?5.416:5.18;
  if(!detail){
   box(x,h*.5,z,w,h,d,'#eee9dd');
   box(x,.343,z,w+.183,.723,d+.183,'#777974');
   box(x,h-.085,z,w+1,.184,d+1.08,'#4f514e');
   // Ridge along X on the longer wall; its end faces have white gables.
   const U=i?Z:X,V=i?X:Z;
   const p=(u,y,v)=>i?[x+v,y,z+u]:[x+u,y,z+v];
   for(const s of [-1,1]){
    const a=p(-U,h,V*s),b=p(U,h,V*s),c=p(U,H,0),e=p(-U,H,0);
    const u=U*2/2.7,v=V/1.73;
    quad([a,b,c,e],ivory,'wgTile',[0,0,u,0,u,v,0,v],[0,1,0]);
    quad([p(s*(U-.38),h,-V+.431),p(s*(U-.38),h,V-.431),p(s*(U-.38),H-.117,0)],'#e7e3d5','two',[0,0,1,0,.5,1]);
    if(i)box(x+V*s,h+.09,z,.132,.12,d+1.106,'#55574e','fine');
    else box(x,h+.09,z+V*s,w+1.106,.12,.132,'#55574e','fine')
   }
   box(x,H,z,i?.174:U*2+.114,.16,i?U*2+.114:.174,'#51514c');
   if(i)for(const s of [-1,1])box(x+s*(w/2+.071),1.72,z,.154,3.493,d+.025,'#e6e4d9','solid');
   for(let j=0;j<(i?1:3);j++){
    let A=x+(i?0:(j-1)*4.17),Y=i?1.427:1.882;
    box(A,Y,z-d/2-.054,i?3.307:2.474,i?2.847:1.874,.14,'#444843','solid');
    face(A,Y,z-d/2-.13,i?3.092:2.341,i?2.706:1.746,'#a8b9b5','screenGlass',PI)
   }
   if(!i)face(x-4.17,1.885,z-d/2-.135,2.316,1.733,'#fff','wgArt',PI);
   for(let s of [-1,1])for(let j=0;j<3;j++){
    if(s<0&&i||s>0&&!i)continue;
    const Z=z+(j-1)*d*.299;box(x+s*(w/2+.042),1.718,Z,.144,1.789,2.376,'#414542');
    face(x+s*(w/2+.124),1.718,Z,2.277,1.675,'#a8b9b5','screenGlass',s*PI/2)
   }
   plane(x,.024,z,w+1.013,d+1.45,'#fff','plaza',4.71)
  }else{
   for(let s of [-1,1])box(x+s*(w/2-.165),1.75,z-d/2-.059,.24,3.483,.19,'#888883','fine');
   for(let j=0;j<Math.floor(w/.325);j++)box(x-w*.5+.2+j*.325,3.301,z-d/2-.177,.096,.11,.479,'#555950','fine')
  }
 }
}
export function drawWestGarden(detail){
 if(!detail){
  // The park is not an ellipse. Keep the diagonal turn lane and the offsite
  // residential yards outside this single, street-aligned ground patch.
  fill(green,-.012,[.416,.965,.47],'grass',5.77);
  fill([[207.1,77.3],[227,54.6],[239,44.8],[340.7,44.8],[340.7,64.9],[228,64.9],[228,78.9]],.002,'#e8dfce','setback',5.18);
  fill([[254.1,128.9],[291.6,91.4],[293.1,134.7],[265.4,134.7]],.001,'#e4e2d8','plaza',5.38);
  way(208.7,78,206.9,164,4.81,.002,'#e3dacb','setback');
  way(222.7,72.2,221,158,4.329,.003,'#dcd9c7','walk',true);
  way(276,45,276,82.9,12.18,.008,'#eee4d2','plaza',true);
  way(217.9,132.4,276.3,74,5.5,.011,'#e2e1d6','plaza',true);
  way(221,153.2,296.9,77.3,8.81,.012,'#ece6d7','plaza',true);
  way(238.3,149.2,308.8,78.7,3.76,.009,'#dedacc','plaza',true);
  way(294.8,125.2,330.8,89.2,3.45,.004,'#eae2d3','walk',true);
  way(206.8,110.9,223.1,110.9,4.48,.007);
  way(269.3,73.4,300.4,73.4,6.553,.006);
  way(336.2,60.5,336.5,164.6,4.3,.007,'#e3deca','setback');
  way(240.8,164.5,340,164.5,4.22,.004,'#e6e3d4','setback');
  for(const {x,z,h,R,a,c,slim}of grove)livingTree(x,z,h,R,a,c,'setback',.01,slim);
  for(let x of bollards){post(x,50.8,.016,.489,.161,silver,'solid',8);box(x,.498,50.8,.258,.042,.255,ivory,'fine')}
 }
 for(const [x,z,a]of signs){
  const {B,F}=planar(x,z,a),color='#8e3c32';
  if(!detail){
   for(const s of [-1,1])B(.823*s,1.175,0,.088,2.35,.101,color);
   for(const y of [.462,2.299])B(0,y,0,1.711,.089,.104,color);
   B(0,1.352,0,1.502,1.522,.068,'#d4c098');F(0,1.351,.04,1.385,1.407,'#fff','wgArt')
  }else{
   B(-.944,1.637,.048,.075,1.807,.09,color);B(-.288,2.505,.049,1.365,.08,.093,color);
   for(const s of [-1,1])B(.484*s,.554,.025,.039,.996,.075,color)
  }
 }
 blocks.forEach((b,i)=>border(b,i,detail));
 for(const [x,z]of lamps)lamp(x,z,detail);
 readingRoom(detail)
}
