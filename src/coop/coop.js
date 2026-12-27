// =============================================================================
// SaveGame (localStorage, key harmbringer_save_v1). All access in try/catch.
// =============================================================================
const SAVE_KEY = 'harmbringer_save_v1';
// =============================================================================
// Coop: a campaign for two (stage 1: connection, room code, the guest sees the host's world live).
// The host runs the world and sends snapshots; transport is PeerJS (WebRTC, the public PeerJS server
// only brokers the room code) or, for two windows of the same browser, a BroadcastChannel.
// =============================================================================
const Coop = {
  role: null, code: null, link: null, peer: null, timer: 0, connected: false,
  PEERJS: 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',
  PEERJS_SRI: 'sha256-rV2IcNHjiZFPnLqNNb4xPEMnxp7goiHkgum/diETb+U=',   // checksum: a changed file is refused
  async loadPeer() {
    if (window.Peer) return;
    await new Promise((ok, fail) => { const s = document.createElement('script'); s.src = this.PEERJS; s.integrity = this.PEERJS_SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => fail(new Error('PeerJS konnte nicht geladen werden')); document.head.appendChild(s); });
  },
  newCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from({ length: 5 }, () => A[Math.floor(Math.random() * A.length)]).join(''); },
  // Transport wrapper: { send(obj), close() } plus onData/onOpen/onClose callbacks.
  local(code) {
    const ch = new BroadcastChannel('harmbringer-coop-' + code), link = { send: m => ch.postMessage(m), close: () => ch.close() };
    ch.onmessage = e => this.receive(e.data);
    return link;
  },
  peerLink(conn) {
    const link = { send: m => { try { conn.send(m); } catch (e) {} }, close: () => conn.close() };
    conn.on('data', m => this.receive(m, link));
    conn.on('open', () => { if (link === this.link) this.opened(); });
    // Only the current link counts: a newcomer who is turned away does not cut the game.
    conn.on('close', () => { if (link === this.link) this.closed(); });
    conn.on('error', () => { if (link === this.link) this.closed(); });
    return link;
  },
  // Player name, shown to the other side when joining and in the chat.
  myName() { try { return (localStorage.getItem('harmbringer_playerName') || '').trim(); } catch (e) { return ''; } },
  setName(n) { try { localStorage.setItem('harmbringer_playerName', String(n || '').replace(/[<>"&`]/g, '').trim().slice(0, 24)); } catch (e) { /* storage blocked */ } },
  cleanName(n) { return String(n || '').replace(/[<>"&`]/g, '').trim().slice(0, 24) || 'Unbekannt'; },
  newToken() { const b = new Uint8Array(16); crypto.getRandomValues(b); return Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); },
  tokenKey() { return 'harmbringer_coopToken_' + this.code; },
  hello() {
    let token = ''; try { token = localStorage.getItem(this.tokenKey()) || ''; } catch (e) { /* storage blocked */ }
    return { t: 'hello', name: this.myName(), token };
  },
  // Host: someone wants to join. A guest the host once let in comes back by himself (token); anyone
  // else needs the host's yes. Until then nothing he sends reaches the game.
  ask(link, m) {
    const c = game.campaign, name = this.cleanName(m.name), g = c.coopGuest;
    if (g && typeof m.token === 'string' && m.token && m.token === g.token) return this.accept(link, g.name || name, true);
    if (this.asking) this.deny(this.asking.link, true);
    this.asking = { link, name };
    let el = document.getElementById('coopAsk');
    if (!el) { el = document.createElement('div'); el.id = 'coopAsk'; el.className = 'panel'; document.body.appendChild(el); }
    el.innerHTML = `<h3>⚭ Beitritt</h3><p><b>${esc(name)}</b> möchte deinem Koop-Spiel beitreten.</p>
      ${this.connected ? `<p class="small">Verbunden ist gerade <b>${esc(this.otherName || 'dein Mitspieler')}</b>. Lässt du ${esc(name)} zu, wird diese Verbindung getrennt.</p>` : ''}
      <p class="small">Lass nur zu, wen du kennst: Der Mitspieler führt ein eigenes Heer in deinem Feldzug.</p>
      <div class="buttons"><button data-no>Ablehnen</button><button data-yes class="primary">Zulassen</button></div>`;
    el.classList.remove('hidden');
    el.querySelector('[data-yes]').onclick = () => { el.classList.add('hidden'); const a = this.asking; this.asking = null; if (a) this.accept(a.link, a.name, false); };
    el.querySelector('[data-no]').onclick = () => { el.classList.add('hidden'); const a = this.asking; this.asking = null; if (a) this.deny(a.link); };
    if (Sfx.ping) Sfx.ping();
    UI.news(`Koop: ${name} möchte beitreten.`, 'world');
  },
  accept(link, name, back) {
    const c = game.campaign, old = this.link !== link ? this.link : null;
    if (old) { try { old.send({ t: 'bye' }); } catch (e) { /* gone already */ } }
    this.link = link; if (old) try { old.close(); } catch (e) { /* gone already */ }
    const g = c.coopGuest, token = back && g ? g.token : this.newToken();
    c.coopGuest = { name, token }; this.otherName = name;
    link.send({ t: 'welcome', token, name: this.myName() || 'Gastgeber' });
    this.receive({ t: 'hello', ok: true });
  },
  deny(link, quiet) {
    try { link.send({ t: 'denied' }); } catch (e) { /* gone already */ }
    setTimeout(() => { try { link.close(); } catch (e) { /* gone already */ } }, 400);
    if (!quiet) UI.toast('Koop: Beitritt abgelehnt.', 4, false);
  },
  async host(local = false) {
    this.leave(); this.role = 'host';
    // A coop campaign keeps its room code, so the guest can come back with the same one.
    const c = game.campaign; this.code = (c.coop && c.coop.code) || c.coopCode || this.newCode();
    c.coopCode = this.code; if (c.coop) c.coop.code = this.code;
    this.isLocalHost = local;
    if (local) { this.link = this.local(this.code); this.status('wartet (lokal)'); return this.code; }
    await this.loadPeer();
    await new Promise((ok, fail) => {
      this.peer = new Peer('harmbringer-' + this.code);
      this.peer.on('open', ok); this.peer.on('error', e => fail(new Error(e.type || 'Verbindungsfehler')));
      this.peer.on('connection', conn => { this.peerLink(conn); });   // a newcomer: his hello goes to ask()
    });
    this.status('wartet');
    return this.code;
  },
  async join(code, local = false) {
    this.leave(); this.role = 'guest'; this.code = code.trim().toUpperCase(); this.isLocal = local;
    try { localStorage.setItem('harmbringer_coopCode', this.code); } catch (e) {}
    document.body.classList.add('coopGuest');
    if (local) { this.link = this.local(this.code); this.link.send(this.hello()); this.status('verbindet (lokal)'); return; }
    await this.loadPeer();
    await new Promise((ok, fail) => { this.peer = new Peer(); this.peer.on('open', ok); this.peer.on('error', e => fail(new Error(e.type || 'Verbindungsfehler'))); });
    this.link = this.peerLink(this.peer.connect('harmbringer-' + this.code, { reliable: true }));
    this.status('wartet auf Zustimmung');
  },
  opened() { if (this.role === 'guest') this.link.send(this.hello()); },
};
window.addEventListener('pagehide', () => { if (Coop.role) Coop.send({ t: 'bye' }); });
