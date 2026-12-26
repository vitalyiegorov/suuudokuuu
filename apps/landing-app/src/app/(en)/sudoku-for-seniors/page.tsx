import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { SITE_NAME } from '../../../@generic/constant/site-name.constant.ts';
import { SITE_PLAY_URL } from '../../../@generic/constant/site-play-url.constant.ts';
import { easySudokuPageMetadata } from '../../../difficulty/metadata/easy-sudoku-page.metadata.ts';
import { newbieSudokuPageMetadata } from '../../../difficulty/metadata/newbie-sudoku-page.metadata.ts';
import { getDifficultyClueCount } from '../../../difficulty/util/get-difficulty-clue-count.util.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { howToPlayPageMetadata } from '../../../lesson/metadata/how-to-play-page.metadata.ts';
import { PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE } from '../../../printable/constant/printable-large-print-puzzles-per-page.constant.ts';
import { largePrintSudokuPageMetadata } from '../../../printable/metadata/large-print-sudoku-page.metadata.ts';
import { printableEasySudokuPageMetadata } from '../../../printable/metadata/printable-easy-sudoku-page.metadata.ts';
import { printableNewbieSudokuPageMetadata } from '../../../printable/metadata/printable-newbie-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../../../printable/metadata/printable-sudoku-page.metadata.ts';
import { accessibleSudokuPageMetadata } from '../../../product/metadata/accessible-sudoku-page.metadata.ts';
import { sudokuForSeniorsPageMetadata } from '../../../product/metadata/sudoku-for-seniors-page.metadata.ts';
import { whySuuudokuuuPageMetadata } from '../../../product/metadata/why-suuudokuuu-page.metadata.ts';
import { ArticleSchema } from '../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { TechniqueSummary } from '../../../technique/component/technique-summary.component.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuForSeniorsPageMetadata);

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Sudoku for seniors' }];

const FAQ_ENTRIES = [
    {
        question: 'Is there a large print version?',
        answer: (
            <>
                Yes. The <Link href={largePrintSudokuPageMetadata.path}>large-print sudoku page</Link> has a free PDF with bigger grids and
                digits, and the Number size setting gives the on-screen board its own Large digit size.
            </>
        )
    },
    {
        question: 'Do I need an account?',
        answer: (
            <>
                No. {SITE_NAME} has no account system at all — progress and settings are stored on your own device, and every difficulty and
                every comfort setting is available without signing in.
            </>
        )
    },
    {
        question: 'Can I turn off the timer?',
        answer: 'Yes. The timer has its own on/off setting, and Calm play hides the score, so a puzzle is never framed as something to beat the clock on.'
    },
    {
        question: 'Does it cost anything?',
        answer: 'No. Every difficulty from Newbie to Infinity, every hint and every comfort setting is free, with no in-app purchase and no ads.'
    }
];

const SudokuForSeniorsPage = () => (
    <main>
        <ArticleSchema metadata={sudokuForSeniorsPageMetadata} />
        <PageHeader metadata={sudokuForSeniorsPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            Sudoku for seniors on {SITE_NAME} is the same puzzle everyone else plays, with the visual and motor friction removed: bigger
            digits, calmer colors, a timer you can switch off, and settings for cell spacing and motion that you can combine. Nothing here
            is a separate, simplified game — every puzzle, hint and technique guide on the site is the one everyone uses. What changes is
            how comfortable it is to read the board and tap the right cell.
        </p>
        <TechniqueSummary>
            <ul>
                <li>
                    Settings let you combine a Large digit size, Spacious cell spacing, a High contrast or Colorblind safe theme, a timer
                    you can turn off, reduced motion and score-free Calm play. See{' '}
                    <Link href={accessibleSudokuPageMetadata.path}>accessible sudoku</Link>.
                </li>
                <li>
                    Newbie ({getDifficultyClueCount(DifficultyEnum.Newbie)} clues) and Easy ({getDifficultyClueCount(DifficultyEnum.Easy)}{' '}
                    clues) are the two gentlest tiers, solvable with the simplest deductions in the game.
                </li>
                <li>
                    A free <Link href={largePrintSudokuPageMetadata.path}>large-print PDF booklet</Link> prints{' '}
                    {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} puzzles per page instead of four, with solutions included.
                </li>
                <li>The site’s own text-size control in the header enlarges every page, boards included, and remembers your choice.</li>
                <li>No ads, no account and no paywall on any of it.</li>
            </ul>
        </TechniqueSummary>
        <h2>Sudoku as part of a daily routine</h2>
        <p>
            People come back to sudoku for the same reasons they come back to a crossword or a daily walk: it is a fixed, satisfying block
            of focus that fits into a morning coffee or a wind-down before bed. We are not going to tell you it sharpens your mind or
            protects against decline — that is a claim we cannot back with real evidence, so we will not make it. What we can offer is a
            puzzle that asks for your attention in short, clear steps, with no clock forcing you to rush and no permanent record of a bad
            day, so a slow evening is exactly as good as a fast one.
        </p>
        <h2>Starting with no jargon</h2>
        <p>
            If the rules are rusty or new, start with the plain-language <Link href={howToPlayPageMetadata.path}>how to play guide</Link>,
            then pick a gentle tier. <Link href={newbieSudokuPageMetadata.path}>Newbie</Link> starts with{' '}
            {getDifficultyClueCount(DifficultyEnum.Newbie)} of the 81 cells already filled and never asks for anything beyond the two
            simplest deductions in the game. <Link href={easySudokuPageMetadata.path}>Easy</Link> carries{' '}
            {getDifficultyClueCount(DifficultyEnum.Easy)} clues and adds exactly one more idea on top. Neither tier ever requires writing
            candidates in the margin, and both are exactly as free as every other level.
        </p>
        <h2>The settings that help</h2>
        <p>
            The app’s Settings hold the options people with less-sharp eyesight or a less steady hand tend to want: Number size up to Large,
            Cell spacing set to Spacious for wider gaps and easier tapping, a High contrast theme, the Timer switched off, Calm play that
            hides the score so nothing feels timed or graded, and Animations set to off for a calmer board. Each one is independent, so you
            can pick only the ones you want. The <Link href={accessibleSudokuPageMetadata.path}>accessible sudoku</Link> page lists them
            all.
        </p>
        <h2>Large print on paper</h2>
        <p>
            Prefer paper? The <Link href={largePrintSudokuPageMetadata.path}>large-print sudoku page</Link> has a free PDF booklet with
            noticeably bigger grids and digits than the standard printable set, plus the{' '}
            <Link href={printableNewbieSudokuPageMetadata.path}>Newbie</Link> and{' '}
            <Link href={printableEasySudokuPageMetadata.path}>Easy</Link> booklets and every other tier’s own booklet on the{' '}
            <Link href={printableSudokuPageMetadata.path}>printable sudoku hub</Link> for working up through the levels. Every PDF ships
            with solutions and needs nothing but a printer.
        </p>
        <h2>Reading comfortably on this site</h2>
        <p>
            You do not need the app to get a bigger view. The text-size control in the header of this very page — the small A / A+ / A++
            buttons — scales every page on {SITE_NAME}, boards included, and remembers your pick on your next visit. No account, no settings
            menu to hunt through.
        </p>
        <h2>Free, no ads, no account</h2>
        <p>
            Every tier, every hint and every comfort setting described here is free with no sign-up, no subscription and no advertising —
            see exactly what that means and how to verify it on the <Link href={whySuuudokuuuPageMetadata.path}>why {SITE_NAME}</Link> page.
        </p>
        <a className="hero__cta" href={SITE_PLAY_URL}>
            Play {SITE_NAME} now
        </a>
        <FaqPage heading="Sudoku for Seniors FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default SudokuForSeniorsPage;
