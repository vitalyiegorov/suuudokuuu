import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppPressable, AppText } from "@suuudokuuu/ui";
import { router } from "expo-router";
import { View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { getLevelRatingText } from "../../@generic/util/get-level-rating-text.util.ts";
import { HeaderBackButton } from "../../chrome/component/header-back-button.component.tsx";
import { ReplayHeaderSelectorsEnum } from "../enum/replay-header-selectors.enum.ts";
import { ReplayHeaderStyles as styles } from "../style/replay-header.style.ts";
import { getRatingExplainerHref } from "../util/get-rating-explainer-href.util.ts";

import { CompletedGameMetrics } from "./completed-game-metrics.component.tsx";
import { ReplayShareAction } from "./replay-share-action.component.tsx";

import type { CompletedGameType, CurrentRunType } from "@suuudokuuu/progress";

interface Props {
  readonly game: CompletedGameType;
  readonly gameState: CurrentRunType;
}

export const ReplayHeader = ({ game, gameState }: Props) => {
  const { t } = useLingui();
  const hasRating = isPositiveNumber(game.rating);
  const levelText = getLevelRatingText(
    t(getDifficultyMessage(game.difficulty)),
    game.rating,
    game.isRatingCeiling,
  );

  const handlePressLevel = () => {
    router.push(getRatingExplainerHref(game.rating, game.isRatingCeiling));
  };

  const levelTitle = (
    <AppText
      accessibilityRole="header"
      adjustsFontSizeToFit
      maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
      numberOfLines={1}
      testID={ReplayHeaderSelectorsEnum.Level}
      variant="title"
    >
      {levelText}
    </AppText>
  );

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <HeaderBackButton
          fallbackHref="/history"
          style={styles.backButton}
          testID={ReplayHeaderSelectorsEnum.BackButton}
        />
        {hasRating ? (
          <AppPressable accessibilityRole="button" onPress={handlePressLevel} style={styles.level}>
            {levelTitle}
          </AppPressable>
        ) : (
          <View style={styles.level}>{levelTitle}</View>
        )}
        <ReplayShareAction gameState={gameState} />
      </View>

      <View style={styles.strip}>
        <CompletedGameMetrics game={game} />
      </View>
    </View>
  );
};
