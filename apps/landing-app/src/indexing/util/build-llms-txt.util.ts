import { isNotEmptyArray } from '@rnw-community/shared';

import { SITE_DESCRIPTION } from '../../@generic/constant/site-description.constant.ts';
import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';
import { DEFAULT_LOCALE } from '../../i18n/constant/default-locale.constant.ts';
import { SUPPORTED_LOCALES } from '../../i18n/constant/supported-locales.constant.ts';

import { buildIndexablePages } from './build-indexable-pages.util.ts';

enum LlmsSectionEnum {
    START_HERE = 'Start here',
    DIFFICULTY = 'Sudoku by difficulty',
    GUIDES = 'Difficulty research and guides',
    PRINTABLE = 'Printable Sudoku',
    TECHNIQUES = 'Solving techniques',
    MORE = 'More pages'
}

const LLMS_SECTION_ORDER: readonly string[] = [
    LlmsSectionEnum.START_HERE,
    LlmsSectionEnum.DIFFICULTY,
    LlmsSectionEnum.GUIDES,
    LlmsSectionEnum.PRINTABLE,
    LlmsSectionEnum.TECHNIQUES,
    LlmsSectionEnum.MORE
];

const LLMS_START_HERE_PATHS = new Set(['/', '/how-to-play', '/solver', '/glossary']);

const LLMS_GUIDE_PATHS = new Set(['/hardest-sudoku-puzzles', '/17-clue-sudoku']);

const resolveLlmsSection = (path: string): string => {
    if (path.startsWith('/techniques')) {
        return LlmsSectionEnum.TECHNIQUES;
    }

    if (path.startsWith('/printable') || path === '/large-print-sudoku') {
        return LlmsSectionEnum.PRINTABLE;
    }

    if (path.startsWith('/guides/') || LLMS_GUIDE_PATHS.has(path)) {
        return LlmsSectionEnum.GUIDES;
    }

    if (path === '/sudoku' || path.startsWith('/sudoku/')) {
        return LlmsSectionEnum.DIFFICULTY;
    }

    if (LLMS_START_HERE_PATHS.has(path)) {
        return LlmsSectionEnum.START_HERE;
    }

    return LlmsSectionEnum.MORE;
};

const LLMS_INTRO = [
    `${SITE_NAME} is a free, ad-free Sudoku game and an open reference for how Sudoku is actually solved.`,
    'Every page listed below provides its main content as static HTML readable without JavaScript, with schema.org structured data, a definition-first opening sentence, and visible publication and modification dates. Optional interactive controls use JavaScript.',
    'Numbers quoted on the site — clue counts, technique frequencies, difficulty tiers, printable page counts — are produced at build time by the source-available solver that ships with the game, not written by hand.',
    `The sitemap at ${SITE_ORIGIN}/sitemap.xml lists every published URL; this file lists only the English pages.`,
    `The site supports ${SUPPORTED_LOCALES.length} locales (${SUPPORTED_LOCALES.join(', ')}): English is at the site root, and translated pages, where available, are under /<locale>/… (lowercase locale codes).`,
    `Full English page text is available at ${SITE_ORIGIN}/llms-full.txt.`
].join(' ');

const buildSectionLines = (section: string): string[] =>
    buildIndexablePages()
        .filter(({ locale, pageMetadata }) => locale === DEFAULT_LOCALE && resolveLlmsSection(pageMetadata.path) === section)
        .map(({ url, pageMetadata }) => `- [${pageMetadata.title}](${url}): ${pageMetadata.metaDescription}`);

export const buildLlmsTxt = (): string => {
    const sections = LLMS_SECTION_ORDER.map(section => ({ section, lines: buildSectionLines(section) })).filter(({ lines }) =>
        isNotEmptyArray(lines)
    );

    const body = sections.flatMap(({ section, lines }) => [`## ${section}`, '', ...lines, '']);

    return [`# ${SITE_NAME}`, '', `> ${SITE_DESCRIPTION}`, '', LLMS_INTRO, '', ...body].join('\n');
};
