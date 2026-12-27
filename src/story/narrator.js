// Story bar at the bottom: the chronicler (book icon, italic serif, bordeaux line) or a character
// (portrait in a faction frame, name in small caps). Lines queue up; each story beat only once.
const BOSS_LINES = {
  heidekoenigin: 'Du schläfst unter meinem Berg seit dreitausend Jahren, Toter. Die Heide hat dich vergessen – ich nicht.',
  wode: 'Hörst du die Hunde? Die Jagd reitet, und sie fragt nicht, ob ihre Beute lebt oder tot ist.',
  zwergenkoenig: 'Jedes Grab hier ist meins zu hüten. Du bist nur eins mehr.',
  brockenhexe: 'Meine Mütter haben dich unter den Stein gesungen, Namenloser. Wir kennen das Lied noch.',
  rattenfaenger: 'Hundertdreißig Kinder sind mir gefolgt. Deine Toten folgen mir auch, wenn ich nur richtig pfeife.',
  schlangenkoenig: 'Wer meine Krone will, muss zuerst durch das Wasser. Das Wasser hier ist tief.',
  blanker_hans: 'Ich habe Rungholt geholt. Was glaubst du, was ich mit einem Haufen Knochen mache?',
  hackelberg: 'Bis zum Jüngsten Tag soll ich jagen. Heute jage ich dich.'
};
// Chronicle lines when a faction is wiped out (others get a generic line).
const FACTION_END = {
  HANSE: 'Die Kontore der Hanse stehen leer. In Lübeck läutet keine Glocke mehr, und die Koggen faulen im Hafen.',
  GUELPHS: 'Das Haus der Welfen ist erloschen. Der Löwe von Braunschweig brüllt nicht mehr.',
  ASKANIER: 'Die Askanier sind gefallen. In Berlin und Wittenberg herrscht nun eine kältere Hand.',
  CLERGY: 'Die letzte Messe ist gelesen. In den Domen beten nur noch die Toten.',
  WITCHES: 'Die Zirkel sind zerschlagen. Auf dem Blocksberg tanzt niemand mehr – außer den Gebeinen.',
  GRAFEN: 'Die Grafen sind fort, ihre Burgen leer. Ihre Wappen hängen verkehrt herum.',
  MECKLENBURG: 'Mecklenburg ist gefallen. Zwischen den Seen herrscht Stille.',
  WETTINER: 'Die Wettiner sind ausgelöscht. Meißen und Leipzig gehören den Toten.',
  WODAN: 'Die Wilde Jagd reitet nicht mehr. Nur der Wind heult noch über den Kyffhäuser.',
  SPREEWALD: 'Die wendischen Geister sind verstummt. In den Fließen treibt nur noch Laub.',
  WATTENMEER: 'Das Watt ist still. Die Glocken von Rungholt läuten nun für den Lich.',
  HEATHSPIRITS: 'Die alten Geister der Heide sind vergangen. Nur der Lich wacht noch über die Gräber.'
};
const LICH_LINES = {
  awakenAgain: 'Hundert Jahre. Ich hatte mich gerade daran gewöhnt. Wer hat das Feuer angezündet?',
  awaken: 'Wie lange … Die Heide riecht noch wie damals. Erde, Rauch und Angst. Jemand hat mich hier hineingelegt. Steht auf, meine Diener. Wir werden sie finden.',
  remember: 'Sieben waren es, und sie kamen vom Brocken. Ihre Töchter singen noch. Nicht mehr lange.',
  bossDown: 'Noch eine alte Macht, die schweigt. Ihre Kraft gehört jetzt mir.'
};
const Narrator = {
  queue: [], busy: false,
  // Chronicler line.
  say(text, key) { this.push({ text, key }); },
  // First-steps hint (shown once per campaign; switch off in the hint itself by clicking twice).
  hint(text, key) { const c = game.campaign; if (c && c.hintsOff) return; this.push({ text, key: 'hint_' + key, hint: true }); },
  // Character line: type = unit id for portrait and name, side decides the frame color.
  speak(type, text, key, faction) { this.push({ text, key, type, faction }); },
  push(m) {
    const c = game.campaign;
    if (m.key && c) { c.told = c.told || []; if (c.told.includes(m.key)) return; c.told.push(m.key); }
    if (!m.hint && (!m.type || game.mode !== 'battle')) UI.news((m.type && DATA.units[m.type] ? DATA.units[m.type].name + ': ' : '') + String(m.text).replace(/<[^>]+>/g, ''), 'story');
    this.queue.push(m); if (!this.busy) this.next();
  },
  el() {
    let el = document.getElementById('narrator');
    if (!el) { el = document.createElement('div'); el.id = 'narrator'; document.body.appendChild(el); el.onclick = () => { clearTimeout(this.timer); this.next(); }; }
    return el;
  },
  next() {
    const el = this.el(), m = this.queue.shift();
    if (!m) { el.classList.remove('on'); this.busy = false; return; }
    this.busy = true;
    if (m.hint) {
      el.className = 'on hint';
      el.innerHTML = `${Art.has('portraits', 'hinweis') ? `<div class="np art" style="border-color:#8a7a5a;background-image:url(${Art.url('portraits', 'hinweis')})"></div>` : '<div class="nb">💡</div>'}<div><div class="nn">Erste Schritte</div><div class="nt">${esc(m.text)}</div><div class="small" style="opacity:.6;margin-top:3px">Klicken: weiter · <a href="#" data-hoff>Hinweise ausschalten</a></div></div>`;
      el.querySelector('[data-hoff]').onclick = e => { e.preventDefault(); e.stopPropagation(); game.campaign.hintsOff = true; this.queue = this.queue.filter(x => !x.hint); this.next(); };
    } else if (m.type) {
      const u = DATA.units[m.type], col = m.faction ? (DATA.factions[m.faction] || {}).color : (u.side === 'undead' ? DATA.factions.UNDEAD.color : '#888');
      el.className = 'on char';
      el.innerHTML = `<div class="np" style="border-color:${col};${Art.unitBg(m.type) || `background:${u.color}`}"></div>
        <div><div class="nn">${esc(u.name)}</div><div class="nt">${esc(m.text)}</div></div>`;
    } else {
      el.className = 'on chron';
      el.innerHTML = `${Art.has('portraits', 'chronist') ? `<div class="np art" style="border-color:#8a7a5a;background-image:url(${Art.url('portraits', 'chronist')})"></div>` : '<div class="nb">📖</div>'}<div><div class="nn">Der Chronist</div><div class="nt">${esc(m.text)}</div></div>`;
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.next(), Math.max(6000, m.text.length * 75));
  }
};
