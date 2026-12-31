'use strict';
/* ────────────────────────────────────────────────────────────────
   COMBAT FX (ruling 152) — what a fight looks like beyond the beams:
   the damage our shots do to their ship, its destruction, and what
   their shots do to our bridge. The effects are the approved Combat FX
   reference's own drawing (impact, scarsOn, fumes, sparks, boom,
   fracture, signature, wreck; barrier, spray, arcB, panels, feedback),
   moved into the game's layers. This file only DRAWS: every rule of
   the fight (who hits, for how much, what absorbs it, when it lands)
   stays in combat.js, which tells this file what happened:
     begin(fight)        a fight mounts
     hullHit(o)          our shot landed on their hull, at a point
     kill(o)             their ship is destroyed (a kill shot or FINISH THEM)
     shipGone()          their ship left (their retreat, our escape)
     volley(o)           they fire: returns where each shot is headed
     landed(kind, o)     that volley resolved — once, however many guns
     fire(o)             we fire a fitted gun (ruling 153): returns when it lands
     fired(o)            that shot is settled — once; its gun may have burned out
     frame / guns / contact / finish   one drawn frame of the effect loop
     clear()             the fight is torn down, or a new event begins
   No draw here calls Math.random: the cosmetic dice are this file's own
   (rng below), seeded from the ship and the count of hits and volleys,
   so effects never touch the fight's rolls.

   Three layers, back to front:
     #combat-fx-canvas       cut to the bridge art's window, so seen
                             through it: hull damage, wreckage, the shield
                             and REX's interceptors (and combat.js's beams)
     #combat-cockpit-canvas  over the bridge art, under every panel:
                             sparks at the glass, the red vignette,
                             emergency lighting, the blackout
     #combat-over-canvas     over the panels: interference, the dimmed
                             instruments, the power-failure notice
   Damage numbers are DOM (combat.js) and sit above all three.

   Hull damage is drawn in the ship's own native pixels (an offscreen
   canvas, copied up whole at the ship's scale, where the ship's element
   is on that frame), the scorch marks cut to the hull of the frame on
   screen, so both ride the ship through its animation, a recoil and
   any scale. A mark follows the hull pixel it
   was made on through all 60 frames with the ship's motion data
   (sprites/backgrounds/ship_exterior/pirate_hull_motion.json, read once
   at boot; the file:// bundle carries it and the pirate sheets). The
   spritesheets themselves are never changed.

   Load-order note: loaded before combat.js; like it, nothing here reads
   engine globals (loadJSON, PauseBus) before a function is called.
   ──────────────────────────────────────────────────────────────── */
(function () {
  const { sin, cos, round: R, floor: F, PI, hypot: H, min, max } = Math, TAU = PI * 2;
  const WIN = { left: 160, top: 93, right: 800, bottom: 498 };
  const MOTION_PATH = 'sprites/backgrounds/ship_exterior/pirate_hull_motion.json';
  const SPECIES = ['human', 'insect', 'reptile', 'robot', 'rock', 'unknown', 'water'];
  const palette = ['#97342a', '#f76224', '#ffb13a', '#ffefa0', '#fffbe4'], arc = ['#1c799e', '#4ddbe6', '#eaffff'];
  const mat = { human: '#ff934b', insect: '#b6e56f', water: '#6af3ee', robot: '#89ccff', rock: '#ffbc68', reptile: '#fed369', unknown: '#bf97ff' };
  const warm = ['#f56822', '#ffb43a', '#ffec96'], cold = ['#4db8ff', '#75f8ff', '#ddffff'], green = ['#4cf0a1', '#afffe2', '#1ebb84'];
  // Six spots about the middle of a hull (offsets from the frame's centre):
  // where a destruction's internal explosions go off.
  const SITES = [[0, 0], [-25, -6], [21, 6], [-7, 13], [14, -11], [-15, 2]];
  const RUPTURE = 0.38;   // s: a doomed ship holds together this long after the blow
  const CONTACT_TAIL = 1.15; // s: the longest a shot's contact effect plays after it arrives
  function rng(seed) { return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296); }
  function surface(w, h) { const a = document.createElement('canvas'); a.width = w; a.height = h; return a; }
  const $ = id => document.getElementById(id);
  const stillOnly = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ══ Ship data ══════════════════════════════════════════════════ */
  let motion = null, motionLoad = null;
  const ships = new Map(); // ship key → prepared data, null (cannot be prepared) or a pending Promise
  // Never rejects: without the file a fight shows the plain hit flash and the old break-up.
  function load() {
    if (!motionLoad) {
      motionLoad = loadJSON(MOTION_PATH).catch(() => null).then(m => {
        motion = (m && m.version === 1 && m.frameCount === 60 && m.ships && typeof m.ships === 'object') ? m : null;
      });
    }
    return motionLoad;
  }
  function shipKeyOf(url) {
    const m = url && /ship_exterior\/(pirate\/([a-z]+)\/([0-9]+))\/spritesheet\.png$/.exec(url);
    return m ? { key: m[1], species: m[2], id: +m[3] } : null;
  }
  // Where frame-0 pixel i is in frame f.
  function track(d, i, f) { const a = d.tr[d.lut[i]]; return [i % d.w + a.charCodeAt(2 * f) - 128, F(i / d.w) + a.charCodeAt(2 * f + 1) - 128]; }
  // The hull pixel nearest a point of frame f (a frame-0 pixel index).
  function pick(d, x, y, f, limit) {
    let best = -1, b = limit == null ? Infinity : limit;
    for (const i of d.ids) { const p = track(d, i, f), r = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (r < b) { b = r; best = i; if (!b) break; } }
    return best;
  }
  function drawFrame(g, d, f, x, y) { g.drawImage(d.im, f % 10 * d.w, F(f / 10) * d.h, d.w, d.h, x, y, d.w, d.h); }
  async function prepare(url) {
    const k = shipKeyOf(url), entry = k && motion && motion.ships[k.key];
    if (!entry || !Array.isArray(entry.frame) || !Array.isArray(entry.tracks) || !entry.tracks.length) return null;
    const w = entry.frame[0], h = entry.frame[1];
    const im = new Image();
    // Opened from disk a sheet read back from a canvas must come from the bundle (a disk image taints it).
    im.src = (window.TP_PORTABLE && window.TP_PORTABLE.images && window.TP_PORTABLE.images[url]) || url;
    try { await im.decode(); } catch (e) { return null; }
    if (im.naturalWidth !== w * 10 || im.naturalHeight !== h * 6) return null;
    const d = { key: k.key, s: k.species, index: max(0, SPECIES.indexOf(k.species)) * 5 + k.id - 1, url, im, w, h };
    try {
      d.tr = entry.tracks.map(t => atob(t));
      if (d.tr.some(t => t.length !== 120)) return null;
      d.lut = new Uint16Array(w * h);
      const m = atob(entry.map || '');
      for (let i = 0; i + 3 < m.length; i += 4) {
        const px = m.charCodeAt(i) + 256 * m.charCodeAt(i + 1), t = m.charCodeAt(i + 2) + 256 * m.charCodeAt(i + 3);
        if (px < w * h && t < d.tr.length) d.lut[px] = t;
      }
      d.layer = surface(w, h);
      const g = d.layer.getContext('2d', { willReadFrequently: true });
      drawFrame(g, d, 0, 0, 0);
      const px = g.getImageData(0, 0, w, h).data;
      d.ids = [];
      for (let i = 0; i < w * h; i++) if (px[i * 4 + 3]) d.ids.push(i);
      if (!d.ids.length) return null;
      d.sites = SITES.map(o => pick(d, F(w / 2) + o[0], F(h / 2) + o[1], 0));
    } catch (e) { return null; } // a tainted canvas, a broken entry: no hull effects for this ship
    return d;
  }
  function shipData(url) {
    if (!ships.has(url)) {
      const p = prepare(url).then(d => { ships.set(url, d); return d; }, () => { ships.set(url, null); return null; });
      ships.set(url, p);
    }
    const d = ships.get(url);
    return d && typeof d.then !== 'function' ? d : null;
  }

  /* ══ State of the fight's effects ═══════════════════════════════ */
  function blank() {
    return { fight: 0, now: 0, d: null, scars: [], events: [], hits: 0, kill: null, parts: null, anchor: null, gone: false,
      enemyPct: 100, ourPct: 100, A: null, shot: null, drawn: { hull: false, cockpit: false, over: false, shake: false, recoil: false } };
  }
  let fx = blank();
  let view = null, c = null;    // the native-pixel canvas hull effects are drawn in, and its context
  let OX = 0, OY = 0, CX = 0, CY = 0; // where the ship's frame sits in it, and the frame's centre
  let frameNow = 0;             // the ship frame on screen
  let bc = null;                // the 960 × 640 context the bridge effects are being drawn in

  /* ══ Their hull (the reference's Enemy damage mode) ═════════════ */
  function rect(x, y, w, h, col) { c.fillStyle = col; c.fillRect(R(x), R(y), w, h); }
  function dot(x, y, r, col) { r = R(r); if (r < 0) return; for (let j = -r; j <= r; j++) { const s = F(Math.sqrt((r + .32) ** 2 - j * j)); rect(x - s, y + j, 2 * s + 1, 1, col); } }
  function line(x, y, a, b, col, size) { size = size || 1; const n = max(1, R(H(x - a, y - b))); for (let i = 0; i <= n; i++) rect(x + (a - x) * i / n, y + (b - y) * i / n, size, size, col); }
  function ring(x, y, r, color, gap) { gap = gap || 1; const n = R(7 * r); for (let j = 0; j < n; j += gap) rect(x + r * cos(j * TAU / n), y + r * sin(j * TAU / n), 1, 1, color); }
  const world = p => [p[0] + OX, p[1] + OY];
  const pos = i => world(track(fx.d, i, frameNow));

  // Scorch marks, each on its own hull pixel wherever that pixel is in frame f.
  function scarsOn(g, d, sites, t, pct, f) {
    sites.forEach((i, n) => {
      const p = track(d, i, f), x = p[0], y = p[1], r = pct > 70 ? 2 : pct > 35 ? 3 : 4, u = rng(i + 78);
      for (let j = 0; j < r * 6; j++) { const a = u() * TAU, l = u() * r; g.fillStyle = j % 4 ? '#15141bb0' : '#6e34248a'; g.fillRect(x + R(cos(a) * l) - 1, y + R(sin(a) * l) - 1, 2, 2); }
      g.fillStyle = pct > 60 ? '#a35832' : (sin(t * 12 + n) > 0 ? '#ff9333' : '#bd4b28'); g.fillRect(x - 1, y, 3, 1);
    });
  }
  // What rises from a mark as the hull fails: smoke from 75%, arcing from 55%, fire from 35%.
  function fumes(i, n, t, pct) {
    const p = pos(i), x = p[0], y = p[1], u = rng(i + 13), q = F(t * 12), hot = pct <= 35, life = hot ? 1.1 : .74;
    if (pct <= 75) for (let j = 0; j < 9; j++) {
      const z = (t / life + j / 9 + n * .32) % 1, dx = z * (u() * 11 - 4) + sin(z * 5 + n) * 2, dy = z * (hot ? 28 : 18);
      c.globalAlpha = (1 - z) * .72; dot(x + dx, y - dy, z * (hot ? 5 : 3) + 1, ['#3a3742', '#50505a', '#77727a'][j % 3]);
    }
    c.globalAlpha = 1;
    if (hot) {
      const v = rng(q * 91 + i);
      for (let j = 0; j < 10; j++) { const s = (t * 2 + j * .1) % 1; dot(x + sin(j + t * 14) * s * 3, y - s * (pct < 16 ? 12 : 8), 2 * (1 - s), palette[F((1 - s) * 3)]); }
      dot(x, y, 1, palette[3]); rect(x + v() * 9 - 4, y - v() * 15, 1, 1, '#ffc358');
    }
    if (pct <= 55 && (q + n * 3) % 13 < 3) {
      const v = rng(i + q); let a = x, b = y;
      for (let j = 0; j < 4; j++) { const xx = a + R(v() * 7 - 3), yy = b + R(v() * 9 - 4); line(a, b, xx, yy, arc[j % 3]); a = xx; b = yy; }
    }
  }
  function sparks(x, y, t, seed, count, power) {
    const u = rng(seed);
    for (let j = 0; j < count; j++) {
      const a = u() * TAU, v = (12 + u() * 68) * power, life = .16 + u() * .48, dx = cos(a) * v, dy = sin(a) * v - 10;
      if (t > life) continue;
      const k = t / life, xx = x + dx * t, yy = y + dy * t + 16 * t * t;
      if (j % 4 === 0) { rect(xx, yy, k > .7 ? 1 : 2, 2, j % 8 === 0 ? mat[fx.d.s] : '#a39686'); continue; }
      line(xx, yy, xx - dx * .05 * (1 - k), yy - dy * .05 * (1 - k), palette[F((1 - k) * 3) + 1]);
    }
  }
  function boom(x, y, t, r, seed) {
    if (t < 0 || t > .64) return;
    const u = rng(seed), z = t / .64;
    for (let j = 0; j < 13; j++) {
      const a = j * 2.4, l = u() * r * (.42 + z * .84), xx = x + cos(a) * l, yy = y + sin(a) * l - z * r * .4, rr = r * (.24 + u() * .39) * min(1, z * 10 + .3) * (1 - z);
      if (rr < .5) continue;
      dot(xx, yy, rr, z > .58 ? '#51404a' : '#a43924');
      dot(xx, yy, rr * .78, z > .65 ? '#392f3a' : palette[z > .4 ? 1 : 2]);
      if (z < .54) dot(xx, yy, rr * .52, palette[z < .28 ? 4 : 3]);
    }
    if (z < .26) dot(x, y, r * (1 - z * 3), palette[4]);
  }
  // One of our shots landing: the flash ring, a critical's explosion, the sparks and armour fragments.
  // (Our beam and the damage number are combat.js's: the beam unchanged, the number above everything.)
  function impact(e, t) {
    const dt = t - e.t0;
    if (dt < 0 || dt > 1 || e.silent) return;
    const p = pos(e.i), x = p[0], y = p[1], k = e.crit ? 1.55 : 1;
    if (dt < .24) { ring(x, y, 2 + dt * 47 * k, dt < .12 ? '#fffacc' : '#ef9851', dt < .12 ? 1 : 3); dot(x, y, (.24 - dt) * 19 * k, '#fffbd5'); }
    if (e.crit) boom(x, y, dt, 9, e.seed);
    sparks(x, y, dt, e.seed, e.crit ? 44 : 20, k);
  }
  // The frame on screen, scorch marks and all, broken into 38 pieces of its own pixels. Once per kill.
  function fracture(e) {
    const d = fx.d, w = d.w, h = d.h, g = d.layer.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, w, h); drawFrame(g, d, frameNow, 0, 0);
    g.globalCompositeOperation = 'source-atop'; scarsOn(g, d, fx.scars, e.t0 + RUPTURE, 0, frameNow); g.globalCompositeOperation = 'source-over';
    const pixels = g.getImageData(0, 0, w, h).data, u = rng(e.seed);
    const cells = [], ids = [];
    for (let i = 0; i < w * h; i++) if (pixels[i * 4 + 3]) ids.push(i);
    for (let j = 0; j < 38; j++) { const i = ids[F(u() * ids.length)]; cells.push({ x: i % w, y: F(i / w), list: [] }); }
    for (const i of ids) {
      const x = i % w, y = F(i / w); let best = Infinity, owner;
      for (const cell of cells) { const l = (cell.x - x) ** 2 + (cell.y - y) ** 2; if (l < best) { best = l; owner = cell; } }
      owner.list.push(i);
    }
    const chunks = [];
    for (const o of cells) if (o.list.length) {
      let left = w, top = h, right = 0, bottom = 0;
      for (const i of o.list) { const x = i % w, y = F(i / w); if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > bottom) bottom = y; }
      const a = surface(right - left + 1, bottom - top + 1), gc = a.getContext('2d'), im = gc.createImageData(a.width, a.height);
      for (const i of o.list) im.data.set(pixels.subarray(i * 4, i * 4 + 4), ((F(i / w) - top) * a.width + i % w - left) * 4);
      gc.putImageData(im, 0, 0);
      const q = world([left + a.width / 2, top + a.height / 2]), x = q[0], y = q[1];
      const angle = Math.atan2(y - CY, x - CX) + u() * .96 - .48, vel = (15 + u() * 53) * (o.list.length < 40 ? 1.38 : .83);
      chunks.push({ a, x, y, dx: cos(angle) * vel, dy: sin(angle) * vel, spin: (u() - .5) * 6, m: o.list.length, phase: u() * 6 });
    }
    return { chunks: chunks.sort((a, b) => b.m - a.m), e, centers: d.sites.map(i => pos(i)) };
  }
  // How each species comes apart.
  function signature(z, e) {
    if (z > 1.85) return;
    const s = fx.d.s, u = rng(e.seed + 114), r = 1 - Math.exp(-z * 2.2), t = F(z * 12);
    c.save(); c.globalAlpha = min(1, (1.85 - z) * 1.4);
    if (s === 'water') {
      for (let j = 0; j < 3; j++) { const l = (z - .22 * j); if (l > 0 && l < .9) { c.globalAlpha = .86 * (1 - l); ring(CX, CY, l * 96, arc[j], 2); } }
      c.globalAlpha = min(1, (1.85 - z) * 1.4);
    } else if (s === 'unknown' && z < 1) {
      for (let j = 0; j < 4; j++) { const radius = R(75 * (1 - z) ** 2 + j * 2); ring(CX, CY, radius, j % 2 ? '#753eb4' : '#c7a1ff', 2); }
    }
    for (let i = 0; i < 48; i++) {
      const a = u() * TAU, l = 30 + u() * 102, x = CX + cos(a) * l * r, y = CY + sin(a) * l * r * .81, b = u();
      switch (s) {
        case 'water': dot(x, y, b * 2, '#138897'); rect(x, y - 1, 1, 1, '#a8fff4'); break;
        case 'rock': dot(x, y + z * z * 6, b * 2, '#59483f'); rect(x - 1, y + z * z * 6 - 1, 2, 1, '#ad8e66'); break;
        case 'insect': if (sin(i + z * 9) > 0) { rect(x, y, 2, 2, '#91bc35'); rect(x, y, 1, 1, '#e9ff9b'); } break;
        case 'reptile': line(x, y, x - cos(a) * 6 * (1 - r), y - sin(a) * 6 * (1 - r), '#ff7733'); rect(x, y, 1, 1, '#ffe540'); break;
        case 'robot':
          if ((t + i) % 10 < 2) { const j = rng(i + t); let xx = x, yy = y; for (let k = 0; k < 4; k++) { const nx = xx + j() * 9 - 4, ny = yy + j() * 10 - 5; line(xx, yy, nx, ny, arc[k % 3]); xx = nx; yy = ny; } }
          break;
        case 'unknown': if ((i + t) % 4 === 1) rect(x, y, 3, 1, '#bb72e6'); break;
        case 'human': if (z < 1.3) line(x, y, x - cos(a) * 4 * (1 - r), y - sin(a) * 4 * (1 - r), b > .4 ? '#fc8d37' : '#fff6a2');
      }
    }
    c.restore();
  }
  // The break-up and what drifts afterwards: shockwave, the species' own debris, the pieces
  // turning as they part, secondary explosions, then the twelve largest pieces left drifting.
  function wreck(z) {
    const parts = fx.parts, chunks = parts.chunks, centers = parts.centers, e = parts.e, L = 1 - Math.exp(-z * 1.8), s = fx.d.s;
    if (z < .6) { c.globalAlpha = (1 - z / .6) * .8; ring(CX, CY, 10 + z * 155, '#ffd789', z < .24 ? 1 : 3); ring(CX, CY, 8 + z * 146, mat[s], 3); c.globalAlpha = 1; }
    signature(z, e);
    chunks.forEach((p, j) => {
      const D = L + min(z, 6) * .045 + sin(p.phase + z * .62) * min(z, .03), xx = p.x + p.dx * D, yy = p.y + p.dy * D;
      c.save(); c.translate(R(xx), R(yy)); c.rotate(p.spin * (L + z * .08)); c.globalAlpha = j < 12 ? max(.63, 1 - z * .29) : max(0, 1 - z * .32);
      c.drawImage(p.a, -F(p.a.width / 2), -F(p.a.height / 2)); c.restore();
      if (j < 7 && sin(p.phase * 4 + z * 6) > .16) rect(xx, yy, 2, 1, j % 3 ? '#ff9341' : mat[s]);
      if (j < 4) boom(xx, yy, z - .29 - j * .14, 8, e.seed + j);
    });
    if (z < 1.25) {
      for (let j = 0; j < 5; j++) { const q = centers[j], age = z - j * .083; boom(q[0], q[1], age, j ? 13 : 23, e.seed + 32 * j); if (age >= 0) sparks(q[0], q[1], age, e.seed + j, 35, 1.62); }
      if (z < .15) { const n = R(67 * (1 - z / .15)); rect(CX - n, CY, 2 * n, 1, '#fffde8'); rect(CX, CY - F(n / 3), 1, F(n * .66), '#ffeba2'); }
    }
  }

  // Where their ship is drawn: its element's box in the screen's own 960 × 640, and its scale.
  function shipBox(el, d) {
    const scr = $('screen-encounter'), sr = scr.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (!r.width || !sr.width) return null;
    const k = sr.width / scr.offsetWidth;
    return { x: R((r.left - sr.left) / k), y: R((r.top - sr.top) / k), s: max(1, R(r.width / k / d.w)) };
  }
  // The scorch marks and the hit flash: an offscreen canvas, one pixel per ship pixel, cut to the hull of the
  // frame on screen and laid over the ship in the window layer. (Never a canvas inside the ship's element: a
  // canvas under the bridge art makes the browser composite the whole bridge apart, at twice the frame time.)
  let marks = null;
  function marksFor(d) {
    if (!marks) marks = surface(d.w, d.h);
    if (marks.width !== d.w || marks.height !== d.h) { marks.width = d.w; marks.height = d.h; marks._what = ''; }
    return marks;
  }
  function dropHullLayer() { if (marks) marks._what = ''; }
  function setRecoil(x, y) {
    const slot = $('enc-backdrop-sprite');
    if (!slot) return;
    if (x || y) { slot.style.translate = x + 'px ' + y + 'px'; fx.drawn.recoil = true; }
    else if (fx.drawn.recoil) { slot.style.translate = ''; fx.drawn.recoil = false; }
  }
  // One frame of everything on and around their ship, drawn under combat.js's beams.
  function drawHull(ctx) {
    const el = $('enc-approach-sprite'), slot = $('enc-backdrop-sprite');
    const d = fx.d || (el && el.dataset.ship && !fx.gone ? (fx.d = shipData(el.dataset.ship)) : null);
    const kill = fx.kill, z = kill ? fx.now - kill.t0 - RUPTURE : -1, still = stillOnly();
    if (!d || (!kill && (fx.gone || !el || el.dataset.ship !== d.url || !el.getClientRects().length))) {
      // No ship to mark (or it has left): nothing of the hull is drawn.
      if (fx.drawn.hull) { setRecoil(0, 0); dropHullLayer(); fx.drawn.hull = false; }
      return;
    }
    const last = fx.events[fx.events.length - 1], dt = last ? fx.now - last.t0 : 99;
    const pct = fx.enemyPct, alive = !(kill && z >= 0);
    // An untouched hull: nothing to draw, nothing to measure.
    if (alive && !kill && !fx.scars.length && !fx.events.length) { if (fx.drawn.hull) { setRecoil(0, 0); fx.drawn.hull = false; } return; }
    let box;
    if (alive) {
      frameNow = (+el.dataset.frame || 0) % 60;
      // Recoil: the whole ship kicks with the hit, and shudders while it comes apart.
      const shake = kill ? 2 : dt >= 0 && dt < .32 ? (last.crit ? 4 : 2) * (1 - dt / .32) : 0;
      const s0 = fx.anchor ? fx.anchor.s : 3;
      if (!still) setRecoil(R(shake * sin(dt * 69)) * s0, kill ? R(1.6 * cos(dt * 44)) * s0 : 0);
      box = shipBox(el, d);
      if (!box) return;
      fx.anchor = box;
    } else {
      if (!fx.parts || fx.parts.e !== kill) {
        // The moment it breaks: the pieces are cut from the frame on screen, where the ship rests.
        setRecoil(0, 0);
        frameNow = (+el.dataset.frame || 0) % 60;
        box = shipBox(el, d) || fx.anchor;
        if (!box || box.x == null) return;
        fx.anchor = box;
        place(box, d);
        fx.parts = fracture(kill);
        if (slot) { slot.style.transition = 'none'; slot.style.opacity = '0'; } // the pieces ARE the ship now
        dropHullLayer();
      }
      box = fx.anchor;
      // The blow that killed it is still burning out: it keeps to the frame the ship would be on.
      if (el && el.dataset.ship === d.url) frameNow = (+el.dataset.frame || 0) % 60;
    }
    place(box, d);
    // The marks and the flash, cut to the hull. Painted afresh only when what they show changes (the ship's
    // frame, the marks, how badly they glow, the flash).
    let marked = null;
    if (alive) {
      const flash = kill || (dt >= 0 && dt < .105);
      if (fx.scars.length || flash) {
        const cv = marked = marksFor(d);
        const fill = !flash ? '' : kill ? 'rgba(255,216,132,' + (.25 + dt + sin(dt * 55) * .2) + ')' : '#fff1be99';
        let glow = 0; // which marks' embers are on their bright beat
        if (pct <= 60) for (let n = 0; n < fx.scars.length; n++) if (sin(fx.now * 12 + n) > 0) glow |= 1 << n;
        const what = frameNow + '|' + fx.scars.join() + '|' + (pct > 70 ? 2 : pct > 35 ? 3 : 4) + (pct > 60 ? 'a' : 'b') + glow + '|' + fill;
        if (cv._what !== what) {
          const g = cv.getContext('2d');
          g.clearRect(0, 0, d.w, d.h);
          scarsOn(g, d, fx.scars, fx.now, pct, frameNow);
          if (flash) { g.fillStyle = fill; g.fillRect(0, 0, d.w, d.h); }
          g.globalCompositeOperation = 'destination-in'; drawFrame(g, d, frameNow, 0, 0); g.globalCompositeOperation = 'source-over';
          cv._what = what;
        }
      }
    }
    // Smoke, fire, impacts, the wreck: native pixels, copied up at the ship's scale.
    const busy = !alive || marked || fx.scars.length || kill || fx.events.some(e => fx.now - e.t0 <= 1);
    if (!busy) { fx.drawn.hull = true; return; }
    c.clearRect(0, 0, view.width, view.height);
    c.save();
    if (alive) {
      if (marked) c.drawImage(marked, OX, OY); // on the hull, under the smoke and the sparks
      fx.scars.slice(0, 4).forEach((i, n) => fumes(i, n, fx.now, pct));
      if (kill) for (let j = 1; j <= 3; j++) { const p = pos(d.sites[j]); boom(p[0], p[1], dt - (j - 1) * .105, 6, j + 3); }
    } else {
      if (z < .32 && !still) c.translate(R(sin(z * 91) * 3 * (1 - z / .32)), R(cos(z * 105) * 2 * (1 - z / .32)));
      wreck(z);
    }
    for (const e of fx.events) impact(e, fx.now);
    c.restore();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(view, box.x - OX * box.s, box.y - OY * box.s, view.width * box.s, view.height * box.s);
    fx.drawn.hull = true;
  }
  // Size the native canvas to cover the bridge window at this scale, the ship's frame at (OX, OY) in it.
  function place(box, d) {
    const s = box.s, w = Math.ceil((WIN.right - WIN.left) / s) + 4, h = Math.ceil((WIN.bottom - WIN.top) / s) + 4;
    if (!view) { view = surface(w, h); view.dataset.fx = 'hull'; c = view.getContext('2d'); }
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
    c.imageSmoothingEnabled = false;
    OX = Math.ceil((box.x - WIN.left) / s) + 2; OY = Math.ceil((box.y - WIN.top) / s) + 2;
    CX = OX + F(d.w / 2); CY = OY + F(d.h / 2);
  }

  /* ══ Our bridge (the reference's Our cockpit mode) ══════════════ */
  function boxB(x, y, w, h, color) { bc.fillStyle = color; bc.fillRect(R(x), R(y), w, h); }
  function lineB(x, y, a, b, col, w) { w = w || 3; const n = max(1, R(H(x - a, y - b) / w)); for (let j = 0; j <= n; j++) boxB(x + (a - x) * j / n, y + (b - y) * j / n, w, w, col); }
  function ringB(x, y, r, color) { for (let j = 0; j < r * 2; j++) boxB(x + r * cos(j * PI / r), y + r * sin(j * PI / r), 3, 3, color); }
  function flashB(x, y, r, color) {
    if (r < 1) return;
    for (let i = -R(r); i <= r; i += 3) { const w = R(Math.sqrt(max(0, r * r - i * i))); boxB(x - w, y + i, 2 * w, 3, color); }
  }
  function spray(x, y, z, seed, color, big, up) {
    if (z < 0 || z > 1.1) return;
    const u = rng(seed);
    for (let j = 0; j < (big ? 77 : 32); j++) {
      const a = u() * (up ? PI : TAU), v = (60 + u() * 260) * (big ? 1.64 : 1), vx = v * cos(a), vy = -v * sin(a), life = .16 + u() * .76;
      if (z > life) continue;
      const X = x + vx * z, Y = y + vy * z + 170 * z * z;
      lineB(X, Y, X - vx * .034, Y - (vy + 340 * z) * .034, j % 4 === 1 ? '#ffffe8' : color[j % color.length], j % 6 ? 3 : 5);
    }
    flashB(x, y, (big ? 55 : 32) * max(0, 1 - z * 5), color[0]); flashB(x, y, 23 - z * 143, '#fffbe4');
  }
  // The Shield Module: a wall of blue hexagons where the shot meets it, rippling outward.
  function barrier(x, y, t) {
    if (t < -.19 || t > .6) return;
    bc.save(); bc.globalAlpha = min(1, (t + .19) * 7, 1 - t / .6);
    for (let i = -8; i <= 8; i++) for (let j = -5; j <= 5; j++) {
      const a = x + 30 * i, b = y + 34 * j + 17 * (i & 1) + i * i * .6, delta = H(a - x, b - y) - max(0, t) * 390;
      if (Math.abs(delta) > 82 || b > 470) continue;
      for (let p = 0; p < 6; p++) {
        const r = p * PI / 3, l = r + PI / 3;
        lineB(a + 19 * cos(r), b + 19 * sin(r), a + 19 * cos(l), b + 19 * sin(l), Math.abs(delta) < 28 ? '#9affff' : '#358ed7', 2);
      }
    }
    if (t > 0) ringB(x, y, 8 + t * 229, '#c0ffff');
    bc.restore();
  }
  function arcB(x, y, t, seed) {
    const u = rng(F(t * 22) + seed);
    for (let i = 0; i < 10; i++) { const a = x + u() * 32 - 16, b = y - u() * 16; lineB(x, y, a, b, cold[i % 3], 3); x = a; y = b; }
  }
  function labelB(txt, x, y, color, font, align) {
    bc.font = font; bc.textAlign = align || 'left'; bc.fillStyle = '#080c13'; bc.fillText(txt, x + 2, y + 2); bc.fillStyle = color; bc.fillText(txt, x, y);
  }
  const zOf = (A, a) => (A.age - a.hit) / 1000;       // s since shot a arrived (negative: still in flight)
  const zLand = A => A.landAge == null ? -99 : (A.age - A.landAge) / 1000; // s since the volley resolved
  // What one shot does where it is stopped short of the bridge, seen through the window.
  function contact(ctx, j) {
    const A = fx.A, a = A && A.shots[j];
    if (!a) return;
    bc = ctx;
    const z = zOf(A, a);
    if (z > CONTACT_TAIL) return;
    if (A.k === 'shield') { barrier(a.X, a.Y, z); spray(a.X, a.Y, z, A.seed + a.g, cold); }
    if (A.k === 'rex') {
      // REX's point defence: two interceptors from the foot of the window meet the shot.
      if (z >= -.19 && z < .11) for (const X of [190, 770]) {
        const p = min(1, 1 + z / .19), q = max(0, (z + .075) / .19);
        lineB(X + (a.X - X) * q, 492 + (a.Y - 492) * q, X + (a.X - X) * p, 492 + (a.Y - 492) * p, '#ffd14b', 5);
        lineB(X + (a.X - X) * q, 492 + (a.Y - 492) * q, X + (a.X - X) * p, 492 + (a.Y - 492) * p, '#fffee8', 2);
      }
      spray(a.X, a.Y, z, A.seed + a.g, warm); if (z > 0 && z < .27) ringB(a.X, a.Y, z * 194, '#ffe384');
    }
  }
  // Over the bridge, under the panels: emergency lighting, each shot's sparks at the glass,
  // the red vignette, the instruments, and at a defeat the blackout.
  function panels(A, z, pct) {
    const bad = !!A && A.bad, heavy = bad || (!!A && A.heavy), u = rng(472 + F(fx.now * 17)), still = stillOnly();
    if (pct <= 35 || bad) {
      const pulse = still ? .12 : .12 + .1 * sin(fx.now * 7);
      bc.save(); bc.globalAlpha = pulse; boxB(0, 0, 960, 640, '#ff240b'); bc.restore();
      for (const x of [12, 910]) boxB(x, 548, 38, 9, still || sin(fx.now * 8) > 0 ? '#ff3416' : '#923822');
    }
    if (!A) return;
    for (const a of A.shots) {
      const t = zOf(A, a);
      if (t < 0) continue;
      if (A.k === 'patch') {
        // The Emergency Patch: green repair sparks and crosses sealing the breach.
        spray(a.X, 488, t, A.seed, green, false, true);
        for (let j = -4; j <= 4; j++) {
          const p = t - Math.abs(j) * .045; if (p < 0 || p > .64) continue;
          const X = a.X + j * 21, Y = 493 - R(38 * sin(p * 5));
          boxB(X, Y, 15, 5, '#6fffb7'); boxB(X + 5, Y - 5, 5, 15, '#6fffb7');
        }
      } else if (A.k === 'hit') { spray(a.X, 487, t, A.seed + a.g, warm, heavy, true); }
    }
    if (A.k !== 'hit' || z < 0) return;
    if (z < .62) {
      const g = bc.createRadialGradient(480, 314, 210, 480, 314, 560);
      g.addColorStop(0, '#e1291100'); g.addColorStop(1, 'rgba(244,47,15,' + ((1 - z / .62) * (heavy ? .85 : .52)) + ')'); boxB(0, 0, 960, 640, g);
    }
    for (const side of [0, 1]) {
      const x = side ? 629 : 155, delay = side === (A.x > 480 ? 1 : 0) ? 0 : .16, t = z - delay;
      if (t < 0 || !heavy && delay) continue;
      if (t < (bad ? 1.55 : heavy ? .85 : .4)) {
        if (u() > .38) boxB(x, 581, 165, 40, u() > .5 ? '#050b11dd' : '#ff5c2540');
        for (let j = 0; j < 4; j++) boxB(x + u() * 120, 584 + u() * 31, R(u() * 45), 3, u() > .46 ? '#ff9d3b' : '#64f2ff');
        if (heavy && u() > .33) arcB(side ? 805 : 159, 578, t, side + 161);
      }
      if (heavy) spray(x + 82, 572, t - .07, A.seed + side, cold, false, true);
    }
    if (bad) {
      if (z > .18 && z < 1.25) { spray(87, 349, z - .31, A.seed + 73, warm, true); spray(870, 400, z - .55, A.seed + 26, cold, true); }
      const alpha = z < .35 ? 0 : z < .84 ? (still ? .35 : u() > .3 ? .51 : .18) : z < 1.35 ? .95 : max(.43, .95 - (z - 1.35) * .97);
      boxB(0, 0, 960, 640, 'rgba(1,4,9,' + alpha + ')');
      if (z > 1.31) { for (const x of [12, 851]) boxB(x, 33, 97, 9, still || sin(11 * z) > 0 ? '#ff5639' : '#9d2019'); }
    }
  }
  // The panels the instruments' blackout dims (the reference dimmed its stand-in HUD's four).
  const DIMMED = ['combat-hpbars', 'enc-narrative', 'enc-subject', 'enc-subject-name', 'enc-ai-bar', 'hud-enc'];
  function panelRects() {
    const scr = $('screen-encounter'), sr = scr.getBoundingClientRect(), k = sr.width / scr.offsetWidth, out = [];
    for (const id of DIMMED) {
      const n = $(id), r = n && n.getBoundingClientRect();
      if (r && r.width && getComputedStyle(n).visibility !== 'hidden') out.push([R((r.left - sr.left) / k), R((r.top - sr.top) / k), R(r.width / k), R(r.height / k)]);
    }
    return out;
  }
  // Over the panels: the line of the hit across the hull bar, interference, the dimmed instruments.
  function feedback(A, z) {
    if (!A || z < 0 || A.k !== 'hit') return;
    const fail = A.bad, heavy = fail || A.heavy;
    if (z < .65) {
      const x = A.x, y = 457;
      bc.save(); bc.globalAlpha = 1 - z / .65;
      boxB(x - 58, y, 116, 3, '#ffab52');
      for (const side of [-1, 1]) lineB(x + side * 12, y, x + side * (12 + z * 160), y, '#ffd474');
      if (heavy) arcB(x, 456, z, A.seed);
      bc.restore();
    }
    if (heavy && z < .65 || fail && z < 1.36) {
      const u = rng(F(22 * z) + A.seed);
      for (let j = 0; j < 7; j++) {
        const x = u() * 800, y = 503 + u() * 116;
        boxB(x + 25, y, R(20 + u() * 110), 2, u() > .6 ? '#f3935666' : '#98efff46');
      }
    }
    if (fail && z > .45) {
      const dim = z < .85 ? (z - .45) * 2 : z < 1.34 ? .89 : max(.1, .89 - (z - 1.34) * 1.8);
      if (!A.rects) A.rects = panelRects();
      for (const r of A.rects) boxB(r[0], r[1], r[2], r[3], 'rgba(2,5,9,' + dim + ')');
    }
    // Power failure: held until the LIMP AWAY card takes its place (combat.js, as power returns).
    if (fail && z >= .85 && !A.carded) {
      boxB(270, 217, 420, 133, '#0b0f17f5'); boxB(270, 217, 420, 4, '#ff8364');
      labelB('POWER FAILURE', 480, 278, '#ff8364', "20px 'Press Start 2P', monospace", 'center');
      labelB('Switching to emergency power', 480, 318, '#fff4d8', "24px 'VT323', monospace", 'center');
    }
  }

  /* ══ Our guns (ruling 153) ══════════════════════════════════════
     The approved Player Weapon FX reference's own drawing (mount, bolt,
     flare, embers, discharge), in the window layer: the Twin Laser Array's
     two emitters and two beams 95 ms apart, the Xenoplasma Cannon's 300 ms
     charge and its twisting bolt, a black-market gun's stray arcing while
     it fires, and the two burnouts. The pulse laser has no emitter and
     keeps combat.js's own beam. One shot is one attack (combat.js): the
     two beams, the rings and the sparks are how it looks, nothing more.
     Where the emitters stand: on the sill at the foot of the window,
     their tops clear of the HULL / ENEMY / MOR band by the 18 px they
     clear the reference's by. The reference moved its stand-in band down
     44 px to show them; the game's band stays where it is, so the
     emitters are 44 px higher instead (GUN_Y). Everything else is placed
     from them, as the reference places it. */
  const blue = ['#193582', '#236df5', '#64ceff', '#efffff'], violet = ['#52238e', '#b143f4', '#ff87ee', '#fffaff'];
  const GUN_Y = 440, GUN_L = 248, GUN_R = 712, GUN_C = 480;
  const GUN_LANDS = { twin: .235, xeno: .535 }; // s from the trigger to the shot being settled (the twin's second beam arriving; the cannon's charge and flight)
  const BURN_AFTER = .29;   // s after a shot is settled that its gun's burnout begins
  const NOTICE_FOR = 1.82;  // s the burnout notice stays up
  function bolt(x, y, X, Y, a, u, p) {
    const dx = X - x, dy = Y - y, n = max(3, F(H(dx, dy) / 13));
    let xx = x, yy = y;
    for (let j = 1; j <= n; j++) {
      const q = j / n, b = j === n ? 0 : a * (u() - .5), v = x + dx * q + b, w = y + dy * q + (j === n ? 0 : a * (u() - .5));
      lineB(xx, yy, v, w, p[1], 5); lineB(xx + 1, yy + 1, v + 1, w + 1, p[2], 2); xx = v; yy = w;
    }
  }
  function flare(x, y, r, p) {
    if (r < 1) return;
    flashB(x, y, r, p[1]); flashB(x, y, .66 * r, p[2]);
    boxB(x - r * 1.6, y, 3.2 * r, 3, p[2]); boxB(x, y - r * 1.4, 3, 2.8 * r, p[2]); flashB(x, y, .39 * r, p[3]);
  }
  function embers(x, y, t, seed, p, count) {
    if (t < 0 || t > .7) return;
    const u = rng(seed);
    for (let j = 0; j < (count || 22); j++) {
      const dx = (u() - .5) * 360, dy = -50 - u() * 240, life = .22 + u() * .46;
      if (t > life) continue;
      const X = x + dx * t, Y = y + dy * t + 320 * t * t;
      lineB(X, Y, X - dx * .026, Y - (dy + 640 * t) * .026, p[t < life * .34 ? 3 : t < life * .66 ? 2 : 1], 3);
    }
  }
  // One emitter: a twin's is the narrow one. off: burned out, its lights dead.
  function mount(x, y, p, twin, off) {
    const w = twin ? 14 : 24;
    for (const h of [-1, 1]) {
      boxB(x + h * w - 6, y + 4, 13, 26, '#101a27'); boxB(x + h * w - 4, y + 4, 9, 19, '#536877');
      boxB(x + h * w - 4, y + 7, 9, 4, off ? '#33272c' : p[2]);
    }
    boxB(x - w, y, 2 * w, 36, '#0b121e'); boxB(x - w + 3, y + 3, 2 * w - 6, 24, '#253948');
    for (let j = 0; j < 3; j++) boxB(x - w + 5, y + 4 + 7 * j, 2 * w - 10, 3, off ? '#130f19' : p[2 - j]);
  }
  /* The emitters of gun `kind` and, while shot e plays, everything it shows. t: s since the trigger,
     z: since it was settled, b: since its burnout began (a black-market gun that failed). */
  function discharge(e, kind, gray) {
    const twin = kind === 'twin';
    if (!twin && kind !== 'xeno') return;
    const p = twin ? blue : violet, t = e ? fx.now - e.begin : 9, z = e ? fx.now - e.land : 9, b = e && e.fail ? fx.now - e.burn : -1;
    const Y = GUN_Y, L = GUN_L, U = GUN_R;
    if (twin) { mount(L, Y, p, true, b > .06); mount(U, Y, p, true, b > .28); }
    else mount(GUN_C, Y, p, false, b > .44);
    if (!e || z > 1.25) return;
    const x = e.x, y = e.y, u = rng(e.seed + F(t * 30)), white = '#ffffff';
    if (gray && z < 0) {
      // A black-market gun arcs and spits while it fires. It fires all the same.
      const X = twin ? (u() > .5 ? L : U) : GUN_C;
      if (u() > .22) bolt(X, Y, X + u() * 72 - 36, Y - u() * 42, 17, u, p);
      embers(X, Y, t, e.seed + 72, p, 6);
    }
    if (twin) {
      for (let j = 0; j < 2; j++) {
        const X = j ? U : L, a = t - j * .095, q = min(1, a / .14), v = a - .14;
        if (a < 0) continue;
        if (a < .355) {
          const g = max(0, (a - .25) / .105), A = X + (x - X) * g, B = Y + (y - Y) * g, C = X + (x - X) * q, D = Y + (y - Y) * q;
          for (let i = 0; i < 3; i++) { const r = [10, 6, 3][i]; lineB(A - r / 2, B - r / 2, C - r / 2, D - r / 2, [p[0] + 'aa', p[1], p[3]][i], r); }
          flare(X, Y, (1 - a / .295) * 17, p);
          if (q < 1) flashB(C, D, 6, p[2]);
        }
        if (!e.miss && v >= 0 && v < .34) {
          flare(x, y, 16 * (1 - v / .34), p); ringB(x, y, 5 + v * 91, p[v < .16 ? 2 : 1]);
          embers(x, y, v, e.seed + 19 * j, p, 12);
        }
      }
      if (b >= 0 && b < 1.08) {
        // Burnout: one emitter shorts, the arc jumps to the other, both go, sparks.
        if (b < .32) { flare(L, Y, 9 + u() * 9, p); bolt(L, Y, U, Y, 28, u, p); bolt(L, Y, GUN_C, Y - 46, 34, u, p); bolt(GUN_C, Y - 46, U, Y, 31, u, p); }
        for (const X of [L, U]) {
          if (b > .23 && b < .4) flare(X, Y, (.4 - b) * 112, ['', '#f15c21', '#ffc659', white]);
          embers(X, Y, b - .24, e.seed + X, ['', '#df4521', '#ffac2c', white], 40);
        }
      }
    } else {
      const power = min(1, t / .30), q = min(1, max(0, (t - .30) / .235)), a = GUN_C + (x - GUN_C) * q, v = Y + (y - Y) * q;
      if (t < .30) {
        // The charge: filaments drawn in to the emitter.
        for (let j = 0; j < 8; j++) {
          const phi = j * PI / 4 + t * 13, r = (1 - power) * 60 + 18, X = GUN_C + cos(phi) * r, B = Y - 15 + sin(phi) * r * .62;
          if (j % 2 === 0) bolt(X, B, GUN_C, Y - 9, 14, u, p);
          flashB(X, B, 4, p[2]);
        }
        ringB(GUN_C, Y - 9, 12 + 35 * (1 - power), p[1]); flare(GUN_C, Y - 9, 4 + 18 * power + (gray ? u() * 6 : 0), p);
      } else if (z < .105) {
        // The bolt: two strands twisting about its path, a white core at its head.
        const head = (t - .30) / .235;
        for (const j of [-1, 1]) {
          let prev = null;
          for (let i = 0; i <= 42; i++) {
            const f = head - i * .014; if (f < 0 || f > 1) continue;
            const r = j * sin(f * 17 - t * 31) * sin(f * PI) * 18, A = GUN_C + (x - GUN_C) * f + r, B = Y + (y - Y) * f + .38 * r;
            if (prev) lineB(prev[0], prev[1], A, B, i < 20 ? p[2] : p[1], i < 20 ? 5 : 3);
            prev = [A, B];
          }
        }
        if (z < 0) { bolt(a, v, a + u() * 38 - 19, v + 30, 18, u, p); flare(a, v, 15 + u() * 5, p); flashB(a, v, 10, white); }
        flare(GUN_C, Y, max(0, 12 - q * 17), p);
      }
      if (z >= 0 && !e.miss && z < .63) {
        // Where it lands: rings opening out, wider and arcing on a critical.
        const m = e.crit ? 1.56 : 1;
        for (let j = 0; j < 3; j++) {
          const f = z - j * .09; if (f < 0 || f > .42) continue;
          const r = 6 + f * 164 * m;
          ringB(x, y, r, p[f < .12 ? 3 : f < .26 ? 2 : 1]);
          if (e.crit && j === 0) for (let l = 0; l < 8; l++) { const phi = l * PI / 4 + .5; bolt(x + r * .7 * cos(phi), y + r * .7 * sin(phi), x + r * 1.23 * cos(phi), y + r * 1.23 * sin(phi), 14, u, p); }
        }
        flare(x, y, (.25 - z) * 105 * m, p);
      }
      if (b >= 0 && b < .82) {
        // Burnout: what is left in it runs wild about the emitter, then falls in on itself.
        const r = b < .22 ? 12 + 137 * b : max(0, 42 * (1 - (b - .22) / .25));
        if (r > 0) for (let j = 0; j < 6; j++) {
          const phi = j * PI / 3 + b * 16;
          bolt(GUN_C, Y - 10, GUN_C + r * cos(phi), Y - 10 + r * sin(phi), 15, u, p);
        }
        if (r > 0) { ringB(GUN_C, Y - 10, r, p[2]); flare(GUN_C, Y - 10, .46 * r, p); }
        if (b > .44 && b < .59) { const m = (.59 - b) * 300; boxB(GUN_C - m, Y - 10, 2 * m, 4, white); }
        if (b > .53) for (let j = 0; j < 9; j++) flashB(GUN_C + sin(j * 11) * j * 3, Y - (b - .53) * j * 22, 3, p[0]);
      }
    }
  }
  // The burnout notice: amber, above the window, between their captain's feed and the actions (under the AI's
  // line, which it leaves alone; over the turn indicator, for as long as it is up).
  const NOTICE = { x: 206, y: 45, w: 414, h: 52 };
  function notice(e) {
    const n = NOTICE, cx = n.x + n.w / 2;
    boxB(n.x, n.y, n.w, n.h, '#0a1021f5'); boxB(n.x, n.y, n.w, 3, '#ffb568');
    labelB(e.notice[0], cx, n.y + 25, '#ffb568', "12px 'Press Start 2P', monospace", 'center');
    labelB(e.notice[1], cx, n.y + 44, '#82eddd', "20px 'VT323', monospace", 'center');
  }
  const shotNow = () => (fx.shot && fx.shot.fight === fx.fight ? fx.shot : null);
  const noticeOn = () => { const e = shotNow(); return !!e && e.fail && fx.now >= e.burn && fx.now < e.burn + NOTICE_FOR; };
  /* We fire. o: kind ('twin' | 'xeno'; the pulse laser's beam is combat.js's own), gray (a black-market gun),
     x, y (the aim point, in the screen's 960 × 640), miss (it will go wide: no contact is shown where it ends).
     Returns the ms until the shot is settled, or null for a gun with no effect here. */
  function fire(o) {
    const lands = GUN_LANDS[o.kind];
    if (!lands) return null;
    const el = $('enc-approach-sprite'), k = shipKeyOf(el && el.dataset.ship);
    const index = k ? max(0, SPECIES.indexOf(k.species)) * 5 + k.id - 1 : 0;
    fx.shot = { fight: fx.fight, kind: o.kind, gray: !!o.gray, x: o.x, y: o.y, miss: !!o.miss, crit: false, fail: false, settled: false, notice: null,
      seed: 133 + index * 831 + fx.hits * 13, begin: fx.now, land: fx.now + lands, burn: Infinity, finish: fx.now + lands + .69 };
    return lands * 1000;
  }
  /* That shot is settled (once). o.crit; o.burnout { title, sub }: its gun has burned out (combat.js has
     already taken it out of the hold) — the burnout plays from the gun that fired, then the notice. */
  function fired(o) {
    const e = shotNow();
    if (!e || e.settled) return;
    e.settled = true; e.land = fx.now; e.crit = !!(o && o.crit); e.finish = e.land + .69;
    if (o && o.burnout) { e.fail = true; e.burn = e.land + BURN_AFTER; e.finish = e.land + 1.14; e.notice = [o.burnout.title, o.burnout.sub]; }
  }
  /* One frame of our guns, over their hull's effects: the emitters of the gun fitted (kind, gray: combat.js's
     answer on this frame; null once the fight's own panels are gone) and the shot in flight. A gun that burned
     out stays the one shown until its burnout has played, whatever has taken over since. */
  function guns(ctx, kind, gray) {
    if (!kind) return;
    const e = shotNow();
    bc = ctx;
    if (e && fx.now < e.finish) discharge(e, e.kind, e.gray); else discharge(null, kind, gray);
  }

  /* ══ What combat.js reports ═════════════════════════════════════ */
  function begin(fight) {
    clear();
    fx.fight = fight;
    const el = $('enc-approach-sprite');
    if (el && el.dataset.ship) shipData(el.dataset.ship); // read the sheet now: the first hit is seconds away
  }
  function clearCanvas(id) { const cv = $(id); if (cv) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); cv.classList.remove('on'); } }
  // Everything off: a fight torn down, or the stage reset for a new event.
  function clear() {
    setRecoil(0, 0);
    const scr = $('screen-encounter');
    if (scr && fx.drawn.shake) scr.style.translate = '';
    dropHullLayer();
    clearCanvas('combat-fx-canvas'); clearCanvas('combat-cockpit-canvas'); clearCanvas('combat-over-canvas');
    if (fx.parts) for (const p of fx.parts.chunks) p.a.width = 0; // the pieces' canvases go with the wreck
    fx = blank();
  }
  /* Our shot landed. o: x, y (the aim point, in the screen's 960 × 640), amount, crit.
     Returns where the damage is (for the number), or null when their hull cannot be drawn on. */
  function hullHit(o) {
    const el = $('enc-approach-sprite'), d = fx.d || (el && el.dataset.ship ? (fx.d = shipData(el.dataset.ship)) : null);
    if (!d || fx.gone || fx.kill || !el || el.dataset.ship !== d.url) return null;
    const box = shipBox(el, d);
    if (!box) return null;
    const f = (+el.dataset.frame || 0) % 60;
    // The hull pixel under the aim point, or the nearest one to it.
    const i = pick(d, F((o.x - box.x) / box.s), F((o.y - box.y) / box.s), f);
    if (i < 0) return null;
    const e = { t0: fx.now, i, amount: o.amount, crit: !!o.crit, seed: 133 + d.index * 831 + fx.hits * 13 };
    fx.hits++;
    fx.events.push(e);
    if (fx.events.length > 6) fx.events.shift();
    fx.scars.unshift(i);
    if (fx.scars.length > 12) fx.scars.length = 12;
    const p = track(d, i, f);
    return { x: box.x + (p[0] + .5) * box.s, y: box.y + (p[1] + .5) * box.s, scale: box.s, event: e };
  }
  /* Their ship is destroyed. o.event: the hullHit that did it (a kill shot); none for FINISH THEM,
     where it simply comes apart. False when the hull cannot be drawn (the caller plays the old break-up). */
  function kill(o) {
    const el = $('enc-approach-sprite'), d = fx.d || (el && el.dataset.ship ? (fx.d = shipData(el.dataset.ship)) : null);
    if (!d || fx.gone || fx.kill || !el || el.dataset.ship !== d.url || !el.getClientRects().length) return false;
    let e = o && o.event;
    if (!e) {
      // No shot: it goes from within, at one of the hull's middle spots, which burns like any wound until it breaks.
      e = { t0: fx.now, i: d.sites[fx.hits % d.sites.length], amount: 0, crit: false, silent: true, seed: 133 + d.index * 831 + fx.hits * 13 };
      fx.hits++; fx.events.push(e); fx.scars.unshift(e.i);
    }
    fx.kill = e;
    return true;
  }
  function shipGone() { fx.gone = true; }
  /* They fire. o: serial (which volley of the fight), kind ('hit' | 'shield' | 'rex' | 'patch' | 'dodge' |
     'miss' | 'none': what the volley will come to, as far as can be told without settling it), heavy, bad
     (it will finish us), shots [{ g, hit }] (gun, ms until that shot arrives). Returns each shot's
     destination: the foot of the window for a hit, the shield's face, REX's intercept, or wide of the ship. */
  function volley(o) {
    const el = $('enc-approach-sprite'), k = shipKeyOf(el && el.dataset.ship);
    const index = k ? max(0, SPECIES.indexOf(k.species)) * 5 + k.id - 1 : 0;
    const seed = 11313 + index * 913 + o.serial * 897, u = rng(seed), n = o.shots.length;
    const x = o.serial % 2 ? 502 + R(u() * 69) : 270 + R(u() * 112);
    const wide = o.kind === 'dodge' || o.kind === 'miss';
    const shots = o.shots.map((a, j) => {
      const X = x + (j - (n - 1) / 2) * 32;
      return { g: a.g, hit: a.hit, X: wide ? (x < 480 ? 55 : 905) : X, Y: o.kind === 'shield' ? 376 + R((X - 480) ** 2 / 1600) : o.kind === 'rex' ? 340 + j * 18 : wide ? 460 : 493 };
    });
    fx.A = { fight: fx.fight, k: o.kind, heavy: !!o.heavy, bad: !!o.bad, seed, x, shots, age: 0, landAge: null, rects: null, carded: false };
    return shots.map(a => ({ x: a.X, y: a.Y }));
  }
  /* That volley resolved (once). kind: what it came to in fact; o.heavy, o.bad as the rules judged them. */
  function landed(kind, o) {
    const A = fx.A;
    if (!A || A.landAge != null) return;
    A.k = kind; A.heavy = !!(o && o.heavy); A.bad = !!(o && o.bad); A.landAge = A.age;
  }
  // The LIMP AWAY card is up: the power-failure notice gives way to it.
  function carded() { if (fx.A) fx.A.carded = true; }
  /* One frame. frame(): the clock moves on and their hull is drawn (under the beams);
     contact(): shot j's shield or interception, after its beam; finish(): the bridge layers. */
  function frame(ctx, dtMs, o) {
    fx.now += dtMs / 1000;
    if (fx.A) fx.A.age += dtMs;
    fx.enemyPct = o.enemyPct; fx.ourPct = o.ourPct;
    drawHull(ctx);
  }
  function finish() {
    const A = fx.A, z = A ? zLand(A) : -99, scr = $('screen-encounter');
    // Screen shake: the whole bridge, harder for a heavy hit.
    const shake = A && A.k === 'hit' && z >= 0 && !stillOnly() ? (!A.heavy && !A.bad ? 5 : 11) * max(0, 1 - z / .49) : 0;
    if (shake) { scr.style.translate = R(sin(z * 92) * shake) + 'px ' + R(cos(z * 63) * shake * .64) + 'px'; fx.drawn.shake = true; }
    else if (fx.drawn.shake) { scr.style.translate = ''; fx.drawn.shake = false; }
    const live = !!A && (z < 0 || z < 2.2 || A.bad) || fx.ourPct <= 35;
    const cockpit = $('combat-cockpit-canvas'), over = $('combat-over-canvas');
    if (cockpit && (live || fx.drawn.cockpit)) {
      bc = cockpit.getContext('2d'); bc.clearRect(0, 0, 960, 640);
      if (live) panels(A, z, fx.ourPct);
      if (fx.drawn.cockpit !== live) cockpit.classList.toggle('on', live);
      fx.drawn.cockpit = live;
    }
    const lit = !!A && A.k === 'hit' && z >= 0 && (z < .7 || A.bad), note = noticeOn(), shown = lit || note;
    if (over && (shown || fx.drawn.over)) {
      bc = over.getContext('2d'); bc.clearRect(0, 0, 960, 640);
      if (lit) feedback(A, z);
      if (note) notice(fx.shot); // a gun of ours burned out (ruling 153)
      if (fx.drawn.over !== shown) over.classList.toggle('on', shown);
      fx.drawn.over = shown;
    }
  }
  // Is anything still playing that needs the loop (a wreck drifting, a bridge still dark)?
  function busy() {
    const scr = $('screen-encounter');
    if (!scr || !scr.offsetParent || !(scr.classList.contains('combat-mode') || scr.classList.contains('combat-ended'))) return false;
    const e = shotNow();
    return !!(fx.kill || fx.scars.length || (fx.A && (fx.A.bad || zLand(fx.A) < 2.2)) || fx.ourPct <= 35 || (e && fx.now < (e.fail ? e.burn + NOTICE_FOR : e.finish)));
  }

  Object.assign(window, {
    // engine API
    CombatFX: { load, begin, clear, hullHit, kill, shipGone, volley, landed, carded, fire, fired, guns, frame, contact, finish, busy, CONTACT_TAIL },
  });
})();
