import { useLingui } from "@lingui/react/macro";
import { getSudokuProgress } from "@suuudokuuu/progress";
import { AppButton } from "@suuudokuuu/ui";
import Play from "lucide-react-native/icons/play";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getMistakesTypeText } from "../../@generic/util/get-mistakes-type-text.util.ts";
import { useCurrentRun } from "../../game/hook/use-current-run.hook.ts";
import { useElapsedTime } from "../../game/hook/use-elapsed-time.hook.ts";
import { useResumeGame } from "../../game/hook/use-resume-game.hook.ts";
import { useShownRunValue } from "../../game/hook/use-shown-run-value.hook.ts";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";

interface Props {
  readonly size: "lg" | "md";
}

export const HomeScreenContinueRow = ({ size }: Props) => {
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

  return (
    <AppButton
      detail={detailsText}
      icon={Play}
      onPress={handleContinue}
      size={size}
      testID={HomeScreenSelectorsEnum.ResumeButton}
      text={t`Continue`}
    />
  );
};
