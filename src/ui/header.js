// UI: header of the world map, threats, prompts, help.
Object.assign(UI, {
  // ---- World map ----------------------------------------------------------
  enterWorld() {
    Sfx.ambience('world');
    ['header', 'info', 'sidebar', 'minimap', 'worldButtons', 'armyPanel'].forEach(id => this.show(id, true));
    ['initBar', 'roundInfo', 'unitCard', 'hoverCard', 'battleLog', 'battleButtons', 'battleBar', 'edgeTip', 'hint'].forEach(id => this.show(id, false));
    this.lastHours = null;
    this.updateHeader();
    this.renderInfo();
  },
  updateHeader() {
    const c = game.campaign, h = Campaign.hour(), T = TIMES[Campaign.timeIndex(h)];
    // Time: days since the awakening first, the calendar date only small.
    const day = c.dayCount + 1, weeks = Math.floor(c.dayCount / 7), rest = c.dayCount % 7;
    const phaseStarts = [[22, 'Nacht'], [4, 'Morgen'], [10, 'Tag'], [16, 'Abend']];
    const next = phaseStarts.map(([t, n]) => [n, (t - h + 24) % 24 || 24]).sort((x, y) => x[1] - y[1])[0];
    { const zeit = { NIGHT: 'zeit_nacht', MORNING: 'zeit_morgen', DAY: 'zeit_tag', EVENING: 'zeit_abend' }[T.key];
      $('dial').innerHTML = Art.has('icons', zeit) ? `<img src="${Art.url('icons', zeit)}" alt="${T.name}" title="${T.name}">` : this.dialSvg(h); }
    $('dayNo').textContent = `Tag ${day}`;
    $('dayNo').title = `Seit dem Erwachen: ${weeks ? `${weeks} ${weeks === 1 ? 'Woche' : 'Wochen'}${rest ? ', ' : ''}` : ''}${rest || !weeks ? `${rest} ${rest === 1 ? 'Tag' : 'Tage'}` : ''}.`;
    $('clock').innerHTML = `${h} Uhr · <b>${T.name}</b> <span class="small">· ${next[0]} in ${next[1]} Std.</span>`;
    $('date').textContent = Campaign.dateString(c.dayCount);
    $('status').title = `${T.name}. Kämpfe beginnen zur aktuellen Tageszeit: nachts sind die Toten stärker und schwerer zu sehen, morgens liegt Nebel.`;
    this.flashTime(c.dayCount * 24 + h);
    const r = c.resources;
    const tip = k => esc(this.resourceTip(k)).replace(/\n/g, '&#10;');
    const used = Campaign.commandUsed(), lim = Campaign.commandLimit();
    const chip = (k, v, lbl, cls = '') => `<span class="chip ${k} ${cls}" title="${tip(k)}">${Art.icon(RES_ART[k], resIcon(k, 18), 26)}<b>${v}</b> <span class="lbl">${lbl}</span></span>`;
    $('resources').innerHTML = chip('corpses', r.corpses, 'Leichen') + chip('bones', r.bones, 'Knochen') + chip('souls', r.souls, 'Seelen')
      + chip('knowledge', r.knowledge, 'Wissen') + chip('command', `${used}/${lim}`, 'Kommando', used >= lim ? 'full' : '');
    this.buildBadge(); this.todo(); this.newsBadge(); if (Coop.role) Coop.clockText();
    // Threat: one chip (mini bars + the highest faction), the full list on click.
    const list = ENEMY_FACTIONS.map(f => ({ f, v: Math.round(c.threat[f] || 0), living: Campaign.isLiving(f) })).sort((x, y) => (y.living - x.living) || (y.v - x.v));
    const top = list.find(x => x.living), warned = list.filter(x => x.living && x.v >= 50);
    $('threatChip').classList.toggle('warn', warned.length > 0);
    $('threatChip').innerHTML = `<span class="mini">${list.filter(x => x.living).map(x => `<i style="height:${Math.max(2, x.v / 5)}px;background:${DATA.factions[x.f].color}"></i>`).join('')}</span>
      ${warned.length ? `⚠ ${warned.length === 1 ? esc(DATA.factions[warned[0].f].name) : warned.length + ' Fraktionen'} gewarnt` : top ? `Bedrohung ${top.v} %` : 'Bedrohung'}`;
    if (!$('threatPop').classList.contains('hidden')) this.renderThreats();
  },
  // Threat list: threat bar and a strength bar (living troops in all places and war parties of the faction).
  renderThreats() {
    const c = game.campaign, troops = {}, full = {};
    for (const n of DATA.nodes) {
      if (!n.faction || n.type === 'PHYLACTERY') continue;
      // Full strength in the faction's own composition (doctrine).
      const base = Doctrine.garrison(n.faction, Object.entries(n.garrison || {}).flatMap(([t, k]) => Array(k).fill(t))).length;
      full[n.faction] = (full[n.faction] || 0) + base;
      // Original strength only: threat reinforcements and pantheon bonuses do not count above it.
      const o = Campaign.owner(n);
      if (o !== 'UNDEAD') troops[o] = (troops[o] || 0) + Math.min(base, Campaign.garrisonFor(n).length);
    }
    for (const r of Raids.list()) troops[r.faction] = (troops[r.faction] || 0) + Object.values(r.garrison).reduce((a, x) => a + x, 0);
    const list = ENEMY_FACTIONS.map(f => ({ f, v: Math.round(c.threat[f] || 0), living: Campaign.isLiving(f) })).sort((x, y) => (y.living - x.living) || (y.v - x.v));
    $('threats').innerHTML = list.map(({ f, v, living }) => {
      const t = troops[f] || 0, m = full[f] || 1, pct = Math.min(100, Math.round(t / m * 100));
      return `<div class="threat ${living ? '' : 'dead'} ${living && v >= 50 ? 'hot' : ''}" data-fac="${f}">
        <span>${Art.crest(f, 18)}${DATA.factions[f].name}</span><span style="text-align:right">${living ? v + ' %' : '†'}</span>
        <div class="bar" title="Bedrohung ${v} %${living ? (v >= 50 ? ' – gewarnt: Wachen sind sofort alarmiert' : ' – noch ahnungslos') : ''}"><div style="width:${v}%;background:${DATA.factions[f].color}"></div></div>
        <div class="bar troops" title="Truppen: ${t} von ursprünglich ${m} leben noch (Orte und Trupps)"><div style="width:${pct}%"></div></div>
        <span class="small">Truppen ${t} / ${m}${Doctrine.of(f) ? ` · <span title="${esc(Doctrine.of(f).text)}" style="cursor:help;border-bottom:1px dotted">⚔ ${esc(Doctrine.of(f).name)} (${esc(Doctrine.of(f).style)})</span>` : ''}</span></div>`;
    }).join('');
    // Hover: all places (and war parties) of the faction blink on the minimap.
    $('threats').querySelectorAll('[data-fac]').forEach(el => {
      el.onmouseenter = () => { Minimap.highlight = el.dataset.fac; };
      el.onmouseleave = () => { Minimap.highlight = null; };
    });
  },
  // 24-hour dial: the four times of day as coloured arcs, a hand for the hour.
  dialSvg(h) {
    const R = 17, C = 20, pt = (hr, r) => { const a = (hr / 24) * 2 * Math.PI - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
    const arc = (h0, h1, col) => { const [x0, y0] = pt(h0, R), [x1, y1] = pt(h1, R), large = ((h1 - h0 + 24) % 24) > 12 ? 1 : 0;
      return `<path d="M${C},${C} L${x0.toFixed(1)},${y0.toFixed(1)} A${R},${R} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${col}"/>`; };
    const [hx, hy] = pt(h, R - 2);
    return `<svg width="40" height="40" viewBox="0 0 40 40">${arc(22, 4, '#2c3458')}${arc(4, 10, '#c8b8a0')}${arc(10, 16, '#e8c860')}${arc(16, 22, '#c07848')}
      <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#2b2116" stroke-width="1.2"/><line x1="${C}" y1="${C}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#2b2116" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="${C}" cy="${C}" r="2.4" fill="#2b2116"/></svg>`;
  },
  // Shows how much time an action took ("+2 T. 5 Std.") next to the clock.
  flashTime(total) {
    if (this.lastHours == null || total < this.lastHours) { this.lastHours = total; return; }
    const d = total - this.lastHours; this.lastHours = total; if (!d) return;
    this.deltaHours = (this.deltaHours || 0) + d;
    const D = Math.floor(this.deltaHours / 24), H = this.deltaHours % 24, el = $('timeDelta');
    el.textContent = `+${D ? D + ' T.' : ''}${D && H ? ' ' : ''}${H || !D ? H + ' Std.' : ''}`;
    el.classList.add('on'); clearTimeout(this.deltaTimer);
    this.deltaTimer = setTimeout(() => { el.classList.remove('on'); this.deltaHours = 0; }, 3500);
  },
  togglePop(id) {
    const on = $(id).classList.contains('hidden');
    Minimap.highlight = null;
    ['threatPop', 'menuPop'].forEach(x => this.show(x, false));
    this.show(id, on);
    if (!on) return;
    if (id === 'threatPop') this.renderThreats();
    // Open beside the button that belongs to it.
    const a = $(id === 'menuPop' ? 'btnMenu' : 'threatChip').getBoundingClientRect();
    if (id === 'menuPop') $(id).style.top = Math.max(8, Math.min(a.top, window.innerHeight - $(id).offsetHeight - 60)) + 'px';
    else $(id).style.left = Math.max(8, a.left) + 'px';
  },
  openHelp() {
    const row = (k, t) => `<tr><td><kbd>${k}</kbd></td><td>${t}</td></tr>`;
    this.modal(`<h2>Steuerung</h2><h3>Weltkarte</h3><table>${row('W A S D', 'Kamera bewegen (oder Maus an den Rand)')}${row('Q E / rechte Maus', 'drehen und neigen')}${row('Mausrad', 'Zoom')}
      ${row('Klick', 'Ort, Trupp oder Gelände auswählen')}${row('H', 'Hügelgrab')}${row('R', 'nächster Ort zum Rekrutieren')}${row('B', 'Bauen')}${row('I', 'Inventar')}${row('N', 'Chronik der Weltereignisse')}${row('U', 'Einheitenbuch (oder Klick auf ein Einheitenbild)')}${row('G', 'Los (Befehle mehrerer Armeen)')}${row('Leertaste halten', 'Reise beschleunigen')}</table>
      <h3>Kampf</h3><table>${row('Klick', 'bewegen, angreifen, auswählen')}${row('1–4', 'Fähigkeiten')}${row('F', 'Figuren: Pappe oder bemalt')}${row('Leertaste', 'Zug beenden')}${row('R', 'Rückzug')}${row('T', 'Feldkanten')}${row('K', 'Token-Modus')}</table>
      <h3>Allgemein</h3><table>${row('Esc', 'Fenster schließen, Auswahl aufheben')}${row('Enter', 'Koop: Chat')}${row('M', 'Ton an/aus')}${row('F3', 'Debug-Fenster')}</table>`, [{ label: 'Schließen', primary: true, action: () => {} }]);
  },
  // Prompts like in Civilization: whenever a building, a research or a Lich path can be started
  // and nothing is running in that slot, a pulsing button says so until it is used or put off
  // ("später" hides it until the next day).
  todoList() {
    const c = game.campaign, out = [];
    if (!c) return out;
    const B = Unlock.has('build') ? Object.keys(DATA.baseBuildings).filter(k => !Base.blocker(k)) : [];
    if (!c.construction && B.length) out.push({ key: 'build', tab: 'build', label: '⚒ Bauplatz frei', sub: B.length === 1 ? `${DATA.baseBuildings[B[0]].name} kann ${Base.level(B[0]) ? 'ausgebaut' : 'gebaut'} werden` : `${B.length} Gebäude zur Wahl` });
    const R = c.research || !Unlock.has('research') ? [] : DATA.upgrades.filter(u => !Upgrades.blocker(u));
    if (R.length) out.push({ key: 'research', tab: 'research', label: '⚗ Forschung frei', sub: `${new Set(R.map(u => u.slot)).size} ${new Set(R.map(u => u.slot)).size === 1 ? 'Frage' : 'Fragen'} offen` });
    const S = Coop.role === 'guest' || !Unlock.has('lich') ? [] : Skills.all().filter(x => !Skills.blocker(x));
    if (S.length) out.push({ key: 'lich', tab: 'lich', label: '♛ Pfad wählen', sub: `${Skills.free()} ${Skills.free() === 1 ? 'Punkt' : 'Punkte'} frei` });
    return out;
  },
  todo() {
    const el = $('todoBar'), c = game.campaign; if (!el) return;
    const sn = this.todoSnooze = this.todoSnooze || {};
    const list = c && (game.mode === 'world' || game.mode === 'travel') ? this.todoList().filter(t => !(sn[t.key] >= c.dayCount)) : [];
    const sig = list.map(t => t.key + ':' + t.sub).join('|');
    if (sig === this.todoSig) { el.classList.toggle('hidden', !list.length); return; }
    // A prompt that was not there before: a soft chime.
    const had = (this.todoSig || '').split('|').map(x => x.split(':')[0]);
    if (list.some(t => !had.includes(t.key)) && this.todoSig !== undefined) { Sfx.ensure() && (Sfx.tone(587, 0.5, 'sine', 0.09), Sfx.tone(880, 0.7, 'sine', 0.07, 0, 0.14)); }
    this.todoSig = sig;
    el.innerHTML = list.map(t => `<div class="todo"><button data-todo="${t.tab}" title="Hügelgrab öffnen (B)">${t.label}<span>${esc(t.sub)}</span></button><button class="later" data-later="${t.key}" title="Später – bis morgen ausblenden">×</button></div>`).join('');
    el.classList.toggle('hidden', !list.length);
    el.querySelectorAll('[data-todo]').forEach(b => b.onclick = () => { if (game.mode === 'world' || game.mode === 'travel') Base.open(b.dataset.todo); });
    el.querySelectorAll('[data-later]').forEach(b => b.onclick = () => { sn[b.dataset.later] = game.campaign.dayCount; this.todo(); });
  },
  // Build button: a running construction shows its days left, otherwise a dot when something can be started.
  buildBadge() {
    const c = game.campaign, btn = $('btnBuild'); if (!c || !btn) return;
    const w = c.construction;
    const r = c.research, pts = Skills.free() && Coop.role !== 'guest' && Unlock.has('lich') ? Skills.free() : 0;
    btn.classList.toggle('hidden', !Unlock.any());      // unlock.js: the barrow opens after the first battle
    const open = (Unlock.has('build') ? Object.keys(DATA.baseBuildings).filter(k => !Base.blocker(k)).length : 0) + (r || !Unlock.has('research') ? 0 : DATA.upgrades.some(u => !Upgrades.blocker(u)) ? 1 : 0) + pts;
    const busy = w || r, days = Math.min(w ? w.daysLeft : 99, r ? r.daysLeft : 99);
    btn.innerHTML = `<span class="ic">${Art.has('icons', 'act_bauen') ? `<img class="artIcon" src="${Art.url('icons', 'act_bauen')}" alt="">` : '⚒'}</span>Ausbau` + (busy ? `<span class="badge busy" title="in Arbeit">${days} T.</span>` : open ? `<span class="badge">${open}</span>` : '');
    const ru = r && DATA.upgrades.find(u => u.id === r.id);
    btn.title = (w ? `Im Bau: ${DATA.baseBuildings[w.k].name} Stufe ${w.level}, noch ${w.daysLeft} ${w.daysLeft === 1 ? 'Tag' : 'Tage'}. ` : '')
      + (ru ? `Forschung: ${ru.name}, noch ${r.daysLeft} ${r.daysLeft === 1 ? 'Tag' : 'Tage'}. ` : '')
      + (pts ? `${pts} ${pts === 1 ? 'Punkt' : 'Punkte'} für die Pfade des Lichs frei. ` : '')
      + (open ? 'Es gibt etwas zu bauen, zu erforschen oder zu lernen. ' : '')
      + 'Hügelgrab: Gebäude, Forschung, Pfade des Lichs – geht von überall (B)';
  },
});
