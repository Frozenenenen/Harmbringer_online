// Harmbringer – game data for the one-shot prototype.
// Loaded via <script src="data/world_data.js"> before the game module.
// All numbers are starting values for balancing; rules that use them are defined in PROMPT.md.
// Values marked "source: design notes" come from Kevin's design document; everything else is a
// first proposal and may be tuned freely.

window.HARMBRINGER_DATA = {

  // ---------------------------------------------------------------------------
  // Map and geometry
  // ---------------------------------------------------------------------------
  map: {
    // Campaign grid ETRS89 / UTM 32N (tools/build_game_map.py). One hex tile = 247 m column spacing,
    // 285 m row spacing, so tiles have the same size in meters in both directions.
    // Tile (q, r) center: E = eMin + q * colMeters, N = nMax - (r + 0.5 * (q & 1)) * rowMeters.
    // Positions from lat/lon: python tools/build_game_map.py --tile <lat> <lon>
    width: 2017,               // tiles, Q axis, west -> east
    height: 1583,              // tiles, R axis, north -> south (R = 0 is the north edge)
    // Heights come in meters (data/heightmap.js, 16 bit). Battle tiles use a compressed height:
    // sign(s) * sqrt(|s|) * hex.heightPerStep with s = meters / metersPerStep.
    metersPerStep: 508 / 255,
    // World map relief: height in world units = meters / colMeters * columnSpacing * reliefExaggeration.
    // 1 = true scale (~55 m per unit). Battles use the compressed hex heights (hex.heightPerStep).
    reliefExaggeration: 6,
    utm: { eMin: 370354.257, nMax: 6093532.332, colMeters: 247.1460, rowMeters: 285.3797 },
    startDate: { year: 1371, month: 5, day: 1 }
  },

  hex: {
    circumradius: 3.0,         // center to corner, world units (1 unit = 1 m)
    // Derived values (compute in code, do not round):
    //   inradius      = circumradius * sqrt(3) / 2   (~2.598)
    //   columnSpacing = 1.5 * circumradius           (4.5)
    //   rowSpacing    = 2 * inradius                 (~5.196)
    heightPerStep: 1.0,        // battle tile height = sign(s) * sqrt(|s|) * heightPerStep, s = meters / map.metersPerStep
    tileDepth: 20.0,           // tiles are tall prisms so height steps never show gaps
    waterLevel: -0.5           // y of the water plane
  },

  streaming: {
    radius: 32                 // visible window = (2 * radius + 1)^2 tiles around the camera pivot
  },

  camera: {
    minZoom: 10, maxZoom: 640, startZoom: 110,   // camera distance; map up to maxZoom
    maxZoomBattle: 220,
    pitchDegrees: 55,          // looking down at the board
    minPitchDegrees: 15, maxPitchDegrees: 85,   // tilt range for right mouse button dragging
    moveSpeed: 20,             // world units per second at minZoom, scales with zoom
    rotateSpeed: 2.0,          // radians per second for Q/E
    heightSmoothing: 5.0
  },

  // ---------------------------------------------------------------------------
  // Floor types (names match the Godot enum Enums.FloorType)
  // moveCost: battle movement points to enter; null = impassable for walking units.
  // ---------------------------------------------------------------------------
  floorTypes: {
    DEEP_WATER:        { name: "Tiefes Wasser",    color: "#22364f", moveCost: null, water: true },
    SHALLOW_WATER:     { name: "Seichtes Wasser",  color: "#3f6478", moveCost: 3,    water: true },
    WATT:              { name: "Watt",             color: "#7a705a", moveCost: 1 },
    SAND:              { name: "Sand",             color: "#cbb98a", moveCost: 2 },
    WET_EARTH:         { name: "Feuchte Erde",     color: "#5e5236", moveCost: 2 },
    MUD:               { name: "Schlamm",          color: "#4a3f2b", moveCost: 3 },
    BOG:               { name: "Moor",             color: "#3d4430", moveCost: 3 },
    SWAMP:             { name: "Sumpf",            color: "#36442f", moveCost: 3 },
    GRASS_SHORT:       { name: "Kurzes Gras",      color: "#6f7f45", moveCost: 1 },
    GRASS_TALL:        { name: "Hohes Gras",       color: "#5d6e38", moveCost: 1 },
    HEATHER:           { name: "Heide",            color: "#74624f", moveCost: 1 },
    DRY_EARTH:         { name: "Trockene Erde",    color: "#8a7650", moveCost: 1 },
    GRAVEL:            { name: "Kies",             color: "#8c8679", moveCost: 1 },
    RAW_STONE:         { name: "Geröll",           color: "#77746c", moveCost: 2 },
    COBBLESTONE:       { name: "Kopfsteinpflaster",color: "#6b6660", moveCost: 1 },
    STONE_FLOOR:       { name: "Steinboden",       color: "#8d867a", moveCost: 1 },
    WOOD_FLOOR:        { name: "Holzboden",        color: "#7b5a3a", moveCost: 1 },
    HOLY_GROUND:       { name: "Geweihter Boden",  color: "#c9c2a3", moveCost: 1, effect: { damageUndeadPerRound: 2 } },
    GRAVEYARD_GROUND:  { name: "Friedhofserde",    color: "#4b463c", moveCost: 1, effect: { healUndeadPerRound: 2 } },
    PAGAN_GROUND:      { name: "Heidnischer Boden",color: "#5b5a3a", moveCost: 1 }
  },

  // Rule-based floor assignment for the world (see PROMPT.md, section "Bodentypen").
  // Bands are in meters above sea level. "mix" lists [floorType, weight] picked by value noise.
  floorRules: {
    noiseCellSize: 15,         // tiles per value-noise cell (larger = bigger patches), noise seed 1
    // Lueneburger Heide: inside this soft region "heathMix" replaces "mix".
    // d = distance / radius; weight = smoothstep from 1 (d <= fullUntil) to 0 (d >= fadeOut);
    // a tile is "heath" when valueNoise(cell = edgeNoiseCellSize, seed 4) < weight.
    heathRegion: { q: 844, r: 787, radius: 130, fullUntil: 0.6, fadeOut: 1.4, edgeNoiseCellSize: 13 },
    bands: [
      { maxMeters: -6,       floor: "DEEP_WATER" },
      { maxMeters: -0.2,     floor: "SHALLOW_WATER" },
      { maxMeters: 4,        mix: [["WET_EARTH", 4], ["SAND", 3], ["MUD", 2], ["GRASS_SHORT", 3]] },
      { maxMeters: 50,       mix: [["GRASS_SHORT", 5], ["GRASS_TALL", 3], ["WET_EARTH", 2], ["BOG", 1], ["HEATHER", 1]],
                             heathMix: [["HEATHER", 6], ["SAND", 2], ["GRASS_SHORT", 2], ["BOG", 1]] },
      { maxMeters: 150,      mix: [["GRASS_SHORT", 4], ["DRY_EARTH", 3], ["HEATHER", 2], ["SAND", 1]],
                             heathMix: [["HEATHER", 7], ["SAND", 2], ["DRY_EARTH", 1]] },
      { maxMeters: 350,      mix: [["DRY_EARTH", 4], ["GRASS_SHORT", 3], ["GRAVEL", 2]] },
      { maxMeters: Infinity, mix: [["RAW_STONE", 5], ["GRAVEL", 3], ["DRY_EARTH", 1]] }
    ]
  },

  // ---------------------------------------------------------------------------
  // Combat rules data
  // ---------------------------------------------------------------------------
  // <GEN:RULES>
  // Generated by tools/gen_data.py from design/data/*.csv and tools/rules.py - do not edit by hand.
  // Percent of damage that arrives. HEAL is not in the matrix: it restores HP to an ally.
  powerDefense: {
    PIERCE: {"UNARMORED": 100, "LIGHT": 100, "MEDIUM": 100, "HEAVY": 75, "FORTIFIED": 50, "DIVINE": 50},
    BLUNT: {"UNARMORED": 100, "LIGHT": 100, "MEDIUM": 75, "HEAVY": 100, "FORTIFIED": 75, "DIVINE": 50},
    REND: {"UNARMORED": 125, "LIGHT": 100, "MEDIUM": 75, "HEAVY": 50, "FORTIFIED": 25, "DIVINE": 50},
    SIEGE: {"UNARMORED": 100, "LIGHT": 75, "MEDIUM": 75, "HEAVY": 100, "FORTIFIED": 150, "DIVINE": 50},
    SHOT: {"UNARMORED": 125, "LIGHT": 125, "MEDIUM": 125, "HEAVY": 110, "FORTIFIED": 75, "DIVINE": 50},
    FIRE: {"UNARMORED": 100, "LIGHT": 125, "MEDIUM": 100, "HEAVY": 75, "FORTIFIED": 50, "DIVINE": 75},
    POISON: {"UNARMORED": 100, "LIGHT": 100, "MEDIUM": 100, "HEAVY": 75, "FORTIFIED": 0, "DIVINE": 50},
    ARCANE: {"UNARMORED": 100, "LIGHT": 100, "MEDIUM": 100, "HEAVY": 100, "FORTIFIED": 75, "DIVINE": 75},
    SOUL: {"UNARMORED": 150, "LIGHT": 125, "MEDIUM": 100, "HEAVY": 75, "FORTIFIED": 25, "DIVINE": 50},
    HOLY: {"UNARMORED": 150, "LIGHT": 125, "MEDIUM": 100, "HEAVY": 75, "FORTIFIED": 50, "DIVINE": 100},
    CHAOS: {"UNARMORED": 100, "LIGHT": 100, "MEDIUM": 100, "HEAVY": 100, "FORTIFIED": 100, "DIVINE": 100}
  },
  // Corpse quality per killing power type (0..1)
  corpseQuality: {"PIERCE": 1.0, "BLUNT": 0.7, "REND": 0.4, "SIEGE": 0.3, "SHOT": 0.6, "FIRE": 0.2, "POISON": 0.5, "ARCANE": 0.8, "CHAOS": 0.8, "SOUL": 1.0, "HOLY": 0.0},
  // Combat rules: tick cost per turn = tickBase / initiative; one round = roundTicks (ini 2.5).
  // Magic power types are reduced by magicResist * mrPerPoint (capped). soulShield is a pool that absorbs any damage first.
  rules: {"tickBase": 2520, "roundTicks": 1008, "magicPowers": ["ARCANE", "CHAOS", "HOLY", "SOUL"], "mrPerPoint": 0.05, "mrCap": 0.5},
  // Abilities (DT_Abilities): trigger, target, pattern, effect, power, value, status, duration, energy, cooldown.
  abilities: {
    LichSoulDrain: {"name": "Seelenentzug", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "SINGLE_POINT", "area": 0, "range": 3, "effect": "DAMAGE", "power": "SOUL", "value": 8, "status": "NONE", "duration": 0, "energy": 3, "cooldown": 1, "corpse": false, "floors": [], "desc": "8 Seelenschaden; Lich heilt sich um den angerichteten Schaden"},
    LichGraveWhisper: {"name": "Totenflüstern", "trigger": "ACTIVE", "target": "GROUND", "pattern": "RADIUS", "area": 3, "range": 6, "effect": "LURE", "power": "ARCANE", "value": 0, "status": "NONE", "duration": 0, "energy": 2, "cooldown": 2, "corpse": false, "floors": [], "desc": "Ein Flüstern auf dem Zielfeld: Wachen im Umkreis 3 werden misstrauisch und gehen nachsehen, schlagen aber keinen Alarm"},
    LichTrueName: {"name": "Der wahre Name", "trigger": "ACTIVE", "target": "ALL_ENEMIES", "pattern": "RADIUS", "area": 99, "range": 0, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 0, "status": "CURSED", "duration": 2, "energy": 4, "cooldown": 99, "corpse": false, "floors": [], "desc": "Alle Gegner sind 2 Züge verflucht (−25 % Schaden); am Brocken bricht das Lied der Sieben. Einmal je Kampf. Erst mit allen fünf Bruchstücken des Namens"},
    DeathLightLure: {"name": "Irrlichtern", "trigger": "ACTIVE", "target": "GROUND", "pattern": "RADIUS", "area": 4, "range": 6, "effect": "LURE", "power": "ARCANE", "value": 0, "status": "NONE", "duration": 0, "energy": 0, "cooldown": 2, "corpse": false, "floors": [], "desc": "Ein Licht auf dem Zielfeld lockt Wachen im Umkreis 4 dorthin; sie schlagen keinen Alarm"},
    HexerGraveFog: {"name": "Grabesnebel", "trigger": "ACTIVE", "target": "GROUND", "pattern": "RADIUS", "area": 1, "range": 4, "effect": "FOG", "power": "ARCANE", "value": 0, "status": "NONE", "duration": 3, "energy": 3, "cooldown": 3, "corpse": false, "floors": [], "desc": "Nebel auf dem Zielfeld und seinen Nachbarn für 3 Runden: Wer darin steht, wird nur aus 1 Feld gesehen; Fernangriffe auf ihn −50 %"},
    HexerMarrowBolt: {"name": "Markbolzen", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "SINGLE_POINT", "area": 0, "range": 4, "effect": "DAMAGE", "power": "SOUL", "value": 5, "status": "CURSED", "duration": 2, "energy": 2, "cooldown": 1, "corpse": false, "floors": [], "desc": "5 Seelenschaden je Hexer; das Ziel ist 2 Züge verflucht (−25 % Schaden)"},
    LichRetreat: {"name": "Rückzug", "trigger": "ACTIVE", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "TELEPORT", "power": "ARCANE", "value": 0, "status": "MARKED", "duration": 1, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Lich verlässt nach 1 Runde das Feld; in der Rückzugsrunde ist er markiert (+25 % Schaden)"},
    SkeletonReassemble: {"name": "Wiederzusammensetzen", "trigger": "ON_DEATH", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "HEAL", "power": "HEAL", "value": 5, "status": "NONE", "duration": 0, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Steht einmal je Kampf mit 5 LP wieder auf; nicht, wenn Wucht oder Heiliges ihn zerschlug"},
    ZombieInfect: {"name": "Seuchenbiss", "trigger": "ON_DAMAGE_DEALT", "target": "ENEMY", "pattern": "SINGLE_POINT", "area": 0, "range": 1, "effect": "APPLY_STATUS", "power": "POISON", "value": 2, "status": "POISONED", "duration": 2, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Getroffenes Ziel wird vergiftet"},
    GhoulCorpseEater: {"name": "Leichenfresser", "trigger": "ACTIVE", "target": "GROUND", "pattern": "SINGLE_POINT", "area": 0, "range": 1, "effect": "HEAL", "power": "HEAL", "value": 8, "status": "NONE", "duration": 0, "energy": 0, "cooldown": 2, "corpse": true, "floors": [], "desc": "Frisst angrenzende Leiche: +8 LP, die Leiche ist als Beute verloren"},
    DeathKnightShieldWall: {"name": "Schildwall", "trigger": "ACTIVE", "target": "ALLY", "pattern": "RADIUS", "area": 1, "range": 0, "effect": "APPLY_STATUS", "power": "BLUNT", "value": 5, "status": "SHIELDED", "duration": 1, "energy": 2, "cooldown": 2, "corpse": false, "floors": [], "desc": "Todesritter und Nachbarn erhalten Schild 5 bis zum nächsten Zug"},
    NecroRaiseDead: {"name": "Totenruf", "trigger": "ACTIVE", "target": "GROUND", "pattern": "SINGLE_POINT", "area": 0, "range": 3, "effect": "SUMMON", "power": "SOUL", "value": 1, "status": "NONE", "duration": 0, "energy": 4, "cooldown": 2, "corpse": true, "floors": [], "desc": "Verbraucht Leiche auf Zielfeld, erzeugt 1 Skelett"},
    FleshGiantCrush: {"name": "Zermalmen", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "CONE", "area": 1, "range": 1, "effect": "DAMAGE", "power": "BLUNT", "value": 10, "status": "STUNNED", "duration": 1, "energy": 3, "cooldown": 2, "corpse": false, "floors": [], "desc": "Trifft 3 Felder im Kegel, betäubt"},
    PeasantMob: {"name": "Rottenmut", "trigger": "ON_TURN_START", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "APPLY_STATUS", "power": "PIERCE", "value": 0, "status": "ENHANCED", "duration": 1, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Schlägt härter zu, wenn mindestens 2 Bauern daneben stehen"},
    CrossbowPavise: {"name": "Setzschild", "trigger": "PASSIVE", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "MODIFY_TERRAIN", "power": "PIERCE", "value": 0, "status": "NONE", "duration": 0, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Wenn nicht bewegt: Nach vorn zählt sein Schild als Deckung"},
    ClericCenser: {"name": "Weihrauch", "trigger": "ACTIVE", "target": "ALL_ENEMIES", "pattern": "RADIUS", "area": 1, "range": 0, "effect": "DAMAGE", "power": "HOLY", "value": 4, "status": "NONE", "duration": 0, "energy": 2, "cooldown": 1, "corpse": false, "floors": [], "desc": "4 heiliger Schaden an alle angrenzenden Feinde"},
    GrenadierBomb: {"name": "Handgranate", "trigger": "ACTIVE", "target": "GROUND", "pattern": "RADIUS", "area": 1, "range": 3, "effect": "DAMAGE", "power": "FIRE", "value": 5, "status": "NONE", "duration": 0, "energy": 2, "cooldown": 2, "corpse": false, "floors": [], "desc": "5 Feuerschaden auf ein Feld und alle angrenzenden"},
    DoctorTheriac: {"name": "Theriak", "trigger": "ACTIVE", "target": "ALLY", "pattern": "SINGLE_POINT", "area": 0, "range": 2, "effect": "HEAL", "power": "HEAL", "value": 7, "status": "NONE", "duration": 0, "energy": 2, "cooldown": 0, "corpse": false, "floors": [], "desc": "Heilt Verbündeten um 7 LP"},
    SapperKeg: {"name": "Pulverfass", "trigger": "ACTIVE", "target": "GROUND", "pattern": "RADIUS", "area": 1, "range": 2, "effect": "DAMAGE", "power": "SIEGE", "value": 14, "status": "SLOWED", "duration": 1, "energy": 0, "cooldown": 99, "corpse": false, "floors": [], "desc": "Einmal je Schlacht: 14 Belagerungsschaden auf ein Feld und alle angrenzenden, verlangsamt"},
    SisterHolyWater: {"name": "Weihwasser", "trigger": "ACTIVE", "target": "ALLY", "pattern": "SINGLE_POINT", "area": 0, "range": 2, "effect": "HEAL", "power": "HEAL", "value": 6, "status": "NONE", "duration": 0, "energy": 2, "cooldown": 0, "corpse": false, "floors": [], "desc": "Heilt Verbündeten um 6 LP"},
    SisterConsecrate: {"name": "Geweihter Boden", "trigger": "ACTIVE", "target": "GROUND", "pattern": "RADIUS", "area": 1, "range": 2, "effect": "MODIFY_TERRAIN", "power": "HOLY", "value": 2, "status": "NONE", "duration": 3, "energy": 3, "cooldown": 3, "corpse": false, "floors": [], "desc": "Felder sind 3 Runden geweiht: Untote darauf erleiden 2 heiligen Schaden je Runde"},
    WitchHex: {"name": "Hexenschuss", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "SINGLE_POINT", "area": 0, "range": 4, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 0, "status": "MARKED", "duration": 2, "energy": 2, "cooldown": 1, "corpse": false, "floors": [], "desc": "Ziel nimmt 2 Züge lang +25 % Schaden"},
    DruidMistletoe: {"name": "Mistelsegen", "trigger": "ACTIVE", "target": "ALLY", "pattern": "SINGLE_POINT", "area": 0, "range": 3, "effect": "APPLY_STATUS", "power": "HEAL", "value": 3, "status": "REGENERATION", "duration": 3, "energy": 2, "cooldown": 1, "corpse": false, "floors": [], "desc": "Verbündeter heilt 3 LP je Zug"},
    DruidessGraveRest: {"name": "Grabesruhe", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "SINGLE_POINT", "area": 0, "range": 4, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 0, "status": "CURSED", "duration": 2, "energy": 3, "cooldown": 2, "corpse": false, "floors": [], "desc": "Nur gegen Untote: −25 % Schaden"},
    DruidessEarthBind: {"name": "Erdbindung", "trigger": "ACTIVE", "target": "GROUND", "pattern": "SINGLE_POINT", "area": 0, "range": 3, "effect": "MODIFY_TERRAIN", "power": "ARCANE", "value": 0, "status": "NONE", "duration": 2, "energy": 2, "cooldown": 3, "corpse": false, "floors": [], "desc": "Feld wird 2 Runden unpassierbar, ringsum entsteht Deckung"},
    MoorGrip: {"name": "Moorgriff", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "SINGLE_POINT", "area": 0, "range": 1, "effect": "APPLY_STATUS", "power": "BLUNT", "value": 0, "status": "SLOWED", "duration": 2, "energy": 2, "cooldown": 1, "corpse": false, "floors": [], "desc": "Verlangsamt 2 Züge; auf Schlamm, Sumpf und Moor zusätzlich 1 Zug betäubt"},
    FromThePeat: {"name": "Aus dem Torf", "trigger": "ON_TURN_START", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "APPLY_STATUS", "power": "BLUNT", "value": 4, "status": "SHIELDED", "duration": 1, "energy": 0, "cooldown": 0, "corpse": false, "floors": ["MUD", "SWAMP", "BOG"], "desc": "Auf Moorboden zu Zugbeginn Schild 4"},
    WispConfusion: {"name": "Verwirrung", "trigger": "PASSIVE", "target": "ALL_ENEMIES", "pattern": "RING", "area": 1, "range": 0, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 0, "status": "CONFUSED", "duration": 1, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Feinde auf Nachbarfeldern bewegen sich zufällig"},
    WispFalseLight: {"name": "Falsches Licht", "trigger": "ON_DEATH", "target": "GROUND", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "SUMMON", "power": "ARCANE", "value": 1, "status": "NONE", "duration": 1, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Trugbild für 1 Runde, zieht Angriffe auf sich"},
    HoundPack: {"name": "Meute", "trigger": "ON_TURN_START", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "APPLY_STATUS", "power": "REND", "value": 0, "status": "ENHANCED", "duration": 1, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Beißt härter zu, wenn ein anderer Schwarzer Hund daneben steht"},
    WodeWildHunt: {"name": "Wilde Jagd", "trigger": "ACTIVE", "target": "GROUND", "pattern": "SINGLE_POINT", "area": 0, "range": 2, "effect": "SUMMON", "power": "SOUL", "value": 2, "status": "NONE", "duration": 0, "energy": 5, "cooldown": 4, "corpse": false, "floors": [], "desc": "Beschwört 2 Schwarze Hunde"},
    WodeRideThrough: {"name": "Durchreiten", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "LINE", "area": 3, "range": 3, "effect": "DAMAGE", "power": "PIERCE", "value": 12, "status": "NONE", "duration": 0, "energy": 3, "cooldown": 2, "corpse": false, "floors": [], "desc": "Reitet 3 Felder in Linie, trifft alle darauf, endet am Linienende"},
    WodeHorn: {"name": "Jagdhorn", "trigger": "ACTIVE", "target": "ALL_ALLIES", "pattern": "RADIUS", "area": 3, "range": 0, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 0, "status": "HASTED", "duration": 2, "energy": 2, "cooldown": 3, "corpse": false, "floors": [], "desc": "Verbündete im Radius 3 werden beschleunigt"},
    DwarfKingForge: {"name": "Runenschmiede", "trigger": "ACTIVE", "target": "ALLY", "pattern": "SINGLE_POINT", "area": 0, "range": 1, "effect": "APPLY_STATUS", "power": "BLUNT", "value": 8, "status": "SHIELDED", "duration": 2, "energy": 2, "cooldown": 1, "corpse": false, "floors": [], "desc": "Verbündeter erhält Schild 8"},
    DwarfKingTreasureCurse: {"name": "Schatzfluch", "trigger": "ON_DAMAGE_TAKEN", "target": "ENEMY", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 0, "status": "CURSED", "duration": 2, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Wer den Zwergenkönig trifft, wird verflucht"},
    DwarfKingStoneSkin: {"name": "Steinhaut", "trigger": "ON_TURN_START", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "APPLY_STATUS", "power": "BLUNT", "value": 4, "status": "SHIELDED", "duration": 1, "energy": 0, "cooldown": 0, "corpse": false, "floors": ["STONE_FLOOR", "CELLAR_FLOOR", "RAW_STONE"], "desc": "Auf Steinboden zu Zugbeginn Schild 4"},
    HeathQueenLeyBond: {"name": "Ley-Bund", "trigger": "PASSIVE", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 10, "status": "SHIELDED", "duration": 0, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Kampfbeginn: +10 Seelenschild je lebendem Mitglied des Heide-Pantheons"},
    HeathQueenBloom: {"name": "Heideblüte", "trigger": "ACTIVE", "target": "ALL_ALLIES", "pattern": "RADIUS", "area": 2, "range": 0, "effect": "HEAL", "power": "HEAL", "value": 6, "status": "NONE", "duration": 0, "energy": 4, "cooldown": 2, "corpse": false, "floors": [], "desc": "Heilt alle Verbündeten im Radius 2 um 6 LP"},
    HeathQueenThorns: {"name": "Dornenkrone", "trigger": "ACTIVE", "target": "GROUND", "pattern": "RADIUS", "area": 1, "range": 4, "effect": "MODIFY_TERRAIN", "power": "PIERCE", "value": 3, "status": "SLOWED", "duration": 3, "energy": 4, "cooldown": 3, "corpse": false, "floors": [], "desc": "Dornen-Gelände 3 Runden: Feinde darauf sind verlangsamt und erleiden 3 Stichschaden je Runde"},
    BogCorpseMire: {"name": "Moorheilung", "trigger": "ON_TURN_START", "target": "SELF", "pattern": "SINGLE_POINT", "area": 0, "range": 0, "effect": "HEAL", "power": "HEAL", "value": 3, "status": "NONE", "duration": 0, "energy": 0, "cooldown": 0, "corpse": false, "floors": ["MUD", "SWAMP", "BOG"], "desc": "Heilt sich auf Moorboden zu Zugbeginn um 3 LP"},
    DeathLightConfusion: {"name": "Totenirrlicht", "trigger": "PASSIVE", "target": "ALL_ENEMIES", "pattern": "RING", "area": 2, "range": 0, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 0, "status": "CONFUSED", "duration": 1, "energy": 0, "cooldown": 0, "corpse": false, "floors": [], "desc": "Lebende Feinde im Umkreis 2 bewegen sich zufällig"},
    FallenSisterGraveWater: {"name": "Grabwasser", "trigger": "ACTIVE", "target": "ALLY", "pattern": "SINGLE_POINT", "area": 0, "range": 2, "effect": "HEAL", "power": "SOUL", "value": 6, "status": "NONE", "duration": 0, "energy": 2, "cooldown": 0, "corpse": false, "floors": [], "desc": "Heilt verbündeten Untoten um 6 LP"},
    GraveDruidessBind: {"name": "Lebensbann", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "SINGLE_POINT", "area": 0, "range": 4, "effect": "APPLY_STATUS", "power": "ARCANE", "value": 0, "status": "CURSED", "duration": 2, "energy": 3, "cooldown": 2, "corpse": false, "floors": [], "desc": "Nur gegen Lebende: −25 % Schaden"},
    DeathHunterCharge: {"name": "Todesritt", "trigger": "ACTIVE", "target": "ENEMY", "pattern": "LINE", "area": 2, "range": 2, "effect": "DAMAGE", "power": "PIERCE", "value": 9, "status": "NONE", "duration": 0, "energy": 3, "cooldown": 2, "corpse": false, "floors": [], "desc": "Reitet 2 Felder in Linie, trifft alle darauf"}
  },
  // </GEN:RULES>

  // <GEN:UNITS>
  // Generated by tools/gen_data.py from design/data/*.csv and tools/rules.py - do not edit by hand.
  units: {
    lich: {"name": "Lich", "side": "undead", "faction": "UNDEAD", "rank": "UNIQUE", "role": "COMMANDER", "hp": 60, "initiative": 6, "move": 3, "damage": 12, "range": 3, "power": "SOUL", "counter": false, "defense": "UNARMORED", "magicResist": 8, "soulShield": 20, "sight": 5, "hear": 4, "smell": 2, "size": 2, "scent": 3, "noise": 1, "spectral": false, "flying": false, "abilities": ["LichSoulDrain", "LichGraveWhisper", "LichRetreat", "LichTrueName"], "commandPoints": 0, "cost": {}, "aura": "DOMINION", "energy": 10, "shape": "octahedron", "color": "#5a2d82", "desc": "Untoter Herrscher. Fällt er im Kampf, steht er danach wieder auf, wenn auch nur einer seiner Untoten überlebt – sonst kehrt er ins Hügelgrab zurück."},
    ghul: {"name": "Ghul", "side": "undead", "faction": "UNDEAD", "rank": "CANNON_FODDER", "role": "MELEE", "hp": 18, "initiative": 5, "move": 3, "damage": 6, "range": 1, "power": "REND", "counter": true, "defense": "UNARMORED", "magicResist": 1, "soulShield": 0, "sight": 3, "hear": 2, "smell": 4, "size": 2, "scent": 4, "noise": 2, "spectral": false, "flying": false, "abilities": ["GhoulCorpseEater"], "commandPoints": 8, "cost": {"corpses": 3}, "energy": 0, "shape": "capsule", "color": "#6b7d4a", "desc": "Billig, zäh, zerfleischt seine Opfer (schlechte Leichen)."},
    skelett: {"name": "Skelett", "side": "undead", "faction": "UNDEAD", "rank": "CANNON_FODDER", "role": "MELEE", "hp": 10, "initiative": 5, "move": 3, "damage": 5, "range": 1, "power": "PIERCE", "counter": true, "defense": "LIGHT", "magicResist": 0, "soulShield": 0, "sight": 3, "hear": 2, "smell": 0, "size": 1, "scent": 1, "noise": 2, "spectral": false, "flying": false, "abilities": ["SkeletonReassemble"], "commandPoints": 5, "cost": {"bones": 300}, "traits": ["SWARM"], "energy": 0, "shape": "cone", "color": "#d8d0b8", "desc": "Sauberer Stich, gute Leichen."},
    bogner: {"name": "Skelett-Bogenschütze", "side": "undead", "faction": "UNDEAD", "rank": "CANNON_FODDER", "role": "RANGED", "hp": 9, "initiative": 4, "move": 3, "damage": 4, "range": 4, "power": "PIERCE", "counter": false, "defense": "LIGHT", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 2, "smell": 1, "size": 1, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": [], "commandPoints": 7, "cost": {"bones": 375}, "energy": 0, "shape": "cylinder", "color": "#ece4cc", "desc": "Fernkampf ohne Wissen. Schwach, trifft aus der Deckung."},
    leichenhund: {"name": "Leichenhund", "side": "undead", "faction": "UNDEAD", "rank": "CANNON_FODDER", "role": "SCOUT", "hp": 10, "initiative": 7, "move": 5, "damage": 4, "range": 1, "power": "REND", "counter": false, "defense": "UNARMORED", "magicResist": 0, "soulShield": 0, "sight": 4, "hear": 4, "smell": 6, "size": 1, "scent": 3, "noise": 1, "spectral": false, "flying": false, "abilities": [], "commandPoints": 5, "cost": {"corpses": 3}, "traits": ["HITRUN"], "energy": 0, "shape": "box", "color": "#5a4a3a", "desc": "Schnell und früh am Zug. Erreicht Schützen hinter der Front."},
    zombie: {"name": "Zombie", "side": "undead", "faction": "UNDEAD", "rank": "CANNON_FODDER", "role": "MELEE", "hp": 20, "initiative": 3, "move": 2, "damage": 6, "range": 1, "power": "BLUNT", "counter": true, "defense": "UNARMORED", "magicResist": 0, "soulShield": 0, "sight": 2, "hear": 2, "smell": 3, "size": 2, "scent": 4, "noise": 2, "spectral": false, "flying": false, "abilities": ["ZombieInfect"], "commandPoints": 6, "cost": {"corpses": 3}, "traits": ["SWARM"], "energy": 0, "shape": "capsule", "color": "#7f8f62", "desc": "Langsam und zäh. Hält Türen und Engstellen."},
    schleuderer: {"name": "Knochenschleuderer", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "RANGED", "hp": 11, "initiative": 4, "move": 3, "damage": 7, "range": 4, "power": "BLUNT", "counter": false, "defense": "LIGHT", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 2, "smell": 1, "size": 1, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": [], "commandPoints": 9, "cost": {"bones": 450}, "requiresKnowledge": 2, "rarityBonus": 0.1, "energy": 0, "shape": "cylinder", "color": "#bfb59a", "desc": "Fernkampf. Wirft Knochensplitter."},
    geist: {"name": "Geist", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "SCOUT", "hp": 12, "initiative": 8, "move": 5, "damage": 9, "range": 1, "power": "SOUL", "counter": false, "defense": "UNARMORED", "magicResist": 4, "soulShield": 7, "sight": 5, "hear": 4, "smell": 0, "size": 1, "scent": 0, "noise": 0, "spectral": true, "flying": true, "abilities": [], "commandPoints": 15, "cost": {"souls": 2}, "requiresKnowledge": 3, "rarityBonus": 0.15, "energy": 0, "shape": "sphere", "color": "#a9c7d6", "desc": "Lautlos, fliegt, geht durch Wände. Seelenschaden bringt Seelen."},
    bauer: {"name": "Bauer", "side": "enemy", "faction": "HANSE", "rank": "CANNON_FODDER", "role": "MELEE", "hp": 10, "initiative": 4, "move": 3, "damage": 4, "range": 1, "power": "PIERCE", "counter": true, "defense": "UNARMORED", "magicResist": 0, "soulShield": 0, "sight": 4, "hear": 3, "smell": 2, "size": 2, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": ["PeasantMob"], "energy": 0, "shape": "cone", "color": "#a08a5a", "desc": "Mistgabel, rot-weißer Wappenrock."},
    stadtwache: {"name": "Stadtwache", "side": "enemy", "faction": "HANSE", "rank": "WARRIOR", "role": "MELEE", "hp": 18, "initiative": 5, "move": 3, "damage": 6, "range": 1, "power": "PIERCE", "counter": true, "defense": "MEDIUM", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 3, "smell": 2, "size": 2, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": [], "energy": 0, "shape": "box", "color": "#8a2f2f", "desc": "Spieß und Kettenhemd, bewacht Tore und Märkte."},
    armbrust: {"name": "Lüneburger Armbrustschütze", "side": "enemy", "faction": "HANSE", "rank": "CANNON_FODDER", "role": "RANGED", "hp": 15, "initiative": 4, "move": 3, "damage": 9, "range": 5, "power": "PIERCE", "counter": false, "defense": "MEDIUM", "magicResist": 1, "soulShield": 0, "sight": 6, "hear": 3, "smell": 2, "size": 2, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": ["CrossbowPavise"], "energy": 0, "shape": "cylinder", "color": "#9a5a2a", "desc": "Armbrust mit Setzschild."},
    ritter: {"name": "Ritter", "side": "enemy", "faction": "GUELPHS", "rank": "WARRIOR", "role": "TANK", "hp": 30, "initiative": 6, "move": 4, "damage": 9, "range": 1, "power": "PIERCE", "counter": true, "defense": "HEAVY", "magicResist": 1, "soulShield": 1, "sight": 5, "hear": 2, "smell": 2, "size": 2, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": [], "energy": 0, "shape": "box", "color": "#c2c2c8", "desc": "Gepanzerter Vasall der Welfen."},
    balliste: {"name": "Stadtballiste", "side": "enemy", "faction": "HANSE", "rank": "MACHINE", "role": "SIEGE", "hp": 25, "initiative": 5, "move": 1, "damage": 20, "range": 6, "power": "SIEGE", "counter": false, "defense": "FORTIFIED", "magicResist": 0, "soulShield": 0, "sight": 6, "hear": 3, "smell": 1, "size": 3, "scent": 1, "noise": 4, "spectral": false, "flying": false, "abilities": [], "energy": 0, "shape": "box", "color": "#6e5536", "desc": "Geschütz auf Mauern und Türmen der Städte."},
    moench: {"name": "Mönch", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "CASTER", "hp": 12, "initiative": 5, "move": 3, "damage": 6, "range": 3, "power": "HOLY", "counter": false, "defense": "UNARMORED", "magicResist": 3, "soulShield": 3, "sight": 5, "hear": 4, "smell": 3, "size": 1, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": [], "energy": 0, "shape": "cone", "color": "#5b4632", "desc": "Wirft heilige Worte wie Steine."},
    priester: {"name": "Priester", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "SUPPORT", "hp": 16, "initiative": 4, "move": 3, "damage": 6, "range": 3, "power": "HEAL", "counter": false, "defense": "UNARMORED", "magicResist": 4, "soulShield": 4, "sight": 5, "hear": 4, "smell": 3, "size": 1, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": [], "energy": 0, "shape": "cone", "color": "#e6e0cc", "desc": "Heilt Verbündete. Ohne Verwundete greift er mit 3 Heilig-Schaden an."},
    hexe: {"name": "Hexe", "side": "enemy", "faction": "WITCHES", "rank": "WARRIOR", "role": "CASTER", "hp": 14, "initiative": 5, "move": 3, "damage": 7, "range": 4, "power": "ARCANE", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 2, "sight": 4, "hear": 3, "smell": 3, "size": 2, "scent": 2, "noise": 1, "spectral": false, "flying": false, "abilities": ["WitchHex"], "energy": 6, "shape": "cone", "color": "#3e5a3a", "desc": "Kräuterbündel-Stab, violettes Licht."},
    irrlicht: {"name": "Irrlicht", "side": "enemy", "faction": "HEATH_SPIRITS", "rank": "CANNON_FODDER", "role": "SCOUT", "hp": 6, "initiative": 9, "move": 5, "damage": 3, "range": 1, "power": "ARCANE", "counter": false, "defense": "UNARMORED", "magicResist": 6, "soulShield": 4, "sight": 6, "hear": 3, "smell": 0, "size": 1, "scent": 0, "noise": 0, "spectral": true, "flying": true, "abilities": ["WispConfusion", "WispFalseLight"], "energy": 0, "shape": "sphere", "color": "#d9e86a", "desc": "Schwebende Lichtkugel."},
    moorgeist: {"name": "Moorgeist", "side": "enemy", "faction": "HEATH_SPIRITS", "rank": "WARRIOR", "role": "TANK", "hp": 30, "initiative": 3, "move": 2, "damage": 8, "range": 1, "power": "BLUNT", "counter": true, "defense": "UNARMORED", "magicResist": 3, "soulShield": 2, "sight": 3, "hear": 4, "smell": 2, "size": 3, "scent": 3, "noise": 2, "spectral": false, "flying": false, "abilities": ["MoorGrip", "FromThePeat"], "energy": 2, "shape": "capsule", "color": "#3a4a3a", "desc": "Torfkörper, wächst aus dem Boden."},
    rattenfaenger: {"name": "Rattenfänger", "side": "enemy", "faction": "WITCHES", "rank": "UNIQUE", "role": "CASTER", "hp": 35, "initiative": 8, "move": 4, "damage": 9, "range": 4, "power": "ARCANE", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 3, "sight": 7, "hear": 7, "smell": 3, "size": 2, "scent": 1, "noise": 2, "spectral": false, "flying": false, "abilities": [], "energy": 0, "shape": "octahedron", "color": "#b0422e", "desc": "Der Rattenfänger von Hameln. Seine Flöte lenkt Ratten und Kinder."},
    erbin: {"name": "Erbin der Sieben", "side": "enemy", "faction": "WITCHES", "rank": "UNIQUE", "role": "CASTER", "hp": 30, "initiative": 6, "move": 3, "damage": 8, "range": 4, "power": "ARCANE", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 3, "sight": 6, "hear": 6, "smell": 4, "size": 2, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": ["WitchHex"], "energy": 6, "shape": "octahedron", "color": "#c8bfa8", "desc": "Nachfahrin einer der sieben Hexen, die den Lich bannten. Jede kennt eine Strophe des Bannlieds."},
    brockenhexe: {"name": "Hexenkönigin vom Brocken", "side": "enemy", "faction": "WITCHES", "rank": "UNIQUE", "role": "CASTER", "hp": 90, "initiative": 8, "move": 4, "damage": 14, "range": 4, "power": "CHAOS", "counter": true, "defense": "DIVINE", "magicResist": 6, "soulShield": 6, "sight": 8, "hear": 8, "smell": 8, "size": 3, "scent": 2, "noise": 2, "spectral": false, "flying": true, "abilities": [], "energy": 0, "shape": "octahedron", "color": "#1d1d1d", "desc": "Herrin der Walpurgisnacht, Finale der Kampagne."},
    knochenschuetze: {"name": "Knochenschütze", "side": "undead", "faction": "UNDEAD", "rank": "CANNON_FODDER", "role": "RANGED", "hp": 12, "initiative": 4, "move": 3, "damage": 10, "range": 5, "power": "PIERCE", "counter": false, "defense": "LIGHT", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 2, "smell": 0, "size": 2, "scent": 1, "noise": 2, "spectral": false, "flying": false, "abilities": ["CrossbowPavise"], "commandPoints": 10, "cost": {"bones": 450}, "requiresKnowledge": 4, "rarityBonus": 0.2, "energy": 0, "shape": "cylinder", "color": "#e0d8c0", "desc": "Skelett-Armbrustschütze. Wird nie führerlos (kein Leaderless)."},
    moorleiche: {"name": "Moorleiche", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "TANK", "hp": 35, "initiative": 3, "move": 2, "damage": 10, "range": 1, "power": "BLUNT", "counter": true, "defense": "UNARMORED", "magicResist": 2, "soulShield": 0, "sight": 3, "hear": 3, "smell": 2, "size": 3, "scent": 4, "noise": 2, "spectral": false, "flying": false, "abilities": ["MoorGrip", "BogCorpseMire"], "commandPoints": 11, "cost": {"corpses": 9}, "requiresKnowledge": 3, "rarityBonus": 0.25, "requiresPantheon": "heide", "energy": 2, "shape": "capsule", "color": "#4a4030", "desc": "Untote Version des Moorgeists. Freigeschaltet durch Moorgeist-Kills."},
    todesritter: {"name": "Todesritter", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "TANK", "hp": 47, "initiative": 4, "move": 3, "damage": 14, "range": 1, "power": "PIERCE", "counter": true, "defense": "HEAVY", "magicResist": 3, "soulShield": 4, "sight": 3, "hear": 3, "smell": 1, "size": 2, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": ["DeathKnightShieldWall"], "commandPoints": 26, "cost": {"corpses": 3, "bones": 450, "souls": 1}, "requiresKnowledge": 7, "rarityBonus": 0.35, "traits": ["GUARD"], "aura": "DRILL", "energy": 3, "shape": "box", "color": "#3a3a44", "desc": "Plattenrüstung, Turmschild, Bidenhänder."},
    totenlicht: {"name": "Totenlicht", "side": "undead", "faction": "UNDEAD", "rank": "CANNON_FODDER", "role": "SCOUT", "hp": 8, "initiative": 9, "move": 5, "damage": 4, "range": 1, "power": "ARCANE", "counter": false, "defense": "UNARMORED", "magicResist": 6, "soulShield": 3, "sight": 6, "hear": 3, "smell": 0, "size": 1, "scent": 0, "noise": 0, "spectral": true, "flying": true, "abilities": ["DeathLightConfusion", "DeathLightLure"], "commandPoints": 9, "cost": {"souls": 1}, "requiresKnowledge": 5, "rarityBonus": 0.35, "requiresPantheon": "heide", "energy": 0, "shape": "sphere", "color": "#9be05a", "desc": "Untote Version des Irrlichts. Grünes Licht, verwirrt Lebende."},
    gefallene_schwester: {"name": "Gefallene Schwester", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "SUPPORT", "hp": 18, "initiative": 5, "move": 3, "damage": 5, "range": 2, "power": "SOUL", "counter": false, "defense": "LIGHT", "magicResist": 4, "soulShield": 3, "sight": 4, "hear": 3, "smell": 2, "size": 2, "scent": 2, "noise": 1, "spectral": false, "flying": false, "abilities": ["FallenSisterGraveWater"], "commandPoints": 10, "cost": {"corpses": 3, "souls": 1}, "requiresKnowledge": 6, "rarityBonus": 0.3, "energy": 4, "shape": "cone", "color": "#6a4a5a", "desc": "Untote Heideschwester mit erloschener Laterne."},
    grabdruidin: {"name": "Grabdruidin", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "CASTER", "hp": 21, "initiative": 6, "move": 3, "damage": 10, "range": 4, "power": "ARCANE", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 3, "sight": 4, "hear": 3, "smell": 4, "size": 2, "scent": 3, "noise": 1, "spectral": false, "flying": false, "abilities": ["GraveDruidessBind", "DruidessEarthBind"], "commandPoints": 10, "cost": {"corpses": 3, "bones": 150, "souls": 1}, "requiresKnowledge": 8, "rarityBonus": 0.5, "requiresPantheon": "heide", "energy": 5, "shape": "cone", "color": "#4a5a3a", "desc": "Mumifizierte Hügelgrab-Druidin."},
    nekromant: {"name": "Nekromant", "side": "undead", "faction": "UNDEAD", "rank": "COMMANDER", "role": "CASTER", "hp": 26, "initiative": 5, "move": 3, "damage": 9, "range": 4, "power": "SOUL", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 6, "sight": 4, "hear": 3, "smell": 2, "size": 2, "scent": 2, "noise": 1, "spectral": false, "flying": false, "abilities": ["NecroRaiseDead"], "commandPoints": -20, "cost": {"corpses": 6, "souls": 2}, "requiresKnowledge": 9, "rarityBonus": 0.45, "aura": "SORCERY", "energy": 8, "shape": "octahedron", "color": "#2a1a3a", "desc": "Generischer Kommandeur, ruft Tote."},
    knochenballiste: {"name": "Balliste", "side": "undead", "faction": "UNDEAD", "rank": "MACHINE", "role": "SIEGE", "hp": 38, "initiative": 5, "move": 1, "damage": 30, "range": 6, "power": "SIEGE", "counter": false, "defense": "FORTIFIED", "magicResist": 0, "soulShield": 0, "sight": 6, "hear": 3, "smell": 1, "size": 3, "scent": 1, "noise": 4, "spectral": false, "flying": false, "abilities": [], "commandPoints": 35, "cost": {"corpses": 9, "bones": 750}, "requiresKnowledge": 10, "rarityBonus": 0.5, "energy": 0, "shape": "box", "color": "#8a7a5a", "desc": "Knochen-Belagerungsgeschütz."},
    fleischriese: {"name": "Fleischriese", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "TANK", "hp": 88, "initiative": 3, "move": 3, "damage": 18, "range": 1, "power": "BLUNT", "counter": true, "defense": "MEDIUM", "magicResist": 1, "soulShield": 0, "sight": 3, "hear": 2, "smell": 2, "size": 4, "scent": 4, "noise": 4, "spectral": false, "flying": false, "abilities": ["FleshGiantCrush"], "commandPoints": 30, "cost": {"corpses": 45}, "requiresKnowledge": 5, "rarityBonus": 0.25, "traits": ["REGEN"], "energy": 3, "shape": "capsule", "color": "#8a5a4a", "desc": "Aus 15 Leichen vernäht."},
    knochendrache: {"name": "Knochendrache", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "TANK", "hp": 204, "initiative": 5, "move": 6, "damage": 31, "range": 2, "power": "SOUL", "counter": true, "defense": "HEAVY", "magicResist": 4, "soulShield": 7, "sight": 6, "hear": 4, "smell": 3, "size": 4, "scent": 2, "noise": 4, "spectral": false, "flying": true, "abilities": [], "commandPoints": 80, "cost": {"bones": 4500, "souls": 6}, "requiresKnowledge": 16, "rarityBonus": 0.7, "requiresPantheon": "spreewald", "energy": 4, "shape": "octahedron", "color": "#d8d0b8", "desc": "Aus den Gebeinen eines Lindwurms gefügt. Fliegt, sein Totenhauch trifft zwei Felder weit."},
    wasserleiche: {"name": "Wasserleiche", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "TANK", "hp": 36, "initiative": 3, "move": 3, "damage": 11, "range": 1, "power": "BLUNT", "counter": true, "defense": "UNARMORED", "magicResist": 3, "soulShield": 3, "sight": 3, "hear": 2, "smell": 4, "size": 2, "scent": 4, "noise": 2, "spectral": false, "flying": false, "abilities": ["MoorGrip", "BogCorpseMire"], "commandPoints": 12, "cost": {"corpses": 6, "souls": 1}, "requiresKnowledge": 6, "rarityBonus": 0.4, "requiresPantheon": "wattenmeer", "energy": 3, "shape": "capsule", "color": "#5a6a70", "desc": "Untote Version der Ertrunkenen von Rungholt. Freigeschaltet durch den Sturz der Versunkenen Städte."},
    nachzehrer: {"name": "Nachzehrer", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "SCOUT", "hp": 13, "initiative": 6, "move": 4, "damage": 8, "range": 1, "power": "REND", "counter": false, "defense": "UNARMORED", "magicResist": 1, "soulShield": 0, "sight": 4, "hear": 3, "smell": 2, "size": 1, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": [], "commandPoints": 10, "cost": {"corpses": 6}, "requiresKnowledge": 2, "rarityBonus": 0.1, "traits": ["ASSASSIN"], "energy": 0, "shape": "capsule", "color": "#4a4a52", "desc": "Wiedergänger, der im Grab an seinem Leichentuch kaut. Kommt lautlos und nimmt, wen er ahnungslos findet."},
    knochentrommler: {"name": "Knochentrommler", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "SUPPORT", "hp": 13, "initiative": 5, "move": 3, "damage": 3, "range": 1, "power": "BLUNT", "counter": false, "defense": "LIGHT", "magicResist": 0, "soulShield": 0, "sight": 3, "hear": 2, "smell": 0, "size": 1, "scent": 1, "noise": 4, "spectral": false, "flying": false, "abilities": [], "commandPoints": 10, "cost": {"bones": 450}, "requiresKnowledge": 2, "rarityBonus": 0.1, "traits": ["DRUM"], "energy": 0, "shape": "cone", "color": "#cfc4a0", "desc": "Schlägt auf Schädeln den Takt. Wo er trommelt, laufen die Billigen schneller und schlagen härter – und jeder hört es."},
    gruftwaechter: {"name": "Gruftwächter", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "TANK", "hp": 34, "initiative": 3, "move": 2, "damage": 8, "range": 1, "power": "BLUNT", "counter": true, "defense": "HEAVY", "magicResist": 2, "soulShield": 2, "sight": 3, "hear": 2, "smell": 1, "size": 2, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": [], "commandPoints": 15, "cost": {"corpses": 3, "bones": 600}, "requiresKnowledge": 3, "rarityBonus": 0.15, "traits": ["GUARD", "REGEN"], "energy": 0, "shape": "box", "color": "#6a6a70", "desc": "Grabwächter mit einem Turmschild aus Sargdeckeln. Weicht nicht und deckt seine Nachbarn."},
    knochenhexer: {"name": "Knochenhexer", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "CASTER", "hp": 16, "initiative": 5, "move": 3, "damage": 7, "range": 4, "power": "SOUL", "counter": false, "defense": "LIGHT", "magicResist": 3, "soulShield": 2, "sight": 4, "hear": 3, "smell": 0, "size": 2, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": ["HexerGraveFog", "HexerMarrowBolt"], "commandPoints": 12, "cost": {"corpses": 3, "bones": 450}, "requiresKnowledge": 3, "rarityBonus": 0.15, "energy": 8, "shape": "cone", "color": "#7a5a9a", "desc": "Zauberkundiger aus Gebeinen. Ruft Grabesnebel und schleudert Markbolzen."},
    knochenreiter: {"name": "Knochenreiter", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "SCOUT", "hp": 24, "initiative": 6, "move": 6, "damage": 8, "range": 1, "power": "PIERCE", "counter": true, "defense": "MEDIUM", "magicResist": 1, "soulShield": 0, "sight": 4, "hear": 3, "smell": 0, "size": 3, "scent": 1, "noise": 3, "spectral": false, "flying": false, "abilities": [], "commandPoints": 15, "cost": {"corpses": 3, "bones": 750}, "requiresKnowledge": 4, "rarityBonus": 0.2, "traits": ["CHARGE"], "energy": 0, "shape": "box", "color": "#d0c8b0", "desc": "Skelett auf einem Skelettross. Wer weit anreitet, trifft hart."},
    nachtvogt: {"name": "Nachtvogt", "side": "undead", "faction": "UNDEAD", "rank": "COMMANDER", "role": "SCOUT", "hp": 23, "initiative": 7, "move": 4, "damage": 9, "range": 1, "power": "REND", "counter": false, "defense": "LIGHT", "magicResist": 3, "soulShield": 5, "sight": 5, "hear": 4, "smell": 2, "size": 2, "scent": 1, "noise": 0, "spectral": false, "flying": false, "abilities": [], "commandPoints": -20, "cost": {"corpses": 6, "souls": 2}, "requiresKnowledge": 3, "rarityBonus": 0.15, "commander": true, "traits": ["ASSASSIN"], "aura": "SHADOW", "energy": 4, "shape": "octahedron", "color": "#1e2230", "desc": "Henker, der nur nachts richtete. Unter ihm geht ein Heer wie ein Schatten."},
    seuchenvogt: {"name": "Seuchenvogt", "side": "undead", "faction": "UNDEAD", "rank": "COMMANDER", "role": "COMMANDER", "hp": 26, "initiative": 4, "move": 3, "damage": 8, "range": 1, "power": "POISON", "counter": true, "defense": "LIGHT", "magicResist": 3, "soulShield": 5, "sight": 4, "hear": 3, "smell": 2, "size": 2, "scent": 3, "noise": 2, "spectral": false, "flying": false, "abilities": ["ZombieInfect"], "commandPoints": -25, "cost": {"corpses": 12, "souls": 1}, "requiresKnowledge": 4, "rarityBonus": 0.2, "commander": true, "aura": "HORDE", "energy": 4, "shape": "octahedron", "color": "#6a7a3a", "desc": "Totengräber der Pestjahre. Führt die Masse: Unter ihm sind die Billigen mehr wert."},
    gruftfuerst: {"name": "Gruftfürst", "side": "undead", "faction": "UNDEAD", "rank": "COMMANDER", "role": "TANK", "hp": 52, "initiative": 3, "move": 2, "damage": 13, "range": 1, "power": "BLUNT", "counter": true, "defense": "HEAVY", "magicResist": 4, "soulShield": 10, "sight": 4, "hear": 3, "smell": 1, "size": 3, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": ["DeathKnightShieldWall"], "commandPoints": -30, "cost": {"corpses": 9, "bones": 750, "souls": 3}, "requiresKnowledge": 6, "rarityBonus": 0.3, "commander": true, "traits": ["GUARD"], "aura": "BULWARK", "energy": 4, "shape": "octahedron", "color": "#8a8a92", "desc": "Fürst aus der Steinkammer. Wo er steht, weicht keiner."},
    ophan: {"name": "Ophan", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "TANK", "hp": 40, "initiative": 4, "move": 4, "damage": 10, "range": 1, "power": "HOLY", "counter": true, "defense": "DIVINE", "magicResist": 6, "soulShield": 6, "sight": 6, "hear": 4, "smell": 2, "size": 3, "scent": 0, "noise": 2, "spectral": false, "flying": true, "abilities": ["ClericCenser"], "energy": 3, "shape": "sphere", "color": "#e8c050", "desc": "Brennendes Rad voller Augen. Rollt durch die Reihen der Toten."},
    cherub: {"name": "Cherub", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "CASTER", "hp": 45, "initiative": 5, "move": 4, "damage": 12, "range": 2, "power": "HOLY", "counter": true, "defense": "DIVINE", "magicResist": 6, "soulShield": 8, "sight": 8, "hear": 6, "smell": 4, "size": 3, "scent": 0, "noise": 2, "spectral": false, "flying": true, "abilities": ["WitchHex"], "energy": 4, "shape": "octahedron", "color": "#e0d0a0", "desc": "Vier Gesichter, vier Flügel, ein Körper voller Augen. Sieht alles."},
    seraph: {"name": "Seraph", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "CASTER", "hp": 55, "initiative": 7, "move": 5, "damage": 14, "range": 3, "power": "HOLY", "counter": false, "defense": "DIVINE", "magicResist": 7, "soulShield": 10, "sight": 8, "hear": 6, "smell": 4, "size": 4, "scent": 0, "noise": 2, "spectral": false, "flying": true, "abilities": ["SisterConsecrate", "ClericCenser"], "energy": 6, "shape": "octahedron", "color": "#ff9a40", "desc": "Sechs Flügel aus Feuer. Wer ihn ansieht, verbrennt."},
    reiterfuerst: {"name": "Bronzezeitlicher Reiterfürst", "side": "undead", "faction": "UNDEAD", "rank": "UNIQUE", "role": "COMMANDER", "hp": 45, "initiative": 7, "move": 6, "damage": 12, "range": 1, "power": "PIERCE", "counter": true, "defense": "MEDIUM", "magicResist": 3, "soulShield": 4, "sight": 6, "hear": 4, "smell": 3, "size": 3, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": ["DeathHunterCharge", "WodeHorn"], "commandPoints": -30, "cost": {}, "ancestor": true, "traits": ["CHARGE"], "aura": "RIDE", "energy": 6, "shape": "octahedron", "color": "#b08a4a", "desc": "Ahne aus dem Pestruper Gräberfeld. Reitet seit dreitausend Jahren mit der Wilden Jagd."},
    huenenkoenig: {"name": "Hünenkönig", "side": "undead", "faction": "UNDEAD", "rank": "UNIQUE", "role": "COMMANDER", "hp": 60, "initiative": 5, "move": 5, "damage": 14, "range": 1, "power": "BLUNT", "counter": true, "defense": "HEAVY", "magicResist": 4, "soulShield": 4, "sight": 4, "hear": 3, "smell": 2, "size": 3, "scent": 2, "noise": 4, "spectral": false, "flying": false, "abilities": ["FleshGiantCrush", "DeathKnightShieldWall"], "commandPoints": -30, "cost": {}, "ancestor": true, "aura": "BULWARK", "energy": 5, "shape": "octahedron", "color": "#cfc4a8", "desc": "Ahne aus den Sieben Steinhäusern. Riesige Gebeine unter den Decksteinen."},
    widukind: {"name": "Widukinds Schatten", "side": "undead", "faction": "UNDEAD", "rank": "UNIQUE", "role": "COMMANDER", "hp": 50, "initiative": 6, "move": 4, "damage": 12, "range": 1, "power": "PIERCE", "counter": true, "defense": "MEDIUM", "magicResist": 4, "soulShield": 6, "sight": 5, "hear": 4, "smell": 3, "size": 2, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": ["PeasantMob", "WodeHorn"], "commandPoints": -40, "cost": {}, "ancestor": true, "aura": "HORDE", "energy": 6, "shape": "octahedron", "color": "#5a6a5a", "desc": "Der Sachsenherzog, der Karl trotzte. An den Externsteinen erhebt er sich erneut."},
    ratsherr: {"name": "Ratsherr von Rungholt", "side": "undead", "faction": "UNDEAD", "rank": "UNIQUE", "role": "COMMANDER", "hp": 35, "initiative": 5, "move": 3, "damage": 9, "range": 3, "power": "SOUL", "counter": false, "defense": "LIGHT", "magicResist": 6, "soulShield": 6, "sight": 5, "hear": 4, "smell": 3, "size": 2, "scent": 3, "noise": 1, "spectral": false, "flying": false, "abilities": ["NecroRaiseDead", "MoorGrip"], "commandPoints": -30, "cost": {}, "ancestor": true, "aura": "SORCERY", "energy": 8, "shape": "octahedron", "color": "#4a6a7a", "desc": "Der Ratsherr, der Gott verspottete. Die Flut nahm ihn, der Lich gibt ihn zurück."},
    totenjaeger: {"name": "Totenjäger", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "SCOUT", "hp": 35, "initiative": 7, "move": 6, "damage": 14, "range": 1, "power": "PIERCE", "counter": true, "defense": "LIGHT", "magicResist": 2, "soulShield": 0, "sight": 5, "hear": 4, "smell": 3, "size": 3, "scent": 3, "noise": 3, "spectral": false, "flying": false, "abilities": ["DeathHunterCharge"], "commandPoints": 20, "cost": {"corpses": 9, "bones": 300, "souls": 1}, "requiresKnowledge": 10, "rarityBonus": 0.6, "requiresPantheon": "wodan", "traits": ["CHARGE"], "energy": 3, "shape": "box", "color": "#3a2a2a", "desc": "Untoter Reiter der Wilden Jagd. Freigeschaltet durch den Sieg über den Wode."},
    kleriker: {"name": "Kleriker", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "SUPPORT", "hp": 14, "initiative": 5, "move": 3, "damage": 4, "range": 2, "power": "HOLY", "counter": false, "defense": "LIGHT", "magicResist": 4, "soulShield": 6, "sight": 4, "hear": 3, "smell": 2, "size": 2, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": ["ClericCenser"], "energy": 4, "shape": "cone", "color": "#cfc6a8", "desc": "Weihrauchfass und Buch."},
    heideschwester: {"name": "Heideschwester", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "SUPPORT", "hp": 14, "initiative": 5, "move": 3, "damage": 4, "range": 2, "power": "HOLY", "counter": false, "defense": "LIGHT", "magicResist": 4, "soulShield": 6, "sight": 4, "hear": 3, "smell": 2, "size": 2, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": ["SisterHolyWater", "SisterConsecrate"], "energy": 4, "shape": "cone", "color": "#9a7a8a", "desc": "Nonne mit Laterne und Kräuterkorb."},
    druide: {"name": "Druide", "side": "enemy", "faction": "WITCHES", "rank": "WARRIOR", "role": "SUPPORT", "hp": 16, "initiative": 4, "move": 3, "damage": 5, "range": 3, "power": "ARCANE", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 3, "sight": 4, "hear": 3, "smell": 3, "size": 2, "scent": 2, "noise": 1, "spectral": false, "flying": false, "abilities": ["DruidMistletoe"], "energy": 5, "shape": "cone", "color": "#4f6a3a", "desc": "Geweih-Kopfschmuck, Mistelkranz."},
    druidin: {"name": "Hügelgrab-Druidin", "side": "enemy", "faction": "WITCHES", "rank": "WARRIOR", "role": "CASTER", "hp": 16, "initiative": 6, "move": 3, "damage": 7, "range": 4, "power": "ARCANE", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 3, "sight": 4, "hear": 3, "smell": 4, "size": 2, "scent": 2, "noise": 1, "spectral": false, "flying": false, "abilities": ["DruidessGraveRest", "DruidessEarthBind"], "energy": 5, "shape": "cone", "color": "#6a8a4a", "desc": "Rentiergeweih-Haube, Mooreichenstab."},
    schwarzer_hund: {"name": "Schwarzer Hund", "side": "enemy", "faction": "HEATH_SPIRITS", "rank": "CANNON_FODDER", "role": "SCOUT", "hp": 8, "initiative": 7, "move": 5, "damage": 4, "range": 1, "power": "REND", "counter": false, "defense": "UNARMORED", "magicResist": 3, "soulShield": 2, "sight": 4, "hear": 4, "smell": 6, "size": 2, "scent": 1, "noise": 1, "spectral": true, "flying": false, "abilities": ["HoundPack"], "energy": 0, "shape": "box", "color": "#202020", "desc": "Hund der Wilden Jagd. Nur beschworen."},
    wode: {"name": "Der Wode", "side": "enemy", "faction": "HEATH_SPIRITS", "rank": "UNIQUE", "role": "MELEE", "hp": 55, "initiative": 8, "move": 6, "damage": 12, "range": 1, "power": "PIERCE", "counter": true, "defense": "DIVINE", "magicResist": 5, "soulShield": 6, "sight": 6, "hear": 5, "smell": 5, "size": 3, "scent": 2, "noise": 4, "spectral": false, "flying": false, "abilities": ["WodeWildHunt", "WodeRideThrough", "WodeHorn"], "energy": 8, "shape": "octahedron", "color": "#3a4a6a", "desc": "Anführer der Wilden Jagd. Pantheon der Heide."},
    zwergenkoenig: {"name": "Hügelgrab-Zwergenkönig", "side": "enemy", "faction": "HEATH_SPIRITS", "rank": "UNIQUE", "role": "TANK", "hp": 50, "initiative": 3, "move": 2, "damage": 11, "range": 1, "power": "BLUNT", "counter": true, "defense": "DIVINE", "magicResist": 6, "soulShield": 4, "sight": 4, "hear": 6, "smell": 4, "size": 2, "scent": 1, "noise": 2, "spectral": false, "flying": false, "abilities": ["DwarfKingForge", "DwarfKingTreasureCurse", "DwarfKingStoneSkin"], "energy": 6, "shape": "octahedron", "color": "#8a6a3a", "desc": "Hüter der Gräber. Pantheon der Heide."},
    heidekoenigin: {"name": "Die Heidekönigin", "side": "enemy", "faction": "WITCHES", "rank": "UNIQUE", "role": "CASTER", "hp": 60, "initiative": 6, "move": 2, "damage": 10, "range": 4, "power": "ARCANE", "counter": false, "defense": "DIVINE", "magicResist": 8, "soulShield": 10, "sight": 6, "hear": 5, "smell": 5, "size": 3, "scent": 2, "noise": 1, "spectral": false, "flying": false, "abilities": ["HeathQueenLeyBond", "HeathQueenBloom", "HeathQueenThorns"], "energy": 10, "shape": "octahedron", "color": "#a0607a", "desc": "Herrin des Wilseder Bergs. Pantheon der Heide."},
    sachsenkrieger: {"name": "Sachsenkrieger", "side": "enemy", "faction": "WODAN_CULT", "rank": "WARRIOR", "role": "MELEE", "hp": 20, "initiative": 5, "move": 3, "damage": 7, "range": 1, "power": "PIERCE", "counter": true, "defense": "MEDIUM", "magicResist": 2, "soulShield": 0, "sight": 5, "hear": 3, "smell": 2, "size": 2, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": ["PeasantMob"], "energy": 0, "shape": "box", "color": "#6a5a3a", "desc": "Heidnischer Sachse mit Sax und Rundschild. Schwört bei Irminsul."},
    wodansrabe: {"name": "Wodansrabe", "side": "enemy", "faction": "WODAN_CULT", "rank": "CANNON_FODDER", "role": "SCOUT", "hp": 6, "initiative": 9, "move": 6, "damage": 3, "range": 1, "power": "REND", "counter": false, "defense": "UNARMORED", "magicResist": 3, "soulShield": 2, "sight": 7, "hear": 4, "smell": 2, "size": 1, "scent": 1, "noise": 1, "spectral": false, "flying": true, "abilities": ["HoundPack"], "energy": 0, "shape": "sphere", "color": "#141418", "desc": "Schwarm aus Wodans Raben. Fliegt, hackt nach den Augen."},
    wilder_jaeger: {"name": "Wilder Jäger", "side": "enemy", "faction": "WODAN_CULT", "rank": "WARRIOR", "role": "SCOUT", "hp": 26, "initiative": 7, "move": 6, "damage": 9, "range": 1, "power": "PIERCE", "counter": true, "defense": "LIGHT", "magicResist": 3, "soulShield": 2, "sight": 6, "hear": 5, "smell": 4, "size": 3, "scent": 2, "noise": 3, "spectral": true, "flying": false, "abilities": ["DeathHunterCharge"], "energy": 4, "shape": "box", "color": "#5a6270", "desc": "Geisterreiter der Wilden Jagd. Schnell, kommt mit dem Sturm."},
    hackelberg: {"name": "Hackelberg", "side": "enemy", "faction": "WODAN_CULT", "rank": "UNIQUE", "role": "MELEE", "hp": 60, "initiative": 7, "move": 6, "damage": 13, "range": 1, "power": "PIERCE", "counter": true, "defense": "DIVINE", "magicResist": 5, "soulShield": 6, "sight": 7, "hear": 6, "smell": 5, "size": 3, "scent": 2, "noise": 4, "spectral": false, "flying": false, "abilities": ["WodeWildHunt", "WodeHorn", "WodeRideThrough"], "energy": 8, "shape": "octahedron", "color": "#2a2420", "desc": "Der verfluchte Oberjägermeister. Führt die Wilde Jagd über den Harz."},
    lutki: {"name": "Lutki", "side": "enemy", "faction": "SPREEWALD", "rank": "CANNON_FODDER", "role": "MELEE", "hp": 7, "initiative": 7, "move": 3, "damage": 3, "range": 1, "power": "BLUNT", "counter": true, "defense": "UNARMORED", "magicResist": 3, "soulShield": 0, "sight": 4, "hear": 4, "smell": 3, "size": 1, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": ["PeasantMob"], "energy": 0, "shape": "cone", "color": "#a02a20", "desc": "Kleiner wendischer Hauskobold mit roter Mütze. Flink, schwach, viele."},
    wassermann: {"name": "Wassermann", "side": "enemy", "faction": "SPREEWALD", "rank": "WARRIOR", "role": "TANK", "hp": 32, "initiative": 4, "move": 3, "damage": 8, "range": 1, "power": "BLUNT", "counter": true, "defense": "UNARMORED", "magicResist": 3, "soulShield": 2, "sight": 4, "hear": 4, "smell": 3, "size": 2, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": ["MoorGrip", "FromThePeat"], "energy": 4, "shape": "capsule", "color": "#2e6a3a", "desc": "Vodnik im grünen Rock. Zieht Lebende unter Wasser."},
    rusalka: {"name": "Rusalka", "side": "enemy", "faction": "SPREEWALD", "rank": "WARRIOR", "role": "CASTER", "hp": 14, "initiative": 6, "move": 3, "damage": 7, "range": 3, "power": "ARCANE", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 3, "sight": 5, "hear": 4, "smell": 2, "size": 2, "scent": 1, "noise": 0, "spectral": true, "flying": false, "abilities": ["DruidessGraveRest"], "energy": 5, "shape": "cone", "color": "#d8e4dc", "desc": "Wassergeist einer Ertrunkenen. Ihr Lied lähmt."},
    mittagsfrau: {"name": "Mittagsfrau", "side": "enemy", "faction": "SPREEWALD", "rank": "WARRIOR", "role": "MELEE", "hp": 22, "initiative": 6, "move": 4, "damage": 11, "range": 1, "power": "REND", "counter": false, "defense": "UNARMORED", "magicResist": 4, "soulShield": 2, "sight": 5, "hear": 4, "smell": 3, "size": 2, "scent": 1, "noise": 1, "spectral": true, "flying": false, "abilities": ["WitchHex"], "energy": 4, "shape": "cone", "color": "#ece6d4", "desc": "Pšezpólnica: erscheint in der Mittagshitze auf dem Feld und mäht mit der Sichel."},
    schlangenkoenig: {"name": "Schlangenkönig", "side": "enemy", "faction": "SPREEWALD", "rank": "UNIQUE", "role": "CASTER", "hp": 65, "initiative": 6, "move": 3, "damage": 12, "range": 3, "power": "POISON", "counter": true, "defense": "DIVINE", "magicResist": 6, "soulShield": 6, "sight": 6, "hear": 5, "smell": 6, "size": 3, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": ["ZombieInfect", "DruidMistletoe", "FleshGiantCrush"], "energy": 8, "shape": "octahedron", "color": "#3a6a3a", "desc": "Herr der Fließe mit goldener Krone. Sein Biss ist Gift."},
    ertrunkener: {"name": "Ertrunkener", "side": "enemy", "faction": "WATTENMEER", "rank": "CANNON_FODDER", "role": "MELEE", "hp": 16, "initiative": 3, "move": 2, "damage": 6, "range": 1, "power": "BLUNT", "counter": true, "defense": "UNARMORED", "magicResist": 1, "soulShield": 0, "sight": 3, "hear": 2, "smell": 3, "size": 2, "scent": 3, "noise": 2, "spectral": false, "flying": false, "abilities": ["ZombieInfect"], "energy": 0, "shape": "capsule", "color": "#8a9aa0", "desc": "Toter aus Rungholt mit Bootshaken. Langsam, zäh, kommt mit der Flut."},
    wattjungfrau: {"name": "Wattjungfrau", "side": "enemy", "faction": "WATTENMEER", "rank": "WARRIOR", "role": "CASTER", "hp": 14, "initiative": 6, "move": 3, "damage": 6, "range": 3, "power": "ARCANE", "counter": false, "defense": "LIGHT", "magicResist": 5, "soulShield": 3, "sight": 6, "hear": 4, "smell": 2, "size": 2, "scent": 1, "noise": 0, "spectral": true, "flying": false, "abilities": ["WispConfusion", "WitchHex"], "energy": 4, "shape": "cone", "color": "#9aaab0", "desc": "Lockt mit falschem Licht ins Watt."},
    klabautermann: {"name": "Klabautermann", "side": "enemy", "faction": "WATTENMEER", "rank": "WARRIOR", "role": "SUPPORT", "hp": 12, "initiative": 7, "move": 3, "damage": 6, "range": 1, "power": "BLUNT", "counter": true, "defense": "LIGHT", "magicResist": 4, "soulShield": 2, "sight": 5, "hear": 5, "smell": 3, "size": 1, "scent": 1, "noise": 2, "spectral": false, "flying": false, "abilities": ["DwarfKingForge"], "energy": 4, "shape": "cone", "color": "#d8b030", "desc": "Schiffskobold mit Kalfathammer. Klein, flink, schlägt zu, wo es weh tut."},
    blanker_hans: {"name": "Blanker Hans", "side": "enemy", "faction": "WATTENMEER", "rank": "UNIQUE", "role": "CASTER", "hp": 80, "initiative": 5, "move": 4, "damage": 14, "range": 3, "power": "BLUNT", "counter": true, "defense": "DIVINE", "magicResist": 6, "soulShield": 8, "sight": 7, "hear": 6, "smell": 4, "size": 4, "scent": 1, "noise": 4, "spectral": false, "flying": false, "abilities": ["FleshGiantCrush", "HeathQueenThorns", "WodeHorn"], "energy": 10, "shape": "octahedron", "color": "#2a5a7a", "desc": "Die Sturmflut selbst. Der Blanke Hans holte Rungholt."},
    knochenbuechser: {"name": "Knochenbüchser", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "RANGED", "hp": 12, "initiative": 4, "move": 3, "damage": 16, "range": 5, "power": "SHOT", "counter": false, "defense": "LIGHT", "magicResist": 0, "soulShield": 0, "sight": 4, "hear": 2, "smell": 0, "size": 1, "scent": 1, "noise": 3, "spectral": false, "flying": false, "abilities": [], "commandPoints": 15, "cost": {"bones": 750}, "era": 1471, "traits": ["GUNPOWDER"], "energy": 0, "shape": "cylinder", "color": "#a8a090", "desc": "Skelett mit erbeuteter Handbüchse. Schießt durch Rüstung, muss danach eine Runde laden. Jeder Schuss weckt das Dorf."},
    totenpikenier: {"name": "Toter Spießknecht", "side": "undead", "faction": "UNDEAD", "rank": "CANNON_FODDER", "role": "MELEE", "hp": 18, "initiative": 4, "move": 3, "damage": 7, "range": 1, "power": "PIERCE", "counter": true, "defense": "MEDIUM", "magicResist": 0, "soulShield": 0, "sight": 3, "hear": 2, "smell": 1, "size": 1, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": [], "commandPoints": 10, "cost": {"corpses": 3, "bones": 150}, "era": 1471, "traits": ["PIKE"], "energy": 0, "shape": "capsule", "color": "#8a6a4a", "desc": "Gefallener Söldner mit langem Spieß. Sticht zuerst, wenn ihn jemand im Nahkampf angreift."},
    leichenmoerser: {"name": "Leichenmörser", "side": "undead", "faction": "UNDEAD", "rank": "MACHINE", "role": "SIEGE", "hp": 34, "initiative": 3, "move": 1, "damage": 30, "range": 7, "power": "SIEGE", "counter": false, "defense": "FORTIFIED", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 2, "smell": 1, "size": 3, "scent": 4, "noise": 5, "spectral": false, "flying": false, "abilities": [], "commandPoints": 35, "cost": {"corpses": 18, "bones": 900, "souls": 2}, "era": 1471, "traits": ["GUNPOWDER"], "energy": 0, "shape": "box", "color": "#6a7a4a", "desc": "Bronzemörser, geladen mit dem, was gestern noch lebte. Bricht Mauern und verseucht, was dahinter steht."},
    kopfloser: {"name": "Der Kopflose vom Grasbrook", "side": "undead", "faction": "UNDEAD", "rank": "UNIQUE", "role": "COMMANDER", "hp": 55, "initiative": 6, "move": 4, "damage": 14, "range": 1, "power": "REND", "counter": true, "defense": "MEDIUM", "magicResist": 3, "soulShield": 4, "sight": 4, "hear": 4, "smell": 2, "size": 2, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": ["DeathHunterCharge"], "commandPoints": -30, "cost": {}, "ancestor": true, "era": 1471, "traits": ["HITRUN"], "aura": "BOARDING", "energy": 6, "shape": "octahedron", "color": "#7a2a2a", "desc": "Ahne der Seeräuber. Ohne Kopf ging er an seinen Leuten vorbei, um sie zu retten. Er geht noch immer."},
    buechsenschuetze: {"name": "Büchsenschütze", "side": "enemy", "faction": "HANSE", "rank": "WARRIOR", "role": "RANGED", "hp": 14, "initiative": 4, "move": 3, "damage": 13, "range": 5, "power": "SHOT", "counter": false, "defense": "LIGHT", "magicResist": 0, "soulShield": 0, "sight": 4, "hear": 2, "smell": 1, "size": 1, "scent": 1, "noise": 3, "spectral": false, "flying": false, "abilities": [], "era": 1471, "traits": ["GUNPOWDER"], "energy": 0, "shape": "cylinder", "color": "#a8502a", "desc": "Bürger mit Handbüchse. Schießt durch jede Rüstung, muss danach eine Runde laden."},
    spiessknecht: {"name": "Spießknecht", "side": "enemy", "faction": "HANSE", "rank": "WARRIOR", "role": "MELEE", "hp": 20, "initiative": 4, "move": 3, "damage": 8, "range": 1, "power": "PIERCE", "counter": true, "defense": "MEDIUM", "magicResist": 0, "soulShield": 0, "sight": 4, "hear": 2, "smell": 1, "size": 1, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": [], "era": 1471, "traits": ["PIKE"], "energy": 0, "shape": "capsule", "color": "#c0902a", "desc": "Söldner mit langem Spieß. Sticht zuerst zu, wenn ihn jemand im Nahkampf angreift. Reiter fürchten ihn."},
    feldschlange: {"name": "Feldschlange", "side": "enemy", "faction": "HANSE", "rank": "MACHINE", "role": "SIEGE", "hp": 28, "initiative": 4, "move": 1, "damage": 32, "range": 8, "power": "SHOT", "counter": false, "defense": "FORTIFIED", "magicResist": 0, "soulShield": 0, "sight": 6, "hear": 2, "smell": 1, "size": 3, "scent": 1, "noise": 5, "spectral": false, "flying": false, "abilities": [], "era": 1471, "traits": ["GUNPOWDER"], "energy": 0, "shape": "box", "color": "#b08a3a", "desc": "Langes Bronzerohr auf Rädern. Trifft über das halbe Feld und muss danach laden."},
    grabbruder: {"name": "Grabbruder", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "MELEE", "hp": 22, "initiative": 5, "move": 4, "damage": 8, "range": 1, "power": "HOLY", "counter": true, "defense": "MEDIUM", "magicResist": 4, "soulShield": 3, "sight": 5, "hear": 3, "smell": 4, "size": 1, "scent": 1, "noise": 2, "spectral": false, "flying": false, "abilities": ["ClericCenser"], "era": 1471, "energy": 4, "shape": "cone", "color": "#26262c", "desc": "Bruder des Ordens vom Grabe. Gräbt, segnet und verbrennt, was nicht liegen bleiben will."},
    grabritter: {"name": "Grabritter", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "TANK", "hp": 36, "initiative": 6, "move": 6, "damage": 12, "range": 1, "power": "HOLY", "counter": true, "defense": "HEAVY", "magicResist": 4, "soulShield": 4, "sight": 5, "hear": 3, "smell": 3, "size": 3, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": [], "era": 1471, "traits": ["CHARGE"], "energy": 0, "shape": "box", "color": "#3a3a44", "desc": "Schwarzer Reiter des Ordens. Sein Schwert ist in Weihwasser gehärtet."},
    grossmeister: {"name": "Großmeister vom Grabe", "side": "enemy", "faction": "CLERGY", "rank": "UNIQUE", "role": "COMMANDER", "hp": 85, "initiative": 6, "move": 4, "damage": 17, "range": 1, "power": "HOLY", "counter": true, "defense": "HEAVY", "magicResist": 5, "soulShield": 10, "sight": 6, "hear": 4, "smell": 5, "size": 2, "scent": 1, "noise": 2, "spectral": false, "flying": false, "abilities": ["SisterHolyWater", "SisterConsecrate"], "era": 1471, "traits": ["GUARD"], "energy": 8, "shape": "octahedron", "color": "#5a1a1a", "desc": "Hat sein Leben lang auf eine Nacht gewartet: die, in der das Hügelgrab sich wieder öffnet."},
    aschenhexe: {"name": "Aschenhexe", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "CASTER", "hp": 16, "initiative": 5, "move": 3, "damage": 9, "range": 4, "power": "FIRE", "counter": false, "defense": "LIGHT", "magicResist": 3, "soulShield": 5, "sight": 4, "hear": 3, "smell": 2, "size": 1, "scent": 3, "noise": 1, "spectral": false, "flying": false, "abilities": ["WitchHex"], "commandPoints": 20, "cost": {"corpses": 6, "souls": 3}, "era": 1571, "energy": 5, "shape": "cone", "color": "#8a3a1a", "desc": "Als Hexe verbrannt, obwohl sie keine war. Jetzt ist sie eine. Wirft Feuer und verflucht, wer es sieht."},
    galgenmann: {"name": "Galgenmann", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "MELEE", "hp": 18, "initiative": 7, "move": 5, "damage": 8, "range": 1, "power": "REND", "counter": true, "defense": "UNARMORED", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 3, "smell": 1, "size": 1, "scent": 2, "noise": 0, "spectral": false, "flying": false, "abilities": [], "commandPoints": 15, "cost": {"corpses": 9}, "era": 1571, "traits": ["ASSASSIN"], "energy": 0, "shape": "capsule", "color": "#7a6a2a", "desc": "Ein Jahr am Strick hat ihn leicht gemacht. Schleicht, springt und kennt jeden, der damals zugesehen hat."},
    musketier: {"name": "Musketier", "side": "enemy", "faction": "HANSE", "rank": "WARRIOR", "role": "RANGED", "hp": 17, "initiative": 4, "move": 3, "damage": 16, "range": 6, "power": "SHOT", "counter": false, "defense": "MEDIUM", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 2, "smell": 1, "size": 1, "scent": 1, "noise": 3, "spectral": false, "flying": false, "abilities": [], "era": 1571, "traits": ["GUNPOWDER"], "energy": 0, "shape": "cylinder", "color": "#4a5a8a", "desc": "Söldner mit Luntenschloss und Gabelstock. Trifft weiter und härter als jede Büchse, muss danach eine Runde laden."},
    hexenjaeger: {"name": "Hexenjäger", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "MELEE", "hp": 26, "initiative": 6, "move": 4, "damage": 10, "range": 1, "power": "FIRE", "counter": true, "defense": "MEDIUM", "magicResist": 4, "soulShield": 3, "sight": 6, "hear": 4, "smell": 4, "size": 1, "scent": 1, "noise": 1, "spectral": false, "flying": false, "abilities": ["ClericCenser"], "era": 1571, "energy": 4, "shape": "cone", "color": "#1a1a1e", "desc": "Trägt Fackel und Schwert und nie Zweifel. Feuer schadet Fleisch und Holz, und den Toten besonders."},
    praedikant: {"name": "Prädikant", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "SUPPORT", "hp": 20, "initiative": 4, "move": 3, "damage": 5, "range": 3, "power": "HOLY", "counter": false, "defense": "UNARMORED", "magicResist": 4, "soulShield": 3, "sight": 4, "hear": 4, "smell": 2, "size": 1, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": ["SisterHolyWater", "SisterConsecrate"], "era": 1571, "energy": 6, "shape": "cone", "color": "#3a2a3e", "desc": "Lutherischer Prediger. Kein Engel folgt ihm, aber das ganze Dorf."},
    hexenrichter: {"name": "Der Hexenrichter", "side": "enemy", "faction": "CLERGY", "rank": "UNIQUE", "role": "COMMANDER", "hp": 95, "initiative": 6, "move": 4, "damage": 16, "range": 1, "power": "FIRE", "counter": true, "defense": "HEAVY", "magicResist": 6, "soulShield": 12, "sight": 6, "hear": 4, "smell": 5, "size": 2, "scent": 1, "noise": 2, "spectral": false, "flying": false, "abilities": ["SisterConsecrate", "DruidessGraveRest", "WodeHorn"], "era": 1571, "traits": ["GUARD"], "energy": 9, "shape": "octahedron", "color": "#8a1a1a", "desc": "Hat vierhundert Urteile unterschrieben und jedes gelesen. Eines hat er noch frei."},
    marodeur: {"name": "Marodeur", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "MELEE", "hp": 21, "initiative": 6, "move": 5, "damage": 9, "range": 1, "power": "REND", "counter": true, "defense": "LIGHT", "magicResist": 0, "soulShield": 0, "sight": 4, "hear": 3, "smell": 1, "size": 1, "scent": 2, "noise": 2, "spectral": false, "flying": false, "abilities": [], "commandPoints": 15, "cost": {"corpses": 9}, "era": 1671, "traits": ["HITRUN"], "energy": 0, "shape": "capsule", "color": "#7a4a5a", "desc": "Hat auf jeder Seite gedient und überall etwas mitgehen lassen. Schlägt zu, greift zu, ist weg."},
    mineur: {"name": "Mineur", "side": "undead", "faction": "UNDEAD", "rank": "WARRIOR", "role": "SIEGE", "hp": 30, "initiative": 3, "move": 3, "damage": 15, "range": 1, "power": "SIEGE", "counter": true, "defense": "MEDIUM", "magicResist": 0, "soulShield": 0, "sight": 3, "hear": 3, "smell": 1, "size": 1, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": ["SapperKeg"], "commandPoints": 25, "cost": {"corpses": 9, "bones": 300, "souls": 1}, "era": 1671, "energy": 0, "shape": "box", "color": "#7a5a3a", "desc": "Unter einer Festung verschüttet und trotzdem weitergegraben. Bricht Mauern und trägt ein Fass, das er genau einmal braucht."},
    grenadier: {"name": "Grenadier", "side": "enemy", "faction": "HANSE", "rank": "WARRIOR", "role": "RANGED", "hp": 27, "initiative": 4, "move": 3, "damage": 10, "range": 3, "power": "FIRE", "counter": true, "defense": "MEDIUM", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 2, "smell": 1, "size": 1, "scent": 1, "noise": 3, "spectral": false, "flying": false, "abilities": ["GrenadierBomb"], "era": 1671, "energy": 4, "shape": "cylinder", "color": "#4a6a8a", "desc": "Wirft eiserne Kugeln mit brennender Lunte über jede Mauer. Wer im Haufen steht, hat Pech."},
    kuerassier: {"name": "Kürassier", "side": "enemy", "faction": "GUELPHS", "rank": "WARRIOR", "role": "TANK", "hp": 42, "initiative": 7, "move": 6, "damage": 14, "range": 1, "power": "PIERCE", "counter": true, "defense": "HEAVY", "magicResist": 0, "soulShield": 0, "sight": 5, "hear": 3, "smell": 1, "size": 3, "scent": 2, "noise": 3, "spectral": false, "flying": false, "abilities": [], "era": 1671, "traits": ["CHARGE"], "energy": 0, "shape": "box", "color": "#5a5a62", "desc": "Schwerer Reiter mit Brustpanzer, Degen und Pistolen. Kommt im Galopp und meint es ernst."},
    pestarzt: {"name": "Pestarzt", "side": "enemy", "faction": "CLERGY", "rank": "WARRIOR", "role": "SUPPORT", "hp": 22, "initiative": 5, "move": 3, "damage": 7, "range": 2, "power": "FIRE", "counter": false, "defense": "LIGHT", "magicResist": 3, "soulShield": 2, "sight": 4, "hear": 3, "smell": 2, "size": 1, "scent": 3, "noise": 1, "spectral": false, "flying": false, "abilities": ["DoctorTheriac", "ClericCenser"], "era": 1671, "energy": 7, "shape": "cone", "color": "#4a4a2a", "desc": "Schnabel voller Lavendel, Tasche voller Theriak. Heilt die Lebenden und räuchert die Toten aus."},
    kommandant: {"name": "Oberst der Seuchenkommission", "side": "enemy", "faction": "CLERGY", "rank": "UNIQUE", "role": "COMMANDER", "hp": 120, "initiative": 6, "move": 4, "damage": 18, "range": 1, "power": "PIERCE", "counter": true, "defense": "HEAVY", "magicResist": 4, "soulShield": 8, "sight": 6, "hear": 4, "smell": 2, "size": 2, "scent": 1, "noise": 3, "spectral": false, "flying": false, "abilities": ["WodeHorn", "DeathKnightShieldWall", "GrenadierBomb"], "era": 1671, "traits": ["GUARD"], "energy": 8, "shape": "octahedron", "color": "#b08a3a", "desc": "Unter vier Fahnen gedient, auf jeder Seite einmal gewonnen. Tote schrecken ihn nicht, Akten schon."}
  },
  // </GEN:UNITS>

  // ---------------------------------------------------------------------------
  // Special places (node.special): owning them gives daily income or a lasting buff,
  // conquering them gives an artifact. Effect keys are explained at "artifacts".
  // ---------------------------------------------------------------------------
  specials: {
    ebstorf_karte:    { name: "Weltkarte der Nonnen", reveal: 700, text: "Eine Karte, groß wie eine Scheunenwand: Sie deckt den größten Teil des Landes und seiner Orte auf." },
    lueneburg_saline: { name: "Saline", income: { corpses: 2 }, text: "Salz hält Leichen frisch: +2 Leichen pro Tag." },
    luebeck_kontor:   { name: "Kontor der Hanse", buff: { travelPct: 0.2 }, text: "Die Handelswege der Hanse: Reisen 20 % schneller." },
    segeberg_kalk:    { name: "Kalkberg", income: { bones: 60 }, text: "Kalkbrüche bleichen Gebeine: +60 Knochen pro Tag." },
    rungholt:         { name: "Glocken von Rungholt", artifact: "glocken_rungholt" },
    doberan:          { name: "Klosterapotheke", buff: { healPct: 0.1 }, text: "Kräuter der Zisterzienser: nach einem Sieg +10 % mehr Heilung." },
    arkona:           { name: "Tempel des Svantevit", artifact: "svantevit_horn" },
    vineta:           { name: "Versunkene Stadt", income: { souls: 1 }, text: "Die Glocken rufen Seelen: +1 Seele pro Tag." },
    lehnin:           { name: "Lehniner Weissagung", artifact: "lehniner_weissagung" },
    spreewald:        { name: "Hort des Schlangenkönigs", artifact: "schlangenkrone" },
    halle_saline:     { name: "Saline Halle", income: { corpses: 3 }, text: "Die Halloren sieden Salz: +3 Leichen pro Tag." },
    merseburg:        { name: "Merseburger Zaubersprüche", artifact: "merseburger_sprueche" },
    mansfeld_kupfer:  { name: "Kupferschiefer", income: { bones: 60 }, text: "Bergleute sterben jung: +60 Knochen pro Tag." },
    kyffhaeuser:      { name: "Kaiser im Berg", artifact: "reichsschwert" },
    rammelsberg:      { name: "Rammelsberg", income: { bones: 120 }, text: "Tausend Jahre Bergbau: +120 Knochen pro Tag." },
    quedlinburg:      { name: "Domschatz", artifact: "reliquienkasten" },
    hexentanzplatz:   { name: "Hexentanzplatz", buff: { travelPct: 0.2 }, text: "Die Besen der Hexen tragen auch Untote: Reisen 20 % schneller." },
    teufelsmauer:     { name: "Teufelsmauer", buff: { undeadDamagePct: 0.05 }, text: "Der Teufel steht auf eurer Seite: Untote +5 % Schaden." },
    iberg:            { name: "Zwergenschmiede", artifact: "zwergenhammer" },
    hackelberg:       { name: "Wilde Jagd", artifact: "jagdhorn" },
    corvey:           { name: "Bibliothek von Corvey", artifact: "codex_corvey" },
    externsteine:     { name: "Ley-Knoten", income: { souls: 1 }, buff: { undeadMr: 1 }, text: "Ein uralter Ley-Knoten: +1 Seele pro Tag, Untote +1 Magieresistenz." },
    pestrup:          { name: "Gräberfeld", buff: { lootBonesPct: 0.5 }, text: "Fünfhundert Hügelgräber: +50 % Knochen aus Kämpfen." },
    duemmer:          { name: "Moorleichen", income: { corpses: 2 }, text: "Der Torf gibt seine Toten: +2 Leichen pro Tag." },
    steinhaeuser:     { name: "Großsteingräber", artifact: "huenenknochen" },
    heidekoenigin:    { name: "Hof der Heidekönigin", artifact: "herz_der_heide" },
    arendsee:         { name: "Versunkene Burg", buff: { lootCorpsesPct: 0.25 }, text: "Die Ertrunkenen dienen gern: +25 % Leichen aus Kämpfen." }
  },

  // Artifacts: found at special places, kept in the inventory; only equipped ones work
  // (artifactSlots). Effects: lichHp/lichDamage/lichShield (flat), undeadHpPct/undeadDamagePct (share),
  // undeadMr/undeadIni (flat), travelPct, commandLimit, healPct, soulsPerVictory, knowledgePerVictory,
  // lootBonesPct, lootCorpsesPct.
  artifactSlots: 3,
  artifacts: {
    reichsschwert:        { name: "Reichsschwert Barbarossas", effect: { lichDamage: 6 }, text: "Der Lich führt die Klinge des schlafenden Kaisers: +6 Schaden." },
    glocken_rungholt:     { name: "Glocke von Rungholt", effect: { soulsPerVictory: 2 }, text: "Ihr Läuten fängt Seelen: +2 Seelen pro Sieg." },
    svantevit_horn:       { name: "Trinkhorn des Svantevit", effect: { undeadIni: 1 }, text: "Der vierköpfige Gott sieht in alle Richtungen: Untote +1 Initiative." },
    schlangenkrone:       { name: "Krone des Schlangenkönigs", effect: { lichShield: 10 }, text: "Ein Schild aus Schlangenhaut: Lich +10 Seelenschild." },
    lehniner_weissagung:  { name: "Lehniner Weissagung", effect: { knowledgePerVictory: 1 }, text: "Wer das Ende kennt, lernt schneller: +1 Wissen pro Sieg." },
    merseburger_sprueche: { name: "Merseburger Zaubersprüche", effect: { healPct: 0.15 }, text: "„Bein zu Bein, Blut zu Blut“: nach einem Sieg +15 % mehr Heilung." },
    reliquienkasten:      { name: "Reliquienkasten der Ottonen", effect: { undeadMr: 1 }, text: "Heilige Knochen, unheilig benutzt: Untote +1 Magieresistenz." },
    zwergenhammer:        { name: "Zwergenhammer", effect: { undeadDamagePct: 0.1 }, text: "Geschmiedet unter dem Iberg: Untote +10 % Schaden." },
    jagdhorn:             { name: "Horn der Wilden Jagd", effect: { travelPct: 0.25 }, text: "Hackelbergs Horn: Reisen 25 % schneller." },
    codex_corvey:         { name: "Codex von Corvey", effect: { commandLimit: 40 }, text: "Karolingische Kriegskunst: +40 Kommando." },
    huenenknochen:        { name: "Hünenknochen", effect: { undeadHpPct: 0.1 }, text: "Knochen eines Riesen, zu Pulver gemahlen: Untote +10 % Lebenspunkte." },
    herz_der_heide:       { name: "Herz der Heide", effect: { lichHp: 30, undeadHpPct: 0.05 }, text: "Die Heide lebt im Lich weiter: Lich +30 LP, Untote +5 % LP." }
  },

  // ---------------------------------------------------------------------------
  // Factions (names match Enums.Faction; ASKANIER is an addition Kevin allowed)
  // ---------------------------------------------------------------------------
  story: {
    intro: { on: "start", title: "Das Erwachen", slides: [
      { img: "intro_kalkberg.jpg", title: "Lüneburg, im Jahr 1371",
        text: "Im Jahr des Herrn 1371 stürmten die Bürger von Lüneburg die Burg ihres Herzogs auf dem Kalkberg und rissen sie Stein um Stein nieder. Sie gruben tiefer, als je ein Mensch gegraben hatte." },
      { img: "intro_huegelgrab.jpg", title: "Der Wilseder Berg",
        text: "Unter dem Kalkberg lief eine Ader alter Kraft, und sie zitterte bis weit in die Heide. Im Hügelgrab am Wilseder Berg, wo seit zweitausend Jahren niemand mehr geopfert hatte, zerriss ein alter Bann, und der Deckstein sprang." },
      { img: "intro_erwachen.jpg", title: "Der Lich",
        text: "Eine Hand aus Knochen und Bronze schob die Erde beiseite. Was dort lag, war nie ganz gestorben. Es wusste seinen Namen nicht mehr. Es erinnerte sich nur an den Hunger, an den Hass – und an ein Feuer auf einem Berg im Süden." } ] },
    firstConquest: { on: "firstConquest", title: "Die erste Ernte", slides: [
      { img: "erste_ernte.jpg", title: "Die erste Ernte",
        text: "Am Morgen danach zogen die Toten die Toten aus den Häusern. Kein Glockenschlag, kein Gebet. Nur das Schleifen der Leiber über die Heide, zum Hügelgrab hin." } ] },
    clergy: { on: "battle", type: "CHRISTIAN", title: "Heiliger Boden", slides: [
      { img: "heiliges_licht.jpg", title: "Heiliger Boden",
        text: "Hinter Klostermauern beten sie nicht nur. Wo die Kirche steht, steigt Licht vom Himmel, und unter dem Licht zerfällt das tote Fleisch zu Staub. Der Lich merkt es sich." } ] },
    walls: { on: "battle", type: "WORLDLY", minSize: 32, title: "Vor den Mauern", slides: [
      { img: "sturmleitern.jpg", title: "Vor den Mauern",
        text: "Die Städte haben Mauern, Tore und Türme, und auf den Wehrgängen stehen Armbrüste. Leitern aus Gebein, Ballisten aus Knochen, Riesen aus Fleisch: Der Lich wird lernen müssen, Stein zu brechen." } ] },
    hamburg: { on: "battle", at: "hamburg", title: "Hamburg", slides: [
      { img: "hamburg_hafen.jpg", title: "Der Hafen von Hamburg",
        text: "Nebel lag über der Elbe, als die Toten aus dem Wasser stiegen. Zwischen den Koggen am Nikolaifleet krochen sie an Land, und die Türme von Sankt Petri und Sankt Nikolai läuteten zu spät." } ] },
    lueneburg: { on: "battle", at: "lueneburg", title: "Lüneburg", slides: [
      { img: "lueneburg_saline.jpg", title: "Die Salzstadt",
        text: "Lüneburg lebt vom Salz, und das Salz bewahrt das Fleisch. Unter den Trümmern auf dem Kalkberg schlug einst das Herz, das den Lich weckte. Nun kehrt er zurück, um es sich zu holen." } ] },
    magdeburg: { on: "battle", at: "magdeburg", title: "Magdeburg", slides: [
      { img: "magdeburg_dom.jpg", title: "Der Dom zu Magdeburg",
        text: "Über dem Dom des Erzbischofs öffnet sich der Himmel. Sechs Flügel aus Feuer, ein Gesang, der Knochen splittern lässt: Hier wacht ein Seraph, und er hat auf den Lich gewartet." } ] },
    rungholt: { on: "battle", at: "rungholt", title: "Rungholt", slides: [
      { img: "rungholt_ebbe.jpg", title: "Rungholt bei Ebbe",
        text: "Seit der großen Mandränke liegt Rungholt im Watt. Bei Ebbe ragen die Kirchenmauern aus dem Schlick, und in den Prielen läuten die versunkenen Glocken. Die Ertrunkenen sind nicht tot genug, um zu ruhen." } ] },
    kyffhaeuser: { on: "battle", at: "kyffhaeuser", title: "Kyffhäuser", slides: [
      { img: "kyffhaeuser.jpg", title: "Im Berg",
        text: "Im Kyffhäuser schläft ein Kaiser am steinernen Tisch, und sein Bart ist durch den Tisch gewachsen. Um den Berg kreisen die Raben. Wenn sie aufhören zu fliegen, erwacht er – oder der Lich nimmt sich, was er bewacht." } ] },
    spreewald: { on: "battle", at: "spreewald", title: "Spreewald", slides: [
      { img: "spreewald.jpg", title: "Der Schlangenkönig",
        text: "In den Fließen des Spreewalds glänzt eine goldene Krone im Schilf. Der Schlangenkönig herrscht über Wassermänner, Lutki und Rusalken, und keine Leiche, die dort versinkt, gehört dem Lich." } ] },
    brocken: { on: "battle", at: "brocken", title: "Der Brocken", slides: [
      { img: "brocken_sabbat.jpg", title: "Walpurgisnacht",
        text: "Auf dem Brocken brennen die Feuer der Walpurgisnacht, und die Erbinnen der Sieben singen noch immer dasselbe Lied. Damals lag er gebunden und musste zuhören. Heute ist er gekommen, um es zu beenden." } ] },
    lichDeath: { on: "lichDeath", title: "Das Phylakterium", slides: [
      { img: "phylakterium.jpg", title: "Das Phylakterium",
        text: "Der Lich fiel, doch wem man den Tod genommen hat, der kann nicht sterben. Im Hügelgrab glomm das Phylakterium auf, und Staub fand zu Knochen, Knochen zu Gestalt. Die Toten warten. Sie haben Zeit." } ] },
    firstRaid: { on: "firstRaid", title: "Die Lebenden", slides: [
      { img: "fackeln.jpg", title: "Feuer und Eisen",
        text: "Die Lebenden lernen schnell. Wo der Lich nicht ist, ziehen Bauern mit Fackeln und Ritter mit Eisen aus, verbrennen die Toten auf Scheiterhaufen und hängen neue Glocken in die Türme." } ] },
    alliance: { on: "alliance", title: "Das Bündnis", slides: [
      { img: "buendnis.jpg", title: "Das Bündnis",
        text: "Hanse, Herzöge und Bischöfe, die sich gestern noch um Zölle und Erbe stritten, schwören einander auf die Reliquien. Von Lübeck bis Magdeburg läuten die Glocken. Gegen den Lich sind die Lebenden eins." } ] },
    pantheonFall: { on: "pantheonFall", title: "Die alten Mächte", slides: [
      { img: "ley_knoten.jpg", title: "Die Ley-Linien",
        text: "Als die alten Mächte fielen, glühten die Steinkreise auf. Wie Adern zogen die Ley-Linien durch das Land, und eine nach der anderen begann für den Lich zu singen." } ] },
    finale: { on: "finale", title: "Der Gipfel", slides: [
      { img: "finale_brocken.jpg", title: "Der Gipfel",
        text: "Die Feuer auf dem Brocken sind erloschen, das Lied ist verstummt. Dreitausend Jahre hat er auf diese Stille gewartet. Die letzte Hexe lachte noch, als sie fiel: „Ein Feuer lässt sich wieder anzünden, Namenloser.“" } ] },
    // After the summit: he sleeps (always possible) or, with his full name found, he dies for good.
    finale_schlaf: { on: "ending", at: "silence", title: "Die letzte Glut", slides: [
      { img: "finale_schatten.jpg", title: "Der lange Schatten",
        text: "Die Heide ist grau, die Glocken schweigen, und über Norddeutschland liegt ein langer Schatten. Doch in dem Lich wird es still. Die Rache war alles, was ihn aufrecht hielt." },
      { img: "finale_heimkehr.jpg", title: "Die letzte Glut",
        text: "Eines Nachts kehrt er heim unter den Stein am Wilseder Berg, und die Erde schließt sich über ihm. Auf dem Brocken aber kniet ein Mädchen in der Asche und bläst in die letzte Glut." } ] },
    finale_name: { on: "ending", at: "name", title: "Der Fürst der Heide", slides: [
      { img: "finale_name.jpg", title: "Der Fürst der Heide",
        text: "Er spricht ihn laut aus, den Namen, den seit dreitausend Jahren niemand gesprochen hat. Wer einen Namen hat, der kann auch sterben. Die Krone fällt, der Mantel fällt, und einen Atemzug lang steht ein Mann im Morgenlicht und sieht die Sonne aufgehen." } ] },
    // Memories: the Lich slowly recalls why he marches to the Brocken (after n conquered places;
    // whatever is still open plays before the final battle).
    erinnerung_1: { on: "memory", conquests: 4, title: "Erinnerung: Der Fürst der Heide", slides: [
      { img: "erinnerung_fuerst.jpg", title: "Der Fürst der Heide",
        text: "Der Lich erinnert sich. Er hat einmal geatmet. Er war der Fürst der Heide, als Bronze das härteste Metall war. Weil er nicht sterben wollte, trank er das Leben aus dem Land: erst das der Felder, dann das der Menschen." } ] },
    erinnerung_2: { on: "memory", conquests: 10, title: "Erinnerung: Die Sieben vom Brocken", slides: [
      { img: "erinnerung_sieben.jpg", title: "Die Sieben vom Brocken",
        text: "Der Lich erinnert sich. Die Krieger, die gegen ihn zogen, lagen tot in der Heide. Da kamen sieben Frauen vom Brocken herab. Sie brachten Feuer, Salz und ein Lied, das nicht aufhörte. Wer noch einen Speer halten konnte, hielt ihn nieder, und die Sieben sangen." } ] },
    erinnerung_3: { on: "memory", conquests: 18, title: "Erinnerung: Lebendig begraben", slides: [
      { img: "erinnerung_bann.jpg", title: "Lebendig begraben",
        text: "Der Lich erinnert sich. Töten konnten die Sieben ihn nicht. So nahmen sie ihm den Namen, schlossen seine Seele in ein Gefäß und legten ihn lebend unter den Stein. Das Gefäß sollte sein Kerker sein. Es wurde sein Phylakterium. Jetzt weiß er, wohin er geht." } ] },
    // Heiresses of the seven (after their place falls) and the heath queen as witness.
    erbin_teufelsmoor: { on: "heir", at: "teufelsmoor", title: "Die Strophe des Wassers", slides: [
      { img: "erbin_teufelsmoor.jpg", title: "Die Strophe des Wassers",
        text: "Geske aus dem Moor stand bis zur Hüfte im schwarzen Wasser und sang, und das Wasser hörte auf sie. Als sie fiel, schlossen sich die Ringe über ihr. Der Lich kennt die Weise. Er hat sie dreitausend Jahre lang im Schlaf gehört." } ] },
    erbin_arendsee: { on: "heir", at: "arendsee", title: "Die Strophe des Salzes", slides: [
      { img: "erbin_arendsee.jpg", title: "Die Strophe des Salzes",
        text: "Alheid vom Arendsee zog einen Kreis aus Salz, und kein Toter konnte über die weiße Linie. Sie sang, bis der Wind vom See das Salz verwehte. Da war der Kreis offen und das Lied zu Ende." } ] },
    erbin_hameln: { on: "heir", at: "hameln", title: "Die Strophe des Atems", slides: [
      { img: "erbin_hameln.jpg", title: "Die Strophe des Atems",
        text: "Man sagt, die Kinder von Hameln seien einer Pfeife gefolgt. In Wahrheit folgten sie einem Lied. Ilsabe kannte es von ihrer Großmutter, und ihr Atem reichte weit über das Land. Nun ist es still über der Weser." } ] },
    erbin_teufelsmauer: { on: "heir", at: "teufelsmauer", title: "Die Strophe des Steins", slides: [
      { img: "erbin_teufelsmauer.jpg", title: "Die Strophe des Steins",
        text: "Runhild sang mit beiden Händen am Fels, und der Fels griff nach den Toten. So war einst auch der Deckstein über den Fürsten der Heide gekommen. Als sie fiel, ließ die Mauer los." } ] },
    erbin_hexentanzplatz: { on: "heir", at: "hexentanzplatz", title: "Die Strophe des Feuers", slides: [
      { img: "erbin_hexentanzplatz.jpg", title: "Die Strophe des Feuers",
        text: "Mechthild sang das Feuer aus dem Boden, wie es ihre Mütter getan hatten. Durch die Flammen sah sie ihn stehen, und zum ersten Mal in ihrem Leben vergaß sie ein Wort. Mehr brauchte er nicht." } ] },
    erbin_schierke: { on: "heir", at: "schierke", title: "Die Strophe der Kräuter", slides: [
      { img: "erbin_schierke.jpg", title: "Die Strophe der Kräuter",
        text: "Die alte Oda saß am Tisch und band Kräuter, als er eintrat. Sie hatte ihn erwartet. „Setz dich“, sagte sie, „du musst müde sein.“ Er blieb stehen. Es war das erste freundliche Wort seit dreitausend Jahren." } ] },
    zeugin: { on: "witness", at: "heidekoenigin", title: "Die Zeugin", slides: [
      { img: "heidekoenigin_zeugin.jpg", title: "Die Zeugin",
        text: "„Ich habe dein Grab bewacht“, sagte die Heidekönigin, als sie fiel. „Nicht für dich. Für die, die du leer getrunken hast.“ Dann hob sie den Arm und zeigte nach Süden. „Sechs Erbinnen singen im Land. Die siebte wartet auf dem Brocken.“" } ] },
    // Fragments of his name (after the place falls).
    name_oldendorf: { on: "fragment", at: "oldendorf", title: "Sein Name: Der Deckstein", slides: [
      { img: "name_oldendorf.jpg", title: "Der Deckstein",
        text: "Unter dem Moos des Decksteins sind Kreise, Näpfe und ein Sonnenrad eingeritzt. Der Lich legt die Finger hinein, und sie passen. Er selbst hat das geschlagen, damals. Ein Laut kommt zurück: Ha." } ] },
    name_pestrup: { on: "fragment", at: "pestrup", title: "Sein Name: Der Armring", slides: [
      { img: "name_pestrup.jpg", title: "Der Armring",
        text: "In der Asche liegt ein Armring aus Bronze, mit Schiffen und Spiralen. Wer hier ruht, schwor dem Fürsten einst die Treue und rief dabei seinen Namen. Ein Stück davon ist im Metall geblieben: ram." } ] },
    name_steinhaeuser: { on: "fragment", at: "sieben_steinhaeuser", title: "Sein Name: Das Flüstern", slides: [
      { img: "name_steinhaeuser.jpg", title: "Das Flüstern",
        text: "Die alten Gräber atmen. Er legt das Ohr an den Stein und hört sie flüstern, wie Diener flüstern, wenn der Herr vorbeigeht. Sie haben ihn nie vergessen. Sie durften ihn nur nicht nennen. Brin, sagen sie. Brin." } ] },
    name_ebstorf: { on: "fragment", at: "ebstorf", title: "Sein Name: Die Karte der Nonnen", slides: [
      { img: "name_ebstorf.jpg", title: "Die Karte der Nonnen",
        text: "Auf der großen Karte der Nonnen ist die ganze Welt verzeichnet, mit Greifen und Menschenfressern. Und mitten in der Heide ein Hügel mit einer Krone. Das Wort daneben hat jemand ausgekratzt. Nur zwei Zeichen sind noch zu lesen: ga." } ] },
    name_merseburg: { on: "fragment", at: "merseburg", title: "Sein Name: Der dritte Spruch", slides: [
      { img: "name_merseburg.jpg", title: "Der dritte Spruch",
        text: "Zwei alte Zaubersprüche bewahren die Mönche in ihrem Buch. Auf dem letzten Blatt steht ein dritter, den keiner abzuschreiben wagte. Er löst, was gebunden ist. Der Mönch schließt die Augen, als der Lich die letzte Silbe liest: ri." } ] },
    // --- One scene per place (before the first attack), per artifact (when found) and per commander
    //     (when raised or first recruited). Added 18.11.2026; prompts in design/ui_bilder.md section 0.
    cmd_reiterfuerst: { on: "commander", at: "reiterfuerst", title: "Der Reiterfürst", slides: [
      { img: "kommandeur_reiterfuerst.jpg", title: "Der Reiterfürst",
        text: "Unter dem größten Hügel des Pestruper Gräberfelds lag ein Fürst mit Pferd, Bronzeschwert und goldenem Armring. Dreitausend Jahre ist er mit der Wilden Jagd geritten. Nun hält sein Gerippe vor dem Lich und senkt das Schwert." } ] },
    cmd_huenenkoenig: { on: "commander", at: "huenenkoenig", title: "Der Hünenkönig", slides: [
      { img: "kommandeur_huenenkoenig.jpg", title: "Der Hünenkönig",
        text: "Die Bauern sagen, Riesen hätten die Steine der Sieben Steinhäuser getragen. Sie hatten recht. Unter dem größten Deckstein liegt ein König der Hünen, anderthalbmal so groß wie ein Mann. Der Lich ruft, und der Stein hebt sich." } ] },
    cmd_widukind: { on: "commander", at: "widukind", title: "Widukinds Schatten", slides: [
      { img: "kommandeur_widukind.jpg", title: "Widukinds Schatten",
        text: "Widukind trotzte Karl dem Großen dreißig Jahre lang, bevor er sich taufen ließ. Die Mönche haben das alte Heiligtum an den Externsteinen übermalt, aber nicht vergessen. Aus dem Felsen tritt der Schatten des Sachsenherzogs, und er hat seine Taufe bereut." } ] },
    cmd_ratsherr: { on: "commander", at: "ratsherr", title: "Der Ratsherr von Rungholt", slides: [
      { img: "kommandeur_ratsherr.jpg", title: "Der Ratsherr von Rungholt",
        text: "Die Ratsherren von Rungholt sollen einem Priester das Abendmahl in einen Bierkrug gegossen haben. In derselben Nacht kam die Mandränke. Nun steigt der reichste von ihnen aus dem Schlick, Seetang im Pelzkragen, und verneigt sich vor einem Herrn, der keine Gnade kennt." } ] },
    cmd_nachtvogt: { on: "commander", at: "nachtvogt", title: "Der Nachtvogt", slides: [
      { img: "kommandeur_nachtvogt.jpg", title: "Der Nachtvogt",
        text: "Er richtete nur bei Nacht, damit niemand sein Gesicht sah. Als man ihn selbst unter dem Galgen verscharrte, blieb das Schwert bei ihm. Der Lich hat ihn ausgegraben. Wo der Nachtvogt geht, verlöschen die Laternen." } ] },
    cmd_seuchenvogt: { on: "commander", at: "seuchenvogt", title: "Der Seuchenvogt", slides: [
      { img: "kommandeur_seuchenvogt.jpg", title: "Der Seuchenvogt",
        text: "Im großen Sterben vor zwanzig Jahren hat er die Toten zu Hunderten in die Gruben gefahren, bis er selbst hineinfiel. Er kennt jede Pestgrube im Land. Der Lich gibt ihm, was er am besten kann: Er führt die Masse." } ] },
    cmd_gruftfuerst: { on: "commander", at: "gruftfuerst", title: "Der Gruftfürst", slides: [
      { img: "kommandeur_gruftfuerst.jpg", title: "Der Gruftfürst",
        text: "In der tiefsten Steinkammer unter dem Hügelgrab lag ein Fürst, dessen Namen nicht einmal der Lich kennt. Er trägt einen Panzer, den kein Schmied gemacht hat, und einen Schild aus einem Sargdeckel. Wo er steht, weicht niemand mehr." } ] },
    art_reichsschwert: { on: "artifact", at: "reichsschwert", title: "Das Reichsschwert", slides: [
      { img: "artefakt_reichsschwert.jpg", title: "Das Reichsschwert",
        text: "Kaiser Friedrich schläft weiter, den Kopf auf dem Steintisch. Das Schwert an seiner Seite hat er nicht vermisst. Der Lich hebt die Klinge, die einst Kreuzfahrer anführte, und sie ist kalt wie er selbst." } ] },
    art_glocken_rungholt: { on: "artifact", at: "glocken_rungholt", title: "Die Glocke von Rungholt", slides: [
      { img: "artefakt_glocken_rungholt.jpg", title: "Die Glocke von Rungholt",
        text: "Sie hing im Turm, als die Flut kam, und läutete weiter unter Wasser. Seitdem fängt ihr Klang Seelen wie ein Netz Fische. Die Toten ziehen sie aus dem Schlick, und sie läutet zum ersten Mal wieder in der Luft." } ] },
    art_svantevit_horn: { on: "artifact", at: "svantevit_horn", title: "Das Horn des Svantevit", slides: [
      { img: "artefakt_svantevit_horn.jpg", title: "Das Horn des Svantevit",
        text: "Die Dänen haben Svantevits Tempel auf Arkona vor zweihundert Jahren niedergebrannt. Das Trinkhorn, aus dem der Priester jedes Jahr die Ernte las, fanden sie nicht. Es lag unter der Kreide. Wer aus ihm trinkt, sieht in alle vier Richtungen." } ] },
    art_schlangenkrone: { on: "artifact", at: "schlangenkrone", title: "Die Krone des Schlangenkönigs", slides: [
      { img: "artefakt_schlangenkrone.jpg", title: "Die Krone des Schlangenkönigs",
        text: "Wer die Krone des Schlangenkönigs stiehlt, wird reich, sagen die Wenden, und die Schlangen folgen ihm bis ins Grab. Der Lich ist schon im Grab gewesen. Die goldene Krone ist nicht größer als ein Fingerring." } ] },
    art_lehniner_weissagung: { on: "artifact", at: "lehniner_weissagung", title: "Die Lehniner Weissagung", slides: [
      { img: "artefakt_lehniner_weissagung.jpg", title: "Die Lehniner Weissagung",
        text: "Im Kloster Lehnin schrieb ein Mönch auf, wie jedes Fürstenhaus der Mark enden wird. Die Brüder haben die Schrift eingemauert, damit niemand sie liest. Der Lich liest sie, und er findet seinen eigenen Namen nicht darin." } ] },
    art_merseburger_sprueche: { on: "artifact", at: "merseburger_sprueche", title: "Die Merseburger Zaubersprüche", slides: [
      { img: "artefakt_merseburger_sprueche.jpg", title: "Die Merseburger Zaubersprüche",
        text: "Ein Mönch hat zwei heidnische Sprüche auf ein leeres Blatt eines frommen Buches geschrieben: einen, der Gefangene löst, und einen, der Knochen heilt. Bein zu Bein, Blut zu Blut. Der Lich braucht vor allem den zweiten." } ] },
    art_reliquienkasten: { on: "artifact", at: "reliquienkasten", title: "Der Reliquienkasten", slides: [
      { img: "artefakt_reliquienkasten.jpg", title: "Der Reliquienkasten",
        text: "Die Ottonen sammelten Heilige in Gold und Edelsteinen: einen Zahn hier, einen Finger dort. Im Domschatz von Quedlinburg lagen sie sicher, bis der Lich kam. Heilige Knochen sind auch nur Knochen." } ] },
    art_zwergenhammer: { on: "artifact", at: "zwergenhammer", title: "Der Zwergenhammer", slides: [
      { img: "artefakt_zwergenhammer.jpg", title: "Der Zwergenhammer",
        text: "Die Bergleute am Iberg hören nachts Hämmern im Fels und meiden diese Stollen. Tief unten fand der Lich eine Schmiede, kalt seit tausend Jahren, und auf dem Amboss lag noch der Hammer." } ] },
    art_jagdhorn: { on: "artifact", at: "jagdhorn", title: "Das Horn der Wilden Jagd", slides: [
      { img: "artefakt_jagdhorn.jpg", title: "Das Horn der Wilden Jagd",
        text: "Hackelberg wollte lieber jagen als in den Himmel kommen, und so jagt er bis zum Jüngsten Tag. Sein Horn liegt bei seinem Grab im Wald. Wer hineinbläst, hört die Hunde antworten, und der Weg wird kurz." } ] },
    art_codex_corvey: { on: "artifact", at: "codex_corvey", title: "Der Codex von Corvey", slides: [
      { img: "artefakt_codex_corvey.jpg", title: "Der Codex von Corvey",
        text: "In der Bibliothek von Corvey liegen Bücher aus der Zeit Karls des Großen. Eines davon lehrt, wie man ein Heer führt, das nicht schläft und nicht murrt. Die Mönche hielten es für eine Abschrift aus Rom. Es ist älter." } ] },
    art_huenenknochen: { on: "artifact", at: "huenenknochen", title: "Der Hünenknochen", slides: [
      { img: "artefakt_huenenknochen.jpg", title: "Der Hünenknochen",
        text: "Ein Oberschenkelknochen, so lang wie ein Mann groß ist, lag unter dem Deckstein des größten Steinhauses. Die Untoten mahlen ihn zu Pulver und streuen es in jede Grube. Was daraus aufsteht, ist zäher als zuvor." } ] },
    art_herz_der_heide: { on: "artifact", at: "herz_der_heide", title: "Das Herz der Heide", slides: [
      { img: "artefakt_herz_der_heide.jpg", title: "Das Herz der Heide",
        text: "Die Heidekönigin hielt ihr Herz in einem Stein verborgen, damit es nie aufhört zu schlagen. In der Totenstatt von Oldendorf gab sie es heraus. Der Stein ist warm, und aus ihm wächst Heidekraut, wo der Lich ihn ablegt." } ] },
    ort_undeloh: { on: "battle", at: "undeloh", title: "Undeloh", slides: [
      { img: "ort_undeloh.jpg", title: "Undeloh",
        text: "Undeloh ist ein Heidedorf mit einer Feldsteinkirche und einem Glockenturm aus Holz, der neben ihr steht. Es liegt so nah am Wilseder Berg, dass die Schäfer das Hügelgrab sehen. Sie haben es nie gemocht." } ] },
    ort_egestorf: { on: "battle", at: "egestorf", title: "Egestorf", slides: [
      { img: "ort_egestorf.jpg", title: "Egestorf",
        text: "In Egestorf läutet die Glocke aus einem hölzernen Turm neben der Kirche, und die Bauern kommen von den Feldern. Diesmal läutet sie zu spät." } ] },
    ort_schneverdingen: { on: "battle", at: "schneverdingen", title: "Schneverdingen", slides: [
      { img: "ort_schneverdingen.jpg", title: "Schneverdingen",
        text: "Um Schneverdingen blüht die Heide im Spätsommer lila bis an den Horizont. Die Imker stellen ihre Körbe hinaus. Die Bienen meiden das Feld, über das der Lich gegangen ist." } ] },
    ort_bispingen: { on: "battle", at: "bispingen", title: "Bispingen", slides: [
      { img: "ort_bispingen.jpg", title: "Bispingen",
        text: "Die alte Kirche von Bispingen ist aus Feldsteinen gebaut, die die Bauern aus den Äckern gelesen haben. Unter dem Boden der Heide liegen ältere Steine. Der Lich kennt sie alle." } ] },
    ort_hanstedt: { on: "battle", at: "hanstedt", title: "Hanstedt", slides: [
      { img: "ort_hanstedt.jpg", title: "Hanstedt",
        text: "Hanstedt liegt am Nordrand der Heide, wo die Wälder beginnen. Die Holzfäller kennen jeden Weg durch den Wald. Die Toten brauchen keine Wege." } ] },
    ort_salzhausen: { on: "battle", at: "salzhausen", title: "Salzhausen", slides: [
      { img: "ort_salzhausen.jpg", title: "Salzhausen",
        text: "Salzhausen ist ein stiller Ort an der Luhe, mit einer Kirche und ein paar Höfen. Die Leute hier haben noch nie einen Krieg gesehen. Das ändert sich heute." } ] },
    ort_tostedt: { on: "battle", at: "tostedt", title: "Tostedt", slides: [
      { img: "ort_tostedt.jpg", title: "Tostedt",
        text: "Tostedt gehört dem Erzbischof von Bremen und liegt an der alten Straße nach Hamburg. Hier rasten Pilger und Händler. Die Wirtin hat die Toten nicht kommen sehen." } ] },
    ort_amelinghausen: { on: "battle", at: "amelinghausen", title: "Amelinghausen", slides: [
      { img: "ort_amelinghausen.jpg", title: "Amelinghausen",
        text: "Amelinghausen liegt an der Lopau, zwischen Heide und Hünengräbern. Die Bauern pflügen um die Grabhügel herum, weil man sie nicht stört. Der Lich stört sie." } ] },
    ort_soltau: { on: "battle", at: "soltau", title: "Soltau", slides: [
      { img: "ort_soltau.jpg", title: "Soltau",
        text: "Soltau liegt an der Böhme, ein Flecken mit Mühle und Kirche mitten in der Heide. Die Schäfer treiben abends ihre Heidschnucken heim. Heute treiben die Toten mit." } ] },
    ort_munster: { on: "battle", at: "munster", title: "Munster", slides: [
      { img: "ort_munster.jpg", title: "Munster",
        text: "Munster an der Örtze ist ein kleines Kirchdorf in der weiten Heide. Hier gibt es nichts als Schafe, Sand und Wind. Für den Lich ist das genug." } ] },
    ort_oldendorf: { on: "battle", at: "oldendorf", title: "Die Oldendorfer Totenstatt", slides: [
      { img: "ort_oldendorf.jpg", title: "Die Oldendorfer Totenstatt",
        text: "Im Luhetal bei Oldendorf liegen Hünenbetten, lang wie Schiffe aus Stein. Hier hält die Heidekönigin Hof, unsichtbar für die Lebenden. Für den Lich ist sie sichtbar." } ] },
    ort_visselhoevede: { on: "battle", at: "visselhoevede", title: "Visselhövede", slides: [
      { img: "ort_visselhoevede.jpg", title: "Visselhövede",
        text: "Visselhövede ist ein Kirchdorf zwischen Wiesen und Mooren, auf halbem Weg nach Verden. Die Bauern schneiden Torf und stapeln ihn zum Trocknen. Im Torf finden sie manchmal Hände." } ] },
    ort_sieben_steinhaeuser: { on: "battle", at: "sieben_steinhaeuser", title: "Die Sieben Steinhäuser", slides: [
      { img: "ort_sieben_steinhaeuser.jpg", title: "Die Sieben Steinhäuser",
        text: "Im Wald liegen fünf große Steingräber, und die Druiden sagen, es seien einmal sieben gewesen. Die zwei anderen sind versunken. Was darunter liegt, ist größer als ein Mensch." } ] },
    ort_ebstorf: { on: "battle", at: "ebstorf", title: "Kloster Ebstorf", slides: [
      { img: "ort_ebstorf.jpg", title: "Kloster Ebstorf",
        text: "In Ebstorf hängt eine Weltkarte, so groß wie eine Scheunenwand, mit Christus als Leib der Welt. Die Nonnen haben jedes Land darauf gemalt, das sie kennen. Die Heide um ihr Kloster ist darauf nur ein kleiner Fleck." } ] },
    ort_bergen: { on: "battle", at: "bergen", title: "Bergen", slides: [
      { img: "ort_bergen.jpg", title: "Bergen",
        text: "Bergen ist ein Dorf am Rand der Heide, mit Kirche, Mühle und Weiden. Man kennt sich hier, jeden Namen auf dem Friedhof. Bald stehen die Namen wieder auf." } ] },
    ort_fallingbostel: { on: "battle", at: "fallingbostel", title: "Fallingbostel", slides: [
      { img: "ort_fallingbostel.jpg", title: "Fallingbostel",
        text: "Bei Fallingbostel fällt die Böhme über Steine, daher der Name, sagen die Leute. Ein paar Höfe, eine Mühle, eine Kirche. Der Lich nimmt alles, auch das Kleine." } ] },
    ort_bienenbuettel: { on: "battle", at: "bienenbuettel", title: "Bienenbüttel", slides: [
      { img: "ort_bienenbuettel.jpg", title: "Bienenbüttel",
        text: "Bienenbüttel liegt an der Ilmenau, auf dem Weg, den das Lüneburger Salz nach Süden nimmt. Die Fuhrleute halten hier an. Heute fährt niemand mehr weiter." } ] },
    ort_hermannsburg: { on: "battle", at: "hermannsburg", title: "Hermannsburg", slides: [
      { img: "ort_hermannsburg.jpg", title: "Hermannsburg",
        text: "Hermannsburg liegt an der Örtze, wo sie schnell und klar durch die Heide fließt. Die Bauern sagen, ein Graf habe hier gegen die Heiden gekämpft. Die Heiden sind zurück." } ] },
    ort_buxtehude: { on: "battle", at: "buxtehude", title: "Buxtehude", slides: [
      { img: "ort_buxtehude.jpg", title: "Buxtehude",
        text: "Buxtehude ist eine kleine Stadt an der Este, mit einem Hafen, aus dem Ewer bis nach Hamburg fahren. Die Bürger haben eine Mauer gebaut. Die Toten kommen mit der Flut." } ] },
    ort_medingen: { on: "battle", at: "medingen", title: "Kloster Medingen", slides: [
      { img: "ort_medingen.jpg", title: "Kloster Medingen",
        text: "Die Nonnen von Medingen singen ihre Stundengebete, als wäre die Welt draußen still. Hinter der Klostermauer stehen die Toten und warten, bis das Lied verstummt." } ] },
    ort_bergedorf: { on: "battle", at: "bergedorf", title: "Bergedorf", slides: [
      { img: "ort_bergedorf.jpg", title: "Bergedorf",
        text: "Bergedorf ist eine Burg der Herzöge von Sachsen-Lauenburg in der Marsch vor Hamburg. Die Hamburger hätten sie gern. Der Lich ist schneller." } ] },
    ort_walsrode: { on: "battle", at: "walsrode", title: "Kloster Walsrode", slides: [
      { img: "ort_walsrode.jpg", title: "Kloster Walsrode",
        text: "Das Kloster Walsrode ist älter als die meisten Städte im Land, ein Damenstift der Welfen an der Böhme. Seine Glocke ist die einzige, die hier weit und breit läutet. Der Lich will, dass sie schweigt." } ] },
    ort_lauenburg: { on: "battle", at: "lauenburg", title: "Lauenburg", slides: [
      { img: "ort_lauenburg.jpg", title: "Lauenburg",
        text: "Die Askanier von Sachsen-Lauenburg haben ihre Burg hoch über die Elbe gebaut, wo die Schiffe unten anlegen. Die Schiffer wohnen unten am Ufer. Die Toten kommen von unten." } ] },
    ort_uelzen: { on: "battle", at: "uelzen", title: "Uelzen", slides: [
      { img: "ort_uelzen.jpg", title: "Uelzen",
        text: "Uelzen ist eine kleine Hansestadt am Rand der Heide, mit Wall, Graben und der Marienkirche. Die Kaufleute zählen Salz und Getreide. Sie werden lernen, Tote zu zählen." } ] },
    ort_suderburg: { on: "battle", at: "suderburg", title: "Suderburg", slides: [
      { img: "ort_suderburg.jpg", title: "Suderburg",
        text: "Bei Suderburg entspringt die Hardau, und an ihrem Ufer steht eine kleine Kirche aus Feldsteinen. Hier endet die Heide und beginnen die Wälder. Der Lich kennt beides." } ] },
    ort_unterluess: { on: "battle", at: "unterluess", title: "Unterlüß", slides: [
      { img: "ort_unterluess.jpg", title: "Unterlüß",
        text: "Unterlüß liegt mitten im Lüß, einem Wald so groß, dass sich Jäger darin verirren. Ein paar Köhler und Waldbauern leben hier. Die Toten kommen zwischen den Bäumen heraus, als wären sie aus dem Holz gewachsen." } ] },
    ort_zeven: { on: "battle", at: "zeven", title: "Zeven", slides: [
      { img: "ort_zeven.jpg", title: "Zeven",
        text: "In Zeven beten die Nonnen eines Benediktinerinnenklosters zwischen Moor und Geest. Der Erzbischof schickt ihnen Pächter und Ritter. Keiner von ihnen kommt rechtzeitig." } ] },
    ort_verden: { on: "battle", at: "verden", title: "Verden", slides: [
      { img: "ort_verden.jpg", title: "Verden",
        text: "In Verden ließ Karl der Große viertausend Sachsen an einem Tag hinrichten, so erzählen es die Mönche. Unter den Wiesen an der Aller liegen sie noch. Der Dom darüber hat sie nicht vergessen lassen." } ] },
    ort_boizenburg: { on: "battle", at: "boizenburg", title: "Boizenburg", slides: [
      { img: "ort_boizenburg.jpg", title: "Boizenburg",
        text: "Boizenburg liegt an der Elbe, wo die Boize mündet, und erhebt Zoll von jedem Schiff. Die Schiffe kommen jetzt ohne Steuermann." } ] },
    ort_bleckede: { on: "battle", at: "bleckede", title: "Bleckede", slides: [
      { img: "ort_bleckede.jpg", title: "Bleckede",
        text: "Bleckede hat eine Burg an der Elbe, von der die Welfen den Fluss bewachen. Wer über die Elbe will, zahlt hier Zoll. Die Toten zahlen nicht." } ] },
    ort_stade: { on: "battle", at: "stade", title: "Stade", slides: [
      { img: "ort_stade.jpg", title: "Stade",
        text: "Stade ist eine alte Hansestadt an der Schwinge, kurz vor der Elbe. Hier erhebt der Erzbischof von Bremen den Elbzoll. Die Schiffe zahlen. Die Toten nicht." } ] },
    ort_schwarmstedt: { on: "battle", at: "schwarmstedt", title: "Schwarmstedt", slides: [
      { img: "ort_schwarmstedt.jpg", title: "Schwarmstedt",
        text: "Bei Schwarmstedt fließen Leine und Aller zusammen, und im Frühjahr steht das Land unter Wasser. Die Kirche steht auf einem Sandhügel, damit sie trocken bleibt. Die Toten kommen durch das Wasser." } ] },
    ort_celle: { on: "battle", at: "celle", title: "Celle", slides: [
      { img: "ort_celle.jpg", title: "Celle",
        text: "Seit die Welfen sich um das Lüneburger Erbe streiten, ist Celle ihre feste Burg an der Aller. Der Herzog hat Söldner geholt und die Wälle erhöht. Gegen die Lebenden." } ] },
    ort_achim: { on: "battle", at: "achim", title: "Achim", slides: [
      { img: "ort_achim.jpg", title: "Achim",
        text: "Achim liegt auf dem Hang über der Weser, wo das Land trocken ist. Unten in den Marschen arbeiten die Bauern hinter Deichen. Der Lich weiß, wie man einen Deich bricht." } ] },
    ort_hoya: { on: "battle", at: "hoya", title: "Hoya", slides: [
      { img: "ort_hoya.jpg", title: "Hoya",
        text: "Hoya ist die Burg der Grafen an der Weser, mit einer Fähre und einem Markt. Die Grafen sind mächtig im Land zwischen Weser und Moor. Ihre Macht reicht nicht unter die Erde." } ] },
    ort_teufelsmoor: { on: "battle", at: "teufelsmoor", title: "Das Teufelsmoor", slides: [
      { img: "ort_teufelsmoor.jpg", title: "Das Teufelsmoor",
        text: "Im Teufelsmoor gibt der Boden unter jedem Schritt nach, und die Irrlichter führen Wanderer in die schwarzen Löcher. Die Heidegeister halten hier ihre Toten fest. Der Lich will sie haben." } ] },
    ort_wittingen: { on: "battle", at: "wittingen", title: "Wittingen", slides: [
      { img: "ort_wittingen.jpg", title: "Wittingen",
        text: "Wittingen liegt im Grenzland zwischen Heide und Altmark und hat eine Mauer, weil hier oft Krieg ist. Die Bürger kennen Raubritter. Einen Lich kennen sie nicht." } ] },
    ort_moelln: { on: "battle", at: "moelln", title: "Mölln", slides: [
      { img: "ort_moelln.jpg", title: "Mölln",
        text: "In Mölln liegt Till Eulenspiegel begraben, der Narr, der die Leute an der Nase herumführte. Er starb vor zwanzig Jahren. Er lacht noch immer." } ] },
    ort_burgdorf: { on: "battle", at: "burgdorf", title: "Burgdorf", slides: [
      { img: "ort_burgdorf.jpg", title: "Burgdorf",
        text: "Burgdorf ist ein Städtchen mit einer kleinen Burg der Welfen, an der Straße von Celle nach Hannover. Die Boten reiten hier durch. Heute reitet keiner mehr hinaus." } ] },
    ort_syke: { on: "battle", at: "syke", title: "Syke", slides: [
      { img: "ort_syke.jpg", title: "Syke",
        text: "Syke gehört den Grafen von Hoya, die hier eine Burg im Wald halten. Ihre Jäger kennen jeden Hirsch. Die Hirsche fliehen, bevor die Jäger etwas merken." } ] },
    ort_hitzacker: { on: "battle", at: "hitzacker", title: "Hitzacker", slides: [
      { img: "ort_hitzacker.jpg", title: "Hitzacker",
        text: "Hitzacker liegt auf einer Insel, wo die Jeetzel in die Elbe fließt. Auf dem Weinberg darüber wachsen Reben, so weit im Norden. Diese Lese bringen die Toten ein." } ] },
    ort_nienburg: { on: "battle", at: "nienburg", title: "Nienburg", slides: [
      { img: "ort_nienburg.jpg", title: "Nienburg",
        text: "Nienburg ist eine Burg der Grafen von Hoya an der Weser, wo die Schiffe anlegen. Die Grafen sind stolz und streitbar. Der Lich wird ihnen zeigen, wie man verliert." } ] },
    ort_bremen: { on: "battle", at: "bremen", title: "Bremen", slides: [
      { img: "ort_bremen.jpg", title: "Bremen",
        text: "Bremen hält seinen Roland aus Holz noch für einen Wächter, und der Erzbischof sitzt im Dom. Die Kaufleute fahren bis nach Bergen und Brügge. Über die Weser kommt jetzt anderes Volk." } ] },
    ort_oldesloe: { on: "battle", at: "oldesloe", title: "Oldesloe", slides: [
      { img: "ort_oldesloe.jpg", title: "Oldesloe",
        text: "In Oldesloe siedet man Salz aus der Trave, wie in Lüneburg, nur weniger. Die Siedeknechte stehen den ganzen Tag im Dampf. Der Lich nennt das Salz sein Eigen." } ] },
    ort_dannenberg: { on: "battle", at: "dannenberg", title: "Dannenberg", slides: [
      { img: "ort_dannenberg.jpg", title: "Dannenberg",
        text: "Dannenberg hat eine Burg mit einem runden Turm an der Jeetzel, in der Grafen saßen, bevor die Welfen kamen. Der Turm hat schon Gefangene gesehen. Er wird mehr sehen." } ] },
    ort_ratzeburg: { on: "battle", at: "ratzeburg", title: "Ratzeburg", slides: [
      { img: "ort_ratzeburg.jpg", title: "Ratzeburg",
        text: "Der Dom von Ratzeburg steht auf einer Insel im See, und nur Dämme führen hinüber. Heinrich der Löwe hat ihn bauen lassen. Die Mönche glauben, das Wasser schütze sie." } ] },
    ort_neustadt: { on: "battle", at: "neustadt", title: "Neustadt am Rübenberge", slides: [
      { img: "ort_neustadt.jpg", title: "Neustadt am Rübenberge",
        text: "Neustadt hat eine Burg an der Leine, die die Grafen von Wölpe gebaut haben. Die Welfen halten sie jetzt. Wer sie hält, ist dem Lich gleich." } ] },
    ort_hannover: { on: "battle", at: "hannover", title: "Hannover", slides: [
      { img: "ort_hannover.jpg", title: "Hannover",
        text: "Hannover ist eine Stadt der Kaufleute an der Leine, die den Welfen trotzt und eigene Mauern baut. Die Marktkirche wächst noch, Stein um Stein. Das Gerüst steht leer, als die Toten kommen." } ] },
    ort_salzwedel: { on: "battle", at: "salzwedel", title: "Salzwedel", slides: [
      { img: "ort_salzwedel.jpg", title: "Salzwedel",
        text: "Salzwedel ist Hansestadt an der Jeetzel, reich durch Salz und Tuch. Die Kaufleute haben einen eigenen Rat. Der Lich wird ihm einen Vorschlag machen." } ] },
    ort_hagenow: { on: "battle", at: "hagenow", title: "Hagenow", slides: [
      { img: "ort_hagenow.jpg", title: "Hagenow",
        text: "Hagenow ist ein Städtchen in der Heide Mecklenburgs, arm und stolz. Es hat nichts, was ein Heer will, außer seinen Leuten." } ] },
    ort_segeberg: { on: "battle", at: "segeberg", title: "Segeberg", slides: [
      { img: "ort_segeberg.jpg", title: "Segeberg",
        text: "Auf dem Kalkberg über Segeberg sitzen die Schauenburger Grafen in ihrer Burg. Unter dem weißen Fels liegen Höhlen, in denen das Wasser tropft. Der Lich kommt von unten." } ] },
    ort_gifhorn: { on: "battle", at: "gifhorn", title: "Gifhorn", slides: [
      { img: "ort_gifhorn.jpg", title: "Gifhorn",
        text: "Gifhorn liegt, wo Aller und Ise zusammenfließen, und die Salzstraße von Lüneburg nach Braunschweig führt hindurch. Die Welfen haben hier eine Burg. Das Salz fließt jetzt in eine andere Richtung." } ] },
    ort_delmenhorst: { on: "battle", at: "delmenhorst", title: "Delmenhorst", slides: [
      { img: "ort_delmenhorst.jpg", title: "Delmenhorst",
        text: "Delmenhorst ist eine Burg der Oldenburger Grafen an der Delme, im Sumpf gebaut. Die Brücken sind schmal, und die Wachen sind wenige. Wenige Wachen sind nicht genug." } ] },
    ort_itzehoe: { on: "battle", at: "itzehoe", title: "Itzehoe", slides: [
      { img: "ort_itzehoe.jpg", title: "Itzehoe",
        text: "Itzehoe liegt an der Stör, mit einem Kloster für adlige Damen und einer Burg. Die Marschbauern bringen Korn und Vieh. Heute bringen sie nichts mehr." } ] },
    ort_neumuenster: { on: "battle", at: "neumuenster", title: "Neumünster", slides: [
      { img: "ort_neumuenster.jpg", title: "Neumünster",
        text: "Neumünster war ein Kloster, bevor die Mönche nach Bordesholm gezogen sind. Ihre Toten haben sie hiergelassen. Die Toten sind wach." } ] },
    ort_gadebusch: { on: "battle", at: "gadebusch", title: "Gadebusch", slides: [
      { img: "ort_gadebusch.jpg", title: "Gadebusch",
        text: "Gadebusch hat eine Kirche aus Backstein und eine Burg der Mecklenburger. Die Bauern ringsum zahlen ihren Zins. Diesmal zahlen sie mit anderem." } ] },
    ort_peine: { on: "battle", at: "peine", title: "Peine", slides: [
      { img: "ort_peine.jpg", title: "Peine",
        text: "Peine hat eine Burg, um die der Bischof von Hildesheim und die Welfen seit Jahren streiten. Die Burgmannen sind kampferfahren. Gegen Tote haben sie nie geübt." } ] },
    ort_luebeck: { on: "battle", at: "luebeck", title: "Lübeck", slides: [
      { img: "ort_luebeck.jpg", title: "Lübeck",
        text: "Lübeck ist die Königin der Hanse. Sieben Türme stehen über der Stadt auf ihrem Hügel zwischen Trave und Wakenitz, und im Rathaus beschließen die Kaufleute, wer Krieg führt. Vor einem Jahr haben sie Dänemark besiegt. Mit dem Lich verhandeln sie nicht." } ] },
    ort_kloetze: { on: "battle", at: "kloetze", title: "Klötze", slides: [
      { img: "ort_kloetze.jpg", title: "Klötze",
        text: "Klötze ist eine Burg im Wald der Altmark, abgelegen und vergessen. Die Burgmannen langweilen sich. Nicht mehr lange." } ] },
    ort_otterndorf: { on: "battle", at: "otterndorf", title: "Otterndorf", slides: [
      { img: "ort_otterndorf.jpg", title: "Otterndorf",
        text: "Otterndorf liegt im Land Hadeln, wo die Elbe ins Meer übergeht. Die Marschbauern leben hinter Deichen, die sie selbst gebaut haben. Der Lich kennt einen Weg durch jeden Deich." } ] },
    ort_schwerin: { on: "battle", at: "schwerin", title: "Schwerin", slides: [
      { img: "ort_schwerin.jpg", title: "Schwerin",
        text: "Die Herzöge von Mecklenburg sitzen in ihrer Burg auf der Insel im Schweriner See. Ihr Sohn ist König von Schweden. Ihr Reich wird kleiner, als sie denken." } ] },
    ort_fallersleben: { on: "battle", at: "fallersleben", title: "Fallersleben", slides: [
      { img: "ort_fallersleben.jpg", title: "Fallersleben",
        text: "Fallersleben ist ein Marktflecken an der Aller, mit einer Burg und Bauern, die nichts als ihre Ruhe wollen. Die Ruhe ist vorbei." } ] },
    ort_pestrup: { on: "battle", at: "pestrup", title: "Das Pestruper Gräberfeld", slides: [
      { img: "ort_pestrup.jpg", title: "Das Pestruper Gräberfeld",
        text: "Fünfhundert Grabhügel liegen in der Heide bei Pestrup, alle älter als jede Kirche. Die Heidegeister bewachen sie. Hier liegen mehr Knochen als in jeder Stadt." } ] },
    ort_hildesheim: { on: "battle", at: "hildesheim", title: "Hildesheim", slides: [
      { img: "ort_hildesheim.jpg", title: "Hildesheim",
        text: "Am Dom von Hildesheim wächst ein Rosenstock, den Ludwig der Fromme gepflanzt haben soll. Solange er blüht, heißt es, wird die Stadt nicht untergehen. Der Lich legt seine Hand auf die Wurzel." } ] },
    ort_wildeshausen: { on: "battle", at: "wildeshausen", title: "Wildeshausen", slides: [
      { img: "ort_wildeshausen.jpg", title: "Wildeshausen",
        text: "Wildeshausen hat die Alexanderkirche, in der die Gebeine des heiligen Alexander liegen. Rings um die Stadt liegen ältere Gebeine in Steingräbern. Sie sind wacher." } ] },
    ort_arendsee: { on: "battle", at: "arendsee", title: "Arendsee", slides: [
      { img: "ort_arendsee.jpg", title: "Arendsee",
        text: "Im Arendsee versank eine Burg samt ihrer Besatzung, sagen die Leute. Manchmal steigen Blasen auf, als atme jemand. Der Lich weiß, wer da atmet." } ] },
    ort_stadthagen: { on: "battle", at: "stadthagen", title: "Stadthagen", slides: [
      { img: "ort_stadthagen.jpg", title: "Stadthagen",
        text: "Stadthagen ist eine Stadt der Schauenburger Grafen, umgeben von Wäldern und Hagen. Hier jagen die Grafen das Wild. Heute jagt der Lich." } ] },
    ort_braunschweig: { on: "battle", at: "braunschweig", title: "Braunschweig", slides: [
      { img: "ort_braunschweig.jpg", title: "Braunschweig",
        text: "Auf dem Burgplatz von Braunschweig steht seit zweihundert Jahren der Löwe, den Heinrich der Löwe gießen ließ. Er hat noch nie gebrüllt. Heute Nacht stehen die Toten vor ihm, und die Stadt hält den Atem an." } ] },
    ort_diepholz: { on: "battle", at: "diepholz", title: "Diepholz", slides: [
      { img: "ort_diepholz.jpg", title: "Diepholz",
        text: "Diepholz ist eine Burg der Edelherren mitten im Moor. Der einzige Weg führt über Bohlenwege. Wer sie nicht kennt, versinkt." } ] },
    ort_gardelegen: { on: "battle", at: "gardelegen", title: "Gardelegen", slides: [
      { img: "ort_gardelegen.jpg", title: "Gardelegen",
        text: "Gardelegen in der Altmark braut Bier und baut seine Mauern aus Backstein. Die Brauer haben große Kessel. Die Toten haben großen Durst nach anderem." } ] },
    ort_vechta: { on: "battle", at: "vechta", title: "Vechta", slides: [
      { img: "ort_vechta.jpg", title: "Vechta",
        text: "Vechta ist eine kleine Burg des Bischofs von Münster im Moorland. Die Leute leben vom Torf und von der Viehzucht. Der Torf brennt, die Toten nicht." } ] },
    ort_ploen: { on: "battle", at: "ploen", title: "Plön", slides: [
      { img: "ort_ploen.jpg", title: "Plön",
        text: "Plön liegt zwischen Seen, eine Burg auf einer Halbinsel. Die Fischer holen Barsch und Aal aus dem Wasser. Heute fangen sie Hände." } ] },
    ort_oldenburg: { on: "battle", at: "oldenburg", title: "Oldenburg", slides: [
      { img: "ort_oldenburg.jpg", title: "Oldenburg",
        text: "Die Grafen von Oldenburg sitzen in ihrer Burg an der Hunte, zwischen Moor und Geest. Sie haben viele Feinde und vertrauen niemandem. Das ist klug." } ] },
    ort_alfeld: { on: "battle", at: "alfeld", title: "Alfeld", slides: [
      { img: "ort_alfeld.jpg", title: "Alfeld",
        text: "Alfeld liegt an der Leine zwischen bewaldeten Hügeln und gehört dem Bischof von Hildesheim. Die Bauern sind fromm, die Wälder dunkel." } ] },
    ort_duemmer: { on: "battle", at: "duemmer", title: "Das Dümmer-Moor", slides: [
      { img: "ort_duemmer.jpg", title: "Das Dümmer-Moor",
        text: "Am Dümmer liegt ein weites Moor, und der Torf gibt seine Toten nicht her. Es sei denn, man fragt richtig. Der Lich fragt." } ] },
    ort_wolfenbuettel: { on: "battle", at: "wolfenbuettel", title: "Wolfenbüttel", slides: [
      { img: "ort_wolfenbuettel.jpg", title: "Wolfenbüttel",
        text: "Wolfenbüttel ist eine Wasserburg der Welfen in der Okeraue, umgeben von Sumpf und Gräben. Hier kommt niemand trocken an. Die Toten brauchen das nicht." } ] },
    ort_kiel: { on: "battle", at: "kiel", title: "Kiel", slides: [
      { img: "ort_kiel.jpg", title: "Kiel",
        text: "Kiel ist eine junge Stadt an einer tiefen Förde, mit einer Burg der Holsteiner Grafen. Zum Umschlag kommen Kaufleute aus allen Ostseestädten. Mit ihnen kommt diesmal Nebel und etwas darin." } ] },
    ort_koenigslutter: { on: "battle", at: "koenigslutter", title: "Königslutter", slides: [
      { img: "ort_koenigslutter.jpg", title: "Königslutter",
        text: "Im Kaiserdom von Königslutter liegt Kaiser Lothar begraben, der vor zweihundert Jahren über das Reich herrschte. Die Steinmetze haben Jäger und Hasen in den Fries gehauen. Heute ist der Kaiser der Gejagte." } ] },
    ort_minden: { on: "battle", at: "minden", title: "Minden", slides: [
      { img: "ort_minden.jpg", title: "Minden",
        text: "Minden steht an der Weser, wo der Fluss durch die Porta zwischen zwei Bergen ins Flachland bricht. Der Bischof hält die Brücke. Wer sie hält, hält das Land." } ] },
    ort_rendsburg: { on: "battle", at: "rendsburg", title: "Rendsburg", slides: [
      { img: "ort_rendsburg.jpg", title: "Rendsburg",
        text: "Rendsburg ist eine Burg auf einer Insel in der Eider, an der Grenze zwischen Holstein und Schleswig. Wer hier durchwill, braucht die Erlaubnis der Grafen. Der Lich fragt nicht." } ] },
    ort_hameln: { on: "battle", at: "hameln", title: "Hameln", slides: [
      { img: "ort_hameln.jpg", title: "Hameln",
        text: "Vor bald hundert Jahren nahm ein Pfeifer in bunten Kleidern hundertdreißig Kinder aus Hameln mit, und keines kam zurück. Die Bürger sagen, er habe sie in den Berg geführt. Der Lich hört eine Flöte im Wind." } ] },
    ort_wismar: { on: "battle", at: "wismar", title: "Wismar", slides: [
      { img: "ort_wismar.jpg", title: "Wismar",
        text: "Wismar ist eine Hansestadt mit großen Kirchen und einem Hafen voller Koggen. Die Brauer und Kaufleute haben Dänemark mit besiegt. Jetzt kommt ein Feind über die Ostsee." } ] },
    ort_rinteln: { on: "battle", at: "rinteln", title: "Rinteln", slides: [
      { img: "ort_rinteln.jpg", title: "Rinteln",
        text: "Rinteln ist eine junge Stadt an der Weser mit Wällen und einer Brücke. Die Schauenburger haben sie gegründet, um den Fluss zu bewachen. Der Fluss bringt jetzt Gäste." } ] },
    ort_osterburg: { on: "battle", at: "osterburg", title: "Osterburg", slides: [
      { img: "ort_osterburg.jpg", title: "Osterburg",
        text: "Osterburg ist eine kleine Stadt an der Biese in der Altmark. Die Bauern bringen Korn in die Mühle. Sie kommen nicht wieder heim." } ] },
    ort_helmstedt: { on: "battle", at: "helmstedt", title: "Helmstedt", slides: [
      { img: "ort_helmstedt.jpg", title: "Helmstedt",
        text: "Helmstedt hat das Kloster Sankt Ludgeri, gegründet von den Mönchen aus Werden. Die Mönche sagen, der heilige Ludger schütze die Stadt. Er ist seit fünfhundert Jahren tot." } ] },
    ort_parchim: { on: "battle", at: "parchim", title: "Parchim", slides: [
      { img: "ort_parchim.jpg", title: "Parchim",
        text: "Parchim liegt an der Elde, eine Stadt mit zwei Kirchen und Bürgern, die sich gern streiten. Heute sind sie sich einig." } ] },
    ort_cloppenburg: { on: "battle", at: "cloppenburg", title: "Cloppenburg", slides: [
      { img: "ort_cloppenburg.jpg", title: "Cloppenburg",
        text: "Cloppenburg ist eine Burg im Oldenburger Münsterland, an der Soeste. Die Burgmannen sind wenige, der Weg ist weit. Hilfe kommt nicht rechtzeitig." } ] },
    ort_gandersheim: { on: "battle", at: "gandersheim", title: "Stift Gandersheim", slides: [
      { img: "ort_gandersheim.jpg", title: "Stift Gandersheim",
        text: "In Gandersheim schrieb vor vierhundert Jahren die Nonne Roswitha Theaterstücke über Märtyrer. Die Stiftsdamen lesen sie noch. Dieses Stück endet ohne Erlösung." } ] },
    ort_perleberg: { on: "battle", at: "perleberg", title: "Perleberg", slides: [
      { img: "ort_perleberg.jpg", title: "Perleberg",
        text: "Perleberg in der Prignitz hat einen Roland aus Stein auf dem Markt. Er steht dort für das Recht der Stadt. Der Lich bringt ein anderes Recht." } ] },
    ort_einbeck: { on: "battle", at: "einbeck", title: "Einbeck", slides: [
      { img: "ort_einbeck.jpg", title: "Einbeck",
        text: "Sein Bier trinkt man bis nach Lübeck, und die Brauer von Einbeck sind reich. In den Kellern lagern tausend Fässer. Die Toten trinken nicht. Aber sie zerschlagen gern." } ] },
    ort_stendal: { on: "battle", at: "stendal", title: "Stendal", slides: [
      { img: "ort_stendal.jpg", title: "Stendal",
        text: "Stendal ist die größte Stadt der Altmark, eine Hansestadt mit Toren aus Backstein, so hoch wie Kirchtürme. Die Kaufleute handeln mit Tuch bis nach Flandern. Der Lich handelt nicht." } ] },
    ort_seesen: { on: "battle", at: "seesen", title: "Seesen", slides: [
      { img: "ort_seesen.jpg", title: "Seesen",
        text: "Seesen liegt am Westrand des Harzes, mit einer kleinen Burg und einem Markt. Händler aus Goslar ziehen hier durch. Sie ziehen jetzt schneller." } ] },
    ort_haldensleben: { on: "battle", at: "haldensleben", title: "Haldensleben", slides: [
      { img: "ort_haldensleben.jpg", title: "Haldensleben",
        text: "Haldensleben ist eine Stadt an der Ohre, die der Erzbischof von Magdeburg zerstört und wieder aufgebaut hat. Die Bürger haben Mauern und Mut. Mut hilft nicht gegen Tote." } ] },
    ort_jever: { on: "battle", at: "jever", title: "Jever", slides: [
      { img: "ort_jever.jpg", title: "Jever",
        text: "Jever ist eine Häuptlingsburg in Friesland, nah am Meer. Die Friesen kämpfen gegen das Wasser und gegen jeden, der ihnen etwas befehlen will." } ] },
    ort_goslar: { on: "battle", at: "goslar", title: "Goslar", slides: [
      { img: "ort_goslar.jpg", title: "Goslar",
        text: "In Goslar stand die Pfalz der Kaiser, und im Rammelsberg darüber liegt Silber, das schon die Ottonen schürften. Die Bergleute fahren in Stollen ein, die älter sind als die Stadtmauer. Tief drinnen hören sie Schritte." } ] },
    ort_tangermuende: { on: "battle", at: "tangermuende", title: "Tangermünde", slides: [
      { img: "ort_tangermuende.jpg", title: "Tangermünde",
        text: "Tangermünde hat eine Burg auf dem hohen Ufer, wo der Tanger in die Elbe fließt. Der Kaiser soll sie für sich wollen. Der Lich will sie vorher." } ] },
    ort_hackelberg: { on: "battle", at: "hackelberg", title: "Hackelbergs Grab", slides: [
      { img: "ort_hackelberg.jpg", title: "Hackelbergs Grab",
        text: "Hackelberg, der Oberjägermeister, wollte lieber bis zum Jüngsten Tag jagen als in den Himmel kommen. Gott gab ihm seinen Wunsch. Seine Jagd zieht in Sturmnächten über den Harz." } ] },
    ort_schleswig: { on: "battle", at: "schleswig", title: "Schleswig", slides: [
      { img: "ort_schleswig.jpg", title: "Schleswig",
        text: "Der Dom von Schleswig steht an der Schlei, wo vor Zeiten Haithabu lag, die Stadt der Wikinger. Ihre Toten liegen noch im Wall. Der Bischof weiß es nicht." } ] },
    ort_northeim: { on: "battle", at: "northeim", title: "Northeim", slides: [
      { img: "ort_northeim.jpg", title: "Northeim",
        text: "Northeim liegt an der Rhume und hat ein Kloster, das älter ist als die Stadt. Die Mönche hüten die Gräber der Grafen von Northeim. Die Grafen sind lange tot. Nicht lange genug." } ] },
    ort_herford: { on: "battle", at: "herford", title: "Herford", slides: [
      { img: "ort_herford.jpg", title: "Herford",
        text: "Herford ist ein Damenstift, so alt wie Corvey, und die Äbtissin ist Reichsfürstin. Ihre Damen sind Grafentöchter. Sie werden Gräfinnen der Toten." } ] },
    ort_lemgo: { on: "battle", at: "lemgo", title: "Lemgo", slides: [
      { img: "ort_lemgo.jpg", title: "Lemgo",
        text: "Lemgo ist eine Hansestadt in Lippe, wohlhabend durch Leinen. Die Weber arbeiten bis tief in die Nacht. Ihre Spindeln drehen sich weiter, auch wenn niemand mehr dreht." } ] },
    ort_havelberg: { on: "battle", at: "havelberg", title: "Havelberg", slides: [
      { img: "ort_havelberg.jpg", title: "Havelberg",
        text: "Der Dom von Havelberg steht hoch auf dem Berg über der Havel, und von dort sieht man weit ins Land. Die Domherren sehen den Lich kommen. Sie läuten, bis die Seile reißen." } ] },
    ort_harzburg: { on: "battle", at: "harzburg", title: "Die Harzburg", slides: [
      { img: "ort_harzburg.jpg", title: "Die Harzburg",
        text: "Auf dem Burgberg über dem Harz stand die Harzburg Kaiser Heinrichs. Die Sachsen haben sie geschleift und seine Toten aus der Gruft geworfen. Der Lich sammelt sie wieder ein." } ] },
    ort_iberg: { on: "battle", at: "iberg", title: "Die Zwergenlöcher", slides: [
      { img: "ort_iberg.jpg", title: "Die Zwergenlöcher",
        text: "In den Höhlen am Iberg hören die Bergleute nachts Hämmern, und niemand geht freiwillig hinein. Die Zwerge waren vor den Menschen da. Sie sind noch da." } ] },
    ort_guestrow: { on: "battle", at: "guestrow", title: "Güstrow", slides: [
      { img: "ort_guestrow.jpg", title: "Güstrow",
        text: "Güstrow hat einen Dom, den der Fürst Heinrich Borwin gestiftet hat. Seine Gebeine liegen darin. Sie wollen heraus." } ] },
    ort_osnabrueck: { on: "battle", at: "osnabrueck", title: "Osnabrück", slides: [
      { img: "ort_osnabrueck.jpg", title: "Osnabrück",
        text: "Osnabrück ist Bischofsstadt mit einem Dom und einem Rat, der dem Bischof widerspricht. Unter dem Dom liegt der heilige Crispin begraben. Er ist nicht der Einzige." } ] },
    ort_burg: { on: "battle", at: "burg", title: "Burg", slides: [
      { img: "ort_burg.jpg", title: "Burg",
        text: "Burg ist eine Stadt des Erzbischofs mit Tuchmachern, die ihre Stoffe bis nach Flandern verkaufen. Auf den Rahmen trocknen lange Bahnen. Die Toten gehen zwischen ihnen hindurch." } ] },
    ort_osterode: { on: "battle", at: "osterode", title: "Osterode", slides: [
      { img: "ort_osterode.jpg", title: "Osterode",
        text: "Osterode liegt am Westrand des Harzes, wo die Söse aus den Bergen kommt. Im Winter frieren die Mühlräder ein. Der Lich bringt den Winter mit." } ] },
    ort_corvey: { on: "battle", at: "corvey", title: "Kloster Corvey", slides: [
      { img: "ort_corvey.jpg", title: "Kloster Corvey",
        text: "Corvey an der Weser ist eine Reichsabtei aus der Zeit der Karolinger. Seine Bibliothek ist die älteste im Land, und in ihr liegen Bücher, die niemand mehr lesen kann. Der Lich kann." } ] },
    ort_ilsenburg: { on: "battle", at: "ilsenburg", title: "Ilsenburg", slides: [
      { img: "ort_ilsenburg.jpg", title: "Ilsenburg",
        text: "Im Kloster Ilsenburg an der Ilse beten die Benediktiner am Fuß des Harzes. Den Brocken sehen sie jeden Morgen. Sie wissen, was dort oben tanzt." } ] },
    ort_genthin: { on: "battle", at: "genthin", title: "Genthin", slides: [
      { img: "ort_genthin.jpg", title: "Genthin",
        text: "Genthin liegt im Fiener Bruch, einem Sumpf zwischen Havel und Elbe. Die Leute fischen und schneiden Schilf. Unter dem Schilf liegt mehr, als sie denken." } ] },
    ort_oschersleben: { on: "battle", at: "oschersleben", title: "Oschersleben", slides: [
      { img: "ort_oschersleben.jpg", title: "Oschersleben",
        text: "Oschersleben liegt im Bruch der Bode, einem Sumpf, durch den nur ein Damm führt. Der Bischof von Halberstadt hält hier eine Burg. Der Damm ist schmal." } ] },
    ort_husum: { on: "battle", at: "husum", title: "Husum", slides: [
      { img: "ort_husum.jpg", title: "Husum",
        text: "Seit die Mandränke Rungholt verschlungen hat, ist Husum der Hafen der Marsch. Die Leute haben die Glocken der versunkenen Stadt gehört. Jetzt kommt, was dort unten gewohnt hat." } ] },
    ort_doberan: { on: "battle", at: "doberan", title: "Kloster Doberan", slides: [
      { img: "ort_doberan.jpg", title: "Kloster Doberan",
        text: "In Doberan beten die Zisterzienser über den Gräbern der Mecklenburger Fürsten. Ihre Kräutergärten sind berühmt. Der Lich hat für Kräuter keine Verwendung, für Fürsten schon." } ] },
    ort_wernigerode: { on: "battle", at: "wernigerode", title: "Wernigerode", slides: [
      { img: "ort_wernigerode.jpg", title: "Wernigerode",
        text: "Wernigerode liegt am Fuß des Harzes, mit einer Burg der Grafen über der Stadt. Die Fachwerkhäuser sind bunt bemalt. Bald sind sie grau." } ] },
    ort_bielefeld: { on: "battle", at: "bielefeld", title: "Bielefeld", slides: [
      { img: "ort_bielefeld.jpg", title: "Bielefeld",
        text: "Über Bielefeld thront die Sparrenburg der Grafen von Ravensberg auf dem Kamm des Teutoburger Waldes. Unten bleichen die Weber ihr Leinen auf den Wiesen. Weiß wird es nicht bleiben." } ] },
    ort_goettingen: { on: "battle", at: "goettingen", title: "Göttingen", slides: [
      { img: "ort_goettingen.jpg", title: "Göttingen",
        text: "Göttingen ist eine Stadt der Kaufleute an der Leine, die sich gegen ihren Herzog stellt. Die Bürger haben eine neue Mauer gebaut. Die Toten kommen trotzdem." } ] },
    ort_externsteine: { on: "battle", at: "externsteine", title: "Die Externsteine", slides: [
      { img: "ort_externsteine.jpg", title: "Die Externsteine",
        text: "Die Externsteine ragen aus dem Teutoburger Wald wie Finger aus der Erde. Die Mönche haben eine Kreuzabnahme in den Fels gehauen, um das Heidnische zu übermalen. Der Fels erinnert sich trotzdem." } ] },
    ort_halberstadt: { on: "battle", at: "halberstadt", title: "Halberstadt", slides: [
      { img: "ort_halberstadt.jpg", title: "Halberstadt",
        text: "Halberstadt ist Bischofsstadt am Nordrand des Harzes, mit einem Dom, der noch wächst. Der Bischof hat Reliquien aus Konstantinopel. Sie leuchten, wenn der Lich kommt." } ] },
    ort_schierke: { on: "battle", at: "schierke", title: "Schierke", slides: [
      { img: "ort_schierke.jpg", title: "Schierke",
        text: "Schierke ist das letzte Dorf am Weg zum Brocken. Die Leute hängen Kräuter über die Türen und sprechen nicht über die Walpurgisnacht. Die Hexen sind ihre Nachbarn." } ] },
    ort_aurich: { on: "battle", at: "aurich", title: "Aurich", slides: [
      { img: "ort_aurich.jpg", title: "Aurich",
        text: "Aurich liegt auf der Geest in Ostfriesland, wo die Häuptlinge ihre Steinhäuser bauen. Die Friesen haben keinen Fürsten über sich. Bald haben sie einen." } ] },
    ort_rathenow: { on: "battle", at: "rathenow", title: "Rathenow", slides: [
      { img: "ort_rathenow.jpg", title: "Rathenow",
        text: "Rathenow liegt an der Havel, wo die Fischer ihre Reusen auslegen. Heute fangen sie etwas, das sie nicht wollen." } ] },
    ort_rostock: { on: "battle", at: "rostock", title: "Rostock", slides: [
      { img: "ort_rostock.jpg", title: "Rostock",
        text: "Rostock an der Warnow ist reich durch Hering und Bier. Die Fischer räuchern ihren Fang am Ufer. Der Rauch steigt, und aus dem Rauch kommen Gestalten." } ] },
    ort_teufelsmauer: { on: "battle", at: "teufelsmauer", title: "Die Teufelsmauer", slides: [
      { img: "ort_teufelsmauer.jpg", title: "Die Teufelsmauer",
        text: "Der Teufel baute die Mauer aus Sandstein, um sein Reich von dem Gottes zu trennen. Sie steht noch, in Stücken, quer durch das Land. Der Lich steht auf der richtigen Seite." } ] },
    ort_wittstock: { on: "battle", at: "wittstock", title: "Wittstock", slides: [
      { img: "ort_wittstock.jpg", title: "Wittstock",
        text: "Wittstock ist die Burg der Bischöfe von Havelberg, mit dicken Mauern und einem hohen Turm. Der Bischof flieht hierher, wenn es in Havelberg brennt." } ] },
    ort_quedlinburg: { on: "battle", at: "quedlinburg", title: "Quedlinburg", slides: [
      { img: "ort_quedlinburg.jpg", title: "Quedlinburg",
        text: "Über Quedlinburg thront das Damenstift auf dem Burgberg, gegründet von der Witwe des ersten Sachsenkönigs. Der Domschatz liegt in der Krypta. Die Äbtissin bewacht ihn mit ihren Gebeten." } ] },
    ort_hexentanzplatz: { on: "battle", at: "hexentanzplatz", title: "Der Hexentanzplatz", slides: [
      { img: "ort_hexentanzplatz.jpg", title: "Der Hexentanzplatz",
        text: "Auf dem Felsplateau über dem Bodetal versammeln sich die Hexen, bevor sie zum Brocken fliegen. Gegenüber auf der Rosstrappe ist der Hufabdruck eines Pferdes in den Stein gedrückt. Hier tanzt heute ein anderer." } ] },
    ort_muenden: { on: "battle", at: "muenden", title: "Münden", slides: [
      { img: "ort_muenden.jpg", title: "Münden",
        text: "In Münden fließen Werra und Fulda zur Weser zusammen, und jedes Schiff muss hier seine Ladung verkaufen. Die Stadt hat das Stapelrecht. Der Lich hat ein anderes Recht." } ] },
    ort_brandenburg: { on: "battle", at: "brandenburg", title: "Brandenburg", slides: [
      { img: "ort_brandenburg.jpg", title: "Brandenburg",
        text: "Brandenburg an der Havel ist die alte Hauptstadt der Mark, mit dem Dom auf der Insel und zwei Städten am Ufer. Hier begann die Mark. Hier kann sie enden." } ] },
    ort_paderborn: { on: "battle", at: "paderborn", title: "Paderborn", slides: [
      { img: "ort_paderborn.jpg", title: "Paderborn",
        text: "Paderborn ist auf Quellen gebaut, die unter dem Dom aus der Erde springen. Hier traf Karl der Große den Papst. Das Wasser ist klar, bis die Toten darin waten." } ] },
    ort_waren: { on: "battle", at: "waren", title: "Waren", slides: [
      { img: "ort_waren.jpg", title: "Waren",
        text: "Waren liegt an der Müritz, einem See, so groß, dass man das andere Ufer nicht sieht. Die Fischer fahren weit hinaus. Diesmal kommen sie nicht zurück." } ] },
    ort_emden: { on: "battle", at: "emden", title: "Emden", slides: [
      { img: "ort_emden.jpg", title: "Emden",
        text: "Emden ist ein Hafen an der Ems, wo die Friesen mit der ganzen Welt handeln, auch mit Seeräubern, die hier ihre Beute verkaufen. Was jetzt in den Hafen fährt, verkauft nichts." } ] },
    ort_belzig: { on: "battle", at: "belzig", title: "Belzig", slides: [
      { img: "ort_belzig.jpg", title: "Belzig",
        text: "Über Belzig steht die Burg Eisenhardt auf einem Hügel im Fläming. Von dort sieht man weit über die Heide. Die Wache sieht die Toten kommen, Stunden bevor sie da sind." } ] },
    ort_zerbst: { on: "battle", at: "zerbst", title: "Zerbst", slides: [
      { img: "ort_zerbst.jpg", title: "Zerbst",
        text: "Zerbst ist eine wohlhabende Stadt mit Mauern und einem Roland. Die Bürger feiern gern. Die Toten feiern mit." } ] },
    ort_nordhausen: { on: "battle", at: "nordhausen", title: "Nordhausen", slides: [
      { img: "ort_nordhausen.jpg", title: "Nordhausen",
        text: "Nordhausen ist eine freie Reichsstadt am Südharz, mit einem Roland und Bürgern, die keinem Fürsten gehorchen. Sie werden lernen." } ] },
    ort_kassel: { on: "battle", at: "kassel", title: "Kassel", slides: [
      { img: "ort_kassel.jpg", title: "Kassel",
        text: "Die Landgrafen von Hessen haben ihre Burg in Kassel an der Fulda. Ihre Ritter sind kampferprobt und stolz. Hessische Sturheit gegen einen Toten, der nichts mehr fühlt." } ] },
    ort_bernburg: { on: "battle", at: "bernburg", title: "Bernburg", slides: [
      { img: "ort_bernburg.jpg", title: "Bernburg",
        text: "Bernburg hat eine Burg hoch über der Saale, wo die Anhaltiner Fürsten wohnen. Ihre Türme schauen weit über den Fluss. Was den Hang heraufkommt, sehen sie zu spät." } ] },
    ort_lehnin: { on: "battle", at: "lehnin", title: "Kloster Lehnin", slides: [
      { img: "ort_lehnin.jpg", title: "Kloster Lehnin",
        text: "Lehnin ist das Hauskloster der Askanier, das erste der Zisterzienser in der Mark. Ein Mönch soll hier das Ende aller Fürstenhäuser aufgeschrieben haben. Der Lich will wissen, ob auch seines dabei ist." } ] },
    ort_neuruppin: { on: "battle", at: "neuruppin", title: "Neuruppin", slides: [
      { img: "ort_neuruppin.jpg", title: "Neuruppin",
        text: "Neuruppin liegt am Ruppiner See, mit einem Kloster der Dominikaner. Die Grafen von Lindow sitzen hier. Die Mönche predigen gegen den Teufel. Sie haben den Falschen erwartet." } ] },
    ort_muenster: { on: "battle", at: "muenster", title: "Münster", slides: [
      { img: "ort_muenster.jpg", title: "Münster",
        text: "Münster ist das größte Bistum im Westen, mit einem Dom, an dem Generationen gebaut haben. Der Fürstbischof ist mächtiger als die meisten Herzöge. Er hat seine Ritter gerufen." } ] },
    ort_nauen: { on: "battle", at: "nauen", title: "Nauen", slides: [
      { img: "ort_nauen.jpg", title: "Nauen",
        text: "Nauen liegt am Havelländischen Luch, einem Moor, das bis zum Horizont reicht. Die Bauern haben Gräben gezogen und Felder gewonnen. Der Lich nimmt sie zurück." } ] },
    ort_treuenbrietzen: { on: "battle", at: "treuenbrietzen", title: "Treuenbrietzen", slides: [
      { img: "ort_treuenbrietzen.jpg", title: "Treuenbrietzen",
        text: "Treuenbrietzen hat sich den Namen verdient, weil es seinem Herrn treu blieb. Ob es auch dem Lich treu bleibt, wird sich zeigen." } ] },
    ort_mansfeld: { on: "battle", at: "mansfeld", title: "Mansfeld", slides: [
      { img: "ort_mansfeld.jpg", title: "Mansfeld",
        text: "Die Grafen von Mansfeld sitzen auf einer Burg über den Kupferschächten, und um die Stadt wachsen die Schlackenhalden. Die Bergleute sterben jung. Ihre Knochen liegen im Schutt." } ] },
    ort_demmin: { on: "battle", at: "demmin", title: "Demmin", slides: [
      { img: "ort_demmin.jpg", title: "Demmin",
        text: "Demmin liegt, wo Peene, Tollense und Trebel zusammenfließen, eine alte Hansestadt. Das Wasser umschließt sie von drei Seiten. Von der vierten kommt der Lich." } ] },
    ort_koethen: { on: "battle", at: "koethen", title: "Köthen", slides: [
      { img: "ort_koethen.jpg", title: "Köthen",
        text: "Köthen ist eine Burg der Anhaltiner in der Ebene, umgeben von Feldern voller Korn. Die Ernte ist gut dieses Jahr. Der Lich erntet anders." } ] },
    ort_dessau: { on: "battle", at: "dessau", title: "Dessau", slides: [
      { img: "ort_dessau.jpg", title: "Dessau",
        text: "Dessau liegt in den Auen, wo die Mulde in die Elbe fließt, zwischen alten Eichen. Die Askanier von Anhalt jagen hier. Die Eichen haben schon vieles kommen sehen." } ] },
    ort_muehlhausen: { on: "battle", at: "muehlhausen", title: "Mühlhausen", slides: [
      { img: "ort_muehlhausen.jpg", title: "Mühlhausen",
        text: "Mühlhausen ist eine freie Reichsstadt in Thüringen mit doppelten Mauern und vielen Kirchen. Die Bürger sind wehrhaft und fromm. Beides hilft nur wenig." } ] },
    ort_sangerhausen: { on: "battle", at: "sangerhausen", title: "Sangerhausen", slides: [
      { img: "ort_sangerhausen.jpg", title: "Sangerhausen",
        text: "Sangerhausen liegt am Südrand des Harzes, an der Goldenen Aue. Die Felder sind reich und die Bauern satt. Hinter ihnen ragt der Kyffhäuser auf." } ] },
    ort_barth: { on: "battle", at: "barth", title: "Barth", slides: [
      { img: "ort_barth.jpg", title: "Barth",
        text: "Barth liegt am Bodden, einem flachen Wasser voller Schilf. Die Leute fahren mit flachen Booten hinaus. Der Lich hat eigene Boote." } ] },
    ort_eisleben: { on: "battle", at: "eisleben", title: "Eisleben", slides: [
      { img: "ort_eisleben.jpg", title: "Eisleben",
        text: "Eisleben lebt vom Kupfer, das die Bergleute aus dem Schiefer brechen. Sie arbeiten tief unter der Erde, im Dunkeln. Dort sind sie dem Lich näher, als sie ahnen." } ] },
    ort_potsdam: { on: "battle", at: "potsdam", title: "Potsdam", slides: [
      { img: "ort_potsdam.jpg", title: "Potsdam",
        text: "Potsdam ist ein Fischerdorf an der Havel mit einer kleinen Burg. Kein Mensch erwartet, dass hier je etwas geschieht." } ] },
    ort_wittenberg: { on: "battle", at: "wittenberg", title: "Wittenberg", slides: [
      { img: "ort_wittenberg.jpg", title: "Wittenberg",
        text: "Wittenberg ist der Sitz der Askanier an der Elbe, eine Burg und eine Stadt aus Lehm und Backstein. Die Herzöge von Sachsen-Wittenberg wählen den König mit. Einen Toten werden sie nicht wählen." } ] },
    ort_jueterbog: { on: "battle", at: "jueterbog", title: "Jüterbog", slides: [
      { img: "ort_jueterbog.jpg", title: "Jüterbog",
        text: "Jüterbog gehört dem Erzbischof von Magdeburg, und die Mönche von Zinna wohnen nebenan. Die Bürger haben Tore gebaut, so hoch wie Türme. Sie werden nicht hoch genug sein." } ] },
    ort_stralsund: { on: "battle", at: "stralsund", title: "Stralsund", slides: [
      { img: "ort_stralsund.jpg", title: "Stralsund",
        text: "Vor einem Jahr hat Stralsund Dänemark den Frieden diktiert. Die Bürger sind stolz auf ihre Mauern und Schiffe. Gegen Tote steht kein Friedensvertrag." } ] },
    ort_neubrandenburg: { on: "battle", at: "neubrandenburg", title: "Neubrandenburg", slides: [
      { img: "ort_neubrandenburg.jpg", title: "Neubrandenburg",
        text: "Neubrandenburg hat eine Mauer aus Feldsteinen mit vier Toren, so schön, dass die Fürsten neidisch sind. Die Wiekhäuser in der Mauer sind voller Wachen. Der Lich kommt durch alle vier Tore zugleich." } ] },
    ort_spandau: { on: "battle", at: "spandau", title: "Spandau", slides: [
      { img: "ort_spandau.jpg", title: "Spandau",
        text: "Spandau hat eine Burg mit einem dicken Turm, wo Havel und Spree zusammenfließen. Hier lagern die Askanier ihre Vorräte. Der Lich hat Hunger." } ] },
    ort_greifswald: { on: "battle", at: "greifswald", title: "Greifswald", slides: [
      { img: "ort_greifswald.jpg", title: "Greifswald",
        text: "Greifswald liegt am Ryck, nahe dem Kloster Eldena, wo die Zisterzienser ihre Felder bestellen. Die Stadt gehört der Hanse. Bald gehört sie niemandem." } ] },
    ort_halle: { on: "battle", at: "halle", title: "Halle", slides: [
      { img: "ort_halle.jpg", title: "Halle",
        text: "Halle lebt von der Sole, die aus der Erde kommt. Die Halloren sieden sie in Kesseln zu Salz und bewahren es wie Silber. Salz hält Fleisch frisch. Der Lich hat Pläne mit Halle." } ] },
    ort_berlin: { on: "battle", at: "berlin", title: "Berlin und Cölln", slides: [
      { img: "ort_berlin.jpg", title: "Berlin und Cölln",
        text: "Berlin und Cölln sind zwei Städte an der Spree, durch einen Damm verbunden und durch Neid getrennt. Die Askanier sind lange fort, die Kaufleute regieren. Der Lich kommt über das Wasser." } ] },
    ort_delitzsch: { on: "battle", at: "delitzsch", title: "Delitzsch", slides: [
      { img: "ort_delitzsch.jpg", title: "Delitzsch",
        text: "Delitzsch ist eine Burg der Wettiner in der Ebene nördlich von Leipzig. Die Bauern bringen Getreide in die Stadt. Die Stadt ist voller Vorräte." } ] },
    ort_templin: { on: "battle", at: "templin", title: "Templin", slides: [
      { img: "ort_templin.jpg", title: "Templin",
        text: "Templin hat eine Mauer aus Feldsteinen rings um die Stadt, mit Wiekhäusern und drei Toren. Die Bürger halten sie für unüberwindlich. Sie haben Recht, gegen Lebende." } ] },
    ort_bergen_ruegen: { on: "battle", at: "bergen_ruegen", title: "Bergen auf Rügen", slides: [
      { img: "ort_bergen_ruegen.jpg", title: "Bergen auf Rügen",
        text: "Bergen liegt auf dem höchsten Hügel Rügens, mit einem Nonnenkloster neben der alten Burg der Ranen. Die Ranen beteten einst Svantevit an. Ihre Götter sind nur eingeschlafen." } ] },
    ort_merseburg: { on: "battle", at: "merseburg", title: "Merseburg", slides: [
      { img: "ort_merseburg.jpg", title: "Merseburg",
        text: "Der Dom von Merseburg steht über der Saale, und in seiner Bibliothek liegt ein Buch, in dem zwei heidnische Sprüche stehen. Die Domherren lesen nur die frommen Seiten. Der Lich liest die anderen." } ] },
    ort_anklam: { on: "battle", at: "anklam", title: "Anklam", slides: [
      { img: "ort_anklam.jpg", title: "Anklam",
        text: "Anklam liegt an der Peene, eine Hansestadt mit Mauer und Toren. Hinter den Toren hält der Rat Wache. Hinter den Mauern wartet der Lich." } ] },
    ort_bernau: { on: "battle", at: "bernau", title: "Bernau", slides: [
      { img: "ort_bernau.jpg", title: "Bernau",
        text: "Bernau hat eine Mauer aus Feldsteinen und braut ein Bier, das man bis Berlin trinkt. Die Bürger gießen heißes Wasser von den Toren auf jeden, der ungebeten kommt. Den Lich verbrüht es nicht." } ] },
    ort_wolgast: { on: "battle", at: "wolgast", title: "Wolgast", slides: [
      { img: "ort_wolgast.jpg", title: "Wolgast",
        text: "Wolgast hat eine Burg auf einer Insel in der Peene, vor Usedom. Die Herzöge von Pommern halten hier Hof. Von Vineta her hört man Glocken." } ] },
    ort_herzberg: { on: "battle", at: "herzberg", title: "Herzberg", slides: [
      { img: "ort_herzberg.jpg", title: "Herzberg",
        text: "Herzberg liegt an der Schwarzen Elster, eine kleine Stadt der Askanier zwischen Sumpf und Sand. Das Wasser ist hier dunkel wie Tinte. Was darin liegt, sieht niemand." } ] },
    ort_koenigswusterhausen: { on: "battle", at: "koenigswusterhausen", title: "Wusterhausen", slides: [
      { img: "ort_koenigswusterhausen.jpg", title: "Wusterhausen",
        text: "Wusterhausen ist eine kleine Burg an der Notte, zwischen Wäldern und Seen. Hier jagen die Herren der Mark. Diesmal sind sie die Beute." } ] },
    ort_torgau: { on: "battle", at: "torgau", title: "Torgau", slides: [
      { img: "ort_torgau.jpg", title: "Torgau",
        text: "Torgau hat eine Burg an der Elbe, wo die Wettiner den Fluss überqueren. Die Fähre fährt Tag und Nacht. Heute fährt sie die Toten." } ] },
    ort_leipzig: { on: "battle", at: "leipzig", title: "Leipzig", slides: [
      { img: "ort_leipzig.jpg", title: "Leipzig",
        text: "Leipzig liegt an der Kreuzung zweier großer Handelsstraßen, und zweimal im Jahr ist Markt. Kaufleute aus dem ganzen Reich bringen Tuch, Pelz und Gewürze. Diesmal bringt jemand anderes etwas mit." } ] },
    ort_naumburg: { on: "battle", at: "naumburg", title: "Naumburg", slides: [
      { img: "ort_naumburg.jpg", title: "Naumburg",
        text: "Im Dom von Naumburg stehen zwölf steinerne Stifter, Männer und Frauen, so lebensecht, als würden sie gleich sprechen. Die schöne Uta hält ihren Mantel hoch. Sie hat Angst." } ] },
    ort_weissenfels: { on: "battle", at: "weissenfels", title: "Weißenfels", slides: [
      { img: "ort_weissenfels.jpg", title: "Weißenfels",
        text: "Weißenfels liegt an der Saale unter einem weißen Felsen, daher der Name. Die Wettiner haben hier eine Burg. Der Fels wird grau, wo der Lich ihn berührt." } ] },
    ort_vineta: { on: "battle", at: "vineta", title: "Vineta", slides: [
      { img: "ort_vineta.jpg", title: "Vineta",
        text: "Vineta war reicher als jede Stadt im Norden, bis das Meer sie nahm. Wer bei ruhiger See vor Usedom fährt, hört ihre Glocken. Der Lich hört sie auch, und er antwortet." } ] },
    ort_prenzlau: { on: "battle", at: "prenzlau", title: "Prenzlau", slides: [
      { img: "ort_prenzlau.jpg", title: "Prenzlau",
        text: "Prenzlau hat die Marienkirche mit dem prächtigsten Giebel der Mark, Spitzen aus Backstein wie aus Spitze. Die Bürger zeigen sie jedem Fremden. Diesmal zeigt der Fremde ihnen etwas." } ] },
    ort_luckau: { on: "battle", at: "luckau", title: "Luckau", slides: [
      { img: "ort_luckau.jpg", title: "Luckau",
        text: "Luckau ist eine kleine Stadt in der Niederlausitz mit einer großen Kirche. Die Lausitzer wissen nie, wer gerade ihr Herr ist. Jetzt wissen sie es." } ] },
    ort_eberswalde: { on: "battle", at: "eberswalde", title: "Eberswalde", slides: [
      { img: "ort_eberswalde.jpg", title: "Eberswalde",
        text: "Eberswalde liegt an der Finow, wo die Mühlen das Korn mahlen und die Schmiede Eisen schlagen. Das Wasser treibt alle Räder. Heute bleibt eines nach dem anderen stehen." } ] },
    ort_arkona: { on: "battle", at: "arkona", title: "Kap Arkona", slides: [
      { img: "ort_arkona.jpg", title: "Kap Arkona",
        text: "Auf dem Kreidefelsen von Arkona stand der Tempel des Svantevit, bis die Dänen ihn niederbrannten. Die Ranen haben ihren Gott nie ganz vergessen. In der Nacht stehen sie wieder im Ring." } ] },
    ort_chorin: { on: "battle", at: "chorin", title: "Kloster Chorin", slides: [
      { img: "ort_chorin.jpg", title: "Kloster Chorin",
        text: "Die Zisterzienser von Chorin haben eine Kirche aus rotem Backstein gebaut, so hoch, dass sie über den Wald schaut. Die Askanier liegen darin begraben. Der Lich besucht sie." } ] },
    ort_pasewalk: { on: "battle", at: "pasewalk", title: "Pasewalk", slides: [
      { img: "ort_pasewalk.jpg", title: "Pasewalk",
        text: "Pasewalk liegt an der Uecker im Grenzland zwischen Pommern und der Mark. Hier wird oft gekämpft. Die Toten der letzten Fehden liegen noch auf den Feldern." } ] },
    ort_strausberg: { on: "battle", at: "strausberg", title: "Strausberg", slides: [
      { img: "ort_strausberg.jpg", title: "Strausberg",
        text: "Strausberg liegt am Straussee, umgeben von Wald. Die Bürger fischen und brauen. Am Seeufer wartet etwas." } ] },
    ort_angermuende: { on: "battle", at: "angermuende", title: "Angermünde", slides: [
      { img: "ort_angermuende.jpg", title: "Angermünde",
        text: "Angermünde liegt an einem See in der Uckermark, eine kleine Stadt mit Burg und Franziskanerkloster. Die Mönche sammeln Almosen. Der Lich sammelt Seelen." } ] },
    ort_luebben: { on: "battle", at: "luebben", title: "Lübben", slides: [
      { img: "ort_luebben.jpg", title: "Lübben",
        text: "Lübben liegt am Rand des Spreewalds, wo die Fließe beginnen. Die Leute hier sprechen Wendisch und kennen die Geister im Wasser. Sie haben Angst vor den falschen." } ] },
    ort_fuerstenwalde: { on: "battle", at: "fuerstenwalde", title: "Fürstenwalde", slides: [
      { img: "ort_fuerstenwalde.jpg", title: "Fürstenwalde",
        text: "Der Bischof von Lebus will seinen Sitz nach Fürstenwalde an der Spree verlegen, weil Lebus zu oft geplündert wird. Er hätte bleiben sollen." } ] },
    ort_meissen: { on: "battle", at: "meissen", title: "Meißen", slides: [
      { img: "ort_meissen.jpg", title: "Meißen",
        text: "Auf dem Burgberg über der Elbe sitzen die Markgrafen von Meißen, und neben der Burg baut der Bischof seinen Dom. Seit vierhundert Jahren wird hier geherrscht. Der Lich ist älter." } ] },
    ort_dresden: { on: "battle", at: "dresden", title: "Dresden", slides: [
      { img: "ort_dresden.jpg", title: "Dresden",
        text: "Dresden hat eine steinerne Brücke über die Elbe, eine der längsten im Reich. Die Händler zahlen Brückenzoll und ziehen nach Böhmen. Heute zieht etwas in die andere Richtung." } ] }
  },
  // How the living fight (read through LIVING(); the old level "hard", the only one since 28.12.2026, afflictions come on top):
  //   hpPct, damagePct (all living); ai: aim (1 = always the best target), weights kill / leader / focus, cover and kite (archers), ability (chance), doctrine (targets of the faction);
  //   watch: gain and decay of suspicion, corpse (suspicion from a found body), posts (extra share), patrols (extra), relief (rounds after the bell), reliefShare (of the largest troop);
  //   raid: chance, strength; threat (factor on threat gained); retreatLoss (share of every stack left behind).
  living: {
    hpPct: 0.2, damagePct: 0.15,
    ai: { aim: 1, kill: 40, leader: 25, focus: 20, cover: true, kite: true, ability: 1, doctrine: true },
    watch: { gain: 1.15, decay: 12, relief: 2, reliefShare: 0.4, patrols: 1, posts: 0.1, corpse: 100 },
    raid: { chance: 1.3, strength: 1.15 }, threat: 1.25, retreatLoss: 0.35
  },
  // The undead when the game plays them itself (after the fall of the Lich).
  automatic: { aim: 1, kill: 30, leader: 15, focus: 0, cover: true, kite: false, ability: 1, doctrine: true },

  // Factions. doctrine = how a faction tends to fight (its identity), mirroring the player's playstyles:
  //   name, style (short label), text (shown to the player),
  //   all / units[type]: hpPct, damagePct (shares), ini, move, mr, range, shield, sight, hear, energy (flat), traits (TRAIT_INFO), curseOnHit (chance)
  //   garrison: multipliers on the garrison per unit type ("*" = every type)
  //   watch: posts (extra share of stacks on post), patrols (extra), awake (share of resting stacks that stay awake at night)
  //   fx: damageTakenPct, healPct, nightPct (damage at night) for the faction's side in battle
  //   raid: speed, strength, chance (multipliers for war parties)
  //   ai: "leader" (hunts the Lich and commanders) | "weak" (hunts wounded stacks and archers)
  //   ambush: { share, types } – extra stacks that appear behind the undead in round 2
  factions: {
    UNDEAD:   { name: "Untote",            color: "#5a2d82" },
    HANSE:    { name: "Hanse",             color: "#8a2f2f", doctrine: { name: "Nachtwache", style: "Wachsam, Fernkampf",
      text: "Reiche Städte mit bezahlten Wächtern: mehr Posten und Streifen, viele bleiben nachts wach, alle sehen und hören 1 Feld weiter. Armbrüste schießen 1 Feld weiter, Ballisten treffen härter. Schleichen ist hier am schwersten.",
      all: { sight: 1, hear: 1 }, units: { armbrust: { range: 1 }, balliste: { damagePct: 0.15 } },
      watch: { posts: 0.2, patrols: 1, awake: 0.6 }, raid: { chance: 0.8 } } },
    GUELPHS:  { name: "Welfen",            color: "#c9a227", doctrine: { name: "Ritterheer", style: "Sturmangriff",
      text: "Wenige Bauern, viele Ritter. Ritter reiten an (+10 % Schaden je gelaufenem Feld), sind zäher und suchen den Lich und seine Kommandeure.",
      units: { ritter: { traits: ["CHARGE"], hpPct: 0.15 } }, garrison: { ritter: 1.5, bauer: 0.8 }, raid: { strength: 1.2 }, ai: "leader" } },
    ASKANIER: { name: "Askanier",          color: "#2f5f8a", doctrine: { name: "Landwehr", style: "Masse",
      text: "Das ganze Land steht unter Waffen: ein Drittel mehr Bauern, die als ein großer Haufen kämpfen (Schwarm: +2 % Schaden je Kopf über 10). Ihre Trupps sind größer und ziehen öfter aus.",
      units: { bauer: { traits: ["SWARM"] } }, garrison: { bauer: 1.3 }, raid: { strength: 1.3, chance: 1.2 } } },
    CLERGY:   { name: "Klerus",            color: "#e6e0cc", doctrine: { name: "Segen", style: "Heilung und Schutz",
      text: "Gebete halten die Reihen: Heilung wirkt 30 % stärker, alle haben +2 Magieresistenz, Geistliche +2 Energie. Priester und Mönche spüren die Toten ohnehin.",
      all: { mr: 2, energy: 2 }, fx: { healPct: 0.3 } } },
    WITCHES:  { name: "Hexen und Haine",   color: "#3e5a3a", doctrine: { name: "Flüche", style: "Schwächen",
      text: "Wen eine Hexe trifft, der ist oft verflucht (−25 % Schaden, 2 Züge). Nachts sind sie 20 % stärker und schlafen nie.",
      units: { hexe: { curseOnHit: 0.5 }, brockenhexe: { curseOnHit: 0.75 }, rattenfaenger: { curseOnHit: 0.5 } }, fx: { nightPct: 0.2 }, watch: { awake: 1 } } },
    GRAFEN:   { name: "Grafen",            color: "#c0603a", doctrine: { name: "Burgmannen", style: "Bollwerk",   // Holstein, Oldenburg, Hoya, Mansfeld, Hessen …
      text: "Kleine Herren hinter dicken Mauern: mehr Stadtwachen, die ihre Nachbarn decken (Schildwache), alle erleiden 15 % weniger Schaden. Dafür ziehen sie selten aus.",
      units: { stadtwache: { traits: ["GUARD"], hpPct: 0.15 } }, garrison: { stadtwache: 1.4 }, fx: { damageTakenPct: -0.15 }, watch: { posts: 0.1 }, raid: { chance: 0.6 } } },
    MECKLENBURG: { name: "Mecklenburg",    color: "#3b8fb0", doctrine: { name: "Schnelle Reiter", style: "Beweglich",
      text: "Alle sind schneller (+1 Bewegung), Ritter auch im Zugriff (+1 Initiative). Ritter schlagen zu und weichen aus, sie jagen Schützen und angeschlagene Haufen. Ihre Trupps reisen weit schneller und kommen öfter.",
      all: { move: 1 }, units: { ritter: { traits: ["HITRUN"], ini: 1 } }, garrison: { ritter: 1.3 }, raid: { speed: 1.6, chance: 1.4 }, ai: "weak" } },
    WETTINER: { name: "Wettiner",          color: "#9a7a2a", doctrine: { name: "Söldner", style: "Klasse",
      text: "Silber aus dem Erzgebirge kauft die Besten: weniger Leute, aber jeder +20 % Lebenspunkte und +15 % Schaden.",
      all: { hpPct: 0.2, damagePct: 0.15 }, garrison: { "*": 0.85 } } },
    // Mythic factions from the design palette (design_notes: Fraktions-Paletten)
    WODAN:    { name: "Wodan-Kult",        color: "#6a6a72", doctrine: { name: "Wilde Jagd", style: "Sturm in der Nacht",   // Wilde Jagd, Irminsul, Kyffhäuser
      text: "Sachsenkrieger und Wilde Jäger stürmen an (Sturmangriff), alle sind schneller (+1 Bewegung). Nachts sind sie 20 % stärker und schlafen nie. Ihre Trupps sind die schnellsten.",
      all: { move: 1 }, units: { sachsenkrieger: { traits: ["CHARGE"] }, wilder_jaeger: { traits: ["CHARGE"] } }, fx: { nightPct: 0.2 }, watch: { awake: 1 }, raid: { speed: 1.8 } } },
    SPREEWALD: { name: "Spreewald",        color: "#3f8a7a", doctrine: { name: "Gewimmel", style: "Schwarm",   // Wendische Geister: Schlangenkönig, Svantevit
      text: "Lutki kommen als ein großer Schwarm (ein Viertel mehr, +2 % Schaden je Kopf über 10). Wassermänner und Rusalken heilen jeden Zug.",
      units: { lutki: { traits: ["SWARM"] }, wassermann: { traits: ["REGEN"] }, rusalka: { traits: ["REGEN"] } }, garrison: { lutki: 1.25 } } },
    WATTENMEER: { name: "Wattenmeer",      color: "#4a6a8a", doctrine: { name: "Die Flut", style: "Zäh",   // Versunkene Städte, Nordsee- und Ostseespuk
      text: "Langsam, aber kaum totzukriegen: alle +25 % Lebenspunkte, Ertrunkene heilen jeden Zug und kommen zahlreicher.",
      all: { hpPct: 0.25 }, units: { ertrunkener: { traits: ["REGEN"] } }, garrison: { ertrunkener: 1.3 } } },
    HEATHSPIRITS: { name: "Heidegeister",  color: "#7a5a4a", doctrine: { name: "Hinterhalt", style: "Trug",   // Moore, Hünengräber, Heidekönigin
      text: "Was man sieht, ist nicht alles: Sobald sie euch bemerkt haben (frühestens in Runde 2), tauchen weitere Irrlichter und Schwarze Hunde im Rücken der Toten auf. Alle +1 Initiative.",
      all: { ini: 1 }, ambush: { share: 0.25, types: ["irrlicht", "schwarzer_hund"] } } }
  },

  // ---------------------------------------------------------------------------
  // Nodes: places on the world map. q/r computed with the calibrated formula in map.
  // type: PHYLACTERY | MYTHIC | WORLDLY | CHRISTIAN | VILLAGE. size = battle area edge in tiles (16 / 32 / 64).
  // garrison: enemy units placed at battle start (before threat bonus).
  // ---------------------------------------------------------------------------
  nodes: [
    { id: "wilseder_berg", name: "Wilseder Berg", q: 777,  r: 709, type: "PHYLACTERY", faction: "UNDEAD", size: 16,
      garrison: {}, desc: "Hügelgrab und Phylakterium des Lichs. Hier können alle Einheiten erhoben werden, und die Armee heilt." },

    { id: "soltau",        name: "Soltau",            q: 754,  r: 780, type: "WORLDLY",   faction: "GUELPHS",  size: 16,
      garrison: { bauer: 16 } },
    { id: "medingen",      name: "Kloster Medingen",  q: 940,  r: 736, type: "CHRISTIAN", faction: "CLERGY",   size: 16,
      garrison: { moench: 8, priester: 4 } },
    { id: "walsrode",      name: "Kloster Walsrode",  q: 687,  r: 829, type: "CHRISTIAN", faction: "CLERGY",   size: 16,
      garrison: { moench: 8, priester: 4, bauer: 8 } },
    { id: "ebstorf",       name: "Kloster Ebstorf",   q: 910,  r: 760, type: "CHRISTIAN", faction: "CLERGY",   size: 16, special: "ebstorf_karte",
      garrison: { moench: 8, priester: 8, bauer: 8 } },
    { id: "uelzen",        name: "Uelzen",            q: 948,  r: 785, type: "WORLDLY",   faction: "HANSE",    size: 16,
      garrison: { bauer: 12, stadtwache: 8 } },
    { id: "teufelsmoor",   name: "Teufelsmoor",       q: 506,  r: 685, type: "MYTHIC",    faction: "HEATHSPIRITS",  size: 16,
      garrison: { erbin: 1, irrlicht: 12, moorgeist: 8 } },
    { id: "verden",        name: "Verden",            q: 589,  r: 805, type: "CHRISTIAN", faction: "CLERGY",   size: 16,
      garrison: { moench: 12, priester: 4, stadtwache: 8 } },
    { id: "hameln",        name: "Hameln",            q: 624,  r: 1125, type: "MYTHIC",    faction: "WITCHES",  size: 16,
      garrison: { erbin: 1, rattenfaenger: 1, hexe: 8, irrlicht: 8 } },
    { id: "wittenberg",    name: "Wittenberg",        q: 1541, r: 1195, type: "WORLDLY",   faction: "ASKANIER", size: 16,
      garrison: { ritter: 8, armbrust: 8, stadtwache: 8 } },

    { id: "lueneburg",     name: "Lüneburg",          q: 907,  r: 673, type: "WORLDLY",   faction: "HANSE",    size: 32,
      garrison: { stadtwache: 16, armbrust: 8, bauer: 8 }, special: "lueneburg_saline", desc: "Erste Menschenhauptstadt, durch den Erbfolgekrieg geschwächt." },
    { id: "celle",         name: "Celle",             q: 821,  r: 920, type: "WORLDLY",   faction: "GUELPHS",  size: 32,
      garrison: { ritter: 8, stadtwache: 12, armbrust: 8 } },
    { id: "bremen",        name: "Bremen",            q: 471,  r: 745, type: "WORLDLY",   faction: "HANSE",    size: 32,
      garrison: { stadtwache: 16, armbrust: 12, balliste: 4, priester: 4 } },
    { id: "hannover",      name: "Hannover",          q: 726,  r: 1017, type: "WORLDLY",   faction: "GUELPHS",  size: 32,
      garrison: { ritter: 12, stadtwache: 12, armbrust: 8 } },
    { id: "braunschweig",  name: "Braunschweig",      q: 946,  r: 1056, type: "WORLDLY",   faction: "GUELPHS",  size: 64,
      garrison: { ritter: 16, stadtwache: 20, armbrust: 12, balliste: 4 } },
    { id: "magdeburg",     name: "Magdeburg",         q: 1253, r: 1107, type: "CHRISTIAN", faction: "CLERGY",   size: 64,
      garrison: { moench: 16, priester: 12, kleriker: 12, stadtwache: 16, balliste: 4, seraph: 1, cherub: 4, ophan: 4 } },

    { id: "hamburg",       name: "Hamburg",           q: 791,  r: 558, type: "WORLDLY",   faction: "HANSE",    size: 64,
      garrison: { stadtwache: 24, armbrust: 16, balliste: 8 } },
    { id: "berlin",        name: "Berlin",            q: 1734, r: 931, type: "WORLDLY",   faction: "ASKANIER", size: 64,
      garrison: { stadtwache: 20, armbrust: 16, ritter: 8, balliste: 4 } },
    { id: "brocken",       name: "Brocken",           q: 975,  r: 1239, type: "MYTHIC",    faction: "WITCHES",  size: 64,
      garrison: { brockenhexe: 1, hexe: 16, irrlicht: 16, moorgeist: 8 }, finale: true,
      desc: "Mächtigster Ley-Knoten. Sieg hier gewinnt das Spiel." },

    // --- Villages: small named places between the larger ones (easier than Soltau). First proposal. ---
    { id: "undeloh", name: "Undeloh", q: 789, r: 698, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "egestorf", name: "Egestorf", q: 813, r: 697, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "bispingen", name: "Bispingen", q: 795, r: 741, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "schneverdingen", name: "Schneverdingen", q: 740, r: 728, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "amelinghausen", name: "Amelinghausen", q: 854, r: 725, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "munster", name: "Munster", q: 820, r: 779, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "hermannsburg", name: "Hermannsburg", q: 822, r: 839, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "bergen", name: "Bergen", q: 787, r: 847, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "salzhausen", name: "Salzhausen", q: 841, r: 686, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "hanstedt", name: "Hanstedt", q: 799, r: 672, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "bienenbuettel", name: "Bienenbüttel", q: 927, r: 715, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "suderburg", name: "Suderburg", q: 919, r: 813, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "unterluess", name: "Unterlüß", q: 876, r: 835, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "fallingbostel", name: "Fallingbostel", q: 715, r: 827, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "visselhoevede", name: "Visselhövede", q: 683, r: 780, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 8 } },
    { id: "tostedt", name: "Tostedt", q: 716, r: 665, type: "VILLAGE", faction: "CLERGY", size: 16, garrison: { bauer: 8, moench: 4 } },
    { id: "zeven", name: "Zeven", q: 600, r: 659, type: "VILLAGE", faction: "CLERGY", size: 16, garrison: { bauer: 8, moench: 4 } },
    { id: "buxtehude", name: "Buxtehude", q: 712, r: 588, type: "VILLAGE", faction: "CLERGY", size: 16, garrison: { bauer: 8, moench: 4 } },
    { id: "achim", name: "Achim", q: 533, r: 769, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "syke", name: "Syke", q: 478, r: 808, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "schwarmstedt", name: "Schwarmstedt", q: 694, r: 900, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "burgdorf", name: "Burgdorf", q: 802, r: 990, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "wittingen", name: "Wittingen", q: 999, r: 876, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "dannenberg", name: "Dannenberg", q: 1093, r: 729, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "hitzacker", name: "Hitzacker", q: 1078, r: 709, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "bleckede", name: "Bleckede", q: 992, r: 657, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "lauenburg", name: "Lauenburg", q: 944, r: 626, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 12 } },
    { id: "bergedorf", name: "Bergedorf", q: 850, r: 582, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 12 } },
    { id: "neustadt", name: "Neustadt am Rübenberge", q: 651, r: 967, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "peine", name: "Peine", q: 864, r: 1038, type: "VILLAGE", faction: "CLERGY", size: 16, garrison: { bauer: 8, moench: 4 } },
    { id: "wolfenbuettel", name: "Wolfenbüttel", q: 949, r: 1098, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "harzburg", name: "Harzburg", q: 959, r: 1207, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },
    { id: "ilsenburg", name: "Ilsenburg", q: 993, r: 1213, type: "VILLAGE", faction: "CLERGY", size: 16, garrison: { bauer: 8, moench: 4 } },
    { id: "schierke", name: "Schierke", q: 990, r: 1252, type: "VILLAGE", faction: "WITCHES", size: 16, garrison: { erbin: 1, irrlicht: 8 } },
    { id: "oschersleben", name: "Oschersleben", q: 1144, r: 1145, type: "VILLAGE", faction: "CLERGY", size: 16, garrison: { bauer: 8, moench: 4 } },
    { id: "haldensleben", name: "Haldensleben", q: 1190, r: 1043, type: "VILLAGE", faction: "CLERGY", size: 16, garrison: { bauer: 8, moench: 4 } },
    { id: "gardelegen", name: "Gardelegen", q: 1182, r: 952, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 12 } },
    { id: "salzwedel", name: "Salzwedel", q: 1110, r: 827, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 12 } },
    { id: "tangermuende", name: "Tangermünde", q: 1339, r: 940, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, armbrust: 4 } },
    { id: "burg", name: "Burg", q: 1313, r: 1045, type: "VILLAGE", faction: "CLERGY", size: 16, garrison: { bauer: 8, moench: 4 } },
    { id: "genthin", name: "Genthin", q: 1395, r: 990, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, armbrust: 4 } },
    { id: "zerbst", name: "Zerbst", q: 1381, r: 1163, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, armbrust: 4 } },
    { id: "belzig", name: "Belzig", q: 1519, r: 1089, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, armbrust: 4 } },
    { id: "nauen", name: "Nauen", q: 1588, r: 904, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, armbrust: 4 } },
    { id: "bernau", name: "Bernau", q: 1780, r: 865, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, armbrust: 4 } },
    { id: "koenigswusterhausen", name: "Wusterhausen", q: 1802, r: 1013, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, armbrust: 4 } },
    { id: "rathenow", name: "Rathenow", q: 1439, r: 910, type: "VILLAGE", faction: "ASKANIER", size: 16, garrison: { bauer: 8, armbrust: 4 } },
    { id: "nienburg", name: "Nienburg", q: 581, r: 915, type: "VILLAGE", faction: "GUELPHS", size: 16, garrison: { bauer: 12 } },

    // --- Added 2026-11: wider map (north, west, south, east); lat/lon for reference ---
    { id: "luebeck", name: "Lübeck", q: 973, r: 433, type: "WORLDLY", faction: "HANSE", size: 64,
      garrison: { stadtwache: 24, armbrust: 16, ritter: 4, balliste: 8 }, special: "luebeck_kontor", desc: "Königin der Hanse. Ihr Kontor kennt jeden Handelsweg.", lat: 53.866, lon: 10.687 },
    { id: "kiel", name: "Kiel", q: 824, r: 257, type: "WORLDLY", faction: "HANSE", size: 16,
      garrison: { stadtwache: 12, armbrust: 8, bauer: 4 }, lat: 54.323, lon: 10.139 },
    { id: "schleswig", name: "Schleswig", q: 673, r: 184, type: "CHRISTIAN", faction: "CLERGY", size: 32,
      garrison: { moench: 12, priester: 8, kleriker: 8, stadtwache: 8, ophan: 4 }, desc: "Dom und Bischofssitz an der Schlei.", lat: 54.515, lon: 9.565 },
    { id: "husum", name: "Husum", q: 538, r: 200, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 54.477, lon: 9.051 },
    { id: "rendsburg", name: "Rendsburg", q: 699, r: 266, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 54.304, lon: 9.664 },
    { id: "itzehoe", name: "Itzehoe", q: 662, r: 414, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.925, lon: 9.516 },
    { id: "neumuenster", name: "Neumünster", q: 785, r: 356, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 54.071, lon: 9.985 },
    { id: "segeberg", name: "Segeberg", q: 872, r: 408, type: "WORLDLY", faction: "GRAFEN", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, special: "segeberg_kalk", desc: "Burg auf dem Kalkberg, Sitz der Schauenburger Grafen.", lat: 53.936, lon: 10.309 },
    { id: "ploen", name: "Plön", q: 900, r: 319, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 54.162, lon: 10.421 },
    { id: "oldesloe", name: "Oldesloe", q: 891, r: 456, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.811, lon: 10.374 },
    { id: "ratzeburg", name: "Ratzeburg", q: 994, r: 498, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, desc: "Inseldom des Bistums Ratzeburg.", lat: 53.699, lon: 10.757 },
    { id: "moelln", name: "Mölln", q: 977, r: 526, type: "VILLAGE", faction: "HANSE", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.627, lon: 10.69 },
    { id: "rungholt", name: "Rungholt", q: 472, r: 167, type: "MYTHIC", faction: "WATTENMEER", size: 64,
      garrison: { ertrunkener: 24, wattjungfrau: 12, klabautermann: 8, blanker_hans: 1 }, special: "rungholt", desc: "Vor neun Jahren in der Groten Mandränke versunken. Bei Ebbe läuten unter dem Watt die Glocken.", lat: 54.56, lon: 8.8 },
    { id: "wismar", name: "Wismar", q: 1180, r: 418, type: "WORLDLY", faction: "HANSE", size: 32,
      garrison: { stadtwache: 16, armbrust: 12, balliste: 4 }, lat: 53.892, lon: 11.465 },
    { id: "rostock", name: "Rostock", q: 1355, r: 335, type: "WORLDLY", faction: "HANSE", size: 32,
      garrison: { stadtwache: 16, armbrust: 12, balliste: 4 }, lat: 54.088, lon: 12.14 },
    { id: "stralsund", name: "Stralsund", q: 1599, r: 238, type: "WORLDLY", faction: "HANSE", size: 32,
      garrison: { stadtwache: 16, armbrust: 12, balliste: 4 }, desc: "Vor einem Jahr hat sie Dänemark den Frieden diktiert.", lat: 54.309, lon: 13.081 },
    { id: "greifswald", name: "Greifswald", q: 1683, r: 316, type: "WORLDLY", faction: "HANSE", size: 16,
      garrison: { stadtwache: 12, armbrust: 8, bauer: 4 }, lat: 54.096, lon: 13.378 },
    { id: "anklam", name: "Anklam", q: 1772, r: 406, type: "VILLAGE", faction: "HANSE", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.856, lon: 13.69 },
    { id: "schwerin", name: "Schwerin", q: 1170, r: 521, type: "WORLDLY", faction: "MECKLENBURG", size: 64,
      garrison: { ritter: 12, stadtwache: 20, armbrust: 12, balliste: 4 }, desc: "Residenz der Herzöge von Mecklenburg.", lat: 53.629, lon: 11.414 },
    { id: "guestrow", name: "Güstrow", q: 1371, r: 449, type: "WORLDLY", faction: "MECKLENBURG", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, lat: 53.794, lon: 12.175 },
    { id: "doberan", name: "Kloster Doberan", q: 1293, r: 330, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, special: "doberan", desc: "Zisterzienser, Grablege der Mecklenburger Fürsten.", lat: 54.106, lon: 11.906 },
    { id: "parchim", name: "Parchim", q: 1290, r: 596, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.426, lon: 11.849 },
    { id: "waren", name: "Waren", q: 1512, r: 551, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.519, lon: 12.68 },
    { id: "neubrandenburg", name: "Neubrandenburg", q: 1666, r: 529, type: "WORLDLY", faction: "MECKLENBURG", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, lat: 53.557, lon: 13.261 },
    { id: "demmin", name: "Demmin", q: 1599, r: 395, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.905, lon: 13.043 },
    { id: "wolgast", name: "Wolgast", q: 1789, r: 327, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 54.053, lon: 13.774 },
    { id: "pasewalk", name: "Pasewalk", q: 1863, r: 537, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.506, lon: 13.99 },
    { id: "bergen_ruegen", name: "Bergen auf Rügen", q: 1688, r: 192, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 54.416, lon: 13.433 },
    { id: "barth", name: "Barth", q: 1504, r: 219, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 54.369, lon: 12.725 },
    { id: "gadebusch", name: "Gadebusch", q: 1090, r: 495, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.7, lon: 11.115 },
    { id: "hagenow", name: "Hagenow", q: 1113, r: 599, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.431, lon: 11.189 },
    { id: "boizenburg", name: "Boizenburg", q: 989, r: 621, type: "VILLAGE", faction: "MECKLENBURG", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.381, lon: 10.724 },
    { id: "arkona", name: "Kap Arkona", q: 1681, r: 89, type: "MYTHIC", faction: "SPREEWALD", size: 32,
      garrison: { lutki: 16, rusalka: 8, wassermann: 8, druide: 8 }, special: "arkona", desc: "Ruinen des Svantevit-Tempels. Die Ranen haben ihren Gott nie ganz vergessen.", lat: 54.677, lon: 13.433 },
    { id: "vineta", name: "Vineta", q: 1829, r: 318, type: "MYTHIC", faction: "WATTENMEER", size: 16,
      garrison: { ertrunkener: 12, wattjungfrau: 8, klabautermann: 4 }, special: "vineta", desc: "Die versunkene Stadt vor Usedom. Wer ihre Glocken hört, hört die Toten.", lat: 54.072, lon: 13.93 },
    { id: "prenzlau", name: "Prenzlau", q: 1835, r: 613, type: "WORLDLY", faction: "ASKANIER", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, lat: 53.316, lon: 13.862 },
    { id: "templin", name: "Templin", q: 1743, r: 696, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 53.118, lon: 13.502 },
    { id: "angermuende", name: "Angermünde", q: 1880, r: 728, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 53.016, lon: 13.997 },
    { id: "eberswalde", name: "Eberswalde", q: 1838, r: 802, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 52.833, lon: 13.82 },
    { id: "chorin", name: "Kloster Chorin", q: 1853, r: 779, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, lat: 52.89, lon: 13.883 },
    { id: "strausberg", name: "Strausberg", q: 1863, r: 900, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 52.579, lon: 13.884 },
    { id: "fuerstenwalde", name: "Fürstenwalde", q: 1919, r: 982, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, desc: "Bischofssitz von Lebus.", lat: 52.361, lon: 14.062 },
    { id: "neuruppin", name: "Neuruppin", q: 1559, r: 780, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 52.925, lon: 12.804 },
    { id: "wittstock", name: "Wittstock", q: 1467, r: 691, type: "VILLAGE", faction: "CLERGY", size: 16,
      garrison: { bauer: 12 }, lat: 53.163, lon: 12.484 },
    { id: "havelberg", name: "Havelberg", q: 1363, r: 827, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, desc: "Dom auf dem Berg über der Havel.", lat: 52.826, lon: 12.074 },
    { id: "perleberg", name: "Perleberg", q: 1300, r: 733, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 53.074, lon: 11.861 },
    { id: "brandenburg", name: "Brandenburg", q: 1503, r: 983, type: "WORLDLY", faction: "ASKANIER", size: 32,
      garrison: { ritter: 8, stadtwache: 12, armbrust: 8 }, desc: "Die alte Hauptstadt der Mark.", lat: 52.412, lon: 12.554 },
    { id: "lehnin", name: "Kloster Lehnin", q: 1557, r: 1017, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, special: "lehnin", desc: "Hauskloster der Askanier. Seine Weissagung kennt das Ende jedes Fürstenhauses.", lat: 52.32, lon: 12.745 },
    { id: "potsdam", name: "Potsdam", q: 1642, r: 982, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 52.4, lon: 13.06 },
    { id: "spandau", name: "Spandau", q: 1678, r: 927, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 52.535, lon: 13.205 },
    { id: "jueterbog", name: "Jüterbog", q: 1656, r: 1140, type: "VILLAGE", faction: "CLERGY", size: 16,
      garrison: { bauer: 12 }, lat: 51.993, lon: 13.073 },
    { id: "treuenbrietzen", name: "Treuenbrietzen", q: 1597, r: 1102, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 52.098, lon: 12.871 },
    { id: "luebben", name: "Lübben", q: 1885, r: 1148, type: "VILLAGE", faction: "WETTINER", size: 16,
      garrison: { bauer: 12 }, lat: 51.941, lon: 13.893 },
    { id: "luckau", name: "Luckau", q: 1836, r: 1186, type: "VILLAGE", faction: "WETTINER", size: 16,
      garrison: { bauer: 12 }, lat: 51.852, lon: 13.707 },
    { id: "spreewald", name: "Spreewald", q: 1920, r: 1174, type: "MYTHIC", faction: "SPREEWALD", size: 64,
      garrison: { wassermann: 12, rusalka: 12, lutki: 16, mittagsfrau: 8, irrlicht: 8, schlangenkoenig: 1 }, special: "spreewald", desc: "Hunderte Fließe im Erlenbruch. Hier herrscht der Schlangenkönig mit seiner Krone.", lat: 51.87, lon: 14.01 },
    { id: "herzberg", name: "Herzberg", q: 1708, r: 1256, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 51.691, lon: 13.234 },
    { id: "torgau", name: "Torgau", q: 1648, r: 1310, type: "VILLAGE", faction: "WETTINER", size: 16,
      garrison: { bauer: 12 }, lat: 51.561, lon: 13.006 },
    { id: "meissen", name: "Meißen", q: 1790, r: 1458, type: "WORLDLY", faction: "WETTINER", size: 32,
      garrison: { ritter: 8, stadtwache: 12, armbrust: 8 }, desc: "Burgberg der Markgrafen von Meißen.", lat: 51.163, lon: 13.473 },
    { id: "dresden", name: "Dresden", q: 1868, r: 1497, type: "WORLDLY", faction: "WETTINER", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, lat: 51.051, lon: 13.738 },
    { id: "dessau", name: "Dessau", q: 1429, r: 1212, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 51.833, lon: 12.243 },
    { id: "koethen", name: "Köthen", q: 1354, r: 1247, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 51.752, lon: 11.97 },
    { id: "bernburg", name: "Bernburg", q: 1289, r: 1232, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 51.795, lon: 11.738 },
    { id: "halle", name: "Halle", q: 1359, r: 1352, type: "WORLDLY", faction: "CLERGY", size: 32,
      garrison: { ritter: 8, stadtwache: 12, armbrust: 8 }, special: "halle_saline", desc: "Salzstadt des Erzbischofs von Magdeburg.", lat: 51.482, lon: 11.97 },
    { id: "merseburg", name: "Merseburg", q: 1368, r: 1402, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, special: "merseburg", desc: "Hier liegen die Merseburger Zaubersprüche.", lat: 51.355, lon: 11.993 },
    { id: "leipzig", name: "Leipzig", q: 1476, r: 1403, type: "WORLDLY", faction: "WETTINER", size: 64,
      garrison: { ritter: 12, stadtwache: 24, armbrust: 16, balliste: 4 }, desc: "Messestadt an der Kreuzung der Handelsstraßen.", lat: 51.34, lon: 12.375 },
    { id: "delitzsch", name: "Delitzsch", q: 1463, r: 1331, type: "VILLAGE", faction: "WETTINER", size: 16,
      garrison: { bauer: 12 }, lat: 51.526, lon: 12.342 },
    { id: "weissenfels", name: "Weißenfels", q: 1364, r: 1462, type: "VILLAGE", faction: "WETTINER", size: 16,
      garrison: { bauer: 12 }, lat: 51.2, lon: 11.969 },
    { id: "naumburg", name: "Naumburg", q: 1320, r: 1482, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, desc: "Dom mit den zwölf Stifterfiguren.", lat: 51.152, lon: 11.81 },
    { id: "eisleben", name: "Eisleben", q: 1240, r: 1338, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 51.528, lon: 11.548 },
    { id: "mansfeld", name: "Mansfeld", q: 1212, r: 1313, type: "WORLDLY", faction: "GRAFEN", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, special: "mansfeld_kupfer", desc: "Kupferschiefer, Stollen und Schlackenhalden.", lat: 51.594, lon: 11.454 },
    { id: "sangerhausen", name: "Sangerhausen", q: 1171, r: 1361, type: "VILLAGE", faction: "WETTINER", size: 16,
      garrison: { bauer: 12 }, lat: 51.473, lon: 11.3 },
    { id: "kyffhaeuser", name: "Kyffhäuser", q: 1118, r: 1386, type: "MYTHIC", faction: "WODAN", size: 64,
      garrison: { ritter: 16, sachsenkrieger: 16, wodansrabe: 16, zwergenkoenig: 1 }, special: "kyffhaeuser", desc: "Im Berg schläft Kaiser Friedrich am Steintisch. Sein Bart ist schon zweimal herumgewachsen.", lat: 51.413, lon: 11.108 },
    { id: "goslar", name: "Goslar", q: 922, r: 1198, type: "WORLDLY", faction: "HANSE", size: 32,
      garrison: { stadtwache: 16, armbrust: 12, balliste: 4 }, special: "rammelsberg", desc: "Kaiserpfalz und Silber aus dem Rammelsberg.", lat: 51.906, lon: 10.429 },
    { id: "halberstadt", name: "Halberstadt", q: 1095, r: 1198, type: "CHRISTIAN", faction: "CLERGY", size: 32,
      garrison: { moench: 12, priester: 8, kleriker: 8, stadtwache: 8, cherub: 2, ophan: 4 }, desc: "Bischofssitz am Nordrand des Harzes.", lat: 51.896, lon: 11.048 },
    { id: "quedlinburg", name: "Quedlinburg", q: 1122, r: 1240, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, special: "quedlinburg", desc: "Damenstift mit dem Domschatz der Ottonen.", lat: 51.789, lon: 11.141 },
    { id: "hexentanzplatz", name: "Hexentanzplatz", q: 1092, r: 1262, type: "MYTHIC", faction: "WITCHES", size: 32,
      garrison: { erbin: 1, hexe: 16, irrlicht: 8, heideschwester: 8 }, special: "hexentanzplatz", desc: "Felsplateau über dem Bodetal. In der Walpurgisnacht fliegen von hier die Hexen zum Brocken.", lat: 51.735, lon: 11.03 },
    { id: "teufelsmauer", name: "Teufelsmauer", q: 1076, r: 1239, type: "MYTHIC", faction: "WITCHES", size: 16,
      garrison: { erbin: 1, hexe: 8, schwarzer_hund: 8 }, special: "teufelsmauer", desc: "Der Teufel baute die Mauer, um sein Reich vom Gottes abzugrenzen.", lat: 51.795, lon: 10.975 },
    { id: "wernigerode", name: "Wernigerode", q: 1022, r: 1224, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 51.835, lon: 10.785 },
    { id: "nordhausen", name: "Nordhausen", q: 1028, r: 1353, type: "WORLDLY", faction: "HANSE", size: 16,
      garrison: { stadtwache: 12, armbrust: 8, bauer: 4 }, lat: 51.503, lon: 10.791 },
    { id: "osterode", name: "Osterode", q: 874, r: 1269, type: "VILLAGE", faction: "GUELPHS", size: 16,
      garrison: { bauer: 12 }, lat: 51.728, lon: 10.252 },
    { id: "iberg", name: "Zwergenlöcher am Iberg", q: 903, r: 1237, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16,
      garrison: { zwergenkoenig: 1, stadtwache: 8 }, special: "iberg", desc: "Tropfsteinhöhlen, in denen die Bergleute nachts Hämmern hören.", lat: 51.807, lon: 10.358 },
    { id: "hackelberg", name: "Hackelbergs Grab", q: 975, r: 1178, type: "MYTHIC", faction: "WODAN", size: 32,
      garrison: { hackelberg: 1, wilder_jaeger: 8, schwarzer_hund: 16, wodansrabe: 8 }, special: "hackelberg", desc: "Der Oberjägermeister, der lieber jagen als in den Himmel wollte. Seither reitet er mit der Wilden Jagd.", lat: 51.955, lon: 10.62 },
    { id: "gandersheim", name: "Stift Gandersheim", q: 810, r: 1214, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, lat: 51.87, lon: 10.026 },
    { id: "seesen", name: "Seesen", q: 853, r: 1205, type: "VILLAGE", faction: "GUELPHS", size: 16,
      garrison: { bauer: 12 }, lat: 51.891, lon: 10.179 },
    { id: "goettingen", name: "Göttingen", q: 787, r: 1345, type: "WORLDLY", faction: "GUELPHS", size: 32,
      garrison: { ritter: 8, stadtwache: 12, armbrust: 8 }, lat: 51.534, lon: 9.935 },
    { id: "northeim", name: "Northeim", q: 804, r: 1278, type: "VILLAGE", faction: "GUELPHS", size: 16,
      garrison: { bauer: 12 }, lat: 51.706, lon: 9.999 },
    { id: "einbeck", name: "Einbeck", q: 767, r: 1234, type: "WORLDLY", faction: "GUELPHS", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, desc: "Sein Bier trinkt man bis nach Lübeck.", lat: 51.818, lon: 9.868 },
    { id: "muenden", name: "Münden", q: 709, r: 1391, type: "VILLAGE", faction: "GUELPHS", size: 16,
      garrison: { bauer: 12 }, lat: 51.418, lon: 9.654 },
    { id: "kassel", name: "Kassel", q: 665, r: 1431, type: "WORLDLY", faction: "GRAFEN", size: 32,
      garrison: { ritter: 8, stadtwache: 12, armbrust: 8 }, desc: "Residenz der Landgrafen von Hessen.", lat: 51.315, lon: 9.497 },
    { id: "muehlhausen", name: "Mühlhausen", q: 935, r: 1470, type: "WORLDLY", faction: "WETTINER", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, lat: 51.208, lon: 10.453 },
    { id: "corvey", name: "Kloster Corvey", q: 639, r: 1251, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, special: "corvey", desc: "Reichsabtei mit einer Bibliothek aus karolingischer Zeit.", lat: 51.778, lon: 9.41 },
    { id: "alfeld", name: "Alfeld", q: 754, r: 1169, type: "VILLAGE", faction: "CLERGY", size: 16,
      garrison: { bauer: 12 }, lat: 51.986, lon: 9.826 },
    { id: "hildesheim", name: "Hildesheim", q: 788, r: 1105, type: "CHRISTIAN", faction: "CLERGY", size: 32,
      garrison: { moench: 12, priester: 8, kleriker: 8, stadtwache: 8, cherub: 2, ophan: 4 }, desc: "Bischofsstadt mit dem tausendjährigen Rosenstock.", lat: 52.15, lon: 9.951 },
    { id: "paderborn", name: "Paderborn", q: 456, r: 1275, type: "CHRISTIAN", faction: "CLERGY", size: 32,
      garrison: { moench: 12, priester: 8, kleriker: 8, stadtwache: 8, ophan: 4 }, lat: 51.719, lon: 8.754 },
    { id: "externsteine", name: "Externsteine", q: 502, r: 1216, type: "MYTHIC", faction: "WODAN", size: 32,
      garrison: { sachsenkrieger: 16, druide: 8, druidin: 8, wodansrabe: 8 }, special: "externsteine", desc: "Sandsteinfelsen im Teutoburger Wald. Ein uralter Ley-Knoten, den die Mönche nur übermalt haben.", lat: 51.869, lon: 8.918 },
    { id: "lemgo", name: "Lemgo", q: 497, r: 1154, type: "VILLAGE", faction: "HANSE", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 52.028, lon: 8.901 },
    { id: "herford", name: "Herford", q: 433, r: 1120, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, lat: 52.115, lon: 8.671 },
    { id: "bielefeld", name: "Bielefeld", q: 395, r: 1156, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 52.021, lon: 8.532 },
    { id: "minden", name: "Minden", q: 502, r: 1052, type: "CHRISTIAN", faction: "CLERGY", size: 32,
      garrison: { moench: 12, priester: 8, kleriker: 8, stadtwache: 8, ophan: 4 }, desc: "Bistum an der Weserpforte.", lat: 52.289, lon: 8.918 },
    { id: "stadthagen", name: "Stadthagen", q: 581, r: 1038, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 52.325, lon: 9.206 },
    { id: "rinteln", name: "Rinteln", q: 546, r: 1092, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 52.188, lon: 9.079 },
    { id: "osnabrueck", name: "Osnabrück", q: 262, r: 1055, type: "CHRISTIAN", faction: "CLERGY", size: 32,
      garrison: { moench: 12, priester: 8, kleriker: 8, stadtwache: 8, ophan: 4 }, lat: 52.279, lon: 8.047 },
    { id: "muenster", name: "Münster", q: 143, r: 1176, type: "CHRISTIAN", faction: "CLERGY", size: 32,
      garrison: { moench: 12, priester: 8, kleriker: 8, stadtwache: 8, ophan: 4 }, desc: "Fürstbistum, das größte im Westen.", lat: 51.962, lon: 7.626 },
    { id: "oldenburg", name: "Oldenburg", q: 312, r: 719, type: "WORLDLY", faction: "GRAFEN", size: 64,
      garrison: { ritter: 12, stadtwache: 20, armbrust: 16, balliste: 4 }, desc: "Sitz der Grafen von Oldenburg.", lat: 53.141, lon: 8.214 },
    { id: "delmenhorst", name: "Delmenhorst", q: 425, r: 755, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.051, lon: 8.632 },
    { id: "wildeshausen", name: "Wildeshausen", q: 370, r: 815, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 52.898, lon: 8.433 },
    { id: "pestrup", name: "Pestruper Gräberfeld", q: 378, r: 824, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16,
      garrison: { wode: 1, druide: 8, schwarzer_hund: 12 }, special: "pestrup", desc: "Fünfhundert Grabhügel in der Heide. Hier liegen mehr Knochen als in jeder Stadt.", lat: 52.875, lon: 8.46 },
    { id: "vechta", name: "Vechta", q: 329, r: 880, type: "VILLAGE", faction: "CLERGY", size: 16,
      garrison: { bauer: 12 }, lat: 52.729, lon: 8.286 },
    { id: "cloppenburg", name: "Cloppenburg", q: 264, r: 833, type: "VILLAGE", faction: "CLERGY", size: 16,
      garrison: { bauer: 12 }, lat: 52.847, lon: 8.045 },
    { id: "duemmer", name: "Dümmer-Moor", q: 341, r: 963, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16,
      garrison: { moorgeist: 12, irrlicht: 8 }, special: "duemmer", desc: "Weites Moor am See. Der Torf gibt seine Toten nicht her – es sei denn, man fragt richtig.", lat: 52.515, lon: 8.33 },
    { id: "diepholz", name: "Diepholz", q: 352, r: 928, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 52.607, lon: 8.37 },
    { id: "hoya", name: "Hoya", q: 562, r: 850, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 52.808, lon: 9.137 },
    { id: "aurich", name: "Aurich", q: 117, r: 587, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.471, lon: 7.483 },
    { id: "emden", name: "Emden", q: 42, r: 627, type: "WORLDLY", faction: "GRAFEN", size: 16,
      garrison: { ritter: 4, stadtwache: 8, bauer: 8 }, lat: 53.367, lon: 7.206 },
    { id: "jever", name: "Jever", q: 229, r: 549, type: "VILLAGE", faction: "GRAFEN", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.574, lon: 7.898 },
    { id: "stade", name: "Stade", q: 652, r: 541, type: "WORLDLY", faction: "HANSE", size: 16,
      garrison: { stadtwache: 12, armbrust: 8, bauer: 4 }, lat: 53.6, lon: 9.476 },
    { id: "otterndorf", name: "Otterndorf", q: 498, r: 460, type: "VILLAGE", faction: "HANSE", size: 16,
      garrison: { bauer: 12, armbrust: 4 }, lat: 53.809, lon: 8.899 },
    { id: "sieben_steinhaeuser", name: "Sieben Steinhäuser", q: 760, r: 833, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16,
      garrison: { druide: 8, druidin: 4 }, special: "steinhaeuser", desc: "Fünf Großsteingräber im Wald. Die Druiden behaupten, es seien einmal sieben gewesen.", lat: 52.85, lon: 9.865 },
    { id: "oldendorf", name: "Oldendorfer Totenstatt", q: 879, r: 714, type: "MYTHIC", faction: "HEATHSPIRITS", size: 64,
      garrison: { heidekoenigin: 1, heideschwester: 16, druidin: 12, druide: 8 }, special: "heidekoenigin", desc: "Hünenbetten im Luhetal. Hier hält die Heidekönigin Hof.", lat: 53.15, lon: 10.31 },
    { id: "stendal", name: "Stendal", q: 1308, r: 916, type: "WORLDLY", faction: "HANSE", size: 16,
      garrison: { stadtwache: 12, armbrust: 8, bauer: 4 }, lat: 52.604, lon: 11.858 },
    { id: "osterburg", name: "Osterburg", q: 1276, r: 846, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 52.787, lon: 11.753 },
    { id: "arendsee", name: "Arendsee", q: 1199, r: 808, type: "MYTHIC", faction: "HEATHSPIRITS", size: 16,
      garrison: { erbin: 1, moorgeist: 8, irrlicht: 8 }, special: "arendsee", desc: "Im See versank eine Burg samt ihrer Besatzung. Manchmal steigen Blasen auf, als atme jemand.", lat: 52.888, lon: 11.478 },
    { id: "kloetze", name: "Klötze", q: 1117, r: 913, type: "VILLAGE", faction: "ASKANIER", size: 16,
      garrison: { bauer: 12 }, lat: 52.627, lon: 11.164 },
    { id: "gifhorn", name: "Gifhorn", q: 950, r: 974, type: "VILLAGE", faction: "GUELPHS", size: 16,
      garrison: { bauer: 12 }, lat: 52.481, lon: 10.547 },
    { id: "fallersleben", name: "Fallersleben", q: 998, r: 997, type: "VILLAGE", faction: "GUELPHS", size: 16,
      garrison: { bauer: 12 }, lat: 52.418, lon: 10.722 },
    { id: "helmstedt", name: "Helmstedt", q: 1080, r: 1070, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, lat: 52.228, lon: 11.01 },
    { id: "koenigslutter", name: "Königslutter", q: 1027, r: 1061, type: "CHRISTIAN", faction: "CLERGY", size: 16,
      garrison: { moench: 8, priester: 4, kleriker: 4 }, desc: "Kaiserdom über dem Grab Lothars III.", lat: 52.251, lon: 10.818 }
  ],

  // ---------------------------------------------------------------------------
  // Buildings on battlefields (first proposal).
  // tiles: each tile is a path of direction steps from the anchor (0=N, 1=NE, 2=SE, 3=S, 4=SW, 5=NW);
  //        [] is the anchor itself. The whole shape is rotated by a random multiple of 60 degrees.
  // floor: floor type inside. doors: open edges to the outside. windows: outer walls that become
  // WALL_TRANSPARENT (block movement and melee, not sight or missiles). wall: edge type of the outer walls.
  // ---------------------------------------------------------------------------
  buildings: {
    // size: tiles across and along the ridge. doors: [wall, place along it 0..1]; walls f front, b back (gables), l left, r right.
    // Models: tools/houses_battle.py (reads this table, one line of JSON each). low: wall that stays while the roof is taken off.
    hut: {"name": "Kate", "size": [2, 2], "floor": "WOOD_FLOOR", "doors": [["l", 0.5]], "windows": 0, "low": "lime"},
    house: {"name": "Haus", "size": [2, 3], "floor": "WOOD_FLOOR", "doors": [["l", 0.5]], "windows": 1, "low": "lime"},
    longhouse: {"name": "Langhaus", "size": [2, 4], "floor": "WOOD_FLOOR", "doors": [["f", 0.5], ["l", 0.625]], "windows": 1, "low": "lime"},
    manor: {"name": "Gutshof", "size": [3, 4], "floor": "STONE_FLOOR", "doors": [["l", 0.375], ["r", 0.625]], "windows": 2, "low": "lime"},
    hall: {"name": "Gildehalle", "size": [3, 5], "floor": "STONE_FLOOR", "doors": [["f", 0.5], ["l", 0.7]], "windows": 2, "low": "brick"},
    chapel: {"name": "Kapelle", "size": [2, 3], "floor": "STONE_FLOOR", "doors": [["f", 0.5]], "windows": 1, "low": "brick"},
    church: {"name": "Kirche", "size": [3, 6], "floor": "STONE_FLOOR", "doors": [["f", 0.5], ["l", 0.5833]], "windows": 2, "low": "brick"},
    barn: {"name": "Scheune", "size": [3, 4], "floor": "WOOD_FLOOR", "doors": [["f", 0.5], ["b", 0.5]], "windows": 0, "low": "wood"},
    smithy: {"name": "Schmiede", "size": [2, 3], "floor": "STONE_FLOOR", "doors": [["l", 0.5]], "windows": 1, "low": "field"},
    inn: {"name": "Krug", "size": [3, 4], "floor": "WOOD_FLOOR", "doors": [["l", 0.375], ["f", 0.5]], "windows": 2, "low": "lime"},
    granary: {"name": "Kornspeicher", "size": [2, 3], "floor": "WOOD_FLOOR", "doors": [["f", 0.5]], "windows": 0, "low": "wood"},
    cloister: {"name": "Kreuzgang", "size": [3, 5], "floor": "STONE_FLOOR", "doors": [["l", 0.3], ["r", 0.7]], "windows": 3, "low": "brick"},
    tower: {"name": "Wachturm", "size": [1, 1], "floor": "STONE_FLOOR", "doors": [["f", 0.5]], "windows": 0, "low": "wood", "wall": "WALL_TRANSPARENT", "open": true},
    // Closed blocks: no door, a solid obstacle to walk around.
    keep: {"name": "Bergfried", "size": [3, 3], "floor": "STONE_FLOOR", "doors": [], "windows": 0},
    stonetower: {"name": "Steinturm", "size": [1, 1], "floor": "STONE_FLOOR", "doors": [], "windows": 0}
  },
  // Which buildings appear where. count = fixed number, countPer16 = per 16 tiles of field edge.
  // first: placed before the random mix. mix: [building, weight].
  buildingSets: {
    VILLAGE:   { count: 5, fences: 3, mix: [["hut", 3], ["house", 3], ["longhouse", 2], ["barn", 2], ["smithy", 1], ["granary", 1], ["chapel", 1]] },
    WORLDLY:   { countPer16: 5, max: 9, fencesPer16: 2, mix: [["house", 4], ["longhouse", 2], ["manor", 2], ["hall", 2], ["tower", 1], ["hut", 1], ["inn", 2], ["smithy", 2], ["granary", 1], ["keep", 1], ["stonetower", 2]],
                 // Fields of at least this size get a city wall with walkway, towers and closed gates;
                 // smaller towns a palisade with open gaps.
                 cityWallMinSize: 32, cityWallRadius: 9, gates: 4, palisadeRadius: 6, palisadeGaps: 3 },
    CHRISTIAN: { countPer16: 4, max: 8, fencesPer16: 2, first: "church", mix: [["house", 3], ["hut", 2], ["longhouse", 1], ["chapel", 1], ["cloister", 2], ["barn", 1], ["stonetower", 1]],
                 holyRadius: 3, graveyardRadius: 2 }
  },

  // ---------------------------------------------------------------------------
  // Campaign economy
  // ---------------------------------------------------------------------------
  // Bone amounts are scaled x60 against the first proposal (30 bones per kill); costs scaled alike.
  economy: {
    startResources: { corpses: 24, bones: 960, souls: 0, knowledge: 0 },   // x4 with the stack system (knowledge unchanged)
    startArmy: ["lich", ...Array(12).fill("ghul"), ...Array(8).fill("skelett")],
    commandLimitBase: 300,             // the Lich as leader grants this (x4 with the stack system)
    commandLimitPerMythicNode: 60,     // each conquered MYTHIC node raises the limit
    corpsesPerKill: 1,                 // multiplied by corpse quality, summed, rounded down at battle end
    bonesPerKill: 30,                  // independent of quality (a skeleton yields its bones either way)
    soulsPerSoulKill: 1,               // extra souls when the killing blow was SOUL damage
    travelTilesPerDay: 39,
    // The Lich draws strength from his army (per command point in use at battle start; all command numbers x5 since 28.12.2026) and grows
    // with every place he has conquered (start army 136 points: +82 HP, +7 damage, +27 soul shield).
    // 18.11.2026 weaker again (was 6/0.5/2 per command point and per conquest): a fallen Lich now
    // rises after the battle if any undead survive.
    lichArmyBonus: { hpPerCommand: 0.6, damagePerCommand: 0.05, shieldPerCommand: 0.2,
                     hpPerConquest: 2, damagePerConquest: 0.25, shieldPerConquest: 0.5 },
    lichDeathDays: 3,                  // days lost when the Lich falls (phylactery level 2/3 shortens it, see buildings)
    // Loot for conquering a node, by type and size.
    nodeRewards: {
      // Materials x4 with the stack system; knowledge unchanged.
      MYTHIC:    { 16: { knowledge: 3, souls: 8, corpses: 4 }, 32: { knowledge: 4, souls: 12, corpses: 8 }, 64: { knowledge: 6, souls: 16, corpses: 12 } },
      WORLDLY:   { 16: { corpses: 16, bones: 720 },          32: { corpses: 32, bones: 1200 },         64: { corpses: 56, bones: 1920 } },
      // Monasteries keep books: conquering a christian place grants knowledge.
      CHRISTIAN: { 16: { corpses: 8, knowledge: 1 },         32: { corpses: 12, knowledge: 2 },        64: { corpses: 20, knowledge: 3 } },
      VILLAGE:   { 16: { corpses: 8, bones: 240 } }
    },
    // After a won battle every survivor regains this share of its max HP (rounded up).
    postBattleHealShare: 0.25
  },

  // Enemy stacks: a garrison type may be split into several stacks (like Heroes of Might and Magic).
  // maxStacks needs at least fullStacksFromTypes different types; with fewer types the limit is
  // stacksPerTypeFew per type. A stack is only split while every part keeps minStackSize units.
  stacks: { maxStacks: 8, maxPerType: 3, fullStacksFromTypes: 4, stacksPerTypeFew: 2, minStackSize: 4 },

  // Afflictions: optional rules for a harder campaign, chosen at its start (Glory). Each adds glory to the victory.
  afflictions: {
    levy:     { name: "Volle Rüstkammern", glory: 3, threat: 25, text: "Die Lebenden sind bewaffnet, als wäre ihre Bedrohung 25 Punkte höher." },
    bells:    { name: "Wache Glocken", glory: 2, relief: 1, reliefShare: 0.7, text: "Wer zur Glocke rennt, ist doppelt so schnell. Läutet sie, kommt der Entsatz schon nach einer Runde und fast doppelt so stark." },
    hallowed: { name: "Geweihte Erde", glory: 2, radius: 2, text: "Um jede Kirche und Kapelle liegt geweihter Boden, in Klöstern reicht er weiter." },
    lean:     { name: "Magere Ernte", glory: 3, corpses: 0.75, text: "Ein Viertel weniger Leichen aus Kämpfen." },
    nights:   { name: "Kurze Nächte", glory: 1, from: 23, to: 3, text: "Die Nacht dauert nur noch von 23 bis 3 Uhr." },
    vengeful: { name: "Rachsüchtige Trupps", glory: 3, radius: 25, chance: 1.5, text: "Trupps ziehen öfter aus und fürchten die Nähe des Lichs nicht mehr." },
    unhealed: { name: "Kaltes Grab", glory: 2, text: "Das Hügelgrab heilt niemanden. Neue Kraft gibt es nur nach Siegen." },
    brittle:  { name: "Brüchiges Phylakterium", glory: 4, text: "Fällt der Lich, steht er nicht wieder auf. Er erwacht Tage später im Hügelgrab, und das Heer wartet verwaist am Ort des Kampfes." },
    hasty:    { name: "Eiliger Orden", glory: 2, era: 1471, startDay: 3, cooldown: 10, text: "Der Orden vom Grabe jagt von Anfang an und gönnt kaum eine Pause." }
  },
  // Glory: earned over all campaigns, kept outside the saves. Ranks unlock companions for the start (same strength as the usual ones).
  glory: {
    victory: 15, perRound: 5, pantheon: 2, order: 4, name: 2,
    ranks: [
      { from: 0,  name: "Namenloser", text: "Niemand schreibt über ihn. Die Pfarrer halten das leere Dorf für ein Werk der Pest." },
      { from: 6,  name: "Grabherr", escort: "moor", text: "Ein Mönch in Ebstorf notiert am Rand einer Rechnung: „Es gehen wieder welche um, und einer führt sie.“" },
      { from: 15, name: "Heideschreck", escort: "bows", text: "In Lüneburg singen die Kinder einen Abzählreim. Wer übrig bleibt, ist der Knochenmann." },
      { from: 30, name: "Totenfürst", escort: "shades", text: "Der Rat von Lübeck lässt ein Bild von ihm malen. Der Maler hat ihn nie gesehen und trifft ihn doch genau." },
      { from: 50, name: "Herr der grauen Heide", escort: "riders", text: "Kaufleute nehmen den Umweg über See. Auf ihren Karten steht südlich der Elbe nur noch ein Wort: grau." },
      { from: 80, name: "Geißel des Nordens", escort: "old", text: "Man zählt die Jahre nicht mehr nach Christi Geburt, sondern danach, wie lange er schon schläft." }
    ],
    escorts: {
      usual:  { name: "Ghule und Skelette", army: { ghul: 12, skelett: 8 } },
      moor:   { name: "Moorgefolge", army: { moorleiche: 5, wasserleiche: 3, zombie: 6 } },
      bows:   { name: "Schützengefolge", army: { skelett: 14, bogner: 7, knochenschuetze: 3 } },
      shades: { name: "Schattengefolge", army: { nachzehrer: 5, geist: 3, leichenhund: 5 } },
      riders: { name: "Reitergefolge", army: { knochenreiter: 7, leichenhund: 9 } },
      old:    { name: "Altes Gefolge", army: { todesritter: 3, gruftwaechter: 3, skelett: 6 } }
    }
  },

  // Random encounters while travelling. Every unconquered place the army passes (within
  // passRadius tiles of the road) adds danger; each travel day rolls
  // chance = baseChance + chancePerDanger * danger (capped). The enemies come from the most
  // dangerous place passed; their number grows with the danger. At most one per journey.
  encounters: { baseChance: 0.03, chancePerDanger: 0.04, maxChance: 0.6, passRadius: 30,
                danger: { VILLAGE: 0.5, 16: 1, 32: 2, 64: 3 }, unitsBase: 8, unitsPerDanger: 6, maxUnits: 64, size: 16,
                // Strength of an ambush as a share of the army (Arms.fitAmbush); the enemy strikes first, so more than 0.8 is deadly.
                minShare: 0.42, maxShare: 0.84, maxPerType: 160 },

  // The living arm themselves (Arms): with the threat of its faction a share of every type moves up to a better armed one.
  // steps: from which threat on, where it is complete, largest share. The number of men stays the same.
  arms: {
    steps: { light: { from: 0, full: 0.8, max: 1 }, heavy: { from: 0.3, full: 1, max: 0.7 } },
    ladder: {
      bauer: { to: "stadtwache", kind: "light" }, stadtwache: { to: "ritter", kind: "heavy" },
      kleriker: { to: "moench", kind: "light" }, heideschwester: { to: "moench", kind: "light" }, moench: { to: "ophan", kind: "heavy" },
      druide: { to: "hexe", kind: "light" }, hexe: { to: "druidin", kind: "heavy" }, irrlicht: { to: "moorgeist", kind: "heavy" },
      wodansrabe: { to: "sachsenkrieger", kind: "light" }, sachsenkrieger: { to: "wilder_jaeger", kind: "heavy" },
      lutki: { to: "wassermann", kind: "light" }, wassermann: { to: "mittagsfrau", kind: "heavy" },
      ertrunkener: { to: "klabautermann", kind: "light" }, klabautermann: { to: "wattjungfrau", kind: "heavy" }
    }
  },

  // Buildings in the barrow (from design/data/DT_Buildings.csv, scaled to the game economy:
  // corpses x1.5, bones x60). levels[0] is level 1. A unit needs a building level that
  // produces it (plus its knowledge / pantheon condition). Construction runs one at a time
  // and continues while the army travels. start: level built at the beginning (0 = none).
  baseBuildings: {
    phylactery:    { name: "Phylakterium", start: 1, levels: [
      { text: "Herz des Lichs. Kehrt nach dem Tod in 3 Tagen zurück." },
      { cost: { corpses: 30, bones: 1200, souls: 5 }, days: 3, lichDeathDays: 2, text: "Rückkehr nach dem Tod in 2 Tagen." },
      { cost: { corpses: 60, bones: 2400, souls: 10 }, days: 5, lichDeathDays: 1, text: "Rückkehr nach dem Tod in 1 Tag." } ] },
    boneWorkshop:  { name: "Knochenwerkstatt", start: 1, levels: [
      { produces: ["skelett", "bogner", "schleuderer", "knochentrommler", "knochenhexer"], text: "Grundwerkstatt." },
      { cost: { corpses: 15, bones: 600 }, days: 2, produces: ["knochenschuetze", "knochenreiter"], text: "Feinere Knochenarbeit." },
      { cost: { corpses: 30, bones: 1800, souls: 2 }, days: 4, produces: ["knochenballiste", "knochendrache"], text: "Große Gestelle." } ] },
    corpsePit:     { name: "Leichengrube", start: 1, levels: [
      { produces: ["zombie", "ghul", "leichenhund", "nachzehrer"], text: "Grube der Frischtoten." },
      { cost: { corpses: 24, bones: 600 }, days: 2, produces: ["moorleiche", "wasserleiche", "gruftwaechter"], text: "Tiefere, nasse Gruben." },
      { cost: { corpses: 45, bones: 1200, souls: 5 }, days: 4, produces: ["fleischriese"], text: "Nähstube der Toten." } ] },
    soulKennel:    { name: "Seelenzwinger", start: 0, levels: [
      { cost: { corpses: 15, bones: 600, souls: 3 }, days: 2, produces: ["geist"], command: 60, text: "Seelen binden. +60 Kommando." },
      { cost: { corpses: 30, bones: 1200, souls: 6 }, days: 3, produces: ["totenlicht"], command: 60, text: "+60 Kommando." },
      { cost: { corpses: 60, bones: 2400, souls: 12 }, days: 5, command: 60, text: "+60 Kommando." } ] },
    deadHall:      { name: "Totenhalle", start: 0, levels: [
      { cost: { corpses: 24, bones: 1200, souls: 3 }, days: 3, produces: ["todesritter", "nekromant", "nachtvogt", "seuchenvogt"], text: "Halle der Anführer: erlaubt Expeditionen." },
      { cost: { corpses: 36, bones: 1800, souls: 6 }, days: 4, produces: ["gefallene_schwester", "grabdruidin", "totenjaeger", "gruftfuerst"], text: "Halle der Gefallenen." } ] },
    knowledgeAltar: { name: "Wissensaltar", start: 0, levels: [
      { cost: { corpses: 8, bones: 300 }, days: 1, unlocksVariants: true, text: "Wandelt erbeutetes Wissen in Erkenntnis: nötig für alle Untoten aus gestürzten Pantheons." } ] },
    boneForge:     { name: "Knochenschmiede", start: 0, requiresNode: "iberg", requiresBuilding: { boneWorkshop: 1 }, levels: [
      { cost: { corpses: 30, bones: 1800, souls: 4 }, days: 3, deathKnightShield: 2, text: "Zwergenschmiede: die schwersten Krieger der Toten tragen +2 Seelenschild." } ] },
    heathAltar:    { name: "Heidealtar", start: 0, requiresPantheon: "heide", requiresBuilding: { knowledgeAltar: 1 }, levels: [
      { cost: { corpses: 45, bones: 1200, souls: 10 }, days: 5, heathHeal: 2, text: "Eigene Untote heilen auf Heide-Feldern 2 LP pro Runde." } ] }
  },

  // Upgrades bought in the barrow buildings: permanent buffs for groups of undead (battle values).
  // building/level: needed building stage. Effects: hpPct, damagePct (shares), shield (per creature),
  // mr, ini (flat), lichHp/lichDamage (flat, the Lich only).
  unitGroups: {
    bone: ["skelett", "bogner", "schleuderer", "knochenschuetze", "knochenballiste", "knochendrache", "huenenkoenig", "knochentrommler", "knochenhexer", "knochenreiter"],
    flesh: ["ghul", "zombie", "leichenhund", "moorleiche", "wasserleiche", "fleischriese", "nachzehrer", "gruftwaechter"],
    spirit: ["geist", "totenlicht"],
    leaders: ["todesritter", "nekromant", "gefallene_schwester", "grabdruidin", "totenjaeger", "reiterfuerst", "huenenkoenig", "widukind", "ratsherr", "nachtvogt", "seuchenvogt", "gruftfuerst"],
    ranged: ["bogner", "schleuderer", "knochenschuetze", "knochenballiste"],
    all: "*"
  },
  // Research: every slot is a question with two answers, only one of them holds (slot). Researching
  // takes 1 + level days (one at a time) and goes on while the army is away; changing one's mind
  // costs again. Effects per group: hpPct, damagePct (shares), shield (per creature), mr, ini, move,
  // range, noise, scent (flat), trait (TRAIT_INFO), lichHp/lichDamage/lichShield (the Lich only);
  // fx = campaign effects (Campaign.effects()).
  researchSlots: {
    bw1: "Wie werden die Knochen bearbeitet?", bw2: "Wie wird das Gerippe gebaut?", bw3: "Was verbessert die Schützen?",
    cp1: "Womit werden die Leichen behandelt?", cp2: "Wie kämpft das Fleisch?", cp3: "Wie wird genäht?",
    sk1: "Woran hängen die Seelen?", sk2: "Was treibt die Geister?",
    dh1: "Wofür steht die Halle?", dh2: "Wie wird das Heer gedrillt?",
    ka1: "Was wird aus den Schriften gelernt?", ka2: "Was verraten die Schriften über das Land?", ph1: "Was nährt das Phylakterium?", ph2: "Wonach greift der Lich?"
  },
  upgrades: [
    { id: "sharpBones",  slot: "bw1", building: "boneWorkshop", level: 1, name: "Geschärfte Knochen", group: "bone", damagePct: 0.2, cost: { bones: 1500 }, noise: 1, price: "Sie klirren, Lautstärke +1.", text: "Knochen-Untote +20 % Schaden." },
    { id: "wrappedBones", slot: "bw1", building: "boneWorkshop", level: 1, name: "Umwickelte Knochen", group: "bone", noise: -1, cost: { bones: 900, corpses: 8 }, text: "Knochen-Untote klappern nicht mehr: Lautstärke −1." },
    { id: "bracedJoints", slot: "bw2", building: "boneWorkshop", level: 2, name: "Verstrebte Gelenke", group: "bone", hpPct: 0.25, cost: { bones: 2400, corpses: 10 }, noise: 1, price: "Eisen auf Knochen, Lautstärke +1.", text: "Knochen-Untote +25 % Lebenspunkte." },
    { id: "lightFrames", slot: "bw2", building: "boneWorkshop", level: 2, name: "Leichte Gerippe", group: "bone", move: 1, cost: { bones: 2400, souls: 2 }, hpPct: -0.05, price: "−5 % Lebenspunkte.", text: "Knochen-Untote +1 Bewegung." },
    { id: "boneSights",  slot: "bw3", building: "boneWorkshop", level: 3, name: "Knochenvisiere", group: "ranged", damagePct: 0.2, ini: 1, cost: { bones: 3600, souls: 4 }, text: "Fernkämpfer +20 % Schaden, +1 Initiative." },
    { id: "longSinews",  slot: "bw3", building: "boneWorkshop", level: 3, name: "Lange Sehnen", group: "ranged", range: 1, cost: { bones: 3600, corpses: 20 }, text: "Fernkämpfer +1 Reichweite." },
    { id: "limePitch",   slot: "cp1", building: "corpsePit", level: 1, name: "Kalk und Pech", group: "flesh", hpPct: 0.25, cost: { corpses: 30 }, scent: 1, price: "Das Pech riecht weit, Geruch +1.", text: "Fleisch-Untote +25 % Lebenspunkte." },
    { id: "embalmed",    slot: "cp1", building: "corpsePit", level: 1, name: "Einbalsamiert", group: "flesh", scent: -2, cost: { corpses: 24, bones: 600 }, text: "Fleisch-Untote stinken kaum noch: Geruch −2." },
    { id: "rotBite",     slot: "cp2", building: "corpsePit", level: 2, name: "Fäulnisbiss", group: "flesh", damagePct: 0.25, cost: { corpses: 45, bones: 900 }, scent: 2, price: "Sie faulen schneller, Geruch +2.", text: "Fleisch-Untote +25 % Schaden." },
    { id: "packInstinct", slot: "cp2", building: "corpsePit", level: 2, name: "Rudeltrieb", group: "flesh", trait: "SWARM", cost: { corpses: 60 }, noise: 3, price: "Das Rudel heult, Lautstärke +3.", text: "Fleisch-Untote kämpfen als Schwarm: +2 % Schaden je Kreatur über 10 im Stapel (höchstens +40 %)." },
    { id: "stitched",    slot: "cp3", building: "corpsePit", level: 3, name: "Doppelte Nähte", group: "flesh", shield: 2, hpPct: 0.1, cost: { corpses: 75, souls: 6 }, text: "Fleisch-Untote +10 % LP und +2 Seelenschild je Kreatur." },
    { id: "rampantFlesh", slot: "cp3", building: "corpsePit", level: 3, name: "Wucherndes Fleisch", group: "flesh", trait: "REGEN", cost: { corpses: 90, souls: 4 }, scent: 1, price: "Offenes Fleisch, Geruch +1.", text: "Fleisch-Untote sind zäh: heilen jeden Zug 10 % ihrer Lebenspunkte." },
    { id: "soulBind",    slot: "sk1", building: "soulKennel", level: 1, name: "Seelenbindung", group: "spirit", shield: 3, cost: { souls: 8 }, text: "Geister +3 Seelenschild je Kreatur." },
    { id: "hungrySouls", slot: "sk1", building: "soulKennel", level: 1, name: "Hungrige Seelen", group: "spirit", damagePct: 0.25, cost: { souls: 8 }, shield: -1, price: "−1 Seelenschild je Kreatur.", text: "Geister +25 % Schaden." },
    { id: "coldFlame",   slot: "sk2", building: "soulKennel", level: 2, name: "Kalte Flamme", group: "spirit", ini: 1, damagePct: 0.15, cost: { souls: 14 }, text: "Geister +1 Initiative, +15 % Schaden." },
    { id: "graveChill",  slot: "sk2", building: "soulKennel", level: 2, name: "Grabeskälte", group: "spirit", trait: "ASSASSIN", cost: { souls: 16 }, text: "Geister werden Meuchler: Überraschungsschlag +100 % statt +25 %." },
    { id: "deadBanner",  slot: "dh1", building: "deadHall", level: 1, name: "Banner der Toten", group: "leaders", hpPct: 0.25, damagePct: 0.15, cost: { corpses: 30, bones: 1500, souls: 4 }, noise: 1, price: "Hörner und Trommeln, Lautstärke +1.", text: "Anführer und Elite +25 % LP, +15 % Schaden." },
    { id: "lifeGuard",   slot: "dh1", building: "deadHall", level: 1, name: "Leibgarde", group: "leaders", shield: 6, cost: { corpses: 30, bones: 1500, souls: 4 }, text: "Anführer und Elite +6 Seelenschild je Kreatur." },
    { id: "ironDiscipline", slot: "dh2", building: "deadHall", level: 2, name: "Eiserne Zucht", group: "all", mr: 1, cost: { bones: 3000, souls: 10 }, text: "Alle Untoten +1 Magieresistenz." },
    { id: "forcedMarch", slot: "dh2", building: "deadHall", level: 2, name: "Gewaltmarsch", group: "all", ini: 1, cost: { bones: 3000, souls: 10 }, noise: 1, price: "Stampfende Schritte, Lautstärke +1.", text: "Alle Untoten +1 Initiative." },
    { id: "forbidden",   slot: "ka1", building: "knowledgeAltar", level: 1, name: "Verbotene Schriften", group: "all", damagePct: 0.1, cost: { souls: 12, corpses: 20 }, fx: { scentPct: 0.25 }, price: "Verwesung folgt den Worten, der Leichengeruch trägt 25 % weiter.", text: "Alle Untoten +10 % Schaden." },
    { id: "anatomy",     slot: "ka1", building: "knowledgeAltar", level: 1, name: "Anatomie der Lebenden", group: "all", fx: { surprisePct: 0.25 }, cost: { souls: 8, corpses: 30 }, text: "Die Toten wissen, wo es weh tut: Überraschungsschläge +25 %." },
    { id: "windLore",    slot: "ka2", building: "knowledgeAltar", level: 1, name: "Windkunde", group: "all", fx: { attackPlan: 1 }, cost: { souls: 4, corpses: 12 }, text: "Vor jedem Angriff seht ihr den Wind und wählt die Seite, von der die Toten kommen. Beim Rekrutieren seht ihr Lautstärke und Geruch jeder Einheit." },
    { id: "roadLore",    slot: "ka2", building: "knowledgeAltar", level: 1, name: "Wegekunde", group: "all", fx: { travelPct: 0.15 }, cost: { souls: 4, corpses: 12 }, text: "Die Armee reist 15 % schneller." },
    { id: "soulAnchor",  slot: "ph1", building: "phylactery", level: 1, name: "Seelenanker", group: "lich", lichHp: 40, cost: { souls: 6, corpses: 20 }, text: "Der Lich +40 Lebenspunkte." },
    { id: "soulWell",    slot: "ph1", building: "phylactery", level: 1, name: "Seelenquell", group: "lich", fx: { energy: 2 }, cost: { souls: 8, corpses: 10 }, text: "Lich und Zauberer +2 Energie." },
    { id: "crownOfDust", slot: "ph2", building: "phylactery", level: 2, name: "Krone aus Staub", group: "lich", lichDamage: 8, lichShield: 20, cost: { souls: 15, bones: 3000 }, text: "Der Lich +8 Schaden, +20 Seelenschild." },
    { id: "rulersWill",  slot: "ph2", building: "phylactery", level: 2, name: "Herrscherwille", group: "lich", fx: { commandLimit: 50 }, cost: { souls: 15, bones: 3000 }, text: "+50 Kommando." }
  ],

  // Skill tree of the Lich: six paths (playstyles), four steps each, learned in order.
  // Points: 1 + floor(sqrt(2 x conquered places)). fx is added to Campaign.effects().
  skills: {
    schatten: { name: "Schatten", icon: "☾", text: "Anschleichen, Überraschung, lautlose Siege.", steps: [
      { id: "sh1", name: "Windlesen", text: "Vor jedem Angriff seht ihr den Wind und wählt die Seite, von der die Toten kommen. Beim Rekrutieren seht ihr Lautstärke und Geruch jeder Einheit.", fx: { attackPlan: 1 } },
      { id: "sh2", name: "Leiser Tritt", text: "Alle Untoten sind leiser (Lautstärke −1), der Leichengeruch trägt nur halb so weit.", fx: { noise: -1, scentPct: -0.5 } },
      { id: "sh3", name: "Meuchelkunst", text: "Überraschungsschläge +50 % Schaden.", fx: { surprisePct: 0.5 } },
      { id: "sh4", name: "Nachtmantel", text: "Wachen sehen 1 Feld weniger weit; die leise Gangart reicht 1 Feld weiter.", fx: { sightCut: 1, sneakMove: 1 } } ] },
    flut: { name: "Flut", icon: "☠", text: "Masse statt Klasse: mehr Kommando, stärkere Billige.", steps: [
      { id: "fl1", name: "Offene Gräber", text: "+50 Kommando.", fx: { commandLimit: 50 } },
      { id: "fl2", name: "Reiche Ernte", text: "+25 % Leichen und Knochen aus Kämpfen.", fx: { lootCorpsesPct: 0.25, lootBonesPct: 0.25 } },
      { id: "fl3", name: "Wimmelnde Flut", text: "Billige Untote (Skelett, Zombie, Ghul …) +15 % Schaden und Lebenspunkte.", fx: { fodderDamagePct: 0.15, fodderHpPct: 0.15 } },
      { id: "fl4", name: "Endloser Zug", text: "+100 Kommando.", fx: { commandLimit: 100 } } ] },
    auslese: { name: "Auslese", icon: "♛", text: "Klasse statt Masse: wenige, überlegene Krieger.", steps: [
      { id: "au1", name: "Gehärtet", text: "Krieger und Maschinen +15 % Lebenspunkte.", fx: { eliteHpPct: 0.15 } },
      { id: "au2", name: "Geschärft", text: "Krieger und Maschinen +15 % Schaden.", fx: { eliteDamagePct: 0.15 } },
      { id: "au3", name: "Seelenpanzer", text: "Krieger und Maschinen +3 Seelenschild je Kreatur.", fx: { eliteShield: 3 } },
      { id: "au4", name: "Auserwählte", text: "Krieger und Maschinen noch einmal +20 % Lebenspunkte und Schaden.", fx: { eliteHpPct: 0.2, eliteDamagePct: 0.2 } } ] },
    hexerei: { name: "Hexerei", icon: "✦", text: "Aktive Fähigkeiten: mehr Energie, mehr Wirkung.", steps: [
      { id: "hx1", name: "Tiefer Brunnen", text: "Lich und Zauberer +2 Energie.", fx: { energy: 2 } },
      { id: "hx2", name: "Dunkle Macht", text: "Fähigkeiten +25 % Wirkung.", fx: { abilityPct: 0.25 } },
      { id: "hx3", name: "Rascher Geist", text: "Abklingzeiten −1 Zug.", fx: { cooldown: 1 } },
      { id: "hx4", name: "Seelensturm", text: "Fähigkeiten noch einmal +25 % Wirkung, +1 Energie je Zug.", fx: { abilityPct: 0.25, energyRegen: 1 } } ] },
    eile: { name: "Eile", icon: "➶", text: "Beweglich: schneller reisen, früher zuschlagen.", steps: [
      { id: "ei1", name: "Totenmarsch", text: "Die Armee reist 20 % schneller.", fx: { travelPct: 0.2 } },
      { id: "ei2", name: "Flinke Glieder", text: "Alle Untoten +1 Initiative.", fx: { undeadIni: 1 } },
      { id: "ei3", name: "Hetzjagd", text: "Alle Untoten +1 Bewegung.", fx: { move: 1 } },
      { id: "ei4", name: "Anlauf", text: "Alle Untoten +5 % Schaden je gelaufenem Feld (höchstens +25 %).", fx: { chargePct: 0.05 } } ] },
    bollwerk: { name: "Bollwerk", icon: "⛨", text: "Schwer und kaum zu töten.", steps: [
      { id: "bo1", name: "Zähe Knochen", text: "Alle Untoten +10 % Lebenspunkte.", fx: { undeadHpPct: 0.1 } },
      { id: "bo2", name: "Geschlossene Reihen", text: "Alle Untoten erleiden 10 % weniger Schaden.", fx: { damageTakenPct: -0.1 } },
      { id: "bo3", name: "Unverwüstlich", text: "Alle Untoten heilen jeden Zug 5 % ihrer Lebenspunkte.", fx: { regenPct: 0.05 } },
      { id: "bo4", name: "Band des Phylakteriums", text: "Lich und Kommandeure erleiden weitere 20 % weniger Schaden; der Lich +100 Lebenspunkte.", fx: { leaderGuard: 0.2, lichHp: 100 } } ] }
  },

  // Ancestors: unique undead leaders who rise from their graves when the place is conquered.
  // They join the conquering army once and may lead an expedition.
  ancestors: { pestrup: "reiterfuerst", sieben_steinhaeuser: "huenenkoenig", externsteine: "widukind", rungholt: "ratsherr" },

  // A place retaken by the living starts with startShare of its garrison and grows back to full
  // strength in baseDays + daysPerSize * size days (village ~6 weeks, big city ~4 months).
  recovery: { startShare: 0.25, baseDays: 20, daysPerSize: 1.5,
              refillFactor: 0.6 },   // a place that sent a war party refills in 60 % of that time

  // Pantheons: groups of mythic places around a ley seat. A region (all places whose nearest
  // pantheon member is within regionRadius) is assimilated once every member is conquered:
  // war parties no longer retake places there, the seat becomes a ley node for the Lich
  // (jumps between active ley nodes and the barrow), and the pantheon's factions weaken.
  // While members live they strengthen the seat (Ley-Bund) and send parties into their region.
  // Conquered members themselves are never retaken by war parties (only the places around them).
  pantheons: {
    heide:      { name: "Heide-Pantheon",      seat: "oldendorf",   factions: ["HEATHSPIRITS"],
                  members: ["oldendorf", "pestrup", "sieben_steinhaeuser"] },   // Heidekönigin (Sitz), Wode, Hünengräber
    wodan:      { name: "Wilde Jagd",          seat: "kyffhaeuser", factions: ["WODAN"],      members: ["kyffhaeuser", "hackelberg", "externsteine"] },
    spreewald:  { name: "Wendische Geister",   seat: "spreewald",   factions: ["SPREEWALD"],  members: ["spreewald", "arkona"] },
    wattenmeer: { name: "Versunkene Städte",   seat: "rungholt",    factions: ["WATTENMEER"], members: ["rungholt", "vineta"] },
    harz:       { name: "Walpurgis-Zirkel",    seat: "brocken",     factions: ["WITCHES"],    members: ["brocken", "hexentanzplatz", "teufelsmauer", "hameln"] }
  },
  // The song of the seven (Song in index.html): six heiresses (unit "erbin") each keep one verse of
  // the ban song, the witch queen on the Brocken keeps the seventh. In the final battle the song
  // rises by one step per round, up to the number of living verses, and weakens the undead.
  song: {
    lichPerStep: 0.05, undeadPerStep: 0.02,   // damage lost per step
    bannedAt: 7, afterBan: 3,                 // at this step the Lich loses a turn, then the song falls back
    witness: "oldendorf",                     // the heath queen reveals where the heiresses live
    revealRadius: 40,
    heirs: {
      teufelsmoor:    { name: "Geske",     verse: "Wasser",  line: "Das Moor gibt nichts wieder her. Dich hätte es behalten sollen." },
      arendsee:       { name: "Alheid",    verse: "Salz",    line: "Bis hierher, Namenloser. Über das Salz kommst du nicht." },
      hameln:         { name: "Ilsabe",    verse: "Atem",    line: "Du hast keinen Atem mehr. Ich habe genug für ein ganzes Lied." },
      teufelsmauer:   { name: "Runhild",   verse: "Stein",   line: "Der Stein erinnert sich an dich. Er hat dich lange genug getragen." },
      hexentanzplatz: { name: "Mechthild", verse: "Feuer",   line: "Unsere Mütter hatten sieben Fackeln. Eine hat gereicht, um dich zu finden." },
      schierke:       { name: "Oda",       verse: "Kräuter", line: "Du kommst spät. Ich habe schon zwei Tassen hingestellt." }
    }
  },
  // The Lich's true name (TrueName in index.html): five fragments at old places. All five give the
  // ability LichTrueName and the choice of a second ending.
  trueName: {
    full: "Harambringari", meaning: "der das Heer heimbringt",
    fragments: {                            // in the order of the syllables
      oldendorf:           { part: "Ha",   text: "geritzt in den Deckstein seines Grabhügels" },
      pestrup:             { part: "ram",  text: "geschworen auf einen Armring aus Bronze" },
      sieben_steinhaeuser: { part: "brin", text: "geflüstert von den alten Gräbern" },
      ebstorf:             { part: "ga",   text: "ausgekratzt auf der Karte der Nonnen" },
      merseburg:           { part: "ri",   text: "verborgen im dritten Zauberspruch" }
    }
  },
  ley: { regionRadius: 260, jumpDays: 1, jumpCost: { souls: 4 },
         portalCost: { corpses: 20, souls: 10 }, portalDays: 3,   // a portal at an assimilated seat opens the ley node
         homeShield: 2,                  // home advantage at the seat: soul shield per defending creature
         seatBonusPerMember: 4,          // Ley-Bund: extra units of the seat's main type per living member
         fallenGarrison: 0.6 },          // garrison share of a fallen pantheon's factions

  // Enemy war parties on the world map. Cities and big monasteries (size >= minOriginSize) of
  // living factions send troops to retake conquered places; a retaken place stops spreading
  // dead land. Parties stand still while the undead army is within safeRadius tiles (they only
  // strike where the Lich is not) and can be intercepted there.
  raids: { startDay: 20, maxParties: 2, minOriginSize: 32, originTypes: ["WORLDLY", "CHRISTIAN"],
           chanceBase: 0.002, chancePerThreat: 0.0002,  // per origin and day; threat 0..100 (50 % threat: 1.2 %)
           mythicChance: 0.008,                       // living pantheon members rebuild their region (own region only)
           globalCooldown: 10,                        // days between two new parties anywhere on the map
           factionCooldown: 25,                       // days before the same faction sends the next party
           tilesPerDay: 14, maxRange: 450, safeRadius: 250, strength: 0.5, minUnits: 6, size: 16 },

  threat: {
    attackOwnNode: 25,       // faction of the attacked node
    attackOwnVillage: 10,    // faction of an attacked village (small places cause less alarm)
    attackOtherFaction: 5,   // every other living faction
    dailyDecay: 0.05,        // 5 % of the current value per day (source: design notes)
    reinforcementPer: 25,    // per full 25 % threat of the defending faction ...
    reinforcementUnits: 4    // ... this many extra men (no peasants, see arms)
  }
};
