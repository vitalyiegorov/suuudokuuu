'use client';

import { StepScriptStepKindEnum, type StepScriptStateInterface } from '@suuudokuuu/field-core';

import { FieldBranchWitness } from '../field-branch-witness/field-branch-witness';
import { FieldChainWitness } from '../field-chain-witness/field-chain-witness';

import type { FieldCellType } from '../../types/field-cell.type';

interface Props {
    explanation: NonNullable<StepScriptStateInterface['explanation']>;
    filledCells: readonly FieldCellType[];
    readonly revealedImplicationCount: number;
}

export const FieldWitnessOverlay = ({ explanation, filledCells, revealedImplicationCount }: Props) => (
    <svg aria-hidden="true" className="field-board__witness" data-witness={explanation.kind} viewBox="0 0 27 27">
        {explanation.kind === StepScriptStepKindEnum.SHOW_CHAIN ? (
            <FieldChainWitness chain={explanation.chain.slice(0, revealedImplicationCount + 1)} filledCells={filledCells} />
        ) : (
            <FieldBranchWitness revealedImplicationCount={revealedImplicationCount} step={explanation} />
        )}
    </svg>
);
