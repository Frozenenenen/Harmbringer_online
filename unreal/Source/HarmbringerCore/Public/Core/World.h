// Game data and the ground of northern Germany (heights and floor types of all tiles).
#pragma once
#include "Core/Hex.h"
#include "Core/Json.h"
#include <cstdint>
#include <span>
#include <string>
#include <unordered_map>
#include <vector>

namespace hb {

struct FloorType {
	std::string Key, Name;
	int MoveCost = 1;                              // -1: impassable
	bool Water = false;
	double DamageUndead = 0, HealUndead = 0;       // per round
	bool Walkable() const { return MoveCost >= 0; }
};

// Rules of one unit type. A battle works on copies, bonuses change them.
struct UnitDef {
	std::string Type, Name, Power, Defense, Rank, Role, Aura;
	double Hp = 1, Damage = 0, SoulShield = 0, MagicResist = 0, Initiative = 10, Energy = 0, Noise = 0, Scent = 0;
	int Range = 1, Move = 1, Size = 1;
	bool Flying = false, Spectral = false, Counter = false, Swimmer = false;
	std::vector<std::string> Traits, Abilities;
	bool HasTrait(std::string_view T) const;
	bool HasAbility(std::string_view A) const;
};

class World {
public:
	// GameData: data file made by tools/unreal/export_data.js. Heights: 16-bit values, row by row.
	bool Load(std::string_view GameData, std::span<const uint8_t> Heights, std::string* Error = nullptr);

	Json Data;                                     // everything
	Json Tables;                                   // rule tables that live in the source code of the browser version
	int Width = 0, Height = 0;
	double WaterLevel = 0;
	std::vector<FloorType> Floors;
	std::unordered_map<std::string, UnitDef> Units;
	std::vector<std::string> Afflictions;          // chosen for the current campaign

	int Floor(std::string_view Key) const;         // index of a floor type, -1 if unknown
	bool InMap(int Q, int R) const { return Q >= 0 && R >= 0 && Q < Width && R < Height; }
	double HeightAt(int Q, int R) const { return TileHeight[size_t(R) * size_t(Width) + size_t(Q)]; }
	double MetersAt(int Q, int R) const { return Meters[size_t(R) * size_t(Width) + size_t(Q)]; }
	int FloorAt(int Q, int R) const { return TileFloor[size_t(R) * size_t(Width) + size_t(Q)]; }
	const Json* Affliction(std::string_view Id) const;     // rules of an active affliction or null
	const Json* Node(std::string_view Id) const;

private:
	std::vector<float> Meters, TileHeight;
	std::vector<uint8_t> TileFloor;
	std::unordered_map<std::string, int> FloorIndex;
	void LoadFloors();
	void LoadUnits();
	void LoadGround(std::span<const uint8_t> Heights);
};

} // namespace hb
