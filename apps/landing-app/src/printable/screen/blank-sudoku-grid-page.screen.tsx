import Link from "next/link";

import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { sudokuTipsPageMetadata } from "../../lesson/metadata/sudoku-tips-page.metadata.ts";
import { ArticleSchema } from "../../seo/component/article-schema.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { solverPageMetadata } from "../../solver/metadata/solver-page.metadata.ts";
import { PrintableDownloadCard } from "../component/printable-download-card.component.tsx";
import { PRINTABLE_BLANK_GRID_PAGE_COUNT } from "../constant/printable-blank-grid-page-count.constant.ts";
import { blankSudokuGridPageMetadata } from "../metadata/blank-sudoku-grid-page.metadata.ts";
import { largePrintSudokuPageMetadata } from "../metadata/large-print-sudoku-page.metadata.ts";
import { printableSudokuPageMetadata } from "../metadata/printable-sudoku-page.metadata.ts";

const BREADCRUMBS = [
  { label: "Home", path: homePageMetadata.path },
  { label: "Printable sudoku", path: printableSudokuPageMetadata.path },
  { label: "Blank sudoku grid" },
];

const FAQ_ENTRIES = [
  {
    question: "Is the blank sudoku grid free to print?",
    answer:
      "Yes. The PDF is free, needs no sign-up, and you can print, copy and hand it out as often as you like, including in a classroom.",
  },
  {
    question: "What paper size is it?",
    answer: "Every page fits both A4 and US Letter paper.",
  },
  {
    question: "How many grids are included?",
    answer:
      "Thirteen, on four pages: one page each with 1, 2, 4 and 6 grids. Print only the page you need.",
  },
];

export const BlankSudokuGridPage = () => (
  <main>
    <ArticleSchema metadata={blankSudokuGridPageMetadata} />
    <PageHeader metadata={blankSudokuGridPageMetadata} breadcrumbs={BREADCRUMBS} />
    <p>
      A blank sudoku grid is a 9×9 square split into nine 3×3 boxes with no digits in it. This free
      PDF has four pages, with 1, 2, 4 and 6 empty grids. Print the page with the size you need.
    </p>
    <PrintableDownloadCard fileName="blank-grid.pdf" title="Blank Sudoku Grid">
      <li>{PRINTABLE_BLANK_GRID_PAGE_COUNT} pages</li>
      <li>1, 2, 4 or 6 grids on a page</li>
    </PrintableDownloadCard>
    <h2>What is in the PDF</h2>
    <p>
      The first page holds one large grid that fills the sheet. It suits copying a puzzle out of a
      book, a newspaper or a screenshot and solving it with a pencil. The next pages hold two, four
      and six grids, so a single sheet covers a handful of quick puzzles or lets you try the same
      position several ways.
    </p>
    <h2>What a blank grid is good for</h2>
    <ul>
      <li>Transcribing a puzzle you found somewhere without a printer-friendly version.</li>
      <li>
        Teachers building their own worksheets, or students drawing a puzzle for a friend to solve.
      </li>
      <li>
        Practising pencil marks: write every candidate on paper, then compare with the step-by-step{" "}
        <Link href={solverPageMetadata.path}>sudoku solver</Link> to see which technique fires.
      </li>
      <li>
        Working through the habits on the{" "}
        <Link href={sudokuTipsPageMetadata.path}>sudoku tips</Link> page on paper before trying them
        on a screen.
      </li>
    </ul>
    <h2>Printing tips</h2>
    <p>
      Print one-sided if you plan to write with a pen. The lines are vector graphics, so the grid
      stays sharp at any size. If you would rather have puzzles already filled in, the{" "}
      <Link href={printableSudokuPageMetadata.path}>printable sudoku hub</Link> has a booklet for
      every difficulty, and the{" "}
      <Link href={largePrintSudokuPageMetadata.path}>large-print booklet</Link> uses bigger grids
      for easier reading.
    </p>
    <FaqPage heading="Blank sudoku grid FAQ" entries={FAQ_ENTRIES} />
  </main>
);
