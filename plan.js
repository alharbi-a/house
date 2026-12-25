// The apartment, traced from the drawing. Plan coordinates are drawing pixels: 35.7 px = 1 metre.
// Heights are metres. The same file feeds the page and the offline light bake.
(function (root) {
const S = 1 / 35.7, CX = 211, CZ = 380, H = 3.0, cm = 0.357;
const X = p => (p - CX) * S, Z = p => (p - CZ) * S;

// name, arabic, size on the drawing, rect(s), floor material, standing point, look-at point
const rooms = [
  { id: 'entrance', n: 'Entrance', a: '', d: '3.20 × 1.50 m', r: [[258.5, 580, 382, 640]], f: 'tile', at: [362, 611], to: [262, 606] },
  { id: 'majlis', n: 'Majlis', a: 'مجلس', d: '4.10 × 3.80 m', r: [[53, 580, 213.5, 726], [213.5, 580, 258.5, 640]], f: 'oak', at: [214, 606], to: [98, 672] },
  { id: 'wash', n: 'Guest washbasin', a: '', d: '1.10 m wide', r: [[213.5, 640, 258.5, 726]], f: 'tile', at: [237, 622], to: [236, 720] },
  { id: 'wc', n: 'Guest WC', a: '', d: '1.20 × 1.70 m', r: [[258.5, 640, 314, 710]], f: 'tile', at: [272, 654], to: [286, 698], tilt: -.55 },
  { id: 'living', n: 'Living room', a: 'صالة', d: '2.85 × 3.60 m', r: [[75, 446, 205, 580]], f: 'oak', at: [203, 558], to: [92, 498] },
  { id: 'dining', n: 'Dining', a: 'طعام', d: '4.60 × 3.60 m', r: [[205, 446, 400, 580]], f: 'oak', at: [232, 556], to: [340, 490] },
  { id: 'kitchen', n: 'Kitchen', a: 'مطبخ', d: '2.50 × 5.35 m', r: [[231, 249.5, 326, 446]], f: 'tile', at: [250, 402], to: [292, 268] },
  { id: 'store', n: 'Storage', a: 'مستودع', d: '1.80 × 4.25 m', r: [[326, 284, 400, 446]], f: 'tile', at: [350, 430], to: [368, 300] },
  { id: 'hall', n: 'Corridor', a: '', d: '1.30 m wide', r: [[180, 185, 231, 446]], f: 'oak', at: [205, 432], to: [206, 190] },
  { id: 'bed2', n: 'Twin bedroom', a: 'غرفة نوم', d: '3.80 × 4.00 m', r: [[23, 298, 180, 446]], f: 'oak', at: [148, 322], to: [50, 377] },
  { id: 'bed1', n: 'Bedroom', a: 'غرفة نوم', d: '3.80 × 4.00 m', r: [[23, 140, 180, 298]], f: 'oak', at: [148, 268], to: [50, 214] },
  { id: 'bath', n: 'Bathroom', a: '', d: '2.50 × 1.70 m', r: [[231, 185, 327, 249.5]], f: 'tile', at: [243, 236], to: [292, 194], tilt: -.32 },
  { id: 'master', n: 'Master bedroom', a: 'غرفة نوم رئيسية', d: '4.80 × 3.80 m', r: [[175, 34, 359.5, 185]], f: 'oak', at: [345, 142], to: [225, 78] },
  { id: 'dress', n: 'Dressing room', a: '', d: '2.50 × 1.95 m', r: [[359.5, 34, 459, 117.5]], f: 'oak', at: [368, 104], to: [430, 62] },
  { id: 'mbath', n: 'Master bathroom', a: '', d: '2.50 × 1.70 m', r: [[359.5, 117.5, 459, 188]], f: 'tile', at: [376, 130], to: [424, 172], tilt: -.3 },
  { id: 'balcony', n: 'Balcony', a: '', d: '1.10 m deep', r: [[28, 449, 75, 585]], f: 'conc', at: [58, 551], to: [38, 494], tilt: -.16 },
];
const zoneAt = (px, pz) => rooms.find(z => z.r.some(q => px >= q[0] && px < q[2] && pz >= q[1] && pz < q[3]));

const walls = [
  [175,34,459,45],[175,45,186,84],[169,68,175,84],[23,140,186,153],[177,153,186,181],[177,181,190,188],[177,188,182,255],
  [177,289,182,306],[177,341,182,449],[23,153,41,199],[23,263,41,332],[23,397,41,449],[41,295,177,301],[30,225.5,41,236.5],[30,359,41,370],[41,443,177,449],
  [224,181,357,188],[357,45,362,79],[357,115,362,181],[357,181,390,188],[410,181,459,188],[452,45,459,181],[362,115,369,120],[399,115,452,120],
  [228,188,234,209],[228,240,234,342],[323,188,330,218],[323,239,330,252],[234,247,323,252],[323,284,329,385],[323,416,329,443],
  [329,284,357,292],[378,284,400,292],[392,292,400,443],[228,443,400,449],[392,449,400,577],
  [70,449,80,494],[70,543,80,572],[28,449,70,454],[28,454,34,475],[28,561,34,572],[28,572,64,585],[64,572,80,583],[80,577,268,583],[303,577,400,584],
  [53,585,64,637],[48,597,53,637],[53,694,64,726],[64,719,261,726],[211,637,216,719],[256,583,261,589],[256,624,261,648],[256,679,261,719],
  [261,637,304,643],[304,637,382,647],[304,647,314,710],[261,703,304,710],[374,584,382,590],[374,629,382,637],
];
// rect, hinge corner [x,z], direction the leaf points when open, direction when shut
const doors = [
  { r: [190,181,224,188], h: [190,181], open: [0,-1], shut: [1,0] },
  { r: [177,255,182,289], h: [177,289], open: [-1,0], shut: [0,-1] },
  { r: [177,306,182,341], h: [177,306], open: [-1,0], shut: [0,1] },
  { r: [228,209,234,240], h: [234,240], open: [1,0], shut: [0,-1] },
  { r: [369,115,399,120], h: [369,120], open: [0,1], shut: [1,0] },
  { r: [323,385,329,416], h: [329,416], open: [1,0], shut: [0,-1] },
  { r: [268,577,303,583], h: [303,577], open: [0,-1], shut: [-1,0] },
  { r: [256,589,261,624], h: [256,589], open: [-1,0], shut: [0,1] },
  { r: [256,648,261,679], h: [261,648], open: [1,0], shut: [0,1] },
  { r: [374,590,382,629], h: [374,629], open: [-1,0], shut: [0,-1], front: 1 },
];
const openings = [[357,79,362,115,2.3],[228,342,234,443,2.5],[216,637,256,643,2.4]];
// rect, sill, head, kind
const windows = [
  [175,84,186,140,.7,2.4,'big'],[30,199,41,225.5,.7,2.4,'half',1,277],[30,236.5,41,263,.7,2.4,'half',2],[30,332,41,359,.7,2.4,'half',1,411],[30,370,41,397,.7,2.4,'half',2],[53,637,64,694,.7,2.4,'big'],[70,494,80,543,0,2.4,'slide'],
  [390,181,410,188,1.6,2.35,'frost'],[323,218,330,239,1.6,2.35,'frost'],[323,252,330,284,1.1,2.35,'plain'],[357,284,378,292,1.75,2.4,'plain'],
];

const C = { wall: '#f0ebe2', ceil: '#f7f5f1', oak: '#c39b6e', tile: '#d9d5cd', conc: '#a8a6a0', walnut: '#7d5638', white: '#efede8', navy: '#2f5273',
  sand: '#d3c5af', linen: '#ece5d8', stone: '#e6e2da', black: '#1d1f22', steel: '#aeb3b6', clay: '#b4654a', green: '#4e6b3f', brass: '#b08d4f', ivory: '#f5f1ea', grey: '#8d9297' };

const items = [], lights = [], solid = [], mirrors = [], glass = [];
function box(x0, z0, x1, z1, y0, y1, c, m, o) {
  const p = Object.assign({ s: 'box', a: [X(Math.min(x0, x1)), y0, Z(Math.min(z0, z1))], b: [X(Math.max(x0, x1)), y1, Z(Math.max(z0, z1))], c: C[c] || c, m: m || 'plain', r: 0, occ: 1 }, o);
  items.push(p); return p;
}
const block = (x0, z0, x1, z1) => solid.push([X(Math.min(x0, x1)), Z(Math.min(z0, z1)), X(Math.max(x0, x1)), Z(Math.max(z0, z1))]);
// round shapes are centred at px,pz with radii in metres
const cyl = (px, pz, y0, y1, rx, rz, c, o) => { const p = Object.assign({ s: 'cyl', a: [X(px) - rx, y0, Z(pz) - rz], b: [X(px) + rx, y1, Z(pz) + rz], c: C[c] || c, m: 'plain', top: 1, occ: 1 }, o); items.push(p); return p; };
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
  const oak = z.f === 'oak';
  box(...q, -.12, 0, oak ? 'oak' : z.f === 'conc' ? 'conc' : 'tile', oak ? 'floor' : z.f === 'conc' ? 'plain' : 'tiles', { faces: 1 << 2, kind: 'floor' });
  box(...q, H, H + .15, 'ceil', 'plain', { faces: 1 << 3, kind: 'ceil' });
}
const wallBox = (q, y0, y1) => box(...q, y0, y1, 'wall', 'plain', { kind: 'wall' });
for (const w of walls) { wallBox(w, 0, H); block(...w); }
for (const o of openings) wallBox(o.slice(0, 4), o[4], H);
for (const d of doors) {
  const r = d.r, hd = d.front ? 2.3 : 2.15; d.head = hd; wallBox(r, hd, H);
  const alongX = Math.abs(d.shut[0]) > 0, t = 3 * cm, e = 1.2 * cm, col = d.front ? 'walnut' : 'white';
  if (alongX) { box(r[0], r[1]-e, r[0]+t, r[3]+e, 0, hd, col); box(r[2]-t, r[1]-e, r[2], r[3]+e, 0, hd, col); box(r[0]+t, r[1]-e, r[2]-t, r[3]+e, hd-.03, hd, col); }
  else { box(r[0]-e, r[1], r[2]+e, r[1]+t, 0, hd, col); box(r[0]-e, r[3]-t, r[2]+e, r[3], 0, hd, col); box(r[0]-e, r[1]+t, r[2]+e, r[3]-t, hd-.03, hd, col); }
}
block(374, 590, 382, 629);
function curtain(x, c0, dir) { for (let i = 0; i < 6; i++) { const a = c0 + dir * i * 2.9; box(x + 2.6 + (i % 2) * 1.4, a, x + 5 + (i % 2) * 1.4, a + dir * 3.3, .02, 2.68, 'linen', 'fabric', { r: .03 }); } }
// the balcony door: one fixed pane, the other slid open behind it
function slider([x0, z0, x1, z1], h) {
  const t = 5 * cm, mid = (z0 + z1) / 2, fr = (x, a, b, y0, y1) => box(x-.9, a, x+.9, b, y0, y1, 'black');
  box(x0+1, z0, x1-1, z1, 0, .015, 'black'); box(x0+1, z0, x1-1, z1, h-.05, h, 'black'); box(x0+1, z0, x1-1, z0+t*.6, .015, h-.05, 'black'); box(x0+1, z1-t*.6, x1-1, z1, .015, h-.05, 'black');
  for (const [x, a, b] of [[73, z0+t*.6, mid+1], [76.4, z0+t*.6+1.6, mid+2.6]]) { fr(x, a, a+t, .015, h-.05); fr(x, b-t, b, .015, h-.05); fr(x, a+t, b-t, .015, .09); fr(x, a+t, b-t, h-.12, h-.05); glass.push({ q: [x, a+t, x, b-t], y0: .09, y1: h-.12 }); }
  box(77.3, mid+.7, 78.2, mid+1.5, .95, 1.3, 'steel'); block(x0, z0, x1, mid+2.6);
  curtain(x1, z0-17, 1); curtain(x1, z1+14, -1); box(x1+3.2, z0-19, x1+4.4, z1+16, 2.68, 2.71, 'black');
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
    if (side !== 2) { curtain(x1, z0-9, 1); box(x1+3.2, z0-14, x1+4.4, rodEnd || z1+14, 2.68, 2.71, 'black'); }
    if (side !== 1) curtain(x1, z1+9, -1);
  }
}
// skirting along dry-room walls
for (const w of [...walls, ...windows.filter(w => w[4] > .1)]) {
  const [x0, z0, x1, z1] = w, t = 1.4 * cm;
  const dry = (x, z) => { const r = zoneAt(x, z); return r && (r.f === 'oak' || r.id === 'entrance') && !walls.some(v => x > v[0] && x < v[2] && z > v[1] && z < v[3]); };
  const run = (a, b, test, make) => { let s = null; for (let i = a; i <= b + 1e-6; i += 1) { const ok = i < b && test(i + .5); if (ok && s === null) s = i; if (!ok && s !== null) { make(s, Math.min(i, b)); s = null; } } };
  run(x0, x1, x => dry(x, z0 - 1), (a, b) => b-a > 2 && box(a, z0-t, b, z0, 0, .08, 'white'));
  run(x0, x1, x => dry(x, z1 + 1), (a, b) => b-a > 2 && box(a, z1, b, z1+t, 0, .08, 'white'));
  run(z0, z1, z => dry(x0 - 1, z), (a, b) => b-a > 2 && box(x0-t, a, x0, b, 0, .08, 'white'));
  run(z0, z1, z => dry(x1 + 1, z), (a, b) => b-a > 2 && box(x1, a, x1+t, b, 0, .08, 'white'));
}
// balcony: decking, glass railing, and the outdoor unit behind a slatted screen
for (let z = 476; z < 571; z += 5.35) box(34, z, 70, Math.min(572, z + 5.05), 0, .022, '#a9835c', 'wood');
glass.push({ q: [31, 475, 31, 561], y0: .1, y1: 1.06 }); box(29.6, 475, 32.4, 561, 1.06, 1.1, 'black'); box(30, 475, 32, 561, .06, .1, 'black'); for (const z of [475, 503.4, 531.8, 560]) box(30.3, z, 31.7, z+1, 0, 1.06, 'black'); block(28, 475, 34, 561);
for (let y = .08; y < 1.3; y += .11) box(34, 474, 70, 475, y, y + .075, 'walnut', 'wood'); for (const x of [34, 51.4, 68.8]) box(x, 473, x+1.2, 474, 0, 1.32, 'black'); block(34, 454, 70, 475.5);
cyl(41, 565, .022, .36, .13, .13, 'clay', { top: 1.2 }); items.push({ s: 'plant', a: [X(41)-.3, .32, Z(565)-.3], b: [X(41)+.3, 1.25, Z(565)+.3], c: C.green, m: 'plain', occ: 0 }); block(36, 560, 46, 572);
box(36, 456, 68, 471, .1, .9, 'white'); cyl(52, 471.6, .2, .8, .28, .01, 'black', { occ: 0 });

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

// majlis
rug(98, 612, 188, 684, 'rugA'); sofa(77, 634, 105, 688, 'e', 2, 'navy'); sofa(181, 623, 209, 688, 'w', 2, 'navy'); sofa(106, 689, 179, 717, 'n', 3, 'navy');
box(132, 622, 156, 664, .34, .39, 'stone', 'marble', { r: .02 }); for (const [x, z] of [[135,625],[152,625],[135,660],[152,660]]) box(x, z, x+1.2, z+1.2, 0, .34, 'brass'); block(132, 622, 156, 664);
cyl(141, 637, .39, .41, .11, .11, 'brass'); cyl(148, 651, .39, .6, .05, .05, 'clay', { top: .6 });
for (const x of [79, 186]) { box(x, 692, x+22, 714, .46, .5, 'walnut', 'wood'); box(x+2, 694, x+20, 712, .05, .46, 'walnut', 'wood'); lamp(x+11, 703, .5, 1); block(x, 692, x+22, 714); }
box(110, 583, 174, 594, .18, .5, 'walnut', 'wood'); tv(121, 583.4, 163, 584.8, .85, 1.55); block(110, 583, 174, 594); plant(82, 594, 1.55);
art(118, 717, 167, 719, 1.25, 1.95, 'n', 'artA');
// guest wash and WC
basin(217, 702, 255, 719, 'n', 26); toilet(285, 703, 'n');
// entrance
art(330, 635, 362, 637, 1.2, 1.9, 'n', 'artB'); box(326, 627.5, 366, 637, .78, .82, 'walnut', 'wood'); box(327, 629, 328.4, 637, 0, .78, 'black'); box(363.6, 629, 365, 637, 0, .78, 'black'); block(326, 627.5, 366, 637); cyl(334, 632, .82, 1.08, .06, .06, 'clay', { top: .55 });
// living
rug(92, 476, 165, 545, 'rugB'); sofa(87, 451, 157, 481, 's', 3, 'sand', { ar: 0, cush: C.navy, cu: [8, 50] });
{ const f = frame(156, 451, 186, 529, 'w'); const c = 'sand'; // the L return, its back to the dining side
  f.box(0, 0, 78, 30, .1, .3, c, 'fabric', { r: .03 }); f.box(0, 0, 78, 6.5, .3, .78, c, 'fabric', { r: .07 }); f.box(0, 6.5, 6.5, 30, .3, .78, c, 'fabric', { r: .07 }); f.box(72.5, 0, 78, 30, .3, .6, c, 'fabric', { r: .06 });
  for (const [a, b] of [[6.6, 29.5], [29.8, 51], [51.3, 72.4]]) { f.box(a, 6.2, b, 30.4, .29, .46, c, 'fabric', { r: .055 }); f.box(a+.3, 5.6, b-.3, 11.5, .45, .84, c, 'fabric', { r: .075 }); }
  f.box(56, 10.8, 69, 15.2, .45, .8, C.navy, 'fabric', { r: .06 }); block(156, 451, 186, 529); }
box(110, 494, 145, 515, .33, .38, 'walnut', 'wood', { r: .02 }); box(116, 498, 139, 511, 0, .33, 'walnut', 'wood'); block(110, 494, 145, 515); cyl(122, 504, .38, .4, .12, .12, 'stone'); box(130, 500, 138, 507, .38, .41, 'navy');
box(92, 576.2, 184, 577, .08, 2.75, 'walnut', 'slats'); box(102, 566, 174, 576.2, .2, .48, 'white'); tv(114, 574.8, 162, 576.2, .8, 1.58); block(102, 566, 174, 577); plant(91, 567, 1.6); plant(239, 461, 1.75);
// dining
box(265, 482, 339, 518, .71, .755, 'walnut', 'wood', { r: .012 }); for (const x of [276, 324]) box(x, 489, x+4, 511, 0, .71, 'walnut', 'wood'); block(265, 482, 339, 518);
for (const x of [270, 294, 317.5]) { chair(x, 466, x+16.5, 482.5, 's', 'sand'); chair(x, 517.5, x+16.5, 534, 'n', 'sand'); } chair(248.5, 491.5, 265, 508.5, 'e', 'sand'); chair(339, 491.5, 355.5, 508.5, 'w', 'sand');
ball(302, 500, .755, .87, .16, .16, 'clay');
box(368, 467, 391.5, 549, .15, .82, 'walnut', 'wood'); for (let i = 0; i < 4; i++) box(367.4, 467.4+i*20.4, 368, 487.4+i*20.4, .18, .8, 'walnut', 'wood'); lamp(380, 479, .82, 1); lamp(380, 537, .82, 1); block(367, 467, 392, 549);
art(390, 492, 392, 524, 1.2, 2.0, 'w', 'artA'); wardrobe(317, 557, 368, 577, 'n', 3, 'white', 'plain');
for (const x of [285, 319]) { cyl(x, 500, 1.65, 1.88, .17, .17, 'black', { occ: 0, top: .35 }); cyl(x, 500, 1.655, 1.665, .15, .15, 'ivory', { occ: 0, glow: 1 }); cyl(x, 500, 1.88, 3, .006, .006, 'black', { occ: 0 }); lights.push({ p: [X(x), 1.62, Z(500)], t: 'down', i: .75, day: .5, r: .1 }); }
// kitchen: base run, worktop, wall units
{ const base = (x0, z0, x1, z1, d, n) => { const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, f.d-2.5, 0, .1, 'black'); f.box(0, 0, f.w, f.d-1.2, .1, .87, 'white'); const w = f.w/n; for (let i = 0; i < n; i++) { f.box(i*w+.1, f.d-1.2, (i+1)*w-.1, f.d-.5, .11, .82, 'navy'); f.box(i*w+w/2-3, f.d-.5, i*w+w/2+3, f.d, .74, .755, 'brass'); } block(x0, z0, x1, z1); };
  const wall = (x0, z0, x1, z1, d, n) => { const f = frame(x0, z0, x1, z1, d); f.box(0, 0, f.w, f.d-.7, 1.48, 2.3, 'white'); const w = f.w/n; for (let i = 0; i < n; i++) f.box(i*w+.1, f.d-.7, (i+1)*w-.1, f.d, 1.47, 2.29, 'white'); };
  base(234, 252, 302, 273.5, 's', 4); base(301.5, 252, 323, 316, 'w', 3); base(301.5, 349, 323, 382, 'w', 2); base(265, 421.5, 323, 443, 'n', 4);
  box(234, 252, 301, 274, .87, .91, 'stone', 'marble'); box(301, 252, 323, 382.3, .87, .91, 'stone', 'marble'); box(265, 421, 323, 443, .87, .91, 'stone', 'marble');
  box(234, 252, 323, 252.5, .91, 1.48, 'stone', 'marble'); box(322.5, 284.3, 323, 382, .91, 1.48, 'stone', 'marble'); box(265, 442.5, 323, 443, .91, 1.48, 'stone', 'marble');
  wall(234, 252, 322, 264, 's', 5); wall(311, 349, 323, 382, 'w', 2); wall(265, 431, 323, 443, 'n', 4);
  for (const x of [251, 269]) { box(x, 256, x+16, 268, .9, .913, 'steel', 'gloss'); box(x+1, 257, x+15, 267, .905, .916, 'grey'); } cyl(268, 254.6, .91, 1.25, .014, .014, 'brass', { occ: 0 }); box(267.5, 254.4, 268.5, 261, 1.24, 1.265, 'brass', 'plain', { occ: 0 });
  box(302, 316.2, 323, 348.8, .06, .87, 'black', 'gloss'); box(301.4, 320, 302, 345, .72, .74, 'steel'); box(304, 317, 321.5, 348, .91, .92, 'black', 'gloss'); block(301.5, 316, 323, 349);
  for (const [x, z] of [[308.5,323],[317,323],[312.7,332.5],[308.5,342],[317,342]]) cyl(x, z, .92, .935, .06, .06, 'grey', { occ: 0 });
  box(308, 318, 323, 347, 1.62, 1.7, 'steel'); box(315, 326, 323, 339, 1.7, 3, 'steel');
  box(242, 421.5, 264.6, 443, .03, 1.95, 'steel', 'gloss', { r: .015 }); box(242.4, 420.8, 264.2, 421.5, .75, 1.93, 'steel', 'gloss'); box(242.4, 420.8, 264.2, 421.5, .06, .73, 'steel', 'gloss'); box(244, 419.9, 245, 420.8, .9, 1.5, 'black'); block(230, 421, 265, 443);
  box(230, 421.5, 241.6, 443, 0, 2.3, 'white'); cyl(277, 435, .91, 1.13, .09, .07, 'steel', { occ: 1 }); cyl(295, 436, .91, 1.06, .05, .05, 'clay'); cyl(299, 436, .91, 1.02, .05, .05, 'stone'); box(238, 255, 246, 257, .91, 1.2, 'walnut', 'wood'); }
// storage: shelving is my addition, the drawing leaves the room empty
for (const y of [.12, .62, 1.12, 1.62, 2.1]) box(377.5, 300, 391.5, 400, y, y+.03, 'walnut', 'wood'); for (const z of [300, 349.5, 399]) box(377.5, z, 378.5, z+1, 0, 2.2, 'black'); for (const z of [300, 349.5, 399]) box(390.5, z, 391.5, z+1, 0, 2.2, 'black'); block(377, 300, 392, 401);
[[305,16,.15,.3,'sand'],[327,14,.15,.36,'clay'],[356,18,.15,.32,'sand'],[380,14,.15,.28,'navy'],[308,14,.65,.26,'navy'],[330,16,.65,.3,'sand'],[358,14,.65,.24,'white'],[376,16,.65,.34,'sand'],[306,18,1.15,.28,'white'],[332,12,1.15,.33,'clay'],[360,20,1.15,.26,'sand'],[310,16,1.65,.3,'sand'],[352,14,1.65,.28,'navy']].forEach(([z, w, y, h, c]) => box(379.5, z, 390, z+w, y, y+h, c, 'fabric', { r: .012 }));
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
// bathrooms
basin(362.5, 162.5, 383, 181, 'n', 17); toilet(400, 181, 'n'); shower(424, 125, 158, 452, [438, 172, 181]);
basin(236, 188, 257, 204, 's', 17); toilet(276, 188, 's'); shower(296, 208, 246.5, 323, [309, 199, 188]);

/* ---------- ceiling lights ---------- */
for (const [x, z, i, day] of [[290,610,1,.8],[345,610,1,.8],[95,618,.8,.25],[180,612,.8,.35],[95,690,.8,.25],[178,690,.8,.25],[237,612,.8,.6],[236,676,.8,.8],[283,668,.8,.8],
  [108,470,.8,.3],[165,470,.8,.35],[108,545,.8,.3],[165,545,.8,.4],[208,492,.8,.5],[208,556,.8,.5],[245,556,.8,.5],[262,464,.7,.5],[345,464,.8,.5],[352,545,.8,.5],[290,556,.8,.5],
  [205,212,.9,.7],[205,272,.9,.7],[205,335,.9,.7],[205,400,.9,.7],[268,292,.9,.45],[268,345,.9,.5],[268,400,.9,.55],[355,330,.7,.5],[355,400,.8,.7],
  [258,222,.8,.55],[309,220,.8,.4],[70,245,.7,.2],[135,245,.8,.3],[97,180,.6,.2],[70,345,.7,.2],[135,345,.8,.3],[93,410,.6,.2],
  [215,140,.8,.25],[270,142,.8,.3],[335,140,.8,.4],[222,75,.6,.2],[335,75,.7,.35],[392,92,1.7,.9],[52,528,.7,.05],[392,142,.8,.5],[438,150,.8,.45]]) {
  cyl(x, z, H-.006, H-.001, .062, .062, 'white', { occ: 0 }); cyl(x, z, H-.009, H-.005, .046, .046, 'ivory', { occ: 0, glow: 1 }); lights.push({ p: [X(x), H-.02, Z(z)], t: 'down', i: i, day, r: .05 });
}

/* ---------- light atlas: every baked face gets a rectangle ---------- */
const AT = 2048, T = .042; let AH = 0;
const dims = (p, f) => { const e = [0, 1, 2].map(i => p.b[i] - p.a[i]); return f < 2 ? [e[2], e[1]] : f < 4 ? [e[0], e[2]] : [e[0], e[1]]; };
{ const all = [];
  for (const p of items) { p.ch = [];
    const mask = p.faces || (63 & ~(p.kind === 'wall' && p.b[1] >= H ? 4 : 0) & ~(p.a[1] < .13 ? 8 : 0));
    for (let f = 0; f < 6; f++) if (mask >> f & 1) { const [u, v] = dims(p, f), t = p.m === 'tiles' || p.kind ? T : T * 1.15; all.push({ p, f, w: Math.max(2, Math.ceil(u / t) + 1), h: Math.max(2, Math.ceil(v / t) + 1) }); } }
  all.forEach((c, i) => c.i = i); all.sort((a, b) => b.h - a.h || b.w - a.w || a.i - b.i);
  let x = 1, y = 1, row = 0;
  for (const c of all) { if (x + c.w + 1 > AT) { x = 1; y += row + 1; row = 0; } c.p.ch[c.f] = [x, y, c.w, c.h]; x += c.w + 1; row = Math.max(row, c.h); }
  AH = Math.ceil((y + row + 1) / 64) * 64;
}
root.Plan = { S, X, Z, H, rooms, zoneAt, walls, doors, windows, openings, items, lights, solid, mirrors, glass, C, AT, AH, RANGE: [2.6, 1.2], sun: [-.80, .46, .38], px: x => x / S + CX, pz: z => z / S + CZ };
})(typeof window === 'undefined' ? module.exports : window);
