// =============================================================================
// Raids: enemy war parties on the world map (DATA.raids). They march from their cities to
// a conquered place and take it back unless the Lich is near; then they wait and can be
// intercepted. A retaken place belongs to its old faction again (dead land shrinks).
// =============================================================================
const RAIDS = DATA.raids;
const Raids = {
  list() { const c = game.campaign; return c ? (c.raids = c.raids || []) : []; },
  get(id) { return this.list().find(p => p.id === id); },
  armyNear(q, r) { return Expeditions.armyNodes().some(a => hexDistance(Math.round(q), Math.round(r), a.q, a.r) <= Affliction.safeRadius()); },
  targeted() { return new Set(this.list().map(p => p.targetId)); },
  // Best target for a party at (q, r): the nearest conquered place within range that the army does not guard.
  pickTarget(q, r, taken, region = null, strength = 0) {
    let best = null, bd = Infinity;
    for (const n of DATA.nodes) {
      if (!Campaign.isConquered(n) || taken.has(n.id) || this.armyNear(n.q, n.r) || Pantheons.regionAssimilated(n) || Pantheons.memberOf(n)) continue;
      if (region && Pantheons.regionOf[n.id] !== region) continue;
      if (strength && Garrisons.strength(Garrisons.of(n)) > strength * 1.3) continue;     // too well guarded
      const d = hexDistance(Math.round(q), Math.round(r), n.q, n.r);
      if (d <= RAIDS.maxRange && d < bd) { best = n; bd = d; }
    }
    return best;
  },
  // One day: move, retake, spawn.
  day() {
    const c = game.campaign, list = this.list();
    if (c.dayCount < RAIDS.startDay) return Hunter.day();
    Hunter.day();
    for (const p of [...list]) {
      if (p.id === c.intercepting || p.hunter) continue;
      let t = NODE_BY_ID[p.targetId];
      if (!t || !Campaign.isConquered(t)) {                     // target lost its point: look for another one
        const taken = this.targeted(); taken.delete(p.targetId);
        t = this.pickTarget(p.q, p.r, taken, p.region);
        if (!t) { if (c.weakened) delete c.weakened[p.originId]; this.remove(p.id); continue; }   // nothing to take: they go home
        p.targetId = t.id;
      }
      p.holding = this.armyNear(p.q, p.r) || this.armyNear(t.q, t.r);
      if (p.holding) continue;
      const dq = t.q - p.q, dr = t.r - p.r, dist = Math.hypot(dq, dr);
      const speed = this.speed(p);
      if (dist <= speed) { this.retake(p, t); continue; }
      p.q += dq / dist * speed; p.r += dr / dist * speed;
    }
    // Alliance: once a faction is at 90 % threat, the living stand together (more and stronger parties).
    const alliance = ENEMY_FACTIONS.some(f => c.threat[f] >= 90 && Campaign.isLiving(f));
    if (alliance && !c.alliance) UI.news('Bündnis: Hanse, Welfen und Kirche schließen sich gegen den Lich zusammen. Mehr Trupps ziehen aus.', 'world');
    if (!alliance && c.alliance) UI.news('Das Bündnis gegen den Lich zerfällt.', 'world');
    if (alliance && !c.alliance) Story.on('alliance');
    if (alliance && !c.alliance) Narrator.say('Die Glocken läuten von Lübeck bis Magdeburg. Hanse, Welfen und Kirche schließen ein Bündnis gegen den Lich: Mehr Trupps ziehen aus.');
    c.alliance = alliance;
    if (list.length >= RAIDS.maxParties + (alliance ? 2 : 0)) return;
    // Cooldowns: one new party per globalCooldown days on the whole map (half in an alliance).
    if (c.lastRaidDay !== undefined && c.dayCount - c.lastRaidDay < RAIDS.globalCooldown / (alliance ? 2 : 1)) return;
    c.raidFactionDay = c.raidFactionDay || {};
    const taken = this.targeted();
    for (const o of DATA.nodes) {
      if (list.length >= RAIDS.maxParties + (alliance ? 2 : 0)) break;
      // Cities and big monasteries strike anywhere; living pantheon members rebuild their own region.
      const pid = Pantheons.memberOf(o), city = RAIDS.originTypes.includes(o.type) && (o.size || 0) >= RAIDS.minOriginSize;
      if (!city && !pid) continue;
      if (Campaign.owner(o) !== o.faction || list.some(p => p.originId === o.id) || Pantheons.fallenFaction(o.faction)) continue;
      if (c.raidFactionDay[o.faction] !== undefined && c.dayCount - c.raidFactionDay[o.faction] < RAIDS.factionCooldown) continue;
      if (Campaign.recovery(o) < 1) continue;                    // only places at full strength send troops
      const chance = (pid ? RAIDS.mythicChance : RAIDS.chanceBase + RAIDS.chancePerThreat * (c.threat[o.faction] || 0)) * (alliance && !pid ? 2 : 1) * Doctrine.raid(o.faction, 'chance') * (Affliction.on('vengeful') ? DATA.afflictions.vengeful.chance : 1);
      if (Math.random() >= chance) continue;
      const t = this.pickTarget(o.q, o.r, taken, pid || null, Campaign.strength(Object.entries(Arms.counts(o.faction, o.garrison)).filter(([u]) => DATA.units[u].rank !== 'UNIQUE').flatMap(([u, n]) => Array(Math.round(n * RAIDS.strength)).fill(u))));
      if (!t) continue;
      taken.add(t.id);
      const p = this.create(o, t); if (pid) p.region = pid;
      list.push(p);
      c.lastRaidDay = c.dayCount; c.raidFactionDay[o.faction] = c.dayCount;
      (c.weakened = c.weakened || {})[o.id] = { day: c.dayCount, share: 1 - RAIDS.strength };   // the troops are missing at home
      break;                                             // at most one new party per day
    }
  },
  // Tiles per day of a war party (fast factions ride faster).
  speed(p) { return RAIDS.tilesPerDay * Doctrine.raid(p.faction, 'speed'); },
  create(o, t) {
    const garrison = {};
    const types = Object.entries(Arms.counts(o.faction, o.garrison)).filter(([u]) => DATA.units[u].rank !== 'UNIQUE');
    const strength = RAIDS.strength * (game.campaign.alliance ? 1.5 : 1) * Doctrine.raid(o.faction, 'strength');
    for (const [u, n] of types) { const k = Math.round(n * strength); if (k > 0) garrison[u] = k; }
    let total = Object.values(garrison).reduce((a, b) => a + b, 0);
    if (total < RAIDS.minUnits && types.length) garrison[types[0][0]] = (garrison[types[0][0]] || 0) + RAIDS.minUnits - total;
    if (!Object.keys(garrison).length) garrison.bauer = RAIDS.minUnits;
    const c = game.campaign; c.raidCounter = (c.raidCounter || 0) + 1;
    UI.toast(`${DATA.factions[o.faction].name}: Ein Trupp zieht aus ${o.name} gegen ${t.name}.`, 5, 'world');
    Story.on('firstRaid');
    Narrator.say('Die Lebenden wehren sich. Wo der Lich nicht ist, ziehen ihre Trupps aus und holen sich zurück, was er nahm.', 'firstRaid');
    return { id: 'raid' + c.raidCounter, faction: o.faction, originId: o.id, targetId: t.id, q: o.q, r: o.r, garrison };
  },
  retake(p, t) {
    const c = game.campaign;
    if (Garrisons.defend(t, p)) { this.remove(p.id); if (game.view && game.view.nodeViews) WorldView.refresh(); return; }
    const back = t.faction === p.faction || Campaign.isLiving(t.faction) ? t.faction : p.faction;
    c.owners[t.id] = back;
    if (c.conqueredDay) delete c.conqueredDay[t.id]; Retrospect.note(t.id, true);
    (c.retaken = c.retaken || {})[t.id] = c.dayCount;      // the place grows back to full strength from here
    this.remove(p.id);
    UI.toast(`${t.name} ist verloren! Ein Trupp aus ${NODE_BY_ID[p.originId].name} hat den Ort zurückerobert.`, 6, 'world');
    if (game.view && game.view.nodeViews) WorldView.refresh();
  },
  // In place: day() walks the same list and may add a new party after one has ended (found by the Unreal rule comparison, 31.12.2026).
  remove(id) { const l = this.list(), k = l.findIndex(p => p.id === id); if (k >= 0) l.splice(k, 1); },
  total(p) { return Object.values(p.garrison).reduce((a, b) => a + b, 0); },
  name(p) { return p.hunter ? 'Jagdzug des Ordens' : `Trupp aus ${NODE_BY_ID[p.originId].name}`; },
  // Pseudo node for the battle against a party.
  node(p) {
    return { id: 'raid', raidId: p.id, name: this.name(p), q: Math.round(p.q), r: Math.round(p.r), type: 'ENCOUNTER', faction: p.faction,
      size: RAIDS.size, garrison: p.garrison, encounter: true, desc: p.hunter ? 'Der Orden vom Grabe sucht den Lich selbst.' : `Unterwegs nach ${NODE_BY_ID[p.targetId].name}.` };
  },
  // The army marches out from its place, fights the party and returns.
  async intercept(p) {
    const c = game.campaign, here = Campaign.armyNode();
    if (game.mode !== 'world') return;
    const days = this.interceptDays(p);
    c.intercepting = p.id;
    game.mode = 'travel';
    const a = hexToWorld(...neighbor(here.q, here.r, 2)), b = hexToWorld(Math.round(p.q), Math.round(p.r)), fig = game.view.army;
    game.view.cam.follow = fig;
    await tween(TRAVEL_SECONDS * 0.6, k => {
      const t = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      fig.position.set(a.x + (b.x - a.x) * t, 0, a.z + (b.z - a.z) * t);
      fig.position.y = game.world.groundAt(fig.position.x, fig.position.z);
    });
    game.view.cam.follow = null;
    Campaign.advanceDays(days);
    c.intercepting = null;
    c.travel = null;
    game.mode = 'world';
    UI.updateHeader();
    await Battle.start(this.node(p));
  },
  interceptDays(p) {
    const a = Campaign.armyNode();
    return Math.max(1, Math.ceil(hexDistance(a.q, a.r, Math.round(p.q), Math.round(p.r)) / Campaign.tilesPerDay()));
  },
  // World view: a banner with the leading unit's figure per visible party.
  syncView() {
    const v = game.view; if (!v || !v.worldRoot) return;
    v.raidViews = v.raidViews || {};
    const list = this.list(), alive = new Set();
    for (const p of list) {
      alive.add(p.id);
      let rv = v.raidViews[p.id];
      if (!rv) rv = v.raidViews[p.id] = this.createView(p);
      const w = hexToWorld(Math.round(p.q), Math.round(p.r));
      rv.group.position.set(w.x, Math.max(game.world.surfaceAt(w.x, w.z), HEX.waterLevel), w.z);
      const t = NODE_BY_ID[p.targetId], tw = hexToWorld(t.q, t.r);
      rv.group.rotation.y = Math.atan2(tw.x - w.x, tw.z - w.z); if (rv.group.userData.flag) rv.group.userData.flag.rotation.y = -rv.group.rotation.y;
      const show = Campaign.revealedAt(Math.round(p.q), Math.round(p.r)) && v.worldRoot.visible;
      rv.group.visible = show; rv.label.visible = show;
      rv.el.textContent = `⚔ ${this.name(p)}${p.holding ? ' (wartet)' : ''}`;
      rv.el.classList.toggle('selected', UI.selectedRaid === p.id);
    }
    for (const id of Object.keys(v.raidViews)) if (!alive.has(id)) { const rv = v.raidViews[id]; rv.group.removeFromParent(); rv.label.element.remove(); delete v.raidViews[id]; }
  },
  createView(p) {
    const v = game.view, group = new THREE.Group(), col = DATA.factions[p.faction].color;
    const flag = Heraldry.flag(p.faction, { pole: 11.5, w: 3.6, h: 3.2 }); flag.position.set(-2.2, 0, 0); group.add(flag); group.userData.flag = flag;
    const lead = Object.entries(p.garrison).sort((a, b) => b[1] - a[1])[0][0];
    Figures.load(lead).then(tpl => {
      const body = tpl ? tpl.clone(true) : new THREE.Mesh(new THREE.ConeGeometry(0.4, 1, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: col }));
      body.scale.setScalar(7); group.add(body);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.3, 0.6, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }));
      ped.position.y = 0.3; group.add(ped); body.position.y = 0.6;
    });
    const el = document.createElement('div');
    el.className = 'nodeLabel raidLabel';
    el.addEventListener('click', ev => { ev.stopPropagation(); if (game.mode === 'world') UI.selectRaid(p.id); });
    const label = new CSS2DObject(el); label.position.y = 13;
    group.add(label);
    v.worldRoot.add(group);
    return { group, label, el };
  }
};

