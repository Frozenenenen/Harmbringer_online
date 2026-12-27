// =============================================================================
// Song of the seven (DATA.song): six heiresses on the map each keep one verse, the witch queen on
// the Brocken the seventh. In the final battle the song rises once per round up to the number of
// living verses; it weakens the undead and at the seventh step takes a turn from the Lich.
// A hit on the queen or a wiped out witch stack breaks a verse; it ends when the queen falls.
// Nothing is stored: an heiress is dead once her place was conquered (like every leader).
// =============================================================================
const Song = {
  heir(node) { return node && DATA.song.heirs[node.id]; },
  alive(id) { const c = game.campaign; return !(c.plundered || {})[id] && c.owners[id] !== 'UNDEAD'; },
  living() { return Object.keys(DATA.song.heirs).filter(id => this.alive(id)); },
  total() { return Object.keys(DATA.song.heirs).length + 1; },
  verses() { return this.living().length + 1; },
  // Known heiresses show a note on the map label.
  marked(node) { return !!this.heir(node) && this.alive(node.id); },
  reveal() {
    for (const id of this.living()) { const n = NODE_BY_ID[id]; Fow.note(n.q, n.r, DATA.song.revealRadius); }
    Fow.sig = '';
  },
  infoRow(node) {
    const H = this.heir(node), row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    if (H && this.alive(node.id)) return row('Erbin der Sieben', `♪ <b>${esc(H.name)}</b> kennt die Strophe „${esc(H.verse)}“.<br><span class="small">Fällt sie, wird das Lied am Brocken schwächer.</span>`);
    if (H) return row('Erbin der Sieben', `${esc(H.name)} ist tot, die Strophe „${esc(H.verse)}“ verstummt.`);
    if (!node.finale || game.campaign.won) return '';
    return row('Lied der Sieben', `♪ <b>${this.verses()} von ${this.total()}</b> Strophen leben.<br><span class="small">Je Runde steigt das Lied eine Stufe, höchstens bis ${this.verses()}. Je Stufe: Lich −${Math.round(DATA.song.lichPerStep * 100)} %, Untote −${Math.round(DATA.song.undeadPerStep * 100)} % Schaden.${this.verses() >= DATA.song.bannedAt ? ` Bei Stufe ${DATA.song.bannedAt} verliert der Lich einen Zug.` : ''} Wer die Erbinnen vorher besiegt, schwächt es.</span>`);
  },
  // --- battle ---
  queen(b) { return b.units.find(u => u.alive && u.type === 'brockenhexe'); },
  start(b) {
    const H = this.heir(b.node);
    for (const u of b.units) if (H && u.type === 'erbin') u.def = { ...u.def, name: H.name };
    if (!b.node.finale || !this.queen(b)) return;
    b.song = { step: 0, max: this.verses(), broken: false };
    Battle.log(`Das Lied der Sieben: ${b.song.max} von ${this.total()} Strophen leben. Je Runde wird es stärker und schwächt die Untoten. Wer die Hexenkönigin trifft oder eine Gruppe Hexen auslöscht, unterbricht es.`, 'hit');
  },
  hit(u, dmg) {
    const s = game.battle && game.battle.song;
    if (s && dmg > 0 && u.type === 'brockenhexe') s.broken = true;
  },
  fallen(u) {
    const b = game.battle, s = b && b.song; if (!s) return;
    if (u.type === 'hexe') s.broken = true;
    if (u.type === 'brockenhexe') { b.song = null; Battle.log('Das Lied ist verstummt.', 'good'); UI.toast('Das Lied ist verstummt.', 4); }
  },
  roundEnd() {
    const b = game.battle, s = b.song, q = s && this.queen(b);
    if (!s || !q || q.alert !== 'alarmed') return;      // unaware: nobody sings yet
    if (s.broken) {
      s.broken = false; s.step = Math.max(0, s.step - 1);
      Battle.log(`Das Lied stockt (Stufe ${s.step}).`, 'good'); return;
    }
    if (s.step < s.max) { s.step++; Battle.log(`Das Lied wird lauter: Stufe ${s.step} von ${s.max}.`, 'hit'); }
    if (s.step === 1) Narrator.hint('Die Hexen singen das Lied, das den Lich einst band. Jede Runde wird es stärker. Trefft die Hexenkönigin oder löscht eine Gruppe Hexen aus, um es zu unterbrechen.', 'song');
    if (s.step < DATA.song.bannedAt) return;
    const lich = b.units.find(u => u.alive && u.type === 'lich'); if (!lich) return;
    s.step = DATA.song.afterBan;
    Abilities.addStatus(lich, 'STUNNED', 1);
    UI.toast('Alle sieben Strophen! Der Lich ist gebannt und verliert einen Zug.', 5, false);
    Battle.log(`Das Bannlied ist vollendet: Der Lich verliert einen Zug. Das Lied beginnt neu (Stufe ${s.step}).`, 'hit');
  },
  damageMul(b, att) {
    const s = b && b.song; if (!s || !s.step || !att || att.side !== 'player') return 1;
    return 1 - s.step * (att.type === 'lich' ? DATA.song.lichPerStep : DATA.song.undeadPerStep);
  },
  hud(b) {
    const s = b.song; if (!s) return '';
    const S = DATA.song;
    return ` · <span class="songHud" title="Das Lied der Sieben, Stufe ${s.step} von ${s.max}: Lich −${Math.round(s.step * S.lichPerStep * 100)} %, Untote −${Math.round(s.step * S.undeadPerStep * 100)} % Schaden. Steigt jede Runde.${s.max >= S.bannedAt ? ` Bei Stufe ${S.bannedAt} verliert der Lich einen Zug.` : ''} Unterbrechen: Hexenkönigin treffen oder eine Gruppe Hexen auslöschen.">♪ Lied ${s.step}/${s.max}${s.broken ? ' (gestört)' : ''}</span>`;
  },
  // Text for the victory window at an heiress' place.
  victoryText(node, wasAlive) {
    const H = this.heir(node); if (!H || !wasAlive) return '';
    return `<h3>Eine Erbin der Sieben</h3><p><b>${esc(H.name)}</b> ist tot, die Strophe „${esc(H.verse)}“ verstummt. Am Brocken leben noch <b>${this.verses()} von ${this.total()}</b> Strophen.</p>`;
  }
};

// =============================================================================
// His true name (DATA.trueName): five fragments at old places, on top of the usual loot. Each one
// shows the way to the nearest open one. All five: ability LichTrueName and a second ending.
// Nothing is stored: a fragment is found once its place was conquered (old saves count as well).
// =============================================================================
const TrueName = {
  ids() { return Object.keys(DATA.trueName.fragments); },
  has(id) { const c = game.campaign; return !!c && (!!c.nameKnown || !!(c.plundered || {})[id] || c.owners[id] === 'UNDEAD'); },
  found() { return this.ids().filter(id => this.has(id)); },
  complete() { return this.ids().every(id => this.has(id)); },
  spelled() { return this.ids().map(id => this.has(id) ? DATA.trueName.fragments[id].part : '…').join(' · '); },
  // Nearest open fragment, seen from a place.
  next(from) {
    return this.ids().filter(id => !this.has(id)).map(id => NODE_BY_ID[id])
      .sort((a, b) => hexDistance(from.q, from.r, a.q, a.r) - hexDistance(from.q, from.r, b.q, b.r))[0] || null;
  },
  marked(node) { return !!DATA.trueName.fragments[node.id] && !this.has(node.id) && this.found().length > 0; },
  infoRow(node) {
    const F = DATA.trueName.fragments[node.id]; if (!F) return '';
    const row = t => `<tr><td>Sein Name</td><td>${t}</td></tr>`;
    if (this.has(node.id)) return row(`Bruchstück „<b>${esc(F.part)}</b>“, ${esc(F.text)}.`);
    return row(this.found().length ? '❖ Hier liegt ein Bruchstück seines Namens.' : 'Etwas an diesem Ort kennt den Lich noch.');
  },
  // Text for the victory window; also shows the next place on the map.
  victory(node) {
    const F = DATA.trueName.fragments[node.id]; if (!F) return '';
    const N = DATA.trueName, n = this.found().length, nx = this.next(node);
    if (nx) { Fow.note(nx.q, nx.r, DATA.song.revealRadius); Fow.sig = ''; }
    if (this.complete()) {
      setTimeout(() => Narrator.speak('lich', `${N.full}. So hieß ich: ${N.meaning}. Einen Harmbringer habt ihr daraus gemacht.`, 'truename'), 1500);
      UI.news(`Der Lich kennt seinen Namen wieder: ${N.full}.`, 'world');
      return `<h3>Sein wahrer Name</h3><p><b>${esc(N.full)}</b>, „${esc(N.meaning)}“. Der Lich kann ihn nun einmal je Kampf aussprechen: Alle Gegner sind verflucht, und am Brocken bricht das Lied. Am Ende seines Weges hat er damit auch eine Wahl.</p>`;
    }
    return `<h3>Ein Bruchstück seines Namens</h3><p><b>${esc(this.spelled())}</b> <span class="small">(${n} von ${this.ids().length})</span><br>${nx ? `Der Klang führt weiter nach <b>${esc(nx.name)}</b> (❖ auf der Karte).` : ''}</p>`;
  },
  inventoryHtml() {
    const N = DATA.trueName, n = this.found().length;
    if (!n) return '';
    return `<h3>Sein Name</h3><p><b>${esc(this.complete() ? N.full : this.spelled())}</b> <span class="small">${this.complete() ? `„${esc(N.meaning)}“ · Fähigkeit „Der wahre Name“ (einmal je Kampf)` : `${n} von ${this.ids().length} Bruchstücken`}</span></p>
      <ul class="small">${this.found().map(id => `<li>„${esc(N.fragments[id].part)}“, ${esc(N.fragments[id].text)} (${esc(NODE_BY_ID[id].name)})</li>`).join('')}</ul>`;
  },
  // Spoken in battle: the song of the seven falls silent and starts again from nothing.
  spoken(b) {
    Battle.log(`Der Lich spricht seinen Namen: ${DATA.trueName.full}!`, 'good');
    if (!b.song) return;
    b.song.step = 0; b.song.broken = false;
    Battle.log('Das Lied bricht ab. Die Hexen müssen von vorn beginnen.', 'good');
    UI.toast('Der wahre Name bricht das Lied.', 4);
  }
};

