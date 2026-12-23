// Summarises a stage3.sim.ts JSONL: per-land curves, how many gates sit in the target bands, >15%p drops.
// Usage: node tests/sim/stage3_report.mjs <file.jsonl> [--table]
import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
const table = process.argv.includes('--table');
const by = new Map();
for (const r of rows) {
  const m = r.label.match(/^(HARD )?([a-z]+)_(\d+)(?: t(\d))?/);
  if (!m) continue;
  const key = `${m[1] ? 'H:' : ''}${m[2]}${m[4] !== undefined ? ' t' + m[4] : ''}`;
  if (!by.has(key)) by.set(key, []);
  by.get(key)[Number(m[3]) - 1] = r;
}
let inN = 0, totN = 0, inB = 0, totB = 0, drops = [];
const lines = [];
for (const [key, arr] of by) {
  const cells = arr.map(r => (r ? String(Math.round(r.win)).padStart(3) + (r.boss ? 'B' : ' ') : '  - ')).join('');
  if (table) lines.push(key.padEnd(10) + cells);
  arr.forEach((r, i) => {
    if (!r) return;
    if (r.boss) { totB++; if (r.win >= 40 && r.win <= 55) inB++; }
    else { totN++; if (r.win >= 60 && r.win <= 75) inN++; }
    const prev = arr[i - 1];
    if (prev && !r.boss && prev.win - r.win > 15) drops.push(`${key} ${i}→${i + 1} −${Math.round(prev.win - r.win)}`);
  });
}
const avg = xs => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : '-');
const normal = rows.filter(r => !r.boss).map(r => r.win), boss = rows.filter(r => r.boss).map(r => r.win);
console.log(lines.join('\n'));
console.log(`normal gates in 60-75: ${inN}/${totN} (avg ${avg(normal)}) | bosses in 40-55: ${inB}/${totB} (avg ${avg(boss)}) | drops >15%p: ${drops.length}`);
if (process.argv.includes('--drops')) console.log(drops.join('\n'));
