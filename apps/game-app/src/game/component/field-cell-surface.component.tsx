import { getHighlightedMarkTint, getMarkTints, mixColors } from "@suuudokuuu/theme";
import { use, useSyncExternalStore } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import Reanimated, { type AnimatedStyle } from "react-native-reanimated";

import { isDefined } from "@rnw-community/shared";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { CellMarkColorNamesConstant } from "../constant/cell-mark-color-names.constant.ts";
import { GameContext } from "../context/game.context.ts";
import { useCanMarkCells } from "../hook/use-can-mark-cells.hook.ts";
import { CellStyles as styles } from "../style/cell.style.ts";
import { gameGetCellCornerRadius } from "../util/game-get-cell-corner-radius.util.ts";
import { gameGetCellGap } from "../util/game-get-cell-gap.util.ts";

import { FieldCellCandidates } from "./field-cell-candidates.component.tsx";
import { FieldCellMark } from "./field-cell-mark.component.tsx";
import { FieldCellText } from "./field-cell-text.component.tsx";

import type { FieldCellStateInterface } from "@suuudokuuu/field-core";
import type { CellInterface, CellMarkEnum } from "@suuudokuuu/generator";
import type { ThemeInterface } from "@suuudokuuu/theme";
import type { ReactNode } from "react";

const candidatesClipStyle: ViewStyle = { ...StyleSheet.absoluteFill, overflow: "hidden" };
const ErrorOutlineWidth = 3;
const TargetOutlineWidth = 2;

const hintTintProgress = 0.36;

const fieldCellGetBackgroundColor = (
  { content, isActiveValue, isHighlighted, isHintCell, isTargetCell }: FieldCellStateInterface,
  { showAreas, showFilledNumbers, showIdenticalNumbers }: ReturnType<typeof useSettings>,
  { colors }: ThemeInterface,
) => {
  if (isTargetCell) {
    return colors.accent;
  } else if (content.isActive) {
    return colors.board.selected;
  } else if (isHintCell) {
    return mixColors(colors.surface.raised, colors.accent, hintTintProgress);
  } else if (content.isWrong) {
    return colors.board.error;
  } else if (isActiveValue && showIdenticalNumbers) {
    return colors.board.sameValue;
  } else if (isHighlighted && showAreas) {
    return colors.surface.subtle;
  } else if (content.isEmpty) {
    return colors.surface.raised;
  }

  return showFilledNumbers ? colors.board.filled : colors.surface.raised;
};

const getCellMarkTint = (theme: ThemeInterface, mark: CellMarkEnum, isHighlighted: boolean) => {
  const markTint = getMarkTints(theme.colors, theme.markTints)[CellMarkColorNamesConstant[mark]];

  return isHighlighted ? getHighlightedMarkTint(markTint, theme.colors) : markTint;
};

interface Props {
  readonly cellMargin: number;
  readonly cellSize: number;
  readonly children: ReactNode;
  readonly comboAnimationGeneration: number;
  readonly digitPopStyle: AnimatedStyle<ViewStyle>;
  readonly position: Pick<CellInterface, "x" | "y">;
}

export const FieldCellSurface = ({
  cellMargin,
  cellSize,
  children,
  comboAnimationGeneration,
  digitPopStyle,
  position,
}: Props) => {
  const { engine } = use(GameContext);
  const { theme } = use(ThemeContext);

  const state = useSyncExternalStore(
    engine.subscribe,
    () => engine.getSnapshot().cellStates[position.y]?.[position.x],
  );
  const settings = useSettings();
  const canMarkCells = useCanMarkCells();

  if (!isDefined(state)) {
    return null;
  }

  const { isActive, isWrong } = state.content;
  const mark = canMarkCells ? state.content.mark : null;
  const isSameDigit = state.isActiveValue && settings.showIdenticalNumbers;
  const hasOwnColor = isActive || isWrong || isSameDigit;
  const markTint =
    isDefined(mark) && !hasOwnColor
      ? getCellMarkTint(theme, mark, state.isHighlighted && settings.showAreas)
      : null;
  const backgroundColor = markTint ?? fieldCellGetBackgroundColor(state, settings, theme);
  const outlineWidth = theme.hasErrorOutline && isWrong ? ErrorOutlineWidth : 0;
  const targetOutlineStyle =
    state.isTargetCell && outlineWidth === 0
      ? { borderColor: theme.colors.accent, borderWidth: TargetOutlineWidth }
      : null;
  const cornerStyle = gameGetCellCornerRadius(position, cellMargin);
  const surfaceStyles = [
    styles.container(cellSize),
    cornerStyle,
    gameGetCellGap(position, cellMargin),
    {
      backgroundColor,
      borderColor: theme.colors.ink,
      borderWidth: outlineWidth,
    },
    targetOutlineStyle,
  ];
  const candidatesStyles = [candidatesClipStyle, cornerStyle];

  return (
    <View style={surfaceStyles}>
      {children}
      {state.shouldShowCandidates ? (
        <View style={candidatesStyles}>
          <FieldCellCandidates cellSize={cellSize} markTint={markTint} state={state} />
        </View>
      ) : null}
      {isDefined(mark) ? (
        <FieldCellMark
          backgroundColor={backgroundColor}
          cellSize={cellSize}
          isSameDigit={isSameDigit}
          mark={mark}
          outlineWidth={outlineWidth}
          state={state}
        />
      ) : null}
      <Reanimated.View style={digitPopStyle}>
        <FieldCellText
          cellSize={cellSize}
          comboAnimationGeneration={comboAnimationGeneration}
          markTint={markTint}
          state={state}
        />
      </Reanimated.View>
    </View>
  );
};
