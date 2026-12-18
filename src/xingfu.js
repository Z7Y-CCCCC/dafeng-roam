// Xingfu: low walk-ups, sheltered stairs, the path opposite the school,
// local shops along Jianye, and the public north entrance. No home interiors.
import {alignedCrowns} from './residentialCanopy.js';
import {PI,TAU,seeded,sign,plane,box,quad,beam,post,face,strip,oval,ring,ao,shade,hip,labelFace} from './siteKit.js';
import {jianyeCorner} from './alleyLife.js';
import {planar,bikeRow,scooter,parked} from './streetLife.js';
import {bush,hedge,porchLight} from './homeGarden.js';
const ivory='#eeeae0',grey='#777a72',iron='#42545a',lamp='#ffedbf',green='#41746c',warm='#b65d44';
const tones=['#e4dece','#f1e6c9','#e0dfda','#ede8df','#e3ded0','#f4e5d0'];
const paint=['#bb8264','#83999b','#b27a59','#839990','#ab8569','#667d89'];
function northGate(k,x,z){
 // The pictured north entrance has a dark glazed tiled wall, gold characters
 // and a relieved opening. Abutments stay off the OSM through lane.
 const brick='#884034',rim='#ae684e',stone='#ddd1b9',slate='#454e55',A=5.54,t=1.236;
 const left=9.46,right=9.1,base=3.83;
 for(let s of [-1,1]){
  let w=(s<0?left:right)-A,U=x+s*(A+w*.5);
  k.solid(U,3.071,z,w,6.154,t,brick,'laneChip',3.3);
  k.solid(U,.338,z,w+.191,.642,t+.214,'#716965','hdStone',3.1);
  box(U,5.71,z,w+.275,.157,t+.231,rim);
  const postX=x+s*(A+w-.34);
  box(postX,3.388,z,.78,6.775,1.74,brick,'laneChip',3.281);
  box(postX,6.82,z,1.13,.232,1.914,stone);
  box(postX,6.986,z,.9,.121,1.68,slate);
  box(postX,3.335,z-.905,.155,5.983,.081,'#d19a59','fine');
  box(U,2.082,z-.671,2.62,1.631,.123,grey);
  face(U,2.082,z-.746,2.52,1.53,'#fff','hdNotice',PI);
  for(let j of [-1,1])box(U+j*1.208,1.055,z-.786,.063,1.988,.096,iron);
  box(U,3.096,z-.792,2.93,.115,.563,'#ced1c4');
  box(U,3.035,z-.948,1.942,.047,.078,lamp,'litDecor');
  plane(U,.069,z-1.48,5.148,4.36,'#fff','lowAO');
  box(U,4.89,z-.723,1.11,.721,.185,'#314245');
  labelFace('laneNotice',s===1?1:3,U,4.89,z-.825,1.04,.691,PI);
  plane(U,.087,z-1.86,9.7,9.7,'#fff','lightCone')
 }
 const rise=u=>base+1.468*Math.sqrt(Math.max(0,1-u*u));
 for(let i=0;i<24;i++){
  let a=i/12-1,b=(i+1)/12-1,L=x+A*a,R=x+A*b,y=rise(a),h=rise(b);
  for(let s of [-1,1]){
   let F=z+s*t*.5;
   quad([[L,y,F],[R,h,F],[R,6.381,F],[L,6.381,F]],brick,'two');
   quad([[L,y-.028,F+s*.025],[R,h-.028,F+s*.025],[R,h+.179,F+s*.025],[L,y+.179,F+s*.025]],stone,'two')
  }
  quad([[L,y,z-.63],[R,h,z-.63],[R,h,z+.63],[L,y,z+.63]],stone,'two');
  if(i>1&&i<22)beam([L,y-.021,z-.58],[R,h-.021,z-.58],.036,.036,lamp,'litDecor',5)
 }
 box(x,6.528,z,18.268,1.965,1.32,brick,'laneChip',3.217);
 box(x,7.556,z,18.543,.227,1.569,stone);
 box(x,7.728,z,18.718,.122,1.715,slate);
 for(let s of [-1,1]){
  sign('幸福小区',x,6.538,z+s*.685,9.268,1.975,s===1?0:PI,{gold:true,font:'KaiTi, STKaiti, "Microsoft YaHei", serif'});
  for(let m of [-1,1])box(x+m*6.341,6.509,z+s*.677,2.535,.042,.043,'#d6b373','litDecor')
 }
 for(let side of [-1,1]){
  for(let j=0;j<3;j++){
   let X=x+side*(4.117+j*.562);
   post(X,z-1.231,.037,.732,.078,'#727175','fine',8);
   post(X,z-1.231,.496,.117,.083,'#efd15d','litDecor',8);k.circle(X,z-1.231,.087,.836)
  }
 }
 // Notice rail, the bicycle basket area and a small blue address plate.
 sign('金丰南大街  4号',x-7.225,3.592,z-.741,2.234,.535,PI,{bg:'#20527c'});
 for(let side of [-1,1]){
  let U=x+side*6.37;
  for(let i=0;i<3;i++){let v=z-11.747-i*14.8; k.tree(U+side*(i===0?1.092:0),v,9.193+i*.579,3.521);box(U+side*(i===0?1.092:0),.059,v,1.41,.122,1.41,'#9a9486','walk',1.476)}
 }
}
function weather(k,b,j){
 const {x,z,w,d,h}=b,N=Math.max(2,Math.round(w/15.6)),dx=w/N,f=z+d*.5,u=z-d*.5,levels=h>13.4?5:4,H=1.391+levels*2.98;
 const c=tones[(j*7)%tones.length],e=paint[(j*7+3)%paint.length],r=seeded(50318+b.roof);
 k.wall(x,z,w,d,H+.312);
 box(x,H*.5,z,w,H,d,c,j%4===1?'laneChip':'hdPlaster',j%4===1?3.48:4.137);
 box(x,.735,z,w+.173,1.47,d+.173,'#a9a79f','hdStone',4.166);
 box(x,1.482,z,w+.235,.131,d+.239,ivory);
 box(x,H-.491,z,w+.266,1.067,d+.276,e,'laneChip',3.97);
 box(x,H+.124,z,w+.552,.248,d+.648,'#f4f2e8');
 if(j%5!==3)hip(x,H+.334,z,w,d,1.57+d*.044,['#765c4f','#925849','#787476','#844f43'][j%4]);
 else{
  box(x,H+.344,z,w+.138,.216,d+.127,'#b5ad9d');
  box(x,H+.976,z,.24*w,1.19,3.618,c)
 }
 plane(x,.009,z,w+1.896,d+2.63,'#c5c3b4','laneRoad',4.773);
 for(let s of [-1,1]){
  const X=x+s*(w*.5+.072),a=s*PI*.5;
  box(X,H*.5,z,.211,H-.561,2.363,e,'laneChip',3.357);
  for(let t=0;t<levels;t++){
   const y=2.885+t*2.98;
   labelFace('hdPane',2+(j+t)%11,X+s*.124,y,z,1.268,1.57,a);
   box(X+s*.19,y-.862,z,.334,.118,1.471,ivory,'fine')
  }
  let label=b.label?.split(' / ')[s>0?1:0]||b.label?.split(' / ')[0];
  if(label){
   box(X+s*.08,3.412,z-2.362,.122,1.167,1.315,ivory,'fine');
   labelFace('laneNumber',Number(label)-1,X+s*.153,3.412,z-2.362,1.26,1.111,a)
  }
 }
 for(let n=0;n<N;n++){
  const X=x+(n+.5)*dx-w/2,B=Math.min(dx*.335,4.797),Y=H-.331;
  // A darker band indicates the half-floor stair landings.
  box(X,Y*.5,u-.347,2.975,Y,.81,e,'laneChip',3.728);
  k.wall(X,u-.36,3.021,.83,H);
  box(X,1.173,u-.792,1.986,2.364,.192,iron);
  labelFace('hdDoor',(n+j)%3,X,1.218,u-.898,1.794,2.226,PI);
  box(X,2.577,u-.93,3.492,.198,2.406,ivory);
  box(X,2.694,u-.94,3.616,.049,2.468,green);
  box(X,2.482,u-1.947,1.614,.061,.079,lamp,'litDecor');
  box(X,.074,u-1.247,2.61,.142,.927,'#c3bca8','wall',3.06);
  box(X,.054,u-1.799,2.826,.096,.374,'#d3cfc1');
  plane(X,.055,u-1.917,5.66,4.174,'#fff','lowAO');plane(X,.078,u-2.46,6.22,6.84,'#fff','lightCone');
  if(b.label){const no=Number(b.label.split(' / ')[n<Math.ceil(N/2)?0:1]||b.label);
   labelFace('laneNumber',no-1,X-1.212,1.923,u-.795,.442,.398,PI)}
  for(let t=0;t<levels;t++){
   const y=1.438+t*2.98;
   labelFace('hdPane',15,X,y+2.104,u-.786,1.76,1.484,PI);
   box(X,y+1.29,u-.836,1.934,.111,.281,ivory,'fine');
   labelFace('hdPane',t%4+5,X,y+1.544,f+.026,dx*.137,1.604);
   for(let s of [-1,1]){
    let U=X+s*dx*.25,id=~~(r()*63);
    labelFace('hdPane',t<1?id%6:id%14,U,y+1.527,u-.049,dx*.194,1.573,PI);
    box(U,y+.681,u-.153,dx*.206,.128,.331,'#f3e9de','fine');
    const V=X+s*dx*.419;
    labelFace('hdPane',(j+t+n)%14,V,y+1.537,u-.053,dx*.082,1.42,PI);
    // Projecting glazed winter balconies, contrasting skirting and stepped ends.
    box(U,y+1.398,f+.383,B,2.786,.875,ivory);
    box(U,y+.431,f+.861,B+.062,.86,.145,id%8===0?'#8f9e9a':e,'laneChip',2.803);
    box(U,y+.864,f+.837,B+.163,.146,.348,ivory,'fine');
    box(U,y+2.834,f+.637,B+.352,.181,1.491,ivory,'fine');
    labelFace('hdPane',t<1?id%4:5+id%10,U,y+1.849,f+.849,B-.192,1.811);
    for(let v of [-1,1])labelFace('hdPane',(id+3)%14,U+v*(B*.5+.026),y+1.843,f+.453,.748,1.82,v*PI*.5);
    if(!t)k.wall(U,f+.443,B,.945,H)
   }
  }
 }
 k.detail(x,z,6,77,42,()=>{
  for(let n=0;n<N;n++){
   const X=x+(n+.5)*dx-w/2;
   let y=H+(j%5===3?.508:2.643);
   box(X,y+.268,z,.155,1.05,1.62,grey,'fine');
   beam([X-.912,y+.951,z-.631],[X+.912,y+.951,z-.631],.23,.23,'#bbbfbe','fine',8);
   quad([[X-.894,y+.951,z-.621],[X+.894,y+.951,z-.621],[X+.894,y-.343,z+.984],[X-.894,y-.343,z+.984]],'#336377','two');
   for(let u0 of [-.74,-.44,-.14,.16,.46,.76])beam([X+u0,y+1.051,z-.632],[X+u0,y-.259,z+.982],.071,.071,'#4a6878','fine',4);
   const m=X+1.982;
   box(m,1.524,u-.191,.864,.992,.261,green,'fine');
   for(let l=0;l<4;l++)for(let v of [-1,1]){let Y=1.171+l*.235,V=m+v*.204;
    box(V,Y,u-.329,.401,.217,.05,'#b0beb2','fine');box(V,Y+.058,u-.359,.276,.036,.022,'#41483f','fine')}
   for(let s of [-1,1]){
    const V=X+s*dx*.48;
    post(V,u-.142,.165,H-.315,.057,'#e2ddd2','fine',5);
    post(V,f+.099,.059,H-.258,.058,'#b7b8b6','fine',5);
    for(let t=0;t<levels;t++){
     const y=1.396+t*2.98,XX=X+s*dx*.25;
     if(r()>.33){
      box(V-s*.689,y+.582,u-.338,.888,.558,.52,'#dad7cd','fine');
      labelFace('hdBox',~~(r()*4),V-s*.689,y+.582,u-.608,.87,.541,PI);
      box(V-s*.68,y+.242,u-.296,.943,.109,.547,iron,'fine')
     }
     if(r()>.68){
      let v=f+1.499;
      for(let n of [-1,1])beam([XX+n*1.11,y+2.21,v-.601],[XX+n*1.11,y+2.21,v],.016,.016,iron,'fine',4);
      box(XX,y+2.21,v,2.429,.024,.029,grey,'fine');
      for(let l=-1;l<=1;l++){
       let U=XX+l*.706,C=['#d2c49c','#d6dfe6','#fff9e6','#a14d44','#5b7895'][~~(r()*5)];
       box(U,y+1.809,v,.491,.759,.042,C,'fine');
       if(l===0)box(U,y+2.039,v+.012,.921,.209,.043,C,'fine')
      }
     }
    }
   }
  }
 })
}
function jianye(k,b,j){
 const {x,z,w,d,h}=b,H=3.868+3.075*Math.max(3,Math.round((h-3.87)/3.08)),f=x+w/2,wall=tones[j%6];
 k.solid(x,H*.5,z,w,H,d,wall,'laneChip',3.471);
 for(let a of [-1,1]){
  face(x,1.933+H*.5,z+a*(d/2+.042),w-.147,H-3.917,wall,'tenement0',a===1?0:PI,Math.round(w/3.131)/6,Math.round((H-3.887)/3.075)/6);
  face(x+a*(w*.5+.042),H*.5+1.94,z,d-.135,H-3.93,wall,'tenement0',a*PI/2,Math.round(d/3.74)/6,Math.round((H-3.887)/3.075)/6)
 }
 box(x,H+.146,z,w+.385,.288,d+.484,ivory);
 const N=Math.max(2,Math.round(d/6.714)),S=d/N;
 for(let i=0;i<N;i++){
  let Z=z+(i-(N-1)/2)*S,id=[27,6,29,1,24,10,4,13,19,11,2,9][(i+j*3)%12];
  labelFace('shoprow',(i*4+j+8)%27,f+.088,1.641,Z,S-.07,3.211,PI/2);
  box(f+.124,3.381,Z,.43,1.009,S-.032,iron);

  box(f+.754,2.752,Z,1.375,.121,S-.094,i%2?green:ivory);
  box(f+1.418,2.678,Z,.047,.051,S-.17,lamp,'litDecor')
 }
}
export function buildXingfu(k,model){
 const {P,rows,mark,walk}=model;
 let j=0;
 for(let b of rows)if(b.kind==='home')weather(k,b,j++);else jianye(k,b,j++);
 northGate(k,...P(2201.9,107.6));jianyeCorner(k,P,rows);
 // Only the crown masses inside the four mapped road edges are visible.
 alignedCrowns(k,P);
 k.name('幸福小区 · 中央环路',...P(2167.2,279.8),61,58.6);
 k.name('幸福小区 · 北门',...P(2202,103),18.061,26);
 k.name('幸福小区 · 金丰路巷口',...P(2041,276),75,20.5);
 k.name('幸福小区 · 建业南路口',...P(2287,282),53,15.1);
 mark('北门 · 金字拱门',2207.47,94.73,-2.755,.159);
 mark('南北巷 · 北段',2202.12,126.62,3.118,.081);
 mark('幸福小区 · 西巷路口',2133.8,280.16,-1.536,.073);
 mark('幸福小区 · 中央环路',2168.16,251.13,3.03,.056);
 mark('幸福小区 · 中段楼前',2143.66,219.02,2.344,.239);
 mark('金丰南大街 · 三中对面',2021.13,275.81,-1.549,.02);
 mark('楼下 · 单元门与信箱',2157.82,186.92,2.76,.092);
 mark('小区南排 · 一楼外',2214.76,406.63,.207,.325);
 mark('建业南路 · 东口',2306.7,282.4,-1.582,.054);
 mark('西巷 · 沿街门窗',2105.36,278.42,2.786,.035);
 mark('东巷 · 沿街门窗',2310.18,280.71,-2.874,.017);
 mark('东口 · 随缘早餐店',2301.81,282.65,-.383,.069);
 walk(4,[2200.38,119.6],[2199.337,197.92],[2199.31,249.763]);
 walk(4,[2036.86,277.15],[2073.14,278.6],[2127.35,280.6]);
 walk(3,[2133.6,195.14],[2133,228.63],[2135.76,249.83],[2134,280.19],[2133.55,304.49]);
 walk(3,[2135.21,277.8],[2135.93,252.12],[2137.75,251.26],[2168.61,252.17],[2198.54,253.07],[2199.47,280.55]);
 walk(3,[2134.35,298.16],[2134.32,305.13],[2136.84,306.26],[2161.88,307.02],[2197.86,307.91],[2199.32,305.29],[2199.88,284.28]);
 walk(3,[2192.671,310.61],[2192.63,365],[2193.24,376.32],[2248.07,376.176]);
 walk(3,[2201,283.979],[2255.83,283.14],[2311.03,281.684])
}

