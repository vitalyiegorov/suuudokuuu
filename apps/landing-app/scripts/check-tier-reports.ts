import { deepStrictEqual } from "node:assert/strict";

import { RATED_DIFFICULTY_LADDER } from "../src/difficulty/constant/rated-difficulty-ladder.constant.ts";
import { RATING_SAMPLE_PUZZLES } from "../src/rating/constant/rating-sample-puzzles.constant.ts";
import { TIER_TECHNIQUE_REPORTS } from "../src/rating/constant/tier-technique-reports.constant.ts";
import { buildTierTechniqueReports } from "../src/rating/util/build-tier-technique-reports.util.ts";

deepStrictEqual(
  TIER_TECHNIQUE_REPORTS,
  buildTierTechniqueReports(
    RATED_DIFFICULTY_LADDER.map(
      (difficulty) => [difficulty, RATING_SAMPLE_PUZZLES[difficulty]] as const,
    ),
  ),
);
process.stdout.write("Committed tier technique reports match a fresh computation\n");
