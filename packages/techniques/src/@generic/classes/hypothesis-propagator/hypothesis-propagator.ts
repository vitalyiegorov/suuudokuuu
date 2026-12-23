import { isDefined } from '@rnw-community/shared';

import { ASSUMPTION_REASON, NAKED_SINGLE_REASON } from '../../constants/hypothesis-reason.constant';
import { ForcingOutcomeKindEnum } from '../../enums/forcing-outcome-kind.enum';
import { getPropagationKey } from '../../utils/get-propagation-key.util';
import { getValueBit } from '../../utils/get-value-bit.util';
import { hasMaskValue } from '../../utils/has-mask-value.util';
import { HypothesisPathTracer } from '../hypothesis-path-tracer/hypothesis-path-tracer';

import type { HypothesisBoardInterface } from '../../interfaces/hypothesis-board.interface';
import type { HypothesisPlacementsInterface } from '../../interfaces/hypothesis-placements.interface';
import type { HypothesisPropagationInterface } from '../../interfaces/hypothesis-propagation.interface';
import type { IndexedCandidateInterface } from '../../interfaces/indexed-candidate.interface';
import type { ForcingContradictionType } from '../../types/forcing-outcome.type';
import type { CandidateContext } from '../candidate-context/candidate-context';

const NO_HIDDEN_SINGLE_POSITION = -1;
const CONTRADICTION_POSITION = -2;
const INTEGER_BIT_WIDTH = 32;

export class HypothesisPropagator {
    private readonly propagations = new Map<number, HypothesisPropagationInterface>();
    private masks = new Uint16Array();
    private placedValues = new Int8Array();
    private placedCellIndexes: number[] = [];
    private placementOrders = new Int8Array();
    private placementReasons: number[] = [];
    private pendingCellIndexes: number[] = [];
    private pendingValues: number[] = [];
    private pendingReasons: number[] = [];
    private contradiction: ForcingContradictionType | null = null;
    private contradictionEliminations: IndexedCandidateInterface[] = [];

    constructor(private readonly board: HypothesisBoardInterface) {}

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

        this.placedValues[cellIndex] = value;
        this.placedCellIndexes.push(cellIndex);
        this.placementOrders[cellIndex] = this.placedCellIndexes.length;
        this.placementReasons.push(reason);
        this.masks[cellIndex] = 0;

        for (const peerIndex of this.board.peerIndexes[cellIndex]) {
            if (!this.removePeerCandidate(peerIndex, value)) {
                return;
            }
        }
    }

    private removePeerCandidate(peerIndex: number, value: number): boolean {
        if (!hasMaskValue(this.masks[peerIndex], value)) {
            return true;
        }

        this.masks[peerIndex] -= getValueBit(value);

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
        const { unitCellIndexes, valueCount } = this.board;
        let hasQueuedAssignments = false;

        for (let unitIndex = 0; unitIndex < unitCellIndexes.length; unitIndex += 1) {
            for (let value = 1; value <= valueCount; value += 1) {
                hasQueuedAssignments = this.queueUnitHiddenSingle(unitIndex, value) || hasQueuedAssignments;

                if (isDefined(this.contradiction)) {
                    return hasQueuedAssignments;
                }
            }
        }

        return hasQueuedAssignments;
    }

    private queueUnitHiddenSingle(unitIndex: number, value: number): boolean {
        const unitCellIndexes = this.board.unitCellIndexes[unitIndex];
        const positionIndex = this.getUnitHiddenSinglePosition(unitCellIndexes, value);

        if (positionIndex === CONTRADICTION_POSITION) {
            this.contradiction = {
                kind: ForcingOutcomeKindEnum.NO_POSITION,
                unitCells: unitCellIndexes.map(cellIndex => this.board.cells[cellIndex]),
                value
            };
            this.contradictionEliminations = this.getPathTracer().getNoPositionEliminations(unitIndex, value);

            return false;
        }

        if (positionIndex === NO_HIDDEN_SINGLE_POSITION) {
            return false;
        }

        this.pendingCellIndexes.push(positionIndex);
        this.pendingValues.push(value);
        this.pendingReasons.push(unitIndex);

        return true;
    }

    private getUnitHiddenSinglePosition(unitCellIndexes: readonly number[], value: number): number {
        const { cellValues } = this.board;
        const { masks, placedValues } = this;
        let singlePositionIndex = CONTRADICTION_POSITION;

        for (const cellIndex of unitCellIndexes) {
            if (cellValues[cellIndex] === value || placedValues[cellIndex] === value) {
                return NO_HIDDEN_SINGLE_POSITION;
            }

            if (hasMaskValue(masks[cellIndex], value)) {
                if (singlePositionIndex !== CONTRADICTION_POSITION) {
                    return NO_HIDDEN_SINGLE_POSITION;
                }

                singlePositionIndex = cellIndex;
            }
        }

        return singlePositionIndex;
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
        const valueCount = context.getValues().length;
        const unitCellIndexes = context.getUnits().map(unit => unit.cells.map(unitCell => unitCell.y * valueCount + unitCell.x));

        return new HypothesisPropagator({
            cells,
            cellValues: cells.map(cell => (context.isBlankCell(cell) ? 0 : cell.value)),
            candidateMasks: Uint16Array.from(cells, cell =>
                context
                    .getCandidates(cell)
                    .reduce((mask, candidate) => (hasMaskValue(mask, candidate) ? mask : mask + getValueBit(candidate)), 0)
            ),
            peerIndexes: cells.map(cell => context.getPeers(cell).map(peer => peer.y * valueCount + peer.x)),
            unitCellIndexes,
            cellUnitIndexes: cells.map((_, cellIndex) =>
                unitCellIndexes.flatMap((unitCells, unitIndex) => (unitCells.includes(cellIndex) ? [unitIndex] : []))
            ),
            valueCount
        });
    }
}
