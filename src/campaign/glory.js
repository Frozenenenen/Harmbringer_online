// Glory and afflictions. Afflictions are extra rules chosen when a campaign starts (c.afflictions);
// glory is earned across all campaigns and kept in its own profile (localStorage 'harmbringer_meta').
const Affliction = {
  list() { return (game.campaign && game.campaign.afflictions) || []; },
  // The data of an active affliction or null.
  on(id) { return this.list().includes(id) ? DATA.afflictions[id] : null; },
  available(year = Era.year) { return Object.entries(DATA.afflictions).filter(([, a]) => !a.era || a.era <= year); },
  valid(list) { return [...new Set(Array.isArray(list) ? list : [])].filter(id => typeof id === 'string' && Object.hasOwn(DATA.afflictions, id)); },
  glory(list = this.list()) { return this.valid(list).reduce((s, id) => s + DATA.afflictions[id].glory, 0); },
  // The rules of the living with the afflictions laid over them (see LIVING).
  over(D) { const a = this.on('bells'); return a ? { ...D, watch: { ...D.watch, relief: a.relief, reliefShare: a.reliefShare } } : D; },
  // Hours in which the night begins and ends on the map.
  night() { const a = this.on('nights'); return a ? { from: a.from, to: a.to } : { from: 22, to: 4 }; },
  // How close the army has to be to keep a war party at bay.
  safeRadius() { const a = this.on('vengeful'); return a ? a.radius : RAIDS.safeRadius; },
  // Brittle phylactery: the Lich fell and does not rise with the others. He wakes in the barrow, the army waits.
  leaveBehind(b, c) {
    if (!this.on('brittle') || b.expedition || c.army.some(u => u.type === 'lich')) return '';
    const place = Campaign.armyNode(), days = Base.lichDeathDays(), rest = c.army;
    if (rest.length) Stranded.add(place, rest);
    c.army = [{ type: 'lich', hp: DATA.units.lich.hp }]; c.travel = null; c.nodeId = PHYLACTERY.id; c.prevNodeId = null;
    Story.on('lichDeath'); Campaign.advanceDays(days);
    return `<p class="bad"><b>Der Lich ist gefallen</b> und steht nicht wieder auf. ${days} ${days === 1 ? 'Tag' : 'Tage'} später erwacht er im Hügelgrab. ${rest.length ? `${rest.length} Untote warten bei ${esc(place.name)} auf ihn.` : ''}</p>`;
  }
};
const Glory = {
  KEY: 'harmbringer_meta', setup: { afflictions: [], escort: 'usual' },
  // Profile: { runs: { id: { year, level, days, won, afflictions, got: { reason: points } } } }
  clean(raw) {
    const P = { runs: {} };
    for (const [id, r] of Object.entries((raw && raw.runs) || {}).slice(-200)) {
      if (!/^[a-z0-9]{4,24}$/.test(id) || !r || typeof r.got !== 'object') continue;
      const got = {}; for (const [k, v] of Object.entries(r.got || {})) if (/^[a-zA-Z_]{1,40}$/.test(k) && Number.isFinite(+v)) got[k] = Math.max(0, Math.min(200, Math.round(+v)));
      P.runs[id] = { year: Math.round(+r.year) || 1371, level: Math.round(+r.level) || 0, days: Math.round(+r.days) || 0, won: !!r.won, afflictions: Affliction.valid(r.afflictions), got };
    }
    return P;
  },
  read() { return this.clean(Era.read(this.KEY)); },
  write(P) { try { localStorage.setItem(this.KEY, JSON.stringify(P)); } catch (e) { /* storage blocked */ } },
  // A profile from a save file: keep the better value of every entry.
  merge(raw) {
    const P = this.read();
    for (const [id, r] of Object.entries(this.clean(raw).runs)) {
      const o = P.runs[id]; if (!o) { P.runs[id] = r; continue; }
      for (const [k, v] of Object.entries(r.got)) o.got[k] = Math.max(o.got[k] || 0, v);
      o.won = o.won || r.won; o.days = Math.max(o.days, r.days);
    }
    this.write(P);
  },
  sum(r) { return Object.values(r.got).reduce((a, b) => a + b, 0); },
  total(P = this.read()) { return Object.values(P.runs).reduce((s, r) => s + this.sum(r), 0); },
  rank(n = this.total()) { return DATA.glory.ranks.filter(r => n >= r.from).pop(); },
  escorts(n = this.total()) { return ['usual', ...DATA.glory.ranks.filter(r => r.escort && n >= r.from).map(r => r.escort)]; },
  // Called for every new campaign (newGame and the start after a change of epoch): writes the chosen rules into it.
  begin(c) {
    const S = this.setup, E = DATA.glory.escorts;
    c.runId = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    c.afflictions = Affliction.valid(S.afflictions).filter(id => !DATA.afflictions[id].era || DATA.afflictions[id].era <= Era.year);
    if (S.escort !== 'usual' && Object.hasOwn(E, S.escort) && this.escorts().includes(S.escort)) {
      c.army = ['lich', ...Object.entries(E[S.escort].army).flatMap(([t, n]) => Array(n).fill(t))].map(type => ({ type, hp: DATA.units[type].hp }));
    }
    this.setup = { afflictions: [], escort: 'usual' };
  },
  // Points for a deed, once per campaign. Loading an older save and doing it again gives nothing new.
  earn(reason, points, text) {
    const c = game.campaign; if (!c || c.debugJump || Coop.role === 'guest' || points <= 0) return 0;      // no glory for test campaigns
    c.runId = c.runId || Date.now().toString(36);
    const P = this.read(), before = this.total(P), r = P.runs[c.runId] = P.runs[c.runId] || { got: {} };
    const had = r.got[reason] || 0; r.got[reason] = Math.max(had, points);
    Object.assign(r, { year: Era.year, level: Era.level, days: c.dayCount, won: !!(r.won || c.won), afflictions: this.valid(c) });
    this.write(P);
    const gain = r.got[reason] - had, now = before + gain, R = this.rank(now);
    if (gain) UI.news(`Ruhm +${gain}: ${text}`, 'world');
    if (gain && R !== this.rank(before)) UI.toast(`Neuer Rang: ${R.name}.${R.escort ? ` Freigeschaltet fürs nächste Spiel: ${DATA.glory.escorts[R.escort].name}.` : ''}`, 8, 'world');
    return gain;
  },
  valid(c) { return Affliction.valid(c.afflictions); },
  // Deeds are read from the state of the campaign, so no other rule has to report them.
  check() {
    const c = game.campaign, G = DATA.glory; if (!c) return;
    for (const pid of Object.keys(DATA.pantheons)) if (Pantheons.assimilated(pid)) this.earn('pantheon_' + pid, G.pantheon, `${DATA.pantheons[pid].name} gehört dem Lich.`);
    const H = Hunter.def(); if (H && Campaign.isConquered(NODE_BY_ID[H.seat])) this.earn('order', G.order, 'Der Orden vom Grabe ist zerschlagen.');
    if (TrueName.complete() && !c.nameKnown) this.earn('name', G.name, 'Der Lich kennt seinen Namen wieder.');
  },
  victoryPoints(c) {
    const G = DATA.glory; return G.victory + G.perRound * Era.level + Affliction.glory(c.afflictions || []);
  },
  victory() { const c = game.campaign, n = this.victoryPoints(c); this.check(); this.earn('victory', n, 'Der Brocken ist gefallen.'); return n; },
  // ---- windows --------------------------------------------------------------------------------
  // The start of a new game: afflictions and company, then onStart(). onBack: what the other button does (default: just close).
  choose(title, year, label, onStart, onBack) {
    // Afflictions are hidden at first (Kevin, 02.01.2027): the button shows them; hiding them again switches them all off.
    const toggle = () => { const box = $('setupAff'), show = box.classList.contains('hidden'); box.classList.toggle('hidden', !show);
      if (!show) { box.querySelectorAll('[data-aff]').forEach(x => { x.checked = false; }); this.setup.afflictions = []; $('setupGlory').textContent = this.gloryNote(); }
      const b = [...document.querySelectorAll('#modalBody .buttons button')].find(x => x.dataset.affToggle === '1'); if (b) b.textContent = show ? 'Heimsuchungen: an' : 'Heimsuchungen: aus'; };
    UI.modal(`<h2>${title}</h2>${this.setupHtml(year)}`, [{ label: 'Zurück', keepOpen: !!onBack, action: () => onBack && onBack() }, { label: 'Heimsuchungen: aus', keepOpen: true, action: toggle }, { label, primary: true, action: () => onStart() }]);
    const tb = [...document.querySelectorAll('#modalBody .buttons button')].find(x => x.textContent === 'Heimsuchungen: aus');
    if (tb) { tb.dataset.affToggle = '1'; tb.title = 'Freiwillige Erschwernisse für mehr Ruhm zeigen oder ausschalten'; }
    this.bindSetup();
  },
  setupHtml(year) {
    this.setup = { afflictions: [], escort: 'usual' };
    const E = DATA.glory.escorts, mine = this.escorts(), army = a => Object.entries(a).map(([t, n]) => `${n} ${esc(DATA.units[t].name)}`).join(', ');
    return `<div class="setup hidden" id="setupAff"><p><b>Heimsuchungen</b> <span id="setupGlory" class="small">${this.gloryNote()}</span></p><div class="setupList">
      ${Affliction.available(year).map(([id, a]) => `<label><input type="checkbox" data-aff="${id}"> <span><b>${esc(a.name)}</b> +${a.glory}<br><span class="small">${esc(a.text)}</span></span></label>`).join('')}</div></div>
      ${mine.length > 1 ? `<p><label><b>Gefolge beim Erwachen</b> <select id="setupEscort">${mine.map(k => `<option value="${k}">${esc(E[k].name)}: ${army(E[k].army)}</option>`).join('')}</select></label></p>` : ''}`;
  },
  gloryNote() { const a = (this.setup || {}).afflictions || []; return a.length ? `${a.length} gewählt, Ruhm beim Sieg +${Affliction.glory(a)}` : 'freiwillige Erschwernisse für mehr Ruhm'; },
  bindSetup() {
    document.querySelectorAll('#modalBody [data-aff]').forEach(x => x.onchange = () => {
      this.setup.afflictions = [...document.querySelectorAll('#modalBody [data-aff]:checked')].map(y => y.dataset.aff);
      $('setupGlory').textContent = this.gloryNote();
    });
    const s = $('setupEscort'); if (s) s.onchange = () => { this.setup.escort = s.value; };
  },
  open() {
    const P = this.read(), n = this.total(P), R = DATA.glory.ranks, now = this.rank(n), next = R.find(r => r.from > n), on = Affliction.list(), c = game.campaign;
    const runs = Object.values(P.runs).filter(r => this.sum(r)).reverse().slice(0, 12);
    UI.modal(`<h2>Ruhm: ${n}</h2><p><b>${esc(now.name)}.</b> ${esc(now.text)}</p>
      ${next ? `<p class="small">Nächster Rang bei ${next.from}: ${esc(next.name)}.</p>` : ''}
      <h3>In diesem Feldzug</h3><p>${on.length ? on.map(id => `<b>${esc(DATA.afflictions[id].name)}</b>: ${esc(DATA.afflictions[id].text)}`).join('<br>') : 'Keine Heimsuchungen. Sie werden beim Start eines neuen Spiels gewählt.'}</p>
      <p class="small">Der Sieg am Brocken bringt ${this.victoryPoints(c)} Ruhm, jedes ganz eroberte Pantheon ${DATA.glory.pantheon}, sein vollständiger Name ${DATA.glory.name}${Hunter.def() ? `, der Fall des Ordens ${DATA.glory.order}` : ''}.</p>
      <h3>Freigeschaltet</h3><p>${R.filter(r => r.escort).map(r => `<span class="${n >= r.from ? '' : 'small'}">${r.from}: ${n >= r.from ? `<b>${esc(DATA.glory.escorts[r.escort].name)}</b> beim Erwachen` : 'noch verschlossen'}</span>`).join('<br>')}</p>
      ${runs.length ? `<h3>Feldzüge</h3><table>${runs.map(r => `<tr><td>${r.year}${r.level > 1 ? `, Runde ${r.level}` : ''}</td><td>${r.won ? 'Sieg' : 'offen'}, Tag ${r.days}${r.afflictions.length ? `, ${r.afflictions.length} Heimsuchungen` : ''}</td><td><b>+${this.sum(r)}</b></td></tr>`).join('')}</table>` : ''}`,
      [{ label: 'Schließen', primary: true }]);
  }
};
