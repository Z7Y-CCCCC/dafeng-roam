// Dafeng Roam — 「老城茶馆 · 盐城地道掼蛋」
// Authentic 4-Player Jiangsu Guandan (2-Deck 108-Card Classic / 18-Card Fast Mode)
// Features:
// - 级牌 (Level 2 -> A) & 红桃级牌「逢人配」万能百搭 Wildcard
// - Complete Guandan Hand Evaluator & Comparator:
//   单张 / 对子 / 三张 / 三带二 / 顺子 / 三连对(木板) / 二连三(钢板) / 4-10张炸弹 / 同花顺 / 天王炸
// - Authentic 接风 (partner lead inheritance), 头游/双下/单下/末游 scoring & level progression
// - Cooperative Partner AI & Strategic Opponent AI with readable teahouse speech cues
// - Strictly Apple DESIGN.md Light-First UI (#ffffff, #f5f5f7, #eef3ef sage table, #1d1d1f ink,
//   #d92d20 crimson suits, single #0066cc Action Blue CTA, zero Unicode emojis)

const STORAGE_KEY = 'df.guandan.v1';

export const RANK_LABELS = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
  10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A', 15: '小王', 16: '大王',
};

const SUITS = ['S', 'H', 'C', 'D'];

const STRAIGHT_WINDOWS = [
  { ranks: [14, 2, 3, 4, 5], high: 5, label: 'A-5' },
  { ranks: [2, 3, 4, 5, 6], high: 6, label: '2-6' },
  { ranks: [3, 4, 5, 6, 7], high: 7, label: '3-7' },
  { ranks: [4, 5, 6, 7, 8], high: 8, label: '4-8' },
  { ranks: [5, 6, 7, 8, 9], high: 9, label: '5-9' },
  { ranks: [6, 7, 8, 9, 10], high: 10, label: '6-10' },
  { ranks: [7, 8, 9, 10, 11], high: 11, label: '7-J' },
  { ranks: [8, 9, 10, 11, 12], high: 12, label: '8-Q' },
  { ranks: [9, 10, 11, 12, 13], high: 13, label: '9-K' },
  { ranks: [10, 11, 12, 13, 14], high: 14, label: '10-A' },
];

const TUBE_WINDOWS = [
  { ranks: [14, 2, 3], high: 3, label: 'AA-33' },
  { ranks: [2, 3, 4], high: 4, label: '22-44' },
  { ranks: [3, 4, 5], high: 5, label: '33-55' },
  { ranks: [4, 5, 6], high: 6, label: '44-66' },
  { ranks: [5, 6, 7], high: 7, label: '55-77' },
  { ranks: [6, 7, 8], high: 8, label: '66-88' },
  { ranks: [7, 8, 9], high: 9, label: '77-99' },
  { ranks: [8, 9, 10], high: 10, label: '88-1010' },
  { ranks: [9, 10, 11], high: 11, label: '99-JJ' },
  { ranks: [10, 11, 12], high: 12, label: '1010-QQ' },
  { ranks: [11, 12, 13], high: 13, label: 'JJ-KK' },
  { ranks: [12, 13, 14], high: 14, label: 'QQ-AA' },
];

const PLATE_WINDOWS = [
  { ranks: [14, 2], high: 2, label: 'AAA-222' },
  { ranks: [2, 3], high: 3, label: '222-333' },
  { ranks: [3, 4], high: 4, label: '333-444' },
  { ranks: [4, 5], high: 5, label: '444-555' },
  { ranks: [5, 6], high: 6, label: '555-666' },
  { ranks: [6, 7], high: 7, label: '666-777' },
  { ranks: [7, 8], high: 8, label: '777-888' },
  { ranks: [8, 9], high: 9, label: '888-999' },
  { ranks: [9, 10], high: 10, label: '999-101010' },
  { ranks: [10, 11], high: 11, label: '101010-JJJ' },
  { ranks: [11, 12], high: 12, label: 'JJJ-QQQ' },
  { ranks: [12, 13], high: 13, label: 'QQQ-KKK' },
  { ranks: [13, 14], high: 14, label: 'KKK-AAA' },
];

const SEATS = [
  { id: 0, name: '你', title: '南座 · 我方', team: 0, short: '你', isHuman: true },
  { id: 1, name: '赵大爷', title: '东座 · 对方下家', team: 1, short: '赵', isHuman: false },
  { id: 2, name: '对家王叔', title: '北座 · 我方对家', team: 0, short: '王', isHuman: false },
  { id: 3, name: '茶馆阿珍', title: '西座 · 对方上家', team: 1, short: '珍', isHuman: false },
];

const RANK_TITLES = [
  { minWins: 20, title: '盐城掼蛋王' },
  { minWins: 11, title: '里下河牌圣' },
  { minWins: 6, title: '大丰掼蛋手' },
  { minWins: 3, title: '人民路牌友' },
  { minWins: 1, title: '老街牌友' },
  { minWins: 0, title: '茶馆新手' },
];

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

// =========================================================================
// 1. Pure Guandan Card Engine (Deck, Wildcards, Evaluator, Comparator)
// =========================================================================

export function isWildcard(card, levelRank) {
  return !!card && card.suit === 'H' && card.rank === levelRank;
}

export function rankPower(rank, levelRank) {
  if (rank === 16) return 17;
  if (rank === 15) return 16;
  if (rank === levelRank) return 15;
  return rank;
}

export function powerToLabel(power, levelRank) {
  if (power === 17) return '大王';
  if (power === 16) return '小王';
  if (power === 15) return `级牌${RANK_LABELS[levelRank]}`;
  return RANK_LABELS[power] || String(power);
}

export function createDeck(mode = 'fast', levelRank = 2) {
  const full = [];
  let id = 1;
  for (let deck = 0; deck < 2; deck++) {
    for (const suit of SUITS) {
      for (let rank = 2; rank <= 14; rank++) {
        full.push({ id: id++, deck, suit, rank });
      }
    }
    full.push({ id: id++, deck, suit: 'J', rank: 15 });
    full.push({ id: id++, deck, suit: 'J', rank: 16 });
  }
  if (mode === 'classic') return full;

  // Fast 18-card mode (72 cards = 18 x 4):
  // Always keeps all 4 Jokers, all 8 copies of levelRank (including both 逢人配),
  // and the 8 highest other ranks (trimming 1 deck of the lowest non-level kept rank -> exact 72).
  const otherRanks = [];
  for (let r = 14; r >= 2; r--) {
    if (r !== levelRank) otherRanks.push(r);
  }
  const keptOther = otherRanks.slice(0, 8); // 8 ranks x 8 = 64 cards
  const keptSet = new Set([levelRank, ...keptOther]);
  const trimRank = keptOther[keptOther.length - 1]; // drop deck 1 (4 cards) of this rank -> 72 total
  return full.filter(c => {
    if (c.rank >= 15) return true;
    if (!keptSet.has(c.rank)) return false;
    if (c.rank === trimRank && c.deck === 1) return false;
    return true;
  });
}

export function shuffleCards(cards, rng = Math.random) {
  const arr = cards.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function dealHands(mode = 'fast', levelRank = 2, rng = Math.random) {
  const deck = shuffleCards(createDeck(mode, levelRank), rng);
  const hands = [[], [], [], []];
  for (let i = 0; i < deck.length; i++) {
    hands[i % 4].push(deck[i]);
  }
  return hands.map(h => sortHand(h, levelRank, 'rank'));
}

export function sortHand(cards, levelRank, sortMode = 'rank') {
  const arr = cards.slice();
  const suitOrder = { H: 0, S: 1, D: 2, C: 3, J: 4 };
  if (sortMode === 'bomb') {
    const counts = new Map();
    for (const c of arr) {
      if (isWildcard(c, levelRank)) continue;
      counts.set(c.rank, (counts.get(c.rank) || 0) + 1);
    }
    const isFourJokers = (counts.get(15) || 0) === 2 && (counts.get(16) || 0) === 2;
    const bucket = c => {
      if (isWildcard(c, levelRank)) return 100;
      if (isFourJokers && c.rank >= 15) return 99;
      const cnt = counts.get(c.rank) || 0;
      if (c.rank <= 14 && cnt >= 4) return 50 + cnt;
      if (c.rank >= 15) return 40 + c.rank;
      return cnt * 5;
    };
    arr.sort((a, b) => {
      const ba = bucket(a);
      const bb = bucket(b);
      if (ba !== bb) return bb - ba;
      const pa = rankPower(a.rank, levelRank);
      const pb = rankPower(b.rank, levelRank);
      if (pa !== pb) return pb - pa;
      if (suitOrder[a.suit] !== suitOrder[b.suit]) return suitOrder[a.suit] - suitOrder[b.suit];
      return a.id - b.id;
    });
    return arr;
  }

  // Default: sort by Guandan rank power descending (Wildcards highlighted right at 级牌 front)
  arr.sort((a, b) => {
    const pa = rankPower(a.rank, levelRank);
    const pb = rankPower(b.rank, levelRank);
    if (pa !== pb) return pb - pa;
    const wa = isWildcard(a, levelRank) ? 1 : 0;
    const wb = isWildcard(b, levelRank) ? 1 : 0;
    if (wa !== wb) return wb - wa;
    if (suitOrder[a.suit] !== suitOrder[b.suit]) return suitOrder[a.suit] - suitOrder[b.suit];
    return a.id - b.id;
  });
  return arr;
}

function bombTierForSize(size) {
  return size <= 5 ? size : size + 1; // 4->4, 5->5, SF->6, 6->7, 7->8, 8->9...
}

function compareEvaluationsStrength(a, b) {
  if (a.bombTier !== b.bombTier) return a.bombTier - b.bombTier;
  const typePref = {
    tianwang: 10, bomb: 9, straight_flush: 8, plate: 6, tube: 5,
    fullhouse: 4, straight: 3, triple: 2, pair: 1, single: 0,
  };
  if (a.type !== b.type) return (typePref[a.type] || 0) - (typePref[b.type] || 0);
  return a.mainPower - b.mainPower;
}

export function getAllValidEvaluations(cards, levelRank) {
  if (!cards || cards.length === 0) return [];
  const n = cards.length;
  const wilds = [];
  const jokers = [];
  const normals = [];
  for (const c of cards) {
    if (isWildcard(c, levelRank)) wilds.push(c);
    else if (c.rank >= 15) jokers.push(c);
    else normals.push(c);
  }
  const wCount = wilds.length;
  const results = [];

  const normalRankCounts = new Map();
  for (const c of normals) {
    normalRankCounts.set(c.rank, (normalRankCounts.get(c.rank) || 0) + 1);
  }

  // 1-card: Single
  if (n === 1) {
    const c = cards[0];
    const mainPower = isWildcard(c, levelRank) ? 15 : rankPower(c.rank, levelRank);
    const lbl = isWildcard(c, levelRank)
      ? `单张 · 级牌${RANK_LABELS[levelRank]}`
      : `单张 · ${powerToLabel(mainPower, levelRank)}`;
    results.push({ type: 'single', mainPower, bombTier: 0, count: 1, label: lbl, wildUsed: wCount });
    return results;
  }

  // 2-card: Pair
  if (n === 2) {
    if (jokers.length > 0) {
      if (jokers.length === 2 && jokers[0].rank === jokers[1].rank) {
        const p = rankPower(jokers[0].rank, levelRank);
        results.push({ type: 'pair', mainPower: p, bombTier: 0, count: 2, label: `对子 · ${RANK_LABELS[jokers[0].rank]}`, wildUsed: 0 });
      }
      return results;
    }
    if (normalRankCounts.size === 0) {
      // 2 wildcards -> pair of levelRank
      results.push({ type: 'pair', mainPower: 15, bombTier: 0, count: 2, label: `对子 · 级牌${RANK_LABELS[levelRank]}`, wildUsed: wCount });
    } else if (normalRankCounts.size === 1) {
      const r = normals[0].rank;
      const p = rankPower(r, levelRank);
      results.push({ type: 'pair', mainPower: p, bombTier: 0, count: 2, label: `对子 · ${powerToLabel(p, levelRank)}`, wildUsed: wCount });
    }
    return results;
  }

  // 3-card: Triple
  if (n === 3) {
    if (jokers.length > 0) return results;
    if (normalRankCounts.size === 1) {
      const r = normals[0].rank;
      const p = rankPower(r, levelRank);
      results.push({ type: 'triple', mainPower: p, bombTier: 0, count: 3, label: `三张 · ${powerToLabel(p, levelRank)}`, wildUsed: wCount });
    }
    return results;
  }

  // 4-card: Four Jokers (天王炸) or 4-Bomb
  if (n === 4) {
    if (jokers.length === 4) {
      results.push({ type: 'tianwang', mainPower: 99, bombTier: 99, count: 4, label: '天王炸', wildUsed: 0 });
      return results;
    }
    if (jokers.length === 0 && normalRankCounts.size === 1) {
      const r = normals[0].rank;
      const p = rankPower(r, levelRank);
      results.push({ type: 'bomb', size: 4, mainPower: p, bombTier: 4, count: 4, label: `4张炸弹 · ${powerToLabel(p, levelRank)}`, wildUsed: wCount });
    }
    return results;
  }

  // 5-card: 5-Bomb, Straight Flush, Straight, Full House
  if (n === 5) {
    // 5-Bomb
    if (jokers.length === 0 && normalRankCounts.size === 1) {
      const r = normals[0].rank;
      const p = rankPower(r, levelRank);
      results.push({ type: 'bomb', size: 5, mainPower: p, bombTier: 5, count: 5, label: `5张炸弹 · ${powerToLabel(p, levelRank)}`, wildUsed: wCount });
    }

    // Straight & Straight Flush
    if (jokers.length === 0 && normalRankCounts.size === normals.length) {
      const allSameSuit = normals.length <= 1 || normals.every(c => c.suit === normals[0].suit);
      let bestWin = null;
      for (const win of STRAIGHT_WINDOWS) {
        let ok = true;
        for (const c of normals) {
          if (!win.ranks.includes(c.rank)) { ok = false; break; }
        }
        if (ok) bestWin = win; // STRAIGHT_WINDOWS is sorted low->high, so last match is highest
      }
      if (bestWin) {
        if (allSameSuit) {
          results.push({
            type: 'straight_flush',
            mainPower: bestWin.high,
            bombTier: 6,
            count: 5,
            label: `同花顺 · ${bestWin.label}`,
            wildUsed: wCount,
          });
        }
        results.push({
          type: 'straight',
          mainPower: bestWin.high,
          bombTier: 0,
          count: 5,
          label: `顺子 · ${bestWin.label}`,
          wildUsed: wCount,
        });
      }
    }

    // Full House (三带二)
    if (jokers.length === 2 && jokers[0].rank === jokers[1].rank && normalRankCounts.size === 1) {
      const r = normals[0].rank;
      const p = rankPower(r, levelRank);
      results.push({
        type: 'fullhouse',
        mainPower: p,
        bombTier: 0,
        count: 5,
        label: `三带二 · ${powerToLabel(p, levelRank)}带${RANK_LABELS[jokers[0].rank]}`,
        wildUsed: wCount,
      });
    } else if (jokers.length === 0 && normalRankCounts.size === 2) {
      const entries = Array.from(normalRankCounts.entries());
      let bestTriple = null;
      for (let i = 0; i < 2; i++) {
        const [tr, tc] = entries[i];
        const [pr, pc] = entries[1 - i];
        if (tc <= 3 && pc <= 2 && (3 - tc) + (2 - pc) === wCount) {
          const tp = rankPower(tr, levelRank);
          if (!bestTriple || tp > bestTriple.tp) {
            bestTriple = { tr, pr, tp, pp: rankPower(pr, levelRank) };
          }
        }
      }
      if (bestTriple) {
        results.push({
          type: 'fullhouse',
          mainPower: bestTriple.tp,
          bombTier: 0,
          count: 5,
          label: `三带二 · ${powerToLabel(bestTriple.tp, levelRank)}带${powerToLabel(bestTriple.pp, levelRank)}`,
          wildUsed: wCount,
        });
      }
    }
    return results;
  }

  // 6-card: 6-Bomb, Plate (二连三 / 钢板), Tube (三连对 / 木板)
  if (n === 6) {
    if (jokers.length > 0) return results;

    // 6-Bomb
    if (normalRankCounts.size === 1) {
      const r = normals[0].rank;
      const p = rankPower(r, levelRank);
      results.push({ type: 'bomb', size: 6, mainPower: p, bombTier: 7, count: 6, label: `6张炸弹 · ${powerToLabel(p, levelRank)}`, wildUsed: wCount });
    }

    // Plate (二连三 / 钢板)
    let bestPlate = null;
    for (const win of PLATE_WINDOWS) {
      let ok = true;
      let needed = 0;
      for (const [r, cnt] of normalRankCounts.entries()) {
        if (!win.ranks.includes(r) || cnt > 3) { ok = false; break; }
      }
      if (!ok) continue;
      for (const r of win.ranks) needed += (3 - (normalRankCounts.get(r) || 0));
      if (needed === wCount) bestPlate = win;
    }
    if (bestPlate) {
      results.push({
        type: 'plate',
        mainPower: bestPlate.high,
        bombTier: 0,
        count: 6,
        label: `钢板 · ${bestPlate.label}`,
        wildUsed: wCount,
      });
    }

    // Tube (三连对 / 木板)
    let bestTube = null;
    for (const win of TUBE_WINDOWS) {
      let ok = true;
      let needed = 0;
      for (const [r, cnt] of normalRankCounts.entries()) {
        if (!win.ranks.includes(r) || cnt > 2) { ok = false; break; }
      }
      if (!ok) continue;
      for (const r of win.ranks) needed += (2 - (normalRankCounts.get(r) || 0));
      if (needed === wCount) bestTube = win;
    }
    if (bestTube) {
      results.push({
        type: 'tube',
        mainPower: bestTube.high,
        bombTier: 0,
        count: 6,
        label: `三连对 · ${bestTube.label}`,
        wildUsed: wCount,
      });
    }
    return results;
  }

  // 7..10-card: 7+ Bomb
  if (n >= 7 && n <= 10 && jokers.length === 0 && normalRankCounts.size === 1) {
    const r = normals[0].rank;
    const p = rankPower(r, levelRank);
    results.push({
      type: 'bomb',
      size: n,
      mainPower: p,
      bombTier: bombTierForSize(n),
      count: n,
      label: `${n}张炸弹 · ${powerToLabel(p, levelRank)}`,
      wildUsed: wCount,
    });
  }
  return results;
}

export function evaluateHand(cards, levelRank) {
  const all = getAllValidEvaluations(cards, levelRank);
  if (all.length === 0) return null;
  all.sort((a, b) => compareEvaluationsStrength(b, a));
  return all[0];
}

export function canBeat(candidateEval, prevEval) {
  if (!candidateEval) return false;
  if (!prevEval) return true;
  if (candidateEval.bombTier > 0 || prevEval.bombTier > 0) {
    if (candidateEval.bombTier !== prevEval.bombTier) {
      return candidateEval.bombTier > prevEval.bombTier;
    }
    return candidateEval.mainPower > prevEval.mainPower;
  }
  return candidateEval.type === prevEval.type && candidateEval.mainPower > prevEval.mainPower;
}

export function evaluateHandToBeat(cards, levelRank, prevEval) {
  const all = getAllValidEvaluations(cards, levelRank);
  if (all.length === 0) return null;
  if (!prevEval) {
    all.sort((a, b) => compareEvaluationsStrength(b, a));
    return all[0];
  }
  const beating = all.filter(ev => canBeat(ev, prevEval));
  if (beating.length === 0) return null;
  beating.sort((a, b) => compareEvaluationsStrength(b, a));
  return beating[0];
}

// =========================================================================
// 2. Legal Move Generator, Smart Hint & Cooperative Guandan AI
// =========================================================================

function groupHandForMoves(hand, levelRank) {
  const wilds = [];
  const byRank = new Map();
  const bySuitRank = new Map(); // "S:10" -> Card[]
  for (const c of hand) {
    if (isWildcard(c, levelRank)) {
      wilds.push(c);
      continue;
    }
    if (!byRank.has(c.rank)) byRank.set(c.rank, []);
    byRank.get(c.rank).push(c);
    if (c.rank <= 14) {
      const k = `${c.suit}:${c.rank}`;
      if (!bySuitRank.has(k)) bySuitRank.set(k, []);
      bySuitRank.get(k).push(c);
    }
  }
  return { wilds, byRank, bySuitRank };
}

function computeMoveCost(move, byRank, levelRank) {
  const ev = move.eval;
  let cost = 0;
  if (ev.bombTier > 0) {
    cost += 200 + ev.bombTier * 40 + ev.mainPower;
  } else {
    cost += ev.mainPower * 2;
  }
  // Penalize consuming wildcards on non-bombs
  if (ev.wildUsed > 0) {
    cost += ev.bombTier > 0 ? ev.wildUsed * 18 : ev.wildUsed * 38;
  }
  // Penalize breaking an existing 4+-of-a-kind natural bomb
  if (ev.bombTier === 0) {
    const usedRanks = new Map();
    for (const c of move.cards) {
      if (!isWildcard(c, levelRank) && c.rank <= 14) {
        usedRanks.set(c.rank, (usedRanks.get(c.rank) || 0) + 1);
      }
    }
    for (const [r, used] of usedRanks.entries()) {
      const total = (byRank.get(r) || []).length;
      if (total >= 4) cost += 95;
      else if (total === 3 && used < 3 && ev.type !== 'fullhouse') cost += 18;
      else if (total === 2 && used === 1 && ev.type === 'single') cost += 10;
    }
  }
  return cost;
}

export function findBeatingMoves(hand, prevPlay, levelRank) {
  const { wilds, byRank, bySuitRank } = groupHandForMoves(hand, levelRank);
  const wMax = wilds.length;
  const moves = [];
  const seen = new Set();

  const pushMove = (cards, forceEval = null) => {
    const ev = forceEval || evaluateHandToBeat(cards, levelRank, prevPlay);
    if (!ev || !canBeat(ev, prevPlay)) return;
    const key = `${ev.type}:${ev.bombTier}:${ev.mainPower}:${ev.wildUsed}:${cards.length}`;
    if (seen.has(key)) return;
    seen.add(key);
    const m = { cards, eval: ev, cost: 0 };
    m.cost = computeMoveCost(m, byRank, levelRank);
    moves.push(m);
  };

  const wantType = t => !prevPlay || (prevPlay.bombTier === 0 && prevPlay.type === t);

  // --- Singles ---
  if (wantType('single')) {
    for (const [, list] of byRank.entries()) {
      pushMove([list[0]]);
    }
    if (wMax > 0) pushMove([wilds[0]]);
  }

  // --- Pairs ---
  if (wantType('pair')) {
    for (const [r, list] of byRank.entries()) {
      if (list.length >= 2) pushMove(list.slice(0, 2));
      else if (r <= 14 && list.length === 1 && wMax >= 1) pushMove([list[0], wilds[0]]);
    }
    if (wMax >= 2) pushMove([wilds[0], wilds[1]]);
  }

  // --- Triples ---
  if (wantType('triple')) {
    for (const [r, list] of byRank.entries()) {
      if (r >= 15) continue;
      if (list.length >= 3) pushMove(list.slice(0, 3));
      else if (list.length === 2 && wMax >= 1) pushMove([...list, wilds[0]]);
      else if (list.length === 1 && wMax >= 2) pushMove([list[0], wilds[0], wilds[1]]);
    }
  }

  // --- Full Houses (三带二) ---
  if (wantType('fullhouse')) {
    // Prepare candidate pairs sorted from cheapest to strongest
    const pairOpts = [];
    for (const [r, list] of byRank.entries()) {
      if (list.length >= 2) {
        pairOpts.push({ rank: r, cards: list.slice(0, 2), wUsed: 0, score: (list.length >= 4 ? 100 : list.length === 3 ? 25 : 0) + rankPower(r, levelRank) });
      } else if (r <= 14 && list.length === 1 && wMax >= 1) {
        pairOpts.push({ rank: r, cards: [list[0]], wUsed: 1, score: 45 + rankPower(r, levelRank) });
      }
    }
    pairOpts.sort((a, b) => a.score - b.score);

    for (const [tr, list] of byRank.entries()) {
      if (tr >= 15) continue;
      const tNeed = Math.max(0, 3 - list.length);
      if (tNeed > wMax) continue;
      const tCards = list.slice(0, Math.min(3, list.length));
      // Pick cheapest valid pair kicker
      for (const po of pairOpts) {
        if (po.rank === tr) continue;
        if (tNeed + po.wUsed > wMax) continue;
        const wSlice = wilds.slice(0, tNeed + po.wUsed);
        const combo = [...tCards, ...po.cards, ...wSlice];
        const ev = evaluateHandToBeat(combo, levelRank, prevPlay);
        if (ev && ev.type === 'fullhouse') {
          pushMove(combo, ev);
          break; // cheapest kicker for this triple rank
        }
      }
    }
  }

  // --- Straights (5 cards) ---
  if (wantType('straight')) {
    for (const win of STRAIGHT_WINDOWS) {
      const picked = [];
      let missing = 0;
      for (const r of win.ranks) {
        const list = byRank.get(r);
        if (list && list.length > 0) picked.push(list[0]);
        else missing++;
      }
      if (missing <= wMax) {
        const combo = [...picked, ...wilds.slice(0, missing)];
        const ev = evaluateHandToBeat(combo, levelRank, prevPlay);
        if (ev && (ev.type === 'straight' || ev.type === 'straight_flush')) {
          pushMove(combo, ev);
        }
      }
    }
  }

  // --- Tubes (三连对 / 木板) ---
  if (wantType('tube')) {
    for (const win of TUBE_WINDOWS) {
      const picked = [];
      let missing = 0;
      for (const r of win.ranks) {
        const list = byRank.get(r) || [];
        const take = Math.min(2, list.length);
        for (let i = 0; i < take; i++) picked.push(list[i]);
        missing += (2 - take);
      }
      if (missing <= wMax && picked.length + missing === 6) {
        const combo = [...picked, ...wilds.slice(0, missing)];
        const ev = evaluateHandToBeat(combo, levelRank, prevPlay);
        if (ev && ev.type === 'tube') pushMove(combo, ev);
      }
    }
  }

  // --- Plates (二连三 / 钢板) ---
  if (wantType('plate')) {
    for (const win of PLATE_WINDOWS) {
      const picked = [];
      let missing = 0;
      for (const r of win.ranks) {
        const list = byRank.get(r) || [];
        const take = Math.min(3, list.length);
        for (let i = 0; i < take; i++) picked.push(list[i]);
        missing += (3 - take);
      }
      if (missing <= wMax && picked.length + missing === 6) {
        const combo = [...picked, ...wilds.slice(0, missing)];
        const ev = evaluateHandToBeat(combo, levelRank, prevPlay);
        if (ev && ev.type === 'plate') pushMove(combo, ev);
      }
    }
  }

  // --- Straight Flushes (bombTier = 6) ---
  for (const suit of SUITS) {
    for (const win of STRAIGHT_WINDOWS) {
      const picked = [];
      let missing = 0;
      for (const r of win.ranks) {
        const list = bySuitRank.get(`${suit}:${r}`);
        if (list && list.length > 0) picked.push(list[0]);
        else missing++;
      }
      if (missing <= wMax && picked.length > 0) {
        const combo = [...picked, ...wilds.slice(0, missing)];
        pushMove(combo);
      }
    }
  }

  // --- 4..10-card Bombs ---
  for (const [r, list] of byRank.entries()) {
    if (r >= 15) continue;
    for (let w = 0; w <= wMax; w++) {
      const sz = list.length + w;
      if (sz >= 4) {
        pushMove([...list, ...wilds.slice(0, w)]);
      }
    }
  }

  // --- Four Jokers (天王炸) ---
  const sj = byRank.get(15) || [];
  const bj = byRank.get(16) || [];
  if (sj.length === 2 && bj.length === 2) {
    pushMove([...sj, ...bj]);
  }

  // Sort: cheapest non-bomb plays first, then cheapest bombs
  moves.sort((a, b) => {
    if (a.cost !== b.cost) return a.cost - b.cost;
    if (a.eval.bombTier !== b.eval.bombTier) return a.eval.bombTier - b.eval.bombTier;
    return a.eval.mainPower - b.eval.mainPower;
  });
  return moves;
}

export function getSmartHint(hand, prevPlay, levelRank, cycleIndex = 0) {
  if (!hand || hand.length === 0) return null;
  // If leading and entire remaining hand is a single valid play, always suggest going out!
  if (!prevPlay) {
    const allOut = evaluateHand(hand, levelRank);
    if (allOut) return { cards: hand.slice(), eval: allOut };
  }
  const moves = findBeatingMoves(hand, prevPlay, levelRank);
  if (moves.length === 0) return null;
  if (!prevPlay) {
    // When leading, prefer shedding multi-card non-bomb combos with low cost
    const leadRanked = moves.slice().sort((a, b) => {
      const aBomb = a.eval.bombTier > 0 ? 1 : 0;
      const bBomb = b.eval.bombTier > 0 ? 1 : 0;
      if (aBomb !== bBomb) return aBomb - bBomb;
      const aScore = a.cost - a.cards.length * 9;
      const bScore = b.cost - b.cards.length * 9;
      return aScore - bScore;
    });
    return leadRanked[cycleIndex % leadRanked.length];
  }
  return moves[cycleIndex % moves.length];
}

function chooseAiMove(seat, g) {
  const hand = g.hands[seat];
  if (!hand || hand.length === 0) return null;
  const levelRank = g.levelRank;
  const prevPlay = g.currentTrickPlay;
  const partnerSeat = (seat + 2) % 4;
  const partnerCards = g.hands[partnerSeat].length;
  const opp1Cards = g.hands[(seat + 1) % 4].length;
  const opp2Cards = g.hands[(seat + 3) % 4].length;
  const minOppCards = Math.min(opp1Cards || 99, opp2Cards || 99);

  // Instant win check!
  const wholeEval = evaluateHandToBeat(hand, levelRank, prevPlay);
  if (wholeEval) {
    return { cards: hand.slice(), eval: wholeEval, goingOut: true };
  }

  const moves = findBeatingMoves(hand, prevPlay, levelRank);
  if (moves.length === 0) return null;

  // Case A: Free lead (leading a new trick)
  if (!prevPlay) {
    // If partner is down to 1 or 2 cards (and still active), feed them a low single or pair!
    if (partnerCards === 1) {
      const lowSingle = moves.find(m => m.eval.type === 'single' && m.eval.bombTier === 0 && m.eval.wildUsed === 0);
      if (lowSingle) return lowSingle;
    }
    if (partnerCards === 2) {
      const lowPair = moves.find(m => m.eval.type === 'pair' && m.eval.bombTier === 0 && m.eval.wildUsed === 0);
      if (lowPair) return lowPair;
    }

    // Prefer shedding multi-card non-bomb combos without wasting wilds/bombs
    const nonBombs = moves.filter(m => m.eval.bombTier === 0);
    if (nonBombs.length > 0) {
      nonBombs.sort((a, b) => {
        const scoreA = a.cost - a.cards.length * 10 + (a.eval.mainPower > 13 ? 16 : 0);
        const scoreB = b.cost - b.cards.length * 10 + (b.eval.mainPower > 13 ? 16 : 0);
        return scoreA - scoreB;
      });
      return nonBombs[0];
    }
    return moves[0];
  }

  // Case B: Following a play
  const leaderSeat = g.currentTrickSeat;
  const leaderIsPartner = leaderSeat !== null && (leaderSeat % 2 === seat % 2);

  // Partner cooperation: do NOT hijack partner's strong play or waste bombs on partner!
  if (leaderIsPartner) {
    if (prevPlay.bombTier > 0) return null;
    if (partnerCards <= 5) return null; // let partner race to 头游
    if (prevPlay.count >= 5) return null;
    if (prevPlay.mainPower >= 11) return null;
    // Gently take over a tiny lead only if we can do so cheaply with a natural medium non-bomb
    const gentle = moves.find(m =>
      m.eval.bombTier === 0 &&
      m.eval.wildUsed === 0 &&
      m.eval.mainPower <= 13 &&
      m.cost < 45
    );
    return gentle || null;
  }

  // Following an OPPONENT play
  const nonBombs = moves.filter(m => m.eval.bombTier === 0);
  if (nonBombs.length > 0) {
    // If opponent is dangerously low, aggressively beat even at moderate cost
    if (minOppCards <= 5) return nonBombs[0];
    // Otherwise avoid shattering bombs or wasting 2 wilds on a minor early trick
    const reasonable = nonBombs.find(m => m.cost < 110);
    if (reasonable) return reasonable;
    // If opponent played a big control card (A/级/王), contest it if we can
    if (prevPlay.mainPower >= 14) return nonBombs[0];
  }

  // Consider bombing opponent
  const bombs = moves.filter(m => m.eval.bombTier > 0);
  if (bombs.length > 0) {
    const cheapestBomb = bombs[0];
    // Never waste 天王炸 unless opponent is almost out, we are almost out, or beating a big bomb
    if (cheapestBomb.eval.type === 'tianwang') {
      if (hand.length <= 8 || minOppCards <= 5 || prevPlay.bombTier >= 6) {
        return cheapestBomb;
      }
      return null;
    }
    if (
      minOppCards <= 6 ||
      hand.length <= 9 ||
      prevPlay.count >= 5 ||
      prevPlay.mainPower >= 15 ||
      prevPlay.bombTier > 0
    ) {
      return cheapestBomb;
    }
  }

  return null;
}

// =========================================================================
// 3. Procedural Subtle WebAudio Tactile SFX (Zero External Assets)
// =========================================================================

let audioCtx = null;

function playSfx(kind) {
  if (typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (kind === 'select') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.04);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (kind === 'play') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.08);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'pass') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(175, now + 0.07);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (kind === 'bomb') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.24);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.start(now);
      osc.stop(now + 0.27);
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.connect(g);
        g.connect(audioCtx.destination);
        const t = now + idx * 0.085;
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        o.start(t);
        o.stop(t + 0.25);
      });
    }
  } catch {}
}

// =========================================================================
// 4. Persistence & Rank Progression (localStorage['df.guandan.v1'])
// =========================================================================

function defaultSave() {
  return {
    wins: 0,
    games: 0,
    doubleDowns: 0,
    championships: 0,
    ourLevel: 2,
    oppLevel: 2,
    activeTeam: 0,
    mode: 'fast',
    sortMode: 'rank',
    streak: 0,
    bestStreak: 0,
    totalCoinsEarned: 0,
  };
}

let save = defaultSave();

function loadSave() {
  if (typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      save = { ...defaultSave(), ...parsed };
      save.ourLevel = Math.max(2, Math.min(14, Number(save.ourLevel) || 2));
      save.oppLevel = Math.max(2, Math.min(14, Number(save.oppLevel) || 2));
      save.activeTeam = save.activeTeam === 1 ? 1 : 0;
      save.mode = save.mode === 'classic' ? 'classic' : 'fast';
      save.sortMode = save.sortMode === 'bomb' ? 'bomb' : 'rank';
    }
  } catch {}
}

function persistSave() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {}
}

function getRankTitle(wins = save.wins, championships = save.championships) {
  if (championships >= 1) return '盐城掼蛋王';
  for (const tier of RANK_TITLES) {
    if (wins >= tier.minWins) return tier.title;
  }
  return '茶馆新手';
}

// =========================================================================
// 5. Match State Machine & Speech Cues
// =========================================================================

let deps = {};
let initialized = false;
let modalOpen = false;
let stylesInjected = false;
let backdropEl = null;
let aiTimer = null;
let rulesOpen = false;
let hintCycle = 0;

let game = null;

function createNewRoundState() {
  const levelRank = save.activeTeam === 0 ? save.ourLevel : save.oppLevel;
  const hands = dealHands(save.mode, levelRank);
  // Sort player's hand with user's preferred sortMode
  hands[0] = sortHand(hands[0], levelRank, save.sortMode);

  // Starting player: Team that holds levelRank (or player seat 0 for immediate snappy fun on first game)
  const firstTurn = save.games === 0 ? 0 : (save.activeTeam === 0 ? 0 : 1);

  return {
    phase: 'playing', // 'playing' | 'settled'
    mode: save.mode,
    levelRank,
    hands,
    selectedIds: new Set(),
    turn: firstTurn,
    currentTrickPlay: null, // eval object of current play to beat
    currentTrickCards: [],
    currentTrickSeat: null,
    passedSincePlay: new Set(),
    lastActionBySeat: [null, null, null, null], // { text, isBomb, isPass, cards }
    finishOrder: [],
    bannerNote: firstTurn === 0
      ? `本局打 ${RANK_LABELS[levelRank]}（红桃 ${RANK_LABELS[levelRank]} 逢人配），由你先手出牌`
      : `本局打 ${RANK_LABELS[levelRank]}（红桃 ${RANK_LABELS[levelRank]} 逢人配），赵大爷先手`,
    settlement: null,
    roundSerial: Date.now(),
  };
}

function clearAiTimer() {
  if (aiTimer !== null) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
}

function activeSeats(g) {
  return [0, 1, 2, 3].filter(s => !g.finishOrder.includes(s));
}

function nextActiveSeat(g, fromSeat) {
  for (let step = 1; step <= 4; step++) {
    const s = (fromSeat + step) % 4;
    if (!g.finishOrder.includes(s)) return s;
  }
  return null;
}

function buildSpeechCue(seat, ev, goingOut) {
  const name = SEATS[seat].name;
  if (!ev) {
    const lines = ['要不起，过！', '这手太大，我过。', '先让一手，过！'];
    return `${name}：${lines[(seat + game.roundSerial) % lines.length]}`;
  }
  if (goingOut) {
    const place = ['头游！', '二游出完！', '三游收工！'][game.finishOrder.length] || '出完！';
    return `${name}：${ev.label}，${place}`;
  }
  if (ev.type === 'tianwang') return `${name}：天王炸！全场清台！`;
  if (ev.type === 'straight_flush') return `${name}：同花顺压阵！${ev.label}！`;
  if (ev.bombTier > 0) return `${name}：炸！${ev.label}！`;
  if (ev.type === 'plate') return `${name}：钢板来喽！${ev.label}`;
  if (ev.type === 'tube') return `${name}：木板三连对，${ev.label}`;
  if (ev.type === 'straight') return `${name}：顺子走起！${ev.label}`;
  if (ev.type === 'fullhouse') return `${name}：${ev.label}`;
  return `${name}：${ev.label}`;
}

function executePlay(seat, cards, ev) {
  if (!game || game.phase !== 'playing') return;
  const idSet = new Set(cards.map(c => c.id));
  game.hands[seat] = game.hands[seat].filter(c => !idSet.has(c.id));
  if (seat === 0) {
    game.selectedIds.clear();
    hintCycle = 0;
  }

  const goingOut = game.hands[seat].length === 0;
  const speech = buildSpeechCue(seat, ev, goingOut);

  game.currentTrickPlay = ev;
  game.currentTrickCards = sortHand(cards, game.levelRank, 'rank');
  game.currentTrickSeat = seat;
  game.passedSincePlay = new Set();
  game.lastActionBySeat[seat] = {
    text: speech,
    isBomb: ev.bombTier > 0,
    isPass: false,
    cards: game.currentTrickCards,
  };
  game.bannerNote = speech;

  if (ev.bombTier > 0) playSfx('bomb');
  else playSfx('play');

  if (goingOut && !game.finishOrder.includes(seat)) {
    game.finishOrder.push(seat);
    // Check if round is finished!
    if (checkAndSettleRound()) {
      renderModal();
      return;
    }
  }

  advanceTurnAfterAction(seat);
}

function executePass(seat) {
  if (!game || game.phase !== 'playing') return;
  if (game.currentTrickPlay === null) return; // Cannot pass on free lead

  const speech = buildSpeechCue(seat, null, false);
  game.passedSincePlay.add(seat);
  game.lastActionBySeat[seat] = { text: speech, isBomb: false, isPass: true, cards: [] };
  if (seat === 0) {
    game.selectedIds.clear();
    hintCycle = 0;
  }
  playSfx('pass');
  advanceTurnAfterAction(seat);
}

function advanceTurnAfterAction(actedSeat) {
  const remaining = activeSeats(game);
  if (remaining.length <= 1) {
    if (remaining.length === 1 && !game.finishOrder.includes(remaining[0])) {
      game.finishOrder.push(remaining[0]);
    }
    checkAndSettleRound();
    renderModal();
    return;
  }

  const leader = game.currentTrickSeat;
  const leaderStillActive = !game.finishOrder.includes(leader);

  // Check if everyone else (except leader if active) has passed
  const othersWhoCanAct = remaining.filter(s => s !== leader);
  const allOthersPassed = othersWhoCanAct.every(s => game.passedSincePlay.has(s));

  if (allOthersPassed) {
    // Trick cleared!
    game.currentTrickPlay = null;
    game.currentTrickCards = [];
    game.passedSincePlay = new Set();

    if (leaderStillActive) {
      game.turn = leader;
      game.bannerNote = leader === 0
        ? '三家均不出，由你继续领牌！'
        : `${SEATS[leader].name} 赢得此墩，继续出牌`;
    } else {
      // Authentic Guandan 接风 (Partner inherits lead!)
      const partner = (leader + 2) % 4;
      const windSeat = !game.finishOrder.includes(partner)
        ? partner
        : nextActiveSeat(game, leader);
      game.turn = windSeat;
      const windMsg = windSeat === 0
        ? `对家${SEATS[leader].name}出完无人能压，你获得「接风」出牌权！`
        : `${SEATS[leader].name}出完无人能压，${SEATS[windSeat].name}获得「接风」出牌权！`;
      game.bannerNote = windMsg;
      if (windSeat === 0) deps.toast?.('对家头游，你获得「接风」出牌权！');
    }
  } else {
    // Move to next active seat who hasn't passed (or next active clockwise)
    let nxt = nextActiveSeat(game, actedSeat);
    let guard = 0;
    while (nxt !== null && nxt !== leader && game.passedSincePlay.has(nxt) && guard < 4) {
      nxt = nextActiveSeat(game, nxt);
      guard++;
    }
    game.turn = nxt;
  }

  renderModal();
  scheduleAiIfNeeded();
}

function checkAndSettleRound() {
  if (!game) return false;
  const order = game.finishOrder;
  const team0Done = order.includes(0) && order.includes(2);
  const team1Done = order.includes(1) && order.includes(3);

  if (!team0Done && !team1Done && order.length < 3) return false;

  // Append remaining unfinished players to finishOrder
  for (let s = 0; s < 4; s++) {
    if (!order.includes(s)) order.push(s);
  }

  clearAiTimer();
  game.phase = 'settled';

  const firstSeat = order[0];
  const winTeam = firstSeat % 2;
  const partnerSeat = (firstSeat + 2) % 4;
  const partnerPlace = order.indexOf(partnerSeat); // 1 = 双下, 2 = 单下, 3 = 末游

  let levelUp = 1;
  let resultType = '头游小胜';
  if (partnerPlace === 1) {
    levelUp = 3;
    resultType = '双下大胜';
  } else if (partnerPlace === 2) {
    levelUp = 2;
    resultType = '单下告捷';
  }

  const playerWon = winTeam === 0;
  let coins = 25;
  let xp = 10;
  if (playerWon) {
    if (levelUp === 3) { coins = 260; xp = 65; }
    else if (levelUp === 2) { coins = 160; xp = 40; }
    else { coins = 120; xp = 30; }
  }

  // Update persistent stats & level progression
  save.games += 1;
  let championNow = false;
  if (playerWon) {
    save.wins += 1;
    save.streak += 1;
    if (save.streak > save.bestStreak) save.bestStreak = save.streak;
    if (levelUp === 3) save.doubleDowns += 1;
    const prevLvl = save.ourLevel;
    if (prevLvl >= 14) {
      save.championships += 1;
      save.ourLevel = 2;
      save.oppLevel = 2;
      championNow = true;
    } else {
      save.ourLevel = Math.min(14, prevLvl + levelUp);
    }
    save.activeTeam = 0;
  } else {
    save.streak = 0;
    const prevLvl = save.oppLevel;
    if (prevLvl >= 14) {
      save.ourLevel = 2;
      save.oppLevel = 2;
    } else {
      save.oppLevel = Math.min(14, prevLvl + levelUp);
    }
    save.activeTeam = 1;
  }
  save.totalCoinsEarned += coins;
  persistSave();

  try {
    deps.grantFishingReward?.({ coins, xp });
  } catch {}

  if (playerWon) playSfx('win');

  const nextLevel = save.activeTeam === 0 ? save.ourLevel : save.oppLevel;
  game.settlement = {
    playerWon,
    winTeam,
    resultType: championNow ? '通关打过A！' : (playerWon ? resultType : `对方${resultType}`),
    levelUp,
    coins,
    xp,
    championNow,
    nextLevel,
    nextTeamLabel: save.activeTeam === 0 ? '我方' : '对方',
    order: order.slice(),
  };

  deps.toast?.(
    playerWon
      ? `掼蛋${game.settlement.resultType}！获得 +${coins} 渔币，下局打 ${RANK_LABELS[nextLevel]}`
      : `本局惜败，获茶馆鼓励奖 +${coins} 渔币`
  );
  return true;
}

function scheduleAiIfNeeded() {
  clearAiTimer();
  if (!modalOpen || !game || game.phase !== 'playing') return;
  if (game.turn === 0 || game.turn === null) return;

  const actingSeat = game.turn;
  aiTimer = setTimeout(() => {
    aiTimer = null;
    if (!modalOpen || !game || game.phase !== 'playing' || game.turn !== actingSeat) return;
    const move = chooseAiMove(actingSeat, game);
    if (move) executePlay(actingSeat, move.cards, move.eval);
    else executePass(actingSeat);
  }, 680);
}

// =========================================================================
// 6. Player Interactions
// =========================================================================

function getSelectedCards() {
  if (!game) return [];
  return game.hands[0].filter(c => game.selectedIds.has(c.id));
}

function playerPlaySelected() {
  if (!game || game.phase !== 'playing' || game.turn !== 0) return;
  const selected = getSelectedCards();
  if (selected.length === 0) {
    deps.toast?.('请先点选要出的牌，或点击「智能提示」');
    return;
  }
  const ev = evaluateHandToBeat(selected, game.levelRank, game.currentTrickPlay);
  if (!ev) {
    const baseEval = evaluateHand(selected, game.levelRank);
    if (!baseEval) deps.toast?.('所选牌型不合法，试试点「智能提示」');
    else deps.toast?.(`${baseEval.label} 压不过桌面当前牌型`);
    return;
  }
  executePlay(0, selected, ev);
}

function playerPass() {
  if (!game || game.phase !== 'playing' || game.turn !== 0) return;
  if (!game.currentTrickPlay) {
    deps.toast?.('当前是你领牌，请选择任意合法牌型出牌');
    return;
  }
  executePass(0);
}

function playerHint() {
  if (!game || game.phase !== 'playing' || game.turn !== 0) return;
  const hint = getSmartHint(game.hands[0], game.currentTrickPlay, game.levelRank, hintCycle);
  if (!hint) {
    game.selectedIds.clear();
    deps.toast?.('手里暂无能压过上家的牌型，点击「不出 / 过」');
    renderModal();
    return;
  }
  hintCycle += 1;
  game.selectedIds = new Set(hint.cards.map(c => c.id));
  playSfx('select');
  renderModal();
}

function toggleSortMode() {
  save.sortMode = save.sortMode === 'rank' ? 'bomb' : 'rank';
  persistSave();
  if (game) {
    game.hands[0] = sortHand(game.hands[0], game.levelRank, save.sortMode);
  }
  playSfx('select');
  renderModal();
}

function switchGameMode(newMode) {
  if (save.mode === newMode) return;
  save.mode = newMode === 'classic' ? 'classic' : 'fast';
  persistSave();
  startNewRound();
  deps.toast?.(save.mode === 'classic' ? '已切换：盐城经典 27 张掼蛋' : '已切换：大丰极速 18 张掼蛋');
}

function startNewRound() {
  clearAiTimer();
  hintCycle = 0;
  game = createNewRoundState();
  renderModal();
  scheduleAiIfNeeded();
}

// =========================================================================
// 7. Apple DESIGN.md Light-First UI & Crisp Geometric SVG Suit Icons
// =========================================================================

const SVG_CLOSE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
const SVG_TEA = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12v5a6 6 0 0 1-12 0V9Z"/><path d="M16 10h2.5a2.5 2.5 0 0 1 0 5H16"/><path d="M7 5.5c0-1 .8-1.5.8-2.5M11 5.5c0-1 .8-1.5.8-2.5"/></svg>`;
const SVG_SPARK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>`;
const SVG_SORT = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M7 12h10M10 17h4"/></svg>`;
const SVG_INFO = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>`;
const SVG_CROWN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l2-9 5 4 2-6 2 6 5-4 2 9H3Z"/><path d="M4 20h16"/></svg>`;

function suitSvg(suit, size = 14) {
  if (suit === 'H') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.2 4.2 13.6a5.2 5.2 0 0 1 7.4-7.4L12 6.6l.4-.4a5.2 5.2 0 0 1 7.4 7.4L12 21.2Z"/></svg>`;
  }
  if (suit === 'D') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.4 20.6 12 12 21.6 3.4 12 12 2.4Z"/></svg>`;
  }
  if (suit === 'S') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5C8 7.4 4 10.6 4 14.3a4.4 4.4 0 0 0 7.1 3.4c-.3 1.5-.9 2.7-2.1 3.8h6c-1.2-1.1-1.8-2.3-2.1-3.8a4.4 4.4 0 0 0 7.1-3.4c0-3.7-4-6.9-8-11.8Z"/></svg>`;
  }
  if (suit === 'C') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7.4" r="4"/><circle cx="7.4" cy="13.2" r="4"/><circle cx="16.6" cy="13.2" r="4"/><path d="M11 14h2l1.6 7.5H9.4L11 14Z"/></svg>`;
  }
  return '';
}

function renderCardHtml(card, levelRank, opts = {}) {
  const { selected = false, mini = false, interactive = false } = opts;
  const wild = isWildcard(card, levelRank);
  const isLevel = card.rank === levelRank;
  const isRed = card.suit === 'H' || card.suit === 'D' || card.rank === 16;
  const isJoker = card.rank >= 15;
  const rankText = isJoker ? (card.rank === 16 ? '大' : '小') : RANK_LABELS[card.rank];
  const subText = isJoker ? '王' : '';

  const cls = [
    'gd-card',
    mini ? 'is-mini' : '',
    isRed ? 'is-red' : 'is-black',
    wild ? 'is-wild' : (isLevel ? 'is-level' : ''),
    selected ? 'is-selected' : '',
    interactive ? 'is-interactive' : '',
  ].filter(Boolean).join(' ');

  const cornerPip = isJoker
    ? `<span class="gd-joker-sub">${subText}</span>`
    : `<span class="gd-pip-sm">${suitSvg(card.suit, mini ? 10 : 12)}</span>`;

  const centerArt = isJoker
    ? `<div class="gd-joker-center">${card.rank === 16 ? '大王' : '小王'}</div>`
    : `<div class="gd-pip-lg">${suitSvg(card.suit, mini ? 18 : 26)}</div>`;

  const badge = wild
    ? `<span class="gd-wild-tag">逢人配</span>`
    : (isLevel ? `<span class="gd-level-tag">级牌</span>` : '');

  return `<button type="button" class="${cls}" ${interactive ? `data-card-id="${card.id}"` : 'tabindex="-1"'} aria-pressed="${selected ? 'true' : 'false'}">
    <span class="gd-card-corner">
      <span class="gd-card-rank">${esc(rankText)}</span>
      ${cornerPip}
    </span>
    ${centerArt}
    ${badge}
  </button>`;
}

function injectStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'df-guandan-styles';
  style.textContent = `
    .gd-backdrop {
      position: fixed;
      inset: 0;
      z-index: 66;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      background: rgba(245, 245, 247, 0.58);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      color: #1d1d1f;
      box-sizing: border-box;
      user-select: none;
    }
    .gd-backdrop * { box-sizing: border-box; }
    .gd-modal {
      width: min(1060px, 100%);
      height: min(92vh, 770px);
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 22px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.09), 0 1px 3px rgba(0, 0, 0, 0.04);
      overflow: hidden;
      position: relative;
    }
    .gd-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 20px;
      background: #ffffff;
      border-bottom: 1px solid #e5e5ea;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .gd-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .gd-brand-icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: #f5f5f7;
      border: 1px solid #e5e5ea;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #1d1d1f;
      flex-shrink: 0;
    }
    .gd-kicker {
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #6e6e73;
      line-height: 1.2;
    }
    .gd-title {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #1d1d1f;
      line-height: 1.25;
    }
    .gd-head-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .gd-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 30px;
      padding: 0 11px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e5e5ea;
      font-size: 12px;
      font-weight: 500;
      color: #1d1d1f;
      white-space: nowrap;
    }
    .gd-pill.is-wild-pill {
      background: #fffaf0;
      border-color: #e6c98a;
      color: #8a5a0a;
      font-weight: 600;
    }
    .gd-seg {
      display: inline-flex;
      background: #f5f5f7;
      border: 1px solid #e5e5ea;
      border-radius: 999px;
      padding: 2px;
      gap: 2px;
    }
    .gd-seg button {
      border: none;
      background: transparent;
      color: #6e6e73;
      font-size: 12px;
      font-weight: 500;
      padding: 4px 10px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 0.15s, color 0.15s;
    }
    .gd-seg button.is-active {
      background: #ffffff;
      color: #1d1d1f;
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
    }
    .gd-icon-btn {
      width: 32px;
      height: 32px;
      border-radius: 999px;
      border: 1px solid #e5e5ea;
      background: #f5f5f7;
      color: #1d1d1f;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s;
    }
    .gd-icon-btn:hover { background: #e8e8ed; }

    /* Sunlit Warm-Sage Felt Table */
    .gd-body {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      padding: 14px 18px 0;
      background: #f5f5f7;
      gap: 12px;
    }
    .gd-table {
      flex: 1;
      min-height: 250px;
      background: #eef3ef;
      border: 1px solid #d7e2da;
      border-radius: 18px;
      padding: 14px 16px;
      display: grid;
      grid-template-rows: auto 1fr;
      grid-template-columns: 168px 1fr 168px;
      gap: 10px 12px;
      position: relative;
      overflow: hidden;
    }
    .gd-seat-top {
      grid-column: 1 / 4;
      grid-row: 1;
      display: flex;
      justify-content: center;
    }
    .gd-seat-left {
      grid-column: 1;
      grid-row: 2;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
    }
    .gd-seat-right {
      grid-column: 3;
      grid-row: 2;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-end;
    }
    .gd-arena {
      grid-column: 2;
      grid-row: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      min-width: 0;
    }
    .gd-player-chip {
      background: #ffffff;
      border: 1px solid #dbe4dd;
      border-radius: 14px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 2px 8px rgba(29, 29, 31, 0.04);
      max-width: 100%;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .gd-player-chip.is-turn {
      border-color: #0066cc;
      box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.14);
    }
    .gd-player-chip.is-finished {
      background: #f5f5f7;
      border-color: #d2d2d7;
    }
    .gd-avatar {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #d2d2d7;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 600;
      color: #1d1d1f;
      flex-shrink: 0;
    }
    .gd-avatar.is-partner {
      background: #ebf3fc;
      border-color: #b7d4f5;
      color: #0066cc;
    }
    .gd-pmeta { min-width: 0; }
    .gd-pname {
      font-size: 13px;
      font-weight: 600;
      color: #1d1d1f;
      display: flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .gd-ptag {
      font-size: 10px;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 999px;
      background: #f5f5f7;
      color: #6e6e73;
    }
    .gd-ptag.is-partner {
      background: #ebf3fc;
      color: #0066cc;
    }
    .gd-pcount {
      font-size: 12px;
      color: #6e6e73;
      margin-top: 1px;
    }
    .gd-pcount strong {
      color: #1d1d1f;
      font-weight: 600;
    }
    .gd-pcount.is-low strong { color: #d92d20; }
    .gd-speech {
      margin-top: 6px;
      background: #ffffff;
      border: 1px solid #dbe4dd;
      border-radius: 10px;
      padding: 5px 10px;
      font-size: 12px;
      color: #1d1d1f;
      max-width: 164px;
      line-height: 1.35;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
    }
    .gd-speech.is-pass { color: #6e6e73; }
    .gd-speech.is-bomb {
      background: #fff5f5;
      border-color: #f3bcbc;
      color: #b42318;
      font-weight: 600;
    }
    .gd-top-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: center;
    }
    .gd-top-wrap .gd-speech { margin-top: 0; max-width: 260px; }

    /* Center Played Cards Arena */
    .gd-banner {
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid #d7e2da;
      border-radius: 999px;
      padding: 5px 14px;
      font-size: 12px;
      font-weight: 500;
      color: #1d1d1f;
      max-width: 100%;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .gd-trick-cards {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 86px;
      padding: 4px 8px;
    }
    .gd-trick-cards .gd-card.is-mini {
      margin-left: -18px;
    }
    .gd-trick-cards .gd-card.is-mini:first-child { margin-left: 0; }
    .gd-trick-empty {
      font-size: 13px;
      color: #5c6b60;
      background: rgba(255, 255, 255, 0.65);
      border: 1px dashed #bfd0c3;
      border-radius: 12px;
      padding: 14px 22px;
    }
    .gd-trick-meta {
      font-size: 12px;
      font-weight: 600;
      color: #3a4a3e;
      background: rgba(255, 255, 255, 0.86);
      border: 1px solid #d7e2da;
      padding: 3px 12px;
      border-radius: 999px;
    }
    .gd-trick-meta.is-bomb {
      background: #fff5f5;
      border-color: #f3bcbc;
      color: #b42318;
    }

    /* Bottom Player Dock (Pure White) */
    .gd-dock {
      background: #ffffff;
      border-top: 1px solid #e5e5ea;
      padding: 12px 20px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex-shrink: 0;
    }
    .gd-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .gd-eval-chip {
      font-size: 12px;
      font-weight: 500;
      color: #6e6e73;
      background: #f5f5f7;
      border: 1px solid #e5e5ea;
      border-radius: 999px;
      padding: 5px 12px;
      max-width: 340px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gd-eval-chip.is-valid {
      background: #ebf3fc;
      border-color: #b7d4f5;
      color: #0066cc;
      font-weight: 600;
    }
    .gd-eval-chip.is-invalid {
      background: #fff5f5;
      border-color: #f3bcbc;
      color: #b42318;
    }
    .gd-btn-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .gd-btn {
      height: 36px;
      padding: 0 15px;
      border-radius: 999px;
      border: 1px solid #d2d2d7;
      background: #f5f5f7;
      color: #1d1d1f;
      font-size: 13px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, opacity 0.15s, transform 0.12s;
    }
    .gd-btn:hover:not(:disabled) { background: #e8e8ed; }
    .gd-btn:active:not(:disabled) { transform: scale(0.98); }
    .gd-btn:disabled { opacity: 0.42; cursor: not-allowed; }
    .gd-btn.is-hint {
      background: #ffffff;
      border-color: #0066cc;
      color: #0066cc;
      font-weight: 600;
    }
    .gd-btn.is-hint:hover:not(:disabled) { background: #f0f6fc; }
    .gd-btn.is-primary {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
      font-weight: 600;
      padding: 0 22px;
    }
    .gd-btn.is-primary:hover:not(:disabled) { background: #0055b3; }

    /* Fanned Player Hand Rail */
    .gd-hand-wrap {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      min-height: 114px;
      padding: 18px 8px 2px;
      overflow-x: auto;
      overflow-y: visible;
    }
    .gd-hand {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding: 0 12px;
    }
    .gd-card {
      position: relative;
      width: 66px;
      height: 94px;
      border-radius: 10px;
      background: #ffffff;
      border: 1px solid #d2d2d7;
      box-shadow: 0 2px 6px rgba(29, 29, 31, 0.08);
      padding: 6px 6px 5px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: left;
      flex-shrink: 0;
      transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
    }
    .gd-hand .gd-card {
      margin-left: var(--gd-overlap, -24px);
    }
    .gd-hand .gd-card:first-child { margin-left: 0; }
    .gd-card.is-interactive { cursor: pointer; }
    .gd-card.is-interactive:hover {
      transform: translateY(-7px);
      z-index: 2;
    }
    .gd-card.is-selected {
      transform: translateY(-18px) !important;
      border: 2px solid #0066cc;
      box-shadow: 0 8px 18px rgba(0, 102, 204, 0.22);
      z-index: 3;
    }
    .gd-card.is-red { color: #d92d20; }
    .gd-card.is-black { color: #1d1d1f; }
    .gd-card.is-level {
      border-color: #9bc0eb;
      background: #fafdff;
    }
    .gd-card.is-wild {
      border: 1.5px solid #c98a18;
      background: #fffaf0;
      box-shadow: 0 2px 10px rgba(201, 138, 24, 0.18);
    }
    .gd-card.is-mini {
      width: 52px;
      height: 74px;
      border-radius: 8px;
      padding: 4px 5px;
      pointer-events: none;
    }
    .gd-card-corner {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 18px;
      line-height: 1;
      gap: 2px;
    }
    .gd-card-rank {
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.04em;
    }
    .gd-card.is-mini .gd-card-rank { font-size: 13px; }
    .gd-joker-sub {
      font-size: 11px;
      font-weight: 700;
    }
    .gd-pip-sm {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .gd-pip-lg {
      position: absolute;
      right: 8px;
      bottom: 12px;
      opacity: 0.9;
      display: flex;
    }
    .gd-card.is-mini .gd-pip-lg { right: 6px; bottom: 8px; }
    .gd-joker-center {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 0.08em;
      padding-left: 10px;
    }
    .gd-card.is-mini .gd-joker-center { font-size: 12px; padding-left: 8px; }
    .gd-wild-tag {
      position: absolute;
      left: 4px;
      right: 4px;
      bottom: 4px;
      text-align: center;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 1px 0;
      border-radius: 4px;
      background: #c98a18;
      color: #ffffff;
      line-height: 1.25;
    }
    .gd-level-tag {
      position: absolute;
      right: 4px;
      top: 4px;
      font-size: 9px;
      font-weight: 700;
      padding: 1px 4px;
      border-radius: 4px;
      background: #ebf3fc;
      color: #0066cc;
      line-height: 1.2;
    }
    .gd-card.is-mini .gd-wild-tag { font-size: 8px; bottom: 2px; }
    .gd-card.is-mini .gd-level-tag { display: none; }

    /* Settlement & Rules Overlay */
    .gd-overlay {
      position: absolute;
      inset: 0;
      background: rgba(245, 245, 247, 0.78);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 10;
    }
    .gd-card-dialog {
      width: min(460px, 100%);
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 20px;
      padding: 22px 24px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.12);
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .gd-dialog-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .gd-dialog-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #1d1d1f;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .gd-rank-list {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .gd-rank-row {
      background: #f5f5f7;
      border: 1px solid #e5e5ea;
      border-radius: 12px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
    }
    .gd-rank-row.is-ours {
      background: #ebf3fc;
      border-color: #b7d4f5;
    }
    .gd-reward-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #f5f5f7;
      border: 1px solid #e5e5ea;
      border-radius: 12px;
      padding: 10px 14px;
      font-size: 13px;
    }
    .gd-reward-strip strong { color: #0066cc; font-size: 15px; }
    .gd-rules-list {
      margin: 0;
      padding-left: 18px;
      font-size: 13px;
      color: #424245;
      line-height: 1.6;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    @media (max-width: 780px) {
      .gd-backdrop { padding: 8px; }
      .gd-modal { height: 96vh; border-radius: 16px; }
      .gd-head { padding: 10px 12px; }
      .gd-table {
        grid-template-columns: 112px 1fr 112px;
        padding: 10px;
      }
      .gd-card { width: 54px; height: 78px; }
      .gd-hand-wrap { min-height: 98px; }
      .gd-dock { padding: 10px 12px 12px; }
    }
  `;
  document.head.appendChild(style);
}

function renderSeatChip(seat) {
  const info = SEATS[seat];
  const count = game.hands[seat].length;
  const finishIdx = game.finishOrder.indexOf(seat);
  const placeLabels = ['头游', '二游', '三游', '末游'];
  const isTurn = game.phase === 'playing' && game.turn === seat;
  const isPartner = info.team === 0;
  const action = game.lastActionBySeat[seat];

  const chip = `<div class="gd-player-chip ${isTurn ? 'is-turn' : ''} ${finishIdx >= 0 ? 'is-finished' : ''}">
    <div class="gd-avatar ${isPartner ? 'is-partner' : ''}">${esc(info.short)}</div>
    <div class="gd-pmeta">
      <div class="gd-pname">
        <span>${esc(info.name)}</span>
        <span class="gd-ptag ${isPartner ? 'is-partner' : ''}">${isPartner ? '对家' : '对手'}</span>
      </div>
      <div class="gd-pcount ${count > 0 && count <= 5 ? 'is-low' : ''}">
        ${finishIdx >= 0 ? `<strong>${placeLabels[finishIdx]}</strong> · 已出完` : `剩余 <strong>${count}</strong> 张`}
      </div>
    </div>
  </div>`;

  const speech = action
    ? `<div class="gd-speech ${action.isPass ? 'is-pass' : ''} ${action.isBomb ? 'is-bomb' : ''}">${esc(action.text)}</div>`
    : '';

  return { chip, speech };
}

function renderModal() {
  if (!backdropEl || !game) return;

  const lvlLabel = RANK_LABELS[game.levelRank];
  const rankTitle = getRankTitle();
  const myHand = game.hands[0];
  const selected = getSelectedCards();
  const isMyTurn = game.phase === 'playing' && game.turn === 0;

  let evalText = isMyTurn
    ? (game.currentTrickPlay ? '轮到你出牌：请压过桌面牌型或点「不出 / 过」' : '轮到你领牌：可出任意合法牌型')
    : (game.phase === 'playing' ? `等待 ${SEATS[game.turn]?.name || ''} 思考出牌...` : '本局已结算');
  let evalClass = '';
  let canPlayNow = false;

  if (selected.length > 0) {
    const beatEv = evaluateHandToBeat(selected, game.levelRank, game.currentTrickPlay);
    if (beatEv && isMyTurn) {
      evalText = `已选 ${selected.length} 张 · ${beatEv.label}（可出）`;
      evalClass = 'is-valid';
      canPlayNow = true;
    } else {
      const baseEv = evaluateHand(selected, game.levelRank);
      if (baseEv) {
        evalText = isMyTurn
          ? `已选 ${selected.length} 张 · ${baseEv.label}（压不过当前牌）`
          : `已选 ${selected.length} 张 · ${baseEv.label}`;
        evalClass = isMyTurn ? 'is-invalid' : '';
      } else {
        evalText = `已选 ${selected.length} 张 · 牌型不合法`;
        evalClass = 'is-invalid';
      }
    }
  }

  // Dynamic card overlap so 18 or 27 cards stay clean and legible on one horizontal row
  const overlap = myHand.length > 21 ? -34 : myHand.length > 15 ? -26 : myHand.length > 10 ? -18 : -8;

  const topSeat = renderSeatChip(2);
  const leftSeat = renderSeatChip(3);
  const rightSeat = renderSeatChip(1);

  const trickHtml = game.currentTrickCards.length > 0
    ? `<div class="gd-trick-cards">${game.currentTrickCards.map(c => renderCardHtml(c, game.levelRank, { mini: true })).join('')}</div>
       <div class="gd-trick-meta ${game.currentTrickPlay?.bombTier > 0 ? 'is-bomb' : ''}">
         ${esc(SEATS[game.currentTrickSeat]?.name || '')} · ${esc(game.currentTrickPlay?.label || '')}
       </div>`
    : `<div class="gd-trick-empty">${isMyTurn ? '新的一墩 · 由你任意领牌' : '新的一墩 · 等待领牌'}</div>`;

  let overlayHtml = '';
  if (game.phase === 'settled' && game.settlement) {
    const s = game.settlement;
    const placeNames = ['头游', '二游', '三游', '末游'];
    overlayHtml = `<div class="gd-overlay">
      <div class="gd-card-dialog">
        <div class="gd-dialog-head">
          <h3 class="gd-dialog-title">${SVG_CROWN}<span>${esc(s.resultType)}</span></h3>
          <span class="gd-pill">${s.playerWon ? `我方升 ${s.levelUp} 级` : `对方升 ${s.levelUp} 级`}</span>
        </div>
        <div class="gd-rank-list">
          ${s.order.map((seatId, idx) => `
            <div class="gd-rank-row ${seatId % 2 === 0 ? 'is-ours' : ''}">
              <span>${placeNames[idx]}</span>
              <strong>${esc(SEATS[seatId].name)}</strong>
            </div>
          `).join('')}
        </div>
        <div class="gd-reward-strip">
          <span>老城茶馆彩头 · 下局 ${esc(s.nextTeamLabel)}打 ${esc(RANK_LABELS[s.nextLevel])}</span>
          <strong>+${s.coins} 渔币</strong>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="gd-btn" data-action="close">先逛街</button>
          <button type="button" class="gd-btn is-primary" data-action="new-round">再来一局</button>
        </div>
      </div>
    </div>`;
  } else if (rulesOpen) {
    overlayHtml = `<div class="gd-overlay">
      <div class="gd-card-dialog">
        <div class="gd-dialog-head">
          <h3 class="gd-dialog-title">${SVG_INFO}<span>盐城地道掼蛋规则</span></h3>
          <button type="button" class="gd-icon-btn" data-action="toggle-rules" aria-label="关闭规则">${SVG_CLOSE}</button>
        </div>
        <ul class="gd-rules-list">
          <li><strong>两副牌四人组队</strong>：你与北座「对家王叔」为我方，先出完牌者夺「头游」。头游+二游为<strong>双下（升3级/+260渔币）</strong>，头游+三游为<strong>单下（升2级/+160渔币）</strong>，头游+末游<strong>升1级/+120渔币</strong>。</li>
          <li><strong>级牌与红桃「逢人配」</strong>：当前级牌（2 至 A）大于 A、小于小王；两张<strong>红桃级牌</strong>为万能百搭「逢人配」，可配除大小王外的任意花色点数（可凑炸弹、同花顺、钢板、三连对）。</li>
          <li><strong>炸弹大小顺序</strong>：4张炸弹 &lt; 5张炸弹 &lt; <strong>同花顺（5张同花色顺子）</strong> &lt; 6张炸弹 &lt; 7张炸弹 &lt; 8张炸弹 &lt; <strong>天王炸（四王最大）</strong>。</li>
          <li><strong>地道接风</strong>：当对家出完最后一手且无人压过时，由你接管出牌权。快捷操作：<strong>Space</strong> 智能提示，<strong>Enter</strong> 出牌，<strong>P</strong> 不出。</li>
        </ul>
        <div style="display:flex;justify-content:flex-end;">
          <button type="button" class="gd-btn is-primary" data-action="toggle-rules">明白了</button>
        </div>
      </div>
    </div>`;
  }

  backdropEl.innerHTML = `<div class="gd-modal" role="dialog" aria-modal="true" aria-label="老城茶馆盐城地道掼蛋">
    <div class="gd-head">
      <div class="gd-brand">
        <div class="gd-brand-icon">${SVG_TEA}</div>
        <div>
          <div class="gd-kicker">LAOCHENG TEAHOUSE · YANCHENG GUANDAN</div>
          <h2 class="gd-title">老城茶馆 · 盐城地道掼蛋</h2>
        </div>
      </div>
      <div class="gd-head-right">
        <span class="gd-pill">我方打 ${esc(RANK_LABELS[save.ourLevel])} · 对方打 ${esc(RANK_LABELS[save.oppLevel])}</span>
        <span class="gd-pill is-wild-pill">级牌 ${esc(lvlLabel)} · 红桃${esc(lvlLabel)}逢人配</span>
        <div class="gd-seg" role="group" aria-label="牌局模式">
          <button type="button" class="${save.mode === 'fast' ? 'is-active' : ''}" data-mode="fast">极速18张</button>
          <button type="button" class="${save.mode === 'classic' ? 'is-active' : ''}" data-mode="classic">经典27张</button>
        </div>
        <span class="gd-pill">${esc(rankTitle)} · ${save.wins}胜/${save.games}局</span>
        <button type="button" class="gd-icon-btn" data-action="toggle-rules" title="掼蛋规则" aria-label="掼蛋规则">${SVG_INFO}</button>
        <button type="button" class="gd-icon-btn" data-action="close" title="离开茶馆" aria-label="关闭">${SVG_CLOSE}</button>
      </div>
    </div>

    <div class="gd-body">
      <div class="gd-table">
        <div class="gd-seat-top">
          <div class="gd-top-wrap">
            ${topSeat.chip}
            ${topSeat.speech}
          </div>
        </div>

        <div class="gd-seat-left">
          ${leftSeat.chip}
          ${leftSeat.speech}
        </div>

        <div class="gd-arena">
          <div class="gd-banner">${esc(game.bannerNote)}</div>
          ${trickHtml}
        </div>

        <div class="gd-seat-right">
          ${rightSeat.chip}
          ${rightSeat.speech}
        </div>
      </div>
    </div>

    <div class="gd-dock">
      <div class="gd-controls">
        <div class="gd-eval-chip ${evalClass}">${esc(evalText)}</div>
        <div class="gd-btn-row">
          <button type="button" class="gd-btn" data-action="sort">
            ${SVG_SORT}<span>理牌：${save.sortMode === 'rank' ? '按点数' : '按炸弹'}</span>
          </button>
          <button type="button" class="gd-btn" data-action="clear" ${selected.length === 0 ? 'disabled' : ''}>重选</button>
          <button type="button" class="gd-btn is-hint" data-action="hint" ${!isMyTurn ? 'disabled' : ''}>
            ${SVG_SPARK}<span>智能提示</span>
          </button>
          <button type="button" class="gd-btn" data-action="pass" ${!isMyTurn || !game.currentTrickPlay ? 'disabled' : ''}>不出 / 过</button>
          <button type="button" class="gd-btn is-primary" data-action="play" ${!canPlayNow ? 'disabled' : ''}>出牌</button>
        </div>
      </div>

      <div class="gd-hand-wrap">
        <div class="gd-hand" style="--gd-overlap: ${overlap}px">
          ${myHand.length > 0
            ? myHand.map(c => renderCardHtml(c, game.levelRank, { selected: game.selectedIds.has(c.id), interactive: true })).join('')
            : `<div style="font-size:13px;color:#6e6e73;padding:24px 0;">你的手牌已全部出完，正在观战收官...</div>`}
        </div>
      </div>
    </div>

    ${overlayHtml}
  </div>`;
}

function handleBackdropClick(e) {
  if (e.target === backdropEl) {
    closeGuandan();
    return;
  }
  const cardBtn = e.target.closest('[data-card-id]');
  if (cardBtn && game && game.phase === 'playing') {
    const id = Number(cardBtn.getAttribute('data-card-id'));
    if (game.selectedIds.has(id)) game.selectedIds.delete(id);
    else game.selectedIds.add(id);
    playSfx('select');
    renderModal();
    return;
  }
  const modeBtn = e.target.closest('[data-mode]');
  if (modeBtn) {
    switchGameMode(modeBtn.getAttribute('data-mode'));
    return;
  }
  const actBtn = e.target.closest('[data-action]');
  if (!actBtn) return;
  const action = actBtn.getAttribute('data-action');
  if (action === 'close') closeGuandan();
  else if (action === 'play') playerPlaySelected();
  else if (action === 'pass') playerPass();
  else if (action === 'hint') playerHint();
  else if (action === 'sort') toggleSortMode();
  else if (action === 'clear') {
    if (game) { game.selectedIds.clear(); renderModal(); }
  } else if (action === 'new-round') startNewRound();
  else if (action === 'toggle-rules') {
    rulesOpen = !rulesOpen;
    renderModal();
  }
}

function handleKeyDown(e) {
  if (!modalOpen) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    if (rulesOpen) {
      rulesOpen = false;
      renderModal();
    } else {
      closeGuandan();
    }
    return;
  }
  if (rulesOpen || !game || game.phase !== 'playing' || game.turn !== 0) return;
  if (e.code === 'Space') {
    e.preventDefault();
    e.stopPropagation();
    playerHint();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    e.stopPropagation();
    playerPlaySelected();
  } else if (e.key === 'p' || e.key === 'P') {
    e.preventDefault();
    e.stopPropagation();
    playerPass();
  }
}

function ensureBackdrop() {
  if (typeof document === 'undefined') return null;
  injectStyles();
  if (!backdropEl) {
    backdropEl = document.createElement('div');
    backdropEl.id = 'dfGuandanModal';
    backdropEl.className = 'gd-backdrop';
    backdropEl.hidden = true;
    backdropEl.addEventListener('click', handleBackdropClick);
    document.body.appendChild(backdropEl);
  }
  return backdropEl;
}

// =========================================================================
// 8. Public API
// =========================================================================

export function initGuandan(options = {}) {
  deps = { ...deps, ...options };
  if (!initialized) {
    initialized = true;
    loadSave();
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', handleKeyDown, true);
    }
  }
  return guandanState();
}

export function openGuandan() {
  if (!initialized) initGuandan();
  const el = ensureBackdrop();
  if (!el) return;
  modalOpen = true;
  rulesOpen = false;
  el.hidden = false;
  if (!game || game.phase === 'settled') {
    game = createNewRoundState();
  }
  renderModal();
  scheduleAiIfNeeded();
  try { deps.onOpen?.(); } catch {}
}

export function closeGuandan() {
  if (!modalOpen) return;
  modalOpen = false;
  rulesOpen = false;
  clearAiTimer();
  if (backdropEl) backdropEl.hidden = true;
  try { deps.onClose?.(); } catch {}
}

export function guandanModalOpen() {
  return modalOpen;
}

export function guandanState() {
  return {
    open: modalOpen,
    mode: save.mode,
    sortMode: save.sortMode,
    ourLevel: save.ourLevel,
    oppLevel: save.oppLevel,
    levelRank: game ? game.levelRank : (save.activeTeam === 0 ? save.ourLevel : save.oppLevel),
    wins: save.wins,
    games: save.games,
    doubleDowns: save.doubleDowns,
    championships: save.championships,
    streak: save.streak,
    bestStreak: save.bestStreak,
    rankTitle: getRankTitle(),
    phase: game ? game.phase : 'idle',
    turn: game ? game.turn : null,
  };
}
