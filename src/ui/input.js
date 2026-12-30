// =============================================================================
// Input
// =============================================================================
function setMouse(ev) {
  game.input.mouse.set(ev.clientX / window.innerWidth * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1);
  game.view.raycaster.setFromCamera(game.input.mouse, game.view.camera);
}
function pickUnit() {
  const b = game.battle;
  const meshes = [];
  for (const u of b.units) if (u.alive) u.view.group.traverse(o => { if (o.isMesh) meshes.push(o); });
  const hit = game.view.raycaster.intersectObjects(meshes, false)[0];
  return hit ? b.units.find(u => u.id === hit.object.userData.unitId) : null;
}
function onLeftClick(ev) {
  setMouse(ev);
  if (game.mode === 'world') {
    const pillars = Object.values(game.view.nodeViews).filter(v => v.known !== false).map(v => v.pillar);
    const hit = game.view.raycaster.intersectObjects(pillars, false)[0];
    if (hit) { UI.selectNode(hit.object.userData.nodeId); return; }
    const t = game.view.terrain.pick(game.view.raycaster);
    if (t) {
      const near = DATA.nodes.find(n => n.q === t.q && n.r === t.r);
      if (near && Campaign.isRevealed(near)) { UI.selectNode(near.id); return; }
      UI.selectedNode = null; UI.selectedTile = [t.q, t.r]; WorldView.refresh(); UI.renderInfo();
    }
    return;
  }
  if (game.mode !== 'battle') return;
  const b = game.battle;
  if (!b || b.over) return;
  const unit = pickUnit();
  if (b.debugKill && unit) {
    b.debugKill = false; Battle.log(`Debug: ${unit.def.name} getötet.`);
    Battle.applyDamage(unit, unit.hp + (unit.shield || 0) + 1, unit.side === 'enemy' ? b.units.find(x => x.side === 'player' && x.alive) : null, 'BLUNT');
    Debug.tools(true); if (!b.over && b.current && b.current.side === 'player' && !b.busy && b.current.alive) Battle.computeOptions();
    return;
  }
  // Breakable edge under the mouse (walls, gates, palisades) – when the current unit can hit it.
  const me = b.current;
  if (!unit && me && me.side === 'player' && !b.busy && !b.abilityMode) {
    const eh = game.view.raycaster.intersectObjects(BattleView.edgeMeshes.filter(m => m.parent && m.userData.edge.kind), false)[0];
    if (eh) {
      const e = eh.object.userData.edge, et = b.field.get(e.q, e.r), key = et && b.field.edgeKey(et, e.d);
      const x = (b.edgeTargets || []).find(y => y.key === key) || (b.edgeApproach && b.edgeApproach.get(key));
      if (x) { Battle.attackEdge(x); return; }
    }
  }
  let tile = null;
  if (unit) tile = b.field.get(unit.q, unit.r);
  else { const p = game.view.tiles.pick(game.view.raycaster); if (p) tile = b.field.get(p.q, p.r); }
  if (!tile) return;
  const cur = b.current, myTurn = cur && cur.side === 'player' && !b.busy;
  if (myTurn && b.abilityMode) {
    if (Abilities.validTiles(cur, b.abilityMode).includes(tile)) Battle.castAbility(b.abilityMode, tile);
    else { b.abilityMode = null; Battle.computeOptions(); }
    return;
  }
  if (myTurn && tile.unit && b.targets.includes(tile.unit)) { Battle.playerAttack(tile.unit); return; }
  if (myTurn && tile.unit && b.approach && b.approach.has(tile.unit)) { Battle.moveAndAttack(tile.unit); return; }
  if (myTurn && !tile.unit && b.reach && b.reach.tiles.includes(tile)) { Battle.playerMove(tile); return; }
  if (tile.unit) { b.selected = tile.unit; UI.renderUnitCard(tile.unit); }
}
// Tooltip near the mouse (edges and ground).
function showTip(ev, html) {
  const tip = $('edgeTip');
  tip.innerHTML = html;
  tip.style.left = ev.clientX + 16 + 'px'; tip.style.top = ev.clientY + 12 + 'px';
  tip.classList.remove('hidden');
}
// Ground description for the tooltip; `unit` (optional) is the active unit for movement costs.
function groundTip(floorKey, level, extra) {
  const ft = DATA.floorTypes[floorKey];
  const cost = ft.moveCost === null ? 'nicht begehbar' : `Bewegung kostet ${ft.moveCost}`;
  let html = `<b>${ft.name}</b> · ${cost} · Stufe ${level}`;
  if (ft.effect && ft.effect.damageUndeadPerRound) html += `<br>Untote verlieren ${ft.effect.damageUndeadPerRound} LP pro Runde`;
  if (ft.effect && ft.effect.healUndeadPerRound) html += `<br>Untote heilen ${ft.effect.healUndeadPerRound} LP pro Runde`;
  return html + (extra || '');
}
let lastWorldHover = 0;
function onHover(ev) {
  const tip = $('edgeTip');
  if (game.input.rmb || (game.mode !== 'battle' && game.mode !== 'world')) { tip.classList.add('hidden'); return; }
  setMouse(ev);
  if (game.mode === 'world') {
    // Throttled: ground info on the world map.
    const now = performance.now();
    if (now - lastWorldHover < 60) return;
    lastWorldHover = now;
    const p = game.view.terrain.pick(game.view.raycaster);
    if (game.debug) game.hoverNodeId = Debug.nodeUnderMouse(p);
    if (!p) { tip.classList.add('hidden'); return; }
    const w = game.world;
    showTip(ev, groundTip(w.floorKeyAt(p.q, p.r), w.levelAt(p.q, p.r), `<br><span class="small">${w.metersAt(p.q, p.r).toFixed(0)} m über dem Meer</span>`));
    return;
  }
  const b = game.battle;
  if (!b) { tip.classList.add('hidden'); return; }
  // Edge tooltip has priority.
  const visibleEdges = BattleView.edgeMeshes.filter(m => m.parent && (m.parent !== BattleView.optionalEdges || BattleView.optionalEdges.visible));
  const eh = game.view.raycaster.intersectObjects(visibleEdges, false)[0];
  const p = game.view.tiles.pick(game.view.raycaster);
  const t = p && b.field.get(p.q, p.r);
  const cur = b.current, myTurn = b.reach && !b.busy && cur && cur.side === 'player';
  if (eh) {
    const e = eh.object.userData.edge, et = b.field.get(e.q, e.r), info = et && b.field.edgeInfoOf(et, e.d);
    let html = `<b>${info ? SIEGE_EDGES[info.kind].name : EDGE_NAMES[e.type]}</b>`;
    if (info) {
      html += ` · ${Math.max(0, info.hp)} / ${info.max} LP`;
      const key = b.field.edgeKey(et, e.d), x = myTurn && ((b.edgeTargets || []).find(y => y.key === key) || (b.edgeApproach && b.edgeApproach.get(key)));
      if (x) html += `<br><b>${x.via ? 'Hinlaufen und angreifen' : 'Angreifen'}: ≈ ${Battle.edgeDamage(cur, x)}</b>${x.factor < 1 ? ` <span class="small">(ohne Belagerung nur ${Math.round(x.factor * 100)} %)</span>` : ''}`;
      else html += `<br><span class="small">${SIEGE_EDGES[info.kind].other ? 'Jede Einheit kann sie angreifen (Belagerung voll, sonst schwach).' : 'Nur Belagerung bricht sie: Balliste, Fleischriese, Knochendrache, Hünenkönig.'}</span>`;
    } else if (e.type === 'WALL_TRANSPARENT') html += '<br><span class="small">Hält auf, Sicht und Fernkampf gehen durch.</span>';
    showTip(ev, html);
  } else if (t) {
    let extra = '';
    if (t.building !== null) extra += `<br>${b.field.buildings[t.building].name}`;
    // Damage preview against a target.
    const via = myTurn && t.unit && b.approach && b.approach.get(t.unit);
    if (myTurn && t.unit && (b.targets.includes(t.unit) || via) && t.unit.side !== cur.side) {
      const from = via || b.field.get(cur.q, cur.r), chk = Combat.canAttack(b.field, cur, from, t.unit), x = t.unit;
      // Preview as if the unit had already walked there (charge counts the tiles; surprise the unaware).
      const st0 = cur.steps || 0; if (via) cur.steps = st0 + Math.max(0, (Pathfinding.path(b.field, b.reach, via) || [via]).length - 1);
      const dmg = Math.round(Combat.expected(b.field, cur, from, x, chk.cover) * Abilities.damageMul(cur, x) * (x.side === 'enemy' && x.alert !== 'alarmed' ? Battle.surpriseMul(cur) : 1));
      cur.steps = st0;
      const through = Math.max(0, dmg - (x.shield || 0)), left = x.hp - through, dies = stackCount(x) - (left > 0 ? Math.ceil(left / x.def.hp) : 0);
      const eff = DATA.powerDefense[Combat.profile(cur, x).power][x.def.defense];
      extra += `<br><b>${via ? 'Hinlaufen und angreifen' : 'Angriff'}: ≈ ${dmg} Schaden</b>${x.shield ? ` (Schild ${Math.min(x.shield, dmg)})` : ''} · ${left <= 0 ? 'vernichtet den Stapel' : `~${dies} fallen`}<br><span class="small">${eff >= 125 ? '▲ sehr wirksam' : eff >= 100 ? '► wirksam' : eff > 0 ? '▼ schwach' : '✖ immun'} (${eff} %)${chk.cover ? ' · Deckung' : ''}${chk.window ? ' · durchs Fenster' : ''}${x.def.counter && chk.dist === 1 && !chk.window ? ' · Gegner kontert' : ''}</span>`;
    }
    UI.renderHoverCard(t.unit && t.unit.alive ? t.unit : null);
    if (myTurn && !t.unit) {
      const c = b.reach.cost.get(b.field.index(t));
      if (b.reach.tiles.includes(t)) {
        extra += `<br>Weg: ${c} von ${cur.def.move} Bewegungspunkten`;
        if (b.state === 'stealth') {
          const path = Pathfinding.path(b.field, b.reach, t) || [t], pv = Stealth.preview(cur, path), loud = Stealth.loudness(cur, path.length - 1);
          extra += `<br><span class="small">${loud ? (path.length - 1 <= Stealth.sneakSteps(cur) ? 'leise' : 'normal') + ` (Lautstärke ${String(loud).replace('.', ',')})` : 'lautlos'}${STEALTH.cover[t.floor] ? ` · Deckung −${STEALTH.cover[t.floor]} Sicht` : ''}</span>`;
          if (pv.text) extra += `<br><b style="color:${pv.level === 2 ? '#ff6a5a' : pv.level === 1 ? '#ffb040' : '#f0d870'}">${esc(pv.text)}</b>`;
        }
      }
      else extra += '<br><i>außer Reichweite</i>';
      if (cur.def.flying) extra += ' <span class="small">(fliegt: jedes Feld kostet 1)</span>';
    }
    // With a unit on the tile its card shows everything (ground included); the cursor keeps only the attack preview.
    if (t.unit && t.unit.alive) { const k = extra.indexOf('<br><b>'); if (k >= 0 && /angreifen|Angriff/.test(extra)) showTip(ev, extra.slice(k + 4)); else tip.classList.add('hidden'); }
    else if (t.solid) showTip(ev, `<b>${t.building !== null ? b.field.buildings[t.building].name : t.prop.name}</b><br>${t.low ? 'Unbegehbar, aber man sieht und schießt darüber hinweg.' : 'Unbegehbar, versperrt die Sicht.'}`);
    else showTip(ev, groundTip(t.floor, t.level, extra));
  } else if (p) {
    showTip(ev, groundTip(game.world.floorKeyAt(p.q, p.r), game.world.levelAt(p.q, p.r), '<br><i>außerhalb des Kampffelds</i>'));
  } else tip.classList.add('hidden');
  if (!t || !t.unit) UI.renderHoverCard(null);
  // Path preview.
  if (!myTurn) { BattleView.setOverlay(BattleView.pathOverlay, []); return; }
  const dest = t && b.reach.tiles.includes(t) && !t.unit ? t : t && t.unit && b.approach && b.approach.get(t.unit);
  if (dest) {
    const path = Pathfinding.path(b.field, b.reach, dest) || [];
    // Colour of the way: what the guards would make of this move (pale = nothing, orange = suspicious, red = alarm).
    const pv = b.state === 'stealth' && path.length ? Stealth.preview(cur, path) : { level: 0 };
    BattleView.setOverlay(BattleView.pathOverlay, path.slice(1).map(x => ({ t: x, color: pv.level === 2 ? '#e02828' : pv.level === 1 ? '#ff8a2a' : '#f0d870', lift: 0.03 })));
  } else BattleView.setOverlay(BattleView.pathOverlay, []);
}
function initInput() {
  const canvas = game.view.renderer.domElement, inp = game.input;
  // Releasing the right button outside the window used to leave rotation and pressed keys stuck:
  // the release and the context menu went elsewhere and the keyup events were lost. Pointer capture
  // keeps the release in the canvas, and every path that loses track of the input resets it.
  const releaseAll = () => { inp.rmb = false; inp.keys.clear(); };
  window.addEventListener('contextmenu', e => { e.preventDefault(); if (e.target !== canvas) releaseAll(); });
  canvas.addEventListener('pointerdown', e => {
    inp.downX = e.clientX; inp.downY = e.clientY;
    if (e.button === 2) { inp.rmb = true; inp.lastX = e.clientX; inp.lastY = e.clientY; canvas.setPointerCapture(e.pointerId); }
  });
  canvas.addEventListener('lostpointercapture', () => { inp.rmb = false; });
  window.addEventListener('pointercancel', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
  document.addEventListener('mouseleave', () => { inp.overCanvas = inp.overBar = false; });
  window.addEventListener('pointerup', e => {
    if (e.button === 2) inp.rmb = false;
    if (e.button === 0 && e.target === canvas && Math.hypot(e.clientX - inp.downX, e.clientY - inp.downY) < 6) onLeftClick(e);
  });
  window.addEventListener('pointermove', e => {
    if (inp.rmb && !(e.buttons & 2)) inp.rmb = false;      // release was missed
    if (inp.rmb) {
      // Horizontal drag rotates, vertical drag tilts (flat views show relief better).
      const cam = game.view.cam;
      cam.yaw -= (e.clientX - inp.lastX) * 0.006;
      cam.pitch = Math.min(CAM.maxPitchDegrees, Math.max(CAM.minPitchDegrees, cam.pitch * 180 / Math.PI + (e.clientY - inp.lastY) * 0.25)) * Math.PI / 180;
      inp.lastX = e.clientX; inp.lastY = e.clientY;
    }
    inp.mx = e.clientX; inp.my = e.clientY; inp.overCanvas = e.target === canvas;
    // The bars cover the right and lower screen edge: the outermost strip still scrolls there, unless something is dragged.
    inp.overBar = !inp.overCanvas && !e.buttons && !!(e.target.closest && e.target.closest('#sidebar, #header, #bottomBar, #battleBar, #battleButtons'));
    if (e.target === canvas) onHover(e); else { $('edgeTip').classList.add('hidden'); if (game.mode === 'battle' && !(e.target.closest && e.target.closest('#initBar'))) UI.renderHoverCard(null); }
  });
  canvas.addEventListener('wheel', e => { e.preventDefault(); game.view.cam.zoom(e.deltaY); }, { passive: false });
  window.addEventListener('keydown', e => { if (e.code === 'KeyB' && game.mode === 'world' && !(e.target && e.target.tagName === 'INPUT') && $('modal').classList.contains('hidden')) Base.open(); });
  window.addEventListener('keydown', e => { if (e.code === 'KeyM' && !(e.target && e.target.tagName === 'INPUT')) Sfx.toggle(); });
  window.addEventListener('keydown', e => { if (e.code === 'KeyG' && game.mode === 'world' && !(e.target && e.target.tagName === 'INPUT')) Expeditions.go(); });
  // Space during a journey: hurry (4x).
  window.addEventListener('keydown', e => { if (e.code === 'Space' && game.mode === 'travel') { game.hurry = true; e.preventDefault(); } });
  window.addEventListener('keyup', e => { if (e.code === 'Space') game.hurry = false; });
  window.addEventListener('blur', () => { game.hurry = false; });
  window.addEventListener('keydown', e => {
    if (e.code === 'F3') { e.preventDefault(); game.debug = !game.debug; UI.show('debug', game.debug); Debug.tools(game.debug); return; }
    if (e.target && e.target.tagName === 'INPUT') return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    inp.keys.add(e.code);
    if (game.mode === 'battle') {
      if (e.code === 'Space') { const b = game.battle; if (b && b.current && b.current.side === 'player') Battle.endTurn(); }
      if (e.code === 'KeyR') Battle.retreat();
      if (e.code === 'Escape' && game.battle && game.battle.abilityMode) { game.battle.abilityMode = null; Battle.computeOptions(); }
      if (/^Digit[1-4]$/.test(e.code) && game.battle && game.battle.current) { const ab = Abilities.actives(game.battle.current)[+e.code.slice(5) - 1]; if (ab) Battle.chooseAbility(ab[0]); }
      if (e.code === 'KeyT') toggleEdges();
      if (e.code === 'KeyF' && game.battle && !e.repeat) FigureStyle.cycle();
      if (e.code === 'KeyK') { game.tokenMode = game.tokenMode === 'auto' || !game.tokenMode ? 'on' : game.tokenMode === 'on' ? 'off' : 'auto'; UI.toast(`Token-Modus: ${{ auto: 'automatisch (weit herausgezoomt)', on: 'an', off: 'aus' }[game.tokenMode]}`); }
    }
    if (e.code === 'KeyI' && game.mode === 'world') UI.openInventory();
    if (e.code === 'KeyR' && game.mode === 'world') UI.findRecruitSite();
    if (e.code === 'KeyH' && game.mode === 'world') UI.focusNode(PHYLACTERY);
    if (e.code === 'Escape' && game.mode === 'world' && $('modal').classList.contains('hidden')) { ['menuPop', 'threatPop'].forEach(id => UI.show(id, false)); UI.clearSelection(); }
  });
  window.addEventListener('keyup', e => inp.keys.delete(e.code));
  window.addEventListener('blur', releaseAll);
  $('btnEndTurn').onclick = () => { const b = game.battle; if (b && b.current && b.current.side === 'player') Battle.endTurn(); };
  $('btnRetreat').onclick = () => Battle.retreat();
  $('btnEdges').onclick = () => toggleEdges();
  $('btnMenu').onclick = e => { e.stopPropagation(); UI.togglePop('menuPop'); };
  $('threatChip').onclick = e => { e.stopPropagation(); UI.togglePop('threatPop'); };
  ['menuPop', 'threatPop'].forEach(id => $(id).addEventListener('click', e => e.stopPropagation()));
  window.addEventListener('click', () => { ['menuPop', 'threatPop'].forEach(id => UI.show(id, false)); Minimap.highlight = null; });
  $('btnHelp').onclick = () => { UI.show('menuPop', false); UI.openHelp(); };
  $('btnUnitBook').onclick = () => { UI.show('menuPop', false); UnitBook.open(); };
  $('btnNews').onclick = () => UI.openNews();
  $('btnCoop').onclick = () => { UI.show('menuPop', false); Coop.open(); };
  $('coopChip').onclick = () => Coop.open();
  // Fast tooltips: the browser waits about a second before showing a title; ours appear after 120 ms.
  // Titles move into data-tip when first hovered (so the native one never shows).
  (() => {
    const tip = document.createElement('div'); tip.id = 'fastTip'; document.body.appendChild(tip);
    let cur = null, timer = 0, mx = 0, my = 0;
    const place = () => {
      const w = tip.offsetWidth, h = tip.offsetHeight;
      let x = mx + 14, y = my + 18;
      if (x + w > innerWidth - 6) x = Math.max(6, mx - w - 10);
      if (y + h > innerHeight - 6) y = Math.max(6, my - h - 12);
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    };
    const hide = () => { clearTimeout(timer); cur = null; tip.style.display = 'none'; };
    document.addEventListener('mouseover', e => {
      const el = e.target.closest && e.target.closest('[title], [data-tip]');
      if (el === cur) return;
      hide(); if (!el || el.tagName === 'CANVAS' && el.id !== 'miniMap') return;
      if (el.hasAttribute('title')) { el.dataset.tip = el.getAttribute('title'); el.removeAttribute('title'); }
      const text = el.dataset.tip; if (!text) return;
      cur = el;
      timer = setTimeout(() => { if (cur !== el || !document.body.contains(el)) return; tip.textContent = text; tip.style.display = 'block'; place(); }, 120);
    });
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; if (tip.style.display === 'block') place(); });
    document.addEventListener('mousedown', hide, true);
    document.addEventListener('wheel', hide, { passive: true });
  })();
  // Coop chat field: Enter opens it, Enter sends, Esc closes.
  $('chatIn').onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Enter') { Coop.chat($('chatIn').value); $('chatBox').classList.add('hidden'); $('chatIn').blur(); }
    if (e.key === 'Escape') { $('chatBox').classList.add('hidden'); $('chatIn').blur(); }
  };
  window.addEventListener('keydown', e => {
    if (e.key === 'Enter' && Coop.connected && $('modal').classList.contains('hidden') && document.activeElement && document.activeElement.tagName !== 'INPUT' && $('chatBox').classList.contains('hidden')) { e.preventDefault(); Coop.openChat(); }
  });
  // Esc closes the open window (same as its × / Schließen), before any other Esc use.
  window.addEventListener('keydown', e => {
    if (e.code !== 'Escape') return;
    if (!$('modal').classList.contains('hidden')) { const x = $('modalBody').querySelector('.modalClose'); if (x) x.click(); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (!$('menuPop').classList.contains('hidden') || !$('threatPop').classList.contains('hidden')) { ['menuPop', 'threatPop'].forEach(id => UI.show(id, false)); Minimap.highlight = null; e.stopImmediatePropagation(); }
  }, true);
  window.addEventListener('keydown', e => { if (e.code === 'KeyN' && game.mode === 'world' && !(e.target && e.target.tagName === 'INPUT') && $('modal').classList.contains('hidden')) UI.openNews(); });
  window.addEventListener('keydown', e => { if (e.code === 'KeyU' && !(e.target && e.target.tagName === 'INPUT') && $('modal').classList.contains('hidden')) UnitBook.open(game.battle && game.battle.current ? game.battle.current.type : null); });
  // A click on the picture of a unit opens its page (recruiting window, unit card in battle).
  document.addEventListener('click', e => { const p = e.target.closest && e.target.closest('.recruitRow [data-unit], #unitCard [data-unit]'); if (!p) return; const rec = !!p.closest('.recList'); UnitBook.open(p.dataset.unit, rec ? () => UI.openRecruit() : null); });
  $('btnBattleHelp').onclick = () => UI.openHelp();
  $('btnDebugMenu').onclick = () => { UI.show('menuPop', false); game.debug = !game.debug; UI.show('debug', game.debug); Debug.tools(game.debug); };
  $('btnGfx').onclick = () => { UI.show('menuPop', false); GFX.open(); };
  $('btnTokens').onclick = () => { game.tokenMode = game.tokenMode === 'auto' || !game.tokenMode ? 'on' : game.tokenMode === 'on' ? 'off' : 'auto'; UI.toast(`Token-Modus: ${{ auto: 'automatisch (weit herausgezoomt)', on: 'an', off: 'aus' }[game.tokenMode]}`); };
  $('battleLog').onclick = () => { const l = $('battleLog'); l.classList.toggle('open'); l.scrollTop = 1e9; };
  $('btnRecruitSite').onclick = () => UI.findRecruitSite();
  $('btnHome').onclick = () => UI.focusNode(PHYLACTERY);
  $('btnGo').onclick = () => Expeditions.go();
  $('btnRest').onclick = () => UI.openRest();
  $('btnBuild').onclick = () => { if (game.mode === 'world') Base.open(); };
  $('btnInventory').onclick = () => { if (game.mode === 'world') UI.openInventory(); };
  $('btnSound').onclick = () => Sfx.toggle();
  $('btnStory').onclick = () => { UI.show('menuPop', false); Story.gallery(); };
  const drawnLabel = () => { $('btnDrawn').textContent = `Einheitenbilder: ${Art.drawnUnits ? 'Zeichnung' : '3D-Figur'}`; };
  drawnLabel(); Art.decorate();
  $('btnDrawn').onclick = () => { Art.setDrawnUnits(!Art.drawnUnits); drawnLabel(); if (game.mode === 'world') UI.renderInfo(); };
  $('volume').value = Math.round(Sfx.volume * 100); $('volume').oninput = e => Sfx.setVolume(+e.target.value / 100);
  $('volume').onchange = () => Sfx.drum();
  $('btnSound').textContent = Sfx.muted ? 'Ton: aus (M)' : 'Ton: an (M)';
  $('btnSaves').onclick = () => { if (game.mode === 'world') SaveGame.open(); else UI.toast('Spielstände gibt es auf der Weltkarte.', 3.5, false); };
  $('btnNewGame').onclick = () => UI.modal('<h2>Neues Spiel?</h2><p>Der gespeicherte Stand wird gelöscht.</p>',
    [{ label: 'Abbrechen' }, { label: 'Neues Spiel', primary: true, keepOpen: true, action: () => Glory.choose('Neues Spiel', Era.BASE, 'Erwachen', newGame) }]);
  $('btnGlory').onclick = () => { UI.show('menuPop', false); Glory.open(); };
}
function toggleEdges() {
  game.showEdges = !game.showEdges;
  if (BattleView.optionalEdges) BattleView.optionalEdges.visible = game.showEdges;
  $('btnEdges').classList.toggle('on', !!game.showEdges);
}

