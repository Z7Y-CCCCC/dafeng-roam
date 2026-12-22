// Interactive Photo Mode (互动合影 / 拍照模式) for Dafeng Roam.
// Apple Camera inspired airy light frosted-glass viewfinder with live WYSIWYG
// social-media aspect crop guides (3:4 / 9:16 / 16:9 / 1:1), 1-tap animated camera presets,
// live Z-A character poses & VRM expressions, real-time DoF bokeh & film LUTs,
// 3-2-1 selfie countdown timer, and clean full-res capture into Share Studio.
import {terrainY} from './terrain.js';
import {clamp,groundHeight} from './layout.js';

const PI=Math.PI,TAU=PI*2;
const wrapAngle=a=>((a+PI)%TAU+TAU)%TAU-PI;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Social-media composition crop ratios (passed through to share.js for WYSIWYG framing)
const RATIOS=[
 {id:'3:4',label:'3:4',tag:'小红书',w:3,h:4},
 {id:'9:16',label:'9:16',tag:'抖音/壁纸',w:9,h:16},
 {id:'16:9',label:'16:9',tag:'电影横版',w:16,h:9},
 {id:'1:1',label:'1:1',tag:'朋友圈',w:1,h:1}
];

// 1-click smooth animated camera presets
const CAM_PRESETS=[
 {id:'selfie',name:'自拍特写',short:'自拍',key:'1'},
 {id:'half',name:'半身人像',short:'半身',key:'2'},
 {id:'full',name:'全身打卡',short:'全身',key:'3'},
 {id:'group',name:'地标合拍',short:'合拍',key:'4'},
 {id:'aerial',name:'高空航拍',short:'航拍',key:'5'},
 {id:'scenic',name:'纯净风景',short:'风景',key:'6'}
];

// Live Z-A character poses
const POSES=[
 {id:'natural',name:'自然'},
 {id:'peace',name:'比耶'},
 {id:'wave',name:'挥手'},
 {id:'hips',name:'叉腰'},
 {id:'cool',name:'抱臂酷飒'},
 {id:'cheer',name:'欢呼'}
];

const JETPACK_POSE={id:'hover',name:'悬空'};

// Live VRM face expressions
const EXPRESSIONS=[
 {id:'natural',name:'自然'},
 {id:'smile',name:'微笑'},
 {id:'laugh',name:'开心大笑'},
 {id:'wink',name:'俏皮Wink'},
 {id:'gentle',name:'温柔'},
 {id:'cool',name:'酷飒'}
];

// Real-time WebGL film LUTs mapped to film.js shader IDs (0..5)
const FILTERS=[
 {id:'orig',shaderId:0,name:'原片清透',short:'原片清透',dot:'linear-gradient(135deg,#f0f7fa,#88c3d8)'},
 {id:'fuji',shaderId:1,name:'富士胶片',short:'富士胶片',dot:'linear-gradient(135deg,#cad9c6,#4d736a)'},
 {id:'airy',shaderId:3,name:'晴空日系',short:'晴空日系',dot:'linear-gradient(135deg,#e9faf8,#90d3e4)'},
 {id:'sunset',shaderId:2,name:'黄金落日',short:'黄金落日',dot:'linear-gradient(135deg,#ffbe6b,#4f617f)'},
 {id:'qingdai',shaderId:5,name:'江南青黛',short:'江南青黛',dot:'linear-gradient(135deg,#dbe3e0,#3b4f54)'},
 {id:'retro',shaderId:4,name:'复古暖调',short:'复古暖调',dot:'linear-gradient(135deg,#f8df9f,#6ea69e)'}
];

const DRAWER_TABS=[
 {id:'camera',label:'机位'},
 {id:'pose',label:'动作'},
 {id:'expr',label:'表情'},
 {id:'filter',label:'滤镜'},
 {id:'tune',label:'微调'}
];

let opts={};
let isOpen=false,capturing=false,uiClean=false;
let activeTab='camera',drawerOpen=true;
let root=null,flashEl=null,dragStage=null,cropBoxEl=null,gridSvg=null,countdownEl=null;
let maskTop=null,maskBot=null,maskLeft=null,maskRight=null;
let hudBackupHidden=false,phoneBackupDisplay='';
let anchorYaw=0,hasSavedState=false,savedHoverH=null;
let activePointers=new Map(),pinchStartDist=0,pinchStartFocal=35;
let countdownTimer=null,countdownRemaining=0;

const isJetpackMode=q=>(q||opts.getDrive?.())?.mode===5;

const state={
 mode:'group',
 ratio:'3:4',
 grid:'thirds', // 'thirds' | 'none'
 timerSec:0,    // 0 | 3
 focalMm:32,
 dist:2.55,
 camHeight:0.06,
 offsetX:-0.28,
 orbitYaw:0,
 orbitPitch:0.05,
 bodyTurn:0,
 lookAtCamera:true,
 pose:'wave',
 expression:'smile',
 filterKey:'orig',
 blurAmt:0.46,
 exposure:0,
 vignette:0.14,
 grain:0.08
};

const cur={
 orbitYaw:0,
 orbitPitch:0.05,
 dist:2.55,
 focalMm:32,
 camHeight:0.06,
 offsetX:-0.28
};

const lastCamPos={x:0,y:1.5,z:0};
let lastFocusDist=2.55;

function getFilterObj(){
 return FILTERS.find(f=>f.id===state.filterKey)||FILTERS[0];
}

function getRatioObj(){
 return RATIOS.find(r=>r.id===state.ratio)||RATIOS[0];
}

function blurToAperture(b){
 const f=8.0*Math.pow(1.4/8.0,clamp(b,0,1));
 return 'f/'+f.toFixed(1);
}

function blurToBokeh(b){
 if(b<=0.02)return 0;
 return clamp(Math.pow(b,1.1)*0.94,0,1);
}

function injectStyles(){
 if(document.getElementById('photoModeStyles'))return;
 const s=document.createElement('style');
 s.id='photoModeStyles';
 s.textContent=`
#photoFlash{position:fixed;inset:0;z-index:96;background:#ffffff;opacity:0;pointer-events:none;transition:opacity .24s ease-out}
#photoFlash.fire{opacity:.92;transition:none}
#photoModeUI{position:fixed;inset:0;z-index:60;pointer-events:none;color:#1d1d1f;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;-webkit-font-smoothing:antialiased;user-select:none;-webkit-user-select:none;overflow:hidden}
#photoModeUI,#photoModeUI *{box-sizing:border-box}
#photoModeUI button:focus-visible,#photoModeUI input:focus-visible{outline:2px solid #0071e3;outline-offset:2px}
#photoModeUI[hidden]{display:none!important}
.pmDragStage{position:absolute;inset:0;pointer-events:auto;cursor:grab;touch-action:none}
.pmDragStage:active{cursor:grabbing}

/* WYSIWYG Live Aspect Crop Matte (Airy Light Veil) */
.pmCropLayer{position:absolute;inset:0;pointer-events:none;transition:opacity .22s ease}
.pmMask{position:absolute;background:rgba(245,245,247,.38);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);transition:all .22s cubic-bezier(.22,1,.36,1)}
.pmCropBox{position:absolute;border:1px solid rgba(255,255,255,.88);box-shadow:0 0 0 1px rgba(0,0,0,.1);transition:all .22s cubic-bezier(.22,1,.36,1);pointer-events:none}
.pmCorner{position:absolute;width:15px;height:15px;border-color:#ffffff;border-style:solid}
.pmCorner.tl{top:-1px;left:-1px;border-width:2px 0 0 2px;border-radius:2px 0 0 0}
.pmCorner.tr{top:-1px;right:-1px;border-width:2px 2px 0 0;border-radius:0 2px 0 0}
.pmCorner.bl{bottom:-1px;left:-1px;border-width:0 0 2px 2px;border-radius:0 0 0 2px}
.pmCorner.br{bottom:-1px;right:-1px;border-width:0 2px 2px 0;border-radius:0 0 2px 0}
.pmCropTag{position:absolute;top:10px;left:10px;padding:3px 10px;border-radius:9999px;background:rgba(255,255,255,.84);border:1px solid rgba(0,0,0,.08);font-size:11px;font-weight:600;letter-spacing:-.005em;color:#1d1d1f;backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px)}
.pmGrid{position:absolute;inset:0;width:100%!important;height:100%!important;pointer-events:none;stroke:rgba(255,255,255,.58);stroke-width:.85}

/* Apple Light Translucent Frosted Glass Surface (Zero Decorative Shadows) */
.pmGlass{background:rgba(255,255,255,.82);border:1px solid rgba(0,0,0,.08);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px)}

/* Top Compact Apple Viewfinder Bar */
.pmTop{position:absolute;top:max(12px,env(safe-area-inset-top));left:max(16px,env(safe-area-inset-left));right:max(16px,env(safe-area-inset-right));display:flex;align-items:center;justify-content:space-between;gap:10px;pointer-events:none;transition:opacity .22s,transform .22s;z-index:3}
.pmTopLeft,.pmTopMid,.pmTopRight{display:flex;align-items:center;gap:4px;pointer-events:auto;border-radius:9999px;padding:4px 6px}
.pmTopLeft{min-width:0;max-width:34vw}
.pmTopMid{gap:2px}
.pmTopSep{width:1px;height:14px;background:rgba(0,0,0,.1);margin:0 2px;flex:none}
.pmBtn{height:28px;padding:0 11px;border-radius:9999px;font-size:12.5px;font-weight:500;color:#1d1d1f;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;border:1px solid transparent;background:transparent;cursor:pointer;transition:background .15s,border-color .15s,color .15s,transform .12s}
.pmBtn svg{width:14px;height:14px;flex:none}
.pmBtn:hover{background:rgba(0,0,0,.05);color:#1d1d1f}
.pmBtn:active{transform:scale(.97)}
.pmBtn[aria-pressed=true]{background:#0066cc;color:#ffffff;border-color:#0066cc;font-weight:600}
.pmBtn[aria-pressed=true]:hover{background:#0055b3;border-color:#0055b3;color:#ffffff}
.pmBtn.ratioBtn{padding:0 11px;font-size:12px;gap:4px}
.pmBtn.ratioBtn small{font-size:10.5px;color:#6e6e73;font-weight:400}
.pmBtn.ratioBtn[aria-pressed=true]{background:#0066cc;color:#ffffff;border-color:#0066cc;font-weight:600}
.pmBtn.ratioBtn[aria-pressed=true] small{color:rgba(255,255,255,.86)}
.pmBtn kbd{font-size:10px;min-width:18px;height:17px;padding:0 5px;border-radius:5px;border:1px solid rgba(0,0,0,.1);background:#f5f5f7;color:#6e6e73;display:inline-flex;align-items:center;justify-content:center;font-family:inherit;font-weight:500}
.pmPlace{display:flex;align-items:center;gap:6px;padding:0 8px 0 4px;font-size:12.5px;color:#1d1d1f;font-weight:600;letter-spacing:-.01em;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pmPlace i{width:6px;height:6px;border-radius:50%;background:#0066cc;flex:none}
.pmSpec{display:flex;align-items:center;gap:7px;padding:0 8px;font-size:12px;font-variant-numeric:tabular-nums;color:#6e6e73;letter-spacing:-.005em}
.pmSpec b{color:#1d1d1f;font-weight:600}
.pmBadgeAir{padding:2px 8px;border-radius:9999px;background:#ffffff;border:1px solid #0066cc;color:#0066cc;font-size:11px;font-weight:600}

/* Center 3-2-1 Countdown Ring (Light Frosted Precision) */
.pmCountdown{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:8;opacity:0;transition:opacity .16s}
.pmCountdown.show{opacity:1}
.pmCountOrb{width:116px;height:116px;border-radius:9999px;background:rgba(255,255,255,.88);border:2px solid #0066cc;backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;animation:pmPop .3s cubic-bezier(.22,1,.36,1)}
.pmCountOrb b{font-size:52px;line-height:1;font-weight:600;color:#1d1d1f;font-variant-numeric:tabular-nums}
.pmCountOrb span{font-size:11.5px;color:#6e6e73;letter-spacing:.04em}
@keyframes pmPop{0%{transform:scale(.76);opacity:.3}100%{transform:scale(1);opacity:1}}

/* Bottom Compact Control Stack & Double-Ring Shutter Dock */
.pmBottom{position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(740px,calc(100vw - 24px));display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;transition:opacity .22s,transform .22s;z-index:3}
.pmDrawer{width:100%;border-radius:18px;padding:8px 12px;pointer-events:auto;display:grid;gap:6px;transition:opacity .18s,transform .18s}
.pmDrawer[hidden]{display:none!important}
.pmStrip{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}
.pmChip{height:30px;padding:0 12px;border-radius:9999px;font-size:12.5px;font-weight:400;color:#1d1d1f;background:rgba(255,255,255,.76);border:1px solid rgba(0,0,0,.1);display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s,transform .1s}
.pmChip:hover{background:#ffffff;border-color:rgba(0,0,0,.22);color:#1d1d1f}
.pmChip:active{transform:scale(.97)}
.pmChip[aria-pressed=true]{background:#0066cc;border-color:#0066cc;color:#ffffff;font-weight:600}
.pmChip[aria-pressed=true]:hover{background:#0055b3;border-color:#0055b3;color:#ffffff}
.pmChip.pmLookToggle{border-style:dashed;border-color:rgba(0,0,0,.22)}
.pmChip.pmLookToggle[aria-pressed=true]{background:#0066cc;border-style:solid;border-color:#0066cc;color:#ffffff}
.pmDot{width:10px;height:10px;border-radius:50%;border:1px solid rgba(0,0,0,.18);flex:none}
.pmChip[aria-pressed=true] .pmDot{border-color:rgba(255,255,255,.75)}
.pmSliders{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px 12px;padding:3px 4px 2px}
.pmSlider{display:grid;gap:3px;min-width:0}
.pmSlider label{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#6e6e73;gap:4px;white-space:nowrap}
.pmSlider output{font-variant-numeric:tabular-nums;color:#1d1d1f;font-weight:600;font-size:11px}
.pmSlider input[type=range]{width:100%;margin:0;height:16px;accent-color:#0066cc;cursor:pointer}
.pmScenicHint{font-size:12.5px;color:#6e6e73;display:flex;align-items:center;justify-content:center;gap:10px;padding:2px 4px}

/* Shutter & Category Tab Dock */
.pmDockBar{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;max-width:620px;padding:6px 14px;border-radius:9999px;pointer-events:auto}
.pmDockSide{display:flex;align-items:center;gap:6px;flex:1;min-width:0}
.pmDockSide.right{justify-content:flex-end}
.pmTabBar{display:flex;align-items:center;gap:2px;padding:3px 4px;border-radius:9999px;pointer-events:auto}
.pmTab{height:28px;padding:0 13px;border-radius:9999px;font-size:12.5px;font-weight:400;color:#6e6e73;background:transparent;border:1px solid transparent;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}
.pmTab:hover{color:#1d1d1f;background:rgba(0,0,0,.05)}
.pmTab[aria-selected=true]{background:#ffffff;color:#0066cc;font-weight:600;border-color:rgba(0,0,0,.08)}

.pmQuickBtn{height:34px;padding:0 12px;border-radius:9999px;font-size:12.5px;font-weight:400;color:#1d1d1f;background:rgba(255,255,255,.76);border:1px solid rgba(0,0,0,.09);display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s,transform .1s}
.pmQuickBtn:hover{background:#ffffff;border-color:rgba(0,0,0,.2);color:#1d1d1f}
.pmQuickBtn:active{transform:scale(.96)}
.pmQuickBtn[aria-pressed=true]{background:#0066cc;border-color:#0066cc;color:#ffffff;font-weight:600}
.pmQuickBtn svg{width:14px;height:14px;flex:none}

/* Crisp Double-Ring Precision Shutter (White Center + Ink/Blue Ring) */
.pmShutterBtn{position:relative;width:54px;height:54px;border-radius:9999px;padding:0;border:2.5px solid #1d1d1f;background:rgba(255,255,255,.7);cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none;transition:transform .14s cubic-bezier(.22,1,.36,1),border-color .16s}
.pmShutterBtn::after{content:"";width:40px;height:40px;border-radius:9999px;background:#ffffff;border:1px solid rgba(0,0,0,.14);transition:transform .12s,background .15s,border-radius .15s,width .15s,height .15s}
.pmShutterBtn:hover{transform:scale(1.04);border-color:#0066cc}
.pmShutterBtn:hover::after{border-color:rgba(0,102,204,.28)}
.pmShutterBtn:active{transform:scale(.93)}
.pmShutterBtn:active::after{transform:scale(.9);background:#f5f5f7}
.pmShutterBtn.counting{border-color:#0066cc}
.pmShutterBtn.counting::after{width:22px;height:22px;background:#0066cc;border-color:#0066cc;border-radius:6px}

/* Clean UI Preview State */
#photoModeUI.uiClean .pmTop,#photoModeUI.uiClean .pmBottom,#photoModeUI.uiClean .pmCropLayer{opacity:0;pointer-events:none}
#photoModeUI.uiClean .pmRestoreUI{display:inline-flex}
.pmRestoreUI{display:none;position:absolute;top:max(12px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));pointer-events:auto;height:34px;padding:0 14px;border-radius:9999px;font-size:12.5px;font-weight:500;color:#1d1d1f;align-items:center;gap:6px;cursor:pointer;z-index:6}
.pmRestoreUI svg{width:14px;height:14px;flex:none}
.pmRestoreUI:hover{background:rgba(255,255,255,.94);color:#0066cc}

@media(max-width:860px){
 .pmTop{flex-wrap:wrap;justify-content:space-between;gap:6px}
 .pmTopLeft{max-width:60vw}
 .pmTopMid{order:3;width:100%;justify-content:center}
 .pmSpec .pmHideSm,.pmBtn kbd{display:none}
 .pmSliders{grid-template-columns:repeat(2,minmax(0,1fr))}
 .pmQuickBtn span.pmHideXs{display:none}
 .pmDockBar{padding:5px 10px;gap:8px}
 .pmShutterBtn{width:48px;height:48px}
 .pmShutterBtn::after{width:36px;height:36px}
}
@media(max-height:700px){
 .pmBottom{bottom:max(8px,env(safe-area-inset-bottom));gap:6px}
 .pmDrawer{padding:6px 10px}
 .pmShutterBtn{width:48px;height:48px}
 .pmShutterBtn::after{width:36px;height:36px}
}
 `;
 document.head.appendChild(s);
}

function gridMarkup(kind){
 if(kind==='thirds'){
  return `<line x1="33.33%" y1="0" x2="33.33%" y2="100%"/><line x1="66.67%" y1="0" x2="66.67%" y2="100%"/><line x1="0" y1="33.33%" x2="100%" y2="33.33%"/><line x1="0" y1="66.67%" x2="100%" y2="66.67%"/>`;
 }
 return '';
}

function updateCropFrame(){
 if(!root||!cropBoxEl)return;
 const vw=Math.max(1,window.innerWidth);
 const vh=Math.max(1,window.innerHeight);
 const rObj=getRatioObj();
 const targetAspect=rObj.w/rObj.h;
 const viewAspect=vw/vh;

 // Exact WYSIWYG center crop box matching share.js cover-crop math
 let cw,ch;
 if(viewAspect>targetAspect){
  ch=vh;
  cw=vh*targetAspect;
 }else{
  cw=vw;
  ch=vw/targetAspect;
 }
 const left=Math.round((vw-cw)*0.5);
 const top=Math.round((vh-ch)*0.5);
 const w=Math.round(cw);
 const h=Math.round(ch);

 cropBoxEl.style.left=left+'px';
 cropBoxEl.style.top=top+'px';
 cropBoxEl.style.width=w+'px';
 cropBoxEl.style.height=h+'px';

 if(maskTop){maskTop.style.left='0';maskTop.style.top='0';maskTop.style.width='100%';maskTop.style.height=Math.max(0,top)+'px'}
 if(maskBot){maskBot.style.left='0';maskBot.style.top=(top+h)+'px';maskBot.style.width='100%';maskBot.style.height=Math.max(0,vh-top-h)+'px'}
 if(maskLeft){maskLeft.style.left='0';maskLeft.style.top=top+'px';maskLeft.style.width=Math.max(0,left)+'px';maskLeft.style.height=h+'px'}
 if(maskRight){maskRight.style.left=(left+w)+'px';maskRight.style.top=top+'px';maskRight.style.width=Math.max(0,vw-left-w)+'px';maskRight.style.height=h+'px'}

 const tagEl=cropBoxEl.querySelector('[data-pm-crop-tag]');
 if(tagEl)tagEl.textContent=`${rObj.label} ${rObj.tag}`;
}

function getPlaceInfo(){
 const raw=opts.getPlace?.();
 if(raw&&typeof raw==='object'){
  return {
   place:raw.place||raw.name||document.getElementById('location')?.textContent||'大丰城区',
   subPlace:raw.subPlace||raw.sub||raw.zone||'',
   siteId:raw.siteId||raw.id||''
  };
 }
 return {
  place:typeof raw==='string'&&raw?raw:(document.getElementById('location')?.textContent||'大丰城区'),
  subPlace:'',
  siteId:''
 };
}

function getAtmosphereInfo(){
 const raw=opts.getAtmosphere?.();
 if(raw&&typeof raw==='object')return raw;
 return {timeText:'14:30',seasonName:'夏',weatherName:'晴朗',phase:0};
}

function pushFX(){
 const filt=getFilterObj();
 opts.setPhotoFX?.({
  enabled:isOpen,
  filter:filt.shaderId,
  bokeh:blurToBokeh(state.blurAmt),
  focusDist:lastFocusDist,
  vignette:state.vignette,
  grain:state.grain,
  exposure:state.exposure
 });
 opts.dirty?.();
}

function applyPreset(mode,snapNow=false){
 const p=opts.getPlayer?.()||{x:0,z:0,h:0,yaw:0,pitch:0};
 const jetpack=isJetpackMode();
 anchorYaw=p.yaw||0;
 state.mode=mode;

 if(mode==='selfie'){
  state.orbitYaw=anchorYaw+PI+(jetpack?0.22:0.18);
  state.orbitPitch=jetpack?0.06:0.12;
  state.dist=jetpack?1.45:1.28;
  state.focalMm=jetpack?48:52;
  state.camHeight=jetpack?0.16:0.24;
  state.offsetX=0.06;
  state.bodyTurn=0;
  state.lookAtCamera=true;
  state.pose=jetpack?'hover':'peace';
  state.expression='wink';
  state.blurAmt=0.82;
 }else if(mode==='half'){
  state.orbitYaw=anchorYaw+PI+0.24;
  state.orbitPitch=0.06;
  state.dist=jetpack?2.1:1.92;
  state.focalMm=45;
  state.camHeight=0.12;
  state.offsetX=-0.10;
  state.bodyTurn=-10;
  state.lookAtCamera=true;
  state.pose=jetpack?'hover':'hips';
  state.expression='smile';
  state.blurAmt=0.68;
 }else if(mode==='full'){
  state.orbitYaw=anchorYaw+PI+0.18;
  state.orbitPitch=-0.02;
  state.dist=jetpack?3.25:3.05;
  state.focalMm=36;
  state.camHeight=-0.12;
  state.offsetX=0;
  state.bodyTurn=12;
  state.lookAtCamera=true;
  state.pose=jetpack?'hover':'cool';
  state.expression='cool';
  state.blurAmt=0.48;
 }else if(mode==='aerial'){
  state.orbitYaw=anchorYaw+PI+0.62;
  state.orbitPitch=0.58;
  state.dist=jetpack?6.2:5.8;
  state.focalMm=26;
  state.camHeight=0.95;
  state.offsetX=-0.16;
  state.bodyTurn=0;
  state.lookAtCamera=false;
  state.pose=jetpack?'hover':'cheer';
  state.expression='laugh';
  state.blurAmt=0.14;
 }else if(mode==='scenic'){
  state.orbitYaw=anchorYaw;
  state.orbitPitch=clamp(p.pitch||(jetpack?-0.12:0),jetpack?-0.72:-0.45,jetpack?0.72:0.5);
  state.dist=0;
  state.focalMm=26;
  state.camHeight=0.1;
  state.offsetX=0;
  state.blurAmt=0;
 }else{
  // 'group' — 地标合拍 (default)
  state.mode='group';
  state.orbitYaw=anchorYaw+PI+(jetpack?0.32:0.26);
  state.orbitPitch=jetpack?-0.04:0.04;
  state.dist=jetpack?3.1:2.65;
  state.focalMm=28;
  state.camHeight=0.04;
  state.offsetX=state.ratio==='3:4'||state.ratio==='9:16'?-0.16:-0.36;
  state.bodyTurn=0;
  state.lookAtCamera=true;
  state.pose=jetpack?'hover':'wave';
  state.expression='smile';
  state.blurAmt=0.40;
 }

 if(snapNow){
  cur.orbitYaw=state.orbitYaw;
  cur.orbitPitch=state.orbitPitch;
  cur.dist=state.dist;
  cur.focalMm=state.focalMm;
  cur.camHeight=state.camHeight;
  cur.offsetX=state.offsetX;
 }
 syncUI();
 pushFX();
}

function updateTopReadout(){
 if(!root)return;
 const info=getPlaceInfo();
 const placeEl=root.querySelector('[data-pm-place]');
 if(placeEl)placeEl.textContent=info.place;
 const focalEl=root.querySelector('[data-pm-focal]');
 if(focalEl)focalEl.textContent=`${Math.round(state.focalMm)}mm`;
 const apEl=root.querySelector('[data-pm-ap]');
 if(apEl)apEl.textContent=blurToAperture(state.blurAmt);
 const airEl=root.querySelector('[data-pm-air]');
 if(airEl){
  const jetpack=isJetpackMode();
  const h=Math.max(0,Math.round(opts.getPlayer?.()?.h||0));
  airEl.hidden=!jetpack;
  if(jetpack)airEl.textContent=h>0?`悬空 ${h}m`:'火箭背包';
 }
 root.querySelectorAll('[data-pm-ratio]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pmRatio===state.ratio)));
 const gridBtn=root.querySelector('[data-pm-grid]');
 if(gridBtn)gridBtn.setAttribute('aria-pressed',String(state.grid!=='none'));
 if(gridSvg)gridSvg.innerHTML=gridMarkup(state.grid);
 const timerBtn=root.querySelector('[data-pm-timer]');
 if(timerBtn){
  timerBtn.setAttribute('aria-pressed',String(state.timerSec>0));
  const lbl=timerBtn.querySelector('[data-timer-lbl]');
  if(lbl)lbl.textContent=state.timerSec>0?'3s 倒计时':'倒计时';
 }
 updateCropFrame();
}

function renderDrawer(){
 const drawer=root?.querySelector('.pmDrawer');
 if(!drawer)return;
 drawer.hidden=!drawerOpen;
 if(!drawerOpen)return;

 if(activeTab==='camera'){
  drawer.innerHTML=`
   <div class="pmStrip">
    ${CAM_PRESETS.map(m=>`<button type="button" class="pmChip" data-pm-mode="${m.id}" aria-pressed="${state.mode===m.id}">${m.name}</button>`).join('')}
   </div>`;
 }else if(activeTab==='pose'){
  if(state.mode==='scenic'){
   drawer.innerHTML=`<div class="pmScenicHint"><span>当前为纯净风景模式（角色已隐藏）</span><button type="button" class="pmChip" data-pm-mode="group" aria-pressed="false">切回地标合拍</button></div>`;
  }else{
   const list=isJetpackMode()?[JETPACK_POSE,...POSES]:POSES;
   drawer.innerHTML=`
    <div class="pmStrip">
     ${list.map(p=>`<button type="button" class="pmChip" data-pm-pose="${p.id}" aria-pressed="${state.pose===p.id}">${p.name}</button>`).join('')}
    </div>`;
  }
 }else if(activeTab==='expr'){
  if(state.mode==='scenic'){
   drawer.innerHTML=`<div class="pmScenicHint"><span>当前为纯净风景模式（角色已隐藏）</span><button type="button" class="pmChip" data-pm-mode="selfie" aria-pressed="false">切到自拍特写</button></div>`;
  }else{
   drawer.innerHTML=`
    <div class="pmStrip">
     ${EXPRESSIONS.map(e=>`<button type="button" class="pmChip" data-pm-expr="${e.id}" aria-pressed="${state.expression===e.id}">${e.name}</button>`).join('')}
     <button type="button" class="pmChip pmLookToggle" data-pm-look aria-pressed="${state.lookAtCamera}">看向镜头</button>
    </div>`;
  }
 }else if(activeTab==='filter'){
  drawer.innerHTML=`
   <div class="pmStrip">
    ${FILTERS.map(f=>`<button type="button" class="pmChip" data-pm-filter="${f.id}" aria-pressed="${state.filterKey===f.id}"><span class="pmDot" style="background:${f.dot}"></span>${f.name}</button>`).join('')}
   </div>`;
 }else{
  drawer.innerHTML=`
   <div class="pmSliders">
    <div class="pmSlider"><label>焦距 <output data-out="focalMm">${Math.round(state.focalMm)}mm</output></label><input type="range" data-range="focalMm" min="24" max="85" step="1" value="${state.focalMm}"></div>
    <div class="pmSlider"><label>曝光 <output data-out="exposure">${state.exposure>=0?'+':''}${state.exposure.toFixed(1)} EV</output></label><input type="range" data-range="exposure" min="-1" max="1" step="0.05" value="${state.exposure}"></div>
    <div class="pmSlider"><label>角色旋转 <output data-out="bodyTurn">${Math.round(state.bodyTurn)}°</output></label><input type="range" data-range="bodyTurn" min="-180" max="180" step="2" value="${state.bodyTurn}"></div>
    <div class="pmSlider"><label>镜头高度 <output data-out="camHeight">${state.camHeight>=0?'+':''}${state.camHeight.toFixed(2)}m</output></label><input type="range" data-range="camHeight" min="-0.55" max="1.25" step="0.02" value="${state.camHeight}"></div>
    <div class="pmSlider"><label>景深柔光 <output data-out="blurAmt">${blurToAperture(state.blurAmt)}</output></label><input type="range" data-range="blurAmt" min="0" max="1" step="0.02" value="${state.blurAmt}"></div>
   </div>`;
 }

 bindDrawerInputs(drawer);
}

function bindDrawerInputs(drawer){
 drawer.querySelectorAll('[data-pm-mode]').forEach(b=>b.onclick=()=>applyPreset(b.dataset.pmMode,false));
 drawer.querySelectorAll('[data-pm-pose]').forEach(b=>b.onclick=()=>{state.pose=b.dataset.pmPose;syncUI();opts.dirty?.()});
 drawer.querySelectorAll('[data-pm-expr]').forEach(b=>b.onclick=()=>{state.expression=b.dataset.pmExpr;syncUI();opts.dirty?.()});
 drawer.querySelector('[data-pm-look]')?.addEventListener('click',()=>{state.lookAtCamera=!state.lookAtCamera;syncUI();opts.dirty?.()});
 drawer.querySelectorAll('[data-pm-filter]').forEach(b=>b.onclick=()=>{state.filterKey=b.dataset.pmFilter;syncUI();pushFX()});
 drawer.querySelectorAll('input[data-range]').forEach(inp=>{
  inp.oninput=()=>{
   const k=inp.dataset.range,v=Number(inp.value);
   state[k]=v;
   const out=drawer.querySelector(`[data-out="${k}"]`);
   if(out){
    if(k==='focalMm')out.textContent=`${Math.round(v)}mm`;
    else if(k==='exposure')out.textContent=`${v>=0?'+':''}${v.toFixed(1)} EV`;
    else if(k==='bodyTurn')out.textContent=`${Math.round(v)}°`;
    else if(k==='camHeight')out.textContent=`${v>=0?'+':''}${v.toFixed(2)}m`;
    else if(k==='blurAmt')out.textContent=blurToAperture(v);
   }
   updateTopReadout();
   if(k==='blurAmt'||k==='exposure')pushFX();
   else opts.dirty?.();
  };
 });
}

function syncUI(){
 if(!root)return;
 root.querySelectorAll('.pmTab').forEach(b=>{
  const sel=drawerOpen&&b.dataset.pmTab===activeTab;
  b.setAttribute('aria-selected',String(sel));
 });
 root.classList.toggle('uiClean',uiClean);
 updateTopReadout();
 renderDrawer();
}

function cancelCountdown(){
 if(countdownTimer){clearTimeout(countdownTimer);countdownTimer=null}
 countdownRemaining=0;
 if(countdownEl)countdownEl.classList.remove('show');
 const shBtn=root?.querySelector('[data-pm-shutter]');
 if(shBtn)shBtn.classList.remove('counting');
}

function triggerShutter(){
 if(!isOpen||capturing)return;
 if(countdownTimer){
  cancelCountdown();
  opts.toast?.('已取消倒计时',900);
  return;
 }
 if(state.timerSec>0){
  countdownRemaining=state.timerSec;
  const shBtn=root?.querySelector('[data-pm-shutter]');
  if(shBtn)shBtn.classList.add('counting');
  const tick=()=>{
   if(!isOpen){cancelCountdown();return}
   if(countdownRemaining<=0){
    cancelCountdown();
    takeShutter();
    return;
   }
   if(countdownEl){
    countdownEl.innerHTML=`<div class="pmCountOrb"><b>${countdownRemaining}</b><span>摆好姿势</span></div>`;
    countdownEl.classList.add('show');
   }
   countdownRemaining--;
   countdownTimer=setTimeout(tick,950);
  };
  tick();
 }else{
  takeShutter();
 }
}

function buildDOM(){
 if(root)return;
 injectStyles();
 flashEl=document.createElement('div');
 flashEl.id='photoFlash';
 flashEl.setAttribute('aria-hidden','true');
 document.body.appendChild(flashEl);

 root=document.createElement('div');
 root.id='photoModeUI';
 root.hidden=true;
 root.setAttribute('role','region');
 root.setAttribute('aria-label','互动合影取景器');
 root.innerHTML=`
  <div class="pmDragStage" aria-label="拖动环绕机位，滚轮调节焦距"></div>

  <div class="pmCropLayer" aria-hidden="true">
   <div class="pmMask" data-mask="top"></div>
   <div class="pmMask" data-mask="bot"></div>
   <div class="pmMask" data-mask="left"></div>
   <div class="pmMask" data-mask="right"></div>
   <div class="pmCropBox">
    <span class="pmCorner tl"></span><span class="pmCorner tr"></span>
    <span class="pmCorner bl"></span><span class="pmCorner br"></span>
    <span class="pmCropTag" data-pm-crop-tag>3:4 小红书</span>
    <svg class="pmGrid" preserveAspectRatio="none"></svg>
   </div>
  </div>

  <div class="pmCountdown" aria-live="polite"></div>

  <button type="button" class="pmGlass pmRestoreUI" data-pm-unhide>
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>
   <span>恢复界面 (H)</span>
  </button>

  <div class="pmTop">
   <div class="pmTopLeft pmGlass">
    <button type="button" class="pmBtn" data-pm-exit title="退出合影模式 (Esc)">
     <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>
     <span>退出</span>
     <kbd>Esc</kbd>
    </button>
    <span class="pmTopSep" aria-hidden="true"></span>
    <div class="pmPlace"><i></i><span data-pm-place>大丰漫游</span></div>
   </div>

   <div class="pmTopMid pmGlass" role="group" aria-label="社交平台画幅比例">
    ${RATIOS.map(r=>`<button type="button" class="pmBtn ratioBtn" data-pm-ratio="${r.id}" aria-pressed="${state.ratio===r.id}">${r.label}<small>${r.tag}</small></button>`).join('')}
   </div>

   <div class="pmTopRight pmGlass">
    <div class="pmSpec">
     <span class="pmBadgeAir pmHideSm" data-pm-air hidden>悬空</span>
     <b data-pm-focal>32mm</b>
     <span class="pmHideSm" data-pm-ap>f/2.6</span>
    </div>
    <button type="button" class="pmBtn" data-pm-grid aria-pressed="true" title="开关九宫格构图线 (G)">
     <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="1.8"/><path d="M6 2v12M10 2v12M2 6h12M2 10h12"/></svg>
     <span>九宫格</span>
    </button>
   </div>
  </div>

  <div class="pmBottom">
   <div class="pmDrawer pmGlass"></div>

   <div class="pmTabBar pmGlass" role="tablist" aria-label="拍照控制分类">
    ${DRAWER_TABS.map(t=>`<button type="button" class="pmTab" role="tab" data-pm-tab="${t.id}" aria-selected="${t.id===activeTab}">${t.label}</button>`).join('')}
   </div>

   <div class="pmDockBar pmGlass">
    <div class="pmDockSide">
     <button type="button" class="pmQuickBtn" data-pm-timer aria-pressed="false" title="开关 3 秒自拍倒计时 (T)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2h6"/></svg>
      <span data-timer-lbl>倒计时</span>
     </button>
    </div>

    <button type="button" class="pmShutterBtn" data-pm-shutter aria-label="拍照 (空格)" title="按下快门 · 进入大丰出片工坊 (Space / Enter)"></button>

    <div class="pmDockSide right">
     <button type="button" class="pmQuickBtn" data-pm-reset title="重置当前机位 (R)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
      <span class="pmHideXs">重置</span>
     </button>
     <button type="button" class="pmQuickBtn" data-pm-hide title="隐藏界面纯净预览 (H)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>
      <span class="pmHideXs">净屏</span>
     </button>
    </div>
   </div>
  </div>`;
 document.body.appendChild(root);

 dragStage=root.querySelector('.pmDragStage');
 cropBoxEl=root.querySelector('.pmCropBox');
 gridSvg=root.querySelector('.pmGrid');
 countdownEl=root.querySelector('.pmCountdown');
 maskTop=root.querySelector('[data-mask="top"]');
 maskBot=root.querySelector('[data-mask="bot"]');
 maskLeft=root.querySelector('[data-mask="left"]');
 maskRight=root.querySelector('[data-mask="right"]');

 root.querySelector('[data-pm-exit]').onclick=()=>closePhotoMode();
 root.querySelector('[data-pm-hide]').onclick=()=>{uiClean=true;syncUI()};
 root.querySelector('[data-pm-unhide]').onclick=()=>{uiClean=false;syncUI()};
 root.querySelector('[data-pm-shutter]').onclick=()=>triggerShutter();
 root.querySelector('[data-pm-reset]').onclick=()=>{applyPreset(state.mode,false);opts.toast?.('已重置当前机位',900)};
 root.querySelector('[data-pm-grid]').onclick=()=>{
  state.grid=state.grid==='thirds'?'none':'thirds';
  syncUI();
  opts.toast?.(state.grid==='thirds'?'九宫格构图已开启':'九宫格构图已关闭',850);
 };
 root.querySelector('[data-pm-timer]').onclick=()=>{
  state.timerSec=state.timerSec>0?0:3;
  updateTopReadout();
  opts.toast?.(state.timerSec>0?'已开启 3 秒倒计时自拍':'已关闭倒计时',950);
 };
 root.querySelectorAll('[data-pm-ratio]').forEach(b=>b.onclick=()=>{
  state.ratio=b.dataset.pmRatio;
  updateTopReadout();
  const rObj=getRatioObj();
  opts.toast?.(`画幅已切换 · ${rObj.label} ${rObj.tag}`,950);
 });
 root.querySelectorAll('.pmTab').forEach(b=>b.onclick=()=>{
  const tab=b.dataset.pmTab;
  if(activeTab===tab&&drawerOpen){
   drawerOpen=false;
  }else{
   activeTab=tab;
   drawerOpen=true;
  }
  syncUI();
 });

 // Direct 360° orbit / pan / pinch-zoom on the unobstructed live viewfinder
 let panMode=false;
 dragStage.addEventListener('contextmenu',e=>e.preventDefault());
 dragStage.addEventListener('dblclick',()=>{applyPreset(state.mode,false);opts.toast?.('已重置机位',850)});
 dragStage.addEventListener('pointerdown',e=>{
  if(!isOpen)return;
  dragStage.setPointerCapture?.(e.pointerId);
  activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  panMode=e.button===2||e.shiftKey;
  if(activePointers.size===2){
   const pts=[...activePointers.values()];
   pinchStartDist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1;
   pinchStartFocal=state.focalMm;
  }
 });
 dragStage.addEventListener('pointermove',e=>{
  if(!isOpen||!activePointers.has(e.pointerId))return;
  const prev=activePointers.get(e.pointerId);
  const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
  activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(activePointers.size===2){
   const pts=[...activePointers.values()];
   const d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1;
   state.focalMm=clamp(pinchStartFocal*(d/pinchStartDist),24,85);
   updateTopReadout();
   const r=root.querySelector('input[data-range="focalMm"]');
   if(r){r.value=String(Math.round(state.focalMm));const o=root.querySelector('[data-out="focalMm"]');if(o)o.textContent=`${Math.round(state.focalMm)}mm`}
   opts.dirty?.();
   return;
  }
  if(panMode){
   state.offsetX=clamp(state.offsetX-dx*0.0032,-0.95,0.95);
   state.camHeight=clamp(state.camHeight+dy*0.0032,-0.55,1.25);
   const rh=root.querySelector('input[data-range="camHeight"]');
   if(rh){rh.value=String(state.camHeight);const o=root.querySelector('[data-out="camHeight"]');if(o)o.textContent=`${state.camHeight>=0?'+':''}${state.camHeight.toFixed(2)}m`}
   opts.dirty?.();
  }else{
   photoModeDrag(dx,dy);
  }
 });
 const endPtr=e=>{activePointers.delete(e.pointerId);if(activePointers.size<2)pinchStartDist=0};
 dragStage.addEventListener('pointerup',endPtr);
 dragStage.addEventListener('pointercancel',endPtr);
 dragStage.addEventListener('lostpointercapture',endPtr);
 dragStage.addEventListener('wheel',e=>{
  if(!isOpen)return;
  e.preventDefault();
  photoModeWheel(e.deltaY);
 },{passive:false});

 window.addEventListener('resize',()=>{if(isOpen)updateCropFrame()});
 window.addEventListener('keydown',onKeyDown,true);
}

function onKeyDown(e){
 if(!isOpen)return;
 const tag=e.target?.tagName;
 if(tag==='INPUT'||tag==='TEXTAREA')return;
 if(e.code==='Escape'){
  e.preventDefault();e.stopImmediatePropagation();
  if(countdownTimer){cancelCountdown();opts.toast?.('已取消倒计时',850);return}
  closePhotoMode();return;
 }
 if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();triggerShutter();return}
 if(e.code==='KeyH'){e.preventDefault();e.stopImmediatePropagation();uiClean=!uiClean;syncUI();return}
 if(e.code==='KeyG'){
  e.preventDefault();e.stopImmediatePropagation();
  state.grid=state.grid==='thirds'?'none':'thirds';
  syncUI();opts.toast?.(state.grid==='thirds'?'九宫格构图已开启':'九宫格构图已关闭',850);return;
 }
 if(e.code==='KeyT'){
  e.preventDefault();e.stopImmediatePropagation();
  state.timerSec=state.timerSec>0?0:3;updateTopReadout();
  opts.toast?.(state.timerSec>0?'已开启 3 秒倒计时自拍':'已关闭倒计时',900);return;
 }
 if(e.code==='KeyR'){e.preventDefault();e.stopImmediatePropagation();applyPreset(state.mode,false);opts.toast?.('已重置机位',850);return}
 const presetByKey=CAM_PRESETS.find(m=>`Digit${m.key}`===e.code);
 if(presetByKey){e.preventDefault();e.stopImmediatePropagation();applyPreset(presetByKey.id,false);return}
}

function applyPhotoCamera(cam,p,q,dt){
 const k=dt>0?1-Math.exp(-Math.min(dt,0.12)*12):1;
 const dYaw=wrapAngle(state.orbitYaw-cur.orbitYaw);
 const dPitch=state.orbitPitch-cur.orbitPitch;
 const dDist=state.dist-cur.dist;
 const dFocal=state.focalMm-cur.focalMm;
 const dH=state.camHeight-cur.camHeight;
 const dX=state.offsetX-cur.offsetX;
 cur.orbitYaw+=dYaw*k;
 cur.orbitPitch+=dPitch*k;
 cur.dist+=dDist*k;
 cur.focalMm+=dFocal*k;
 cur.camHeight+=dH*k;
 cur.offsetX+=dX*k;
 if(Math.abs(dYaw)+Math.abs(dPitch)+Math.abs(dDist)+Math.abs(dFocal)*0.02+Math.abs(dH)+Math.abs(dX)>0.0015){
  opts.dirty?.();
 }

 const aspect=Math.max(0.45,cam.aspect||(innerWidth/Math.max(1,innerHeight)));
 const portraitBoost=aspect<1?Math.min(1.36,1/Math.sqrt(aspect)):1;
 const baseFov=2*Math.atan(14/clamp(cur.focalMm,20,100))*(180/PI);
 const targetFov=clamp(baseFov*portraitBoost,16,88);
 if(Math.abs(cam.fov-targetFov)>0.01){
  cam.fov=targetFov;
  cam.updateProjectionMatrix();
 }

 const jetpack=isJetpackMode(q);
 const hoverH=jetpack&&savedHoverH!==null?savedHoverH:(p.h||0);
 const baseY=hoverH+terrainY(p.x,p.z);
 if(state.mode==='scenic'){
  const fx=Math.sin(cur.orbitYaw),fz=-Math.cos(cur.orbitYaw);
  const rx=Math.cos(cur.orbitYaw),rz=Math.sin(cur.orbitYaw);
  const cx=p.x+fx*cur.dist+rx*cur.offsetX;
  const cz=p.z+fz*cur.dist+rz*cur.offsetX;
  let cy=baseY+1.66+cur.camHeight;
  const floor=terrainY(cx,cz)+groundHeight(cx,cz,hoverH)+0.2;
  if(cy<floor)cy=floor;
  cam.position.set(cx,cy,cz);
  cam.rotation.order='YXZ';
  cam.rotation.set(cur.orbitPitch,-cur.orbitYaw,0,'YXZ');
  lastCamPos.x=cx;lastCamPos.y=cy;lastCamPos.z=cz;
  lastFocusDist=8.0;
 }else{
  const cp=Math.cos(cur.orbitPitch),sp=Math.sin(cur.orbitPitch);
  let basePivotOffset=1.18;
  if(state.mode==='selfie')basePivotOffset=jetpack?1.36:1.45;
  else if(state.mode==='half')basePivotOffset=jetpack?1.24:1.30;
  else if(state.mode==='full')basePivotOffset=jetpack?1.02:0.96;
  else if(state.mode==='aerial')basePivotOffset=jetpack?1.08:1.0;
  else basePivotOffset=jetpack?1.15:1.22;

  const pivotY=baseY+basePivotOffset+cur.camHeight*0.35;
  const cx=p.x+Math.sin(cur.orbitYaw)*cp*cur.dist;
  const cz=p.z-Math.cos(cur.orbitYaw)*cp*cur.dist;
  let cy=pivotY+sp*cur.dist+cur.camHeight*0.65;
  const floor=terrainY(cx,cz)+groundHeight(cx,cz,hoverH)+0.16;
  if(cy<floor)cy=floor;
  const rx=-Math.cos(cur.orbitYaw),rz=-Math.sin(cur.orbitYaw);
  const lx=p.x+rx*cur.offsetX;
  const lz=p.z+rz*cur.offsetX;
  cam.position.set(cx,cy,cz);
  cam.lookAt(lx,pivotY,lz);
  lastCamPos.x=cx;lastCamPos.y=cy;lastCamPos.z=cz;
  lastFocusDist=Math.max(0.65,Math.hypot(cx-p.x,cy-(baseY+(jetpack?1.15:1.42)),cz-p.z));
 }
}

async function takeShutter(){
 if(!isOpen||capturing)return;
 capturing=true;
 try{
  opts.playShutter?.();
  if(flashEl){
   flashEl.classList.add('fire');
   requestAnimationFrame(()=>requestAnimationFrame(()=>flashEl.classList.remove('fire')));
  }
  const prevVis=root.style.visibility;
  root.style.visibility='hidden';
  if(flashEl)flashEl.style.visibility='hidden';

  // Ensure one clean full-res WebGL frame without any UI overlay
  opts.dirty?.();
  if(typeof opts.renderFrame==='function'){
   opts.renderFrame();
  }else{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  }

  const world=document.getElementById('world');
  if(!world||!world.width||!world.height){
   root.style.visibility=prevVis;
   if(flashEl)flashEl.style.visibility='';
   opts.toast?.('拍摄失败，画布未就绪',1400);
   return;
  }

  const snapCanvas=document.createElement('canvas');
  snapCanvas.width=world.width;
  snapCanvas.height=world.height;
  const g=snapCanvas.getContext('2d');
  g.drawImage(world,0,0);

  const blob=await new Promise(res=>snapCanvas.toBlob(b=>res(b),'image/png'));

  const placeInfo=getPlaceInfo();
  const atmo=getAtmosphereInfo();
  const filtObj=getFilterObj();
  const modeObj=CAM_PRESETS.find(m=>m.id===state.mode)||CAM_PRESETS[3];
  const poseObj=(state.pose===JETPACK_POSE.id?JETPACK_POSE:POSES.find(p=>p.id===state.pose))||POSES[0];

  const meta={
   place:placeInfo.place,
   subPlace:placeInfo.subPlace,
   siteId:placeInfo.siteId,
   timeText:atmo.timeText||'14:30',
   seasonName:atmo.seasonName||'夏',
   weatherName:atmo.weatherName||'晴朗',
   phase:atmo.phase??0,
   focalMm:Math.round(state.focalMm),
   aperture:blurToAperture(state.blurAmt),
   filterName:filtObj.name,
   filterId:filtObj.shaderId,
   mode:state.mode,
   modeName:modeObj.name,
   poseName:poseObj.name,
   ratio:state.ratio,
   jetpack:isJetpackMode(),
   timestamp:Date.now()
  };

  root.style.visibility=prevVis;
  if(flashEl)flashEl.style.visibility='';

  closePhotoMode({silent:true,keepState:true});
  opts.openShare?.({canvas:snapCanvas,blob,meta,ratio:state.ratio});
 }finally{
  capturing=false;
 }
}

export function initPhotoMode(options={}){
 opts={...opts,...options};
 buildDOM();
}

export function openPhotoMode(presetMode='group'){
 buildDOM();
 if(document.pointerLockElement)document.exitPointerLock?.();
 opts.screen?.('');

 const hud=document.getElementById('hud');
 const phoneBtn=document.getElementById('phoneBtn');
 if(!isOpen){
  hudBackupHidden=hud?hud.classList.contains('hidden'):false;
  if(hud)hud.classList.add('hidden');
  if(phoneBtn){phoneBackupDisplay=phoneBtn.style.display;phoneBtn.style.display='none'}
 }

 isOpen=true;
 uiClean=false;
 cancelCountdown();
 activePointers.clear();
 root.hidden=false;
 const pOpen=opts.getPlayer?.();
 savedHoverH=isJetpackMode()&&pOpen&&Number.isFinite(pOpen.h)?pOpen.h:null;

 if(presetMode==='resume'&&hasSavedState){
  syncUI();
  pushFX();
 }else{
  const mode=CAM_PRESETS.some(m=>m.id===presetMode)?presetMode:'group';
  applyPreset(mode,true);
  hasSavedState=true;
 }

 opts.setPhotoCamera?.(applyPhotoCamera);
 opts.onToggle?.(true);
 opts.dirty?.();
 requestAnimationFrame(()=>updateCropFrame());
 return true;
}

export function closePhotoMode({silent=false,keepState=false}={}){
 if(!isOpen)return false;
 cancelCountdown();
 isOpen=false;
 uiClean=false;
 activePointers.clear();
 savedHoverH=null;
 if(!keepState)hasSavedState=false;
 if(root)root.hidden=true;

 const hud=document.getElementById('hud');
 if(hud&&!hudBackupHidden)hud.classList.remove('hidden');
 const phoneBtn=document.getElementById('phoneBtn');
 if(phoneBtn)phoneBtn.style.display=phoneBackupDisplay;

 opts.setPhotoCamera?.(null);
 opts.setPhotoFX?.({enabled:false,filter:0,bokeh:0,focusDist:2.4,vignette:0,grain:0,exposure:0});
 opts.onToggle?.(false);
 opts.dirty?.();
 if(!silent)document.getElementById('world')?.focus?.({preventScroll:true});
 return true;
}

export const photoModeOpen=()=>isOpen;

export function photoModeDrag(dx,dy){
 if(!isOpen)return;
 const jetpack=isJetpackMode();
 if(state.mode==='scenic'){
  state.orbitYaw=wrapAngle(state.orbitYaw+dx*0.0048);
  state.orbitPitch=clamp(state.orbitPitch-dy*0.0042,jetpack?-0.95:-0.65,jetpack?0.85:0.72);
 }else{
  state.orbitYaw=wrapAngle(state.orbitYaw-dx*0.0062);
  state.orbitPitch=clamp(state.orbitPitch+dy*0.005,jetpack?-0.78:-0.34,jetpack?0.96:0.86);
 }
 opts.dirty?.();
}

export function photoModeWheel(deltaY){
 if(!isOpen)return;
 const step=deltaY>0?-3:3;
 state.focalMm=clamp(state.focalMm+step,24,85);
 updateTopReadout();
 const r=root?.querySelector('input[data-range="focalMm"]');
 if(r){
  r.value=String(Math.round(state.focalMm));
  const o=root.querySelector('[data-out="focalMm"]');
  if(o)o.textContent=`${Math.round(state.focalMm)}mm`;
 }
 opts.dirty?.();
}

export function photoModeFrame(dt,t){
 if(!isOpen)return;
 const p=opts.getPlayer?.();
 const q=opts.getDrive?.();
 if(!p)return;
 const jetpack=isJetpackMode(q);
 if(jetpack&&savedHoverH!==null&&Number.isFinite(savedHoverH)){
  p.h=savedHoverH;
 }

 const filt=getFilterObj();
 opts.setPhotoFX?.({
  enabled:true,
  filter:filt.shaderId,
  bokeh:blurToBokeh(state.blurAmt),
  focusDist:lastFocusDist,
  vignette:state.vignette,
  grain:state.grain,
  exposure:state.exposure
 });

 const baseFaceYaw=cur.orbitYaw;
 const bodyYaw=wrapAngle(baseFaceYaw+(state.bodyTurn*PI/180));
 const headRelYaw=state.lookAtCamera?clamp(wrapAngle(baseFaceYaw-bodyYaw),-0.9,0.9):0;
 const headRelPitch=state.lookAtCamera?clamp(cur.orbitPitch*0.65,-0.32,0.38):0;

 opts.poseActorForPhoto?.(p,q,{
  visible:state.mode!=='scenic',
  yaw:bodyYaw,
  headYaw:headRelYaw,
  headPitch:headRelPitch,
  pose:state.pose,
  expression:state.expression,
  lookAtCamera:state.lookAtCamera,
  cameraPos:{...lastCamPos},
  jetpack,
  aerial:jetpack,
  hover:jetpack,
  hoverAltitude:p.h||0
 },t);
}
