import { Trans, useLingui } from "@lingui/react/macro";
import { getSudokuProgress } from "@suuudokuuu/progress";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppButton } from "@suuudokuuu/ui";
import Play from "lucide-react-native/icons/play";
import { use } from "react";
import { View } from "react-native";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getMistakesTypeText } from "../../@generic/util/get-mistakes-type-text.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { useCurrentRun } from "../../game/hook/use-current-run.hook.ts";
import { useElapsedTime } from "../../game/hook/use-elapsed-time.hook.ts";
import { useResumeGame } from "../../game/hook/use-resume-game.hook.ts";
import { useShownRunValue } from "../../game/hook/use-shown-run-value.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

const ContinueIconSize = 18;

export const HomeScreenContinueRow = () => {
  const { theme } = use(ThemeContext);
  const { t } = useLingui();
  const currentRun = useShownRunValue(useCurrentRun());
  const { percent } = getSudokuProgress(currentRun);
  const detailsText = [
    t(getDifficultyMessage(currentRun.difficulty)),
    t(getMistakesTypeText(currentRun.maxMistakes)),
    useTimerText(useShownRunValue(useElapsedTime())),
    `\u2066${percent}%\u2069`,
  ].join(" · ");
  const handleContinue = useResumeGame();

  const titleStyles = [styles.startButtonTitle, { color: theme.colors.inkText }];
  const detailsStyles = [styles.startButtonSubtitle, { color: theme.colors.inkText }];

  return (
    <AppButton
      onPress={handleContinue}
      size="large"
      style={styles.primaryButton}
      testID={HomeScreenSelectorsEnum.ResumeButton}
    >
      <View style={styles.startButtonContent}>
        <View style={styles.continueTitleRow}>
          <Play color={theme.colors.inkText} size={ContinueIconSize} />
          <BlackText
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            style={titleStyles}
          >
            <Trans>Continue</Trans>
          </BlackText>
        </View>
        <BlackText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          style={detailsStyles}
        >
          {detailsText}
        </BlackText>
      </View>
    </AppButton>
  );
};
