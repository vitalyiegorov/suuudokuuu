import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { buildTechniquePageNames } from "../util/build-technique-page-names.util.ts";

import type { TechniquePageMetadataInterface } from "../../seo/interface/technique-page-metadata.interface.ts";

export const boxLineReductionPageMetadata: TechniquePageMetadataInterface = {
  path: "/techniques/box-line-reduction",
  ...buildTechniquePageNames(SolutionTechniqueEnum.BoxLineReduction),
  metaTitle: "Box Line Reduction (Claiming) Sudoku Technique",
  metaDescription:
    "Box line reduction is the mirror of a pointing pair: when a digit fits only inside one box along a row or column, it can be removed from the rest of that box.",
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.7,
  translations: {
    ar: {
      title: "تفاعل الخط والمربع",
      headline: "تقنية تفاعل الخط والمربع في السودوكو",
      metaTitle: "تفاعل الخط والمربع في السودوكو (Claiming)",
      metaDescription:
        "تفاعل الخط والمربع عكس الزوج الموجّه. إذا كانت كل الخانات التي تقبل رقمًا في صف أو عمود تقع في مربع واحد، فاحذف الرقم من بقية المربع.",
    },
    es: {
      title: "Reducción caja-línea",
      headline: "Reducción caja-línea: técnica de sudoku",
      metaTitle: "Reducción caja-línea (claiming): técnica de sudoku",
      metaDescription:
        "Reducción caja-línea, el reverso del par apuntador: si en una línea un dígito solo cabe en un bloque, puedes quitarlo del resto de ese bloque.",
    },
    uk: {
      title: "Взаємодія блока і лінії",
      headline: "Взаємодія блока і лінії в судоку",
      metaTitle: "Взаємодія блока і лінії в судоку (Claiming)",
      metaDescription:
        "Взаємодія блока і лінії — дзеркало вказівної пари: якщо в рядку чи стовпці цифра стає лише в одному блоці, її прибирають із решти цього блока.",
    },
  },
};
