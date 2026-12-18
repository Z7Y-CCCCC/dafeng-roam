import {terrainY} from './terrain.js';
import {T,scene,cam,sim,chunkGroup,mats,material,canvas,grain,textMat,box,beam,quad,post,plane,face,strip,oval,ring,shade,ao} from './gfx.js';
import {PI,TAU,clamp,seeded,slope,inPoly} from './layout.js';
import {addLedge} from './climb.js';
import {sites,places,siteAt,dist} from './town.js';
import {atlas,nightPaint,labelFace,F,lamp,crown,sitBench} from './urbanPaint.js';
export {T,scene,cam,sim,chunkGroup,mats,material,canvas,grain,textMat,box,beam,quad,post,plane,face,strip,oval,ring,shade,ao,PI,TAU,clamp,seeded,inPoly,sites,places,siteAt,dist,atlas,nightPaint,labelFace,F,lamp,crown,sitBench};
const states=[],solids=new Map(),spots=[];
const templateBounds=new WeakMap();
// Bounds in the site's *local* frame. Capture before parenting: moving the
// district root later must not translate the box twice. Template props share
// vertex arrays; scan one prototype, not all identical supermarket baskets.
function boundsOf(g){
 let b=templateBounds.get(g);
 if(!b){b=new T.Box3().setFromObject(g);templateBounds.set(g,b)}
 return b
}
export const siteRadius=612,siteBuffer=126;
export const edgeDistance=(s,x,z)=>Math.hypot(Math.max(0,Math.abs(x-s.center.x)-s.w/2),Math.max(0,Math.abs(z-s.center.z)-s.d/2));
function prepareItem(it){
 const b=it.bounds;
 if(b?.isEmpty()===false){
  it.l=b.min.x;it.r=b.max.x;it.n=b.min.z;it.s=b.max.z;it.lo=b.min.y;it.hi=b.max.y
 }else{it.l=it.r=it.x;it.n=it.s=it.z;it.lo=it.hi=it.y}
 const width=Math.max(it.r-it.l,it.s-it.n);
 // A 140-m gallery is not a point. Guarantee an approach band outside all
 // edges; avoid extending the old centre range by an entire building width.
 it.interior=it.g.name.endsWith(':interior');
 it.band=it.interior?62:Math.max(Math.min(18,it.range),it.range-Math.min(it.range*.55,width*.5))+Math.min(9,it.range*.20);
 it.alt=Math.min(it.maxY,Math.max(.83,it.maxY-(it.hi-it.lo)*.5+.38));
 it.g.userData.skipMirror=true;
}
const empty=[],cell=9;
export const namedRooms=[],platforms=[],siteJumps=[];
export function localKey(x,z){return Math.floor(x/cell)*10007+Math.floor(z/cell)}
export function registerWall(a){
 const w=a.r||a.w/2,d=a.r||a.d/2;
 for(let i=Math.floor((a.x-w-1.61)/cell);i<=Math.floor((a.x+w+1.61)/cell);i++)for(let j=Math.floor((a.z-d-1.61)/cell);j<=Math.floor((a.z+d+1.61)/cell);j++){
  let k=i*10007+j;if(!solids.has(k))solids.set(k,[]);solids.get(k).push(a)
 }
}
export function nearbySolids(x,z,h,r=.325){
 return (solids.get(localKey(x,z))||empty).filter(a=>h<a.hi-.015&&h+1.7>=a.lo&&(a.r?(a.x-x)**2+(a.z-z)**2<(r+a.r)**2:Math.abs(a.x-x)<a.w*.5+r&&Math.abs(a.z-z)<a.d*.5+r))
}
export function siteBlocked(x,z,h,r=.325){
 for(const kit of states)if(kit.s.gap(x,z)<.65&&kit.tests.length){
  let p=kit.s.local(x,z);for(const test of kit.tests)if(test(p.x,p.z,r,h))return true
 }
 for(let a of solids.get(localKey(x,z))||empty){
  if(h>=a.hi-.015||h+1.7<a.lo)continue;
  if(a.r?(a.x-x)**2+(a.z-z)**2<(r+a.r)**2:Math.abs(a.x-x)<a.w*.5+r&&Math.abs(a.z-z)<a.d*.5+r)return true
 }
 return false
}
export function zoneName(x,z,h){
 const site=siteAt(x,z);if(!site||site.id==='fz')return '';
 let p=site.local(x,z);
 for(let a of site.spots||empty)if(Math.abs(p.x-a.x)<=a.w*.5&&Math.abs(p.z-a.z)<=a.d*.5&&Math.abs(h-a.h)<1.82)return a.name;
 return site.name
}
export function localKit(s){
 s.spots=[];
 const items=[],animations=[],tests=[];
 const swap=(w,d)=>[Math.abs(w*s.c+d*s.s),Math.abs(d*s.c-w*s.s)];
 function wall(x,z,w,d,hi=40,lo=-1,grip=null){
  const p=s.world(x,z),[W,D]=swap(w,d);
  const body={...p,w:W,d:D,hi,lo};
  registerWall(body);if(grip)addLedge(body,grip)
 }
 function circle(x,z,r,hi=32,lo=-1){const p=s.world(x,z);registerWall({...p,r,hi,lo})}
 function ramp(x,z,w,d,h,upper=false){
  const p=s.world(x,z),[W,D]=swap(w,d);
  slope(p.x,p.z,W,D,typeof h==='function'?((X,Z)=>{const t=s.local(X,Z);return h(t.x,t.z)}):h,upper)
 }
 function solid(x,y,z,w,h,d,c,m='solid',tile=0,collide=true){
  box(x,y,z,w,h,d,c,m,tile);if(collide)wall(x,z,w,d,y+h*.5,y-h*.5)
 }
 function deck(x,z,w,d,y=.12,col='#eae6df',mat='plaza',thickness=.17,tile=5.1){
  box(x,y-thickness*.5,z,w,thickness,d,col,mat,tile);ramp(x,z,w+.04,d+.04,y,y>.49)
 }
 function tree(x,z,h=7,r=3.55,fall=false){
  // Only actual tree locations can emit seasonal petals or leaves.
  if(s.id!=='hd'&&s.id!=='xq'){const w=s.world(x,z);(s.weatherTrees??=[]).push([w.x,w.z,r])}
  const n=Math.abs(Math.sin(723*x+67*z));
  crown(x,z,h,r,n*PI,fall?['#ffd454','#f6c764','#ffed75'][~~(n*3)]:'#d4e5ae',3);circle(x,z,.182)
 }
 function seat(x,z,a=0,y=.08){
  sitBench(x,z,a,y);
  if(['sa','sd','yx'].includes(s.id)){
   const r=a+s.rot;
   (s.seats??=[]).push({...s.world(x,z),y,dx:Math.sin(r),dz:Math.cos(r),yaw:PI-r,park:s.id})
  }
  wall(x,z,Math.abs(Math.cos(a))*2.2+.49,Math.abs(Math.sin(a))*2.2+.49,y+.971)
 }
 function lampPost(x,z,h=5.3,a=0){
  lamp(x,z,h,a);circle(x,z,.121)
 }
 function name(name,x,z,w,d,h=.08){s.spots.push({x,z,w,d,h,name})}
 function mark(name,x,z,yaw=0,pitch=.01,h=0){
  const p={...s.world(x,z),name,yaw:yaw-s.rot,pitch,level:h,site:s.id};siteJumps.push(p);return p
 }
 function detail(x,z,y,range,maxY,paint){
  const g=chunkGroup(paint,false);g.visible=false;g.name=s.id+':detail:'+items.length;
  items.push({x,z,y,range,maxY,g,bounds:boundsOf(g)});return g
 }
 function instance(g,x,z,y,range,maxY,a=0){
  let clone=g.clone();clone.position.set(x,y,z);clone.rotation.y=a;clone.visible=false;
  clone.updateMatrix();
  const bounds=boundsOf(g).clone().applyMatrix4(clone.matrix);
  items.push({x,z,y:y+1.42,range,maxY,g:clone,bounds});return clone
 }
 function tick(cb){animations.push(cb)}
 return {s,wall,circle,ramp,solid,deck,tree,lampPost,seat,name,mark,detail,instance,tick,items,animations,tests}
}
export function buildSite(s,fn){
 if(s.root)return;
 const kit=localKit(s);
 const root=chunkGroup(group=>fn(kit,group));
 root.position.set(s.x,terrainY(s.x,s.z),s.z);root.rotation.y=s.rot;root.name='district landmark · '+s.name;
 root.visible=false;
 for(let it of kit.items){prepareItem(it);root.add(it.g)}
 scene.add(root);root.updateMatrixWorld(true);root.matrixAutoUpdate=false;
 // Invisible Three.js groups are skipped by the renderer, but not by the
 // world-matrix traversal. Their transforms are static until they re-enter.
 const update=root.updateMatrixWorld;
 root.updateMatrixWorld=function(force){if(force||this.visible)update.call(this,force)};
 s.root=root;states.push(kit);
 return root
}
export function frameSites(p,t){
 for(const st of states){
  const s=st.s;
  const delta=edgeDistance(s,p.x,p.z);
  const inside=delta<siteRadius+(s.root.visible?46:0);
  s.root.userData.distance=delta;
  s.root.visible=inside;
  if(!inside)continue;
  const q=s.local(p.x,p.z);
  for(let item of st.items){
   const x=q.x,z=q.z,y=p.y-s.root.position.y,was=item.g.visible;
   const d=Math.max(0,item.l-x,x-item.r,item.n-z,z-item.s);
   const keep=was?Math.min(13,item.range*.23):0;
   const dy=Math.max(0,item.lo-y,y-item.hi);
   const centre=Math.max(Math.abs(x-item.x),Math.abs(z-item.z));
   item.g.visible=(d<item.band+keep||centre<item.range+keep)&&
    (dy<item.alt+(was?.7:0)||Math.abs(y-item.y)<item.maxY+(was?.6:0))
  }
  if(delta<337)for(const fn of st.animations)fn(t,q,p.y-s.root.position.y)
 }
}
export function siteText(label,w,h,opt={}){
 const id='sign:'+label+'|'+(opt.bg||'')+'|'+(opt.fg||'')+'|'+(opt.vertical||'');
 if(mats[id])return id;
 const cw=Math.ceil(Math.min(2048,Math.max(128,w*115))),ch=Math.ceil(Math.min(1400,Math.max(104,h*115)));
 textMat(id,label,{w:cw,h:ch,fg:'#fff9e9',font:F,shadow:true,weight:700,...opt});
 if(mats[id].isMeshLambertMaterial&&opt.light!==false)nightPaint(mats[id],opt.bg?.58:.96);
 return id
}
export function sign(str,x,y,z,w,h,a=0,opt={}){
 const id=siteText(str,w,h,opt);face(x,y,z,w,h,'#fff',id,a)
}
export function placard(id,labels,bg='#1d615b',fg='#fffce7',cols=4,w=384,h=108){
 if(mats[id])return;
 const m=atlas(id,[cols,Math.ceil(labels.length/cols),w,h],labels,(g,w,h,t,j)=>{
  g.fillStyle=Array.isArray(bg)?bg[j%bg.length]:bg;g.fillRect(0,0,w,h);
  g.lineWidth=1.5;g.strokeStyle='#fffce588';g.strokeRect(8,8,w-16,h-16);
  g.fillStyle=fg;g.font='600 '+Math.floor(h*.54)+'px '+F;g.fillText(t,w/2,h*.514,w-36)
 });
 nightPaint(m,.66)
}
export function doors(k,x,z,w=12,H=4.4,gap=5.16,y=0,color='#42616a'){
 const a=(w-gap)*.5;
 for(let s of [-1,1]){
  const X=x+s*(gap+a)*.5;
  box(X,y+H*.5,z,a,H,.108,'#b6cbd1','screenGlass');
  k.wall(X,z,a,.111,y+H,y);
  for(let t of [-1,1])box(X+t*a*.49,y+H*.5,z,.088,H,.164,color);
  box(X,y+1.22,z+.07,a,.119,.039,'#af523c','litDecor');
  for(let i=-2;i<=2;i++)box(X+i*a/5,y+1.224,z+.092,.187,.069,.01,'#fff8d5','litDecor');
  box(x+s*(gap/2+.055),y+1.115,z+.16,.053,.64,.066,'#b59864','fine')
 }
 box(x,y+H-.258,z,w+.2,.513,.287,color);box(x,y+H-.538,z,w+.2,.057,.302,'#fff6cf','litDecor')
}
export function railing(k,x1,z1,x2,z2,base,glass=true,height=1.18,c='#946641'){
 let L=Math.hypot(x2-x1,z2-z1),n=Math.ceil(L/1.98);
 const a=[x1,base+height,z1],b=[x2,base+height,z2];
 beam(a,b,.043,.043,c,'solid',7);
 for(let j=0;j<=n;j++){
  const f=j/n;
  post(x1+(x2-x1)*f,z1+(z2-z1)*f,base,height,.031,'#637778','fine',5)
 }
 if(glass)quad([[x1,base+.056,z1],[x2,base+.056,z2],b,a],'#dfefed','clearPane');
 else for(let u of [.24,.59])beam([x1,base+u,z1],[x2,base+u,z2],.028,.028,c,'solid',5);
 k.wall((x1+x2)*.5,(z1+z2)*.5,Math.abs(x2-x1)+.06,Math.abs(z2-z1)+.06,base+height,base-.06)
}
// Public stair flights are continuous. Visual treads and colliders share the same rise.
import {eyeFlight} from './motion.js';
export function stair(k,x,z0,z1,y0,y1,w=3.05,color='#c9c6b9',trim='#8f6039',moving=false){
 eyeFlight(k.s.world(x,z0),k.s.world(x,z1),w,y0,y1,!moving);
 const n=Math.ceil((y1-y0)/.171),depth=Math.abs(z1-z0)/n,sign=Math.sign(z1-z0),rise=(y1-y0)/n,L=Math.abs(z1-z0);
 const mid=(z1+z0)*.5;
 for(let i=0;i<n;i++){
  const z=z0+(z1-z0)*(i+.5)/n,y=y0+rise*(i+1);
  box(x,y-.149,z,w,.3,depth+.006,color,moving?'fine':'solid');
  box(x,y+.004,z-sign*(depth*.5-.027),w+.01,.012,.052,moving?'#eac148':'#9c9585','fine')
 }
 k.ramp(x,mid,w+.079,L+.08,(u,v)=>y0+(y1-y0)*clamp((v-z0)/(z1-z0),0,1),true);
 for(let s of [-1,1]){
  let X=x+s*(w/2-.051);
  beam([X,y0+.965,z0],[X,y1+.965,z1],.062,.062,trim,'solid',9);
  beam([X,y0-.132,z0],[X,y1-.132,z1],.129,.129,moving?'#6b7a80':'#ebe7da','solid',6);
  if(moving)quad([[X,y0,z0],[X,y1,z1],[X,y1+.963,z1],[X,y0+.963,z0]],'#abc9cf','clearPane');
  for(let i=0;i<=n;i+=moving?5:2){
   let z=z0+(z1-z0)*i/n;post(X,z,y0+rise*i,.963,.0245,'#57636a','fine',6)
  }
  // Localised rails allow another flight to sit exactly above this one.
  for(let i=0;i<n;i++){
   let z=z0+(z1-z0)*(i+.5)/n;k.wall(X,z,.094,depth+.05,y0+rise*i+1.124,y0+rise*i-.195)
  }
 }
 platforms.push({site:k.s.id,x,z0,z1,y0,y1,w})
}
export function hip(x,y,z,w,d,h,color='#a35a36',mat='tile'){
 const r=w*.5+.33,l=d*.5+.38,t=Math.max(.05,(w-d)*.5);
 const a=[x-r,y,z+l],b=[x+r,y,z+l],p=[x-r,y,z-l],q=[x+r,y,z-l],e=[x-t,y+h,z],f=[x+t,y+h,z];
 for(let P of [[a,b,f,e],[q,p,e,f],[p,a,e],[b,q,f]])quad(P,color,mat,P.map(([u,Y,v])=>[(u+v)/4.5,Y/3.12]).flat());
 box(x,y-.085,z,w+.796,.166,d+.814,'#ece2ce');
 beam(e,f,.12,.12,color,'fine',8)
}
export function planter(k,x,z,w,d,y=0,fall=false){
 box(x,y+.211,z,w,.417,d,'#c7c3ae','wall',3.3);box(x,y+.431,z,w+.091,.117,d+.1,'#e4dbc6','fine');
 box(x,y+.539,z,w-.2,.296,d-.23,fall?'#ded681':'#b2d0a5','hedge',2.65);
 k.wall(x,z,w,d,y+.65,y-.05)
}
export function timber(id='deckTimber'){
 if(mats[id])return;
 const r=seeded(9784);
 const m=material(id,canvas(768,768,(g,w,h)=>{
  for(let j=0;j<16;j++){
   const y=j*48;
   g.fillStyle=['#987657','#a7835f','#b48b63','#b8956d','#ac8561'][~~(r()*5)];g.fillRect(0,y,w,48);
   g.fillStyle='#493e31';g.fillRect(0,y,w,2.3);let off=~~(r()*600)+60;g.fillRect(off,y,2.4,48);
   for(let k=0;k<94;k++){
    let f=y+2+r()*46,X=r()*w;g.strokeStyle=r()>.5?'#f5c79335':'#6f4f3836';g.lineWidth=r()*1.36;
    g.beginPath();g.moveTo(X,f);g.quadraticCurveTo(X+66,f+.5-r()*2,X+r()*246,f+r()*1.5);g.stroke()
   }
   for(let u of [off-10,off+12])for(let v of [y+10,y+39]){g.fillStyle='#614c39';g.beginPath();g.arc(u,v,1.76,0,TAU);g.fill()}
  }grain(g,w,h,13,r)
 }),{shadow:false});nightPaint(m,.14)
}

