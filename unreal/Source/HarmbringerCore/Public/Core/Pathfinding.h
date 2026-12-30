// Movement on the battlefield (Dijkstra).
#pragma once
#include "Core/Battlefield.h"
#include "Core/Unit.h"

namespace hb {

struct PathOptions {
	bool IgnoreUnits = false;                      // plan through occupied tiles (queue behind allies)
	std::function<bool(const SiegeEdge&)> PassBreakable;   // plan through walls the unit could break
};

struct SearchResult {
	int Start = 0;
	std::vector<double> Cost;                      // per tile index, below 0 = not reached
	std::vector<int> Prev;                         // -1 = none
	std::vector<int> Order;                        // reached tiles in the order they were found
	std::vector<Tile*> Tiles;                      // where the unit may stop (filled by Reachable)
	bool Reached(int Index) const { return Cost[size_t(Index)] >= 0; }
};

// Cost of the step from A in direction D to B, below 0 if it is not allowed.
double StepCost(const Battlefield& F, const Unit& U, const Tile& A, int D, const Tile* B, const PathOptions& Options = {});
SearchResult SearchPaths(Battlefield& F, const Unit& U, double MaxCost, const PathOptions& Options = {});
SearchResult Reachable(Battlefield& F, const Unit& U, double Budget);
std::vector<Tile*> PathTo(Battlefield& F, const SearchResult& S, const Tile& Target);      // empty if not reached

} // namespace hb
