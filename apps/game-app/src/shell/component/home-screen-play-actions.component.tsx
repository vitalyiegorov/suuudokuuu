import { useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { AppButton } from "@suuudokuuu/ui";
import { Link } from "expo-router";
import { use } from "react";
import { View } from "react-native";

import { GameContext } from "../../game/context/game.context.ts";
import { useConfirmRunReplacement } from "../../game/hook/use-confirm-run-replacement.hook.ts";
import { useIsGameStarted } from "../../game/hook/use-is-game-started.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

import { HomeScreenStartButtonEmber } from "./home-screen-start-button-ember.component.tsx";

interface Props {
  readonly setupSummary: string;
}

export const HomeScreenPlayActions = ({ setupSummary }: Props) => {
  const { t } = useLingui();
  const { createFromSettings, isCreatingGame } = use(GameContext);
  const { lastGameDifficulty: difficulty } = useSettings();
  const isGameStarted = useIsGameStarted();
  const confirmRunReplacement = useConfirmRunReplacement();

  const isHellSelected = difficulty === DifficultyEnum.Hell;
  const isSpecialTierSelected = isHellSelected || difficulty === DifficultyEnum.Infinity;
  const plainButtonVariant = isGameStarted && !isSpecialTierSelected ? "secondary" : "primary";
  const variant = isHellSelected ? "danger" : plainButtonVariant;

  const handleStart = () => confirmRunReplacement(createFromSettings);

  const startText = isGameStarted ? t`Start new puzzle` : t`Start puzzle`;
  const startButton = (
    <AppButton
      detail={setupSummary}
      isLoading={isCreatingGame}
      onPress={handleStart}
      size="lg"
      testID={HomeScreenSelectorsEnum.StartButton}
      text={startText}
      variant={variant}
    />
  );

  return (
    <View style={styles.playActions}>
      {isSpecialTierSelected ? (
        <HomeScreenStartButtonEmber>{startButton}</HomeScreenStartButtonEmber>
      ) : (
        startButton
      )}

      <Link asChild href="/import">
        <AppButton
          accessibilityRole="link"
          size="sm"
          testID={HomeScreenSelectorsEnum.ImportLink}
          text={t`Import a puzzle`}
          variant="plain"
        />
      </Link>
    </View>
  );
};
