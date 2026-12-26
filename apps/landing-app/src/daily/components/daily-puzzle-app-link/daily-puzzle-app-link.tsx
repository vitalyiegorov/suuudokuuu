import { buildSharedPuzzleUrl } from '../../../puzzle/utils/build-shared-puzzle-url.util.ts';
import { SITE_ORIGIN } from '../../../seo/constants/site.constant.ts';
import { DAILY_BUILD_DATE } from '../../constants/daily-archive.constant.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';

interface Props {
    date: string;
    difficulty: DifficultyEnum;
    puzzle: SerializedPuzzleInterface;
}

export const DailyPuzzleAppLink = ({ date, difficulty, puzzle }: Props) =>
    date === DAILY_BUILD_DATE ? (
        <a className="hero__cta" href={`${SITE_ORIGIN}/daily`}>
            Open today’s daily challenge in the app
        </a>
    ) : (
        <a className="hero__cta" href={buildSharedPuzzleUrl(puzzle, difficulty)}>
            Open this puzzle in the app
        </a>
    );
