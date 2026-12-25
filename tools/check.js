// Checks that every view can be walked through and that real furniture does not overlap walls or itself.
const { buildPlan } = require('../plan.js'), { Products } = require('../products.js'), RAD = .2; let bad = 0; const say = t => { bad++; console.log(t); };
for (const mode of ['real', 'drawn', 'none']) {
  const P = buildPlan(mode), G = .05, seen = new Set(), key = (i, j) => i + ',' + j, free = (x, z) => P.zoneAt(P.px(x), P.pz(z)) && !P.solid.some(s => Math.hypot(x - Math.max(s[0], Math.min(s[2], x)), z - Math.max(s[1], Math.min(s[3], z))) < RAD);
  const start = P.rooms[0].at, q = [[Math.round(P.X(start[0]) / G), Math.round(P.Z(start[1]) / G)]]; seen.add(key(...q[0]));
  while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (!seen.has(k) && free((i + a) * G, (j + b) * G)) { seen.add(k); q.push([i + a, j + b]); } } }
  for (const r of P.rooms) { let near = false; const i = Math.round(P.X(r.at[0]) / G), j = Math.round(P.Z(r.at[1]) / G); for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) near = near || seen.has(key(i + a, j + b)); if (!near) say(`${mode}: cannot walk to ${r.id}`); }
  console.log(`${mode}: ${P.items.length} shapes, ${seen.size} reachable cells, atlas ${P.AT} x ${P.AH}`);
  if (mode !== 'real') continue;
  const hit = (a, b, e = .012) => [0, 1, 2].every(k => a.a[k] < b.b[k] - e && b.a[k] < a.b[k] - e), box = {}; // one bounding box per run of parts
  let last, runs = []; for (const p of P.items) { if (p.pid && p.s !== 'plant') { if (!last || last.pid !== p.pid) runs.push(last = { pid: p.pid, parts: [] }); last.parts.push(p); } else if (p.s !== 'plant') last = null; }
  const walls = P.items.filter(p => p.kind === 'wall'); for (const r of runs) for (const w of walls) if (r.parts.some(p => hit(p, w))) { say(`real: ${r.pid} cuts into a wall`); break; }
  for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) if (!/^(jarn|sto.nse|vax)/.test(runs[i].pid) && runs[i].parts.some(a => runs[j].parts.some(b => hit(a, b)))) say(`real: ${runs[i].pid} overlaps ${runs[j].pid}`);
  for (const id in Products) if (!P.items.some(p => p.pid === id) && !/^mat/.test(id)) say(`real: ${id} is listed but not placed`);
}
process.exit(bad ? 1 : 0);
