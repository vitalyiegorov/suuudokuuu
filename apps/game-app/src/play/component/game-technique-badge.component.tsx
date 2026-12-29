import { TimelineEventKindEnum } from "@suuudokuuu/encoder";
import { View } from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";

import { isDefined, isEmptyArray, isNotEmptyArray } from "@rnw-community/shared";

import { ChallengeRaceBadge } from "../../challenge/component/challenge-race-badge.component.tsx";
import { getTapeTechniqueEvents } from "../../challenge/util/get-tape-technique-events.util.ts";
import { useCurrentRun } from "../../game/hook/use-current-run.hook.ts";
import { useElapsedTime } from "../../game/hook/use-elapsed-time.hook.ts";
import { useGameSnapshot } from "../../game/hook/use-game-snapshot.hook.ts";
import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { GameTechniqueBadgeStyles as styles } from "../style/game-technique-badge.style.ts";

import { GameMarkTip } from "./game-mark-tip.component.tsx";

const BadgeLookaheadSeconds = 1;
const BadgeVisibleSeconds = 4;
const BadgeExitDurationMs = 220;
const badgeExiting = FadeOut.duration(BadgeExitDurationMs);

export const GameTechniqueBadge = () => {
  const elapsedTime = useElapsedTime();
  const { timelineEvents } = useCurrentRun();
  const { cellMarks, isMarkMode, stepScript } = useGameSnapshot();
  const isMotionReduced = useReduceMotion();

  const techniqueEvents = getTapeTechniqueEvents(timelineEvents);
  const latestEvent = techniqueEvents.at(-1);
  const eventKinds = timelineEvents.map(({ kind }) => kind);
  const lastInterruptionIndex = Math.max(
    eventKinds.lastIndexOf(TimelineEventKindEnum.Mistake),
    eventKinds.lastIndexOf(TimelineEventKindEnum.Hint),
  );
  const isBadgeVisible =
    !isDefined(stepScript) &&
    isNotEmptyArray(getTapeTechniqueEvents(timelineEvents.slice(lastInterruptionIndex + 1))) &&
    isDefined(latestEvent) &&
    elapsedTime - latestEvent.cumulativeTime <= BadgeVisibleSeconds;
  const badgeElapsedTime = elapsedTime + BadgeLookaheadSeconds;
  const isFirstMarkPending =
    isMarkMode && !isDefined(stepScript) && isEmptyArray(Object.keys(cellMarks));

  return (
    <View style={styles.container}>
      {isFirstMarkPending ? <GameMarkTip /> : null}
      {isBadgeVisible && !isFirstMarkPending ? (
        <Animated.View {...(!isMotionReduced && { exiting: badgeExiting })}>
          <ChallengeRaceBadge elapsedTime={badgeElapsedTime} events={techniqueEvents} />
        </Animated.View>
      ) : null}
    </View>
  );
};
