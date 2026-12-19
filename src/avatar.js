// Offline, deterministic character editor. Controls mirror a console-style avatar
// creator while using the same high-resolution local rig in the game world.
import {setActorAppearance,actorAppearance} from './character.js';
import {person} from './peopleRig.js';
import {T} from './gfx.js';
const choices={
 face:[['face0','清爽脸型'],['face1','沉稳脸型']],
 skin:[['#f0bd98','暖肤'],['#d99b78','麦肤'],['#b9785d','深肤']],
 top:[['#366762','青绿外套'],['#355579','蓝色外套'],['#6f4b66','紫灰外套'],['#7a523d','棕色外套']],
 denim:[['#30465e','深蓝裤装'],['#4b4e64','灰蓝裤装'],['#334f43','墨绿裤装']]
};
const tabs=[['face','脸型'],['skin','肤色'],['top','上衣'],['denim','裤装']];
let panel,toast=()=>{},dirty=()=>{},state={face:0,skin:'#f0bd98',top:'#366762',denim:'#30465e'},active='face';
let previewRenderer,previewScene,previewCamera,previewRig;
export function avatarState(){return {...state}}
function preview(){
 if(!previewRig)return;
 const a=previewRig.mesh.userData; a.setFace?.(state.face);a.setSkinTone?.(state.skin);a.setPalette?.(state.top,state.denim);previewRig.walk(0,0,0,0,false);previewRig.mesh.visible=true;previewRig.mesh.rotation.y=0;
 previewRenderer?.render(previewScene,previewCamera)
}
function initPreview(){
 const canvas=panel?.querySelector('#avatarPreviewCanvas');if(!canvas||previewRenderer)return;
 try{
  previewRenderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false});previewRenderer.setPixelRatio(1);previewRenderer.setSize(420,520,false);previewRenderer.outputColorSpace=T.SRGBColorSpace;
  previewScene=new T.Scene();previewScene.background=new T.Color('#10233a');previewCamera=new T.PerspectiveCamera(31,420/520,.05,20);previewCamera.position.set(0,1.38,3.65);previewCamera.lookAt(0,1.04,0);
  previewScene.add(new T.HemisphereLight(0xe8f5ff,0x15263a,2.05));const key=new T.DirectionalLight(0xffe7c4,2.5);key.position.set(-2.5,4,3);previewScene.add(key);const rim=new T.DirectionalLight(0x83d7ff,1.2);rim.position.set(2,2,-2);previewScene.add(rim);
  const floor=new T.Mesh(new T.CircleGeometry(1.35,48),new T.MeshStandardMaterial({color:'#1b3954',roughness:.8}));floor.rotation.x=-Math.PI/2;floor.position.y=-.012;previewScene.add(floor);
  previewRig=person(false,true);previewRig.mesh.position.y=0;previewRig.mesh.rotation.y=0;previewRig.mesh.scale.setScalar(1.08);previewScene.add(previewRig.mesh);preview()
 }catch(err){console.warn('avatar preview unavailable',err);previewRenderer=null}
}
function sync(){
 for(const [group,items] of Object.entries(choices))for(const [value] of items)
  panel?.querySelector(`[data-avatar-group="${group}"][data-avatar-value="${value}"]`)?.setAttribute('aria-pressed',String(group==='face'?state.face===+value.slice(-1):state[group]===value));
 panel?.querySelectorAll('[data-avatar-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.avatarTab===active)));preview()
}
function apply(group,value){if(group==='face')state.face=Number(value.slice(-1));else state[group]=value;setActorAppearance(state);sync();dirty();toast('已应用 · '+(choices[group].find(x=>x[0]===value)?.[1]||''),800)}
function row(group,title){
 const wrap=document.createElement('div');wrap.className='avatarRow';wrap.dataset.avatarRow=group;wrap.innerHTML=`<b>${title}</b><div class="avatarChoices"></div>`;const list=wrap.lastElementChild;
 for(const [value,label] of choices[group]){const b=document.createElement('button');b.type='button';b.dataset.avatarGroup=group;b.dataset.avatarValue=value;b.setAttribute('aria-label',label);b.innerHTML=group==='face'?`<span class="faceChip" data-face="${value.slice(-1)}"></span><small>${label}</small>`:`<span class="toneChip" style="--tone:${value}"></span><small>${label}</small>`;b.onclick=()=>apply(group,value);list.append(b)}return wrap
}
function showTab(group){active=group;panel?.querySelectorAll('[data-avatar-row]').forEach(r=>r.hidden=r.dataset.avatarRow!==group);sync()}
function randomize(){state={...state,face:Math.random()<.5?0:1,skin:choices.skin[Math.floor(Math.random()*choices.skin.length)][0],top:choices.top[Math.floor(Math.random()*choices.top.length)][0],denim:choices.denim[Math.floor(Math.random()*choices.denim.length)][0]};setActorAppearance(state);sync();dirty();toast('已生成随机预设',900)}
function reset(){state={face:0,skin:'#f0bd98',top:'#366762',denim:'#30465e'};setActorAppearance(state);sync();dirty();toast('已恢复默认外观',900)}
export function initAvatar(opts={}){
 toast=opts.toast||(()=>{});dirty=opts.dirty||(()=>{});panel=document.getElementById('avatarPanel');if(!panel)return;
 const rows=panel.querySelector('.avatarRows');rows?.replaceChildren(row('face','脸型'),row('skin','肤色'),row('top','上衣'),row('denim','裤装'));
 const nav=panel.querySelector('.avatarTabs');nav?.replaceChildren(...tabs.map(([id,label])=>{const b=document.createElement('button');b.type='button';b.dataset.avatarTab=id;b.textContent=label;b.onclick=()=>showTab(id);return b}));
 panel.querySelector('.avatarClose')?.addEventListener('click',()=>panel.close());panel.querySelector('[data-avatar-done]')?.addEventListener('click',()=>panel.close());panel.querySelector('[data-avatar-random]')?.addEventListener('click',randomize);panel.querySelector('[data-avatar-reset]')?.addEventListener('click',reset);
 document.getElementById('avatarBtn')?.addEventListener('click',openAvatar);const saved=actorAppearance();if(saved)state={...state,...saved};setActorAppearance(state);showTab(active)
}
export function openAvatar(){if(!panel)return false;initPreview();sync();showTab(active);panel.showModal();return true}
