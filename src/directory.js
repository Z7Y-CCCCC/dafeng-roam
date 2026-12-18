import {theatreAt,cinemaSeat} from './screenings.js';
import {roomAt,rooms,roomPoint} from './teaching.js';
import {objectAt,initKeepsakes,openPaper} from './keepsakes.js';
import {wayMode,walkingMode} from './guide.js';
import {turnPage} from './audio.js';
import {sim} from './gfx.js';
import {sites} from './town.js';
const $=s=>document.getElementById(s);
const titles=['自习与研习','高一','高二','高三'];
let grade=1,last=null,seated=null,hooks,hall=null,bench=null,diner=null;
export function diningAt(p){
 if(p.air||p.h<-.23)return null;
 let first=null,best=.86**2;
 for(const s of [sites.wy,sites.ml]){
  if(!s.dining||s.gap(p.x,p.z)>0)continue;
  for(const b of s.dining){
   if(Math.abs(p.h-b.h)>.24)continue;
   const d=(p.x-b.approach.x)**2+(p.z-b.approach.z)**2;
   if(d>=best)continue;
   first=b;best=d
  }
 }
 return first
}
export function benchAt(p){
 if(p.h>1.45||p.h<-.35||p.air)return null;
 let best=null,cost=4.1;
 for(const s of [sites.sa,sites.sd,sites.yx]){
  if(!s.seats||Math.abs(p.x-s.center.x)>s.w*.5+3||Math.abs(p.z-s.center.z)>s.d*.5+3)continue;
  for(const b of s.seats){
   const x=p.x-b.x,z=p.z-b.z,d=x*x+z*z;
   if(d>cost||Math.abs(p.h-b.y)>.52||x*b.dx+z*b.dz<-.39||Math.abs(x*b.dz-z*b.dx)>1.73)continue;
   cost=d;best=b
  }
 }
 return best
}
const bookmarks=()=>rooms.filter(q=>q.mark).sort((a,b)=>a.mark-b.mark);
export function initDirectory(context){
 hooks=context;
 initKeepsakes();
  $('oldClasses').innerHTML='<div class="oldLabel"><i></i>旧课表</div>'+bookmarks().map(r=>'<button data-room="'+r.id+'">'+r.name+'</button>').join('');
  $('oldClasses').addEventListener('click',go);
 $('gradeTabs').innerHTML=[1,2,3,0].map(i=>'<button data-grade="'+i+'">'+titles[i]+'</button>').join('');
 for(const b of $('gradeTabs').children)b.onclick=()=>{grade=Number(b.dataset.grade);build()};
 $('roomRows').addEventListener('click',go);
 $('instantRoom').onclick=()=>roomMode(false);$('walkRoom').onclick=()=>roomMode(true);
 $('roomsBtn').onclick=()=>hooks.screen('rooms');$('mapRooms').onclick=()=>hooks.screen('rooms');
 $('toMap').onclick=()=>hooks.screen('map');
 $('sitBtn').onclick=toggleSeat;$('readBtn').onclick=takeBook
}
function go(e){
 const b=e.target.closest('[data-room]');if(!b)return;
 const r=rooms.find(q=>q.id===b.dataset.room);if(r)hooks.travel(r.dest)
}
function roomMode(walk){
 wayMode(walk);
 $('instantRoom').setAttribute('aria-pressed',String(!walk));$('walkRoom').setAttribute('aria-pressed',String(walk))
}
function build(){
 const rows=$('roomRows');rows.innerHTML='';
 const target=last?.id;
 for(const b of $('gradeTabs').children)b.setAttribute('aria-pressed',String(Number(b.dataset.grade)===grade));
 for(let n=1;n<=4;n++){
  let group=rooms.filter(r=>r.grade===grade&&r.floor===n).sort((a,b)=>a.code-b.code);
  const row=document.createElement('div');row.className='classRow'+(grade?'':' extras');
  row.innerHTML='<div class="storey"><strong>'+n+'</strong>楼</div><div>'+group.map(r=>{
   const label=grade?r.number+' 班':r.name;
   return '<button aria-label="'+r.name+'，'+n+'楼" class="'+(r.id===target?'now ':'')+(r.mark?'marked':'')+'" data-room="'+r.id+'"><span>'+label+'</span></button>'
  }).join('')+'</div>';
  rows.append(row)
 }
}
export function openDirectory(walk){
 if(last)grade=last.grade;build();roomMode(walk)
}
export function deskFrame(p,riding=false){
 const next=roomAt(p.x,p.z,p.h);
 const cinema=!riding&&theatreAt(p);
 const rest=riding?null:benchAt(p);
 const table=riding?null:diningAt(p);
 if(next!==last||hall!==cinema||rest!==bench||table!==diner){
  last=next;hall=cinema;bench=rest;diner=table;if(seated)seated=null;
  $('deskActions').hidden=!next&&!cinema&&!rest&&!diner;$('sitBtn').hidden=false;
  if(cinema||rest||diner){$('readBtn').hidden=true;setButton();return}
  if(!next)return;
  const item=objectAt(next);
  $('readBtn').hidden=!item;
  if(item)$('readBtn').querySelector('span').textContent=item.label;
  setButton()
 }
}
function setButton(){
 $('sitBtn').querySelector('span').textContent=seated?'起身':hall?'坐下观影':bench?'坐下休息':diner?'在桌边坐下':'坐下';
 $('sitBtn').setAttribute('aria-pressed',String(!!seated))
}
export function stand(restore=true){
 if(!seated)return;
 const old=seated;seated=null;setButton();
 if(restore){hooks.p.yaw=old.yaw;hooks.p.pitch=old.pitch}
}
export function toggleSeat(){
 const {p}=hooks;if(!last&&!hall&&!bench&&!diner||p.air)return;
 if(seated){stand();hooks.refresh();return}
 hooks.release();hooks.end();hooks.played();
 if(diner){
  seated={x:diner.x,y:diner.eye,z:diner.z,dining:true,yaw:p.yaw,pitch:p.pitch};
  p.yaw=diner.yaw;p.pitch=diner.pitch;setButton();hooks.refresh();return
 }
 if(bench){
  const b=bench,side=Math.max(-.61,Math.min(.61,(p.x-b.x)*b.dz-(p.z-b.z)*b.dx));
  seated={x:b.x+b.dz*side+.086*b.dx,z:b.z-b.dx*side+.086*b.dz,y:b.y+1.269,bench:true,yaw:p.yaw,pitch:p.pitch};
  p.yaw=b.yaw;p.pitch=.024;setButton();hooks.refresh();return
 }
 if(hall){
  seated=cinemaSeat(hall,p);p.yaw=seated.watchYaw;p.pitch=seated.watchPitch;
  setButton();hooks.refresh();return
 }
 // The visitor stays attached to the aisle so standing up can never leave
 // them inside a desk collider. Only the seated eye is moved into the chair.
 const r=last,lounge=r.style>=5;
 const [x,y,z]=lounge?roomPoint(r,70.65,-125.61,1.401):roomPoint(r,68.886,-123.204,1.377);
 seated={x,y,z,room:r.id,yaw:p.yaw,pitch:p.pitch};
 p.yaw=r.dir*1.554;p.pitch=objectAt(r)?-.299:-.089;
 setButton();hooks.refresh()
}
export const seatedEye=()=>seated;
export function takeBook(){
 const item=objectAt(last);
 if(!item)return;
 openPaper(last.mark,turnPage);hooks.screen('paper')
}
export const deskState=()=>({seated:!!seated,readable:!!objectAt(last)});
