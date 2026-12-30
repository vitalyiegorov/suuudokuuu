import { useLingui } from "@lingui/react/macro";
import {
  SharedPayloadKindEnum,
  TimelineEventKindEnum,
  removeCellEventsFromField,
} from "@suuudokuuu/encoder";
import { AppActionBar, AppButton, AppIconButton, AppText } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import LucideGrid3x3 from "lucide-react-native/icons/grid-3x3";
import LucidePlay from "lucide-react-native/icons/play";
import LucideX from "lucide-react-native/icons/x";
import { use } from "react";
import { View } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { ChromeScrollPage } from "../../chrome/component/chrome-scroll-page.component.tsx";
import { DismissToHome } from "../../chrome/component/dismiss-to-home.component.ts";
import { ResultHero } from "../../chrome/component/result-hero.component.tsx";
import { ResultHeroIconSize } from "../../chrome/constant/result-hero-icon-size.constant.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { useConfirmRunReplacement } from "../../game/hook/use-confirm-run-replacement.hook.ts";
import { useCurrentRunValue } from "../../game/hook/use-current-run-value.hook.ts";
import { useResumeGame } from "../../game/hook/use-resume-game.hook.ts";
import { decodeSharedGameState } from "../../game/util/decode-shared-game-state.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { SharedScreenSelectorsEnum } from "../enum/shared-screen-selectors.enum.ts";
import { ChallengeAcceptScreenStyles as styles } from "../style/challenge-accept-screen.style.ts";

import { ChallengeAcceptScreen } from "./challenge-accept.screen.tsx";

import type { CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly stateString: string;
}

const getStartingGrid = ({ sudokuString, timelineEvents }: CurrentRunType): string =>
  removeCellEventsFromField(sudokuString, [...timelineEvents]);

const isSameRun = (sharedRun: CurrentRunType, currentRun: CurrentRunType): boolean =>
  isNotEmptyString(sharedRun.challengeState)
    ? sharedRun.challengeState === currentRun.challengeState
    : getStartingGrid(sharedRun) === getStartingGrid(currentRun) &&
      sharedRun.timelineEvents.every(
        (event) =>
          event.kind !== TimelineEventKindEnum.Cell ||
          currentRun.sudokuString[event.cellIndex] === String(event.value),
      );

export const SharedScreen = ({ stateString }: Props) => {
  const { i18n, t } = useLingui();
  const { createFromState, isCreatingGame } = use(GameContext);
  const { theme } = use(ThemeContext);
  const router = useRouter();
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

  const Icon = isHandoff ? LucidePlay : LucideGrid3x3;

  const handleCancel = () => {
    router.dismissTo(HomeHrefConstant);
  };

  const cancelButton = (
    <AppIconButton
      accessibilityLabel={t`Cancel`}
      icon={LucideX}
      onPress={handleCancel}
      testID={SharedScreenSelectorsEnum.CancelButton}
    />
  );
  const footer = (
    <AppActionBar right={cancelButton}>
      <AppButton
        isLoading={isCreatingGame}
        onPress={handleOpenPuzzle}
        testID={SharedScreenSelectorsEnum.ConfirmButton}
        text={confirmText}
      />
    </AppActionBar>
  );

  return (
    <ChromeScrollPage footer={footer} testID={SharedScreenSelectorsEnum.Root}>
      <View style={styles.content}>
        <ResultHero
          descriptorTestID={SharedScreenSelectorsEnum.Meta}
          descriptorText={levelText}
          icon={
            <Icon color={theme.colors.text.primary} size={ResultHeroIconSize} strokeWidth={2.2} />
          }
          titleText={headerText}
        >
          {isHandoff ? <AppText variant="heading">{resumeSummary}</AppText> : null}
        </ResultHero>
      </View>
    </ChromeScrollPage>
  );
};
