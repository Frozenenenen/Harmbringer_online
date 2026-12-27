// Minimap: full map drawn once from the precomputed floor colors (pixels are only
// written, never read), plus an overlay with places, army and view window.
const Minimap = {
  ZOOMS: [1, 2, 4, 8, 16],
  zoomIdx: 2,                  // start at 4x around the camera
  W: 340, H: 200,              // CSS size; the canvas uses twice the resolution
  init() {
    // Plain sRGB components 0..1 from the hex strings (THREE.Color would convert to linear).
    const hex = h => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
    const cols = FLOOR_KEYS.map(k => hex(DATA.floorTypes[k].color));
    const floor = game.world.floor;
    // Full-resolution map (1 pixel = 1 tile) for close zoom levels; pixels are only written.
    const full = this.full = document.createElement('canvas');
    full.width = WIDTH; full.height = HEIGHT;
    const fctx = full.getContext('2d'), img = fctx.createImageData(WIDTH, HEIGHT);
    for (let i = 0; i < floor.length; i++) {
      const c = cols[floor[i]], o = i * 4;
      img.data[o] = c.r * 255; img.data[o+1] = c.g * 255; img.data[o+2] = c.b * 255; img.data[o+3] = 255;
    }
    fctx.putImageData(img, 0, 0);
    // Averaged 4x4 version for the overview (avoids noisy downscaling).
    const K = 4, MW = Math.ceil(WIDTH / K), MH = Math.ceil(HEIGHT / K);
    const small = this.small = document.createElement('canvas');
    small.width = MW; small.height = MH;
    const sctx = small.getContext('2d'), simg = sctx.createImageData(MW, MH);
    for (let my = 0; my < MH; my++) for (let mx = 0; mx < MW; mx++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = my * K; y < Math.min(HEIGHT, my * K + K); y++) for (let x = mx * K; x < Math.min(WIDTH, mx * K + K); x++) {
        const c = cols[floor[y * WIDTH + x]]; r += c.r; g += c.g; b += c.b; n++;
      }
      const o = (my * MW + mx) * 4;
      simg.data[o] = r / n * 255; simg.data[o+1] = g / n * 255; simg.data[o+2] = b / n * 255; simg.data[o+3] = 255;
    }
    sctx.putImageData(simg, 0, 0);
    const cv = this.canvas = document.getElementById('miniMap');
    cv.width = this.W * 2; cv.height = this.H * 2;
    this.ctx = cv.getContext('2d');
    // Click or drag with the button held: the camera follows the mouse. The minimap window is frozen
    // while dragging, so it does not run away under the cursor.
    const moveTo = ev => {
      const rect = cv.getBoundingClientRect();
      const [q, r] = this.toTile((ev.clientX - rect.left) / rect.width * cv.width, (ev.clientY - rect.top) / rect.height * cv.height);
      game.view.cam.lookAtTile(Math.min(WIDTH - 1, Math.max(0, Math.round(q))), Math.min(HEIGHT - 1, Math.max(0, Math.round(r))), true);
      this.draw();
    };
    cv.addEventListener('pointerdown', ev => {
      if (game.mode !== 'world' && game.mode !== 'travel') return;
      if (ev.button === 2) {
        // Right button: grab the minimap itself and pan its window (when zoomed in).
        ev.preventDefault(); this.pan = { x: ev.clientX, y: ev.clientY };
        try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
        return;
      }
      if (ev.button !== 0 || game.mode !== 'world') return;
      this.panOffset = null;
      this.dragView = null; this.dragView = this.view();
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      moveTo(ev);
    });
    cv.addEventListener('pointermove', ev => {
      if (this.pan && (ev.buttons & 2)) {
        const rect = cv.getBoundingClientRect(), v = this.view(), k = cv.width / rect.width * v.scale;
        const dq = -(ev.clientX - this.pan.x) * k, dr = -(ev.clientY - this.pan.y) * k;
        this.pan = { x: ev.clientX, y: ev.clientY };
        if (this.mode === 'cursor') { const c = this.center || [v.x0 + cv.width * v.scale / 2, v.y0 + cv.height * v.scale / 2]; this.center = [c[0] + dq, c[1] + dr]; }
        else { const o = this.panOffset || [0, 0]; this.panOffset = [o[0] + dq, o[1] + dr]; }
        this.draw(); return;
      }
      if (this.dragView && (ev.buttons & 1) && game.mode === 'world') moveTo(ev);
    });
    cv.addEventListener('contextmenu', ev => ev.preventDefault());
    const end = ev => { this.pan = null; if (!this.dragView) return; this.dragView = null; try { cv.releasePointerCapture(ev.pointerId); } catch (e) {} this.draw(); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('wheel', ev => {
      ev.preventDefault();
      const rect = cv.getBoundingClientRect();
      this.zoom(ev.deltaY < 0 ? 1 : -1, [(ev.clientX - rect.left) / rect.width * cv.width, (ev.clientY - rect.top) / rect.height * cv.height]);
    }, { passive: false });
    document.getElementById('miniIn').onclick = () => this.zoom(1);
    document.getElementById('miniOut').onclick = () => this.zoom(-1);
    // Zoom mode: around the mouse position (the minimap keeps its own center) or around the camera.
    try { this.mode = localStorage.getItem('harmbringer_miniZoom') || 'camera'; } catch (e) { this.mode = 'camera'; }
    const mb = document.getElementById('miniMode');
    const label = () => { mb.textContent = this.mode === 'cursor' ? '⌖' : '◎'; mb.title = this.mode === 'cursor' ? 'Zoom auf die Mausposition (Klick: auf die Kamera)' : 'Zoom auf die Kamera (Klick: auf die Mausposition)'; };
    label();
    mb.onclick = () => { this.mode = this.mode === 'cursor' ? 'camera' : 'cursor'; this.center = null; this.panOffset = null; try { localStorage.setItem('harmbringer_miniZoom', this.mode); } catch (e) {} label(); this.draw(); };
  },
  zoom(step, at = null) {
    // Cursor mode: the tile under the mouse stays under the mouse.
    const before = at && this.mode === 'cursor' ? this.toTile(at[0], at[1]) : null;
    if (this.mode === 'cursor' && !this.center) { const v = this.view(); this.center = [v.x0 + this.canvas.width * v.scale / 2, v.y0 + this.canvas.height * v.scale / 2]; }
    this.zoomIdx = Math.min(this.ZOOMS.length - 1, Math.max(0, this.zoomIdx + step));
    if (before) {
      const z = this.ZOOMS[this.zoomIdx], cw = this.canvas.width, ch = this.canvas.height, scale = Math.max(WIDTH / cw, HEIGHT / ch) / z;
      this.center = [before[0] - at[0] * scale + cw * scale / 2, before[1] - at[1] * scale + ch * scale / 2];
    }
    document.getElementById('miniZoom').textContent = this.ZOOMS[this.zoomIdx] + '×';
    this.draw();
  },
  // Visible window in tile coordinates, centered on the camera pivot and kept inside the map.
  view() {
    if (this.dragView) return this.dragView;
    const z = this.ZOOMS[this.zoomIdx], cw = this.canvas.width, ch = this.canvas.height;
    // Tiles per canvas pixel: at 1x the whole map fits (letterboxed to the canvas aspect).
    const scale = Math.max(WIDTH / cw, HEIGHT / ch) / z;
    const vw = cw * scale, vh = ch * scale;
    let [pq, pr] = this.mode === 'cursor' && this.center ? this.center : game.view.cam.pivotTile();
    if (this.mode !== 'cursor' && this.panOffset) {
      // Panned with the right button; the offset is kept within the map so panning back reacts at once.
      const o = this.panOffset, cq = Math.min(Math.max(pq + o[0], vw / 2), WIDTH - vw / 2), cr = Math.min(Math.max(pr + o[1], vh / 2), HEIGHT - vh / 2);
      o[0] = cq - pq; o[1] = cr - pr; pq = cq; pr = cr;
    }
    if (this.mode === 'cursor' && this.center) { this.center[0] = Math.min(Math.max(this.center[0], vw / 2), WIDTH - vw / 2); this.center[1] = Math.min(Math.max(this.center[1], vh / 2), HEIGHT - vh / 2); [pq, pr] = this.center; }
    const x0 = vw >= WIDTH ? (WIDTH - vw) / 2 : Math.min(WIDTH - vw, Math.max(0, pq - vw / 2));
    const y0 = vh >= HEIGHT ? (HEIGHT - vh) / 2 : Math.min(HEIGHT - vh, Math.max(0, pr - vh / 2));
    return { x0, y0, scale, z };
  },
  toTile(px, py) { const v = this.view(); return [v.x0 + px * v.scale, v.y0 + py * v.scale]; },
  // Place symbols: circle = small (villages, small towns), square = medium, star = large cities;
  // the phylactery is a diamond. Within a shape the size grows with the garrison.
  initSymbols() {
    const shapeOf = n => n.type === 'PHYLACTERY' ? 'diamond' : n.size >= 64 ? 'star' : n.size >= 32 ? 'square' : 'circle';
    const RANGE = { circle: [3.5, 7], square: [5.5, 8.5], star: [10, 14], diamond: [8, 8] };
    const strength = n => Object.values(n.garrison || {}).reduce((a, b) => a + b, 0) + (n.type === 'VILLAGE' ? 0 : 8);
    const groups = {};
    for (const n of DATA.nodes) (groups[shapeOf(n)] = groups[shapeOf(n)] || []).push(n);
    this.symbols = {};
    for (const [shape, list] of Object.entries(groups)) {
      const vals = list.map(strength), lo = Math.min(...vals), hi = Math.max(...vals), [a, b] = RANGE[shape];
      for (const n of list) this.symbols[n.id] = { shape, size: a + (b - a) * (hi > lo ? (strength(n) - lo) / (hi - lo) : 0.5) };
    }
  },
  symbolPath(ctx, shape, x, y, r) {
    ctx.beginPath();
    if (shape === 'circle') ctx.arc(x, y, r, 0, Math.PI * 2);
    else if (shape === 'square') ctx.rect(x - r, y - r, 2 * r, 2 * r);
    else if (shape === 'diamond') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); }
    else for (let i = 0; i < 10; i++) {               // five-pointed star
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    if (shape === 'star') ctx.closePath();
  },
  draw() {
    if (!this.symbols) this.initSymbols();
    const ctx = this.ctx, cv = this.canvas, v = this.view();
    const sx = q => (q - v.x0) / v.scale, sy = r => (r - v.y0) / v.scale;
    const m = { ctx, cv, v, sx, sy };
    ctx.fillStyle = '#22364f'; ctx.fillRect(0, 0, cv.width, cv.height);
    // Base map: averaged overview when far out, crisp tiles when close.
    const useFull = v.z >= 4, src = useFull ? this.full : this.small, k = useFull ? 1 : 4;
    ctx.imageSmoothingEnabled = !useFull;
    ctx.drawImage(src, 0, 0, src.width, src.height, sx(0), sy(0), src.width * k / v.scale, src.height * k / v.scale);
    if (Blight.sig) { ctx.imageSmoothingEnabled = true; const o = Blight.overlay; ctx.drawImage(o, 0, 0, o.width, o.height, sx(0), sy(0), o.width * 4 / v.scale, o.height * 4 / v.scale); }
    if (Fow.sig && !Fow.off) { ctx.imageSmoothingEnabled = true; const o = Fow.overlay; ctx.drawImage(o, 0, 0, o.width, o.height, sx(0), sy(0), o.width * FOW.K / v.scale, o.height * FOW.K / v.scale); }
    this.drawRoutes(m); this.drawPlaces(m); this.drawArmies(m); this.drawCamera(m);
  },
  // Ley lines, orders of the expeditions, war parties.
  drawRoutes(m) {
    const { ctx, sx, sy } = m;
    // Ley lines between active ley nodes (barrow to every open seat).
    const ley = Pantheons.leyNodes();
    ctx.strokeStyle = 'rgba(170,110,230,0.85)'; ctx.lineWidth = 3;
    for (const n of ley.slice(1)) { ctx.beginPath(); ctx.moveTo(sx(PHYLACTERY.q), sy(PHYLACTERY.r)); ctx.lineTo(sx(n.q), sy(n.r)); ctx.stroke(); }
    // Expeditions and orders: violet dots, dashed lines to the ordered target.
    for (const a of Expeditions.all()) {
      const x = sx(a.node.q + (a.id === 'lich' ? 0 : 3)), y = sy(a.node.r + (a.id === 'lich' ? 0 : 3));
      if (a.order) { const t = NODE_BY_ID[a.order]; ctx.strokeStyle = '#b07ae0'; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(sx(t.q), sy(t.r)); ctx.stroke(); ctx.setLineDash([]); }
    }
    // War parties: a faction-colored triangle and a dashed line to their target.
    for (const p of Raids.list()) {
      if (!Campaign.revealedAt(Math.round(p.q), Math.round(p.r))) continue;
      const t = NODE_BY_ID[p.targetId], x = sx(p.q), y = sy(p.r);
      ctx.strokeStyle = DATA.factions[p.faction].color; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(sx(t.q), sy(t.r)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = DATA.factions[p.faction].color; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x + 10, y + 7); ctx.lineTo(x - 10, y + 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (this.highlight === p.faction) { const k = 0.5 + 0.5 * Math.sin(performance.now() / 160); ctx.strokeStyle = `rgba(255,236,150,${0.35 + 0.65 * k})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 16 + 6 * k, 0, Math.PI * 2); ctx.stroke(); }
    }
  },
  drawPlaces(m) {
    const { ctx, cv, v, sx, sy } = m;
    // Places: dots, names when zoomed in.
    ctx.font = '22px "IM Fell English", Georgia, serif';
    ctx.textAlign = 'center';
    for (const node of DATA.nodes) {
      const x = sx(node.q), y = sy(node.r);
      if (x < -40 || y < -40 || x > cv.width + 40 || y > cv.height + 40) continue;
      const rev = Campaign.isRevealed(node), village = node.type === 'VILLAGE';
      if (!rev) continue;                                   // fog of war: unknown places are not on the map
      ctx.globalAlpha = Campaign.inSight(node) ? 1 : 0.6;
      const sym = this.symbols[node.id], rad = sym.size * (v.z >= 4 ? 1.4 : 1);
      ctx.fillStyle = rev ? DATA.factions[Campaign.owner(node)].color : '#888';
      ctx.strokeStyle = rev && node.special ? '#e0b830' : '#2b2116'; ctx.lineWidth = rev && node.special ? 3 : 2;
      this.symbolPath(ctx, sym.shape, x, y, rad); ctx.fill(); ctx.stroke();
      if (this.highlight && Campaign.owner(node) === this.highlight) {
        const k = 0.5 + 0.5 * Math.sin(performance.now() / 160);
        ctx.strokeStyle = `rgba(255,236,150,${0.35 + 0.65 * k})`; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y, rad + 6 + 6 * k, 0, Math.PI * 2); ctx.stroke();
      }
      if (rev && (village ? v.z >= 8 : v.z >= 2)) {
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(233,223,196,.9)'; ctx.fillStyle = '#2b2116';
        ctx.strokeText(node.name, x, y - rad - 6); ctx.fillText(node.name, x, y - rad - 6);
      }
      ctx.globalAlpha = 1;
    }
  },
  drawArmies(m) {
    const { ctx, sx, sy } = m;
    // Own armies, drawn last so they stay on top: the Lich as a crowned shield, expeditions as
    // shields with a skull, all in undead violet with a gold rim and a short name; garrisons as small shields.
    const shieldAt = (x, y, r, fill, rim, glyph, label, active) => {
      ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.9); ctx.lineTo(x + r, y - r * 0.9); ctx.lineTo(x + r, y + r * 0.1);
      ctx.quadraticCurveTo(x + r * 0.8, y + r * 0.9, x, y + r * 1.25); ctx.quadraticCurveTo(x - r * 0.8, y + r * 0.9, x - r, y + r * 0.1); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = active ? 4 : 2.5; ctx.strokeStyle = rim; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(r * 1.1)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(glyph, x, y + r * 0.1);
      if (label) { ctx.font = 'bold 18px Georgia, serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(label, x, y - r * 1.6); ctx.fillStyle = '#f2e6cf'; ctx.fillText(label, x, y - r * 1.6); }
      ctx.textBaseline = 'alphabetic';
    };
    for (const [id, g] of Object.entries(Stranded.all())) {
      const n = NODE_BY_ID[id]; if (!n || !g.length) continue;
      shieldAt(sx(n.q) - 14, sy(n.r) + 12, 9, '#6a6a6a', '#c9a227', '?', '', false);
    }
    for (const [id, g] of Object.entries(Garrisons.all())) {
      const n = NODE_BY_ID[id]; if (!n || !g.length) continue;
      shieldAt(sx(n.q) + 14, sy(n.r) + 12, 8, '#3a1e52', '#c9a227', '', '', false);
    }
    const ev = game.view.expViews || {};
    for (const e of Expeditions.list()) {
      const pos = ev[e.id] ? ev[e.id].group.position : null, n = NODE_BY_ID[e.nodeId];
      const [eq, er] = pos ? worldToHex(pos.x, pos.z) : [n.q, n.r];
      shieldAt(sx(eq), sy(er), 15, DATA.factions.UNDEAD.color, '#c9a227', '☠', DATA.units[e.leader].name, UI.activeArmy === e.id);
    }
    const [aq, ar] = worldToHex(game.view.army.position.x, game.view.army.position.z);
    shieldAt(sx(aq), sy(ar), 18, '#5a2d82', '#f0c840', '♛', Expeditions.list().length ? 'Lich' : '', (UI.activeArmy || 'lich') === 'lich');
  },
  drawCamera(m) {
    const { ctx, sx, sy } = m;
    // Camera: an open view cone from the camera position toward the pivot, opening by the
    // horizontal field of view, so the viewing direction is visible at any zoom.
    const cam = game.view.cam, camera = game.view.camera;
    const [pq, pr] = cam.pivotTile();
    const fx = -Math.sin(cam.yaw) / COL_SPACING, fz = -Math.cos(cam.yaw) / ROW_SPACING;   // forward in tile units
    const flen = Math.hypot(fx, fz), dx = fx / flen, dy = fz / flen;
    const half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect);
    const px = sx(pq), py = sy(pr), back = 22, len = 64;
    const ax = px - dx * back, ay = py - dy * back;                 // apex behind the pivot
    const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const [lx, ly] = rot(dx, dy, -half), [rx, ry] = rot(dx, dy, half);
    ctx.lineJoin = 'round';
    for (const [w, c] of [[6, 'rgba(43,33,22,.85)'], [3, '#f4ecd6']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(ax + lx * len, ay + ly * len); ctx.lineTo(ax, ay); ctx.lineTo(ax + rx * len, ay + ry * len); ctx.stroke();
    }
    ctx.fillStyle = '#f4ecd6'; ctx.strokeStyle = '#2b2116'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
};

