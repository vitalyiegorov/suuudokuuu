import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { DifficultyNavigation } from '../../difficulty/component/difficulty-navigation.component.tsx';
import { nightmareSudokuPageMetadata } from '../../difficulty/metadata/nightmare-sudoku-page.metadata.ts';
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
import { swordfishPageMetadata } from '../../technique/metadata/swordfish-page.metadata.ts';
import { xyWingPageMetadata } from '../../technique/metadata/xy-wing-page.metadata.ts';
import { PrintableDownloadCard } from '../component/printable-download-card.component.tsx';
import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../constant/printable-booklet-page-count.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../constant/printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES } from '../constant/printable-booklet-puzzles.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from '../constant/printable-booklet-size.constant.ts';
import { printableHardSudokuPageMetadata } from '../metadata/printable-hard-sudoku-page.metadata.ts';
import { printableHellSudokuPageMetadata } from '../metadata/printable-hell-sudoku-page.metadata.ts';
import { printableNightmareSudokuPageMetadata } from '../metadata/printable-nightmare-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../metadata/printable-sudoku-page.metadata.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const [PREVIEW_PUZZLE] = PRINTABLE_BOOKLET_PUZZLES[DifficultyEnum.Nightmare];
const nightmareReport = getTierTechniqueReport(DifficultyEnum.Nightmare);

export const PrintableNightmareSudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { t } = useLingui();
    const clueCount = getDifficultyClueCount(DifficultyEnum.Nightmare);
    const { sampleSize } = nightmareReport;
    const seRatingRange = formatSeRatingRange(nightmareReport);

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Printable sudoku</Trans>, path: buildLocalizedPagePath(printableSudokuPageMetadata) },
        { label: <Trans>Nightmare</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>Is the printable Nightmare sudoku PDF free?</Trans>,
            answer: <Trans>Yes, with no account and no watermark, and every puzzle’s solved grid is included at the back.</Trans>
        },
        {
            question: <Trans>What techniques does this Nightmare booklet require?</Trans>,
            answer: (
                <Trans>
                    At least one chain or coloring technique — <Link href={buildLocalizedPagePath(swordfishPageMetadata)}>swordfish</Link>
                    -level fish and <Link href={buildLocalizedPagePath(xyWingPageMetadata)}>XY-Wing</Link>-level wings are not enough on
                    their own — on top of every fish and wing the Hard tier already needs.
                </Trans>
            )
        },
        {
            question: <Trans>Why is paper recommended for chain-based puzzles?</Trans>,
            answer: (
                <Trans>
                    A chain has no fixed shape and is built link by link, which is far easier to track by writing each strong and weak link
                    down than by scrolling a small screen.
                </Trans>
            )
        },
        {
            question: <Trans>How many puzzles are in the printable Nightmare sudoku PDF?</Trans>,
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
            <ArticleSchema metadata={printableNightmareSudokuPageMetadata} />
            <PageHeader metadata={printableNightmareSudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <p>
                <Trans>
                    Nightmare holds just {clueCount} clues, and it is the booklet where the printed page genuinely earns its keep. Every
                    puzzle in it was tested against a solver that already knows every fish and wing — including the{' '}
                    <Link href={buildLocalizedPagePath(swordfishPageMetadata)}>swordfish</Link> and the{' '}
                    <Link href={buildLocalizedPagePath(xyWingPageMetadata)}>XY-Wing</Link> — and kept only because that solver stalled. What
                    finishes them is chain reasoning, and a chain is far easier to build on paper, where you can pencil the links in and
                    follow them, than on a cramped screen. Our sample of {sampleSize} boards measures the tier at SE {seRatingRange}.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>
                            {clueCount} clues out of 81 cells, guaranteed to need at least one chain or coloring technique beyond every fish
                            and wing.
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
                            Our sample of {sampleSize} Nightmare boards measures SE {seRatingRange}.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            A chain has no fixed shape, which is why marking it in pencil helps more here than at the easier tiers.
                        </Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <PuzzleBoard givens={PREVIEW_PUZZLE}>
                <Trans>Puzzle 1 from the Nightmare booklet, one of {PRINTABLE_BOOKLET_SIZE} in the PDF.</Trans>
            </PuzzleBoard>
            <PrintableDownloadCard fileName="nightmare.pdf" title={t`Nightmare Sudoku`}>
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
                    The {PRINTABLE_BOOKLET_SIZE} puzzles print {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page, sized so a chain crossing the
                    whole grid still fits comfortably on one sheet. Full solved grids close the booklet, which matters more here than at the
                    easier tiers — a single missed elimination partway along a chain compounds quickly, and a printed answer key catches it.
                    The measured spread behind these claims lives in the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>sudoku difficulty rating guide</Link>.
                </Trans>
            </p>
            <h2>
                <Trans>Why paper helps with chains</Trans>
            </h2>
            <p>
                <Trans>
                    A chain has no fixed shape: it is built link by link, and the only way to keep track of it is to write it down. On paper
                    you can mark each strong and weak link as you go, follow the alternation to the far end, and see immediately which cells
                    both ends can see. That is genuinely awkward on a phone screen you have to scroll. It is also the booklet where a wrong
                    elimination compounds worst: mark a candidate as gone that should have stayed, and every link after it is unsound, so
                    treat the solution pages as a real checkpoint rather than a formality.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    Chains falling into place? The{' '}
                    <Link href={buildLocalizedPagePath(printableHellSudokuPageMetadata)}>printable Hell sudoku booklet</Link> is the last
                    tier, where every puzzle needs a forcing chain. Step back to{' '}
                    <Link href={buildLocalizedPagePath(printableHardSudokuPageMetadata)}>printable Hard sudoku</Link> for fish and wings
                    only, or play Nightmare on a screen at the{' '}
                    <Link href={buildLocalizedPagePath(nightmareSudokuPageMetadata)}>Nightmare sudoku lander</Link>.
                </Trans>
            </p>
            <FaqPage heading={<Trans>Printable Nightmare Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation next={printableHellSudokuPageMetadata} previous={printableHardSudokuPageMetadata} />
        </main>
    );
};
