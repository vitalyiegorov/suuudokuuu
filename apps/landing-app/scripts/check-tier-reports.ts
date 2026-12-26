import { deepStrictEqual } from 'node:assert/strict';

import { RATED_DIFFICULTY_LADDER } from '../src/difficulty/constants/difficulty-name.constant.ts';
import { RATING_SAMPLE_PUZZLES } from '../src/rating/constants/rating-sample.constant.ts';
import { TIER_TECHNIQUE_REPORTS } from '../src/rating/constants/tier-technique-reports.constant.ts';
import { buildTierTechniqueReports } from '../src/rating/utils/build-tier-technique-reports.util.ts';

deepStrictEqual(
    TIER_TECHNIQUE_REPORTS,
    buildTierTechniqueReports(RATED_DIFFICULTY_LADDER.map(difficulty => [difficulty, RATING_SAMPLE_PUZZLES[difficulty]] as const))
);
process.stdout.write('Committed tier technique reports match a fresh computation\n');
