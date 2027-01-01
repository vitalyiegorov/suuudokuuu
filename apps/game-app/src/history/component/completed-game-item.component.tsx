import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppButton, AppCard, AppText } from "@suuudokuuu/ui";
import { Link } from "expo-router";
import LucidePlay from "lucide-react-native/icons/play";
import { View } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { CompletedGameItemSelectorsEnum } from "../enum/completed-game-item-selectors.enum.ts";
import { CompletedGameItemStyles as styles } from "../style/completed-game-item.style.ts";

import { CompletedGameMetrics } from "./completed-game-metrics.component.tsx";
import { CompletedGameTechniqueSummary } from "./completed-game-technique-summary.component.tsx";

import type { CompletedGameType } from "@suuudokuuu/progress";

interface Props {
  readonly game: CompletedGameType;
}

export const CompletedGameItem = ({ game }: Props) => {
  const { i18n, t } = useLingui();

  const completedDateText = new Intl.DateTimeFormat(i18n.locales, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(game.completedAt));
  const isReplayable = isNotEmptyString(game.encodedState);
  const levelText = getLevelRatingText(
    t(getDifficultyMessage(game.difficulty)),
    game.rating,
    game.isRatingCeiling,
  );

  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <AppText
            adjustsFontSizeToFit
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            numberOfLines={1}
            testID={CompletedGameItemSelectorsEnum.LevelValue}
            tone="hint"
            variant="captionStrong"
          >
            {levelText}
          </AppText>
          <AppText
            adjustsFontSizeToFit
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            numberOfLines={1}
            variant="heading"
          >
            {completedDateText}
          </AppText>
        </View>

        {isReplayable ? (
          <Link asChild href={`/history/${game.difficulty}/${game.completedAt}`}>
            <AppButton
              accessibilityRole="link"
              icon={LucidePlay}
              size="sm"
              testID={CompletedGameItemSelectorsEnum.ReplayButton}
              text={t`Replay`}
              variant="secondary"
            />
          </Link>
        ) : null}
      </View>

      <CompletedGameMetrics game={game} />

      <CompletedGameTechniqueSummary encodedState={game.encodedState} />
    </AppCard>
  );
};
