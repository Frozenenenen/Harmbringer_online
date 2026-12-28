// UI: what the unit whose turn it is can still do. One slot each for the attack, the movement and every ability;
// a used slot is grey and crossed out (Kevin, 28.12.2026).
Object.assign(UI, {
  // [{ kind, icon, label, note, used, idle, title }] for the attack and the movement of the current unit.
  turnSlots(u) {
    const b = game.battle, ranged = u.def.range > 1, foes = (b.targets || []).length + (b.approach ? b.approach.size : 0), walls = (b.edgeTargets || []).length + (b.edgeApproach ? b.edgeApproach.size : 0);
    const walk = b.reach && !u.hasMoved ? b.reach.tiles.filter(t => !t.unit).length : 0, late = u.hasAttacked && walk;
    const steps = late ? (u.hitrun ? Math.ceil(moveOf(u) / 2) : Math.max(1, Math.floor(moveOf(u) * MOVE_AFTER_ATTACK))) : moveOf(u);
    return [
      { kind: 'attack', icon: ranged ? 'bow' : 'sword', label: 'Angriff', used: u.hasAttacked, idle: !foes && !walls, note: u.hasAttacked ? 'verbraucht' : foes ? 'bereit' : walls ? 'nur Mauer' : 'kein Ziel',
        title: u.hasAttacked ? 'Angriff oder Fähigkeit in diesem Zug schon eingesetzt.' : foes ? 'Noch ein Angriff übrig: rot markierten Gegner anklicken. Eine Fähigkeit verbraucht ihn ebenfalls.' : 'Noch ein Angriff übrig, aber kein Gegner ist erreichbar.' },
      { kind: 'move', icon: 'boot', label: 'Bewegung', used: !walk && (u.hasMoved || u.hasAttacked), idle: !walk, note: walk ? `${late ? 'noch ' : ''}${steps} ${steps === 1 ? 'Feld' : 'Felder'}` : u.hasMoved || u.hasAttacked ? 'verbraucht' : 'kein Weg',
        title: walk ? (late ? 'Nach dem Angriff bleibt nur ein Teil der Bewegung.' : 'Markiertes Feld anklicken.') : 'Keine Bewegung mehr übrig.' }
    ];
  },
  abilitySlot(u, id, a, i) {
    const b = game.battle, block = Abilities.blocker(u, id), cd = u.cd[id] || 0, poor = (u.energy || 0) < a.energy;
    const note = u.hasAttacked ? 'verbraucht' : cd > 0 ? (id === 'LichTrueName' ? 'gesprochen' : `in ${cd} ${cd === 1 ? 'Zug' : 'Zügen'}`) : poor ? 'zu wenig Energie' : block ? 'kein Ziel' : 'bereit';
    const tip = `${a.name} (Taste ${i + 1}): ${a.desc || ''}${a.energy ? ` · Energie ${a.energy} (vorhanden ${u.energy || 0})` : ''}${a.cooldown ? ` · Abklingzeit ${a.cooldown}` : ''}${block ? ' – ' + block : ''}`;
    return `<button data-ab="${id}" class="slot ability ${b.abilityMode === id ? 'active' : ''} ${u.hasAttacked ? 'used' : ''}" ${block ? 'disabled' : ''} title="${esc(tip)}">${abilityIcon(id, 30)}<b>${esc(a.name)}</b><i>${note}</i><kbd>${i + 1}</kbd>${a.energy ? `<em>${a.energy}</em>` : ''}</button>`;
  },
  renderDeck() {
    const bar = $('abilityBar'), b = game.battle, u = b && b.current;
    if (!u || !u.alive || u.side !== 'player' || b.over || b.auto) { bar.innerHTML = ''; bar.className = ''; return; }
    if (b.busy && +bar.dataset.uid === u.id && bar.innerHTML) { bar.classList.add('busy'); return; }      // while it acts the slots stay as they were
    bar.dataset.uid = u.id;
    const again = b.streak > 1;
    bar.className = `panel${b.busy ? ' busy' : ''}${again && !u.hasAttacked && !u.hasMoved ? ' again' : ''}`;
    bar.innerHTML = `<div class="deckHead">${esc(u.def.name)}${again ? ` <b>· ${b.streak}. Zug in Folge</b>` : ''}</div>`
      + this.turnSlots(u).map(s => `<div class="slot ${s.kind} ${s.used ? 'used' : s.idle ? 'idle' : 'ready'}" data-slot="${s.kind}" title="${esc(s.title)}">${glyph(s.icon, 'blood', 30)}<b>${s.label}</b><i>${s.note}</i></div>`).join('')
      + Abilities.actives(u).map(([id, a], i) => this.abilitySlot(u, id, a, i)).join('');
    bar.querySelectorAll('[data-ab]').forEach(x => x.onclick = () => Battle.chooseAbility(x.dataset.ab));
    // The ring on the field says the same: gold while the attack is left, pale blue when only walking remains.
    BattleView.ring.material.color.set(u.hasAttacked ? 0x9fb4c4 : 0xd8b030);
  }
});
