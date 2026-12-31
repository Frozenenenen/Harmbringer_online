// =============================================================================
// Garrisons: undead left behind at a conquered place defend it against war parties.
// They do not count against the Lich's command. A party that reaches a guarded place fights
// an automatic battle (both sides wear each other down; the defenders have the walls).
// =============================================================================
const Garrisons = {
  all() { const c = game.campaign; return c ? (c.garrisons = c.garrisons || {}) : {}; },
  of(node) { return this.all()[node.id] || []; },
  cap(node) { return node.type === 'VILLAGE' ? 8 : (node.size || 16) >= 64 ? 32 : (node.size || 16) >= 32 ? 20 : 12; },
  strength(list) { return Campaign.strength(list.map(u => u.type)); },
  canGarrison(node) { return node && node.type !== 'PHYLACTERY' && Campaign.isConquered(node) && Campaign.armyNode() === node; },
  openLeave(node) {
    const c = game.campaign, have = this.of(node), room = this.cap(node) - have.length;
    const counts = {}; for (const u of c.army) if (u.type !== 'lich') counts[u.type] = (counts[u.type] || 0) + 1;
    const rows = Object.entries(counts).map(([t, n]) => `<div class="recruitRow">${portraitHtml(t, DATA.units[t])}<div><b>${esc(DATA.units[t].name)}</b><br><span class="small">${n} in der Armee</span></div>
      <div class="recruitBtns"><input type="number" min="0" max="${n}" value="0" data-gar="${t}"> <button data-garmax="${t}" data-n="${n}">alle</button></div></div>`).join('');
    UI.modal(`<h2>${esc(node.name)} – Besatzung zurücklassen</h2><p class="small">Die Zurückgelassenen verteidigen den Ort, wenn ein Trupp der Lebenden kommt, und zählen nicht zum Kommando des Lichs. Platz: ${have.length} / ${this.cap(node)} (noch ${room}).</p>${rows || '<p>Keine Einheiten außer dem Lich.</p>'}`,
      [{ label: 'Zurücklassen', primary: true, action: () => this.leave(node) }, { label: 'Abbrechen', action: () => {} }]);
    document.querySelectorAll('[data-garmax]').forEach(b => b.onclick = () => { document.querySelector(`[data-gar="${b.dataset.garmax}"]`).value = b.dataset.n; });
  },
  leave(node) {
    const c = game.campaign, take = {};
    document.querySelectorAll('[data-gar]').forEach(i => { const n = Math.max(0, Math.floor(+i.value || 0)); if (n) take[i.dataset.gar] = n; });
    let room = this.cap(node) - this.of(node).length; const stay = [], rest = [];
    for (const u of c.army) { if (u.type !== 'lich' && take[u.type] > 0 && room > 0) { take[u.type]--; room--; stay.push(u); } else rest.push(u); }
    if (!stay.length) return;
    c.army = rest; this.all()[node.id] = [...this.of(node), ...stay];
    UI.toast(`${stay.length} Untote bleiben in ${node.name} zurück.`); SaveGame.save(); UI.updateHeader(); UI.renderInfo(); WorldView.refresh();
  },
  takeBack(node) {
    const c = game.campaign, g = this.of(node); if (!g.length) return;
    c.army.push(...g); delete this.all()[node.id];
    UI.toast(`Die Besatzung von ${node.name} schließt sich wieder an.`); SaveGame.save(); UI.updateHeader(); UI.renderInfo(); WorldView.refresh();
  },
  // Automatic battle at a guarded place. Returns true if the undead hold it.
  defend(node, party) {
    const g = this.of(node); if (!g.length) return false;
    const att = Object.entries(party.garrison).flatMap(([t, n]) => Array(n).fill(0).map(() => ({ type: t, hp: DATA.units[t].hp })));
    const def = g.map(u => ({ ...u }));
    const dmgOf = (list, target, mul) => list.reduce((s, u) => {
      const d = DATA.units[u.type], tgt = DATA.units[target.type];
      return s + d.damage * ((DATA.powerDefense[d.power] || {})[tgt.defense] || 0) / 100 * mul;      // healers (HEAL) have no row: they do no damage
    }, 0);
    const hit = (list, amount) => { let left = amount; list.sort((a, b) => a.hp - b.hp); while (left > 0 && list.length) { const u = list[0]; const d = Math.min(u.hp, left); u.hp -= d; left -= d; if (u.hp <= 0) list.shift(); } };
    for (let r = 0; r < 30 && att.length && def.length; r++) {
      hit(att, dmgOf(def, att[0], 1.25 * (0.8 + Math.random() * 0.4)));       // the defenders have the walls
      if (!att.length) break;
      hit(def, dmgOf(att, def[0], 0.8 + Math.random() * 0.4));
    }
    const lost = g.length - def.length;
    if (def.length) {
      this.all()[node.id] = def;
      Narrator.say(`Vor ${node.name} brach der Trupp aus ${NODE_BY_ID[party.originId].name} an der Besatzung der Toten. ${lost ? lost + ' Untote fielen, ' : ''}${def.length} halten den Ort.`);
      UI.toast(`${node.name} gehalten! Die Besatzung schlug den Trupp zurück (${lost} verloren).`, 6, 'world');
      return true;
    }
    delete this.all()[node.id];
    UI.toast(`${node.name}: Die Besatzung ist gefallen (${lost} Untote).`, 6, 'world');
    return false;
  },
  infoRow(node) {
    const g = this.of(node); if (!Campaign.isConquered(node) && !g.length) return '';
    const counts = {}; for (const u of g) counts[u.type] = (counts[u.type] || 0) + 1;
    return `<tr><td>Untote Besatzung</td><td>${g.length ? Object.entries(counts).map(([t, n]) => `${n}× ${esc(DATA.units[t].name)}`).join('<br>') : '<span class="small">keine – ein Trupp nimmt den Ort kampflos</span>'}<br><span class="small">Platz ${g.length} / ${this.cap(node)}</span></td></tr>`;
  }
};

