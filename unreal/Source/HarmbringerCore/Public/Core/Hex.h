// Hex grid and deterministic noise. Flat-top hexes, odd columns shifted half a row south.
// Same numbers as src/core/hex.js and src/core/random.js of the browser version.
#pragma once
#include <string_view>
#include <vector>

namespace hb {

constexpr double kPi = 3.14159265358979323846;

struct HexPos { int Q = 0, R = 0; bool operator==(const HexPos&) const = default; };
struct Vec2 { double X = 0, Z = 0; };

// Rounds halves up, like Math.round.
double RoundHalfUp(double X);

// Sizes of a tile (from the game data, set once by World::Load).
struct HexMetrics {
	double Circumradius = 1, Inradius = 0, ColSpacing = 0, RowSpacing = 0;
	void Set(double Radius);
};
const HexMetrics& Metrics();
void SetMetrics(double Radius);

constexpr int Opposite(int D) { return (D + 3) % 6; }
HexPos Neighbor(int Q, int R, int D);              // 0=N, 1=NE, 2=SE, 3=S, 4=SW, 5=NW
Vec2 HexToWorld(int Q, int R);
HexPos WorldToHex(double X, double Z);
int HexDistance(int Q1, int R1, int Q2, int R2);
std::vector<HexPos> HexLine(int Q1, int R1, int Q2, int R2);
int DirectionTo(int Q1, int R1, int Q2, int R2);   // -1 if not adjacent
Vec2 EdgeDirection(int D);
int VectorToDirection(double X, double Z);

double Hash2(double Q, double R, double Seed);     // 0..1
double Smoothstep01(double T);
double ValueNoise(double Q, double R, double Cell, double Seed);
int StringSeed(std::string_view S);

// Repeatable sequence on top of Hash2.
class SeededRandom {
public:
	explicit SeededRandom(double InSeed = 1) : Seed(InSeed) {}
	double Next() { ++Count; return Hash2(Count * 1.37, Seed * 0.71 + Count * 0.13, Seed); }
	int Below(int N);                              // 0..N-1
private:
	double Seed;
	int Count = 0;
};

} // namespace hb
