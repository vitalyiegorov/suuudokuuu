import { useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { AppButton } from "@suuudokuuu/ui";
import { Link } from "expo-router";
import { use } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { GameContext } from "../../game/context/game.context.ts";
import { useConfirmRunReplacement } from "../../game/hook/use-confirm-run-replacement.hook.ts";
import { useIsGameStarted } from "../../game/hook/use-is-game-started.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

import { HomeScreenContinueRow } from "./home-screen-continue-row.component.tsx";
import { HomeScreenStartButtonEmber } from "./home-screen-start-button-ember.component.tsx";

const SpecialTierVariants = new Map<DifficultyEnum, "accent" | "danger">([
  [DifficultyEnum.Hell, "danger"],
  [DifficultyEnum.Infinity, "accent"],
]);

interface Props {
  readonly buttonSize: "lg" | "md";
  readonly setupSummary: string;
}

export const HomeScreenPlayActions = ({ buttonSize, setupSummary }: Props) => {
  const { t } = useLingui();
  const { createFromSettings, isCreatingGame } = use(GameContext);
  const { lastGameDifficulty: difficulty } = useSettings();
  const isGameStarted = useIsGameStarted();
  const confirmRunReplacement = useConfirmRunReplacement();

  const specialTierVariant = SpecialTierVariants.get(difficulty);
  const variant = specialTierVariant ?? (isGameStarted ? "secondary" : "primary");

  const handleStart = () => confirmRunReplacement(createFromSettings);

  const startText = isGameStarted ? t`Start new puzzle` : t`Start puzzle`;
  const startButton = (
    <AppButton
      detail={setupSummary}
      isLoading={isCreatingGame}
      onPress={handleStart}
      size={buttonSize}
      testID={HomeScreenSelectorsEnum.StartButton}
      text={startText}
      variant={variant}
    />
  );

  return (
    <View style={styles.playActions}>
      {isDefined(specialTierVariant) ? (
        <HomeScreenStartButtonEmber>{startButton}</HomeScreenStartButtonEmber>
      ) : (
        startButton
      )}

      {isGameStarted ? <HomeScreenContinueRow size={buttonSize} /> : null}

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
