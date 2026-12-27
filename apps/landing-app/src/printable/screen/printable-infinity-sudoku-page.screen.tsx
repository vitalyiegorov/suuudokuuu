import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { SE_RATING_CEILING } from '@suuudokuuu/rating';
import Link from 'next/link';

import { DifficultyNavigation } from '../../difficulty/component/difficulty-navigation.component.tsx';
import { INFINITY_HIGHEST_RATING } from '../../difficulty/constant/infinity-highest-rating.constant.ts';
import { INFINITY_LOWEST_RATING } from '../../difficulty/constant/infinity-lowest-rating.constant.ts';
import { INFINITY_MAXIMUM_GIVEN_COUNT } from '../../difficulty/constant/infinity-maximum-given-count.constant.ts';
import { INFINITY_MINIMUM_GIVEN_COUNT } from '../../difficulty/constant/infinity-minimum-given-count.constant.ts';
import { infinitySudokuPageMetadata } from '../../difficulty/metadata/infinity-sudoku-page.metadata.ts';
import { hardestSudokuPuzzlesPageMetadata } from '../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts';
import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { activateLocale } from '../../i18n/util/activate-locale.util.ts';
import { PuzzleBoard } from '../../puzzle/component/puzzle-board.component.tsx';
import { ArticleSchema } from '../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { TechniqueSummary } from '../../technique/component/technique-summary.component.tsx';
import { PrintableDownloadCard } from '../component/printable-download-card.component.tsx';
import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../constant/printable-booklet-page-count.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../constant/printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES } from '../constant/printable-booklet-puzzles.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from '../constant/printable-booklet-size.constant.ts';
import { printableHellSudokuPageMetadata } from '../metadata/printable-hell-sudoku-page.metadata.ts';
import { printableInfinitySudokuPageMetadata } from '../metadata/printable-infinity-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../metadata/printable-sudoku-page.metadata.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const [PREVIEW_PUZZLE] = PRINTABLE_BOOKLET_PUZZLES[DifficultyEnum.Infinity];
const lowestRatingLabel = INFINITY_LOWEST_RATING.toFixed(1);
const highestRatingLabel = INFINITY_HIGHEST_RATING.toFixed(1);

export const PrintableInfinitySudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { t } = useLingui();

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Printable sudoku</Trans>, path: buildLocalizedPagePath(printableSudokuPageMetadata) },
        { label: <Trans>Infinity</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>Is the printable Infinity sudoku PDF free?</Trans>,
            answer: <Trans>Yes, with no account and no watermark, and every puzzle’s solved grid is included at the back.</Trans>
        },
        {
            question: <Trans>Is AI Escargot in the printable booklet?</Trans>,
            answer: (
                <Trans>
                    Yes, along with Everest, Platinum Blonde and Golden Nugget. The booklet prints the puzzles as they were originally
                    published.
                </Trans>
            )
        },
        {
            question: <Trans>Who rated these puzzles?</Trans>,
            answer: (
                <Trans>
                    The SE ratings are the values independent raters and the sudoku-solving community publish. Suuudokuuu’s own rater
                    reports {SE_RATING_CEILING} with a ceiling flag for anything harder than that, so it does not produce its own figure for
                    these puzzles.
                </Trans>
            )
        },
        {
            question: <Trans>How many puzzles are in the printable Infinity sudoku PDF?</Trans>,
            answer: (
                <Trans>
                    {PRINTABLE_BOOKLET_SIZE} puzzles across {PRINTABLE_BOOKLET_PAGE_COUNT} pages, {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a
                    page, with the solved grids at the back.
                </Trans>
            )
        }
    ];

    return (
        <main>
            <ArticleSchema metadata={printableInfinitySudokuPageMetadata} />
            <PageHeader metadata={printableInfinitySudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <p>
                <Trans>
                    This booklet prints {PRINTABLE_BOOKLET_SIZE} of the hardest sudoku puzzles ever published, taken from Suuudokuuu’s
                    Infinity tier: Arto Inkala’s Everest, AI Escargot, Platinum Blonde, Golden Nugget and other record grids, each with a
                    published SE (Sudoku Explainer) rating between {lowestRatingLabel} and {highestRatingLabel}. Every one has exactly one
                    solution, and the solved grids are at the back.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>
                            {PRINTABLE_BOOKLET_SIZE} record puzzles, printed {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page, with a full
                            solution key.
                        </Trans>
                    </li>
                    <li>
                        <Trans>Includes Everest (SE 11.9), Platinum Blonde (SE 10.9) and AI Escargot (SE 10.6).</Trans>
                    </li>
                    <li>
                        <Trans>
                            Infinity puzzles carry {INFINITY_MINIMUM_GIVEN_COUNT} to {INFINITY_MAXIMUM_GIVEN_COUNT} clues and are checked
                            for a single solution by two independent solving algorithms.
                        </Trans>
                    </li>
                    <li>
                        <Trans>The ratings are the values independent raters publish, not our own measurements.</Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <PuzzleBoard givens={PREVIEW_PUZZLE}>
                <Trans>Puzzle 1 from the Infinity booklet, one of {PRINTABLE_BOOKLET_SIZE} in the PDF.</Trans>
            </PuzzleBoard>
            <PrintableDownloadCard fileName="infinity.pdf" title={t`Infinity Sudoku`}>
                <li>
                    <Trans>{PRINTABLE_BOOKLET_SIZE} puzzles</Trans>
                </li>
                <li>
                    <Trans>{PRINTABLE_BOOKLET_PAGE_COUNT} pages</Trans>
                </li>
                <li>
                    <Trans>Solutions included on the last pages</Trans>
                </li>
            </PrintableDownloadCard>
            <h2>
                <Trans>What is inside the booklet</Trans>
            </h2>
            <p>
                <Trans>
                    The puzzles are printed exactly as they were published, with no reshuffling, so you can compare your grid with the
                    originals discussed on the{' '}
                    <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>hardest sudoku puzzles</Link> page. They print{' '}
                    {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page with room for a full set of pencil marks, which you will need: at this
                    level most solvers keep every candidate written in and test chains on a separate sheet. The final pages hold the
                    completed grids, so you can check a long line of reasoning without having to finish it first.
                </Trans>
            </p>
            <h2>
                <Trans>How hard these puzzles are</Trans>
            </h2>
            <p>
                <Trans>
                    Very. Every puzzle in the Infinity set has a published SE rating of at least {lowestRatingLabel}, well past anything the
                    generated tiers or the Hell corpus produce. Our own rater stops pricing the SE ladder at {SE_RATING_CEILING}, so the
                    figures quoted here come from independent raters, and our technique engine cannot finish any of these grids on its own.
                    Expect to need long forcing chains and forcing nets, and expect a single puzzle to take far longer than anything else on
                    this site.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    Want to warm up first? The{' '}
                    <Link href={buildLocalizedPagePath(printableHellSudokuPageMetadata)}>printable Hell sudoku booklet</Link> holds
                    forcing-chain puzzles that are hard but still within reach of our technique ladder. Prefer a screen? Play the same
                    record puzzles on the <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity sudoku lander</Link>,
                    where each game reshuffles the grid, or browse every booklet on the{' '}
                    <Link href={buildLocalizedPagePath(printableSudokuPageMetadata)}>printable sudoku hub</Link>.
                </Trans>
            </p>
            <FaqPage heading={<Trans>Printable Infinity Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation previous={printableHellSudokuPageMetadata} />
        </main>
    );
};
