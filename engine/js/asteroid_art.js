'use strict';
/* ────────────────────────────────────────────────────────────────
   ASTEROID ART — which rock pictures a stop shows (ruling 162).

   Eight geological families of sixteen pictures each:
     sprites/asteroids/<family>_01.png … <family>_16.png
   Geology is looks only. What a rock holds, how it moves, how big it is
   and how it breaks belong to mining.js and never read this file.

   A stop's geology is worked out, never stored: it comes from the
   voyage's art seed (STATE.artSeed, saved) and the map (STATE.nodes,
   saved), so it is the same on every visit, after every reload and
   whichever job is done first, and older saves need nothing new.
   Each voyage deals the eight families out like a shuffled deck, so its
   asteroid fields all differ until the eight have been used.
   ──────────────────────────────────────────────────────────────── */
(function () {
  // The order is part of the deal: adding or moving a family changes the
  // geology of voyages under way (looks only).
  const FAMILIES = ['silicate', 'carbonaceous', 'ferrous', 'glacial', 'volcanic', 'crystalline', 'sedimentary', 'exotic'];
  // Pictures in each family, numbered from 01 without gaps. Only these are ever asked for.
  const COUNT = { silicate: 16, carbonaceous: 16, ferrous: 16, glacial: 16, volcanic: 16, crystalline: 16, sedimentary: 16, exotic: 16 };
  // What each family is found with. A stop has one of the two.
  const PARTNERS = {
    silicate:     ['ferrous', 'sedimentary'],
    carbonaceous: ['glacial', 'sedimentary'],
    ferrous:      ['silicate', 'volcanic'],
    glacial:      ['carbonaceous', 'crystalline'],
    volcanic:     ['ferrous', 'silicate'],
    crystalline:  ['silicate', 'glacial'],
    sedimentary:  ['carbonaceous', 'silicate'],
    exotic:       ['crystalline', 'volcanic'],
  };
  const MIX = { dominant: 0.75, partner: 0.20 }; // the last 5%: any of the other six

  const fileOf = (family, n) => 'sprites/asteroids/' + family + '_' + String(n).padStart(2, '0') + '.png';

  /* The geology of a stop: { dominant, partner, others }. Asteroid fields
     share one deck; every other stop (MINE at a wreck or a nebula, SALVAGE)
     has its own, so those never use up the fields' families. */
  function fieldAt(nodeId) {
    const nodes = STATE.nodes || [];
    const here = nodes.find(n => n.id === nodeId);
    const isField = n => !!n && n.node_type === 'asteroid_field';
    const group = nodes.filter(n => isField(n) === isField(here));
    const i = Math.max(0, group.indexOf(here));
    const deal = 'geology|' + (isField(here) ? 'field' : 'other') + '|' + Math.floor(i / FAMILIES.length) + '|';
    const deck = FAMILIES.map(f => [seededRoll(deal + f), f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const dominant = deck[i % FAMILIES.length];
    return compose(dominant, PARTNERS[dominant][seededRoll('geology|partner|' + nodeId) < 0.5 ? 0 : 1]);
  }
  function compose(dominant, partner) {
    return { dominant, partner, others: FAMILIES.filter(f => f !== dominant && f !== partner), shown: new Map() };
  }

  /* One rock's picture from one number in [0, 1): the caller's single
     random draw, exactly where the old pool took its own, so nothing else
     in the game rolls differently. The family is settled first, and how
     many pictures it has never counts towards that.
       opts.family — a fragment: its parent's family
       opts.parent — a fragment: its parent's picture, which it does not repeat
       opts.inUse  — pictures on screen, passed over while the family has others
     Of the pictures left, it takes one of the half shown longest ago, so a
     rock that has just gone does not come straight back. */
  function pick(field, u, opts) {
    const o = opts || {}, edge = MIX.dominant + MIX.partner;
    let family = o.family;
    if (!family) {
      if (u < MIX.dominant)  { family = field.dominant; u = u / MIX.dominant; }
      else if (u < edge)     { family = field.partner;  u = (u - MIX.dominant) / MIX.partner; }
      else {
        u = (u - edge) / (1 - edge) * field.others.length;
        const k = Math.min(field.others.length - 1, Math.floor(u));
        family = field.others[k]; u -= k;
      }
    }
    const all = Array.from({ length: COUNT[family] }, (_, i) => fileOf(family, i + 1));
    const other = all.filter(src => src !== o.parent);
    const free = other.filter(src => !o.inUse || !o.inUse.has(src));
    const from = free.length ? free : other.length ? other : all;
    const since = src => field.shown.get(src) || 0;
    const halfway = from.map(since).sort((a, b) => a - b)[Math.ceil(from.length / 2) - 1];
    const due = from.filter(src => since(src) <= halfway); // those never shown all count as equally long ago
    const src = due[Math.floor(u * due.length)];
    field.shown.set(src, 1 + Math.max(0, ...field.shown.values()));
    return { family, src };
  }

  // The stop's two main families, asked for while the player reads the briefing.
  const asked = new Set();
  function preload(field) {
    for (const f of [field.dominant, field.partner]) {
      if (asked.has(f)) continue;
      asked.add(f);
      for (let n = 1; n <= COUNT[f]; n++) new Image().src = fileOf(f, n);
    }
  }

  window.AsteroidArt = { FAMILIES, COUNT, PARTNERS, MIX, fileOf, fieldAt, compose, pick, preload };
})();
