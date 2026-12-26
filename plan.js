// The apartment, traced from the drawing. Plan coordinates are drawing pixels: 35.7 px = 1 metre.
// Heights are metres. The same file feeds the page and the offline light bake (tools/bake.js).
// buildPlan(mode) returns the apartment with one of three sets of furniture:
//   real   products on sale in Riyadh, at their listed sizes (products.js)
//   drawn  the furniture on the architect's drawing
//   none   the apartment as handed over: empty, with bathrooms as planned
// Walls, doors, windows, finishes and services follow a video of the finished apartment where it differs from the drawing.
(function (root) {
const Products = root.Products || require('./products.js').Products, Services = root.Services || require('./services.js').Services;
const S = 1 / 35.7, CX = 211, CZ = 380, H = 3.0, cm = 0.357;
const X = p => (p - CX) * S, Z = p => (p - CZ) * S;

// name, arabic, size on the drawing, rect(s), floor material, standing point, look-at point
const rooms = [
  { id: 'entrance', n: 'Entrance', a: '', d: '3.20 × 1.50 m', r: [[258.5, 580, 382, 640]], f: 'porc', at: [362, 611], to: [262, 606] },
  { id: 'majlis', n: 'Majlis', a: 'مجلس', d: '4.10 × 3.80 m', r: [[53, 580, 213.5, 726], [213.5, 580, 258.5, 640]], f: 'porc', at: [214, 606], to: [98, 672] },
  { id: 'gbath', n: 'Guest bathroom', a: '', d: '2.25 × 2.10 m', r: [[213.5, 640, 258.5, 726], [258.5, 640, 301, 710]], f: 'tile', at: [232, 656], to: [272, 698], tilt: -.35 },
  { id: 'living', n: 'Living room', a: 'صالة', d: '2.85 × 3.60 m', r: [[75, 446, 205, 580]], f: 'porc', at: [203, 558], to: [92, 498] },
  { id: 'dining', n: 'Dining', a: 'طعام', d: '4.60 × 3.60 m', r: [[205, 446, 400, 580]], f: 'porc', at: [232, 556], to: [340, 490] },
  { id: 'kitchen', n: 'Kitchen', a: 'مطبخ', d: '2.50 × 5.35 m', r: [[231, 249.5, 326, 446]], f: 'porc', at: [250, 402], to: [292, 268] },
  { id: 'store', n: 'Storage', a: 'مستودع', d: '1.80 × 4.25 m', r: [[326, 284, 400, 446]], f: 'porc', at: [350, 430], to: [368, 300] },
  { id: 'hall', n: 'Corridor', a: '', d: '1.30 m wide', r: [[180, 185, 231, 446]], f: 'porc', at: [205, 432], to: [206, 190] },
  { id: 'bed2', n: 'Twin bedroom', a: 'غرفة نوم', d: '3.80 × 4.00 m', r: [[23, 298, 180, 446]], f: 'porc', at: [148, 322], to: [50, 377] },
  { id: 'bed1', n: 'Bedroom', a: 'غرفة نوم', d: '3.80 × 4.00 m', r: [[23, 140, 180, 298]], f: 'porc', at: [148, 268], to: [50, 214] },
  { id: 'bath', n: 'Bathroom', a: '', d: '2.50 × 1.70 m', r: [[231, 185, 327, 249.5]], f: 'tile', at: [246, 213], to: [292, 236], tilt: -.32 },
  { id: 'master', n: 'Master bedroom', a: 'غرفة نوم رئيسية', d: '4.80 × 3.80 m', r: [[175, 34, 359.5, 185]], f: 'porc', at: [345, 142], to: [225, 78] },
  { id: 'dress', n: 'Dressing room', a: '', d: '2.50 × 1.95 m', r: [[359.5, 34, 459, 117.5]], f: 'porc', at: [368, 104], to: [430, 62] },
  { id: 'mbath', n: 'Master bathroom', a: '', d: '2.50 × 1.70 m', r: [[359.5, 117.5, 459, 188]], f: 'tile', at: [376, 130], to: [424, 172], tilt: -.3 },
  { id: 'balcony', n: 'Balcony', a: '', d: '1.10 m deep', r: [[28, 449, 75, 585]], f: 'conc', at: [58, 551], to: [38, 494], tilt: -.16 },
];
for (const z of rooms) z.h = /bath|kitchen/.test(z.id) ? 2.82 : H; // these ceilings hang lower
const zoneAt = (px, pz) => rooms.find(z => z.r.some(q => px >= q[0] && px < q[2] && pz >= q[1] && pz < q[3]));

const walls = [
  [175,34,459,45],[175,45,186,84],[169,68,175,84],[23,140,186,153],[177,153,186,181],[177,181,190,188],[177,188,182,255],
  [177,289,182,306],[177,341,182,449],[23,153,41,199],[23,263,41,332],[23,397,41,449],[41,295,177,301],[30,235.5,41,242.3],[30,368.5,41,375.3],[41,443,177,449],
  [224,181,357,188],[357,45,362,73],[357,109,362,181],[357,181,390,188],[410,181,459,188],[452,45,459,181],[362,115,369,120],[399,115,452,120],
  [228,188,234,198],[228,227,234,342],[323,188,330,193],[323,215,330,252],[234,247,323,252],[323,284,329,385],[323,416,329,443],
  [329,284,357,292],[378,284,400,292],[392,292,400,443],[228,443,400,449],[392,449,400,577],
  [70,449,80,494],[70,551,80,572],[28,449,70,454],[28,454,34,475],[28,561,34,572],[28,572,64,585],[64,572,80,583],[80,577,268,583],[303,577,400,584],
  [53,585,64,637],[48,597,53,637],[53,694,64,726],[64,719,261,726],[211,637,216,719],[256,583,261,589],[256,624,261,637],[256,710,261,719],[216,637,220,643],[252,637,261,643],
  [261,637,304,643],[304,637,382,647],[296,643,306,710],[256,703,296,710],[374,584,382,590],[374,629,382,637],
  // columns that stand proud of the walls
  [234,449,271.4,457.4],[80,449,95.5,457.2],[388.5,292,392,315],[388.5,418,392,443],[64,716.5,88,719],[187,716.5,211,719],[234,188,271.4,193],
];
// rect, hinge corner [x,z], direction the leaf points when open, direction when shut
const doors = [
  { r: [190,181,224,188], h: [190,181], open: [0,-1], shut: [1,0] },
  { r: [177,255,182,289], h: [177,289], open: [-1,0], shut: [0,-1] },
  { r: [177,306,182,341], h: [177,306], open: [-1,0], shut: [0,1] },
  { r: [228,198,234,227], h: [234,198], open: [1,0], shut: [0,1] },
  { r: [369,115,399,120], h: [369,120], open: [0,1], shut: [1,0] },
  { r: [323,385,329,416], h: [329,416], open: [1,0], shut: [0,-1] },
  { r: [268,577,303,583], h: [303,577], open: [0,-1], shut: [-1,0] },
  { r: [256,589,261,624], h: [256,589], open: [-1,0], shut: [0,1] },
  { r: [220,637,252,643], h: [220,643], open: [0,1], shut: [1,0] },
  { r: [374,590,382,629], h: [374,629], open: [-1,0], shut: [0,-1], front: 1 },
];
const openings = [[357,73,362,109,2.3],[228,342,234,443,2.5]];
// rect, sill, head, kind
const windows = [
  [175,84,186,140,.83,2.7,'big'],[30,199,41,235.5,.83,2.7,'half',1,277],[30,242.3,41,263,.83,2.7,'half',2],[30,332,41,368.5,.83,2.7,'half',1,411],[30,375.3,41,397,.83,2.7,'half',2],[53,637,64,694,.83,2.7,'big'],[70,494,80,551,0,2.95,'slide'],
  [390,181,410,188,1.6,2.35,'frost'],[323,193,330,215,1.6,2.35,'frost'],[323,252,330,284,1.55,2.4,'plain'],[357,284,378,292,1.75,2.4,'plain'],
];

const C = { wall: '#f2f0ec', ceil: '#f7f5f1', porc: '#b9b3aa', skirt: '#b3aa9d', cream: '#ebe5d6', tan: '#ab8670', tile: '#d9d5cd', conc: '#a8a6a0', walnut: '#7d5638', white: '#efede8', navy: '#2f5273',
  sand: '#d3c5af', linen: '#ece5d8', stone: '#e6e2da', black: '#1d1f22', steel: '#aeb3b6', clay: '#b4654a', green: '#4e6b3f', brass: '#b08d4f', ivory: '#f5f1ea', grey: '#8d9297' };

// wall colours: tiles in the wet rooms, white elsewhere. face is the box face, m a point on it in metres
const px = x => x / S + CX, pz = z => z / S + CZ;
function wallPaint(face, m) {
  const z = zoneAt(px(m[0] + (face === 0 ? .04 : face === 1 ? -.04 : 0)), pz(m[2] + (face === 4 ? .04 : face === 5 ? -.04 : 0)));
  if (!z) return ['#cbbfa9', 'plain']; if (/bath/.test(z.id)) return ['#e3dfd7', 'tiles'];
  return [C.wall, 'plain'];
}

function buildPlan(mode) {
const drawn = mode === 'drawn', real = mode === 'real';
let pid, piece; // product and piece being built, so the viewer can tell what was tapped
const placed = []; // every product put in a room: { id, room }
const place = (id, x, z) => { pid = id; piece = placed.length; placed.push({ id, room: (zoneAt(x, z) || zoneAt(x + 6, z) || zoneAt(x - 6, z) || zoneAt(x, z - 6) || zoneAt(x, z + 6)).id }); };
const props = () => { pid = piece = undefined; }; // things on show that are not part of a product
const items = [], lights = [], solid = [], mirrors = [], glass = [];
function box(x0, z0, x1, z1, y0, y1, c, m, o) {
  const p = Object.assign({ s: 'box', a: [X(Math.min(x0, x1)), y0, Z(Math.min(z0, z1))], b: [X(Math.max(x0, x1)), y1, Z(Math.max(z0, z1))], c: C[c] || c, m: m || 'plain', r: 0, occ: 1, pid, piece }, o);
  items.push(p); return p;
}
const block = (x0, z0, x1, z1) => solid.push([X(Math.min(x0, x1)), Z(Math.min(z0, z1)), X(Math.max(x0, x1)), Z(Math.max(z0, z1))]);
// round shapes are centred at px,pz with radii in metres
const cyl = (px, pz, y0, y1, rx, rz, c, o) => { const p = Object.assign({ s: 'cyl', a: [X(px) - rx, y0, Z(pz) - rz], b: [X(px) + rx, y1, Z(pz) + rz], c: C[c] || c, m: 'plain', top: 1, occ: 1, pid, piece }, o); items.push(p); return p; };
const ball = (px, pz, y0, y1, rx, rz, c, o) => { const p = cyl(px, pz, y0, y1, rx, rz, c, o); p.s = 'ball'; return p; };
// local frame: u runs along the width, v from the back towards the front
function frame(x0, z0, x1, z1, d) {
  const f = (u0, v0, u1, v1) => d === 's' ? [x0+u0, z0+v0, x0+u1, z0+v1] : d === 'n' ? [x0+u0, z1-v0, x0+u1, z1-v1] : d === 'e' ? [x0+v0, z0+u0, x0+v1, z0+u1] : [x1-v0, z0+u0, x1-v1, z0+u1];
  f.w = d === 's' || d === 'n' ? x1-x0 : z1-z0; f.d = d === 's' || d === 'n' ? z1-z0 : x1-x0;
  f.box = (u0, v0, u1, v1, y0, y1, c, m, o) => box(...f(u0, v0, u1, v1), y0, y1, c, m, o);
  f.pt = (u, v) => f(u, v, u, v).slice(0, 2);
  return f;
}

/* ---------- shell ---------- */
for (const z of rooms) for (const q of z.r) {
  const porc = z.f === 'porc';
  box(...q, -.12, 0, porc ? 'porc' : z.f === 'conc' ? 'conc' : 'tile', porc ? 'floor' : z.f === 'conc' ? 'plain' : 'tiles', { faces: 1 << 2, kind: 'floor' });
  box(...q, z.h, H + .15, 'ceil', 'plain', { faces: 1 << 3, kind: 'ceil' });
}
const wallBox = (q, y0, y1) => box(...q, y0, y1, 'wall', 'plain', { kind: 'wall' });
for (const w of walls) { wallBox(w, 0, H); block(...w); }
for (const o of openings) wallBox(o.slice(0, 4), o[4], H);
for (const d of doors) {
  const r = d.r, hd = d.front ? 2.3 : 2.15; d.head = hd; wallBox(r, hd, H);
  const alongX = Math.abs(d.shut[0]) > 0, t = 3 * cm, e = 1.2 * cm, col = d.front ? 'tan' : 'cream';
  if (alongX) { box(r[0], r[1]-e, r[0]+t, r[3]+e, 0, hd, col); box(r[2]-t, r[1]-e, r[2], r[3]+e, 0, hd, col); box(r[0]+t, r[1]-e, r[2]-t, r[3]+e, hd-.03, hd, col); }
  else { box(r[0]-e, r[1], r[2]+e, r[1]+t, 0, hd, col); box(r[0]-e, r[3]-t, r[2]+e, r[3], 0, hd, col); box(r[0]-e, r[1]+t, r[2]+e, r[3]-t, hd-.03, hd, col); }
}
block(374, 590, 382, 629);
function curtain(x, c0, dir, top) { if (mode === 'none') return; for (let i = 0; i < 6; i++) { const a = c0 + dir * i * 2.9; box(x + 2.6 + (i % 2) * 1.4, a, x + 5 + (i % 2) * 1.4, a + dir * 3.3, .02, top, 'linen', 'fabric', { r: .03 }); } }
// the balcony door: one fixed pane, the other slid open behind it
function slider([x0, z0, x1, z1], h) {
  const t = 5 * cm, mid = (z0 + z1) / 2, fr = (x, a, b, y0, y1) => box(x-.9, a, x+.9, b, y0, y1, 'black');
  box(x0+1, z0, x1-1, z1, 0, .015, 'black'); box(x0+1, z0, x1-1, z1, h-.05, h, 'black'); box(x0+1, z0, x1-1, z0+t*.6, .015, h-.05, 'black'); box(x0+1, z1-t*.6, x1-1, z1, .015, h-.05, 'black');
  for (const [x, a, b] of [[73, z0+t*.6, mid+1], [76.4, z0+t*.6+1.6, mid+2.6]]) { fr(x, a, a+t, .015, h-.05); fr(x, b-t, b, .015, h-.05); fr(x, a+t, b-t, .015, .09); fr(x, a+t, b-t, h-.12, h-.05); glass.push({ q: [x, a+t, x, b-t], y0: .09, y1: h-.12 }); }
  box(77.3, mid+.7, 78.2, mid+1.5, .95, 1.3, 'steel'); block(x0, z0, x1, mid+2.6);
  curtain(x1, z0-17, 1, 2.95); curtain(x1, z1+14, -1, 2.95); if (mode !== 'none') box(x1+3.2, z0-19, x1+4.4, z1+16, 2.95, 2.98, 'black');
}
for (const w of windows) {
  const [x0, z0, x1, z1, s, h, k, side, rodEnd] = w, q = [x0, z0, x1, z1]; if (s) wallBox(q, 0, s); wallBox(q, h, H);
  if (k === 'slide') { slider(q, h); continue; } block(...q);
  const ax = x1 - x0 > z1 - z0, t = 5 * cm, mid = ax ? (z0+z1)/2 : (x0+x1)/2, n = k === 'big' ? 2 : 1;
  const bar = (a0, a1, y0, y1) => ax ? box(a0, mid-1, a1, mid+1, y0, y1, 'black') : box(mid-1, a0, mid+1, a1, y0, y1, 'black');
  const A = ax ? x0 : z0, B = ax ? x1 : z1;
  bar(A, B, s, s+.05); bar(A, B, h-.05, h); bar(A, A+t, s+.05, h-.05); bar(B-t, B, s+.05, h-.05);
  if (n === 2) bar((A+B)/2-t/2, (A+B)/2+t/2, s+.05, h-.05);
  if (k === 'big' || k === 'half') { // inside sill and curtains, all on the +x side; a pair of windows shares one rod
    box(mid+1, z0, x1+3*cm, z1, s, s+.025, 'stone', 'marble');
    if (side !== 2) { curtain(x1, z0-9, 1, 2.86); if (mode !== 'none') box(x1+3.2, z0-14, x1+4.4, rodEnd || z1+14, 2.86, 2.89, 'black'); }
    if (side !== 1) curtain(x1, z1+9, -1, 2.86);
  }
}
// tile skirting along dry-room walls, and the thin line under the ceiling
for (const w of [...walls, ...windows.filter(w => w[4] > .1)]) {
  const [x0, z0, x1, z1] = w, t = 1.4 * cm;
  const dry = (x, z) => { const r = zoneAt(x, z); return r && r.f === 'porc' && !walls.some(v => x > v[0] && x < v[2] && z > v[1] && z < v[3]); };
  const edge = (a, b, c, d, h) => { box(a, b, c, d, 0, .09, 'skirt'); box(a, b, c, d, h - .085, h - .075, '#c4c0b8', 'plain', { occ: 0 }); };
  const run = (a, b, test, make) => { let s = null; for (let i = a; i < b + 1; i += 1) { const ok = i < b && test(i + .5); if (ok && s === null) s = i; if (!ok && s !== null) { make(s, Math.min(i, b)); s = null; } } };
  run(x0, x1, x => dry(x, z0 - 1), (a, b) => b-a > 1.5 && edge(a, z0-t, b, z0, zoneAt((a + b) / 2, z0 - 1).h));
  run(x0, x1, x => dry(x, z1 + 1), (a, b) => b-a > 1.5 && edge(a, z1, b, z1+t, zoneAt((a + b) / 2, z1 + 1).h));
  run(z0, z1, z => dry(x0 - 1, z), (a, b) => b-a > 1.5 && edge(x0-t, a, x0, b, zoneAt(x0 - 1, (a + b) / 2).h));
  run(z0, z1, z => dry(x1 + 1, z), (a, b) => b-a > 1.5 && edge(x1, a, x1+t, b, zoneAt(x1 + 1, (a + b) / 2).h));
}
// balcony: metal screen with a triangle pattern. Bars nobody sees give it about the right shade in the bake
if (mode !== 'none') for (let z = 454; z < 571; z += 5.35) box(34, z, 70, Math.min(572, z + 5.05), 0, .022, '#a9835c', 'wood');
const screen = { q: [31, 475, 31, 561], y0: .05, y1: 1.15 }; for (let z = 475.8; z < 560; z += 3.6) box(30.6, z, 31.4, z + 1.5, .05, 1.15, 'white', 'plain', { hide: 1 });
box(30, 475, 32, 561, 1.13, 1.18, 'white'); box(30, 475, 32, 561, .02, .06, 'white'); block(28, 475, 34, 561);
if (drawn) { cyl(41, 565, .022, .36, .13, .13, 'clay', { top: 1.2 }); items.push({ s: 'plant', a: [X(41)-.3, .32, Z(565)-.3], b: [X(41)+.3, 1.25, Z(565)+.3], c: C.green, m: 'plain', occ: 0 }); block(36, 560, 46, 572); }

/* ---------- furniture ---------- */
function lamp(px, pz, y, big) {
  cyl(px, pz, y, y+.02, .07, .07, 'brass'); cyl(px, pz, y+.02, y+.2, .035, .035, 'stone', { occ: 0 });
  const h = big ? .24 : .19, r = big ? .15 : .115;
  cyl(px, pz, y+.2, y+.2+h, r, r, 'ivory', { occ: 0, glow: 1, top: .72, cap: 0 });
  lights.push({ p: [X(px), y+.2+h*.55, Z(pz)], t: 'lamp', i: big ? .62 : .42, day: 0 });
}
function sofa(x0, z0, x1, z1, d, seats, c, o) {
  o = Object.assign({ al: 1, ar: 1, cush: C.clay }, o); const f = frame(x0, z0, x1, z1, d), W = f.w, D = f.d, a = 5.5;
  f.box(0, 0, W, D, .1, .3, c, 'fabric', { r: .03 });
  f.box(0, 0, W, 6.5, .3, .78, c, 'fabric', { r: .07 });
  if (o.al) f.box(0, 0, a, D, .3, .6, c, 'fabric', { r: .06 });
  if (o.ar) f.box(W-a, 0, W, D, .3, .6, c, 'fabric', { r: .06 });
  const s0 = o.al ? a : 0, w = (W - s0 - (o.ar ? a : 0)) / seats;
  for (let i = 0; i < seats; i++) {
    f.box(s0+i*w+.15, 6.2, s0+(i+1)*w-.15, D+.6, .29, .46, c, 'fabric', { r: .055 });
    f.box(s0+i*w+.4, 5.6, s0+(i+1)*w-.4, 11.5, .45, .84, c, 'fabric', { r: .075 });
  }
  if (o.cush) for (const u of o.cu || [s0+2, W-(o.ar ? a : 0)-15]) f.box(u, 10.8, u+13, 15.2, .45, .8, o.cush, 'fabric', { r: .06 });
  for (const u of [2, W-3.5]) for (const v of [2, D-3.5]) f.box(u, v, u+1.5, v+1.5, 0, .1, 'walnut');
  block(x0, z0, x1, z1);
}
function bed(x0, z0, x1, z1, d, pillows, throwC) {
  const f = frame(x0, z0, x1, z1, d), W = f.w, D = f.d;
  f.box(-1.5, 0, W+1.5, 3, .05, 1.15, 'sand', 'fabric', { r: .04 });
  f.box(0, 3, W, D, .08, .32, 'walnut', 'wood');
  f.box(.6, 3, W-.6, D-.6, .32, .55, 'ivory', 'fabric', { r: .06 });
  f.box(-.4, 21, W+.4, D+.2, .3, .61, 'ivory', 'fabric', { r: .07 });
  f.box(-.8, D-27, W+.8, D-9, .27, .635, throwC, 'fabric', { r: .05 });
  const w = (W-3) / pillows;
  for (let i = 0; i < pillows; i++) { f.box(1.5+i*w+.5, 4, 1.5+(i+1)*w-.5, 10, .53, .92, 'white', 'fabric', { r: .075 }); f.box(1.5+i*w+2, 9.5, 1.5+(i+1)*w-2, 14.5, .53, .84, throwC, 'fabric', { r: .07 }); }
  block(x0, z0, x1, z1);
}
function nightstand(x0, z0, x1, z1, d) {
  const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, f.d, .12, .5, 'walnut', 'wood'); f.box(.8, f.d, f.w-.8, f.d+.5, .15, .3, 'walnut', 'wood'); f.box(.8, f.d, f.w-.8, f.d+.5, .32, .47, 'walnut', 'wood');
  lamp((x0+x1)/2, (z0+z1)/2, .5); block(x0, z0, x1, z1);
}
function wardrobe(x0, z0, x1, z1, d, n, c, m) {
  const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, f.d-1, 0, 2.5, c, m); const w = f.w / n;
  for (let i = 0; i < n; i++) { f.box(i*w+.1, f.d-1, (i+1)*w-.1, f.d-.2, .06, 2.48, c, m); const hu = i % 2 ? i*w+1.2 : (i+1)*w-1.7; f.box(hu, f.d-.2, hu+.5, f.d+.5, .95, 1.35, 'brass'); }
  block(x0, z0, x1, z1);
}
function chair(x0, z0, x1, z1, d, c) { // d: the way the sitter faces
  const f = frame(x0, z0, x1, z1, d), W = f.w, D = f.d;
  f.box(.3, .8, W-.3, D, .4, .49, c, 'fabric', { r: .035 }); f.box(.6, 0, W-.6, 1.8, .52, .88, c, 'fabric', { r: .03 });
  for (const u of [.8, W-1.8]) { f.box(u, .4, u+1, 1.4, 0, .86, 'walnut', 'wood'); f.box(u, D-1.6, u+1, D-.6, 0, .41, 'walnut', 'wood'); }
  block(x0, z0, x1, z1);
}
function desk(x0, z0, x1, z1) { box(x0, z0, x1, z1, .71, .75, 'walnut', 'wood'); for (const x of [x0, x1-1.4]) box(x, z0+1, x+1.4, z1-1, 0, .71, 'black'); block(x0, z0, x1, z1); }
function tv(x0, z0, x1, z1, y0, y1) { box(x0, z0, x1, z1, y0, y1, 'black', 'gloss'); }
function plant(px, pz, h) { cyl(px, pz, 0, .38, .17, .17, 'stone', { top: 1.18 }); items.push({ s: 'plant', a: [X(px)-.38, .34, Z(pz)-.38], b: [X(px)+.38, h, Z(pz)+.38], c: C.green, m: 'plain', occ: 0 }); block(px-6, pz-6, px+6, pz+6); }
function rug(x0, z0, x1, z1, m) { box(x0, z0, x1, z1, 0, .014, '#ffffff', m, { fit: 1 }); }
function art(x0, z0, x1, z1, y0, y1, d, m) { const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, .9, y0, y1, 'black'); f.box(.6, .9, f.w-.6, 1.05, y0+.02, y1-.02, '#ffffff', m, { fit: 1 }); }
function toilet(px, pz, d) { // px,pz = centre of the wall side
  const f = d === 'n' ? (u, v) => [px+u, pz-v] : (u, v) => [px+u, pz+v], g = (u0,v0,u1,v1,y0,y1,c,o) => box(...f(u0,v0), ...f(u1,v1), y0, y1, c, 'plain', o);
  g(-7, 0, 7, 4.5, .38, .82, 'ivory', { r: .03 }); g(-4.5, 1, 4.5, 14, 0, .36, 'ivory', { r: .05 });
  const c = f(0, 13); cyl(c[0], c[1], .3, .42, .185, .26, 'ivory', { occ: 1 }); cyl(c[0], c[1], .42, .455, .19, .265, 'white', { occ: 1 }); g(-2, 1.3, 2, 3, .82, .835, 'steel');
  const q = f(0, 21); block(px-7, pz, px+7, q[1]);
}
function basin(x0, z0, x1, z1, d, mw) {
  const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, f.d, .45, .8, 'walnut', 'wood'); f.box(0, 0, f.w, f.d+.6, .8, .84, 'stone', 'marble');
  const c = f.pt(f.w/2, f.d*.56); cyl(c[0], c[1], .84, .96, .2, .16, 'ivory', { hollow: 1 });
  const t = f.pt(f.w/2, 1.6); cyl(t[0], t[1], .84, 1.12, .015, .015, 'brass', { occ: 0 }); f.box(f.w/2-.5, 1.2, f.w/2+.5, 6, 1.1, 1.13, 'brass', 'plain', { occ: 0 });
  const w = mw || f.w-2; f.box((f.w-w)/2-.4, 0, (f.w+w)/2+.4, .6, 1.13, 2.02, 'black'); block(x0, z0, x1, z1);
  mirrors.push({ q: f((f.w-w)/2, .75, (f.w+w)/2, .75), y0: 1.15, y1: 2.0, d });
}

function shower(x, z0, z1, xEnd, head) { glass.push({ q: [x, z0, x, z1], y0: .02, y1: 2.05 }); box(x-.4, z0, x+.4, z1, 0, .02, 'black'); box(x-.4, z0, x+.4, z1, 2.05, 2.07, 'black');
  cyl(head[0], head[1], 2.12, 2.14, .13, .13, 'brass', { occ: 0 }); box(head[0]-.4, head[1], head[0]+.4, head[2], 2.14, 2.165, 'brass', 'plain', { occ: 0 });
  box(head[0]-.4, head[2] > head[1] ? head[2]-1 : head[2]+1, head[0]+.4, head[2], .95, 2.165, 'brass', 'plain', { occ: 0 }); block(x-1, z0, x+1, z1); }

if (drawn) {
// majlis
rug(98, 612, 188, 684, 'rugA'); sofa(77, 634, 105, 688, 'e', 2, 'navy'); sofa(181, 623, 209, 688, 'w', 2, 'navy'); sofa(106, 689, 179, 717, 'n', 3, 'navy');
box(132, 622, 156, 664, .34, .39, 'stone', 'marble', { r: .02 }); for (const [x, z] of [[135,625],[152,625],[135,660],[152,660]]) box(x, z, x+1.2, z+1.2, 0, .34, 'brass'); block(132, 622, 156, 664);
cyl(141, 637, .39, .41, .11, .11, 'brass'); cyl(148, 651, .39, .6, .05, .05, 'clay', { top: .6 });
for (const x of [79, 186]) { box(x, 692, x+22, 714, .46, .5, 'walnut', 'wood'); box(x+2, 694, x+20, 712, .05, .46, 'walnut', 'wood'); lamp(x+11, 703, .5, 1); block(x, 692, x+22, 714); }
box(110, 583, 174, 594, .18, .5, 'walnut', 'wood'); tv(121, 583.4, 163, 584.8, .85, 1.55); block(110, 583, 174, 594); plant(82, 594, 1.55);
art(118, 717, 167, 719, 1.25, 1.95, 'n', 'artA');
}
// guest bathroom
basin(225, 702, 246, 719, 'n', 17); toilet(276, 703, 'n');
if (drawn) {
// entrance
art(330, 635, 362, 637, 1.2, 1.9, 'n', 'artB'); box(326, 627.5, 366, 637, .78, .82, 'walnut', 'wood'); box(327, 629, 328.4, 637, 0, .78, 'black'); box(363.6, 629, 365, 637, 0, .78, 'black'); block(326, 627.5, 366, 637); cyl(334, 632, .82, 1.08, .06, .06, 'clay', { top: .55 });
// living
rug(92, 476, 165, 545, 'rugB'); sofa(96, 451, 157, 481, 's', 3, 'sand', { ar: 0, cush: C.navy, cu: [7, 43] });
{ const f = frame(156, 451, 186, 529, 'w'); const c = 'sand'; // the L return, its back to the dining side
  f.box(0, 0, 78, 30, .1, .3, c, 'fabric', { r: .03 }); f.box(0, 0, 78, 6.5, .3, .78, c, 'fabric', { r: .07 }); f.box(0, 6.5, 6.5, 30, .3, .78, c, 'fabric', { r: .07 }); f.box(72.5, 0, 78, 30, .3, .6, c, 'fabric', { r: .06 });
  for (const [a, b] of [[6.6, 29.5], [29.8, 51], [51.3, 72.4]]) { f.box(a, 6.2, b, 30.4, .29, .46, c, 'fabric', { r: .055 }); f.box(a+.3, 5.6, b-.3, 11.5, .45, .84, c, 'fabric', { r: .075 }); }
  f.box(56, 10.8, 69, 15.2, .45, .8, C.navy, 'fabric', { r: .06 }); block(156, 451, 186, 529); }
box(110, 494, 145, 515, .33, .38, 'walnut', 'wood', { r: .02 }); box(116, 498, 139, 511, 0, .33, 'walnut', 'wood'); block(110, 494, 145, 515); cyl(122, 504, .38, .4, .12, .12, 'stone'); box(130, 500, 138, 507, .38, .41, 'navy');
box(92, 576.2, 184, 577, .08, 2.75, 'walnut', 'slats'); box(102, 566, 174, 576.2, .2, .48, 'white'); tv(114, 574.8, 162, 576.2, .8, 1.58); block(102, 566, 174, 577); plant(91, 567, 1.6); plant(245, 472, 1.75);
// dining
box(265, 482, 339, 518, .71, .755, 'walnut', 'wood', { r: .012 }); for (const x of [276, 324]) box(x, 489, x+4, 511, 0, .71, 'walnut', 'wood'); block(265, 482, 339, 518);
for (const x of [270, 294, 317.5]) { chair(x, 466, x+16.5, 482.5, 's', 'sand'); chair(x, 517.5, x+16.5, 534, 'n', 'sand'); } chair(248.5, 491.5, 265, 508.5, 'e', 'sand'); chair(339, 491.5, 355.5, 508.5, 'w', 'sand');
ball(302, 500, .755, .87, .16, .16, 'clay');
box(368, 467, 391.5, 549, .15, .82, 'walnut', 'wood'); for (let i = 0; i < 4; i++) box(367.4, 467.4+i*20.4, 368, 487.4+i*20.4, .18, .8, 'walnut', 'wood'); lamp(380, 479, .82, 1); lamp(380, 537, .82, 1); block(367, 467, 392, 549);
art(390, 492, 392, 524, 1.2, 2.0, 'w', 'artA'); wardrobe(317, 557, 368, 577, 'n', 3, 'white', 'plain');
for (const x of [285, 319]) { cyl(x, 500, 1.65, 1.88, .17, .17, 'black', { occ: 0, top: .35 }); cyl(x, 500, 1.655, 1.665, .15, .15, 'ivory', { occ: 0, glow: 1 }); cyl(x, 500, 1.88, 3, .006, .006, 'black', { occ: 0 }); lights.push({ p: [X(x), 1.62, Z(500)], t: 'down', i: .75, day: .5, r: .1 }); }
}
// kitchen: base run, worktop, wall units
if (mode !== 'none') { const base = (x0, z0, x1, z1, d, n) => { const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, f.d-2.5, 0, .1, 'black'); f.box(0, 0, f.w, f.d-1.2, .1, .87, 'white'); const w = f.w/n; for (let i = 0; i < n; i++) { f.box(i*w+.1, f.d-1.2, (i+1)*w-.1, f.d-.5, .11, .82, 'navy'); f.box(i*w+w/2-3, f.d-.5, i*w+w/2+3, f.d, .74, .755, 'brass'); } block(x0, z0, x1, z1); };
  const wall = (x0, z0, x1, z1, d, n) => { const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, f.d-.7, 1.48, 2.3, 'white'); const w = f.w/n; for (let i = 0; i < n; i++) f.box(i*w+.1, f.d-.7, (i+1)*w-.1, f.d, 1.47, 2.29, 'white'); };
  base(234, 252, 302, 273.5, 's', 4); base(301.5, 252, 323, 316, 'w', 3); base(301.5, 349, 323, 382, 'w', 2); base(265, 421.5, 323, 443, 'n', 4);
  box(234, 252, 301, 274, .87, .91, 'stone', 'marble'); box(301, 252, 323, 382.3, .87, .91, 'stone', 'marble'); box(265, 421, 323, 443, .87, .91, 'stone', 'marble');
  box(234, 252, 323, 252.5, .91, 1.48, 'stone', 'marble'); box(322.5, 284.3, 323, 382, .91, 1.48, 'stone', 'marble'); box(265, 442.5, 323, 443, .91, 1.48, 'stone', 'marble');
  wall(234, 252, 322, 264, 's', 5); wall(311, 349, 323, 382, 'w', 2); wall(265, 431, 323, 443, 'n', 4);
  for (const x of [251, 269]) { box(x, 256, x+16, 268, .9, .913, 'steel', 'gloss'); box(x+1, 257, x+15, 267, .905, .916, 'grey'); } cyl(268, 254.6, .91, 1.25, .014, .014, 'brass', { occ: 0 }); box(267.5, 254.4, 268.5, 261, 1.24, 1.265, 'brass', 'plain', { occ: 0 });
  box(302, 316.2, 323, 348.8, .06, .87, 'black', 'gloss'); box(301.4, 320, 302, 345, .72, .74, 'steel'); box(304, 317, 321.5, 348, .91, .92, 'black', 'gloss'); block(301.5, 316, 323, 349);
  for (const [x, z] of [[308.5,323],[317,323],[312.7,332.5],[308.5,342],[317,342]]) cyl(x, z, .92, .935, .06, .06, 'grey', { occ: 0 });
  box(308, 318, 323, 347, 1.62, 1.7, 'steel'); box(315, 326, 323, 339, 1.7, 2.82, 'steel');
  box(242, 421.5, 264.6, 443, .03, 1.95, 'steel', 'gloss', { r: .015 }); box(242.4, 420.8, 264.2, 421.5, .75, 1.93, 'steel', 'gloss'); box(242.4, 420.8, 264.2, 421.5, .06, .73, 'steel', 'gloss'); box(244, 419.9, 245, 420.8, .9, 1.5, 'black'); block(230, 421, 265, 443);
  box(230, 421.5, 241.6, 443, 0, 2.3, 'white'); cyl(277, 435, .91, 1.13, .09, .07, 'steel', { occ: 1 }); cyl(295, 436, .91, 1.06, .05, .05, 'clay'); cyl(299, 436, .91, 1.02, .05, .05, 'stone'); box(238, 255, 246, 257, .91, 1.2, 'walnut', 'wood'); }
if (drawn) {
// storage: shelving is my addition, the drawing leaves the room empty
for (const y of [.12, .62, 1.12, 1.62, 2.1]) box(377.5, 316, 391.5, 416, y, y+.03, 'walnut', 'wood'); for (const z of [316, 365.5, 415]) box(377.5, z, 378.5, z+1, 0, 2.2, 'black'); for (const z of [316, 365.5, 415]) box(390.5, z, 391.5, z+1, 0, 2.2, 'black'); block(377, 316, 392, 417);
[[305,16,.15,.3,'sand'],[327,14,.15,.36,'clay'],[356,18,.15,.32,'sand'],[380,14,.15,.28,'navy'],[308,14,.65,.26,'navy'],[330,16,.65,.3,'sand'],[358,14,.65,.24,'white'],[376,16,.65,.34,'sand'],[306,18,1.15,.28,'white'],[332,12,1.15,.33,'clay'],[360,20,1.15,.26,'sand'],[310,16,1.65,.3,'sand'],[352,14,1.65,.28,'navy']].forEach(([z, w, y, h, c]) => box(379.5, z+16, 390, z+w+16, y, y+h, c, 'fabric', { r: .012 }));
// bedroom, twin bedroom
rug(52, 196, 142, 246, 'rugC'); bed(68, 153, 126, 227, 's', 2, 'navy'); nightstand(49, 153.5, 65, 167, 's'); nightstand(128.5, 153.5, 144.5, 167, 's'); wardrobe(155, 153.5, 176.8, 241, 'w', 4, 'white', 'plain'); desk(61, 274, 119, 294.6); chair(82, 259, 99, 276, 's', 'navy'); art(76, 293, 106, 295, 1.25, 1.85, 'n', 'artB'); box(105, 283, 114, 289, .75, .8, 'clay');
desk(61, 301.4, 119, 322); chair(82, 320, 99, 337, 'n', 'clay'); box(66, 306, 75, 312, .75, .81, 'navy'); art(76, 301, 106, 303, 1.25, 1.85, 's', 'artC');
bed(47, 372, 83, 442.5, 'n', 1, 'clay'); bed(102, 372, 138, 442.5, 'n', 1, 'clay'); nightstand(85.6, 429, 99.6, 442.5, 'n'); wardrobe(155, 357, 176.8, 442.5, 'w', 4, 'white', 'plain');
// master
rug(226, 84, 318, 142, 'rugC'); box(214, 45, 329, 45.9, .02, 1.5, 'walnut', 'slats'); bed(239, 46, 304, 123, 's', 2, 'clay'); nightstand(217, 46, 235.5, 62, 's'); nightstand(307.5, 46, 326, 62, 's');
box(241, 164, 341, 180.8, .68, .72, 'walnut', 'wood'); box(241, 164, 300, 180.8, .3, .68, 'white'); box(339.6, 165, 341, 180.8, 0, .68, 'black'); box(241, 166, 242.4, 180.8, 0, .3, 'black'); box(298.6, 166, 300, 180.8, 0, .3, 'black'); tv(247, 179.6, 292, 181, .95, 1.65); block(241, 164, 341, 181); chair(309, 149, 326, 166, 's', 'sand'); cyl(334, 173, .72, .95, .05, .05, 'clay', { top: .6 });
art(355, 122, 357, 158, 1.2, 1.95, 'w', 'artC');
// dressing: open wardrobes with hanging clothes
{ const rail = (x0, z0, x1, z1, d, seed) => { const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, .6, 0, 2.5, 'walnut', 'wood'); for (const y of [.02, .42, 2.05, 2.47]) f.box(0, .6, f.w, f.d, y, y+.03, 'walnut', 'wood'); for (const u of [0, f.w/2-.4, f.w-.8]) f.box(u, .6, u+.8, f.d, 0, 2.5, 'walnut', 'wood'); f.box(.8, f.d/2-.4, f.w-.8, f.d/2+.4, 1.93, 1.95, 'brass');
    const cs = ['navy','ivory','sand','clay','grey','white','navy','stone']; for (let u = 2.4, i = seed; u < f.w-4; u += 2.3, i++) { if (Math.abs(u+1-f.w/2) < 2.2 || i % 9 === 4) continue; f.box(u, 3.5, u+1.7, f.d-3.5, .95-(i*37%5)*.07, 1.88, cs[i*5%8], 'fabric', { r: .018 }); }
    for (let u = 3, i = seed; u < f.w-7; u += 8, i++) { f.box(u, 5, u+5, f.d-3, .45, .55+(i%3)*.04, cs[(i*3+2)%8], 'fabric', { r: .02 }); f.box(u, 5, u+6, f.d-2, 2.08, 2.26+(i%2)*.08, i%2 ? 'sand' : 'stone', 'fabric', { r: .012 }); } block(x0, z0, x1, z1); };
  rail(362.3, 45, 430, 65, 's', 0); rail(431.5, 66, 452, 114.8, 'w', 3); box(431, 45, 452, 65.6, 0, 2.5, 'walnut', 'wood'); block(430, 45, 452, 66); }
}
// bathrooms
basin(362.5, 162.5, 383, 181, 'n', 17); toilet(400, 181, 'n'); shower(424, 125, 158, 452, [438, 172, 181]);
basin(235, 231, 256, 247, 'n', 17); toilet(276, 247, 'n'); shower(295, 188, 226, 323, [309, 236, 247]);

/* ---------- real furniture ---------- */
// Each piece is drawn from its listed width, depth and height. at(id, x, z, facing) puts the back left corner of a
// product at a plan position; the returned part() takes centimetres: left, back, right, front, bottom, top.
function furnish() {
  const oak = '#6a4a35', beige = '#d8cbb6', linen = '#cfc4b2', walnut = '#8a6244', effect = '#5d4333', white = '#f2f1ed', cloud = '#ece7dc';
  function at(id, x, z, dir, open) {
    const q = Products[id], side = dir === 'e' || dir === 'w', f = frame(x, z, x + (side ? q.d : q.w) * cm, z + (side ? q.w : q.d) * cm, dir);
    place(id, f.pt(f.w / 2, f.d / 2)[0], f.pt(f.w / 2, f.d / 2)[1]); if (!open) block(x, z, x + (side ? q.d : q.w) * cm, z + (side ? q.w : q.d) * cm);
    const part = (u0, v0, u1, v1, y0, y1, c, m, r, o) => f.box(u0 * cm, v0 * cm, u1 * cm, v1 * cm, y0 / 100, y1 / 100, c, m, Object.assign(r ? { r } : {}, o));
    part.pt = (u, v) => f.pt(u * cm, v * cm); part.w = q.w; part.d = q.d; part.h = q.h;
    part.legs = (h, c, t = 4, i = 3) => { for (const u of [i, q.w - i - t]) for (const v of [i, q.d - i - t]) part(u, v, u + t, v + t, 0, h, c, 'wood'); };
    return part;
  }
  const flat = (id, x, z, dir, m) => { const p = at(id, x, z, dir, 1); p(0, 0, p.w, p.d, 0, p.h, '#ffffff', m, 0, { fit: 1 }); };
  const picture = (id, x, z, y, dir, m) => { const p = at(id, x, z, dir, 1); p(0, 0, p.w, p.d - .4, y, y + p.h, id === 'seine' || id === 'nazare' ? '#c9a97c' : 'black'); p(1, p.d - .4, p.w - 1, p.d, y + 1, y + p.h - 1, '#ffffff', m, 0, { fit: 1 }); };
  function lampOn(id, x, z, y) { // x,z = centre
    place(id, x, z); const q = Products[id], r = q.w / 200, top = y + q.h / 100, sh = id === 'blidvader' ? .24 : .2, light = top - sh / 2;
    if (id === 'blidvader') { ball(x, z, y, y + .25, .085, .085, 'ivory', { occ: 0 }); cyl(x, z, y + .24, top - sh, .012, .012, 'brass', { occ: 0 }); }
    else { cyl(x, z, y, y + .02, .075, .075, 'brass', { occ: 0 }); cyl(x, z, y + .02, top - sh, .008, .008, 'brass', { occ: 0 }); }
    cyl(x, z, top - sh, top, r, r, id === 'blidvader' ? '#eadcc4' : 'ivory', { occ: 0, glow: 1, top: .8, cap: 0 });
    lights.push({ p: [X(x), light, Z(z)], t: 'lamp', i: id === 'blidvader' ? .6 : .42, day: 0 });
  }
  function plantIn(id, x, z, leaf) { // stands in its own small nursery pot
    place(id, x, z); const h = Products[id].h / 100; cyl(x, z, 0, .17, .08, .08, '#2b2c2e', { top: 1.18 }); cyl(x, z, .16, h * .55, .012, .012, '#6b5138', { occ: 0 });
    items.push({ s: 'plant', a: [X(x) - .34, h * .3, Z(z) - .34], b: [X(x) + .34, h, Z(z) + .34], c: leaf, m: 'plain', occ: 0, pid, piece }); block(x - 5, z - 5, x + 5, z + 5);
  }
  function lavie(x, z, dir) {
    const p = at('lavie', x, z, dir), W = p.w, D = p.d;
    p.legs(12, walnut, 4, 6); p(0, 0, W, D, 12, 28, beige, 'fabric', .03); p(0, 0, W, 20, 28, 66, beige, 'fabric', .07);
    for (const u of [0, W - 17]) p(u, 0, u + 17, D, 28, 56, beige, 'fabric', .06);
    for (const u of [17.5, W / 2 + .3]) { p(u, 18, u + W / 2 - 17.8, D + 1, 27, 43, beige, 'fabric', .055); p(u + 1, 16, u + W / 2 - 19, 34, 42, 74, beige, 'fabric', .075); }
    for (const u of [22, W - 62]) p(u, 32, u + 40, 44, 43, 72, '#a98d6c', 'fabric', .06);
  }
  function chairT(x, z, dir) { // TONSTAD: wooden frame, slatted back, upholstered seat
    const p = at('chair', x, z, dir), W = p.w, D = p.d;
    for (const u of [0, W - 3.5]) { p(u, 0, u + 3.5, 3.5, 0, 88, oak, 'wood'); p(u, D - 4, u + 3.5, D - .5, 0, 43, oak, 'wood'); p(u + .5, 3.5, u + 3, D - 4, 37, 43, oak, 'wood'); }
    p(3.5, D - 3.5, W - 3.5, D - 1, 37, 43, oak, 'wood'); p(1, 2, W - 1, D, 42, 47.5, linen, 'fabric', .02); for (const y of [58, 68, 78]) p(3.5, .8, W - 3.5, 2.6, y, y + 7, oak, 'wood');
  }
  function krylbo(id, x, z, dir) { // rounded low back on metal legs
    const p = at(id, x, z, dir), W = p.w, D = p.d, c = id === 'krylboblue' ? '#4a6580' : '#b9a789';
    for (const u of [7, W - 9.5]) for (const v of [7, D - 9.5]) p(u, v, u + 2.5, v + 2.5, 0, 41, 'black');
    p(3, 4, W - 3, D, 40, 49, c, 'fabric', .04); p(4, 0, W - 4, 7, 47, 75, c, 'fabric', .035); for (const u of [0, W - 7]) p(u, 4, u + 7, 27, 47, 70, c, 'fabric', .035);
  }
  function bedding(p, w, l0, base, pillows, throwC) { // mattress top, duvet, pillows; l0 = where the mattress starts
    const a = (p.w - w) / 2, b = p.w - a, top = base + 20;
    p(a, l0, b, l0 + 200, base, top, 'ivory', 'fabric', .05); p(a - 2, l0 + 50, b + 2, l0 + 201, base + 4, top + 6, 'white', 'fabric', .06); p(a - 3, l0 + 135, b + 3, l0 + 185, base + 2, top + 8, throwC, 'fabric', .05);
    const n = (w - 6) / pillows; for (let i = 0; i < pillows; i++) p(a + 4 + i * n, l0 + 3, a + 2 + (i + 1) * n, l0 + 42, top - 1, top + 13, 'white', 'fabric', .06);
  }
  function fabricBed(id, x, z, dir, w, foot, free, c, throwC) {
    const p = at(id, x, z, dir), H = p.h, D = p.d, l0 = D - 203; p.legs(free, 'black', 5, 6);
    p(0, 0, p.w, l0 - 1, free - 6, H, c, 'fabric', .04); p(0, l0 - 1, p.w, D, free, foot, c, 'fabric', .03); bedding(p, w, l0, foot - 8, 2, throwC); placed.push({ id: 'mat' + w, room: placed[placed.length - 1].room });
  }
  function woodBed(x, z, dir, throwC) { // RÅDMANSÖ
    const p = at('radmanso', x, z, dir), W = p.w, D = p.d;
    for (const u of [0, W - 5]) { p(u, 0, u + 5, 5, 0, 103, walnut, 'wood'); p(u, D - 5, u + 5, D, 0, 40, walnut, 'wood'); }
    p(5, 1, W - 5, 4, 30, 98, walnut, 'wood'); p(0, 5, 3, D - 5, 20, 38, walnut, 'wood'); p(W - 3, 5, W, D - 5, 20, 38, walnut, 'wood'); p(5, D - 4, W - 5, D - 1, 20, 38, walnut, 'wood'); p(3, 5, W - 3, D - 5, 22, 26, walnut, 'wood'); bedding(p, 90, 10, 27, 1, throwC); placed.push({ id: 'mat90', room: placed[placed.length - 1].room });
  }
  function drawers(id, x, z, dir, n, c, foot, m = 'wood') { const p = at(id, x, z, dir), h = (p.h - foot - 3) / n; if (foot > 4) p.legs(foot, c); p(0, 0, p.w, p.d - 2, foot, p.h, c, m); for (let i = 0; i < n; i++) p(.6, p.d - 2, p.w - .6, p.d, foot + .8 + i * h, foot + (i + 1) * h, c, m); return p; }
  function pax(x, z, dir) { const p = at('pax', x, z, dir); p(0, 0, 200, 57.8, 0, p.h, white); for (let i = 0; i < 4; i++) { p(i * 50 + .2, 57.8, i * 50 + 49.8, 60, 6, p.h - .4, white); const u = i % 2 ? i * 50 + 3 : i * 50 + 46; p(u, 60, u + 1.2, 62, 95, 112, 'steel'); } }
  function micke(id, x, z, dir) { const p = at(id, x, z, dir), c = id === 'micke' ? white : '#3a302a', m = id === 'micke' ? 'plain' : 'wood', D = p.d, W = p.w; p(0, 0, W, D, 71.5, 75, c, m); p(0, 1, 2, D - 1, 0, 71.5, c, m); p(W - 2, 1, W, D - 1, 0, 71.5, c, m);
    if (id === 'micke') { p(W - 37, 2, W - 2, D - 3, 22, 71.5, c, m); for (const y of [23, 47.5]) p(W - 36.5, D - 3, W - 2.5, D - 1, y, y + 23.5, c, m); } else { p(2, 2, W - 2, D - 4, 63, 71.5, c, m); for (const u of [2.5, W / 2 + .3]) p(u, D - 4, u + W / 2 - 3, D - 2, 63.5, 71, c, m); } p(2, 1, W - 2, 2.5, 40, 71, c, m); }

  // majlis: three matching sofas facing one table
  flat('jarnvag', 97.9, 619, 's', 'rugJ'); lavie(66, 615.8, 'e'); lavie(180.6, 615.8, 'w'); lavie(104.4, 688.8, 'n');
  { const p = at('ugglerum', 127.4, 627, 'e'); p(0, 0, 130, 65, 40, 43, walnut, 'wood', .012); p(10, 8, 120, 10.5, 34, 40, walnut, 'wood'); p(10, 54.5, 120, 57, 34, 40, walnut, 'wood'); p.legs(40, walnut, 3.6, 7); props(); cyl(139, 641, .43, .45, .12, .12, 'brass'); cyl(139, 658, .43, .6, .045, .045, 'clay', { top: .6 }); }
  for (const x of [72, 183.6]) { const p = at('lack', x, 695, 'n'); p(0, 0, 55, 55, 40, 45, '#3a302a', 'wood'); p.legs(40, '#3a302a', 5, 0); lampOn('blidvader', x + 9.8, 704.8, .45); }
  function tonstadTv(x, z, dir) { const p = at('tonstadtv', x, z, dir), W = p.w, D = p.d; p(0, 0, W, D, 52, 54.9, oak, 'wood'); p(0, 0, W, D, 14, 17, oak, 'wood'); p(0, 0, W, 1.5, 17, 52, oak, 'wood'); for (const u of [0, 58, W - 60.5, W - 2.5]) p(u, 1, u + 2.5, D, 17, 52, oak, 'wood'); for (const u of [2.8, W - 57.7]) p(u, D - 2, u + 54.9, D, 17.4, 51.6, oak, 'wood'); p.legs(14, oak, 4, 4); }
  tonstadTv(110.2, 583, 's'); props(); tv(121, 583.4, 163, 584.8, .85, 1.55); plantIn('fig', 82, 594, '#3f5f37'); picture('city', 117.5, 717.9, 125, 'n', 'artCity');
  // entrance
  { const p = at('console', 327, 625.6, 'n'), W = p.w, D = p.d; p(0, 0, W, D, 92, 95, white); p(2, 2, W - 2, D - 1.5, 76, 92, white); for (const u of [3, W / 2 + .5]) p(u, D - 1.5, u + W / 2 - 3.5, D - .5, 77, 91, white); for (const u of [17, W - 35]) p(u + 8, D - .5, u + 10, D + 1, 83, 85, 'black'); p(3, 3, W - 3, D - 3, 16, 19, white); p.legs(76, white, 4.5, 1); }
  picture('shapes', 335.6, 635.9, 122, 'n', 'artShapes');
  // living: the return of the corner sofa turns its back on the dining table
  flat('stoense', 87, 479, 's', 'rugS');
  { const p = at('ekholma', 100, 450.5, 's', 1), c = '#cdbfa8', W = 236, L = 195, D = 95; block(100, 450.5, 100 + W * cm, 450.5 + D * cm); block(100 + (W - D) * cm, 450.5, 100 + W * cm, 450.5 + L * cm);
    for (const [u, v] of [[4, 4], [4, D - 8], [W - 8, 4], [W - 8, L - 8], [W - D + 4, L - 8], [W - D + 4, D - 8]]) p(u, v, u + 4, v + 4, 0, 15, walnut, 'wood');
    p(0, 0, W, D - 1, 15, 31, c, 'fabric', .03); p(W - D + 1, D - 6, W, L, 15, 31, c, 'fabric', .03); p(0, 0, W, 17, 30, 70, c, 'fabric', .06); p(W - 17, 10, W, L, 30, 70, c, 'fabric', .06); p(0, 0, 9, D, 30, 62, c, 'fabric', .04);
    for (const [a, b] of [[9.5, 75], [75.5, 141]]) { p(a, 15, b, D, 30, 49, c, 'fabric', .055); p(a + 1, 14, b - 1, 36, 48, 92, c, 'fabric', .08); }
    p(141.5, 15, W - 15, D, 30, 49, c, 'fabric', .055); p(143, 14, W - 38, 36, 48, 92, c, 'fabric', .08); p(W - D, D + .5, W - 15, L, 30, 49, c, 'fabric', .055); p(W - 36, 38, W - 14, D - 1, 48, 92, c, 'fabric', .08); p(W - 36, D + 1, W - 14, L - 2, 48, 92, c, 'fabric', .08); }
  { const p = at('tonstadct', 106, 495, 's'); p(0, 0, 84, 82, 31, 35, oak, 'wood', .01); p(6, 6, 78, 76, 20, 22.5, oak, 'wood'); for (const u of [3, 77]) for (const v of [3, 75]) p(u, v, u + 4, v + 4, 0, 31, oak, 'wood'); props(); cyl(117, 505, .35, .37, .11, .11, 'stone'); }
  { const p = at('besta', 106, 562, 'n'), W = p.w; p(0, 0, W, 40, 0, 38, white); for (let i = 0; i < 3; i++) p(i * 60 + .2, 40, i * 60 + 59.8, 42, .4, 37.6, white); }
  props(); tv(114, 575.4, 162, 577, .8, 1.58); plantIn('fig', 91, 567, '#3f5f37'); plantIn('olive', 245, 470, '#6d7d5a');
  // dining: table for eight, with two of the chairs at the ends
  { const p = at('table', 266.3, 484.8, 's'), W = p.w, D = p.d; p(0, 0, W, D, 72, 75, oak, 'wood', .008); p(14, 10, W - 14, 12.5, 64, 72, oak, 'wood'); p(14, D - 12.5, W - 14, D - 10, 64, 72, oak, 'wood'); p.legs(72, oak, 7, 5); props(); ball(302, 500, .75, .86, .15, .15, 'clay'); }
  for (const x of [271.5, 294.5, 317.5]) { chairT(x, 472.5, 's'); chairT(x, 510.4, 'n'); } chairT(252.5, 492.5, 'e'); chairT(334.4, 492.5, 'w');
  { const p = at('sideboard', 375.1, 478.5, 'w'), W = p.w, D = p.d, e = (W - 1) / 2; p(0, 0, W, D - 2, 13, 89.9, oak, 'wood'); for (const u of [.4, W / 2 + .2]) { p(u, D - 2, u + e, D, 13.4, 68, oak, 'wood'); p(u, D - 2, u + e, D, 68.6, 87, oak, 'wood'); } p.legs(13, oak, 5, 3); lampOn('blidvader', 383.5, 486, .9); }
  picture('seine', 390.9, 478.6, 125, 'w', 'artSeine');
  { const p = at('brimnes', 322, 559, 'n'); p(0, 0, 117, 48, 0, 190, white); for (let i = 0; i < 3; i++) { p(i * 39 + .2, 48, i * 39 + 38.8, 50, 6, 189.6, white); p(i === 1 ? 43 : i * 39 + (i ? 3 : 35), 50, (i === 1 ? 43 : i * 39 + (i ? 3 : 35)) + 1.2, 52, 90, 104, 'steel'); } }
  for (const x of [284, 320]) { place('ranarp', x, 500); cyl(x, 500, 1.62, 1.8, .19, .19, 'black', { occ: 0, top: .3 }); cyl(x, 500, 1.8, 1.87, .045, .045, 'brass', { occ: 0 }); cyl(x, 500, 1.625, 1.635, .165, .165, 'ivory', { occ: 0, glow: 1 }); cyl(x, 500, 1.87, H, .005, .005, 'black', { occ: 0 }); lights.push({ p: [X(x), 1.6, Z(500)], t: 'down', i: .75, day: .5, r: .1 }); }
  // storage
  for (const z of [316.5, 345.5, 374.5]) { const p = at('jonaxel', 378.3, z, 'w'), W = p.w, D = p.d; for (const u of [0, W - 2]) for (const v of [0, D - 2]) p(u, v, u + 2, v + 2, 0, 160, white); for (const y of [8, 57, 106, 156]) p(0, 0, W, D, y, y + 2.5, white); }
  // bedroom
  flat('vaxelfel', 55, 190, 's', 'rugV'); fabricBed('ramnefjall', 65, 153.5, 's', 160, 43, 22, '#d3c6b1', 'navy'); for (const x of [49, 128.8]) { drawers('storklinta', x, 153.5, 's', 2, effect, 4); lampOn('arstid', x + 7.1, 161, .53); }
  pax(155.4, 153.5, 'w'); micke('micke', 71, 277.1, 'n'); krylbo('krylboblue', 77, 257, 's'); picture('nazare', 80.5, 293.9, 122, 'n', 'artWave');
  // twin bedroom
  woodBed(46, 364.3, 'n', 'clay'); woodBed(101, 364.3, 'n', 'clay'); drawers('storklinta', 83.9, 425, 'n', 2, effect, 4); lampOn('arstid', 91, 435, .53);
  pax(155.4, 371.4, 'w'); micke('micke', 71, 301.2, 's'); krylbo('krylboblue', 77, 321, 'n'); picture('leaf', 73.7, 301, 105, 's', 'artLeaf');
  // master
  flat('stoense300', 218, 82, 's', 'rugS'); fabricBed('idanas', 238, 45.3, 's', 180, 42, 21, '#cdbfa8', 'clay');
  for (const x of [221.5, 307]) { const p = at('tonstadbed', x, 45.3, 's'); p(0, 0, 40, 38, 36, 59, oak, 'wood'); p(1, 38, 39, 40, 37, 56.5, oak, 'wood'); p(1, 1, 39, 38, 11, 14, oak, 'wood'); p.legs(36, oak, 3.5, 0); lampOn('arstid', x + 7.1, 52, .59); }
  micke('micke142', 290, 163, 'n'); krylbo('krylbobeige', 305, 143.5, 's'); props(); tv(247, 179.6, 288, 181, .95, 1.65); picture('seine', 355.9, 119, 120, 'w', 'artSeine');
  // dressing room
  { const p = at('elvarli', 362.5, 45.2, 's'), W = p.w, D = p.d; for (const u of [0, W / 2 - 1.5, W - 3]) p(u, D / 2 - 2, u + 3, D / 2 + 2, 0, 221, white); const L = [3, W / 2 - 1.5], R = [W / 2 + 1.5, W - 3];
    for (const y of [195, 88]) p(L[0], 0, L[1], D, y, y + 2, white); for (const y of [210, 105, 62, 12]) p(R[0], 0, R[1], D, y, y + 2, white); for (const y of [14, 36]) { p(R[0], 1, R[1], D - 2, y, y + 20, white); p(R[0], D - 2, R[1], D - .5, y, y + 20.5, white); }
    p(L[0], D / 2 - 1.2, L[1], D / 2 + 1.2, 186, 188.4, white); p(L[0], D / 2 - 1.2, L[1], D / 2 + 1.2, 79, 81.4, white); p(R[0], D / 2 - 1.2, R[1], D / 2 + 1.2, 201, 203.4, white);
    props(); const cs = ['navy', 'ivory', 'sand', 'clay', 'grey', 'white', 'stone']; for (const [a, b, top, len] of [[L[0], L[1], 184, 82], [L[0], L[1], 77, 66], [R[0], R[1], 199, 84]]) for (let u = a + 5, i = 0; u < b - 7; u += 6.4, i++) if (i % 7 !== 5) p(u, 8, u + 4.6, D - 8, top - len + (i * 37 % 5) * 4, top, cs[(i * 5 + a | 0) % 7], 'fabric', .018); }
  { const p = at('boaxel', 437.6, 68, 'w'), W = p.w, D = p.d; for (const u of [0, 61.4, W - 2]) p(u, 0, u + 2, 2.5, 0, 200, white); for (const y of [198, 150, 105]) p(2, 1, 61, D, y, y + 1.6, white); for (const y of [198, 95]) p(63.4, 1, W - 2, D, y, y + 1.6, white);
    for (let i = 0; i < 4; i++) { p(3, 2, 60, D - 1, 8 + i * 23, 20 + i * 23, '#dcdcd8'); } for (const y of [188, 85]) p(63.4, D / 2 - 1, W - 2, D / 2 + 1, y, y + 2, white);
    props(); const cs = ['sand', 'white', 'navy', 'stone', 'clay', 'ivory']; for (const top of [186, 83]) for (let u = 68, i = 0; u < W - 8; u += 6.4, i++) p(u, 5, u + 4.6, D - 5, top - 62 - (i * 37 % 5) * 3, top, cs[(i * 5 + top) % 6], 'fabric', .018); for (const y of [151.6, 106.6]) for (const u of [8, 34]) p(u, 8, u + 21, D - 6, y, y + 14, u > 9 ? 'sand' : 'grey', 'fabric', .02); }
  plantIn('olive', 41, 566, '#6d7d5a'); props(); // balcony
}
if (real) furnish();

/* ---------- sockets, switches, air conditioning and the rest (services.js) ---------- */
props();
for (const v of Services) {
  const wall = 'nsew'.includes(v.d), bare = mode === 'none', o = { occ: 0, svc: v.id };
  // u runs along the wall, out is the distance from it; both in centimetres. y is measured from the middle of the thing
  const on = (u0, u1, y0, y1, d0, d1, c, m, k) => { const [a, b, e, f] = [u0 * cm, u1 * cm, d0 * cm, d1 * cm], q = { s: [v.x + a, v.z + e, v.x + b, v.z + f], n: [v.x + a, v.z - e, v.x + b, v.z - f], e: [v.x + e, v.z + a, v.x + f, v.z + b], w: [v.x - e, v.z + a, v.x - f, v.z + b] }[v.d]; box(...q, v.y + y0 / 100, v.y + y1 / 100, c, m, Object.assign({}, o, k)); };
  const flat = (w, d, t, c, m) => box(v.x - w * cm / 2, v.z - d * cm / 2, v.x + w * cm / 2, v.z + d * cm / 2, v.d === 'u' ? 0 : v.y - t / 100, v.d === 'u' ? t / 100 : v.y - .001, c, m, Object.assign({ fit: 1, up: v.d === 'd' }, o));
  const plate = (w, h, m) => on(-w / 2, w / 2, -h / 2, h / 2, 0, 1.6, '#ffffff', m, { fit: 1 });
  if (v.t === 's1') plate(8.6, 8.6, 'sock1'); else if (v.t === 's2') plate(14.6, 8.6, 'sock2');
  else if (v.t === 'sw') plate(8.6, 8.6, 'switch'); else if (v.t === 'data' || v.t === 'tv') plate(8.6, 8.6, 'outlet');
  else if (v.t === 'hsw' || v.t === 'acs' && v.room !== 'kitchen') plate(8.6, 8.6, 'black'); else if (v.t === 'acs') plate(12, 12, 'panel');
  else if (v.t === 'ac') { on(-54, 54, -15, 15, 0, 21, '#f4f4f2', 'plain', { r: .035, occ: 1 }); on(-48, 48, -13.5, -10, 15, 21.3, 'black'); }
  else if (v.t === 'cas') flat(84, 84, 3, '#ffffff', 'cassette'); else if (v.t === 'fan') flat(30, 30, 1.5, '#ffffff', 'grille'); else if (v.t === 'drain') flat(15, 15, .4, '#ffffff', 'drain');
  else if (v.t === 'com') on(-9, 9, -12, 12, 0, 3, '#23303d', 'gloss'); else if (v.t === 'bell') on(-6, 6, -6, 6, 0, 3, 'white'); else if (v.t === 'db') on(-17, 17, -32, 32, 0, 1.2, '#eceae5'); else if (v.t === 'odf') on(-18, 18, -20, 20, 0, 5, '#ffffff', 'louvre', { fit: 1 });
  else if (v.t === 'smoke' || v.t === 'heatd') cyl(v.x, v.z, v.y - .05, v.y - .001, .05, .05, bare && v.t === 'smoke' ? '#e3cf3a' : 'white', o); else if (v.t === 'spr') cyl(v.x, v.z, v.y - .05, v.y - .001, .014, .014, bare ? '#c0483a' : 'steel', o);
  else if (v.t === 'water' && bare) { const set = v.d === 's' ? [[-9, 0, '#35607f'], [0, -2, '#b8412f'], [9, 0, '#35607f'], [18, -10, 'grey']] : [[-4, 0, '#35607f'], [5, -4, '#b8412f']]; for (const [u, y, c] of set) on(u - 2.4, u + 2.4, y - 2.4, y + 2.4, 0, 6, c, 'plain', { r: .02 }); }
  else if (v.t === 'wifi' && bare) { cyl(v.x, v.z, v.y - .8, H, .004, .004, '#d9622b', o); cyl(v.x, v.z, v.y - .95, v.y - .8, .011, .011, '#d9622b', o); }
}

/* ---------- ceiling lights: positions from the lighting plan ---------- */
const down = (i, day, xs, zs) => xs.flatMap(x => zs.map(z => [x, z, i, day]));
for (const [x, z, i, day] of [[341,608,1,.8],[293,608,1,.8],[232,611,.8,.7],...down(.8, .3, [186,137,88], [611,686]),[274,674,.8,.8],[238.5,690,.8,.8],
  ...down(.8, .5, [362,309,255], [480,544]), ...down(.8, .4, [205,155,105], [480,544]), ...down(.9, .7, [205], [212,265,319,372,425]),
  [267,303,1.2,.7],[267,394,1.2,.7],[360,329,.8,.6],[360,404,.8,.7],[263,212,.8,.55],[306,212,.8,.4], ...down(.75, .25, [143,75], [187,258,335,406]),
  ...down(.75, .3, [335,271,207], [78,146]),[407,79,1.7,.9],[395,146,.8,.5],[434,147,.8,.45],[50,482,.6,.05],[50,543,.6,.05]]) {
  const h = zoneAt(x, z).h; cyl(x, z, h-.006, h-.001, .062, .062, 'white', { occ: 0 }); cyl(x, z, h-.009, h-.005, .046, .046, 'ivory', { occ: 0, glow: 1 }); lights.push({ p: [X(x), h-.02, Z(z)], t: 'down', i: i, day, r: .05 });
}

/* ---------- light atlas: every baked face gets a rectangle ---------- */
const AT = 2048, T = .042; let AH = 0;
const dims = (p, f) => { const e = [0, 1, 2].map(i => p.b[i] - p.a[i]); return f < 2 ? [e[2], e[1]] : f < 4 ? [e[0], e[2]] : [e[0], e[1]]; };
{ const all = [];
  for (const p of items) { p.ch = [];
    if (p.hide) continue;
    const mask = p.faces || (63 & ~(p.kind === 'wall' && p.b[1] >= H ? 4 : 0) & ~(p.a[1] < .13 ? 8 : 0));
    for (let f = 0; f < 6; f++) if (mask >> f & 1) { const [u, v] = dims(p, f), t = p.m === 'tiles' || p.kind ? T : T * 1.15; all.push({ p, f, w: Math.max(2, Math.ceil(u / t) + 1), h: Math.max(2, Math.ceil(v / t) + 1) }); } }
  all.forEach((c, i) => c.i = i); all.sort((a, b) => b.h - a.h || b.w - a.w || a.i - b.i);
  let x = 1, y = 1, row = 0;
  for (const c of all) { if (x + c.w + 1 > AT) { x = 1; y += row + 1; row = 0; } c.p.ch[c.f] = [x, y, c.w, c.h]; x += c.w + 1; row = Math.max(row, c.h); }
  AH = Math.ceil((y + row + 1) / 64) * 64;
}
return { mode, placed, S, X, Z, H, rooms, zoneAt, wallPaint, walls, doors, windows, openings, items, lights, solid, mirrors, glass, screen, C, AT, AH, RANGE: [2.6, 1.2], sun: [-.80, .46, .38], px, pz };
}
root.buildPlan = buildPlan;
})(typeof window === 'undefined' ? module.exports : window);
