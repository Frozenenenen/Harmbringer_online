// UI: endings and the hundred years of sleep.
Object.assign(UI, {
  // The summit first; then he sleeps, or (with his full name) the player chooses.
  showEnd() { game.mode = 'end'; Story.on('finale').then(() => TrueName.complete() ? this.chooseEnding() : this.ending('silence')); },
  chooseEnding() {
    game.mode = 'end';
    this.modal(`${Art.window('sieg_brocken')}<h2>Der Name</h2>
      <p>Auf dem Brocken ist es still. Der Lich könnte heimkehren und schlafen, bis wieder ein Feuer brennt. Doch er weiß jetzt, wie er heißt, und wer einen Namen hat, hat auch einen Tod.</p>
      <p><b>${esc(DATA.trueName.full)}</b>, ${esc(DATA.trueName.meaning)}.</p>`,
      [{ label: 'Schweigen und schlafen', action: () => this.ending('silence') }, { label: 'Den Namen aussprechen', primary: true, action: () => this.ending('name') }]);
  },
  ending(kind) {
    const c = game.campaign;
    c.ending = kind; c.endingOpen = false; c.sparedHeirs = Song.living();      // for New Game+
    SaveGame.save();
    return Story.gain('ending', kind).then(() => this.showEndModal());
  },
  showEndModal() {
    const c = game.campaign, glory = Glory.victory(); Era.markFinished();
    const conquered = DATA.nodes.filter(n => Campaign.isConquered(n)).length;
    game.mode = 'end';
    const named = c.ending === 'name', nf = TrueName.found().length;
    this.modal(`${Art.window(named ? 'fuerst' : 'sieg_brocken')}<h2>${named ? 'Der Fürst der Heide ist tot' : 'Der Brocken ist gefallen'}</h2>
      ${named ? '<p>Diesmal wirklich. Sein Heer legt sich hin, wo es steht, und niemand ruft es mehr. Im August blüht auf den grauen Stellen der Heide zum ersten Mal wieder das Kraut.</p>'
        : `<p>Das Lied, das den Lich einst unter den Stein bannte, ist verstummt. Seine Rache ist vollbracht. Er wird schlafen – bis auf dem Brocken wieder ein Feuer brennt.</p>${nf < TrueName.ids().length ? `<p class="small">Seinen Namen hat er nicht wiedergefunden (${nf} von ${TrueName.ids().length} Bruchstücken). Es gibt noch ein anderes Ende.</p>` : ''}`}
      <table><tr><td>Vergangene Tage</td><td>${c.dayCount}</td></tr><tr><td>Kämpfe</td><td>${c.battles}</td></tr>
      <tr><td>Eroberte Orte</td><td>${conquered} von ${DATA.nodes.length - 1}</td></tr><tr><td>Datum</td><td>${Campaign.dateString(c.dayCount)}</td></tr>
      <tr><td>Ruhm</td><td><b>+${glory}</b> (insgesamt ${Glory.total()}, ${esc(Glory.rank().name)})</td></tr></table>`,
      [{ label: Era.later() ? `Hundert Jahre schlafen (${Era.later()})` : `Noch einmal erwachen (${Era.year}, Runde ${Era.level + 1})`, primary: true, keepOpen: true, action: () => this.sleep() },
        { label: 'Neues Spiel', keepOpen: true, action: () => Glory.choose('Neues Spiel', Era.BASE, 'Erwachen', () => SaveGame.fresh(newGame, () => this.showEndModal()), () => this.showEndModal()) },
        { label: 'Rückblick', keepOpen: true, action: () => Retrospect.open(() => this.showEndModal()) },
        ...(TrueName.complete() ? [{ label: 'Anders entscheiden', action: () => this.chooseEnding() }] : []),
        ...(named ? [] : [{ label: 'Weiter umherziehen', action: () => { game.mode = 'world'; } }])]);
  },

  // New Game+: what stays, what is lost, then the choice of afflictions.
  sleep() {
    const c = game.campaign, L = Era.legacy(c), y = Era.later() || Era.year, list = (a, f) => a.length ? a.map(f).join(', ') : 'nichts';
    this.modal(`${Art.window('sieg_brocken')}<h2>Hundert Jahre schlafen</h2>
      <p>Der Lich legt sich in sein Grab. Wenn er wieder aufwacht, schreibt man das Jahr <b>${y}</b>. Die Städte sind größer, die Dörfer haben Büchsen, und jemand hat sich auf ihn vorbereitet.</p>
      <h3>Das nimmt er mit</h3><ul><li><b>Alle Forschungen</b> (${L.upgrades.length}) und <b>alle Pfade</b> (${L.skills.length} Stufen)</li><li><b>${L.knowledge} Wissen</b> und die erkundete Karte</li>
        <li>Getragene Artefakte: ${list(L.artifacts, a => esc(DATA.artifacts[a].name))}</li><li>Die Gebäude, um eine Stufe verfallen</li>${L.nameKnown ? '<li>Seinen Namen</li>' : ''}</ul>
      <h3>Das ist verloren</h3><p>Das Heer, die Vorräte und alle eroberten Orte.</p>`,
      [{ label: 'Zurück', keepOpen: true, action: () => this.showEndModal() }, { label: 'Schlafen', primary: true, keepOpen: true, action: () => Glory.choose(`Das Jahr ${y}`, y, 'Schlafen', () => Era.nextRound(c), () => this.sleep()) }]);
  },
});
