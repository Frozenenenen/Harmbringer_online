// Unit portrait (rendered from the Godot figures, data/portraits.js); colored placeholder otherwise.
const PORTRAITS = window.HARMBRINGER_PORTRAITS || {};
// Drawn UI pictures (assets/ui; folder list in data/ui_art.js, written by tools/build_ui_art.py).
// Every use falls back to the old look when a picture is missing.
const UI_ART = window.HARMBRINGER_UI_ART || {};
// Path of a picture: data and code name every picture .jpg, new ones are WebP (listed in data/ui_art.js).
const WEBP_ART = new Set(UI_ART.webp || []);
const artPath = (name, sub = '') => { const base = name.replace(/\.jpg$/, ''), i = base.lastIndexOf('/') + 1; return `assets/${base.slice(0, i)}${sub}${base.slice(i)}.${WEBP_ART.has(base) ? 'webp' : 'jpg'}`; };
const FACTION_ART = { UNDEAD: 'untote', HANSE: 'hanse', GUELPHS: 'welfen', ASKANIER: 'askanier', CLERGY: 'klerus', WITCHES: 'hexen', GRAFEN: 'grafen',
  MECKLENBURG: 'mecklenburg', WETTINER: 'wettiner', WODAN: 'wodan', SPREEWALD: 'spreewald', WATTENMEER: 'wattenmeer', HEATHSPIRITS: 'heidegeister',
  DAENEMARK: 'daenemark', SCHWEDEN: 'schweden', DITHMARSCHEN: 'dithmarschen', ORDEN: 'orden' };
const RES_ART = { corpses: 'res_leichen', bones: 'res_knochen', souls: 'res_seelen', knowledge: 'res_wissen', command: 'res_kommando' };
const Art = {
  // Menu choice: drawn unit pictures (default) or the renders of the 3D figures (data/portraits.js).
  drawnUnits: (() => { try { return localStorage.getItem('harmbringer_drawnUnits') !== '0'; } catch (e) { return true; } })(),
  setDrawnUnits(on) { this.drawnUnits = on; try { localStorage.setItem('harmbringer_drawnUnits', on ? '1' : '0'); } catch (e) {} },
  has(dir, n) { return !!n && (UI_ART[dir] || []).includes(n); },
  url(dir, n) { return this.has(dir, n) ? artPath(`ui/${dir}/${n}`) : null; },
  drawnUnit(type) { return this.drawnUnits && this.has('einheiten', type); },
  unit(type) { return (this.drawnUnit(type) && this.url('einheiten', type)) || PORTRAITS[type] || null; },
  icon(n, fallback, size = 18) { const u = this.url('icons', n); return u ? `<img class="artIcon" src="${u}" width="${size}" height="${size}" alt="">` : fallback; },
  stat(n, fallback) { return this.icon('stat_' + n, fallback, 18); },
  window(n) { const u = this.url('fenster', n); return u ? `<div class="mPic" style="background-image:url(${u})"></div>` : ''; },
  banner(n) { const u = this.url('banner', n); return u ? `<div class="mBanner" style="background-image:url(${u})"></div>` : ''; },
  crest(f, size = 22) { const u = this.url('wappen', (Era.data && Era.data.art && Era.data.art[f]) || FACTION_ART[f]); return u ? `<img class="crest" src="${u}" width="${size}" height="${size}" alt="">` : ''; },
  // Background style for small square portrait slots (initiative bar, narrator).
  unitBg(type) { const u = this.unit(type); return u ? `background-image:url(${u});${this.drawnUnit(type) ? 'background-size:cover;background-position:50% 18%;' : ''}` : ''; },
  // Static buttons: replace the text symbol by the drawn icon.
  decorate() {
    const set = (id, n, sel = '.ic') => { const b = $(id), u = this.url('icons', n); if (!b || !u) return;
      const el = sel ? b.querySelector(sel) : b; if (el) el.innerHTML = `<img class="artIcon" src="${u}" alt="">`; };
    [['btnHome', 'act_huegelgrab'], ['btnRecruitSite', 'act_rekrutieren'], ['btnBuild', 'act_bauen'], ['btnRest', 'act_rasten'],
     ['btnInventory', 'act_inventar'], ['btnMenu', 'act_menue']].forEach(([id, n]) => set(id, n));
    [['btnEdges', 'act_kanten'], ['btnTokens', 'act_token'], ['btnBattleHelp', 'act_hilfe']].forEach(([id, n]) => set(id, n, null));
    const news = $('btnNews'), u = this.url('icons', 'act_chronik');
    if (news && u) news.innerHTML = `<img class="artIcon" src="${u}" width="22" height="22" alt=""> Chronik`;
  }
};
function portraitHtml(type, def) {
  const src = Art.unit(type);
  return src ? `<img class="portrait${Art.drawnUnit(type) ? ' drawn' : ''}" data-unit="${type}" src="${src}" alt="${def.name}">`
    : `<span class="portrait none" style="background:${def.color}" title="${def.name}"></span>`;
}
// Colour of a faction as a painted field behind white writing: pale colours are darkened, black ones lifted.
function paintColor(f) {
  const c = f && DATA.factions[f] && DATA.factions[f].color; if (!c) return 'var(--lead)';
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), lum = 0.3 * r + 0.59 * g + 0.11 * b, k = lum > 115 ? 115 / lum : 1, up = lum < 40 ? 40 - lum : 0;
  return `rgb(${[r, g, b].map(v => Math.round(v * k + up)).join(',')})`;
}
