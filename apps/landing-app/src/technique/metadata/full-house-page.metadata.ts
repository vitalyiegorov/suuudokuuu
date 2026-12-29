import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";

export const fullHousePageMetadata: PageMetadataInterface = {
  path: "/techniques/full-house",
  ...buildTechniquePageNames(SolutionTechniqueEnum.FullHouse),
  metaTitle: "Full House in Sudoku: What It Is, With an Example",
  metaDescription:
    "A full house is a row, column or box with one empty cell: write the missing digit and move on. See it on a real board, then try it yourself.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-29T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
};
