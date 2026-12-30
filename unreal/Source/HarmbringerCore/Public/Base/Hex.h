// Hex grid and deterministic noise. Flat-top hexes, odd columns shifted half a row south.
// Same numbers as src/core/hex.js and src/core/random.js of the browser version.
#pragma once
#include "Base/Api.h"
#include "Base/Math.h"
#include <string_view>
#include <vector>

namespace hb {

struct HexPos { int Q = 0, R = 0; bool operator==(const HexPos&) const = default; };
struct Vec2 { double X = 0, Z = 0; };

// Sizes of a tile. The radius is fixed, GameData::Load refuses data made for another one.
inline constexpr double kHexRadius = 3;
inline constexpr double kHexInradius = kHexRadius * 1.7320508075688772 / 2;      // center to the middle of an edge
inline constexpr double kColSpacing = 1.5 * kHexRadius;
inline constexpr double kRowSpacing = 2 * kHexInradius;

constexpr int Opposite(int D) { return (D + 3) % 6; }
HARMBRINGERCORE_API HexPos Neighbor(int Q, int R, int D);              // 0=N, 1=NE, 2=SE, 3=S, 4=SW, 5=NW
HARMBRINGERCORE_API Vec2 HexToWorld(int Q, int R);
HARMBRINGERCORE_API HexPos WorldToHex(double X, double Z);
HARMBRINGERCORE_API int HexDistance(int Q1, int R1, int Q2, int R2);
HARMBRINGERCORE_API std::vector<HexPos> HexLine(int Q1, int R1, int Q2, int R2);
HARMBRINGERCORE_API int DirectionTo(int Q1, int R1, int Q2, int R2);   // -1 if not adjacent
HARMBRINGERCORE_API Vec2 EdgeDirection(int D);
HARMBRINGERCORE_API int VectorToDirection(double X, double Z);

HARMBRINGERCORE_API double Hash2(double Q, double R, double Seed);     // 0..1
HARMBRINGERCORE_API double Smoothstep01(double T);
HARMBRINGERCORE_API double ValueNoise(double Q, double R, double Cell, double Seed);
HARMBRINGERCORE_API int StringSeed(std::string_view S);

// Repeatable sequence on top of Hash2.
class HARMBRINGERCORE_API SeededRandom {
public:
	explicit SeededRandom(double InSeed = 1) : Seed(InSeed) {}
	double Next() { ++Count; return Hash2(Count * 1.37, Seed * 0.71 + Count * 0.13, Seed); }
	int Below(int N);                              // 0..N-1
private:
	double Seed;
	int Count = 0;
};

} // namespace hb
