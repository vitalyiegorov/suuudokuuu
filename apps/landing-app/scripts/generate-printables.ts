import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { isDefined } from '@rnw-community/shared';

import { printableSudokuPageMetadata } from '../src/app/(en)/printable/metadata.ts';
import { DIFFICULTY_LADDER, DIFFICULTY_NAMES } from '../src/difficulty/constants/difficulty-name.constant.ts';
import { FAMOUS_PUZZLES } from '../src/hardest/constants/famous-puzzle.constant.ts';
import {
    PRINTABLE_BOOKLET_PUZZLES_PER_PAGE,
    PRINTABLE_BOOKLET_SOLUTIONS_PER_PAGE,
    PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE,
    PRINTABLE_LARGE_PRINT_SOLUTIONS_PER_PAGE
} from '../src/printable/constants/printable-layout.constant.ts';
import {
    PRINTABLE_BLANK_GRID_PAGE_COUNT,
    PRINTABLE_BOOKLET_PAGE_COUNT,
    PRINTABLE_LARGE_PRINT_PAGE_COUNT
} from '../src/printable/constants/printable-page-count.constant.ts';
import { PRINTABLE_PDF_LABELS } from '../src/printable/constants/printable-pdf-labels.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES, PRINTABLE_LARGE_PRINT_PUZZLES } from '../src/printable/constants/printable-sample.constant.ts';
import { DEFAULT_LOCALE, SITE_ORIGIN } from '../src/seo/constants/site.constant.ts';
import { buildLocalePath } from '../src/seo/utils/build-locale-path.util.ts';
import { EMPTY_PUZZLE_ENTRY } from '../src/solver/constants/puzzle-entry.constant.ts';

import { BLANK_CHARACTER, createPrintableDocument, labelGrids } from './utils/create-printable-document.util.ts';
import { createPublicDirectory } from './utils/create-public-directory.util.ts';
import { handleGeneratorError } from './utils/handle-generator-error.util.ts';
import { writePublicArtifact } from './utils/write-public-artifact.util.ts';

import type { FamousPuzzleInterface } from '../src/hardest/interfaces/famous-puzzle.interface.ts';
import type { PrintablePdfLabelsInterface } from '../src/printable/interfaces/printable-pdf-labels.interface.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { PDFDocument } from 'pdf-lib';

interface BookletInterface {
    name: string;
    puzzleCountLine: string;
    puzzles: string[];
    pageCount: number;
    puzzlesPerPage: number;
    solutionsPerPage: number;
}

const toSolutionDigits = (givens: string): string =>
    Sudoku.fromString(givens, defaultSudokuConfig)
        .FullField.flatMap(row => row.map(cell => String(cell.value)))
        .join('');

const buildBookletDocument = async (
    booklet: BookletInterface,
    labels: PrintablePdfLabelsInterface,
    locale: string
): Promise<PDFDocument> => {
    const solutions = booklet.puzzles.map(toSolutionDigits);
    const { doc, addCoverPage, addGridPages } = await createPrintableDocument(locale, labels.documentTitle(booklet.name));

    addCoverPage(booklet.name, [
        booklet.puzzleCountLine,
        labels.pageCountLine(booklet.pageCount, booklet.puzzlesPerPage),
        labels.playMoreLine
    ]);
    addGridPages(`${booklet.name} — ${labels.puzzlesHeading}`, labelGrids(labels.puzzleLabel, booklet.puzzles), booklet.puzzlesPerPage);
    addGridPages(`${booklet.name} — ${labels.solutionsHeading}`, labelGrids(labels.solutionLabel, solutions), booklet.solutionsPerPage);

    return doc;
};

const buildTierBooklet = (difficulty: DifficultyEnum, labels: PrintablePdfLabelsInterface): BookletInterface => {
    const puzzles = PRINTABLE_BOOKLET_PUZZLES[difficulty];

    return {
        name: labels.bookletNames[difficulty],
        puzzleCountLine: labels.puzzleCountLine(puzzles.length),
        puzzles,
        pageCount: PRINTABLE_BOOKLET_PAGE_COUNT,
        puzzlesPerPage: PRINTABLE_BOOKLET_PUZZLES_PER_PAGE,
        solutionsPerPage: PRINTABLE_BOOKLET_SOLUTIONS_PER_PAGE
    };
};

const LARGE_PRINT_BOOKLET: BookletInterface = {
    name: 'Large Print Sudoku',
    puzzleCountLine: `${PRINTABLE_LARGE_PRINT_PUZZLES.length} free large-print puzzles with solutions`,
    puzzles: PRINTABLE_LARGE_PRINT_PUZZLES,
    pageCount: PRINTABLE_LARGE_PRINT_PAGE_COUNT,
    puzzlesPerPage: PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE,
    solutionsPerPage: PRINTABLE_LARGE_PRINT_SOLUTIONS_PER_PAGE
};

const buildBlankGridDocument = async (): Promise<PDFDocument> => {
    const { doc, addCoverPage, addGridPages } = await createPrintableDocument(
        DEFAULT_LOCALE,
        'Blank Sudoku Grid — Printable Practice Sheets'
    );

    addCoverPage('Blank Sudoku Grid', [
        'One full-page grid plus four practice grids',
        `${PRINTABLE_BLANK_GRID_PAGE_COUNT}-page PDF, US Letter`,
        `Play a finished puzzle at ${SITE_ORIGIN}`
    ]);
    addGridPages('Blank Sudoku Grid — Full Page', labelGrids('Grid', [EMPTY_PUZZLE_ENTRY]), 1);
    addGridPages(
        'Blank Sudoku Grid — Practice Sheets',
        labelGrids('Grid', [EMPTY_PUZZLE_ENTRY, EMPTY_PUZZLE_ENTRY, EMPTY_PUZZLE_ENTRY, EMPTY_PUZZLE_ENTRY]),
        4
    );

    return doc;
};

const buildFamousPuzzleDocument = async ({ givens, name }: FamousPuzzleInterface): Promise<PDFDocument> => {
    const puzzle = givens.replaceAll('0', BLANK_CHARACTER);
    const { doc, addGridPages } = await createPrintableDocument(DEFAULT_LOCALE, `${name} Sudoku — Printable Puzzle and Solution`);

    addGridPages(`${name} — Puzzle`, labelGrids('Puzzle', [puzzle]), 1);
    addGridPages(`${name} — Solution`, labelGrids('Solution', [toSolutionDigits(puzzle)]), 1);

    return doc;
};

const writePdf = async (outputDirectory: string, fileName: string, doc: PDFDocument): Promise<void> => {
    const bytes = await doc.save();

    writePublicArtifact(outputDirectory, fileName, bytes);
};

const generate = async (): Promise<void> => {
    const localizedLabels = Object.entries(PRINTABLE_PDF_LABELS).flatMap(([locale, labels]) =>
        isDefined(labels) ? [{ locale, labels }] : []
    );
    const englishDirectory = createPublicDirectory(printableSudokuPageMetadata.path);

    for (const { labels, locale } of localizedLabels) {
        const outputDirectory = createPublicDirectory(buildLocalePath(locale, printableSudokuPageMetadata.path));

        for (const difficulty of DIFFICULTY_LADDER) {
            await writePdf(
                outputDirectory,
                `${DIFFICULTY_NAMES[difficulty].toLowerCase()}.pdf`,
                await buildBookletDocument(buildTierBooklet(difficulty, labels), labels, locale)
            );
        }
    }

    await writePdf(
        englishDirectory,
        'large-print.pdf',
        await buildBookletDocument(LARGE_PRINT_BOOKLET, PRINTABLE_PDF_LABELS.en, DEFAULT_LOCALE)
    );
    await writePdf(englishDirectory, 'blank-grid.pdf', await buildBlankGridDocument());

    for (const famousPuzzle of FAMOUS_PUZZLES) {
        await writePdf(englishDirectory, `${famousPuzzle.fileName}.pdf`, await buildFamousPuzzleDocument(famousPuzzle));
    }

    console.log(`Generated ${localizedLabels.length * DIFFICULTY_LADDER.length + 2 + FAMOUS_PUZZLES.length} printable PDFs`);
};

await generate().catch(handleGeneratorError);
