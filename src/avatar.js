// Offline, deterministic character editor. Controls mirror a console-style avatar
// creator while using the same high-resolution local rig in the game world.
import {setActorAppearance,actorAppearance} from './character.js';
import {T} from './gfx.js';
const choices={
 face:[['face0','清爽脸型'],['face1','沉稳脸型']],
 skin:[['#f0bd98','暖肤'],['#d99b78','麦肤'],['#b9785d','深肤']],
 top:[['#366762','青绿外套'],['#355579','蓝色外套'],['#6f4b66','紫灰外套'],['#7a523d','棕色外套']],
 denim:[['#30465e','深蓝裤装'],['#4b4e64','灰蓝裤装'],['#334f43','墨绿裤装']],
 hair:[['#35263a','黑紫发色'],['#6b3f2d','栗棕发色'],['#d18a3d','金棕发色'],['#9a5266','莓红发色']],
 eyes:[['#36a6cb','湖蓝眼睛'],['#5a9d6d','薄荷眼睛'],['#a56a42','琥珀眼睛'],['#7968b2','紫罗兰眼睛']]
};
const tabs=[['face','脸型'],['skin','肤色'],['hair','发色'],['eyes','眼睛'],['top','上衣'],['denim','裤装']];
let panel,toast=()=>{},dirty=()=>{},state={face:0,skin:'#f0bd98',hair:'#35263a',eyes:'#36a6cb',top:'#366762',denim:'#30465e'},active='face';
let previewRenderer,previewScene,previewCamera,previewRig;
export function avatarState(){return {...state}}
function toonGradient(){
 const data=new Uint8Array([28,28,28,255,88,88,88,255,164,164,164,255,238,238,238,255]);
 const t=new T.DataTexture(data,4,1,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t
}
function toonMat(c,g){return new T.MeshToonMaterial({color:c,gradientMap:g})}
function toonMesh(g,m,name){const o=new T.Mesh(g,m);o.name=name;o.castShadow=true;o.receiveShadow=true;return o}
function createToonPreview(){
 const root=new T.Group();root.name='原创卡通角色预览';const grad=toonGradient();
 const m={skin:toonMat('#f1b99b',grad),hair:toonMat('#35263a',grad),eye:toonMat('#fbfdff',grad),iris:toonMat('#36a6cb',grad),top:toonMat('#356e77',grad),denim:toonMat('#304c70',grad),shoe:toonMat('#7b4e35',grad),dark:toonMat('#332c34',grad),mouth:toonMat('#a84c61',grad)};
 const face=new T.Group();face.name='脸部';face.position.y=1.72;root.add(face);
 const head=toonMesh(new T.SphereGeometry(.34,32,24),m.skin,'卡通脸');head.scale.set(.86,1.08,.8);face.add(head);
 const hair=toonMesh(new T.SphereGeometry(.355,32,18,0,Math.PI*2,0,Math.PI*.58),m.hair,'发冠');hair.scale.set(.95,.88,.9);hair.position.y=.06;face.add(hair);
 const bangs=new T.Group();bangs.name='刘海';face.add(bangs);
 for(let i=0;i<3;i++){const b=toonMesh(new T.ConeGeometry(.105,.31,16),m.hair,'刘海 '+(i+1));b.rotation.z=-.4+i*.4;b.rotation.x=-.25;b.position.set((i-1)*.12,.12,.265);b.scale.set(.8,1,.45);bangs.add(b)}
 for(const side of [-1,1]){const lock=toonMesh(new T.CapsuleGeometry(.055,.23,8,12),m.hair,'侧发束');lock.position.set(side*.285,-.02,.08);lock.rotation.z=side*.22;face.add(lock)}
 const eyes=new T.Group();eyes.name='大眼睛';face.add(eyes);
 for(const side of [-1,1]){
  const white=toonMesh(new T.SphereGeometry(.102,24,18),m.eye,'眼白');white.position.set(side*.135,.005,.272);white.scale.set(.9,1.17,.38);eyes.add(white);
  const iris=toonMesh(new T.SphereGeometry(.068,20,14),m.iris,'虹膜');iris.position.set(side*.135,-.005,.31);iris.scale.set(.92,1.08,.28);eyes.add(iris);
  const hi=toonMesh(new T.SphereGeometry(.018,12,10),new T.MeshBasicMaterial({color:'#fff'}),'眼睛高光');hi.position.set(side*.115,.025,.342);eyes.add(hi)
  const lid=toonMesh(new T.TorusGeometry(.105,.011,8,20,Math.PI*.72),m.hair,'上眼睑');lid.rotation.z=side>0?.14:-.14;lid.position.set(side*.135,.055,.338);eyes.add(lid)
 }
 const brows=new T.Group();brows.name='眉毛';face.add(brows);for(const side of [-1,1]){const brow=toonMesh(new T.CapsuleGeometry(.014,.11,6,8),m.hair,'眉毛');brow.position.set(side*.135,.145,.34);brow.rotation.z=side>0?-.12:.12;brows.add(brow)}
 const nose=toonMesh(new T.SphereGeometry(.025,12,8),m.skin,'鼻尖');nose.scale.set(.7,.8,.5);nose.position.set(0,-.1,.314);face.add(nose);
 const mouth=toonMesh(new T.TorusGeometry(.052,.009,8,16,Math.PI),m.mouth,'微笑');mouth.rotation.x=Math.PI/2;mouth.position.set(0,-.17,.31);face.add(mouth);
 const cheekMat=toonMat('#f09c9f',grad);
 for(const side of [-1,1]){const ear=toonMesh(new T.SphereGeometry(.075,16,12),m.skin,'耳朵');ear.scale.set(.58,1,.42);ear.position.set(side*.30,1.72,.02);face.add(ear);const cheek=toonMesh(new T.SphereGeometry(.065,16,12),cheekMat,'脸颊');cheek.scale.set(1,.72,.35);cheek.position.set(side*.145,1.61,.285);face.add(cheek)}
 const chin=toonMesh(new T.SphereGeometry(.14,20,14),m.skin,'下颌');chin.scale.set(1,.56,.72);chin.position.set(0,1.53,.05);face.add(chin);
 const neck=toonMesh(new T.CylinderGeometry(.105,.12,.16,16),m.skin,'脖子');neck.position.y=1.39;root.add(neck);
 const torso=toonMesh(new T.LatheGeometry([new T.Vector2(.16,-.24),new T.Vector2(.20,-.18),new T.Vector2(.22,.08),new T.Vector2(.25,.20),new T.Vector2(.18,.25)],32),m.top,'上衣肩腰');torso.scale.z=.72;torso.position.y=1.08;root.add(torso);
 const waist=toonMesh(new T.CylinderGeometry(.16,.17,.13,24),m.top,'腰线');waist.scale.z=.72;waist.position.y=.83;root.add(waist);
 const collar=toonMesh(new T.TorusGeometry(.12,.018,10,24),m.top,'衣领');collar.rotation.x=Math.PI/2;collar.position.set(0,1.31,.01);root.add(collar);
 const seam=toonMesh(new T.BoxGeometry(.014,.38,.012),m.top,'上衣中缝');seam.position.set(0,1.04,.178);root.add(seam);
 const hips=toonMesh(new T.CylinderGeometry(.19,.21,.17,22),m.denim,'裤腰');hips.scale.z=.72;hips.position.y=.67;root.add(hips);
 const limbs=new T.Group();limbs.name='四肢';root.add(limbs);
 for(const side of [-1,1]){const sleeve=toonMesh(new T.CapsuleGeometry(.082,.14,8,14),m.top,'短袖');sleeve.position.set(side*.27,1.19,0);sleeve.rotation.z=side*.08;limbs.add(sleeve);const shoulder=toonMesh(new T.SphereGeometry(.075,16,12),m.skin,'肩膀');shoulder.position.set(side*.285,1.15,0);limbs.add(shoulder);const upper=toonMesh(new T.CapsuleGeometry(.068,.14,8,14),m.skin,'上臂');upper.position.set(side*.285,1.08,0);upper.rotation.z=side>0?-.08:.08;limbs.add(upper);const elbow=toonMesh(new T.SphereGeometry(.058,14,10),m.skin,'肘关节');elbow.position.set(side*.285,.97,0);limbs.add(elbow);const fore=toonMesh(new T.CapsuleGeometry(.064,.14,8,14),m.skin,'前臂');fore.position.set(side*.285,.88,0);fore.rotation.z=side>0?-.05:.05;limbs.add(fore);const cuff=toonMesh(new T.CylinderGeometry(.081,.081,.026,14),m.top,'袖口');cuff.position.set(side*.285,.80,0);limbs.add(cuff);const palm=toonMesh(new T.SphereGeometry(.078,16,12),m.skin,'手掌');palm.scale.set(.78,1.05,.62);palm.position.set(side*.285,.73,.015);limbs.add(palm);for(let j=-1;j<=1;j++){const finger=toonMesh(new T.CapsuleGeometry(.012,.065,5,8),m.skin,'手指');finger.position.set(side*(.285+j*.022),.66,.04);finger.rotation.z=side*.08;limbs.add(finger)}const thigh=toonMesh(new T.CapsuleGeometry(.067,.15,8,14),m.denim,'大腿');thigh.position.set(side*.12,.52,0);limbs.add(thigh);const knee=toonMesh(new T.SphereGeometry(.06,14,10),m.denim,'膝关节');knee.position.set(side*.12,.38,0);limbs.add(knee);const shin=toonMesh(new T.CapsuleGeometry(.06,.16,8,14),m.denim,'小腿');shin.position.set(side*.12,.24,0);limbs.add(shin);const trouser=toonMesh(new T.BoxGeometry(.012,.32,.012),m.denim,'裤缝');trouser.position.set(side*.12,.40,.155);root.add(trouser);const shoe=toonMesh(new T.SphereGeometry(1,16,10),m.shoe,'鞋面');shoe.scale.set(.1,.055,.17);shoe.position.set(side*.12,.08,.035);root.add(shoe);const sole=toonMesh(new T.BoxGeometry(.18,.025,.29),m.dark,'鞋底');sole.position.set(side*.12,.034,.045);root.add(sole)}
 root.userData.appearance={face:0,skin:'#f1b99b',top:'#356e77',denim:'#304c70'};
 root.userData.update=(next={})=>{const a=root.userData.appearance={...root.userData.appearance,...next};m.skin.color.set(a.skin||'#f1b99b');m.hair.color.set(a.hair||'#35263a');m.iris.color.set(a.eyes||'#36a6cb');m.top.color.set(a.top||'#356e77');m.denim.color.set(a.denim||'#304c70');const f=Number(a.face)||0;head.scale.x=.86*(f?1.08:.94);head.scale.y=1.08*(f?1.03:.98);eyes.scale.setScalar(f?.94:1);bangs.rotation.z=f?.07:0};
 return root
}
function preview(){
 if(!previewRig)return;
 previewRig.userData.update?.(state);previewRig.visible=true;previewRig.rotation.y=0;
 previewRenderer?.render(previewScene,previewCamera)
}
function initPreview(){
 const canvas=panel?.querySelector('#avatarPreviewCanvas');if(!canvas||previewRenderer)return;
 try{
  previewRenderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false});previewRenderer.setPixelRatio(1);previewRenderer.setSize(420,520,false);previewRenderer.outputColorSpace=T.SRGBColorSpace;
  previewScene=new T.Scene();previewScene.background=new T.Color('#10233a');previewCamera=new T.PerspectiveCamera(36,420/520,.05,20);previewCamera.position.set(0,1.42,3.85);previewCamera.lookAt(0,1.05,0);
  previewScene.add(new T.HemisphereLight(0xe8f5ff,0x15263a,2.05));const key=new T.DirectionalLight(0xffe7c4,2.5);key.position.set(-2.5,4,3);previewScene.add(key);const rim=new T.DirectionalLight(0x83d7ff,1.2);rim.position.set(2,2,-2);previewScene.add(rim);
  const floor=new T.Mesh(new T.CircleGeometry(1.35,48),new T.MeshStandardMaterial({color:'#1b3954',roughness:.8}));floor.rotation.x=-Math.PI/2;floor.position.y=-.012;previewScene.add(floor);
  previewRig=createToonPreview();previewRig.position.y=0;previewRig.scale.setScalar(1.08);previewScene.add(previewRig);preview()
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
function randomize(){state={...state,face:Math.random()<.5?0:1,skin:choices.skin[Math.floor(Math.random()*choices.skin.length)][0],hair:choices.hair[Math.floor(Math.random()*choices.hair.length)][0],eyes:choices.eyes[Math.floor(Math.random()*choices.eyes.length)][0],top:choices.top[Math.floor(Math.random()*choices.top.length)][0],denim:choices.denim[Math.floor(Math.random()*choices.denim.length)][0]};setActorAppearance(state);sync();dirty();toast('已生成随机预设',900)}
function reset(){state={face:0,skin:'#f0bd98',hair:'#35263a',eyes:'#36a6cb',top:'#366762',denim:'#30465e'};setActorAppearance(state);sync();dirty();toast('已恢复默认外观',900)}
export function initAvatar(opts={}){
 toast=opts.toast||(()=>{});dirty=opts.dirty||(()=>{});panel=document.getElementById('avatarPanel');if(!panel)return;
 const rows=panel.querySelector('.avatarRows');rows?.replaceChildren(row('face','脸型'),row('skin','肤色'),row('hair','发色'),row('eyes','眼睛'),row('top','上衣'),row('denim','裤装'));
 const nav=panel.querySelector('.avatarTabs');nav?.replaceChildren(...tabs.map(([id,label])=>{const b=document.createElement('button');b.type='button';b.dataset.avatarTab=id;b.textContent=label;b.onclick=()=>showTab(id);return b}));
 panel.querySelector('.avatarClose')?.addEventListener('click',()=>panel.close());panel.querySelector('[data-avatar-done]')?.addEventListener('click',()=>panel.close());panel.querySelector('[data-avatar-random]')?.addEventListener('click',randomize);panel.querySelector('[data-avatar-reset]')?.addEventListener('click',reset);
 document.getElementById('avatarBtn')?.addEventListener('click',openAvatar);const saved=actorAppearance();if(saved)state={...state,...saved};setActorAppearance(state);showTab(active)
}
export function openAvatar(){if(!panel)return false;initPreview();sync();showTab(active);panel.showModal();return true}
