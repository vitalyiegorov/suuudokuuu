import { useLingui } from "@lingui/react/macro";
import {
  Breakpoints,
  ContentWidthConstant,
  DisplayMaxFontSizeMultiplierConstant,
} from "@suuudokuuu/theme";
import { useAppLayout } from "@suuudokuuu/ui";
import { useWindowDimensions, View } from "react-native";

import { Difficulties } from "../../@generic/constant/difficulties.constant.ts";
import { PageHorizontalPaddingConstant } from "../../@generic/constant/page-horizontal-padding.constant.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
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
const SlotSpan = 1.4;
const SlotStyle = { minWidth: getSlotWidth(SlotSpan) };
const MaxLabelFontSize = 12;
const LabelGap = 10;
const CharacterWidthRatio = 0.57;

const getLabelFontSize = (nameLengths: readonly number[], optionWidth: number): number =>
  Math.min(
    MaxLabelFontSize,
    ...nameLengths.slice(2).map((length, index) => {
      const isFirst = index === 0;
      const isLast = index + 2 === LastOptionIndex;
      const characterCount =
        (nameLengths[index] ?? 0) / (isFirst ? 1 : 2) + length / (isLast ? 1 : 2);
      const space = optionWidth * (isFirst || isLast ? 2.5 : 2) - LabelGap;

      return space / (characterCount * CharacterWidthRatio);
    }),
  );

const getLabelSlotAlignment = (visualIndex: number, hasRoom: boolean): ViewStyle => {
  if (!hasRoom && visualIndex === 0) {
    return { ...SlotStyle, alignItems: "flex-start", left: 0 };
  }

  if (!hasRoom && visualIndex === LastOptionIndex) {
    return { ...SlotStyle, alignItems: "flex-end", right: 0 };
  }

  return {
    ...SlotStyle,
    alignItems: "center",
    left: `${((visualIndex + 0.5) / OptionCount) * 100}%`,
    transform: [{ translateX: "-50%" }],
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
  const { i18n, t } = useLingui();
  const { width } = useAppLayout();
  const { fontScale } = useWindowDimensions();
  const isRightToLeft = i18nIsRightToLeftLocale(i18n.locale);
  const hasRoom = width >= Breakpoints.md;
  const railWidth = Math.min(
    width - PageHorizontalPaddingConstant * 2,
    ContentWidthConstant.standard,
  );
  const labelFontSize = getLabelFontSize(
    Difficulties.map((difficulty) => t(getDifficultyMessage(difficulty)).length),
    railWidth / OptionCount / Math.min(fontScale, DisplayMaxFontSizeMultiplierConstant),
  );
  const handlePress = (difficulty: DifficultyEnum) => () => {
    onPressDifficulty(difficulty);
  };

  return (
    <View style={styles.labelRow}>
      {labelDifficulties.map((difficulty) => (
        <DifficultyComplexityRailOption
          difficulty={difficulty}
          fontSize={labelFontSize}
          key={difficulty}
          onPress={handlePress(difficulty)}
          selectedDifficulty={selectedDifficulty}
          style={getLabelSlotStyle(difficulty, isRightToLeft, hasRoom)}
        />
      ))}
    </View>
  );
};
