// Reads a film as small frames (W x H, rgb, FPS a second) and loudness (one dB value every 0.1 s). Works the same in Node and in a browser.
export const FW = 48, FH = 48, FPS = 12;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const N = FW * FH * 3;
/** How much two frames differ: pixels (0-255) and colour histogram (0-1). */
export function differ(a, b) { let p = 0; const ha = new Int32Array(64), hb = new Int32Array(64); for (let i = 0; i < N; i += 3) { p += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); ha[(a[i] >> 6) * 16 + (a[i + 1] >> 6) * 4 + (a[i + 2] >> 6)]++; hb[(b[i] >> 6) * 16 + (b[i + 1] >> 6) * 4 + (b[i + 2] >> 6)]++; } let h = 0; for (let i = 0; i < 64; i++) h += Math.abs(ha[i] - hb[i]); return [p / N, h / (2 * FW * FH)]; }
const bright = (f) => { let s = 0; for (let i = 0; i < N; i++) s += f[i]; return s / N; };
/** Cuts are single jumps that stand out from what moves around them. */
export function cuts(frames, fps = FPS) {
  const d = [], h = []; for (let i = 1; i < frames.length; i++) { const [p, q] = differ(frames[i - 1], frames[i]); d.push(p); h.push(q); } const out = [];
  for (let i = 0; i < d.length; i++) { const near = []; for (let k = Math.max(0, i - 6); k <= Math.min(d.length - 1, i + 6); k++) if (k !== i) near.push(d[k]); const m = med(near), top = d[i] >= (d[i - 1] ?? 0) && d[i] > (d[i + 1] ?? 0); if (top && d[i] > 9 && d[i] > m * 3 + 6 && (h[i] > 0.12 || d[i] > 34)) { const t = (i + 1) / fps; if (!out.length || t - out.at(-1) >= 0.25) out.push(t); } }
  return { cuts: out, move: [0, ...d] };
}
/** Everything that can be measured without guessing what the film means. */
export function readFilm({ frames, loud, length, fps = FPS }) {
  const c = cuts(frames, fps), edges = [0, ...c.cuts.filter((t) => t < length - 0.1), length], shots = edges.slice(0, -1).map((a, i) => { const b = edges[i + 1], mv = c.move.slice(Math.round(a * fps) + 1, Math.round(b * fps)); return { start: a, end: b, move: +med(mv).toFixed(2) }; });
  const still = []; let from = null; for (let i = 1; i <= c.move.length; i++) { const quiet = i < c.move.length && c.move[i] < 0.9; if (quiet && from === null) from = i - 1; if (!quiet && from !== null) { if ((i - 1 - from) / fps >= 1.5) still.push([from / fps, Math.min(length, (i - 1) / fps)]); from = null; } }
  let dark = 0; while (dark < frames.length && bright(frames[dark]) < 12) dark++; const L = loud ?? null, first = L ? L.findIndex((v, i) => v > -42 && (L[i + 1] ?? v) > -48) : -1;
  return { length, shots, still, dark: dark / fps, sound: L ? (first < 0 ? null : first / 10) : undefined, loud: L };
}
/** What a film's opening gives the viewer. Facts only, each with a time. */
export function filmNotes(f, words = []) {
  const o = [], in3 = f.shots.filter((s) => s.start < 3).length;
  if (f.dark >= 0.15) o.push({ k: 'dark', at: 0, to: f.dark, bad: true }); if (f.sound === null) o.push({ k: 'mute', at: 0 }); else if (f.sound > 0.4) o.push({ k: 'late', at: 0, to: f.sound, bad: f.sound > 0.8 });
  o.push({ k: 'shots3', at: 0, n: in3, first: f.shots[0]?.end ?? f.length, only: f.shots.length === 1 }); for (const [a, b] of f.still) o.push({ k: 'still', at: a, to: b, bad: true });
  if (words.length) { o.push({ k: 'said3', at: 0, text: words.filter((w) => w.start < 3).map((w) => (w.end <= 3 ? w.text : w.text.split(/\s+/).slice(0, Math.max(1, Math.round((w.text.split(/\s+/).length * (3 - w.start)) / Math.max(0.1, w.end - w.start)))).join(' '))).join(' ') }); if (words[0].start > 1) o.push({ k: 'lateword', at: 0, to: words[0].start, bad: true }); if (hello(words[0].text)) o.push({ k: 'hello', at: words[0].start, text: words[0].text, bad: true }); }
  return o;
}
export const hello = (s) => /^\W*(hi|hey|hello|what'?s up|welcome( back)?|good (morning|evening)|in (this|today'?s) video|today (i|we)('|’| a| w)|my name is|merhaba|selam|herkese|arkadaşlar|bugün(kü)? (sizlere|video)|hoş ?geldin)\b/i.test(s) || /^[\s\p{P}]*(大家好|哈喽|嗨|你好|欢迎|今天(给大家|我们|来)|我是)/u.test(s);
/** .srt or .vtt into words with times. */
export function subtitles(t) { const s = (x) => { const p = x.replace(',', '.').split(':').map(Number); return p.reduce((a, b) => a * 60 + b, 0); }, o = []; for (const b of String(t).replace(/\r/g, '').split(/\n\s*\n/)) { const m = b.match(/((?:\d+:)?\d+:\d+[.,]\d+)\s*-->\s*((?:\d+:)?\d+:\d+[.,]\d+)[^\n]*\n([\s\S]+)/); if (m) { const text = m[3].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); if (text) o.push({ start: s(m[1]), end: s(m[2]), text }); } } return o; }
