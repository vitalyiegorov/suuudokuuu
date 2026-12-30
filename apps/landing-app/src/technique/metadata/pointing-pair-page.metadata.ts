import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { TechniquePageMetadataInterface } from "../../seo/interface/technique-page-metadata.interface.ts";

export const pointingPairPageMetadata: TechniquePageMetadataInterface = {
  path: "/techniques/pointing-pair",
  ...buildTechniquePageNames(SolutionTechniqueEnum.PointingPair),
  metaTitle: "Pointing Pair (Locked Candidates) Sudoku Technique",
  metaDescription:
    "A pointing pair happens when a digit fits in only two cells of a box and both share a row or column, so the digit can be removed from the rest of that line.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
  translations: {
    ar: {
      title: "الزوج الموجّه",
      headline: "تقنية الزوج الموجّه في السودوكو",
      metaTitle: "الزوج الموجّه في السودوكو (المرشحات المقفلة)",
      metaDescription:
        "الزوج الموجّه: رقم لا تقبله في المربع إلا خانتان على صف أو عمود واحد، فتستطيع حذفه من بقية ذلك الصف أو العمود.",
    },
    es: {
      title: "Par apuntador",
      headline: "Par apuntador: técnica de sudoku",
      metaTitle: "Par apuntador (candidatos bloqueados) en sudoku",
      metaDescription:
        "Hay un par apuntador cuando un dígito solo cabe en dos celdas de un bloque que comparten fila o columna: puedes quitarlo del resto de esa línea.",
    },
    uk: {
      title: "Вказівна пара",
      headline: "Вказівна пара в судоку",
      metaTitle: "Вказівна пара в судоку (заблоковані кандидати)",
      metaDescription:
        "Вказівна пара: цифра стає лише у дві клітинки блока, і обидві в одному рядку чи стовпці. Тож із решти клітинок цієї лінії її можна прибрати.",
    },
  },
};
