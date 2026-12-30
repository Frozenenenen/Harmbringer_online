// Trees, boulders, wells, carts: they block tiles, high ones also the sight. Nothing ever closes a way.
#include "Battle/Battlefield.h"
#include <algorithm>
#include <cmath>

namespace hb {

// Can these tiles be blocked without cutting off anything? The free tiles around must reach each other close by.
bool Battlefield::CanBlock(const std::vector<Tile*>& Block) {
	const auto In = [&](const Tile* T) { return std::find(Block.begin(), Block.end(), T) != Block.end(); };
	for (size_t I = 0; I < Block.size(); I++) { if (!Block[I]) return false; for (size_t J = 0; J < I; J++) if (Block[I] == Block[J]) return false; }
	const auto Free = [&](const Tile* T) { return T && !In(T) && Walkable(*T); };
	std::vector<Tile*> Rim;
	for (const Tile* T : Block) {
		if (T->Building >= 0 || !Walkable(*T) || IsWater(*T) || T->Walkway || T->Stair || T->GateTile || std::abs(T->Level - Block[0]->Level) > 1) return false;
		for (int D = 0; D < 6; D++) {
			Tile* N = NeighborTile(*T, D);
			if (!N || N->GateTile || N->Stair || (N->Building >= 0 && N->Edges[Opposite(D)] == Edge::Open)) return false;
			if (Free(N) && std::find(Rim.begin(), Rim.end(), N) == Rim.end()) Rim.push_back(N);
		}
	}
	if (Rim.size() < 3) return false;
	const auto Near = [&](const Tile& T) { return std::any_of(Block.begin(), Block.end(), [&](const Tile* X) { return HexDistance(X->Q, X->R, T.Q, T.R) <= 3; }); };
	std::vector<bool> Seen(Tiles.size(), false); std::vector<Tile*> Queue{Rim[0]}; Seen[size_t(Index(*Rim[0]))] = true;
	for (size_t H = 0; H < Queue.size(); H++) for (int D = 0; D < 6; D++) {
		const Tile& T = *Queue[H]; Tile* N = NeighborTile(T, D);
		if (Free(N) && !Seen[size_t(Index(*N))] && Near(*N) && T.Edges[D] == Edge::Open && std::abs(N->Level - T.Level) < 2) { Seen[size_t(Index(*N))] = true; Queue.push_back(N); }
	}
	return std::all_of(Rim.begin(), Rim.end(), [&](const Tile* T) { return Seen[size_t(Index(*T))]; });
}
bool Battlefield::PutThing(const std::string& Kind, Tile& T) {
	const Json& Thing = W.Tables["scenery"]["things"][Kind]; const int D = Rng.Below(6), Count = Thing.At(3).IsNull() ? 1 : Thing.At(3).Int();
	const std::string Model = Thing.At(4).IsNull() ? Kind : Thing.At(4).Str();
	if (!W.Tables["models"].Has(Model)) return false;
	std::vector<Tile*> Block{&T}; if (Count > 1) Block.push_back(NeighborTile(T, D)); if (Count > 2) Block.push_back(NeighborTile(T, (D + 1) % 6));
	if (!CanBlock(Block)) return false;
	Prop P; P.Kind = Model; P.Name = Thing.At(0).Str(); P.Low = Thing.At(1).Bool(); P.Y = Block[0]->Y;
	for (const Tile* X : Block) { const Vec2 C = HexToWorld(X->Q, X->R); P.X += C.X; P.Z += C.Z; P.Y = std::min(P.Y, X->Y); P.Tiles.push_back(Index(*X)); }
	P.X /= Count; P.Z /= Count; P.Size = Thing.At(2).Num() * (0.9 + 0.2 * Rng.Next()); P.Look = Rng.Next();
	const Vec2 E = EdgeDirection(D); P.Yaw = Count == 2 ? std::atan2(-E.Z, E.X) : Rng.Next() * kPi * 2;
	for (Tile* X : Block) { X->Solid = true; X->Low = P.Low; X->Prop = int(Props.size()); }
	Props.push_back(std::move(P)); return true;
}
void Battlefield::PlaceScenery() {
	const Json& Tables = W.Tables["scenery"];
	// What belongs to the place stands between the houses, a well close to the middle.
	if (!Node["encounter"].Bool()) for (const Json& Kind : Tables["place"][NodeType].Items())
		for (int A = 0; A < 25; A++) if (PutThing(Kind.Str(), RandomTileWithin(Kind.Str() == "brunnen" ? 3 + A / 8.0 : std::max(4.0, Core / 2.0 - 2)))) break;
	if (NodeFaction == "SPREEWALD" && NodeType != "CHRISTIAN") for (int A = 0; A < 20; A++) if (PutThing("k_saeule", RandomTileWithin(4))) break;
	struct Growth { double Share = 0; std::vector<std::pair<std::string, double>> Mix; };
	std::vector<Growth> ByFloor(W.Floors.size());
	for (const auto& [Key, Share] : Tables["share"].Members()) { Growth& G = ByFloor[size_t(W.Floor(Key))]; G.Share = Share.Num(); for (const auto& [Kind, Weight] : Tables["kinds"][Key].Members()) G.Mix.emplace_back(Kind, Weight.Num()); }
	for (Tile& T : Tiles) {
		if (!T.Exists || T.Solid) continue;
		const Growth& G = ByFloor[size_t(T.Floor)]; if (G.Share <= 0 || Rng.Next() >= G.Share || HexDistance(T.Q, T.R, Cq, Cr) < 2) continue;
		PutThing(PickWeighted(G.Mix), T);
	}
}

} // namespace hb
