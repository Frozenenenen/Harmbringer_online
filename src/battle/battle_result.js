// Battle, part 6: spoils, consequences and texts after a battle (called by Battle.finish).
Object.assign(Battle, {
  // Corpses, bones, souls and the fixed reward of the place; a silent victory brings more.
  victoryLoot(b, c, node, fx) {
    const burnt = !node.encounter && Era.data && Era.data.burnt && Era.data.burnt[node.type]; b.burnt = burnt ? { share: 1 - burnt.corpses, souls: Math.floor(b.kills.length / burnt.killsPerSoul) } : null;      // from 1671 on the living burn their fallen
    const corpses = Math.floor(b.kills.reduce((s, k) => s + ECON.corpsesPerKill * k.quality, 0) * (1 + (fx.lootCorpsesPct || 0)) * (Affliction.on('lean') ? DATA.afflictions.lean.corpses : 1) * (burnt ? burnt.corpses : 1));
    const bones = Math.floor(b.kills.length * ECON.bonesPerKill * (1 + (fx.lootBonesPct || 0)));
    const souls = b.kills.filter(k => k.soul).length * ECON.soulsPerSoulKill + (fx.soulsPerVictory || 0) + (b.burnt ? b.burnt.souls : 0);
    const knowledgeBonus = fx.knowledgePerVictory || 0;
    // Burnt earth: a place plundered before yields only half of its fixed reward each time.
    const plundered = (c.plundered = c.plundered || {})[node.id] || 0;
    const reward0 = (ECON.nodeRewards[node.type] || {})[node.size] || {}, reward = {};
    for (const [k, v] of Object.entries(reward0)) reward[k] = Math.floor(v * Math.pow(0.5, plundered));
    if (!node.encounter) c.plundered[node.id] = plundered + 1;
    const loot = { corpses, bones, souls };
    // Nobody called for help: the village simply falls silent. No news spreads, nothing is carried off or hidden.
    const silent = !node.encounter && b.arrival === 'SURPRISE' && !b.shouts && !b.bell;
    if (silent) {
      loot.corpses = Math.floor(loot.corpses * (1 + STEALTH.silentLoot)); loot.bones = Math.floor(loot.bones * (1 + STEALTH.silentLoot));
      for (const [f, v] of Object.entries(b.threatAdded || {})) if (v > 0) c.threat[f] = Math.max(0, (c.threat[f] || 0) - v);
      c.silent = (c.silent || 0) + 1;
    }
    b.silent = silent;
    if (knowledgeBonus) loot.knowledge = knowledgeBonus;
    for (const [k, v] of Object.entries(reward)) loot[k] = (loot[k] || 0) + v;
    return { loot, plundered };
  },
  // Part of the own fallen comes back.
  recycleFallen(b, loot) {
    // A Lich wastes nothing: own fallen (not ghosts, machines or summoned) return half their corpses and bones.
    const recycled = {};
    for (const u of b.units) {
      if (u.side !== 'player' || u.summoned || u.def.spectral || u.def.rank === 'MACHINE' || u.type === 'lich') continue;
      const lostN = u.startCount - (u.alive ? stackCount(u) : 0);
      if (lostN <= 0) continue;
      const cost = DATA.units[u.type].cost || {};
      for (const k of ['corpses', 'bones']) if (cost[k]) { const v = Math.floor(cost[k] * lostN * 0.5); loot[k] = (loot[k] || 0) + v; recycled[k] = (recycled[k] || 0) + v; }
    }
    return recycled;
  },
  // The place changes hands; the scenes and lines that belong to it.
  conquer(b, c, node, loot, plundered) {
    Campaign.addResources(loot);
    if (node.raidId) Raids.remove(node.raidId);
    const pidWon = !node.encounter && Pantheons.memberOf(node), wasLiving = pidWon && Pantheons.living(pidWon).length;
    const nameFound = !node.encounter && !!DATA.trueName.fragments[node.id] && !plundered;
    const heirWas = !node.encounter && !!Song.heir(node) && !plundered;
    const factionWasLiving = !node.encounter && Campaign.isLiving(Campaign.owner(node)) ? Campaign.owner(node) : null;
    if (!node.encounter) { c.owners[node.id] = 'UNDEAD'; (c.conqueredDay = c.conqueredDay || {})[node.id] = c.dayCount; Retrospect.note(node.id); }
    setTimeout(() => Narrator.hint('Nach dem Sieg: Im Hügelgrab (Taste H) kannst du neue Untote rekrutieren; Pfade, Gebäude und Forschung öffnen sich nach und nach. Eroberte Orte wie Städte und Klöster sind auch Rekrutierungsorte.', 'victory'), 3200);
    if (!node.encounter) Story.on('firstConquest');
    if (!node.encounter && !node.finale) {
      if (heirWas) Story.gain('heir', node.id);
      // The heath queen tells what she guarded: the next memory comes at once, the heiresses are shown.
      const witness = node.id === DATA.song.witness && !Story.seen('zeugin');
      if (witness) { Story.gain('witness', 'heidekoenigin'); Story.mark('zeugin'); Song.reveal(); }
      if (nameFound) Story.gain('fragment', node.id);
      Story.memory(witness ? Infinity : DATA.nodes.filter(n => c.owners[n.id] === 'UNDEAD' && n.faction !== 'UNDEAD').length);
    }
    if (!node.encounter) setTimeout(() => Narrator.say(`Wo die Toten gehen, welkt die Heide. Um ${node.name} wird das Land grau, und es wird nicht wieder grün.`, 'firstConquest'), 2500);
    return { pidWon, wasLiving, nameFound, heirWas, factionWasLiving };
  },
  // What the victory means beyond the place: song, name, fallen factions and pantheons.
  regionHtml(c, node, plundered, { pidWon, wasLiving, nameFound, heirWas, factionWasLiving }) {
    let pantheonText = Song.victoryText(node, heirWas);
    if (node.id === DATA.song.witness && !plundered && Song.living().length) pantheonText += `<h3>Die Zeugin</h3><p>Die Heidekönigin hat verraten, wo die Erbinnen der Sieben leben: ${Song.living().map(id => esc(NODE_BY_ID[id].name)).join(', ')}. Sie sind auf der Karte mit ♪ markiert.</p>`;
    if (nameFound) pantheonText += TrueName.victory(node);
    // A faction that just lost its last place is wiped out: chronicle line and a reward (once).
    if (factionWasLiving && factionWasLiving !== 'UNDEAD' && !Campaign.isLiving(factionWasLiving) && !(c.extinct = c.extinct || []).includes(factionWasLiving)) {
      c.extinct.push(factionWasLiving);
      const F = DATA.factions[factionWasLiving], had = DATA.nodes.filter(n => n.faction === factionWasLiving).length;
      const prize = { knowledge: 2 + Math.floor(had / 5), souls: 5 + had, corpses: 5 * had };
      Campaign.addResources(prize);
      c.threat[factionWasLiving] = 0;
      UI.news(`${F.name} ausgelöscht: Kein Ort gehört ihnen mehr.`, 'world');
      pantheonText += `<h3>${esc(F.name)} ausgelöscht</h3><p>Kein Ort gehört mehr ${esc(F.name)}. Was von ihnen blieb, nimmt der Lich: ${costHtml(prize)}</p>`;
      setTimeout(() => Narrator.say(FACTION_END[factionWasLiving] || `Von ${F.name} ist nichts geblieben als Namen auf Grabsteinen. Der Lich hat sie alle gezählt.`), 2000);
      Sfx.ensure() && Sfx.tone(110, 1.6, 'sine', 0.3, 0.5);
    }
    if (pidWon && wasLiving && Pantheons.assimilated(pidWon)) {
      const P = DATA.pantheons[pidWon];
      UI.news(`${P.name} ist gefallen: Die Region ist assimiliert, in ${NODE_BY_ID[P.seat].name} ist ein Portal möglich.`, 'world');
      pantheonText += `<p><b>${esc(P.name)} ist gefallen.</b> Die Region ist assimiliert: Trupps erobern hier nichts mehr zurück, in ${esc(NODE_BY_ID[P.seat].name)} kann der Lich ein Portal errichten (danach Ley-Sprung), die Orte von ${P.factions.map(f => DATA.factions[f].name).join(', ')} sind geschwächt.</p>`;
      c.raids = Raids.list().filter(r => !P.factions.includes(r.faction));
      setTimeout(() => Knowledge.discover(), 1500);
      Story.on('pantheonFall');
      setTimeout(() => Narrator.say(`${P.name} ist gefallen. Die alten Mächte dieser Gegend schweigen, und die Ley-Linien singen nun für den Lich.`), 2500);
    } else if (pidWon) {
      const live = Pantheons.living(pidWon).length;
      pantheonText += `<p class="small">${esc(DATA.pantheons[pidWon].name)}: noch ${live} ${live === 1 ? 'Mitglied' : 'Mitglieder'}. Solange sie leben, schicken sie Trupps in ihre Region.</p>`;
    }
    return pantheonText;
  },
  // An ancestor grave.
  ancestorHtml(b, c, node) {
    // Ancestor grave: a unique undead leader rises and joins the army (once).
    let ancestorText = '';
    const anc = !node.encounter && (DATA.ancestors || {})[node.id];
    if (anc && !(c.ancestorsRaised = c.ancestorsRaised || []).includes(anc)) {
      c.ancestorsRaised.push(anc);
      b.ancestorJoin = anc;
      Story.gain('commander', anc);
      const A = DATA.units[anc];
      ancestorText = `<h3>Ahnengrab</h3><p><b>${esc(A.name)}</b> erhebt sich und schließt sich an. <span class="small">${esc(A.desc || '')} Kann einen eigenen Zug führen (Expedition).</span></p>`;
      setTimeout(() => Narrator.say(`Unter ${node.name} regt sich etwas, das älter ist als jede Kirche: ${A.name} folgt nun dem Lich.`), 3000);
    }
    return ancestorText;
  },
  // A special place or an artifact.
  specialHtml(c, node) {
    // Special place: artifact into the inventory (auto-equipped while a slot is free).
    const sp = node.special && DATA.specials[node.special];
    let found = '';
    if (sp && sp.artifact && !c.inventory.includes(sp.artifact)) {
      c.inventory.push(sp.artifact);
      if (c.equipped.length < DATA.artifactSlots) c.equipped.push(sp.artifact);
      const a = DATA.artifacts[sp.artifact];
      Story.gain('artifact', sp.artifact);
      found = `<h3>Artefakt gefunden</h3><p><b>${a.name}</b> – ${a.text}${c.equipped.includes(sp.artifact) ? ' <span class="small">(angelegt)</span>' : ' <span class="small">(im Inventar)</span>'}</p>`;
    } else if (sp) found = `<h3>${sp.name}</h3><p>${sp.text}</p>`;
    return found;
  },
  // The survivors go back to the campaign army, partly healed.
  healSurvivors(b, c, fx) {
    // Survivors recover part of their strength after a won battle.
    let healed = 0;
    const healShare = ECON.postBattleHealShare + (fx.healPct || 0);
    c.army = this.alive('player').flatMap(u => {
      if (u.type === 'lich') {
        const hp = Math.min(DATA.units.lich.hp, this.lichCampaignHp(u) + Math.ceil(DATA.units.lich.hp * healShare));
        healed += hp - this.lichCampaignHp(u);
        return [{ type: 'lich', hp }];
      }
      const n = stackCount(u), cap = n * u.def.hp;
      const total = Math.min(cap, u.hp + n * Math.ceil(u.def.hp * healShare));
      healed += total - u.hp;
      // Back to individual creatures: all full except the top one.
      // Back in campaign units: artifact HP bonuses only exist in battle.
      const baseHp = DATA.units[u.type].hp, back = x => Math.max(1, Math.round(x / u.def.hp * baseHp));
      return Array.from({ length: n }, (_, i) => ({ type: u.type, hp: back(i < n - 1 ? u.def.hp : total - (n - 1) * u.def.hp) }));
    });
    if (b.ancestorJoin) c.army.push({ type: b.ancestorJoin, hp: DATA.units[b.ancestorJoin].hp });
    return { healed, healShare };
  },
  // Text of the victory window.
  victoryHtml(b, node, { loot, recycled, healed, healShare, found, ancestorText, pantheonText }) {
    let html = node.raidId
      ? `<h2>${node.name} zerschlagen</h2><p>${b.kills.length} Feinde gefallen. Die Armee kehrt nach ${esc(Campaign.armyNode().name)} zurück.</p>`
      : node.encounter
      ? `<h2>${node.name} abgewehrt</h2><p>${b.kills.length} Feinde gefallen. Der Weg ist frei, die Reise geht weiter.</p>`
      : `<h2>Sieg bei ${node.name}</h2><p>${node.name} gehört nun den Untoten. ${b.kills.length} Feinde gefallen.</p>`;
    if (b.silent) html += `<p class="good"><b>Lautlos.</b> Niemand hat Alarm geschlagen: Die Bedrohung steigt durch diesen Angriff nicht, und es bleibt mehr zu holen (+${Math.round(STEALTH.silentLoot * 100)} % Leichen und Knochen).</p>`;
    else if (b.bell) html += `<p class="small">Die Glocke hat geläutet – das Umland weiß Bescheid (Bedrohung +${STEALTH.bellThreat}).</p>`;
    if (b.burnt) html += `<p class="small">Noch während des Kampfes brannten die Scheiterhaufen: ${Math.round(b.burnt.share * 100)} % der Gefallenen sind verloren${b.burnt.souls ? `, aus dem Rauch blieben ${b.burnt.souls} Seelen` : ''}.</p>`;
    html += `
<h3>Beute</h3><p class="loot">${Object.entries(loot).filter(([, v]) => v > 0).map(([k, v]) => `<span class="cost">${resIcon(k, 20)}<b>${v}</b> ${RESOURCE_NAMES[k]}</span>`).join(' ') || 'nichts'}</p>${Object.values(recycled).some(v => v > 0) ? `<p class="small">Davon aus den eigenen Gefallenen zurückgewonnen: ${costHtml(recycled)}</p>` : ''}
      <p class="small">Die Überlebenden sammeln neue Kraft: +${Math.round(healShare * 100)} % ihrer Lebenspunkte (${healed} LP insgesamt).</p>${found}${ancestorText}${pantheonText}`;
    return html;
  },
  // Withdrawal, defeat or retreat: who gets away, what the window says.
  leaveField(result, b, c, node) {
    let html = '';
    if (result === 'withdraw') {
      // Everybody leaves the field as they are (no healing, no loot); the army stays at the place.
      c.army = this.survivors(0);
      { const r = this.risen(c.army); c.army = [...r, ...c.army]; }
      html = `<h2>Abzug</h2><p>Die Armee zieht geordnet von ${esc(node.name)} ab. Der Ort bleibt in Feindeshand.</p>`;
    } else if (result === 'defeat' && b.expedition) {
      c.army = [];
      html = `<h2>${esc(Expeditions.name(b.expedition))} vernichtet</h2><p>Der Kommandeur ist gefallen, sein Zug zerfällt. Der Lich verliert diese Diener.</p>`;
    } else if (b.expedition) {
      c.army = this.survivors(retreatLoss());
      { const r = this.risen(c.army); c.army = [...r, ...c.army]; }
      html = `<h2>Rückzug</h2><p>${esc(Expeditions.name(b.expedition))} zieht sich zurück und bleibt vor ${esc(node.name)} stehen. Gut ein Drittel der Truppen bleibt auf dem Feld (die Nachhut), der Kommandeur entkommt. Keine Beute.</p>`;
    } else if (result === 'defeat') {
      c.travel = null;
      c.army = [{ type: 'lich', hp: DATA.units.lich.hp }];
      c.nodeId = PHYLACTERY.id; c.prevNodeId = null;
      const deathDays = Base.lichDeathDays(); Story.on('lichDeath');
      Campaign.advanceDays(deathDays);
      html = `${Art.window('tod_lich')}<h2>Der Lich fällt</h2><p>Die Armee zerfällt zu Staub. ${deathDays} ${deathDays === 1 ? 'Tag' : 'Tage'} später erwacht der Lich erneut im Hügelgrab am Wilseder Berg.</p>`;
    } else {
      // Retreat: the army gets away, a quarter of every stack stays behind as rearguard.
      c.travel = null;
      c.army = this.survivors(retreatLoss());
      html = `<h2>Rückzug</h2><p>Die Armee löst sich vom Feind und bleibt ${node.encounter ? 'am Weg' : 'vor ' + esc(node.name)} stehen. Gut ein Drittel der Truppen fällt als Nachhut, Lich und Kommandeure entkommen. Keine Beute.</p>`;
      // The Lich fell before the retreat: if any undead got away, he rises among them.
      const risen = this.risen(c.army);
      if (risen.length) { c.army = [...risen, ...c.army]; html += this.risenText(risen); }
      else if (!c.army.length || (!Affliction.on('brittle') && !c.army.some(u => u.type === 'lich'))) {
        const deathDays = Base.lichDeathDays(); Story.on('lichDeath');
        c.army = [{ type: 'lich', hp: DATA.units.lich.hp }]; c.nodeId = PHYLACTERY.id; c.prevNodeId = null;
        Campaign.advanceDays(deathDays);
        html += `<p class="small">Niemand ist entkommen. ${deathDays} ${deathDays === 1 ? 'Tag' : 'Tage'} später erwacht der Lich im Hügelgrab.</p>`;
      }
    }
    return html;
  },
  // Losses with portraits (own stacks; summoned ones do not count). After a defeat or retreat all stay behind.
  lossesHtml(b, result) {
    const losses = [];
    for (const u of b.units) {
      if (u.side !== 'player' || u.summoned || u.type === 'lich') continue;   // the Lich always returns
      const left = !u.alive || result === 'defeat' ? 0 : b.kept && b.kept.has(u) ? b.kept.get(u) : stackCount(u);
      if (u.startCount - left > 0) losses.push({ type: u.type, n: u.startCount - left, of: u.startCount });
    }
    return `<h3>Verluste</h3>${losses.length ? `<div class="losses">${losses.map(l => `<div class="lossRow" title="${esc(DATA.units[l.type].name)}: ${l.n} von ${l.of} verloren">${portraitHtml(l.type, DATA.units[l.type])}<span><b>−${l.n}</b> ${esc(DATA.units[l.type].name)}<br><span class="small">${l.of - l.n} von ${l.of} übrig</span></span></div>`).join('')}</div>` : '<p class="small">Keine – alle Untoten haben den Kampf überstanden.</p>'}`;
  },
});
