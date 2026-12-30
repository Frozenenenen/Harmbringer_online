const SaveGame = {
  save() {
    if (Coop.role === 'guest') return;   // a guest never overwrites his own save with the host's world
    const json = JSON.stringify(game.campaign);
    try { localStorage.setItem(SAVE_KEY, json); this.writeOwn(json); this.full = false; }
    catch (e) { if (!this.full) UI.toast('Speichern nicht möglich (Browser-Speicher voll oder gesperrt).', 5, false); this.full = true; }
    if (Coop.role === 'host') Coop.pushSoon();
  },
  load() {
    try { return this.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; }
  },
  // A save file may come from anywhere: strip markup from every string (no HTML or script can get into
  // the page), drop prototype keys, force numbers to be numbers and keep only units, places, factions
  // and artifacts the game knows. Values themselves (resources, army size) are not checked: it is a
  // single-player game, editing one's own save is allowed.
  sanitize(raw) {
    const clean = v => {
      if (typeof v === 'string') return v.replace(/[<>"&`]/g, '');
      if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
      if (Array.isArray(v)) return v.map(clean);
      if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) if (!['__proto__', 'constructor', 'prototype'].includes(k)) o[k.replace(/[<>"&`]/g, '')] = clean(x); return o; }
      return typeof v === 'boolean' || v === null ? v : undefined;
    };
    const c = clean(raw);
    if (!c || typeof c !== 'object') return null;
    const num = (v, min = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, n) : min; };
    const army = a => (Array.isArray(a) ? a : []).filter(u => u && DATA.units[u.type] && DATA.units[u.type].side === 'undead')
      .map(u => ({ type: u.type, hp: Math.max(1, Math.min(num(u.hp, 1), DATA.units[u.type].hp * 10)) }));
    for (const k of ['dayCount', 'hour', 'battles', 'newsUnread', 'debugCommand', 'econVersion']) if (k in c) c[k] = num(c[k], k === 'debugCommand' ? -9999 : 0);
    for (const k of ['resources', 'threat']) if (c[k] && typeof c[k] === 'object') for (const r of Object.keys(c[k])) c[k][r] = num(c[k][r]);
    c.army = army(c.army);
    if (c.owners) for (const [id, f] of Object.entries(c.owners)) if (!NODE_BY_ID[id] || !DATA.factions[f]) delete c.owners[id];
    for (const k of ['garrisons', 'stranded']) if (c[k] && typeof c[k] === 'object') for (const id of Object.keys(c[k])) { if (!NODE_BY_ID[id]) delete c[k][id]; else c[k][id] = army(c[k][id]); }
    if (Array.isArray(c.expeditions)) c.expeditions = c.expeditions.filter(e => e && DATA.units[e.leader] && NODE_BY_ID[e.nodeId]).map(e => ({ ...e, army: army(e.army) }));
    for (const k of ['inventory', 'equipped']) if (k in c) c[k] = (Array.isArray(c[k]) ? c[k] : []).filter(id => DATA.artifacts[id]);
    if ('upgrades' in c) c.upgrades = (Array.isArray(c.upgrades) ? c.upgrades : []).filter(id => DATA.upgrades.some(u => u.id === id));
    if (c.research && !(DATA.upgrades.some(u => u.id === c.research.id))) c.research = null;
    if (c.research) c.research = { id: c.research.id, daysLeft: Math.max(1, Math.min(30, num(c.research.daysLeft, 1))) };
    if ('explored' in c) c.explored = (Array.isArray(c.explored) ? c.explored : []).slice(0, 6000).map(e => Array.isArray(e) ? [Math.round(num(e[0], 0)), Math.round(num(e[1], 0)), Math.max(1, Math.min(600, Math.round(num(e[2], 1))))] : null).filter(Boolean);
    delete c.difficulty; delete c.easiest;      // levels of difficulty, until version 265
    if ('afflictions' in c) c.afflictions = Affliction.valid(c.afflictions);
    if (c.runId && !/^[a-z0-9]{4,24}$/.test(c.runId)) delete c.runId;
    if ('skills' in c) c.skills = [...new Set((Array.isArray(c.skills) ? c.skills : []).filter(id => Skills.all().some(x => x.id === id)))];
    if (c.buildings && typeof c.buildings === 'object') for (const k of Object.keys(c.buildings)) { if (!DATA.baseBuildings[k]) delete c.buildings[k]; else c.buildings[k] = Math.min(num(c.buildings[k]), DATA.baseBuildings[k].levels.length); }
    if (Array.isArray(c.raids)) c.raids = c.raids.filter(r => r && DATA.factions[r.faction] && NODE_BY_ID[r.targetId] && r.garrison && typeof r.garrison === 'object')
      .map(r => { for (const t of Object.keys(r.garrison)) if (!DATA.units[t]) delete r.garrison[t]; else r.garrison[t] = num(r.garrison[t]); return r; });
    if (Array.isArray(c.news)) c.news = c.news.slice(-400);
    if (c.construction && !(c.construction.k && DATA.baseBuildings[c.construction.k])) c.construction = null;
    if (c.order && !NODE_BY_ID[c.order]) c.order = null;
    if (!(Number.isInteger(c.slot) && c.slot >= 0 && c.slot < this.SLOTS)) delete c.slot;
    if (c.march && !(Array.isArray(c.march.legs) && c.march.legs.every(l => l && NODE_BY_ID[l.fromId] && NODE_BY_ID[l.toId]))) c.march = null;
    return c;
  },
  // Turns a saved JSON string into a campaign (with migration of older saves), or null.
  parse(s) {
    try {
      if (!s) return null;
      const raw = JSON.parse(s);
      // A save of another epoch needs other data: it is only described here, startGame reloads the page for it.
      if (raw && Array.isArray(raw.army) && raw.owners && !Era.fits(raw)) return { foreign: s, era: Math.round(+raw.era) || Era.BASE, ngLevel: Math.round(+raw.ngLevel) || 0, dayCount: Math.round(+raw.dayCount) || 0, army: raw.army, owners: raw.owners, slot: raw.slot };
      const c = this.sanitize(raw);
      if (!c || !Array.isArray(c.army) || !c.owners || !NODE_BY_ID[c.nodeId]) return null;
      // Fill in fields that may be missing in older saves.
      const fresh = Campaign.create();
      // Saves from before the bone rescale (x60) get their bones converted once.
      if ((c.econVersion || 1) < 2 && c.resources) { c.resources.bones = (c.resources.bones || 0) * 60; c.econVersion = 2; }
      if ((c.econVersion || 1) < 3) { if (c.debugCommand) c.debugCommand *= 5; c.econVersion = 3; }
      c.travel = null;                 // an interrupted journey is not resumed after reloading
      // Places whose faction changed in the data (e.g. mythic places split into own factions) follow the data,
      // unless the undead own them (enemy factions never take places from each other).
      for (const n of DATA.nodes) if (c.owners[n.id] && c.owners[n.id] !== 'UNDEAD' && c.owners[n.id] !== n.faction) c.owners[n.id] = n.faction;
      return { ...fresh, ...c, resources: { ...fresh.resources, ...c.resources }, threat: { ...fresh.threat, ...c.threat },
        owners: { ...fresh.owners, ...c.owners } };   // new places added since the save keep their default owner
    } catch (e) { return null; }
  },
  clear() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }
};
