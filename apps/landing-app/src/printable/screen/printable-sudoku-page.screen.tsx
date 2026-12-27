import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { SITE_PLAY_URL } from '../../@generic/constant/site-play-url.constant.ts';
import { easySudokuPageMetadata } from '../../difficulty/metadata/easy-sudoku-page.metadata.ts';
import { hardSudokuPageMetadata } from '../../difficulty/metadata/hard-sudoku-page.metadata.ts';
import { hellSudokuPageMetadata } from '../../difficulty/metadata/hell-sudoku-page.metadata.ts';
import { infinitySudokuPageMetadata } from '../../difficulty/metadata/infinity-sudoku-page.metadata.ts';
import { mediumSudokuPageMetadata } from '../../difficulty/metadata/medium-sudoku-page.metadata.ts';
import { newbieSudokuPageMetadata } from '../../difficulty/metadata/newbie-sudoku-page.metadata.ts';
import { nightmareSudokuPageMetadata } from '../../difficulty/metadata/nightmare-sudoku-page.metadata.ts';
import { getDifficultyClueCount } from '../../difficulty/util/get-difficulty-clue-count.util.ts';
import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { activateLocale } from '../../i18n/util/activate-locale.util.ts';
import { sudokuForSeniorsPageMetadata } from '../../product/metadata/sudoku-for-seniors-page.metadata.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { FaqPage } from '../../seo/component/faq-page.component.tsx';
import { ItemListSchema } from '../../seo/component/item-list-schema.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { PrintableDownloadCard } from '../component/printable-download-card.component.tsx';
import { PrintableTierCard } from '../component/printable-tier-card.component.tsx';
import { PRINTABLE_BLANK_GRID_PAGE_COUNT } from '../constant/printable-blank-grid-page-count.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../constant/printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from '../constant/printable-booklet-size.constant.ts';
import { PRINTABLE_LARGE_PRINT_PAGE_COUNT } from '../constant/printable-large-print-page-count.constant.ts';
import { PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE } from '../constant/printable-large-print-puzzles-per-page.constant.ts';
import { PRINTABLE_LARGE_PRINT_SIZE } from '../constant/printable-large-print-size.constant.ts';
import { largePrintSudokuPageMetadata } from '../metadata/large-print-sudoku-page.metadata.ts';
import { printableEasySudokuPageMetadata } from '../metadata/printable-easy-sudoku-page.metadata.ts';
import { printableHardSudokuPageMetadata } from '../metadata/printable-hard-sudoku-page.metadata.ts';
import { printableHellSudokuPageMetadata } from '../metadata/printable-hell-sudoku-page.metadata.ts';
import { printableInfinitySudokuPageMetadata } from '../metadata/printable-infinity-sudoku-page.metadata.ts';
import { printableMediumSudokuPageMetadata } from '../metadata/printable-medium-sudoku-page.metadata.ts';
import { printableNewbieSudokuPageMetadata } from '../metadata/printable-newbie-sudoku-page.metadata.ts';
import { printableNightmareSudokuPageMetadata } from '../metadata/printable-nightmare-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../metadata/printable-sudoku-page.metadata.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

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
    printableInfinitySudokuPageMetadata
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
        { label: <Trans>Printable sudoku</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>How do I print these puzzles?</Trans>,
            answer: (
                <Trans>
                    Download the PDF and open it in any PDF reader, then print at 100% scale on US Letter paper. Every grid is drawn with
                    vector lines and standard PDF fonts, so there is nothing to rasterize and no quality loss at any print size.
                </Trans>
            )
        },
        {
            question: <Trans>Are the solutions included?</Trans>,
            answer: (
                <Trans>
                    Yes. Every difficulty booklet and the large-print set carry the full solved grids on the last pages, generated by the
                    same solver that verifies every puzzle has exactly one solution before it ships.
                </Trans>
            )
        },
        {
            question: <Trans>Can I use them in a classroom?</Trans>,
            answer: (
                <Trans>
                    Yes. This site places no restriction on printing or redistributing the PDFs — including handing them out in a classroom,
                    a tutoring session or a worksheet packet.
                </Trans>
            )
        }
    ];

    return (
        <main>
            <PageHeader metadata={printableSudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <ItemListSchema items={PRINTABLE_TIER_ITEMS} metadata={printableSudokuPageMetadata} />
            <p>
                <Trans>
                    Every booklet below is a free printable sudoku PDF built from the same puzzle sources the app plays — its generator and
                    technique detectors, and for Hell and Infinity its bundled, verified corpora. Pick a difficulty for a{' '}
                    {PRINTABLE_BOOKLET_SIZE}
                    -puzzle booklet with solutions on the last pages, or grab the large-print set or a blank sudoku grid below. No sign-up,
                    no ads, no watermark.
                </Trans>
            </p>
            <a className="hero__cta" href={SITE_PLAY_URL}>
                <Trans>Prefer a screen? Play Suuudokuuu now</Trans>
            </a>
            <h2>
                <Trans>Printable sudoku booklets by difficulty</Trans>
            </h2>
            <p>
                <Trans>
                    Each tier links to a full page with a live puzzle preview and the honest difficulty facts from our{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>sudoku difficulty rating guide</Link>. The PDF
                    itself only ever needs a printer.
                </Trans>
            </p>
            <PrintableTierCard
                fileName="newbie.pdf"
                href={buildLocalizedPagePath(printableNewbieSudokuPageMetadata)}
                label={t`Newbie`}
                title={t`Newbie Sudoku`}
            >
                <Trans>
                    {newbieClueCount} clues, solved with full houses and naked singles alone. See the{' '}
                    <Link href={buildLocalizedPagePath(newbieSudokuPageMetadata)}>Newbie sudoku lander</Link> to play it digitally.
                </Trans>
            </PrintableTierCard>
            <PrintableTierCard
                fileName="easy.pdf"
                href={buildLocalizedPagePath(printableEasySudokuPageMetadata)}
                label={t`Easy`}
                title={t`Easy Sudoku`}
            >
                <Trans>
                    {easyClueCount} clues, and every puzzle needs at least one hidden single, never more. See the{' '}
                    <Link href={buildLocalizedPagePath(easySudokuPageMetadata)}>Easy sudoku lander</Link> to play it digitally.
                </Trans>
            </PrintableTierCard>
            <PrintableTierCard
                fileName="medium.pdf"
                href={buildLocalizedPagePath(printableMediumSudokuPageMetadata)}
                label={t`Medium`}
                title={t`Medium Sudoku`}
            >
                <Trans>
                    {mediumClueCount} clues, guaranteed to stall on singles and to yield to intersections and subsets. See the{' '}
                    <Link href={buildLocalizedPagePath(mediumSudokuPageMetadata)}>Medium sudoku lander</Link> to play it digitally.
                </Trans>
            </PrintableTierCard>
            <PrintableTierCard
                fileName="hard.pdf"
                href={buildLocalizedPagePath(printableHardSudokuPageMetadata)}
                label={t`Hard`}
                title={t`Hard Sudoku`}
            >
                <Trans>
                    {hardClueCount} clues, guaranteed to stall on subsets and to yield to fish and wing patterns. See the{' '}
                    <Link href={buildLocalizedPagePath(hardSudokuPageMetadata)}>Hard sudoku lander</Link> to play it digitally.
                </Trans>
            </PrintableTierCard>
            <PrintableTierCard
                fileName="nightmare.pdf"
                href={buildLocalizedPagePath(printableNightmareSudokuPageMetadata)}
                label={t`Nightmare`}
                title={t`Nightmare Sudoku`}
            >
                <Trans>
                    {nightmareClueCount} clues, guaranteed to stall on wings and to yield to chains and coloring. See the{' '}
                    <Link href={buildLocalizedPagePath(nightmareSudokuPageMetadata)}>Nightmare sudoku lander</Link> to play it digitally.
                </Trans>
            </PrintableTierCard>
            <PrintableTierCard
                fileName="hell.pdf"
                href={buildLocalizedPagePath(printableHellSudokuPageMetadata)}
                label={t`Hell`}
                title={t`Hell Sudoku`}
            >
                <Trans>
                    Every puzzle needs a forcing chain, drawn from our bundled, verified Hell corpus. See the{' '}
                    <Link href={buildLocalizedPagePath(hellSudokuPageMetadata)}>Hell sudoku lander</Link> to play it digitally.
                </Trans>
            </PrintableTierCard>
            <PrintableTierCard
                fileName="infinity.pdf"
                href={buildLocalizedPagePath(printableInfinitySudokuPageMetadata)}
                label={t`Infinity`}
                title={t`Infinity Sudoku`}
            >
                <Trans>
                    Record puzzles such as Everest and AI Escargot, printed as originally published. See the{' '}
                    <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity sudoku lander</Link> to play them digitally.
                </Trans>
            </PrintableTierCard>
            <h2>
                <Trans>Large print sudoku, printable</Trans>
            </h2>
            <p>
                <Trans>
                    The large-print set uses the same Easy-tier logic as the booklet above, but at {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE}{' '}
                    puzzles per page instead of {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE}, so every cell and digit prints noticeably bigger. It
                    suits low-vision solvers, classroom handouts read from a distance, and anyone who finds the standard grid cramped on
                    paper. See the <Link href={buildLocalizedPagePath(largePrintSudokuPageMetadata)}>large print sudoku page</Link> for
                    printing tips and the on-screen alternative, or the{' '}
                    <Link href={buildLocalizedPagePath(sudokuForSeniorsPageMetadata)}>sudoku for seniors</Link> guide for the full
                    comfort-focused rundown.
                </Trans>
            </p>
            <PrintableDownloadCard fileName="large-print.pdf" title={t`Large Print Sudoku`}>
                <li>
                    <Trans>{PRINTABLE_LARGE_PRINT_SIZE} puzzles</Trans>
                </li>
                <li>
                    <Trans>{PRINTABLE_LARGE_PRINT_PAGE_COUNT} pages</Trans>
                </li>
                <li>
                    <Trans>Solutions included on the last pages</Trans>
                </li>
            </PrintableDownloadCard>
            <h2>
                <Trans>Blank sudoku grid</Trans>
            </h2>
            <p>
                <Trans>
                    No puzzle, just the grid: one full-page 9×9 grid for copying out a puzzle from a book or newspaper, plus a second page
                    of four smaller grids for quick practice sheets. Useful for teachers building their own worksheets or for anyone
                    transcribing a puzzle they found somewhere without a printer-friendly version.
                </Trans>
            </p>
            <PrintableDownloadCard fileName="blank-grid.pdf" title={t`Blank Sudoku Grid`}>
                <li>
                    <Trans>{PRINTABLE_BLANK_GRID_PAGE_COUNT} pages</Trans>
                </li>
            </PrintableDownloadCard>
            <h2>
                <Trans>How to print these puzzles</Trans>
            </h2>
            <p>
                <Trans>
                    Every PDF is set to US Letter and drawn with vector lines and text, so it prints crisply at any size. Open the file,
                    print at 100% scale (not “fit to page”, which can distort the grid on some printers), and print single-sided if you want
                    to keep the solutions on separate sheets from the puzzles.
                </Trans>
            </p>
            <FaqPage heading={<Trans>Printable sudoku FAQ</Trans>} entries={faqEntries} />
        </main>
    );
};
