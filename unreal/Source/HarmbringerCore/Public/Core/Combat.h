// Damage formula, line of sight and who can attack whom.
#pragma once
#include "Core/Battlefield.h"
#include "Core/Unit.h"

namespace hb {

struct AttackProfile { std::string Power; double Damage = 0; };
struct Sight { bool Clear = false, Cover = false; };
struct AttackCheck {
	bool Ok = false, Cover = false, Window = false, Loading = false;      // Window: shot through a window, no counter
	int Dist = 0, Range = 0;
};
struct CombatContext { bool Foggy = false, PlayerIgnoresSight = false; };

double Damage(const World& W, const AttackProfile& Attack, const UnitDef& Target, int AttackerLevel, int TargetLevel, bool Cover);
AttackProfile ProfileOf(const World& W, const Unit& U, const Unit& Target);
Sight LineOfSight(const Battlefield& F, const Tile& A, const Tile& B);
AttackCheck CanAttack(const Battlefield& F, const Unit& U, const Tile& From, const Unit& Target, const CombatContext& Context = {});
double ExpectedDamage(const Battlefield& F, const Unit& U, const Tile& From, const Unit& Target, bool Cover);

} // namespace hb
