// Big date in the middle of the screen while the army marches.
const TravelClock = {
  el() {
    let e = document.getElementById('travelClock');
    if (!e) { e = document.createElement('div'); e.id = 'travelClock'; document.body.appendChild(e); }
    return e;
  },
  // Shows hours (solo journey, unit 'h') or days (march of several armies, unit 'd').
  show(total, unit = 'h') { this.unit = unit; const e = this.el(); e.style.display = 'block'; this.update(0, total); },
  update(done, total) {
    const c = game.campaign, left = total - done, h = this.unit === 'h';
    const leftTxt = left <= 0 ? 'Ankunft' : h ? (left >= 24 ? `noch ${Math.floor(left / 24)} T. ${left % 24} Std.` : `noch ${left} Std.`) : `noch ${left} ${left === 1 ? 'Tag' : 'Tage'}`;
    this.el().innerHTML = `<div class="tcDate">${Campaign.dateString(c.dayCount)}</div>
      <div class="tcDays">${Campaign.hour()} Uhr · ${TIMES[Campaign.timeIndex(Campaign.hour())].name} · ${leftTxt}</div>
      <div class="tcBar"><div style="width:${total ? done / total * 100 : 100}%"></div></div><div class="tcHint">Leertaste halten: schneller</div>`;
  },
  hide() { this.el().style.display = 'none'; }
};
// Continues an interrupted journey after a won encounter.
function resumeTravel() {
  const c = game.campaign, t = c.travel && NODE_BY_ID[c.travel.targetId];
  if (!t) { c.travel = null; return; }
  const a = hexToWorld(...neighbor(Campaign.armyNode().q, Campaign.armyNode().r, 2)), b = hexToWorld(...neighbor(t.q, t.r, 2));
  game.view.army.position.set(a.x + (b.x - a.x) * c.travel.at, 0, a.z + (b.z - a.z) * c.travel.at);
  startTravel(t, c.travel);
}

