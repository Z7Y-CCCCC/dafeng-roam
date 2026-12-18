import {westAxis,bridgeZ,southStopZ} from './homePlan.js';
import {canalRails,publicEdges,northShelter} from './hengdaBanks.js';
import {box,beam,quad,plane,strip,oval,post,ao,PI,TAU,labelFace} from './siteKit.js';
import {planar} from './streetLife.js';
const iron='#566169',stone='#cdc8bc',warm='#fff0c4',pale='#ebe7dc',yellow='#efca64',rail='#d2d2c6';
const bushCols=['#abc88d','#ebefa1','#93b478','#84b364','#c9dc96'];
export function bush(k,x,z,r,h,j=1,solid=true){
 const n=9;
 const A=(i,v,q)=>[x+Math.sin(i*TAU/n)*r*q,h*v+.067,z+Math.cos(i*TAU/n)*r*q*.921];
 const col=bushCols[j%bushCols.length],s=[[0,.31],[.22,.91],[.65,1],[.943,.704],[1,.033]];
 for(let a=0;a<s.length-1;a++)for(let i=0;i<n;i++){
  let p=s[a],b=s[a+1];quad([A(i,...p),A(i+1,...p),A(i+1,...b),A(i,...b)],col,'hedge',[0,0,.32,0,.32,.3,0,.3])
 }
 oval(x,h+.067,z,.051,.051,col,'hedge',8);
 if(solid)k.circle(x,z,r*.773,h+.07);ao(x,z,r*3.3,r*3,.071)
}
export function hedge(k,x,z,w,d,h=.594,c='#bad996'){
 box(x,.061,z,w+.142,.173,d+.147,'#c3bfb2');
 box(x,.164,z,w-.084,.175,d-.073,'#756d56');
 box(x,.236+h*.5,z,w,h,d,c,'hedge',2.11);
 k.wall(x,z,w+.12,d+.12,h+.239)
}
export function porchLight(k,x,z,h=3.72){
 post(x,z,.05,h-.52,.057,'#d1d2c8','solid',7);
 post(x,z,.055,.47,.163,'#889091','solid',9);
 post(x,z,h-.81,.234,.088,iron,'fine',8);
 beam([x,h-.61,z],[x,h-.13,z],.12,.318,'#fff4cb','litDecor',12);
 post(x,z,h-.14,.08,.335,'#929791','fine',12);
 beam([x,h-.06,z],[x,h+.075,z],.343,.095,'#737d7b','fine',12);
 k.circle(x,z,.127,h);
 plane(x,.099,z,10.86,10.86,'#fff','lightCone')
}
function bike(x,z,a,j){
 const {P,B,L}=planar(x,z,a,.102);const col=j%4===1?'#e59d37':'#24a381';
 for(let side of [-1,1]){
  let f=side*.582;
  for(let i=0;i<16;i++){
   let a=i*TAU/16,b=(i+1)*TAU/16;const p=[0,.307+.303*Math.sin(a),f+.303*Math.cos(a)],q=[0,.307+.303*Math.sin(b),f+.303*Math.cos(b)];
   L(...p,...q,.026,'#283338');if(i%2===1)L(0,.307,f,...p,.005,'#acb9ba')
  }
  L(0,.307,f,0,.701,side>0?.232:-.46,.025,col)
 }
 L(0,.307,.582,0,.298,.054,.025,col);L(0,.298,.054,0,.914,.298,.028,col);
 L(0,.29,.054,0,.82,-.429,.04,col);L(0,.543,.126,0,.756,-.454,.021,col);
 L(0,.763,-.435,0,1.067,-.419,.026,iron);L(-.271,1.056,-.412,.271,1.056,-.412,.018,iron);
 B(0,.932,.297,.205,.07,.296,'#273135');B(0,.788,-.676,.361,.207,.33,'#3b4950');
 B(0,.905,-.676,.364,.022,.352,steel);B(0,.912,-.679,.308,.023,.269,'#232f38');
 B(0,.58,.579,.074,.112,.41,'#319983');
}
const steel='#a8b2b3';
function stop(k,x,z,side,south){
 const A=side>0?0:PI;
 const {P,B,L,F,A:label}=planar(x,z,A,.074);
 for(let s of [-1,1]){
  B(s*3.241,1.369,-.593,.116,2.71,.142,iron,'solid');
  B(s*2.889,2.178,-.586,.123,1.15,.13,'#80a7aa');
  B(s*3.246,.164,-.594,.322,.315,.28,iron)
 }
 if(!south)northShelter({B,A:label});
 else{
 B(0,2.729,.18,7.66,.152,2.517,'#43747c','solid',true);B(0,2.849,.183,7.822,.094,2.57,steel);
 B(0,2.57,.922,6.846,.073,.122,warm,'litDecor');
 B(0,2.201,-.538,6.561,.438,.163,'#13685f');
 label('hdSmall',south?5:4,0,2.231,-.43,south?2.663:2.227,.443);
 B(0,1.315,-.615,6.39,1.69,.089,'#647f79','clearPane');
 label('hdSmall',south?5:4,0,2.231,-.637,south?2.663:2.227,.443,PI);
 for(let s of [-1,1]){
  B(s*2.317,1.302,-.535,1.415,1.367,.204,pale);
  for(let j=0;j<6;j++){
   let y=.813+j*.174;B(s*2.317,y,-.423,1.289,.019,.021,j%2?'#49867a':'#b9a26b');B(s*2.317,y,-.679,1.289,.025,.023,j%2?'#49867a':'#b9a26b');
   for(let n=0;n<8;n++)B(s*2.317+(n-3.5)*.154,y,-.408,.037,.041,.018,iron)
  }
 }
 }
 k.wall(x,z-side*.581,6.562,.173,2.827);
 k.seat(x,z+.124*side,A,.089);
 plane(x,.093,z,10.4,6.9,'#fff','lightCone');
 const X=x+10.5*side;
 for(let j=0;j<10;j++){
  const u=X+(j-4.5)*.732;
  box(u,.417,z,.173,.664,.211,'#429c87');
  box(u,.776,z,.226,.124,.301,'#e8ece2','fine');
  if(j!==3&&j!==6)bike(u,z-.602*side,A+PI,j)
 }
 k.wall(X,z-.414*side,7.355,1.78,1.186);
 const q=X+4.487*side;
 k.solid(q,1.112,z,.179,2.164,.141,iron);
 box(q,2.219,z,1.697,.562,.154,'#18675b');
 for(let s of [-1,1])labelFace('hdSmall',6,q,2.203,z+s*.091,1.654,.513,s===1?0:PI);
 k.name(south?'育红东路 · 公交站':'黄海东路 · 公交站',x,z,14,6);
}
export function busStops(k){
 stop(k,26.87,5.943,1,false);stop(k,westAxis-33.62,southStopZ,-1,true);
 publicEdges(k)
}
export function southernBridge(k){
 const z=-227.781,axis=westAxis; // South opening is on the western alley, not opposite the main gate.
 for(let s of [-1,1]){
  const x=axis+4.952*s;
  box(x,.263,bridgeZ,.454,.458,23.172,'#d0cbbf');
  for(let i=0;i<=9;i++){
   const v=-228.786-i*2.547;
   box(x,.769,v,.263,1.305,.276,rail);
   box(x,1.428,v,.327,.105,.335,pale);
   if(!i)continue;
   for(let y of [.595,1.111])box(x,y,v+1.273,.225,.205,2.292,pale);
   for(let j=0;j<2;j++){
    let t=v+.711+j*1.108;
    for(let i=0;i<6;i++){
     const pt=f=>[x,.852+.19*Math.sin(f*PI/3),t+.334*Math.cos(f*PI/3)];
     beam(pt(i),pt(i+1),.082,.079,rail,'fine',6)
    }
    box(x,.838,t+.551,.17,.41,.417,pale)
   }
  }
  k.wall(x,bridgeZ,.443,23.051,1.48);
  box(axis+s*4.181,.144,bridgeZ,1.279,.192,23.16,'#eeece3','plaza',3.25);
  k.ramp(axis+s*4.181,bridgeZ,1.28,23.16,.24);
  k.solid(axis+s*4.75,1.571,z,.235,3.141,.258,'#b7bdb8');
  for(let j=0;j<14;j++)box(axis+s*(3.34+j*.17),1.458,z,.039,2.781,.063,steel,'fine');
  for(let y of [.18,1.886,2.65,2.876])box(axis+s*4.388,y,z,2.341,.063,.094,iron,'fine');
  k.wall(axis+s*4.388,z,2.443,.122,2.97);
  strip(axis+s*3.343,-229,axis+s*3.344,-251.61,.107,yellow,'base',.137);
  strip(axis+s*3.343,-230,axis-s*3.343,-241,.1,yellow,'base',.138)
 }
 plane(axis,.122,bridgeZ,10.207,23.414,'#ebe9df','hdPlaster',4.37);
 k.ramp(axis,bridgeZ,10.207,23.414,.122);
 canalRails(k);
 k.solid(axis-7.515,1.342,-226.07,3.666,2.68,3.4,'#ebe8dd','hdLines');
 box(axis-7.515,2.799,-226.07,4.06,.284,3.856,'#225180');
 labelFace('hdPane',5,axis-7.518,1.715,-227.791,2.951,1.381,PI);
 labelFace('hdPane',5,axis-5.669,1.712,-226.07,2.741,1.351,PI/2);
 labelFace('hdSmall',5,axis-7.515,2.668,-228.02,3.232,.428,PI);
 k.name('恒达世纪新城 · 南门',axis,z+1,22,11);
 k.name('南门白栏桥',axis,bridgeZ,11.51,23.05)
}
