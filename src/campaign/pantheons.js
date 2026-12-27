// =============================================================================
// Pantheons and ley lines (DATA.pantheons, DATA.ley)
// =============================================================================
const LEY = DATA.ley;
const Pantheons = {
  regionOf: {},           // node id -> pantheon id (nearest member within LEY.regionRadius)
  init() {
    const members = Object.entries(DATA.pantheons).flatMap(([id, p]) => p.members.map(m => [id, NODE_BY_ID[m]]));
    for (const n of DATA.nodes) {
      let best = null, bd = Infinity;
      for (const [id, m] of members) { const d = hexDistance(n.q, n.r, m.q, m.r); if (d < bd) { bd = d; best = id; } }
      if (best && bd <= LEY.regionRadius) this.regionOf[n.id] = best;
    }
  },
  living(pid) { return DATA.pantheons[pid].members.filter(m => !Campaign.isConquered(NODE_BY_ID[m])); },
  assimilated(pid) { return this.living(pid).length === 0; },
  regionAssimilated(node) { const pid = this.regionOf[node.id]; return !!pid && this.assimilated(pid); },
  // Factions whose pantheon has fallen (their places weaken, they send no parties).
  fallenFaction(f) { return Object.keys(DATA.pantheons).some(pid => DATA.pantheons[pid].factions.includes(f) && this.assimilated(pid)); },
  memberOf(node) { return Object.keys(DATA.pantheons).find(pid => DATA.pantheons[pid].members.includes(node.id)); },
  // Active ley nodes: the barrow and the seats of assimilated pantheons.
  leyNodes() { const c = game.campaign; return [PHYLACTERY, ...Object.keys(DATA.pantheons).filter(pid => this.assimilated(pid) && (c.portals || {})[DATA.pantheons[pid].seat]).map(pid => NODE_BY_ID[DATA.pantheons[pid].seat])]; },
  // An assimilated seat without a portal yet (the Lich must raise it there).
  portalPossible(node) {
    const pid = this.memberOf(node), c = game.campaign;
    return !!pid && DATA.pantheons[pid].seat === node.id && this.assimilated(pid) && !(c.portals || {})[node.id];
  },
  portalBlocker() { const c = game.campaign; return Object.entries(LEY.portalCost).find(([k, v]) => (c.resources[k] || 0) < v) ? 'Zu wenig Mittel' : null; },
  buildPortal(node) {
    const c = game.campaign;
    if (!this.portalPossible(node) || this.portalBlocker() || game.mode !== 'world') return;
    for (const [k, v] of Object.entries(LEY.portalCost)) c.resources[k] -= v;
    Campaign.advanceDays(LEY.portalDays);
    (c.portals = c.portals || {})[node.id] = true;
    UI.toast(`Portal in ${node.name} errichtet: Ley-Sprung möglich.`, 5, 'world');
    Narrator.say(`In ${node.name} reißt der Lich die Erde auf. Die Ley-Linie, die hier zutage tritt, gehorcht nun ihm.`);
    SaveGame.save(); WorldView.refresh(); UI.updateHeader(); UI.renderInfo();
  },
  isLeyNode(node) { return this.leyNodes().includes(node); },
  canJump() {
    const c = game.campaign;
    return Object.entries(LEY.jumpCost).every(([k, v]) => (c.resources[k] || 0) >= v);
  },
  async jump(target) {
    const c = game.campaign;
    if (game.mode !== 'world' || !this.canJump()) return;
    for (const [k, v] of Object.entries(LEY.jumpCost)) c.resources[k] -= v;
    c.prevNodeId = c.nodeId; c.nodeId = target.id; c.travel = null;
    Campaign.advanceDays(LEY.jumpDays);
    Campaign.healAtPhylactery();
    WorldView.placeArmy(); WorldView.refresh();
    game.view.cam.lookAtTile(target.q, target.r);
    UI.closeModal(); UI.selectNode(target.id); UI.updateHeader(); SaveGame.save();
    UI.toast(`Ley-Sprung nach ${target.name}.`);
  },
  openJump() {
    if (Coop.guestBlocked('Der Ley-Sprung')) return; 
    const here = Campaign.armyNode(), cost = Object.entries(LEY.jumpCost).map(([k, v]) => `${v} ${RESOURCE_NAMES[k]}`).join(', ');
    const c = game.campaign, short = Object.entries(LEY.jumpCost).filter(([k, v]) => (c.resources[k] || 0) < v).map(([k, v]) => `${v - (c.resources[k] || 0)} ${RESOURCE_NAMES[k]}`);
    const rows = this.leyNodes().filter(n => n !== here).map(n => `<p><button data-ley="${n.id}" ${short.length ? 'disabled' : ''}>${esc(n.name)}</button></p>`).join('');
    // Why the other seats are not (yet) jump targets.
    const why = Object.entries(DATA.pantheons).map(([pid, P]) => {
      const seat = NODE_BY_ID[P.seat]; if (!seat || this.leyNodes().includes(seat)) return '';
      const live = this.living(pid).length;
      return `<li>${esc(seat.name)} (${esc(P.name)}): ${live ? `noch ${live} ${live === 1 ? 'Mitglied' : 'Mitglieder'} unbesiegt` : 'Portal fehlt – dort mit dem Lich „Portal errichten“'}</li>`;
    }).filter(Boolean).join('');
    UI.modal(`${Art.banner('ley')}<h2>Ley-Sprung</h2><p class="small">Von ${esc(here.name)} über die Ley-Linien zu einem anderen aktiven Ley-Knoten: ${LEY.jumpDays} Tag, ${cost}. Aktiv sind das Hügelgrab und die Sitze gestürzter Pantheons mit Portal.</p>
      ${short.length ? `<p class="warnline" style="color:var(--blood)">Es fehlen: ${short.join(', ')}.</p>` : ''}
      ${rows || '<p class="small">Noch kein anderer Ley-Knoten aktiv.</p>'}
      ${why ? `<h3>Noch nicht erreichbar</h3><ul class="small">${why}</ul>` : ''}`, [{ label: 'Schließen', primary: true, action: () => {} }]);
    document.querySelectorAll('[data-ley]').forEach(b => b.onclick = () => this.jump(NODE_BY_ID[b.dataset.ley]));
  },
  infoRow(node) {
    const pid = this.regionOf[node.id]; if (!pid) return '';
    const P = DATA.pantheons[pid], live = this.living(pid), n = P.members.length;
    const state = live.length ? `${n - live.length} von ${n} Mitgliedern besiegt${node.id === P.seat ? ' · Heimvorteil am Sitz' : ''}` : `assimiliert – sicher vor Trupps${node.id === P.seat ? ((game.campaign.portals || {})[P.seat] ? ' · Portal steht' : ' · Portal fehlt noch') : ''}`;
    const extra = this.memberOf(node) ? (node.id === P.seat ? ' · <b>Sitz</b> (Ley-Knoten)' : ' · Mitglied') : '';
    return `<tr><td>Pantheon</td><td>${Art.has('pantheon', pid) ? `<img class="sealPic" src="${Art.url('pantheon', pid)}" alt="">` : ''}${esc(P.name)}${extra}<br><span class="small">${state}</span></td></tr>`;
  }
};

