import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";

export const sueDeCoqPageMetadata: PageMetadataInterface = {
  path: "/techniques/sue-de-coq",
  ...buildTechniquePageNames(SolutionTechniqueEnum.SueDeCoq),
  metaTitle: "Sue de Coq Sudoku Technique — With a Worked Example",
  metaDescription:
    "Two cells where a box meets a line hold four digits. One cell in the line and one in the box split them into pairs and clear both units.",
  publishedAt: "2026-12-30T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
};
