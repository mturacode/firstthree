import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { filmNotes, readFilm, subtitles } from './film.js';
import { drops, parseCurve, pin } from './curve.js';
import { checkPlan, planNotes, timePlan } from './plan.js';
import { load, still } from './media.js';
import { sentence, WORDS } from './words.js';
import { page } from './page.js';
const HELP = `firstthree: what do they get in the first three seconds?

  firstthree plan <plan.json> [-o board.html]    draw a storyboard, with times
  firstthree film <video> [-o film.html]         cut a video into its shots
     --curve "0:100 1:82 3:61 ..." or a file     and pin where people left
     --words <subtitles.srt>                     and what was being said
  firstthree web [-o page.html]                  the browser page, for ideas and videos

  --lang en|zh|tr    --json    Films need ffmpeg. Nothing leaves your computer.`;
export function main(argv, log = console.log, err = console.error) {
  try {
    const o = {}, a = []; for (let i = 0; i < argv.length; i++) { const x = argv[i], k = { '-o': 'out', '--out': 'out', '--curve': 'curve', '--words': 'words', '--lang': 'lang' }[x]; if (k) { o[k] = argv[++i]; if (o[k] === undefined) throw new Error(`${x} needs a value`); } else if (x === '--json') o.json = true; else if (x.startsWith('--') && x !== '--help') throw new Error(`I don't know ${x}`); else a.push(x); }
    const [cmd, file] = a, lang = o.lang ?? 'en'; if (!WORDS[lang]) throw new Error('--lang is en, zh or tr'); if (!cmd || ['help', '--help', '-h'].includes(cmd)) { log(HELP); return 0; }
    const save = (f, d) => { writeFileSync(f, page(d)); log(`\nOpen ${resolve(f)}`); }, notes = (l) => l.forEach((n) => log(`  ${n.bad ? '!' : '-'} ${sentence(n, lang)}`)), text = (f) => { try { return readFileSync(f, 'utf8'); } catch { throw new Error(`I can't read ${f}`); } };
    if (cmd === 'web') { save(o.out ?? 'firstthree.html', null); return 0; }
    if (cmd === 'plan') { if (!file) throw new Error('Which plan? firstthree plan plan.json'); let p; try { p = JSON.parse(text(file)); } catch (e) { throw new Error(e instanceof SyntaxError ? `${file} is not valid JSON: ${e.message}` : e.message); } const bad = checkPlan(p); if (bad.length) { bad.forEach((b) => err(b)); return 1; } const q = timePlan(p), n = planNotes(q); if (o.json) log(JSON.stringify({ length: q.length, shots: q.shots, notes: n.map((x) => ({ ...x, says: sentence(x, lang) })) }, null, 2)); else { q.shots.forEach((s, i) => log(`${String(i + 1).padStart(2)}  ${s.start.toFixed(1).padStart(5)} s  ${s.see ?? s.frame ?? ''}${s.say ? `  "${s.say}"` : ''}`)); log(`${q.length.toFixed(1)} s\n`); notes(n); } if (!o.json || o.out) save(o.out ?? 'board.html', { plan: p, lang }); return 0; }
    if (cmd === 'film') {
      if (!file) throw new Error('Which video? firstthree film video.mp4'); if (!existsSync(file)) throw new Error(`I can't find ${file}`); const m = load(file), f = readFilm(m), words = o.words ? subtitles(text(o.words)) : []; if (o.words && !words.length) throw new Error('No subtitles found in that file'); const curve = o.curve ? parseCurve(existsSync(o.curve) ? text(o.curve) : o.curve, f.length) : null, d = curve ? drops(curve) : null, n = filmNotes(f, words), pins = d?.drops.map((x) => ({ ...x, ...pin(x, f.shots, words) })) ?? [];
      if (o.json) log(JSON.stringify({ length: f.length, shots: f.shots, still: f.still, dark: f.dark, sound: f.sound, notes: n.map((x) => ({ ...x, says: sentence(x, lang) })), ...(d && { at3: d.at3, end: d.end, drops: pins }) }, null, 2)); else { log(`${f.length.toFixed(1)} s, ${f.shots.length} shot${f.shots.length > 1 ? 's' : ''}\n`); notes(n); if (d) { const t = WORDS[lang], put = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]); log(`\n${d.at3}% ${t.at3}`); if (!pins.length) log(t.nodrop); for (const x of pins) log(`${x.start.toFixed(1)} s  ${put(t.lostAt, x)}\n       ${put(t.on, { n: x.shot + 1 })}${x.near ? `. ${put(t.saidnear, { t: x.near })}` : ''}`); if (pins.length) log(t.cause); } }
      if (!o.json || o.out) { const shots = f.shots.map((s) => ({ ...s, img: still(file, Math.min(s.end - 0.05, s.start + Math.min(0.5, (s.end - s.start) / 2)), m.width > m.height ? 400 : 270) })); const { loud, ...rest } = f; void loud; save(o.out ?? 'film.html', { film: { ...rest, shots, words, curve, width: m.width, height: m.height }, lang }); } return 0;
    }
    throw new Error(`I don't know "${cmd}". Try: firstthree help`);
  } catch (e) { err(e.message); return 2; }
}
