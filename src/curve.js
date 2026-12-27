// Reads a retention curve and finds the moments where more people left than the curve around it explains.
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; };
const secs = (s) => { s = String(s).trim(); if (/^\d+(:\d+(\.\d+)?)+$/.test(s)) return s.split(':').reduce((a, b) => a * 60 + Number(b), 0); return Number(s.replace(/s$|%$/i, '')); };
/** Accepts "0:100 1:82 3:61", CSV with time and percent, or YouTube Analytics rows. Times may be seconds, m:ss, percent or 0-1 of the film. */
export function parseCurve(input, length) {
  let rows = [], share = false; const t = typeof input === 'string' ? input.trim() : input;
  if (typeof t !== 'string') rows = (t.rows ?? t).map((r) => (Array.isArray(r) ? r : [r.time ?? r.elapsedVideoTimeRatio, r.keep ?? r.audienceWatchRatio]));
  else if (/^[[{]/.test(t)) return parseCurve(JSON.parse(t), length);
  else if (/\n/.test(t) || /[,;\t]/.test(t)) rows = t.split('\n').map((l) => (l.includes(';') ? l.split(';').map((c) => c.replace(',', '.')) : l.split(/[,\t]/)).map((c) => c.replace(/^"|"$/g, '').trim())).map((c) => { if (c[0]?.endsWith('%')) share = true; return [secs(c[0]), secs(c[1])]; });
  else rows = t.split(/\s+/).map((p) => { const m = p.match(/^(.+)[:=]([\d.]+)%?$/); return m ? [secs(m[1]), Number(m[2])] : [NaN, NaN]; });
  rows = rows.map(([a, b]) => [Number(a), Number(b)]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b >= 0).sort((a, b) => a[0] - b[0]).filter((r, i, a) => !i || r[0] > a[i - 1][0]); if (rows.length < 4) throw new Error('A curve needs at least 4 points, such as "0:100 1:82 3:61 5:55"');
  const last = rows.at(-1)[0]; if (last <= 1.001 && length) rows = rows.map(([a, b]) => [a * length, b]); else if (share && length) rows = rows.map(([a, b]) => [(a / 100) * length, b]); if (Math.max(...rows.map((r) => r[1])) <= 3) rows = rows.map(([a, b]) => [a, b * 100]); if (length && rows.at(-1)[0] > length * 1.1 + 1) throw new Error(`The curve ends at ${rows.at(-1)[0]} s, but the film is only ${length.toFixed(1)} s long`); return rows;
}
export const keepAt = (c, t) => { if (t <= c[0][0]) return c[0][1]; for (let i = 1; i < c.length; i++) if (t <= c[i][0]) { const [a, x] = c[i - 1], [b, y] = c[i]; return x + ((y - x) * (t - a)) / (b - a); } return c.at(-1)[1]; };
/**
 * Every curve falls. A drop counts only if people left much faster than just before and after, by more than the curve's own shaking, and if it cost at least `min` of 100 viewers.
 * The first 3 seconds are reported as they are: everybody loses people there.
 */
export function drops(c, { min = 1.5, k = 5 } = {}) {
  const st = []; for (let i = 1; i < c.length; i++) { const [a, x] = c[i - 1], [b, y] = c[i]; st.push({ a, b, lost: x - y, x, rate: x > 0 ? (x - y) / x / (b - a) : 0 }); }
  const base = st.map((s, i) => { const n = []; for (let j = Math.max(0, i - 6); j <= Math.min(st.length - 1, i + 6); j++) if (Math.abs(j - i) > 1) n.push(st[j].rate); return med(n); }), res = st.map((s, i) => s.rate - base[i]), late = res.filter((_, i) => st[i].a >= 3), noise = Math.max(1e-4, 1.4826 * med((late.length > 5 ? late : res).map(Math.abs))), hot = st.map((s, i) => s.a >= 2.5 && res[i] > k * noise * Math.min(1.8, Math.sqrt(1 + 4 / s.a)) && s.lost > 0), out = [];
  for (let i = 0; i < st.length; i++) if (hot[i]) { let j = i; while (hot[j + 1]) j++; let lost = 0, normal = 0; for (let q = i; q <= j; q++) { lost += st[q].lost; normal += st[q].x * base[q] * (st[q].b - st[q].a); } if (lost - normal >= min) out.push({ start: st[i].a, end: st[j].b, lost: +lost.toFixed(1), usual: +Math.max(0, normal).toFixed(1) }); i = j; }
  return { at3: +keepAt(c, 3).toFixed(1), at1: +keepAt(c, 1).toFixed(1), end: +c.at(-1)[1].toFixed(1), step: +med(st.map((s) => s.b - s.a)).toFixed(2), drops: out.sort((a, b) => b.lost - b.usual - (a.lost - a.usual)) };
}
/** The shot and words people had in front of them when they left. A finger needs about a second, so look just before. */
export function pin(d, shots, words = []) { const t = Math.max(0, d.start - 0.4), i = Math.max(0, shots.findIndex((s) => t >= s.start && t < s.end)); return { shot: i, near: words.filter((w) => w.end > t - 1.2 && w.start < d.end).map((w) => w.text).join(' ') }; }
