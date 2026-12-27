import { isDefined } from '@rnw-community/shared';

import { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import { ChainLinkEnum } from '../../@generic/enum/chain-link.enum.ts';
import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { compareCells } from '../../@generic/util/compare-cells.util.ts';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util.ts';
import { getUniqueCells } from '../../@generic/util/get-unique-cells.util.ts';
import { AbstractShortestChainTechnique } from '../class/abstract-shortest-chain-technique.class.ts';

import type { ChainCandidateInterface } from '../../@generic/interface/chain-candidate.interface.ts';
import type { ChainNodeInterface } from '../interface/chain-node.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

const X_CHAIN_MIN_CELLS = 4;

const requiresStrongLink = ({ pathLength }: ChainNodeInterface): boolean => pathLength % 2 === 1;

export class XChainTechnique extends AbstractShortestChainTechnique<ChainNodeInterface> {
    readonly technique = SolutionTechniqueEnum.XChain;

    protected override getRoots(context: CandidateContext, value: number): ChainNodeInterface[] {
        return context
            .getBlankCells()
            .filter(cell => context.getCandidates(cell).includes(value))
            .map(cell => ({ cell, pathLength: 1 }));
    }

    protected override createNodeReader(context: CandidateContext, value: number): (node: ChainNodeInterface) => ChainNodeInterface[] {
        const strongNeighborsByCellKey = this.getStrongNeighborsByCellKey(context, value);

        return node => {
            const neighbors = requiresStrongLink(node)
                ? (strongNeighborsByCellKey[CandidateContext.getCellKey(node.cell)] ?? [])
                : this.getWeakNeighbors(context, node.cell, value);

            return neighbors.map(cell => ({ cell, parent: node, pathLength: node.pathLength + 1 }));
        };
    }

    protected override getStateKey(node: ChainNodeInterface): string {
        return `${CandidateContext.getCellKey(node.cell)}:${String(requiresStrongLink(node))}`;
    }

    protected override isChainEnd(node: ChainNodeInterface): boolean {
        return !requiresStrongLink(node) && node.pathLength >= X_CHAIN_MIN_CELLS;
    }

    protected override getChain(path: ChainNodeInterface[], value: number): ChainCandidateInterface[] {
        return path.map(({ cell }, pathIndex) => ({
            cell,
            value,
            ...(pathIndex > 0 && { link: pathIndex % 2 === 1 ? ChainLinkEnum.STRONG : ChainLinkEnum.WEAK })
        }));
    }

    private getWeakNeighbors(context: CandidateContext, cell: CellInterface, value: number): CellInterface[] {
        const neighbors = context.getPeers(cell).filter(peer => context.getCandidates(peer).includes(value));

        neighbors.sort(compareCells);

        return neighbors;
    }

    private getStrongNeighborsByCellKey(context: CandidateContext, value: number): Record<string, CellInterface[]> {
        const neighborsByCellKey: Record<string, CellInterface[]> = {};
        const index = getContextUnitValueIndex(context);

        for (let unitPosition = 0; unitPosition < index.units.length; unitPosition += 1) {
            const { cells } = index.getUnitValueEntry(unitPosition, value);
            const [firstCell, secondCell] = cells;

            if (cells.length === 2 && isDefined(firstCell) && isDefined(secondCell)) {
                this.addStrongNeighbor(neighborsByCellKey, firstCell, secondCell);
                this.addStrongNeighbor(neighborsByCellKey, secondCell, firstCell);
            }
        }

        return neighborsByCellKey;
    }

    private addStrongNeighbor(neighborsByCellKey: Record<string, CellInterface[]>, cell: CellInterface, neighbor: CellInterface): void {
        const cellKey = CandidateContext.getCellKey(cell);

        const neighbors = getUniqueCells([...(neighborsByCellKey[cellKey] ?? []), neighbor]);

        neighbors.sort(compareCells);
        neighborsByCellKey[cellKey] = neighbors;
    }
}
