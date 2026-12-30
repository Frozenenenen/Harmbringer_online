using UnrealBuildTool;

public class HarmbringerEditorTarget : TargetRules
{
	public HarmbringerEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("Harmbringer");
	}
}
