"use client";

import { useFieldSnapshot } from "@suuudokuuu/field-core/react";

import { isDefined } from "@rnw-community/shared";

import { FieldBoard } from "../../board/component/field-board.component.tsx";
import { FieldStepPlayer } from "../../step-player/component/field-step-player.component.tsx";
import { useFieldMistakeCell } from "../hook/use-field-mistake-cell.hook.ts";

import { FieldNumberPadActions } from "./field-number-pad-actions.component.tsx";
import { FieldNumberPad } from "./field-number-pad.component.tsx";

import type { FieldNarrationRendererType } from "../../step-player/type/field-narration-renderer.type.ts";
import type { FieldGameLabelsInterface } from "../interface/field-game-labels.interface.ts";
import type { FieldEngine } from "@suuudokuuu/field-core";

interface Props {
  readonly engine: FieldEngine;
  readonly labels: FieldGameLabelsInterface;
  readonly narrationRenderer: FieldNarrationRendererType;
  readonly givenCellKeys?: ReadonlySet<string>;
}

export const FieldGame = ({ engine, givenCellKeys, labels, narrationRenderer }: Props) => {
  const snapshot = useFieldSnapshot(engine);
  const { clearMistake, mistakeCell } = useFieldMistakeCell(engine, snapshot);
  const boardProps = {
    ...(isDefined(givenCellKeys) && { givenCellKeys }),
    ...(isDefined(mistakeCell) && { mistakeCell }),
  };

  return (
    <div className="field-game" data-won={snapshot.isWon}>
      <FieldBoard engine={engine} labels={labels.board} {...boardProps} />
      <FieldNumberPad engine={engine} labels={labels.numberPad}>
        <FieldNumberPadActions
          engine={engine}
          labels={labels.numberPad}
          mistakeCell={mistakeCell}
          onClearMistake={clearMistake}
        />
      </FieldNumberPad>
      <FieldStepPlayer
        engine={engine}
        labels={labels.stepPlayer}
        narrationRenderer={narrationRenderer}
      />
    </div>
  );
};
