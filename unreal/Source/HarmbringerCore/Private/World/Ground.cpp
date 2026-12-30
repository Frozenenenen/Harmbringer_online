#include "World/Ground.h"
#include "Base/Hex.h"
#include <algorithm>
#include <cmath>

namespace hb {

// Floor types and heights are worked out from the height map with fixed noise, exactly like in the browser.
bool Ground::Load(const GameData& Game, std::span<const uint8_t> Heights) {
	Width = Game.Width; Height = Game.Height;
	if (Heights.size() != size_t(Width) * size_t(Height) * 2) return false;
	struct Mix { std::vector<std::pair<int, double>> Parts; double Sum = 0; };
	struct Band { double Max = 0; int Fixed = -1; Mix Normal, Heath; };
	const auto ReadMix = [&Game](const Json& J) { Mix M; for (const Json& E : J.Items()) { M.Parts.emplace_back(Game.Floor(E.At(0).Str()), E.At(1).Num()); M.Sum += E.At(1).Num(); } return M; };
	const Json& Rules = Game.Data["floorRules"]; const Json& Heath = Rules["heathRegion"]; std::vector<Band> Bands;
	for (const Json& B : Rules["bands"].Items()) Bands.push_back({B["maxMeters"].Num(), B.Has("floor") ? Game.Floor(B["floor"].Str()) : -1, ReadMix(B["mix"]), ReadMix(B["heathMix"])});
	const double Hq = Heath["q"].Num(), Hr = Heath["r"].Num(), Radius = Heath["radius"].Num(), Full = Heath["fullUntil"].Num(), Fade = Heath["fadeOut"].Num(), EdgeCell = Heath["edgeNoiseCellSize"].Num(), Cell = Rules["noiseCellSize"].Num();
	const double Scale = Game.Tables["heightmap"]["scale"].Num(), Offset = Game.Tables["heightmap"]["offset"].Num(), Step = Game.Data["map"]["metersPerStep"].Num(), PerStep = Game.Data["hex"]["heightPerStep"].Num();
	const size_t N = size_t(Width) * size_t(Height); Meters.resize(N); TileHeight.resize(N); TileFloor.resize(N);
	const auto FloorOf = [&](int Q, int R, const Band& B) {
		if (B.Fixed >= 0) return B.Fixed;
		const Mix* M = &B.Normal;
		if (!B.Heath.Parts.empty()) {
			const double D = std::hypot(Q - Hq, R - Hr) / Radius, T = std::min(1.0, std::max(0.0, (Fade - D) / (Fade - Full)));
			if (ValueNoise(Q, R, EdgeCell, 4) < Smoothstep01(T)) M = &B.Heath;
		}
		const double X = ValueNoise(Q, R, Cell, 1) * M->Sum; double Acc = 0;
		for (const auto& [F, W] : M->Parts) { Acc += W; if (X < Acc) return F; }
		return M->Parts.back().first;
	};
	for (int R = 0; R < Height; R++) for (int Q = 0; Q < Width; Q++) {
		const size_t I = size_t(R) * size_t(Width) + size_t(Q);
		Meters[I] = float((Heights[2 * I] | (Heights[2 * I + 1] << 8)) * Scale + Offset);
		const double M = Meters[I], S = M / Step;
		TileHeight[I] = float((S < 0 ? -1.0 : S > 0 ? 1.0 : 0.0) * std::sqrt(std::abs(S)) * PerStep);
		const Band* B = &Bands.back(); for (const Band& X : Bands) if (X.Max >= M) { B = &X; break; }
		TileFloor[I] = uint8_t(FloorOf(Q, R, *B));
	}
	return true;
}

} // namespace hb
