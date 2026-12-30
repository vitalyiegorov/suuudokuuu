import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { TechniquePageMetadataInterface } from "../../seo/interface/technique-page-metadata.interface.ts";

export const hiddenPairPageMetadata: TechniquePageMetadataInterface = {
  path: "/techniques/hidden-pair",
  ...buildTechniquePageNames(SolutionTechniqueEnum.HiddenPair),
  metaTitle: "Hidden Pair Sudoku Technique — Finding Two Buried Digits",
  metaDescription:
    "A hidden pair is two digits that fit in only two cells of a unit. Those cells must take the pair, so every other candidate in them is erased. Worked example.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
  translations: {
    ar: {
      title: "الزوج الخفي",
      headline: "تقنية الزوج الخفي في السودوكو",
      metaTitle: "الزوج الخفي في السودوكو: رقمان لهما خانتان فقط",
      metaDescription:
        "الزوج الخفي رقمان لا تقبلهما في الوحدة إلا خانتان، فتأخذهما الخانتان ويُحذف منهما كل مرشح آخر. شرح مع مثال محلول.",
    },
    es: {
      title: "Par oculto",
      headline: "Par oculto: técnica de sudoku",
      metaTitle: "Par oculto en sudoku: cómo hallar dos dígitos escondidos",
      metaDescription:
        "Par oculto en sudoku. Dos dígitos solo caben en las mismas dos celdas de una fila, columna o bloque. Elimina los demás candidatos de ambas. Con ejemplo.",
    },
    uk: {
      title: "Прихована пара",
      headline: "Прихована пара в судоку",
      metaTitle: "Прихована пара в судоку: як знайти дві сховані цифри",
      metaDescription:
        "Прихована пара — дві цифри, що стають лише у дві клітинки рядка, стовпця чи блока. Інші варіанти в цих клітинках прибирають. Приклад із розбором.",
    },
  },
};
