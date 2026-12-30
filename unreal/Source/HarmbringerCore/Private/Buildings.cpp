// Houses with a rectangular floor plan, straight (ridge north to south) or turned. Walls are edges of tiles, doors open edges.
#include "Core/Battlefield.h"
#include <algorithm>
#include <cmath>
#include <limits>

namespace hb {

std::optional<FloorPlan> Battlefield::PlanAt(const Json& Tpl, int Q, int R, bool Turned, bool Flip) {
	const int Wide = Tpl["size"].At(0).Int(), Long = Tpl["size"].At(1).Int(), Cols = Turned ? Long : Wide, Rows = Turned ? Wide : Long;
	FloorPlan P; const HexMetrics& M = Metrics();
	for (int I = 0; I < Cols; I++) for (int J = 0; J < Rows; J++) { Tile* T = Get(Q + I, R + J); if (!T) return std::nullopt; P.Tiles.push_back(T); }
	const Vec2 A = HexToWorld(Q, R), B = HexToWorld(Q + 1, R); const double Lo = Cols > 1 ? std::min(A.Z, B.Z) : A.Z;
	P.X = A.X + (Cols - 1) * M.ColSpacing / 2; P.Z = Lo + (Rows - 1) * M.RowSpacing / 2 + (Cols > 1 ? M.Inradius / 2 : 0);
	P.Hx = Cols * M.ColSpacing / 2; P.Hz = Rows * M.RowSpacing / 2; P.Turned = Turned; P.Flip = Flip;
	const double S = Flip ? -1 : 1; P.U = Turned ? Vec2{0, S} : Vec2{S, 0}; P.V = Turned ? Vec2{-S, 0} : Vec2{0, -S};
	P.HalfU = Wide * (Turned ? M.RowSpacing : M.ColSpacing) / 2; P.HalfV = Long * (Turned ? M.ColSpacing : M.RowSpacing) / 2;
	return P;
}
char Battlefield::WallOf(const FloorPlan& Plan, const Tile& T, int D) const {
	const Vec2 P = HexToWorld(T.Q, T.R), E = EdgeDirection(D); const double Dx = P.X - Plan.X, Dz = P.Z - Plan.Z;
	if (std::abs(E.X) > 0.3 && std::abs(std::abs(Dx) - (Plan.Hx - Metrics().ColSpacing / 2)) < 0.1 && E.X * Dx >= -1e-6) return E.X > 0 ? 'E' : 'W';
	return Dz > 0 || (std::abs(Dz) < 1.4 && E.Z > 0) ? 'S' : 'N';
}
// Opens the edges next to the doors of the template; false if one of them is blocked.
bool Battlefield::OpenDoors(const Json& Tpl, FloorPlan& Plan, std::vector<OuterEdge>& Outward) {
	for (const Json& Spec : Tpl["doors"].Items()) {
		const char Side = Spec.At(0).Str()[0]; const double At = Spec.At(1).Num() * 2 - 1;
		const double U = (Side == 'l' ? -1 : Side == 'r' ? 1 : At) * Plan.HalfU, V = (Side == 'f' ? -1 : Side == 'b' ? 1 : At) * Plan.HalfV;
		const double X = Plan.X + Plan.U.X * U + Plan.V.X * V, Z = Plan.Z + Plan.U.Z * U + Plan.V.Z * V;
		const Vec2 N = Side == 'l' ? Vec2{-Plan.U.X, -Plan.U.Z} : Side == 'r' ? Plan.U : Side == 'f' ? Vec2{-Plan.V.X, -Plan.V.Z} : Plan.V;
		const char Wall = std::abs(N.X) > 0.5 ? (N.X > 0 ? 'E' : 'W') : N.Z > 0 ? 'S' : 'N'; const bool SideWall = Wall == 'E' || Wall == 'W';
		const auto Off = [&](const OuterEdge& O) { const Vec2 P = HexToWorld(O.T->Q, O.T->R); return SideWall ? std::abs(P.Z - Z) : std::abs(P.X - X); };
		const auto Near = [&](const OuterEdge& O) { return O.Wall == Wall && (SideWall || std::abs(EdgeDirection(O.E).X) < 0.3); };
		double Min = std::numeric_limits<double>::infinity(); bool Any = false;
		for (const OuterEdge& O : Outward) if (Near(O)) Min = std::min(Min, Off(O));
		for (OuterEdge& O : Outward) if (Near(O) && Off(O) < Min + 0.2 && O.N && O.T->Edges[O.E] == Edge::Open && Walkable(*O.N) && !IsWater(*O.N) && std::abs(O.N->Level - Plan.Level) < 2) O.Open = Any = true;
		if (!Any) return false;
		Plan.Doors.push_back({X, Z, Wall});
	}
	return true;
}
bool Battlefield::TryBuilding(const std::string& Key, double Radius) {
	const Json& Tpl = W.Data["buildings"][Key]; const Tile& Anchor = RandomTileWithin(Radius); const int Wide = Tpl["size"].At(0).Int(), Long = Tpl["size"].At(1).Int();
	const bool Turned = Wide != Long && Rng.Next() < 0.5, Flip = Rng.Next() < 0.5;
	std::optional<FloorPlan> Found = PlanAt(Tpl, Anchor.Q - (Turned ? Long : Wide) / 2, Anchor.R - (Turned ? Wide : Long) / 2, Turned, Flip);
	if (!Found) return false;
	FloorPlan& Plan = *Found; const std::vector<Tile*>& Parts = Plan.Tiles; int Low = Parts[0]->Level, High = Low, NearC = 1 << 20, FarC = 0; double Y = 0;
	for (const Tile* T : Parts) {
		if (T->Building >= 0 || IsWater(*T) || T->Walkway || T->Stair || T->GateTile) return false;
		Low = std::min(Low, T->Level); High = std::max(High, T->Level); Y += T->Y;
		const int Dist = HexDistance(T->Q, T->R, Cq, Cr); NearC = std::min(NearC, Dist); FarC = std::max(FarC, Dist);
	}
	if (High - Low >= 2) return false;
	Y /= double(Parts.size()); Plan.Level = int(RoundHalfUp(Y));
	// Free ground all round: no other building, no wall through the plan, room at the town wall and its gates.
	std::vector<OuterEdge> Outward;
	for (Tile* T : Parts) for (int E = 0; E < 6; E++) {
		Tile* N = NeighborTile(*T, E);
		if (N && std::find(Parts.begin(), Parts.end(), N) != Parts.end()) { if (T->Edges[E] != Edge::Open) return false; continue; }
		if (N && (N->Building >= 0 || N->Walkway || N->Stair || N->GateTile || T->Edges[E] != Edge::Open)) return false;
		Outward.push_back({T, E, N, WallOf(Plan, *T, E), false});
	}
	const int RingRadius = CityWall ? CityWall : Palisade;
	if (RingRadius && FarC > RingRadius - 2 && (CityWall || NearC < RingRadius + 2)) return false;
	if (!OpenDoors(Tpl, Plan, Outward)) return false;

	Building B; B.Id = int(Buildings.size()); B.Key = Key; B.Name = Tpl["name"].Str(); B.Tiles = Parts; B.Y = Y;
	const Edge Wall = Tpl["wall"] ? EdgeFromName(Tpl["wall"].Str()) : Edge::Wall;
	for (Tile* T : Parts) { T->Skin = T->Floor; T->Building = B.Id; T->Floor = W.Floor(Tpl["floor"].Str()); T->Y = Y; T->Level = Plan.Level; }
	std::vector<const OuterEdge*> Walls;
	for (const OuterEdge& O : Outward) if (O.Open) B.DoorCount++; else { SetEdge(*O.T, O.E, Wall); SetEdgeInfo(*O.T, O.E, "house"); }
	for (const OuterEdge& O : Outward) if (!O.Open && O.N && O.T->Edges[O.E] == Edge::Wall) Walls.push_back(&O);
	for (int I = 0; I < Tpl["windows"].Int() && !Walls.empty(); I++) { const auto It = Walls.begin() + Rng.Below(int(Walls.size())); SetEdge(*(*It)->T, (*It)->E, Edge::WallTransparent); Walls.erase(It); }
	B.Look = Rng.Next();
	// Closed blocks (no door) are solid: nobody can enter, nobody can see through.
	if (!B.DoorCount) for (Tile* T : Parts) { T->Solid = true; for (int E = 0; E < 6; E++) SetEdgeInfo(*T, E, nullptr); }
	B.Plan = std::move(Plan); B.Outward = std::move(Outward); Buildings.push_back(std::move(B));
	return true;
}
void Battlefield::PlaceBuildings(const Json& Set, double Count, int InnerRadius) {
	const auto CountOf = [this](const std::string& Key) { return std::count_if(Buildings.begin(), Buildings.end(), [&](const Building& B) { return B.Key == Key; }); };
	std::vector<std::pair<std::string, double>> Mix; for (const Json& E : Set["mix"].Items()) Mix.emplace_back(E.At(0).Str(), E.At(1).Num());
	// The church is tried close to the center first.
	if (Set["first"]) { bool Ok = false; for (int A = 0; A < 160 && !Ok; A++) Ok = TryBuilding(Set["first"].Str(), A < 80 ? 3 : InnerRadius); }
	double Fails = 0;
	while (double(Buildings.size()) - double(CountOf("walltower")) < Count && Fails < 30) {
		const std::string Key = PickWeighted(Mix); bool Ok = false;
		if ((Key == "keep" && CountOf(Key) >= 1) || (Key == "stonetower" && CountOf(Key) >= 2)) { Fails += 0.5; continue; }
		for (int A = 0; A < 25 && !Ok; A++) Ok = TryBuilding(Key, InnerRadius);
		if (!Ok) Fails++;
	}
}

} // namespace hb
