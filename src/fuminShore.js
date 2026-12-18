// South access to Yinxing Lake, looking north from the public lane.
// The white cable-supported fascia, stone booth, gabion beds, wing lamps,
// diagonal metalwork and low bridge rails follow the ground views listed in
// research/civic/westAudit. Dimensions and colours are approximations.
import {T,mats,canvas,material,grain,seeded,PI,box,face,beam,post,plane,quad,strip,oval,ao,shade,sign} from './siteKit.js';
import {nearPath} from './outdoors.js';
import {sedge} from './blueHours.js';
import {fuminCanals} from './fuminLink.js';

// Local +x is west and +z is north. Place the gate on the mapped access,
// not at the centre of the park's streaming rectangle.
const X=-8.46,Z=-433.62,white='#ebe9e1',metal='#515b60',iron='#394447';
const axis=x=>1631-(2074.9+(164-x)*6.1/341);
const fenceLine=x=>axis(x)+4.98;
export function fuminSetback(x,z){
 return (Math.abs(x-X)<20.5&&z<-424)||(x>119.5&&z<-298)||(x<23&&z<fenceLine(x)+2.1)||(x>24&&z<-387)
}
export function paints(){
 if(mats.fmRail)return;
 // The photographed panels form paired chevrons, not a diamond mesh.
 material('fmRail',canvas(640,320,(g,w,h)=>{
  for(const side of [-1,1]){
   g.save();g.translate(w/2,0);g.scale(side,1);
   g.beginPath();g.rect(0,0,w/2,h);g.clip();
   for(let n=-6;n<9;n++){
    const x=n*51;
    for(const [bias,c,l] of [[0,'#374247',8],[-2,'#748085',3]]){
     g.beginPath();g.moveTo(x+bias,0);g.lineTo(x+246+bias,h);g.strokeStyle=c;g.lineWidth=l;g.stroke()
    }
   }
   g.restore()
  }
  g.strokeStyle='#455257';g.lineWidth=15;g.strokeRect(0,0,w,h);g.fillStyle='#5d686c';g.fillRect(w/2-4,0,8,h)
 }),{side:T.DoubleSide,alphaTest:.315});
 // Staggered fragments with a wired face for the beds; larger polygonal
 // grey stone panels for the booth. Neither texture is a copied photograph.
 for(const grid of [true,false]){
  const rand=seeded(grid?9326:167);
  material(grid?'fmGabion':'fmStone',canvas(512,512,(g,w,h)=>{
   g.fillStyle=grid?'#574f43':'#777778';g.fillRect(0,0,w,h);
   const cols=grid?18:6,rows=grid?19:6,dx=w/cols,dy=h/rows;
   const vertices=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>
     [dx*(i+(j%2?.37:0)+(rand()-.5)*.55),dy*(j+(rand()-.5)*.42)]));
   const vertex=(i,j)=>{
    const a=vertices[(j+rows)%rows][(i+cols)%cols];
    return [a[0]+w*Math.floor(i/cols),a[1]+h*Math.floor(j/rows)]
   };
   const colours=Array.from({length:cols*rows},()=>grid?['#b6ac99','#c4bca8','#958f82','#bdb6a9','#dbd4c5','#a0998f'][~~(rand()*6)]:['#a39e99','#bbb7b0','#b6b1aa','#c0bdb9','#b5b3af','#aca8a6'][~~(rand()*6)]);
   for(let j=-1;j<=rows;j++)for(let i=-2;i<=cols;i++){
    const p=[vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1)],n=(j+rows)%rows*cols+(i+cols)%cols;
    const poly=pts=>{
     g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fillStyle=colours[n];g.fill();
     g.lineWidth=grid?2.4:3.2;g.strokeStyle=grid?'#504b44':'#848281';g.stroke();
     g.beginPath();g.moveTo(pts[0][0],pts[0][1]+2.4);g.lineTo(pts[1][0],pts[1][1]+2.4);g.strokeStyle='#fff7e778';g.lineWidth=1.6;g.stroke()
    };
    if(!grid&&n%3===1){poly([p[0],p[1],p[3]]);poly([p[1],p[2],p[3]])}else poly(p)
   }
   grain(g,w,h,grid?33:18,rand);
   if(grid)for(let j=0;j<16;j++){
    g.fillStyle='#333731a1';g.fillRect(j*32,0,2,w);g.fillRect(0,j*32,h,2);
    g.fillStyle='#f2e6cc83';g.fillRect(j*32+2,0,1,w);g.fillRect(0,j*32+2,h,1)
   }
  }),{shadow:true})
 }
 const r=seeded(8095);
 material('fmHedge',canvas(384,384,(g,w,h)=>{
  g.fillStyle='#686967';g.fillRect(0,0,w,h);
  for(let j=0;j<5500;j++){
   let l=74+~~(r()*155);g.fillStyle='rgb('+l+','+l+','+(l-10)+')';
   g.beginPath();g.ellipse(r()*w,r()*h,1+r()*6.8,1+r()*2.4,PI*r(),0,2*PI);g.fill()
  }
 }),{shadow:true});
 material('fmSprigs',canvas(384,128,(g,w,h)=>{
  for(let i=0;i<85;i++){
   const x=r()*w,H=17+67*r(),s=(r()-.5)*46;
   g.lineWidth=1.42;g.strokeStyle='#858278';
   g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+s*.7,h-28,x+s,H);g.stroke();
   for(let j=0;j<5;j++){
    let t=j/5,L=138+~~(r()*117);
    g.fillStyle='rgb('+L+','+L+','+(L-18)+')';g.beginPath();
    g.ellipse(x+s*(1-t)+(j%2?3:-3),H+(h-H)*t,1+r()*3,4+6*r(),(j%2?-1:1)*(.25+r()*.93),0,2*PI);g.fill()
   }
  }
 }),{side:T.DoubleSide,shadow:false,alphaTest:.385})
}

function rail(k,a,b){
 const n=Math.max(1,Math.round((b-a)/3.075)),len=(b-a)/n,r=seeded(724+~~a);
 for(let i=0;i<n;i++){
  const l=a+i*len,u=l+len,x=l+len*.5,z=fenceLine(x);
  box(x,.147,z,len+.008,.33,.347,'#c7c7be','slate',2.35);
  box(x,.327,z,len+.009,.077,.395,'#b4b5af');
  box(l,1.287,fenceLine(l),.147,1.918,.144,metal);
  face(x,1.364,z,len-.279,1.607,'#fff','fmRail',-Math.atan(6.1/341));
  beam([l+.132,2.167,fenceLine(l+.132)],[u-.132,2.167,fenceLine(u-.132)],.026,.026,metal,'solid',5);
  for(let s of [-1,1])for(let h of [.67,1.976])box(x+s*(len*.5-.112),h,z,.149,.048,.047,iron);
  k.wall(x,z,len+.009,.313,2.23);
  for(let j=0;j<3;j++)sedge(l+r()*len,z-.361,.24+r()*.286,0,-.018,r()*PI,'#cad8ae');
  if(k.s.routes.some(([p,w])=>nearPath(p,x,z+1.44,w*.5+2.05)))continue;
  const c=['#a44235','#c1cf5d','#729244'][Math.floor(i/4)%3];
  box(x,.301,z+1.47,len+.02,.58,1.685,c,'fmHedge',1.48);
  face(x,.641,z+.72,len,.38,c,'fmSprigs',PI,2.31,1);
  for(let j=0;j<4;j++)box(l+(j+.5)*len*.25,.534,z+1.44,len*.253,.178+.098*r(),1.66,shade(c,.88+r()*.28),'fmHedge',1.7)
 }
 box(b,1.287,fenceLine(b),.147,1.918,.144,metal)
}
function bed(k,x,z,w,d,colour,high=.582){
 const r=seeded(~~(x*183+z*598));
 box(x,high*.5+.03,z,w,high,d,'#e6e3d7','fmGabion',1.635);
 box(x,high+.04,z,w-.102,.061,d-.092,'#675a40');
 const n=Math.ceil(w/.59),m=Math.ceil(d/.88);
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
  const u=x+w*((j+.5)/n-.5),v=z+d*((i+.5)/m-.5),h=.352+r()*.123;
  box(u,high+.039+h*.5,v,w/n+.039,h,d/m+.036,shade(colour,.85+r()*.29),'fmHedge',1.39)
 }
 for(let j=0;j<3;j++)face(x,high+.502,z+d*(j*.47-.47),w,.337,shade(colour,1.28),'fmSprigs',PI,Math.max(1,w/.954),1);
 for(let s of [-1,1])face(x+s*w*.48,high+.484,z,d,.388,shade(colour,1.21),'fmSprigs',PI*.5,d/1.141,1);
 k.wall(x,z,w,d,high+.48);ao(x,z,w*1.32,d*1.22,.108)
}
function pendants(k,x,z,seed){
 const r=seeded(seed);
 post(x,z,.02,4.64,.06,'#71654a','solid',7);k.circle(x,z,.106);
 for(let j=0;j<11;j++){
  const a=j*2.4,R=.168+r()*.4,u=x+R*Math.sin(a),v=z+R*Math.cos(a),top=4.275+.91*r();
  beam([x,3.04+r()*.58,z],[u,top+.055,v],.019,.023,'#877b4c','fine',4);
  const n=3+~~(r()*3),end=top-.411*n;
  beam([u,top,v],[u,end,v],.011,.011,'#928051','fine',4);
  for(let i=0;i<n;i++){
   const h=top-i*.411;
   post(u,v,h-.23,.32,.071,i%4===2?'#fff2be':'#f6ce74','litDecor',5);
   for(let y of [h-.257,h+.098])post(u,v,y,.035,.073,'#b39a5f','fine',5)
  }
 }
}
function canopy(k){
 // A shallow plan curve with a warm soffit and a narrow folded metal rim.
 const point=(t,s,y)=>[X+8.21-17.48*t,y,Z+s*(2.36-.148*t)-.854*Math.sin(t*PI*1.34)+.17];
 const panels=23;
 for(let j=0;j<panels;j++){
  const a=j/panels,b=(j+1)/panels;
  quad([point(a,-1,4.945),point(b,-1,4.945),point(b,1,4.945),point(a,1,4.945)],'#d6d5ca','two');
  quad([point(a,1,4.51),point(b,1,4.51),point(b,-1,4.51),point(a,-1,4.51)],j%2?'#d4c9ae':'#d7cdb3','two');
  for(let s of [-1,1]){
   quad([point(a,s,4.51),point(b,s,4.51),point(b,s,4.945),point(a,s,4.945)],j%4?'#e9e7dc':'#deddd3','two');
   beam(point(a,s,4.954),point(b,s,4.954),.031,.031,'#aaafa9','solid',5);
   beam(point(a,s,4.512),point(b,s,4.512),.018,.018,'#aaada7','fine',5);
   beam(point(a,s,4.517),point(a,s,4.944),.009,.009,'#979d99','fine',4);
   if(j%3===1){
    const [u,h,v]=point((a+b)*.5,s*.56,4.465);
    post(u,v,h,.05,.111,'#5c5b57','fine',7);box(u,h-.005,v,.145,.027,.145,'#ffe3a6','litDecor');
    plane(u,.116,v,3.2,3.35,'#ffdfa2','lightCone')
   }
  }
 }
 for(let a of [0,1])quad([point(a,-1,4.51),point(a,1,4.51),point(a,1,4.945),point(a,-1,4.945)],white,'two');
 for(let s of [-1,1]){
  const foot=[X+4.786+.823*s,.178,Z+.912*s-.428],top=[X+4.736+1.109*s,6.191,Z+1.034*s-.428];
  beam(foot,top,.229,.181,white,'solid',11);k.circle(foot[0],foot[2],.272);
  for(const a of [0,.543]){
   beam(top,point(a,s*.857,4.957),.024,.022,'#87897f','fine',5);
   const q=point(a,s*.857,4.957);
   beam(q,q.map((v,i)=>v*.826+top[i]*.174),.041,.039,white,'solid',5)
  }
 }
 // The void above the booth is open to the sky. Two stone uprights
 // project through the canopy to take the cables, as in the ground view.
 const x=X-6.43,z=Z+.37;
 box(x,1.54,z,3.93,3.029,2.977,'#dddcd8','fmStone',2.597);
 k.wall(x,z,3.934,2.977,3.091);
 for(const s of [-1,1]){
  const u=x+s*1.789;
  box(u,4.586,z,.379,3.18,3.01,'#d0cfcb','fmStone',2.597);
  beam([u,6.023,z-.847],point(s<0?1:.482,-.894,4.971),.023,.023,'#828682','fine',5)
 }
 for(const s of [-1,1]){
  const w=x+.25,v=z+s*1.5;
  box(w,1.799,v,1.334,1.33,.082,'#383f40');
  box(w,1.799,v+s*.048,1.205,1.203,.039,'#a5b3a0','glass');
  box(w,1.799,v+s*.087,.045,1.265,.029,'#454948');
  box(w,1.114,v+s*.071,1.419,.065,.187,'#aaa59d')
 }
 const t=X-4.38;
 // Partially retracted rather than barring the entire pedestrian entrance.
 for(let i=0;i<=11;i++){
  const u=t+i*.184;
  box(u,.812,Z,.037,1.374,.068,iron,'solid');
  post(u,Z,1.498,.084,.036,'#a89a70','fine',5);
  box(u,.159,Z,.105,.141,.12,iron);
  if(i<11)for(const s of [-1,1])beam([u,.861-.529*s,Z-.028],[u+.184,.861+.529*s,Z-.028],.015,.015,'#5c6664','fine',4)
 }
 box(t+2.17,.827,Z,.336,1.518,.554,'#474e50');
 box(t+2.17,.864,Z-.286,.259,1.354,.024,'#b9bdb9');
 box(t+2.17,1.317,Z-.314,.23,.143,.016,'#43443e');
 k.wall(t+1.117,Z,2.444,.516,1.65)
}
function entrance(k){
 const r=seeded(9544);
 plane(X,.087,Z-.153,31.613,16.851,'#e2dfd7','plaza',4.959);
 plane(X,.094,Z-3.416,30.61,2.677,'#e5b7bb','plaza',3.617);
 oval(X-.09,.097,Z-3.106,4.917,3.313,'#f4e0c0','plaza',54,4.76);
 oval(X-.09,.099,Z-2.959,3.806,2.595,'#e6b1b1','plaza',54,4.76);
 plane(X,.102,Z+3.92,4.679,10.548,'#e1dfd6','plaza',4.918);
 // Only the mapped pedestrian connection continues through the setback.
 plane(X,.094,axis(X)+5.137,5.14,2.489,'#e5dfd2','plaza',4.37);
 k.ramp(X,Z-.06,31.59,16.861,.085);
 k.ramp(X,axis(X)+5.1,5.143,2.49,.082);
 const garnet='#ad4d45',yellow='#d0da69';
 for(let [x,z,w,d,c,h]of [
   [4.257,-1.1,2.367,8.416,garnet,.585],[7.484,-.34,3.824,8.264,yellow,.386],
   [10.63,.464,2.067,7.49,garnet,.558],[13.757,.942,3.484,6.568,yellow,.416],
   [-9.57,-.322,2.153,8.642,garnet,.544],[-12.855,.74,4.152,7.731,yellow,.412]
 ])bed(k,X+x,Z+z,w,d,c,h);
 canopy(k);
 for(const [i,x] of [7.396,12.439,-11.533].entries())pendants(k,X+x,Z+1.7,1372+i*669);
 // Small individual forecourt blocks leave a clear, kerb-free centre.
 for(const n of [-3,-2,-1,1,2,3]){
  const x=X+n*2.356,z=Z-7.67+r()*.111;
  box(x,.229,z,.705,.267,.442,'#c1bbb2','plaza',2.047);
  box(x,.439,z,.62,.174,.338,'#e2d8cf','plaza',2.047);
  box(x,.398,z-.179,.566,.051,.018,'#b96862');
  for(const s of [-1,1])box(x+s*.185,.532,z,.098,.011,.101,'#7a7772','fine');
  k.wall(x,z,.71,.446,.569);ao(x,z,1.39,.913,.116)
 }
 k.name('银杏湖 · 南门',X,Z-1.02,32.15,17.94);
 k.s.southGate={at:k.s.world(X,Z),street:k.s.world(X,axis(X)),route:11};
}
function waterways(k){
 const loc=([x,z])=>{const p=k.s.local(x,z);return [p.x,p.z]};
 const R=seeded(50532);
 // District water supplies the map, ambience and normal collision. The
 // park turf is above the city's usual water plane: lift the northern reach
 // locally, stopping before the deck. Close the round ends to match d2().
 const [,width,west]=fuminCanals[0],w=width/2;
 const [a,b,c]=west.map(loc),[,size,east]=fuminCanals[1],[d,e]=east.map(loc);
 const reach=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
 const bridgeZ=axis(136.2),top=bridgeZ+4.382,bottom=bridgeZ-4.382;
 const P=reach(a,b,(top-a[1])/(b[1]-a[1]));
 strip(...a,...P,width,'#fff','water',.022);
 for(const [u,v,r] of [[...a,w],[...c,w],[...e,size/2]])oval(u,.024,v,r,r,'#fff','water',39);
 // Make the two T-junction banks meet without a pale strip under the water.
 strip(...d,...e,size,'#fff','water',.019);
 strip(...reach(a,b,(bottom-a[1])/(b[1]-a[1])),...b,width,'#fff','water',.021);
 strip(...b,...c,width,'#fff','water',.021);
 for(const [p,q,r] of [[a,b,w],[b,c,w],[d,e,size/2]]){
  const len=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/len,dz=(q[1]-p[1])/len,N=Math.ceil(len/4);
  const at=(f,o)=>[p[0]+f*dx-dz*o,p[1]+f*dz+dx*o];
  for(let j=0;j<N;j++){
   const u=len*j/N,v=len*(j+1)/N,mid=at((u+v)/2,0);
   for(const s of [-1,1]){
    const [x,z]=at((u+v)/2,s*(r+.47));
    if(p===d&&u<w+.8||p!==d&&x<b[0]&&Math.abs(z-b[1])<size/2+1.6||Math.abs(z-bridgeZ)<6.88)continue;
    const f=at(u,s*(r+.54)),g=at(v,s*(r+.54));
    strip(...f,...g,1.117,[.81,.916,.63],'grass',.032,3.83);
    const stone=p!==d&&s===1&&Math.abs(z-bridgeZ)<35.04;
    if(stone){
     const A=at(u,s*(r+.105)),B=at(v,s*(r+.105));
     beam([A[0],.149,A[1]],[B[0],.149,B[1]],.148,.148,'#aaa497','solid',5)
    }
    const n=stone?1:3+~~(R()*4);
    for(let i=0;i<n;i++){
     const [X,Z]=at(u+R()*(v-u),s*(r-.21+R()*.988));
     sedge(X,Z,.258+R()*(stone?.411:.667),R()<.12?2:0,.004,R()*PI,'#d8dfba')
    }
   }
   // The district's ordinary 4.9 m road clearance is too generous here:
   // it otherwise lets the avatar walk on the channel beside the lane.
   if(p===d)k.wall(mid[0],mid[1],v-u+.035,size-.013,2.16);
  }
 }
 const bx=P[0]+.167,half=w+1.27;
 for(const s of [-1,1]){
  const z=bridgeZ+s*4.225;
  const pt=(t,h)=>[bx+t,h,z+t*6.1/341];
  for(const y of [.257,.661])beam(pt(-half,y),pt(half,y),.068,.068,'#b5ab96','solid',4);
  for(let j=0;j<=7;j++){
   const t=half*(2*j/7-1),[x,_,v]=pt(t,0);
   box(x,.408,v,.149,.785,.164,'#bdb6a8','plaza',2.6);
   box(x,.801,v,.166,.064,.171,'#ccc5b9')
  }
  for(let j=0;j<8;j++){
   const [x,_,v]=pt(half*((j+.5)/4-1),0);
   k.wall(x,v,half/4+.014,.174,.842)
  }
  // Collision follows the water immediately outside the two low rails;
  // the full road and the foot strip remain free in both directions.
  k.wall(bx,bridgeZ+s*6.281,width-.01,3.92,2.19)
 }
 k.s.fuminBridge={...k.s.world(bx,bridgeZ),width:8.45,span:2*half}
}
// The street panorama looks into an open hardstanding, not through the
// office. The dark upper stair core is set back behind the two-storey wing.
// Only the plate legible in the view and supported by the district roster
// is lettered; no inferred tenant, public access or indoor layout.
function groundsOffice(k){
 const wall='#e1ded4',sill='#a7aaa8',trim='#555f61',pane='#adc3cc';
 const main=[89.48,-400.09,42.74,13.19],annex=[105.55,-420.26,8.32,27.15],shed=[67.11,-423.87,10.14,17.4];
 k.s.parkBuildings=[[...main,'#aea9a0'],[...annex,'#c9bca5'],[...shed,'#94a6ac'],[X-6.43,Z+.37,3.93,2.977,'#978e82']];
 const shell=([u,v,w,d],h,c)=>{k.solid(u,h*.5,v,w,h,d,c,'plaza',4.823);box(u,h+.094,v,w+.29,.196,d+.335,'#bbbdb9')};
 plane(87,.066,-419.25,53.17,39.93,'#d9d8cf','plaza',9.337);
 plane(92,.072,-438.32,9.291,5.115,'#d9d6cf','plaza',9.337);
 k.ramp(87,-419.25,53.16,39.91,.063);
 shell(main,8.52,wall);shell(annex,3.76,'#edece5');
 const [x,z,w,d]=main,front=z-d/2;
 const row=(q,y,v,width,height,s)=>{
  box(q,y,v,width,height,.102,trim);box(q,y,v+s*.061,width-.115,height-.132,.042,pane,'glass');
  box(q,y-height/2-.039,v+s*.086,width+.186,.086,.246,sill);
  box(q,y+.49,v+s*.102,width-.133,.037,.037,trim);
  for(let j=-1;j<=1;j++)box(q+j*width/4,y,v+s*.102,.042,height-.122,.038,trim)
 };
 for(let s of [-1,1]){
  const v=z+s*d/2;
  for(let m=0;m<2;m++)for(let j=0;j<10;j++){
   const u=x+(j-4.5)*w/10,door=s===-1&&m===0&&j===7;
   row(u,door?1.635:2.251+m*3.682,v,w/10-.406,door?3.12:2.366,s);
   if(door){
    box(u,3.434,v-.628,5.262,.163,1.727,'#dee4db');
    for(let i of [-1,1])box(u+i*2.381,1.703,v-1.319,.146,3.417,.139,sill);
    k.wall(u,v-.708,4.96,1.527,3.52)
   }
  }
  for(let j=-5;j<=5;j++)box(x+w*j/10,4.041,v+s*.15,.326,8.041,.345,'#e8e6dc');
  for(let y of [3.964,7.96]){
   box(x,y,v+s*.259,w+.116,1.007,.351,'#c3c8cb','slate',1.245);
   box(x,y+.515,v+s*.331,w+.188,.112,.319,'#d2d4d1');
   box(x,y-.522,v+s*.336,w+.144,.089,.283,'#a9b1ae')
  }
  for(let j=0;j<=13;j++)box(x+w*(j/13-.5),8.991,v,.048,.562,.068,trim,'fine');
  box(x,9.224,v,w+.11,.065,.067,trim,'fine')
 }
 for(let s of [-1,1]){
  const u=x+s*(w/2+.033);
  for(let i=0;i<2;i++){
   box(u,4.167,z+3.858*i-1.936,.143,7.716,3.645,'#93a8b6','glass');
   for(let j=1;j<5;j++)box(u+s*.086,1.667*j,z+3.858*i-1.936,.044,.035,3.681,trim,'fine')
  }
 }
 box(103.163,9.938,-398.641,12.162,3.14,8.423,'#9aafbd','glass');
 box(103.163,11.559,-398.641,12.82,.377,8.977,'#9a9e9c','slate',2.464);
 for(let j=-4;j<=4;j++)box(103.163+j*1.504,10.063,-402.897,.057,2.95,.066,trim,'fine');
 const left=annex[0]-annex[2]/2,lip=annex[1]-annex[3]/2;
 for(let i=0;i<5;i++){
  const v=lip+2.767+i*5.13;
  box(left,1.868,v,.111,1.98,3.866,'#a4a7a0','glass');
  box(left-.186,.814,v,.498,.149,4.131,'#b8bab5');
  for(let j=-7;j<=7;j++)box(left-.119,1.863,v+j*.25,.055,2.084,.024,'#c5c4bb','fine')
 }
 box(left-.065,2.032,lip+1.199,.179,2.733,.393,'#c0bdb0');
 sign('盐城市大丰区园林管理处',left-.16,2.025,lip+1.199,.336,2.556,-PI*.5,{vertical:true,bg:'#c3bfb2',fg:'#212c2c',light:false,font:'KaiTi,"Microsoft YaHei"',w:192,h:1228});
 box(annex[0],1.93,lip-.086,5.563,2.52,.115,'#adbdc6','glass');
 for(let j=-9;j<=9;j++)box(annex[0]+j*.278,1.926,lip-.192,.041,2.531,.059,'#d8d6cc','fine');
 // Corrugated maintenance bay seen to the right of the yard.
 const [u,v,cw,cd]=shed;
 k.solid(u,2.415,v,cw,4.83,cd,'#a2b1bc');box(u,4.891,v,cw+.421,.142,cd+.578,'#9eacb5');
 for(let i=0;i<=32;i++)box(u+cw*(i/32-.5),2.415,v-cd/2-.037,.069,4.859,.087,'#c8d1d3','fine');
 for(let j=-1;j<=1;j++){
  let q=v+j*5.367;
  box(u+cw/2+.044,2.066,q,.105,4.11,5.256,'#d2d2c9');
  for(let i=0;i<20;i++)box(u+cw/2+.106,.171+i*.192,q,.031,.022,5.157,'#a3abae','fine')
 }
 box(u,2.539,v-cd/2-.833,cw+.258,.119,1.752,'#7a9faf');
 for(let j of [-1,0,1])box(u+j*4.978,1.294,v-cd/2-1.507,.085,2.586,.089,trim);
 k.wall(u,v-cd/2-.836,cw,1.695,2.612);
 for(let j=0;j<7;j++)plane(74.555+j*2.627,.081,-424.709,.063,5.214,'#f6edd6','base');
 plane(82.432,.081,-422.09,15.851,.066,'#f6edd6','base');
 box(81.715,.248,-418.372,16.362,.443,4.143,'#899a46','fmHedge',1.264);
 for(let j=0;j<4;j++){
  const x=75.91+j*3.803;k.tree(x,-418.341,4.023+j%2*.845,1.45+j%3*.326);
  for(let s of [-1,1])face(x+s*1.001,.691,-419.754,1.991,1.105,'#b9503e','fmSprigs',PI)
 }
 k.wall(81.715,-418.372,16.362,4.143,.726);
 rail(k,61.119,87.577);
 for(let j=0;j<=4;j++){
  let x=61.119+j*6.614,z=fenceLine(x);
  box(x,2.361,z,.27,.471,.269,'#fce5ae','litDecor');box(x,2.634,z,.386,.096,.384,metal);
  for(let s of [-1,1])beam([x+.13*s,2.529,z-.142],[x,2.353,z-.142],.013,.013,metal,'fine',4)
 }
 k.name('大丰区园林管理处',87.15,-416.373,53.81,46.255);
 k.s.groundsOffice={main,annex,shed,approach:k.s.world(91.67,axis(91.67)),yard:k.s.world(94.414,-413.93)}
}
export function fuminShore(k){
 paints();waterways(k);entrance(k);groundsOffice(k);
 rail(k,-163.13,-26.27);rail(k,9.17,23.37);
 const old=k.s.parkFloor;
 k.s.parkFloor=(x,z)=>(Math.abs(x-X)<15.84&&Math.abs(z-Z+.573)<8.593)||(x>60&&x<114&&z<-397&&z>-439)?'gardenPath':old(x,z)
}
