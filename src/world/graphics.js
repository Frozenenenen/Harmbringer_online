// =============================================================================
// Graphics options (menu "Grafik"), kept in the browser.
// =============================================================================
const GFX = {
  PRESETS: { niedrig: { density: 0.35, view: 0.7, res: 1, shadows: false, models: false, torches: 0 }, mittel: { density: 0.7, view: 0.85, res: 1.5, shadows: true, models: true, torches: 2 }, hoch: { density: 1, view: 1, res: 2, shadows: true, models: true, torches: 4 }, ultra: { density: 1.6, view: 1.35, res: 2, shadows: true, models: true, torches: 6 } },
  NAMES: { niedrig: 'Niedrig', mittel: 'Mittel', hoch: 'Hoch', ultra: 'Ultra' },
  v: { density: 1, view: 1, res: 2, shadows: true, models: true, torches: 4, far: true, discs: false },
  init() { try { Object.assign(this.v, JSON.parse(localStorage.getItem('hb_gfx') || '{}')); } catch (e) { /* storage blocked */ } },
  preset() { return Object.keys(this.PRESETS).find(k => Object.entries(this.PRESETS[k]).every(([a, b]) => this.v[a] === b)) || null; },
  set(o) {
    Object.assign(this.v, o); try { localStorage.setItem('hb_gfx', JSON.stringify(this.v)); } catch (e) { /* storage blocked */ }
    const v = game.view; if (!v.renderer) return;
    v.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.v.res)); v.renderer.setSize(window.innerWidth, window.innerHeight);
    if (v.vegetation) v.vegetation.reset(); game.tokensShown = null;
  },
  open() {
    const v = this.v, p = this.preset(), btn = (k, val, t) => `<button data-g="${k}" data-v="${val}" class="${String(v[k]) === String(val) ? 'primary' : ''}">${t}</button>`;
    const row = (t, note, b) => `<div class="gRow"><div><b>${t}</b><div class="small">${note}</div></div><div class="gBtns">${b}</div></div>`;
    UI.modal(`<h2>Grafik</h2>
      ${row('Voreinstellung', 'Läuft es ruckelig: eine Stufe niedriger.', Object.keys(this.PRESETS).map(k => `<button data-p="${k}" class="${p === k ? 'primary' : ''}">${this.NAMES[k]}</button>`).join(''))}
      ${row('Bewuchs und Objekte', 'Wie dicht Bäume, Sträucher, Gras und Steine stehen.', btn('density', 0, 'Aus') + btn('density', 0.35, 'Wenig') + btn('density', 0.7, 'Mittel') + btn('density', 1, 'Viel') + btn('density', 1.6, 'Sehr viel'))}
      ${row('Sichtweite der Objekte', 'Bis wohin die Landschaft bewachsen ist.', btn('view', 0.7, 'Nah') + btn('view', 0.85, 'Mittel') + btn('view', 1, 'Weit') + btn('view', 1.35, 'Sehr weit'))}
      ${row('Objekte beim Herauszoomen', 'Weit draußen auf der Weltkarte Wälder weiter zeigen.', btn('far', true, 'Zeigen') + btn('far', false, 'Ausblenden'))}
      ${row('Gebäude, Bäume, Tiere', 'In der Nähe als 3D-Modelle oder überall als Bilder.', btn('models', true, '3D-Modelle') + btn('models', false, 'Bilder'))}
      ${row('Schatten', 'Weiche Schatten unter Bäumen und Häusern; im Kampf werfen Sonne, Mond und Fackeln echte Schatten.', btn('shadows', true, 'An') + btn('shadows', false, 'Aus'))}
      ${row('Fackellicht im Kampf', 'Wie viele Fackeln nachts echtes Licht (mit Schatten) werfen; alle anderen leuchten nur den Boden an. Gilt ab dem nächsten Kampf.', btn('torches', 0, 'Nur Schein') + btn('torches', 2, '2') + btn('torches', 4, '4') + btn('torches', 6, '6'))}
      ${row('Auflösung', 'Der größte Hebel für schwache Grafikkarten.', btn('res', 0.75, 'Halb') + btn('res', 1, 'Normal') + btn('res', 1.5, 'Hoch') + btn('res', 2, 'Voll'))}
      ${row('Figuren im Kampf', 'Auch mit Taste F im Kampf.', FigureStyle.ORDER.map(k => `<button data-fig="${k}" class="${FigureStyle.get() === k ? 'primary' : ''}">${FigureStyle.NAMES[k]}</button>`).join(''))}
      ${row('Figuren weit draußen', 'Beim Herauszoomen im Kampf.', btn('discs', false, 'Figuren bleiben') + btn('discs', true, 'Scheiben mit Namen'))}
      <p class="small">Bilder je Sekunde zurzeit: <b>${Math.round(game.fps || 0)}</b></p>`, [{ label: 'Schließen', primary: true }]);
    const m = $('modalBody'), re = () => { const y = m.scrollTop; this.open(); $('modalBody').scrollTop = y; };
    m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const x = b.dataset.v; this.set({ [b.dataset.g]: x === 'true' ? true : x === 'false' ? false : +x }); re(); });
    m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { this.set(this.PRESETS[b.dataset.p]); re(); });
    m.querySelectorAll('[data-fig]').forEach(b => b.onclick = async () => { if (FigureStyle.get() !== b.dataset.fig) await FigureStyle.cycle(); re(); });
  }
};
GFX.init();

