// =============================================================================
// Save slots (Kevin, 30.12.2026): every campaign lives in a slot of its own (c.slot) and is written there with
// every save; SAVE_KEY holds the one played last. A new campaign takes the first empty slot; if all are taken,
// the player says which one goes. Test campaigns (c.debugJump) and guests in co-op have no slot.
// =============================================================================
Object.assign(SaveGame, {
  SLOTS: 5,
  slotKey(i) { return SAVE_KEY + '_slot' + i; },
  has(i) { try { return !!localStorage.getItem(this.slotKey(i)); } catch (e) { return false; } },
  free() { for (let i = 0; i < this.SLOTS; i++) if (!this.has(i)) return i; return -1; },
  pack(json) { return `{"at":${JSON.stringify(new Date().toLocaleString('de-DE'))},"c":${json}}`; },
  writeOwn(json) { const c = game.campaign; if (Number.isInteger(c.slot) && !c.debugJump) localStorage.setItem(this.slotKey(c.slot), this.pack(json)); },
  readSlot(i) { try { const raw = localStorage.getItem(this.slotKey(i)); if (!raw) return null; const w = JSON.parse(raw); w.c.slot = i; return { at: w.at, c: this.parse(JSON.stringify(w.c)) }; } catch (e) { return null; } },
  // A copy of the running campaign in another slot, for example before a big battle.
  writeSlot(i) {
    try { localStorage.setItem(this.slotKey(i), this.pack(JSON.stringify({ ...game.campaign, slot: i }))); UI.toast(`Kopie in Platz ${i + 1} gespeichert.`, 3.5, false); }
    catch (e) { UI.toast('Speichern nicht möglich (Browser-Speicher voll oder gesperrt).', 3.5, false); }
  },
  deleteSlot(i) {
    try { localStorage.removeItem(this.slotKey(i)); const last = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (last && last.slot === i && game.mode === 'intro') this.clear(); } catch (e) { /* ignore */ }
  },
  // Every start of a campaign: older saves without a slot get an empty one, and nobody writes into the slot of another campaign.
  settle(c) {
    if (c.debugJump) return;
    try {
      const w = Number.isInteger(c.slot) ? JSON.parse(localStorage.getItem(this.slotKey(c.slot)) || 'null') : null;
      if (!Number.isInteger(c.slot) || (w && w.c && w.c.runId !== c.runId)) { const i = this.free(); if (i < 0) delete c.slot; else c.slot = i; }
    } catch (e) { delete c.slot; }
    c.runId = c.runId || Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  },
  claim(c, i) { if (Number.isInteger(i)) { this.deleteSlot(i); c.slot = i; } },
  info(c) {
    if (!c) return null;
    const won = Object.entries(c.owners).filter(([id, f]) => id !== PHYLACTERY.id && f === 'UNDEAD').length;
    return `${Campaign.dateString(c.dayCount, c.era || Era.BASE)} · Tag ${c.dayCount + 1} · ${won} Orte erobert · ${c.army.length} Untote`;
  },
  row(i, tag, buttons) {
    const sl = this.readSlot(i);
    return `<div class="recruitRow"><div></div><div><b>Platz ${i + 1}</b>${tag ? ` <span class="uchip">${tag}</span>` : ''}<br><span class="small">${sl ? sl.c ? `${esc(this.info(sl.c))}<br>zuletzt gespielt ${esc(sl.at)}` : 'nicht lesbar' : this.has(i) ? 'nicht lesbar' : 'leer'}</span></div><div class="recruitBtns">${buttons(this.has(i))}</div></div>`;
  },
  // A slot for a new campaign: the first empty one, otherwise the player chooses what is overwritten.
  fresh(start, back) {
    const i = this.free(); if (i >= 0) return start(i);
    let lost = null; try { const c = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (c && !c.debugJump && !Number.isInteger(c.slot)) lost = c; } catch (e) { /* ignore */ }
    UI.modal(`${Art.banner('spielstaende')}<h2>Welcher Spielstand soll weg?</h2><p>Alle ${this.SLOTS} Plätze sind belegt. Der neue Feldzug überschreibt den Platz, den du wählst.</p>
      ${lost ? '<p class="bad">Der zuletzt gespielte Feldzug liegt auf keinem Platz und geht dabei ebenfalls verloren.</p>' : ''}
      ${[...Array(this.SLOTS).keys()].map(k => this.row(k, '', () => `<button data-over="${k}">Überschreiben</button>`)).join('')}`,
      [{ label: 'Zurück', primary: true, keepOpen: !!back, action: () => back && back() }]);
    document.querySelectorAll('#modalBody [data-over]').forEach(b => b.onclick = () => start(+b.dataset.over));
  },
  // Download the current campaign as a file (works under file:// too).
  exportFile() {
    const blob = new Blob([JSON.stringify({ game: 'Harmbringer', version: typeof BUILD !== 'undefined' ? BUILD.version : 0, savedAt: new Date().toISOString(), glory: Glory.read(), c: game.campaign })], { type: 'application/json' });
    const a = document.createElement('a'), c = game.campaign;
    a.href = URL.createObjectURL(blob); a.download = `harmbringer_tag${c.dayCount}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  importFile(back) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = async () => { const f = inp.files[0]; if (f) this.importText(await f.text(), back); };
    inp.click();
  },
  importText(text, back) {
    try {
      const w = JSON.parse(text), raw = w.c || w; if (!this.parse(JSON.stringify(raw))) throw new Error('bad');
      if (w.glory) Glory.merge(w.glory);
      this.fresh(i => { this.claim(raw, i); const c = this.parse(JSON.stringify(raw)); UI.closeModal(); if (game.battle) Battle.exit(); startGame(c); UI.toast(`Spielstand geladen: ${this.info(c)}`, 5, false); }, back);
    } catch (e) { UI.toast('Diese Datei ist kein Harmbringer-Spielstand.', 3.5, false); }
  },
  ask(title, text, label, yes, back) { UI.modal(`<h2>${title}</h2><p>${text}</p>`, [{ label: 'Zurück', keepOpen: true, action: back }, { label, primary: true, keepOpen: true, action: yes }]); },
  open(fromIntro = false) {
    const inGame = !fromIntro && game.campaign && game.mode === 'world', own = inGame ? game.campaign.slot : null, again = () => this.open(fromIntro), test = inGame && game.campaign.debugJump;
    const buttons = i => has => i === own && !test ? '' : `${inGame && !test ? `<button data-sv="save" data-i="${i}" title="Kopie des laufenden Feldzugs hier ablegen">Kopie hierher</button>` : ''}${has ? `<button data-sv="load" data-i="${i}">Laden</button><button data-sv="del" data-i="${i}">Löschen</button>` : ''}`;
    UI.modal(`${Art.banner('spielstaende')}<h2>Spielstände</h2><p class="small">Jeder Feldzug hat seinen eigenen Platz und wird dort nach Kämpfen, Reisen und Aktionen von selbst gespeichert. Ein neuer Feldzug nimmt den nächsten leeren Platz.</p>
      ${inGame && !Number.isInteger(own) && !test ? '<p class="bad">Der laufende Feldzug hat keinen Platz, weil alle belegt sind. Lege eine Kopie ab oder sichere ihn als Datei.</p>' : ''}${test ? '<p class="small">Gerade läuft ein Testfeldzug, der keinen Platz belegt.</p>' : ''}
      ${[...Array(this.SLOTS).keys()].map(i => this.row(i, i === own && !test ? 'läuft gerade' : '', buttons(i))).join('')}
      <p>${inGame ? '<button data-sv="export">Als Datei sichern</button> ' : ''}<button data-sv="import">Datei laden</button></p>`, [{ label: 'Schließen', primary: true, action: () => { if (fromIntro) showIntro(); } }]);
    document.querySelectorAll('#modalBody [data-sv]').forEach(b => b.onclick = () => this.act(b.dataset.sv, +b.dataset.i, again));
  },
  act(k, i, again) {
    const n = `Platz ${i + 1}`;
    if (k === 'save') { const put = () => { this.writeSlot(i); again(); }; return this.has(i) ? this.ask(`${n} überschreiben?`, 'Der Spielstand dort geht verloren.', 'Überschreiben', put, again) : put(); }
    if (k === 'del') return this.ask(`${n} löschen?`, 'Der Spielstand lässt sich nicht zurückholen.', 'Löschen', () => { this.deleteSlot(i); again(); }, again);
    if (k === 'export') return this.exportFile();
    if (k === 'import') return this.importFile(again);
    const sl = this.readSlot(i); if (!sl || !sl.c) return UI.toast('Dieser Stand passt nicht mehr zum Spiel.');
    UI.closeModal(); if (game.battle) Battle.exit(); startGame(sl.c); UI.toast(`${n} geladen.`, 3.5, false);
  }
});
