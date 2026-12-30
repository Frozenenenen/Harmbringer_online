// =============================================================================
// Retrospect: the campaign drawn again on an old map, day by day (chronicle and end window).
// c.trail: { d: day, id: place, lost?: true }, written when a place falls or is lost again.
// =============================================================================
const Retrospect = {
  SECONDS: 14,                 // the whole campaign, however long it was
  note(id, lost) { const c = game.campaign; (c.trail = c.trail || []).push(lost ? { d: c.dayCount, id, lost: true } : { d: c.dayCount, id }); },
  // Older saves and places taken by a second player only have the day of conquest.
  events() {
    const c = game.campaign, T = (c.trail || []).filter(e => NODE_BY_ID[e.id]), have = new Set(T.map(e => e.id));
    for (const [id, d] of Object.entries(c.conqueredDay || {})) if (!have.has(id) && NODE_BY_ID[id] && id !== PHYLACTERY.id) T.push({ d, id });
    return T.map((e, i) => [e, i]).sort((a, b) => a[0].d - b[0].d || a[1] - b[1]).map(x => x[0]);
  },
  open(back) {
    const E = this.events(), c = game.campaign, last = Math.max(1, c.dayCount);
    UI.modal(`<h2>Der Zug des Lichs</h2>${E.length ? `<canvas id="rtMap" width="1200" height="640"></canvas>
      <div class="rtBar"><button id="rtPlay" title="Abspielen oder anhalten">▶</button><input id="rtDay" type="range" min="0" max="${last}" step="0.05" value="0" aria-label="Tag"></div>
      <p id="rtText"></p>${this.sums(E)}` : '<p>Noch ist kein Ort gefallen. Der Lich sitzt in seinem Grab und hat viel vor.</p>'}`,
      [{ label: back ? 'Zurück' : 'Schließen', primary: true, keepOpen: !!back, action: () => { this.stop(); if (back) back(); } }]);
    $('modalBody').classList.add('wide'); if (!E.length) return;
    this.E = E; this.last = last; this.frame = this.crop(E); this.ground = this.paper(); this.day = 0;
    $('rtDay').oninput = () => { this.stop(); this.show(+$('rtDay').value); };
    $('rtPlay').onclick = () => this.timer ? this.stop() : this.play();
    this.show(0); this.play();
  },
  play() {
    if (this.day >= this.last) this.day = 0;
    let t = performance.now(); $('rtPlay').textContent = '❚❚';
    const step = now => {
      if (!$('rtMap')) { this.timer = 0; return; }                       // the window was closed
      this.show(Math.min(this.last, this.day + Math.max(0, Math.min(200, now - t)) / 1000 * this.last / this.SECONDS)); t = now;
      this.timer = this.day < this.last ? requestAnimationFrame(step) : 0; if (!this.timer) this.stop();
    };
    this.timer = requestAnimationFrame(step);
  },
  stop() { cancelAnimationFrame(this.timer); this.timer = 0; if ($('rtPlay')) $('rtPlay').textContent = '▶'; },
  // The part of the land the campaign saw, in tiles.
  crop(E) {
    const P = [PHYLACTERY, ...E.map(e => NODE_BY_ID[e.id])], q = P.map(n => n.q), r = P.map(n => n.r), mid = a => (Math.min(...a) + Math.max(...a)) / 2;
    const k = Math.min(Math.max((Math.max(...q) - Math.min(...q) + 160) / 1200, (Math.max(...r) - Math.min(...r) + 160) / 640, 0.3), WIDTH / 1200, HEIGHT / 640);
    const inside = (m, size, all) => Math.min(Math.max(0, m - size / 2), all - size);
    return { k, q: inside(mid(q), 1200 * k, WIDTH), r: inside(mid(r), 640 * k, HEIGHT) };
  },
  at(n) { const f = this.frame; return [(n.q - f.q) / f.k, (n.r - f.r) / f.k]; },
  // The colors of the land, bleached to an old map; drawn once.
  paper() {
    const cv = document.createElement('canvas'), f = this.frame; cv.width = 1200; cv.height = 640; const x = cv.getContext('2d');
    x.drawImage(Minimap.full, f.q, f.r, 1200 * f.k, 640 * f.k, 0, 0, 1200, 640);
    x.fillStyle = 'rgba(236,222,186,.62)'; x.fillRect(0, 0, 1200, 640);
    const g = x.createRadialGradient(600, 320, 260, 600, 320, 720); g.addColorStop(0, 'rgba(70,45,15,0)'); g.addColorStop(1, 'rgba(70,45,15,.5)'); x.fillStyle = g; x.fillRect(0, 0, 1200, 640);
    return cv;
  },
  show(day) {
    this.day = day; const cv = $('rtMap'), x = cv.getContext('2d'), E = this.E.filter(e => e.d <= day), now = E[E.length - 1], held = new Map(); for (const e of E) held.set(e.id, !e.lost);
    $('rtDay').value = day; x.drawImage(this.ground, 0, 0); if (!Minimap.symbols) Minimap.initSymbols();
    this.trail(x, E, day); this.places(x, held);
    const n = now && NODE_BY_ID[now.id], fresh = n && day - now.d < this.last / this.SECONDS;
    if (fresh) { const [px, py] = this.at(n), a = (day - now.d) / (this.last / this.SECONDS); x.strokeStyle = now.lost ? `rgba(170,30,20,${1 - a})` : `rgba(90,45,130,${1 - a})`; x.lineWidth = 4; x.beginPath(); x.arc(px, py, 10 + 34 * a, 0, Math.PI * 2); x.stroke(); }
    const d = Math.floor(day), taken = [...held.values()].filter(Boolean).length;
    $('rtText').innerHTML = `<b>Tag ${d + 1}</b> · ${Campaign.dateString(d)} · ${taken} ${taken === 1 ? 'Ort' : 'Orte'} im Besitz${n ? ` · zuletzt <b>${esc(n.name)}</b> ${now.lost ? 'verloren' : 'erobert'}` : ''}`;
  },
  // The way from place to place; the newest leg grows, old legs fade.
  trail(x, E, day) {
    const W = [PHYLACTERY, ...E.filter(e => !e.lost).map(e => NODE_BY_ID[e.id])]; x.lineCap = x.lineJoin = 'round';
    for (let i = 1; i < W.length; i++) {
      const [ax, ay] = this.at(W[i - 1]), [bx, by] = this.at(W[i]), bend = (i % 2 ? 1 : -1) * 0.09, mx = (ax + bx) / 2 - (by - ay) * bend, my = (ay + by) / 2 + (bx - ax) * bend, age = W.length - 1 - i;
      x.strokeStyle = `rgba(74,32,112,${Math.max(0.28, 0.95 - age * 0.06)})`; x.lineWidth = Math.max(2, 5 - age * 0.3); x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx, my, bx, by); x.stroke();
    }
  },
  // Taken places violet with their names, the other known ones pale; big ones are named first, nothing overlaps.
  places(x, held) {
    const boxes = [], L = DATA.nodes.filter(n => held.has(n.id) || Campaign.isRevealed(n)), rank = n => (n === PHYLACTERY ? 1000 : 0) + (held.get(n.id) ? 200 : 0) + (n.size || 0);
    for (const n of L) {
      const [px, py] = this.at(n), s = Minimap.symbols[n.id], own = held.get(n.id) || n === PHYLACTERY; x.globalAlpha = own ? 1 : held.has(n.id) ? 0.9 : 0.4;
      x.fillStyle = own ? '#5a2d82' : DATA.factions[n.faction].color; x.strokeStyle = own ? '#f0e2b8' : '#2b2116'; x.lineWidth = own ? 2.5 : 1; Minimap.symbolPath(x, s.shape, px, py, s.size * (own ? 1.15 : 0.8)); x.fill(); x.stroke();
    }
    x.globalAlpha = 1; x.font = '21px "IM Fell English", Georgia, serif'; x.textAlign = 'center';
    for (const n of L.filter(n => held.has(n.id) || n === PHYLACTERY).sort((a, b) => rank(b) - rank(a))) {
      const [px, py] = this.at(n), w = x.measureText(n.name).width / 2 + 3, y = py - Minimap.symbols[n.id].size - 7, b = [px - w, y - 18, px + w, y + 5];
      if (boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue; boxes.push(b);
      x.lineWidth = 4; x.strokeStyle = 'rgba(240,230,202,.92)'; x.fillStyle = held.get(n.id) === false ? '#8a2418' : '#2b2116'; x.strokeText(n.name, px, y); x.fillText(n.name, px, y);
    }
  },
  // Below the map: who lost most, and which undead made themselves a name.
  sums(E) {
    const by = {}; for (const e of E) if (!e.lost) { const f = NODE_BY_ID[e.id].faction; by[f] = (by[f] || 0) + 1; }
    const F = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4), D = Object.entries(game.campaign.deeds || {}).filter(([t, d]) => DATA.units[t] && d.slain).sort((a, b) => b[1].slain - a[1].slain).slice(0, 4), lost = E.filter(e => e.lost).length;
    return `<div class="rtSums"><div><h3>Wen es traf</h3>${F.map(([f, n]) => `<p>${Art.crest(f, 22) || ''} <b>${esc(DATA.factions[f].name)}</b>: ${n} ${n === 1 ? 'Ort' : 'Orte'}</p>`).join('')}${lost ? `<p class="small">Wieder verloren: ${lost}</p>` : ''}</div>
      ${D.length ? `<div><h3>Wer es tat</h3>${D.map(([t, d]) => `<div class="deedRow">${portraitHtml(t, DATA.units[t])}<span><b>${esc(DATA.units[t].name)}</b><br><span class="small">${d.slain} erschlagen${Deeds.title(t) ? `, ${Deeds.title(t)}` : ''}</span></span></div>`).join('')}</div>` : ''}</div>`;
  },
};
