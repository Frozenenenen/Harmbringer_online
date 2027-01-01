// =============================================================================
// Battle
// Initiative, turns, movement, attacks, round effects, victory and defeat.
// Rules work on plain data objects; BattleView only mirrors them.
// =============================================================================
let unitIdCounter = 1;
const Battle = {
  // Safety net: if setting up a battle fails, go back to the world map instead of a half-built field.
  async start(node, exp = null, plan = null) {
    if (Coop.role === 'guest' && !(exp && exp.coopSelf)) return Coop.guestBattle(node, plan);
    this.arrivalState = Arrival.state(node, exp ? exp.army : game.campaign.army);
    UI.loading(true);      // turning arrow until the field stands
    try { await Story.beforeBattle(node, this.arrivalState); return await this.startBattle(node, exp, plan); }
    catch (e) {
      console.error(e);
      if (this.saved) { const c = game.campaign, sv = this.saved; c.army = sv.army; c.nodeId = sv.nodeId; c.prevNodeId = sv.prevNodeId; c.travel = sv.travel; this.saved = null; }
      try { this.exit(); } catch (e2) { console.error(e2); game.mode = 'world'; UI.enterWorld(); WorldView.setVisible(true); }
      UI.toast(`Der Kampf konnte nicht beginnen (${e.message}). Bitte melden.`, 8, false);
    } finally { UI.loading(false); }
  },
  async startBattle(node, exp = null, plan = null) {
    const c = game.campaign;
    if (this.starting) return;
    // An expedition fights with its own army: swap it in as the campaign army for the battle.
    this.saved = null;
    if (exp) {
      this.saved = { army: c.army, nodeId: c.nodeId, prevNodeId: c.prevNodeId, travel: c.travel };
      c.army = exp.army; c.nodeId = exp.nodeId; c.prevNodeId = exp.prevNodeId; c.travel = null;
    }
    // Load the figures of everyone taking part first (scripts, on demand).
    this.starting = true;
    await Figures.ensure([...c.army.map(a => a.type), ...Campaign.garrisonFor(node), ...Object.values(SUMMON_TYPE)]);
    this.starting = false;
    const thr0 = { ...c.threat };
    const warned = !node.encounter && this.arrivalState === 'WARNED', uproar = !node.encounter && this.arrivalState === 'UPROAR';
    const garrison = Campaign.garrisonFor(node).map(type => ({ type, hp: DATA.units[type].hp }));     // before this attack raises the threat
    if (!node.encounter) Campaign.registerAttack(node);
    const field = new Battlefield(node);
    const origin = NODE_BY_ID[c.prevNodeId] && c.prevNodeId !== node.id ? NODE_BY_ID[c.prevNodeId] : PHYLACTERY;
    const cpos = hexToWorld(node.q, node.r), opos = hexToWorld(origin.q, origin.r);
    let dx = opos.x - cpos.x, dz = opos.z - cpos.z;
    if (Math.hypot(dx, dz) < 1e-3) { dx = 0; dz = 1; }
    const len = Math.hypot(dx, dz), dir = plan && plan.dir !== undefined && plan.dir !== null ? dirVec(plan.dir) : { x: dx / len, z: dz / len };
    const b = game.battle = {
      node, field, dir, units: [], log: [], round: 1, lastTick: null, current: null,
      state: 'fight', busy: false, retreatPending: false, kills: [], reach: null, targets: [],
      selected: null, hover: null, over: false, corpses: new Map(), abilityMode: null,
      time: Weather.startTime(node), wind: Battle.windAt(node), arrival: node.encounter ? 'STANDARD' : warned ? 'WARNED' : uproar ? 'UPROAR' : 'SURPRISE',
      expedition: exp, leader: exp ? exp.leader : 'lich', fx: Campaign.effects(), bodies: new Set(), fog: new Map(), shouts: 0,
      threatAdded: Object.fromEntries(Object.keys(c.threat).map(f => [f, (c.threat[f] || 0) - (thr0[f] || 0)]))
    };
    // Player army.
    for (const g of groupByType(c.army)) b.units.push(this.makeStack(g.type, 'player', 'UNDEAD', g.hps));
    this.applyAuras(b);
    this.applyArmyEffects(b);
    this.applyLichBonus(b); this.applyCommanderBonus(b);
    const Dn = Doctrine.of(node.faction);      // swarms fight as one big heap
    for (const g of splitStacks(groupByType(garrison), t => Doctrine.mods(Dn, t).traits.includes('SWARM'))) b.units.push(this.makeStack(g.type, 'enemy', node.faction, g.hps));
    Doctrine.apply(b);
    // Ley-Bund: a pantheon leader is shielded by every living member of its pantheon.
    const pidB = Pantheons.memberOf(node);
    if (pidB && DATA.pantheons[pidB].seat === node.id) {
      for (const u of b.units) if (u.side === 'enemy') u.shield += LEY.homeShield * stackCount(u);
      this.log(`Heimvorteil: Am Sitz des ${DATA.pantheons[pidB].name}s schützt der Ley-Knoten die Verteidiger (+${LEY.homeShield} Seelenschild je Kreatur).`, 'hit');
    }
    if (pidB) for (const u of b.units) if (u.side === 'enemy' && (u.def.abilities || []).includes('HeathQueenLeyBond')) {
      const add = Math.min(20, (Pantheons.living(pidB).length - 1) * DATA.abilities.HeathQueenLeyBond.value);
      if (add > 0) { u.shield += add; this.log(`Ley-Bund: ${u.def.name} +${add} Seelenschild (${Pantheons.living(pidB).length - 1} Mitglieder leben).`, 'hit'); }
    }
    Song.start(b);
    this.deploy(b);

    // View: lock the tile window on the node, dim everything outside the field.
    const tr = game.view.tiles;
    tr.floorOverride = (q, r) => { const t = field.get(q, r); return t ? FLOOR_INDEX[t.building !== null && t.skin ? t.skin : t.floor] : -1; };
    tr.heightOverride = (q, r) => { const t = field.get(q, r); return t ? t.y : null; };
    tr.dimOutside = (q, r) => !field.contains(q, r);
    tr.locked = true;
    tr.center = [node.q, node.r];
    tr.rebuild();
    WorldView.setVisible(false);
    BattleView.init(field); Torches.setup(field);
    b.units.forEach(u => BattleView.createUnit(u)); UnitBook.meet(b.units);
    const cam = game.view.cam;
    cam.before = { distance: cam.distance, yaw: cam.yaw, pitch: cam.pitch };      // restored after the battle
    cam.setFieldBounds(field.q0, field.r0, field.size);
    const pl = b.units.filter(u => u.side === 'player');
    const mq = Math.round((node.q + pl.reduce((s, u) => s + u.q, 0) / pl.length) / 2);
    const mr = Math.round((node.r + pl.reduce((s, u) => s + u.r, 0) / pl.length) / 2);
    cam.lookAtTile(mq, mr);
    cam.yaw = Math.atan2(dir.x, dir.z);
    cam.distance = Math.min(CAM.maxZoomBattle || 160, cam.wish('battle') || 25 + Math.min(field.size, node.size + 10) * 1.4);
    game.mode = 'battle';
    UI.enterBattle();
    this.log(`${node.encounter ? node.name + '!' : 'Angriff auf ' + node.name + '!'} (${b.units.filter(u => u.side === 'enemy').reduce((n, u) => n + stackCount(u), 0)} Verteidiger in ${b.units.filter(u => u.side === 'enemy').length} Gruppen)`, 'hit');

    // Stealth phase (PROMPT 9).
    const base = vectorToDirection(dir.x, dir.z), rng = makeRng(field.seed + 17);
    if (b.arrival !== 'SURPRISE') for (const u of b.units) if (u.side === 'enemy') u.facing = (base + Math.floor(rng() * 3) - 1 + 6) % 6;
    for (const u of b.units) if (u.side === 'enemy' && u.view) { Alarm.turn(u, u.facing); BattleView.updateHp(u); }
    Weather.apply(b);
    for (const u of b.units) if (u.side === 'enemy' && BOSS_LINES[u.type]) { Narrator.speak(u.type, BOSS_LINES[u.type], 'boss_' + u.type, u.faction); break; }
    if (Song.heir(node) && b.units.some(u => u.type === 'erbin')) Narrator.speak('erbin', Song.heir(node).line, 'heir_' + node.id, node.faction);
    const T = TIMES[b.time], windTxt = b.fx.attackPlan ? ` · Wind aus ${DIR_NAMES[(b.wind + 3) % 6]}` : '';
    this.log(`${T.name}${T.foggy ? ', Nebel' : ''}${windTxt}. ${b.time === 0 ? 'Die Toten sind in ihrem Element.' : b.time === 2 ? 'Das Tageslicht stärkt die Lebenden.' : ''}`);
    const alarm = warned;
    const enemies = b.units.filter(u => u.side === 'enemy');
    if (node.encounter) {
      // Ambush on the road (or an intercepted war party): everyone is awake.
      b.arrival = node.raidId ? 'STANDARD' : 'AMBUSH'; b.state = 'fight';
      for (const u of enemies) { u.alert = 'alarmed'; u.aw = 100; u.shouted = true; }
      if (!node.raidId) {
        for (const u of b.units) if (u.side === 'enemy') u.nextTick -= roundFrac(4); else Abilities.addStatus(u, 'SLOWED', 1, 0, true);
        UI.toast('Hinterhalt! Der Feind ist zuerst am Zug, eure Reihen sind ungeordnet.', 5);
        this.log('Hinterhalt: Gegner handeln zuerst, eure Einheiten sind im ersten Zug verlangsamt.', 'hit');
      }
    } else if (alarm) {
      b.arrival = 'WARNED'; b.state = 'fight';
      for (const u of enemies) { u.alert = 'alarmed'; u.aw = 100; u.shouted = true; u.nextTick -= roundFrac(2); Abilities.addStatus(u, 'SHIELDED', 1, 2 * stackCount(u), true); }
      UI.toast('Vorwarnung! Die Verteidiger sind gewarnt und stehen in Stellung.', 5);
      this.log('Vorwarnung: Gegner in Stellung, etwas geschützt und früher am Zug.', 'hit');
    } else if (uproar) {
      // Heard or smelled from afar: everyone is up, but there was no time to prepare (no shield, no head start).
      b.state = 'fight';
      for (const u of enemies) { u.alert = 'alarmed'; u.aw = 100; u.shouted = true; }
      const o = Arrival.army(c.army), why = o.noise * ARRIVAL.perNoise >= o.scent * ARRIVAL.perScent ? 'gehört' : 'gerochen';
      if (Sfx.bell) Sfx.bell();
      UI.toast(`In Aufruhr! Sie haben euch schon von Weitem ${why}.`, 5);
      this.log(`In Aufruhr: Die Verteidiger haben die Armee schon von Weitem ${why}. Alle sind wach, kein Anschleichen. Leisere und kleinere Heere kommen öfter unbemerkt an, am besten nachts.`, 'hit');
    } else {
      // Normal arrival: nobody knows yet. Roles and sleep were set in deploy (Alarm.assign).
      b.state = 'stealth';
      for (const u of b.units) if (u.side === 'player') Alarm.check(u);
      const n = k => enemies.filter(k).length;
      const asleep = n(u => u.asleep), posts = n(u => u.role === 'post' && !u.asleep), pat = n(u => u.role === 'patrol'), seen = n(u => u.alert !== 'unaware');
      UI.toast(seen ? `${seen} ${seen === 1 ? 'Gruppe hat' : 'Gruppen haben'} etwas bemerkt.` : `Unbemerkt. ${asleep ? asleep + ' schlafen, ' : ''}${posts} ${posts === 1 ? 'Posten wacht' : 'Posten wachen'}${pat ? `, ${pat} ${pat === 1 ? 'Streife geht' : 'Streifen gehen'} um` : ''}.`, 5);
      this.log(`Schleichen: ${asleep} schlafen (z), ${posts} Posten (•), ${pat} Streife (↻), ${enemies.length - asleep - posts - pat} ruhen wach. Halbe Bewegung = leise (grüne Felder). Kegel: gelb = misstrauisch, orange = Alarm. Posten und Streifen rufen sofort, alle anderen erst in ihrem nächsten Zug.`, 'good');
    }
    this.refreshCones();
    if (!exp) SaveGame.save();
    UI.roundBanner(1, `${node.name} · ${TIMES[b.time].name}`);
    Narrator.hint('Kampf: Die Einheit mit dem goldenen Ring ist am Zug. Blaue Felder = Bewegung, rote = angreifbare Gegner, über einem Gegner siehst du den erwarteten Schaden. Fähigkeiten unten rechts (Tasten 1–4), Leertaste beendet den Zug.', 'battle');
    if (b.arrival === 'SURPRISE') Narrator.hint('Anschleichen: Wachen sehen nur in ihren Kegel (gelb = misstrauisch, orange = Alarm). Wer höchstens die halbe Bewegung geht (grüne Felder), ist leise. Der Wind trägt den Geruch der Toten. Hohes Gras, Heide und Moor verbergen. Schlafende (z) sehen nichts.', 'stealth2');
    if (b.field.cityWall) this.log('Die Stadt ist ummauert: Schützen stehen auf dem Wehrgang und in den Türmen. Tore lassen sich rammen (jede Einheit, langsam), die Mauer brechen nur Belagerungswaffen und Riesen (Balliste, Fleischriese, Knochendrache, Hünenkönig). Flieger fliegen hinüber, Geister gehen hindurch.', 'hit');
    else if (b.field.edgeInfo && [...b.field.edgeInfo.values()].some(x => x.kind === 'palisade')) this.log('Eine Palisade umgibt den Ort: Lücken lassen sich nutzen, das Holz lässt sich einschlagen.', 'hit');
    // Some places need special troops (flyers, ghosts, swimmers). Say so at once – withdrawal costs nothing yet.
    const cut = this.unreachableEnemies();
    if (cut.length) {
      const all = cut.length === b.units.filter(u => u.side === 'enemy' && u.alive).length;
      const msg = `${all ? 'Kein Gegner ist' : `${cut.length} ${cut.length === 1 ? 'Gegnergruppe ist' : 'Gegnergruppen sind'}`} für eure Einheiten erreichbar (${[...new Set(cut.map(u => u.def.name))].join(', ')}). Hier braucht es Flieger, Geister oder Fernkämpfer. „Abziehen“ ist ohne Verluste möglich, solange nicht gekämpft wurde.`;
      this.log(msg, 'hit');
      this.offerWithdraw(all ? 'Unerreichbar' : 'Nicht alle Gegner erreichbar', msg);
    } else if (b.field.cityWall && !b.units.some(u => u.side === 'player' && (isSiege(u) || u.def.flying || u.def.spectral))) {
      this.offerWithdraw('Ummauerte Stadt', 'Euch fehlen Belagerungswaffen und Riesen (Balliste, Fleischriese, Knochendrache, Hünenkönig), Flieger und Geister. Die Mauer bleibt zu, nur die Tore lassen sich langsam rammen – unter Beschuss vom Wehrgang.');
    }
    this.nextTurn();
  },
  // Wind direction (where it blows to) at a place on the current day.
  windAt(node) { return Math.floor(hash2(node.q, node.r, game.campaign.dayCount * 7 + 3) * 6); },
};
