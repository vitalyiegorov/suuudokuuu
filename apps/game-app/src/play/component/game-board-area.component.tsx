import { useAppLayout } from "@suuudokuuu/ui";
import { View } from "react-native";

import { Field } from "../../game/component/field.component.tsx";
import { useCanUseHint } from "../../game/hook/use-can-use-hint.hook.ts";
import { useControlsHeight } from "../hook/use-controls-height.hook.ts";
import { GameScreenStyles as styles } from "../style/game-screen.style.ts";

import { GameInputTools } from "./game-input-tools.component.tsx";

import type { FieldRefInterface } from "../../game/interface/field-ref.interface.ts";
import type { OnEventFn } from "@rnw-community/shared";
import type { CellInterface } from "@suuudokuuu/generator";
import type { Ref } from "react";
import type { LayoutChangeEvent } from "react-native";

interface Props {
  readonly cellMargin: number;
  readonly cellSize: number;
  readonly onControlsLayout: (event: LayoutChangeEvent) => void;
  readonly onLayout: (event: LayoutChangeEvent) => void;
  readonly onPressCell: OnEventFn<CellInterface>;
  readonly ref: Ref<FieldRefInterface>;
}

export const GameBoardArea = ({
  cellMargin,
  cellSize,
  onControlsLayout,
  onLayout,
  onPressCell,
  ref,
}: Props) => {
  const isWideLayout = useAppLayout().sizeClass === "wide";
  const toolsSlotStyle = styles.toolsSlot(useControlsHeight(), useCanUseHint());

  return (
    <View onLayout={onLayout} style={styles.boardArea}>
      {isWideLayout ? null : <View style={styles.boardSpacer} />}

      <Field cellMargin={cellMargin} cellSize={cellSize} onPressCell={onPressCell} ref={ref} />

      {isWideLayout ? null : (
        <View onLayout={onControlsLayout} style={toolsSlotStyle}>
          <GameInputTools />
        </View>
      )}
    </View>
  );
};
