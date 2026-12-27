const Recruitment = {
  canRecruitAt(node) { return node && node.type in RECRUIT_AT && (node.type === 'PHYLACTERY' || Campaign.isConquered(node)); },
  candidates(node = this.site()) {
    const allow = RECRUIT_AT[node.type];
    return Object.entries(DATA.units).filter(([k, u]) => u.side === 'undead' && k !== 'lich' && (!allow || allow.includes(k)) && Knowledge.known(k));
  },
  // Returns null if recruitable, otherwise a German reason.
  // Where recruiting happens: where the army stands, or the barrow (debug: recruiting from afar).
  site() { return this.remote ? PHYLACTERY : Campaign.armyNode(); },
  blocker(type) {
    const u = DATA.units[type], c = game.campaign;
    const here = this.site();
    if (!this.canRecruitAt(here)) return 'Hier kann nicht rekrutiert werden';
    if (!this.candidates(here).some(([k]) => k === type)) return 'Nicht an diesem Ort';
    if (!Knowledge.known(type)) return 'Unbekannt';
    const pr = Base.producer(type);
    if (pr && Base.level(pr.k) < pr.level) return `Benötigt ${DATA.baseBuildings[pr.k].name} Stufe ${pr.level}`;
    if (u.requiresPantheon && !Base.level('knowledgeAltar')) return 'Benötigt Wissensaltar';
    for (const [k, v] of Object.entries(u.cost || {})) if ((c.resources[k] || 0) < v) return `Zu wenig ${RESOURCE_NAMES[k]}`;
    if (Campaign.commandUsed() + u.commandPoints > Campaign.commandLimit()) return 'Kommandolimit erreicht';
    return null;
  },
  // How many of `type` can be raised right now (resources and command).
  maxAffordable(type) {
    if (this.blocker(type)) return 0;
    const u = DATA.units[type], c = game.campaign;
    let n = Infinity;
    for (const [k, v] of Object.entries(u.cost || {})) if (v > 0) n = Math.min(n, Math.floor((c.resources[k] || 0) / v));
    if (u.commandPoints > 0) n = Math.min(n, Math.floor((Campaign.commandLimit() - Campaign.commandUsed()) / u.commandPoints));
    return n === Infinity ? 99 : Math.max(0, n);
  },
  recruitMany(type, count) {
    if (Coop.role === 'guest') { const n = Math.min(count, this.maxAffordable(type)); if (n > 0) Coop.cmd({ op: 'recruit', type, n }); }
    let done = 0;                             // (a coop guest also recruits in his local view, the host confirms)
    while (done < count && this.recruit(type)) done++;
    return done;
  },
  recruit(type) {
    if (this.blocker(type)) return false;
    const u = DATA.units[type], c = game.campaign;
    for (const [k, v] of Object.entries(u.cost || {})) c.resources[k] -= v;
    c.army.push({ type, hp: u.hp });
    if (u.commander) Story.gain('commander', type);
    SaveGame.save();
    return true;
  }
};

