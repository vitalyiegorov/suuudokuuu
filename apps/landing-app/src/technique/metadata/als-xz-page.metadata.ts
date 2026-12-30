import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";

export const alsXzPageMetadata: PageMetadataInterface = {
  path: "/techniques/als-xz",
  ...buildTechniquePageNames(SolutionTechniqueEnum.ALSXZ),
  metaTitle: "ALS-XZ Sudoku Technique — Almost Locked Sets Explained",
  metaDescription:
    "Two almost locked sets share a digit that only one of them can hold. The other set then locks, and a second shared digit can be erased around both.",
  publishedAt: "2026-12-30T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
};
