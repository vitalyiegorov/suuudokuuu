import { isDefined } from '@rnw-community/shared';

import { ForcingOutcomeKindEnum } from '../../@generic/enum/forcing-outcome-kind.enum.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getMaskValues } from '../../@generic/util/get-mask-values.util.ts';
import { getPositionBit } from '../../@generic/util/get-position-bit.util.ts';
import { getValueBit } from '../../@generic/util/get-value-bit.util.ts';
import { hasMaskPosition } from '../../@generic/util/has-mask-position.util.ts';
import { hasMaskValue } from '../../@generic/util/has-mask-value.util.ts';
import { hasSingleBit } from '../../@generic/util/has-single-bit.util.ts';
import { HYPOTHESIS_REASON } from '../constant/hypothesis-reason.constant.ts';
import { getPropagationKey } from '../util/get-propagation-key.util.ts';

import { HypothesisPathTracer } from './hypothesis-path-tracer.class.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface.ts';
import type { ForcingBranchInterface } from '../../@generic/interface/forcing-branch.interface.ts';
import type { ForcingContradictionType } from '../../@generic/type/forcing-contradiction.type.ts';
import type { HypothesisBoardInterface } from '../interface/hypothesis-board.interface.ts';
import type { HypothesisPlacementsInterface } from '../interface/hypothesis-placements.interface.ts';
import type { HypothesisPropagationInterface } from '../interface/hypothesis-propagation.interface.ts';
import type { IndexedCandidateInterface } from '../interface/indexed-candidate.interface.ts';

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
            cellIndexes.reduce((mask, cellIndex) => {
                const value = board.cellValues[cellIndex] ?? 0;

                return value === 0 || hasMaskValue(mask, value) ? mask : mask + getValueBit(value);
            }, 0)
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

    createForcingBranch(
        propagation: HypothesisPropagationInterface,
        outcome: ForcingBranchInterface['outcome'],
        getPathCellIndexes: () => number[]
    ): ForcingBranchInterface {
        const { cells } = this.board;
        const getCandidate = (cellIndex: number): CandidateEliminationInterface => ({
            cell: getIndexedCell(cells, cellIndex),
            value: propagation.placedValues[cellIndex] ?? 0
        });
        let implications: CandidateEliminationInterface[] | undefined;

        return {
            assumption: getCandidate(propagation.placedCellIndexes[0] ?? -1),
            get implications(): CandidateEliminationInterface[] {
                implications ??= getPathCellIndexes().slice(1).map(getCandidate);

                return implications;
            },
            outcome
        };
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
        this.pendingReasons = [HYPOTHESIS_REASON.ASSUMPTION];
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
            this.assign(
                this.pendingCellIndexes[pendingIndex] ?? 0,
                this.pendingValues[pendingIndex] ?? 0,
                this.pendingReasons[pendingIndex] ?? HYPOTHESIS_REASON.ASSUMPTION
            );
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

        if (!hasMaskValue(this.masks[cellIndex] ?? 0, value)) {
            const cell = getIndexedCell(this.board.cells, cellIndex);
            this.contradiction = { kind: ForcingOutcomeKindEnum.ASSIGNMENT_CONFLICT, cell, value };
            this.contradictionEliminations = this.getPathTracer().getConflictEliminations(cellIndex, value, reason);

            return;
        }

        this.recordPlacement(cellIndex, value, reason);

        for (const peerIndex of this.board.peerIndexes[cellIndex] ?? []) {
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
        this.changedUnitsMask |= this.unitsMaskByCellIndex[cellIndex] ?? 0;

        for (const unitIndex of this.board.cellUnitIndexes[cellIndex] ?? []) {
            this.unitPlacedMasks[unitIndex] = (this.unitPlacedMasks[unitIndex] ?? 0) | getValueBit(value);
        }
    }

    private removePeerCandidate(peerIndex: number, value: number): boolean {
        if (!hasMaskValue(this.masks[peerIndex] ?? 0, value)) {
            return true;
        }

        const remainingMask = (this.masks[peerIndex] ?? 0) - getValueBit(value);

        this.masks[peerIndex] = remainingMask;
        this.changedUnitsMask |= this.unitsMaskByCellIndex[peerIndex] ?? 0;

        if (remainingMask === 0) {
            this.contradiction = { kind: ForcingOutcomeKindEnum.EMPTY_CELL, cell: getIndexedCell(this.board.cells, peerIndex) };
            this.contradictionEliminations = this.getPathTracer().getEmptyCellEliminations(peerIndex);

            return false;
        }

        if (hasSingleBit(remainingMask)) {
            this.pendingCellIndexes.push(peerIndex);
            this.pendingValues.push(INTEGER_BIT_WIDTH - Math.clz32(remainingMask));
            this.pendingReasons.push(HYPOTHESIS_REASON.NAKED_SINGLE);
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
                    this.setNoPositionContradiction(unitIndex, getMaskValues(this.missingValuesMask, this.board.valueCount)[0] ?? 0);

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
        const placedMask = this.unitPlacedMasks[unitIndex] ?? 0;
        let repeatedMask = 0;
        let admittedMask = 0;

        for (const cellIndex of this.board.unitCellIndexes[unitIndex] ?? []) {
            const mask = masks[cellIndex] ?? 0;

            repeatedMask |= admittedMask & mask;
            admittedMask |= mask;
        }

        this.missingValuesMask = ~(admittedMask | placedMask) & (getPositionBit(this.board.valueCount) - 1);
        this.hiddenSinglesMask = admittedMask & ~repeatedMask & ~placedMask;

        return (this.missingValuesMask | this.hiddenSinglesMask) !== 0;
    }

    private queueUnitHiddenSingles(unitIndex: number): void {
        const cellIndexes = this.board.unitCellIndexes[unitIndex] ?? [];

        for (const value of getMaskValues(this.hiddenSinglesMask, this.board.valueCount)) {
            this.pendingCellIndexes.push(...cellIndexes.filter(cellIndex => hasMaskValue(this.masks[cellIndex] ?? 0, value)));
            this.pendingValues.push(value);
            this.pendingReasons.push(unitIndex);
        }
    }

    private setNoPositionContradiction(unitIndex: number, value: number): void {
        this.contradiction = {
            kind: ForcingOutcomeKindEnum.NO_POSITION,
            unitCells: (this.board.unitCellIndexes[unitIndex] ?? []).map(cellIndex => getIndexedCell(this.board.cells, cellIndex)),
            value
        };
        this.contradictionEliminations = this.getPathTracer().getNoPositionEliminations(unitIndex, value);
    }

    private createPropagation(): HypothesisPropagationInterface {
        const { candidateMasks, cells } = this.board;
        const { masks, placedValues } = this;
        const eliminatedMasks = new Uint16Array(cells.length);

        for (let cellIndex = 0; cellIndex < eliminatedMasks.length; cellIndex += 1) {
            const placedValue = placedValues[cellIndex] ?? 0;

            eliminatedMasks[cellIndex] =
                (candidateMasks[cellIndex] ?? 0) - (masks[cellIndex] ?? 0) - (placedValue > 0 ? getValueBit(placedValue) : 0);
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
