// =============================================================================
// Scene setup (view only)
// =============================================================================
const BG_COLOR = 0xa9bac4;   // hazy sky, also the fog color
function initScene(ground) {
  const v = game.view;
  const app = document.getElementById('app');
  v.renderer = new THREE.WebGLRenderer({ antialias: true });
  v.renderer.setPixelRatio(Math.min(window.devicePixelRatio, GFX.v.res));
  v.renderer.setSize(window.innerWidth, window.innerHeight);
  v.renderer.setClearColor(BG_COLOR);
  app.appendChild(v.renderer.domElement);
  v.labelRenderer = new CSS2DRenderer({ element: document.getElementById('labels') });
  v.labelRenderer.setSize(window.innerWidth, window.innerHeight);

  v.scene = new THREE.Scene();
  v.scene.background = new THREE.Color(BG_COLOR);
  v.scene.fog = new THREE.FogExp2(BG_COLOR, 0.008);
  v.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 20000);

  // Warm sun from the south-west plus a hemisphere fill light.
  v.sun = new THREE.DirectionalLight(0xfff0d8, 2.0);
  v.sun.position.set(-60, 90, 60);
  v.scene.add(v.sun, v.sun.target);
  v.hemi = new THREE.HemisphereLight(0xc3d6ea, 0x4c4a38, 1.1); v.scene.add(v.hemi);

  // Water plane over the whole map.
  const w = WIDTH * COL_SPACING, h = HEIGHT * ROW_SPACING;
  v.waterNormal = makeWaterNormalMap();
  v.waterNormal.repeat.set(w / 40, h / 40);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    Fow.patch(new THREE.MeshStandardMaterial({ color: 0x2f6478, transparent: true, opacity: 0.74, roughness: 0.25, metalness: 0.15,
      normalMap: v.waterNormal, normalScale: new THREE.Vector2(0.6, 0.6) }), false));
  water.rotation.x = -Math.PI / 2;
  water.position.set(w / 2 - COL_SPACING / 2, HEX.waterLevel, h / 2 - ROW_SPACING / 2);
  v.scene.add(water);
  v.water = water;

  v.tiles = new TileRenderer(v.scene, game.world, ground);
  v.terrain = new TerrainRenderer(v.scene, game.world, ground);
  { const u = v.terrain.uniforms; v.vegetation = new VegetationRenderer(v.scene, game.world, v.light = { sunDir: u.sunDir, sunColor: u.sunColor, skyColor: u.skyColor, groundColor: u.groundColor, fogColor: u.fogColor, fogDensity: u.fogDensity }); }
  v.cam = new CameraController(v.camera);
  v.raycaster = new THREE.Raycaster();
  v.worldRoot = new THREE.Group();      // node pillars and army figure
  v.battleRoot = new THREE.Group();     // battle-only objects
  v.scene.add(v.worldRoot, v.battleRoot);

  window.addEventListener('resize', () => {
    v.camera.aspect = window.innerWidth / window.innerHeight;
    v.camera.updateProjectionMatrix();
    if (typeof UI !== 'undefined' && UI.layoutInfo) UI.layoutInfo();
    v.renderer.setSize(window.innerWidth, window.innerHeight);
    v.labelRenderer.setSize(window.innerWidth, window.innerHeight);
  });
}

// Simple tween system: every animation is a promise resolved by the render loop.
const tweens = [];
function tween(duration, fn, fast = false) {
  return new Promise(resolve => tweens.push({ t: 0, duration, fn, resolve, fast }));
}
function updateTweens(dt) {
  if (Story.active) return;   // a story picture holds the clock
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt * (tw.fast && game.hurry ? 4 : 1);
    const k = Math.min(1, tw.t / tw.duration);
    tw.fn(k);
    if (k >= 1) { tweens.splice(i, 1); tw.resolve(); }
  }
}
const wait = s => tween(s, () => {});

