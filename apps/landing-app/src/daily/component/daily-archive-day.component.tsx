import { getDailyDifficulty } from '@suuudokuuu/puzzle-forge';
import Link from 'next/link';

import { DIFFICULTY_NAMES } from '../../difficulty/constant/difficulty-names.constant.ts';
import { buildDailyPuzzlePageMetadata } from '../util/build-daily-puzzle-page-metadata.util.ts';
import { formatDailyDate } from '../util/format-daily-date.util.ts';

interface Props {
    date: string;
}

export const DailyArchiveDay = ({ date }: Props) => (
    <li>
        <Link href={buildDailyPuzzlePageMetadata(date).path}>{formatDailyDate(date)}</Link> — {DIFFICULTY_NAMES[getDailyDifficulty(date)]}
    </li>
);
