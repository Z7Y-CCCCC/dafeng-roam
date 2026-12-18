// Public road geometry and the independently sampled sides of the street.
// Widths and depths are game dimensions, not surveyed measurements.
// See research/civic/coverage/{terrain.py,*/observations.json} for evidence.
import cover from './edgeCover.json';
import {overCanal} from './defengGrade.js';
import {westWidth} from './westBendPlan.js';
import {observedSection} from './observedSection.js';
const widths={21:27.6,280:27.6,31:23,32:23,35:19.7,39:10,40:16.4,48:13.46,49:13.34,
 57:14.12,63:15.7,68:24.1,69:24.1,71:16.5,72:14.8,81:24.2,82:14.7,83:20.6,
 75:16.5,274:16.5,96:6.1,97:5.75,98:5.75,99:5.75,100:5.75,101:5.75,102:5.75,158:7.6,
 105:14,106:14,109:9,110:14.32,115:12,123:14.8,125:14.2,162:14.7,214:14.2,247:14.12};
export function roadWidth(k,w,index,source=k){
 // Distinguish the new four-lane Beixing carriageway from its much
 // narrower 2016 predecessor. See northLinks/bxWidth and the axis log.
 if(k===45)return 15.72;
 if(k===279)return 12;
 if(k===73&&index>=793&&index<=799)return index<=797?6.26:6.62;
 // The concrete lane west of the unrailed ford is visibly narrower
 // than the main road in both redBranch aerials. Width is approximate.
 if(index===991)return 4.63;
 if(index===1211)return 5.6;
 if(index===726)return 8.84;
 if(index===883)return 6.3;
 if(index===668||index===669)return 29;
 if(k===60||k===290)return 22.3;
 if(index===1051)return 14.4;
 if(index>=1018&&index<=1036||index===1268||index===1057)return 18.36;
 if(k===263)return 21;
 const wb=westWidth(k,index,source);if(wb)return wb;
 if(k===1&&index>=40&&index<=41)return 26.6;
 if(k===48&&source===215)return 15.5;
 if(k===28&&source===156)return 10;
 if([137,129,205,245].includes(source))return 5.43;
 if([54,55,56,113,114,116,117,128,195,198,202,233,240].includes(source))return 6.27;
 return widths[k]??w
}
const compact=['l','r','h','p'];
export function sideAt(e,t,side){
 const s=e.sideCodes??cover[e.index];
 if(!s)return 'gg';
 const a=Math.min(s.length-4,Math.max(0,Math.floor(t/e.L*(s.length*.25))*4))+(side>0?2:0);
 return s.slice(a,a+2)
}
export function streetType(e){
 const {k,x,z,w}=e,urban=z> -1940&&z<3040&&x>-1900&&x<5680;
 const s=e.sideCodes??cover[e.index];
 let open=0,green=0,hard=0;
 for(const c of s){if(c==='c'||c==='w')open++;else if(compact.includes(c))hard++;else green++}
 const farm=open>s.length*.48,settled=hard>=s.length*.53;
 let type=!e.id?'lane':farm?'edge':w>=17?'city':'local';
 let lanes=w>=17?2:1,mark=w>=15?'double':w<8.5?'none':'dash',divider='none',edge=w>=8.5;
 let shoulder=0,sidewalk=w<9?2.81:w<14?3.93:5.22,bays=false,cables=0;
 let lamps=w>=16?'paired':w>=10?'single':'few',plant='ordinary',tint=0;
 if(z< -2620||farm&&w<12)sidewalk=2.42;
 if(!e.id&&w<10){mark='none';edge=false;sidewalk=settled?2.24:1.68;lamps=settled?'few':'none';plant='spare'}
 if(urban&&e.w>=17&&[0,1,2,3,4,5,6,7,8,15,16,18,19,20,21,22,23,24,25,26,29,30,31,32,33,34,37].includes(k))divider='white';
 if([0,1,2,3,7,8,21,22,23,24,25,26,31,32,34].includes(k)&&w>=16&&z>-2020&&z<2750)plant='avenue';
 if(k===26&&z>=815&&z<920||k===3&&x>2560&&x<3100){mark='double';divider='none'}
 if(k===20&&z>1220&&z<2130)divider='hedge';
 if(k===20&&z>2300){divider='none';mark='double'}
 if(k===59||k===81||k===281){
  type='trunk';lanes=k===59?2:3;mark='none';divider='steel';
  shoulder=k!==59?.71:1.78;sidewalk=2.44;lamps=k!==59?'median':'long';plant='belt';cables=k!==59?2:0
 }else if(k===68||k===69){
  type='lake';lanes=3;mark='none';divider='lake';lamps='median';plant='lake';sidewalk=5.22
 }else if(k===60){
  type='gateway';lanes=2;mark='none';divider='hedge';lamps='median';plant='belt';sidewalk=3.78
 }else if(k===63){
  lanes=2;mark='double';type='edge';divider='none';cables=1;sidewalk=2.34;plant='belt'
 }else if(k===71){
  type='residential';lanes=2;mark='none';divider='hedge';lamps='median';plant='row';bays=z>51;tint=1
 }else if(k===72){
  type='works';lanes=2;mark='solid';edge=false;plant='belt';lamps='paired';cables=1
 }else if([70,78,79].includes(k)){
  type='works';mark=k===78?'solid':'dash';edge=k===70;lanes=1;
  plant='works';cables=k===70?2:0;sidewalk=k===70?2.46:2.22;lamps=k===70?'paired':'few'
 }else if([76,77,85,86,87].includes(k)){
  type=k===77?'residential':'old';lanes=1;bays=true;
  mark=k===85?'solid':k>=86?'none':'dash';edge=k===77;
  tint=[77,86].includes(k)?1:0;cables=[76,77,86,87].includes(k)?1:0;
  sidewalk=k===77?3.64:k>=86?2.74:3.5;plant=k>=86?'spare':'row';lamps=k>=86?'few':'single'
 }else if([61,62,64,65,66,67,73,74,287].includes(k)){
  type=[66,67].includes(k)?'works':farm?'edge':'local';plant=k===65||k===287?'belt':'row';lamps=w>=13?'paired':'single';
  if(k===62){mark='solid';lanes=1}
  if(k===64){lanes=2;mark='double'}
 }
 // Public street panoramas: west / east transects and the school district.
 if(k===0&&e.index>=4){lanes=3;divider='white';mark='double';plant='avenue'}
 if(k===1&&x>=4930){lanes=3;divider='hedge';mark='none';plant='belt';lamps='median'}
 if(k===2||k===3||k===7||k===9){lanes=2;mark='double';divider='none'}
 if(k===3&&x>3925){type='edge';plant='row';lamps='single'}
 if(k===4){type='arterial';divider='steel';mark='none';lanes=3;lamps='median';plant='belt';shoulder=2.72}
 if(k===5||k===6){type='arterial';divider='hedge';lanes=3;mark='none';lamps='median';plant='belt';shoulder=1.33}
 if(k===10){mark=x<4020?'worn':'double';lanes=x<4020?1:2;edge=x>=4020;plant=x<4020?'row':'belt'}
 if(k===11||k===12){bays=true;type='old';mark='solid';edge=false;plant='row'}
 if(k===13){lanes=2;mark='double';plant='belt';cables=1}
 if(k===14){lanes=1;mark='worn';cables=1;bays=true;plant='row'}
 if(k===15){lanes=1;mark='dash';divider='none';shoulder=2.18;plant='row';cables=2;type='edge';sidewalk=3.18}
 if(k===16){lanes=3;mark='double';divider='none';plant='belt'}
 if(k===17){lanes=2;mark='none';divider='hedge';lamps='median';plant='belt'}
 if(k===18||k===19||k===20&&z<2300){lanes=3;divider='hedge';mark='none';lamps='median';plant='belt'}
 if(k===20&&z>2300){lanes=2;cables=1;plant='row'}
 if(k===21||k===22||k===280){lanes=3;divider=z>2300?'none':'white';mark='double';plant='avenue'}
 if(k===23){lanes=3;divider='white';mark='double'}
 if(k===24){lanes=2;divider='white';mark='double'}
 if([277,278,279].includes(k)){mark='dash';divider='none';lanes=1;edge=true;type='works';plant='works';sidewalk=2.21}
 if(k===279){shoulder=2.26;sidewalk=2.21;lamps='none'}
 if(k===39){type='works';mark='none';edge=false}
 if(k===276){type='old';mark='none';edge=false;lamps='few';plant='spare';bays=true;sidewalk=2.31}
 if(!e.id&&farm){type='edge';plant='spare';lamps='none';edge=false;mark='none';sidewalk=1.58}
 return observedSection(e,{type,lanes,mark,divider,edge,shoulder,sidewalk,lamps,plant,bays,cables,tint,farm,settled,green:green/s.length})
}
export function lanePosition(e,i=0,direction=1){
 if(e.lakeArm)return e.lakeOffset;
 const s=e.profile;
 if(e.oneWay)return e.slip||s.lanes===1?0:(i+.5-s.lanes*.5)*(e.w-.44)/s.lanes;
 // Traffic Estate west alley: cars stand parallel to the EAST wall.
 // The drivable corridor is asymmetric. Keep the two tracks apart and
 // keep the northbound right mirror out of the parked row. No change to
 // the measured kerbs, the parking solids, or the width of the junction.
 if(e.index===1211)return direction<0?.513:1.567;
 return s.lane0+(i+.5)*(s.lane1-s.lane0)/s.lanes
}
// Junctions with two continuing arms are bends rather than intersections.
// Offsetting along their bisector produces a shared endpoint for every stripe.
export function joinProfile(e,v){
 if(v.links.length!==2)return 0;
 const a=v.links.find(q=>q.e!==e);
 if(!a||e.w!==a.e.w)return 0;
 const dx=(a.to.x-v.x)/a.e.L,dz=(a.to.z-v.z)/a.e.L,sign=v===e.a?1:-1;
 const dot=-sign*(dx*e.u+dz*e.v);if(dot<.748)return 0;
 const m=(dx*e.v-dz*e.u)/(1+dot);
 return Math.abs(m)*(e.w*.5+5.3)>Math.min(a.e.L,e.L)*.45?0:-sign*m
}
export function roadPoint(e,t,lat=0){
 if(!lat)return e.point(t,lat);
 let d=t;
 if(t<.001)d+=e.joinA*lat;
 else if(t>e.L-.001)d+=e.joinB*lat;
 return e.point(d,lat)
}
export function vergeAt(e,t,side){
 const c=sideAt(e,t,side),p=e.profile;
 const tree=c.includes('t'),brush=c.includes('b'),front=c[0],field=front==='c',waterside=front==='w';
 const built=compact.includes(front),back=compact.includes(c[1]);
 const mapped=p.plant==='avenue'||p.plant==='lake'||p.plant==='belt'||p.plant==='row';
 if(p.renmin||overCanal(e,t,8)||e.source===255)return {tree:false,brush:false,field:false,waterside,built,back,density:p.renmin?.37:0,second:false,bays:false,beds:false};
 // Use the independently sampled near and far sides. An open field on
 // one side does not justify planting over the other side's forecourt.
 if(p.context&&(!e.id||p.terrainVerge)){
  const k=p.context,bank=k==='bank'||k==='parkEdge',dense=k==='old'||k==='lane',
   scarce=k==='open'||k==='nursery'||k==='village',yard=k==='office'||k==='estate'||k==='school';
  const open=field||waterside||front==='g',natural=tree||brush;
  const density=front==='t'?.985:front==='b'?.82:waterside?.073:field?(tree?.63:.04):
   dense?(built?.115:.174):scarce?(natural?.68:.051):bank?(natural?.96:.26):yard?(built?.366:.564):natural?.84:k==='works'?.273:.208;
  return {tree,brush,field,waterside,built,back,density,second:!dense&&!built&&!waterside&&natural,
   bays:!open&&built&&!scarce&&!bank&&p.bays,beds:!open&&natural&&!dense&&!scarce}
 }
 return {tree,brush,field,waterside,built,back,
  density:tree?.985:waterside?.19:p.plant==='spare'?(built?.225:.125):mapped?(field?.67:.936):brush?.905:field?.22:built?.653:.427,
  second:tree||brush||mapped&&p.plant==='belt'&&!built,
  bays:!field&&!waterside&&(built||back)&&p.type!=='trunk'&&p.type!=='lake'&&p.type!=='edge'&&p.type!=='works',
  beds:!field&&!waterside&&(tree||brush||mapped||p.type==='works')
 }
}
