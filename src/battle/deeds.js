// =============================================================================
// Deeds: what every kind of undead did, in this battle (result window: hero of the battle) and in the whole campaign
// (campaign field `deeds`, shown in the book of units).
// =============================================================================
const DEED_TITLES = [[25, 'verhasst'], [75, 'gefürchtet'], [200, 'berüchtigt'], [500, 'sagenhaft']];      // enemies slain by one kind -> its name in the land
const Deeds = {
  row(b, u) { const m = b.deeds || (b.deeds = new Map()); let r = m.get(u); if (!r) m.set(u, r = { type: u.type, side: u.side, dealt: 0, slain: 0, took: 0 }); return r; },
  // Called for every hit: `dmg` as far as it still found life, `deaths` creatures of the stack.
  hit(target, killer, dmg, deaths) {
    const b = game.battle; if (!b) return; this.row(b, target).took += dmg;
    if (killer && killer.side !== target.side) { const r = this.row(b, killer); r.dealt += dmg; r.slain += deaths; }
  },
  // Stacks of one kind together, the strongest first.
  list(b, side = 'player') {
    const by = {}; for (const r of (b.deeds || new Map()).values()) if (r.side === side) { const x = by[r.type] = by[r.type] || { type: r.type, dealt: 0, slain: 0, took: 0 }; x.dealt += r.dealt; x.slain += r.slain; x.took += r.took; }
    return Object.values(by).sort((a, z) => z.dealt - a.dealt || z.took - a.took);
  },
  // After the battle: into the campaign. Returns the kinds that earned a new name.
  record(b) {
    const c = game.campaign, D = c.deeds = c.deeds || {}, risen = [], there = new Set(b.units.filter(u => u.side === 'player' && !u.summoned).map(u => u.type));
    const done = Object.fromEntries(this.list(b).map(r => [r.type, r]));
    for (const t of there) { const d = D[t] = D[t] || { battles: 0, slain: 0, dealt: 0 }, was = this.title(t), r = done[t]; d.battles++; if (r) { d.slain += r.slain; d.dealt += Math.round(r.dealt); } if (this.title(t) !== was) risen.push(t); }
    return risen;
  },
  title(t) { const d = ((game.campaign && game.campaign.deeds) || {})[t], hit = d && DEED_TITLES.filter(([n]) => d.slain >= n).pop(); return hit ? hit[1] : ''; },
  // Result window: the hero of the battle large, the others as bars, below the most dangerous enemy.
  html(b, risen) {
    const L = this.list(b).filter(r => r.dealt > 0), foe = this.list(b, 'enemy')[0]; if (!L.length) return '';
    const name = t => esc(DATA.units[t].name), max = L[0].dealt, of = n => `${n} ${n === 1 ? 'Feind' : 'Feinde'} erschlagen`, hero = L[0];
    const bar = r => `<div class="deedRow">${portraitHtml(r.type, DATA.units[r.type])}<span><b>${name(r.type)}</b><i style="width:${Math.max(3, Math.round(r.dealt / max * 100))}%"></i><span class="small">${Math.round(r.dealt)} Schaden · ${of(r.slain)}</span></span></div>`;
    return `<h3>Heldentaten</h3><div class="deeds"><div class="deedHero">${portraitHtml(hero.type, DATA.units[hero.type])}<span><span class="small">Held der Schlacht</span><br><b>${name(hero.type)}</b><br><span class="small">${Math.round(hero.dealt)} Schaden<br>${of(hero.slain)}</span></span></div>
      <div class="deedList">${L.slice(1, 6).map(bar).join('')}${foe && foe.dealt > 0 ? `<p class="small">Gefährlichster Gegner: <b>${name(foe.type)}</b> (${Math.round(foe.dealt)} Schaden)</p>` : ''}</div></div>
      ${risen.length ? `<p class="good">${risen.map(t => `<b>${name(t)}</b> ist im Land nun ${this.title(t)}.`).join(' ')}</p>` : ''}`;
  },
  // One line for the book of units.
  line(t) {
    const d = ((game.campaign && game.campaign.deeds) || {})[t]; if (!d || !d.battles) return '';
    const T = this.title(t); return `<p class="ubDeeds small">Auf diesem Feldzug: ${d.battles} ${d.battles === 1 ? 'Schlacht' : 'Schlachten'}, ${d.slain} ${d.slain === 1 ? 'Feind' : 'Feinde'} erschlagen${T ? ` · im Land <b>${T}</b>` : ''}</p>`;
  },
};
