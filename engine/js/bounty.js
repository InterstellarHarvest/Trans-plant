'use strict';
/* ═══════════════════════════════════════════════════════════════════
   BOUNTY BOARD — warrants on the 35 captains of modules/pirates
   (ruling 155). The rules side; the board, the log's Bounties page and
   Most Wanted are drawn by engine/js/screens/bountyboard.js.

   S().board (saved with the voyage) = { stops: { node id: { offers } },
   accepted, active, all: { wN: contract }, lastHunt }. A contract keeps
   everything it was signed with (target, fee, terms, where it can be
   met), so nothing about it changes afterwards. One is open at a time;
   it ends once, with one receipt, however the fight or the reload ran.

   Three kinds of hunt: an INTERCEPTION waits at one stop ahead, SEARCH
   AND DESTROY is at one of two or three marked stops (a scan each), a
   LOCAL PROBLEM is flown from the berth that posted it and comes back to
   the same visit. The last station before the destination always posts
   local work. pirates.js runs the stops (due / openSearch / openHunt)
   and the fights (fightTerms / endFight / closeAfterFight).

   The lifetime file (Most Wanted) is its own localStorage key: one entry
   per meeting, replaced and never doubled when a save is played again.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  const P = window.Pirates;
  const KIND = { intercept: 'INTERCEPTION', search: 'SEARCH AND DESTROY', local: 'LOCAL PROBLEM' };
  const TIERS = ['Wanted', 'Dangerous', 'Notorious'];
  const HUNT_EV = 'event_bounty_hunt', SEARCH_EV = 'event_bounty_search';
  const S = () => P.S(), rules = () => P.rules().bounty, receipts = () => P.lines().receipts;
  const here = () => STATE.byId && STATE.byId[STATE.currentId];
  const log = t => window.pushCruiseLog(t);
  const jumps = n => n + (n === 1 ? ' jump' : ' jumps');

  function desk() { const s = S(); return s.board || (s.board = { stops: {}, accepted: 0, active: null, all: {}, lastHunt: null }); }
  const peekDesk = () => { const s = P.peek(); return s && s.board; };
  const contractById = id => { const b = peekDesk(); return (b && b.all[id]) || null; };
  const active = () => { const b = peekDesk(); return b && b.active ? b.all[b.active] : null; };
  const contractFor = id => { const k = active(); return k && k.target === id ? k : null; };
  const files = () => { const b = peekDesk(); return b ? Object.values(b.all).filter(k => k.state === 'closed').sort((x, y) => y.no - x.no) : []; };

  /* ── Money ──────────────────────────────────────────────────────── */
  // Rounded down once, after the terms.
  const pay = (id, how) => { const c = P.captain(id); return Math.floor(c.gold * rules().terms[c.terms][how] + 1e-9); };
  const salvageOf = id => rules().salvage[P.captain(id).threat - 1];
  const restitutionOf = id => Math.floor(P.captain(id).gold * rules().restitution);
  function feeText(k) { const c = P.captain(k.target), dead = pay(k.target, 'destroy') + 'g destroyed'; return c.surrender ? pay(k.target, 'custody') + 'g alive · ' + dead : dead; }
  function feeDetail(k) {
    const c = P.captain(k.target);
    return (c.surrender ? 'Alive: ' + pay(k.target, 'custody') + ' gold. ' : 'They never surrender. ') + 'Destroyed: ' + pay(k.target, 'destroy') + ' gold, and ' + salvageOf(k.target) + ' more if you salvage the wreck.';
  }

  /* ── The road ahead ─────────────────────────────────────────────── */
  const isEnd = n => !connectionsOf(n).length;
  // Legs to every stop ahead of `from` (not counting it).
  function ahead(from) {
    const d = {}; let ring = [from], k = 0;
    while (ring.length && k++ < 60) {
      const next = [];
      for (const id of ring) for (const to of connectionsOf(STATE.byId[id])) if (d[to] == null) { d[to] = k; next.push(to); }
      ring = next;
    }
    return d;
  }
  // Can the destination still be reached without stopping there? (A search never spans two lanes.)
  function avoidable(id, from) {
    const seen = new Set(), stack = [from];
    while (stack.length) {
      const x = stack.pop();
      if (x === id || seen.has(x)) continue;
      seen.add(x);
      const to = connectionsOf(STATE.byId[x]);
      if (!to.length) return true;
      stack.push(...to);
    }
    return false;
  }
  const isLast = n => !!n && n.node_type === 'station' && connectionsOf(n).some(id => STATE.byId[id] && isEnd(STATE.byId[id]));
  const open = n => n && n.node_type !== 'station' && n.node_type !== 'fork' && !isEnd(n);
  // Where a hunt of this kind would be, from this station; null: the road is too short.
  function route(kind, node, key) {
    const t = P.tr(), d = ahead(node.id), ids = Object.keys(d).filter(id => open(STATE.byId[id]));
    if (kind === 'intercept') {
      const [lo, hi] = rules().intercept_legs[t], list = ids.filter(id => d[id] >= lo && d[id] <= hi);
      return list.length ? { hunt: kind, node: P.weigh(list.map(id => [id, avoidable(id, node.id) ? 1 : 3]), key + '|where') } : null;
    }
    if (kind === 'search') {
      const [lo, hi] = rules().search_sites[t], list = ids.filter(id => !avoidable(id, node.id)).sort((a, b) => d[a] - d[b]).slice(0, P.between(lo, hi, key + '|sites'));
      return list.length >= 2 ? { hunt: kind, sites: list, site: P.between(0, list.length - 1, key + '|site') } : null;
    }
    return { hunt: 'local' };
  }

  /* ── The board at a station ─────────────────────────────────────── */
  // Market Row is open to this ship: at the dock, or from the bridge after leaving it.
  const visit = () => { const v = STATE.stationVisit, n = here(); return n && n.node_type === 'station' && v && v.node === n.id && ['docked', 'left'].includes(v.phase) ? v : null; };
  // Where the voyage starts: its market trades, but no notices are posted there (ruling 157). By id: names can repeat.
  const isDeparture = n => !!n && n.id === STATE.nodes[0].id;
  /* Ruling 156: a station with no visit of its own (a crisis took the stop) trades from the bridge all the same:
     TRADE opens its Market Row, so its board is open too. Not before the crisis is dealt with. */
  const fromBridge = () => { const v = STATE.stationVisit, n = here(), ev = STATE.currentEvent; return !!n && n.node_type === 'station' && connectionsOf(n).length > 0 && !(v && v.node === n.id) && !STATE.pendingArrival && (!ev || ev.id === 'event_station_013'); };
  const docked = () => { const v = visit(); return !!(v && v.phase === 'docked' && !v.wavedOff); };
  // The last station's desk still answers by radio when its services are closed to you.
  const remote = () => { const v = visit(); return !!(v && v.wavedOff && isLast(here())); };
  const reachable = () => { const v = visit(); return P.ready() && !STATE.ended && !isDeparture(here()) && (v ? !v.wavedOff || isLast(here()) : fromBridge()); };

  function pickTarget(node, taken, key) {
    const b = desk(), seen = S().hist, odds = rules().tier_odds[P.tr()];
    const closed = Object.values(b.all).map(k => k.target), posted = Object.values(b.stops).flatMap(s => s.offers.map(o => o.target));
    const free = tier => MOD.pirate_captains.filter(c => c.tier === tier && P.alive(c.id) && !closed.includes(c.id) && !taken.includes(c.id));
    const tiers = TIERS.map((x, i) => [x, odds[i]]).filter(([x, w]) => w > 0 && free(x).length);
    if (!tiers.length) return null;
    const list = free(P.weigh(tiers, key + '|tier')), fresh = list.filter(c => !seen[c.id] && !posted.includes(c.id)), unmet = list.filter(c => !seen[c.id]);
    const from = fresh.length ? fresh : unmet.length ? unmet : list;
    return P.weigh(from.map(c => [c.id, 1]), key + '|who');
  }
  function offerAt(node, taken, key, last) {
    const id = pickTarget(node, taken, key);
    if (!id) return null;
    const own = P.captain(id).hunt, kinds = last ? ['local'] : own === 'search' ? ['search', 'intercept', 'local'] : own === 'intercept' ? ['intercept', 'local'] : ['local'];
    let r = null;
    for (const kind of kinds) if ((r = route(kind, node, key))) break;
    return Object.assign({ target: id }, r);
  }
  /* This station's notices: drawn the first time anyone looks and kept.
     A notice whose captain is gone is stamped; the last station then puts
     up another, so there is always one to take. */
  function board() {
    const n = here();
    if (!reachable()) return null;
    const b = desk(), last = isLast(n);
    let st = b.stops[n.id];
    if (!st) {
      const [lo, hi] = rules().posted[P.tr()], want = remote() ? 1 : P.between(lo, hi, 'board|' + n.id), offers = [];
      for (let i = 0; i < want; i++) { const o = offerAt(n, offers.map(x => x.target), 'offer|' + n.id + '|' + i, last); if (o) offers.push(o); }
      st = b.stops[n.id] = { offers, last };
    }
    if (last && !active() && !Object.values(b.all).some(k => k.issuer === n.id) && !st.offers.some(o => P.alive(o.target))) {
      const o = offerAt(n, st.offers.map(x => x.target), 'offer|' + n.id + '|' + st.offers.length, true);
      if (o) st.offers.push(o);
    }
    return st;
  }
  // Why no contract can be taken here now (null: one can).
  function refusal(offer) {
    const b = desk(), t = P.tr(), q = rules(), last = isLast(here());
    if (offer && !P.alive(offer.target)) return 'Notice withdrawn';
    if (offer && Object.values(b.all).some(k => k.target === offer.target && k.state === 'closed')) return 'Closed this voyage';
    if (active()) return 'Close the active file first';
    if (b.accepted >= q.total[t]) return 'Contract limit reached';
    if (!last && b.accepted >= q.before_last[t]) return 'Last slot is kept for the final station';
    return null;
  }
  function accept(target) {
    const n = here(), st = board(), o = st && st.offers.find(x => x.target === target);
    if (!o || refusal(o)) return null;
    const b = desk(), c = P.captain(target), no = ++b.accepted;
    const k = Object.assign({ id: 'w' + no, no, state: 'active', issuer: n.id, station: n.name, leg: currentStop(), gold: c.gold, terms: c.terms, tier: c.tier, passed: [], clues: [], result: null, fee: 0, salvage: 0 }, o);
    b.all[k.id] = k; b.active = k.id;
    P.trace('warrant ' + k.id, target + ' ' + k.hunt);
    log('◆ Warrant accepted: ' + c.name + ', ' + c.ship + '. ' + place(k) + '.');
    keep();
    return k;
  }
  // The voyage saves itself: mid-visit through the event's own save.
  function keep() { if (STATE.currentEvent) resaveEventProgress(); else saveRun(); }

  /* Where to look, in words made from the real road. */
  const siteLeft = k => k.sites.filter(id => !(k.passed || []).includes(id)); // (a notice has none passed yet)
  function legsTo(id) { return id === STATE.currentId ? 0 : ahead(STATE.currentId)[id]; }
  function place(k) {
    const label = id => { const n = STATE.byId[id]; return n.short || n.name; }; // as the map prints it
    // One line on the warrant and on the map: a very long name gives way to the map's own label.
    const at = id => { const d = legsTo(id), own = STATE.byId[id].name, both = own + (label(id) !== own ? ' (' + label(id) + ')' : ''), n = both.length > 34 ? label(id) : both; return d === 0 ? n + ', here' : d ? n + ', ' + jumps(d) + ' out' : n; };
    if (k.hunt === 'local') return P.captain(k.target).where || 'Station perimeter';
    if (k.hunt === 'intercept') return at(k.node);
    const left = siteLeft(k);
    if (left.length < 2) return left.length ? at(left[0]) : 'The search area is behind you';
    const d = left.map(legsTo).sort((a, b) => a - b), near = d[0], far = d[d.length - 1];
    return left.map(label).join(' / ') + (near == null || far == null ? '' : ', ' + near + '–' + jumps(far));
  }
  // The stops a map marks: { node id: 'target' | 'search' | 'cleared' }.
  function markers() {
    const k = active(), out = {};
    if (!k) return out;
    if (k.hunt === 'intercept') out[k.node] = 'target';
    else if (k.hunt === 'search') for (const id of k.sites) out[id] = k.passed.includes(id) ? 'cleared' : 'search';
    return out;
  }

  /* ── Closing a file: once ───────────────────────────────────────── */
  const RESULT_LINE = { ABANDONED: 'abandon', EXPIRED: 'expired', RELEASED: 'release', ESCAPED: 'lost', DEFEATED: 'lost', SPECIAL: 'restitution' };
  function close(k, result, x) {
    if (!k || k.state !== 'active') return false;
    x = x || {};
    const b = desk(), c = P.captain(k.target);
    Object.assign(k, { state: 'closed', result, fee: x.fee || 0, salvage: x.salvage || 0, day: STATE.daysElapsed, closedAt: STATE.currentId });
    k.note = x.note || receipts()[RESULT_LINE[result]];
    if (b.active === k.id) b.active = null;
    if (x.hunted) b.lastHunt = k.target;
    P.trace('closed ' + k.id, result);
    const total = k.fee + k.salvage;
    log('◆ BW-' + k.target.slice(3) + ' ' + c.name + ': ' + result.toLowerCase() + '. ' + k.note + (total ? ' Bounty ' + k.fee + 'g' + (k.salvage ? ', salvage ' + k.salvage + 'g' : '') + '.' : ''));
    if (x.key) record(null, k.target, x.key, { gold: k.fee, salvage: k.salvage, mode: k.hunt, result });
    return true;
  }
  // The clerk's words for a paid result.
  function receiptFor(k, how) {
    const c = P.captain(k.target), r = receipts();
    if (how === 'custody') return c.terms === 'DESTROY ON SIGHT' ? r.destroyCaptured : r.custody;
    return c.terms === 'WANTED ALIVE' ? r.aliveDestroyed : c.terms === 'CAPTURE PREFERRED' ? r.preferredDestroyed : r.destruction;
  }
  function abandon() { const k = active(); if (k && close(k, 'ABANDONED')) keep(); }
  // A captain is gone (pirates.js retire): their notices come down.
  function gone(id, how) {
    const k = contractFor(id);
    if (k) close(k, 'WITHDRAWN', { note: receipts()[how === 'captured' ? 'withdrawnCaptured' : 'withdrawnDestroyed'] });
  }

  /* ── On the road ────────────────────────────────────────────────── */
  /* The ship has moved: a warrant that can no longer be met is over.
     flownPast: Push Engines went straight by this stop. */
  function sweep(node, flownPast) {
    const k = active();
    if (!k || k.issuer === node.id) return;
    const d = ahead(node.id), can = id => d[id] != null || (id === node.id && !flownPast);
    if (k.hunt === 'search') for (const id of k.sites) if (!can(id) && !k.passed.includes(id)) k.passed.push(id);
    const left = k.hunt === 'local' ? false : k.hunt === 'intercept' ? can(k.node) : siteLeft(k).length > 0;
    if (!left) close(k, 'EXPIRED');
  }
  function due(node) {
    const k = active();
    if (!k || k.hunt === 'local') return null;
    if (k.hunt === 'intercept') return k.node === node.id ? huntContact(k, node) : null;
    return siteLeft(k).includes(node.id) ? { kind: 'search', n: ++S().n, source: 'hunt', id: k.target, ev: SEARCH_EV, node: node.id, contract: k.id, tip: null, over: null } : null;
  }
  function huntContact(k, node, x) {
    const h = P.hist(k.target);
    return Object.assign({ kind: 'hunt', n: ++S().n, source: 'hunt', id: k.target, ev: HUNT_EV, node: node.id, contract: k.id, stage: 'detect', before: h ? h.met : 0, rel: h ? h.rel : null,
      scanned: false, attempt: false, counter: false, demanded: false, tip: null, over: null, fightable: true }, x || {});
  }
  function openSearch(node, c) { S().contact = c; P.open(node, c); return true; }
  function openHunt(node, c) {
    const s = S();
    s.contact = c;
    c.cheer = c.cheer || P.nextLine(P.lines().victory, 'victory');
    if (c.before && !c.said) c.said = P.recognition(c.id, P.hist(c.id), c);
    P.open(node, c);
    return true;
  }
  /* A local pursuit, from the berth (or the hub, for the last station's
     radio desk): fuel and a day, then the hunt; the visit is picked up
     where it was left. */
  const launchCost = () => rules().launch;
  const canLaunch = () => { const k = active(); return !!k && k.hunt === 'local' && k.issuer === STATE.currentId && reachable() && STATE.resources.fuel >= launchCost().fuel; };
  function launch() {
    if (!canLaunch()) return false;
    const k = active(), n = here(), q = launchCost();
    if (StationVisit.settleShopping()) return true; // from the berth, or the hub's Market Row
    STATE.resources.fuel = clamp(STATE.resources.fuel - q.fuel, 0, resMax('fuel'));
    passDays(q.days);
    log('◆ Local pursuit launched: −' + q.fuel + ' fuel, ' + q.days + ' day, a day’s provisions.');
    renderHUD();
    // First back to the berth, then whoever already waits outside. Set before the check: a crop
    // that dies today, and "Keep flying", still flies the hunt that was paid for (pirates.js pressOn).
    S().queue.unshift({ kind: 'berth', docked: docked() });
    const hunt = S().contact = huntContact(k, n);
    if (checkFailure()) return true;
    openHunt(n, hunt);
    return true;
  }
  function berth(q) {
    const v = STATE.stationVisit, line = P.nextLine(P.lines().berth, 'berth');
    log('◆ ' + line);
    if (q.docked && v && v.node === STATE.currentId) { v.berthLine = line; StationVisit.returnToDock(); return true; }
    STATE.visited.add(STATE.currentId);
    returnToHub();
    return true;
  }

  /* ── Before something is left behind ────────────────────────────── */
  // The opportunities `next` stops would leave: what to say, or null.
  function warning(nextId, opts) {
    const k = active();
    if (!k) return null;
    const c = P.captain(k.target), skip = !!(opts && opts.skip), d = ahead(nextId), can = id => d[id] != null || (id === nextId && !skip);
    if (k.hunt === 'local') return k.issuer === STATE.currentId ? { title: 'LEAVE THE STATION?', message: 'Departure expires the local warrant on ' + c.name + '. The crop will continue on its route.', yes: 'LEAVE', no: 'STAY' } : null;
    if (k.hunt === 'intercept') return can(k.node) ? null : { title: 'LEAVE THE TARGET?', message: (skip && k.node === nextId ? 'Pushing the engines flies straight past ' : 'This course never reaches ') + c.name + ' at ' + STATE.byId[k.node].name + '. The warrant expires.', yes: 'FLY ON', no: 'STAY' };
    return siteLeft(k).some(can) ? null : { title: 'LEAVE THE SEARCH AREA?', message: 'This is the last place ' + c.name + ' could be. The warrant expires.', yes: 'FLY ON', no: 'STAY' };
  }
  const ask = w => tpConfirm(Object.assign({ danger: true }, w));
  // Resume / Push Engines: go = the travel itself, run now or after a yes.
  function beforeLeaving(nextId, opts, go) {
    const w = P.ready() && nextId ? warning(nextId, opts) : null;
    if (!w) return go();
    ask(w).then(yes => { if (yes) go(); });
  }
  // A fork's choice picks a lane: which stop it leads to, or null.
  function laneChosen(choice) {
    const n = here(), o = typeof choice.outcome === 'string' ? ((STATE.currentEvent || {}).outcomes || {})[choice.outcome] : choice.outcome;
    if (!n || n.node_type !== 'fork' || !o) return null;
    const f = [].concat(choice.sets_flag || [], o.sets_flag || []), lane = f.includes('chose_alpha') ? 'alpha' : f.includes('chose_beta') ? 'beta' : null;
    return lane && n.connects_to && !Array.isArray(n.connects_to) && n.connects_to[lane] ? n.connects_to[lane][0] : null;
  }

  /* ── The search and the hunt as events ──────────────────────────── */
  const crewOr = r => P.crewHas(r) || STATE.captain === r;
  const sensor = () => (STATE.items.includes('spectrometer') ? 'spectrometer' : STATE.items.includes('gas_analyzer') ? 'gas_analyzer' : null);
  function build(c) { return c.kind === 'search' ? buildSearch(c) : buildHunt(c); }
  function buildSearch(c) {
    const k = contractById(c.contract), cap = P.captain(c.id), last = siteLeft(k).filter(id => id !== c.node).length === 0, rows = [];
    if (!c.tip) rows.push({ text: 'Scan the sector', sub: 'Free · no time', detail: 'Warrant BW-' + cap.id.slice(3) + ': ' + cap.name + ', ' + cap.ship + '. The search is on your course: only a fight takes days. ' + spareText(), pirate: { hunt: 'sweep' } });
    const ev = { id: c.ev, title: 'Search Area', active: false, bounty: true, difficulty: ['medium'], scene_type: 'deep_void', entryLayer: 'main', layers: { main: { choices: rows, leaveHidden: !!c.tip,
      body: c.tip || 'A transponder blinks between the freight markers. Run the scanner to isolate the drive signature.' } }, outcomes: {} };
    if (c.tip) rows.push({ text: 'Follow the markers', sub: 'Back on course · no time', pirate: { hunt: 'on' } });
    else if (last) {
      ev.outcomes.expired = { title: 'WARRANT EXPIRED', body: receipts().expired, time_cost: 'none' };
      ev.leave_label = 'LEAVE THE AREA'; ev.leave_sub = 'The warrant expires · no time';
      ev.leave_as = { text: 'Leave the area', outcome: 'expired', pirate: { end: 'EXPIRED' } };
    } else { ev.leave_label = 'CONTINUE JOURNEY'; ev.leave_sub = 'Unscanned · no time'; ev.leave_as = { text: 'Continue journey', pirate: { hunt: 'on' } }; }
    return ev;
  }
  /* ── Days (ruling 156): the game's own estimate, and the fight's own clock ── */
  const span = ([lo, hi]) => (lo === hi ? dayCount(lo) : lo + '–' + hi + ' days');
  const fightSpan = () => { const [leave, , scrap] = fightDays(); return [leave, scrap]; };
  // What taking this contract costs in days: a local one is flown out of the berth first; the others are on the ship's course.
  const huntSpan = o => { const [lo, hi] = fightSpan(), out = o.hunt === 'local' ? launchCost().days : 0; return [lo + out, hi + out]; };
  function spareText() {
    const { left, travel, spare } = deliveryOutlook();
    return left < 0 ? 'The deadline passed ' + dayCount(-left) + ' ago.' : spare < 0 ? 'On course to arrive about ' + dayCount(-spare) + ' late.' : 'About ' + dayCount(spare) + ' to spare, with about ' + travel + ' still to fly.';
  }
  function daysDetail(cap) { const [leave, take, scrap] = fightDays(); return 'Leaving the wreck takes ' + dayCount(leave) + (cap.surrender ? ', custody ' + take : '') + ', salvage ' + scrap + '. ' + spareText(); }
  // The enemy's hull in this fight, the same number wherever it is shown.
  const hullOf = (k) => Math.floor(window.enemyBaseHull(P.captain(k.target).species, seededRoll('hull|' + k.id)) * rules().tiers[k.tier].hull);
  const isLocal = k => k.hunt === 'local';
  function buildHunt(c) {
    const k = contractById(c.contract), cap = P.captain(c.id), rows = [], outs = {}, layer = { choices: rows }, r = receipts();
    const none = (title, body) => ({ title, body, time_cost: 'none' });
    const ev = { id: c.ev, title: cap.ship, active: false, bounty: true, pirate_scene: true, difficulty: [['easy', 'medium', 'hard'][cap.threat - 1]], scene_type: 'ship_exterior', comm_mode: 'screen',
      npc: { disposition: 'pirate', species: cap.species, pirate_id: c.id }, entryLayer: 'main', layers: { main: layer }, outcomes: outs };
    const scanRow = () => { if (!c.scanned) rows.push({ text: 'Scan the target', sub: 'Free · no time · target lock +20%', pirate: { hunt: 'scan' } }); };
    if (c.stage === 'detect') {
      const n = parseInt(cap.guns, 10) || 1;
      ev.precontact = true; ev.title = 'Bounty Target Detected';
      layer.transmission = 'CIVILIAN HAIL';
      layer.body = c.tip || 'The ' + cap.ship + ' answers a civilian hail. The registry lists a farm tender. Your optics count ' + n + ' weapon mount' + (n === 1 ? '' : 's') + '.';
      rows.push({ text: 'Intercept', sub: cap.name + ' · fight ' + span(fightSpan()) + (deliveryOutlook().spare >= 0 && deadlineRisk(...fightSpan()) ? ', may be late' : ''), detail: cap.tier + '. ' + daysDetail(cap), pirate_days: fightSpan(), pirate: { hunt: 'intercept' } });
      scanRow();
      outs.declined = none('WARRANT EXPIRED', isLocal(k) ? r.returnUnpaid : r.expired);
      ev.leave_label = isLocal(k) ? 'RETURN TO BERTH' : 'LET THEM PASS'; ev.leave_sub = 'The warrant expires · no time';
      ev.leave_as = { text: isLocal(k) ? 'Return to the berth' : 'Let them pass', outcome: 'declined', pirate: { end: 'EXPIRED' } };
      return ev;
    }
    const fire = { text: 'Open fire', sub: feeText(k) + P.fightMinds(' · '), detail: feeDetail(k) + ' ' + daysDetail(cap), risky: true, triggerCombat: true, pirate_days: fightSpan(), pirate: { fight: true } };
    if (c.stage === 'deal') {
      const half = restitutionOf(c.id);
      ev.title = 'Offer of Restitution';
      layer.body = cap.reply + ' The Authority offers half pay to close the file under escort.'; layer.leaveHidden = true;
      outs.special = { title: 'RESTITUTION ACCEPTED', body: r.restitution + '\nRestitution ' + half + 'g.', resources: { gold: half }, time_days: 1, tone: 'success' };
      rows.push({ text: 'Accept restitution', sub: P.rowTerms(outs.special), terms: true, outcome: 'special', pirate: { end: 'SPECIAL' } }, { text: 'Refuse', sub: 'Back to the hail · no time', pirate: { hunt: 'hail' } });
      return ev;
    }
    if (c.stage === 'yield') {
      const alive = pay(c.id, 'custody'), dead = pay(c.id, 'destroy'), scrap = salvageOf(c.id), crew = STATE.crew.length > 0;
      ev.title = 'Target Surrendered'; layer.leaveHidden = true;
      layer.body = 'Their weapons go cold. Authority drones are standing by for the transfer.'; layer.line = cap.surrender;
      outs.custody = { title: 'CUSTODY CONFIRMED', body: receiptFor(k, 'custody') + '\nBounty ' + alive + 'g.', resources: Object.assign({ gold: alive }, crew ? { morale: rules().custody_morale } : {}), time_cost: 'medium', tone: 'success' };
      outs.destroy = { title: 'TARGET DESTROYED', body: receiptFor(k, 'destroy') + '\nBounty ' + dead + 'g, salvage ' + scrap + 'g.', resources: Object.assign({ gold: dead + scrap }, crew ? { morale: -10 } : {}), time_cost: 'high', sets_flag: 'executed_surrendered_pirate', tone: 'danger' };
      outs.release = none('RELEASED', r.release);
      rows.push({ text: 'Accept surrender', sub: P.rowTerms(outs.custody), terms: true, outcome: 'custody', pirate: { end: 'CAPTURED' } },
        { text: 'Finish them', sub: dead + ' gold + ' + scrap + ' salvage · ' + P.rowTerms(Object.assign({}, outs.destroy, { resources: { morale: -10 } })), terms: true, risky: true, outcome: 'destroy', triggerFleeResolve: true, pirate: { end: 'DESTROYED' } },
        { text: 'Let them go', sub: 'No payment · no time', outcome: 'release', pirate: { end: 'RELEASED' } });
      return ev;
    }
    // On the channel.
    ev.title = cap.ship;
    const told = P.tell('The ' + cap.ship + ' drops the farm tender act and opens a channel.' + (c.before ? ' You have met before.' : ''), c.said);
    layer.body = c.tip || told.body;
    layer.line = c.tip ? null : [told.line, cap.hail].filter(Boolean).join(' ');
    if (!c.attempt) rows.push({ text: cap.choice, sub: c.id && cap.restitution && (c.scanned || crewOr('diplomat') || crewOr('xenobiologist')) ? 'They may come quietly · no time' : 'A tactical opening · no time', pirate: { hunt: 'parley' } });
    scanRow();
    if (cap.surrender && !c.demanded) {
      const p = demandOdds(c);
      rows.push({ text: 'Demand surrender', sub: p + '% · no time · one try', detail: ['Starts at ' + Math.round(rules().demand.base[cap.threat - 1] * 100) + '%.', crewOr('diplomat') ? 'Diplomat +' + diplomatPoints() + '.' : 'Would help: diplomat.', c.scanned ? 'Scanned +' + Math.round(rules().demand.scanned * 100) + '.' : ''].filter(Boolean).join(' '), pirate: { hunt: 'demand' } });
    }
    rows.push(fire);
    outs.broke = none('PURSUIT TERMINATED', r.abandon);
    ev.leave_label = 'BREAK OFF'; ev.leave_sub = 'The warrant closes unpaid · no time';
    ev.leave_as = { text: 'Break off', outcome: 'broke', pirate: { end: 'ABANDONED' } };
    return ev;
  }
  const diplomatPoints = () => Math.round(rules().demand.diplomat * 100 * (P.crewHas('diplomat') ? 1 : 0.5));
  function demandOdds(c) { const q = rules().demand; return Math.round(q.base[P.captain(c.id).threat - 1] * 100) + (crewOr('diplomat') ? diplomatPoints() : 0) + (c.scanned ? Math.round(q.scanned * 100) : 0); }
  const COUNTER = { heavy: 'Heavy volley disrupted.', run: 'Escape route tracked.', armor: 'Armor bypassed.', normal: 'First volley weakened.' };

  // A row with nothing to settle yet (pirates.js act). true = handled.
  function act(choice, c) {
    const op = choice.pirate.hunt, k = contractById(c.contract), cap = P.captain(c.id), s = S();
    if (op === 'on') {
      if (!k.passed.includes(c.node)) k.passed.push(c.node);
      c.over = 'on';
      advanceAfterEvent(); // (already inside the click's own lock: a second one would swallow it)
      return true;
    }
    if (op === 'sweep') {
      const i = k.sites.indexOf(c.node), kit = sensor(), rest = siteLeft(k).filter(id => id !== c.node);
      if (i >= k.site || !rest.length) {
        P.trace('search found', c.node);
        const own = s.queue.find(q => q.kind === 'stop'); // never a second pirate at this stop
        if (own && own.ev && captainEvent(EVENTS[own.ev])) { const ev = selectEvent(here(), null, e => captainEvent(e)); if (ev) noteEventDrawn(ev); own.ev = ev ? ev.id : null; }
        const hunt = huntContact(k, here(), { n: c.n, tip: 'Drive signature confirmed. The ' + cap.ship + ' is tucked behind a drifting cargo rack.' });
        openHunt(here(), hunt);
        return true;
      }
      k.passed.push(c.node); k.clues.push(c.node);
      c.tip = k.clues.length === 1 ? 'False transponder. Someone taped it to a crate of beets.' : 'Abandoned cargo. Ice on the latches is still melting.';
      if (kit === 'spectrometer') {
        c.tip += ' The spectral match points to ' + STATE.byId[k.sites[k.site]].name + '.';
        k.passed.push(...rest.filter(id => id !== k.sites[k.site]));
      } else if (kit === 'gas_analyzer') {
        c.tip += ' Fresh exhaust. A second sweep narrows the chase to ' + STATE.byId[rest[0]].name + '.';
        k.site = k.sites.indexOf(rest[0]); k.passed.push(...rest.slice(1));
      } else c.tip += ' Follow the amber markers.';
      log('◆ Sector scan: ' + c.tip);
      P.repaint(c);
      return true;
    }
    if (op === 'scan') {
      c.scanned = true;
      c.tip = cap.guns + ' Hull ' + hullOf(k) + '. ' + cap.tactic + ' Target lock +20%.';
      log('◆ Target scan, ' + cap.ship + ': ' + c.tip);
      P.repaint(c);
      return true;
    }
    if (op === 'intercept') {
      c.stage = 'hail'; c.tip = null;
      P.met(STATE.npcCtx, c.ev);
      STATE.flags.add('met_pirates');
      P.repaint(c);
      return true;
    }
    if (op === 'hail') { c.stage = 'hail'; c.tip = null; P.repaint(c); return true; }
    if (op === 'parley') {
      c.attempt = true;
      if (cap.restitution && (c.scanned || crewOr('diplomat') || crewOr('xenobiologist'))) c.stage = 'deal';
      else { c.counter = true; c.tip = cap.reply + ' ' + COUNTER[cap.profile]; }
      P.repaint(c);
      return true;
    }
    if (op === 'demand') {
      const yes = seededRoll('demand|' + c.n) * 100 < demandOdds(c);
      c.demanded = true;
      if (yes) c.stage = 'yield'; else c.tip = 'The captain rejects your demand. Weapons remain hot.';
      P.repaint(c);
      return true;
    }
    return false;
  }
  // An ending of the scene lands (pirates.js settled, before its effects do).
  function settled(choice, c) {
    const how = choice.pirate && choice.pirate.end, k = contractById(c.contract);
    if (!how || !k) return;
    c.over = how;
    const key = 'c' + c.n, met = c.stage !== 'detect' && c.kind === 'hunt', x = { key: met ? key : null, hunted: met };
    if (how === 'CAPTURED') Object.assign(x, { fee: pay(c.id, 'custody'), note: receiptFor(k, 'custody') });
    if (how === 'DESTROYED') Object.assign(x, { fee: pay(c.id, 'destroy'), salvage: salvageOf(c.id), note: receiptFor(k, 'destroy') });
    if (how === 'SPECIAL') x.fee = restitutionOf(c.id);
    if (how === 'EXPIRED' && c.kind === 'hunt' && isLocal(k)) x.note = receipts().returnUnpaid;
    close(k, how, x);
    if (how === 'CAPTURED') { record('captured', c.id, key); P.retire(c.id, 'captured'); }
    else if (how === 'DESTROYED') { record('destroyed', c.id, key); P.retire(c.id, 'destroyed'); }
    else if (how === 'SPECIAL') P.setRel(c.id, 'settled');
    else if (how === 'RELEASED') P.setRel(c.id, 'indebted', 'mercy');
  }

  /* ── The fight under a warrant ──────────────────────────────────── */
  function fightTerms(k, c) {
    const cap = P.captain(k.target), q = rules().tiers[k.tier], hunt = !!(c && c.kind === 'hunt');
    return { contract: k.id, hunt, hull: q.hull, damage: q.damage, hullMax: hullOf(k), profile: cap.profile, lock: !!(hunt && c.scanned),
      open: !!(hunt && (c.counter || (c.scanned && cap.profile !== 'heavy' && cap.profile !== 'normal'))), weakened: !!(hunt && c.counter && cap.profile === 'normal') };
  }
  // What a surrender pays, for the fight's own buttons.
  function surrenderTerms(f) {
    const k = contractById(f.contract);
    return { alive: pay(k.target, 'custody'), dead: pay(k.target, 'destroy'), salvage: salvageOf(k.target), detail: feeDetail(k) };
  }
  // One line of money in place of the ordinary haul (pirates.js endOutcome).
  function endFight(result, end, f) {
    const k = contractById(f.contract), how = result.outcome;
    if (!k) return;
    const dead = how === 'victory_destroyed' || how === 'victory_executed', alive = how === 'victory_surrendered';
    if (dead || alive) {
      const fee = pay(k.target, alive ? 'custody' : 'destroy'), salvage = dead && (how === 'victory_executed' || result.salvaged) ? salvageOf(k.target) : 0;
      Object.assign(f, { fee, salvage, note: receiptFor(k, alive ? 'custody' : 'destroy') });
      end.lootItems = fee + salvage ? [{ id: 'gold', label: 'Gold', count: fee + salvage }] : [];
      end.title = alive ? 'CUSTODY CONFIRMED' : 'BOUNTY CONFIRMED';
      end.body += '\n' + f.note + '\nBounty ' + fee + 'g' + (dead ? ', salvage ' + salvage + 'g' : '') + '.';
      if (alive) end.scene = null; // the drones take them; nobody boards
    } else if (f.hunt) end.body += '\n' + receipts()[how === 'escape' ? 'abandon' : 'lost'];
  }
  // The fight is over (once per fight): the file with it, unless they can still be met.
  function closeAfterFight(how, f) {
    const k = contractById(f.contract), x = { key: f.key, hunted: f.hunt, fee: f.fee, salvage: f.salvage, note: f.note };
    if (!k) return;
    if (how === 'victory_destroyed' || how === 'victory_executed') close(k, 'DESTROYED', x);
    else if (how === 'victory_surrendered') close(k, 'CAPTURED', x);
    else if (f.hunt) close(k, how === 'enemy_retreat' ? 'ESCAPED' : how === 'defeated' ? 'DEFEATED' : 'ABANDONED', { key: f.key, hunted: true });
  }

  /* ══ Most Wanted: what every voyage together has seen ═════════════ */
  const FILE_KEY = 'transplant_most_wanted_v1';
  const KEEP = 60; // entries kept per captain; older ones are folded into `past`
  const off = () => new URLSearchParams(location.search).has('debug');
  let memory = null, blocked = false; // a browser that stores nothing keeps this session's file
  const blank = () => ({ v: 1, voyages: {}, files: {} });
  function lifetime() {
    if (memory) return memory;
    try { const d = JSON.parse(localStorage.getItem(FILE_KEY)); if (d && d.v === 1 && d.files && d.voyages) return d; } catch (_) { blocked = true; }
    return blank();
  }
  function store(d) { try { localStorage.setItem(FILE_KEY, JSON.stringify(d)); memory = null; blocked = false; } catch (_) { memory = d; blocked = true; } }
  const RESULT = { met: 'MET', captured: 'CAPTURED', destroyed: 'DESTROYED', escaped: 'ESCAPED', released: 'RELEASED', defeated: 'DEFEATED' };
  /* What happened at one meeting (key), written over what was there. */
  function record(kind, id, key, x) {
    if (off() || !STATE.trail) return;
    const d = lifetime(), vid = S().voyage, f = d.files[id] || (d.files[id] = { log: [] });
    if (!d.voyages[vid]) d.voyages[vid] = Object.keys(d.voyages).length + 1;
    const full = vid + '|' + key;
    let e = f.log.find(y => y.key === full);
    if (!e) {
      f.log.push(e = { key: full, voyage: d.voyages[vid], trail: STATE.trail, gold: 0, salvage: 0, result: 'MET' });
      if (f.log.length > KEEP) { const o = f.log.shift(), p = f.past || (f.past = { n: 0, gold: 0, salvage: 0, high: 0, marks: [] }); p.n++; p.gold += o.gold; p.salvage += o.salvage; p.high = Math.max(p.high, o.gold); if (!p.marks.includes(o.result)) p.marks.push(o.result); }
    }
    const n = here();
    Object.assign(e, { stop: currentStop(), place: n ? n.name : '' });
    if (kind === 'met') Object.assign(e, { result: 'MET', gold: 0, salvage: 0, mode: (P.activeContact() || {}).source === 'hunt' ? (active() || {}).hunt : null }); // the meeting, before anything came of it
    else if (kind) e.result = RESULT[kind];
    if (x) Object.assign(e, x);
    store(d);
  }
  const marksOf = f => (f ? [...new Set(((f.past && f.past.marks) || []).concat(f.log.map(e => e.result)))] : []);
  function totals() {
    const d = lifetime(), t = { met: 0, captured: 0, destroyed: 0, escaped: 0, gold: 0, salvage: 0, high: 0 };
    for (const f of Object.values(d.files)) {
      const m = marksOf(f);
      t.met++;
      if (m.includes('CAPTURED')) t.captured++;
      if (m.includes('DESTROYED')) t.destroyed++;
      if (m.includes('ESCAPED')) t.escaped++;
      for (const e of f.log.concat(f.past ? [f.past] : [])) { t.gold += e.gold; t.salvage += e.salvage; t.high = Math.max(t.high, e.high || e.gold); }
    }
    return t;
  }
  const hasFiles = () => Object.keys(lifetime().files).length > 0;
  const clearFiles = () => { memory = null; try { localStorage.removeItem(FILE_KEY); } catch (_) {} };

  const Bounty = {
    KIND, desk, active, contractById, contractFor, files, pay, salvageOf, restitutionOf, feeText, feeDetail, receiptFor, place, markers, board, refusal, accept, abandon, isLast, docked, remote, reachable,
    canLaunch, launch, launchCost, huntSpan, span, berth, gone, sweep, due, openSearch, openHunt, build, act, settled, beforeLeaving, warning, ask, laneChosen, fightTerms, surrenderTerms, endFight, closeAfterFight,
    record, lifetime, marksOf, totals, hasFiles, clearFiles, blocked: () => blocked, recordingOff: off, demandOdds, hullOf,
  };
  Object.assign(window, {
    // engine API
    Bounty,
  });
})();
