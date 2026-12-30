#include "Core/Hex.h"
#include <algorithm>
#include <cmath>
#include <cstdlib>

namespace hb {

static HexMetrics GMetrics;
void HexMetrics::Set(double Radius) { Circumradius = Radius; Inradius = Radius * std::sqrt(3.0) / 2; ColSpacing = 1.5 * Radius; RowSpacing = 2 * Inradius; }
const HexMetrics& Metrics() { return GMetrics; }
void SetMetrics(double Radius) { GMetrics.Set(Radius); }

double RoundHalfUp(double X) { const double F = std::floor(X); return X - F >= 0.5 ? F + 1 : F; }

static constexpr int EvenQ[6][2] = {{0, -1}, {1, -1}, {1, 0}, {0, 1}, {-1, 0}, {-1, -1}};
static constexpr int OddQ[6][2] = {{0, -1}, {1, 0}, {1, 1}, {0, 1}, {-1, 1}, {-1, 0}};

HexPos Neighbor(int Q, int R, int D) { const int* O = (Q & 1) ? OddQ[D] : EvenQ[D]; return {Q + O[0], R + O[1]}; }
Vec2 HexToWorld(int Q, int R) { return {GMetrics.ColSpacing * Q, GMetrics.RowSpacing * R + ((Q & 1) ? GMetrics.Inradius : 0)}; }

struct Cube { double X, Y, Z; };
static Cube ToCube(int Q, int R) { const int Z = R - (Q - (Q & 1)) / 2; return {double(Q), double(-Q - Z), double(Z)}; }
static HexPos ToOffset(double X, double Z) { const int Q = int(X); return {Q, int(Z) + (Q - (Q & 1)) / 2}; }
static Cube CubeRound(double X, double Y, double Z) {
	double Rx = RoundHalfUp(X), Ry = RoundHalfUp(Y), Rz = RoundHalfUp(Z);
	const double Dx = std::abs(Rx - X), Dy = std::abs(Ry - Y), Dz = std::abs(Rz - Z);
	if (Dx > Dy && Dx > Dz) Rx = -Ry - Rz; else if (Dy > Dz) Ry = -Rx - Rz; else Rz = -Rx - Ry;
	return {Rx, Ry, Rz};
}
HexPos WorldToHex(double X, double Z) {
	const double Fq = (2.0 / 3 * X) / GMetrics.Circumradius, Fr = (-1.0 / 3 * X + std::sqrt(3.0) / 3 * Z) / GMetrics.Circumradius;
	const Cube C = CubeRound(Fq, -Fq - Fr, Fr); return ToOffset(C.X, C.Z);
}
int HexDistance(int Q1, int R1, int Q2, int R2) {
	const Cube A = ToCube(Q1, R1), B = ToCube(Q2, R2);
	return int(std::max({std::abs(A.X - B.X), std::abs(A.Y - B.Y), std::abs(A.Z - B.Z)}));
}
std::vector<HexPos> HexLine(int Q1, int R1, int Q2, int R2) {
	const int N = HexDistance(Q1, R1, Q2, R2); const Cube A = ToCube(Q1, R1), B = ToCube(Q2, R2);
	std::vector<HexPos> Out; Out.reserve(size_t(N) + 1);
	for (int I = 0; I <= N; I++) {
		const double T = N == 0 ? 0 : double(I) / N;
		const Cube C = CubeRound(A.X + (B.X - A.X) * T + 1e-6, A.Y + (B.Y - A.Y) * T + 1e-6, A.Z + (B.Z - A.Z) * T - 2e-6);
		Out.push_back(ToOffset(C.X, C.Z));
	}
	return Out;
}
int DirectionTo(int Q1, int R1, int Q2, int R2) { for (int D = 0; D < 6; D++) if (Neighbor(Q1, R1, D) == HexPos{Q2, R2}) return D; return -1; }
Vec2 EdgeDirection(int D) { const double A = D * kPi / 3; return {std::sin(A), -std::cos(A)}; }
int VectorToDirection(double X, double Z) { const int D = int(RoundHalfUp(std::atan2(X, -Z) / (kPi / 3))) % 6; return (D + 6) % 6; }

double Hash2(double Q, double R, double Seed) { const double H = std::sin(Q * 127.1 + R * 311.7 + Seed * 74.7) * 43758.5453; return H - std::floor(H); }
double Smoothstep01(double T) { return T * T * (3 - 2 * T); }
double ValueNoise(double Q, double R, double Cell, double Seed) {
	const double X = Q / Cell, Y = R / Cell, Gx = std::floor(X), Gy = std::floor(Y), Fx = Smoothstep01(X - Gx), Fy = Smoothstep01(Y - Gy);
	const double A = Hash2(Gx, Gy, Seed), B = Hash2(Gx + 1, Gy, Seed), C = Hash2(Gx, Gy + 1, Seed), D = Hash2(Gx + 1, Gy + 1, Seed);
	return (A * (1 - Fx) + B * Fx) * (1 - Fy) + (C * (1 - Fx) + D * Fx) * Fy;
}
int StringSeed(std::string_view S) { int H = 0; for (const char C : S) H = (H * 31 + static_cast<unsigned char>(C)) % 9973; return H + 1; }
int SeededRandom::Below(int N) { return int(std::floor(Next() * N)); }

} // namespace hb
