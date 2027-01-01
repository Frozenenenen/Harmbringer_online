// =============================================================================
// UI (DOM panels; reads game state, sends player intents to Campaign/Battle)
// =============================================================================
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const UI = {
  selectedNode: null,
  toastTimer: null,
  show(id, on) { $(id).classList.toggle('hidden', !on); },
  // kind: chronicle category ('info', 'world', 'battle'); false = do not log (pure UI feedback).
  // While a battle is being prepared: a turning arrow and a line in the middle (Kevin, 02.01.2027).
  loading(on) {
    let el = $('battleLoading');
    if (on && !el) { el = document.createElement('div'); el.id = 'battleLoading'; el.className = 'panel'; el.innerHTML = '<span class="spin">↻</span> Die Toten erheben sich …'; document.body.appendChild(el); }
    if (el) el.classList.toggle('hidden', !on);
  },
  toast(text, seconds = 3.5, kind = 'info') {
    if (kind && game.mode !== 'battle') this.news(text, kind);
    const t = $('toast');
    t.textContent = text; t.classList.remove('hidden'); t.style.opacity = '1';
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.classList.add('hidden'), 400); }, seconds * 1000);
  },
  // World chronicle: every message that vanishes on its own is kept here (c.news, newest last).
  news(text, kind = 'info') {
    const c = game.campaign; if (!c || !text) return;
    const list = c.news = c.news || [], h = Campaign.hour(), last = list[list.length - 1];
    if (last && last.t === text && last.d === c.dayCount && last.h === h) return;
    list.push({ d: c.dayCount, h, t: String(text), k: kind });
    if (list.length > 400) list.splice(0, list.length - 400);
    c.newsUnread = (c.newsUnread || 0) + 1;
    this.newsBadge();
  },
  newsBadge() {
    const c = game.campaign, b = $('btnNews'); if (!c || !b) return;
    b.innerHTML = '📜 Chronik' + (c.newsUnread ? `<span class="badge">${c.newsUnread}</span>` : '');
  },
  openNews(filter = 'all') {
    const c = game.campaign, list = (c.news || []).map((n, i) => ({ ...n, i })), unreadFrom = list.length - (c.newsUnread || 0);
    const ICON = { info: '✉', battle: '⚔', story: '❦', world: '⚑' };
    const show = list.filter(n => filter === 'all' || n.k === filter).reverse();
    let html = '', day = null;
    for (const n of show) {
      if (n.d !== day) { day = n.d; html += `<div class="newsDay">Tag ${n.d + 1} · ${Campaign.dateString(n.d)}</div>`; }
      html += `<div class="newsItem ${n.i >= unreadFrom ? 'unread' : ''}"><span class="h">${n.h} Uhr</span><span>${ICON[n.k] || '✉'}</span><span>${esc(n.t)}</span></div>`;
    }
    const F = [['all', 'Alles'], ['world', 'Welt'], ['battle', 'Kämpfe'], ['story', 'Erzählung'], ['info', 'Sonstiges']];
    this.modal(`${Art.banner('chronik')}<h2>Chronik</h2><div class="newsFilter">${F.map(([k, n]) => `<button data-nf="${k}" class="${k === filter ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${html || '<p class="small">Noch nichts verzeichnet.</p>'}`, [{ label: 'Der Zug des Lichs', keepOpen: true, action: () => Retrospect.open(() => this.openNews(filter)) }, { label: 'Schließen', primary: true, action: () => {} }]);
    document.querySelectorAll('[data-nf]').forEach(b => b.onclick = () => this.openNews(b.dataset.nf));
    c.newsUnread = 0; this.newsBadge();
  },
  // Pigment of a window (theme.css, data-tone): from its picture, otherwise from its title.
  TONES: [[/bauen/, 'grave'], [/rekrutieren|Kommandeur|Expedition|Besatzung/, 'recruit'], [/inventar|Ruhm|\/sieg\./, 'relic'], [/rasten|\/ley|Zug des Lichs|Koop|⚭/, 'night'], [/chronik|Chronik/, 'book'],
    [/angriffsplan|belagerung|niederlage|tod_lich|Orden/, 'war'], [/rueckzug|spielstaende|Grafik|Steuerung|Abziehen|Debug/, 'calm']],
  toneOf(html) {
    const tab = html.match(/data-tab="(\w+)" class="on"/); if (tab) return { build: 'grave', research: 'science', lich: 'lich' }[tab[1]];
    const head = (html.match(/background-image:url\([^)]*\)/) || [''])[0] + (html.match(/<h2>.*?<\/h2>/) || [''])[0], t = this.TONES.find(([re]) => re.test(head)); return t ? t[1] : 'lich';
  },
  modal(html, buttons) {
    $('modalBody').classList.remove('wide'); $('modalBody').dataset.tone = this.toneOf(html);
    $('modalBody').innerHTML = html + '<div class="buttons"></div>';
    const box = $('modalBody').querySelector('.buttons');
    for (const b of buttons) {
      const el = document.createElement('button');
      el.textContent = b.label; if (b.primary) el.className = 'primary';
      el.onclick = () => { if (!b.keepOpen) this.closeModal(); b.action && b.action(); };
      box.appendChild(el);
    }
    // A close cross at the top as well (same as the cancel/close button, or the only button).
    const cancel = buttons.find(b => /^(Schließen|Abbrechen|Weiterkämpfen|Nein|Zurück)/.test(b.label)) || (buttons.length === 1 ? buttons[0] : null);
    if (cancel) {
      const x = document.createElement('button'); x.className = 'modalClose'; x.textContent = '×'; x.title = cancel.label;
      x.onclick = () => { if (!cancel.keepOpen) this.closeModal(); cancel.action && cancel.action(); };
      $('modalBody').prepend(x);
    }
    this.show('modal', true);
  },
  closeModal() { this.show('modal', false); },
};
