import { useLingui } from "@lingui/react/macro";
import { type Ref, memo, use, useSyncExternalStore } from "react";
import { Pressable } from "react-native";
import { createAnimatedComponent } from "react-native-reanimated";

import { isDefined } from "@rnw-community/shared";

import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { CellMarkLabelsConstant } from "../constant/cell-mark-labels.constant.ts";
import { GameContext } from "../context/game.context.ts";
import { useCanMarkCells } from "../hook/use-can-mark-cells.hook.ts";
import { useFieldCellFeedback } from "../hook/use-field-cell-feedback.hook.ts";
import { gameGetCellAccessibilityLabel } from "../util/game-get-cell-accessibility-label.util.ts";

import { FieldCellMistakeOutline } from "./field-cell-mistake-outline.component.tsx";
import { FieldCellSuccessOutline } from "./field-cell-success-outline.component.tsx";
import { FieldCellSuccessRing } from "./field-cell-success-ring.component.tsx";
import { FieldCellSurface } from "./field-cell-surface.component.tsx";

import type { FieldCellRefInterface } from "../interface/field-cell-ref.interface.ts";
import type { OnEventFn } from "@rnw-community/shared";
import type { CellInterface } from "@suuudokuuu/generator";

const ReanimatedPressable = createAnimatedComponent(Pressable);

interface Props {
  readonly cellMargin: number;
  readonly cellSize: number;
  readonly comboAnimationGeneration: number;
  readonly onPressCell: OnEventFn<CellInterface>;
  readonly position: Pick<CellInterface, "x" | "y">;
  readonly ref: Ref<FieldCellRefInterface>;
}

export const FieldCell = memo(function FieldCell(props: Props) {
  const { cellMargin, cellSize, comboAnimationGeneration, onPressCell, position, ref } = props;
  const { x, y } = position;

  const { i18n } = useLingui();
  const { engine } = use(GameContext);

  const content = useSyncExternalStore(
    engine.subscribe,
    () => engine.getSnapshot().cellStates[y]?.[x]?.content,
  );
  const canMarkCells = useCanMarkCells();
  const {
    cellStyle,
    digitPopStyle,
    isMistakeShown,
    isMotionReduced,
    isSuccessPulsing,
    successAnimation,
  } = useFieldCellFeedback(ref);

  if (!isDefined(content)) {
    return null;
  }

  const handlePress = () => {
    onPressCell(engine.getSnapshot().cellStates[y]?.[x]?.content.cell ?? content.cell);
  };

  const successMarker = isMotionReduced ? (
    <FieldCellSuccessOutline isActive={content.isActive} />
  ) : (
    <FieldCellSuccessRing animation={successAnimation} />
  );
  const cellLabel = i18n._(gameGetCellAccessibilityLabel(content));
  const cellAccessibilityLabel =
    canMarkCells && isDefined(content.mark)
      ? `${cellLabel}, ${i18n._(CellMarkLabelsConstant[content.mark])}`
      : cellLabel;
  const cellAccessibilityState = { selected: content.isActive };

  return (
    <ReanimatedPressable
      accessibilityLabel={cellAccessibilityLabel}
      accessibilityRole="button"
      accessibilityState={cellAccessibilityState}
      {...getWebButtonStateProps(cellAccessibilityState)}
      onPress={handlePress}
      style={cellStyle}
      tabIndex={-1}
      testID={`CellSelectors.Cell.${y}-${x}`}
    >
      <FieldCellSurface
        cellMargin={cellMargin}
        cellSize={cellSize}
        comboAnimationGeneration={comboAnimationGeneration}
        digitPopStyle={digitPopStyle}
        position={position}
      >
        {isMistakeShown ? <FieldCellMistakeOutline /> : null}
        {isSuccessPulsing ? successMarker : null}
      </FieldCellSurface>
    </ReanimatedPressable>
  );
});
