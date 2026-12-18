// Five aligned walk-in landings. Only the closed cabin changes its deck;
// there is no open shaft, and the painted 1F floor is never lowered.
import {box,post,beam,plane,face,sign,placard,labelFace,chunkGroup,PI,clamp,sites} from './siteKit.js';
import {decks,shaft,deckY,atLift} from './liftPlan.js';
import {liftSound} from './audio.js';
const {x:X,z:Z,front:F,w:W,d:D}=shaft;
const bronze='#996e46',warm='#fff0c6',oak='#956347',metal='#c8b49a',charcoal='#36383b',paper='#eee8dc';
const $=id=>document.getElementById(id);
let trip=null,hooks,completed=0,aperture=1,shown=-9;
const code=n=>n<0?'B1':n+'F';
export function installLift(k,root){
 placard('wyFloors',decks.map(d=>d.tag+'   '+d.label),['#77473a','#786047','#ab695e','#446576','#544353'],'#fff5e4',2,500,110);
 const panel=chunkGroup(()=>{
  box(0,1.37,0,1.048,2.727,.067,metal,'litWall');
  for(let i=-6;i<=6;i++)box(.0789*i,1.35,0,.014,2.67,.07,i%3?'#c1b19d':'#b7a794','litWall');
  for(let s of [-1,1]){
   box(s*.507,1.37,0,.024,2.71,.083,'#655143','litWall');
   box(0,.316,s*.041,.94,.038,.017,bronze,'litWall')
  }
 },false);
 const doors=[];
 for(let [i,{n,tag,label}]of decks.entries()){
  const y=deckY(n);
  const S=(x,h,z,w,b,d,c,m='litWall')=>k.solid(x,y+h,z,w,b,d,c,m);
  const B=(x,h,z,w,b,d,c,m='litWall')=>box(x,y+h,z,w,b,d,c,m);
  S(X,2.077,Z+D*.5-.084,W,4.134,.182,bronze);
  B(X,1.45,Z+1.706,W-.27,2.88,.103,'#737e7d');
  B(X,1.77,Z+1.642,W-.42,1.467,.045,'#a3aaa4','screenGlass');
  B(X,2.94,Z,W,.241,D,oak);
  B(X,2.787,Z,W-.445,.084,D-.46,warm,'litDecor');
  for(let a of [-1,1]){
   const u=X+a*(W*.5-.081);
   S(u,2.038,Z,.163,4.051,D,paper);
   B(u-a*.115,1.416,Z,.055,2.823,D-.288,metal);
   B(u-a*.153,1.419,Z+.319,.048,2.491,1.949,oak,'deckTimber');
   for(let t of [-.702,1.329])B(u-a*.172,1.415,Z+t,.051,2.548,.054,warm,'litDecor');
   B(u-a*.237,.971,Z+.284,.068,.062,2.619,bronze);
   B(u-a*.176,1.501,Z-1.036,.061,1.121,.459,charcoal);
   for(let j=0;j<5;j++)B(u-a*.218,1.081+j*.191,Z-1.036,.028,.107,.173,j===i?'#e9b253':paper,'litDecor');
   S(X+a*1.547,1.536,F,1.022,3.08,.281,bronze);
   B(X+a*1.533,1.405,F-.157,.942,2.791,.053,'#bba17d');
   B(X+a*1.033,1.366,F-.046,.049,2.735,.342,'#6e4a39');
   B(X+a*1.007,1.378,F-.199,.034,2.732,.021,warm,'litDecor');
   B(X+a*1.52,1.384,F-.207,.238,.681,.071,'#53443d');
   for(let q of [-1,1])B(X+a*1.52,1.382+q*.131,F-.252,.123,.092,.032,q===1?warm:'#f6cfa3','litDecor');
   let d=panel.clone();d.position.set(X+a*1.545,y,F+.021);d.name=tag+' · 直梯门';root.add(d);
   doors.push({d,n,a})
  }
  B(X,3.471,F,W,1.362,.362,bronze);
  B(X,2.892,F,2.151,.311,.365,'#493830');
  B(X,3.465,F-.2,3.998,.613,.054,'#724b3e');
  for(let s of [-1,1]){
   const a=s<0?PI:0;
   sign(tag,X,y+2.900,F+.196*s,.61,.281,a,{fg:'#fff1c1',bg:'#282424'});
   if(s<0)labelFace('wyFloors',i,X,y+3.464,F-.24,3.704,.579,a);
   else sign('客 梯   B1 – 4F',X,y+1.725,Z+D*.5+.018,3.493,.687,0,{fg:warm,bg:'#805542'})
  }
  plane(X,y+.018,Z,W-.188,D-.196,'#99846f','mallTile',2.61);
  for(let j=-1;j<=1;j++)B(X,.018,F+.088*j,2.17,.032,.031,metal);
  k.name('吾悦 · '+tag+' 直梯',X,Z,W,D,y);
  k.mark('直梯 · '+tag,X,F-3.614,PI,.139,y)
 }
 // An overhead sign can also be read from the main entrance.
 for(let a of [0,PI]){
  const f=Math.cos(a);
  sign(a?'连心庭    ·    客梯  ←':'客梯  →    家家悦 B1',3.79,3.895,-37.695+f*.095,5.844,.687,a,{fg:'#fff3d7',bg:'#805542'})
 }
 box(3.79,3.895,-37.695,5.892,.726,.175,bronze,'litWall');
 for(let a of [-1,1])post(3.79+a*2.371,-37.695,4.23,.93,.02,bronze,'fine',6);
 k.tick((t,p,Y)=>{
  for(const {d,n,a}of doors){
   d.visible=Math.abs(Y-(deckY(n)+1.6))<4.049;
   d.position.x=X+a*(.521+1.024*aperture)
  }
 })
}
export function liftUI(opt){
 hooks=opt;
 const list=$('liftList');
 for(let {n,tag,label,caption}of decks.slice().reverse()){
  const b=document.createElement('button');b.dataset.deck=n;
  b.innerHTML='<i>'+tag+'</i><span><b>'+label+'</b><small>'+caption+'</small></span><em></em>';
  b.onclick=()=>choose(n);list.appendChild(b)
 }
 $('rideLift').onclick=openLift
}
export function openLift(){
 if(trip||!hooks||hooks.drive.mode)return false;
 const floor=atLift(hooks.p,sites.wy);if(floor==null)return false;
 for(let b of $('liftList').children){
  const here=Number(b.dataset.deck)===floor;
  const guided=Number(b.dataset.deck)===hooks.request();
  b.disabled=here;b.setAttribute('aria-current',String(here));b.classList.toggle('requested',guided);
  b.querySelector('em').textContent=here?'本层':guided?'目的层':''
 }
 $('liftCurrent').textContent=code(floor);
 hooks.screen('lift');
 $('liftList').querySelector('[data-deck="'+(hooks.request()||(floor===-1?1:-1))+'"]').focus({preventScroll:true});
 return true
}
function choose(dest){
 const {p}=hooks,from=atLift(p,sites.wy);
 if(!$('liftPanel').open||from==null||from===dest||!decks.some(d=>d.n===dest))return;
 hooks.screen('');hooks.played();
 const dist=Math.abs(decks.findIndex(d=>d.n===dest)-decks.findIndex(d=>d.n===from));
 trip={from,dest,t:0,changed:false,stop:hooks.reduced?.21:.84+.142*dist,door:hooks.reduced?.12:.57};
 Object.assign(p,sites.wy.world(X,Z+.711),{yaw:0,pitch:.08,vx:0,vz:0,vy:0,gait:0,walk:0,walking:false,air:false,run:false});
 $('hud').classList.add('inLift');shown=-9;liftSound('start',dest>from)
}
export function liftMotion(dt){
 if(!trip)return false;
 const {p}=hooks,q=trip;
 q.t+=dt;
 const t=clamp(q.t<q.stop?1-q.t/q.door:(q.t-q.stop)/q.door,0,1);
 aperture=t*t*(3-2*t);
 if(!q.changed&&q.t>=(q.door+q.stop)*.5){
  q.changed=true;p.h=deckY(q.dest);p.eye=p.h+1.72
 }
 if(q.t>=q.stop&&!q.bell){liftSound('stop',q.dest>q.from);q.bell=true}
 if(q.t>=q.stop+q.door){
  hooks.toast(code(q.dest)+'  ·  '+decks.find(d=>d.n===q.dest).label,1460);
  trip=null;aperture=1;completed++;$('hud').classList.remove('inLift');shown=-9;
  hooks.reached(p)
 }
 return true
}
export function liftCancel(){
 if(!trip)return;
 trip=null;aperture=1;shown=-9;$('hud').classList.remove('inLift')
}
export function liftInput(key){
 if(trip)return true;
 if(!$('liftPanel').open)return false;
 if(key==='KeyQ'){hooks.screen('');return true}
 if(/^(Digit|Numpad)[0-4]$/.test(key)){choose(Number(key.slice(-1))||-1);return true}
 return key!=='Enter'&&key!=='Space'&&key!=='Tab'&&key!=='Escape'
}
export function liftHUD(p,drive){
 const n=trip?8:!drive.mode?atLift(p,sites.wy)||0:0;
 if(shown===n)return;
 const b=$('rideLift');shown=n;
 b.hidden=!n;
 if(n)b.querySelector('span').textContent=trip?(trip.dest>trip.from?'上行  ↑  ':'下行  ↓  ')+code(trip.dest):'乘直梯  ·  '+code(n)
}
export function liftState(){
 if(!hooks)return null;
 let n=atLift(hooks.p,sites.wy);
 if(n==null&&!trip)return null;
 return {floor:code(n),moving:!!trip,to:trip?code(trip.dest):null,door:+aperture.toFixed(2),trips:completed}
}
