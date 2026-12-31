'use strict';
/* ────────────────────────────────────────────────────────────────
   CREW DETAIL DOSSIER — engine port (Restoration item 4), from
   resources/demos/demo-crew.html. Entry: window.openCrewDetail(role) —
   role is a STATE.crew role string, or 'captain' for the captain's
   (reduced) dossier. Opened by clicking a cruise crew-strip slot.

   Data authority: modules/crew/crew_roster.json drives everything a
   crew card shows — bio, passive_skill.description, active_skill
   {name, description, uses_per_leg, recharges_at, effect}. The
   demo's presentation-only fields map as:
   • passive card NAME — demo's invented names, kept as a per-role
     display table (roster passives have effect ids, not names).
   • hint line — the demo's per-crew flavour line (HINT_LINES below;
     not roster narrative_unlocks[0], which is a mechanic).
   • cost tag — derived from active_skill.effect resource fields.
   • captain — no roster entry (backgrounds live in setup.js's
     wizard config); reduced card: passive = background bonus,
     no active card, no dismiss (the captain is the player). Real HP
     since owner rulings 29/30 (index.html hpOf('captain')): the bar,
     Wounded / Pending crisis / deprivation statuses are the captain's own.

   Charges: STATE.crewSkillCharges {role: usesRemaining} — seeded in
   applySetupToState, lazily via ensureCrewSkillCharges()
   for legacy saves, decremented here on USE, restored by travelTo()
   on station arrival per each skill's authored recharges_at.

   Load-order rule: loads BEFORE index.html's main inline script —
   no top-level MOD/STATE reads; everything resolves at call time.
   ──────────────────────────────────────────────────────────────── */
(function() {
  const $ = id => document.getElementById(id);

  const CD_ROLE_EMOJI = { botanist: '🌱', engineer: '🔧', medic: '🩺', pilot: '🛸', chef: '🍳', diplomat: '🤝', xenobiologist: '🔬', captain: '🧑‍✈️' };

  // Demo's passive display names (roster passives carry effect ids,
  // not player-facing names — presentation stays demo-canon).
  const PASSIVE_NAME = {
    botanist: 'Crop Care', engineer: 'Mechanical Instinct', medic: 'Bedside Manner',
    pilot: 'Fuel Discipline', chef: 'Pantry Logic', diplomat: 'Strategic Patience',
    xenobiologist: 'Field Identification',
  };

  // Captain backgrounds — copied from setup.js's wizard config; the
  // numbers in `stat` are filled from captains.json (setupLiveStat).
  const CAPTAIN_BG = {
    botanist:      { name: 'Botanist',      stat: 'Crop water -{cut:crop_water_modifier}%',  desc: 'You know plants. Not as well as Dr. Osei, but enough.', flavor: 'Your parents asked what you\'d do with that degree. This.' },
    engineer:      { name: 'Engineer',      stat: 'Fab wear -{cut:fabricator_wear_modifier}%',  desc: 'You can fix things. Not as fast as Kazuki.', flavor: 'The ship makes sounds it shouldn\'t. You recognize most of them.' },
    medic:         { name: 'Medic',         stat: '{pct:severity_modifier.lethal_to_injury_chance}% lethal→injury',  desc: 'You passed the exam. You are not a doctor.', flavor: 'The residency was... there were circumstances.' },
    pilot:         { name: 'Pilot',         stat: 'Fuel -{cut:fuel_burn_modifier}%',  desc: 'You can fly. Slightly better than expected.', flavor: 'You are statistically correct 68% of the time.' },
    chef:          { name: 'Chef',          stat: 'Food -{cut:food_consumption_modifier}%',  desc: 'You can make algae taste like something other than regret.', flavor: 'You know 47 ways to prepare algae. Forty-six are bad.' },
    xenobiologist: { name: 'Xenobiologist', stat: 'Anomaly safer',       desc: 'You studied aliens. You have never met one.', flavor: 'Your thesis was theoretical. Everything is about to become very applied.' },
    diplomat:      { name: 'Diplomat',      stat: 'Gold +{sb:credits}',  desc: 'Very good at making people feel heard while doing nothing.', flavor: 'Your crew does not find this reassuring.' },
    merchant:      { name: 'Merchant',      stat: 'Prices -{cut:station_price_modifier}%',  desc: 'You ran a business.', flavor: 'You are going to run this mission like a business.' },
    academic:      { name: 'Academic',      stat: 'Research options',    desc: 'You have a PhD. In what is not immediately relevant.', flavor: 'Your grant funding was cut. You are in space. These events are related.' },
    veteran:       { name: 'Veteran',       stat: 'Combat edge', desc: 'You served. Where is classified.', flavor: 'You don\'t talk about it.' },
  };

  // AI quips — demo's per-crew pool, voiced by whichever AI is active.
  const CD_QUIPS = {
    botanist: [
      'She reorganized the seed vault. I am not to touch it.',
      'Dr. Osei calls the plants by their full taxonomic names. It seems mutual.'],
    engineer: [
      'Kazuki fixed the thing. Kazuki made the thing. We are ahead.',
      'He has not explained the second sandwich. I have stopped asking.'],
    medic: [
      'Dr. Vasquez is calm in emergencies. I find this upsetting, in a good way.',
      'Their hands do not shake. Everything else does.'],
    pilot: [
      'Lindqvist is confident. Lindqvist is, on balance, correct.',
      'He has a story about this. Please do not encourage it.'],
    chef: [
      'Reyes cooked. The crew is civil again.',
      'The spice budget for one meal exceeded the monthly allowance.'],
    diplomat: [
      'Hargrove waits. Hargrove has been waiting. It is his job.',
      'Two factions met. One of them left smiling.'],
    xenobiologist: [
      'Dr. Tanaka logged a new species. We are not at a destination yet.',
      'She identified the ship. It is, apparently, habitat.'],
    captain: [
      'The captain is certain. This is correlated with outcomes only sometimes.',
      'A plan was announced. The crew applauded. The plan was optimistic.'],
  };

  // Safe-dismiss line pool (safe dropoff — no flavor pool exists for
  // non-lethal departures; the crew_epitaphs pool is deaths only).
  const DISMISS_LINES = [
    '[Name] steps off at the dock with one bag and no speech. The airlock closes politely.',
    '[Name] has been released from the manifest. The manifest recovers quickly. The crew, less so.',
    '[Name] is now somebody else\'s specialist. The bunk is already suspiciously tidy.',
  ];

  // Flavour hint under the bio — the demo's register (demo-crew CREW[].hint:
  // Osei's and Tanaka's lines are the demo's own; the demo's other hints
  // were mechanics, so their flavour is authored here in the same voice).
  // {ai} = the active AI's name; {botanist} = whoever holds the role.
  const HINT_LINES = {
    botanist:      'Argues with {ai} about soil chemistry. Loses, politely.',
    xenobiologist: 'Argues with {botanist} about whether the new thing is a plant.',
    engineer:      'Talks to the reactor in a low voice. The reactor seems to listen.',
    medic:         'Counts the medkits twice a day. Has never once been reassured.',
    pilot:         'Names every maneuver after himself. Most of them work.',
    chef:          'Keeps a spice rack nobody is allowed to alphabetize.',
    diplomat:      'Has a toast ready for every species in the catalog. Has given none of them.',
    captain:       'Signs every form put in front of them. Reads most of them.',
  };
  function hintLine(key) {
    const t = HINT_LINES[key];
    if (!t) return '';
    const ai = String(STATE.activeAI || 'the ship computer').toUpperCase();
    const bot = STATE.crew.includes('botanist') && key !== 'botanist' ? crewNameOf('botanist') : 'anyone nearby';
    return t.replace('{ai}', ai).replace('{botanist}', bot);
  }

  // Monitored statuses — the demo's panel, holding only conditions the
  // engine really tracks, each with its real effect (owner rule: nothing
  // decorative). Sick / infected / exhausted / traumatized / radiation
  // had no system behind them and could never fire; malnourished /
  // dehydrated / suffocating are the deprivation counters (index.html
  // DEPRIVATION), shown with the numbers that table applies.
  // (read at render: DEPRIVATION is declared by index.html after this file loads)
  const dep = (res, verb) => {
    const d = DEPRIVATION[res];
    return '−' + d.hp + ' HP & −' + d.morale + ' morale a day · ' + d.failAfter + ' days = ' + verb;
  };
  const MONITORED_STATUSES = [
    { id: 'wounded',            name: 'Wounded',            kind: 'critical', effect: 'Active skill disabled · passive halved' },
    // Per-crew morale (owner ruling 15): this member's own morale.
    { id: 'morale_crisis',      name: 'Morale crisis',      kind: 'critical', effect: 'Morale under ' + MORALE_CRISIS + ' · at 0 they walk off at the next station' },
    { id: 'deserting',          name: 'Deserting',          kind: 'critical', effect: 'Needs ' + MORALE_CRISIS + ' to stay · walks off at the next station' },
    { id: 'malnourished',       name: 'Malnourished',       kind: 'negative', get effect() { return dep('food', 'starvation'); } },
    { id: 'dehydrated',         name: 'Dehydrated',         kind: 'negative', get effect() { return dep('water', 'dehydration'); } },
    { id: 'suffocating',        name: 'Suffocating',        kind: 'critical', get effect() { return dep('o2', 'suffocation'); } },
    { id: 'pending_crisis',     name: 'Pending crisis',     kind: 'critical', effect: 'Untreated by next station → follow-up event' },
  ];


  // HEALTH-driven glow stops — growbay's HEALTH_STOPS (demo copy).
  const GLOW_STOPS = [
    { p: 0,   c: [204, 51,  51 ] },
    { p: 25,  c: [224, 120, 52 ] },
    { p: 50,  c: [216, 192, 68 ] },
    { p: 75,  c: [133, 210, 96 ] },
    { p: 100, c: [56,  138, 74 ] },
  ];
  function glowRGB(pct) {
    pct = Math.max(0, Math.min(100, pct));
    for (let i = 0; i < GLOW_STOPS.length - 1; i++) {
      const a = GLOW_STOPS[i], b = GLOW_STOPS[i + 1];
      if (pct <= b.p) {
        const t = (pct - a.p) / (b.p - a.p);
        return [0, 1, 2].map(j => Math.round(a.c[j] + (b.c[j] - a.c[j]) * t));
      }
    }
    return GLOW_STOPS[GLOW_STOPS.length - 1].c.slice();
  }

  const AI_SPRITE = { aria: 'sprites/interface/AI/aria.png', marv: 'sprites/interface/AI/marv.png', rex: 'sprites/interface/AI/rex.png', chip: 'sprites/interface/AI/chip.png', ajoy: 'sprites/interface/AI/ajoy.png' };

  let mounted = false;
  let cur = null;             // current member: role string or 'captain'
  let pendingEpitaph = null;  // {role} while the epitaph overlay is up
  let departing = false;      // animation in flight — block interaction

  function rosterOf(role) {
    return (MOD.crew_roster || []).find(c => c.role === role) || null;
  }
  /* Sentence split for the epitaph card (one sentence per line, dry OT
     rhythm). A terminator only ends a sentence when whitespace and a new
     sentence follow it, outside quotes, and not after a title — "Dr.
     Osei" and "'how hard can it be.'" stay whole (the demo's
     /[^.!?]+[.!?]+/ split at every period). */
  const TITLES = /(?:^|[\s(])(?:Dr|Mr|Mrs|Ms|Mx|St|Capt|Lt|Sgt|Cmdr|Prof|Jr|Sr|No|vs|etc|e\.g|i\.e)$/i;
  function splitSentences(text) {
    const out = [];
    let start = 0, quote = null;
    const OPEN = { '"': '"', '\u201c': '\u201d', "'": "'", '\u2018': '\u2019' };
    for (let i = 0; i < text.length; i++) {
      const c = text[i], prev = text[i - 1] || ' ', next = text[i + 1] || ' ';
      if (quote) {
        // A closing quote: the matching mark not inside a word (it's/they're).
        if (c === quote && !(/\w/.test(prev) && /\w/.test(next))) { quote = null; continue; }
        // A terminator the quote closes on ('… be.' We …) can end the
        // sentence; one mid-quote ("Go. Now.") can't.
        if (!(/[.!?]/.test(c) && next === quote)) continue;
        quote = null;
      }
      if (OPEN[c] && /[\s(\[]/.test(prev) && !/\s/.test(next)) { quote = OPEN[c]; continue; }
      if (!/[.!?]/.test(c)) continue;
      let j = i + 1;
      while (j < text.length && /[.!?"'\u201d\u2019)\]]/.test(text[j])) j++;
      if (j < text.length && !/\s/.test(text[j])) continue;          // 3.5, U.S.
      const after = text.slice(j).trimStart().charAt(0);
      if (after && !/[A-Z0-9"'\u201c\u2018(\[]/.test(after)) continue; // "Go. Now." and left.
      if (c === '.' && TITLES.test(text.slice(start, i))) continue;   // Dr. Osei
      out.push(text.slice(start, j).trim());
      start = j;
      i = j - 1;
    }
    if (text.slice(start).trim()) out.push(text.slice(start).trim());
    return out.filter(Boolean);
  }

  // Demo CREW_ORDER: the crew in roster order, the captain last.
  function memberList() {
    const l = STATE.crew.slice();
    if (STATE.captain) l.push('captain');
    return l;
  }
  function isOpen() {
    const ov = $('overlay-crew');
    return !!(ov && ov.classList.contains('active'));
  }

  // Safe dropoff — demo's station / allied_ship / habitable_world maps
  // onto engine node types: station + planet (habitable orbit). All
  // other node types (asteroid_field, derelict, nebula, void, anomaly,
  // fork, deep space) have no safe exit — the airlock does.
  function canDismissSafely() {
    const node = STATE.byId && STATE.byId[STATE.currentId];
    return !!node && (node.node_type === 'station' || node.node_type === 'planet');
  }

  // ── Mount (once) ───────────────────────────────────────────────
  function mount() {
    if (mounted) return;
    mounted = true;
    $('crewdetail-root').innerHTML =
      '<div id="cd-backdrop"></div>' +
      '<div id="cd-modal">' +
        '<div class="cd-header">' +
          '<span class="cd-title">CREW</span>' +
          '<div class="cd-subtitle"><span class="crew-name-banner" id="cd-name-banner"></span><span class="dot"> · </span><span id="cd-role-banner"></span></div>' +
          '<button class="cd-close" id="cd-close-btn">X</button>' +
        '</div>' +
        '<div class="cd-body">' +
          '<div class="cd-top">' +
            '<div class="cd-portrait-box">' +
              '<div class="cd-glow" id="cd-glow"></div>' +
              '<div class="cd-portrait fallback" id="cd-portrait">👤</div>' +
              '<div class="cd-spark-field" id="cd-spark-field"></div>' +
              '<button class="cd-nav prev" id="cd-nav-prev" aria-label="Previous crew">&#9664;</button>' +
              '<button class="cd-nav next" id="cd-nav-next" aria-label="Next crew">&#9654;</button>' +
            '</div>' +
            '<div class="cd-ident">' +
              '<div class="cd-name" id="cd-name"></div>' +
              '<div class="cd-role"><span id="cd-role-text"></span><span class="dot"> · </span><span class="bg-tag" id="cd-bg-tag"></span></div>' +
              '<div class="cd-divider"></div>' +
              '<div class="cd-stats">' +
                '<div class="cd-stat-row hp"><span class="cd-stat-label">HEALTH</span><div class="cd-stat-track"><div class="cd-stat-fill" id="cd-stat-hp-fill"></div></div><span class="cd-stat-value" id="cd-stat-hp-val"></span></div>' +
                '<div class="cd-stat-row mo"><span class="cd-stat-label">MORALE</span><div class="cd-stat-track"><div class="cd-stat-fill" id="cd-stat-mo-fill"></div></div><span class="cd-stat-value" id="cd-stat-mo-val"></span></div>' +
              '</div>' +
              '<div class="cd-divider"></div>' +
              '<div class="cd-bio" id="cd-bio"></div>' +
            '</div>' +
          '</div>' +
          '<div class="cd-status">' +
            '<div class="cd-status-col"><div class="cd-status-title">STATUS EFFECTS</div><div class="cd-status-active" id="cd-status-active"></div></div>' +
            '<div class="cd-status-col-divider"></div>' +
            '<div class="cd-status-col"><div class="cd-status-title">MONITORED</div><div id="cd-status-monitored"></div></div>' +
          '</div>' +
          '<div class="cd-skills">' +
            '<div class="cd-skill-card" id="cd-passive-card">' +
              '<div class="cd-skill-title"><span class="kind">PASSIVE</span><span>ALWAYS ON</span></div>' +
              '<div class="cd-skill-name" id="cd-passive-name"></div>' +
              '<div class="cd-skill-desc" id="cd-passive-desc"></div>' +
              '<div class="cd-skill-meta"><span class="warn hidden" id="cd-passive-warn">Injury: effect halved.</span></div>' +
            '</div>' +
            '<div class="cd-skill-card cd-active-card" id="cd-active-card">' +
              '<div class="cd-skill-title"><span class="kind">ACTIVE</span><span id="cd-active-cost"></span></div>' +
              '<div class="cd-skill-name" id="cd-active-name"></div>' +
              '<div class="cd-skill-desc" id="cd-active-desc"></div>' +
              '<div class="cd-active-action"><span class="cd-active-uses" id="cd-active-uses"></span><button class="cd-active-btn" id="cd-active-btn">USE</button></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="cd-footer">' +
          '<button class="cd-dismiss-btn" id="cd-dismiss-btn">Dismiss Crew</button>' +
          '<div class="cd-aria"><span class="cd-aria-icon" id="cd-ai-icon"></span><span class="cd-aria-name" id="cd-ai-name"></span><span class="cd-aria-text" id="cd-ai-text"></span></div>' +
        '</div>' +
        '<div class="cd-epitaph" id="cd-epitaph">' +
          '<div class="cd-epitaph-rule">── — ──</div>' +
          '<div class="cd-epitaph-name" id="cd-epitaph-name"></div>' +
          '<div class="cd-epitaph-line" id="cd-epitaph-line"></div>' +
          '<div class="cd-epitaph-rule">── — ──</div>' +
          '<div class="cd-epitaph-hint">Click anywhere, or press Enter.</div>' +
        '</div>' +
      '</div>' +
      '<div id="cd-confirm-backdrop"></div>' +
      '<div id="cd-confirm">' +
        '<div class="cd-confirm-title" id="cd-confirm-title"></div>' +
        '<div class="cd-confirm-body" id="cd-confirm-body"></div>' +
        '<div class="cd-confirm-actions">' +
          '<button class="cd-confirm-btn" id="cd-confirm-cancel">Cancel</button>' +
          '<button class="cd-confirm-btn danger" id="cd-confirm-ok">Confirm</button>' +
        '</div>' +
      '</div>';

    $('cd-backdrop').addEventListener('click', closeCrewDetail);
    $('cd-close-btn').addEventListener('click', closeCrewDetail);
    $('cd-nav-prev').addEventListener('click', () => cycleCrew(-1));
    $('cd-nav-next').addEventListener('click', () => cycleCrew(1));
    $('cd-active-btn').addEventListener('click', useActive);
    $('cd-dismiss-btn').addEventListener('click', openConfirm);
    $('cd-confirm-cancel').addEventListener('click', closeConfirm);
    $('cd-confirm-backdrop').addEventListener('click', closeConfirm);
    $('cd-confirm-ok').addEventListener('click', confirmDismiss);
    $('cd-epitaph').addEventListener('click', closeEpitaph);
  }

  // ── Active-skill mapping — roster active_skill.effect → engine hook.
  // Each returns { ok, log } or { ok:false, refusal }. Effects that
  // change resources call renderHUD + checkFailure at the call site.
  // The numbers come from crew_roster.json active_skill.effect (ruling 75:
  // one source of truth, as for captains and AIs; lint_modules checks
  // them), and the names from crewNameOf (a joined stowaway keeps theirs).
  const skillEffect = role => (((MOD.crew_roster || []).find(c => c.role === role) || {}).active_skill || {}).effect || {};
  const SKILL_EFFECTS = {
    // Greenhouse Protocol — effect {crop_health: 15} → STATE.cropGrowth.
    botanist() {
      const cg = STATE.cropGrowth, who = crewNameOf('botanist'), gain = skillEffect('botanist').crop_health;
      if (!STATE.crop || !cg) return { ok: false, refusal: 'No crop aboard to stabilize.' };
      if (cg.health <= 0) return { ok: false, refusal: 'The crop is past stabilizing. ' + who + ' declines to discuss it.' };
      if (cg.health >= 100) return { ok: false, refusal: 'The crop is at full health. ' + who + ' is quietly proud.' };
      const h0 = cg.health;
      cg.health = Math.min(100, cg.health + gain);
      noteCropSwing(cg.health - h0); // the botanist minds the crop (ruling 57)
      return { ok: true, log: 'GREENHOUSE PROTOCOL — ' + who + ' stabilizes the crop (+' + (cg.health - h0) + ' health). The plants seem grateful, botanically speaking.' };
    },
    // Emergency Patch — effect {hull_damage_prevented: 1} → arms a run
    // flag consumed by applyOutcomeEffects' hull-damage branch.
    engineer() {
      if (STATE.flags.has('emergency_patch_armed')) return { ok: false, refusal: 'A patch is already in place. ' + crewNameOf('engineer') + ' sees no reason to waste another.' };
      STATE.flags.add('emergency_patch_armed');
      return { ok: true, log: 'EMERGENCY PATCH — ' + crewNameOf('engineer') + ' rigs a preemptive hull patch. The next hull damage event will be absorbed.' };
    },
    // Treatment — effect {heal_crew: 1} → restore the worst-injured
    // person aboard (the captain too — owner ruling 30) to healthy (100
    // HP). Like MEDBAY, treatment closes a delayed wound's pending crisis
    // too, so a healed crewmate never still reads "Pending crisis".
    medic() {
      let worst = null, worstHp = 100;
      for (const r of peopleAboard()) {
        const hp = hpOf(r);
        if (hp < worstHp) { worst = r; worstHp = hp; }
      }
      if (!worst || worstHp >= 100) return { ok: false, refusal: 'Nobody is injured. ' + crewNameOf('medic') + ' remains anxious anyway.' };
      setHP(worst, 100);
      delete crewPendingOf()[worst];
      const name = personName(worst);
      return { ok: true, log: 'TREATMENT — ' + crewNameOf('medic') + ' patches up ' + name + ' (restored to full health). Do not ask about the residency.' };
    },
    // Push Engines — effect {skip_node: true, fuel_cost_multiplier: 2}.
    // Now that travel has a real per-leg fuel line item (Restoration
    // item 5's standing orders), "double fuel" means exactly that: the
    // skill pre-burns one extra leg's worth of fuel at the current pace
    // (travelTo() then charges the normal 1× on the flown leg — 2×
    // total, per the authored fuel_cost_multiplier). Only fires with
    // exactly one route forward that isn't the arrival node.
    pilot() {
      const nextIds = [...nextAvailableNodes()];
      if (nextIds.length !== 1) return { ok: false, refusal: nextIds.length === 0 ? 'No route forward to push toward.' : 'The route forks ahead — pick a heading first.' };
      const next = STATE.byId[nextIds[0]];
      const isArrival = next && next.connects_to && (Array.isArray(next.connects_to) ? next.connects_to.length === 0 : Object.keys(next.connects_to).length === 0);
      if (isArrival) return { ok: false, refusal: 'That is the destination. ' + crewNameOf('pilot') + ' refuses to skip the ending.' };
      const legFuel = legTravelCost().fuel;
      if (STATE.resources.fuel < legFuel * 2) return { ok: false, refusal: 'Not enough fuel to burn double. ' + crewNameOf('pilot') + ' keeps the tally private.' };
      STATE.resources.fuel = Math.max(0, STATE.resources.fuel - legFuel);
      return { ok: true, log: 'PUSH ENGINES — ' + crewNameOf('pilot') + ' burns double fuel for the leg (−' + (legFuel * 2) + ' total) and blows straight past ' + ((next && next.name) || 'the next stop') + '. Statistically correct, this time.', skipTo: nextIds[0] };
    },
    // Special Meal — effect {morale: 10, food_cost: 5} — every crew member.
    chef() {
      const who = crewNameOf('chef'), e = skillEffect('chef'), cost = e.food_cost, lift = e.morale;
      if (STATE.resources.food < cost) return { ok: false, refusal: 'Not enough food for a special meal. ' + who + ' takes this personally.' };
      if (STATE.crew.every(r => crewMoraleOf(r) >= 100)) return { ok: false, refusal: 'Everyone is already in top spirits. ' + who + ' saves the good stuff.' };
      STATE.resources.food = Math.max(0, STATE.resources.food - cost);
      addCrewMorale(lift);
      return { ok: true, log: 'SPECIAL MEAL — ' + who + ' cooks the good stuff (−' + cost + ' food, +' + lift + ' morale). The crew is civil again.' };
    },
    // Field Analysis — effect {reveal_biological_properties: true}.
    // Examines one un-analysed biological/unknown item in cargo and
    // flags it analyzed_<id>: the item's authored `analysis` line then
    // shows in the cargo detail AND replaces the sub-label of any
    // encounter choice that needs/spends that item — the consequence is
    // revealed before the player commits.
    xenobiologist() {
      const defs = MOD.items || [];
      let hit = null, sid = null;
      for (const id of STATE.items) {
        const d = defs.find(x => { const s = x.id && x.id.replace(/^item_/, '').replace(/_\d+$/, ''); return s === id; });
        if (!d || !d.analysis) continue;
        if (!(d.tags || []).some(t => ['biological', 'alien', 'unknown', 'questionable', 'curiosity'].includes(t))) continue;
        if (STATE.flags.has('analyzed_' + id)) continue;
        hit = d; sid = id; break;
      }
      if (!hit) return { ok: false, refusal: 'Nothing unanalyzed and biological in the hold. Dr. Tanaka is visibly disappointed.' };
      STATE.flags.add('analyzed_' + sid);
      return { ok: true, log: 'FIELD ANALYSIS — Dr. Tanaka examines the ' + hit.name + ': ' + hit.analysis + ' (Finding filed in cargo; relevant choices now show it.)' };
    },
    // Negotiation — effect {unlock_peaceful_resolution: true}. Arms
    // negotiation_prepared, spent by whichever comes first: an "Invoke
    // the prepared terms" choice in a hostile hail (pirate_001,
    // boarding_001, general pirate tribute — free, clean passage) or
    // the next station market (−15%, the skill's other authored line).
    diplomat() {
      if (STATE.flags.has('negotiation_prepared')) return { ok: false, refusal: crewNameOf('diplomat') + ' has already prepared the ground. Patience.' };
      STATE.flags.add('negotiation_prepared');
      return { ok: true, log: 'NEGOTIATION — ' + crewNameOf('diplomat') + ' works the channels ahead. The next hostile hail can be settled on prepared terms, or the next trader sees reason (up to 15% off; no trader sells below what they buy at). Whichever comes first.' };
    },
  };

  const SKILL_COST_TAG = { chef: 'COST: 5 FOOD', pilot: 'COST: DOUBLE FUEL' };

  // Skill lines and quips name the roster crew ("Dr. Osei"); a joined
  // stowaway holding the role keeps their own name (index.html crewNameOf).
  function liveNames(str) {
    if (!str) return str;
    for (const c of (MOD.crew_roster || [])) {
      const idn = crewIdentityOf(c.role);
      if (!idn || !c.name) continue;
      const bare = c.name.replace(/^Dr\.\s+/, '');
      str = str.split(c.name).join(idn.name);
      if (bare !== c.name) str = str.replace(new RegExp('\\b' + bare + '\\b', 'g'), idn.name);
    }
    return str;
  }

  // ── Render ─────────────────────────────────────────────────────
  function memberData(key) {
    if (key === 'captain') {
      const bg = CAPTAIN_BG[STATE.captain] || { name: STATE.captain || 'Captain', stat: '', desc: '', flavor: '' };
      return {
        key, isCaptain: true, crewId: 'captain', emoji: CD_ROLE_EMOJI.captain,
        name: 'Captain', role: 'Captain', bgTag: bg.name,
        bio: bg.flavor || bg.desc, hint: hintLine('captain'),
        passiveName: bg.name + ' Background', passiveDesc: (bg.stat ? window.setupLiveStat('captain', { id: STATE.captain, stat: bg.stat }) + ' — ' : '') + bg.desc,
        active: null,
      };
    }
    const r = rosterOf(key) || {};
    // A joined stowaway holds the role (skills, passive) but not the
    // roster member's identity — their own name/story, and their own
    // sheet once delivered (else the emoji portrait; ruling 126).
    const idn = crewIdentityOf(key);
    return {
      key, isCaptain: false, crewId: crewSpriteIdOf(key), emoji: CD_ROLE_EMOJI[key] || '👤',
      name: idn ? idn.name : (r.name || key), role: key.charAt(0).toUpperCase() + key.slice(1), bgTag: idn ? (idn.origin === 'rescued' ? 'Rescued' : 'Stowaway') : 'Crew', // a rescued survivor isn't a stowaway
      bio: idn ? idn.story : (r.bio || ''), hint: idn ? '' : hintLine(key),
      passiveName: PASSIVE_NAME[key] || 'Passive',
      passiveDesc: (r.passive_skill && r.passive_skill.description) || '',
      active: r.active_skill || null,
    };
  }

  // What a wound really does to the captain (owner ruling 29; index.html
  // captainHandsEffort / growbay tenderOf): the background keeps its half
  // strength, the captain's own hands count half. Said without the points
  // (ruling 146: no hands score anywhere; the tooltip says "you (hurt)").
  function captainWoundEffect() {
    return 'Half help on hands-on jobs' + (STATE.captain === 'botanist' ? ' · tending halved' : '');
  }
  function computeStatuses(hp, mo, role) {
    const fired = new Set();
    const active = [];
    if (hp < CREW_WOUNDED_HP) {
      fired.add('wounded');
      active.push(role === 'captain' ? Object.assign({}, MONITORED_STATUSES[0], { effect: captainWoundEffect() }) : MONITORED_STATUSES[0]);
    }
    // Delayed-severity wound awaiting treatment (index.html crewPendingOf).
    if (role && STATE.crewPending && STATE.crewPending[role]) {
      fired.add('pending_crisis'); active.push(MONITORED_STATUSES.find(s => s.id === 'pending_crisis'));
    }
    // The captain has no morale (mo null): neither status applies.
    // Warned at 0, they walk unless back to MORALE_CRISIS (owner 2026-10-12).
    if (mo != null && role && crewDeserting(role)) { fired.add('deserting'); fired.add('morale_crisis'); active.push(MONITORED_STATUSES.find(s => s.id === 'deserting')); }
    else if (mo != null && mo < MORALE_CRISIS) { fired.add('morale_crisis'); active.push(MONITORED_STATUSES.find(s => s.id === 'morale_crisis')); }
    if (mo == null) { fired.add('morale_crisis'); fired.add('deserting'); } // not monitored for the captain either
    // What their own role concern did last (ruling 57) — why their morale
    // moved apart from the crew's.
    const why = mo != null && role ? crewMoraleWhy(role) : '';
    if (why) active.push({ id: 'concern', name: 'On their mind', kind: crewMoraleWhyLifts(role) ? 'positive' : 'negative', effect: why.charAt(0).toUpperCase() + why.slice(1) });
    // Ship-wide deprivation: everyone aboard goes without.
    const dpv = STATE.deprived || {};
    for (const [res, id] of [['food', 'malnourished'], ['water', 'dehydrated'], ['o2', 'suffocating']]) {
      if (dpv[res] > 0) { fired.add(id); const st = MONITORED_STATUSES.find(s => s.id === id); active.push(Object.assign({}, st, { name: st.name + ' · day ' + dpv[res] })); }
    }
    return { active, monitored: MONITORED_STATUSES.filter(s => !fired.has(s.id)) };
  }

  function loadPortrait(m) {
    const el = $('cd-portrait');
    el.classList.remove('anim-dismiss', 'anim-jettison');
    probeCrewSprite(m.crewId, ok => {
      if (ok) {
        el.classList.remove('fallback');
        el.textContent = '';
        applyCrewPortrait(el, m.crewId, 192, 192);
      } else {
        el.classList.add('fallback');
        el.querySelectorAll('.cd-portrait-sprite').forEach(n => n.remove());
        el.textContent = m.emoji;
      }
    });
  }

  function render() {
    const m = memberData(cur);
    // Real HP — the captain's own too (owner ruling 29).
    const hp = Math.round(hpOf(m.key));
    // Their own morale (owner ruling 15); the captain has none — no row.
    // HUD rounding (index.html crewMoraleAvg): anything above 0 reads at
    // least 1, so "0" means exactly the value that walks off.
    const moRaw = m.isCaptain ? null : crewMoraleOf(m.key);
    const mo = moRaw == null ? null : (moRaw > 0 ? Math.max(1, Math.round(moRaw)) : 0);

    $('cd-name-banner').textContent = m.name.toUpperCase();
    // The captain's banner names the background ("CAPTAIN · ENGINEER"), not "CAPTAIN · CAPTAIN".
    $('cd-role-banner').textContent = (m.isCaptain ? m.bgTag : m.role).toUpperCase();
    $('cd-name').textContent = m.name.toUpperCase();
    $('cd-role-text').textContent = m.role;
    $('cd-bg-tag').textContent = m.bgTag;
    const bioEl = $('cd-bio');
    bioEl.textContent = m.bio;
    if (m.hint) {
      const hint = document.createElement('span');
      hint.className = 'hint';
      hint.textContent = m.hint;
      bioEl.appendChild(hint);
    }
    $('cd-modal').classList.toggle('captain-mode', m.isCaptain);

    loadPortrait(m);

    // Stats + HP-driven glow (bar fill tracks the same hue).
    $('cd-stat-hp-fill').style.width = hp + '%';
    $('cd-stat-hp-val').textContent = hp;
    $('cd-stat-mo-fill').parentNode.parentNode.style.display = mo == null ? 'none' : '';
    $('cd-stat-mo-fill').style.width = (mo || 0) + '%';
    $('cd-stat-mo-val').textContent = mo == null ? '' : mo;
    // The row's hover is the crew strip's MO bar's.
    $('cd-stat-mo-fill').parentNode.parentNode.title = mo == null ? '' : crewMoraleTip(m.key);
    const rgb = glowRGB(hp);
    $('overlay-crew').style.setProperty('--cdw-glow-color', rgb.join(','));
    $('cd-stat-hp-fill').style.background = 'rgb(' + rgb.join(',') + ')';

    // Status band
    const { active, monitored } = computeStatuses(hp, moRaw, cur);
    const activeEl = $('cd-status-active');
    const monEl = $('cd-status-monitored');
    activeEl.innerHTML = '';
    monEl.innerHTML = '';
    if (!active.length) {
      const row = document.createElement('div');
      row.className = 'cd-status-row nominal';
      row.innerHTML = '<span class="s-name">No active effects. Nominal.</span>';
      activeEl.appendChild(row);
    } else {
      for (const s of active) {
        const row = document.createElement('div');
        row.className = 'cd-status-row ' + s.kind;
        row.innerHTML = '<span class="s-name">' + s.name + '</span><span class="s-eff">' + s.effect + '</span>';
        row.title = s.name + ' — ' + s.effect; // the whole effect (the row ellipsises a long one)
        activeEl.appendChild(row);
      }
    }
    for (const s of monitored) {
      const row = document.createElement('div');
      row.className = 'cd-status-row stub';
      row.innerHTML = '<span class="s-name">· ' + s.name + '</span><span class="s-eff">—</span>';
      monEl.appendChild(row);
    }
    const isWounded = active.some(s => s.id === 'wounded');

    // Passive card
    $('cd-passive-name').textContent = m.passiveName.toUpperCase();
    $('cd-passive-desc').textContent = m.passiveDesc;
    $('cd-passive-card').title = m.passiveName + '\n\n' + m.passiveDesc + '\n\n' + (m.isCaptain
      ? 'Always on, at half a specialist\'s strength — a wound doesn\'t change it.'
      : 'Always on. Halved if this crew is injured.');
    // The captain's background isn't halved by a wound (captainWoundEffect).
    $('cd-passive-warn').classList.toggle('hidden', !isWounded || m.isCaptain);

    // Active card + charge state
    if (m.active) {
      ensureCrewSkillCharges();
      const max = m.active.uses_per_leg || 1;
      const uses = (STATE.crewSkillCharges && (m.key in STATE.crewSkillCharges)) ? STATE.crewSkillCharges[m.key] : max;
      const rechargeNote = (m.active.recharges_at === 'station') ? 'RECHARGES AT STATION' : 'RECHARGES EACH LEG';
      $('cd-active-name').textContent = (m.active.name || 'Active Skill').toUpperCase();
      $('cd-active-desc').textContent = m.active.description || '';
      $('cd-active-cost').textContent = SKILL_COST_TAG[m.key] || 'NO COST';
      $('cd-active-card').title = (m.active.name || '') + '\n\n' + (m.active.description || '') +
        '\nCost: ' + (SKILL_COST_TAG[m.key] ? SKILL_COST_TAG[m.key].replace(/^COST:\s*/, '').toLowerCase() : 'none') +
        '\nUses: ' + max + ' between stations · recharges at the next ' + (m.active.recharges_at || 'station') + '.' +
        (isWounded ? '\n\nDisabled while wounded.' : '');
      const btn = $('cd-active-btn');
      const usesEl = $('cd-active-uses');
      btn.classList.remove('locked');
      usesEl.classList.remove('exhausted', 'locked');
      if (isWounded) {
        btn.classList.add('locked');
        btn.textContent = 'UNAVAILABLE';
        usesEl.classList.add('locked');
        usesEl.innerHTML = 'Injured — skill disabled until treated.';
      } else if (uses <= 0) {
        btn.classList.add('locked');
        btn.textContent = 'USE · EXHAUSTED';
        usesEl.classList.add('exhausted');
        usesEl.innerHTML = '<strong>0</strong> / ' + max + ' USES · ' + rechargeNote;
      } else {
        btn.textContent = 'USE';
        usesEl.innerHTML = '<strong>' + uses + '</strong> / ' + max + ' USES · ' + rechargeNote;
      }
    }

    // Footer — active AI + per-crew quip; dismiss/jettison branch.
    const ai = STATE.activeAI || 'marv';
    $('cd-ai-icon').style.backgroundImage = "url('" + (AI_SPRITE[ai] || AI_SPRITE.marv) + "')";
    $('cd-ai-name').textContent = ai.toUpperCase() + ':';
    const quips = CD_QUIPS[m.isCaptain ? 'captain' : m.key] || CD_QUIPS.captain;
    setAiText(liveNames(quips[Math.floor(Math.random() * quips.length)]), false);
    const dBtn = $('cd-dismiss-btn');
    if (!m.isCaptain) {
      const safe = canDismissSafely();
      dBtn.textContent = safe ? 'Dismiss Crew' : 'Jettison Crew';
      dBtn.classList.toggle('jettison', !safe);
    }

    // Chevrons always sit in the portrait box (demo-crew); with nobody
    // to cycle to (a solo captain) they stay but go inert.
    const many = memberList().length > 1;
    for (const id of ['cd-nav-prev', 'cd-nav-next']) {
      $(id).style.display = '';
      $(id).disabled = !many;
      $(id).classList.toggle('inert', !many);
    }
  }

  // narration: the line isn't the AI speaking (a skill's result, "GREENHOUSE
  // PROTOCOL — Dr. Osei stabilizes…") — no AI chip or avatar beside it. A
  // line that names its own AI keeps the avatar but drops the "NAME:" chip
  // (ruling 32, index.html namesTheAI).
  function setAiText(text, refusal, narration) {
    const el = $('cd-ai-text');
    el.textContent = text;
    el.classList.toggle('refusal', !!refusal);
    $('cd-ai-name').style.display = narration || namesTheAI(String(text || '')) ? 'none' : '';
    $('cd-ai-icon').style.display = narration ? 'none' : '';
  }

  // ── Open / close / cycle ───────────────────────────────────────
  function openCrewDetail(role) {
    mount();
    ensureCrewSkillCharges();
    const list = memberList();
    if (!list.length) return;
    cur = list.includes(role) ? role : list[0];
    pendingEpitaph = null;
    departing = false;
    $('cd-epitaph').classList.remove('visible');
    $('overlay-crew').classList.remove('confirm-open');
    showOverlay('overlay-crew');
    render();
  }

  function closeCrewDetail() {
    if (departing || pendingEpitaph) return; // finish the departure beat first
    $('overlay-crew').classList.remove('confirm-open');
    hideOverlay('overlay-crew');
  }

  function cycleCrew(delta) {
    if (departing) return;
    const list = memberList();
    if (!list.length) { closeCrewDetail(); return; }
    const i = list.indexOf(cur);
    cur = list[(((i < 0 ? 0 : i) + delta) % list.length + list.length) % list.length];
    render();
  }

  // ── USE ────────────────────────────────────────────────────────
  function useActive(sure) {
    if (departing || cur === 'captain') return;
    const m = memberData(cur);
    if (!m.active) return;
    const hp = crewHPOf(cur);
    if (hp < CREW_WOUNDED_HP) return; // wounded — button is locked anyway
    ensureCrewSkillCharges();
    const uses = STATE.crewSkillCharges[cur] || 0;
    if (uses <= 0) return;
    const fx = SKILL_EFFECTS[cur];
    if (!fx) return;
    // Push Engines flies past a stop: a warrant's target there is said first (ruling 155).
    const by = cur === 'pilot' && sure !== true && [...nextAvailableNodes()], lost = by && by.length === 1 && Bounty.warning(by[0], { skip: true });
    if (lost) { Bounty.ask(lost).then(yes => { if (yes) useActive(true); }); return; }
    const res = fx();
    if (res.log) res.log = liveNames(res.log);
    if (!res.ok) { setAiText(liveNames(res.refusal), true); return; }
    STATE.crewSkillCharges[cur] = uses - 1;
    pushCruiseLog('◆ ' + res.log);
    renderHUD();
    if (checkFailure()) return; // pilot fuel burn can empty the tank
    if (res.skipTo) {
      // Push Engines — leave the dossier and jump the node, no event.
      hideOverlay('overlay-crew');
      travelTo(res.skipTo, { skipEvent: true });
      return;
    }
    renderCruise();
    render();
    setAiText(res.log, false, true); // the skill result, not the AI speaking
  }

  // ── Dismiss / Jettison ─────────────────────────────────────────
  function openConfirm() {
    if (departing || cur === 'captain') return;
    const m = memberData(cur);
    if (canDismissSafely()) {
      $('cd-confirm-title').textContent = 'DISMISS CREW';
      $('cd-confirm-body').innerHTML = 'Dismiss <strong>' + m.name + '</strong> from the crew? ' +
        'They are not coming back.<br><br><em>Current stop allows a safe goodbye.</em>';
    } else {
      $('cd-confirm-title').textContent = 'JETTISON CREW';
      $('cd-confirm-body').innerHTML = 'No station. No friendly ship. Not even an obliging asteroid.<br><br>' +
        'The airlock, however, remains fully operational. <strong>' + m.name + '</strong> will not.<br><br>' +
        '<em>The universe files no objection. It rarely does.</em>';
    }
    $('overlay-crew').classList.add('confirm-open');
  }
  function closeConfirm() { $('overlay-crew').classList.remove('confirm-open'); }

  function spawnSparks(count, opts) {
    const field = $('cd-spark-field');
    if (!field) return;
    opts = opts || {};
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'cd-spark' + (opts.center ? ' center' : '');
      const sx = (Math.random() - 0.5) * (opts.center ? 200 : 140);
      const sy = opts.center ? (Math.random() - 0.35) * 180 : (-30 - Math.random() * 100);
      const sz = (opts.center ? 4 : 2) + Math.random() * (opts.center ? 10 : 6);
      const delay = Math.random() * (opts.center ? 180 : 220);
      s.style.setProperty('--sx', sx + 'px');
      s.style.setProperty('--sy', sy + 'px');
      s.style.setProperty('--sz', sz + 'px');
      s.style.animationDelay = delay + 'ms';
      if (opts.center) s.style.animationDuration = '1400ms';
      field.appendChild(s);
      setTimeout(() => s.remove(), (opts.center ? 1500 : 1100) + delay);
    }
  }

  /* Removes the member from the run — the actual mechanical event.
     Gate consequences (requires_crew choices, passive bonuses, crew-
     count failure) all key off STATE.crew, so the splice is the whole
     story; charges + HP entries go with them. */
  function removeCrew(role, jettisoned) {
    const name = crewNameOf(role);
    // Ship's Log: an airlock death gets the memorial page (read before
    // the identity goes; shipslog.js).
    const memo = jettisoned ? ShipLog.deathEntry(role, '', { cause: 'out the airlock' }) : null;
    // HP, charges, pending, identity, morale and any armed active skill
    // go with them — index.html releaseCrewRole, one place.
    releaseCrewRole(role);
    let line, logLine;
    if (jettisoned) {
      STATE.flags.add('crew_lost');
      // Owner ruling 26: jettisoning the LAST crew member is a solo run,
      // the same as a safe dismissal — the epitaph shows, the captain
      // flies on, no crew_gone (all_crew_dead is not set).
      // The airlock's own epitaphs (demo-crew canon, flavor_pools
      // airlock_epitaphs) — subjectless; the card puts the name above.
      // The general death pool (crew_epitaphs) is the fallback.
      const air = (MOD.flavor && MOD.flavor.airlock_epitaphs) || [];
      const pool = (MOD.flavor && MOD.flavor.crew_epitaphs) || [];
      if (air.length) {
        line = air[Math.floor(Math.random() * air.length)].replaceAll('[Name]', name);
        logLine = name + ', jettisoned. ' + line;
      } else {
        line = pool.length ? pool[Math.floor(Math.random() * pool.length)].replaceAll('[Name]', name)
                           : name + ' has joined the long line of things that used to be indoors.';
      }
    } else {
      line = DISMISS_LINES[Math.floor(Math.random() * DISMISS_LINES.length)].replaceAll('[Name]', name);
    }
    if (memo) {
      memo.text = '◆ ' + (logLine || line);
      memo.expand.text = line + '\n\n' + memo.expand.text;
      pushCruiseLog(memo);
    } else pushCruiseLog('◆ ' + (logLine || line));
    renderHUD();
    return line;
  }

  function confirmDismiss() {
    closeConfirm();
    const role = cur;
    // Demo cycleCrew(1): afterwards the dossier moves on to whoever came
    // after the departed in the roster (wrapping), not back to the captain.
    afterIdx = memberList().indexOf(role);
    const jettison = !canDismissSafely();
    const portraitEl = $('cd-portrait');
    departing = true;
    portraitEl.classList.remove('anim-dismiss', 'anim-jettison');
    void portraitEl.offsetWidth; // restart animation cleanly

    if (jettison) {
      portraitEl.classList.add('anim-jettison');
      setTimeout(() => spawnSparks(18, { center: true }), 1500);
      setTimeout(() => {
        const departedName = crewNameOf(role);
        const line = removeCrew(role, true);
        // A jettison never ends the run (ruling 26); another failure that
        // was already due still does — endRun() strips overlays itself.
        if (checkFailure()) { departing = false; return; }
        pendingEpitaph = { role, name: departedName };
        $('cd-epitaph-name').textContent = pendingEpitaph.name.toUpperCase();
        const lineEl = $('cd-epitaph-line');
        lineEl.textContent = '';
        splitSentences(line).forEach((s, k) => { if (k) lineEl.appendChild(document.createElement('br')); lineEl.appendChild(document.createTextNode(s)); });
        $('cd-epitaph').classList.add('visible');
      }, 2000); // 1500ms spin + 500ms splat beat (demo timing)
    } else {
      portraitEl.classList.add('anim-dismiss');
      setTimeout(() => {
        removeCrew(role, false);
        departing = false;
        if (checkFailure()) return;
        portraitEl.classList.remove('anim-dismiss');
        afterDeparture();
      }, 1060);
    }
  }

  function closeEpitaph() {
    if (!pendingEpitaph) return;
    $('cd-epitaph').classList.remove('visible');
    pendingEpitaph = null;
    // Demo: keep the jettison end-state until the next render swaps
    // the sprite, so the ejected crew's ghost never flashes back.
    setTimeout(() => { departing = false; afterDeparture(); }, 400);
  }

  let afterIdx = -1;
  function afterDeparture() {
    const list = memberList();
    renderCruise();
    if (!list.length) { closeCrewDetail(); return; }
    // The departed member's slot now holds the one after them.
    cur = list.includes(cur) ? cur : list[(afterIdx < 0 ? 0 : afterIdx) % list.length];
    afterIdx = -1;
    render();
  }

  // ── Keyboard — capture phase so ESC never reaches the pause menu
  // while the dossier owns it (same pattern as market.js).
  document.addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (pendingEpitaph) {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { closeEpitaph(); e.preventDefault(); }
      e.stopPropagation();
      return;
    }
    if (departing) { if (e.key === 'Escape') e.stopPropagation(); return; }
    if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      if ($('overlay-crew').classList.contains('confirm-open')) closeConfirm();
      else closeCrewDetail();
      return;
    }
    if (!$('overlay-crew').classList.contains('confirm-open')) {
      if (e.key === 'ArrowLeft')  { cycleCrew(-1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { cycleCrew(1);  e.preventDefault(); }
    }
  }, true);

  Object.assign(window, {
    // engine API
    openCrewDetail,
    // test hooks: tools/tests drive and read these through page.evaluate
    crewEpitaphSentences: splitSentences,
  });
})();
