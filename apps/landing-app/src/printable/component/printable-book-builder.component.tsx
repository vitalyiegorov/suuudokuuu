import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";

import { isDefined } from "@rnw-community/shared";

import { DIFFICULTY_LADDER } from "../../difficulty/constant/difficulty-ladder.constant.ts";
import { DIFFICULTY_NAME_MESSAGES } from "../../difficulty/constant/difficulty-name-messages.constant.ts";
import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import { RIGHT_TO_LEFT_LOCALES } from "../../i18n/constant/right-to-left-locales.constant.ts";
import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from "../constant/printable-booklet-puzzles-per-page.constant.ts";
import { PRINTABLE_BOOKLET_PUZZLES } from "../constant/printable-booklet-puzzles.constant.ts";
import { PRINTABLE_BOOKLET_SIZE } from "../constant/printable-booklet-size.constant.ts";
import { PRINTABLE_LAYOUTS } from "../constant/printable-layouts.constant.ts";
import { PRINTABLE_MIXED_BOOK_NAME } from "../constant/printable-mixed-book-name.constant.ts";
import { PRINTABLE_MIXED_BOOK_PUZZLES } from "../constant/printable-mixed-book-puzzles.constant.ts";
import { PRINTABLE_PDF_LABELS } from "../constant/printable-pdf-labels.constant.ts";
import { buildPrintableBookOption } from "../util/build-printable-book-option.util.ts";
import { countPrintableBookPages } from "../util/count-printable-book-pages.util.ts";

import { PrintableBookPicker } from "./printable-book-picker.component.tsx";

import type { PrintableLayoutType } from "../type/printable-layout.type.ts";

interface Props {
  readonly difficulty?: DifficultyEnum;
  readonly initialLayout?: PrintableLayoutType;
}

export const PrintableBookBuilder = ({
  difficulty,
  initialLayout = PRINTABLE_BOOKLET_PUZZLES_PER_PAGE,
}: Props) => {
  const { t } = useLingui();
  const activeLocale = getActiveLocale();
  const bookLocale = activeLocale in PRINTABLE_PDF_LABELS ? activeLocale : DEFAULT_LOCALE;
  const { bookletNames, mixedBookName } =
    PRINTABLE_PDF_LABELS[bookLocale] ?? PRINTABLE_PDF_LABELS[DEFAULT_LOCALE];
  const difficulties = isDefined(difficulty) ? [difficulty] : DIFFICULTY_LADDER;
  const levelBooks = difficulties.map((level) =>
    buildPrintableBookOption({
      fileName: level.toLowerCase(),
      label: t(DIFFICULTY_NAME_MESSAGES[level]),
      puzzles: PRINTABLE_BOOKLET_PUZZLES[level],
      title: bookletNames[level],
    }),
  );
  const firstLevel = t(DIFFICULTY_NAME_MESSAGES[DifficultyEnum.Newbie]);
  const lastLevel = t(DIFFICULTY_NAME_MESSAGES[DifficultyEnum.Nightmare]);

  const layouts = PRINTABLE_LAYOUTS.map((layout) => {
    const pageCount = countPrintableBookPages(layout);

    return {
      layout,
      pageCountLabel: t`${plural(pageCount, { one: "# page", other: "# pages" })}`,
    };
  });

  const books = isDefined(difficulty)
    ? levelBooks
    : [
        buildPrintableBookOption({
          fileName: PRINTABLE_MIXED_BOOK_NAME,
          label: t`Mixed, ${firstLevel} to ${lastLevel}`,
          puzzles: PRINTABLE_MIXED_BOOK_PUZZLES.map(({ givens }) => givens),
          title: mixedBookName,
        }),
        ...levelBooks,
      ];
  const labels = {
    download: t`Download the PDF`,
    largePrint: t`Large print: 1 or 2 per page`,
    level: t`Level`,
    open: t`Open to print`,
    paper: t`A4 or US Letter`,
    puzzleCount: t`${plural(PRINTABLE_BOOKLET_SIZE, { one: "# puzzle", other: "# puzzles" })}`,
    puzzlesPerPage: t`Puzzles per page`,
    solutions: t`Solutions at the back`,
  };

  return (
    <PrintableBookPicker
      books={books}
      initialLayout={initialLayout}
      isRightToLeft={RIGHT_TO_LEFT_LOCALES.includes(bookLocale)}
      labels={labels}
      layouts={layouts}
    />
  );
};
