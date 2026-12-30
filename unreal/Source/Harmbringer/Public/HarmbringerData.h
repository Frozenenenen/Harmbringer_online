// Loads the game data once per run and hands it to everything that shows or plays the game.
#pragma once
#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Data/GameData.h"
#include "World/Ground.h"
#include "HarmbringerData.generated.h"

DECLARE_LOG_CATEGORY_EXTERN(LogHarmbringer, Log, All);

UCLASS()
class HARMBRINGER_API UHarmbringerData : public UGameInstanceSubsystem
{
	GENERATED_BODY()
public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	bool IsReady() const { return bReady; }
	const hb::GameData& Rules() const { return Data; }
	const hb::Ground& Land() const { return Ground; }

private:
	hb::GameData Data;
	hb::Ground Ground;
	bool bReady = false;
};
