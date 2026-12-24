// Cross-Device Save Code (「存档口令」) for 大丰漫游.
// Synchronously packs & restores all localStorage progression keys into a compact
// URL-safe Base64 string prefixed with `DFR1-`, with an Apple Light modal sheet.

const SAVE_KEYS = [
  'df.za.avatar.v3',
  'df.fishing.v1',
  'df.npcs.v1',
  'df.fun.v1',
  'df.races.v1',
  'df.life.v1',
  'df.pet.v1',
  'df.library.v1',
  'df.citizencard.v1',
  'df.passport.v1',
  'df.passport.theme.v1',
  'df.music.v2',
  'df.quality.v1',
  'df.guide.v1',
];

const SAVE_KEY_SET = new Set(SAVE_KEYS);
const CODE_PREFIX = 'DFR1-';
const MAX_CODE_CHARS = 1_600_000;

let dialogEl = null;
let activeDeps = {};
let lastGeneratedCode = '';
let lastImportRestored = false;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const ICONS = {
  close: `<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/></svg>`,
  copy: `<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7.5" y="7.5" width="9" height="9" rx="2"/><path d="M12.5 7.5V5.5a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h2"/></svg>`,
  paste: `<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4.5H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1.5"/><rect x="7.5" y="2.8" width="5" height="3.2" rx="1"/><path d="M7.5 11.2h5M7.5 14h3.2"/></svg>`,
  importBtn: `<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5v8.8M6.6 9.1L10 12.6l3.4-3.5M4 14.2v1.2a1.6 1.6 0 0 0 1.6 1.6h8.8a1.6 1.6 0 0 0 1.6-1.6v-1.2"/></svg>`,
  reload: `<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.2 10a6.2 6.2 0 1 1-1.6-4.2"/><path d="M16.2 3.6v3.2H13"/></svg>`,
  check: `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.2l3 3 6-6.2"/></svg>`,
  fish: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.2 10c-2.8-3.6-7-4.4-10.7-2L3 6v8l3.5-2c3.7 2.4 7.9 1.6 10.7-2z"/><circle cx="13.5" cy="9.4" r=".9" fill="currentColor" stroke="none"/></svg>`,
  deer: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.2l2.1 4.2 4.7.7-3.4 3.3.8 4.6L10 13.8 5.8 16l.8-4.6-3.4-3.3 4.7-.7L10 3.2z"/></svg>`,
  npc: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="6.8" r="2.8"/><path d="M4.5 16.2c.8-3 2.9-4.6 5.5-4.6s4.7 1.6 5.5 4.6"/></svg>`,
  card: `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="4.8" width="14.4" height="10.4" rx="2.2"/><path d="M2.8 8.4h14.4M6 12.2h3.4"/></svg>`,
};

// ---------------------------------------------------------------------------
// UTF-8 URL-Safe Base64 & Checksum Helpers (Pure Synchronous)
// ---------------------------------------------------------------------------

function bytesToBase64Url(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    const slice = bytes.subarray(i, Math.min(i + chunk, bytes.length));
    binary += String.fromCharCode.apply(null, slice);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  if (typeof str !== 'string' || !str.length) return null;
  if (!/^[A-Za-z0-9\-_]+$/.test(str)) return null;
  const padLen = (4 - (str.length % 4)) % 4;
  if (padLen === 3) return null;
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  let binary;
  try {
    binary = atob(b64);
  } catch {
    return null;
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function encodeUtf8(text) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text);
  }
  const encoded = unescape(encodeURIComponent(text));
  const out = new Uint8Array(encoded.length);
  for (let i = 0; i < encoded.length; i++) out[i] = encoded.charCodeAt(i);
  return out;
}

function decodeUtf8(bytes) {
  try {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    }
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(bin));
  } catch {
    return null;
  }
}

function fnv1aHex(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

function safeStorageGet(key) {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function safeParseJson(raw) {
  if (typeof raw !== 'string' || !raw.length) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function formatByteSize(len) {
  if (!Number.isFinite(len) || len <= 0) return '0 B';
  if (len < 1024) return `${len} B`;
  return `${(len / 1024).toFixed(1)} KB`;
}

// ---------------------------------------------------------------------------
// Progress Summary Reader
// ---------------------------------------------------------------------------

function readProgressSummary() {
  let savedKeyCount = 0;
  for (const key of SAVE_KEYS) {
    const raw = safeStorageGet(key);
    if (typeof raw === 'string' && raw.length > 0) savedKeyCount++;
  }

  // Fishing encyclopedia (df.fishing.v1)
  const fishData = safeParseJson(safeStorageGet('df.fishing.v1'));
  const fishDexCount = fishData && fishData.dex && typeof fishData.dex === 'object'
    ? Object.keys(fishData.dex).length
    : 0;
  const fishTotal = Math.max(26, Number(activeDeps.fishTotal) || 26, fishDexCount);
  const fishCoins = fishData && Number.isFinite(Number(fishData.coins))
    ? Math.max(0, Math.round(Number(fishData.coins)))
    : 60;

  // Golden Deer stamps (df.fun.v1)
  const funData = safeParseJson(safeStorageGet('df.fun.v1'));
  const deerCount = funData && Array.isArray(funData.collected)
    ? new Set(funData.collected).size
    : 0;
  const deerTotal = Math.max(30, Number(activeDeps.deerTotal) || 30, deerCount);

  // Local NPCs met (df.npcs.v1)
  const npcData = safeParseJson(safeStorageGet('df.npcs.v1'));
  const npcMetCount = npcData && npcData.met && typeof npcData.met === 'object'
    ? Object.values(npcData.met).filter(Boolean).length
    : 0;
  const npcTotal = Math.max(28, Number(activeDeps.npcTotal) || 28, npcMetCount);

  // Citizen Transit Card balance (df.citizencard.v1)
  const cardData = safeParseJson(safeStorageGet('df.citizencard.v1'));
  const cardBalance = cardData && Number.isFinite(Number(cardData.balance)) && Number(cardData.balance) >= 0
    ? Math.round(Number(cardData.balance) * 100) / 100
    : 30.00;
  const cardRides = cardData && Number.isInteger(cardData.rides) && cardData.rides >= 0
    ? cardData.rides
    : 0;

  return {
    savedKeyCount,
    totalKeys: SAVE_KEYS.length,
    fishDexCount,
    fishTotal,
    fishCoins,
    deerCount,
    deerTotal,
    npcMetCount,
    npcTotal,
    cardBalance,
    cardRides,
  };
}

// ---------------------------------------------------------------------------
// Core Export & Import API
// ---------------------------------------------------------------------------

export function exportSaveCode() {
  const jsonEntries = {};
  const strEntries = {};
  let count = 0;

  for (const key of SAVE_KEYS) {
    const raw = safeStorageGet(key);
    if (typeof raw !== 'string' || raw.length === 0) continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    let parsedOk = false;
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          jsonEntries[key] = parsed;
          parsedOk = true;
        }
      } catch {
        parsedOk = false;
      }
    }
    if (!parsedOk) {
      strEntries[key] = raw;
    }
    count++;
  }

  const body = { v: 1 };
  if (Object.keys(jsonEntries).length > 0) body.j = jsonEntries;
  if (Object.keys(strEntries).length > 0) body.s = strEntries;

  const coreJson = JSON.stringify(body);
  const envelope = JSON.stringify({ ...body, c: fnv1aHex(coreJson) });
  const code = CODE_PREFIX + bytesToBase64Url(encodeUtf8(envelope));
  lastGeneratedCode = code;
  return code;
}

export function importSaveCode(code, opts = {}) {
  const notify = (msg, ms = 2200) => {
    if (opts.silent) return;
    if (typeof opts.toast === 'function') opts.toast(msg, ms);
    else if (typeof activeDeps.toast === 'function') activeDeps.toast(msg, ms);
  };

  try {
    if (typeof code !== 'string') {
      const err = '存档口令为空或格式无效，请粘贴完整的 DFR1- 口令。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }

    // Strip whitespace/line breaks that messaging apps may insert when wrapping long text.
    const cleaned = code.replace(/[\s\u200B-\u200D\uFEFF]+/g, '');
    if (!cleaned) {
      const err = '请先粘贴存档口令再导入。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }
    if (cleaned.length > MAX_CODE_CHARS) {
      const err = '口令内容过长，无法解析。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }
    if (!cleaned.startsWith(CODE_PREFIX)) {
      const err = '口令前缀无效，请确认以 DFR1- 开头。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }

    const encodedBody = cleaned.slice(CODE_PREFIX.length);
    const bytes = base64UrlToBytes(encodedBody);
    if (!bytes || !bytes.length) {
      const err = '存档口令已损坏或不完整，请检查是否漏复制了首尾字符。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }

    const decodedText = decodeUtf8(bytes);
    if (!decodedText) {
      const err = '存档口令编码解析失败，请重新生成并复制。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }

    let payload;
    try {
      payload = JSON.parse(decodedText);
    } catch {
      const err = '存档数据结构损坏，无法识别。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload) || payload.v !== 1) {
      const err = '不支持的存档口令版本，请使用当前版本导出的口令。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }

    // Verify checksum if present (protects against truncated paste)
    if (typeof payload.c === 'string') {
      const verifyBody = { v: payload.v };
      if (payload.j !== undefined) verifyBody.j = payload.j;
      if (payload.s !== undefined) verifyBody.s = payload.s;
      if (payload.d !== undefined) verifyBody.d = payload.d;
      if (fnv1aHex(JSON.stringify(verifyBody)) !== payload.c) {
        const err = '存档校验未通过，口令可能被截断或修改。';
        notify(err);
        return { ok: false, restoredCount: 0, keys: [], error: err };
      }
    }

    const toWrite = new Map();

    // Support compact format { v: 1, j: {...}, s: {...} }
    if (payload.j !== undefined) {
      if (!payload.j || typeof payload.j !== 'object' || Array.isArray(payload.j)) {
        const err = '存档 JSON 数据区格式无效。';
        notify(err);
        return { ok: false, restoredCount: 0, keys: [], error: err };
      }
      for (const [k, val] of Object.entries(payload.j)) {
        if (!SAVE_KEY_SET.has(k)) continue;
        if (val === undefined || val === null) continue;
        try {
          const serialized = JSON.stringify(val);
          if (typeof serialized === 'string' && serialized.length > 0) {
            toWrite.set(k, serialized);
          }
        } catch {
          // Skip unserializable entry cleanly
        }
      }
    }

    if (payload.s !== undefined) {
      if (!payload.s || typeof payload.s !== 'object' || Array.isArray(payload.s)) {
        const err = '存档键值数据区格式无效。';
        notify(err);
        return { ok: false, restoredCount: 0, keys: [], error: err };
      }
      for (const [k, val] of Object.entries(payload.s)) {
        if (!SAVE_KEY_SET.has(k)) continue;
        if (typeof val === 'string' && val.length > 0) {
          toWrite.set(k, val);
        }
      }
    }

    // Also support flat map format { v: 1, d: { [key]: rawString } }
    if (payload.d !== undefined) {
      if (!payload.d || typeof payload.d !== 'object' || Array.isArray(payload.d)) {
        const err = '存档数据表格式无效。';
        notify(err);
        return { ok: false, restoredCount: 0, keys: [], error: err };
      }
      for (const [k, val] of Object.entries(payload.d)) {
        if (!SAVE_KEY_SET.has(k)) continue;
        if (typeof val === 'string' && val.length > 0) {
          toWrite.set(k, val);
        } else if (val && typeof val === 'object') {
          try {
            toWrite.set(k, JSON.stringify(val));
          } catch {}
        }
      }
    }

    if (toWrite.size === 0) {
      const err = '该口令中未包含可恢复的大丰漫游进度。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }

    const restoredKeys = [];
    for (const [k, v] of toWrite.entries()) {
      if (safeStorageSet(k, v)) restoredKeys.push(k);
    }

    if (restoredKeys.length === 0) {
      const err = '浏览器当前禁止写入本地存储（可能处于无痕模式或空间已满）。';
      notify(err);
      return { ok: false, restoredCount: 0, keys: [], error: err };
    }

    const summary = readProgressSummary();
    notify(`已导入 ${restoredKeys.length} 项大丰进度，点击「重新载入」立即生效`, 2600);
    return {
      ok: true,
      restoredCount: restoredKeys.length,
      keys: restoredKeys,
      summary,
    };
  } catch {
    const err = '导入存档口令时发生异常，请确认口令内容完整。';
    notify(err);
    return { ok: false, restoredCount: 0, keys: [], error: err };
  }
}

// ---------------------------------------------------------------------------
// Clipboard Helpers
// ---------------------------------------------------------------------------

async function copyTextSafe(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    if (typeof document === 'undefined') return false;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return !!ok;
  } catch {
    return false;
  }
}

async function readClipboardSafe() {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
      return await navigator.clipboard.readText();
    }
  } catch {}
  return null;
}

// ---------------------------------------------------------------------------
// Apple DESIGN.md Light Modal Stylesheet (Zero Dark Panels, Zero Gradients, Zero Emojis)
// ---------------------------------------------------------------------------

const SAVE_CODE_CSS = `
#dfSaveCodeDialog.df-sc-dialog{
  position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;
  margin:0;padding:16px;border:0;background:transparent;
  display:flex;align-items:center;justify-content:center;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;color:#1d1d1f;box-sizing:border-box;
}
#dfSaveCodeDialog.df-sc-dialog:not([open]){display:none!important}
#dfSaveCodeDialog.df-sc-dialog::backdrop{
  background:rgba(245,245,247,.72);
  backdrop-filter:blur(14px) saturate(140%);
  -webkit-backdrop-filter:blur(14px) saturate(140%);
}
#dfSaveCodeDialog *{box-sizing:border-box}
#dfSaveCodeDialog button{font:inherit;-webkit-tap-highlight-color:transparent}
#dfSaveCodeDialog button:focus-visible,
#dfSaveCodeDialog textarea:focus-visible,
#dfSaveCodeDialog input:focus-visible{outline:2px solid #0066cc;outline-offset:2px}

.df-sc-sheet{
  width:min(540px,100%);
  max-height:min(760px,calc(100vh - 32px));
  background:#ffffff;
  border:1px solid #e0e0e0;
  border-radius:22px;
  box-shadow:0 22px 60px rgba(0,0,0,.14);
  display:flex;flex-direction:column;overflow:hidden;
  animation:dfScIn .2s cubic-bezier(.22,1,.36,1) both;
}
@keyframes dfScIn{from{opacity:0;transform:translateY(12px) scale(.985)}to{opacity:1;transform:none}}

.df-sc-head{
  flex:none;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;
  padding:18px 20px 14px;
  background:rgba(255,255,255,.92);
  border-bottom:1px solid #e0e0e0;
}
.df-sc-head h2{
  margin:0;font-size:19px;font-weight:600;letter-spacing:-.02em;color:#1d1d1f;line-height:1.25;
}
.df-sc-head p{
  margin:4px 0 0;font-size:12.5px;color:#6e6e73;line-height:1.45;
}
.df-sc-close{
  width:30px;height:30px;flex:none;border-radius:9999px;
  border:1px solid #e0e0e0;background:#f5f5f7;color:#1d1d1f;
  display:grid;place-items:center;cursor:pointer;padding:0;
  transition:background .15s,border-color .15s,color .15s;
}
.df-sc-close:hover{background:#ffffff;border-color:#0066cc;color:#0066cc}

.df-sc-body{
  flex:1;min-height:0;overflow-y:auto;padding:16px 20px 20px;
  display:flex;flex-direction:column;gap:14px;
  background:#f5f5f7;
}

.df-sc-section{
  background:#ffffff;border:1px solid #e0e0e0;border-radius:16px;padding:14px 15px;
  display:flex;flex-direction:column;gap:10px;
}
.df-sc-sec-head{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
}
.df-sc-sec-head h3{
  margin:0;font-size:13.5px;font-weight:600;letter-spacing:-.01em;color:#1d1d1f;
}
.df-sc-pill-meta{
  font-size:11px;font-weight:500;color:#6e6e73;
  padding:2px 9px;border-radius:9999px;
  background:#f5f5f7;border:1px solid #e0e0e0;
  font-variant-numeric:tabular-nums;white-space:nowrap;
}

.df-sc-stats{
  display:grid;grid-template-columns:repeat(2,1fr);gap:8px;
}
.df-sc-stat{
  background:#f5f5f7;border:1px solid #e0e0e0;border-radius:12px;
  padding:10px 12px;display:flex;align-items:center;gap:10px;min-width:0;
}
.df-sc-stat-ico{
  width:32px;height:32px;border-radius:10px;flex:none;
  background:#ffffff;border:1px solid #e0e0e0;color:#0066cc;
  display:grid;place-items:center;
}
.df-sc-stat-txt{min-width:0;display:flex;flex-direction:column;gap:2px}
.df-sc-stat-lbl{font-size:11px;color:#6e6e73;line-height:1.2}
.df-sc-stat-val{
  font-size:14.5px;font-weight:600;color:#1d1d1f;line-height:1.25;
  font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}

.df-sc-btn-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.df-sc-btn-primary{
  height:38px;padding:0 16px;border-radius:9999px;border:0;
  background:#0066cc;color:#ffffff;font-size:13px;font-weight:600;
  display:inline-flex;align-items:center;justify-content:center;gap:6px;
  cursor:pointer;white-space:nowrap;
  transition:background .15s,transform .12s;
}
.df-sc-btn-primary:hover{background:#0055b3}
.df-sc-btn-primary:active{transform:scale(.985)}
.df-sc-btn-primary.full{width:100%}

.df-sc-btn-ghost{
  height:38px;padding:0 14px;border-radius:9999px;
  border:1px solid #d2d2d7;background:#ffffff;color:#1d1d1f;
  font-size:12.5px;font-weight:500;
  display:inline-flex;align-items:center;justify-content:center;gap:5px;
  cursor:pointer;white-space:nowrap;
  transition:border-color .15s,color .15s,background .15s;
}
.df-sc-btn-ghost:hover{border-color:#0066cc;color:#0066cc;background:#f5f5f7}

.df-sc-codebox{
  width:100%;min-height:66px;max-height:110px;resize:none;
  border-radius:12px;border:1px solid #e0e0e0;background:#f5f5f7;
  padding:9px 11px;color:#1d1d1f;
  font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  font-size:11.5px;line-height:1.45;word-break:break-all;
}
.df-sc-codebox[hidden]{display:none}

.df-sc-input{
  width:100%;min-height:76px;max-height:140px;resize:vertical;
  border-radius:12px;border:1px solid #d2d2d7;background:#f5f5f7;
  padding:10px 12px;color:#1d1d1f;
  font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  font-size:11.5px;line-height:1.45;
  transition:border-color .15s,background .15s;
}
.df-sc-input:focus{border-color:#0066cc;background:#ffffff;outline:none}
.df-sc-input::placeholder{
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
  color:#8e8e93;
}

.df-sc-status{
  padding:10px 12px;border-radius:12px;font-size:12px;line-height:1.5;
  border:1px solid #e0e0e0;background:#f5f5f7;color:#1d1d1f;
  display:flex;flex-direction:column;gap:8px;
}
.df-sc-status[hidden]{display:none}
.df-sc-status.ok{border-color:rgba(29,122,54,.32);background:rgba(29,122,54,.06);color:#145a27}
.df-sc-status.err{border-color:rgba(201,42,42,.3);background:rgba(201,42,42,.06);color:#a61e1e}
.df-sc-status-row{display:flex;align-items:center;gap:6px;font-weight:600}

.df-sc-note{
  margin:0;font-size:11.5px;line-height:1.55;color:#6e6e73;
}

@media(max-width:520px){
  .df-sc-sheet{border-radius:18px}
  .df-sc-head{padding:15px 16px 12px}
  .df-sc-body{padding:12px 14px 16px}
  .df-sc-stats{grid-template-columns:1fr}
  .df-sc-btn-row{flex-direction:column;align-items:stretch}
  .df-sc-btn-primary,.df-sc-btn-ghost{width:100%}
}
`;

function injectSaveCodeStyles() {
  if (typeof document === 'undefined' || document.getElementById('dfSaveCodeStyles')) return;
  const style = document.createElement('style');
  style.id = 'dfSaveCodeStyles';
  style.textContent = SAVE_CODE_CSS;
  document.head.appendChild(style);
}

function renderSummaryInto(host) {
  if (!host) return;
  const s = readProgressSummary();
  const metaEl = dialogEl?.querySelector('[data-sc-saved-meta]');
  if (metaEl) metaEl.textContent = `已记录 ${s.savedKeyCount}/${s.totalKeys} 项进度`;

  host.innerHTML = `
    <div class="df-sc-stat">
      <span class="df-sc-stat-ico">${ICONS.fish}</span>
      <span class="df-sc-stat-txt">
        <span class="df-sc-stat-lbl">鱼类图鉴</span>
        <span class="df-sc-stat-val">${s.fishDexCount} / ${s.fishTotal} 种</span>
      </span>
    </div>
    <div class="df-sc-stat">
      <span class="df-sc-stat-ico">${ICONS.deer}</span>
      <span class="df-sc-stat-txt">
        <span class="df-sc-stat-lbl">金鹿印记</span>
        <span class="df-sc-stat-val">${s.deerCount} / ${s.deerTotal} 枚</span>
      </span>
    </div>
    <div class="df-sc-stat">
      <span class="df-sc-stat-ico">${ICONS.npc}</span>
      <span class="df-sc-stat-txt">
        <span class="df-sc-stat-lbl">结识老乡</span>
        <span class="df-sc-stat-val">${s.npcMetCount} / ${s.npcTotal} 位</span>
      </span>
    </div>
    <div class="df-sc-stat">
      <span class="df-sc-stat-ico">${ICONS.card}</span>
      <span class="df-sc-stat-txt">
        <span class="df-sc-stat-lbl">市民卡余额</span>
        <span class="df-sc-stat-val">¥${s.cardBalance.toFixed(2)}</span>
      </span>
    </div>`;
}

function setStatusBox(el, kind, message, { showReload = false } = {}) {
  if (!el) return;
  if (!message) {
    el.hidden = true;
    el.className = 'df-sc-status';
    el.innerHTML = '';
    return;
  }
  el.hidden = false;
  el.className = `df-sc-status ${kind === 'ok' ? 'ok' : kind === 'err' ? 'err' : ''}`;
  el.innerHTML = `
    <div class="df-sc-status-row">
      ${kind === 'ok' ? ICONS.check : ''}
      <span>${esc(message)}</span>
    </div>
    ${showReload ? `
      <div class="df-sc-btn-row">
        <button type="button" class="df-sc-btn-primary" data-sc-reload>
          ${ICONS.reload}<span>重新载入以应用存档</span>
        </button>
        <button type="button" class="df-sc-btn-ghost" data-sc-later>稍后再说</button>
      </div>` : ''}`;

  el.querySelector('[data-sc-reload]')?.addEventListener('click', () => {
    try {
      window.location.reload();
    } catch {}
  });
  el.querySelector('[data-sc-later]')?.addEventListener('click', () => {
    closeSaveCodeModal();
  });
}

function ensureDialog() {
  if (dialogEl || typeof document === 'undefined') return dialogEl;
  injectSaveCodeStyles();

  const dlg = document.createElement('dialog');
  dlg.id = 'dfSaveCodeDialog';
  dlg.className = 'df-sc-dialog';
  dlg.setAttribute('aria-label', '存档口令');
  dlg.innerHTML = `
    <div class="df-sc-sheet">
      <div class="df-sc-head">
        <div>
          <h2>存档口令</h2>
          <p>一键打包或恢复你在大丰漫游的角色装扮、垂钓图鉴、探索收集与市民卡进度</p>
        </div>
        <button type="button" class="df-sc-close" data-sc-close aria-label="关闭存档口令">${ICONS.close}</button>
      </div>
      <div class="df-sc-body">
        <section class="df-sc-section">
          <div class="df-sc-sec-head">
            <h3>当前本地进度</h3>
            <span class="df-sc-pill-meta" data-sc-saved-meta>已记录 0/14 项进度</span>
          </div>
          <div class="df-sc-stats" data-sc-stats></div>
        </section>

        <section class="df-sc-section">
          <div class="df-sc-sec-head">
            <h3>导出存档口令</h3>
            <span class="df-sc-pill-meta" data-sc-export-meta>同步生成 · 离线可用</span>
          </div>
          <div class="df-sc-btn-row">
            <button type="button" class="df-sc-btn-primary full" data-sc-export>
              ${ICONS.copy}<span>一键生成并复制存档口令</span>
            </button>
          </div>
          <textarea class="df-sc-codebox" data-sc-output readonly hidden aria-label="已生成的存档口令"></textarea>
          <p class="df-sc-note">口令以 DFR1- 开头，可直接发送给自己或粘贴到其他设备的浏览器中恢复全部进度。</p>
        </section>

        <section class="df-sc-section">
          <div class="df-sc-sec-head">
            <h3>导入存档口令</h3>
            <span class="df-sc-pill-meta">安全校验 · 仅覆盖漫游存档</span>
          </div>
          <textarea class="df-sc-input" data-sc-input placeholder="在此粘贴以 DFR1- 开头的存档口令…" spellcheck="false" autocomplete="off" aria-label="输入存档口令"></textarea>
          <div class="df-sc-btn-row">
            <button type="button" class="df-sc-btn-ghost" data-sc-paste>
              ${ICONS.paste}<span>粘贴剪贴板</span>
            </button>
            <button type="button" class="df-sc-btn-primary" style="flex:1" data-sc-import>
              ${ICONS.importBtn}<span>粘贴导入存档</span>
            </button>
          </div>
          <div class="df-sc-status" data-sc-status hidden></div>
        </section>
      </div>
    </div>`;

  const statsHost = dlg.querySelector('[data-sc-stats]');
  const exportBtn = dlg.querySelector('[data-sc-export]');
  const exportMeta = dlg.querySelector('[data-sc-export-meta]');
  const outputBox = dlg.querySelector('[data-sc-output]');
  const inputBox = dlg.querySelector('[data-sc-input]');
  const pasteBtn = dlg.querySelector('[data-sc-paste]');
  const importBtn = dlg.querySelector('[data-sc-import]');
  const statusBox = dlg.querySelector('[data-sc-status]');

  dlg.querySelector('[data-sc-close]').addEventListener('click', () => closeSaveCodeModal());
  dlg.addEventListener('click', e => {
    if (e.target === dlg) closeSaveCodeModal();
  });
  dlg.addEventListener('close', () => {
    activeDeps.onClose?.();
    activeDeps.dirty?.();
  });

  outputBox.addEventListener('click', () => {
    outputBox.select();
  });

  exportBtn.addEventListener('click', async () => {
    const code = exportSaveCode();
    outputBox.value = code;
    outputBox.hidden = false;
    if (exportMeta) exportMeta.textContent = `${code.length} 字符 · ${formatByteSize(code.length)}`;
    const copied = await copyTextSafe(code);
    if (copied) {
      activeDeps.toast?.('存档口令已生成并复制到剪贴板', 1800);
      exportBtn.innerHTML = `${ICONS.check}<span>已复制存档口令（点击可再次复制）</span>`;
    } else {
      outputBox.focus();
      outputBox.select();
      activeDeps.toast?.('口令已生成，请手动复制上方文本框内容', 2000);
    }
  });

  pasteBtn.addEventListener('click', async () => {
    const clip = await readClipboardSafe();
    if (typeof clip === 'string' && clip.trim()) {
      inputBox.value = clip.trim();
      setStatusBox(statusBox, '', '');
      activeDeps.toast?.('已从剪贴板填入，请点击「粘贴导入存档」', 1400);
    } else {
      inputBox.focus();
      activeDeps.toast?.('请按 Ctrl+V / ⌘V 粘贴存档口令到输入框', 1800);
    }
  });

  importBtn.addEventListener('click', async () => {
    let raw = inputBox.value.trim();
    if (!raw) {
      const clip = await readClipboardSafe();
      if (typeof clip === 'string' && clip.trim()) {
        raw = clip.trim();
        inputBox.value = raw;
      }
    }
    const res = importSaveCode(raw, { toast: activeDeps.toast });
    if (!res.ok) {
      setStatusBox(statusBox, 'err', res.error || '存档口令无效，请重新检查。');
      return;
    }
    lastImportRestored = true;
    renderSummaryInto(statsHost);
    activeDeps.onImportSuccess?.(res);
    setStatusBox(
      statusBox,
      'ok',
      `成功恢复 ${res.restoredCount} 项本地进度！为确保全部 3D 场景与图鉴状态同步刷新，建议立即重新载入。`,
      { showReload: true },
    );
  });

  document.body.appendChild(dlg);
  dialogEl = dlg;
  return dlg;
}

// ---------------------------------------------------------------------------
// Public Modal Exports
// ---------------------------------------------------------------------------

export function openSaveCodeModal(deps = null) {
  if (deps && typeof deps === 'object') {
    activeDeps = { ...activeDeps, ...deps };
  }
  const dlg = ensureDialog();
  if (!dlg) return false;

  const statsHost = dlg.querySelector('[data-sc-stats]');
  const outputBox = dlg.querySelector('[data-sc-output]');
  const exportBtn = dlg.querySelector('[data-sc-export]');
  const exportMeta = dlg.querySelector('[data-sc-export-meta]');
  const statusBox = dlg.querySelector('[data-sc-status]');

  renderSummaryInto(statsHost);
  if (exportBtn) {
    exportBtn.innerHTML = `${ICONS.copy}<span>一键生成并复制存档口令</span>`;
  }
  if (outputBox && !lastGeneratedCode) {
    outputBox.hidden = true;
    outputBox.value = '';
    if (exportMeta) exportMeta.textContent = '同步生成 · 离线可用';
  }
  if (!lastImportRestored && statusBox) {
    setStatusBox(statusBox, '', '');
  }

  activeDeps.onOpen?.();
  if (!dlg.open) dlg.showModal();
  activeDeps.dirty?.();
  return true;
}

export function closeSaveCodeModal() {
  if (!dialogEl) return false;
  if (dialogEl.open) dialogEl.close();
  return true;
}

export function saveCodeModalOpen() {
  return !!dialogEl?.open;
}
