// Rules of one unit type. A battle works on copies, because bonuses change them.
#pragma once
#include "Base/Api.h"
#include <cstdint>
#include <string>
#include <string_view>
#include <vector>

namespace hb {

// Names in the data files: Data/UnitDef.cpp. Unknown names stop the loading.
enum class Power : uint8_t { Pierce, Blunt, Rend, Siege, Shot, Fire, Poison, Arcane, Soul, Holy, Chaos, Heal, Count };
enum class Defense : uint8_t { Unarmored, Light, Medium, Heavy, Fortified, Divine, Count };
enum class Rank : uint8_t { CannonFodder, Warrior, Machine, Commander, Unique, Count };
enum class Role : uint8_t { Commander, Melee, Ranged, Scout, Tank, Siege, Caster, Support, Count };
enum class Trait : uint8_t { Assassin, Swarm, Charge, HitRun, Guard, Regen, Gunpowder, Pike, Drum, Count };

HARMBRINGERCORE_API bool Parse(std::string_view Name, Power& Out);
HARMBRINGERCORE_API bool Parse(std::string_view Name, Defense& Out);
HARMBRINGERCORE_API bool Parse(std::string_view Name, Rank& Out);
HARMBRINGERCORE_API bool Parse(std::string_view Name, Role& Out);
HARMBRINGERCORE_API bool Parse(std::string_view Name, Trait& Out);

class HARMBRINGERCORE_API TraitSet {
public:
	bool Has(Trait T) const { return (Bits >> unsigned(T)) & 1u; }
	void Add(Trait T) { Bits |= 1u << unsigned(T); }
	void Add(TraitSet Other) { Bits |= Other.Bits; }
private:
	uint32_t Bits = 0;
};

struct HARMBRINGERCORE_API UnitDef {
	std::string Type, Name, Aura;
	Power Attack = Power::Blunt;
	Defense Armor = Defense::Unarmored;
	Rank Class = Rank::Warrior;
	Role Task = Role::Melee;
	TraitSet Traits;
	double Hp = 1, Damage = 0, SoulShield = 0, MagicResist = 0, Initiative = 10, Energy = 0;
	double Noise = 0, Scent = 0, Sight = 0, Hear = 0, Smell = 0;
	int Range = 1, Move = 1, Size = 1;
	bool Flying = false, Spectral = false, Counter = false, Swimmer = false;
	std::vector<std::string> Abilities;

	bool HasAbility(std::string_view A) const;
};

} // namespace hb
