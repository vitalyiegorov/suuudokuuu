import { isDefined } from '@rnw-community/shared';

import { ASSUMPTION_REASON, NAKED_SINGLE_REASON } from '../../constants/hypothesis-reason.constant';
import { ForcingOutcomeKindEnum } from '../../enums/forcing-outcome-kind.enum';
import { getMaskValues } from '../../utils/get-mask-values.util';
import { getPositionBit } from '../../utils/get-position-bit.util';
import { getPropagationKey } from '../../utils/get-propagation-key.util';
import { getValueBit } from '../../utils/get-value-bit.util';
import { hasMaskPosition } from '../../utils/has-mask-position.util';
import { hasMaskValue } from '../../utils/has-mask-value.util';
import { HypothesisPathTracer } from '../hypothesis-path-tracer/hypothesis-path-tracer';

import type { HypothesisBoardInterface } from '../../interfaces/hypothesis-board.interface';
import type { HypothesisPlacementsInterface } from '../../interfaces/hypothesis-placements.interface';
import type { HypothesisPropagationInterface } from '../../interfaces/hypothesis-propagation.interface';
import type { IndexedCandidateInterface } from '../../interfaces/indexed-candidate.interface';
import type { ForcingContradictionType } from '../../types/forcing-outcome.type';
import type { CandidateContext } from '../candidate-context/candidate-context';

const INTEGER_BIT_WIDTH = 32;

export class HypothesisPropagator {
    private readonly propagations = new Map<number, HypothesisPropagationInterface>();
    private masks: Uint16Array = new Uint16Array();
    private placedValues = new Int8Array();
    private unitPlacedMasks: number[];
    private changedUnitsMask = 0;
    private missingValuesMask = 0;
    private hiddenSinglesMask = 0;
    private placedCellIndexes: number[] = [];
    private placementOrders = new Int8Array();
    private placementReasons: number[] = [];
    private pendingCellIndexes: number[] = [];
    private pendingValues: number[] = [];
    private pendingReasons: number[] = [];
    private contradiction: ForcingContradictionType | null = null;
    private contradictionEliminations: IndexedCandidateInterface[] = [];

    private readonly unitsMaskByCellIndex: readonly number[];
    private readonly initialUnitPlacedMasks: readonly number[];
    private readonly initialUnitsMask: number;

    constructor(private readonly board: HypothesisBoardInterface) {
        this.unitsMaskByCellIndex = board.cellUnitIndexes.map(unitIndexes =>
            unitIndexes.reduce((mask, unitIndex) => mask + getPositionBit(unitIndex), 0)
        );
        this.initialUnitPlacedMasks = board.unitCellIndexes.map(cellIndexes =>
            cellIndexes.reduce(
                (mask, cellIndex) =>
                    board.cellValues[cellIndex] === 0 || hasMaskValue(mask, board.cellValues[cellIndex])
                        ? mask
                        : mask + getValueBit(board.cellValues[cellIndex]),
                0
            )
        );
        this.masks = board.candidateMasks;
        this.unitPlacedMasks = [...this.initialUnitPlacedMasks];
        this.initialUnitsMask = board.unitCellIndexes.reduce(
            (mask, _, unitIndex) => mask + (this.scanUnit(unitIndex) ? getPositionBit(unitIndex) : 0),
            0
        );
    }

    getBoard(): HypothesisBoardInterface {
        return this.board;
    }

    propagate(cellIndex: number, value: number): HypothesisPropagationInterface {
        const propagationKey = getPropagationKey(this.board, cellIndex, value);
        const cachedPropagation = this.propagations.get(propagationKey);

        if (isDefined(cachedPropagation)) {
            return cachedPropagation;
        }

        this.resetPropagation(cellIndex, value);

        let isProgressing = true;

        while (isProgressing) {
            isProgressing = this.drainPendingAssignments() && this.queueHiddenSingles();
        }

        const propagation = this.createPropagation();

        this.propagations.set(propagationKey, propagation);

        return propagation;
    }

    private resetPropagation(cellIndex: number, value: number): void {
        this.masks = Uint16Array.from(this.board.candidateMasks);
        this.placedValues = new Int8Array(this.board.cells.length);
        this.placedCellIndexes = [];
        this.placementOrders = new Int8Array(this.board.cells.length);
        this.placementReasons = [];
        this.pendingCellIndexes = [cellIndex];
        this.pendingValues = [value];
        this.pendingReasons = [ASSUMPTION_REASON];
        this.unitPlacedMasks = [...this.initialUnitPlacedMasks];
        this.changedUnitsMask = this.initialUnitsMask;
        this.contradiction = null;
        this.contradictionEliminations = [];
    }

    private getPlacements(): HypothesisPlacementsInterface {
        return {
            placedValues: this.placedValues,
            placedCellIndexes: this.placedCellIndexes,
            placementOrders: this.placementOrders,
            placementReasons: this.placementReasons
        };
    }

    private getPathTracer(): HypothesisPathTracer {
        return new HypothesisPathTracer(this.board, this.getPlacements());
    }

    private drainPendingAssignments(): boolean {
        let pendingIndex = 0;

        while (pendingIndex < this.pendingCellIndexes.length && !isDefined(this.contradiction)) {
            this.assign(this.pendingCellIndexes[pendingIndex], this.pendingValues[pendingIndex], this.pendingReasons[pendingIndex]);
            pendingIndex += 1;
        }

        this.pendingCellIndexes = [];
        this.pendingValues = [];
        this.pendingReasons = [];

        return !isDefined(this.contradiction);
    }

    private assign(cellIndex: number, value: number, reason: number): void {
        if (this.placedValues[cellIndex] === value) {
            return;
        }

        if (!hasMaskValue(this.masks[cellIndex], value)) {
            this.contradiction = { kind: ForcingOutcomeKindEnum.ASSIGNMENT_CONFLICT, cell: this.board.cells[cellIndex], value };
            this.contradictionEliminations = this.getPathTracer().getConflictEliminations(cellIndex, value, reason);

            return;
        }

        this.recordPlacement(cellIndex, value, reason);

        for (const peerIndex of this.board.peerIndexes[cellIndex]) {
            if (!this.removePeerCandidate(peerIndex, value)) {
                return;
            }
        }
    }

    private recordPlacement(cellIndex: number, value: number, reason: number): void {
        this.placedValues[cellIndex] = value;
        this.placedCellIndexes.push(cellIndex);
        this.placementOrders[cellIndex] = this.placedCellIndexes.length;
        this.placementReasons.push(reason);
        this.masks[cellIndex] = 0;
        /* oxlint-disable no-bitwise -- marks the units of the cell for the next scan and records the value as placed in them */
        this.changedUnitsMask |= this.unitsMaskByCellIndex[cellIndex];

        for (const unitIndex of this.board.cellUnitIndexes[cellIndex]) {
            this.unitPlacedMasks[unitIndex] |= getValueBit(value);
        }
        /* oxlint-enable no-bitwise */
    }

    private removePeerCandidate(peerIndex: number, value: number): boolean {
        if (!hasMaskValue(this.masks[peerIndex], value)) {
            return true;
        }

        this.masks[peerIndex] -= getValueBit(value);
        // oxlint-disable-next-line no-bitwise -- marks the units that lost a candidate for the next hidden single scan
        this.changedUnitsMask |= this.unitsMaskByCellIndex[peerIndex];

        if (this.masks[peerIndex] === 0) {
            this.contradiction = { kind: ForcingOutcomeKindEnum.EMPTY_CELL, cell: this.board.cells[peerIndex] };
            this.contradictionEliminations = this.getPathTracer().getEmptyCellEliminations(peerIndex);

            return false;
        }

        const singleValue = INTEGER_BIT_WIDTH - Math.clz32(this.masks[peerIndex]);

        if (this.masks[peerIndex] === getValueBit(singleValue)) {
            this.pendingCellIndexes.push(peerIndex);
            this.pendingValues.push(singleValue);
            this.pendingReasons.push(NAKED_SINGLE_REASON);
        }

        return true;
    }

    private queueHiddenSingles(): boolean {
        const { unitCellIndexes } = this.board;
        const { changedUnitsMask } = this;
        let hasQueuedAssignments = false;

        this.changedUnitsMask = 0;

        for (let unitIndex = 0; unitIndex < unitCellIndexes.length; unitIndex += 1) {
            if (hasMaskPosition(changedUnitsMask, unitIndex) && this.scanUnit(unitIndex)) {
                if (this.missingValuesMask !== 0) {
                    this.setNoPositionContradiction(unitIndex, getMaskValues(this.missingValuesMask, this.board.valueCount)[0]);

                    return false;
                }

                this.queueUnitHiddenSingles(unitIndex);
                hasQueuedAssignments = true;
            }
        }

        return hasQueuedAssignments;
    }

    private scanUnit(unitIndex: number): boolean {
        const { masks } = this;
        const placedMask = this.unitPlacedMasks[unitIndex];
        let repeatedMask = 0;
        let admittedMask = 0;

        /* oxlint-disable no-bitwise -- splits the values still to place into those admitted once, more than once and nowhere */
        for (const cellIndex of this.board.unitCellIndexes[unitIndex]) {
            const mask = masks[cellIndex];

            repeatedMask |= admittedMask & mask;
            admittedMask |= mask;
        }

        this.missingValuesMask = ~(admittedMask | placedMask) & (getPositionBit(this.board.valueCount) - 1);
        this.hiddenSinglesMask = admittedMask & ~repeatedMask & ~placedMask;

        return (this.missingValuesMask | this.hiddenSinglesMask) !== 0;
        /* oxlint-enable no-bitwise */
    }

    private queueUnitHiddenSingles(unitIndex: number): void {
        for (const value of getMaskValues(this.hiddenSinglesMask, this.board.valueCount)) {
            this.pendingCellIndexes.push(
                ...this.board.unitCellIndexes[unitIndex].filter(cellIndex => hasMaskValue(this.masks[cellIndex], value))
            );
            this.pendingValues.push(value);
            this.pendingReasons.push(unitIndex);
        }
    }

    private setNoPositionContradiction(unitIndex: number, value: number): void {
        this.contradiction = {
            kind: ForcingOutcomeKindEnum.NO_POSITION,
            unitCells: this.board.unitCellIndexes[unitIndex].map(cellIndex => this.board.cells[cellIndex]),
            value
        };
        this.contradictionEliminations = this.getPathTracer().getNoPositionEliminations(unitIndex, value);
    }

    private createPropagation(): HypothesisPropagationInterface {
        const eliminatedMasks = new Uint16Array(this.board.cells.length);

        for (let cellIndex = 0; cellIndex < eliminatedMasks.length; cellIndex += 1) {
            const placedValue = this.placedValues[cellIndex];

            eliminatedMasks[cellIndex] =
                this.board.candidateMasks[cellIndex] - this.masks[cellIndex] - (placedValue > 0 ? getValueBit(placedValue) : 0);
        }

        return {
            ...this.getPlacements(),
            hasContradiction: isDefined(this.contradiction),
            eliminatedMasks,
            contradictionEliminations: this.contradictionEliminations,
            ...(isDefined(this.contradiction) && { contradiction: this.contradiction })
        };
    }

    static fromContext(context: CandidateContext): HypothesisPropagator {
        const cells = context.getCells();
        const { cellIndexes, unitDescriptors, unitPlacesByCellIndex, values } = context.geometry;

        return new HypothesisPropagator({
            cells,
            cellValues: cells.map(cell => (context.isBlankCell(cell) ? 0 : cell.value)),
            candidateMasks: Uint16Array.from(cells, cell =>
                context
                    .getCandidates(cell)
                    .reduce((mask, candidate) => (hasMaskValue(mask, candidate) ? mask : mask + getValueBit(candidate)), 0)
            ),
            peerIndexes: cellIndexes.map(cellIndex => context.geometry.getPeerCellIndexes(cellIndex)),
            unitCellIndexes: unitDescriptors.map(unitDescriptor => unitDescriptor.cellIndexes),
            cellUnitIndexes: unitPlacesByCellIndex.map(unitPlaces => unitPlaces.map(({ unitPosition }) => unitPosition)),
            valueCount: values.length
        });
    }
}
