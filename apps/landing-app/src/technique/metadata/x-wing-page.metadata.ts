import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { TechniquePageMetadataInterface } from "../../seo/interface/technique-page-metadata.interface.ts";

export const xWingPageMetadata: TechniquePageMetadataInterface = {
  path: "/techniques/x-wing",
  ...buildTechniquePageNames(SolutionTechniqueEnum.XWing),
  metaTitle: "X-Wing Sudoku Technique — The Two-Line Fish Pattern",
  metaDescription:
    "An X-Wing traps a digit in the same two lines across two rows or columns, letting it be erased everywhere else those lines cross.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
  translations: {
    ar: {
      title: "X-Wing",
      headline: "تقنية X-Wing في السودوكو",
      metaTitle: "X-Wing في السودوكو: نمط السمكة على خطين",
      metaDescription:
        "في X-Wing ينحصر رقم عبر صفين في العمودين نفسيهما، أو عبر عمودين في الصفين نفسيهما، فيُحذف من بقية هذين الخطين.",
    },
    es: {
      title: "X-Wing",
      headline: "X-Wing: técnica de sudoku",
      metaTitle: "X-Wing en sudoku: cómo detectar el patrón de dos líneas",
      metaDescription:
        "Un X-Wing encierra un dígito en las mismas dos columnas de dos filas, o al revés, y permite eliminarlo del resto de esas dos columnas o filas.",
    },
    uk: {
      title: "X-Wing",
      headline: "X-Wing у судоку",
      metaTitle: "X-Wing у судоку: техніка на двох лініях",
      metaDescription:
        "X-Wing: у двох рядках цифра стає лише в ті самі два стовпці (або навпаки). Тож із решти клітинок цих двох ліній її можна прибрати.",
    },
  },
};
