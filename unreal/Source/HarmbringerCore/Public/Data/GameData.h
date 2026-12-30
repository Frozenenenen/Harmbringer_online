// Everything that never changes during a campaign: units, floors, places, rule tables. Read once, then only passed around as const.
#pragma once
#include "Base/Api.h"
#include "Base/Json.h"
#include "Data/UnitDef.h"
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

class HARMBRINGERCORE_API GameData {
public:
	// Text: file made by Tools/export_data.js. On failure Error says what is wrong.
	bool Load(std::string_view Text, std::string* Error = nullptr);

	Json Data;                                     // the data of the browser version, as it is
	Json Tables;                                   // rule tables that live in its source code
	std::vector<FloorType> Floors;
	std::unordered_map<std::string, UnitDef> Units;
	int Width = 0, Height = 0;                     // tiles of the world map
	double WaterLevel = 0;

	int Floor(std::string_view Key) const;         // index of a floor type, -1 if unknown
	const Json* Node(std::string_view Id) const;   // a place, null if unknown
	double Effectiveness(Power P, Defense D) const { return PowerDefense[size_t(P)][size_t(D)]; }      // percent

private:
	std::unordered_map<std::string, int> FloorIndex;
	double PowerDefense[size_t(Power::Count)][size_t(Defense::Count)] = {};
	void LoadFloors();
	bool LoadUnits(std::string& Error);
	bool LoadPowerDefense(std::string& Error);
};

} // namespace hb
