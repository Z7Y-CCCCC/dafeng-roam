// Daylight and winter elevations at Jinhai. The mesh tower and turbine are
// separate structures: the latter stands north of the canal across the ponds.
import {PI,TAU,seeded} from './layout.js';
import {attachBatch,template,beam,quad,face,oval,ring,sim} from './gfx.js';
import {ywAt,ywMove,yongweiPonds} from './yongweiPlan.js';
const both=[-1,1],ash='#c5c8c3',white='#e8ebe4',chalk='#e8e3d8',iron='#747e81';
// A single local batch and no global timer. The rotor leaves the scene
// with its tile, and its phase is stable after re-entry or a pause.
function rotor(parent,list){
 for(const {x,y,z,a} of list){
  const g=template(()=>{
   for(let k=0;k<3;k++){
    const ang=TAU*k/3,co=Math.cos(ang),si=Math.sin(ang);
    const p=(u,v,w)=>[u*co-v*si,u*si+v*co,w];
    // Radius, chord, chordwise sweep, profile thickness, twist, pre-bend.
    const sections=[[.91,1.99,0,1.984,.51,0],[3.45,2.15,.077,1.68,.48,0],
     [6.51,3.29,.288,1.16,.42,.022],[9.8,3.79,.364,.91,.304,.063],
     [15.13,3.48,.294,.774,.245,.184],[23.82,2.59,.098,.581,.173,.39],
     [33.76,1.82,-.175,.478,.119,.746],[38.47,1.349,-.411,.335,.083,.96],
     [40.54,.942,-.57,.232,.062,1.084],[43.25,.16,-.735,.089,.04,1.427]];
    const pt=([r,ch,s,h,ang,b],i)=>{
     const q=Math.cos(i*PI*.25),u=q*ch*.5,v=Math.sin(i*PI*.25)*h*.5*(1+.194*q);
     return p(s+u*Math.cos(ang)-v*Math.sin(ang),r,b+u*Math.sin(ang)+v*Math.cos(ang))
    };
    for(let j=1;j<sections.length;j++)for(let i=0;i<8;i++){
     const a=sections[j-1],b=sections[j];
     quad([pt(a,i),pt(b,i),pt(b,i+1),pt(a,i+1)],j===9?'#be4736':j===1?'#bbbfba':'#ebeee9')
    }
   }
  });
  g.name='ywRotor';g.position.set(x,y,z);g.rotation.y=-a;
  for(const m of g.children){
   m.name='ywRotorBlade';m.onBeforeRender=()=>{
    m.rotation.z=.22+sim.time*.357;m.updateMatrix();m.updateWorldMatrix(true,false)
   }
  }
  parent.add(g)
 }
}
function turbine(put,{pin,frame,patch}){
 const o=ywAt(915.45,-204.59,-.308),h=73.46;
 pin(o,2.618,'turbine');
 put(o,d=>{
  const {P,B,L}=frame(o),tone='#e7ebe7';
  if(!d){
   patch(o,9.72,9.76,.027,'#fff','lowAO');
   oval(o.x,.066,o.z,3.902,3.918,'#cdccc6','laneSlab',20,2.19);
   beam(P(0,-.054,0),P(0,h-1.07,0),2.617,1.533,tone,'solid',20);
   for(const f of [.018,.269,.524,.768,.982]){
    const r=2.664-f*1.085;
    beam(P(0,f*h-.067,0),P(0,f*h+.071,0),r,r,'#c4cbc8','solid',18)
   }
   B(0,h,-1.076,3.635,3.446,7.835,white,'solid',true);
   B(0,h-.443,-4.934,3.452,2.317,.802,'#d1d6d4','solid',true);
   for(const [z,Z,r,R]of [[2.684,3.358,1.665,1.814],[3.358,4.967,1.814,1.718],[4.967,6.219,1.718,1.062],[6.219,6.88,1.062,.044]])
    beam(P(0,h,z),P(0,h,Z),r,R,tone,'solid',16);
   const [x,y,z]=P(0,h,4.24);
   attachBatch('yongwei-rotor',{x,y,z,a:o.a},rotor);
   return
  }
  B(0,1.772,2.574,1.194,2.64,.139,'#b5bcb8');
  B(0,1.766,2.659,.978,2.483,.063,'#d6dbd8');
  for(let j=0;j<3;j++)B(0,.157+j*.148,3.465-j*.377,1.717,.22,.407,'#9ea19d');
  for(const s of both){
   L(.779*s,.884,3.62,.779*s,1.42,2.747,.033,iron);
   for(let i=0;i<6;i++)B(1.831*s,h-.666+.151*i,-3.711,.067,.061,1.985,'#848f90')
  }
  L(0,h+1.66,-3.607,0,h+2.625,-3.607,.058,iron);
  B(0,h+2.575,-3.607,1.071,.106,.136,white)
 })
}
function gantry(put,{solid,pin,frame}){
 const arch=ywAt(884.16,0);
 for(const s of both)solid(ywMove(arch,0,s*8.865),.971,.657,8.49,'archLeg');
 put(arch,d=>{
  const {L,B,F}=frame(arch);
  if(!d){
   for(const k of both){
    const z=8.865*k;
    B(0,.297,z,1.063,.601,.764,'#b5b3a7');
    for(const x of [-.36,.36])L(x,.407,z,x,8.35,z,.095,ash,'solid',7);
    for(const h of [6.335,8.37])L(.368*k,h,-8.934,.368*k,h,8.934,.077,ash,'solid');
    F(.452*k,7.342,0,18.478,1.956,white,'ywFresco',k*PI/2)
   }
   B(0,8.374,0,.974,.109,18.688,ash,'solid',true);
   B(0,6.302,0,.974,.104,18.683,iron,'solid',true);
   return
  }
  for(const k of both){
   for(let j=0;j<8;j++){
    const f=j%2?.338:-.338;
    L(f,.511+j*.733,8.865*k,-f,1.244+j*.733,8.865*k,.046,ash)
   }
   for(let i=0;i<18;i++)L(k*.418,6.235,i-9,-k*.418,6.235,i-8,.032,iron)
  }
 });
 const arm=ywAt(946.65,6.383);pin(arm,.159,'cantilever');
 put(arm,d=>{
  const {B,L}=frame(arm);
  if(!d){
   L(0,0,0,0,7.42,0,.124,white);L(0,.144,0,0,1.703,0,.139,'#37566b');
   L(0,6.441,0,0,6.441,-7.26,.073,ash);
   B(0,2.193,.071,.419,.826,.378,ash);B(0,2.26,.27,.28,.664,.036,'#727879')
  }else for(let j=0;j<4;j++){
   L(0,6.448,-1.253-j*1.967,0,6.741,-1.253-j*1.967,.038,iron);
   B(-.027,6.763,-1.253-j*1.967,.331,.158,.189,j%2?white:iron)
  }
 });
 for(const s of both)for(let j=0;j<(s>0?6:5);j++){
  const o=ywAt(960.338+j*.652,(9.99+j*2.304)*s,-PI/2+s*.285);
  solid(o,2.016,.124,1.872,'board');
  put(o,d=>{
   const {B,L,F}=frame(o);
   if(!d){
    B(0,1.396,0,1.998,1.112,.137,'#d5d6d1');
    F(0,1.402,.083,1.889,1.006,'#fff','ywFresco');
    for(const k of both)L(k*.967,.011,0,k*.967,1.987,0,.044,ash)
   }else for(const k of both)B(0,1.396+k*.503,.092,1.914,.047,.034,'#71919d')
  })
 }
 for(const [u,v,w,h]of [[962.14,-23.321,2.09,1.56],[961.47,-22.697,.813,.917],[962.78,-25.856,2.636,1.204],[960.92,24.978,2.638,1.02]]){
  const o=ywAt(u,v);
  pin(o,w*.408,'stone');
  put(o,d=>{
   if(d)return;
   const {P}=frame(o);
   const a=(j,y,r)=>P(w*(r*Math.cos(j*PI*.28571)+.129*y),h*(y+.045*Math.cos(j)),w*.618*r*Math.sin(j*PI*.28571));
   for(let j=0;j<7;j++){
    const A=a(j,-.12,.521),B=a(j+1,-.12,.521),C=a(j+1,.72,.39),D=a(j,.72,.39);
    quad([B,A,D,C],'#cabca8','rock');quad([C,D,P(.172*w,h,-.032*w)],'#d4c9b4','rock')
   }
  })
 }
}
function eastLanes(put,{solid,frame,patch,fence}){
 const surface=(u,v,w,h,c='#c1c3c2',y=.027,m='street',r=5.43)=>{
  const o=ywAt(u,v);
  put(o,d=>{if(!d)patch(o,w,h,y,c,m,r)})
 };
 // An internal aisle links the two parking rows without creating a
 // second public intersection or a turn through the Jinhai median.
 surface(918.94,26.636,26.91,8.339);
 surface(927.19,78.91,8.026,111.68);
 surface(920.23,77.64,6.25,77.43,'#c1c4c5',.031);
 surface(896.9,139.16,147.84,15.932,'#b6b8b8',.046);
 surface(930.41,139.16,79.24,.166,'#e3b858',.067,'rnWorn16');
 surface(782.13,139.16,68.79,10.61,'#c4c5c4',.044);
 surface(835.31,197.31,22.71,6.129,'#b6b8b8',.045);
 surface(852.83,197.31,16.76,6.129,'#b6b8b8',.044);
 surface(858.29,230.68,5.94,61.31,'#b6b8b8',.043);
 surface(844.12,264.33,40.31,6.21,'#b6b8b8',.044);
 for(const t of [127.719,149.906]){
  const e=ywAt(820.042,t,PI/2);
  put(e,d=>{if(!d)patch(e,3.467,7.25,.066,chalk,'stripes',.852)})
 }
 for(const k of both){
  const e=ywAt(819.98+k*6.234,139.16,0);
  put(e,d=>{if(!d)patch(e,3.328,k>0?15.204:10.56,.066,chalk,'stripes',.847)})
 }
 surface(930.14,42.25,2.531,10.14,'#a0ad7c',.018,'grass');
 surface(914.4,-36.424,35.94,19.112,'#c7cac9',.028);
 surface(849.83,-41.24,79.73,6.922,'#d2d3cd',.021,'laneSlab');
 for(let j=0;j<11;j++)surface(902.89+j*2.66,-41.517,.086,5.261,chalk,.061,'rnWorn16');
 surface(916.223,-44.06,26.69,.15,chalk,.061,'rnWorn16');
 for(let j=0;j<27;j++)surface(920.193,42.307+j*2.803,5.206,.079,chalk,.057,'rnWorn16');
 for(const k of both){
  for(let j=0;j<6;j++)surface(938.43+j*5.62,139.16+k*4.947,2.681,.129,chalk,.063,'rnWorn16');
  surface(953.048,139.16+k*7.774,32.17,.148,chalk,.061,'rnWorn16')
 }
 fence(put,ywAt(935.54,66.018,PI/2),96.04,1.506,'#36574c');
 fence(put,ywAt(931.636,-72.038,PI/2),42.12,1.746,'#526459');
 // Dark accordion gate between the brown lodge and the southern jamb.
 fence(put,ywAt(933.56,214.813,PI/2),136.323,1.677,'#3e574e');
 const gate=ywAt(933.16,139.548,-PI/2);
 solid(gate,14.984,.478,1.621,'foldGate');
 put(gate,d=>{
  const {L,B,P}=frame(gate);
  if(!d){
   B(7.675,.963,0,.531,1.966,.622,'#434949');
   for(const y of [.199,1.293])L(-7.584,y,0,7.636,y,0,.057,'#545b59');
   face(...P(0,.748,0),15.238,1.217,'#536568','dfRail',-gate.a,5.31,1);
   for(let j=0;j<=19;j++){
    const x=-7.537+j*.79;
    L(x,.067,0,x,1.56,0,.045,iron);B(x,.109,0,.132,.222,.363,'#323638')
   }
  }else for(let j=0;j<19;j++)for(const s of both){
   const x=-7.537+j*.79;
   L(x,.837+s*.556,.097,x+.79,.837-s*.556,.097,.032,iron)
  }
 })
}
function waterside(put,{frame,patch,solid}){
 // A pair of narrow crossings and the curved west-bank walk. No implied
 // shopping/visitor entrance, names or furniture beyond the image crop.
 const walkway=(u,v,U,V,w,high=false)=>{
  const o=ywAt((u+U)/2,(v+V)/2,Math.atan2(V-v,U-u)),l=Math.hypot(U-u,V-v);
  if(high)for(const s of both)solid(ywMove(o,0,s*(w*.5-.061)),l,.131,1.043,'pathRail');
  put(o,d=>{
   const {B,L}=frame(o);
   if(!d)patch(o,l+.112,w,.042,'#dad9cf','laneSlab',2.76);
   for(const s of both){
    const z=s*(w/2-.061);
    if(!d){
     B(0,.075,z,l,.077,.114,'#b4b3a9');
     if(high)for(const y of [.458,1.081])L(-l/2,y,z,l/2,y,z,.051,ash)
    }else if(high)for(let i=0;i<=Math.ceil(l/1.317);i++){
     const x=l*(i/Math.ceil(l/1.317)-.5);
     L(x,.113,z,x,1.089,z,.038,iron)
    }
   }
  })
 };
 walkway(887.81,-192.289,906.876,-193.049,2.568,true);
 walkway(851.679,-245.748,867.438,-254.221,2.479,true);
 const walk=[[789.5,-132.24],[801.36,-132.34],[801.41,-148.92],[799.276,-167.84],[800.93,-194.93],[801.89,-206.56],
  [829.72,-205.73],[838.18,-202.57],[842.61,-196.842],[843.1,-187.632],[840.15,-179.165],[838.27,-171.47],[839.58,-161.022]];
 for(let i=1;i<walk.length;i++)walkway(...walk[i-1],...walk[i],3.194);
 const o=ywAt(886.43,-192.067);
 put(o,d=>{
  if(d)return;
  ring(o.x,.048,o.z,5.739,10.233,3.324,7.303,'#b8b7a6','laneSlab',PI*.708,PI*2.097,21,2.868)
 });
 // Break the polygonal outline into irregular tufts at the actual water
 // line. No opaque strip drawn over either the water or the two landings.
 const r=seeded(98046);
 for(const [,poly]of yongweiPonds)for(let j=0;j<poly.length;j++){
  const [x,z]=poly[j],[X,Z]=poly[(j+1)%poly.length],L=Math.hypot(X-x,Z-z);
  if(L<5.01||r()<.18)continue;
  const o={x:(x+X)/2,z:(z+Z)/2,a:Math.atan2(Z-z,X-x)},h=.312+r()*.431;
  put(o,d=>{
   if(!d)face(o.x,h*.413,o.z,L+.11,h,'#d3cda3','rosetteGrass',-o.a,L/1.972,1)
  })
 }
}
export function ywEast(put,ops){
 turbine(put,ops);gantry(put,ops);eastLanes(put,ops);waterside(put,ops)
}
