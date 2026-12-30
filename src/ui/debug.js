// =============================================================================
// Debug overlay (F3)
// =============================================================================
const Debug = {
  // Place under the mouse: pillar hit first, otherwise the nearest place within 3 tiles of the ground point.
  nodeUnderMouse(p) {
    const pillars = Object.values(game.view.nodeViews).filter(v => v.known !== false).map(v => v.pillar);
    const hit = game.view.raycaster.intersectObjects(pillars, false)[0];
    if (hit) return hit.object.userData.nodeId;
    if (!p) return null;
    let best = null, bd = 4;
    for (const n of DATA.nodes) { const d = hexDistance(n.q, n.r, p.q, p.r); if (d < bd) { bd = d; best = n.id; } }
    return best;
  },
  nodeLine() {
    const id = game.battle ? game.battle.node.id : game.hoverNodeId, n = id && NODE_BY_ID[id];
    if (!n) return '–';
    const g = Object.entries(n.garrison || {}).map(([t, c]) => `${c}× ${DATA.units[t].name}`).join(', ');
    return `${n.name} [${n.id}]\n           ${NODE_TYPE_NAMES[n.type] || n.type} · ${DATA.factions[Campaign.owner(n)]?.name || Campaign.owner(n)} · (${n.q}, ${n.r})` +
      `${Campaign.isRevealed(n) ? '' : ' · unentdeckt'}${g ? `\n           ${g}` : ''}`;
  },
  // Cheats for testing (F3): change the command limit directly.
  tools(on) {
    const el = $('debugTools'); el.classList.toggle('hidden', !on); if (!on || !game.campaign) return;
    if (game.battle) return this.battleTools(el);
    const c = game.campaign, extra = c.debugCommand || 0;
    el.innerHTML = `<b>Debug</b> Kommandolimit ${Campaign.commandLimit()} (Zusatz <input type="number" id="dbgCmd" value="${extra}">)
      <button data-dc="-50">−50</button><button data-dc="50">+50</button><button data-dc="500">+500</button><button data-dc="set">Setzen</button><button data-dc="0">Zurück</button>
      <div style="flex-basis:100%"></div><b>Ressourcen</b>
      ${[['corpses', 100], ['bones', 1000], ['souls', 20], ['knowledge', 5]].map(([k, v]) => `<button data-dres="${k}" data-v="${v}" title="+${v} ${RESOURCE_NAMES[k]}">${resIcon(k)}+${v}</button>`).join('')}
      <button data-dres="all" title="Von allem viel">Alles ×10</button>
      <div style="flex-basis:100%"></div><button id="dbgRecruit" title="Rekrutieren wie im Hügelgrab, egal wo die Armee steht">Rekrutieren aus der Ferne</button>
      <button id="dbgInstant" class="${c.debugInstant ? 'primary' : ''}" title="Schließt den laufenden Bau und die laufende Forschung ab; solange an, ist alles Neue sofort fertig">Bau und Forschung sofort: ${c.debugInstant ? 'an' : 'aus'}</button>
      <button id="dbgFog" class="${c.debugNoFog ? 'primary' : ''}" title="Nebel des Krieges auf der Weltkarte an- oder ausschalten">Nebel des Krieges ${c.debugNoFog ? 'aus' : 'an'}</button>
      <div style="flex-basis:100%"></div><b>Epoche</b> <button id="dbgEra" title="Testfeldzug in 1371, 1471, 1571 oder 1671 beginnen, auf Wunsch mit Forschung, Heer und eroberten Orten">Zeitsprung …</button>
      <button id="dbgEnd" title="Den Sieg am Brocken auslösen: Ende, hundert Jahre Schlaf, nächste Epoche mit dem Erbe dieses Feldzugs">Feldzug beenden</button>
      ${DebugEra.backup() ? '<button id="dbgBack" title="Den Feldzug vor dem Zeitsprung weiterspielen">Zurück zum gesicherten Feldzug</button>' : ''}`;
    el.querySelectorAll('[data-dres]').forEach(b => b.onclick = () => {
      const r = c.resources;
      if (b.dataset.dres === 'all') { r.corpses += 1000; r.bones += 10000; r.souls += 200; r.knowledge += 50; Knowledge.discover(); }
      else { r[b.dataset.dres] = (r[b.dataset.dres] || 0) + +b.dataset.v; if (b.dataset.dres === 'knowledge') Knowledge.discover(); }
      SaveGame.save(); UI.updateHeader(); UI.renderInfo(); this.tools(true);
    });
    $('dbgRecruit').onclick = () => { if (game.mode !== 'world') return; Recruitment.remote = true; UI.openRecruit(); };
    $('dbgEra').onclick = () => DebugEra.open(); $('dbgEnd').onclick = () => DebugEra.finish(); if ($('dbgBack')) $('dbgBack').onclick = () => DebugEra.restore();
    $('dbgInstant').onclick = () => {
      c.debugInstant = !c.debugInstant;
      if (c.debugInstant) { if (c.construction) { c.construction.daysLeft = 1; Base.day(); } if (c.research) { c.research.daysLeft = 1; Upgrades.day(); } }
      SaveGame.save(); UI.updateHeader(); UI.renderInfo(); this.tools(true);
    };
    $('dbgFog').onclick = () => { c.debugNoFog = !c.debugNoFog; Fow.sig = ''; SaveGame.save(); this.tools(true); };
    const apply = v => { c.debugCommand = v; SaveGame.save(); UI.updateHeader(); UI.renderInfo(); this.tools(true); };
    el.querySelectorAll('[data-dc]').forEach(b => b.onclick = () => {
      const k = b.dataset.dc;
      apply(k === 'set' ? Math.floor(+$('dbgCmd').value || 0) : k === '0' ? 0 : (c.debugCommand || 0) + +k);
    });
  },
  // Keeps both windows on the screen at every size: the tools stand below the values if there is room above the bar (and the
  // reminders in the corner), otherwise beside them; what is still too tall scrolls. In battle the tools sit on the right
  // (the unit card takes the left).
  place() {
    const a = $('debug'), b = $('debugTools'), bar = $('bottomBar').offsetHeight || 40, todo = $('todoBar'), H = innerHeight - bar - 8, side = game.battle ? 0 : $('sidebar').offsetWidth || 0, W = innerWidth - side - 10;
    const topA = Math.max(8, Math.min(120, H - a.scrollHeight - 4)), put = (el, o) => { for (const k in o) if (el.style[k] !== o[k]) el.style[k] = o[k]; };
    put(a, { top: topA + 'px', maxHeight: H - topA + 'px', maxWidth: W - 14 + 'px' });
    if (b.classList.contains('hidden')) return;
    const h = b.scrollHeight + 4, floor = H - (todo.classList.contains('hidden') ? 0 : todo.offsetHeight + 8), below = topA + a.offsetHeight + 8;
    if (game.battle) { const top = Math.max(8, Math.min(150, H - h)); return put(b, { left: 'auto', right: '10px', top: top + 'px', maxHeight: H - top + 'px' }); }
    if (below + h <= floor) return put(b, { left: '14px', right: 'auto', top: below + 'px', maxHeight: h + 'px' });
    const left = Math.max(14, Math.min(14 + a.offsetWidth + 8, W - b.offsetWidth)), top = Math.max(8, Math.min(topA, H - h));
    put(b, { left: left + 'px', right: 'auto', top: top + 'px', maxHeight: H - top + 'px' });
  },
  // In battle: edit the values of the unit whose turn it is, and a kill tool (button, then click a unit).
  battleTools(el) {
    const b = game.battle, u = b.current; this.toolsUnit = u;
    const F = [['hp', 'LP (vorderste)'], ['damage', 'Schaden'], ['move', 'Bewegung'], ['range', 'Reichweite'], ['initiative', 'Initiative'], ['energy', 'Energie']];
    el.innerHTML = `<b>Debug Kampf</b> ${u ? esc(u.def.name) : '—'}<div style="flex-basis:100%"></div>
      ${u ? F.map(([k, n]) => `<label style="display:flex;gap:3px;align-items:center">${n}<input type="number" data-st="${k}" value="${k === 'hp' ? topHp(u) : k === 'energy' ? (u.energy || 0) : u.def[k]}"></label>`).join('') : ''}
      ${u ? '<button id="dbgApply">Übernehmen</button><button data-dq="range">Reichweite 30</button><button data-dq="move">Bewegung 20</button>' : ''}
      <div style="flex-basis:100%"></div><button id="dbgKill" class="${b.debugKill ? 'primary' : ''}" title="Danach auf eine Einheit klicken">${b.debugKill ? 'Klick auf eine Einheit …' : 'Einheit töten'}</button>
      <button id="dbgWin" title="Alle Gegner fallen">Sieg</button>
      <button id="dbgLos" class="${b.debugNoLos ? 'primary' : ''}" title="Eigene Angriffe ignorieren Wände und Sichtlinie">Durch Wände ${b.debugNoLos ? 'an' : 'aus'}</button>`;
    $('dbgLos').onclick = () => { b.debugNoLos = !b.debugNoLos; if (b.current && b.current.side === 'player' && !b.busy) Battle.computeOptions(); this.battleTools(el); };
    const apply = vals => {
      if (!u || !u.alive) return;
      const d = { ...u.def };
      for (const [k, v] of Object.entries(vals)) {
        if (k === 'hp') { const n = stackCount(u); d.hp = Math.max(d.hp, v); u.hp = (n - 1) * d.hp + Math.max(1, v); u.maxHp = Math.max(u.maxHp, n * d.hp); }
        else if (k === 'energy') { d.energy = Math.max(d.energy || 0, v); u.energy = v; }
        else d[k] = v;
      }
      u.def = d; BattleView.updateHp(u);
      if (u.side === 'player' && b.current === u && !b.busy) Battle.computeOptions(); else UI.updateBattle();
      this.battleTools(el);
    };
    if ($('dbgApply')) $('dbgApply').onclick = () => { const v = {}; el.querySelectorAll('[data-st]').forEach(i => v[i.dataset.st] = Math.max(0, Math.floor(+i.value || 0))); apply(v); };
    el.querySelectorAll('[data-dq]').forEach(x => x.onclick = () => apply(x.dataset.dq === "range" ? { range: 30 } : { move: 20 }));
    $('dbgKill').onclick = () => { b.debugKill = !b.debugKill; this.battleTools(el); };
    $('dbgWin').onclick = () => { for (const e of Battle.alive('enemy')) Battle.applyDamage(e, e.hp + (e.shield || 0) + 1, b.units.find(x => x.side === 'player' && x.alive), 'BLUNT'); };
  },
  update() {
    if (!game.debug) return;
    if (game.battle && $('debugTools') && !$('debugTools').classList.contains('hidden') && this.toolsUnit !== game.battle.current) this.tools(true);
    if (!game.battle && this.toolsUnit) { this.toolsUnit = null; this.tools(true); }
    const cam = game.view.cam, [q, r] = cam.pivotTile(), w = game.world;
    const dbg = $('debug');
    if (!dbg.title && typeof BUILD !== 'undefined') dbg.title = `Version ${BUILD.version} (${BUILD.date})\nLetzte Änderungen:\n` + BUILD.changes.map(c => `• ${c.date}  ${c.text}`).join('\n');
    dbg.textContent =
      `Version    ${typeof BUILD !== 'undefined' ? BUILD.version + ' · ' + BUILD.date : '?'}  (Maus hier: Änderungen)\n` +
      `FPS        ${game.fps.toFixed(0)}\n` +
      `Pivot      (${q}, ${r})\n` +
      `Meter      ${w.metersAt(q, r).toFixed(1)} m\n` +
      `Spielhöhe  ${w.heightAt(q, r).toFixed(3)} (Stufe ${w.levelAt(q, r)})\n` +
      `Bodentyp   ${game.battle && game.battle.field.get(q, r) ? game.battle.field.get(q, r).floor : w.floorKeyAt(q, r)}\n` +
      `Tiles      ${game.view.tiles.drawn}\n` +
      `Objekte    ${game.view.vegetation.drawn || 0}\n` +
      `Zoom       ${cam.distance.toFixed(0)}\n` +
      `Modus      ${game.mode}\n` +
      `Ort        ${this.nodeLine()}`;
    this.place();
  }
};

