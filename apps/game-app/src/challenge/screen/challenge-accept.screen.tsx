import { useLingui } from "@lingui/react/macro";
import { AppActionBar, AppButton, AppCard, AppIconButton } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import LucideSwords from "lucide-react-native/icons/swords";
import LucideX from "lucide-react-native/icons/x";
import { use } from "react";
import { View } from "react-native";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { getMistakesTypeText } from "../../@generic/util/get-mistakes-type-text.util.ts";
import { ChromeScrollPage } from "../../chrome/component/chrome-scroll-page.component.tsx";
import { ResultHeroValue } from "../../chrome/component/result-hero-value.component.tsx";
import { ResultHero } from "../../chrome/component/result-hero.component.tsx";
import { ResultHeroIconSize } from "../../chrome/constant/result-hero-icon-size.constant.ts";
import { decodeSharedGameState } from "../../game/util/decode-shared-game-state.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ChallengeArsenalHeader } from "../component/challenge-arsenal-header.component.tsx";
import { ChallengeRunStats } from "../component/challenge-run-stats.component.tsx";
import { ChallengeTechniquePreview } from "../component/challenge-technique-preview.component.tsx";
import { ChallengeAcceptScreenSelectorsEnum } from "../enum/challenge-accept-screen-selectors.enum.ts";
import { ChallengeAcceptScreenStyles as styles } from "../style/challenge-accept-screen.style.ts";
import { ChallengeCardStyles as cardStyles } from "../style/challenge-card.style.ts";
import { getChallengeRivalRunSummary } from "../util/get-challenge-rival-run-summary.util.ts";

interface Props {
  readonly opponentTotalTime: number;
  readonly challengeState: string;
  readonly isLoading: boolean;
  readonly onAccept: () => void;
}

export const ChallengeAcceptScreen = ({
  opponentTotalTime,
  challengeState,
  isLoading,
  onAccept,
}: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const router = useRouter();
  const opponentTotalTimeText = useTimerText(opponentTotalTime);

  const rivalGameState = decodeSharedGameState(challengeState).gameState;
  const rivalSummary = getChallengeRivalRunSummary(challengeState, opponentTotalTime);
  const { awayRanges, techniqueEvents } = rivalSummary;
  const difficultyText = t(getDifficultyMessage(rivalGameState.difficulty));
  const levelText = getLevelRatingText(
    difficultyText,
    rivalGameState.rating,
    rivalGameState.isRatingCeiling,
  );
  const mistakesText = t(getMistakesTypeText(rivalGameState.maxMistakes));

  const handleMaybeLater = () => {
    router.dismissTo(HomeHrefConstant);
  };

  const maybeLaterButton = (
    <AppIconButton
      accessibilityLabel={t`Maybe later`}
      icon={LucideX}
      onPress={handleMaybeLater}
      testID={ChallengeAcceptScreenSelectorsEnum.MaybeLaterButton}
    />
  );

  const footer = (
    <AppActionBar right={maybeLaterButton}>
      <AppButton
        isLoading={isLoading}
        onPress={onAccept}
        testID={ChallengeAcceptScreenSelectorsEnum.AcceptButton}
        text={t`Accept challenge`}
      />
    </AppActionBar>
  );

  return (
    <ChromeScrollPage footer={footer} testID={ChallengeAcceptScreenSelectorsEnum.Root}>
      <View style={styles.content}>
        <ResultHero
          descriptorText={`${t`Rival challenged you`} · ${levelText} · ${mistakesText}`}
          icon={
            <LucideSwords
              color={theme.colors.text.primary}
              size={ResultHeroIconSize}
              strokeWidth={2.2}
            />
          }
          titleText={t`Accept challenge?`}
        >
          <ResultHeroValue
            eyebrowText={t`Their time to beat`}
            testID={ChallengeAcceptScreenSelectorsEnum.OpponentTime}
            valueText={opponentTotalTimeText}
          />
        </ResultHero>

        <View testID={ChallengeAcceptScreenSelectorsEnum.Timeline}>
          <ChallengeTechniquePreview
            awayRanges={awayRanges}
            events={techniqueEvents}
            totalTime={opponentTotalTime}
          />
        </View>

        <AppCard style={cardStyles.card}>
          <ChallengeArsenalHeader events={techniqueEvents} />
          <ChallengeRunStats summary={rivalSummary} />
        </AppCard>
      </View>
    </ChromeScrollPage>
  );
};
