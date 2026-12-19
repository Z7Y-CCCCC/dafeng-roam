// Original sightseeing shuttle interior. Coordinates are relative to the
// passenger's eye on the first row. All windows are open to the live city.
import {scene,sim,mats,canvas,material,box,beam,quad,face,chunkGroup,shade,post,oval} from './gfx.js';
import {PI,TAU,clamp} from './layout.js';
import {F,nightPaint} from './urbanPaint.js';
import {busLineById} from './busRoutes.js';
let cabin,screen,displayKey='',visor;
// Local passenger pose: x/z are metres in the fixed bus cabin, y is standing eye lift.
const BUS_SEATS=[[-.72,-.15],[-.72,.62],[-.72,1.39],[-.72,2.16],[-.72,5.35],[.02,5.35]];
export const busSeatList=BUS_SEATS;
export function busCabinToggle(q,hook){
 if(!q?.busCabin)return false;
 const b=q.busCabin;
 if(b.seated){b.seated=false;b.seatId=-1;b.y=.24;hook?.toast('已起身 · WASD 车厢内走动 · Q 坐下',1300)}
 else {
  let best=0,bd=Infinity;BUS_SEATS.forEach((s,i)=>{const d=(s[0]-b.x)**2+(s[1]-b.z)**2;if(d<bd){bd=d;best=i}});
  b.x=BUS_SEATS[best][0];b.z=BUS_SEATS[best][1];b.seatId=best;b.seated=true;b.y=0;b.bob=0;
  hook?.toast('已就座 · 按 Q 起身或 WASD 走动',1500)
 }
 return true
}
export function busSeatCycle(q,hook){
 if(!q?.busCabin)return false;const b=q.busCabin,i=(b.seatId+1+BUS_SEATS.length)%BUS_SEATS.length,s=BUS_SEATS[i];
 b.x=s[0];b.z=s[1];b.y=0;b.seated=true;b.seatId=i;b.bob=0;hook?.toast('已切换观景座 · E 再换位',900);return true
}
const ivory='#dbdacf',frame='#283a40',coal='#18272d',warm='#d4cbb1',yellow='#efaf35',teal='#227877',cobalt='#22678f',steel='#9baeb3';
const B=(x,y,z,w,h,d,c,m='cockpit')=>{
 box(x,y,z,w,h,d,c,m);
 if(y-h/2<=.09&&y>-.52){
  const p=x-w*.5,q=x+w*.5,k=y-h*.5,a=z-d*.5,b=z+d*.5;
  quad([[p,k,a],[q,k,a],[q,k,b],[p,k,b]],shade(c,.76),m)
 }
};
const rod=(a,b,r=.018,c=yellow,m='cockpitMetal')=>beam(a,b,r,r,c,m,11);
const route='幸福西大街   •   金丰大街   •   人民路   •   荷兰花海';
function makeArt(){
 const led=canvas(1152,186,()=>{});screen=led.getContext('2d');
 material('coachLED',led,{wrap:false,flat:true,shadow:false});
 const mat=material('coachCard',canvas(1200,228,(g,w,h)=>{
  g.fillStyle='#fcf7ea';g.fillRect(0,0,w,h);g.fillStyle='#127774';g.fillRect(0,0,w,42);
  g.textAlign='left';g.fillStyle='#fff7e6';g.font='600 25px '+F;g.fillText('大 丰 观 光   /   自 由 漫 游',30,31);
  g.font='bold 20px Arial';g.fillText('DAFENG   ·   CITY TOUR',913,29);
  g.strokeStyle='#127774';g.lineWidth=7;g.beginPath();g.moveTo(81,110);g.lineTo(1114,110);g.stroke();
  const names=['丰中','三中','二小','大润发','恒达世纪新城','美庐城','银杏湖','吾悦广场','荷兰花海'];
  for(let j=0;j<names.length;j++){
   let x=81+1033*j/(names.length-1);g.fillStyle=j===names.length-1?'#f5b253':'#f5f9f2';g.beginPath();g.arc(x,110,10,0,TAU);g.stroke();g.fill();
   g.fillStyle='#23484b';g.textAlign='center';g.font='600 25px '+F;g.fillText(names[j],x,j%2?158:87,127)
  }
  g.font='20px '+F;g.fillStyle='#52716f';g.fillText('游览地点示意   ·   可自由选择目的地',600,207)
 }),{shadow:false,wrap:false});nightPaint(mat,.8);
 const sticker=material('coachSticker',canvas(704,114,(g,w,h)=>{
  g.fillStyle='#056c68';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 48px '+F;g.textAlign='center';g.fillText('站 稳 扶 好    ·    文 明 乘 车',352,74,650)
 }),{shadow:false,wrap:false});nightPaint(sticker,.6);
 const floor=canvas(256,256,(g,w,h)=>{g.fillStyle='#35464a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=9)for(let x=0;x<w;x+=9){g.fillStyle=(x+y)%18?'#5b6d6b':'#182a2f';g.fillRect(x,y,2,2)}});
 material('coachFloor',floor,{shadow:false});
 const pad=material('coachSeat',canvas(256,256,(g,w,h)=>{
  g.fillStyle='#155781';g.fillRect(0,0,w,h);
  for(let j=0;j<13;j++)for(let i=-1;i<12;i++){
   g.strokeStyle=['#40849c','#517fa4','#418598','#b49861'][Math.abs(i*3+j*5)%4];g.lineWidth=3.27;g.beginPath();
   let x=i*23+(j%2?13:0),y=j*22;g.moveTo(x,y);g.lineTo(x+6,y+5);g.lineTo(x+12,y);g.stroke()
  }
 }),{shadow:false});nightPaint(pad,.21);
 material('coachShade',null,{transparent:true,depthWrite:false,opacity:.32,shadow:false,flat:true});
}
function ovoid(x,y,z,w,h,d,c){
 const k=12;
 const P=(a,b)=>[x+w*Math.cos(a)*Math.cos(b),y+h*Math.sin(b),z+d*Math.sin(a)*Math.cos(b)];
 for(let j=0;j<7;j++)for(let i=0;i<k;i++){
  const a=i*TAU/k,A=(i+1)*TAU/k,b=(j/7-.5)*PI,v=((j+1)/7-.5)*PI;
  quad([P(a,b),P(a,v),P(A,v),P(A,b)],c,'cockpit')
 }
}
function loop(x,y,z){
 rod([x,y,z],[x,y-.114,z],.012,frame);B(x,y-.133,z,.056,.048,.039,frame);
 const p=[[0,-.146],[-.064,-.238],[-.057,-.264],[.057,-.264],[.064,-.238],[0,-.146]];
 for(let i=1;i<p.length;i++)rod([x+p[i-1][0],y+p[i-1][1],z],[x+p[i][0],y+p[i][1],z],.0118,'#ed9143')
}
function seat(x,z,priority){
 const col=priority?'#e3923c':cobalt;
 B(x,-.948,z,.38,.47,.25,steel);
 B(x,-.68,z,.427,.124,.439,col);
 B(x,-.467,z+.172,.431,.565,.116,col);
 B(x,-.485,z+.237,.36,.438,.018,priority?'#ecae58':'#eeeeee',priority?'cockpit':'coachSeat');
 for(let a of [-1,1])rod([x+a*.139,-.23,z+.17],[x+a*.144,-.094,z+.181],.017,steel);
 rod([x-.144,-.098,z+.181],[x+.144,-.098,z+.181],.0187,steel)
}
function cabinGeometry(){
 // Dark window seals, wall panels, a pair of entry doors, the step well.
 B(-.743,-1.214,1.824,2.489,.098,7.956,'#537474');
 B(-.743,.977,1.824,2.489,.116,7.956,ivory);
 for(let s of [-1,1]){
  const x=s===1?.464:-1.946,H=s===1?-.273:-.318;
  B(x,.843,1.852,.084,.32,7.928,ivory);
  B(x,.662,1.852,.089,.044,7.928,frame);
  B(x,-.755,2.504,.074,.866,6.518,ivory);
  B(x,H,2.502,.107,.063,6.514,frame);
  if(s<0){B(x,-.876,-1.416,.057,.751,1.503,steel);B(x,-.489,-1.402,.071,.067,1.503,frame)}
  for(let z of [-2.07,-.741,.785,2.403,4.034,5.674]){
   const y=z<-.7?-.189:.174;
   B(x,y,z,.086,z<-.7?1.928:1.046,.083,coal);
   B(x-s*.025,y,z,.068,z<-.7?1.916:1.025,.048,warm);
   if(z>-.5)rod([x-s*.083,-.302,z],[x-s*.083,.681,z],.016)
  }
  B(x,.535,2.479,.034,.031,6.42,frame);
  B(x,.581,2.479,.018,.114,6.42,'#2f646a','coachShade');
  rod([x-s*.064,-.219,-.722],[x-s*.064,-.219,5.721],.02,steel);
  B(x-s*.235,.859,1.84,.447,.114,7.794,'#b8c4c2');
  B(x-s*.379,.794,1.84,.083,.019,7.751,'#f8fff3','litDecor');
  for(let z=-1.84;z<5.6;z+=.71)B(x-s*.18,.788,z,.096,.021,.504,'#536870')
 }
 // Front glass is left unobstructed, with just a sun strip to cut the sky.
 B(-.733,.824,-2.09,2.421,.361,.128,ivory);
 B(-.733,.623,-2.079,2.432,.079,.12,coal);
 B(-.733,.578,-2.064,2.314,.076,.026,'#35556b','coachShade');
 B(-.733,-.892,-2.08,2.433,.749,.193,frame);
 B(-.742,-.508,-2.026,2.401,.06,.22,coal);
 B(-.745,-.44,-2.111,2.398,.048,.047,frame);
 for(let s of [-1,1]){
  B(-.739+s*1.16,-.029,-2.068,.127,1.451,.121,frame);
  rod([-.73+s*.283,-.503,-2.032],[-.73+s*.654,-.426,-2.067],.009,coal);
  rod([-.73+s*.16,-.436,-2.05],[-.73+s*.992,-.427,-2.059],.011,coal)
 }
 B(.438,-.598,-1.394,.047,.11,1.289,frame);B(.439,-1.039,-1.394,.061,.215,1.285,frame);
 for(let z of [-1.409,-1.37,-.812,-1.988])B(.446,-.197,z,.066,1.924,.028,coal);
 for(let z of [-1.681,-1.099]){
  B(.434,.111,z,.026,.076,.551,'#dfb341');
  B(.432,-.966,z,.041,.05,.568,yellow)
 }
 B(.203,-1.145,-1.4,.467,.072,1.336,'#929e9d');B(-.028,-1.094,-1.398,.04,.015,1.277,yellow);
 rod([.292,-1.142,-.757],[.292,.85,-.757],.022);
 rod([.292,-.285,-.757],[-.231,-.285,-.757],.021);
 rod([-.231,-1.179,-.757],[-.231,-.283,-.757],.022);
 B(.031,-.742,-.763,.482,.729,.042,'#bac9c7');
 B(.035,-.488,-.729,.419,.144,.025,teal);face(.035,-.487,-.712,.406,.075,'#fff','coachSticker');
 // Enclosed driver's cab. An anonymous, simplified driver is seen from behind.
 B(-1.421,-.734,-1.779,.952,.571,.471,gunMetal);
 B(-1.389,-.454,-1.737,.971,.062,.445,coal);
 B(-1.393,-.863,-1.093,.48,.616,.444,frame);
 ovoid(-1.405,-.291,-1.085,.254,.374,.165,'#678da4');
 ovoid(-1.403,.107,-1.131,.124,.167,.115,'#ba8968');
 ovoid(-1.405,.17,-1.118,.128,.13,.124,'#2e2925');
 for(let s of [-1,1]){
  rod([-1.406+s*.193,-.165,-1.122],[-1.406+s*.257,-.359,-1.335],.061,'#6e98ab');
  rod([-1.406+s*.257,-.359,-1.335],[-1.406+s*.153,-.316,-1.551],.045,'#be8d6b')
 }
 B(-1.403,-.49,-.895,.504,.79,.123,frame);B(-1.403,-.092,-.895,.279,.18,.124,coal);
 B(-1.388,-.839,-.632,1.048,.686,.053,ivory);
 B(-1.388,.064,-.635,1.008,1.105,.027,'#7ba3b4','coachShade');
 B(-1.383,.55,-.637,1.087,.17,.049,ivory);
 face(-1.393,.552,-.603,.967,.162,'#fff','coachCard');
 B(-.896,.014,-1.355,.029,1.135,1.455,'#5f9ba4','coachShade');
 for(let x of [-1.921,-.886])rod([x,-1.184,-.611],[x,.864,-.611],.025,steel);
 rod([-.89,-.461,-.617],[-.89,-.461,-1.933],.019,frame);
 B(-.79,-.785,-1.601,.204,.763,.284,steel);
 B(-.79,-.328,-1.598,.271,.193,.243,teal);
 B(-.784,-.317,-1.466,.227,.138,.032,coal);
 B(-.784,-.312,-1.444,.143,.098,.032,'#71959d','litDecor');
 // Above the front door is a real-time destination display, not part of the HUD.
 B(-.516,.718,-1.968,1.413,.255,.163,coal);
 face(-.517,.719,-1.88,1.356,.223,'#fff','coachLED');
 for(let x of [-.609,-.92]){
  rod([x,.787,-.76],[x,.787,5.588],.019);
  for(let j=0;j<12;j++)loop(x,.792,-.507+.49*j)
 }
 for(let z of [-.632,.828,2.995,5.021]){
  for(let x of [-.566,-.924])rod([x,-1.175,z],[x,.898,z],.0185)
 }
 for(let i=0;i<7;i++){
  const z=.292+i*.771;
  for(let x of [-1.665,-1.196,-.265,.182])if(i>0||x<-.544)seat(x,z,i===0&&x<-.55)
 }
 B(-.745,-.127,5.751,2.461,2.018,.114,ivory);
 // New-energy bus floor, safety markings and realistic service hardware.
 quad([[-1.93,-1.272,-1.98],[.44,-1.272,-1.98],[.44,-1.272,5.76],[-1.93,-1.272,5.76]],'#35464a','coachFloor');
 B(-.97,-1.255,1.95,.07,.018,7.3,yellow,'litDecor');
 B(.30,-1.245,-1.52,.55,.12,.62,steel);B(.30,-1.19,-1.88,.55,.045,.055,yellow);
 B(.31,-1.18,2.22,.08,.06,1.08,yellow);B(.31,-1.12,2.22,.06,.12,.98,'#4e5d5e');
 // Double glass middle door with yellow anti-pinch edges and open standing bay.
 for(let x of [-.02,.34]){B(x,-.35,2.66,.035,1.37,.08,frame);B(x,-.35,2.66,.018,1.18,.025,'#b9d7d1','coachShade');B(x,-1.01,2.66,.045,.055,.12,yellow)}
 B(.16,.34,2.66,.78,.05,.08,frame);B(.16,-1.05,2.66,.78,.045,.08,yellow);
 // Driver controls: tilted wheel, illuminated instrument panel, fare box and validator.
 rod([-.92,-.68,-1.33],[-.92,-.38,-1.42],.025,steel);oval(-.92,-.36,-1.48,.24,.055,frame);B(-.92,-.48,-1.51,.4,.12,.08,'#23383d');face(-.92,-.47,-1.465,.32,.07,'#70f0c8','litDecor');
 B(-.45,-.73,-1.47,.31,.45,.29,steel);B(-.45,-.51,-1.31,.26,.15,.05,'#163038');face(-.45,-.50,-1.278,.22,.09,'#8af5d0','litDecor');
 B(.06,-.79,-1.42,.25,.65,.3,steel);B(.06,-.43,-1.26,.21,.12,.04,'#102f31');face(.06,-.42,-1.23,.17,.07,'#41e7cf','litDecor');
 B(-.76,.72,-1.71,.82,.08,.08,warm);B(-.76,.64,-1.69,.82,.05,.05,frame);
 // Safety facilities, ceiling lighting, vents, skylight and gently swinging handles.
 B(-1.02,-.22,-.58,.12,.58,.12,'#d94b3b');B(-1.02,-.18,-.50,.16,.08,.03,'#ffdf83','litDecor');
 for(let z of [-.74,1.48,3.72]){B(.39,.18,z,.045,.18,.04,'#d84a42');B(.39,.18,z,.065,.05,.03,'#ffd875','litDecor')}
 for(let x of [-1.52,-1.05,-.58,-.11,.36]){B(x,.91,1.85,.23,.035,.12,'#d8f5ea','litDecor');B(x,.885,1.85,.12,.025,.16,'#243a3f')}
 for(let z of [-.3,1.05,2.4,3.75,5.1])B(-1.62,.89,z,.3,.025,.13,'#b6cbc3');
 B(-.73,.92,4.42,.72,.03,.85,frame);B(-.73,.94,4.42,.58,.018,.69,'#a9d8d0','coachShade');
 for(let z of [-.25,1.1,2.45,3.8,5.15]){rod([.08,.78,z],[.08,.23,z],.012,'#e5a548');loop(.08,.78,z)}
 // Elevated five-seat rear bench and rear observation window frame.
 for(let x of [-1.55,-1.08,-.61,-.14,.33]){B(x,-.80,5.35,.40,.18,.48,steel);B(x,-.55,5.45,.39,.56,.12,cobalt);B(x,-.26,5.37,.38,.10,.12,'#e3923c');}
 B(-.73,.12,5.72,2.42,1.72,.09,ivory);B(-.73,.25,5.66,2.12,1.30,.03,'#8fc6c6','coachShade');
}
const gunMetal='#415463';
function drawLED(q){
 const line=q.busLine?busLineById(q.busLine.id):null;
 const dwell=q.busDwell>0?Math.ceil(q.busDwell):0;
 const stopPos=line?`${(q.busLine.index||0)+1}/${line.stops.length}站`:'';
 const label=(dwell?'本站 · ':line?'开往 · ':'')+(q.dest?.name||'大丰漫游'),near=q.remaining<170&&q.nav;
 const sub=dwell?`停靠 ${dwell}s`:q.busPause?'暂停观景':near?'即将到达':line?(line.short||line.name.split('·')[0].trim()):q.nav?'观光专车':'车窗留影';
 const distVal=q.nav?(q.remaining>999?(q.remaining/1000).toFixed(1)+' km':Math.max(0,Math.round(q.remaining/10)*10)+' m'):'';
 const val=dwell?(stopPos||'Y 发车'):stopPos?(stopPos+' '+distVal).trim():distVal;
 const accent=line?.color||'#127774';
 const key=label+sub+val+accent;if(key===displayKey)return;displayKey=key;
 const g=screen;g.fillStyle='#0a181b';g.fillRect(0,0,1152,186);
 g.fillStyle=accent;g.fillRect(0,0,1152,14);
 g.textBaseline='middle';g.textAlign='left';
 g.fillStyle=dwell?'#7cf2c8':'#ffbd5e';g.font='bold 58px '+F;g.fillText(sub,30,100,286);
 g.strokeStyle='#b3975d';g.lineWidth=2;g.beginPath();g.moveTo(323,36);g.lineTo(323,156);g.stroke();
 g.textAlign='center';g.font='bold 68px '+F;g.fillStyle='#ffc566';g.fillText(label,618,100,520);
 g.textAlign='right';g.font='bold 46px '+F;g.fillStyle='#c6ebb3';g.fillText(val,1116,102,240);
 for(let j=14;j<186;j+=5){g.fillStyle='#09191830';g.fillRect(0,j,1152,1.21)}
 mats.coachLED.map.needsUpdate=true
}
export function hideBus(){if(cabin)cabin.visible=false}
import {roadPitch} from './defengGrade.js';
export function busFrame(q,cam,time){
 if(!cabin){makeArt();cabin=chunkGroup(cabinGeometry,false);cabin.name='观光公交 · 第一排';scene.add(cabin)}
 const f=clamp(Math.abs(q.speed)*.11,0,1);
 const a=q.busAnchor||{x:cam.position.x,y:cam.position.y,z:cam.position.z};
 cabin.visible=true;cabin.position.set(a.x,a.y??cam.position.y,a.z);cabin.position.y+=f*Math.sin(time*8.32)*.002;
 cabin.rotation.set(roadPitch(a.x,a.z,q.heading),-q.heading,-q.steer*f*.009,'YXZ');drawLED(q)
}
