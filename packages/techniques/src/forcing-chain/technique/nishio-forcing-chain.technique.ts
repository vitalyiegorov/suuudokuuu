import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getMaskValues } from '../../@generic/util/get-mask-values.util.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';
import { AbstractForcingChainTechnique } from '../class/abstract-forcing-chain-technique.class.ts';
import { HypothesisPathTracer } from '../class/hypothesis-path-tracer.class.ts';
import { FORCING_CHAIN_MIN_CELLS } from '../constant/forcing-chain-min-cells.constant.ts';
import { getHypothesisReasonCells } from '../util/get-hypothesis-reason-cells.util.ts';
import { hasForcingChainScanBudget } from '../util/has-forcing-chain-scan-budget.util.ts';
import { propagateForScan } from '../util/propagate-for-scan.util.ts';

import type { ForcingChainScanInterface } from '../interface/forcing-chain-scan.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export class NishioForcingChainTechnique extends AbstractForcingChainTechnique {
    readonly technique = SolutionTechniqueEnum.NishioForcingChain;

    protected collectResults(scan: ForcingChainScanInterface): void {
        const board = scan.propagator.getBoard();

        for (const [cellIndex, cell] of board.cells.entries()) {
            const isScannableCell = this.isScannableCell(scan, cell);

            if (isScannableCell && !this.collectCellResults(scan, cellIndex)) {
                return;
            }
        }
    }

    private isScannableCell(scan: ForcingChainScanInterface, cell: CellInterface): boolean {
        return !isDefined(scan.scope.directTarget) || isSameCell(cell, scan.scope.directTarget.cell);
    }

    private collectCellResults(scan: ForcingChainScanInterface, cellIndex: number): boolean {
        const board = scan.propagator.getBoard();
        const values = getMaskValues(board.candidateMasks[cellIndex] ?? 0, board.valueCount).filter(value =>
            scan.scope.eliminationValues.includes(value)
        );

        for (const value of values) {
            if (!hasForcingChainScanBudget(scan, 1)) {
                scan.context.markSearchCapped();

                return false;
            }

            if (!this.collectContradictionResult(scan, cellIndex, value)) {
                return false;
            }
        }

        return true;
    }

    private collectContradictionResult(scan: ForcingChainScanInterface, cellIndex: number, value: number): boolean {
        const board = scan.propagator.getBoard();
        const propagation = propagateForScan(scan, cellIndex, value);
        const reasonCells = getHypothesisReasonCells(board, [propagation]);
        const { contradiction } = propagation;

        if (!isDefined(contradiction) || reasonCells.length < FORCING_CHAIN_MIN_CELLS) {
            return true;
        }

        const branches = [
            scan.propagator.createForcingBranch(propagation, contradiction, () =>
                new HypothesisPathTracer(board, propagation).getEliminationPath(propagation.contradictionEliminations)
            )
        ];

        scan.results.push(
            ...createEliminationResults(this.technique, [{ cell: getIndexedCell(board.cells, cellIndex), value }], reasonCells).map(
                result => ({ ...result, chainLength: reasonCells.length, branches })
            )
        );

        return !isDefined(scan.scope.directTarget);
    }
}
