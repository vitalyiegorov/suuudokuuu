import Link from 'next/link';

import { isDefined } from '@rnw-community/shared';

import { DailyPuzzle } from '../../../../daily/components/daily-puzzle/daily-puzzle.tsx';
import { DAILY_ARCHIVE_DATES, DAILY_MONTH_KEY_LENGTH } from '../../../../daily/constants/daily-archive.constant.ts';
import { ArticleSchema } from '../../../../seo/components/article-schema/article-schema.tsx';
import { PageChain } from '../../../../seo/components/page-chain/page-chain.tsx';
import { PageHeader } from '../../../../seo/components/page-header/page-header.tsx';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';
import { homePageMetadata } from '../../metadata.ts';
import { buildDailyArchivePageMetadata } from '../archive/[month]/metadata.ts';
import { dailySudokuPageMetadata } from '../metadata.ts';

import { buildDailyPuzzlePageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ date: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => DAILY_ARCHIVE_DATES.map(date => ({ date }));

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(buildDailyPuzzlePageMetadata((await params).date));

const DailyPuzzlePage = async ({ params }: Props) => {
    const { date } = await params;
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

export default DailyPuzzlePage;
