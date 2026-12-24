// 100% Offline Zero-Dependency ISO/IEC 18004 QR Code Encoder (Byte Mode, UTF-8, ECC L/M, Versions 1..20).
// Complete GF(256) Reed-Solomon, Finder/Alignment/Timing/Dark/Format(BCH 15,5)/Version(Golay 18,6),
// Optimal 8-mask Penalty Evaluation, and Razor-Sharp Integer-Aligned Canvas 2D Renderer.

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
}

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

const RS_POLY_CACHE = new Map();
function rsGeneratorPoly(degree) {
  let poly = RS_POLY_CACHE.get(degree);
  if (poly) return poly;
  poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const root = GF_EXP[i];
    const next = new Uint8Array(poly.length + 1);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  RS_POLY_CACHE.set(degree, poly);
  return poly;
}

function rsComputeRemainder(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecCount - 1; j++) rem[j] = rem[j + 1];
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

// ISO/IEC 18004 Annex E alignment pattern centers for Versions 1..20
const ALIGNMENT_CENTERS = [
  null,
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
  [6, 34, 62],
  [6, 26, 46, 66],
  [6, 26, 48, 70],
  [6, 26, 50, 74],
  [6, 30, 54, 78],
  [6, 30, 56, 82],
  [6, 30, 58, 86],
  [6, 34, 62, 90]
];

// ISO/IEC 18004 Table 9: [totalCodewords, ecPerBlock, numBlocks] per version (1..20)
const VERSION_TOTAL_CW = [
  0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346,
  404, 466, 532, 581, 655, 733, 815, 901, 991, 1085
];

// Error correction tables: [ecCodewordsPerBlock, totalBlocks] for versions 1..20
const ECC_TABLE = {
  L: [
    null,
    [7, 1], [10, 1], [15, 1], [20, 1], [26, 1],
    [18, 2], [20, 2], [24, 2], [30, 2], [18, 4],
    [20, 4], [24, 4], [26, 4], [30, 4], [22, 6],
    [24, 6], [28, 6], [30, 6], [28, 7], [28, 8]
  ],
  M: [
    null,
    [10, 1], [16, 1], [26, 1], [18, 2], [24, 2],
    [16, 4], [18, 4], [22, 4], [22, 5], [26, 5],
    [30, 5], [22, 8], [22, 9], [24, 9], [24, 10],
    [28, 10], [28, 11], [26, 13], [26, 14], [26, 16]
  ]
};

// Format info ECC level indicator bits (ISO/IEC 18004 Table 12): L=01, M=00
const ECC_FORMAT_BITS = {L: 1, M: 0};

const UTF8_ENCODER = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

function encodeUtf8Bytes(text) {
  const s = String(text ?? '');
  if (UTF8_ENCODER) return UTF8_ENCODER.encode(s);
  const out = [];
  for (let i = 0; i < s.length; i++) {
    let cp = s.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < s.length) {
      const lo = s.charCodeAt(i + 1);
      if (lo >= 0xdc00 && lo <= 0xdfff) {
        cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
        i++;
      }
    }
    if (cp < 0x80) {
      out.push(cp);
    } else if (cp < 0x800) {
      out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp < 0x10000) {
      out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      out.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f)
      );
    }
  }
  return new Uint8Array(out);
}

function getVersionSpec(version, ecc) {
  const totalCW = VERSION_TOTAL_CW[version];
  const [ecPerBlock, numBlocks] = ECC_TABLE[ecc][version];
  const dataCW = totalCW - ecPerBlock * numBlocks;
  const charCountBits = version <= 9 ? 8 : 16;
  const maxBytes = Math.floor((dataCW * 8 - 4 - charCountBits) / 8);
  return {version, totalCW, dataCW, ecPerBlock, numBlocks, charCountBits, maxBytes};
}

function pickVersion(byteLen, ecc) {
  for (let v = 1; v <= 20; v++) {
    const spec = getVersionSpec(v, ecc);
    if (byteLen <= spec.maxBytes) return spec;
  }
  throw new RangeError(`QR payload too large (${byteLen} bytes for ECC ${ecc}, max ${getVersionSpec(20, ecc).maxBytes})`);
}

function buildDataCodewords(bytes, spec) {
  const capBits = spec.dataCW * 8;
  const buf = new Uint8Array(spec.dataCW);
  let bitPos = 0;

  const pushBits = (val, count) => {
    for (let i = count - 1; i >= 0; i--) {
      if ((val >>> i) & 1) {
        buf[bitPos >>> 3] |= 1 << (7 - (bitPos & 7));
      }
      bitPos++;
    }
  };

  // Byte mode indicator (0100) + length indicator + UTF-8 payload
  pushBits(0b0100, 4);
  pushBits(bytes.length, spec.charCountBits);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

  // Terminator (up to 4 zero bits) + zero-pad to byte boundary
  const term = Math.min(4, capBits - bitPos);
  bitPos += term;
  if (bitPos & 7) bitPos += 8 - (bitPos & 7);

  // Pad remaining bytes with alternating 0xEC / 0x11
  let byteIdx = bitPos >>> 3;
  let padToggle = 0;
  while (byteIdx < spec.dataCW) {
    buf[byteIdx++] = padToggle ? 0x11 : 0xec;
    padToggle ^= 1;
  }
  return buf;
}

function interleaveCodewords(dataCW, spec) {
  const {numBlocks, ecPerBlock, totalCW} = spec;
  const shortDataLen = Math.floor(dataCW.length / numBlocks);
  const longBlocks = dataCW.length % numBlocks;
  const shortBlocks = numBlocks - longBlocks;

  const dataBlocks = new Array(numBlocks);
  const ecBlocks = new Array(numBlocks);
  let offset = 0;
  for (let b = 0; b < numBlocks; b++) {
    const len = shortDataLen + (b >= shortBlocks ? 1 : 0);
    const slice = dataCW.subarray(offset, offset + len);
    offset += len;
    dataBlocks[b] = slice;
    ecBlocks[b] = rsComputeRemainder(slice, ecPerBlock);
  }

  const result = new Uint8Array(totalCW);
  let out = 0;
  const maxDataLen = shortDataLen + (longBlocks > 0 ? 1 : 0);
  for (let i = 0; i < maxDataLen; i++) {
    for (let b = 0; b < numBlocks; b++) {
      if (i < dataBlocks[b].length) result[out++] = dataBlocks[b][i];
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < numBlocks; b++) {
      result[out++] = ecBlocks[b][i];
    }
  }
  return result;
}

function formatInfoBits(ecc, mask) {
  const data = (ECC_FORMAT_BITS[ecc] << 3) | (mask & 7);
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}

function versionInfoBits(version) {
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  return (version << 12) | rem;
}

function setFunctionModule(modules, isFunc, r, c, dark) {
  modules[r][c] = dark ? 1 : 0;
  isFunc[r][c] = 1;
}

function drawFinderPattern(modules, isFunc, size, topR, leftC) {
  for (let dr = -1; dr <= 7; dr++) {
    const r = topR + dr;
    if (r < 0 || r >= size) continue;
    for (let dc = -1; dc <= 7; dc++) {
      const c = leftC + dc;
      if (c < 0 || c >= size) continue;
      const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
      const dark = dist !== 2 && dist !== 4;
      setFunctionModule(modules, isFunc, r, c, dark);
    }
  }
}

function drawAlignmentPattern(modules, isFunc, centerR, centerC) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      setFunctionModule(modules, isFunc, centerR + dr, centerC + dc, dark);
    }
  }
}

function writeFormatInfo(modules, isFunc, size, ecc, mask) {
  const bits = formatInfoBits(ecc, mask);
  // Copy 1: around top-left finder
  for (let i = 0; i <= 5; i++) setFunctionModule(modules, isFunc, i, 8, (bits >>> i) & 1);
  setFunctionModule(modules, isFunc, 7, 8, (bits >>> 6) & 1);
  setFunctionModule(modules, isFunc, 8, 8, (bits >>> 7) & 1);
  setFunctionModule(modules, isFunc, 8, 7, (bits >>> 8) & 1);
  for (let i = 9; i < 15; i++) setFunctionModule(modules, isFunc, 8, 14 - i, (bits >>> i) & 1);

  // Copy 2: top-right & bottom-left
  for (let i = 0; i < 8; i++) setFunctionModule(modules, isFunc, 8, size - 1 - i, (bits >>> i) & 1);
  for (let i = 8; i < 15; i++) setFunctionModule(modules, isFunc, size - 15 + i, 8, (bits >>> i) & 1);
  // Mandatory dark module
  setFunctionModule(modules, isFunc, size - 8, 8, 1);
}

function writeVersionInfo(modules, isFunc, size, version) {
  if (version < 7) return;
  const bits = versionInfoBits(version);
  for (let i = 0; i < 18; i++) {
    const bit = (bits >>> i) & 1;
    const a = size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    setFunctionModule(modules, isFunc, a, b, bit);
    setFunctionModule(modules, isFunc, b, a, bit);
  }
}

function buildBaseMatrix(version, ecc) {
  const size = version * 4 + 17;
  const modules = Array.from({length: size}, () => new Uint8Array(size));
  const isFunc = Array.from({length: size}, () => new Uint8Array(size));

  // Timing patterns
  for (let i = 0; i < size; i++) {
    setFunctionModule(modules, isFunc, 6, i, (i & 1) === 0);
    setFunctionModule(modules, isFunc, i, 6, (i & 1) === 0);
  }

  // 3 Finder patterns + separators
  drawFinderPattern(modules, isFunc, size, 0, 0);
  drawFinderPattern(modules, isFunc, size, 0, size - 7);
  drawFinderPattern(modules, isFunc, size, size - 7, 0);

  // Alignment patterns (skipping the 3 finder corners)
  const centers = ALIGNMENT_CENTERS[version];
  const n = centers.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
      drawAlignmentPattern(modules, isFunc, centers[i], centers[j]);
    }
  }

  // Reserve format & version info regions before placing data bits
  writeFormatInfo(modules, isFunc, size, ecc, 0);
  writeVersionInfo(modules, isFunc, size, version);

  return {size, modules, isFunc};
}

function placeDataCodewords(modules, isFunc, size, codewords) {
  const totalBits = codewords.length * 8;
  let bitIdx = 0;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // Skip vertical timing column
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let d = 0; d < 2; d++) {
        const c = right - d;
        if (isFunc[r][c]) continue;
        let dark = 0;
        if (bitIdx < totalBits) {
          dark = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        modules[r][c] = dark;
      }
    }
    upward = !upward;
  }
}

function maskBit(mask, r, c) {
  switch (mask) {
    case 0: return ((r + c) & 1) === 0;
    case 1: return (r & 1) === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (((r >>> 1) + Math.floor(c / 3)) & 1) === 0;
    case 5: return ((r * c) & 1) + ((r * c) % 3) === 0;
    case 6: return ((((r * c) & 1) + ((r * c) % 3)) & 1) === 0;
    case 7: return ((((r + c) & 1) + ((r * c) % 3)) & 1) === 0;
    default: return false;
  }
}

function applyMask(modules, isFunc, size, mask) {
  for (let r = 0; r < size; r++) {
    const row = modules[r];
    const fRow = isFunc[r];
    for (let c = 0; c < size; c++) {
      if (!fRow[c] && maskBit(mask, r, c)) {
        row[c] ^= 1;
      }
    }
  }
}

// ISO/IEC 18004 Section 7.8.3.1 — 4-rule mask penalty score
function evaluatePenalty(modules, size) {
  let score = 0;

  // Rule 1 & Rule 3 across rows
  for (let r = 0; r < size; r++) {
    const row = modules[r];
    let runColor = row[0];
    let runLen = 1;
    let hist = 0;
    for (let c = 0; c < size; c++) {
      const bit = row[c];
      if (c > 0) {
        if (bit === runColor) {
          runLen++;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score += 1;
        } else {
          runColor = bit;
          runLen = 1;
        }
      }
      hist = ((hist << 1) | bit) & 0x7ff;
      if (c >= 10 && (hist === 0b10111010000 || hist === 0b00001011101)) {
        score += 40;
      }
    }
  }

  // Rule 1 & Rule 3 down columns
  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c];
    let runLen = 1;
    let hist = 0;
    for (let r = 0; r < size; r++) {
      const bit = modules[r][c];
      if (r > 0) {
        if (bit === runColor) {
          runLen++;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score += 1;
        } else {
          runColor = bit;
          runLen = 1;
        }
      }
      hist = ((hist << 1) | bit) & 0x7ff;
      if (r >= 10 && (hist === 0b10111010000 || hist === 0b00001011101)) {
        score += 40;
      }
    }
  }

  // Rule 2: 2x2 same-color blocks
  for (let r = 0; r < size - 1; r++) {
    const r0 = modules[r];
    const r1 = modules[r + 1];
    for (let c = 0; c < size - 1; c++) {
      const b = r0[c];
      if (b === r0[c + 1] && b === r1[c] && b === r1[c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 4: dark module balance around 50%
  let dark = 0;
  for (let r = 0; r < size; r++) {
    const row = modules[r];
    for (let c = 0; c < size; c++) dark += row[c];
  }
  const total = size * size;
  const k = Math.floor(Math.abs(dark * 20 - total * 10) / total);
  score += k * 10;

  return score;
}

const ENCODE_CACHE = new Map();
const MAX_CACHE_ENTRIES = 24;

/**
 * Encode UTF-8 text into a spec-compliant ISO/IEC 18004 QR Code matrix.
 * @param {string} text
 * @param {'L'|'M'} [ecc='L']
 * @returns {{ size: number, version: number, mask: number, ecc: string, modules: Uint8Array[] }}
 */
export function encodeQR(text, ecc = 'L') {
  const level = ecc === 'M' ? 'M' : 'L';
  const str = String(text ?? '');
  const cacheKey = `${level}\u0000${str}`;
  const cached = ENCODE_CACHE.get(cacheKey);
  if (cached) return cached;

  const bytes = encodeUtf8Bytes(str);
  const spec = pickVersion(bytes.length, level);
  const dataCW = buildDataCodewords(bytes, spec);
  const allCW = interleaveCodewords(dataCW, spec);

  const {size, modules, isFunc} = buildBaseMatrix(spec.version, level);
  placeDataCodewords(modules, isFunc, size, allCW);

  let bestMask = 0;
  let bestPenalty = Infinity;
  for (let m = 0; m < 8; m++) {
    applyMask(modules, isFunc, size, m);
    writeFormatInfo(modules, isFunc, size, level, m);
    const penalty = evaluatePenalty(modules, size);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = m;
    }
    applyMask(modules, isFunc, size, m); // Undo XOR mask
  }

  applyMask(modules, isFunc, size, bestMask);
  writeFormatInfo(modules, isFunc, size, level, bestMask);

  const result = {size, version: spec.version, mask: bestMask, ecc: level, modules};
  if (ENCODE_CACHE.size >= MAX_CACHE_ENTRIES) {
    ENCODE_CACHE.delete(ENCODE_CACHE.keys().next().value);
  }
  ENCODE_CACHE.set(cacheKey, result);
  return result;
}

function drawRoundedBox(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rr);
  } else {
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
}

/**
 * Render razor-sharp integer-aligned QR modules cleanly onto any Canvas 2D context.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {number} boxSize
 * @param {{ fg?: string, bg?: string, quiet?: number, radius?: number, ecc?: 'L'|'M' }} [opts]
 */
export function drawQR(ctx, text, x, y, boxSize, opts = {}) {
  if (!ctx || !boxSize || boxSize <= 0) return null;
  const fg = opts.fg || '#1d1d1f';
  const bg = opts.bg || '#ffffff';
  const quiet = Number.isFinite(opts.quiet) ? Math.max(0, Math.floor(opts.quiet)) : 2;
  const radius = Math.max(0, Number(opts.radius) || 0);
  const ecc = opts.ecc === 'M' ? 'M' : 'L';

  let qr;
  try {
    qr = encodeQR(text, ecc);
  } catch {
    // Graceful fallback if an unusually huge string exceeds M capacity -> retry at L
    if (ecc !== 'L') {
      try {
        qr = encodeQR(text, 'L');
      } catch {
        return null;
      }
    } else {
      return null;
    }
  }

  const {size, modules} = qr;
  const total = size + quiet * 2;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(boxSize);

  ctx.save();

  // Solid quiet-zone background card
  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    if (radius > 0) {
      drawRoundedBox(ctx, rx, ry, rw, rw, radius);
      ctx.fill();
    } else {
      ctx.fillRect(rx, ry, rw, rw);
    }
  }

  ctx.fillStyle = fg;

  // Prefer exact integer module pitch whenever it fills >= 78% of boxSize (zero aliasing)
  const intPitch = Math.floor(rw / total);
  if (intPitch >= 1 && intPitch * total >= rw * 0.78) {
    const span = intPitch * total;
    const ox = rx + Math.floor((rw - span) * 0.5) + quiet * intPitch;
    const oy = ry + Math.floor((rw - span) * 0.5) + quiet * intPitch;
    for (let r = 0; r < size; r++) {
      const row = modules[r];
      const py = oy + r * intPitch;
      let c = 0;
      while (c < size) {
        if (!row[c]) {
          c++;
          continue;
        }
        const start = c;
        while (c < size && row[c]) c++;
        ctx.fillRect(ox + start * intPitch, py, (c - start) * intPitch, intPitch);
      }
    }
  } else {
    // Integer-snapped edge coordinates for dense matrices in compact preview boxes
    const pitch = rw / total;
    const ox = rx + quiet * pitch;
    const oy = ry + quiet * pitch;
    for (let r = 0; r < size; r++) {
      const row = modules[r];
      const y0 = Math.round(oy + r * pitch);
      const y1 = Math.max(y0 + 1, Math.round(oy + (r + 1) * pitch));
      const mh = y1 - y0;
      let c = 0;
      while (c < size) {
        if (!row[c]) {
          c++;
          continue;
        }
        const start = c;
        while (c < size && row[c]) c++;
        const x0 = Math.round(ox + start * pitch);
        const x1 = Math.max(x0 + 1, Math.round(ox + c * pitch));
        ctx.fillRect(x0, y0, x1 - x0, mh);
      }
    }
  }

  ctx.restore();
  return qr;
}
