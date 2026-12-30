import { useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { AppIconButton } from "@suuudokuuu/ui";
import LucideLightbulb from "lucide-react-native/icons/lightbulb";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { HintButtonSelectorsEnum } from "../enum/hint-button-selectors.enum.ts";
import { useCurrentRunValue } from "../hook/use-current-run-value.hook.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";
import { useHintSearch } from "../hook/use-hint-search.hook.ts";

import type { HostInstance, StyleProp, ViewStyle } from "react-native";

const gatedDifficulties = new Set<DifficultyEnum>([
  DifficultyEnum.Nightmare,
  DifficultyEnum.Hell,
  DifficultyEnum.Infinity,
]);

interface Props {
  readonly sizeStyle: StyleProp<ViewStyle>;
}

export const HintButton = ({ sizeStyle }: Props) => {
  const { t } = useLingui();
  const snapshot = useGameSnapshot();

  const difficulty = useCurrentRunValue((currentRun) => currentRun.difficulty);
  const isChallengeRun = useCurrentRunValue((currentRun) => currentRun.isChallengeRun);
  const { allowHintsOnHardDifficulties } = useSettings();
  const { isSearchingHint, searchHint } = useHintSearch();

  const buttonRef = useRef<HostInstance>(null);
  const wasHintOpenRef = useRef(false);

  const handleHint = () => {
    searchHint();
  };

  const isHintOpen = isDefined(snapshot.stepScript);
  const isDisabled = isHintOpen || snapshot.isWon;
  const accessibilityLabel = isSearchingHint ? t`Finding a hint` : t`Hint`;

  useEffect(() => {
    if (Platform.OS === "web" && wasHintOpenRef.current && !isHintOpen) {
      buttonRef.current?.focus();
    }
    wasHintOpenRef.current = isHintOpen;
  }, [isHintOpen]);

  if (isChallengeRun || (gatedDifficulties.has(difficulty) && !allowHintsOnHardDifficulties)) {
    return null;
  }

  return (
    <AppIconButton
      accessibilityLabel={accessibilityLabel}
      disabled={isDisabled}
      hitSlop={10}
      icon={LucideLightbulb}
      isLoading={isSearchingHint}
      onPress={handleHint}
      ref={buttonRef}
      style={sizeStyle}
      testID={HintButtonSelectorsEnum.Root}
    />
  );
};
