// Offline photo/share centre. Domestic platforms do not expose a universal
// browser upload API, so the reliable path is Web Share when available, with a
// local download + copied caption fallback. No image is sent to a server.
let panel,img,captionEl,capture,toast=()=>{},blob,url;
const caption=()=>`大丰漫游 · ${document.getElementById('location')?.textContent||'城市漫步'}\n#大丰漫游 #城市漫步`;
function download(){if(!blob)return;const a=document.createElement('a');a.href=url;a.download='大丰漫游-分享照片.png';a.click()}
async function copyText(){try{await navigator.clipboard?.writeText(caption());return true}catch{return false}}
async function share(platform){
 if(!blob)return;
 const file=new File([blob],'大丰漫游.png',{type:'image/png'}),text=caption();
 try{if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){await navigator.share({title:`大丰漫游 · ${platform}`,text,files:[file]});toast('已唤起系统分享面板',1200);return}}catch(e){if(e?.name==='AbortError')return}
 download();const copied=await copyText();toast(copied?'照片已保存，文案已复制；打开平台发布即可':'照片已保存；打开平台发布即可',1800)
}
export function initShare(opts={}){
 capture=opts.capture;toast=opts.toast||(()=>{});panel=document.getElementById('sharePanel');img=panel?.querySelector('.sharePreview');captionEl=panel?.querySelector('.shareCaption');
 if(!panel)return;
 panel.querySelector('.shareClose')?.addEventListener('click',()=>panel.close());
 panel.querySelectorAll('[data-share]').forEach(b=>b.addEventListener('click',()=>share(b.dataset.share)));
 panel.querySelector('[data-share-download]')?.addEventListener('click',()=>{download();toast('照片已保存到本地',1000)});
 panel.querySelector('[data-share-copy]')?.addEventListener('click',async()=>toast(await copyText()?'文案已复制':'当前浏览器不允许复制，请手动选择文案',1000));
}
export async function openShare(){
 if(!capture||!panel)return;
 toast('正在生成分享照片…',900);blob=await capture();if(!blob)return;
 if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);if(img)img.src=url;if(captionEl)captionEl.value=caption();panel.showModal()
}
