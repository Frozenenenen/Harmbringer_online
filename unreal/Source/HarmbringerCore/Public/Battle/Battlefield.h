// The battlefield around a place: ground from the world map, houses, walls, fences and scenery. Always the same for the same place.
#pragma once
#include "Base/Api.h"
#include "Base/Hex.h"
#include "World/Ground.h"
#include <functional>
#include <map>
#include <optional>

namespace hb {

struct Unit;

enum class Edge : uint8_t { Open, Cover, Wall, WallDestructible, WallTransparent, Gate };
constexpr bool BlocksMelee(Edge E) { return E >= Edge::Wall; }
constexpr bool BlocksSight(Edge E) { return E == Edge::Wall || E == Edge::WallDestructible || E == Edge::Gate; }
HARMBRINGERCORE_API const char* EdgeName(Edge E);
HARMBRINGERCORE_API Edge EdgeFromName(std::string_view Name);

struct Prop {                                      // tree, boulder, cart ... that blocks tiles
	std::string Kind, Name;
	bool Low = false;                              // does not block the sight
	std::vector<int> Tiles;
	double X = 0, Y = 0, Z = 0, Size = 1, Look = 0, Yaw = 0;
};

struct Tile {
	bool Exists = false;                           // corners outside the map do not
	int Q = 0, R = 0, Floor = 0, Level = 0, Building = -1, Prop = -1;
	int Skin = -1;                                 // floor before a house was built on it
	double Y = 0, Ground = 0;                      // Ground: height below a walkway
	Edge Edges[6] = {};
	Unit* Occupant = nullptr;
	bool HasGround = false, Solid = false, Low = false, Walkway = false, Tower = false, Stair = false, GateTile = false, Rubble = false;
};

struct SiegeEdge { std::string Kind; double Hp = 0, Max = 0; Tile* T = nullptr; int D = 0; };

struct Door { double X = 0, Z = 0; char Wall = 'S'; };
struct OuterEdge { Tile* T = nullptr; int E = 0; Tile* N = nullptr; char Wall = 'S'; bool Open = false; };
struct FloorPlan {
	std::vector<Tile*> Tiles;
	double X = 0, Z = 0, Hx = 0, Hz = 0, HalfU = 0, HalfV = 0;
	Vec2 U, V;                                     // across and along the ridge
	bool Turned = false, Flip = false;
	int Level = 0;
	std::vector<Door> Doors;
};
struct Building {
	int Id = 0;
	std::string Key, Name;
	std::vector<Tile*> Tiles;
	int DoorCount = 0;
	double Y = 0, Look = 0;
	FloorPlan Plan;
	std::vector<OuterEdge> Outward;
};

class HARMBRINGERCORE_API Battlefield {
public:
	// HallowedRadius: holy ground around churches (affliction of the campaign), 0 = none.
	Battlefield(const GameData& InData, const Ground& InGround, const Json& InNode, double HallowedRadius = 0);
	Battlefield(const Battlefield&) = delete;      // tiles point into each other
	Battlefield& operator=(const Battlefield&) = delete;

	const GameData& W;
	const Ground& Land;
	const Json& Node;
	int Core = 0, Size = 0, Cq = 0, Cr = 0, Q0 = 0, R0 = 0, Seed = 1;
	int CityWall = 0, Palisade = 0;                // radius of the ring, 0 = none
	std::vector<Tile> Tiles;
	std::vector<Building> Buildings;
	std::vector<Prop> Props;
	std::map<std::pair<int, int>, SiegeEdge> EdgeInfo;

	Tile* Get(int Q, int R);
	const Tile* Get(int Q, int R) const { return const_cast<Battlefield*>(this)->Get(Q, R); }
	int Index(const Tile& T) const { return (T.R - R0) * Size + (T.Q - Q0); }
	Tile* NeighborTile(const Tile& T, int D) { const HexPos P = Neighbor(T.Q, T.R, D); return Get(P.Q, P.R); }
	const Tile* NeighborTile(const Tile& T, int D) const { return const_cast<Battlefield*>(this)->NeighborTile(T, D); }
	const FloorType& FloorOf(const Tile& T) const { return W.Floors[size_t(T.Floor)]; }
	bool IsWater(const Tile& T) const { return FloorOf(T).Water; }
	bool Walkable(const Tile& T) const { return !T.Solid && FloorOf(T).Walkable(); }
	std::vector<Tile*> TilesWithin(int Q, int R, double Radius);
	const SiegeEdge* EdgeInfoOf(const Tile& T, int D) const;
	void SetEdge(Tile& T, int D, Edge Type);       // on both sides
	void Breach(Tile& T, int D);                   // a wall, gate or palisade falls
	uint32_t Checksum() const;                     // host and guests compare it before a battle starts

private:
	SeededRandom Rng;
	double Hallowed = 0;
	std::string NodeType, NodeId, NodeFaction;

	std::pair<int, int> EdgeKey(const Tile& T, int D) const;
	void SetEdgeInfo(Tile& T, int D, const char* Kind);
	Tile& RandomTileWithin(double Radius);
	std::string PickWeighted(const std::vector<std::pair<std::string, double>>& Mix);
	double AngleOf(const Tile& T) const;

	void Lay();
	void Drain();
	void Build();
	void BuildMythic();
	void ConnectLand();
	void Hallow();
	void Consecrate(const Json& Set);
	std::vector<Tile*> Ring(int Radius, int Gates, double HalfWidth, std::vector<bool>& InGap);
	void PlaceCityWall(int Radius, int Gates);
	void PlacePalisade(int Radius, int Gaps);
	void PlaceFences(double Count);
	// Houses (Buildings.cpp)
	std::optional<FloorPlan> PlanAt(const Json& Tpl, int Q, int R, bool Turned, bool Flip);
	char WallOf(const FloorPlan& Plan, const Tile& T, int D) const;
	bool OpenDoors(const Json& Tpl, FloorPlan& Plan, std::vector<OuterEdge>& Outward);
	bool TryBuilding(const std::string& Key, double Radius);
	void PlaceBuildings(const Json& Set, double Count, int InnerRadius);
	// Trees, boulders, wells (Scenery.cpp)
	bool CanBlock(const std::vector<Tile*>& Block);
	bool PutThing(const std::string& Kind, Tile& T);
	void PlaceScenery();
};

} // namespace hb
