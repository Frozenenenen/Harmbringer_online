// Skill tree of the Lich (data: skills). Six paths, four steps each, learned in order.
// Points: 1 at the start, more with every conquest (1 + floor(sqrt(2 x conquered places))).
const Skills = {
  owned() { const c = game.campaign; return c ? (c.skills = c.skills || []) : []; },
  has(id) { return this.owned().includes(id); },
  all() { return this._all || (this._all = Object.entries(DATA.skills || {}).flatMap(([k, p]) => p.steps.map((s, i) => ({ ...s, path: k, i })))); },
  legacy() { return (game.campaign && game.campaign.legacySkills) || 0; },
  points() { return this.legacy() + 1 + Math.floor(Math.sqrt(2 * DATA.nodes.filter(n => n.type !== 'PHYLACTERY' && Campaign.isConquered(n)).length)); },
  free() { return Math.max(0, this.points() - this.owned().length); },
  // Conquests needed for the next point.
  nextAt() { const p = this.points() - this.legacy(); return Math.ceil(p * p / 2); },
  blocker(s) {
    if (this.has(s.id)) return 'Gelernt';
    if (s.i > 0 && !this.has(DATA.skills[s.path].steps[s.i - 1].id)) return 'Erst die Stufe davor';
    if (!this.free()) return 'Kein Punkt frei';
    if (Coop.role === 'guest') return 'Nur der Lich lernt';
    return null;
  },
  learn(id) {
    const s = this.all().find(x => x.id === id); if (!s || this.blocker(s)) return false;
    this.owned().push(id);
    UI.toast(`${DATA.skills[s.path].name}: ${s.name}. ${s.text}`, 5); UI.news(`Der Lich lernt ${s.name} (${DATA.skills[s.path].name}).`, 'world');
    SaveGame.save(); UI.updateHeader();
    return true;
  }
};

