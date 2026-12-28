// UI: everything on screen during a battle.
Object.assign(UI, {
  // ---- Battle -------------------------------------------------------------
  enterBattle() {
    Sfx.ambience('battle');
    ['header', 'info', 'sidebar', 'threatPop', 'menuPop', 'todoBar'].forEach(id => this.show(id, false));
    ['initBar', 'roundInfo', 'unitCard', 'battleLog', 'battleButtons', 'battleBar'].forEach(id => this.show(id, true));
    $('battleLog').innerHTML = ''; $('battleLog').classList.remove('open');
    $('btnEdges').classList.toggle('on', !!game.showEdges);
  },
  appendLog(text, cls) {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    p.textContent = text;
    $('battleLog').appendChild(p);
    $('battleLog').scrollTop = 1e9;
  },
  updateBattle() {
    const b = game.battle;
    if (!b) return;
    const fr = Battle.forecastRounds(12), list = fr.map(x => x.u);
    const slots = fr.map(({ u, round }, i) => {
      const sep = i > 0 && round !== fr[i - 1].round ? `<div class="initRound" title="Ab hier beginnt Runde ${round}">Runde<b>${round}</b></div>` : '';
      return sep + (() => {
      const border = u.side === 'player' ? DATA.factions.UNDEAD.color : DATA.factions[u.faction].color, pic = Art.unit(u.type);
      const st = (u.reload > 0 ? '⟳' : '') + Object.keys(u.status || {}).map(k => STATUS_ICONS[k] || '').join('');
      return `<div class="initSlot ${i === 0 ? 'current' : ''} ${u.side === 'player' ? 'player' : 'enemy'}" data-uid="${u.id}" title="${i ? esc(`${stackCount(u) > 1 ? stackCount(u) + '× ' : ''}${u.def.name}`) : ''}" style="opacity:${Math.max(0.45, 1 - i * 0.06)}">
        <div class="pic" style="border-color:${border};background-color:${pic ? '#3a332a' : u.def.color};${pic ? Art.unitBg(u.type) : ''}">${stackCount(u) > 1 ? `<span class="cnt">${stackCount(u)}</span>` : ''}</div>
        <div class="nm">${esc(u.def.name)}</div><div class="st">${st}</div><div class="hpbar ${u.side === 'player' ? 'player' : ''}"><div style="width:${100 * u.hp / u.maxHp}%"></div></div>
        ${i === 0 && u.def.energy ? `<div class="en" title="Energie ${u.energy}/${u.def.energy}"><div style="width:${100 * u.energy / u.def.energy}%"></div></div>` : ''}</div>`;
      })();
    });
    $('initBar').innerHTML = `<div class="initCur panel">${slots[0] || ''}</div><div class="initNext panel">${slots.slice(1).join('')}</div>`;
    // The round line sits below the flat frame, beside the unit on turn.
    { const n = $('initBar').lastElementChild.getBoundingClientRect(); $('roundInfo').style.top = Math.round(n.bottom + 5) + 'px'; $('roundInfo').style.left = Math.round(n.left + n.width / 2) + 'px'; }
    // Hover over a portrait highlights the unit on the field (ring) and shows its card.
    $('initBar').querySelectorAll('[data-uid]').forEach(el => {
      const u = b.units.find(x => x.id === +el.dataset.uid); if (!u) return;
      el.onmouseenter = () => { if (!u.view) return; BattleView.hoverRing(u); this.renderHoverCard(u); };
      el.onmouseleave = () => { BattleView.hoverRing(null); this.renderHoverCard(null); };
      el.onclick = () => { if (u.view) game.view.cam.lookAtTile(u.q, u.r, false); };
    });
    const cur = b.current;
    const who = !cur ? '' : cur.side === 'player' ? `Am Zug: ${cur.def.name}` : `Gegner am Zug: ${cur.def.name}`;
    const T = TIMES[b.time], left = ROUNDS_PER_TIME - ((b.round - 1) % ROUNDS_PER_TIME);
    const myNext = fr.findIndex((x, i) => i > 0 && x.u.side === 'player');
    $('roundInfo').innerHTML = `Runde ${b.round} · <span title="${T.name}: Untote ${Math.round((T.undead - 1) * 100)} %, Lebende ${Math.round((T.living - 1) * 100)} % Schaden, Sicht der Gegner ${T.sight >= 0 ? '+' : ''}${T.sight}${T.foggy ? ', Nebel: Fernkampf −1 Reichweite' : ''}. Wechsel in ${left} ${left === 1 ? 'Runde' : 'Runden'}.">${T.name}${T.foggy ? ' (Nebel)' : ''}</span>${b.fx && b.fx.attackPlan ? ` · <span title="Windlesen: Gegen den Wind riecht euch niemand, mit dem Wind trägt der Leichengeruch weit.">Wind aus ${DIR_NAMES[(b.wind + 3) % 6]}</span>` : ''}${Song.hud(b)} · ${b.state === 'stealth' ? 'Schleich-Modus · ' : ''}<b>${esc(who)}</b>${cur && cur.side !== 'player' && myNext > 0 ? ` · deine nächste Einheit in ${myNext} ${myNext === 1 ? 'Zug' : 'Zügen'}` : ''}${b.retreatPending ? ' · Rückzug befohlen' : ''}`;
    this.renderUnitCard(b.selected || cur);
    const myTurn = cur && cur.side === 'player' && !b.busy && !b.over;
    $('btnEndTurn').disabled = !myTurn;
    const bar = $('abilityBar');
    if (myTurn) {
      bar.innerHTML = Abilities.actives(cur).map(([id, a], i) => {
        const block = Abilities.blocker(cur, id);
        return `<button data-ab="${id}" class="${b.abilityMode === id ? 'active' : ''}" ${block ? 'disabled' : ''} title="${esc(a.name)} (Taste ${i + 1}): ${esc(a.desc || '')}${a.energy ? ` · Energie ${a.energy}` : ''}${a.cooldown ? ` · Abklingzeit ${a.cooldown}` : ''}${block ? ' – ' + block : ''}">${esc(a.name)}${a.energy ? ` <span class="small">(${a.energy})</span>` : ''}</button>`;
      }).join('');
      bar.querySelectorAll('[data-ab]').forEach(x => x.onclick = () => Battle.chooseAbility(x.dataset.ab));
    } else bar.innerHTML = '';
    $('btnRetreat').disabled = b.retreatPending || b.over || b.auto;
    const wd = this.canWithdrawCached !== undefined && this.cwRound === b.round && this.cwContact === !!b.contact ? this.canWithdrawCached : (this.cwRound = b.round, this.cwContact = !!b.contact, this.canWithdrawCached = Battle.canWithdraw());
    $('btnRetreat').innerHTML = Art.icon(wd ? 'act_abziehen' : 'act_rueckzug', '', 20) + ' ' + (wd ? 'Abziehen' : 'Rückzug') + '<kbd>R</kbd>';
    $('btnRetreat').title = wd ? 'Abziehen (R): Die ganze Armee verlässt das Feld ohne Verluste – möglich, solange nicht gekämpft wurde oder kein Gegner erreichbar ist. Keine Beute.'
      : 'Rückzug (R): Zu Beginn des nächsten Lich-Zugs löst sich die Armee vom Feind und bleibt vor dem Ort stehen. Gut ein Drittel jeder Truppe fällt als Nachhut, Lich und Kommandeure entkommen. Keine Beute, der Ort bleibt in Feindeshand. Bis dahin wird weiter gekämpft.';
    // The chronicle takes the space left of the action buttons.
    document.body.style.setProperty('--logRight', ($('battleButtons').offsetWidth + 26) + 'px');
    if (cur && cur.alive) {
      BattleView.ring.visible = true;
      BattleView.ring.position.copy(cur.view.group.position).add(new THREE.Vector3(0, 0.45, 0));
    }
  },
  // Card of the hovered unit, above the card of the own/selected unit (more room than next to the cursor).
  renderHoverCard(u) {
    const el = $('hoverCard'), b = game.battle;
    if (!u || !b || u === (b.selected || b.current)) { el.classList.add('hidden'); this.hoverUnit = null; return; }
    if (this.hoverUnit === u && !el.classList.contains('hidden') && this.hoverHp === u.hp) return;
    this.hoverUnit = u; this.hoverHp = u.hp;
    this.renderUnitCard(u, 'hoverCard');
    const uc = $('unitCard').getBoundingClientRect();
    el.style.bottom = Math.round(window.innerHeight - uc.top + 10) + 'px';
    el.classList.remove('hidden');
  },
  renderUnitCard(u, target = 'unitCard') {
    if (!u) return;
    const d = u.def, b = game.battle, t = b.field.get(u.q, u.r);
    const flags = [d.flying && 'fliegt', d.spectral && 'spektral', d.counter && 'Konter'].filter(Boolean).join(', ');
    const n = stackCount(u);
    const st = (ic, v, tip) => `<span class="st" title="${tip}">${ic} ${v}</span>`;
    const stealthy = game.battle && game.battle.arrival === 'SURPRISE';
    const mark = u.side === 'enemy' && u.alert ? { unaware: ` · ${Art.stat('ahnungslos', '')}<i>${u.asleep ? 'schläft' : 'ahnungslos'}</i>`, suspicious: ` · ${Art.stat('misstrauisch', '')}<b style="color:#a07a00">misstrauisch</b>`, alarmed: ` · ${Art.stat('alarmiert', '')}<b style="color:var(--blood)">alarmiert${stealthy && !u.shouted ? ' (hat noch nicht gerufen)' : ''}</b>` }[u.alert]
      + (stealthy && u.alert !== 'alarmed' ? ` · ${u.asleep ? 'sieht nichts, hört halb so weit' : `${ROLE_NAMES[u.role] || 'Wache'}, Sicht ${Weather.sightOf(game.battle, u)}, Gehör ${u.def.hear * Alarm.sense(u)}, Geruch ${u.def.smell * Alarm.sense(u)}`}${u.aw ? ` · Argwohn ${Math.round(u.aw)} %` : ''}` : '') : '';
    $(target).innerHTML = `${portraitHtml(u.type, d)}<h3 style="margin:0">${n > 1 ? n + '× ' : ''}${esc(d.name)}</h3>
      <div class="small">${u.side === 'player' ? 'Untote' : DATA.factions[u.faction].name}${n !== u.startCount ? ` · ${n} von ${u.startCount}` : ''}${mark}</div>
      <div class="hpbar ${u.side === 'player' ? 'player' : ''}" style="margin-top:4px" title="Lebenspunkte gesamt"><div style="width:${100 * u.hp / u.maxHp}%"></div></div>
      <div class="small">LP ${Math.max(0, u.hp)} / ${u.maxHp}${n > 1 ? ` · vorderste ${n ? topHp(u) : 0} / ${d.hp}` : ''}${d.energy ? ` · Energie ${u.energy} / ${d.energy}` : ''}</div>
      <div class="ucStats">${st(Art.stat('schaden', '⚔'), d.damage + (n > 1 ? ` ×${n}` : ''), `Schaden ${d.damage}${n > 1 ? ` × ${n} = ${d.damage * n}` : ''}, ${POWER_NAMES[d.power]}`)}${st(d.range > 1 ? Art.stat('reichweite', '➶') : Art.stat('nahkampf', '✊'), d.range, 'Reichweite')}${st(Art.stat('bewegung', '👣'), d.move, 'Bewegung')}${st(Art.stat('initiative', '⚡'), d.initiative, 'Initiative')}
        ${st(Art.stat('ruestung', '🛡'), DEFENSE_NAMES[d.defense], 'Rüstung')}${d.magicResist ? st(Art.stat('magieresistenz', '✧'), d.magicResist, 'Magieresistenz (5 % je Punkt)') : ''}${d.soulShield ? st(Art.stat('seelenschild', '⛨'), `${u.shield ?? d.soulShield}/${d.soulShield * u.startCount}`, 'Seelenschild') : ''}</div>
      <div class="ucRow more"><span>Sinne</span> ${Art.stat('auge', '👁')} ${d.sight} · ${Art.stat('ohr', '👂')} ${d.hear} · ${Art.stat('nase', '👃')} ${d.smell}${flags ? ' · ' + flags : ''}</div>
      ${u.side === 'player' && b.arrival === 'SURPRISE' && b.state === 'stealth' ? `<div class="ucRow more"><span>Schleichen</span> Lautstärke ${String(Stealth.loudness(u, 99)).replace('.', ',')} (leise bis ${Stealth.sneakSteps(u)} Felder: ${String(Stealth.loudness(u, 1)).replace('.', ',')}) · Geruch ${d.spectral ? 0 : (d.scent * crowdFactor(stackCount(u))).toFixed(1).replace('.', ',')}</div>` : ''}
      ${traitHtml(d) ? `<div class="ucRow"><span>Merkmale</span> ${traitHtml(d)}</div>` : ''}
      ${isLeaderUnit(u) ? `<div class="ucRow more"><span>Anführer</span> nimmt ${Math.round(LEADER_GUARD * 100)} % weniger Schaden (Leibwache)</div>` : ''}
      ${Abilities.statusHtml(u) ? `<div class="ucRow"><span>Zustand</span> ${Abilities.statusHtml(u)}</div>` : ''}
      ${(d.abilities || []).length ? `<div class="ucRow"><span>Fähigkeiten</span> ${d.abilities.filter(id => id !== 'LichTrueName' || TrueName.complete()).map(id => DATA.abilities[id]).filter(Boolean).map(a => `<span title="${esc(a.desc || '')}" style="border-bottom:1px dotted">${esc(a.name)}</span>`).join(', ')}</div>` : ''}
      <div class="ucRow more"><span>Feld</span> ${DATA.floorTypes[t.floor].name}, Stufe ${t.level}${t.building !== null ? ' · ' + b.field.buildings[t.building].name : ''}${(() => { const e = DATA.floorTypes[t.floor].effect || {};
        return u.def.flying ? '' : e.damageUndeadPerRound ? ` · Untote −${e.damageUndeadPerRound} LP/Runde` : e.healUndeadPerRound ? ` · Untote +${e.healUndeadPerRound} LP/Runde` : ''; })()}</div>`;
  },
});
