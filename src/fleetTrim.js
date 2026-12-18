// Measured from the local orthographic studies in qa/fleetOrtho.cjs.
// Coordinates here are metres, not texture pixels. Both sides of each car
// share their own door outline, window gaskets, catches and lower trim.
import {texture,canvas} from './gfx.js';
const details=[];
const profiles=[
 {
  window:[[-.912,.997],[-.561,1.255],[-.252,1.377],[.255,1.414],[.688,1.39],[1.031,1.314],[1.307,1.164],[1.204,1.035],[.61,1.013],[.074,1.006]],
  seals:[[[.086,1.013],[.192,1.401],.098],[[.986,1.048],[.917,1.335],.039]],
  doors:[[[-.962,.978],[-.908,.868],[-.894,.401],[-.834,.308],[.132,.312],[.093,.98]],[[.132,.312],[.806,.332],[.871,.488],[.952,.68],[1.077,.793],[1.152,1.029]]],
  handles:[[-.074,.889],[.966,.917]], belt:[-.905,.953,1.139,.996], lower:[-.893,.29,.848,.301],
  lip:[.501,.689],opening:[1.429,1.32,.392],fuel:[1.558,.912],head:[.695,.656,.181,.065]
 },{
  window:[[-1.029,.99],[-.817,1.17],[-.553,1.385],[-.316,1.464],[.274,1.474],[.696,1.438],[.951,1.39],[1.263,1.182],[1.148,1.075],[.84,1.047],[.308,1.017]],
  seals:[[[.063,1.003],[.193,1.468],.112],[[.994,1.065],[.891,1.374],.036]],
  doors:[[[-1.011,.972],[-.887,.797],[-.854,.412],[-.803,.302],[.109,.303],[.064,.998]],[[.109,.303],[.758,.319],[.812,.447],[.877,.624],[1.016,.772],[1.111,1.058]]],
  handles:[[-.118,.893],[.874,.935]],belt:[-.996,.942,1.149,1.011],lower:[-.835,.276,.817,.286],
  lip:[.432,.576],opening:[1.226,1.279,.386],fuel:[1.412,.925],head:[.578,.767,.177,.064]
 },{
  window:[[-1.069,1.136],[-.697,1.397],[-.408,1.538],[-.135,1.571],[.529,1.581],[.919,1.56],[1.164,1.48],[1.446,1.309],[1.37,1.254],[.97,1.2],[.354,1.159]],
  seals:[[[.204,1.137],[.294,1.566],.128],[[1.016,1.222],[.931,1.554],.075]],
  doors:[[[-1.034,1.117],[-.969,.988],[-.966,.576],[-.88,.412],[.192,.426],[.203,1.141]],[[.192,.426],[.84,.438],[.898,.609],[1.069,.789],[1.133,.899],[1.14,1.201]]],
  handles:[[.04,1.019],[1.042,1.068]],belt:[-1.053,1.079,1.139,1.16],lower:[-.836,.431,.813,.438],
  lip:[.429,.621],opening:[1.356,1.383,.445],fuel:[1.536,.933],head:[.626,.89,.196,.073]
 }
];
function path(g,coords){
 g.beginPath();g.moveTo(...coords[0]);
 for(let i=1;i<coords.length;i++)g.lineTo(...coords[i])
}
function line(g,points,width,color){
 path(g,points);g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
function polygon(g,points,fill,edge=null,r=.005){
 path(g,points);g.closePath();g.fillStyle=fill;g.fill();
 if(edge){g.strokeStyle=edge;g.lineWidth=r;g.stroke()}
}
function oval(g,x,y,w,h,c){
 g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);g.fillStyle=c;g.fill()
}
function strip(g,x,y,w,h,r,c){
 g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function shade(g,y,a,b,p){
 const s=g.createLinearGradient(0,y,0,y+a);p.forEach((col,j)=>s.addColorStop(j/(p.length-1),col));return s
}
function side(g,id){
 const {window:glass,seals,doors,handles,belt,lower,opening,fuel}=profiles[id];
 for(const d of doors){
  line(g,d.map(([a,b])=>[a-.006,b-.003]),.0051,'#ffffff42');
  line(g,d,.009,'#10161b9c');line(g,d,.0038,'#12181cdb')
 }
 const [x,y,X,Y]=belt;
 line(g,[[x,y],[X,Y]],.004,'#eaf6ff34');
 line(g,[[x,y-.008],[X,Y-.008]],.011,'#11192355');
 line(g,[[lower[0],lower[1]],[lower[2],lower[3]]],.019,id===2?'#1e252a':'#181e225e');
 line(g,[[lower[0],lower[1]+.006],[lower[2],lower[3]+.006]],.0045,'#f5f6ef8c');
 if(id===2){
  line(g,[[-.726,.395],[.72,.4]],.026,'#8b999d');line(g,[[-.726,.401],[.72,.406]],.006,'#eef3f5');
  for(let j=0;j<2;j++){
   const z=j?opening[1]:-opening[0],r=opening[2],pts=[];
   for(let i=0;i<44;i++){
    const a=Math.PI*(i/43);pts.push([z+r*Math.cos(a),.345+r*Math.sin(a)])
   }
   line(g,pts,.032,'#1119217d');line(g,pts,.008,'#192324')
  }
 }
 for(let [x,y] of handles){
  oval(g,x,y,.09,.032,'#0a11195f');oval(g,x,y+.001,.074,.022,'#111820b1');
  strip(g,x-.078,y-.011,.169,.024,.009,'#2c343b');strip(g,x-.074,y-.006,.16,.018,.008,'#819298');
  strip(g,x-.065,y+.003,.148,.006,.003,'#cfdad7');strip(g,x+.063,y-.006,.005,.017,.001,'#1c292b')
 }
 // Thin satin outer gasket, two rubber channels and individual glass panes
 // that sit beneath the shared sky reflection, not on top of it.
 polygon(g,glass,shade(g,glass[0][1],.48,0,['#344452c4','#192934cc','#203240c5']),'#151b20',.024);
 line(g,[...glass,glass[0]],.005,'#718089');
 line(g,[glass[0],...glass.slice(7).reverse()],.012,'#b5c7c9');
 line(g,[glass[0],...glass.slice(7).reverse()],.005,'#e2e6e3');
 g.save();path(g,glass);g.closePath();g.clip();
 for(const [A,B,r] of seals){
  line(g,[A,B],r,'#10171c');line(g,[[A[0]+.024,A[1]],[B[0]+.024,B[1]]],.009,'#44505a');
  line(g,[[A[0]-.007,A[1]],[B[0]-.007,B[1]]],.003,'#6d797f')
 }
 line(g,glass.slice(0,7),.042,'#121d21b0');
 g.restore();
 // Upholstery seen as a soft silhouette through the rear quarter window.
 if(id===2){
  line(g,[[1.298,1.305],[1.129,1.434]],.011,'#c1d3db46');
  for(let k=0;k<4;k++)line(g,[[1.123,1.304+k*.015],[1.237,1.318+k*.015]],.002,'#73828755')
 }
}
function headlights(g,id){
 const [x,y,w,h]=profiles[id].head;
 g.save();g.translate(x,y);
 const opening=[[-w+.007,h*.51],[w-.017,h+.014],[w+.009,h-.021],[w-.009,-.016],[w-.058,-h],[-w+.126,-h*.789],[-w+.042,-.018]];
 polygon(g,opening,'#182631','#111b24',.013);
 g.save();path(g,opening);g.closePath();g.clip();
 const glass=shade(g,-h,h*2,0,['#4d687f','#121e2a','#273849','#7f949b']);g.fillStyle=glass;g.fillRect(-w,-h,w*2,h*2);
 for(let j=-1;j<2;j++){
  const k=.012+j*.082;oval(g,k,-.003,.04,.038,'#172129');oval(g,k,.001,.035,.033,'#a9b4b9');
  oval(g,k,.001,.028,.027,'#324257');oval(g,k-.006,.001,.019,.018,'#bacdd8');oval(g,k-.009,.006,.011,.01,'#f3f7f4')
 }
 for(let j=0;j<13;j++)line(g,[[.102+j*.004,-h],[.117+j*.004,h]],.0018,'#dcecedbf');
 line(g,[[-w+.005,h*.373],[w-.021,h-.003],[w-.04,-.018],[w-.071,-h+.016],[-w+.14,-h+.016]],.015,'#c1d8ea');
 line(g,[[-w+.008,h*.402],[w-.023,h-.005]],.009,'#fbfaff');
 g.restore();g.restore()
}
function front(g,id){
 
 if(id===2){
  const shape=[[-.482,.895],[-.39,.942],[.39,.942],[.482,.895],[.313,.711],[-.313,.711]];
  polygon(g,shape,'#111b22','#2b3b45',.012);
  g.save();path(g,shape);g.closePath();g.clip();
  for(let i=0;i<5;i++){
   const yy=.743+i*.039;
   line(g,[[-.43,yy+.018],[0,yy],[.43,yy+.018]],.017,'#39434b');
   line(g,[[-.43,yy+.023],[0,yy+.005],[.43,yy+.023]],.0042,'#748187');
  }
  for(let j=-7;j<=7;j++)line(g,[[j*.052,.715],[j*.057,.951]],.003,'#1d2428');
  g.restore();
  line(g,[[-.465,.947],[0,.935],[.465,.947]],.014,'#d4dedf');
  oval(g,0,.843,.079,.057,'#bcc8c9');oval(g,0,.843,.071,.049,'#132431');
  line(g,[[-.051,.831],[-.027,.869],[0,.837],[.021,.861],[.048,.832]],.009,'#d9e4e7')
 }
 for(let j of [-1,1]){
  g.save();g.scale(j,1);headlights(g,id);
  if(id===2){
   polygon(g,[[.693,.609],[.76,.614],[.805,.455],[.752,.432],[.691,.478]],'#13212a','#33444d');
   line(g,[[.726,.58],[.761,.471]],.016,'#bad2e1');line(g,[[.723,.583],[.754,.482]],.009,'#f0fbff')
  }
  if(id===1)line(g,[[.018,.719],[.39,.764]],.006,'#334548a1');
  g.restore()
 }
}
export function sideTrim(id){
 if(details[id])return details[id];
 const c=canvas(2048,1024,g=>{
  g.translate(1024,1024);g.scale(400,-400);g.lineCap='round';g.lineJoin='round';
  side(g,id);g.translate(0,1.374);front(g,id)
 });
 const t=texture(c,false);t.name='door seals, chrome & headlamps '+id;return details[id]=t
}
