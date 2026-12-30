// A stack of creatures of one type on the battlefield. Hp is the total of the stack, only the top creature can be wounded.
#pragma once
#include "Core/World.h"

namespace hb {

enum class Side : uint8_t { Player, Enemy };

struct Unit {
	int Id = 0;
	std::string Type;
	UnitDef Def;                                   // own copy, bonuses change it
	Side Team = Side::Player;
	std::string Faction;
	double Hp = 1, MaxHp = 1, Shield = 0, NextTick = 0;
	int Q = 0, R = 0, StartCount = 1, Reload = 0;
	bool Alive = true;

	int Count() const;
	double TopHp() const { return Hp - (Count() - 1) * Def.Hp; }
	bool IsSiege() const { return Def.Role == "SIEGE" || Def.Size >= 4 || Type == "huenenkoenig"; }
};

} // namespace hb
