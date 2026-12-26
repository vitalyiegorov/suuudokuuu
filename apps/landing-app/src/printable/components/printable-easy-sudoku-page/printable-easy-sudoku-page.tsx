import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { sudokuDifficultyRatingPageMetadata } from '../../../app/(en)/guides/sudoku-difficulty-rating/metadata.ts';
import { homePageMetadata } from '../../../app/(en)/metadata.ts';
import { printableEasySudokuPageMetadata } from '../../../app/(en)/printable/easy/metadata.ts';
import { printableMediumSudokuPageMetadata } from '../../../app/(en)/printable/medium/metadata.ts';
import { printableSudokuPageMetadata } from '../../../app/(en)/printable/metadata.ts';
import { printableNewbieSudokuPageMetadata } from '../../../app/(en)/printable/newbie/metadata.ts';
import { easySudokuPageMetadata } from '../../../app/(en)/sudoku/easy/metadata.ts';
import { hiddenSinglePageMetadata } from '../../../app/(en)/techniques/hidden-single/metadata.ts';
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
import { TechniqueSummary } from '../../../techniques/components/technique-summary/technique-summary.tsx';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../../constants/printable-layout.constant.ts';
import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../../constants/printable-page-count.constant.ts';
import {
    PRINTABLE_BOOKLET_PUZZLES,
    PRINTABLE_BOOKLET_SIZE,
    PRINTABLE_LARGE_PRINT_SIZE
} from '../../constants/printable-sample.constant.ts';
import { PrintableDownloadCard } from '../printable-download-card/printable-download-card.tsx';

import type { LocaleType } from '../../../seo/types/locale.type.ts';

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
