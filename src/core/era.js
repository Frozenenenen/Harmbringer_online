// =============================================================================
// Era: New Game+. Every round is set a hundred years later (data/era_<year>.js). The layer is put over
// HARMBRINGER_DATA once, before anything reads it; changing the epoch (new round, loading a save of another
// epoch) therefore reloads the page. localStorage 'hb_next' tells the next start what to do.
// =============================================================================
const Era = {
  BASE: 1371, NEXT: 'hb_next', data: null, prefix: '',
  read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
  init() {
    this.pending = this.read(this.NEXT); try { localStorage.removeItem(this.NEXT); } catch (e) { /* storage blocked */ }
    const from = this.pending && this.pending.era ? this.pending : this.read('harmbringer_save_v1') || {}, all = window.HARMBRINGER_ERAS || {};
    this.year = all[from.era] ? from.era : this.BASE; this.level = this.year === this.BASE ? 0 : Math.max(1, Math.min(50, Math.round(+from.ngLevel) || 1));
    this.data = all[this.year] || null; this.prefix = this.data ? this.data.prefix : '';
    // Every epoch lies on top of the earlier ones: 1571 = 1371 + 1471 + 1571. Pictures: the newest that exists.
    const layers = Object.keys(all).map(Number).filter(y => y <= this.year).sort((a, b) => a - b).map(y => all[y]); this.prefixes = layers.map(E => E.prefix).reverse(); this.layers = layers;
    for (const [k, u] of Object.entries(DATA.units)) if ((u.era || 0) > this.year) delete DATA.units[k];
    layers.forEach(E => this.apply(E)); if (this.data) document.documentElement.dataset.era = this.year;      // paper and frame of the epoch, src/style.css
  },
  // Same epoch and round as the running page? Older saves have neither.
  fits(c) { return (c.era || this.BASE) === this.year && (c.ngLevel || 0) === this.level; },
  later() { return Object.keys(window.HARMBRINGER_ERAS || {}).map(Number).filter(y => y > this.year).sort((a, b) => a - b)[0] || null; },
  apply(E) {
    Object.assign(DATA.arms.ladder, E.arms.ladder); DATA.arms.factions = { ...DATA.arms.factions, ...E.arms.factions };
    const D = DATA, by = id => D.nodes.find(n => n.id === id);
    D.map.startDate.year = E.year; D.economy.startResources = { ...E.startResources };
    for (const [k, f] of Object.entries(E.factions)) D.factions[k] = { ...D.factions[k], ...f }; Object.assign(D.specials, E.specials); Object.assign(D.artifacts, E.artifacts); Object.assign(D.ancestors, E.ancestors);
    for (const [id, ch] of Object.entries(E.changes)) { const { garrisonAdd, ...rest } = ch, n = by(id); Object.assign(n, rest); if (garrisonAdd) { n.garrison = { ...n.garrison }; for (const [t, k] of Object.entries(garrisonAdd)) n.garrison[t] = (n.garrison[t] || 0) + k; } }
    const fresh = new Set(E.nodes.map(n => n.id)); D.nodes.push(...E.nodes);
    // Bigger garrisons, and part of them carries the weapons of the time.
    for (const n of D.nodes) {
      if (n.type === 'PHYLACTERY') continue;
      const g = {}, f = (E.growth[n.type] || 1) * (1 + (E === this.data ? E.loopGrowth * (this.level - 1) : 0)), leader = t => D.units[t].rank === 'UNIQUE';
      for (const [t, k] of Object.entries(n.garrison)) g[t] = leader(t) ? k : Math.max(1, Math.round(k * f));
      if (!fresh.has(n.id)) for (const S of E.swaps) {
        const k = Math.round((g[S.from] || 0) * S.share);
        if (!k || (n.size || 16) < S.minSize || n.type === 'VILLAGE' || (S.types && !S.types.includes(n.type))) continue;
        g[S.from] -= k; if (!g[S.from]) delete g[S.from]; g[S.to] = (g[S.to] || 0) + k;
      }
      n.garrison = g;
    }
    for (const [k, st] of Object.entries(E.buildingStages)) D.baseBuildings[k].levels.push(...st);
    Object.assign(D.baseBuildings, E.buildings); Object.assign(D.researchSlots, E.researchSlots); D.upgrades.push(...E.upgrades);
    for (const [k, l] of Object.entries(E.unitGroups)) D.unitGroups[k] = [...(D.unitGroups[k] || []), ...l];
    for (const [k, st] of Object.entries(E.skillSteps)) D.skills[k].steps.push(st);
    Object.assign(D.skills, E.skills);
    for (const [k, l] of Object.entries(E.pantheonMembers || {})) D.pantheons[k].members.push(...l);
    for (const [k, h] of Object.entries(E.song.heirs)) Object.assign(D.song.heirs[k], h);
    Object.assign(D.story, E.story);
    const own = new Set(Object.values(E.story).filter(S => S.at).map(S => S.at));
    for (const [id, text] of Object.entries(E.places)) {
      const n = by(id); if (!n || own.has(id) || n.type === 'PHYLACTERY') continue;
      D.story['ort_' + id] = { on: 'battle', at: id, title: n.name, slides: [{ img: `${E.prefix}ort_${id}.jpg`, title: n.name, text }] };
    }
  },
  // Rules that only exist in later epochs.
  pressTowns() { return this.data ? this.data.press.nodes.map(id => NODE_BY_ID[id]).filter(n => Campaign.isEnemy(n)) : []; },
  threatFactor() { return (1 + (this.data ? this.data.press.threatPer * this.pressTowns().length : 0)) * Math.max(0.25, 1 + (Campaign.effects().threatPct || 0)); },
  // How well the living are prepared (share of more men / of better values): grows with what the Lich brought along.
  veterans(key) { const c = game.campaign, V = this.data && this.data.veterans; return V && c ? V[key] * (c.legacyPower ?? (c.legacySkills || 0) * 2) : 0; },
  desertion() { return this.data ? DATA.upgrades.reduce((s, u) => s + (u.fx && u.fx.desertPct && Upgrades.has(u.id) ? u.fx.desertPct : 0), 0) + Skills.all().reduce((s, k) => s + (k.fx && k.fx.desertPct && Skills.has(k.id) ? k.fx.desertPct : 0), 0) : 0; },
  infoRow(node) {
    if (!this.data) return '';
    const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, H = this.data.hunter;
    const F = this.data.burnt && Campaign.isEnemy(node) && this.data.burnt[node.type];
    return (F ? row('Verordnung', `Gefallene werden sofort verbrannt: ${Math.round((1 - F.corpses) * 100)} % weniger Leichen, dafür je ${F.killsPerSoul} Gefallene 1 Seele.`) : '') + (this.data.press.nodes.includes(node.id) ? row('Druckerei', Campaign.isEnemy(node) ? `Ihre Flugblätter lassen die Bedrohung überall ${Math.round(this.data.press.threatPer * 100)} % schneller steigen.` : 'Die Presse steht still.') : '')
      + (Campaign.isEnemy(node) && this.veterans('stats') > 0 ? row('Gewarnt', `Sie wissen, was er kann: Lebenspunkte und Schaden +${Math.round(this.veterans('stats') * 100)} %.`) : '')
      + (node.id === H.seat && Campaign.isEnemy(node) ? row(esc(DATA.factions[H.faction].name), 'Von hier zieht der Jagdzug aus, der den Lich verfolgt. Fällt die Burg, endet die Jagd.') : '');
  },
  // What the Lich takes along into the next round: all research and paths, his knowledge (capped), the explored
  // land, the equipped artifacts, the buildings one stage lower. Army, stores and places are gone.
  legacy(c) {
    const next = this.data || (window.HARMBRINGER_ERAS || {})[this.later()], L = next.legacy, buildings = {};
    for (const [k, v] of Object.entries(c.buildings || {})) buildings[k] = Math.max(DATA.baseBuildings[k] ? DATA.baseBuildings[k].start || 0 : 0, v - L.buildingLoss, v ? 1 : 0);
    return { upgrades: [...(c.upgrades || [])], skills: [...(c.skills || [])], knowledge: Math.min(L.knowledgeMax, Math.round(c.resources.knowledge || 0)), explored: c.explored || [],
      artifacts: (c.equipped || []).slice(0, L.artifacts), buildings, known: c.known, nameKnown: TrueName.complete(), named: c.ending === 'name', days: (c.legacyDays || 0) + c.dayCount };
  },
  grant(c, L) {
    if (!L) return;
    c.upgrades = L.upgrades || []; c.skills = L.skills || []; c.legacySkills = c.skills.length; c.legacyPower = c.skills.length + c.upgrades.length; c.explored = L.explored || [];
    c.resources.knowledge = L.knowledge || 0; c.inventory = [...(L.artifacts || [])]; c.equipped = [...(L.artifacts || [])];
    c.buildings = Object.fromEntries(Object.entries(DATA.baseBuildings).map(([k, b]) => [k, Math.max(b.start || 0, (L.buildings || {})[k] || 0)]));
    if (L.known) c.known = L.known; c.nameKnown = !!L.nameKnown; c.legacyDays = L.days || 0;
    if (L.named && this.data.introNamed) DATA.story.intro.slides[0].text = this.data.introNamed;
  },
  // Restart the page with an order for the next start.
  go(order) { if (order.action === 'new') order.setup = Glory.setup; try { localStorage.setItem(this.NEXT, JSON.stringify(order)); } catch (e) { UI.toast('Der Browser erlaubt kein Speichern, der Zeitsprung geht hier nicht.', 5); return; } location.reload(); },
  nextRound(c) {
    const era = this.later() || this.year;
    this.go({ action: 'new', era, ngLevel: era === this.year ? this.level + 1 : 1, legacy: this.legacy(c), test: !!c.debugJump, slot: c.slot });
  },
  open(raw) { try { localStorage.setItem('harmbringer_save_v1', raw); } catch (e) { return; } const c = JSON.parse(raw); this.go({ action: 'load', era: c.era || this.BASE, ngLevel: c.ngLevel || 0 }); },
  finished() { return this.read('hb_finished') === true; },
  markFinished() { try { localStorage.setItem('hb_finished', 'true'); } catch (e) { /* storage blocked */ } }
};
Era.init();
