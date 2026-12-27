import { TECHNIQUE_NAMES } from "@suuudokuuu/techniques";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";
import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

export const buildTechniquePageNames = (
  technique: SolutionTechniqueEnum,
): Pick<PageMetadataInterface, "headline" | "title"> => ({
  title: TECHNIQUE_NAMES[technique],
  headline: `${TECHNIQUE_NAMES[technique]} Sudoku Technique`,
});
