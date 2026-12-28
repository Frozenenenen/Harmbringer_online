const MAP = DATA.map;
const HEX = DATA.hex;
const CAM = DATA.camera;
// <GEN:VERSION> written by tools/make_version.py - do not edit by hand
const BUILD = {"version": 282, "date": "2026-12-28", "changes": [{"date": "28.12. 17:56", "text": "Aktionsleiste im Kampf: Icons für Angriff, Bewegung und alle Fähigkeiten, Verbrauchtes durchgestrichen, zweiter Zug in Folge sichtbar"}, {"date": "28.12. 17:53", "text": "Kommando überall mal 5 (Limit, Kosten, Gebäude, Forschung), Wirkung unverändert"}, {"date": "28.12. 17:40", "text": "Fleischriese kostet 6 Kommando; Armee-Vergleich mit 45 Zusammenstellungen"}, {"date": "28.12. 15:58", "text": "Fleischriese Bewegung 3, Hünenkönig Initiative und Bewegung 5, Rekrutieren zeigt Lautstärke und Geruch mit Windkunde"}, {"date": "28.12. 15:30", "text": "Fleischriese: Initiative 2 -> 3"}, {"date": "28.12. 15:22", "text": "Startfenster zeigt die Versionsnummer"}, {"date": "28.12. 15:16", "text": "Kampffeld mit echten Haeusern, Baeumen und Hindernissen; Staedte haben wieder Haeuser; Ebstorfer Weltkarte deckt die Karte auf"}, {"date": "28.12. 14:53", "text": "Mehr Untote sind lauter und stinken mehr (3 Prozent je Kreatur), Rudeltrieb kostet 3 Lautstaerke"}, {"date": "28.12. 14:29", "text": "Sichtweite waechst mit dem Zoom: Orte bleiben sichtbar, Nebel des Krieges doppelt so weit mit Horizont; Kopfweide und Rinde verbessert"}, {"date": "28.12. 12:23", "text": "37 Wahrzeichen neu gebaut, Paderborn und Wernigerode dazu, Baeume halten Abstand zu Haeusern"}, {"date": "28.12. 12:15", "text": "Landschaft in 3D: Baeume, Straeucher, Tiere und Kleinkram als Modelle statt Pappe"}, {"date": "28.12. 12:00", "text": "Sockel gegen Luecken am Hang, Huegelgrab, Steinkreis, Grosssteingrab und Ruinen neu gebaut"}]};
// </GEN:VERSION>
const ECON = DATA.economy;
const THREAT = DATA.threat;
const WIDTH = MAP.width, HEIGHT = MAP.height;
const FLOOR_KEYS = Object.keys(DATA.floorTypes);               // index <-> key
const FLOOR_INDEX = Object.fromEntries(FLOOR_KEYS.map((k, i) => [k, i]));
const NODE_BY_ID = Object.fromEntries(DATA.nodes.map(n => [n.id, n]));
const PHYLACTERY = DATA.nodes.find(n => n.type === 'PHYLACTERY');
const ENEMY_FACTIONS = Object.keys(DATA.factions).filter(f => f !== 'UNDEAD');
const NODE_TYPE_NAMES = { ENCOUNTER: 'Zufallsbegegnung', MYTHIC: 'Mythisch', WORLDLY: 'Weltlich', CHRISTIAN: 'Christlich', PHYLACTERY: 'Hügelgrab', VILLAGE: 'Dorf' };
const EDGE_NAMES = { OPEN: 'Offen', COVER: 'Deckung (halber Schaden)', WALL: 'Mauer', WALL_DESTRUCTIBLE: 'Palisade', WALL_TRANSPARENT: 'Fenster', GATE: 'Tor' };
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const RESOURCE_NAMES = { corpses: 'Leichen', bones: 'Knochen', souls: 'Seelen', knowledge: 'Wissen' };
// Small inline SVG icons (no files, readable on light and dark panels).
const RES_SVG = {
  corpses: '<path d="M12 3c-3.3 0-6 2.5-6 5.8 0 2 1 3.4 2.3 4.4V16h7.4v-2.8C17 12.2 18 10.8 18 8.8 18 5.5 15.3 3 12 3z" fill="#7a8a6a" stroke="#2a2a1e" stroke-width="1.2"/><circle cx="9.6" cy="9.4" r="1.5" fill="#2a2a1e"/><circle cx="14.4" cy="9.4" r="1.5" fill="#2a2a1e"/><path d="M8.3 17.5h7.4v2.5H8.3z" fill="#5a4a3a"/>',
  bones: '<g fill="#efe6cc" stroke="#5a4a32" stroke-width="1.1"><path d="M6.5 15.5l9-9"/><path d="M5 13.4a2 2 0 1 1 2.8-1.4l4.2-4.2a2 2 0 1 1 1.4-2.8 2 2 0 1 1 2.8 2.8 2 2 0 1 1-2.8 1.4L9.2 13.4A2 2 0 1 1 7.8 16.2 2 2 0 1 1 5 13.4z"/></g>',
  souls: '<path d="M12 3c2.5 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3.2 2-4.4.2 1.4.8 2.2 1.6 2.6C10 7.6 11 5.4 12 3z" fill="#7affaa" stroke="#1e6a44" stroke-width="1.1"/><circle cx="12" cy="13.5" r="2" fill="#e8fff0"/>',
  knowledge: '<path d="M4 5.5c2.7-1 5.3-1 8 .8 2.7-1.8 5.3-1.8 8-.8v12.5c-2.7-1-5.3-1-8 .8-2.7-1.8-5.3-1.8-8-.8z" fill="#c9a227" stroke="#5a4210" stroke-width="1.1"/><path d="M12 6.3v12.5" stroke="#5a4210" stroke-width="1.1"/>',
  command: '<path d="M6 3v18" stroke="#3a2a1a" stroke-width="1.6"/><path d="M6.8 4h11l-2.6 3.6L17.8 11h-11z" fill="#6a3a9a" stroke="#2a1440" stroke-width="1"/>'
};
const resIcon = (k, size = 16) => RES_SVG[k] ? `<svg class="resIcon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${RES_SVG[k]}</svg>` : '';
// Current stock with icons (zeros shown too).
const resSummary = r => ['corpses', 'bones', 'souls', 'knowledge'].map(k => `<span class="cost" title="${RESOURCE_NAMES[k]}">${resIcon(k, 18)}<b>${r[k] || 0}</b> ${RESOURCE_NAMES[k]}</span>`).join(' ');
// Costs or loot as "icon amount" pairs; the name stays in the tooltip.
const costHtml = (obj, have) => Object.entries(obj || {}).filter(([, v]) => v > 0).map(([k, v]) =>
  `<span class="cost${have && (have[k] || 0) < v ? ' short' : ''}" title="${v} ${RESOURCE_NAMES[k] || k}">${resIcon(k)}${v}</span>`).join(' ') || '—';
const REVEAL_DISTANCE = 330;           // tiles; doubled with the wider zoom (Kevin, 28.12.2026), the land shows twice as far (FOW.far)
const VILLAGE_LABEL_DISTANCE = 85;     // village names only show near the camera, to keep the map readable
const TRAVEL_SECONDS = 2.5;            // animation length of short moves (interception)
const TOKEN_ZOOM = 125;                // camera distance from which battles switch to tokens (auto)
const DAY_SECONDS = 1.6;               // a travel day on the world map (hold Space to hurry)
const STEP_SECONDS = 0.15;             // battle movement per tile
const AI_PAUSE = 0.4;                  // pause between AI move and attack
const MOVE_AFTER_ATTACK = 2 / 3;       // share of the movement left when a unit attacks first and moves afterwards

// The one global game object (besides the two data objects). Everything that
// has state hangs off it, so it can also be inspected from the console.
const game = window.game = {
  mode: 'loading',          // loading | intro | world | travel | battle | modal | end
  world: null,              // WorldData
  campaign: null,           // campaign state (saved)
  battle: null,             // active battle or null
  view: {},                 // three.js objects
  ui: {},
  input: { keys: new Set(), mouse: new THREE.Vector2(), rmb: false, lastX: 0, lastY: 0, downX: 0, downY: 0 },
  debug: false,
  showEdges: true,
  fps: 0
};

