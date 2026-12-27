import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { DifficultyNavigation } from '../../difficulty/component/difficulty-navigation.component.tsx';
import { mediumSudokuPageMetadata } from '../../difficulty/metadata/medium-sudoku-page.metadata.ts';
import { getDifficultyClueCount } from '../../difficulty/util/get-difficulty-clue-count.util.ts';
import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { activateLocale } from '../../i18n/util/activate-locale.util.ts';
import { PuzzleBoard } from '../../puzzle/component/puzzle-board.component.tsx';
import { sudokuDifficultyRatingPageMetadata } from '../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { formatSeRatingRange } from '../../rating/util/format-se-rating-range.util.ts';
import { getTierTechniqueReport } from '../../rating/util/get-tier-technique-report.util.ts';
import { ArticleSchema } from '../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { TechniqueSummary } from '../../technique/component/technique-summary.component.tsx';
import { boxLineReductionPageMetadata } from '../../technique/metadata/box-line-reduction-page.metadata.ts';
import { pointingPairPageMetadata } from '../../technique/metadata/pointing-pair-page.metadata.ts';
import { PrintableDownloadCard } from '../component/printable-download-card.component.tsx';
import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../constant/printable-booklet-page-count.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../constant/printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES } from '../constant/printable-booklet-puzzles.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from '../constant/printable-booklet-size.constant.ts';
import { printableEasySudokuPageMetadata } from '../metadata/printable-easy-sudoku-page.metadata.ts';
import { printableHardSudokuPageMetadata } from '../metadata/printable-hard-sudoku-page.metadata.ts';
import { printableMediumSudokuPageMetadata } from '../metadata/printable-medium-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../metadata/printable-sudoku-page.metadata.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const [PREVIEW_PUZZLE] = PRINTABLE_BOOKLET_PUZZLES[DifficultyEnum.Medium];
const mediumReport = getTierTechniqueReport(DifficultyEnum.Medium);

export const PrintableMediumSudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { t } = useLingui();
    const clueCount = getDifficultyClueCount(DifficultyEnum.Medium);
    const { sampleSize } = mediumReport;
    const seRatingRange = formatSeRatingRange(mediumReport);

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Printable sudoku</Trans>, path: buildLocalizedPagePath(printableSudokuPageMetadata) },
        { label: <Trans>Medium</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>Is the printable Medium sudoku PDF free?</Trans>,
            answer: <Trans>Yes, with no account and no watermark, and every puzzle’s solved grid is included at the back.</Trans>
        },
        {
            question: <Trans>What techniques does this Medium booklet require?</Trans>,
            answer: (
                <Trans>
                    At least one <Link href={buildLocalizedPagePath(pointingPairPageMetadata)}>pointing pair</Link>,{' '}
                    <Link href={buildLocalizedPagePath(boxLineReductionPageMetadata)}>box-line reduction</Link>, or a naked or hidden pair,
                    on top of the singles the easier booklets already use. Nothing needs a fish, a wing or a chain.
                </Trans>
            )
        },
        {
            question: <Trans>Why does this booklet leave more room around each digit?</Trans>,
            answer: (
                <Trans>
                    Intersections and pairs are found by marking every remaining candidate in a unit, so the layout leaves space in each
                    cell specifically for those pencil marks.
                </Trans>
            )
        },
        {
            question: <Trans>How many puzzles are in the printable Medium sudoku PDF?</Trans>,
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
            <ArticleSchema metadata={printableMediumSudokuPageMetadata} />
            <PageHeader metadata={printableMediumSudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <p>
                <Trans>
                    At {clueCount} clues out of 81 cells, this booklet is the first one worth solving with a pencil. Singles carry a Medium
                    grid part of the way, but every puzzle in it provably stalls on them — that is the test each board had to fail to be
                    printed here — until you spot a <Link href={buildLocalizedPagePath(pointingPairPageMetadata)}>pointing pair</Link> or a{' '}
                    <Link href={buildLocalizedPagePath(boxLineReductionPageMetadata)}>box-line reduction</Link>, an intersection between a
                    box and a line that only eliminates candidates, never places a digit outright. Nothing in the booklet needs a fish, a
                    wing or a chain.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>
                            {clueCount} clues out of 81 cells, guaranteed to stall on singles and yield to an intersection or a subset.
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
                            Our sample of {sampleSize} Medium boards measures SE {seRatingRange}.
                        </Trans>
                    </li>
                    <li>
                        <Trans>Nothing in the booklet needs a fish, a wing or a chain.</Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <PuzzleBoard givens={PREVIEW_PUZZLE}>
                <Trans>Puzzle 1 from the Medium booklet, one of {PRINTABLE_BOOKLET_SIZE} in the PDF.</Trans>
            </PuzzleBoard>
            <PrintableDownloadCard fileName="medium.pdf" title={t`Medium Sudoku`}>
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
                    Print space here matters more than at the easier tiers, because intersections and pairs work by marking candidates in
                    the margins. The {PRINTABLE_BOOKLET_SIZE} puzzles print {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page at full cell
                    size, leaving enough room around each digit to pencil in the small numbers an intersection or a pair reasons over.
                    Solved grids close out the file so you can check your candidate marks against a confirmed answer. Our published sample
                    of {sampleSize} Medium boards measures SE {seRatingRange} — numbers the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>sudoku difficulty rating guide</Link> measures
                    directly rather than assumes.
                </Trans>
            </p>
            <h2>
                <Trans>Tips for pencil-mark solving</Trans>
            </h2>
            <p>
                <Trans>
                    An intersection or a pair only becomes visible once you can see every remaining candidate in a row, column or box at a
                    glance, which is why paper genuinely helps here more than a screen does: write small digits in the corner of each blank
                    cell, then scan a line for a digit trapped inside one box, or two cells sharing exactly two candidates between them.
                    Neither pattern places a digit by itself — each one only removes candidates — so expect to mark a few eliminations
                    before a fresh naked single actually appears. Working in pencil rather than pen means a wrong mark costs nothing to
                    erase.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    When intersections start feeling automatic, move up to the{' '}
                    <Link href={buildLocalizedPagePath(printableHardSudokuPageMetadata)}>printable Hard sudoku booklet</Link> for fish and
                    wing patterns. Drop back to{' '}
                    <Link href={buildLocalizedPagePath(printableEasySudokuPageMetadata)}>printable Easy sudoku</Link> for a singles-only
                    warm-up, or play Medium on a screen at the{' '}
                    <Link href={buildLocalizedPagePath(mediumSudokuPageMetadata)}>Medium sudoku lander</Link>.
                </Trans>
            </p>
            <FaqPage heading={<Trans>Printable Medium Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation next={printableHardSudokuPageMetadata} previous={printableEasySudokuPageMetadata} />
        </main>
    );
};
