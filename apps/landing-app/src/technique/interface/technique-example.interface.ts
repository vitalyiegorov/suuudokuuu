import type { TechniqueExampleCandidateInterface } from "./technique-example-candidate.interface.ts";
import type { TechniqueExampleRowInterface } from "./technique-example-row.interface.ts";
import type { StepScriptInterface } from "@suuudokuuu/field-core";

export interface TechniqueExampleInterface {
  rows: TechniqueExampleRowInterface[];
  patternCellLabels: string[];
  eliminations: TechniqueExampleCandidateInterface[];
  script: StepScriptInterface;
  placement?: TechniqueExampleCandidateInterface;
}
