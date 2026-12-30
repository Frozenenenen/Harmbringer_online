// Full-screen story pictures with narrated text (data: story). Each scene plays once per campaign;
// switch off and replay in the menu ("Bilder der Chronik"). Images: assets/story/, a missing image
// shows a drawn placeholder with the title. Tweens (and so journeys) pause while a scene is shown.
const Story = {
  active: false, chain: Promise.resolve(),
  // The Lich's own story (main plot) is marked as such; pictures of places, finds and events are not.
  MAIN: { start: 'Der Anfang', memory: 'Erinnerung', fragment: 'Sein Name', witness: 'Die Zeugin', heir: 'Das Lied der Sieben', finale: 'Das Ende', ending: 'Das Ende' },
  part(id) {
    const all = DATA.story || {}, S = all[id]; if (!S) return null;
    if (id === 'brocken') return 'Das Lied der Sieben';
    const name = this.MAIN[S.on]; if (!name) return null;
    if (S.on === 'memory') { const l = Object.keys(all).filter(k => all[k].on === 'memory'); return `${name} ${l.indexOf(id) + 1} von ${l.length}`; }
    return name;
  },
  off() { try { return localStorage.getItem('hb_storyOff') === '1'; } catch (e) { return false; } },
  setOff(v) { try { localStorage.setItem('hb_storyOff', v ? '1' : '0'); } catch (e) { /* storage blocked */ } },
  // Automated tests (Playwright sets navigator.webdriver) skip the pictures unless they ask for them.
  skipped() { return this.off() || (navigator.webdriver && !window.__storyTest); },
  seen(id) { const c = game.campaign; return !!(c && (c.told || []).includes('story_' + id)); },
  mark(id) { const c = game.campaign; if (!c) return; c.told = c.told || []; if (!c.told.includes('story_' + id)) c.told.push('story_' + id); },
  // Plays a scene (once per campaign); resolves when it is closed. replay: from the menu.
  play(id, replay = false, state = null) {
    const S = DATA.story && DATA.story[id];
    if (!S || (!replay && (this.seen(id) || this.skipped()))) return Promise.resolve();
    if (!replay) this.mark(id);
    this.chain = this.chain.then(() => new Promise(done => this.show(this.variant(S, state), done, id, replay)));
    return this.chain;
  },
  // First scene for a campaign event (start, firstConquest, lichDeath, firstRaid, alliance, pantheonFall, finale).
  on(event) { const hit = Object.entries(DATA.story || {}).find(([, S]) => S.on === event); return hit ? this.play(hit[0]) : Promise.resolve(); },
  // Scenes before a fight: the picture of this place, then the first open rule that fits
  // (first monastery, first walled town). Both play once per campaign.
  beforeBattle(node, state = null) {
    if (!node || node.encounter || node.raidId) return Promise.resolve();
    if (node.finale) this.memory(0, true);
    const open = Object.entries(DATA.story || {}).filter(([id, S]) => S.on === 'battle' && !this.seen(id));
    const place = open.find(([, S]) => S.at === node.id);
    const rule = open.find(([, S]) => !S.at && (!S.type || S.type === node.type) && (!S.minSize || (node.size || 16) >= S.minSize) && (!S.faction || S.faction === node.faction));
    if (place) this.play(place[0], false, state);
    return rule ? this.play(rule[0]) : this.chain;
  },
  // Memories of his mortal life: at most one per conquest once enough places are taken; 'all' before the
  // final battle. With the pictures switched off the chronicler tells them instead.
  memory(conquests, all = false) {
    const open = Object.entries(DATA.story || {}).filter(([id, S]) => S.on === 'memory' && !this.seen(id) && (all || conquests >= S.conquests))
      .sort((a, b) => a[1].conquests - b[1].conquests);
    for (const [id, S] of all ? open : open.slice(0, 1)) {
      if (this.skipped()) { this.mark(id); S.slides.forEach(s => Narrator.say(s.text)); } else this.play(id);
    }
    if (open.length && !Object.entries(DATA.story).some(([id, S]) => S.on === 'memory' && !this.seen(id)))
      this.chain.then(() => Narrator.speak('lich', LICH_LINES.remember, 'remember'));
    return this.chain;
  },
  // Scene for something gained: an artifact (event 'artifact') or a commander (event 'commander').
  gain(event, key) {
    const hit = Object.entries(DATA.story || {}).find(([, S]) => S.on === event && S.at === key);
    return hit ? this.play(hit[0]) : Promise.resolve();
  },
  // Places have up to four pictures: people taken by surprise (_ahnungslos) or in uproar (_aufruhr), each by day (_tag) and by
  // night (_nacht). A picture without a time of day is the older one of the pair; missing ones fall back to it, then to the plain picture.
  variant(S, state, hour = Campaign.hour()) {
    if (Era.data || !state) return this.eraVariant(S, state, hour);
    const end = state === 'SURPRISE' ? '_ahnungslos' : '_aufruhr', time = hour >= 18 || hour < 6 ? '_nacht' : '_tag';
    return { ...S, state, slides: S.slides.map(s => { const base = s.img.replace(/\.jpg$/, ''), f = [base + end + time, base + end].find(n => (UI_ART.story || []).includes(n)); return f ? { ...s, img: f + '.jpg' } : s; }) };
  },
  // Later epochs: the newest epoch first, in it the scene of the story before the picture of the place (any state and time of day); last the one of 1371.
  eraVariant(S, state, hour) {
    if (!Era.data) return S;
    const has = n => (UI_ART.story || []).includes(n) || WEBP_ART.has('story/' + n), time = hour >= 18 || hour < 6 ? ['_nacht', '_tag'] : ['_tag', '_nacht'], ends = state === 'SURPRISE' ? ['_ahnungslos', '_aufruhr'] : ['_aufruhr', '_ahnungslos'];
    const list = b => [b + ends[0] + time[0], b + ends[0] + time[1], b + ends[0], ...(state ? [] : [b]), ...(state ? [b] : []), b + ends[1] + time[0], b + ends[1] + time[1], b + ends[1]];
    const slides = S.slides.map(s => {
      const own = s.img.replace(/\.jpg$/, ''), place = S.on === 'battle' && S.at;
      if (!state && has(own)) return s;
      const f = (place ? [...Era.prefixes.flatMap(p => [...(own.startsWith(p) ? [own] : []), ...list(`${p}ort_${S.at}`)]), own, ...list('ort_' + S.at)] : [own]).find(has);
      return f ? { ...s, img: f + '.jpg' } : s;
    });
    return { ...S, state, slides };
  },
  show(S, done, id = null, replay = false) {
    this.active = true; let i = 0;
    const part = id && this.part(id);
    // A memory opens with a title page, so it cannot be taken for a picture of the place just conquered.
    if (part && S.on === 'memory' && !replay) S = { ...S, slides: [{ page: true, title: 'Die Geschichte des Lichs', text: 'Mit jedem Ort, der fällt, kehrt etwas in ihn zurück.' }, ...S.slides] };
    const el = document.createElement('div'); el.id = 'story'; if (part) el.className = 'main'; document.body.appendChild(el);
    const close = () => { window.removeEventListener('keydown', keys, true); el.classList.add('out'); setTimeout(() => el.remove(), 650); this.active = false; done(); };
    const step = d => { const n = i + d; if (n < 0) return; if (n >= S.slides.length) return close(); i = n; render(); };
    const keys = e => {
      if (e.target && e.target.tagName === 'INPUT') return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.code === 'Escape') close(); else if (e.code === 'ArrowLeft') step(-1); else if (['Space', 'Enter', 'NumpadEnter', 'ArrowRight'].includes(e.code)) step(1);
    };
    const render = () => {
      const s = S.slides[i], last = i === S.slides.length - 1, title = s.title || S.title;
      el.classList.toggle('page', !!s.page);
      if (s.page) {
        el.innerHTML = `<div class="stPage"><div class="pgPart">${esc(part)}</div><div class="pgTitle">${esc(title)}</div><div class="pgText">${esc(s.text)}</div><button data-next class="primary">Weiter ▸</button></div>`;
        el.querySelector('[data-next]').onclick = e => { e.stopPropagation(); step(1); };
        return;
      }
      el.innerHTML = `<div class="stImg"><img src="${artPath('story/' + s.img)}" alt=""><div class="stFall"><div class="stFallT">${esc(title)}</div><div class="small">Bild folgt</div></div></div>
        <div class="stShade"></div>
        <div class="stText">${part ? `<div class="stPart">Die Geschichte des Lichs · ${esc(part)}</div>` : ''}<div class="stTitle">${esc(title)}${S.state ? `<span class="stState ${S.state === 'SURPRISE' ? 'calm' : ''}">${S.state === 'SURPRISE' ? 'Niemand ahnt etwas' : S.state === 'WARNED' ? 'Sie sind gewarnt' : 'In Aufruhr'}</span>` : ''}</div><div class="stBody">${esc(s.text)}</div>
          <div class="stNav"><span class="stDots">${S.slides.length > 1 ? S.slides.map((x, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('') : ''}${part && last ? '<span class="stNote">Nachlesen: Menü → Bilder der Chronik</span>' : ''}</span>
          ${last ? '' : '<button data-skip>Überspringen (Esc)</button>'}<button data-next class="primary">${last ? 'Weiter' : 'Weiter ▸'}</button></div></div>`;
      el.querySelector('img').onerror = () => el.querySelector('.stImg').classList.add('missing');
      el.querySelector('[data-next]').onclick = e => { e.stopPropagation(); step(1); };
      const sk = el.querySelector('[data-skip]'); if (sk) sk.onclick = e => { e.stopPropagation(); close(); };
    };
    el.onclick = () => step(1);
    window.addEventListener('keydown', keys, true);
    render(); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  },
  // Menu: scenes already seen in this campaign, to watch again; switch for the pictures.
  gallery() {
    const list = Object.entries(DATA.story || {}), seen = list.filter(([id]) => this.seen(id));
    const main = seen.filter(([id]) => this.part(id)), rest = seen.filter(([id]) => !this.part(id)), mem = list.filter(([, S]) => S.on === 'memory');
    const card = ([id, S]) => `<button data-story="${id}" class="${this.part(id) ? 'main' : ''}"><div class="th" style="background-image:url(${artPath('story/' + this.eraVariant(S, null, 12).slides[0].img, 'thumb/')})"></div><span>${esc(S.title)}</span></button>`;
    // What is still missing from the Lich's story, and when the next memory comes.
    const c = game.campaign, own = c ? DATA.nodes.filter(n => c.owners[n.id] === 'UNDEAD' && n.faction !== 'UNDEAD').length : 0;
    const next = mem.filter(([id]) => !this.seen(id)).map(([, S]) => S.conquests).sort((x, y) => x - y)[0], wait = Math.max(1, (next || 0) - own);
    const state = `Erinnerungen: ${mem.filter(([id]) => this.seen(id)).length} von ${mem.length}${next ? ` (die nächste nach ${wait === 1 ? 'einem weiteren eroberten Ort' : `${wait} weiteren eroberten Orten`})` : ''} · Bruchstücke seines Namens: ${c ? TrueName.found().length : 0} von ${TrueName.ids().length}`;
    UI.modal(`<h2>Bilder der Chronik</h2><h3>Die Geschichte des Lichs</h3><p class="small">${state}</p><div class="storyList">${main.map(card).join('')}</div>
      <h3>Orte, Funde und Ereignisse</h3><p class="small">In diesem Feldzug schon erschienen: ${seen.length} von ${list.length} Bildern insgesamt. Die übrigen zeigen sich an ihren Orten, bei Funden und neuen Kommandeuren.</p>
      <div class="storyList">${rest.map(card).join('')}</div>`,
      [{ label: this.off() ? 'Zwischenbilder: aus' : 'Zwischenbilder: an', keepOpen: true, action: () => { this.setOff(!this.off()); this.gallery(); } }, { label: 'Schließen', primary: true }]);
    $('modalBody').querySelectorAll('[data-story]').forEach(b => b.onclick = () => { UI.closeModal(); this.play(b.dataset.story, true); });
  }
};
