#include "Battle/Unit.h"
#include <cmath>

namespace hb {

int Unit::Count() const { return Hp > 0 ? int(std::ceil(Hp / Def.Hp - 1e-9)) : 0; }

} // namespace hb
