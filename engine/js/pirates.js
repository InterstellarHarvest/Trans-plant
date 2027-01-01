'use strict';
/* ═══════════════════════════════════════════════════════════════════
   PIRATES — who is out there, when they turn up, what they remember
   (ruling 155). Data: modules/pirates/ (captains.json — the 35
   identities BW-01…35 every pirate source shares; encounters.json — 14
   interceptions and 7 "One last thing" scenes; lines.json; rules.json —
   every number that can be tuned).

   One travel scheduler (Pirates.arrive, called once a stop's own event
   is known): a warrant's quarry first (bounty.js), then the stop's own
   pirate event, then what a HOSTILE lane still owes, then the
   supplemental roll. Never two pirates at a stop. The stop's own event
   is never replaced: it waits in S.queue and plays when the pirates are
   gone. Nothing here rolls twice: every roll is index.html's
   seededRoll on the stop or the contact, so a reload, a scan or a
   reopened screen reads the same answer.

   A contact (S.contact) is plain saved data. Its scene is built from it
   (buildDemand) as an ordinary layered event and registered in EVENTS
   under the script's id, so the encounter renderer, tooltips, the Ship's
   Log and the saves treat it like any other. index.html calls: arrive,
   finale, afterEvent, act, settled, identify, met, restore.
   combat.js calls: fight*, endOutcome.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  const TRAILS = ['lunar', 'mars', 'interstellar'];
  const tr = () => Math.max(0, TRAILS.indexOf(STATE.trail));
  const R = () => MOD.pirate_rules;
  const L = () => MOD.pirate_lines;
  const T = () => R().tiers;
  const ready = () => !!(MOD.pirate_rules && MOD.pirate_captains && MOD.pirate_scenes && MOD.pirate_lines);
  const captain = id => (MOD.pirate_captains || []).find(c => c.id === id) || null;
  const scene = id => (MOD.pirate_scenes || []).find(s => s.id === id) || null;
  const log = t => window.pushCruiseLog(t);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  /* ── The voyage's pirate record (STATE.pirates, saved) ──────────── */
  function fresh() {
    return {
      v: 1, voyage: (STATE.artSeed || 0).toString(36) + '-' + Date.now().toString(36),
      n: 0,             // contacts so far (numbers each one)
      lastMeet: null,   // the leg of the last pirate meeting, whatever it was
      supp: 0,          // supplemental contacts presented
      quietUntil: 0,    // The Scenic Route's paid protection: no supplemental contact up to this leg
      harvest: 0,       // edible harvests brought in this voyage
      hist: {},         // BW id → { met, natural, leg, rel, event, favor }
      retired: {},      // BW id → 'destroyed' | 'captured'
      scenes: [],       // scripts already played
      premises: [],     // premise of each contact, in order
      species: [],      // species of each contact, in order
      hostile: {},      // lane id → { status: 'owed' | 'met' | 'waived', why, reserve }
      turn: {},         // text pools: which line is next
      contact: null, queue: [], fight: null, final: null,
      board: null,      // bounty.js
      done: {},         // receipts: a settlement lands once
      trace: [],        // what the scheduler decided at each stop, and why
    };
  }
  function S() { return STATE.pirates || (STATE.pirates = fresh()); }
  const peek = () => STATE.pirates;
  function once(key) { const s = S(); if (s.done[key]) return false; s.done[key] = 1; return true; }
  function trace(what, why) { const s = S(); s.trace.push([currentStop(), STATE.currentId, what, why || '']); if (s.trace.length > 80) s.trace.shift(); }
  const hist = id => S().hist[id] || null;
  const alive = id => !S().retired[id];
  function touch(id) { const s = S(); return s.hist[id] || (s.hist[id] = { met: 0, natural: 0, leg: null, rel: 'familiar', event: null, favor: false }); }
  function setRel(id, rel, event) { if (!id) return; const h = touch(id); h.rel = rel; h.event = event || null; h.favor = false; }
  function retire(id, how) { const s = S(); if (!id || s.retired[id]) return; s.retired[id] = how; if (window.Bounty) Bounty.gone(id, how); }

  /* A weighted pick from [[value, weight], …] on one seeded number. */
  function weigh(list, key) {
    const tot = list.reduce((t, x) => t + x[1], 0);
    if (!(tot > 0)) return list.length ? list[0][0] : null;
    let u = seededRoll(key) * tot;
    for (const [v, w] of list) if ((u -= w) < 0) return v;
    return list[list.length - 1][0];
  }
  const between = (lo, hi, key) => lo + Math.floor(seededRoll(key) * (hi - lo + 1));
  // The next line of a text pool: each run starts somewhere else and goes round.
  function nextLine(pool, name) {
    if (!pool || !pool.length) return '';
    const s = S(), k = s.turn[name] || 0;
    s.turn[name] = k + 1;
    return pool[(Math.floor(seededRoll('pool|' + name) * pool.length) + k) % pool.length];
  }

  /* ── Words that depend on the captain ───────────────────────────── */
  /* {he checks|they check}: the first half for the 14 captains whose file gives
     a pronoun (written as "he"), the second for everyone else. A captain is the
     same person in every scene, whoever wrote it. */
  const HER = { he: 'she', him: 'her', his: 'her', himself: 'herself', man: 'woman' };
  function words(text, id) {
    if (!text || !text.includes('|')) return text;
    const cap = captain(id), pro = cap && cap.pronoun;
    return text.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, (_, known, open) => (cap && !pro ? open
      : pro !== 'she' ? known : known.replace(/\b(himself|him|his|he|man)\b/gi, w => { const v = HER[w.toLowerCase()]; return w[0] === w[0].toUpperCase() ? Cap(v) : v; })));
  }
  const fill = (text, c) => words(text, c.id);
  // “…” at the end of a telling is the captain talking: it goes to the comms line.
  const QUOTED = /^“[^“”]*”$/;
  function splitLine(text) {
    const ps = String(text || '').split('\n').filter(p => p.trim());
    const said = [];
    while (ps.length > 1 && QUOTED.test(ps[ps.length - 1])) said.unshift(ps.pop().slice(1, -1));
    return { body: flow(ps), line: said.length ? said.join(' ') : null };
  }
  // A long telling runs its narration together, so it fits the panel; what anyone says keeps its own line.
  const PANEL = { lines: 5, chars: 98 };
  function flow(ps) {
    if (ps.reduce((n, p) => n + Math.ceil(p.length / PANEL.chars), 0) <= PANEL.lines) return ps.join('\n');
    return ps.reduce((out, p) => {
      const last = out[out.length - 1];
      if (last && !/[“”]/.test(last + p)) out[out.length - 1] = last + ' ' + p; else out.push(p);
      return out;
    }, []).join('\n');
  }
  const paras = (...xs) => xs.filter(Boolean).join('\n');

  /* ── Casting ────────────────────────────────────────────────────── */
  const lastId = () => { const s = S(); return s.lastId || null; };
  function rested(id) { // between natural appearances: three legs, three at most
    const h = hist(id), m = R().memory;
    return !h || (h.natural < m.max_meetings && (h.leg == null || currentStop() - h.leg >= m.return_legs));
  }
  function speciesWeights(list) {
    const seen = S().species, w = R().memory.species;
    const n = Object.fromEntries(list.map(sp => [sp, seen.filter(x => x === sp).length]));
    const lo = Math.min(...Object.values(n)), hi = Math.max(...Object.values(n));
    return list.map(sp => {
      let x = 1;
      if (seen[seen.length - 1] === sp) x *= w.last;
      else if (seen.slice(-3).includes(sp)) x *= w.recent;
      if (hi > lo && n[sp] === lo) x *= w.rare;
      return [sp, x];
    });
  }
  // The captain for a script: preferred, alternate, or another of the species.
  function captainFor(sc, ids, key) {
    const c = R().memory.casting, others = ids.filter(id => !sc.casting.includes(id));
    return weigh(ids.map(id => [id, id === sc.casting[0] ? c.preferred : id === sc.casting[1] ? c.alternate : c.others / Math.max(1, others.length)]), key);
  }
  function castScene(key, o) {
    o = o || {};
    const s = S(), m = R().memory;
    const ofSpecies = sp => MOD.pirate_captains.filter(c => c.species === sp).map(c => c.id);
    const pool = MOD.pirate_scenes.filter(x => !!x.final === !!o.final && !s.scenes.includes(x.id));
    const newPremise = pool.filter(x => !s.premises.slice(-2).includes(x.premise));
    const barred = o.final ? (s.board && s.board.lastHunt) : lastId();
    const free = id => alive(id) && id !== barred && !(o.ban || []).includes(id);
    for (const scenes of [newPremise, pool]) { // recency gives way before anyone is recast
      if (!scenes.length) continue;
      const has = sp => scenes.some(x => x.species === sp);
      const back = MOD.pirate_captains.filter(c => hist(c.id) && free(c.id) && rested(c.id) && has(c.species));
      const chance = o.final ? m.final_return_chance : m.return_chance[tr()];
      let id = null, sp;
      if (back.length && seededRoll(key + '|return') < chance) {
        id = weigh(back.map(c => [c.id, m.weights[hist(c.id).rel] || 1]), key + '|who');
        sp = captain(id).species;
      } else {
        const list = NPC_SPECIES_POOL.filter(x => has(x) && ofSpecies(x).some(free));
        if (!list.length) continue;
        sp = weigh(speciesWeights(list), key + '|species');
      }
      const mine = scenes.filter(x => x.species === sp);
      const sc = id ? (mine.find(x => x.casting.includes(id)) || weigh(mine.map(x => [x, 1]), key + '|scene')) : weigh(mine.map(x => [x, 1]), key + '|scene');
      if (!id) {
        const all = ofSpecies(sp).filter(free), unmet = all.filter(x => !hist(x)), ok = all.filter(rested);
        id = captainFor(sc, unmet.length ? unmet : ok.length ? ok : all, key + '|captain');
      }
      return { scene: sc.id, id };
    }
    return null;
  }

  /* A pirate in an event the game already had (resolveNpc / a layer's own
     speaker): the species is rolled as it always was, and one of that
     species' captains is who turns up. */
  function castFor(species, key, not) {
    const m = R().memory;
    const all = MOD.pirate_captains.filter(c => c.species === species && alive(c.id) && !(not || []).includes(c.id));
    if (!all.length) return null;
    const free = all.filter(c => c.id !== lastId());
    const pool = free.length ? free : all;
    const back = pool.filter(c => hist(c.id) && rested(c.id)), unmet = pool.filter(c => !hist(c.id));
    if (back.length && (!unmet.length || seededRoll(key + '|return') < m.return_chance[tr()])) return weigh(back.map(c => [c.id, m.weights[hist(c.id).rel] || 1]), key + '|who');
    return weigh((unmet.length ? unmet : pool).map(c => [c.id, 1]), key + '|who');
  }
  // The species an event's pirate must be (a warrant's quarry cast into it), or null.
  function speciesFor(spec, evId) {
    if (!ready() || !spec) return null;
    if (spec.pirate_id) return captain(spec.pirate_id).species;
    const f = S().force;
    return f && f.ev === evId ? captain(f.id).species : null;
  }
  // A species whose five captains are all gone sends someone else's.
  function livingSpecies(species) {
    if (!ready() || MOD.pirate_captains.some(c => c.species === species && alive(c.id))) return species;
    const left = [...new Set(MOD.pirate_captains.filter(c => alive(c.id)).map(c => c.species))];
    return left.length ? weigh(speciesWeights(left), 'living|' + STATE.currentId) : species;
  }
  function wear(ctx, id, spec) {
    const c = captain(id);
    if (!c) return ctx;
    ctx.pirateId = id; ctx.portraitId = id; ctx.variant = c.portrait; ctx.shipVariant = c.exterior; ctx.shipName = c.ship;
    if (!(spec && spec.displayName)) ctx.displayName = c.name.toUpperCase();
    return ctx;
  }
  function identify(ctx, spec, known, evId) {
    if (!ready() || !ctx || ctx.disposition !== 'pirate' || (spec && spec.roster === false)) return ctx;
    const f = S().force;
    let id = (spec && spec.pirate_id) || (f && f.ev === evId ? f.id : null);
    if (!id && known && known.pirateId && alive(known.pirateId)) id = known.pirateId;
    if (!id) id = castFor(ctx.species, 'npc|' + evId + '|' + STATE.currentId, spec && spec.not_cast);
    return id ? wear(ctx, id, spec) : ctx;
  }

  /* ── A meeting: the captain is on the channel ───────────────────── */
  const activeContact = () => { const s = peek(), ev = STATE.currentEvent; return s && s.contact && ev && ev.id === s.contact.ev ? s.contact : null; };
  function met(ctx, evId) {
    if (!ready() || !ctx || ctx.disposition !== 'pirate' || !ctx.pirateId) return;
    const s = S(), id = ctx.pirateId, c = activeContact();
    const key = c ? 'c' + c.n : evId + '@' + STATE.currentId; // the same meeting's fight has this key too
    if (!once('meet|' + key + '|' + id)) return;
    const h = touch(id), leg = currentStop();
    h.met++; h.leg = leg;
    if (!c || c.source !== 'hunt') h.natural++;
    s.lastMeet = leg; s.lastId = id;
    s.species.push(captain(id).species);
    s.premises.push(c && c.scene ? scene(c.scene).premise : premiseOf(evId));
    s.force = null;
    if (window.Bounty) Bounty.record('met', id, key);
    const lane = laneOf(STATE.byId[STATE.currentId]);
    if (lane && lane.flavor === 'hostile' && (!c || c.source !== 'hunt' || c.fightable !== false) && (c || canFight(EVENTS[evId]) || isBoarding(EVENTS[evId]))) meetLane(lane, 'met', c ? c.source : isBoarding(EVENTS[evId]) ? 'boarding' : 'own event');
  }
  // The same racket never comes twice in two contacts, whoever runs it.
  function premiseOf(evId) {
    if (/toll|encounter_pirate/.test(evId)) return 'racket';
    if (/robot_004/.test(evId)) return 'billing';
    if (/robot_007/.test(evId)) return 'salvage';
    return 'robbery';
  }
  // Ruling 156: pirates coming aboard is a meeting with pirates, though no ship fires.
  const isBoarding = ev => !!ev && /^event_encounter_boarding_/.test(ev.id) && captainEvent(ev);
  const _canFight = new Map();
  function canFight(ev) {
    if (!ev) return false;
    if (!_canFight.has(ev.id)) _canFight.set(ev.id, /"(triggerCombat|combat_trigger|triggerRamResolve)":true/.test(JSON.stringify(ev)));
    return _canFight.get(ev.id);
  }

  /* ── HOSTILE lanes ──────────────────────────────────────────────── */
  function laneOf(node) {
    if (!node || !/^node_branch_/.test(node.id)) return null;
    let id = node.id, guard = 0;
    for (;;) { const prev = STATE.nodes.find(n => /^node_branch_/.test(n.id) && connectionsOf(n).includes(id)); if (!prev || guard++ > 20) break; id = prev.id; }
    const stops = [];
    for (let n = STATE.byId[id]; n && /^node_branch_/.test(n.id); n = STATE.byId[connectionsOf(n)[0]]) stops.push(n.id);
    return { id, stops, flavor: STATE.byId[id].branch, exit: stops[stops.length - 1] };
  }
  function lane(l) { const s = S(); return s.hostile[l.id] || (s.hostile[l.id] = { status: 'owed' }); }
  function meetLane(l, status, why) { const x = lane(l); if (x.status !== 'owed') return; x.status = status; if (why) x.why = why; delete x.reserve; trace('hostile ' + status, why); }

  /* ── What a pirate may not interrupt ────────────────────────────── */
  const PROTECTED_ID = /quest|mystery|boarding|crisis|adrift|launch|^event_encounter_warden/;
  const PROTECTED_TRIGGER = ['stowaway_aboard', 'delayed_crisis', 'adrift', 'low_fuel', 'low_food', 'low_water', 'low_o2', 'low_hull', 'low_morale', 'crop_sick', 'crop_pest', 'crop_dead', 'crew_dead', 'engine_strain'];
  function isProtected(ev) {
    if (!ev) return false;
    if (PROTECTED_ID.test(ev.id)) return true;
    if ((ev.trigger || []).some(t => PROTECTED_TRIGGER.includes(t))) return true;
    if (ev.crew_speaker || ev.requires_crop_alive || ev.requires_flag || ev.stowaway_variant || ev.timed) return true;
    if (STATE.stowaway && STATE.stowaway.revealedByEvent === ev.id) return true;
    if (window.StationVisit && ev.station_approach) return true;
    return /"hidden_find"/.test(JSON.stringify(ev));
  }
  function critical() {
    const c = R().critical, r = STATE.resources;
    if (r.hull <= c.hull || ['fuel', 'food', 'water', 'o2'].some(k => r[k] <= Math.max(c.stores, RES_CRITICAL))) return true;
    return !!(STATE.cropGrowth && STATE.crop && STATE.cropGrowth.health <= c.crop);
  }

  /* ── The scheduler ──────────────────────────────────────────────── */
  function suppEligible(node, leg) {
    const s = S(), r = R();
    if (leg <= r.legs.protected) return 'the first legs are clear';
    if (s.lastMeet != null && leg - s.lastMeet <= r.legs.clear) return 'met pirates too recently';
    if (s.supp >= r.supplemental.cap[tr()]) return 'enough for one voyage';
    if (leg <= s.quietUntil) return 'protection paid for';
    if (node.node_type === 'station' || node.node_type === 'fork' || !connectionsOf(node).length) return 'not here';
    if (node.branch === 'safe' || node.branch === 'hostile') return node.branch + ' lane';
    return null;
  }
  // One roll a stop, whoever asks (a scan ahead, the arrival itself).
  const suppRoll = node => seededRoll('pirates|' + node.id) < R().supplemental.chance[tr()];

  /* The stop's own event is known: does a pirate come first? true = the
     scheduler has the stop (it plays the event later). */
  function arrive(node, ev, o) {
    if (!ready()) return false;
    o = o || {};
    const s = S(), leg = currentStop();
    s.queue = []; s.contact = null; s.force = null;
    const stop = { kind: 'stop', node: node.id, ev: ev ? ev.id : null, crisis: !!o.crisis, intel: STATE.scanIntelEvent || null };
    const lead = (contact, first) => {
      if (first) { s.queue = [stop]; return start(node, contact); }
      s.queue = [contact]; // the protected scene plays, then this
      return false;
    };
    const guarded = !!o.crisis || isProtected(ev);

    // 1–3: a warrant's quarry is here (its own marker, or a search site).
    const due = window.Bounty && Bounty.due(node);
    if (due) {
      if (due.kind === 'hunt' && ev && captainEvent(ev)) {
        const target = captain(due.id), pinned = ev.npc && ev.npc.species;
        if (!guarded && canFight(ev) && ev.npc && !ev.npc.recall && !ev.npc.recall_event && (!pinned || pinned === target.species) && !(ev.npc.not_cast || []).includes(due.id)) {
          s.force = { ev: ev.id, id: due.id }; // it's them: one meeting, the warrant attached
          trace('warrant met in ' + ev.id);
          return false;
        }
        ev = selectEvent(node, null, e => captainEvent(e)); // never a second pirate at the stop
        if (ev) noteEventDrawn(ev);
        stop.ev = ev ? ev.id : null;
      }
      trace('bounty ' + due.kind);
      return lead(due, !(o.crisis || isProtected(ev)));
    }
    // 4: the stop's own pirates.
    if (ev && captainEvent(ev)) {
      trace('own event ' + ev.id);
      const l = laneOf(node); // no second pirate at a stop: a last one that neither fights nor boards leaves nothing to settle
      if (l && l.flavor === 'hostile' && l.exit === node.id && !canFight(ev) && !isBoarding(ev)) meetLane(l, 'waived', 'pirates came, but not to fight');
      return false;
    }
    // 5: what a HOSTILE lane owes: one real chance of a fight.
    const l = laneOf(node);
    if (l && l.flavor === 'hostile' && lane(l).status === 'owed') {
      const exit = l.exit === node.id;
      if (critical()) { if (exit) meetLane(l, 'waived', 'the ship was in no state for it'); else trace('hostile waits', 'critical'); return false; }
      if (guarded && !exit) { trace('hostile waits', 'protected ' + (ev && ev.id)); return false; }
      if (leg <= R().legs.protected && !exit) { trace('hostile waits', 'first legs'); return false; }
      const cast = lane(l).reserve || castScene('hostile|' + l.id);
      if (!cast || !alive(cast.id)) { if (exit) meetLane(l, 'waived', 'nobody left to send'); return false; }
      trace('hostile contact');
      return lead(contact('hostile', cast, node), !guarded);
    }
    // 6: the supplemental roll.
    const no = suppEligible(node, leg) || (guarded ? 'protected ' + (ev ? ev.id : 'crisis') : critical() ? 'critical' : null);
    if (no) { trace('quiet', no); return false; }
    if (o.scouted && o.scouted.pirate === false) { trace('quiet', 'scanned clear'); return false; }
    if (!suppRoll(node)) { trace('quiet', 'rolled'); return false; }
    const cast = castScene('supp|' + node.id);
    if (!cast) { trace('quiet', 'nobody fits'); return false; }
    trace('supplemental contact');
    return lead(contact('supplemental', cast, node), true);
  }
  // SCAN: is somebody armed waiting at a stop `leg` legs in? (Locked in, as the event is.)
  function scoutPirate(node, leg, ev) {
    if (!ready()) return undefined;
    if (ev && (captainEvent(ev) || isProtected(ev))) return false;
    return !suppEligible(node, leg) && !critical() && suppRoll(node);
  }

  /* ── The contact ────────────────────────────────────────────────── */
  function tierRoll(kind, key) {
    const odds = R().tier_odds[kind][tr()];
    return weigh([['opportunist', odds[0]], ['raider', odds[1]], ['marauder', odds[2]]], key);
  }
  function contact(source, cast, node) {
    const s = S(), n = ++s.n, id = cast.id, h = hist(id), m = R().memory;
    const contract = window.Bounty && Bounty.contractFor(id);
    const c = {
      kind: 'contact', n, source, id, scene: cast.scene, ev: cast.scene, node: node.id,
      tier: source === 'final' ? 'raider' : tierRoll(source === 'hostile' ? 'hostile' : 'ordinary', 'tier|' + n),
      rel: h ? h.rel : null, before: h ? h.met : 0,
      tried: [], extra: 0, note: null, contract: contract ? contract.id : null, over: null,
    };
    if (h) {
      if (h.rel === 'wary' && source === 'supplemental' && !contract && seededRoll('wary|' + n) < m.wary_withdraw) c.withdraw = true;
      if (h.rel === 'grateful') c.goodwill = seededRoll('grateful|' + n) < m.grateful_passage;
      if ((h.rel === 'indebted' || h.rel === 'settled') && !h.favor) c.goodwill = true;
      c.said = recognition(id, h, c);
    }
    c.peace = nextLine(L().peace, 'peace');
    c.cheer = nextLine(L().victory, 'victory');
    return c;
  }
  // One line that fits what happened last time (never "off you go" before a demand).
  function recognition(id, h, c) {
    const own = captain(id).lines, pools = L().recognition;
    if (c && c.withdraw) return own.escaped && h.event === 'escaped' && !h.saidEscape ? own.escaped : nextLine(pools.wary, 'wary');
    if (h.event === 'escaped') return own.escaped;
    if (h.event === 'mercy' && c && c.goodwill && own.mercy) return own.mercy;
    if ((h.rel === 'grateful' || h.rel === 'settled') && !(c && c.goodwill)) return own.return;
    if (h.rel !== 'wary' && pools[h.rel]) return nextLine(pools[h.rel], h.rel);
    return own.return;
  }
  function start(node, c) {
    const s = S();
    if (c.kind === 'search') return Bounty.openSearch(node, c);
    if (c.kind === 'hunt') return Bounty.openHunt(node, c);
    s.contact = c;
    s.scenes.push(c.scene);
    if (c.source === 'supplemental') s.supp++;
    if (c.goodwill && c.rel !== 'grateful') touch(c.id).favor = true;
    open(node, c);
    return true;
  }
  function register(ev) { EVENTS[ev.id] = ev; return ev; }
  function open(node, c) { enterEvent(node, register(build(c))); }
  function build(c) { return c.kind === 'contact' ? (c.withdraw ? buildWithdraw(c) : buildDemand(c)) : c.kind === 'find' ? buildFind(c) : Bounty.build(c); }
  // The scene again after something changed in it, without leaving it.
  function repaint(c, layer) {
    const ev = register(build(c));
    STATE.currentEvent = ev;
    STATE.layerStack = [layer || ev.entryLayer];
    STATE._layerVisits = {};
    saveEventProgress();
    renderHUD();
    renderEncounterState();
  }

  /* ── Numbers a scene shows ──────────────────────────────────────── */
  const half = x => Math.floor(x + 0.5 + 1e-9);
  function demand(c) {
    const m = R().memory.gold;
    return half(scene(c.scene).payment.gold * T()[c.tier].demand * (m[c.rel] || 1)) + c.extra;
  }
  const crewHas = r => STATE.crew.includes(r) && hpOf(r) > CREW_CRITICAL_HP;
  const Cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function checkOdds(c, k) {
    const q = R().checks, why = [];
    let p = k.base;
    const crew = k.specialists.find(r => !q.captain_only.includes(r) && crewHas(r));
    if (crew) { p += q.crew; why.push(Cap(crew) + ' +' + q.crew); }
    else if (k.specialists.includes(STATE.captain)) { p += q.captain; why.push('Your ' + STATE.captain + '’s eye +' + q.captain); }
    for (const x of k.conditions || []) {
      let ok = null;
      if (x.crop && STATE.crop && STATE.cropGrowth && STATE.cropGrowth.health >= q.crop_health) ok = 'Healthy crop';
      if (x.harvest && S().harvest > 0) ok = 'A harvest in the hold';
      if (x.item) { const have = x.item.find(i => STATE.items.includes(i)); if (have) ok = itemNameOf(have); }
      if (ok) { p += q.condition; why.push(ok + ' +' + q.condition); }
    }
    const tier = T()[c.tier];
    if (tier.check) { p += tier.check; why.push(tier.label + ' ' + (tier.check > 0 ? '+' : '−') + Math.abs(tier.check)); }
    if (c.rel === 'outwitted' && k.leaves === 'outwitted') { p += q.outwitted; why.push('Fooled before −' + Math.abs(q.outwitted)); }
    return { p: clamp(p, q.min, q.max), why };
  }
  // What helps that isn't aboard (the tooltip's "would help").
  const checkWants = k => k.specialists.filter(r => !R().checks.captain_only.includes(r) && !STATE.crew.includes(r));
  function flightCost(c) {
    const f = T()[c.tier].flight, q = R().flight;
    const cut = crewHas('pilot') ? q.pilot : STATE.captain === 'pilot' ? q.captain : 0;
    return { fuel: Math.max(q.fuel_floor, f.fuel - cut), hull: Math.max(0, f.hull - cut), days: f.days, morale: q.morale };
  }
  /* What an ending costs or gives, as it will land: the numbers applyOutcomeEffects
     uses, for the row that leads there. Row = the guaranteed part, then the days. */
  const signed = v => (v > 0 ? '+' : '−') + Math.abs(v);
  const dayText = o => { const d = outcomeDays(o); return d ? plural(d, 'day') : 'no time'; };
  function terms(o, fail) {
    const res = o.resources || {}, out = [];
    const say = (n, unit) => { if (n) out.push((fail ? signed(n) : Math.abs(n)) + ' ' + unit); };
    if (res.gold) say(res.gold, 'gold');
    for (const k of ['fuel', 'food', 'water', 'hull']) {
      const v = res[k] ? effectiveResDelta(k, res[k], o) : 0;
      if (k === 'hull' && v < 0 && STATE.flags.has('emergency_patch_armed')) out.push('patch stops ' + -v + ' hull'); else say(v, k);
    }
    for (const [m, q] of Object.entries(o.materials || {})) say(q, m);
    if (o.item_consume) out.push('1 ' + itemNameOf(o.item_consume));
    // Morale has its sign either way; what one role minds on top follows it.
    const own = outcomeConcerns(o).filter(q => !q.maybe).map(q => q.label.toLowerCase() + ' ' + signed(q.v)).join(', ');
    if (res.morale && STATE.crew.length) out.push(signed(res.morale) + ' morale' + (own ? ', ' + own : '')); else if (own) out.push(own + ' morale');
    return out;
  }
  const rowTerms = o => terms(o).concat(dayText(o)).join(' · ');
  // What any fight costs before a shot lands: the diplomat minds it.
  const fightMinds = sep => { const o = outcomeConcerns({ combat_net: true })[0]; return o ? sep + o.label.toLowerCase() + ' ' + signed(o.v) + ' morale' : ''; };
  // A talk that goes wrong: only what is different from one that works.
  function failTerms(list, days) {
    const all = list.map(o => (outcomeDays(o) !== days ? [dayText(o)] : []).concat(terms(o, true), o.demand ? 'price +' + o.demand + 'g' : []).join(', ')).filter(Boolean);
    return all.length ? ' · fails: ' + all.join(' or ') : '';
  }
  /* Would the ship live through it? (The supplies' own rules: passDays.) */
  function survives(d) {
    const r = STATE.resources, draw = dailyDraw();
    if ((d.hull || 0) >= r.hull) return false;
    if ((d.fuel || 0) > r.fuel) return false;
    const mo = crewMoraleRaw();
    if (mo != null && mo + (d.morale || 0) <= 0) return false;
    for (const [res, dep] of Object.entries(DEPRIVATION)) {
      const have = Math.max(0, r[res] - (d[res] || 0)), lasts = draw[res] > 0 ? daysOfStock(have, draw[res]) : 99;
      const dry = Math.max(0, d.days - lasts);
      if (!dry) continue;
      const was = (STATE.deprived && STATE.deprived[res]) || 0;
      if (was && was + dry >= dep.failAfter) return false;
    }
    return true;
  }
  const scaled = (k, base) => -eventSupplyCost(k, -base, null);

  /* ── The demand (D01–D14, E01–E07) as a layered event ───────────── */
  function buildDemand(c) {
    const s = S(), sc = scene(c.scene), cap = captain(c.id), final = !!sc.final, tier = T()[c.tier];
    const outs = {}, rows = [], price = demand(c);
    const day = final ? { time_cost: 'none' } : { time_days: 1 };
    const say = t => fill(t, c);
    // Every way out ends on one line that sends the ship on its way.
    const end = (text, o) => {
      const t = splitLine(say(text));
      return Object.assign({ title: sc.title.toUpperCase(), body: paras(t.body, '') + '\n' + (final ? L().finalClose[0] : c.peace), line: t.line, _by: c.id }, o);
    };
    let peaceful = false; // some way out that costs no more than the ship can stand

    // Paying.
    outs.pay = end(sc.payment.result, Object.assign({ resources: Object.assign({ gold: -price }, final ? { morale: R().finale.payment_morale } : {}), tone: 'success' }, day));
    rows.push({ text: sc.payment.label, sub: rowTerms(outs.pay), terms: true, gate: { gold: price }, outcome: 'pay', pirate: { leave: 'customer', pay: true } });
    const canPay = STATE.goldAmount >= price;
    if (canPay && survives({ days: final ? 0 : 1 })) peaceful = true;

    // The other thing they'd take.
    const a = sc.alternative;
    let canAlt = false;
    if (a) {
      const o = Object.assign({ tone: 'success' }, day), row = { text: a.label, terms: true, outcome: 'alt', pirate: { leave: 'customer' } };
      if (a.food || a.water || a.fuel) {
        const k = a.food ? 'food' : a.water ? 'water' : 'fuel', base = a[k], n = k === 'fuel' ? base : scaled(k, base);
        o.resources = { [k]: -base };
        if (a.needs === 'harvest' && !s.harvest) row.pirate_lock = 'Need: a harvest first';
        else if (STATE.resources[k] < n) row.pirate_lock = 'Need: ' + n + ' ' + k;
        canAlt = !row.pirate_lock && survives({ days: 1, [k]: n });
      } else if (a.materials) {
        o.materials = Object.fromEntries(Object.entries(a.materials).map(([m, q]) => [m, -q]));
        const txt = Object.entries(a.materials).map(([m, q]) => q + ' ' + m).join(' + ');
        if (Object.entries(a.materials).some(([m, q]) => ((STATE.materials || {})[m] || 0) < q)) row.pirate_lock = 'Need: ' + txt;
        canAlt = !row.pirate_lock && survives({ days: 1 });
      } else if (a.item) {
        o.item_consume = a.item;
        row.requires_item = a.item;
        canAlt = STATE.items.includes(a.item) && survives({ days: 1 });
      } else if (a.choose) {
        const have = trophies(a);
        if (have.length) { row.next = 'pick'; delete row.outcome; delete row.pirate; } else row.pirate_lock = 'Nothing aboard worth a wall';
        canAlt = have.length > 0 && survives({ days: 1 });
        for (const it of have) outs['alt_' + it] = end(a.result, Object.assign({}, o, { item_consume: it }));
      }
      outs.alt = end(a.result, o);
      row.sub = row.next ? '1 item, your pick · ' + dayText(o) : a.choose ? '' : rowTerms(o);
      rows.push(row);
    }
    if (canAlt) peaceful = true;

    // Talking.
    sc.checks.forEach((k, i) => {
      const odds = checkOdds(c, k), row = { text: k.label, terms: true, pirate: { check: i }, roll: [] }, lost = [];
      const lead = k.lead ? k.lead + '\n' : '';
      const add = (key, share, eff, text, good) => {
        outs[key] = end(lead + text, Object.assign(effectsOf(eff, final), { title: null, tip_title: good ? 'IT WORKS' : 'THEY AREN’T CONVINCED', tone: good ? 'success' : 'danger', _by: c.id }));
        outs[key].title = sc.title.toUpperCase();
        if (!good) outs[key].body = splitLine(say(lead + text)).body; // back to the table: no goodbye
        if (!good) lost.push(outs[key]);
        row.roll.push({ weight: share, outcome: key });
      };
      if (k.branches) k.branches.forEach((b, j) => add('c' + i + '_' + j, (b.on === 'success' ? odds.p : 100 - odds.p) * b.share / 100, b.effects, b.text, b.on === 'success'));
      else {
        const without = k.success_without && !STATE.crew.includes(k.success_without.role);
        add('c' + i + '_win', odds.p, k.reward, without ? k.success_without.text : k.success, true);
        add('c' + i + '_fail', 100 - odds.p, k.fail, k.failure, false);
      }
      row.sub = odds.p + '% · ' + dayText(day) + failTerms(lost, outcomeDays(day));
      row.detail = ['Starts at ' + k.base + '%.'].concat(odds.why.length ? odds.why.join('. ') + '.' : [], checkWants(k).length && !odds.why.some(w => / \+30$/.test(w)) ? 'Would help: ' + checkWants(k).join(' or ') + '.' : []).join(' ');
      if (c.tried.includes(i)) { row.pirate_lock = 'They’ve heard it'; }
      rows.push(row);
    });

    // The diplomat's groundwork, a favour owed.
    if (!final && STATE.flags.has('negotiation_prepared')) {
      outs.prepared = end(L().prepared[cap.species], { time_days: 1, clears_flag: 'negotiation_prepared', tone: 'success' });
      rows.push({ text: 'Invoke the prepared terms', sub: 'No charge · 1 day', outcome: 'prepared', pirate: { leave: 'familiar' } });
      if (survives({ days: 1 })) peaceful = true;
    }
    if (c.goodwill) {
      outs.goodwill = end(final ? sc.free_exit.result : c.peace, { time_cost: 'none', tone: 'success' });
      if (!final) outs.goodwill.body = 'They hold their fire and give you the lane.\n' + c.peace;
      rows.push({ text: 'Accept safe passage', sub: 'No charge · no time', outcome: 'goodwill', pirate: { leave: c.rel === 'grateful' ? 'familiar' : c.rel } });
      peaceful = true;
    }
    const f = !final && flightCost(c);
    const canFly = f && STATE.resources.fuel >= f.fuel && survives({ days: f.days, fuel: f.fuel, hull: f.hull, morale: f.morale });
    // Broke: what you have, then nothing at all.
    if (!final && !canPay && !canAlt) {
      const e = R().emergency, gold = Math.floor(STATE.goldAmount * e.share);
      outs.emergency = end(L().emergency[cap.species], { time_days: e.days, resources: { gold: -gold, morale: e.morale }, tone: 'danger' });
      const ok = survives({ days: e.days, morale: e.morale });
      rows.push(Object.assign({ text: 'Surrender what you can', sub: (gold ? '' : 'Empty pockets · ') + rowTerms(outs.emergency), terms: true, outcome: 'emergency', pirate: { leave: 'familiar' } }));
      if (ok) peaceful = true;
    }
    if (!final && !peaceful && !canFly && c.source !== 'hunt') {
      outs.relief = end('The captain looks over your readings.\n“You really are having a terrible day.”', { time_cost: 'none', tone: 'success' });
      rows.push({ text: 'Show them the gauges', sub: 'No charge · no time', outcome: 'relief', pirate: { leave: 'familiar' } });
    }

    // Shooting.
    rows.push(fightRow(c, sc.fight));

    const layer = { choices: rows };
    if (c.note) Object.assign(layer, { body: c.note.body, line: c.note.line });
    else {
      const o = splitLine(withRecognition(paras(final ? L().final_lead : '', final && !sc.own_arrival ? L().final_arrival : '', say(sc.opening)), c.said));
      Object.assign(layer, { body: o.body, line: o.line, ai: Object.fromEntries(Object.entries(sc.ai).map(([k, v]) => [k, say(v).replace(/\s*\/\/\s*/, ' \u2063')])) });
    }
    const ev = {
      id: c.ev, title: final ? L().final_heading : sc.title, active: false, pirates: true, pirate_scene: true, difficulty: ['medium'],
      scene_type: 'ship_exterior', comm_mode: 'screen',
      npc: { disposition: 'pirate', species: cap.species, pirate_id: c.id },
      entryLayer: 'main', layers: { main: layer }, outcomes: outs,
    };
    if (a && a.choose && trophies(a).length) {
      ev.layers.pick = { title: a.label.toUpperCase(), body: 'Which one goes on the wall?', leaveHidden: true,
        choices: trophies(a).map(it => ({ text: itemNameOf(it), sub: 'Gone for good · 1 day', terms: true, gate: { item: it }, outcome: 'alt_' + it, pirate: { leave: 'customer' } }))
          .concat([{ text: 'Keep them all', sub: 'Back to the captain', back: true }]) };
    }
    if (final) {
      layer.leaveHidden = true;
      outs.free = end(sc.free_exit.result, { time_cost: 'none', tone: 'success' });
      rows.push({ text: sc.free_exit.label, sub: 'No charge · no time', outcome: 'free', pirate: { leave: 'familiar' } });
    } else {
      outs.flee = end(sc.flight.result, { time_days: f.days, resources: { fuel: -f.fuel, morale: f.morale } });
      if (f.hull) outs.flee.resources.hull = -f.hull;
      ev.leave_label = sc.flight.label.toUpperCase();
      if (STATE.resources.fuel >= f.fuel) {
        ev.leave_sub = rowTerms(outs.flee);
        ev.leave_as = { text: sc.flight.label, outcome: 'flee', pirate: { leave: 'prey' } };
      } else ev.leave_label = 'NEED ' + f.fuel + ' FUEL TO RUN', ev.leave_disabled = true;
    }
    return ev;
  }
  const trophies = a => a.choose.filter(it => STATE.items.filter(x => x === it).length > ((a.duplicate || []).includes(it) ? 1 : 0));
  // A captain's line as it is told: plain words are all speech; a line with quotes of its own is speech and telling.
  const spoken = said => (!said ? [] : /“/.test(said) ? said.split('\n') : ['“' + said + '”']);
  // The line goes in just before the captain starts on the demand.
  function withRecognition(text, said) {
    if (!said) return text;
    const ps = text.split('\n'), at = ps.findIndex(p => p.startsWith('“'));
    ps.splice(at < 0 ? ps.length : at, 0, ...spoken(said));
    return ps.join('\n');
  }
  function effectsOf(e, final) {
    const o = { resources: {} };
    for (const k of ['gold', 'morale', 'fuel', 'hull', 'food', 'water']) if (e[k]) o.resources[k] = e[k];
    if (e.materials) o.materials = e.materials;
    if (e.demand) o.demand = e.demand;
    if (final) { if (e.days) o.time_days = e.days; else o.time_cost = 'none'; } else o.time_days = 1 + (e.days || 0);
    return o;
  }
  function fightRow(c, label) {
    const row = { text: label, risky: true, triggerCombat: true, pirate: { fight: true } }, k = c.contract && Bounty.contractById(c.contract);
    if (k) { row.sub = Bounty.feeText(k) + fightMinds(' · '); row.detail = 'Your warrant on ' + captain(c.id).name + '. ' + Bounty.feeDetail(k); return row; }
    const t = T()[c.tier], pct = (x, w) => (x === 1 ? null : w + ' ' + (x > 1 ? '+' : '−') + Math.round(Math.abs(x - 1) * 100) + '%');
    const mods = [pct(t.hull, 'hull'), pct(t.damage, 'guns')].filter(Boolean).join(', ');
    row.sub = mods ? t.label + ': ' + mods + fightMinds(', ') : t.label + fightMinds(' · '); // (the longest line there is: it has to fit the button)
    if (betrays(c)) { row.sub = 'Betrays their goodwill' + (STATE.crew.length ? ' · ' + signed(R().memory.betrayal_morale) + ' morale' : '') + fightMinds(', ').replace(' morale', ''); row.detail = t.label + (mods ? ' · ' + mods : ''); }
    return row;
  }
  const betrays = c => !c.contract && ['indebted', 'grateful', 'settled'].includes(c.rel);

  // They thought better of it.
  function buildWithdraw(c) {
    const cap = captain(c.id), sc = scene(c.scene), o = splitLine(paras(fill(sc.opening, c).split('\n')[0], ...spoken(c.said)));
    return {
      id: c.ev, title: 'Second Thoughts', active: false, pirates: true, pirate_scene: true, difficulty: ['easy'],
      scene_type: 'ship_exterior', comm_mode: 'screen', npc: { disposition: 'pirate', species: cap.species, pirate_id: c.id },
      entryLayer: 'main', outcomes: { gone: { title: 'SECOND THOUGHTS', body: L().enemyRetreat[cap.species] + '\n' + c.peace, time_cost: 'none', tone: 'success' } },
      layers: { main: { leaveHidden: true, body: o.body, line: o.line,
        choices: [{ text: 'Let them go', sub: 'No time', outcome: 'gone', pirate: { leave: 'wary' } }, fightRow(c, 'Open fire')] } },
    };
  }

  /* ── A find with nowhere to put it: nothing is lost without a word ── */
  function buildFind(c) {
    const name = itemNameOf(c.item);
    STATE.items.push(c.item); const full = cargoSlotsUsed() > cargoCapacity(); STATE.items.pop();
    return {
      id: c.ev, title: 'Something Left Over', active: false, difficulty: ['easy'], scene_type: 'ship_exterior',
      entryLayer: 'main', outcomes: {
        take: { title: 'STOWED', body: name + ' goes into the hold.', item_grant: c.item, time_cost: 'none', tone: 'success' },
        leave: { title: 'LEFT BEHIND', body: 'You leave it where it is.', time_cost: 'none' } },
      layers: { main: { leaveHidden: true, body: L().cargo[c.item] + (full ? '\n' + L().cargo.full : ''), choices: [
        { text: 'Take the ' + name, sub: 'No time', outcome: 'take' },
      ].concat(full ? [{ text: 'Make room', sub: 'Open the cargo hold', pirate: { hold: true } }] : [], [{ text: 'Leave it behind', sub: 'No time', outcome: 'leave' }]) } },
    };
  }

  /* ── Clicks ─────────────────────────────────────────────────────── */
  // handleChoiceClick asks before it does anything itself. true = handled.
  function act(choice) {
    const p = choice.pirate, s = peek(), c = s && s.contact;
    if (!p || !c) return false;
    if (p.hold) { openInventory(); return true; }
    if (p.hunt) return Bounty.act(choice, c);
    if (p.fight && betrays(c) && once('betray|' + c.n)) { addCrewMorale(R().memory.betrayal_morale); setRel(c.id, 'familiar'); renderHUD(); }
    if (Number.isInteger(p.check)) { resolveCheck(choice, c, p.check); return true; }
    return false;
  }
  function resolveCheck(choice, c, i) {
    const tot = choice.roll.reduce((t, r) => t + r.weight, 0);
    let u = seededRoll('check|' + c.n + '|' + i) * tot;
    const pick = choice.roll.find(r => (u -= r.weight) < 0) || choice.roll[choice.roll.length - 1];
    const ev = STATE.currentEvent, k = scene(c.scene).checks[i], o = ev.outcomes[pick.outcome], won = o.tone === 'success';
    STATE.halfEffect = false; STATE.effortScale = 1; STATE.effortCon = null; // nothing left over from an earlier job
    const slog = ShipLog.begin();
    c.tried.push(i);
    if (won) { c.over = 'talked'; setRel(c.id, k.leaves || 'familiar'); }
    else { c.extra += o.demand || 0; c.note = { body: o.body, line: o.line }; }
    applyOutcomeEffects(o);
    if (slog) ShipLog.resolved(slog, ev, choice, o, { line: o.body });
    renderHUD();
    if (checkFailure()) return;
    if (won) { STATE.currentOutcomeId = pick.outcome; renderEncounterState(); }
    else repaint(c);
  }
  // An outcome of the scene is about to land: what the captain makes of it.
  function settled(choice) {
    const c = activeContact(), p = choice.pirate;
    if (!c) return legacySettled(choice);
    if (c.kind === 'find') { c.over = 'find'; return; }
    if (c.kind !== 'contact') return Bounty.settled(choice, c);
    c.over = choice.outcome || 'over';
    if (p && p.leave) setRel(c.id, p.leave, p.leave === 'wary' ? 'escaped' : null);
    if (p && p.pay && scene(c.scene).code === 'D01') S().quietUntil = currentStop() + R().protection_legs;
  }
  // An older event's pirate remembers too, where its outcome is plain.
  function legacySettled(choice) {
    const id = STATE.npcCtx && STATE.npcCtx.disposition === 'pirate' && STATE.npcCtx.pirateId;
    if (!id || !ready()) return;
    const ev = STATE.currentEvent, o = typeof choice.outcome === 'string' ? ev.outcomes && ev.outcomes[choice.outcome] : choice.outcome;
    if (choice.triggerFleeResolve) return setRel(id, 'prey');
    if (!o || typeof o !== 'object') return;
    if (o.resources && (o.resources.gold < 0 || o.resources.food < 0 && !(o.resources.hull < 0))) setRel(id, 'customer');
    else if (o.clears_flag === 'negotiation_prepared' || o.tone === 'success') { if (hist(id) && hist(id).rel === 'familiar') setRel(id, 'familiar'); }
  }

  /* ── Moving on ──────────────────────────────────────────────────── */
  // advanceAfterEvent asks first: is there more to this stop? true = something opened.
  function afterEvent() {
    const s = peek();
    if (!s) return false;
    const c = s.contact;
    if (c && STATE.currentEvent && STATE.currentEvent.id === c.ev) s.contact = null;
    // The station's own rooms and its approach run themselves; the queue waits for them.
    else if (!s.queue.length || (window.StationVisit && STATE.stationVisit && STATE.stationVisit.node === STATE.currentId && STATE.stationVisit.phase !== 'left' && !s.queue.some(q => q.kind === 'berth'))) return false;
    return playNext();
  }
  // A queued stop event was drawn (cooldown included) when the stop was reached; here it is only checked again.
  function playNext() {
    const s = S(), node = STATE.byId[STATE.currentId];
    const q = s.queue.shift();
    if (!q) return false;
    if (q.kind === 'stop') {
      const ev = q.ev && EVENTS[q.ev];
      STATE.scanIntelEvent = q.intel;
      playStop(node, ev && (q.crisis || eventEligible(ev, node, activeTriggers()) || (window.StationVisit && node.node_type === 'station')) ? ev : null, q.crisis);
      return true;
    }
    if (q.kind === 'find') { s.contact = q; open(node, q); return true; }
    if (q.kind === 'arrival') { triggerArrival(node); return true; }
    if (q.kind === 'berth') return Bounty.berth(q);
    // The protected scene (or the crisis) that went first may have left the ship in no state for what
    // the lane still owes. This is the lane's last stop: it is let go, and never follows the ship out.
    if (q.source === 'hostile' && critical()) { const l = laneOf(node); if (l) meetLane(l, 'waived', 'the ship was in no state for it'); return playNext(); }
    return start(node, q);
  }
  /* After a load: the scene's event exists again before anything looks it up. */
  function restore() {
    const s = peek();
    if (!s || !ready()) return;
    if (s.contact) register(build(s.contact));
  }
  // Loaded at a finished outcome (or after a fight the reload settled): go on from there.
  function resume() {
    const s = peek();
    if (!s || !ready()) return false;
    if (!s.contact && !s.queue.length) return false;
    if (s.contact && !s.contact.over) return false;
    if (s.contact) s.contact = null;
    else if (STATE.stationVisit && STATE.stationVisit.node === STATE.currentId && STATE.stationVisit.phase !== 'left' && !s.queue.some(q => q.kind === 'berth')) return false;
    STATE.currentEvent = null; STATE.outcomeMode = false;
    return playNext();
  }

  /* "Keep flying" after the crop died in the middle of it: the scene goes on
     where it was, or what it held up comes next. */
  function pressOn() {
    const s = peek(), c = s && s.contact, node = STATE.byId[STATE.currentId];
    if (!s || !ready()) return false;
    if (!c || c.over || (c.node && c.node !== node.id)) return resume();
    if (c.kind === 'hunt') Bounty.openHunt(node, c); else open(node, c);
    return true;
  }

  /* ── One last thing: the destination in the window ──────────────── */
  function finale(node) {
    if (!ready()) return false;
    const s = S();
    if (s.final && s.final.done) return false;
    if (!s.final) {
      s.final = { hit: seededRoll('finale') < R().finale.chance[tr()], done: false };
      const cast = s.final.hit && castScene('finale', { final: true });
      trace('finale', cast ? cast.id : s.final.hit ? 'nobody left' : 'rolled');
      if (cast) { s.queue = [{ kind: 'arrival' }]; s.final.done = true; return start(node, contact('final', cast, node)); }
    }
    s.final.done = true;
    return false;
  }

  /* ── Fights ─────────────────────────────────────────────────────── */
  // The fight that is about to start: whose, and on whose terms (saved).
  function fightStart() {
    const s = ready() && S();
    if (!s) return null;
    s.fight = null;
    const npc = STATE.npcCtx;
    if (!npc || !npc.pirateId || !pirateEncounter()) return null;
    const c = activeContact(), id = npc.pirateId, cap = captain(id);
    met(npc, STATE.currentEvent.id);
    const k = window.Bounty && Bounty.contractFor(id);
    const lane = laneOf(STATE.byId[STATE.currentId]);
    const f = { id, n: c ? c.n : 0, key: (c ? 'c' + c.n : STATE.currentEvent.id + '@' + STATE.currentId), source: c ? c.source : 'event', species: cap.species,
      hull: 1, damage: 1, final: !!(c && c.source === 'final'), hostile: !!(lane && lane.flavor === 'hostile'), tier: c && c.tier || null, scene: c && c.scene || null };
    if (k) Object.assign(f, Bounty.fightTerms(k, c));
    else if (f.tier) { const t = T()[f.tier]; f.hull = t.hull; f.damage = t.damage; }
    s.fight = f;
    return f;
  }
  const fight = () => { const s = peek(); return s && s.fight; };
  /* What a fight leaves behind (combat.js endOutcome, on every way there,
     a reload included): words, loot, days, who is gone, what is owed. */
  function endOutcome(result, end) {
    const s = peek(), f = s && s.fight;
    if (!f) return end;
    const how = result.outcome, sp = f.species, c = s.contact, sc = f.scene && scene(f.scene), fin = f.final;
    const L0 = L(), hunt = f.source === 'hunt', cap = captain(f.id);
    if (how === 'victory_destroyed') {
      end.body = sc ? fill(sc.destroyed, { id: f.id, scene: f.scene }) + '\n' + (fin ? '' : (c && c.cheer) || '') : hunt ? (c && c.cheer) || end.body : end.body;
    } else if (how === 'victory_surrendered') end.body = words((fin && L0.finalSurrender[sp]) || L0.surrender[sp], f.id) || end.body;
    else if (how === 'victory_executed') end.body = L0.execution[sp] || end.body;
    else if (how === 'enemy_retreat') end.body = hunt ? '“' + cap.escape + '”' : (fin ? L0.finalEnemyRetreat : L0.enemyRetreat)[sp];
    else if (how === 'escape') end.body = (fin ? L0.finalPlayerRetreat : L0.playerRetreat)[sp];
    else if (how === 'defeated' && fin) end.body += ' ' + L0.finalDefeat[0];
    if (f.contract) Bounty.endFight(result, end, f);
    else if (f.tier) naturalLoot(result, end, f);
    else if (f.hostile && (how === 'victory_executed' || (how === 'victory_destroyed' && result.salvaged))) hostileFind(f);
    // The arrival's own clock.
    if (fin) {
      const d = R().finale.days, days = how === 'victory_destroyed' ? (result.salvaged ? d.recover : d.leave) : how === 'victory_surrendered' ? d.custody : how === 'victory_executed' ? d.execute
        : how === 'enemy_retreat' ? d.enemy_fled : how === 'escape' ? d.player_fled : d.defeat;
      delete end.outcome.time_cost; delete end.outcome.time_days;
      if (days) end.outcome.time_days = days; else end.outcome.time_cost = 'none';
      if (how !== 'defeated') end.body = end.body.trim() + '\n' + L0.finalClose[0];
    }
    end.body = end.body.trim();
    fightClosed(how);
    return end;
  }
  // The days an ending takes when this fight has its own clock (the buttons' "N days").
  function fightDays(key) {
    const f = fight();
    if (!f || !f.final) return null;
    const d = R().finale.days;
    return { salvaged: d.recover, departed: d.leave, victory_surrendered: d.custody, victory_executed: d.execute, enemy_retreat: d.enemy_fled, escape: d.player_fled, defeated: d.defeat }[key] ?? null;
  }
  // Who won, for the record: once.
  function fightClosed(how) {
    const s = peek(), f = s && s.fight;
    if (!f) return;
    s.fight = null;
    if (s.contact) s.contact.over = how;
    if (!once('fight|' + f.key)) return;
    const id = f.id, rec = k => window.Bounty && Bounty.record(k, id, f.key);
    if (f.contract) Bounty.closeAfterFight(how, f); // the file first: gone() withdraws what is still open
    if (how === 'victory_destroyed' || how === 'victory_executed') { rec('destroyed'); retire(id, 'destroyed'); }
    else if (how === 'victory_surrendered') { if (f.contract) { rec('captured'); retire(id, 'captured'); } else { rec('released'); setRel(id, 'indebted', 'mercy'); } }
    else if (how === 'enemy_retreat') { rec('escaped'); setRel(id, 'wary', 'escaped'); }
    else if (how === 'escape' || how === 'defeated' || how === 'yielded') { if (how !== 'escape') rec('defeated'); setRel(id, 'prey'); }
    else if (how === 'tribute') setRel(id, 'customer');
  }

  const range = (r, k) => between(r[0], r[1], k);
  function naturalLoot(result, end, f) {
    const how = result.outcome, q = R().loot, t = tr(), key = 'loot|' + f.key + '|';
    const m = T()[f.tier].loot, gold = r => ({ id: 'gold', label: 'Gold', count: half(range(r[t], key + 'gold') * m) });
    const hit = (odds, k) => seededRoll(key + k) < odds;
    if (how === 'victory_executed' || (how === 'victory_destroyed' && result.salvaged)) {
      const items = [gold(q.full)];
      if (hit(q.fuel_cell[t], 'cell')) items.push({ id: 'fuel_cell', label: 'Fuel Cell', count: between(1, 2, key + 'cells'), isItem: true });
      if (hit(q.metal[t], 'metal')) items.push({ id: 'metal', label: 'Metal', count: between(2, 5, key + 'metals') });
      if (hit(q.scrap[t], 'scrap')) items.push({ id: 'scrap', label: 'Scrap', count: between(1, 3, key + 'scraps') });
      if (hit(q.crate[t] + (end.crateBonus || 0), 'crate')) {
        const id = weigh(q.crates.map(x => [x, 1]), key + 'what'), item = ['drive_coil', 'repair_kit'].includes(id);
        items.push(Object.assign({ id, label: item ? itemNameOf(id) : Cap(id), count: 1, bonus: true }, item ? { isItem: true } : {}));
      }
      end.lootItems = items;
      if (f.hostile) hostileFind(f);
    } else if (how === 'victory_destroyed') end.lootItems[0] = gold(q.partial);
    else if (how === 'victory_surrendered') end.lootItems[0] = gold(q.surrender);
    // The duel's own rules: the winner is paid for a clean win, or a clean mercy.
    if (f.scene && scene(f.scene).premise === 'duel' && (how === 'victory_destroyed' || how === 'victory_surrendered') && once('duel|' + f.key)) {
      const d = R().duel_honor;
      end.lootItems[0].count += d.gold;
      if (how === 'victory_destroyed' && STATE.crew.length) end.outcome.resources.morale = (end.outcome.resources.morale || 0) + d.morale;
    }
  }
  function hostileFind(f) {
    const q = R().loot, key = 'find|' + f.key;
    if (seededRoll(key) >= q.find_chance[tr()]) return;
    const item = weigh(Object.entries(q.finds), key + '|what');
    S().queue.unshift({ kind: 'find', ev: 'event_pirate_find', item, n: S().n, over: null });
  }

  /* A row in an older pirate event whose captain is the active warrant's:
     the fight says what it pays (the native terms stay as written). */
  function dress(choices) {
    const id = STATE.npcCtx && STATE.npcCtx.pirateId, k = id && !activeContact() && window.Bounty && Bounty.contractFor(id);
    if (!k) return choices;
    return choices.map(ch => ch.triggerCombat || ch.combat_trigger ? Object.assign({}, ch, { sub: Bounty.feeText(k), detail: [ch.detail, 'Your warrant on ' + captain(id).name + '. ' + Bounty.feeDetail(k)].filter(Boolean).join(' ') }) : ch);
  }

  // The hold was opened from a find: is there room now?
  function holdChanged() { const c = activeContact(); if (c && c.kind === 'find' && !c.over) repaint(c); }
  function noteHarvest() { if (ready()) S().harvest++; }
  function reset() { STATE.pirates = null; }

  const Pirates = {
    S, peek, reset, captain, scene, words, rowTerms, fightMinds, ready, tr, rules: R, lines: L, once, trace, hist, alive, tell: (text, said) => splitLine(paras(text, ...spoken(said))), setRel, retire, weigh, between, nextLine, contact, recognition, castScene, start, open, repaint,
    arrive, scoutPirate, finale, afterEvent, act, settled, restore, resume, pressOn, identify, speciesFor, livingSpecies, met, laneOf, isProtected, critical, canFight, dress, noteHarvest, holdChanged,
    fightStart, fight, fightDays, fightClosed, endOutcome, activeContact, checkOdds, demand, build, survives, splitLine, crewHas, half,
  };
  Object.assign(window, {
    // engine API
    Pirates,
  });
})();
