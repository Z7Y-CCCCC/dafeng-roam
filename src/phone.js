// Desktop-only GTA-style phone launcher. All actions stay local and reuse existing systems.
let root,home,content,toast=()=>{},dirty=()=>{},hooks={};
const apps=[['ride','载具'],['bus','公交'],['camera','合影'],['avatar','捏脸'],['music','音乐'],['time','时间'],['season','季节'],['weather','天气'],['map','地图']];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function goHome(){home.hidden=false;content.hidden=true;content.replaceChildren()}
function closePhone(){root?.close()}
const icon=id=>`<svg class="phoneIcon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
function header(title){content.innerHTML='<div class="phonePageHead"><button data-phone-back>‹</button><strong>'+esc(title)+'</strong><button data-phone-home>⌂</button></div><div class="phonePageBody"></div>';content.hidden=false;home.hidden=true;content.querySelector('[data-phone-back]').onclick=goHome;content.querySelector('[data-phone-home]').onclick=goHome;return content.querySelector('.phonePageBody')}
function row(label,sub,fn){const b=document.createElement('button');b.className='phoneRow';b.innerHTML='<span>'+label+'</span><small>'+(sub||'')+'</small>';b.onclick=fn;return b}
function renderRide(){const b=header('载具');b.insertAdjacentHTML('beforeend','<p class="phoneHint">载具会停在附近路边，走过去按 E 上车，不会瞬移。</p>');[['bike','自行车',1],['auto','汽车',2],['bike','摩托车',4]].forEach(([i,n,m])=>b.append(row(icon(i)+n,'路边召唤',()=>{hooks.callRide?.(m);toast('已召唤'+n+' · 请走到车旁');closePhone()})))}
function renderBus(){const b=header('公交时刻表');b.insertAdjacentHTML('beforeend','<p class="phoneHint">实体公交按站停靠；选择线路后请走到站牌等候，不会瞬移上车。</p>');const lines=hooks.busLines?.()||[];if(!lines.length){b.innerHTML+='<p class="phoneEmpty">暂无已核实线路</p>';return}for(const line of lines){const stops=(line.stops||[]).map(s=>typeof s==='string'?s:(s.name||s.id||'未知站点')).join(' · '),t=line.timetable||{},remote=['harbour','grand-tour'].includes(line.id),kind=remote?'远郊景点线':'城区公交线';b.append(row(icon('coach')+(line.name||line.id),`${kind} · ${t.first||'—'} 首班 · ${t.last||'—'} 末班 · ${t.headway||'—'} · ${line.stops?.length||0} 站`,()=>{hooks.startBus?.(line.id);toast('已标记'+kind+' · 走到站牌等候实体公交');closePhone()}));const d=document.createElement('div');d.className='phoneRouteDesc';d.textContent=stops;b.append(d)}}
function renderCamera(){const b=header('合影');b.append(row(icon('camera')+' 拍摄当前画面','生成本地照片',()=>{closePhone();hooks.share?.()}),row(icon('save')+' 保存照片','下载 PNG',()=>{closePhone();hooks.photo?.()}))}
function renderAvatar(){const b=header('重新捏脸');b.append(row(icon('face')+' 打开角色外观','脸型、肤色、服装',()=>{closePhone();hooks.avatar?.()}))}
function renderMusic(){const b=header('背景音乐');const choices=hooks.music?.().choices||{};for(const [id,name] of Object.entries(choices))b.append(row(icon('music')+' '+name,id==='mute'?'关闭音乐':'本地生成主题',()=>{hooks.setMusic?.(id);toast('音乐 · '+name,900)}))}
function renderTime(){const b=header('游戏时间');b.insertAdjacentHTML('beforeend','<p class="phoneHint">时间切换会平滑过渡，并保留日出/日落提示。</p>');[['sun','白天',0],['set','黄昏',1],['moon','夜晚',2]].forEach(([i,n,v])=>b.append(row(icon(i)+' '+n,'切换时间',()=>hooks.time?.(v))))}
function renderSeason(){const b=header('游戏季节');[['leaf','春',0],['sun','夏',1],['leaf','秋',2],['snow','冬',3]].forEach(([i,n,v])=>b.append(row(icon(i)+' '+n,'切换植被与环境声',()=>{hooks.season?.(v);toast('季节 · '+n,900)})))}
function renderWeather(){const b=header('天气');[['sun','晴','clear'],['cloud','阴','overcast'],['cloud','小雨','rain'],['cloud','薄雾','mist']].forEach(([i,n,v])=>b.append(row(icon(i)+' '+n,'切换天气',()=>{hooks.weatherSet?.(v);toast('天气 · '+n,900)})))}
function renderMap(){closePhone();hooks.map?.()}
function render(id){({ride:renderRide,bus:renderBus,camera:renderCamera,avatar:renderAvatar,music:renderMusic,time:renderTime,season:renderSeason,weather:renderWeather,map:renderMap}[id]||goHome)()}
export function initPhone(opts={}){hooks=opts;toast=opts.toast||(()=>{});dirty=opts.dirty||(()=>{});root=document.getElementById('phonePanel');home=document.getElementById('phoneHome');content=document.getElementById('phoneContent');if(!root)return;root.querySelectorAll('[data-phone-app]').forEach(b=>b.addEventListener('click',()=>render(b.dataset.phoneApp)));document.getElementById('phoneClose')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();root.close()});root.addEventListener('click',e=>{if(e.target===root)root.close()});root.addEventListener('close',()=>{goHome();dirty()});document.getElementById('phoneBtn')?.addEventListener('click',e=>{e.preventDefault();if(root.open)root.close();else openPhone()});document.addEventListener('keydown',e=>{if(e.code==='F2'){e.preventDefault();if(root.open)root.close();else openPhone()}else if(e.code==='Escape'&&root.open){e.preventDefault();root.close()}})}
export function openPhone(){if(!root||root.open)return false;goHome();root.showModal();dirty();return true}
export function setPhoneEnvironment({night=false,sunset=false,weather='clear',season=1}={}){
 if(!root)return;
 const key=night?'#789dff':sunset?'#ffc07c':'#fff0b6';
 const fill=weather==='rain'?'#4f9ec4':weather==='mist'?'#a7b8c4':weather==='overcast'?'#8fa9bd':'#9fe1f0';
 root.style.setProperty('--phone-key',key);root.style.setProperty('--phone-fill',fill);root.style.setProperty('--phone-glow',night?'#6b8dff':sunset?'#ff9b65':season===3?'#9edcff':'#8feaff');
 root.dataset.environment=night?'night':sunset?'sunset':weather;
}
export const phoneOpen=()=>!!root?.open;
