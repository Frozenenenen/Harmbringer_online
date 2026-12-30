// =============================================================================
// Alarm: defenders are unaware (asleep z, awake •, patrol ↻), suspicious (?) or alarmed (!).
// Unaware stacks do not act (patrols walk their round). A suspicious guard walks to what he
// noticed and calms down again if nothing follows. A post or patrol who discovers the undead
// shouts at once; everybody else shouts on his next turn and wakes everyone within twice his
// hearing – kill him before and nobody knows. The alarm does
// not spread by itself. If a church, chapel or watch tower is near, the first shouter runs to
// the bell; when he gets there the whole field is awake. Guards who see a dead comrade grow
// suspicious. Unaware targets take a surprise hit (+25 %, no counter); a stack wiped out in
// one surprise hit dies without a sound. Priests, witches and druids sense the dead: double
// hearing and smell, they never sleep and shout twice as far.
// =============================================================================
const SENSE_TYPES = new Set(['hexe', 'erbin', 'brockenhexe', 'druidin', 'druide', 'heidekoenigin', 'zwergenkoenig', 'priester', 'moench', 'kleriker', 'heideschwester', 'praedikant', 'hexenjaeger', 'hexenrichter', 'pestarzt', 'kommandant']);
const ALARM = { surpriseBonus: 1.25 };
// Playstyles: traits are special rules of a unit type (data: units[*].traits), auras belong to
// commanders (units[*].aura) and hold for the whole battle if the commander takes part.
const TRAITS = { assassin: 0.75, swarmPer: 0.02, swarmFrom: 10, swarmMax: 0.4, chargePer: 0.1, chargeMax: 0.5, guard: 0.25, regen: 0.1,
  drumDamage: 0.15, drumMove: 1, drumRange: 3, fogRanged: 0.5, skillChargeMax: 0.25 };
const TRAIT_INFO = {
  ASSASSIN: { name: 'Meuchler', text: 'Überraschungsschlag +100 % statt +25 %.' },
  SWARM: { name: 'Schwarm', text: '+2 % Schaden je Kreatur über 10 im Stapel (höchstens +40 %).' },
  CHARGE: { name: 'Sturmangriff', text: '+10 % Schaden je Feld, das die Einheit in diesem Zug gelaufen ist (höchstens +50 %).' },
  HITRUN: { name: 'Zuschlagen und weg', text: 'Darf nach Laufen und Angriff noch einmal die halbe Bewegung laufen.' },
  GUARD: { name: 'Schildwache', text: 'Benachbarte Verbündete erleiden 25 % weniger Schaden.' },
  REGEN: { name: 'Zäh', text: 'Heilt zu Beginn jedes Zuges 10 % der Lebenspunkte.' },
  GUNPOWDER: { name: 'Schwarzpulver', text: 'Muss nach jedem Schuss eine Runde laden. Der Knall ist überall zu hören, im Nahkampf halber Schaden.' },
  PIKE: { name: 'Langer Spieß', text: 'Sticht im Nahkampf zuerst zu, wenn er angegriffen wird (halber Schaden). Gegen ihn wirkt kein Sturmangriff.' },
  DRUM: { name: 'Trommler', text: 'Billige Untote im Umkreis 3: +15 % Schaden, +1 Bewegung. Sehr laut.' }
};
const AURAS = {
  SORCERY: { name: 'Hexerei', text: 'Fähigkeiten +25 % Wirkung, +1 Energie je Zug.', fx: { abilityPct: 0.25, energyRegen: 1 } },
  RIDE: { name: 'Ritt', text: 'Alle Untoten +1 Bewegung und +5 % Schaden je gelaufenem Feld (höchstens +25 %).', fx: { move: 1, chargePct: 0.05 } },
  BULWARK: { name: 'Bollwerk', text: 'Alle Untoten erleiden 15 % weniger Schaden.', fx: { damageTakenPct: -0.15 } },
  HORDE: { name: 'Horde', text: 'Billige Untote +20 % Schaden und +20 % Lebenspunkte.', fx: { fodderDamagePct: 0.2, fodderHpPct: 0.2 } },
  SHADOW: { name: 'Schatten', text: 'Das Heer ist leiser (Lautstärke −1), riecht halb so weit; Überraschungsschläge +25 %.', fx: { noise: -1, scentPct: -0.5, surprisePct: 0.25 } },
  BOARDING: { name: 'Entern', text: 'Alle Untoten +5 % Schaden je gelaufenem Feld (höchstens +25 %), Überraschungsschläge +25 %.', fx: { chargePct: 0.05, surprisePct: 0.25 } },
  DOMINION: { name: 'Herrschaft', text: 'Alle Untoten +10 % Schaden.', fx: { auraDamagePct: 0.1 } },
  DRILL: { name: 'Eiserne Zucht', text: 'Krieger und Maschinen +15 % Schaden.', fx: { auraEliteDamagePct: 0.15 } }
};
const hasTrait = (u, t) => !!(u && u.def && u.def.traits && u.def.traits.includes(t));
const isFodder = d => d.rank === 'CANNON_FODDER';
const isElite = d => d.rank === 'WARRIOR' || d.rank === 'MACHINE';
// Traits and aura of a unit type as short HTML (recruit list, unit card).
const TRAIT_ART = { ASSASSIN: 'meuchler', SWARM: 'schwarm', CHARGE: 'sturmangriff', HITRUN: 'zuschlagen', GUARD: 'schildwache', REGEN: 'zaeh', DRUM: 'trommler' };
function traitHtml(d) {
  const t = (d.traits || []).map(k => TRAIT_INFO[k] && `<span class="trait" title="${TRAIT_INFO[k].text}">${Art.icon('merkmal_' + TRAIT_ART[k], '', 16)}${TRAIT_INFO[k].name}</span>`).filter(Boolean);
  if (d.aura && AURAS[d.aura]) t.push(`<span class="trait aura" title="${AURAS[d.aura].text}">Aura: ${AURAS[d.aura].name}</span>`);
  return t.join(' ');
}
