// Arithmetic that gives the same bits on every computer. The sine of the system library differs between processors in the
// last digit, and the terrain noise multiplies that digit by 43758: two players could see different battlefields.
#pragma once
#include "Base/Api.h"

namespace hb {

inline constexpr double kPi = 3.14159265358979323846;

HARMBRINGERCORE_API double RoundHalfUp(double X);      // like Math.round
HARMBRINGERCORE_API double Sin(double X);              // up to a few million
HARMBRINGERCORE_API double Cos(double X);

} // namespace hb
