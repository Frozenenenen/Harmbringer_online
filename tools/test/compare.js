// Vergleicht zwei Fassungen des Spiels: gleiche Zufallszahlen, gleiche Kämpfe und Fenster, Ergebnis muss gleich sein.
// Für Umbauten ohne Spieländerung: git show HEAD:index.html > /tmp/alt.html && node tools/test/compare.js /tmp/alt.html
// Aufruf: node tools/test/compare.js <alt.html> [neu.html]
const { open, REPO } = require('./harness'), path = require('path'), fs = require('fs');
const run = async index => {
  const { br, pg, errs, quiet } = await open({ index }); await quiet();
  const out = await pg.evaluate(async () => {
    const T = window.__T, { game, DATA, UI, Battle, Campaign, NODE_BY_ID } = T, out = {}, wait = ms => new Promise(r => setTimeout(r, ms));
    T.Story.on = async () => {}; T.Story.gain = async () => {}; T.Story.memory = async () => {}; T.Story.beforeBattle = async () => {}; T.SaveGame.save = () => {};
    // The random numbers of a battle start fresh at every call from the rules; sound and weather draw from the same source, so switch them off.
    T.Sfx.gusts = T.Sfx.ambience = () => {};
    // Long battles end at the same point in both versions, not after the same time.
    const endRound = Battle.endRound; Battle.endRound = function (...a) { const r = endRound.apply(this, a), b = game.battle; if (b && !b.over && b.round >= 12) Battle.finish('retreat'); return r; };
    const strip = c => JSON.stringify(c, (k, v) => ['explored', 'saved', 'time', 'savedAt'].includes(k) ? undefined : v);
    const army = { klein: { ghul: 12, skelett: 8 }, gross: { ghul: 60, skelett: 60, bogner: 30, todesritter: 12, nekromant: 1, knochenballiste: 3, zombie: 30 }, geister: { geist: 24, grabdruidin: 4, knochenhexer: 6, knochendrache: 1 } };
    const fresh = kind => { UI.closeModal(); T.startGame(Campaign.create()); const c = game.campaign; c.army = [{ type: 'lich', hp: DATA.units.lich.hp }];
      for (const [t, n] of Object.entries(army[kind])) for (let i = 0; i < n; i++) c.army.push({ type: t, hp: DATA.units[t].hp }); return c; };
    const plan = [['undeloh', 'klein'], ['soltau', 'gross'], ['undeloh', 'gross'], ['ebstorf', 'gross'], ['lueneburg', 'klein'], ['lueneburg', 'gross'], ['wilsede', 'geister'], ['hameln', 'gross'], ['stade', 'gross'], ['brocken', 'gross'], ['luebeck', 'geister']];
    for (const [id, kind, how] of plan) {
      const node = NODE_BY_ID[id] || DATA.nodes.find(n => n.id.includes(id)); if (!node) { out['fehlt ' + id] = 1; continue; }
      const c = fresh(kind); c.nodeId = node.id; window.__auto = true; window.__seed(42); await Battle.start(node); const b = game.battle;
      for (let i = 0; i < 1500 && !b.over; i++) await wait(20);
      window.__auto = false; await wait(900);
      out[id + ' ' + kind] = { over: b.round, log: b.log && b.log.length, modal: document.getElementById('modalBody').innerHTML, c: strip(c), units: b.units.map(u => [u.type, u.side, u.q, u.r, u.hp].join()).join(' ') };
      const go = document.querySelector('#modal button'); if (go) go.click(); await wait(100); game.battle = null; game.mode = 'world';
    }
    // Windows of the world map
    const c = fresh('gross'); c.debugNoFog = true; c.resources = { corpses: 500, bones: 9000, souls: 200, knowledge: 60 }; const html = {};
    const body = () => document.getElementById('modalBody').innerHTML;
    for (const n of DATA.nodes) { UI.selectNode(n.id); html['ort ' + n.id] = document.getElementById('info').innerHTML; }
    for (const t of ['build', 'research', 'lich']) { T.Base.open(t); html['base ' + t] = body(); }
    UI.openRecruit(); html.rekrut = body(); UI.openInventory(); html.inventar = body(); UI.openHelp(); html.hilfe = body(); UI.openRest(); html.rasten = body(); UI.openNews(); html.chronik = body();
    c.expeditions = []; T.Minimap.init(); for (const z of [0, 1, 3]) { T.Minimap.zoomIdx = z; T.Minimap.draw(); html['minimap ' + z] = T.Minimap.canvas.toDataURL(); }
    UI.updateHeader(); UI.renderThreats(); html.kopf = document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, ''); UI.closeModal();
    out.fenster = html; return out;
  });
  await br.close(); return { out, errs };
};
(async () => {
  const [a, b] = [await run(path.resolve(process.argv[2])), await run(path.resolve(process.argv[3] || path.join(REPO, 'index.html')))];
  let bad = 0, n = 0; const walk = (x, y, p) => { if (x && typeof x === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y || {})])) walk(x[k], (y || {})[k], p + ' / ' + k); return; }
    if (typeof x === 'string' && typeof y === 'string') { x = x.replace(/\s+/g, ' '); y = y.replace(/\s+/g, ' '); }          // indentation inside templates does not matter
    n++; if (x === y) return; bad++; if (bad > 8) return; const s = String(x), t = String(y); let i = 0; while (i < s.length && s[i] === t[i]) i++; console.log(`ANDERS ${p}\n  alt: …${s.slice(Math.max(0, i - 60), i + 120)}\n  neu: …${t.slice(Math.max(0, i - 60), i + 120)}`); };
  walk(a.out, b.out, ''); for (const [k, v] of Object.entries(a.out)) if (v.over !== undefined) console.log(k, 'Runde', v.over, (v.modal.match(/<h2>(.*?)<\/h2>/) || [])[1]);
  console.log(`${n} Werte verglichen, ${bad} anders`); console.log('errs alt', a.errs, 'errs', b.errs); process.exit(bad || b.errs.length ? 1 : 0);
})();
