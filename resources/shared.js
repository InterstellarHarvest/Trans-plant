/* ============================================================
   Trans-plant shared JS primitives
   ------------------------------------------------------------
   Helpers that every demo-or-future-engine layer uses identically.
   Loaded as a non-module <script>, so const/function declarations
   here go into the shared global scope — every demo's IIFE can
   reference them via the lexical chain (CREW_ATLAS, crewIconCss,
   wireCustomScroll, etc).
   ============================================================ */

// HTML-escape a value for innerHTML (null/undefined → '').
function escapeHTML(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ── Crew sprite atlas ────────────────────────────────────────
// Per-crew sheet packs 9 talk frames + 1 portrait + 1 icon at
// fixed coords. Coords come from sprites/crew_sprites/spritesheet_<id>.json
// (TexturePacker output) and are imported verbatim — regenerating
// the sheets is a copy-paste of the JSON values.
//
// reyes is the only crew with non-default portrait dims (80×143
// vs 80×192); icon y also shifts to avoid overlap.
//
// captain has loose `captain.png` + `captain_icon.png` files (no
// spritesheet yet — captain doesn't talk to themselves so the 9
// talk frames don't exist for them). The fileIcon/filePortrait
// keys make the helpers fall through to direct image URLs.
const CREW_SHEET_W = 376, CREW_SHEET_H = 294;
const CREW_ATLAS = {
  osei:     { sheet:'sprites/crew_sprites/spritesheet_osei.png',     icon:[295,195,48,48], portrait:[295,1,80,192] },
  hargrove: { sheet:'sprites/crew_sprites/spritesheet_hargrove.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  kazuki:   { sheet:'sprites/crew_sprites/spritesheet_kazuki.png',   icon:[295,195,48,48], portrait:[295,1,80,192] },
  reeves:   { sheet:'sprites/crew_sprites/spritesheet_reeves.png',   icon:[295,195,48,48], portrait:[295,1,80,192] },
  reyes:    { sheet:'sprites/crew_sprites/spritesheet_reyes.png',    icon:[295,146,48,48], portrait:[295,1,80,143] },
  tanaka:   { sheet:'sprites/crew_sprites/spritesheet_tanaka.png',   icon:[295,195,48,48], portrait:[295,1,80,192] },
  vasquez:  { sheet:'sprites/crew_sprites/spritesheet_vasquez.png',  icon:[295,195,48,48], portrait:[295,1,80,192] },
  captain:  { fileIcon:'sprites/crew_sprites/captain_icon.png',
              filePortrait:'sprites/crew_sprites/captain.png' },
  // Newcomers (ruling 126): the stowaways and the rescued crew, keyed by
  // their identity id (flavor_pools stowaway_identities, outcome
  // crew_join). Same sheet layout as the roster crew. Until a sheet is
  // delivered its id sits in index.html NO_CREW_ART and the game shows
  // the emoji silhouette.
  stowaway_inspector:    { sheet:'sprites/crew_sprites/newcomers/spritesheet_stowaway_inspector.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  stowaway_auditor:      { sheet:'sprites/crew_sprites/newcomers/spritesheet_stowaway_auditor.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  stowaway_kid:          { sheet:'sprites/crew_sprites/newcomers/spritesheet_stowaway_kid.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  stowaway_gardener:     { sheet:'sprites/crew_sprites/newcomers/spritesheet_stowaway_gardener.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  stowaway_wrongship:    { sheet:'sprites/crew_sprites/newcomers/spritesheet_stowaway_wrongship.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  stowaway_chef:         { sheet:'sprites/crew_sprites/newcomers/spritesheet_stowaway_chef.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  stowaway_cartographer: { sheet:'sprites/crew_sprites/newcomers/spritesheet_stowaway_cartographer.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  survivor_mira:         { sheet:'sprites/crew_sprites/newcomers/spritesheet_survivor_mira.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  survivor_hester:       { sheet:'sprites/crew_sprites/newcomers/spritesheet_survivor_hester.png', icon:[295,195,48,48], portrait:[295,1,80,192] },
  dock_engineer_tal:     { sheet:'sprites/crew_sprites/newcomers/spritesheet_dock_engineer_tal.png', icon:[295,195,48,48], portrait:[295,1,80,192] }
};

// Build a CSS background string for a loose image file (used by
// captain since it has no spritesheet, just standalone PNGs).
function _looseFileBg(url) {
  return "background-image: url('" + url + "'); " +
         "background-size: contain; background-position: center; " +
         "background-repeat: no-repeat; image-rendering: pixelated;";
}

// Build a CSS string that crops the crew icon (48×48 square) from
// the spritesheet at the given displayPx (a CSS value like '32px'
// or 'var(--card-icon-size)'). Caller sets the element to the same
// width/height so the cropped region fills the box. Captain falls
// back to its loose icon file via _looseFileBg.
function crewIconCss(crewId, displayPx) {
  const a = CREW_ATLAS[crewId];
  if (!a) return '';
  if (a.fileIcon) return _looseFileBg(a.fileIcon);
  const [x, y, w] = a.icon;
  return "background-image: url('" + a.sheet + "'); " +
         "background-size: calc(" + displayPx + " * " + (CREW_SHEET_W/w).toFixed(4) + ") calc(" + displayPx + " * " + (CREW_SHEET_H/w).toFixed(4) + "); " +
         "background-position: calc(" + displayPx + " * " + (-x/w).toFixed(4) + ") calc(" + displayPx + " * " + (-y/w).toFixed(4) + "); " +
         "background-repeat: no-repeat; image-rendering: pixelated;";
}

// Apply the full portrait crop to an element via inline styles. The
// caller is expected to wrap the element in a positioning container
// — this function paints a child .cd-portrait-sprite that's sized
// to *exactly* the displayed portrait region (so the rest of the
// sheet's content can't bleed through). Without the child element
// the box is wider than the portrait and the talk-frames render
// alongside it. boxW/boxH = the parent box dims (e.g. 192×192).
function applyCrewPortrait(el, crewId, boxW, boxH) {
  const a = CREW_ATLAS[crewId];
  if (!a) return false;
  el.querySelectorAll('.cd-portrait-sprite').forEach(n => n.remove());
  ['background-image','background-size','background-position','background-repeat','image-rendering']
    .forEach(p => el.style.removeProperty(p));

  const sprite = document.createElement('div');
  sprite.className = 'cd-portrait-sprite';

  if (a.filePortrait) {
    sprite.style.cssText =
      'position:absolute; left:0; right:0; bottom:0; top:0;' +
      "background-image: url('" + a.filePortrait + "');" +
      'background-size: contain; background-position: center bottom;' +
      'background-repeat: no-repeat; image-rendering: pixelated;' +
      'pointer-events: none;';
    el.appendChild(sprite);
    return true;
  }
  const [x, y, w, h] = a.portrait;
  const scale = Math.min(boxW / w, boxH / h);
  const dispW = w * scale;
  const dispH = h * scale;
  sprite.style.cssText =
    'position:absolute;' +
    'left:' + ((boxW - dispW) / 2) + 'px;' +
    'bottom:0;' +
    'width:'  + dispW + 'px;' +
    'height:' + dispH + 'px;' +
    "background-image: url('" + a.sheet + "');" +
    'background-size: '     + (CREW_SHEET_W * scale) + 'px ' + (CREW_SHEET_H * scale) + 'px;' +
    'background-position: ' + (-x * scale) + 'px ' + (-y * scale) + 'px;' +
    'background-repeat: no-repeat; image-rendering: pixelated;' +
    'pointer-events: none;';
  el.appendChild(sprite);
  return true;
}

// Probe the underlying sprite source — the spritesheet for normal
// crew, the loose portrait for captain. Cached. Calls back with
// `true` if the image loaded, `false` if it 404'd (in which case
// callers are expected to render an emoji fallback).
const _crewSheetProbe = {};
function probeCrewSprite(crewId, cb) {
  if (crewId in _crewSheetProbe) return cb(_crewSheetProbe[crewId]);
  const a = CREW_ATLAS[crewId];
  const url = a && (a.filePortrait || a.sheet);
  if (!url) { _crewSheetProbe[crewId] = false; return cb(false); }
  const img = new Image();
  img.onload  = () => { _crewSheetProbe[crewId] = true;  cb(true); };
  img.onerror = () => { _crewSheetProbe[crewId] = false; cb(false); };
  img.src = url;
}


// ── Custom scrollbar wiring ──────────────────────────────────
// Hides the native scrollbar on .scroll-content and syncs a gold
// thumb on a dark track. Markup contract:
//   <div class="scroll-host">
//     <div class="scroll-content"> …scrollable content… </div>
//     <div class="scroll-track"><div class="scroll-thumb"></div></div>
//   </div>
// Call wireCustomScroll(host) once at boot per host. Drag, scroll,
// page-jump click, and dynamic-content updates are all handled.
function wireCustomScroll(host) {
  const content = host.querySelector('.scroll-content');
  const track   = host.querySelector('.scroll-track');
  const thumb   = host.querySelector('.scroll-thumb');
  if (!content || !track || !thumb) return;

  function update() {
    const visible = content.clientHeight;
    const total   = content.scrollHeight;
    if (total <= visible + 1) {
      host.classList.add('no-scroll');
      return;
    }
    host.classList.remove('no-scroll');
    const trackH = track.clientHeight;
    const thumbH = Math.max(22, Math.floor(trackH * (visible / total)));
    const maxThumbTop = trackH - thumbH;
    const scrollRatio = content.scrollTop / (total - visible);
    thumb.style.height = thumbH + 'px';
    thumb.style.top    = (scrollRatio * maxThumbTop) + 'px';
  }

  // Coalesce update() calls into a single per-frame run. Without
  // this, a fast DOM rebuild fires the MutationObserver many times
  // mid-rebuild — each transient layout state can briefly remove
  // .no-scroll, which (combined with the cursor being over the host
  // from the click that triggered the rebuild) makes the gold track
  // flash visible for a frame.
  let rafPending = false;
  function scheduleUpdate() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => { rafPending = false; update(); });
  }

  // Scroll → thumb sync + transient visibility flag (track fades
  // in for 600ms after each scroll event).
  let flashTimer = null;
  content.addEventListener('scroll', () => {
    update();
    host.classList.add('scrolling');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => host.classList.remove('scrolling'), 600);
  });

  // Recompute on layout changes + child mutations so the thumb
  // stays accurate across dynamic content (renderGrid(), tab
  // switches, log entries pushed in).
  if (window.ResizeObserver) new ResizeObserver(scheduleUpdate).observe(content);
  new MutationObserver(scheduleUpdate).observe(content, { childList: true, subtree: true });

  // Drag — pointer capture so releasing off-thumb still ends drag.
  let dragY0 = 0, scroll0 = 0, trackH0 = 0, thumbH0 = 0;
  thumb.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    thumb.setPointerCapture(e.pointerId);
    host.classList.add('dragging');
    dragY0 = e.clientY;
    scroll0 = content.scrollTop;
    trackH0 = track.clientHeight;
    thumbH0 = thumb.clientHeight;
  });
  thumb.addEventListener('pointermove', (e) => {
    if (!thumb.hasPointerCapture(e.pointerId)) return;
    const dy = e.clientY - dragY0;
    const maxThumbTop = trackH0 - thumbH0;
    if (maxThumbTop <= 0) return;
    const scrollable = content.scrollHeight - content.clientHeight;
    content.scrollTop = scroll0 + (dy / maxThumbTop) * scrollable;
  });
  const endDrag = (e) => {
    if (thumb.hasPointerCapture(e.pointerId)) thumb.releasePointerCapture(e.pointerId);
    host.classList.remove('dragging');
  };
  thumb.addEventListener('pointerup', endDrag);
  thumb.addEventListener('pointercancel', endDrag);

  // Track click = page jump (80% of viewport in the click direction).
  // Ignore clicks that originated on the thumb — pointerdown bubbles.
  track.addEventListener('click', (e) => {
    if (e.target === thumb) return;
    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top;
    const thumbTop = parseFloat(thumb.style.top) || 0;
    const thumbHN  = thumb.clientHeight;
    const dir = clickY < thumbTop ? -1 : (clickY > thumbTop + thumbHN ? 1 : 0);
    if (dir !== 0) content.scrollTop += dir * content.clientHeight * 0.8;
  });

  update();
}

// ── Pixel weld border ────────────────────────────────────────
// Generates a chunky, integer-aligned weld bead around the opaque
// region of a sprite. Used by HULL BREACH (welded patches), and
// available for any "repaired/sealed/fixed" state across the game
// (engine repair, salvage, derelict claims, hull upgrades).
//
// applyWeldBorder() — pure ImageData transform (writes bead into
//   transparent margin around the sprite). Source must already
//   have ≥ thickness+1 px of transparent padding on every side.
//
// bakeWeldedSprite() — convenience: takes an HTMLImageElement,
//   pads it, runs applyWeldBorder, returns a fresh canvas you
//   can either drawImage from or convert via toDataURL.
//
// WELD_PALETTES — 5 named presets (gunmetal, panelMatched,
//   freshHot, oxidized, darkSlag).

const WELD_PALETTES = {
  gunmetal:     { shadow:[18,22,30,255],  mid:[70,80,95,255],   highlight:[155,165,180,255], hot:[240,150,60,255]   },
  panelMatched: { shadow:[15,25,40,255],  mid:[50,65,90,255],   highlight:[115,140,175,255], hot:[240,150,60,255]   },
  freshHot:     { shadow:[40,15,5,255],   mid:[110,55,20,255],  highlight:[240,180,80,255],  hot:[255,240,120,255]  },
  oxidized:     { shadow:[25,15,15,255],  mid:[85,55,45,255],   highlight:[165,120,80,255],  hot:[110,140,170,255]  },
  darkSlag:     { shadow:[8,8,10,255],    mid:[30,30,35,255],   highlight:[70,70,80,255],    hot:[200,80,40,255]    },
};

function applyWeldBorder(src, opts = {}) {
  const {
    thickness = 3, bumpiness = 0.55, noiseScale = 2, seed = 12345,
    palette = WELD_PALETTES.gunmetal,
    hotChance = 0,
    lightDir = [-1, -1],
  } = opts;

  const w = src.width, h = src.height, sd = src.data;
  const out = new ImageData(new Uint8ClampedArray(sd), w, h);
  const od = out.data;

  // 1. binary mask
  const mask = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < mask.length; i++, p += 4) mask[i] = sd[p + 3] > 127 ? 1 : 0;

  // 2. 8-conn chamfer distance transform + nearest-source tracking
  const INF = 9999;
  const dist = new Int16Array(w * h);
  const nx = new Int16Array(w * h), ny = new Int16Array(w * h);
  for (let i = 0; i < dist.length; i++) {
    if (mask[i]) { dist[i] = 0; nx[i] = i % w; ny[i] = (i / w) | 0; }
    else         { dist[i] = INF; nx[i] = -1; ny[i] = -1; }
  }
  const relax = (i, j) => {
    if (j < 0 || j >= dist.length) return;
    const c = dist[j] + 1;
    if (c < dist[i]) { dist[i] = c; nx[i] = nx[j]; ny[i] = ny[j]; }
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (x > 0)              relax(i, i - 1);
    if (y > 0)              relax(i, i - w);
    if (x > 0 && y > 0)     relax(i, i - w - 1);
    if (x < w-1 && y > 0)   relax(i, i - w + 1);
  }
  for (let y = h-1; y >= 0; y--) for (let x = w-1; x >= 0; x--) {
    const i = y * w + x;
    if (x < w-1)            relax(i, i + 1);
    if (y < h-1)            relax(i, i + w);
    if (x < w-1 && y < h-1) relax(i, i + w + 1);
    if (x > 0 && y < h-1)   relax(i, i + w - 1);
  }

  // 3. value-noise hash
  const hash = (a, b, c) => {
    let v = (a * 374761393) ^ (b * 668265263) ^ (c * 2147483647);
    v = (v ^ (v >>> 13)) * 1274126177;
    return ((v ^ (v >>> 16)) >>> 0) / 4294967295;
  };

  // 4. normalize light dir
  const ll = Math.hypot(lightDir[0], lightDir[1]) || 1;
  const lx = lightDir[0] / ll, ly = lightDir[1] / ll;

  // 5. paint weld pixels
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (mask[i]) continue;
    const d = dist[i];
    if (d <= 0 || d > thickness) continue;
    const gx = (x / noiseScale) | 0, gy = (y / noiseScale) | 0;
    const n = hash(gx, gy, seed);
    const eff = thickness - bumpiness * (1 - n) * thickness * 0.7;
    if (d > eff) continue;
    const ox = x - nx[i], oy = y - ny[i];
    const ol = Math.hypot(ox, oy) || 1;
    const lam = (ox / ol) * lx + (oy / ol) * ly;
    let c;
    if (d >= thickness)            c = palette.shadow;
    else if (lam > 0.3 && d <= 2)  c = palette.highlight;
    else if (lam < -0.2)           c = palette.shadow;
    else                           c = palette.mid;
    if (hotChance > 0 && hash(x, y, seed + 999) < hotChance) c = palette.hot;
    const p = i * 4;
    od[p] = c[0]; od[p+1] = c[1]; od[p+2] = c[2]; od[p+3] = c[3];
  }
  return out;
}

/**
 * Bake a welded version of an HTMLImageElement into a fresh canvas.
 * Pads the source by `padding` px (default = thickness + 1) so the bead
 * has room to grow. Returns the canvas (use ctx.drawImage or .toDataURL).
 */
function bakeWeldedSprite(img, opts = {}) {
  const padding = opts.padding != null ? opts.padding : ((opts.thickness || 3) + 1);
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const W = w + padding * 2, H = h + padding * 2;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, padding, padding);
  const src = ctx.getImageData(0, 0, W, H);
  const welded = applyWeldBorder(src, opts);
  ctx.putImageData(welded, 0, 0);
  return cv;
}


/* ============================================================
   Cursor system
   ------------------------------------------------------------
   Two cursor families: pixel-map sprites (off-center hotspots,
   for UI states like pointer/hand/grab) and parametric reticles
   (center hotspots, for minigame targeting).

   ALWAYS-ON: pointer / hand are baked at script load and exposed
   as CSS vars (--cursor-pointer / --cursor-hand) on :root.
   shared.css uses these for html/body default + .panel-btn +
   .scroll-thumb. Demos use the same vars in their own cursor:
   rules. Note: there's intentionally no closed-fist "grab"
   cursor — draggable elements (sliders, scroll thumbs) keep
   the hand cursor through the drag, per design call 2026-05-06.

   MINIGAMES: reticles stay dormant. Wire one by adding a row to
   CURSOR_CONTEXTS, then call generateCursor('<context_tag>') and
   set element.style.cursor = result.

   Available reticle ids: classic, dot, circle, brackets, diamond,
   chevron, scanner, bullseye, crossdot, tripod, hud, leaf,
   orbital, dashes, xhair, scope.
   ============================================================ */

// Bresenham midpoint pixel circle. Used by reticle draw fns.
function _pixelCircle(ctx, cx, cy, radius, thickness) {
  if (radius < 1) { ctx.fillRect(cx, cy, 1, 1); return; }
  for (let w = 0; w < thickness; w++) {
    const r = radius - w;
    if (r < 0) break;
    let x = r, y = 0, err = 1 - r;
    while (x >= y) {
      const pts = [
        [cx+x,cy+y],[cx-x,cy+y],[cx+x,cy-y],[cx-x,cy-y],
        [cx+y,cy+x],[cx-y,cy+x],[cx+y,cy-x],[cx-y,cy-x],
      ];
      for (const [px,py] of pts) ctx.fillRect(px, py, 1, 1);
      y++;
      if (err < 0) err += 2*y+1;
      else { x--; err += 2*(y-x)+1; }
    }
  }
}

// Pixel-map cursors. 0=transparent, 1=primary color, 2=outline.
// hotspot = [x,y] in native pixel coords.
const CURSOR_SPRITES = [
  { id:'pointer', name:'Pointer', hotspot:[1,1], pixels:[
    [2,0,0,0,0,0,0,0,0,0,0,0],[2,2,0,0,0,0,0,0,0,0,0,0],
    [2,1,2,0,0,0,0,0,0,0,0,0],[2,1,1,2,0,0,0,0,0,0,0,0],
    [2,1,1,1,2,0,0,0,0,0,0,0],[2,1,1,1,1,2,0,0,0,0,0,0],
    [2,1,1,1,1,1,2,0,0,0,0,0],[2,1,1,1,1,1,1,2,0,0,0,0],
    [2,1,1,1,1,1,1,1,2,0,0,0],[2,1,1,1,1,1,1,1,1,2,0,0],
    [2,1,1,1,1,1,2,2,2,2,2,0],[2,1,1,2,1,1,2,0,0,0,0,0],
    [2,1,2,0,2,1,1,2,0,0,0,0],[2,2,0,0,2,1,1,2,0,0,0,0],
    [2,0,0,0,0,2,1,1,2,0,0,0],[0,0,0,0,0,2,1,1,2,0,0,0],
    [0,0,0,0,0,0,2,2,0,0,0,0],
  ]},
  { id:'hand', name:'Hand', hotspot:[6,1], pixels:[
    [0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,2,1,1,2,0,0,0,0,0,0,0,0],
    [0,0,0,0,2,1,1,2,0,0,0,0,0,0,0,0],
    [0,0,0,0,2,1,1,2,0,0,0,0,0,0,0,0],
    [0,0,0,0,2,1,1,2,2,2,0,2,2,0,0,0],
    [0,0,0,0,2,1,1,2,1,1,2,1,1,2,2,0],
    [0,0,0,0,2,1,1,2,1,1,2,1,1,2,1,2],
    [0,2,2,0,2,1,1,2,1,1,2,1,1,2,1,2],
    [2,1,1,2,1,1,1,1,1,1,1,1,1,1,1,2],
    [2,1,1,1,2,1,1,1,1,1,1,1,1,1,1,2],
    [0,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2],
    [0,2,1,1,1,1,1,1,1,1,1,1,1,1,2,0],
    [0,0,2,1,1,1,1,1,1,1,1,1,1,1,2,0],
    [0,0,0,2,1,1,1,1,1,1,1,1,1,2,0,0],
    [0,0,0,2,1,1,1,1,1,1,1,1,2,0,0,0],
    [0,0,0,0,2,1,1,1,1,1,1,2,0,0,0,0],
    [0,0,0,0,0,2,2,2,2,2,2,0,0,0,0,0],
  ]},
  { id:'scan', name:'Scan', hotspot:[6,1], pixels:[
    [0,0,0,0,0,2,1,2,0,0,0,0,0],[0,0,0,0,0,2,1,2,0,0,0,0,0],
    [0,0,0,0,0,2,1,2,0,0,0,0,0],[0,0,0,0,0,0,2,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0],[2,2,2,0,0,0,0,0,0,0,2,2,2],
    [1,1,1,2,0,0,0,0,0,2,1,1,1],[2,2,2,0,0,0,0,0,0,0,2,2,2],
    [0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,2,0,0,0,0,0,0],
    [0,0,0,0,0,2,1,2,0,0,0,0,0],[0,0,0,0,0,2,1,2,0,0,0,0,0],
    [0,0,0,0,0,2,1,2,0,0,0,0,0],
  ]},
  { id:'denied', name:'Denied', hotspot:[6,6], pixels:[
    [0,0,0,2,2,2,2,2,2,2,0,0,0],[0,0,2,1,1,1,1,1,1,1,2,0,0],
    [0,2,1,1,2,2,2,2,1,1,1,2,0],[2,1,1,2,0,0,0,2,1,1,1,1,2],
    [2,1,2,0,0,0,2,1,1,1,1,1,2],[2,1,2,0,0,2,1,1,1,2,2,1,2],
    [2,1,2,0,2,1,1,1,2,0,2,1,2],[2,1,2,2,1,1,1,2,0,0,2,1,2],
    [2,1,1,1,1,1,2,0,0,0,2,1,2],[2,1,1,1,1,2,0,0,0,2,1,1,2],
    [0,2,1,1,1,2,2,2,2,1,1,2,0],[0,0,2,1,1,1,1,1,1,1,2,0,0],
    [0,0,0,2,2,2,2,2,2,2,0,0,0],
  ]},
  { id:'wait', name:'Wait', hotspot:[5,7], pixels:[
    [2,2,2,2,2,2,2,2,2,2,2],[0,2,1,1,1,1,1,1,1,2,0],
    [0,0,2,1,1,1,1,1,2,0,0],[0,0,0,2,1,1,1,2,0,0,0],
    [0,0,0,0,2,1,2,0,0,0,0],[0,0,0,0,2,1,2,0,0,0,0],
    [0,0,0,0,2,1,2,0,0,0,0],[0,0,0,2,1,1,1,2,0,0,0],
    [0,0,2,1,1,1,1,1,2,0,0],[0,0,2,1,1,1,1,1,2,0,0],
    [0,0,2,1,1,1,1,1,2,0,0],[0,0,0,2,1,1,1,2,0,0,0],
    [0,0,0,0,2,1,2,0,0,0,0],[0,0,0,2,1,2,1,2,0,0,0],
    [0,0,2,1,2,0,2,1,2,0,0],[0,2,1,2,0,0,0,2,1,2,0],
    [2,2,2,2,2,2,2,2,2,2,2],
  ]},
];

// Parametric reticles. draw(ctx, half, thickness, gap, opts).
const RETICLE_REGISTRY = [
  { id:'classic', name:'Classic', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1;
    ctx.fillRect(-s,-Math.floor(t/2),s-g,t); ctx.fillRect(g+1,-Math.floor(t/2),s-g,t);
    ctx.fillRect(-Math.floor(t/2),-s,t,s-g); ctx.fillRect(-Math.floor(t/2),g+1,t,s-g);
  }},
  { id:'dot', name:'Dot', draw(ctx,s,t,g,o){
    const r=Math.max(1,t); ctx.fillStyle=o.color1; ctx.fillRect(-r,-r,r*2+1,r*2+1);
  }},
  { id:'circle', name:'Circle', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; _pixelCircle(ctx,0,0,s-1,t);
  }},
  { id:'brackets', name:'Brackets', draw(ctx,s,t,g,o){
    const arm=Math.max(3,Math.floor(s*0.45)); ctx.fillStyle=o.color1;
    ctx.fillRect(-s,-s,arm,t); ctx.fillRect(-s,-s,t,arm);
    ctx.fillRect(s-arm+1,-s,arm,t); ctx.fillRect(s-t+1,-s,t,arm);
    ctx.fillRect(-s,s-t+1,arm,t); ctx.fillRect(-s,s-arm+1,t,arm);
    ctx.fillRect(s-arm+1,s-t+1,arm,t); ctx.fillRect(s-t+1,s-arm+1,t,arm);
  }},
  { id:'diamond', name:'Diamond', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; const r=s-1;
    for (let i=0;i<=r;i++){ const py=-r+i;
      ctx.fillRect(i,py,t,1); ctx.fillRect(-i-t+1,py,t,1);
      ctx.fillRect(r-i,i,t,1); ctx.fillRect(-r+i-t+1,i,t,1); }
  }},
  { id:'chevron', name:'Chevron', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; const h=Math.floor(s*0.7);
    for (let i=0;i<h;i++){ ctx.fillRect(i,-h+i+g,t,t); ctx.fillRect(-i-t+1,-h+i+g,t,t); }
  }},
  { id:'scanner', name:'Scanner', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1;
    ctx.fillRect(-s,-1,s*2+1,t);
    ctx.fillRect(-Math.floor(t/2),-s,t,s-g); ctx.fillRect(-Math.floor(t/2),g+1,t,s-g);
    const tick=Math.max(2,Math.floor(s*0.3)); ctx.fillStyle=o.color2;
    ctx.fillRect(-s,-tick-2,t,tick); ctx.fillRect(s-t+1,-tick-2,t,tick);
    ctx.fillRect(-s,2+t,t,tick); ctx.fillRect(s-t+1,2+t,t,tick);
  }},
  { id:'bullseye', name:'Bullseye', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; _pixelCircle(ctx,0,0,s-1,t);
    if (s>6){ ctx.fillStyle=o.color2; _pixelCircle(ctx,0,0,Math.floor((s-1)*0.55),Math.max(1,t-1)); }
  }},
  { id:'crossdot', name:'Cross-Dot', draw(ctx,s,t,g,o){
    const arm=Math.floor(s*0.5); ctx.fillStyle=o.color1;
    ctx.fillRect(-s,-Math.floor(t/2),arm,t); ctx.fillRect(s-arm+1,-Math.floor(t/2),arm,t);
    ctx.fillRect(-Math.floor(t/2),-s,t,arm); ctx.fillRect(-Math.floor(t/2),s-arm+1,t,arm);
    const d=Math.max(1,t); ctx.fillStyle=o.color2; ctx.fillRect(-d,-d,d*2+1,d*2+1);
  }},
  { id:'tripod', name:'Tripod', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; const r=s-1;
    const angles=[-Math.PI/2,Math.PI/6,5*Math.PI/6];
    for (const a of angles){ const dx=Math.cos(a),dy=Math.sin(a);
      for (let i=g;i<=r;i++) ctx.fillRect(Math.round(dx*i),Math.round(dy*i),t,t); }
  }},
  { id:'hud', name:'HUD', draw(ctx,s,t,g,o){
    const arm=Math.max(3,Math.floor(s*0.35)); ctx.fillStyle=o.color1;
    ctx.fillRect(-s,-s,arm,t); ctx.fillRect(-s,-s,t,arm);
    ctx.fillRect(s-arm+1,-s,arm,t); ctx.fillRect(s-t+1,-s,t,arm);
    ctx.fillRect(-s,s-t+1,arm,t); ctx.fillRect(-s,s-arm+1,t,arm);
    ctx.fillRect(s-arm+1,s-t+1,arm,t); ctx.fillRect(s-t+1,s-arm+1,t,arm);
    ctx.fillStyle=o.color2;
    ctx.fillRect(-g-2,0,g-1,1); ctx.fillRect(3,0,g-1,1);
    ctx.fillRect(0,-g-2,1,g-1); ctx.fillRect(0,3,1,g-1);
  }},
  { id:'leaf', name:'Leaf', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; const h=s-1;
    for (let y=-h;y<=h;y++){ const w=Math.round((1-(y*y)/(h*h))*h*0.6);
      if (w>0){ ctx.fillRect(-w,y,t,1); ctx.fillRect(w-t+1,y,t,1); } }
    ctx.fillStyle=o.color2; ctx.fillRect(0,-h,1,h*2+1);
  }},
  { id:'orbital', name:'Orbital', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; _pixelCircle(ctx,0,0,s-1,Math.max(1,t-1));
    const ext=Math.floor(s*0.35);
    ctx.fillRect(-s-ext,-Math.floor(t/2),ext,t); ctx.fillRect(s,-Math.floor(t/2),ext,t);
    ctx.fillRect(-Math.floor(t/2),-s-ext,t,ext); ctx.fillRect(-Math.floor(t/2),s,t,ext);
  }},
  { id:'dashes', name:'Dashes', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1;
    const seg=Math.max(2,Math.floor(s*0.3)); const dg=Math.max(1,Math.floor(t*0.8));
    for (let i=g+1;i<s;i+=seg+dg){ const len=Math.min(seg,s-i);
      ctx.fillRect(i,-Math.floor(t/2),len,t); ctx.fillRect(-i-len+1,-Math.floor(t/2),len,t);
      ctx.fillRect(-Math.floor(t/2),i,t,len); ctx.fillRect(-Math.floor(t/2),-i-len+1,t,len); }
  }},
  { id:'xhair', name:'X-Hair', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; const r=s-1;
    for (let i=g;i<=r;i++){
      ctx.fillRect(i,i,t,t); ctx.fillRect(-i-t+1,i,t,t);
      ctx.fillRect(i,-i-t+1,t,t); ctx.fillRect(-i-t+1,-i-t+1,t,t); }
  }},
  { id:'scope', name:'Scope', draw(ctx,s,t,g,o){
    ctx.fillStyle=o.color1; _pixelCircle(ctx,0,0,s-1,t);
    ctx.fillRect(-s,-Math.floor(t/2),s-g,t); ctx.fillRect(g+1,-Math.floor(t/2),s-g,t);
    ctx.fillRect(-Math.floor(t/2),-s,t,s-g); ctx.fillRect(-Math.floor(t/2),g+1,t,s-g);
  }},
];

// Maps a context tag to a cursor + designer defaults. Player
// can override color1, color2, thickness, outline at runtime.
// To wire a new minigame: add a row, then call generateCursor('<tag>').
const CURSOR_CONTEXTS = {
  // Always-on (used by html/body, .panel-btn, .scroll-thumb).
  pointer: { family:'sprite', cursor:'pointer', color1:'#cccc99', scale:2, outline:true },
  hand:    { family:'sprite', cursor:'hand',    color1:'#cccc99', scale:2, outline:true },

  // Available, not yet wired.
  denied:  { family:'sprite', cursor:'denied',  color1:'#cc3333', scale:2, outline:true },
  wait:    { family:'sprite', cursor:'wait',    color1:'#cccc99', scale:2, outline:true },
  scan:    { family:'sprite', cursor:'scan',    color1:'#35c6bf', scale:2, outline:true },

  // Fallback for any reticle-context tag without its own row.
  default: { family:'reticle', cursor:'classic', size:32, thickness:2, gap:3,
             color1:'#35c6bf', color2:'#c8a85a', outline:true, dot:false, scale:2 },

  // Add minigame entries below this line. Template:
  //   my_minigame: { family:'reticle', cursor:'scanner', size:32, thickness:2,
  //                  gap:3, color1:'#35c6bf', color2:'#c8a85a',
  //                  outline:true, dot:false, scale:2 },

  // Medical triage — scanner armed.
  medical_scan: { family:'reticle', cursor:'scanner', size:32, thickness:5,
                  gap:3, color1:'#6dcff1', color2:'#e9f0cd',
                  opacity:35, outline:false, dot:false, scale:2 },

  // Asteroid mining — gold/cream cross-dot, scoped to the mining stage.
  mining: { family:'reticle', cursor:'crossdot', size:32, thickness:2,
            gap:3, color1:'#c8a85a', color2:'#e8d8a0',
            outline:true, dot:true, scale:2 },
};

// Cache of generated cursor strings, keyed by context+overrides.
const _cursorCache = new Map();

// Build a CSS cursor string ("url(...) x y, fallback") for a tag.
// playerSettings (optional): { color1, color2, thickness, outline, opacity }.
// opacity: 0–100 (default 100).
function generateCursor(contextTag, playerSettings) {
  const ctx = CURSOR_CONTEXTS[contextTag] || CURSOR_CONTEXTS['default'];
  const family = ctx.family || 'reticle';
  const ps = playerSettings || {};
  const color1  = ps.color1 || ctx.color1;
  const color2  = ps.color2 || ctx.color2 || color1;
  const outline = ps.outline !== undefined ? ps.outline : ctx.outline;
  const scale   = ctx.scale || 2;
  const thickness = ps.thickness || ctx.thickness || 2;
  const opacity = (ps.opacity != null ? ps.opacity
                 : (ctx.opacity != null ? ctx.opacity : 100)) / 100;

  const cacheKey = contextTag+'|'+color1+'|'+color2+'|'+outline+'|'+thickness+'|'+opacity;
  const hit = _cursorCache.get(cacheKey);
  if (hit) return hit;

  let dataUrl, hotX, hotY, fallback;

  if (family === 'sprite') {
    const sprite = CURSOR_SPRITES.find(s => s.id === ctx.cursor);
    if (!sprite) return 'auto';
    const px = sprite.pixels;
    const h = px.length;
    const w = Math.max(...px.map(r => r.length));
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.globalAlpha = opacity;
    const colors = { 1: color1, 2: outline ? '#000000' : color1 };
    for (let y=0; y<h; y++) for (let x=0; x<px[y].length; x++) {
      if (px[y][x] === 0) continue;
      c.fillStyle = colors[px[y][x]];
      c.fillRect(x, y, 1, 1);
    }
    c.globalAlpha = 1;
    const sw=w*scale, sh=h*scale;
    const scaled = document.createElement('canvas');
    scaled.width=sw; scaled.height=sh;
    const sc = scaled.getContext('2d');
    sc.imageSmoothingEnabled = false;
    sc.drawImage(cv, 0, 0, sw, sh);
    dataUrl = scaled.toDataURL('image/png');
    hotX = Math.floor(sprite.hotspot[0] * scale);
    hotY = Math.floor(sprite.hotspot[1] * scale);
    fallback = ctx.cursor === 'hand' ? 'pointer'
             : ctx.cursor === 'wait' ? 'wait'
             : 'auto';
  } else {
    const entry = RETICLE_REGISTRY.find(r => r.id === ctx.cursor);
    if (!entry) return 'crosshair';
    const size = ctx.size || 32;
    const gap  = ctx.gap || 3;
    const dot  = ctx.dot || false;
    const cv = document.createElement('canvas');
    cv.width=size; cv.height=size;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.globalAlpha = opacity;
    const cx = Math.floor(size/2), cy = Math.floor(size/2);
    const half = Math.floor(size/2) - 1;
    if (outline) {
      const blk = { color1:'#000000', color2:'#000000' };
      for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        c.save(); c.translate(cx+dx, cy+dy);
        entry.draw(c, half, thickness, gap, blk);
        c.restore();
      }
    }
    c.save(); c.translate(cx, cy);
    entry.draw(c, half, thickness, gap, { color1, color2 });
    c.restore();
    if (dot) { c.fillStyle = color2; c.fillRect(cx, cy, 1, 1); }
    c.globalAlpha = 1;
    const cs = size * scale;
    const scaled = document.createElement('canvas');
    scaled.width=cs; scaled.height=cs;
    const sc = scaled.getContext('2d');
    sc.imageSmoothingEnabled = false;
    sc.drawImage(cv, 0, 0, cs, cs);
    dataUrl = scaled.toDataURL('image/png');
    hotX = Math.floor(cs/2); hotY = Math.floor(cs/2);
    fallback = 'crosshair';
  }

  const css = "url('" + dataUrl + "') " + hotX + " " + hotY + ", " + fallback;
  _cursorCache.set(cacheKey, css);
  return css;
}

// Bake the always-on cursors into CSS vars on :root so html/body
// + shared.css rules pick them up. Called immediately if the DOM
// is ready, otherwise on DOMContentLoaded. Safe to call again
// later (e.g. after a player palette change in settings).
function refreshCursorVars(playerSettings) {
  const root = document.documentElement;
  if (!root) return;
  root.style.setProperty('--cursor-pointer', generateCursor('pointer', playerSettings));
  root.style.setProperty('--cursor-hand',    generateCursor('hand',    playerSettings));
  // The rest of the cursor-armory sprite set: Denied on locked/disabled
  // controls, Wait while the game is busy passing time, Scan on
  // specimen-inspection surfaces. Denied keeps
  // its designer red (it's the ship computer saying no).
  root.style.setProperty('--cursor-denied',  generateCursor('denied'));
  root.style.setProperty('--cursor-wait',    generateCursor('wait',    playerSettings));
  root.style.setProperty('--cursor-scan',    generateCursor('scan'));
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => refreshCursorVars());
} else {
  refreshCursorVars();
}


/* ============================================================
   Asteroid sprite pool
   ------------------------------------------------------------
   The shared 81-sprite asteroid grid, for any space-context
   surface (viewscreen, encounter bg layer, salvage debris field).
   ============================================================ */

const ASTEROIDS_DIR = 'sprites/asteroids/';
const ASTEROID_FILES = (() => {
  const out = [];
  for (let r = 1; r <= 9; r++) for (let c = 1; c <= 9; c++) {
    out.push(ASTEROIDS_DIR + 'r' + r + '_c' + c + '.png');
  }
  return out;
})();

// N unique asteroid sprites from the grid (sampled without
// replacement). The first argument is the demos' call label; picks
// are not cached.
//   pickAsteroids('salvage-debris', 12)    → 12 unique paths
function pickAsteroids(label, n) {
  const pool = ASTEROID_FILES.slice();
  const chosen = [];
  for (let i = 0, k = Math.min(n, pool.length); i < k; i++) {
    chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return chosen;
}

// Loot pools by scene context, drawn by weight.
// r = resource/material id matching materials.json. w = relative weight.
const CRATE_POOLS = {
  asteroid: [{r:'minerals',w:6},{r:'scrap',w:6},{r:'metal',w:3},{r:'exotic',w:1},{r:'biocomponent',w:1}],
  deepspace: [{r:'metal',w:5},{r:'exotic',w:3},{r:'scrap',w:2},{r:'biocomponent',w:1}],
  space:     [{r:'metal',w:5},{r:'exotic',w:3},{r:'scrap',w:2},{r:'biocomponent',w:1}],
  planet:    [{r:'biocomponent',w:6},{r:'minerals',w:3},{r:'metal',w:2},{r:'scrap',w:2}],
};

/* ============================================================
   Pause system — PauseBus + auto-mounted Bridge Terminal overlay
   ------------------------------------------------------------
   PauseBus is a tiny pub/sub each demo's rAF loop checks at the
   top of every frame:

     function frame(now){
       if(PauseBus.paused){ rafId = requestAnimationFrame(frame); return; }
       // …real frame…
     }

   onChange(fn) lets a demo do per-game pause work (for example,
   dim active visuals) without polling. setTimeout-based
   timers keep ticking — that's intentional MVP scope; the real
   STATE-pass refactor will pause those too.

   PauseMenu auto-mounts on every page that links shared.js. ESC
   toggles it (suppressed while body.modal-open is set, so per-
   demo modals retain their close-on-Esc convention). A small
   pause icon at bottom-right is the second open trigger. DOM is
   built lazily on first open.

   Save/load slots use the host engine's saveRun/loadRun hooks when
   present; standalone demos retain a cosmetic localStorage preview.
   The cursor controls in SETTINGS are real (wired through
   refreshCursorVars + persisted in localStorage).
   ============================================================ */

const PauseBus = {
  paused: false,
  listeners: new Set(),
  pause()  {
    if (this.paused) return;
    this.paused = true;
    this.listeners.forEach(fn => { try { fn(true); } catch (e) { console.warn(e); } });
  },
  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.resumedAt = performance.now(); // a double-clicked RESUME's 2nd press must not land as a click behind the menu
    this.listeners.forEach(fn => { try { fn(false); } catch (e) { console.warn(e); } });
  },
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
};
// Classic-script top-level `const` bindings are not properties of window.
// Engine files intentionally probe `window.PauseBus` before consulting it,
// so publish this single shared owner rather than leaving those guards inert.
window.PauseBus = PauseBus;

const TP_SETTINGS_KEY = 'transplant:settings';
const TP_SAVE_PREFIX  = 'transplant:save:';

/* tpConfirm — the game's own yes/no dialog (the pause terminal's look), in
   place of the browser's confirm(): a voyage about to be replaced, a filled
   slot about to be overwritten, an incomplete crew. Resolves true on yes.
   ESC or the backdrop says no; ENTER says yes — or, with opts.enterPresses
   (the Bridge Terminal), presses the button that has the focus. */
function tpConfirm(opts) {
  opts = opts || {};
  return new Promise(resolve => {
    const host = document.getElementById('game') || document.body;
    const ov = document.createElement('div');
    ov.className = 'tp-confirm-overlay' + (host === document.body ? ' fixed' : '');
    ov.innerHTML =
      '<div class="tp-confirm" role="alertdialog" aria-modal="true">' +
        '<h2 class="pause-h' + (opts.danger ? ' danger' : '') + '"></h2>' +
        '<p class="tp-confirm-msg"></p>' +
        '<div class="pause-quit-actions">' +
          '<button type="button" class="pause-btn' + (opts.danger ? ' pause-btn-danger' : '') + '" data-act="yes"></button>' +
          '<button type="button" class="pause-btn" data-act="no"></button>' +
        '</div>' +
      '</div>';
    ov.querySelector('h2').textContent = opts.title || 'ARE YOU SURE?';
    ov.querySelector('.tp-confirm-msg').textContent = opts.message || '';
    if (opts.warn) { const w = document.createElement('p'); w.className = 'tp-confirm-msg tp-confirm-warn'; w.textContent = opts.warn; ov.querySelector('.tp-confirm-msg').after(w); }
    ov.querySelector('[data-act="yes"]').textContent = opts.yes || 'CONFIRM';
    ov.querySelector('[data-act="no"]').textContent = opts.no || 'CANCEL';
    const done = v => { document.removeEventListener('keydown', onKey, true); ov.remove(); resolve(v); };
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); }
      else if (e.key === 'Enter') {
        e.preventDefault(); e.stopPropagation();
        if (!opts.enterPresses) done(true);
        else if (!e.repeat) done(document.activeElement === ov.querySelector('[data-act="yes"]')); // a held key answers nothing
      }
    };
    document.addEventListener('keydown', onKey, true);
    ov.addEventListener('click', e => { if (e.target === ov) done(false); });
    ov.querySelector('[data-act="yes"]').addEventListener('click', () => done(true));
    ov.querySelector('[data-act="no"]').addEventListener('click', () => done(false));
    host.appendChild(ov);
    ov.querySelector('[data-act="no"]').focus({ preventScroll: true });
  });
}
window.tpConfirm = tpConfirm;

/* tpOpenHandbook — the Captain's Handbook (the published web manual) in a
   new tab, from the title menu and the Bridge Terminal. The path is relative
   to the page, so it holds on Pages, on any server and from disk; noopener:
   the manual gets no handle on the game. It only opens the tab: nothing here
   reads or writes the run, the save or the pause. A double-click or a held
   key opens one tab, not several. */
let _handbookAt = -Infinity;
function tpOpenHandbook() {
  const now = performance.now(), again = now - _handbookAt < 600;
  _handbookAt = now;
  if (!again) window.open('docs/manual/index.html', '_blank', 'noopener');
}
window.tpOpenHandbook = tpOpenHandbook;

function tpLoadSettings() {
  try { return JSON.parse(localStorage.getItem(TP_SETTINGS_KEY)) || {}; }
  catch (e) { return {}; }
}
function tpSaveSettings(patch) {
  const next = Object.assign({}, tpLoadSettings(), patch);
  try { localStorage.setItem(TP_SETTINGS_KEY, JSON.stringify(next)); } catch (e) {}
  return next;
}

// Re-apply persisted cursor settings on boot, after the always-on
// cursors have been baked once with defaults. Only cursorColor +
// cursorOutline have any real effect today; text speed remains a stub.
function tpApplyCursorSettings() {
  const s = tpLoadSettings();
  const ps = {};
  if (s.cursorColor)               ps.color1  = s.cursorColor;
  if (s.cursorOutline !== undefined) ps.outline = s.cursorOutline;
  if (Object.keys(ps).length) refreshCursorVars(ps);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', tpApplyCursorSettings);
} else {
  tpApplyCursorSettings();
}

const PauseMenu = (() => {
  const PAUSE_ICON_DIR = 'sprites/interface/pause/';
  // CSS mask-image is a CORS fetch, refused on file:// — a double-click
  // launch reads the icons as data: URIs from the portable bundle.
  const pauseIconUrl = f => (window.TP_PORTABLE && window.TP_PORTABLE.images && window.TP_PORTABLE.images[PAUSE_ICON_DIR + f]) || new URL(PAUSE_ICON_DIR + f, document.baseURI).href;
  const SECTIONS = [
    { id: 'resume',   label: 'RESUME',     icon: 'resume.png'   },
    { id: 'settings', label: 'SETTINGS',   icon: 'settings.png' },
    { id: 'save',     label: 'SAVE',       icon: 'save.png'     },
    { id: 'load',     label: 'LOAD',       icon: 'load.png'     },
    { id: 'log',      label: "SHIP'S LOG", icon: 'log.png'      },
    { id: 'help',     label: 'HELP',       icon: 'help.png'     },
    { id: 'handbook', label: 'HANDBOOK',   icon: 'handbook.png' },
    { id: 'quit',     label: 'QUIT',       icon: 'quit.png'     },
  ];

  const CURSOR_SWATCHES = [
    { id: 'gold',  hex: '#c8a85a', label: 'GOLD'  },
    { id: 'cream', hex: '#e8d8a0', label: 'CREAM' },
    { id: 'teal',  hex: '#35c6bf', label: 'TEAL'  },
    { id: 'red',   hex: '#cc3333', label: 'RED'   },
  ];

  let overlay = null;
  let selected = 'resume'; // the section highlighted at left
  let shown = null;        // the section whose panel is up
  let toastTimer = null;
  let hovering = false;    // the mouse is moving the focus: highlight only
  let back = null;         // what had the focus before the terminal opened
  let quieted = [];        // the page behind it, inert while it's up
  let mouseAt = '';        // the mouse's last place: a page that moves under it is not a hover
  let heldKey = null;      // an Enter / Space pressed in the terminal, not yet let go

  function isOpen() { return overlay && !overlay.hidden; }

  // Prefer mounting inside the demo's game container so the overlay
  // sits within the 960×640 stage like other modals (per spec). Falls
  // back to <body> with a fixed-position class if no container exists.
  function findHost() {
    return document.getElementById('game')
        || document.getElementById('scale-root')
        || document.body;
  }
  function ensurePositioned(host) {
    if (host === document.body) return;
    const s = getComputedStyle(host);
    if (s.position === 'static') host.style.position = 'relative';
  }

  function build() {
    overlay = document.createElement('div');
    overlay.id = 'pause-overlay';
    overlay.className = 'pause-overlay';
    overlay.hidden = true;
    overlay.tabIndex = -1; // holds the focus until Tab or an arrow picks an item
    overlay.innerHTML =
      '<div class="pause-shell">' +
        '<div class="pause-bezel">' +
          '<div class="pause-screen">' +
            '<div class="pause-topbar">' +
              '<span class="pause-led"></span>' +
              '<span class="pause-title">BRIDGE TERMINAL · PAUSED</span>' +
              '<button type="button" class="pause-close-hint" aria-label="Close (Esc)">ESC ✕</button>' +
            '</div>' +
            '<div class="pause-body">' +
              '<nav class="pause-sidebar" role="menu"></nav>' +
              '<main class="pause-content"></main>' +
            '</div>' +
            '<div class="pause-toast" hidden></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    const host = findHost();
    if (host === document.body) overlay.classList.add('pause-overlay-fixed');
    ensurePositioned(host);
    host.appendChild(overlay);

    overlay.querySelector('.pause-close-hint').addEventListener('click', close);

    const sidebar = overlay.querySelector('.pause-sidebar');
    SECTIONS.forEach(sec => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pause-item';
      b.dataset.section = sec.id;
      b.setAttribute('role', 'menuitem');
      b.innerHTML =
        '<span class="pause-arrow">▶</span>' +
        (sec.icon ? '<span class="pause-item-icon" style="--icon:url(\'' + pauseIconUrl(sec.icon) + '\')"></span>' : '') +
        '<span>' + sec.label + '</span>';
      b.addEventListener('focus', () => select(sec.id, !hovering && shown !== sec.id));
      b.addEventListener('click', () => activate(sec.id));
      sidebar.appendChild(b);
    });
    overlay.addEventListener('click', e => {
      // Outer dim click could close, but the spec says full takeover —
      // require ESC or RESUME. Swallow stray clicks on the dim layer.
      if (e.target === overlay) e.stopPropagation();
    });
    // A control of the panel has the focus: its own section is the one lit.
    overlay.querySelector('.pause-content').addEventListener('focusin', () => select(shown, false));
    // The terminal's keys stay in it (ESC goes on to onKey, below).
    overlay.addEventListener('keydown', e => { if (e.key !== 'Escape') { e.stopPropagation(); menuKey(e); } });
  }

  // No voyage under way (the title, the setup wizard): SAVE, SHIP'S LOG and
  // QUIT have nothing to act on, so they're not offered.
  function noVoyage() {
    if (!document.getElementById('screen-title')) return false; // standalone demos keep every section
    const on = id => { const el = document.getElementById(id); return !!(el && el.classList.contains('active')); };
    return on('screen-title') || on('screen-setup') || typeof STATE === 'undefined' || !STATE.trail || !(STATE.nodes && STATE.nodes.length);
  }
  const NO_VOYAGE_HIDDEN = new Set(['save', 'log', 'quit']);
  function visibleSections() { return noVoyage() ? SECTIONS.filter(sec => !NO_VOYAGE_HIDDEN.has(sec.id)) : SECTIONS; }
  function open() {
    if (!overlay) build();
    const fresh = overlay.hidden, hide = noVoyage();
    overlay.querySelectorAll('.pause-item').forEach(b => { b.hidden = hide && NO_VOYAGE_HIDDEN.has(b.dataset.section); });
    overlay.hidden = false;
    document.body.classList.add('pause-open');
    selected = 'resume';
    select('resume', true);
    PauseBus.pause();
    if (!fresh) return;
    // The keyboard belongs to the terminal now: nothing behind it can be
    // tabbed to or pressed until it closes.
    back = document.activeElement;
    for (const el of overlay.parentNode.children) if (el !== overlay && !el.inert) { el.inert = true; quieted.push(el); }
    overlay.focus({ preventScroll: true });
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.classList.remove('pause-open');
    PauseBus.resume();
    quieted.forEach(el => { el.inert = false; });
    quieted = [];
    if (back && back !== document.body && back.isConnected && back.getClientRects().length) back.focus({ preventScroll: true });
    back = null;
  }

  function select(id, render) {
    selected = id;
    overlay.querySelectorAll('.pause-item').forEach(b => {
      b.classList.toggle('selected', b.dataset.section === id);
    });
    if (render !== false) renderSection(id);
  }

  // The mouse lights an item without opening its panel. If a control in the
  // terminal has the focus, the focus comes along, so the two never differ.
  // Only a real move counts: with the mouse at rest the keys have the say.
  function onMouse(e) {
    const at = e.screenX + ',' + e.screenY;
    if (at === mouseAt) return;
    mouseAt = at;
    const b = isOpen() && e.target.closest && e.target.closest('.pause-item');
    if (!b || b.dataset.section === selected) return;
    select(b.dataset.section, false);
    if (!focused()) return;
    hovering = true;
    b.focus({ preventScroll: true });
    hovering = false;
  }

  // The item or control in the terminal that has the focus, if any.
  function focused() {
    const el = document.activeElement;
    return el !== overlay && overlay.contains(el) ? el : null;
  }
  const itemOf = id => overlay.querySelector('.pause-item[data-section="' + id + '"]');
  const panelControls = () => [...overlay.querySelectorAll('.pause-content button:not(:disabled)')];

  // Ask in the game's dialog, then hand the focus back where it was.
  async function ask(opts) {
    const from = focused();
    overlay.inert = true;
    const yes = await tpConfirm(Object.assign({ danger: true, enterPresses: true }, opts));
    overlay.inert = false;
    (from && from.isConnected ? from : overlay).focus({ preventScroll: true });
    return yes;
  }

  function activate(id) {
    select(id, true);
    if (id === 'resume') close();
    else if (id === 'handbook') tpOpenHandbook(); // the terminal stays up: the game is still paused on return
  }

  function toast(msg) {
    const el = overlay.querySelector('.pause-toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 1600);
  }

  function renderSection(id) {
    const c = overlay.querySelector('.pause-content');
    shown = id;
    c.innerHTML = '';
    if (id === 'resume')   c.appendChild(panelWelcome());
    else if (id === 'settings') c.appendChild(panelSettings());
    else if (id === 'save')     c.appendChild(panelSaveLoad('save'));
    else if (id === 'load')     c.appendChild(panelSaveLoad('load'));
    else if (id === 'log')      c.appendChild(panelLog());
    else if (id === 'help')     c.appendChild(panelHelp());
    else if (id === 'handbook') c.appendChild(panelHandbook());
    else if (id === 'quit')     c.appendChild(panelQuit());
  }

  // --- panels ---

  function panelWelcome() {
    const w = document.createElement('div');
    w.className = 'pause-panel';
    w.innerHTML =
      '<h2 class="pause-h">WELCOME, CAPTAIN.</h2>' +
      '<pre class="pause-pre">' + welcomeStatus() +
        'Select an option from the panel at left.\n' +
        'Press ESC or RESUME to return to your post.' +
      '</pre>';
    return w;
  }
  // Live readout of the run (the engine's STATE); demo pages without a
  // run show the generic header only.
  function welcomeStatus() {
    const S = (typeof STATE !== 'undefined' && STATE && STATE.resources) ? STATE : null;
    if (!S || !S.crop) return '[ SYSTEMS NOMINAL ]\n\n';
    const lost = S.flags && S.flags.has && S.flags.has('crew_lost');
    const n = (S.crew || []).length;
    const cg = S.cropGrowth;
    const crop = !cg ? 'no readout' : cg.health <= 0 ? 'lost' : 'health ' + Math.round(cg.health) + '%' + (cg.pest ? ', pests' : '');
    const nLog = (S.shipLog || []).length;
    return '[ SHIP STATUS ]\n' +
      // a rider with no crew place (index.html passengerNames, ruling 126) means not alone
      '> CREW         · ' + (n ? n + ' aboard' : (typeof passengerNames === 'function' && passengerNames().length) ? 'no crew, passengers aboard' : 'captain alone') + (lost ? ', losses logged' : ', all hands accounted for') + '\n' +
      '> CROP         · ' + escapeHTML(String(S.crop).replace(/_/g, ' ')) + ', ' + crop + '\n' +
      '> TRAIL        · day ' + Math.round(S.daysElapsed || 0) + (S.baseDays ? ' of ~' + S.baseDays : '') + '\n' +
      '> SHIP\'S LOG   · ' + nLog + (nLog === 1 ? ' entry' : ' entries') + '\n\n';
  }

  function panelSettings() {
    const s = tpLoadSettings();
    const w = document.createElement('div');
    w.className = 'pause-panel';
    w.innerHTML =
      '<h2 class="pause-h">SETTINGS</h2>' +
      '<div class="pause-form">' +
        '<div class="pause-row">' +
          '<label>CURSOR COLOR</label>' +
          '<div class="pause-swatches" data-field="cursorColor">' +
            CURSOR_SWATCHES.map(sw =>
              '<button type="button" class="pause-swatch' + ((s.cursorColor||'#c8a85a').toLowerCase() === sw.hex.toLowerCase() ? ' on' : '') +
              '" data-hex="' + sw.hex + '" title="' + sw.label + '" style="--sw:' + sw.hex + '"></button>'
            ).join('') +
          '</div>' +
        '</div>' +
        '<div class="pause-row">' +
          '<label>CURSOR OUTLINE</label>' +
          '<button type="button" class="pause-toggle" data-field="cursorOutline" data-on="' + (s.cursorOutline === false ? '0' : '1') + '">' +
            (s.cursorOutline === false ? 'OFF' : 'ON') +
          '</button>' +
        '</div>' +
        '<div class="pause-row">' +
          '<label>SHOW TIPS</label>' +
          '<button type="button" class="pause-toggle" data-field="showTips" data-on="' + (s.showTips === false ? '0' : '1') + '">' +
            (s.showTips === false ? 'OFF' : 'ON') +
          '</button>' +
        '</div>' +
        '<div class="pause-row">' +
          '<label>TEXT SPEED</label>' +
          '<div class="pause-radios" data-field="textSpeed">' +
            ['slow','normal','fast'].map(v =>
              '<button type="button" class="pause-radio' + ((s.textSpeed||'normal') === v ? ' on' : '') + '" data-val="' + v + '">' + v.toUpperCase() + '</button>'
            ).join('') +
          '</div>' +
        '</div>' +
      '</div>';

    // Cursor swatches — REAL
    w.querySelectorAll('.pause-swatch').forEach(b => {
      b.addEventListener('click', () => {
        const hex = b.dataset.hex;
        const next = tpSaveSettings({ cursorColor: hex });
        refreshCursorVars({
          color1: hex,
          outline: next.cursorOutline !== false,
        });
        w.querySelectorAll('.pause-swatch').forEach(o => o.classList.toggle('on', o === b));
      });
    });

    // Cursor outline — REAL
    const tog = w.querySelector('.pause-toggle[data-field="cursorOutline"]');
    tog.addEventListener('click', () => {
      const cur = tog.dataset.on === '1';
      const nv = !cur;
      tog.dataset.on = nv ? '1' : '0';
      tog.textContent = nv ? 'ON' : 'OFF';
      const next = tpSaveSettings({ cursorOutline: nv });
      refreshCursorVars({
        color1: next.cursorColor || undefined,
        outline: nv,
      });
    });

    // Show tips (ruling 87): the AI's first-run tips, on by default.
    const tipsTog = w.querySelector('.pause-toggle[data-field="showTips"]');
    if (tipsTog) tipsTog.addEventListener('click', () => {
      const nv = tipsTog.dataset.on !== '1';
      tipsTog.dataset.on = nv ? '1' : '0';
      tipsTog.textContent = nv ? 'ON' : 'OFF';
      tpSaveSettings({ showTips: nv });
    });

    // Text speed: read by index.html textSpeedMult (typewriter speed).
    w.querySelectorAll('.pause-radios').forEach(group => {
      group.addEventListener('click', e => {
        const b = e.target.closest('.pause-radio'); if (!b) return;
        group.querySelectorAll('.pause-radio').forEach(o => o.classList.toggle('on', o === b));
        tpSaveSettings({ [group.dataset.field]: b.dataset.val });
      });
    });

    return w;
  }

  function panelSaveLoad(mode) {
    const w = document.createElement('div');
    w.className = 'pause-panel';
    const inEngine = typeof window.saveRun === 'function' && typeof window.loadRun === 'function';
    const slots = [1,2,3].map(n => {
      let blob = null;
      try { blob = JSON.parse(localStorage.getItem(TP_SAVE_PREFIX + n)); } catch (e) {}
      return { n, blob };
    });
    w.innerHTML =
      '<h2 class="pause-h">' + (mode === 'save' ? 'SAVE GAME' : 'LOAD GAME') + '</h2>' +
      '<p class="pause-sub">' + (inEngine
        ? 'LOCAL SLOTS · SAVES BETWEEN ENCOUNTERS · LOADS RETURN TO CRUISE'
        : 'SLOTS WRITE TO LOCAL STORAGE · CONTENTS COSMETIC IN THIS DEMO') + '</p>' +
      '<div class="pause-slots">' +
        slots.map(s => {
          const empty = !s.blob;
          // Local time (it read UTC), and the ship's name so slots tell apart.
          const d = new Date(s.blob ? (s.blob.ts || 0) : 0), p2 = x => String(x).padStart(2, '0');
          const ts = empty ? '' : d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
          const label = empty ? 'EMPTY' : (inEngine && s.blob.v === 1
            ? (s.blob.shipName ? String(s.blob.shipName).toUpperCase() + ' · ' : '') + String(s.blob.trail || 'RUN').toUpperCase() + ' · DAY ' + Math.floor(s.blob.daysElapsed || 0)
            : (s.blob.label || 'SAVE'));
          return (
            '<div class="pause-slot' + (empty ? ' empty' : '') + '" data-slot="' + s.n + '">' +
              '<span class="pause-slot-n">SLOT ' + s.n + '</span>' +
              '<span class="pause-slot-meta">' + escapeHTML(label) + (empty ? '' : ' · ' + ts) + '</span>' + // the ship's name is the player's own text
              (mode === 'save'
                ? '<button type="button" class="pause-btn" data-act="save">SAVE</button>'
                : '<button type="button" class="pause-btn"' + (empty ? ' disabled' : '') + ' data-act="load">LOAD</button>') +
            '</div>'
          );
        }).join('') +
      '</div>';

    w.querySelectorAll('.pause-slot').forEach(row => {
      const n = parseInt(row.dataset.slot, 10);
      const btn = row.querySelector('.pause-btn');
      btn.addEventListener('click', async () => {
        const filled = !!slots[n - 1].blob;
        if (btn.dataset.act === 'save') {
          if (inEngine && filled && !(await ask({ title: 'OVERWRITE SLOT ' + n + '?', message: 'The voyage saved there will be replaced.', yes: 'OVERWRITE' }))) return;
          if (inEngine) {
            if (!window.saveRun(TP_SAVE_PREFIX + n)) {
              toast((typeof window.saveBlockedReason === 'function' && window.saveBlockedReason()) || 'SAVE UNAVAILABLE — RETURN TO CRUISE');
              return;
            }
          } else {
            const blob = { ts: Date.now(), label: 'TEST · DAY 0' };
            try { localStorage.setItem(TP_SAVE_PREFIX + n, JSON.stringify(blob)); } catch (e) {}
          }
          toast('SAVED TO SLOT ' + n);
          const had = focused() === btn;
          renderSection('save');
          if (had) overlay.querySelector('.pause-slot[data-slot="' + n + '"] .pause-btn').focus({ preventScroll: true });
        } else {
          if (btn.disabled) return;
          if (inEngine) {
            // A voyage under way is replaced by the slot (its autosave too).
            const live = typeof STATE !== 'undefined' && STATE.trail && STATE.nodes && STATE.nodes.length && !STATE.ended;
            if (live && !(await ask({ title: 'LOAD SLOT ' + n + '?', message: 'The voyage you are flying now will be replaced. Anything since its last save is lost.', yes: 'LOAD' }))) return;
            if (window.loadRun(TP_SAVE_PREFIX + n)) close();
            else toast('LOAD FAILED — SLOT IS NOT A RUN SAVE');
          } else {
            toast('LOADED SLOT ' + n + ' (cosmetic — no state restored)');
          }
        }
      });
    });
    return w;
  }

  // Pause SHIP'S LOG sub-panel — the demo's blurb + OPEN button, no
  // preview (the journal is the place to read entries, in the AI's
  // voice). In the engine (window.openShipsLog exists) it opens the
  // engine-backed journal overlay; on standalone demo pages it falls
  // back to launching demo-shipslog.html.
  function panelLog() {
    const w = document.createElement('div');
    w.className = 'pause-panel';
    const inEngine = typeof window.openShipsLog === 'function';
    w.innerHTML =
      '<h2 class="pause-h">SHIP\'S LOG</h2>' +
      '<p class="pause-log-blurb">Live log accumulating since launch — your decisions, discoveries, and quiet days, recorded in your AI\'s voice.</p>' +
      '<div class="pause-log-actions">' +
        '<button type="button" class="pause-btn" data-act="open-log">OPEN SHIP\'S LOG' + (inEngine ? '' : ' ↗') + '</button>' +
      '</div>';
    w.querySelector('[data-act="open-log"]').addEventListener('click', () => {
      if (inEngine) {
        back = null; // the log comes up next, not what was behind the terminal
        PauseMenu.close && PauseMenu.close();
        window.openShipsLog();
      } else {
        window.open('demo-shipslog.html', '_blank', 'noopener');
      }
    });
    return w;
  }

  function panelHelp() {
    const w = document.createElement('div');
    w.className = 'pause-panel';
    w.innerHTML =
      '<h2 class="pause-h">HELP</h2>' +
      '<div class="pause-help-cols">' +
        '<div class="pause-help-col">' +
          '<h3 class="pause-h3">MOUSE</h3>' +
          '<dl class="pause-dl">' +
            '<dt>LEFT CLICK</dt><dd>Interact · select</dd>' +
            '<dt>HOVER</dt><dd>Preview without committing</dd>' +
            '<dt>DRAG</dt><dd>Slider commit · scroll thumb</dd>' +
          '</dl>' +
        '</div>' +
        '<div class="pause-help-col">' +
          '<h3 class="pause-h3">KEYBOARD</h3>' +
          '<dl class="pause-dl">' +
            '<dt>ESC</dt><dd>Open this terminal · close modal</dd>' +
            '<dt>1 – 9</dt><dd>Pick a choice in an encounter, or a Stop-menu verb</dd>' +
            '<dt>TAB · ENTER</dt><dd>Move between buttons · press one</dd>' +
            '<dt>↑ ↓ · ENTER</dt><dd>Navigate this terminal · confirm</dd>' +
          '</dl>' +
        '</div>' +
      '</div>' +
      '<p class="pause-blurb">' +
        'TRANS-PLANT — a deep-space crossing with a crew, a cargo hold, and a crop. ' +
        'The crop is the mission. Get it home alive. ' +
        'Choose your trail, ration carefully, and listen to the AI when it sounds nervous.' +
      '</p>';
    return w;
  }

  function panelHandbook() {
    const w = document.createElement('div');
    w.className = 'pause-panel';
    w.innerHTML =
      '<h2 class="pause-h">CAPTAIN\'S HANDBOOK</h2>' +
      '<p class="pause-log-blurb">The Captain\'s Handbook opens in a new tab. The game stays paused here until you resume it.</p>' +
      '<div class="pause-log-actions">' +
        '<button type="button" class="pause-btn" data-act="open-handbook">OPEN HANDBOOK ↗</button>' +
      '</div>' +
      '<p class="pause-blurb">No new tab? Your browser may have blocked it. Allow pop-ups for this page, then try again.</p>';
    w.querySelector('[data-act="open-handbook"]').addEventListener('click', tpOpenHandbook);
    return w;
  }

  function panelQuit() {
    const w = document.createElement('div');
    w.className = 'pause-panel pause-quit';
    w.innerHTML =
      '<h2 class="pause-h danger">QUIT TO TITLE</h2>' +
      '<p class="pause-quit-prompt">RETURN TO TITLE? UNSAVED PROGRESS WILL BE LOST.</p>' +
      '<div class="pause-quit-actions">' +
        '<button type="button" class="pause-btn pause-btn-danger" data-act="confirm">CONFIRM</button>' +
        '<button type="button" class="pause-btn" data-act="cancel">CANCEL</button>' +
      '</div>';
    w.querySelector('[data-act="confirm"]').addEventListener('click', () => {
      // The engine (index.html) has its own title screen — a reload lands
      // there with Continue offered from the autosave. demo-title.html only
      // exists beside the standalone demos (the engine used to 404 here).
      if (document.getElementById('screen-title')) window.location.reload();
      else window.location.href = 'demo-title.html';
    });
    w.querySelector('[data-act="cancel"]').addEventListener('click', () => {
      activate('resume');
    });
    return w;
  }

  /* Keys while the terminal is open. There is one current item: whatever has
     the focus is what's lit, and Enter and Space press that and nothing else.
     Tab runs down the list as it reads — an item, the controls of its panel,
     the next item — and Shift+Tab runs back up it; past either end it comes
     round by ESC ✕. The arrows go from item to item. */
  function menuKey(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const at = focused(), list = visibleSections(), i = list.findIndex(s => s.id === selected);
    const go = el => { e.preventDefault(); el.focus({ preventScroll: true }); };
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      go(itemOf(list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length].id));
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (at) return; // the browser presses the button that has the focus
      e.preventDefault();
      if (!e.repeat) activate(selected);
    } else if (e.key === 'Tab') {
      if (!at) return go(itemOf(selected));
      const x = overlay.querySelector('.pause-close-hint');
      if (at.classList.contains('pause-item') && shown !== selected) renderSection(selected); // lit by the mouse, its panel not up yet
      const here = panelControls(), k = here.indexOf(at); // -1 on an item or ESC ✕
      if (!e.shiftKey) {
        const next = list[at === x ? 0 : i + 1];
        go(here[at === x ? -1 : k + 1] || (next ? itemOf(next.id) : x));
      } else if (k >= 0) {
        go(here[k - 1] || itemOf(selected));
      } else {
        const up = list[(at === x ? list.length : i) - 1];
        if (!up) return go(x);
        select(up.id, true);
        go(panelControls().pop() || itemOf(up.id));
      }
    }
  }

  // A held Enter or Space presses once, and never what comes up next (the
  // same key still down when the terminal closes, say).
  function onHeld(e) {
    if (e.type === 'keyup') { if (e.key === heldKey) heldKey = null; return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (!e.repeat) heldKey = isOpen() ? e.key : null;
    else if (isOpen() ? e.key === 'Enter' : e.key === heldKey) { e.preventDefault(); e.stopPropagation(); }
  }

  // Keyboard — global ESC, and the terminal's own keys while it's open.
  function onKey(e) {
    if (e.key === 'Escape') {
      if (isOpen()) { e.preventDefault(); close(); return; }
      if (document.body.classList.contains('modal-open')) return;  // demo modals own ESC
      // Any open overlay owns ESC: one marked [data-esc-close] is closed
      // by it; the rest handle ESC themselves (or ignore it). Pause never
      // stacks on top of another overlay.
      const ov = document.querySelector('.overlay.active');
      if (ov) {
        // Timed games (minigames, mining) are pause-aware: ESC pauses.
        if (ov.hasAttribute('data-esc-pause')) { e.preventDefault(); open(); return; }
        const c = ov.querySelector('[data-esc-close]');
        if (c) { e.preventDefault(); c.click(); }
        return;
      }
      e.preventDefault(); open(); return;
    }
    if (isOpen() && !overlay.inert) menuKey(e); // the focus was nowhere (from inside, overlay's own listener has it)
  }

  let _initialized = false;
  function init() {
    if (_initialized) return;
    _initialized = true;
    document.addEventListener('keydown', onKey);
    document.addEventListener('keydown', onHeld, true);
    document.addEventListener('keyup', onHeld, true);
    document.addEventListener('mousemove', onMouse, { passive: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { open, close, isOpen };
})();

/* ─────────────────────────────────────────────────────────────────
   MarketModal — generic vendor buy/sell/trade overlay
   ─────────────────────────────────────────────────────────────────
   Mounts a modal authored by `.enc-market` markup somewhere in the
   host demo's DOM (#enc-market, its #market-gold-readout,
   #market-buy-list / #market-sell-list and #market-close-btn).
   Host provides:
     - vendor:    { name, greeting, farewell, wares: [...], buyPrices: {id: g}, flavor: { buy/sell/deny/no_buyback: [...] } }
     - getGold/setGold  callbacks
     - getCargo:  () => Array<{ id, name, icon }>
                    Optional per-entry pricing (an instance with its own
                    value, e.g. a trade good rolled at pickup):
                      key        — row identity (default id); entries
                                   with their own key never stack
                      price      — exact station offer (overrides buyPrices)
                      fencePrice — exact fence offer (overrides fencePrices)
                      priceLabel / fenceLabel — shown INSTEAD of the
                                   number when the player can't see it
                                   (e.g. '15–45g'); the sale still pays
                                   price / fencePrice and logs it.
     - addCargo:  (entry) => void
     - canAddCargo: (ware) => bool  (OPTIONAL pre-buy gate, checked
                    before any cost applies — engine cargo capacity.
                    Refusal logs cargoFullMsg (optional string) as deny.)
     - removeCargo: (id, entry) => void   (removes one matching id —
                    the exact entry when the cargo entry carries a key)
     - confirmRemoval: (entry, offer, proceed) => bool  (OPTIONAL: return
                    true to hold a sale/fence for the host's own confirm,
                    which calls proceed() on yes; false lets it through)
     - logEl:     element to receive .market-log-line children (the running log)
     - hostEl:    element that receives .market-mode class (drives reflow)
     - subjectNameEl: optional element to overwrite with vendor.name on mount
     - onClose:   () => void  fires after farewell logged + DOM cleanup
   Cost shapes (per ware):
     { gold: N }                       → BUY
     { item: 'wheat_sample' }          → TRADE (barter)
     { gold: N, item: 'wheat_sample' } → TRADE (mixed)
   The modal does NOT manage open/close keyboard handlers globally —
   pause menu owns Escape. Hosts can wire their own Escape if they want.
   ─────────────────────────────────────────────────────────────── */
const MarketModal = (function() {
  let _state = null;   // active session: { opts, consumedWares: Set, soldCargoIdxs: Set, originalSubjectName: string | null }

  function $$(id) { return document.getElementById(id); }

  function isOpen() { return !!_state; }

  function mount(opts) {
    if (_state) close();   // safety — never double-mount
    _state = {
      opts: Object.assign({}, opts, { rootId: 'enc-market', closeBtn: 'market-close-btn', buyId: 'market-buy-list', sellId: 'market-sell-list', goldId: 'market-gold-readout' }),
      consumedWares:      new Set(),
      soldCargoIdxs:      new Set(),   // fence-mode: index-based deferred removal
      soldCargoById:      new Map(),   // normal-mode: row key (id unless the entry has its own) → count sold this session
      purchasedWareCosts: new Map(),   // id → cost obj, for discounted buyback
      originalSubjectName: null
    };
    // Subject name is left as-is — the NPC's generated name remains.
    // The vendor's display name lives in the modal header / log, not
    // in the encounter's subject slot.
    // Host reflow — apply .market-mode so the demo can hide its
    // scenario UI and reshape the dialog strip into a log column.
    if (opts.hostEl) opts.hostEl.classList.add('market-mode');
    // Mount the modal element.
    const root = $$('enc-market');
    if (root) root.classList.remove('hidden');
    // Initial log: greeting, then fence notice if vendor uses wantedTags
    // and the player is carrying something they'd want.
    if (opts.logEl) {
      opts.logEl.innerHTML = '';
      opts.logEl.classList.remove('hidden');
      if (opts.vendor && opts.vendor.greeting) {
        appendLog(opts.vendor.greeting, 'flavor');
      }
      if (opts.vendor && opts.vendor.wantedTags && opts.getCargo) {
        const cargo = opts.getCargo();
        const hasFenceable = cargo.some(item =>
          item.tags && item.tags.some(t => opts.vendor.wantedTags.includes(t))
        );
        if (hasFenceable) {
          const notice = (opts.vendor.flavor && opts.vendor.flavor.fence)
            ? opts.vendor.flavor.fence[0]
            : '*eyes your cargo*';
          appendLog(notice, 'flavor');
        }
      }
    }
    // Bind close button.
    const btn = $$('market-close-btn');
    if (btn) {
      btn._marketBound && btn.removeEventListener('click', btn._marketBound);
      btn._marketBound = () => close();
      btn.addEventListener('click', btn._marketBound);
    }
    refreshGoldReadout();
    renderLists();
  }

  function close() {
    if (!_state) return;
    const opts = _state.opts;
    if (opts.vendor && opts.vendor.farewell && opts.logEl) {
      appendLog(opts.vendor.farewell, 'flavor');
    }
    // Compact host cargo — two deferred-removal paths:
    // fence mode uses index-based soldCargoIdxs (specific tagged items);
    // normal sell uses soldCargoById (id → count, one removeCargo call per unit).
    if (opts.getCargo && opts.removeCargo) {
      if (_state.soldCargoIdxs.size) {
        const cargo = opts.getCargo();
        Array.from(_state.soldCargoIdxs)
          .map(i => cargo[i] && cargo[i].id)
          .filter(Boolean)
          .forEach(id => opts.removeCargo(id));
      }
      const byKey = new Map(opts.getCargo().map(c => [c.key || c.id, c]));
      _state.soldCargoById.forEach((count, key) => {
        const entry = byKey.get(key);
        for (let i = 0; i < count; i++) opts.removeCargo(entry ? entry.id : key, entry);
      });
    }
    // Hide the modal element.
    const root = $$(opts.rootId);
    if (root) root.classList.add('hidden');
    if (opts.hostEl) opts.hostEl.classList.remove('market-mode');
    // Restore subject name.
    if (opts.subjectNameEl && _state.originalSubjectName !== null) {
      opts.subjectNameEl.textContent = _state.originalSubjectName;
    }
    const onClose = opts.onClose;
    _state = null;
    if (typeof onClose === 'function') onClose();
  }

  function appendLog(text, kind) {
    if (!_state || !_state.opts.logEl) return;
    const line = document.createElement('div');
    line.className = 'market-log-line ' + (kind || '');
    line.textContent = text;
    _state.opts.logEl.appendChild(line);
    _state.opts.logEl.scrollTop = _state.opts.logEl.scrollHeight;
  }

  function refreshGoldReadout() {
    if (!_state) return;
    const el = $$(_state.opts.goldId);
    if (!el || !_state.opts.getGold) return;
    el.textContent = _state.opts.getGold() + ' gold';
  }

  function flashGold(delta) {
    const el = $$(_state.opts.goldId);
    if (!el) return;
    el.classList.remove('delta-flash', 'pos', 'neg');
    void el.offsetWidth;
    el.classList.add('delta-flash', delta > 0 ? 'pos' : 'neg');
  }

  function pickFlavor(kind) {
    const v = _state.opts.vendor;
    const pool = v && v.flavor && v.flavor[kind];
    return (pool && pool.length) ? pool[Math.floor(Math.random() * pool.length)] : '';
  }

  function formatCost(cost) {
    if (!cost) return '';
    const parts = [];
    if (cost.gold) parts.push(cost.gold + 'g');
    if (cost.item) parts.push(prettyItemName(cost.item));
    return parts.join(' + ');
  }
  function formatNegativeCost(cost) {
    const parts = [];
    if (cost.gold) parts.push('-' + cost.gold + 'g');
    if (cost.item) parts.push('-1 ' + prettyItemName(cost.item));
    return parts.join(', ');
  }
  function prettyItemName(id) {
    if (!_state) return id;
    const cargo = _state.opts.getCargo && _state.opts.getCargo();
    const found = cargo && cargo.find(c => c.id === id);
    if (found) return found.name.toLowerCase();
    // Look up in vendor wares too.
    const v = _state.opts.vendor;
    if (v && v.wares) {
      const w = v.wares.find(x => x.id === id);
      if (w) return w.name.toLowerCase();
    }
    return id.replace(/_/g, ' ');
  }

  function playerHasItem(id) {
    if (!_state || !_state.opts.getCargo) return false;
    const cargo = _state.opts.getCargo();
    // Skip indexes already sold this session.
    return cargo.some((c, i) => c.id === id && !_state.soldCargoIdxs.has(i));
  }
  function canAffordCost(cost) {
    if (!cost) return true;
    if (cost.gold && _state.opts.getGold() < cost.gold) return false;
    if (cost.item && !playerHasItem(cost.item)) return false;
    return true;
  }
  function applyCost(cost) {
    if (cost.gold) _state.opts.setGold(_state.opts.getGold() - cost.gold);
    if (cost.item && _state.opts.removeCargo) _state.opts.removeCargo(cost.item);
  }

  function renderLists() {
    renderBuy();
    renderSell();
    refreshGoldReadout();
  }

  function makeIcon(icon) {
    const el = document.createElement('div');
    el.className = 'market-row-icon';
    if (icon && /\.(png|jpg)$/i.test(icon)) {
      el.style.backgroundImage = "url('" + icon + "')";
    } else {
      el.textContent = icon || '📦';
    }
    return el;
  }
  function makeName(name) {
    const el = document.createElement('div');
    el.className = 'market-row-name';
    el.textContent = name;
    return el;
  }

  function renderBuy() {
    const list = $$(_state.opts.buyId);
    if (!list) return;
    list.innerHTML = '';
    const wares = (_state.opts.vendor && _state.opts.vendor.wares) || [];
    wares.forEach((ware, idx) => {
      const consumed = _state.consumedWares.has(idx);
      const afford   = canAffordCost(ware.cost);
      // A buy the hold can't take is locked up-front with the reason
      // (owner ruling 2026-10-11: previews stay honest — materials are cargo now).
      const fits     = consumed || !_state.opts.canAddCargo || _state.opts.canAddCargo(ware);
      const row = document.createElement('div');
      row.className = 'market-row' + (consumed ? ' consumed' : '') + (!consumed && (!afford || !fits) ? ' locked' : '') + (!fits ? ' no-room' : '');
      if (ware.desc) { row.dataset.tipTitle = String(ware.name || '').toUpperCase(); row.dataset.tipDescription = ware.desc; } // .ui-tip (was a 3rd, CSS ::before style)
      if (!fits) { row.dataset.tipTitle = String(ware.name || '').toUpperCase(); row.dataset.tipDescription = _state.opts.cargoFullMsg || 'No room for that.'; row.dataset.tipTone = 'danger'; }
      row.appendChild(makeIcon(ware.icon));
      row.appendChild(makeName(ware.name));
      const costEl = document.createElement('div');
      costEl.className = 'market-row-cost';
      if (consumed) {
        costEl.classList.add('locked');
        costEl.textContent = 'sold';
      } else {
        costEl.textContent = formatCost(ware.cost);
        if (ware.cost.item && ware.cost.gold) costEl.classList.add('mixed');
        else if (ware.cost.item)               costEl.classList.add('barter');
        if (!afford || !fits) costEl.classList.add('locked');
      }
      row.appendChild(costEl);
      const btn = document.createElement('button');
      btn.className = 'market-row-btn';
      btn.textContent = consumed ? (ware.cost.item ? 'TRADE' : 'BUY') : !fits ? 'NO ROOM' : (ware.cost.item ? 'TRADE' : 'BUY');
      btn.disabled = consumed || !afford || !fits;
      btn.addEventListener('click', () => buyWare(idx));
      row.appendChild(btn);
      list.appendChild(row);
    });
  }
  function renderSell() {
    const list = $$(_state.opts.sellId);
    if (!list) return;
    list.innerHTML = '';
    const vendor  = _state.opts.vendor;
    const isFence = !!(vendor && vendor.wantedTags);
    const side    = list.closest('.market-side');
    const titleEl = side && side.querySelector('.market-side-title');
    if (side) side.classList.toggle('fence-mode', isFence);

    const cargo = (_state.opts.getCargo && _state.opts.getCargo()) || [];

    if (isFence) {
      // Fence mode: only show items the vendor wants (tagged cargo).
      if (titleEl) titleEl.textContent = 'FENCE ITEM';
      const fencePrices  = vendor.fencePrices  || {};  // per-id fixed offers; entry.fencePrice wins
      const wantedTags   = vendor.wantedTags;
      const defaultValue = vendor.defaultFenceValue || 10;
      let hasAny = false;
      cargo.forEach((entry, idx) => {
        if (_state.soldCargoIdxs.has(idx)) return;
        if (!entry.tags || !entry.tags.some(t => wantedTags.includes(t))) return;
        hasAny = true;
        const offer = entry.fencePrice != null ? entry.fencePrice
          : fencePrices[entry.id] != null ? fencePrices[entry.id] : defaultValue;
        const row = document.createElement('div');
        row.className = 'market-row';
        if (entry.desc) { row.dataset.tipTitle = String(entry.name || '').toUpperCase(); row.dataset.tipDescription = entry.desc; }
        row.appendChild(makeIcon(entry.icon));
        row.appendChild(makeName(entry.name));
        const costEl = document.createElement('div');
        costEl.className = 'market-row-cost';
        costEl.textContent = '+' + (entry.fenceLabel || (offer + 'g'));
        if (entry.fenceLabel) costEl.classList.add('unknown');
        row.appendChild(costEl);
        const btn = document.createElement('button');
        btn.className = 'market-row-btn';
        btn.textContent = 'FENCE';
        btn.addEventListener('click', () => fenceItem(idx, offer));
        row.appendChild(btn);
        list.appendChild(row);
      });
      if (side) side.classList.toggle('hidden', !hasAny);
    } else {
      // Normal sell: group cargo by id (stacked display), one row per
      // unique item. SELL removes one unit at a time. Buyback price
      // applies when the player bought from this vendor but the vendor
      // has no standing buyPrices entry — floor(gold_cost × 0.6).
      if (titleEl) titleEl.textContent = 'YOUR CARGO';
      if (side) side.classList.remove('hidden');
      const buyPrices = (vendor && vendor.buyPrices) || {};

      // Count how many of each row key remain in cargo (total minus
      // sold). The key is the id, unless an entry is its own instance.
      const groups = new Map(); // key → { entry, total }
      cargo.forEach(entry => {
        const key = entry.key || entry.id;
        if (!groups.has(key)) groups.set(key, { entry, total: 0 });
        groups.get(key).total++;
      });

      groups.forEach(({ entry, total }, key) => {
        const id        = entry.id;
        const sold      = _state.soldCargoById.get(key) || 0;
        const available = total - sold;
        if (available <= 0) return;

        const regularOffer  = entry.price != null ? entry.price : buyPrices[id];
        const purchasedCost = _state.purchasedWareCosts.get(id);
        const buybackOffer  = (purchasedCost && purchasedCost.gold)
          ? Math.max(1, Math.floor(purchasedCost.gold * 0.6))
          : null;
        const offer     = regularOffer || buybackOffer;
        const isBuyback = !regularOffer && !!buybackOffer;

        const row = document.createElement('div');
        row.className = 'market-row' + (offer ? '' : ' locked');
        if (entry.desc) { row.dataset.tipTitle = String(entry.name || '').toUpperCase(); row.dataset.tipDescription = entry.desc; }
        row.appendChild(makeIcon(entry.icon));

        // Name cell with optional stack-count badge.
        const nameWrap = document.createElement('div');
        nameWrap.className = 'market-row-name';
        nameWrap.textContent = entry.name;
        if (available > 1) {
          const badge = document.createElement('span');
          badge.className = 'market-row-count';
          badge.textContent = ' ×' + available;
          nameWrap.appendChild(badge);
        }
        row.appendChild(nameWrap);

        const costEl = document.createElement('div');
        costEl.className = 'market-row-cost';
        if (offer && entry.priceLabel) {
          costEl.textContent = '+' + entry.priceLabel;   // the sale pays the real figure
          costEl.classList.add('unknown');
        } else if (offer) {
          costEl.textContent = '+' + offer + 'g' + (isBuyback ? ' ↩' : '');
        } else {
          costEl.textContent = 'no offer';
          costEl.classList.add('locked');
        }
        row.appendChild(costEl);

        const btn = document.createElement('button');
        btn.className = 'market-row-btn';
        btn.textContent = 'SELL';
        btn.disabled = !offer;
        btn.addEventListener('click', () => sellCargoStacked(key, offer, entry.name));
        row.appendChild(btn);
        list.appendChild(row);
      });
    }
  }

  function fenceItem(idx, offer, confirmed) {
    if (!_state) return;
    const cargo = _state.opts.getCargo();
    const entry = cargo && cargo[idx];
    if (!entry || _state.soldCargoIdxs.has(idx)) return;
    if (refuseRemoval(entry.id) || askFirst(entry, offer, confirmed, () => fenceItem(idx, offer, true)) || sellGuarded()) return;
    _state.opts.setGold(_state.opts.getGold() + offer);
    if (_state.opts.removeCargo) _state.opts.removeCargo(entry.id, entry);
    else _state.soldCargoIdxs.add(idx);
    appendLog('Fenced ' + entry.name + ' · +' + offer + 'g', 'system pos');
    const flavor = pickFlavor('fence');
    if (flavor) appendLog(flavor, 'flavor');
    flashGold(offer);
    renderLists();
  }

  function buyWare(idx) {
    if (!_state) return;
    const ware = _state.opts.vendor.wares[idx];
    if (!ware || _state.consumedWares.has(idx)) return;
    if (!canAffordCost(ware.cost)) {
      const deny = pickFlavor('deny');
      if (deny) appendLog(deny, 'deny');
      return;
    }
    // Optional host hook (engine cargo capacity): gate the buy BEFORE
    // any cost applies — a refused buy must leave gold/cargo untouched
    // and the ware unconsumed. Hosts without the hook are unaffected.
    if (_state.opts.canAddCargo && !_state.opts.canAddCargo(ware)) {
      appendLog(_state.opts.cargoFullMsg || 'No room for that.', 'deny');
      return;
    }
    applyCost(ware.cost);
    _state.opts.addCargo({ id: ware.id, name: ware.name, icon: ware.icon });
    if (!ware.stackable) _state.consumedWares.add(idx);
    _state.purchasedWareCosts.set(ware.id, ware.cost);
    appendLog('Bought ' + ware.name + ' · ' + formatNegativeCost(ware.cost), 'system neg');
    const flavor = pickFlavor('buy');
    if (flavor) appendLog(flavor, 'flavor');
    if (ware.cost.gold) flashGold(-ware.cost.gold);
    renderLists();
  }
  // A sale re-renders the list and a ×1 row vanishes — the next row
  // slides under the cursor. Swallow the second click of a double-click.
  function sellGuarded() {
    const now = performance.now();
    if (_state.sellLockUntil && now < _state.sellLockUntil) return true;
    _state.sellLockUntil = now + 350;
    return false;
  }
  // Hosts with removeCargo drop a sold unit at once (the hold frees up
  // for the next buy); without it, removal is deferred to close().
  function refuseRemoval(id) {
    if (!_state.opts.canRemoveCargo || _state.opts.canRemoveCargo(id)) return false;
    appendLog(_state.opts.cargoLockedMsg || "Can't part with that right now.", 'deny');
    return true;
  }
  // The host's confirm (cargo it wants a second yes for) holds the sale;
  // its yes comes back through proceed with confirmed set.
  function askFirst(entry, offer, confirmed, proceed) {
    return !confirmed && !!_state.opts.confirmRemoval && !!_state.opts.confirmRemoval(entry, offer, proceed);
  }
  function sellCargoStacked(key, offer, name, confirmed) {
    if (!_state || !offer) return;
    const cargo  = _state.opts.getCargo();
    const sold   = _state.soldCargoById.get(key) || 0;
    const mine   = cargo.filter(e => (e.key || e.id) === key);
    const available = mine.length - sold;
    if (available <= 0) return;
    const entry = mine[0];
    const id    = entry.id;
    if (refuseRemoval(id) || askFirst(entry, offer, confirmed, () => sellCargoStacked(key, offer, name, true)) || sellGuarded()) return;
    if (_state.opts.removeCargo) _state.opts.removeCargo(id, entry);
    else _state.soldCargoById.set(key, sold + 1);
    _state.opts.setGold(_state.opts.getGold() + offer);
    // Buyback: item was purchased from this vendor, vendor has no standing
    // buy-price for it. Restore the ware slot so it re-appears as available.
    const buyPrices = (_state.opts.vendor && _state.opts.vendor.buyPrices) || {};
    const isBuyback = entry.price == null && !buyPrices[id] && _state.purchasedWareCosts.has(id);
    if (isBuyback) {
      const wares = (_state.opts.vendor && _state.opts.vendor.wares) || [];
      const wareIdx = wares.findIndex(w => w.id === id);
      if (wareIdx >= 0) _state.consumedWares.delete(wareIdx);
    }
    appendLog('Sold ' + name + ' · +' + offer + 'g', 'system pos');
    const flavor = pickFlavor('sell');
    if (flavor) appendLog(flavor, 'flavor');
    flashGold(offer);
    renderLists();
  }

  return { mount, close, isOpen };
})();


/* ============================================================
   Tooltip (.ui-tip) — promoted from demo-tooltip.html (owner ruling
   2026-10-11: "port the demo .ui-tip system now, one style
   everywhere"). Tones default/warn/danger/good (demo-tooltip adds quote), element-
   or cursor-anchored, flip + clamp, 50ms open delay / 80ms fade, a
   registry + data-tip-* authoring API, hidden on scroll / resize /
   Esc / pointer-down / PauseBus pause.

   API:
     Tooltip.register(key, def | fn(el) → def)   (fn = live values)
     Tooltip.attach(el, def)   write def onto el as data-tip-* attrs
     Tooltip.show(el, def?) / Tooltip.hide()
     Tooltip.upgradeTitles(root?)  convert native title= now
   Schema: { title?, description?, rows?: [{label,value}],
             list?: [{text, current?}], tone?, anchor?: 'element'|'cursor' }
   Element attrs: data-tip="<key>", data-tip-title, data-tip-description,
     data-tip-tone, data-tip-anchor, data-tip-rows / data-tip-list (JSON).
   data-tip-choice (JSON, ruling 146): an event choice's drawn tooltip —
     { desc[], risky, locked, time{lo,hi}, effort, helping[], preview{l,chips},
       gains[{t,c}], costs[{t,c}], notes[], odds{head, rows[{p,t,tone,fx[{t,c}]}], note} }
     Event choices, the cruise Stop-menu jobs (and their day steps) and
     combat actions use it. While one is up, the cruise AI speech bubble
     (#ai-bubble) fades if the box would cover it (owner 2026-11-07).
     (c / tone: g good, b bad, n neutral). It sits LEFT of the element,
     centred on it, its arrow on the element even when clamped.
   NEVER over the AI quote banner (#enc-ai-bar, owner 2026-11-07: "ever"):
     every tooltip keeps below its live bottom edge.

   NATIVE title= IS UPGRADED AUTOMATICALLY: a MutationObserver moves any
   title attribute set anywhere in the page (markup or `el.title = …`
   from any screen) onto data-tip-* and removes it, so the browser's own
   tooltip never shows. "Head\n\nbody" titles become title + description;
   anything else becomes the description (newlines kept).

   In the engine the panel mounts inside #game and positions in the
   960×640 game space, so it scales with the cabinet; standalone demos
   without #game fall back to a fixed, body-level root.
   ============================================================ */
// A window property, not a top-level const: demo-tooltip.html (the design
// surface) still declares its own `const Tooltip`, which a shared const
// would turn into a SyntaxError.
window.Tooltip = (() => {
  const REGISTRY = {};
  let root = null, panel = null, host = null;
  let currentTarget = null, currentDef = null;
  let openTimer = 0;
  let mouseX = 0, mouseY = 0;
  const OPEN_DELAY = 50;   // ms — near-instant, guards fly-throughs
  const OFFSET = 10, EDGE = 8;
  const CHOICE_GAP = 13, BANNER_GAP = 6;

  function register(key, def) { REGISTRY[key] = def; return def; }
  function get(key) { return REGISTRY[key]; }
  function keys() { return Object.keys(REGISTRY); }

  function ensurePanel() {
    if (panel && panel.isConnected) return panel;
    host = document.getElementById('game');
    root = document.getElementById('ui-tip-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'ui-tip-root';
      if (host) root.classList.add('in-game');
      (host || document.body).appendChild(root);
    }
    panel = document.createElement('div');
    panel.className = 'ui-tip';
    root.appendChild(panel);
    return panel;
  }

  function tryJSON(s, fallback) {
    if (!s) return fallback;
    try { return JSON.parse(s); } catch (e) { return fallback; }
  }

  function resolve(el) {
    const key = el.dataset.tip || '';
    let base = {};
    if (key && REGISTRY[key]) {
      const r = REGISTRY[key];
      base = Object.assign({}, typeof r === 'function' ? (r(el) || {}) : r);
    }
    if ('tipTitle'       in el.dataset) base.title       = el.dataset.tipTitle;
    if ('tipDescription' in el.dataset) base.description = el.dataset.tipDescription;
    if ('tipTone'        in el.dataset) base.tone        = el.dataset.tipTone;
    if ('tipAnchor'      in el.dataset) base.anchor      = el.dataset.tipAnchor;
    if ('tipRows'        in el.dataset) base.rows        = tryJSON(el.dataset.tipRows, base.rows);
    if ('tipList'        in el.dataset) base.list        = tryJSON(el.dataset.tipList, base.list);
    if ('tipChoice'      in el.dataset) base.choice      = tryJSON(el.dataset.tipChoice, null);
    if (!base.title && !base.description && !(base.rows && base.rows.length) && !(base.list && base.list.length) && !base.choice) return null;
    base.tone = base.tone || 'default';
    base.anchor = base.anchor || 'element';
    return base;
  }


  function render(def) {
    const p = ensurePanel();
    const wasVisible = p.classList.contains('visible');
    p.className = 'ui-tip tone-' + def.tone + (def.choice ? ' tip-choice' : '') + (wasVisible ? ' visible' : '');
    if (def.choice) { p.innerHTML = choiceHTML(def.choice); return p; }
    let html = '';
    if (def.title) html += '<div class="ui-tip-title">' + escapeHTML(def.title) + '</div>';
    if (def.description) html += '<div class="ui-tip-desc">' + escapeHTML(def.description) + '</div>';
    if (def.rows && def.rows.length) {
      html += '<div class="ui-tip-rows">';
      for (const r of def.rows) html += '<span class="lbl">' + escapeHTML(r.label || '') + '</span><span class="val">' + escapeHTML(r.value == null ? '' : r.value) + '</span>';
      html += '</div>';
    }
    if (def.list && def.list.length) {
      html += '<ul class="ui-tip-list">';
      for (const it of def.list) html += '<li class="' + (it.current ? 'current' : '') + '"><span class="mk">▸</span><span>' + escapeHTML(it.text || '') + '</span></li>';
      html += '</ul>';
    }
    p.innerHTML = html;
    return p;
  }

  /* Ruling 146: an event choice's drawn tooltip — a description box and
     a WHAT IT TAKES box (index.html choiceTipSpec builds the data). */
  const esc = v => escapeHTML(v == null ? '' : String(v));
  // The pixel font has no U+2212: chips and labels use the ASCII minus.
  const pix = v => esc(v).replace(/−/g, '-');
  const DAY_BLOCKS_MAX = 14;
  function choiceHTML(c) {
    let h = '';
    if (c.desc && c.desc.length) {
      h += '<div class="tc-box tc-about' + (c.locked ? ' locked' : '') + '">';
      for (const d of c.desc) h += '<div class="tc-desc">' + esc(d) + '</div>';
      h += '</div>';
    }
    const rows = [];
    const row = (l, v) => rows.push('<span class="tc-l">' + l + '</span><span class="tc-v">' + v + '</span>');
    const chips = list => '<span class="tc-chips">' + list.map(x => '<span class="tc-chip ' + (x.c || 'b') + '">' + pix(x.t) + '</span>').join('') + '</span>';
    if (c.time) {
      const lo = c.time.lo, hi = c.time.hi;
      if (!hi) row('TIME', '<span class="tc-dim">no time</span>');
      else {
        const solid = Math.min(lo, DAY_BLOCKS_MAX), maybe = Math.min(hi, DAY_BLOCKS_MAX) - solid;
        row('TIME', '<span class="tc-days">' + '<b></b>'.repeat(solid) + '<b class="maybe"></b>'.repeat(maybe) + '</span><span>' + (lo === hi ? lo : lo + '–' + hi) + (hi === 1 ? ' day' : ' days') + '</span>');
      }
    }
    if (c.effort) row('EFFORT', '<span class="tc-pips">' + '●'.repeat(c.effort) + '<i>' + '●'.repeat(5 - c.effort) + '</i></span>');
    if (c.helping && c.helping.length) row('HELPING', '<span class="tc-who">' + c.helping.map(w => '<span>' + esc(w) + '</span>').join(' · ') + '</span>');
    if (c.preview && c.preview.chips.length) row(esc(c.preview.l), chips(c.preview.chips));
    if (c.gains && c.gains.length) row('GAINS', chips(c.gains));
    if (c.costs && c.costs.length) row('COSTS', chips(c.costs));
    // Ruling 147: supplies that won't last the days, in red, before the notes.
    const notes = (c.warn || []).map(n => '<div class="tc-note tc-warn">' + esc(n) + '</div>').join('')
      + (c.notes || []).map(n => '<div class="tc-note">' + esc(n) + '</div>').join('');
    let odds = '';
    if (c.odds && c.odds.rows && c.odds.rows.length) {
      const o = c.odds;
      odds += '<div class="tc-h tc-sub"><span>' + esc(o.head) + '</span></div><div class="tc-bar">'
        + o.rows.map(r => '<span class="' + (r.tone || 'n') + '" style="flex:' + Math.max(1, r.p) + '"></span>').join('') + '</div>';
      for (const r of o.rows) {
        odds += '<div class="tc-odd"><span class="tc-sw ' + (r.tone || 'n') + '"></span><span class="tc-t">' + pix(r.t) + '</span><span class="tc-p">' + r.p + '%</span>'
          + '<div class="tc-fx">' + (r.fx || []).map(f => '<span class="' + (f.c || 'n') + '">' + esc(f.t) + '</span>').join('') + '</div></div>';
      }
      if (o.note) odds += '<div class="tc-note">' + esc(o.note) + '</div>';
    }
    if (rows.length || notes || odds) {
      h += '<div class="tc-box tc-takes' + (c.risky ? ' risky' : '') + '"><div class="tc-h"><span>WHAT IT TAKES</span>' + (c.risky ? '<span class="tc-risk">▲ RISKY</span>' : '') + '</div>'
        + (rows.length ? '<div class="tc-grid">' + rows.join('') + '</div>' : '') + notes + odds + '</div>';
    }
    return h + '<div class="tc-arrow"></div>';
  }

  // The cruise AI speech bubble fades while a choice's box covers it
  // (owner 2026-11-07), and comes back on hide.
  function dimBubble(x, y, pw, ph, f) {
    const b = document.getElementById('ai-bubble');
    if (!b) return;
    const r = b.getBoundingClientRect();
    const bx = (r.left - f.x0) / f.s, by = (r.top - f.y0) / f.s, bw = r.width / f.s, bh = r.height / f.s;
    const over = r.width > 0 && x < bx + bw && x + pw > bx && y < by + bh && y + ph > by;
    b.classList.toggle('tip-dimmed', over);
  }
  function undimBubble() { const b = document.getElementById('ai-bubble'); if (b) b.classList.remove('tip-dimmed'); }

  // The AI quote banner's live box in frame coords, or null when it isn't
  // showing (owner 2026-11-07: tooltips never cover it).
  function bannerBox(f) {
    const bar = document.getElementById('enc-ai-bar');
    if (!bar) return null;
    const r = bar.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { left: (r.left - f.x0) / f.s, right: (r.right - f.x0) / f.s, top: (r.top - f.y0) / f.s, bottom: (r.bottom - f.y0) / f.s };
  }

  // Frame the panel is positioned in: the game's 960×640 space (the
  // cabinet is CSS-scaled, so client coords are divided back out), or
  // the viewport for a demo without #game.
  function frame() {
    if (host && root && root.classList.contains('in-game')) {
      const r = host.getBoundingClientRect();
      const s = r.width / (host.offsetWidth || 960) || 1;
      return { x0: r.left, y0: r.top, s, w: host.offsetWidth || 960, h: host.offsetHeight || 640 };
    }
    return { x0: 0, y0: 0, s: 1, w: window.innerWidth, h: window.innerHeight };
  }

  function position(el, def) {
    if (!panel) return;
    const f = frame();
    const pw = panel.offsetWidth, ph = panel.offsetHeight;
    const ban = bannerBox(f);
    let x, y;
    if (def.choice && def.anchor !== 'cursor' && positionChoice(el, f, pw, ph, ban)) return;
    undimBubble();
    const arrow = panel.querySelector('.tc-arrow');
    if (arrow) arrow.style.display = 'none'; // no room on the left: above / below, no arrow
    if (def.anchor === 'cursor') {
      const mx = (mouseX - f.x0) / f.s, my = (mouseY - f.y0) / f.s;
      x = mx + 14; y = my + 18;
      if (x + pw > f.w - EDGE) x = mx - pw - 14;
      if (y + ph > f.h - EDGE) y = my - ph - 14;
    } else {
      const c = el.getBoundingClientRect();
      const left = (c.left - f.x0) / f.s, top = (c.top - f.y0) / f.s;
      const w = c.width / f.s, bottom = (c.bottom - f.y0) / f.s;
      x = left + w / 2 - pw / 2;
      y = top - ph - OFFSET;                 // above-centre…
      if (y < EDGE) y = bottom + OFFSET;     // …flip below when clipped
      if (x < EDGE) x = EDGE;                // horizontal clamp
      if (x + pw > f.w - EDGE) x = f.w - EDGE - pw;
    }
    if (y < EDGE) y = EDGE;
    if (y + ph > f.h - EDGE) y = f.h - EDGE - ph;
    // Never over the AI banner: below it (and below the element it
    // belongs to, so the flip never lands on that), whatever the clamp said.
    if (ban && x < ban.right && x + pw > ban.left && y < ban.bottom && y + ph > ban.top) {
      const below = def.anchor === 'cursor' ? 0 : (el.getBoundingClientRect().bottom - f.y0) / f.s + OFFSET;
      y = Math.max(ban.bottom + BANNER_GAP, below);
    }
    panel.style.left = Math.round(x) + 'px';
    panel.style.top = Math.round(y) + 'px';
  }

  // Ruling 146: left of the choice, centred on it, clamped below the AI
  // banner and above the floor; the arrow sits on whichever box is level
  // with the button's middle, so it always points at the hovered button.
  // false when there's no room on the left (the caller goes above/below).
  function positionChoice(el, f, pw, ph, ban) {
    const c = el.getBoundingClientRect();
    // A part of a choice (a day step inside a Stop-menu job) sits beside
    // the whole row: left of the row, level with the part.
    const host = (el.parentElement && el.parentElement.closest('.stop-choice, .enc-choice')) || el;
    const left = (host.getBoundingClientRect().left - f.x0) / f.s, top = (c.top - f.y0) / f.s, h = c.height / f.s;
    const x = left - pw - CHOICE_GAP;
    if (x < EDGE) return false;
    const cy = top + h / 2;
    const ceil = ban && x < ban.right && x + pw > ban.left ? Math.max(EDGE, ban.bottom + BANNER_GAP) : EDGE;
    const y = Math.max(ceil, Math.min(f.h - EDGE - ph, cy - ph / 2));
    panel.style.left = Math.round(x) + 'px';
    panel.style.top = Math.round(y) + 'px';
    dimBubble(x, y, pw, ph, f);
    const arrow = panel.querySelector('.tc-arrow');
    const boxes = [...panel.querySelectorAll('.tc-box')];
    if (arrow && boxes.length) {
      const ay = cy - Math.round(y);
      const box = boxes.find(b => ay <= b.offsetTop + b.offsetHeight) || boxes[boxes.length - 1];
      arrow.style.display = '';
      arrow.className = 'tc-arrow' + (box.classList.contains('risky') ? ' risky' : '');
      arrow.style.top = Math.round(Math.max(box.offsetTop + 9, Math.min(box.offsetTop + box.offsetHeight - 9, ay))) + 'px';
    }
    return true;
  }

  function show(el, overrideDef) {
    const def = overrideDef || resolve(el);
    if (!def) { hide(); return; }
    currentTarget = el; currentDef = def;
    render(def);
    panel.style.left = '-9999px'; panel.style.top = '-9999px';
    panel.classList.add('visible');
    position(el, def);
  }

  function hide() {
    currentTarget = null; currentDef = null;
    undimBubble();
    if (panel) panel.classList.remove('visible');
    if (openTimer) { clearTimeout(openTimer); openTimer = 0; }
  }

  function attach(el, def) {
    if (!el) return;
    const d = el.dataset;
    delete d.tipTitle; delete d.tipDescription; delete d.tipRows; delete d.tipList; delete d.tipTone; delete d.tipAnchor;
    if (!def) return;
    if (def.title) d.tipTitle = def.title;
    if (def.description) d.tipDescription = def.description;
    if (def.rows && def.rows.length) d.tipRows = JSON.stringify(def.rows);
    if (def.list && def.list.length) d.tipList = JSON.stringify(def.list);
    if (def.tone && def.tone !== 'default') d.tipTone = def.tone;
    if (def.anchor && def.anchor !== 'element') d.tipAnchor = def.anchor;
    if (el === currentTarget) show(el);
  }

  /* ── title= upgrade ─────────────────────────────────────────── */
  function upgradeOne(el) {
    if (!el || el.nodeType !== 1 || !el.hasAttribute('title')) return;
    if (el.closest && el.closest('head, svg')) return;
    const t = el.getAttribute('title');
    el.removeAttribute('title');
    if (!t || !t.trim()) { delete el.dataset.tipDescription; delete el.dataset.tipTitle; return; }
    const m = /^([^\n]{1,40})\n\n([\s\S]+)$/.exec(t.trim());
    if (m) { el.dataset.tipTitle = m[1].trim(); el.dataset.tipDescription = m[2].trim(); }
    else { delete el.dataset.tipTitle; el.dataset.tipDescription = t.trim(); }
    if (!el.hasAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', (m ? m[1] : t).trim().split('\n')[0]);
    if (el === currentTarget) show(el);
  }
  function upgradeTitles(scope) {
    const s = scope || document.body;
    if (!s) return;
    if (s.nodeType === 1 && s.hasAttribute('title')) upgradeOne(s);
    if (s.querySelectorAll) s.querySelectorAll('[title]').forEach(upgradeOne);
  }

  /* ── Event delegation ───────────────────────────────────────── */
  function findTipTarget(node) {
    while (node && node.nodeType === 1) {
      const d = node.dataset;
      if (d && (d.tip != null || 'tipTitle' in d || 'tipDescription' in d || 'tipRows' in d || 'tipList' in d || 'tipChoice' in d)) return node; // a drawn choice box alone is enough (ruling 146)
      node = node.parentElement;
    }
    return null;
  }

  function init() {
    upgradeTitles(document.body);
    new MutationObserver(muts => {
      for (const m of muts) {
        if (m.type === 'attributes') upgradeOne(m.target);
        else for (const n of m.addedNodes) if (n.nodeType === 1) upgradeTitles(n);
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['title'] });

    document.addEventListener('mouseover', e => {
      const t = findTipTarget(e.target);
      if (!t) { hide(); return; }
      if (t === currentTarget) return;
      if (openTimer) clearTimeout(openTimer);
      openTimer = setTimeout(() => { openTimer = 0; if (t.isConnected && !(window.PauseBus && PauseBus.paused)) show(t); }, OPEN_DELAY);
    });
    document.addEventListener('mouseout', e => {
      const t = findTipTarget(e.target);
      if (!t) return;
      const to = e.relatedTarget;
      if (to && t.contains(to)) return;
      hide();
    });
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX; mouseY = e.clientY;
      if (!currentTarget) return;
      // A re-render can pull the hovered element out from under the panel.
      if (!currentTarget.isConnected) { hide(); return; }
      if (currentDef && currentDef.anchor === 'cursor') position(currentTarget, currentDef);
    }, { passive: true });
    document.addEventListener('pointerdown', () => hide(), true);
    document.addEventListener('scroll', () => hide(), true);
    window.addEventListener('resize', () => hide());
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); }, true);
    if (typeof PauseBus !== 'undefined') PauseBus.onChange(p => { if (p) hide(); });
  }
  // A page that ships its own #ui-tip-root in markup runs its own engine
  // (demo-tooltip.html) — don't double up there.
  const boot = () => { if (!document.getElementById('ui-tip-root')) init(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return { register, get, keys, show, hide, attach, upgradeTitles, resolve,
           get current() { return currentTarget; }, get panel() { return panel; } };
})();

/* Shared registry — copy ported from the demos (DESIGN_SYSTEM
   "Tooltips": migration is verbatim). Live values come from the
   engine's STATE when it exists (functions run at hover time). */
(function registerSharedTips() {
  const Tooltip = window.Tooltip;
  const st = () => (typeof STATE !== 'undefined' && STATE && STATE.resources) ? STATE : null;
  const max = k => (typeof resMax === 'function') ? resMax(k) : 100;
  const cur = (k, label) => () => { const s = st(); return s ? [{ label: label || 'Current', value: Math.round(s.resources[k]) + ' / ' + max(k) }] : []; };
  // Resource HUD — demo-tooltip resource_fuel/resource_morale + the
  // demo-encounter enc-res copy for the rest. The dots carry no letter
  // codes (owner ruling 16), so the title names each one.
  const RES = {
    fuel:   ['FUEL', 'Engine reserves. Burns on travel and certain actions.'],
    food:   ['FOOD', 'Crew rations. Depleted daily.'],
    water:  ['WATER', 'Ship water. Split each day between the crop and the crew (standing orders).'],
    o2:     ['OXYGEN', 'Life support. Depleted daily, critical at low levels.'],
    hull:   ['HULL', 'Structural integrity. Damaged by combat and hazards.'],
  };
  // "Per day" (demo-tooltip resource_fuel): the engine's real daily draw
  // right now (index.html dailyDraw — what passDays spends). Fuel only
  // burns in flight: the next leg's fuel over its days at this pace.
  // Hull has no daily draw, so no row (no decorative numbers).
  const num = v => String(Math.round(v * 100) / 100);
  const perDay = k => {
    if (!st()) return [];
    if (k === 'fuel') {
      if (typeof legTravelCost !== 'function') return [];
      const leg = legTravelCost();
      return leg.exactDays > 0 ? [{ label: 'Per day', value: num(leg.fuel / leg.exactDays) + ' in flight' }] : [];
    }
    if (typeof dailyDraw !== 'function') return [];
    const d = dailyDraw();
    const rows = Number.isFinite(d[k]) ? [{ label: 'Per day', value: num(d[k]) }] : [];
    // Ruling 149: the sealed jars' share of the water draw.
    const wm = k === 'water' && typeof shipEffect === 'function' ? shipEffect('water_draw_mult') : null;
    if (rows.length && Number.isFinite(wm) && wm !== 1) rows.push({ label: 'Sealed jars', value: (wm < 1 ? '\u2212' : '+') + Math.round(Math.abs(1 - wm) * 100) + '%' });
    return rows;
  };
  for (const [k, [title, description]] of Object.entries(RES)) {
    Tooltip.register('resource_' + k, () => ({ title, description, rows: cur(k)().concat(perDay(k)) }));
  }
  // Morale is per crew member (owner ruling 15): the HUD shows the crew
  // average; the captain has none, and with nobody aboard there is none.
  Tooltip.register('resource_morale', () => {
    const avg = typeof crewMoraleAvg === 'function' ? crewMoraleAvg() : null;
    const s = st();
    if (s && avg == null) return { title: 'MORALE', description: 'No crew aboard — no morale to keep up.', rows: [] };
    // demo rows: Average + Lowest NAME n (the member nearest walking off).
    const rows = [];
    if (s) {
      rows.push({ label: 'Average', value: Math.round(avg) + ' / 100' });
      const crew = (s.crew || []).filter(r => typeof crewMoraleOf === 'function' && Number.isFinite(crewMoraleOf(r)));
      if (crew.length) {
        const low = crew.reduce((a, b) => crewMoraleOf(b) < crewMoraleOf(a) ? b : a);
        const name = typeof crewNameOf === 'function' ? crewNameOf(low) : low;
        rows.push({ label: 'Lowest', value: name + ' ' + Math.round(crewMoraleOf(low)) });
      }
    }
    return { title: 'MORALE', description: 'Crew spirit, the crew average. Each member has their own: effort actions tax it, the crew mutinies when the average hits zero, and anyone at zero walks off at the next station.', rows };
  });
  Tooltip.register('resource_gold', () => {
    const s = st();
    return { title: 'GOLD', description: 'Universal currency. Accepted at all stations. Cannot be fabricated.', rows: s ? [{ label: 'Purse', value: s.goldAmount + 'g' }] : [] };
  });
  // Cruise bottom bars — demo-cruise "Fuel: 75 / 100" hovers, live
  // (2 × 3 grid, owner ruling 18: + O2 and HULL).
  const BAR = { fuel: 'Fuel', food: 'Food', water: 'Water', o2: 'Oxygen', hull: 'Hull' };
  for (const [k, name] of Object.entries(BAR)) {
    Tooltip.register('bar_' + k, () => { const s = st(); return { description: s ? name + ': ' + Math.round(s.resources[k]) + ' / ' + max(k) : name }; });
  }
  // Cruise crop card — demo-cruise crop-strip hovers.
  const crop = () => { const s = st(); return s && s.cropGrowth ? s.cropGrowth : null; };
  Tooltip.register('crop_alert', { description: 'Needs attention', tone: 'warn' });
  Tooltip.register('crop_growth', () => { const c = crop(); return { description: 'Growth cycle', rows: c ? [{ label: 'Growth', value: Math.round(c.growth || 0) + '%' }] : [] }; });
  // A healthy crop (at/above its healthy threshold — it's making air) reads
  // in the good tone with its real growth per day (demo crop_healthy):
  // maturity pace × growbay's live growth factor (cropGrowthFactorAt).
  Tooltip.register('crop_health', () => {
    const c = crop(), s = st();
    if (!c) return { description: 'Plant health', rows: [] };
    const healthRow = { label: 'Health', value: Math.round(c.health || 0) + ' / 100' };
    const meta = s && typeof cropMetaOf === 'function' ? cropMetaOf(s.crop) : null;
    const real = s && typeof MOD !== 'undefined' && MOD.crops ? (MOD.crops.crops || []).find(x => x.id === 'crop_' + s.crop) : null;
    const healthyAt = (real && real.healthy_threshold) || 65;
    if (c.health >= healthyAt && meta && typeof cropGrowthFactorAt === 'function') {
      const f = cropGrowthFactorAt(Number.isFinite(c.waterPlant) ? c.waterPlant : 50);
      const growing = (c.growth || 0) < 100;
      const perDay = (100 / (meta.maturity_days || 90)) * f;
      return {
        title: 'CROP — HEALTHY',
        description: growing ? 'Growth rate at ' + Math.round(f * 100) + '%.' : 'Fully grown. Ready to harvest.',
        rows: [healthRow].concat(growing ? [{ label: 'Growth', value: '+' + (Math.round(perDay * 100) / 100).toFixed(2) + '/day' }] : []),
        tone: 'good',
      };
    }
    return { description: 'Plant health', rows: [healthRow] };
  });
})();
