// UI: attacking a place, the attack plan with the choice of the side.
Object.assign(UI, {
  // Attack a place. Reading the wind and choosing the side is learned (Lich path "Schatten" or
  // research "Windkunde", effect attackPlan); without it the dead simply come the way they marched.
  attack(node, exp = null) {
    if (Campaign.effects().attackPlan) return this.attackPlan(node, exp);
    Narrator.hint('Die Toten greifen aus der Richtung an, aus der sie kamen. Wer den Wind lesen und die Seite wählen will, lernt „Windlesen“ (Ausbau → Pfade des Lichs → Schatten) oder erforscht „Windkunde“ am Wissensaltar.', 'noplan');
    return Battle.start(node, exp);
  },
  // Before an attack: from which side? Against the wind the dead are not smelled; going around
  // the place costs an hour per sixth of the circle. Waiting for the night is offered as well.
  attackPlan(node, exp = null) {
    const c = game.campaign;
    const prevId = exp ? exp.prevNodeId : c.prevNodeId;
    const origin = NODE_BY_ID[prevId] && prevId !== node.id ? NODE_BY_ID[prevId] : PHYLACTERY;
    const a = hexToWorld(node.q, node.r), o = hexToWorld(origin.q, origin.r);
    const march = Math.hypot(o.x - a.x, o.z - a.z) < 1e-3 ? 3 : vectorToDirection(o.x - a.x, o.z - a.z);
    const wind = Battle.windAt(node), ang = (x, y) => Math.min((x - y + 6) % 6, (y - x + 6) % 6);
    const warned = (c.threat[node.faction] || 0) >= 50 || Raids.list().some(r => r.faction === node.faction);
    const h = Campaign.hour(), T = TIMES[Campaign.timeIndex(h)], toNight = (Affliction.night().from - h + 24) % 24;
    const cost = d => ang(d, march) * STEALTH.flankHours, upwind = d => ang((d + 3) % 6, wind) >= 2;
    const SHORT = ['N', 'NO', 'SO', 'S', 'SW', 'NW'];
    let sel = march;
    const spot = d => { const v = dirVec(d); return `left:${110 + v.x * 84 - 34}px;top:${110 + v.z * 84 - 24}px`; };
    const timeNote = { NIGHT: 'Nacht: Die meisten schlafen, Posten sehen 2 Felder weniger weit. Die Toten sind stärker.', MORNING: 'Früher Morgen: Viele schlafen noch, der Nebel nimmt den Posten 3 Felder Sicht.',
      DAY: 'Tag: Alle sind wach und sehen weit. Die Lebenden sind stärker.', EVENING: 'Abend: Alle sind wach, die Sicht lässt nach.' }[T.key];
    const buttons = [{ label: 'Angreifen', primary: true, action: () => {
      const hrs = cost(sel);
      if (hrs && !Coop.cmd({ op: 'rest', hours: hrs })) Campaign.advanceHours(hrs);
      Battle.start(node, exp, { dir: sel });
    } }];
    if (!['NIGHT', 'MORNING'].includes(T.key) && Coop.role !== 'guest' && !warned) buttons.push({ label: `Bis zur Nacht warten (${toNight} Std.)`, keepOpen: true, action: () => { Campaign.advanceHours(toNight); this.updateHeader(); SaveGame.save(); this.attackPlan(node, exp); } });
    buttons.push({ label: 'Abbrechen' });
    this.modal(`${Art.banner('angriffsplan')}<h2>Angriff auf ${esc(node.name)}</h2>
      ${warned ? '<p class="bad"><b>Die Verteidiger sind gewarnt</b> (Bedrohung ab 50 oder ein Trupp unterwegs): kein Anschleichen, sie stehen in Stellung.</p>'
        : `<p>${Arrival.text(node, exp ? exp.army : c.army)}</p><p class="small">Noch weiß niemand, dass ihr kommt. Wählt die Seite, von der die Toten kommen: <b>Gegen den Wind</b> (grün) riecht euch niemand, <b>mit dem Wind</b> (rot) trägt der Leichengeruch dreimal so weit. Den Ort zu umgehen kostet Zeit.</p>`}
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
        <div style="position:relative;width:220px;height:220px;flex:none">
          <div title="Der Wind weht nach ${DIR_NAMES[wind]}" style="position:absolute;left:80px;top:80px;width:60px;height:60px;border-radius:50%;border:1px solid var(--line, #6a5a3a);display:flex;align-items:center;justify-content:center;flex-direction:column">
            <span style="font-size:26px;line-height:1;transform:rotate(${wind * 60}deg);display:inline-block">↑</span><span class="small" style="font-size:10px">Wind</span></div>
          ${[0, 1, 2, 3, 4, 5].map(d => `<button data-dir="${d}" title="Von ${DIR_NAMES[d]} anrücken" style="position:absolute;${spot(d)};width:68px;height:48px;padding:2px;line-height:1.15;border-width:2px;border-style:solid;border-color:${upwind(d) ? '#3f8f4a' : '#a03a30'}"><b>${SHORT[d]}</b><br><span class="small" style="font-size:11px">${cost(d) ? '+' + cost(d) + ' Std.' : 'sofort'}</span></button>`).join('')}
        </div>
        <div style="flex:1;min-width:220px">
          <p><b>${T.name}</b>, ${h} Uhr · Wind aus ${DIR_NAMES[(wind + 3) % 6]}</p>
          <p class="small">${timeNote}</p>
          <p id="planSel"></p>
          <p class="small">Im Kampf: höchstens halbe Bewegung = leise. Hohes Gras, Heide, Moor und Sumpf verbergen. Wer einen Stapel mit einem Überraschungsschlag auslöscht, bleibt unbemerkt.</p>
        </div>
      </div>`, buttons);
    const paint = () => {
      document.querySelectorAll('#modalBody [data-dir]').forEach(el => { const on = +el.dataset.dir === sel; el.style.background = on ? 'var(--gold, #c9a227)' : ''; el.style.color = on ? '#1a1408' : ''; });
      const el = $('planSel');
      if (el) el.innerHTML = `Anrücken von <b>${DIR_NAMES[sel]}</b>${sel === march ? ' (Marschrichtung)' : ''}: ${cost(sel) ? `${cost(sel)} Std. Umweg` : 'kein Umweg'} · ${upwind(sel) ? '<span class="good">gegen den Wind</span>' : '<span class="bad">mit dem Wind – man riecht euch früh</span>'}`;
    };
    document.querySelectorAll('#modalBody [data-dir]').forEach(el => el.onclick = () => { sel = +el.dataset.dir; paint(); });
    paint();
  },
});
