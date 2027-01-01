// =============================================================================
// Recruitment (Hügelgrab / phylactery)
// =============================================================================
// Where the undead can recruit: the barrow (everything) and every conquered place except villages.
// Towns raise corpses and bones from their graveyards; spirits answer only at barrow or mythic places.
const RECRUIT_AT = {
  PHYLACTERY: null,                                                     // null = all units
  WORLDLY: ['ghul', 'zombie', 'leichenhund', 'skelett', 'bogner', 'schleuderer', 'knochenschuetze', 'todesritter', 'knochenballiste', 'fleischriese', 'nachzehrer', 'knochentrommler', 'knochenreiter', 'gruftwaechter', 'seuchenvogt'],
  CHRISTIAN: ['zombie', 'skelett', 'bogner', 'schleuderer', 'knochenschuetze', 'gefallene_schwester', 'nekromant', 'fleischriese', 'knochenhexer', 'gruftwaechter', 'gruftfuerst'],
  MYTHIC: ['ghul', 'leichenhund', 'geist', 'moorleiche', 'wasserleiche', 'totenlicht', 'grabdruidin', 'nekromant', 'totenjaeger', 'knochendrache', 'nachzehrer', 'knochenhexer', 'nachtvogt']
};

for (const E of Era.layers) for (const [k, l] of Object.entries(E.recruitAt)) if (RECRUIT_AT[k]) RECRUIT_AT[k].push(...l);

// Knowledge: a unit is known once the Lich has enough knowledge and (for pantheon variants)
// the pantheon has fallen. Unknown units stay hidden; only the next threshold is shown.
const Knowledge = {
  known(type) {
    const u = DATA.units[type], c = game.campaign;
    if (u.side !== 'undead' || u.ancestor) return false;
    if (u.requiresPantheon && !Pantheons.assimilated(u.requiresPantheon)) return false;
    return (u.requiresKnowledge || 0) <= (c.resources.knowledge || 0);
  },
  // Next knowledge value that reveals something (only counting units whose pantheon has fallen).
  next() {
    const have = game.campaign.resources.knowledge || 0;
    const t = Object.values(DATA.units).filter(u => u.side === 'undead' && (u.requiresKnowledge || 0) > have && (!u.requiresPantheon || Pantheons.assimilated(u.requiresPantheon)))
      .map(u => u.requiresKnowledge);
    return t.length ? Math.min(...t) : null;
  },
  // Won a place with knowledge (monasteries, mythic places): say plainly what knowledge is for (Kevin, 02.01.2027).
  victoryHtml(gain) {
    const c = game.campaign, have = c.resources.knowledge || 0, n = this.next(), fresh = c.lastFresh || [];
    const waiting = Object.values(DATA.units).filter(u => u.side === 'undead' && (u.requiresKnowledge || 0) > have && (!u.requiresPantheon || Pantheons.assimilated(u.requiresPantheon))).length;
    return `<div class="knowNote"><b>📖 Wissen +${gain}</b> (jetzt ${have}). Wissen wird nicht verbraucht: <b>Je mehr Wissen der Lich sammelt, desto mehr Arten von Untoten kann er rekrutieren.</b>
      ${fresh.length ? `<br>Neu erkannt: <b>${fresh.map(t => esc(DATA.units[t].name)).join(', ')}</b>${fresh.some(t => !Base.hasProducer(t)) ? ' – dafür fehlt noch ein Gebäude im Hügelgrab.' : ' – jetzt rekrutierbar.'}` : ''}
      ${n !== null ? `<br>Nächste Erkenntnis bei <b>${n} Wissen</b> (noch ${n - have}). ${waiting} ${waiting === 1 ? 'Art wartet' : 'Arten warten'} noch auf mehr Wissen – Klöster und mythische Orte bringen es.` : '<br>Mit diesem Wissen ist alles erkannt, was sich erkennen lässt.'}</div>`;
  },
  hiddenInPantheons() { return Object.values(DATA.units).some(u => u.side === 'undead' && u.requiresPantheon && !Pantheons.assimilated(u.requiresPantheon)); },
  hint() {
    const n = this.next(), have = game.campaign.resources.knowledge || 0;
    const parts = [];
    parts.push(n !== null ? `Nächste Erkenntnis bei <b>${n} Wissen</b> (noch ${n - have}).` : 'Mit deinem Wissen ist alles erkannt, was du erkennen kannst.');
    if (this.hiddenInPantheons()) parts.push('Weitere Geheimnisse ruhen bei Pantheons, die noch nicht gefallen sind.');
    return parts.join(' ');
  },
  // Announces newly known units (called whenever knowledge or pantheons change).
  discover() {
    const c = game.campaign; if (!c) return; c.lastFresh = [];
    if ((c.resources.knowledge || 0) > 0) Narrator.hint('Wissen bekommst du aus Klöstern und mythischen Orten. Es wird nicht verbraucht: Mit jeder Schwelle erkennt der Lich neue Untote. Welche, weiß er erst, wenn es so weit ist.', 'knowledge');
    c.known = c.known || Object.keys(DATA.units).filter(t => this.known(t));
    const fresh = Object.keys(DATA.units).filter(t => t !== 'lich' && this.known(t) && !c.known.includes(t));
    if (!fresh.length) return;
    c.known.push(...fresh); c.lastFresh = fresh;      // for the battle result (Knowledge.victoryHtml)
    const names = fresh.map(t => DATA.units[t].name).join(', ');
    UI.toast(`Erkenntnis: ${names}. ${fresh.some(t => !Base.hasProducer(t)) ? 'Das passende Gebäude im Hügelgrab fehlt noch.' : 'Jetzt rekrutierbar.'}`, 7, 'world');
  }
};

// Upgrades (DATA.upgrades): bought once in a building, then permanent buffs for a unit group.
const Upgrades = {
  owned() { const c = game.campaign; return c ? (c.upgrades = c.upgrades || []) : []; },
  has(id) { return this.owned().includes(id); },
  inGroup(type, g) { const G = DATA.unitGroups[g]; return g === 'lich' ? type === 'lich' : G === '*' ? type !== 'lich' : (G || []).includes(type); },
  // The other answer to the same question.
  rival(u) { return DATA.upgrades.find(x => x.slot && x.slot === u.slot && x.id !== u.id) || null; },
  days(u) { return u.days || 1 + u.level; },
  // Summed effects for a unit type.
  mods(type) {
    const m = { hpPct: 0, damagePct: 0, shield: 0, mr: 0, ini: 0, lichHp: 0, lichDamage: 0, lichShield: 0, move: 0, range: 0, noise: 0, scent: 0 };
    const traits = [];
    for (const u of DATA.upgrades) if (this.has(u.id) && this.inGroup(type, u.group)) { for (const k in m) m[k] += u[k] || 0; if (u.trait) traits.push(u.trait); }
    m.traits = traits;
    return m;
  },
  blocker(u) {
    const c = game.campaign;
    if (this.has(u.id)) return 'Erforscht';
    if (c.research) return c.research.id === u.id ? 'Wird erforscht' : 'Es wird schon geforscht';
    if (Base.level(u.building) < u.level) return `Benötigt ${DATA.baseBuildings[u.building].name} Stufe ${u.level}`;
    for (const [k, v] of Object.entries(u.cost)) if ((c.resources[k] || 0) < v) return `Zu wenig ${RESOURCE_NAMES[k]}`;
    return null;
  },
  // Start researching (one at a time). The answer holds once the days have passed.
  buy(id) {
    const u = DATA.upgrades.find(x => x.id === id); if (!u || this.blocker(u)) return;
    if (Coop.role === 'guest') Coop.cmd({ op: 'upgrade', id });
    const c = game.campaign;
    for (const [k, v] of Object.entries(u.cost)) c.resources[k] -= v;
    c.research = { id, daysLeft: this.days(u) }; if (c.debugInstant) { c.research.daysLeft = 1; this.day(); SaveGame.save(); UI.updateHeader(); return Base.open(); }      // debug switch
    UI.toast(`Forschung begonnen: ${u.name} (${c.research.daysLeft} ${c.research.daysLeft === 1 ? 'Tag' : 'Tage'}).`, 4); SaveGame.save(); UI.updateHeader(); Base.open();
  },
  day() {
    const c = game.campaign, r = c.research;
    if (!r) return;
    if (--r.daysLeft > 0) return;
    c.research = null;
    const u = DATA.upgrades.find(x => x.id === r.id); if (!u) return;
    const rv = this.rival(u);
    if (rv && this.has(rv.id)) c.upgrades = this.owned().filter(x => x !== rv.id);
    if (!this.has(u.id)) this.owned().push(u.id);
    UI.toast(`Erforscht: ${u.name}. ${u.text}`, 6, 'world');
  },
  // How many questions of a building are answered / open (for the building cards).
  count(k) { const slots = [...new Set(DATA.upgrades.filter(u => u.building === k).map(u => u.slot))]; return { all: slots.length, done: slots.filter(sl => DATA.upgrades.some(u => u.slot === sl && this.has(u.id))).length }; }
};

const Base = {
  levels() {
    const c = game.campaign;
    if (!c.buildings) { c.buildings = {}; for (const [k, b] of Object.entries(DATA.baseBuildings)) c.buildings[k] = b.start || 0; }
    return c.buildings;
  },
  level(k) { return this.levels()[k] || 0; },
  built(k) { return DATA.baseBuildings[k].levels.slice(0, this.level(k)); },
  allBuilt() { return Object.keys(DATA.baseBuildings).flatMap(k => this.built(k)); },
  producer(type) {
    for (const [k, b] of Object.entries(DATA.baseBuildings)) { const i = b.levels.findIndex(l => (l.produces || []).includes(type)); if (i >= 0) return { k, level: i + 1 }; }
    return null;
  },
  hasProducer(type) { const p = this.producer(type); return !p || this.level(p.k) >= p.level; },
  sum(key) { return this.allBuilt().reduce((s, l) => s + (l[key] || 0), 0); },
  lichDeathDays() { const d = this.allBuilt().map(l => l.lichDeathDays).filter(Boolean); return d.length ? Math.min(...d) : ECON.lichDeathDays; },
  // Reason why the next level of k cannot be started, or null.
  blocker(k) {
    const c = game.campaign, B = DATA.baseBuildings[k], L = this.level(k), next = B.levels[L];
    if (!next) return 'Höchste Stufe';
    if (c.construction) return c.construction.k === k ? 'Im Bau' : 'Es wird schon gebaut';
    if (B.requiresNode && !Campaign.isConquered(NODE_BY_ID[B.requiresNode])) return `Erst ${NODE_BY_ID[B.requiresNode].name} erobern`;
    if (B.requiresAny && !B.requiresAny.some(id => NODE_BY_ID[id] && Campaign.isConquered(NODE_BY_ID[id]))) return `Erst einen dieser Orte erobern: ${B.requiresAny.map(id => NODE_BY_ID[id].name).join(', ')}`;
    if (B.requiresPantheon && !Pantheons.assimilated(B.requiresPantheon)) return `Erst ${DATA.pantheons[B.requiresPantheon].name} stürzen`;
    for (const [rk, rl] of Object.entries(B.requiresBuilding || {})) if (this.level(rk) < rl) return `Benötigt ${DATA.baseBuildings[rk].name}`;
    for (const [r, v] of Object.entries(next.cost || {})) if ((c.resources[r] || 0) < v) return `Zu wenig ${RESOURCE_NAMES[r]}`;
    return null;
  },
  start(k) {
    if (this.blocker(k)) return;
    if (Coop.role === 'guest') Coop.cmd({ op: 'build', k });
    const c = game.campaign, next = DATA.baseBuildings[k].levels[this.level(k)];
    for (const [r, v] of Object.entries(next.cost || {})) c.resources[r] -= v;
    c.construction = { k, level: this.level(k) + 1, daysLeft: next.days || 1 }; if (c.debugInstant) { c.construction.daysLeft = 1; this.day(); }      // debug switch
    SaveGame.save(); UI.updateHeader(); this.open();
  },
  day() {
    const c = game.campaign, w = c.construction;
    if (!w) return;
    if (--w.daysLeft > 0) return;
    this.levels()[w.k] = w.level; c.construction = null;
    if (w.k === 'arsenal') Story.on('arsenal');
    UI.toast(`Fertig: ${DATA.baseBuildings[w.k].name} Stufe ${w.level}.`, 5, 'world');
    Knowledge.discover();
  },
  // Unit chips of a building level: known units by name, unknown ones as ???.
  chips(l) {
    return (l.produces || []).map(t => { const u = DATA.units[t], kn = Knowledge.known(t);
      return `<span class="uchip ${kn ? '' : 'unknown'}" title="${kn ? esc(u.desc || '') : `Noch unbekannt${u.requiresKnowledge ? ` (Wissen ${u.requiresKnowledge})` : ''}`}">${kn ? `<i style="background:${u.color}"></i>${esc(u.name)}` : '???'}</span>`; }).join('');
  },
  tab: 'build',
  buildHtml() {
    const c = game.campaign, cost = o => costHtml(o, c.resources);
    const cards = Object.entries(DATA.baseBuildings).map(([k, B]) => {
      const L = this.level(k), next = B.levels[L], block = this.blocker(k), busy = c.construction && c.construction.k === k;
      const pips = B.levels.map((_, i) => `<span class="pip ${i < L ? 'on' : busy && i === L ? 'busy' : ''}"></span>`).join('');
      const have = B.levels.slice(0, L).map((l, i) => `<div class="bLvl"><span class="small">Stufe ${i + 1}</span> ${esc(l.text || '')} ${this.chips(l)}</div>`).join('');
      const rc = Upgrades.count(k);
      return `<div class="bCard ${L ? '' : 'unbuilt'} ${busy ? 'busy' : ''}">${Art.has('gebaeude', k) ? `<div class="bPic" style="background-image:url(${Art.url('gebaeude', k)})"></div>` : ''}
        <div class="bHead"><b>${B.name}</b> <span class="pips" title="Stufe ${L} von ${B.levels.length}">${pips}</span>
          ${next ? `<span class="bBtn"><button data-build="${k}" ${block ? 'disabled' : ''} title="${block || ''}">${L ? 'Ausbauen' : 'Bauen'}</button></span>` : '<span class="bBtn small">ausgebaut</span>'}</div>
        ${busy ? `<div class="bBusy">Im Bau: noch ${c.construction.daysLeft} ${c.construction.daysLeft === 1 ? 'Tag' : 'Tage'}</div>` : ''}
        ${have}
        ${next ? `<div class="bNext"><span class="small">Stufe ${L + 1}</span> ${esc(next.text || '')} ${this.chips(next)}<br><span class="small">${cost(next.cost)} · ${next.days} ${next.days === 1 ? 'Tag' : 'Tage'}${block && !busy ? ` · <span class="bad">${esc(block)}</span>` : ''}</span></div>` : ''}
        ${rc.all ? `<div class="small"><a href="#" data-tab="research">Forschung: ${rc.done} von ${rc.all} ${rc.all === 1 ? 'Frage' : 'Fragen'} beantwortet →</a></div>` : ''}</div>`;
    }).join('');
    return `<p class="small">Ein Bau zur Zeit; er geht weiter, während die Armee unterwegs ist. ${Knowledge.hint()}</p><div class="bGrid">${cards}</div>`;
  },
  researchHtml() {
    const c = game.campaign, cost = o => costHtml(o, c.resources), r = c.research, ru = r && DATA.upgrades.find(u => u.id === r.id);
    const groups = Object.entries(DATA.baseBuildings).map(([k, B]) => {
      const slots = [...new Set(DATA.upgrades.filter(u => u.building === k).map(u => u.slot))];
      if (!slots.length) return '';
      const rows = slots.map(sl => {
        const opts = DATA.upgrades.filter(u => u.slot === sl), lvl = opts[0].level, locked = this.level(k) < lvl;
        const card = u => {
          const own = Upgrades.has(u.id), rv = Upgrades.rival(u), swap = rv && Upgrades.has(rv.id), run = r && r.id === u.id, b = Upgrades.blocker(u);
          return `<div class="rOpt ${own ? 'own' : ''} ${run ? 'run' : ''} ${swap && !run ? 'other' : ''}">${Art.has('forschung', u.id) ? `<div class="rPic" style="background-image:url(${Art.url('forschung', u.id)})"></div>` : ''}<b>${own ? '✔ ' : ''}${esc(u.name)}</b> <span class="small">· ${DATA.unitGroups[u.group] === '*' ? 'alle' : u.group === 'lich' ? 'Lich' : GROUP_NAMES[u.group] || u.group}</span>
            <div class="small">${esc(u.text)}${u.price ? ` <span class="bad">Dafür: ${esc(u.price)}</span>` : ''}</div>
            ${own ? '' : run ? `<div class="bBusy">Wird erforscht: noch ${r.daysLeft} ${r.daysLeft === 1 ? 'Tag' : 'Tage'}</div>`
              : `<div class="small">${cost(u.cost)} · ${Upgrades.days(u)} Tage</div><button data-upg="${u.id}" ${b ? 'disabled' : ''} title="${b || ''}">${swap ? 'Stattdessen erforschen' : 'Erforschen'}</button>${b && !locked && b !== 'Es wird schon geforscht' ? ` <span class="small bad">${esc(b)}</span>` : ''}`}</div>`;
        };
        return `<div class="rSlot ${locked ? 'locked' : ''}"><div class="rQ">${esc(DATA.researchSlots[sl] || '')}${locked ? ` <span class="small">· benötigt Stufe ${lvl}</span>` : ''}</div>
          <div class="rPair">${card(opts[0])}<span class="rOr">oder</span>${opts[1] ? card(opts[1]) : ''}</div></div>`;
      }).join('');
      return `<h3>${B.name} <span class="small">Stufe ${this.level(k)}</span></h3>${rows}`;
    }).join('');
    return `<p class="small">Jede Frage hat zwei Antworten, nur eine gilt – sie bestimmt, wie eure Toten kämpfen. Forschen dauert Tage (eine Frage zur Zeit) und läuft weiter, während die Armee unterwegs ist. Umentscheiden kostet erneut. Starke Kampfvorteile haben oft einen Preis: Wer lauter wird oder mehr stinkt, findet Orte häufiger in Aufruhr. Eure Armee zurzeit: Lärm ${Arrival.army(c.army).noise.toFixed(1).replace('.', ',')}, Geruch ${Arrival.army(c.army).scent.toFixed(1).replace('.', ',')} je Untotem, beides × ${Arrival.army(c.army).crowd.toFixed(1).replace('.', ',')} durch die Größe (je Untotem +3 %).</p>
      ${ru ? `<div class="bBusy">Forschung läuft: <b>${esc(ru.name)}</b>, noch ${r.daysLeft} ${r.daysLeft === 1 ? 'Tag' : 'Tage'}.</div>` : ''}${groups}`;
  },
  lichHtml() {
    const c = game.campaign, won = DATA.nodes.filter(n => n.type !== 'PHYLACTERY' && Campaign.isConquered(n)).length, free = Skills.free();
    const paths = Object.entries(DATA.skills).map(([k, p], i0) => {
      const steps = p.steps.map((st, i) => { const s2 = { ...st, path: k, i }, own = Skills.has(st.id), b = Skills.blocker(s2);
        return `${i ? '<span class="sArrow">›</span>' : ''}<button class="sStep ${own ? 'own' : b ? 'locked' : 'open'}" data-skill="${st.id}" ${own || b ? 'disabled' : ''} title="${esc(st.text)}${own ? '' : b ? ' – ' + b : ' – klicken zum Lernen'}">${Art.has('pfade', st.id) ? `<i class="sPic" style="background-image:url(${Art.url('pfade', st.id)})"></i>` : ''}<b>${esc(st.name)}</b><span>${esc(st.text)}</span></button>`; }).join('');
      const n = p.steps.filter(st => Skills.has(st.id)).length;
      return `<div class="sPath ${n ? 'has' : ''}" style="--tone:${PATH_PAINT[i0 % PATH_PAINT.length]}"><div class="sHead">${Art.has('icons', 'pfad_' + k) ? `<img class="sEmblem" src="${Art.url('icons', 'pfad_' + k)}" alt="">` : `<span class="sIcon">${p.icon}</span>`}<b>${esc(p.name)}</b> <span class="small">${n} / ${p.steps.length} · ${esc(p.text)}</span></div><div class="sSteps">${steps}</div></div>`;
    }).join('');
    const cmds = COMMANDER_TYPES.filter(t => DATA.units[t].aura && (Knowledge.known(t) || c.army.some(u => u.type === t))).map(t => `<span class="uchip" title="${esc(AURAS[DATA.units[t].aura].text)}"><i style="background:${DATA.units[t].color}"></i>${esc(DATA.units[t].name)}: ${AURAS[DATA.units[t].aura].name}</span>`).join('');
    return `<p><b>${free}</b> ${free === 1 ? 'Punkt' : 'Punkte'} frei (${Skills.owned().length} von ${Skills.points()} vergeben). <span class="small">Der Lich wächst mit seinen Eroberungen: ${won} ${won === 1 ? 'Ort' : 'Orte'} erobert, der nächste Punkt kommt bei ${Skills.nextAt()}. Es gibt ${Skills.all().length} Stufen, aber höchstens ${20 + Skills.legacy()} Punkte – wählt, wie ihr Krieg führt.${Skills.legacy() ? ` ${Skills.legacy()} habt ihr aus dem letzten Feldzug mitgebracht.` : ''}</span></p>
      ${paths}
      ${cmds ? `<h3>Auren eurer Kommandeure</h3><p class="small">Ein Kommandeur gibt seine Aura dem ganzen Heer, mit dem er kämpft.</p><p>${cmds}</p>` : ''}`;
  },
  open(tab) {
    if (!Unlock.any()) { UI.toast(`Das Hügelgrab schläft noch. ${Unlock.why('lich')}`, 5); return; }      // unlock.js: step by step
    if (typeof tab === 'string') this.tab = tab;
    if (!Unlock.has(this.tab || 'build')) this.tab = ['lich', 'build', 'research'].find(k => Unlock.has(k));
    const c = game.campaign, r = c.resources, keep = !$('modal').classList.contains('hidden') && $('modalBody').querySelector('.tabs') ? $('modalBody').scrollTop : 0;
    const openB = Object.keys(DATA.baseBuildings).filter(k => !this.blocker(k)).length, openR = c.research ? 0 : DATA.upgrades.filter(u => !Upgrades.blocker(u)).length;
    const tabs = [['build', '⚒ Gebäude', c.construction ? `${c.construction.daysLeft} T.` : openB || ''], ['research', '⚗ Forschung', c.research ? `${c.research.daysLeft} T.` : openR ? '!' : ''], ['lich', '♛ Pfade des Lichs', Skills.free() || '']];
    const body = this.tab === 'research' ? this.researchHtml() : this.tab === 'lich' ? this.lichHtml() : this.buildHtml();
    const shut = k => !Unlock.has(k);
    UI.modal(`${Art.banner('bauen')}<h2>Hügelgrab</h2>
      <div class="tabs">${tabs.map(([k, name, badge]) => `<button data-tab="${k}" class="${this.tab === k ? 'on' : ''}"${shut(k) ? ` disabled title="${esc(Unlock.why(k))}"` : ''}>${shut(k) ? '🔒 ' : ''}${name}${badge && !shut(k) ? ` <span class="tBadge">${badge}</span>` : ''}</button>`).join('')}</div>
      <div class="stickyRes">${resSummary(r)} <span class="cost" title="Kommando">${resIcon('command')}${Campaign.commandUsed()} / ${Campaign.commandLimit()}</span></div>
      ${body}`, [{ label: 'Schließen', primary: true, action: () => { UI.renderInfo(); UI.updateHeader(); } }]);
    $('modalBody').classList.add('wide');
    $('modalBody').scrollTop = keep;
    document.querySelectorAll('#modalBody [data-tab]').forEach(b => b.onclick = e => { e.preventDefault(); this.open(b.dataset.tab); $('modalBody').scrollTop = 0; });
    document.querySelectorAll('#modalBody [data-build]').forEach(b => b.onclick = () => this.start(b.dataset.build));
    document.querySelectorAll('#modalBody [data-upg]').forEach(b => b.onclick = () => Upgrades.buy(b.dataset.upg));
    document.querySelectorAll('#modalBody [data-skill]').forEach(b => b.onclick = () => { if (Skills.learn(b.dataset.skill)) this.open(); });
  }
};
const PATH_PAINT = ['var(--lapis)', 'var(--malachite)', 'var(--orpiment)', 'var(--cinnabar)', 'var(--folium)', 'var(--verdigris)', 'var(--madder)', 'var(--lead)'];      // one pigment per path (theme.css)
const GROUP_NAMES = { bone: 'Knochen-Untote', flesh: 'Fleisch-Untote', spirit: 'Geister', leaders: 'Anführer und Elite', ranged: 'Fernkämpfer', ...(Era.data ? Era.data.groupNames : {}) };

