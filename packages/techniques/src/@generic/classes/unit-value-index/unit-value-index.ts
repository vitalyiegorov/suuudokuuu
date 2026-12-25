import { getMaskPositions } from '../../utils/get-mask-positions.util';
import { getValueBit } from '../../utils/get-value-bit.util';

import type { CandidateUnitInterface } from '../../interfaces/candidate-unit.interface';
import type { UnitValueEntryInterface } from '../../interfaces/unit-value-entry.interface';
import type { CandidateUnitTypeType } from '../../types/candidate-unit-type.type';
import type { LineType } from '../../types/line.type';
import type { CandidateContext } from '../candidate-context/candidate-context';

const createUnitPositions = (units: readonly CandidateUnitInterface[], types: readonly CandidateUnitTypeType[]): number[] =>
    units.flatMap((unit, unitPosition) => (types.includes(unit.type) ? [unitPosition] : []));

export class UnitValueIndex {
    readonly units: readonly CandidateUnitInterface[];
    readonly candidateMasks: Uint16Array;
    readonly maxGroupSpan: number;
    readonly groupSpanMasks: Readonly<Record<LineType, readonly number[]>>;
    readonly lineUnitPositions: readonly number[];
    readonly groupUnitPositions: readonly number[];

    private readonly valueSlotCount: number;
    private readonly positionMasks: Uint16Array;
    private readonly entriesByUnitValue: (UnitValueEntryInterface | undefined)[];
    private readonly rowUnitPositions: readonly number[];
    private readonly columnUnitPositions: readonly number[];

    constructor(context: CandidateContext) {
        const units = context.getUnits();

        this.units = units;
        this.valueSlotCount = context.getValues().length + 1;
        this.maxGroupSpan = context.geometry.maxGroupSpan;
        this.groupSpanMasks = context.geometry.groupSpanMasks;
        this.candidateMasks = new Uint16Array(context.geometry.cellCount);
        this.positionMasks = new Uint16Array(units.length * this.valueSlotCount);
        this.entriesByUnitValue = new Array<UnitValueEntryInterface | undefined>(this.positionMasks.length);
        this.lineUnitPositions = createUnitPositions(units, ['row', 'column']);
        this.groupUnitPositions = createUnitPositions(units, ['group']);
        this.rowUnitPositions = createUnitPositions(units, ['row']);
        this.columnUnitPositions = createUnitPositions(units, ['column']);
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

    getLineUnitPositions(lineType: LineType): readonly number[] {
        return lineType === 'row' ? this.rowUnitPositions : this.columnUnitPositions;
    }

    getLineUnitPosition(lineType: LineType, lineIndex: number): number {
        return this.getLineUnitPositions(lineType)[lineIndex];
    }

    private createEntry(cells: CandidateUnitInterface['cells'], positionMask: number): UnitValueEntryInterface {
        const positions = getMaskPositions(positionMask);

        return { cells: positions.map(position => cells[position]), positions };
    }

    private fillMasks(context: CandidateContext): void {
        const { unitPlacesByCellIndex } = context.geometry;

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
