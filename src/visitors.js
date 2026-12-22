import {terrainY} from './terrain.js';
// Close pedestrians use CC0 skeletal adults, distant crowds a lightweight
// instanced gait. Both levels follow the same path, phase and ground.
import {person} from './peopleRig.js';
import {visitorFrame,riderShoe} from './visitorBike.js';
import {T,sim,scene,mats,cam,chunkGroup,beam,box,quad,post,plane,shade,software} from './gfx.js';
import {PI,TAU,clamp,seeded,groundHeight} from './layout.js';
import {sites,places,dist,angle,bin,wet,siteAt,onRoad,collisionCity,d2} from './town.js';
import {siteBlocked} from './siteKit.js';
import {hongjiLanes} from './hongjiPlan.js';
const shapes=[],walkerCount=8,rad=new T.Object3D(),attr=new T.Color(),all=[];
const black='#302d2b',line='#333131',leather='#83563d',cream='#f8f3e8',steel='#657479',metal='#c1c5bf',brown='#3e3533';
const clothing=[
 ['#e7dbbf','#385166','#f7ebe0','#353939','#78493a'],
 ['#4c796a','#353e4a','#efe7d5','#242524','#263947'],
 ['#cf6a53','#e0ccae','#f0ece3','#41332b','#b58158'],
 ['#517298','#333a49','#bcc9cd','#323133','#415355'],
 ['#b4957d','#4d5245','#533a2f','#473a32','#9e7544'],
 ['#f3eee4','#527086','#e7d5ad','#413432','#617454'],
 ['#728590','#293745','#f6f5ed','#302e2e','#725442'],
 ['#d9a043','#374f56','#463736','#332c26','#754944'],
 ['#326e8a','#33434e','#eee5db','#38332e','#cb9b47'],
 ['#e19c62','#405677','#fff0d8','#3d3734','#a36536'],
 ['#8bada3','#615b56','#705345','#302e2c','#dd6041']
];
const tones=['#d69e7c','#e1ae88','#e3b597','#d5a17f','#c58d72','#e4b191'];
function meshOutfit(idx){
 const riding=idx>=walkerCount,[shirt,pants,shoe,hair,bag]=clothing[idx],skin=tones[idx%tones.length];
 const long=idx===0||idx===2||idx===5||idx===9,cap=idx===1||idx===4||idx===7||idx===8||idx===10;
 const geo=new T.BufferGeometry(),pos=[],nor=[],col=[],part=[],idxs=[];
 const limb=(code,fn)=>{
  const g=chunkGroup(fn,false);
  for(let m of g.children){
   const a=m.geometry,shift=pos.length/3;
   for(let v of a.attributes.position.array)pos.push(v);
   for(let v of a.attributes.normal.array)nor.push(v);
   for(let v of a.attributes.color.array)col.push(v);
   for(let v of a.index.array)idxs.push(v+shift);
   for(let i=0;i<a.attributes.position.count;i++)part.push(code);
   a.dispose()
  }
 };
 const band=(x,z,a,c,n=8)=>{
  const at=([y,w,d,o=0],i)=>[x+Math.sin(TAU*i/n)*w,y,z+Math.cos(TAU*i/n)*d+o];
  for(let k=1;k<a.length;k++)for(let i=0;i<n;i++){
   let u=a[k-1],v=a[k];
   quad([at(u,i),at(u,i+1),at(v,i+1),at(v,i)],Array.isArray(c)?c[k-1]:c)
  }
 };
 const ball=(x,y,z,w,h,d,c,n=7)=>band(x,z,[[y-h,.013,.013],[y-h*.545,w*.84,d*.83],[y+h*.37,w,d],[y+h*.812,w*.712,d*.66],[y+h,.008,.008]],c,n);
 const shift=riding?.038:0;
 const lean=riding?-.156:0;
 const A=(x,y,z)=>[x,y+shift,z+(riding?.114:0)+lean*clamp((y-.866)/.574,0,1)];
 const hip=riding?.923:.873,hipZ=riding?.125:0;
 limb(0,()=>{
  const profile=[[.832,.159,.113],[.883,.187,.138],[.956,.176,.116],[1.117,.166,.119],[1.331,.213,.129],[1.404,.178,.099],[1.451,.068,.07]];
  band(0,0,profile.map(([y,w,d])=>[y+shift,w,d,A(0,y,0)[2]]),[pants,pants,shirt,shirt,shirt,shade(shirt,.857)],10);
  beam(A(0,1.385,0),A(0,1.53,0),.069,.065,skin,'solid',7);
  const [x,y,z]=A(0,1.577,-.02);
  band(x,z,[[y-.132,.046,.048,-.025],[y-.073,.087,.092,-.012],[y+.008,.108,.108],[y+.09,.097,.092],[y+.124,.028,.035]],skin,10);
  band(x,z,[[y+.033,.114,.112,.011],[y+.089,.112,.105,-.004],[y+.138,.075,.077],[y+.151,.003,.002]],hair,10);
  ball(x,y+.008,z+.053,.108,.118,.077,hair,7);
  for(let s of [-1,1]){
   ball(x+s*.102,y-.017,z-.005,.021,.032,.018,skin,5);
   box(s*.038,y-.002,z-.106,.016,.006,.006,line);
   box(s*.039,y+.021,z-.103,.022,.006,.006,hair);
   beam([x+s*.091,y+.074,z-.041],[x+s*.101,y-.013,z-.037],.026,.012,hair,'solid',5)
  }
  box(0,y-.077,z-.11,.034,.006,.003,'#a26859');
  quad([[-.012,y-.044,z-.109],[.012,y-.044,z-.109],[0,y-.022,z-.126],[0,y,z-.107]],shade(skin,.854),'two');
  if(long){
   ball(0,y-.082,z+.107,.087,.132,.072,hair);
   if(idx===2||idx===5)ball(0,y+.069,z+.126,.069,.06,.066,hair)
  }
  if(cap||riding){
   let m=riding?bag:idx===1?'#d0b683':idx===7?'#ede7da':'#596466';
   band(0,z,[[y+.049,.131,.137],[y+.139,.104,.117],[y+.183,.051,.06],[y+.184,.003,.002]],m,9);
   box(0,y+.061,z-.136,.203,.018,.143,m);
   if(riding)beam([-.113,y+.09,z-.036],[.11,y+.09,z-.036],.023,.023,'#fff4cb','fine',6)
  }
  for(let s of [-1,1])beam(A(s*.088,1.431,-.048),A(0,1.32,-.131),.017,.014,shade(shirt,.597),'solid',5);
  if(idx===2||idx===4||idx===6||riding){
   const c=A(0,1.176,.172);
   band(0,c[2],[[c[1]-.221,.125,.057],[c[1]-.165,.154,.105],[c[1]+.129,.146,.096,-.071],[c[1]+.192,.095,.062,-.08]],bag,8);
   box(c[0],c[1]-.093,c[2]+.088,.212,.151,.052,shade(bag,.692));
   for(let s of [-1,1]){
    beam(A(.133*s,1.392,.073),A(.157*s,1.393,-.091),.023,.027,bag,'solid',5);
    beam(A(.157*s,1.393,-.091),A(.148*s,1.137,-.076),.027,.02,bag,'solid',5)
   }
  }else if(long){
   beam(A(.157,1.412,-.078),A(-.151,.971,-.093),.015,.014,bag,'solid',5);
   box(-.17,.922,-.088,.149,.198,.16,bag);box(-.17,.953,-.173,.153,.089,.044,shade(bag,.83));
   box(-.172,.916,-.202,.048,.021,.015,'#eccb96')
  }else{
   for(let j=0;j<4;j++)box(0,1.264-j*.078,-.119,.008,.018,.008,cream)
  }
 });
 for(let side of [-1,1]){
  const x=side*.093,c=shade(pants,.763);
  limb(side,()=>{
   beam([x,hip,hipZ],[x,hip-.401,hipZ],.103,.071,pants,'solid',7);
   ball(x,hip-.4,hipZ,.073,.076,.072,pants,6)
  });
  limb(side*2,()=>{
   beam([x,hip-.401,hipZ],[x,hip-.566,hipZ],.069,.071,pants,'solid',7);
   beam([x,hip-.564,hipZ],[x,hip-.773,hipZ+.004],.072,.048,pants,'solid',7);
   beam([x,hip-.763,hipZ],[x,hip-.818,hipZ],.048,.046,cream,'solid',6)
  });
  limb(side*3,()=>{
   const Y=hip-.821;
   band(x,hipZ-.043,[[Y-.042,.064,.123],[Y-.013,.064,.126],[Y+.031,.057,.119],[Y+.059,.049,.064,.035]],[cream,shoe,shoe],7);
   box(x,Y+.022,hipZ-.098,.08,.021,.063,shade(shoe,.687))
  });
  limb(side*4,()=>{
   const shoulder=A(side*.188,1.348,0);
   const elbow=riding?[side*.293,1.177,-.235]:A(side*.229,1.064,.02);
   const hand=riding?[side*.269,1.083,-.494]:A(side*.241,.849,-.078);
   ball(...shoulder,.082,.079,.074,shirt,6);
   beam(shoulder,elbow,.079,.055,shirt,'solid',7);
   ball(...elbow,.058,.058,.056,shirt,6);
   beam(elbow,hand,.054,.037,idx%3||riding?shirt:skin,'solid',7);
   ball(...hand,.045,.067,.044,skin,6)
  })
 }
 if(riding)limb(7,()=>{
  let tyre='#232c2f',frame=idx===8?'#22a6a9':idx===9?'#d3822a':'#34677b';
  for(let s of [-1,1]){
   const z=s*.544;
   const P=(a,r)=>[0,.333+Math.cos(a)*r,z+Math.sin(a)*r];
   for(let j=0;j<18;j++){
    const a=TAU*j/18,b=TAU*(j+1)/18;
    beam(P(a,.302),P(b,.302),.028,.028,tyre,'solid',5);
    if(!(j%2))beam(P(a,.284),[0,.333,z],.006,.005,steel,'solid',4)
   }
   beam([-.049,.333,z],[.049,.333,z],.039,.039,metal,'solid',7)
  }
  for(let [a,b]of [[[0,.333,.544],[0,.302,.011]],[[0,.333,.544],[0,.757,.181]],[[0,.288,.011],[0,.753,.181]],[[0,.305,.012],[0,.731,-.46]],[[0,.527,.106],[0,.713,-.464]],[[0,.333,-.544],[0,.947,-.462]]])beam(a,b,.026,.026,frame,'solid',7);
  beam([0,.718,.162],[0,.868,.146],.021,.021,metal,'solid',7);box(0,.859,.155,.236,.068,.232,black);
  beam([0,.923,-.457],[0,1.079,-.484],.021,.022,metal,'solid',7);
  beam([-.277,1.089,-.491],[.278,1.089,-.491],.025,.024,black,'solid',6);
  box(0,.308,.023,.114,.184,.195,metal);
  box(0,.788,-.676,.345,.203,.266,steel);box(0,.875,-.676,.377,.028,.288,black);
  for(let i=-2;i<=2;i++)box(i*.064,.789,-.815,.013,.172,.01,metal);
  box(0,.71,.583,.119,.047,.088,'#e35539')
 });
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setAttribute('limb',new T.Float32BufferAttribute(part,1));geo.setIndex(idxs);
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mat.customProgramCacheKey=()=>riding?'rider15':'walker15';
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float limb;\n'+shader.vertexShader.replace('#include <color_vertex>','vColor=color*instanceColor.b;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    float h=abs(limb),side=sign(limb),t=instanceColor.r,stride=instanceColor.g;
    const float hip=${hip.toFixed(4)};
    vec2 o=vec2(hip,${hipZ.toFixed(4)}),knee=o-vec2(.401,0.),foot=o-vec2(.789,0.);
    vec2 goal=knee;
    ${riding?`
     vec2 ankle=vec2(.402+.146*side*cos(t),.085-.146*side*sin(t));
     vec2 v=ankle-o;float D=max(.043,length(v));
     goal=o+v*.5+vec2(-v.y,v.x)*(sqrt(max(.0,.165-D*D*.25))/D);
     vec2 stepFoot=ankle;
    `:`
     float swing=sin(t)*side*stride, lift=pow(max(0.,cos(t)*side),2.)*stride;
     vec2 stepFoot=foot+vec2(.05*swing*swing+.128*lift,-.308*swing+.032*lift);
     vec2 v=stepFoot-o;float D=max(.042,length(v));
     goal=o+v*.5+vec2(-v.y,v.x)*sqrt(max(0.,.159-D*D*.25))/D;
     if(h==4.){
       vec2 P=vec2(1.348,0.),W=position.yz-P;float a=-.419*swing+.067;
       transformed.yz=P+mat2(cos(a),sin(a),-sin(a),cos(a))*W;
     }
    `}
    if(h==1. || h==2.){
     vec2 start=h==1.?o:goal,end=h==1.?goal:stepFoot,origin=h==1.?o:knee;
     float amount=(origin.x-position.y)/(h==1.?.401:.388);
     vec2 along=normalize(end-start);
     transformed.yz=mix(start,end,amount)+vec2(along.y,-along.x)*(position.z-origin.y);
    }
    if(h==3.) transformed.yz+=stepFoot-foot;
    ${riding?'':'transformed.y+=.026*stride*(1.-abs(cos(t)));'}
   `)
 };
 const m=new T.InstancedMesh(geo,mat,52);m.count=0;m.name=(riding?'pedal':'foot')+' · '+idx;m.frustumCulled=false;
 m.visible=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,attr.setRGB(0,1,1));m.receiveShadow=true;
 scene.add(m);return m
}


let print,debug,blockCheck,visitorPlayer=null,framePlayer=null;
const trafficPeople=3,sidewalks=new Set(),civic=new Map(),activeVisitors=[],visitorSlots=[];
function pushActiveVisitor(x,z,y,r,height,riding){
 const idx=activeVisitors.length;
 let v=visitorSlots[idx];
 if(!v)v=visitorSlots[idx]={x:0,z:0,y:0,r:0,height:1.82,riding:false};
 v.x=x;v.z=z;v.y=y;v.r=r;v.height=height;v.riding=riding;
 activeVisitors[idx]=v
}
export function setVisitorPlayer(p){visitorPlayer=p||null}
export function visitorCollides(x,z,h,r=.32){
 for(let i=0;i<activeVisitors.length;i++){
  const v=activeVisitors[i];
  if(Math.abs(h-v.y)>=1.55)continue;
  const dx=x-v.x,dz=z-v.z,rr=v.r+r;
  if(dx*dx+dz*dz<rr*rr)return true
 }
 return false
}
export function nearbyVisitors(x,z,maxDist=20){
 const lim=maxDist*maxDist,out=[];
 for(let idx=0;idx<activeVisitors.length;idx++){
  const v=visitorSlots[idx];
  if(!v)continue;
  const dx=v.x-x,dz=v.z-z,d2=dx*dx+dz*dz;
  if(d2>lim)continue;
  out.push({id:idx,x:v.x,z:v.z,y:v.y,height:v.height,riding:v.riding,dist:Math.sqrt(d2)})
 }
 out.sort((a,b)=>a.dist-b.dist);
 return out.length>8?out.slice(0,8):out
}
const stats={people:0,cycles:0,local:0,strips:0,near:0,nearBikes:0},list=[];
const nearQueue=[],pool=[[],[]],used=[0,0],racks=[];
const figureWidths=[.964,.938,1.057,1.04,1.107,.937,1.009,1.071,1,.986,1.03];
const bindings=[-1,1].map(s=>({hand:{position:new T.Vector3(s*.243,1.147,-.476)},shoe:{position:new T.Vector3(),rotation:{x:0}}}));
const streetRide={};
function markLow(m,x,y,z,a,size,t,stride,bright){
 rad.position.set(x,y,z);rad.rotation.set(0,-a,0);rad.scale.setScalar(size);rad.updateMatrix();
 m.setMatrixAt(m.count,rad.matrix);m.setColorAt(m.count++,attr.setRGB(t,stride,bright))
}
function finishNear(clock){
 const limit=software?5:sim.quality===0?7:sim.quality===1?10:14;
 nearQueue.sort((a,b)=>a.d-b.d);
 for(const {i,x,y,z,a,size,t,stride,bright,wheel}of nearQueue){
  if(stats.near>=limit){markLow(shapes[i],x,y,z,a,size,t,stride,bright);continue}
  const gender=+(i===0||i===2||i===5||i===9),queue=pool[gender],idx=used[gender]++;
  if(!queue[idx]){
   queue[idx]=person(!!gender,false,clothing[i]);scene.add(queue[idx].mesh)
  }
  const human=queue[idx],mesh=human.mesh;
  human.dress(clothing[i],i);mesh.visible=true;mesh.position.set(x,y,z);mesh.rotation.y=PI-a;
  const w=figureWidths[i];mesh.scale.set(size*w,size,size*(.44+w*.56));
  mesh.userData.outfit=i;
  if(i>=walkerCount){
   const frame=racks[i-walkerCount];
   rad.position.set(x,y,z);rad.rotation.set(0,-a,0);rad.scale.setScalar(size);rad.updateMatrix();
   frame.setMatrixAt(frame.count,rad.matrix);
   frame.setColorAt(frame.count++,attr.setRGB(t,wheel,1));
   for(let j=0;j<2;j++){
    const s=j?1:-1,g=bindings[j].shoe;
    riderShoe(g,s,t)
   }
   streetRide.heave=.005*Math.sin(t*2);human.ride(bindings,streetRide);stats.nearBikes++
  }else human.walk(t,stride,0,clock+i*1.97);
  stats.near++
 }
 for(let i=0;i<2;i++)for(let j=used[i];j<pool[i].length;j++)pool[i][j].mesh.visible=false
}
export const visitorStats=stats;
export function initVisitors(){
 const n=walkerCount+trafficPeople;
 for(let i=0;i<n;i++)shapes.push(meshOutfit(i));
 for(let i=walkerCount;i<n;i++)racks.push(visitorFrame(i-walkerCount));
 const floor=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 const mat=mats.lowAO.clone();mat.vertexColors=false;
 print=new T.InstancedMesh(floor,mat,256);print.name='soft contact';print.visible=false;print.count=0;print.instanceMatrix.setUsage(T.DynamicDrawUsage);
 print.frustumCulled=false;scene.add(print)
}
function put(i,x,z,a,t,stride,y=.028,size=1,bright=1,wheel=0){
 const m=shapes[i];
 if(m.userData.placed>=52||print.count>=256)return;
 m.userData.placed++;
 const localY=y;
 y+=terrainY(x,z);
 const cycle=i>=walkerCount;
 const ref=visitorPlayer||framePlayer||cam.position;
 const rx=x-ref.x,rz=z-ref.z;
 if(rx*rx+rz*rz<=1444)pushActiveVisitor(x,z,localY,cycle?.48:.34,1.82,cycle);
 const d=(x-cam.position.x)**2+(z-cam.position.z)**2+(y+1-cam.position.y)**2;
 if(Math.abs(y+1-cam.position.y)<4.26&&d<(software?13:sim.quality<1?17:sim.quality===1?22:28)**2)nearQueue.push({d,i,x,y,z,a,t,stride,size,bright,wheel});
 else markLow(m,x,y,z,a,size,t,stride,bright);
 rad.position.set(x,y,z);rad.rotation.set(0,-a,0);
 rad.position.y=y+.036;rad.scale.set(cycle?1.31:1.125,1,cycle?2.594:1.012);rad.updateMatrix();
 print.setMatrixAt(print.count++,rad.matrix);
 if(cycle)stats.cycles++;else stats.people++;
 if(debug)list.push({x,z,a,y,idx:i,t})
}
import {bridgeLift} from './defengGrade.js';
export function rider(i,x,z,a,d,speed){put(i+walkerCount,x,z,a,d*1.29%TAU,speed,.039+bridgeLift(x,z),1,1,d/.332%TAU)}
function pavement(e){
 if(e.walkers)return e.walkers;
 e.walkers=[];
 if(e.L<51||e.w<8||e.z<-2385||e.z>3630)return e.walkers;
 const prime=e.x>-490&&e.x<3879&&e.z>-1470&&e.z<2231;
 const rng=seeded(63141+35393*e.index);
 const N=prime?7:4;
 for(let side of [-1,1]){
  if(!prime&&rng()<.482)continue;
  const padding=Math.max(16,e.a.w*.55+7.59),last=e.L-Math.max(16,e.b.w*.55+7.59);
  let next=padding+rng()*11.157;
  for(let i=0;next<last-9.52&&i<63;i++){
   const length=Math.min(last-next,28+rng()*63),sample=[];
   for(let dx of [2.41,4.766,1.039,5.164]){
    const off=side*(e.w*.5+dx);
    let f=-1;
    for(let d=next;d<next+length+.578;d+=.755){
     const pt=e.point(d,off);
     const blocked=collisionCity(pt.x,pt.z,.494)||siteAt(pt.x,pt.z,1.28)||onRoad(pt.x,pt.z,.184)
       ||e.id&&e.L>345&&e.w>=17&&Math.abs(d-e.L*(side===1?.32:.68))<5.05;
     if(blocked||d>next+length-.766){
      if(f>=0&&d-f>10.741)sample.push([f,d-.793,off]);
      f=-1
     }else if(f<0)f=d
    }
    if(sample.some(([a,b])=>b-a>length*.855))break
   }
   sample.sort((a,b)=>b[1]-b[0]-a[1]+a[0]);
   if(sample.length){
    let [l,h,off]=sample[0];
    const width=h-l,leg=width+2.7,vel=1.094+rng()*.548;
    e.walkers.push({e,l,h,off,width,leg,vel,phase:rng()*leg*2,idx:~~(rng()*walkerCount),size:.921+rng()*.135,bright:.862+rng()*.231})
   }
   next+=length+(prime?rng()*23:28+rng()*65)
  }
 }
 return e.walkers
}
function advance(a,t){
 const d=(a.vel*t+a.phase)%(a.leg*2),rev=d>a.leg;
 const pos=rev?d-a.leg:d;
 const h=clamp((pos-a.width-.56)/1.59,0,1);
 const step=clamp(Math.min(a.width-pos,pos)*1.31,0,1);
 const along=a.l+(rev?Math.max(0,a.width-pos):Math.min(a.width,pos));
 const p=a.e.point(along,a.off);
 const yaw=Math.atan2(a.e.u,-a.e.v)+(rev?PI:0)+h*h*(3-2*h)*PI;
 return {p,yaw,step}
}
function pathShape(s){
 let source=[];
 if(s.loop)source.push([s.loop,Math.max(14,Math.floor(s.loop.length*.097)),true,0]);
 const add=(x,z,U,V,n=3,y=0)=>source.push([[[x,z],[U,V]],n,false,y]);
 if(s.footTraffic)for(let [p,n,y=0]of s.footTraffic)source.push([p,n,false,y]);
 if(s.id==='hd'){
  for(let [i,[w,path]]of (s.estatePaths||[]).entries()){
   if(i===6||i===8)continue;
   source.push([path,i<2?7:i===2?3:2,false,0])
  }
 }
 if(s.id==='hh'){
  add(-2.33,11,-2.33,-149,5);add(2.022,9,2.022,-137,4);add(111,-159.87,165,-159.87,3);
  add(48.56,-297.94,48.56,-304,1);add(-105,-193.27,-45,-193.27,3)
 }
 if(s.id==='yx'){add(-.84,4,-.84,-29,2);add(118,-207.6,81,-207.6,2)}
 if(s.id==='ml'){
  add(11.744,-156,11.744,-294.07,7);add(14.21,-180,14.21,-286.7,4);
  add(-93,-251.41,54,-251.41,8);add(-97,-255.46,56,-255.46,7);add(-89,-202.04,39,-202.04,9);
  add(-1.243,5,-1.243,-133,5);add(1.489,-47,1.489,-153,3);add(78.217,3,78.217,-126,6);
  add(81.54,-15,81.54,-131,5);add(83.59,-23,83.59,-122,3);
  add(-80.12,-12,-80.12,-125,9);add(-82.319,-35,-82.319,-117,7);
  add(-57,-138.87,55,-138.87,7);add(-54.1,-146.611,55,-146.611,6)
 }
 if(s.id==='wy'){add(-1.431,6,-1.431,-61,4);add(1.59,-12,1.59,-57,2);add(-4.29,-36.2,5.07,-36.2,1);
  add(76.716,-3,76.716,-127.95,8);add(78.48,3.126,78.48,-115.6,9);
  add(-68.4,-.116,-8.4,-.116,5);add(-72.392,1.631,-87.85,1.631,4)}
 if(s.id==='rt'){
  add(-1.354,4,-1.354,-96,4);add(1.478,-26,1.478,-98,3);add(1.41,-41.31,50.179,-41.31,3);add(-4,-41.081,-52,-41.081,2);
  add(14.823,-70.51,48,-70.51,2)
 }
 const r=seeded(55114+s.i*1993),visits=[];
 let variety=s.i*17;
 for(let [P,n,loop,level]of source){
  let L=0;const seg=[];
  for(let i=1;i<P.length;i++){
   const [x,z]=P[i-1],[u,v]=P[i],d=Math.hypot(u-x,v-z);
   if(d>.001)seg.push({x,z,u:(u-x)/d,v:(v-z)/d,l:L,end:L+=d});
  }
  if(!seg.length)continue;
  for(let i=0;i<n;i++){
   let vel=.812+r()*.61;
   const pick=~~(r()*walkerCount);
   const id=(s.id==='ml'||s.id==='wy'||s.district)?(variety++*5+Math.floor(variety/7))%walkerCount:pick;
   visits.push({L,seg,loop,level,vel,idx:id,size:.921+r()*.132,bright:.882+r()*.21,offset:L*(i+r()*.776+.113)/n,back:r()<.46})
  }
 }
 return visits
}
function spot(a,t){
 const d=(a.offset+a.vel*t)%(a.loop?a.L:a.L*2+4.2);
 const turn=!a.loop&&d>a.L+2.1,rev=a.back!==turn;
 const x=turn?d-a.L-2.1:d;
 const f=clamp((x-a.L-.211)/1.568,0,1);
 const s=rev?Math.max(0,a.L-x):Math.min(a.L,x);
 const stride=a.loop?1:clamp(Math.min(a.L-x,x)*1.133,0,1);
 let k=0,h=a.seg.length-1;
 while(k<h){const m=k+h>>1;if(a.seg[m].end<s)k=m+1;else h=m}
 const w=a.seg[k],u=s-w.l;
 const angle=Math.atan2(w.u,-w.v)+(rev?PI:0)+PI*f*f*(3-2*f);
 return {x:w.x+w.u*u,z:w.z+w.v*u,yaw:angle,stride}
}
// These are outdoor public paths, not new venues or traffic links. The
// single source of truth for the mall's sight lines is the surveyed alley.
const quarterWalks=pathShape({i:173,id:'plaza',footTraffic:[
 [hongjiLanes[0][1].slice(1),6],[hongjiLanes[1][1].slice(1),6],
 [hongjiLanes[3][1].slice(1),4],[hongjiLanes[4][1],3],[hongjiLanes[5][1],2],
 [[[2780.5,679.7],[2795.26,677.83],[2816.21,689.88],[2814.06,702.38]],3],
 [[[2775.15,697.16],[2792.34,701.07],[2810.92,697.24]],2],
 [[[2705.81,822.36],[2705.81,879.5]],2],[[[2707.52,822.36],[2707.52,879.5]],2]
]});
let lastX=2e6,lastZ=2e6;
// Let approaching walkers pass the player on the side of a real, clear aisle
// (up to 0.55m lateral sidestep) and gently pause when directly blocked.
// Use path-relative offsets, not a camera-relative fade, so looking around
// never teleports a pedestrian from one side of the street to the other.
function giveRoom(a,q,p,yaw,t,wy=0,ride=null,sidewalk=false){
 const pl=visitorPlayer||p,ph=pl?.h??0;
 const dt=t-(a.avoidTime??t-1);
 if(dt<0){a.pauseShift=0;a.pause=0;a.shift=0;a.pass=undefined}
 const validDt=dt>0&&dt<1.2;
 const dx=q.x-pl.x,dz=q.z-pl.z,C=Math.cos(yaw),S=Math.sin(yaw);
 const side=dx*C+dz*S,ahead=-dx*S+dz*C,d=Math.hypot(dx,dz);
 const sameLevel=Math.abs(ph-wy)<1.75;
 const vehicle=ride&&ride.mode>=2&&ride.mode!==5;
 const detectD=vehicle?6.2:4.6,sideLim=vehicle?1.85:1.15;
 let target=0;
 if(sameLevel&&d<detectD&&Math.abs(side)<sideLim&&ahead>-.85){
  if(a.pass===undefined||!validDt)a.pass=side<-.044?-1:1;
  const gain=clamp((detectD-d)/2.6,0,1),k=gain*gain*(3-2*gain);
  const need=(vehicle?1.45:.92)-side*a.pass;
  target=a.pass*clamp(need,0,.55)*k
 }else if(d>detectD+.8||!sameLevel)a.pass=undefined;
 const last=validDt?(a.shift??0):target;
 const maxStep=Math.max(0,validDt?dt:0)*1.45;
 const u=validDt?last+clamp(target-last,-maxStep,maxStep):target;
 a.avoidTime=t;
 if(Math.abs(u)<.005){a.shift=0}
 else{
  const level=a.level??wy;
  let moved=false;
  for(const v of [u,u*.63,u*.29]){
   const x=q.x+C*v,z=q.z+S*v;
   if(!siteBlocked(x,z,level,.305)&&!collisionCity(x,z,.305)&&(!sidewalk||!onRoad(x,z,.15))){
    a.shift=v;q.x=x;q.z=z;moved=true;break
   }
  }
  if(!moved)a.shift=0
 }
 const sideAfter=(q.x-pl.x)*C+(q.z-pl.z)*S;
 const blockedAhead=sameLevel&&ahead>.15&&ahead<(vehicle?3.8:2.35)&&Math.abs(sideAfter)<(vehicle?1.35:.78);
 const targetPause=blockedAhead?1:0;
 const prevPause=validDt?(a.pause??0):0;
 a.pause=validDt?prevPause+clamp(targetPause-prevPause,-dt*3.2,dt*5.0):targetPause;
 if(validDt&&a.pause>.01)a.pauseShift=(a.pauseShift||0)+dt*a.pause;
 return 1-a.pause*.92
}
export function prepareVisitors(){
 stats.people=stats.cycles=stats.local=stats.strips=stats.near=stats.nearBikes=0;
 list.length=nearQueue.length=activeVisitors.length=used[0]=used[1]=0;
 for(let m of shapes)m.userData.placed=m.count=0;
 for(let m of racks)m.count=0;
 print.count=0
}
export function visitors(t,p,ride){
 framePlayer=p;
 const pl=visitorPlayer||p,ph=pl?.h??0;
 if(Math.abs(p.x-lastX)+Math.abs(p.z-lastZ)>31.341){
  lastX=p.x;lastZ=p.z;sidewalks.clear();
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let e of bin(p.x+i*82,p.z+j*82).streets)sidewalks.add(e)
 }
 let D=software?64:sim.quality<1?88:sim.quality===1?117:148;
 const D2=D*D;
 const ok=(x,z,y=0)=>{
  const d=(x-p.x)**2+(z-p.z)**2;
  if(d>=D2)return false;
  if(Math.abs(ph-y)>=1.65)return true;
  return d>(ride.mode===3?1.97:.18)
 };
 function walker(a,b,Y,effT=t){
  put(a.idx,b.x,b.z,b.yaw,((a.offset+a.vel*effT)*4.38/a.size)%TAU,b.stride,Y,a.size,a.bright)
 }
 for(let e of sidewalks){
  if(d2(e,p.x,p.z)>D2)continue;
  for(const a of pavement(e)){
   const effT=Math.max(0,t-(a.pauseShift||0));
   const {p:q,yaw,step}=advance(a,effT);
   if((q.x-p.x)**2+(q.z-p.z)**2>=D2||sim.night&&a.idx===4)continue;
   const wy=Math.max(.027,groundHeight(q.x,q.z,0));
   let stride=step;
   if(Math.abs(q.x-pl.x)+Math.abs(q.z-pl.z)<9.5||a.shift||a.pause){
    stride*=giveRoom(a,q,pl,yaw,t,wy,ride,true)
   }
   if(!ok(q.x,q.z,wy))continue;
   put(a.idx,q.x,q.z,yaw,((a.phase+a.vel*effT)*4.38/a.size)%TAU,stride,wy,a.size,a.bright);stats.strips++
  }
 }
 if(p.x>2640-D&&p.x<2885+D&&p.z>632-D&&p.z<884+D){
  for(let a of quarterWalks){
   const effT=Math.max(0,t-(a.pauseShift||0));
   const q=spot(a,effT);
   if((q.x-p.x)**2+(q.z-p.z)**2>=D2||sim.night&&a.idx===4)continue;
   const wy=Math.max(.047,groundHeight(q.x,q.z,0)+.012);
   if(Math.abs(q.x-pl.x)+Math.abs(q.z-pl.z)<9.5||a.shift||a.pause){
    q.stride*=giveRoom(a,q,pl,q.yaw,t,wy,ride,false)
   }
   if(!ok(q.x,q.z,wy)||collisionCity(q.x,q.z,.238))continue;
   walker(a,q,wy,effT);stats.local++
  }
 }
 for(let s of places){
  if(!s.root||s.gap(p.x,p.z)>D||s.id==='fz'||s.id==='jf'||s.id==='xf')continue;
  if(!civic.has(s))civic.set(s,pathShape(s));
  if(s.standers)for(let [i,b] of s.standers.entries()){
   if(!sim.sunset&&i%4===2)continue;
   const q=s.world(b.x,b.z);if(!ok(q.x,q.z,.074)||Math.hypot(q.x-p.x,q.z-p.z)>51)continue;
   put(b.idx,q.x,q.z,b.angle-s.rot+.085*Math.sin(i+t*.74),i*.2+t,.018,.074,.94+(i%5)*.031,1.02);stats.local++
  }
  for(let a of civic.get(s)){
   const effT=Math.max(0,t-(a.pauseShift||0));
   let b=spot(a,effT),q=s.world(b.x,b.z);
   if((q.x-p.x)**2+(q.z-p.z)**2>=D2)continue;
   const Y=groundHeight(q.x,q.z,a.level);
   const wy=Y< -1.35?Y+.022:Math.max(.036,Y+.019);
   let stride=b.stride;
   if(Math.abs(q.x-pl.x)+Math.abs(q.z-pl.z)<9.5||a.shift||a.pause){
    stride*=giveRoom(a,q,pl,b.yaw-s.rot,t,wy,ride,false)
   }
   if(!ok(q.x,q.z,wy))continue;
   if(siteBlocked(q.x,q.z,Y,.233))continue;
   walker(a,{...q,yaw:b.yaw-s.rot,stride},wy,effT);stats.local++
  }
 }
 finishNear(t);
 for(const m of [...shapes,...racks,print]){
  m.visible=m.count>0;
  if(m.visible){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
export function visitorAudit(){
 debug=true;
 return {agents:list.map(o=>({...o})),...stats}
}
