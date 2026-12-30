#include "Battle/Combat.h"
#include <algorithm>

namespace hb {

double DamageOf(const GameData& W, const AttackProfile& Attack, const UnitDef& Target, int AttackerLevel, int TargetLevel, bool Cover) {
	const Json& Rules = W.Data["rules"]; const double Percent = W.Effectiveness(Attack.Type, Target.Armor);
	double D = Attack.Damage * Percent / 100;
	if (AttackerLevel > TargetLevel) D *= 1.25;
	if (AttackerLevel < TargetLevel) D *= 0.85;
	if (Cover) D *= 0.5;
	// Magic resist reduces magic power types by a percentage.
	for (const Json& P : Rules["magicPowers"].Items()) if (Power Magic{}; Parse(P.Str(), Magic) && Magic == Attack.Type) D *= 1 - std::min(Rules["mrCap"].Num(), Target.MagicResist * Rules["mrPerPoint"].Num());
	return Percent == 0 ? 0 : std::max(1.0, RoundHalfUp(D));
}
AttackProfile ProfileOf(const GameData& W, const Unit& U, const Unit& Target) {
	const int N = std::max(1, U.Count());
	// A priest without wounded allies strikes with holy power.
	if (U.Def.Attack == Power::Heal && Target.Team != U.Team) {
		const Json& P = W.Tables["priestAttack"]; Power Holy = Power::Holy; Parse(P["power"].Str(), Holy);
		return {Holy, P["damage"].Num() * N};
	}
	return {U.Def.Attack, U.Def.Damage * N};
}

struct EdgePair { Edge Out = Edge::Open, In = Edge::Open; bool Is(Edge E) const { return Out == E || In == E; } };
static bool EdgeBetween(const Tile& A, const Tile& B, EdgePair& E, int& D) {
	D = DirectionTo(A.Q, A.R, B.Q, B.R); if (D < 0) return false;
	E = {A.Edges[D], B.Edges[Opposite(D)]}; return true;
}
Sight LineOfSight(const Battlefield& F, const Tile& A, const Tile& B) {
	const std::vector<HexPos> Line = HexLine(A.Q, A.R, B.Q, B.R); const int MaxLevel = std::max(A.Level, B.Level) + 1; bool Cover = false;
	const auto High = [](const Tile& T) { return T.Walkway || T.Tower; };
	for (size_t I = 1; I < Line.size(); I++) {
		const Tile *P = F.Get(Line[I - 1].Q, Line[I - 1].R), *C = F.Get(Line[I].Q, Line[I].R); if (!P || !C) continue;
		const bool Last = I == Line.size() - 1; EdgePair E; int D = -1; const bool Next = EdgeBetween(*P, *C, E, D);
		if (Next && (BlocksSight(E.Out) || BlocksSight(E.In))) {
			// Whoever stands on the walkway or a wall tower right behind the city wall sees over it.
			const SiegeEdge* Info = E.Out == Edge::Wall ? F.EdgeInfoOf(*P, D) : nullptr;
			if (Info && Info->Kind == "city" && ((I == 1 && High(A)) || (Last && High(B)))) { if (Last) Cover = true; continue; }
			return {};
		}
		if (!Last && (C->Level > MaxLevel || (C->Solid && !C->Low))) return {};
		if (Last && Next && E.Is(Edge::Cover)) Cover = true;
	}
	return {true, Cover};
}
AttackCheck CanAttack(const Battlefield& F, const Unit& U, const Tile& From, const Unit& Target, const CombatContext& Context) {
	AttackCheck R; const Tile* To = F.Get(Target.Q, Target.R); const bool Ally = Target.Team == U.Team;
	if (!Target.Alive || &Target == &U || !To) return R;
	if (Ally && (U.Def.Attack != Power::Heal || Target.TopHp() >= Target.Def.Hp)) return R;      // healing only mends the top creature
	const int Dist = HexDistance(From.Q, From.R, To->Q, To->R); int Range = U.Def.Range;
	if (Range > 1 && From.Level - To->Level >= 2) Range++;
	if (Range > 2 && Context.Foggy) Range--;
	if (Dist > Range || Dist < 1) return R;
	if (Dist > 1 && U.Reload > 0) { R.Loading = true; return R; }
	R.Dist = Dist; R.Range = Range;
	if (Context.PlayerIgnoresSight && U.Team == Side::Player) { R.Ok = R.Window = true; return R; }
	if (Dist == 1) {
		EdgePair E; int D = -1;
		if (EdgeBetween(From, *To, E, D)) {
			if (BlocksMelee(E.Out) || BlocksMelee(E.In)) { R.Ok = R.Cover = R.Window = U.Def.Range > 1 && !BlocksSight(E.Out) && !BlocksSight(E.In); return R; }
			R.Cover = E.Is(Edge::Cover);
		}
		R.Ok = true; return R;
	}
	const Sight S = LineOfSight(F, From, *To); R.Ok = S.Clear; R.Cover = S.Cover; return R;
}
double ExpectedDamage(const Battlefield& F, const Unit& U, const Tile& From, const Unit& Target, bool Cover) {
	const AttackProfile P = ProfileOf(F.W, U, Target);
	if (P.Type == Power::Heal) return std::min(P.Damage, Target.Def.Hp - Target.TopHp());
	return DamageOf(F.W, P, Target.Def, From.Level, F.Get(Target.Q, Target.R)->Level, Cover);
}

} // namespace hb
