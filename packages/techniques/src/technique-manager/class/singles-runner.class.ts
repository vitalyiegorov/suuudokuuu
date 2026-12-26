import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { createPlacementResult } from '../../@generic/util/create-placement-result.util.ts';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getMaskValues } from '../../@generic/util/get-mask-values.util.ts';
import { hasSingleBit } from '../../@generic/util/has-single-bit.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';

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
            if (this.blankCounts[unitPosition] === 1 && this.findNakedSingle(this.unitCellIndexes[unitPosition] ?? [])) {
                return true;
            }
        }

        return false;
    }

    private findNakedSingle(cellIndexes: readonly number[]): boolean {
        const { candidateMasks } = this;

        for (const cellIndex of cellIndexes) {
            const mask = candidateMasks[cellIndex] ?? 0;

            if (hasSingleBit(mask)) {
                this.foundCellIndex = cellIndex;
                this.foundMask = mask;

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
                const mask = candidateMasks[cellIndex] ?? 0;

                admittedTwice |= admittedOnce & mask;
                admittedOnce |= mask;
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
                const mask = this.candidateMasks[cellIndex] ?? 0;

                if ((mask & valueMask) !== 0 && mask !== valueMask) {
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
        const cell = getIndexedCell(context.getCells(), foundCellIndex);
        const [value = 0] = getMaskValues(foundMask, context.getValues().length);

        this.steps.push(createPlacementResult(technique, cell, value));
        candidateMasks[foundCellIndex] = 0;

        for (const { unitPosition } of context.geometry.unitPlacesByCellIndex[foundCellIndex] ?? []) {
            this.blankCounts[unitPosition] = (this.blankCounts[unitPosition] ?? 0) - 1;
        }

        for (const peerCellIndex of context.geometry.getPeerCellIndexes(foundCellIndex)) {
            const mask = candidateMasks[peerCellIndex] ?? 0;

            if ((mask & foundMask) !== 0) {
                const remainingMask = mask & ~foundMask;

                candidateMasks[peerCellIndex] = remainingMask;
                this.hasContradiction ||= remainingMask === 0;
            }
        }
    }

    static canPlay(technique: SolutionTechniqueEnum): boolean {
        return SinglesRunner.finders.has(technique);
    }
}
