/* ═══════════════════════════════════════════════════════════════════
   SCENE ART — encounter backgrounds + NPC talking heads (engine port)

   Ported from demo-encounter.html per Bible §11 (NPC sprite pool) and
   §16 (scene layer stack). Owns:
     - three-layer backdrop resolution (bgBase z=0 / bgSprite z=1 /
       main backdrop z=2) with probe-by-error discovery + caches
     - scene_type → layer-spec mapping (the event's own scene, keyed
       off scene_type + node + npc context)
     - per-layer bg / bgBase / bgSprite (demo renderAll's layer view,
       'inherit' + {species}/{crop}/{biome} tokens) and outcome
       scene_bg* overrides, swapped in at layer change
     - deterministic picks (run art seed + event instance + path), so
       a reload mid-event shows the very same images
     - NPC subject frame: spritesheet variant probing (numbered
       folders per Bible §11), talk-loop animation, portrait/emoji
       fallback chain
     - crew talking heads for own-crew events (`crew_id` on layer/event,
       CREW_SHEETS convention: frame 0 idle, 1-8 talk)

   Load-order rule: this file is loaded BEFORE the index.html inline
   script — never read MOD/STATE at top level; only inside functions.

   Approach mode (demo-encounter's station_approach, owner ruling
   2026-10-11): the station/approach pool — resident pools, each entry a
   spritesheet (animated) or a single png (static, bobs) — painted at
   504 × 354, centred in the bridge viewport, when a station event
   speaks over comms; the cruise hub shows the same station at a
   station stop. One pick per station NODE (stationApproachFor).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const BG_ROOT = 'sprites/backgrounds/';
  const BG_PROBE_MAX = 8;   // space/deep has 7 — probe past the deepest pool
  const NPC_PROBE_BATCH = 4;
  const NPC_PROBE_TAIL = 2; // look further only while a block's last folders hold sheets

  /* ── probing + caches ─────────────────────────────────────────────
     _listCache:  path → array of URLs that exist (null when none) —
                  survives the whole session (files don't move).

     Picks are DETERMINISTIC (owner ruling 2026-10-11): a hash of the
     run's art seed (STATE.artSeed, saved with the run) + the event
     instance (event id @ node id) + the path. Same instance → same
     image on every re-render, every revisit of a layer, and after a
     reload; the next event instance (or the next run) gets its own
     roll. The demo's path-cached random pick, made reload-proof. */
  const _listCache = new Map();

  function hashStr(str) {
    let h = 2166136261 >>> 0; // FNV-1a
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    // final avalanche so neighbouring keys don't land on neighbouring picks
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13;
    return h >>> 0;
  }
  function runSeed() {
    return STATE.artSeed || 0;
  }
  function stablePick(key, list) {
    if (!list || !list.length) return null;
    return list[hashStr(runSeed() + '|' + key) % list.length];
  }

  /* Backdrop resolver — flat file first (bridge.png, corridor.jpg),
     then numbered folder pool. jpg-preferred for backdrops. */
  async function resolveBackground(raw) {
    if (!raw) return null;
    const cacheKey = 'bg:' + raw;
    if (!_listCache.has(cacheKey)) {
      let found = null;
      const flatJpg = await probeImage(BG_ROOT + raw + '.jpg');
      if (flatJpg) found = [flatJpg];
      if (!found) {
        const flatPng = await probeImage(BG_ROOT + raw + '.png');
        if (flatPng) found = [flatPng];
      }
      if (!found) {
        const probes = [];
        for (let i = 1; i <= BG_PROBE_MAX; i++) {
          probes.push(probeImage(BG_ROOT + raw + '/' + i + '.jpg'));
        }
        const hits = (await Promise.all(probes)).filter(Boolean);
        found = hits.length ? hits : null;
      }
      _listCache.set(cacheKey, found);
    }
    return _listCache.get(cacheKey);
  }

  /* Viewport-sprite resolver — png-preferred (transparent overlays),
     numbered folders probe both extensions (full-bleed jpgs legal). */
  async function resolveSprite(raw) {
    if (!raw) return null;
    const cacheKey = 'sprite:' + raw;
    if (!_listCache.has(cacheKey)) {
      let found = null;
      const flatPng = await probeImage(BG_ROOT + raw + '.png');
      if (flatPng) found = [flatPng];
      if (!found) {
        const flatJpg = await probeImage(BG_ROOT + raw + '.jpg');
        if (flatJpg) found = [flatJpg];
      }
      if (!found) {
        const probes = [];
        for (let i = 1; i <= BG_PROBE_MAX; i++) {
          probes.push(probeImage(BG_ROOT + raw + '/' + i + '.png'));
          probes.push(probeImage(BG_ROOT + raw + '/' + i + '.jpg'));
        }
        const hits = (await Promise.all(probes)).filter(Boolean);
        found = hits.length ? hits : null;
      }
      _listCache.set(cacheKey, found);
    }
    return _listCache.get(cacheKey);
  }

  /* ── Station approach (demo-encounter approach mode) ──────────────
     The resident manifest lists each station folder. Each contains a
     native animation and its own static 1.png fallback.
     The pick belongs to the station NODE, not the event: the hail, a
     later hail at the same stop and the cruise hub's view all show the
     same station, and a reload (same saved artSeed) shows it again. */
  const STATION_APPROACH_POOL = 'station/approach';
  const APPROACH_FPS = 12; // demo startApproachAnim
  const APPROACH_STEP = 1000 / APPROACH_FPS; // ms a frame is held

  function imageSize(url) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => res(null);
      img.src = url;
    });
  }

  function stationKey(node) { return 'station:' + ((node && node.id) || '?'); }

  const residentPools = new Set(['human','mixed','insect','water','rock','reptile','robot','unknown']);
  const stationAssets = new Map();
  let stationManifest;      // the load, once started (resolves to the manifest or null)
  let stationManifestData;  // the manifest itself, once it is in
  function residentsOf(node) {
    return node && residentPools.has(node.residents) ? node.residents : 'mixed';
  }
  /* The manifest is read once, with the modules at boot (index.html
     loadAllModules), so a station's pick can be made on the spot. Never
     rejects: without it the bridge simply shows no station. */
  function loadStationManifest() {
    if (!stationManifest) {
      stationManifest = loadJSON(BG_ROOT + STATION_APPROACH_POOL + '/manifest.json').catch(() => null)
        .then(m => (stationManifestData = m));
    }
    return stationManifest;
  }
  function stationPoolOf(manifest, pool) {
    const entries = manifest && manifest.version === 1 && manifest.pools && manifest.pools[pool];
    return Array.isArray(entries) ? entries.filter(e =>
      e && typeof e.id === 'string' && /^STA-[0-9]{2}$/.test(e.id) && typeof e.animated === 'boolean') : [];
  }
  function stationPick(node, pool, list) {
    return list.find(e => e.id === node.approachId) || stablePick(stationKey(node) + '|approach:' + pool, list);
  }
  /* Every station of a map gets its exterior when the map is made or a
     save is restored (index.html applySetupToState / loadRun), so the ID
     is on the node before anything saves: the save written as a station
     event opens used to predate it. A saved ID that is still in the
     pool is kept; the pick is the one stationApproachFor would make. */
  function assignStationApproaches(nodes) {
    if (!stationManifestData) return;
    for (const node of nodes || []) {
      if (!node || node.node_type !== 'station') continue;
      const pool = residentsOf(node), list = stationPoolOf(stationManifestData, pool);
      if (list.length) node.approachId = stationPick(node, pool, list).id;
    }
  }

  // Only the selected station is decoded. Share pending loads between hail and cruise.
  async function readStation(folder, animated) {
    const root = BG_ROOT + folder + '/';
    if (animated) {
      const data = await fetchJSON(root + 'spritesheet.json').catch(() => null);
      const size = data && data.meta && data.meta.size;
      const frames = Object.values(data && data.frames || {}).map(f => f && f.frame);
      if (size && frames.length > 0 && frames.length <= 60 && frames.every(f =>
          f && Number.isInteger(f.x) && Number.isInteger(f.y) && f.x >= 0 && f.y >= 0 &&
          f.w === 168 && f.h === 118 && f.x + f.w <= size.w && f.y + f.h <= size.h)) {
        const url = root + 'spritesheet.png';
        const actual = await imageSize(url);
        if (actual && actual.w === size.w && actual.h === size.h) {
          return { kind:'animated', folder, url, frames, w:168, h:118,
                   sheetW:size.w, sheetH:size.h, approachScale:3 };
        }
      }
    }
    const url = root + '1.png';
    const size = await imageSize(url);
    return size && size.w === 504 && size.h === 354
      ? { kind:'static', folder, url, w:504, h:354, approachScale:1 } : null;
  }

  async function stationApproachFor(node, raw = STATION_APPROACH_POOL) {
    if (node && raw === STATION_APPROACH_POOL) {
      const manifest = await loadStationManifest();
      const pool = residentsOf(node);
      const list = stationPoolOf(manifest, pool);
      if (list.length) {
        const pick = stationPick(node, pool, list);
        const start = list.indexOf(pick);
        node.approachId = pick.id;
        for (let i = 0; i < list.length; i++) {
          const entry = list[(start + i) % list.length];
          const folder = raw + '/' + pool + '/' + entry.id;
          if (!stationAssets.has(folder)) stationAssets.set(folder, readStation(folder, entry.animated));
          const desc = await stationAssets.get(folder);
          if (desc) {
            if (residentsOf(node) === pool) node.approachId = entry.id;
            return desc;
          }
        }
      }
    }
    return null; // Leave the bridge usable if the resident pool is unavailable.
  }

  /* Paint a descriptor into an element (the encounter's viewport child
     or the cruise hub's station). Animated: the sheet as background,
     frame offsets cycled at 12fps by the clock (held while paused or
     hidden).
     Static: the png, bobbing (the demo's ship-bob; animated sheets
     never bob — their frames are the motion). scale sizes it: a
     168 × 118 sheet frame ×3 in the encounter and ×1 in the hub, the
     504 × 354 fallback ×1 and ×⅓ — both views show the same size
     whichever file loaded. */
  /* One display-synchronised loop steps animated stations and ships.
     A frame is due every APPROACH_STEP by
     the clock — five refreshes on a 60 Hz display, so the pacing is even
     and the rate is 12 fps in every browser. (A 1/12 s interval timer
     ran about 11 times a second in Firefox and played every loop slow.)
     Held while paused or hidden, then one full step before the next
     frame. The loop ends when nothing is left to animate. */
  const _approachTimers = new Map(); // element → { tick, due, phased }
  let _approachRaf = 0;
  function approachFrame(now) {
    _approachRaf = 0;
    for (const [el, a] of _approachTimers) {
      if (!el.isConnected) { _approachTimers.delete(el); continue; }
      if (now < a.due - 4) continue; // 4 ms: a refresh that lands a hair early still counts
      if (PauseBus.paused || !el.getClientRects().length) { a.due = now + APPROACH_STEP; continue; }
      a.tick();
      // The first step sets the phase, so later ones land on a refresh
      // exactly; after that the due times keep to the clock.
      a.due = a.phased ? a.due + APPROACH_STEP : now + APPROACH_STEP;
      a.phased = true;
      // A refresh that came late is made up over the next frames, 20 ms
      // at most each: no frame is cut short to catch up.
      if (a.due < now + APPROACH_STEP - 20) a.due = now + APPROACH_STEP - 20;
    }
    if (_approachTimers.size) _approachRaf = requestAnimationFrame(approachFrame);
  }
  function startApproachAnim(el, tick) {
    _approachTimers.set(el, { tick, due: performance.now() + APPROACH_STEP, phased: false });
    if (!_approachRaf) _approachRaf = requestAnimationFrame(approachFrame);
  }
  function stopApproachAnim(el) {
    _approachTimers.delete(el);
  }
  function clearApproachEl(el) {
    stopApproachAnim(el);
    if (el._releaseExterior) { el._releaseExterior(); delete el._releaseExterior; }
    el.classList.remove('animated', 'static', 'bobbing', 'shown');
    el.style.backgroundImage = '';
    ['--sprite-w', '--sprite-h', '--sheet-w', '--sheet-h', '--frame-x', '--frame-y', '--approach-scale']
      .forEach(p => el.style.removeProperty(p));
    delete el.dataset.station;
    delete el.dataset.ship;
    delete el.dataset.kind;
    delete el.dataset.frame;
  }
  function paintApproachEl(el, desc, scale) {
    clearApproachEl(el);
    if (!desc) return;
    el.style.backgroundImage = "url('" + desc.url + "')";
    el.style.setProperty('--sprite-w', desc.w);
    el.style.setProperty('--sprite-h', desc.h);
    el.style.setProperty('--approach-scale', scale || 1);
    if (desc.ship) el.dataset.ship = desc.ship;
    else el.dataset.station = desc.folder;
    el.dataset.kind = desc.kind;
    el.classList.add(desc.kind, 'shown');
    if (desc.kind === 'static') { el.classList.add('bobbing'); return; }
    el.style.setProperty('--sheet-w', desc.sheetW);
    el.style.setProperty('--sheet-h', desc.sheetH);
    let idx = 0;
    const tick = () => {
      const f = desc.frames[idx];
      el.style.setProperty('--frame-x', f.x);
      el.style.setProperty('--frame-y', f.y);
      el.dataset.frame = idx;
      idx = (idx + 1) % desc.frames.length;
    };
    tick();
    if (desc.frames.length < 2 || (desc.ship && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)) return;
    startApproachAnim(el, tick);
  }

  /* Cruise hub (cruise.js): the station at a station stop, nothing
     elsewhere, at 168 × 118: a sheet frame as drawn, the 504 × 354
     fallback at ⅓ (the divisor is whole, so pixels stay whole).
     Re-renders of the same stop are no-ops. */
  function paintStationView(el, node, opts) {
    if (!el) return;
    opts = opts || {};
    const key = node && node.node_type === 'station' ? stationKey(node) + '|' + residentsOf(node) + '|' + runSeed() : '';
    if (el.dataset.approachKey === key && (key === '' || el.dataset.station)) return;
    el.dataset.approachKey = key;
    const seq = (el._approachSeq = (el._approachSeq || 0) + 1);
    clearApproachEl(el);
    if (!key) return;
    stationApproachFor(node).then(desc => {
      if (el._approachSeq !== seq) return;
      let div = 1;
      while (desc && ((opts.maxW && desc.w / div > opts.maxW) || (opts.maxH && desc.h / div > opts.maxH))) div++;
      paintApproachEl(el, desc, 1 / div);
    });
  }

  /* Station hail: a station event (station_interior scene, or none) at
     a station node, on a layer that speaks over comms (comm_mode
     'screen', layer or event) is seen from our bridge — demo
     station_approach: bridge on top, space behind, the station in the
     viewport. In-person layers fall through to the station interior. */
  function stationHailSpec(ev, node, layer) {
    if (!node || node.node_type !== 'station') return null;
    const comm = (layer && layer.comm_mode) || (ev && ev.comm_mode) || 'in_person';
    if (comm !== 'screen') return null;
    const st = ev && ev.scene_type;
    if (st && st !== 'station_interior') return null;
    return { bg: 'our_ship/bridge', bgBase: spaceFor(node), bgSprite: STATION_APPROACH_POOL };
  }

  /* ── scene_type → layer spec ──────────────────────────────────────
     Returns { bg, bgBase, bgSprite } of BG_ROOT-relative paths (each
     may be a flat file or a numbered pool — the resolvers handle
     both). Events author scene_type only; everything else derives
     from npc context + node type. `pickKey` seeds sticky choices that
     have to be made HERE (planet biome, anomaly flavor) rather than
     at image-pick time. */
  const PLANET_BIOMES = ['alien', 'desert', 'habitable', 'ice', 'ocean', 'volcanic'];
  const ANOMALY_KINDS = ['distortion', 'fractal', 'void'];
  const STATION_ROOM_BY_JOB = {
    medic:     'station/medbay',
    security:  'station/office',
    captain:   'station/dock',
    engineer:  'station/dock',
    janitor:   'station/promenade',
    botanist:  'station/promenade', // demo canon: the promenade's hydroponic display
    bartender: 'station/cantina',
  };

  function stickyFrom(pickKey, list) { return stablePick('kind:' + pickKey, list); }

  /* Event instance key — the unit a pick is stable for. */
  function instanceKey(ev, node) {
    return ((ev && ev.id) || 'anon') + '@' + ((node && node.id) || '?');
  }

  /* A planet's biome belongs to the PLANET (node), not the event: the
     approach view, every landing scene and any later event at that stop
     agree on it. {biome} in authored paths resolves to this. */
  function biomeFor(ev, node) {
    return stickyFrom('biome:' + ((node && node.id) || (ev && ev.id) || 'anon'), PLANET_BIOMES);
  }

  /* Authored path tokens (demo expandPath + Bible §16): {species} from
     the event's NPC, {crop} from the run, {biome} from the planet.
     A token with nothing to fill it makes the path unusable → null
     (the layer falls back to an empty slot, never a 404 probe). */
  function expandPath(raw, ev, node, npcCtx) {
    if (!raw) return null;
    let out = String(raw);
    if (out.indexOf('{species}') !== -1) {
      const sp = npcCtx && npcCtx.species;
      if (!sp) return null;
      out = out.replace(/\{species\}/g, sp);
    }
    if (out.indexOf('{crop}') !== -1) {
      out = out.replace(/\{crop\}/g, STATE.crop || 'wheat');
    }
    if (out.indexOf('{biome}') !== -1) out = out.replace(/\{biome\}/g, biomeFor(ev, node));
    return out;
  }

  function spaceFor(node) {
    const nt = node && node.node_type;
    if (nt === 'nebula') return 'space/nebula';
    if (nt === 'asteroid_field' || nt === 'asteroid') return 'space/asteroid_field';
    return 'space/deep';
  }

  /* An event may author its own room at the top level (same names and
     rules as a layer's bg / bgBase / bgSprite — e.g. our_ship/cargo for
     a cargo-bay event); its layers resolve against that. */
  function sceneSpecFor(ev, node, npcCtx) {
    const base = sceneTypeSpecFor(ev, node, npcCtx);
    if (!(ev.bg || ev.bgBase !== undefined || ev.bgSprite !== undefined)) return base;
    const slot = (v, inherited) => (v === undefined || v === 'inherit') ? inherited
      : (v ? expandPath(v, ev, node, npcCtx) : null);
    return {
      bg: (ev.bg && ev.bg !== 'inherit') ? (expandPath(ev.bg, ev, node, npcCtx) || base.bg) : base.bg,
      bgBase: slot(ev.bgBase, base.bgBase || null),
      bgSprite: slot(ev.bgSprite, base.bgSprite || null),
    };
  }
  function sceneTypeSpecFor(ev, node, npcCtx) {
    const st = ev.scene_type || null;
    const pickKey = instanceKey(ev, node);
    const npc = npcCtx || null;
    const disp = npc && npc.disposition;

    switch (st) {
      case 'ship_exterior': {
        // Bridge composition: starfield base, their ship in the
        // viewport cutout, bridge chrome on top.
        // A missing speaker leaves the viewport clear. Mystery ships are opt-in.
        let sprite = null;
        if (disp === 'pirate' || disp === 'trader') sprite = 'ship_exterior/' + disp + '/' + npc.species;
        else if (disp === 'drifter') sprite = 'ship_exterior/drifter/' + (npc.species || 'human');
        return { bg: 'our_ship/bridge', bgBase: spaceFor(node), bgSprite: sprite };
      }
      case 'ship_interior': {
        // Aboard THEIR ship when a commercial/hostile NPC is present
        // in person; otherwise one of our own rooms.
        if (disp === 'pirate' || disp === 'trader') return { bg: 'ship_interior/' + disp + '/' + npc.species };
        if (disp === 'drifter') return { bg: 'ship_interior/generic' };
        return { bg: 'our_ship/corridor' };
      }
      case 'growbay': {
        // Pool is crop-NAMED, not numbered (wheat.jpg … sweet_potato.jpg)
        // — resolve the run's own crop; no-crop runs get the wheat bay.
        const crop = STATE.crop || 'wheat';
        return { bg: 'our_ship/growbay/' + crop };
      }
      case 'station_interior': {
        if (disp === 'station_crew' && npc.job && STATION_ROOM_BY_JOB[npc.job]) {
          return { bg: STATION_ROOM_BY_JOB[npc.job] };
        }
        // A station stall: the vendor's own quarter of the market (human
        // or alien) or the mixed concourse — stable per event instance.
        if (disp === 'trader') {
          const own = (npc.species === 'human') ? 'station/market/human' : 'station/market/alien';
          return { bg: stablePick('market:' + pickKey, [own, 'station/market/mixed']) };
        }
        return { bg: 'station/promenade' };
      }
      case 'planet_surface': {
        // Arrival = the orbital approach; a layer/outcome that goes down
        // to the surface swaps in planet_surface/{biome} (same biome).
        return { bg: 'planet_surface/' + biomeFor(ev, node) + '/approach' };
      }
      case 'derelict_interior':
        return { bg: 'ship_interior/derelict' };
      case 'asteroid_field':
        return { bg: 'space/asteroid_field' };
      case 'deep_void':
        return { bg: spaceFor(node) };
      case 'anomaly': {
        const kind = stickyFrom(pickKey + ':anomaly', ANOMALY_KINDS);
        return { bg: 'anomaly/' + kind };
      }
      default: {
        // No scene_type authored — derive from where we are.
        const nt = node && node.node_type;
        if (nt === 'station')  return { bg: 'station/promenade' };
        if (nt === 'planet') return { bg: 'planet_surface/' + biomeFor(ev, node) + '/approach' };
        if (nt === 'derelict') return { bg: 'ship_interior/derelict' };
        if (nt === 'anomaly') {
          const kind = stickyFrom(pickKey + ':anomaly', ANOMALY_KINDS);
          return { bg: 'anomaly/' + kind };
        }
        return { bg: spaceFor(node) };
      }
    }
  }

  /* ── per-layer backdrop (demo renderAll's layer view) ─────────────
     A layer may author `bg` / `bgBase` / `bgSprite` (same names and
     tokens as the demo + Bible §16). Each resolves against the event's
     own scene (sceneSpecFor):
       bg       — set and not 'inherit' → the layer's; otherwise the
                  event's (an empty bg can't blank the scene — demo rule)
       bgBase /
       bgSprite — absent or 'inherit' → the event's; '' / null → none
                  (a full-bleed interior drops the bridge's starfield
                  and viewport ship, like the demo's land_* outcomes);
                  a path → the layer's.
     Returns a concrete {bg, bgBase, bgSprite} (tokens expanded). */
  function layerSpecFor(ev, node, layer, npcCtx) {
    const base = stationHailSpec(ev, node, layer) || sceneSpecFor(ev, node, npcCtx);
    if (!layer) return base;
    const slot = (v, inherited) => (v === undefined || v === 'inherit') ? inherited
      : (v ? expandPath(v, ev, node, npcCtx) : null);
    return {
      bg: (layer.bg && layer.bg !== 'inherit') ? (expandPath(layer.bg, ev, node, npcCtx) || base.bg) : base.bg,
      bgBase: slot(layer.bgBase, base.bgBase || null),
      bgSprite: slot(layer.bgSprite, base.bgSprite || null),
    };
  }

  /* Outcome override (CLAUDE.md schema: scene_bg / scene_bg_base /
     scene_bg_sprite). Any of them set → the outcome's scene replaces
     the current one wholesale (an unset slot is empty — the demo's
     land_* outcomes clear bgBase/bgSprite the same way). None set →
     null: the outcome plays over the layer it resolved from. */
  function outcomeSpecFor(outcome, ev, node, npcCtx) {
    if (!outcome || !(outcome.scene_bg || outcome.scene_bg_base || outcome.scene_bg_sprite)) return null;
    return {
      bg: expandPath(outcome.scene_bg, ev, node, npcCtx),
      bgBase: expandPath(outcome.scene_bg_base, ev, node, npcCtx),
      bgSprite: expandPath(outcome.scene_bg_sprite, ev, node, npcCtx),
    };
  }

  /* ── backdrop painting ────────────────────────────────────────────
     Sequence counter guards in-flight resolutions against the player
     advancing to another event mid-probe (same pattern as the demo). */
  let _bgSeq = 0;
  let _paintedKey = null; // spec + instance currently on screen (layer swaps compare against it)

  function specKeyOf(spec, pickKey) {
    spec = spec || {};
    return pickKey + '|' + (spec.bg || '') + '|' + (spec.bgBase || '') + '|' + (spec.bgSprite || '');
  }

  // 10 by 6 row-major frames. Probe the shared mystery pool (10) or a
  // species pool (5) in full, so gaps never hide later variants.
  const exteriorPools = new Map();
  const drifterRoot = 'ship_exterior/drifter';
  function exteriorPool(raw) {
    if (exteriorPools.has(raw)) return exteriorPools.get(raw);
    const full = raw === 'ship_exterior/mystery';
    const pending = Promise.all(Array.from({ length: full ? 10 : 5 }, async (_, i) => {
      const url = BG_ROOT + raw + '/' + (i + 1) + '/spritesheet.png';
      const size = await imageSize(url);
      if (!size || size.w % 10 || size.h % 6) return null;
      const w = size.w / 10, h = size.h / 6;
      if (full ? (w !== 214 || h !== 135)
               : (w < 112 || w > 128 || h < 95 || h > 118)) return null;
      const frames = Array.from({ length: 60 }, (_, n) =>
        ({ x: n % 10 * w, y: Math.floor(n / 10) * h }));
      return { kind:'animated', ship:url, url, full, frames, w, h, sheetW:size.w, sheetH:size.h };
    })).then(entries => entries.filter(Boolean));
    exteriorPools.set(raw, pending);
    return pending;
  }
  // pin: the ship number a known captain flies (ruling 155) — that hull, not a pick.
  async function exteriorPick(raw, key, pin) {
    let list = raw === drifterRoot ? [] : await exteriorPool(raw);
    const own = pin && list.find(x => x.url.endsWith('/' + pin + '/spritesheet.png'));
    if (own) return own;
    if (!list.length && (raw === drifterRoot || raw.startsWith(drifterRoot + '/'))) {
      const pools = await Promise.all(['human','robot'].map(sp => exteriorPool(drifterRoot + '/' + sp)));
      list = pools.map(pool => pool[0]).filter(Boolean);
      raw = drifterRoot;
    }
    // Preserve the previous seed for saves made before the directory rename.
    const seedPath = raw === 'ship_exterior/mystery' ? 'ship_exterior/unknown' : raw;
    return stablePick(key + '|vs:' + seedPath, list);
  }

  // Centre the combat target itself between the dialogue (ends at 280)
  // and the choices (start at 626). Keep an integer scale when long
  // narration rises into the bridge. Full scenes and stations stay put.
  function fitExterior(sprite, el, desc, companion) {
    let escort;
    if (companion) {
      escort = document.createElement('div');
      escort.className = 'enc-approach-sprite';
      sprite.appendChild(escort);
      paintApproachEl(escort, companion, 1);
    }
    const narr = document.getElementById('enc-narrative');
    const bar = document.getElementById('enc-ai-bar');
    const fit = () => {
      if (el.dataset.ship !== desc.url) return;
      const top = Math.max(106, bar && bar.offsetHeight ? bar.offsetTop + bar.offsetHeight + 8 : 0);
      const bottom = Math.min(444, narr && narr.offsetHeight ? narr.offsetTop - 10 : 444);
      const scale = Math.max(1, Math.min(escort ? 2 : 3, Math.floor((bottom - top) / Math.min(desc.h, 102))));
      el.style.setProperty('--approach-scale', scale);
      if (escort) {
        // 110 native pixels per hull at most, inside the 346 px gap.
        const dx = 56 * scale;
        const dy = Math.min(36, Math.max(0, (bottom - top - 102 * scale) / 3));
        el.style.transform = 'translate(-56px, ' + Math.round(dy) + 'px)';
        escort.style.transform = 'translate(' + dx + 'px, -' + Math.round(dy) + 'px)';
      }
      sprite.style.left = '133px';
      sprite.style.top = Math.round((top + bottom - 405) / 2) + 'px';
    };
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    if (observer) for (const node of [narr, bar]) if (node) observer.observe(node);
    fit();
    el._releaseExterior = () => {
      if (observer) observer.disconnect();
      if (escort) {
        clearApproachEl(escort);
        escort.remove();
        el.style.removeProperty('transform');
      }
      sprite.style.removeProperty('left');
      sprite.style.removeProperty('top');
    };
  }

  /* spriteKey (optional): the instance the viewport ship is picked under
     — a recalled NPC (npc.recall, npcCtx.artKey) brings back the very
     ship image first met; everything else picks under pickKey. */
  function applyBackdropSpec(spec, pickKey, node, spriteKey, formation, pin) {
    const main   = document.getElementById('enc-backdrop');
    const base   = document.getElementById('enc-backdrop-base');
    const sprite = document.getElementById('enc-backdrop-sprite');
    if (!main || !base || !sprite) return;
    const mySeq = ++_bgSeq;
    spec = spec || {};
    _paintedKey = specKeyOf(spec, pickKey);
    main.dataset.scene = spec.bg || '';  // the authored path (tests + debugging); the image is the resolved pick

    if (!spec.bg) {
      main.style.backgroundImage = '';
      main.classList.remove('has-bg-sprite');
    } else {
      resolveBackground(spec.bg).then(list => {
        if (mySeq !== _bgSeq) return;
        const path = stablePick(pickKey + '|bg:' + spec.bg, list);
        if (path) {
          main.style.backgroundImage = "url('" + path + "')";
          main.classList.add('has-bg-sprite');
        } else {
          main.style.backgroundImage = '';
          main.classList.remove('has-bg-sprite');
        }
      });
    }

    if (!spec.bgBase) {
      base.classList.add('hidden');
      base.style.backgroundImage = '';
    } else {
      resolveBackground(spec.bgBase).then(list => {
        if (mySeq !== _bgSeq) return;
        const path = stablePick(pickKey + '|base:' + spec.bgBase, list);
        if (path) {
          base.style.backgroundImage = "url('" + path + "')";
          base.classList.remove('hidden');
        } else {
          base.classList.add('hidden');
          base.style.backgroundImage = '';
        }
      });
    }

    // Approach mode (demo applyBackdrop opts.approachMode): the slot's own
    // background is suppressed; its child paints the node's station.
    const approachEl = document.getElementById('enc-approach-sprite');
    const approach = spec.bgSprite === STATION_APPROACH_POOL;
    sprite.classList.toggle('approach-mode', approach);
    if (approachEl && !approach) clearApproachEl(approachEl);
    if (!spec.bgSprite) {
      sprite.classList.add('hidden');
      sprite.style.backgroundImage = '';
      sprite.classList.remove('bobbing', 'fullbleed');
    } else if (approach) {
      sprite.style.backgroundImage = '';
      sprite.classList.remove('bobbing', 'fullbleed');
      if (approachEl) clearApproachEl(approachEl);
      stationApproachFor(node, spec.bgSprite).then(desc => {
        if (mySeq !== _bgSeq) return;
        sprite.classList.toggle('hidden', !desc || !approachEl);
        if (approachEl) paintApproachEl(approachEl, desc, desc && desc.approachScale || 1);
      });
    } else if (spec.bgSprite.startsWith('ship_exterior/')) {
      sprite.style.backgroundImage = '';
      sprite.classList.remove('bobbing', 'fullbleed');
      sprite.classList.add('hidden');
      exteriorPick(spec.bgSprite, spriteKey || pickKey, pin).then(async desc => {
        let companion;
        if (formation === 'pair' && desc && !desc.full) {
          const pool = await exteriorPool(spec.bgSprite);
          companion = stablePick(pickKey + '|escort', pool.filter(s => s.url !== desc.url));
        }
        if (mySeq !== _bgSeq || !desc || !approachEl) return;
        sprite.classList.remove('hidden');
        sprite.classList.add('approach-mode');
        sprite.classList.toggle('fullbleed', desc.full);
        paintApproachEl(approachEl, desc, 3);
        if (!desc.full) fitExterior(sprite, approachEl, desc, companion);
      });
    } else {
      resolveSprite(spec.bgSprite).then(list => {
        const path = stablePick((spriteKey || pickKey) + '|vs:' + spec.bgSprite, list);
        if (mySeq !== _bgSeq) return;
        if (path) {
          sprite.style.backgroundImage = "url('" + path + "')";
          sprite.classList.remove('hidden');
          // JPG = full-bleed scene, no bob. PNG = transparent ship
          // overlay drifting in the viewport.
          const fullbleed = /\.jpg(\?|$)/i.test(path);
          sprite.classList.toggle('fullbleed', fullbleed);
          sprite.classList.toggle('bobbing', !fullbleed);
        } else {
          sprite.classList.add('hidden');
          sprite.style.backgroundImage = '';
          sprite.classList.remove('bobbing', 'fullbleed');
        }
      });
    }
  }

  /* ── NPC spritesheet system (Bible §11) ───────────────────────────
     Folder: sprites/npc/<disposition>/<species>/<N>/ — station_crew
     adds a <job> segment. Each numbered folder holds spritesheet.png,
     all packed alike: slots 0-8 talk, slot 9 idle (lint_modules.js
     checks the size). No per-sheet JSON. */
  const NPC_SHEET_W = 3.92;   // 392px native / 100 (per Bible §11 pack spec)
  const NPC_SHEET_H = 2.94;   // 294px native / 100
  const NPC_FRAME_COORDS = [
    [1, 1], [99, 1], [197, 1],
    [1, 99], [99, 99], [197, 99],
    [1, 197], [99, 197], [197, 197],
    [295, 1],
  ];
  const NPC_IDLE_IDX = 9;
  const NPC_TALK_IDXS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  // Ruling 47b (demo-npc :363-370): every loop holds the idle frame
  // 500ms, then cycles the talk frames over 1500ms — a 2000ms loop.
  const TALK_PAUSE_MS = 500;
  const TALK_CYCLE_MS = 1500;
  const TALK_LOOP_MS = TALK_PAUSE_MS + TALK_CYCLE_MS;

  const EMOJI_BY_KEY = {
    pirate: '🏴‍☠️', trader: '💰', drifter: '👤',
    medic: '🩺', security: '🛡️', captain: '🎖️', engineer: '🔧',
    janitor: '🧹', botanist: '🌱', bartender: '🤖', station_crew: '🧑‍🚀',
  };

  const _npcSheetCache = new Map(); // folder + variant → pending or resolved Promise
  let _activeSheet = null;
  let _talkRAF = null;
  let _talkUntil = 0;

  function npcFolderPath(npcCtx) {
    if (!npcCtx || !npcCtx.disposition || !npcCtx.species) return null;
    if (npcCtx.disposition === 'station_crew') {
      if (!npcCtx.job) return null;
      return 'sprites/npc/station_crew/' + npcCtx.job + '/' + npcCtx.species;
    }
    return 'sprites/npc/' + npcCtx.disposition + '/' + npcCtx.species;
  }

  function fetchJSON(url) {
    // file:// launch: XHR is blocked, read the generated bundle instead.
    const bundled = window.TP_PORTABLE && window.TP_PORTABLE.sheets[url];
    if (bundled) return Promise.resolve(bundled);
    return new Promise(res => {
      const x = new XMLHttpRequest();
      x.onload = () => { try { res(JSON.parse(x.responseText)); } catch (_) { res(null); } };
      x.onerror = () => res(null);
      x.open('GET', url);
      try { x.send(); } catch (_) { res(null); }
    });
  }

  // Network failures must not force a fallback for the whole run.
  // Never evict a newer request for the same folder after a run reset.
  function cacheSheet(cache, key, pending) {
    cache.set(key, pending);
    pending.then(sheet => {
      if (!sheet && cache.get(key) === pending) cache.delete(key);
    });
    return pending;
  }

  // Pages builds a tiny index from playable sheets at deploy time. A raw
  // checkout has no index. HTTP there probes headers, disk uses Image.
  const online = /^https?:$/.test(location.protocol);
  const sheetPath = (folder, n) => folder + '/' + n + '/spritesheet.png';
  let indexRequest, indexRetryAt = 0, retryAfter = 0;
  async function metadata(url, method) {
    if (Date.now() < retryAfter) throw Error('Portrait requests paused');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const r = await fetch(url, { method, signal: controller.signal, cache: 'no-cache' });
      if (r.status === 404 || r.status === 410) return null;
      if (r.status === 429) {
        const value = r.headers.get('Retry-After');
        const delay = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
        retryAfter = Math.max(retryAfter, Date.now() + (delay > 0 ? delay : 5000));
      }
      if (!r.ok) throw Error('Portrait request failed: ' + r.status);
      if (method === 'HEAD') return url;
      // Some local servers rewrite unknown paths to index.html.
      if (r.headers.get('Content-Type')?.includes('text/html')) return null;
      return await r.json();
    } finally { clearTimeout(timer); }
  }

  // The index is a shortcut, never a requirement. With none (a raw
  // checkout) or one that cannot be fetched or read (a 5xx, a dropped or
  // stalled request, bad JSON), folders are found by header requests: it
  // used to mean no portraits at all. A failed index is asked for again
  // after half a minute, not by every lookup.
  function portraitIndex() {
    if (!indexRequest) {
      if (Date.now() < indexRetryAt) return Promise.resolve(null);
      indexRequest = metadata('sprites/npc/portraits.json', 'GET').catch(() => {
        indexRequest = null;
        indexRetryAt = Date.now() + 30000;
        return null;
      });
    }
    return indexRequest;
  }
  if (online) portraitIndex(); // overlap with module loading

  async function discoverNpcSheets(folder, pinned) {
    if (online) {
      if (pinned) return [{ number: pinned, url: sheetPath(folder, pinned) }];
      const index = await portraitIndex();
      const numbers = index && index[folder];
      if (Array.isArray(numbers) && numbers.length &&
          numbers.every((n, i) => Number.isSafeInteger(n) && n > (i ? numbers[i-1] : 0))) {
        return numbers.map(number => ({ number, url: sheetPath(folder, number) }));
      }
    }
    // Preserve the original sparse-folder walk on disk and local servers.
    // A failed header lookup invalidates the whole pool, never just one face.
    const found = [];
    let first = pinned || 1, size = pinned ? 1 : 2 * NPC_PROBE_BATCH;
    do {
      const paths = await Promise.all(Array.from({ length: size }, (_, i) => {
        const path = sheetPath(folder, first + i);
        return online ? metadata(path, 'HEAD') : probeImage(path);
      }));
      paths.forEach((url, i) => { if (url) found.push({ url, number: first + i }); });
      if (pinned || !paths.slice(-NPC_PROBE_TAIL).some(Boolean)) break;
      first += size;
      size = NPC_PROBE_BATCH;
    } while (first <= 256);
    return found.length ? found : null;
  }

  // A download that stalls is a failed download: left pending, it kept
  // that face's frame empty for the rest of the run.
  const SHEET_TIMEOUT_MS = 10000;
  function loadSheet(url) {
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve(null), SHEET_TIMEOUT_MS);
      probeImage(url).then(loaded => { clearTimeout(timer); resolve(loaded); });
    });
  }

  const warmed = new Map();
  function warmSheet(url) {
    if (warmed.has(url)) return warmed.get(url);
    if (Date.now() < retryAfter) return Promise.resolve(null);
    cacheSheet(warmed, url, loadSheet(url));
    return warmed.get(url);
  }

  function fixedVariant(ctx) {
    for (const n of [ctx.variant, ctx.portraitVariant]) {
      if (Number.isSafeInteger(n) && n > 0) return n;
    }
    return null;
  }

  // Cache candidates by folder. Preloading cannot assign a portrait.
  function npcSheets(ctx) {
    const folder = npcFolderPath(ctx);
    if (!folder) return Promise.resolve(null);
    const pinned = fixedVariant(ctx);
    const key = pinned ? folder + '#' + pinned : folder;
    if (_npcSheetCache.has(key)) return _npcSheetCache.get(key);
    // A saved or scripted number can lie beyond a gap in the current pool.
    // Use its exact path when the shared lookup didn't cover it.
    const pending = pinned && _npcSheetCache.has(folder)
      ? _npcSheetCache.get(folder).then(pool => {
          const match = pool && pool.find(p => p.number === pinned);
          return match ? [match] : discoverNpcSheets(folder, pinned);
        })
      : discoverNpcSheets(folder, pinned);
    return cacheSheet(_npcSheetCache, key, pending.catch(() => null));
  }

  // The one seeded face per folder that every NPC shared before portraits
  // became personal: saves from then keep it for the people already met.
  function legacyNpcSheet(folder, pool) {
    const old = pool.filter(p => p.number <= 6);
    return stablePick('npc:' + folder, old.length ? old : pool);
  }

  // A least-used sheet, and not the previous person's when there is a choice.
  function drawNpcSheet(folder, id, pool, counts, last) {
    const min = Math.min(...pool.map(p => counts.get(p.number) || 0));
    const least = pool.filter(p => (counts.get(p.number) || 0) === min);
    return stablePick('npc:' + folder + '|' + id, least.length > 1 ? least.filter(p => p.number !== last) : least);
  }

  // Everyone met before this speaker draws first, in the order they were
  // met, each from the faces of the people before them: who gets which
  // face depends on the voyage and on who was met, never on which image
  // arrived first (a speaker passed by before its sheets were in used to
  // lose its turn). Aliases (room staff, callbacks and flag memories)
  // count once. `redraw`: the saved sheet is gone, so this person draws
  // again, around everyone else's face.
  function chooseNpcSheet(ctx, pool, redraw, preview = false) {
    const folder = npcFolderPath(ctx);
    const sheet = p => ({ url: p.url, idleIdx: NPC_IDLE_IDX, talkIdxs: NPC_TALK_IDXS });
    if (!redraw && fixedVariant(ctx)) return sheet(pool[0]);
    const legacy = !ctx.portraitId || ctx.portraitId === 'legacy';
    const seen = new Set(), counts = new Map();
    let last, pick;
    if (!legacy || redraw) for (const c of Object.values(STATE.npcCache || {})) {
      if (!c || c.crewId || !c.portraitId || seen.has(c.portraitId) || npcFolderPath(c) !== folder) continue;
      seen.add(c.portraitId);
      const mine = c.portraitId === ctx.portraitId;
      let number = fixedVariant(c);
      if (redraw && (mine || !number)) continue;
      if (!number) {
        number = (c.portraitId === 'legacy' ? legacyNpcSheet(folder, pool) : drawNpcSheet(folder, c.portraitId, pool, counts, last)).number;
        if (!preview) saveNpcPortrait(c, number);
      }
      if (mine) { pick = pool.find(p => p.number === number); break; }
      counts.set(number, (counts.get(number) || 0) + 1);
      last = number;
    }
    if (!pick) pick = legacy ? legacyNpcSheet(folder, pool) : drawNpcSheet(folder, ctx.portraitId, pool, counts, last);
    if (!preview && ctx.portraitId) saveNpcPortrait(ctx, pick.number);
    return sheet(pick);
  }

  function setNpcFrame(sheet, frameIdx) {
    const head = document.getElementById('enc-subject-head');
    if (!head) return;
    const grid = sheet.crew ? CREW_FRAME_COORDS : NPC_FRAME_COORDS;
    const coords = grid[Math.min(frameIdx, grid.length - 1)];
    head.style.setProperty('--sheet-url', "url('" + new URL(sheet.url, document.baseURI).href + "')");
    head.style.setProperty('--sheet-w', sheet.crew ? sheet.sheetW : NPC_SHEET_W);
    head.style.setProperty('--sheet-h', sheet.crew ? sheet.sheetH : NPC_SHEET_H);
    head.style.setProperty('--frame-x', coords[0]);
    head.style.setProperty('--frame-y', coords[1]);
    head.classList.add('has-spritesheet');
    head.textContent = '';
    head.style.removeProperty('--subj-sprite');
  }

  /* Own-crew talking heads (demo-encounter CREW_SHEETS convention):
     3×3 grid, 96px frames at 1px margins, frame 0 = idle (unlike NPC
     sheets, where idle is the extra 10th slot). Sheet dims vary per
     crew — read from the packed PNG at probe time. A layer/event
     authoring `crew_id` puts that crew member in the subject frame. */
  const CREW_SHEET_IDS = ['osei', 'hargrove', 'kazuki', 'reeves', 'reyes', 'tanaka', 'vasquez'];
  const CREW_FRAME_COORDS = [
    [1, 1], [99, 1], [197, 1],
    [1, 99], [99, 99], [197, 99],
    [1, 197], [99, 197], [197, 197],
  ];
  const _crewSheetCache = new Map();
  async function pickCrewSheet(crewId) {
    // The roster crew, and a newcomer whose sheet is in (shared.js
    // CREW_ATLAS, index.html newcomerSpriteId; ruling 126).
    const atlas = CREW_ATLAS[crewId];
    if (!CREW_SHEET_IDS.includes(crewId) && !(atlas && atlas.sheet)) return null;
    if (_crewSheetCache.has(crewId)) return _crewSheetCache.get(crewId);
    const url = (atlas && atlas.sheet) || 'sprites/crew_sprites/spritesheet_' + crewId + '.png';
    const desc = new Promise(res => {
      const img = new Image();
      img.onload = () => res({ url, idleIdx: 0, talkIdxs: [1, 2, 3, 4, 5, 6, 7, 8], crew: true,
                               sheetW: img.naturalWidth / 100, sheetH: img.naturalHeight / 100 });
      img.onerror = () => res(null);
      img.src = url;
    });
    return cacheSheet(_crewSheetCache, crewId, desc);
  }

  function portraitSheet(ctx) {
    return ctx.crewId ? pickCrewSheet(ctx.crewId) : npcSheets(ctx);
  }

  async function preloadPortrait(ctx) {
    const pool = await portraitSheet(ctx);
    if (online && pool && !ctx.crewId) {
      const preview = chooseNpcSheet(ctx, pool, false, true);
      await warmSheet(preview.url);
    }
  }

  function setHeadTalking(on) {
    const head = document.getElementById('enc-subject-head');
    if (head) head.classList.toggle('talking', !!on);
  }
  function stopTalking() {
    if (_talkRAF) cancelAnimationFrame(_talkRAF);
    _talkRAF = null;
    setHeadTalking(false); // the emoji/portrait bob stops with the line
    // A line can finish while its spritesheet is still being probed.
    // Clear the deferred start as well as the live loop, otherwise the
    // eventual image load starts talking after the text is complete.
    _pendingLine = null;
    if (_activeSheet) setNpcFrame(_activeSheet, _activeSheet.idleIdx);
  }

  /* Runs the talk loop. The encounter's typewriter stops it when the
     spoken line lands (stopTalking); untilLanded=false (a caller with no
     typewriter) runs it for a duration proportional to the line. */
  function startTalking(line, untilLanded) {
    stopTalking();
    if (!_activeSheet) return;
    const sheet = _activeSheet;
    const frameMs = TALK_CYCLE_MS / sheet.talkIdxs.length;
    // Typed lines: a 60s safety cap only (slow text speed + a long line
    // outlasted the old length estimate, and the mouth stopped mid-line).
    _talkUntil = performance.now() + (untilLanded ? 60000 : Math.min(1200 + String(line || '').length * 35, 6500));
    const start = performance.now();
    function tick(now) {
      if (_activeSheet !== sheet) return;
      if (PauseBus.paused) { _talkRAF = requestAnimationFrame(tick); return; }
      if (now >= _talkUntil) { setNpcFrame(sheet, sheet.idleIdx); _talkRAF = null; setHeadTalking(false); return; }
      // rAF's timestamp is the frame's START time and can precede the
      // performance.now() captured above — a negative elapsed indexed
      // talkIdxs[-1] → undefined → crash (caught by fuzz, 2026-08-03).
      const elapsed = Math.max(0, now - start) % TALK_LOOP_MS;
      const idx = elapsed < TALK_PAUSE_MS ? sheet.idleIdx
        : sheet.talkIdxs[Math.min(sheet.talkIdxs.length - 1, Math.floor((elapsed - TALK_PAUSE_MS) / frameMs))];
      setNpcFrame(sheet, idx);
      _talkRAF = requestAnimationFrame(tick);
    }
    _talkRAF = requestAnimationFrame(tick);
  }

  // Shared nonverbal hails use the same 12 fps clock as exterior lights.
  function drawTransmission(g, frame) {
    const box = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
    box(0, 0, 96, 96, '#060f1c');
    for (let n = 8; n < 96; n += 10) {
      box(n, 8, 1, 81, '#102735');
      box(8, n, 81, 1, '#102735');
    }
    for (let x = 0; x < 96; x++) {
      const z = (x * 79 + frame * 11) % 97;
      box(x, (z * z + x) % 96, z % 5, 1, '#153746');
    }
    const beat = t => Math.max(0, 1 - Math.abs(frame - t) / 8);
    for (let x = 5; x < 91; x += 2) {
      let amplitude = 1 + Math.round(Math.sin(x * 9 + frame * Math.PI / 5));
      for (const [centre, t] of [[31, 11], [65, 28]]) {
        const peak = Math.max(0, 1 - Math.abs(x - centre) / 14);
        amplitude += Math.round(peak * peak * (14 + 20 * beat(t)));
      }
      box(x, 48 - amplitude, 1, 2 * amplitude + 1, '#39ceb4');
      box(x, 48 - amplitude, 1, 1, '#d2fff1');
      box(x, 48, 2, 1, '#bffff0');
    }
    for (const t of [11, 28]) box(t + 14, 85, 12, 2, beat(t) > .3 ? '#ffce79' : '#6d573f');
  }

  function showTransmission(head) {
    const scope = document.createElement('canvas');
    scope.width = scope.height = 96;
    scope.style.cssText = 'width:100%;height:100%;image-rendering:pixelated';
    scope.setAttribute('aria-label', 'Unidentified signal');
    head.appendChild(scope);
    const g = scope.getContext('2d');
    let frame = 0;
    drawTransmission(g, frame);
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      startApproachAnim(scope, () => drawTransmission(g, ++frame % 60));
    }
  }

  /* Subject frame: sheet → single portrait → emoji, same fallback
     chain as the demo. Comm-mode class lands on the subject element
     so scanline/glitch overlays track the event's comm_mode. */
  function applySubject(npcCtx, commMode) {
    // Unique even on A → B → A or re-entry into the same event.
    const request = ++_portraitRequest;
    const screen = document.getElementById('screen-encounter');
    const subj = document.getElementById('enc-subject');
    const head = document.getElementById('enc-subject-head');
    const namePlate = document.getElementById('enc-subject-name');
    if (!screen || !subj || !head) return;

    stopTalking();
    _activeSheet = null;
    // A fought pirate's flinch must not carry over to the next guest
    // (combat parity 2026-10-11: the demo's head flinch replaced fx-hit).
    head.classList.remove('combat-hit', 'combat-shake', 'has-spritesheet');
    head.style.removeProperty('--sheet-url');
    head.style.removeProperty('--subj-sprite');
    if (head.firstElementChild) stopApproachAnim(head.firstElementChild);
    head.textContent = '';
    if (namePlate) namePlate.textContent = npcCtx && npcCtx.displayName || '';

    if (!npcCtx) {
      screen.classList.add('no-subject');
      return;
    }
    screen.classList.remove('no-subject');

    subj.classList.remove('comm-screen', 'comm-corrupted');
    if (commMode === 'screen') subj.classList.add('comm-screen');
    if (commMode === 'corrupted') subj.classList.add('comm-corrupted');

    const present = sheet => {
      if (sheet) {
        _activeSheet = sheet;
        setNpcFrame(sheet, sheet.idleIdx);
        if (_pendingLine) { startTalking(_pendingLine, _pendingTyped); _pendingLine = null; }
        return;
      }
      // Single-portrait fallback: folder/1/<stem>.png
      head.classList.remove('has-spritesheet');
      const folder = npcFolderPath(npcCtx);
      const stem = npcCtx.disposition === 'station_crew'
        ? npcCtx.job + '_' + npcCtx.species
        : npcCtx.disposition + '_' + npcCtx.species;
      const emoji = EMOJI_BY_KEY[npcCtx.job || npcCtx.disposition] || '👤';
      if (!folder || Date.now() < retryAfter) {
        head.style.removeProperty('--subj-sprite');
        head.textContent = emoji;
        return;
      }
      const path = folder + '/' + (fixedVariant(npcCtx) || 1) + '/' + stem + '.png';
      const img = new Image();
      img.onload = () => {
        if (_portraitRequest !== request) return;
        head.style.setProperty('--subj-sprite', "url('" + new URL(path, document.baseURI).href + "')");
        head.textContent = '';
      };
      img.onerror = () => {
        if (_portraitRequest !== request) return;
        head.style.removeProperty('--subj-sprite');
        head.textContent = emoji;
      };
      img.src = path;
    };
    if (npcCtx.signal) { showTransmission(head); return; }
    portraitSheet(npcCtx).then(async pool => {
      if (_portraitRequest !== request) return;
      if (npcCtx.crewId) { present(pool); return; }
      const saved = !npcCtx.variant && npcCtx.portraitVariant;
      if (online && pool) {
        // Predict without committing. Only a decoded image can complete a
        // handoff. A failed request must not rotate the saved identity.
        const pick = chooseNpcSheet(npcCtx, pool, false, true);
        let loaded = await warmSheet(pick.url), exists;
        if (_portraitRequest !== request) return;
        if (!loaded) {
          exists = await metadata(pick.url, 'HEAD').catch(() => true);
          if (_portraitRequest !== request) return;
          // The server says the file is there: one failed download gets
          // one more try before the speaker is left on the fallback.
          if (exists === pick.url) {
            loaded = await warmSheet(pick.url);
            if (_portraitRequest !== request) return;
          }
        }
        if (!loaded) {
          if (exists || !saved) { present(null); return; }
          pool = null; // only an explicit 404/410 can retire a saved number
        }
      }
      if (pool || !saved) { present(pool && chooseNpcSheet(npcCtx, pool)); return; }
      // A missing saved sheet can be replaced only after the folder agrees
      // and we have loaded a working replacement. Scripted pins never move.
      const alternatives = await npcSheets({ ...npcCtx, portraitVariant: null });
      if (_portraitRequest !== request) return;
      const kept = alternatives && alternatives.find(p => p.number === saved);
      if (!alternatives || kept) {
        present(!online && kept ? chooseNpcSheet(npcCtx, [kept]) : null);
        return;
      }
      const replacement = chooseNpcSheet(npcCtx, alternatives, true, true);
      if (online && !await warmSheet(replacement.url)) {
        if (_portraitRequest === request) present(null);
        return;
      }
      if (_portraitRequest !== request) return;
      forgetNpcPortrait(npcCtx);
      present(chooseNpcSheet(npcCtx, alternatives, true));
    });

    // Entrance flash, same as the demo.
    subj.classList.remove('flash'); void subj.offsetWidth; subj.classList.add('flash');
  }

  /* ── public entry points ──────────────────────────────────────── */
  let _currentEvKey = null;
  let _currentSubjKey = null;
  let _portraitRequest = 0;
  let _pendingLine = null;
  let _pendingTyped = false; // the pending line is being typed (stops when it lands)

  /* An event id can be drawn more than once in one run. Sticky art may
     remain keyed by id, but presentation state belongs to one entry:
     prior combat opacity and CRT classes must not survive a later draw
     of the same authored event. */
  function beginEvent() {
    _currentEvKey = null;
    _paintedKey = null;
    _currentSubjKey = null;
    ++_portraitRequest;
    stopTalking();
    _activeSheet = null;
  }

  function subjKeyFor(evKey, ctx) {
    return evKey + '|' + (ctx
      ? (ctx.portraitId || '') + '/' + (ctx.crewId || '') + '/' + ctx.disposition + '/' + (ctx.job || '') + '/' + ctx.species + '/' + (ctx.variant || '') + '/' + (ctx.displayName || '')
      : 'none');
  }

  /* Called from renderEncounterState() on every layer paint.
     opts.subjectCtx — layer-level speaker override (demo's presentNpc
     machinery: a cantina layer can put the off-duty engineer in the
     frame while the event's default npc stays the bartender).
     opts.pose — layer pose class (hostile/listening/pleased). */
  let _ctx = null; // {ev, node, npcCtx} of the event on screen — outcome tokens resolve against it

  // The hull a known pirate captain flies (ruling 155), in the pirate pool only: a scene that brings
  // its own ship (a mystery encounter's) keeps it, whoever is on the channel.
  function ownHull(ctx, spec) { return ctx && ctx.shipVariant && spec && /ship_exterior\/pirate\//.test(spec.bgSprite || '') ? ctx.shipVariant : null; }

  function render(ev, node, layer, npcCtx, line, opts) {
    opts = opts || {};
    const evKey = ev.id || 'anon';
    _ctx = { ev, node, npcCtx };
    const commMode = (layer && layer.comm_mode) || ev.comm_mode || 'in_person';
    const subjCtx = opts.subjectCtx || npcCtx;
    const subjKey = subjKeyFor(evKey, subjCtx);
    if (_currentEvKey !== evKey) {
      _currentEvKey = evKey;
      // Undo the previous event's combat aftermath: destroyed-ship
      // inline fade, CRT-off on the frame, FTL-vanish shrink-fade on
      // ship/captain/name (escape + enemy retreat), any orphaned FTL
      // flash overlay, hostile-gone/combat-ended screen classes. A new
      // event = a fully reset stage.
      const screen = document.getElementById('screen-encounter');
      if (screen) {
        screen.classList.remove('hostile-gone', 'combat-ended');
        window.CombatFX.clear(); // the wreck, the scorch marks, a bridge on emergency power: gone with the fight's stage
        screen.querySelectorAll('.combat-ftl-flash').forEach(el => el.remove());
        window.hideCombatEndCard(); // combat parity: the end card never outlives its fight
      }
      const sp = document.getElementById('enc-backdrop-sprite');
      if (sp) { sp.style.opacity = ''; sp.style.transition = ''; sp.classList.remove('combat-hit', 'combat-shake', 'combat-pre-explode', 'combat-ftl-vanish', 'combat-enemy-charge', 'combat-low-hp'); }
      const subjEl2 = document.getElementById('enc-subject');
      if (subjEl2) { subjEl2.classList.remove('combat-crt-off', 'combat-locking', 'combat-ftl-vanish'); subjEl2.style.opacity = ''; }
      const plate = document.getElementById('enc-subject-name');
      if (plate) { plate.classList.remove('combat-crt-off-name', 'combat-ftl-vanish'); plate.style.opacity = ''; }
    }
    // Per-layer backdrop (demo canon): every layer paint resolves its
    // own bg/bgBase/bgSprite against the event's scene; a change from
    // what's on screen repaints (the main layer cross-fades — CSS
    // transition on .enc-backdrop, as in the demo). Same spec → no-op,
    // so re-renders (market close, revisits) don't flicker.
    const spec = layerSpecFor(ev, node, layer, npcCtx);
    const pin = ownHull(npcCtx, spec);
    const instKey = instanceKey(ev, node) + (pin ? '|' + npcCtx.pirateId : '');
    // A silent vessel can return without bringing its captain on screen.
    const recalled = ev.ship_recall && STATE.npcCache && STATE.npcCache['flag:' + ev.ship_recall];
    const artKey = (recalled && recalled.artKey) || (npcCtx && npcCtx.artKey);
    if (specKeyOf(spec, instKey) !== _paintedKey) applyBackdropSpec(spec, instKey, node, artKey, ev.formation, pin);
    if (_currentSubjKey !== subjKey) {
      _currentSubjKey = subjKey;
      _pendingLine = null;
      applySubject(subjCtx, commMode);
    } else {
      // Same speaker — only the comm-mode class may shift per layer.
      const subj = document.getElementById('enc-subject');
      if (subj) {
        subj.classList.remove('comm-screen', 'comm-corrupted');
        if (commMode === 'screen') subj.classList.add('comm-screen');
        if (commMode === 'corrupted') subj.classList.add('comm-corrupted');
      }
    }
    const subjEl = document.getElementById('enc-subject');
    if (subjEl) {
      subjEl.classList.remove('pose-hostile', 'pose-listening', 'pose-pleased');
      const pose = opts.pose || (layer && layer.pose);
      if (pose) subjEl.classList.add('pose-' + pose);
    }
    // opts.deferTalk: the encounter types its beats in order and calls
    // talk() when the spoken line's own beat starts (owner ruling
    // 2026-10-11: the NPC talks only during its line).
    if (line && !opts.deferTalk) talk(line, false);
    else {
      _pendingLine = null;
      stopTalking();
    }
  }

  /* The spoken line's beat has started: talk until stopTalking(). */
  function talk(line, typed) {
    if (document.getElementById('enc-subject-head')?.firstElementChild) return;
    typed = typed !== false;
    if (_activeSheet) startTalking(line, typed);
    else { _pendingLine = line; _pendingTyped = typed; }  // sheet still probing — talk when it lands
    // Demo :946-956: a head with no spritesheet bobs while its
    // line types (CSS: .talking:not(.has-spritesheet)); stopTalking clears it.
    setHeadTalking(true);
  }

  /* Called from renderOutcomeView(). Outcomes may override the scene
     (scene_bg / scene_bg_base / scene_bg_sprite per CLAUDE.md schema). */
  function renderOutcome(outcome, npcCtx, opts) {
    opts = opts || {};
    const c = _ctx || {};
    const spec = outcomeSpecFor(outcome, c.ev, c.node, c.npcCtx);
    if (spec) {
      // Same instance key as the layers: an outcome naming the path a
      // layer already showed keeps that very image.
      const pin = ownHull(c.npcCtx, spec);
      const instKey = instanceKey(c.ev, c.node) + (pin ? '|' + c.npcCtx.pirateId : '');
      if (specKeyOf(spec, instKey) !== _paintedKey) applyBackdropSpec(spec, instKey, c.node, c.npcCtx && c.npcCtx.artKey, null, pin);
    }
    // Demo :5174 applySubject(s, 'listening', o): the speaker
    // listens on the outcome view unless the outcome authors its own pose.
    const subjEl = document.getElementById('enc-subject');
    if (subjEl) {
      subjEl.classList.remove('pose-hostile', 'pose-listening', 'pose-pleased');
      subjEl.classList.add('pose-' + ((outcome && outcome.pose) || 'listening'));
    }
    if (outcome && outcome.line && npcCtx && !opts.deferTalk) startTalking(outcome.line, false);
    else stopTalking();
  }

  /* Combat FX hook (combat.js): when we land a shot the captain's head
     flinches with their ship — red flash 150ms + shake (demo-combat
     applyEnemyDamage). Both classes clear themselves so the head never
     keeps a stale flash or a finished shake into the next beat. */
  function subjectFX(kind) {
    const head = document.getElementById('enc-subject-head');
    if (!head || kind !== 'hit') return;
    head.classList.add('combat-hit');
    setTimeout(() => head.classList.remove('combat-hit'), 150);
    head.classList.remove('combat-shake'); void head.offsetWidth; head.classList.add('combat-shake');
    clearTimeout(head._shakeT);
    head._shakeT = setTimeout(() => head.classList.remove('combat-shake'), 420);
  }

  /* New run: forget sticky picks + rolled sheet variants so the next
     run re-rolls its own cast. File-existence cache survives. */
  function clearRunCaches() {
    _bgSeq++;
    exteriorPools.clear();
    for (const el of _approachTimers.keys()) clearApproachEl(el);
    for (const id of ['cruise-station', 'enc-approach-sprite']) {
      const el = document.getElementById(id);
      if (!el) continue;
      el._approachSeq = (el._approachSeq || 0) + 1;
      delete el.dataset.approachKey;
      clearApproachEl(el);
    }
    _paintedKey = null;
    _ctx = null;
    _npcSheetCache.clear();
    warmed.clear();
    _currentEvKey = null;
    _currentSubjKey = null;
    ++_portraitRequest;
    _pendingLine = null;
    stopTalking();
    _activeSheet = null;
  }

  const SceneArt = { hashStr, beginEvent, render, renderOutcome, subjectFX, clearRunCaches, stopTalking, talk, sceneSpecFor, layerSpecFor, biomeFor,
    preloadPortrait,
    residentsOf, stationApproachFor, paintStationView, stablePick, loadStationManifest, assignStationApproaches };

  Object.assign(window, {
    // engine API
    SceneArt,
  });
})();
