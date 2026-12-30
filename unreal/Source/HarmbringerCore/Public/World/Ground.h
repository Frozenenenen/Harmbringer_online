// The ground of northern Germany: height and floor type of every tile of the world map.
#pragma once
#include "Base/Api.h"
#include "Data/GameData.h"
#include <cstdint>
#include <span>

namespace hb {

class HARMBRINGERCORE_API Ground {
public:
	// Heights: 16-bit values, row by row (heights.bin). False if the size does not fit the data.
	bool Load(const GameData& Rules, std::span<const uint8_t> Heights);

	int Width = 0, Height = 0;
	bool InMap(int Q, int R) const { return Q >= 0 && R >= 0 && Q < Width && R < Height; }
	double HeightAt(int Q, int R) const { return TileHeight[Index(Q, R)]; }      // of the battle tile
	double MetersAt(int Q, int R) const { return Meters[Index(Q, R)]; }
	int FloorAt(int Q, int R) const { return TileFloor[Index(Q, R)]; }

private:
	std::vector<float> Meters, TileHeight;
	std::vector<uint8_t> TileFloor;
	size_t Index(int Q, int R) const { return size_t(R) * size_t(Width) + size_t(Q); }
};

} // namespace hb
