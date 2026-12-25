import { getMaskPositions } from '../../utils/get-mask-positions.util';
import { getValueBit } from '../../utils/get-value-bit.util';

import type { CandidateUnitInterface } from '../../interfaces/candidate-unit.interface';
import type { UnitValueEntryInterface } from '../../interfaces/unit-value-entry.interface';
import type { BoardGeometry } from '../board-geometry/board-geometry';
import type { CandidateContext } from '../candidate-context/candidate-context';

export class UnitValueIndex {
    readonly units: readonly CandidateUnitInterface[];
    readonly candidateMasks: Uint16Array;
    readonly geometry: BoardGeometry;

    private readonly valueSlotCount: number;
    private readonly positionMasks: Uint16Array;
    private readonly entriesByUnitValue: (UnitValueEntryInterface | undefined)[];

    constructor(context: CandidateContext) {
        const units = context.getUnits();

        this.units = units;
        this.geometry = context.geometry;
        this.valueSlotCount = context.getValues().length + 1;
        this.candidateMasks = new Uint16Array(this.geometry.cellCount);
        this.positionMasks = new Uint16Array(units.length * this.valueSlotCount);
        this.entriesByUnitValue = new Array<UnitValueEntryInterface | undefined>(this.positionMasks.length);
        this.fillMasks(context);
    }

    getPositionMask(unitPosition: number, value: number): number {
        return this.positionMasks[unitPosition * this.valueSlotCount + value];
    }

    getUnitValueEntry(unitPosition: number, value: number): UnitValueEntryInterface {
        const slot = unitPosition * this.valueSlotCount + value;
        const { cells } = this.units[unitPosition];

        this.entriesByUnitValue[slot] ??= this.createEntry(cells, this.positionMasks[slot]);

        return this.entriesByUnitValue[slot];
    }

    private createEntry(cells: CandidateUnitInterface['cells'], positionMask: number): UnitValueEntryInterface {
        const positions = getMaskPositions(positionMask);

        return { cells: positions.map(position => cells[position]), positions };
    }

    private fillMasks(context: CandidateContext): void {
        const { unitPlacesByCellIndex } = this.geometry;

        context.getCells().forEach((cell, cellIndex) => {
            for (const value of context.getCandidates(cell)) {
                /* oxlint-disable no-bitwise -- marks the candidate in the cell and in each of its units */
                this.candidateMasks[cellIndex] |= getValueBit(value);

                for (const { positionBit, unitPosition } of unitPlacesByCellIndex[cellIndex]) {
                    this.positionMasks[unitPosition * this.valueSlotCount + value] |= positionBit;
                }
                /* oxlint-enable no-bitwise */
            }
        });
    }
}
