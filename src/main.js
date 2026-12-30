// =============================================================================
// Main loop and start-up
// =============================================================================
let lastTime = performance.now(), fpsAcc = 0, fpsFrames = 0, miniAcc = 0;
// The part of the screen that shows the map (Kevin, 30.12.2026): the window minus the bars along its edges – the
// sidebar on the right, the bar below. Edge scrolling happens at the border of this area, never over the bars.
const EDGE_BARS = ['#sidebar', '#bottomBar', '#battleBar'], EDGE = { screen: 10, inner: 22 };
function viewRect() {
  const now = performance.now(); if (viewRect.at && now - viewRect.at < 250) return viewRect.r;
  let l = 0, t = 0, r = innerWidth, b = innerHeight;
  for (const sel of EDGE_BARS) {
    const el = document.querySelector(sel); if (!el || el.offsetParent === null) continue; const x = el.getBoundingClientRect(); if (x.width < 2 || x.height < 2) continue;
    if (x.right >= innerWidth - 2 && x.height > innerHeight * 0.5) r = Math.min(r, x.left);
    else if (x.left <= 2 && x.height > innerHeight * 0.5) l = Math.max(l, x.right);
    else if (x.bottom >= innerHeight - 2 && x.width > innerWidth * 0.3) b = Math.min(b, x.top);
    else if (x.top <= 2 && x.width > innerWidth * 0.3) t = Math.max(t, x.bottom);
  }
  viewRect.at = now; return (viewRect.r = { l, t, r, b });
}
// Camera keys plus the edge the mouse rests at. A border next to a bar has a wider strip: there the mouse is not stopped by the screen edge.
function edgeKeys(inp, keys) {
  if (inp.rmb || !inp.overCanvas || !document.hasFocus() || !(game.mode === 'world' || game.mode === 'battle') || !$('modal').classList.contains('hidden')) return keys;
  const V = viewRect(), x = inp.mx, y = inp.my; if (x < V.l || x >= V.r || y < V.t || y >= V.b) return keys;
  const w = side => (side ? EDGE.inner : EDGE.screen), edge = new Set(keys);
  if (x <= V.l + w(V.l > 0)) edge.add('KeyA'); if (x >= V.r - 1 - w(V.r < innerWidth)) edge.add('KeyD');
  if (y <= V.t + w(V.t > 0)) edge.add('KeyW'); if (y >= V.b - 1 - w(V.b < innerHeight)) edge.add('KeyS');
  return edge.size !== keys.size ? edge : keys;
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  fpsAcc += dt; fpsFrames++;
  if (fpsAcc >= 0.5) { game.fps = fpsFrames / fpsAcc; fpsAcc = 0; fpsFrames = 0; }
  const v = game.view;
  let keys = (game.mode === 'world' || game.mode === 'battle' || game.mode === 'travel' || game.mode === 'end') ? game.input.keys : new Set();
  keys = edgeKeys(game.input, keys);      // mouse at the edge of the visible map moves the camera
  v.cam.update(dt, keys); Heraldry.time.value = (now / 1000) % 1000; Heraldry.yaw.value = v.cam.yaw + 0.3;
  // World map: landscape mesh. Battle: hex tiles (the battlefield is an instanced hex area).
  const inBattle = !!game.battle;
  v.terrain.visible = !inBattle;
  v.vegetation.visible = !inBattle;
  for (const m of v.tiles.meshes) m.visible = inBattle;
  if (inBattle) {
    const [pq, pr] = v.cam.pivotTile(); v.tiles.update(pq, pr);
    BattleView.animate(now); BattleView.updateScenery(now); Torches.update(now); FireView.update(now, dt);
    // Token mode: K cycles auto / on / off; auto switches on when zoomed far out.
    const tok = game.tokenMode === 'on' || ((game.tokenMode || 'auto') === 'auto' && v.cam.distance > TOKEN_ZOOM);
    const forced = game.tokenMode === 'on';
    if (tok !== game.tokensShown || forced !== game.tokensForced) {
      game.tokensShown = tok; game.tokensForced = forced; document.body.classList.toggle('tokens', tok);
      // Cardboard and pewter figures stay; discs replace them only when switched on (K or graphics menu).
      for (const u of game.battle.units) if (u.view && u.alive) { const disc = tok && (forced || GFX.v.discs || !u.view.styled); u.view.body.visible = !disc; if (u.view.token) u.view.token.visible = disc; }
    }
  } else if (game.tokensShown) { game.tokensShown = false; document.body.classList.remove('tokens'); }
  updateTweens(dt);
  // Fog: dense enough that the edge of the tile window disappears.
  v.scene.fog.density = (v.cam.distance <= ZOOM_NEAR ? 0.76 / (v.cam.distance + ZOOM_NEAR) : 0.38 / v.cam.distance) * Light.fogMul;
  Light.update(dt);      // sun or moon, sky and fog after the hour (src/world/light.js)
  if (!inBattle) {
    if (Blight.refresh()) v.vegetation.reset();
    v.terrain.update(v.cam.pivot, v.sun, v.scene.fog, v.cam.distance); v.vegetation.update(v.cam.pivot, v.cam.distance, v.camera); Settlements.select();
  }
  v.waterNormal.offset.x = now * 0.00002; v.waterNormal.offset.y = now * 0.000013;
  if (v.army) v.army.scale.setScalar(Math.min(3, Math.max(1, v.cam.distance / ZOOM_NEAR)));      // stays visible far out
  if (v.armyBody && game.mode !== 'battle') { v.armyBody.rotation.y = now * 0.0008; v.armyBody.position.y = 4.2 + Math.sin(now * 0.002) * 0.4; }
  if (game.battle && BattleView.ring && game.battle.current && game.battle.current.alive) {
    BattleView.ring.position.copy(game.battle.current.view.group.position).add(new THREE.Vector3(0, 0.45, 0));
  }
  miniAcc += dt;
  Fow.uniforms.fowOn.value = inBattle || Fow.off ? 0 : 1;
  if (miniAcc > 0.1 && (game.mode === 'world' || game.mode === 'travel')) { miniAcc = 0; if (Fow.refresh()) WorldView.refresh(); Raids.syncView(); Expeditions.syncView(); Minimap.draw(); WorldView.updateLabels(); if (game.campaign && game.campaign.hunted) Hunter.meet(); }
  Debug.update();
  v.renderer.render(v.scene, v.camera);
  v.labelRenderer.render(v.scene, v.camera);
}

// slot: where the new campaign is saved (SaveGame.fresh)
function newGame(slot) {
  if (Era.year !== Era.BASE) return Era.go({ action: 'new', era: Era.BASE, ngLevel: 0, slot });
  SaveGame.clear();
  if (game.battle) Battle.exit();
  game.campaign = Campaign.create(); Glory.begin(game.campaign); SaveGame.claim(game.campaign, slot); SaveGame.settle(game.campaign);
  game.mode = 'world'; UI.selectedRaid = null; UI.activeArmy = 'lich';
  UI.closeModal();
  WorldView.placeArmy();
  game.view.cam.lookAtTile(PHYLACTERY.q, PHYLACTERY.r);
  game.view.cam.distance = game.view.cam.wish('world') || CAM.startZoom;
  game.view.cam.yaw = 0;
  UI.enterWorld();
  UI.selectNode(PHYLACTERY.id);
  SaveGame.save();
}

function showIntro() {
  const saved = SaveGame.load();
  game.mode = 'intro';
  const buttons = [];
  if (saved) buttons.push({ label: 'Fortsetzen', action: () => startGame(saved) });
  buttons.push({ label: 'Spielstände …', action: () => setTimeout(() => SaveGame.open(true), 0) });
  buttons.push({ label: 'Erwachen', primary: true, keepOpen: true, action: () => Glory.choose('Erwachen', Era.year, 'Erwachen', () => SaveGame.fresh(slot => { if (Era.data) return Era.go({ action: 'new', era: Era.year, ngLevel: Era.level, slot }); newGame(slot); Story.on('start').then(() => setTimeout(() => { Narrator.speak('lich', LICH_LINES.awaken, 'awaken');
    Narrator.hint('Klicke auf der Karte ein nahes Dorf an, zum Beispiel Undeloh, und wähle „Hierher ziehen“. Die Farbe links am Ortsnamen zeigt die Gefahr: grün, gelb, rot.', 'start');
    Narrator.hint('Kamera: W/A/S/D oder Maus an den Rand, rechte Maustaste drehen, Mausrad zoomen. H springt zum Hügelgrab, F3 zeigt das Debug-Fenster.', 'camera'); }, 1200)); }, showIntro), showIntro) });
  if (Era.data) buttons.push({ label: 'Neues Spiel (1371)', keepOpen: true, action: () => Glory.choose('Neues Spiel (1371)', Era.BASE, 'Erwachen', () => SaveGame.fresh(newGame, showIntro), showIntro) });
  else if (Era.finished() && Era.later()) buttons.push({ label: `Feldzug ${Era.later()}`, keepOpen: true, action: () => Glory.choose(`Feldzug ${Era.later()}`, Era.later(), 'Erwachen', () => SaveGame.fresh(slot => Era.go({ action: 'new', era: Era.later(), ngLevel: 1, slot }), showIntro), showIntro) });
  UI.modal(`${Art.window('erwachen')}<h2>Harmbringer</h2>
    ${Era.data ? Era.data.introText : `<p>Mai 1371. Unter dem Wilseder Berg, in einem Hügelgrab aus der Bronzezeit, öffnet ein Toter die Augen.
    Dreitausend Jahre lag der Lich unter einem Bann, nun ist er zerrissen. Wer ihn dort begrub, weiß er nicht mehr. Noch nicht.</p>
    <p>Über die Heide ziehen Bauern, Mönche und Hansekaufleute, und keiner von ihnen ahnt, was sich unter ihren Füßen regt.
    Erhebe die Toten, nimm Dorf um Dorf und Kloster um Kloster, bis der Brocken dir gehört. Dort brennt ein Feuer, an das du dich erinnerst.</p>`}
    ${saved ? `<p class="small">Zuletzt gespielt${Number.isInteger(saved.slot) ? ` (Platz ${saved.slot + 1})` : ''}: ${Campaign.dateString(saved.dayCount)}, ${saved.army.length} Untote.</p>` : ''}
    <p class="small" id="introVersion">Version ${BUILD.version} · ${BUILD.date.split('-').reverse().join('.')} · <a href="#" id="introJump">Debug: Zeitsprung</a></p>`, buttons);
  $('introJump').onclick = e => { e.preventDefault(); DebugEra.open(showIntro); };
}

function startGame(campaign) {
  if (campaign.foreign) return Era.open(campaign.foreign);
  SaveGame.settle(campaign); game.campaign = campaign;
  game.mode = 'world';
  const n = Campaign.armyNode();
  WorldView.placeArmy();
  game.view.cam.lookAtTile(n.q, n.r);
  Fow.refresh(); WorldView.refresh();         // fog first: the panel below asks what is known
  UI.enterWorld();
  UI.selectNode(n.id);
  SaveGame.save();
  if (campaign.endingOpen) UI.showEnd();      // closed the game before choosing an ending
}

async function boot() {
  const bar = $('loadingBar'), text = $('loadingText');
  game.world = new WorldData();
  Pantheons.init();
  Sfx.init();
  const t0 = performance.now();
  text.textContent = `Berechne Höhen und Bodentypen für ${(WIDTH * HEIGHT).toLocaleString('de-DE')} Felder …`;
  await game.world.build(p => { bar.style.width = (p * 100).toFixed(0) + '%'; });
  game.loadMs = performance.now() - t0;
  text.textContent = 'Errichte die Welt …';
  await new Promise(r => setTimeout(r, 0));
  text.textContent = 'Lade Bodentexturen …';
  const ground = await TerrainRenderer.loadTextures(); await WorldSprites.load(); WorldModels.load();
  initScene(ground);
  game.campaign = Campaign.create();      // placeholder until the intro choice
  WorldView.init();
  Minimap.init();
  initInput();
  game.view.cam.lookAtTile(PHYLACTERY.q, PHYLACTERY.r);
  UI.show('loading', false);
  requestAnimationFrame(frame);
  const nx = Era.pending;
  if (nx && nx.action === 'load') { const c = SaveGame.load(); if (c) return startGame(c); }
  if (nx && nx.action === 'new') {
    if (nx.setup) Glory.setup = nx.setup;
    SaveGame.clear(); { const c = Campaign.create(); Glory.begin(c); SaveGame.claim(c, nx.slot); if (nx.debug || nx.test) c.debugJump = true; startGame(c); } { const c = game.campaign; Era.grant(c, nx.debug ? DebugEra.legacy(nx.debug) : nx.legacy); if (nx.debug) { DebugEra.outfit(c, nx.debug); startGame(c); } }
    SaveGame.save(); UI.updateHeader(); WorldView.refresh(); UI.selectNode(Campaign.armyNode().id);
    if (nx.debug && nx.debug.story !== '1') return;
    return void Story.on('start').then(() => setTimeout(() => Narrator.speak('lich', Era.data ? LICH_LINES.awakenAgain : LICH_LINES.awaken, 'awaken'), 1200));
  }
  showIntro();
}

// Exposed for console testing only (the acceptance checks in PROMPT 14).
game.api = { hexToWorld, hexDistance, neighbor, worldToHex, Combat, Campaign, Battle, Recruitment, SaveGame, startTravel, UI, NODE_BY_ID, Pathfinding, Stealth, EnemyAI, Minimap, Story };
boot().catch(err => {
  console.error(err);
  // A data file that arrived incomplete (network hiccup, GitHub Pages cache) is the usual cause: say which one.
  const missing = [!window.HARMBRINGER_GROUND && 'data/ground_textures.js', !window.HARMBRINGER_PORTRAITS && 'data/portraits.js'].filter(Boolean);
  $('loadingText').innerHTML = `<b>Fehler beim Laden:</b> ${esc(err.message)}<br><span class="small">${esc((err.stack || '').split('\n')[1] || '')}</span><br><br>`
    + (missing.length ? `Nicht vollständig geladen: <b>${missing.join(', ')}</b>. Meist hilft einfach neu laden.<br><br>` : 'Meist hilft einfach neu laden (Strg + F5).<br><br>')
    + '<button onclick="location.reload()">Neu laden</button>';
});
