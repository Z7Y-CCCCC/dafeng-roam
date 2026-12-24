// Dafeng Roam — Integrated UX Polish Engines (Apple DESIGN.md Light-First)
// (A) Context-Aware Dynamic Keybind Bar (#dfContextKeys)
// (B) Mobile Touch Action Pad (#dfTouchControls, pointer:coarse only)
// (C) 「大丰初见 · 3 件小事」 Lightweight Onboarding Card (#dfStarterChecklist)
// (D) Auto-FPS Adaptive Quality Guard + 「画质与流畅护航」 Modal (#dfQualityModal)

import { FISHING_SPOTS } from './fishingSpots.js';
import {
  fishingState as defaultFishingState,
  fishingActive as defaultFishingActive,
  fishingPrompt as defaultFishingPrompt,
  grantFishingReward as defaultGrantFishingReward,
} from './fishing.js';
import {
  npcState as defaultNpcState,
  nearestNpc as defaultNearestNpc,
} from './npcs.js';
import { NPC_LIST } from './npcData.js';
import { ledgeAt as defaultLedgeAt } from './climb.js';
import { librarySpotAt as defaultLibrarySpotAt } from './eastLibrary.js';

const GUIDE_STORAGE_KEY = 'df.guide.v1';
const QUALITY_STORAGE_KEY = 'df.quality.v1';

const QUALITY_TIERS = [
  {
    id: 'smooth',
    label: '流畅优先',
    short: '流畅',
    maxDpr: 1.0,
    simQuality: 0,
    desc: '渲染倍率上限 1.0x，适合轻薄本、核显与移动设备',
  },
  {
    id: 'balanced',
    label: '均衡推荐',
    short: '精细',
    maxDpr: 1.5,
    simQuality: 1,
    desc: '渲染倍率上限 1.5x，兼顾清晰建筑细节与稳定帧率',
  },
  {
    id: 'ultra',
    label: '极致高清',
    short: '极致',
    maxDpr: 2.0,
    simQuality: 2,
    desc: '渲染倍率上限 2.0x，原生视网膜锐度，适合高性能显卡',
  },
];

const QUALITY_TIER_MAP = Object.fromEntries(QUALITY_TIERS.map(t => [t.id, t]));

const FALLBACK_LAOZHOU_POINT = { x: 13.46, z: 10.19, yaw: 0.3, pitch: 0.06 };
const FALLBACK_FISHING_POINT = { x: 2785, z: 860, yaw: 0, pitch: 0.08 };

// Inline minimal geometric SVGs (strictly zero Unicode emojis)
const SVG_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.8 9.6 17.4 19 8"/></svg>';
const SVG_CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg>';
const SVG_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12m0-12L6 18"/></svg>';
const SVG_SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M7.5 12h9"/></svg>';
const SVG_GAUGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5a8.5 8.5 0 1 1 15 0"/><path d="m12 13 4.2-4.2"/><circle cx="12" cy="13" r="1.4" fill="currentColor" stroke="none"/></svg>';
const SVG_ARROW_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m0 0-5.5 5.5M12 5l5.5 5.5"/></svg>';
const SVG_ARROW_DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m0 0-5.5-5.5M12 19l5.5-5.5"/></svg>';
const SVG_BOLT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 2.8 5.5 13h5.8l-1.1 8.2L18.5 11h-5.8Z"/></svg>';
const SVG_LAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14"/></svg>';
const SVG_HAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M10 9.5h4.5M10 12h3.5M10 14.5h4.5M10 9.5v5"/></svg>';
const SVG_CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.2h3.8l1.4-2.4h6.6l1.4 2.4h3.8v11.6h-17Z"/><circle cx="12" cy="13" r="3.2"/></svg>';

let deps = {};
let initialized = false;
let stylesInjected = false;
let inspectMode = false;

// DOM refs
let contextBarEl = null;
let touchPadEl = null;
let checklistEl = null;
let qualityDialogEl = null;

// Cached render keys & timers (zero 60fps DOM thrashing)
let lastContextKey = '';
let lastContextHidden = null;
let lastTouchKey = '';
let lastTouchHidden = null;
let lastChecklistKey = '';
let lastChecklistHidden = null;
let probeAccum = 0;
let guideCheckAccum = 0;
let modalTelemetryAccum = 0;
let cachedNearClimb = false;
let cachedNearInteract = false;
let cachedInteractLabel = '互动';
let currentContextMode = 'hidden';

// Touch hold state
const activeTouchHolds = new Map();
let touchHoldMode = 0;
let coarseQuery = null;

// Guide persistence state
let guideSave = {
  collapsed: false,
  dismissed: false,
  done: {
    laozhou: false,
    climbOrFly: false,
    firstFish: false,
  },
  rewarded: false,
};

// Quality & FPS guard state
let qualitySave = {
  tier: 'balanced',
  autoGuard: true,
};
let warmupSeconds = 0;
let emaMs = 16.67;
let rollingFps = 60;
let lowFpsSeconds = 0;
let guardCooldown = 0;
let autoAdjustCount = 0;
let targetDpr = 1.5;
let appliedDpr = 1.5;
let resizeTimer = 0;
let latestSim = null;

// ============================================================================
// Safe Helpers
// ============================================================================

function readJsonStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function isInspectMode() {
  try {
    return typeof location !== 'undefined' && location.search.includes('inspect=1');
  } catch {
    return false;
  }
}

function isCoarsePointer() {
  if (coarseQuery) return coarseQuery.matches;
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      coarseQuery = window.matchMedia('(pointer: coarse)');
      return coarseQuery.matches;
    }
  } catch {
    // Ignore
  }
  return false;
}

function getNativeDpr() {
  try {
    const dpr = Number(window.devicePixelRatio);
    return Number.isFinite(dpr) && dpr > 0 ? Math.min(dpr, 3) : 1;
  } catch {
    return 1;
  }
}

function getRenderer() {
  return deps.renderer || (typeof window !== 'undefined' ? window.lab?.renderer : null) || null;
}

function notifyToast(msg, ms = 2200) {
  if (!msg) return;
  if (typeof deps.toast === 'function') {
    deps.toast(msg, ms);
    return;
  }
  const el = document.getElementById('toast');
  if (el) {
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._dfUxToastTimer);
    el._dfUxToastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }
}

function isVisibleEl(id) {
  const el = document.getElementById(id);
  if (!el || el.hidden) return false;
  if (el.style.display === 'none') return false;
  return el.offsetParent !== null || getComputedStyle(el).display !== 'none';
}

function hasOpenModalOrOverlay() {
  if (qualityModalOpen()) return true;
  if (document.querySelector('dialog[open]')) return true;
  try {
    const fnFishActive = typeof deps.fishingActive === 'function' ? deps.fishingActive : defaultFishingActive;
    if (fnFishActive?.()) return true;
  } catch {
    // Ignore
  }
  try {
    const fnNpc = typeof deps.npcState === 'function' ? deps.npcState : defaultNpcState;
    const ns = fnNpc?.();
    if (ns && (ns.open || ns.directoryOpen)) return true;
  } catch {
    // Ignore
  }
  try {
    const fnFish = typeof deps.fishingState === 'function' ? deps.fishingState : defaultFishingState;
    const fs = fnFish?.();
    if (fs && (fs.active || fs.hubOpen)) return true;
  } catch {
    // Ignore
  }
  // Detect dynamic non-dialog fullscreen overlays (photo mode, fun/race/life/pet/library modals)
  const hud = document.getElementById('hud');
  if (hud && (hud.classList.contains('hidden') || hud.classList.contains('photoHidden'))) return true;
  if (document.querySelector('.df-modal-backdrop:not([hidden]), #dfPhotoBar:not([hidden]), #dfLibraryModal:not([hidden]), #dfFunModal:not([hidden]), #dfRaceModal:not([hidden]), #dfLifeModal:not([hidden]), #dfPetModal:not([hidden])')) {
    return true;
  }
  return false;
}

function isBusStripVisible() {
  return isVisibleEl('busRouteStrip') || isVisibleEl('scenicGuideBar');
}

function getLaozhouTeleport() {
  try {
    const npc = Array.isArray(NPC_LIST) ? NPC_LIST.find(n => n.id === 'laozhou') : null;
    if (npc?.teleportPoint) return { ...npc.teleportPoint };
  } catch {
    // Ignore
  }
  return { ...FALLBACK_LAOZHOU_POINT };
}

function getErmyFishingTeleport() {
  try {
    if (Array.isArray(FISHING_SPOTS)) {
      const spot = FISHING_SPOTS.find(s => s.id === 'ermy-renmin')
        || FISHING_SPOTS.find(s => s.riverName === '二卯酉河')
        || FISHING_SPOTS[0];
      if (spot && Number.isFinite(spot.x) && Number.isFinite(spot.z)) {
        return {
          x: spot.x,
          z: spot.z,
          yaw: Number.isFinite(spot.yaw) ? spot.yaw : 0,
          pitch: 0.08,
          level: Number.isFinite(spot.standY) ? spot.standY : undefined,
        };
      }
    }
  } catch {
    // Ignore
  }
  return { ...FALLBACK_FISHING_POINT };
}

function teleportTo(point) {
  if (!point) return false;
  const fn = deps.requestJump || deps.teleportTo;
  if (typeof fn === 'function') {
    fn(point);
    return true;
  }
  return false;
}

function triggerSyntheticKey(code, type = 'keydown') {
  try {
    const ev = new KeyboardEvent(type, {
      code,
      key: code === 'Space' ? ' ' : code.replace(/^Key/, '').toLowerCase(),
      bubbles: true,
      cancelable: true,
    });
    window.dispatchEvent(ev);
  } catch {
    // Ignore
  }
}

function setKeyHold(code, down) {
  if (deps.held && typeof deps.held.add === 'function' && typeof deps.held.delete === 'function') {
    if (down) deps.held.add(code);
    else deps.held.delete(code);
    deps.dirty?.();
    return;
  }
  triggerSyntheticKey(code, down ? 'keydown' : 'keyup');
}

function releaseAllTouchHolds() {
  if (!activeTouchHolds.size) return;
  for (const [code, btn] of activeTouchHolds.entries()) {
    setKeyHold(code, false);
    if (btn) btn.classList.remove('is-held');
  }
  activeTouchHolds.clear();
}

// ============================================================================
// Styles (Strict Apple DESIGN.md Light-First)
// ============================================================================

function injectStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  if (document.getElementById('dfUxGuideStyles')) {
    stylesInjected = true;
    return;
  }
  const style = document.createElement('style');
  style.id = 'dfUxGuideStyles';
  style.textContent = `
/* ===== (A) Context-Aware Dynamic Keybind Bar ===== */
#dfContextKeys{
  position:fixed;
  left:50%;
  bottom:max(18px,var(--pad,18px),env(safe-area-inset-bottom));
  transform:translateX(-50%);
  z-index:18;
  display:inline-flex;
  align-items:center;
  gap:10px;
  padding:6px 14px;
  max-width:calc(100vw - 320px);
  border-radius:9999px;
  background:rgba(255,255,255,.88);
  color:#1d1d1f;
  border:1px solid rgba(0,0,0,.08);
  box-shadow:0 4px 16px rgba(0,0,0,.08);
  backdrop-filter:saturate(180%) blur(20px);
  -webkit-backdrop-filter:saturate(180%) blur(20px);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  font-size:12px;
  font-weight:500;
  line-height:1.25;
  white-space:nowrap;
  pointer-events:none;
  transition:opacity .18s ease,transform .18s ease;
}
#dfContextKeys[hidden]{display:none!important}
#hud.photoHidden #dfContextKeys,#hud.hidden #dfContextKeys{display:none!important}
.df-ck-item{display:inline-flex;align-items:center;gap:6px;color:#1d1d1f}
.df-ck-item kbd{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:20px;height:19px;padding:0 5px;
  border-radius:5px;
  background:#f5f5f7;
  border:1px solid #d2d2d7;
  color:#1d1d1f;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;
  font-size:10.5px;font-weight:600;line-height:1;
}
.df-ck-item.is-accent{color:#0066cc;font-weight:600}
.df-ck-item.is-accent kbd{
  background:#0066cc;
  border-color:#0066cc;
  color:#ffffff;
}
.df-ck-sep{width:1px;height:12px;background:#d2d2d7;flex:none}
@media(max-width:960px){
  #dfContextKeys{gap:7px;padding:5px 11px;font-size:11.5px;max-width:calc(100vw - 260px)}
}
@media(pointer:coarse),(max-width:560px){
  #dfContextKeys{display:none!important}
}

/* ===== (B) Mobile Touch Action Pad (pointer:coarse only) ===== */
#dfTouchControls{
  position:fixed;
  right:max(18px,env(safe-area-inset-right));
  bottom:calc(max(39px,env(safe-area-inset-bottom)) + 74px);
  z-index:26;
  display:flex;
  flex-direction:column;
  align-items:flex-end;
  gap:9px;
  pointer-events:auto;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
}
#dfTouchControls[hidden]{display:none!important}
#hud.photoHidden #dfTouchControls,#hud.hidden #dfTouchControls{display:none!important}
#dfTouchControls[data-mode="jetpack"]{
  bottom:calc(max(15px,env(safe-area-inset-bottom)) + 68px);
}
#dfTouchControls[data-mode="drive"]{
  bottom:calc(max(15px,env(safe-area-inset-bottom)) + 132px);
}
.df-tc-row{display:flex;align-items:center;gap:8px}
.df-tc-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:6px;
  min-width:74px;height:42px;padding:0 14px;
  border-radius:9999px;
  background:rgba(255,255,255,.88);
  color:#1d1d1f;
  border:1px solid rgba(0,0,0,.08);
  box-shadow:0 4px 16px rgba(0,0,0,.1);
  backdrop-filter:saturate(180%) blur(20px);
  -webkit-backdrop-filter:saturate(180%) blur(20px);
  font-size:13px;font-weight:600;line-height:1;
  touch-action:none;user-select:none;-webkit-user-select:none;
  transition:transform .12s ease,background .14s ease,color .14s ease,border-color .14s ease;
}
.df-tc-btn svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round;flex:none}
.df-tc-btn.is-primary{
  background:#0066cc;
  color:#ffffff;
  border-color:#0066cc;
  box-shadow:0 6px 18px rgba(0,102,204,.24);
}
.df-tc-btn.is-held,
.df-tc-btn:active{
  transform:scale(.95);
  background:#0066cc;
  color:#ffffff;
  border-color:#0066cc;
}
.df-tc-btn.is-subtle{
  min-width:68px;height:38px;padding:0 12px;
  font-size:12.5px;color:#6e6e73;
}
.df-tc-btn.is-subtle:active{color:#ffffff}
@media(pointer:fine){
  #dfTouchControls{display:none!important}
}
@media(pointer:coarse) and (orientation:landscape) and (max-height:500px){
  #dfTouchControls{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 64px);gap:6px}
  #dfTouchControls[data-mode="jetpack"]{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 56px)}
  .df-tc-btn{min-width:66px;height:36px;padding:0 11px;font-size:12px}
}

/* ===== (C) 「大丰初见 · 3 件小事」 Onboarding Card ===== */
#dfStarterChecklist{
  position:fixed;
  left:max(var(--pad,18px),env(safe-area-inset-left));
  top:calc(max(var(--pad,18px),env(safe-area-inset-top)) + 58px);
  z-index:20;
  width:min(308px,calc(100vw - 32px));
  border-radius:16px;
  background:rgba(255,255,255,.88);
  color:#1d1d1f;
  border:1px solid rgba(0,0,0,.08);
  box-shadow:0 8px 24px rgba(0,0,0,.08);
  backdrop-filter:saturate(180%) blur(20px);
  -webkit-backdrop-filter:saturate(180%) blur(20px);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  pointer-events:auto;
  overflow:hidden;
  transition:width .18s ease,border-radius .18s ease;
}
#dfStarterChecklist[hidden]{display:none!important}
#hud.photoHidden #dfStarterChecklist,#hud.hidden #dfStarterChecklist{display:none!important}
#dfStarterChecklist.is-collapsed{
  width:auto;
  border-radius:9999px;
}
.df-sc-head{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:10px 12px 10px 14px;
}
#dfStarterChecklist.is-collapsed .df-sc-head{padding:7px 10px 7px 13px}
.df-sc-titleWrap{display:flex;align-items:center;gap:8px;min-width:0}
.df-sc-badge{
  display:inline-flex;align-items:center;justify-content:center;
  height:20px;padding:0 7px;border-radius:9999px;
  background:#eef5fc;color:#0066cc;
  font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;
  flex:none;
}
.df-sc-title{
  font-size:13px;font-weight:600;letter-spacing:-.01em;color:#1d1d1f;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.df-sc-headBtns{display:flex;align-items:center;gap:4px;flex:none}
.df-sc-iconBtn{
  width:26px;height:26px;border-radius:50%;
  display:grid;place-items:center;
  background:#f5f5f7;color:#6e6e73;
  border:1px solid rgba(0,0,0,.06);
  cursor:pointer;
}
.df-sc-iconBtn:hover{background:#e8e8ed;color:#1d1d1f}
.df-sc-iconBtn svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;transition:transform .16s ease}
#dfStarterChecklist.is-collapsed .df-sc-toggle svg{transform:rotate(-90deg)}
.df-sc-list{
  display:flex;flex-direction:column;
  border-top:1px solid rgba(0,0,0,.06);
  padding:6px 10px 10px;
  gap:6px;
}
#dfStarterChecklist.is-collapsed .df-sc-list,
#dfStarterChecklist.is-collapsed .df-sc-banner{display:none}
.df-sc-row{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:7px 8px;
  border-radius:11px;
  background:#f5f5f7;
  border:1px solid rgba(0,0,0,.05);
}
.df-sc-row.is-done{
  background:#ffffff;
  border-color:rgba(0,102,204,.16);
}
.df-sc-left{display:flex;align-items:center;gap:8px;min-width:0;flex:1}
.df-sc-dot{
  width:18px;height:18px;border-radius:50%;
  display:grid;place-items:center;flex:none;
  border:1.5px solid #c5c5cb;background:#ffffff;color:transparent;
}
.df-sc-row.is-done .df-sc-dot{
  background:#0066cc;border-color:#0066cc;color:#ffffff;
}
.df-sc-dot svg{width:11px;height:11px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.df-sc-text{
  font-size:12px;font-weight:500;line-height:1.35;color:#1d1d1f;
  overflow:hidden;text-overflow:ellipsis;
}
.df-sc-row.is-done .df-sc-text{color:#6e6e73;text-decoration:line-through}
.df-sc-act{
  flex:none;height:26px;padding:0 10px;border-radius:9999px;
  background:#ffffff;color:#0066cc;
  border:1px solid rgba(0,102,204,.24);
  font-size:11.5px;font-weight:600;white-space:nowrap;cursor:pointer;
}
.df-sc-act:hover{background:#0066cc;color:#ffffff;border-color:#0066cc}
.df-sc-doneTag{
  flex:none;font-size:11px;font-weight:600;color:#0066cc;padding:0 4px;
}
.df-sc-banner{
  margin:0 10px 10px;
  padding:10px 12px;
  border-radius:12px;
  background:#eef5fc;
  border:1px solid rgba(0,102,204,.22);
  display:flex;flex-direction:column;gap:8px;
}
.df-sc-bannerTop{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:#1d1d1f}
.df-sc-bannerTop svg{width:15px;height:15px;stroke:#0066cc;fill:none;stroke-width:2;flex:none}
.df-sc-bannerSub{font-size:11.5px;line-height:1.45;color:#6e6e73}
.df-sc-bannerBtn{
  align-self:flex-start;height:28px;padding:0 12px;border-radius:9999px;
  background:#0066cc;color:#ffffff;font-size:12px;font-weight:600;cursor:pointer;
}
.df-sc-bannerBtn:hover{background:#0055b3}
@media(pointer:coarse){
  #dfStarterChecklist{
    top:calc(max(var(--pad,15px),env(safe-area-inset-top)) + 112px);
    width:min(272px,calc(100vw - 110px));
  }
}
@media(max-height:520px){
  #dfStarterChecklist{display:none!important}
}

/* ===== (D) 「画质与流畅护航」 Apple-Light Modal ===== */
#dfQualityModal{
  width:min(440px,94vw);
  max-height:92dvh;
  padding:0;
  border:1px solid #e0e0e0;
  border-radius:20px;
  background:#ffffff;
  color:#1d1d1f;
  box-shadow:0 20px 60px rgba(0,0,0,.16);
  overflow:hidden;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
}
#dfQualityModal::backdrop{
  background:rgba(0,0,0,.26);
  backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);
}
.df-qm-head{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:16px 18px 14px 20px;
  border-bottom:1px solid #e5e5ea;
  background:#ffffff;
}
.df-qm-titleRow{display:flex;align-items:center;gap:10px;min-width:0}
.df-qm-icon{
  width:34px;height:34px;border-radius:10px;
  display:grid;place-items:center;flex:none;
  background:#eef5fc;color:#0066cc;
}
.df-qm-icon svg{width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round}
.df-qm-titleBlock{display:flex;flex-direction:column;gap:2px;min-width:0}
.df-qm-titleBlock strong{font-size:17px;font-weight:600;letter-spacing:-.015em;color:#1d1d1f;line-height:1.2}
.df-qm-titleBlock span{font-size:12px;color:#6e6e73;line-height:1.25}
.df-qm-close{
  width:32px;height:32px;border-radius:50%;
  display:grid;place-items:center;flex:none;
  background:#f5f5f7;color:#1d1d1f;border:1px solid #d2d2d7;cursor:pointer;
}
.df-qm-close:hover{background:#e8e8ed}
.df-qm-close svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round}
.df-qm-body{
  padding:16px 20px 18px;
  display:flex;flex-direction:column;gap:14px;
  overflow-y:auto;max-height:calc(92dvh - 132px);
  overscroll-behavior:contain;
}
.df-qm-stats{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;
  padding:11px 12px;border-radius:14px;
  background:#f5f5f7;border:1px solid #e5e5ea;
}
.df-qm-stat{display:flex;flex-direction:column;gap:3px}
.df-qm-stat span{font-size:11px;color:#6e6e73}
.df-qm-stat strong{font-size:16px;font-weight:600;color:#1d1d1f;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.df-qm-stat strong.is-good{color:#0066cc}
.df-qm-stat strong.is-warn{color:#b25000}
.df-qm-tiers{display:flex;flex-direction:column;gap:8px}
.df-qm-tier{
  width:100%;text-align:left;
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:11px 14px;border-radius:14px;
  background:#ffffff;color:#1d1d1f;
  border:1px solid #e5e5ea;cursor:pointer;
  transition:border-color .15s ease,background .15s ease;
}
.df-qm-tier:hover{background:#f5f5f7;border-color:#d2d2d7}
.df-qm-tier[aria-pressed="true"]{
  background:#eef5fc;
  border-color:#0066cc;
}
.df-qm-tierInfo{display:flex;flex-direction:column;gap:2px;min-width:0}
.df-qm-tierInfo strong{font-size:14px;font-weight:600;color:#1d1d1f}
.df-qm-tier[aria-pressed="true"] .df-qm-tierInfo strong{color:#0066cc}
.df-qm-tierInfo small{font-size:12px;color:#6e6e73;line-height:1.4}
.df-qm-radio{
  width:20px;height:20px;border-radius:50%;flex:none;
  display:grid;place-items:center;
  border:1.5px solid #c5c5cb;background:#ffffff;color:transparent;
}
.df-qm-tier[aria-pressed="true"] .df-qm-radio{
  background:#0066cc;border-color:#0066cc;color:#ffffff;
}
.df-qm-radio svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.df-qm-guardRow{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:12px 14px;border-radius:14px;
  background:#f5f5f7;border:1px solid #e5e5ea;
}
.df-qm-guardText{display:flex;flex-direction:column;gap:2px;min-width:0}
.df-qm-guardText strong{font-size:13.5px;font-weight:600;color:#1d1d1f}
.df-qm-guardText small{font-size:11.5px;color:#6e6e73;line-height:1.4}
.df-qm-switch{
  position:relative;width:46px;height:27px;border-radius:9999px;flex:none;
  background:#d2d2d7;border:0;padding:0;cursor:pointer;
  transition:background .18s ease;
}
.df-qm-switch[aria-checked="true"]{background:#0066cc}
.df-qm-switch i{
  position:absolute;top:2.5px;left:2.5px;width:22px;height:22px;border-radius:50%;
  background:#ffffff;box-shadow:0 1px 4px rgba(0,0,0,.22);
  transition:transform .18s ease;
}
.df-qm-switch[aria-checked="true"] i{transform:translateX(19px)}
.df-qm-note{
  font-size:11.5px;line-height:1.5;color:#6e6e73;
  display:flex;align-items:center;justify-content:space-between;gap:10px;
}
.df-qm-restore{
  flex:none;height:28px;padding:0 11px;border-radius:9999px;
  background:#f5f5f7;color:#0066cc;border:1px solid #d2d2d7;
  font-size:12px;font-weight:600;cursor:pointer;
}
.df-qm-restore:hover{background:#eef5fc;border-color:#0066cc}
.df-qm-foot{
  display:flex;align-items:center;justify-content:flex-end;gap:10px;
  padding:12px 20px 15px;
  border-top:1px solid #e5e5ea;
  background:#ffffff;
}
.df-qm-done{
  height:36px;padding:0 20px;border-radius:9999px;
  background:#0066cc;color:#ffffff;font-size:13.5px;font-weight:600;cursor:pointer;
}
.df-qm-done:hover{background:#0055b3}
`;
  document.head.appendChild(style);
  stylesInjected = true;
}

// ============================================================================
// Persistence Load / Save
// ============================================================================

function loadGuideState() {
  const saved = readJsonStorage(GUIDE_STORAGE_KEY);
  if (!saved) return;
  guideSave.collapsed = Boolean(saved.collapsed);
  guideSave.dismissed = Boolean(saved.dismissed);
  guideSave.rewarded = Boolean(saved.rewarded);
  if (saved.done && typeof saved.done === 'object') {
    guideSave.done.laozhou = Boolean(saved.done.laozhou);
    guideSave.done.climbOrFly = Boolean(saved.done.climbOrFly);
    guideSave.done.firstFish = Boolean(saved.done.firstFish);
  }
}

function saveGuideState() {
  writeJsonStorage(GUIDE_STORAGE_KEY, guideSave);
}

function loadQualityState() {
  const saved = readJsonStorage(QUALITY_STORAGE_KEY);
  if (!saved) return;
  if (typeof saved.tier === 'string' && QUALITY_TIER_MAP[saved.tier]) {
    qualitySave.tier = saved.tier;
  }
  if (typeof saved.autoGuard === 'boolean') {
    qualitySave.autoGuard = saved.autoGuard;
  }
}

function saveQualityState() {
  writeJsonStorage(QUALITY_STORAGE_KEY, qualitySave);
}

// ============================================================================
// (A) Context-Aware Dynamic Keybind Bar
// ============================================================================

function mountContextBar() {
  if (contextBarEl || typeof document === 'undefined') return;
  const host = document.getElementById('hud') || document.body;
  const existing = document.getElementById('dfContextKeys');
  if (existing) {
    contextBarEl = existing;
    return;
  }
  contextBarEl = document.createElement('div');
  contextBarEl.id = 'dfContextKeys';
  contextBarEl.setAttribute('aria-hidden', 'true');
  contextBarEl.hidden = true;
  host.appendChild(contextBarEl);
}

function probeProximity(p, drive) {
  cachedNearClimb = false;
  cachedNearInteract = false;
  cachedInteractLabel = '互动';
  if (!p) return;

  const mode = drive?.mode || 0;
  if (mode === 0) {
    if (p.climbing) {
      cachedNearClimb = true;
      return;
    }
    try {
      const fnLedge = typeof deps.ledgeAt === 'function' ? deps.ledgeAt : defaultLedgeAt;
      if (fnLedge && fnLedge(p)) cachedNearClimb = true;
    } catch {
      // Ignore
    }

    // Check interactables: NPC, Fishing, Library, Carjack, or Boardable Ride
    if (isVisibleEl('npcPrompt')) {
      cachedNearInteract = true;
      cachedInteractLabel = '对话';
      return;
    }
    if (isVisibleEl('fishPrompt')) {
      cachedNearInteract = true;
      cachedInteractLabel = '垂钓';
      return;
    }
    if (isVisibleEl('libPrompt')) {
      cachedNearInteract = true;
      cachedInteractLabel = '阅览';
      return;
    }
    if (isVisibleEl('mountRide') || isVisibleEl('hijackPrompt')) {
      cachedNearInteract = true;
      cachedInteractLabel = '上车';
      return;
    }
    try {
      const fnNpc = typeof deps.nearestNpc === 'function' ? deps.nearestNpc : defaultNearestNpc;
      if (fnNpc?.(p, 3.8)) {
        cachedNearInteract = true;
        cachedInteractLabel = '互动';
        return;
      }
    } catch {
      // Ignore
    }
    try {
      const fnFish = typeof deps.fishingPrompt === 'function' ? deps.fishingPrompt : defaultFishingPrompt;
      if (fnFish?.(p)) {
        cachedNearInteract = true;
        cachedInteractLabel = '互动';
        return;
      }
    } catch {
      // Ignore
    }
    try {
      const fnLib = typeof deps.librarySpotAt === 'function' ? deps.librarySpotAt : defaultLibrarySpotAt;
      if (fnLib?.(p)) {
        cachedNearInteract = true;
        cachedInteractLabel = '互动';
        return;
      }
    } catch {
      // Ignore
    }
    try {
      if (typeof deps.hijackPrompt === 'function' && deps.hijackPrompt(p)) {
        cachedNearInteract = true;
        cachedInteractLabel = '互动';
        return;
      }
    } catch {
      // Ignore
    }
  }
}

function resolveContextSpec(p, drive) {
  const mode = drive?.mode || 0;
  if (mode === 3) return null; // Bus: #busRouteStrip already owns bus controls
  if (mode === 5) {
    return {
      key: 'jetpack',
      items: [
        { kbd: 'Space', label: '爬升', accent: true },
        { kbd: 'C', label: '下降' },
        { kbd: 'Shift', label: '加力' },
        { kbd: 'P', label: '空中合影' },
        { kbd: 'Z', label: '降落' },
      ],
    };
  }
  if (mode === 1 || mode === 2 || mode === 4) {
    return {
      key: 'drive:' + mode,
      items: [
        { kbd: 'WASD', label: '驾驶' },
        { kbd: 'Shift', label: '漂移' },
        { kbd: 'Ctrl', label: '氮气' },
        { kbd: 'E', label: '鸣笛/警笛' },
        { kbd: 'Z', label: '下车' },
      ],
    };
  }
  if (p?.climbing || cachedNearClimb) {
    return {
      key: p?.climbing ? 'climb:on' : 'climb:near',
      items: p?.climbing
        ? [
            { kbd: '空格 / F', label: '翻越护栏或上房', accent: true },
            { kbd: 'W', label: '向前' },
            { kbd: 'S', label: '退下' },
          ]
        : [
            { kbd: '空格 / F', label: '翻越护栏或上房', accent: true },
            { kbd: 'W', label: '向前' },
            { kbd: 'P', label: '合影' },
          ],
    };
  }
  if (cachedNearInteract) {
    return {
      key: 'walk:interact:' + cachedInteractLabel,
      items: [
        { kbd: 'E', label: '互动', accent: true },
        { kbd: 'WASD', label: '移动' },
        { kbd: '空格', label: '跳跃/翻越' },
        { kbd: 'P', label: '合影' },
        { kbd: 'F2', label: '手机' },
      ],
    };
  }
  return {
    key: 'walk:default',
    items: [
      { kbd: 'WASD', label: '移动' },
      { kbd: '空格', label: '跳跃/翻越' },
      { kbd: 'P', label: '合影' },
      { kbd: 'M', label: '地图' },
      { kbd: 'F2', label: '手机' },
    ],
  };
}

function updateContextBar(p, drive, shouldHide) {
  if (!contextBarEl) return;
  const spec = shouldHide || isCoarsePointer() || isBusStripVisible()
    ? null
    : resolveContextSpec(p, drive);

  const hide = !spec;
  if (lastContextHidden !== hide) {
    lastContextHidden = hide;
    contextBarEl.hidden = hide;
  }
  if (hide) {
    currentContextMode = 'hidden';
    return;
  }
  currentContextMode = spec.key;
  if (lastContextKey === spec.key) return;
  lastContextKey = spec.key;

  contextBarEl.innerHTML = spec.items
    .map((item, idx) => {
      const sep = idx > 0 ? '<i class="df-ck-sep" aria-hidden="true"></i>' : '';
      const cls = item.accent ? 'df-ck-item is-accent' : 'df-ck-item';
      return `${sep}<span class="${cls}"><kbd>${item.kbd}</kbd><span>${item.label}</span></span>`;
    })
    .join('');
}

// ============================================================================
// (B) Mobile Touch Action Pad (#dfTouchControls)
// ============================================================================

function mountTouchPad() {
  if (touchPadEl || typeof document === 'undefined') return;
  const host = document.getElementById('hud') || document.body;
  const existing = document.getElementById('dfTouchControls');
  if (existing) {
    touchPadEl = existing;
    return;
  }
  touchPadEl = document.createElement('div');
  touchPadEl.id = 'dfTouchControls';
  touchPadEl.setAttribute('role', 'group');
  touchPadEl.setAttribute('aria-label', '触控快捷操作');
  touchPadEl.hidden = true;
  host.appendChild(touchPadEl);
}

function bindHoldButton(btn, code) {
  const start = e => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      btn.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore
    }
    if (!activeTouchHolds.has(code)) {
      activeTouchHolds.set(code, btn);
      btn.classList.add('is-held');
      setKeyHold(code, true);
    }
  };
  const end = e => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (activeTouchHolds.has(code)) {
      activeTouchHolds.delete(code);
      btn.classList.remove('is-held');
      setKeyHold(code, false);
    }
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
  btn.addEventListener('lostpointercapture', end);
}

function triggerTouchInteract() {
  if (typeof deps.interact === 'function') {
    deps.interact();
    return;
  }
  // Prefer clicking active prompt buttons directly if visible
  for (const id of ['npcPrompt', 'fishPrompt', 'libPrompt', 'mountRide']) {
    if (isVisibleEl(id)) {
      document.getElementById(id)?.click();
      return;
    }
  }
  triggerSyntheticKey('KeyE', 'keydown');
}

function triggerTouchPhoto() {
  if (typeof deps.openPhotoMode === 'function') {
    deps.openPhotoMode('group');
    return;
  }
  triggerSyntheticKey('KeyP', 'keydown');
}

function triggerTouchLand() {
  releaseAllTouchHolds();
  if (typeof deps.changeRide === 'function') {
    deps.changeRide(0);
    return;
  }
  triggerSyntheticKey('KeyZ', 'keydown');
}

function renderTouchPadContent(mode, nearInteract) {
  if (!touchPadEl) return;
  releaseAllTouchHolds();
  touchPadEl.innerHTML = '';

  if (mode === 5) {
    touchPadEl.dataset.mode = 'jetpack';
    const rowTop = document.createElement('div');
    rowTop.className = 'df-tc-row';

    const btnBoost = document.createElement('button');
    btnBoost.type = 'button';
    btnBoost.className = 'df-tc-btn';
    btnBoost.setAttribute('aria-label', '按住加力');
    btnBoost.innerHTML = `${SVG_BOLT}<span>加力</span>`;
    bindHoldButton(btnBoost, 'ShiftLeft');

    const btnAscend = document.createElement('button');
    btnAscend.type = 'button';
    btnAscend.className = 'df-tc-btn is-primary';
    btnAscend.setAttribute('aria-label', '按住爬升');
    btnAscend.innerHTML = `${SVG_ARROW_UP}<span>爬升</span>`;
    bindHoldButton(btnAscend, 'Space');

    rowTop.append(btnBoost, btnAscend);

    const rowBot = document.createElement('div');
    rowBot.className = 'df-tc-row';

    const btnLand = document.createElement('button');
    btnLand.type = 'button';
    btnLand.className = 'df-tc-btn is-subtle';
    btnLand.setAttribute('aria-label', '降落');
    btnLand.innerHTML = `${SVG_LAND}<span>降落</span>`;
    btnLand.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      triggerTouchLand();
    });

    const btnDescend = document.createElement('button');
    btnDescend.type = 'button';
    btnDescend.className = 'df-tc-btn';
    btnDescend.setAttribute('aria-label', '按住下降');
    btnDescend.innerHTML = `${SVG_ARROW_DOWN}<span>下降</span>`;
    bindHoldButton(btnDescend, 'KeyC');

    rowBot.append(btnLand, btnDescend);
    touchPadEl.append(rowTop, rowBot);
    return;
  }

  touchPadEl.dataset.mode = mode ? 'drive' : 'walk';
  const row = document.createElement('div');
  row.className = 'df-tc-row';

  const btnPhoto = document.createElement('button');
  btnPhoto.type = 'button';
  btnPhoto.className = 'df-tc-btn';
  btnPhoto.setAttribute('aria-label', '合影');
  btnPhoto.innerHTML = `${SVG_CAM}<span>合影</span>`;
  btnPhoto.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    triggerTouchPhoto();
  });

  const btnInteract = document.createElement('button');
  btnInteract.type = 'button';
  btnInteract.className = nearInteract ? 'df-tc-btn is-primary' : 'df-tc-btn';
  btnInteract.setAttribute('aria-label', '互动');
  btnInteract.innerHTML = `${SVG_HAND}<span>互动</span>`;
  btnInteract.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    triggerTouchInteract();
  });

  row.append(btnPhoto, btnInteract);
  touchPadEl.append(row);
}

function updateTouchPad(drive, shouldHide) {
  if (!touchPadEl) return;
  const mode = drive?.mode || 0;
  const hide = !isCoarsePointer() || shouldHide || mode === 3 || isBusStripVisible();

  if (touchHoldMode === 5 && mode !== 5) {
    releaseAllTouchHolds();
  }
  touchHoldMode = mode;

  if (lastTouchHidden !== hide) {
    lastTouchHidden = hide;
    touchPadEl.hidden = hide;
    if (hide) releaseAllTouchHolds();
  }
  if (hide) return;

  const key = mode === 5 ? 'jetpack' : `${mode ? 'drive' : 'walk'}:${cachedNearInteract ? 1 : 0}`;
  if (lastTouchKey === key) return;
  lastTouchKey = key;
  renderTouchPadContent(mode, cachedNearInteract);
}

// ============================================================================
// (C) 「大丰初见 · 3 件小事」 Lightweight Onboarding Card
// ============================================================================

function mountChecklist() {
  if (checklistEl || typeof document === 'undefined') return;
  const host = document.getElementById('hud') || document.body;
  const existing = document.getElementById('dfStarterChecklist');
  if (existing) {
    checklistEl = existing;
    return;
  }
  checklistEl = document.createElement('section');
  checklistEl.id = 'dfStarterChecklist';
  checklistEl.setAttribute('aria-label', '大丰初见新手清单');
  checklistEl.hidden = true;
  host.appendChild(checklistEl);
}

function evaluateMilestones(p, drive) {
  let changed = false;

  // 1. 和丰中门口老周聊聊
  if (!guideSave.done.laozhou) {
    try {
      const fnNpc = typeof deps.npcState === 'function' ? deps.npcState : defaultNpcState;
      const ns = fnNpc?.();
      if (ns && ((Array.isArray(ns.metIds) && ns.metIds.includes('laozhou')) || (ns.metCount || 0) >= 1)) {
        guideSave.done.laozhou = true;
        changed = true;
      }
    } catch {
      // Ignore
    }
  }

  // 2. 体验翻越护栏或火箭背包飞天
  if (!guideSave.done.climbOrFly) {
    if (Boolean(p?.climbing) || drive?.mode === 5) {
      guideSave.done.climbOrFly = true;
      changed = true;
    }
  }

  // 3. 去二卯酉河钓起第一条鱼
  if (!guideSave.done.firstFish) {
    try {
      const fnFish = typeof deps.fishingState === 'function' ? deps.fishingState : defaultFishingState;
      const fs = fnFish?.();
      const caught = Number(fs?.totalCaught ?? fs?.stats?.totalCaught ?? 0);
      if (caught >= 1 || (fs?.dexCount || 0) >= 1 || (fs?.creelCount || 0) >= 1) {
        guideSave.done.firstFish = true;
        changed = true;
      }
    } catch {
      // Ignore
    }
  }

  const allDone = guideSave.done.laozhou && guideSave.done.climbOrFly && guideSave.done.firstFish;
  if (allDone && !guideSave.rewarded) {
    guideSave.rewarded = true;
    changed = true;
    try {
      const fnReward = typeof deps.grantFishingReward === 'function' ? deps.grantFishingReward : defaultGrantFishingReward;
      fnReward?.({ coins: 150, xp: 60 });
    } catch {
      // Ignore
    }
    notifyToast('大丰初见全部完成 · 已获赠 +150 渔币', 3200);
  }

  if (changed) {
    saveGuideState();
  }
}

function handleChecklistAction(action) {
  if (action === 'toggle') {
    guideSave.collapsed = !guideSave.collapsed;
    saveGuideState();
    lastChecklistKey = '';
    renderChecklist();
    return;
  }
  if (action === 'dismiss') {
    guideSave.dismissed = true;
    saveGuideState();
    if (checklistEl) checklistEl.hidden = true;
    lastChecklistHidden = true;
    return;
  }
  if (action === 'laozhou') {
    const pt = getLaozhouTeleport();
    if (teleportTo(pt)) {
      notifyToast('已来到丰中南门 · 按 E 和老周聊聊', 2400);
    }
    return;
  }
  if (action === 'fly') {
    if (typeof deps.changeRide === 'function') {
      deps.changeRide(5);
    } else {
      triggerSyntheticKey('Digit5', 'keydown');
    }
    notifyToast('火箭背包已就绪 · 按住空格爬升、Shift 加力', 2500);
    return;
  }
  if (action === 'fish') {
    const pt = getErmyFishingTeleport();
    if (teleportTo(pt)) {
      notifyToast('已到达二卯酉河钓台 · 按 E 抛竿垂钓', 2400);
    }
  }
}

function renderChecklist() {
  if (!checklistEl) return;
  const completedCount =
    (guideSave.done.laozhou ? 1 : 0) +
    (guideSave.done.climbOrFly ? 1 : 0) +
    (guideSave.done.firstFish ? 1 : 0);
  const allDone = completedCount === 3;
  const key = `${guideSave.collapsed ? 1 : 0}:${guideSave.done.laozhou ? 1 : 0}${guideSave.done.climbOrFly ? 1 : 0}${guideSave.done.firstFish ? 1 : 0}:${guideSave.rewarded ? 1 : 0}`;
  if (lastChecklistKey === key) return;
  lastChecklistKey = key;

  checklistEl.classList.toggle('is-collapsed', guideSave.collapsed);

  const items = [
    {
      id: 'laozhou',
      done: guideSave.done.laozhou,
      text: '和丰中门口老周聊聊',
      btn: '去见老周',
      act: 'laozhou',
    },
    {
      id: 'climbOrFly',
      done: guideSave.done.climbOrFly,
      text: '体验翻越护栏或火箭背包飞天',
      btn: '一键起飞',
      act: 'fly',
    },
    {
      id: 'firstFish',
      done: guideSave.done.firstFish,
      text: '去二卯酉河钓起第一条鱼',
      btn: '前往钓台',
      act: 'fish',
    },
  ];

  const rowsHtml = items
    .map(item => `
      <div class="df-sc-row${item.done ? ' is-done' : ''}">
        <div class="df-sc-left">
          <span class="df-sc-dot" aria-hidden="true">${SVG_CHECK}</span>
          <span class="df-sc-text">${item.text}</span>
        </div>
        ${
          item.done
            ? '<span class="df-sc-doneTag">已完成</span>'
            : `<button type="button" class="df-sc-act" data-ux-act="${item.act}">${item.btn}</button>`
        }
      </div>
    `)
    .join('');

  const bannerHtml = allDone
    ? `
      <div class="df-sc-banner" role="status">
        <div class="df-sc-bannerTop">${SVG_SPARK}<span>大丰初见全部达成 · 已奖励 +150 渔币</span></div>
        <div class="df-sc-bannerSub">你已熟悉丰中南门、空中漫游与二卯酉河垂钓，接下来去探索整座大丰城吧。</div>
        <button type="button" class="df-sc-bannerBtn" data-ux-act="dismiss">收起初见清单</button>
      </div>
    `
    : '';

  checklistEl.innerHTML = `
    <div class="df-sc-head">
      <div class="df-sc-titleWrap">
        <span class="df-sc-title">大丰初见 · 3 件小事</span>
        <span class="df-sc-badge">${completedCount}/3</span>
      </div>
      <div class="df-sc-headBtns">
        <button type="button" class="df-sc-iconBtn df-sc-toggle" data-ux-act="toggle" aria-label="${guideSave.collapsed ? '展开初见清单' : '收起初见清单'}" title="${guideSave.collapsed ? '展开' : '收起'}">${SVG_CHEVRON}</button>
        <button type="button" class="df-sc-iconBtn" data-ux-act="dismiss" aria-label="关闭初见清单" title="关闭">${SVG_CLOSE}</button>
      </div>
    </div>
    <div class="df-sc-list">${rowsHtml}</div>
    ${bannerHtml}
  `;
}

function updateChecklist(p, drive, shouldHide) {
  if (!checklistEl) return;
  const hide = inspectMode || guideSave.dismissed || shouldHide;
  if (lastChecklistHidden !== hide) {
    lastChecklistHidden = hide;
    checklistEl.hidden = hide;
  }
  if (hide) return;
  renderChecklist();
}

// ============================================================================
// (D) Auto-FPS Adaptive Quality Guard + 「画质与流畅护航」 Modal
// ============================================================================

function computeTargetDpr(tierId) {
  const cfg = QUALITY_TIER_MAP[tierId] || QUALITY_TIER_MAP.balanced;
  return +Math.min(cfg.maxDpr, getNativeDpr()).toFixed(2);
}

function applyPixelRatio(ratio, { syncSim = false } = {}) {
  const clamped = +Math.max(0.75, Math.min(2, Number(ratio) || 1)).toFixed(2);
  appliedDpr = clamped;

  const simRef = deps.sim || latestSim;
  if (syncSim && simRef) {
    const cfg = QUALITY_TIER_MAP[qualitySave.tier] || QUALITY_TIER_MAP.balanced;
    const maxQ = Number.isInteger(simRef.maxQuality) ? simRef.maxQuality : 2;
    simRef.quality = Math.max(0, Math.min(maxQ, cfg.simQuality));
    const qBtn = document.getElementById('qualityBtn');
    if (qBtn) qBtn.textContent = ['流畅', '精细', '极致'][simRef.quality] || cfg.short;
  }

  const renderer = getRenderer();
  if (renderer && typeof renderer.setPixelRatio === 'function') {
    renderer.setPixelRatio(appliedDpr);
    if (typeof renderer.setSize === 'function' && typeof window !== 'undefined') {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    }
    const cam = deps.cam || (typeof window !== 'undefined' ? window.lab?.cam : null);
    if (cam && typeof window !== 'undefined' && window.innerHeight > 0) {
      cam.aspect = window.innerWidth / window.innerHeight;
      cam.updateProjectionMatrix?.();
    }
  }
  deps.dirty?.();
}

export function setQualityTier(tier) {
  const next = QUALITY_TIER_MAP[tier] ? tier : 'balanced';
  qualitySave.tier = next;
  saveQualityState();

  targetDpr = computeTargetDpr(next);
  lowFpsSeconds = 0;
  guardCooldown = 6;
  autoAdjustCount = 0;
  applyPixelRatio(targetDpr, { syncSim: true });
  renderQualityModal();
  return uxGuideState().quality;
}

function stepQualityGuard(dt, p, drive, shouldHide) {
  if (!Number.isFinite(dt) || dt <= 0 || dt > 0.5) return;

  // Smooth EMA of frame duration
  const ms = dt * 1000;
  emaMs = emaMs * 0.92 + ms * 0.08;
  rollingFps = emaMs > 0.1 ? Math.min(240, 1000 / emaMs) : 60;

  if (warmupSeconds < 4.5) {
    warmupSeconds += dt;
    return;
  }
  if (guardCooldown > 0) {
    guardCooldown = Math.max(0, guardCooldown - dt);
  }
  if (!qualitySave.autoGuard || shouldHide || document.hidden) {
    lowFpsSeconds = Math.max(0, lowFpsSeconds - dt);
    return;
  }

  if (rollingFps < 28) {
    lowFpsSeconds += dt;
    if (lowFpsSeconds > 4.0 && guardCooldown <= 0 && appliedDpr > 0.75) {
      // Avoid jarring step while mid-air jump; gentle 0.25 step down
      if (!p?.air || lowFpsSeconds > 5.2) {
        const nextDpr = +Math.max(0.75, appliedDpr - 0.25).toFixed(2);
        if (nextDpr < appliedDpr) {
          applyPixelRatio(nextDpr, { syncSim: false });
          autoAdjustCount++;
          lowFpsSeconds = 0;
          guardCooldown = 12;
          notifyToast('已自动微调渲染分辨率以保持流畅', 2600);
          if (qualityModalOpen()) renderQualityModal();
        }
      }
    }
  } else if (rollingFps >= 32) {
    lowFpsSeconds = Math.max(0, lowFpsSeconds - dt * 1.5);
  }
}

function mountQualityModal() {
  if (qualityDialogEl || typeof document === 'undefined') return;
  const existing = document.getElementById('dfQualityModal');
  if (existing) {
    qualityDialogEl = existing;
    return;
  }
  qualityDialogEl = document.createElement('dialog');
  qualityDialogEl.id = 'dfQualityModal';
  qualityDialogEl.setAttribute('aria-labelledby', 'dfQualityModalTitle');
  qualityDialogEl.addEventListener('click', e => {
    if (e.target === qualityDialogEl) {
      const r = qualityDialogEl.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        closeQualityModal();
      }
    }
  });
  qualityDialogEl.addEventListener('cancel', e => {
    e.preventDefault();
    closeQualityModal();
  });
  qualityDialogEl.addEventListener('click', e => {
    const tierBtn = e.target?.closest?.('[data-q-tier]');
    if (tierBtn) {
      setQualityTier(tierBtn.dataset.qTier);
      notifyToast(`画质档位已切换为 ${QUALITY_TIER_MAP[qualitySave.tier]?.label || '均衡推荐'}`, 1600);
      return;
    }
    const guardBtn = e.target?.closest?.('[data-q-guard]');
    if (guardBtn) {
      qualitySave.autoGuard = !qualitySave.autoGuard;
      lowFpsSeconds = 0;
      saveQualityState();
      renderQualityModal();
      notifyToast(qualitySave.autoGuard ? '已开启自动流畅护航' : '已关闭自动流畅护航', 1600);
      return;
    }
    if (e.target?.closest?.('[data-q-restore]')) {
      setQualityTier(qualitySave.tier);
      notifyToast('已恢复当前档位渲染分辨率', 1600);
      return;
    }
    if (e.target?.closest?.('[data-q-close]')) {
      closeQualityModal();
    }
  });
  document.body.appendChild(qualityDialogEl);
}

function renderQualityModal() {
  if (!qualityDialogEl) return;
  const fpsVal = Math.round(rollingFps);
  const fpsCls = fpsVal >= 45 ? 'is-good' : fpsVal < 28 ? 'is-warn' : '';
  const steppedDown = appliedDpr < targetDpr - 0.01;

  const tiersHtml = QUALITY_TIERS.map(t => {
    const active = qualitySave.tier === t.id;
    return `
      <button type="button" class="df-qm-tier" data-q-tier="${t.id}" aria-pressed="${active}">
        <div class="df-qm-tierInfo">
          <strong>${t.label}</strong>
          <small>${t.desc}</small>
        </div>
        <span class="df-qm-radio" aria-hidden="true">${SVG_CHECK}</span>
      </button>
    `;
  }).join('');

  qualityDialogEl.innerHTML = `
    <div class="df-qm-head">
      <div class="df-qm-titleRow">
        <span class="df-qm-icon" aria-hidden="true">${SVG_GAUGE}</span>
        <div class="df-qm-titleBlock">
          <strong id="dfQualityModalTitle">画质与流畅护航</strong>
          <span>实时帧率监测与渲染倍率自适应</span>
        </div>
      </div>
      <button type="button" class="df-qm-close" data-q-close aria-label="关闭画质设置">${SVG_CLOSE}</button>
    </div>
    <div class="df-qm-body">
      <div class="df-qm-stats">
        <div class="df-qm-stat">
          <span>实时帧率</span>
          <strong data-q-fps class="${fpsCls}">${fpsVal} fps</strong>
        </div>
        <div class="df-qm-stat">
          <span>渲染倍率</span>
          <strong data-q-dpr>${appliedDpr.toFixed(2)}x</strong>
        </div>
        <div class="df-qm-stat">
          <span>平均帧耗时</span>
          <strong data-q-ms>${emaMs.toFixed(1)} ms</strong>
        </div>
      </div>
      <div class="df-qm-tiers" role="group" aria-label="画质档位">${tiersHtml}</div>
      <div class="df-qm-guardRow">
        <div class="df-qm-guardText">
          <strong>自动流畅护航</strong>
          <small>持续低于 28 fps 超过 4 秒时，平滑微调渲染倍率以维持跟手帧率</small>
        </div>
        <button type="button" class="df-qm-switch" data-q-guard role="switch" aria-checked="${qualitySave.autoGuard}" aria-label="自动流畅护航"><i></i></button>
      </div>
      <div class="df-qm-note">
        <span>${steppedDown ? `护航已将倍率从 ${targetDpr.toFixed(2)}x 微调至 ${appliedDpr.toFixed(2)}x` : `屏幕原生像素比 ${getNativeDpr().toFixed(2)}x · 当前目标 ${targetDpr.toFixed(2)}x`}</span>
        ${steppedDown ? '<button type="button" class="df-qm-restore" data-q-restore>恢复目标倍率</button>' : ''}
      </div>
    </div>
    <div class="df-qm-foot">
      <button type="button" class="df-qm-done" data-q-close>完成</button>
    </div>
  `;
}

function updateQualityModalTelemetry() {
  if (!qualityDialogEl || !qualityDialogEl.open) return;
  const fpsVal = Math.round(rollingFps);
  const fpsEl = qualityDialogEl.querySelector('[data-q-fps]');
  const dprEl = qualityDialogEl.querySelector('[data-q-dpr]');
  const msEl = qualityDialogEl.querySelector('[data-q-ms]');
  if (fpsEl) {
    fpsEl.textContent = `${fpsVal} fps`;
    fpsEl.classList.toggle('is-good', fpsVal >= 45);
    fpsEl.classList.toggle('is-warn', fpsVal < 28);
  }
  if (dprEl) dprEl.textContent = `${appliedDpr.toFixed(2)}x`;
  if (msEl) msEl.textContent = `${emaMs.toFixed(1)} ms`;
}

export function openQualityModal() {
  injectStyles();
  mountQualityModal();
  if (!qualityDialogEl) return;
  deps.onOpen?.();
  renderQualityModal();
  if (!qualityDialogEl.open) {
    try {
      qualityDialogEl.showModal();
    } catch {
      qualityDialogEl.setAttribute('open', '');
    }
  }
}

export function closeQualityModal() {
  if (!qualityDialogEl) return;
  if (qualityDialogEl.open) {
    try {
      qualityDialogEl.close();
    } catch {
      qualityDialogEl.removeAttribute('open');
    }
  }
  deps.onClose?.();
}

export function qualityModalOpen() {
  return Boolean(qualityDialogEl && qualityDialogEl.open);
}

// ============================================================================
// Lifecycle & Frame Entry Points
// ============================================================================

export function initUxGuide(nextDeps = {}) {
  deps = { ...deps, ...nextDeps };
  inspectMode = isInspectMode();

  injectStyles();
  loadGuideState();
  loadQualityState();

  mountContextBar();
  mountTouchPad();
  mountChecklist();
  mountQualityModal();

  if (checklistEl && !checklistEl._dfUxBound) {
    checklistEl._dfUxBound = true;
    checklistEl.addEventListener('click', e => {
      const btn = e.target?.closest?.('[data-ux-act]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      handleChecklistAction(btn.dataset.uxAct);
    });
  }

  targetDpr = computeTargetDpr(qualitySave.tier);
  appliedDpr = targetDpr;
  if (getRenderer()) {
    applyPixelRatio(targetDpr, { syncSim: true });
  }

  if (!initialized && typeof window !== 'undefined') {
    window.addEventListener('blur', releaseAllTouchHolds);
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nextTarget = computeTargetDpr(qualitySave.tier);
        const wasStepped = appliedDpr < targetDpr - 0.01;
        targetDpr = nextTarget;
        if (!wasStepped) {
          applyPixelRatio(targetDpr, { syncSim: false });
        } else {
          applyPixelRatio(Math.min(appliedDpr, targetDpr), { syncSim: false });
        }
      }, 180);
    });
  }

  initialized = true;
  if (!inspectMode && !guideSave.dismissed) {
    renderChecklist();
  }
}

export function uxGuideFrame(dt, p, drive, sim, hidden = false) {
  if (!initialized) return;
  if (sim) latestSim = sim;

  const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.5) : 0;
  const overlayHidden = Boolean(hidden) || hasOpenModalOrOverlay();

  // (D) Auto-FPS Adaptive Quality Guard
  stepQualityGuard(safeDt, p, drive, overlayHidden);
  if (qualityModalOpen()) {
    modalTelemetryAccum += safeDt;
    if (modalTelemetryAccum >= 0.35) {
      modalTelemetryAccum = 0;
      updateQualityModalTelemetry();
    }
  }

  // Throttled proximity check (~6 Hz) for climb / interact highlights
  probeAccum += safeDt;
  if (probeAccum >= 0.16) {
    probeAccum = 0;
    probeProximity(p, drive);
  }

  // (A) Context-Aware Dynamic Keybind Bar
  updateContextBar(p, drive, overlayHidden);

  // (B) Mobile Touch Action Pad
  updateTouchPad(drive, overlayHidden);

  // (C) Starter Checklist milestone tracking
  if (!inspectMode && !guideSave.dismissed) {
    // Immediate detection for climb / jetpack transitions + periodic check for NPC / fishing
    if (!guideSave.done.climbOrFly && (Boolean(p?.climbing) || drive?.mode === 5)) {
      evaluateMilestones(p, drive);
    }
    guideCheckAccum += safeDt;
    if (guideCheckAccum >= 0.5) {
      guideCheckAccum = 0;
      evaluateMilestones(p, drive);
    }
  }
  updateChecklist(p, drive, overlayHidden);
}

export function uxGuideState() {
  const completedCount =
    (guideSave.done.laozhou ? 1 : 0) +
    (guideSave.done.climbOrFly ? 1 : 0) +
    (guideSave.done.firstFish ? 1 : 0);

  return {
    initialized,
    inspectMode,
    coarsePointer: isCoarsePointer(),
    contextMode: currentContextMode,
    contextHidden: Boolean(lastContextHidden),
    guide: {
      collapsed: guideSave.collapsed,
      dismissed: guideSave.dismissed,
      rewarded: guideSave.rewarded,
      done: { ...guideSave.done },
      completedCount,
      totalCount: 3,
    },
    quality: {
      tier: qualitySave.tier,
      autoGuard: qualitySave.autoGuard,
      fps: Math.round(rollingFps),
      avgFrameMs: +emaMs.toFixed(1),
      targetDpr: +targetDpr.toFixed(2),
      appliedDpr: +appliedDpr.toFixed(2),
      autoAdjusted: appliedDpr < targetDpr - 0.01,
      autoAdjustCount,
      modalOpen: qualityModalOpen(),
    },
  };
}
