// Alle Tests, drei zugleich. Läuft vor jeder Veröffentlichung (tools/publish.sh).
// Aufruf: NODE_PATH=$(npm root -g) node tools/test/all.js [schnell]      schnell = nur die ersten fünf (halbe Minute)
const { execFile } = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '..', '..'), quick = process.argv[2] === 'schnell';
const LIST = [['python3', 'tools/build_index.py', '--check'], ['names'], ['unitbook'], ['save'], ['slots'], ['place_pictures'], ['windows'], ['command'], ['deck'], ['deeds'], ['torches'], ['fire'], ['edges_scroll'], ['raid_bugs'], ['unlock'], ['leader_turn'], ['retrospect'], ['debug_era'], ['lod'], ['rig'], ['livery'], ['era'], ['later_eras', '1571'], ['later_eras', '1671'], ['glory'], ['debugmenu'], ['song', 'flow'], ['pictures'], ['battle_ui'], ['arrival'], ['figures'], ['walls'], ['ground'], ['nature'], ['farview'], ['battlefields'], ['edges'], ['slowground']].slice(0, quick ? 5 : 99);
let bad = 0;
const run = ([cmd, ...a]) => new Promise(done => {
  const t = Date.now(), py = cmd === 'python3';
  execFile(py ? cmd : 'node', py ? a : [path.join(__dirname, cmd + '.js'), ...a], { cwd: ROOT, encoding: 'utf8', timeout: 420000, maxBuffer: 1e8 }, (fail, so, se) => {
    // Older tests always end with 0 and print what the page threw: "errs [...]".
    const out = so + se, err = out.match(/errs:? *\[\s*[^\]\s][\s\S]{0,600}/) || out.match(/^FEHL.*$/m) || out.match(/^.*(pageerror|TypeError|ReferenceError|is not defined).*$/m), ok = !fail && !err; if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FEHL'} ${py ? a.join(' ') : cmd} (${Math.round((Date.now() - t) / 1000)} s)`); if (!ok) console.log('     ' + (err ? err[0] : fail.killed ? 'Zeit abgelaufen' : out.trim().split('\n').slice(-6).join('\n     ')).slice(0, 900)); done();
  });
});
const worker = async () => { while (LIST.length) await run(LIST.shift()); };
Promise.all([worker(), worker(), worker()]).then(() => { console.log(bad ? `${bad} Test(s) fehlgeschlagen` : 'Alles in Ordnung'); process.exit(bad ? 1 : 0); });
