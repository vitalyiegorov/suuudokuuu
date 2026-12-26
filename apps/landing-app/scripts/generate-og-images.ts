import { readFileSync } from 'node:fs';

import { ImageResponse } from 'next/og';
import { createElement } from 'react';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { SITE_NAME } from '../src/@generic/constant/site-name.constant.ts';
import { PAGE_METADATA_REGISTRY } from '../src/indexing/constant/page-metadata-registry.constant.ts';
import { OG_IMAGE_SIZE } from '../src/seo/constant/og-image-size.constant.ts';
import { getOgImageSlug } from '../src/seo/util/get-og-image-slug.util.ts';
import { hasSharedOgImage } from '../src/seo/util/has-shared-og-image.util.ts';

import { createPublicDirectory } from './utils/create-public-directory.util.ts';
import { handleGeneratorError } from './utils/handle-generator-error.util.ts';
import { writePublicArtifact } from './utils/write-public-artifact.util.ts';

import type { ReactElement } from 'react';

const OG_IMAGE_BACKGROUND_COLOR = '#000000';

const OG_IMAGE_BORDER_COLOR = '#333333';

const OG_IMAGE_TEXT_COLOR = '#ffffff';

const OG_IMAGE_MUTED_COLOR = '#b3b3b3';

const OG_IMAGE_ACCENT_COLOR = '#4da3ff';

const OG_IMAGE_GRID_LINE_COLOR = '#1c3a5c';

const SITE_TAGLINE = 'Free Sudoku for iOS, Android and the web, offline in the apps';

const OG_IMAGE_TOP_LEVEL_KICKER: Readonly<Record<string, string>> = {
    '': SITE_NAME,
    'why-suuudokuuu': 'Source Available',
    techniques: 'Techniques',
    sudoku: 'Difficulty Levels',
    printable: 'Printable Sudoku',
    guides: 'Guide',
    solver: 'Sudoku Solver',
    glossary: 'Glossary',
    'how-to-play': 'How to Play',
    'hardest-sudoku-puzzles': 'Hardest Puzzles',
    '17-clue-sudoku': 'Minimal Clues',
    'large-print-sudoku': 'Large Print Sudoku',
    'sudoku-for-seniors': 'Sudoku for Seniors',
    'daily-sudoku': 'Daily Sudoku'
};

const OG_IMAGE_CHILD_KICKER: Readonly<Record<string, string>> = {
    techniques: 'Technique',
    sudoku: 'Sudoku',
    printable: 'Printable Sudoku',
    'hardest-sudoku-puzzles': 'Hardest Puzzles'
};

const getOgImageKicker = (path: string): string => {
    const segments = path.split('/').filter(isNotEmptyString);
    const topSegment = segments[0] ?? '';
    const hasChildSegment = segments.length > 1;
    const childKicker = OG_IMAGE_CHILD_KICKER[topSegment];

    if (hasChildSegment && isDefined(childKicker)) {
        return childKicker;
    }

    return OG_IMAGE_TOP_LEVEL_KICKER[topSegment] ?? SITE_NAME;
};

const BRAND_OPACITY = 0.85;
const OUTPUT_DIRECTORY = createPublicDirectory('og');
const OG_IMAGE_FONT_FAMILY = 'Inter';
const OG_IMAGE_FONT_WEIGHT_REGULAR = 400;
const OG_IMAGE_FONT_WEIGHT_SEMIBOLD = 600;
const OG_IMAGE_FONT_WEIGHT_BOLD = 700;
const OG_IMAGE_FONT_SOURCES = [
    { weight: OG_IMAGE_FONT_WEIGHT_REGULAR, modulePath: '@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf' },
    { weight: OG_IMAGE_FONT_WEIGHT_SEMIBOLD, modulePath: '@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf' },
    { weight: OG_IMAGE_FONT_WEIGHT_BOLD, modulePath: '@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf' }
] as const;
const OG_IMAGE_FONTS = OG_IMAGE_FONT_SOURCES.map(({ modulePath, weight }) => ({
    name: OG_IMAGE_FONT_FAMILY,
    data: readFileSync(require.resolve(modulePath)),
    style: 'normal' as const,
    weight
}));
const GRID_MOTIF_PATTERN = '.4...8..66..3..1....1.6.4.........7.2.6...9.4.5.........7.9.2....8..5..13..1...8.';
const GRID_MOTIF_SIZE = 9;
const GRID_MOTIF_BOX_SIZE = 3;
const GRID_MOTIF_CELL_PIXELS = 24;
const GRID_MOTIF_THIN_BORDER = `1px solid ${OG_IMAGE_GRID_LINE_COLOR}`;
const GRID_MOTIF_THICK_BORDER = `2px solid ${OG_IMAGE_ACCENT_COLOR}`;
const TITLE_FONT_SIZE_SHORT = 68;
const TITLE_FONT_SIZE_MEDIUM = 56;
const TITLE_FONT_SIZE_LONG = 46;
const TITLE_SHORT_LENGTH = 28;
const TITLE_MEDIUM_LENGTH = 46;
const OG_IMAGE_PADDING = 64;
const OG_IMAGE_MAIN_ROW_GAP = 48;
const OG_IMAGE_MOTIF_WIDTH = GRID_MOTIF_SIZE * GRID_MOTIF_CELL_PIXELS + 4;
const OG_IMAGE_COPY_WIDTH = OG_IMAGE_SIZE.WIDTH - OG_IMAGE_PADDING * 2 - OG_IMAGE_MOTIF_WIDTH - OG_IMAGE_MAIN_ROW_GAP;

const getTitleFontSize = (title: string): number => {
    if (title.length <= TITLE_SHORT_LENGTH) {
        return TITLE_FONT_SIZE_SHORT;
    }

    if (title.length <= TITLE_MEDIUM_LENGTH) {
        return TITLE_FONT_SIZE_MEDIUM;
    }

    return TITLE_FONT_SIZE_LONG;
};

const buildGridMotifCell = (isFilled: boolean, columnIndex: number, rowIndex: number): ReactElement => {
    const isRightBoxEdge = (columnIndex + 1) % GRID_MOTIF_BOX_SIZE === 0 && columnIndex !== GRID_MOTIF_SIZE - 1;
    const isBottomBoxEdge = (rowIndex + 1) % GRID_MOTIF_BOX_SIZE === 0 && rowIndex !== GRID_MOTIF_SIZE - 1;

    return createElement('div', {
        key: `${rowIndex}-${columnIndex}`,
        style: {
            width: GRID_MOTIF_CELL_PIXELS,
            height: GRID_MOTIF_CELL_PIXELS,
            display: 'flex',
            background: isFilled ? OG_IMAGE_ACCENT_COLOR : 'transparent',
            opacity: isFilled ? BRAND_OPACITY : 1,
            borderRight: isRightBoxEdge ? GRID_MOTIF_THICK_BORDER : GRID_MOTIF_THIN_BORDER,
            borderBottom: isBottomBoxEdge ? GRID_MOTIF_THICK_BORDER : GRID_MOTIF_THIN_BORDER
        }
    });
};

const buildGridMotifRow = (rowIndex: number): ReactElement => {
    const rowStart = rowIndex * GRID_MOTIF_SIZE;
    const rowPattern = GRID_MOTIF_PATTERN.slice(rowStart, rowStart + GRID_MOTIF_SIZE);
    const cells = rowPattern.split('').map((cellValue, columnIndex) => buildGridMotifCell(cellValue !== '.', columnIndex, rowIndex));

    return createElement('div', { key: rowIndex, style: { display: 'flex', flexDirection: 'row' } }, cells);
};

const buildGridMotif = (): ReactElement => {
    const rows = Array.from({ length: GRID_MOTIF_SIZE }, (_rowValue, rowIndex) => buildGridMotifRow(rowIndex));

    return createElement(
        'div',
        {
            style: {
                display: 'flex',
                flexDirection: 'column',
                border: GRID_MOTIF_THICK_BORDER,
                borderRadius: 12
            }
        },
        rows
    );
};

const buildKicker = (kicker: string): ReactElement =>
    createElement(
        'div',
        {
            style: {
                display: 'flex',
                alignSelf: 'flex-start',
                color: OG_IMAGE_ACCENT_COLOR,
                fontSize: 28,
                fontWeight: OG_IMAGE_FONT_WEIGHT_SEMIBOLD,
                letterSpacing: 2,
                textTransform: 'uppercase',
                border: `1px solid ${OG_IMAGE_ACCENT_COLOR}`,
                borderRadius: 999,
                padding: '10px 24px'
            }
        },
        kicker
    );

const buildTitle = (title: string): ReactElement =>
    createElement(
        'div',
        {
            style: {
                display: 'flex',
                width: OG_IMAGE_COPY_WIDTH,
                color: OG_IMAGE_TEXT_COLOR,
                fontSize: getTitleFontSize(title),
                fontWeight: OG_IMAGE_FONT_WEIGHT_BOLD,
                lineHeight: 1.15
            }
        },
        title
    );

const buildFooter = (): ReactElement =>
    createElement(
        'div',
        {
            style: {
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: `1px solid ${OG_IMAGE_BORDER_COLOR}`,
                paddingTop: 32
            }
        },
        [
            createElement(
                'div',
                {
                    key: 'name',
                    style: { display: 'flex', color: OG_IMAGE_TEXT_COLOR, fontSize: 32, fontWeight: OG_IMAGE_FONT_WEIGHT_BOLD }
                },
                SITE_NAME
            ),
            createElement(
                'div',
                {
                    key: 'tagline',
                    style: { display: 'flex', color: OG_IMAGE_MUTED_COLOR, fontSize: 24, fontWeight: OG_IMAGE_FONT_WEIGHT_REGULAR }
                },
                SITE_TAGLINE
            )
        ]
    );

const buildOgImageElement = (kicker: string, title: string): ReactElement =>
    createElement(
        'div',
        {
            style: {
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: OG_IMAGE_BACKGROUND_COLOR,
                padding: OG_IMAGE_PADDING,
                fontFamily: OG_IMAGE_FONT_FAMILY
            }
        },
        [
            createElement(
                'div',
                {
                    key: 'main',
                    style: { display: 'flex', flexDirection: 'row', flexGrow: 1, alignItems: 'center', gap: OG_IMAGE_MAIN_ROW_GAP }
                },
                [
                    createElement(
                        'div',
                        {
                            key: 'copy',
                            style: { display: 'flex', flexDirection: 'column', width: OG_IMAGE_COPY_WIDTH, gap: 28 }
                        },
                        [buildKicker(kicker), buildTitle(title)]
                    ),
                    createElement('div', { key: 'motif', style: { display: 'flex', flexShrink: 0 } }, buildGridMotif())
                ]
            ),
            buildFooter()
        ]
    );

const renderOgImage = async (kicker: string, title: string): Promise<Buffer> => {
    const response = new ImageResponse(buildOgImageElement(kicker, title), {
        width: OG_IMAGE_SIZE.WIDTH,
        height: OG_IMAGE_SIZE.HEIGHT,
        fonts: OG_IMAGE_FONTS
    });

    return Buffer.from(await response.arrayBuffer());
};

const generateOgImages = async (): Promise<void> => {
    const ownImagePages = PAGE_METADATA_REGISTRY.filter(({ path }) => !hasSharedOgImage(path));

    for (const pageMetadata of ownImagePages) {
        const kicker = getOgImageKicker(pageMetadata.path);
        const buffer = await renderOgImage(kicker, pageMetadata.title);
        const fileName = `${getOgImageSlug(pageMetadata.path)}.png`;

        writePublicArtifact(OUTPUT_DIRECTORY, fileName, buffer);
    }

    console.log(`Generated ${ownImagePages.length} OG images in ${OUTPUT_DIRECTORY}`);
};

await generateOgImages().catch(handleGeneratorError);
