import { Trans } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import Link from "next/link";

import { DifficultyNavigation } from "../../difficulty/component/difficulty-navigation.component.tsx";
import { easySudokuPageMetadata } from "../../difficulty/metadata/easy-sudoku-page.metadata.ts";
import { getDifficultyClueCount } from "../../difficulty/util/get-difficulty-clue-count.util.ts";
import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { sudokuDifficultyRatingPageMetadata } from "../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts";
import { formatSeRatingRange } from "../../rating/util/format-se-rating-range.util.ts";
import { getTierTechniqueReport } from "../../rating/util/get-tier-technique-report.util.ts";
import { ArticleSchema } from "../../seo/component/article-schema.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { TechniqueSummary } from "../../technique/component/technique-summary.component.tsx";
import { hiddenSinglePageMetadata } from "../../technique/metadata/hidden-single-page.metadata.ts";
import { PrintableBookBuilder } from "../component/printable-book-builder.component.tsx";
import { PRINTABLE_BOOKLET_PAGE_COUNT } from "../constant/printable-booklet-page-count.constant.ts";
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from "../constant/printable-booklet-puzzles-per-page.constant.ts";
import { PRINTABLE_BOOKLET_SIZE } from "../constant/printable-booklet-size.constant.ts";
import { printableEasySudokuPageMetadata } from "../metadata/printable-easy-sudoku-page.metadata.ts";
import { printableMediumSudokuPageMetadata } from "../metadata/printable-medium-sudoku-page.metadata.ts";
import { printableNewbieSudokuPageMetadata } from "../metadata/printable-newbie-sudoku-page.metadata.ts";
import { printableSudokuPageMetadata } from "../metadata/printable-sudoku-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

interface Props {
  locale: LocaleType;
}

const easyReport = getTierTechniqueReport(DifficultyEnum.Easy);

export const PrintableEasySudokuPage = ({ locale }: Props) => {
  activateLocale(locale);
  const clueCount = getDifficultyClueCount(DifficultyEnum.Easy);
  const { sampleSize } = easyReport;
  const seRatingRange = formatSeRatingRange(easyReport);

  const breadcrumbs = [
    { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
    {
      label: <Trans>Printable sudoku</Trans>,
      path: buildLocalizedPagePath(printableSudokuPageMetadata),
    },
    { label: <Trans>Easy</Trans> },
  ];

  const faqEntries = [
    {
      question: <Trans>Is the printable Easy sudoku PDF free?</Trans>,
      answer: (
        <Trans>
          Yes, with no account and no watermark, and every puzzle’s solved grid is included at the
          back.
        </Trans>
      ),
    },
    {
      question: <Trans>What technique does an Easy sudoku booklet require?</Trans>,
      answer: (
        <Trans>
          At least one{" "}
          <Link href={buildLocalizedPagePath(hiddenSinglePageMetadata)}>hidden single</Link> per
          puzzle, on top of the full houses and naked singles Newbie already uses, and nothing
          harder.
        </Trans>
      ),
    },
    {
      question: <Trans>Does Suuudokuuu offer a large-print version of this booklet?</Trans>,
      answer: (
        <Trans>
          Yes. Choose 2 puzzles per page above and every cell and digit prints bigger, or choose 1
          for a single puzzle on each sheet.
        </Trans>
      ),
    },
    {
      question: <Trans>How many puzzles are in the printable Easy sudoku PDF?</Trans>,
      answer: (
        <Trans>
          {PRINTABLE_BOOKLET_SIZE} puzzles. Printed {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page,
          the book has {PRINTABLE_BOOKLET_PAGE_COUNT} pages, with the solved grids at the back.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <ArticleSchema metadata={printableEasySudokuPageMetadata} />
      <PageHero>
        <PageHeader metadata={printableEasySudokuPageMetadata} breadcrumbs={breadcrumbs} />
        <PrintableBookBuilder difficulty={DifficultyEnum.Easy} />
        <div className="page-hero__details">
          <p>
            <Trans>
              Easy starts at {clueCount} clues, six below Newbie, and adds exactly one technique:
              every puzzle in this booklet needs at least one{" "}
              <Link href={buildLocalizedPagePath(hiddenSinglePageMetadata)}>hidden single</Link>,
              and none of them needs anything harder. That single extra pattern is what makes this
              the booklet people print for a relaxed coffee-break solve rather than a teaching aid.
            </Trans>
          </p>
        </div>
      </PageHero>
      <TechniqueSummary>
        <ul>
          <li>
            <Trans>
              {clueCount} clues out of 81 cells, guaranteed to need a hidden single and nothing
              harder.
            </Trans>
          </li>
          <li>
            <Trans>
              {PRINTABLE_BOOKLET_SIZE} puzzles, printed 1, 2, 4 or 6 to a page, with a full solution
              key.
            </Trans>
          </li>
          <li>
            <Trans>
              Our sample of {sampleSize} Easy boards measures SE {seRatingRange}.
            </Trans>
          </li>
        </ul>
      </TechniqueSummary>
      <h2>
        <Trans>What is inside the booklet</Trans>
      </h2>
      <p>
        <Trans>
          A cover page states the number of puzzles and how many share a page, then{" "}
          {PRINTABLE_BOOKLET_SIZE} puzzles print {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page by
          default, so a single sheet holds {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} complete grids. The
          last pages hold every solved grid with the number of its puzzle, so an answer is quick to
          find. The whole file is vector graphics and a standard PDF font, so it prints cleanly at
          any size a printer supports. Our published sample of {sampleSize} Easy boards measures SE{" "}
          {seRatingRange} — numbers the{" "}
          <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>
            sudoku difficulty rating guide
          </Link>{" "}
          measures directly rather than assumes.
        </Trans>
      </p>
      <h2>
        <Trans>Good for a relaxed solve</Trans>
      </h2>
      <p>
        <Trans>
          Easy is the booklet people reach for when they want to finish a puzzle without stopping to
          think hard about it — on a train, over a coffee break, or as a wind-down before bed. Every
          deduction still reads off the board rather than off a candidate grid, so there is rarely a
          reason to write a candidate in the margin; the hidden single asks you to scan a whole unit
          rather than one cell, which is a change of habit and not of difficulty. That makes it a
          natural size for printing several at once and working through a small stack over a week,
          since no single puzzle demands the concentration a Medium or Hard grid does.
        </Trans>
      </p>
      <h2>
        <Trans>Where to go next</Trans>
      </h2>
      <p>
        <Trans>
          Ready for intersections and subsets to start mattering? Move on to the{" "}
          <Link href={buildLocalizedPagePath(printableMediumSudokuPageMetadata)}>
            printable Medium sudoku booklet
          </Link>
          , or step back to{" "}
          <Link href={buildLocalizedPagePath(printableNewbieSudokuPageMetadata)}>
            printable Newbie sudoku
          </Link>{" "}
          for an even gentler grid. To play Easy puzzles on a screen instead, visit the{" "}
          <Link href={buildLocalizedPagePath(easySudokuPageMetadata)}>Easy sudoku lander</Link>.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Printable Easy Sudoku FAQ</Trans>} entries={faqEntries} />
      <DifficultyNavigation
        next={printableMediumSudokuPageMetadata}
        previous={printableNewbieSudokuPageMetadata}
      />
    </main>
  );
};
