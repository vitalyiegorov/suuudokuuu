import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { sudokuDifficultyRatingPageMetadata } from '../../../app/(en)/guides/sudoku-difficulty-rating/metadata.ts';
import { homePageMetadata } from '../../../app/(en)/metadata.ts';
import { printableHardSudokuPageMetadata } from '../../../app/(en)/printable/hard/metadata.ts';
import { printableMediumSudokuPageMetadata } from '../../../app/(en)/printable/medium/metadata.ts';
import { printableSudokuPageMetadata } from '../../../app/(en)/printable/metadata.ts';
import { printableNightmareSudokuPageMetadata } from '../../../app/(en)/printable/nightmare/metadata.ts';
import { hardSudokuPageMetadata } from '../../../app/(en)/sudoku/hard/metadata.ts';
import { xWingPageMetadata } from '../../../app/(en)/techniques/x-wing/metadata.ts';
import { DifficultyNavigation } from '../../../difficulty/components/difficulty-navigation/difficulty-navigation.tsx';
import { getDifficultyClueCount } from '../../../difficulty/utils/get-difficulty-clue-count.util.ts';
import { activateLocale } from '../../../i18n/utils/activate-locale.util.ts';
import { PuzzleBoard } from '../../../puzzle/components/puzzle-board/puzzle-board.tsx';
import { formatSeRatingRange } from '../../../rating/utils/format-se-rating-range.util.ts';
import { getTierTechniqueReport } from '../../../rating/utils/get-tier-technique-reports.util.ts';
import { ArticleSchema } from '../../../seo/components/article-schema/article-schema.tsx';
import { FaqPage } from '../../../seo/components/faq-page/faq-page.tsx';
import { PageHeader } from '../../../seo/components/page-header/page-header.tsx';
import { buildLocalizedPagePath } from '../../../seo/utils/build-localized-page-path.util.ts';
import { TechniqueLink } from '../../../techniques/components/technique-link/technique-link.tsx';
import { TechniqueSummary } from '../../../techniques/components/technique-summary/technique-summary.tsx';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../../constants/printable-layout.constant.ts';
import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../../constants/printable-page-count.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES, PRINTABLE_BOOKLET_SIZE } from '../../constants/printable-sample.constant.ts';
import { PrintableDownloadCard } from '../printable-download-card/printable-download-card.tsx';

import type { LocaleType } from '../../../seo/types/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const [PREVIEW_PUZZLE] = PRINTABLE_BOOKLET_PUZZLES[DifficultyEnum.Hard];
const hardReport = getTierTechniqueReport(DifficultyEnum.Hard);

export const PrintableHardSudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { t } = useLingui();
    const clueCount = getDifficultyClueCount(DifficultyEnum.Hard);
    const { sampleSize } = hardReport;
    const seRatingRange = formatSeRatingRange(hardReport);

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Printable sudoku</Trans>, path: buildLocalizedPagePath(printableSudokuPageMetadata) },
        { label: <Trans>Hard</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>Is the printable Hard sudoku PDF free?</Trans>,
            answer: <Trans>Yes, with no account and no watermark, and every puzzle’s solved grid is included at the back.</Trans>
        },
        {
            question: <Trans>What techniques does this Hard booklet require?</Trans>,
            answer: (
                <Trans>
                    At least one fish (<Link href={buildLocalizedPagePath(xWingPageMetadata)}>X-Wing</Link> and its larger and finned
                    relatives) or one bivalue wing pattern, on top of every intersection and subset the easier booklets already need.
                </Trans>
            )
        },
        {
            question: <Trans>How is a fish or wing easier to verify on paper?</Trans>,
            answer: (
                <Trans>
                    A fish spans whole rows or columns at once, which is easier to trace by marking a digit’s remaining positions down a
                    printed column than by scrolling a screen. Wings need the opposite view — a few bivalue cells seen at a glance.
                </Trans>
            )
        },
        {
            question: <Trans>How many puzzles are in the printable Hard sudoku PDF?</Trans>,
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
            <ArticleSchema metadata={printableHardSudokuPageMetadata} />
            <PageHeader metadata={printableHardSudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <p>
                <Trans>
                    Hard drops to {clueCount} clues, and this is the first printable booklet on the site where subsets alone will not carry
                    you to the end. Every puzzle in it was tested against a solver that already knows every intersection and every subset,
                    and kept only because that solver stalled. What finishes them is a fish or a wing: the{' '}
                    <Link href={buildLocalizedPagePath(xWingPageMetadata)}>X-Wing</Link> and its larger and finned relatives, or one of the
                    bivalue wing patterns.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>
                            {clueCount} clues out of 81 cells, guaranteed to need at least one fish or wing pattern beyond every subset.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            {PRINTABLE_BOOKLET_SIZE} puzzles, printed {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page, with a full solution
                            key.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            Our sample of {sampleSize} Hard boards measures SE {seRatingRange}.
                        </Trans>
                    </li>
                    <li>
                        <Trans>Nothing in the booklet needs a chain — that starts at the Nightmare tier.</Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <PuzzleBoard givens={PREVIEW_PUZZLE}>
                <Trans>Puzzle 1 from the Hard booklet, one of {PRINTABLE_BOOKLET_SIZE} in the PDF.</Trans>
            </PuzzleBoard>
            <PrintableDownloadCard fileName="hard.pdf" title={t`Hard Sudoku`}>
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
                    Our published sample of {sampleSize} Hard boards measures the tier at SE {seRatingRange}, with the{' '}
                    <TechniqueLink technique={hardReport.typicalHardestTechnique} /> as the most common hardest step — numbers the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>sudoku difficulty rating guide</Link> measures
                    directly rather than assumes. The {PRINTABLE_BOOKLET_SIZE} puzzles here print {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a
                    page with room to mark candidates, and the solved grids on the closing pages let you confirm a fish elimination actually
                    held.
                </Trans>
            </p>
            <h2>
                <Trans>Verifying fish and wings on paper</Trans>
            </h2>
            <p>
                <Trans>
                    A fish is easy to miss on a screen where only a handful of cells are visible at once, because the pattern lives in where
                    one digit can go across two, three or four whole lines at the same time. On a full printed grid you can mark that
                    digit’s remaining positions down a column and read the shape off the page. Wings need the opposite view — a few bivalue
                    cells that see each other across the grid — and circling them in pencil makes the overlap obvious. Because both families
                    are easy to apply incorrectly the first few times, checking your work against the solution pages at the back is worth
                    doing every time until the shape becomes automatic.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    Spotting fish and wings reliably? Move up to the{' '}
                    <Link href={buildLocalizedPagePath(printableNightmareSudokuPageMetadata)}>printable Nightmare sudoku booklet</Link> for
                    chains and coloring. Step back to{' '}
                    <Link href={buildLocalizedPagePath(printableMediumSudokuPageMetadata)}>printable Medium sudoku</Link> for intersections
                    and subsets only, or play Hard on a screen at the{' '}
                    <Link href={buildLocalizedPagePath(hardSudokuPageMetadata)}>Hard sudoku lander</Link>.
                </Trans>
            </p>
            <FaqPage heading={<Trans>Printable Hard Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation next={printableNightmareSudokuPageMetadata} previous={printableMediumSudokuPageMetadata} />
        </main>
    );
};
