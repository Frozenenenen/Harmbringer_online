#include "Data/GameData.h"
#include "Base/Hex.h"
#include <algorithm>

namespace hb {

static std::vector<std::string> Strings(const Json& A) { std::vector<std::string> Out; for (const Json& S : A.Items()) Out.push_back(S.Str()); return Out; }

int GameData::Floor(std::string_view Key) const { const auto It = FloorIndex.find(std::string(Key)); return It == FloorIndex.end() ? -1 : It->second; }
const Json* GameData::Node(std::string_view Id) const { for (const Json& N : Data["nodes"].Items()) if (N["id"].Str() == Id) return &N; return nullptr; }

bool GameData::Load(std::string_view Text, std::string* Error) {
	std::string Problem; const auto Fail = [&](const std::string& Why) { if (Error) *Error = Why; return false; };
	const Json Root = Json::Parse(Text, &Problem);
	if (Root.IsNull()) return Fail(Problem);
	Data = Root["data"]; Tables = Root["tables"];
	Width = Data["map"]["width"].Int(); Height = Data["map"]["height"].Int(); WaterLevel = Data["hex"]["waterLevel"].Num();
	if (Data["hex"]["circumradius"].Num() != kHexRadius) return Fail("hex radius of the data differs from kHexRadius");
	LoadFloors();
	return (LoadUnits(Problem) && LoadPowerDefense(Problem)) || Fail(Problem);
}
void GameData::LoadFloors() {
	Floors.clear(); FloorIndex.clear();
	for (const auto& [Key, F] : Data["floorTypes"].Members()) {
		FloorIndex[Key] = int(Floors.size());
		Floors.push_back({Key, F["name"].Str(), F["moveCost"].IsNull() ? -1 : F["moveCost"].Int(), F["water"].Bool(), F["effect"]["damageUndeadPerRound"].Num(), F["effect"]["healUndeadPerRound"].Num()});
	}
}
bool GameData::LoadUnits(std::string& Error) {
	Units.clear(); const std::vector<std::string> Swimmers = Strings(Tables["swimmers"]);
	for (const auto& [Key, U] : Data["units"].Members()) {
		UnitDef D; D.Type = Key; D.Name = U["name"].Str(); D.Aura = U["aura"].Str(); D.Abilities = Strings(U["abilities"]);
		bool Known = Parse(U["power"].Str(), D.Attack) && Parse(U["defense"].Str(), D.Armor) && Parse(U["rank"].Str(), D.Class) && Parse(U["role"].Str(), D.Task);
		for (const std::string& Name : Strings(U["traits"])) { Trait T{}; Known = Known && Parse(Name, T); D.Traits.Add(T); }
		if (!Known) { Error = "unit " + Key + ": unknown power, defense, rank, role or trait"; return false; }
		D.Hp = U["hp"].Num(); D.Damage = U["damage"].Num(); D.SoulShield = U["soulShield"].Num(); D.MagicResist = U["magicResist"].Num(); D.Initiative = U["initiative"].Num(); D.Energy = U["energy"].Num();
		D.Noise = U["noise"].Num(); D.Scent = U["scent"].Num(); D.Sight = U["sight"].Num(); D.Hear = U["hear"].Num(); D.Smell = U["smell"].Num();
		D.Range = U["range"].Int(1); D.Move = U["move"].Int(1); D.Size = U["size"].Int(1);
		D.Flying = U["flying"].Bool(); D.Spectral = U["spectral"].Bool(); D.Counter = U["counter"].Bool(); D.Swimmer = std::find(Swimmers.begin(), Swimmers.end(), Key) != Swimmers.end();
		Units.emplace(Key, std::move(D));
	}
	return true;
}
bool GameData::LoadPowerDefense(std::string& Error) {
	for (const auto& [PowerName, Row] : Data["powerDefense"].Members()) for (const auto& [DefenseName, Percent] : Row.Members()) {
		Power P{}; Defense D{};
		if (!Parse(PowerName, P) || !Parse(DefenseName, D)) { Error = "powerDefense: unknown name " + PowerName + " or " + DefenseName; return false; }
		PowerDefense[size_t(P)][size_t(D)] = Percent.Num();
	}
	return true;
}

} // namespace hb
