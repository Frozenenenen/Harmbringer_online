#include "Battle/Battlefield.h"
#include <algorithm>
#include <cmath>

namespace hb {

static constexpr const char* EdgeNames[] = {"OPEN", "COVER", "WALL", "WALL_DESTRUCTIBLE", "WALL_TRANSPARENT", "GATE"};
const char* EdgeName(Edge E) { return EdgeNames[size_t(E)]; }
Edge EdgeFromName(std::string_view Name) { for (size_t I = 0; I < 6; I++) if (Name == EdgeNames[I]) return Edge(I); return Edge::Open; }

Battlefield::Battlefield(const GameData& InData, const Ground& InGround, const Json& InNode, double HallowedRadius)
	: W(InData), Land(InGround), Node(InNode), Hallowed(HallowedRadius), NodeType(InNode["type"].Str()), NodeId(InNode["id"].Str()), NodeFaction(InNode["faction"].Str()) {
	const Json& Approach = W.Tables["approach"];
	Core = Node["size"].Int();
	// The settlement is laid out for Core; around it lies open land to sneak up through.
	Size = Node["encounter"].Bool() ? Core : std::max(Core, Core <= 16 ? Approach["small"].Int() : Approach["large"].Int());
	Cq = Node["q"].Int(); Cr = Node["r"].Int(); Q0 = Cq - Size / 2; R0 = Cr - Size / 2;
	Seed = StringSeed(NodeId); Rng = SeededRandom(Seed);
	Lay(); Drain(); Build();
}

Tile* Battlefield::Get(int Q, int R) {
	const int I = Q - Q0, J = R - R0;
	if (I < 0 || J < 0 || I >= Size || J >= Size) return nullptr;
	Tile& T = Tiles[size_t(J * Size + I)];
	return T.Exists ? &T : nullptr;
}
std::vector<Tile*> Battlefield::TilesWithin(int Q, int R, double Radius) {
	std::vector<Tile*> Out;
	for (Tile& T : Tiles) if (T.Exists && HexDistance(Q, R, T.Q, T.R) <= Radius) Out.push_back(&T);
	return Out;
}
std::pair<int, int> Battlefield::EdgeKey(const Tile& T, int D) const {
	const Tile* N = NeighborTile(T, D); const int A = Index(T), B = N ? Index(*N) : -1 - D;
	return {std::min(A, B), std::max(A, B)};
}
void Battlefield::SetEdgeInfo(Tile& T, int D, const char* Kind) {
	if (!Kind) { EdgeInfo.erase(EdgeKey(T, D)); return; }
	const double Hp = W.Tables["siegeEdges"][Kind]["hp"].Num();
	EdgeInfo[EdgeKey(T, D)] = {Kind, Hp, Hp, &T, D};
}
const SiegeEdge* Battlefield::EdgeInfoOf(const Tile& T, int D) const { const auto It = EdgeInfo.find(EdgeKey(T, D)); return It == EdgeInfo.end() ? nullptr : &It->second; }
void Battlefield::SetEdge(Tile& T, int D, Edge Type) { T.Edges[D] = Type; if (Tile* N = NeighborTile(T, D)) N->Edges[Opposite(D)] = Type; }

Tile& Battlefield::RandomTileWithin(double Radius) {
	for (int K = 0; K < 50; K++) {
		const int Q = Cq + int(RoundHalfUp((Rng.Next() * 2 - 1) * Radius)), R = Cr + int(RoundHalfUp((Rng.Next() * 2 - 1) * Radius));
		Tile* T = Get(Q, R);
		if (T && HexDistance(Q, R, Cq, Cr) <= Radius) return *T;
	}
	return *Get(Cq, Cr);
}
std::string Battlefield::PickWeighted(const std::vector<std::pair<std::string, double>>& Mix) {
	double Sum = 0; for (const auto& E : Mix) Sum += E.second;
	double X = Rng.Next() * Sum;
	for (const auto& E : Mix) { X -= E.second; if (X < 0) return E.first; }
	return Mix.back().first;
}

// Slowing ground: on the world map its patches are as large as a battlefield. Here only small islands of it stay.
void Battlefield::Lay() {
	const Json& Slow = W.Tables["slowGround"]; const double Cell = Slow["cell"].Num(), Keep = Slow["keep"].Num();
	std::vector<int> Firm(W.Floors.size(), -1);
	for (const auto& [From, To] : Slow["firm"].Members()) Firm[size_t(W.Floor(From))] = W.Floor(To.Str());
	Tiles.assign(size_t(Size) * size_t(Size), Tile());
	for (int J = 0; J < Size; J++) for (int I = 0; I < Size; I++) {
		const int Q = Q0 + I, R = R0 + J; if (!Land.InMap(Q, R)) continue;
		Tile& T = Tiles[size_t(J * Size + I)]; const int F = Land.FloorAt(Q, R), Hard = Firm[size_t(F)];
		T.Exists = true; T.Q = Q; T.R = R; T.Y = Land.HeightAt(Q, R); T.Level = int(RoundHalfUp(T.Y));
		T.Floor = Hard >= 0 && ValueNoise(Q, R, Cell, 11) < Keep ? Hard : F;
	}
}
// Marsh towns lie just below sea level: behind the dikes the land is dry. Mythic places get tidal flats.
void Battlefield::Drain() {
	const int Shallow = W.Floor("SHALLOW_WATER"), Deep = W.Floor("DEEP_WATER"); const Json& Slow = W.Tables["slowGround"];
	std::vector<Tile*> Dry;
	for (Tile& T : Tiles) {
		if (!T.Exists || T.Floor != Shallow || ValueNoise(T.Q, T.R, Slow["cell"].Num(), 12) >= Slow["keep"].Num()) continue;
		bool Coast = false; for (int D = 0; D < 6; D++) { const Tile* N = NeighborTile(T, D); Coast |= N && N->Floor == Deep; }
		if (!Coast) Dry.push_back(&T);
	}
	for (Tile* T : Dry) { T->Floor = W.Floor(NodeType == "MYTHIC" ? "WATT" : "GRASS_SHORT"); T->Y = std::max(T->Y, W.WaterLevel + 0.25); T->Level = int(RoundHalfUp(T->Y)); }
}

void Battlefield::Build() {
	const Json& Set = W.Data["buildingSets"][NodeType];
	if (NodeType == "WORLDLY") {
		for (Tile* T : TilesWithin(Cq, Cr, 3)) if (!IsWater(*T)) T->Floor = W.Floor("COBBLESTONE");
		if (Core >= Set["cityWallMinSize"].Num()) PlaceCityWall(Set["cityWallRadius"].Int(), Set["gates"].Int());
		else if (Set["palisadeRadius"] && Core >= 16) PlacePalisade(Set["palisadeRadius"].Int(), Set["palisadeGaps"].Int());
	}
	if (Set) {
		const double Count = Set.Has("count") ? Set["count"].Num() : Set["countPer16"].Num() * Core / 16, Fences = Set.Has("fences") ? Set["fences"].Num() : Set["fencesPer16"].Num() * Core / 16;
		PlaceBuildings(Set, std::min(Count, Set["max"] ? Set["max"].Num() : 99), Core / 2 - 1);
		if (NodeType == "CHRISTIAN") Consecrate(Set); else if (Hallowed > 0) Hallow();
		PlaceFences(Fences);
	}
	if (NodeType == "MYTHIC") BuildMythic();
	ConnectLand();
	PlaceScenery();
}
void Battlefield::BuildMythic() {
	if (NodeId == "teufelsmoor") for (Tile* T : TilesWithin(Cq, Cr, 4)) if (!IsWater(*T)) T->Floor = W.Floor("BOG");
	for (Tile* T : TilesWithin(Cq, Cr, 2)) if (!IsWater(*T)) T->Floor = W.Floor("PAGAN_GROUND");
	// Standing stones: single cover edges near the center.
	const int Stones = 6 + Rng.Below(5);
	for (int K = 0, Placed = 0; K < 80 && Placed < Stones; K++) {
		Tile& T = RandomTileWithin(4); const int D = Rng.Below(6);
		if (!NeighborTile(T, D) || T.Edges[D] != Edge::Open || IsWater(T)) continue;
		SetEdge(T, D, Edge::Cover); Placed++;
	}
	// The drowned places are fought over at low tide: tidal flats and tideways instead of the sea.
	if (NodeId != "rungholt" && (NodeFaction != "WATTENMEER" || NodeId == "vineta")) return;
	const int Deep = W.Floor("DEEP_WATER");
	for (Tile& T : Tiles) if (T.Exists && T.Floor == Deep) { const double X = Rng.Next(); T.Floor = W.Floor(X < 0.88 ? "WATT" : X < 0.95 ? "MUD" : "SHALLOW_WATER"); }
}

// Every piece of walkable ground must be reachable: islands get fords along the shortest way through deep water.
void Battlefield::ConnectLand() {
	const int N = int(Tiles.size()); std::vector<int> Comp(size_t(N), -1), Sizes;
	const auto Ok = [this](const Tile* T) { return T && T->Exists && Walkable(*T); };
	for (int I = 0; I < N; I++) {
		if (Comp[size_t(I)] >= 0 || !Ok(&Tiles[size_t(I)])) continue;
		const int Id = int(Sizes.size()); std::vector<int> Stack{I}; Comp[size_t(I)] = Id; int Count = 0;
		while (!Stack.empty()) {
			const int K = Stack.back(); Stack.pop_back(); Count++;
			for (int D = 0; D < 6; D++) { const Tile* M = NeighborTile(Tiles[size_t(K)], D); if (!Ok(M)) continue; const int J = Index(*M); if (Comp[size_t(J)] < 0) { Comp[size_t(J)] = Id; Stack.push_back(J); } }
		}
		Sizes.push_back(Count);
	}
	if (Sizes.size() < 2) return;
	const int Main = int(std::max_element(Sizes.begin(), Sizes.end()) - Sizes.begin()); size_t Joined = 1;
	for (int Round = 0; Round < 40 && Joined < Sizes.size(); Round++) {
		std::vector<int> Prev(size_t(N), -2), Queue; int Hit = -1;
		for (int I = 0; I < N; I++) if (Comp[size_t(I)] == Main) { Prev[size_t(I)] = -1; Queue.push_back(I); }
		for (size_t H = 0; H < Queue.size() && Hit < 0; H++) for (int D = 0; D < 6; D++) {
			const Tile* M = NeighborTile(Tiles[size_t(Queue[H])], D); if (!M) continue;
			const size_t J = size_t(Index(*M)); if (Prev[J] != -2) continue;
			if (Ok(M)) { if (Comp[J] != Main) { Prev[J] = Queue[H]; Hit = int(J); break; } }
			else { Prev[J] = Queue[H]; Queue.push_back(int(J)); }
		}
		if (Hit < 0) break;
		for (int K = Prev[size_t(Hit)]; K >= 0 && Prev[size_t(K)] != -1; K = Prev[size_t(K)]) { Tiles[size_t(K)].Floor = W.Floor("SHALLOW_WATER"); Comp[size_t(K)] = Main; }
		const int C = Comp[size_t(Hit)]; for (int& X : Comp) if (X == C) X = Main;
		Joined++;
	}
}

void Battlefield::Hallow() {
	for (const Building& B : Buildings) if (B.Key == "church" || B.Key == "chapel")
		for (Tile* T : TilesWithin(B.Tiles[0]->Q, B.Tiles[0]->R, Hallowed)) if (!IsWater(*T) && (T->Building < 0 || T->Building == B.Id)) T->Floor = W.Floor("HOLY_GROUND");
}
// Christian places: holy ground around the church, the graveyard next to it.
void Battlefield::Consecrate(const Json& Set) {
	const auto Church = std::find_if(Buildings.begin(), Buildings.end(), [&](const Building& B) { return B.Key == Set["first"].Str(); });
	if (Church == Buildings.end()) return;
	const Tile& C0 = *Church->Tiles[0]; std::vector<bool> Holy(Tiles.size(), false);
	const double HolyRadius = Set["holyRadius"].Num(), GraveRadius = Set["graveyardRadius"].Num();
	for (Tile* T : TilesWithin(C0.Q, C0.R, HolyRadius + Hallowed)) {
		if (IsWater(*T) || (T->Building >= 0 && T->Building != Church->Id)) continue;
		T->Floor = W.Floor("HOLY_GROUND"); Holy[size_t(Index(*T))] = true;
	}
	const auto Free = [&](const Tile& T) { return !IsWater(T) && T.Building < 0 && !Holy[size_t(Index(T))]; };
	Tile* Best = nullptr; double BestScore = -1;
	for (Tile* C : TilesWithin(C0.Q, C0.R, HolyRadius + GraveRadius + 2)) {
		if (HexDistance(C->Q, C->R, C0.Q, C0.R) < HolyRadius + GraveRadius) continue;
		double Score = 0; for (const Tile* T : TilesWithin(C->Q, C->R, GraveRadius)) Score += Free(*T);
		Score += Rng.Next() * 0.5;
		if (Score > BestScore) { BestScore = Score; Best = C; }
	}
	if (Best) for (Tile* T : TilesWithin(Best->Q, Best->R, GraveRadius)) if (Free(*T)) T->Floor = W.Floor("GRAVEYARD_GROUND");
}

double Battlefield::AngleOf(const Tile& T) const { const Vec2 C = HexToWorld(Cq, Cr), P = HexToWorld(T.Q, T.R); return std::atan2(P.X - C.X, P.Z - C.Z); }
// Tiles of the ring sorted by angle, and which of them lie in one of the gaps.
std::vector<Tile*> Battlefield::Ring(int Radius, int Gates, double HalfWidth, std::vector<bool>& InGap) {
	const double Offset = Rng.Next() * kPi * 2; std::vector<Tile*> Out;
	for (Tile& T : Tiles) if (T.Exists && HexDistance(T.Q, T.R, Cq, Cr) == Radius) Out.push_back(&T);
	std::stable_sort(Out.begin(), Out.end(), [this](const Tile* A, const Tile* B) { return AngleOf(*A) < AngleOf(*B); });
	InGap.assign(Tiles.size(), false);
	for (const Tile* T : Out) for (int G = 0; G < Gates; G++) {
		const double Ga = Offset + G * kPi * 2 / Gates, A = AngleOf(*T);
		if (std::abs(std::atan2(Sin(A - Ga), Cos(A - Ga))) < HalfWidth) InGap[size_t(Index(*T))] = true;
	}
	return Out;
}
// A stone ring with a raised walkway, towers every few tiles and beside the gates, and stairs on the inside.
void Battlefield::PlaceCityWall(int Radius, int Gates) {
	std::vector<bool> InGap; std::vector<Tile*> Walk; const auto Dist = [this](const Tile& T) { return HexDistance(T.Q, T.R, Cq, Cr); };
	for (Tile* T : Ring(Radius, Gates, 1.6 / Radius, InGap)) {
		if (IsWater(*T)) continue;
		const bool Gap = InGap[size_t(Index(*T))];
		for (int D = 0; D < 6; D++) {
			const Tile* N = NeighborTile(*T, D); if (!N || Dist(*N) != Radius + 1 || IsWater(*N)) continue;
			SetEdge(*T, D, Gap ? Edge::Gate : Edge::Wall); SetEdgeInfo(*T, D, Gap ? "gate" : "city");
		}
		if (Gap) { T->Floor = W.Floor("COBBLESTONE"); T->GateTile = true; continue; }
		T->Ground = T->Y; T->HasGround = true; T->Y += 2; T->Level = int(RoundHalfUp(T->Y)); T->Floor = W.Floor("STONE_FLOOR"); T->Walkway = true; Walk.push_back(T);
	}
	for (size_t I = 0; I < Walk.size(); I++) {
		Tile& T = *Walk[I]; bool NextToGate = false;
		for (int D = 0; D < 6; D++) { const Tile* N = NeighborTile(T, D); NextToGate |= N && N->GateTile; }
		if (I % 6 != 0 && !NextToGate) continue;
		T.Y += 1; T.Level = int(RoundHalfUp(T.Y)); T.Tower = true; T.Building = int(Buildings.size());
		Building B; B.Id = T.Building; B.Key = "walltower"; B.Name = "Mauerturm"; B.Tiles = {&T}; Buildings.push_back(std::move(B));
	}
	for (size_t I = 0; I < Walk.size(); I++) {
		const Tile& T = *Walk[I]; if (T.Tower || I % 5 != 2) continue;
		for (int D = 0; D < 6; D++) {
			Tile* N = NeighborTile(T, D);
			if (!N || N->Walkway || N->GateTile || N->Building >= 0 || IsWater(*N) || Dist(*N) != Radius - 1) continue;
			N->Y = T.Y - 1; N->Level = int(RoundHalfUp(N->Y)); N->Floor = W.Floor("STONE_FLOOR"); N->Stair = true; break;
		}
	}
	CityWall = Radius;
}
void Battlefield::PlacePalisade(int Radius, int Gaps) {
	Palisade = Radius; std::vector<bool> InGap;
	for (Tile* T : Ring(Radius, Gaps, 1.3 / Radius, InGap)) {
		if (IsWater(*T) || InGap[size_t(Index(*T))] || T->Building >= 0) continue;
		for (int D = 0; D < 6; D++) {
			const Tile* N = NeighborTile(*T, D);
			if (!N || IsWater(*N) || N->Building >= 0 || HexDistance(N->Q, N->R, Cq, Cr) != Radius + 1 || T->Edges[D] != Edge::Open) continue;
			SetEdge(*T, D, Edge::WallDestructible); SetEdgeInfo(*T, D, "palisade");
		}
	}
}
// What matters for the rules, without heights in fractions and looks.
uint32_t Battlefield::Checksum() const {
	uint32_t H = 2166136261u; const auto Mix = [&H](int V) { for (int I = 0; I < 4; I++) { H ^= (uint32_t(V) >> (8 * I)) & 255u; H *= 16777619u; } };
	for (const Tile& T : Tiles) {
		Mix(T.Exists ? T.Floor : -1); Mix(T.Level); Mix(T.Building); Mix(T.Solid + 2 * T.Low + 4 * T.Walkway + 8 * T.Tower + 16 * T.Stair + 32 * T.GateTile);
		for (const Edge E : T.Edges) Mix(int(E));
	}
	return H;
}
// Rubble gives cover; the walkway behind a breached city wall collapses into a ramp.
void Battlefield::Breach(Tile& T, int D) {
	const SiegeEdge* Info = EdgeInfoOf(T, D); const std::string Kind = Info ? Info->Kind : ""; Tile* N = NeighborTile(T, D);
	SetEdgeInfo(T, D, nullptr); SetEdge(T, D, Kind == "city" || Kind == "house" ? Edge::Cover : Edge::Open);
	if (Kind != "city") return;
	for (Tile* X : {&T, N}) {
		if (!X || !(X->Walkway || X->Tower)) continue;
		X->Y = (X->HasGround ? X->Ground : X->Y - 2) + 1; X->Level = int(RoundHalfUp(X->Y)); X->Walkway = X->Tower = false; X->Floor = W.Floor("GRAVEL"); X->Rubble = true;
	}
}
// Lines of 4-6 tiles; one edge of each becomes cover.
void Battlefield::PlaceFences(double Count) {
	for (int F = 0; F < Count; F++) {
		Tile* T = &RandomTileWithin(Core / 2.0 - 2); const int D = Rng.Below(6), Len = 4 + Rng.Below(3), E = (D + 1) % 6;
		for (int I = 0; I < Len && T; I++) {
			if (T->Building >= 0) break;
			const Tile* N = NeighborTile(*T, E);
			if (N && N->Building < 0 && T->Edges[E] == Edge::Open && !IsWater(*T)) SetEdge(*T, E, Edge::Cover);
			T = NeighborTile(*T, D);
		}
	}
}

} // namespace hb
