#include "Core/World.h"
#include <algorithm>
#include <cmath>

namespace hb {

static bool Contains(const std::vector<std::string>& L, std::string_view S) { return std::find(L.begin(), L.end(), S) != L.end(); }
static std::vector<std::string> Strings(const Json& A) { std::vector<std::string> Out; for (const Json& S : A.Items()) Out.push_back(S.Str()); return Out; }

bool UnitDef::HasTrait(std::string_view T) const { return Contains(Traits, T); }
bool UnitDef::HasAbility(std::string_view A) const { return Contains(Abilities, A); }

int World::Floor(std::string_view Key) const { const auto It = FloorIndex.find(std::string(Key)); return It == FloorIndex.end() ? -1 : It->second; }
const Json* World::Affliction(std::string_view Id) const { return Contains(Afflictions, Id) && Data["afflictions"].Has(Id) ? &Data["afflictions"][Id] : nullptr; }
const Json* World::Node(std::string_view Id) const { for (const Json& N : Data["nodes"].Items()) if (N["id"].Str() == Id) return &N; return nullptr; }

bool World::Load(std::string_view GameData, std::span<const uint8_t> Heights, std::string* Error) {
	Json Root = Json::Parse(GameData, Error);
	if (Root.IsNull()) return false;
	Data = Root["data"]; Tables = Root["tables"];
	Width = Data["map"]["width"].Int(); Height = Data["map"]["height"].Int(); WaterLevel = Data["hex"]["waterLevel"].Num();
	if (Heights.size() != size_t(Width) * size_t(Height) * 2) { if (Error) *Error = "height map does not fit the game data"; return false; }
	SetMetrics(Data["hex"]["circumradius"].Num());
	LoadFloors(); LoadUnits(); LoadGround(Heights);
	return true;
}
void World::LoadFloors() {
	Floors.clear(); FloorIndex.clear();
	for (const auto& [Key, F] : Data["floorTypes"].Members()) {
		FloorIndex[Key] = int(Floors.size());
		Floors.push_back({Key, F["name"].Str(), F["moveCost"].IsNull() ? -1 : F["moveCost"].Int(), F["water"].Bool(), F["effect"]["damageUndeadPerRound"].Num(), F["effect"]["healUndeadPerRound"].Num()});
	}
}
void World::LoadUnits() {
	Units.clear(); const std::vector<std::string> Swimmers = Strings(Tables["swimmers"]);
	for (const auto& [Key, U] : Data["units"].Members()) {
		UnitDef D;
		D.Type = Key; D.Name = U["name"].Str(); D.Power = U["power"].Str(); D.Defense = U["defense"].Str(); D.Rank = U["rank"].Str(); D.Role = U["role"].Str(); D.Aura = U["aura"].Str();
		D.Hp = U["hp"].Num(); D.Damage = U["damage"].Num(); D.SoulShield = U["soulShield"].Num(); D.MagicResist = U["magicResist"].Num(); D.Initiative = U["initiative"].Num(); D.Energy = U["energy"].Num(); D.Noise = U["noise"].Num(); D.Scent = U["scent"].Num();
		D.Range = U["range"].Int(1); D.Move = U["move"].Int(1); D.Size = U["size"].Int(1);
		D.Flying = U["flying"].Bool(); D.Spectral = U["spectral"].Bool(); D.Counter = U["counter"].Bool(); D.Swimmer = Contains(Swimmers, Key);
		D.Traits = Strings(U["traits"]); D.Abilities = Strings(U["abilities"]);
		Units.emplace(Key, std::move(D));
	}
}

// Floor types and heights are worked out from the height map with fixed noise, exactly like in the browser.
void World::LoadGround(std::span<const uint8_t> Heights) {
	struct Mix { std::vector<std::pair<int, double>> Parts; double Sum = 0; };
	struct Band { double Max = 0; int Fixed = -1; Mix Normal, Heath; };
	const auto ReadMix = [this](const Json& J) { Mix M; for (const Json& E : J.Items()) { M.Parts.emplace_back(Floor(E.At(0).Str()), E.At(1).Num()); M.Sum += E.At(1).Num(); } return M; };
	const Json& Rules = Data["floorRules"]; const Json& Heath = Rules["heathRegion"]; std::vector<Band> Bands;
	for (const Json& B : Rules["bands"].Items()) Bands.push_back({B["maxMeters"].Num(), B.Has("floor") ? Floor(B["floor"].Str()) : -1, ReadMix(B["mix"]), ReadMix(B["heathMix"])});
	const double Hq = Heath["q"].Num(), Hr = Heath["r"].Num(), Radius = Heath["radius"].Num(), Full = Heath["fullUntil"].Num(), Fade = Heath["fadeOut"].Num(), EdgeCell = Heath["edgeNoiseCellSize"].Num(), Cell = Rules["noiseCellSize"].Num();
	const double Scale = Tables["heightmap"]["scale"].Num(), Offset = Tables["heightmap"]["offset"].Num(), Step = Data["map"]["metersPerStep"].Num(), PerStep = Data["hex"]["heightPerStep"].Num();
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
}

} // namespace hb
