// Our own sine must agree with the one of the system, and the same place must always give the same battlefield.
#include "Base/Hex.h"
#include "Base/Random.h"
#include <algorithm>
#include <cmath>
#include <cstdio>

int main() {
	hb::RandomState Random; double WorstSmall = 0, WorstLarge = 0;
	for (int I = 0; I < 2000000; I++) {
		const double Small = (Random.Next() - 0.5) * 20, Large = (Random.Next() - 0.5) * 4e6;
		WorstSmall = std::max({WorstSmall, std::abs(hb::Sin(Small) - std::sin(Small)), std::abs(hb::Cos(Small) - std::cos(Small))});
		WorstLarge = std::max({WorstLarge, std::abs(hb::Sin(Large) - std::sin(Large)), std::abs(hb::Cos(Large) - std::cos(Large))});
	}
	const bool Ok = WorstSmall < 3e-16 && WorstLarge < 3e-16;
	std::printf("%s math: Sinus weicht höchstens %.1e ab\n", Ok ? "ok  " : "FEHLER", std::max(WorstSmall, WorstLarge));
	return Ok ? 0 : 1;
}
