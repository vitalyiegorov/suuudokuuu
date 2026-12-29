import { getReadableColor } from "@suuudokuuu/theme";
import { use, useState } from "react";
import { Text } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { useCellFontSize } from "../hook/use-cell-font-size.hook.ts";

import { FieldCellComboText } from "./field-cell-combo-text.component.tsx";

import type { FieldCellStateInterface } from "@suuudokuuu/field-core";
import type { TextStyle } from "react-native";

interface Props {
  readonly cellSize: number;
  readonly comboAnimationGeneration: number;
  readonly markTint: string | null;
  readonly state: FieldCellStateInterface;
}

export const FieldCellText = ({ cellSize, comboAnimationGeneration, markTint, state }: Props) => {
  const { hintValue, isActiveValue, isHighlighted, shouldShowCandidates } = state;
  const { cell, isActive, isEmpty } = state.content;

  const { theme } = use(ThemeContext);

  const isMotionReduced = useReduceMotion();
  const { showAreas, showComboAnimation, showIdenticalNumbers } = useSettings();
  const fontSize = useCellFontSize(cellSize);

  const [isComboAnimating, setIsComboAnimating] = useState(false);
  const [seenComboAnimationGeneration, setSeenComboAnimationGeneration] =
    useState(comboAnimationGeneration);

  if (comboAnimationGeneration !== seenComboAnimationGeneration) {
    setSeenComboAnimationGeneration(comboAnimationGeneration);

    if (comboAnimationGeneration > 0 && showComboAnimation && !isMotionReduced) {
      setIsComboAnimating(true);
    }
  }

  const handleComboFinish = () => {
    setIsComboAnimating(false);
  };

  const getCellTextColor = () => {
    if (isActive || isDefined(hintValue)) {
      return theme.colors.board.selectedText;
    } else if (isActiveValue && showIdenticalNumbers) {
      return theme.colors.board.sameValueText;
    } else if (isHighlighted && showAreas) {
      return theme.colors.surface.subtleText;
    } else if (isEmpty) {
      return theme.colors.board.emptyText;
    }

    return theme.colors.ink;
  };

  const getText = (): string => {
    if (isEmpty) {
      return hintValue?.toString() ?? (isActive && !shouldShowCandidates ? "•" : "");
    }

    return cell.value.toString();
  };

  const text = getText();

  if (text === "") {
    if (isComboAnimating) {
      setIsComboAnimating(false);
    }

    return null;
  }

  const cellTextColor = getCellTextColor();
  const textStyle: TextStyle = {
    color: isDefined(markTint)
      ? getReadableColor(cellTextColor, theme.colors.ink, markTint)
      : cellTextColor,
    fontSize,
    ...(isActive && { fontWeight: "bold" }),
  };

  return isComboAnimating ? (
    <FieldCellComboText
      key={comboAnimationGeneration}
      onFinish={handleComboFinish}
      style={textStyle}
    >
      {text}
    </FieldCellComboText>
  ) : (
    <Text allowFontScaling={false} style={textStyle}>
      {text}
    </Text>
  );
};
