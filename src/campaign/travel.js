// Journey: the figure glides along the road, the camera follows. Every travel day may bring a
// random encounter (DATA.encounters); the battle happens on the road and the journey goes on afterwards.
async function startTravel(target, resume = null) {
  // Coop guest: travelling = an order for his army and "Los".
  if (Coop.role === 'guest') { Coop.cmd({ op: 'order', target: target.id }); Coop.cmd({ op: 'go' }); UI.toast(`Befehl: nach ${target.name}.`, 3, false); return; }
  const c = game.campaign, from = Campaign.armyNode();
  if (target.id === from.id || (game.mode !== 'world' && !resume)) return;
  const days = Campaign.travelDays(from, target), hours = Campaign.travelHours(from, target);
  Narrator.hint(`Nebel des Krieges: Land, das noch kein Toter gesehen hat, liegt im Dunkeln. Armee, Expeditionen, Hügelgrab und eroberte Orte sehen ${REVEAL_DISTANCE} Felder weit (Leichenhunde, Geister und Totenlichter weiter). Einmal Gesehenes bleibt auf der Karte – was dort geschieht, seht ihr nur in Sichtweite.`, 'fow');
  game.mode = 'travel';
  UI.renderInfo();
  const a = hexToWorld(...neighbor(from.q, from.r, 2)), b = hexToWorld(...neighbor(target.q, target.r, 2));
  const fig = game.view.army, cam = game.view.cam;
  // Where the encounter happens (fraction of the road), decided up front.
  const plan = resume ? null : Campaign.rollEncounter(from, target, days);
  const k0 = resume ? resume.at : 0, k1 = plan ? plan.at : 1;
  // Hours of this leg: up to the ambush, the rest of an interrupted journey, or the whole way.
  const hoursSoFar = plan ? Math.max(1, Math.round(hours * plan.at)) : 0;
  const legHours = plan ? hoursSoFar : resume ? (resume.hoursLeft ?? resume.daysLeft * 24) : hours;
  cam.follow = fig;
  // Constant march; the clock runs hour by hour (every midnight: raids move, buildings grow).
  let counted = 0;
  // The clock shows the whole journey, so an ambush halfway is not given away by the bar.
  const shownHours = resume ? legHours : hours;
  TravelClock.show(shownHours);
  await tween(Math.max(1.5, legHours / 24 * DAY_SECONDS), k => {
    const t = k0 + (k1 - k0) * k;
    fig.position.x = a.x + (b.x - a.x) * t;
    fig.position.z = a.z + (b.z - a.z) * t;
    fig.position.y = game.world.groundAt(fig.position.x, fig.position.z);
    const d = Math.min(legHours, Math.floor(k * legHours + 1e-6));
    if (d > counted) { Campaign.advanceHours(d - counted); counted = d; UI.updateHeader(); TravelClock.update(counted, shownHours); }
  }, true);
  if (counted < legHours) Campaign.advanceHours(legHours - counted);
  TravelClock.hide();
  UI.updateHeader();
  cam.follow = null;
  if (plan) {
    // Ambush on the road: the days so far have passed, then the battle. Victory continues the journey.
    c.travel = { targetId: target.id, at: plan.at, hoursLeft: Math.max(0, hours - hoursSoFar) };
    c.prevNodeId = from.id;
    UI.toast(`Hinterhalt! ${plan.node.name}.`, 3.5, 'battle');
    UI.updateHeader();
    game.mode = 'world';
    await Battle.start(plan.node);
    return;
  }
  c.prevNodeId = from.id;
  c.nodeId = target.id;
  c.travel = null;
  Campaign.healAtPhylactery();
  game.mode = 'world';
  WorldView.placeArmy();
  WorldView.refresh();
  UI.selectNode(target.id);
  UI.updateHeader();
  SaveGame.save();
  if (target.id === PHYLACTERY.id) UI.toast('Im Hügelgrab: Die Untoten sind geheilt.');
  if (Campaign.isEnemy(target)) Narrator.hint('Angekommen. Mit „Angreifen“ in der Ortsinfo beginnt der Kampf. Die Besatzung siehst du dort vorher.', 'arrive');
}
