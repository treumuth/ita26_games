// ==================== PART TWO v78: fixes and new things ====================
// ---------------------------------------------------------------- going to sleep: she lies down in her own bed
// (the old version flew the camera to where the bed was on the first floor plan, which is a corner now)
CUTS.sleep = function (c) {
  const t = ++c.t;
  if (t == 1) { const I = H3.inter.find(i => i.id == 'bed'), b = I ? I.box : [PL3.x - .5, 3, PL3.z - 1, PL3.x + .5, 3.7, PL3.z + 1]; c.from = [CAM3.x, CAM3.y, CAM3.z, CAM3.yaw, CAM3.pitch];
    c.head = [(b[0] + b[3]) / 2, b[1] + .82, b[5] - .42]; c.yaw = 0; P2.hideBody = 1; P2.wantLock = false }   // the pillow is at the headboard end (+z); lying there you face the foot of the bed
  const k = ease3(clamp((t - 10) / 110, 0, 1));
  CAM3.x = c.from[0] + (c.head[0] - c.from[0]) * k; CAM3.y = c.from[1] + (c.head[1] - c.from[1]) * k; CAM3.z = c.from[2] + (c.head[2] - c.from[2]) * k;
  const dy = Math.atan2(Math.sin(c.yaw - c.from[3]), Math.cos(c.yaw - c.from[3])); CAM3.yaw = c.from[3] + dy * k;
  CAM3.pitch = c.from[4] + (.95 - c.from[4]) * ease3(clamp((t - 60) / 120, 0, 1));   // on her back, looking up at the ceiling
  CAM3.roll = Math.sin(clamp((t - 60) / 120, 0, 1) * HP) * .12;
  if (t > 150 && t < 260 && t % 50 == 0) P2.blink = .7; else if (t < 260) P2.blink = Math.max(0, (P2.blink || 0) - .05);   // a few slow blinks
  if (t > 260) P2.blink = Math.min(1, (t - 260) / 60);
  if (t == 380) { AMB3.stop(); CAM3.roll = 0; p2Stage(c.next || 'dealer') }
};
// ---------------------------------------------------------------- doors are solid however far open they are
// (a closed door had a box; an open one had nothing, so you could walk straight through the swung-open leaf)
function doorLeafDist(d, x, z) {
  const ang = (d.along == 'x' ? 0 : -HP) + d.a * d.swing * HP, L = DOORW - .03, ex = d.hx + Math.cos(ang) * L, ez = d.hz - Math.sin(ang) * L;
  const vx = ex - d.hx, vz = ez - d.hz, k = clamp(((x - d.hx) * vx + (z - d.hz) * vz) / (vx * vx + vz * vz), 0, 1);
  return Math.hypot(x - (d.hx + vx * k), z - (d.hz + vz * k));
}
const _solidHit78 = solidHit;
solidHit = function (x, z, y, r, sol) {
  const b = _solidHit78(x, z, y, r, sol); if (b) return b;
  if (typeof H3 == 'undefined' || !H3.doors || sol !== H3.solids) return null;
  for (const d of H3.doors) { if (d.a < .15 || Math.abs(y - d.y) > 1.5) continue;
    const dn = doorLeafDist(d, x, z); if (dn < r + .05 && dn <= doorLeafDist(d, PL3.x, PL3.z) + 1e-4) return d.solid }   // (you can always step away from a leaf that swung into you)
  return null;
};
// ---------------------------------------------------------------- quiet on the days that are okay
// Day 1 and the normal day had someone walking about and whispering in the background the whole time. Now: the normal
// day (day 2) has none of it; day 1 only now and then a footstep somewhere in the house (the neighbours?), no
// whispering; the bad day keeps all of it. (Scripted moments still happen where the story puts them.)
const _stage78 = p2Stage;
p2Stage = function (st) {
  const r = _stage78.apply(this, arguments);
  if (P2.day == 1) P2.amb = { foot: 4200, whisper: 0 }; else if (P2.day == 2) P2.amb = { foot: 0, whisper: 0 };
  if (P2.out2) { P2.out2 = 0; if (typeof H3 != 'undefined') for (const b of H3.solids) { if (b.outer) b.off = false; if (b.outdoor || b.gate) b.off = !P2.outside } }
  return r;
};
// ---------------------------------------------------------------- the power cut (night 1)
// When she goes to lie down on the first night, the power goes: the lights, the fridge, the whole street. The fuse box
// is outside, on the side of the house. With her phone's torch she goes down, out of the front door for the first time
// in weeks, round the side of the house in the dark, and flips it back on. Then she stands in the garden for a minute.
const OUT78 = { fuse: [-.12, 1.3, 3.0], gate: [7.9, 9.5] };
function outageBuild() {
  if (H3.extra.fusebox) return; const mb = new MB();
  lRaw(() => {
    // the fuse box on the west wall, a little light on its front, and the meter
    mb.box('darkplastic', -.2, 1.0, 2.7, -.06, 1.6, 3.3, { bev: .02 }); mb.box('chrome', -.205, 1.05, 2.75, -.2, 1.55, 3.25);
    mb.box('white', -.21, 1.52, 3.18, -.205, 1.55, 3.22, { col: [1, .3, .2, 1] }); mb.box('darkplastic', -.16, .4, 3.6, -.06, .8, 3.9);
    // a hedge round the garden, with a gap for the gate at the front
    const hedge = (x0, z0, x1, z1) => { mb.box('leaf', x0, -.02, z0, x1, 1.3, z1, { bev: .15, us: .8, col: [.12, .2, .13, 0] }); hs(x0, -.1, z0, x1, 2, z1).outdoor = 1 };
    hedge(-6.2, -7.6, -5.6, 18.2); hedge(22.4, -7.6, 23, 18.2); hedge(-6.2, -7.8, 23, -7.3);
    hedge(-6.2, 17.8, OUT78.gate[0], 18.3); hedge(OUT78.gate[1], 17.8, 23, 18.3);
    H3.extra.gate = single(m => { m.box('dwood', OUT78.gate[0], 0, 18.0, OUT78.gate[1], 1.1, 18.08); for (let x = OUT78.gate[0] + .1; x < OUT78.gate[1]; x += .2) m.box('dwood', x, 0, 17.98, x + .08, 1.18, 18.1) }); H3.extra.gate.vis = false;
    hs(OUT78.gate[0], -.1, 17.9, OUT78.gate[1], 2, 18.2).gate = 1;   // the gate (shut, only while you're out there at night)
    // a path from the front door to the gate, and stepping stones round the west side to the fuse box
    mb.box('cwalk', OUT78.gate[0] + .1, -.015, 14.1, OUT78.gate[1] - .1, -.005, 17.9, { skip: 'nsewb', us: 1 });
    for (let z = 13.6; z > 2.6; z -= .9) mb.box('cwalk', -1.6, -.015, z - .3, -.9, -.005, z + .3, { skip: 'nsewb' });
    // a bench, the bins, a tree
    mb.box('dwood', 18, 0, 15.5, 20, .45, 16); mb.box('darkplastic', 17.2, 0, 1.2, 17.9, 1.1, 1.9); mb.box('darkplastic', 17.2, 0, 2.1, 17.9, 1.1, 2.8);
    mb.box('dwood', -3.3, 0, 9.9, -2.9, 3, 10.3); mb.box('leaf', -4.6, 2.5, 8.6, -1.6, 4.8, 11.6, { bev: .6, col: [.1, .17, .11, 0] });
  });
  H3.extra.fusebox = mb.build();
  lRaw(() => { inter('fusebox', [-.4, .9, 2.6, -.04, 1.7, 3.4], 'Fuse box', () => P2S.fuse()); inter('gate', [OUT78.gate[0], 0, 17.8, OUT78.gate[1], 1.3, 18.3], 'Gate', () => say3(P2.out2 ? ['Hitori|Not out there. Not tonight. Just the fuse box.'] : ['Hitori|...'])) });
  // the boundary boxes that kept you inside the walls: switched off while you're out in the garden
  for (const b of H3.solids) if (b.y0 == -5 && b.y1 == 10) b.outer = 1;
}
function outageOn() { return P2.f && P2.f.outage == 1 }
const _buildHouse78 = buildHouse;
buildHouse = function () { _buildHouse78(); outageBuild(); for (const b of H3.solids) if (b.outdoor || b.gate) b.off = !P2.out2 && !P2.outside };
// going out and coming back in by the front door
function goOut(out) {
  P2.cut = { k: 'goout', t: 0, out };
}
CUTS.goout = function (c) {
  const t = ++c.t;
  if (t == 1) { P2.fadeTo = 1; SFXN.doorOpen && SFXN.doorOpen([8.7, 1, HOUSE_D - .2]) }
  if (t == 34) { const fd = H3.inter.find(i => i.id == 'frontdoor'), x = fd ? (fd.box[0] + fd.box[3]) / 2 : 8.7;
    P2.out2 = c.out ? 1 : 0; P2.outside = c.out ? 1 : 0; H3.ext.vis = !!c.out; P2.hideBody = 0; H3.extra.gate.vis = !!c.out;
    for (const b of H3.solids) { if (b.outer) b.off = !!c.out; if (b.outdoor || b.gate) b.off = !c.out }
    PL3.x = x; PL3.y = 0; PL3.z = c.out ? HOUSE_D + .7 : HOUSE_D - .8; CAM3.yaw = c.out ? Math.PI : 0; CAM3.pitch = 0; SFXN.doorClose && SFXN.doorClose([x, 1, HOUSE_D - .2], .4) }
  if (t == 40) P2.fadeTo = 0;
  if (t == 60) { P2.cut = null;
    if (c.out && !P2.f.outSaid) { P2.f.outSaid = 1; say3(['|Cold air. The street is dark too, all the way down. Only the towers in the distance are still lit.', 'Hitori|...When did I last go outside?', 'Hitori|The fuse box is round the side. The left side. I think.']) } }
};
// the front door: out during the power cut, back in after; otherwise what it always did
const _frontFn78 = () => { const fd = H3.inter.find(i => i.id == 'frontdoor'); if (fd && !fd.fn78) { const orig = fd.on; fd.fn78 = 1;
  fd.on = function () { if (P2.out2) return goOut(false); if (outageOn() && P2.day == 1) return goOut(true); return orig.apply(this, arguments) } } };
P2S.fuse = function () {
  if (!outageOn()) return say3(P2.out2 ? ['|The fuse box hums. Everything\'s on.'] : ['|The fuse box. Everything\'s on.']);
  P2.f.outage = 2; try { SFXN.lightSwitch() } catch (e) {} try { AMB3.start(false) } catch (e) {}
  P2.objective = 'Go back inside and go to bed.';
  say3(['|She pulls the main switch down and pushes it back up. A clunk. The house lights up behind every window.', '|Across the street, nothing. Only her house.', 'Hitori|...Huh. Just us, then.',
    '|She stays out a little longer. Somewhere a car goes past. The air smells like rain.', 'Hitori|It\'s... nice out here, actually.', 'Hitori|I forgot it could be nice.']);
};
// lying down on night 1 brings the power cut first
const _bed78 = P2S.bed;
P2S.bed = function () {
  if (P2.day == 1 && P2.f.polaroids && !P2.f.outage) {
    P2.f.outage = 1; outageBuild(); _frontFn78();
    try { SFXN.lightSwitch() } catch (e) {} AMB3.stop && AMB3.stop();
    P2.objective = 'The power\'s out. The fuse box is outside, on the side of the house.';
    return say3(['|A pop somewhere in the walls. Every light in the house goes out at once. The fridge stops humming.', 'Hitori|...', 'Hitori|Of course. Of course it does.',
      'Hitori|The fuse box is outside. Round the side.', 'Hitori|...Phone torch. Okay. Okay.']);
  }
  if (P2.day == 1 && outageOn()) return say3(['Hitori|Not in the pitch dark. I\'d just lie here listening to it.', 'Hitori|Fuse box first.']);
  if (P2.out2) return;
  return _bed78.apply(this, arguments);
};
const _computer78 = P2S.computer;
P2S.computer = function () { if (outageOn()) return say3(['|The screen is dead. No power.']); return _computer78.apply(this, arguments) };
// the lights: off during the cut (only the phone's torch), the city's own lights when you're outside
const _scene78 = houseScene;
houseScene = function () {
  const s = _scene78(); if (!s || P2.scene != 'house') return s;
  const torch = () => { const f = camFwd(); return { p: [CAM3.x + f[0] * 1.1, CAM3.y + f[1] * 1.1 - .1, CAM3.z + f[2] * 1.1], c: [.95, .97, 1], r: 7 } };
  if (H3.extra.neon) H3.extra.neon.vis = !outageOn();   // the LED strips are mains-powered too
  if (H3.extra.basementLit) H3.extra.basementLit.vis = !outageOn();
  if (outageOn() && !P2.out2) { s.lights = [torch()]; s.amb = [.03, .03, .045] }
  if (P2.out2) { s.lights = [torch(), ...(P2.f.outage == 2 ? [{ p: [8.7, 2.5, 14.8], c: [1, .8, .55], r: 9 }, { p: [3, 2.5, 14.8], c: [1, .8, .55], r: 7 }] : []), { p: [8, 40, 60], c: [.35, .32, .5], r: 120 }]; s.amb = [.12, .11, .16]; s.fog = [.02, .02, .04]; s.fogR = [20, 200] }
  if (s.city && (outageOn() || P2.out2) && P2.day == 1) s.city.lights = [];   // the street's lamps are out too
  return s;
};
// ---------------------------------------------------------------- Mom and Dad (they never appear)
// Their story, told the way Hikari's is: through things in the house. Dad works rotations on the North Sea rigs; Mom
// goes with him. They send money. Five things to find (any day before Hikari comes home); after three, Mom's unsent
// letter is in the bedside drawer, and it explains: Grandma was ill the way Hitori is, Mom grew up with that, and
// staying away is how she copes. Dad's rotations pay for Dr. Laan. After the letter, Hitori can call Mom; leaving her a
// message counts as reaching out.
const PAR78 = {
  parents: ['|A postcard on the dresser, from Bergen: "Dad\'s rotation got extended again. Back in the spring. Love you both. Mom."', '|Under it, a pharmacy receipt in Dad\'s name. Hitori\'s prescription. Paid for three months ahead.', 'Hitori|...He paid for them before he left.'],
  bar: ['|On the bar, between the bottles nobody opens: a little bronze coin. "2 YEARS."', '|A sticky note beside it in Mom\'s writing: "Proud of you. Every day."', 'Hitori|Two years. He was drinking when Grandma died. I forgot about that.'],
  bike: ['|A luggage tag is tied to the handlebar under the sheet. NORDSEA DRILLING. A name: Dad\'s.', '|And a note, folded small: "Not selling it. It\'s for the girls. When she\'s well."', 'Hitori|...When she\'s well. He means me.'],
  laundryline: ['|At the end of the line, a pair of orange overalls with a reflective stripe. Dad\'s work clothes, washed and never packed.', '|In the pocket, a boarding pass: Bergen to Night City. The date is two weeks ago. "CANCELLED" is stamped across it.', 'Hitori|He was coming home. Then he wasn\'t.'],
  wallscreen: ['|The screen has a saved video call in its history. "Mom — missed call — 3 weeks ago." She plays it.', 'Mom|Hi, sweethearts. It\'s us. Dad says hi, he\'s on shift.', 'Mom|Hitori, I know I keep saying spring. I know.', 'Mom|...I\'m not good at this. I\'m scared of getting it wrong with you. The way it went wrong with my mother.', 'Mom|Call me. Any time. I always pick up.', '|The video freezes on her face, halfway through a smile.'],
};
function parFound() { const p = (P2.ch.par = P2.ch.par || {}); return Object.keys(PAR78).filter(k => p[k]).length }
const _look78 = P2S.look;
P2S.look = function (id) {
  const p = (P2.ch.par = P2.ch.par || {}), d = P2.day;
  if (d >= 1 && d <= 3 && !P2.out2) {
    if (id == 'parents' && p.parents && parFound() >= 3 && !p.letter) return momLetter();
    if (id == 'parents' && p.letter && !P2.ch.mom && d <= 2) return say3(['|Mom\'s letter, back in its envelope on the pillow.'], momCallAsk);
    if (PAR78[id] && !p[id]) { p[id] = 1; p2ChSave(); const n = parFound();
      return say3([...PAR78[id], ...(n >= 3 && !p.letter ? ['Hitori|...Mom and Dad\'s room. There was something in the bedside drawer. I never looked.'] : [])]) }
  }
  if (d == 4 && id == 'parents' && p.letter) return say3(['Hikari|Mom\'s letter. Open, on the pillow.', 'Hikari|...She found it. Mom told me she\'d written to her. I said Hitori wasn\'t ready.', 'Hikari|~I was wrong about a lot of things.']);
  return _look78.apply(this, arguments);
};
function momLetter() {
  const p = P2.ch.par; p.letter = 1; p2ChSave();
  say3(['|In the bedside drawer, under Dad\'s reading glasses: an envelope. "Hitori," in Mom\'s writing. Never posted.',
    'Mom|Hitori. I\'ve started this letter five times.', 'Mom|When I was your age my mother heard voices. Nobody said the word. We just lived around it, and we were all so lonely.',
    'Mom|When the doctor said it about you, I couldn\'t breathe. I looked at you and I saw her, and I panicked. That is my fear. It isn\'t yours, and it isn\'t your fault.',
    'Mom|Dad works the rotations so we can pay Dr. Laan. That part is true. But we also stayed away because it was easier for me. That part is the truth.',
    'Mom|You are not my mother. You have medicine she never had and a sister who loves you more than anything.', 'Mom|I am going to do better. Call me, any hour. I always pick up. — Mom',
    'Hitori|...', 'Hitori|Grandma. I barely remember her. Just her hands. She held my hands too tight.'], momCallAsk);
}
function momCallAsk() {
  if (P2.ch.mom || P2.day == 3 && P2.f.thrown) return;
  choose3(['Call Mom', 'Not yet'], i => {
    if (i) return say3(['Hitori|Not yet. I don\'t know what I\'d say.']);
    P2.ch.mom = 1; p2ChSave(); SFX3.ring && SFX3.ring();
    say3(['|It rings. Four times. Five.', 'Mom|(recorded) Hi, this is Liina. I\'m probably on a boat. Leave a message!', 'Hitori|...Mom. It\'s me.', 'Hitori|I read your letter. The one in the drawer.', 'Hitori|I\'m... not great. But I read it.', 'Hitori|Call me back. Okay? ...Okay. Bye.', '|She holds the phone against her chest for a long time.'], null, { phone: 1 });
  }, { q: 'Call Mom?' });
}
// calling Mom counts as reaching out
const _hope78 = p2Hope; p2Hope = function () { return _hope78() + (P2.ch && P2.ch.mom ? 1 : 0) };
// and the two of them talk about it at the end
if (typeof HOME_ROOMS != 'undefined') { const orig = HOME_ROOMS.parents; Object.defineProperty(HOME_ROOMS, 'parents', { get: () => P2.ch && P2.ch.par && P2.ch.par.letter ?
  ['Hikari|Did they call?', 'Hitori|I read Mom\'s letter. The one in the drawer.', 'Hikari|...She told me she wrote it. I told her you weren\'t ready.', 'Hitori|I wasn\'t.', 'Hitori|I left her a message. We should call her together. Tomorrow.', 'Hikari|Tomorrow. Both of us.'] : orig, configurable: true }) }
// ---------------------------------------------------------------- the basement (under the new wing)
// Stairs go down from the laundry room. Down there: the boiler room (the boiler, pipes, shelves of jars, Grandma's
// boxes) and, behind a blackout curtain, Dad's old darkroom with its red light, the trays, and prints on a line.
// MiSide-style, the house doesn't stay put on the bad day: the prints in the darkroom change, and Hitori's own door
// once opens onto the wrong room.
const BST = { x0: 11.55, x1: 12.35, zt: -.4, zb: -5.2, B: -3 };   // the stairs: top (y 0) at zt, bottom (y -3) at zb
const _floor78 = houseFloor;
houseFloor = function (x, z, y) {
  if (x > BST.x0 && x < BST.x1 && z < BST.zt && z > BST.zb - .05 && y < 1.5 && z < 0) return clamp(BST.B * (BST.zt - z) / (BST.zt - BST.zb), BST.B, 0);
  if (y < -1.5 && z < 0) return BST.B;
  return _floor78(x, z, y);
};
const _room78 = roomAt;
roomAt = function (x, z, y) { if (z < 0 && y < -1.2) return x < 9.6 ? 'darkroom' : 'basement'; return _room78(x, z, y) };
function basementBuild() {
  const mb = new MB(), lit = new MB(), B = BST.B, WZ = -6.5, E = c => ({ col: [...c, 1] }), lamp = (x, y, z, c, r, k = 1) => NEONL.push({ p: [x, y, z], c: c.map(v => v * k), r });
  lRaw(() => {
    mb.box('cfloor', 0, B - .1, WZ, HOUSE_W, B, 0, { skip: 'nsewb', us: 1.4 });
    for (const [a, b, c, d] of [[0, WZ, BST.x0, 0], [BST.x1, WZ, HOUSE_W, 0], [BST.x0, WZ, BST.x1, BST.zb], [BST.x0, BST.zt, BST.x1, 0]]) mb.box('ceil', a, -.14, b, c, -.1, d, { skip: 'nsewt', us: 2 });
    // walls round it, and the wall between the two rooms (with the curtained doorway)
    const wall = (x0, z0, x1, z1, t = 'cpanel') => { mb.box(t, x0, B, z0, x1, -.1, z1, { us: 1.2 }); hs(x0, B, z0, x1, -.1, z1) };
    wall(-.12, WZ, 0, 0); wall(HOUSE_W, WZ, HOUSE_W + .12, 0); wall(0, WZ - .12, HOUSE_W, WZ); wall(0, 0, HOUSE_W, .12);
    wall(9.54, WZ, 9.66, -3.3); wall(9.54, -2.2, 9.66, 0); mb.box('cpanel', 9.54, B + 2.25, -3.3, 9.66, -.1, -2.2);
    for (let i = 0; i < 9; i++) mb.box('black', 9.58, B + .02, -3.28 + i * .12, 9.62, B + 2.24, -3.18 + i * .12, { col: [.02, .02, .02, 0] });   // the blackout curtain (strips you walk through)
    // the stairs: solid steps down, and a rail round the hole upstairs
    const N = 15, run = (BST.zt - BST.zb) / N;
    for (let i = 0; i < N; i++) { const y = -(i + 1) * (-B / N), z1 = BST.zt - i * run, z0 = z1 - run; mb.box('walnut', BST.x0, B, z0, BST.x1, y, z1, { us: .8 }); lit.box('white', BST.x0 + .05, y + .005, z1 - .03, BST.x1 - .05, y + .012, z1 - .01, E([1, .55, .25])) }
    mb.box('chrome', BST.x0 - .04, .9, BST.zb, BST.x0, .95, BST.zt); for (let z = BST.zb; z <= BST.zt; z += 1.2) mb.box('chrome', BST.x0 - .04, 0, z, BST.x0, .9, z + .04);
    mb.box('chrome', BST.x0, .9, BST.zb - .04, BST.x1, .95, BST.zb);
    // ---- the boiler room
    mb.lathe('chrome', [[.5, 0], [.55, .1], [.55, 1.8], [.45, 2.0], [.1, 2.1]], { cx: 15.6, cz: -5.7, seg: 12, yf: () => B }); hs(15.05, B, -6.25, 16.15, B + 2.1, -5.15);
    lit.box('white', 15.3, B + .6, -5.15, 15.5, B + .72, -5.13, E([1, .4, .1]));   // the pilot light
    for (const x of [13, 14, 15]) mb.tube('chrome', [[x, B + 2.6, -6.4], [x, B + 2.6, -.2]], [.05, .05], { seg: 6 }); mb.tube('chrome', [[15.6, B + 2.1, -5.7], [15.6, B + 2.6, -5.7], [15.0, B + 2.6, -5.7]], [.07, .07], { seg: 6 });
    for (const z of [-4.2, -3.0]) { mb.box('dwood', 16.0, B, z - .55, 16.35, B + 1.8, z + .55); for (let k = 0; k < 4; k++) { mb.box('dwood', 15.95, B + .4 + k * .45, z - .55, 16.35, B + .44 + k * .45, z + .55); for (let j = 0; j < 5; j++) mb.lathe(j % 2 ? 'glass' : 'lacquer', [[.05, 0], [.05, .16], [.035, .2]], { cx: 16.15, cz: z - .4 + j * .2, seg: 6, yf: () => B + .44 + k * .45 }) } hs(15.95, B, z - .55, 16.4, B + 1.8, z + .55) }
    for (const [x, z, n] of [[13.2, -6.1, 3], [10.4, -6.1, 2], [10.4, -.6, 2]]) { mb.at(x, B, z, 0, m => MOD.boxes(m, 31 + n, n)); hs(x - .4, B, z - .4, x + .4, B + n * .4, z + .4) }
    mb.box('white', 13.6, -.4, -3.0, 13.7, -.14, -2.9); lit.box('white', 13.55, -.55, -3.05, 13.75, -.4, -2.85, E([1, .85, .6]));   // a bare bulb
    lamp(13.65, B + 2.3, -2.95, [1, .78, .5], 7, .75); lamp(15.4, B + .6, -5.0, [1, .4, .15], 2.5, .6);
    // ---- the darkroom: the bench with its trays, the enlarger, the line of prints, the red safelight
    mb.box('dwood', .1, B, -6.3, 4.2, B + .9, -5.6); hs(.1, B, -6.3, 4.2, B + .9, -5.6);
    for (const x of [.6, 1.6, 2.6]) { mb.box('darkplastic', x - .35, B + .9, -6.15, x + .35, B + .98, -5.7); lit.box('white', x - .31, B + .94, -6.11, x + .31, B + .975, -5.74, E([.45, .08, .08])) }
    mb.box('darkplastic', 3.5, B + .9, -6.2, 3.9, B + 1.1, -5.8); mb.box('chrome', 3.67, B + 1.1, -6.15, 3.73, B + 2.0, -6.09); mb.box('darkplastic', 3.45, B + 1.6, -6.2, 3.95, B + 1.9, -5.8);
    mb.box('chrome', .4, B + 2.05, -4.0, 9.0, B + 2.07, -3.98);   // the line
    DARK78.prints = []; for (let i = 0; i < 7; i++) { const x = 1.0 + i * 1.1; DARK78.prints.push(x) }
    lit.box('white', 4.6, B + 2.5, -6.42, 5.0, B + 2.7, -6.38, E([1, .1, .08])); lamp(4.8, B + 2.0, -5.6, [1, .08, .05], 7, 1.2);   // the safelight
    inter('trays', [.1, B + .8, -6.35, 4.2, B + 1.2, -5.6], 'Trays', () => P2S.darkTrays()); inter('prints', [.4, B + 1.5, -4.3, 9.0, B + 2.1, -3.7], 'Prints', () => P2S.darkPrints());
    inter('boiler', [15.0, B, -6.3, 16.2, B + 2.1, -5.1], 'Boiler', () => P2S.look('boiler')); inter('grandma', [13.8, B, -6.5, 15.0, B + 1.3, -5.6], 'Boxes', () => P2S.look('grandma'));
    mb.at(14.4, B, -6.0, 0, m => MOD.boxes(m, 77, 2)); hs(14.0, B, -6.4, 14.8, B + .8, -5.6);
    inter('jars', [15.9, B, -4.8, 16.4, B + 1.8, -2.4], 'Shelves', () => P2S.look('jars'));
  });
  H3.extra.basement = mb.build(); H3.extra.basementLit = lit.build(); DARK78.obj = null; darkPrintsBuild();
}
const DARK78 = { prints: [], obj: null, day: -1 };
function darkPrintsBuild() {   // the prints on the line: family photos; on the bad day they've all developed into the same picture of her, alone
  const mb = new MB(), d3 = P2.day == 3, T = ['pol1', 'pol2', 'pol3', 'pol4'];
  for (let i = 0; i < DARK78.prints.length; i++) { const x = DARK78.prints[i], t = d3 ? 'pol3' : T[i % 4];
    mb.box('white', x - .2, BST.B + 1.55, -4.0, x + .2, BST.B + 2.04, -3.99, { col: [.9, .9, .88, 0] }); mb.decal(t, x, BST.B + 1.8, -4.0 - .002, .36, .42, 'n', [1, 1, 1, 0]); mb.decal(t, x, BST.B + 1.8, -3.99 + .002, .36, .42, 's', [1, 1, 1, 0]);
    mb.box('chrome', x - .03, BST.B + 2.02, -4.01, x + .03, BST.B + 2.08, -3.98) }
  if (DARK78.obj) H3.extra.darkprints = null; H3.extra.darkprints = mb.build(); DARK78.day = P2.day;
}
P2S.darkTrays = function () {
  const d = P2.day; if (d == 4) return say3(['Hikari|Dad\'s darkroom. He used to let us rock the trays.', 'Hikari|Hitori always wanted to see the picture come up. I was always too impatient.']);
  if (d == 3) return say3(['|In the last tray, a print is still developing. Slowly, a face comes up out of the white.', '|Her own face. Eyes closed.', 'Hitori|...I don\'t remember taking this.', 'Hitori|Okay. Out. Upstairs. Now.']);
  say3(['|Three trays: developer, stop, fix. They smell of vinegar and something sweeter.', '|A print floats in the developer, half come up. A birthday cake. Two pairs of hands holding the plate.', 'Hitori|Dad\'s darkroom. He\'d let us rock the trays. The picture always came up so slowly.']);
};
P2S.darkPrints = function () {
  const d = P2.day, c = P2.ch.par || {};
  if (d == 3) return say3(['|Every print on the line is the same picture now: the couch, the five people.', '|Only Hitori is there. The others are just shapes where the light went through.', 'Hitori|They\'re photographs. They don\'t change. They don\'t change.']);
  if (d == 4) return say3(['Hikari|The family on the line. The beach. The couch. Grandma\'s garden.', 'Hikari|Dad never finished putting them in the album.']);
  say3(['|Prints pegged on a line to dry: a beach, a birthday, the couch with everybody squeezed on it.', '|One is of an old woman in a garden, holding a small girl\'s hands too tightly. "Mum & Liina, 1981" on the back.', 'Hitori|...Grandma. And Mom.']);
  if (!c.darkroom) { (P2.ch.par = c).darkroom = 1; p2ChSave() }
};
Object.assign(LOOK1, { boiler: ['|The boiler, ticking. A little blue flame behind the glass.', 'Hitori|It\'s warm down here. It always was.'], grandma: ['|Cardboard boxes, taped shut. "MUM — DON\'T THROW AWAY" in Mom\'s capitals.', 'Hitori|Grandma\'s things. Nobody ever opened them.'],
  jars: ['|Shelves of jars. Pickles, jam, something from years ago that\'s gone grey.', 'Hitori|Mom\'s jam. From the summer we all picked the berries.'] });
Object.assign(LOOK2, { boiler: ['|The boiler ticks. Between the ticks it sounds like counting.', 'Hitori|...Pipes. It\'s just the pipes.'], grandma: ['|One of Grandma\'s boxes is open now. Hospital letters on top, the paper soft with age.', '|"Diagnosis: schizophrenia. 1971."', 'Hitori|...Grandma had it too. Nobody ever told me.'],
  jars: ['|The jars catch the light from the bulb. Something in one of them moves. It\'s a bubble. It\'s a bubble.'] });
Object.assign(LOOK3, { boiler: ['Hikari|She kept the heating on. At least she kept the heating on.'], grandma: ['Hikari|Grandma\'s boxes. Mom never let us open them.', 'Hikari|...Somebody opened them.'], jars: ['Hikari|Mom\'s jam. We picked the berries the summer before Grandma died.'] });
const _build78b = buildHouse;
buildHouse = function () { const was = H3.built && H3.extra.basement; _build78b(); if (!was && !H3.extra.basement) basementBuild(); if (DARK78.day != P2.day && DARK78.prints.length) darkPrintsBuild() };
// ---------------------------------------------------------------- the house shifting on the bad day (once)
// Hitori's own door opens onto Hikari's room instead (same doorframe, a different room behind it). Next time it's fine.
const SHIFT78 = { px: null, pz: null };
function shiftTick() {
  if (P2.scene != 'house' || P2.outside) return; const px = SHIFT78.px, pz = SHIFT78.pz; SHIFT78.px = PL3.x; SHIFT78.pz = PL3.z; if (px == null || P2.cut) return;
  if (P2.day == 3 && !P2.f.swapped && PL3.y > 2.5) {
    const hd = H3.doors.find(d => d.id == 'hitori'), sd = H3.doors.find(d => d.id == 'sister'); if (!hd || !sd) return;
    if (px < hd.hx && PL3.x >= hd.hx && PL3.z > hd.hz && PL3.z < hd.hz + DOORW) {
      P2.f.swapped = 1; sd.to = sd.a = hd.a; sd.locked = null; PL3.z += sd.hz - hd.hz; CAM3.z = PL3.z; SHIFT78.pz = PL3.z;
      setTimeout(() => say3(['Hitori|...', 'Hitori|This isn\'t my room.', 'Hitori|I walked into my room. I know I walked into my room.']), 400);
    }
  }
}
const _amb78 = p2AmbTick; p2AmbTick = function () { _amb78(); try { shiftTick(); extrasTick() } catch (e) {} };
// ---------------------------------------------------------------- more things to do in the house
// feed the fish; put a record on in the den; make tea in the kitchen; look at the city through the terrace telescope
const EXTRA78 = { fishT: 0, music: 0, kettle: 0 };
function extrasBuild() {
  if (H3.extra.extras78) return; const mb = new MB();
  lRaw(() => {
    // a record player on a cabinet in the den, by the screen
    mb.box('dwood', 5.2, 0, -.55, 6.2, .75, -.12); mb.box('darkplastic', 5.3, .75, -.5, 6.1, .85, -.15); mb.lathe('black', [[.15, 0], [.15, .01]], { cx: 5.6, cz: -.33, seg: 16, yf: () => .85 }); mb.box('chrome', 5.85, .86, -.45, 5.88, .9, -.2);
    inter('records', [5.2, .7, -.6, 6.2, 1.0, -.1], 'Record player', () => P2S.records());
    // a telescope on the terrace, pointed at the towers
    mb.box('chrome', 15.2, 3, -2.1, 15.24, 4.2, -2.06); mb.box('chrome', 14.9, 3, -2.1, 14.94, 4.2, -2.3); mb.box('chrome', 15.4, 3, -2.3, 15.44, 4.2, -2.1);
    mb.with(M4.chain(M4.tr(15.2, 4.25, -2.15), M4.rx(-.35)), m => { m.box('darkplastic', -.07, -.07, -.5, .07, .07, .3) });
    inter('telescope', [14.8, 3.8, -2.7, 15.6, 4.6, -1.7], 'Telescope', () => P2S.telescope());
    inter('fishfood', [.1, 1.25, -1.6, .6, 1.45, -.4], 'Fish food', () => P2S.feedFish());
  });
  // the kettle on the kitchen counter, wherever the sink is
  const sk = H3.inter.find(i => i.id == 'ksink'); if (sk) { const c = bc(sk.box); lRaw(() => { mb.lathe('chrome', [[.09, 0], [.1, .05], [.1, .16], [.06, .22], [.0, .23]], { cx: c[0], cz: c[2] + .55, seg: 10, yf: () => sk.box[1] + .05 }); inter('kettle', [c[0] - .15, sk.box[1], c[2] + .4, c[0] + .15, sk.box[1] + .35, c[2] + .7], 'Kettle', () => P2S.kettle()) }) }
  H3.extra.extras78 = mb.build();
}
const _build78c = buildHouse; buildHouse = function () { _build78c(); extrasBuild() };
P2S.records = function () {
  if (outageOn()) return say3(['|No power.']);
  EXTRA78.music = EXTRA78.music ? 0 : 1; EXTRA78.mt = 0;
  if (EXTRA78.music) say3(P2.day == 3 ? ['|She puts a record on. It plays a little slow, a little low.', 'Hitori|...It\'s the right record. It just sounds tired. Like me.'] : P2.day >= 4 ? ['Hikari|Dad\'s records. This one\'s the one Mom danced to in the kitchen.'] : ['|Dad\'s records. She puts on the one with the yellow sleeve. A music box tune, crackly.', 'Hitori|...Mom used to dance to this. In the kitchen. Badly.']);
  else say3(['|She lifts the needle off.']);
};
P2S.feedFish = function () {
  if (P2.day == 4) return say3(['Hikari|Pinch of food. There you go, guys. She kept you alive.']);
  if (EXTRA78.fishT > 0) return say3(['|The fish are still busy with the last pinch.']);
  EXTRA78.fishT = 600; say3(['|A pinch of flakes on the water. Both fish come up at once, mouths going.', P2.day == 3 ? 'Hitori|...At least you two still need me.' : 'Hitori|Hi. Hi. Yes. I know. I\'m late.']);
};
P2S.kettle = function () {
  if (outageOn()) return say3(['|No power.']);
  if (EXTRA78.kettle > 0) return say3(['|The kettle is working on it.']);
  EXTRA78.kettle = 420; try { SFXN.tap && SFXN.tap() } catch (e) {}
  say3(['|She fills the kettle and switches it on. It starts to tick and rumble.', 'Hitori|Tea. People who are fine make tea.']);
};
P2S.telescope = function () {
  if (P2.day == 4) return say3(['Hikari|She moved it. It\'s pointed at the coach station.', 'Hikari|...She was watching for me.']);
  EXTRA78.scope = { t: 0 }; P2.ui = { k: 'scope', t: 0 };
};
function extrasTick() {
  if (EXTRA78.fishT > 0) EXTRA78.fishT--;
  if (EXTRA78.kettle > 0 && --EXTRA78.kettle == 0) say3(['|The kettle clicks off. She makes the tea and holds the mug with both hands until it\'s cool enough.', P2.day == 3 ? 'Hitori|...That helped. A little. That\'s allowed.' : 'Hitori|...Okay. That was nice.']);
  if (EXTRA78.music && P2.scene == 'house') { const k = EXTRA78.mt++ | 0; if (k % 22 == 0) { const N = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1046, 988, 784, 659, 587], f = N[(k / 22 | 0) % N.length] * (P2.day == 3 ? .94 : 1); try { beep(f, .3, .18) } catch (e) {} } }
}
// the telescope's view: a circle of the city, the towers and their lit windows, the flying cars going past
function drawScope() {
  const u = P2.ui; u.t++; sU(); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  X.save(); X.beginPath(); X.arc(W / 2, H / 2, 74, 0, 6.283); X.clip();
  const g = X.createLinearGradient(0, 16, 0, 164); g.addColorStop(0, P2.day == 2 ? '#9ab0c8' : '#14102a'); g.addColorStop(1, P2.day == 2 ? '#c8c0b0' : '#3a1a3a'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 16; i++) { const x = 60 + R() * 210, w = 12 + R() * 22, h = 40 + R() * 110, y = 170 - h; X.fillStyle = P2.day == 2 ? '#6a7484' : '#0c0a16'; X.fillRect(x, y, w, h);
    for (let yy = y + 4; yy < 168; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) if (R() < (P2.day == 2 ? .1 : .45)) { X.fillStyle = ['#ffd890', '#ff6ab0', '#6ae8ff', '#fff0c0'][(R() * 4) | 0]; X.fillRect(xx, yy, 2, 2) } }
  X.fillStyle = P2.day == 2 ? '#8a94a4' : '#2a2238'; X.fillRect(118, 92, 96, 5); X.fillStyle = P2.day == 2 ? '#b8c8d8' : '#6ae8ff'; X.fillRect(118, 91, 96, 1);   // the sky bridge
  for (let i = 0; i < 3; i++) { const px = 120 + ((u.t * (.18 + i * .07) + i * 31) % 90); X.fillStyle = ['#3a3a4a', '#a04a4a', '#4a5a8a'][i]; X.fillRect(px, 87, 1, 4); X.fillRect(px, 86, 1, 1) }
  for (let i = 0; i < 4; i++) { const x = ((u.t * (1 + i * .4) + i * 90) % 260) + 30, y = 40 + i * 18; X.fillStyle = '#fff'; X.fillRect(x, y, 3, 1); X.fillStyle = '#ff3050'; X.fillRect(x - 2, y, 1, 1) }
  X.restore(); X.strokeStyle = '#333'; X.lineWidth = 3; X.beginPath(); X.arc(W / 2, H / 2, 74, 0, 6.283); X.stroke();
  txt(P2.day == 3 ? 'Every window is lit. Every one of them is someone not thinking about you.' : P2.day == 2 ? 'The towers by day. Little people on a sky bridge.' : 'Night City. A million lit windows.', W / 2, 160, '#ccc', 'center', 6.5);
  txt('Z / Esc: look away', W / 2, 170, '#777', 'center', 5.5);
  if (u.t > 10 && (ok() || hit.Escape)) { P2.ui = null; if (!P2.f.scopeSaid) { P2.f.scopeSaid = 1; say3(P2.day == 3 ? ['Hitori|...That\'s not true. I know that\'s not true.'] : ['Hitori|Hikari used to count the flying cars from up here. She always lost count on purpose.']) } }
}
const _drawSubs78 = drawSubs; drawSubs = function () { if (P2.ui && P2.ui.k == 'scope') drawScope(); _drawSubs78() };
