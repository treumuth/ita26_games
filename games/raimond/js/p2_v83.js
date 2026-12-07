// ==================== v83 (Part Two): Hikari comes home ====================
// In the bad ending you play Hikari from further back now. She's on the last train, in 3D, in the same subway Hitori
// dreamed about: worrying, looking at eleven messages nobody has read, calling. The train pulls into the station, she
// gets off, climbs the stairs, walks down her own street, and lets herself into the dark house, which is where the
// ending (finding Hitori) begins.
// The station is a real model ("FREE // Subway Station & R46 Subway" by Alex Murias - Unikosplay, CC-BY-4.0), converted
// into js/p2_station_data.js, which is only loaded when it's about to be needed.

// ---------------------------------------------------------------- loading the station
const STN = { state: 0, cbs: [], station: null, train: null };
function stationLoad(cb) {
  if (cb) STN.cbs.push(cb); if (STN.state == 2) { const c = STN.cbs.splice(0); c.forEach(f => f()); return } if (STN.state) return;
  STN.state = 1; const s = document.createElement('script'); s.src = 'js/p2_station_data.js'; s.onerror = () => { STN.state = -1 }; document.body.appendChild(s);
}
function stationDataLoaded() {
  const D = STATIONDATA; STN.meta = D.meta;
  D.meta.mats.forEach((m, i) => { if (!m.tex) return; const im = new Image(); im.onload = () => { TX['stn' + i] = { cv: im, size: im.width, glt: null, dirty: 1 } }; im.src = D.tex[m.tex] });
  const t = atob(D.bin), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); STN.raw = u.buffer; D.bin = null;
  STN.state = 2; const c = STN.cbs.splice(0); c.forEach(f => f());
}
const TRAIN83 = new Set(['DriverCabin', 'CabezaTren', 'LateralTren', 'TechoTren', 'PuertasLaterales', 'BajosExterioresTren', 'AsientosInteriores', 'TechoInterior', 'SueloInterior', 'LateralesInteriores', 'PuertaDelantera', 'material', 'Black']);
function f16(h) { const s = (h & 0x8000) ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e == 0 ? s * Math.pow(2, -14) * (f / 1024) : e == 31 ? 0 : s * Math.pow(2, e - 15) * (1 + f / 1024) }
function stationBuild() {
  if (STN.station || STN.state != 2 || !glInit()) return !!STN.station;
  if (!gl.getExtension('OES_element_index_uint')) { STN.state = -1; return false }
  const M = STN.meta, dv = new DataView(STN.raw), st = { idx: 1, groups: [], M: M4ID, vis: true }, tr = { idx: 1, groups: [], M: M4ID, vis: true };
  M.mats.forEach((m, i) => {
    const f = new Float32Array(m.nv * 12), c = m.col || [1, 1, 1, 1];
    for (let v = 0; v < m.nv; v++) { const o = m.off + v * 16, k = v * 12;
      for (let a = 0; a < 3; a++) f[k + a] = M.lo[a] + dv.getUint16(o + a * 2, true) * M.sc[a];
      for (let a = 0; a < 3; a++) f[k + 3 + a] = dv.getInt8(o + 6 + a) / 127;
      f[k + 6] = f16(dv.getUint16(o + 10, true)); f[k + 7] = f16(dv.getUint16(o + 12, true));
      f[k + 8] = m.em ? 1 : c[0]; f[k + 9] = m.em ? 1 : c[1]; f[k + 10] = m.em ? 1 : c[2]; f[k + 11] = m.em ? 1 : 0 }
    const ix = new Uint32Array(STN.raw.slice(m.ioff, m.ioff + m.ni * 4)), b = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    (TRAIN83.has(m.name) ? tr : st).groups.push({ b, ib, n: m.ni, t: m.tex ? 'stn' + i : 'white', name: m.name });
  });
  STN.raw = null; STN.station = st; STN.train = tr; return true;
}
// drawing them: like any other object, but through index lists
const _drawObj83 = drawObj;
drawObj = function (o) { if (o && o.idx) return drawIdx83(o); return _drawObj83(o) };
function drawIdx83(o) {
  if (!o.vis || DRAWMIR) return; gl.uniformMatrix4fv(GP.uM, false, o.M || M4ID); gl.uniform1f(GP.uMir, 0); gl.uniform1f(GP.uSpec, 0);
  for (const g of o.groups) { if (g.hide) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, g.b); const s = 48;
    gl.enableVertexAttribArray(GP.aP); gl.vertexAttribPointer(GP.aP, 3, gl.FLOAT, false, s, 0); gl.enableVertexAttribArray(GP.aN); gl.vertexAttribPointer(GP.aN, 3, gl.FLOAT, false, s, 12);
    gl.enableVertexAttribArray(GP.aU); gl.vertexAttribPointer(GP.aU, 2, gl.FLOAT, false, s, 24); gl.enableVertexAttribArray(GP.aC); gl.vertexAttribPointer(GP.aC, 4, gl.FLOAT, false, s, 32);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texGL(g.t)); gl.uniform1i(GP.uT, 0);
    gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0) }
}

// ---------------------------------------------------------------- where you can walk
// The train's second car, the south platform, the stairs up from it. (Model coordinates, metres; y is up.)
const HKDOORS = [[-9, -7.5], [-3.5, -2], [2, 3.5], [7.5, 9]];
const HKSOLIDS = [-42, -31.5, -20.5, -10, 1, 11.5].map(x => ({ x0: x - .38, x1: x + .38, y0: -1, y1: 5, z0: 3.1, z1: 3.9 }));
function hkFloor(x, z, y) {
  const h = P2.hk, open = h && h.doors > .5;
  // in the car
  if (x > -12.2 && x < 11.4 && Math.abs(z) < 1.2) return .15;
  if (x > -12.2 && x < 11.4 && z >= 1.2 && z < 2.3) return open && HKDOORS.some(([a, b]) => x > a + .15 && x < b - .15) ? .15 : 99;
  if (Math.abs(z) < 2.3 && x > -12.4 && x < 11.6) return 99;
  // the stairs up (bottom at x 15.7, top at x 7) and the landing at the top
  if (z > 6.85 && z < 8.7 && x > 4 && x < 15.75) { const ys = clamp((15.7 - x) / 8.7 * 6.2, 0, 6.33); if (Math.abs(ys - y) < .6) return ys; return 99 }
  // the platform
  if (z >= 2.3 && z < 9.45 && x > -49 && x < 19.6) return 0;
  return 99;
}

// ---------------------------------------------------------------- the stage
const SEAT83 = [-6.4, -1.3];
function startHk() {
  P2.scene = 'dealer'; P2.hk = { ph: 'load', t: 0, off: 200, doors: 0, stand: 0, trainX: 0, said: {} }; P2.name = 'Hikari'; P2.day = 4; P2.font = FONT;
  P2.f = { thrown: 1 }; P2.objective = ''; P2.fade = 1; P2.fadeTo = 1; P2.blink = 0; P2.hideBody = 1; AMB3.stop();
  PL3.x = SEAT83[0]; PL3.z = SEAT83[1]; PL3.y = .15; CAM3.yaw = Math.PI; CAM3.pitch = -.08; CAM3.roll = 0;
  stationLoad(() => { if (P2.hk && P2.hk.ph == 'load') { P2.hk.ph = 'ride'; P2.hk.t = 0; P2.fadeTo = 0 } });
}
const _dealerFrame83 = dealerFrame;
dealerFrame = function (dt) { if (P2.hk) return hkFrame(dt); return _dealerFrame83(dt) };
function hkRumble(v) {
  if (!sndBoot()) return; let s = SND.loops.hkrumble;
  if (!s && v > 0) s = loopMake('hkrumble', null, 0, s => { const n = sNoise('brown'), lp = sF('lowpass', 160, 1), o = sO('sine', 42), og = sG(.25), g = sG(.9); sChain(n, lp, g, s.level); sChain(o, og, s.level); n.start(); o.start(); s.nodes.push(n, o);
    sched(s, t => { sHit('brown', t, .002, .09, .5, s.level, sF('lowpass', 500, 1)); sHit('brown', t + .11, .002, .07, .35, s.level, sF('lowpass', 500, 1)); return t + sR(1.3, 1.9) }) });
  if (s) { if (v <= 0) loopKill('hkrumble'); else loopLevel(s, v) }
}
function hkSay(k, lines, cb, o) { const h = P2.hk; if (h.said[k]) return false; h.said[k] = 1; say3(lines, cb, o); return true }
function hkTick(h) {
  h.t++;
  if (h.ph == 'ride') {   // in the tunnel: dark windows, lights going past, the rumble
    h.off = 200; hkRumble(.9);
    if (h.t == 90) hkSay('r1', ['|The last train home. Nearly empty. Somebody\'s coffee cup rolls under the seats every time the car leans.', 'Hikari|...'], () => {
      hkSay('r2', ['|Her phone. Eleven messages to Hitori since this morning. Delivered. Not one of them read.', 'Hikari|Come on. One word. Anything.',
        'Hikari|I said I needed space. I packed a bag and went to Mari\'s and left her alone in that house.', 'Hikari|Mom says don\'t push her. Give her room. She\'ll come out when she\'s ready.', 'Hikari|...She\'s been getting ready for two years.'], () => {
        choose3(['Call her', 'Text her again'], i => {
          if (i == 0) { SFXN.ping && SFXN.ping(); say3(['|It rings. And rings. And rings.', 'Hitori (voicemail)|Hi, it\'s Hitori. I... probably won\'t call back. Sorry.', '|The beep.', 'Hikari|Hey. It\'s me. I\'m on the train. I\'m coming home, okay? Just... pick up.'], () => { h.ph = 'arrive'; h.t = 0 }) }
          else say3(['|"I\'m on the train. Home in twenty minutes. Please just answer me."', '|Delivered.', 'Hikari|She\'s asleep. She sleeps all day when it\'s bad. That\'s all it is.', 'Hikari|That\'s all it is.'], () => { h.ph = 'arrive'; h.t = 0 });
        }, { q: 'Hikari' });
      });
    });
    return;
  }
  if (h.ph == 'arrive') {   // the station slides in and the train brakes
    const q = clamp(h.t / 540, 0, 1); h.off = 120 * Math.pow(1 - q, 2); hkRumble(.9 * (1 - q * .7));
    if (h.t == 30) say3(['|"This is the last stop. Please take all of your belongings."']);
    if (q >= 1) { h.ph = 'doors'; h.t = 0; SFXN.ping && SFXN.ping(); setTimeout(() => SFXN.ping && SFXN.ping(), 260) }
    return;
  }
  if (h.ph == 'doors') { h.off = 0; h.doors = Math.min(1, h.t / 30); hkRumble(.25); if (h.t == 31) { P2.objective = 'Go home.'; say3(['|The doors open.']) }
    if (h.t > 31 && !h.stand && !subsBusy() && (keys.KeyW || keys.ArrowUp || ok() || P2MOUSE.click)) { h.stand = 1; PL3.z = -.7; PL3.y = .15 }
    if (h.stand) { h.ph = 'walk'; h.t = 0 } return }
  if (h.ph == 'walk') {
    const onPlat = PL3.z > 2.3;
    if (onPlat && !h.left) { h.left = h.t; hkSay('p1', ['Hikari|I always tell her the city looks better at night. She never comes out to see it.']) }
    if (h.left && h.t - h.left > 240 && !h.gone) { h.gone = 1; h.doors = 0; h.dep = 0; SFXN.ping && SFXN.ping() }
    if (h.gone) { h.dep += .0025; h.trainX += h.dep; hkRumble(Math.max(0, .5 - h.trainX / 120)) }
    if (onPlat && PL3.x > 13 && PL3.z > 6 && !h.said.p2) hkSay('p2', ['Hikari|Fifteen minutes from here. Twelve if I run.']);
    if (PL3.y > 5.6 && PL3.x < 7.7) { h.ph = 'exit'; h.t = 0; P2.fadeTo = 1 }
    return;
  }
  if (h.ph == 'exit' && h.t == 70) { hkRumble(0); P2.hk = null; P2.hkPass = 1; p2Stage('sister') }
}
function hkScene(h) {
  const st = STN.station, tr = STN.train; st.M = M4.tr(h.off, 0, 0); st.vis = h.off < 150; tr.M = M4.tr(h.trainX, 0, 0);
  for (const g of tr.groups) if (g.name == 'PuertasLaterales') g.hide = h.doors > .5;
  const lights = [];
  for (let x = -10; x <= 10; x += 5) lights.push({ p: [x + h.trainX, 2.3, 0], c: [.95, .92, .85], r: 4.2 });
  if (st.vis) for (let x = -24; x <= 16; x += 5) lights.push({ p: [x + h.off, 2.9, 5.6], c: [.85, .92, 1], r: 9 });
  if (h.ph == 'ride') { const k = (P2.t * 1.6) % 24; lights.push({ p: [CAM3.x - 12 + k, 1.6, 3.2], c: [1, .75, .45], r: 5 }, { p: [CAM3.x + 12 - k, 1.6, -3.2], c: [1, .75, .45], r: 5 }) }
  if (h.ph == 'arrive' && h.off > 40) { const k = (P2.t * (h.off / 40)) % 24; lights.push({ p: [CAM3.x - 12 + k, 1.6, 3.2], c: [1, .75, .45], r: 5 }) }
  return { objs: [st, tr], solids: HKSOLIDS, floorAt: hkFloor, lights, amb: [.075, .075, .09], fog: [.008, .008, .012], fogR: [8, 55], snap: .5, glow: 1,
    onStep: () => { SFXN.step && SFXN.step(PL3.z > 2.3 ? 'tile' : 'wood', .35) } };
}
function hkFrame(dt) {
  const h = P2.hk;
  if (h.ph == 'load') { if (STN.state < 0) { P2.hk = null; P2.hkPass = 1; p2Stage('sister'); return } return }
  if (!stationBuild()) return;
  hkTick(h); if (!P2.hk) return;
  const scn = hkScene(h);
  if (!P2.ui && !P2.cut) {
    p2Walk(scn, dt, !!h.stand);
    if (!h.stand) { CAM3.x = SEAT83[0]; CAM3.z = SEAT83[1] + .05; CAM3.y = .15 + 1.12 + Math.sin(P2.t / 9) * .003 * (h.ph == 'ride' ? 1 : 0) }
  } else if (!h.stand) { CAM3.x = SEAT83[0]; CAM3.z = SEAT83[1] + .05; CAM3.y = 1.27 }
  if (h.ph == 'ride' || h.ph == 'arrive') CAM3.roll = Math.sin(P2.t / 37) * .006;
  render3D(scn);
}
// the stage itself: the bad ending now starts here, then goes on to the house
const _stage83 = p2Stage;
p2Stage = function (st) {
  if (st == 'sister' && !P2.hkPass) st = 'hksub';
  if (st == 'hksub') { P2.stage = 'hksub'; ST2s('stage', 'sister'); P2.ui = null; P2.cut = null; P2.subs = []; ME.vm = null; P2.vmExtra = null; P2.pose = null; P2.seated = 0; P2.wantLock = true; startHk(); return }
  const r = _stage83.apply(this, arguments.length ? [st] : arguments);
  if (st == 'sister') { P2.hkPass = 0; hkOutside() }
  return r;
};
// the bad day starts loading the station in the background, so there's no wait at the end
const _stage83b = p2Stage;
p2Stage = function (st) { const r = _stage83b.apply(this, arguments); if (st == 'day3') setTimeout(() => stationLoad(), 4000); return r };

// ---------------------------------------------------------------- walking home: the street, the gate, the front door
function hkOutside() {
  P2.subs = []; P2.objective = 'Go home.'; P2.out2 = 1; P2.outside = 1; H3.ext.vis = true; if (H3.extra.gate) H3.extra.gate.vis = false;
  for (const b of H3.solids) { if (b.outer) b.off = true; if (b.outdoor) b.off = false; if (b.gate) b.off = true }
  PL3.x = -3.5; PL3.z = 19.6; PL3.y = 0; CAM3.yaw = -Math.PI / 2; CAM3.pitch = 0; P2.fade = 1; P2.fadeTo = 0;
  if (typeof _frontFn78 == 'function') _frontFn78();
  const g = H3.inter.find(i => i.id == 'gate'); if (g && !g.hk83) { const o = g.on; g.hk83 = 1; g.on = function () { if (P2.day == 4) return say3(['Hikari|The gate\'s open. She never shuts it.']); return o.apply(this, arguments) } }
  say3(['|Her street. Wet from the rain, and quiet the way it only is after midnight.']);
}
const _sisterTick83 = sisterTick;
sisterTick = function () {
  _sisterTick83();
  if (P2.out2 && !P2.f.hkGate && Math.hypot(PL3.x - 8.7, PL3.z - 18.2) < 4) { P2.f.hkGate = 1; say3(['Hikari|Every window\'s dark.', 'Hikari|She always leaves the hall light on for me. Always. Even when she\'s angry at me.']) }
};
const _goout83 = CUTS.goout;
CUTS.goout = function (c) {
  _goout83(c);
  if (c.t == 60 && !c.out && P2.day == 4 && !P2.f.hkIn) { P2.f.hkIn = 1; P2.objective = ''; say3(['Hikari|Hitori? I\'m home.', 'Hikari|...Hitori?', 'Hikari|Why are all the lights off?'], () => { P2.objective = 'Find Hitori.' }) }
};
// (startSister used to say these the moment the stage began, standing in the hall; now they wait until she's inside)
const DREAMSPR83 = {"hitori": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAiCAYAAABMfblJAAAFJ0lEQVR4Xu1XzW8bVRCf/fB6d73x+is433GK0qQUiAAhpKIi0QNXLr1wAA7ckJBQJQ5I9A9AlVCFeuWAUI+ckDiABGeEKhQQqnqgSlMnTho7sZ3113q9D/1ms26S9TpB6pGRVm+9772ZN7/5vZkx0f9CRBJJ4lkBIZ+lCMYUWT7T6LM8lCCJPYz1EsZUWRm7JpSxHiqyIgxNJ1UKlkGxqRtC15LCMkyBeTyCBNlWOtQ5Fv5Ygwk1ISzTorQ1gXciSSJAm03brLyQyZKmJviBeL5P+XSWkgltbJTUuFlZkkiVZfI8j5eUpmZ47A8GZCQ10pIaFfN56vRc6tf7PKeqKkmSNNZgrIe+EHxqiKkbbMC2J8jzBnRw6JChJ3nOTltULEzy4VRVIVkez8PY4yA2gAvGYLg0N02dbm94eheeDQaUUBQ+AAy2ux1yvT4N/EGs3lhIfd+nvtcnXc+w0kbjkD0MjcJjRCv0FNBCsG+cjDQIwpi6SboWEADKQ4GBvKxSzfd4LLdbx+YnOJ4DHwERI72MGJxQk+I53SLLMmnDaZJOGsMHwQjjNZ3YU4y1/TrNzRTp4eYms/nK4jKvfbBXEbtOI2I0EuFDryc96TqUz9n02sI8k4LhOyLNnJlihfC0ul+niZTJv0Gc377/ht+39vao3e2ORDZisGjZ4pX5JXq0WaFf7v99AkoYAJQQwAnGXl1d4fimTINeffcDNjY7OUmmrp/P4HFBhmm1O/TG0hJ9d+smrRQKw2kY/vnb2/wbRiGAFKH4T5I1UmJtal68//Y1YVu2uPbCi6I0PYsUxw++//nDXf6OHItvxdykWFtd5VyK+eetvAAXRhmOQHrQaUmbjf2AJG6PWQgPXp8t8fPZjY947vaXn9NbpRW6mJukd9ZeYohDqZJHXRp9PSIsnbYz4tLsHO/tuEHgf7z3B/16907kwHe+vsnfrn/yxfA+QkC2+1tlqjTqkT0RD/fbbVovb9GjjW1O2GAlcuStrwIGnpar7308vJuoJ1u7T+je5mOqtloj18dmmn9a9WFZwtWAlz99+Ck1nUPStCS12g6TJJfJENVb5BkpTm8PDw44FHEZJ+Ihsj08AuW5LB1d+IwfJGdOd0cZCNUC16Eh+dRIokQNOMUFJW20LxGDAlXC87gEhYIc2jUTfIhFM0OXp4p0YWFhmNIuZLPDtdiH/dBzLpYqikL6UemBNyz1IB5QtrgwzXfQ6AYJACmttt/gd1VW+BDIPuf28LiEkAIyQAeB8o1yhRynzb9TpkXltsPv+UyOR5StTu9pKTsuEUh7rsvQ4aSIxYNqld8bTYdH5NgCqXzXwqSO5I30BkLhG+9XE1xTT8N6wmBYdEEOCBRgM9IbBKPXOWo5rPSwBqJy4DAIQVjK8D6KqSeohPYAlHeg2BswC8u7O2zs8sVljqVqqJycF0sz5Py+TnYhR4+3K9Rxe7S2usIJvguUuBBHiXPCQwTaAs1bzaGXiAtqHCALBUZDQZm6/uYVMrTksBuAjrg29kSBDCEFHKhvIMqg2mSPUHZQCWxccEPl8hVWBhAI1wbI4I42nCZ1XSbN+AKM5idognyGFNUcSpF1HC0AY32vwtlk2w2uChiKNeh74BngxP5RxvjqnGZR2HE1nKboex53YhAwFgzdcbu0W6txN/fypWXaWf+LPTwgrA2uSt/rx3ZtsROhhDCDQBC0hIAsn85wgoBntb0ql6NxhkI50yCE/2Mkg8a31+9zjNHSIyuhQ3c67XPpgfwLE7lSq1mWtjsAAAAASUVORK5CYII=", "hikari": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAiCAYAAABMfblJAAAFPElEQVR4Xu2WW2gc9xnFfzM7t53VrvYiaVeXlerKii+yZWxZtKkS4iRtHKibkrQ4EBIKLaUQKH3qY1/62KdQSB56g/altJCk4KeGEkJCILQksZPGUeTEuq9W193Z3ZnZnWuZLX4xGmlFoU85rzP8z/9853zf/4Mv8SWOCeE4/4/nh8KD/l/d3+75HKlXwogsCF38EIIQwiAgCHzKI8XoiO5FeiHu6WYRmawkyOgpZDFB3bbxgoBsMklK1zBME9v16FjtI0mPVBiRaUmV4WwWPwwJfJ8+VcELQkRRwLRs+pM6IiadHsolHvZP1zPBI5vSsRwHx3G7tdNVlWwqSRiCIkm0PY9QSCAIfqzP9xBLGJH94ImHEWWNPaPJ/OwZzp89iet5iAkRQRAQCSmPFnnqiYdIdFx+ODfHtbPTh5IeWtJwv8V8ucz6fo2PF1dRVZmpiWFWNncJg5C0nmRjc4vq9l73EvW6RSmbOrSwByqM1P3+W9+lqKV4cnKSoVyG9e09dnZq7Ow1CIIAx/ewHBcQ8bwAXxZRdIWi3sfvrj4eq/LAlEaE35uaYqFu4HguVaeNrmnoqkLDtPj67HkuTp/klT++TnRC5GnkrdC2GUgo3KzVYtMaH5qEwFg2w4c7VQRRxA9CwjBgr97g8qkTPPPog0wM5VHEkHangypLVKwWlyYneGysFKswljCvpTk3Okwulez23E6thijBd775IBcvX0DNF5i9cLrb+KIsYdodDNNmdb/GoJ6P9fFAwmhi/Pbm+/zh/Q/I9PdTM5o898yTCIrKSmWLU2dPIek65y7NcOOdfzExPszttVUuz5xhoVHnL4u3Y0t6eErVBOe/UmZttcr4UIHrP3+RPatNy7S6Zb4wfYobv/kV733wIa/+4y1KhQJboQC7RqzC2NC4ASQVkZQkUSwNUDMa/OT5p/nxC9dpWDbdrncdKpUqP/3lSxgNE10UqOzXutPIDRMHqowlnCgXKWXSfLG0wYsvXOPlv75Bdb/O2GA/mVwWURTxOm021raQZY1rj8yxsLzGnbsr9BcH2FjfPpAwNjQnyyMYbYeK2eKdW5/huC7TUxNcffxhBtMpHhgroqoqF2dO4/guOy2L1VodOdXH7Mw0T1+ZOzCpsQoHB7LUG2Z3jlbrBroq8Yuf/QhFFFla36KYT/P5SoWrV77GS396jY/+vUi+rw9NUfl0eRldSx5PYXV3l1w6RRA1NDA/O8NXSwUEWWJ0YpTr33+KZC6LqijMXzzXDRKCQEDAifJobGhiU5pPZ0ipKnXTpl/XePbbj5HUFG5/tsTf3/4nf7vxJkarwaUTIzz6jcvs1hv8+fU3GB8a6A6I+ekJ+ITw/kc51sPIM8fzMW2bZDpFuj9DoTTCF+tVNtY2Wbhzlzufr7DXMBko5Dh9Zgq73e6qNFot3v1k5XglFQKfvWYTSUygaUkMo0nTNBHkBLquUSrk0DSN4fIYvtPBNS0kSaJpW3TaXmzjx64Y0QDXVRknBFEWGSnku81uNFpICKQ09b/9KEsM5NLdp+q9W7dRFRm/4x9/eEe1tzounuPimB2W1qsY+wbJSLEiIyUSiNEj7PosLVd47c23kUKRT1/99aHvYc9LVEKRSKtaZBFyQiKVVGm2O4gCGKaFYXfQoo9HbG9HLlH3cGVulluLi3TsDtuNfYJayGA6gxf4oCbR2s6RG1uEnhRGiDwdLuUwahanz07SbDVZXd4koSpY0ZTpcRk+dGu7H6uVLSbHS2xsbHJz4S7FgRwt2z7Us/vRs8J7Kv/XVf//jv8ASuRBxHBwn0QAAAAASUVORK5CYII="};

// ---------------------------------------------------------------- the photograph from the dream (Part One's torn photo)
// If Hitori put the photograph back together in the dream, it's standing on her nightstand when she wakes up. Nobody
// knows how it got there. (Drawn from the two girls' sprites, so it looks like the dream.)
tex('dreamphoto', 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ac8e8'); gr.addColorStop(.7, '#d8e8d0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6aa860'; g.fillRect(0, 46, w, 18); g.fillStyle = '#5a4030'; g.fillRect(8, 6, 3, 44); g.fillRect(53, 6, 3, 44); g.fillRect(6, 5, 52, 3); g.fillStyle = '#888'; g.fillRect(21, 8, 1, 26); g.fillRect(42, 8, 1, 26); g.fillStyle = '#7a5a40'; g.fillRect(18, 34, 28, 3) });
{ let n = 0; const ims = ['hitori', 'hikari'].map(k => { const im = new Image(); im.onload = () => { if (++n == 2) { const g = TX.dreamphoto.g; g.imageSmoothingEnabled = false; g.drawImage(ims[0], 0, 0, 28, 34, 17, 4, 28, 34); g.drawImage(ims[1], 0, 0, 28, 34, 27, 3, 28, 34); g.fillStyle = 'rgba(255,230,180,.18)'; g.fillRect(0, 0, 64, 64); TX.dreamphoto.dirty = 1 } }; im.src = DREAMSPR83[k]; return im }) }
const _buildHouse83 = buildHouse;
buildHouse = function () {
  const first = !H3.built; _buildHouse83(); if (!first) return;
  const pl = H3.inter.find(i => i.id == 'pills'); if (!pl) return; const b = pl.box, x = (b[0] + b[3]) / 2 - .02, y = b[1], z = (b[2] + b[5]) / 2 - .3;
  H3.extra.dreamphoto = single(m => { m.box('dwood', x - .02, y, z - .1, x + .02, y + .25, z + .1); m.box('dreamphoto', x - .024, y + .02, z - .085, x + .024, y + .23, z + .085, { fit: true }) }, false);
  lRaw(() => inter('dreamphoto', [x - .14, y, z - .1, x + .14, y + .3, z + .1], 'Photograph', () => say3(P2.day == 4
    ? ['Hikari|...This is us. The swing at the park. I remember Mum taking it.', 'Hikari|She kept it. All this time she kept it right by her bed.']
    : ['|A photograph in a little wooden frame. Two girls on one swing, in summer, laughing at the camera.', 'Hitori|...I don\'t remember putting this here.', 'Hitori|I don\'t remember this photo at all. But I know it. I know it from somewhere.', ...(P2.day >= 2 ? ['Hitori|The other girl\'s face keeps sliding out of focus when I try to look at it.'] : [])]), () => !!H3.extra.dreamphoto.vis));
};
const _hs83p = houseScene;
houseScene = function (...a) { const s = _hs83p(...a); if (H3.extra.dreamphoto) H3.extra.dreamphoto.vis = !!p1Ch().photo; return s };

// ---------------------------------------------------------------- day 2's evening: going out for food
// When the day's list is done, she's hungry, and the fridge is empty. The noodle stand on the corner is open late. It's
// two minutes away. Out of the front door, through the gate, along the street, order, pay, come home, eat.
const STALL83 = { x: 15.2, z: 20.4 };
tex('stallsign', 64, (g, w, h) => { g.fillStyle = '#1a0c10'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5a4a'; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.fillText('NOODLE', 32, 26); g.fillStyle = '#ffd07a'; g.fillText('KING', 32, 46) }, 64);
const _buildHouse83b = buildHouse;
buildHouse = function () {
  const first = !H3.built; _buildHouse83b(); if (!first) return; const { x, z } = STALL83;
  H3.extra.stall83 = single(m => {
    m.box('dwood', x - 1.2, 0, z - .45, x + 1.2, 1.02, z + .45); m.box('dwood', x - 1.25, 1.02, z - .5, x + 1.25, 1.07, z + .5);
    for (const dx of [-1.15, 1.15]) for (const dz of [-.4, .4]) m.box('dwood', x + dx - .04, 0, z + dz - .04, x + dx + .04, 2.25, z + dz + .04);
    m.box('dwood', x - 1.3, 2.25, z - .7, x + 1.3, 2.32, z + .7);
    m.box('stallsign', x - .55, 2.32, z - .52, x + .55, 2.82, z - .48, { col: [1, 1, 1, 1], fit: true });
    for (const dx of [-.95, -.35, .35, .95]) m.box('white', x + dx - .1, 1.85, z - .68, x + dx + .1, 2.15, z - .62, { col: [1, .35, .25, 1] });
    m.box('white', x - .3, 1.07, z - .15, x - .02, 1.27, z + .15, { col: [.75, .75, .78, 0] }); m.box('white', x + .2, 1.07, z - .1, x + .5, 1.22, z + .2, { col: [.75, .75, .78, 0] });
    // the man behind the counter: only a shape against the light
    m.box('white', x - .2, 1.02, z + .55, x + .2, 1.75, z + .8, { col: [.06, .05, .06, 0] }); m.box('white', x - .11, 1.75, z + .58, x + .11, 2.02, z + .78, { col: [.06, .05, .06, 0] });
  }, false);
  H3.extra.bag83 = single(m => { const fd = H3.inter.find(i => i.id == 'ksink'), b = fd.box, bx = b[0] - .45, bz = (b[2] + b[5]) / 2; const ty = b[1] + .11; m.box('white', bx - .12, ty, bz - .1, bx + .12, ty + .2, bz + .1, { col: [.92, .9, .86, 0] }); m.box('white', bx - .1, ty + .2, bz - .02, bx + .1, ty + .23, bz + .02, { col: [.9, .3, .25, 0] }) }, false);
  lRaw(() => {
    hs(x - 1.25, -.1, z - .5, x + 1.25, 2, z + .9).outdoor = 1;
    inter('stall83', [x - 1.25, .8, z - .6, x + 1.25, 1.6, z + .5], 'Noodle stand', () => P2S.stall83(), () => !!H3.extra.stall83.vis);
    const fd = H3.inter.find(i => i.id == 'ksink'), b = fd.box, bx = b[0] - .45, bz = (b[2] + b[5]) / 2;
    inter('bag83', [bx - .2, b[1] + .05, bz - .2, bx + .2, b[1] + .4, bz + .2], 'Noodles', () => P2S.eat83(), () => !!H3.extra.bag83.vis);
  });
};
P2S.stall83 = function () {
  if (P2.f.din != 1) return say3(['|The man at the stall nods at her without looking up.']);
  say3(['|Steam, and the smell of broth, and a radio playing something old.', 'Vendor|What\'ll it be.'], () => choose3(['Shoyu ramen', 'Spicy miso', 'Whatever\'s cheapest'], i => {
    say3([i == 2 ? 'Vendor|Plain shoyu. Four-fifty.' : 'Vendor|' + ['Shoyu', 'Miso'][i] + '. Four-fifty.', '|She pays with exact change. She counted it out at home, twice.', 'Vendor|...Haven\'t seen you round here before.', 'Hitori|I live... just there. The house with the hedge.', 'Vendor|Huh.', 'Vendor|Thought that place was empty.', '|He puts the carton in a bag and puts the bag on the counter.', 'Hitori|...Thank you.', 'Hitori|I did it. I went outside and bought noodles. Like a person.'], () => { P2.f.din = 2; P2.objective = 'Go home and eat.' });
  }, { q: 'Vendor' }));
};
P2S.eat83 = function () {
  if (P2.f.din != 2) return;
  P2.fadeTo = 1; setTimeout(() => { H3.extra.bag83.vis = false; P2.f.din = 3; P2.objective = 'That\'s enough for one day. Go to bed.'; P2.fadeTo = 0;
    say3(['|She eats standing up at the counter, straight out of the carton.', '|It\'s too hot and too salty and it\'s the best thing she\'s eaten in weeks.', 'Hitori|...', 'Hitori|Maybe I can do that again. Not tomorrow. But again.']) }, 700);
};
function din83Tick() {
  if (P2.day != 2 || !P2.d2b || P2.cut || P2.ui || P2.choice || subsBusy()) return;
  if (P2.d2b.ready && !P2.f.din) { P2.f.din = 1; say3(['|Her stomach growls. Loudly.', 'Hitori|...There\'s nothing left in the fridge. I ate the last of it at lunch.', 'Hitori|The noodle stand on the corner is open late. It\'s right there. Two minutes.', 'Hitori|People do that. They just... go.'], () => { P2.objective = 'Get dinner. The noodle stand on the corner, out of the front door.' }) }
}
const _bed83 = P2S.bed;
P2S.bed = function () { if (P2.day == 2 && (P2.f.din == 1 || P2.f.din == 2)) return say3([P2.f.din == 1 ? 'Hitori|I\'m too hungry to sleep. My stomach won\'t shut up.' : 'Hitori|Eat first. It\'s getting cold.']); return _bed83.apply(this, arguments) };
// the front door: out for food on day 2, back in with it; on the bad day it doesn't go where it should
function front83() {
  if (typeof _frontFn78 == 'function') _frontFn78(); const fd = H3.inter.find(i => i.id == 'frontdoor'); if (!fd || fd.fn83) return; const o = fd.on; fd.fn83 = 1;
  const g = H3.inter.find(i => i.id == 'gate'); if (g && !g.d83) { const go = g.on; g.d83 = 1; g.on = function () { if (P2.day == 2) return say3(['Hitori|The stand\'s just along the street. Two minutes.']); return go.apply(this, arguments) } }
  fd.on = function () {
    if (P2.day == 2 && P2.f.din == 1 && !P2.out2) return goOut(true);
    if (P2.day == 3 && !P2.f.loop83 && !P2.cut) { P2.f.loop83 = 1; return frontLoop83() }
    return o.apply(this, arguments);
  };
}
const _goout83b = CUTS.goout;
CUTS.goout = function (c) {
  _goout83b(c);
  if (c.t == 34 && P2.day == 2) { for (const b of H3.solids) if (b.gate) b.off = true; if (H3.extra.gate) H3.extra.gate.vis = false; H3.extra.stall83.vis = !!c.out }
  if (c.t == 60 && P2.day == 2) { if (c.out && !P2.f.dinOut) { P2.f.dinOut = 1; P2.subs = []; say3(['|Cold air. Cars hissing past on the wet road. The whole city humming.', 'Hitori|...Okay. Okay. Just to the corner.', 'Hitori|Nobody\'s looking at me. Nobody\'s looking.']) }
    if (!c.out && P2.f.din == 2) { H3.extra.bag83.vis = true; P2.objective = 'Eat.'; say3(['|She puts the bag down by the sink. Her hands are shaking. Good shaking, maybe.']) } }
};
// ---------------------------------------------------------------- the bad day: the house doesn't hold still
// The front door opens onto the upstairs hall. There's one more stair than there should be. Doors you aren't looking at
// close on their own. (On top of the room swap and the darkroom from v78.)
function frontLoop83() {
  P2.cut = { k: 'loop83', t: 0 }; P2.fadeTo = 1; SFXN.doorOpen && SFXN.doorOpen([8.7, 1, HOUSE_D - .2]);
}
CUTS.loop83 = function (c) {
  const t = ++c.t;
  if (t == 34) { const st = H3.inter.find(i => i.id == 'wardrobe'), b = st ? st.box : null; PL3.y = 3; if (b) { const hd = H3.doors.find(d => d.id == 'hitori'); PL3.x = hd ? hd.hx - .9 : b[0] - 1.2; PL3.z = hd ? hd.hz + .55 : b[2] } CAM3.yaw = Math.PI / 2; CAM3.pitch = 0; SFXN.doorClose && SFXN.doorClose([PL3.x, 4, PL3.z], .5) }
  if (t == 40) P2.fadeTo = 0;
  if (t == 70) { P2.cut = null; say3(['|The front door opens onto the upstairs hall.', '|Her own bedroom door, right there in front of her.', 'Hitori|...No. No, that\'s not how the house goes.', 'Hitori|That\'s not how the house goes.']) }
};
function bad83Tick() {
  if (P2.day != 3 || P2.cut || P2.ui) return;
  if (!P2.f.stair83 && PL3.y > 2.6) { P2.f.stair83 = 1; say3(['|She counts the stairs without meaning to.', '|Fifteen.', 'Hitori|...There have always been fourteen.']) }
  // a door behind her closes on its own, now and then
  P2.f.slamT = (P2.f.slamT || 1500) - 1;
  if (P2.f.slamT <= 0) { P2.f.slamT = 2400 + Math.random() * 1800; const f = camFwd();
    const cand = H3.doors.filter(d => d.to > .5 && !d.locked && d.id != 'front' && Math.abs((d.y || 0) - PL3.y) < 2 && Math.hypot(d.hx - PL3.x, d.hz - PL3.z) < 9 && ((d.hx - CAM3.x) * f[0] + (d.hz - CAM3.z) * f[2]) < -.5);
    const d = cand[(Math.random() * cand.length) | 0]; if (d) { d.to = 0; SFXN.doorClose && SFXN.doorClose([d.hx, (d.y || 0) + 1, d.hz], .9) } }
}
LOOK2.familyphoto = ['|The photo has been turned round to face the wall.', '|On the back, in pencil: "Don\'t look."', 'Hitori|...I didn\'t do that. I didn\'t.'];
LOOK2.fridge = LOOK2.fridge || ['|Every magnet on the fridge has been moved into a perfect line.'];
const _p2AmbTick83 = p2AmbTick;
p2AmbTick = function () { _p2AmbTick83(); try { din83Tick(); bad83Tick() } catch (e) {} };
const _stage83c = p2Stage;
p2Stage = function (st) { const r = _stage83c.apply(this, arguments); try { front83() } catch (e) {} if (H3.extra.stall83) H3.extra.stall83.vis = !!P2.out2; if (H3.extra.bag83 && P2.day != 2) H3.extra.bag83.vis = false; return r };

// ---------------------------------------------------------------- no "PART TWO" card; a quiet hint about the controls instead
// The end of the dream goes black, and that black is the inside of her eyelids: she wakes up. (The content warning is
// shown once at the very start of the game now, before the title screen.)
try { ST2s('warned', 1) } catch (e) {}
const _p2BeginW83 = p2Begin;
p2Begin = function () { try { ST2s('warned', 1) } catch (e) {} P2.hint83 = 0; return _p2BeginW83.apply(this, arguments) };
const _drawSubs83 = drawSubs;
drawSubs = function () {
  _drawSubs83();
  try { if (sc == 'p2' && P2.stage == 'day1' && !P2.cut && !P2.ui && !P2.choice && (P2.hint83 || 0) < 720) { P2.hint83 = (P2.hint83 || 0) + 1; const a = Math.min(1, P2.hint83 / 60, (720 - P2.hint83) / 90) * .7;
    sU(); X.globalAlpha = a; ptxt('W A S D: walk    mouse: look    Z or click: use    Tab: pause', W / 2, 8, '#ccc', 'center', 5.5, FONT, 'rgba(0,0,0,.6)'); X.globalAlpha = 1 } } catch (e) {}
};

// ---------------------------------------------------------------- saving from the pause menu, and autosave
// Tab / P: Resume, Settings, Save game (into one of the three slots), Quit to title. Each new part of the story also
// saves itself into the slot you were playing in.
p2Pause = function () { if (P2.ui || P2.cut || P2.choice || (P2.scene != 'house' && !P2.hk)) return; P2.ui = { k: 'menu', page: 'main', sel: 0, t: 0 }; p2Unlock() };
const _items83 = p2MenuItems;
p2MenuItems = function (u) { if (u.page == 'main') return ['Resume', 'Settings', 'Save game', 'Quit to title']; if (u.page == 'save') return [0, 1, 2].map(i => summ(i)).concat(['Back']); return _items83(u) };
const _menuUp83 = p2MenuUpdate;
p2MenuUpdate = function (u) {
  const items = p2MenuItems(u);
  if (u.page == 'save') { u.t++; const n = items.length; if (up()) { u.sel = (u.sel + n - 1) % n; beep(500, .03) } if (dn()) { u.sel = (u.sel + 1) % n; beep(500, .03) }
    if (u.t > 4 && ok()) { if (u.sel == 3) { u.page = 'main'; u.sel = 2 } else { p2Save(u.sel); ST.set('syn_lastslot', u.sel); u.saved = u.sel; u.savedT = 90; beep(660, .2) } }
    if (u.t > 4 && (esc() || hit.KeyX)) { u.page = 'main'; u.sel = 2 } if (u.savedT) u.savedT--; P2MOUSE.click = 0; P2MOUSE.moved = 0; return }
  if (u.page == 'main' && u.t > 4 && ok() && items[u.sel] == 'Save game') { u.page = 'save'; u.sel = 0; u.t = 0; beep(700, .04); return }
  return _menuUp83(u);
};
const _drawMenu83 = drawP2Menu;
drawP2Menu = function (u) {
  if (u.page != 'save') return _drawMenu83(u);
  sU(); X.globalAlpha = .82; r(0, 0, W, H, '#000'); X.globalAlpha = 1; ptxt('Save game', W / 2, 30, '#eee', 'center', 11, FONT, null);
  p2MenuItems(u).forEach((it, i) => { const on = u.sel == i, y = 62 + i * 16; if (on) r(W / 2 - 90, y - 2, 180, 13, '#2a2630'); ptxt(it, W / 2, y, on ? '#fff' : '#999', 'center', 7.5, FONT, null) });
  if (u.savedT) ptxt('Saved to slot ' + (u.saved + 1) + '.', W / 2, 136, '#cfc', 'center', 7, FONT, null);
  ptxt('Z: save into this slot      X: back', W / 2, H - 16, '#666', 'center', 5.5, FONT, null);
};
const _stage83d = p2Stage;
p2Stage = function (st) {
  const r = _stage83d.apply(this, arguments);
  setTimeout(() => { try { const sl = +ST.get('syn_lastslot'); if (sc == 'p2' && !isNaN(sl) && ST.get('syn_lastslot') != null && P2.stage != 'hksub') p2Save(sl) } catch (e) {} }, 1500);
  return r;
};
// the station model's credit, on the end card (CC-BY-4.0 asks for it)
const _card83 = drawCard3;
drawCard3 = function (u) { _card83(u); if (u.k == 'end') { const a = clamp((u.t - 480) / 90, 0, 1); X.globalAlpha = a * .8; ptxt('Subway station and train: "FREE // Subway Station & R46 Subway" by Alex Murias (Unikosplay), CC-BY-4.0', W / 2, 172, '#555', 'center', 4.5, FONT, null); X.globalAlpha = 1 } };
