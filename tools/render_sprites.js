// Pictures of the 3D models for the far view of the world map: near objects are models, far ones pictures of the very same models,
// lit so that both look alike in the game (shaders in src/world/objects.js).
// Usage: node tools/render_sprites.js <out folder>, then python tools/build_sprites.py <out folder>. Needs THREE_DIR like tools/test/real.js.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..'), TD = process.env.THREE_DIR || '/home/claude/mrdoob/three.js', OUT = process.argv[2], SIZE = 256, ELEV = 44;
const read = (f, v) => { const window = {}; new Function('window', fs.readFileSync(path.join(REPO, f), 'utf8'))(window); return window[v]; };
const MODELS = read('data/world_models.js', 'HARMBRINGER_MODELS'), OLD = [...new Set(read('data/world_objects.js', 'HARMBRINGER_OBJECTS').cells.map(c => c.kind))];
const HERDS = { schafe: ['schaf', 0.5, [[-0.3, -0.1], [0.25, 0.2], [0.05, -0.35], [0.4, -0.2]]], kuehe: ['kuh', 0.64, [[-0.35, 0], [0.3, 0.25], [0.2, -0.4]]], pferde: ['pferd', 0.69, [[-0.35, 0.1], [0.35, -0.15]]], hirsche: ['hirsch', 0.69, [[-0.3, 0], [0.35, 0.3]]] };      // as HERDS in objects.js, size as a share of the group
const load = key => { let d; new Function('window', fs.readFileSync(path.join(REPO, 'data/models', key + '.js'), 'utf8'))({ HARMBRINGER_MODEL_IN: x => { d = x; } }); return d; };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage(); pg.on('pageerror', e => console.log(e.message)); pg.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 500)); });
  await pg.route('**/x.html', r => r.fulfill({ contentType: 'text/html', body: '<body><script type="module">import * as T from "/three.js"; window.T = T; window.ok = 1;</script>' })); await pg.route('**/three.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(TD, 'build/three.module.js'), 'utf8') }));
  await pg.goto('http://h.test/x.html'); await pg.waitForFunction(() => window.ok);
  await pg.evaluate(([SIZE, ELEV]) => { const T = window.T, S = SIZE * 3, r = new T.WebGLRenderer({ alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true }); r.setSize(S, S); r.setClearColor(0, 0);
    const by = t => { const b = atob(t), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }, V = a => new T.Vector3(...a);
    window.shot = async (d, at, k) => {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Int16Array(by(d.pos)), 3, true)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(by(d.nor)), 3, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(by(d.uv)), 2, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(by(d.idx)), 1));
      const im = new Image(); im.src = d.tex; await im.decode(); const tx = new T.Texture(im); tx.flipY = false; tx.anisotropy = 8; tx.needsUpdate = true; const e = ELEV * Math.PI / 180, fwd = V([0, -Math.sin(e), -Math.cos(e)]), up = V([0, Math.cos(e), -Math.sin(e)]);
      // Extent on the picture, only what stands above the ground; the lowest point lies on the lower edge.
      let x1 = 0.02, y0 = 9, y1 = -9; const p = g.attributes.position, ix = g.index.array, v = V([0, 0, 0]); for (const [ox, oz] of at) for (const i of ix) { v.fromBufferAttribute(p, i); if (v.y < -0.02) v.y = 0; v.multiplyScalar(k); v.x += ox; v.z += oz; const y = v.dot(up); x1 = Math.max(x1, Math.abs(v.x)); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const span = Math.max(1, x1 * 2.02, (y1 - y0) * 1.02), cam = new T.OrthographicCamera(-span / 2, span / 2, span, 0, -5, 5); cam.position.copy(up).multiplyScalar(y0); cam.up.copy(up); cam.lookAt(cam.position.clone().add(fwd)); cam.updateMatrixWorld();
      const mat = new T.ShaderMaterial({ side: 2, uniforms: { map: { value: tx }, S: { value: S } }, vertexShader: 'varying vec2 u; varying vec3 n; varying float wy, py; void main() { u = uv; n = normal; vec4 w = modelMatrix * vec4(position, 1.0); wy = w.y; py = position.y; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform sampler2D map; uniform float S; varying vec2 u; varying vec3 n; varying float wy, py; void main() { vec4 t = texture2D(map, u); if (wy < -0.004 ${d.leaf ? '|| t.a < 0.5' : ''}) discard;
          vec3 N = normalize(n), sd = vec3(-.485, .7276, .485), sc = vec3(1.3, 1.133, .893), sky = vec3(.327, .403, .494), gr = vec3(.043, .041, .024), c = pow(t.rgb, vec3(2.2)), am = mix(gr, sky, N.y * .5 + .5);
          ${d.leaf ? 'float q = clamp(length(n), 0., 1.); c *= (sc * (.3 + .7 * max(dot(N, sd), 0.)) + am * 1.05) * q * q * 1.12;' : 'c *= sc * max(dot(N, sd), 0.) + am * mix(.7, 1.15, smoothstep(0., .25, py));'}
          float y = gl_FragCoord.y / S; c /= sc * sd.y * mix(.62, 1.05, y) + mix(gr, sky, .35 + .65 * y); gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.0); }` });
      const s = new T.Scene(); for (const [ox, oz, yaw = 0] of at) { const m = new T.Mesh(g, mat); m.position.set(ox, 0, oz); m.scale.setScalar(k); m.rotation.y = yaw; s.add(m); } r.render(s, cam); return r.domElement.toDataURL('image/png'); }; }, [SIZE, ELEV]);
  const list = []; for (const kind of [...new Set([...OLD, ...Object.keys(MODELS)])].sort()) {
    const h = HERDS[kind]; if (h) { const key = `${h[0]}_${MODELS[h[0]][0][0]}`; list.push({ kind, file: kind + '.png' }); fs.writeFileSync(path.join(OUT, kind + '.png'), Buffer.from((await pg.evaluate(([d, a, k]) => window.shot(d, a, k), [load(key), h[2].map(([x, z], i) => [x, z, i * 2.1]), h[1]])).split(',')[1], 'base64')); continue; }
    if (!MODELS[kind]) continue; const looks = MODELS[kind].map(l => `${kind}_${l[0]}`), leaf = load(looks[0]).leaf; if (!leaf && !OLD.includes(kind)) continue;      // things that never had a picture stay models only
    for (const key of looks) { list.push({ kind, model: key, file: key + '.png' }); fs.writeFileSync(path.join(OUT, key + '.png'), Buffer.from((await pg.evaluate(d => window.shot(d, [[0, 0]], 1), load(key))).split(',')[1], 'base64')); }
  }
  fs.writeFileSync(path.join(OUT, 'list.json'), JSON.stringify(list)); console.log(list.length, 'pictures'); await br.close();
})();
