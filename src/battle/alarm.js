const BELL_BUILDINGS = ['church', 'chapel', 'tower'];
const ROLE_NAMES = { post: 'Posten', patrol: 'Streife', rest: 'ruht' };
const Alarm = {
  enemies(state) { return Battle.alive('enemy').filter(e => !state || e.alert === state); },
  sense(e) { return SENSE_TYPES.has(e.type) ? 2 : 1; },
  awake(e) { return e.alert === 'alarmed'; },
  set(e, state, why) {
    const b = game.battle; if (!e.alive || e.alert === 'alarmed' || e.alert === state) return;
    const was = e.alert; e.alert = state; e.asleep = false;
    // A guard who did not take turns so far needs a moment to get going.
    if (was === 'unaware' && e.role !== 'patrol' && !e.away) e.nextTick = Math.max(e.nextTick, (b.lastTick || 0) + Math.round(turnTicks(e.def) * 0.5));
    if (state === 'alarmed') { e.aw = STEALTH.alarmed; e.shouted = false; BattleView.floatText(e, '!'); }
    else { e.aw = Math.max(e.aw || 0, STEALTH.suspicious); BattleView.floatText(e, '?'); }
    BattleView.updateHp(e);
    if (why) Battle.log(why, 'hit');
    if (state === 'alarmed' && !b.firstAlarm) { b.firstAlarm = true; UI.toast('Entdeckt! Wer Alarm schlägt, weckt die anderen – bringt ihn vorher zum Schweigen.', 5); }
    if (b.state === 'stealth' && !this.enemies().some(o => o.alert !== 'alarmed')) b.state = 'fight';
  },
  // Raise awareness by a stimulus at `at` (the guard will look and walk there).
  raise(e, gain, sense, who, at, exact) {
    const b = game.battle, G = DIFF().watch; if (!e.alive || e.alert === 'alarmed' || !(gain > 0)) return;
    if (!exact) gain *= G.gain;                                   // the difficulty makes guards duller or sharper
    e.aw = Math.min(STEALTH.alarmed, (e.aw || 0) + gain); e.stim = b.round;
    if (at) e.lookAt = { q: at.q, r: at.r };
    // Who shouts the moment he is sure (the others need their next turn): nobody (easy), guards on
    // watch – post and patrol (normal) – or everyone who is awake (hard).
    const onWatch = !e.asleep && (G.shoutNow === 'all' || (G.shoutNow === 'watch' && (e.role === 'post' || e.role === 'patrol')));
    if (e.aw >= STEALTH.alarmed) { this.set(e, 'alarmed', `${e.def.name} ${who ? 'entdeckt ' + who : 'ist alarmiert'} (${sense})!`); if (onWatch && e.alive && !e.shouted) this.shout(e); }
    else if (e.aw >= STEALTH.suspicious && e.alert === 'unaware') this.set(e, 'suspicious', `${e.def.name} wird misstrauisch (${sense}).`);
    else BattleView.updateHp(e);
  },
  // After an undead unit walked `path` (default: it stands where it is).
  check(u, path) {
    const b = game.battle, f = b.field;
    if (!u.alive) return;
    path = path && path.length ? path : [f.get(u.q, u.r)];
    const dest = path[path.length - 1];
    for (const e of this.enemies()) {
      if (e.alert === 'alarmed') continue;
      const x = Stealth.exposure(e, u, path);
      if (x.gain) this.raise(e, x.gain, x.sense, u.def.name, dest);
    }
    Battle.refreshCones();
  },
  // The guard looks around (after his own move, and once per round): undead in sight, bodies.
  look(e, lingering) {
    const b = game.battle, f = b.field;
    if (!e.alive || e.alert === 'alarmed' || e.asleep) return;
    for (const u of Battle.alive('player')) {
      const t = f.get(u.q, u.r), r = Stealth.sightRange(e, u, t);
      if (!Stealth.sees(f, e, u.q, u.r, r)) continue;
      const near = hexDistance(e.q, e.r, u.q, u.r) <= Math.ceil(r / 2);
      this.raise(e, lingering && !near ? STEALTH.linger : near ? STEALTH.sightNear : STEALTH.sightFar, 'Sicht', u.def.name, t);
      if (e.alert === 'alarmed') return;
    }
    for (const i of b.bodies || []) {
      if (!(b.corpses.get(i) > 0) || (e.found && e.found.has(i))) continue;
      const t = f.tiles[i];
      if (!t || (hexDistance(e.q, e.r, t.q, t.r) > 1 && !Stealth.sees(f, e, t.q, t.r))) continue;
      (e.found = e.found || new Set()).add(i);
      this.raise(e, DIFF().watch.corpse, 'Tote gefunden', null, t, true);
      if (e.alert === 'alarmed') return;
    }
  },
  // Fighting is loud: guards within earshot of a fight prick up their ears.
  noise(at) {
    for (const e of this.enemies()) {
      if (e.alert === 'alarmed') continue;
      if (hexDistance(e.q, e.r, at.q, at.r) <= Math.max(STEALTH.fightRadius, e.def.hear * this.sense(e)) * (e.asleep ? STEALTH.sleepSense : 1)) this.raise(e, STEALTH.fight, 'Kampflärm', null, at);
    }
    Battle.refreshCones();
  },
  // A lure (whisper, light): awake guards within `radius` go and look, but never raise the alarm for it.
  lure(at, radius, why) {
    let n = 0;
    for (const e of this.enemies()) {
      if (e.alert === 'alarmed' || e.asleep || hexDistance(e.q, e.r, at.q, at.r) > radius) continue;
      const gain = Math.min(STEALTH.lure, STEALTH.alarmed - 10 - (e.aw || 0));
      e.lookAt = { q: at.q, r: at.r }; n++;
      if (gain > 0) this.raise(e, gain, why, null, at, true); else e.stim = game.battle.round;
    }
    Battle.refreshCones();
    return n;
  },
  // Loud crash (gate, wall, spell): everyone within `radius` is alarmed at once.
  crash(at, radius, why) {
    for (const e of this.enemies()) if (e.alert !== 'alarmed' && hexDistance(e.q, e.r, at.q, at.r) <= radius) this.raise(e, STEALTH.alarmed, why || 'Lärm', null, at, true);
    Battle.refreshCones();
  },
  // Tiles from which the bell of a church, chapel or watch tower can be rung.
  bellSpots(f) {
    if (f.bellSpots) return f.bellSpots;
    const out = new Set();
    for (const t of f.tiles) {
      if (!t || t.building === null || !f.buildings[t.building] || !BELL_BUILDINGS.includes(f.buildings[t.building].key)) continue;
      if (f.walkable(t) && !f.isWater(t)) out.add(t);
      for (let d = 0; d < 6; d++) { const n = f.neighborTile(t, d); if (n && n.building === null && f.walkable(n) && !f.isWater(n)) out.add(n); }
    }
    return f.bellSpots = [...out];
  },
  // An alarmed defender's first turn: shout. The first shouter near a bell runs for it.
  shout(e) {
    const b = game.battle; if (e.shouted) return; e.shouted = true; b.shouts = (b.shouts || 0) + 1;
    const r = Math.max(STEALTH.shoutMin, e.def.hear * 2 * this.sense(e)); let woke = 0;
    for (const o of this.enemies()) if (o !== e && o.alert !== 'alarmed' && hexDistance(o.q, o.r, e.q, e.r) <= r) { o.lookAt = { q: e.q, r: e.r }; this.set(o, 'alarmed'); woke++; }
    Battle.log(`${e.def.name} schlägt Alarm${woke ? ` – ${woke} ${woke === 1 ? 'Gruppe wacht' : 'Gruppen wachen'} auf` : ' – niemand hört es'}.`, 'hit');
    Sfx.horn();
    if (DIFF().watch.bell && !b.bell && !b.bellRunner && e.def.rank !== 'MACHINE' && this.enemies().some(o => o.alert !== 'alarmed')) {
      const spot = this.bellSpots(b.field).filter(t => hexDistance(t.q, t.r, e.q, e.r) <= STEALTH.bellReach).sort((x, y) => hexDistance(x.q, x.r, e.q, e.r) - hexDistance(y.q, y.r, e.q, e.r))[0];
      if (spot) {
        b.bellRunner = e; e.bellAt = spot; BattleView.updateHp(e);
        const f = b.field, B = [spot, ...[0, 1, 2, 3, 4, 5].map(d => f.neighborTile(spot, d))].map(t => t && t.building !== null && f.buildings[t.building]).find(x => x && BELL_BUILDINGS.includes(x.key));
        Battle.log(`${e.def.name} rennt zur Glocke (${B ? B.name : 'Glockenturm'})! Haltet ihn auf.`, 'hit');
        UI.toast(`${e.def.name} rennt zur Glocke!`, 4, false);
      }
    }
    Battle.refreshCones();
  },
  // The bell runner's turn. Returns true if the turn is used up.
  async runToBell(e) {
    const b = game.battle, f = b.field, spot = e.bellAt;
    if (!spot || b.bell) return false;
    if (hexDistance(e.q, e.r, spot.q, spot.r) > 0 && !(await this.walk(e, spot, moveOf(e) * (Affliction.on('bells') ? 2 : 1)))) { b.bellRunner = null; e.bellAt = null; BattleView.updateHp(e); return false; }
    if (game.battle !== b || !e.alive) return true;
    if (hexDistance(e.q, e.r, spot.q, spot.r) === 0) {
      b.bell = true; b.bellRunner = null; e.bellAt = null;
      for (const o of this.enemies()) { o.shouted = true; if (o.alert !== 'alarmed') this.set(o, 'alarmed'); }
      BattleView.updateHp(e);
      Battle.log('Die Glocke läutet – das ganze Feld ist wach, und das Umland hört es!', 'hit'); UI.toast('Die Glocke läutet!', 4, false);
      Sfx.bell(); setTimeout(() => Sfx.bell(), 1100); setTimeout(() => Sfx.bell(), 2200);
      Battle.refreshCones();
    }
    return true;
  },
  // Walk towards `to` (at most `limit` movement). Sets the facing; false if no step closer was possible.
  async walk(e, to, limit) {
    const b = game.battle, f = b.field, here = f.get(e.q, e.r);
    const reach = Pathfinding.reachable(f, e, Math.max(1, Math.min(limit, moveOf(e))));
    const d = t => hexDistance(t.q, t.r, to.q, to.r);
    const dest = reach.tiles.filter(t => !t.unit || t.unit === e).sort((x, y) => d(x) - d(y) || reach.cost.get(f.index(x)) - reach.cost.get(f.index(y)))[0];
    if (!dest || dest === here || d(dest) >= d(here)) return false;
    const path = Pathfinding.path(f, reach, dest);
    if (!path || path.length < 2) return false;
    await Battle.moveAlong(e, path);
    const a = hexToWorld(path[path.length - 2].q, path[path.length - 2].r), c = hexToWorld(dest.q, dest.r);
    e.facing = vectorToDirection(c.x - a.x, c.z - a.z);
    return true;
  },
  turn(e, dir) { e.facing = (dir + 6) % 6; const p = hexToWorld(e.q, e.r), v = dirVec(e.facing); BattleView.face(e, p.x + v.x, p.z + v.z); },
  faceTo(e, at) { const p = hexToWorld(e.q, e.r), a = hexToWorld(at.q, at.r); if (Math.hypot(a.x - p.x, a.z - p.z) > 1e-3) this.turn(e, vectorToDirection(a.x - p.x, a.z - p.z)); },
  // Suspicious defenders walk to what they noticed and look around there.
  async investigate(e) {
    const b = game.battle;
    const at = e.lookAt || e.home || { q: e.q, r: e.r };
    if (hexDistance(e.q, e.r, at.q, at.r) > 1) { if (await this.walk(e, at, 3)) e.away = true; this.faceTo(e, at); }
    else this.turn(e, e.facing + 1);                 // arrived: look around
    if (game.battle !== b) return;
    this.look(e);
    Battle.refreshCones();
  },
  // Calmed down away from his post: walk back.
  async goHome(e) {
    const b = game.battle, h = e.home;
    if (!h || hexDistance(e.q, e.r, h.q, h.r) === 0 || !(await this.walk(e, h, moveOf(e)))) {
      e.away = false;
      if (e.homeFacing !== undefined) this.turn(e, e.homeFacing);
      if (e.role === 'rest' && this.sleepTime(b) && this.sleeper(e)) e.asleep = true;
      BattleView.updateHp(e);
    }
    if (game.battle !== b) return;
    this.look(e);
    Battle.refreshCones();
  },
  // A patrol walks its ring, two tiles per turn.
  async patrol(e) {
    const b = game.battle, R = e.route;
    if (!R || !R.length) return;
    let wp = R[e.routeAt % R.length];
    if (hexDistance(e.q, e.r, wp.q, wp.r) <= 1) { e.routeAt = (e.routeAt + 1) % R.length; wp = R[e.routeAt]; }
    if (!(await this.walk(e, wp, 2))) { e.routeAt = (e.routeAt + 1) % R.length; this.faceTo(e, R[e.routeAt]); }
    if (game.battle !== b) return;
    this.look(e);
    Battle.refreshCones();
  },
  // People sleep through the night and the foggy early morning.
  sleepTime(b) { return ['NIGHT', 'MORNING'].includes(TIMES[b.time].key); },
  sleeper(e) { return !e.wakeful && !SENSE_TYPES.has(e.type) && e.def.rank !== 'UNIQUE' && e.def.rank !== 'MACHINE'; },
  // Roles at the start of a surprise arrival: posts on the rim looking outward, a patrol or two,
  // everyone else rests (asleep at night). Called from deploy, before the undead are placed.
  assign(b) {
    const f = b.field, night = this.sleepTime(b), day = TIMES[b.time].key === 'DAY';
    const rng = makeRng(f.seed + 17 + game.campaign.dayCount * 31);
    const es = b.units.filter(u => u.side === 'enemy');
    const cd = t => hexDistance(t.q, t.r, f.cq, f.cr);
    const onWall = e => { const t = f.get(e.q, e.r); return !!(t && (t.walkway || t.tower || (t.building !== null && f.buildings[t.building] && ['tower', 'walltower'].includes(f.buildings[t.building].key)))); };
    const free = es.filter(e => e.def.rank !== 'UNIQUE' && e.def.rank !== 'MACHINE' && !onWall(e) && e.def.move >= 2);
    const W0 = (DIFF().doctrine >= 1 && b.doctrine && b.doctrine.watch) || {}, G = DIFF().watch;          // the faction's way of keeping watch, sharpened or dulled by the difficulty
    const W = { patrols: (W0.patrols || 0) + (G.patrols || 0), posts: (W0.posts || 0) + (G.posts || 0), awake: W0.awake || 0 };
    const nPatrol = Math.min(free.length ? free.length - 1 : 0, Math.max(0, (night ? (es.length >= 3 ? 1 : 0) : Math.min(2, Math.floor(es.length / 3))) + (es.length >= 2 ? W.patrols : 0)));
    const nPost = Math.max(0, Math.min(free.length - nPatrol, Math.max(1, Math.round(es.length * ((night ? 0.3 : day ? 0.5 : 0.4) + W.posts)))));
    const ring = Math.max(2, Math.min(f.cityWall ? 6 : 99, Math.max(...es.map(e => cd(e))) + 1));
    const order = free.slice().sort((x, y) => hash2(x.q, x.r, f.seed + 5) - hash2(y.q, y.r, f.seed + 5));
    const off = Math.floor(rng() * 6);
    const outward = e => { const c = hexToWorld(f.cq, f.cr), p = hexToWorld(e.q, e.r); return Math.hypot(p.x - c.x, p.z - c.z) < 1e-3 ? Math.floor(rng() * 6) : vectorToDirection(p.x - c.x, p.z - c.z); };
    const land = t => t && !t.unit && t.building === null && f.walkable(t) && !f.isWater(t);
    // Spot on the ring in direction d (walk out from the center, then the nearest free land tile).
    const ringSpot = (d, rad) => {
      let q = f.cq, r = f.cr;
      for (let i = 0; i < rad; i++) [q, r] = neighbor(q, r, [0, 1, 2, 3, 4, 5].find(k => { const [a, c] = neighbor(q, r, k), p0 = hexToWorld(q, r), p1 = hexToWorld(a, c); return vectorToDirection(p1.x - p0.x, p1.z - p0.z) === d; }) ?? 0);
      return f.tilesWithin(q, r, 2).filter(land).sort((x, y) => hexDistance(x.q, x.r, q, r) - hexDistance(y.q, y.r, q, r))[0] || null;
    };
    const move = (e, t) => { if (!t) return; f.get(e.q, e.r).unit = null; e.q = t.q; e.r = t.r; t.unit = e; };
    for (const e of es) { e.aw = 0; e.alert = 'unaware'; e.shouted = false; e.role = onWall(e) ? 'post' : 'rest'; e.away = false; e.stim = 0; e.wakeful = !!(W.awake && hash2(e.q, e.r, f.seed + 9) < W.awake); }
    order.slice(0, nPost).forEach((e, i) => { e.role = 'post'; move(e, ringSpot((off + Math.round(i * 6 / nPost)) % 6, ring)); });
    order.slice(nPost, nPost + nPatrol).forEach((e, i) => {
      e.role = 'patrol';
      e.route = [0, 1, 2, 3, 4, 5].map(d => ringSpot((d + off) % 6, ring + 1)).filter(Boolean).map(t => ({ q: t.q, r: t.r }));
      if (i % 2) e.route.reverse();
      if (e.route.length < 3) { e.role = 'rest'; e.route = null; return; }
      const k = Math.floor(rng() * e.route.length), t0 = f.get(e.route[k].q, e.route[k].r);
      if (land(t0)) move(e, t0);
      e.routeAt = (k + 1) % e.route.length;
    });
    for (const e of es) {
      e.facing = e.role === 'post' ? outward(e) : e.role === 'patrol' && e.route ? (() => { const p = hexToWorld(e.q, e.r), w = hexToWorld(e.route[e.routeAt].q, e.route[e.routeAt].r); return vectorToDirection(w.x - p.x, w.z - p.z); })() : Math.floor(rng() * 6);
      e.home = { q: e.q, r: e.r }; e.homeFacing = e.facing;
      e.asleep = night && e.role === 'rest' && this.sleeper(e);
    }
  },
  // Dusk and dawn: sleepers wake, resting guards lie down.
  timeChanged() {
    const b = game.battle, night = this.sleepTime(b);
    let n = 0;
    for (const e of this.enemies('unaware')) {
      if (e.role !== 'rest' || e.away || !this.sleeper(e) || e.asleep === night) continue;
      e.asleep = night; n++; BattleView.updateHp(e);
    }
    if (n) Battle.log(night ? `Es wird still: ${n} ${n === 1 ? 'Gruppe legt' : 'Gruppen legen'} sich schlafen.` : `Es wird Tag: ${n} ${n === 1 ? 'Gruppe wacht' : 'Gruppen wachen'} auf.`, night ? 'good' : 'hit');
  },
  // Once per round: smell, a look around (undead still in sight, bodies), then calm down.
  roundEnd() {
    const b = game.battle;
    if (b.arrival !== 'SURPRISE') return;
    const pl = Battle.alive('player');
    for (const e of this.enemies()) {
      if (e.alert === 'alarmed') continue;
      const before = e.aw || 0, recent = (e.stim || 0) >= b.round - 1;
      const s = pl.find(u => hexDistance(e.q, e.r, u.q, u.r) <= Stealth.smellRange(e, u));
      if (s) this.raise(e, STEALTH.smell, 'Geruch', s.def.name, b.field.get(s.q, s.r));
      this.look(e, true);
      if (e.alert === 'alarmed') continue;
      if ((e.aw || 0) > before) { e.stim = b.round - 1; continue; }      // counts for the round that just ended
      if (recent || !(e.aw > 0)) continue;
      e.aw = Math.max(0, e.aw - DIFF().watch.decay);
      if (e.alert === 'suspicious' && e.aw < STEALTH.suspicious) {
        e.alert = 'unaware'; e.lookAt = null;
        e.away = !!e.home && hexDistance(e.q, e.r, e.home.q, e.home.r) > 0;
        Battle.log(`${e.def.name} beruhigt sich wieder.`, 'good');
      }
      BattleView.updateHp(e);
    }
    Battle.refreshCones();
  }
};

