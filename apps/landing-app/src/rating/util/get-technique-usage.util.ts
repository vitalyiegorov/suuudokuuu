import type { TierTechniqueReportInterface } from "../interface/tier-technique-report.interface.ts";
import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

export const getTechniqueUsage = (
  report: TierTechniqueReportInterface,
  technique: SolutionTechniqueEnum,
): number => {
  const usage = report.techniqueUsages.find(
    (techniqueUsage) => techniqueUsage.technique === technique,
  );

  return usage?.puzzleCount ?? 0;
};
