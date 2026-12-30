import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { TechniquePageMetadataInterface } from "../../seo/interface/technique-page-metadata.interface.ts";

export const nakedPairPageMetadata: TechniquePageMetadataInterface = {
  path: "/techniques/naked-pair",
  ...buildTechniquePageNames(SolutionTechniqueEnum.NakedPair),
  metaTitle: "Naked Pair Sudoku Technique — Two Cells, Two Candidates",
  metaDescription:
    "A naked pair is two cells in one unit holding the same two candidates and nothing else, which locks those digits into the pair and clears them from other cells.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
  translations: {
    ar: {
      title: "الزوج المكشوف",
      headline: "تقنية الزوج المكشوف في السودوكو",
      metaTitle: "الزوج المكشوف في السودوكو: خانتان ومرشحان",
      metaDescription:
        "الزوج المكشوف: خانتان في وحدة واحدة لا تحملان إلا المرشحين نفسيهما، فيُحجز الرقمان لهما ويُحذفان من بقية خانات الوحدة.",
    },
    es: {
      title: "Par desnudo",
      headline: "Par desnudo: técnica de sudoku",
      metaTitle: "Par desnudo en sudoku: dos celdas, dos candidatos",
      metaDescription:
        "Par desnudo en sudoku. Dos celdas de una fila, columna o bloque solo admiten los mismos dos dígitos. Elimínalos de las demás celdas de esa unidad.",
    },
    uk: {
      title: "Відкрита пара",
      headline: "Відкрита пара в судоку",
      metaTitle: "Відкрита пара в судоку: дві клітинки, дві цифри",
      metaDescription:
        "Відкрита пара — дві клітинки в рядку, стовпці чи блоці з тими самими двома варіантами. Ці цифри лишаються за парою, а з інших клітинок зникають.",
    },
  },
};
