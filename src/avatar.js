// Dafeng Roam — Apple Gallery 3D Anime Character Studio (角色工坊)
// Renders our 4 CC0 1.0 Japanese anime showcase VRM heroes with native @pixiv/three-vrm MToon
// cel-shading, balanced museum portrait lighting, HiDPI 360° turntable, 6 natural expressions,
// 6 poses, subtle color tinting, body scale, and 3D layered accessories.
import * as T from 'three';
import { createZACharacter } from './za/zaRig.js';
import {
  SHOWCASE_HEROES,
  SKIN_TONES,
  HAIR_TINT_SWATCHES,
  OUTFIT_TINT_SWATCHES,
  EYE_TINT_SWATCHES,
  SHOULDER_PAL_STYLES,
  NECKWEAR_STYLES,
  BAG_STYLES,
  HAIR_ACC_STYLES,
  HEADWEAR_STYLES,
  EYEWEAR_STYLES,
  EARRING_STYLES,
  ACCESSORY_COLORS,
  HEADWEAR_COLORS,
  EYEWEAR_COLORS,
  EXPRESSIONS,
  STUDIO_POSES,
  DEFAULT_DNA,
  createHeroDefaultDNA,
  generateUniqueLook,
  getShowcaseHeroById,
  cloneDNA,
  normalizeDNA,
} from './za/zaCatalog.js';
import { setActorAppearance, actorAppearance } from './character.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ZA_STORE_KEY = 'df.za.avatar.v3';

const TABS = [
  ['models', '角色甄选'],
  ['colors', '肤色与发色'],
  ['accessories', '立体配饰'],
  ['studio', '表情动作'],
];

const TAB_ICONS = {
  models: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="5.2" height="5.2" rx="1.3"/><rect x="10.3" y="2.5" width="5.2" height="5.2" rx="1.3"/><rect x="2.5" y="10.3" width="5.2" height="5.2" rx="1.3"/><rect x="10.3" y="10.3" width="5.2" height="5.2" rx="1.3"/></svg>',
  colors: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="6.5"/><circle cx="7" cy="7.2" r="1"/><circle cx="11.2" cy="7.2" r="1"/><circle cx="7.4" cy="11.2" r="1"/><path d="M11.6 11.4c.7-.6 1.2-1.4 1.3-2.3"/></svg>',
  accessories: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 3.2 9 5l2.8-1.8 3.7 2.2-1.5 3.1-1.8-.9v7.2H5.8V7.6l-1.8.9-1.5-3.1 3.7-2.2Z"/></svg>',
  studio: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="6.5"/><path d="M6.6 10.7c.6.8 1.4 1.2 2.4 1.2s1.8-.4 2.4-1.2"/><circle cx="6.8" cy="7.6" r=".8" fill="currentColor" stroke="none"/><circle cx="11.2" cy="7.6" r=".8" fill="currentColor" stroke="none"/></svg>',
};

const CLOSE_ICON_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';

// Balanced soft museum portrait lighting for crisp MToon cel-shading (zero overexposure/white glare)
const LIGHTING = {
  salon: {
    label: '柔光棚',
    bg: 'radial-gradient(ellipse at 50% 28%, #f4f6f8 0%, #ecf0f4 56%, #e6ebf0 100%)',
    keyDir: [0.42, 0.58, 0.76],
    keyHex: '#fffdf9',
    keyInt: 0.92,
    fillHex: '#dce7f7',
    fillInt: 0.34,
    rimHex: '#e6f0ff',
    rimInt: 0.36,
    hemiSky: '#f6f8fb',
    hemiGnd: '#cfd7e2',
    hemiInt: 0.72,
    ring: '#c3ccd6',
  },
  day: {
    label: '晴空光',
    bg: 'radial-gradient(ellipse at 50% 24%, #f4f8fc 0%, #e9f0f7 58%, #dfe8f2 100%)',
    keyDir: [-0.36, 0.66, 0.76],
    keyHex: '#fffcf5',
    keyInt: 0.98,
    fillHex: '#d4e6fa',
    fillInt: 0.36,
    rimHex: '#e2f0ff',
    rimInt: 0.38,
    hemiSky: '#f2f7fd',
    hemiGnd: '#ccd7e6',
    hemiInt: 0.74,
    ring: '#bccad9',
  },
  sunset: {
    label: '暖调棚',
    bg: 'radial-gradient(ellipse at 50% 28%, #f7f2eb 0%, #eee5db 58%, #e3d7c9 100%)',
    keyDir: [-0.56, 0.38, 0.74],
    keyHex: '#ffe4c4',
    keyInt: 0.94,
    fillHex: '#eedfe6',
    fillInt: 0.32,
    rimHex: '#ffd7ad',
    rimInt: 0.42,
    hemiSky: '#fbf2e6',
    hemiGnd: '#d8cabd',
    hemiInt: 0.68,
    ring: '#cfc0b0',
  },
  night: {
    label: '清冷棚',
    bg: 'radial-gradient(ellipse at 50% 24%, #edf2f7 0%, #e2e8f0 58%, #d6dee9 100%)',
    keyDir: [0.38, 0.54, 0.78],
    keyHex: '#e4eeff',
    keyInt: 0.86,
    fillHex: '#cddcf4',
    fillInt: 0.34,
    rimHex: '#bed4ff',
    rimInt: 0.44,
    hemiSky: '#e8effa',
    hemiGnd: '#c4cddb',
    hemiInt: 0.66,
    ring: '#bcc6d6',
  },
};

const CAM_PRESETS = [
  { id: 'full', label: '全身', dist: 3.72, yFrac: 0.49, yaw: 0.20, pitch: 0.04 },
  { id: 'bust', label: '半身', dist: 1.54, yFrac: 0.74, yaw: 0.16, pitch: 0.03 },
  { id: 'face', label: '特写', dist: 0.84, yFrac: 0.88, yaw: 0.08, pitch: 0.02 },
  { id: 'profile', label: '侧面', dist: 1.18, yFrac: 0.84, yaw: 1.16, pitch: 0.02 },
];

const STUDIO_CSS = `
#avatarPanel.avatarPanel{width:min(1220px,96vw);max-height:94dvh;color:#1d1d1f;border:0;padding:0;background:transparent;overflow:visible;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#avatarPanel.avatarPanel::backdrop{background:rgba(29,29,31,.24);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#avatarPanel button,#avatarPanel input{font-family:inherit}
#avatarPanel button:focus-visible{outline:2px solid #0071e3;outline-offset:2px}
#avatarPanel .avatarEditor{display:flex;flex-direction:column;max-height:94dvh;border:1px solid #e0e0e0;border-radius:18px;overflow:hidden;background:#ffffff;box-shadow:3px 5px 30px rgba(0,0,0,.18)}
#avatarPanel .avatarHead{height:68px;flex:none;padding:0 24px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e0e0e0;background:#ffffff}
#avatarPanel .avatarHead>div{display:flex;flex-direction:column-reverse;gap:2px}
#avatarPanel .avatarHead small{font-size:12px;font-weight:400;letter-spacing:0;color:#6e6e73;text-transform:none;display:block;line-height:1.3}
#avatarPanel .avatarHead h2{margin:0;font-size:20px;font-weight:600;letter-spacing:-0.015em;color:#1d1d1f;display:flex;align-items:center;gap:10px;line-height:1.2}
#avatarPanel .avatarHead h2 span.zaBadge{font-size:11px;font-weight:600;letter-spacing:.02em;padding:2px 9px;border-radius:9999px;background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73}
#avatarPanel .close,#avatarPanel .avatarClose{width:34px;height:34px;border-radius:50%;border:1px solid rgba(0,0,0,.06);background:#f5f5f7;color:#6e6e73;font-size:18px;line-height:1;display:grid;place-items:center;padding:0;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
#avatarPanel .close:hover,#avatarPanel .avatarClose:hover{background:#e8e8ed;border-color:rgba(0,0,0,.10);color:#1d1d1f}
#avatarPanel .avatarWorkspace{display:grid;grid-template-columns:144px minmax(360px,1.22fr) 406px;min-height:580px;height:min(748px,calc(94dvh - 68px));overflow:hidden;background:#ffffff}
#avatarPanel .avatarTabs{display:flex;flex-direction:column;gap:6px;padding:18px 12px;background:#f5f5f7;border-right:1px solid #e0e0e0;overflow:auto}
#avatarPanel .avatarTabs button{height:42px;border:1px solid transparent;border-radius:9999px;background:transparent;color:#1d1d1f;text-align:left;padding:0 14px;font-size:13.5px;font-weight:400;letter-spacing:-0.01em;display:flex;align-items:center;gap:8px;cursor:pointer;transition:background .15s ease,color .15s ease,border-color .15s ease}
#avatarPanel .avatarTabs button svg{width:15px;height:15px;flex:none;color:#6e6e73;transition:color .15s ease}
#avatarPanel .avatarTabs button:hover{color:#1d1d1f;background:rgba(0,0,0,.04)}
#avatarPanel .avatarTabs button[aria-selected="true"]{color:#0066cc;font-weight:600;background:#ffffff;border-color:#e0e0e0;box-shadow:none}
#avatarPanel .avatarTabs button[aria-selected="true"] svg{color:#0066cc}
#avatarPanel .avatarPreview{position:relative;display:flex;flex-direction:column;padding:16px;min-width:0;min-height:0;overflow:hidden;background:#ecf0f4;transition:background .35s ease}
#avatarPanel .avatarStage{position:relative;flex:1;width:100%;height:100%;min-height:360px;border-radius:18px;border:1px solid rgba(0,0,0,.08);overflow:hidden;background:transparent;box-shadow:none}
#avatarPanel .avatarStage::before{display:none}
#avatarPanel #avatarPreviewCanvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
#avatarPanel #avatarPreviewCanvas:active{cursor:grabbing}
#avatarPanel .avatarName,#avatarPanel .avatarQuality{display:none}
.zaStageLoader{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;background:rgba(236,240,244,.76);backdrop-filter:saturate(160%) blur(14px);-webkit-backdrop-filter:saturate(160%) blur(14px);color:#1d1d1f;font-size:13px;font-weight:500;letter-spacing:0;transition:opacity .24s ease}
.zaStageLoader.done{opacity:0;pointer-events:none}
.zaSwapPill{position:absolute;top:58px;left:50%;transform:translateX(-50%);z-index:5;display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:9999px;background:rgba(255,255,255,.90);border:1px solid rgba(0,0,0,.08);backdrop-filter:saturate(180%) blur(18px);-webkit-backdrop-filter:saturate(180%) blur(18px);color:#1d1d1f;font-size:12px;font-weight:500;letter-spacing:-0.01em;pointer-events:none;opacity:0;transition:opacity .16s ease}
.zaSwapPill.show{opacity:1}
.zaSwapPill i{width:12px;height:12px;border-radius:50%;border:1.5px solid #d2d2d7;border-top-color:#0066cc;display:block;animation:zaSpin .7s linear infinite}
@keyframes zaSpin{to{transform:rotate(360deg)}}
.zaFloat{position:absolute;z-index:4;display:flex;gap:4px;pointer-events:auto}
.zaLights{top:12px;left:50%;transform:translateX(-50%);flex-wrap:nowrap;padding:4px;border-radius:9999px;background:rgba(255,255,255,.88);border:1px solid rgba(0,0,0,.08);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px)}
.zaRightDeck{top:62px;right:12px;flex-direction:column;align-items:stretch;gap:8px;width:118px}
.zaDeckGroup{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;padding:6px;border-radius:14px;background:rgba(255,255,255,.86);border:1px solid rgba(0,0,0,.08);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px)}
.zaDeckTag{grid-column:1 / -1;font-size:10px;font-weight:600;letter-spacing:.02em;color:#6e6e73;text-align:center;padding:0 2px 2px}
.zaDeckGroup .zaChip{padding:4px 4px;font-size:11px;text-align:center}
.zaCams{bottom:14px;left:50%;transform:translateX(-50%);padding:4px;border-radius:9999px;background:rgba(255,255,255,.86);border:1px solid rgba(0,0,0,.08);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px)}
.zaHint{position:absolute;z-index:3;bottom:56px;left:50%;transform:translateX(-50%);padding:4px 12px;border-radius:9999px;font-size:11px;letter-spacing:0;color:#6e6e73;background:rgba(255,255,255,.80);border:1px solid rgba(0,0,0,.06);backdrop-filter:saturate(180%) blur(14px);-webkit-backdrop-filter:saturate(180%) blur(14px);pointer-events:none;white-space:nowrap}
.zaChip{border:1px solid transparent;border-radius:9999px;background:transparent;color:#1d1d1f;font-size:12px;font-weight:400;padding:5px 11px;cursor:pointer;white-space:nowrap;transition:background .15s ease,color .15s ease,border-color .15s ease}
.zaChip:hover{background:rgba(0,0,0,.05);color:#1d1d1f}
.zaChip[aria-pressed="true"]{background:#0066cc;color:#ffffff;border-color:#0066cc;font-weight:600;box-shadow:none}
.zaCams .zaChip{border:0;background:transparent;padding:5px 13px}
.zaCams .zaChip[aria-pressed="true"]{background:#0066cc;color:#ffffff}
#avatarPanel .avatarControls{display:flex;flex-direction:column;min-height:0;padding:0;background:#f5f5f7;border-left:1px solid #e0e0e0}
#avatarPanel .avatarIntro{font-size:12.5px;line-height:1.5;color:#6e6e73;margin:0;padding:14px 18px 10px;flex:none;background:#f5f5f7}
#avatarPanel .avatarRows{flex:1;min-height:0;overflow-y:auto;padding:4px 16px 16px;display:flex;flex-direction:column;gap:12px;scrollbar-width:thin;scrollbar-color:#d2d2d7 transparent}
.zaSection{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;background:#ffffff;border:1px solid #e0e0e0}
.zaSection>b{font-size:13.5px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em;display:flex;align-items:center;justify-content:space-between}
.zaSection>b span{font-size:12px;font-weight:600;color:#0066cc;font-variant-numeric:tabular-nums}
.zaHeroGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.zaHeroCard{border:1px solid #d2d2d7;border-radius:16px;background:#ffffff;color:#1d1d1f;padding:9px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:8px;transition:border-color .16s ease,background .16s ease,transform .16s ease}
.zaHeroCard:hover{border-color:#86868b;background:#fafafc}
.zaHeroCard[aria-pressed="true"]{border-color:#0066cc;background:#ffffff;box-shadow:inset 0 0 0 1px #0066cc}
.zaHeroThumbWrap{position:relative;width:100%;aspect-ratio:1/1;border-radius:11px;overflow:hidden;background:linear-gradient(180deg,#eef2f6 0%,#e3e8ef 100%);border:1px solid rgba(0,0,0,.06)}
.zaHeroThumbWrap img{width:100%;height:100%;object-fit:cover;display:block}
.zaHeroMetaTag{position:absolute;top:6px;right:6px;font-size:10px;font-weight:600;padding:2px 7px;border-radius:9999px;background:rgba(255,255,255,.88);color:#1d1d1f;border:1px solid rgba(0,0,0,.08);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.zaHeroBody{display:flex;flex-direction:column;gap:3px;padding:0 2px 2px}
.zaHeroBody strong{font-size:13px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em;line-height:1.25}
.zaHeroBody small{font-size:11px;color:#6e6e73;line-height:1.32}
.zaPills{display:flex;gap:5px;margin-top:4px}
.zaPills i{width:12px;height:12px;border-radius:50%;display:block;background:var(--tone);border:1px solid rgba(0,0,0,.14)}
.zaGrid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.zaGrid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.zaSwatches{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px 6px}
.zaSwatches6{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 6px}
.zaBtn{border:1px solid #d2d2d7;border-radius:11px;background:#ffffff;color:#1d1d1f;min-height:38px;padding:6px 10px;font-size:12.5px;font-weight:400;display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer;transition:border-color .14s ease,color .14s ease,background .14s ease}
.zaBtn:hover{background:#fafafc;border-color:#86868b;color:#1d1d1f}
.zaBtn[aria-pressed="true"]{border-color:#0066cc;background:#ffffff;color:#0066cc;font-weight:600;box-shadow:inset 0 0 0 1px #0066cc}
.zaSwatch{border:1px solid transparent;border-radius:12px;background:transparent;color:#6e6e73;padding:6px 2px 4px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;transition:background .14s ease,color .14s ease}
.zaSwatch:hover{background:#f5f5f7;color:#1d1d1f}
.zaSwatch[aria-pressed="true"]{background:transparent;color:#1d1d1f;font-weight:600}
.zaSwatch i{width:26px;height:26px;border-radius:50%;display:block;background:var(--tone);border:1px solid rgba(0,0,0,.15);box-shadow:none;position:relative;transition:outline-color .14s ease}
.zaSwatch.isOriginal i{background:linear-gradient(135deg,#ffffff 0%,#f0f3f7 48%,#dce4ee 52%,#f8fafc 100%)}
.zaSwatch.isOriginal i::after{content:'';position:absolute;inset:5px;border-radius:50%;border:1.5px solid #86868b}
.zaSwatch[aria-pressed="true"] i{outline:2px solid #0066cc;outline-offset:2px}
.zaSwatch small{font-size:10.5px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.zaSliderRow{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:16px;background:#ffffff;border:1px solid #e0e0e0}
.zaSection .zaSliderRow{padding:10px 0 2px;border:0;border-top:1px solid #f0f0f0;border-radius:0;background:transparent;gap:6px}
.zaSection .zaSliderRow>b{font-size:12.5px;font-weight:500;color:#1d1d1f}
.zaSliderRow input[type="range"]{width:100%;accent-color:#0066cc;cursor:pointer;height:4px;margin:2px 0}
#avatarPanel .avatarFoot{flex:none;display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:8px;padding:12px 16px 14px;background:#ffffff;border-top:1px solid #e0e0e0}
#avatarPanel .avatarFoot button{height:38px;border:1px solid #d2d2d7;border-radius:9999px;background:#fafafc;color:#1d1d1f;font-size:13px;font-weight:500;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
#avatarPanel .avatarFoot button:hover{background:#f5f5f7;border-color:#86868b;color:#1d1d1f}
#avatarPanel .avatarFoot .avatarApply{background:#0066cc;color:#ffffff;font-weight:600;border-color:#0066cc}
#avatarPanel .avatarFoot .avatarApply:hover{background:#0055b3;border-color:#0055b3;color:#ffffff}
@media(max-width:880px){
 #avatarPanel .avatarWorkspace{grid-template-columns:1fr;grid-template-rows:auto minmax(250px,42dvh) minmax(0,1fr);height:calc(94dvh - 68px)}
 #avatarPanel .avatarTabs{flex-direction:row;overflow-x:auto;padding:8px 12px;border-right:0;border-bottom:1px solid #e0e0e0}
 #avatarPanel .avatarTabs button{height:36px;flex:none;padding:0 14px}
 #avatarPanel .avatarPreview{padding:10px 12px}
 #avatarPanel .avatarStage{min-height:220px}
 #avatarPanel .avatarControls{border-left:0;border-top:1px solid #e0e0e0}
 #avatarPanel .avatarIntro{padding:10px 14px 6px}
 #avatarPanel .avatarRows{padding:4px 12px 12px}
 #avatarPanel .avatarFoot{padding:10px 12px 12px}
 .zaRightDeck{max-width:62%}
 .zaHint{display:none}
}
`;

let panel = null;
let toast = () => {};
let dirty = () => {};
let onOpenCb = null;
let onCloseCb = null;

let dna = cloneDNA(DEFAULT_DNA);
let activeTab = 'models';
let activeLight = 'salon';
let activeExpr = 'neutral';
let activePose = 'neutral';
let activeCam = 'full';

// Three.js studio stage state
let renderer = null;
let scene = null;
let camera = null;
let keyLight = null;
let fillLight = null;
let rimLight = null;
let hemiLight = null;
let ringMesh = null;
let zaPreview = null;
let loaderOverlay = null;
let swapPill = null;
let initialHeroReady = false;
let worldSyncPending = false;
let resizeObs = null;
let stageEl = null;
let previewEl = null;
let rafId = 0;
let lastFrameMs = 0;
let elapsed = 0;

// Smooth inertial orbit & camera easing
let curYaw = 0.20, targetYaw = 0.20, velYaw = 0;
let curPitch = 0.04, targetPitch = 0.04;
let curDist = 3.30, targetDist = 3.30;
let curTargetY = 0.83, targetTargetY = 0.83;
let dragging = false, dragX = 0, dragY = 0;

// Showcase turnaround flourish (0.75s smooth ~35° sway-turn + brief cheerful smile/wave micro-reaction)
const FLOURISH_DURATION = 0.75;
const FLOURISH_PEAK_RAD = (35 * Math.PI) / 180;
let flourishActive = false;
let flourishElapsed = 0;
let flourishDir = 1;
let flourishWave = false;
let flourishExprApplied = false;
let flourishPendingModelId = null;

function resetShowcaseFlourish(restoreExpr = true) {
  const hadExpr = flourishExprApplied;
  flourishActive = false;
  flourishElapsed = 0;
  flourishWave = false;
  flourishExprApplied = false;
  flourishPendingModelId = null;
  if (zaPreview?.group) {
    zaPreview.group.rotation.y = 0;
    zaPreview.group.position.y = 0;
  }
  if (restoreExpr && hadExpr) {
    zaPreview?.setExpression(activeExpr, 1.0);
  }
}

function triggerShowcaseFlourish({ wave = false, dir = null, deferForModelId = null } = {}) {
  if (!panel?.open || !zaPreview) return;
  if (deferForModelId && !zaPreview.isHeroCached?.(deferForModelId)) {
    flourishPendingModelId = deferForModelId;
    flourishWave = !!wave;
    flourishDir = dir ?? 1;
    return;
  }
  flourishPendingModelId = null;
  flourishActive = true;
  flourishElapsed = 0;
  flourishDir = dir ?? (flourishDir > 0 ? -1 : 1);
  flourishWave = !!wave;
  if (activeExpr === 'neutral' || activeExpr === 'natural' || activeExpr === 'cool') {
    zaPreview.setExpression('smile', 0.92);
    flourishExprApplied = true;
  }
}

export function avatarState() {
  return cloneDNA(dna);
}

export function avatarOpen() {
  return !!panel?.open;
}

function loadStoredDNA() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(ZA_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return normalizeDNA(parsed);
      }
    }
  } catch {}
  const fromActor = actorAppearance();
  if (fromActor && fromActor.version === 3) return normalizeDNA(fromActor);
  return cloneDNA(DEFAULT_DNA);
}

function saveStoredDNA(next) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ZA_STORE_KEY, JSON.stringify(next));
    }
  } catch {}
}

function injectStudioCSS() {
  if (document.getElementById('dfStudioCSS')) return;
  const style = document.createElement('style');
  style.id = 'dfStudioCSS';
  style.textContent = STUDIO_CSS;
  document.head.appendChild(style);
}

function getCharacterHeight() {
  if (zaPreview?.isReady()) return zaPreview.getTotalHeight();
  const hero = getShowcaseHeroById(dna.modelId);
  return (hero?.targetHeight || 1.66) * (dna.base?.heightScale || 1.0);
}

function applyCameraPreset(id, instant = false) {
  const p = CAM_PRESETS.find((c) => c.id === id) || CAM_PRESETS[0];
  activeCam = p.id;
  targetDist = p.dist;
  targetTargetY = getCharacterHeight() * p.yFrac;
  targetYaw = p.yaw;
  targetPitch = p.pitch;
  velYaw = 0;
  if (instant) {
    curDist = targetDist;
    curTargetY = targetTargetY;
    curYaw = targetYaw;
    curPitch = targetPitch;
  }
  syncStageChips();
  syncControls();
}

function applyStudioLighting(id) {
  const L = LIGHTING[id] || LIGHTING.salon;
  activeLight = id;
  if (previewEl) previewEl.style.background = L.bg;
  if (ringMesh?.material?.color) ringMesh.material.color.set(L.ring);
  if (keyLight) {
    keyLight.position.set(L.keyDir[0] * 3.5, L.keyDir[1] * 3.5 + 1.1, L.keyDir[2] * 3.5);
    keyLight.color.set(L.keyHex);
    keyLight.intensity = L.keyInt;
  }
  if (fillLight) {
    fillLight.color.set(L.fillHex);
    fillLight.intensity = L.fillInt;
  }
  if (rimLight) {
    rimLight.color.set(L.rimHex);
    rimLight.intensity = L.rimInt;
  }
  if (hemiLight) {
    hemiLight.color.set(L.hemiSky);
    hemiLight.groundColor.set(L.hemiGnd);
    hemiLight.intensity = L.hemiInt;
  }
  syncStageChips();
}

function applyExpressionChip(id) {
  activeExpr = id;
  flourishExprApplied = false;
  dna.expression = id;
  saveStoredDNA(dna);
  zaPreview?.setExpression(id, 1.0);
  syncStageChips();
  syncControls();
}

function applyPoseChip(id) {
  activePose = id;
  flourishWave = false;
  syncStageChips();
  syncControls();
}

function makeFloorShadowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  g.addColorStop(0, 'rgba(29, 29, 31, 0.22)');
  g.addColorStop(0.45, 'rgba(29, 29, 31, 0.08)');
  g.addColorStop(1, 'rgba(29, 29, 31, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function resizeStage() {
  if (!renderer || !stageEl || !camera) return;
  const rect = stageEl.getBoundingClientRect();
  const w = Math.max(120, Math.round(rect.width));
  const h = Math.max(120, Math.round(rect.height));
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function initStage() {
  const canvas = panel?.querySelector('#avatarPreviewCanvas');
  stageEl = panel?.querySelector('.avatarStage');
  previewEl = panel?.querySelector('.avatarPreview');
  if (!canvas || !stageEl || renderer) return;

  try {
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;

    scene = new T.Scene();
    camera = new T.PerspectiveCamera(30, 4 / 5, 0.05, 30);

    // Soft museum portrait lighting calibrated for authentic MToon cel-shading
    const L = LIGHTING.salon;
    hemiLight = new T.HemisphereLight(L.hemiSky, L.hemiGnd, L.hemiInt);
    scene.add(hemiLight);

    keyLight = new T.DirectionalLight(L.keyHex, L.keyInt);
    keyLight.position.set(L.keyDir[0] * 3.5, L.keyDir[1] * 3.5 + 1.1, L.keyDir[2] * 3.5);
    scene.add(keyLight);

    fillLight = new T.DirectionalLight(L.fillHex, L.fillInt);
    fillLight.position.set(-2.4, 1.6, 1.6);
    scene.add(fillLight);

    rimLight = new T.DirectionalLight(L.rimHex, L.rimInt);
    rimLight.position.set(-0.6, 2.2, -2.5);
    scene.add(rimLight);

    // Subtle cool-pearl museum gallery plinth & hairline rings
    const floor = new T.Mesh(
      new T.CircleGeometry(0.92, 72),
      new T.MeshBasicMaterial({ color: '#f6f8fa', transparent: true, opacity: 0.48, depthWrite: false })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    scene.add(floor);

    ringMesh = new T.Mesh(
      new T.RingGeometry(0.74, 0.748, 96),
      new T.MeshBasicMaterial({ color: L.ring, transparent: true, opacity: 0.72, side: T.DoubleSide, depthWrite: false })
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.001;
    scene.add(ringMesh);

    const innerRing = new T.Mesh(
      new T.RingGeometry(0.55, 0.554, 72),
      new T.MeshBasicMaterial({ color: '#cfd6df', transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.0015;
    scene.add(innerRing);

    const shMesh = new T.Mesh(
      new T.PlaneGeometry(1.16, 1.16),
      new T.MeshBasicMaterial({ map: makeFloorShadowTex(), transparent: true, depthWrite: false })
    );
    shMesh.rotation.x = -Math.PI / 2;
    shMesh.position.y = 0.003;
    scene.add(shMesh);

    loaderOverlay = document.createElement('div');
    loaderOverlay.className = 'zaStageLoader';
    loaderOverlay.innerHTML = '<span>正在加载 3D 动漫角色…</span>';
    stageEl.append(loaderOverlay);

    swapPill = document.createElement('div');
    swapPill.className = 'zaSwapPill';
    swapPill.innerHTML = '<i></i><span>正在加载形象…</span>';
    stageEl.append(swapPill);

    // Create native @pixiv/three-vrm showcase hero facing +Z directly toward studio camera
    zaPreview = createZACharacter(dna, {
      name: 'studio-za-vrm',
      onModelState: ({ loading, modelId, error, initial }) => {
        if (error) {
          swapPill?.classList.remove('show');
          if (loaderOverlay && !initialHeroReady) {
            loaderOverlay.innerHTML = '<span>3D 模型切换失败</span>';
            loaderOverlay.classList.remove('done');
          }
          return;
        }
        if (loading) {
          const hero = getShowcaseHeroById(modelId);
          if (!initialHeroReady || initial) {
            if (loaderOverlay) {
              loaderOverlay.innerHTML = `<span>正在加载 ${hero?.zh || '3D 角色'}…</span>`;
              loaderOverlay.classList.remove('done');
            }
          } else if (swapPill) {
            const sp = swapPill.querySelector('span');
            if (sp) sp.textContent = `正在加载 ${hero?.zh || '形象'}…`;
            swapPill.classList.add('show');
          }
        } else {
          initialHeroReady = true;
          const camPreset = CAM_PRESETS.find((c) => c.id === activeCam) || CAM_PRESETS[0];
          targetTargetY = getCharacterHeight() * camPreset.yFrac;
          loaderOverlay?.classList.add('done');
          swapPill?.classList.remove('show');
          if (flourishPendingModelId && modelId === flourishPendingModelId) {
            const pendingWave = flourishWave;
            const pendingDir = flourishDir;
            flourishPendingModelId = null;
            triggerShowcaseFlourish({ wave: pendingWave, dir: pendingDir });
          }
        }
      },
    });
    zaPreview.group.rotation.y = 0;
    scene.add(zaPreview.group);

    zaPreview.ready
      .then(() => {
        initialHeroReady = true;
        zaPreview.applyDNA(dna);
        zaPreview.setExpression(activeExpr, 1.0);
        applyStudioLighting(activeLight);
        applyCameraPreset(activeCam, true);
        loaderOverlay?.classList.add('done');
        swapPill?.classList.remove('show');
        // After first frame renders cleanly, stagger-preload the other 3 heroes during idle frames
        requestAnimationFrame(() => {
          zaPreview?.prewarmAllHeroes(380);
        });
      })
      .catch((err) => {
        console.warn('[avatar] VRM studio load failed:', err);
        if (loaderOverlay) loaderOverlay.textContent = '3D 模型初始化失败';
      });

    // Interactive 360° pointer orbit & scroll wheel zoom
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      dragX = e.clientX;
      dragY = e.clientY;
      velYaw = 0;
      if (flourishActive) resetShowcaseFlourish(true);
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragX;
      const dy = e.clientY - dragY;
      dragX = e.clientX;
      dragY = e.clientY;
      const deltaYaw = -dx * 0.0105;
      targetYaw += deltaYaw;
      velYaw = deltaYaw * 18;
      targetPitch = clamp(targetPitch + dy * 0.0045, -0.22, 0.38);
    });
    const endDrag = () => {
      dragging = false;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        targetDist = clamp(targetDist + e.deltaY * 0.0018, 0.68, 3.65);
        const zoomFrac = clamp((3.30 - targetDist) / (3.30 - 0.80), 0, 1);
        targetTargetY = getCharacterHeight() * (0.50 + zoomFrac * 0.39);
      },
      { passive: false }
    );

    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(resizeStage);
      resizeObs.observe(stageEl);
    }
    resizeStage();
    buildStageOverlays();
    applyStudioLighting(activeLight);
    applyCameraPreset(activeCam, true);
  } catch (err) {
    console.warn('3D VRM studio unavailable:', err);
    renderer = null;
  }
}

function buildStageOverlays() {
  if (!stageEl || stageEl.querySelector('.zaLights')) return;

  const lightsBar = document.createElement('div');
  lightsBar.className = 'zaFloat zaLights';
  for (const [id, info] of Object.entries(LIGHTING)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zaChip';
    b.dataset.zaLight = id;
    b.textContent = info.label;
    b.onclick = () => applyStudioLighting(id);
    lightsBar.append(b);
  }

  const rightDeck = document.createElement('div');
  rightDeck.className = 'zaFloat zaRightDeck';

  const exprGroup = document.createElement('div');
  exprGroup.className = 'zaDeckGroup';
  const exprTag = document.createElement('div');
  exprTag.className = 'zaDeckTag';
  exprTag.textContent = '表情';
  exprGroup.append(exprTag);
  for (const ex of EXPRESSIONS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zaChip';
    b.dataset.zaExpr = ex.id;
    b.textContent = ex.zh;
    b.onclick = () => applyExpressionChip(ex.id);
    exprGroup.append(b);
  }

  const poseGroup = document.createElement('div');
  poseGroup.className = 'zaDeckGroup';
  const poseTag = document.createElement('div');
  poseTag.className = 'zaDeckTag';
  poseTag.textContent = '动作';
  poseGroup.append(poseTag);
  for (const ps of STUDIO_POSES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zaChip';
    b.dataset.zaPose = ps.id;
    b.textContent = ps.zh;
    b.onclick = () => applyPoseChip(ps.id);
    poseGroup.append(b);
  }

  rightDeck.append(exprGroup, poseGroup);

  const camBar = document.createElement('div');
  camBar.className = 'zaFloat zaCams';
  for (const cam of CAM_PRESETS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zaChip';
    b.dataset.zaCam = cam.id;
    b.textContent = cam.label;
    b.onclick = () => applyCameraPreset(cam.id, false);
    camBar.append(b);
  }

  const hint = document.createElement('div');
  hint.className = 'zaHint';
  hint.textContent = '拖动 360° 旋转 · 滚轮缩放特写';

  stageEl.append(lightsBar, rightDeck, camBar, hint);
  syncStageChips();
}

function syncStageChips() {
  if (!stageEl) return;
  stageEl.querySelectorAll('[data-za-light]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zaLight === activeLight)));
  stageEl.querySelectorAll('[data-za-expr]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zaExpr === activeExpr)));
  stageEl.querySelectorAll('[data-za-pose]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zaPose === activePose)));
  stageEl.querySelectorAll('[data-za-cam]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zaCam === activeCam)));
}

function tickStudio(nowMs) {
  if (!panel?.open || !renderer) {
    rafId = 0;
    return;
  }
  rafId = requestAnimationFrame(tickStudio);
  const dt = lastFrameMs ? Math.min(0.05, (nowMs - lastFrameMs) / 1000) : 0.016;
  lastFrameMs = nowMs;
  elapsed += dt;

  if (!dragging && Math.abs(velYaw) > 0.002) {
    targetYaw += velYaw * dt;
    velYaw *= Math.exp(-dt * 6.5);
  }

  const ease = 1 - Math.exp(-dt * 8.5);
  curYaw += (targetYaw - curYaw) * ease;
  curPitch += (targetPitch - curPitch) * ease;
  curDist += (targetDist - curDist) * ease;
  curTargetY += (targetTargetY - curTargetY) * ease;

  const cp = Math.cos(curPitch), sp = Math.sin(curPitch);
  camera.position.set(
    Math.sin(curYaw) * cp * curDist,
    curTargetY + sp * curDist,
    Math.cos(curYaw) * cp * curDist
  );
  camera.lookAt(0, curTargetY, 0);

  let flourishYaw = 0;
  let flourishHop = 0;
  let flourishPoseOverride = null;
  if (flourishActive) {
    flourishElapsed += dt;
    const u = clamp(flourishElapsed / FLOURISH_DURATION, 0, 1);
    if (u >= 1) {
      resetShowcaseFlourish(true);
    } else {
      const shaped = Math.pow(u, 0.82);
      const env = Math.pow(Math.sin(shaped * Math.PI), 1.5);
      flourishYaw = flourishDir * FLOURISH_PEAK_RAD * env;
      flourishHop = Math.sin(u * Math.PI) * 0.014;
      if (flourishWave && activePose === 'neutral' && u < 0.86) {
        flourishPoseOverride = 'wave';
      }
    }
  }

  if (zaPreview?.isReady()) {
    zaPreview.group.rotation.y = flourishYaw;
    zaPreview.group.position.y = flourishHop;
    const effectiveYaw = curYaw - flourishYaw;
    const wrappedYaw = (((effectiveYaw + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    const frontFactor = activeCam === 'profile' ? 0.14 : clamp(1 - Math.abs(wrappedYaw) / 1.45, 0, 1);
    const lookYaw = clamp(wrappedYaw * 0.42 * frontFactor, -0.34, 0.34);
    const lookPitch = clamp(-curPitch * 0.38 * frontFactor, -0.18, 0.18);
    zaPreview.setPose(flourishPoseOverride || activePose, elapsed, lookYaw, lookPitch, dt);
  }

  renderer.render(scene, camera);
}

function startLoop() {
  if (rafId || !panel?.open || !renderer) return;
  lastFrameMs = 0;
  resizeStage();
  rafId = requestAnimationFrame(tickStudio);
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function syncWorldActor() {
  if (!worldSyncPending) return;
  worldSyncPending = false;
  setActorAppearance(dna);
}

function commitDNA(msg = '', rebuildTab = false) {
  dna = normalizeDNA(dna);
  saveStoredDNA(dna);
  zaPreview?.applyDNA(dna);
  // While the Studio modal is open, defer world actor sync until save/close so
  // hero switching never triggers duplicate VRM GLB parsing in the background!
  if (panel?.open) {
    worldSyncPending = true;
  } else {
    setActorAppearance(dna);
  }
  if (rebuildTab) {
    const rows = panel?.querySelector('.avatarRows');
    if (rows) rows.replaceChildren(buildTabContent(activeTab));
  }
  syncControls();
  dirty();
  if (msg) toast(msg, 850);
}

function selectHero(hero) {
  const changed = dna.modelId !== hero.id;
  const next = createHeroDefaultDNA(hero.id);
  // Preserve active skin tone, 3D wearables, shoulder pal & expression while snapping hair/outfit/eye tints cleanly to original
  next.expression = activeExpr;
  next.base.skinToneId = dna.base?.skinToneId || 'original';
  next.fashion.headwearId = dna.fashion.headwearId;
  next.fashion.headwearColor = dna.fashion.headwearColor;
  next.fashion.eyewearId = dna.fashion.eyewearId;
  next.fashion.eyewearColor = dna.fashion.eyewearColor;
  next.fashion.earringsId = dna.fashion.earringsId;
  next.fashion.earringsColor = dna.fashion.earringsColor;
  next.fashion.neckwearId = dna.fashion.neckwearId;
  next.fashion.neckwearColor = dna.fashion.neckwearColor;
  next.fashion.bagId = dna.fashion.bagId;
  next.fashion.bagColor = dna.fashion.bagColor;
  next.fashion.hairAccId = dna.fashion.hairAccId;
  next.fashion.hairAccColor = dna.fashion.hairAccColor;
  next.fashion.shoulderPalId = dna.fashion.shoulderPalId || 'none';
  dna = next;
  commitDNA(`已切换角色 · ${hero.zh}`, true);
  if (changed) {
    triggerShowcaseFlourish({ wave: true, dir: 1, deferForModelId: hero.id });
  }
}

function restoreOriginalColors() {
  dna.base.skinToneId = 'original';
  dna.hair.tintId = 'original';
  dna.hair.baseColor = '#FFFFFF';
  dna.fashion.tintId = 'original';
  dna.fashion.primaryColor = '#FFFFFF';
  dna.eyes.tintId = 'original';
  dna.eyes.leftPrimaryColor = '#FFFFFF';
  dna.eyes.rightPrimaryColor = '#FFFFFF';
  commitDNA('已恢复角色原装肤色与配色');
}

function clearAllAccessories() {
  dna.fashion.headwearId = 'none';
  dna.fashion.hairAccId = 'none';
  dna.fashion.eyewearId = 'none';
  dna.fashion.neckwearId = 'none';
  dna.fashion.bagId = 'none';
  dna.fashion.earringsId = 'none';
  dna.fashion.shoulderPalId = 'none';
  commitDNA('已卸下全部立体配饰', true);
}

// ---------------------------------------------------------------------------
// UI Control Builders (Apple Light-First Gallery Components)
// ---------------------------------------------------------------------------
function makeButtonGrid(title, items, getCurrent, onPick, cols = 2) {
  const sec = document.createElement('div');
  sec.className = 'zaSection';
  sec.innerHTML = `<b>${title}</b><div class="${cols === 3 ? 'zaGrid3' : 'zaGrid2'}"></div>`;
  const grid = sec.lastElementChild;
  for (const item of items) {
    const id = Array.isArray(item) ? item[0] : item.id;
    const label = Array.isArray(item) ? item[1] : (item.zh || item.label);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'zaBtn';
    b.dataset.zaBind = 'btn';
    b._getActive = () => getCurrent() === id;
    b.textContent = label;
    b.onclick = () => onPick(item);
    grid.append(b);
  }
  return sec;
}

function makeSwatchGrid(title, items, getCurrent, onPick, gridClass = 'zaSwatches') {
  const sec = document.createElement('div');
  sec.className = 'zaSection';
  sec.innerHTML = `<b>${title}</b><div class="${gridClass}"></div>`;
  const grid = sec.lastElementChild;
  for (const item of items) {
    const isArr = Array.isArray(item);
    const hex = isArr ? item[0] : (item.hex || '#FFFFFF');
    const id = isArr ? item[0] : (item.id || hex);
    const label = isArr ? item[1] : item.zh;
    const isOrig = !isArr && !!item.isOriginal;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = isOrig ? 'zaSwatch isOriginal' : 'zaSwatch';
    b.dataset.zaBind = 'btn';
    b._getActive = () => String(getCurrent()).toLowerCase() === String(id).toLowerCase();
    b.title = label;
    b.setAttribute('aria-label', label);
    b.innerHTML = `<i style="--tone:${hex}"></i><small>${label}</small>`;
    b.onclick = () => onPick(item);
    grid.append(b);
  }
  return sec;
}

function makeSlider(title, min, max, step, getVal, onVal, fmt = (v) => `${Math.round(v * 100)}%`) {
  const sec = document.createElement('div');
  sec.className = 'zaSection zaSliderRow';
  const head = document.createElement('b');
  const read = document.createElement('span');
  head.append(document.createTextNode(title), read);
  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  const initV = Number(getVal());
  input.value = String(initV);
  read.textContent = fmt(initV);
  input.dataset.zaBind = 'slider';
  input._sync = () => {
    const cur = Number(getVal());
    if (Math.abs(Number(input.value) - cur) > 1e-4) input.value = String(cur);
    read.textContent = fmt(cur);
  };
  input.oninput = () => {
    const v = Number(input.value);
    read.textContent = fmt(v);
    onVal(v);
    saveStoredDNA(dna);
    zaPreview?.applyDNA(dna);
    if (panel?.open) worldSyncPending = true;
    else setActorAppearance(dna);
    const camPreset = CAM_PRESETS.find((c) => c.id === activeCam) || CAM_PRESETS[0];
    targetTargetY = getCharacterHeight() * camPreset.yFrac;
    dirty();
  };
  sec.append(head, input);
  return sec;
}

function buildTabContent(tabId) {
  const frag = document.createDocumentFragment();

  if (tabId === 'models') {
    const sec = document.createElement('div');
    sec.className = 'zaSection';
    sec.innerHTML = '<b>精选动漫角色 <span>CC0 1.0</span></b><div class="zaHeroGrid"></div>';
    const grid = sec.lastElementChild;

    for (const hero of SHOWCASE_HEROES) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'zaHeroCard';
      card.dataset.zaBind = 'btn';
      card._getActive = () => dna.modelId === hero.id;
      const pills = hero.swatches.map((c) => `<i style="--tone:${c}"></i>`).join('');
      card.innerHTML = `
        <div class="zaHeroThumbWrap">
          <img src="${hero.thumb}" alt="${hero.zh}" loading="eager" decoding="async">
          <span class="zaHeroMetaTag">VRM ${hero.vrmVersion}</span>
        </div>
        <div class="zaHeroBody">
          <strong>${hero.zh}</strong>
          <small>${hero.sub}</small>
          <div class="zaPills">${pills}</div>
        </div>
      `;
      card.onclick = () => selectHero(hero);
      grid.append(card);
    }
    frag.append(sec);

    const bodySec = document.createElement('div');
    bodySec.className = 'zaSection';
    bodySec.innerHTML = '<b>身高与体型比例</b>';
    bodySec.append(
      makeSlider(
        '身高比例',
        0.92,
        1.08,
        0.01,
        () => dna.base.heightScale ?? 1.0,
        (v) => { dna.base.heightScale = v; },
        (v) => `${Math.round(v * 100)}%`
      ),
      makeSlider(
        '体格肩宽',
        -0.20,
        0.20,
        0.02,
        () => dna.base.frameBuild ?? 0.0,
        (v) => { dna.base.frameBuild = v; },
        (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`
      )
    );
    frag.append(bodySec);

    const quick = document.createElement('div');
    quick.className = 'zaSection';
    quick.innerHTML = '<b>快捷操作</b><div class="zaGrid2"></div>';
    const qg = quick.lastElementChild;
    const bOrig = document.createElement('button');
    bOrig.type = 'button';
    bOrig.className = 'zaBtn';
    bOrig.textContent = '恢复原装配色';
    bOrig.onclick = restoreOriginalColors;
    const bReset = document.createElement('button');
    bReset.type = 'button';
    bReset.className = 'zaBtn';
    bReset.textContent = '重置默认角色';
    bReset.onclick = resetLook;
    qg.append(bOrig, bReset);
    frag.append(quick);
  } else if (tabId === 'colors') {
    frag.append(
      makeSwatchGrid('自然肤色（支持原色）', SKIN_TONES, () => dna.base.skinToneId || 'original', (s) => {
        dna.base.skinToneId = s.id;
        commitDNA(`肤色 · ${s.zh}`);
      }, 'zaSwatches6'),
      makeSwatchGrid('发色染色（支持原色）', HAIR_TINT_SWATCHES, () => dna.hair.tintId, (c) => {
        dna.hair.tintId = c.id;
        dna.hair.baseColor = c.hex;
        commitDNA(`发色 · ${c.zh}`);
      }),
      makeSwatchGrid('主穿搭配色（支持原色）', OUTFIT_TINT_SWATCHES, () => dna.fashion.tintId, (c) => {
        dna.fashion.tintId = c.id;
        dna.fashion.primaryColor = c.hex;
        commitDNA(`穿搭 · ${c.zh}`);
      }),
      makeSwatchGrid('瞳色美瞳（支持原色）', EYE_TINT_SWATCHES, () => dna.eyes.tintId, (c) => {
        dna.eyes.tintId = c.id;
        dna.eyes.leftPrimaryColor = c.hex;
        dna.eyes.rightPrimaryColor = c.hex;
        commitDNA(`瞳色 · ${c.zh}`);
      })
    );

    const resetSec = document.createElement('div');
    resetSec.className = 'zaSection';
    resetSec.innerHTML = '<b>还原原画材质</b>';
    const bRestore = document.createElement('button');
    bRestore.type = 'button';
    bRestore.className = 'zaBtn';
    bRestore.textContent = '全部恢复原色默认';
    bRestore.onclick = restoreOriginalColors;
    resetSec.append(bRestore);
    frag.append(resetSec);
  } else if (tabId === 'accessories') {
    frag.append(
      makeButtonGrid('肩头小挂件（专属伴宠）', SHOULDER_PAL_STYLES, () => dna.fashion.shoulderPalId || 'none', (p) => {
        const changed = (dna.fashion.shoulderPalId || 'none') !== p.id;
        dna.fashion.shoulderPalId = p.id;
        commitDNA(`肩头挂件 · ${p.zh}`);
        if (changed && p.id !== 'none') triggerShowcaseFlourish({ wave: true, dir: 1 });
      }, 2)
    );

    frag.append(
      makeButtonGrid('发箍 / 立体发饰', HAIR_ACC_STYLES, () => dna.fashion.hairAccId || 'none', (h) => {
        const changed = (dna.fashion.hairAccId || 'none') !== h.id;
        dna.fashion.hairAccId = h.id;
        // Gently clear hat when picking headband/antlers so silhouettes stay crisp
        if (h.id !== 'none' && dna.fashion.headwearId && dna.fashion.headwearId !== 'none' && dna.fashion.headwearId !== 'headphones') {
          dna.fashion.headwearId = 'none';
        }
        commitDNA(`发饰 · ${h.zh}`, true);
        if (changed && h.id !== 'none') triggerShowcaseFlourish({ wave: false });
      }, 2)
    );
    if (dna.fashion.hairAccId && dna.fashion.hairAccId !== 'none') {
      frag.append(
        makeSwatchGrid('发饰配色', ACCESSORY_COLORS, () => dna.fashion.hairAccColor || '#D94A6B', (c) => {
          dna.fashion.hairAccColor = c[0];
          commitDNA(`发饰色 · ${c[1]}`);
        })
      );
    }

    frag.append(
      makeButtonGrid('帽子 / 头戴耳机', HEADWEAR_STYLES, () => dna.fashion.headwearId || 'none', (h) => {
        const changed = (dna.fashion.headwearId || 'none') !== h.id;
        dna.fashion.headwearId = h.id;
        dna.fashion.showHatPreview = true;
        if (h.id !== 'none' && h.id !== 'headphones' && (dna.fashion.hairAccId === 'cat_ears' || dna.fashion.hairAccId === 'milu_antlers')) {
          dna.fashion.hairAccId = 'none';
        }
        commitDNA(`头饰 · ${h.zh}`, true);
        if (changed && h.id !== 'none') triggerShowcaseFlourish({ wave: false });
      }, 3)
    );
    if (dna.fashion.headwearId && dna.fashion.headwearId !== 'none') {
      frag.append(
        makeSwatchGrid('头饰配色', HEADWEAR_COLORS, () => dna.fashion.headwearColor || '#252936', (c) => {
          dna.fashion.headwearColor = c[0];
          commitDNA(`头饰色 · ${c[1]}`);
        })
      );
    }

    frag.append(
      makeButtonGrid('眼镜配饰', EYEWEAR_STYLES, () => dna.fashion.eyewearId || 'none', (e) => {
        const changed = (dna.fashion.eyewearId || 'none') !== e.id;
        dna.fashion.eyewearId = e.id;
        commitDNA(`眼镜 · ${e.zh}`, true);
        if (changed && e.id !== 'none') triggerShowcaseFlourish({ wave: false });
      }, 3)
    );
    if (dna.fashion.eyewearId && dna.fashion.eyewearId !== 'none') {
      frag.append(
        makeSwatchGrid('镜框配色', EYEWEAR_COLORS, () => dna.fashion.eyewearColor || '#D4B474', (c) => {
          dna.fashion.eyewearColor = c[0];
          commitDNA(`镜框色 · ${c[1]}`);
        }, 'zaSwatches6')
      );
    }

    frag.append(
      makeButtonGrid('胸颈挂饰', NECKWEAR_STYLES, () => dna.fashion.neckwearId || 'none', (n) => {
        const changed = (dna.fashion.neckwearId || 'none') !== n.id;
        dna.fashion.neckwearId = n.id;
        commitDNA(`胸颈挂饰 · ${n.zh}`, true);
        if (changed && n.id !== 'none') triggerShowcaseFlourish({ wave: false });
      }, 3)
    );
    if (dna.fashion.neckwearId === 'knit_scarf' || dna.fashion.neckwearId === 'school_lanyard') {
      frag.append(
        makeSwatchGrid('挂饰配色', ACCESSORY_COLORS, () => dna.fashion.neckwearColor || '#C83B4A', (c) => {
          dna.fashion.neckwearColor = c[0];
          commitDNA(`挂饰色 · ${c[1]}`);
        })
      );
    }

    frag.append(
      makeButtonGrid('背饰与包袋（喷气飞行自动隐藏）', BAG_STYLES, () => dna.fashion.bagId || 'none', (b) => {
        const changed = (dna.fashion.bagId || 'none') !== b.id;
        dna.fashion.bagId = b.id;
        commitDNA(`背饰 · ${b.zh}`, true);
        if (changed && b.id !== 'none') triggerShowcaseFlourish({ wave: false, dir: -1 });
      }, 3)
    );
    if (dna.fashion.bagId && dna.fashion.bagId !== 'none' && dna.fashion.bagId !== 'angel_wings') {
      frag.append(
        makeSwatchGrid('包袋配色', ACCESSORY_COLORS, () => dna.fashion.bagColor || '#C89A5B', (c) => {
          dna.fashion.bagColor = c[0];
          commitDNA(`包袋色 · ${c[1]}`);
        })
      );
    }

    frag.append(
      makeButtonGrid('耳饰珠宝', EARRING_STYLES, () => dna.fashion.earringsId || 'none', (e) => {
        const changed = (dna.fashion.earringsId || 'none') !== e.id;
        dna.fashion.earringsId = e.id;
        commitDNA(`耳饰 · ${e.zh}`);
        if (changed && e.id !== 'none') triggerShowcaseFlourish({ wave: false });
      }, 3)
    );

    const clearSec = document.createElement('div');
    clearSec.className = 'zaSection';
    clearSec.innerHTML = '<b>配饰快捷整理</b>';
    const bClear = document.createElement('button');
    bClear.type = 'button';
    bClear.className = 'zaBtn';
    bClear.textContent = '一键卸下全部配饰';
    bClear.onclick = clearAllAccessories;
    clearSec.append(bClear);
    frag.append(clearSec);
  } else if (tabId === 'studio') {
    frag.append(
      makeButtonGrid('自然表情（默认自然睁眼）', EXPRESSIONS, () => activeExpr, (ex) => {
        applyExpressionChip(ex.id);
        toast(`表情 · ${ex.zh}`, 700);
      }, 3),
      makeButtonGrid('展示动作（含发丝裙摆物理）', STUDIO_POSES, () => activePose, (ps) => {
        applyPoseChip(ps.id);
        toast(`动作 · ${ps.zh}`, 700);
      }, 3),
      makeButtonGrid('镜头构图', CAM_PRESETS, () => activeCam, (cam) => {
        applyCameraPreset(cam.id, false);
      }, 2)
    );
  }

  return frag;
}

function syncControls() {
  if (!panel) return;
  panel.querySelectorAll('[data-avatar-tab]').forEach((b) => {
    b.setAttribute('aria-selected', String(b.dataset.avatarTab === activeTab));
  });
  panel.querySelectorAll('[data-za-bind="btn"]').forEach((b) => {
    if (typeof b._getActive === 'function') {
      b.setAttribute('aria-pressed', String(!!b._getActive()));
    }
  });
  panel.querySelectorAll('[data-za-bind="slider"]').forEach((inp) => {
    if (typeof inp._sync === 'function') inp._sync();
  });
}

function showTab(tabId, autoFrame = true) {
  activeTab = tabId;
  const rows = panel?.querySelector('.avatarRows');
  if (rows) rows.replaceChildren(buildTabContent(tabId));
  syncControls();
  if (autoFrame && renderer) {
    if (tabId === 'colors') applyCameraPreset('bust', false);
    else if (tabId === 'studio') applyCameraPreset('full', false);
    else applyCameraPreset('full', false);
  }
}

function randomize() {
  const { dna: next, tag, hero } = generateUniqueLook(dna.modelId);
  activeExpr = next.expression || 'neutral';
  dna = next;
  commitDNA(`专属造型 · ${tag}（${hero.zh}）`, true);
  syncStageChips();
  triggerShowcaseFlourish({ wave: true, deferForModelId: next.modelId });
}

function resetLook() {
  resetShowcaseFlourish(false);
  dna = cloneDNA(DEFAULT_DNA);
  activeExpr = 'neutral';
  activePose = 'neutral';
  zaPreview?.setExpression('neutral', 1.0);
  commitDNA('已重置默认形象 · 樱粉羽绒潮搭', true);
  syncStageChips();
}

export function closeAvatar() {
  if (!panel) return false;
  resetShowcaseFlourish(false);
  stopLoop();
  syncWorldActor();
  if (panel.open) panel.close();
  return true;
}

export function openAvatar() {
  if (!panel) return false;
  dna = loadStoredDNA();
  activeExpr = dna.expression || 'neutral';
  initStage();
  zaPreview?.applyDNA(dna);
  zaPreview?.setExpression(activeExpr, 1.0);
  if (zaPreview?.isReady()) {
    zaPreview.prewarmAllHeroes(380);
  }
  showTab(activeTab, false);
  syncStageChips();
  if (!panel.open) panel.showModal();
  onOpenCb?.();
  startLoop();
  return true;
}

export function initAvatar(opts = {}) {
  toast = opts.toast || (() => {});
  dirty = opts.dirty || (() => {});
  onOpenCb = opts.onOpen || null;
  onCloseCb = opts.onClose || null;
  panel = document.getElementById('avatarPanel');
  if (!panel) return;

  injectStudioCSS();

  const titleSmall = panel.querySelector('.avatarHead small');
  const titleH2 = panel.querySelector('.avatarHead h2');
  const closeBtn = panel.querySelector('.avatarClose');
  if (titleSmall) titleSmall.textContent = '大丰漫游 · 原生 MToon 日系动漫角色工坊';
  if (titleH2) titleH2.innerHTML = '角色工坊 <span class="zaBadge">VRM MToon</span>';
  if (closeBtn) closeBtn.innerHTML = CLOSE_ICON_SVG;
  const intro = panel.querySelector('.avatarIntro');
  if (intro) intro.textContent = '精选 4 位 CC0 1.0 立体动漫角色，支持 6 种自然肤色、精细染色、15+ 立体配饰与肩头挂件，打造独一无二的专属形象。';

  const btnRand = panel.querySelector('[data-avatar-random]');
  const btnReset = panel.querySelector('[data-avatar-reset]');
  const btnDone = panel.querySelector('[data-avatar-done]');
  if (btnRand) {
    btnRand.textContent = '随机专属造型';
    btnRand.onclick = randomize;
  }
  if (btnReset) {
    btnReset.textContent = '重置默认';
    btnReset.onclick = resetLook;
  }
  if (btnDone) {
    btnDone.textContent = '保存并应用';
    btnDone.onclick = () => {
      dna.expression = activeExpr;
      saveStoredDNA(dna);
      worldSyncPending = true;
      syncWorldActor();
      dirty();
      toast('角色造型已保存并应用', 1000);
      closeAvatar();
    };
  }

  const nav = panel.querySelector('.avatarTabs');
  nav?.replaceChildren(
    ...TABS.map(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.avatarTab = id;
      b.innerHTML = `${TAB_ICONS[id] || ''}<span>${label}</span>`;
      b.onclick = () => showTab(id, true);
      return b;
    })
  );

  // Do NOT attach a duplicate click handler on .avatarClose (main.js owns .close).
  panel.addEventListener('close', () => {
    resetShowcaseFlourish(false);
    stopLoop();
    syncWorldActor();
    onCloseCb?.();
  });

  document.getElementById('avatarBtn')?.addEventListener('click', openAvatar);

  dna = loadStoredDNA();
  activeExpr = dna.expression || 'neutral';
  setActorAppearance(dna);
  showTab(activeTab, false);
}
