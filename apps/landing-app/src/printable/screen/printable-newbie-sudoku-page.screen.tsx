import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { DifficultyNavigation } from '../../difficulty/component/difficulty-navigation.component.tsx';
import { newbieSudokuPageMetadata } from '../../difficulty/metadata/newbie-sudoku-page.metadata.ts';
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
import { techniquesPageMetadata } from '../../technique/metadata/techniques-page.metadata.ts';
import { PrintableDownloadCard } from '../component/printable-download-card.component.tsx';
import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../constant/printable-booklet-page-count.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../constant/printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES } from '../constant/printable-booklet-puzzles.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from '../constant/printable-booklet-size.constant.ts';
import { printableEasySudokuPageMetadata } from '../metadata/printable-easy-sudoku-page.metadata.ts';
import { printableNewbieSudokuPageMetadata } from '../metadata/printable-newbie-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../metadata/printable-sudoku-page.metadata.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const [PREVIEW_PUZZLE] = PRINTABLE_BOOKLET_PUZZLES[DifficultyEnum.Newbie];
const newbieReport = getTierTechniqueReport(DifficultyEnum.Newbie);

export const PrintableNewbieSudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { t } = useLingui();
    const clueCount = getDifficultyClueCount(DifficultyEnum.Newbie);
    const { sampleSize } = newbieReport;
    const seRatingRange = formatSeRatingRange(newbieReport);

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Printable sudoku</Trans>, path: buildLocalizedPagePath(printableSudokuPageMetadata) },
        { label: <Trans>Newbie</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>Is this printable Newbie sudoku booklet free?</Trans>,
            answer: (
                <Trans>
                    Yes. The PDF downloads free, with no account and no watermark, and includes a full solution key for every puzzle.
                </Trans>
            )
        },
        {
            question: <Trans>How many puzzles are in the printable Newbie sudoku PDF?</Trans>,
            answer: (
                <Trans>
                    {PRINTABLE_BOOKLET_SIZE} puzzles across {PRINTABLE_BOOKLET_PAGE_COUNT} pages, printed{' '}
                    {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page with the solved grids at the back.
                </Trans>
            )
        },
        {
            question: <Trans>Is Newbie the right level for a child or a first-time solver?</Trans>,
            answer: (
                <Trans>
                    Yes. Every puzzle in the booklet is solvable with a full house or a naked single alone, so no candidate marking or
                    elimination logic is ever required.
                </Trans>
            )
        },
        {
            question: <Trans>Can I print this Newbie booklet in large print?</Trans>,
            answer: (
                <Trans>
                    The standard PDF already uses a generous {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE}-puzzles-per-page layout. For bigger cells
                    specifically, see the{' '}
                    <Link href={buildLocalizedPagePath(printableEasySudokuPageMetadata)}>printable Easy sudoku booklet</Link>, which is also
                    the source tier for our large-print PDF.
                </Trans>
            )
        }
    ];

    return (
        <main>
            <ArticleSchema metadata={printableNewbieSudokuPageMetadata} />
            <PageHeader metadata={printableNewbieSudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <p>
                <Trans>
                    The printable Newbie Sudoku booklet is a free PDF of {clueCount}-clue puzzles where every blank is reachable with a full
                    house or a naked single — a property each puzzle was checked for before it went into the PDF. It is the booklet to hand
                    a first-time solver, a classroom just learning the rules, or anyone who wants a puzzle that never demands a second
                    guess.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>{clueCount} clues out of 81 cells, solvable with full houses and naked singles alone.</Trans>
                    </li>
                    <li>
                        <Trans>
                            {PRINTABLE_BOOKLET_SIZE} puzzles, printed {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page, with a full solution
                            key.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            Our sample of {sampleSize} Newbie boards measures SE {seRatingRange}.
                        </Trans>
                    </li>
                    <li>
                        <Trans>No pencil marks, no elimination logic and no guessing required for any puzzle in the booklet.</Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <PuzzleBoard givens={PREVIEW_PUZZLE}>
                <Trans>Puzzle 1 from the Newbie booklet, one of {PRINTABLE_BOOKLET_SIZE} in the PDF.</Trans>
            </PuzzleBoard>
            <PrintableDownloadCard fileName="newbie.pdf" title={t`Newbie Sudoku`}>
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
                    The PDF opens with a cover page stating the puzzle and page counts, moves into {PRINTABLE_BOOKLET_SIZE} puzzles printed{' '}
                    {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page, and closes with every solved grid on the final pages so answers never
                    sit next to an unsolved puzzle. Every grid is drawn with vector lines and the standard PDF Helvetica font, so it stays
                    sharp at any print size and never depends on a scanned image. Our published sample of {sampleSize} Newbie boards
                    measures SE {seRatingRange} — numbers the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>sudoku difficulty rating guide</Link> measures
                    directly rather than assumes.
                </Trans>
            </p>
            <h2>
                <Trans>Good for a first sudoku habit</Trans>
            </h2>
            <p>
                <Trans>
                    This is the booklet to print for a short daily habit rather than a long sitting: fold it into a notebook, work one grid
                    at a time, and there is never a candidate to write down or a pair to track across the row. It also suits a classroom
                    introducing the rules for the first time, since a full class can finish a puzzle in the same short window without anyone
                    stalling on an intersection they have not been taught yet. The {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE}-per-page layout
                    still leaves each grid large enough to write in comfortably, even for a child’s handwriting, and the answer key at the
                    back means a teacher never has to solve the sheet themselves to check it.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    Once full houses and naked singles feel automatic, step up to the{' '}
                    <Link href={buildLocalizedPagePath(printableEasySudokuPageMetadata)}>printable Easy sudoku booklet</Link>, which adds
                    exactly one technique on top: the hidden single. To play Newbie puzzles on a screen instead, visit the{' '}
                    <Link href={buildLocalizedPagePath(newbieSudokuPageMetadata)}>Newbie sudoku lander</Link>. For the full technique ladder
                    and the measured data behind these claims, see the{' '}
                    <Link href={buildLocalizedPagePath(techniquesPageMetadata)}>technique index</Link> and the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>sudoku difficulty rating guide</Link>.
                </Trans>
            </p>
            <FaqPage heading={<Trans>Printable Newbie Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation next={printableEasySudokuPageMetadata} />
        </main>
    );
};
