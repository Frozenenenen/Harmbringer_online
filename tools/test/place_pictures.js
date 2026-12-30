// Ortsbilder: Jeder Ort zeigt vor dem Kampf das neueste Bild seiner Epoche, nicht das von 1371 (Kevin, 30.12.2026: Orte in New Game+ waren im Dürer-Stil).
// Vergleicht mit den Dateien in assets/story, nicht mit der Liste data/ui_art.js – die war falsch. Aufruf: node tools/test/place_pictures.js
const { open, REPO } = require('./harness'), fs = require('fs'), path = require('path');
(async () => {
  const files = fs.readdirSync(path.join(REPO, 'assets/story')).filter(f => /\.(jpg|webp)$/.test(f)).map(f => f.replace(/\.\w+$/, '')); let bad = 0;
  for (const era of [0, 1471, 1571, 1671]) {
    const { br, pg, errs } = await open(era ? { order: { action: 'new', era, ngLevel: 1, debug: { story: '0', legacy: '0', army: 'start', place: 'start' } } } : {});
    const r = await pg.evaluate(({ files, era }) => {
      const T = window.__T, F = new Set(files), out = [], count = {}, year = n => +(n.match(/^e(\d{4})_/) || [0, 1371])[1];
      for (const [k, S] of Object.entries(T.DATA.story)) if (S.on === 'battle' && S.at) for (const state of ['SURPRISE', 'ALERT']) for (const hour of [12, 23]) {
        const got = T.Story.variant(S, state, hour).slides[0].img.replace(/\.jpg$/, ''), y = year(got), end = state === 'SURPRISE' ? 'ahnungslos' : 'aufruhr'; count[y] = (count[y] || 0) + 1;
        const own = files.filter(f => new RegExp(`^(e\\d{4}_)?ort_${S.at}(_(ahnungslos|aufruhr)(_tag|_nacht)?)?$`).test(f) && year(f) <= (era || 1371)), best = Math.max(0, ...own.map(year), F.has(S.slides[0].img.replace(/\.jpg$/, '')) ? year(S.slides[0].img) : 0);
        if (!F.has(got)) out.push(`${k}: ${got} fehlt`); else if (y < best) out.push(`${k} ${state}: ${got}, dabei gibt es ein Bild von ${best}`);
        else if (own.includes(got) && own.some(f => year(f) === y && f.includes('_' + end)) && !got.includes('_' + end) && got !== 'ort_' + S.at) out.push(`${k} ${state}: ${got} passt nicht zur Ankunft`);
      }
      return { out, count };
    }, { files, era });
    console.log(era || 1371, JSON.stringify(r.count), r.out.length, 'Mängel'); r.out.slice(0, 5).forEach(x => console.log('  ', x)); if (errs.length) console.log('errs', errs); bad += r.out.length + errs.length; await br.close();
  }
  process.exit(bad ? 1 : 0);
})();
