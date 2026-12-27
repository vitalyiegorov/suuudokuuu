import { SITE_PLAY_URL } from "../../@generic/constant/site-play-url.constant.ts";

import type { DifficultyEnum } from "@suuudokuuu/generator";

export const buildDifficultyPlayUrl = (difficulty: DifficultyEnum): string =>
  `${SITE_PLAY_URL}?difficulty=${difficulty}`;
