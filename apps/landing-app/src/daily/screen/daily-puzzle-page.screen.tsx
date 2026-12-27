import Link from 'next/link';

import { isDefined } from '@rnw-community/shared';

import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { ArticleSchema } from '../../seo/component/article-schema.component.tsx';
import { PageChain } from '../../seo/component/page-chain.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { DailyPuzzle } from '../component/daily-puzzle.component.tsx';
import { DAILY_ARCHIVE_DATES } from '../constant/daily-archive-dates.constant.ts';
import { DAILY_MONTH_KEY_LENGTH } from '../constant/daily-month-key-length.constant.ts';
import { dailySudokuPageMetadata } from '../metadata/daily-sudoku-page.metadata.ts';
import { buildDailyArchivePageMetadata } from '../util/build-daily-archive-page-metadata.util.ts';
import { buildDailyPuzzlePageMetadata } from '../util/build-daily-puzzle-page-metadata.util.ts';

interface Props {
    readonly date: string;
}

export const DailyPuzzlePage = ({ date }: Props) => {
    const pageMetadata = buildDailyPuzzlePageMetadata(date);
    const monthMetadata = buildDailyArchivePageMetadata(date.slice(0, DAILY_MONTH_KEY_LENGTH));
    const dateIndex = DAILY_ARCHIVE_DATES.indexOf(date);
    const newerDate = DAILY_ARCHIVE_DATES.slice(0, dateIndex).at(-1);
    const olderDate = DAILY_ARCHIVE_DATES.at(dateIndex + 1);

    const breadcrumbs = [
        { label: 'Home', path: homePageMetadata.path },
        { label: 'Daily sudoku', path: dailySudokuPageMetadata.path },
        { label: monthMetadata.title, path: monthMetadata.path },
        { label: pageMetadata.title }
    ];

    return (
        <main>
            <ArticleSchema metadata={pageMetadata} />
            <PageHeader metadata={pageMetadata} breadcrumbs={breadcrumbs} />
            <DailyPuzzle date={date} />
            <h2>More daily puzzles</h2>
            <p>
                Every day since the archive began has its own page. Browse the <Link href={monthMetadata.path}>{monthMetadata.title}</Link>,
                or go back to <Link href={dailySudokuPageMetadata.path}>today’s daily sudoku</Link>.
            </p>
            <PageChain
                ariaLabel="Daily sudoku by date"
                nextLabel="Next day"
                previousLabel="Previous day"
                {...(isDefined(olderDate) && { previous: buildDailyPuzzlePageMetadata(olderDate) })}
                {...(isDefined(newerDate) && { next: buildDailyPuzzlePageMetadata(newerDate) })}
            />
        </main>
    );
};
