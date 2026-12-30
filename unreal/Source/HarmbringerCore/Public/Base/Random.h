// Random numbers of the rules. The state is one number: it belongs to the battle or campaign, is saved with it and lives only
// on the host. Same state, same commands: same game. That is what the tests, replays and bug reports rely on.
#pragma once
#include <cstdint>

namespace hb {

struct RandomState {
	uint32_t State = 7;
	double Next() { State = State * 1664525u + 1013904223u; return State / 4294967296.0; }      // 0..1
	int Below(int N) { return int(Next() * N); }
};

} // namespace hb
