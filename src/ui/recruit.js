// UI: recruiting window.
Object.assign(UI, {
  // Noise and smell of one creature with research, paths and artifacts. Known only to those who learned
  // to read the wind (research "Windkunde" or skill "Windlesen", effect attackPlan); null = unknown.
  recruitTraces(type) {
    const fx = Campaign.effects(), d = DATA.units[type]; if (!fx.attackPlan) return null;
    const m = Upgrades.mods(type), r = x => Math.round(Math.max(0, x) * 10) / 10;
    return d.spectral ? { noise: 0, scent: 0 } : { noise: r((d.noise || 0) + m.noise + (fx.noise || 0)), scent: r(Math.max(0, (d.scent || 0) + m.scent) * Math.max(0, 1 + (fx.scentPct || 0))) };
  },
  openRecruit() {

    const c = game.campaign;
    // Categories (filter) and sort keys, chosen in the column on the left.
    const siegeDef = (t, u) => u.role === 'SIEGE' || u.size >= 4 || t === 'huenenkoenig';
    const CATS = [['all', 'Alle', () => true], ['melee', 'Nahkampf', (t, u) => u.range <= 1 && u.power !== 'HEAL'], ['ranged', 'Fernkampf', (t, u) => u.range > 1 && u.role !== 'CASTER' && !siegeDef(t, u)],
      ['siege', 'Belagerung', siegeDef], ['caster', 'Zauber und Heilung', (t, u) => u.role === 'CASTER' || u.power === 'HEAL'], ['flying', 'Flieger', (t, u) => u.flying],
      ['spectral', 'Geister (durch Wände)', (t, u) => u.spectral], ['swim', 'Schwimmer', t => SWIMMERS.has(t)], ['leader', 'Anführer', (t, u) => (u.commandPoints || 0) < 0]];
    // Playstyles: which units carry a way of fighting (traits, auras, values).
    const tr = (u, ...ks) => ks.some(k => (u.traits || []).includes(k)), act = u => (u.abilities || []).some(id => DATA.abilities[id] && DATA.abilities[id].trigger === 'ACTIVE');
    const STYLES = [['st_stealth', 'Schleichen', (t, u) => tr(u, 'ASSASSIN') || u.aura === 'SHADOW' || ((u.noise || 0) <= 1 && !siegeDef(t, u)) || (u.abilities || []).some(id => ['LURE', 'FOG'].includes((DATA.abilities[id] || {}).effect))],
      ['st_mass', 'Masse', (t, u) => isFodder(u) || tr(u, 'SWARM', 'DRUM') || u.aura === 'HORDE'],
      ['st_elite', 'Klasse', (t, u) => isElite(u) && (u.commandPoints || 0) >= 20],
      ['st_tank', 'Bollwerk', (t, u) => u.role === 'TANK' || tr(u, 'GUARD', 'REGEN') || u.aura === 'BULWARK'],
      ['st_mobile', 'Beweglich', (t, u) => u.move >= 5 || tr(u, 'CHARGE', 'HITRUN') || u.aura === 'RIDE'],
      ['st_magic', 'Fähigkeiten', (t, u) => act(u) || u.aura === 'SORCERY']];
    const cost = (u, k) => (u.cost || {})[k] || 0;
    const SORTS = [['name', 'Name', u => u.name], ['corpses', 'Leichen', u => cost(u, 'corpses')], ['bones', 'Knochen', u => cost(u, 'bones')], ['souls', 'Seelen', u => cost(u, 'souls')],
      ['command', 'Kommando', u => u.commandPoints || 0], ['hp', 'Lebenspunkte', u => u.hp], ['damage', 'Schaden', u => u.damage], ['initiative', 'Initiative', u => u.initiative],
      ['move', 'Bewegung', u => u.move], ['range', 'Reichweite', u => u.range]];
    // Noise and smell only for those who can read the wind.
    const traces = Object.fromEntries(Recruitment.candidates().map(([t]) => [t, this.recruitTraces(t)])), knowsWind = !!Campaign.effects().attackPlan;
    if (knowsWind) SORTS.push(['noise', 'Lautstärke', (u, t) => traces[t].noise], ['scent', 'Geruch', (u, t) => traces[t].scent]);
    this.recruitCat = this.recruitCat || 'all'; this.recruitSort = this.recruitSort || 'name'; this.recruitDir = this.recruitDir || 1;
    const all = Recruitment.candidates(), cat = [...CATS, ...STYLES].find(x => x[0] === this.recruitCat) || CATS[0], srt = SORTS.find(x => x[0] === this.recruitSort) || SORTS[0];
    const list = all.filter(([t, u]) => cat[2](t, u)).sort(([ta, a], [tb, b]) => { const x = srt[2](a, ta), y = srt[2](b, tb); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * this.recruitDir || a.name.localeCompare(b.name); });
    const catBtn = ([k, n, f]) => { const cnt = all.filter(([t, u]) => f(t, u)).length;
        return `<button data-rcat="${k}" class="${k === cat[0] ? 'on' : ''}" ${cnt ? '' : 'disabled'}>${n} <span class="small">${cnt}</span></button>`; };
    const side = `<div class="recSide"><h3>Kategorie</h3>${CATS.map(catBtn).join('')}
      <h3 title="Welche Einheiten zu welcher Art zu kämpfen passen">Spielstil</h3>${STYLES.map(catBtn).join('')}
      <h3>Sortieren</h3>${SORTS.map(([k, n]) => `<button data-rsort="${k}" class="${k === srt[0] ? 'on' : ''}">${['corpses', 'bones', 'souls', 'command'].includes(k) ? resIcon(k) : ''}${n}${k === srt[0] ? (this.recruitDir > 0 ? ' ▲' : ' ▼') : ''}</button>`).join('')}</div>`;
    const rows = list.map(([type, u]) => {
      const block = Recruitment.blocker(type);
      const cost = costHtml(u.cost, c.resources);
      const locked = !!block && block.startsWith('Benötigt');
      return `<div class="recruitRow ${locked ? 'locked' : ''}">${portraitHtml(type, u)}
        <div><b>${u.name}</b> <span class="small">· ${u.commandPoints < 0 ? `+${-u.commandPoints} Kommando (Anführer)` : u.commandPoints + ' Kommando'} · Kosten: ${cost}</span><br>
        ${u.rarityBonus ? `<span class="small" title="Seltene Einheiten sind stärker: +5 % je nötigem Wissenspunkt, +10 % aus gestürzten Pantheons">✦ selten: +${Math.round(u.rarityBonus * 100)} % LP, Schaden, Schild</span><br>` : ''}<span class="small">LP ${u.hp} · Ini ${u.initiative} · Bew ${u.move} · Schaden ${u.damage} ${POWER_NAMES[u.power]} · Reichweite ${u.range} · Rüstung ${DEFENSE_NAMES[u.defense]}${knowsWind ? ` · <span title="Je Kreatur, mit Forschung und Pfaden. Jeder weitere Untote verstärkt beides um 3 %.">Lautstärke ${String(traces[type].noise).replace('.', ',')} · Geruch ${String(traces[type].scent).replace('.', ',')}</span>` : ''}</span><br>
        ${traitHtml(u) ? traitHtml(u) + '<br>' : ''}<span class="small"><i>${esc(u.desc || '')}</i></span></div>
        <div class="recruitBtns">${(() => { const max = Recruitment.maxAffordable(type);
          return `<button data-type="${type}" data-n="1" ${block ? 'disabled' : ''} title="${block || 'Eine Einheit'}">+1</button>
          <button data-type="${type}" data-n="10" ${max < 2 ? 'disabled' : ''} title="Bis zu 10">+10</button>
          <button data-type="${type}" data-n="max" ${max < 2 ? 'disabled' : ''} title="So viele wie möglich (${max})">Max (${max})</button>
          <span class="nowrap"><input type="number" min="1" max="${Math.max(1, max)}" value="${Math.max(1, Math.min(5, max))}" data-count="${type}" ${block ? 'disabled' : ''}>
          <button data-type="${type}" data-n="input" ${block ? 'disabled' : ''} title="Eingegebene Anzahl">OK</button></span>`; })()}
          <div class="small">${block || ''}</div></div></div>`;
    }).join('');
    const r = c.resources;
    const place = Recruitment.site();
    this.modal(`${Art.banner('rekrutieren')}<h2>${esc(place.name)} – Rekrutieren</h2>
      <p class="small">${Knowledge.hint()}</p>
      ${knowsWind ? '' : '<p class="small">Wie laut eine Einheit ist und wie weit sie riecht, zeigt erst die Forschung „Windkunde“ (Wissensaltar) oder „Windlesen“ (Pfad Schatten).</p>'}
      ${place.type !== 'PHYLACTERY' ? '<p class="small">Eroberte Orte erheben nur, was ihre Gräber hergeben. Alle Einheiten gibt es im Hügelgrab, Geister auch an mythischen Orten.</p>' : ''}
      <div class="stickyRes">${resSummary(r)} <span class="cost" title="Kommando">${resIcon('command')}${Campaign.commandUsed()} / ${Campaign.commandLimit()}</span></div>
      <div class="recLayout">${side}<div class="recList">${rows || '<p class="small">Keine Einheit in dieser Kategorie.</p>'}${this.armyHtml()}</div></div>`, [{ label: 'Schließen', primary: true, action: () => { Recruitment.remote = false; this.renderInfo(); this.updateHeader(); } }]);
    $('modalBody').classList.add('wide');
    $('modalBody').querySelectorAll('[data-rcat]').forEach(b => b.onclick = () => { this.recruitCat = b.dataset.rcat; this.openRecruit(); });
    $('modalBody').querySelectorAll('[data-rsort]').forEach(b => b.onclick = () => {
      if (this.recruitSort === b.dataset.rsort) this.recruitDir = -this.recruitDir;
      else { this.recruitSort = b.dataset.rsort; this.recruitDir = ['name', 'corpses', 'bones', 'souls', 'command', 'noise', 'scent'].includes(b.dataset.rsort) ? 1 : -1; }
      this.openRecruit(); });
    $('modalBody').querySelectorAll('button[data-type]').forEach(b => b.onclick = () => {
      const type = b.dataset.type, max = Recruitment.maxAffordable(type);
      const want = b.dataset.n === 'max' ? max : b.dataset.n === 'input' ? Math.floor(+($('modalBody').querySelector(`[data-count="${type}"]`).value) || 0) : +b.dataset.n;
      const n = Recruitment.recruitMany(type, Math.min(want, max));
      if (n) {
        const name = DATA.units[type].name;
        this.toast(n === 1 ? `${name} erhebt sich aus dem Grab.` : `${n}× ${name} erheben sich aus dem Grab.`);
        const scroll = $('modalBody').scrollTop;
        this.updateHeader(); this.renderInfo(); this.openRecruit(); $('modalBody').scrollTop = scroll;
      }
    });
    $('modalBody').querySelectorAll('input[data-count]').forEach(i => i.onkeydown = e => { if (e.key === 'Enter') $('modalBody').querySelector(`button[data-n="input"][data-type="${i.dataset.count}"]`).click(); });
  },
});
