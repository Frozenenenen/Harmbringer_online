using UnrealBuildTool;

// The game: shows what HarmbringerCore decides and passes on what the player wants. Contains no rules.
public class Harmbringer : ModuleRules
{
	public Harmbringer(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
		CppStandard = CppStandardVersion.Cpp20;
		PublicDependencyModuleNames.AddRange(new[] { "Core", "CoreUObject", "Engine", "HarmbringerCore" });
	}
}
