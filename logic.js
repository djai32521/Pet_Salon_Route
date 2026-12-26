/* logic.js — 동네 만들기, 길 시뮬레이션, 가장 빠른 길 탐색, 영업일 10일과 무한 영업
 * 시간은 분 단위(9:00 = 540). 길 한 칸은 5분, 비 온 뒤 물웅덩이 길은 10분. */
export const START = 540, STEP = 5;
// dur 미용 시간(분), w 쓰는 물, big 큰 개, shy 큰 개 바로 다음에는 타지 않음
export const PETS = {
  mochi: { dur: 10, w: 1 }, latte: { dur: 10, w: 1 }, toast: { dur: 10, w: 1 }, grandpa: { dur: 10, w: 1 },
  bori: { dur: 20, w: 2, big: 1 }, gomi: { dur: 20, w: 2, big: 1 }, bolt: { dur: 20, w: 2, big: 1 },
  cheese: { dur: 10, w: 1 }, shade: { dur: 10, w: 1, shy: 1 }, cotton: { dur: 10, w: 1, shy: 1 },
  carrot: { dur: 10, w: 1 }, chestnut: { dur: 10, w: 1 }, potato: { dur: 10, w: 1 }, quack: { dur: 10, w: 1 }, fluff: { dur: 20, w: 2 },
};
export const rng = (s) => { s = (s * 2654435761) >>> 0 || 1; return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const ek = (a, b) => (a < b ? a + "-" + b : b + "-" + a);
export const hm = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;

/* ---------- 길 ---------- */
export const newEnv = () => ({ closed: new Set(), rain: false, slot: {} });
const can = (L, env, a, b) => { const k = ek(a, b); return L.edges.has(k) && !env.closed.has(k) && (!L.one[k] || L.one[k] === a + ">" + b); };
export const nexts = (L, env, n) => { const o = [], c = n % L.W, r = (n / L.W) | 0; if (c < L.W - 1) o.push(n + 1); if (c) o.push(n - 1); if (r < L.H - 1) o.push(n + L.W); if (r) o.push(n - L.W); return o.filter((m) => can(L, env, n, m)); };
export const cost = (L, env, a, b) => (env.rain && L.low.has(ek(a, b)) ? 10 : STEP);
export const slot = (L, env, i) => env.slot[i] || L.cust[i];
/** 두 지점 사이의 가장 빠른 길. avoid에 든 지점은 되도록 지나지 않는다 */
export function shortest(L, env, a, b, avoid) {
  const D = new Map([[a, 0]]), P = new Map(), open = new Set([a]);
  while (open.size) { let n = -1, d = 1e9; for (const x of open) if (D.get(x) < d) { d = D.get(x); n = x; } open.delete(n); if (n === b) break; for (const m of nexts(L, env, n)) { const e = d + cost(L, env, n, m) + (avoid && m !== b && avoid.has(m) ? 200 : 0); if (e < (D.get(m) ?? 1e9)) { D.set(m, e); P.set(m, n); open.add(m); } } }
  if (!P.has(b)) return a === b ? [] : null; const o = []; for (let n = b; n !== a; n = P.get(n)) o.unshift(n); return o;
}

/* ---------- 도착했을 때의 규칙: 시뮬레이션과 탐색이 같은 함수를 쓴다 ---------- */
function arrive(L, env, v, n, isDone) {
  const i = L.at[n];
  if (i != null && !isDone(i)) {
    const p = PETS[L.cust[i].pet], s = slot(L, env, i);
    if (v.w < p.w) return { no: "water", i }; if (p.shy && v.big) return { no: "shy", i };
    const st = Math.max(v.t, s.open || 0); return { i, arr: v.t, st, end: st + p.dur, late: s.due != null && v.t > s.due, w: v.w - (L.tank ? p.w : 0), big: p.big ? 1 : 0 };
  }
  if (L.tank && v.w < L.tank && L.water.includes(n)) return { fill: 1, end: v.t + 5 };
  return null;
}
export const newVans = (L) => L.starts.map((n) => ({ n, t: START, w: L.tank || 99, big: 0 }));

/** 계획(plans[차] = 지나갈 지점들)을 끝까지 돌려 본다. segs는 화면 재생에 그대로 쓴다 */
export function simulate(L, env, vans, plans, done0 = {}, snack0 = false) {
  const V = vans.map((v, k) => ({ ...v, k, p: plans[k] || [], j: 0 })), done = { ...done0 }, segs = V.map(() => []), refuse = {}; let snack = snack0, bad = null;
  const touch = (v, first) => {
    const e = first ? null : arrive(L, env, v, v.n, (i) => done[i]); if (!first && v.n === L.snack && !snack) { snack = true; segs[v.k].push({ k: "snack", n: v.n, t0: v.t, t1: v.t }); }
    if (!e) return; if (e.no) { refuse[e.i] = e.no; segs[v.k].push({ k: "no", why: e.no, i: e.i, n: v.n, t0: v.t, t1: v.t }); return; }
    if (e.fill) { segs[v.k].push({ k: "fill", n: v.n, t0: v.t, t1: e.end }); v.t = e.end; v.w = L.tank; return; }
    if (e.st > e.arr) segs[v.k].push({ k: "wait", i: e.i, n: v.n, t0: e.arr, t1: e.st }); segs[v.k].push({ k: "wash", i: e.i, n: v.n, t0: e.st, t1: e.end, late: e.late, w: e.w });
    done[e.i] = { arr: e.arr, end: e.end, late: e.late, van: v.k }; delete refuse[e.i]; v.t = e.end; v.w = e.w; v.big = e.big;
  };
  for (;;) { // 다음 지점에 가장 먼저 닿는 차부터 처리
    let q = null, qt = 1e9; for (const v of V) if (v.j < v.p.length) { const m = v.p[v.j]; if (!can(L, env, v.n, m)) { bad = { van: v.k, j: v.j }; v.p = v.p.slice(0, v.j); continue; } const t = v.t + cost(L, env, v.n, m); if (t < qt) { qt = t; q = v; } }
    if (!q) break; const m = q.p[q.j++]; segs[q.k].push({ k: "go", a: q.n, b: m, t0: q.t, t1: qt }); q.n = m; q.t = qt; touch(q);
  }
  for (const i in refuse) if (done[i]) delete refuse[i];
  const left = L.cust.map((_, i) => i).filter((i) => !done[i]), end = Math.max(START, ...Object.values(done).map((d) => d.end));
  return { segs, done, refuse, left, end, snack, bad, late: Object.values(done).filter((d) => d.late).length, vans: V.map(({ n, t, w, big }) => ({ n, t, w, big })) };
}

/* ---------- 완전 탐색: (자리, 들른 손님, 물, 직전이 큰 개, 간식) 상태를 이른 시각부터 넓혀 간다 ----------
 * 늦게 도착해서 이로운 경우가 없으므로 상태마다 가장 이른 시각만 남겨도 답이 바뀌지 않는다. */
export function explore(L, env, van, doneMask = 0, { strict = true, snack = false } = {}) {
  const N = L.W * L.H, C = L.cust.length, full = (1 << C) - 1, T = L.tank || 0, tw = T + 1, SN = snack ? 2 : 1, id = (m, s, w, b, n) => (((m * SN + s) * tw + w) * 2 + b) * N + n;
  const size = (full + 1) * SN * tw * 2 * N, D = new Int32Array(size).fill(1e9), P = new Int32Array(size).fill(-1), Q = [], push = (x, t) => (Q[t / STEP] ||= []).push(x);
  const best = new Map(), s0 = id(doneMask, 0, T ? van.w : 0, van.big, van.n), v = { t: 0, w: 0, big: 0 }; D[s0] = van.t; push(s0, van.t);
  const nb = Array.from({ length: N }, (_, n) => nexts(L, env, n));
  for (let q = van.t / STEP; q < Q.length; q++) for (const x of Q[q] || []) {
    const t = q * STEP; if (D[x] !== t) continue; let y = x; const n = y % N; y = (y / N) | 0; const b = y & 1; y >>= 1; const w = y % tw; y = (y / tw) | 0; const s = SN === 2 ? y & 1 : 0, m = SN === 2 ? y >> 1 : y;
    const bk = m * 2 + s; if (!best.has(bk)) best.set(bk, { t, x }); if (m === full && (!snack || s)) continue;
    for (const o of nb[n]) { v.t = t + cost(L, env, n, o); v.w = T ? w : 99; v.big = b; let nm = m, nw = w, nb2 = b, nt = v.t; const s2 = snack && (s || o === L.snack) ? 1 : 0, e = arrive(L, env, v, o, (i) => m & (1 << i)); if (e && !e.no) { nt = e.end; if (e.fill) nw = T; else { if (strict && e.late) continue; nm |= 1 << e.i; nw = T ? e.w : 0; nb2 = e.big; } } if (nt > 1500) continue; const z = id(nm, s2, nw, nb2, o); if (nt < D[z]) { D[z] = nt; P[z] = x; push(z, nt); } }
  }
  const path = (x) => { const o = []; while (P[x] >= 0) { o.unshift(x % N); x = P[x]; } return o; };
  return { best, path, full };
}
/** 남은 손님을 모두 제시간에 도는 가장 빠른 길. 차가 한 대면 완전 탐색이고, 두 대면 손님을 나눈 뒤 각각 탐색한 참고 경로다 */
export function solve(L, env, vans, done = {}, o = {}) {
  let dm = 0; for (const i in done) dm |= 1 << i; const R = vans.map((v) => explore(L, env, v, dm, o)), full = R[0].full, S = o.snack ? [0, 1] : [0];
  if (vans.length === 1) { const b = R[0].best.get(full * 2 + (o.snack ? 1 : 0)); return b ? { end: b.t, plans: [R[0].path(b.x)] } : null; }
  let r = null; const rest = full & ~dm; for (let s = rest; ; s = (s - 1) & rest) { for (const a of S) for (const b of S) { if (o.snack && !a && !b) continue; const x = R[0].best.get((dm | s) * 2 + a), y = R[1].best.get((dm | (rest & ~s)) * 2 + b); if (x && y) { const e = Math.max(s || a ? x.t : 0, (rest & ~s) || b ? y.t : 0), sum = x.t + y.t; if (!r || e < r.end || (e === r.end && sum < r.sum)) r = { end: e, sum, plans: [R[0].path(x.x), R[1].path(y.x)] }; } } if (!s) break; }
  return r;
}
/** 들를 곳의 순서(손님 번호 또는 "W0" 급수소) → 실제로 지나갈 길 */
export function routeFor(L, env, van, order, done = {}) {
  const left = new Set(L.cust.map((c, i) => (done[i] ? null : c.n)).filter((x) => x != null)); let n = van.n; const o = [];
  for (const k of order) { const to = typeof k === "string" ? L.water[+k.slice(1)] : L.cust[k]?.n; if (to == null) continue; left.delete(to); const p = shortest(L, env, n, to, left); if (!p) continue; o.push(...p); n = to; } return o;
}
/** 가까운 집부터 도는 단순한 배차(데모의 예시 답과 난이도 확인에 쓴다) */
export function nearest(L, env = newEnv()) {
  const V = newVans(L).map((v) => ({ ...v, o: [] })), todo = new Set(L.cust.map((_, i) => i)); let fills = 0;
  while (todo.size) { const v = V.reduce((a, b) => (b.t < a.t ? b : a)); let bi = null, bd = 1e9; for (const i of todo) { const p = PETS[L.cust[i].pet]; if (p.shy && v.big && todo.size > 1) continue; const s = shortest(L, env, v.n, L.cust[i].n); if (s && s.length < bd) { bd = s.length; bi = i; } } if (bi == null) bi = [...todo][0]; const p = PETS[L.cust[bi].pet];
    if (L.tank && v.w < p.w) { const wi = L.water.map((x, i) => [shortest(L, env, v.n, x).length, i]).sort((a, b) => a[0] - b[0])[0]; v.o.push("W" + wi[1]); v.n = L.water[wi[1]]; v.t += wi[0] * 5 + 5; v.w = L.tank; if (++fills > 20) break; continue; }
    v.o.push(bi); v.t += bd * 5 + p.dur; v.w -= L.tank ? p.w : 0; v.big = p.big ? 1 : 0; v.n = L.cust[bi].n; todo.delete(bi); }
  return V.map((v) => v.o);
}

/* ---------- 동네 만들기 ---------- */
const reach = (L, a, rev) => { const S = new Set([a]), q = [a], env = newEnv(); while (q.length) { const n = q.pop(); for (let m = 0; m < L.W * L.H; m++) if (!S.has(m) && (rev ? nexts(L, env, m).includes(n) : nexts(L, env, n).includes(m))) { S.add(m); q.push(m); } } return S.size; };
export function makeTown(sp, seed) {
  const R = rng(seed), W = sp.W, H = sp.H, N = W * H, L = { W, H, seed, edges: new Set(), one: {}, low: new Set(), water: [], cust: [], at: {}, tank: sp.tank || 0, river: -1, ev: sp.ev || null, evN: sp.evN || 1 };
  for (let n = 0; n < N; n++) { if (n % W < W - 1) L.edges.add(ek(n, n + 1)); if (n + W < N) L.edges.add(ek(n, n + W)); }
  const sh = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, env = newEnv(), deg = (n) => nexts(L, env, n).length;
  if (sp.river) { L.river = 2 + ((R() * (W - 4)) | 0); const rows = sh([...Array(H).keys()]); rows.slice(2).forEach((r) => L.edges.delete(ek(r * W + L.river, r * W + L.river + 1))); }
  let cut = Math.round(L.edges.size * (sp.cut ?? 0.2)); for (const e of sh([...L.edges])) { if (!cut) break; const [a, b] = e.split("-").map(Number); if (L.river >= 0 && b === a + 1 && a % W === L.river) continue; if (deg(a) < 3 || deg(b) < 3) continue; L.edges.delete(e); if (reach(L, 0) < N) L.edges.add(e); else cut--; }
  let one = sp.one || 0; for (const e of sh([...L.edges])) { if (!one) break; const [a, b] = e.split("-").map(Number), run = [e], d = b - a; let x = b; while (L.edges.has(ek(x, x + d)) && run.length < 3 && (d > 1 || (x % W) < W - 1)) { run.push(ek(x, x + d)); x += d; } if (run.length < 2 || run.some((k) => L.one[k])) continue; const f = R() < 0.5; run.forEach((k) => { const [p, q] = k.split("-"); L.one[k] = f ? p + ">" + q : q + ">" + p; }); if (reach(L, 0) < N || reach(L, 0, true) < N) run.forEach((k) => delete L.one[k]); else one--; }
  const free = sh([...Array(N).keys()]), far = (n, A, d) => A.every((m) => Math.abs((n % W) - (m % W)) + Math.abs(((n / W) | 0) - ((m / W) | 0)) >= d), used = [], take = (d, f = () => true) => { for (const dd of [d, d - 1, 1]) { const i = free.findIndex((n) => far(n, used, dd) && f(n)); if (i >= 0) { const n = free.splice(i, 1)[0]; used.push(n); return n; } } return free.pop(); };
  L.starts = [take(2, (n) => n % W === 0 || n >= N - W)]; if (sp.vans === 2) L.starts.push(take(4, (n) => n % W === W - 1 || n < W));
  sp.pets.forEach((p, i) => { const n = take(2); L.cust.push({ pet: p, n, open: 0, due: null }); L.at[n] = i; });
  for (let i = 0; i < (sp.water || 0); i++) L.water.push(take(2)); L.snack = take(2);
  if (sp.low) sh([...L.edges]).slice(0, sp.low).forEach((e) => L.low.add(e));
  // 예약 시간: 임의의 방문 순서로 한 번 돌아 보고, 그 도착 시각에 맞춰 정한다(그 순서로는 반드시 제시간)
  if (sp.win) { const ids = sh(L.cust.map((_, i) => i)), V = newVans(L), pl = V.map(() => []); ids.forEach((i, k) => pl[k % V.length].push(i)); const s = simulate(L, env, V, V.map((v, k) => routeFor(L, env, v, pl[k]))); if (s.left.length) return null; const by = sh(ids.filter((i) => s.done[i])).slice(0, sp.win); by.forEach((i, k) => { const a = s.done[i].arr, c = L.cust[i]; if (a <= START + 10) return; if (k % 3 === 2) { c.open = a - (a % 10); c.due = c.open + 30; } else c.due = Math.ceil((a + 1) / 10) * 10; }); }
  return L;
}
/** 만들고 → 풀리는지 확인하고 → 목표 시각을 정한다. 풀리지 않는 동네는 버린다(null) */
export function buildLevel(sp, seed) {
  const L = makeTown(sp, seed); if (!L) return null; const env = newEnv(), b = solve(L, env, newVans(L)); if (!b) return null; const s = solve(L, env, newVans(L), {}, { snack: true }); if (!s) return null;
  L.best = b; L.withSnack = s.end; L.goal = b.end + (sp.slack ?? 5); const g = nearest(L), q = simulate(L, env, newVans(L), newVans(L).map((v, k) => routeFor(L, env, v, g[k]))); L.naive = { end: q.end, late: q.late, left: q.left.length }; return L;
}

/* ---------- 돌발 상황: 지금 내 길에 맞춰 고르되, 남은 손님을 모두 제시간에 돌 수 있는지 확인하고 낸다 ---------- */
export function makeEvent(L, env, vans, plans, done, type) {
  const now = simulate(L, env, vans, plans, done), strict0 = solve(L, env, vans, done), test = (e) => { const s = solve(L, e, vans, done); return s || (strict0 ? null : solve(L, e, vans, done, { strict: false })); };
  if (type === "rain") { const e = { ...env, rain: true }, b = test(e); return b ? { type, env: e, best: b } : null; }
  if (type === "work") { const c = []; vans.forEach((v, k) => { let a = v.n; plans[k].forEach((b, j) => { if (j > 0) c.push(ek(a, b)); a = b; }); }); let r = null; for (const k of new Set(c)) { const e = { ...env, closed: new Set([...env.closed, k]) }, b = test(e); if (!b) continue; const s = simulate(L, e, vans, plans, done), hurt = s.left.length * 100 + b.end - now.end + (s.bad ? 50 : 0) - (b.end > now.end + 30 ? 500 : 0); if (!r || hurt > r.hurt) r = { type, edge: k, env: e, best: b, hurt }; } return r; }
  if (type === "sleep") { let r = null; for (const i of L.cust.keys()) { const d = now.done[i]; if (done[i] || !d) continue; for (const add of [30, 20]) { const open = Math.ceil((d.arr + add) / 10) * 10, e = { ...env, slot: { ...env.slot, [i]: { open, due: open + 30 } } }, b = test(e); if (!b) continue; const s = simulate(L, e, vans, plans, done), hurt = s.end - b.end + (now.left.length - s.left.length) * -50 + s.late * 20; if (!r || hurt > r.hurt) r = { type, i, open, env: e, best: b, hurt }; } } return r; }
  return null;
}

/* ---------- 채점 ---------- */
export function grade(L, res, goal, plan0) { const n = L.cust.length, ok = n - res.late - res.left.length, stars = res.left.length ? 0 : 1 + (res.late ? 0 : 1) + (!res.late && res.end <= goal ? 1 : 0); return { stars, ok, score: ok * 100 + res.late * 30 + (res.left.length ? 0 : Math.max(0, goal - res.end) * 4 + (res.end <= goal ? 100 : 0)) + (res.snack ? 50 : 0) }; }

/* ---------- 영업일 10일 ---------- */
export const DAYS = [
  { W: 5, H: 4, cut: 0.12, pets: ["mochi", "toast", "bori"], slack: 10, seed: 4 },
  { W: 6, H: 4, cut: 0.18, pets: ["latte", "carrot", "mochi", "bori"], win: 2, slack: 10, seed: 214 },
  { W: 7, H: 5, cut: 0.15, river: 1, one: 3, pets: ["toast", "cheese", "gomi", "grandpa", "quack"], win: 2, slack: 5, seed: 371 },
  { W: 7, H: 5, cut: 0.2, river: 1, pets: ["latte", "potato", "bolt", "carrot", "cheese"], win: 2, ev: "work", evN: 1, slack: 5, seed: 158 },
  { W: 7, H: 5, cut: 0.2, tank: 3, water: 2, pets: ["bori", "chestnut", "fluff", "mochi", "gomi"], win: 2, slack: 5, seed: 343 },
  { W: 7, H: 5, cut: 0.2, one: 2, pets: ["shade", "bori", "cotton", "bolt", "toast"], win: 2, slack: 5, seed: 279 },
  { W: 7, H: 5, cut: 0.22, river: 1, pets: ["grandpa", "quack", "potato", "gomi", "shade", "latte"], win: 3, ev: "sleep", evN: 1, slack: 5, seed: 262 },
  { W: 7, H: 5, cut: 0.2, low: 11, pets: ["chestnut", "fluff", "cheese", "bolt", "carrot", "cotton"], win: 3, ev: "rain", evN: 1, slack: 5, seed: 254 },
  { W: 7, H: 5, cut: 0.2, river: 1, vans: 2, pets: ["mochi", "bori", "quack", "shade", "toast", "fluff", "potato"], win: 4, slack: 5, seed: 16 },
  { W: 7, H: 5, cut: 0.2, river: 1, one: 2, vans: 2, tank: 4, water: 2, pets: ["gomi", "latte", "cotton", "grandpa", "bolt", "cheese", "carrot", "chestnut"], win: 4, ev: "work", evN: 2, slack: 5, seed: 61 },
];
export const day = (i) => ({ ...buildLevel(DAYS[i], DAYS[i].seed), idx: i });

/* ---------- 무한 영업: 날마다 새 동네 ---------- */
export function endless(d, seed) {
  const R = rng(seed + d * 97), all = Object.keys(PETS), n = Math.min(8, 4 + (d >> 1));
  for (let k = 0; k < 60; k++) {
    const pets = [...all].sort(() => R() - 0.5).slice(0, n), two = n >= 6 && R() < 0.5, tank = d > 1 && R() < 0.45, low = d > 2 && R() < 0.3, sp = { W: 7, H: 5, cut: 0.2, river: R() < 0.6, one: R() < 0.5 ? 2 : 0, vans: two ? 2 : 1, tank: tank ? (two ? 4 : 3) : 0, water: tank ? 2 : 0, low: low ? 11 : 0, pets, win: Math.min(n - 1, 2 + (d >> 2)), ev: low ? "rain" : d > 1 && R() < 0.6 ? (R() < 0.5 ? "work" : "sleep") : null, evN: 1, slack: 5 };
    const L = buildLevel(sp, (R() * 1e9) | 0); if (L && (k > 25 || L.naive.late || L.naive.left || L.naive.end > L.goal)) return { ...L, idx: -1, day: d };
  }
  return null;
}
