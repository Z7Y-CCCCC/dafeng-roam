// Three anonymous, locally drawn classroom objects.
import {PI,TAU,seeded} from './layout.js';
import {T,canvas,material,grain,box,quad,beam,plane,face,oval,template,scene} from './gfx.js';
import {rooms,roomPoint} from './teaching.js';
const $=id=>document.getElementById(id);
// Anonymous classroom keepsakes. These three objects have distinct covers
// and illustrations; the public edition has no profile or personal timeline.
const keepsakes=[
 null,
 {label:'翻开练习本',season:'开学 · 夏',kind:'练习本',className:'高一（5）班',color:'#376a69',tint:'#d6e1ce'},
 {label:'打开成绩折页',season:'学期 · 春',kind:'小高考',className:'高二（7）班',color:'#355a78',tint:'#d5dfdf'},
 {label:'翻看旧书签',season:'自习 · 冬',kind:'一枚书签',className:'高三（7）班',color:'#91493e',tint:'#edd9bf'}
];
const green=['','#376a69','#355a78','#91493e'];
export function objectAt(r){return r?.mark?keepsakes[r.mark]:null}
function stationery(){
 for(let i=1;i<=3;i++){
  material('notebook'+i,canvas(512,700,(g,w,h)=>{
   g.fillStyle=['','#92bdb4','#e9e2ca','#a65943'][i];g.fillRect(0,0,w,h);
   g.fillStyle=green[i];g.fillRect(0,0,25,h);
   for(let t of [53,59,631,638])g.fillRect(53,t,412,2);
   g.fillStyle='#f3eddb';g.fillRect(111,155,308,211);
   g.strokeStyle=green[i];g.lineWidth=3;g.strokeRect(122,167,287,188);
   g.fillStyle=green[i];g.textAlign='center';g.font='bold 60px "KaiTi","STKaiti",serif';
   g.fillText(['','练习本','学业记录','笔 记'][i],267,252);
   g.font='25px KaiTi,serif';g.fillText(['','高一 · 夏','高二 · 春','高三 · 冬'][i],265,316);
   g.lineWidth=4;g.beginPath();g.moveTo(211,485);g.lineTo(324,451);g.lineTo(296,528);g.lineTo(262,497);g.lineTo(238,519);g.lineTo(238,489);g.lineTo(324,451);g.lineTo(261,497);g.closePath();g.stroke();
   grain(g,w,h,17,seeded(218+i))
  }),{shadow:false,wrap:false,emissive:0x32291f})
 }
 for(let r of rooms){
  if(!r.mark)continue;
  const i=r.mark;
  const kit=template(()=>{
   const x=69.54,z=-123.227;
   box(x,.962,z,.321,.023,.235,green[i],'inside');
   box(x,.978,z,.309,.017,.226,'#fff3d4','inside');
   box(x,.991,z,.325,.008,.239,green[i],'inside');
   plane(x,.997,z,.239,.324,'#fff','notebook'+i,0,PI/2);
   const pts=[[x+.121,1.0,z+.052],[x+.229,.999,z+.052],[x+.208,1,z+.075],[x+.23,1,z+.098],[x+.121,1,z+.098]];
   for(let k=1;k<4;k++)quad([pts[0],pts[k],pts[k+1]],'#d8a04f','drapeLeaf');
   const a=[x-.12,.97,z-.171],b=[x+.094,.97,z-.2],c=[x+.122,.97,z-.204];
   beam(a,b,.009,.009,'#ac4d3b','inside',7);beam(b,c,.01,.001,'#daba89','inside',6);
   box(69.23,.698,-123.205,.257,.066,.25,'#c3aa74','inside')
  });
  kit.rotation.y=r.dir===1?0:PI;kit.position.set(r.x-72.37*r.dir,r.level-.12,r.front+120*r.dir);kit.name='notebook-on-desk';
  scene.add(kit)
 }
}
const landscape=`<svg class="campusDrawing" viewBox="0 0 530 114" aria-hidden="true">
 <circle cx="414" cy="43" r="33" fill="#dc9b51" opacity=".78"/>
 <path d="M0 69Q65 42 104 69T221 67Q281 47 331 64T459 69T530 67V112H0Z" fill="#8da28a" opacity=".48"/>
 <path d="M0 78Q31 44 76 76T173 77T286 76Q336 59 396 78T530 76V112H0Z" fill="#617d67" opacity=".75"/>
 <g fill="#f0dfbd" stroke="#7a735f" stroke-width="1.4"><path d="M64 72H213V106H64zM317 72H466V106H317zM171 49H359V106H171z"/></g>
 <path d="M54 73L75 61H185L198 73M332 73L346 61H455L476 73M157 50L184 34H345L373 50" fill="#ae5541"/>
 <g stroke="#516b67" stroke-width="5.3" stroke-dasharray="9 4"><path d="M74 81H165M74 91H165M365 81H457M365 91H457M181 58H351M181 68H351M181 78H351M181 88H351"/></g>
 <g fill="#f3e9d3"><path d="M208 87H322V95H208zM202 104L218 90H230L217 104H202M312 90H324L340 104H325Z"/></g><path d="M242 90H287V106H242z" fill="#425957"/>
 <path d="M0 107H530M265 102V11" stroke="#516963" stroke-width="1.8"/><path d="M266 11Q279 6 289 11T315 12V29Q303 33 290 28T266 29Z" fill="#ac4936"/>
 <path d="M19 43q10-4 18 5 6-9 17-9M99 23q9-2 14 3 6-7 13-7M455 24q10 0 17 7 7-7 15-6" fill="none" stroke="#536d68" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;
const paperplane=`<svg class="paperPlane" viewBox="0 0 136 80" aria-hidden="true"><path d="M7 40 127 7 106 72 67 47 39 66 39 49Z" fill="#f9f6e6" stroke="currentColor"/><path d="M39 66 55 38 127 7 67 47 39 66" fill="#bdc9bf" stroke="currentColor"/><path d="M39 49 127 7 55 38" fill="#f3ebcc" stroke="currentColor"/></svg>`;
function illustration(n,back){
 const k=keepsakes[n];
 if(back&&n===3)return `<div class="postHeading"><span>一张小纸条</span><i>六月</i></div>${landscape}<div class="messageText">下课铃响了，走廊里全是脚步声。<br>等风把这一页翻完，再走吧。</div><div class="hello">欢迎回来。</div>`;
 if(back){
  if(n===1)return `<div class="postHeading"><span>第一张书签</span><i>夏</i></div>${landscape}<div class="messageText">刚领到练习本，谁都舍不得写错第一笔。<br>翻到最后一页，已经画满了纸飞机。</div><div class="hello">开学第一天</div>`;
  return `<div class="postHeading"><span>折页背面</span><i>高二</i></div><div class="pressedLeaf"><em></em><em></em><em></em></div><div class="messageText">四个 A，刚好占满一行。<br>把折页夹进书里，去操场吹一会儿风。</div><div class="hello">春日留念</div>`
 }
 const common=`<div class="paperTop"><span>${k.season}</span><i>丰中</i></div>`;
 if(n===1)return common+`<div class="exerciseTitle">练 习 本</div>${landscape}<div class="who"><span>班级</span><b>${k.className} · 强化班</b><span>科目</span><b class="handName">语 文</b></div>`;
 if(n===2)return common+`<div class="gridHead">小高考</div><div class="slipMeta">${k.className} · 强化班</div><div class="gradeStamp"><span>A</span><span>A</span><span>A</span><span>A</span></div><div class="gradeLine">学业水平测试 · 四门全 A</div>`;
 return common+`<div class="bookTongue"></div><div class="slipMeta">${k.className} · 强化班</div><div class="noteFold">这页先折个角，<br>书就放在这里吧。</div><div class="cornerSlip">背面夹着一张小纸条。</div>${paperplane}`
}

let page=0,which=0,turned=null;
function fill(){
 const mark=which,record=keepsakes[mark],p=$('paperPanel');
 const view=$('paperView');view.setAttribute('class','pageArt style'+mark+(page?' reversed':''));
 view.style.setProperty('--paperInk',record.color);view.style.setProperty('--paperTint',record.tint);
 view.innerHTML=illustration(mark,page===1);
 $('flipPaper').innerHTML='<span>'+(page?'翻回正面':mark===3?'取出纸条':'翻到背面')+'</span><svg><use href="#i-next"/></svg>';
 $('pageNum').textContent=page?'02 / 02':'01 / 02';
 p.dataset.side=String(page);p.dataset.item=String(which);p.setAttribute('aria-label',page===1?'背面':record.kind)
}
export function flip(){if(!which||!$('paperPanel').open)return;page=1-page;fill();turned?.()}
export function openPaper(mark,onTurn){
 if(!keepsakes[mark])return;
 page=0;which=mark;turned=onTurn;fill();turned?.()
}
export function initKeepsakes(){
 stationery();
 $('paperPanel').innerHTML=`<div id="paperView"></div><div class="paperFoot">
 <button class="close"><svg><use href="#i-close"/></svg>放回去</button>
 <span id="pageNum">01 / 02</span><button id="flipPaper"></button></div>`;
 $('flipPaper').onclick=flip
}
export const paperState=()=>$('paperPanel').open?{item:which,side:page} : null;
