import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { getMaskValues } from '../../@generic/util/get-mask-values.util.ts';
import { AbstractForcingChainTechnique } from '../class/abstract-forcing-chain-technique.class.ts';
import { propagateForScan } from '../util/propagate-for-scan.util.ts';

import type { ForcingChainScanInterface } from '../interface/forcing-chain-scan.interface.ts';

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

        return this.collectBranchResults(scan, getMaskValues(board.candidateMasks[cellIndex] ?? 0, board.valueCount), value =>
            propagateForScan(scan, cellIndex, value)
        );
    }
}
