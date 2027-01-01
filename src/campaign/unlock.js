// =============================================================================
// The barrow opens step by step (Kevin, 02.01.2027): the paths of the Lich after the first battle, building after
// the third, research once the first medium-sized place (battlefield 32 or larger) is taken. Later eras and test
// campaigns have everything from the start. Each new part is announced once (c.unlocked) in the battle result.
// =============================================================================
const UNLOCK = {
  lich: { battles: 1, name: 'Pfade des Lichs', why: 'nach dem ersten Kampf' },
  build: { battles: 3, name: 'Gebäude', why: 'nach dem dritten Kampf' },
  research: { size: 32, name: 'Forschung', why: 'sobald ein mittelgroßer Ort erobert ist' }
};
const Unlock = {
  all() { const c = game.campaign; return !c || Era.year !== Era.BASE || !!c.debugJump || !!c.debugInstant; },
  has(k) {
    const c = game.campaign, U = UNLOCK[k]; if (!U || this.all()) return true;
    if (U.battles) return (c.battles || 0) >= U.battles;
    return DATA.nodes.some(n => (n.size || 0) >= U.size && Campaign.isConquered(n));
  },
  any() { return Object.keys(UNLOCK).some(k => this.has(k)); },
  // Why a part is still closed, with how far it is (for tabs and the barrow button).
  why(k) {
    const c = game.campaign, U = UNLOCK[k]; if (this.has(k)) return '';
    const left = U.battles ? U.battles - (c.battles || 0) : 0;
    return `${U.name}: ${U.why}${left > 1 ? ` (noch ${left} Kämpfe)` : ''}.`;
  },
  // After a battle: what has just opened (announced once). Returns HTML for the result window.
  check() {
    const c = game.campaign; if (!c || this.all()) return '';
    c.unlocked = c.unlocked || [];
    const fresh = Object.keys(UNLOCK).filter(k => this.has(k) && !c.unlocked.includes(k)); if (!fresh.length) return '';
    c.unlocked.push(...fresh);
    const names = fresh.map(k => `<b>${UNLOCK[k].name}</b>`).join(' und ');
    const text = { lich: 'Der Lich erinnert sich an alte Kräfte: Mit jedem Kampf wächst er und kann Punkte auf seine Pfade verteilen.',
      build: 'Im Hügelgrab ist Platz für Werkstätten der Toten: Sie bringen neue Untote hervor und stärken die alten.',
      research: 'Aus den Schriften der eroberten Stadt lässt sich forschen: Jede Frage hat zwei Antworten, nur eine kann der Lich wählen.' };
    Narrator.say(`Neu im Hügelgrab: ${fresh.map(k => UNLOCK[k].name).join(' und ')}. ${fresh.map(k => text[k]).join(' ')}`);
    return `<div class="unlockNote"><b>Neu im Hügelgrab:</b> ${names}. ${fresh.map(k => text[k]).join(' ')} <span class="small">Öffnen: „Ausbau“ unten oder Taste B.</span></div>`;
  }
};
