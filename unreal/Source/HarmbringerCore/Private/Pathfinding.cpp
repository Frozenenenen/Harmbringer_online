#include "Core/Pathfinding.h"
#include <algorithm>
#include <cmath>

namespace hb {

int Unit::Count() const { return Hp > 0 ? int(std::ceil(Hp / Def.Hp - 1e-9)) : 0; }

// Binary heap with the same order for equal costs as in the browser version: the way chosen among equal ones depends on it.
class MinHeap {
public:
	void Push(double Cost, int Item) {
		A.emplace_back(Cost, Item);
		for (size_t I = A.size() - 1; I > 0;) { const size_t P = (I - 1) / 2; if (A[P].first <= A[I].first) break; std::swap(A[P], A[I]); I = P; }
	}
	std::pair<double, int> Pop() {
		const auto Top = A[0], Last = A.back(); A.pop_back(); if (A.empty()) return Top;
		A[0] = Last;
		for (size_t I = 0;;) {
			const size_t L = 2 * I + 1, R = L + 1; size_t M = I;
			if (L < A.size() && A[L].first < A[M].first) M = L;
			if (R < A.size() && A[R].first < A[M].first) M = R;
			if (M == I) break;
			std::swap(A[M], A[I]); I = M;
		}
		return Top;
	}
	bool Empty() const { return A.empty(); }
private:
	std::vector<std::pair<double, int>> A;
};

double StepCost(const Battlefield& F, const Unit& U, const Tile& A, int D, const Tile* B, const PathOptions& Options) {
	constexpr double No = -1;
	if (!B || B->Solid) return No;
	const UnitDef& Def = U.Def;
	if (!Def.Spectral && (A.Edges[D] != Edge::Open || B->Edges[Opposite(D)] != Edge::Open)) {
		// Flyers cross city walls, gates and palisades, but no house walls (roofs).
		const SiegeEdge* Info = F.EdgeInfoOf(A, D);
		if (!(Info && Def.Flying && Info->Kind != "house") && !(Info && Options.PassBreakable && Options.PassBreakable(*Info))) return No;
	}
	if (!Def.Flying && std::abs(A.Level - B->Level) >= 2) return No;
	if (B->Occupant && B->Occupant != &U && !Def.Flying && !Options.IgnoreUnits) return No;
	if (Def.Flying) return 1;
	const FloorType& Floor = F.FloorOf(*B);
	if (Def.Swimmer && Floor.Water) return 1;
	if (!Floor.Walkable()) return No;
	// Mass: tiles next to an enemy giant cost one more.
	for (int K = 0; K < 6; K++) { const Tile* N = F.NeighborTile(*B, K); if (N && N->Occupant && N->Occupant != &U && N->Occupant->Team != U.Team && N->Occupant->Def.Size >= 4) return Floor.MoveCost + 1; }
	return Floor.MoveCost;
}

SearchResult SearchPaths(Battlefield& F, const Unit& U, double MaxCost, const PathOptions& Options) {
	SearchResult S; S.Cost.assign(F.Tiles.size(), -1); S.Prev.assign(F.Tiles.size(), -1);
	const Tile* Start = F.Get(U.Q, U.R); if (!Start) return S;
	S.Start = F.Index(*Start); S.Cost[size_t(S.Start)] = 0; S.Order.push_back(S.Start);
	MinHeap Heap; Heap.Push(0, S.Start);
	while (!Heap.Empty()) {
		const auto [C, I] = Heap.Pop(); if (C > S.Cost[size_t(I)]) continue;
		const Tile& T = F.Tiles[size_t(I)];
		for (int D = 0; D < 6; D++) {
			const Tile* N = F.NeighborTile(T, D); const double Step = StepCost(F, U, T, D, N, Options); if (Step < 0) continue;
			// One step is always possible: the first one costs at most the whole budget.
			const double Cost = I == S.Start && MaxCost >= 1 ? std::min(C + Step, MaxCost) : C + Step; if (Cost > MaxCost) continue;
			const size_t J = size_t(F.Index(*N)); if (S.Cost[J] >= 0 && Cost >= S.Cost[J]) continue;
			if (S.Cost[J] < 0) S.Order.push_back(int(J));
			S.Cost[J] = Cost; S.Prev[J] = I; Heap.Push(Cost, int(J));
		}
	}
	return S;
}
SearchResult Reachable(Battlefield& F, const Unit& U, double Budget) {
	SearchResult S = SearchPaths(F, U, Budget);
	for (const int I : S.Order) { Tile& T = F.Tiles[size_t(I)]; if (!T.Occupant || T.Occupant == &U) S.Tiles.push_back(&T); }
	return S;
}
std::vector<Tile*> PathTo(Battlefield& F, const SearchResult& S, const Tile& Target) {
	std::vector<Tile*> Out; int I = F.Index(Target); if (!S.Reached(I)) return Out;
	for (; I >= 0; I = S.Prev[size_t(I)]) { Out.push_back(&F.Tiles[size_t(I)]); if (I == S.Start) break; }
	std::reverse(Out.begin(), Out.end()); return Out;
}

} // namespace hb
