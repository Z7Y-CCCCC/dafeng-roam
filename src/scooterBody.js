// Parked electric step-throughs. All profiles, trim and print are original.
// Local +Z points towards the pillion. The same metre-scale wheel contacts
// are used in exterior street batches and rotated landmark subassemblies.
import {T,attachBatch,plane,quad,mats,canvas,grain,material,software} from './gfx.js';
import {TAU,PI,seeded} from './layout.js';
const models=new Map(),white='#ffffff',black='#262b2e',rubber='#272526',seat='#28282a',
      chrome='#cad0cf',steel='#697277',paint='enamel',dark='#35383b',lip='#aeb5b5';
const firm=[.72,.097],coat=[.923,.09],sides=[-1,1];
const swatch=(u,v)=>[u/512,1-v/512];
function surface(){
 if(mats.dfMoped)return mats.dfMoped;
 const atlas=canvas(512,512,(g,w,h)=>{
  const r=seeded(2204421);
  g.fillStyle='#fff';g.fillRect(0,0,w,h);
  function ring(x,y,r,c,width){
   g.beginPath();g.arc(x,y,r,0,TAU);
   if(width){g.lineWidth=width;g.strokeStyle=c;g.stroke()}
   else{g.fillStyle=c;g.fill()}
  }
  function metallic(x,y,r){
   const G=g.createLinearGradient(x,y-r,x,y+r);
   for(const [t,c]of [[0,'#40494b'],[.14,'#bfc8c8'],[.44,'#e5ebdf'],[.48,'#6b7372'],[.65,'#4a5556'],[1,'#a9a79a']])G.addColorStop(t,c);
   return G
  }
  ring(128,128,127,'#26272a');
  for(const [s,c]of [[119,'#383b3b'],[113,'#1f2324'],[94,'#393b3b'],[88,'#151818']])ring(128,128,s,c,2);
  for(let j=0;j<48;j++){
   g.save();g.translate(128,128);g.rotate(j*TAU/48);g.fillStyle='#1a1d1f';
   g.fillRect(-.99,114,2.3,12);g.restore()
  }
  ring(128,128,87,metallic(128,128,87));ring(128,128,77,'#191c1c');
  ring(128,128,66,'#494e4f',1.8);
  for(let j=0;j<10;j++){
   g.save();g.translate(128,128);g.rotate(j*TAU/10);
   g.beginPath();g.moveTo(-11,19);g.lineTo(4,23);g.lineTo(19,79);g.lineTo(9,79);g.closePath();
   g.fillStyle=metallic(0,50,48);g.fill();g.lineWidth=1.3;g.strokeStyle='#c9cecc';g.stroke();g.restore()
  }
  ring(128,128,43,metallic(128,128,45));ring(128,128,32,'#485153');ring(128,128,19,'#9da5a5');
  ring(128,128,12,'#343b40');ring(128,128,7,'#d4d6ce');
  for(let j=0;j<6;j++)ring(128+25*Math.cos(j*PI/3),128+25*Math.sin(j*PI/3),3.5,'#d0d1c8');
  for(const [x,m]of [[320,0],[448,1]]){
   const y=67,L=g.createRadialGradient(x-14,y-14,3,x,y,55);
   for(const [t,c]of (m?[[0,'#577879'],[.6,'#173137'],[.93,'#10191b'],[1,'#566762']]:[[0,'#fffdf8'],[.48,'#eee9cd'],[.75,'#b6c5cc'],[.91,'#dfebee'],[1,'#667981']]))L.addColorStop(t,c);
   ring(x,y,62,'#252d2e');ring(x,y,60,metallic(x,y,60));ring(x,y,54,L);
   if(m){
    for(let j=0;j<18;j++){
     const a=.34+j/17*(PI-.65);ring(x-43*Math.cos(a),y-43*Math.sin(a),2,j>14?'#f18b5c':'#d8f7ee')
    }
    g.strokeStyle='#e55c3a';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x-32,y-17);g.stroke();
    g.fillStyle='#9cd8ce';g.fillRect(x-20,y+17,40,11);ring(x,y,5,'#b8c8c7')
   }else for(let j=-4;j<=4;j++){
    const d=Math.sqrt(47**2-(j*9)**2);g.fillStyle='#9bb2b55c';g.fillRect(x-d,y+j*9,d*2,2.6)
   }
  }
  const tail=g.createLinearGradient(0,144,0,220);
  for(const [s,c]of [[0,'#4d1716'],[.17,'#d7402c'],[.43,'#ff7161'],[.48,'#a11917'],[.86,'#ce2722'],[1,'#571816']])tail.addColorStop(s,c);
  g.fillStyle=tail;g.fillRect(263,142,240,84);
  for(let j=0;j<66;j++){g.fillStyle=j%2?'#fff1bc21':'#601a143e';g.fillRect(265+j*3.58,150,2.18,65)}
  g.fillStyle='#ea9d51';g.fillRect(266,151,23,63);g.fillRect(476,151,23,63);
  // A lightly quilted, spotted winter lap apron observed in the street.
  g.fillStyle='#6d3743';g.fillRect(0,262,256,250);
  for(let i=-2;i<11;i++){
   g.strokeStyle='#ed988a4a';g.lineWidth=1.1;
   for(let s of sides){
    g.beginPath();g.moveTo(0,245+i*52);g.lineTo(258,245+i*52+s*258);g.stroke()
   }
  }
  for(let i=0;i<9;i++)for(let j=0;j<8;j++){
   const x=i*31+8+(j%2)*14,y=272+j*31;
   if(x>250)continue;
   for(let a=0;a<4;a++)ring(x+Math.cos(a*1.57)*3.15,y+Math.sin(a*1.57)*3.15,2.72,'#f3dfbbcc');
   ring(x,y,2,'#d68e60')
  }
  // Blue-grey curved sun covers with a stitched edge.
  const shade=g.createLinearGradient(264,0,506,0);
  for(const [s,c]of [[0,'#385568'],[.06,'#4d7a86'],[.41,'#81acac'],[.67,'#63909b'],[1,'#325763']])shade.addColorStop(s,c);
  g.fillStyle=shade;g.fillRect(263,264,247,113);
  for(const x of [269,278,496,504]){g.fillStyle='#e9f3e8a4';g.fillRect(x,267,1.76,107)}
  for(const y of [269,369]){g.fillStyle='#ebefe492';g.fillRect(264,y,242,2.8)}
  grain(g,512,387,10,r)
 });
 const m=material('dfMoped',atlas,{side:T.DoubleSide,wrap:false});
 m.customProgramCacheKey=()=> 'moped-enamel-3';
 m.onBeforeCompile=s=>{
  // Paint only the pressed metal, never the rubber, chrome or lamps.
  s.vertexShader=s.vertexShader.replace('#include <color_vertex>',[
   '#include <color_vertex>','#ifdef USE_INSTANCING_COLOR',
   'vColor.rgb=color.rgb*mix(vec3(1.), instanceColor.rgb,step(.885,uv.x)*(1.-step(.133,uv.y)));',
   '#endif'].join('\n'));
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
   'float dfShell=step(.885,vMapUv.x)*(1.-step(.133,vMapUv.y));',
   'vec3 dfV=normalize(vViewPosition);',
   'float dfEdge=pow(1.-clamp(dot(normal,dfV),0.,1.),3.);',
   'float dfGlint=pow(max(0.,dot(reflect(-dfV,normal),normalize(vec3(-.42,.73,.57)))),19.);',
   'outgoingLight+=dfShell*(.083*dfEdge+.184*dfGlint)*(outgoingLight+.12);',
   '#include <opaque_fragment>'].join('\n'))
 };
 return m
}
function geometry(kind,lod){
 const key=kind*3+lod;if(models.has(key))return models.get(key);
 const hi=lod===0,far=lod===2,N=hi?14:far?6:9,ns=hi?7:far?4:5;
 const pos=[],uv=[],col=[],idx=[],c=new T.Color();
 const vert=(point,colour,tex)=>{
  pos.push(...point);c.set(colour===paint?white:colour);col.push(c.r,c.g,c.b);uv.push(...(tex||(colour===paint?coat:firm)));
  return pos.length/3-1
 };
 const quad=(a,b,c,d)=>idx.push(a,b,c,a,c,d);
 function patch(points,C,uvs){
  const ar=points.map((p,i)=>vert(p,C,uvs?.[i]));
  if(ar.length===3)idx.push(...ar);else quad(...ar)
 }
 // Each row is [height, centre on longitudinal axis, half width, half
 // length, optional slope]. Rounded rectangles use a superellipse.
 function form(rows,C,ex=.77,n=N,offset=0){
  // Keep the silhouette but not tiny rings once the entire body is
  // smaller than a traffic sign. End rings always stay at the same level.
  if(far&&n===N&&rows.length>2){
   rows=rows.filter((q,i)=>i===0||i===rows.length-1||i===Math.floor(rows.length*.51));
   n=5
  }
  const pow=t=>Math.sign(t)*Math.pow(Math.abs(t),ex);
  let previous;
  for(const [y,z,w,d,slope=0]of rows){
   const cur=[];
   for(let i=0;i<n;i++){
    const x=pow(Math.sin(i*TAU/n)),v=-pow(Math.cos(i*TAU/n));
    cur.push(vert([offset+w*x,y+v*slope,z+d*v],C))
   }
   if(previous)for(let j=0;j<n;j++){
    const k=(j+1)%n;quad(previous[j],cur[j],cur[k],previous[k])
   }
   previous=cur
  }
 }
 function rod(a,b,r,C,R=r,n=ns){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),z=q.clone().sub(p).normalize();
  const x=new T.Vector3().crossVectors(z,Math.abs(z.y)>.88?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),y=new T.Vector3().crossVectors(z,x);
  const limb=(A,r,t)=>vert(A.clone().addScaledVector(x,Math.cos(t)*r).addScaledVector(y,Math.sin(t)*r).toArray(),C);
  const loops=[];
  for(let i=0;i<n;i++)loops.push([limb(p,r,i*TAU/n),limb(q,R,i*TAU/n)]);
  for(let i=0;i<n;i++){const [a,b]=loops[i],[d,c]=loops[(i+1)%n];quad(a,d,c,b)}
 }
 function lens(o,u,v,size,C,map,n=hi?16:8){
  const [x,y,z]=o,[a,b,d]=u,[q,f,k]=v;
  const pt=(s,t)=>vert([x+s*a+t*q,y+s*b+t*f,z+s*d+t*k],C,map&&swatch(map[0]+map[2]*s,map[1]-map[3]*t));
  const base=pt(0,0),circle=[];
  for(let i=0;i<n;i++)circle.push(pt(Math.cos(i*TAU/n),Math.sin(i*TAU/n)));
  for(let j=0;j<n;j++)idx.push(base,circle[j],circle[(j+1)%n])
 }
 const radius=.211,F=-.556,R=.557;
 for(const v of [F,R]){
  const seg=hi?20:far?8:12;
  const tyre=hi?[[-.054,.182],[-.039,.205],[-.019,.211],[.019,.211],[.039,.205],[.054,.182]]:[[-.048,.211],[.048,.211]];
  for(let k=1;k<tyre.length;k++){
   const [x,r]=tyre[k-1],[X,q]=tyre[k];
   rod([x,radius,v],[X,radius,v],r,k===3?'#191c1f':rubber,q,seg)
  }
  for(const s of sides){
   const d=hi?.184:.212,u=hi?.055:.049;
   lens([s*u,radius,v],[0,0,-s*d],[0,d,0],0,white,[128,128,124,124],seg);
   if(!far)rod([s*u,radius,v],[s*.086,radius,v],.039,steel,.029,7);
   if(hi)lens([s*.088,radius,v],[0,0,-s*.023],[0,.023,0],0,chrome,null,7)
  }
 }
 // Floor, battery tub and tapered body rising towards the rear lamp.
 form([[.182,.005,.127,.351],[.22,.009,.177,.394],[.271,.005,.189,.403],[.279,.001,.16,.353],[.28,0,.006,.009]],dark,.52,N);
 form([[.24,.263,.139,.237],[.347,.328,.201,.316],[.51,.363,.243,.358,.085],[.588,.352,.236,.363,.069],[.63,.341,.214,.322,.038]],paint,.752,N);
 if(!far)form([[.559,.358,.247,.365,.077],[.58,.358,.244,.365,.075]],'#41494c',.754,N);
 form([[.599,.325,.188,.332,.046],[.632,.32,.228,.35,.042],[.709,.306,.22,.343,.041],[.743,.307,.163,.296,.043],[.755,.301,.005,.007]],seat,.69,N);
 if(hi)form([[.699,.306,.222,.344,.041],[.708,.306,.222,.344,.041]],'#696764',.69,N);
 // Front shield tapers right back into the foot well, with a separate
 // mudguard, fork, oval headlamp, instrument housing and turned-in grips.
 form([[.221,-.296,.139,.094],[.319,-.367,.179,.086],[.472,-.456,.203,.103],[.653,-.499,.222,.151],[.761,-.482,.191,.117],[.799,-.45,.104,.074]],paint,.78,N);
 form([[.776,-.454,.065,.054],[.878,-.459,.081,.079]],black,.94,ns);
 form([[.829,-.476,.118,.108],[.89,-.481,.172,.132],[.968,-.473,.145,.119],[.999,-.467,.053,.056],[1,-.465,.001,.002]],paint,.87,N);
 if(hi)rod([0,.919,-.55],[0,.914,-.627],.113,lip,.111,16);
 lens([0,.914,-.628],[.111,0,0],[0,.098,-.002],0,white,[320,67,61,61]);
 if(!far){
  lens([0,.977,-.353],[.083,0,0],[0,.045,-.066],0,white,[448,67,62,62]);
  if(hi){
   rod([0,.92,-.409],[0,.971,-.356],.077,black,.078,13);
   lens([0,.978,-.351],[.074,0,0],[0,.043,-.061],0,white,[448,67,62,62],17)
  }
  for(let j=0;j<(hi?8:4);j++){
   const arc=t=>-.99+2.134*t/(hi?8:4),make=(i,s)=>[s*.074,radius+.244*Math.cos(arc(i)),F+.244*Math.sin(arc(i))];
   patch([make(j,-1),make(j,1),make(j+1,1),make(j+1,-1)],paint);
   if(hi)for(const s of sides)patch([make(j,s),make(j+1,s),[s*.076,make(j+1,s)[1]-.034,make(j+1,s)[2]],[s*.076,make(j,s)[1]-.034,make(j,s)[2]]],paint)
  }
 }
 for(const s of sides){
  rod([s*.078,.201,F],[s*.076,.627,-.478],.023,chrome,.027);
  if(!far)rod([s*.078,.214,F],[s*.076,.399,-.516],.029,steel,.031);
  if(!far)rod([s*.081,.218,R],[s*.133,.258,.284],.048,black,.059);
  rod([s*.076,.917,-.436],[s*.288,.953,-.366],.017,steel);
  rod([s*.204,.945,-.397],[s*.323,.948,-.337],.026,black,.023);
  if(far)continue;
  rod([s*.168,.941,-.431],[s*.251,1.136,-.473],.009,chrome,.01,5);
  form([[1.106,-.47,.029,.012],[1.125,-.47,.071,.032],[1.182,-.47,.077,.028],[1.207,-.47,.027,.011]],black,.91,8,s*.262);
  lens([s*.262,1.157,-.435],[.062,0,0],[0,.039,-.002],0,'#9cb0b7',null,12);
  if(hi){
   rod([s*.127,.256,.366],[s*.158,.48,.531],.032,steel);
   for(let i=0;i<6;i++){
    const y=.302+i*.024,z=.399+i*.018;
    rod([s*.143,y,z],[s*.146,y+.011,z+.008],.036,chrome,.036,6)
   }
   rod([s*.195,.936,-.438],[s*.318,.919,-.39],.008,chrome);
   rod([s*.099,.324,.05],[s*.142,.009,.115],.013,steel);
   rod([s*.129,.013,.096],[s*.163,.013,.134],.014,black);
   rod([s*.206,.493,-.457],[s*.211,.653,-.494],.011,lip);
   lens([s*.15,.662,-.612],[.028,0,.023*s],[0,.043,.004],0,black,null,10);
   lens([s*.15,.662,-.615],[.021,0,.018*s],[0,.035,.004],0,'#ecab53',null,10);
   for(let i=0;i<3;i++){
    const x=s*(.055+i*.029);
    rod([x,.559,-.617+i*.009],[x,.629,-.651+i*.009],.007,steel,.006,4)
   }
   for(let i=0;i<4;i++)rod([s*(.038+i*.03),.282,-.259],[s*(.038+i*.03),.282,.013],.005,steel,.005,4)
  }
 }
 if(!far){
  lens([0,.591,.723],[.154,0,0],[0,.05,.002],0,black,null,14);
  lens([0,.592,.725],[.144,0,0],[0,.04,.004],0,white,[383,184,118,39],14);
  patch([[-.076,.234,.788],[.076,.234,.788],[.086,.55,.68],[-.086,.55,.68]],dark);
  // No real plates, digits or dwelling identifiers.
  patch([[-.076,.314,.768],[.076,.314,.768],[.08,.409,.735],[-.08,.409,.735]],'#487762');
  if(hi){
   for(const s of sides)lens([s*.053,.397,.744],[.006,0,0],[0,.006,0],0,chrome,null,6);
   rod([-.135,.538,.704],[.135,.538,.704],.01,steel);
   rod([-.097,.582,-.629],[.097,.582,-.629],.008,chrome);
   rod([-.064,.607,-.65],[.064,.607,-.65],.006,lip)
  }
 }
 // Variants: saddle rail, small top case, quilted lap cover, canopy.
 if(kind===1||kind===3){
  if(!far)for(const s of sides)rod([s*.168,.628,.487],[s*.162,.771,.717],.016,steel);
  form([[.717,.687,.149,.094],[.747,.68,.187,.119],[.921,.675,.214,.137],[.943,.673,.199,.128]],kind===3?dark:paint,.606,N);
  form([[.912,.675,.216,.14],[.944,.675,.222,.144],[.991,.675,.171,.115],[1.004,.675,.006,.003]],black,.66,N);
  if(!far)lens([0,.863,.815],[.17,0,0],[0,.023,.002],0,white,[383,184,118,38])
 }else if(!far){
  for(const s of sides)rod([s*.178,.615,.468],[s*.139,.763,.671],.014,lip);
  rod([-.149,.758,.67],[.149,.758,.67],.016,lip)
 }
 if(kind===2){
  const n=hi?10:far?3:6;
  const pt=(i,j)=>{
   const k=i/n*2-1,b=Math.abs(k),shape=1-b*b;
   const [z,y,w,q]=[[-.455,.905,.289,.102],[-.349,.899,.302,.063],[-.285,.65,.298,.124],[-.126,.497,.316,.217],[-.091,.362,.307,.235]][j];
   return [k*w,y+(j>1?.061*shape:0)+.013*Math.cos(k*11+j),z+q*(1-shape)+.016*Math.sin(k*16+j)]
  };
  for(let k=0;k<4;k++)for(let i=0;i<n;i++){
   const verts=[[i,k],[i+1,k],[i+1,k+1],[i,k+1]];
   patch(verts.map(([u,v])=>pt(u,v)),white,verts.map(([u,v])=>swatch(5+u*244/n,267+v*59)));
   if(hi&&k===3)rod(pt(i,4),pt(i+1,4),.009,'#edd5ae',.009,4)
  }
 }
 if(kind===3){
  for(const s of sides){
   rod([s*.178,.69,.67],[s*.268,1.504,.67],.014,steel);
   rod([s*.217,.916,-.455],[s*.288,1.511,-.654],.014,steel)
  }
  const n=hi?10:far?3:6;
  const pt=(i,j)=>{
   const k=i/n*2-1,t=j/4,arc=1-k*k;
   return [k*(.312+.035*Math.sin(t*PI)),1.482+.113*arc+.059*Math.sin(t*PI),t*1.519-.761-.029*arc]
  };
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
   const corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
   patch(corners.map(([u,v])=>pt(u,v)),white,corners.map(([u,v])=>swatch(266+u*239/n,267+v*26)));
   if(hi&&!j)rod(pt(i,0),pt(i+1,0),.008,'#e4e4ce',.008,4)
  }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geom.setAttribute('color',new T.Float32BufferAttribute(col,3));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);
 geom.computeVertexNormals();geom.computeBoundingSphere();
 geom.name='step-through '+kind+' / '+lod;geom.userData.sharedInTown=true;
 models.set(key,geom);return geom
}
const ROADSIDE_CELL=48;
const roadsideGrid=new Map();
const roadsideById=new Map();
const roadsideBySlot=new Map();
const pendingRoadsideBatches=[];
const ZERO_MAT=new T.Matrix4().makeScale(0,0,0);
const _v3=new T.Vector3(),_pos=new T.Vector3(),_quat=new T.Quaternion(),_scl=new T.Vector3(),_eul=new T.Euler(0,0,0,'YXZ');
let nextRoadsideId=1,windshieldGeo=null;

const cellKey=(cx,cz)=>cx+','+cz;
const slotKeyOf=(x,z,kind)=>Math.round(x*10)+':'+Math.round(z*10)+':'+kind;

function isInScene(obj){
 let cur=obj;
 while(cur){
  if(cur.isScene)return true;
  cur=cur.parent;
 }
 return false;
}

function isIdentityMatrix(m){
 const e=m.elements;
 return Math.abs(e[0]-1)<1e-5&&Math.abs(e[5]-1)<1e-5&&Math.abs(e[10]-1)<1e-5&&Math.abs(e[15]-1)<1e-5
  &&Math.abs(e[12])<1e-4&&Math.abs(e[13])<1e-4&&Math.abs(e[14])<1e-4
  &&Math.abs(e[1])<1e-5&&Math.abs(e[2])<1e-5&&Math.abs(e[4])<1e-5&&Math.abs(e[6])<1e-5&&Math.abs(e[8])<1e-5&&Math.abs(e[9])<1e-5;
}

function gridAdd(item){
 const key=cellKey(Math.floor(item.x/ROADSIDE_CELL),Math.floor(item.z/ROADSIDE_CELL));
 item._cell=key;
 let bucket=roadsideGrid.get(key);
 if(!bucket){bucket=[];roadsideGrid.set(key,bucket)}
 bucket.push(item);
}

function gridRemove(item){
 if(!item._cell)return;
 const bucket=roadsideGrid.get(item._cell);
 if(bucket){
  const idx=bucket.indexOf(item);
  if(idx>=0){bucket[idx]=bucket[bucket.length-1];bucket.pop()}
  if(!bucket.length)roadsideGrid.delete(item._cell);
 }
 item._cell=null;
}

function pruneDeadRefs(item){
 const refs=item.refs;
 let w=0;
 for(let i=0;i<refs.length;i++){
  const ref=refs[i];
  if(!ref?.mesh)continue;
  const live=isInScene(ref.mesh);
  if(live)ref.everInScene=true;
  if(ref.everInScene&&!live)continue;
  refs[w++]=ref;
 }
 refs.length=w;
 return w>0;
}

function syncPendingBatches(){
 for(let i=pendingRoadsideBatches.length-1;i>=0;i--){
  const b=pendingRoadsideBatches[i];
  if(!isInScene(b.parent))continue;
  b.parent.updateWorldMatrix(true,false);
  const ident=isIdentityMatrix(b.parent.matrixWorld);
  let parentYaw=0;
  if(!ident){
   b.parent.matrixWorld.decompose(_pos,_quat,_scl);
   _eul.setFromQuaternion(_quat,'YXZ');
   parentYaw=_eul.y;
  }
  for(const e of b.entries){
   const item=e.item;
   for(const ref of item.refs)if(isInScene(ref.mesh))ref.everInScene=true;
   if(!ident){
    const oldSlot=slotKeyOf(e.lx,e.lz,item.kind);
    if(roadsideBySlot.get(oldSlot)===item)roadsideBySlot.delete(oldSlot);
    gridRemove(item);
    _v3.set(e.lx,e.ly,e.lz).applyMatrix4(b.parent.matrixWorld);
    item.x=_v3.x;item.y=_v3.y;item.z=_v3.z;item.yaw=e.la+parentYaw;
    gridAdd(item);
    const slot=slotKeyOf(item.x,item.z,item.kind);
    if(!roadsideBySlot.has(slot))roadsideBySlot.set(slot,item);
   }
  }
  pendingRoadsideBatches[i]=pendingRoadsideBatches[pendingRoadsideBatches.length-1];
  pendingRoadsideBatches.pop();
 }
}

function windshieldGeometry(){
 if(windshieldGeo)return windshieldGeo;
 const g=new T.BufferGeometry();
 const pos=new Float32Array([
  -.266,.947,-.488,
   .266,.947,-.488,
   .285,1.505,-.657,
  -.285,1.505,-.657,
 ]);
 const c=new T.Color('#cfdee0');
 const col=new Float32Array([c.r,c.g,c.b,c.r,c.g,c.b,c.r,c.g,c.b,c.r,c.g,c.b]);
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('color',new T.BufferAttribute(col,3));
 g.setIndex([0,1,2,0,2,3]);
 g.computeVertexNormals();
 g.computeBoundingSphere();
 g.name='step-through windshield';
 g.userData.sharedInTown=true;
 windshieldGeo=g;
 return g;
}

function registerScooterSlot(p){
 const slot=slotKeyOf(p.x,p.z,p.kind);
 const existing=roadsideBySlot.get(slot);
 if(existing&&!pruneDeadRefs(existing)){
  existing.x=p.x;existing.z=p.z;existing.y=p.y;existing.yaw=p.a;existing.color=p.color;
  return existing;
 }
 const item={id:'rs-'+(nextRoadsideId++),x:p.x,z:p.z,y:p.y,yaw:p.a,color:p.color,kind:p.kind,taken:false,refs:[],_cell:null};
 roadsideById.set(item.id,item);
 gridAdd(item);
 if(!existing)roadsideBySlot.set(slot,item);
 return item;
}

export function nearestRoadsideScooter(x,z,maxDist=2.9){
 syncPendingBatches();
 const cx=Math.floor(x/ROADSIDE_CELL),cz=Math.floor(z/ROADSIDE_CELL);
 const span=Math.max(1,Math.ceil(maxDist/ROADSIDE_CELL));
 let best=null,bestD2=maxDist*maxDist;
 for(let ix=cx-span;ix<=cx+span;ix++){
  for(let iz=cz-span;iz<=cz+span;iz++){
   const bucket=roadsideGrid.get(cellKey(ix,iz));
   if(!bucket)continue;
   for(let k=0;k<bucket.length;k++){
    const item=bucket[k];
    if(item.taken)continue;
    const dx=item.x-x,dz=item.z-z,d2=dx*dx+dz*dz;
    if(d2>bestD2)continue;
    if(!pruneDeadRefs(item))continue;
    best=item;bestD2=d2;
   }
  }
 }
 if(!best)return null;
 return {id:best.id,x:best.x,z:best.z,y:best.y,yaw:best.yaw,color:best.color,kind:best.kind,dist:Math.sqrt(bestD2)};
}

export function takeRoadsideScooter(id){
 syncPendingBatches();
 const item=roadsideById.get(id);
 if(!item||item.taken)return null;
 item.taken=true;
 for(const ref of item.refs){
  if(!ref?.mesh)continue;
  if(ref.everInScene&&!isInScene(ref.mesh))continue;
  ref.mesh.setMatrixAt(ref.index,ZERO_MAT);
  ref.mesh.instanceMatrix.needsUpdate=true;
 }
 return item;
}

export function restoreRoadsideScooter(id){
 syncPendingBatches();
 const item=roadsideById.get(id);
 if(!item)return null;
 item.taken=false;
 for(const ref of item.refs){
  if(!ref?.mesh)continue;
  if(ref.everInScene&&!isInScene(ref.mesh))continue;
  ref.mesh.setMatrixAt(ref.index,ref.matrix);
  ref.mesh.instanceMatrix.needsUpdate=true;
 }
 return item;
}

export function roadsideScooterCount(){
 syncPendingBatches();
 let n=0;
 for(const item of roadsideById.values()){
  if(!item.taken&&pruneDeadRefs(item))n++;
 }
 return n;
}

export function scooterPaint(){
 surface();
 // Build the reusable models before the first street is drawn.
 for(let j=0;j<4;j++)for(let l=0;l<3;l++)geometry(j,l)
}
function batch(parent,items){
 const kind=items[0].kind,node=new T.LOD(),tint=new T.Color();
 const pos=node.position;
 for(const p of items){pos.x+=p.x;pos.z+=p.z}
 pos.divideScalar(items.length);
 const radius=items.reduce((r,p)=>Math.max(r,Math.hypot(p.x-pos.x,p.z-pos.z)),0);
 node.name='电动踏板车 · '+kind;node.userData.isMoped=true;
 const records=items.map(p=>registerScooterSlot(p));
 const matrices=items.map(p=>{
  const mat=new T.Matrix4();
  mat.makeRotationY(p.a);mat.setPosition(p.x-pos.x,p.y,p.z-pos.z);
  return mat;
 });
 for(let j=0;j<3;j++){
  const mesh=new T.InstancedMesh(geometry(kind,j),surface(),items.length);
  for(let i=0;i<items.length;i++){
   const p=items[i],rec=records[i],orig=matrices[i];
   mesh.setMatrixAt(i,rec.taken?ZERO_MAT:orig);
   mesh.setColorAt(i,tint.set(p.color));
   rec.refs.push({mesh,index:i,matrix:orig,everInScene:false});
  }
  mesh.name='street moped · '+kind+':'+j;
  mesh.userData.fleet=true;mesh.userData.moped=true;mesh.castShadow=j!==2;mesh.receiveShadow=true;
  mesh.matrixAutoUpdate=false;mesh.updateMatrix();mesh.computeBoundingSphere();mesh.visible=j===2;
  node.addLevel(mesh,j===0?0:radius+(software?[0,12,29]:[0,19,47])[j],.093)
 }
 if(kind===3&&mats.clearPane){
  const paneMesh=new T.InstancedMesh(windshieldGeometry(),mats.clearPane,items.length);
  for(let i=0;i<items.length;i++){
   const rec=records[i],orig=matrices[i];
   paneMesh.setMatrixAt(i,rec.taken?ZERO_MAT:orig);
   rec.refs.push({mesh:paneMesh,index:i,matrix:orig,everInScene:false});
  }
  paneMesh.position.copy(pos);
  paneMesh.name='street moped pane · '+kind;
  paneMesh.userData.fleet=true;paneMesh.userData.moped=true;paneMesh.castShadow=false;paneMesh.receiveShadow=false;
  paneMesh.matrixAutoUpdate=false;paneMesh.updateMatrix();paneMesh.computeBoundingSphere();
  parent.add(paneMesh);
 }
 node.matrixAutoUpdate=false;node.updateMatrix();parent.add(node);
 pendingRoadsideBatches.push({parent,entries:items.map((p,i)=>({item:records[i],lx:p.x,ly:p.y,lz:p.z,la:p.a}))});
}
export function parkedScooter(x,z,a,index,y,color){
 const k=(index>>>0)%12,kind=k===3?3:k===1||k===7||k===9?2:k===0||k===4||k===6?1:0;
 // Paint and accessory choices have independent periods so not every
 // top case is paired with a white shell, or every sunshade with black.
 if((index>>>0)%5>1)color=['#6a9c9c','#b1463e','#f3f1e8','#83a2bb','#393e4b','#e2ccc2','#cec6ac','#deddd6','#648583'][(Math.floor((index>>>0)/4)+3*k)%9];
 const c=Math.cos(a),s=Math.sin(a),foot=(v,Y)=>[x+s*v,Y,z+c*v];
 attachBatch('moped:'+kind+':'+Math.floor(x/63)+':'+Math.floor(z/63),{kind,x,z,a,y,color},batch);
 // A softly baked shadow is distinct from the two tyre contacts.
 plane(x,y+.005,z,1.16,2.238,white,'lowAO',0,-a);
 for(const v of [-.556,.557]){
  const [u,h,w]=foot(v,y+.006);
  plane(u,h,w,.258,.372,white,'lowAO',0,-a)
 }
}
