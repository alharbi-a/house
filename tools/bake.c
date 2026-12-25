// Light baker for the apartment viewer. Reads the scene that bake.js writes, works out how much light
// reaches every texel of the atlas, and writes six separate light layers as floats (see LAYERS in bake.js).
// cc -O3 -march=native -ffast-math -fopenmp bake.c -o bake -lm && ./bake scene.txt layers.bin [final rays]
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define NB 6 /* sun, sky, ground, downlights by day, downlights by night, table lamps */
#define EPS 1.5e-3f
#define PI 3.14159265f
enum { SUN, SKY, GROUND, DDAY, DEVE, LAMP };
typedef struct { float x, y, z; } V;
typedef struct { int type, occ, ch[6]; float a[3], b[3]; } Prim;
typedef struct { int prim, face, x, y, w, h, nseg; float *seg; int off; } Chart;
typedef struct { float lo[3], hi[3]; int l, r, first, n; } Node;
typedef struct { V p; float down /* 0 for a lamp, else how tightly it aims down */, day, eve, rad; } Light;
static Prim *P; static Chart *C; static Light *L; static Node *T; static int *ord, nP, nC, nL, nT, nTex;
static float *E, *G, *D; static uint8_t *ok; static V sun;

static float rnd(uint32_t *s) { *s ^= *s << 13; *s ^= *s >> 17; *s ^= *s << 5; return (*s >> 8) * (1.f / 16777216.f); }
static float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static V norm(V a) { float l = 1.f / sqrtf(dot(a, a)); return (V){a.x * l, a.y * l, a.z * l}; }

static int build(int f, int n) {
  int id = nT++; Node *t = &T[id]; for (int k = 0; k < 3; k++) { t->lo[k] = 1e9f; t->hi[k] = -1e9f; }
  for (int i = f; i < f + n; i++) for (int k = 0; k < 3; k++) { t->lo[k] = fminf(t->lo[k], P[ord[i]].a[k]); t->hi[k] = fmaxf(t->hi[k], P[ord[i]].b[k]); }
  t->first = f; t->n = n; if (n <= 3) return id;
  // surface-area split over every axis
  int bestk = -1, besti = 0; float best = 1e18f, *ra = malloc(sizeof(float) * n); int *tmp = malloc(sizeof(int) * n), *keep = malloc(sizeof(int) * n);
  for (int k = 0; k < 3; k++) {
    memcpy(tmp, ord + f, sizeof(int) * n);
    for (int i = 1; i < n; i++) { int q = tmp[i], j = i; float c = P[q].a[k] + P[q].b[k]; while (j > 0 && P[tmp[j-1]].a[k] + P[tmp[j-1]].b[k] > c) { tmp[j] = tmp[j-1]; j--; } tmp[j] = q; }
    float lo[3], hi[3];
    for (int side = 1; side >= 0; side--) {
      for (int q = 0; q < 3; q++) { lo[q] = 1e9f; hi[q] = -1e9f; }
      for (int j = 0; j < n - 1; j++) { int i = side ? n - 1 - j : j; Prim *p = &P[tmp[i]]; for (int q = 0; q < 3; q++) { lo[q] = fminf(lo[q], p->a[q]); hi[q] = fmaxf(hi[q], p->b[q]); }
        float x = hi[0]-lo[0], y = hi[1]-lo[1], z = hi[2]-lo[2], ar = x*y + y*z + z*x; if (side) ra[i] = ar * (j + 1); else { float c = ar * (j + 1) + ra[j + 1]; if (c < best) { best = c; bestk = k; besti = j + 1; } } }
    }
    if (bestk == k) memcpy(keep, tmp, sizeof(int) * n);
  }
  memcpy(ord + f, keep, sizeof(int) * n); free(ra); free(tmp); free(keep);
  int l = build(f, besti), r = build(f + besti, n - besti); T[id].l = l; T[id].r = r; T[id].n = 0; return id;
}
static int hitPrim(const Prim *p, const float *o, const float *d, const float *inv, float *t, float *N) {
  float t0 = -1e9f, t1 = 1e9f; int ax = 0;
  for (int k = 0; k < 3; k++) { float a = (p->a[k] - o[k]) * inv[k], b = (p->b[k] - o[k]) * inv[k]; if (a > b) { float q = a; a = b; b = q; } if (a > t0) { t0 = a; ax = k; } if (b < t1) t1 = b; }
  if (t0 >= t1 || t1 <= 0 || t0 >= *t) return 0;
  if (p->type == 0) { if (t0 <= 0) return 0; *t = t0; N[0] = N[1] = N[2] = 0; N[ax] = d[ax] > 0 ? -1 : 1; return 1; }
  float c[3], r[3], q[3], e[3]; for (int k = 0; k < 3; k++) { c[k] = (p->a[k] + p->b[k]) * .5f; r[k] = (p->b[k] - p->a[k]) * .5f; q[k] = (o[k] - c[k]) / r[k]; e[k] = d[k] / r[k]; }
  int ball = p->type == 2; float A = e[0]*e[0] + e[2]*e[2] + (ball ? e[1]*e[1] : 0), B = q[0]*e[0] + q[2]*e[2] + (ball ? q[1]*e[1] : 0), K = q[0]*q[0] + q[2]*q[2] + (ball ? q[1]*q[1] : 0) - 1, S = B*B - A*K;
  if (S < 0 || A < 1e-12f) { if (ball || K > 0 || A >= 1e-12f) return 0; }
  float s0 = A < 1e-12f ? -1e9f : (-B - sqrtf(S)) / A, s1 = A < 1e-12f ? 1e9f : (-B + sqrtf(S)) / A; int cap = 0;
  if (!ball) { float a = (p->a[1] - o[1]) * inv[1], b = (p->b[1] - o[1]) * inv[1]; if (a > b) { float w = a; a = b; b = w; } if (a > s0) { s0 = a; cap = 1; } if (b < s1) s1 = b; }
  if (s0 >= s1 || s0 <= 0 || s0 >= *t) return 0; *t = s0;
  if (cap) { N[0] = N[2] = 0; N[1] = d[1] > 0 ? -1 : 1; } else { float m[3] = {(q[0] + e[0]*s0) / r[0], ball ? (q[1] + e[1]*s0) / r[1] : 0, (q[2] + e[2]*s0) / r[2]}, l = 1 / sqrtf(m[0]*m[0] + m[1]*m[1] + m[2]*m[2]); for (int k = 0; k < 3; k++) N[k] = m[k] * l; }
  return 1;
}
static int trace(V ov, V dv, float *t, float *N, int any) {
  float o[3] = {ov.x, ov.y, ov.z}, d[3] = {dv.x, dv.y, dv.z}, inv[3]; for (int k = 0; k < 3; k++) { if (fabsf(d[k]) < 1e-7f) d[k] = 1e-7f; inv[k] = 1 / d[k]; }
  int st[64], sp = 0, hit = -1; st[sp++] = 0;
  while (sp) { Node *n = &T[st[--sp]]; float t0 = 0, t1 = *t;
    for (int k = 0; k < 3; k++) { float a = (n->lo[k] - o[k]) * inv[k], b = (n->hi[k] - o[k]) * inv[k]; t0 = fmaxf(t0, fminf(a, b)); t1 = fminf(t1, fmaxf(a, b)); }
    if (t0 > t1) continue;
    if (n->n) { for (int i = n->first; i < n->first + n->n; i++) if (hitPrim(&P[ord[i]], o, d, inv, t, N)) { hit = ord[i]; if (any) return hit; } }
    else { int nl = n->l, nr = n->r; float a = 0, b = 0; for (int k = 0; k < 3; k++) { a += (T[nl].lo[k] + T[nl].hi[k]) * d[k]; b += (T[nr].lo[k] + T[nr].hi[k]) * d[k]; } if (a < b) { st[sp++] = nr; st[sp++] = nl; } else { st[sp++] = nl; st[sp++] = nr; } } }
  return hit;
}
static int inside(V p) { float q[3] = {p.x, p.y, p.z}; int st[64], sp = 0; st[sp++] = 0;
  while (sp) { Node *n = &T[st[--sp]]; int in = 1; for (int k = 0; k < 3; k++) in &= q[k] > n->lo[k] && q[k] < n->hi[k]; if (!in) continue;
    if (!n->n) { st[sp++] = n->l; st[sp++] = n->r; continue; }
    for (int i = n->first; i < n->first + n->n; i++) { Prim *b = &P[ord[i]]; if (b->type) continue; int s = 1; for (int k = 0; k < 3; k++) s &= q[k] > b->a[k] && q[k] < b->b[k]; if (s) return 1; } }
  return 0; }

// a point on the real surface for chart position u,v (0..1), just off the face, and its normal
static void surf(const Chart *c, float u, float v, V *pos, V *nrm) {
  Prim *p = &P[c->prim]; int f = c->face, ax = f >> 1, ua = ax == 0 ? 2 : 0, va = ax == 1 ? 2 : 1; float s = f & 1 ? -1 : 1, q[3], n[3] = {0, 0, 0};
  float lu = p->b[ua] - p->a[ua], lv = p->b[va] - p->a[va], iu = fminf(.004f / lu, .3f), iv = fminf(.004f / lv, .3f); u = fminf(1 - iu, fmaxf(iu, u)); v = fminf(1 - iv, fmaxf(iv, v));
  q[ua] = p->a[ua] + u * lu; q[va] = p->a[va] + v * lv; q[ax] = s > 0 ? p->b[ax] : p->a[ax]; n[ax] = s;
  if (p->type) { float m[3], r[3]; for (int k = 0; k < 3; k++) { r[k] = (p->b[k] - p->a[k]) * .5f; m[k] = (q[k] - p->a[k]) / r[k] - 1; }
    int ball = p->type == 2;
    if (ball || ax != 1) { float a = m[ua], b = ball ? m[va] : 0, l = sqrtf(a*a + b*b); if (l > .995f) { a *= .995f / l; b *= .995f / l; } m[ua] = a; if (ball) m[va] = b; m[ax] = s * sqrtf(1 - a*a - b*b); for (int k = 0; k < 3; k++) n[k] = (k == 1 && !ball) ? 0 : m[k] / r[k]; }
    else { float l = sqrtf(m[0]*m[0] + m[2]*m[2]); if (l > .98f) { m[0] *= .98f / l; m[2] *= .98f / l; } }
    for (int k = 0; k < 3; k++) q[k] = p->a[k] + (m[k] + 1) * r[k]; }
  *nrm = norm((V){n[0], n[1], n[2]}); *pos = (V){q[0] + nrm->x * EPS, q[1] + nrm->y * EPS, q[2] + nrm->z * EPS};
}
// a random point within texel x,y. Next to a wall or other solid the point can land inside it and see through to
// the outside, so those texels (edge) fall back to their centre
static void sample(const Chart *c, float x, float y, float spread, int edge, V *p, V *n, uint32_t *s) {
  float du = 1.f / (c->w - 1), dv = 1.f / (c->h - 1); surf(c, (x + (rnd(s) - .5f) * spread) * du, (y + (rnd(s) - .5f) * spread) * dv, p, n);
  if (edge && inside(*p)) surf(c, x * du, y * dv, p, n);
}
static V cosine(V n, float a, float b) { float r = sqrtf(a), ph = 2 * PI * b, x = r * cosf(ph), y = r * sinf(ph), z = sqrtf(1 - a); V t = fabsf(n.y) < .9f ? norm((V){n.z, 0, -n.x}) : (V){1, 0, 0}, s = {n.y*t.z - n.z*t.y, n.z*t.x - n.x*t.z, n.x*t.y - n.y*t.x}; if (fabsf(n.y) >= .9f) { t = norm((V){n.y, -n.x, 0}); s = (V){n.y*t.z - n.z*t.y, n.z*t.x - n.x*t.z, n.x*t.y - n.y*t.x}; } return (V){t.x*x + s.x*y + n.x*z, t.y*x + s.y*y + n.y*z, t.z*x + s.z*y + n.z*z}; }

// light leaving the surface a ray hit: atlas value there times the surface colour
static void leave(int prim, V h, const float *N, float w, float *out, uint32_t *s) {
  Prim *p = &P[prim]; float q[3] = {h.x, h.y, h.z}; int ax = 0; float r = rnd(s), acc = 0; for (int k = 0; k < 3; k++) { acc += N[k] * N[k]; if (r <= acc) { ax = k; break; } }
  int ci = p->ch[ax * 2 + (N[ax] < 0)]; if (ci < 0) return; Chart *c = &C[ci]; int ua = ax == 0 ? 2 : 0, va = ax == 1 ? 2 : 1;
  float u = fminf(1, fmaxf(0, (q[ua] - p->a[ua]) / (p->b[ua] - p->a[ua]))), v = fminf(1, fmaxf(0, (q[va] - p->a[va]) / (p->b[va] - p->a[va])));
  int x = (int)(u * (c->w - 1) + .5f), y = (int)(v * (c->h - 1) + .5f), g = 0; while (g < c->nseg - 1 && u > c->seg[g * 4]) g++; float *al = c->seg + g * 4 + 1, *e = E + (size_t)(c->off + y * c->w + x) * NB * 3;
  for (int b = 0; b < NB; b++) for (int k = 0; k < 3; k++) out[b*3+k] += e[b*3+k] * al[k] * w;
}
static void direct(Chart *c, int x, int y, int edge, float *o, uint32_t *s) {
  enum { NS = 48, NL_ = 10 }; V p, n; float acc = 0, N[3];
  for (int i = 0; i < NS; i++) { sample(c, x, y, 1, edge, &p, &n, s); V d = norm((V){sun.x + (rnd(s) - .5f) * .02f, sun.y + (rnd(s) - .5f) * .02f, sun.z + (rnd(s) - .5f) * .02f}); float k = dot(d, n), t = 1e9f; if (k <= 0) continue; if (trace(p, d, &t, N, 1) < 0) acc += k; }
  for (int k = 0; k < 3; k++) o[SUN*3+k] = acc / NS;
  for (int i = 0; i < nL; i++) { Light *l = &L[i]; float sum = 0;
    for (int j = 0; j < NL_; j++) { sample(c, x, y, 1, edge, &p, &n, s); float a = 2 * PI * rnd(s), r = l->rad * sqrtf(rnd(s)); V q = {l->p.x + r * cosf(a), l->p.y + (l->down ? 0 : (rnd(s) - .5f) * .1f), l->p.z + r * sinf(a)}, d = {q.x - p.x, q.y - p.y, q.z - p.z}; float d2 = dot(d, d), dl = sqrtf(d2); d = (V){d.x / dl, d.y / dl, d.z / dl};
      float k = dot(d, n), em = l->down ? fmaxf(0, d.y) : 1; if (k <= 0 || em <= 0 || k * em / d2 < 2e-4f) { if (j == 1 && sum == 0) break; continue; } float t = dl - .004f; if (trace(p, d, &t, N, 1) < 0) sum += k * powf(em, l->down ? l->down : 1) / fmaxf(d2, .01f); }
    sum /= NL_; for (int k = 0; k < 3; k++) { if (l->down) { o[DDAY*3+k] += sum * l->day; o[DEVE*3+k] += sum * l->eve; } else o[LAMP*3+k] += sum * l->eve; } }
}
static void gather(int rays, int seed) {
  int m = (int)sqrtf(rays);
  #pragma omp parallel for schedule(dynamic, 4)
  for (int ci = 0; ci < nC; ci++) { Chart *c = &C[ci];
    for (int y = 0; y < c->h; y++) for (int x = 0; x < c->w; x++) { int id = c->off + y * c->w + x; float *g = G + (size_t)id * NB * 3, o[NB * 3] = {0}; if (!ok[id]) continue; uint32_t s = (id * 2654435761u) ^ (seed * 7919u + 13u); if (!s) s = 1; rnd(&s); rnd(&s);
      for (int i = 0; i < m; i++) for (int j = 0; j < m; j++) { V p, n; sample(c, x, y, .9f, ok[id] == 2, &p, &n, &s); V d = cosine(n, (i + rnd(&s)) / m, (j + rnd(&s)) / m); float t = 1e9f, N[3]; int h = trace(p, d, &t, N, 0);
          if (h < 0) { int b = d.y > 0 ? SKY : GROUND; for (int k = 0; k < 3; k++) o[b*3+k] += 1; } else leave(h, (V){p.x + d.x*t, p.y + d.y*t, p.z + d.z*t}, N, 1, o, &s); }
      for (int k = 0; k < NB * 3; k++) g[k] = o[k] / (m * m); } }
}
// smooth only the gathered part, inside one chart, and stop at changes in brightness
static void smooth(int rad) {
  float *S = malloc(sizeof(float) * nTex * NB * 3); memcpy(S, G, sizeof(float) * nTex * NB * 3);
  #pragma omp parallel for schedule(dynamic, 8)
  for (int ci = 0; ci < nC; ci++) { Chart *c = &C[ci]; for (int y = 0; y < c->h; y++) for (int x = 0; x < c->w; x++) { int id = c->off + y * c->w + x; if (!ok[id]) continue; for (int b = 0; b < NB; b++) { float w = 0, o[3] = {0}, *m = S + ((size_t)id * NB + b) * 3, lm = m[0] + m[1] + m[2] + 1e-5f;
      for (int j = -rad; j <= rad; j++) for (int i = -rad; i <= rad; i++) { int X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= c->w || Y >= c->h) continue; int q = c->off + Y * c->w + X; if (!ok[q]) continue; float *e = S + ((size_t)q * NB + b) * 3, r = (e[0] + e[1] + e[2] - lm) / (lm * .3f), k = expf(-(i*i + j*j) / (rad * rad * .7f) - r * r); w += k; for (int z = 0; z < 3; z++) o[z] += e[z] * k; }
      for (int z = 0; z < 3; z++) G[((size_t)id * NB + b) * 3 + z] = o[z] / w; } } }
  free(S);
}
int main(int argc, char **argv) {
  FILE *f = fopen(argv[1], "r"); int fin = argc > 3 ? atoi(argv[3]) : 2025; if (!f || fscanf(f, "%d %d %d %f %f %f", &nP, &nC, &nL, &sun.x, &sun.y, &sun.z) != 6) return 1; sun = norm(sun);
  P = calloc(nP, sizeof *P); C = calloc(nC, sizeof *C); L = calloc(nL, sizeof *L); T = calloc(nP * 2 + 2, sizeof *T); ord = malloc(sizeof(int) * nP); int no = 0, bad = 0;
  for (int i = 0; i < nP; i++) { Prim *p = &P[i]; bad |= fscanf(f, "%d %d %f %f %f %f %f %f", &p->type, &p->occ, p->a, p->a+1, p->a+2, p->b, p->b+1, p->b+2) != 8; for (int k = 0; k < 6; k++) p->ch[k] = -1; if (p->occ) ord[no++] = i; }
  for (int i = 0; i < nC; i++) { Chart *c = &C[i]; bad |= fscanf(f, "%d %d %d %d %d %d %d", &c->prim, &c->face, &c->x, &c->y, &c->w, &c->h, &c->nseg) != 7; c->seg = malloc(sizeof(float) * 4 * c->nseg); for (int k = 0; k < c->nseg * 4; k++) bad |= fscanf(f, "%f", c->seg + k) != 1; P[c->prim].ch[c->face] = i; c->off = nTex; nTex += c->w * c->h; }
  for (int i = 0; i < nL; i++) { Light *l = &L[i]; bad |= fscanf(f, "%f %f %f %f %f %f %f", &l->p.x, &l->p.y, &l->p.z, &l->down, &l->day, &l->eve, &l->rad) != 7; } fclose(f); if (bad) { fprintf(stderr, "bad scene file\n"); return 1; }
  build(0, no); size_t sz = sizeof(float) * nTex * NB * 3; E = calloc(1, sz); G = calloc(1, sz); D = calloc(1, sz); ok = calloc(1, nTex);
  #pragma omp parallel for schedule(dynamic, 4)
  for (int ci = 0; ci < nC; ci++) { Chart *c = &C[ci]; for (int y = 0; y < c->h; y++) for (int x = 0; x < c->w; x++) { int id = c->off + y * c->w + x; V p, n; surf(c, x / (c->w - 1.f), y / (c->h - 1.f), &p, &n); ok[id] = !inside(p); for (int k = 0; ok[id] == 1 && k < 9; k++) { V q, m; surf(c, (x + (k % 3 - 1) * .5f) / (c->w - 1.f), (y + (k / 3 - 1) * .5f) / (c->h - 1.f), &q, &m); if (inside(q)) ok[id] = 2; } uint32_t s = id * 747796405u + 1u; if (!s) s = 1; rnd(&s); if (ok[id]) direct(c, x, y, ok[id] == 2, D + (size_t)id * NB * 3, &s); } }
  fprintf(stderr, "direct done, %d texels\n", nTex); memcpy(E, D, sz);
  for (int k = 0; k < 5; k++) { gather(k < 4 ? 196 : fin, k); if (k < 4) smooth(2); else smooth(1); for (size_t i = 0; i < (size_t)nTex * NB * 3; i++) E[i] = D[i] + G[i]; fprintf(stderr, "bounce %d done\n", k + 1); }
  // covered texels borrow from their nearest open neighbour, so nothing dark bleeds out from under furniture
  for (int ci = 0; ci < nC; ci++) { Chart *c = &C[ci]; for (int pass = 0; pass < c->w + c->h; pass++) { int ch = 0; uint8_t *was = malloc(c->w * c->h); memcpy(was, ok + c->off, c->w * c->h);
      for (int y = 0; y < c->h; y++) for (int x = 0; x < c->w; x++) { if (was[y * c->w + x]) continue; float o[NB * 3] = {0}; int n = 0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { int X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= c->w || Y >= c->h || !was[Y * c->w + X]) continue; float *e = E + (size_t)(c->off + Y * c->w + X) * NB * 3; for (int k = 0; k < NB * 3; k++) o[k] += e[k]; n++; } if (n) { float *e = E + (size_t)(c->off + y * c->w + x) * NB * 3; for (int k = 0; k < NB * 3; k++) e[k] = o[k] / n; ok[c->off + y * c->w + x] = 1; ch = 1; } } free(was); if (!ch) break; } }
  f = fopen(argv[2], "wb"); fwrite(E, 1, sz, f); fclose(f); return 0;
}
