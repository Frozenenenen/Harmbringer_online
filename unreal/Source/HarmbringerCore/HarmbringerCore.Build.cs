using UnrealBuildTool;

// Rules of the game in plain C++20 without Unreal types, so that they can be tested without the engine.
public class HarmbringerCore : ModuleRules
{
	public HarmbringerCore(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.NoPCHs;
		CppStandard = CppStandardVersion.Cpp20;
		PublicDependencyModuleNames.Add("Core");
	}
}
