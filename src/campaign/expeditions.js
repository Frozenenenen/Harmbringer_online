// =============================================================================
// Expeditions: commanders (necromancer, death knight) lead their own armies. Orders are given
// first (each army gets a target), then "Los" lets the time run for all of them at once.
// The Lich army is the campaign's main army (c.army, c.nodeId); expeditions live in
// c.expeditions = [{ id, leader, army: [{type, hp}], nodeId, prevNodeId, order }].
// =============================================================================
const COMMANDER_TYPES = ['nekromant', 'todesritter', ...Object.keys(DATA.units).filter(k => DATA.units[k].ancestor || DATA.units[k].commander)];
// Commanders in battle: HP x3 plus 2 per conquered place, +10 soul shield (18.11.2026: weaker
// again – a fallen leader now rises after the battle if any of his undead survive).
const COMMANDER_BONUS = { hpFactor: 3, hpPerConquest: 2, shield: 10 };
// Leader guard: the Lich and commanders take this much less damage (bodyguards, wards).
const LEADER_GUARD = 0.15;
// Leaders who rise again after the battle: the Lich, commanders and ancestors (not death knight stacks).
const risesAgain = u => u.type === 'lich' || u.def.rank === 'COMMANDER' || u.def.rank === 'UNIQUE';
const isLeaderUnit = u => u.side === 'player' && (u.type === 'lich' || COMMANDER_TYPES.includes(u.type));
const commanderHp = (type, won, baseHp = DATA.units[type].hp) => Math.round(baseHp * COMMANDER_BONUS.hpFactor + won * COMMANDER_BONUS.hpPerConquest);
const EXPEDITION = { commandLimit: 150, requiresBuilding: 'deadHall' };
const Expeditions = {
  list() { const c = game.campaign; return c ? (c.expeditions = c.expeditions || []) : []; },
  get(id) { return this.list().find(e => e.id === id); },
  name(e) { return e.id === 'coop' ? (Coop.role === 'guest' ? 'Lich (Gastgeber)' : `Mitspieler (${DATA.units[e.leader].name})`) : `${DATA.units[e.leader].name}-Zug`; },
  command(army) { return army.reduce((s, u) => s + Math.max(0, DATA.units[u.type].commandPoints || 0), 0); },
  // All armies as { id, label, army, node } (Lich first).
  all() {
    const c = game.campaign;
    return [{ id: 'lich', label: Coop.role === 'guest' ? 'Dein Heer' : 'Lich-Armee', army: c.army, node: Campaign.armyNode(), order: c.order || null },
      ...this.list().map(e => ({ id: e.id, label: this.name(e), army: e.army, node: NODE_BY_ID[e.nodeId], order: e.order || null, exp: e }))];
  },
  active() { const id = UI.activeArmy || 'lich'; return this.all().find(a => a.id === id) || this.all()[0]; },
  armyNodes() { return this.all().map(a => a.node); },
  slowest(army) {
    const m = army.map(a => DATA.units[a.type]).filter(u => u.name !== DATA.units.lich.name && u.rank !== 'COMMANDER' && u.rank !== 'UNIQUE' && !COMMANDER_TYPES.includes(Object.keys(DATA.units).find(k => DATA.units[k] === u))).map(u => u.move);
    return m.length ? Math.min(...m) : 3;
  },
  days(army, from, to) {
    const tpd = ECON.travelTilesPerDay * (2 + this.slowest(army)) / 5 * (1 + (Campaign.effects().travelPct || 0));
    return Math.max(1, Math.ceil(hexDistance(from.q, from.r, to.q, to.r) / tpd));
  },
  canCreate() {
    const c = game.campaign;
    const anc = c.army.some(u => DATA.units[u.type].ancestor);
    if (Base.level(EXPEDITION.requiresBuilding) < 1 && !anc) return 'Benötigt die Totenhalle (Ahnen führen auch ohne)';
    if (!c.army.some(u => COMMANDER_TYPES.includes(u.type))) return 'Kein Kommandeur in der Armee (Nekromant, Todesritter oder ein Ahne)';
    return null;
  },
  // Modal: choose a commander and the units that follow him.
  openCreate() {
    if (Coop.guestBlocked('Eine Expedition')) return;
    const c = game.campaign, block = this.canCreate();
    if (block) { UI.toast(block); return; }
    const counts = {}; for (const u of c.army) if (u.type !== 'lich') counts[u.type] = (counts[u.type] || 0) + 1;
    const leaders = COMMANDER_TYPES.filter(t => counts[t]);
    const rows = Object.entries(counts).map(([t, n]) => `<tr><td>${esc(DATA.units[t].name)}</td><td>${n}</td>
      <td><input type="number" min="0" max="${n}" value="0" data-exp="${t}" style="width:60px"></td><td class="small">${DATA.units[t].commandPoints} Kommando</td></tr>`).join('');
    UI.modal(`<h2>Expedition aufstellen</h2><p class="small">Ein Kommandeur führt einen eigenen Zug (bis ${EXPEDITION.commandLimit} Kommando). Gib dann allen Armeen Befehle und starte mit „Los“.</p>
      <p>Anführer: <select id="expLeader">${leaders.map(t => `<option value="${t}">${esc(DATA.units[t].name)}</option>`).join('')}</select></p>
      <table><tr><th>Einheit</th><th>Vorhanden</th><th>Mitgeben</th><th></th></tr>${rows}</table><p class="small" id="expInfo"></p>`,
      [{ label: 'Aufstellen', primary: true, action: () => this.create() }, { label: 'Abbrechen', action: () => {} }]);
  },
  create() {
    const c = game.campaign, leader = document.getElementById('expLeader').value;
    const take = {}; document.querySelectorAll('[data-exp]').forEach(i => { const n = Math.max(0, Math.floor(+i.value || 0)); if (n) take[i.dataset.exp] = n; });
    take[leader] = Math.max(1, take[leader] || 0);
    const army = [], rest = [];
    for (const u of c.army) { if (u.type !== 'lich' && take[u.type] > 0) { take[u.type]--; army.push(u); } else rest.push(u); }
    const cmd = this.command(army.filter((u, i) => !(u.type === leader && i === army.findIndex(x => x.type === leader))));
    if (cmd > EXPEDITION.commandLimit) { UI.toast(`Zu viel: ${cmd} von ${EXPEDITION.commandLimit} Kommando.`, 3.5, false); return; }
    c.army = rest;
    c.expCounter = (c.expCounter || 0) + 1;
    const e = { id: 'exp' + c.expCounter, leader, army, nodeId: c.nodeId, prevNodeId: c.prevNodeId, order: null };
    this.list().push(e);
    UI.activeArmy = e.id;
    SaveGame.save(); this.syncView(); UI.renderInfo(); UI.renderArmies();
    UI.toast(`${this.name(e)} aufgestellt (${army.length} Einheiten). Wähle ein Ziel und dann „Los“.`, 5);
  },
  merge(e) {
    const c = game.campaign;
    if (e.nodeId !== c.nodeId || e.coop || e.id === 'coop') return;
    c.army.push(...e.army); c.expeditions = this.list().filter(x => x !== e);
    UI.activeArmy = 'lich'; SaveGame.save(); this.syncView(); UI.renderInfo(); UI.renderArmies();
    UI.toast(`${this.name(e)} schließt sich dem Lich an.`);
  },
  setOrder(armyId, target) {
    const c = game.campaign;
    if (Coop.isGuestArmy(armyId) || (Coop.role === 'guest' && armyId === 'coop')) { UI.toast('Diese Armee führt dein Mitspieler.', 3, false); return; }
    if (Coop.role === 'guest') Coop.cmd({ op: 'order', target: target ? target.id : null });
    if (armyId === 'lich') c.order = target ? target.id : null;
    else { const e = this.get(armyId); if (e) e.order = target ? target.id : null; }
    UI.renderArmies(); UI.renderInfo(); this.syncView();
  },
  hasOrders() { return this.all().some(a => a.order); },
  // "Los": all armies with orders march at the same time, day by day. Each army may run into an
  // ambush on the way (rolled once per march); then everyone stops, the battle is fought and the
  // march goes on afterwards (c.march keeps the progress).
  async go(resume = false) {
    const c = game.campaign;
    if (game.mode !== 'world') return;
    if (Coop.cmd({ op: 'go' })) { UI.toast('Los – der Gastgeber führt die Befehle aus.', 3, false); return; }
    if (!resume && c.march) resume = true;              // an interrupted march (e.g. after loading) goes on
    if (!resume) {
      if (!this.hasOrders()) return;
      const legs = this.all().filter(a => a.order && a.order !== a.node.id).map(a => {
        const to = NODE_BY_ID[a.order], days = this.days(a.army, a.node, to);
        const plan = Campaign.rollEncounter(a.node, to, days);
        return { id: a.id, fromId: a.node.id, toId: to.id, days, done: 0, ambush: plan ? { day: Math.max(1, Math.min(days, Math.round(days * plan.at))), at: plan.at, node: plan.node } : null };
      });
      for (const a of this.all()) if (a.order) { if (a.id === 'lich') c.order = null; else a.exp.order = null; }
      if (!legs.length) { UI.renderArmies(); return; }
      c.march = { day: 0, legs };
    }
    const M = c.march; if (!M) return;
    // Drop legs whose army no longer exists (a fallen expedition).
    M.legs = M.legs.filter(l => l.id === 'lich' || this.get(l.id));
    const open = M.legs.filter(l => l.done < l.days);
    if (!open.length) return this.arrive();
    const end = Math.max(...open.map(l => l.days));
    const nextAmbush = open.filter(l => l.ambush && !l.ambush.fired && l.ambush.day >= M.day).sort((x, y) => x.ambush.day - y.ambush.day)[0];
    const T = nextAmbush ? nextAmbush.ambush.day : end, D0 = M.day, steps = T - D0;
    game.mode = 'travel'; UI.renderInfo();
    const posOf = l => {
      const off = l.id === 'lich' ? 2 : 4, a = NODE_BY_ID[l.fromId], b = NODE_BY_ID[l.toId];
      return { p0: hexToWorld(...neighbor(a.q, a.r, off)), p1: hexToWorld(...neighbor(b.q, b.r, off)), fig: l.id === 'lich' ? game.view.army : (game.view.expViews[l.id] || {}).group };
    };
    const P = open.map(l => ({ l, ...posOf(l) }));
    let counted = 0;
    TravelClock.show(end, 'd'); TravelClock.update(D0, end);
    if (steps > 0) await tween(Math.max(1, steps * DAY_SECONDS), k => {
      const day = D0 + k * steps;
      for (const p of P) {
        if (!p.fig) continue;
        const t = Math.min(1, day / p.l.days);
        p.fig.position.x = p.p0.x + (p.p1.x - p.p0.x) * t; p.fig.position.z = p.p0.z + (p.p1.z - p.p0.z) * t;
        p.fig.position.y = game.world.groundAt(p.fig.position.x, p.fig.position.z);
      }
      const d = Math.min(steps, Math.floor(k * steps + 1e-6));
      while (counted < d) { counted++; Campaign.advanceDays(1); UI.updateHeader(); TravelClock.update(D0 + counted, end); }
    }, true);
    while (counted < steps) { counted++; Campaign.advanceDays(1); }
    TravelClock.hide();
    M.day = T;
    for (const l of M.legs) {
      const was = l.done; l.done = Math.min(l.days, T);
      if (l.done >= l.days && was < l.days) {
        if (l.id === 'lich') { c.prevNodeId = c.nodeId; c.nodeId = l.toId; }
        else { const e = this.get(l.id); if (e) { e.prevNodeId = e.nodeId; e.nodeId = l.toId; } }
      }
    }
    game.mode = 'world';
    if (nextAmbush && nextAmbush.done < nextAmbush.days) {
      nextAmbush.ambush.fired = true;
      const node = nextAmbush.ambush.node, who = nextAmbush.id === 'lich' ? 'Lich-Armee' : this.name(this.get(nextAmbush.id));
      UI.toast(`Hinterhalt gegen ${who}! ${node.name}.`, 5, 'battle');
      if (nextAmbush.id === 'coop' && Coop.active()) {
        // The guest fights this one on his own computer; his army stops where it was, the others march on.
        Coop.send({ t: 'battle', node: JSON.stringify(node) });
        M.legs = M.legs.filter(l => l !== nextAmbush);
        SaveGame.save();
        return this.go(true);
      }
      UI.updateHeader(); SaveGame.save();
      if (nextAmbush.id === 'lich') { c.prevNodeId = nextAmbush.fromId; await Battle.start(node); }
      else await Battle.start(node, this.get(nextAmbush.id));
      return;                                            // the battle's "Weiter" calls go(true)
    }
    return this.arrive();
  },
  arrive() {
    const c = game.campaign, legs = c.march ? c.march.legs : [];
    c.march = null;
    Campaign.healAtPhylactery();
    for (const e of this.list()) if (e.nodeId === PHYLACTERY.id) for (const u of e.army) u.hp = DATA.units[u.type].hp;
    game.mode = 'world';
    WorldView.placeArmy(); WorldView.refresh(); this.syncView();
    UI.updateHeader(); UI.renderArmies(); UI.renderInfo(); SaveGame.save();
    const arrived = legs.filter(l => Campaign.isEnemy(NODE_BY_ID[l.toId])).map(l => `${l.id === 'lich' ? 'Lich-Armee' : (this.get(l.id) ? this.name(this.get(l.id)) : '')} vor ${NODE_BY_ID[l.toId].name}`).filter(x => !x.startsWith(' '));
    UI.toast(arrived.length ? `Angekommen: ${arrived.join(', ')}. Angreifen über die Ortsinfo.` : 'Alle Armeen sind angekommen.', 6);
  },
  // World view: banner + commander figure per expedition.
  syncView() {
    const v = game.view; if (!v || !v.worldRoot) return;
    v.expViews = v.expViews || {};
    const alive = new Set();
    for (const e of this.list()) {
      alive.add(e.id);
      let ev = v.expViews[e.id];
      if (!ev) ev = v.expViews[e.id] = this.createView(e);
      if (game.mode !== 'travel') {
        const n = NODE_BY_ID[e.nodeId], w = hexToWorld(...neighbor(n.q, n.r, 4));
        ev.group.position.set(w.x, Math.max(game.world.surfaceAt(w.x, w.z), HEX.waterLevel), w.z);
      }
      ev.group.visible = v.worldRoot.visible; ev.label.visible = v.worldRoot.visible;
      ev.el.textContent = `☠ ${this.name(e)}${e.order ? ' → ' + NODE_BY_ID[e.order].name : ''}`;
      ev.el.classList.toggle('selected', UI.activeArmy === e.id);
    }
    for (const id of Object.keys(v.expViews)) if (!alive.has(id)) { const ev = v.expViews[id]; ev.group.removeFromParent(); ev.label.element.remove(); delete v.expViews[id]; }
  },
  createView(e) {
    const v = game.view, group = new THREE.Group(), col = DATA.factions.UNDEAD.color;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 11, 5), new THREE.MeshStandardMaterial({ color: 0x2a2030 }));
    pole.position.set(-2.2, 5.5, 0);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 3.2), new THREE.MeshStandardMaterial({ color: col, emissive: 0x2a0f45 }));
    flag.position.set(-2.2, 9.6, -1.6); group.add(pole, flag);
    Figures.load(e.leader).then(tpl => {
      const body = tpl ? tpl.clone(true) : new THREE.Mesh(new THREE.OctahedronGeometry(0.5), new THREE.MeshStandardMaterial({ color: col }));
      body.scale.setScalar(7); body.position.y = 0.6; group.add(body);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.3, 0.6, 6), new THREE.MeshStandardMaterial({ color: col })); ped.position.y = 0.3; group.add(ped);
    });
    const el = document.createElement('div'); el.className = 'nodeLabel';
    el.addEventListener('click', ev => { ev.stopPropagation(); if (game.mode === 'world') { UI.activeArmy = e.id; UI.renderArmies(); UI.selectNode(e.nodeId); } });
    const label = new CSS2DObject(el); label.position.y = 13; group.add(label);
    v.worldRoot.add(group);
    return { group, label, el };
  }
};

