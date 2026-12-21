import { readFileSync } from 'node:fs';

import * as fontkit from '@pdf-lib/fontkit';
import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { printableSudokuPageMetadata } from '../src/app/(en)/printable/metadata';
import { DIFFICULTY_LADDER, DIFFICULTY_NAMES } from '../src/difficulty/constants/difficulty-name.constant';
import { FAMOUS_PUZZLES } from '../src/hardest/constants/famous-puzzle.constant';
import {
    PRINTABLE_BOOKLET_PUZZLES_PER_PAGE,
    PRINTABLE_BOOKLET_SOLUTIONS_PER_PAGE,
    PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE,
    PRINTABLE_LARGE_PRINT_SOLUTIONS_PER_PAGE
} from '../src/printable/constants/printable-layout.constant';
import {
    PRINTABLE_BLANK_GRID_PAGE_COUNT,
    PRINTABLE_BOOKLET_PAGE_COUNT,
    PRINTABLE_LARGE_PRINT_PAGE_COUNT
} from '../src/printable/constants/printable-page-count.constant';
import { PRINTABLE_PDF_LABELS } from '../src/printable/constants/printable-pdf-labels.constant';
import { PRINTABLE_BOOKLET_PUZZLES, PRINTABLE_LARGE_PRINT_PUZZLES } from '../src/printable/constants/printable-sample.constant';
import { DEFAULT_LOCALE, RIGHT_TO_LEFT_LOCALES, SITE_NAME, SITE_ORIGIN } from '../src/seo/constants/site.constant';
import { buildLocalePath } from '../src/seo/utils/build-locale-path.util';
import { EMPTY_PUZZLE_ENTRY } from '../src/solver/constants/puzzle-entry.constant';

import { createPublicDirectory } from './utils/create-public-directory.util';
import { handleGeneratorError } from './utils/handle-generator-error.util';
import { writePublicArtifact } from './utils/write-public-artifact.util';

import type { FamousPuzzleInterface } from '../src/hardest/interfaces/famous-puzzle.interface';
import type { PrintablePdfLabelsInterface } from '../src/printable/interfaces/printable-pdf-labels.interface';
import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { PDFFont, PDFPage } from 'pdf-lib';

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const PAGE_MARGIN = 54;
const HEADER_HEIGHT = 46;
const FOOTER_HEIGHT = 26;
const GRID_GAP = 22;
const LABEL_HEIGHT = 16;
const LABEL_GAP = 5;
const GRID_LENGTH = 9;
const BOX_LENGTH = 3;
const THIN_LINE = 0.6;
const THICK_LINE = 1.6;
const DIGIT_FONT_SCALE = 0.5;
const DIGIT_VERTICAL_ADJUST = 0.32;
const BLANK_CHARACTER = '.';
const BLACK = rgb(0, 0, 0);
const GRAY_INTENSITY = 0.45;
const GRAY = rgb(GRAY_INTENSITY, GRAY_INTENSITY, GRAY_INTENSITY);
const TITLE_FONT_SIZE = 26;
const SUBTITLE_FONT_SIZE = 13;
const HEADER_FONT_SIZE = 15;
const LABEL_FONT_SIZE = 10;
const FOOTER_FONT_SIZE = 9;
const COVER_LINE_GAP = 22;
const COVER_LINE_START_OFFSET = 150;
const EMBEDDED_FONTS = new Map([
    [
        'ar',
        {
            regular: readFileSync(require.resolve('@expo-google-fonts/almarai/400Regular/Almarai_400Regular.ttf')),
            bold: readFileSync(require.resolve('@expo-google-fonts/almarai/700Bold/Almarai_700Bold.ttf'))
        }
    ],
    [
        'uk',
        {
            regular: readFileSync(require.resolve('@expo-google-fonts/roboto/400Regular/Roboto_400Regular.ttf')),
            bold: readFileSync(require.resolve('@expo-google-fonts/roboto/700Bold/Roboto_700Bold.ttf'))
        }
    ]
]);
const ARABIC_PATTERN = /\p{Script=Arabic}/u;
const BIDIRECTIONAL_RUN_PATTERN = /(\w(?:[\w ./:-]*\w)?| )/u;

const CONTENT_LEFT = PAGE_MARGIN;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;
const CONTENT_TOP = PAGE_HEIGHT - PAGE_MARGIN - HEADER_HEIGHT;
const CONTENT_BOTTOM = PAGE_MARGIN + FOOTER_HEIGHT;
const CONTENT_HEIGHT = CONTENT_TOP - CONTENT_BOTTOM;

interface TypographyInterface {
    regular: PDFFont;
    bold: PDFFont;
    isRightToLeft: boolean;
}

interface PointInterface {
    x: number;
    y: number;
}

interface GridPlacementInterface {
    x: number;
    gridTopY: number;
    labelY: number;
}

interface GridArrangementInterface {
    columns: number;
    rows: number;
}

interface BookletInterface {
    name: string;
    puzzleCountLine: string;
    puzzles: string[];
    pageCount: number;
    puzzlesPerPage: number;
    solutionsPerPage: number;
}

const GRID_ARRANGEMENTS = new Map<number, GridArrangementInterface>([
    [1, { columns: 1, rows: 1 }],
    [2, { columns: 1, rows: 2 }],
    [4, { columns: 2, rows: 2 }]
]);

const toSolutionDigits = (givens: string): string =>
    Sudoku.fromString(givens, defaultSudokuConfig)
        .FullField.flatMap(row => row.map(cell => String(cell.value)))
        .join('');

const drawCenteredText = (page: PDFPage, font: PDFFont, text: string, center: PointInterface, size: number, color = GRAY): void => {
    const runs = ARABIC_PATTERN.test(text) ? text.split(BIDIRECTIONAL_RUN_PATTERN).filter(isNotEmptyString).toReversed() : [text];
    let x = center.x - font.widthOfTextAtSize(text, size) / 2;

    for (const run of runs) {
        page.drawText(run, { x, y: center.y, size, font, color });
        x += font.widthOfTextAtSize(run, size);
    }
};

const drawPageChrome = (page: PDFPage, fonts: TypographyInterface, headerText: string): void => {
    drawCenteredText(
        page,
        fonts.bold,
        headerText,
        { x: PAGE_WIDTH / 2, y: PAGE_HEIGHT - PAGE_MARGIN - HEADER_FONT_SIZE },
        HEADER_FONT_SIZE,
        BLACK
    );
    drawCenteredText(
        page,
        fonts.regular,
        `${SITE_NAME} — ${SITE_ORIGIN}`,
        { x: PAGE_WIDTH / 2, y: PAGE_MARGIN - FOOTER_FONT_SIZE },
        FOOTER_FONT_SIZE
    );
};

const getGridArrangement = (puzzlesPerPage: number): GridArrangementInterface => {
    const arrangement = GRID_ARRANGEMENTS.get(puzzlesPerPage);

    if (!isDefined(arrangement)) {
        throw new Error(`Unsupported printable layout of ${puzzlesPerPage} grids per page`);
    }

    return arrangement;
};

const computeGridPlacements = (
    columns: number,
    rows: number,
    isRightToLeft: boolean
): { gridSize: number; placements: GridPlacementInterface[] } => {
    const blockWidth = (CONTENT_WIDTH - (columns - 1) * GRID_GAP) / columns;
    const blockHeight = (CONTENT_HEIGHT - (rows - 1) * GRID_GAP) / rows;
    const gridSize = Math.min(blockWidth, blockHeight - LABEL_HEIGHT);
    const blockActualHeight = gridSize + LABEL_HEIGHT;
    const totalHeight = rows * blockActualHeight + (rows - 1) * GRID_GAP;
    const startTopY = CONTENT_TOP - (CONTENT_HEIGHT - totalHeight) / 2;

    const placements: GridPlacementInterface[] = [];

    for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
            const visualColumn = isRightToLeft ? columns - 1 - column : column;
            const blockX = CONTENT_LEFT + visualColumn * (blockWidth + GRID_GAP);
            const blockTopY = startTopY - row * (blockActualHeight + GRID_GAP);
            const gridTopY = blockTopY - LABEL_HEIGHT;

            placements.push({ x: blockX + (blockWidth - gridSize) / 2, gridTopY, labelY: blockTopY - LABEL_GAP });
        }
    }

    return { gridSize, placements };
};

const drawGridLines = (page: PDFPage, x: number, gridTopY: number, size: number): void => {
    for (let index = 0; index <= GRID_LENGTH; index += 1) {
        const thickness = index % BOX_LENGTH === 0 ? THICK_LINE : THIN_LINE;
        const offset = (index * size) / GRID_LENGTH;

        page.drawLine({ start: { x: x + offset, y: gridTopY - size }, end: { x: x + offset, y: gridTopY }, thickness, color: BLACK });
        page.drawLine({ start: { x, y: gridTopY - offset }, end: { x: x + size, y: gridTopY - offset }, thickness, color: BLACK });
    }
};

const drawGridDigits = (page: PDFPage, font: PDFFont, x: number, gridTopY: number, size: number, digits: string): void => {
    const cell = size / GRID_LENGTH;
    const fontSize = cell * DIGIT_FONT_SCALE;

    Array.from(digits).forEach((character, index) => {
        if (character === BLANK_CHARACTER) {
            return;
        }

        const column = index % GRID_LENGTH;
        const row = Math.floor(index / GRID_LENGTH);
        const textWidth = font.widthOfTextAtSize(character, fontSize);
        const cellLeftX = x + column * cell;
        const cellTopY = gridTopY - row * cell;

        page.drawText(character, {
            x: cellLeftX + (cell - textWidth) / 2,
            y: cellTopY - cell / 2 - fontSize * DIGIT_VERTICAL_ADJUST,
            size: fontSize,
            font,
            color: BLACK
        });
    });
};

const addGridPages = (
    doc: PDFDocument,
    fonts: TypographyInterface,
    headerText: string,
    labelPrefix: string,
    items: string[],
    perPage: number
): void => {
    const { columns, rows } = getGridArrangement(perPage);
    const { gridSize, placements } = computeGridPlacements(columns, rows, fonts.isRightToLeft);

    for (let pageStart = 0; pageStart < items.length; pageStart += perPage) {
        const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

        drawPageChrome(page, fonts, headerText);

        items.slice(pageStart, pageStart + perPage).forEach((digits, offset) => {
            const placement = placements[offset];

            drawGridLines(page, placement.x, placement.gridTopY, gridSize);
            drawGridDigits(page, fonts.regular, placement.x, placement.gridTopY, gridSize, digits);
            drawCenteredText(
                page,
                fonts.bold,
                `${labelPrefix} ${pageStart + offset + 1}`,
                { x: placement.x + gridSize / 2, y: placement.labelY },
                LABEL_FONT_SIZE
            );
        });
    }
};

const addCoverPage = (doc: PDFDocument, fonts: TypographyInterface, title: string, lines: string[]): void => {
    const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

    drawCenteredText(page, fonts.bold, title, { x: PAGE_WIDTH / 2, y: PAGE_HEIGHT - COVER_LINE_START_OFFSET }, TITLE_FONT_SIZE, BLACK);

    lines.forEach((line, index) => {
        drawCenteredText(
            page,
            fonts.regular,
            line,
            { x: PAGE_WIDTH / 2, y: PAGE_HEIGHT - COVER_LINE_START_OFFSET - TITLE_FONT_SIZE - (index + 1) * COVER_LINE_GAP },
            SUBTITLE_FONT_SIZE
        );
    });
};

const embedFonts = async (doc: PDFDocument, locale: string): Promise<TypographyInterface> => {
    const isRightToLeft = RIGHT_TO_LEFT_LOCALES.includes(locale);
    const embeddedFonts = EMBEDDED_FONTS.get(locale);

    if (!isDefined(embeddedFonts)) {
        return {
            regular: await doc.embedFont(StandardFonts.Helvetica),
            bold: await doc.embedFont(StandardFonts.HelveticaBold),
            isRightToLeft
        };
    }

    doc.registerFontkit(fontkit);

    return {
        regular: await doc.embedFont(embeddedFonts.regular, { subset: true }),
        bold: await doc.embedFont(embeddedFonts.bold, { subset: true }),
        isRightToLeft
    };
};

const buildBookletDocument = async (
    booklet: BookletInterface,
    labels: PrintablePdfLabelsInterface,
    locale: string
): Promise<PDFDocument> => {
    const solutions = booklet.puzzles.map(toSolutionDigits);
    const doc = await PDFDocument.create();
    const fonts = await embedFonts(doc, locale);

    doc.setTitle(labels.documentTitle(booklet.name));
    doc.setAuthor(SITE_NAME);

    addCoverPage(doc, fonts, booklet.name, [
        booklet.puzzleCountLine,
        labels.pageCountLine(booklet.pageCount, booklet.puzzlesPerPage),
        labels.playMoreLine
    ]);
    addGridPages(doc, fonts, `${booklet.name} — ${labels.puzzlesHeading}`, labels.puzzleLabel, booklet.puzzles, booklet.puzzlesPerPage);
    addGridPages(doc, fonts, `${booklet.name} — ${labels.solutionsHeading}`, labels.solutionLabel, solutions, booklet.solutionsPerPage);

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
    const doc = await PDFDocument.create();
    const fonts = await embedFonts(doc, DEFAULT_LOCALE);

    doc.setTitle('Blank Sudoku Grid — Printable Practice Sheets');
    doc.setAuthor(SITE_NAME);

    addCoverPage(doc, fonts, 'Blank Sudoku Grid', [
        'One full-page grid plus four practice grids',
        `${PRINTABLE_BLANK_GRID_PAGE_COUNT}-page PDF, US Letter`,
        `Play a finished puzzle at ${SITE_ORIGIN}`
    ]);
    addGridPages(doc, fonts, 'Blank Sudoku Grid — Full Page', 'Grid', [EMPTY_PUZZLE_ENTRY], 1);
    addGridPages(
        doc,
        fonts,
        'Blank Sudoku Grid — Practice Sheets',
        'Grid',
        [EMPTY_PUZZLE_ENTRY, EMPTY_PUZZLE_ENTRY, EMPTY_PUZZLE_ENTRY, EMPTY_PUZZLE_ENTRY],
        4
    );

    return doc;
};

const buildFamousPuzzleDocument = async ({ givens, name }: FamousPuzzleInterface): Promise<PDFDocument> => {
    const puzzle = givens.replaceAll('0', BLANK_CHARACTER);
    const doc = await PDFDocument.create();
    const fonts = await embedFonts(doc, DEFAULT_LOCALE);

    doc.setTitle(`${name} Sudoku — Printable Puzzle and Solution`);
    doc.setAuthor(SITE_NAME);

    addGridPages(doc, fonts, `${name} — Puzzle`, 'Puzzle', [puzzle], 1);
    addGridPages(doc, fonts, `${name} — Solution`, 'Solution', [toSolutionDigits(puzzle)], 1);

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

generate().catch(handleGeneratorError);
