import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { TechniquePageMetadataInterface } from "../../seo/interface/technique-page-metadata.interface.ts";

export const nakedSinglePageMetadata: TechniquePageMetadataInterface = {
  path: "/techniques/naked-single",
  ...buildTechniquePageNames(SolutionTechniqueEnum.NakedSingle),
  metaTitle: "Naked Single Sudoku: The Cell With One Candidate Left",
  metaDescription:
    "A naked single, also called a sole candidate, is an empty cell whose row, column and box rule out eight digits. Worked example, spotting steps and FAQ.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
  translations: {
    ar: {
      title: "المفرد المكشوف",
      headline: "تقنية المفرد المكشوف في السودوكو",
      metaTitle: "المفرد المكشوف في السودوكو: خانة بمرشح واحد",
      metaDescription:
        "المفرد المكشوف (المرشح الوحيد) خانة فارغة يستبعد صفها وعمودها ومربعها ثمانية أرقام. مثال مشروح وخطوات اكتشافه وأسئلة شائعة.",
    },
    es: {
      title: "Único desnudo",
      headline: "Único desnudo: técnica de sudoku",
      metaTitle: "Único desnudo en sudoku: la celda con un solo candidato",
      metaDescription:
        "Un único desnudo o candidato único es una celda cuya fila, columna y bloque descartan ocho dígitos. Ejemplo paso a paso y preguntas frecuentes.",
    },
    uk: {
      title: "Відкритий одинак",
      headline: "Відкритий одинак у судоку",
      metaTitle: "Відкритий одинак у судоку: клітинка з одним варіантом",
      metaDescription:
        "Відкритий одинак, або єдиний кандидат, — клітинка, де рядок, стовпець і блок виключають вісім цифр. Приклад, покроковий пошук і запитання.",
    },
  },
};
