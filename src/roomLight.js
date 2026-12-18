import {T,mats,material,canvas,box,face,plane,post,grain,ao,textMat,sim,scene} from './gfx.js';
import {PI,TAU,seeded} from './layout.js';
const bulbs={value:0},rng=seeded(5817);
const fans=[];let clockPhase=-1;
function drawClock(g,w,h){
 g.save();g.fillStyle='#302829';g.fillRect(0,0,w,h);g.shadowColor='#ff2a13';g.shadowBlur=14;
 g.fillStyle='#ff5a42';g.textBaseline='middle';g.textAlign='center';g.font='bold 121px Consolas,monospace';
 g.fillText(['15:48','18:05','19:48'][sim.phase],256,79);g.restore();clockPhase=sim.phase
}
export function roomTick(t){
 bulbs.value=sim.phase;
 if(clockPhase!==sim.phase&&mats.roomTime){
  const tex=mats.roomTime.map,c=tex.image;drawClock(c.getContext('2d'),c.width,c.height);tex.needsUpdate=true
 }
 for(let i=0;i<fans.length;i++)fans[i].rotation.y=t*(i%2?2.48:2.75)+i
}
export function blades(x,z,parent=scene){
 const g=new T.BufferGeometry(),p=[];
 for(let i=0;i<3;i++){
  const t=i*TAU/3,pt=(u,v,y)=>[u*Math.cos(t)-v*Math.sin(t),y,u*Math.sin(t)+v*Math.cos(t)];
  const a=pt(.073,-.067,.005),b=pt(.831,-.07,.022),c=pt(.856,.085,-.006),d=pt(.073,.058,-.012);
  p.push(...a,...b,...c,...c,...d,...a)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
 let m=new T.Mesh(g,new T.MeshLambertMaterial({color:0xc4cdc9,side:T.DoubleSide,emissive:0x292b2b}));
 m.position.set(x,3.041,z);m.name='ceiling-fan';parent.add(m);if(parent===scene)fans.push(m)
}
export function studyMaterials(){
 const digi=canvas(512,148,drawClock);
 material('roomTime',digi,{wrap:false,shadow:false,flat:true});
 material('smallFlag',mats.flagArt.map,{shadow:false,flat:true});
 material('chalkSide',canvas(768,256,(g,w,h)=>{
  g.fillStyle='#253e3a';g.fillRect(0,0,w,h);
  for(let i=0;i<34;i++){g.fillStyle='rgba(201,224,219,.028)';g.fillRect(rng()*w,rng()*h,rng()*410,rng()*26)}
  grain(g,w,h,12,rng)
 }),{wrap:false,shadow:false,emissive:0x0d1716});
 material('roomNotes',canvas(896,512,(g,w,h)=>{
  g.fillStyle='#937452';g.fillRect(0,0,w,h);g.fillStyle='#cab08a';g.fillRect(10,10,w-20,h-20);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   let x=34+i*284,y=34+j*227;
   g.save();g.translate(x+125,y+93);g.rotate(rng()*.11-.055);g.translate(-125,-93);
   g.fillStyle=['#fef5d8','#f7ebdf','#ddede3','#e3e9f2','#f3ddd7'][(j*3+i)%5];g.fillRect(0,0,257,190);
   g.fillStyle='#46585b';g.font='bold 23px "Microsoft YaHei",sans-serif';g.fillText(['每周一诗','课程表','读书角','值日安排','社团活动','班级公约'][i+j*3],17,36);
   for(let k=0;k<7;k++){g.fillStyle=k<1?'#718f88':'#86938f';g.fillRect(15,51+k*18,186+rng()*37,2.42)}
   g.fillStyle='#9e5040';g.beginPath();g.arc(124,9,5,0,TAU);g.fill();g.restore()
  }
  grain(g,w,h,13,rng)
 }),{wrap:false,shadow:false});
 // Local bounce and soft, broken shafts of light through three mullioned windows.
 // Only materials already assigned to the room are affected.
 for(let id of ['inside','roomWall','terrazzo','wood','blackboard','drape','roomNotes','chalkSide']){
  const m=mats[id];m.onBeforeCompile=s=>{
   s.uniforms.eveLight=bulbs;
   s.vertexShader='varying vec3 roomWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n roomWorld=position;');
   s.fragmentShader='varying vec3 roomWorld;uniform float eveLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
    'if(roomWorld.x>61.42&&roomWorld.x<78.65&&roomWorld.z>-136.18&&roomWorld.z<-119.8&&roomWorld.y<4.13){',
    ' vec3 R=roomWorld;float inward=max(0.,-R.z-120.19);',
    ' float windowBand=1.-smoothstep(1.9,7.9,inward);',
    ' float bank=1.-smoothstep(1.2,6.0,abs(R.x-72.25));',
    ' float darkRoom=step(1.5,eveLight);float goldRoom=1.-abs(eveLight-1.);',
    ' float lit=(.14+.83*windowBand)*(.31+.69*bank)*(1.-.81*darkRoom);',
    ' float lookupX=R.x+inward*mix(.61,-.52,goldRoom);float front=R.y+mix(.72,.49,goldRoom)*inward;',
    ' float dx=abs(mod(lookupX-66.03,4.13)-2.065);float pane=1.-smoothstep(1.38,1.93,dx);',
    ' float spot=smoothstep(1.2,1.62,front)*(1.-smoothstep(3.,3.63,front))*pane*step(66.1,lookupX)*step(lookupX,78.25);',
    ' float betweenBars=abs(mod(lookupX-66.03,1.033)-.516);spot*=1.-.72*smoothstep(.32,.52,betweenBars);',
    ' vec2 led=vec2(mod(R.x-67.32,3.2)-1.6,mod(R.z+130.61,3.34)-1.67);',
    ' float lamp=.32+.46*exp(-dot(led,led)*.37);',
    ' float border=min(min(abs(R.x-66.33),abs(R.x-78.35)),min(abs(R.z+131.18),abs(R.z+120.13)));',
    ' float ao=.70+.30*smoothstep(.015,.58,max(border,R.y-.085));',
    ' float corners=1.-.17*exp(-abs(R.y-3.91)*3.)*exp(-border*3.);',
    ' vec3 indirect=mix(vec3(.93,.99,1.03),vec3(1.18,1.04,.82),min(eveLight,1.));',
    ' float belowDesk=1.-smoothstep(.24,.982,R.y);',
    ' float deskX=abs(mod(R.x-67.291,1.325)-.6625);',
    ' float deskZ=min(min(abs(R.z+129.108),abs(R.z+125.925)),abs(R.z+122.742));',
    ' float deskCover=(1.-smoothstep(.31,.694,deskX))*(1.-smoothstep(.66,1.31,deskZ))*smoothstep(67.07,67.59,R.x)*(1.-smoothstep(75.15,75.57,R.x));',
    ' float floorMask=smoothstep(.46,1.08,R.y);',
    ' float panel=1.-.195*(1.-smoothstep(.06,.52,border))*(1.-floorMask);',
    ' float deskShade=1.-.33*deskCover*belowDesk;',
    ' float shine=(1.-smoothstep(.0,.074,abs(R.y-.123)))*pow(max(.0,1.-abs(dot(normalize(vViewPosition),normal))),2.);',
    ' outgoingLight=outgoingLight*(vec3(.937)+vec3(.49,.53,.48)*lit+vec3(.22,.198,.16)*lamp)*ao*corners;',
    ' outgoingLight+=diffuseColor.rgb*(vec3(.018,.024,.024)+lamp*vec3(.118,.109,.088)+lit*indirect*.124+spot*mix(vec3(.47,.385,.235),vec3(.42,.167,.049),goldRoom)*(1.-darkRoom));',
    ' outgoingLight+=indirect*shine*(.025+.047*lit+.031*spot*(1.-darkRoom));',
    ' outgoingLight+=diffuseColor.rgb*darkRoom*(.137+.183*lamp)*vec3(1.09,.986,.853);',
    ' outgoingLight*=panel*deskShade;',
    '}',
    '#include <opaque_fragment>'
   ].join('\n'))
  };
  m.needsUpdate=true
 }
}
export function studyFront(bz){
 const silver='#b9c1bd',brown='#765138';
 // Sliding board rails, small front-wall flag, LED clock and speaker housings.
 box(78.156,3.423,bz,.056,.699,.998,'#aa8152','inside');face(78.117,3.424,bz,.943,.627,'#fff','smallFlag',-PI/2);
 for(let s of [-1,1]){
  const Z=bz+s*3.73;
  box(78.22,2.892,Z,.157,.62,.324,'#625a53','inside');
  box(78.112,2.892,Z,.065,.536,.29,'#3b3b39','inside');
  for(let i=0;i<9;i++)box(78.074,2.694+i*.0484,Z,.028,.016,.256,'#787771','inside');
  box(78.211,1.96,bz+s*2.03,.126,1.845,.043,silver,'inside');
  for(let j=0;j<2;j++){
   box(78.032,1.132,bz+s*(1.63+j*.19),.045,.032,.126,j?'#ffe9b6':'#ffffef','inside')
  }
 }
 box(78.144,3.212,bz+1.84,.113,.259,.788,'#4e4a41','inside');
 face(78.081,3.212,bz+1.84,.735,.218,'#fff','roomTime',-PI/2);
 face(78.24,2.152,-121.146,1.39,1.031,'#fff','roomNotes',-PI/2);
 face(66.375,3.463,-125.64,6.72,.492,'#fff','classMotto',PI/2);
 // Metal cable trays and a discreet projector just under the ceiling.
 for(let z of [-121.76,-129.1])box(72.32,3.834,z,12.01,.084,.116,'#dad6c9','inside');
 box(74.13,3.658,bz,.051,.442,.063,'#b7bab7','inside');
 box(74.13,3.427,bz,.398,.136,.478,'#ebe7d9','inside');
 box(74.34,3.408,bz-.126,.045,.077,.132,'#494944','inside');
 box(74.366,3.408,bz-.126,.012,.053,.087,'#bfdee0','inside');
 // A slightly open exercise book and a pencil case on two desks near the entrance.
 for(let [x,z] of [[69.44,-125.46],[72.1,-123.2],[73.42,-128.64],[74.74,-122.27]]){
  for(let s of [-1,1]){
   box(x-.124,.964,z+s*.094,.23,.019,.177,'#fffbe6','inside');
   for(let i=0;i<7;i++)box(x-.19+i*.024,.975,z+s*.095,.0016,.002,.137,'#afb8b1','inside')
  }
  box(x-.122,.979,z+.232,.227,.016,.019,'#336475','inside')
 }
}
