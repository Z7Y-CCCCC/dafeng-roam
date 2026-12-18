// North-up school geometry lives beneath the original street-facing root.
// One transform handles render meshes, ramps, head smoothing, room jumps,
// colliders and instanced desks, including the west-facing Jin Feng gateway.
import {chunkGroup,box,quad,plane,strip,beam,post,face,ring,oval,crown,PI,TAU,seeded} from './siteKit.js';
import {schoolSites,fieldDistance} from './schoolPlan.js';
import {parked} from './streetLife.js';
const chalk='#f4f1dc',metal='#52666b';
export function northFrame(k,parent,x,z,draw){
 const s=k.s,angle=-s.rot,offset=s.local(s.x+x,s.z+z);
 const point=(u,v)=>s.local(s.x+x+u,s.z+z+v);
 const dims=(w,d)=>s.s?[d,w]:[w,d];
 const pointWorld=(u,v)=>({x:s.x+x+u,z:s.z+z+v});
 const q={s:{id:s.id,world:pointWorld,rot:0}};
 q.wall=(u,v,w,d,hi,lo)=>{const a=point(u,v);k.wall(a.x,a.z,...dims(w,d),hi,lo)};
 q.circle=(u,v,r,hi,lo)=>{const a=point(u,v);k.circle(a.x,a.z,r,hi,lo)};
 q.solid=(u,y,v,w,h,d,c,m='solid',tile=0,collide=true)=>{
  box(u,y,v,w,h,d,c,m,tile);if(collide)q.wall(u,v,w,d,y+h*.5,y-h*.5)
 };
 q.ramp=(u,v,w,d,h,upper=false)=>{
  const a=point(u,v),height=typeof h==='function'?((U,V)=>{const b=s.world(U,V);return h(b.x-s.x-x,b.z-s.z-z)}):h;
  k.ramp(a.x,a.z,...dims(w,d),height,upper)
 };
 q.deck=(u,v,w,d,y=.12,col='#eae6df',mat='plaza',thickness=.17,tile=5.1)=>{
  box(u,y-thickness*.5,v,w,thickness,d,col,mat,tile);q.ramp(u,v,w+.04,d+.04,y,y>.49)
 };
 q.name=(name,u,v,w,d,h)=>{const a=point(u,v);k.name(name,a.x,a.z,...dims(w,d),h)};
 q.mark=(name,u,v,yaw=0,pitch=.01,h=0)=>{const a=point(u,v);return k.mark(name,a.x,a.z,yaw-angle,pitch,h)};
 q.instance=(g,u,v,y,range,maxY,turn=0)=>{
  const a=point(u,v),clone=k.instance(g,a.x,a.z,y,range,maxY,angle+turn);
  clone.name=s.id+':class:interior';return clone
 };
 q.tree=(u,v,h,r)=>{
  const p=pointWorld(u,v);(s.weatherTrees??=[]).push([p.x,p.z,r]);
  crown(u,v,h,r,Math.sin(u*43+v*19)*PI,'#d3e4ae',3);q.circle(u,v,.173)
 };
 const g=chunkGroup(()=>draw(q));g.rotation.y=angle;g.position.set(offset.x,0,offset.z);
 g.matrixAutoUpdate=false;g.updateMatrix();parent.add(g)
}
function auxiliary(k,[x,z,w,d,levels],primary,index){
 // Shells only. A roof alone cannot identify subjects, room names or tenants.
 const floor=3.62,h=floor*levels,wall=primary?'#f4e6de':'#e5e5de',band=primary?'#daa8a8':'#c8c4b4';
 k.solid(x,h/2,z,w,h,d,wall,'childTile',3.91);
 box(x,h+.16,z,w+.43,.351,d+.46,band);
 box(x,h+.344,z,w+.48,.051,d+.49,'#efe4d4');
 box(x,h+.382,z,w-.57,.056,d-.58,index%3===0?'#737e7f':'#696c67');
 const doorW=w>d?w:d,side=w>d?1:-1,n=Math.max(2,Math.round(doorW/3.81));
 for(let i=0;i<n;i++)for(let floorN=0;floorN<levels;floorN++){
  const u=doorW*((i+.5)/n-.5),y=floorN*floor+1.963,span=doorW/n*.696;
  for(let a of [-1,1]){
   const X=x+(side>0?u:a*(w*.5+.046)),Z=z+(side>0?a*(d*.5+.046):u);
   const yaw=side>0?(a>0?0:PI):a*PI/2;
   face(X,y,Z,span,1.835,'#c3ced0','screenGlass',yaw);
   for(let j of [-1,0,1]){
    const p=u+span*.5*j;
    box(x+(side>0?p:a*(w*.5+.062)),y,z+(side>0?a*(d*.5+.062):p),
      side>0?.067:.102,1.941,side>0?.102:.067,'#f2efe5','fine')
   }
   box(X,y+.513,Z,side>0?span:.14,.074,side>0?.14:span,'#e4dfd2','fine');
   box(X,y-.978,Z,side>0?span+.17:.316,.127,side>0?.316:span+.17,'#ddd5ca','fine')
  }
 }
 for(let j=0;j<levels;j++){
  const y=floor*j+.376;
  box(x,y,z,w+.288,primary?.774:.445,d+.289,band,'childTile',4.32);
  box(x,y+.418,z,w+.317,.077,d+.313,'#faf6ed','fine')
 }
 // End elevation with inset paired windows, not rows of fictitious shops.
 for(let i=0;i<levels;i++)for(let a of [-1,1])for(let t of [-1,1]){
  const Y=2.08+i*floor;
  if(side>0)face(x+a*(w*.5+.021),Y,z+t*d*.224,1.81,1.782,'#b7caca','screenGlass',a*PI/2);
  else face(x+t*w*.191,Y,z+a*(d*.5+.021),1.727,1.828,'#bdcbcc','screenGlass',a>0?0:PI)
 }
}
function boundary(k,P){
 // Walkable entrance is a gap in the boundary, never a second invisible wall.
 for(let i=0;i<P.length;i++){
  const [x,z]=P[i],[X,Z]=P[(i+1)%P.length];
  if(k.s.id==='xf'?z===0&&Z===0:x===-1&&X===-1)continue;
  const W=Math.abs(X-x),D=Math.abs(Z-z),u=(x+X)/2,v=(z+Z)/2,n=Math.ceil((W+D)/4.5);
  k.solid(u,.834,v,W+.241,1.692,D+.241,'#dedbd0','childTile',3);
  box(u,1.698,v,W+.384,.143,D+.384,'#928f81');
  for(let j=0;j<=n;j++)box(x+(X-x)*j/n,.907,z+(Z-z)*j/n,.412,1.826,.409,'#e8e3d8','childTile',3.1)
 }
}
function stripeCourt(k,x,z,scale){
 const mark=(u,v,w,d,color=chalk,h=.089)=>plane(x+u*scale,h,z+v*scale,w*scale,d*scale,color);
 plane(x,.068,z,16.77*scale,32.6*scale,'#e6a696','track',4.2);
 plane(x,.071,z,15.3*scale,28.45*scale,'#77988b','court',4.4);
 for(const a of [-1,1]){
  mark(a*7.507,0,.086,28);mark(0,13.96*a,15.1,.081);
  mark(0,11.088*a,4.84,5.716,'#ad5e46',.08);
  for(const j of [-1,1])mark(j*2.424,11.088*a,.066,5.716);
  mark(0,8.192*a,4.94,.081);
  ring(x,.092,z+8.192*a*scale,1.82*scale,1.82*scale,1.732*scale,1.732*scale,chalk,'base',0,TAU,32);
  const start=a>0?PI/2:PI*1.5;
  ring(x,.093,z+12.63*a*scale,6.58*scale,6.58*scale,6.5*scale,6.5*scale,chalk,'base',start,start+PI,42);
  const Z=z+a*14.847*scale,v=Z-a*1.673;
  post(x,Z,.076,3.037,.098,'#396865','solid',8);k.circle(x,Z,.169,3.26);
  box(x,.71,Z,.389,1.386,.387,'#2a6459');
  beam([x,2.27,Z],[x,3.287,v],.088,.076,'#397571');
  box(x,3.418,v,1.873,1.129,.09,'#dbdfd8');
  face(x,3.418,v-a*.052,1.802,1.089,'#fff','backboard',a<0?0:PI);
  ring(x,3.056,v-a*.30,.24,.24,.202,.202,'#c95837','two',0,TAU,20);
  for(let i=0;i<9;i++){
   const t=TAU*i/9;
   beam([x+.217*Math.cos(t),3.054,v-a*.30+.217*Math.sin(t)],[x+.144*Math.cos(t+.32),2.723,v-a*.30+.144*Math.sin(t+.32)],.008,.008,'#efe8d7','fine',4)
  }
 }
 mark(0,0,15,.084);
 ring(x,.092,z,1.817*scale,1.817*scale,1.73*scale,1.73*scale,chalk,'base',0,TAU,32);
 k.name('篮球场',x,z,16.6*scale,32.35*scale)
}
function runningTrack(k,field){
 const {x,z,horizontal:H,l,r,border,lanes}=field,inner=r-border;
 const dims=(w,d)=>H?[d,w]:[w,d];
 const center=(u,v)=>H?[x+v,z+u]:[x+u,z+v];
 const line=(u,v,w,d,y=.093,c=chalk,m='base',rep=0)=>{
  const [X,Z]=center(u,v);plane(X,y,Z,...dims(w,d),c,m,rep)
 };
 const arc=(R,I,y,c,m='base',rep=0)=>{
  for(const a of [-1,1]){
   const [X,Z]=center(0,l*a);
   const start=H?(a>0?0:PI):(a>0?-PI/2:PI/2);
   ring(X,y,Z,R,R,I,I,c,m,start,start+PI,78,rep);
   line(a*(R+I)/2,0,R-I,l*2,y,c,m,rep)
  }
 };
 // Separate surfaces: a real straightaway with two semicircular bends, not
 // a stretched ellipse. Lane count and paint thickness are illustrative.
 line(0,0,2*r+3.14,2*(r+l)+2.81,.029,'#e5b2a3','track',4.35);
 arc(r,inner,.054,'#f7b8a5','track',3.25);
 for(let j=0;j<=lanes;j++){
  const radius=inner+j*border/lanes;
  arc(radius+.036,radius-.036,.083,'#ffe1c8')
 }
 for(let i=0;i<lanes;i++){
  const offset=inner+(i+.5)*border/lanes;
  for(let a of [-1,1]){
   line(offset*a,l-1.3,border/lanes,.116,.094);
   for(let j=-2;j<=2;j++)line(offset*a,j*l*.327,.411,.079,.093,j%2?'#fff9e8':'#efc490')
  }
 }
 const turf=H?[.103,.611,.215]:[.774,.798,.455];
 arc(inner-.04,0,.062,turf,'grass',4.62);
 if(H){
  // The Xingfu Road field has a transverse striped football pitch. The
  // reddish court on the east is separate from the infield.
  const W=29.2,L=52;
  for(let j=0;j<14;j++)line(0,(j-6.5)*L/14,W,L/14+.003,.074,j%2?[.11,.746,.263]:[.085,.505,.176],'grass',4.63);
  for(const a of [-1,1]){
   line(a*W/2,0,.111,L);line(0,a*L/2,W,.113);
   for(const [w,d] of [[18,7.39],[8.86,2.92]]){
    for(const j of [-1,1])line(j*w/2,a*(L-d)*.5,.101,d);
    line(0,a*(L/2-d),w,.115)
   }
   const end=x+a*L/2;
   for(const t of [-1,1]){
    post(end,z+t*2.46,.075,2.03,.053,'#efefe3','solid',7);
    post(end+a*1.41,z+t*2.46,.075,1.754,.044,'#efefe3','solid',7);
    k.circle(end,z+t*2.46,.056,2.106);
    k.wall(end+a*.71,z+t*2.46,1.437,.057,1.991);
    beam([end,2.09,z+t*2.46],[end+a*1.41,1.81,z+t*2.46],.052,.051,'#efefe3');
    face(end+a*.732,1.01,z+t*2.46,1.42,1.87,'#fff','net',0,1.4,1.92)
   }
   box(end,2.09,z,.107,.105,5,'#fff');
   box(end+a*1.41,1.81,z,.073,.069,4.967,'#e2e8db');
   quad([[end,2.09,z-2.46],[end,2.09,z+2.46],[end+a*1.41,1.81,z+2.46],[end+a*1.41,1.81,z-2.46]],'#fff','net',[0,0,4.92,0,4.92,1.437,0,1.437]);
   face(end+a*1.41,.953,z,4.93,1.804,'#fff','net',a*PI/2,4.9,1.844);
   k.wall(end+a*1.41,z,.076,4.872,1.903)
  }
  line(0,0,W,.095);ring(x,.096,z,4.396,4.396,4.296,4.296,chalk,'base',0,TAU,48)
 }
 k.name('运动场',x,z,...dims(2*r+1.5,2*(r+l)+1.591))
}
function primaryForecourt(k){
 // Pale concentric paving is visible just inside the gate. The centre stays
 // walkable; there is no evidence for a flag plinth blocking this vista.
 plane(0,.035,-16.6,30.7,36.8,'#f2eadc','plaza',5.13);
 oval(-.72,.06,-18.5,14.5,14.5,'#f4e2c8','plaza',84,6.21);
 for(let r of [4.42,7.89,11.44,14.25]){
  ring(-.72,.068,-18.5,r,r,r-.33,r-.33,r<10?'#b19c80':'#b59c83','base',0,TAU,100);
  ring(-.72,.069,-18.5,r-.45,r-.45,r-.56,r-.56,'#faf3de','base',0,TAU,100)
 }
 for(let i=0;i<12;i++){
  const a=i*TAU/12;
  strip(-.72+Math.cos(a)*4.8,-18.5+Math.sin(a)*4.8,-.72+Math.cos(a)*13.67,-18.5+Math.sin(a)*13.67,.043,'#bcac96','base',.067)
 }
 plane(29.02,.033,-128.65,45.8,17.39,'#799785','court',4.3);
 for(const a of [-1,1]){
  plane(29.02,.065,-128.65+a*7.924,44.494,.091,'#e4ebcd');
  plane(29.02+a*22.14,.065,-128.65,.092,15.844,'#e4ebcd')
 }
 // Gaps in front of both stair landings stay open.
 for(const x of [-27.5,-21.44])for(const z of [-91.9,-88.64]){
  box(x,.249,z,4.296,.493,1.68,'#aba88f','childTile',2.4);
  box(x,.56,z,4.369,.187,1.754,'#8ea765','hedge',1.56);k.wall(x,z,4.335,1.746,.667)
 }
}
function juniorDrive(k){
 // Satellite + street photograph: the school is reached along a deep,
 // straight apron with parked cars to the south, not through a classroom.
 plane(-58.6,.04,1.8,87.67,13.22,'#c3c3bc','street',5.2);
 plane(-60.3,.044,8.95,76.6,5.83,'#e4dfd2','walk',4.7);
 for(let i=0;i<24;i++){
  const x=-93.3+i*2.94;
  plane(x,.061,8.64,.079,5.13,'#f8f3e2');
  if(i%4===1||i%5===0)continue;
  parked(x+1.47,8.707,.055,i%8,.044,false);
  k.wall(x+1.47,8.707,2.047,4.498,1.538)
 }
 for(let z of [-2.696,5.494])strip(-14,z,-91,z,.096,'#eceae1','base',.057);
 for(let i=0;i<13;i++)plane(-17.1-i*5.825,.06,1.4,2.59,.102,'#efe5c8');
 plane(-128.3,.041,-41,53,9.4,'#eae3d8','plaza',5.3);
 for(const [x,z]of [[-117,-43],[-136.7,-43]]){
  box(x,.218,z,6.51,.376,3.62,'#ded5c0','childTile',3.16);box(x,.459,z,6.234,.407,3.413,'#a1b77e','hedge',1.79);k.wall(x,z,6.37,3.55,.674)
 }
}
export function buildYard(k,parent){
 const s=k.s,plan=schoolSites[s.id],primary=s.id==='xf';
 s.schoolGrass=(x,z)=>fieldDistance(plan.field,x-s.x,z-s.z)<plan.field.r-plan.field.border;
 northFrame(k,parent,0,0,q=>{
  if(primary){
   plane(0,-.018,-97.5,126.4,195,[.485,.894,.38],'grass',5.1);
   plane(0,.017,-87.3,121.3,100.7,'#e6e4da','walk',5.12);
   plane(0,.02,-165.7,123.4,53.8,'#edb2a8','track',4.791);
   plane(0,.027,-16.4,30.7,36,'#e5dfcf','walk',5)
  }else{
   plane(-78.75,-.018,-13.5,155.5,193,'#e6e1d5','walk',5.5);
   plane(-127.5,-.018,101,58,36,'#e4dbc8','walk',4.81)
  }
  for(let [x,z,w,d] of plan.paths)plane(x,.032,z,w,d,'#f1ebe1','plaza',5.14);
  boundary(q,plan.outline);
  plan.blocks.forEach((b,i)=>auxiliary(q,b,primary,i));
  if(primary)primaryForecourt(q);else juniorDrive(q);
  runningTrack(q,plan.field);
  for(let [x,z] of plan.courts)stripeCourt(q,x,z,plan.courtScale);
  const rng=seeded(primary?5721:3721);
  for(const [x,z] of plan.trees)q.tree(x,z,5.68+2.24*rng(),2.406+.972*rng());
  // Continuous canopy on the west edge of the Jin Feng field. Tree
  // count and spacing are illustrative; keep all trunks off the track.
  if(!primary)for(let i=0;i<13;i++)q.tree(-154.8+rng()*.45,3.44+i*8.712,7.95+2.24*rng(),3.39+.78*rng());
  for(const stop of plan.stops)q.mark(...stop)
 });
 k.mark('门前',.2,8.1,-.255,.032)
}
