import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { TimelineEventKindEnum } from "@suuudokuuu/encoder";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import { AppText } from "@suuudokuuu/ui";
import * as Effect from "effect/Effect";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { isNotEmptyArray, isNotEmptyString } from "@rnw-community/shared";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { getRunTechniqueEvents } from "../../challenge/util/get-run-technique-events.util.ts";
import { decodeSharedGameState } from "../../game/util/decode-shared-game-state.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";
import { CompletedGameTechniqueSummarySelectorsEnum } from "../enum/completed-game-technique-summary-selectors.enum.ts";
import { CompletedGameTechniqueSummaryStyles } from "../style/completed-game-technique-summary.style.ts";
import { getReplayTimeline } from "../util/get-replay-timeline.util.ts";
import { historyGetTechniqueUsageList } from "../util/history-get-technique-usage-list.util.ts";

import { HistoryTechniqueChip } from "./history-technique-chip.component.tsx";

import type { CompletedGameSummaryInterface } from "../interface/completed-game-summary.interface.ts";

const CompletedGameTechniqueLimit = { list: 3, result: 1 } as const;

const getCompletedGameTechniqueSummary = (encodedState: string): CompletedGameSummaryInterface => {
  const { gameState } = decodeSharedGameState(encodedState);
  const timeline = getReplayTimeline(gameState);
  const hintedTechniques = timeline.events.flatMap((event) =>
    event.kind === TimelineEventKindEnum.Cell && event.hinted === true ? [event.technique] : [],
  );
  const revealCount = hintedTechniques.filter(
    (technique) => technique === SolutionTechniqueEnum.Guess,
  ).length;
  const hintMarkerCount = gameState.timelineEvents.filter(
    (event) => event.kind === TimelineEventKindEnum.Hint,
  ).length;
  const usageCounts: Partial<Record<SolutionTechniqueEnum, number>> = {};

  for (const event of getRunTechniqueEvents(timeline.events, timeline.givens)) {
    usageCounts[event.technique] = (usageCounts[event.technique] ?? 0) + 1;
  }

  return {
    techniqueUsageList: historyGetTechniqueUsageList(usageCounts),
    hintCount: Math.max(hintMarkerCount, hintedTechniques.length) - revealCount,
    revealCount,
  };
};

interface Props {
  readonly encodedState: string;
  readonly variant?: "list" | "result";
}

const emptySummary: CompletedGameSummaryInterface = {
  techniqueUsageList: [],
  hintCount: 0,
  revealCount: 0,
};

export const CompletedGameTechniqueSummary = ({ encodedState, variant = "list" }: Props) => {
  const styles = CompletedGameTechniqueSummaryStyles.useVariants({ variant });
  const { t } = useLingui();
  const [summary, setSummary] = useState<readonly [string, CompletedGameSummaryInterface]>([
    "",
    emptySummary,
  ]);
  const isPending = summary[0] !== encodedState;
  const { techniqueUsageList, hintCount, revealCount } = isPending ? emptySummary : summary[1];

  useEffect(() => {
    const fiber = appRuntime.runFork(
      Effect.yieldNow.pipe(
        Effect.andThen(() =>
          Effect.sync(() =>
            setSummary([encodedState, getCompletedGameTechniqueSummary(encodedState)]),
          ),
        ),
        Effect.tapCause(logErrorCause),
      ),
    );

    return () => fiber.interruptUnsafe();
  }, [encodedState]);

  const isResult = variant === "result";
  const hasTechniqueRow = isNotEmptyArray(techniqueUsageList) || (isResult && isPending);
  const hintSummaryText = [
    hintCount > 0 && t({ message: plural(hintCount, { one: "# hint", other: "# hints" }) }),
    revealCount > 0 && t({ message: plural(revealCount, { one: "# reveal", other: "# reveals" }) }),
  ]
    .filter(isNotEmptyString)
    .join(" · ");

  return (
    <>
      {hasTechniqueRow ? (
        <View style={styles.row} testID={CompletedGameTechniqueSummarySelectorsEnum.Root}>
          {isResult && isNotEmptyArray(techniqueUsageList) ? (
            <AppText tone="hint" variant="captionStrong">
              <Trans>Best technique</Trans>
            </AppText>
          ) : null}
          {techniqueUsageList.slice(0, CompletedGameTechniqueLimit[variant]).map((usage) => (
            <HistoryTechniqueChip
              key={usage.technique}
              testID={`${CompletedGameTechniqueSummarySelectorsEnum.Root}.Chip.${usage.technique}`}
              usage={usage}
              variant={variant}
            />
          ))}
        </View>
      ) : null}
      {!isResult && isNotEmptyString(hintSummaryText) ? (
        <AppText
          testID={CompletedGameTechniqueSummarySelectorsEnum.HintSummary}
          tone="hint"
          variant="captionStrong"
        >
          {hintSummaryText}
        </AppText>
      ) : null}
    </>
  );
};
