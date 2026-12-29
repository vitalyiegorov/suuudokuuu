import { isMainThread, parentPort, workerData } from "node:worker_threads";

import { DifficultyEnum, Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";
import { DLXSolver } from "@suuudokuuu/solver-dlx";
import { UNIQUENESS_COUNT_LIMIT, parseGridString } from "@suuudokuuu/solver-core";

import { isDefined } from "@rnw-community/shared";

import { DIFFICULTY_LADDER } from "../src/difficulty/constant/difficulty-ladder.constant.ts";
import { DIFFICULTY_NAMES } from "../src/difficulty/constant/difficulty-names.constant.ts";
import { FAMOUS_PUZZLES } from "../src/famous-puzzle/constant/famous-puzzles.constant.ts";
import { DEFAULT_LOCALE } from "../src/i18n/constant/default-locale.constant.ts";
import { PRINTABLE_BOOKLET_PUZZLES } from "../src/printable/constant/printable-booklet-puzzles.constant.ts";
import { PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE } from "../src/printable/constant/printable-large-print-puzzles-per-page.constant.ts";
import { PRINTABLE_LAYOUTS } from "../src/printable/constant/printable-layouts.constant.ts";
import { PRINTABLE_MIXED_BOOK_NAME } from "../src/printable/constant/printable-mixed-book-name.constant.ts";
import { PRINTABLE_MIXED_BOOK_PUZZLES } from "../src/printable/constant/printable-mixed-book-puzzles.constant.ts";
import { PRINTABLE_PDF_LABELS } from "../src/printable/constant/printable-pdf-labels.constant.ts";
import { PRINTABLE_SOLUTIONS_PER_PAGE } from "../src/printable/constant/printable-solutions-per-page.constant.ts";
import { printableSudokuPageMetadata } from "../src/printable/metadata/printable-sudoku-page.metadata.ts";
import { buildPrintableFileName } from "../src/printable/util/build-printable-file-name.util.ts";
import { buildLocalePath } from "../src/seo/util/build-locale-path.util.ts";
import { EMPTY_PUZZLE_ENTRY } from "../src/solver/constant/empty-puzzle-entry.constant.ts";
import { ENTRY_GRID } from "../src/solver/constant/entry-grid.constant.ts";

import { createPrintableDocument } from "./utils/create-printable-document.util.ts";
import { createPublicDirectory } from "./utils/create-public-directory.util.ts";
import { handleGeneratorError } from "./utils/handle-generator-error.util.ts";
import { runInWorker } from "./utils/run-in-worker.util.ts";
import { writePublicArtifact } from "./utils/write-public-artifact.util.ts";

import type { FamousPuzzleInterface } from "../src/famous-puzzle/interface/famous-puzzle.interface.ts";
import type { PrintableBookPuzzleInterface } from "../src/printable/interface/printable-book-puzzle.interface.ts";
import type { PrintablePdfLabelsInterface } from "../src/printable/interface/printable-pdf-labels.interface.ts";
import type { PrintableLayoutType } from "../src/printable/type/printable-layout.type.ts";
import type { PrintableGridInterface } from "./utils/printable-document.interface.ts";
import type { PDFDocument } from "pdf-lib";

const FIRST_PUZZLE_PAGE = 2;
const LARGE_PRINT_BOOK_NAME = DIFFICULTY_NAMES[DifficultyEnum.Easy].toLowerCase();

const BLANK_GRID: PrintableGridInterface = {
  digits: EMPTY_PUZZLE_ENTRY,
  givens: EMPTY_PUZZLE_ENTRY,
  label: "1",
};

interface BookInterface {
  readonly fileName: string;
  readonly isMixed: boolean;
  readonly name: (labels: PrintablePdfLabelsInterface) => string;
  readonly puzzles: readonly PrintableBookPuzzleInterface[];
}

interface BookEditionInterface {
  readonly labels: PrintablePdfLabelsInterface;
  readonly layout: PrintableLayoutType;
  readonly locale: string;
}

const solver = new DLXSolver();

const toSolutionDigits = (givens: string): string => {
  const grid = parseGridString(givens.replaceAll(ENTRY_GRID.BLANK_CHARACTER, "0"));

  if (solver.countSolutions(grid, UNIQUENESS_COUNT_LIMIT) !== 1) {
    throw new Error(`A printable puzzle must have exactly one solution: ${givens}`);
  }

  return Sudoku.fromString(givens, defaultSudokuConfig)
    .FullField.flatMap((row) => row.map((cell) => String(cell.value)))
    .join("");
};

const BOOKS: readonly BookInterface[] = [
  {
    fileName: PRINTABLE_MIXED_BOOK_NAME,
    isMixed: true,
    name: ({ mixedBookName }) => mixedBookName,
    puzzles: PRINTABLE_MIXED_BOOK_PUZZLES,
  },
  ...DIFFICULTY_LADDER.map((difficulty) => ({
    fileName: DIFFICULTY_NAMES[difficulty].toLowerCase(),
    isMixed: false,
    name: ({ bookletNames }: PrintablePdfLabelsInterface) => bookletNames[difficulty],
    puzzles: PRINTABLE_BOOKLET_PUZZLES[difficulty].map((givens) => ({ difficulty, givens })),
  })),
];

const buildBookDocument = async (
  { isMixed, name, puzzles }: BookInterface,
  solutions: readonly string[],
  { labels, layout, locale }: BookEditionInterface,
): Promise<PDFDocument> => {
  const title = name(labels);
  const solutionsPerPage = PRINTABLE_SOLUTIONS_PER_PAGE[layout];
  const firstSolutionPage = FIRST_PUZZLE_PAGE + Math.ceil(puzzles.length / layout);
  const getPuzzlePage = (index: number): number => FIRST_PUZZLE_PAGE + Math.floor(index / layout);
  const getSolutionPage = (index: number): number =>
    firstSolutionPage + Math.floor(index / solutionsPerPage);
  const levels = puzzles.flatMap(({ difficulty }, index) =>
    index === 0 || puzzles[index - 1]?.difficulty !== difficulty
      ? [{ label: labels.bookletNames[difficulty], pageNumber: getPuzzlePage(index) }]
      : [],
  );
  const bookmarks = [
    ...(isMixed ? levels : [{ label: labels.puzzlesHeading, pageNumber: FIRST_PUZZLE_PAGE }]),
    { label: labels.solutionsHeading, pageNumber: firstSolutionPage },
  ];

  const puzzleGrids = puzzles.map(({ difficulty, givens }, index) => ({
    digits: givens,
    givens,
    label: isMixed
      ? `${index + 1} · ${labels.bookletNames[difficulty]}`
      : `${labels.puzzleLabel} ${index + 1}`,
    note: `${labels.solutionLabel}: ${labels.pageLabel} ${getSolutionPage(index)}`,
    linkedPage: getSolutionPage(index),
  }));

  return createPrintableDocument({
    locale,
    title: labels.documentTitle(title),
    bookmarks,
    cover: {
      title,
      lines: [labels.puzzleCountLine(puzzles.length), labels.layoutLines[layout]],
      grid: puzzleGrids[0] ?? BLANK_GRID,
      contents: bookmarks.map((bookmark) => ({
        ...bookmark,
        detail: `${labels.pageLabel} ${bookmark.pageNumber}`,
      })),
    },
    sections: [
      {
        title,
        heading: labels.puzzlesHeading,
        gridsPerPage: layout,
        grids: puzzleGrids,
      },
      {
        title,
        heading: labels.solutionsHeading,
        gridsPerPage: solutionsPerPage,
        grids: puzzles.map(({ givens }, index) => ({
          digits: solutions[index] ?? givens,
          givens,
          label: String(index + 1),
          note: `${labels.pageLabel} ${getPuzzlePage(index)}`,
          linkedPage: getPuzzlePage(index),
        })),
      },
    ],
  });
};

const buildBlankGrids = (count: number): PrintableGridInterface[] =>
  Array.from({ length: count }, (_, index) => ({
    ...BLANK_GRID,
    label: String(index + 1),
  }));

const buildBlankGridDocument = async (): Promise<PDFDocument> => {
  const title = "Blank Sudoku Grid";

  return createPrintableDocument({
    locale: DEFAULT_LOCALE,
    title: `${title} — Printable Practice Sheets`,
    sections: PRINTABLE_LAYOUTS.map((gridsPerPage) => ({
      title,
      heading: gridsPerPage === 1 ? "Full page" : `${gridsPerPage} grids per page`,
      gridsPerPage,
      grids: buildBlankGrids(gridsPerPage),
    })),
  });
};

const buildFamousPuzzleDocument = async ({
  givens: publishedGivens,
  name,
}: FamousPuzzleInterface): Promise<PDFDocument> => {
  const givens = publishedGivens.replaceAll("0", ENTRY_GRID.BLANK_CHARACTER);

  return createPrintableDocument({
    locale: DEFAULT_LOCALE,
    title: `${name} Sudoku — Printable Puzzle and Solution`,
    sections: [
      {
        title: name,
        heading: "Puzzle",
        gridsPerPage: 1,
        grids: [
          { digits: givens, givens, label: "Puzzle", note: "Solution: page 2", linkedPage: 2 },
        ],
      },
      {
        title: name,
        heading: "Solution",
        gridsPerPage: 1,
        grids: [{ digits: toSolutionDigits(givens), givens, label: "Solution" }],
      },
    ],
  });
};

const writePdf = async (
  outputDirectory: string,
  fileName: string,
  doc: PDFDocument,
): Promise<void> => {
  const bytes = await doc.save();

  writePublicArtifact(outputDirectory, fileName, bytes);
};

const writeBook = async (book: BookInterface): Promise<void> => {
  const solutions = book.puzzles.map(({ givens }) => toSolutionDigits(givens));

  const labelEntries = Object.entries(PRINTABLE_PDF_LABELS).flatMap(([locale, labels]) =>
    isDefined(labels) ? [{ labels, locale }] : [],
  );

  for (const { labels, locale } of labelEntries) {
    const outputDirectory = createPublicDirectory(
      buildLocalePath(locale, printableSudokuPageMetadata.path),
    );

    for (const layout of PRINTABLE_LAYOUTS) {
      const document = await buildBookDocument(book, solutions, { labels, layout, locale });

      await writePdf(outputDirectory, buildPrintableFileName(book.fileName, layout), document);

      if (
        locale === DEFAULT_LOCALE &&
        book.fileName === LARGE_PRINT_BOOK_NAME &&
        layout === PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE
      ) {
        await writePdf(outputDirectory, "large-print.pdf", document);
      }
    }
  }
};

const writeEnglishSheets = async (): Promise<void> => {
  const outputDirectory = createPublicDirectory(printableSudokuPageMetadata.path);

  await writePdf(outputDirectory, "blank-grid.pdf", await buildBlankGridDocument());

  for (const famousPuzzle of Object.values(FAMOUS_PUZZLES)) {
    await writePdf(
      outputDirectory,
      `${famousPuzzle.fileName}.pdf`,
      await buildFamousPuzzleDocument(famousPuzzle),
    );
  }
};

const generateBooks = async (): Promise<void> => {
  await writeEnglishSheets();
  await Promise.all(BOOKS.map(async ({ fileName }) => runInWorker(import.meta.filename, fileName)));
};

const generateWorkerBook = async (): Promise<void> => {
  for (const book of BOOKS.filter(({ fileName }) => fileName === workerData)) {
    await writeBook(book);
  }

  parentPort?.postMessage(workerData, []);
};

if (isMainThread) {
  await generateBooks().catch(handleGeneratorError);
} else {
  await generateWorkerBook();
}
