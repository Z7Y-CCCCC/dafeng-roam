import {markSVG,markPaths} from './landmarkMarks.js';
import {pools,footprints,hedges,roads,trees,points,area,mapPolys} from './layout.js';
import {track,gym} from './sports.js';
import {fzCourts,fzRacket,fzApron} from './schoolPlan.js';
const $=id=>document.getElementById(id),ns='http://www.w3.org/2000/svg';
const patch=(tag,attrs,text)=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'>'+(text||'')+'</'+tag+'>';
const rect=(x,z,w,h,fill,rx=0,attrs={})=>patch('rect',{x:x-w/2,y:z-h/2,width:w,height:h,rx,fill,...attrs});
const dot=(x,y,r,fill,attrs={})=>patch('circle',{cx:x,cy:y,r,fill,...attrs});
const line=(x,y,X,Y,col,w=1)=>patch('line',{x1:x,y1:y,x2:X,y2:Y,stroke:col,'stroke-width':w});
const label=(t,x,y,size,color,attrs={})=>patch('text',{x,y,fill:color,'font-size':size,'text-anchor':'middle',...attrs},t);
let travel;
export function createMap(jump){
 travel=jump;
 const m=$('atlasSVG');let v='';
 v+=rect(-119,-183,550,480,'#dbe8df');
 for(let i=-440;i<=160;i+=24)v+=line(i,-425,i,55,'#e5eee6',.68);
 for(let j=-417;j<=50;j+=24)v+=line(-395,j,175,j,'#e5eee6',.68);
 v+=rect(-119,-193.5,482,387,'#b3d3ae',6,{stroke:'#779f85','stroke-width':1.25});
 v+=rect(0,-89,85,92,'#f3efe0',13)+rect(0,-39,34,60,'#f4efe2',2)+rect(0,-210,53,111,'#ebede0',2);
 v+=rect(0,-117,172,23,'#efeade',1)+rect(-116,27,523,16,'#b6c8c1',1);
 v+=line(-380,27,157,27,'#f3f5e9',1);
 for(const [x,z,w,d,k]of roads)if(z<14&&w<500)v+=rect(x,z,w,d,k==='street'?'#eee9dc':'#f9f5ec',1);
 for(const p of pools)v+=patch('polygon',{points:p.map(pt=>pt.join(',')).join(' '),fill:'#78b9c1',stroke:'#d2e9e1','stroke-width':'2','stroke-linejoin':'round'});
 for(let s of [-1,1]){v+=rect(64*s,-263,49.3,24.5,'#8ebc8b');v+=rect(64*s,-151.4,49.3,24.5,'#ede6d6');v+=dot(75.25*s,-262.6,4.63,'#c9c5b7')}
 for(const p of mapPolys)v+=patch('polygon',{points:p.map(pt=>pt.map(t=>t.toFixed(1)).join(',')).join(' '),fill:'#f9f4df'});
 for(const [x,z,r]of trees){
  if(x<-360||x>120||z<-387||z>0)continue;
  v+=dot(x,z,Math.min(5,r*.95),'#7fb186',{opacity:.83})
 }
 for(const [x,z,w,d]of hedges)v+=rect(x,z,w,d,'#82af76',1);
 for(const [x,z,r]of fzCourts)v+=rect(x,z,15*r,28*r,'#568c79',1.2,{stroke:'#e5efdf','stroke-width':.8});
 v+=rect(...fzApron,'#6da48d')+rect(...fzRacket,'#af88ac')+rect(fzRacket[0],fzRacket[1],10.9,23.8,'#498e76',.23,{stroke:'#fff5e6','stroke-width':.46});
 const {x,z,r,l,lanes,width}=track,R=r+lanes*width;
 v+=rect(x,z,2*R,2*l+2*R,'#c67d66',R);
 v+=rect(x,z,2*(R-4),2*l+2*(R-4),'none',R-4,{stroke:'#ffd2b7','stroke-width':.92});
 v+=rect(x,z,2*r,2*l+2*r,'#6fa578',r);
 v+=rect(x,z,63.4,103,'#72b081',.45,{stroke:'#f0efdd','stroke-width':1.22});
 v+=line(x-32,z,x+32,z,'#f0efdd',1);v+=dot(x,z,9.4,'none',{stroke:'#f0efdd','stroke-width':1.1});
 for(const e of footprints){
  const {x,z,w,d,style}=e;
  let col=({main:'#ce8064',blue:'#6eabb6',service:'#ada997',pass:'#d3bda6'})[style]||'#d78a69';
  v+=rect(x+1.4,z+2,w,d,'#548673',1.4,{opacity:.38});
  v+=rect(x,z,w,d,col,1.3,{stroke:'#f9ecda','stroke-width':1.12});
  if(w>18&&d>10&&style==='main')v+=line(x-w*.4,z,x+w*.4,z,'#b36a56',.92);
 }
 v+=dot(0,-85,16,'none',{stroke:'#c5ab92','stroke-width':1.45})+dot(0,-85,6.6,'#ce8a73');
 v+=rect(0,0,14,3.1,'#934f3c')+label('幸 福 西 路',-116,39,8.6,'#647d76',{'letter-spacing':1.8});
 v+='<path id="guidePath" stroke="#117e78" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 4" fill="none" pointer-events="none"/>';
 v+='<g id="myPin"><circle r="10.2" fill="#418ef2" opacity=".19"/><circle r="6" fill="#176eed" stroke="white" stroke-width="2"/><path fill="#1b6bef" stroke="#fff" stroke-width=".9" d="M-4-7L0-15 4-7Z"/></g>';
 const pins=[[-38,6],[1,-62],[66,-110],[-93,-32],[-25,-180],[-293,-91],[-208,-106],[1,-355],[-278,-276],[0,-146],[73,-147],[68,-263]];
 for(let [i,p] of points.entries()){
  const [X,Z]=pins[i];let w=26+11.6*p.name.length;
  let tag=rect(0,0,w,19.8,'#fffef9',9.9,{class:'pinPlate',stroke:'#8fa597','stroke-width':.58})+dot(-w/2+10,0,8.1,'#fff')+patch('g',{'data-mark':p.id,transform:'translate('+(-w/2+2.5)+' -7.5) scale(.46875)'},markPaths(p.id))+label(p.name,8.4,3.8,10.5,'#264d43',{'font-weight':650});
  v+=patch('g',{class:'pin',role:'button',tabindex:'0','aria-label':'前往'+p.name,'data-jump':p.id,transform:'translate('+X+' '+Z+')'},tag)
 }
 m.innerHTML=v;
 const marker=$('myPin');marker.setAttribute('pointer-events','none');m.append(marker);
 $('spots').innerHTML=points.map((p,i)=>'<button class="spot" data-jump="'+p.id+'"><span>'+markSVG(p.id)+'</span>'+p.name+'<svg><use href="#i-next"/></svg></button>').join('');
 for(const el of document.querySelectorAll('[data-jump]')){
  const go=()=>jump(points.find(p=>p.id===el.dataset.jump));el.onclick=go;
  if(el.tagName==='g')el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}
 }
}
export function mapPosition(p){
 const el=$('myPin');if(!el)return;
 el.setAttribute('transform','translate('+p.x+' '+p.z+') rotate('+(p.yaw*180/Math.PI)+')');
 const route=$('guidePath'),d=route.getAttribute('d');
 if(d)route.setAttribute('d',d.replace(/^M[^L]+/,'M'+p.x.toFixed(1)+' '+p.z.toFixed(1)+' '));
 const zone=area(p.x,p.z);document.querySelectorAll('#atlasSVG .pin').forEach((b,i)=>{const p0=points[i];const [xx,zz]=b.getAttribute('transform').match(/-?[0-9.]+/g).map(Number);let dy=Math.abs(p.z-zz)<17&&Math.abs(p.x-xx)<32? (zz<p.z?-17:17):0;b.style.transform='translate('+xx+'px,'+(zz+dy)+'px)'});document.querySelectorAll('.spot').forEach((b,i)=>b.classList.toggle('current',points[i].name===zone))
}
