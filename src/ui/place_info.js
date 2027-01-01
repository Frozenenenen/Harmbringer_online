// UI: selection on the map, inventory, armies and the panel of a place.
// Every effect of artifacts, places, research, paths and buildings in words (inventory). true = a switch without a number.
const EFFECT_NAMES = { lichHp: 'Lich LP', lichDamage: 'Lich Schaden', lichShield: 'Lich Seelenschild', undeadHpPct: 'Untote LP', undeadDamagePct: 'Untote Schaden', undeadMr: 'Untote Magieresistenz', undeadIni: 'Untote Initiative',
  fodderHpPct: 'Billige Untote LP', fodderDamagePct: 'Billige Untote Schaden', eliteHpPct: 'Krieger und Maschinen LP', eliteDamagePct: 'Krieger und Maschinen Schaden', eliteShield: 'Krieger und Maschinen Seelenschild', leaderGuard: 'Schutz der Anführer', damageTakenPct: 'Erlittener Schaden', regenPct: 'Heilung je Zug',
  gunDamagePct: 'Feuerwaffen Schaden', gunReload: 'Sofort nachladen', surprisePct: 'Überraschungsschläge', abilityPct: 'Fähigkeiten', energy: 'Energie', energyRegen: 'Energie je Zug', cooldown: 'Abklingzeiten', move: 'Bewegung', rangedRange: 'Reichweite der Fernkämpfer', chargePct: 'Schaden je gelaufenem Feld', dreadPct: 'Schaden der Lebenden', noise: 'Lautstärke', scentPct: 'Geruch', sightCut: 'Sicht der Wachen', sneakMove: 'Leise Gangart',
  travelPct: 'Reisetempo', commandLimit: 'Kommando', healPct: 'Heilung nach Sieg', soulsPerVictory: 'Seelen pro Sieg', knowledgePerVictory: 'Wissen pro Sieg', lootBonesPct: 'Knochen aus Kämpfen', lootCorpsesPct: 'Leichen aus Kämpfen', threatPct: 'Bedrohung', desertPct: 'Besatzungen',
  attackPlan: 'Angriffsplan', gunPoison: 'Vergiftete Schüsse', gunSlow: 'Schüsse verlangsamen', dreadLong: 'Furcht den ganzen Kampf' };
const EFFECT_SWITCH = ['attackPlan', 'gunPoison', 'gunSlow', 'dreadLong'], EFFECT_LESS = ['dreadPct', 'desertPct', 'cooldown', 'sightCut'], EFFECT_SHARE = ['leaderGuard', 'gunReload'];
const effectText = fx => Object.entries(fx).filter(([k, v]) => v && EFFECT_NAMES[k]).map(([k, v]) => {
  if (EFFECT_SWITCH.includes(k)) return EFFECT_NAMES[k];
  const n = EFFECT_LESS.includes(k) ? -Math.abs(v) : v, pct = k.endsWith('Pct') || EFFECT_SHARE.includes(k); return `${EFFECT_NAMES[k]} ${n < 0 ? '−' : '+'}${pct ? Math.round(Math.abs(n) * 100) + ' %' : Math.abs(n)}`;
}).join(' · ');
Object.assign(UI, {
  layoutInfo() {},
  clearSelection() {
    this.selectedRaid = null; this.selectedNode = null; this.selectedTile = null;
    WorldView.refresh(); this.renderInfo();
  },
  selectRaid(id) {
    this.selectedRaid = id; this.selectedNode = null; this.selectedTile = null;
    WorldView.refresh(); this.renderInfo();
  },
  selectNode(id) {
    this.selectedRaid = null;
    this.selectedNode = id;
    this.selectedTile = null;
    WorldView.refresh();
    this.renderInfo();
  },
  // Fixed reward for conquering a place (kills add corpses, bones and souls on top).
  rewardText(node) {
    const r = (ECON.nodeRewards[node.type] || {})[node.size] || {}, pl = (game.campaign.plundered || {})[node.id] || 0;
    const parts = Object.entries(r).map(([k, v]) => [k, Math.floor(v * Math.pow(0.5, pl))]).filter(([, v]) => v > 0).map(([k, v]) => `${resIcon(k)}${v} ${RESOURCE_NAMES[k]}`);
    if (pl) parts.push(`<span class="small">(schon ${pl}× geplündert – verbrannte Erde)</span>`);
    if (node.type === 'MYTHIC') parts.push(`+${ECON.commandLimitPerMythicNode} Kommando`);
    return (parts.join(', ') || '—') + '<br><span class="small">dazu Beute von gefallenen Gegnern</span>';
  },
  // Camera to a place and select it (its info box offers travelling there).
  focusNode(node) {
    if (game.mode !== 'world') return;
    game.view.cam.lookAtTile(node.q, node.r);
    this.selectNode(node.id);
  },
  // Recruiting sites sorted by travel time from the army; repeated clicks step through them.
  findRecruitSite() {
    const here = Campaign.armyNode();
    const sites = DATA.nodes.filter(n => Recruitment.canRecruitAt(n))
      .sort((a, b) => Campaign.travelDays(here, a) - Campaign.travelDays(here, b) || hexDistance(here.q, here.r, a.q, a.r) - hexDistance(here.q, here.r, b.q, b.r));
    if (!sites.length) return;
    const fresh = this.recruitCycleFrom !== here.id || performance.now() - (this.recruitCycleAt || 0) > 8000;
    this.recruitCycle = fresh ? 0 : (this.recruitCycle + 1) % sites.length;
    this.recruitCycleFrom = here.id; this.recruitCycleAt = performance.now();
    const n = sites[this.recruitCycle];
    this.focusNode(n);
    const d = Campaign.travelDays(here, n);
    this.toast(`${n.name}: ${n.id === here.id ? 'Armee steht hier' : d + (d === 1 ? ' Tag' : ' Tage') + ' entfernt'} (${this.recruitCycle + 1}/${sites.length})`, 3.5, false);
  },
  // Mouse-over help for the resources in the header: how to get them and what they are for.
  resourceTip(k) {
    const income = {};
    for (const n of Campaign.ownedSpecials()) for (const [r, v] of Object.entries(DATA.specials[n.special].income || {})) income[r] = (income[r] || 0) + v;
    const sites = r => Object.entries(DATA.specials).filter(([, sp]) => sp.income && sp.income[r]).map(([id]) => DATA.nodes.find(n => n.special === id)).filter(Boolean).map(n => n.name).join(', ');
    const users = r => Object.values(DATA.units).filter(u => u.side === 'undead' && u.cost && u.cost[r]).map(u => u.name).join(', ');
    const q = DATA.corpseQuality, pct = v => Math.round(v * 100) + ' %';
    const daily = income[k] ? `\nZurzeit +${income[k]} pro Tag aus eroberten Orten.` : '';
    if (k === 'corpses') return `Leichen\n• Jeder gefallene Gegner gibt ${ECON.corpsesPerKill} Leiche × Qualität der Todesart: Stich ${pct(q.PIERCE)}, Seele ${pct(q.SOUL)}, Wucht ${pct(q.BLUNT)}, Arkan ${pct(q.ARCANE)}, Reißen ${pct(q.REND)}, Feuer ${pct(q.FIRE)}.\n• Eroberung aller Orte (Dörfer, Städte, Klöster, mythische Orte).\n• Täglich aus: ${sites('corpses')}.\nBraucht: ${users('corpses')}.${daily}`;
    if (k === 'bones') return `Knochen\n• ${ECON.bonesPerKill} Knochen je gefallenem Gegner, egal wie er starb.\n• Eroberung von Dörfern und Städten.\n• Täglich aus: ${sites('bones')}.\nBraucht: ${users('bones')}.${daily}`;
    if (k === 'souls') return `Seelen\n• ${ECON.soulsPerSoulKill} Seele je Gegner, der durch Seelenschaden stirbt (Lich, Geist).\n• Eroberung mythischer Orte.\n• Täglich aus: ${sites('souls')}.\n• Artefakt: Glocke von Rungholt (+2 pro Sieg).\nBraucht: ${users('souls')}.${daily}`;
    if (k === 'knowledge') {
      const n = Knowledge.next(), have = game.campaign.resources.knowledge || 0;
      return `Wissen\n• Eroberung von Klöstern (ihre Bücher) und mythischen Orten.\n• Artefakt: Lehniner Weissagung (+1 pro Sieg).\nWird nicht verbraucht. Mit wachsendem Wissen erkennt der Lich neue Untote – welche, weiß er erst, wenn es so weit ist.\n${n !== null ? `Nächste Erkenntnis bei ${n} Wissen (noch ${n - have}).` : 'Zurzeit nichts Neues zu erkennen.'}${Knowledge.hiddenInPantheons() ? '\nManches Wissen liegt bei Pantheons, die erst fallen müssen.' : ''}`;
    }
    return `Kommando\n• Der Lich führt ${ECON.commandLimitBase} Kommando-Punkte.\n• +${ECON.commandLimitPerMythicNode} je eroberter mythischer Ort.\n• Artefakt: Codex von Corvey (+40).\n• Seelenzwinger im Hügelgrab (+60 je Stufe).\n• Anführer im Heer: Nekromant +20, Ahnen +30 bis +40.\nJede Einheit belegt Punkte (Ghul ${DATA.units.ghul.commandPoints}, Skelett ${DATA.units.skelett.commandPoints} …). Je mehr belegt, desto stärker der Lich im Kampf.`;
  },
  // What a special place offers (income / buff while owned, artifact on conquest).
  specialText(node) {
    const sp = DATA.specials[node.special];
    if (sp.artifact) {
      const a = DATA.artifacts[sp.artifact], have = game.campaign.inventory.includes(sp.artifact);
      return `★ <b>${a.name}</b>${have ? ' <span class="small">(im Inventar)</span>' : ''}<br><span class="small">${a.text}</span>`;
    }
    return `★ <b>${sp.name}</b><br><span class="small">${sp.text}</span>`;
  },
  // Inventory: artifacts (equip up to DATA.artifactSlots) and owned special places.
  openInventory() {
    if (Coop.guestBlocked('Das Inventar')) return;
    const c = game.campaign, slots = DATA.artifactSlots;
    const row = id => {
      const a = DATA.artifacts[id], on = c.equipped.includes(id);
      const full = !on && c.equipped.length >= slots;
      return `<div class="recruitRow" style="grid-template-columns:1fr auto"><div>${Art.has('artefakte', id) ? `<img class="artPic" src="${Art.url('artefakte', id)}" alt="">` : ''}<b>${a.name}</b>${on ? ' <span class="small">· angelegt</span>' : ''}<br><span class="small">${a.text}</span></div>
        <div><button data-art="${id}" ${full ? 'disabled title="Alle Plätze belegt"' : ''}>${on ? 'Ablegen' : 'Anlegen'}</button></div></div>`;
    };
    const arts = c.inventory.length ? c.inventory.map(row).join('')
      : '<p class="small">Noch keine Artefakte. Orte mit ★ auf der Karte bergen Artefakte, Einkommen oder dauerhafte Vorteile.</p>';
    const owned = Campaign.ownedSpecials();
    const sites = owned.length ? '<ul>' + owned.map(n => `<li><b>${esc(n.name)}</b>: ${DATA.specials[n.special].text || DATA.artifacts[DATA.specials[n.special].artifact].name + ' geborgen'}</li>`).join('') + '</ul>'
      : '<p class="small">Noch keine besonderen Orte erobert.</p>';
    const fx = Campaign.effects();
    const total = effectText(fx) || 'keine';
    const income = {};
    for (const n of owned) for (const [k, v] of Object.entries(DATA.specials[n.special].income || {})) income[k] = (income[k] || 0) + v;
    const inc = Object.entries(income).map(([k, v]) => `${v} ${RESOURCE_NAMES[k]}`).join(', ') || 'keins';
    this.modal(`${Art.banner('inventar')}<h2>Inventar</h2>
      <p class="small">Angelegt: ${c.equipped.length} / ${slots} Plätze · Wirkung gesamt: ${total} · Einkommen pro Tag: ${inc}</p>
      <h3>Artefakte</h3>${arts}${TrueName.inventoryHtml()}<h3>Besondere Orte</h3>${sites}`, [{ label: 'Schließen', primary: true, action: () => { this.renderInfo(); this.updateHeader(); } }]);
    $('modalBody').querySelectorAll('button[data-art]').forEach(b => b.onclick = () => {
      const id = b.dataset.art, i = c.equipped.indexOf(id);
      if (i >= 0) c.equipped.splice(i, 1); else if (c.equipped.length < slots) c.equipped.push(id);
      SaveGame.save(); this.openInventory();
    });
  },
  // Army as cards: portrait, count, health bar and the values that matter (per creature).
  armyHtml(army = game.campaign.army, title = 'Armee', cmd = `${Campaign.commandUsed()} / ${Campaign.commandLimit()}`) {
    return `<h3>${esc(title)} <span class="small">${army.length} Untote · ${resIcon('command')}${cmd}</span></h3><div class="armyCards">${this.armyCards(army)}</div>`;
  },
  armyCards(army) {
    const L = Campaign.lichStats();
    const stat = (ic, v, t) => `<span class="st" title="${t}">${ic}${v}</span>`;
    const cards = groupByType(army).map(g => {
      const d = DATA.units[g.type], n = g.hps.length, sum = g.hps.reduce((a, h) => a + h, 0), isLich = g.type === 'lich';
      const um = Upgrades.mods(g.type), isCmd = COMMANDER_TYPES.includes(g.type);
      const hp = isLich ? L.hp : Math.round((isCmd ? commanderHp(g.type, L.level - 1) : d.hp) * (1 + um.hpPct)), dmg = isLich ? L.damage : Math.round(d.damage * (1 + um.damagePct));
      const cur = Math.round(sum / d.hp * hp), max = n * hp;
      return `<div class="aCard ${isLich ? 'lich' : ''}" title="${esc(d.name)}: ${esc(d.desc || '')}">${portraitHtml(g.type, d)}${n > 1 ? `<span class="aCnt">${n}</span>` : ''}
        <div class="aBody"><div class="aName">${esc(d.name)}${isLich ? ` <span class="lvl" title="Stufe = 1 + eroberte Orte; jede Stufe +${ECON.lichArmyBonus.hpPerConquest} LP, +${ECON.lichArmyBonus.damagePerConquest} Schaden">Stufe ${L.level}</span>` : ''}</div>
        <div class="hpbar player" title="Lebenspunkte ${cur} / ${max}"><div style="width:${max ? 100 * cur / max : 0}%"></div></div>
        <div class="aStats">${stat(Art.stat('leben', '❤'), hp, 'Lebenspunkte je Kreatur')}${stat(Art.stat('schaden', '⚔'), dmg, 'Schaden je Kreatur (' + POWER_NAMES[d.power] + ')')}${stat(d.range > 1 ? Art.stat('reichweite', '➶') : Art.stat('nahkampf', '✊'), d.range, 'Reichweite')}${stat(Art.stat('bewegung', '👣'), d.move, 'Bewegung')}${stat(Art.stat('initiative', '⚡'), d.initiative + um.ini, 'Initiative')}${(isLich ? L.shield : d.soulShield + um.shield) ? stat(Art.stat('seelenschild', '⛨'), isLich ? L.shield : d.soulShield + um.shield, 'Seelenschild') : ''}</div></div></div>`;
    }).join('');
    return cards;
  },
  // Wait on the spot until a chosen time of day (night 22, morning 4, day 10, evening 16).
  openRest() {

    if (game.mode !== 'world') return;
    const h = Campaign.hour(), opts = [[Affliction.night().from, 'Nacht'], [Affliction.night().to, 'Morgen'], [10, 'Tag'], [16, 'Abend']].map(([t, n]) => [t, n, (t - h + 24) % 24 || 24]);
    this.modal(`${Art.banner('rasten')}<h2>Rasten</h2><p class="small">Jetzt: ${Campaign.clockString(game.campaign.dayCount, h)}. Die Armee wartet, die Welt läuft weiter (Trupps, Bauten). Kämpfe beginnen zur Tageszeit der Ankunft – nachts sind die Toten stärker und schwerer zu entdecken.</p>
      <p>${opts.map(([t, n, w]) => `<button data-rest="${w}">bis ${n} (${t} Uhr, ${w} Std.)</button>`).join(' ')} <button data-rest="6">6 Stunden</button></p>`, [{ label: 'Abbrechen', action: () => {} }]);
    document.querySelectorAll('[data-rest]').forEach(b => b.onclick = () => { if (Coop.cmd({ op: 'rest', hours: +b.dataset.rest })) { this.closeModal(); this.toast('Gerastet (der Gastgeber rechnet die Zeit).', 3, false); return; } Campaign.advanceHours(+b.dataset.rest); this.closeModal(); Campaign.healAtPhylactery(); SaveGame.save(); this.updateHeader(); this.renderInfo(); WorldView.refresh(); this.toast(`Gerastet: ${Campaign.clockString(game.campaign.dayCount, Campaign.hour())}.`); });
  },
  roundBanner(n, sub) {
    if (n > 1) Sfx.drum();
    let el = document.getElementById('roundBanner');
    if (!el) { el = document.createElement('div'); el.id = 'roundBanner'; document.body.appendChild(el); }
    const b = game.battle, T = b ? TIMES[b.time] : null;
    el.innerHTML = `Runde ${n}<div class="sub">${sub || (T ? T.name + (T.foggy ? ', Nebel' : '') : '')}</div>`;
    el.classList.add('on'); clearTimeout(this.rbTimer); this.rbTimer = setTimeout(() => el.classList.remove('on'), 1400);
  },
  // Army panel (sidebar): one row per army (leader portrait, place, order), below the cards of the chosen one.
  renderArmies() {
    const el = $('armyPanel'); if (!el || !game.campaign) return;
    const all = Expeditions.all();
    $('btnGo').classList.toggle('hidden', !Expeditions.hasOrders() && !game.campaign.march);
    $('btnGo').innerHTML = Art.icon('act_los', '', 22) + ' ' + (game.campaign.march ? 'Weiterziehen' : 'Los – Befehle ausführen') + '<kbd>G</kbd>';
    if (!all.some(a => a.id === this.activeArmy)) this.activeArmy = 'lich';
    const act = Expeditions.active();
    const row = a => {
      const lead = a.id === 'lich' ? 'lich' : a.exp.leader, d = DATA.units[lead];
      const cmd = a.id === 'lich' ? `${Campaign.commandUsed()}/${Campaign.commandLimit()}` : `${Expeditions.command(a.army)}/${EXPEDITION.commandLimit}`;
      return `<div class="armyRow ${a.id === act.id ? 'on' : ''}" data-army="${a.id}" title="Klick: auswählen, Kamera dorthin">${portraitHtml(lead, d)}
        <div class="rTxt"><div><b>${esc(a.label)}</b> · ${a.army.length} Untote · ${resIcon('command', 13)}${cmd}</div>
        <div>${game.mode === 'travel' && a.id === 'lich' ? 'unterwegs' : esc(a.node.name)}${a.order ? ' → <b>' + esc(NODE_BY_ID[a.order].name) + '</b>' : ''}</div></div></div>`;
    };
    el.innerHTML = `<div class="armyRows">${all.map(row).join('')}</div><div class="armyCards">${this.armyCards(act.army)}</div>`;
    el.querySelectorAll('[data-army]').forEach(b => b.onclick = () => { this.activeArmy = b.dataset.army; const a = Expeditions.active(); this.focusNode(a.node); this.renderArmies(); Expeditions.syncView(); });
  },
  renderInfo() {
    this.layoutInfo();
    this.renderArmies();
    const el = $('info'), c = game.campaign, here = Campaign.armyNode();
    if (game.mode !== 'world' && game.mode !== 'travel') return;
    let html = '';
    const node = this.selectedNode && NODE_BY_ID[this.selectedNode];
    const raid = this.selectedRaid && Raids.get(this.selectedRaid);
    if (raid) html = this.raidHtml(raid, here);
    else if (node && Campaign.isRevealed(node)) html = this.placeHtml(node, here);
    else if (node) {
      html += `<h2>Unbekanntes Land</h2><p class="small">Hier war noch kein Toter. Das Land wird erkundet, wenn die Armee, eine Expedition, das Hügelgrab oder ein eroberter Ort höchstens ${REVEAL_DISTANCE} Felder entfernt ist (Leichenhunde, Geister und Totenlichter sehen weiter).</p>`;
    } else if (this.selectedTile && !Fow.explored(this.selectedTile[0], this.selectedTile[1])) {
      html += `<h2>Unbekanntes Land</h2><p class="small">Hier war noch kein Toter. Das Land wird erkundet, wenn die Armee, eine Expedition, das Hügelgrab oder ein eroberter Ort höchstens ${REVEAL_DISTANCE} Felder entfernt ist.</p>`;
    } else if (this.selectedTile) html = this.tileHtml(...this.selectedTile);
    // Nothing selected: no panel. A selection gets a close button.
    this.show('info', !!html); el.style.setProperty('--fac', paintColor(raid ? raid.faction : node ? Campaign.owner(node) : null));
    if (!html) { el.innerHTML = ''; return; }
    el.innerHTML = '<button class="close" title="Schließen (Esc)">×</button>' + html;
    el.querySelector('.close').onclick = () => this.clearSelection();
    const det = el.querySelector('details'); if (det) det.ontoggle = () => { this.infoDetails = det.open; };
    const rb = $('raidButtons');
    if (rb && raid) {
      const b = document.createElement('button'); b.textContent = 'Abfangen'; b.className = 'primary';
      b.disabled = game.mode !== 'world'; b.onclick = () => { this.selectedRaid = null; Raids.intercept(raid); }; rb.appendChild(b);
    }
    if (node) this.placeButtons(node, here);
  },
  raidHtml(raid, here) {
    const days = Raids.interceptDays(raid), t = NODE_BY_ID[raid.targetId];
    const units = Object.entries(raid.garrison).map(([u, n]) => `${n}× ${DATA.units[u].name}`).join('<br>');
    return `<h2>⚔ ${esc(Raids.name(raid))}</h2><table>
      <tr><td>Fraktion</td><td>${Art.crest(raid.faction)}${DATA.factions[raid.faction].name}</td></tr>
      <tr><td>Ziel</td><td>${esc(t.name)} (${Math.ceil(hexDistance(Math.round(raid.q), Math.round(raid.r), t.q, t.r) / Raids.speed(raid))} Tage)</td></tr>
      <tr><td>Lage</td><td>${raid.holding ? 'Wartet – der Lich ist zu nah' : 'Auf dem Marsch'}</td></tr>
      <tr><td>Abfangen</td><td>${days} ${days === 1 ? 'Tag' : 'Tage'}, danach zurück nach ${esc(here.name)}</td></tr>
      <tr><td>Stärke</td><td>${units}</td></tr></table>
      <p class="small">Erreicht der Trupp sein Ziel, fällt der Ort an die Lebenden zurück und das tote Land dort hört auf zu wachsen. Ist der Lich in der Nähe (${Affliction.safeRadius()} Felder), wagt sich der Trupp nicht weiter.</p>
      <div class="buttons" id="raidButtons"></div>`;
  },
  placeHtml(node, here) {
    const c = game.campaign;
    const owner = Campaign.owner(node), atNode = here.id === node.id;
    const days = Campaign.travelDays(here, node);
    const enemy = Campaign.isEnemy(node);
    let garrison;
    if (!enemy) garrison = '—';
    else if (!Campaign.inSight(node)) garrison = '<i>Außer Sicht – was dort steht, weiß niemand</i>';
    else if (node.type === 'CHRISTIAN' && !atNode && !Campaign.seesThroughVeil()) garrison = '<i>Verhüllt – nur Geister und Totenlichter sehen hindurch</i>';
    else {
      const counts = {};
      for (const t of Campaign.garrisonFor(node)) counts[t] = (counts[t] || 0) + 1;
      garrison = Object.entries(counts).map(([t, n]) => `${n}× ${DATA.units[t].name}`).join('<br>');
    }
    const thr = Math.round(c.threat[owner] || 0);
    return `<div class="plHead"><h2>${esc(node.name)}</h2>
      <div class="sub">${Art.crest(owner) || `<span class="dot" style="background:${DATA.factions[owner].color}"></span>`}${DATA.factions[owner].name}${owner !== node.faction ? ` (einst ${DATA.factions[node.faction].name})` : ''} · ${NODE_TYPE_NAMES[node.type]}${node.special ? ' · ★' : ''}</div></div>
      ${enemy && Doctrine.of(node.faction) ? `<div class="doctrine" title="${esc(Doctrine.of(node.faction).text)}">⚔ ${esc(Doctrine.of(node.faction).name)} <span class="small">· ${esc(Doctrine.of(node.faction).style)}</span></div>` : ''}
      ${enemy && thr >= 50 && Campaign.isLiving(owner) ? `<div class="warnline">⚠ Gewarnt (Bedrohung ${thr} %): alle Wachen sind sofort alarmiert.</div>` : ''}
      <div class="buttons" id="nodeButtons"></div>
      <table class="facts">
        <tr><td>${atNode ? 'Armee' : 'Ankunft'}</td><td class="key">${atNode ? `steht hier` : Campaign.arrivalText(Campaign.travelHours(here, node))}</td></tr>
        ${enemy ? `<tr><td>Eure Ankunft</td><td>${Arrival.text(node, c.army, atNode ? Campaign.hour() : (Campaign.hour() + Campaign.travelHours(here, node)) % 24)}</td></tr>` : ''}
        ${atNode ? '' : (() => { const risk = Campaign.travelRisk(here, node);
          return `<tr><td>Hinterhalt</td><td>${Math.round(risk.chance * 100)} % <span class="small">(${risk.places.length} unbesiegte Orte am Weg)</span></td></tr>`; })()}
        <tr><td>Besatzung</td><td>${garrison}${enemy && Campaign.recovery(node) < 1 ? `<br><span class="small">${(c.weakened || {})[node.id] && !(c.retaken || {})[node.id] ? 'Ein Trupp ist ausgezogen, die Besatzung füllt sich auf' : 'Zurückerobert, erholt sich'}: ${Math.round(Campaign.recovery(node) * 100)} % (voll in ${Math.ceil((1 - Campaign.recovery(node)) / (1 - DATA.recovery.startShare) * Campaign.recoveryDays(node))} Tagen)</span>` : ''}${enemy && (c.plundered || {})[node.id] && Object.keys(node.garrison).some(t => DATA.units[t].rank === 'UNIQUE') ? '<br><span class="small">Der Anführer ist gefallen und kehrt nicht zurück.</span>' : ''}</td></tr>
        ${enemy ? `<tr><td>Beute</td><td>${this.rewardText(node)}</td></tr>` : ''}
        ${node.special ? `<tr><td>Besonderheit</td><td>${this.specialText(node)}</td></tr>` : ''}
        ${Song.infoRow(node)}${Arms.infoRow(node)}${Era.infoRow(node)}
        ${TrueName.infoRow(node)}
        ${Pantheons.infoRow(node)}
        ${Garrisons.infoRow(node)}
        ${Stranded.of(node).length ? `<tr><td>Verwaist</td><td><b>${Stranded.of(node).length} Untote</b> warten hier auf den Lich</td></tr>` : ''}
      </table>
      <details ${this.infoDetails ? 'open' : ''}><summary>Mehr zum Ort</summary><table>
        ${enemy && Doctrine.of(node.faction) ? `<tr><td>Doktrin</td><td><b>${esc(Doctrine.of(node.faction).name)}</b> (${esc(Doctrine.of(node.faction).style)})<br><span class="small">${esc(Doctrine.of(node.faction).text)}</span></td></tr>` : ''}
        <tr><td>Kampffeld</td><td>${node.size} × ${node.size} Felder</td></tr>
        ${enemy ? `<tr><td>Bedrohung</td><td>${thr} % <span class="small">(ab 50 % gewarnt)</span></td></tr>` : ''}
      </table>${node.desc ? `<p class="small">${esc(node.desc)}</p>` : ''}</details>`;
  },
  tileHtml(q, r) {
    const w = game.world;
    return `<h2>Gelände</h2><table>
      <tr><td>Feld</td><td>${q}, ${r}</td></tr>
      <tr><td>Boden</td><td>${DATA.floorTypes[w.floorKeyAt(q, r)].name}</td></tr>
      <tr><td>Höhe</td><td>${w.metersAt(q, r).toFixed(0)} m (Stufe ${w.levelAt(q, r)})</td></tr></table>`;
  },
  // Orders that are possible at the selected place.
  placeButtons(node, here) {
    const bx = $('nodeButtons');
    if (bx && node) {
      const add = (label, fn, primary, disabled) => {
        const b = document.createElement('button');
        b.textContent = label; if (primary) b.className = 'primary'; b.disabled = !!disabled || game.mode !== 'world';
        b.onclick = fn; bx.appendChild(b);
      };
      const exps = Expeditions.list(), act = Expeditions.active();
      // A turning arrow on the button until the battle stands (Kevin, 02.01.2027: loading confused players).
      const busy = fn => e => { const b = e.currentTarget; b.classList.add('busy'); Promise.resolve(fn()).finally(() => b.classList.remove('busy')); };
      if (!exps.length) {
        if (here.id !== node.id) add('Hierher ziehen', () => startTravel(node), true);
        else if (Campaign.isEnemy(node)) add('Angreifen', busy(() => UI.attack(node)), true);
      } else {
        // Several armies: orders first, then "Los".
        if (act.node.id !== node.id) add(act.order === node.id ? `Befehl aufheben (${act.label})` : `Befehl: ${act.label} hierher (${Expeditions.days(act.army, act.node, node)} T.)`,
          () => Expeditions.setOrder(act.id, act.order === node.id ? null : node), true);
        if (Campaign.isEnemy(node)) {
          if (here.id === node.id) add(Coop.role === 'guest' ? 'Angreifen' : 'Angreifen (Lich)', busy(() => UI.attack(node)), true);
          for (const e of exps) if (e.nodeId === node.id && e.id !== 'coop') add(`Angreifen (${Expeditions.name(e)})`, busy(() => UI.attack(node, e)), true);
        }
        for (const e of exps) if (e.nodeId === node.id && here.id === node.id) add(`${Expeditions.name(e)} vereinen`, () => Expeditions.merge(e), false);
      }
      if (here.id === node.id && Recruitment.canRecruitAt(node) && (Base.level('deadHall') >= 1 || game.campaign.army.some(u => DATA.units[u.type].ancestor))) add('Expedition aufstellen', () => Expeditions.openCreate(), false, !!Expeditions.canCreate());
      if (here.id === node.id && Recruitment.canRecruitAt(node)) add('Rekrutieren', () => this.openRecruit(), true);
      if (here.id === node.id && Pantheons.isLeyNode(node)) add('Ley-Sprung', () => Pantheons.openJump(), false);
      if (Garrisons.canGarrison(node)) add('Besatzung zurücklassen', () => Garrisons.openLeave(node), false);
      if (Garrisons.canGarrison(node) && Garrisons.of(node).length) add('Besatzung aufnehmen', () => Garrisons.takeBack(node), false);
      if (here.id === node.id && Pantheons.portalPossible(node)) add(`Portal errichten (${Object.entries(LEY.portalCost).map(([k, v]) => v + ' ' + RESOURCE_NAMES[k]).join(', ')}, ${LEY.portalDays} Tage)`, () => Pantheons.buildPortal(node), true, !!Pantheons.portalBlocker());
      if (here.id === node.id && node === PHYLACTERY && Unlock.any()) add('Ausbau', () => Base.open(), true);
      if (here.id === node.id && Stranded.of(node).length) add(`Verwaiste aufnehmen (${Stranded.of(node).length})`, () => Stranded.pickUp(node), true);
    }
  },
});
