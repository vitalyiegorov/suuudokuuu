"use client";

import { useFieldSnapshot } from "@suuudokuuu/field-core/react";

import { buildFieldPadValues } from "../util/build-field-pad-values.util.ts";

import type { FieldNumberPadLabelsInterface } from "../interface/field-number-pad-labels.interface.ts";
import type { FieldEngine } from "@suuudokuuu/field-core";
import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly engine: FieldEngine;
  readonly labels: FieldNumberPadLabelsInterface;
}

export const FieldNumberPad = ({ children, engine, labels }: Props) => {
  const { field } = useFieldSnapshot(engine);
  const padValues = buildFieldPadValues(field);

  return (
    <div aria-label={labels.numberPad} className="field-number-pad" role="group">
      <div className="field-number-pad__digits">
        {padValues.map((padValue) => {
          const digitLabel = labels.digit(padValue.value, padValue.remaining);
          const handleInput = () => {
            if (!padValue.isComplete) {
              engine.inputValue(padValue.value);
            }
          };

          return (
            <button
              aria-disabled={padValue.isComplete}
              aria-label={digitLabel}
              className="field-number-pad__digit"
              data-complete={padValue.isComplete}
              key={padValue.value}
              onClick={handleInput}
              type="button"
            >
              <span className="field-number-pad__digit-value">{padValue.value}</span>
              <span aria-hidden="true" className="field-number-pad__digit-remaining">
                {padValue.remaining}
              </span>
            </button>
          );
        })}
      </div>
      {children}
    </div>
  );
};
