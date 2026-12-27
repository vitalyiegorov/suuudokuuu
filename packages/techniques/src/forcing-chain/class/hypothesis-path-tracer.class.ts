import { isDefined } from '@rnw-community/shared';

import { getMaskValues } from '../../@generic/util/get-mask-values.util.ts';
import { getValueBit } from '../../@generic/util/get-value-bit.util.ts';
import { hasMaskValue } from '../../@generic/util/has-mask-value.util.ts';
import { HYPOTHESIS_REASON } from '../constant/hypothesis-reason.constant.ts';

import type { HypothesisBoardInterface } from '../interface/hypothesis-board.interface.ts';
import type { HypothesisPlacementsInterface } from '../interface/hypothesis-placements.interface.ts';
import type { IndexedCandidateInterface } from '../interface/indexed-candidate.interface.ts';

const NO_CELL = -1;
const NO_LOCKED_ORDER = -1;

interface ReplayStateInterface {
    readonly masks: Uint16Array;
    readonly values: Int8Array;
}

export class HypothesisPathTracer {
    private readonly replayMasks: Uint16Array;
    private readonly replayValues: Int8Array;

    constructor(
        private readonly board: HypothesisBoardInterface,
        private readonly placements: HypothesisPlacementsInterface
    ) {
        this.replayMasks = new Uint16Array(board.cells.length);
        this.replayValues = new Int8Array(board.cells.length);
    }

    getEmptyCellEliminations(cellIndex: number): IndexedCandidateInterface[] {
        return this.getNakedSingleEliminations(cellIndex, 0);
    }

    getNoPositionEliminations(unitIndex: number, value: number): IndexedCandidateInterface[] {
        return this.getHiddenSingleEliminations(unitIndex, NO_CELL, value);
    }

    getConflictEliminations(cellIndex: number, value: number, reason: number): IndexedCandidateInterface[] {
        return [{ cellIndex, value }, ...this.getAssignmentEliminations(cellIndex, value, reason)];
    }

    getEliminationPath(eliminations: IndexedCandidateInterface[]): number[] {
        const bound = this.placements.placedCellIndexes.length;
        const causes = eliminations.map(elimination => this.getEliminationCause(elimination, bound));

        return this.getMinimalPath(this.getAncestorOrders(causes), eliminations, NO_LOCKED_ORDER);
    }

    getPlacementPath(cellIndex: number): number[] {
        const order = (this.placements.placementOrders[cellIndex] ?? 0) - 1;

        return this.getMinimalPath(this.getAncestorOrders([order]), [], order);
    }

    private getAncestorOrders(causes: number[]): number[] {
        const isNeededByOrder = new Uint8Array(this.placements.placedCellIndexes.length);
        const pendingOrders = [0, ...causes];

        for (const order of pendingOrders) {
            if (isNeededByOrder[order] === 0) {
                isNeededByOrder[order] = 1;
                pendingOrders.push(...this.getPlacementCauses(order));
            }
        }

        const neededOrders: number[] = [];

        isNeededByOrder.forEach((isNeeded, order) => {
            if (isNeeded === 1) {
                neededOrders.push(order);
            }
        });

        return neededOrders;
    }

    private getMinimalPath(orders: number[], eliminations: IndexedCandidateInterface[], lockedOrder: number): number[] {
        const prefixes = this.replayPrefixes(orders);
        let keptOrders = orders;

        for (let orderIndex = orders.length - 1; orderIndex > 0; orderIndex -= 1) {
            const laterOrders = keptOrders.slice(orderIndex + 1);
            const prefix = prefixes[orderIndex - 1];

            if (orders[orderIndex] !== lockedOrder && isDefined(prefix) && this.isValidContinuation(prefix, laterOrders, eliminations)) {
                keptOrders = [...orders.slice(0, orderIndex), ...laterOrders];
            }
        }

        return keptOrders.map(order => this.placements.placedCellIndexes[order] ?? NO_CELL);
    }

    private replayPrefixes(orders: number[]): ReplayStateInterface[] {
        const prefixes: ReplayStateInterface[] = [];

        this.replayMasks.set(this.board.candidateMasks);
        this.replayValues.fill(0);

        for (const [pathIndex, order] of orders.entries()) {
            if (!this.replayOrder(order, pathIndex === 0)) {
                return prefixes;
            }

            prefixes.push({ masks: this.replayMasks.slice(), values: this.replayValues.slice() });
        }

        return prefixes;
    }

    private isValidContinuation(prefix: ReplayStateInterface, orders: number[], eliminations: IndexedCandidateInterface[]): boolean {
        this.replayMasks.set(prefix.masks);
        this.replayValues.set(prefix.values);

        return (
            orders.every(order => this.replayOrder(order, false)) &&
            eliminations.every(
                elimination =>
                    this.replayValues[elimination.cellIndex] !== elimination.value &&
                    !hasMaskValue(this.replayMasks[elimination.cellIndex] ?? 0, elimination.value)
            )
        );
    }

    private replayOrder(order: number, isAssumption: boolean): boolean {
        const cellIndex = this.placements.placedCellIndexes[order] ?? NO_CELL;
        const value = this.placements.placedValues[cellIndex] ?? 0;
        const isForced = isAssumption || this.isReplayForced(cellIndex, value);

        if (isForced) {
            this.replayPlacement(cellIndex, value);
        }

        return isForced;
    }

    private isReplayForced(cellIndex: number, value: number): boolean {
        const mask = this.replayMasks[cellIndex] ?? 0;

        if (mask === getValueBit(value)) {
            return true;
        }

        return (
            hasMaskValue(mask, value) &&
            (this.board.cellUnitIndexes[cellIndex] ?? []).some(unitIndex =>
                (this.board.unitCellIndexes[unitIndex] ?? []).every(
                    unitCellIndex =>
                        unitCellIndex === cellIndex ||
                        (this.replayValues[unitCellIndex] !== value && !hasMaskValue(this.replayMasks[unitCellIndex] ?? 0, value))
                )
            )
        );
    }

    private replayPlacement(cellIndex: number, value: number): void {
        this.replayValues[cellIndex] = value;
        this.replayMasks[cellIndex] = 0;

        for (const peerIndex of this.board.peerIndexes[cellIndex] ?? []) {
            const mask = this.replayMasks[peerIndex] ?? 0;

            if (hasMaskValue(mask, value)) {
                this.replayMasks[peerIndex] = mask - getValueBit(value);
            }
        }
    }

    private getEliminationCause(elimination: IndexedCandidateInterface, bound: number): number {
        const { placedValues, placementOrders } = this.placements;
        const ownOrder = (placementOrders[elimination.cellIndex] ?? 0) - 1;
        let cause = (placedValues[elimination.cellIndex] ?? 0) > 0 && ownOrder < bound ? ownOrder : bound;

        for (const peerIndex of this.board.peerIndexes[elimination.cellIndex] ?? []) {
            const peerOrder = (placementOrders[peerIndex] ?? 0) - 1;

            if (placedValues[peerIndex] === elimination.value && peerOrder < cause) {
                cause = peerOrder;
            }
        }

        return cause;
    }

    private getPlacementCauses(order: number): number[] {
        const cellIndex = this.placements.placedCellIndexes[order] ?? NO_CELL;
        const value = this.placements.placedValues[cellIndex] ?? 0;
        const reason = this.placements.placementReasons[order] ?? HYPOTHESIS_REASON.ASSUMPTION;

        return this.getAssignmentEliminations(cellIndex, value, reason).map(elimination => this.getEliminationCause(elimination, order));
    }

    private getAssignmentEliminations(cellIndex: number, value: number, reason: number): IndexedCandidateInterface[] {
        if (reason === HYPOTHESIS_REASON.ASSUMPTION) {
            return [];
        }

        if (reason === HYPOTHESIS_REASON.NAKED_SINGLE) {
            return this.getNakedSingleEliminations(cellIndex, value);
        }

        return this.getHiddenSingleEliminations(reason, cellIndex, value);
    }

    private getNakedSingleEliminations(cellIndex: number, value: number): IndexedCandidateInterface[] {
        return getMaskValues(this.board.candidateMasks[cellIndex] ?? 0, this.board.valueCount)
            .filter(candidate => candidate !== value)
            .map(candidate => ({ cellIndex, value: candidate }));
    }

    private getHiddenSingleEliminations(unitIndex: number, placedCellIndex: number, value: number): IndexedCandidateInterface[] {
        return (this.board.unitCellIndexes[unitIndex] ?? [])
            .filter(cellIndex => cellIndex !== placedCellIndex && hasMaskValue(this.board.candidateMasks[cellIndex] ?? 0, value))
            .map(cellIndex => ({ cellIndex, value }));
    }
}
