// Dafeng Roam — 28-NPC Local Interaction System (26 Locals + 2 Stylized 3D Pets).
// Features: Lazy-spawned distance-culled 3D NPCs & animals, 3D heart/gold particle bursts,
// 3 REAL 3D Timed Ring/Pillar Challenges with live HUD, 12-card Water Margin flip gacha,
// Dialect & 2010s Music Quizzes, Watercolor Sketch Generator, Street-Food Customizer,
// Plaza Dance Rhythm Mini-Game, Cultural Blind Box, Fishing Bounty, Cross-NPC Warm Deliveries,
// 25s Posing Group-Photo Mode, and the upgraded 3-tab 「大丰见闻」 Directory Modal.

import { T, scene as defaultScene, cam as defaultCam } from './gfx.js';
import { person } from './peopleRig.js';
import { PI, TAU, clamp, groundHeight } from './layout.js';
import { terrainY } from './terrain.js';
import { FISH_BY_ID } from './fishingSpots.js';
import {
  NPC_LIST,
  NPC_BY_ID,
  NPC_ZONES,
  WATER_MARGIN_CARDS,
  BLIND_BOX_ITEMS,
  CROSS_NPC_DELIVERIES,
  RING_CHALLENGES,
  EXTRA_BADGES,
  getNpcGreeting
} from './npcData.js';

export { NPC_LIST };

const SAVE_KEY = 'df.npcs.v1';
const FISHING_SAVE_KEY = 'df.fishing.v1';
const CULL_DIST = 115;
const LAZY_SPAWN_DIST = 130;
const TAG_DIST = 15;
const TURN_DIST = 7.2;
const TALK_DEFAULT_DIST = 3.8;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const normAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- Bespoke Crisp SVG Icon Set (Zero Emojis) ----------
const ICON_PATHS = {
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M9.5 12l1.8 1.8 3.6-3.8"/>',
  crest: '<path d="M12 3l2.6 5.3 5.9.8-4.2 4.1 1 5.8L12 16.2 6.7 19l1-5.8-4.2-4.1 5.9-.8L12 3z"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.3-2h4.4l1.3 2h2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-8z"/><circle cx="12" cy="12.5" r="3.2"/>',
  fish: '<path d="M20 12c-3.5-4.5-8.5-5.5-13-2.5L3 7v10l4-2.5c4.5 3 9.5 2 13-2.5z"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/>',
  bowl: '<path d="M4 11h16a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z"/><path d="M8 7c0-1.5 1-2 1-3M12 7c0-1.5 1-2 1-3M16 7c0-1.5 1-2 1-3"/>',
  flame: '<path d="M12 3c2.5 3.2 6 6.2 6 10a6 6 0 1 1-12 0c0-2.8 1.5-5.2 3.2-7 .2 1.8 1.2 2.8 2.2 3C11 6.8 11.4 4.8 12 3z"/>',
  bolt: '<path d="M13 2L4.5 13h6.5L9.5 22 19.5 10.5H13L13 2z"/>',
  bus: '<rect x="5" y="4" width="14" height="14" rx="2.5"/><path d="M5 11h14M8 18v2M16 18v2"/><circle cx="8.5" cy="14.5" r="1" fill="currentColor"/><circle cx="15.5" cy="14.5" r="1" fill="currentColor"/>',
  rocket: '<path d="M12 3c3.5 2 5 6 5 10l-3 3h-4l-3-3c0-4 1.5-8 5-10z"/><circle cx="12" cy="10" r="1.8"/><path d="M7 13l-2.5 3.5 3.5-1M17 13l2.5 3.5-3.5-1M10 19l2 2.5 2-2.5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2V5.5z"/>',
  scroll: '<path d="M7 4h11a2 2 0 0 1 2 2v2h-3v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2h3V6a2 2 0 0 1 2-2z"/><path d="M10 9h4M10 13h4"/>',
  flower: '<circle cx="12" cy="12" r="2.4"/><path d="M12 4.5a2.8 2.8 0 0 1 2.5 4.2 2.8 2.8 0 0 1 3.8 3.3 2.8 2.8 0 0 1-3.8 3.3 2.8 2.8 0 0 1-5 0 2.8 2.8 0 0 1-3.8-3.3 2.8 2.8 0 0 1 3.8-3.3A2.8 2.8 0 0 1 12 4.5z"/>',
  anchor: '<circle cx="12" cy="5.5" r="2"/><path d="M12 7.5V20M7 11h10M5 14a7 7 0 0 0 14 0"/>',
  leaf: '<path d="M19 5c-6.5 0-12 3.5-13 12 8.5-1 13-5.5 13-12z"/><path d="M6 17c2.5-2.5 6-5.5 10-7.5"/>',
  paw: '<circle cx="7.5" cy="8.5" r="1.7"/><circle cx="12" cy="6.5" r="1.7"/><circle cx="16.5" cy="8.5" r="1.7"/><circle cx="18.8" cy="12.5" r="1.5"/><path d="M12 11.5c-2.6 0-5 2-5 4.4 0 1.5 1.2 2.6 2.7 2.6 1 0 1.6-.4 2.3-.4s1.3.4 2.3.4c1.5 0 2.7-1.1 2.7-2.6 0-2.4-2.4-4.4-5-4.4z"/>',
  card: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M10 16h4"/>',
  chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H10l-4.5 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5v-7z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h4.5A3.5 3.5 0 0 0 21 8.5C21 5.4 17 3 12 3z"/><circle cx="8" cy="10" r="1" fill="currentColor"/><circle cx="10.5" cy="7" r="1" fill="currentColor"/><circle cx="14.5" cy="7" r="1" fill="currentColor"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11M12 9c-1.5-3-5-3.2-5-1s3.5 1 5 1zm0 0c1.5-3 5-3.2 5-1s-3.5 1-5 1z"/>',
  chess: '<circle cx="12" cy="6.5" r="2.4"/><path d="M9.5 10.5h5l1 5.5h-7l1-5.5zM7 19h10"/>'
};

function iconSvg(name, size = 18) {
  const inner = ICON_PATHS[name] || ICON_PATHS.crest;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

function heartSvg(filled, size = 13) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-9.3-9.2C1.4 8 3.7 4.5 7.2 4.5c2 0 3.7 1.1 4.8 2.7 1.1-1.6 2.8-2.7 4.8-2.7 3.5 0 5.8 3.5 4.5 6.8-1.8 4.5-9.3 9.2-9.3 9.2z"/></svg>`;
}

// ---------- Procedural WebAudio SFX (Purr, Bark, Ring Chime, Fanfare, Card Flip, Beat) ----------
let npcAudioCtx = null;
function playNpcSfx(kind, step = 0) {
  try {
    if (typeof window === 'undefined' || document.hidden) return;
    if (!npcAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      npcAudioCtx = new AC();
    }
    if (npcAudioCtx.state === 'suspended') npcAudioCtx.resume().catch(() => {});
    const ac = npcAudioCtx;
    const t = ac.currentTime;
    const tone = (freq, dur, start = t, vol = 0.08, wave = 'triangle', endFreq = freq) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freq, start);
      if (endFreq !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + dur);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start(start);
      o.stop(start + dur + 0.02);
    };

    if (kind === 'purr') {
      tone(520, 0.14, t, 0.06, 'sine', 690);
      tone(680, 0.16, t + 0.11, 0.07, 'sine', 820);
      tone(140, 0.28, t + 0.04, 0.04, 'triangle', 120);
    } else if (kind === 'bark') {
      tone(340, 0.09, t, 0.08, 'triangle', 560);
      tone(380, 0.11, t + 0.12, 0.09, 'triangle', 640);
    } else if (kind === 'ring') {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const f = notes[Math.min(notes.length - 1, Math.max(0, step))];
      tone(f, 0.14, t, 0.1, 'triangle', f * 1.03);
      tone(f * 1.5, 0.22, t + 0.07, 0.09, 'sine');
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, i === 3 ? 0.36 : 0.14, t + i * 0.09, 0.11, 'triangle');
      });
    } else if (kind === 'card') {
      tone(440, 0.1, t, 0.07, 'sine', 660);
      tone(660, 0.15, t + 0.07, 0.08, 'triangle', 880);
      tone(990, 0.2, t + 0.14, 0.07, 'sine');
    } else if (kind === 'beat') {
      tone(step ? 880 : 320, 0.09, t, 0.09, step ? 'triangle' : 'sawtooth', step ? 1120 : 220);
    }
  } catch {}
}

// ---------- Persistent State ----------
function defaultSave() {
  return {
    met: {},
    affinity: {},
    gifts: {},
    quests: {},
    trivia: {},
    badges: {},
    cards: {},
    blindBox: {},
    deliveries: {},
    challenges: {},
    bounty: { active: false, completedCount: 0, baselineRare: 0 },
    stats: { maxAlt: 0, climbed: false, petsCount: 0, sketchesMade: 0, noodlesOrdered: 0 }
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;
    return {
      met: d.met && typeof d.met === 'object' ? d.met : {},
      affinity: d.affinity && typeof d.affinity === 'object' ? d.affinity : {},
      gifts: d.gifts && typeof d.gifts === 'object' ? d.gifts : {},
      quests: d.quests && typeof d.quests === 'object' ? d.quests : {},
      trivia: d.trivia && typeof d.trivia === 'object' ? d.trivia : {},
      badges: d.badges && typeof d.badges === 'object' ? d.badges : {},
      cards: d.cards && typeof d.cards === 'object' ? d.cards : {},
      blindBox: d.blindBox && typeof d.blindBox === 'object' ? d.blindBox : {},
      deliveries: d.deliveries && typeof d.deliveries === 'object' ? d.deliveries : {},
      challenges: d.challenges && typeof d.challenges === 'object' ? d.challenges : {},
      bounty: { ...base.bounty, ...(d.bounty && typeof d.bounty === 'object' ? d.bounty : {}) },
      stats: { ...base.stats, ...(d.stats && typeof d.stats === 'object' ? d.stats : {}) }
    };
  } catch {
    return base;
  }
}

let save = loadSave();

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {}
}

function allBadgeMeta() {
  const map = { ...EXTRA_BADGES };
  for (const n of NPC_LIST) {
    if (n.souvenirBadge) map[n.souvenirBadge.id] = n.souvenirBadge;
  }
  return map;
}

function bumpAffinity(npcId, delta = 1) {
  const cur = save.affinity[npcId] || 0;
  const next = clamp(cur + delta, 0, 3);
  if (next !== cur) {
    save.affinity[npcId] = next;
    persist();
  }
}

function awardBadge(badgeId, npc = null) {
  if (!badgeId) return false;
  if (save.badges[badgeId]) return false;
  save.badges[badgeId] = Date.now();
  persist();
  const meta = allBadgeMeta()[badgeId] || npc?.souvenirBadge;
  if (meta) {
    showToast(`获得纪念徽章「${meta.name}」`, 2600);
  }
  return true;
}

function grantReward({ coins = 0, baits = null, xp = 0 } = {}) {
  if (!coins && !baits && !xp) return;
  try {
    deps.grantFishingReward?.({ coins, baits, xp });
  } catch {}
}

function readFishingRareStats() {
  const qual = new Set(['uncommon', 'rare', 'epic', 'legendary']);
  try {
    const raw = localStorage.getItem(FISHING_SAVE_KEY);
    if (!raw) return { qualCount: 0, rareNames: [] };
    const d = JSON.parse(raw);
    const names = [];
    let count = 0;
    if (d?.dex && typeof d.dex === 'object') {
      for (const [fid, rec] of Object.entries(d.dex)) {
        const sp = FISH_BY_ID[fid];
        if (sp && qual.has(sp.rarity)) {
          count += Math.max(1, Number(rec?.count || 1));
          names.push(sp.name);
        }
      }
    }
    return { qualCount: count, rareNames: names };
  } catch {
    return { qualCount: 0, rareNames: [] };
  }
}

// ---------- Runtime State ----------
let deps = {};
let initialized = false;
let npcGroup = null;
const actors = [];
const projVec = new T.Vector3();

// 3D Floating Particles (hearts & golden sparks)
let particleGroup = null;
const particles3d = []; // { mesh, vx, vy, vz, age, maxAge, spin, baseScale }

// 3D Timed Ring Challenge state
let challengeGroup = null;
let activeChallenge = null; // { def, idx, timeLeft, elapsed, rings: [{ group, torus, disc, beam, mat, beamMat, pos, r }] }

// Dialogue UI state
let activeNpc = null;
let dialogOpen = false;
let directoryOpen = false;
let directoryTab = 'locals'; // 'locals' | 'cards' | 'records'
let directoryZone = 'all';
let currentChoices = [];
let currentBanner = '';
let quizSession = null; // { npc, title, questId, passScore, rewardCoins, rewardBadge, questions, idx, score, streak, isMusic }
let noodleOrder = null; // { step, egg, meat, sauce }
let rhythmSession = null; // { hits, tries, pos, dir, speed, rafId, lastTs, active }

// Typewriter state
let typeFull = '';
let typeShown = 0;
let typeTimer = 0;
let typeRafId = 0;
let typeLastTs = 0;

// DOM refs
let tagsRoot = null;
let dialogRoot = null;
let dirRoot = null;
let challengeHud = null;

function showToast(msg, ms = 2200) {
  try {
    deps.toast?.(msg, ms);
  } catch {}
}

function getEnvContext() {
  const phase = typeof deps.getPhase === 'function' ? deps.getPhase() : 0;
  const weather = typeof deps.getWeather === 'function' ? deps.getWeather() : 'clear';
  const season = typeof deps.getSeason === 'function' ? deps.getSeason() : 1;
  return { phase, weather, season };
}

function npcHasPendingAction(npc) {
  if (npc.miniQuest && save.quests[npc.miniQuest.id] !== 'done') return true;
  if (npc.action?.giftId && !save.gifts[npc.action.giftId]) return true;
  if (npc.souvenirBadge && !save.badges[npc.souvenirBadge.id]) return true;
  // Cross-NPC delivery recipient ready!
  if (CROSS_NPC_DELIVERIES.some(d => d.toNpc === npc.id && save.deliveries[d.id] === 'carrying')) return true;
  return false;
}

// ---------- Scoped CSS Injection (Apple Human Interface Light Frosted Aesthetic) ----------
function injectStyles() {
  if (typeof document === 'undefined' || document.getElementById('df-npc-styles')) return;
  const style = document.createElement('style');
  style.id = 'df-npc-styles';
  style.textContent = `
#df-npc-tags,
#df-npc-challenge-hud,
#df-npc-dialog,
#df-npc-dir {
  --df-canvas: #ffffff;
  --df-parchment: #f5f5f7;
  --df-pearl: #fafafc;
  --df-ink: #1d1d1f;
  --df-muted: #6e6e73;
  --df-subtle: #86868b;
  --df-border: #e0e0e0;
  --df-border-strong: #d2d2d7;
  --df-divider: #f0f0f0;
  --df-blue: #0066cc;
  --df-blue-hover: #0055b3;
  --df-blue-tint: rgba(0, 102, 204, 0.08);
  --df-blue-border: rgba(0, 102, 204, 0.22);
  --df-red: #d70015;
  --df-heart: #e3344b;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* Floating Proximity Nametag */
#df-npc-tags {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 18;
  overflow: hidden;
}
.df-npc-tag {
  position: absolute;
  left: 0;
  top: 0;
  display: none;
  align-items: center;
  gap: 6px;
  padding: 5px 11px 5px 9px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: saturate(180%) blur(14px);
  -webkit-backdrop-filter: saturate(180%) blur(14px);
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  color: var(--df-ink);
  font-size: 12px;
  line-height: 1.2;
  white-space: nowrap;
  transform: translate3d(-9999px, -9999px, 0);
  will-change: transform, opacity;
  transition: border-color 0.18s ease, background 0.18s ease;
}
.df-npc-tag.is-near {
  background: rgba(255, 255, 255, 0.96);
  border-color: rgba(0, 102, 204, 0.4);
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.12);
}
.df-npc-tag-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  flex: none;
}
.df-npc-tag-name {
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--df-ink);
}
.df-npc-tag-role {
  color: var(--df-muted);
  font-size: 11.5px;
  font-weight: 400;
}
.df-npc-tag-mark {
  display: inline-flex;
  align-items: center;
  color: var(--df-heart);
  margin-left: 1px;
}
.df-npc-tag-quest {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: var(--df-blue);
  margin-left: 2px;
}
.df-npc-tag-key {
  display: none;
  margin-left: 4px;
  padding: 2px 8px;
  border-radius: 9999px;
  background: var(--df-blue);
  color: #ffffff;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.01em;
}
.df-npc-tag.is-near .df-npc-tag-key {
  display: inline-block;
}

/* 3D Timed Ring Challenge Live HUD */
#df-npc-challenge-hud {
  position: fixed;
  top: 64px;
  left: 50%;
  transform: translateX(-50%) translateY(-10px);
  z-index: 54;
  display: none;
  align-items: center;
  gap: 12px;
  padding: 8px 12px 8px 18px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.12);
  color: var(--df-ink);
  pointer-events: auto;
}
#df-npc-challenge-hud.active {
  display: flex;
  transform: translateX(-50%) translateY(0);
}
.df-ch-title {
  font-weight: 600;
  font-size: 13.5px;
  letter-spacing: -0.015em;
  color: var(--df-ink);
}
.df-ch-stat {
  font-size: 12.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--df-blue);
  padding: 3px 10px;
  border-radius: 9999px;
  background: var(--df-blue-tint);
}
.df-ch-time {
  font-variant-numeric: tabular-nums;
  font-size: 14px;
  font-weight: 600;
  color: var(--df-ink);
  min-width: 46px;
  text-align: center;
}
.df-ch-time.urgent {
  color: var(--df-red);
}
.df-ch-dist {
  font-size: 12.5px;
  color: var(--df-muted);
}
.df-ch-quit {
  padding: 4px 12px;
  border-radius: 9999px;
  border: 1px solid var(--df-border-strong);
  background: var(--df-pearl);
  color: var(--df-ink);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.df-ch-quit:hover {
  background: var(--df-parchment);
  border-color: var(--df-subtle);
  color: var(--df-red);
}

/* Bottom Interactive Dialogue Sheet */
#df-npc-dialog {
  position: fixed;
  left: 50%;
  bottom: 20px;
  transform: translateX(-50%) translateY(16px);
  width: min(740px, calc(100vw - 24px));
  z-index: 68;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
#df-npc-dialog.open {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
  pointer-events: auto;
}
.df-vn-card {
  position: relative;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.14);
  color: var(--df-ink);
  overflow: hidden;
}
.df-vn-accent {
  display: none;
}
.df-vn-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px 12px;
  border-bottom: 1px solid var(--df-divider);
}
.df-vn-crest {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--df-ink);
  flex: none;
  background: var(--df-parchment);
  border: 1px solid var(--df-border);
}
.df-vn-meta {
  flex: 1;
  min-width: 0;
}
.df-vn-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.df-vn-name {
  font-size: 17px;
  font-weight: 600;
  color: var(--df-ink);
  letter-spacing: -0.015em;
}
.df-vn-role {
  font-size: 12px;
  font-weight: 400;
  color: var(--df-muted);
  padding: 2px 9px;
  border-radius: 9999px;
  background: var(--df-parchment);
  border: 1px solid var(--df-divider);
}
.df-vn-loc {
  font-size: 12px;
  color: var(--df-muted);
  margin-top: 2px;
}
.df-vn-photo-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 9999px;
  border: 1px solid var(--df-border-strong);
  background: var(--df-pearl);
  color: var(--df-blue);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  flex: none;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.df-vn-photo-pill:hover {
  background: var(--df-canvas);
  border-color: var(--df-blue);
}
.df-vn-hearts {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 10px;
  border-radius: 9999px;
  background: var(--df-parchment);
  border: 1px solid var(--df-divider);
  color: var(--df-heart);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  flex: none;
}
.df-vn-close {
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  border: 1px solid var(--df-border);
  background: var(--df-parchment);
  color: var(--df-muted);
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  flex: none;
}
.df-vn-close:hover {
  background: #e8e8ed;
  border-color: var(--df-border-strong);
  color: var(--df-ink);
}
.df-vn-banner {
  display: none;
  margin: 12px 20px 0;
  padding: 8px 13px;
  border-radius: 11px;
  background: rgba(0, 102, 204, 0.06);
  border: 1px solid rgba(0, 102, 204, 0.16);
  color: var(--df-blue-hover);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
}
.df-vn-banner.show {
  display: block;
}

/* Interactive Mini-Game Stage inside Dialogue Drawer */
.df-vn-stage {
  display: none;
  margin: 12px 20px 2px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--df-parchment);
  border: 1px solid var(--df-border);
  color: var(--df-ink);
}
.df-vn-stage.show {
  display: block;
}

/* Vintage Water Margin Flip Card (Museum Collector Card) */
.df-wm-wrap {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.df-wm-scene {
  width: 152px;
  height: 196px;
  perspective: 900px;
  flex: none;
}
.df-wm-card {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1);
  transform: rotateY(180deg);
}
.df-wm-card.flipped {
  transform: rotateY(0deg);
}
.df-wm-face {
  position: absolute;
  inset: 0;
  border-radius: 14px;
  backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 12px;
  box-shadow: 3px 5px 24px rgba(0, 0, 0, 0.16);
}
.df-wm-back {
  transform: rotateY(180deg);
  background: #8e2922;
  border: 2px solid #e6d5b8;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #fbf5e8;
  font-weight: 600;
  letter-spacing: 0.12em;
}
.df-wm-front {
  background: var(--df-canvas);
  border: 1px solid var(--df-border);
  border-top: 3px solid var(--wm-c, var(--df-blue));
  color: var(--df-ink);
}
.df-wm-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 10.5px;
  color: var(--df-muted);
}
.df-wm-rar {
  padding: 1px 7px;
  border-radius: 9999px;
  background: var(--df-blue-tint);
  color: var(--df-blue);
  font-weight: 600;
}
.df-wm-hero {
  text-align: center;
  margin: 4px 0;
}
.df-wm-nick {
  font-size: 11px;
  color: var(--df-muted);
  letter-spacing: 0.06em;
}
.df-wm-hname {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--df-ink);
}
.df-wm-star {
  font-size: 11px;
  color: var(--df-muted);
}
.df-wm-quote {
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--df-muted);
  border-top: 1px solid var(--df-divider);
  padding-top: 6px;
}
.df-wm-meta {
  flex: 1;
  min-width: 210px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.df-wm-new {
  display: inline-block;
  width: fit-content;
  padding: 2px 9px;
  border-radius: 9999px;
  background: var(--df-blue-tint);
  color: var(--df-blue);
  font-size: 11.5px;
  font-weight: 600;
}
.df-wm-prog {
  font-size: 12px;
  color: var(--df-muted);
}

/* Rhythm Beat Mini-Game Bar */
.df-rhy-wrap {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.df-rhy-track {
  position: relative;
  height: 30px;
  border-radius: 9999px;
  background: #e8e8ed;
  border: 1px solid var(--df-border-strong);
  overflow: hidden;
}
.df-rhy-zone {
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: 40%;
  width: 20%;
  border-radius: 9999px;
  background: rgba(0, 102, 204, 0.14);
  border: 1.5px solid var(--df-blue);
}
.df-rhy-cursor {
  position: absolute;
  top: 3px;
  bottom: 3px;
  width: 12px;
  margin-left: -6px;
  border-radius: 9999px;
  background: var(--df-blue);
}
.df-rhy-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  color: var(--df-muted);
}
.df-rhy-foot [data-rhy-score] {
  color: var(--df-ink);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* Sketch Card Preview (Signature Soft Gallery Shadow) */
.df-sketch-wrap {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.df-sketch-canvas {
  border-radius: 12px;
  border: 1px solid var(--df-border-strong);
  max-width: 100%;
  height: auto;
  box-shadow: 3px 5px 30px rgba(0, 0, 0, 0.16);
}

/* Blind Box Reveal */
@keyframes dfBoxPop {
  0% { transform: scale(0.84); opacity: 0; }
  70% { transform: scale(1.02); opacity: 1; }
  100% { transform: scale(1); }
}
.df-bb-card {
  display: flex;
  align-items: center;
  gap: 14px;
  animation: dfBoxPop 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}
.df-bb-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--df-blue);
  background: var(--df-canvas);
  border: 1px solid var(--df-border);
  flex: none;
}

.df-vn-body {
  padding: 15px 20px 13px;
  font-size: 16px;
  line-height: 1.55;
  font-weight: 400;
  color: var(--df-ink);
  min-height: 60px;
  cursor: pointer;
  user-select: none;
  white-space: pre-line;
}
.df-vn-skip {
  font-size: 12px;
  color: var(--df-subtle);
  margin-left: 6px;
}
.df-vn-choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 4px 20px 18px;
}
.df-vn-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  text-align: left;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid var(--df-border);
  background: var(--df-parchment);
  color: var(--df-ink);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.4;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  font-family: inherit;
}
.df-vn-btn:hover {
  background: var(--df-canvas);
  border-color: var(--df-blue);
}
.df-vn-btn:hover .df-vn-num {
  border-color: var(--df-blue);
  color: var(--df-blue);
}
.df-vn-btn.is-action,
.df-vn-btn.is-special {
  background: var(--df-canvas);
  border-color: var(--df-border-strong);
}
.df-vn-btn.is-action:hover,
.df-vn-btn.is-special:hover {
  background: rgba(0, 102, 204, 0.04);
  border-color: var(--df-blue);
}
.df-vn-btn.is-muted {
  background: var(--df-pearl);
  border-color: var(--df-divider);
  color: var(--df-muted);
}
.df-vn-btn.is-muted:hover {
  background: var(--df-canvas);
  border-color: var(--df-border-strong);
  color: var(--df-ink);
}
.df-vn-num {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: var(--df-canvas);
  border: 1px solid var(--df-border-strong);
  color: var(--df-muted);
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.df-vn-btn-txt {
  flex: 1;
  min-width: 0;
}
.df-vn-tag {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 9999px;
  background: var(--df-blue-tint);
  color: var(--df-blue);
  flex: none;
}

/* 「大丰见闻」 3-Tab Directory Modal (Pure White + Parchment Utility Gallery) */
#df-npc-dir {
  position: fixed;
  inset: 0;
  z-index: 76;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
#df-npc-dir.open {
  display: flex;
}
.df-dir-panel {
  width: min(980px, 100%);
  max-height: min(88vh, 820px);
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  background: var(--df-canvas);
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.18);
  color: var(--df-ink);
  overflow: hidden;
}
.df-dir-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 20px 24px 16px;
  background: var(--df-canvas);
  border-bottom: 1px solid var(--df-divider);
}
.df-dir-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--df-ink);
  letter-spacing: -0.015em;
}
.df-dir-sub {
  font-size: 13px;
  color: var(--df-muted);
  margin-top: 3px;
}
.df-dir-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.df-dir-pill {
  padding: 5px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  background: var(--df-parchment);
  border: 1px solid var(--df-border);
  color: var(--df-ink);
}
.df-dir-pill.gold {
  background: var(--df-blue-tint);
  border-color: var(--df-blue-border);
  color: var(--df-blue);
}
.df-dir-maintabs {
  display: flex;
  align-items: center;
  padding: 12px 24px;
  background: var(--df-canvas);
  border-bottom: 1px solid var(--df-divider);
}
.df-dir-seg {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 9999px;
  background: var(--df-parchment);
  border: 1px solid var(--df-border);
  max-width: 100%;
  overflow-x: auto;
}
.df-dir-mtab {
  padding: 6px 16px;
  border: none;
  border-radius: 9999px;
  background: transparent;
  color: var(--df-muted);
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  font-family: inherit;
  transition: background 0.16s ease, color 0.16s ease;
}
.df-dir-mtab:hover {
  color: var(--df-ink);
}
.df-dir-mtab.active {
  background: var(--df-canvas);
  color: var(--df-ink);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
.df-dir-mtab-count {
  margin-left: 5px;
  font-size: 12px;
  font-weight: 400;
  color: var(--df-muted);
  font-variant-numeric: tabular-nums;
}
.df-dir-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 24px;
  background: var(--df-canvas);
  border-bottom: 1px solid var(--df-divider);
}
.df-dir-tab {
  padding: 5px 14px;
  border-radius: 9999px;
  border: 1px solid var(--df-border-strong);
  background: var(--df-canvas);
  color: var(--df-ink);
  font-size: 12.5px;
  font-weight: 400;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.df-dir-tab:hover {
  border-color: var(--df-subtle);
}
.df-dir-tab.active {
  padding: 4px 13px;
  border: 2px solid var(--df-blue);
  background: var(--df-canvas);
  color: var(--df-blue);
  font-weight: 600;
}
.df-dir-scroll {
  padding: 20px 24px 24px;
  overflow-y: auto;
  flex: 1;
  background: var(--df-parchment);
}
.df-dir-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.df-dir-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px;
  border-radius: 18px;
  background: var(--df-canvas);
  border: 1px solid var(--df-border);
  transition: border-color 0.16s ease;
}
.df-dir-card:hover {
  border-color: #c7c7cc;
}
.df-dir-card.met {
  border-color: var(--df-border-strong);
}
.df-dir-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.df-dir-avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--df-ink);
  background: var(--df-parchment);
  border: 1px solid var(--df-border);
  flex: none;
}
.df-dir-avatar.is-owned {
  color: var(--df-blue);
  background: var(--df-blue-tint);
  border-color: var(--df-blue-border);
}
.df-dir-avatar.is-locked {
  color: var(--df-subtle);
  background: var(--df-parchment);
  border-color: var(--df-divider);
}
.df-dir-info {
  flex: 1;
  min-width: 0;
}
.df-dir-name {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--df-ink);
}
.df-dir-state {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 9999px;
  background: var(--df-parchment);
  color: var(--df-muted);
}
.df-dir-state.met {
  background: var(--df-blue-tint);
  color: var(--df-blue);
}
.df-dir-state.pet {
  background: var(--df-pearl);
  border: 1px solid var(--df-border-strong);
  color: var(--df-ink);
}
.df-dir-role {
  font-size: 13px;
  color: var(--df-ink);
  margin-top: 2px;
}
.df-dir-loc {
  font-size: 12px;
  color: var(--df-muted);
  margin-top: 2px;
  line-height: 1.4;
}
.df-dir-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--df-divider);
}
.df-dir-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  min-width: 0;
}
.df-dir-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 11.5px;
  background: var(--df-parchment);
  border: 1px solid var(--df-divider);
  color: var(--df-muted);
}
.df-dir-badge.owned {
  background: var(--df-blue-tint);
  border-color: var(--df-blue-border);
  color: var(--df-blue);
}
.df-dir-quest {
  font-size: 11.5px;
  padding: 3px 9px;
  border-radius: 9999px;
  background: var(--df-parchment);
  border: 1px solid var(--df-border);
  color: var(--df-muted);
}
.df-dir-quest.done {
  background: var(--df-blue-tint);
  border-color: var(--df-blue-border);
  color: var(--df-blue);
}
.df-dir-go {
  padding: 6px 15px;
  border-radius: 9999px;
  border: none;
  background: var(--df-blue);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  flex: none;
  font-family: inherit;
  transition: background 0.15s ease;
}
.df-dir-go:hover {
  background: var(--df-blue-hover);
}

/* Cards & Records Tab Grids */
.df-cards-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.df-album-card {
  border-radius: 16px;
  padding: 13px;
  min-height: 148px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: 1px solid var(--df-border);
  background: var(--df-canvas);
}
.df-album-card.owned {
  background: var(--df-canvas);
  border-color: var(--df-border-strong);
  border-top: 3px solid var(--wm-c, var(--df-blue));
}
.df-album-card.locked {
  background: var(--df-pearl);
  border: 1px dashed var(--df-border-strong);
  color: var(--df-subtle);
}
.df-sec-title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--df-ink);
  margin: 20px 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.df-sec-title:first-child {
  margin-top: 0;
}
.df-rec-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.df-badge-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

@media (max-width: 760px) {
  .df-vn-choices { grid-template-columns: 1fr; }
  .df-dir-grid { grid-template-columns: 1fr; }
  .df-cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .df-rec-grid { grid-template-columns: 1fr; }
  .df-badge-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .df-dir-top { flex-direction: column; align-items: flex-start; padding: 16px; }
  .df-dir-maintabs, .df-dir-filters { padding: 10px 16px; }
  .df-dir-scroll { padding: 16px; }
  .df-vn-head { padding: 12px 16px 10px; }
  .df-vn-body { padding: 13px 16px 11px; font-size: 15px; }
  .df-vn-choices { padding: 4px 16px 16px; }
  .df-vn-banner, .df-vn-stage { margin-left: 16px; margin-right: 16px; }
}
`;
  document.head.appendChild(style);
}

// ---------- DOM Mounting ----------
function mountUI() {
  if (typeof document === 'undefined') return;
  injectStyles();

  if (!tagsRoot) {
    tagsRoot = document.createElement('div');
    tagsRoot.id = 'df-npc-tags';
    document.body.appendChild(tagsRoot);
  }

  if (!challengeHud) {
    challengeHud = document.createElement('div');
    challengeHud.id = 'df-npc-challenge-hud';
    challengeHud.innerHTML = `
      <span class="df-ch-title" data-ch="title"></span>
      <span class="df-ch-stat" data-ch="count">0 / 0</span>
      <span class="df-ch-time" data-ch="time">0.0s</span>
      <span class="df-ch-dist" data-ch="dist"></span>
      <button type="button" class="df-ch-quit" data-ch="quit">放弃</button>
    `;
    challengeHud.querySelector('[data-ch="quit"]').onclick = () => cancelRingChallenge(true);
    document.body.appendChild(challengeHud);
  }

  if (!dialogRoot) {
    dialogRoot = document.createElement('div');
    dialogRoot.id = 'df-npc-dialog';
    dialogRoot.setAttribute('role', 'dialog');
    dialogRoot.setAttribute('aria-label', '大丰街坊对话');
    dialogRoot.innerHTML = `
      <div class="df-vn-card">
        <div class="df-vn-accent"></div>
        <div class="df-vn-head">
          <div class="df-vn-crest" data-el="crest"></div>
          <div class="df-vn-meta">
            <div class="df-vn-title-row">
              <span class="df-vn-name" data-el="name"></span>
              <span class="df-vn-role" data-el="role"></span>
            </div>
            <div class="df-vn-loc" data-el="loc"></div>
          </div>
          <button type="button" class="df-vn-photo-pill" data-act="quickPhoto" title="让TA摆好Pose和你拍合影">${iconSvg('camera', 13)}<span>合影</span></button>
          <div class="df-vn-hearts" data-el="hearts"></div>
          <button class="df-vn-close" type="button" data-act="close" title="关闭对话 (Esc)">&times;</button>
        </div>
        <div class="df-vn-banner" data-el="banner"></div>
        <div class="df-vn-stage" data-el="stage"></div>
        <div class="df-vn-body" data-el="body" title="点击加速显示全文"></div>
        <div class="df-vn-choices" data-el="choices"></div>
      </div>
    `;
    dialogRoot.querySelector('[data-act="close"]').onclick = () => closeNpcDialog();
    dialogRoot.querySelector('[data-act="quickPhoto"]').onclick = () => {
      if (activeNpc) startGroupPhoto(activeNpc);
    };
    dialogRoot.querySelector('[data-el="body"]').onclick = () => finishTypewriter();
    document.body.appendChild(dialogRoot);
  }

  if (!dirRoot) {
    dirRoot = document.createElement('div');
    dirRoot.id = 'df-npc-dir';
    dirRoot.setAttribute('role', 'dialog');
    dirRoot.setAttribute('aria-label', '大丰见闻 · 街坊图鉴');
    dirRoot.onclick = e => {
      if (e.target === dirRoot) closeNpcDirectory();
    };
    document.body.appendChild(dirRoot);
  }
}

function createTagElement(npc) {
  if (!tagsRoot) return null;
  const el = document.createElement('div');
  el.className = 'df-npc-tag';
  const promptTxt = npc.species === 'cat' ? 'E 撸猫' : npc.species === 'dog' ? 'E 摸摸' : 'E 对话';
  el.innerHTML = `
    <span class="df-npc-tag-dot" style="background:${npc.appearance.accent}"></span>
    <span class="df-npc-tag-name">${esc(npc.name)}</span>
    <span class="df-npc-tag-role">${esc(npc.role)}</span>
    <span class="df-npc-tag-mark" data-el="heart" style="display:none">${heartSvg(true, 11)}</span>
    <span class="df-npc-tag-quest" data-el="qdot" style="display:none"></span>
    <span class="df-npc-tag-key">${promptTxt}</span>
  `;
  tagsRoot.appendChild(el);
  return el;
}

function syncTagBadges(actor) {
  if (!actor.tagEl) return;
  const met = !!save.met[actor.npc.id];
  const pending = npcHasPendingAction(actor.npc);
  const hEl = actor.tagEl.querySelector('[data-el="heart"]');
  const qEl = actor.tagEl.querySelector('[data-el="qdot"]');
  if (hEl) hEl.style.display = met ? 'inline-flex' : 'none';
  if (qEl) qEl.style.display = pending ? 'inline-block' : 'none';
}

// ---------- Stylized 3D Pet Builders (校猫大橘 & 柴犬阿黄) ----------
function buildCatRig() {
  const mesh = new T.Group();
  const bodyPivot = new T.Group();
  mesh.add(bodyPivot);

  const orangeMat = new T.MeshStandardMaterial({ color: 0xeb9238, roughness: 0.72 });
  const stripeMat = new T.MeshStandardMaterial({ color: 0xb95f18, roughness: 0.78 });
  const creamMat = new T.MeshStandardMaterial({ color: 0xfff1d6, roughness: 0.75 });
  const pinkMat = new T.MeshStandardMaterial({ color: 0xf497a9, roughness: 0.65 });
  const eyeMat = new T.MeshStandardMaterial({ color: 0x161412, roughness: 0.15, metalness: 0.1 });
  const shineMat = new T.MeshBasicMaterial({ color: 0xffffff });

  // Plump loaf-like tabby body
  const torso = new T.Mesh(new T.SphereGeometry(0.24, 16, 12), orangeMat);
  torso.scale.set(0.95, 0.85, 1.38);
  torso.position.set(0, 0.25, 0);
  bodyPivot.add(torso);

  // Cream belly
  const belly = new T.Mesh(new T.SphereGeometry(0.19, 14, 10), creamMat);
  belly.scale.set(0.86, 0.66, 1.15);
  belly.position.set(0, 0.2, 0.04);
  bodyPivot.add(belly);

  // 3 tabby back stripes
  for (const sz of [-0.14, 0, 0.14]) {
    const st = new T.Mesh(new T.TorusGeometry(0.185, 0.025, 6, 14, PI), stripeMat);
    st.position.set(0, 0.27, sz);
    bodyPivot.add(st);
  }

  // Head group
  const head = new T.Group();
  head.position.set(0, 0.42, 0.28);
  bodyPivot.add(head);

  const cranium = new T.Mesh(new T.SphereGeometry(0.175, 16, 14), orangeMat);
  cranium.scale.set(1.08, 0.94, 0.96);
  head.add(cranium);

  const muzzle = new T.Mesh(new T.SphereGeometry(0.085, 12, 10), creamMat);
  muzzle.scale.set(1.2, 0.78, 0.8);
  muzzle.position.set(0, -0.04, 0.13);
  head.add(muzzle);

  const nose = new T.Mesh(new T.SphereGeometry(0.024, 8, 8), pinkMat);
  nose.position.set(0, -0.015, 0.19);
  head.add(nose);

  // Pointy ears + pink inner ears
  for (const side of [-1, 1]) {
    const ear = new T.Mesh(new T.ConeGeometry(0.065, 0.14, 4), orangeMat);
    ear.position.set(side * 0.105, 0.16, 0.01);
    ear.rotation.z = -side * 0.26;
    ear.rotation.y = side * 0.25;
    head.add(ear);

    const inner = new T.Mesh(new T.ConeGeometry(0.036, 0.09, 4), pinkMat);
    inner.position.set(side * 0.102, 0.15, 0.028);
    inner.rotation.z = -side * 0.26;
    head.add(inner);

    const eye = new T.Mesh(new T.SphereGeometry(0.028, 10, 8), eyeMat);
    eye.position.set(side * 0.072, 0.02, 0.145);
    head.add(eye);

    const dot = new T.Mesh(new T.SphereGeometry(0.009, 6, 6), shineMat);
    dot.position.set(side * 0.078, 0.03, 0.168);
    head.add(dot);
  }

  // 4 white-socked paws
  const pawCoords = [[-0.12, 0.08, 0.19], [0.12, 0.08, 0.19], [-0.13, 0.08, -0.17], [0.13, 0.08, -0.17]];
  const paws = pawCoords.map(([px, py, pz]) => {
    const leg = new T.Group();
    leg.position.set(px, py, pz);
    const upper = new T.Mesh(new T.CylinderGeometry(0.048, 0.042, 0.15, 8), orangeMat);
    upper.position.y = 0.04;
    const sock = new T.Mesh(new T.SphereGeometry(0.048, 10, 8), creamMat);
    sock.scale.set(1, 0.72, 1.18);
    sock.position.set(0, -0.035, 0.015);
    leg.add(upper, sock);
    bodyPivot.add(leg);
    return leg;
  });

  // Expressive animated tail
  const tailPivot = new T.Group();
  tailPivot.position.set(0, 0.28, -0.3);
  bodyPivot.add(tailPivot);
  const tailSeg1 = new T.Mesh(new T.CylinderGeometry(0.032, 0.04, 0.26, 8), orangeMat);
  tailSeg1.position.set(0, 0.11, -0.07);
  tailSeg1.rotation.x = -0.52;
  const tailSeg2 = new T.Mesh(new T.CylinderGeometry(0.026, 0.032, 0.18, 8), stripeMat);
  tailSeg2.position.set(0, 0.25, -0.14);
  tailSeg2.rotation.x = -0.12;
  const tailTip = new T.Mesh(new T.SphereGeometry(0.03, 8, 8), creamMat);
  tailTip.position.set(0, 0.34, -0.15);
  tailPivot.add(tailSeg1, tailSeg2, tailTip);

  const animate = (t, mode = 'idle') => {
    bodyPivot.position.set(0, 0, 0);
    bodyPivot.rotation.set(0, 0, 0);
    paws.forEach(p => { p.rotation.set(0, 0, 0); });
    head.rotation.set(Math.sin(t * 1.4) * 0.05, Math.sin(t * 0.9) * 0.14, 0);
    tailPivot.rotation.z = Math.sin(t * 2.6) * 0.36;
    tailPivot.rotation.x = Math.sin(t * 1.8) * 0.1;

    if (mode === 'pet') {
      bodyPivot.position.y = Math.abs(Math.sin(t * 8.5)) * 0.12;
      head.rotation.x = -0.18 + Math.sin(t * 9) * 0.12;
      tailPivot.rotation.z = Math.sin(t * 10) * 0.65;
    } else if (mode === 'feed') {
      // Adorable belly roll waving white paws!
      bodyPivot.position.y = 0.24 + Math.abs(Math.sin(t * 5.2)) * 0.05;
      bodyPivot.rotation.z = Math.PI * 0.85 + Math.sin(t * 6.5) * 0.22;
      paws[0].rotation.x = Math.sin(t * 12) * 0.6;
      paws[1].rotation.x = -Math.sin(t * 12) * 0.6;
      tailPivot.rotation.z = Math.sin(t * 9) * 0.55;
    } else if (mode === 'pose') {
      // Cute sitting-up lucky cat waving paw!
      bodyPivot.rotation.x = -0.35;
      bodyPivot.position.y = 0.06;
      paws[1].rotation.x = -1.25 + Math.sin(t * 6.5) * 0.3;
      head.rotation.set(0.22, 0, Math.sin(t * 2.2) * 0.1);
      tailPivot.rotation.z = Math.sin(t * 5.2) * 0.45;
    } else {
      const breath = 1 + Math.sin(t * 2.2) * 0.03;
      torso.scale.set(0.95 * breath, 0.85 * breath, 1.38);
    }
  };

  return { mesh, isAnimal: true, animate };
}

function buildShibaRig() {
  const mesh = new T.Group();
  const bodyPivot = new T.Group();
  mesh.add(bodyPivot);

  const tanMat = new T.MeshStandardMaterial({ color: 0xd9873d, roughness: 0.72 });
  const creamMat = new T.MeshStandardMaterial({ color: 0xfbf1dc, roughness: 0.76 });
  const noseMat = new T.MeshStandardMaterial({ color: 0x1e1918, roughness: 0.25 });
  const collarMat = new T.MeshStandardMaterial({ color: 0xd93c3c, roughness: 0.5 });
  const bellMat = new T.MeshStandardMaterial({ color: 0xf7c948, roughness: 0.25, metalness: 0.65 });
  const shineMat = new T.MeshBasicMaterial({ color: 0xffffff });

  const torso = new T.Mesh(new T.BoxGeometry(0.32, 0.28, 0.56), tanMat);
  torso.position.set(0, 0.38, 0);
  bodyPivot.add(torso);

  const chest = new T.Mesh(new T.SphereGeometry(0.17, 12, 10), creamMat);
  chest.scale.set(0.95, 0.95, 0.85);
  chest.position.set(0, 0.36, 0.23);
  bodyPivot.add(chest);

  // Red collar + gold bell
  const collar = new T.Mesh(new T.TorusGeometry(0.135, 0.025, 8, 16), collarMat);
  collar.rotation.x = PI * 0.42;
  collar.position.set(0, 0.48, 0.24);
  bodyPivot.add(collar);
  const bell = new T.Mesh(new T.SphereGeometry(0.034, 10, 8), bellMat);
  bell.position.set(0, 0.41, 0.36);
  bodyPivot.add(bell);

  // Head
  const head = new T.Group();
  head.position.set(0, 0.59, 0.31);
  bodyPivot.add(head);

  const skull = new T.Mesh(new T.SphereGeometry(0.17, 14, 12), tanMat);
  skull.scale.set(1.05, 0.94, 0.96);
  head.add(skull);

  const cheeks = new T.Mesh(new T.SphereGeometry(0.12, 12, 10), creamMat);
  cheeks.scale.set(1.32, 0.65, 0.85);
  cheeks.position.set(0, -0.045, 0.08);
  head.add(cheeks);

  const snout = new T.Mesh(new T.BoxGeometry(0.11, 0.085, 0.14), creamMat);
  snout.position.set(0, -0.035, 0.175);
  head.add(snout);

  const nose = new T.Mesh(new T.SphereGeometry(0.028, 8, 8), noseMat);
  nose.position.set(0, -0.005, 0.245);
  head.add(nose);

  for (const side of [-1, 1]) {
    const ear = new T.Mesh(new T.ConeGeometry(0.058, 0.14, 4), tanMat);
    ear.position.set(side * 0.105, 0.16, 0.0);
    ear.rotation.z = -side * 0.18;
    head.add(ear);

    const eye = new T.Mesh(new T.SphereGeometry(0.024, 8, 8), noseMat);
    eye.position.set(side * 0.072, 0.03, 0.145);
    head.add(eye);

    const dot = new T.Mesh(new T.SphereGeometry(0.008, 6, 6), shineMat);
    dot.position.set(side * 0.077, 0.038, 0.165);
    head.add(dot);

    // Classic Shiba cream eyebrow dots (豆眉!)
    const brow = new T.Mesh(new T.SphereGeometry(0.02, 8, 6), creamMat);
    brow.position.set(side * 0.06, 0.082, 0.135);
    head.add(brow);
  }

  // 4 sturdy Shiba legs
  const legPos = [[-0.11, 0.14, 0.2], [0.11, 0.14, 0.2], [-0.11, 0.14, -0.2], [0.11, 0.14, -0.2]];
  const legs = legPos.map(([lx, ly, lz]) => {
    const g = new T.Group();
    g.position.set(lx, ly, lz);
    const col = new T.Mesh(new T.CylinderGeometry(0.044, 0.038, 0.24, 8), tanMat);
    const paw = new T.Mesh(new T.SphereGeometry(0.046, 8, 8), creamMat);
    paw.scale.set(1, 0.72, 1.2);
    paw.position.set(0, -0.11, 0.015);
    g.add(col, paw);
    bodyPivot.add(g);
    return g;
  });

  // Signature curled Shiba tail!
  const tailPivot = new T.Group();
  tailPivot.position.set(0, 0.49, -0.28);
  bodyPivot.add(tailPivot);
  const curl = new T.Mesh(new T.TorusGeometry(0.11, 0.042, 8, 14, PI * 1.45), tanMat);
  curl.position.set(0, 0.11, -0.02);
  curl.rotation.y = PI * 0.5;
  curl.rotation.z = -0.35;
  tailPivot.add(curl);

  const animate = (t, mode = 'idle') => {
    bodyPivot.position.set(0, 0, 0);
    bodyPivot.rotation.set(0, 0, 0);
    legs.forEach(l => { l.rotation.set(0, 0, 0); });
    head.rotation.set(Math.sin(t * 2) * 0.04, Math.sin(t * 1.1) * 0.15, Math.sin(t * 0.7) * 0.06);
    tailPivot.rotation.z = Math.sin(t * 6.2) * 0.34;

    if (mode === 'pet') {
      bodyPivot.position.y = Math.abs(Math.sin(t * 9.5)) * 0.14;
      tailPivot.rotation.z = Math.sin(t * 14) * 0.62;
      head.rotation.z = Math.sin(t * 7) * 0.18;
    } else if (mode === 'spin' || mode === 'feed') {
      // Excited happy circle spin & playful jump!
      bodyPivot.rotation.y = (t * 6.8) % TAU;
      bodyPivot.position.y = Math.abs(Math.sin(t * 9.0)) * 0.24;
      tailPivot.rotation.z = Math.sin(t * 15) * 0.7;
      legs[0].rotation.x = Math.sin(t * 14) * 0.45;
      legs[1].rotation.x = -Math.sin(t * 14) * 0.45;
    } else if (mode === 'pose') {
      bodyPivot.rotation.x = -0.28;
      bodyPivot.position.y = 0.04;
      head.rotation.set(0.18, 0, 0.14);
      tailPivot.rotation.z = Math.sin(t * 9.5) * 0.52;
    }
  };

  return { mesh, isAnimal: true, animate };
}

// ---------- 3D Floating Heart & Gold Particle System ----------
let heartGeo3d = null;
let sparkGeo3d = null;
const heartMats3d = [];
const sparkMat3d = null;

function ensureParticleGeos() {
  if (!heartGeo3d) {
    const s = new T.Shape();
    s.moveTo(0, -0.14);
    s.bezierCurveTo(0.18, -0.02, 0.22, 0.16, 0.08, 0.18);
    s.bezierCurveTo(0.02, 0.19, 0, 0.13, 0, 0.1);
    s.bezierCurveTo(0, 0.13, -0.02, 0.19, -0.08, 0.18);
    s.bezierCurveTo(-0.22, 0.16, -0.18, -0.02, 0, -0.14);
    heartGeo3d = new T.ShapeGeometry(s, 8);
    sparkGeo3d = new T.OctahedronGeometry(0.18, 0);
  }
}

function spawn3DParticles(x, y, z, kind = 'hearts', count = 14) {
  if (!particleGroup) return;
  ensureParticleGeos();
  const colors = kind === 'hearts'
    ? [0xff6b8b, 0xff94b2, 0xffd166, 0xff5478]
    : [0xffd166, 0xfff3b0, 0x7ef2e2, 0xffa63b];

  for (let i = 0; i < count; i++) {
    const mat = new T.MeshBasicMaterial({
      color: colors[i % colors.length],
      transparent: true,
      opacity: 0.96,
      side: T.DoubleSide,
      depthWrite: false
    });
    const mesh = new T.Mesh(kind === 'hearts' ? heartGeo3d : sparkGeo3d, mat);
    const a = (i / count) * TAU + Math.random() * 0.5;
    const rad = kind === 'hearts' ? (0.18 + Math.random() * 0.45) : (0.5 + Math.random() * 1.4);
    mesh.position.set(x + Math.cos(a) * rad, y + Math.random() * 0.4, z + Math.sin(a) * rad);
    const sc = kind === 'hearts' ? (0.65 + Math.random() * 0.55) : (0.7 + Math.random() * 0.85);
    mesh.scale.setScalar(sc);
    particleGroup.add(mesh);

    particles3d.push({
      mesh,
      mat,
      vx: Math.cos(a) * (kind === 'hearts' ? 0.35 : 3.2),
      vy: kind === 'hearts' ? (0.95 + Math.random() * 0.75) : (1.6 + Math.random() * 2.4),
      vz: Math.sin(a) * (kind === 'hearts' ? 0.35 : 3.2),
      age: 0,
      maxAge: kind === 'hearts' ? (1.45 + Math.random() * 0.55) : (0.9 + Math.random() * 0.4),
      spin: (Math.random() - 0.5) * 4.5,
      baseScale: sc
    });
  }
}

function step3DParticles(dt) {
  for (let i = particles3d.length - 1; i >= 0; i--) {
    const pt = particles3d[i];
    pt.age += dt;
    if (pt.age >= pt.maxAge) {
      particleGroup?.remove(pt.mesh);
      pt.mat.dispose();
      particles3d.splice(i, 1);
      continue;
    }
    const f = pt.age / pt.maxAge;
    pt.mesh.position.x += pt.vx * dt;
    pt.mesh.position.y += pt.vy * dt;
    pt.mesh.position.z += pt.vz * dt;
    pt.vy *= 0.985;
    pt.mesh.rotation.y += pt.spin * dt;
    pt.mat.opacity = Math.max(0, (1 - f) * 0.95);
    const sc = pt.baseScale * (1 + f * 0.35);
    pt.mesh.scale.setScalar(sc);
  }
}

// ---------- 3D Timed Ring / Pillar Challenge Engine ----------
function clearChallengeMeshes() {
  if (!challengeGroup) return;
  while (challengeGroup.children.length > 0) {
    const ch = challengeGroup.children[0];
    challengeGroup.remove(ch);
    ch.traverse?.(obj => {
      if (obj.geometry) obj.geometry.dispose?.();
      if (obj.material) obj.material.dispose?.();
    });
  }
}

function startRingChallenge(challengeId) {
  const def = RING_CHALLENGES[challengeId];
  if (!def || !challengeGroup) return false;

  cancelRingChallenge(false);
  closeNpcDialog();

  if (def.autoJetpack) {
    try { deps.changeRide?.(5); } catch {}
  }

  const rings = def.rings.map((rSpec, idx) => {
    const g = new T.Group();
    const gh = groundHeight(rSpec.x, rSpec.z, 0);
    const baseY = terrainY(rSpec.x, rSpec.z) + (Number.isFinite(gh) ? gh : 0);
    const wy = def.pillar ? (baseY + 2.2) : (baseY + rSpec.y);
    g.position.set(rSpec.x, wy, rSpec.z);

    const isCurrent = idx === 0;
    const mat = new T.MeshBasicMaterial({
      color: isCurrent ? 0xffd166 : 0x64dfdf,
      transparent: true,
      opacity: isCurrent ? 0.95 : 0.42
    });
    const torus = new T.Mesh(new T.TorusGeometry(def.pillar ? 2.1 : 3.2, def.pillar ? 0.16 : 0.24, 12, 32), mat);
    if (def.pillar) torus.rotation.x = PI * 0.5;
    g.add(torus);

    const discMat = new T.MeshBasicMaterial({
      color: isCurrent ? 0xffe89c : 0x7ef2e2,
      transparent: true,
      opacity: isCurrent ? 0.2 : 0.06,
      side: T.DoubleSide,
      depthWrite: false
    });
    const disc = new T.Mesh(new T.CircleGeometry(def.pillar ? 1.95 : 3.0, 24), discMat);
    if (def.pillar) disc.rotation.x = PI * 0.5;
    g.add(disc);

    let beam = null;
    let beamMat = null;
    if (def.pillar) {
      beamMat = new T.MeshBasicMaterial({
        color: isCurrent ? 0xffd166 : 0x64dfdf,
        transparent: true,
        opacity: isCurrent ? 0.26 : 0.08,
        side: T.DoubleSide,
        depthWrite: false
      });
      beam = new T.Mesh(new T.CylinderGeometry(1.4, 1.8, 18, 16, 1, true), beamMat);
      beam.position.y = 7.0;
      g.add(beam);
    }

    challengeGroup.add(g);
    return { group: g, torus, disc, discMat, beam, beamMat, mat, spec: rSpec, worldY: wy, hit: false };
  });

  activeChallenge = {
    def,
    idx: 0,
    timeLeft: def.timeLimit,
    elapsed: 0,
    rings
  };

  if (challengeHud) {
    challengeHud.querySelector('[data-ch="title"]').textContent = def.title;
    challengeHud.classList.add('active');
  }
  playNpcSfx('ring', 0);
  showToast(def.startToast, 3400);
  return true;
}

function cancelRingChallenge(notify = false) {
  if (!activeChallenge) return;
  const title = activeChallenge.def.title;
  activeChallenge = null;
  clearChallengeMeshes();
  if (challengeHud) challengeHud.classList.remove('active');
  if (notify) showToast(`已放弃「${title}」`, 1800);
}

function stepRingChallenge(dt, p, nowSec) {
  if (!activeChallenge || !p) return;
  const ch = activeChallenge;
  ch.timeLeft -= dt;
  ch.elapsed += dt;

  if (ch.timeLeft <= 0) {
    const title = ch.def.title;
    cancelRingChallenge(false);
    showToast(`时间到！「${title}」差一点点，回去找教练再战一次！`, 3200);
    return;
  }

  const target = ch.rings[ch.idx];
  const playerWorldY = terrainY(p.x, p.z) + (p.h || 0) + 1.1;

  for (let i = 0; i < ch.rings.length; i++) {
    const r = ch.rings[i];
    if (r.hit) {
      r.group.visible = false;
      continue;
    }
    r.group.visible = true;
    const isCur = i === ch.idx;
    if (ch.def.pillar) {
      r.torus.rotation.z = nowSec * (isCur ? 2.4 : 1.0);
      r.torus.position.y = Math.sin(nowSec * 3.5 + i) * 0.35;
    } else {
      r.torus.rotation.y = nowSec * (isCur ? 1.8 : 0.7);
      r.disc.rotation.y = r.torus.rotation.y;
    }
    const pulse = isCur ? (1 + 0.08 * Math.sin(nowSec * 6.5)) : 0.88;
    r.group.scale.setScalar(pulse);
  }

  // Distance check to active checkpoint
  const dx = target.spec.x - p.x;
  const dz = target.spec.z - p.z;
  const distXZ = Math.hypot(dx, dz);
  const dy = Math.abs(target.worldY - playerWorldY);
  const hit = ch.def.pillar ? (distXZ <= target.spec.r && dy <= 5.5) : (Math.hypot(distXZ, dy) <= target.spec.r);

  if (hit) {
    target.hit = true;
    target.group.visible = false;
    spawn3DParticles(target.spec.x, target.worldY, target.spec.z, 'gold', 20);
    playNpcSfx('ring', ch.idx + 1);
    ch.idx++;

    if (ch.idx >= ch.rings.length) {
      // VICTORY!
      const usedSec = +ch.elapsed.toFixed(1);
      const def = ch.def;
      const npc = NPC_BY_ID[def.npcId];
      const prev = save.challenges[def.id];
      const isNewBest = !prev || usedSec < prev.bestTime;
      save.challenges[def.id] = {
        bestTime: isNewBest ? usedSec : prev.bestTime,
        count: (prev?.count || 0) + 1
      };
      persist();

      playNpcSfx('win');
      awardBadge(def.rewardBadge, npc);
      grantReward({ coins: def.rewardCoins, xp: 40 });
      if (npc) {
        bumpAffinity(npc.id, 1);
        triggerNpcCheer(npc.id);
        if (npc.miniQuest) completeQuest(npc.miniQuest.id, npc, true);
      }
      cancelRingChallenge(false);
      showToast(`挑战通关！「${def.title}」用时 ${usedSec}s · 奖 ${def.rewardCoins} 渔币！`, 4000);
      return;
    } else {
      // Promote next ring to bright gold!
      const nxt = ch.rings[ch.idx];
      nxt.mat.color.setHex(0xffd166);
      nxt.mat.opacity = 0.96;
      nxt.discMat.color.setHex(0xffe89c);
      nxt.discMat.opacity = 0.22;
      if (nxt.beamMat) {
        nxt.beamMat.color.setHex(0xffd166);
        nxt.beamMat.opacity = 0.28;
      }
      showToast(`穿过第 ${ch.idx}/${ch.rings.length} 环 · 下一目标：${nxt.spec.label}`, 1600);
    }
  }

  // Update sleek live HUD
  if (challengeHud) {
    const curTarget = ch.rings[ch.idx];
    const rdx = curTarget.spec.x - p.x;
    const rdz = curTarget.spec.z - p.z;
    const dM = Math.round(Math.hypot(rdx, rdz));
    const tEl = challengeHud.querySelector('[data-ch="time"]');
    challengeHud.querySelector('[data-ch="count"]').textContent = `${ch.idx} / ${ch.rings.length}`;
    tEl.textContent = `${Math.max(0, ch.timeLeft).toFixed(1)}s`;
    tEl.classList.toggle('urgent', ch.timeLeft <= 8);
    const altHint = !ch.def.pillar ? ` · 高 ${Math.round(curTarget.spec.y)}m` : '';
    challengeHud.querySelector('[data-ch="dist"]').textContent = `${curTarget.spec.label} (${dM}m${altHint})`;
  }
}

// ---------- 3D Actor Rig Creation (Lazy on Proximity) ----------
let sharedShadowGeo = null;
let sharedShadowMat = null;
let sharedRingGeo = null;

function ensureActorMesh(actor) {
  if (actor.root || !npcGroup) return;
  const { npc } = actor;
  const app = npc.appearance;

  if (!sharedShadowGeo) {
    sharedShadowGeo = new T.CircleGeometry(0.46, 18);
    sharedShadowGeo.rotateX(-PI * 0.5);
    sharedShadowMat = new T.MeshBasicMaterial({
      color: 0x061015,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    sharedRingGeo = new T.RingGeometry(0.56, 0.68, 28);
    sharedRingGeo.rotateX(-PI * 0.5);
  }

  const root = new T.Group();
  root.name = `npc:${npc.id}`;

  let rig;
  if (npc.species === 'cat') {
    rig = buildCatRig();
    root.add(rig.mesh);
  } else if (npc.species === 'dog') {
    rig = buildShibaRig();
    root.add(rig.mesh);
  } else {
    rig = person(!!app.female, false, [app.top, app.pants]);
    rig.dress([app.top, app.pants], app.faceSlot ?? 0);
    const s = app.scale || 1;
    rig.mesh.scale.set(s, s, s);
    rig.mesh.castShadow = false;
    rig.mesh.receiveShadow = true;
    rig.mesh.frustumCulled = false;
    root.add(rig.mesh);
    rig.studioPose(app.idlePose || 'neutral', actor.seed, 0, 0);
  }

  const shadow = new T.Mesh(sharedShadowGeo, sharedShadowMat);
  shadow.position.y = 0.024;
  if (npc.species) shadow.scale.setScalar(0.8);
  root.add(shadow);

  const ringMat = new T.MeshBasicMaterial({
    color: new T.Color(app.accent || '#4dd4c6'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: T.DoubleSide
  });
  const ring = new T.Mesh(sharedRingGeo, ringMat);
  ring.position.y = 0.032;
  ring.visible = false;
  root.add(ring);

  const gh = groundHeight(npc.x, npc.z, 0);
  const baseH = Math.max(Number.isFinite(gh) ? gh : 0, npc.minGroundY || 0);
  actor.worldY = terrainY(npc.x, npc.z) + baseH;
  root.position.set(npc.x, actor.worldY, npc.z);
  rig.mesh.rotation.y = actor.rotY;

  npcGroup.add(root);
  actor.root = root;
  actor.rig = rig;
  actor.ring = ring;
  actor.ringMat = ringMat;
}

// ---------- Typewriter Controller ----------
function stopTypewriter() {
  if (typeRafId) {
    cancelAnimationFrame(typeRafId);
    typeRafId = 0;
  }
}

function renderTypewriterText() {
  if (!dialogRoot) return;
  const bodyEl = dialogRoot.querySelector('[data-el="body"]');
  if (!bodyEl) return;
  const partial = typeFull.slice(0, typeShown);
  const done = typeShown >= typeFull.length;
  bodyEl.innerHTML = esc(partial) + (done ? '' : '<span class="df-vn-skip">...</span>');
}

function startTypewriter(text) {
  stopTypewriter();
  typeFull = String(text || '');
  typeShown = 0;
  typeTimer = 0;
  typeLastTs = performance.now();
  renderTypewriterText();

  const step = ts => {
    if (!dialogOpen) {
      typeRafId = 0;
      return;
    }
    const dt = Math.min(0.08, Math.max(0, (ts - typeLastTs) / 1000));
    typeLastTs = ts;
    typeTimer += dt * 48;
    const nextCount = Math.min(typeFull.length, Math.max(1, Math.floor(typeTimer)));
    if (nextCount !== typeShown) {
      typeShown = nextCount;
      renderTypewriterText();
    }
    if (typeShown < typeFull.length) {
      typeRafId = requestAnimationFrame(step);
    } else {
      typeRafId = 0;
    }
  };
  typeRafId = requestAnimationFrame(step);
}

function finishTypewriter() {
  if (typeShown >= typeFull.length) return false;
  stopTypewriter();
  typeShown = typeFull.length;
  renderTypewriterText();
  return true;
}

// ---------- Stage Helper (Interactive Mini-Game Container inside Dialogue) ----------
function stopRhythmLoop() {
  if (rhythmSession?.rafId) {
    cancelAnimationFrame(rhythmSession.rafId);
    rhythmSession.rafId = 0;
  }
  rhythmSession = null;
}

function setStageHtml(html = '') {
  if (!dialogRoot) return;
  const st = dialogRoot.querySelector('[data-el="stage"]');
  if (!st) return;
  if (html) {
    st.innerHTML = html;
    st.classList.add('show');
  } else {
    st.innerHTML = '';
    st.classList.remove('show');
  }
}

// ---------- Dialogue Rendering & Actions ----------
function renderDialogHeader(npc) {
  if (!dialogRoot || !npc) return;
  const card = dialogRoot.querySelector('.df-vn-card');
  if (card) card.style.setProperty('--npc-accent', npc.appearance.accent || '#4dd4c6');

  const crestEl = dialogRoot.querySelector('[data-el="crest"]');
  if (crestEl) crestEl.innerHTML = iconSvg(npc.appearance.icon, 20);

  const nameEl = dialogRoot.querySelector('[data-el="name"]');
  if (nameEl) nameEl.textContent = npc.name;

  const roleEl = dialogRoot.querySelector('[data-el="role"]');
  if (roleEl) roleEl.textContent = npc.role;

  const locEl = dialogRoot.querySelector('[data-el="loc"]');
  if (locEl) locEl.textContent = `${npc.zoneLabel} · ${npc.locationName}`;

  const photoBtn = dialogRoot.querySelector('[data-act="quickPhoto"]');
  if (photoBtn) photoBtn.style.display = npc.canGroupPhoto === false ? 'none' : 'inline-flex';

  const aff = save.affinity[npc.id] || 1;
  const heartsEl = dialogRoot.querySelector('[data-el="hearts"]');
  if (heartsEl) {
    let h = '';
    for (let i = 1; i <= 3; i++) h += heartSvg(i <= aff, 12);
    heartsEl.innerHTML = `${h}<span style="margin-left:3px">${aff}/3</span>`;
  }
}

function setDialogBanner(text) {
  currentBanner = text || '';
  if (!dialogRoot) return;
  const bEl = dialogRoot.querySelector('[data-el="banner"]');
  if (!bEl) return;
  if (currentBanner) {
    bEl.textContent = currentBanner;
    bEl.classList.add('show');
  } else {
    bEl.textContent = '';
    bEl.classList.remove('show');
  }
}

function renderChoices(choices) {
  currentChoices = choices;
  if (!dialogRoot) return;
  const el = dialogRoot.querySelector('[data-el="choices"]');
  if (!el) return;
  el.innerHTML = '';
  choices.forEach((c, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'df-vn-btn' + (
      c.variant === 'action' ? ' is-action'
        : c.variant === 'special' ? ' is-special'
          : c.variant === 'muted' ? ' is-muted' : ''
    );
    btn.innerHTML = `
      <span class="df-vn-num">${i + 1}</span>
      <span class="df-vn-btn-txt">${esc(c.label)}</span>
      ${c.tag ? `<span class="df-vn-tag">${esc(c.tag)}</span>` : ''}
    `;
    btn.onclick = () => {
      if (typeShown < typeFull.length && !c.skipNoFinish) {
        finishTypewriter();
      }
      c.onSelect?.();
    };
    el.appendChild(btn);
  });
}

function triggerNpcCheer(npcId, duration = 2.6, petAnim = null) {
  const actor = actors.find(a => a.npc.id === npcId);
  if (!actor) return;
  actor.celebrateTimer = duration;
  if (petAnim) {
    actor.petAnimMode = petAnim;
    actor.petAnimTimer = duration;
  }
}

function startGroupPhoto(npc, extraAction = null) {
  if (extraAction?.completeQuest) completeQuest(extraAction.completeQuest, npc);
  if (extraAction?.giftId && !save.gifts[extraAction.giftId]) {
    save.gifts[extraAction.giftId] = true;
    persist();
    if (extraAction.badgeId) awardBadge(extraAction.badgeId, npc);
    if (extraAction.coins) grantReward({ coins: extraAction.coins });
  } else if (extraAction?.badgeId) {
    awardBadge(extraAction.badgeId, npc);
  }
  const actor = actors.find(a => a.npc.id === npc.id);
  if (actor) {
    actor.photoPoseTimer = 25;
    actor.photoPose = npc.photoPose || (npc.species ? 'pose' : 'peace');
    const p = deps.p;
    if (p) actor.rotY = Math.atan2(p.x - npc.x, p.z - npc.z);
  }
  bumpAffinity(npc.id, 1);
  closeNpcDialog();
  showToast(`${npc.name} 已摆好合影 Pose（定格 25 秒），快按快门拍小红书大片！`, 3000);
  setTimeout(() => {
    try { deps.openPhotoMode?.(extraAction?.mode || 'group'); } catch {}
  }, 60);
}

function completeQuest(questId, npc, silent = false) {
  if (!questId || save.quests[questId] === 'done') return false;
  save.quests[questId] = 'done';
  persist();
  const q = npc?.miniQuest;
  if (q?.rewardBadge) awardBadge(q.rewardBadge, npc);
  if (q?.rewardCoins) grantReward({ coins: q.rewardCoins, xp: 30 });
  if (npc) {
    bumpAffinity(npc.id, 1);
    triggerNpcCheer(npc.id);
    const actor = actors.find(a => a.npc.id === npc.id);
    if (actor) syncTagBadges(actor);
  }
  if (!silent && q) {
    showToast(`支线完成「${q.title}」 · 获 ${q.rewardCoins || 0} 渔币！`, 3200);
  }
  return true;
}

// ---------- Mini-Game 1: Vintage Water Margin 12-Card Flip Gacha (张阿姨) ----------
function runWaterMarginDraw(npc) {
  playNpcSfx('card');
  awardBadge('badge_snack_memory', npc);

  // Favor uncollected cards 72% of the time so collecting all 12 feels super rewarding!
  const unowned = WATER_MARGIN_CARDS.filter(c => !save.cards[c.id]);
  const pool = (unowned.length && Math.random() < 0.72) ? unowned : WATER_MARGIN_CARDS;
  const card = pool[Math.floor(Math.random() * pool.length)];

  const isNew = !save.cards[card.id];
  save.cards[card.id] = (save.cards[card.id] || 0) + 1;
  persist();

  const ownedCount = WATER_MARGIN_CARDS.filter(c => save.cards[c.id]).length;
  if (isNew) {
    grantReward({ coins: 25, xp: 10 });
  } else {
    grantReward({ coins: 15 });
  }

  let collectorNote = '';
  if (ownedCount >= WATER_MARGIN_CARDS.length && !save.badges.badge_wm_collector) {
    awardBadge('badge_wm_collector', npc);
    grantReward({ coins: 260, xp: 60 });
    playNpcSfx('win');
    collectorNote = ' 全套 12 张集齐！解锁「梁山集卡大满贯」+ 260 渔币！';
  }

  bumpAffinity(npc.id, 1);
  triggerNpcCheer(npc.id);

  setDialogBanner(`水浒英雄卡盲盒 · 已集齐 ${ownedCount} / ${WATER_MARGIN_CARDS.length} 张${collectorNote}`);
  setStageHtml(`
    <div class="df-wm-wrap">
      <div class="df-wm-scene">
        <div class="df-wm-card" data-wm-card="1">
          <div class="df-wm-face df-wm-back">
            <div style="font-size:11px;opacity:.8">大丰 · 施耐庵故里</div>
            <div style="font-size:18px;margin:8px 0">水浒英雄卡</div>
            <div style="font-size:10px;opacity:.7">小卖部典藏版</div>
          </div>
          <div class="df-wm-face df-wm-front" style="--wm-c:${card.color};--wm-a:${card.accent}">
            <div class="df-wm-top"><span>NO.${card.no} · ${esc(card.star)}</span><span class="df-wm-rar">${esc(card.rarity)}</span></div>
            <div class="df-wm-hero">
              <div class="df-wm-nick">${esc(card.nickname)}</div>
              <div class="df-wm-hname">${esc(card.name)}</div>
              <div class="df-wm-star">兵器：${esc(card.weapon)}</div>
            </div>
            <div class="df-wm-quote">「${esc(card.quote)}」</div>
          </div>
        </div>
      </div>
      <div class="df-wm-meta">
        <span class="df-wm-new">${isNew ? '新收录 · +25 渔币' : `已拥有 x${save.cards[card.id]} · 回收 +15 渔币`}</span>
        <div style="font-size:15px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em">${esc(card.nickname)} · ${esc(card.name)}（${esc(card.star)}）</div>
        <div style="font-size:13px;color:#6e6e73;line-height:1.5">${esc(card.desc)}</div>
        <div class="df-wm-prog">图鉴进度：${ownedCount} / ${WATER_MARGIN_CARDS.length} 张（集齐 12 张解锁大满贯徽章）</div>
      </div>
    </div>
  `);
  requestAnimationFrame(() => {
    setTimeout(() => {
      dialogRoot?.querySelector('[data-wm-card]')?.classList.add('flipped');
    }, 60);
  });

  startTypewriter(isNew
    ? `哇塞手气绝了！拆出一张崭新的【${card.rarity} · ${card.nickname}${card.name}】！快收进你的「水浒集卡册」吧！`
    : `哈哈又抽到老熟人【${card.nickname}${card.name}】啦！重复卡阿姨直接按 15 渔币回收，要不要趁手热再来一包？`);

  renderChoices([
    {
      label: '手气正旺！再拆一包水浒英雄卡',
      tag: `${ownedCount}/12`,
      variant: 'action',
      onSelect: () => runWaterMarginDraw(npc)
    },
    {
      label: '打开「水浒集卡册」欣赏全套图鉴',
      tag: '图鉴',
      variant: 'normal',
      onSelect: () => {
        closeNpcDialog();
        directoryTab = 'cards';
        openNpcDirectory();
      }
    },
    {
      label: '返回小卖部聊别的',
      variant: 'normal',
      onSelect: () => showMainMenu(npc)
    },
    {
      label: '收起对话',
      tag: 'Esc',
      variant: 'muted',
      onSelect: () => closeNpcDialog()
    }
  ]);
}

function runSnackEasterEgg(npc) {
  const snacks = [
    { name: '5 毛钱烤肉味干脆面', line: '先隔着袋子啪啪捏碎，再撒半包调料粉狂摇十秒——最后一口倒进嘴里的面渣才是灵魂！(+20 渔币)' },
    { name: '冻得梆硬的 5 毛绿豆冰袋', line: '咬开一个小小口嘶溜嘶溜吸着走回家，夏天下午四点的大丰风都变成甜的了！(+20 渔币)' },
    { name: '五毛一包校门口辣条', line: '油润微甜带点孜然香，课间一拆封方圆三排同桌瞬间围过来喊「分我一根」！(+20 渔币)' },
    { name: '跳跳糖配橘子味汽水', line: '噼里啪啦在舌尖放烟花！张阿姨笑眯眯说：这批货还是当年丰中毕业学长最爱买的牌子！(+20 渔币)' }
  ];
  const pick = snacks[Math.floor(Math.random() * snacks.length)];
  awardBadge('badge_snack_memory', npc);
  grantReward({ coins: 20 });
  playNpcSfx('card');
  setStageHtml('');
  setDialogBanner(`怀旧彩蛋 · 获得「${pick.name}」`);
  startTypewriter(pick.line);
  renderChoices([
    { label: '再来拆一包水浒英雄卡！', tag: '抽卡', variant: 'action', onSelect: () => runWaterMarginDraw(npc) },
    { label: '再买一份不一样的怀旧零食', variant: 'normal', onSelect: () => runSnackEasterEgg(npc) },
    { label: '返回话题', variant: 'normal', onSelect: () => showMainMenu(npc) },
    { label: '收起对话', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
  ]);
}

function runFortuneSlip(npc) {
  const slips = [
    { rank: '上上大吉 · 锦鲤护体', msg: '今日宜去二卯酉河或大丰港甩竿垂钓，传说鱼王和隐藏盲盒正悄悄向你招手！' },
    { rank: '青春满格 · 丰中好运签', msg: '宜去明德湖畔摸一摸胖橘「大橘」圆脑门，遇事顺心、拍片全出神图！' },
    { rank: '烟火吉签 · 碳水无罪', msg: '宜逛大华路吃老马双蛋烤冷面，再拎一袋阿强糖炒栗子看晚霞，快乐翻倍！' },
    { rank: '欧皇附体 · 一发入魂', msg: '今日拆水浒英雄卡和吾悦限定盲盒欧气爆棚，宜立刻冲刺 400m 刷破纪录！' }
  ];
  const s = slips[Math.floor(Math.random() * slips.length)];
  playNpcSfx('ring', 2);
  setStageHtml('');
  setDialogBanner(`今日运势签 · ${s.rank}`);
  startTypewriter(`签文曰：「${s.msg}」\n张阿姨笑着拍拍你肩膀：收好这份好运气，今天在大丰玩得开心！`);
  renderChoices([
    { label: '趁欧气拆一包水浒英雄卡！', tag: '抽卡', variant: 'action', onSelect: () => runWaterMarginDraw(npc) },
    { label: '返回小卖部话题', variant: 'normal', onSelect: () => showMainMenu(npc) },
    { label: '收起对话', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
  ]);
}

// ---------- Mini-Game 2: Procedural Watercolor Riverbank Sketch Card (周墨) ----------
function runSketchCard(npc) {
  playNpcSfx('card');
  save.stats.sketchesMade = (save.stats.sketchesMade || 0) + 1;
  const edition = String(save.stats.sketchesMade).padStart(3, '0');
  persist();

  awardBadge('badge_river_sketch', npc);
  if (!save.gifts.gift_huajia_sketch) {
    save.gifts.gift_huajia_sketch = true;
    persist();
    grantReward({ coins: 90, xp: 20 });
  }
  bumpAffinity(npc.id, 1);
  triggerNpcCheer(npc.id);

  const env = getEnvContext();
  const palettes = [
    { name: '晴岚白昼', skyTop: '#a6d8e8', skyBot: '#f5ecd4', water: '#6fb3c2', arch: '#2f6f99', willow: '#5d9664' },
    { name: '橘海黄昏', skyTop: '#e08b67', skyBot: '#f8d89c', water: '#c28b6b', arch: '#464e6b', willow: '#556e52' },
    { name: '蓝调星夜', skyTop: '#1c314a', skyBot: '#42617d', water: '#223e54', arch: '#72b8e0', willow: '#2d524c' }
  ];
  const pal = palettes[env.phase] || palettes[0];

  setDialogBanner(`周墨手绘限定 · 编号 NO.${edition}（${pal.name} · 二卯酉河畔）`);
  setStageHtml(`
    <div class="df-sketch-wrap">
      <canvas class="df-sketch-canvas" width="380" height="190" data-sketch-cv="1"></canvas>
      <div style="flex:1;min-width:170px;display:flex;flex-direction:column;gap:8px">
        <div style="font-size:15px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em">《二卯酉河 · ${pal.name}写生》</div>
        <div style="font-size:12.5px;color:#6e6e73;line-height:1.5">纸本淡彩速写 · 落款朱印「周墨写生」<br>赠予漫游大丰的旅人（第 ${edition} 帧）</div>
        <button type="button" class="df-dir-go" data-dl-sketch="1" style="width:fit-content">保存水彩速写卡 PNG</button>
      </div>
    </div>
  `);

  const cv = dialogRoot?.querySelector('[data-sketch-cv]');
  if (cv) {
    const g = cv.getContext('2d');
    const W = cv.width;
    const H = cv.height;
    // Paper base
    g.fillStyle = '#f6efe0';
    g.fillRect(0, 0, W, H);
    // Sky wash
    const sky = g.createLinearGradient(0, 10, 0, 118);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(1, pal.skyBot);
    g.fillStyle = sky;
    g.fillRect(10, 10, W - 20, 106);

    // Distant old-town silhouette
    g.fillStyle = 'rgba(56, 72, 82, 0.34)';
    [32, 68, 104, 152, 238, 286, 326].forEach((bx, bi) => {
      const bh = 22 + ((bi * 17) % 28);
      g.fillRect(bx, 116 - bh, 26, bh);
    });

    // People's Bridge iconic arch!
    g.strokeStyle = pal.arch;
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(86, 118);
    g.quadraticCurveTo(190, 50, 294, 118);
    g.stroke();
    g.lineWidth = 1.4;
    for (let sx = 112; sx <= 268; sx += 22) {
      const t = (sx - 86) / 208;
      const ay = 118 - Math.sin(t * PI) * 34;
      g.beginPath();
      g.moveTo(sx, ay);
      g.lineTo(sx, 118);
      g.stroke();
    }

    // Water wash + shimmering reflections
    const wat = g.createLinearGradient(0, 116, 0, H - 12);
    wat.addColorStop(0, pal.water);
    wat.addColorStop(1, '#dce7e3');
    g.fillStyle = wat;
    g.fillRect(10, 116, W - 20, H - 128);
    g.strokeStyle = 'rgba(255,248,225,0.45)';
    g.lineWidth = 2;
    for (let wy = 126; wy < H - 20; wy += 9) {
      g.beginPath();
      g.moveTo(96 + (wy % 14), wy);
      g.lineTo(278 - (wy % 19), wy);
      g.stroke();
    }

    // Weeping willow branches on left & right
    g.strokeStyle = pal.willow;
    g.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const wx = 18 + i * 7;
      g.beginPath();
      g.moveTo(wx, 12);
      g.quadraticCurveTo(wx + 8, 56, wx - 4, 92 + (i % 3) * 12);
      g.stroke();
    }

    // Fine ink border + Chinese title + red artist chop seal
    g.strokeStyle = '#6b5e4c';
    g.lineWidth = 1.2;
    g.strokeRect(10, 10, W - 20, H - 20);
    g.fillStyle = env.phase === 2 ? '#f7ecd4' : '#2f2923';
    g.font = '600 13px "KaiTi", "STKaiti", serif';
    g.fillText(`大丰二卯酉河 · ${pal.name}`, 22, 32);
    g.font = '11px serif';
    g.fillText(`NO.${edition}`, 22, 48);

    // Red artist seal stamp
    g.fillStyle = '#c43a31';
    g.fillRect(W - 44, H - 46, 24, 24);
    g.fillStyle = '#fff5e4';
    g.font = 'bold 10px serif';
    g.fillText('周墨', W - 42, H - 30);

    const dlBtn = dialogRoot.querySelector('[data-dl-sketch]');
    if (dlBtn) {
      dlBtn.onclick = () => {
        try {
          const a = document.createElement('a');
          a.download = `dafeng-sketch-${edition}.png`;
          a.href = cv.toDataURL('image/png');
          a.click();
          showToast('已保存周墨手绘大丰水彩速写卡！', 2200);
        } catch {}
      };
    }
  }

  startTypewriter('画完啦！我把此刻人民桥的弧线、二卯酉河的水光和你的好心情全揉进这张淡彩速写里了。这枚「卯酉水彩速写」徽章送你留念！');
  renderChoices([
    { label: '换个光影/再画一张新编号速写', variant: 'action', onSelect: () => runSketchCard(npc) },
    { label: '和周墨在河畔一起合张影！', tag: '合影', variant: 'normal', onSelect: () => startGroupPhoto(npc) },
    { label: '返回话题', variant: 'normal', onSelect: () => showMainMenu(npc) },
    { label: '收起对话', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
  ]);
}

// ---------- Mini-Game 3: Interactive Night-Market Cold Noodle Customizer (老马) ----------
function startColdNoodleGame(npc) {
  noodleOrder = { step: 0, egg: '', meat: '', sauce: '' };
  renderColdNoodleStep(npc);
}

function renderColdNoodleStep(npc) {
  if (!noodleOrder) return;
  setStageHtml(`
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13px;color:#6e6e73">
      <span style="color:#0066cc;font-weight:600">老马大华路夜市点单卡</span>
      <span>蛋位：<strong style="color:#1d1d1f;font-weight:600">${esc(noodleOrder.egg || '待选')}</strong> · 主料：<strong style="color:#1d1d1f;font-weight:600">${esc(noodleOrder.meat || '待选')}</strong> · 酱料：<strong style="color:#1d1d1f;font-weight:600">${esc(noodleOrder.sauce || '待选')}</strong></span>
    </div>
  `);

  if (noodleOrder.step === 0) {
    setDialogBanner('第一步 / 3：选打几个鸡蛋？');
    startTypewriter('滋啦——铁板烧得正旺！冷面皮刚铺上，先挑蛋位：单蛋经典还是双蛋流心暴击？');
    renderChoices([
      { label: '经典单蛋（黄金配比！）', variant: 'action', onSelect: () => { noodleOrder.egg = '经典单蛋'; noodleOrder.step = 1; renderColdNoodleStep(npc); } },
      { label: '双蛋流心（碳水核弹起手！）', variant: 'action', onSelect: () => { noodleOrder.egg = '双蛋流心'; noodleOrder.step = 1; renderColdNoodleStep(npc); } },
      { label: '不加蛋，就要纯粹冷面脆边', variant: 'normal', onSelect: () => { noodleOrder.egg = '纯面脆边'; noodleOrder.step = 1; renderColdNoodleStep(npc); } },
      { label: '先不点啦', tag: '返回', variant: 'muted', onSelect: () => showMainMenu(npc) }
    ]);
  } else if (noodleOrder.step === 1) {
    setDialogBanner('第二步 / 3：加什么豪华硬菜配料？');
    startTypewriter('好嘞，蛋香已经滋滋飘出来啦！下面加啥硬菜？老马给你切得满满当当！');
    renderChoices([
      { label: '脆皮大烤肠（夜市永恒真爱）', variant: 'action', onSelect: () => { noodleOrder.meat = '脆皮烤肠'; noodleOrder.step = 2; renderColdNoodleStep(npc); } },
      { label: '黄金无骨鸡柳（外酥里嫩）', variant: 'action', onSelect: () => { noodleOrder.meat = '黄金鸡柳'; noodleOrder.step = 2; renderColdNoodleStep(npc); } },
      { label: '双倍拉丝芝士 + 烤肠（罪恶拉满！）', variant: 'special', onSelect: () => { noodleOrder.meat = '芝士+烤肠'; noodleOrder.step = 2; renderColdNoodleStep(npc); } },
      { label: '重选蛋位', variant: 'muted', onSelect: () => { noodleOrder.step = 0; renderColdNoodleStep(npc); } }
    ]);
  } else if (noodleOrder.step === 2) {
    setDialogBanner('第三步 / 3：灵魂酱料与香菜洋葱！');
    startTypewriter('快出锅咯！最后刷灵魂酱汁、撒洋葱香菜——你要哪一口味？');
    const finish = sauce => {
      noodleOrder.sauce = sauce;
      finishColdNoodleOrder(npc);
    };
    renderChoices([
      { label: '酸甜微辣 + 多葱香菜（招牌神仙口）', variant: 'action', onSelect: () => finish('酸甜微辣多葱香菜') },
      { label: '秘制重辣暴击（大丰江湖辣王）', variant: 'special', onSelect: () => finish('秘制重辣') },
      { label: '纯甜多醋免香菜（反香菜联盟！）', variant: 'normal', onSelect: () => finish('纯甜多醋免香菜') },
      { label: '全都要！双倍酱汁满配！', variant: 'action', onSelect: () => finish('双倍秘制酱汁') }
    ]);
  }
}

function finishColdNoodleOrder(npc) {
  const { egg, meat, sauce } = noodleOrder;
  playNpcSfx('win');
  save.stats.noodlesOrdered = (save.stats.noodlesOrdered || 0) + 1;
  const firstOrder = !save.gifts.gift_yeshi_noodle;
  if (firstOrder) {
    save.gifts.gift_yeshi_noodle = true;
    grantReward({ coins: 90, xp: 20 });
  } else {
    grantReward({ coins: 20 });
  }
  persist();
  awardBadge('badge_night_noodle', npc);
  bumpAffinity(npc.id, 1);
  triggerNpcCheer(npc.id);

  let roast = '经典稳健派！一口下去酸甜焦香，老马给你打 99 分，剩 1 分怕你骄傲！';
  if (egg === '双蛋流心' && meat === '芝士+烤肠') {
    roast = '乖乖隆地咚！双蛋 + 芝士烤肠直接合成「大华路碳水核弹」，吃一口晚上逛五公里都不带累的！';
  } else if (sauce === '纯甜多醋免香菜') {
    roast = '哈哈明白，「坚决抵制香菜星人」是吧！老马铲子擦得锃亮绝不沾一根香菜，纯甜多醋香迷糊！';
  } else if (sauce === '秘制重辣') {
    roast = '够烈够痛快！这勺秘制辣椒油下去，吃完再去二卯酉河边吹口晚风，爽到飞起！';
  }

  setStageHtml(`
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13px;color:#6e6e73">
      <span style="color:#0066cc;font-weight:600">增益生效：「深夜碳水快乐」（幸福度 +999%）</span>
      <span>成品：<strong style="color:#1d1d1f;font-weight:600">${esc(egg)} · ${esc(meat)} · ${esc(sauce)}</strong></span>
    </div>
  `);
  setDialogBanner(`出锅啦！「${egg} + ${meat} + ${sauce}」 · 已获「深夜碳水快乐」Buff！`);
  showToast('获得「深夜碳水快乐」Buff！大华路夜市烤冷面香迷糊了！', 2800);
  startTypewriter(`咣咣咣切块装盒，热气腾腾接好！\n老马点评：「${roast}」`);
  renderChoices([
    { label: '再来整一份新配料组合！', tag: '再点', variant: 'action', onSelect: () => startColdNoodleGame(npc) },
    { label: '和老马在铁板摊前合张影', tag: '合影', variant: 'normal', onSelect: () => startGroupPhoto(npc) },
    { label: '返回话题', variant: 'normal', onSelect: () => showMainMenu(npc) },
    { label: '捧着烤冷面去逛街', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
  ]);
}

// ---------- Mini-Game 4: Plaza Dance 4-Beat Rhythm Mini-Game (李大妈) ----------
function startRhythmGame(npc) {
  stopRhythmLoop();
  rhythmSession = { npc, hits: 0, targetHits: 3, tries: 0, pos: 12, dir: 1, speed: 92, rafId: 0, lastTs: performance.now(), active: true };
  try { deps.setMusicTrack?.('eng_wake'); } catch {}
  triggerNpcCheer(npc.id, 12);

  setDialogBanner('广场舞 4 拍节奏挑战 · 连续踩中蓝色节拍区 3 次即可获胜（按 Space 或点击按钮）');
  setStageHtml(`
    <div class="df-rhy-wrap">
      <div class="df-rhy-track">
        <div class="df-rhy-zone"></div>
        <div class="df-rhy-cursor" data-rhy-cur="1" style="left:12%"></div>
      </div>
      <div class="df-rhy-foot">
        <span data-rhy-score="1">精准踩点：0 / 3</span>
        <span>按「空格 Space」或点下方「踩准节拍」</span>
      </div>
    </div>
  `);
  startTypewriter('一二三四、二二三四！盯紧滑块滑进中间蓝色节拍区的一瞬间，果断踩点！');
  renderChoices([
    { label: '踩准节拍 (Space)', tag: '踩点', variant: 'action', skipNoFinish: true, onSelect: () => hitRhythmBeat() },
    { label: '退出节拍挑战', tag: '返回', variant: 'muted', onSelect: () => { stopRhythmLoop(); showMainMenu(npc); } }
  ]);

  const tick = ts => {
    if (!rhythmSession || !rhythmSession.active || !dialogOpen) {
      stopRhythmLoop();
      return;
    }
    const dt = Math.min(0.05, Math.max(0, (ts - rhythmSession.lastTs) / 1000));
    rhythmSession.lastTs = ts;
    rhythmSession.pos += rhythmSession.dir * rhythmSession.speed * dt;
    if (rhythmSession.pos >= 96) { rhythmSession.pos = 96; rhythmSession.dir = -1; }
    if (rhythmSession.pos <= 4) { rhythmSession.pos = 4; rhythmSession.dir = 1; }
    const curEl = dialogRoot?.querySelector('[data-rhy-cur]');
    if (curEl) curEl.style.left = `${rhythmSession.pos.toFixed(1)}%`;
    rhythmSession.rafId = requestAnimationFrame(tick);
  };
  rhythmSession.rafId = requestAnimationFrame(tick);
}

function hitRhythmBeat() {
  if (!rhythmSession || !rhythmSession.active) return;
  const { npc, pos } = rhythmSession;
  const inZone = pos >= 38 && pos <= 62;
  rhythmSession.tries++;

  if (inZone) {
    rhythmSession.hits++;
    rhythmSession.speed = Math.min(138, rhythmSession.speed + 16);
    playNpcSfx('beat', 1);
    const scEl = dialogRoot?.querySelector('[data-rhy-score]');
    if (scEl) scEl.textContent = `精准踩点：${rhythmSession.hits} / ${rhythmSession.targetHits} (PERFECT!)`;

    if (rhythmSession.hits >= rhythmSession.targetHits) {
      stopRhythmLoop();
      playNpcSfx('win');
      awardBadge('badge_plaza_rhythm', npc);
      if (!save.gifts.gift_dama_rhythm) {
        save.gifts.gift_dama_rhythm = true;
        persist();
        grantReward({ coins: 100, xp: 25 });
      } else {
        grantReward({ coins: 25 });
      }
      bumpAffinity(npc.id, 1);
      triggerNpcCheer(npc.id, 4.5);
      setDialogBanner('PERFECT 3 连击！拿下「广场节奏之星」徽章 + 100 渔币！');
      startTypewriter('哎呀妈呀太稳啦！全场掌声送给你！年轻人这乐感绝了，咱们鸿基汇金六角星广场舞队永久为你留 C 位！');
      renderChoices([
        { label: '再来一局挑战手速！', tag: '再玩', variant: 'action', onSelect: () => startRhythmGame(npc) },
        { label: '和李大妈在星光广场合张影', tag: '合影', variant: 'normal', onSelect: () => startGroupPhoto(npc) },
        { label: '返回话题', variant: 'normal', onSelect: () => showMainMenu(npc) },
        { label: '收起对话', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
      ]);
    }
  } else {
    playNpcSfx('beat', 0);
    const scEl = dialogRoot?.querySelector('[data-rhy-score]');
    if (scEl) scEl.textContent = `精准踩点：${rhythmSession.hits} / ${rhythmSession.targetHits} (差一点，再来!)`;
  }
}

// ---------- Mini-Game 5: Dafeng Limited Cultural Blind Box (Kiki) ----------
function runBlindBoxPull(npc) {
  playNpcSfx('card');
  awardBadge('badge_dafeng_blindbox', npc);

  // 15% chance for SSR hidden gold milu, else favor uncollected regulars
  let item;
  if (Math.random() < 0.16) {
    item = BLIND_BOX_ITEMS[4];
  } else {
    const regulars = BLIND_BOX_ITEMS.slice(0, 4);
    const unowned = regulars.filter(x => !save.blindBox[x.id]);
    const pool = (unowned.length && Math.random() < 0.72) ? unowned : regulars;
    item = pool[Math.floor(Math.random() * pool.length)];
  }

  const isNew = !save.blindBox[item.id];
  save.blindBox[item.id] = (save.blindBox[item.id] || 0) + 1;
  persist();
  grantReward({ coins: isNew ? 35 : 15 });
  bumpAffinity(npc.id, 1);
  triggerNpcCheer(npc.id);

  const owned = BLIND_BOX_ITEMS.filter(x => save.blindBox[x.id]).length;
  setDialogBanner(`大丰限定文创盲盒 · 已收集 ${owned} / ${BLIND_BOX_ITEMS.length} 款`);
  setStageHtml(`
    <div class="df-bb-card">
      <div class="df-bb-icon">${iconSvg('gift', 24)}</div>
      <div style="flex:1;min-width:180px">
        <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
          <span style="font-size:15px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em">${esc(item.name)}</span>
          <span class="df-wm-new">${esc(item.rarity)}</span>
          ${isNew ? '<span class="df-wm-new">新收录</span>' : ''}
        </div>
        <div style="font-size:13px;color:#6e6e73;margin-top:4px;line-height:1.5">${esc(item.desc)}</div>
      </div>
    </div>
  `);
  startTypewriter(item.id === 'bb_gold_milu'
    ? '啊啊啊欧皇诞生！！你竟然一发拆出了传说中的 SSR 隐藏款「金角夜光麋鹿手办」！全吾悦广场都羡慕坏了！'
    : `拆开啦！是超级精致的【${item.name}】！已经帮你放进「大丰见闻 · 集卡与潮玩」展示柜里咯！`);
  renderChoices([
    { label: '手气超赞！再摇一盒限定盲盒', tag: `${owned}/${BLIND_BOX_ITEMS.length}`, variant: 'action', onSelect: () => runBlindBoxPull(npc) },
    { label: '打开展示柜看全套收藏', tag: '展示柜', variant: 'normal', onSelect: () => { closeNpcDialog(); directoryTab = 'cards'; openNpcDirectory(); } },
    { label: '和 Kiki 合张影', tag: '合影', variant: 'normal', onSelect: () => startGroupPhoto(npc) },
    { label: '收起对话', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
  ]);
}

// ---------- Mini-Game 6: Live Daily Fishing Bounty (孙船长) ----------
function runCaptainBounty(npc) {
  const fStats = readFishingRareStats();
  const alreadyDone = save.quests.quest_captain_bounty === 'done';

  if (alreadyDone) {
    setDialogBanner(`悬赏已完成（累计领赏 ${save.bounty.completedCount || 1} 次）`);
    startTypewriter('哈哈，老船长的「黄海悬赏船长徽」已经别在你身上了！旁边就是深水海钓点，随时欢迎再甩几竿挑战传说巨鲈！');
    renderChoices([
      { label: '打开海钓图鉴 / 渔具商店', tag: '垂钓', variant: 'action', onSelect: () => { closeNpcDialog(); setTimeout(() => deps.openFishingHub?.('dex'), 60); } },
      { label: '返回话题', variant: 'normal', onSelect: () => showMainMenu(npc) },
      { label: '收起对话', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
    ]);
    return;
  }

  // If player already has rare/uncommon catches in dex OR caught new ones since accepting -> instant reward!
  const hasCatch = fStats.qualCount > 0 && (!save.bounty.active || fStats.qualCount >= save.bounty.baselineRare);
  if (hasCatch) {
    save.bounty.active = false;
    save.bounty.completedCount = (save.bounty.completedCount || 0) + 1;
    persist();
    completeQuest('quest_captain_bounty', npc, true);
    grantReward({ baits: { magnet: 3 } });
    playNpcSfx('win');
    const sample = fStats.rareNames.slice(0, 3).join('、') || '精良海货';
    setDialogBanner('悬赏达成！获得双倍赏金 240 渔币 + 寻宝磁饵 x3 +「黄海悬赏船长徽」！');
    showToast('垂钓悬赏达成！双倍赏金 240 渔币 + 寻宝磁饵 x3！', 3400);
    startTypewriter(`好小子，真把货钓上来了！图鉴里这几尾「${sample}」条条肥美！老船长说话算话，双倍赏金 240 渔币、3 枚寻宝磁饵外加「黄海悬赏船长徽」全归你！`);
    renderChoices([
      { label: '和孙船长在深水码头合张影！', tag: '合影', variant: 'action', onSelect: () => startGroupPhoto(npc) },
      { label: '打开海钓图鉴与商店', tag: '垂钓', variant: 'normal', onSelect: () => { closeNpcDialog(); setTimeout(() => deps.openFishingHub?.('shop'), 60); } },
      { label: '收起对话', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
    ]);
    return;
  }

  // Accept bounty!
  save.bounty.active = true;
  save.bounty.baselineRare = fStats.qualCount;
  save.quests.quest_captain_bounty = 'active';
  persist();
  setDialogBanner('已接取「今日垂钓悬赏令」：钓到任意精良/稀有/史诗/传说鱼后回来领 240 渔币！');
  showToast('已接取孙船长垂钓悬赏令！就在旁边码头按 F 甩竿开钓吧！', 3000);
  startTypewriter('悬赏令已签发！往前走几步到栈桥栏杆边按「F 键」就能直接甩竿海钓——只要钓到任意精良、稀有、史诗或传说鱼种，立刻回来找老船长领双倍赏金 240 渔币！');
  renderChoices([
    { label: '先去买好鱼竿/鱼饵备战', tag: '商店', variant: 'action', onSelect: () => { closeNpcDialog(); setTimeout(() => deps.openFishingHub?.('shop'), 60); } },
    { label: '好！我现在就去旁边码头甩竿', tag: '出发', variant: 'normal', onSelect: () => closeNpcDialog() }
  ]);
}

// ---------- Execute Standard & New Actions ----------
function executeAction(action, npc) {
  if (!action) return null;
  let note = '';

  // Immediate interactive mini-games that take full control of the drawer
  if (action.type === 'drawWaterMarginCard') { runWaterMarginDraw(npc); return { custom: true }; }
  if (action.type === 'snackEasterEgg') { runSnackEasterEgg(npc); return { custom: true }; }
  if (action.type === 'drawFortuneSlip') { runFortuneSlip(npc); return { custom: true }; }
  if (action.type === 'makeSketchCard') { runSketchCard(npc); return { custom: true }; }
  if (action.type === 'startColdNoodleGame') { startColdNoodleGame(npc); return { custom: true }; }
  if (action.type === 'startRhythmGame') { startRhythmGame(npc); return { custom: true }; }
  if (action.type === 'openBlindBox') { runBlindBoxPull(npc); return { custom: true }; }
  if (action.type === 'captainBounty') { runCaptainBounty(npc); return { custom: true }; }
  if (action.type === 'groupPhoto') { startGroupPhoto(npc, action); return { closed: true }; }
  if (action.type === 'startRingChallenge') {
    startRingChallenge(action.challengeId);
    return { closed: true };
  }
  if (action.type === 'startMusicQuiz' && npc.musicQuiz) {
    startQuiz({
      npc,
      title: npc.musicQuiz.title,
      questId: npc.musicQuiz.id,
      passScore: npc.musicQuiz.passScore,
      rewardCoins: npc.musicQuiz.rewardCoins,
      rewardBadge: npc.musicQuiz.rewardBadge,
      questions: npc.musicQuiz.questions,
      isMusic: true
    });
    return { custom: true };
  }
  if (action.type === 'openDirectoryTab') {
    closeNpcDialog();
    directoryTab = action.tab || 'locals';
    openNpcDirectory();
    return { closed: true };
  }

  // Optional piggyback gift/badge on action
  if (action.giftId && !save.gifts[action.giftId]) {
    save.gifts[action.giftId] = true;
    persist();
    if (action.badgeId) awardBadge(action.badgeId, npc);
    if (action.coins || action.baits) grantReward({ coins: action.coins || 0, baits: action.baits || null });
    bumpAffinity(npc.id, 1);
    triggerNpcCheer(npc.id);
  } else if (action.badgeId && !save.badges[action.badgeId]) {
    awardBadge(action.badgeId, npc);
  }

  switch (action.type) {
    case 'petAnimal': {
      save.stats.petsCount = (save.stats.petsCount || 0) + 1;
      persist();
      const actor = actors.find(a => a.npc.id === npc.id);
      const isCat = npc.species === 'cat';
      playNpcSfx(isCat ? 'purr' : 'bark');
      const modeAnim = action.mode === 'feed' ? 'feed' : action.mode === 'spin' ? 'spin' : 'pet';
      triggerNpcCheer(npc.id, 3.6, modeAnim);
      if (actor) {
        spawn3DParticles(npc.x, actor.worldY + 0.65, npc.z, 'hearts', action.mode === 'feed' ? 18 : 12);
      }
      bumpAffinity(npc.id, 1);
      note = isCat
        ? (action.mode === 'feed' ? '大橘开心翻肚皮！3D 爱心漫天飞舞！' : '大橘舒服地呼噜呼噜，冒出一串小爱心！')
        : (action.mode === 'feed' || action.mode === 'spin' ? '阿黄开心转圈摇尾巴！3D 爱心四溢！' : '阿黄眯眼露出柴犬治愈微笑，好感度提升！');
      break;
    }
    case 'claimGift': {
      const already = !!save.gifts[action.giftId];
      const parts = [];
      if (action.badgeId && npc.souvenirBadge) parts.push(`徽章「${npc.souvenirBadge.name}」`);
      if (action.coins) parts.push(`${action.coins} 渔币`);
      if (action.baits) {
        const bNames = { earthworm: '红蚯蚓', wild: '大丰秘制酒米', magnet: '寻宝磁饵' };
        for (const [k, v] of Object.entries(action.baits)) {
          parts.push(`${bNames[k] || k} x${v}`);
        }
      }
      if (parts.length && already) {
        note = `已收下赠礼：${parts.join(' + ')}`;
        showToast(note, 2800);
      }
      break;
    }
    case 'setMusic': {
      try { deps.setMusicTrack?.(action.trackId); } catch {}
      showToast(`漫游电台已点播 · ${action.trackName || action.trackId}`, 2400);
      bumpAffinity(npc.id, 1);
      triggerNpcCheer(npc.id, 3.2);
      break;
    }
    case 'openPhotoMode': {
      startGroupPhoto(npc, action);
      return { closed: true };
    }
    case 'openFishingHub': {
      closeNpcDialog();
      setTimeout(() => {
        try { deps.openFishingHub?.(action.tab || 'dex'); } catch {}
      }, 60);
      return { closed: true };
    }
    case 'timePreset': {
      try { deps.applyTimePreset?.(action.preset ?? 2); } catch {}
      showToast(action.preset === 3 ? '已切换至星夜蓝调时刻' : '已切换至橘海黄昏时刻', 2200);
      break;
    }
    case 'springBloom': {
      try {
        deps.selectSeason?.(0);
        deps.applyTimePreset?.(1);
      } catch {}
      showToast('已切换至春季晴空 · 荷兰花海郁金香盛放！', 2600);
      break;
    }
    case 'startBus': {
      closeNpcDialog();
      setTimeout(() => {
        try { deps.startBusLine?.(action.lineId || 'city-ring'); } catch {}
      }, 60);
      return { closed: true };
    }
    case 'equipJetpack': {
      if (action.questId && save.quests[action.questId] !== 'done') {
        save.quests[action.questId] = 'active';
        persist();
      }
      closeNpcDialog();
      setTimeout(() => {
        try { deps.changeRide?.(action.rideMode ?? 5); } catch {}
        showToast('火箭背包已启动！长按空格升空冲上 35m 吧！', 3000);
      }, 60);
      return { closed: true };
    }
    case 'teleport': {
      if (action.target) {
        closeNpcDialog();
        setTimeout(() => {
          try { deps.teleportTo?.(action.target); } catch {}
        }, 60);
        return { closed: true };
      }
      break;
    }
    case 'acceptQuest': {
      const qid = action.questId;
      if (save.quests[qid] === 'done') {
        note = `支线「${npc.miniQuest?.title || ''}」已经完成啦！`;
      } else {
        save.quests[qid] = 'active';
        persist();
        note = `已接取支线：${npc.miniQuest?.title || ''} — ${npc.miniQuest?.desc || ''}`;
        showToast(`已接取支线「${npc.miniQuest?.title || ''}」`, 2600);
      }
      break;
    }
    case 'checkQuest': {
      const qid = action.questId;
      if (save.quests[qid] === 'done') {
        note = `支线「${npc.miniQuest?.title}」已完成！徽章与奖励已收入囊中。`;
      } else if (qid === 'quest_jetpack_35m' && (save.stats.maxAlt || 0) >= 35) {
        completeQuest(qid, npc);
        note = `飞行记录确认最高海拔 ${Math.round(save.stats.maxAlt)}m！恭喜获得「云端漫步者」徽章 + 150 渔币！`;
      } else if (qid === 'quest_parkour_climb' && save.stats.climbed) {
        completeQuest(qid, npc);
        note = '跑酷攀爬记录确认完成！恭喜获得「街角飞檐徽章」+ 120 渔币！';
      } else {
        save.quests[qid] = 'active';
        persist();
        if (qid === 'quest_jetpack_35m') {
          note = `当前最高飞行记录 ${Math.round(save.stats.maxAlt || 0)}m / 35m — 装备火箭背包长按空格继续攀升吧！`;
        } else {
          note = `尚未检测到翻越/攀爬记录 — 靠近马路护栏或低矮屋顶按空格 / F 试试！`;
        }
      }
      break;
    }
    case 'startTrivia': {
      startQuiz({
        npc,
        title: npc.miniQuest?.title || '趣味问答',
        questId: action.questId,
        passScore: npc.quizPassScore || npc.trivia?.length || 3,
        rewardCoins: npc.miniQuest?.rewardCoins || 150,
        rewardBadge: npc.miniQuest?.rewardBadge || npc.souvenirBadge?.id,
        questions: npc.trivia || [],
        isMusic: false
      });
      return { custom: true };
    }
  }

  const actor = actors.find(a => a.npc.id === npc.id);
  if (actor) syncTagBadges(actor);
  renderDialogHeader(npc);
  return { note };
}

// ---------- Cross-NPC Warm Delivery Handlers ----------
function pickUpDelivery(deliv, npc) {
  save.deliveries[deliv.id] = 'carrying';
  persist();
  playNpcSfx('card');
  bumpAffinity(npc.id, 1);
  const toNpc = NPC_BY_ID[deliv.toNpc];
  if (toNpc) {
    const toActor = actors.find(a => a.npc.id === toNpc.id);
    if (toActor) syncTagBadges(toActor);
  }
  setStageHtml('');
  setDialogBanner(`暖心跑腿已接取 · 携带「${deliv.itemName}」前往「${toNpc?.locationName || ''}」找 ${toNpc?.name || ''}`);
  showToast(`已打包「${deliv.itemName}」— 快带给 ${toNpc?.name || ''} 吧！`, 3000);
  startTypewriter(deliv.pickReply);
  renderChoices([
    {
      label: `立刻带着「${deliv.itemName}」飞去找 ${toNpc?.name || ''}`,
      tag: '直达',
      variant: 'special',
      onSelect: () => {
        closeNpcDialog();
        if (toNpc?.teleportPoint) {
          try { deps.teleportTo?.({ ...toNpc.teleportPoint }); } catch {}
          showToast(`已抵达 ${toNpc.locationName} · 快找 ${toNpc.name} 递上「${deliv.itemName}」！`, 3000);
        }
      }
    },
    { label: '我自己慢慢逛过去送！', variant: 'normal', onSelect: () => closeNpcDialog() },
    { label: '先聊点别的', variant: 'muted', onSelect: () => showMainMenu(npc) }
  ]);
}

function deliverItemToNpc(deliv, npc) {
  save.deliveries[deliv.id] = 'done';
  persist();
  playNpcSfx('win');
  awardBadge(deliv.rewardBadge, npc);
  grantReward({ coins: deliv.rewardCoins, xp: 40 });
  bumpAffinity(npc.id, 2);
  triggerNpcCheer(npc.id, 4.0);
  const actor = actors.find(a => a.npc.id === npc.id);
  if (actor) {
    spawn3DParticles(npc.x, actor.worldY + 1.4, npc.z, 'hearts', 16);
    syncTagBadges(actor);
  }
  renderDialogHeader(npc);
  const bMeta = EXTRA_BADGES[deliv.rewardBadge];
  setStageHtml('');
  setDialogBanner(`暖心跑腿完成！解锁隐藏徽章「${bMeta?.name || ''}」+ ${deliv.rewardCoins} 渔币！`);
  showToast(`暖心彩蛋达成！获得「${bMeta?.name || ''}」+ ${deliv.rewardCoins} 渔币！`, 3400);
  startTypewriter(deliv.deliverReply);
  renderChoices([
    { label: '太暖心了，一起合张影留念！', tag: '合影', variant: 'action', onSelect: () => startGroupPhoto(npc) },
    { label: '继续聊别的话题', variant: 'normal', onSelect: () => showMainMenu(npc) },
    { label: '收起对话', tag: 'Esc', variant: 'muted', onSelect: () => closeNpcDialog() }
  ]);
}

// ---------- Main Menu Builder (with dynamic Cross-NPC Delivery injection!) ----------
function showMainMenu(npc, customText = null, banner = '') {
  quizSession = null;
  noodleOrder = null;
  stopRhythmLoop();
  setStageHtml('');
  renderDialogHeader(npc);

  const env = getEnvContext();
  const text = customText ?? getNpcGreeting(npc, {
    ...env,
    met: !!save.met[npc.id],
    affinity: save.affinity[npc.id] || 0
  });

  // Auto status banner (Delivery carrying > Quest status)
  let autoBanner = banner;
  const incomingDeliv = CROSS_NPC_DELIVERIES.find(d => d.toNpc === npc.id && save.deliveries[d.id] === 'carrying');
  const outgoingDeliv = CROSS_NPC_DELIVERIES.find(d => d.fromNpc === npc.id && (!save.deliveries[d.id] || save.deliveries[d.id] === 'none'));
  const carryingFromHere = CROSS_NPC_DELIVERIES.find(d => d.fromNpc === npc.id && save.deliveries[d.id] === 'carrying');

  if (!autoBanner && incomingDeliv) {
    autoBanner = `暖心跑腿彩蛋：你正带着「${incomingDeliv.itemName}」，快亲手递给 ${npc.name}！`;
  } else if (!autoBanner && carryingFromHere) {
    const dest = NPC_BY_ID[carryingFromHere.toNpc];
    autoBanner = `正携带「${carryingFromHere.itemName}」— 送去 ${dest?.locationName || ''} 给 ${dest?.name || ''} 可触发隐藏彩蛋！`;
  } else if (!autoBanner && npc.miniQuest) {
    const qState = save.quests[npc.miniQuest.id];
    if (qState === 'done') {
      autoBanner = `支线已完成：${npc.miniQuest.title}`;
    } else if (qState === 'active') {
      autoBanner = `进行中支线：${npc.miniQuest.title} — ${npc.miniQuest.desc}`;
    }
  }
  setDialogBanner(autoBanner);
  startTypewriter(text);

  const choices = [];

  // Highest priority: deliver carried cross-NPC item!
  if (incomingDeliv) {
    choices.push({
      label: incomingDeliv.deliverLabel,
      tag: '暖心送达',
      variant: 'special',
      onSelect: () => deliverItemToNpc(incomingDeliv, npc)
    });
  }

  // Standard dialogue topics (up to 3 or 4 total)
  const maxTopics = incomingDeliv ? 2 : (outgoingDeliv ? 2 : 3);
  npc.dialogueTree.slice(0, maxTopics).forEach(node => {
    const alreadyClaimed = node.action?.giftId && save.gifts[node.action.giftId];
    choices.push({
      label: node.label,
      tag: alreadyClaimed ? '已领' : (node.tag || ''),
      variant: node.action && !alreadyClaimed ? 'action' : 'normal',
      onSelect: () => selectDialogueNode(npc, node)
    });
  });

  // Offer cross-NPC warm delivery pickup if not yet done
  if (outgoingDeliv && choices.length < 4) {
    choices.push({
      label: outgoingDeliv.pickLabel,
      tag: '跑腿彩蛋',
      variant: 'special',
      onSelect: () => pickUpDelivery(outgoingDeliv, npc)
    });
  } else if (!incomingDeliv && npc.dialogueTree[3] && choices.length < 4) {
    const node4 = npc.dialogueTree[3];
    choices.push({
      label: node4.label,
      tag: node4.tag || '',
      variant: node4.action ? 'action' : 'normal',
      onSelect: () => selectDialogueNode(npc, node4)
    });
  }

  if (choices.length < 4) {
    choices.push({
      label: '先聊到这儿，回头见',
      tag: 'Esc',
      variant: 'muted',
      onSelect: () => closeNpcDialog()
    });
  }

  renderChoices(choices);
}

function selectDialogueNode(npc, node) {
  const alreadyClaimed = node.action?.giftId && save.gifts[node.action.giftId];
  const res = node.action ? executeAction(node.action, npc) : null;
  if (res?.closed || res?.custom) return;

  const replyText = (alreadyClaimed && node.claimedReply) ? node.claimedReply : node.reply;
  const fullReply = node.followUp ? `${replyText}\n${node.followUp}` : replyText;

  setDialogBanner(res?.note || '');
  startTypewriter(fullReply);

  renderChoices([
    {
      label: '继续聊别的话题',
      variant: 'normal',
      onSelect: () => showMainMenu(npc, `还有什么想聊的吗？${npc.name}随时陪你唠唠。`)
    },
    {
      label: '收起对话，继续漫游大丰',
      tag: 'Esc',
      variant: 'muted',
      onSelect: () => closeNpcDialog()
    }
  ]);
}

// ---------- Unified Interactive Quiz Engine (Dialect, 2010s Music, Trivia, Chess) ----------
function startQuiz(cfg) {
  if (!Array.isArray(cfg.questions) || !cfg.questions.length) return;
  quizSession = {
    ...cfg,
    idx: 0,
    score: 0,
    streak: 0
  };
  renderQuizQuestion();
}

function renderQuizQuestion() {
  if (!quizSession) return;
  const { npc, title, questions, idx, score, streak, isMusic } = quizSession;
  const item = questions[idx];
  const total = questions.length;

  renderDialogHeader(npc);
  if (isMusic && item.previewTrack) {
    try { deps.setMusicTrack?.(item.previewTrack); } catch {}
    setStageHtml(`
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px">
        <span style="color:#1d1d1f;font-weight:500">正在电台播放旋律线索，请打开音量仔细聆听</span>
        <button type="button" class="df-dir-go" data-replay-track="1">重放前奏</button>
      </div>
    `);
    const rp = dialogRoot?.querySelector('[data-replay-track]');
    if (rp) rp.onclick = () => { try { deps.setMusicTrack?.(item.previewTrack); } catch {} };
  } else {
    setStageHtml('');
  }

  const streakStr = streak >= 2 ? ` · 连胜 x${streak}` : '';
  setDialogBanner(`${title} · 第 ${idx + 1} / ${total} 题（答对 ${score} 题${streakStr}）`);
  startTypewriter(item.q);

  const choices = item.options.slice(0, 4).map((opt, oi) => ({
    label: opt,
    variant: 'normal',
    onSelect: () => answerQuiz(oi)
  }));
  renderChoices(choices);
}

function answerQuiz(chosenIdx) {
  if (!quizSession) return;
  const { npc, title, questId, passScore, rewardCoins, rewardBadge, questions, idx } = quizSession;
  const item = questions[idx];
  const total = questions.length;
  const ok = chosenIdx === item.answer;
  if (ok) {
    quizSession.score++;
    quizSession.streak++;
    playNpcSfx('ring', quizSession.streak);
  } else {
    quizSession.streak = 0;
    playNpcSfx('beat', 0);
  }

  const prefix = ok ? '回答正确！' : `差一点点——正确答案是「${item.options[item.answer]}」。`;
  const isLast = idx + 1 >= total;

  setDialogBanner(ok
    ? `答对啦！（${quizSession.score} / ${total}${quizSession.streak >= 2 ? ` · 连胜 x${quizSession.streak}` : ''}）`
    : `记下来这个有趣知识点！（当前 ${quizSession.score} / ${total}）`);
  startTypewriter(`${prefix}${item.explain}`);

  if (!isLast) {
    renderChoices([
      {
        label: `进入第 ${idx + 2} 题`,
        tag: '继续',
        variant: 'action',
        onSelect: () => {
          quizSession.idx++;
          renderQuizQuestion();
        }
      },
      {
        label: '先歇会儿，退出挑战',
        variant: 'muted',
        onSelect: () => showMainMenu(npc)
      }
    ]);
  } else {
    const finalScore = quizSession.score;
    const passed = finalScore >= (passScore || total);
    const prev = save.trivia[questId] || { bestScore: 0, completed: false };
    save.trivia[questId] = {
      bestScore: Math.max(prev.bestScore, finalScore),
      completed: prev.completed || passed
    };
    persist();

    let summaryBtn;
    if (passed) {
      playNpcSfx('win');
      const freshlyBadge = rewardBadge ? awardBadge(rewardBadge, npc) : false;
      const freshlyQuest = (npc.miniQuest?.id === questId) ? completeQuest(questId, npc, true) : false;
      if (!freshlyQuest && freshlyBadge && rewardCoins) {
        grantReward({ coins: rewardCoins, xp: 30 });
      }
      bumpAffinity(npc.id, 1);
      triggerNpcCheer(npc.id);
      const bMeta = allBadgeMeta()[rewardBadge];
      setDialogBanner(freshlyBadge || freshlyQuest
        ? `挑战通关 ${finalScore}/${total}！获得「${bMeta?.name || ''}」+ ${rewardCoins || 0} 渔币！`
        : `再次通关 ${finalScore}/${total}！真不愧是大丰百事通！`);
      summaryBtn = {
        label: '太棒了，返回话题',
        tag: '通关',
        variant: 'action',
        onSelect: () => showMainMenu(npc, `${title}轻松过关，真是佩服！随时欢迎再回来聊两句。`)
      };
    } else {
      setDialogBanner(`本次答对 ${finalScore}/${total} 题（答对 ${passScore || total} 题即可通关解锁专属徽章！）`);
      summaryBtn = {
        label: '再来挑战一次！',
        tag: '重试',
        variant: 'action',
        onSelect: () => startQuiz({ ...quizSession })
      };
    }

    renderChoices([
      summaryBtn,
      {
        label: '先聊到这儿',
        tag: 'Esc',
        variant: 'muted',
        onSelect: () => closeNpcDialog()
      }
    ]);
  }
}

// ---------- Upgraded 3-Tab 「大丰见闻」 Directory Modal ----------
function renderDirectory() {
  if (!dirRoot) return;
  const metCount = NPC_LIST.filter(n => save.met[n.id]).length;
  const badgeMap = allBadgeMeta();
  const totalBadges = Object.keys(badgeMap).length;
  const ownedBadgeCount = Object.keys(badgeMap).filter(id => save.badges[id]).length;
  const cardsOwned = WATER_MARGIN_CARDS.filter(c => save.cards[c.id]).length;
  const bbOwned = BLIND_BOX_ITEMS.filter(b => save.blindBox[b.id]).length;
  const chDone = Object.values(RING_CHALLENGES).filter(c => save.challenges[c.id]).length;
  const p = deps.p;

  let bodyHtml = '';

  if (directoryTab === 'locals') {
    const filtered = NPC_LIST.filter(npc => directoryZone === 'all' || npc.zone === directoryZone);
    const cardsHtml = filtered.map(npc => {
      const met = !!save.met[npc.id];
      const aff = save.affinity[npc.id] || 0;
      const badge = npc.souvenirBadge;
      const hasBadge = !!(badge && save.badges[badge.id]);
      const q = npc.miniQuest;
      const qDone = !!(q && save.quests[q.id] === 'done');
      const distM = p ? Math.hypot(p.x - npc.x, p.z - npc.z) : 999;
      const nearNow = distM <= 5.5;

      let hearts = '';
      for (let i = 1; i <= 3; i++) {
        hearts += `<span style="color:${i <= aff ? '#e3344b' : '#d2d2d7'}">${heartSvg(i <= aff, 12)}</span>`;
      }

      return `
        <div class="df-dir-card ${met ? 'met' : ''}">
          <div class="df-dir-row">
            <div class="df-dir-avatar ${met ? 'is-owned' : ''}">
              ${iconSvg(npc.appearance.icon, 19)}
            </div>
            <div class="df-dir-info">
              <div class="df-dir-name">
                <span>${esc(npc.name)}</span>
                ${npc.species ? `<span class="df-dir-state pet">${npc.species === 'cat' ? '萌猫' : '柴犬'}</span>` : ''}
                <span class="df-dir-state ${met ? 'met' : ''}">${met ? '已结识' : '待邂逅'}</span>
                <span style="display:inline-flex;gap:2px;margin-left:auto">${hearts}</span>
              </div>
              <div class="df-dir-role">${esc(npc.role)}</div>
              <div class="df-dir-loc">${esc(npc.zoneLabel)} · ${esc(npc.locationName)}</div>
            </div>
          </div>
          <div class="df-dir-foot">
            <div class="df-dir-badges">
              ${badge ? `<span class="df-dir-badge ${hasBadge ? 'owned' : ''}" title="${esc(badge.desc)}">${iconSvg(badge.icon, 12)}<span>${hasBadge ? esc(badge.name) : '未解锁徽章'}</span></span>` : ''}
              ${q ? `<span class="df-dir-quest ${qDone ? 'done' : ''}">${qDone ? '已完成' : '挑战'} · ${esc(q.title)}</span>` : ''}
            </div>
            <button type="button" class="df-dir-go" data-go-npc="${esc(npc.id)}">${nearNow ? '直接对话' : '前往拜访'}</button>
          </div>
        </div>
      `;
    }).join('');

    bodyHtml = `
      <div class="df-dir-filters">
        ${NPC_ZONES.map(z => `<button type="button" class="df-dir-tab ${directoryZone === z.id ? 'active' : ''}" data-zone="${z.id}">${esc(z.label)}</button>`).join('')}
      </div>
      <div class="df-dir-scroll"><div class="df-dir-grid">${cardsHtml}</div></div>
    `;
  } else if (directoryTab === 'cards') {
    const wmHtml = WATER_MARGIN_CARDS.map(card => {
      const cnt = save.cards[card.id] || 0;
      if (cnt > 0) {
        return `
          <div class="df-album-card owned" style="--wm-c:${card.color};--wm-a:${card.accent}">
            <div class="df-wm-top"><span>NO.${card.no} · ${esc(card.star)}</span><span class="df-wm-rar">${esc(card.rarity)}</span></div>
            <div class="df-wm-hero">
              <div class="df-wm-nick">${esc(card.nickname)}</div>
              <div class="df-wm-hname" style="font-size:18px">${esc(card.name)}</div>
              <div class="df-wm-star">拥有 x${cnt}</div>
            </div>
            <div class="df-wm-quote">「${esc(card.quote)}」</div>
          </div>
        `;
      }
      return `
        <div class="df-album-card locked">
          <div class="df-wm-top"><span>NO.${card.no}</span><span>未收录</span></div>
          <div style="text-align:center;font-size:13px;color:#6e6e73;line-height:1.5">未收录梁山好汉<br><span style="font-size:11.5px;color:#86868b">丰中南门小卖部抽卡</span></div>
          <div style="font-size:11px;text-align:center;color:#86868b">大丰 · 施耐庵故里典藏</div>
        </div>
      `;
    }).join('');

    const bbHtml = BLIND_BOX_ITEMS.map(item => {
      const cnt = save.blindBox[item.id] || 0;
      return `
        <div class="df-dir-card ${cnt ? 'met' : ''}" style="padding:14px 16px">
          <div class="df-dir-row">
            <div class="df-dir-avatar ${cnt ? 'is-owned' : 'is-locked'}" style="width:36px;height:36px">${iconSvg('gift', 16)}</div>
            <div class="df-dir-info">
              <div class="df-dir-name" style="font-size:14px"><span>${cnt ? esc(item.name) : '神秘文创盲盒'}</span><span class="df-dir-state ${cnt ? 'met' : ''}">${cnt ? `x${cnt}` : '未拆出'}</span></div>
              <div class="df-dir-loc">${cnt ? esc(item.desc) : '前往吾悦广场找 Kiki 摇盒解锁'}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    bodyHtml = `
      <div class="df-dir-scroll">
        <div class="df-sec-title">
          <span>大丰怀旧水浒英雄卡图鉴（已集齐 ${cardsOwned} / ${WATER_MARGIN_CARDS.length} 张）</span>
          <button type="button" class="df-dir-go" data-go-npc="xiaomaibu">前往小卖部抽卡</button>
        </div>
        <div class="df-cards-grid">${wmHtml}</div>
        <div class="df-sec-title" style="margin-top:24px">
          <span>吾悦广场 · 大丰限定文创盲盒柜（已收集 ${bbOwned} / ${BLIND_BOX_ITEMS.length} 款）</span>
          <button type="button" class="df-dir-go" data-go-npc="chaowan">前往摇盲盒</button>
        </div>
        <div class="df-dir-grid">${bbHtml}</div>
      </div>
    `;
  } else {
    // Tab 3: 徽章与挑战
    const chHtml = Object.values(RING_CHALLENGES).map(ch => {
      const rec = save.challenges[ch.id];
      const npc = NPC_BY_ID[ch.npcId];
      return `
        <div class="df-dir-card ${rec ? 'met' : ''}">
          <div class="df-dir-row">
            <div class="df-dir-avatar ${rec ? 'is-owned' : ''}">${iconSvg(npc?.appearance?.icon || 'trophy', 18)}</div>
            <div class="df-dir-info">
              <div class="df-dir-name" style="font-size:14px"><span>${esc(ch.title)}</span></div>
              <div class="df-dir-loc">发起人：${esc(npc?.name || '')} · 限时 ${ch.timeLimit}s</div>
            </div>
          </div>
          <div class="df-dir-foot">
            <span class="df-dir-quest ${rec ? 'done' : ''}">${rec ? `最佳 ${rec.bestTime}s · 通关 ${rec.count} 次` : '尚未通关'}</span>
            <button type="button" class="df-dir-go" data-go-npc="${esc(ch.npcId)}">前往挑战</button>
          </div>
        </div>
      `;
    }).join('');

    const delivHtml = CROSS_NPC_DELIVERIES.map(d => {
      const st = save.deliveries[d.id] || 'none';
      const fromN = NPC_BY_ID[d.fromNpc];
      const toN = NPC_BY_ID[d.toNpc];
      const targetId = st === 'carrying' ? d.toNpc : d.fromNpc;
      return `
        <div class="df-dir-card ${st === 'done' ? 'met' : ''}">
          <div class="df-dir-name" style="font-size:14px">
            <span>${esc(d.itemName)}</span>
            <span class="df-dir-state ${st === 'done' ? 'met' : ''}">${st === 'done' ? '已送达' : st === 'carrying' ? '正携带' : '待触发'}</span>
          </div>
          <div class="df-dir-loc">${esc(fromN?.name || '')}（${esc(fromN?.zoneLabel || '')}）→ ${esc(toN?.name || '')}（${esc(toN?.zoneLabel || '')}）</div>
          <div class="df-dir-foot">
            <span class="df-dir-badge ${st === 'done' ? 'owned' : ''}">${esc(EXTRA_BADGES[d.rewardBadge]?.name || '')}</span>
            <button type="button" class="df-dir-go" data-go-npc="${esc(targetId)}">${st === 'carrying' ? `送给${toN?.name}` : `拜访${fromN?.name}`}</button>
          </div>
        </div>
      `;
    }).join('');

    const allBadges = Object.values(badgeMap);
    const badgeHtml = allBadges.map(b => {
      const owned = !!save.badges[b.id];
      return `
        <div class="df-dir-card ${owned ? 'met' : ''}" style="padding:13px 14px">
          <div class="df-dir-row">
            <div class="df-dir-avatar ${owned ? 'is-owned' : 'is-locked'}" style="width:34px;height:34px;border-radius:10px">${iconSvg(b.icon, 15)}</div>
            <div class="df-dir-info">
              <div class="df-dir-name" style="font-size:13.5px;color:${owned ? '#1d1d1f' : '#86868b'}"><span>${esc(b.name)}</span></div>
              <div class="df-dir-loc" style="font-size:11.5px">${esc(b.desc)}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    bodyHtml = `
      <div class="df-dir-scroll">
        <div class="df-sec-title"><span>3D 限时穿环与光柱挑战战绩（已通关 ${chDone} / 3）</span></div>
        <div class="df-rec-grid">${chHtml}</div>
        <div class="df-sec-title"><span>跨街坊暖心跑腿彩蛋链</span></div>
        <div class="df-rec-grid">${delivHtml}</div>
        <div class="df-sec-title"><span>大丰全成就与纪念徽章墙（已解锁 ${ownedBadgeCount} / ${totalBadges}）</span></div>
        <div class="df-badge-grid">${badgeHtml}</div>
      </div>
    `;
  }

  dirRoot.innerHTML = `
    <div class="df-dir-panel">
      <div class="df-dir-top">
        <div>
          <div class="df-dir-title">大丰见闻 · 28 位街坊与奇趣图鉴</div>
          <div class="df-dir-sub">邂逅 26 位大丰老乡与 2 只萌宠，体验 3D 限时挑战、水浒集卡、方言问答与暖心跑腿</div>
        </div>
        <div class="df-dir-stats">
          <span class="df-dir-pill">老乡 ${metCount} / ${NPC_LIST.length}</span>
          <span class="df-dir-pill gold">水浒卡 ${cardsOwned} / ${WATER_MARGIN_CARDS.length}</span>
          <span class="df-dir-pill gold">徽章 ${ownedBadgeCount} / ${totalBadges}</span>
          <button type="button" class="df-vn-close" data-dir-close title="关闭 (Esc)">&times;</button>
        </div>
      </div>
      <div class="df-dir-maintabs">
        <div class="df-dir-seg" role="tablist">
          <button type="button" role="tab" aria-selected="${directoryTab === 'locals'}" class="df-dir-mtab ${directoryTab === 'locals' ? 'active' : ''}" data-mtab="locals">大丰老乡<span class="df-dir-mtab-count">${metCount}/${NPC_LIST.length}</span></button>
          <button type="button" role="tab" aria-selected="${directoryTab === 'cards'}" class="df-dir-mtab ${directoryTab === 'cards' ? 'active' : ''}" data-mtab="cards">水浒集卡册<span class="df-dir-mtab-count">${cardsOwned}/${WATER_MARGIN_CARDS.length}</span></button>
          <button type="button" role="tab" aria-selected="${directoryTab === 'records'}" class="df-dir-mtab ${directoryTab === 'records' ? 'active' : ''}" data-mtab="records">徽章与挑战<span class="df-dir-mtab-count">${ownedBadgeCount}/${totalBadges}</span></button>
        </div>
      </div>
      ${bodyHtml}
    </div>
  `;

  dirRoot.querySelector('[data-dir-close]').onclick = () => closeNpcDirectory();

  dirRoot.querySelectorAll('[data-mtab]').forEach(btn => {
    btn.onclick = () => {
      directoryTab = btn.dataset.mtab;
      renderDirectory();
    };
  });

  dirRoot.querySelectorAll('[data-zone]').forEach(btn => {
    btn.onclick = () => {
      directoryZone = btn.dataset.zone;
      renderDirectory();
    };
  });

  dirRoot.querySelectorAll('[data-go-npc]').forEach(btn => {
    btn.onclick = () => {
      const npc = NPC_BY_ID[btn.dataset.goNpc];
      if (!npc) return;
      const curP = deps.p;
      const distM = curP ? Math.hypot(curP.x - npc.x, curP.z - npc.z) : 999;
      closeNpcDirectory();
      if (distM <= 5.5) {
        talkToNpc(npc);
      } else {
        try {
          deps.teleportTo?.({ ...npc.teleportPoint });
        } catch {}
        showToast(`已前往 · ${npc.name}（${npc.locationName}）`, 2400);
      }
    };
  });
}

// ---------- Public API (100% Preserved Signatures) ----------
export function initNpcs(options = {}) {
  deps = { ...options };
  if (initialized) return;
  initialized = true;

  const targetScene = deps.scene || defaultScene;
  if (targetScene) {
    npcGroup = new T.Group();
    npcGroup.name = 'dafengNpcs';
    targetScene.add(npcGroup);

    particleGroup = new T.Group();
    particleGroup.name = 'dafengNpcParticles';
    targetScene.add(particleGroup);

    challengeGroup = new T.Group();
    challengeGroup.name = 'dafengNpcChallenges';
    targetScene.add(challengeGroup);
  }

  mountUI();

  for (let i = 0; i < NPC_LIST.length; i++) {
    const npc = NPC_LIST[i];
    const actor = {
      npc,
      root: null,
      rig: null,
      ring: null,
      ringMat: null,
      rotY: PI - npc.yaw,
      waveTimer: 0,
      celebrateTimer: 0,
      photoPoseTimer: 0,
      photoPose: npc.photoPose || 'peace',
      petAnimTimer: 0,
      petAnimMode: 'idle',
      wasNear: false,
      seed: i * 1.73 + 0.5,
      worldY: terrainY(npc.x, npc.z) + (npc.minGroundY || 0),
      tagEl: createTagElement(npc),
      lastTagVis: false,
      lastTagNear: false,
      lastTagX: -9999,
      lastTagY: -9999,
      lastTagOp: -1
    };
    syncTagBadges(actor);
    actors.push(actor);
  }
}

export function npcsFrame(dt, p, sim, hidden = false) {
  if (!initialized || !p) return;
  const stepDt = Math.min(0.1, Math.max(0, dt || 0.016));
  const nowSec = (sim?.t ?? performance.now() * 0.001);
  const camera = deps.cam || defaultCam;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;

  // Step 3D particles & 3D Timed Ring Challenge
  step3DParticles(stepDt);
  stepRingChallenge(stepDt, p, nowSec);

  // --- Live Mini-Quest Tracking ---
  if (Number.isFinite(p.h) && p.h > (save.stats.maxAlt || 0)) {
    save.stats.maxAlt = p.h;
    if (p.h >= 35 && save.quests.quest_jetpack_35m !== 'done') {
      const dr = NPC_BY_ID.chengbo;
      if (save.quests.quest_jetpack_35m === 'active' || save.met.chengbo) {
        completeQuest('quest_jetpack_35m', dr, false);
      } else {
        persist();
      }
    }
  }
  const didParkour = !!(p.climb || p.climbing || p.vault || p.vaulting || (p.h >= 1.25 && !p.air && !p.ride && !p.seated));
  if (didParkour && !save.stats.climbed) {
    save.stats.climbed = true;
    if (save.quests.quest_parkour_climb === 'active') {
      completeQuest('quest_parkour_climb', NPC_BY_ID.lufei, false);
    } else {
      persist();
    }
  }

  const suppressTags = !!(hidden || dialogOpen || directoryOpen);

  for (let i = 0; i < actors.length; i++) {
    const a = actors[i];
    const { npc } = a;
    const dx = p.x - npc.x;
    const dz = p.z - npc.z;
    const dist2 = dx * dx + dz * dz;

    if (!a.root && dist2 <= LAZY_SPAWN_DIST * LAZY_SPAWN_DIST) {
      ensureActorMesh(a);
    }

    if (dist2 > CULL_DIST * CULL_DIST) {
      if (a.root && a.root.visible) a.root.visible = false;
      if (a.tagEl && a.lastTagVis) {
        a.tagEl.style.display = 'none';
        a.lastTagVis = false;
      }
      a.wasNear = false;
      continue;
    }

    const dist = Math.sqrt(dist2);

    if (a.root) {
      a.root.visible = true;
      const gh = groundHeight(npc.x, npc.z, 0);
      const baseH = Math.max(Number.isFinite(gh) ? gh : 0, npc.minGroundY || 0);
      a.worldY = terrainY(npc.x, npc.z) + baseH;
      a.root.position.y = a.worldY;

      const isTalking = dialogOpen && activeNpc?.id === npc.id;
      const isNear = dist < TURN_DIST || isTalking || a.photoPoseTimer > 0;

      if (isNear && !a.wasNear) {
        a.waveTimer = 2.5;
      }
      a.wasNear = isNear;

      if (a.waveTimer > 0) a.waveTimer = Math.max(0, a.waveTimer - stepDt);
      if (a.celebrateTimer > 0) a.celebrateTimer = Math.max(0, a.celebrateTimer - stepDt);
      if (a.photoPoseTimer > 0) a.photoPoseTimer = Math.max(0, a.photoPoseTimer - stepDt);
      if (a.petAnimTimer > 0) a.petAnimTimer = Math.max(0, a.petAnimTimer - stepDt);

      // Smoothly face player or camera during group photo!
      let targetRotY = isNear ? Math.atan2(dx, dz) : (PI - npc.yaw);
      if (a.photoPoseTimer > 0 && camera) {
        targetRotY = Math.atan2(camera.position.x - npc.x, camera.position.z - npc.z);
      }
      a.rotY += normAngle(targetRotY - a.rotY) * Math.min(1, stepDt * 6.5);
      a.rig.mesh.rotation.y = a.rotY;

      const animT = nowSec + a.seed;
      if (a.rig.isAnimal) {
        let mode = 'idle';
        if (a.photoPoseTimer > 0) mode = 'pose';
        else if (a.petAnimTimer > 0) mode = a.petAnimMode || 'pet';
        else if (a.celebrateTimer > 0) mode = 'pet';
        a.rig.animate(animT, mode);
      } else {
        let poseId = npc.appearance.idlePose || 'neutral';
        let lookYaw = Math.sin(animT * 0.42) * 0.22;
        let lookPitch = 0;

        if (a.photoPoseTimer > 0) {
          poseId = a.photoPose || 'peace';
          lookYaw = 0;
        } else if (a.celebrateTimer > 0) {
          poseId = 'cheer';
          lookYaw = 0;
        } else if (npc.isDancer && !isTalking) {
          // Joyful rhythmic plaza dance cycle for 李大妈!
          const beatPhase = Math.floor(animT * 0.9) % 3;
          poseId = beatPhase === 0 ? 'cheer' : beatPhase === 1 ? 'wave' : 'peace';
          lookYaw = Math.sin(animT * 2.8) * 0.32;
          a.root.position.y = a.worldY + Math.abs(Math.sin(animT * 4.4)) * 0.08;
        } else if (a.waveTimer > 0 && isNear) {
          poseId = 'wave';
          lookYaw = clamp(normAngle(Math.atan2(dx, dz) - a.rotY), -0.6, 0.6);
        } else if (isNear) {
          poseId = isTalking ? 'neutral' : (npc.appearance.idlePose || 'neutral');
          lookYaw = clamp(normAngle(Math.atan2(dx, dz) - a.rotY), -0.6, 0.6);
          lookPitch = Math.sin(animT * 2.1) * (isTalking ? 0.08 : 0.025);
        }
        a.rig.studioPose(poseId, animT, lookYaw, lookPitch);
      }

      if (a.ring && a.ringMat) {
        const showRing = !hidden && dist < 6.4;
        a.ring.visible = showRing;
        if (showRing) {
          const proximity = 1 - clamp((dist - 2.2) / 4.2, 0, 1);
          const pulse = 0.72 + 0.28 * Math.sin(nowSec * 3.1 + a.seed);
          a.ringMat.opacity = (0.18 + 0.34 * proximity) * pulse;
          const sc = 0.96 + 0.06 * Math.sin(nowSec * 2.4 + a.seed);
          a.ring.scale.set(sc, 1, sc);
        }
      }
    }

    if (a.tagEl) {
      if (suppressTags || dist > TAG_DIST || !camera) {
        if (a.lastTagVis) {
          a.tagEl.style.display = 'none';
          a.lastTagVis = false;
        }
        continue;
      }

      const tagH = npc.species ? 1.05 : 2.04 * (npc.appearance.scale || 1);
      projVec.set(npc.x, a.worldY + tagH, npc.z);
      projVec.project(camera);

      const inView = projVec.z > -1 && projVec.z < 1 && Math.abs(projVec.x) <= 1.05 && Math.abs(projVec.y) <= 1.05;
      if (!inView) {
        if (a.lastTagVis) {
          a.tagEl.style.display = 'none';
          a.lastTagVis = false;
        }
        continue;
      }

      const sx = Math.round((projVec.x * 0.5 + 0.5) * vw);
      const sy = Math.round((-projVec.y * 0.5 + 0.5) * vh);
      const op = +(1 - clamp((dist - 10.5) / (TAG_DIST - 10.5), 0, 1)).toFixed(2);
      const nearTalk = dist <= TALK_DEFAULT_DIST;

      if (!a.lastTagVis) {
        a.tagEl.style.display = 'inline-flex';
        a.lastTagVis = true;
      }
      if (nearTalk !== a.lastTagNear) {
        a.tagEl.classList.toggle('is-near', nearTalk);
        a.lastTagNear = nearTalk;
      }
      if (Math.abs(sx - a.lastTagX) >= 1 || Math.abs(sy - a.lastTagY) >= 1) {
        a.tagEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
        a.lastTagX = sx;
        a.lastTagY = sy;
      }
      if (Math.abs(op - a.lastTagOp) >= 0.02) {
        a.tagEl.style.opacity = String(op);
        a.lastTagOp = op;
      }
    }
  }
}

export function nearestNpc(p, maxDist = TALK_DEFAULT_DIST) {
  if (!p) return null;
  let best = null;
  let bestD = maxDist;
  for (let i = 0; i < NPC_LIST.length; i++) {
    const npc = NPC_LIST[i];
    const d = Math.hypot(p.x - npc.x, p.z - npc.z);
    if (d <= bestD) {
      bestD = d;
      best = npc;
    }
  }
  if (!best) return null;
  const verb = best.species === 'cat' ? '撸猫' : best.species === 'dog' ? '互动' : '对话';
  return {
    npc: best,
    dist: bestD,
    label: `与 ${best.name} ${verb} · ${best.role}`
  };
}

export function talkToNpc(npcOrId) {
  const npc = typeof npcOrId === 'string' ? NPC_BY_ID[npcOrId] : npcOrId;
  if (!npc) return false;
  if (!initialized) mountUI();

  if (directoryOpen) closeNpcDirectory();

  const firstMeet = !save.met[npc.id];
  if (firstMeet) {
    save.met[npc.id] = true;
    save.affinity[npc.id] = Math.max(1, save.affinity[npc.id] || 0);
    persist();
    showToast(`结识大丰${npc.species ? '萌宠' : '街坊'} · ${npc.name}（${npc.role}）`, 2200);
  }

  activeNpc = npc;
  dialogOpen = true;
  if (dialogRoot) dialogRoot.classList.add('open');

  const actor = actors.find(a => a.npc.id === npc.id);
  if (actor) {
    actor.waveTimer = 1.6;
    if (npc.species) playNpcSfx(npc.species === 'cat' ? 'purr' : 'bark');
    syncTagBadges(actor);
  }

  showMainMenu(npc);
  return true;
}

export function closeNpcDialog() {
  if (!dialogOpen) return;
  dialogOpen = false;
  activeNpc = null;
  quizSession = null;
  noodleOrder = null;
  stopRhythmLoop();
  currentChoices = [];
  stopTypewriter();
  setStageHtml('');
  if (dialogRoot) dialogRoot.classList.remove('open');
}

export function openNpcDirectory() {
  if (!initialized) mountUI();
  if (dialogOpen) closeNpcDialog();
  directoryOpen = true;
  renderDirectory();
  if (dirRoot) dirRoot.classList.add('open');
}

export function closeNpcDirectory() {
  if (!directoryOpen) return;
  directoryOpen = false;
  if (dirRoot) dirRoot.classList.remove('open');
}

export function npcDialogOpen() {
  return !!(dialogOpen || directoryOpen);
}

export function npcState() {
  const metIds = Object.keys(save.met).filter(id => save.met[id] && NPC_BY_ID[id]);
  const badgeIds = Object.keys(save.badges).filter(id => save.badges[id]);
  const completedQuests = Object.keys(save.quests).filter(id => save.quests[id] === 'done');
  const activeQuests = Object.keys(save.quests).filter(id => save.quests[id] === 'active');
  const cardsCount = WATER_MARGIN_CARDS.filter(c => save.cards[c.id]).length;
  const challengesDone = Object.values(RING_CHALLENGES).filter(c => save.challenges[c.id]).length;
  return {
    total: NPC_LIST.length,
    metCount: metIds.length,
    badgeCount: badgeIds.length,
    questDoneCount: completedQuests.length,
    metIds,
    badgeIds,
    completedQuests,
    activeQuests,
    cardsCount,
    cardsTotal: WATER_MARGIN_CARDS.length,
    challengesDone,
    open: dialogOpen,
    directoryOpen,
    activeNpcId: activeNpc?.id || null
  };
}

export function handleNpcKey(e) {
  if (!e) return false;
  if (directoryOpen) {
    if (e.code === 'Escape') {
      e.preventDefault();
      closeNpcDirectory();
      return true;
    }
    return false;
  }

  if (!dialogOpen) return false;

  if (e.code === 'Escape') {
    e.preventDefault();
    closeNpcDialog();
    return true;
  }

  if (e.code === 'Space' && rhythmSession?.active) {
    e.preventDefault();
    hitRhythmBeat();
    return true;
  }

  if (e.code === 'Space' || e.code === 'Enter') {
    if (typeShown < typeFull.length) {
      e.preventDefault();
      finishTypewriter();
      return true;
    }
    return true;
  }

  const m = /^Digit([1-4])$/.exec(e.code) || /^Numpad([1-4])$/.exec(e.code);
  if (m) {
    const idx = parseInt(m[1], 10) - 1;
    if (currentChoices[idx]) {
      e.preventDefault();
      if (typeShown < typeFull.length && !currentChoices[idx].skipNoFinish) finishTypewriter();
      currentChoices[idx].onSelect?.();
      return true;
    }
  }

  return false;
}
