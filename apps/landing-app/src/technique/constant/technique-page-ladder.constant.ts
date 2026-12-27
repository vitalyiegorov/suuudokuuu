import { TECHNIQUE_LADDER } from "../../rating/constant/technique-ladder.constant.ts";
import { techniquesPageMetadata } from "../metadata/techniques-page.metadata.ts";

import { TECHNIQUE_PAGE_PATHS } from "./technique-page-paths.constant.ts";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

export const TECHNIQUE_PAGE_LADDER: SolutionTechniqueEnum[] = TECHNIQUE_LADDER.filter(
  (technique) => TECHNIQUE_PAGE_PATHS[technique] !== techniquesPageMetadata.path,
);
