// Exports the game data for the Unreal version: one JSON file per epoch and the heights as raw bytes.
// Usage: node tools/unreal/export_data.js [folder]   (default unreal/Content/Data)
const { open, REPO } = require('../test/harness'), fs = require('fs'), path = require('path');
const DIR = process.argv[2] || path.join(REPO, 'unreal/Content/Data');
// Rule tables that live in the source code instead of world_data.js.
const tables = () => { const T = window.__T; return JSON.stringify({ data: T.DATA, tables: {
  heightmap: { scale: T.HM.scale, offset: T.HM.offset }, approach: T.APPROACH, slowGround: { cell: T.SLOW_GROUND.cell, keep: T.SLOW_GROUND.keep, firm: T.SLOW_GROUND.firm }, siegeEdges: T.SIEGE_EDGES, scenery: T.SCENERY,
  priestAttack: T.PRIEST_ATTACK, swimmers: [...T.SWIMMERS], traits: T.TRAITS, auras: T.AURAS, alarm: T.ALARM, senseTypes: [...T.SENSE_TYPES],
  models: Object.fromEntries(Object.keys(T.WorldModels.kinds).map(k => [k, true])) } }); };
(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const { br, pg } = await open(); fs.writeFileSync(path.join(DIR, 'data_1371.json'), await pg.evaluate(tables));
  fs.writeFileSync(path.join(DIR, 'heights.bin'), Buffer.from(await pg.evaluate(() => window.HARMBRINGER_HEIGHTMAP.data), 'base64')); await br.close();
  console.log(fs.readdirSync(DIR).map(f => `${f} ${(fs.statSync(path.join(DIR, f)).size / 1e6).toFixed(2)} MB`).join('\n'));
})();
