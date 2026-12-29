import { useLingui } from "@lingui/react/macro";
import {
  SharedPayloadKindEnum,
  TimelineEventKindEnum,
  removeCellEventsFromField,
} from "@suuudokuuu/encoder";
import { use } from "react";
import { View } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { AppLinkButton } from "../../chrome/component/app-link-button.component.tsx";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { DismissToHome } from "../../chrome/component/dismiss-to-home.component.ts";
import { Header } from "../../chrome/component/header.component.tsx";
import { GameContext } from "../../game/context/game.context.ts";
import { useConfirmRunReplacement } from "../../game/hook/use-confirm-run-replacement.hook.ts";
import { useCurrentRunValue } from "../../game/hook/use-current-run-value.hook.ts";
import { useResumeGame } from "../../game/hook/use-resume-game.hook.ts";
import { decodeSharedGameState } from "../../game/util/decode-shared-game-state.util.ts";
import { SharedScreenSelectorsEnum } from "../enum/shared-screen-selectors.enum.ts";
import { SharedScreenStyles as styles } from "../style/shared-screen.style.ts";

import { ChallengeAcceptScreen } from "./challenge-accept.screen.tsx";

import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly stateString: string;
}

const getStartingGrid = ({ sudokuString, timelineEvents }: CurrentRunType): string =>
  removeCellEventsFromField(sudokuString, [...timelineEvents]);

const getPlacedCells = ({ timelineEvents }: CurrentRunType): string =>
  timelineEvents
    .map((event) =>
      event.kind === TimelineEventKindEnum.Cell ? `${event.cellIndex}:${event.value} ` : "",
    )
    .join("");

const isSameRun = (sharedRun: CurrentRunType, currentRun: CurrentRunType): boolean =>
  isNotEmptyString(sharedRun.challengeState)
    ? sharedRun.challengeState === currentRun.challengeState
    : getStartingGrid(sharedRun) === getStartingGrid(currentRun) &&
      getPlacedCells(currentRun).startsWith(getPlacedCells(sharedRun));

export const SharedScreen = ({ stateString }: Props) => {
  const { i18n, t } = useLingui();
  const { createFromState, isCreatingGame } = use(GameContext);
  const confirmRunReplacement = useConfirmRunReplacement();
  const handleResumeGame = useResumeGame();

  const { gameState, kind } = decodeSharedGameState(stateString);
  const isAlreadyRunning = useCurrentRunValue((currentRun) => isSameRun(gameState, currentRun));
  const resumeTimeText = useTimerText(gameState.elapsedTime);

  if (!isNotEmptyString(gameState.sudokuString)) {
    return <DismissToHome />;
  }

  const { challengeState, challengeTime } = gameState;

  const handleOpenPuzzle = () => {
    if (isAlreadyRunning) {
      handleResumeGame();

      return;
    }

    confirmRunReplacement(() => createFromState(gameState));
  };

  if (kind === SharedPayloadKindEnum.Challenge && isNotEmptyString(challengeState)) {
    return (
      <ChallengeAcceptScreen
        challengeState={challengeState}
        isLoading={isCreatingGame}
        onAccept={handleOpenPuzzle}
        opponentTotalTime={challengeTime}
      />
    );
  }

  const isHandoff = kind === SharedPayloadKindEnum.Handoff;
  const headerText = isHandoff ? t`Resume this game?` : t`Open shared puzzle?`;
  const confirmText = isHandoff ? t`Resume game` : t`Open puzzle`;
  const resumeSummary = `${resumeTimeText} · ${new Intl.NumberFormat(i18n.locales).format(gameState.score)}`;
  const difficultyText = t(getDifficultyMessage(gameState.difficulty));
  const levelText = getLevelRatingText(difficultyText, gameState.rating, gameState.isRatingCeiling);

  return (
    <View style={styles.container} testID={SharedScreenSelectorsEnum.Root}>
      <View style={styles.headerColumn}>
        <Header text={headerText} />

        {isHandoff ? <Header text={resumeSummary} /> : null}

        <View style={styles.metaRow} testID={SharedScreenSelectorsEnum.Meta}>
          <BlackText style={styles.metaText}>{levelText}</BlackText>
        </View>
      </View>

      <View style={styles.buttonsWrapper}>
        <AppLinkButton
          isLoading={isCreatingGame}
          onPress={handleOpenPuzzle}
          testID={SharedScreenSelectorsEnum.ConfirmButton}
          text={confirmText}
        />
        <AppLinkButton
          dismissTo
          href={HomeHrefConstant}
          testID={SharedScreenSelectorsEnum.CancelButton}
          text={t`Cancel`}
          variant="ghost"
        />
      </View>
    </View>
  );
};
