'use strict';
/* ────────────────────────────────────────────────────────────────
   BOUNTY BOARD screens (ruling 155; the approved Bounty Board review):
   #overlay-bounty — the board of notices, one warrant up close, a comms
   preview, and the Ship's Log's Bounties page; #overlay-wanted — Most
   Wanted, the lifetime file. Rules and numbers: engine/js/bounty.js.

   Printed posters never move: they are the still cell of the captain's
   sheet, whatever is hovered. Only the live feeds do (the ship, 60
   frames at 12 a second; the captain on comms, half a second at rest,
   then nine cells over a second and a half), and they stop with the
   screen and under reduced motion.

   Opened from Market Row (BOUNTY BOARD), the Ship's Log (BOUNTIES) and
   Records (MOST WANTED); closing returns the focus to where it was.
   ──────────────────────────────────────────────────────────────── */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => escapeHTML(String(s == null ? '' : s));
  const all = () => MOD.pirate_captains || [];
  const cap = id => Pirates.captain(id);
  const file = id => id.slice(3);
  const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ── The paper: printed once, the same on every visit ───────────── */
  const COLOURS = [['#f0dba9', '#713121', '#38515a', '#4b626a'], ['#dedcb9', '#204745', '#443748', '#564a59'], ['#eac097', '#8b211d', '#223b41', '#374d53'],
    ['#ece0c0', '#58344c', '#344357', '#45586c'], ['#eac98d', '#573825', '#4d3834', '#614744'], ['#d3d8c4', '#383b59', '#333748', '#44495c']];
  const PILOT = [3, 16, 33]; // the three notices drawn by hand; the rest are cut from their file number
  const EDGES = [
    '34px 0,74px 0,76px 3px,90px 3px,92px 0,100% 0,100% 154px,254px 154px,254px 160px,248px 164px,256px 164px,256px 176px,100% 176px,100% 398px,252px 398px,252px 408px,248px 408px,248px 416px,238px 416px,238px 422px,162px 422px,162px 424px,63px 424px,63px 421px,51px 421px,51px 424px,0 424px,0 343px,6px 340px,0 337px,0 34px',
    '0 0,100% 0,100% 396px,230px 424px,0 424px,0 310px,3px 310px,3px 302px,0 302px,0 270px,9px 266px,0 264px,0 80px,4px 76px,0 75px',
    '0 12px,8px 12px,8px 6px,18px 6px,18px 2px,40px 2px,40px 0,69px 0,73px 6px,78px 0,242px 0,258px 16px,258px 254px,252px 254px,252px 260px,246px 264px,254px 264px,254px 278px,258px 278px,258px 384px,254px 384px,254px 392px,258px 392px,258px 424px,209px 424px,209px 420px,202px 420px,202px 424px,36px 424px,0 388px,0 114px,6px 114px,6px 106px,0 106px',
  ];
  function stock(i) {
    const k = PILOT.indexOf(i);
    if (k >= 0) return { fold: k, cut: EDGES[k], size: [34, 28, 36][k], offset: 0, pins: k === 1, style: k };
    let seed = (i + 3) * 1033;
    const rand = n => Math.floor((seed = seed * 16807 % 2147483647) * n / 2147483647);
    const fold = (i + Math.floor(i / 4)) % 3, size = 18 + rand(9) * 2;
    const tl = fold === 0 ? size : rand(4) * 2, tr = fold === 2 ? 16 : rand(5) * 2, br = fold === 1 ? size : rand(6) * 2, bl = fold === 2 ? size : rand(5) * 2;
    const points = [[tl, 0]];
    const tear = (x, y, u, v) => {
      const m = 2 + rand(4) * 2, l = 2 + rand(3) * 2;
      for (const [a, b] of [[0, 0], [2, 2], [2, m], [l, m], [l, 2], [l + 4, 2], [l + 4, 0]]) points.push([x + u * a - v * b, y + v * a + u * b]);
    };
    tear(44 + rand(24), 0, 1, 0); points.push([258 - tr, 0], [258, tr]);
    for (const h of [50, 180, 314]) if (rand(4)) tear(258, h + rand(54), 0, 1);
    points.push([258, 424 - br], [258 - br, 424]);
    tear(70 + rand(120), 424, -1, 0); points.push([bl, 424], [0, 424 - bl]);
    for (const h of [360, 230, 100]) if (rand(4)) tear(0, h - rand(40), 0, -1);
    points.push([0, tl]);
    return { cut: points.map(([x, y]) => x + 'px ' + y + 'px').join(','), fold, size, offset: rand(31) - 15, pins: fold !== 0 && rand(2) === 1, style: (i * 7 + Math.floor(i / 5)) % 6 };
  }
  function mark(result) {
    if (!result) return '';
    if (result === 'ACTIVE') return '<div class="bb-flag"><div><i></i>ACTIVE</div></div>';
    if (result === 'CAPTURED') return '<div class="bb-seal"><i></i><div><b>CAPTURED</b><small>LANE AUTHORITY</small></div></div>';
    return '<div class="bb-stamp">' + esc(result === 'SPECIAL' ? 'SETTLED' : result) + '</div>';
  }
  // o: { act (a button that opens it), result (its stamp) }
  function paper(id, o) {
    o = o || {};
    const t = cap(id), i = all().indexOf(t), p = stock(i), [pap, ink, back, line] = COLOURS[p.style], tag = o.act ? 'button' : 'div';
    return `<${tag} class="bb-notice"${o.act ? ` type="button" data-act="${esc(o.act)}" aria-label="${esc(t.name + ', ' + t.tier + ', ' + t.gold + ' gold, ' + t.terms.toLowerCase())}"` : ''} style="--paper:${pap};--ink:${ink};--back:${back};--line:${line}">
      <div class="bb-paper ${['sheet0', 'sheet1', 'sheet2'][p.fold]}" style="--size:${p.size}px;clip-path:polygon(${p.cut})"><div class="bb-serial"${p.pins ? ' style="right:34px"' : ''}>${esc(t.id)}</div><div class="bb-wanted">WANTED</div><div class="bb-rule"></div>
      <div class="bb-photo"><canvas width="96" height="96" data-face="${esc(id)}"></canvas></div>
      <div class="bb-name">${esc(t.name.toUpperCase())}</div><div class="bb-ship${t.ship.length + t.species.length > 21 ? ' long' : ''}">${esc(t.species.toUpperCase())} · ${esc(t.ship.toUpperCase())}</div>
      <div class="bb-threat">${'<i></i>'.repeat(t.threat)}<span>${esc(t.tier.toUpperCase())}</span></div>
      <div class="bb-pay">${t.gold} GOLD</div><div class="bb-terms">${esc(t.terms)}</div><canvas class="bb-grain" width="129" height="212" data-grain="${i}"></canvas></div>
      ${p.pins ? '<i class="bb-pin"></i><i class="bb-pin right"></i>' : `<i class="bb-clip" style="margin-left:${p.offset}px"></i>`}
      ${mark(o.result)}</${tag}>`;
  }

  /* ── Pictures ───────────────────────────────────────────────────── */
  const images = new Map();
  function image(url) {
    let p = images.get(url);
    if (!p) { p = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => { images.delete(url); no(); }; im.src = url; }); images.set(url, p); }
    return p;
  }
  const faceUrl = t => 'sprites/npc/pirate/' + t.species + '/' + t.portrait + '/spritesheet.png';
  const shipUrl = t => 'sprites/backgrounds/ship_exterior/pirate/' + t.species + '/' + t.exterior + '/spritesheet.png';
  // Cell f of a talking head's 3 × 3 sheet; 9 is the still pose beside it.
  function drawFace(c, im, f) {
    const g = c.getContext('2d');
    g.clearRect(0, 0, 96, 96); g.imageSmoothingEnabled = false;
    g.drawImage(im, f === 9 ? 295 : 1 + 98 * (f % 3), f === 9 ? 1 : 1 + 98 * Math.floor(f / 3), 96, 96, 0, 0, 96, 96);
  }
  function printStills(host) {
    host.querySelectorAll('canvas[data-face]').forEach(c => image(faceUrl(cap(c.dataset.face))).then(im => {
      if (!c.isConnected) return;
      drawFace(c, im, 9);
      if (c.dataset.sealed) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#405169'; g.fillRect(0, 0, 96, 96); g.globalCompositeOperation = 'source-over'; }
    }, () => {}));
    host.querySelectorAll('canvas[data-grain]').forEach(c => {
      const g = c.getContext('2d'); let n = 8542 + +c.dataset.grain;
      const rand = () => (n = n * 16807 % 2147483647) / 2147483647;
      for (let k = 0; k < 1700; k++) { g.fillStyle = k % 2 ? '#6a350e12' : '#ffffff24'; const x = Math.floor(rand() * 129), y = Math.floor(rand() * 212); if (y < 36 || y > 134 || x < 7 || x > 121) g.fillRect(x, y, 1, 1); }
    });
  }
  // One live feed at a time: draw(ms) until the canvas goes or another starts.
  let feed = 0;
  function live(c, draw) {
    const mine = ++feed, t0 = performance.now(); let last = -1;
    const step = now => {
      if (mine !== feed || !c.isConnected) return;
      if (!PauseBus.paused || last < 0) last = draw(Math.max(0, now - t0), last);
      if (!still()) requestAnimationFrame(step);
    };
    step(t0);
  }
  function feedShip(c, t) {
    image(shipUrl(t)).then(im => {
      if (!c.isConnected) return;
      const w = im.width / 10, h = im.height / 6, g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      live(c, (ms, last) => {
        const f = Math.floor(ms * 0.012) % 60;
        if (f !== last) { g.clearRect(0, 0, c.width, c.height); g.drawImage(im, f % 10 * w, Math.floor(f / 10) * h, w, h, Math.floor((c.width - w) / 2), Math.floor((c.height - h) / 2), w, h); c.dataset.frame = f; }
        return f;
      });
    }, () => {});
  }
  function feedFace(c, t) {
    image(faceUrl(t)).then(im => {
      if (!c.isConnected) return;
      live(c, (ms, last) => {
        const at = ms % 2000, f = at < 500 ? 9 : Math.floor((at - 500) * 9 / 1500);
        if (f !== last) { drawFace(c, im, f); c.dataset.frame = f; }
        return f;
      });
    }, () => {});
  }

  /* ══ The board, a warrant, comms, the log's page ══════════════════ */
  let view = 'board', sel = null, line = 'hail', from = null, back = null;
  const host = () => $('overlay-bounty');
  const isOpen = id => { const o = $(id); return !!o && o.classList.contains('active'); };
  const btn = (text, act, cls, off) => `<button type="button" class="bb-btn ${cls || ''}" data-act="${act}"${off ? ' disabled' : ''}>${esc(text)}</button>`;

  function openBountyBoard(v) {
    view = v === 'log' ? 'log' : 'board'; back = view;
    from = document.activeElement;
    showOverlay('overlay-bounty');
    paint();
    if (view === 'board') resaveEventProgress(); // the notices just posted are in the save too
    focusFirst(host());
  }
  function closeBoard() {
    feed++;
    hideOverlay('overlay-bounty');
    host().innerHTML = '';
    refocus(from); from = null;
  }
  // Back to the control that opened this, or its twin if the screen was drawn again.
  function refocus(el) {
    if (el && el.isConnected && el.offsetParent !== null) { el.focus({ preventScroll: true }); return; }
    if (isOpen('overlay-shipslog')) { $('slog-bounties').focus({ preventScroll: true }); return; }
    const row = [...document.querySelectorAll('#enc-choices .enc-choice')].find(b => /BOUNTY BOARD/i.test(b.textContent));
    if (row) row.focus({ preventScroll: true });
  }
  function focusFirst(h) { const b = h.querySelector('[data-first]') || h.querySelector('.bb-notice, .bb-btn:not(:disabled), .mw-btn'); if (b) b.focus({ preventScroll: true }); }

  const trailName = () => ({ lunar: 'LUNAR', mars: 'MARS', interstellar: 'INTERSTELLAR' }[STATE.trail] || '');
  const caps = () => { const q = Pirates.rules().bounty, t = Pirates.tr(); return { used: Bounty.desk().accepted, total: q.total[t] }; };
  const resultOf = id => { const k = Bounty.contractFor(id); if (k) return 'ACTIVE'; const c = Bounty.files().find(x => x.target === id); return c ? c.result : Pirates.alive(id) ? null : 'WITHDRAWN'; };
  function frame(title, side, body, left, right, cls) {
    const o = host();
    o.setAttribute('aria-label', title);
    o.innerHTML = `<header class="bb-top"><strong>${esc(title)}</strong><span>${esc(trailName())} / ${esc(side)}</span><b>${STATE.goldAmount} GOLD</b></header><section class="bb-stage ${cls || ''}">${body}</section><footer class="bb-foot"><span>${esc(left)}</span><div class="bb-actions">${right}</div></footer>`;
    const where = o.querySelector('.bb-top span');
    if (where.scrollWidth > where.clientWidth) { where.tabIndex = 0; where.dataset.tipDescription = where.textContent; where.onfocus = () => Tooltip.show(where); where.onblur = () => Tooltip.hide(); } // cut short: the whole of it on hover or Tab
    printStills(o);
  }
  const sideText = () => (Bounty.isLast(STATE.byId[STATE.currentId]) ? 'FINAL STATION' : 'MARKET ROW');
  function paint() {
    feed++;
    const k = Bounty.active();
    if (view === 'log') return paintLog(k);
    const st = Bounty.board();
    if (view === 'board') {
      const { used, total } = caps();
      const body = st.offers.length ? st.offers.map(o => paper(o.target, { act: 'open:' + o.target, result: resultOf(o.target) })).join('') : '<div class="bb-none">No notices posted.</div>';
      frame('BOUNTY BOARD', sideText(), body, k ? 'On file: ' + cap(k.target).name + '. ' + used + ' of ' + total + ' accepted.' : used + ' of ' + total + ' accepted. Select a notice to inspect it.',
        (k ? btn('ACTIVE BOUNTY', 'open:' + k.target, 'primary') : '') + btn('MOST WANTED', 'wanted') + btn('CLOSE', 'close'));
      return;
    }
    const t = cap(sel), offer = st && st.offers.find(o => o.target === sel), result = resultOf(sel);
    if (view === 'comms') {
      const words = ['hail', 'surrender', 'escape'].filter(w => t[w]);
      frame('COMMS / ' + t.id, sideText(), paper(sel, { result }) + `<article class="bb-panel comms"><label>COMMUNICATIONS ON RECORD</label>
        <div class="bb-monitor"><canvas width="96" height="96" data-live="face"></canvas><label>TRANSMITTING</label><span>${esc(t.ship.toUpperCase())}</span></div>
        <div class="bb-who"><h2>${esc(t.name.toUpperCase())}</h2><span>${esc(t.personality)}</span></div>
        <div class="bb-say">“${esc(t[line])}”</div>
        <div class="bb-intel"><b>HABIT</b>${esc(t.behavior)}<br><b>TACTIC</b>${esc(t.tactic)}<br><b>SURRENDER</b>${!t.surrender ? 'Never' : t.terms === 'DESTROY ON SIGHT' ? 'Possible, no capture payment' : 'Possible at low hull'}</div>
        <div class="bb-actions">${words.map(w => btn(w.toUpperCase(), 'say:' + w, w === line ? 'primary' : '')).join('')}</div></article>`,
        'Recorded traffic. Nobody is on the line.', btn('WARRANT', 'open:' + sel) + btn('BACK TO BOARD', 'board'));
      feedFace(host().querySelector('[data-live]'), t);
      return;
    }
    // One warrant.
    const c = k && k.target === sel ? k : Bounty.files().find(x => x.target === sel) || null, closed = c && c.state === 'closed', no = offer && !c ? Bounty.refusal(offer) : null;
    const q = Bounty.launchCost();
    const act = closed || result === 'WITHDRAWN' ? '' : c ? (c.hunt === 'local' ? btn('LAUNCH · ' + q.fuel + ' FUEL + ' + q.days + ' DAY', 'launch', 'primary', !Bounty.canLaunch()) : btn('MAP', 'map', 'primary')) + btn('ABANDON', 'abandon') : btn('ACCEPT CONTRACT', 'accept', 'primary', !!no);
    const total = closed ? c.fee + c.salvage : 0, when = c || offer;
    const pays = (t.surrender ? 'Capture ' + Bounty.pay(sel, 'custody') + 'g' : 'No surrender') + ' / ' + (t.terms === 'WANTED ALIVE' ? 'Recovery ' : 'Destroy ') + Bounty.pay(sel, 'destroy') + 'g';
    frame(closed ? 'CONTRACT FILE' : c ? 'ACTIVE BOUNTY' : 'WARRANT ' + t.id, sideText(), paper(sel, { result }) + `<article class="bb-panel"><label>LANE AUTHORITY / ${esc(Bounty.KIND[when.hunt])}</label>
      <div class="bb-monitor"><canvas width="488" height="135" data-live="ship"></canvas><label>${closed ? 'ARCHIVE' : 'LIVE FEED'}</label></div>
      <h2>${esc(closed ? (total ? 'BOUNTY CONFIRMED' : c.result === 'SPECIAL' ? 'SETTLED' : c.result) : t.charge)}</h2>
      <div>${esc(closed ? c.note : t.story)}</div>
      <div class="bb-intel">${closed ? esc(t.name + ' / ' + t.ship) : `<b>LOCATION</b>${esc(Bounty.place(when))}<br><b>WEAPONS</b>${esc(t.guns)}<br>${daysLine(when)}`}</div>
      <div class="bb-payout">${closed ? 'Bounty ' + c.fee + 'g · Salvage ' + c.salvage + 'g' : esc(pays)}</div>
      <div class="bb-actions">${act}</div></article>`,
      no || (closed ? 'Filed with the Authority.' : c ? (c.hunt === 'local' && !Bounty.canLaunch() ? 'Needs ' + q.fuel + ' fuel.' : riskOf(c) || 'Warrant on file.') : riskOf(offer) || (Bounty.lifetime().files[sel] ? 'Previously encountered.' : 'No fee, no cargo space needed.')),
      btn('COMMS', 'comms') + btn(back === 'log' ? 'BACK TO LOG' : 'BACK TO BOARD', back === 'log' ? 'logview' : 'board'));
    feedShip(host().querySelector('[data-live]'), t);
  }

  function paintLog(k) {
    const closed = Bounty.files(), sum = f => closed.reduce((n, c) => n + c[f], 0), { used, total } = caps();
    const t = k && cap(k.target);
    const body = `<article class="bb-ledger" tabindex="0"><h2>ACTIVE BOUNTY</h2>` + (t ? `<p><label>${esc(t.id)} / ${esc(Bounty.KIND[k.hunt])}</label>${esc(t.name.toUpperCase())} · ${esc(t.species.toUpperCase())} · ${esc(t.ship)}<br>LOCATION · ${esc(Bounty.place(k))}<br>WEAPONS · ${esc(t.guns)}<br>DAYS · ${esc(daysText(k))}<br>${esc(k.terms)} · ${k.gold}g face value</p>` : `<p>No active warrant.${Bounty.remote() && !Bounty.refusal() ? ' The Lane Authority has one on file for ships without a berth.' : ''}</p>`) +
      `<div class="bb-bar"><h2>CLOSED FILES / ${closed.length}</h2><span>${sum('fee')}g bounties · ${sum('salvage')}g salvage</span></div>` +
      (closed.map(c => { const x = cap(c.target); return `<p><label>${esc(x.id)} / ${esc(x.name.toUpperCase())} / ${esc(x.ship.toUpperCase())}</label>${esc(c.result === 'SPECIAL' ? 'SETTLED' : c.result)} · ${esc(Bounty.KIND[c.hunt])} · ${c.fee}g bounty + ${c.salvage}g salvage</p>`; }).join('') || '<p>No completed or failed contracts yet.</p>') + '</article>';
    const n = STATE.byId[STATE.currentId];
    frame("SHIP'S LOG / BOUNTIES", (n && n.name || '').toUpperCase(), body, 'Current voyage · ' + used + ' of ' + total + ' accepted',
      (Bounty.reachable() ? btn(Bounty.remote() ? 'AUTHORITY RELAY' : 'BOUNTY BOARD', 'fromlog') : '') + (k ? btn('MAP', 'map') : '') + btn('MOST WANTED', 'wanted', 'primary') + btn('LOG', 'close'), 'ledger');
  }

  /* What a warrant asks of the schedule (ruling 156), in one line. */
  function daysText(k) {
    const { left, spare } = deliveryOutlook();
    return 'Takes ' + Bounty.span(Bounty.huntSpan(k)) + ' · ' + (left < 0 ? 'deadline passed' : spare < 0 ? 'already about ' + dayCount(-spare) + ' late' : 'about ' + dayCount(spare) + ' to spare');
  }
  const riskOf = k => deadlineRisk(...Bounty.huntSpan(k));
  const daysLine = k => `<b>DAYS</b><span${riskOf(k) ? ' class="bb-risk"' : ''}>${esc(daysText(k))}</span>`;
  /* What a local pursuit leaves aboard, before the engines light. */
  function launchNote(t) {
    const q = Bounty.launchCost(), r = STATE.resources, d = dailyDraw(), after = (k, x) => Math.max(0, Math.round(r[k] - x));
    const { left, travel, spare } = deliveryOutlook(), then = spare - q.days, [leave, take, scrap] = fightDays();
    const lines = ['Launch: ' + q.fuel + ' fuel, ' + dayCount(q.days) + ' and a day’s provisions.',
      'Leaves ' + after('fuel', q.fuel) + ' fuel, ' + after('food', d.food * q.days) + ' food, ' + after('water', d.water * q.days) + ' water, ' + after('o2', d.o2 * q.days) + ' oxygen.', '',
      left < 0 ? 'Deadline: passed ' + dayCount(-left) + ' ago' : 'Deadline: ' + dayCount(left) + ' away',
      'Still to fly: about ' + dayCount(travel),
      then < 0 ? 'Once launched: about ' + dayCount(-then) + ' late' : 'To spare once launched: about ' + dayCount(then), '',
      'A fight adds: leave the wreck ' + dayCount(leave) + (t.surrender ? ', custody ' + take : '') + ', salvage ' + scrap + '.'];
    const over = [[leave, 'leaving the wreck'], t.surrender && [take, 'custody'], [scrap, 'salvage']].filter(x => x && x[0] > then).map(x => x[1]);
    const warn = left < 0 ? 'The delivery is already late. Every day here adds to it.'
      : then < 0 ? 'This pursuit is likely to make the delivery late.'
      : over.length ? (over.length > (t.surrender ? 2 : 1) ? 'Any fight' : Cap(over.join(' or '))) + ' may make the delivery late.' : null;
    return { message: lines.join('\n'), warn };
  }
  const Cap = s => s[0].toUpperCase() + s.slice(1);
  function boardAct(op) {
    const [what, id] = op.split(':');
    if (what === 'close') return closeBoard();
    if (what === 'board' || what === 'logview') { const was = sel; view = what === 'board' ? 'board' : 'log'; paint(); const p = was && host().querySelector(`[data-act="open:${was}"]`); if (p) p.focus({ preventScroll: true }); else focusFirst(host()); return; }
    if (what === 'fromlog') { back = 'board'; view = 'board'; paint(); return focusFirst(host()); }
    if (what === 'open') { sel = id; if (view === 'board') back = 'board'; view = 'warrant'; paint(); return focusFirst(host().querySelector('.bb-panel')); }
    if (what === 'comms') { view = 'comms'; line = 'hail'; paint(); return host().querySelector('[data-act="say:hail"]').focus({ preventScroll: true }); }
    if (what === 'say') { line = id; paint(); return host().querySelector(`[data-act="say:${id}"]`).focus({ preventScroll: true }); }
    if (what === 'wanted') return openMostWanted();
    if (what === 'map') return openMap();
    if (what === 'accept') { if (Bounty.accept(sel)) { paint(); focusFirst(host().querySelector('.bb-panel')); } return; }
    if (what === 'abandon') {
      tpConfirm({ title: 'ABANDON THE WARRANT?', message: 'No fee. What it has cost so far stays spent, and this notice will not be posted again this voyage.', yes: 'ABANDON', no: 'KEEP IT', danger: true }).then(yes => { if (yes) { Bounty.abandon(); paint(); focusFirst(host()); } });
      return;
    }
    if (what === 'launch') {
      const k = Bounty.active();
      tpConfirm(Object.assign({ title: 'LAUNCH THE PURSUIT?', yes: 'LAUNCH', no: 'STAY DOCKED' }, launchNote(cap(k.target)))).then(yes => {
        if (!yes || Bounty.active() !== k || !Bounty.canLaunch()) return;
        closeBoard(); hideOverlay('overlay-shipslog');
        Bounty.launch();
      });
    }
  }
  // The voyage map over this screen; closing it comes back here.
  function openMap() {
    const m = $('overlay-map');
    m.classList.add('over-board');
    showOverlay('overlay-map');
    renderMapOverlay();
    $('ovmap-close').focus({ preventScroll: true });
  }

  /* ══ Most Wanted ══════════════════════════════════════════════════ */
  let mwFile = null, mwFrom = null;
  const RESULT_WORD = { SPECIAL: 'SETTLED', DEFEATED: 'LOSS' };
  const TRAIL = { lunar: 'Lunar', mars: 'Mars', interstellar: 'Interstellar' };
  function medals(f) {
    const m = Bounty.marksOf(f), one = (t, c) => `<span class="mw-medal ${c || ''}">${esc(t)}</span>`;
    const text = (m.includes('CAPTURED') ? one('CAPTURED') : '') + (m.includes('DESTROYED') ? one('DESTROYED', 'lost') : '');
    if (text || !m.length) return text;
    const last = f.log.length ? f.log[f.log.length - 1].result : m[0];
    return one(RESULT_WORD[last] || last, 'other');
  }
  // Where this captain stands in the voyage under way.
  function standing(id) {
    if (!STATE.trail || STATE.ended || !STATE.nodes.length || !Pirates.peek()) return 'No word of them this voyage.';
    const k = Bounty.contractFor(id), c = Bounty.files().find(x => x.target === id);
    if (k) return 'Active warrant · ' + Bounty.place(k);
    if (c) return 'File closed · ' + (RESULT_WORD[c.result] || c.result).toLowerCase();
    if (!Pirates.alive(id)) return Pirates.S().retired[id] === 'captured' ? 'In custody' : 'Ship destroyed';
    const st = Bounty.reachable() && Bounty.board();
    if (st && st.offers.some(o => o.target === id)) return 'Posted at this station';
    return Pirates.hist(id) ? 'Met, and still out there' : 'No current listing';
  }
  function openMostWanted() {
    mwFile = null; mwFrom = document.activeElement;
    showOverlay('overlay-wanted');
    paintWanted();
    $('overlay-wanted').querySelector('.mw-x').focus({ preventScroll: true });
  }
  function closeWanted() {
    feed++;
    hideOverlay('overlay-wanted');
    $('overlay-wanted').innerHTML = '';
    if (isOpen('overlay-bounty')) { const c = host().querySelector('[data-live]'); if (c) (c.dataset.live === 'ship' ? feedShip : feedFace)(c, cap(sel)); }
    if (window.refreshRecordsButton) refreshRecordsButton();
    if (mwFrom && mwFrom.isConnected) mwFrom.focus({ preventScroll: true });
    mwFrom = null;
  }
  const mwBtn = (act, text, cls) => `<button type="button" class="mw-btn ${cls || ''}" data-mw="${act}">${esc(text)}</button>`;
  const known = () => { const f = Bounty.lifetime().files; return all().filter(t => f[t.id]).map(t => t.id); };
  function paintWanted() {
    feed++;
    const d = Bounty.lifetime(), t = Bounty.totals(), list = all(), o = $('overlay-wanted');
    const caption = Bounty.blocked() ? 'THIS SESSION ONLY' : Bounty.recordingOff() ? 'NOT RECORDING' : 'LIFETIME RECORD';
    let h = `<div id="mw-card"><div class="mw-header"><h1>RECORDS / MOST WANTED</h1><span>${caption}</span><button type="button" class="mw-btn mw-x" data-mw="close" aria-label="Close">×</button></div>`;
    if (!mwFile) {
      const surrender = list.filter(x => x.surrender).length;
      const nums = [['ENCOUNTERED', t.met, '/' + list.length], ['CAPTURED', t.captured, '/' + surrender], ['DESTROYED', t.destroyed, '/' + list.length], ['ESCAPED', t.escaped, ''], ['EARNINGS', t.gold + 'g', ''], ['HIGHEST', t.high + 'g', '']];
      h += '<div class="mw-totals">' + nums.map(([k, v, x]) => `<div><span>${k}</span><strong>${v}${x ? '<small> ' + x + '</small>' : ''}</strong></div>`).join('') + '</div><div class="mw-files">';
      const kinds = [...new Set(list.map(x => x.species))];
      h += kinds.map(s => `<div class="mw-col">${esc(s.toUpperCase())}</div>`).join('');
      const by = kinds.map(s => list.filter(x => x.species === s));
      for (let r = 0; r < 5; r++) for (const col of by) {
        const x = col[r], f = d.files[x.id], now = !!(Pirates.peek() && !STATE.ended && Bounty.contractFor(x.id));
        h += `<button type="button" data-mw="f:${x.id}" class="mw-one ${f ? '' : 'sealed'}${now ? ' now' : ''}" aria-label="${f ? esc(x.name) : 'File ' + file(x.id) + ', sealed'}"><em>${file(x.id)}</em>${now ? '<i class="mw-dot"></i>' : ''}<canvas width="96" height="96" data-face="${x.id}"${f ? '' : ' data-sealed="1"'}></canvas><div class="mw-flags">${f ? medals(f) : ''}</div><div class="mw-who">${f ? esc(x.name.toUpperCase()) : 'SEALED'}</div></button>`;
      }
      h += `</div><div class="mw-end"><span id="mw-hint">${known().length ? surrender + ' can surrender. Earnings leave out ' + t.salvage + 'g of salvage.' : 'Meet a captain to open a file. Reading a poster keeps it sealed.'}</span>${known().length ? mwBtn('clear', 'CLEAR FILES') : ''}${mwBtn('close', 'CLOSE')}</div>`;
    } else {
      const x = cap(mwFile), f = d.files[mwFile], rows = f.log.slice().reverse(), gold = f.log.reduce((n, e) => n + e.gold, 0) + (f.past ? f.past.gold : 0), n = f.log.length + (f.past ? f.past.n : 0);
      h += `<div class="mw-detail"><aside>${paper(mwFile)}<div class="mw-tags">${medals(f)}</div></aside><article><div class="mw-top"><div><label>${esc(x.id)} / ${esc(x.species.toUpperCase())}</label><h2>${esc(x.name.toUpperCase())}</h2><p>${esc(x.ship.toUpperCase())} · ${esc(x.tier)}</p><p class="muted">${esc(x.personality)}</p></div><canvas data-live="ship" width="152" height="112"></canvas></div>
        <div><div class="mw-label">${esc(x.charge)}</div><p>${esc(x.story)}</p></div><div class="mw-current"><span class="mw-label">THIS VOYAGE</span>${esc(standing(mwFile))}</div>
        <div class="mw-label">ENCOUNTERS / ${n} &nbsp; BOUNTIES / ${gold}G</div><div class="mw-history" tabindex="0">` +
        rows.map(e => `<div class="mw-line"><span>VOYAGE ${String(e.voyage).padStart(2, '0')}<small>${TRAIL[e.trail] || ''} / Stop ${e.stop}</small></span><span>${e.mode ? Bounty.KIND[e.mode] : 'ENCOUNTER'}<small>${esc(e.place)}</small></span><b class="${e.result === 'CAPTURED' ? 'caught' : e.result === 'DESTROYED' ? 'wreck' : ''}">${esc(e.result === 'DEFEATED' ? 'OUR DEFEAT' : RESULT_WORD[e.result] || e.result)}</b><span>${e.gold}g bounty<small>${e.salvage ? '+' + e.salvage + 'g salvage' : 'No salvage'}</small></span></div>`).join('') +
        `</div></article></div><div class="mw-end"><span>${x.surrender ? 'Marks carry over between voyages.' : 'This species never surrenders.'}</span>${mwBtn('prev', '< PREV')}${mwBtn('next', 'NEXT >')}${mwBtn('back', 'ALL FILES', 'first')}</div>`;
    }
    o.innerHTML = h + '</div>';
    printStills(o);
    const c = o.querySelector('[data-live]');
    if (c) feedShip(c, cap(mwFile));
  }
  function wantedAct(op) {
    const o = $('overlay-wanted'), [what, id] = op.split(':');
    if (what === 'close') return closeWanted();
    if (what === 'back') { const was = mwFile; mwFile = null; paintWanted(); const b = o.querySelector(`[data-mw="f:${was}"]`); if (b) b.focus({ preventScroll: true }); return; }
    if (what === 'prev' || what === 'next') { const k = known(); mwFile = k[(k.indexOf(mwFile) + k.length + (what === 'prev' ? -1 : 1)) % k.length]; paintWanted(); return o.querySelector(`[data-mw="${what}"]`).focus({ preventScroll: true }); }
    if (what === 'f') {
      if (!known().includes(id)) { $('mw-hint').textContent = id + ': sealed. Meet this captain to open the file.'; return; }
      mwFile = id; paintWanted(); return o.querySelector('[data-mw="back"]').focus({ preventScroll: true });
    }
    if (what === 'clear') tpConfirm({ title: 'CLEAR LIFETIME FILES?', message: 'Every captain’s file closes and the totals go back to zero. This voyage, its gold and its closed warrants stay as they are.', yes: 'CLEAR FILES', no: 'KEEP THEM', danger: true })
      .then(yes => { if (yes) { Bounty.clearFiles(); mwFile = null; paintWanted(); o.querySelector('.mw-x').focus({ preventScroll: true }); } });
  }

  /* ── Keys: Escape goes back one page, Tab stays inside, arrows move ── */
  function onKey(e) {
    const top = isOpen('overlay-wanted') ? $('overlay-wanted') : isOpen('overlay-bounty') ? host() : null;
    if (!top || PauseMenu.isOpen() || document.querySelector('.tp-confirm-overlay')) return;
    const map = $('overlay-map');
    if (map.classList.contains('active')) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeMap(); } return; }
    const wanted = top.id === 'overlay-wanted';
    if (e.key === 'Escape') {
      if (wanted) wantedAct(mwFile ? 'back' : 'close');
      else boardAct(view === 'comms' ? 'open:' + sel : view === 'warrant' ? (back === 'log' ? 'logview' : 'board') : 'close');
    } else if (e.key === 'Tab') {
      const list = [...top.querySelectorAll('button:not(:disabled),[tabindex="0"]')].filter(b => b.offsetWidth), i = list.indexOf(document.activeElement);
      if (list.length) list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus({ preventScroll: true });
    } else if (/^Arrow/.test(e.key) && !(document.activeElement && document.activeElement.tabIndex === 0 && document.activeElement.tagName !== 'BUTTON')) {
      const files = wanted && !mwFile, list = [...top.querySelectorAll(files ? '.mw-one' : wanted ? '.mw-end .mw-btn' : 'button:not(:disabled)')], i = list.indexOf(document.activeElement);
      const by = files ? { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1 }[e.key] : { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (list.length) list[i < 0 ? 0 : (i + by + list.length) % list.length].focus({ preventScroll: true });
    } else if (e.key === 'Enter' || e.key === ' ') { e.stopImmediatePropagation(); return; } // the focused button's own; never the scene behind
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }
  function closeMap() { const m = $('overlay-map'); hideOverlay('overlay-map'); m.classList.remove('over-board'); const b = host().querySelector('[data-act="map"]'); if (b) b.focus({ preventScroll: true }); }

  function wire() {
    const b = host(), w = $('overlay-wanted');
    b.addEventListener('click', e => { const x = e.target.closest('[data-act]'); if (x && !x.disabled) boardAct(x.dataset.act); });
    w.addEventListener('click', e => { const x = e.target.closest('[data-mw]'); if (x) wantedAct(x.dataset.mw); });
    document.addEventListener('keydown', onKey, true);
    $('ovmap-close').addEventListener('click', () => { if ($('overlay-map').classList.contains('over-board')) closeMap(); });
    $('slog-bounties').addEventListener('click', () => openBountyBoard('log'));
    $('rec-wanted').addEventListener('click', openMostWanted);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();

  // A load over an open board (index.html teardownLiveUI hides the overlays): the feeds stop with it.
  function abortBounty() { feed++; for (const id of ['overlay-bounty', 'overlay-wanted']) { const o = $(id); if (o) o.innerHTML = ''; } $('overlay-map').classList.remove('over-board'); from = mwFrom = null; }

  Object.assign(window, {
    // engine API
    openBountyBoard, abortBounty,
  });
})();
