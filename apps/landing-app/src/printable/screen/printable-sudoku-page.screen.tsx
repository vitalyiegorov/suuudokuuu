import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import Link from "next/link";

import { easySudokuPageMetadata } from "../../difficulty/metadata/easy-sudoku-page.metadata.ts";
import { hardSudokuPageMetadata } from "../../difficulty/metadata/hard-sudoku-page.metadata.ts";
import { hellSudokuPageMetadata } from "../../difficulty/metadata/hell-sudoku-page.metadata.ts";
import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { mediumSudokuPageMetadata } from "../../difficulty/metadata/medium-sudoku-page.metadata.ts";
import { newbieSudokuPageMetadata } from "../../difficulty/metadata/newbie-sudoku-page.metadata.ts";
import { nightmareSudokuPageMetadata } from "../../difficulty/metadata/nightmare-sudoku-page.metadata.ts";
import { getDifficultyClueCount } from "../../difficulty/util/get-difficulty-clue-count.util.ts";
import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { sudokuForSeniorsPageMetadata } from "../../product/metadata/sudoku-for-seniors-page.metadata.ts";
import { sudokuDifficultyRatingPageMetadata } from "../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { ItemListSchema } from "../../seo/component/item-list-schema.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { PrintableBookBuilder } from "../component/printable-book-builder.component.tsx";
import { PrintableDownloadCard } from "../component/printable-download-card.component.tsx";
import { PrintableTierCard } from "../component/printable-tier-card.component.tsx";
import { PRINTABLE_BLANK_GRID_PAGE_COUNT } from "../constant/printable-blank-grid-page-count.constant.ts";
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from "../constant/printable-booklet-puzzles-per-page.constant.ts";
import { PRINTABLE_BOOKLET_SIZE } from "../constant/printable-booklet-size.constant.ts";
import { PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE } from "../constant/printable-large-print-puzzles-per-page.constant.ts";
import { largePrintSudokuPageMetadata } from "../metadata/large-print-sudoku-page.metadata.ts";
import { printableEasySudokuPageMetadata } from "../metadata/printable-easy-sudoku-page.metadata.ts";
import { printableHardSudokuPageMetadata } from "../metadata/printable-hard-sudoku-page.metadata.ts";
import { printableHellSudokuPageMetadata } from "../metadata/printable-hell-sudoku-page.metadata.ts";
import { printableInfinitySudokuPageMetadata } from "../metadata/printable-infinity-sudoku-page.metadata.ts";
import { printableMediumSudokuPageMetadata } from "../metadata/printable-medium-sudoku-page.metadata.ts";
import { printableNewbieSudokuPageMetadata } from "../metadata/printable-newbie-sudoku-page.metadata.ts";
import { printableNightmareSudokuPageMetadata } from "../metadata/printable-nightmare-sudoku-page.metadata.ts";
import { printableSudokuPageMetadata } from "../metadata/printable-sudoku-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

interface Props {
  locale: LocaleType;
}

const PRINTABLE_TIER_ITEMS = [
  printableNewbieSudokuPageMetadata,
  printableEasySudokuPageMetadata,
  printableMediumSudokuPageMetadata,
  printableHardSudokuPageMetadata,
  printableNightmareSudokuPageMetadata,
  printableHellSudokuPageMetadata,
  printableInfinitySudokuPageMetadata,
];

export const PrintableSudokuPage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();
  const newbieClueCount = getDifficultyClueCount(DifficultyEnum.Newbie);
  const easyClueCount = getDifficultyClueCount(DifficultyEnum.Easy);
  const mediumClueCount = getDifficultyClueCount(DifficultyEnum.Medium);
  const hardClueCount = getDifficultyClueCount(DifficultyEnum.Hard);
  const nightmareClueCount = getDifficultyClueCount(DifficultyEnum.Nightmare);

  const breadcrumbs = [
    { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
    { label: <Trans>Printable sudoku</Trans> },
  ];

  const faqEntries = [
    {
      question: <Trans>How do I print these puzzles?</Trans>,
      answer: (
        <Trans>
          Download the PDF or open it, then print it on A4 or US Letter paper. Lines and digits are
          drawn as vectors, so they stay sharp at any size.
        </Trans>
      ),
    },
    {
      question: <Trans>Are the solutions included?</Trans>,
      answer: (
        <Trans>
          Yes. Every book has all the solved grids on its last pages, each with the number of its
          puzzle. Every puzzle is checked to have exactly one solution.
        </Trans>
      ),
    },
    {
      question: <Trans>Can I use them in a classroom?</Trans>,
      answer: (
        <Trans>
          Yes. This site places no restriction on printing or redistributing the PDFs — including
          handing them out in a classroom, a tutoring session or a worksheet packet.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <ItemListSchema items={PRINTABLE_TIER_ITEMS} metadata={printableSudokuPageMetadata} />
      <PageHero>
        <PageHeader metadata={printableSudokuPageMetadata} breadcrumbs={breadcrumbs} />
        <PrintableBookBuilder />
        <div className="page-hero__details">
          <p>
            <Trans>
              Make a free sudoku book as a PDF: {PRINTABLE_BOOKLET_SIZE} puzzles with the solutions
              at the back. Choose a level and how many puzzles go on a page, then download the book
              or open it to print. No sign-up, no ads, no watermark.
            </Trans>
          </p>
          <p>
            <Trans>
              The puzzles come from the same sources as the ones in the app, and each has exactly
              one solution.
            </Trans>
          </p>
        </div>
      </PageHero>
      <h2>
        <Trans>Printable sudoku booklets by difficulty</Trans>
      </h2>
      <p>
        <Trans>
          Each level has its own page with the facts about its puzzles. Our{" "}
          <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>
            sudoku difficulty rating guide
          </Link>{" "}
          shows how the levels are measured.
        </Trans>
      </p>
      <div className="printable-tiers">
        <PrintableTierCard
          href={buildLocalizedPagePath(printableNewbieSudokuPageMetadata)}
          label={t`Newbie`}
          playHref={buildLocalizedPagePath(newbieSudokuPageMetadata)}
        >
          <Trans>{newbieClueCount} clues, solved with full houses and naked singles alone.</Trans>
        </PrintableTierCard>
        <PrintableTierCard
          href={buildLocalizedPagePath(printableEasySudokuPageMetadata)}
          label={t`Easy`}
          playHref={buildLocalizedPagePath(easySudokuPageMetadata)}
        >
          <Trans>
            {easyClueCount} clues, and every puzzle needs at least one hidden single, never more.
          </Trans>
        </PrintableTierCard>
        <PrintableTierCard
          href={buildLocalizedPagePath(printableMediumSudokuPageMetadata)}
          label={t`Medium`}
          playHref={buildLocalizedPagePath(mediumSudokuPageMetadata)}
        >
          <Trans>
            {mediumClueCount} clues, guaranteed to stall on singles and to yield to intersections
            and subsets.
          </Trans>
        </PrintableTierCard>
        <PrintableTierCard
          href={buildLocalizedPagePath(printableHardSudokuPageMetadata)}
          label={t`Hard`}
          playHref={buildLocalizedPagePath(hardSudokuPageMetadata)}
        >
          <Trans>
            {hardClueCount} clues, guaranteed to stall on subsets and to yield to fish and wing
            patterns.
          </Trans>
        </PrintableTierCard>
        <PrintableTierCard
          href={buildLocalizedPagePath(printableNightmareSudokuPageMetadata)}
          label={t`Nightmare`}
          playHref={buildLocalizedPagePath(nightmareSudokuPageMetadata)}
        >
          <Trans>
            {nightmareClueCount} clues, guaranteed to stall on wings and to yield to chains and
            coloring.
          </Trans>
        </PrintableTierCard>
        <PrintableTierCard
          href={buildLocalizedPagePath(printableHellSudokuPageMetadata)}
          label={t`Hell`}
          playHref={buildLocalizedPagePath(hellSudokuPageMetadata)}
        >
          <Trans>
            Every puzzle needs a forcing chain, drawn from our bundled, verified Hell corpus.
          </Trans>
        </PrintableTierCard>
        <PrintableTierCard
          href={buildLocalizedPagePath(printableInfinitySudokuPageMetadata)}
          label={t`Infinity`}
          playHref={buildLocalizedPagePath(infinitySudokuPageMetadata)}
        >
          <Trans>
            Record puzzles such as Everest and AI Escargot, printed as originally published.
          </Trans>
        </PrintableTierCard>
      </div>
      <h2>
        <Trans>Large print sudoku, printable</Trans>
      </h2>
      <p>
        <Trans>
          Choose {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} puzzles per page above, and every cell and
          digit prints bigger than in the book with {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} per page.
          The{" "}
          <Link href={buildLocalizedPagePath(largePrintSudokuPageMetadata)}>
            large print sudoku page
          </Link>{" "}
          has printing tips, and the{" "}
          <Link href={buildLocalizedPagePath(sudokuForSeniorsPageMetadata)}>
            sudoku for seniors
          </Link>{" "}
          guide shows how to make the digits bigger on a screen.
        </Trans>
      </p>
      <h2>
        <Trans>Blank sudoku grid</Trans>
      </h2>
      <p>
        <Trans>
          No puzzle, just the grid: one page each with 1, 2, 4 and 6 empty 9×9 grids. Use them to
          copy a puzzle from a book or newspaper, or to make your own worksheets.
        </Trans>
      </p>
      <PrintableDownloadCard fileName="blank-grid.pdf" title={t`Blank Sudoku Grid`}>
        <li>
          <Plural one="# page" other="# pages" value={PRINTABLE_BLANK_GRID_PAGE_COUNT} />
        </li>
      </PrintableDownloadCard>
      <h2>
        <Trans>How to print these puzzles</Trans>
      </h2>
      <p>
        <Trans>
          Every page fits both A4 and US Letter paper. Print one-sided if you want to keep the
          solutions on separate sheets from the puzzles.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Printable sudoku FAQ</Trans>} entries={faqEntries} />
    </main>
  );
};
