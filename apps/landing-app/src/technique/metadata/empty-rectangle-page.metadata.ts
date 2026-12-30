import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";

export const emptyRectanglePageMetadata: PageMetadataInterface = {
  path: "/techniques/empty-rectangle",
  ...buildTechniquePageNames(SolutionTechniqueEnum.EmptyRectangle),
  metaTitle: "Empty Rectangle Sudoku Technique — With a Worked Example",
  metaDescription:
    "In one box a digit fits only a cross of one row and one column. A line with two places for it, one in line with the cross, erases the digit in one cell.",
  publishedAt: "2026-12-30T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
};
