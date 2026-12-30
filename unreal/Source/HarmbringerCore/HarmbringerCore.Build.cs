using UnrealBuildTool;

// Rules of the game in plain C++20 without Unreal types: testable without the engine (Tests/run.sh).
public class HarmbringerCore : ModuleRules
{
	public HarmbringerCore(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.NoPCHs;
		CppStandard = CppStandardVersion.Cpp20;
		bUseUnity = false; // every file stands on its own, as in the tests
		PublicDependencyModuleNames.Add("Core");
	}
}
