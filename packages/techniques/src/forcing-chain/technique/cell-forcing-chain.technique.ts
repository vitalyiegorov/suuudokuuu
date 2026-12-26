import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { getMaskValues } from '../../@generic/util/get-mask-values.util';
import { AbstractForcingChainTechnique } from '../class/abstract-forcing-chain-technique.class';
import { propagateForScan } from '../util/propagate-for-scan.util';

import type { ForcingChainScanInterface } from '../interface/forcing-chain-scan.interface';

export class CellForcingChainTechnique extends AbstractForcingChainTechnique {
    readonly technique = SolutionTechniqueEnum.CellForcingChain;

    protected collectResults(scan: ForcingChainScanInterface): void {
        const board = scan.propagator.getBoard();

        for (let cellIndex = 0; cellIndex < board.cells.length; cellIndex += 1) {
            if (!this.collectCellResults(scan, cellIndex)) {
                return;
            }
        }
    }

    private collectCellResults(scan: ForcingChainScanInterface, cellIndex: number): boolean {
        const board = scan.propagator.getBoard();
        const values = getMaskValues(board.candidateMasks[cellIndex] ?? 0, board.valueCount);

        return this.collectBranchResults(scan, values.length, branchIndex => propagateForScan(scan, cellIndex, values[branchIndex] ?? 0));
    }
}
