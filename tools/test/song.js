// Lied der Sieben: Ablauf der Erbinnen, der Zeugin und des Endkampfs (Automatik spielt beide Seiten).
// „name“: fünf Bruchstücke, Fähigkeit „Der wahre Name“, beide Enden (Bilder: SHOT=<Ordner>).
// Aufruf: node tools/test/song.js flow | name | brocken [Verhältnis 1.3] [Kämpfe je Stufe 3] [Strophen 0,1,4,7]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..'), SP = __dirname, MODE = process.argv[2] || 'flow', RATIO = +(process.argv[3] || 1.3), N = +(process.argv[4] || 3), STEPS = (process.argv[5] || '0,1,4,7').split(',').map(Number);
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1500, height: 850 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  pg.on('console', m => { if (m.text().startsWith('ROW ')) console.log(m.text().slice(4)); });
  if (MODE !== 'brocken') await pg.addInitScript(() => { window.__storyTest = true; });
  await pg.route('https://cdn.jsdelivr.net/**', r => { const u = r.request().url(); r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(SP, u.includes('CSS2D') ? 'css2d.js' : u.includes('GLTFLoader') ? 'gltf.js' : 'three.js'), 'utf8') }); });
  await pg.route('**/index.html', r => { let h = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').replace(/,\s*"integrity": \{[^}]*\}/, ''); const i = h.lastIndexOf('</script>');
    h = h.slice(0, i) + '\nwindow.__T = { TrueName, Abilities, startGame, Battle, Campaign, Song, Story, Fow, game, newGame, DATA, Figures, NODE_BY_ID, Narrator, UI, Sfx, stackCount, SaveGame };\n' + h.slice(i);
    h = h.replace('tw.t += dt * (tw.fast && game.hurry ? 4 : 1);', 'tw.t += 99;').replace(/const AI_PAUSE = [\d.]+/, 'const AI_PAUSE = 0')
      .replace("if (u.side === 'player' && !b.auto) {", "if (u.side === 'player' && !b.auto && !window.__auto) {");
    r.fulfill({ contentType: 'text/html', body: h }); });
  await pg.goto('file://' + REPO + '/index.html'); await pg.waitForTimeout(6000);
  if (MODE === 'name') {
    const shot = async n => { if (process.env.SHOT) await pg.screenshot({ path: path.join(process.env.SHOT, n + '.png') }); };
    await pg.evaluate(() => {
      const T = window.__T, { game, newGame, DATA, Figures, Narrator, UI, SaveGame, Sfx } = T;
      newGame(); for (const t of Object.keys(DATA.units)) Figures.templates[t] = null;
      Narrator.hint = () => {}; Narrator.say = () => {}; T.said = []; Narrator.speak = (t, x, k) => T.said.push(k); UI.toast = () => {}; SaveGame.save = () => {}; Sfx.muted = true;
      T.w = ms => new Promise(r => setTimeout(r, ms));
      T.drain = async () => { const seen = []; for (let k = 0, idle = 0; k < 200 && idle < 14; k++) { await T.w(60); const e = document.querySelector('#story:not(.out)'); if (e) { idle = 0; const t = e.querySelector('.stTitle, .pgTitle').textContent; if (seen[seen.length - 1] !== t) seen.push(t); e.querySelector('[data-next]').click(); } else idle++; } return seen; };
      T.fight = async id => { const c = game.campaign, node = T.NODE_BY_ID[id]; c.army = [{ type: 'lich', hp: 60 }, ...Array(10).fill(0).map(() => ({ type: 'todesritter', hp: DATA.units.todesritter.hp }))]; c.nodeId = id; const p = T.Battle.start(node); await T.drain(); await p; return game.battle; };
      T.win = async b => { for (let k = 0; k < 8 && !b.over; k++) for (const u of [...b.units]) if (u.side === 'enemy' && u.alive) T.Battle.applyDamage(u, u.hp + (u.shield || 0) + 1, null, 'BLUNT'); return T.drain(); };
      T.click = l => { const x = [...document.querySelectorAll('#modalBody .buttons button')].find(e => e.textContent.trim() === l); if (!x) throw new Error('kein Knopf ' + l); x.click(); };
      T.modal = () => document.getElementById('modalBody').innerText.replace(/\s+/g, ' ').slice(0, 330);
      T.btns = () => [...document.querySelectorAll('#modalBody .buttons button')].map(e => e.textContent);
    });
    await pg.evaluate(() => window.__T.drain());
    for (const id of ['pestrup', 'oldendorf', 'sieben_steinhaeuser', 'ebstorf', 'merseburg']) {
      console.log(JSON.stringify(await pg.evaluate(async id => { const T = window.__T, b = await T.fight(id); const lich = b.units.find(u => u.type === 'lich'), ab = T.Abilities.actives(lich).map(x => x[0]); const scenes = await T.win(b);
        const t = document.getElementById('modalBody').innerText.replace(/\s+/g, ' ').match(/(Ein Bruchstück seines|Sein wahrer Name).{0,260}/); T.click('Weiter');
        const nx = T.TrueName.next(T.NODE_BY_ID[id]); T.Fow.sig = ''; T.Fow.refresh(); return { id, ab, scenes, t: t && t[0], next: nx && nx.id, seen: nx && T.Campaign.isRevealed(nx) }; }, id)));
      if (id === 'sieben_steinhaeuser') { await pg.evaluate(() => window.__T.UI.openInventory()); await pg.waitForTimeout(400); await shot('inventar'); await pg.evaluate(() => window.__T.UI.closeModal()); }
    }
    console.log(JSON.stringify(await pg.evaluate(async () => { const T = window.__T, b = await T.fight('brocken'); const lich = b.units.find(u => u.type === 'lich');
      T.Song.queen(b).alert = 'alarmed'; for (let i = 0; i < 4; i++) T.Song.roundEnd(); const before = b.song.step; lich.hasAttacked = false; lich.energy = 8; b.current = lich;
      const ok = await T.Abilities.use(lich, 'LichTrueName', b.field.get(lich.q, lich.r)); const foes = b.units.filter(u => u.side === 'enemy' && u.alive); T.UI.updateBattle(); lich.hasAttacked = false;
      return { before, ok, after: b.song.step, cursed: foes.filter(u => u.status.CURSED).length + '/' + foes.length, again: T.Abilities.blocker(lich, 'LichTrueName') }; })));
    await shot('kampf');
    console.log(JSON.stringify(await pg.evaluate(async () => { const T = window.__T; await T.win(T.game.battle); T.click('Weiter'); const s = await T.drain(); return { scenes: s, modal: T.modal(), b: T.btns(), open: T.game.campaign.endingOpen }; })));
    await shot('wahl');
    for (const [l, n] of [['Den Namen aussprechen', 'ende_name'], ['Schweigen und schlafen', 'ende_schlaf']]) {
      console.log(JSON.stringify(await pg.evaluate(async l => { const T = window.__T; T.click(l); const s = await T.drain(); return { l, scenes: s, modal: T.modal(), b: T.btns(), c: [T.game.campaign.ending, T.game.campaign.endingOpen, T.game.campaign.sparedHeirs] }; }, l)));
      await shot(n); if (n === 'ende_name') await pg.evaluate(() => window.__T.click('Anders entscheiden'));
    }
    // Without the name: straight to the sleep; a save closed before the choice asks again.
    console.log(JSON.stringify(await pg.evaluate(async () => { const T = window.__T; T.UI.closeModal(); T.newGame(); await T.drain(); const c = T.game.campaign; c.won = c.endingOpen = true; c.plundered = { pestrup: 1 }; T.startGame(c); const s = await T.drain(); return { ohne: s, modal: T.modal(), b: T.btns(), ending: c.ending, said: T.said }; })));
    console.log('errs', errs.slice(0, 6)); await br.close(); return;
  }
  await pg.evaluate(async ([MODE, RATIO, N, STEPS]) => {
    const { Battle, Campaign, Song, Story, Fow, game, newGame, DATA, Figures, NODE_BY_ID, Narrator, UI, Sfx, stackCount, SaveGame } = window.__T;
    const w = ms => new Promise(r => setTimeout(r, ms)), row = o => console.log('ROW ' + JSON.stringify(o));
    newGame(); for (const t of Object.keys(DATA.units)) Figures.templates[t] = null;
    const said = []; Narrator.hint = () => {}; Narrator.speak = (t, x, k) => said.push(k); Narrator.say = () => {}; UI.toast = () => {}; SaveGame.save = () => {}; Sfx.muted = true;
    const add = (t, n) => Array(n).fill(0).map(() => ({ type: t, hp: DATA.units[t].hp }));
    const drain = async () => { const seen = []; for (let k = 0, idle = 0; k < 200 && idle < 14; k++) { await w(60); const e = document.querySelector('#story:not(.out)'); if (e) { idle = 0; const t = e.querySelector('.stTitle, .pgTitle').textContent; if (seen[seen.length - 1] !== t) seen.push(t); e.querySelector('[data-next]').click(); } else idle++; } return seen; };
    if (MODE === 'flow') {
      await drain();
      const c = game.campaign;
      for (const id of ['schierke', 'oldendorf', 'teufelsmoor', 'arendsee', 'hameln', 'teufelsmauer', 'hexentanzplatz', 'brocken']) {
        const node = NODE_BY_ID[id], known = Object.keys(DATA.song.heirs).filter(h => Campaign.isRevealed(NODE_BY_ID[h])).length;
        c.army = [...add('lich', 1), ...add('todesritter', 10)]; c.nodeId = id; said.length = 0;
        c.threat[node.faction] = 60;
        const p = Battle.start(node); const before = await drain(); await p;
        const b = game.battle, names = b.units.filter(u => u.def.rank === 'UNIQUE' && u.side === 'enemy').map(u => u.def.name), song = b.song && { ...b.song };
        for (let k = 0; k < 8 && !b.over; k++) for (const u of [...b.units]) if (u.side === 'enemy' && u.alive) Battle.applyDamage(u, u.hp + (u.shield || 0) + 1, null, 'BLUNT');
        const after = await drain();
        const txt = [...document.querySelectorAll('.modal, #modal')].map(e => e.innerText).join(' ').match(/(Eine Erbin der Sieben|Die Zeugin)[^★]{0,230}/g);
        UI.closeModal && UI.closeModal(); if (game.battle) try { Battle.exit(); } catch (e) { row({ exit: e.message }); }
        Fow.sig = ''; Fow.refresh();
        row({ id, names, song, before, after, said: [...said], txt, verses: Song.verses(), known, info: Song.infoRow(node).replace(/<[^>]+>/g, ' ').slice(0, 160), brocken: Song.infoRow(NODE_BY_ID.brocken).replace(/<[^>]+>/g, ' ').slice(0, 60) });
      }
      return;
    }
    const S = t => Campaign.strength([t]), node = NODE_BY_ID.brocken;
    const ARMIES = { masse: { skelett: 5, zombie: 3, ghul: 2 }, klasse: { todesritter: 5, fleischriese: 3, knochenschuetze: 2 }, hexerei: { knochenhexer: 4, grabdruidin: 2, gefallene_schwester: 2, bogner: 2 } };
    for (const V of STEPS) for (const [a, W] of Object.entries(ARMIES)) for (let k = 0; k < N; k++) {
      newGame(); const c = game.campaign; c.hour = 12; c.nodeId = 'brocken'; c.debugNoFog = true; c.threat.WITCHES = 60; c.plundered = {};
      Object.keys(DATA.song.heirs).slice(0, 7 - Math.max(1, V)).forEach(id => c.plundered[id] = 1);
      const target = Campaign.foeStrength(node) * RATIO, got = {}; let tot = 0; c.army = add('lich', 1);
      while (tot < target) { const t = Object.keys(W).sort((x, y) => (got[x] || 0) / W[x] - (got[y] || 0) / W[y])[0]; c.army.push(...add(t, 1)); got[t] = (got[t] || 0) + S(t); tot += S(t); }
      const rec = { V, a, n: c.army.length }; let result = null, top = 0, bans = 0; const log = Battle.log; Battle.log = function (t, x) { if (String(t).includes('Bannlied ist vollendet')) bans++; return log.call(this, t, x); };
      window.__auto = true; await Battle.start(node); const b = game.battle; if (V === 0) b.song = null;
      const fin = Battle.finish; Battle.finish = r => { result = result || r; }; const P = () => b.units.filter(u => u.side === 'player' && u.alive).reduce((s, u) => s + stackCount(u) * S(u.type), 0), p0 = P();
      for (let i = 0; i < 20000 && !result && b.round <= 40; i++) { await w(3); top = Math.max(top, b.song ? b.song.step : 0); }
      b.over = true; Object.assign(rec, { result, rounds: b.round, left: +(P() / p0).toFixed(2), top, bans }); Battle.finish = fin; Battle.log = log; try { Battle.exit(); } catch (e) { /* ignore */ } row(rec);
    }
  }, [MODE, RATIO, N, STEPS]);
  if (MODE === 'flow') { await pg.waitForTimeout(500); }
  console.log('errs', errs.slice(0, 6)); await br.close();
})();
