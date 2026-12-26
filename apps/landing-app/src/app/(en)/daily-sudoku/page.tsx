import Link from 'next/link';

import { DailyArchiveList } from '../../../daily/component/daily-archive-list.component.tsx';
import { DailyArchiveMonth } from '../../../daily/component/daily-archive-month.component.tsx';
import { DailyPuzzle } from '../../../daily/component/daily-puzzle.component.tsx';
import { DAILY_ARCHIVE_DATES } from '../../../daily/constant/daily-archive-dates.constant.ts';
import { DAILY_ARCHIVE_PAGES_METADATA } from '../../../daily/constant/daily-archive-pages-metadata.constant.ts';
import { DAILY_BUILD_DATE } from '../../../daily/constant/daily-build-date.constant.ts';
import { dailySudokuPageMetadata } from '../../../daily/metadata/daily-sudoku-page.metadata.ts';
import { sudokuDifficultiesPageMetadata } from '../../../difficulty/metadata/sudoku-difficulties-page.metadata.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { printableSudokuPageMetadata } from '../../../printable/metadata/printable-sudoku-page.metadata.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { ArticleSchema } from '../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { solverPageMetadata } from '../../../solver/metadata/solver-page.metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(dailySudokuPageMetadata);

const RECENT_DAY_COUNT = 30;

const RECENT_DATES = DAILY_ARCHIVE_DATES.slice(1, RECENT_DAY_COUNT + 1);

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Daily sudoku' }];

const FAQ_ENTRIES = [
    {
        question: 'When does the daily sudoku change?',
        answer: 'At midnight UTC. The day boundary is the same everywhere, so two players in different time zones always get the same puzzle at the same moment.'
    },
    {
        question: 'Is this the same puzzle as the daily challenge in the app?',
        answer: 'Yes. The page and the app derive the board from the same date with the same code, so the grid is identical. Use the open-in-app button to play it with streaks and results.'
    },
    {
        question: 'Can I play yesterday’s daily sudoku?',
        answer: 'Yes. Every past day has its own page in the archive, with the board, its rating and its solution, and a button that opens that exact puzzle in the app.'
    },
    { question: 'Is the daily sudoku free?', answer: 'Yes. It is free, ad-free and needs no account, here and in the app.' }
];

const DailySudokuPage = () => (
    <main>
        <ArticleSchema metadata={dailySudokuPageMetadata} />
        <PageHeader metadata={dailySudokuPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            The daily sudoku is one free puzzle a day, the same for every player on earth, that changes at midnight UTC. It is exactly the
            grid the Suuudokuuu app opens as its daily challenge, so you can play it here in the browser or carry it into the app, and then
            check every move against a full step-by-step solution.
        </p>
        <DailyPuzzle date={DAILY_BUILD_DATE} />
        <h2>Recent daily puzzles</h2>
        <p>Missed a day? Every past puzzle keeps its own page, with the same board, rating and solution it had on the day.</p>
        <DailyArchiveList dates={RECENT_DATES} />
        <h2>Daily sudoku archive by month</h2>
        <ul className="link-list">
            {DAILY_ARCHIVE_PAGES_METADATA.map(monthMetadata => (
                <DailyArchiveMonth key={monthMetadata.path} metadata={monthMetadata} />
            ))}
        </ul>
        <h2>How the daily puzzle is chosen</h2>
        <p>
            Nothing is stored and no server picks the puzzle. The UTC date is hashed into a seed, and the same source-available puzzle forge
            the app uses turns that seed into a board, checking it against its difficulty tier before accepting it. Any device that knows
            the date can therefore rebuild the same grid on its own, which is why this page, the archive and the app always agree.
        </p>
        <p>
            The tier rotates by day: Newbie, Easy, Medium, Hard, then back to Newbie, so a week of dailies covers the whole range from a
            first puzzle to one that needs a fish or a wing. Each board is rated on the SE scale explained in the{' '}
            <Link href={sudokuDifficultyRatingPageMetadata.path}>sudoku difficulty rating guide</Link>, and the{' '}
            <Link href={sudokuDifficultiesPageMetadata.path}>difficulty levels page</Link> describes what each tier asks of you.
        </p>
        <p>
            Want more than one a day? <Link href={printableSudokuPageMetadata.path}>Printable sudoku booklets</Link> cover every tier, and
            the <Link href={solverPageMetadata.path}>step-by-step solver</Link> explains any grid you bring from a newspaper or a book.
        </p>
        <FaqPage heading="Daily sudoku FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default DailySudokuPage;
