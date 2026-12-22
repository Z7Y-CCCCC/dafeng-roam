import {rideGloves,driverHands,gripSocket,gripTurn} from './grips.js';
import * as characterMod from './character.js';
import {createJetpackModel} from './jetpackModel.js';
import {photoCameraActive} from './viewRig.js';
import {parked} from './parking.js';
import {busFrame,hideBus} from './bus.js';
import {createCityBusVisual,busLedTexture} from './busFleet.js';
import {buildMotoExterior,buildBikeExterior,animateTwoWheel,initMotoCockpit,motoCockpitFrame,hideMotoCockpit} from './motoModel.js';
import {scenicWorldFrame,hideScenic} from './scenicCoach.js';
import {movingFleet,rotatingCar,animateCar,createStreetCar,TRAFFIC_SLOTS,STREET_CAR_META} from './fleetRig.js';
import STREET_CARS_EXTRA from './streetCarsExtra.asset.js';
import {carRoadY,receiverY} from './fleetContact.js';
import {roadPitch,roadRoll,bridgeLift} from './defengGrade.js';
import {terrainY} from './terrain.js';
import {T,scene,sim,cam,renderer,secondaryPass,software,mats,material,canvas,texture,quad,face,box,plane,beam,post,oval,ring,chunkGroup,shade} from './gfx.js';
import {PI,TAU,seeded,clamp} from './layout.js';
import {streets,bin,sites,norm,dist,d2,project} from './town.js';
import {flowFrame,flowStats,initTraffic} from './flow.js';
import {initVisitors,prepareVisitors,rider,visitors} from './visitors.js';
import {F,atlas,nightPaint,labelFace} from './urbanPaint.js';
const ivory='#f0d3ab',chrome='#b4c2c2',tyre='#242729',carbon='#202932',seam='#47545d',brass='#b38a54',paint='#346c66';
const models=[],levers=[];
const softMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let car,bike,bars,steer,gauge,front,gloves,driver=[],previousText='',lastX,lastZ;
let rearCam,rearFrame,lastMirror=-5,lastPanel=-3;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
function tube(pts,r,c,m='fine',seg=9){
 for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],r,r,c,m,seg)
}
function cable(points,r,c,m='fine',seg=14){
 let path=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
 tube(path.getPoints(seg).map(p=>p.toArray()),r,c,m,6)
}
function circle(x,y,z,R,r,c,axis='z',m='fine',steps=36){
 const p=[];for(let i=0;i<=steps;i++){
  let t=i*TAU/steps,a=R*Math.sin(t),b=R*Math.cos(t);
  p.push(axis==='z'?[x+a,y+b,z]:axis==='x'?[x,y+a,z+b]:[x+a,y,z+b])
 }tube(p,r,c,m,7)
}
function dashboard(){
 const tex=canvas(768,240,()=>{});gauge=tex.getContext('2d');
 material('gauge',tex,{flat:true,wrap:false,shadow:false});
 const sky=canvas(320,112,(g,w,h)=>{
  let c=g.createLinearGradient(0,0,0,h);c.addColorStop(0,'#8298a3');c.addColorStop(.52,'#c3d1cd');c.addColorStop(.54,'#586663');c.addColorStop(1,'#32444b');g.fillStyle=c;g.fillRect(0,0,w,h);
  g.fillStyle='#445553';for(let j=0;j<13;j++)g.fillRect(j*26,20+Math.sin(j*18)*17,24,53)
 });
 material('rearView',sky,{flat:true,shadow:false,wrap:false});
 material('carPaint',null,{shadow:false,emissive:0x12191b});
 const busText=atlas('routeGlass',[1,3,460,78],['大丰公交     幸福大街','大丰公交     荷兰花海','大丰公交     城区环线'],(g,w,h,t)=>{
  g.fillStyle='#102126';g.fillRect(0,0,w,h);g.fillStyle='#ffc66a';g.font='bold 43px '+F;g.fillText(t,w*.5,h*.5,424)
 });nightPaint(busText,1.2);
 material('cockpit',null,{shadow:false,emissive:0x060909});
 const metal=material('cockpitMetal',null,{shadow:false,emissive:0x0c0e10});
 // A compact chrome lobe on the handlebar, brake levers and lacquered bell.
 // The reflection is tied to world space; it slides when steering, not when
 // the HUD updates. No second rendering of the city is required.
 metal.customProgramCacheKey=()=>'touring-chrome-1';
 metal.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
    vec3 r=reflect(-eye,n);
    float lum=clamp(dot(outgoingLight,vec3(.22,.71,.07)),.012,1.);
    float sky=smoothstep(-.09,.31,r.y);
    float rail=exp(-pow(abs(r.y-.12)*12.,2.))+.6*exp(-pow(abs(r.y-.468)*24.,2.));
    float f=pow(1.-abs(dot(eye,n)),3.);
    float sun=pow(max(0.,dot(r,normalize(vec3(.77,.68,.31)))),42.);
    outgoingLight*=.61+.56*sky;
    outgoingLight+=(vec3(.54,.73,.82)*(.064+.114*sky+.23*rail+.176*f)
      +vec3(.96,.8,.49)*sun*.91)*min(.71,lum*1.82);
    #include <opaque_fragment>`)
 };
 material('dashScreen',canvas(512,304,(g,w,h)=>{
  g.fillStyle='#14282f';g.fillRect(0,0,w,h);
  const k=seeded(102);
  for(let i=0;i<16;i++){
   let x=k()*w,y=k()*h;
   g.fillStyle=['#273c45','#1a3537','#294342'][i%3];g.fillRect(x,y,50+k()*80,40+k()*55)
  }
  g.strokeStyle='#486371';g.lineWidth=5;
  for(let i=-4;i<14;i++){g.beginPath();g.moveTo(i*61,-1);g.lineTo(i*61+96,h);g.stroke();g.beginPath();g.moveTo(0,i*57+20);g.lineTo(w,i*57-61);g.stroke()}
  g.strokeStyle='#4edad6';g.lineWidth=12;g.beginPath();g.moveTo(180,330);g.lineTo(129,177);g.lineTo(358,142);g.lineTo(300,-5);g.stroke();
  g.fillStyle='#ffffea';g.beginPath();g.moveTo(232,142);g.lineTo(278,154);g.lineTo(238,181);g.fill();
  g.fillStyle='#122124';g.fillRect(0,0,w,49);g.fillStyle='#f0eddb';g.font='600 22px '+F;g.fillText('大 丰     /     D A F E N G',25,33);g.font='17px Arial';g.fillText('FM   93.6',399,32)
 }),{flat:true,shadow:false,wrap:false});
}
function dial(v,kind,distance,c){
 const value=Math.round(Math.abs(v)*3.6),trip=(distance/1000).toFixed(1);
 let tag=value+':'+kind+':'+trip+':'+(v>=0)+(kind===1?':'+c.gear+':'+Math.round(c.rpm/4)+':'+(c.grip>.2):':'+c.gear+':'+Math.round(c.rpm/50)+':'+(c.blink?c.signal:0));
 if(previousText===tag)return;previousText=tag;
 const g=gauge;g.fillStyle='#111c21';g.fillRect(0,0,768,240);
 if(kind===1){
  // Readable LCD at the scale of a handlebar computer. The left field
  // follows the three-speed transmission; the right is actual cadence.
  g.fillStyle='#d2d8be';g.fillRect(0,0,768,240);g.fillStyle='#192823';
  g.textAlign='center';g.font='700 192px Arial';g.fillText(value,349,189,251);
  g.font='bold 43px Arial';g.fillText('km/h',526,182);
  g.fillRect(185,24,4,193);g.fillRect(597,24,4,193);
  g.font='bold 44px Arial';g.fillText('GEAR',95,68);g.fillText('RPM',684,69);
  g.font='700 109px Arial';g.fillText(c.gear,95,184);
  g.font='700 76px Arial';g.fillText(4*Math.round(c.rpm/4),683,172,144);
  if(c.grip>.18){g.fillStyle='#973f29';g.fillRect(465,30,111,43);g.fillStyle='#fff9dd';g.font='bold 31px Arial';g.fillText('STOP',521,62)}
  mats.gauge.map.needsUpdate=true;return
 }
 let n=140;
 for(let k=0;k<2;k++){
  g.save();g.translate(k?617:151,126);
  g.strokeStyle='#50626a';g.lineWidth=7;g.beginPath();g.arc(0,0,106,2.51,6.92);g.stroke();
  g.strokeStyle=k?'#e6bc78':'#6edccc';g.lineWidth=7;g.beginPath();g.arc(0,0,106,2.51,2.51+4.38*(k?Math.min(1,c.rpm/5800):value/n));g.stroke();
  for(let i=0;i<=26;i++){
   g.save();g.rotate(2.51+4.38*i/26);g.fillStyle='#e1e8e3';g.fillRect(89,0,i%2?5:9,2);g.restore()
  }
  g.textAlign='center';g.fillStyle='#f5f0dc';g.font='600 37px Arial';g.fillText(k?(c.gear===-1?'R':'D'+c.gear):'DF',0,9);
  g.font='19px Arial';g.fillStyle='#a3c6be';g.fillText(k?Math.round(c.rpm/50)*50+' RPM':'TOUR',0,46);g.restore()
 }
 if(c.signal&&c.blink){
  g.save();g.translate(384+126*c.signal,42);g.scale(c.signal,1);
  g.fillStyle='#59fc97';g.beginPath();g.moveTo(-20,-7);g.lineTo(0,-7);g.lineTo(0,-20);g.lineTo(24,0);g.lineTo(0,20);g.lineTo(0,7);g.lineTo(-20,7);g.fill();g.restore()
 }
 g.fillStyle='#f0f4e9';g.textAlign='center';g.font='500 118px Arial';g.fillText(String(value),384,124);
 g.font='25px Arial';g.fillStyle='#a9d4c9';g.fillText('km/h',384,159);g.font='22px Arial';g.fillStyle='#c6d8dc';g.fillText('TRIP   '+trip+' km',384,215);
 mats.gauge.map.needsUpdate=true
}
// One wide reflected frustum, three different crops. The outer mirrors
// no longer repeat a squashed copy of the centre mirror.
function mirrorPane(x,y,z,w,h,a,u,U){
 const X=Math.cos(a)*w*.5,Z=-Math.sin(a)*w*.5;
 quad([[x-X,y-h*.5,z-Z],[x+X,y-h*.5,z+Z],[x+X,y+h*.5,z+Z],[x-X,y+h*.5,z-Z]],'#dfeced','rearView',[u,.055,U,.055,U,.945,u,.945],[Math.sin(a),0,Math.cos(a)])
}
function leatherWheel(){
 const N=(a,b)=>[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)];
 for(let i=0;i<72;i++)for(let j=0;j<12;j++){
  const a=i*TAU/72,A=(i+1)*TAU/72,b=j*TAU/12,B=(j+1)*TAU/12;
  const curve=[[a,b],[A,b],[A,B],[a,B]],normals=curve.map(([x,y])=>N(x,y));
  const points=curve.map(([x,y])=>{
   const r=.0171+.0026*Math.pow(Math.abs(Math.cos(x)),7),R=.163+Math.cos(y)*r;
   return [R*Math.cos(x),R*Math.sin(x),Math.sin(y)*r]
  });
  quad(points,i===17||i===18?'#a4906b':j===4?'#3d4442':'#242c30','cockpit',undefined,normals)
 }
 for(let i=0;i<97;i++){
  const at=a=>[.151*Math.cos(a),.151*Math.sin(a),.01385];
  beam(at(i*TAU/97),at((i+.62)*TAU/97),.0009,.0009,'#947b55','cockpitMetal',4)
 }
}
function carInterior(){
 car=chunkGroup(g=>{
  // Coordinates relative to the driver's eyes, never a chase camera.
  box(.335,-.493,-.726,1.849,.453,.55,carbon,'cockpit');
  box(.335,-.278,-.778,1.778,.073,.632,'#353e44','cockpit');
  box(.335,-.295,-.481,1.79,.035,.052,'#4c555a','cockpitMetal');
  box(.339,-.336,-.463,1.777,.014,.032,'#b79f77','cockpitMetal');
  quad([[-.484,-.216,-1.092],[1.146,-.216,-1.092],[1.128,-.295,-2.425],[-.454,-.295,-2.425]],['#536774','#536774','#899ba1','#85989c'],'carPaint');
  // Cowl beneath the windscreen joins the bonnet to the fascia.
  quad([[-.543,-.248,-.944],[1.208,-.248,-.944],[1.19,-.208,-1.121],[-.53,-.208,-1.121]],['#343f43','#343f43','#222d33','#222d33'],'cockpit');
  box(.331,-.23,-1.091,1.689,.049,.042,'#263239','cockpit');
  box(.333,-.236,-.956,1.595,.012,.048,'#1e262a','cockpit');
  for(let k=0;k<49;k++)box(-.448+k*.0326,-.229,-.96,.011,.004,.034,'#364047','cockpit');
  for(let side of [-1,1]){
   const A=.335+side*.816,B=.335+side*.795;
   quad([[A,-.216,-1.092],[B,-.295,-2.421],[B+side*.110,-.35,-2.37],[A+side*.141,-.329,-1.109]],'#475e68','two')
  }
  for(let s of [-1,1]){
   let x=.333+s*.843;
   tube([[x,-.271,-1.105],[x-s*.092,-.053,-.77],[x-s*.207,.337,-.284],[x-s*.227,.384,.59]],.037,'#2c363b','cockpit',11);
   tube([[x+s*.011,-.25,-1.12],[x-s*.059,-.026,-.731],[x-s*.179,.326,-.299]],.015,'#727b79','cockpitMetal',7);
   box(x,-.452,0,.126,.504,1.89,'#212a31','cockpit');
   box(x,-.203,.015,.153,.064,1.9,'#323c43','cockpit');
   box(x-s*.066,-.327,-.091,.047,.014,1.467,'#a68c6a','cockpitMetal');
   box(x-s*.079,-.336,-.157,.063,.046,.174,'#889592','cockpitMetal');
   box(x+s*.126,-.137,-.736,.247,.154,.117,'#34484c','cockpit');
   box(x+s*.126,-.134,-.675,.235,.152,.017,'#1b282e','cockpit');
   mirrorPane(x+s*.126,-.133,-.649,.216,.132,-s*.12,s<0?.01:.758,s<0?.242:.99);
   for(let j=0;j<7;j++)box(.334+s*.728,-.329-.01*j,-.452,.166,.004,.022,'#101c23','cockpit');
   tube([[.31+s*.199,-.218,-1.254],[.328+s*.411,-.257,-1.853],[.314+s*.575,-.286,-2.381]],.006,'#b2bec0','fine');
   tube([[.31+s*.3,-.22,-1.124],[.251+s*.153,-.216,-1.06],[s*.091,-.207,-1.061]],.007,'#14191b')
  }
  // Curved instrument binnacle.
  for(let i=0;i<24;i++){
   let x=-.245+.49*(i+.5)/24,h=.058*Math.sqrt(Math.max(0,1-(x/.25)**2));
   box(x,-.25+h*.5,-.722,.021,h+.036,.332,'#252e34','cockpit')
  }
  box(0,-.202,-.524,.312,.115,.054,'#152025','cockpit');face(0,-.195,-.493,.289,.0903,'#fff','gauge');
  box(0,-.144,-.525,.311,.006,.063,'#434f54','cockpitMetal');
  box(.393,-.224,-.446,.266,.167,.042,'#172127','cockpit');face(.393,-.224,-.422,.252,.146,'#e2f4ff','dashScreen');
  for(let i=0;i<7;i++)box(.318+i*.04,-.408,-.467,.029,.011,.018,'#5c6668','fine');
  box(.347,.378,-.547,.021,.261,.028,carbon,'cockpit');
  box(.347,.224,-.554,.274,.088,.043,'#182125','cockpit');
  mirrorPane(.347,.224,-.529,.256,.073,0,.212,.788);
  box(.3,.493,.062,1.655,.055,1.296,'#8e897e','cockpit');
  box(.3,.439,-.554,1.586,.079,.189,'#414a4d','cockpit');
  steer=chunkGroup(()=>{
   leatherWheel();
   for(let j of [-1,1]){
    cable([[0,-.005,.009],[j*.067,-.005,.011],[j*.147,.033,.004]],.023,'#252e34','cockpit',7);
    tube([[0,-.035,.018],[j*.032,-.141,.007]],.013,'#a1a7a4','cockpitMetal',7);
    for(let i=0;i<3;i++)box(j*(.083+i*.017),.014+i*.004,.035,.013,.012,.006,'#525f5d','cockpitMetal')
   }
   beam([0,0,-.082],[0,0,.041],.063,.068,'#293339','cockpit',24);
   beam([0,0,.041],[0,0,.045],.054,.053,'#273338','cockpit',24);
   circle(0,0,.048,.024,.00244,'#adb4ac','z','cockpitMetal',20);
   tube([[-.013,-.009,.048],[0,.012,.048],[.013,-.009,.048]],.00192,'#ced2c7','cockpitMetal')
  },false);steer.name='leather steering wheel';steer.position.set(0,-.26,-.413);steer.scale.setScalar(.96);steer.rotation.x=-.201;g.add(steer);
  driver=driverHands();for(let hand of driver)g.add(hand);
 },false);car.name='driving · first person';car.visible=false;scene.add(car)
}
function cycle(){
 bike=chunkGroup(g=>{
  // Complete the diamond all the way to the spindle. At maximum downward
  // tilt the two tubes meet the seat post rather than ending above the road.
  beam([0,-1.286,.018],[0,-.74,-.626],.032,.035,paint,'cockpitMetal',14);
  beam([0,-.897,.128],[0,-.691,-.644],.024,.026,paint,'cockpitMetal',14);
  beam([0,-1.287,.018],[0,-.756,.146],.026,.025,paint,'cockpitMetal',14);
  for(let s of [-1,1]){
   beam([s*.021,-1.278,.021],[s*.064,-1.251,.563],.014,.012,paint,'cockpitMetal',8);
   beam([s*.016,-.817,.133],[s*.063,-1.258,.568],.012,.013,paint,'cockpitMetal',8)
  }
  beam([0,-.757,.148],[0,-.724,.158],.028,.021,chrome,'cockpitMetal',10);
  box(0,-.686,.153,.179,.052,.226,'#74503b','cockpit');

  bars=chunkGroup(b=>{
   beam([0,-.733,-.635],[0,-.426,-.618],.024,.018,chrome,'cockpitMetal',12);
   for(let j of [-1,1]){
    let pt=(a,b,c)=>[a*j,b,c];
    tube([pt(.024,-.678,-.633),pt(.049,-.903,-.677),pt(.052,-1.251,-.772)],.0146,paint,'cockpitMetal');
    cable([pt(0,-.41,-.687),pt(.138,-.406,-.676),pt(.227,-.383,-.606),pt(.355,-.37,-.568)],.0138,chrome,'cockpitMetal',14);
    beam(pt(.241,-.382,-.596),pt(.37,-.368,-.563),.0196,.02,'#724631','cockpit',13);
    for(let k=0;k<16;k++){
     let t=k/16;beam(pt(.247+.12*t,-.381+.014*t,-.596+.031*t),pt(.249+.12*t,-.381+.014*t,-.595+.031*t),.0201,.0202,'#603d2b','cockpit',9)
    }
    beam(pt(.211,-.391,-.61),pt(.234,-.383,-.601),.021,.02,carbon,'cockpit',9);
    tube([pt(.213,-.387,-.614),pt(.212,-.389,-.67)],.0096,'#474d49','cockpitMetal',9);
    const lever=chunkGroup(()=>{
     cable([pt(0,0,0),pt(.04,.012,.005),pt(.068,.016,.023),pt(.115,.017,.033)],.0067,chrome,'cockpitMetal',9);
     beam(pt(.111,.017,.032),pt(.118,.017,.034),.009,.008,'#323b39','cockpitMetal',9);
    },false);
    lever.name='brake lever '+j;lever.position.set(j*.212,-.389,-.67);
    levers.push(lever);b.add(lever);
    cable([pt(.224,-.39,-.665),pt(.114,-.409,-.817),pt(-.074,-.574,-.782),pt(-.019,-.774,-.652)],.00371,'#202e31');
    beam(pt(.365,-.369,-.564),pt(.373,-.368,-.562),.0207,.0202,brass,'cockpitMetal');
    beam(pt(.035,-.685,-.639),pt(.039,-.89,-.727),.008,.009,chrome,'cockpitMetal');
   }
   beam([0,-.433,-.608],[0,-.41,-.689],.021,.017,chrome,'cockpitMetal',10);
   post(0,-.616,-.429,.027,.018,'#364046','cockpit',12);
   for(let s of [-1,1]){
    beam([s*.019,-.427,-.68],[s*.019,-.393,-.68],.009,.009,'#586262','cockpitMetal',10);
    beam([s*.019,-.395,-.68],[s*.019,-.391,-.68],.006,.006,'#333f42','cockpit',6);
    beam([s*.016,-.391,-.68],[s*.022,-.391,-.68],.00084,.00084,chrome,'cockpitMetal',4);
    beam([s*.212,-.38,-.667],[s*.212,-.374,-.667],.006,.006,brass,'cockpitMetal',9)
   }
   post(-.162,-.66,-.412,.049,.007,carbon,'cockpit',7);post(-.162,-.66,-.375,.024,.032,brass,'cockpitMetal',15);
   beam([-.162,-.353,-.66],[-.162,-.342,-.66],.032,.024,'#c49762','cockpitMetal',24);
   beam([-.162,-.342,-.66],[-.162,-.337,-.66],.024,.012,'#d4a967','cockpitMetal',24);
   beam([-.162,-.337,-.66],[-.162,-.336,-.66],.012,.001,'#916631','cockpitMetal',24);
   circle(-.162,-.352,-.66,.032,.0021,'#815826','y','cockpitMetal',28);
   circle(-.162,-.368,-.66,.032,.0012,'#68482c','y','cockpitMetal',28);
   post(-.162,-.66,-.338,.005,.0054,'#705a45','cockpitMetal',8);
   cable([[-.189,-.354,-.655],[-.201,-.349,-.612],[-.22,-.345,-.601]],.006,carbon,'cockpit',6);
   box(.082,-.405,-.667,.124,.042,.065,'#2c393e','cockpit');
   const panel=(w,h,d,c,mat)=>{
    const pt=(l,v)=>[.082+l*w*.5,-.377+v*h*.289+d,-.655-v*h*.408+d];
    quad([pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1)],c,mat)
   };
   panel(.144,.07,.002,'#202d2d','cockpit');panel(.136,.06,.0026,'#687474','cockpitMetal');
   panel(.126,.05,.003,'#f5fcfb','gauge');
   gloves=rideGloves();b.add(gloves);
   // Woven wire basket and leather edging.
   const v=(u,v,y)=>[u,y,v-.945];
   for(let k=0;k<4;k++){
    const h=-.773+.081*k,w=.144+k*.009,d=.115+k*.009;
    tube([v(-w,-d,h),v(w,-d,h),v(w,d,h),v(-w,d,h),v(-w,-d,h)],k<3?.0033:.006,carbon)
   }
   for(let s of [-1,1])for(let i=-8;i<=8;i++){
    tube([v(.017*i,s*.115,-.774),v(.021*i,s*.142,-.528)],.0021,'#455355','fine',4);
    tube([v(s*.144,.014*i,-.775),v(s*.17,.017*i,-.529)],.0021,'#455355','fine',4)
   }
   for(let i=0;i<3;i++){
    const y=-.744+i*.081,w=.147+i*.009,d=.118+i*.009;
    tube([v(-w,-d,y),v(w,-d,y),v(w,d,y),v(-w,d,y),v(-w,-d,y)],.0017,'#465154','fine',5)
   }
   for(let j of [-1,1]){
    tube([[j*.047,-1.25,-.772],[j*.135,-.79,-.968],[j*.135,-.78,-1.045]],.0054,'#2a3333','cockpitMetal',7);
    tube([[j*.028,-.621,-.639],[j*.096,-.643,-.807],[j*.094,-.723,-.826]],.007,'#2a3535','cockpitMetal',7)
   }
   box(0,-.782,-.945,.294,.013,.233,'#3f4844');
   front=chunkGroup(()=>{
    circle(0,0,0,.327,.026,'#252729','x','cockpit',40);circle(0,0,0,.296,.0083,chrome,'x','fine',36);
    for(let k=0;k<18;k++)tube([[0,0,0],[0,.314*Math.cos(k*TAU/18),.314*Math.sin(k*TAU/18)]],.0018,chrome,'fine',4)
   },false);front.name='front wheel';front.position.set(0,-1.251,-.772);b.add(front)
  },false);bars.name='bars';g.add(bars)
 },false);bike.name='city bicycle · first person';bike.visible=false;scene.add(bike)
}
function motorModel(color,mode,index,accent='#188493',ledTex=null,carType=null){
 if(mode===2){
  const wrap=new T.Group();
  const vis=createCityBusVisual(accent,ledTex);
  // vehicles.js & flow.js orient exteriors with front facing -Z; cityBus.asset.js faces +Z.
  vis.root.rotation.y=Math.PI;
  wrap.add(vis.root);
  wrap.userData.cityBusVisual=vis;
  return wrap
 }
 if(carType&&carType!=='bus')return createStreetCar(carType,color);
 return movingFleet(color,index)
}
const motorColors=['#f7f4ee','#819399','#354f68','#414d5d','#f4f1e9','#8c4341','#bec4ca','#265465','#e4f0ec'];
export function initVehicles(){
 dashboard();carInterior();cycle();initMotoCockpit();
 for(let i=0;i<TRAFFIC_SLOTS.length;i++){
  const slot=TRAFFIC_SLOTS[i];
  const isBus=slot.type==='bus'||i===8;
  const car=motorModel(slot.color,isBus?2:0,i,'#188493',null,slot.type);
  if(!isBus)alignExtraStopGroup(car);
  car.name=isBus?'city bus':'street car · '+slot.type;
  models.push(car)
 }
 initTraffic();initVisitors();
}
function rearView(q,p,t){
 const turning=Math.abs(q.car.spin)>.126;
 const cadence=Math.abs(q.speed)<.18?.237:sim.quality===2?(turning?.064:.105):turning?.094:.142;
 if(software||sim.quality<1||t-lastMirror<cadence&&lastMirror<=t&&rearCam&&Math.hypot(rearCam.position.x-p.x,rearCam.position.z-p.z)<18)return;
 lastMirror=t;
 if(!rearCam){
  rearFrame=new T.WebGLRenderTarget(720,136,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  rearCam=new T.PerspectiveCamera(30,720/136,.27,770);
  const tex=rearFrame.texture;tex.repeat.x=-1;tex.offset.x=1;tex.updateMatrix();
  const m=mats.rearView;m.map.dispose();m.map=tex;m.needsUpdate=true
 }
 const sx=Math.sin(q.heading),sz=Math.cos(q.heading);
 const tilt=roadPitch(p.x,p.z,q.heading);
 rearCam.position.set(p.x-sx*1.54,p.h+terrainY(p.x,p.z)+1.603-tilt*1.54,p.z+sz*1.54);
 rearCam.rotation.set(-.016-tilt,Math.PI-q.heading,0,'YXZ');
 const showCar=car.visible,showBike=bike.visible;
 try{
  car.visible=bike.visible=false;secondaryPass(rearFrame,rearCam,'rear')
 }finally{car.visible=showCar;bike.visible=showBike}
}
function infoPanel(q,t){
 if(t-lastPanel<.186&&lastPanel<=t)return;lastPanel=t;
 const m=mats.dashScreen.map,canvas=m.image,g=canvas.getContext('2d'),mini=document.getElementById('mini');
 if(mini&&mini.width>0&&!document.getElementById('rideMap').hidden){
  g.fillStyle='#233536';g.fillRect(0,0,512,304);g.globalAlpha=.85;g.drawImage(mini,0,73,362,214,0,0,512,304);g.globalAlpha=1;
  g.fillStyle='#16282eea';g.fillRect(0,0,512,51);g.fillStyle=ivory;g.textAlign='left';g.font='bold 26px '+F;g.fillText(q.dest?'前往  '+q.dest.name:'大 丰   /   D A F E N G',22,35,339);
  g.font='bold 23px '+F;g.textAlign='right';g.fillText(q.auto?'自动巡游':'城 区',488,35);m.needsUpdate=true
 }
}
const following=[],waiting=[],coachModels=new Map(),playerCarModels=new Map(),parkedCarModels=new Map(),scooterPaintMaterials=new Map();
function getPlayerCarBody(style='suv',color=null){
 const st=STREET_CAR_META[style]?style:'suv';
 const col=(color||STREET_CAR_META[st].defaultColor).toLowerCase();
 const key=st+':'+col;
 if(playerCarModels.has(key))return playerCarModels.get(key);
 const body=createStreetCar(st,col);
 body.name='player car · '+st;
 rotatingCar(body);
 ensureVehicleLights(body,'car');
 scene.add(body);
 playerCarModels.set(key,body);
 return body
}
function getParkedCarBody(style='suv',color=null){
 const st=STREET_CAR_META[style]?style:'suv';
 const col=(color||STREET_CAR_META[st].defaultColor).toLowerCase();
 const key=st+':'+col;
 if(parkedCarModels.has(key))return parkedCarModels.get(key);
 const body=createStreetCar(st,col);
 body.name='parked player car · '+st;
 const beams=body.getObjectByName('lightCone');if(beams)beams.visible=false;
 scene.add(body);
 parkedCarModels.set(key,body);
 return body
}
let lightAssets=null;
function getVehicleLightAssets(){
 if(lightAssets)return lightAssets;
 const makeGlow=(inner,mid,outer)=>{
  const c=canvas(64,64,(g,w,h)=>{
   g.clearRect(0,0,w,h);
   const gr=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w*.48);
   gr.addColorStop(0,inner);gr.addColorStop(.45,mid);gr.addColorStop(1,outer);
   g.fillStyle=gr;g.fillRect(0,0,w,h);
  });
  const tex=new T.CanvasTexture(c);
  if('colorSpace'in tex&&T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;
  return tex;
 };
 const beamCnv=canvas(128,256,(g,w,h)=>{
  g.clearRect(0,0,w,h);
  const gr=g.createRadialGradient(w/2,h*.88,4,w/2,h*.55,h*.62);
  gr.addColorStop(0,'rgba(255,244,205,0.82)');
  gr.addColorStop(0.5,'rgba(255,232,175,0.34)');
  gr.addColorStop(1,'rgba(255,220,150,0)');
  g.fillStyle=gr;
  g.beginPath();g.moveTo(w*.42,h*.96);g.lineTo(w*.04,h*.04);g.lineTo(w*.96,h*.04);g.lineTo(w*.58,h*.96);g.closePath();
  g.fill();
 });
 const beamTex=new T.CanvasTexture(beamCnv);
 if('colorSpace'in beamTex&&T.SRGBColorSpace)beamTex.colorSpace=T.SRGBColorSpace;
 const motoBeamGeo=new T.PlaneGeometry(1.85,4.9);motoBeamGeo.rotateX(-PI/2);
 lightAssets={
  headGlowTex:makeGlow('rgba(255,246,210,0.92)','rgba(255,226,158,0.38)','rgba(255,214,132,0)'),
  brakeGlowTex:makeGlow('rgba(255,68,68,0.95)','rgba(255,34,34,0.42)','rgba(255,20,20,0)'),
  beamTex,
  carHeadGeo:new T.BoxGeometry(.36,.13,.06),
  carTailGeo:new T.BoxGeometry(.42,.15,.06),
  carHighBrakeGeo:new T.BoxGeometry(.76,.055,.045),
  carGlowGeo:new T.PlaneGeometry(.58,.40),
  carBrakeGlowGeo:new T.PlaneGeometry(.64,.38),
  motoHeadGeo:new T.BoxGeometry(.18,.11,.055),
  motoTailGeo:new T.BoxGeometry(.16,.075,.045),
  motoGlowGeo:new T.PlaneGeometry(.38,.32),
  motoBrakeGlowGeo:new T.PlaneGeometry(.34,.24),
  motoBeamGeo,
 };
 return lightAssets;
}
function getScooterPaintMaterial(origMat,hexColor){
 const key=String(hexColor||'').trim().toLowerCase();
 if(!key)return origMat;
 if(scooterPaintMaterials.has(key))return scooterPaintMaterials.get(key);
 const mat=origMat.clone();
 mat.name='roadsideScooter · '+key;
 mat.userData.scooterPaintColor=key;
 const paintCol=new T.Color(key);
 mat.customProgramCacheKey=()=>'roadside-scooter-paint-v1';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uScooterColor={value:paintCol};
  shader.fragmentShader='uniform vec3 uScooterColor;\n'+shader.fragmentShader.replace(
   '#include <map_fragment>',
   `#include <map_fragment>
   {
    vec3 sCol=sqrt(max(diffuseColor.rgb,vec3(0.0001)));
    float redMask=smoothstep(0.07,0.23,sCol.r-max(sCol.g,sCol.b))*smoothstep(0.16,0.40,sCol.r);
    float origLum=dot(sCol,vec3(0.299,0.587,0.114));
    float shadeFactor=clamp(pow(max(origLum/0.36,0.02),1.5),0.22,1.45);
    diffuseColor.rgb=mix(diffuseColor.rgb,uScooterColor*shadeFactor,redMask);
   }`
  );
 };
 scooterPaintMaterials.set(key,mat);
 return mat;
}
function applyScooterPaint(body,hexColor){
 const steer=body?.userData?.twoWheel?.steer;
 if(!steer)return;
 const key=hexColor?String(hexColor).trim().toLowerCase():'';
 if((body.userData.appliedScooterColor||'')===key)return;
 body.userData.appliedScooterColor=key;
 steer.traverse(o=>{
  if(!o.isMesh||o.userData.isVehicleLight)return;
  if(!o.userData.origMotoMat)o.userData.origMotoMat=o.material;
  o.material=key?getScooterPaintMaterial(o.userData.origMotoMat,key):o.userData.origMotoMat;
 });
}
// Precision flush lamp placement profiles for the 5 custom Mint CC0 STREET_CARS_EXTRA models.
// All coordinates scale cleanly from STREET_CARS_EXTRA[style].size ([width, height, length]).
const EXTRA_CAR_LIGHT_LAYOUT={
 taxi:{
  headX:0.235,headY:0.465,headZInset:0.19,headSX:0.62,headSY:0.86,
  tailX:0.235,tailY:0.565,tailZInset:0.11,tailSX:0.62,tailSY:0.78,
  highY:0.835,highZFrac:0.39,highSX:0.58,highSY:0.88
 },
 sports:{
  headX:0.285,headY:0.535,headZInset:0.34,headSX:0.70,headSY:0.72,
  tailX:0.255,tailY:0.70,tailZInset:0.12,tailSX:0.78,tailSY:0.56,
  highY:0.895,highZFrac:0.49,highSX:0.64,highSY:0.82
 },
 police:{
  headX:0.245,headY:0.455,headZInset:0.16,headSX:0.68,headSY:0.86,
  tailX:0.275,tailY:0.56,tailZInset:0.155,tailSX:0.72,tailSY:0.78,
  highY:0.78,highZFrac:0.352,highSX:0.62,highSY:0.88
 },
 pickup:{
  headX:0.305,headY:0.415,headZInset:0.07,headSX:0.72,headSY:0.96,
  tailX:0.365,tailY:0.535,tailZInset:0.06,tailSX:0.42,tailSY:1.48,
  highY:0.94,highZFrac:0.145,highSX:0.56,highSY:0.85
 },
 van:{
  headX:0.225,headY:0.355,headZInset:0.13,headSX:0.62,headSY:0.92,
  tailX:0.345,tailY:0.42,tailZInset:0.01,tailSX:0.42,tailSY:1.65,
  highY:0.955,highZFrac:0.496,highSX:0.58,highSY:0.92
 }
};
function alignExtraStopGroup(body){
 const style=body?.userData?.extraKey;
 if(!style)return;
 const fit=EXTRA_CAR_LIGHT_LAYOUT[style];
 const dims=STREET_CARS_EXTRA[style]?.size||STREET_CAR_META[style]?.size;
 if(!fit||!dims)return;
 const stop=body.getObjectByName('traffic stop')||body.getObjectByName('brake lamps')||body.userData?.stop;
 if(!stop||!stop.children?.length)return;
 const [bw,bh,bl]=dims;
 const tx=bw*fit.tailX,ty=bh*fit.tailY,tz=bl*.5-fit.tailZInset;
 // fleetRig stopGeoExtra is (.34, .11, .04); scale cleanly to match the vehicle's rear taillight housing.
 const sx=(.42*fit.tailSX)/.34,sy=(.15*fit.tailSY)/.11,sz=.55;
 stop.children.forEach((child,idx)=>{
  const side=child.position.x<0?-1:(child.position.x>0?1:(idx===0?-1:1));
  child.scale.set(sx,sy,sz);
  child.position.set(side*tx,ty,tz+.004);
 });
}
function ensureVehicleLights(body,kind){
 if(!body||body.userData.vehicleLights)return body?.userData?.vehicleLights||null;
 const a=getVehicleLightAssets();
 const headMat=new T.MeshStandardMaterial({color:0xfff7dc,emissive:0xffdf96,emissiveIntensity:.2,roughness:.18,metalness:.05});
 const headGlowMat=new T.MeshBasicMaterial({map:a.headGlowTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 const tailMat=new T.MeshStandardMaterial({color:0x9e1c1c,emissive:0xff2020,emissiveIntensity:.14,roughness:.22,metalness:.05});
 const brakeGlowMat=new T.MeshBasicMaterial({map:a.brakeGlowTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 let highBrakeMat=null,beamMesh=null,beamMat=null;
 if(kind==='car'){
  const parent=body.getObjectByName('sprung chassis')||body;
  const dy=parent.name==='sprung chassis'?-.55:0;
  const style=body.userData?.extraKey||body.userData?.carType||'suv';
  const extraModel=body.userData?.extraKey?STREET_CARS_EXTRA[style]:null;
  const meta=STREET_CAR_META[style]||STREET_CAR_META.suv;
  const dims=extraModel?.size||meta.size||[1.9,1.5,4.55];
  const [bw,bh,bl]=dims;
  const hz=bl*.5;
  highBrakeMat=new T.MeshStandardMaterial({color:0x881414,emissive:0xff1e1e,emissiveIntensity:.05,roughness:.22});
  const fit=extraModel?EXTRA_CAR_LIGHT_LAYOUT[style]:null;
  if(fit){
   // Remove generic oversized fleetRig stop-lamp boxes on player extra CC0 models so our flush per-model lamps never double-up or protrude.
   if(body.userData.stop&&body.userData.stop.isGroup)body.userData.stop.clear();
   const hx=bw*fit.headX,hy=bh*fit.headY,headZ=-hz+fit.headZInset;
   const tx=bw*fit.tailX,ty=bh*fit.tailY,tailZ=hz-fit.tailZInset;
   for(const s of [-1,1]){
    const hl=new T.Mesh(a.carHeadGeo,headMat);
    hl.scale.set(fit.headSX,fit.headSY,.45);
    hl.position.set(s*hx,hy+dy,headZ);hl.userData.isVehicleLight=true;parent.add(hl);
    const hg=new T.Mesh(a.carGlowGeo,headGlowMat);
    hg.scale.set(Math.max(.65,fit.headSX),Math.max(.72,fit.headSY),1);
    hg.position.set(s*hx,hy+dy,headZ-.025);hg.rotation.y=PI;hg.userData.isVehicleLight=true;parent.add(hg);
    const tl=new T.Mesh(a.carTailGeo,tailMat);
    tl.scale.set(fit.tailSX,fit.tailSY,.45);
    tl.position.set(s*tx,ty+dy,tailZ);tl.userData.isVehicleLight=true;parent.add(tl);
    const tg=new T.Mesh(a.carBrakeGlowGeo,brakeGlowMat);
    tg.scale.set(Math.max(.55,fit.tailSX*.92),Math.max(.68,fit.tailSY*.85),1);
    tg.position.set(s*tx,ty+dy,tailZ+.022);tg.userData.isVehicleLight=true;parent.add(tg);
   }
   const hb=new T.Mesh(a.carHighBrakeGeo,highBrakeMat);
   hb.scale.set(fit.highSX,fit.highSY,.65);
   hb.position.set(0,bh*fit.highY+dy,bl*fit.highZFrac);hb.userData.isVehicleLight=true;parent.add(hb);
  }else{
   const hw=Math.min(.76,bw*.37);
   const hy=Math.min(.88,bh*.52);
   const ty=Math.min(1.06,bh*.58);
   for(const s of [-1,1]){
    const hl=new T.Mesh(a.carHeadGeo,headMat);
    hl.position.set(s*hw,hy+dy,-hz+.03);hl.userData.isVehicleLight=true;parent.add(hl);
    const hg=new T.Mesh(a.carGlowGeo,headGlowMat);
    hg.position.set(s*hw,hy+dy,-hz-.02);hg.rotation.y=PI;hg.userData.isVehicleLight=true;parent.add(hg);
    const tl=new T.Mesh(a.carTailGeo,tailMat);
    tl.position.set(s*hw,ty+dy,hz-.02);tl.userData.isVehicleLight=true;parent.add(tl);
    const tg=new T.Mesh(a.carBrakeGlowGeo,brakeGlowMat);
    tg.position.set(s*hw,ty+dy,hz+.03);tg.userData.isVehicleLight=true;parent.add(tg);
   }
   const hb=new T.Mesh(a.carHighBrakeGeo,highBrakeMat);
   hb.position.set(0,Math.min(1.88,bh*.86)+dy,hz-.22);hb.userData.isVehicleLight=true;parent.add(hb);
  }
 }else if(kind==='moto'){
  const frontHost=body.userData?.twoWheel?.steer||body;
  const hl=new T.Mesh(a.motoHeadGeo,headMat);
  hl.position.set(0,.84,-.77);hl.userData.isVehicleLight=true;frontHost.add(hl);
  const hg=new T.Mesh(a.motoGlowGeo,headGlowMat);
  hg.position.set(0,.84,-.81);hg.rotation.y=PI;hg.userData.isVehicleLight=true;frontHost.add(hg);
  beamMat=new T.MeshBasicMaterial({map:a.beamTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  beamMesh=new T.Mesh(a.motoBeamGeo,beamMat);
  beamMesh.position.set(0,.045,-3.12);beamMesh.visible=false;beamMesh.userData.isVehicleLight=true;frontHost.add(beamMesh);
  const tl=new T.Mesh(a.motoTailGeo,tailMat);
  tl.position.set(0,.83,.97);tl.userData.isVehicleLight=true;body.add(tl);
  const tg=new T.Mesh(a.motoBrakeGlowGeo,brakeGlowMat);
  tg.position.set(0,.83,1.01);tg.userData.isVehicleLight=true;body.add(tg);
 }
 const lights={headMat,headGlowMat,tailMat,brakeGlowMat,highBrakeMat,beamMesh,beamMat};
 body.userData.vehicleLights=lights;
 return lights;
}
function updateVehicleLights(body,kind,q){
 const l=ensureVehicleLights(body,kind);
 if(!l)return;
 const night=!!sim.night,dusk=!!(sim.night||sim.sunset);
 const braking=!!(q.stopLights||q.brake||(kind==='car'?(q.car?.brake||0)>.25:(q.cycle?.grip||0)>.22));
 l.headMat.emissiveIntensity=night?2.25:dusk?1.48:.22;
 l.headGlowMat.opacity=night?.78:dusk?.46:0;
 if(l.beamMesh&&l.beamMat){
  l.beamMesh.visible=dusk;
  l.beamMat.opacity=night?.44:dusk?.22:0;
 }
 l.tailMat.emissiveIntensity=braking?2.85:night?.95:dusk?.64:.14;
 l.brakeGlowMat.opacity=braking?.86:night?.24:dusk?.14:0;
 if(l.highBrakeMat)l.highBrakeMat.emissiveIntensity=braking?2.85:.05;
}
let jetpackRig=null,jetpackMount=null,jetpackAttached=false,jetpackMode='none',jetWasActive=false,lastJetTime=-1;
function ensureJetpack(){
 if(!jetpackRig){
  jetpackRig=createJetpackModel();
  jetpackRig.group.visible=false;
  jetpackRig.trailGroup.visible=false;
  scene.add(jetpackRig.trailGroup);
  jetpackMount=new T.Group();
  jetpackMount.name='player jetpack mount';
  jetpackMount.add(jetpackRig.group)
 }
 if(!jetpackAttached){
  if(typeof characterMod.attachJetpack==='function'){
   const attached=characterMod.attachJetpack(jetpackRig.group);
   if(attached||jetpackRig.group.parent&&jetpackRig.group.parent!==jetpackMount){
    jetpackAttached=true;jetpackMode='character';return
   }
  }
  const traveller=scene.getObjectByName('traveller');
  if(traveller){
   if(traveller.userData?.jetpackSocket){
    traveller.userData.jetpackSocket.add(jetpackRig.group);
    jetpackRig.group.position.set(0,0,0);
    jetpackRig.group.rotation.set(0,0,0);
    jetpackAttached=true;jetpackMode='socket';return
   }
   const frame=traveller.children[0]||traveller;
   frame.add(jetpackMount);
   jetpackMount.position.set(0,1.18,.145);
   jetpackMount.rotation.set(0,0,0);
   jetpackAttached=true;jetpackMode='frame';return
  }
  if(!jetpackMount.parent){
   scene.add(jetpackMount);jetpackMode='world'
  }
 }
}
function syncJetpack(q,p,t,chase){
 ensureJetpack();
 const photoOn=typeof photoCameraActive==='function'&&photoCameraActive();
 const show=chase||photoOn;
 const dt=lastJetTime>=0&&t>=lastJetTime?clamp(t-lastJetTime,0,.08):.016;
 lastJetTime=t;
 jetpackRig.group.visible=show;
 jetpackRig.trailGroup.visible=show&&!photoOn;
 if(!show)return;
 const jp=q.jetpack||{};
 if(jetpackMode==='world'){
  jetpackMount.position.set(p.x,p.h+terrainY(p.x,p.z)+1.18,p.z);
  jetpackMount.rotation.set(-(jp.pitch||0),-p.yaw,jp.bank||0,'YXZ')
 }else if(jetpackMode==='frame'){
  jetpackMount.position.set(0,1.18,.145);
  jetpackMount.rotation.set(0,0,0)
 }
 const worldPose=photoOn?null:{
  x:p.x,y:p.h+terrainY(p.x,p.z),z:p.z,
  yaw:p.yaw,pitch:jp.pitch||0,bank:jp.bank||0
 };
 jetpackRig.update(dt,{
  active:true,
  throttle:photoOn?.42:(jp.throttle??.25),
  boostBlend:photoOn?.35:(jp.boostBlend||0),
  climb:photoOn?.2:(jp.climb||0),
  bank:photoOn?0:(jp.bank||0),
  pitch:photoOn?0:(jp.pitch||0),
  airborne:photoOn?true:!!jp.airborne,
  speed:jp.speed||0,
  fuel:jp.fuel??100
 },t,worldPose)
}
function parkedFrame(p){
 for(const body of parkedCarModels.values())body.visible=false;
 for(const i of [1,2,4]){
  const v=parked[i];
  if(!v||dist(v,p)>485){if(waiting[i])waiting[i].visible=false;continue}
  let body;
  if(i===2){
   body=getParkedCarBody(v.carStyle||'suv',v.carColor||null);
   waiting[2]=body
  }else{
   if(!waiting[i]){
    body=i===4?buildMotoExterior():buildBikeExterior();
    body.name=i===4?'parked player motorcycle':'parked player bicycle';
    const beams=body.getObjectByName('lightCone');if(beams)beams.visible=false;
    waiting[i]=body;scene.add(body)
   }
   body=waiting[i]
  }
  body.visible=true;
  if(i===4)applyScooterPaint(body,v.color||null);
  body.position.set(v.x,v.h+terrainY(v.x,v.z)+(i===2?carRoadY:0),v.z);
  body.rotation.set(v.grade??roadPitch(v.x,v.z,v.heading),-v.heading,roadRoll(v.x,v.z,v.heading),'YXZ')
 }
}
export function vehicleFrame(q,p,t,chase=false,nearbyScenic=null){
 parkedFrame(p);
 scenicWorldFrame(q,p,t,chase,nearbyScenic);
 car.visible=!chase&&q.mode===2;bike.visible=!chase&&q.mode===1;
 if(chase||q.mode!==4)hideMotoCockpit();
 if(q.mode===5){jetWasActive=true;syncJetpack(q,p,t,chase)}
 else if(jetpackRig){if(jetWasActive){jetpackRig.clearTrail();jetWasActive=false}jetpackRig.group.visible=false;jetpackRig.trailGroup.visible=false}
 prepareVisitors();flowFrame(sim.time,p,q,models,rider);visitors(t,p,q);
 if(q.mode===5)return;
 if(chase){
  // The eye-space dashboard must never be used as an exterior body.
  if(q.mode===1||q.mode===2||(q.mode===3&&!q.scenic?.boarded)||q.mode===4){
   const i=q.mode;
   if(i===3){
    const lineColor=q.busLineColor||q.fleetBus?.color||q.busLine?.color||'#188493';
    const liveLed=q.busLine?.vehicleId?busLedTexture(q.busLine.vehicleId):null;
    let coach=coachModels.get(lineColor);
    if(!coach){
     coach=motorModel(motorColors[8],2,8,lineColor,liveLed);
     coach.name='player coach';
     scene.add(coach);coachModels.set(lineColor,coach)
    }
    const vis=coach.userData?.cityBusVisual;
    if(vis){
     if(liveLed&&vis.ledMat&&vis.ledMat.map!==liveLed){
      vis.ledMat.map=liveLed;vis.ledMat.needsUpdate=true
     }
     const dwelling=(q.busDwell||0)>0;
     if(vis.doorGlowMat)vis.doorGlowMat.emissiveIntensity=dwelling?1.25:0;
     if(vis.curbLightMat)vis.curbLightMat.opacity=dwelling?0.44:0;
     if(vis.headlightMat)vis.headlightMat.emissiveIntensity=(sim.night||sim.sunset)?1.42:0.72;
     if(vis.brakeMat)vis.brakeMat.emissiveIntensity=dwelling||q.busPause||Math.abs(q.speed||0)<0.4?1.65:((sim.night||sim.sunset)?0.82:0.35);
    }
    if(following[3]&&following[3]!==coach)following[3].visible=false;
    following[3]=coach
   }else if(i===2){
    const carBody=getPlayerCarBody(q.carStyle||'suv',q.carColor||null);
    if(following[2]&&following[2]!==carBody)following[2].visible=false;
    following[2]=carBody
   }else if(!following[i]){
    const body=i===4?buildMotoExterior():buildBikeExterior();
    body.name=i===1?'player bicycle':'player motorcycle';
    if(i===4)ensureVehicleLights(body,'moto');
    scene.add(body);following[i]=body
   }
   const body=following[i];body.visible=true;body.position.set(p.x,p.h+terrainY(p.x,p.z)+(i===2?carRoadY:0),p.z);
   if(i===4)applyScooterPaint(body,q.roadsideScooter?.color||null);
   const wheelie=i===4?(q.sport?.wheelieBlend||0)*.26:0;
   const slip=i===2?(q.sport?.slipAngle||0)*.72:i===4?(q.sport?.slipAngle||0)*.28:0;
   const leanRoll=i===4?(q.cycle?.roll||0)+(q.sport?.lean||0)*.22:i===2?(q.car?.roll||0)*.9+(q.sport?.lean||0)*.18:(q.sport?.lean||0)*.18;
   body.rotation.set(roadPitch(p.x,p.z,q.heading)+wheelie,-q.heading-slip,roadRoll(p.x,p.z,q.heading)+leanRoll,'YXZ');
   if(i===2){animateCar(body,q);updateVehicleLights(body,'car',q)}
   else if(i===1||i===4){animateTwoWheel(body,q);if(i===4)updateVehicleLights(body,'moto',q)}
  }
  return
 }
 if(q.mode===3){if(!q.scenic?.boarded)busFrame(q,cam,t);return}
 if(!q.mode)return;
 if(q.mode===4){motoCockpitFrame(q,p,q.cycle,softMotion,handsOn,terrainY(p.x,p.z));return}
  const obj=q.mode===2?car:bike;
 obj.position.copy(cam.position);obj.rotation.set(0,-q.heading,0,'YXZ');
  if(q.mode===2){
  const c=q.car,co=Math.cos(q.heading),si=Math.sin(q.heading);
   const roll=(softMotion?0:c.roll)+roadRoll(p.x,p.z,q.heading)+(q.sport?.lean||0)*.18,pitch=(softMotion?0:c.pitch)+roadPitch(p.x,p.z,q.heading);
  const u=-.333-roll*.769,z=pitch*.769;
  car.position.set(p.x+u*co-z*si,p.eye+terrainY(p.x,p.z)+(softMotion?0:c.heave-.333*roll),p.z+u*si+z*co);
  car.rotation.set(pitch,-q.heading,roll,'YXZ');
  steer.rotation.z=c.rim;
  for(let [i,h]of driver.entries()){h.visible=handsOn;if(handsOn)gripTurn(h,c.rim,i?1:-1)}
  rearView(q,p,sim.time);infoPanel(q,sim.time)
 }
 else{
  const c=q.cycle,roll=(softMotion?c.lean*.53:c.roll)+(q.sport?.lean||0)*.18;
  const wheelie=q.sport?.wheelieBlend??c.wheelieBlend??0;
  // The bike is a frame on the ground, NOT a screen-locked overlay. The
  // rider's head has its own pivot and lower amplitude than the handlebars.
  const shift=-1.29*roll,co=Math.cos(q.heading),si=Math.sin(q.heading);
  const lift=softMotion?0:c.shake-.276*roll*roll;
  bike.position.set(p.x+shift*co,p.eye+terrainY(p.x,p.z)+lift,p.z+shift*si);
  bike.rotation.set((softMotion?.31:.66)*c.grade+wheelie*.18,-q.heading,roll,'YXZ');
  const turn=c.bar+(softMotion?0:c.hand*.009);
  bars.rotation.y=-turn;
  bars.position.set(-Math.sin(turn)*.632,softMotion?0:.34*c.shake,-(1-Math.cos(turn))*.632);
  front.rotation.x=-c.wheel;
  gloves.visible=handsOn;
  for(let j=0;j<2;j++){
   levers[j].rotation.y=-(2*j-1)*.188*c.grip;
   gloves.userData.press[j].rotation.x=-.33*c.grip
  }
 }
 dial(q.speed,q.mode,q.trip,q.mode===2?q.car:q.cycle)
}
export function barWrist(j,v){
 return bars.localToWorld(gripSocket(j,v))
}
let handsOn=true;
export const handsVisible=()=>handsOn;
export function toggleHands(){return handsOn=!handsOn}
export function hideRigs(){if(bike)bike.visible=false;if(car)car.visible=false;for(const body of following)if(body)body.visible=false;for(const body of playerCarModels.values())body.visible=false;for(const body of coachModels.values())body.visible=false;if(jetpackRig){jetpackRig.group.visible=false;jetpackRig.trailGroup.visible=false}hideBus();hideMotoCockpit();hideScenic()}

