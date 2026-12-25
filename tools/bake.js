// Bakes the lighting for one furniture view:  node tools/bake.js real|none|drawn [rays]
// Needs a C compiler and python3 with numpy and Pillow. Writes day-<view>.webp and eve-<view>.webp
// next to index.html. The drawn view keeps its original day.webp and eve.webp unless FORCE=1 is set. Run it after any geometry change in plan.js or products.js.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), P = require(path.join(root, 'plan.js')).buildPlan(process.argv[2] || 'real');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bake-')), out = [];

const lin = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
// average brightness of the textures drawn in index.html
const TEX = { floor: .74, tiles: .9, marble: .92, fabric: .82, wood: .72, slats: .6 };
const paint = (c, m) => lin(c).map(v => v * (TEX[m] || 1) * .9);
const cutX = [], cutZ = []; for (const z of P.rooms) for (const q of z.r) { cutX.push(P.X(q[0]), P.X(q[2])); cutZ.push(P.Z(q[1]), P.Z(q[3])); }

const charts = [];
P.items.forEach((p, i) => p.ch.forEach((ch, f) => {
  if (!ch) return; const ax = f >> 1, ua = ax === 0 ? 2 : 0; let seg = [[1, paint(p.c, p.m)]];
  if (p.kind === 'wall' && ax !== 1) { // one wall can pass through several rooms, each with its own colour
    const len = p.b[ua] - p.a[ua], cuts = [0, ...(ua === 0 ? cutX : cutZ).map(v => (v - p.a[ua]) / len).filter(v => v > .004 && v < .996), 1].sort((a, b) => a - b);
    seg = cuts.slice(1).map((u, k) => { const m = [0, 1.5, 0]; m[ax] = f & 1 ? p.a[ax] : p.b[ax]; m[ua] = p.a[ua] + len * (cuts[k] + u) / 2; return [u, paint(...P.wallPaint(f, m))]; });
  }
  charts.push([i, f, ...ch, seg.length, ...seg.flat(2)]);
}));
out.push([P.items.length, charts.length, P.lights.length, ...P.sun]);
for (const p of P.items) out.push([{ box: 0, cyl: 1, ball: 2, plant: 0 }[p.s], p.occ ? 1 : 0, ...p.a, ...p.b]);
out.push(...charts);
for (const l of P.lights) out.push([...l.p, l.t === 'down' ? 2 : 0, l.i * l.day, l.i, l.r || .05]);
fs.writeFileSync(path.join(tmp, 'scene.txt'), out.map(r => r.join(' ')).join('\n') + '\n');
fs.writeFileSync(path.join(tmp, 'charts.json'), JSON.stringify({ w: P.AT, h: P.AH, range: P.RANGE, charts: charts.map(c => c.slice(2, 6)) }));

execFileSync('cc', ['-O3', '-march=native', '-ffast-math', '-fopenmp', path.join(__dirname, 'bake.c'), '-o', path.join(tmp, 'bake'), '-lm'], { stdio: 'inherit' });
execFileSync(path.join(tmp, 'bake'), [path.join(tmp, 'scene.txt'), path.join(tmp, 'layers.bin'), process.argv[3] || '2025'], { stdio: 'inherit' });
if (process.argv[2] !== 'drawn' || process.env.FORCE) execFileSync('python3', [path.join(__dirname, 'mix.py'), tmp, root, process.argv[2] || 'real'], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true });
