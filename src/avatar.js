// Small, deterministic avatar wardrobe. It changes only the local traveller;
// no account, face photo, cloud service or personal data is ever uploaded.
import {setActorAppearance,actorAppearance} from './character.js';
const choices={
 face:[['face0','清爽'],['face1','沉稳']],
 skin:[['#f0bd98','暖肤'],['#d99b78','麦肤'],['#b9785d','深肤']],
 top:[['#366762','青绿外套'],['#355579','蓝色外套'],['#6f4b66','紫灰外套'],['#7a523d','棕色外套']],
 denim:[['#30465e','深蓝裤装'],['#4b4e64','灰蓝裤装'],['#334f43','墨绿裤装']]
};
let panel,toast=()=>{},dirty=()=>{},state={face:0,skin:'#f0bd98',top:'#366762',denim:'#30465e'};
export function avatarState(){return {...state}}
function sync(){
 for(const [group,items] of Object.entries(choices))for(const [value] of items)
  panel?.querySelector(`[data-avatar-group="${group}"][data-avatar-value="${value}"]`)?.setAttribute('aria-pressed',String(group==='face'?state.face===+value.slice(-1):state[group]===value));
}
function apply(group,value){
 if(group==='face')state.face=Number(value.slice(-1));else state[group]=value;
 setActorAppearance(state);sync();dirty();toast('角色外观已更新 · '+(choices[group].find(x=>x[0]===value)?.[1]||''),900)
}
function row(group,title){
 const wrap=document.createElement('div');wrap.className='avatarRow';wrap.innerHTML=`<b>${title}</b><div class="avatarChoices"></div>`;
 const list=wrap.lastElementChild;
 for(const [value,label] of choices[group]){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.avatarGroup=group;b.dataset.avatarValue=value;b.onclick=()=>apply(group,value);list.append(b)}
 return wrap
}
export function initAvatar(opts={}){
 toast=opts.toast||(()=>{});dirty=opts.dirty||(()=>{});panel=document.getElementById('avatarPanel');
 if(!panel)return;
 panel.querySelector('.avatarRows')?.replaceChildren(row('face','脸型'),row('skin','肤色'),row('top','上衣'),row('denim','裤装'));
 panel.querySelector('.avatarClose')?.addEventListener('click',()=>panel.close());
 document.getElementById('avatarBtn')?.addEventListener('click',()=>{sync();panel.showModal()});
 const saved=actorAppearance();if(saved)state={...state,...saved};sync();setActorAppearance(state)
}
