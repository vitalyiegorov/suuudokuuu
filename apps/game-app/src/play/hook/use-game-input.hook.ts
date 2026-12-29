import { ImpactFeedbackStyle } from "expo-haptics";
import { use, useRef } from "react";

import { isDefined } from "@rnw-community/shared";

import { GameContext } from "../../game/context/game.context.ts";
import { gameToggleCellCandidate } from "../../game/util/game-toggle-cell-candidate.util.ts";
import { useVibration } from "../../preference/hook/use-vibration.hook.ts";

import type { AvailableValuesItemRefInterface } from "../../game/interface/available-values-item-ref.interface.ts";
import type { CellInterface } from "@suuudokuuu/generator";

export const useGameInput = () => {
  const { engine } = use(GameContext);
  const [, hapticImpact] = useVibration();
  const availableValuesRefs = useRef<Record<number, AvailableValuesItemRefInterface | null>>({});

  const handleSelectCell = (cell?: CellInterface) => {
    engine.selectCell(cell);
    hapticImpact(ImpactFeedbackStyle.Light);
  };

  const handleDeselectCell = () => {
    engine.selectCell();
  };

  const handleSelectValue = (value: number) => {
    const { inputMode, selectedCell: targetCell, stepScript } = engine.getSnapshot();

    if (
      isDefined(stepScript) ||
      !engine.Sudoku.isBlankCell(targetCell) ||
      !engine.Sudoku.PossibleValues.includes(value)
    ) {
      return;
    }

    if (inputMode === "candidate") {
      gameToggleCellCandidate(engine, { ...targetCell, value });
      hapticImpact(ImpactFeedbackStyle.Light);
    } else {
      availableValuesRefs.current[value]?.triggerAnimation(
        engine.Sudoku.getCorrectValue(targetCell) === value,
      );
      engine.inputValue(value);
    }
  };

  const handleAvailableRef = (value: number) => (ref: AvailableValuesItemRefInterface | null) => {
    availableValuesRefs.current[value] = ref;
  };

  return { handleAvailableRef, handleDeselectCell, handleSelectCell, handleSelectValue };
};
