import { readFileSync } from 'node:fs';

import * as fontkit from '@pdf-lib/fontkit';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

import { isDefined } from '@rnw-community/shared';

import { SITE_NAME } from '../../src/@generic/constant/site-name.constant.ts';
import { SITE_ORIGIN } from '../../src/@generic/constant/site-origin.constant.ts';
import { RIGHT_TO_LEFT_LOCALES } from '../../src/i18n/constant/right-to-left-locales.constant.ts';

import type { Color, PDFFont, PDFPage } from 'pdf-lib';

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
export const BLANK_CHARACTER = '.';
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
const LEFT_TO_RIGHT_RUN_PATTERN = /\w(?:[\w ./:-]*\w)?/gu;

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

interface GridPlacementInterface {
    x: number;
    gridTopY: number;
    labelY: number;
}

interface GridArrangementInterface {
    columns: number;
    rows: number;
}

interface LabelledGridInterface {
    readonly digits: string;
    readonly label: string;
}

interface PrintableDocumentInterface {
    readonly doc: PDFDocument;
    readonly addCoverPage: (title: string, lines: string[]) => void;
    readonly addGridPages: (headerText: string, grids: LabelledGridInterface[], perPage: number) => void;
}

const GRID_ARRANGEMENTS = new Map<number, GridArrangementInterface>([
    [1, { columns: 1, rows: 1 }],
    [2, { columns: 1, rows: 2 }],
    [4, { columns: 2, rows: 2 }]
]);

const toVisualText = (text: string): string =>
    ARABIC_PATTERN.test(text) ? text.replaceAll(LEFT_TO_RIGHT_RUN_PATTERN, run => Array.from(run).toReversed().join('')) : text;

const createCenteredTextWriter =
    (font: PDFFont, size: number, color: Color) =>
    (page: PDFPage, text: string, y: number): void => {
        const width = font.widthOfTextAtSize(text, size);

        page.drawText(toVisualText(text), { x: (PAGE_WIDTH - width) / 2, y, size, font, color });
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

const drawGridLines = (page: PDFPage, { x, gridTopY }: GridPlacementInterface, size: number): void => {
    for (let index = 0; index <= GRID_LENGTH; index += 1) {
        const thickness = index % BOX_LENGTH === 0 ? THICK_LINE : THIN_LINE;
        const offset = (index * size) / GRID_LENGTH;

        page.drawLine({ start: { x: x + offset, y: gridTopY - size }, end: { x: x + offset, y: gridTopY }, thickness, color: BLACK });
        page.drawLine({ start: { x, y: gridTopY - offset }, end: { x: x + size, y: gridTopY - offset }, thickness, color: BLACK });
    }
};

const createGridDigitWriter =
    (font: PDFFont, size: number) =>
    (page: PDFPage, { x, gridTopY }: GridPlacementInterface, digits: string): void => {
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

const createGridLabelWriter =
    (font: PDFFont, gridSize: number) =>
    (page: PDFPage, placement: GridPlacementInterface, text: string): void => {
        const width = font.widthOfTextAtSize(text, LABEL_FONT_SIZE);

        page.drawText(toVisualText(text), {
            x: placement.x + (gridSize - width) / 2,
            y: placement.labelY,
            size: LABEL_FONT_SIZE,
            font,
            color: GRAY
        });
    };

const embedFonts = async (doc: PDFDocument, locale: string): Promise<TypographyInterface> => {
    const { regular, bold } = EMBEDDED_FONTS.get(locale) ?? { regular: StandardFonts.Helvetica, bold: StandardFonts.HelveticaBold };

    doc.registerFontkit(fontkit);

    return {
        regular: await doc.embedFont(regular, { subset: true }),
        bold: await doc.embedFont(bold, { subset: true }),
        isRightToLeft: RIGHT_TO_LEFT_LOCALES.includes(locale)
    };
};

export const labelGrids = (labelPrefix: string, grids: string[]): LabelledGridInterface[] =>
    grids.map((digits, index) => ({ digits, label: `${labelPrefix} ${index + 1}` }));

export const createPrintableDocument = async (locale: string, documentTitle: string): Promise<PrintableDocumentInterface> => {
    const doc = await PDFDocument.create();
    const fonts = await embedFonts(doc, locale);
    const drawTitle = createCenteredTextWriter(fonts.bold, TITLE_FONT_SIZE, BLACK);
    const drawSubtitle = createCenteredTextWriter(fonts.regular, SUBTITLE_FONT_SIZE, GRAY);
    const drawHeader = createCenteredTextWriter(fonts.bold, HEADER_FONT_SIZE, BLACK);
    const drawFooter = createCenteredTextWriter(fonts.regular, FOOTER_FONT_SIZE, GRAY);

    doc.setTitle(documentTitle);
    doc.setAuthor(SITE_NAME);

    return {
        doc,
        addCoverPage: (title, lines) => {
            const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

            drawTitle(page, title, PAGE_HEIGHT - COVER_LINE_START_OFFSET);

            lines.forEach((line, index) => {
                drawSubtitle(page, line, PAGE_HEIGHT - COVER_LINE_START_OFFSET - TITLE_FONT_SIZE - (index + 1) * COVER_LINE_GAP);
            });
        },
        addGridPages: (headerText, grids, perPage) => {
            const { columns, rows } = getGridArrangement(perPage);
            const { gridSize, placements } = computeGridPlacements(columns, rows, fonts.isRightToLeft);
            const drawDigits = createGridDigitWriter(fonts.regular, gridSize);
            const drawLabel = createGridLabelWriter(fonts.bold, gridSize);

            for (let pageStart = 0; pageStart < grids.length; pageStart += perPage) {
                const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

                drawHeader(page, headerText, PAGE_HEIGHT - PAGE_MARGIN - HEADER_FONT_SIZE);
                drawFooter(page, `${SITE_NAME} — ${SITE_ORIGIN}`, PAGE_MARGIN - FOOTER_FONT_SIZE);

                placements.forEach((placement, offset) => {
                    const grid = grids[pageStart + offset];

                    if (isDefined(grid)) {
                        drawGridLines(page, placement, gridSize);
                        drawDigits(page, placement, grid.digits);
                        drawLabel(page, placement, grid.label);
                    }
                });
            }
        }
    };
};
