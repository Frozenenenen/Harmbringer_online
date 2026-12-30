#include "Data/UnitDef.h"
#include <algorithm>
#include <iterator>

namespace hb {

// The order of the names is the order of the enum.
template <class T, size_t N> static bool Find(std::string_view Name, const char* const (&Names)[N], T& Out) {
	static_assert(N == size_t(T::Count));
	for (size_t I = 0; I < N; I++) if (Name == Names[I]) { Out = T(I); return true; }
	return false;
}
static constexpr const char* PowerNames[] = {"PIERCE", "BLUNT", "REND", "SIEGE", "SHOT", "FIRE", "POISON", "ARCANE", "SOUL", "HOLY", "CHAOS", "HEAL"};
static constexpr const char* DefenseNames[] = {"UNARMORED", "LIGHT", "MEDIUM", "HEAVY", "FORTIFIED", "DIVINE"};
static constexpr const char* RankNames[] = {"CANNON_FODDER", "WARRIOR", "MACHINE", "COMMANDER", "UNIQUE"};
static constexpr const char* RoleNames[] = {"COMMANDER", "MELEE", "RANGED", "SCOUT", "TANK", "SIEGE", "CASTER", "SUPPORT"};
static constexpr const char* TraitNames[] = {"ASSASSIN", "SWARM", "CHARGE", "HITRUN", "GUARD", "REGEN", "GUNPOWDER", "PIKE", "DRUM"};

bool Parse(std::string_view Name, Power& Out) { return Find(Name, PowerNames, Out); }
bool Parse(std::string_view Name, Defense& Out) { return Find(Name, DefenseNames, Out); }
bool Parse(std::string_view Name, Rank& Out) { return Find(Name, RankNames, Out); }
bool Parse(std::string_view Name, Role& Out) { return Find(Name, RoleNames, Out); }
bool Parse(std::string_view Name, Trait& Out) { return Find(Name, TraitNames, Out); }

bool UnitDef::HasAbility(std::string_view A) const { return std::find(Abilities.begin(), Abilities.end(), A) != Abilities.end(); }

} // namespace hb
