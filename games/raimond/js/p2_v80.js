// (v80 put a pointer to the current goal in Part Two; v82 took it out again: Part Two has no pointers.)

// ==================== v80: the bad ending, made sure ====================
// Hitori's door is only open a crack when Hikari comes home, and you could press Z on it while a subtitle was still up
// (which does nothing) or never press it at all. Now the scene also starts by itself as soon as Hikari steps up to the
// door, and during it the door is pushed all the way open and kept there, so the view into the room is always clear.
// v81: what's in the room. Hitori's own model, hanging from a rope from the ceiling (the noose round her neck, the knot
// behind her head, the rope going straight up), turning very slowly. The body itself is pixelated out on the screen
// like a censored photo, a mosaic of big squares over exactly where she is, so you can tell what it is without seeing
// it. The rope above her head is left clear.
const HANGNECK = 5.0;   // how high her neck is (the upstairs floor is at 3, the ceiling at 5.8)
let hangRoot = null, HROPE81 = null;
hangInit = function () {
  tex('rope80', 16, (g, w, h) => { g.fillStyle = '#b09468'; g.fillRect(0, 0, w, h); for (let i = -h; i < w; i += 4) { g.fillStyle = '#8a7048'; for (let y = 0; y < h; y++) g.fillRect((i + y) % w < 0 ? (i + y) % w + w : (i + y) % w, y, 1, 1) } g.fillStyle = 'rgba(200,170,120,.35)'; for (let y = 0; y < h; y += 2) g.fillRect((y * 3) % w, y, 2, 1) });
  const H = hitoriModel(), J = H ? H.J : { neck: [0, 1.36, 0] }, nk = J.neck, baseY = HANGNECK - nk[1], m = new MB();
  // the noose: a loop round the neck, higher at the back where the knot is
  const ring = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, back = (Math.sin(a) + 1) / 2; ring.push([nk[0] + Math.cos(a) * .07, nk[1] - .03 + back * .07, nk[2] + Math.sin(a) * .068]) }
  m.tube('rope80', ring, ring.map(() => .014), { seg: 6, col: [1, 1, 1, .3] });
  const kn = [nk[0] + .025, nk[1] + .07, nk[2] + .075];   // the knot, behind and a little to the side of her head
  m.tube('rope80', [[kn[0], kn[1] - .05, kn[2]], [kn[0], kn[1] + .06, kn[2] + .005]], [.024, .024], { seg: 8, col: [1, 1, 1, .3] });
  const top = 5.8 - baseY + .1, pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([kn[0] - .02 * t, kn[1] + .06 + (top - kn[1] - .06) * t, kn[2] - .06 * t]) }
  m.tube('rope80', pts, pts.map(() => .016), { seg: 6, col: [1, 1, 1, .3] });
  HROPE81 = { ring, kn, pts };
  hangObj = m.build(); hangObj.vis = false;
};
function hangPose() {
  const H = hitoriModel(); if (!H) return null;
  const yaw = PI / 2 + Math.sin(P2.t / 170) * .35;   // facing the door, turning a little one way and back
  return { x: HANG[0], y: HANGNECK - H.J.neck[1], z: HANG[1], yaw, walk: 0, walkAmt: 0, t: 0, look: [.12, -1.25] };   // (positive looks up; her head has dropped forward)
}
const _houseScene81 = houseScene;
houseScene = function (...a) {
  const s = _houseScene81(...a);
  hangRoot = null;
  // v82: from downstairs (or halfway up the stairs) she isn't there at all, so nothing shows through the stairwell
  if (P2.day == 4 && hangObj && (hangObj.vis || hangObj.hid82)) { const up = CAM3.y > 3.6 && !!P2.f.found; hangObj.vis = up; hangObj.hid82 = !up }   // (and not before the door opens: nothing through the crack)
  if (P2.day == 4 && hangObj && hangObj.vis && s && s.objs) { const ps = hangPose(), H = hitoriModel();
    if (ps && H) { hangRoot = M4.mul(M4.tr(ps.x, ps.y, ps.z), M4.ry(ps.yaw)); hangObj.M = hangRoot; s.objs.push(...poseModel(H, ps, { head: true }));
      // a cold light falls on her from the window side, so the shape reads against the dark room
      s.lights = [{ p: M4.pt(hangRoot, [.45, 1.6, -1.0]), c: [1, 1.05, 1.3], r: 4.5 }, ...(s.lights || [])] } }
  return s;
};
// the censoring: right after the 3D picture is put on the screen, the part of it where her body is gets redrawn from a
// tiny copy of itself, so it comes out as big squares
function sight82(p) {   // nothing solid between the camera and p (walls, closed doors, furniture)
  const o = [CAM3.x, CAM3.y, CAM3.z], d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
  for (const b of H3.solids) { if (b.off) continue; let t0 = .02, t1 = .97;
    for (const [k, lo, hi] of [[0, b.x0, b.x1], [1, b.y0, b.y1], [2, b.z0, b.z1]]) { if (Math.abs(d[k]) < 1e-9) { if (o[k] < lo || o[k] > hi) { t0 = 2; break } continue }
      let a = (lo - o[k]) / d[k], c = (hi - o[k]) / d[k]; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) break }
    if (t0 <= t1) return false }
  return true;
}
const MOS81 = document.createElement('canvas'), MOSX81 = MOS81.getContext('2d');
function hangMosaic() {
  if (!hangRoot || sc != 'p2' || P2.scene != 'house') return; const H = hitoriModel(); if (!H) return;
  // v82: the squares and the rope drawn over them are 2D, so they'd show through walls and floors; only draw them when
  // there's a clear line from your eyes to some part of her
  if (CAM3.y < 3.6 || ![[0, .2, 0], [0, H.J.neck[1] * .55, 0], [0, H.J.neck[1], 0], [0, H.J.neck[1] + .6, 0]].some(q => sight82(M4.pt(hangRoot, q)))) return;
  const top = H.J.neck[1] + .3; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
  for (const x of [-.26, .26]) for (const z of [-.2, .2]) for (const y of [-.03, H.J.neck[1] * .5, top]) { const p = proj3(M4.pt(hangRoot, [x, y, z])); if (!p) continue; n++; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) }
  if (n < 6) return; x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H_UI(), Math.ceil(y1));
  const rw = x1 - x0, rh = y1 - y0; if (rw < 2 || rh < 2) return;
  const bs = Math.max(2, (y1 - y0) / 15), cw = Math.max(1, Math.round(rw / bs)), ch = Math.max(1, Math.round(rh / bs)), kx = GLC.width / W, ky = GLC.height / H_UI();
  MOS81.width = cw; MOS81.height = ch; MOSX81.imageSmoothingEnabled = true; MOSX81.imageSmoothingQuality = 'high'; MOSX81.drawImage(GLC, x0 * kx, y0 * ky, rw * kx, rh * ky, 0, 0, cw, ch);
  const sm = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; _drawImage81.call(X, MOS81, 0, 0, cw, ch, x0, y0, rw, rh); X.imageSmoothingEnabled = sm;
  // the rope and the noose are drawn again over the squares, so they stay clear: that's what tells you what this is
  if (!HROPE81) return; const ppm = rh / (top + .03), lw = Math.max(1, ppm * .028);
  const line = (P, w, c) => { const q = P.map(p => proj3(M4.pt(hangRoot, p))); if (q.some(v => !v)) return; X.strokeStyle = c; X.lineWidth = w; X.lineJoin = X.lineCap = 'round'; X.beginPath(); q.forEach((v, i) => i ? X.lineTo(v[0], v[1]) : X.moveTo(v[0], v[1])); X.stroke() };
  const ropeC = 'rgba(176,150,104,.9)', dark = 'rgba(20,16,12,.8)';
  line(HROPE81.ring, lw + 1, dark); line(HROPE81.pts, lw + 1, dark); line([[HROPE81.kn[0], HROPE81.kn[1] - .05, HROPE81.kn[2]], [HROPE81.kn[0], HROPE81.kn[1] + .06, HROPE81.kn[2]]], lw * 1.8 + 1, dark);
  line(HROPE81.ring, lw, ropeC); line(HROPE81.pts, lw, ropeC); line([[HROPE81.kn[0], HROPE81.kn[1] - .05, HROPE81.kn[2]], [HROPE81.kn[0], HROPE81.kn[1] + .06, HROPE81.kn[2]]], lw * 1.8, ropeC);
  X.lineWidth = 1;
}
const H_UI = () => H;   // (H is the screen height; the model above is also called H inside hangMosaic)
const _drawImage81 = X.drawImage;
// (v85: only while Part Two is drawing a frame, so the dream's thousands of drawImage calls don't go through it)
const _hook81 = function (img, a, b, c, d, e, f, g, h) { if (arguments.length == 5) { _drawImage81.call(X, img, a, b, c, d); if (img === GLC) { try { hangMosaic() } catch (er) {} } } else if (arguments.length == 3) _drawImage81.call(X, img, a, b); else _drawImage81.call(X, img, a, b, c, d, e, f, g, h) };
const _xscP2_85 = XSC.p2;
XSC.p2 = function () { X.drawImage = _hook81; try { return _xscP2_85.apply(this, arguments) } finally { X.drawImage = _drawImage81 } };
const _sisterTick80 = sisterTick;
sisterTick = function () {
  _sisterTick80();
  if (hangObj && hangObj.vis) { const ps = hangPose(); if (ps) hangObj.M = M4.mul(M4.tr(ps.x, ps.y, ps.z), M4.ry(ps.yaw)) }   // (the old tick put the rope where the old block hung)
  if (P2.f.found || P2.cut || P2.ui || P2.choice || PL3.y < 2.5) return;
  const hd = H3.doors.find(d => d.id == 'hitori'); if (!hd) return;
  // standing in front of the door (on the landing side), close enough to touch it
  const fx = hd.along == 'z' ? hd.hx - .6 : hd.hx + DOORW / 2, fz = hd.along == 'z' ? hd.hz + DOORW / 2 : hd.hz + .6;
  if (Math.hypot(PL3.x - fx, PL3.z - fz) < .75) { P2.subs = P2.subs.filter(q => q.cb); P2S.found() }
};
const _foundCut80 = CUTS.found;
CUTS.found = function (c) {
  const hd = H3.doors.find(d => d.id == 'hitori'); if (hd) { hd.locked = null; hd.to = 1; hd.a = Math.min(1, Math.max(hd.a, .15) + .04); hd.solid.off = true }
  _foundCut80(c);
};
