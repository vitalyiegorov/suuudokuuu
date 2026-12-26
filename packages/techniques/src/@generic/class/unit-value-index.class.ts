import { getIndexedCell } from '../util/get-indexed-cell.util.ts';
import { getMaskPositions } from '../util/get-mask-positions.util.ts';
import { getValueBit } from '../util/get-value-bit.util.ts';

import type { CandidateUnitInterface } from '../interface/candidate-unit.interface.ts';
import type { UnitValueEntryInterface } from '../interface/unit-value-entry.interface.ts';
import type { BoardGeometry } from './board-geometry.class.ts';
import type { CandidateContext } from './candidate-context.class.ts';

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
        return this.positionMasks[unitPosition * this.valueSlotCount + value] ?? 0;
    }

    getUnitValueEntry(unitPosition: number, value: number): UnitValueEntryInterface {
        const slot = unitPosition * this.valueSlotCount + value;
        this.entriesByUnitValue[slot] ??= this.createEntry(this.units[unitPosition]?.cells ?? [], this.positionMasks[slot] ?? 0);

        return this.entriesByUnitValue[slot];
    }

    private createEntry(cells: CandidateUnitInterface['cells'], positionMask: number): UnitValueEntryInterface {
        const positions = getMaskPositions(positionMask);

        return { cells: positions.map(position => getIndexedCell(cells, position)), positions };
    }

    private fillMasks(context: CandidateContext): void {
        const { unitPlacesByCellIndex } = this.geometry;
        const { positionMasks, valueSlotCount } = this;

        context.getCells().forEach((cell, cellIndex) => {
            const unitPlaces = unitPlacesByCellIndex[cellIndex] ?? [];
            let candidateMask = 0;

            for (const value of context.getCandidates(cell)) {
                candidateMask |= getValueBit(value);

                for (const { positionBit, unitPosition } of unitPlaces) {
                    const slot = unitPosition * valueSlotCount + value;

                    positionMasks[slot] = (positionMasks[slot] ?? 0) | positionBit;
                }
            }

            this.candidateMasks[cellIndex] = candidateMask;
        });
    }
}
