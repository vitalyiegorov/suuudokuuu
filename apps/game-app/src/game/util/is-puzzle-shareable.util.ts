import { isNotEmptyString } from "@rnw-community/shared";

import type { CurrentRunType } from "@suuudokuuu/progress";

export const isPuzzleShareable = ({
  challengeState,
  isChallengeRun,
}: Pick<CurrentRunType, "challengeState" | "isChallengeRun">): boolean =>
  !isChallengeRun && !isNotEmptyString(challengeState);
