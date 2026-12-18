// 东方湿地公园 · split by the through road, with one continuous pedestrian frame.
// The OSM park and lake shorelines are left in world coordinates. Orchard
// arrangements and the smaller south-garden canals are interpretive.
import {T,sim,mats,canvas,material,box,post,beam,quad,strip,plane,ring,oval,face,sign,grain,hip,railing,shade,PI,TAU,seeded,nightPaint,F,chunkGroup,atlas,labelFace,planter} from './siteKit.js';
import {park,gazebo} from './parkGround.js';
import {sedge,fountain,lotusBatch,flock} from './blueHours.js';
import {weatheredStone,pondEdge,boardTrim,orchardFloor} from './wetlandCraft.js';
import {trailLamp,willow,nearPath} from './outdoors.js';
import {bikeRow,sail} from './streetLife.js';
const stone='#e6ddc6',sand='#ccbb9f',grey='#737a73',parchment='#f6ebcc',pale='#dfd5bd',dark='#2f4a49',lime='#9ba967',wood='#936447',white='#fff8e7',light='#ffe6ac',bronze='#a3834c';
const kai='KaiTi,STKaiti,"Microsoft YaHei",serif';
function icons(){
 if(mats.marshFiles)return;
 let r=seeded(982137);
 const m=atlas('marshFiles',[2,2,674,399],['水上来客','湿地草木','荷塘四时','果林花信'],(g,w,h,title,i)=>{
  const c=['#294b52','#36544b','#5f564f','#6a563c'][i];
  g.fillStyle='#e9e7d4';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,0,w,71);
  g.fillStyle=white;g.font='600 37px '+F;g.fillText(title,114,36);
  g.fillStyle='#e2d6b8';g.font='19px '+F;g.fillText('东方湿地公园   /   '+String(i+1).padStart(2,'0'),525,40);
  for(let j=0;j<3;j++){
   const x=122+j*215,y=203;
   g.fillStyle=['#ccd8c5','#c6d5c7','#d8d7be'][j];g.beginPath();g.arc(x,y,86,0,TAU);g.fill();
   if(!i){
    g.strokeStyle='#435357';g.lineWidth=3;
    for(let b of [-1,1]){g.beginPath();g.moveTo(x+b*7,y+15);g.lineTo(x+b*11,y+54);g.lineTo(x+b*15+12,y+55);g.stroke()}
    const a=j===0?'#fffefa':j===1?'#858e88':'#363f3e';
    g.fillStyle=a;g.beginPath();g.ellipse(x,y+7,39,19,-.166,0,TAU);g.fill();
    g.beginPath();g.moveTo(x+23,y);g.bezierCurveTo(x+42,y-21,x+4,y-44,x+34,y-49);g.strokeStyle=a;g.lineWidth=9-j*2;g.stroke();
    g.beginPath();g.ellipse(x+32,y-48,10,7,.04,0,TAU);g.fill();g.fillStyle='#b58b47';g.beginPath();g.moveTo(x+41,y-51);g.lineTo(x+67,y-48);g.lineTo(x+41,y-45);g.fill();
    g.fillStyle='#364145';g.beginPath();g.arc(x+34,y-49,1.6,0,TAU);g.fill()
   }else for(let n=0;n<19;n++){
    const u=x+(r()-.5)*101,v=y+(r()-.5)*111;
    g.strokeStyle='#54744e';g.lineWidth=2.2;g.beginPath();g.moveTo(x+(u-x)*.22,y+58);g.lineTo(u,v);g.stroke();
    g.beginPath();g.fillStyle=i===1?(n%2?'#759355':'#9ba35c'):n<12?'#789657':i===2?'#e99ca2':['#ecd6d4','#ebad66','#c96c4d'][j];
    g.ellipse(u,v,i===1?4.14:12.71,18.214,(u-x)*.019,0,TAU);g.fill()
   }
   g.fillStyle=c;g.font='600 26px '+F;g.fillText([['白鹭','苍鹭','水鸟'],['芦苇','香蒲','水草'],['新叶','盛放','莲蓬'],['花开','初果','秋熟']][i][j],x,336);
  }
  grain(g,w,h,9,r)
 });nightPaint(m,.44);
 weatheredStone()
}
function exhibit(p,X,Z,i,angle=0){
 const {k}=p,[x,z]=p.O(X,Z),c=Math.cos(angle),s=Math.sin(angle);
 for(let b of [-1,1]){let u=x+c*1.249*b,v=z-s*1.249*b;post(u,v,.024,2.513,.077,dark,'solid',7);k.circle(u,v,.082)}
 for(let t of [.576,2.264])beam([x-1.52*c,t,z+1.52*s],[x+1.52*c,t,z-1.52*s],.056,.056,'#45675d','solid',7);
 face(x,1.41,z,2.511,1.693,dark,'two',angle);
 for(let a of [0,PI])labelFace('marshFiles',i,x+.017*Math.sin(a+angle),1.411,z+.017*Math.cos(a+angle),2.44,1.581,a+angle);
 beam([x-1.48*c,2.435,z+1.48*s],[x+1.48*c,2.435,z-1.48*s],.124,.124,'#8d795b','solid',8);
 k.wall(x,z,2.47*Math.abs(c)+.108,2.47*Math.abs(s)+.108,2.386);
 p.keep(X,Z,4.33,3.533)
}
function rocks(p,X,Z,h=1.5,n=9,R=3.6){
 const {k,r}=p;
 for(let i=0;i<n;i++){
  let t=i*2.4,d=(i?Math.sqrt(i/n):.02)*R,A=X+Math.cos(t)*d,B=Z+Math.sin(t)*d*.747;
  const [x,z]=p.O(A,B);
  if(p.wet(x,z)||p.band(x,z,.86))continue;
  let H=h*(.273+.867*r())*(1-.45*d/R),rx=(.71+r()*1.47)*(.781+h*.126),rz=rx*(.73+r()*.25),lean=r()-.5,tilt=r()*.26;
  const bands=[[-.32,1],[H*.13,1.147],[H*.732,.852],[H*.991,.579],[H+.076,.018]],nSeg=9;
  const points=bands.map(([y,S],j)=>Array.from({length:nSeg},(_,a)=>{
   let A=t+TAU*a/nSeg,V=S*(.913+.183*r());return [x+Math.sin(A)*V*rx+lean*j*.28,y+Math.cos(A)*j*tilt*.186,z+Math.cos(A)*V*rz]
  }));
  for(let j=0;j<4;j++)for(let a=0;a<nSeg;a++){
   let b=(a+1)%nSeg,Ps=[points[j][a],points[j][b],points[j+1][b],points[j+1][a]];
   quad(Ps,j<1?'#b1b5a4':j===3?'#e3dfd3':'#d4ccc0','strata',Ps.flatMap(([x,y,z])=>[(x+z*.48)/3.16,(y+.097*z)/2.41]))
  }
  k.circle(x,z,rx*.991,H+.168);p.keep(A,B,rx*2.326);
  plane(x,.033,z,rx*3.317,rz*3.289,'#fff','lowAO',0,t);
  if(i%3===0)sedge(x-1.376,z+1.294,1.352,0,-.042,t);
  for(let s=0;s<5;s++){
   const a=t+s*1.256,U=x+Math.cos(a)*rx*1.151,V=z+Math.sin(a)*rz*1.171;
   if(!p.band(U,V,.616))sedge(U,V,.614+.257*Math.cos(t*1.887+s),0,-.041,a,'#b6cfa1')
  }
 }
}
function arrival(p){
 const {k,r,s,route,mark}=p;
 // The central road through the two grounds remains part of the live traffic network.
 const [x,z]=p.pad(4228,-832.95,40.04,33.671,.111,'#e1ddce','plaza');
 s.parkBuildings=[];
 for(let n=0;n<4;n++)ring(x,.119+n*.0021,z,7.789+n*2.024,6.791+n*1.472,7.639+n*2.024,6.649+n*1.472,n%2?'#967d56':'#caa756','slate',0,TAU,55,4.49);
 const X=x-9.327,Z=z+8.229;
 k.solid(X,.401,Z,13.278,.795,1.753,'#7f8176','slate',3.27);
 k.solid(X,1.609,Z,12.788,1.627,.964,'#304d46','slate',3.16);
 for(let n=0;n<22;n++){
  let u=X-6.117+n*.583,H=1.634+.32*Math.sin(n*.323+.641);
  box(u,1.683,Z-.565,.422,H,.368,'#97794e','deckTimber',3.712)
 }
 sign('东方湿地公园',X,1.659,Z+.53,11.387,1.299,0,{font:kai,fg:'#efe2b3',shadow:false});
 sign('北 园',X-4.349,.524,Z+.895,2.019,.47,0,{fg:'#efe2bf',shadow:false});
 for(let j=0;j<13;j++)sedge(X+(j-6)*.982,Z+1.143,.561+(j%3)*.151,j%2,.066,r()*PI);
 for(let i of [-1,1])for(let j=0;j<4;j++){
  let u=x+i*18.7,v=z-12.93+j*7.81;
  if(i===1&&j===1||i<0&&j===1)continue;
  trailLamp(k,u,v,4.126);if(j===3||j===1)continue;k.seat(u-i*1.15,v,-i*PI*.5,.121)
 }
 for(let i=0;i<4;i++)k.tree(x+(-14.7+i*3.524),z-13.321,5.882+r()*2.43,3.24);
 bikeRow(k,x+13.243,z+11.574,6,0,1.003,.113);
 p.stand(4233.23,-826.24,['北园湖畔  ↗','←  林荫路','南园  ↓']);
 mark('东方湿地 · 东方路北园入口',4228,-812.779,-.536,.091,0,[44,34],'北园');
 k.name('东方湿地 · 北园入口',x,z,39.62,35);
 route([[4228,-812.73],[4228,-827],[4233,-835],[4250,-838],[4271,-837],[4292,-847],[4308,-879],[4322,-906],[4322,-932],[4346,-948],[4356,-967],[4335,-1008],[4324,-1047],[4328,-1085],[4355,-1112],[4387,-1115]],6.424,'plaza','#eee1ce');
 route([[4233,-835],[4190,-836],[4143,-859],[4111,-872],[4067,-895],[4038,-905],[4018,-907]],4.373);
 route([[4267,-847],[4301,-835],[4344,-816],[4372,-824],[4410,-808],[4456,-785],[4478,-747],[4496,-701]],4.452);
 route([[4322,-908],[4310,-884],[4332,-846],[4344,-816],[4346,-773],[4332,-761]],5.435);
 route([[4233,-835],[4257,-871],[4262,-908],[4265,-962],[4300,-975],[4340,-972],[4356,-967]],4.278);
 route([[4233,-835],[4253,-850],[4254,-868],[4258,-897],[4233,-916],[4177,-920],[4115,-916],[4111,-872]],4.555);
 route([[4228,-812.73],[4217,-788]],4.38,'street','#c5c7c7',false,.006);
 s.crossRoad=[...p.O(4228,-812.73),...p.O(4217,-788)]
}
function buildings(p){
 const {k,s}=p;
 // Roof groups from the 2021 aggregate registry; no interior is inferred.
 for(let [X,Z,w,d,H]of [[4206,-870,76,26,14.9],[4279,-869,15,46,12.4],[4282,-914,17,32,12.7],[4142,-944,17,29,14.8],[4200,-961,22,15,15.8],[4200,-991,26,15,15.2],[4192,-1025,17,17,16.3],[4209,-1104,24,15,17.9],[4445,-1292,66,46,11.6],[4386,-1315,31,20,11.4],[4386,-1290,31,16,11.4],[4335,-1295,39,21,10.7],[4515,-1284,45,17,18.6],[4566,-1282,37,30,19.6]]){
  const [x,z]=p.O(X,Z);
  const N=Math.max(2,Math.round(H/3.81));
  const t=H/N;
  k.solid(x,H*.5,z,w,H,d,'#e0dccd','wall',5.363);
  s.parkBuildings.push([x,z,w,d,'#b8aa92']);p.keep(X,Z,w+5.32,d+5.33);
  for(let i=0;i<N;i++){
   let y=t*i;
   box(x,y+.113,z,w+.831,.268,d+.813,i===0?'#6b7370':'#e5e5d8','slate',3.78);
   for(let a of [-1,1]){
    let U=z+a*(d*.5+.071);
    box(x,y+t*.535,U,w-1.116,t*.683,.14,'#69898e','screenGlass');
    for(let j=0,m=Math.max(3,Math.round(w/3.837));j<=m;j++){
     let u=x+(w-1.163)*(j/m-.5);
     box(u,y+t*.532,U+a*.134,.266,t*.81,.432,j%3?'#b49472':'#e6e2d5');
     box(u-.87,y+t*.532,U+a*.099,.042,t*.664,.052,'#bfc9c4','fine')
    }
    let V=x+a*(w*.5+.067);
    box(V,y+t*.535,z,.13,t*.681,d-.971,'#67838a','screenGlass');
    for(let j=0,m=Math.max(3,Math.round(d/4.112));j<=m;j++)box(V+a*.126,y+t*.559,z+(d-1.048)*(j/m-.5),.276,t*.88,.424,'#e9dfcb');
    if(i===0)box(x,y+t*.926,z+a*(d*.5+.97),Math.min(14,w*.571),.233,3.012,'#89908a','slate',4.438)
   }
  }
  box(x,H+.061,z,w+1.021,.249,d+1.087,'#aaa897','slate',5.697);
  if(w>28&&X>4300)hip(x,H+.365,z,w,d,3.795,'#637377','roofTin');
  else box(x,H+.606,z,w*.514,1.067,d*.636,'#9facae','wall',3.762)
 }
}
function western(p){
 const {k,s,mark,route,r}=p;
 route([[4038,-905],[4044,-941],[4045,-1019],[4033,-1071],[4042,-1130],[4082,-1176],[4129,-1194],[4160,-1189],[4207,-1147],[4251,-1170],[4286,-1164],[4342,-1199],[4373,-1198],[4404,-1165],[4396,-1134],[4387,-1115]],5.013);
 route([[4045,-1019],[4072,-1039],[4131,-1039],[4172,-1048],[4174,-1096],[4169,-1136],[4207,-1147]],4.161);
 route([[4152,-915],[4169,-954],[4172,-997],[4172,-1048],[4218,-1054],[4274,-1057],[4324,-1047]],4.194);
 route([[4170,-978],[4128,-975],[4074,-977],[4042,-976]],3.987);
 route([[4072,-1039],[4066,-1076],[4076,-1114],[4129,-1117],[4174,-1096]],4.57);
 route([[4265,-962],[4275,-1014],[4274,-1057],[4283,-1091],[4328,-1085]],4.036);
 route([[4174,-1096],[4226,-1084],[4261,-1081],[4283,-1091]],3.73);
 // A low band of garden stone between the building row and the lake.
 rocks(p,4308,-1018,4.125,42,12.42);
 rocks(p,4300,-1032,2.7,13,7.31);
 gazebo(p,4290,-1002,10.176,true);
 route([[4275,-1014],[4289,-1007],[4290,-1002]],3.181);
 mark('东方湿地 · 假山石径',4294.88,-1010.19,1.056,.049,0,29,'北园');
 p.grove(4092,-1138,18.375);
 mark('东方湿地 · 西林荫道',4089,-1115.78,1.536,.061,0,[56,34],'北园');
 p.stand(4323.2,-1034.48,['←  林荫路','湖上栈桥  ↑','广场  ↓']);
 // The shallow beds are clearly separate landscape pools, not replacements
 // for a mapped lake or an artificial shortcut through its collision.
 for(let [X,Z,w,d] of [[4081,-1009,24,42],[4104,-1076,29,39],[4150,-1076,28,39]]){
  let [x,z]=p.O(X,Z);
  plane(x,.043,z,w,d,'#fff','water');
  for(let a of [-1,1]){box(x+a*w*.5,.098,z,.384,.316,d+.342,stone,'slate',2.8);box(x,.097,z+a*d*.5,w,.324,.362,stone,'slate',2.8)}
  k.wall(x,z,w,d,.806);p.keep(X,Z,w+.781,d+.714);
  s.terraces.push([x,z,w,d,false,'#a4c9c3']);
  (s.shallowBeds??=[]).push([X,Z,w*.5,d*.5]);
  for(let i=0;i<26;i++)sedge(x+(r()-.5)*w*.857,z+(r()>.5?1:-1)*(d*.5-1.397-r()*2.43),1.113+r()*.965,2,.043,r()*PI);
  pondEdge(x,z,w,d);
  lotusBatch(k,x,z,w*.438,d*.439,317,.062);
  lotusBatch(k,x-w*.344,z+d*.14,w*.115,d*.273,124,.064)
 }
 route([[4129,-1117],[4128,-1040],[4128,-975]],3.807);
 p.mark('东方湿地 · 荷塘',4128.61,-1064.32,.977,-.058,0,34,'北园');
 exhibit(p,4126.45,-1050.04,2,PI*.5)
}

function waterscreen(p,X,Z){
 const [x,z]=p.O(X,Z);
 const uniforms={t:{value:0}};
 // An original, silent reed-and-moon light pattern on water mist, not a
 // reproduction of a particular film program or event timetable.
 let material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 coord;uniform float t;
   void main(){
    coord=uv;vec3 P=position;P.z+=.24*sin(2.*t+uv.y*16.+uv.x*30.)*uv.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
   }`,
  fragmentShader:`
   uniform float t;varying vec2 coord;
   float noise(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
   void main(){
    vec2 p=coord*2.-1.;float y=coord.y;
    float rim=1.-smoothstep(.65,1.,length(vec2(p.x,y*.99)));
    float stream=noise(vec2(floor(p.x*163.),floor(y*67.+t*16.)));
    float w=.72+.23*sin(331.*p.x+3.*sin(t*.677+y*5.)+y*5.)+.41*stream;
    float a=.34*rim*w*smoothstep(.0,.27,y);
    vec3 col=mix(vec3(.018,.113,.19),vec3(.29,.168,.393),y);
    float luna=length(vec2((p.x-.22)*1.67,(y-.58)));
    col+=vec3(.98,.77,.366)*(1.-smoothstep(.191,.217,luna));
    col+=vec3(.08,.49,.53)*smoothstep(-.17,.51,-y+.268+.078*sin(p.x*6.+t*.59));
    float line=.179+.048*sin(12.*p.x+sin(t*.73))+.067*sin(4.5*p.x-.76*t);
    col+=vec3(.116,.48,.49)*(1.-smoothstep(.0,.029,abs(line-y)));
    for(int i=0;i<5;i++){
     float d=float(i),u=p.x+.366-.083*d-.073*sin(t*.48+d);
     float f=abs(y-(.43+.046*d)+abs(u)*.54-.03*sin(21.*u+t*.81));
     col+=vec3(.84,.93,.99)*(1.-smoothstep(.004,.016,f))*(1.-smoothstep(.046,.081,abs(u)));
    }
    gl_FragColor=vec4(col,a);
    #include <colorspace_fragment>
   }`
 });
 let mesh=new T.Mesh(new T.PlaneGeometry(44.6,14.5,102,14),material);
 mesh.position.set(x,7.239,z);mesh.rotation.y=-1.324;mesh.renderOrder=3;mesh.name='湿地水幕 · 月出';p.root.add(mesh);
 p.k.tick((t,q)=>{uniforms.t.value=t;mesh.visible=sim.night&&sim.season!==3&&Math.hypot(q.x-x,q.z-z)<186})
}
function plaza(p){
 const {k,s,r,route,mark}=p;
 const [x,z]=p.pad(4318,-919,41.5,68.42,.124,'#eaebdf','plaza',true,5.95);
 for(let n=0;n<4;n++){
  ring(x,.131+n*.0006,z,19.518-n*3.61,32.87-n*4.35,19.299-n*3.61,32.684-n*4.35,n%2?'#a2b7a8':'#ab946d','slate',0,TAU,82,3.835)
 }
 // A ribbon of descending seating around the paved fan; the centre is
 // deliberately open to the water and to the eastbound lake walk.
 for(let j of [-1,1])for(let i=0;i<6;i++){
  const a=(.67+i*.227)*j,xx=x+Math.cos(a)*18.366,zz=z+Math.sin(a)*30.412;
  if(j===-1&&i===0||p.band(xx,zz,1.01))continue;
  if(i%2===1)trailLamp(k,xx,zz,4.518);
  else k.seat(xx,zz,PI/2-a,.132)
 }
 for(let i=-2;i<=2;i++){
  let u=x-22.911,v=z+i*9.44;
  if(i===0)continue;
  sail(u,v,PI/2,8.52,4.381,3.612,'#f7f3e9','#acb1a5');
  k.seat(u-.378,v,1.57,.106);k.seat(u-.378,v+2.369,1.57,.106);
  for(let a of [-1,1])k.circle(u-.915,v+3.299*a,.122);
  p.keep(4318-22.911,-919+i*9.44,5.25,8.644)
 }
 // Timber viewing platform; collision is relaxed only under the built deck.
 let [U,V]=p.pad(4342.42,-917.759,22.563,21.57,.288,'#e7c59c','deckTimber');
 s.publicCrossings.push((u,v,R)=>Math.abs(u-U)<11.349-R*.412&&Math.abs(v-V)<10.807-R*.41);
 for(let t of [-1,1]){
  railing(k,U-3.803,V+t*10.697,U+11.036,V+t*10.697,.29,false,1.076,'#734c39');
  k.seat(U+2.228,V+t*8.768,-t>0?0:PI,.288);
  for(let j=0;j<6;j++){
   let x=U-3.76+j*2.94,z=V+t*10.701;
   post(x,z,-.366,1.773,.101,'#75503e','solid',8);post(x,z,1.393,.058,.104,light,'litDecor',8)
  }
 }
 railing(k,U+11.085,V-10.647,U+11.085,V+10.647,.288,false,1.097,'#784d32');
 for(let i=0;i<10;i++)post(U+11.085,V-10.527+i*2.35,-.546,.881,.172,'#785e49','solid',8);
 boardTrim(U+11.085,V-10.527,0,2.35,10,.288,1.097);
 route([[4317.12,-917.7],[4344.67,-917.7]],5.873,'walk','#e9e1cc',false,.08);
 const [A,B]=p.O(4393,-930.145);
 fountain(k,p.root,A,B,46.602,13.98,1.318,.014,true);
 waterscreen(p,4399,-932);
 flock(k,p.root,A+28.991,B-48.647,44.729,53.131,9,2.121);
 lotusBatch(k,A+15,B+57,23,13.86,496,.014,p.wet);
 lotusBatch(k,A-15,B-4,12.829,10.388,146,.014,p.wet);
 p.stand(4313,-923.17,['湖上栈桥  ↑','水幕  →','入口广场  ↓']);
 p.keep(4333,-918,29,27);
 mark('东方湿地 · 滨湖广场',4308.612,-906.635,.966,.097,.124,[35,39],'北园');
 mark('东方湿地 · 喷泉与水幕',4347.302,-917.791,1.295,.091,.288,[25,23],'夜间水幕');
 p.stand(4352.42,-953.67,['←  广场','环湖路  ↑']);
 exhibit(p,4328,-949.28,0,-.65);
 for(let i of [-1,1])for(let j=0;j<6;j++){
  let X=i>0?4357.3+j*3.397:4333.7-j*.691,Z=i>0?-862.4+j*3.724:-931-j*3.432;
  let [u,v]=p.O(X,Z);
  if(!p.band(u,v,2.181)&&!p.wet(u,v))willow(k,u,v,7.551+r()*3.27,4.171)
 }
}
function northLoop(p){
 const {k,s,r,mark,route,board}=p;
 // The dividing line between two surveyed water shapes is NOT dry land.
 // A traversable curved crossing has a real deck, rails and no global wet exemption.
 board([[4387,-1115],[4396,-1101],[4429,-1089],[4466,-1077],[4495,-1067],[4510,-1076],[4526,-1096],[4542,-1098]],5.757,.317);
 route([[4542,-1098],[4539,-1129],[4550,-1155],[4587,-1184],[4614,-1190],[4635,-1204]],4.311);
 route([[4542,-1098],[4556,-1068],[4556,-1041],[4553,-1025],[4552,-1015]],4.349);
 route([[4542,-1098],[4568,-1125],[4608,-1164],[4635,-1204]],3.755);
 board([[4635,-1204],[4649,-1200],[4668,-1209],[4682,-1216]],4.641,.279);
 route([[4682,-1216],[4710,-1217],[4738,-1239],[4748,-1302],[4723,-1331],[4691,-1334],[4659,-1336],[4633,-1320],[4631,-1284]],4.941);
 route([[4633,-1320],[4598,-1317],[4556,-1323],[4509,-1327],[4475,-1333],[4412,-1333],[4352,-1330],[4312,-1315],[4274,-1297],[4247,-1302],[4195,-1327],[4157,-1334],[4123,-1324],[4090,-1305],[4075,-1283],[4043,-1258],[4033,-1231],[4037,-1197],[4082,-1176]],5.427);
 route([[4038,-1249],[4024,-1251],[4020,-1256]],3.761);
 route([[4542,-1098],[4550,-1068],[4547,-1041],[4544,-1022],[4552,-1015]],3.976);
 board([[4552,-1015],[4558,-993],[4564,-971],[4557,-949]],4.72,.264);
 route([[4557,-949],[4524,-950],[4502,-933],[4493,-909],[4498,-884],[4480,-854],[4475,-819],[4466,-797],[4456,-785]],5.163);
 route([[4557,-949],[4523,-915],[4505,-878],[4512,-852],[4501,-808],[4490,-780],[4481,-743]],3.576);
 route([[4481,-743],[4461,-783],[4426,-793],[4405,-775],[4407,-735],[4416,-717]],4.25);
 route([[4346,-773],[4375,-785],[4405,-775]],4.475);
 // Shore surface at the south tips of the two lake lobes.
 route([[4322,-906],[4335,-884],[4354,-856],[4372,-824]],4.236);
 route([[4387,-1115],[4371,-1118],[4358,-1115],[4349,-1112]],4.151);
 gazebo(p,4366,-1159,12.254,true);
 route([[4366,-1159],[4366,-1151],[4380,-1147],[4397,-1152],[4404,-1165]],3.563);
 p.route([[4366,-1159],[4366,-1167],[4353,-1172],[4327,-1168],[4286,-1164]],3.621);
 mark('东方湿地 · 湖上栈桥',4438.27,-1085.512,1.859,.034,.317,[13,12],'北园');
 mark('东方湿地 · 北湖西湾',4135.672,-1205.241,.085,.014,0,38,'北园');
 mark('东方湿地 · 林间水亭',4366.58,-1159.217,.612,.06,.181,16,'北园');
 mark('东方湿地 · 东汊木桥',4653.64,-1201.142,1.149,.014,.279,14,'东汊');
 mark('东方湿地 · 北堤',4202.457,-1322.59,-2.69,.019,0,34,'北园');
 mark('东方湿地 · 观鸟湾',4492.166,-914.738,-1.297,.04,0,32,'东岸');
 mark('东方湿地 · 苇岸栈桥',4558.08,-992.33,-2.834,.026,.264,18,'东岸');
 p.stand(4384.97,-1110.31,['栈桥  →','←  西湾','广场  ↓'],PI*.984);
 p.stand(4551,-1095.44,['北堤  ↑','←  栈桥','东岸  ↓'],PI);
 p.stand(4108,-1184.16,['←  北堤','水亭  →']);
 exhibit(p,4127.11,-1189.68,1,PI);
 p.benches(4163.61,-1183.44,PI);p.benches(4099,-1191.53,PI);p.benches(4523.48,-944,PI*.643);
 const [X,Z]=p.O(4196,-1238);
 flock(k,p.root,X,Z,81,21,6,2.839);
 const [m,n]=p.O(4161,-1227);
 lotusBatch(k,m,n,46.2,12.65,420,.013,p.wet);
 for(let [A,B,L] of [[4091,-1190,13],[4302,-1250,15],[4550,-1167,9],[4434,-1267,13],[4507,-1052,12],[4500,-885,11],[4457,-847,16],[4398,-1087,15],[4345,-992,21]]){
  let [x,z]=p.O(A,B);lotusBatch(k,x,z,L*1.913,L,207,.017,p.wet)
 }
 for(let [X,Z] of [[4102,-1192],[4124,-1209],[4150,-1209],[4178,-1191],[4203,-1168],[4219,-1328],[4264,-1180],[4347,-1209],[4380,-1174],[4435,-812],[4501,-965],[4537,-965],[4487,-842],[4507,-1115],[4644,-1180],[4666,-1244]]){
  let [x,z]=p.O(X,Z);if(p.allowed(x,z,2.08))willow(k,x,z,8.268+r()*2.751,4.13)
 }
}

function orchard(p){
 const {s,k,r}=p;
 const fruit=[],flowers=[];
 for(let [X,Z,I,J] of [[4274,-511,9,10],[4214,-672,6,6],[4099,-639,9,4],[4298,-655,7,4],[4191,-487,2,8]]){
  const [A,B]=p.O(X,Z);s.groves.push([A,B,Math.min(I,J)*3.253]);
  for(let i=0;i<I;i++)for(let j=0;j<J;j++){
   const u=X+(i-I*.5)*7.712+(r()-.5)*1.52,v=Z+(j-J*.5)*7.093+(r()-.5)*1.184;
   const [x,z]=p.O(u,v);
   if(!p.allowed(x,z,2.341))continue;
   p.keep(u,v,5.21);let H=3.51+r()*1.521,phase=r()*TAU;
   beam([x,-.136,z],[x+.163,H*.594,z],.156,.071,'#87654f','bark',7);
   post(x,z,.034,.883,.137,'#d8d9c8','fine',7);k.circle(x,z,.152);
   for(let t=0;t<4;t++){
    let a=phase+t*PI/2,X=x+Math.sin(a)*1.4,Z=z+Math.cos(a)*1.4;
    beam([x+.061,H*.285,z],[X,H*.677,Z],.084,.026,'#704734','bark',6);
    face(X,H*.756,Z,4.066,H*.613,'#ecf1d1','urbanLeaf',a);
    face(X,H*.756,Z,3.986,H*.68,'#e1f0c6','leaf2',a+1.286);
    for(let j=0;j<6;j++){
     let U=X+(r()-.5)*1.847,V=Z+(r()-.5)*1.819,Y=H*(.488+r()*.271);
     (j%2?fruit:flowers).push([U,Y,V,.047+r()*.042])
    }
   }
   plane(x,.056,z,7.92,7.54,'#fff','lowAO');orchardFloor(x,z,phase);
   (s.weatherTrees??=[]).push([u,v,3.83])
  }
 }
 const repr=(points,spring)=>{
  const geo=new T.IcosahedronGeometry(1,0),m=new T.MeshLambertMaterial();
  const group=new T.InstancedMesh(geo,m,points.length),o=new T.Object3D();
  for(let [j,[x,y,z,R]]of points.entries()){
   o.position.set(x,y,z);o.scale.set(R*1.266,R*(spring?.731:1.302),R);o.rotation.y=r()*TAU;o.updateMatrix();
   group.setMatrixAt(j,o.matrix);group.setColorAt(j,new T.Color((spring?['#ffe4db','#ffd8e4','#fdebd1']:['#edaf55','#e67743','#db7940'])[j%3]))
  }
  group.name=spring?'果林 · 花':'果林 · 果';p.root.add(group);
  k.tick((time,q)=>{group.visible=Math.abs(q.z-237)<284&&sim.season===(spring?0:2)})
 };repr(fruit,false);repr(flowers,true)
}
function south(p){
 const {k,r,route,mark,s,board}=p;
 const [x,z]=p.pad(4215,-775.93,21.747,20.951,.115,'#e3decc','walk',true);
 k.solid(x-6.41,.922,z,5.323,1.887,.543,dark,'slate',2.31);
 box(x-6.41,1.95,z,5.64,.157,.721,'#917859','deckTimber',1.3);
 for(let a of [0,PI]){sign('东 方 湿 地',x-6.41,1.361,z+Math.cos(a)*.29,4.541,.464,a,{fg:'#ffe7ae',font:kai});sign('南 园',x-6.41,.757,z+Math.cos(a)*.29,2.212,.592,a,{fg:'#fff7de',font:kai})}
 p.stand(4220.36,-772.49,['南园湖  →','果林  ↑','北园  ↓'],PI);
 route([[4217,-788],[4216,-775],[4219,-759],[4241,-756],[4249,-740],[4267,-718],[4296,-700],[4320,-688],[4333,-665],[4311,-640],[4268,-632],[4226,-616],[4198,-620],[4183,-631]],4.751);
 route([[4216,-775],[4191,-777],[4178,-795],[4155,-813],[4128,-816],[4104,-796],[4077,-791],[4043,-791],[4021,-771],[4021,-727],[4026,-694],[4067,-672],[4117,-660],[4164,-647],[4183,-631]],4.524);
 route([[4216,-775],[4246,-768],[4289,-743],[4330,-724],[4352,-709],[4396,-698],[4436,-679],[4477,-661]],3.841);
 route([[4249,-740],[4241,-703],[4229,-685],[4204,-657],[4183,-631]],4.318);
 route([[4165,-647],[4171,-640],[4183,-631]],3.576);
 route([[4330,-724],[4320,-688]],3.77);
 route([[4290,-743],[4267,-718]],3.86);
 // Cross the narrow water with wood decks. The rest of each lake remains solid.
 board([[4247,-739],[4226,-719],[4202,-694],[4181,-669],[4165,-647]],4.085,.234);
 p.arc(4218,-582,54.04,4.877,1.13,true);
 route([[4183,-631],[4211,-620],[4218,-609]],4.235);
 route([[4218,-555.02],[4214,-515],[4211,-482],[4219,-444],[4220,-415]],4.471);
 route([[4218,-551.67],[4249,-551],[4289,-531],[4307,-490],[4316,-453],[4315,-417]],4.983);
 route([[4218,-551.67],[4208,-554],[4189,-567],[4142,-566],[4105,-562],[4072,-539],[4064,-510],[4072,-486],[4080,-489]],3.82);
 route([[4214,-515],[4233,-492],[4260,-482],[4307,-490]],3.421);
 route([[4260,-482],[4276,-469],[4265,-439],[4220,-431]],3.72);
 route([[4142,-566],[4108,-552],[4079,-526],[4071,-503],[4080,-489]],3.416);
 p.arc(4046,-500,33.48,3.356,.482,false);route([[4025.72,-500],[4029.34,-500]],3.22);
 route([[4025.72,-500],[4027,-549],[4028,-580],[4042,-624],[4063,-643],[4117,-660]],3.418);
 route([[4062.67,-500],[4071,-502],[4080,-489]],3.521);
 board([[4041.4,-620],[4057,-610],[4081,-595],[4093,-577],[4105,-562]],3.764,.241);
 route([[4028,-580],[4022,-597],[4041.4,-620]],3.644);
 route([[4025.72,-500],[4022,-467],[4023,-436],[4066,-428],[4130,-428],[4186,-452],[4211,-482]],4.32);
 p.grove(4120,-487,16.23);gazebo(p,4236,-456,9.58,true);
 p.route([[4236,-456],[4236,-464],[4247,-468],[4260,-482]],3.847);
 const [U,V]=p.pad(4142.711,-669.341,20.421,14.465,.269,'#f0cda9','deckTimber');
 s.publicCrossings.push((u,v,R)=>Math.abs(u-U)<10.262-R*.256&&Math.abs(v-V)<7.231-R*.261);
 for(let a of [-1,1])railing(k,U+10.042*a,V-7.135,U+10.042*a,V+5.419,.268,false,1.01,'#77513e');
 railing(k,U-10.049,V-7.112,U+10.049,V-7.112,.268,false,.991,'#81573f');
 boardTrim(U-10.049,V-7.112,2.512,0,9,.268,.991);
 route([[4142.711,-648.051],[4142.711,-670.32]],4.332);
 p.stand(4187.21,-624.33,['北园  ↑','←  荷岸','南园果林  →']);
 exhibit(p,4146.34,-657.38,2,PI/2);exhibit(p,4237.86,-478.415,3,PI);
 p.benches(4149.172,-667.627,PI,.271);
 p.benches(4278,-453.2,PI*.82);
 let [a,b]=p.O(4139,-718);
 lotusBatch(k,a-40,b+17.6,46,18.43,517,.018,p.wet);
 lotusBatch(k,a+15,b+33,22,13.438,256,.016,p.wet);
 flock(k,p.root,a-24,b-4,48,17.89,5,1.918);
 [a,b]=p.O(4104,-583);
 lotusBatch(k,a,b,30,8.53,136,.018,p.wet);
 for(let [X,Z]of [[4049,-688],[4116,-670],[4157,-650],[4179,-672],[4211,-633],[4219,-617],[4260,-562],[4184,-477],[4184,-466],[4072,-439],[4040,-452],[4026,-522],[4116,-607],[4206,-608]]){
  const [u,v]=p.O(X,Z);
  if(!p.band(u,v,1.429)&&!p.wet(u,v))willow(k,u,v,8.147+r()*2.058,4.612)
 }
 mark('东方湿地 · 南园入口',4215.91,-779.875,-2.237,.026,.115,[24,25],'南园');
 mark('东方湿地 · 南园湖',4142.73,-669.39,-.356,.01,.269,[25,24],'岸线示意');
 mark('东方湿地 · 南园浅滩',4190.673,-680.529,-1.465,.007,.234,14,'南园');
 mark('东方湿地 · 果林',4260.38,-481.872,1.014,.098,0,54,'南园');
 mark('东方湿地 · 溪上拱桥',4218,-588.571,.084,.027,1.265,18,'南园');
 mark('东方湿地 · 飞达路口',4220,-421.14,-.025,.044,0,21,'南园');
 mark('东方湿地 · 水湾慢行道',4060.622,-606.707,2.244,.026,.241,22,'南园');
 orchard(p)
}
export function buildWetland(k,root){
 const p=park(k,root);icons();arrival(p);buildings(p);plaza(p);western(p);northLoop(p);south(p);p.finish()
}
