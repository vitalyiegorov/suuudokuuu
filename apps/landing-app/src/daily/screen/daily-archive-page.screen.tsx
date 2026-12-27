import Link from 'next/link';

import { isDefined } from '@rnw-community/shared';

import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { PageChain } from '../../seo/component/page-chain.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { DailyArchiveList } from '../component/daily-archive-list.component.tsx';
import { DAILY_ARCHIVE_DATES } from '../constant/daily-archive-dates.constant.ts';
import { DAILY_ARCHIVE_MONTHS } from '../constant/daily-archive-months.constant.ts';
import { dailySudokuPageMetadata } from '../metadata/daily-sudoku-page.metadata.ts';
import { buildDailyArchivePageMetadata } from '../util/build-daily-archive-page-metadata.util.ts';
import { formatDailyMonth } from '../util/format-daily-month.util.ts';

interface Props {
    readonly month: string;
}

export const DailyArchivePage = ({ month }: Props) => {
    const pageMetadata = buildDailyArchivePageMetadata(month);
    const monthIndex = DAILY_ARCHIVE_MONTHS.indexOf(month);
    const newerMonth = DAILY_ARCHIVE_MONTHS.slice(0, monthIndex).at(-1);
    const olderMonth = DAILY_ARCHIVE_MONTHS.at(monthIndex + 1);
    const monthDates = DAILY_ARCHIVE_DATES.filter(date => date.startsWith(month));

    const breadcrumbs = [
        { label: 'Home', path: homePageMetadata.path },
        { label: 'Daily sudoku', path: dailySudokuPageMetadata.path },
        { label: pageMetadata.title }
    ];

    return (
        <main>
            <PageHeader metadata={pageMetadata} breadcrumbs={breadcrumbs} />
            <p>
                Every Suuudokuuu daily sudoku from {formatDailyMonth(month)}, newest first. Each day links to its own page with the board,
                its SE rating, the techniques it needs and a step-by-step solution. The tier rotates through Newbie, Easy, Medium and Hard,
                so any four days in a row cover all four. Today’s puzzle is always on the{' '}
                <Link href={dailySudokuPageMetadata.path}>daily sudoku page</Link>.
            </p>
            <DailyArchiveList dates={monthDates} />
            <PageChain
                ariaLabel="Daily sudoku archive by month"
                nextLabel="Next month"
                previousLabel="Previous month"
                {...(isDefined(olderMonth) && { previous: buildDailyArchivePageMetadata(olderMonth) })}
                {...(isDefined(newerMonth) && { next: buildDailyArchivePageMetadata(newerMonth) })}
            />
        </main>
    );
};
