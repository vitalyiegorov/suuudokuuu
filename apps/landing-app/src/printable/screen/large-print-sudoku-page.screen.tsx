import Link from "next/link";

import { SITE_NAME } from "../../@generic/constant/site-name.constant.ts";
import { SITE_PLAY_URL } from "../../@generic/constant/site-play-url.constant.ts";
import { easySudokuPageMetadata } from "../../difficulty/metadata/easy-sudoku-page.metadata.ts";
import { newbieSudokuPageMetadata } from "../../difficulty/metadata/newbie-sudoku-page.metadata.ts";
import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { accessibleSudokuPageMetadata } from "../../product/metadata/accessible-sudoku-page.metadata.ts";
import { sudokuForSeniorsPageMetadata } from "../../product/metadata/sudoku-for-seniors-page.metadata.ts";
import { ArticleSchema } from "../../seo/component/article-schema.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { PrintableBookBuilder } from "../component/printable-book-builder.component.tsx";
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from "../constant/printable-booklet-puzzles-per-page.constant.ts";
import { PRINTABLE_BOOKLET_SIZE } from "../constant/printable-booklet-size.constant.ts";
import { PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE } from "../constant/printable-large-print-puzzles-per-page.constant.ts";
import { largePrintSudokuPageMetadata } from "../metadata/large-print-sudoku-page.metadata.ts";
import { printableEasySudokuPageMetadata } from "../metadata/printable-easy-sudoku-page.metadata.ts";
import { printableNewbieSudokuPageMetadata } from "../metadata/printable-newbie-sudoku-page.metadata.ts";
import { printableSudokuPageMetadata } from "../metadata/printable-sudoku-page.metadata.ts";

const BREADCRUMBS = [
  { label: "Home", path: homePageMetadata.path },
  { label: "Large print sudoku" },
];

const FAQ_ENTRIES = [
  {
    question: "How much bigger is the large-print booklet than the regular one?",
    answer: (
      <>
        It prints {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} puzzles on a page instead of{" "}
        {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE}, so each cell and digit is clearly bigger. For the
        biggest digits, choose 1 puzzle per page.
      </>
    ),
  },
  {
    question: "Are the solutions included?",
    answer:
      "Yes. Every book has all the solved grids on its last pages. With 1 or 2 puzzles per page, the solutions are printed bigger too.",
  },
  {
    question: "Is there a way to get bigger digits without printing anything?",
    answer:
      "Yes. This site’s header has an A / A+ / A++ text-size control that enlarges every page, boards included, and the app’s Number size setting can set the on-screen board to its Large digit size.",
  },
  {
    question: "Can I use these PDFs in a classroom or care home?",
    answer: "Yes. There is no restriction here on printing or handing out the PDFs to a group.",
  },
];

export const LargePrintSudokuPage = () => (
  <main>
    <ArticleSchema metadata={largePrintSudokuPageMetadata} />
    <PageHero>
      <PageHeader metadata={largePrintSudokuPageMetadata} breadcrumbs={BREADCRUMBS} />
      <PrintableBookBuilder initialLayout={PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} />
      <div className="page-hero__details">
        <p>
          Free large print sudoku as a PDF book: {PRINTABLE_BOOKLET_SIZE} puzzles, just{" "}
          {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} to a page, with the solutions at the back. Choose
          a level, or 1 puzzle per page for the biggest digits.
        </p>
      </div>
    </PageHero>
    <h2>Who reaches for large print</h2>
    <p>
      A bigger grid helps whenever the standard print looks cramped: low-vision solvers, anyone
      reading without their glasses close by, a caregiver setting up an activity for someone else,
      or a teacher printing a worksheet meant to be read from across a table rather than held a few
      inches from the eyes. The puzzles are not simplified: each level holds the same kind of
      puzzles as in the standard book. If you are not sure where to start, take the{" "}
      <Link href={printableEasySudokuPageMetadata.path}>Easy book</Link>, which has the same logic
      as the <Link href={easySudokuPageMetadata.path}>Easy tier</Link> on screen.
    </p>
    <h2>What is inside the booklet</h2>
    <p>
      The PDF opens with a cover, then {PRINTABLE_BOOKLET_SIZE} puzzles print{" "}
      {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} to a page. The solved grids follow on the last pages,
      each with the number of its puzzle. Every line and digit is drawn as a vector, so it stays
      sharp at any size.
    </p>
    <h2>Progress with the per-tier booklets</h2>
    <p>
      Once a large-print puzzle feels comfortable, try the{" "}
      <Link href={printableNewbieSudokuPageMetadata.path}>Newbie booklet</Link> or the{" "}
      <Link href={newbieSudokuPageMetadata.path}>Newbie tier</Link> on screen. The{" "}
      <Link href={printableSudokuPageMetadata.path}>printable sudoku hub</Link> has a full booklet
      for every difficulty from Newbie through Infinity, each with solutions included. Working
      through the tiers in order is the same progression the site’s digital difficulty ladder uses,
      just on paper.
    </p>
    <h2>Printing tips</h2>
    <p>
      Every page fits both A4 and US Letter paper. Choose “actual size” or 100% in the print dialog
      to keep the digits as big as they can be, and print one-sided if you want the solutions on
      separate sheets. A low-ink page can blur the lines between the boxes, so check the cartridge
      before you print a whole book.
    </p>
    <h2>The on-screen alternative</h2>
    <p>
      Paper is not the only way to get bigger digits. The{" "}
      <Link href={sudokuForSeniorsPageMetadata.path}>sudoku for seniors</Link> page covers both
      on-screen options in full: the site’s own header text-size control, which scales every page
      here including the puzzle boards, and the app’s own settings for the largest digit size, a
      high-contrast theme, spacious cells, no timer and calmer motion. The{" "}
      <Link href={accessibleSudokuPageMetadata.path}>accessible sudoku</Link> page lists every one.
    </p>
    <h2>Classroom and care-home reuse</h2>
    <p>
      This site places no restriction on printing or redistributing the PDFs — including handing
      large-print copies out in a classroom, a care home activity session or a worksheet packet.
    </p>
    <a className="hero__cta" href={SITE_PLAY_URL}>
      Prefer a screen? Play {SITE_NAME} now
    </a>
    <FaqPage heading="Large Print Sudoku FAQ" entries={FAQ_ENTRIES} />
  </main>
);
