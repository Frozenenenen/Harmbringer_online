// =============================================================================
// Debug: start in any epoch (F3, menu Debug, start window), as if the Lich had already played the ones before.
// The running campaign is kept in localStorage 'hb_debug_backup' and can be taken up again. Test campaigns
// carry c.debugJump: they never overwrite the backup and earn no glory.
// =============================================================================
const DebugEra = {
  BACKUP: 'hb_debug_backup',
  CHOICES: {
    legacy: ['Mitgebracht', [['0', 'nichts'], ['0.5', 'halbe Forschung und Pfade'], ['1', 'alles']], 'Nur ab 1471. Je mehr der Lich mitbringt, desto stärker sind auch die Gegner.'],
    army: ['Heer', [['start', 'Startheer'], ['full', 'volles Kommandolimit']], 'Gemischt, die neuesten Einheiten zuerst.'],
    place: ['Lage', [['start', 'am Anfang'], ['mid', '40 Orte erobert'], ['end', 'vor dem Brocken']], ''],
    story: ['Vorspann', [['0', 'überspringen'], ['1', 'zeigen']], '']
  },
  pick: { era: null, legacy: '1', army: 'start', place: 'start', story: '0' },
  years() { return [Era.BASE, ...Object.keys(window.HARMBRINGER_ERAS || {}).map(Number).sort((a, b) => a - b)]; },
  backup() { try { return localStorage.getItem(this.BACKUP); } catch (e) { return null; } },
  // Keeps the real campaign once; a test campaign is not worth keeping.
  keep() {
    try { const raw = localStorage.getItem(SAVE_KEY); if (raw && !JSON.parse(raw).debugJump) localStorage.setItem(this.BACKUP, raw); return true; }
    catch (e) { UI.toast('Der Spielstand ließ sich nicht sichern, deshalb kein Zeitsprung.', 5); return false; }
  },
  // From its slot if it is still there: it may have been played on since.
  restore() {
    let raw = this.backup(); if (!raw) return;
    try { const c = JSON.parse(raw), w = JSON.parse(localStorage.getItem(SaveGame.slotKey(c.slot)) || 'null'); if (w && w.c.runId === c.runId) raw = JSON.stringify({ ...w.c, slot: c.slot }); } catch (e) { /* the backup it is */ }
    localStorage.setItem(SAVE_KEY, raw); localStorage.removeItem(this.BACKUP); Era.open(raw);
  },
  open(back) {
    const P = this.pick, old = this.backup(), seg = (k, list, on) => list.map(([v, n]) => `<button data-de="${k}" data-v="${v}" class="${String(v) === String(on) ? 'primary' : ''}">${n}</button>`).join(''); P.era = P.era || Era.later() || Era.year;
    const past = old && (() => { try { const c = JSON.parse(old); return `${c.era || Era.BASE}, Tag ${Math.round(+c.dayCount || 0) + 1}`; } catch (e) { return '?'; } })();
    UI.modal(`<h2>Debug: Zeitsprung</h2><p class="small">Beginnt sofort einen Testfeldzug. Dein jetziger Feldzug wird vorher gesichert, Testfeldzüge bringen keinen Ruhm.</p>
      <div class="gRow"><div><b>Epoche</b></div><div class="gBtns">${seg('era', this.years().map(y => [y, y]), P.era)}</div></div>
      ${Object.entries(this.CHOICES).map(([k, [name, list, hint]]) => `<div class="gRow"><div><b>${name}</b>${hint ? `<br><span class="small">${hint}</span>` : ''}</div><div class="gBtns">${seg(k, list, P[k])}</div></div>`).join('')}
      ${old ? `<p><button id="deBack">Zurück zum gesicherten Feldzug (${past})</button></p>` : ''}`,
      [{ label: back ? 'Zurück' : 'Schließen', keepOpen: !!back, action: () => back && back() }, { label: 'Springen', primary: true, keepOpen: true, action: () => this.jump() }]);
    document.querySelectorAll('#modalBody [data-de]').forEach(b => b.onclick = () => { P[b.dataset.de] = b.dataset.de === 'era' ? +b.dataset.v : b.dataset.v; this.open(back); });
    if (old) $('deBack').onclick = () => this.restore();
  },
  jump() { if (!this.keep()) return; const P = this.pick; Era.go({ action: 'new', era: P.era, ngLevel: P.era === Era.BASE ? 0 : 1, debug: { ...P } }); },
  // The real end of the running campaign, with choice, sleep and the next epoch.
  finish() { if (game.mode !== 'world' || !this.keep()) return; game.campaign.debugJump = true; UI.closeModal(); UI.showEnd(); },

  // ---- after the reload (main.js boot) ----------------------------------------------------------
  // What a Lich would have brought from the epochs before: nothing that only exists since the new one.
  legacy(opt) {
    const E = Era.data, share = +opt.legacy || 0; if (!E) return null;
    const cut = l => l.slice(0, Math.round(l.length * share)), young = new Set(E.upgrades.map(u => u.id)), newBuilding = new Set(Object.keys(E.buildings)), step = new Set(Object.values(E.skillSteps).map(s => s.id));
    const slots = [...new Set(DATA.upgrades.filter(u => !young.has(u.id)).map(u => u.slot))], upgrades = cut(slots).map(s => DATA.upgrades.find(u => u.slot === s && !young.has(u.id)).id);
    const steps = Object.entries(DATA.skills).filter(([k]) => !E.skills[k]).flatMap(([, p]) => p.steps.filter(s => !step.has(s.id)).map(s => s.id)), rounds = this.years().indexOf(Era.year);
    const buildings = Object.fromEntries(Object.entries(DATA.baseBuildings).filter(([k]) => !newBuilding.has(k)).map(([k, b]) => [k, Math.round((b.levels.length - E.legacy.buildingLoss) * share)]));
    return { upgrades, skills: cut(steps.slice(0, 20 * rounds)), knowledge: Math.round(E.legacy.knowledgeMax * share), artifacts: Object.keys(DATA.artifacts).filter(a => !E.artifacts[a]).slice(0, Math.round(E.legacy.artifacts * share)), buildings, days: 0,
      explored: share ? DATA.nodes.filter(n => n.type !== 'PHYLACTERY').map(n => [n.q, n.r, 90]) : [] };
  },
  outfit(c, opt) {
    c.debugJump = true; const goal = NODE_BY_ID.brocken;
    if (opt.place !== 'start') {
      const far = n => Math.hypot(n.q - PHYLACTERY.q, n.r - PHYLACTERY.r), L = DATA.nodes.filter(n => n !== goal && n.type !== 'PHYLACTERY').sort((a, b) => far(a) - far(b)).slice(0, opt.place === 'end' ? 90 : 40);
      c.dayCount = opt.place === 'end' ? 90 : 40; c.conqueredDay = c.conqueredDay || {};
      L.forEach((n, i) => { c.owners[n.id] = 'UNDEAD'; c.conqueredDay[n.id] = Math.floor(i * c.dayCount / L.length); });
      Object.assign(c.resources, { corpses: 400, bones: 8000, souls: 120, knowledge: Math.max(c.resources.knowledge || 0, 40) });
      if (opt.place === 'end') c.nodeId = L.reduce((a, b) => Math.hypot(b.q - goal.q, b.r - goal.r) < Math.hypot(a.q - goal.q, a.r - goal.r) ? b : a).id;
    }
    Knowledge.discover(); if (opt.army === 'full') this.fill(c);
  },
  fill(c) {
    const T = Object.keys(DATA.units).filter(t => { const u = DATA.units[t]; return u.side === 'undead' && t !== 'lich' && !COMMANDER_TYPES.includes(t) && u.commandPoints > 0 && Knowledge.known(t); })
      .sort((a, b) => (DATA.units[b].era || 0) - (DATA.units[a].era || 0) || DATA.units[b].commandPoints - DATA.units[a].commandPoints).slice(0, 6);
    c.army = c.army.filter(u => u.type === 'lich'); let left = Campaign.commandLimit() - Campaign.commandUsed(), more = T.length > 0;
    while (more) { more = false; for (const t of T) { const u = DATA.units[t]; if (u.commandPoints <= left) { c.army.push({ type: t, hp: u.hp }); left -= u.commandPoints; more = true; } } }
  }
};
