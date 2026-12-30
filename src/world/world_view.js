// =============================================================================
// World view: node pillars, labels, army figure, selection
// =============================================================================
const WorldView = {
  init() {
    const v = game.view;
    const pillarGeo = new THREE.CylinderGeometry(0.7, 1.0, 1, 8);
    pillarGeo.translate(0, 0.5, 0);            // base at y = 0, scaled in height
    v.nodeViews = {};
    for (const node of DATA.nodes) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, fog: false, depthWrite: false });
      const pillar = new THREE.Mesh(pillarGeo, mat);
      const p = hexToWorld(node.q, node.r);
      pillar.position.set(p.x, game.world.surfaceAt(p.x, p.z), p.z);
      pillar.position.y = Math.max(pillar.position.y, HEX.waterLevel);
      pillar.userData.nodeId = node.id;
      const el = document.createElement('div');
      el.className = 'nodeLabel';
      el.addEventListener('click', ev => { ev.stopPropagation(); if (game.mode === 'world') UI.selectNode(node.id); });
      el.addEventListener('mouseenter', () => { game.hoverNodeId = node.id; });
      el.addEventListener('mouseleave', () => { if (game.hoverNodeId === node.id) game.hoverNodeId = null; });
      const label = new CSS2DObject(el);
      pillar.add(label);
      v.worldRoot.add(pillar);
      // The place itself is drawn by Settlements (all places merged into two meshes); the invisible pillar stays as click target.
      const fr = Settlements.radius(node);
      label.position.y = (3 + fr * 0.3) / 8;          // the pillar parent is scaled by 8 in height
      v.nodeViews[node.id] = { pillar, label, el };
    }
    // Army figure: a violet Lich-like shape until the painted Lich figure is loaded (WorldFigure).
    const fig = new THREE.Group();
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(2.4), new THREE.MeshStandardMaterial({ color: 0x5a2d82, emissive: 0x2a0f45, roughness: 0.5, flatShading: true }));
    body.scale.y = 1.6; body.position.y = 4.2;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.25, 6, 12), new THREE.MeshStandardMaterial({ color: 0xc9a227, emissive: 0x3a2a00 }));
    crown.rotation.x = Math.PI / 2; crown.position.y = 8.4;
    fig.add(body, crown);
    v.army = fig;
    v.armyBody = body;
    v.worldRoot.add(fig);
    WorldFigure.make('lich', 7).then(f => { if (!f || v.army !== fig) return; fig.remove(body, crown); fig.add(f); v.armyBody = null; });
    this.placeArmy();
    this.refresh();
  },
  placeArmy() {
    // Stands one tile south-east of the node so the pillar does not hide it.
    const n = Campaign.armyNode(), [q, r] = neighbor(n.q, n.r, 2), p = hexToWorld(q, r);
    game.view.army.position.set(p.x, game.world.groundAt(p.x, p.z), p.z);
  },
  // Update pillar colors, heights and labels from the campaign state.
  refresh() {
    Settlements.sync(); for (const n of DATA.nodes) Settlements.setFlag(n, Campaign.isRevealed(n) ? Campaign.owner(n) : null); Settlements.flushFlags();
    for (const node of DATA.nodes) {
      const nv = game.view.nodeViews[node.id];
      const revealed = Campaign.isRevealed(node);
      const owner = Campaign.owner(node);
      const village = node.type === 'VILLAGE';
      // The pillar is only an invisible click target now, as wide as the place.
      const fr = Settlements.radius(node);
      nv.pillar.material.visible = false;
      nv.pillar.scale.set(fr * 0.8, 8, fr * 0.8);
      nv.el.classList.toggle('village', village); nv.el.classList.toggle('own', revealed && owner === 'UNDEAD'); nv.el.style.setProperty('--fac', revealed ? DATA.factions[owner].color : '#51607a');
      nv.known = revealed; nv.el.style.display = revealed ? '' : 'none';
      nv.el.classList.toggle('faded', revealed && !Campaign.inSight(node));
      nv.el.textContent = revealed ? node.name + (node.special ? ' ★' : '') + (Song.marked(node) ? ' ♪' : '') + (node !== PHYLACTERY && Pantheons.isLeyNode(node) ? ' ✦' : '') + (TrueName.marked(node) ? ' ❖' : '') + (Garrisons.of(node).length ? ` 🛡${Garrisons.of(node).length}` : '') : '';
      nv.el.classList.toggle('unknown', !revealed);
      const dg = revealed ? Campaign.danger(node) : null;
      nv.el.dataset.danger = dg || '';
      // Light pillars over a pantheon seat: one per living member (they go out as members fall).
      const pid = Pantheons.memberOf(node);
      if (pid && DATA.pantheons[pid].seat === node.id) {
        if (!nv.ley) {
          nv.ley = []; const mat = new THREE.MeshBasicMaterial({ color: 0xc8a0ff, transparent: true, opacity: 0.55, fog: false, depthWrite: false });
          const n = DATA.pantheons[pid].members.length - 1;
          for (let i = 0; i < n; i++) {
            const m = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 60, 6), mat), a = i / n * Math.PI * 2;
            m.position.set(nv.pillar.position.x + Math.cos(a) * 6, nv.pillar.position.y + 30, nv.pillar.position.z + Math.sin(a) * 6);
            game.view.worldRoot.add(m); nv.ley.push(m);
          }
        }
        const alive = Pantheons.living(pid).filter(m => m !== node.id).length;
        nv.ley.forEach((m, i) => { m.visible = revealed && !Pantheons.assimilated(pid) && i < alive; });
      }
      nv.el.classList.toggle('selected', UI.selectedNode === node.id);
    }
  },
  setVisible(on) {
    game.view.worldRoot.visible = on; for (const id in game.view.nodeViews) game.view.nodeViews[id].label.visible = on;
    for (const id in game.view.raidViews || {}) game.view.raidViews[id].label.visible = on;
    for (const id in game.view.expViews || {}) { game.view.expViews[id].label.visible = on; game.view.expViews[id].group.visible = on; }
    if (on) { this.updateLabels(); Raids.syncView(); }
  },
  // Village labels only near the camera pivot (or when selected); larger places always show.
  updateLabels() {
    const [pq, pr] = game.view.cam.pivotTile();
    // Labels hidden in the fog would float above the horizon in flat views: cut them off where the fog is ~95 %.
    const v = game.view, maxDist = 0.97 / v.scene.fog.density;
    for (const node of DATA.nodes) {
      const nv = v.nodeViews[node.id];
      const inFog = nv.known === false || nv.pillar.position.distanceTo(v.camera.position) > maxDist;
      nv.pillar.visible = !inFog;
      if (node.type !== 'VILLAGE') { nv.label.visible = !inFog; continue; }
      nv.label.visible = !inFog && (UI.selectedNode === node.id || hexDistance(node.q, node.r, pq, pr) <= VILLAGE_LABEL_DISTANCE);
    }
  }
};

