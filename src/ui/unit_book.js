// =============================================================================
// Book of units (key U, menu, click on a unit picture): the painted figure turns and shows its moves, beside it all
// values. Undead are all listed, enemies only once they stood on a battlefield (campaign field `met`).
// =============================================================================
const UnitBook = {
  type: null, spin: 0.5, zoom: 1,
  // Remembers which enemies have been seen in battle.
  meet(units) { const c = game.campaign; if (!c) return; c.met = c.met || {}; for (const u of units) if (u.side === 'enemy') c.met[u.type] = 1; },
  known(t) { const u = DATA.units[t]; return u.side !== 'enemy' || !!((game.campaign && game.campaign.met) || {})[t] || !!(game.battle && game.battle.units.some(x => x.type === t)); },
  list() {
    const all = Object.entries(DATA.units).filter(([, u]) => !u.era || u.era <= Era.year), name = ([, a], [, b]) => a.name.localeCompare(b.name);
    const own = all.filter(([, u]) => u.side !== 'enemy').sort(name), foe = all.filter(([, u]) => u.side === 'enemy').sort(name);
    return { own, foe: foe.filter(([t]) => this.known(t)), hidden: foe.filter(([t]) => !this.known(t)).length };
  },
  // back: what the cross and "Zurück" lead to (the recruiting window), otherwise the book just closes.
  open(type, back) {
    const L = this.list(); this.back = back || null; this.type = type && this.known(type) ? type : this.type && this.known(this.type) ? this.type : 'lich';
    const row = ([t, u]) => `<button data-ub="${t}" class="${t === this.type ? 'on' : ''}">${portraitHtml(t, u)}<span>${esc(u.name)}</span></button>`;
    UI.modal(`<h2>Einheitenbuch</h2><div class="ubLayout"><div class="ubList"><h3>Untote</h3>${L.own.map(row).join('')}<h3>Gegner</h3>${L.foe.map(row).join('')}
      ${L.hidden ? `<p class="small">${L.hidden} weitere sind dir noch nicht auf einem Schlachtfeld begegnet.</p>` : ''}</div><div class="ubPage"></div></div>`,
      [{ label: back ? 'Zurück' : 'Schließen', primary: true, action: () => { this.stop(); if (this.back) this.back(); } }]);
    $('modalBody').classList.add('wide');
    $('modalBody').querySelectorAll('[data-ub]').forEach(b => b.onclick = () => this.show(b.dataset.ub));
    this.show(this.type); const on = $('modalBody').querySelector('.ubList .on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'center' });
  },
  show(type) {
    this.type = type; const u = DATA.units[type], el = $('modalBody').querySelector('.ubPage'); if (!el) return;
    $('modalBody').querySelectorAll('[data-ub]').forEach(b => b.classList.toggle('on', b.dataset.ub === type));
    el.innerHTML = `<div class="ubStage"><canvas title="Ziehen: drehen · Mausrad: näher"></canvas><div class="ubMoves">${this.moves(type).map(([k, n]) => `<button data-um="${k}">${n}</button>`).join('')}</div></div><div class="ubText">${this.text(type, u)}</div>`;
    el.querySelectorAll('[data-um]').forEach(b => b.onclick = () => this.move(b.dataset.um)); this.stage(type, el.querySelector('canvas'));
  },
  // Whose people are they in this epoch? The faction with most of them in its places, or several.
  home(type, u) {
    const by = {}; let all = 0; for (const n of DATA.nodes) { const k = (n.garrison || {})[type] || 0; if (k) { by[n.faction] = (by[n.faction] || 0) + k; all += k; } }
    const top = Object.keys(by).sort((a, b) => by[b] - by[a])[0], name = f => esc((DATA.factions[f] || {}).name || ''); return !top ? name(u.faction) : by[top] / all >= 0.6 ? name(top) : 'In vieler Herren Dienst';
  },
  moves(type) { return RIG_UNITS[type] ? [['walk', 'Gehen'], ['attack', 'Angriff'], ['flinch', 'Getroffen'], ['collapse', 'Fallen']] : []; },
  text(type, u) {
    const own = u.side !== 'enemy', stat = (ic, sign, v, tip) => `<span class="st" title="${tip}">${Art.stat(ic, sign)} ${v}</span>`, ab = (u.abilities || []).filter(id => id !== 'LichTrueName' || TrueName.complete()).map(id => [id, DATA.abilities[id]]).filter(x => x[1]);
    const why = own && type !== 'lich' && Recruitment.blocker(type), c = game.campaign, n = own && c ? c.army.filter(x => x.type === type).length : 0;
    return `<h3>${esc(u.name)}</h3><p class="small">${own ? 'Untote' : this.home(type, u)}${n ? ` · ${n} in der Armee` : ''}</p><p><i>${esc(u.desc || '')}</i></p>
      <div class="ucStats">${stat('leben', '♥', u.hp, 'Lebenspunkte')}${stat('schaden', '⚔', u.damage, `Schaden, ${POWER_NAMES[u.power]}`)}${stat(u.range > 1 ? 'reichweite' : 'nahkampf', '➶', u.range, 'Reichweite')}${stat('bewegung', '👣', u.move, 'Bewegung')}${stat('initiative', '⏱', u.initiative, 'Initiative')}
        ${stat('ruestung', '🛡', DEFENSE_NAMES[u.defense], 'Rüstung')}${u.magicResist ? stat('magieresistenz', '✧', u.magicResist, 'Magieresistenz (5 % je Punkt)') : ''}${u.soulShield ? stat('seelenschild', '⛨', u.soulShield, 'Seelenschild') : ''}</div>
      <p class="small">Sinne: ${Art.stat('auge', '👁')} ${u.sight} · ${Art.stat('ohr', '👂')} ${u.hear} · ${Art.stat('nase', '👃')} ${u.smell}${[u.flying && 'fliegt', u.spectral && 'geht durch Wände', u.counter && 'kontert'].filter(Boolean).map(x => ' · ' + x).join('')}</p>
      ${own ? Deeds.line(type) : ''}${traitHtml(u) ? `<p>${traitHtml(u)}</p>` : ''}${ab.map(([id, a]) => `<p class="ubAb">${abilityIcon(id, 22)} <b>${esc(a.name)}</b><br><span class="small">${esc(a.desc || '')}</span></p>`).join('')}
      ${own && type !== 'lich' && c ? `<p class="small">${u.commandPoints < 0 ? `+${-u.commandPoints} Kommando (Anführer)` : `${u.commandPoints} Kommando`} · Kosten: ${costHtml(u.cost, c.resources)}${why ? `<br>${esc(why)}` : ''}</p>` : ''}`;
  },
  // ----- the turning figure: a small stage of its own, drawn only while the book is open -----
  stage(type, canvas) {
    this.stop(); this.zoom = 1; let re;
    try { re = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return; }      // no second graphics context: the text alone
    const W = 400, H = 460, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 60), S = this.now = { re, sc, cam, type, body: null, walk: 0, last: 0 };
    re.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); re.setSize(W, H, false);
    const key = new THREE.DirectionalLight(0xfff0d8, 2.4), rim = new THREE.DirectionalLight(0x9fc0ff, 1.1); key.position.set(3, 5, 5); rim.position.set(-4, 3, -4); sc.add(key, rim, new THREE.HemisphereLight(0xd3deea, 0x5a5038, 1.5));
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.12, 40), new THREE.MeshStandardMaterial({ color: 0x5b5348, roughness: 0.95 })); disc.position.y = -0.06; sc.add(disc); S.disc = disc;
    let x0 = null; canvas.onpointerdown = e => { x0 = e.clientX; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); }; canvas.onpointerup = canvas.onpointercancel = () => { x0 = null; };
    canvas.onpointermove = e => { if (x0 === null) return; this.spin += (e.clientX - x0) * 0.012; x0 = e.clientX; S.held = 4; }; canvas.onwheel = e => { e.preventDefault(); this.zoom = Math.min(1.4, Math.max(0.35, this.zoom * (e.deltaY > 0 ? 1.1 : 0.9))); };
    Promise.all([Figures.load(type), FigureStyle.load(type, 'pewter')]).then(() => { if (this.now === S) this.place(S); });
    const loop = t => { if (this.now !== S) return; if (!canvas.isConnected || $('modal').classList.contains('hidden')) return this.stop(); this.draw(S, t / 1000); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  },
  place(S) {
    const tpl = FigureStyle.pewter[S.type] || Figures.templates[S.type]; if (!tpl) return; const def = DATA.units[S.type];
    const body = tpl.clone(true), u = S.u = { id: 0, type: S.type, def, side: def.side === 'enemy' ? 'enemy' : 'player', faction: def.faction, view: { body } }; u.view.rig = Rig.attach(u, body);
    body.traverse(o => { if (o.isMesh && !(o.parent && o.parent.userData.glow)) { o.material = o.material.clone(); Livery.dye(u, o); o.material.color.multiplyScalar(o.userData.farbig ? 1.15 : 1.4); if (def.spectral) { o.material.transparent = true; o.material.opacity = 0.75; } } });
    const box = new THREE.Box3().setFromObject(body), size = box.getSize(new THREE.Vector3()); S.high = Math.max(size.y, 0.6); S.wide = Math.max(size.x, size.z); S.lift = def.flying ? 0.25 : 0;
    body.position.y = S.lift; S.body = body; S.disc.scale.set(Math.max(0.5, S.wide * 0.4), 1, Math.max(0.5, S.wide * 0.4)); S.sc.add(body);
  },
  draw(S, t) {
    const dt = Math.min(0.1, Math.max(0, t - (S.last || t))); S.last = t; S.held = Math.max(0, (S.held || 0) - dt); if (!S.held) this.spin += dt * 0.35;
    if (S.body) {
      const rig = S.u.view.rig; S.body.rotation.y = this.spin; if (S.lift) S.body.position.y = S.lift + 0.05 * Math.sin(t * 1.6);
      if (rig) { rig.moving = S.walk > 0; if (S.walk > 0) { S.walk -= dt; rig.phase += dt * 5.5; } Rig.update(S.u, t, dt); }
      const d = Math.max(S.high * 1.25, S.wide * 1.05) / (2 * Math.tan(14 * Math.PI / 180)) * this.zoom, y = S.lift + S.high * (this.zoom < 1 ? 0.5 + 0.5 * (1 - this.zoom) : 0.5); S.cam.position.set(0, y + d * 0.22, d); S.cam.lookAt(0, y, 0);
    }
    S.re.render(S.sc, S.cam);
  },
  move(k) {
    const S = this.now, rig = S && S.u && S.u.view.rig; if (!rig) return; if (k !== 'collapse' && rig.clip && rig.clip.name === 'collapse') rig.clip = null;
    if (k === 'walk') { S.walk = S.walk > 0 ? 0 : 4; return; } S.walk = 0; Rig.play(S.u, k === 'attack' ? rig.cfg.attack : k);
    if (k === 'collapse') tween(2.6, () => {}).then(() => { if (rig.clip && rig.clip.name === 'collapse') rig.clip = null; });      // rises again
  },
  stop() { const S = this.now; if (!S) return; this.now = null; S.sc.traverse(o => { if (o.isMesh && o.material && o !== S.disc) o.material.dispose(); }); S.re.dispose(); if (S.re.forceContextLoss) S.re.forceContextLoss(); }
};
