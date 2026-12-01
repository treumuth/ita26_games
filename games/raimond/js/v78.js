// ==================== v78 (Part One): baking at the ice cream shop, swimming, fishing in the world ====================
// Like the playground rides, these are small things to do for their own sake. Each one gives something back
// (a snack for battles, a little money) and the friends who are with you join in.

// ---------------------------------------------------------------- new snacks
CONS.cone = { n: 'Homemade Cone', p: 0, heal: 70, d: 'A waffle cone you baked yourself at Coco\'s. Lopsided. Heals 70 HP.' };

// ---------------------------------------------------------------- BAKING at Coco's (the Seashell Café, behind the ICE CREAM sign)
// It all happens in the café itself, top-down, like everything else: a customer comes in and orders at the counter,
// and you walk around the kitchen at the back doing the job. Flour and sugar from the sacks, eggs and milk from the
// fridge, mix it in the bowl on the counter (tap Z), put the batter in the waffle iron and take it out when it's golden
// (it keeps baking while you do other things, so don't forget it), roll the cone on the counter (Z on the seam), two
// scoops from the freezer, and hand it over. The order card in the corner keeps track.
const BAKE_FLAV = [['Strawberry', '#ff8fb0'], ['Mint', '#8ae8c0'], ['Chocolate', '#7a4a30'], ['Vanilla', '#fff4d8']];
const BAKE_WHO = [
  { n: 'Sunburnt Boy', o: [0, 2], say: 'Two scoops! Strawberry, then chocolate on top!', def: { n: 'Boy', sk: '#f0a080', hr: '#6a3a1a', st: 'none', top: '#ff7a3a', bt: '#3a6ab8', a: ['cap'] } },
  { n: 'Lady in a Big Hat', o: [1, 3], say: 'Mint, and vanilla on top, please. In a cone, darling.', def: { n: 'Lady', sk: '#f2c4a0', hr: '#3a2a1a', st: 'long', top: '#ff9ab8', bt: '#ff9ab8', a: ['strawhat', 'dress'] } },
  { n: 'Seagull', o: [2, 0], say: '(It points its beak at the chocolate. Then at the strawberry. Then at you.)', gull: 1 },
  { n: 'Old Man', o: [3, 1], say: 'Vanilla. And mint on top. Like when I was young.', def: { n: 'Old Man', sk: '#e0b090', hr: '#e8e8e8', st: 'bald', top: '#8a8a6a', bt: '#4a4a3a', a: ['beard'] } }];
// where things are in the kitchen (tile coordinates; the furniture is already there, these make it usable)
const BKP = { sacks: [21, 2], fridge: [17, 2], bowl: [20, 2], oven: [18, 2], freezer: [17, 5], cust: [7, 6] };
let BK = null;
const bkPop = (s, e) => { if (BK) BK.pop = { s, t: 0, x: e ? e.x : S.x, y: (e ? e.y : S.y) - 40 } };
function bakeBegin() {
  const w = BAKE_WHO[(Math.random() * BAKE_WHO.length) | 0];
  BK = { w, order: w.o, dry: 0, wet: 0, mixed: 0, carry: null, oven: null, scoops: [], act: null, pop: null, t: 0 };
  const [cx, cy] = BKP.cust; BK.cust = { k: 'obj', kind: 'cust78', x: cx * T + 8, y: cy * T + 14, at: [cx, cy], ev: 'bk_cust', say: [], w };
  E.push(BK.cust); beep(1320, .08);
  D(['|The bell over the door jingles. A customer at the counter.', (w.gull ? '|Seagull: ' : '|' + w.n + ': ') + w.say,
    'Coco:happy|All yours! Flour and sugar in the sacks, eggs and milk in the fridge, bowl on the counter, waffle iron next to the fridge, tubs in the freezer.',
    'Coco:happy|The card in the corner tells you what\'s next. Go go go!']);
}
const bkHas = () => BK && (BK.carry || '');
// the stations
EV.bake = e => {
  if (!BK) return ask(['|Flour, sugar, a mixing bowl, a waffle iron still warm. Coco leans through the kitchen door.', 'Coco:happy|Want to make one yourself? From scratch! A customer\'s due any second.'], ['Let\'s bake!', 'Not now'], i => { if (i == 0) bakeBegin() });
  if (!BK.mixed) { if (!BK.dry || !BK.wet) return bkPop(!BK.dry && !BK.wet ? 'Nothing in the bowl yet.' : !BK.dry ? 'Still need flour and sugar.' : 'Still need eggs and milk.', e);
    BK.act = { k: 'mix', t: 0, n: 0, e }; return }
  if (BK.carry == 'batter') return bkPop('The batter goes in the waffle iron.', e);
  if (BK.carry == 'waffle') { BK.act = { k: 'roll', t: 0, p: 0, e }; return }
  bkPop(BK.carry == 'cone' ? 'Now the freezer.' : BK.carry == 'icecream' ? 'Hand it over at the counter!' : 'The bowl is licked clean.', e);
};
EV.bk_sack = e => { if (!BK) return D(['|Sacks of flour and sugar. One has a little paw print on it.']); if (BK.dry) return bkPop('Got those already.', e); BK.dry = 1; beep(500, .05); beep(700, .05); bkPop('Flour and sugar!', e); BK.puff = { x: e.x, y: e.y - 20, t: 0 } };
EV.bk_fridge = e => { if (!BK) return D(['|The fridge hums. Eggs, milk, a cake with a slice missing.']); if (BK.wet) return bkPop('Got those already.', e); BK.wet = 1; beep(600, .05); beep(800, .05); bkPop('Eggs and milk!', e) };
EV.bk_oven = e => {
  if (!BK) return D(['|A waffle iron, cone-shaped grooves. Still warm.']);
  if (BK.oven) { const h = BK.oven.h; BK.bakeS = h > .62 && h < .8 ? 1 : 0; BK.oven = null; BK.carry = 'waffle'; beep(BK.bakeS ? 900 : 300, .15);
    return bkPop(h < .62 ? 'Too pale... but it\'ll do.' : h < .8 ? 'Golden!' : h < 1 ? 'A bit dark.' : 'Burnt. Oops.', e) }
  if (BK.carry == 'batter') { BK.carry = null; BK.oven = { h: 0 }; beep(300, .2, .5, 'sawtooth'); return bkPop('Sizzle! Take it out when it\'s golden.', e) }
  bkPop(BK.mixed ? 'Nothing to bake.' : 'Mix the batter first.', e);
};
EV.bk_freezer = e => {
  if (!BK) return D(['|A freezer chest. Strawberry, mint, chocolate, vanilla. Someone has drawn a face in the vanilla.']);
  if (BK.carry != 'cone') return bkPop(BK.carry == 'icecream' ? 'Two scoops is plenty!' : 'You need a cone first.', e);
  ask(['|Scoop ' + (BK.scoops.length + 1) + ' of 2. Which flavour?'], [...BAKE_FLAV.map(f => f[0]), 'Not yet'], i => {
    if (i >= 4 || !BK) return; BK.scoops.push(i); beep(700 + BK.scoops.length * 140, .08);
    if (BK.scoops.length >= 2) { BK.carry = 'icecream'; bkPop('Done! Take it to the counter.', e) } else bkPop(BAKE_FLAV[i][0] + '!', e) });
};
EV.bk_cust = e => {
  const w = e.w; if (!BK || BK.carry != 'icecream') return D([(w.gull ? '|Seagull: ' : '|' + w.n + ': ') + (w.gull ? '(It taps the counter with its beak. Patiently. Then less patiently.)' : w.say)]);
  const o = BK.order, sc_ = BK.scoops, scoopS = sc_[0] == o[0] && sc_[1] == o[1] ? 1 : sc_.some(q => o.includes(q)) ? .5 : 0;
  const n = clamp(Math.round((BK.mixS || 0) + (BK.bakeS || 0) + (BK.rollS || 0) + scoopS), 0, 4), pay = [2, 5, 9, 14, 20][n];
  E = E.filter(q => q !== BK.cust); BK = null; beep(880, .2); setTimeout(() => beep(1100, .2), 140);
  bagAdd('cone', 1); addMoney(pay, 1);
  const react = w.gull ? ['(The seagull takes the whole cone in its beak and leaves through the window.)', '(It eats it on the roof. It looks... grateful?)', '(It does a little hop. It eats the scoops first, then the cone.)', '(It closes its eyes while it eats. A seagull at peace.)', '(It drops a shiny bottle cap on the counter as a tip and bows. Do seagulls bow?)'][n]
    : ['...It\'s, um. A very brave cone. Thank you?', 'That\'s not quite what I asked for. But okay!', 'Ooh, not bad!', 'Oh, that\'s lovely! Thank you!', 'This is the best cone I\'ve ever had. Who ARE you?'][n];
  const fr = S.party.filter(i => i != PL).map(i => CH[i].n), who = fr[(Math.random() * fr.length) | 0];
  const lines = [(w.gull ? '|' : '|' + w.n + ': ') + react, 'Coco:happy|' + ['...We can call that one "abstract."', 'It\'s a start!', 'Not bad at all!', 'Lovely work!', 'PERFECT! Want a job?'][n],
    '|' + '★'.repeat(n) + '☆'.repeat(4 - n) + '   Coco gives you a cone for yourself, and $' + pay + ' from the tip jar.', '|You got a Homemade Cone!'];
  if (who) lines.push({ Caroline: 'Caroline:happy|Can you teach me? Mine always come out like a traffic cone.', Steven: 'Steven:happy|I\'m not saying it\'s the best ice cream I\'ve ever had. I\'m just thinking it really loud.', Uku: 'Uku:happy|Dibs on the next one. Dibs. I said dibs.' }[who] || who + ':happy|Yum.');
  if (!S.fl.baked1) { S.fl.baked1 = 1; lines.push('Hitori:happy|...That was actually fun.') }
  D(lines);
};
// the little actions you do standing at the counter (Hitori stays put while you do them)
function bakeAct() {
  const a = BK.act; a.t++; S.moving = false;
  if (a.k == 'mix') { if (ok()) { a.n++; beep(380 + a.n * 22, .03, .3) } S.dir = 3;
    if (a.n >= 16) { BK.mixed = 1; BK.mixS = a.t < 300 ? 1 : 0; BK.carry = 'batter'; BK.act = null; beep(900, .12); bkPop(BK.mixS ? 'Smooth batter!' : 'A bit lumpy, but it\'s batter.', a.e) } return }
  if (a.k == 'roll') { if (a.t > 8) a.p = (a.p + .024) % 2; S.dir = 3;
    if (ok() && a.t > 10) { const p = a.p > 1 ? 2 - a.p : a.p; BK.rollS = Math.abs(p - .5) < .09 ? 1 : 0; BK.carry = 'cone'; BK.act = null; beep(BK.rollS ? 900 : 300, .15); bkPop(BK.rollS ? 'Perfect cone!' : 'A little crooked.', a.e) } }
}
const _wu78b = worldUpdate;
worldUpdate = function () {
  if (BK && S.a != 'b_cafe') BK = null;   // walked out: the customer gives up and goes home
  if (BK && sc == 'world' && !DL && !CHO && !TR) {
    BK.t++; if (BK.pop) BK.pop.t++; if (BK.puff) BK.puff.t++;
    if (BK.oven) { const was = BK.oven.h; BK.oven.h = Math.min(1.3, BK.oven.h + 1 / 900); if (was < .62 && BK.oven.h >= .62) beep(1200, .06); if (was < 1 && BK.oven.h >= 1) { beep(140, .3, .6, 'sawtooth'); bkPop('Something\'s burning!', { x: BKP.oven[0] * T + 8, y: BKP.oven[1] * T + 14 }) } }
    if (BK.act) { bakeAct(); return }
  }
  _wu78b();
};
// drawing: the stations, the customer, what Hitori is carrying, the meters and the little pop-up words
OBJ.bakestation = (x, y) => { const by = y - 8, k = BK && BK.mixed ? 0 : BK ? (BK.dry + BK.wet) : 0, sw = BK && BK.act && BK.act.k == 'mix' ? Math.sin(tick / 2) * 1.5 : 0;
  ell(x, by + 2, 8, 3, '#e8e8f0'); if (k) ell(x, by, 7, 2.5, k == 2 ? '#f6e2a0' : '#fff'); r(x + 3 + sw, by - 9, 1, 9, '#c8c8d0'); ell(x + 3 + sw, by - 10, 2, 3, '#e0e0e8') };
OBJ.bkspot = () => {};
OBJ.freezer78 = (x, y) => { ell(x, y, 15, 3, 'rgba(0,0,0,.25)'); r(x - 14, y - 16, 28, 16, '#dfe8f0'); r(x - 14, y - 16, 28, 2, '#fff'); r(x - 12, y - 14, 24, 7, '#9ab0c0');
  BAKE_FLAV.forEach(([, c], i) => ell(x - 9 + i * 6, y - 11, 2.6, 1.8, c)); r(x - 3, y - 6, 6, 1, '#8a9aa8'); if ((tick >> 5) % 4 == 0) { X.globalAlpha = .5; r(x - 8 + (tick % 32) / 4, y - 20 - (tick % 32) / 8, 2, 1, '#fff'); X.globalAlpha = 1 } };
OBJ.cust78 = (x, y, e) => { const w = e.w; if (!w.gull) return drawChar(w.def, x, y, 0, 0, 1);
  const hop = (tick >> 4) % 5 == 0 ? -2 : 0; ell(x, y, 7, 2, 'rgba(0,0,0,.25)'); ell(x, y - 8 + hop, 7, 6, '#f4f4f4'); ell(x - 1, y - 16 + hop, 4, 4, '#fff'); r(x - 6, y - 17 + hop, 3, 2, '#f0a020'); r(x - 2, y - 18 + hop, 1, 1, '#000'); r(x + 3, y - 10 + hop, 6, 3, '#8a9aa8'); r(x - 2, y - 2, 1, 2, '#f0a020'); r(x + 2, y - 2, 1, 2, '#f0a020') };
function bkIcon(k, x, y) {   // what's in Hitori's hands, drawn just above her head
  if (!k) return; ell(x, y + 6, 7, 2, 'rgba(0,0,0,.2)');
  if (k == 'batter') { ell(x, y + 2, 7, 3, '#e8e8f0'); ell(x, y, 6, 2, '#f6e2a0'); return }
  const cone = c => { X.fillStyle = c; X.beginPath(); X.moveTo(x - 5, y - 2); X.lineTo(x + 5, y - 2); X.lineTo(x, y + 9); X.fill() };
  if (k == 'waffle') { r(x - 7, y - 1, 14, 5, '#d8a050'); for (let i = 0; i < 4; i++) r(x - 6 + i * 4, y - 1, 1, 5, 'rgba(0,0,0,.2)'); return }
  cone('#d8a050'); if (k == 'icecream' && BK) BK.scoops.forEach((q, i) => ell(x, y - 4 - i * 5, 5, 3.5, BAKE_FLAV[q][1]));
}
function bkMeter(x, y, w, v, band, col) { r(x - 1, y - 1, w + 2, 8, '#2a1a1a'); r(x, y, w, 6, '#5a4030'); if (band) r(x + w * band[0], y, w * (band[1] - band[0]), 6, '#f0c060'); if (v != null) r(x + w * clamp(v, 0, 1) - 1, y - 3, 3, 12, col || '#d03030') }
const _xd78 = XDRAW;
XDRAW = function (L, cx, cy, ox, oy) {
  if (_xd78) _xd78(L, cx, cy, ox, oy);
  if (!BK || S.a != 'b_cafe') return;
  const SX = v => Math.round(v - cx + ox), SY = v => Math.round(v - cy + oy);
  if (!HIDEP) L.push({ y: S.y + .2, f: () => bkIcon(BK.carry, SX(S.x), SY(S.y) - 44) });
  L.push({ y: 1e6, f: () => {
    const ov = BK.oven, ox_ = SX(BKP.oven[0] * T + 8), oy_ = SY(BKP.oven[1] * T + 14);
    if (ov) { const h = ov.h, glow = h < .62 ? 'rgba(255,200,90,.35)' : h < .8 ? 'rgba(255,170,40,.55)' : h < 1 ? 'rgba(200,90,20,.5)' : 'rgba(80,40,20,.5)';
      ell(ox_, oy_ - 16, 12, 6, glow); bkMeter(ox_ - 24, oy_ - 50, 48, Math.min(1, h), [.62, .8]);
      const n = h >= 1 ? 3 : 1; for (let i = 0; i < n; i++) { const k = ((tick + i * 20) % 60) / 60; X.globalAlpha = (1 - k) * (h >= 1 ? .8 : .45); ell(ox_ - 4 + i * 4 + Math.sin(k * 6 + i) * 3, oy_ - 30 - k * 24, 3 + k * 4, 2 + k * 3, h >= 1 ? '#4a4a4a' : '#fff'); X.globalAlpha = 1 } }
    const a = BK.act; if (a) { const bx = SX(a.e.x), by = SY(a.e.y);
      if (a.k == 'mix') { bkMeter(bx - 24, by - 54, 48, a.n / 16, null, null); r(bx - 24 + 1, by - 53, 46 * Math.min(1, a.n / 16), 4, '#f0c060'); sU(); txt('Z! Z! Z!', bx / 2, (by - 70) / 2, (tick >> 3) % 2 ? '#fff' : '#ffe9a0', 'center', 7); sW() }
      if (a.k == 'roll') { const p = a.p > 1 ? 2 - a.p : a.p; r(bx - 24, by - 54, 48, 6, '#d8a050'); r(bx - 3, by - 55, 6, 8, '#3a8a3a'); r(bx - 24 + p * 48 - 1, by - 58, 3, 14, '#d03030'); sU(); txt('Z on the green seam!', bx / 2, (by - 72) / 2, '#fff', 'center', 6); sW() } }
    if (BK.puff && BK.puff.t < 30) { const k = BK.puff.t / 30; X.globalAlpha = 1 - k; for (let i = 0; i < 5; i++) ell(SX(BK.puff.x) + Math.cos(i * 1.3) * k * 14, SY(BK.puff.y) - k * 10 + Math.sin(i * 1.3) * k * 6, 3 + k * 3, 2 + k * 2, '#fff'); X.globalAlpha = 1 }
    const pp = BK.pop; if (pp && pp.t < 90) { sU(); X.globalAlpha = Math.min(1, (90 - pp.t) / 20); const w2 = tw(pp.s, 6) + 8, px = SX(pp.x) / 2, py = Math.max(4, SY(pp.y) / 2 - Math.min(5, pp.t / 5)); r(px - w2 / 2, py - 1, w2, 9, 'rgba(0,0,0,.8)'); txt(pp.s, px, py, '#fff', 'center', 6); X.globalAlpha = 1; sW() }
  } });
};
// the order card, top left, ticking off as you go
const _hud78 = drawHUD;
drawHUD = function (cx, cy) {
  _hud78(cx, cy);
  if (!BK || S.a != 'b_cafe' || DL) return;
  const b = BK, steps = [['Flour & sugar', 'the sacks', b.dry], ['Eggs & milk', 'the fridge', b.wet], ['Mix it', 'the bowl', b.mixed], ['Bake it', 'the waffle iron', b.carry == 'waffle' || b.carry == 'cone' || b.carry == 'icecream'],
    ['Roll the cone', 'the counter', b.carry == 'cone' || b.carry == 'icecream'], ['Two scoops', 'the freezer', b.carry == 'icecream'], ['Serve it', 'the customer', 0]];
  // flour and eggs can be fetched in either order; the step shown is the first one not done yet
  const cur = steps.findIndex(s_ => !s_[2]), st = steps[cur], x = 4, y = 4, w = 124, h = 30;
  if (typeof chalkBox == 'function') chalkBox(x, y, w, h); else r(x, y, w, h, '#000');
  txt(b.w.n + ':', x + 5, y + 3, '#ffe9a0', 'left', 5);
  let fx = x + 7 + tw(b.w.n + ':', 5) + 3; b.order.forEach((q, i) => { ell(fx + 2, y + 6, 2.6, 2, BAKE_FLAV[q][1]); txt(BAKE_FLAV[q][0], fx + 6, y + 3.5, '#ddd', 'left', 4.5); fx += tw(BAKE_FLAV[q][0], 4.5) + 12 });
  txt('▸ ' + st[0] + '  (' + st[1] + ')', x + 5, y + 12, '#fff', 'left', 5.5);
  for (let i = 0; i < steps.length; i++) r(x + w - 4 - (steps.length - i) * 5, y + 23, 3, 3, steps[i][2] ? '#7ac87a' : i == cur ? '#fff' : '#4a4a58');
  if (b.oven) { const hot = b.oven.h; txt(hot >= 1 ? 'Waffle iron: burning!' : hot >= .62 ? 'Waffle iron: golden, take it out!' : 'Waffle iron: baking...', x + 5, y + 21, hot >= 1 ? '#ff6a5a' : hot >= .62 ? '#ffd040' : '#c8a070', 'left', 4.5) }
};
if (AREAS.b_cafe) AREAS.b_cafe.ents.push(
  obj('bakestation', BKP.bowl[0], BKP.bowl[1], [], { ev: 'bake', walk: 1 }),
  obj('bkspot', BKP.sacks[0], BKP.sacks[1], [], { ev: 'bk_sack', walk: 1 }),
  obj('bkspot', BKP.fridge[0], BKP.fridge[1], [], { ev: 'bk_fridge', walk: 1 }),
  obj('bkspot', BKP.oven[0], BKP.oven[1], [], { ev: 'bk_oven', walk: 1 }),
  obj('freezer78', BKP.freezer[0], BKP.freezer[1], [], { ev: 'bk_freezer', bw: 13 }));

// ---------------------------------------------------------------- FISHING, in the world (it used to open a separate panel)
// You stand at the fishing spot and cast; the line goes out to a bobber on the water in front of you. The bite and the
// reeling meter show up right above Hitori's head.
const _fishEv78 = EV.fish;
EV.fish = e => { _fishEv78(e); if (!FG) return;
  const dirs = [[0, -1, 3], [0, 1, 0], [-1, 0, 1], [1, 0, 2]]; let best = [0, -40, 3];
  for (const [dx, dy, d] of dirs) { let hitW = 0; for (let k = 1; k <= 4 && !hitW; k++) if (tileAt(S.x + dx * k * T, S.y - 4 + dy * k * T) == 2) hitW = k; if (hitW) { best = [dx * (hitW + 2) * T, dy * (hitW + 2) * T - 4, d]; break } }
  FG.bx = S.x + best[0]; FG.by = S.y + best[1]; S.dir = best[2]; S.moving = false };
XSC.fish = function () {
  const f = FG; if (!f) { sc = 'world'; return } f.t++;
  if (esc() || hit.KeyX) { FG = null; sc = 'world'; return }
  if (f.ph == 'wait') { if (ok()) { f.ph = 'miss'; f.t = 0; f.why = 'Too early! The fish swam off.' } else if (f.t > f.wait) { f.ph = 'bite'; f.t = 0; beep(1200, .06); beep(900, .06) } }
  else if (f.ph == 'bite') { if (ok()) { f.ph = 'reel'; f.t = 0; const tb = FISHT[f.tier]; let r_ = Math.random(); f.fish = tb.find(q => (r_ -= q[2]) < 0) || tb[0]; f.sp = 1.4 + tb.indexOf(f.fish) * .45 } else if (f.t > 36) { f.ph = 'miss'; f.t = 0; f.why = 'Too slow. Something nibbled the bait clean off.' } }
  else if (f.ph == 'reel') { f.nx += f.nd * f.sp; if (f.nx < 0 || f.nx > 120) { f.nd *= -1; f.nx = clamp(f.nx, 0, 120) }
    if (ok()) { if (f.nx >= f.zx && f.nx <= f.zx + f.zw) { f.hits++; beep(700 + f.hits * 150, .07); f.zx = 6 + Math.random() * (114 - f.zw); f.zw = Math.max(14, f.zw - 4); if (f.hits >= 3) { f.ph = 'got'; f.t = 0; S.money = money() + f.fish[1]; S.fishN = (S.fishN || 0) + 1; beep(1320, .1) } } else { f.miss++; beep(150, .15); shake = 4; if (f.miss >= 2) { f.ph = 'miss'; f.t = 0; f.why = 'The line snaps! It got away.' } } } }
  else if ((f.ph == 'got' || f.ph == 'miss') && f.t > 20 && ok()) { FG = null; sc = 'world'; return }
  sU(); drawWorld(); const xs = () => X.stroke(), xb = () => X.beginPath();
  sW(); const px = S.x - CAM.x, py = S.y - CAM.y, bx = FG.bx - CAM.x, by = FG.by - CAM.y + (f.ph == 'bite' ? 3 + Math.sin(f.t) * 2 : Math.sin(tick / 15) * 1.5);
  const side = S.dir == 1 ? -1 : 1, tipx = px + side * 14, tipy = py - 38;
  X.strokeStyle = '#6a4a2a'; X.lineWidth = 2; xb(); X.moveTo(px + side * 4, py - 16); X.lineTo(tipx, tipy); xs();
  X.strokeStyle = 'rgba(240,235,220,.9)'; X.lineWidth = 1; xb(); X.moveTo(tipx, tipy); X.quadraticCurveTo((tipx + bx) / 2, Math.min(tipy, by) - 10, bx, by); xs();
  r(bx - 3, by - 4, 6, 4, '#e8283a'); r(bx - 3, by, 6, 3, '#fff');
  X.strokeStyle = 'rgba(255,255,255,' + (.5 + .3 * Math.sin(tick / 8)).toFixed(2) + ')'; xb(); X.ellipse(bx, by + 3, 8 + (tick / 4) % 6, 3, 0, 0, 6.283); xs();
  if (f.ph == 'bite') { r(bx - 3, by - 26, 6, 13, '#fff'); r(bx - 1, by - 24, 2, 7, '#e8283a'); r(bx - 1, by - 15, 2, 2, '#e8283a') }
  sU(); const ux = px / 2, uy = py / 2 - 30;
  const lab = f.ph == 'wait' ? 'Wait for a bite...' : f.ph == 'bite' ? 'NOW! Z!' : f.ph == 'reel' ? 'Z in the green (' + f.hits + '/3)' : '';
  if (lab) { const w2 = tw(lab, 6) + 10; r(ux - w2 / 2, uy - 12, w2, 10, 'rgba(0,0,0,.75)'); txt(lab, ux, uy - 11, f.ph == 'bite' ? '#ffe9a0' : '#fff', 'center', 6) }
  if (f.ph == 'reel') { const rx = ux - 30; r(rx - 1, uy, 62, 6, '#fff'); r(rx, uy + 1, 60, 4, '#2a1a2a'); r(rx + f.zx / 2, uy + 1, f.zw / 2, 4, '#3ac85a'); r(rx + f.nx / 2 - .5, uy - 1, 1.5, 8, '#ffd23c'); for (let i = 0; i < 2; i++) r(rx + 64 + i * 4, uy + 1, 3, 4, i < f.miss ? '#e8283a' : '#3a3a4a') }
  if (f.ph == 'got' || f.ph == 'miss') { const l1 = f.ph == 'got' ? 'Caught: ' + f.fish[0] + '!' : f.why, l2 = f.ph == 'got' ? (FISHJOKE[f.fish[0]] || ('Sold to a passing cat for $' + f.fish[1] + '.')) : '';
    const w2 = Math.max(tw(l1, 7), tw(l2, 5.5)) + 14, yy = uy - 28; if (typeof chalkBox == 'function') chalkBox(ux - w2 / 2, yy, w2, l2 ? 24 : 14); else r(ux - w2 / 2, yy, w2, 24, '#000');
    txt(l1, ux, yy + 3, f.ph == 'got' ? '#ffe9a0' : '#f99', 'center', 7); if (l2) txt(l2, ux, yy + 14, '#ddd', 'center', 5.5) }
  txt('Z: reel   X: stop fishing', W / 2, H - 9, 'rgba(255,255,255,.6)', 'center', 5);
};

// ---------------------------------------------------------------- SWIMMING at the beach resort (the open beach, the pier, the rooftop pool)
const SWIM = { on: 0 };
const SWIM_IN = { b_shore: 1, b_roof: 1 };   // the open beach and the rooftop pool (not the Old Pier: that water is deep and dark)
function swimArea() { return !!S && !!SWIM_IN[S.a] }
function tileAt(px, py) { const mp = areaMap(S.a), x = px / T | 0, y = py / T | 0; if (x < 0 || y < 0 || x >= mp.w || y >= mp.h) return -1; return mp.t[y * mp.w + x] }
const _solid78 = solid;
solid = function (px, py) { if (SWIM.on && tileAt(px, py) == 2) return false; return _solid78(px, py) };
const _canMove78 = canMove;
canMove = function (nx, ny) { SWIM.on = sc == 'world' && swimArea() ? 1 : 0; try { return _canMove78(nx, ny) } finally { SWIM.on = 0 } };
const inWater = (x, y) => sc == 'world' && swimArea() && tileAt(x, y - 2) == 2;
// drawChar gets screen coordinates; the camera turns them back into the world
// in the water you're drawn from the shoulders up, with a ring of ripples round you
const _drawChar78 = drawChar;
drawChar = function (def, x, y, d, f, ...rest) {
  if (!S || !inWater(x + CAM.x, y + CAM.y)) return _drawChar78(def, x, y, d, f, ...rest);
  const bob = Math.round(Math.sin(tick / 14 + x) * 1), wl = y - 13 + bob;
  X.save(); X.beginPath(); X.rect(x - 40, wl - 60, 80, 60); X.clip(); _drawChar78(def, x, y + 4 + bob, d, f, ...rest); X.restore();
  X.lineWidth = 1; for (const [rx, ry, a] of [[9 + Math.sin(tick / 9) * 1.5, 2.5, .85], [14 + ((tick / 3) % 8), 4 + ((tick / 3) % 8) * .3, .5 * (1 - ((tick / 3) % 8) / 8)]]) { X.strokeStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; X.beginPath(); X.ellipse(x, wl, rx, ry, 0, 0, 6.283); X.stroke() }
};
const _worldUpdate78 = worldUpdate;
worldUpdate = function () {
  _worldUpdate78();
  if (!S || sc != 'world' || DL || CHO) return;
  if (inWater(S.x, S.y)) { if (S.moving && tick % 18 == 0) beep(180 + Math.random() * 60, .05, .15);
    if (!S.fl.swam) { S.fl.swam = 1; const fr = S.party.filter(i => i != PL).map(i => CH[i].n);
      D(['Hitori:happy|The water\'s warm. Like a bath someone forgot about.', ...(fr.includes('Caroline') ? ['Caroline:happy|CANNONBALL!'] : []), ...(fr.includes('Steven') ? ['Steven:neutral|I\'ll stay where it\'s shallow. I\'m guarding the towels.'] : []), ...(fr.includes('Uku') ? ['Uku:happy|Race you to the buoy. There\'s no buoy. Race you anyway.'] : [])]) } }
};

// ---------------------------------------------------------------- a few more things to look at and touch
OBJ.bottle78 = (x, y) => { r(x - 3, y - 4, 7, 3, '#7ac8a0'); r(x + 4, y - 4, 2, 2, '#c8a070'); r(x - 2, y - 4, 2, 1, '#e8fff0'); r(x - 6, y - 1, 12, 1, 'rgba(0,0,0,.15)') };
const MORE78 = {
  b_shore: [obj('spot78', 8, 21, ['|Someone wrote names in the sand with a stick. The tide has been nibbling at them. Yours is still there.'], { inv: 1 }), obj('bottle78', 50, 16, ['|A bottle half-buried in the sand. Inside, a note: "Wish you were here." No name. No address.'], { walk: 1 })],
};
for (const k in MORE78) if (AREAS[k]) AREAS[k].ents.push(...MORE78[k]);

// ==================== v80/v81: pointers ====================
// 1) Every activity (baking, fishing, swimming, the playground rides, arcade cabinets, slots, the piano, the easel) has
//    a little floating card over it, drawn the same way as the notebook that floats over someone with a quest for you,
//    with a tiny picture of the activity on it instead of the notebook's lines. No words. When one is in the area but
//    off the screen, a small arrow at the edge of the screen (with the same little card) points the way to it.
// 2) While you're baking, a big bouncing arrow sits over the place you need to go next (and points from the edge of the
//    screen when it's off it).
const ACT80 = { bake: 'bake', fish: 'fish', swing: 'ride', slide: 'ride', seesaw: 'ride', mgr: 'ride', hop: 'ride', arc: 'arc', slots: 'slots', piano: 'piano', meme: 'draw' };
const SWIMSPOT80 = { b_shore: [30, 27], b_roof: [20, 9] };
function acts80() {
  const out = []; if (!S || !E) return out;
  for (const e of E) if (e.k == 'obj' && ACT80[e.ev] && !(BK && e.ev == 'bake')) out.push({ x: e.x, y: e.y, n: ACT80[e.ev] });
  const sp = SWIMSPOT80[S.a]; if (sp && !inWater(S.x, S.y)) out.push({ x: sp[0] * T + 8, y: sp[1] * T + 14, n: 'swim' });
  return out;
}
// the card: the quest notebook's frame (dark edge, white border, cream page, a little stalk under it), with a picture
function actMark(x, y, k, still) {
  const yy = y + (still ? 0 : Math.round(Math.sin(tick / 14 + x * .1) * 2)), o = '#1a1420';
  r(x - 7, yy - 9, 14, 11, o); r(x - 6, yy - 8, 12, 9, '#fff'); r(x - 5, yy - 7, 10, 7, '#f4e8c0'); r(x - 1, yy + 2, 2, 2, o);
  const P = (dx, dy, w, h, c) => r(x + dx, yy + dy, w, h, c);
  if (k == 'bake') { P(-2, -7, 4, 2, '#ff8fb0'); P(-1, -8, 2, 1, '#ff8fb0'); P(-2, -5, 4, 1, '#c88a40'); P(-1, -4, 2, 2, '#c88a40'); P(0, -2, 1, 1, '#c88a40') }
  else if (k == 'fish') { P(-4, -5, 6, 3, '#4a7ab0'); P(-3, -6, 4, 1, '#4a7ab0'); P(-3, -2, 4, 1, '#4a7ab0'); P(2, -6, 1, 5, '#4a7ab0'); P(3, -7, 1, 2, '#4a7ab0'); P(3, -3, 1, 2, '#4a7ab0'); P(-3, -5, 1, 1, '#fff') }
  else if (k == 'swim') { for (const [dy, c] of [[-6, '#3a8ab8'], [-3, '#5ab0d8']]) { P(-4, dy, 2, 1, c); P(-2, dy - 1, 2, 1, c); P(0, dy, 2, 1, c); P(2, dy - 1, 2, 1, c) } }
  else if (k == 'ride') { P(-1, -7, 2, 6, '#e0a020'); P(-4, -5, 8, 2, '#e0a020'); P(-3, -2, 2, 1, '#e0a020'); P(1, -2, 2, 1, '#e0a020') }
  else if (k == 'arc') { P(-4, -3, 8, 2, '#c84a5a'); P(0, -6, 1, 3, '#3a3a40'); P(-1, -7, 2, 2, '#e83a3a'); P(2, -5, 2, 1, '#3a8ad8') }
  else if (k == 'slots') { P(-4, -6, 2, 4, '#e83a3a'); P(-1, -6, 2, 4, '#e0a020'); P(2, -6, 2, 4, '#3ab85a') }
  else if (k == 'piano') { P(-4, -6, 8, 5, '#fff'); for (let i = 0; i < 4; i++) P(-4 + i * 2 + 1, -6, 1, 3, '#2a2a30'); P(-4, -2, 8, 1, '#c8c0b0') }
  else if (k == 'draw') { P(-3, -3, 2, 2, '#e83a3a'); P(-1, -5, 2, 2, '#a07040'); P(1, -7, 2, 2, '#a07040') }
}
function bkTargets80() {   // where to go next while baking
  if (!BK || S.a != 'b_cafe') return [];
  const at = k => ({ x: BKP[k][0] * T + 8, y: BKP[k][1] * T + 14, k }), b = BK, c = b.carry;
  if (b.act) return [];
  if (c == 'icecream') return [{ x: b.cust.x, y: b.cust.y, k: 'cust' }];
  if (c == 'cone') return [at('freezer')];
  if (c == 'waffle') return [at('bowl')];
  if (c == 'batter' || b.oven) return [at('oven')];
  if (!b.mixed && b.dry && b.wet) return [at('bowl')];
  return [...(!b.dry ? [at('sacks')] : []), ...(!b.wet ? [at('fridge')] : [])];
}
function arrow80(x, y, ang, s, col) {   // a filled triangle pointing along ang (UI units)
  const c = Math.cos(ang), n = Math.sin(ang); X.fillStyle = '#000'; X.beginPath(); X.moveTo(x + c * (s + 1.8), y + n * (s + 1.8)); X.lineTo(x - c * s * .85 - n * (s * .62 + 1.1), y - n * s * .85 + c * (s * .62 + 1.1)); X.lineTo(x - c * s * .85 + n * (s * .62 + 1.1), y - n * s * .85 - c * (s * .62 + 1.1)); X.fill();
  X.fillStyle = col; X.beginPath(); X.moveTo(x + c * s, y + n * s); X.lineTo(x - c * s * .7 - n * s * .62, y - n * s * .7 + c * s * .62); X.lineTo(x - c * s * .7 + n * s * .62, y - n * s * .7 - c * s * .62); X.fill();
}
function edge80(wx, wy, kind, col) {   // off screen: an arrow at the edge of the screen pointing at it, with its little card beside it
  const ux = (wx - CAM.x) / 2, uy = (wy - 20 - CAM.y) / 2; if (ux > 4 && ux < W - 4 && uy > 4 && uy < H - 4) return false;
  const cx = W / 2, cy = H / 2, ang = Math.atan2(uy - cy, ux - cx), k = Math.min((W / 2 - 12) / Math.abs(Math.cos(ang) || 1e-6), (H / 2 - 12) / Math.abs(Math.sin(ang) || 1e-6));
  const ax = cx + Math.cos(ang) * k, ay = cy + Math.sin(ang) * k, pulse = 1 + Math.sin(tick / 8) * .15;
  arrow80(ax, ay, ang, 5 * pulse, col);
  if (kind) { const lx = clamp(ax - Math.cos(ang) * 11, 6, W - 6), ly = clamp(ay - Math.sin(ang) * 10 + 2, 7, H - 3); X.save(); X.translate(lx, ly); X.scale(.6, .6); actMark(0, 0, kind, 1); X.restore() }
  return true;
}
const _xd80 = XDRAW;
XDRAW = function (L, cx, cy, ox, oy) {
  if (_xd80) _xd80(L, cx, cy, ox, oy);
  if (!S || HIDEP || (typeof RIDE != 'undefined' && RIDE)) return;
  // the activity cards, in the world like the quest notebook
  // (v84: the cards themselves are drawn with the HUD, over the treetops and roofs, so a canopy never hides one)
  // the next step while baking: a big gold arrow bouncing over it
  L.push({ y: 2e6, f: () => { sU();
    for (const t of bkTargets80()) { const ux = (t.x - cx) / 2, uy = (t.y - cy) / 2 - (t.k == 'cust' ? 26 : 20) - Math.abs(Math.sin(tick / 9)) * 4;
      if (ux > 0 && ux < W && uy > 0 && uy < H) arrow80(ux, uy, Math.PI / 2, 5, '#ffd23c') }
    sW() } });
};
const _hud80 = drawHUD;
drawHUD = function (cx, cy) {
  _hud80(cx, cy);
  if (!S || DL || CHO || TR || HIDEP || (typeof RIDE != 'undefined' && RIDE)) return;
  for (const a of acts80()) { if (Math.hypot(S.x - a.x, S.y - a.y) < 30) continue; const ux = Math.round((a.x - cx) / 2), uy = Math.round((a.y - cy - 38) / 2); if (ux < -10 || ux > W + 10 || uy < -10 || uy > H + 10) continue;
    X.save(); X.translate(ux, uy); X.scale(.5, .5); actMark(0, 0, a.n); X.restore() }
  const bt = bkTargets80(); if (bt.length) { for (const t of bt) edge80(t.x, t.y, null, '#ffd23c'); return }
  const acts = acts80().filter(a => { const ux = (a.x - CAM.x) / 2, uy = (a.y - 20 - CAM.y) / 2; return ux < 4 || ux > W - 4 || uy < 4 || uy > H - 4 }).sort((a, b) => Math.hypot(S.x - a.x, S.y - a.y) - Math.hypot(S.x - b.x, S.y - b.y)).slice(0, 3);
  for (const a of acts) edge80(a.x, a.y, a.n, '#f4e8c0');
};
