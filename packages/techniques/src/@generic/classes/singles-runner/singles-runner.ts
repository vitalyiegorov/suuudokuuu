import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../enums/solution-technique.enum';
import { getContextUnitValueIndex } from '../../utils/context-scan-state.util';
import { createPlacementResult } from '../../utils/create-placement-result.util';
import { getMaskValues } from '../../utils/get-mask-values.util';
import { hasSingleBit } from '../../utils/has-single-bit.util';

import type { TechniqueResultInterface } from '../../interfaces/technique-result.interface';
import type { CandidateContext } from '../candidate-context/candidate-context';

/* oxlint-disable no-bitwise -- plays singles on candidate bitmasks */
export class SinglesRunner {
    private static readonly finders: ReadonlyMap<SolutionTechniqueEnum, (runner: SinglesRunner) => boolean> = new Map([
        [SolutionTechniqueEnum.FullHouse, runner => runner.findFullHouse()],
        [SolutionTechniqueEnum.NakedSingle, runner => runner.findNakedSingle(runner.context.geometry.cellIndexes)],
        [SolutionTechniqueEnum.HiddenSingle, runner => runner.findHiddenSingle()]
    ]);

    private readonly candidateMasks: Uint16Array;
    private readonly blankCounts: number[];
    private readonly unitCellIndexes: readonly (readonly number[])[];
    private readonly steps: TechniqueResultInterface[] = [];
    private hasContradiction: boolean;
    private foundCellIndex = -1;
    private foundMask = 0;

    constructor(
        private readonly context: CandidateContext,
        private readonly singleTechniques: readonly SolutionTechniqueEnum[]
    ) {
        this.candidateMasks = Uint16Array.from(getContextUnitValueIndex(context).candidateMasks);
        this.blankCounts = context.getUnits().map(unit => unit.cells.filter(cell => context.isBlankCell(cell)).length);
        this.unitCellIndexes = context.geometry.unitDescriptors.map(unitDescriptor => unitDescriptor.cellIndexes);
        this.hasContradiction = context.hasContradiction();
    }

    run(): readonly TechniqueResultInterface[] {
        let technique = this.findTechnique();

        while (isDefined(technique)) {
            this.place(technique);
            technique = this.findTechnique();
        }

        return this.steps;
    }

    getContext(): CandidateContext {
        return this.steps.length === 0 ? this.context : this.context.withPlacements(this.steps, this.candidateMasks);
    }

    private findTechnique(): SolutionTechniqueEnum | undefined {
        return this.singleTechniques.find(technique => !this.hasContradiction && SinglesRunner.finders.get(technique)?.(this) === true);
    }

    private findFullHouse(): boolean {
        for (let unitPosition = 0; unitPosition < this.blankCounts.length; unitPosition += 1) {
            if (this.blankCounts[unitPosition] === 1 && this.findNakedSingle(this.unitCellIndexes[unitPosition])) {
                return true;
            }
        }

        return false;
    }

    private findNakedSingle(cellIndexes: readonly number[]): boolean {
        for (const cellIndex of cellIndexes) {
            if (hasSingleBit(this.candidateMasks[cellIndex])) {
                this.foundCellIndex = cellIndex;
                this.foundMask = this.candidateMasks[cellIndex];

                return true;
            }
        }

        return false;
    }

    private findHiddenSingle(): boolean {
        const { candidateMasks } = this;

        for (const cellIndexes of this.unitCellIndexes) {
            let admittedOnce = 0;
            let admittedTwice = 0;

            for (const cellIndex of cellIndexes) {
                admittedTwice |= admittedOnce & candidateMasks[cellIndex];
                admittedOnce |= candidateMasks[cellIndex];
            }

            if (this.findHiddenCell(cellIndexes, admittedOnce & ~admittedTwice)) {
                return true;
            }
        }

        return false;
    }

    private findHiddenCell(cellIndexes: readonly number[], hiddenMask: number): boolean {
        for (let remainingMask = hiddenMask; remainingMask !== 0; remainingMask &= remainingMask - 1) {
            const valueMask = remainingMask & -remainingMask;

            for (const cellIndex of cellIndexes) {
                if ((this.candidateMasks[cellIndex] & valueMask) !== 0 && this.candidateMasks[cellIndex] !== valueMask) {
                    this.foundCellIndex = cellIndex;
                    this.foundMask = valueMask;

                    return true;
                }
            }
        }

        return false;
    }

    private place(technique: SolutionTechniqueEnum): void {
        const { candidateMasks, context, foundCellIndex, foundMask } = this;
        const cell = context.getCells()[foundCellIndex];
        const [value] = getMaskValues(foundMask, context.getValues().length);

        this.steps.push(createPlacementResult(technique, cell, value, [cell]));
        candidateMasks[foundCellIndex] = 0;

        for (const { unitPosition } of context.geometry.unitPlacesByCellIndex[foundCellIndex]) {
            this.blankCounts[unitPosition] -= 1;
        }

        for (const peerCellIndex of context.geometry.getPeerCellIndexes(foundCellIndex)) {
            if ((candidateMasks[peerCellIndex] & foundMask) !== 0) {
                candidateMasks[peerCellIndex] &= ~foundMask;
                this.hasContradiction ||= candidateMasks[peerCellIndex] === 0;
            }
        }
    }

    static canPlay(technique: SolutionTechniqueEnum): boolean {
        return SinglesRunner.finders.has(technique);
    }
}
/* oxlint-enable no-bitwise */
