// Real-time Web Audio lookahead sequencer & local audio player for Dafeng Roam.
// 100% offline procedural multi-instrument synthesis + local MP3/FLAC/WAV import.

const STORAGE_KEY = 'df.music.v2';
const DEFAULT_TRACK = 'xusong_rain';
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.12;
const LOOPS_BEFORE_CYCLE = 2;

// Legacy track ID compatibility mapping (preserves old saves / external callers)
const LEGACY_MAP = {
  campus: 'xuliang_campus',
  park: 'wangsulong_sweet',
  night: 'wangsulong_star',
};

// ── Pitch & Music Theory Utilities ──────────────────────────────────────────

const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function n(name) {
  if (typeof name === 'number') return name;
  if (!name) return null;
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(String(name).trim());
  if (!m) return null;
  let semi = NOTE_BASE[m[1].toUpperCase()];
  if (m[2] === '#') semi += 1;
  else if (m[2] === 'b') semi -= 1;
  return (parseInt(m[3], 10) + 1) * 12 + semi;
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function chordNotes(list) {
  return list.map(n).filter(v => v != null);
}

// Convert compact [stepOffsetWithinBar, noteName, durInSteps, vel?] events into a map by global 16th step
function compileSection(bars, chordSeq, config) {
  const steps = bars * 16;
  const events = Array.from({ length: steps }, () => []);
  const add = (step, ev) => {
    if (step >= 0 && step < steps) events[step].push(ev);
  };

  for (let b = 0; b < bars; b++) {
    const ch = chordSeq[b % chordSeq.length];
    const base = b * 16;
    const notes = chordNotes(ch.notes);
    const root = n(ch.bass || ch.notes[0]);
    const fifth = root != null ? root + 7 : null;

    // Pad swells
    if (config.pad && b % (config.padEvery || 2) === 0) {
      add(base, {
        inst: 'pad',
        notes: notes.slice(0, 4),
        dur: (config.padEvery || 2) * 16,
        vel: config.padVel ?? 0.55,
      });
    }

    // Rhodes electric piano pattern
    if (config.rhodesPattern) {
      for (const pat of config.rhodesPattern) {
        const [st, kind, dur, vel = 0.65] = pat;
        if (kind === 'chord') {
          add(base + st, { inst: 'rhodes', notes, dur, vel });
        } else if (kind === 'high') {
          add(base + st, { inst: 'rhodes', notes: notes.slice(1), dur, vel });
        } else if (typeof kind === 'number') {
          const note = notes[kind % notes.length];
          if (note != null) add(base + st, { inst: 'rhodes', notes: [note + (kind >= notes.length ? 12 : 0)], dur, vel });
        }
      }
    }

    // Plucked Guzheng or Acoustic Guitar pattern
    if (config.pluckPattern) {
      const mode = config.pluckMode || 'guzheng';
      for (const pat of config.pluckPattern) {
        const [st, idx, dur, vel = 0.65] = pat;
        if (idx === 'strum') {
          add(base + st, { inst: 'pluck', mode, notes, dur, vel, strum: true });
        } else if (idx === 'strumUp') {
          add(base + st, { inst: 'pluck', mode, notes: notes.slice().reverse(), dur, vel: vel * 0.85, strum: true });
        } else if (typeof idx === 'number') {
          const oct = Math.floor(idx / notes.length);
          const note = notes[((idx % notes.length) + notes.length) % notes.length];
          if (note != null) {
            add(base + st, { inst: 'pluck', mode, notes: [note + oct * 12], dur, vel });
          }
        }
      }
    }

    // Bass pattern
    if (config.bassPattern && root != null) {
      for (const pat of config.bassPattern) {
        const [st, deg, dur, vel = 0.72] = pat;
        const pitch = deg === 0 ? root : deg === 5 ? fifth : deg === 12 ? root + 12 : deg === -5 ? root - 5 : root + deg;
        add(base + st, { inst: 'bass', notes: [pitch], dur, vel });
      }
    }

    // Drum pattern
    if (config.drumPattern) {
      for (const pat of config.drumPattern) {
        const [st, hit, vel = 0.7] = pat;
        add(base + st, { inst: 'drum', hit, vel });
      }
      // Subtle turnaround fill on last bar of section
      if (config.fill && b === bars - 1) {
        for (const [st, hit, vel] of config.fill) {
          add(base + st, { inst: 'drum', hit, vel });
        }
      }
    }

    // Counter / Arp layer (e.g., Owl City 8-bit sparkles or marimba ostinato)
    if (config.arpPattern) {
      const voice = config.arpVoice || 'chiptune';
      for (const pat of config.arpPattern) {
        const [st, idx, dur, vel = 0.45] = pat;
        const oct = Math.floor(idx / notes.length);
        const note = notes[((idx % notes.length) + notes.length) % notes.length];
        if (note != null) {
          add(base + st, { inst: 'lead', voice, notes: [note + oct * 12 + (config.arpShift || 0)], dur, vel, pan: (st % 4 - 1.5) * 0.16 });
        }
      }
    }
  }

  // Melody phrases: [barIndex, stepInBar, noteName, durInSteps, vel?, glide?]
  if (config.melody) {
    const voice = config.leadVoice || 'flute';
    for (const item of config.melody) {
      const [barIdx, st, noteName, dur, vel = 0.78, glide = false] = item;
      const pitch = n(noteName);
      if (pitch != null) {
        add(barIdx * 16 + st, { inst: 'lead', voice, notes: [pitch], dur, vel, glide });
      }
    }
  }

  // Optional secondary harmony / duet melody
  if (config.harmony) {
    const voice = config.harmonyVoice || 'bell';
    for (const item of config.harmony) {
      const [barIdx, st, noteName, dur, vel = 0.55] = item;
      const pitch = n(noteName);
      if (pitch != null) {
        add(barIdx * 16 + st, { inst: 'lead', voice, notes: [pitch], dur, vel, pan: 0.28 });
      }
    }
  }

  return events;
}

function buildSong(meta, sections) {
  const timeline = [];
  for (const sec of sections) {
    for (const stepEvents of sec) timeline.push(stepEvents);
  }
  return {
    ...meta,
    bars: Math.floor(timeline.length / 16),
    totalSteps: timeline.length,
    timeline,
  };
}

// ── 10 Original 2010s Nostalgic Homage Compositions ─────────────────────────

function createTrackCatalog() {
  // 1. 《江南烟雨 · 许嵩风》 — 88 BPM, D Major / B Minor Pentatonic, 16 Bars
  const xusongRainChordsA = [
    { bass: 'B2', notes: ['B3', 'D4', 'F#4', 'A4'] },
    { bass: 'F#2', notes: ['F#3', 'A3', 'C#4', 'E4'] },
    { bass: 'G2', notes: ['G3', 'B3', 'D4', 'F#4'] },
    { bass: 'D2', notes: ['D3', 'F#3', 'A3', 'C#4'] },
    { bass: 'E2', notes: ['E3', 'G3', 'B3', 'D4'] },
    { bass: 'B2', notes: ['B3', 'D4', 'F#4', 'A4'] },
    { bass: 'G2', notes: ['G3', 'B3', 'D4', 'F#4'] },
    { bass: 'A2', notes: ['A3', 'D4', 'E4', 'G4'] },
  ];
  const xusongRainChordsB = [
    { bass: 'D2', notes: ['D3', 'F#3', 'A3', 'C#4'] },
    { bass: 'C#2', notes: ['A3', 'C#4', 'E4', 'A4'] },
    { bass: 'B2', notes: ['B3', 'D4', 'F#4', 'A4'] },
    { bass: 'F#2', notes: ['F#3', 'A3', 'C#4', 'E4'] },
    { bass: 'G2', notes: ['G3', 'B3', 'D4', 'F#4'] },
    { bass: 'F#2', notes: ['D3', 'F#3', 'A3', 'D4'] },
    { bass: 'E2', notes: ['E3', 'G3', 'B3', 'D4'] },
    { bass: 'A2', notes: ['A3', 'C#4', 'E4', 'G4'] },
  ];
  const xusongRain = buildSong(
    {
      id: 'xusong_rain',
      name: '江南烟雨 · 许嵩风',
      artist: '许嵩风 · 国风校园 R&B',
      style: '古筝 + 轻钢琴 + 五声抒情',
      era: '2010',
      bpm: 88,
      isLocal: false,
    },
    [
      compileSection(8, xusongRainChordsA, {
        pad: true, padEvery: 2, padVel: 0.42,
        pluckMode: 'guzheng',
        pluckPattern: [
          [0, 0, 5, 0.72], [2, 1, 4, 0.56], [4, 2, 5, 0.68], [6, 3, 5, 0.62],
          [8, 4, 6, 0.70], [10, 2, 4, 0.52], [12, 3, 4, 0.60], [14, 1, 4, 0.50],
        ],
        rhodesPattern: [[0, 'chord', 12, 0.48], [10, 'high', 6, 0.36]],
        bassPattern: [[0, 0, 8, 0.66], [10, 5, 4, 0.50], [14, 0, 2, 0.45]],
        drumPattern: [
          [0, 'kick', 0.65], [4, 'rim', 0.55], [7, 'hat', 0.35],
          [10, 'kick', 0.52], [12, 'rim', 0.62], [14, 'shaker', 0.38],
        ],
        fill: [[13, 'rim', 0.42], [14, 'rim', 0.52], [15, 'hat', 0.45]],
        leadVoice: 'flute',
        melody: [
          [0, 2, 'F#5', 4, 0.72], [0, 6, 'E5', 2, 0.66, true], [0, 8, 'D5', 6, 0.74, true],
          [1, 2, 'E5', 4, 0.70], [1, 6, 'F#5', 2, 0.66], [1, 8, 'A5', 6, 0.76, true],
          [2, 2, 'B5', 4, 0.78], [2, 6, 'A5', 2, 0.70, true], [2, 8, 'F#5', 4, 0.72], [2, 12, 'E5', 4, 0.65, true],
          [3, 0, 'D5', 10, 0.76, true], [3, 12, 'E5', 4, 0.62],
          [4, 0, 'F#5', 4, 0.74], [4, 4, 'E5', 4, 0.68, true], [4, 8, 'D5', 4, 0.70], [4, 12, 'B4', 4, 0.66, true],
          [5, 0, 'D5', 6, 0.74], [5, 6, 'E5', 2, 0.66], [5, 8, 'F#5', 8, 0.76, true],
          [6, 0, 'B5', 4, 0.76], [6, 4, 'A5', 4, 0.72, true], [6, 8, 'F#5', 4, 0.70], [6, 12, 'D5', 4, 0.66],
          [7, 0, 'E5', 12, 0.74, true],
        ],
      }),
      compileSection(8, xusongRainChordsB, {
        pad: true, padEvery: 1, padVel: 0.52,
        pluckMode: 'guzheng',
        pluckPattern: [
          [0, 'strum', 6, 0.76], [3, 2, 3, 0.55], [6, 3, 4, 0.64],
          [8, 4, 4, 0.72], [10, 3, 3, 0.58], [12, 5, 4, 0.68], [14, 2, 3, 0.54],
        ],
        rhodesPattern: [[0, 'chord', 8, 0.58], [8, 'chord', 8, 0.52]],
        bassPattern: [[0, 0, 6, 0.74], [6, 5, 2, 0.56], [8, 0, 4, 0.68], [12, 5, 4, 0.58]],
        drumPattern: [
          [0, 'kick', 0.74], [2, 'hat', 0.34], [4, 'snare', 0.58], [6, 'hat', 0.36],
          [8, 'kick', 0.60], [10, 'kick', 0.56], [12, 'snare', 0.66], [14, 'hat', 0.42],
        ],
        fill: [[13, 'snare', 0.45], [14, 'rim', 0.55], [15, 'hatOpen', 0.42]],
        leadVoice: 'flute',
        melody: [
          [0, 0, 'A5', 4, 0.84], [0, 4, 'B5', 2, 0.80], [0, 6, 'A5', 2, 0.76, true], [0, 8, 'F#5', 6, 0.82, true],
          [1, 0, 'E5', 4, 0.78], [1, 4, 'F#5', 4, 0.76], [1, 8, 'A5', 6, 0.82, true],
          [2, 0, 'B5', 4, 0.84], [2, 4, 'D6', 4, 0.86, true], [2, 8, 'B5', 4, 0.80], [2, 12, 'A5', 4, 0.76, true],
          [3, 0, 'F#5', 10, 0.80, true], [3, 12, 'E5', 4, 0.72],
          [4, 0, 'D5', 4, 0.78], [4, 4, 'E5', 2, 0.74], [4, 6, 'F#5', 2, 0.76], [4, 8, 'A5', 6, 0.82, true],
          [5, 0, 'F#5', 4, 0.78], [5, 4, 'E5', 4, 0.74, true], [5, 8, 'D5', 6, 0.76],
          [6, 0, 'E5', 4, 0.78], [6, 4, 'F#5', 4, 0.80], [6, 8, 'A5', 4, 0.82], [6, 12, 'B5', 4, 0.80, true],
          [7, 0, 'A5', 12, 0.82, true],
        ],
        harmonyVoice: 'bell',
        harmony: [
          [0, 0, 'D6', 8, 0.36], [2, 0, 'F#5', 8, 0.34], [4, 0, 'B5', 8, 0.36], [6, 8, 'E6', 8, 0.34],
        ],
      }),
    ]
  );

  // 2. 《断桥晚风 · 许嵩风》 — 82 BPM, G Major / E Minor, 16 Bars
  const xusongSnowChordsA = [
    { bass: 'E2', notes: ['E3', 'G3', 'B3', 'F#4'] },
    { bass: 'C2', notes: ['C3', 'E3', 'G3', 'B3'] },
    { bass: 'G2', notes: ['G3', 'B3', 'D4', 'A4'] },
    { bass: 'D2', notes: ['D3', 'F#3', 'A3', 'E4'] },
    { bass: 'E2', notes: ['E3', 'G3', 'B3', 'D4'] },
    { bass: 'C2', notes: ['C3', 'E3', 'G3', 'B3'] },
    { bass: 'A2', notes: ['A3', 'C4', 'E4', 'G4'] },
    { bass: 'B2', notes: ['B3', 'D#4', 'F#4', 'A4'] },
  ];
  const xusongSnowChordsB = [
    { bass: 'C2', notes: ['C3', 'E3', 'G3', 'B3'] },
    { bass: 'D2', notes: ['D3', 'F#3', 'A3', 'B3'] },
    { bass: 'B2', notes: ['B3', 'D4', 'F#4', 'A4'] },
    { bass: 'E2', notes: ['E3', 'G3', 'B3', 'D4'] },
    { bass: 'A2', notes: ['A3', 'C4', 'E4', 'G4'] },
    { bass: 'D2', notes: ['D3', 'F#3', 'A3', 'C4'] },
    { bass: 'G2', notes: ['G3', 'B3', 'D4', 'F#4'] },
    { bass: 'B2', notes: ['B3', 'E4', 'F#4', 'A4'] },
  ];
  const xusongSnow = buildSong(
    {
      id: 'xusong_snow',
      name: '断桥晚风 · 许嵩风',
      artist: '许嵩风 · 怀旧校园慢摇',
      style: '抒情钢琴 + 笛音微颤',
      era: '2009',
      bpm: 82,
      isLocal: false,
    },
    [
      compileSection(8, xusongSnowChordsA, {
        pad: true, padEvery: 2, padVel: 0.45,
        rhodesPattern: [
          [0, 0, 6, 0.62], [2, 1, 5, 0.54], [4, 2, 6, 0.60], [6, 3, 6, 0.56],
          [8, 'chord', 8, 0.52], [12, 2, 4, 0.48], [14, 1, 4, 0.44],
        ],
        pluckMode: 'guzheng',
        pluckPattern: [[0, 3, 6, 0.44], [8, 4, 6, 0.46]],
        bassPattern: [[0, 0, 10, 0.66], [12, 5, 4, 0.48]],
        drumPattern: [
          [0, 'kick', 0.60], [4, 'rim', 0.50], [8, 'shaker', 0.30],
          [11, 'kick', 0.46], [12, 'rim', 0.56],
        ],
        leadVoice: 'flute',
        melody: [
          [0, 4, 'B4', 4, 0.72], [0, 8, 'D5', 4, 0.74, true], [0, 12, 'E5', 4, 0.76],
          [1, 0, 'G5', 6, 0.78, true], [1, 6, 'F#5', 2, 0.70], [1, 8, 'E5', 6, 0.72, true],
          [2, 2, 'D5', 4, 0.74], [2, 6, 'B4', 2, 0.68], [2, 8, 'D5', 8, 0.76, true],
          [3, 0, 'A4', 10, 0.72, true], [3, 12, 'B4', 4, 0.66],
          [4, 0, 'E5', 6, 0.76], [4, 6, 'D5', 2, 0.70], [4, 8, 'B4', 4, 0.72], [4, 12, 'A4', 4, 0.68],
          [5, 0, 'G4', 6, 0.72], [5, 6, 'A4', 2, 0.68], [5, 8, 'B4', 8, 0.74, true],
          [6, 0, 'C5', 4, 0.74], [6, 4, 'D5', 4, 0.76], [6, 8, 'E5', 8, 0.78, true],
          [7, 0, 'F#5', 12, 0.76, true],
        ],
      }),
      compileSection(8, xusongSnowChordsB, {
        pad: true, padEvery: 1, padVel: 0.54,
        rhodesPattern: [
          [0, 'chord', 6, 0.64], [4, 2, 4, 0.52], [6, 3, 4, 0.54],
          [8, 'chord', 6, 0.58], [12, 1, 4, 0.48], [14, 2, 4, 0.50],
        ],
        pluckMode: 'guzheng',
        pluckPattern: [[0, 'strum', 8, 0.58], [10, 4, 5, 0.50], [14, 3, 4, 0.46]],
        bassPattern: [[0, 0, 8, 0.72], [8, 5, 4, 0.56], [12, 0, 4, 0.62]],
        drumPattern: [
          [0, 'kick', 0.70], [2, 'hat', 0.30], [4, 'snare', 0.54], [7, 'hat', 0.32],
          [8, 'kick', 0.56], [10, 'kick', 0.52], [12, 'snare', 0.62], [14, 'hat', 0.38],
        ],
        leadVoice: 'flute',
        melody: [
          [0, 0, 'G5', 6, 0.84], [0, 6, 'A5', 2, 0.80], [0, 8, 'B5', 8, 0.86, true],
          [1, 0, 'A5', 4, 0.82], [1, 4, 'G5', 4, 0.78, true], [1, 8, 'F#5', 8, 0.80, true],
          [2, 0, 'F#5', 4, 0.80], [2, 4, 'G5', 4, 0.82], [2, 8, 'A5', 4, 0.84], [2, 12, 'F#5', 4, 0.78],
          [3, 0, 'E5', 10, 0.82, true], [3, 12, 'D5', 4, 0.72],
          [4, 0, 'C5', 4, 0.78], [4, 4, 'E5', 4, 0.80], [4, 8, 'G5', 6, 0.84, true],
          [5, 0, 'F#5', 4, 0.80], [5, 4, 'E5', 4, 0.76, true], [5, 8, 'D5', 6, 0.78],
          [6, 0, 'B4', 4, 0.76], [6, 4, 'D5', 4, 0.80], [6, 8, 'G5', 8, 0.84, true],
          [7, 0, 'F#5', 10, 0.78, true],
        ],
      }),
    ]
  );

  // 3. 《课间电波 · 徐良风》 — 104 BPM, C Major, 16 Bars
  const xuliangChordsA = [
    { bass: 'C2', notes: ['C4', 'E4', 'G4', 'B4'] },
    { bass: 'G2', notes: ['B3', 'D4', 'G4', 'A4'] },
    { bass: 'A2', notes: ['C4', 'E4', 'A4', 'B4'] },
    { bass: 'E2', notes: ['B3', 'E4', 'G4', 'B4'] },
    { bass: 'F2', notes: ['C4', 'F4', 'A4', 'C5'] },
    { bass: 'C2', notes: ['C4', 'E4', 'G4', 'C5'] },
    { bass: 'D2', notes: ['D4', 'F4', 'A4', 'C5'] },
    { bass: 'G2', notes: ['B3', 'D4', 'F4', 'G4'] },
  ];
  const xuliangChordsB = [
    { bass: 'F2', notes: ['C4', 'F4', 'A4', 'E5'] },
    { bass: 'G2', notes: ['B3', 'D4', 'G4', 'E5'] },
    { bass: 'E2', notes: ['B3', 'E4', 'G4', 'D5'] },
    { bass: 'A2', notes: ['C4', 'E4', 'A4', 'C5'] },
    { bass: 'D2', notes: ['D4', 'F4', 'A4', 'C5'] },
    { bass: 'G2', notes: ['B3', 'D4', 'G4', 'B4'] },
    { bass: 'C2', notes: ['C4', 'E4', 'G4', 'B4'] },
    { bass: 'C2', notes: ['C4', 'E4', 'G4', 'Bb4'] },
  ];
  const xuliangCampus = buildSong(
    {
      id: 'xuliang_campus',
      name: '课间电波 · 徐良风',
      artist: '徐良风 · 2012 校园电音',
      style: '跳动木琴 + 甜感双声部 Pop',
      era: '2012',
      bpm: 104,
      isLocal: false,
    },
    [
      compileSection(8, xuliangChordsA, {
        pad: true, padEvery: 2, padVel: 0.34,
        arpVoice: 'marimba',
        arpPattern: [
          [0, 0, 2, 0.58], [2, 2, 2, 0.50], [4, 1, 2, 0.54], [6, 3, 2, 0.58],
          [8, 2, 2, 0.52], [10, 0, 2, 0.50], [12, 3, 2, 0.56], [14, 1, 2, 0.48],
        ],
        rhodesPattern: [[0, 'chord', 6, 0.46], [6, 'high', 4, 0.42], [12, 'chord', 4, 0.44]],
        bassPattern: [[0, 0, 4, 0.70], [6, 0, 2, 0.58], [8, 5, 4, 0.62], [14, 0, 2, 0.54]],
        drumPattern: [
          [0, 'kick', 0.72], [2, 'hat', 0.36], [4, 'rim', 0.62], [6, 'hat', 0.42],
          [8, 'kick', 0.52], [10, 'kick', 0.64], [12, 'snare', 0.58], [14, 'hatOpen', 0.36],
        ],
        fill: [[12, 'snare', 0.55], [14, 'rim', 0.52], [15, 'snare', 0.60]],
        leadVoice: 'bell',
        melody: [
          [0, 0, 'E5', 2, 0.76], [0, 2, 'G5', 2, 0.78], [0, 4, 'C6', 4, 0.82], [0, 10, 'B5', 2, 0.72], [0, 12, 'G5', 4, 0.74],
          [1, 0, 'A5', 4, 0.76], [1, 4, 'G5', 4, 0.74], [1, 8, 'D5', 6, 0.72],
          [2, 0, 'E5', 2, 0.76], [2, 2, 'A5', 2, 0.78], [2, 4, 'C6', 4, 0.82], [2, 10, 'B5', 2, 0.74], [2, 12, 'A5', 4, 0.76],
          [3, 0, 'G5', 8, 0.78], [3, 10, 'E5', 4, 0.70],
          [4, 0, 'A5', 3, 0.78], [4, 3, 'G5', 3, 0.74], [4, 6, 'F5', 2, 0.72], [4, 8, 'E5', 4, 0.74], [4, 12, 'F5', 4, 0.76],
          [5, 0, 'G5', 6, 0.80], [5, 6, 'E5', 2, 0.72], [5, 8, 'C5', 6, 0.74],
          [6, 0, 'D5', 4, 0.74], [6, 4, 'F5', 4, 0.76], [6, 8, 'A5', 4, 0.78], [6, 12, 'G5', 4, 0.76],
          [7, 0, 'G5', 6, 0.78], [7, 8, 'B5', 6, 0.76],
        ],
        harmonyVoice: 'synth',
        harmony: [
          [1, 10, 'B4', 2, 0.48], [1, 12, 'D5', 4, 0.50],
          [3, 10, 'B4', 2, 0.48], [3, 12, 'E5', 4, 0.50],
          [5, 10, 'E5', 2, 0.48], [5, 12, 'G5', 4, 0.52],
          [7, 10, 'D5', 2, 0.48], [7, 12, 'G5', 4, 0.52],
        ],
      }),
      compileSection(8, xuliangChordsB, {
        pad: true, padEvery: 1, padVel: 0.46,
        arpVoice: 'marimba',
        arpPattern: [
          [0, 0, 2, 0.60], [2, 1, 2, 0.54], [4, 2, 2, 0.58], [6, 3, 2, 0.62],
          [8, 1, 2, 0.54], [10, 2, 2, 0.56], [12, 3, 2, 0.60], [14, 2, 2, 0.52],
        ],
        rhodesPattern: [[0, 'chord', 4, 0.56], [6, 'chord', 4, 0.52], [12, 'chord', 4, 0.54]],
        bassPattern: [[0, 0, 4, 0.76], [4, 12, 2, 0.62], [6, 0, 2, 0.64], [8, 5, 4, 0.68], [12, 0, 4, 0.70]],
        drumPattern: [
          [0, 'kick', 0.78], [2, 'hat', 0.40], [4, 'clap', 0.64], [6, 'hat', 0.42],
          [8, 'kick', 0.70], [10, 'kick', 0.66], [12, 'clap', 0.68], [14, 'hatOpen', 0.40],
        ],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'C6', 4, 0.84], [0, 4, 'B5', 2, 0.80], [0, 6, 'A5', 2, 0.78], [0, 8, 'G5', 4, 0.82], [0, 12, 'A5', 4, 0.80],
          [1, 0, 'B5', 4, 0.84], [1, 4, 'G5', 4, 0.80], [1, 8, 'E5', 6, 0.78],
          [2, 0, 'G5', 4, 0.82], [2, 4, 'A5', 2, 0.80], [2, 6, 'G5', 2, 0.76], [2, 8, 'E5', 4, 0.78], [2, 12, 'D5', 4, 0.74],
          [3, 0, 'C5', 4, 0.78], [3, 4, 'E5', 4, 0.80], [3, 8, 'A5', 6, 0.84],
          [4, 0, 'F5', 4, 0.80], [4, 4, 'A5', 4, 0.82], [4, 8, 'C6', 4, 0.86], [4, 12, 'B5', 4, 0.80],
          [5, 0, 'A5', 4, 0.82], [5, 4, 'G5', 4, 0.80], [5, 8, 'B5', 6, 0.84],
          [6, 0, 'C6', 6, 0.86], [6, 6, 'G5', 2, 0.78], [6, 8, 'E5', 8, 0.82],
          [7, 0, 'G5', 6, 0.80], [7, 8, 'E5', 4, 0.76], [7, 12, 'D5', 4, 0.74],
        ],
        harmonyVoice: 'bell',
        harmony: [
          [0, 0, 'E6', 4, 0.40], [1, 0, 'D6', 4, 0.40], [2, 0, 'B5', 4, 0.38], [3, 8, 'C6', 6, 0.42],
          [4, 8, 'E6', 4, 0.42], [6, 0, 'E6', 8, 0.44],
        ],
      }),
    ]
  );

  // 4. 《放学有点甜 · 汪苏泷风》 — 96 BPM, F Major, 16 Bars
  const wangsulongSweetChordsA = [
    { bass: 'F2', notes: ['F3', 'A3', 'C4', 'E4'] },
    { bass: 'E2', notes: ['G3', 'C4', 'E4', 'G4'] },
    { bass: 'D2', notes: ['F3', 'A3', 'C4', 'D4'] },
    { bass: 'A2', notes: ['E3', 'A3', 'C4', 'G4'] },
    { bass: 'Bb2', notes: ['F3', 'Bb3', 'D4', 'A4'] },
    { bass: 'A2', notes: ['F3', 'A3', 'C4', 'F4'] },
    { bass: 'G2', notes: ['G3', 'Bb3', 'D4', 'F4'] },
    { bass: 'C2', notes: ['G3', 'Bb3', 'D4', 'E4'] },
  ];
  const wangsulongSweetChordsB = [
    { bass: 'Bb2', notes: ['F3', 'Bb3', 'D4', 'A4'] },
    { bass: 'C2', notes: ['G3', 'C4', 'E4', 'Bb4'] },
    { bass: 'A2', notes: ['E3', 'A3', 'C4', 'G4'] },
    { bass: 'D2', notes: ['F3', 'A3', 'C4', 'F4'] },
    { bass: 'G2', notes: ['G3', 'Bb3', 'D4', 'F4'] },
    { bass: 'C2', notes: ['G3', 'C4', 'E4', 'G4'] },
    { bass: 'F2', notes: ['F3', 'A3', 'C4', 'E4'] },
    { bass: 'F2', notes: ['F3', 'A3', 'C4', 'G4'] },
  ];
  const wangsulongSweet = buildSong(
    {
      id: 'wangsulong_sweet',
      name: '放学有点甜 · 汪苏泷风',
      artist: '汪苏泷风 · 甜系校园 Pop',
      style: '明亮分解钢琴 + 阳光弦乐',
      era: '2012',
      bpm: 96,
      isLocal: false,
    },
    [
      compileSection(8, wangsulongSweetChordsA, {
        pad: true, padEvery: 2, padVel: 0.48,
        rhodesPattern: [
          [0, 'chord', 4, 0.64], [4, 2, 3, 0.52], [6, 3, 3, 0.56],
          [8, 'chord', 4, 0.60], [12, 1, 3, 0.50], [14, 2, 3, 0.54],
        ],
        pluckMode: 'guitar',
        pluckPattern: [[0, 'strum', 6, 0.52], [8, 2, 4, 0.44], [12, 3, 4, 0.46]],
        bassPattern: [[0, 0, 6, 0.68], [8, 5, 4, 0.56], [12, 0, 4, 0.60]],
        drumPattern: [
          [0, 'kick', 0.66], [2, 'shaker', 0.34], [4, 'rim', 0.58], [6, 'hat', 0.36],
          [8, 'kick', 0.50], [10, 'kick', 0.58], [12, 'snare', 0.56], [14, 'shaker', 0.38],
        ],
        leadVoice: 'bell',
        melody: [
          [0, 0, 'A5', 4, 0.76], [0, 4, 'G5', 2, 0.72], [0, 6, 'F5', 2, 0.70], [0, 8, 'C5', 6, 0.74],
          [1, 0, 'G5', 4, 0.76], [1, 4, 'A5', 4, 0.78], [1, 8, 'C6', 6, 0.80],
          [2, 0, 'A5', 4, 0.78], [2, 4, 'G5', 4, 0.74], [2, 8, 'F5', 4, 0.74], [2, 12, 'D5', 4, 0.70],
          [3, 0, 'E5', 10, 0.74], [3, 12, 'F5', 4, 0.70],
          [4, 0, 'D5', 4, 0.74], [4, 4, 'F5', 4, 0.76], [4, 8, 'Bb5', 4, 0.80], [4, 12, 'A5', 4, 0.76],
          [5, 0, 'A5', 4, 0.78], [5, 4, 'G5', 4, 0.74], [5, 8, 'F5', 6, 0.76],
          [6, 0, 'G5', 4, 0.76], [6, 4, 'A5', 4, 0.78], [6, 8, 'Bb5', 4, 0.80], [6, 12, 'A5', 4, 0.76],
          [7, 0, 'G5', 10, 0.78],
        ],
      }),
      compileSection(8, wangsulongSweetChordsB, {
        pad: true, padEvery: 1, padVel: 0.58,
        rhodesPattern: [
          [0, 'chord', 4, 0.68], [4, 'high', 3, 0.56], [8, 'chord', 4, 0.64],
          [11, 3, 2, 0.54], [14, 'high', 2, 0.52],
        ],
        pluckMode: 'guitar',
        pluckPattern: [[0, 'strum', 5, 0.60], [6, 'strumUp', 4, 0.50], [10, 'strum', 5, 0.56]],
        bassPattern: [[0, 0, 6, 0.76], [6, 5, 2, 0.60], [8, 0, 4, 0.70], [12, 5, 4, 0.64]],
        drumPattern: [
          [0, 'kick', 0.76], [2, 'hat', 0.38], [4, 'snare', 0.62], [6, 'hat', 0.40],
          [8, 'kick', 0.64], [10, 'kick', 0.60], [12, 'snare', 0.68], [14, 'hatOpen', 0.40],
        ],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'D6', 4, 0.84], [0, 4, 'C6', 2, 0.80], [0, 6, 'Bb5', 2, 0.78], [0, 8, 'A5', 4, 0.82], [0, 12, 'F5', 4, 0.76],
          [1, 0, 'G5', 4, 0.80], [1, 4, 'A5', 4, 0.82], [1, 8, 'C6', 6, 0.86],
          [2, 0, 'C6', 4, 0.84], [2, 4, 'Bb5', 4, 0.80], [2, 8, 'A5', 4, 0.82], [2, 12, 'G5', 4, 0.78],
          [3, 0, 'F5', 8, 0.82], [3, 8, 'A5', 6, 0.80],
          [4, 0, 'Bb5', 4, 0.82], [4, 4, 'A5', 2, 0.78], [4, 6, 'G5', 2, 0.76], [4, 8, 'F5', 4, 0.78], [4, 12, 'G5', 4, 0.80],
          [5, 0, 'A5', 4, 0.82], [5, 4, 'G5', 4, 0.78], [5, 8, 'C6', 6, 0.84],
          [6, 0, 'A5', 6, 0.84], [6, 6, 'G5', 2, 0.78], [6, 8, 'F5', 8, 0.84],
          [7, 0, 'C6', 4, 0.80], [7, 4, 'A5', 4, 0.78], [7, 8, 'F5', 6, 0.76],
        ],
        harmonyVoice: 'bell',
        harmony: [
          [0, 0, 'F6', 6, 0.36], [1, 8, 'E6', 6, 0.36], [4, 0, 'D6', 6, 0.36], [6, 0, 'C6', 8, 0.38],
        ],
      }),
    ]
  );

  // 5. 《星河未眠 · 汪苏泷风》 — 90 BPM, Eb Major / C Minor, 16 Bars
  const wangsulongStarChordsA = [
    { bass: 'C2', notes: ['C3', 'Eb3', 'G3', 'Bb3', 'D4'] },
    { bass: 'Ab1', notes: ['Ab3', 'C4', 'Eb4', 'G4'] },
    { bass: 'Eb2', notes: ['G3', 'Bb3', 'D4', 'Eb4'] },
    { bass: 'Bb1', notes: ['F3', 'Bb3', 'C4', 'D4'] },
    { bass: 'C2', notes: ['C3', 'Eb3', 'G3', 'Bb3', 'D4'] },
    { bass: 'Ab1', notes: ['Ab3', 'C4', 'Eb4', 'G4'] },
    { bass: 'F2', notes: ['F3', 'Ab3', 'C4', 'Eb4'] },
    { bass: 'Bb1', notes: ['F3', 'Ab3', 'Bb3', 'Eb4'] },
  ];
  const wangsulongStarChordsB = [
    { bass: 'Ab1', notes: ['Ab3', 'C4', 'Eb4', 'G4'] },
    { bass: 'Bb1', notes: ['F3', 'Bb3', 'D4', 'G4'] },
    { bass: 'G2', notes: ['G3', 'Bb3', 'D4', 'F4'] },
    { bass: 'C2', notes: ['G3', 'Bb3', 'C4', 'Eb4'] },
    { bass: 'F2', notes: ['F3', 'Ab3', 'C4', 'Eb4'] },
    { bass: 'Bb1', notes: ['F3', 'Ab3', 'Bb3', 'D4'] },
    { bass: 'Eb2', notes: ['G3', 'Bb3', 'D4', 'Eb4'] },
    { bass: 'G2', notes: ['G3', 'B3', 'D4', 'F4'] },
  ];
  const wangsulongStar = buildSong(
    {
      id: 'wangsulong_star',
      name: '星河未眠 · 汪苏泷风',
      artist: '汪苏泷风 · 黄昏抒情 R&B',
      style: '温暖电钢 + 柔顺低音贝斯',
      era: '2013',
      bpm: 90,
      isLocal: false,
    },
    [
      compileSection(8, wangsulongStarChordsA, {
        pad: true, padEvery: 2, padVel: 0.44,
        rhodesPattern: [
          [0, 'chord', 10, 0.68], [6, 3, 4, 0.50], [10, 'high', 6, 0.56], [14, 2, 3, 0.46],
        ],
        bassPattern: [[0, 0, 8, 0.74], [8, 5, 4, 0.58], [12, 0, 2, 0.62], [14, 5, 2, 0.54]],
        drumPattern: [
          [0, 'kick', 0.68], [3, 'hat', 0.30], [4, 'rim', 0.56], [7, 'kick', 0.44],
          [10, 'kick', 0.58], [12, 'snare', 0.54], [14, 'shaker', 0.36],
        ],
        leadVoice: 'flute',
        melody: [
          [0, 2, 'G5', 4, 0.74], [0, 6, 'F5', 2, 0.68, true], [0, 8, 'Eb5', 6, 0.74, true],
          [1, 2, 'Eb5', 4, 0.72], [1, 6, 'F5', 2, 0.70], [1, 8, 'G5', 8, 0.76, true],
          [2, 2, 'Bb5', 4, 0.78], [2, 6, 'G5', 2, 0.72, true], [2, 8, 'F5', 4, 0.74], [2, 12, 'Eb5', 4, 0.70],
          [3, 0, 'D5', 10, 0.74, true], [3, 12, 'F5', 4, 0.68],
          [4, 0, 'G5', 6, 0.76], [4, 6, 'Bb5', 2, 0.74], [4, 8, 'C6', 6, 0.78, true],
          [5, 0, 'Bb5', 4, 0.76], [5, 4, 'G5', 4, 0.72, true], [5, 8, 'Eb5', 6, 0.74],
          [6, 0, 'F5', 4, 0.74], [6, 4, 'G5', 4, 0.76], [6, 8, 'Ab5', 4, 0.78], [6, 12, 'G5', 4, 0.74],
          [7, 0, 'F5', 12, 0.76, true],
        ],
      }),
      compileSection(8, wangsulongStarChordsB, {
        pad: true, padEvery: 1, padVel: 0.54,
        rhodesPattern: [
          [0, 'chord', 6, 0.70], [6, 'high', 4, 0.56], [10, 'chord', 6, 0.64],
        ],
        pluckMode: 'guitar',
        pluckPattern: [[2, 1, 3, 0.42], [6, 2, 3, 0.44], [10, 3, 4, 0.46], [14, 2, 3, 0.42]],
        bassPattern: [[0, 0, 6, 0.78], [6, 5, 2, 0.62], [8, 0, 4, 0.72], [12, 7, 4, 0.64]],
        drumPattern: [
          [0, 'kick', 0.74], [2, 'hat', 0.34], [4, 'snare', 0.60], [6, 'hat', 0.36],
          [8, 'kick', 0.60], [10, 'kick', 0.62], [12, 'snare', 0.64], [14, 'hatOpen', 0.38],
        ],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'C6', 4, 0.82], [0, 4, 'Bb5', 4, 0.80, true], [0, 8, 'G5', 6, 0.82],
          [1, 0, 'F5', 4, 0.78], [1, 4, 'G5', 4, 0.80], [1, 8, 'Bb5', 6, 0.84, true],
          [2, 0, 'Bb5', 4, 0.82], [2, 4, 'C6', 4, 0.84], [2, 8, 'D6', 4, 0.86, true], [2, 12, 'Bb5', 4, 0.80],
          [3, 0, 'G5', 10, 0.82, true], [3, 12, 'F5', 4, 0.74],
          [4, 0, 'Ab5', 4, 0.80], [4, 4, 'G5', 2, 0.78], [4, 6, 'F5', 2, 0.76], [4, 8, 'Eb5', 4, 0.78], [4, 12, 'F5', 4, 0.80],
          [5, 0, 'G5', 4, 0.80], [5, 4, 'Bb5', 4, 0.82], [5, 8, 'F5', 6, 0.78],
          [6, 0, 'Eb5', 4, 0.80], [6, 4, 'G5', 4, 0.82], [6, 8, 'Bb5', 8, 0.84, true],
          [7, 0, 'B5', 6, 0.80], [7, 8, 'G5', 6, 0.78],
        ],
      }),
    ]
  );

  // 6. 《Firefly Nights · 10年代欧美电音》 — 120 BPM, Bb Major, 24 Bars (Owl City Synth-Pop)
  const fireflyChordsA = [
    { bass: 'Eb2', notes: ['Eb4', 'G4', 'Bb4', 'D5'] },
    { bass: 'Bb1', notes: ['D4', 'F4', 'Bb4', 'C5'] },
    { bass: 'F2', notes: ['C4', 'F4', 'A4', 'C5'] },
    { bass: 'G2', notes: ['D4', 'G4', 'Bb4', 'D5'] },
    { bass: 'Eb2', notes: ['Eb4', 'G4', 'Bb4', 'D5'] },
    { bass: 'Bb1', notes: ['D4', 'F4', 'Bb4', 'D5'] },
    { bass: 'F2', notes: ['C4', 'F4', 'A4', 'C5'] },
    { bass: 'F2', notes: ['C4', 'F4', 'A4', 'D5'] },
  ];
  const fireflyChordsPre = [
    { bass: 'G2', notes: ['D4', 'G4', 'Bb4', 'F5'] },
    { bass: 'Eb2', notes: ['Eb4', 'G4', 'Bb4', 'D5'] },
    { bass: 'Bb1', notes: ['D4', 'F4', 'Bb4', 'D5'] },
    { bass: 'F2', notes: ['C4', 'F4', 'A4', 'C5'] },
    { bass: 'G2', notes: ['D4', 'G4', 'Bb4', 'F5'] },
    { bass: 'Eb2', notes: ['Eb4', 'G4', 'Bb4', 'D5'] },
    { bass: 'F2', notes: ['C4', 'F4', 'A4', 'C5'] },
    { bass: 'F2', notes: ['F4', 'A4', 'C5', 'Eb5'] },
  ];
  const fireflyArp = [
    [0, 0, 2, 0.56], [2, 2, 2, 0.52], [4, 3, 2, 0.60], [6, 1, 2, 0.50],
    [8, 2, 2, 0.56], [10, 4, 2, 0.58], [12, 3, 2, 0.54], [14, 2, 2, 0.50],
  ];
  const engFireflies = buildSong(
    {
      id: 'eng_fireflies',
      name: 'Firefly Nights · 10年代欧美电音',
      artist: 'Owl City Vibe · Dream Synth-Pop',
      style: '梦幻 8-bit 琶音 + 清脆铃音',
      era: '2010',
      bpm: 120,
      isLocal: false,
    },
    [
      compileSection(8, fireflyChordsA, {
        pad: true, padEvery: 2, padVel: 0.42,
        arpVoice: 'chiptune', arpPattern: fireflyArp, arpShift: 12,
        bassPattern: [[0, 0, 8, 0.66], [8, 0, 8, 0.60]],
        drumPattern: [
          [0, 'kick', 0.64], [4, 'rim', 0.48], [8, 'kick', 0.56], [12, 'rim', 0.52],
          [2, 'hat', 0.30], [6, 'hat', 0.32], [10, 'hat', 0.30], [14, 'hat', 0.34],
        ],
        leadVoice: 'bell',
        melody: [
          [0, 0, 'Bb5', 4, 0.74], [0, 4, 'G5', 4, 0.70], [0, 8, 'F5', 4, 0.72], [0, 12, 'G5', 4, 0.72],
          [1, 0, 'F5', 6, 0.74], [1, 8, 'D5', 6, 0.70],
          [2, 0, 'F5', 4, 0.74], [2, 4, 'A5', 4, 0.76], [2, 8, 'C6', 6, 0.78],
          [3, 0, 'Bb5', 8, 0.76], [3, 10, 'G5', 4, 0.70],
          [4, 0, 'Bb5', 4, 0.76], [4, 4, 'C6', 4, 0.78], [4, 8, 'D6', 6, 0.80],
          [5, 0, 'C6', 4, 0.76], [5, 4, 'Bb5', 4, 0.74], [5, 8, 'F5', 6, 0.72],
          [6, 0, 'G5', 4, 0.74], [6, 4, 'A5', 4, 0.76], [6, 8, 'C6', 8, 0.78],
          [7, 0, 'A5', 10, 0.74],
        ],
      }),
      compileSection(8, fireflyChordsPre, {
        pad: true, padEvery: 1, padVel: 0.50,
        arpVoice: 'chiptune', arpPattern: fireflyArp, arpShift: 12,
        rhodesPattern: [[0, 'chord', 8, 0.48], [8, 'chord', 8, 0.46]],
        bassPattern: [[0, 0, 4, 0.72], [4, 0, 4, 0.66], [8, 5, 4, 0.68], [12, 0, 4, 0.70]],
        drumPattern: [
          [0, 'kick', 0.74], [4, 'snare', 0.56], [8, 'kick', 0.70], [12, 'snare', 0.60],
          [2, 'hat', 0.36], [6, 'hat', 0.38], [10, 'hat', 0.36], [14, 'hatOpen', 0.40],
        ],
        fill: [[8, 'snare', 0.50], [10, 'snare', 0.55], [12, 'snare', 0.62], [14, 'clap', 0.66]],
        leadVoice: 'bell',
        melody: [
          [0, 0, 'D6', 6, 0.80], [0, 6, 'C6', 2, 0.76], [0, 8, 'Bb5', 6, 0.78],
          [1, 0, 'G5', 4, 0.76], [1, 4, 'Bb5', 4, 0.78], [1, 8, 'D6', 6, 0.80],
          [2, 0, 'F6', 6, 0.82], [2, 6, 'D6', 2, 0.78], [2, 8, 'C6', 6, 0.78],
          [3, 0, 'A5', 10, 0.78],
          [4, 0, 'Bb5', 4, 0.80], [4, 4, 'C6', 4, 0.82], [4, 8, 'D6', 6, 0.84],
          [5, 0, 'Eb6', 4, 0.84], [5, 4, 'D6', 4, 0.80], [5, 8, 'C6', 6, 0.80],
          [6, 0, 'C6', 8, 0.82], [6, 8, 'D6', 8, 0.84],
          [7, 0, 'F6', 12, 0.86],
        ],
      }),
      compileSection(8, fireflyChordsA, {
        pad: true, padEvery: 1, padVel: 0.56,
        arpVoice: 'chiptune', arpPattern: fireflyArp, arpShift: 12,
        rhodesPattern: [[0, 'chord', 4, 0.58], [4, 'chord', 4, 0.52], [8, 'chord', 4, 0.56], [12, 'chord', 4, 0.52]],
        bassPattern: [[0, 0, 4, 0.78], [4, 12, 2, 0.64], [6, 0, 2, 0.66], [8, 0, 4, 0.76], [12, 5, 4, 0.68]],
        drumPattern: [
          [0, 'kick', 0.80], [4, 'clap', 0.66], [8, 'kick', 0.78], [12, 'clap', 0.70],
          [2, 'hat', 0.42], [6, 'hatOpen', 0.40], [10, 'hat', 0.42], [14, 'hatOpen', 0.44],
        ],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'D6', 4, 0.86], [0, 4, 'Eb6', 2, 0.84], [0, 6, 'D6', 2, 0.80], [0, 8, 'Bb5', 6, 0.84],
          [1, 0, 'F5', 4, 0.80], [1, 4, 'Bb5', 4, 0.82], [1, 8, 'D6', 6, 0.86],
          [2, 0, 'C6', 4, 0.84], [2, 4, 'A5', 4, 0.80], [2, 8, 'F5', 4, 0.78], [2, 12, 'A5', 4, 0.80],
          [3, 0, 'Bb5', 10, 0.84],
          [4, 0, 'G5', 4, 0.82], [4, 4, 'Bb5', 4, 0.84], [4, 8, 'Eb6', 6, 0.86],
          [5, 0, 'D6', 4, 0.84], [5, 4, 'C6', 4, 0.82], [5, 8, 'Bb5', 6, 0.82],
          [6, 0, 'C6', 4, 0.84], [6, 4, 'D6', 4, 0.86], [6, 8, 'C6', 4, 0.82], [6, 12, 'A5', 4, 0.80],
          [7, 0, 'Bb5', 12, 0.86],
        ],
      }),
    ]
  );

  // 7. 《Golden Highway · 10年代欧美民谣电音》 — 124 BPM, D Major / B Minor, 24 Bars (Avicii Folk EDM)
  const wakeChords = [
    { bass: 'B1', notes: ['B3', 'D4', 'F#4', 'B4'] },
    { bass: 'G1', notes: ['G3', 'B3', 'D4', 'G4'] },
    { bass: 'D2', notes: ['D4', 'F#4', 'A4', 'D5'] },
    { bass: 'A1', notes: ['A3', 'C#4', 'E4', 'A4'] },
  ];
  const wakeBuildChords = [
    { bass: 'B1', notes: ['B3', 'D4', 'F#4', 'B4'] },
    { bass: 'G1', notes: ['G3', 'B3', 'D4', 'G4'] },
    { bass: 'D2', notes: ['D4', 'F#4', 'A4', 'D5'] },
    { bass: 'A1', notes: ['A3', 'C#4', 'E4', 'A4'] },
    { bass: 'E2', notes: ['E3', 'G3', 'B3', 'E4'] },
    { bass: 'G1', notes: ['G3', 'B3', 'D4', 'G4'] },
    { bass: 'A1', notes: ['A3', 'C#4', 'E4', 'A4'] },
    { bass: 'A1', notes: ['A3', 'E4', 'G4', 'A4'] },
  ];
  const engWake = buildSong(
    {
      id: 'eng_wake',
      name: 'Golden Highway · 10年代欧美民谣电音',
      artist: 'Avicii Vibe · Folk EDM',
      style: '扫弦木吉他 + 昂扬电音兜风',
      era: '2013',
      bpm: 124,
      isLocal: false,
    },
    [
      // Verse: Acoustic guitar folk drive
      compileSection(8, wakeChords, {
        pad: true, padEvery: 4, padVel: 0.32,
        pluckMode: 'guitar',
        pluckPattern: [
          [0, 'strum', 4, 0.76], [4, 'strum', 3, 0.66], [6, 'strumUp', 3, 0.58],
          [8, 'strum', 4, 0.72], [10, 'strumUp', 3, 0.56], [12, 'strum', 4, 0.70], [14, 'strumUp', 2, 0.54],
        ],
        bassPattern: [[0, 0, 6, 0.68], [8, 0, 6, 0.64]],
        drumPattern: [
          [0, 'kick', 0.72], [4, 'kick', 0.64], [8, 'kick', 0.70], [12, 'kick', 0.66],
          [4, 'shaker', 0.40], [12, 'shaker', 0.42],
        ],
        leadVoice: 'bell',
        melody: [
          [0, 0, 'F#5', 4, 0.72], [0, 4, 'D5', 4, 0.70], [0, 8, 'B4', 6, 0.70],
          [1, 0, 'G5', 4, 0.74], [1, 4, 'F#5', 4, 0.72], [1, 8, 'D5', 6, 0.70],
          [2, 0, 'A5', 6, 0.76], [2, 6, 'F#5', 2, 0.70], [2, 8, 'D5', 6, 0.72],
          [3, 0, 'E5', 10, 0.74],
          [4, 0, 'F#5', 4, 0.74], [4, 4, 'B5', 4, 0.78], [4, 8, 'A5', 6, 0.76],
          [5, 0, 'G5', 4, 0.76], [5, 4, 'F#5', 4, 0.74], [5, 8, 'D5', 6, 0.72],
          [6, 0, 'F#5', 4, 0.76], [6, 4, 'A5', 4, 0.78], [6, 8, 'D6', 6, 0.80],
          [7, 0, 'C#6', 10, 0.78],
        ],
      }),
      // Build-up: Guitar + bright piano chords + rising energy
      compileSection(8, wakeBuildChords, {
        pad: true, padEvery: 2, padVel: 0.46,
        pluckMode: 'guitar',
        pluckPattern: [
          [0, 'strum', 4, 0.78], [4, 'strum', 3, 0.70], [6, 'strumUp', 3, 0.62],
          [8, 'strum', 4, 0.74], [12, 'strum', 4, 0.72],
        ],
        rhodesPattern: [[0, 'chord', 4, 0.56], [4, 'chord', 4, 0.54], [8, 'chord', 4, 0.56], [12, 'chord', 4, 0.58]],
        bassPattern: [[0, 0, 4, 0.74], [4, 0, 4, 0.70], [8, 0, 4, 0.74], [12, 5, 4, 0.68]],
        drumPattern: [
          [0, 'kick', 0.78], [4, 'kick', 0.74], [4, 'clap', 0.58], [8, 'kick', 0.78],
          [12, 'kick', 0.76], [12, 'clap', 0.62], [2, 'hat', 0.36], [6, 'hat', 0.38], [10, 'hat', 0.38], [14, 'hat', 0.42],
        ],
        fill: [[0, 'snare', 0.48], [4, 'snare', 0.54], [8, 'snare', 0.62], [10, 'snare', 0.66], [12, 'snare', 0.72], [14, 'clap', 0.76]],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'D5', 6, 0.76], [0, 8, 'F#5', 6, 0.78],
          [1, 0, 'G5', 6, 0.80], [1, 8, 'B5', 6, 0.82],
          [2, 0, 'A5', 8, 0.82], [2, 8, 'F#5', 6, 0.78],
          [3, 0, 'E5', 12, 0.80],
          [4, 0, 'G5', 6, 0.82], [4, 8, 'B5', 6, 0.84],
          [5, 0, 'B5', 6, 0.84], [5, 8, 'D6', 6, 0.86],
          [6, 0, 'C#6', 8, 0.86], [6, 8, 'E6', 8, 0.88],
          [7, 0, 'E6', 12, 0.88],
        ],
      }),
      // Drop / Anthemic Chorus: Driving synth lead + four-on-the-floor + guitar
      compileSection(8, wakeChords, {
        pad: true, padEvery: 1, padVel: 0.58,
        pluckMode: 'guitar',
        pluckPattern: [[0, 'strum', 4, 0.68], [6, 'strumUp', 3, 0.56], [8, 'strum', 4, 0.66], [12, 'strum', 4, 0.68]],
        rhodesPattern: [[0, 'chord', 3, 0.62], [6, 'chord', 3, 0.58], [10, 'chord', 3, 0.60], [14, 'chord', 2, 0.54]],
        bassPattern: [
          [0, 0, 2, 0.80], [2, 12, 2, 0.66], [4, 0, 2, 0.78], [6, 12, 2, 0.66],
          [8, 0, 2, 0.80], [10, 12, 2, 0.68], [12, 0, 2, 0.78], [14, 5, 2, 0.68],
        ],
        drumPattern: [
          [0, 'kick', 0.84], [2, 'hatOpen', 0.42], [4, 'kick', 0.80], [4, 'clap', 0.72],
          [6, 'hatOpen', 0.42], [8, 'kick', 0.84], [10, 'hatOpen', 0.42], [12, 'kick', 0.80], [12, 'clap', 0.74], [14, 'hatOpen', 0.46],
        ],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'F#5', 3, 0.88], [0, 3, 'A5', 3, 0.86], [0, 6, 'B5', 2, 0.88], [0, 8, 'D6', 4, 0.90], [0, 12, 'B5', 4, 0.84],
          [1, 0, 'B5', 3, 0.86], [1, 3, 'A5', 3, 0.84], [1, 6, 'G5', 2, 0.82], [1, 8, 'B5', 6, 0.88],
          [2, 0, 'A5', 3, 0.88], [2, 3, 'F#5', 3, 0.84], [2, 6, 'D5', 2, 0.82], [2, 8, 'F#5', 4, 0.86], [2, 12, 'A5', 4, 0.86],
          [3, 0, 'E5', 6, 0.84], [3, 6, 'F#5', 2, 0.82], [3, 8, 'A5', 6, 0.86],
          [4, 0, 'D6', 3, 0.90], [4, 3, 'C#6', 3, 0.86], [4, 6, 'B5', 2, 0.84], [4, 8, 'F#5', 4, 0.86], [4, 12, 'B5', 4, 0.88],
          [5, 0, 'D6', 3, 0.90], [5, 3, 'C#6', 3, 0.86], [5, 6, 'B5', 2, 0.84], [5, 8, 'G5', 6, 0.86],
          [6, 0, 'A5', 3, 0.88], [6, 3, 'B5', 3, 0.88], [6, 6, 'D6', 2, 0.90], [6, 8, 'E6', 4, 0.92], [6, 12, 'D6', 4, 0.86],
          [7, 0, 'C#6', 6, 0.88], [7, 8, 'A5', 6, 0.84],
        ],
      }),
    ]
  );

  // 8. 《Call Me Summer · 10年代欧美流行》 — 118 BPM, G Major, 24 Bars (Carly Rae / Taylor Pop)
  const summerChordsA = [
    { bass: 'C2', notes: ['C4', 'E4', 'G4', 'B4'] },
    { bass: 'D2', notes: ['D4', 'F#4', 'A4', 'D5'] },
    { bass: 'E2', notes: ['E4', 'G4', 'B4', 'D5'] },
    { bass: 'G2', notes: ['D4', 'G4', 'B4', 'D5'] },
  ];
  const summerChordsPre = [
    { bass: 'A2', notes: ['C4', 'E4', 'G4', 'A4'] },
    { bass: 'B2', notes: ['D4', 'F#4', 'A4', 'B4'] },
    { bass: 'C2', notes: ['C4', 'E4', 'G4', 'B4'] },
    { bass: 'D2', notes: ['D4', 'F#4', 'A4', 'C5'] },
  ];
  const summerChordsChorus = [
    { bass: 'C2', notes: ['C4', 'E4', 'G4', 'B4'] },
    { bass: 'G2', notes: ['D4', 'G4', 'B4', 'D5'] },
    { bass: 'D2', notes: ['D4', 'F#4', 'A4', 'D5'] },
    { bass: 'E2', notes: ['E4', 'G4', 'B4', 'D5'] },
  ];
  const engSummer = buildSong(
    {
      id: 'eng_summer',
      name: 'Call Me Summer · 10年代欧美流行',
      artist: 'Pop 2012 · Dance Synth-Pop',
      style: '明快放克弦乐 + 青春舞曲',
      era: '2012',
      bpm: 118,
      isLocal: false,
    },
    [
      compileSection(8, summerChordsA, {
        pad: true, padEvery: 2, padVel: 0.36,
        pluckMode: 'guitar',
        pluckPattern: [
          [0, 'strum', 2, 0.68], [3, 'strumUp', 2, 0.56], [6, 'strum', 2, 0.64],
          [10, 'strumUp', 2, 0.58], [12, 'strum', 2, 0.66], [14, 'strumUp', 2, 0.52],
        ],
        bassPattern: [[0, 0, 3, 0.74], [6, 0, 2, 0.64], [8, 5, 3, 0.68], [12, 0, 2, 0.68], [14, 12, 2, 0.58]],
        drumPattern: [
          [0, 'kick', 0.74], [4, 'clap', 0.62], [8, 'kick', 0.72], [12, 'clap', 0.66],
          [2, 'hat', 0.40], [6, 'hat', 0.42], [10, 'hat', 0.40], [14, 'hatOpen', 0.42],
        ],
        leadVoice: 'bell',
        melody: [
          [0, 0, 'B5', 2, 0.76], [0, 2, 'B5', 2, 0.74], [0, 4, 'G5', 4, 0.78], [0, 10, 'E5', 4, 0.72],
          [1, 0, 'A5', 2, 0.76], [1, 2, 'A5', 2, 0.74], [1, 4, 'F#5', 4, 0.76], [1, 10, 'D5', 4, 0.70],
          [2, 0, 'G5', 4, 0.78], [2, 4, 'A5', 4, 0.80], [2, 8, 'B5', 6, 0.82],
          [3, 0, 'D6', 6, 0.82], [3, 8, 'B5', 6, 0.76],
          [4, 0, 'C6', 2, 0.78], [4, 2, 'B5', 2, 0.76], [4, 4, 'G5', 4, 0.78], [4, 10, 'A5', 4, 0.76],
          [5, 0, 'A5', 4, 0.78], [5, 4, 'F#5', 4, 0.76], [5, 8, 'D5', 6, 0.74],
          [6, 0, 'E5', 4, 0.76], [6, 4, 'G5', 4, 0.78], [6, 8, 'B5', 6, 0.80],
          [7, 0, 'A5', 10, 0.78],
        ],
      }),
      compileSection(8, summerChordsPre, {
        pad: true, padEvery: 1, padVel: 0.48,
        rhodesPattern: [[0, 'chord', 4, 0.62], [4, 'chord', 4, 0.56], [8, 'chord', 4, 0.60], [12, 'chord', 4, 0.58]],
        bassPattern: [[0, 0, 4, 0.76], [4, 0, 4, 0.72], [8, 0, 4, 0.76], [12, 5, 4, 0.70]],
        drumPattern: [
          [0, 'kick', 0.76], [4, 'snare', 0.60], [8, 'kick', 0.76], [12, 'snare', 0.64],
          [2, 'shaker', 0.40], [6, 'shaker', 0.40], [10, 'shaker', 0.40], [14, 'hatOpen', 0.44],
        ],
        fill: [[8, 'snare', 0.54], [10, 'snare', 0.58], [12, 'clap', 0.68], [14, 'clap', 0.72]],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'E5', 4, 0.78], [0, 4, 'G5', 4, 0.80], [0, 8, 'A5', 6, 0.82],
          [1, 0, 'F#5', 4, 0.78], [1, 4, 'A5', 4, 0.80], [1, 8, 'B5', 6, 0.84],
          [2, 0, 'G5', 4, 0.82], [2, 4, 'B5', 4, 0.84], [2, 8, 'C6', 6, 0.86],
          [3, 0, 'D6', 12, 0.86],
          [4, 0, 'C6', 4, 0.82], [4, 4, 'B5', 4, 0.80], [4, 8, 'A5', 6, 0.82],
          [5, 0, 'B5', 4, 0.82], [5, 4, 'C6', 4, 0.84], [5, 8, 'D6', 6, 0.86],
          [6, 0, 'E6', 8, 0.88], [6, 8, 'D6', 8, 0.86],
          [7, 0, 'D6', 12, 0.88],
        ],
      }),
      compileSection(8, summerChordsChorus, {
        pad: true, padEvery: 1, padVel: 0.56,
        rhodesPattern: [[0, 'chord', 3, 0.66], [4, 'high', 2, 0.56], [6, 'chord', 3, 0.62], [12, 'chord', 3, 0.64]],
        pluckMode: 'guitar',
        pluckPattern: [[0, 'strum', 2, 0.70], [4, 'strumUp', 2, 0.60], [8, 'strum', 2, 0.68], [12, 'strumUp', 2, 0.62]],
        bassPattern: [
          [0, 0, 3, 0.82], [4, 12, 2, 0.68], [6, 0, 2, 0.70],
          [8, 0, 3, 0.80], [12, 5, 2, 0.70], [14, 12, 2, 0.66],
        ],
        drumPattern: [
          [0, 'kick', 0.82], [2, 'hat', 0.42], [4, 'clap', 0.72], [4, 'kick', 0.68],
          [6, 'hatOpen', 0.42], [8, 'kick', 0.82], [10, 'hat', 0.42], [12, 'clap', 0.74], [12, 'kick', 0.70], [14, 'hatOpen', 0.46],
        ],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'B5', 2, 0.88], [0, 2, 'D6', 2, 0.88], [0, 4, 'E6', 4, 0.90], [0, 8, 'D6', 4, 0.86], [0, 12, 'B5', 4, 0.84],
          [1, 0, 'G5', 4, 0.84], [1, 4, 'A5', 4, 0.86], [1, 8, 'B5', 6, 0.88],
          [2, 0, 'A5', 2, 0.86], [2, 2, 'B5', 2, 0.86], [2, 4, 'D6', 4, 0.88], [2, 8, 'A5', 6, 0.84],
          [3, 0, 'B5', 6, 0.86], [3, 8, 'G5', 6, 0.82],
          [4, 0, 'E6', 4, 0.90], [4, 4, 'D6', 2, 0.86], [4, 6, 'B5', 2, 0.84], [4, 8, 'G5', 4, 0.84], [4, 12, 'B5', 4, 0.86],
          [5, 0, 'D6', 4, 0.90], [5, 4, 'B5', 4, 0.86], [5, 8, 'G5', 6, 0.84],
          [6, 0, 'A5', 4, 0.86], [6, 4, 'B5', 4, 0.88], [6, 8, 'D6', 4, 0.90], [6, 12, 'B5', 4, 0.86],
          [7, 0, 'G5', 12, 0.88],
        ],
        harmonyVoice: 'bell',
        harmony: [
          [0, 4, 'G6', 4, 0.36], [2, 4, 'F#6', 4, 0.36], [4, 0, 'G6', 4, 0.38], [6, 8, 'F#6', 4, 0.36],
        ],
      }),
    ]
  );

  // 9. 《Sunset Boulevard · 10年代欧美抒情》 — 94 BPM, A Minor / C Major, 16 Bars (Maroon 5 / Charlie Puth City-Pop)
  const sunsetChordsA = [
    { bass: 'A1', notes: ['G3', 'B3', 'C4', 'E4'] },
    { bass: 'D2', notes: ['F3', 'A3', 'C4', 'E4'] },
    { bass: 'G1', notes: ['F3', 'A3', 'B3', 'E4'] },
    { bass: 'C2', notes: ['E3', 'G3', 'B3', 'D4'] },
    { bass: 'F1', notes: ['E3', 'A3', 'C4', 'G4'] },
    { bass: 'D2', notes: ['F3', 'A3', 'C4', 'F4'] },
    { bass: 'E2', notes: ['G#3', 'B3', 'D4', 'F4'] },
    { bass: 'A1', notes: ['G3', 'B3', 'C4', 'E4'] },
  ];
  const sunsetChordsB = [
    { bass: 'F1', notes: ['E3', 'A3', 'C4', 'G4'] },
    { bass: 'G1', notes: ['F3', 'A3', 'B3', 'D4'] },
    { bass: 'E2', notes: ['G3', 'B3', 'D4', 'E4'] },
    { bass: 'A1', notes: ['G3', 'B3', 'C4', 'E4'] },
    { bass: 'D2', notes: ['F3', 'A3', 'C4', 'E4'] },
    { bass: 'G1', notes: ['F3', 'A3', 'B3', 'E4'] },
    { bass: 'C2', notes: ['E3', 'G3', 'B3', 'D4'] },
    { bass: 'E2', notes: ['G#3', 'B3', 'D4', 'G4'] },
  ];
  const engSunset = buildSong(
    {
      id: 'eng_sunset',
      name: 'Sunset Boulevard · 10年代欧美抒情',
      artist: 'City-Pop / R&B · Twilight Cruise',
      style: '丝滑电钢 + 律动贝斯',
      era: '2015',
      bpm: 94,
      isLocal: false,
    },
    [
      compileSection(8, sunsetChordsA, {
        pad: true, padEvery: 2, padVel: 0.42,
        rhodesPattern: [
          [0, 'chord', 6, 0.72], [6, 'high', 3, 0.56], [10, 'chord', 4, 0.64], [14, 'high', 2, 0.52],
        ],
        pluckMode: 'guitar',
        pluckPattern: [[2, 2, 2, 0.48], [6, 3, 2, 0.52], [11, 1, 2, 0.46], [14, 2, 2, 0.50]],
        bassPattern: [
          [0, 0, 4, 0.80], [4, 12, 2, 0.64], [7, 0, 3, 0.72],
          [10, 5, 2, 0.66], [12, 0, 2, 0.74], [14, 7, 2, 0.62],
        ],
        drumPattern: [
          [0, 'kick', 0.74], [2, 'hat', 0.36], [4, 'rim', 0.64], [6, 'hat', 0.38],
          [7, 'kick', 0.48], [10, 'kick', 0.66], [12, 'snare', 0.62], [14, 'hatOpen', 0.38],
        ],
        leadVoice: 'flute',
        melody: [
          [0, 2, 'E5', 4, 0.74], [0, 6, 'G5', 4, 0.76], [0, 10, 'A5', 6, 0.78, true],
          [1, 0, 'G5', 4, 0.74], [1, 4, 'F5', 4, 0.72, true], [1, 8, 'E5', 6, 0.74],
          [2, 2, 'D5', 4, 0.74], [2, 6, 'E5', 4, 0.76], [2, 10, 'G5', 6, 0.78, true],
          [3, 0, 'E5', 10, 0.76],
          [4, 2, 'C5', 4, 0.74], [4, 6, 'E5', 4, 0.76], [4, 10, 'G5', 6, 0.78],
          [5, 0, 'F5', 4, 0.76], [5, 4, 'E5', 4, 0.74], [5, 8, 'D5', 6, 0.72],
          [6, 0, 'E5', 4, 0.76], [6, 4, 'G#5', 4, 0.78], [6, 8, 'B5', 6, 0.80, true],
          [7, 0, 'A5', 10, 0.78, true],
        ],
      }),
      compileSection(8, sunsetChordsB, {
        pad: true, padEvery: 1, padVel: 0.52,
        rhodesPattern: [
          [0, 'chord', 5, 0.74], [6, 'chord', 4, 0.64], [10, 'high', 4, 0.60], [14, 'chord', 2, 0.58],
        ],
        pluckMode: 'guitar',
        pluckPattern: [[0, 'strum', 3, 0.54], [6, 'strumUp', 2, 0.50], [10, 2, 2, 0.52], [14, 3, 2, 0.50]],
        bassPattern: [
          [0, 0, 4, 0.82], [4, 12, 2, 0.68], [6, 0, 2, 0.72],
          [8, 5, 4, 0.74], [12, 0, 2, 0.76], [14, 12, 2, 0.66],
        ],
        drumPattern: [
          [0, 'kick', 0.78], [2, 'hat', 0.40], [4, 'snare', 0.66], [6, 'hat', 0.40],
          [8, 'kick', 0.60], [10, 'kick', 0.68], [12, 'snare', 0.68], [14, 'hatOpen', 0.42],
        ],
        leadVoice: 'synth',
        melody: [
          [0, 0, 'A5', 4, 0.82], [0, 4, 'C6', 4, 0.84], [0, 8, 'B5', 4, 0.82], [0, 12, 'G5', 4, 0.78],
          [1, 0, 'A5', 4, 0.80], [1, 4, 'G5', 4, 0.78], [1, 8, 'E5', 6, 0.78],
          [2, 0, 'G5', 4, 0.80], [2, 4, 'B5', 4, 0.84], [2, 8, 'D6', 4, 0.86, true], [2, 12, 'B5', 4, 0.82],
          [3, 0, 'A5', 10, 0.82, true],
          [4, 0, 'C6', 4, 0.84], [4, 4, 'B5', 2, 0.80], [4, 6, 'A5', 2, 0.78], [4, 8, 'G5', 4, 0.80], [4, 12, 'E5', 4, 0.78],
          [5, 0, 'D5', 4, 0.78], [5, 4, 'E5', 4, 0.80], [5, 8, 'G5', 6, 0.82],
          [6, 0, 'E5', 4, 0.80], [6, 4, 'G5', 4, 0.82], [6, 8, 'C6', 6, 0.84],
          [7, 0, 'B5', 6, 0.82], [7, 8, 'G#5', 6, 0.78],
        ],
      }),
    ]
  );

  // 10. 《大丰漫游 · 原声声景》 — 72 BPM, Gentle Adaptive Ambient Soundscape, 16 Bars
  const wanderChords = [
    { bass: 'C2', notes: ['C3', 'G3', 'D4', 'E4'] },
    { bass: 'A1', notes: ['A3', 'E4', 'G4', 'B4'] },
    { bass: 'F2', notes: ['F3', 'C4', 'G4', 'A4'] },
    { bass: 'G2', notes: ['G3', 'D4', 'A4', 'B4'] },
    { bass: 'E2', notes: ['E3', 'B3', 'D4', 'G4'] },
    { bass: 'A1', notes: ['A3', 'E4', 'G4', 'C5'] },
    { bass: 'D2', notes: ['D3', 'A3', 'E4', 'F#4'] },
    { bass: 'G2', notes: ['G3', 'D4', 'G4', 'B4'] },
  ];
  const wander = buildSong(
    {
      id: 'wander',
      name: '大丰漫游 · 原声声景',
      artist: '大丰漫游 · 动态原声',
      style: '温和地区动态和声氛围',
      era: '原声',
      bpm: 72,
      adaptive: true,
      isLocal: false,
    },
    [
      compileSection(8, wanderChords, {
        pad: true, padEvery: 2, padVel: 0.55,
        rhodesPattern: [[0, 'chord', 14, 0.42], [8, 2, 6, 0.34], [12, 3, 4, 0.30]],
        pluckMode: 'guzheng',
        pluckPattern: [[4, 2, 8, 0.32], [12, 3, 6, 0.28]],
        bassPattern: [[0, 0, 14, 0.44]],
        leadVoice: 'bell',
        melody: [
          [0, 6, 'E5', 8, 0.42], [1, 10, 'G5', 8, 0.40],
          [2, 4, 'A5', 10, 0.44], [3, 8, 'G5', 8, 0.40],
          [4, 6, 'D5', 8, 0.40], [5, 8, 'E5', 10, 0.42],
          [6, 4, 'A5', 8, 0.42], [7, 6, 'G5', 10, 0.44],
        ],
      }),
      compileSection(8, wanderChords, {
        pad: true, padEvery: 2, padVel: 0.58,
        rhodesPattern: [[0, 'chord', 12, 0.44], [6, 1, 6, 0.34], [10, 3, 6, 0.36]],
        pluckMode: 'guzheng',
        pluckPattern: [[2, 1, 6, 0.30], [8, 3, 8, 0.34], [14, 2, 4, 0.28]],
        bassPattern: [[0, 0, 14, 0.46]],
        leadVoice: 'flute',
        melody: [
          [0, 2, 'G5', 8, 0.46], [0, 12, 'A5', 4, 0.42],
          [1, 0, 'B5', 10, 0.48, true], [2, 4, 'A5', 6, 0.44], [2, 10, 'G5', 6, 0.42],
          [3, 0, 'E5', 12, 0.44, true], [4, 4, 'G5', 8, 0.46],
          [5, 2, 'C6', 8, 0.48, true], [6, 4, 'A5', 8, 0.44], [7, 2, 'G5', 12, 0.46, true],
        ],
      }),
    ]
  );

  const muteTrack = {
    id: 'mute',
    name: '静音 · 仅环境音',
    artist: '环境声景',
    style: '仅保留自然与城镇音效',
    era: '',
    bpm: 0,
    isLocal: false,
    bars: 0,
    totalSteps: 0,
    timeline: [],
  };

  return [
    xusongRain,
    xusongSnow,
    xuliangCampus,
    wangsulongSweet,
    wangsulongStar,
    engFireflies,
    engWake,
    engSummer,
    engSunset,
    wander,
    muteTrack,
  ];
}

// ── Sequencer & Instrument DSP Engine ───────────────────────────────────────

class BgmSequencer {
  constructor() {
    this.ac = null;
    this.dest = null;

    // Audio graph nodes
    this.musicBus = null;
    this.synthBus = null;
    this.warmFilter = null;
    this.compressor = null;
    this.reverbSend = null;
    this.noiseBuffer = null;

    // Local audio element state
    this.localEl = null;
    this.localSrc = null;
    this.localGain = null;
    this.localConnectedToWebAudio = false;
    this.localTracks = [];
    this.localIdCounter = 0;

    // Catalog
    this.builtInTracks = createTrackCatalog();
    this.trackById = new Map(this.builtInTracks.map(t => [t.id, t]));

    // Playback state
    this.trackId = DEFAULT_TRACK;
    this.lastBuiltInId = DEFAULT_TRACK;
    this.musicVolume = 0.78;
    this.masterVolume = 0.72;
    this.autoCycle = true;
    this.enabled = false;
    this.hidden = false;

    // Context & ducking
    this.context = { area: 'walk', kind: 'open', season: 1, weather: 'clear', night: false };
    this.duckFactor = 1;
    this.extraDuck = 1;
    this.adaptiveShift = 0;

    // Lookahead scheduler state
    this.timerId = 0;
    this.stepIndex = 0;
    this.nextStepTime = 0;
    this.loopCount = 0;
    this.lastLeadFreq = 0;

    this._loadState();
  }

  _loadState() {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        if (typeof data.trackId === 'string') {
          const mapped = LEGACY_MAP[data.trackId] || data.trackId;
          if (this.trackById.has(mapped)) {
            this.trackId = mapped;
            this.lastBuiltInId = mapped;
          }
        }
        if (Number.isFinite(data.volume)) {
          this.musicVolume = Math.max(0, Math.min(1, Number(data.volume)));
        }
        if (typeof data.autoCycle === 'boolean') {
          this.autoCycle = data.autoCycle;
        }
      }
    } catch {}
  }

  _saveState() {
    try {
      if (typeof localStorage === 'undefined') return;
      const persistId = this.isLocalTrack(this.trackId) ? this.lastBuiltInId : this.trackId;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        trackId: persistId,
        volume: Math.round(this.musicVolume * 1000) / 1000,
        autoCycle: this.autoCycle,
      }));
    } catch {}
  }

  attach(ac, dest) {
    if (!ac || !dest) return;
    if (this.ac === ac && this.musicBus) return;
    this.ac = ac;
    this.dest = dest;

    // Shared white/pink noise buffer for drums, flute breath, and pluck attack
    const len = Math.floor(ac.sampleRate * 1.5);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;

    // Master music gain (controlled by musicVolume * duck)
    this.musicBus = ac.createGain();
    this.musicBus.gain.value = 0.0001;
    this.musicBus.connect(dest);

    // Gentle mastering compressor for punchy, clean, never-clipping synth mix
    this.compressor = ac.createDynamicsCompressor();
    this.compressor.threshold.value = -16;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 3.5;
    this.compressor.attack.value = 0.008;
    this.compressor.release.value = 0.18;

    // Warmth filter (subtly adjusts with weather/night/indoors)
    this.warmFilter = ac.createBiquadFilter();
    this.warmFilter.type = 'lowpass';
    this.warmFilter.frequency.value = 12500;
    this.warmFilter.Q.value = 0.5;

    this.synthBus = ac.createGain();
    this.synthBus.gain.value = 0.92;
    this.synthBus.connect(this.warmFilter);
    this.warmFilter.connect(this.compressor);
    this.compressor.connect(this.musicBus);

    // Lush stereo multi-tap echo/reverb network
    this.reverbSend = ac.createGain();
    this.reverbSend.gain.value = 0.34;
    const taps = [
      { delay: 0.043, fb: 0.18, gain: 0.42, pan: -0.55, cut: 3600 },
      { delay: 0.097, fb: 0.24, gain: 0.36, pan: 0.52, cut: 3100 },
      { delay: 0.215, fb: 0.28, gain: 0.26, pan: -0.35, cut: 2500 },
      { delay: 0.335, fb: 0.22, gain: 0.20, pan: 0.38, cut: 2100 },
    ];
    for (const tap of taps) {
      const d = ac.createDelay(0.6);
      const fb = ac.createGain();
      const lp = ac.createBiquadFilter();
      const g = ac.createGain();
      const p = ac.createStereoPanner();
      d.delayTime.value = tap.delay;
      fb.gain.value = tap.fb;
      lp.type = 'lowpass';
      lp.frequency.value = tap.cut;
      g.gain.value = tap.gain;
      p.pan.value = tap.pan;
      this.reverbSend.connect(d);
      d.connect(lp);
      lp.connect(fb);
      fb.connect(d);
      lp.connect(g);
      g.connect(p);
      p.connect(this.compressor);
    }

    // Local audio gain node
    this.localGain = ac.createGain();
    this.localGain.gain.value = 1.0;
    this.localGain.connect(this.musicBus);

    // If local element already created before attach, try routing into Web Audio
    if (this.localEl && !this.localConnectedToWebAudio) {
      this._connectLocalElement();
    }

    this._syncGain(0.18);
    this._syncPlayback();
  }

  _ensureLocalElement() {
    if (this.localEl || typeof Audio === 'undefined') return this.localEl;
    const el = new Audio();
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    el.addEventListener('ended', () => {
      if (!this.isLocalTrack(this.trackId)) return;
      if (this.autoCycle) {
        this.nextTrack();
      } else {
        try {
          el.currentTime = 0;
          el.play().catch(() => {});
        } catch {}
      }
    });
    this.localEl = el;
    this._connectLocalElement();
    return el;
  }

  _connectLocalElement() {
    if (!this.ac || !this.localEl || !this.localGain || this.localConnectedToWebAudio) return;
    try {
      this.localSrc = this.ac.createMediaElementSource(this.localEl);
      this.localSrc.connect(this.localGain);
      this.localConnectedToWebAudio = true;
      this.localEl.volume = 1;
    } catch {
      this.localConnectedToWebAudio = false;
    }
  }

  isLocalTrack(id) {
    return typeof id === 'string' && id.startsWith('local_');
  }

  getAllTracks() {
    // Built-in playable tracks first, then user local tracks, then mute at the end
    const playableBuiltIn = this.builtInTracks.filter(t => t.id !== 'mute');
    const mute = this.builtInTracks.find(t => t.id === 'mute');
    return [...playableBuiltIn, ...this.localTracks, ...(mute ? [mute] : [])];
  }

  getPlayableTracks() {
    return this.getAllTracks().filter(t => t.id !== 'mute');
  }

  getTrack(id = this.trackId) {
    return this.trackById.get(id) || this.trackById.get(DEFAULT_TRACK);
  }

  setEnabled(on) {
    this.enabled = !!on;
    this._syncGain(on ? 0.18 : 0.08);
    this._syncPlayback();
  }

  setHidden(hidden) {
    this.hidden = !!hidden;
    this._syncPlayback();
  }

  setMasterVolume(v) {
    this.masterVolume = Math.max(0, Math.min(1, Number(v) || 0));
    this._syncLocalVolumeFallback();
  }

  setMusicVolume(v) {
    this.musicVolume = Math.max(0, Math.min(1, Number(v) || 0));
    this._saveState();
    this._syncGain(0.08);
    this._syncLocalVolumeFallback();
    return this.musicVolume;
  }

  getMusicVolume() {
    return this.musicVolume;
  }

  setAutoCycle(on) {
    this.autoCycle = !!on;
    this._saveState();
    return this.autoCycle;
  }

  setExtraDuck(factor = 1) {
    this.extraDuck = Math.max(0.25, Math.min(1, Number(factor) || 1));
    this._syncGain(0.22);
  }

  updateContext({ area = 'walk', kind = 'open', season = 1, weather = 'clear', night = false } = {}) {
    this.context = { area, kind, season, weather, night };
    // Smart ducking: slightly lower music in cars/buses/classrooms so ambient & engine/TTS stay clear
    const duck =
      kind === 'car' || kind === 'bus' ? 0.56 :
      kind === 'class' ? 0.62 :
      kind === 'cycle' ? 0.82 :
      weather === 'rain' ? 0.86 :
      1.0;
    this.duckFactor = duck;

    // Gentle adaptive harmonic shift for the 'wander' ambient track
    const areaShift = area === 'school' ? 2 : area === 'park' ? 4 : area === 'street' ? -2 : night ? -3 : 0;
    const seasonShift = season === 0 ? 2 : season === 2 ? -1 : season === 3 ? -2 : 0;
    this.adaptiveShift = areaShift + seasonShift;

    this._syncGain(0.45);
    if (this.ac && this.warmFilter) {
      const cut =
        kind === 'car' || kind === 'class' ? 5200 :
        weather === 'rain' ? 6800 :
        night ? 7600 :
        12800;
      this.warmFilter.frequency.setTargetAtTime(cut, this.ac.currentTime, 0.55);
    }
  }

  setTrack(id) {
    const mapped = LEGACY_MAP[id] || id;
    const target = this.trackById.has(mapped) ? mapped : DEFAULT_TRACK;
    const changed = target !== this.trackId;
    this.trackId = target;
    if (!this.isLocalTrack(target)) this.lastBuiltInId = target;
    this._saveState();

    if (changed) {
      this.stepIndex = 0;
      this.loopCount = 0;
      this.lastLeadFreq = 0;
      if (this.ac && this.musicBus) {
        // Quick soft crossfade dip on track switch
        const now = this.ac.currentTime;
        this.musicBus.gain.cancelScheduledValues(now);
        this.musicBus.gain.setTargetAtTime(0.0001, now, 0.04);
      }
      this._syncPlayback(true);
      setTimeout(() => this._syncGain(0.18), 65);
    } else {
      this._syncGain(0.18);
      this._syncPlayback(false);
    }
    return this.getState();
  }

  nextTrack() {
    const list = this.getPlayableTracks();
    if (!list.length) return this.getState();
    const idx = list.findIndex(t => t.id === this.trackId);
    const next = list[(idx + 1 + list.length) % list.length];
    return this.setTrack(next.id);
  }

  prevTrack() {
    const list = this.getPlayableTracks();
    if (!list.length) return this.getState();
    const idx = list.findIndex(t => t.id === this.trackId);
    const prev = idx < 0 ? list[list.length - 1] : list[(idx - 1 + list.length) % list.length];
    return this.setTrack(prev.id);
  }

  addLocalFiles(fileList) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return [];
    const added = [];
    for (const file of files) {
      if (typeof URL === 'undefined' || !URL.createObjectURL) continue;
      const url = URL.createObjectURL(file);
      const rawName = String(file.name || '本地音乐').replace(/\.[^/.]+$/, '').trim() || '本地音乐';
      let artist = '本地导入';
      let title = rawName;
      const splitIdx = rawName.indexOf(' - ');
      if (splitIdx > 0 && splitIdx < rawName.length - 3) {
        artist = rawName.slice(0, splitIdx).trim();
        title = rawName.slice(splitIdx + 3).trim();
      }
      const id = `local_${this.localIdCounter++}`;
      const track = {
        id,
        name: title,
        artist,
        style: '本地音频',
        era: '自定义',
        bpm: 0,
        isLocal: true,
        url,
        bars: 0,
        totalSteps: 0,
        timeline: [],
      };
      this.localTracks.push(track);
      this.trackById.set(id, track);
      added.push(this._publicTrackMeta(track));
    }
    if (added.length) {
      this.setTrack(added[0].id);
    }
    return added;
  }

  _publicTrackMeta(t) {
    return {
      id: t.id,
      name: t.name,
      artist: t.artist || '',
      style: t.style || '',
      era: t.era || '',
      bpm: t.bpm || 0,
      isLocal: !!t.isLocal,
    };
  }

  getState() {
    const cur = this.getTrack(this.trackId);
    const all = this.getAllTracks();
    const choices = {};
    const tracks = [];
    for (const t of all) {
      choices[t.id] = t.name;
      tracks.push(this._publicTrackMeta(t));
    }
    return {
      id: cur.id,
      name: cur.name,
      artist: cur.artist || '',
      style: cur.style || '',
      era: cur.era || '',
      bpm: cur.bpm || 0,
      isLocal: !!cur.isLocal,
      volume: this.musicVolume,
      autoCycle: this.autoCycle,
      tracks,
      choices,
    };
  }

  _targetBusGain() {
    if (!this.enabled || this.hidden || this.trackId === 'mute') return 0.00001;
    const track = this.getTrack(this.trackId);
    const base = track.isLocal ? 0.52 : 0.30;
    return Math.max(0.00001, base * this.musicVolume * this.duckFactor * this.extraDuck);
  }

  _syncGain(tc = 0.16) {
    if (this.ac && this.musicBus) {
      this.musicBus.gain.setTargetAtTime(this._targetBusGain(), this.ac.currentTime, tc);
    }
    this._syncLocalVolumeFallback();
  }

  _syncLocalVolumeFallback() {
    if (!this.localEl) return;
    if (this.localConnectedToWebAudio) {
      this.localEl.volume = 1;
    } else {
      const active = this.enabled && !this.hidden && this.isLocalTrack(this.trackId);
      const vol = active ? Math.max(0, Math.min(1, this.masterVolume * this.musicVolume * this.duckFactor * this.extraDuck * 0.72)) : 0;
      this.localEl.volume = vol;
    }
  }

  _stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = 0;
    }
  }

  _stopLocal() {
    if (this.localEl && !this.localEl.paused) {
      try { this.localEl.pause(); } catch {}
    }
  }

  _syncPlayback(forceReloadLocal = false) {
    const shouldPlay = this.enabled && !this.hidden && this.trackId !== 'mute';
    if (!shouldPlay) {
      this._stopTimer();
      this._stopLocal();
      return;
    }
    const track = this.getTrack(this.trackId);
    if (track.isLocal) {
      this._stopTimer();
      const el = this._ensureLocalElement();
      if (!el) return;
      if (forceReloadLocal || el.src !== track.url) {
        el.src = track.url;
        el.currentTime = 0;
      }
      this._syncLocalVolumeFallback();
      el.play().catch(() => {});
      return;
    }

    // Built-in Web Audio sequencer track
    this._stopLocal();
    if (!this.ac || !this.synthBus) return;
    if (!this.timerId) {
      this.nextStepTime = this.ac.currentTime + 0.06;
      this.timerId = setInterval(() => this._schedulerTick(), LOOKAHEAD_MS);
    }
  }

  _schedulerTick() {
    if (!this.ac || !this.enabled || this.hidden || this.trackId === 'mute') {
      this._stopTimer();
      return;
    }
    if (this.ac.state === 'suspended') return;
    const track = this.getTrack(this.trackId);
    if (!track || track.isLocal || !track.totalSteps) return;

    const now = this.ac.currentTime;
    // Prevent backlog bursts after tab sleep or debugger pause
    if (this.nextStepTime < now - 0.25) {
      this.nextStepTime = now + 0.05;
    }

    const stepSec = 60 / track.bpm / 4; // 16th note duration
    while (this.nextStepTime < now + SCHEDULE_AHEAD_SEC) {
      this._scheduleStep(track, this.stepIndex, this.nextStepTime, stepSec);
      this.nextStepTime += stepSec;
      this.stepIndex++;
      if (this.stepIndex >= track.totalSteps) {
        this.stepIndex = 0;
        this.loopCount++;
        if (this.autoCycle && this.loopCount >= LOOPS_BEFORE_CYCLE) {
          this.loopCount = 0;
          // Defer switch slightly so current bar resolves cleanly
          setTimeout(() => {
            if (this.enabled && !this.hidden && this.trackId === track.id && this.autoCycle) {
              this.nextTrack();
            }
          }, 120);
          return;
        }
      }
    }
  }

  _scheduleStep(track, idx, time, stepSec) {
    const events = track.timeline[idx];
    if (!events || !events.length) return;
    const shift = track.adaptive ? this.adaptiveShift : 0;

    for (const ev of events) {
      const durSec = (ev.dur || 2) * stepSec;
      switch (ev.inst) {
        case 'rhodes':
          this._playRhodes(time, ev.notes, durSec, ev.vel ?? 0.6, shift);
          break;
        case 'pluck':
          this._playPluck(time, ev.notes, durSec, ev.vel ?? 0.65, ev.mode || 'guzheng', !!ev.strum, shift);
          break;
        case 'lead':
          this._playLead(time, ev.notes[0] + shift, durSec, ev.vel ?? 0.75, ev.voice || 'flute', !!ev.glide, ev.pan);
          break;
        case 'bass':
          this._playBass(time, ev.notes[0] + shift, durSec, ev.vel ?? 0.72);
          break;
        case 'pad':
          this._playPad(time, ev.notes, durSec, ev.vel ?? 0.45, shift);
          break;
        case 'drum':
          this._playDrum(time, ev.hit, ev.vel ?? 0.65);
          break;
      }
    }
  }

  // ── Instrument Synthesizers ─────────────────────────────────────────────

  _playRhodes(t, notes, dur, vel, shift = 0) {
    const ac = this.ac;
    const perNoteGain = (0.135 * vel) / Math.sqrt(Math.max(1, notes.length));
    for (let i = 0; i < notes.length; i++) {
      const midi = notes[i] + shift;
      const freq = midiToFreq(midi);
      const start = t + i * 0.008; // Natural human chord roll
      const hold = Math.max(0.14, dur * 1.05);

      const osc1 = ac.createOscillator();
      const osc2 = ac.createOscillator();
      const tineGain = ac.createGain();
      const filter = ac.createBiquadFilter();
      const env = ac.createGain();
      const pan = ac.createStereoPanner();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2.002, start);

      // Electric piano bell tine bursts quickly then melts into warm fundamental
      tineGain.gain.setValueAtTime(0.42 * vel, start);
      tineGain.gain.exponentialRampToValueAtTime(0.05, start + 0.14);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400 + vel * 2600, start);
      filter.frequency.exponentialRampToValueAtTime(780 + vel * 650, start + hold);
      filter.Q.value = 0.8;

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(perNoteGain, start + 0.011);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, perNoteGain * 0.42), start + hold * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0001, start + hold + 0.12);

      pan.pan.value = Math.max(-0.45, Math.min(0.45, (midi - 60) * 0.022));

      osc1.connect(filter);
      osc2.connect(tineGain);
      tineGain.connect(filter);
      filter.connect(env);
      env.connect(pan);
      pan.connect(this.synthBus);

      const wet = ac.createGain();
      wet.gain.value = 0.28;
      pan.connect(wet);
      wet.connect(this.reverbSend);

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + hold + 0.16);
      osc2.stop(start + hold + 0.16);
    }
  }

  _playPluck(t, notes, dur, vel, mode = 'guzheng', strum = false, shift = 0) {
    const ac = this.ac;
    const isGuzheng = mode === 'guzheng';
    const perNoteGain = ((isGuzheng ? 0.125 : 0.115) * vel) / Math.sqrt(Math.max(1, notes.length));

    for (let i = 0; i < notes.length; i++) {
      const midi = notes[i] + shift;
      const freq = midiToFreq(midi);
      const start = t + (strum ? i * 0.016 : 0);
      const decay = Math.max(0.22, Math.min(1.6, dur * (isGuzheng ? 1.35 : 0.95)));

      const osc1 = ac.createOscillator();
      const osc2 = ac.createOscillator();
      const g2 = ac.createGain();
      const filter = ac.createBiquadFilter();
      const env = ac.createGain();
      const pan = ac.createStereoPanner();

      osc1.type = isGuzheng ? 'sawtooth' : 'triangle';
      osc1.frequency.setValueAtTime(freq, start);
      if (isGuzheng) {
        // Subtle silk-string pitch settle on pluck attack
        osc1.frequency.setValueAtTime(freq * 1.007, start);
        osc1.frequency.exponentialRampToValueAtTime(freq, start + 0.045);
      }

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * (isGuzheng ? 3.004 : 2.0), start);
      g2.gain.setValueAtTime(isGuzheng ? 0.36 : 0.22, start);
      g2.gain.exponentialRampToValueAtTime(0.02, start + decay * 0.45);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isGuzheng ? 5200 : 3400, start);
      filter.frequency.exponentialRampToValueAtTime(isGuzheng ? 1050 : 760, start + decay);
      filter.Q.value = isGuzheng ? 1.4 : 0.9;

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(perNoteGain, start + 0.004);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, perNoteGain * 0.24), start + decay * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0001, start + decay + 0.08);

      pan.pan.value = Math.max(-0.55, Math.min(0.55, (isGuzheng ? 0.22 : -0.18) + (midi - 64) * 0.02));

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(env);
      env.connect(pan);
      pan.connect(this.synthBus);

      const wet = ac.createGain();
      wet.gain.value = isGuzheng ? 0.46 : 0.24;
      pan.connect(wet);
      wet.connect(this.reverbSend);

      // Tiny nail/pick transient click for realism
      if (this.noiseBuffer && i === 0) {
        const src = ac.createBufferSource();
        const nf = ac.createBiquadFilter();
        const ng = ac.createGain();
        src.buffer = this.noiseBuffer;
        nf.type = 'bandpass';
        nf.frequency.value = isGuzheng ? 3800 : 2400;
        nf.Q.value = 1.6;
        ng.gain.setValueAtTime(0.0001, start);
        ng.gain.linearRampToValueAtTime(perNoteGain * 0.45, start + 0.002);
        ng.gain.exponentialRampToValueAtTime(0.0001, start + 0.022);
        src.connect(nf);
        nf.connect(ng);
        ng.connect(pan);
        src.start(start, Math.random() * 0.6, 0.03);
      }

      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + decay + 0.12);
      osc2.stop(start + decay + 0.12);
    }
  }

  _playLead(t, midi, dur, vel, voice = 'flute', glide = false, customPan = undefined) {
    const ac = this.ac;
    const freq = midiToFreq(midi);
    const hold = Math.max(0.09, dur);
    const pan = ac.createStereoPanner();
    pan.pan.value = customPan !== undefined ? customPan : voice === 'flute' ? -0.08 : 0.06;

    if (voice === 'flute') {
      // Expressive bamboo flute / lyrical lead with delayed vibrato & portamento
      const osc = ac.createOscillator();
      const osc2 = ac.createOscillator();
      const g2 = ac.createGain();
      const filter = ac.createBiquadFilter();
      const env = ac.createGain();
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();

      osc.type = 'triangle';
      osc2.type = 'sine';
      g2.gain.value = 0.55;

      const startFreq = glide && this.lastLeadFreq > 80 && Math.abs(Math.log2(freq / this.lastLeadFreq)) < 1
        ? this.lastLeadFreq
        : freq * 0.992;
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + (glide ? 0.065 : 0.025));
      osc2.frequency.setValueAtTime(startFreq * 2, t);
      osc2.frequency.exponentialRampToValueAtTime(freq * 2, t + (glide ? 0.065 : 0.025));

      // Gentle delayed vibrato
      lfo.type = 'sine';
      lfo.frequency.value = 5.4;
      lfoGain.gain.setValueAtTime(0, t);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.0085, t + Math.min(0.28, hold * 0.65));
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfoGain.connect(osc2.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400 + vel * 1400, t);
      filter.Q.value = 0.9;

      const peak = 0.13 * vel;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.042);
      env.gain.setValueAtTime(peak * 0.88, t + hold * 0.72);
      env.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.12);

      osc.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(env);
      env.connect(pan);
      pan.connect(this.synthBus);

      const wet = ac.createGain();
      wet.gain.value = 0.52;
      pan.connect(wet);
      wet.connect(this.reverbSend);

      // Soft airy breath chiff at attack
      if (this.noiseBuffer) {
        const bSrc = ac.createBufferSource();
        const bf = ac.createBiquadFilter();
        const bg = ac.createGain();
        bSrc.buffer = this.noiseBuffer;
        bf.type = 'bandpass';
        bf.frequency.value = Math.min(4800, freq * 2.2);
        bf.Q.value = 2.5;
        bg.gain.setValueAtTime(0.0001, t);
        bg.gain.linearRampToValueAtTime(peak * 0.22, t + 0.02);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
        bSrc.connect(bf);
        bf.connect(bg);
        bg.connect(pan);
        bSrc.start(t, Math.random() * 0.6, 0.1);
      }

      osc.start(t);
      osc2.start(t);
      lfo.start(t);
      const end = t + hold + 0.15;
      osc.stop(end);
      osc2.stop(end);
      lfo.stop(end);
      this.lastLeadFreq = freq;
      return;
    }

    if (voice === 'bell' || voice === 'marimba') {
      const isMarimba = voice === 'marimba';
      const osc1 = ac.createOscillator();
      const osc2 = ac.createOscillator();
      const g2 = ac.createGain();
      const env = ac.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, t);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * (isMarimba ? 4.0 : 2.756), t);
      g2.gain.setValueAtTime(isMarimba ? 0.24 : 0.34, t);
      g2.gain.exponentialRampToValueAtTime(0.005, t + (isMarimba ? 0.045 : 0.22));

      const peak = (isMarimba ? 0.14 : 0.11) * vel;
      const decay = isMarimba ? Math.min(0.28, hold * 1.1) : Math.max(0.32, hold * 1.45);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t + decay);

      osc1.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(pan);
      pan.connect(this.synthBus);

      const wet = ac.createGain();
      wet.gain.value = isMarimba ? 0.22 : 0.56;
      pan.connect(wet);
      wet.connect(this.reverbSend);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + decay + 0.05);
      osc2.stop(t + decay + 0.05);
      return;
    }

    if (voice === 'chiptune') {
      // Dreamy Owl City 8-bit square-ish arpeggio sparkle
      const osc = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const env = ac.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, t);
      filter.frequency.exponentialRampToValueAtTime(1350, t + hold + 0.05);
      filter.Q.value = 1.2;

      const peak = 0.068 * vel;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.07);

      osc.connect(filter);
      filter.connect(env);
      env.connect(pan);
      pan.connect(this.synthBus);

      const wet = ac.createGain();
      wet.gain.value = 0.45;
      pan.connect(wet);
      wet.connect(this.reverbSend);

      osc.start(t);
      osc.stop(t + hold + 0.1);
      return;
    }

    // Default 'synth': lush detuned 2010s pop/EDM lead with warm filter & portamento
    const oscA = ac.createOscillator();
    const oscB = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const env = ac.createGain();

    oscA.type = 'sawtooth';
    oscB.type = 'triangle';
    const startFreq = glide && this.lastLeadFreq > 80 && Math.abs(Math.log2(freq / this.lastLeadFreq)) < 1
      ? this.lastLeadFreq
      : freq;
    oscA.frequency.setValueAtTime(startFreq * 0.9965, t);
    oscA.frequency.exponentialRampToValueAtTime(freq * 0.9965, t + 0.045);
    oscB.frequency.setValueAtTime(startFreq * 1.0035, t);
    oscB.frequency.exponentialRampToValueAtTime(freq * 1.0035, t + 0.045);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200 + vel * 2400, t);
    filter.frequency.exponentialRampToValueAtTime(1250 + vel * 900, t + hold + 0.08);
    filter.Q.value = 1.6;

    const peak = 0.115 * vel;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.014);
    env.gain.setValueAtTime(peak * 0.82, t + hold * 0.78);
    env.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.11);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(pan);
    pan.connect(this.synthBus);

    const wet = ac.createGain();
    wet.gain.value = 0.44;
    pan.connect(wet);
    wet.connect(this.reverbSend);

    oscA.start(t);
    oscB.start(t);
    oscA.stop(t + hold + 0.14);
    oscB.stop(t + hold + 0.14);
    this.lastLeadFreq = freq;
  }

  _playBass(t, midi, dur, vel) {
    const ac = this.ac;
    const freq = midiToFreq(midi);
    const hold = Math.max(0.10, dur * 0.96);

    const sub = ac.createOscillator();
    const body = ac.createOscillator();
    const bodyGain = ac.createGain();
    const filter = ac.createBiquadFilter();
    const env = ac.createGain();

    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, t);
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq * 2, t);
    bodyGain.gain.value = 0.34;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520 + vel * 240, t);
    filter.frequency.exponentialRampToValueAtTime(240, t + hold);

    const peak = 0.21 * vel;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.012);
    env.gain.setValueAtTime(peak * 0.78, t + hold * 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.05);

    sub.connect(filter);
    body.connect(bodyGain);
    bodyGain.connect(filter);
    filter.connect(env);
    env.connect(this.synthBus);

    sub.start(t);
    body.start(t);
    sub.stop(t + hold + 0.08);
    body.stop(t + hold + 0.08);
  }

  _playPad(t, notes, dur, vel, shift = 0) {
    const ac = this.ac;
    const hold = Math.max(0.8, dur);
    const perNote = (0.068 * vel) / Math.sqrt(Math.max(1, notes.length));
    const filter = ac.createBiquadFilter();
    const env = ac.createGain();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, t);
    filter.frequency.linearRampToValueAtTime(1850, t + hold * 0.45);
    filter.frequency.linearRampToValueAtTime(1050, t + hold);
    filter.Q.value = 0.6;

    const atk = Math.min(0.45, hold * 0.28);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(perNote, t + atk);
    env.gain.setValueAtTime(perNote * 0.85, t + hold * 0.76);
    env.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.35);

    filter.connect(env);
    env.connect(this.synthBus);

    const wet = ac.createGain();
    wet.gain.value = 0.62;
    env.connect(wet);
    wet.connect(this.reverbSend);

    for (let i = 0; i < notes.length; i++) {
      const freq = midiToFreq(notes[i] + shift);
      const o1 = ac.createOscillator();
      const o2 = ac.createOscillator();
      const p = ac.createStereoPanner();
      o1.type = 'triangle';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq * 0.997, t);
      o2.frequency.setValueAtTime(freq * 1.003, t);
      p.pan.value = (i % 2 ? 1 : -1) * 0.32;
      o1.connect(p);
      o2.connect(p);
      p.connect(filter);
      o1.start(t);
      o2.start(t);
      o1.stop(t + hold + 0.4);
      o2.stop(t + hold + 0.4);
    }
  }

  _playDrum(t, hit, vel) {
    const ac = this.ac;
    if (hit === 'kick') {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(132, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.085);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.24 * vel, t + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(env);
      env.connect(this.synthBus);
      osc.start(t);
      osc.stop(t + 0.25);
      return;
    }

    if (hit === 'rim') {
      const osc = ac.createOscillator();
      const env = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(490, t);
      osc.frequency.exponentialRampToValueAtTime(260, t + 0.032);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.095 * vel, t + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      osc.connect(env);
      env.connect(this.synthBus);
      osc.start(t);
      osc.stop(t + 0.07);
      if (this.noiseBuffer) {
        const s = ac.createBufferSource();
        const f = ac.createBiquadFilter();
        const g = ac.createGain();
        s.buffer = this.noiseBuffer;
        f.type = 'bandpass';
        f.frequency.value = 1950;
        f.Q.value = 2.2;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.075 * vel, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        s.connect(f);
        f.connect(g);
        g.connect(this.synthBus);
        s.start(t, Math.random() * 0.5, 0.06);
      }
      return;
    }

    if (hit === 'snare' || hit === 'clap') {
      const isClap = hit === 'clap';
      if (!isClap) {
        const body = ac.createOscillator();
        const bg = ac.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(195, t);
        body.frequency.exponentialRampToValueAtTime(115, t + 0.07);
        bg.gain.setValueAtTime(0.0001, t);
        bg.gain.linearRampToValueAtTime(0.095 * vel, t + 0.003);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        body.connect(bg);
        bg.connect(this.synthBus);
        body.start(t);
        body.stop(t + 0.13);
      }
      if (this.noiseBuffer) {
        const taps = isClap ? [0, 0.011, 0.022] : [0];
        for (const off of taps) {
          const s = ac.createBufferSource();
          const f = ac.createBiquadFilter();
          const g = ac.createGain();
          s.buffer = this.noiseBuffer;
          f.type = 'bandpass';
          f.frequency.value = isClap ? 1550 : 1850;
          f.Q.value = isClap ? 1.1 : 0.9;
          const dur = isClap ? 0.13 : 0.15;
          g.gain.setValueAtTime(0.0001, t + off);
          g.gain.linearRampToValueAtTime((isClap ? 0.068 : 0.095) * vel, t + off + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + off + dur);
          s.connect(f);
          f.connect(g);
          g.connect(this.synthBus);
          const wet = ac.createGain();
          wet.gain.value = 0.22;
          g.connect(wet);
          wet.connect(this.reverbSend);
          s.start(t + off, Math.random() * 0.5, dur + 0.03);
        }
      }
      return;
    }

    if ((hit === 'hat' || hit === 'hatOpen' || hit === 'shaker') && this.noiseBuffer) {
      const s = ac.createBufferSource();
      const f = ac.createBiquadFilter();
      const g = ac.createGain();
      const p = ac.createStereoPanner();
      s.buffer = this.noiseBuffer;
      f.type = hit === 'shaker' ? 'bandpass' : 'highpass';
      f.frequency.value = hit === 'shaker' ? 5800 : 7600;
      f.Q.value = hit === 'shaker' ? 1.8 : 0.8;
      const dur = hit === 'hatOpen' ? 0.19 : hit === 'shaker' ? 0.065 : 0.048;
      const peak = (hit === 'hatOpen' ? 0.048 : hit === 'shaker' ? 0.038 : 0.042) * vel;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + (hit === 'shaker' ? 0.014 : 0.002));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      p.pan.value = hit === 'shaker' ? -0.18 : 0.16;
      s.connect(f);
      f.connect(g);
      g.connect(p);
      p.connect(this.synthBus);
      s.start(t, Math.random() * 0.6, dur + 0.02);
    }
  }
}

export const bgmSequencer = new BgmSequencer();

export function setMusicTrack(id) { return bgmSequencer.setTrack(id); }
export function nextMusicTrack() { return bgmSequencer.nextTrack(); }
export function prevMusicTrack() { return bgmSequencer.prevTrack(); }
export function setMusicVolume(v) { return bgmSequencer.setMusicVolume(v); }
export function getMusicVolume() { return bgmSequencer.getMusicVolume(); }
export function setMusicAutoCycle(on) { return bgmSequencer.setAutoCycle(on); }
export function addLocalMusicFiles(fileList) { return bgmSequencer.addLocalFiles(fileList); }
export function musicTrackState() { return bgmSequencer.getState(); }
