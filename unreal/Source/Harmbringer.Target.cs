using UnrealBuildTool;

public class HarmbringerTarget : TargetRules
{
	public HarmbringerTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("Harmbringer");
	}
}
