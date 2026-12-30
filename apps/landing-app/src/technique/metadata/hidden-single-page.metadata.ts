import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { TechniquePageMetadataInterface } from "../../seo/interface/technique-page-metadata.interface.ts";

export const hiddenSinglePageMetadata: TechniquePageMetadataInterface = {
  path: "/techniques/hidden-single",
  ...buildTechniquePageNames(SolutionTechniqueEnum.HiddenSingle),
  metaTitle: "Hidden Single (Unique Candidate) Sudoku Technique",
  metaDescription:
    "A hidden single is a digit that fits in only one cell of a row, column or box, even if that cell has several candidates. Worked example, steps and FAQs.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
  translations: {
    ar: {
      title: "المفرد الخفي",
      headline: "تقنية المفرد الخفي في السودوكو",
      metaTitle: "المفرد الخفي في السودوكو: رقم له مكان واحد",
      metaDescription:
        "المفرد الخفي رقم لا تقبله إلا خانة واحدة في صف أو عمود أو مربع، ولو كانت للخانة عدة مرشحات. مثال مشروح وخطوات وأسئلة شائعة.",
    },
    es: {
      title: "Único oculto",
      headline: "Único oculto: técnica de sudoku",
      metaTitle: "Único oculto (candidato oculto): técnica de sudoku",
      metaDescription:
        "Un único oculto es un dígito que solo cabe en una celda de una fila, columna o bloque, aunque haya más candidatos en ella. Ejemplo y preguntas.",
    },
    uk: {
      title: "Прихований одинак",
      headline: "Прихований одинак у судоку",
      metaTitle: "Прихований одинак (унікальний кандидат) у судоку",
      metaDescription:
        "Прихований одинак — цифра, що стає лише в одну клітинку рядка, стовпця чи блока, хоч там є й інші варіанти. Приклад, кроки та часті запитання.",
    },
  },
};
