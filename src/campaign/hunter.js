// The Order of the Grave (1471, data: hunter): one party that follows the Lich's army over the map instead of retaking
// places. It grows with every hunt and ends when the order's castle falls.
const Hunter = {
  def() { const H = Era.data && Era.data.hunter, a = H && Affliction.on('hasty'); return a ? { ...H, startDay: a.startDay, cooldown: a.cooldown } : H; },
  active() { const H = this.def(); return !!H && Campaign.isEnemy(NODE_BY_ID[H.seat]); },
  party() { return Raids.list().find(p => p.hunter); },
  day() {
    const H = this.def(), c = game.campaign; if (!H) return;
    let p = this.party();
    if (!this.active()) { if (p) { Raids.remove(p.id); UI.news(this.def().news || 'Der Orden vom Grabe ist zerschlagen, der Jagdzug löst sich auf.', 'world'); } c.hunted = null; return; }
    if (!p) {
      if (c.dayCount < H.startDay || (c.lastHunt !== undefined && c.dayCount - c.lastHunt < H.cooldown)) return;
      p = this.create(); Raids.list().push(p); c.lastHunt = c.dayCount; c.hunts = (c.hunts || 0) + 1;
      UI.toast(H.toast || 'Der Orden vom Grabe schickt einen Jagdzug aus. Er sucht nicht eure Orte, er sucht euch.', 7, 'world'); Story.on('hunter');
      return;
    }
    c.lastHunt = c.dayCount;                                  // the pause counts from the end of a hunt
    if (p.rest && c.dayCount < p.rest) return;
    const a = Campaign.armyNode(); p.targetId = a.id; p.holding = a.id === PHYLACTERY.id;      // nobody dares to dig at the barrow itself
    if (p.holding) return;
    const dq = a.q - p.q, dr = a.r - p.r, dist = Math.hypot(dq, dr), speed = RAIDS.tilesPerDay * H.speed;
    if (dist <= speed + 3) { p.q = a.q + 2; p.r = a.r + 2; c.hunted = p.id; return; }
    p.q += dq / dist * speed; p.r += dr / dist * speed;
  },
  create() {
    const H = this.def(), o = NODE_BY_ID[H.seat], mix = H.mix || { grabritter: 2, grabbruder: 5, buechsenschuetze: 2 }, c = game.campaign;
    // Measured as they will fight (doctrine, legacy), so the danger stays what the numbers say.
    const unit = Campaign.foeStrength({ garrison: Object.fromEntries(Object.entries(mix).map(([t, n]) => [t, n * 10])), faction: H.faction, encounter: true }) / 10;
    const k = Math.max(1, Campaign.ownStrength() * Math.min(H.strengthMax, H.strengthOfArmy + H.growPer * (c.hunts || 0)) / unit), garrison = {};
    for (const [t, n] of Object.entries(mix)) garrison[t] = Math.max(1, Math.round(n * k));
    c.raidCounter = (c.raidCounter || 0) + 1;
    return { id: 'raid' + c.raidCounter, hunter: true, faction: H.faction, originId: H.seat, targetId: c.nodeId, q: o.q, r: o.r, garrison };
  },
  // Called on the world map: they have caught up with the army.
  meet() {
    const c = game.campaign, p = c && c.hunted && Raids.get(c.hunted); if (c && !p) c.hunted = null;
    if (!p || game.mode !== 'world' || Story.active || Coop.role === 'guest' || !$('modal').classList.contains('hidden')) return;
    c.hunted = null; p.rest = c.dayCount + 6;
    const H = this.def(), k = c.army.filter(u => u.type !== 'lich').length, lose = Math.round(k * H.evadeLoss);
    UI.modal(`<h2>${H.title || 'Der Orden hat euch gefunden'}</h2><p>${H.text || 'Schwarze Mäntel auf dem Weg nach'} ${esc(Campaign.armyNode().name)}, ein Kreuz voran. ${Object.entries(p.garrison).map(([t, n]) => `${n}× ${esc(DATA.units[t].name)}`).join(', ')}.</p>
      <p class="small">Weicht ihr aus, bleiben ${lose} Untote als Nachhut zurück, und der Jagdzug braucht einige Tage, um die Spur wiederzufinden.</p>`,
      [{ label: `Ausweichen (−${lose})`, action: () => this.evade(p, lose) }, { label: 'Zum Kampf', primary: true, action: () => Battle.start(Raids.node(p)) }]);
  },
  evade(p, lose) {
    const c = game.campaign, rest = c.army.filter(u => u.type !== 'lich' && !['COMMANDER', 'UNIQUE'].includes(DATA.units[u.type].rank));
    const gone = new Set(rest.sort((a, b) => (DATA.units[a.type].commandPoints || 0) - (DATA.units[b.type].commandPoints || 0)).slice(0, lose));
    c.army = c.army.filter(u => !gone.has(u)); p.q += 40; SaveGame.save(); UI.updateHeader(); UI.renderArmies();
    UI.toast(`${gone.size} Untote halten sie auf. Das Heer entkommt.`, 5, 'world');
  }
};

