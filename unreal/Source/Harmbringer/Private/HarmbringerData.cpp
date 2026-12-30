#include "HarmbringerData.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

DEFINE_LOG_CATEGORY(LogHarmbringer);

void UHarmbringerData::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	const FString Folder = FPaths::ProjectContentDir() / TEXT("Data");
	TArray<uint8> Text, Heights;
	if (!FFileHelper::LoadFileToArray(Text, *(Folder / TEXT("data_1371.json"))) || !FFileHelper::LoadFileToArray(Heights, *(Folder / TEXT("heights.bin"))))
	{
		UE_LOG(LogHarmbringer, Error, TEXT("Spieldaten fehlen in %s (Tools/export_data.js)"), *Folder);
		return;
	}
	std::string Problem;
	bReady = Data.Load({reinterpret_cast<const char*>(Text.GetData()), size_t(Text.Num())}, &Problem) && Ground.Load(Data, {Heights.GetData(), size_t(Heights.Num())});
	if (bReady) UE_LOG(LogHarmbringer, Display, TEXT("Spieldaten geladen: %d Einheiten, %d Orte"), int32(Data.Units.size()), int32(Data.Data["nodes"].Size()));
	else UE_LOG(LogHarmbringer, Error, TEXT("Spieldaten fehlerhaft: %s"), UTF8_TO_TCHAR(Problem.c_str()));
}
