// ==================== v83 (Part One): the torn photograph ====================
// Each day of the dream, three pieces of a torn-up photograph are hidden off the main paths. You have to find all three
// before the day's way forward opens (the well on day 1, the webs on day 2, the deep water on day 3, the tower on day 4),
// so every day asks you to really explore. When the third piece of a day is found, a memory surfaces: the girl from the
// photograph (Hikari, though Hitori can't remember her name) stands beside her for a moment, and they talk the way they
// used to. After four days the photograph is whole: two girls on a swing. Hitori takes it with her when she wakes up,
// and in Part Two it's on her desk.
const MEM83 = {
  1: [['w_meadow', 47, 5, 'A torn corner of a photograph. Blue sky, and the chain of a swing.'], ['w_garden', 5, 27, 'Another piece. Two pairs of shoes, one red, one muddy white, kicking at the air.'], ['w_cross', 45, 28, 'A piece with a hand on it, holding the swing chain. A child\'s hand. Bitten nails.']],
  2: [['g_marsh', 47, 27, 'A piece of the photograph, dry, though everything else here is soaking. A striped sleeve.'], ['g_ruins', 5, 5, 'A piece with a glimpse of hair. Black, and long, and badly cut, like someone did it with kitchen scissors.'], ['c_hall', 30, 20, 'A piece under a candlestick on the long table, as if someone set the table for it. The edge of a smile.']],
  3: [['b_shore', 55, 7, 'A piece of the photograph, warm from the sun. Grass, and a shadow that belongs to someone else.'], ['b_roof', 5, 18, 'A piece with a face on it, half of one. She\'s laughing at whoever is holding the camera.'], ['b_hut', 13, 9, 'A piece with writing on the back: "H + H, summer". The rest is torn off.']],
  4: [['n_market', 58, 27, 'A piece of the photograph, in a box of somebody else\'s old pictures. The other half of her face.'], ['n_alley', 5, 27, 'A piece wedged under a door. Your own face, younger. You look happy. You look really happy.'], ['n_roofs', 45, 5, 'The last piece. The middle. Two girls on one swing, which is against the rules.']]
};
const MEMSAY83 = {
  1: ['???:happy|Push me higher! Higher! Hitori, higher!', 'Hitori:scared|...', 'Hitori:neutral|I know you.', '???:happy|You always said swings were for babies. Then you\'d stay on them till it got dark.', 'Hitori:neutral|Who are you?', '???:neutral|Come and find me, okay? Don\'t stay in here forever.', '|She isn\'t there any more.', 'Hitori:sad|...Wait.'],
  2: ['???:scared|Hitori? Are you awake? I had the dream again.', '???:scared|Can I sleep in your room? Just tonight?', 'Hitori:neutral|...You always kicked in your sleep.', '???:neutral|You never told Mum. You just moved over.', '|And then nobody is there.', 'Hitori:sad|I used to move over.'],
  3: ['???:happy|Last one in the water buys the ice cream!', 'Hitori:happy|...You let me win. Every single time.', '???:happy|You never noticed! Not once!', 'Hitori:neutral|I noticed.', '|The sound of the sea fills the gap where she was.'],
  4: ['???:neutral|I got in. The university. I\'m leaving in September.', 'Hitori:neutral|That\'s good. That\'s really good.', '???:sad|You can come and visit. Any weekend. Please come and visit.', 'Hitori:neutral|I\'ll come.', '|She isn\'t there. She was never there.', 'Hitori:sad|...I didn\'t, did I. Not once.']
};
LORE.photo83 = 'A photograph, put back together: two girls on one swing. Summer. "H + H" on the back.';
const memKey = (d, i) => 'mp' + d + '_' + i, memCount = d => [0, 1, 2].filter(i => S && S.fl[memKey(d, i)]).length;
// the pieces go into the areas as ordinary objects, which only appear on their day and until they're picked up
for (const d in MEM83) MEM83[d].forEach(([a, x, y, say], i) => { if (AREAS[a]) AREAS[a].ents.push(obj('mem83', x, y, [], { ev: 'mem83', ifnot: memKey(d, i), day: +d, maxday: +d, mem: [+d, i, say], walk: 1, fix83: 1 })) });
// the first time an area is entered, its pieces are nudged onto the nearest floor you can actually reach
const _makeEnts83 = makeEnts;
makeEnts = function () {
  const A0 = AREAS[S.a]; if (A0) { let mp = null; for (const d of A0.ents) if (d.fix83 == 1) { mp = mp || areaMap(S.a); const q = safeSpot(mp, d.at[0], d.at[1]); d.at = [(q[0] - 8) / T | 0, (q[1] - 12) / T | 0]; d.fix83 = 2 } }
  _makeEnts83();
};
OBJ.mem83 = (x, y) => {
  const b = Math.round(Math.sin(tick / 16 + x) * 1.5), yy = y - 6 + b;
  ell(x, y + 1, 5, 1.5, 'rgba(0,0,0,.25)');
  X.save(); X.translate(x, yy); X.rotate(-.18); X.scale(1.5, 1.5);
  r(-5, -4, 10, 8, '#efe8da'); r(-4, -3, 8, 5, '#8ab8d8'); r(-4, 0, 8, 2, '#7ab870'); r(1, -3, 1, 4, '#5a4a3a');
  X.fillStyle = '#efe8da'; X.beginPath(); X.moveTo(5, -4); X.lineTo(7, -1); X.lineTo(5, 1); X.lineTo(7, 4); X.lineTo(5, 4); X.fill();
  X.restore();
  if ((tick + x) % 60 < 18) { const k = ((tick + x) % 60) / 18; X.globalAlpha = 1 - k; r(x + 6, yy - 12 - k * 4, 1, 7, '#fff'); r(x + 3, yy - 9 - k * 4, 7, 1, '#fff'); X.globalAlpha = 1 }
};
EV.mem83 = e => {
  const [d, i, say] = e.mem; if (S.fl[memKey(d, i)]) return;
  flag(memKey(d, i)); E = E.filter(q => q !== e); beep(880, .08); setTimeout(() => beep(1320, .1), 90);
  const n = memCount(d), lines = ['|' + say, '|(Pieces of the photograph: ' + n + ' of 3.)'];
  if (n == 1 && d == 1) lines.push('Hitori:neutral|...A photo. Somebody tore it up and threw the pieces everywhere.', 'Hitori:neutral|I want to see the rest of it. I need to.');
  D(lines, () => { if (n >= 3) memPhoto85(d) });   // (v85: the finished photo shows a place; she's waiting there)
};
// the memory: she's suddenly standing beside you, in sepia, and then she's gone
const MEMSC = { on: null };
function memScene(d) {
  const side = S.dir == 1 ? -1 : 1, fx = S.x + side * 26, fy = S.y;
  const e = { k: 'obj', kind: 'hik83', x: fx, y: fy, at: [fx / T | 0, fy / T | 0], walk: 1, inv: 0, a: 0, dir: side > 0 ? 1 : 2, say: [] };
  E.push(e); MEMSC.on = { e, t: 0, d, out: 0 }; beep(330, .6, .4, 'sine');
}
OBJ.hik83 = (x, y, e) => { if (typeof HIK == 'undefined') return; X.globalAlpha = e.a * (.85 + Math.sin(tick / 6) * .05); drawChar(HIK, x, y, e.dir, 0, 1); X.globalAlpha = 1 };
const _wu83 = worldUpdate;
worldUpdate = function () {
  const m = MEMSC.on;
  if (m) { m.t++; const e = m.e;
    if (!m.out) { e.a = Math.min(1, m.t / 40); if (m.t == 45) D(MEMSAY83[m.d], () => { m.out = 1; m.t = 0 }) }
    else { e.a = Math.max(0, 1 - m.t / 50); if (m.t >= 50) { E = E.filter(q => q !== e); MEMSC.on = null; memDone(m.d) } }
    if (!DL && !CHO) { S.moving = false; return } }
  _wu83();
  // the way forward on day 1 waits for the pieces
  if (S) S.fl.mem_d1 = S.fl.d1_ready && memCount(1) >= 3 ? 1 : 0;
};
function memDone(d) {
  flag('mem' + d);
  if ([1, 2, 3, 4].every(k => S.fl['mem' + k])) { flag('p1_photo'); if (typeof p1Choice == 'function') p1Choice('photo'); if (!S.lore.includes('photo83')) S.lore.push('photo83');
    D(['|The pieces fit. Two girls on one swing, which is against the rules, in the summer, laughing at the camera.', 'Hitori:neutral|...I\'m keeping this.', '|You put the photograph in your pocket.']) }
  else D(['Hitori:neutral|...More of her. There\'s more of her somewhere.'])
}
const _hud83 = drawHUD;
drawHUD = function (cx, cy) { const m = MEMSC.on; if (m) { const a = m.out ? m.e.a : Math.min(1, m.t / 40); r(0, 0, W, H, 'rgba(255,214,160,' + (.2 * a).toFixed(3) + ')') } _hud83(cx, cy) };
// the locks: day 1's exit to the well, and the three fears of days 2 to 4
for (const k in AREAS) for (const e of AREAS[k].exits || []) if (e.need == 'd1_ready' && e.to == 'w_well') { e.need = 'mem_d1'; e.needmsg = 'mem_d1' }
const MEMNOT83 = n => ['Hitori:neutral|...Not yet. The photograph. ' + (3 - n == 1 ? 'There\'s still one piece' : 'There are still ' + ['', 'one', 'two', 'three'][3 - n] + ' pieces') + ' of it out here somewhere.', 'Hitori:neutral|I\'m not leaving without it.'];
Object.defineProperty(LOCKS, 'mem_d1', { get: () => !S || !S.fl.d1_ready ? LOCKS.d1_ready : MEMNOT83(memCount(1)), configurable: true });
for (const [ev, day, pre] of [['spiderfear', 2, 'd2_throne'], ['pierdive', 3, 'd3_pier'], ['heightfear', 4, 'd4_house']]) {
  const o = EV[ev]; if (!o) continue;
  EV[ev] = function () { if (S && S.day == day && F_(pre) && memCount(day) < 3) return D(MEMNOT83(memCount(day))); return o.apply(this, arguments) };
}
// the journal and the goal line say how many pieces are still missing
const _goal83 = goalText;
goalText = function () { const g = _goal83(); if (!S || S.day > 4 || S.fl['mem' + S.day]) return g; const n = memCount(S.day); return g + '  (Photo pieces: ' + n + '/3)' };

// ==================== v83: the content warning at the start, saving from the pause menu, autosave ====================
// The game opens with a content warning (once each time it's started), before the title screen. Part Two no longer has
// its own "PART TWO" warning card: the end of the dream goes black and Hitori simply wakes up.
const DISC83 = { shown: 0, t: 0 };
const _title83 = title;
title = function () { if (!DISC83.shown) { DISC83.shown = 1; DISC83.t = 0; S = null; sc = 'disc83'; return } return _title83.apply(this, arguments) };
XSC.disc83 = function () {
  const u = DISC83; u.t++; sU(); r(0, 0, W, H, '#000'); const a = Math.min(1, u.t / 40); X.globalAlpha = a;
  txt('Before you start', W / 2, 26, '#e8e0e8', 'center', 10);
  const L = ['Synchronicity is a story about mental illness, isolation and grief.', 'It deals with depression, self-harm and suicide, and it shows', 'the aftermath of a suicide (blurred out). There is also vomiting,', 'some strong language, flashing lights and loud sudden sounds.', '', 'It is a work of fiction.', '', 'If you are struggling, or someone you know is, please talk to', 'someone you trust, or find a helpline near you at findahelpline.com.'];
  L.forEach((l, i) => txt(l, W / 2, 50 + i * 10.5, i == 5 ? '#9a94a0' : '#bdb6c2', 'center', 6.5));
  if (u.t > 70) txt('Z: continue', W / 2, 160, (u.t >> 4) % 2 ? '#ddd' : '#888', 'center', 7); X.globalAlpha = 1;
  if (u.t > 70 && ok()) { beep(500, .05); _title83() }
};
// the pause menu in the dream: Save game is there too, any time you're free to walk
pause = function () { menu({ title: 'Paused', over: 1, items: [{ x: 'Resume', f: () => sc = 'world' }, { x: 'Items / Gear (X)', f: () => openXMenu(0) }, { x: 'Journal', f: () => openXMenu(2) }, { x: 'Guide', f: () => openXMenu(3) }, { x: 'Save game', f: () => slots('save') }, { x: 'Options', f: () => options(pause) }, { x: 'Title', f: title }], back: () => sc = 'world' }) };
// autosave: whenever you walk into a new place, into the slot you're playing in
function p1Auto83() { try { if (!S || S.slot == null || sc != 'world' || (typeof B != 'undefined' && B)) return; S.sx = S.x; S.sy = S.y; ST.set(SK(S.slot), JSON.stringify(S)); ST.set('syn_lastslot', S.slot) } catch (e) {} }
const _enter83 = enter;
enter = function () { const r = _enter83.apply(this, arguments); setTimeout(p1Auto83, 600); return r };

// ==================== v84: nobody walks under a roof ====================
// The strip of ground right beside the upper part of a building, and the row just behind it, was walkable. Standing
// there put you under the roof's overhang, so your party showed up as dark shapes on top of the roof. Those tiles
// are blocked now, for every building in the dream. (The bottom two rows beside a building, by its door, stay open.)
const _buildArea84 = buildArea;
buildArea = function (id) {
  const mp = _buildArea84.apply(this, arguments);
  try { if (mp && mp.blds && !mp.fix84) { mp.fix84 = 1; const t = mp.t, w = mp.w, h = mp.h, set = (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h && !t[y * w + x]) t[y * w + x] = 14 };
    for (const b of mp.blds) { for (let x = b.x - 1; x <= b.x + b.w; x++) { set(x, b.y - 1); set(x, b.y - 2) } for (let y = b.y; y <= b.y + b.h - 3; y++) { set(b.x - 1, y); set(b.x + b.w, y) } } } } catch (e) {}
  return mp;
};

// ==================== v84: the place to sleep is easy to find ====================
// In the dark places (Lantern Camp in Gloomwood, and anywhere else with a bed to end the day), the tent or bed you
// sleep in now has its own warm light around it, so it isn't lost in the dark, and when the day is over (the goal
// says to rest or sleep) a little card with a moon floats over it, like the activity cards.
function sleepTime84() { return !!S && /rest|sleep/i.test(goalText()) }
const _makeEnts84 = makeEnts;
makeEnts = function () { _makeEnts84(); for (const e of E) if (e.ev == 'sleep') { e.glow = 1; e.sleep84 = 1 } };
const _actMark84 = actMark;
actMark = function (x, y, k, still) {
  if (k != 'sleep') return _actMark84(x, y, k, still);
  _actMark84(x, y, 'none', still); const yy = y + (still ? 0 : Math.round(Math.sin(tick / 14 + x * .1) * 2));
  r(x - 2, yy - 7, 4, 5, '#f0d060'); r(x - 3, yy - 6, 1, 3, '#f0d060'); r(x, yy - 7, 2, 1, '#f4e8c0'); r(x + 1, yy - 6, 1, 2, '#f4e8c0'); r(x + 3, yy - 8, 1, 1, '#f0d060');
};
const _acts84 = acts80;
acts80 = function () { const out = _acts84(); if (sleepTime84()) for (const e of E) if (e.sleep84) out.push({ x: e.x, y: e.y - 8, n: 'sleep' }); return out };
// a lantern hanging by the sleeping tent's flap, so you can see it from across the camp
OBJ.tent84 = OBJ.tent;
OBJ.tent = (x, y, e) => { OBJ.tent84(x, y, e); if (e && e.ev == 'sleep') { r(x + 9, y - 26, 1, 8, '#2a2440'); const f = (tick >> 3) % 3; r(x + 7, y - 19, 5, 6, '#3a2a20'); r(x + 8, y - 18, 3, 4, ['#ffd070', '#ffc050', '#ffe090'][f]); X.globalAlpha = .25; ell(x + 9, y - 16, 9, 7, '#ffcc66'); X.globalAlpha = 1 } };

// ==================== v85: the memories happen in the right place ====================
// When the third piece of a day is found, the photograph is put together and shown: a place you know, with a girl in
// it, too blurred to see. Your goal changes to going there (the swings at the playground on day 1, the campfire at
// Lantern Camp on day 2, the water's edge on the Open Beach on day 3, the platform at the train station on day 4),
// and when you get there she's there: on the swing, on the log by the fire, at the edge of the sea, on the bench with
// a suitcase. You talk to her, and the memory plays out. The way forward that day opens after that.
const MEMLOC85 = {
  1: { a: 'w_play', nm: 'the swings at the playground', find: () => { const e = E.find(q => q.ev == 'swing'); return e ? [e.x, e.y + 2] : null }, at: [24, 15], swing: 1,
    see: ['|The pieces fit. A swing set, in summer. Somebody is sitting on the swing, but she\'s blurred, as if she moved just as the picture was taken.', 'Hitori:neutral|...The swings. At the playground.', 'Hitori:neutral|I can\'t see her face. I have to go and look.'] },
  2: { a: 'g_camp', nm: 'the campfire at Lantern Camp', find: () => { const f = E.find(q => q.k == 'fire'); return f ? [f.x + 30, f.y + 4] : null }, at: [17, 12],
    see: ['|Another photo. A fire in the dark, a log beside it, and someone sitting on the log in a blanket, blurred.', 'Hitori:neutral|...That\'s the fire at the camp. Someone\'s waiting there.'] },
  3: { a: 'b_shore', nm: 'the edge of the sea, on the Open Beach', find: () => null, at: [30, 24],
    see: ['|The photo is wet at one corner. The sea, the sand, and a girl standing where the waves come in, blurred.', 'Hitori:neutral|...The beach. Right at the edge of the water.'] },
  4: { a: 'n_station', nm: 'the platform at the train station', find: () => null, at: [0, 0], center: 1,
    see: ['|The last photo. A train platform at night, a bench, a suitcase. A girl on the bench, blurred, looking at the tracks.', 'Hitori:neutral|...The station.', 'Hitori:sad|That\'s the day she left.'] }
};
function memPhoto85(d) { MEMPH.d = d; MEMPH.t = 0; MEMPH.back = sc; sc = 'memphoto'; beep(660, .3, .3, 'sine') }
const MEMPH = { d: 1, t: 0 };
XSC.memphoto = function () {
  const u = MEMPH; u.t++; sU(); r(0, 0, W, H, '#0a0810'); const a = Math.min(1, u.t / 30); X.globalAlpha = a;
  const fx = W / 2 - 62, fy = 14, pw = 124, ph = 112;
  r(fx - 8, fy - 8, pw + 16, ph + 34, '#efe8da'); r(fx - 8, fy + ph + 20, pw + 16, 6, '#d8d0c0');
  X.save(); X.beginPath(); X.rect(fx, fy, pw, ph); X.clip(); memScene85(u.d, fx, fy, pw, ph); X.restore();
  for (let i = 0; i < 5; i++) r(fx - 8 + ((i * 37) % (pw + 10)), fy + ((i * 53) % ph), 1, ((i * 29) % 40) + 10, 'rgba(255,255,255,.18)');   // the tears where the pieces meet
  txt(['the swings', 'the fire', 'the sea', 'the station'][u.d - 1], W / 2, fy + ph + 8, '#5a4a40', 'center', 7);
  if (u.t > 60 && (u.t >> 4) % 2) txt('Z', W / 2, H - 8, '#888', 'center', 6); X.globalAlpha = 1;
  if (u.t > 60 && ok()) { sc = 'world'; S.fl['memgo' + u.d] = 1; D(MEMLOC85[u.d].see); memSpawn85() }
};
function blurGirl85(x, y, suitcase) {   // Hikari, out of focus
  if (typeof HIK == 'undefined') return; X.save(); X.filter = 'blur(' + Math.max(2, U * 1.4) + 'px)'; X.globalAlpha *= .9; drawChar(HIK, x, y, 0, 0, 1); if (suitcase) r(x + 9, y - 10, 9, 10, '#6a4a5a'); X.restore();
}
function memScene85(d, x, y, w, h) {
  const g = X.createLinearGradient(0, y, 0, y + h);
  if (d == 1) { g.addColorStop(0, '#9ac8e8'); g.addColorStop(1, '#e0f0e0'); X.fillStyle = g; X.fillRect(x, y, w, h); r(x, y + 78, w, 34, '#7ab870'); for (let i = 0; i < 9; i++) ell(x + 8 + i * 14, y + 62, 10, 9, '#5a9a60');
    r(x + 24, y + 24, 4, 70, '#6a4a30'); r(x + 96, y + 24, 4, 70, '#6a4a30'); r(x + 20, y + 22, 84, 5, '#6a4a30'); r(x + 48, y + 27, 1, 38, '#999'); r(x + 70, y + 27, 1, 38, '#999'); r(x + 44, y + 64, 30, 4, '#8a6a40'); blurGirl85(x + 59, y + 76) }
  if (d == 2) { X.fillStyle = '#0c0a18'; X.fillRect(x, y, w, h); for (let i = 0; i < 8; i++) ell(x + 6 + i * 16, y + 30 + (i % 3) * 6, 12, 22, '#1a1630'); const q = X.createRadialGradient(x + 50, y + 84, 2, x + 50, y + 84, 50); q.addColorStop(0, 'rgba(255,170,80,.55)'); q.addColorStop(1, 'rgba(255,120,40,0)'); X.fillStyle = q; X.fillRect(x, y, w, h);
    r(x, y + 90, w, 22, '#3a2a20'); r(x + 44, y + 82, 12, 6, '#ff9a3a'); r(x + 47, y + 76, 6, 7, '#ffd070'); r(x + 66, y + 86, 40, 7, '#5a3a24'); blurGirl85(x + 86, y + 88) }
  if (d == 3) { g.addColorStop(0, '#f8d8a8'); g.addColorStop(.5, '#a8d0e0'); g.addColorStop(1, '#a8d0e0'); X.fillStyle = g; X.fillRect(x, y, w, h); r(x, y + 50, w, 30, '#3a8ab8'); r(x, y + 76, w, 6, '#e8f4f8'); r(x, y + 82, w, 30, '#ecd8a8'); ell(x + 90, y + 20, 10, 10, '#fff0c0'); blurGirl85(x + 58, y + 88) }
  if (d == 4) { X.fillStyle = '#10101c'; X.fillRect(x, y, w, h); r(x, y + 20, w, 36, '#1a2a40'); for (let i = 0; i < 6; i++) r(x + 6 + i * 20, y + 28, 14, 10, '#e8d890'); r(x, y + 56, w, 4, '#888'); r(x, y + 60, w, 52, '#2a2a34'); r(x + 4, y + 62, w - 8, 2, '#e8d040');
    r(x + 34, y + 84, 54, 5, '#6a5040'); r(x + 38, y + 89, 3, 10, '#4a3a30'); r(x + 82, y + 89, 3, 10, '#4a3a30'); blurGirl85(x + 58, y + 88, 1) }
}
// she's there, waiting, when you arrive
function memSpawn85() {
  if (!S) return; const d = S.day, L_ = MEMLOC85[d]; if (!L_ || S.a != L_.a || !S.fl['memgo' + d] || S.fl['mem' + d] || E.some(e => e.kind == 'hik83')) return;
  const mp = areaMap(S.a); let p = L_.find(); if (!p) { const tx = L_.center ? mp.w >> 1 : L_.at[0], ty = L_.center ? (mp.h >> 1) + 2 : L_.at[1]; const q = safeSpot(mp, tx, ty); p = [q[0], q[1]] }
  const e = { k: 'obj', kind: 'hik83', x: p[0], y: p[1], at: [p[0] / T | 0, p[1] / T | 0], walk: 1, a: 1, dir: 0, say: [], ev: 'hikmem85', mem85: d, swing: L_.swing, suit: d == 4 };
  E.push(e);
}
OBJ.hik83 = (x, y, e) => { if (typeof HIK == 'undefined') return; const sw = e.swing ? Math.sin(tick / 30) * 3 : 0; X.globalAlpha = e.a * (.88 + Math.sin(tick / 6) * .05); drawChar(HIK, x + sw, y, e.dir, 0, 1); if (e.suit) r(x + 9, y - 10, 9, 10, '#6a4a5a'); X.globalAlpha = 1 };
EV.hikmem85 = e => {
  if (MEMSC.on) return; const d = e.mem85; e.dir = S.x < e.x ? 1 : S.x > e.x + 8 ? 2 : S.y < e.y ? 3 : 0;
  MEMSC.on = { e, t: 44, d, out: 0, talk85: 1 };   // (the old memory code takes it from here: the sepia, the lines, the fade, memDone)
};
const _makeEnts85 = makeEnts;
makeEnts = function () { _makeEnts85(); try { memSpawn85() } catch (er) {} };
// a little photo card over her, and the way she's in goes in the goal line
const _acts85 = acts80;
acts80 = function () { const out = _acts85(); for (const e of E) if (e.kind == 'hik83' && e.ev == 'hikmem85' && !MEMSC.on) out.push({ x: e.x, y: e.y, n: 'photo85' }); return out };
const _actMark85 = actMark;
actMark = function (x, y, k, still) { if (k != 'photo85') return _actMark85(x, y, k, still); _actMark85(x, y, 'none', still); const yy = y + (still ? 0 : Math.round(Math.sin(tick / 14 + x * .1) * 2)); r(x - 3, yy - 7, 6, 6, '#fff'); r(x - 2, yy - 6, 4, 3, '#8ab8d8'); r(x - 2, yy - 3, 4, 1, '#7ab870') };
const _goal85 = goalText;
goalText = function () { if (S && S.day <= 4 && S.fl['memgo' + S.day] && !S.fl['mem' + S.day]) return 'The photograph shows ' + MEMLOC85[S.day].nm + '. Go there.'; return _goal85() };
// the day's way forward waits for the memory, not just the pieces
const memReady85 = d => !!(S && S.fl['mem' + d]);
const MEMGO85 = d => S.fl['memgo' + d] ? ['Hitori:neutral|...The photograph. ' + MEMLOC85[d].nm[0].toUpperCase() + MEMLOC85[d].nm.slice(1) + '.', 'Hitori:neutral|I have to go there first.'] : MEMNOT83(memCount(d));
Object.defineProperty(LOCKS, 'mem_d1', { get: () => !S || !S.fl.d1_ready ? LOCKS.d1_ready : MEMGO85(1), configurable: true });
const _wu85 = worldUpdate;
worldUpdate = function () { _wu85(); if (S) S.fl.mem_d1 = S.fl.d1_ready && memReady85(1) ? 1 : 0 };
for (const [ev, day, pre] of [['spiderfear', 2, 'd2_throne'], ['pierdive', 3, 'd3_pier'], ['heightfear', 4, 'd4_house']]) {
  const o = EV[ev]; if (!o) continue;
  EV[ev] = function () { if (S && S.day == day && F_(pre) && memCount(day) >= 3 && !memReady85(day)) return D(MEMGO85(day)); return o.apply(this, arguments) };
}
