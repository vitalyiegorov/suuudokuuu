import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { hasMaskValue } from '../../@generic/util/has-mask-value.util';
import { AbstractForcingChainTechnique } from '../class/abstract-forcing-chain-technique.class';
import { propagateForScan } from '../util/propagate-for-scan.util';

import type { ForcingChainScanInterface } from '../interface/forcing-chain-scan.interface';

export class RegionForcingChainTechnique extends AbstractForcingChainTechnique {
    readonly technique = SolutionTechniqueEnum.RegionForcingChain;

    protected collectResults(scan: ForcingChainScanInterface): void {
        const board = scan.propagator.getBoard();

        for (const unitCellIndexes of board.unitCellIndexes) {
            for (let value = 1; value <= board.valueCount; value += 1) {
                if (!this.collectUnitValueResults(scan, unitCellIndexes, value)) {
                    return;
                }
            }
        }
    }

    private collectUnitValueResults(scan: ForcingChainScanInterface, unitCellIndexes: readonly number[], value: number): boolean {
        const positionIndexes = this.getPositionIndexes(scan, unitCellIndexes, value);

        return this.collectBranchResults(scan, positionIndexes.length, branchIndex =>
            propagateForScan(scan, positionIndexes[branchIndex] ?? 0, value)
        );
    }

    private getPositionIndexes(scan: ForcingChainScanInterface, unitCellIndexes: readonly number[], value: number): number[] {
        const board = scan.propagator.getBoard();

        if (unitCellIndexes.some(cellIndex => board.cellValues[cellIndex] === value)) {
            return [];
        }

        return unitCellIndexes.filter(cellIndex => hasMaskValue(board.candidateMasks[cellIndex] ?? 0, value));
    }
}
