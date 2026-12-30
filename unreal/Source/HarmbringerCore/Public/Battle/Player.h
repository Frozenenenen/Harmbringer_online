// Who gives the orders. Side says who fights whom, the player says whose units these are: several players can share a side.
#pragma once
#include <cstdint>

namespace hb {

enum class Side : uint8_t { Player, Enemy };

using PlayerId = uint8_t;
inline constexpr PlayerId kHost = 0;               // plays the Lich
inline constexpr PlayerId kComputer = 255;         // moved by the enemy AI

} // namespace hb
