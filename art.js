/* art.js — 동네 지도, 미용차, 동물 얼굴, 비누 거품을 모두 Canvas로 그린다(이미지 파일 없음) */
import { rng, ek } from "./logic.js";
export const C = { ink: "#1f2a44", red: "#ff5c4d", blue: "#4b52d8", lawn: "#a3dca4", lawn2: "#b8e6b0", road: "#f4f5fb", edge: "#a9b4cf", water: "#6cc5f0", ok: "#13805a", bad: "#c92a2a", sun: "#ffd23f" };
export const VAN = [C.red, C.blue];
const TAU = Math.PI * 2;
const circ = (x, X, Y, r, f, s, w) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = w || 0.05; x.stroke(); } };
const ell = (x, X, Y, a, b, r, f, s, w) => { x.beginPath(); x.ellipse(X, Y, a, b, r || 0, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = w || 0.05; x.stroke(); } };
const poly = (x, p, f, s, w) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = w || 0.05; x.stroke(); } };
const rr = (x, X, Y, w, h, r, f, s, lw) => { x.beginPath(); x.roundRect(X, Y, w, h, r); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 0.05; x.stroke(); } };
const fluffy = (x, R, n, f, sy = 1, cy = 0) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU; x.moveTo(0, 0); x.arc(Math.cos(a) * R, cy + Math.sin(a) * R * sy, (R * TAU) / n * 0.62, 0, TAU); } x.fill(); ell(x, 0, cy, R * 1.05, R * 1.05 * sy, 0, f); };

/* ---------- 동물 얼굴: 반지름 1 크기 ---------- */
const F = {
  mochi: { c: "#ffffff", fl: 13, ear: "flop", e: "#efe6dc", tongue: 1 }, latte: { c: "#b67c50", fl: 12, ear: "puff", e: "#9c6540", mz: "#d8a57c", top: 1 },
  toast: { c: "#f2a04a", ear: "point", e: "#e08a34", mz: "#fff", blaze: "#fff", tongue: 1 }, grandpa: { c: "#8d96a6", ear: "fold", e: "#6f7888", mz: "#f1f3f6", beard: 1 },
  bori: { c: "#f1c164", ear: "flop", e: "#dba143", mz: "#fbe2ab", tongue: 1, wide: 1 }, gomi: { c: "#6b4a3c", ear: "flop", e: "#533629", mz: "#a57a62", wide: 1, fl: 15, tongue: 1 }, bolt: { c: "#6f83a6", ear: "point", e: "#56698b", mask: "#fff", mz: "#fff", eye: "#3b8fd6", wide: 1 },
  cheese: { c: "#f7b25a", ear: "cat", e: "#f7b25a", mz: "#fff3dd", cat: 1, stripe: "#dc8528" }, shade: { c: "#8794b8", ear: "cat", e: "#8794b8", mz: "#dfe5f3", cat: 1, big: 1 }, cotton: { c: "#fffaf2", ear: "cat", e: "#4a4550", e2: "#f0a04c", mz: "#fff", cat: 1, patch: 1, big: 1 },
  carrot: { c: "#f3dfd2", ear: "long", e: "#f3dfd2", mz: "#fff", rabbit: 1 }, chestnut: { c: "#f5dcb8", ear: "tiny", e: "#c79b6d", spikes: "#8b6447", small: 1 }, potato: { c: "#fff6e6", ear: "round", e: "#c5834c", half: "#c5834c", rabbit: 1 },
  quack: { c: "#ffd84a", ear: "none", beak: 1, top: 2 }, fluff: { c: "#fbeedb", ear: "alp", e: "#f0dcc0", fl: 11, face: "#fff8ee", alp: 1 }, cloud: { c: "#f7f9ff", fl: 10, ear: "flop", e: "#dfe5f5", tongue: 1, wide: 1 },
};
function ears(x, f) {
  for (const s of [-1, 1]) { x.save(); x.scale(s, 1); const e = s > 0 && f.e2 ? f.e2 : f.e;
    if (f.ear === "flop") ell(x, 0.68, 0.02, 0.23, 0.46, -0.28, e); else if (f.ear === "puff") { circ(x, 0.74, 0.02, 0.27, e); circ(x, 0.77, 0.32, 0.25, e); }
    else if (f.ear === "point") { poly(x, [[0.2, -0.55], [0.62, -1.02], [0.76, -0.28]], e); poly(x, [[0.38, -0.56], [0.59, -0.84], [0.65, -0.4]], "#f9c9b8"); } else if (f.ear === "fold") poly(x, [[0.22, -0.6], [0.6, -0.86], [0.86, -0.38], [0.6, -0.4]], e);
    else if (f.ear === "cat") { poly(x, [[0.16, -0.58], [0.58, -0.98], [0.74, -0.24]], e); poly(x, [[0.34, -0.58], [0.55, -0.8], [0.63, -0.42]], "#f6b7b7"); } else if (f.ear === "long") { ell(x, 0.32, -0.92, 0.17, 0.5, 0.18, e); ell(x, 0.32, -0.9, 0.08, 0.36, 0.18, "#f7b5b5"); }
    else if (f.ear === "round") ell(x, 0.68, -0.34, 0.2, 0.17, 0.6, e); else if (f.ear === "tiny") circ(x, 0.48, -0.44, 0.13, e); else if (f.ear === "alp") ell(x, 0.5, -0.82, 0.1, 0.27, 0.45, e); x.restore(); }
}
/** o: dirt 0..1, foam 0..1, clean 리본, mood happy|wait|sleep, t 시각(초) */
export function face(x, id, X, Y, r, o = {}) {
  const f = F[id], t = o.t || 0; x.save(); x.translate(X, Y); x.scale(r, r); x.lineCap = x.lineJoin = "round";
  if (f.ear === "long" || f.alp) { x.translate(0, 0.18); x.scale(0.88, 0.88); }
  if (f.spikes) { const p = []; for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU, q = i % 2 ? 0.8 : 1.02; p.push([Math.cos(a) * q, Math.sin(a) * q * 0.94]); } poly(x, p, f.spikes); }
  ears(x, f); const W = f.wide ? 0.8 : f.small ? 0.62 : 0.76;
  if (f.fl) fluffy(x, W * 0.86, f.fl, f.c, f.alp ? 1.05 : 0.94); else ell(x, 0, f.small ? 0.12 : 0, W, W * 0.92, 0, f.c);
  if (f.half) { x.save(); x.beginPath(); x.rect(-1, -1, 0.78, 2); x.clip(); ell(x, 0, 0, W, W * 0.92, 0, f.half); x.restore(); }
  if (f.mask) { ell(x, 0.3, 0.02, 0.3, 0.36, 0, f.mask); ell(x, -0.3, 0.02, 0.3, 0.36, 0, f.mask); ell(x, 0, 0.36, 0.5, 0.33, 0, f.mask); } if (f.blaze) poly(x, [[-0.08, -0.68], [0.08, -0.68], [0.18, 0.2], [-0.18, 0.2]], f.blaze);
  if (f.patch) { x.save(); x.beginPath(); x.ellipse(0, 0, W, W * 0.92, 0, 0, TAU); x.clip(); circ(x, 0.55, -0.4, 0.4, "#f0a04c"); circ(x, -0.62, -0.42, 0.34, "#4a4550"); x.restore(); }
  if (f.stripe) { x.strokeStyle = f.stripe; x.lineWidth = 0.09; for (const a of [-0.2, 0, 0.2]) { x.beginPath(); x.moveTo(a, -0.66); x.lineTo(a * 0.8, -0.42); x.stroke(); } for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0.72 * s, 0.06); x.lineTo(0.52 * s, 0.09); x.stroke(); } }
  if (f.face) ell(x, 0, 0.16, 0.5, 0.52, 0, f.face); if (f.top === 1) { circ(x, 0, -0.7, 0.3, f.e); circ(x, -0.22, -0.62, 0.22, f.e); circ(x, 0.22, -0.62, 0.22, f.e); } if (f.top === 2) { x.strokeStyle = "#f0b81e"; x.lineWidth = 0.09; for (const a of [-0.16, 0, 0.16]) { x.beginPath(); x.moveTo(a * 0.4, -0.62); x.quadraticCurveTo(a, -0.85, a * 1.5, -0.92); x.stroke(); } }
  if (f.alp) for (const [a, b, q] of [[0, -0.72, 0.3], [-0.26, -0.6, 0.23], [0.26, -0.6, 0.23]]) circ(x, a, b, q, "#fff");
  if (f.mz) ell(x, 0, 0.3, f.wide ? 0.36 : 0.31, 0.25, 0, f.mz); if (f.beard) { for (const a of [-0.24, 0, 0.24]) ell(x, a, 0.5, 0.17, 0.28, a * -0.9, f.mz); ell(x, -0.3, -0.3, 0.2, 0.08, 0.35, f.mz); ell(x, 0.3, -0.3, 0.2, 0.08, -0.35, f.mz); }
  const D = o.dirt || 0; if (D > 0.02) { x.save(); x.globalAlpha = Math.min(1, D) * 0.8; for (const [a, b, q, w] of [[-0.46, -0.24, 0.17, 0.12], [0.42, 0.3, 0.19, 0.12], [0.14, -0.5, 0.13, 0.09], [-0.3, 0.52, 0.12, 0.08]]) { ell(x, a, b, q, w, 0.5, "#7d5a36"); circ(x, a + q * 0.9, b + w * 1.1, 0.045, "#7d5a36"); } x.strokeStyle = "#4f9a3c"; x.lineWidth = 0.08; x.beginPath(); x.moveTo(-0.12, -0.7); x.quadraticCurveTo(0.02, -0.88, 0.16, -0.8); x.stroke(); x.restore(); }
  // 눈, 코, 입
  const ey = f.alp ? 0 : -0.04, ex = f.wide ? 0.31 : 0.28, blink = o.mood === "sleep" || (t * 0.37 + r * 0.013) % 1 > 0.96, joy = o.mood === "happy"; x.strokeStyle = C.ink; x.lineWidth = 0.075;
  for (const s of [-1, 1]) { if (joy) { x.beginPath(); x.arc(ex * s, ey + 0.05, 0.11, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } else if (blink) { x.beginPath(); x.moveTo(ex * s - 0.1, ey); x.lineTo(ex * s + 0.1, ey); x.stroke(); } else { const q = f.big ? 0.145 : 0.105; if (f.eye) circ(x, ex * s, ey, q + 0.02, f.eye); circ(x, ex * s, ey, f.eye ? 0.075 : q, C.ink); circ(x, ex * s + 0.035, ey - 0.04, 0.036, "#fff"); } ell(x, (ex + 0.17) * s, ey + 0.2, 0.09, 0.055, 0, "#ff8f8f66"); }
  if (f.beak) { ell(x, 0, 0.24, 0.31, 0.15, 0, "#ff9430"); x.strokeStyle = "#cf6512"; x.lineWidth = 0.05; x.beginPath(); x.moveTo(-0.27, 0.25); x.quadraticCurveTo(0, joy ? 0.36 : 0.3, 0.27, 0.25); x.stroke(); }
  else { if (f.tongue && (joy || !D)) ell(x, 0.02, 0.45, 0.085, 0.13, 0, "#ff7d8e"); const k = f.cat || f.rabbit; ell(x, 0, 0.17, k ? 0.065 : 0.11, k ? 0.05 : 0.08, 0, k ? "#e2727d" : C.ink); x.strokeStyle = C.ink; x.lineWidth = 0.05; x.beginPath(); x.moveTo(-0.13, 0.31); x.quadraticCurveTo(-0.06, 0.38, 0, 0.29); x.quadraticCurveTo(0.06, 0.38, 0.13, 0.31); x.stroke(); if (f.cat) { x.lineWidth = 0.028; for (const s of [-1, 1]) for (const a of [0, 1]) { x.beginPath(); x.moveTo(0.34 * s, 0.24 + a * 0.09); x.lineTo(0.72 * s, 0.18 + a * 0.16); x.stroke(); } } }
  const B = o.foam || 0; if (B > 0.02) { const b = [[0, -0.72, 0.34], [-0.36, -0.6, 0.28], [0.36, -0.6, 0.28], [-0.62, -0.28, 0.24], [0.64, -0.26, 0.25], [-0.7, 0.16, 0.24], [0.72, 0.18, 0.23], [-0.5, 0.56, 0.27], [0.5, 0.58, 0.27], [0, 0.76, 0.3], [0.16, -0.98, 0.2]]; for (const [a, c, q] of b) circ(x, a, c + Math.sin(t * 7 + a * 9) * 0.03, q * B, "#fff", "#bfe4f7", 0.035); for (const [a, c, q] of b) circ(x, a - q * 0.3, c - q * 0.3, q * 0.18 * B, "#dff4ff"); }
  if (o.clean) { x.save(); x.translate(f.ear === "long" ? 0.42 : 0.46, f.ear === "long" ? -0.5 : -0.66); x.rotate(0.35); poly(x, [[0, 0], [-0.3, -0.17], [-0.3, 0.17]], C.red); poly(x, [[0, 0], [0.3, -0.17], [0.3, 0.17]], C.red); circ(x, 0, 0, 0.09, "#ffb1a8"); x.restore(); }
  if (o.dark) { x.globalCompositeOperation = "source-atop"; x.fillStyle = "#9fb4c6"; x.fillRect(-2, -2, 4, 4); } x.restore();
}
export const spark = (x, X, Y, r, f = C.sun) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? r * 0.32 : r; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.fillStyle = f; x.fill(); };
export const bubble = (x, X, Y, r, a = 1) => { x.save(); x.globalAlpha *= a; circ(x, X, Y, r, "#ffffffb8", "#8fcdec", Math.max(0.8, r * 0.13)); circ(x, X - r * 0.32, Y - r * 0.32, r * 0.22, "#fff"); x.restore(); };
/** 욕조 카메라: 더러움 → 거품 → 반짝 */
export function tub(x, w, h, id, k, t, van = 0) {
  x.fillStyle = "#cdeffa"; x.fillRect(0, 0, w, h); x.strokeStyle = "#ffffffaa"; x.lineWidth = 2; const g = h / 5; for (let a = g / 2; a < w; a += g) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, h); x.stroke(); } for (let a = g / 2; a < h; a += g) { x.beginPath(); x.moveTo(0, a); x.lineTo(w, a); x.stroke(); }
  const r = h * 0.33, cx = w / 2, cy = h * 0.47, foam = k < 0.12 ? k / 0.12 : k > 0.8 ? Math.max(0, (0.95 - k) / 0.15) : 1, done = k > 0.82; face(x, id, cx, cy + Math.sin(t * 9) * (done ? r * 0.06 : r * 0.02), r, { dirt: 1 - k * 1.7, foam: foam * 0.95, clean: done, mood: k > 0.25 ? "happy" : "", t });
  x.fillStyle = "#fff"; x.strokeStyle = VAN[van]; x.lineWidth = h * 0.028; x.beginPath(); x.moveTo(cx - r * 1.65, h * 0.68); x.lineTo(cx + r * 1.65, h * 0.68); x.quadraticCurveTo(cx + r * 1.5, h * 1.05, cx + r, h * 1.06); x.lineTo(cx - r, h * 1.06); x.quadraticCurveTo(cx - r * 1.5, h * 1.05, cx - r * 1.65, h * 0.68); x.fill(); x.stroke();
  for (let i = 0; i < 12; i++) bubble(x, cx + (i - 5.5) * r * 0.27, h * 0.68 + Math.sin(t * 3 + i * 2) * 2, r * (0.13 + (i * 7 % 5) * 0.025)); for (let i = 0; i < 9; i++) { const q = (t * 0.35 + i * 0.31) % 1; bubble(x, w * ((i * 0.37 + 0.08) % 1) + Math.sin(t * 2 + i) * 6, h * (1 - q), h * 0.02 * (1 + (i % 3)), 1 - q); }
  if (done) for (let i = 0; i < 5; i++) spark(x, cx + Math.cos(i * 1.3 + 3.4) * r * 1.5, cy + Math.sin(i * 1.3 + 3.4) * r * 0.95, r * 0.17 * (0.7 + 0.3 * Math.sin(t * 8 + i * 2)));
}

/* ---------- 미용차(위에서 본 모습) ---------- */
export function van(x, X, Y, s, ang, k, t, busy) {
  x.save(); x.translate(X, Y); x.save(); x.rotate(ang); if (busy) x.translate(Math.sin(t * 30) * s * 0.008, 0); const L = s * 0.62, W = s * 0.34, c = VAN[k];
  rr(x, -L / 2 + s * 0.02, -W / 2 + s * 0.05, L, W, s * 0.08, "#1f2a4433"); for (const a of [-0.3, 0.27]) for (const b of [-1, 1]) rr(x, L * a - s * 0.05, b * W * 0.5 - s * 0.03, s * 0.1, s * 0.06, s * 0.02, C.ink);
  rr(x, -L / 2, -W / 2, L, W, s * 0.08, c, "#fff", s * 0.028); if (k) { x.save(); x.beginPath(); x.roundRect(-L / 2, -W / 2, L, W, s * 0.08); x.clip(); x.strokeStyle = "#8f95ff"; x.lineWidth = s * 0.035; for (let i = -4; i < 5; i++) { x.beginPath(); x.moveTo(i * s * 0.1, -W); x.lineTo(i * s * 0.1 + s * 0.2, W); x.stroke(); } x.restore(); }
  rr(x, L * 0.24, -W * 0.39, L * 0.14, W * 0.78, s * 0.03, "#23385f"); rr(x, L * 0.43, -W * 0.4, s * 0.035, W * 0.2, s * 0.01, C.sun); rr(x, L * 0.43, W * 0.2, s * 0.035, W * 0.2, s * 0.01, C.sun);
  rr(x, -L * 0.42, -W * 0.36, L * 0.58, W * 0.72, s * 0.11, "#fff", "#cfe6f3", s * 0.015); rr(x, -L * 0.38, -W * 0.27, L * 0.5, W * 0.54, s * 0.08, C.water); for (let i = 0; i < 4; i++) circ(x, -L * 0.32 + i * L * 0.12, (i % 2 ? 1 : -1) * W * 0.17, s * 0.034, "#fff"); x.restore();
  const bx = -Math.cos(ang) * L * 0.13, by = -Math.sin(ang) * L * 0.13; circ(x, bx, by, s * 0.095, "#fff", c, s * 0.022); x.fillStyle = c; x.font = `800 ${s * 0.14}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(k + 1, bx, by + s * 0.008); x.restore();
}

/* ---------- 지도 좌표: 세로 화면이면 동네를 돌려서 그린다 ---------- */
export class View {
  constructor(L, w, h) { this.L = L; this.w = w; this.h = h; this.tr = h > w; this.c = this.tr ? L.H : L.W; this.r = this.tr ? L.W : L.H; const s = (this.s = Math.min(w / (this.c - 1 + 1.3), h / (this.r - 1 + 1.32), 190)); this.ox = (w - (this.c - 1 + 0.42) * s) / 2; this.oy = (h - (this.r - 1 - 0.46) * s) / 2; }
  g(n) { const c = n % this.L.W, r = (n / this.L.W) | 0; return this.tr ? [r, c] : [c, r]; }
  p(n) { const [a, b] = this.g(n); return [this.ox + a * this.s, this.oy + b * this.s]; }
  slot(n) { const [a, b] = this.p(n); return [a + this.s * 0.43, b - this.s * 0.47]; }
  near(X, Y, lim = 0.5) { let r = -1, d = lim * this.s; for (let n = 0; n < this.L.W * this.L.H; n++) { const [a, b] = this.p(n), q = Math.hypot(a - X, b - Y); if (q < d) { d = q; r = n; } } return r; }
}
function tree(x, X, Y, r, R) { ell(x, X + r * 0.25, Y + r * 0.35, r, r * 0.8, 0, "#2c6b4a30"); const c = R() < 0.18 ? ["#ffb7c4", "#ffd2da"] : R() < 0.5 ? ["#4fae6d", "#78cb86"] : ["#66bd6b", "#90d886"]; circ(x, X, Y, r, c[0]); circ(x, X - r * 0.22, Y - r * 0.24, r * 0.6, c[1]); }
function house(x, X, Y, s, c, sign) { // 살짝 앞에서 본 집
  const w = s * 0.36, h = s * 0.17; ell(x, X + s * 0.05, Y + s * 0.13, w * 0.62, s * 0.08, 0, "#1f2a4426"); rr(x, X - w / 2, Y - h * 0.1, w, h, s * 0.015, "#fffaf0"); poly(x, [[X - w * 0.6, Y - h * 0.02], [X - w * 0.4, Y - h * 1.25], [X + w * 0.4, Y - h * 1.25], [X + w * 0.6, Y - h * 0.02]], c); x.fillStyle = "#ffffff30"; x.beginPath(); x.moveTo(X - w * 0.6, Y - h * 0.02); x.lineTo(X - w * 0.4, Y - h * 1.25); x.lineTo(X, Y - h * 1.25); x.lineTo(X, Y - h * 0.02); x.fill();
  rr(x, X - s * 0.028, Y + h * 0.28, s * 0.056, h * 0.62, s * 0.01, "#8a5a44"); for (const a of [-0.32, 0.32]) rr(x, X + w * a - s * 0.026, Y + h * 0.26, s * 0.052, s * 0.05, s * 0.008, "#8ad0f0"); if (sign) { rr(x, X - s * 0.13, Y - h * 1.02, s * 0.26, s * 0.12, s * 0.03, "#fff", VAN[0], s * 0.015); bubble(x, X - s * 0.05, Y - h * 0.66, s * 0.032); bubble(x, X + s * 0.02, Y - h * 0.7, s * 0.04); bubble(x, X + s * 0.08, Y - h * 0.6, s * 0.026); }
}
const ROOF = ["#f27d72", "#f5b14c", "#6fa8e8", "#9b8be0", "#59b8a8", "#ef8fb0"];
const drop = (x, X, Y, r, f) => { x.beginPath(); x.moveTo(X, Y - r * 1.25); x.bezierCurveTo(X + r * 1.3, Y + r * 0.1, X + r * 0.75, Y + r, X, Y + r); x.bezierCurveTo(X - r * 0.75, Y + r, X - r * 1.3, Y + r * 0.1, X, Y - r * 1.25); x.fillStyle = f; x.fill(); };
export { drop };

/** 움직이지 않는 동네를 한 장에 그려 둔다 */
export function town(x, L, v, env) {
  const s = v.s, R = rng(L.seed + 5), has = (a, b) => L.edges.has(ek(a, b)), N = L.W * L.H, at = new Map(); for (let n = 0; n < N; n++) at.set(v.g(n).join(), n); x.fillStyle = C.lawn; x.fillRect(0, 0, v.w, v.h);
  for (let i = 0; i < 90; i++) { const a = R() * v.w, b = R() * v.h; ell(x, a, b, s * (0.1 + R() * 0.25), s * (0.06 + R() * 0.12), 0, "#b9e8b266"); }
  if (L.river >= 0) { const q = L.river + 0.5, W = s * 0.4, path = () => { x.beginPath(); const len = v.tr ? v.w : v.h, o = v.tr ? v.oy + q * s : v.ox + q * s; for (let i = -20; i <= len + 20; i += 12) { const d = o + Math.sin(i / s * 2.2) * s * 0.05; v.tr ? x.lineTo(i, d) : x.lineTo(d, i); } }; x.lineCap = "butt"; path(); x.strokeStyle = "#e9dcae"; x.lineWidth = W * 1.25; x.stroke(); path(); x.strokeStyle = C.water; x.lineWidth = W; x.stroke(); path(); x.strokeStyle = "#ffffff70"; x.lineWidth = s * 0.025; x.setLineDash([s * 0.16, s * 0.3]); x.stroke(); x.setLineDash([]); }
  const river = (c, r) => L.river >= 0 && (v.tr ? r === L.river : c === L.river), busy = new Set(); [...L.starts, ...L.cust.map((c) => c.n), ...L.water, L.snack].forEach((n) => { const [a, b] = v.g(n); busy.add(a + "," + (b - 1)); });
  const P = (a, b) => [v.ox + a * s, v.oy + b * s], cols = Math.ceil(v.ox / s) + 1, rows = Math.ceil(v.oy / s) + 1;
  for (let r = -rows; r < v.r + rows; r++) for (let c = -cols; c < v.c + cols; c++) { const [X, Y] = P(c + 0.5, r + 0.5), inside = c >= 0 && r >= 0 && c < v.c - 1 && r < v.r - 1; if (river(c, r)) continue; const k = R(), full = busy.has(c + "," + r); if (inside) rr(x, X - s * 0.37, Y - s * 0.37, s * 0.74, s * 0.74, s * 0.1, C.lawn2); if (full) { tree(x, X - s * 0.27, Y + s * 0.26, s * 0.075, R); continue; }
    if (k < 0.52) { house(x, X - s * 0.16, Y - s * 0.02, s * 0.88, ROOF[(R() * 6) | 0]); if (R() < 0.6) house(x, X + s * 0.19, Y + s * 0.17, s * 0.8, ROOF[(R() * 6) | 0]); else tree(x, X + s * 0.2, Y + s * 0.16, s * 0.12, R); tree(x, X + s * 0.22, Y - s * 0.22, s * 0.09, R); } else if (k < 0.66) { ell(x, X, Y, s * 0.27, s * 0.2, 0.2, "#e9dcae"); ell(x, X, Y, s * 0.235, s * 0.165, 0.2, C.water); ell(x, X - s * 0.07, Y - s * 0.04, s * 0.07, s * 0.02, 0, "#ffffff90"); tree(x, X + s * 0.25, Y + s * 0.22, s * 0.09, R); } else { for (let i = 0; i < 5; i++) tree(x, X + (R() - 0.5) * s * 0.58, Y + (R() - 0.5) * s * 0.55, s * (0.08 + R() * 0.06), R); for (let i = 0; i < 7; i++) circ(x, X + (R() - 0.5) * s * 0.66, Y + (R() - 0.5) * s * 0.66, s * 0.016, ["#fff", "#ff9db0", C.sun][i % 3]); } }
  // 길이 없는 자리는 나무로 막힌 것이 보이게
  for (let n = 0; n < N; n++) for (const m of [(n % L.W) < L.W - 1 ? n + 1 : -1, n + L.W < N ? n + L.W : -1]) if (m >= 0 && !has(n, m)) { const [a, b] = v.p(n), [c, d] = v.p(m); if (L.river >= 0 && m === n + 1 && n % L.W === L.river) continue; for (const q of [0.36, 0.5, 0.64]) tree(x, a + (c - a) * q + (R() - 0.5) * s * 0.07, b + (d - b) * q + (R() - 0.5) * s * 0.07, s * 0.085, R); }
  const E = [...L.edges].map((e) => { const [a, b] = e.split("-").map(Number); return [e, v.p(a), v.p(b), a, b]; }), line = (w, c, f) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); for (const q of E) if (!f || f(q)) { x.moveTo(...q[1]); x.lineTo(...q[2]); } x.stroke(); };
  line(s * 0.29, "#1f2a441c"); line(s * 0.265, C.edge); if (L.river >= 0) line(s * 0.34, "#8d7a62", (q) => q[4] === q[3] + 1 && q[3] % L.W === L.river); line(s * 0.22, C.road); x.setLineDash([s * 0.05, s * 0.07]); line(s * 0.014, "#c3cbdf"); x.setLineDash([]);
  for (const [e, a, b] of E) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, h = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (L.low.has(e)) { x.save(); x.translate(mx, my); if (env.rain) { x.rotate(h); ell(x, 0, 0, s * 0.27, s * 0.1, 0, "#4ea4dc"); ell(x, -s * 0.06, -s * 0.03, s * 0.1, s * 0.022, 0, "#ffffffa0"); } else { x.strokeStyle = "#3d9be0"; x.lineWidth = s * 0.028; for (const q of [-0.035, 0.035]) { x.beginPath(); for (let i = -10; i <= 10; i++) x.lineTo(i * s * 0.0115, q * s + Math.sin(i * 0.95) * s * 0.018); x.stroke(); } } x.restore(); }
    const o = L.one[e]; if (o) { const f = +o.split(">")[0] === +e.split("-")[0] ? 0 : Math.PI; x.save(); x.translate(mx, my); x.rotate(h + f); rr(x, -s * 0.2, -s * 0.075, s * 0.4, s * 0.15, s * 0.04, "#2f6fdb"); x.strokeStyle = "#fff"; x.lineWidth = s * 0.03; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(-s * 0.12, 0); x.lineTo(s * 0.12, 0); x.moveTo(s * 0.06, -s * 0.045); x.lineTo(s * 0.12, 0); x.lineTo(s * 0.06, s * 0.045); x.stroke(); x.restore(); }
    if (env.closed.has(e)) { x.save(); x.translate(mx, my); x.rotate(h + Math.PI / 2); rr(x, -s * 0.2, -s * 0.06, s * 0.4, s * 0.12, s * 0.02, "#fff", C.bad, s * 0.02); x.beginPath(); x.rect(-s * 0.19, -s * 0.05, s * 0.38, s * 0.1); x.clip(); x.strokeStyle = C.bad; x.lineWidth = s * 0.045; for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(i * s * 0.1 - s * 0.04, s * 0.07); x.lineTo(i * s * 0.1 + s * 0.04, -s * 0.07); x.stroke(); } x.restore(); } }
  L.starts.forEach((n) => { const [X, Y] = v.slot(n); house(x, X, Y + s * 0.09, s * 1.45, C.red, 1); });
  L.water.forEach((n) => { const [X, Y] = v.slot(n); ell(x, X, Y + s * 0.2, s * 0.2, s * 0.06, 0, "#1f2a4426"); rr(x, X - s * 0.13, Y + s * 0.02, s * 0.04, s * 0.2, 0, "#5f7393"); rr(x, X + s * 0.09, Y + s * 0.02, s * 0.04, s * 0.2, 0, "#5f7393"); rr(x, X - s * 0.2, Y - s * 0.24, s * 0.4, s * 0.31, s * 0.07, "#fff", "#2f7fd0", s * 0.025); drop(x, X, Y - s * 0.07, s * 0.09, "#2f8fe0"); });
}
/** 길 선: 오른쪽 차선으로 살짝 치우쳐 그려서 왕복한 길도 두 줄로 보인다 */
export function routePts(v, from, path) { const q = v.s * 0.05, P = [from, ...path].map((n) => v.p(n)), N = path.map((_, i) => { const [a, b] = P[i], [c, d] = P[i + 1], h = Math.hypot(c - a, d - b) || 1; return [(-(d - b) / h) * q, ((c - a) / h) * q]; }), o = [], bend = (i, j) => { const [a, b] = N[i], m = N[j]; return m && Math.abs(a * m[0] + b * m[1]) < q * q * 0.5 ? [a + m[0], b + m[1]] : [a, b]; }; path.forEach((_, i) => { const s = bend(i, i - 1), e = bend(i, i + 1); o.push([P[i][0] + s[0], P[i][1] + s[1]], [P[i + 1][0] + e[0], P[i + 1][1] + e[1]]); }); return o; }
export function route(x, v, from, path, k, o = {}) {
  if (!path.length) return; const s = v.s, p = routePts(v, from, path), c = o.c || VAN[k], go = () => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); }; x.save(); x.globalAlpha = o.a ?? 1; x.lineCap = x.lineJoin = "round"; go(); x.strokeStyle = "#fff"; x.lineWidth = s * 0.125; x.stroke(); go(); x.strokeStyle = c; x.lineWidth = s * 0.08; if (k === 1 || o.dash) x.setLineDash([s * 0.13, s * 0.11]); x.stroke(); x.setLineDash([]);
  x.fillStyle = "#fff"; for (let i = 0; i < p.length; i += 2) { const [a, b] = [p[i], p[i + 1]], h = Math.atan2(b[1] - a[1], b[0] - a[0]), q = 0.5; x.save(); x.translate(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q); x.rotate(h); poly(x, [[s * 0.055, 0], [-s * 0.035, -s * 0.055], [-s * 0.035, s * 0.055]], "#fff", c, s * 0.014); x.restore(); } x.restore();
}
export const pill = (x, X, Y, txt, h, bg, fg, bold = 700) => { x.font = `${bold} ${h * 0.72}px Pretendard,"Malgun Gothic",system-ui,sans-serif`; const w = x.measureText(txt).width + h * 0.7; rr(x, X - w / 2, Y - h / 2, w, h, h / 2, bg, "#fff", Math.max(1, h * 0.08)); x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, X, Y + h * 0.05); return w; };
export const paw = (x, X, Y, r, f) => { ell(x, X, Y + r * 0.25, r * 0.5, r * 0.42, 0, f); for (const [a, b] of [[-0.6, -0.15], [-0.22, -0.55], [0.22, -0.55], [0.6, -0.15]]) ell(x, X + a * r, Y + b * r, r * 0.2, r * 0.26, a * 0.5, f); };
/** 손님 표시: 동그란 얼굴 + 길 위의 자리를 가리키는 꼬리 */
export function pin(x, v, n, id, o) {
  const s = v.s, [a, b] = v.p(n), [X, Y0] = v.slot(n), Y = Y0 - (o.hop || 0) * s, r = s * 0.245, c = o.c || C.ink; poly(x, [[X - r * 0.8, Y + r * 0.35], [a + s * 0.02, b - s * 0.02], [X - r * 0.1, Y + r * 0.9]], c); circ(x, X, Y, r * 1.1, o.bg || "#fff", c, s * 0.03); x.save(); x.beginPath(); x.arc(X, Y, r * 1.08, 0, TAU); x.clip(); face(x, id, X, Y + r * 0.08, r * 0.86, o); x.restore();
  circ(x, a, b, s * 0.07, "#fff", c, s * 0.03);
}
export const circle = circ;
export const bush = (x, X, Y, r) => { ell(x, X, Y + r * 0.6, r * 1.7, r * 0.4, 0, "#1f2a4420"); for (const [a, b, q] of [[-0.9, 0.1, 0.75], [0.9, 0.1, 0.75], [0, 0, 0.9]]) circ(x, X + a * r, Y + b * r, q * r, "#58b266"); circ(x, X - r * 0.2, Y - r * 0.25, r * 0.4, "#7dcb82"); };
/** 길 긋는 손 안내 */
export function hand(x, X, Y, s) { x.save(); x.translate(X, Y); x.scale(s, s); x.rotate(-0.35); x.fillStyle = "#fff"; x.strokeStyle = C.ink; x.lineWidth = 0.07; x.lineJoin = "round"; x.beginPath(); x.moveTo(-0.12, 0.05); x.quadraticCurveTo(0, -0.12, 0.12, 0.05); x.lineTo(0.12, 0.52); x.lineTo(0.5, 0.62); x.quadraticCurveTo(0.66, 0.68, 0.62, 0.9); x.lineTo(0.52, 1.35); x.lineTo(-0.1, 1.35); x.lineTo(-0.38, 0.92); x.quadraticCurveTo(-0.42, 0.72, -0.22, 0.76); x.lineTo(-0.12, 0.84); x.closePath(); x.fill(); x.stroke(); x.restore(); }
