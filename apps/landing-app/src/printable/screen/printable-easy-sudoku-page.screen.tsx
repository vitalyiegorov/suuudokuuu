import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { DifficultyNavigation } from '../../difficulty/component/difficulty-navigation.component.tsx';
import { easySudokuPageMetadata } from '../../difficulty/metadata/easy-sudoku-page.metadata.ts';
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
import { hiddenSinglePageMetadata } from '../../technique/metadata/hidden-single-page.metadata.ts';
import { PrintableDownloadCard } from '../component/printable-download-card.component.tsx';
import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../constant/printable-booklet-page-count.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../constant/printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES } from '../constant/printable-booklet-puzzles.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from '../constant/printable-booklet-size.constant.ts';
import { PRINTABLE_LARGE_PRINT_SIZE } from '../constant/printable-large-print-size.constant.ts';
import { printableEasySudokuPageMetadata } from '../metadata/printable-easy-sudoku-page.metadata.ts';
import { printableMediumSudokuPageMetadata } from '../metadata/printable-medium-sudoku-page.metadata.ts';
import { printableNewbieSudokuPageMetadata } from '../metadata/printable-newbie-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../metadata/printable-sudoku-page.metadata.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const [PREVIEW_PUZZLE] = PRINTABLE_BOOKLET_PUZZLES[DifficultyEnum.Easy];
const easyReport = getTierTechniqueReport(DifficultyEnum.Easy);

export const PrintableEasySudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { t } = useLingui();
    const clueCount = getDifficultyClueCount(DifficultyEnum.Easy);
    const { sampleSize } = easyReport;
    const seRatingRange = formatSeRatingRange(easyReport);

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Printable sudoku</Trans>, path: buildLocalizedPagePath(printableSudokuPageMetadata) },
        { label: <Trans>Easy</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>Is the printable Easy sudoku PDF free?</Trans>,
            answer: <Trans>Yes, with no account and no watermark, and every puzzle’s solved grid is included at the back.</Trans>
        },
        {
            question: <Trans>What technique does an Easy sudoku booklet require?</Trans>,
            answer: (
                <Trans>
                    At least one <Link href={buildLocalizedPagePath(hiddenSinglePageMetadata)}>hidden single</Link> per puzzle, on top of
                    the full houses and naked singles Newbie already uses, and nothing harder.
                </Trans>
            )
        },
        {
            question: <Trans>Does Suuudokuuu offer a large-print version of this booklet?</Trans>,
            answer: (
                <Trans>
                    Yes. Easy is the source tier for the large-print PDF, sampled at {PRINTABLE_LARGE_PRINT_SIZE} puzzles with bigger cells
                    for readers who want more room to write.
                </Trans>
            )
        },
        {
            question: <Trans>How many puzzles are in the printable Easy sudoku PDF?</Trans>,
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
            <ArticleSchema metadata={printableEasySudokuPageMetadata} />
            <PageHeader metadata={printableEasySudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <p>
                <Trans>
                    Easy starts at {clueCount} clues, six below Newbie, and adds exactly one technique: every puzzle in this booklet needs
                    at least one <Link href={buildLocalizedPagePath(hiddenSinglePageMetadata)}>hidden single</Link>, and none of them needs
                    anything harder. That single extra pattern is what makes this the booklet people print for a relaxed coffee-break solve
                    rather than a teaching aid. It is also the source tier for our large-print PDF, sampled at {PRINTABLE_LARGE_PRINT_SIZE}{' '}
                    puzzles for readers who want bigger cells.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>{clueCount} clues out of 81 cells, guaranteed to need a hidden single and nothing harder.</Trans>
                    </li>
                    <li>
                        <Trans>
                            {PRINTABLE_BOOKLET_SIZE} puzzles, printed {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page, with a full solution
                            key.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            Our sample of {sampleSize} Easy boards measures SE {seRatingRange}.
                        </Trans>
                    </li>
                    <li>
                        <Trans>Also the source tier for the large-print PDF, sampled at {PRINTABLE_LARGE_PRINT_SIZE} puzzles.</Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <PuzzleBoard givens={PREVIEW_PUZZLE}>
                <Trans>Puzzle 1 from the Easy booklet, one of {PRINTABLE_BOOKLET_SIZE} in the PDF.</Trans>
            </PuzzleBoard>
            <PrintableDownloadCard fileName="easy.pdf" title={t`Easy Sudoku`}>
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
                    A cover page states the puzzle and page counts up front, then {PRINTABLE_BOOKLET_SIZE} puzzles print{' '}
                    {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page so a single sheet holds {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} complete
                    grids. The last pages hold every solved grid at the same layout, so checking an answer never means hunting through a
                    different page format. The whole file is vector graphics and a standard PDF font, so it prints cleanly at any size a
                    printer supports. Our published sample of {sampleSize} Easy boards measures SE {seRatingRange} — numbers the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>sudoku difficulty rating guide</Link> measures
                    directly rather than assumes.
                </Trans>
            </p>
            <h2>
                <Trans>Good for a relaxed solve</Trans>
            </h2>
            <p>
                <Trans>
                    Easy is the booklet people reach for when they want to finish a puzzle without stopping to think hard about it — on a
                    train, over a coffee break, or as a wind-down before bed. Every deduction still reads off the board rather than off a
                    candidate grid, so there is rarely a reason to write a candidate in the margin; the hidden single asks you to scan a
                    whole unit rather than one cell, which is a change of habit and not of difficulty. That makes it a natural size for
                    printing several at once and working through a small stack over a week, since no single puzzle demands the concentration
                    a Medium or Hard grid does.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    Ready for intersections and subsets to start mattering? Move on to the{' '}
                    <Link href={buildLocalizedPagePath(printableMediumSudokuPageMetadata)}>printable Medium sudoku booklet</Link>, or step
                    back to <Link href={buildLocalizedPagePath(printableNewbieSudokuPageMetadata)}>printable Newbie sudoku</Link> for an
                    even gentler grid. To play Easy puzzles on a screen instead, visit the{' '}
                    <Link href={buildLocalizedPagePath(easySudokuPageMetadata)}>Easy sudoku lander</Link>.
                </Trans>
            </p>
            <FaqPage heading={<Trans>Printable Easy Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation next={printableMediumSudokuPageMetadata} previous={printableNewbieSudokuPageMetadata} />
        </main>
    );
};
