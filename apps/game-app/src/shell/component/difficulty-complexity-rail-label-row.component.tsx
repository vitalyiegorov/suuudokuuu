import { useLingui } from "@lingui/react";
import { Breakpoints } from "@suuudokuuu/theme";
import { useAppLayout } from "@suuudokuuu/ui";
import { View } from "react-native";

import { Difficulties } from "../../@generic/constant/difficulties.constant.ts";
import { i18nIsRightToLeftLocale } from "../../@generic/util/i18n-is-right-to-left-locale.util.ts";
import { DifficultyComplexitySliderStyles as styles } from "../style/difficulty-complexity-slider.style.ts";

import { DifficultyComplexityRailOption } from "./difficulty-complexity-rail-option.component.tsx";

import type { DifficultyEnum } from "@suuudokuuu/generator";
import type { ViewStyle } from "react-native";

interface Props {
  readonly labelDifficulties: readonly DifficultyEnum[];
  readonly onPressDifficulty: (difficulty: DifficultyEnum) => void;
  readonly selectedDifficulty: DifficultyEnum;
}

const OptionCount = Difficulties.length;
const LastOptionIndex = OptionCount - 1;
const getSlotWidth = (optionSpan: number) => `${(optionSpan / OptionCount) * 100}%` as const;
const EdgeSlotStyle = { maxWidth: getSlotWidth(1.6), minWidth: getSlotWidth(1.5) };
const EdgeNeighborSlotWidth = getSlotWidth(1.35);
const SlotWidth = getSlotWidth(1.8);

const getLabelSlotAlignment = (visualIndex: number, hasRoom: boolean): ViewStyle => {
  if (!hasRoom && visualIndex === 0) {
    return { ...EdgeSlotStyle, alignItems: "flex-start", left: 0 };
  }

  if (!hasRoom && visualIndex === LastOptionIndex) {
    return { ...EdgeSlotStyle, alignItems: "flex-end", right: 0 };
  }

  const isEdgeNeighbor = !hasRoom && (visualIndex === 2 || visualIndex === LastOptionIndex - 2);

  return {
    alignItems: "center",
    left: `${((visualIndex + 0.5) / OptionCount) * 100}%`,
    transform: [{ translateX: "-50%" }],
    width: isEdgeNeighbor ? EdgeNeighborSlotWidth : SlotWidth,
  };
};

const getLabelSlotStyle = (
  difficulty: DifficultyEnum,
  isRightToLeft: boolean,
  hasRoom: boolean,
): ViewStyle => {
  const index = Difficulties.indexOf(difficulty);
  const visualIndex = isRightToLeft ? LastOptionIndex - index : index;

  return {
    ...getLabelSlotAlignment(visualIndex, hasRoom),
    justifyContent: "center",
    position: "absolute",
    ...(index % 2 === 1 ? { bottom: 0 } : { top: 0 }),
  };
};

export const DifficultyComplexityRailLabelRow = ({
  labelDifficulties,
  onPressDifficulty,
  selectedDifficulty,
}: Props) => {
  const { i18n } = useLingui();
  const isRightToLeft = i18nIsRightToLeftLocale(i18n.locale);
  const hasRoom = useAppLayout().width >= Breakpoints.sm;
  const handlePress = (difficulty: DifficultyEnum) => () => {
    onPressDifficulty(difficulty);
  };

  return (
    <View style={styles.labelRow}>
      {labelDifficulties.map((difficulty) => (
        <DifficultyComplexityRailOption
          difficulty={difficulty}
          key={difficulty}
          onPress={handlePress(difficulty)}
          selectedDifficulty={selectedDifficulty}
          style={getLabelSlotStyle(difficulty, isRightToLeft, hasRoom)}
        />
      ))}
    </View>
  );
};
