// Damage formula, line of sight and who can attack whom.
#pragma once
#include "Base/Api.h"
#include "Battle/Battlefield.h"
#include "Battle/Unit.h"

namespace hb {

struct AttackProfile { Power Type = Power::Blunt; double Damage = 0; };
struct Sight { bool Clear = false, Cover = false; };
struct AttackCheck {
	bool Ok = false, Cover = false, Window = false, Loading = false;      // Window: shot through a window, no counter
	int Dist = 0, Range = 0;
};
struct CombatContext { bool Foggy = false, PlayerIgnoresSight = false; };

HARMBRINGERCORE_API double DamageOf(const GameData& W, const AttackProfile& Attack, const UnitDef& Target, int AttackerLevel, int TargetLevel, bool Cover);
HARMBRINGERCORE_API AttackProfile ProfileOf(const GameData& W, const Unit& U, const Unit& Target);
HARMBRINGERCORE_API Sight LineOfSight(const Battlefield& F, const Tile& A, const Tile& B);
HARMBRINGERCORE_API AttackCheck CanAttack(const Battlefield& F, const Unit& U, const Tile& From, const Unit& Target, const CombatContext& Context = {});
HARMBRINGERCORE_API double ExpectedDamage(const Battlefield& F, const Unit& U, const Tile& From, const Unit& Target, bool Cover);

} // namespace hb
