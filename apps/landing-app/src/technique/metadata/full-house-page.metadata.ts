import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { TechniquePageMetadataInterface } from "../../seo/interface/technique-page-metadata.interface.ts";

export const fullHousePageMetadata: TechniquePageMetadataInterface = {
  path: "/techniques/full-house",
  ...buildTechniquePageNames(SolutionTechniqueEnum.FullHouse),
  metaTitle: "Full House in Sudoku: What It Is, With an Example",
  metaDescription:
    "A full house is a row, column or box with one empty cell: write the missing digit and move on. See it on a real board, then try it yourself.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
  translations: {
    ar: {
      title: "آخر خانة فارغة",
      headline: "تقنية آخر خانة فارغة في السودوكو",
      metaTitle: "آخر خانة فارغة في السودوكو: الشرح مع مثال",
      metaDescription:
        "آخر خانة فارغة: صف أو عمود أو مربع فيه خانة فارغة واحدة، فاكتب الرقم الناقص. شاهد مثالًا على لوحة حقيقية ثم جرّب بنفسك.",
    },
    es: {
      title: "Última celda libre",
      headline: "Última celda libre: técnica de sudoku",
      metaTitle: "Última celda libre en sudoku: qué es, con un ejemplo",
      metaDescription:
        "La última celda libre es la única vacía de una fila, columna o bloque: escribe el dígito que falta. Míralo en un tablero real y pruébalo tú.",
    },
    uk: {
      title: "Остання клітинка",
      headline: "Остання клітинка в судоку",
      metaTitle: "Остання клітинка в судоку: що це і приклад",
      metaDescription:
        "Остання клітинка — єдина порожня в рядку, стовпці чи блоці: впишіть цифру, якої бракує. Приклад на справжній дошці, а далі спробуйте самі.",
    },
  },
};
