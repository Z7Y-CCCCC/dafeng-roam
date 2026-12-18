// Street-facing evidence: research/civic/east/retail{Jf,Xf}Gate-4.jpg,
// retailJfSouth, retailJfNorth, retailXfWest, retailXfEast. Fit the visible
// facades to the existing walkable yards, never infer a private interior.
import {T,plane,box,post,beam,quad,face,strip,ring,oval,PI,TAU,mats,canvas,grain,seeded,material,nightPaint,atlas,labelFace,sign,F} from './siteKit.js';
import {parked,bikeRow} from './streetLife.js';
const white='#f5f4ef',light='#e5e5de',grey='#858988',pink='#e9bfc0',steel='#68737a',ink='#2d3437',silver='#bdc6c6',blue='#2d5797';
function paint(){
 if(mats.dfSchoolStone)return;
 const r=seeded(317);
 nightPaint(material('dfSchoolStone',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#9d998f';g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++)for(let j=0;j<11;j++){
   const X=i*512/9,Y=j*512/11;
   g.fillStyle=['#e3dfd3','#e1dbcf','#e5dfd4','#ded8cc','#e4ddd0'][~~(r()*5)];
   g.fillRect(X+.69,Y+.69,56.2,45.8);
   g.fillStyle='#fff8e969';g.fillRect(X+1,Y+1,55,.83)
  }
  grain(g,w,h,7,r)
 })),.16);
 nightPaint(atlas('schoolFenceNotes',[2,2,512,230],['读书节','美术园地','校园风采','春天的校园'],(g,w,h,t,i)=>{
  const col=['#488579','#b47441','#48789e','#55853e'][i];
  g.fillStyle=['#d8ece5','#f8ebcd','#d9e6f4','#eafdde'][i];g.fillRect(0,0,w,h);
  g.fillStyle=col;g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);
  g.font='bold 34px KaiTi,'+F;g.fillText(t,w/2,38);
  for(let n=0;n<3;n++){
   const x=16+n*164;g.fillStyle='#fffaf1';g.fillRect(x,65,151,129);
   g.fillStyle=['#c0ddd7','#efd7c8','#c7dae6'][(n+i)%3];g.fillRect(x+5,70,141,83);
   g.fillStyle=col;g.beginPath();g.moveTo(x+6,151);g.lineTo(x+48,90);g.lineTo(x+78,131);g.lineTo(x+112,98);g.lineTo(x+146,151);g.fill();
   g.fillStyle='#e5b255';g.beginPath();g.arc(x+80,94,13,0,TAU);g.fill();
   g.fillStyle='#736757';g.fillRect(x+17,166,112,3);g.fillRect(x+27,177,87,2.3)
  }grain(g,w,h,7,r)
 }),.32)
}
function gable(x,z,y,w,d,h,roof,wall,window=false){
 const half=w*.5;
 for(let s of [-1,1]){
  const Z=z+s*d*.5;
  quad([[x-half,y,Z],[x+half,y,Z],[x,y+h,Z]],wall,'two');
  if(window&&s>0){
   const r=half*.36,b=y+.132;
   quad([[x-r,b,Z+.025],[x+r,b,Z+.025],[x,b+h*.683,Z+.025]],'#384d5a','two');
   beam([x,b,Z+.052],[x,b+h*.682,Z+.052],.035,.035,white,'fine',5);
   for(let q of [-1,1])beam([x+r*q,b,Z+.047],[x,b+h*.683,Z+.047],.053,.053,white,'fine',5)
  }
  quad([[x+s*(half+.124),y-.067,z-d*.5-.074],[x+s*(half+.124),y-.067,z+d*.5+.077],[x,y+h+.053,z+d*.5+.077],[x,y+h+.053,z-d*.5-.074]],roof,'two');
  beam([x+s*(half+.122),y-.051,z+d*.5+.099],[x,y+h+.053,z+d*.5+.099],.075,.075,white,'solid',5)
 }
}
function sash(x,y,z,w,h,c=ink,rot=0,wide=false){
 const C=Math.round(Math.cos(rot)),S=Math.round(Math.sin(rot));
 const panel=(u,v,f,W,H,D,col,m='fine')=>box(x+C*u+S*f,y+v,z-S*u+C*f,Math.abs(C)*W+Math.abs(S)*D,H,Math.abs(S)*W+Math.abs(C)*D,col,m);
 panel(0,0,.009,w+.115,h+.125,.087,c,'litWall');face(x+S*.056,y,z+C*.056,w,h,'#c2d2dd','screenGlass',rot,wide?1.1:.53,.887);
 for(let a of [-1,1]){
  panel(a*w*.5,0,.075,.061,h+.046,.068,c);
  panel(0,a*h*.5,.071,w+.09,.067,.107,c)
 }
 const n=wide?4:2;
 for(let j=1;j<n;j++)panel(w*(j/n-.5),0,.082,.057,h-.045,.047,c);
 panel(0,h*.19,.081,w,.047,.05,c);
 panel(0,-h*.5-.062,.092,w+.198,.089,.217,light)
}
function fence(k,a,b,z,ornate=false){
 if(b<=a)return;
 const n=Math.ceil((b-a)/5.14),D=(b-a)/n;
 k.wall((a+b)*.5,z,b-a,.302,1.984,-1,'rail');
 box((a+b)*.5,.212,z,b-a,.424,.369,'#a2a39a');
 box((a+b)*.5,.444,z,b-a,.063,.399,light,'fine');
 for(let i=0;i<=n;i++){
  const x=a+D*i;
  box(x,1.059,z,.289,2.083,.345,light,'childTile',2.134);
  box(x,2.149,z,.351,.103,.415,white);
  if(i===n)continue;
  for(let j=0;j<14;j++)box(x+(j+.5)*D/14,1.216,z,.037,1.511,.038,ornate?'#768387':'#424e50','fine');
  for(let y of [.731,1.802])box(x+D*.5,y,z,D,.075,.081,steel,'fine');
  if(ornate&&(a<0?i>=n-6:i<6)){
   box(x+D*.5,1.293,z+.108,3.73,1.366,.139,'#88725d','litWall');
   labelFace('schoolFenceNotes',(i+1+(a>0?1:0))%4,x+D*.5,1.296,z+.185,3.582,1.25)
  }
 }
}
function foldedGate(k,inner,outer,z,primary){
 const n=primary?6:8,metal=primary?'#b6bdbd':'#434b50',w=outer-inner;
 for(let s of [-1,1]){
  k.wall(s*(inner+outer)*.5,z,w,.277,2.006,-1,'rail');
  for(let j=0;j<=n;j++){
   const x=s*(inner+w*j/n),h=1.66+.179*Math.sin(j*PI/n);
   box(x,h*.5+.167,z,.051,h,.064,metal,'litWall');
   if(j%2===0)beam([x-.042,.156,z],[x+.042,.156,z],.091,.091,ink,'fine',7);
   if(j<n){
    const x1=x+s*w/n;
    for(let q of [-1,1])beam([x,.968+q*.573,z+.032*q],[x1,.968-q*.573,z+.032*q],.023,.023,metal,'fine',5)
   }
  }
  box(s*inner,.916,z,.132,1.573,.287,metal,'litWall');
  box(s*inner,1.265,z+.151,.105,.093,.025,'#e9ae64','litDecor')
 }
}
function primaryGate(k,name){
 // A continuous pedestrian apron between the actual south gate and the
 // municipal footway. Leave the city's raised curb and tactile way intact.
 plane(0,.041,4.92,126.39,10.54,'#e6dfd2','walk',4.74);
 plane(0,.047,4.83,12.34,10.31,'#e8ddc8','plaza',5.13);
 for(let a of [-1,1]){
  plane(6.153*a,.051,4.84,.094,10.27,'#b2a388');
  for(let j=0;j<4;j++)plane(6.05*a,.056,1.431+j*2.47,.08,1.284,'#f5f2df')
 }
 for(let s of [-1,1]){
  const x=6.021*s;
  k.solid(x,1.491,0,.52,2.987,.626,s>0?'#5c4643':'#8e8b82','litWall');
  box(x,2.991,0,.663,.172,.769,white);
  post(x,0,3.052,.351,.036,steel,'fine',6);
  beam([x,3.236,0],[x,3.462,0],.125,.166,'#ffedbe','litDecor',9);
  for(let j of [0,1])box(x,.215+j*2.511,0,.589,.092,.667,light)
 }
 foldedGate(k,3.984,5.72,-.091,true);
 // The Dec 2022 reverse pair (xfGateLeft, xfGateRight) shows stone
 // balls in front of the old sentry house. Keep a walkable central aisle.
 for(let s of [-1,1])for(let i=0;i<4;i++)ball(k,s*(1.95+i*1.98),2.016);
 // Narrow A-frame office at the right of the gate, blue horizontal strip
 // and a triangular vent. The photographed school name is kept as text.
 const x=9.8,z=-2.987;
 k.solid(x,1.442,z,6.721,2.884,5.23,white,'childTile',3.26);
 for(let s of [-1,1])sash(x+s*1.565,1.691,-.348,2.326,1.434,'#556265');
 sash(x-3.381,1.699,z,2.815,1.396,'#556265',-PI/2,true);
 gable(x,z,2.906,6.879,5.662,2.899,'#6b7a73','#f0ede4',true);
 box(x,2.895,-.035,7.399,.808,.257,'#254988','litWall');
 box(x,3.309,-.037,7.496,.047,.383,white,'fine');
 sign(name,x,2.928,.112,6.728,.594,0,{fg:'#fbfaf1',shadow:false});
 for(let z0 of [1.251,1.966])box(6.32,z0,-2.89,.098,.087,4.954,'#e3e2d9','fine');
 fence(k,-63.2,-6.233,-.113,true);fence(k,13.282,63.2,-.113,true);
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   const X=s*(16.87+5.027*i);
   box(X,.515,-.824,4.988,.828,1.053,'#a4bd92','hedge',1.92);
   k.wall(X,-.824,4.987,1.021,.916)
  }
  for(let j=0;j<4;j++)post(s*(8.071+j*1.282),1.711,.048,.764,.052,'#899493','fine',6)
 }
 // The taller mass to the right of the driveway is visible behind the
 // office. Its blind return is not modelled as an invented walk-in room.
 const X=29.81,Z=-22.628;
 k.solid(X,6.952,Z,23.61,13.893,9.38,'#f7ede4','childTile',3.92);
 for(let f=0;f<4;f++){
  const y=1.847+f*3.41;
  for(let j=0;j<6;j++)sash(X-9.647+j*3.85,y,-17.917,2.797,1.87,white,0,true);
  for(let u of [-1,1])sash(X-11.828,y,Z+u*2.443,2.91,1.85,white,-PI*.5,true);
  box(X,y+1.584,-17.644,24.146,.439,.897,pink,'litWall');
  box(X,y+1.772,-17.607,24.217,.088,1.005,white,'litWall')
 }
 box(X,14.119,Z,24.174,.352,9.954,white);
 for(let i=0;i<4;i++)box(18.67+5.668*i,6.925,-17.61,.305,13.85,.801,white,'litWall')
}
function ball(k,x,z){
 const r=.314,c='#aba8a0';
 for(let i=0;i<6;i++){
  const t=i/6*PI,u=(i+1)/6*PI;
  beam([x,.369-r*Math.cos(t),z],[x,.369-r*Math.cos(u),z],Math.max(.012,r*Math.sin(t)),Math.max(.012,r*Math.sin(u)),c,'solid',10)
 }
 post(x,z,.029,.109,.207,'#8a8980','solid',10);k.circle(x,z,.319,.697)
}
function crosshatch(){
 const x=8.62,z=2.209,d=5.462;
 plane(0,.044,z+d*.5,x*2,d,'#96979a','street',3.31);
 for(let s of [-1,1]){
  strip(-x,z+(s>0?d:0),x,z+(s>0?d:0),.064,'#d1b45b','base',.065);
  strip(s*x,z,s*x,z+d,.064,'#d0b25f','base',.066);
  for(let a=-x-d;a<x;a+=1.906){
   const t=Math.max(0,-x-a),u=Math.min(d,x-a);
   strip(s*(a+t),z+t,s*(a+u),z+u,.057,'#d0b25f','base',.064)
  }
 }
}
function sideOffice(k){
 // Grey six-level slab to the south of the entrance, dark stone shop-height
 // podium and the recessed secondary frontage seen from the zebra crossing.
 const x=-34.028,z=-8.067,w=30.559,d=11.018,Y=20.831;
 k.solid(x,Y*.5,z,w,Y,d,'#f1f0ee','dfSchoolStone',6.676);
 box(x,2.119,z,w+.328,4.188,d+.634,'#4d423e','litWall');
 box(x,3.337,z,w+.692,.125,d+.966,'#a09991','litWall');
 for(let i=0;i<11;i++){
  const u=x+(i-5)*2.707;
  sash(u,1.719,-2.203,2.332,2.342,'#352e2c');
  for(let h=0;h<5;h++)sash(u,5.721+3.266*h,-2.528,i===5?2.04:1.571,1.992,'#474846')
 }
 for(let j=0;j<5;j++)sash(x+w*.5+.027,5.639+3.266*j,z+4.018,1.328,1.931,ink,PI*.5);
 box(x,Y+.049,z,w+.176,.168,d+.203,'#c9c5bb','litWall');
 const a=-31.881,b=-20.55,W=17.413;
 k.solid(a,5.997,b,W,11.995,11.088,'#e7e7e1','childTile',4.11);
 for(let f=0;f<3;f++)for(let n=0;n<3;n++)sash(a+W*.5+.02,2.072+f*3.535,b+(n-1)*3.4,2.124,2.014,grey,PI*.5);
 sign('金丰游泳馆',a+6.558,8.967,b+5.58,1.012,5.341,0,{vertical:true,fg:'#a73434'});
 // Beige paired end towers and a tall arched blue bay on the north side
 // use the opposite photograph, not a mirror copy of the south block.
 const X=44.257,Z=-10.551,front=-4.006;
 k.solid(X,10.662,Z,33.461,21.325,13.062,'#f3f2ec','dfSchoolStone',6.025);
 for(let j=-4;j<=4;j++)for(let f=0;f<5;f++){
  if(!j&&f>0)continue;
  sash(X+j*3.531,2.252+3.821*f,front,1.486,1.845,white)
 }
 for(let s of [-1,1]){
  const U=X+s*14.663;
  k.solid(U,11.372,Z,5.92,22.734,14.018,'#eee9e0','dfSchoolStone',6.446);
  for(let j=0;j<6;j++){
   sash(U,2.129+j*3.597,-3.49,1.208,1.616,white);
   for(let t of [-1,1])sash(U+s*2.986,2.133+j*3.597,Z+t*3.745,1.221,1.666,white,s*PI*.5)
  }
  for(let y of [4.071,19.099,22.678])box(U,y,Z,6.466,.238,14.431,white,'litWall');
  for(let i=0;i<2;i++){
   const u=X+s*(4.167+i*3.292);
   post(u,front+.445,4.059,14.793,.391,'#e4d8c5','litWall',10);
   for(let h of [4.122,18.8])post(u,front+.445,h,.454,.518,white,'litWall',10)
  }
 }
 gable(X,Z,20.919,19.291,14.164,3.583,'#85796d','#d2c6b3');
 face(X,11.585,-3.264,5.292,15.981,'#73a8d9','screenGlass',0,1.2,4.32);
 for(let i=0;i<20;i++){
  const P=t=>[X+2.646*Math.cos(t),19.574+2.597*Math.sin(t),-3.26];
  quad([[X,19.574,-3.26],P(i*PI/20),P((i+1)*PI/20)],'#547b9a','two');
  beam(P(i*PI/20),P((i+1)*PI/20),.089,.089,white,'litWall',6)
 }
 for(let j=-2;j<=2;j++)box(X+j*.902,11.584,-3.183,.071,15.974,.09,'#223849','fine');
 box(X,4.058,-3.459,24.29,.263,1.717,white,'litWall')
}
function secondaryGate(k,name){
 // The yellow hatch at the public road sits in a hard-surfaced setback,
 // with bays on its south side, not on bare grass.
 plane(0,.036,2.38,51.13,12.35,'#d8d4cc','walk',4.53);
 plane(-29.89,.037,1.86,10.64,9.27,'#b4b3b0','plaza',4.61);
 sideOffice(k);crosshatch();
 plane(0,.045,-6.289,35.2,16.568,'#bdbab6','plaza',4.537);
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)ball(k,s*(4.283+j*1.947),1.482);
  for(let j=0;j<5;j++){
   const z=1.374-j*1.404;
   post(s*2.743,z,.043,.662,.05,'#5d5c53','litWall',6);k.circle(s*2.743,z,.063,.711);
   for(let y of [.32,.534])post(s*2.743,z,y,.107,.052,'#ebc766','litDecor',6)
  }
  strip(s*1.922,1.821,s*1.922,-11.618,.081,'#dcdacf','base',.059)
 }
 const u=-11.109;
 k.solid(u,1.11,-10.894,11.548,2.209,.726,'#4c3d37','litWall',0,false);
 k.wall(u,-10.894,11.548,.797,2.271,-.01,'stone');
 box(u,2.22,-10.877,11.7,.102,.797,'#71615c','litWall');
 for(let i=0;i<8;i++)box(u+(i-3.5)*1.429,1.131,-10.514,.018,2.106,.04,'#322b29','fine');
 sign(name,u,1.347,-10.466,10.864,1.007,0,{gold:true,font:'KaiTi,'+F});
 foldedGate(k,3.407,5.264,-10.783,false);
 const x=10.298,z=-8.975;
 k.solid(x,1.374,z,9.871,2.749,4.217,white,'childTile',3.831);
 box(x,2.968,z,10.32,.696,4.596,'#ece4d8','litWall');
 box(x,2.652,z,10.504,.164,4.649,'#773d32','litWall');
 box(x,3.292,z,10.464,.108,4.723,'#a09782','litWall');
 for(let i of [-1,0,1])sash(x+i*3.044,1.641,z+2.123,2.396,1.416,'#645449');
 sash(x-4.958,1.661,z,2.484,1.471,'#705e55',-PI/2);
 for(let i=0;i<3;i++){
  const X=-15.297+i*2.676;
  parked(X,-3.933,.031,i+2,.045,false);k.wall(X,-3.933,2.113,4.591,1.602)
 }
 // Public parking symbol visible to the left of the entrance in the panorama.
 post(-17.7,-1.032,.044,2.605,.053,steel,'litWall',6);k.circle(-17.7,-1.032,.082,2.649);
 box(-17.7,2.366,-.98,.796,.912,.086,'#235791','litWall');
 sign('P',-17.7,2.472,-.926,.486,.577,0,{fg:white,font:'Arial',shadow:false});
 box(-17.7,2.04,-.924,.72,.123,.022,'#f2f1df','fine');
 fence(k,-83,-49.326,-2.698);fence(k,61.048,110,-4.172);
 bikeRow(k,18.886,-3.411,5,.046,.933,.058);
 for(let i=0;i<3;i++)k.tree(16.638+i*3.59,-8.078,7.65+i*.795,3.29);
 for(let i=0;i<3;i++)box(16.982+i*3.358,.573,-6.998,3.221,1.056,.843,'#b6caa5','hedge',2.821);
 for(let x of [4.517,21.528]){
  post(x,-12.118,.053,9.428,.118,'#7e7e73','litWall',8);k.circle(x,-12.118,.127,9.429);
  for(let y of [8.66,9.098])box(x,y,-12.118,2.289,.079,.098,steel,'litWall')
 }
}
export function schoolStreet(k,primary,name){
 paint();
 if(primary)primaryGate(k,name);else secondaryGate(k,name)
}
// The roof lantern is an exterior parapet only. All of the existing
// classrooms, doors, galleries and continuous stairs remain walkable.
export function pinkWing(which,top,z){
 const y=top+.32;
 box(-18,y,z-5.48,55.167,.677,12.168,pink,'childTile',3.367);
 box(-18,y+.366,z-5.48,55.399,.116,12.332,white,'litWall');
 for(let f=1;f<=3;f++){
  const h=.14+f*3.82;
  box(-18,h-.005,z+.453,54.905,.954,.295,pink,'litWall');
  box(-18,h+.496,z+.481,54.973,.051,.332,white,'fine');
  box(-18,h-.524,z+.476,54.947,.071,.354,white,'fine')
 }
 // The street photograph shows recessed dark bays between broad pink sills.
 // Keep the lower arcade open and the existing walkable gallery behind them.
 for(let f=1;f<3;f++){
  const h=.14+f*3.82;
  box(-18,h+.76,z+.425,54.901,.54,.253,pink,'childTile',3.93);
  box(-18,h+1.066,z+.435,54.955,.098,.331,white,'litWall');
  for(let j=0;j<9;j++){
   const x=-41.934+j*6.012;
   for(let i of [-1,0,1])box(x+i*1.427,h+2.094,z+.381,.067,2.143,.078,white,'fine');
   box(x,h+2.745,z+.384,5.926,.063,.079,white,'fine')
  }
 }
 for(let i=0;i<10;i++){
  const x=-44.94+i*6.012;
  box(x,top*.5,z+.405,.343,top,.273,white,'litWall')
 }
 if(which)return;
 const x=-3.017;
 box(x,top+1.516,z-3.341,5.344,3.219,7.769,pink,'childTile',3.91);
 box(x,top+3.133,z-3.359,5.583,.169,8.036,white,'litWall');
 box(x,top+1.439,z+.605,5.376,.094,.177,white,'litWall');
 quad([[x-1.202,top+.527,z+.636],[x+1.202,top+.527,z+.636],[x,top+2.587,z+.636]],'#334859','two');
 for(let s of [-1,1])beam([x+1.207*s,top+.508,z+.649],[x,top+2.621,z+.649],.083,.083,white,'litWall',5);
 box(x,top+1.427,z+.664,.046,2.049,.045,white,'fine')
}
