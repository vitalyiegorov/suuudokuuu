import { mixColors } from "@suuudokuuu/theme";
import { use, useSyncExternalStore } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import Reanimated, { type AnimatedStyle } from "react-native-reanimated";

import { isDefined } from "@rnw-community/shared";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameContext } from "../context/game.context.ts";
import { CellStyles as styles } from "../style/cell.style.ts";
import { gameGetCellCornerRadius } from "../util/game-get-cell-corner-radius.util.ts";
import { gameGetCellGap } from "../util/game-get-cell-gap.util.ts";

import { FieldCellCandidates } from "./field-cell-candidates.component.tsx";
import { FieldCellText } from "./field-cell-text.component.tsx";

import type { FieldCellBackgroundColorParamsInterface } from "../interface/field-cell-background-color-params.interface.ts";
import type { CellInterface } from "@suuudokuuu/generator";
import type { ReactNode } from "react";

const candidatesClipStyle: ViewStyle = { ...StyleSheet.absoluteFill, overflow: "hidden" };
const ErrorOutlineWidth = 3;
const TargetOutlineWidth = 2;

const hintTintProgress = 0.36;

const fieldCellGetBackgroundColor = (params: FieldCellBackgroundColorParamsInterface) => {
  const {
    isActive,
    isActiveValue,
    isCellHighlighted,
    isHintCell,
    isTargetCell,
    isWrong,
    isEmpty,
    showAreas,
    showIdenticalNumbers,
    showFilledNumbers,
    theme,
  } = params;

  if (isTargetCell) {
    return theme.colors.accent;
  } else if (isActive) {
    return theme.colors.board.selected;
  } else if (isHintCell) {
    return mixColors(theme.colors.surface.raised, theme.colors.accent, hintTintProgress);
  } else if (isWrong) {
    return theme.colors.board.error;
  } else if (isActiveValue && showIdenticalNumbers) {
    return theme.colors.board.sameValue;
  } else if (isCellHighlighted && showAreas) {
    return theme.colors.surface.subtle;
  } else if (isEmpty) {
    return theme.colors.surface.raised;
  } else if (showFilledNumbers) {
    return theme.colors.board.filled;
  }

  return theme.colors.surface.raised;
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
  const { showAreas, showFilledNumbers, showIdenticalNumbers } = useSettings();

  if (!isDefined(state)) {
    return null;
  }

  const { isActive, isEmpty, isWrong } = state.content;
  const backgroundColor = fieldCellGetBackgroundColor({
    isActive,
    isActiveValue: state.isActiveValue,
    isCellHighlighted: state.isHighlighted,
    isEmpty,
    isHintCell: state.isHintCell,
    isTargetCell: state.isTargetCell,
    isWrong,
    showAreas,
    showFilledNumbers,
    showIdenticalNumbers,
    theme,
  });
  const errorOutlineStyle =
    theme.hasErrorOutline && isWrong
      ? { borderColor: theme.colors.ink, borderWidth: ErrorOutlineWidth }
      : null;
  const targetOutlineStyle = state.isTargetCell
    ? { borderColor: theme.colors.accent, borderWidth: TargetOutlineWidth }
    : null;
  const cornerStyle = gameGetCellCornerRadius(position, cellMargin);
  const surfaceStyles = [
    styles.container(cellSize),
    cornerStyle,
    gameGetCellGap(position, cellMargin),
    { backgroundColor },
    targetOutlineStyle,
    errorOutlineStyle,
  ];
  const candidatesStyles = [candidatesClipStyle, cornerStyle];

  return (
    <View style={surfaceStyles}>
      {children}
      {state.shouldShowCandidates ? (
        <View style={candidatesStyles}>
          <FieldCellCandidates cellSize={cellSize} state={state} />
        </View>
      ) : null}
      <Reanimated.View style={digitPopStyle}>
        <FieldCellText
          cellSize={cellSize}
          comboAnimationGeneration={comboAnimationGeneration}
          state={state}
        />
      </Reanimated.View>
    </View>
  );
};
