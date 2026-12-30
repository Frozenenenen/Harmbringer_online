// Prints every battlefield of the C++ core in the same form as reference_fields.js.
#include "Battle/Battlefield.h"
#include "Battle/Combat.h"
#include "Battle/Pathfinding.h"
#include <cstdio>
#include <deque>
#include <fstream>
#include <iterator>
#include <string>

using namespace hb;
static std::string ReadAll(const std::string& Path) { std::ifstream F(Path, std::ios::binary); return {std::istreambuf_iterator<char>(F), {}}; }
static long long N6(double X) { return static_cast<long long>(RoundHalfUp(X * 1e6)); }

static void Dump(const GameData& W, const Ground& Land, const Json& Node, const char* Tag, double Hallowed = 0) {
	Battlefield F(W, Land, Node, Hallowed); std::printf("# %s %s %d\n", Node["id"].Str().c_str(), Tag, F.Size);
	for (const Tile& T : F.Tiles) {
		if (!T.Exists) { std::puts("-"); continue; }
		std::printf("%d %d %lld ", T.Floor, T.Level, N6(T.Y)); for (const Edge E : T.Edges) std::printf("%d", int(E));
		std::printf(" %d %d%d%d%d%d%d\n", T.Building, T.Solid, T.Low, T.Walkway, T.Tower, T.Stair, T.GateTile);
	}
	for (const Building& B : F.Buildings) std::printf("b %s %zu %d %lld\n", B.Key.c_str(), B.Tiles.size(), B.DoorCount, N6(B.Look));
	for (const Prop& P : F.Props) std::printf("p %s %zu %lld %lld %lld %lld %lld %lld\n", P.Kind.c_str(), P.Tiles.size(), N6(P.X), N6(P.Y), N6(P.Z), N6(P.Size), N6(P.Look), N6(P.Yaw));
	for (const auto& [K, E] : F.EdgeInfo) std::printf("e %d %d %s %g\n", K.first, K.second, E.Kind.c_str(), E.Hp);
	std::vector<std::string> Types; for (const char* T : {"skelett", "geist", "knochendrache", "wasserleiche", "fleischriese", "bogner", "priester", "armbrust"}) if (W.Units.count(T)) Types.push_back(T);
	SeededRandom Rng(F.Seed + 5); std::vector<Tile*> Free; std::deque<Unit> Units;
	for (Tile& T : F.Tiles) if (T.Exists && F.Walkable(T) && !F.IsWater(T)) Free.push_back(&T);
	if (Free.size() < 20) return;
	for (int I = 0; I < 16; I++) {
		Tile* T = Free[size_t(Rng.Below(int(Free.size())))]; if (T->Occupant) continue;
		Unit U; U.Id = I; U.Type = Types[size_t(I) % Types.size()]; U.Def = W.Units.at(U.Type); U.Team = I % 3 ? Side::Player : Side::Enemy; U.Q = T->Q; U.R = T->R; U.Hp = 1 + Rng.Below(90);
		Units.push_back(U); T->Occupant = &Units.back();
	}
	for (const Unit& U : Units) {
		const SearchResult S = Reachable(F, U, U.Def.Move + 3); std::printf("w %s %zu ", U.Type.c_str(), S.Tiles.size()); bool First = true;
		for (const Tile* T : S.Tiles) { const size_t I = size_t(F.Index(*T)); std::printf("%s%zu:%g:%d", First ? "" : " ", I, S.Cost[I], S.Prev[I]); First = false; }
		std::puts("");
	}
	for (const Unit& U : Units) for (const Unit& V : Units) {
		const Tile& From = *F.Get(U.Q, U.R); const AttackCheck C = CanAttack(F, U, From, V); const Sight L = LineOfSight(F, From, *F.Get(V.Q, V.R));
		std::printf("a %d%d%d %d%d %g\n", C.Ok, C.Ok && C.Cover, C.Ok && C.Window, L.Clear, L.Cover, &U != &V ? ExpectedDamage(F, U, From, V, C.Ok && C.Cover) : 0);
	}
}

int main(int Argc, char** Argv) {
	if (Argc < 2) return 2;
	const std::string Dir = Argv[1], Data = ReadAll(Dir + "/data_1371.json"), Heights = ReadAll(Dir + "/heights.bin"); GameData W; Ground Land; std::string Error;
	if (!W.Load(Data, &Error) || !Land.Load(W, {reinterpret_cast<const uint8_t*>(Heights.data()), Heights.size()})) { std::fprintf(stderr, "Daten: %s\n", Error.c_str()); return 1; }
	for (const Json& N : W.Data["nodes"].Items()) Dump(W, Land, N, "normal");
	for (int I = 0; I < 40; I++) Dump(W, Land, Json::Parse("{\"id\":\"hinterhalt_" + std::to_string(I) + "\",\"encounter\":true,\"size\":16,\"q\":" + std::to_string(300 + I * 37) + ",\"r\":" + std::to_string(500 + (I * 53) % 700) + ",\"type\":\"ENCOUNTER\",\"faction\":\"WELFEN\"}"), "encounter");
	const double Hallowed = W.Data["afflictions"]["hallowed"]["radius"].Num();
	for (const Json& N : W.Data["nodes"].Items()) if (N["type"].Str() != "MYTHIC") Dump(W, Land, N, "hallowed", Hallowed);
}
