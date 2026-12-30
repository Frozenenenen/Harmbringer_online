#include "Base/Math.h"
#include <cmath>

namespace hb {

double RoundHalfUp(double X) { const double F = std::floor(X); return X - F >= 0.5 ? F + 1 : F; }

// Polynomials for |X| <= pi/4 (the ones of fdlibm); Y is the part of X that did not fit into a double.
static double SinSmall(double X, double Y) {
	const double Z = X * X, V = Z * X;
	const double R = 8.33333333332248946124e-03 + Z * (-1.98412698298579493134e-04 + Z * (2.75573137070700676789e-06 + Z * (-2.50507602534068634195e-08 + Z * 1.58969099521155010221e-10)));
	return X - ((Z * (0.5 * Y - V * R) - Y) + V * 1.66666666666666324348e-01);
}
static double CosSmall(double X, double Y) {
	const double Z = X * X;
	const double R = Z * (4.16666666666666019037e-02 + Z * (-1.38888888888741095749e-03 + Z * (2.48015872894767294178e-05 + Z * (-2.75573143513906633035e-07 + Z * (2.08757232129817482790e-09 + Z * -1.13596475577881948265e-11)))));
	const double Hz = 0.5 * Z, W = 1.0 - Hz;
	return W + (((1.0 - W) - Hz) + (Z * R - X * Y));
}
// Quarter: how many quarter turns were taken off.
static double Turned(double X, int Quarter) {
	// pi/2 in pieces with trailing zeros, so that N * piece is exact.
	constexpr double P1 = 1.57079632673412561417e+00, P2 = 6.07710050630396597660e-11, P3 = 2.02226624871116645580e-21, P3Tail = 8.47842766036889956997e-32;
	const double N = RoundHalfUp(X * 6.36619772367581382433e-01);
	const double A = X - N * P1, B = A - N * P2, LostB = (A - B) - N * P2;
	const double W = N * P3 - LostB, R = B - W, Y = ((B - R) - W) - N * P3Tail;
	const double M = N - 4 * std::floor(N / 4); const int Q = (int(M) + Quarter) & 3;
	const double V = (Q & 1) ? CosSmall(R, Y) : SinSmall(R, Y);
	return (Q & 2) ? -V : V;
}
double Sin(double X) { return Turned(X, 0); }
double Cos(double X) { return Turned(X, 1); }

} // namespace hb
