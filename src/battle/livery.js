// =============================================================================
// Livery: units that serve several lords (peasants, town guards, crossbowmen, knights ...) wear the colours and arms of
// their faction (Kevin, 29.12.2026). The figures know the part of every point (_teil, tools/figures3d), so the parts named
// here are dyed in the shader; no texture has to be painted per faction.
// =============================================================================
// Part -> [what, strength]: main / trim = colour, half = right side main, left side trim, arms = main with the charge on the
// chest, shield = field and charge of the arms. R and L at the end of a part are added by themselves.
const LIVERY = {
  bauer: { Kappe: ['main', 1], Kittel: ['main', 0.55] },
  stadtwache: { Kittel: ['half', 1], Aermel: ['half', 1], Beinling: ['trim', 0.8] },
  armbrust: { Kittel: ['arms', 1], Aermel: ['trim', 0.7], Pavese: ['shield', 1] },
  ritter: { Kasel: ['arms', 1], Schurz: ['arms', 1], Schild: ['shield', 1] },
  spiessknecht: { Hose: ['half', 1], Aermel: ['half', 1], Barett: ['main', 1], Beinling: ['trim', 0.8] },
  buechsenschuetze: { Kittel: ['half', 1], Barett: ['main', 1], Beinling: ['trim', 0.8] },
  sachsenkrieger: { Schild: ['shield', 1] }, musketier: {}, grenadier: {}, kuerassier: {}
};
// Bodies made of one piece (painted pictures): everything that is painted in strong woad blue takes the colours of the faction.
const LIVERY_BODY = { bauer: 'main', stadtwache: 'half', armbrust: 'arms', ritter: 'arms', spiessknecht: 'half', buechsenschuetze: 'half', musketier: 'half', grenadier: 'half', kuerassier: 'arms' };
const LIVERY_FLAG = { balliste: [-0.62, -0.35], feldschlange: [-0.3, -0.75] };      // engines carry a flag: place beside the middle (a human is 1 high)
const LIVERY_KIND = { main: 1, trim: 2, half: 3, arms: 4, shield: 5 };
const Livery = {
  // Attribute livree = place on the arms (0..1), kind, strength; made once per figure and level.
  mark(type, m) {
    const g = m.geometry, N = m.userData.teile, J = m.userData.gelenke, P = LIVERY[type], t = g.attributes._teil; if (g.attributes.livree || !N || !t || !J) return !!g.attributes.livree;
    const what = N.map(n => (n === 'Koerper' ? LIVERY_BODY[type] && [LIVERY_BODY[type], 2] : 0) || P[n] || P[n.replace(/[RL]$/, '')] || null), p = g.attributes.position, nor = g.attributes.normal, out = new Float32Array(t.count * 4), k = m.scale.x, at = i => [p.getX(i) * k + m.position.x, p.getY(i) * k + m.position.y];
    const box = N.map(() => [9, 9, -9, -9, 0, 0]); for (let i = 0; i < t.count; i++) { const b = box[t.getX(i)], [x, y] = at(i); b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); b[4] += p.getZ(i) * k + m.position.z; b[5]++; }
    const chest = J.shoulderR ? (J.shoulderR[1] + J.shoulderL[1]) / 2 - 0.17 : J.hip[1] + 0.40, size = 0.27;
    for (let i = 0; i < t.count; i++) {
      const w = what[t.getX(i)]; if (!w) continue; const [x, y] = at(i), nz = nor.getZ(i), b = box[t.getX(i)]; let kind = LIVERY_KIND[w[0]], u = -1, v = -1;
      if (kind === 3) u = x;
      if (kind === 4) { const s = nz < 0 ? -1 : 1; if (Math.abs(nz) > 0.25) { u = s * x / size + 0.5; v = (y - chest) / size + 0.5; } }
      if (kind === 5) { const s = b[4] / b[5] < 0 ? -1 : 1, W = b[2] - b[0], H = b[3] - b[1], S = Math.max(W, H * 0.62); if (nz * s > 0.15) { u = s * (x - (b[0] + b[2]) / 2) / S + 0.5; v = (y - (b[1] + b[3]) / 2) / S + 0.46; } else kind = 0; }      // carried in front or on the back; the inner side stays wood
      out.set([u, v, kind, w[1]], i * 4);
    }
    g.setAttribute('livree', new THREE.BufferAttribute(out, 4)); return true;
  },
  flag(u, body) { const p = LIVERY_FLAG[u.type]; if (!p || u.side === 'player' || !Heraldry.of(u.faction)) return; const f = Heraldry.flag(u.faction, { pole: 1.5, w: 0.5, h: 0.46 }); f.position.set(p[0], 0, p[1]); body.add(f); },
  has(u) { return u.side !== 'player' && !!LIVERY[u.type] && !!Heraldry.of(u.faction); },
  dye(u, m) {
    if (!this.has(u) || !this.mark(u.type, m)) return false;
    const key = Heraldry.key(u.faction), H = HERALDRY[key], c = s => { const k = new THREE.Color(s); return new THREE.Vector3(k.r, k.g, k.b); };
    const uni = { livMain: { value: c(H.main || H.field) }, livTrim: { value: c(H.trim) }, livFlag: { value: Heraldry.texture(key) }, livCharge: { value: Heraldry.texture(key, 'charge') } };
    m.material.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = 'attribute vec4 livree; varying vec4 vLiv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLiv = livree;');
      sh.fragmentShader = 'uniform vec3 livMain, livTrim; uniform sampler2D livFlag, livCharge; varying vec4 vLiv;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        if (vLiv.z > 0.5) {      // light and dark of the sculpture stay, the colour is new
          float lum = pow(dot(diffuseColor.rgb, vec3(0.3333)) , 0.4545), k = mix(0.42, 1.12, smoothstep(0.10, 0.80, lum)); vec3 dye = livMain; vec2 e = vLiv.xy;
          if (vLiv.z > 1.5 && vLiv.z < 2.5) dye = livTrim;
          if (vLiv.z > 2.5 && vLiv.z < 3.5 && vLiv.x > 0.0) dye = livTrim;
          bool on = e.x > 0.0 && e.x < 1.0 && e.y > 0.0 && e.y < 1.0;
          if (vLiv.z > 3.5 && vLiv.z < 4.5 && on) { vec4 q = texture2D(livCharge, e); dye = mix(dye, q.rgb, q.a); }
          if (vLiv.z > 4.5) dye = texture2D(livFlag, clamp(e, 0.05, 0.95)).rgb;
          float part = vLiv.w;
          if (part > 1.5) {      // painted: the blue of the picture gives way, its light and dark stay
            vec3 c = diffuseColor.rgb; float top = max(c.r, c.g); part = smoothstep(0.16, 0.40, (c.b - top) / max(c.b, 0.004)); k = clamp(pow(max(c.b, 0.0) / 0.34, 0.62), 0.12, 1.45) / 1.25;
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, dye * k * 1.25, part);
        }`);
    };
    m.material.customProgramCacheKey = () => 'livree'; return true;
  }
};
