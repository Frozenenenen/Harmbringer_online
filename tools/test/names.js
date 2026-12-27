// Findet Schreibfehler ohne zu spielen: unbekannte Namen im ganzen Spielcode (TypeScript als Prüfer) und Aufrufe
// wie Battle.xyz(), die es nicht gibt. Aufruf: node tools/test/names.js
const fs = require('fs'), path = require('path'), ts = require('typescript'), { open, REPO } = require('./harness');
(async () => {
  const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8'), a = html.indexOf('<script type="module">') + 22, code = html.slice(a, html.lastIndexOf('</script>'));
  const src = code.split('\n'), where = n => { let f = '?', s = 0; for (let i = 0; i <= n && i < src.length; i++) if (src[i].startsWith('// ##### ')) { f = src[i].slice(9, -6); s = i; } return `${f}:${n - s}`; };
  const host = ts.createCompilerHost({}), read = host.getSourceFile; host.getSourceFile = (f, v) => f === 'game.js' ? ts.createSourceFile(f, code, v, true, ts.ScriptKind.JS) : read.call(host, f, v); host.fileExists = f => f === 'game.js' || ts.sys.fileExists(f);
  const prog = ts.createProgram(['game.js'], { allowJs: true, checkJs: true, noEmit: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022, lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'], types: [] }, host), sf = prog.getSourceFile('game.js');
  // 2304/2552: unknown name, 2588: assignment to a const, 2451/2300: declared twice, 1117: member twice in one object, 18004: shorthand without a value
  let bad = 0; for (const d of [...prog.getSyntacticDiagnostics(sf), ...prog.getSemanticDiagnostics(sf)]) if (!/'Peer'/.test(d.messageText) && (d.code < 2000 || [2304, 2552, 2588, 2451, 2300, 18004].includes(d.code))) { bad++; console.log(where(sf.getLineAndCharacterOfPosition(d.start).line), ts.flattenDiagnosticMessageText(d.messageText, ' ')); }
  const { br, pg, errs } = await open(), objs = await pg.evaluate(() => Object.fromEntries(Object.keys(window.__T).filter(k => /^[A-Z][a-z]/.test(k) && window.__T[k] && typeof window.__T[k] === 'object').map(k => [k, Object.keys(window.__T[k])])));
  await br.close();
  const parts = {}; src.forEach((l, n) => { const m = l.match(/^(?:const (\w+) = \{|Object\.assign\((\w+), \{)/); if (m) parts.at = m[1] || m[2]; else if (/^\}/.test(l)) parts.at = null;
    for (const [, o, m2] of l.replace(/\/\/ .*$/, '').matchAll(/(?<![\w.$'"])([A-Z][a-z]\w*)\.(\w+)\(/g)) if (objs[o] && !objs[o].includes(m2) && !(m2 in {})) { bad++; console.log(where(n), `${o}.${m2}() gibt es nicht`); }
    if (parts.at && objs[parts.at]) for (const [, m2] of l.replace(/\/\/ .*$/, '').matchAll(/(?<![\w.])this\.(\w+)\(/g)) if (!objs[parts.at].includes(m2) && !l.includes(`if (this.${m2})`) && !new RegExp(`\\.${m2} = `).test(code)) { bad++; console.log(where(n), `${parts.at}: this.${m2}() gibt es nicht`); } });
  console.log(`${src.length} Zeilen, ${Object.keys(objs).length} Bausteine geprüft, ${bad} Fehler`); console.log('errs', errs); process.exit(bad || errs.length ? 1 : 0);
})();
