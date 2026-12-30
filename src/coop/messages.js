// Coop: chat, messages between the two games, snapshots, status and window.
Object.assign(Coop, {
  closed() {
    if (!this.role) return;
    // The guest tries to come back by himself (5 tries, every 6 s) before giving up.
    if (this.role === 'guest' && !this.leaving && (this.retries || 0) < 5) {
      this.retries = (this.retries || 0) + 1; this.connected = false; this.status(`getrennt – neuer Versuch ${this.retries}/5`);
      clearTimeout(this.retryTimer); this.retryTimer = setTimeout(() => { if (this.role === 'guest' && !this.connected) this.join(this.code, this.isLocal).catch(() => this.closed()); }, 6000);
      return;
    }
    this.connected = false; this.status('getrennt'); this.announce('Verbindung getrennt', 'Die Verbindung zum Mitspieler ist abgebrochen. Über Menü → Koop-Spiel kann er wieder beitreten.'); },
  // Chat: short messages, shown for a while and kept (this session) in the coop window.
  chat(text) {
    text = String(text || '').trim().slice(0, 300); if (!text || !this.link) return;
    this.send({ t: 'chat', text }); (this.log = this.log || []).push({ me: true, text });
  },
  hear(text) {
    (this.log = this.log || []).push({ me: false, text });
    UI.toast(`💬 ${this.otherName || 'Mitspieler'}: ${text}`, 8, false); if (Sfx.click) Sfx.click();
    const chip = $('coopChip'); chip.classList.remove('flash'); void chip.offsetWidth; chip.classList.add('flash');
  },
  openChat() {
    if (!this.connected) return;
    const box = $('chatBox'); box.classList.remove('hidden'); const i = $('chatIn'); i.value = ''; i.focus();
  },
  // Hard to miss: a window (not in battle), a flashing chip, a sound and an entry in the chronicle.
  announce(title, text) {
    UI.news(`Koop: ${title}.`, 'world');
    const chip = $('coopChip'); chip.classList.remove('flash'); void chip.offsetWidth; chip.classList.add('flash');
    if (Sfx.ping) Sfx.ping();
    if (game.mode === 'battle') { UI.toast(`Koop: ${title}.`, 8, false); return; }
    UI.modal(`<h2>⚭ ${esc(title)}</h2><p>${esc(text)}</p>`, [{ label: 'Gut', primary: true, action: () => {} }]);
  },
  leave() {
    clearTimeout(this.retryTimer);
    try { if (this.link) this.link.close(); } catch (e) {}
    try { if (this.peer) this.peer.destroy(); } catch (e) {}
    this.link = this.peer = null; this.connected = false; this.role = null;
    document.body.classList.remove('coopGuest'); $('coopChip').classList.add('hidden');
  },
  send(m) { if (this.link) this.link.send(m); },
  receive(m, link) {
    if (!m || typeof m !== 'object') return;
    // Host: a connection that is not (yet) the guest's may only knock.
    if (this.role === 'host' && link && link !== this.link) { if (m.t === 'hello') this.ask(link, m); return; }
    // A hello counts only after the host's yes (accept) – or in the local test mode (same browser).
    if (m.t === 'hello' && this.role === 'host' && !m.ok) { if (!this.isLocalHost) return; this.otherName = this.cleanName(m.name); }
    if (m.t === 'welcome' && this.role === 'guest') {
      this.otherName = this.cleanName(m.name);
      try { localStorage.setItem(this.tokenKey(), String(m.token || '').replace(/[^0-9a-f]/g, '').slice(0, 64)); } catch (e) { /* storage blocked */ }
      this.status('verbunden – Welt wird geladen'); return;
    }
    if (m.t === 'denied' && this.role === 'guest') {
      this.leaving = true; this.leave(); this.leaving = false;
      this.announce('Beitritt abgelehnt', 'Der Gastgeber hat dich nicht zugelassen.'); return;
    }
    if (m.t === 'hello' && this.role === 'host') {
      this.connected = true; this.status('verbunden');
      if (!this.hasGuestArmy()) { this.send({ t: 'pick' }); this.push(); this.announce(`${this.otherName || 'Dein Mitspieler'} ist beigetreten`, 'Er wählt gerade seinen Kommandeur.'); return; }
      if (game.campaign.coop.clock) game.campaign.coop.clock.host = Math.max(game.campaign.coop.clock.host, this.now());
      SaveGame.save(); this.push(); UI.renderArmies(); WorldView.placeArmy(); WorldView.refresh();
      this.announce(`${this.otherName || 'Dein Mitspieler'} ist zurück`, `Er führt ${DATA.units[Expeditions.get('coop').leader].name} und sein Heer. Unten siehst du, wer wie weit vorn liegt.`);
    }
    else if (m.t === 'pick' && this.role === 'guest') this.pick();
    else if (m.t === 'cmd' && this.role === 'host') this.exec(m);
    else if (m.t === 'result' && this.role === 'host') { if (game.mode === 'world') this.merge(m); else (this.results = this.results || []).push(m); }
    else if (m.t === 'battle' && this.role === 'guest') { try { const n = SaveGame.sanitize(JSON.parse(m.node)); if (n) { UI.toast(`Hinterhalt! ${n.name}.`, 5, false); this.guestBattle(n); } } catch (e) {} }
    else if (m.t === 'snap' && this.role === 'guest') this.applySnap(m.c);
    else if (m.t === 'chat') this.hear(String(m.text).replace(/[<>"&`]/g, '').slice(0, 300));
    else if (m.t === 'bye') { this.leaving = true; this.closed(); this.leaving = false; }
  },
  // Host: send the world (throttled; never in the middle of a battle).
  pushSoon() { clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 400); },
  push() {
    if (this.role !== 'host' || !this.link || this.swapping) return;
    if (game.mode === 'battle') { this.pushSoon(); return; }
    this.send({ t: 'snap', c: JSON.stringify(game.campaign) });
    // Commands that arrived during a battle or a march.
    if (game.mode === 'world' && this.results && this.results.length) { const q = this.results; this.results = []; q.forEach(m => this.merge(m)); }
    if (game.mode === 'world' && this.queue && this.queue.length) { const q = this.queue; this.queue = []; q.forEach(m => this.exec(m)); }
  },
  applySnap(json) {
    if (this.inBattle || game.mode === 'battle') { this.pendingSnap = json; return; }   // never in the middle of his own battle
    const c = SaveGame.parse(json); if (!c) return; delete c.slot;      // the slot of the host, not of this browser
    if (c.foreign) { const o = { action: 'era', era: c.era, ngLevel: c.ngLevel }; this.leave && this.leave(); UI.modal(`<h2>Anderes Jahrhundert</h2><p>Der Gastgeber spielt im Jahr ${o.era}. Die Seite stellt sich um, danach bitte noch einmal beitreten.</p>`, [{ label: 'Umstellen', primary: true, action: () => Era.go(o) }]); return; }
    if (!c.coop || !(c.expeditions || []).some(e => e.id === 'coop')) { game.campaign = c; this.status('verbunden (Gast) – Kommandeur wählen'); return; }   // before the pick (the welcome comes after it)
    this.swapSides(c);                        // the guest's own army is the main army in his view
    const first = !this.connected && !this.retries; this.connected = true; this.retries = 0; this.status('verbunden (Gast)');
    game.campaign = c;
    if (game.mode !== 'world') { game.mode = 'world'; UI.enterWorld(); }
    WorldView.placeArmy(); WorldView.refresh(); UI.updateHeader(); UI.renderArmies(); UI.renderInfo();
    if (first) { const n = Campaign.armyNode(); game.view.cam.lookAtTile(n.q, n.r); this.announce('Verbunden', `Du bist im Koop-Spiel. Dein Heer (${DATA.units[c.coop.leader] ? DATA.units[c.coop.leader].name : 'Kommandeur'}) steht am Hügelgrab, der Lich gehört deinem Mitspieler. Rekrutieren, Bauen, Reisen und Rasten gehen mit deinen eigenen Vorräten.`); }
  },
  // Things the guest cannot do yet (they move the shared time: stage 3).
  guestBlocked(what = 'Das') { if (this.role !== 'guest') return false; UI.toast(`Koop: ${what} geht als Gast noch nicht – kommt mit den eigenen Zeitleisten.`, 4, false); return true; },
  status(text) {
    const el = $('coopChip'); el.classList.remove('hidden'); el.classList.toggle('off', /getrennt/.test(text));
    el.textContent = `⚭ Koop ${this.code || ''}: ${text}`;
    el.title = `Raumcode ${this.code} – ${this.role === 'host' ? 'du eröffnest' : 'du bist Gast'}. Klick: Koop-Fenster`; this.clockText();
  },
  // Bottom bar: how far each player is behind the world (his free time).
  clockText() {
    const el = $('coopChip'), c = game.campaign; if (!this.connected || !c || !c.coop) return;
    const f = h => h >= 24 ? `${Math.floor(h / 24)} T. ${h % 24} Std.` : `${h} Std.`;
    const me = this.role === 'guest' ? 'guest' : 'host', other = me === 'host' ? 'guest' : 'host';
    // Whoever has done more lies ahead and sets the world time; the other catches up for free.
    const a = this.credit(me), b = this.credit(other);
    el.textContent = a ? `⚭ Koop · Mitspieler ${f(a)} vorn` : b ? `⚭ Koop · du ${f(b)} vorn` : '⚭ Koop · gleichauf';
    el.classList.toggle('behind', a > 0);
    el.title = `Raumcode ${this.code}.\nWer mehr Aktionen gemacht hat, liegt vorn und bestimmt die Weltzeit. Bis der andere aufgeholt hat, kosten seine Aktionen die Welt keine Zeit.\n`
      + (a ? `Dein Mitspieler liegt ${f(a)} vorn: So viel Zeit kannst du nutzen, ohne dass die Welt weiterläuft.` : b ? `Du liegst ${f(b)} vorn: Deine nächsten Aktionen lassen die Welt weiterlaufen, dein Mitspieler holt in dieser Zeit kostenlos auf.` : 'Ihr seid gleichauf.');
  },
  open() {
    const row = (label, html) => `<tr><td>${label}</td><td>${html}</td></tr>`;
    UI.modal(`<h2>Koop-Spiel</h2><p class="small">Kampagne zu zweit. Stufe 1: Verbindung und gemeinsame Welt – der Gast sieht die Welt des Gastgebers live. Eigene Armee, Vorräte und Zeitleiste für den Gast folgen.</p>
      ${this.role ? `<p><b>${this.role === 'host' ? 'Du eröffnest' : 'Du bist Gast'}</b>, Raumcode <b style="font-size:20px;letter-spacing:2px">${esc(this.code)}</b> – ${this.connected ? `verbunden${this.otherName ? ' mit <b>' + esc(this.otherName) + '</b>' : ''}` : 'noch nicht verbunden'}.</p>
      ${this.role === 'host' ? '<p class="small">Wer beitreten will, nennt seinen Namen; du lässt ihn zu oder lehnst ab. Wen du einmal zugelassen hast, kommt nach einem Abbruch ohne neue Frage zurück.</p>' : ''}` : ''}
      <table>${row('Dein Name', '<input id="coopName" maxlength="24" placeholder="so sieht dich dein Mitspieler" style="width:220px">')}
      ${row('Eröffnen', '<button id="coopHost">Spiel eröffnen</button> <button id="coopHostLocal" title="Zweites Fenster im selben Browser">lokal</button>')}
      ${row('Beitreten', '<input id="coopCode" maxlength="5" placeholder="Code" style="width:90px;text-transform:uppercase"> <button id="coopJoin">Beitreten</button> <button id="coopJoinLocal">lokal</button>')}
      ${this.role ? row('', '<button id="coopLeave">Verbindung trennen</button>') : ''}</table>
      ${this.connected ? `<h3>Chat</h3><div class="coopLog">${(this.log || []).slice(-12).map(l => `<div class="${l.me ? 'me' : ''}"><b>${l.me ? 'Du' : esc(this.otherName || 'Mitspieler')}:</b> ${esc(l.text)}</div>`).join('') || '<span class="small">Noch nichts geschrieben. Im Spiel öffnet Enter das Chatfeld.</span>'}</div>
        <input id="coopChatIn" maxlength="300" placeholder="Nachricht, Enter sendet" style="width:100%">` : ''}
      <p class="small">Verbindung direkt zwischen den Browsern (WebRTC). Der Raumcode wird über den öffentlichen PeerJS-Dienst vermittelt.</p>`,
      [{ label: 'Schließen', primary: true, action: () => {} }]);
    const run = async (f, label) => { try { await f(); this.open(); } catch (e) { this.leave(); UI.toast(`Koop: ${label} fehlgeschlagen (${e.message}).`, 6, false); } };
    $('coopHost').onclick = () => run(() => this.host(false), 'Eröffnen');
    $('coopHostLocal').onclick = () => run(() => this.host(true), 'Eröffnen');
    $('coopName').value = this.myName();
    $('coopName').oninput = () => this.setName($('coopName').value);
    $('coopJoin').onclick = () => { if (!this.myName()) { UI.toast('Koop: Bitte zuerst deinen Namen eingeben – der Gastgeber sieht ihn, wenn du beitreten willst.', 5, false); $('coopName').focus(); return; } run(() => this.join($('coopCode').value, false), 'Beitreten'); };
    $('coopJoinLocal').onclick = () => run(() => this.join($('coopCode').value, true), 'Beitreten');
    if ($('coopLeave')) $('coopLeave').onclick = () => { this.leaving = true; this.send({ t: 'bye' }); this.leave(); this.leaving = false; this.open(); };
    try { const last = localStorage.getItem('harmbringer_coopCode'); if (last && !$('coopCode').value) $('coopCode').value = last; } catch (e) {}
    if ($('coopChatIn')) { $('coopChatIn').onkeydown = ev => { if (ev.key === 'Enter') { this.chat($('coopChatIn').value); this.open(); setTimeout(() => $('coopChatIn') && $('coopChatIn').focus(), 0); } }; }
  },
});
