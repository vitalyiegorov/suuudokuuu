import { RATING_SAMPLE_TOTAL } from "../constant/rating-sample-total.constant.ts";

import type { GuidePageMetadataInterface } from "../../seo/interface/guide-page-metadata.interface.ts";

export const sudokuDifficultyRatingPageMetadata: GuidePageMetadataInterface = {
  path: "/guides/sudoku-difficulty-rating",
  title: "Sudoku difficulty rating explained",
  headline: "SE Rating (Sudoku Explainer): Sudoku Difficulty Explained",
  metaTitle: "SE Rating Sudoku: Sudoku Explainer Scale Explained",
  metaDescription: `An SE rating (Sudoku Explainer rating) runs from 1.0 to about 12.0 and is set by the hardest technique a puzzle needs. The ladder, plus data from ${RATING_SAMPLE_TOTAL} puzzles.`,
  publishedAt: "2026-08-11T00:00:00.000Z",
  updatedAt: "2026-12-28T00:00:00.000Z",
  changeFrequency: "monthly",
  priority: 0.9,
  translations: {
    ar: {
      title: "شرح تقييم صعوبة السودوكو",
      headline: "تقييم SE (Sudoku Explainer): شرح صعوبة السودوكو",
      metaTitle: "تقييم صعوبة السودوكو (SE): شرح مقياس Sudoku Explainer",
      metaDescription: `تقييم SE (Sudoku Explainer) من 1.0 إلى نحو 12.0، تحدده أصعب تقنية يتطلبها اللغز. سلّم التقنيات وبيانات العيّنة (عدد الألغاز: ${RATING_SAMPLE_TOTAL}).`,
    },
    de: {
      title: "Sudoku-Schwierigkeitsbewertung erklärt",
      headline: "SE-Bewertung (Sudoku Explainer): Sudoku-Schwierigkeit erklärt",
      metaTitle: "SE-Bewertung: Die Sudoku-Explainer-Skala erklärt",
      metaDescription: `Die SE-Bewertung (Sudoku Explainer) reicht von 1.0 bis etwa 12.0 und richtet sich nach der schwersten nötigen Technik. Mit Daten aus ${RATING_SAMPLE_TOTAL} Rätseln.`,
    },
    es: {
      title: "La valoración de dificultad del sudoku, explicada",
      headline: "Valoración SE (Sudoku Explainer): la dificultad del sudoku explicada",
      metaTitle: "Valoración SE del sudoku: la escala Sudoku Explainer",
      metaDescription: `La valoración SE (Sudoku Explainer) va de 1.0 a unos 12.0 y la fija la técnica más difícil que exige un sudoku. La escalera y datos de ${RATING_SAMPLE_TOTAL} sudokus.`,
    },
    fr: {
      title: "La cote de difficulté du sudoku expliquée",
      headline: "Cote SE (Sudoku Explainer) : la difficulté du sudoku expliquée",
      metaTitle: "Cote SE au sudoku : l’échelle Sudoku Explainer expliquée",
      metaDescription: `La cote SE (Sudoku Explainer) va de 1.0 à environ 12.0, selon la technique la plus difficile qu’exige la grille. L’échelle et les données de ${RATING_SAMPLE_TOTAL} grilles.`,
    },
    "pt-BR": {
      title: "Classificação de dificuldade do sudoku explicada",
      headline: "Classificação SE (Sudoku Explainer): a dificuldade do sudoku explicada",
      metaTitle: "Classificação SE do sudoku: a escala Sudoku Explainer",
      metaDescription: `A classificação SE (Sudoku Explainer) vai de 1.0 a cerca de 12.0 e é definida pela técnica mais difícil que o sudoku exige. Escada e dados de ${RATING_SAMPLE_TOTAL} sudokus.`,
    },
    uk: {
      title: "Рейтинг складності судоку: пояснення",
      headline: "Рейтинг SE (Sudoku Explainer): як вимірюють складність судоку",
      metaTitle: "Рейтинг складності судоку (SE): шкала Sudoku Explainer",
      metaDescription: `Рейтинг SE (Sudoku Explainer) — від 1.0 до приблизно 12.0: його визначає найскладніша потрібна техніка. Сходи технік і дані вибірки (головоломок: ${RATING_SAMPLE_TOTAL}).`,
    },
  },
};
