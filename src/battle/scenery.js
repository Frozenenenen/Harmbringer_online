// =============================================================================
// Scenery of a battlefield: trees, boulders, wells, carts ... that block tiles (Kevin, 28.12.2026: more things, one
// tile or more depending on size), and small plants without effect. High things block the sight, low ones do not.
// Nothing ever closes a way: a thing is only placed where the free tiles around it stay connected without it.
// =============================================================================
const SCENERY = {
  // Share of the tiles of a floor that carry an obstacle, and which.
  share: { GRASS_TALL: 0.12, GRASS_SHORT: 0.045, HEATHER: 0.05, BOG: 0.05, SWAMP: 0.08, WET_EARTH: 0.05, SAND: 0.03, DRY_EARTH: 0.03, GRAVEL: 0.08, RAW_STONE: 0.10, PAGAN_GROUND: 0.05, MUD: 0.03, GRAVEYARD_GROUND: 0.04 },
  kinds: {
    GRASS_TALL: { kiefer: 3, fichte: 3, eiche: 2, buche: 3, birke: 1, busch: 1, stamm: 1, stumpf: 0.6, alteiche: 0.25, findling: 0.4, holzstapel: 0.2 },
    GRASS_SHORT: { eiche: 2, birke: 1.5, buche: 1, apfelbaum: 1.5, weide: 0.7, busch: 2, findling: 0.7, stamm: 0.5, heuhaufen: 0.8, alteiche: 0.15 },
    HEATHER: { wacholder: 4, birke: 1.5, kiefer: 1.5, findling: 1.5, fels: 0.3, bienenkoerbe: 0.3, totstamm: 0.4 },
    BOG: { birke: 2, toteiche: 1.5, stamm: 1, busch: 1, erle: 1 }, SWAMP: { erle: 4, weide: 1, toteiche: 0.7, stamm: 1 }, WET_EARTH: { kopfweide: 3, erle: 2, weide: 1, busch: 1 },
    SAND: { kiefer: 2, findling: 1, busch: 1 }, DRY_EARTH: { eiche: 1, heuhaufen: 1, busch: 1, findling: 0.7, karren: 0.4 }, GRAVEL: { fichte: 3, findling: 2, fels: 0.8, kiefer: 1 }, RAW_STONE: { fichte: 3, findling: 2, fels: 1.2 },
    PAGAN_GROUND: { findling: 2, eiche: 1, wacholder: 1 }, MUD: { stamm: 1, kopfweide: 1 }, GRAVEYARD_GROUND: { k_heiligenbild: 1, eiche: 0.6 } },
  // name, height class, size, tiles (1, 2 in a line, 3 in a triangle)
  things: {
    kiefer: ['Kiefer', 0, 9.4], fichte: ['Fichte', 0, 9.0], eiche: ['Eiche', 0, 9.4], buche: ['Buche', 0, 9.6], birke: ['Birke', 0, 8.2], erle: ['Erle', 0, 8.4], weide: ['Weide', 0, 7.4], kopfweide: ['Kopfweide', 0, 5.4], apfelbaum: ['Apfelbaum', 0, 5.4], wacholder: ['Wacholder', 0, 5.0], toteiche: ['Toter Baum', 0, 8.0],
    busch: ['Gebüsch', 0, 4.0], findling: ['Findling', 1, 4.0], stamm: ['Umgestürzter Baum', 1, 8.4, 2], totstamm: ['Toter Stamm', 1, 7.6, 2], stumpf: ['Baumstumpf', 1, 3.0], fels: ['Felsen', 0, 8.6, 3], alteiche: ['Alte Eiche', 0, 14, 3, 'eiche'], heuhaufen: ['Heuhaufen', 0, 4.0], holzstapel: ['Holzstapel', 1, 4.0], bienenkoerbe: ['Bienenkörbe', 1, 3.8],
    karren: ['Karren', 1, 4.4], brunnen: ['Brunnen', 1, 4.0], wegkreuz: ['Wegkreuz', 1, 3.8], k_heiligenbild: ['Bildstock', 1, 4.0], k_saeule: ['Götzensäule', 0, 6.4], meiler: ['Kohlenmeiler', 0, 5.6, 3] },
  place: { VILLAGE: ['brunnen', 'karren', 'heuhaufen', 'holzstapel', 'apfelbaum', 'apfelbaum', 'heuhaufen', 'bienenkoerbe', 'wegkreuz'], WORLDLY: ['brunnen', 'karren', 'karren', 'holzstapel', 'apfelbaum', 'holzstapel'], CHRISTIAN: ['brunnen', 'apfelbaum', 'apfelbaum', 'k_heiligenbild', 'bienenkoerbe', 'holzstapel', 'karren'], MYTHIC: ['findling', 'findling', 'eiche', 'toteiche'] },
  // Small plants: chance per tile and kind.
  plants: { GRASS_TALL: { farn: 0.55, gras: 0.6 }, GRASS_SHORT: { gras: 0.75, blumen: 0.3 }, HEATHER: { heidekraut: 0.95, gras: 0.25 }, BOG: { gras: 0.5, schilf: 0.35 }, SWAMP: { schilf: 0.6, gras: 0.3 }, WET_EARTH: { gras: 0.7, schilf: 0.1 }, MUD: { schilf: 0.3, gras: 0.2 }, SAND: { gras: 0.25, heidekraut: 0.1 }, DRY_EARTH: { gras: 0.4, blumen: 0.08 }, GRAVEL: { steine: 0.25, gras: 0.2 }, RAW_STONE: { steine: 0.25, gras: 0.15 }, PAGAN_GROUND: { heidekraut: 0.5, gras: 0.2 }, GRAVEYARD_GROUND: { grabstein: 0.6, gras: 0.3 } },
  beside: ['holzstapel', 'k_faesser', 'k_kisten', 'k_faesser', 'busch', 'heuhaufen']      // small things against the walls of houses, without effect
};
Object.assign(Battlefield.prototype, {
  // Can these tiles be blocked without cutting off anything? The free tiles around must reach each other close by.
  canBlock(tiles) {
    const S = new Set(tiles); if (S.has(undefined) || S.has(null) || S.size !== tiles.length) return false;
    const ok = t => t && !S.has(t) && this.walkable(t), rim = new Set();
    for (const t of tiles) {
      if (t.building !== null || !this.walkable(t) || this.isWater(t) || t.walkway || t.stair || t.gate || Math.abs(t.level - tiles[0].level) > 1) return false;
      for (let d = 0; d < 6; d++) { const n = this.neighborTile(t, d); if (!n || n.gate || n.stair || (n.building !== null && n.edges[opposite(d)] === 'OPEN')) return false; if (ok(n)) rim.add(n); }
    }
    if (rim.size < 3) return false;
    const [first] = rim, seen = new Set([first]), q = [first], near = t => tiles.some(x => hexDistance(x.q, x.r, t.q, t.r) <= 3);
    for (let h = 0; h < q.length; h++) for (let d = 0; d < 6; d++) { const t = q[h], n = this.neighborTile(t, d); if (ok(n) && !seen.has(n) && near(n) && t.edges[d] === 'OPEN' && Math.abs(n.level - t.level) < 2) { seen.add(n); q.push(n); } }
    return [...rim].every(t => seen.has(t));
  },
  putThing(kind, t) {
    const [name, low, size, count = 1, model = kind] = SCENERY.things[kind], d = Math.floor(this.rng() * 6), tiles = [t]; if (!WorldModels.has(model)) return false;
    if (count > 1) tiles.push(this.neighborTile(t, d)); if (count > 2) tiles.push(this.neighborTile(t, (d + 1) % 6));
    if (!this.canBlock(tiles)) return false;
    const P = tiles.map(x => hexToWorld(x.q, x.r)), e = edgeDirection(d), prop = { kind: model, name, low: !!low, tiles, x: P.reduce((s, p) => s + p.x, 0) / count, z: P.reduce((s, p) => s + p.z, 0) / count, y: Math.min(...tiles.map(x => x.y)), size: size * (0.9 + 0.2 * this.rng()), look: this.rng(),
      yaw: count === 2 ? Math.atan2(-e.z, e.x) : this.rng() * Math.PI * 2 };
    for (const x of tiles) { x.solid = true; x.low = !!low; x.prop = prop; }
    this.props.push(prop); return true;
  },
  placeScenery() {
    this.props = []; const type = this.node.type, set = this.node.encounter ? [] : SCENERY.place[type] || [];
    // What belongs to the place stands between the houses, a well close to the middle.
    set.forEach((kind, i) => { for (let a = 0; a < 25; a++) if (this.putThing(kind, this.randomTileWithin(kind === 'brunnen' ? 3 + a / 8 : Math.max(4, this.core / 2 - 2)))) break; });
    if (this.node.faction === 'SPREEWALD' && type !== 'CHRISTIAN') for (let a = 0; a < 20; a++) if (this.putThing('k_saeule', this.randomTileWithin(4))) break;
    for (const t of this.tiles) {
      const share = t && !t.solid && SCENERY.share[t.floor]; if (!share || this.rng() >= share) continue;
      if (hexDistance(t.q, t.r, this.cq, this.cr) < 2) continue;      // room in the middle
      this.putThing(this.pickWeighted(Object.entries(SCENERY.kinds[t.floor])), t);
    }
  }
});
