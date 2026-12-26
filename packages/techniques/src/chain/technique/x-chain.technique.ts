import { isDefined } from '@rnw-community/shared';

import { CandidateContext } from '../../@generic/class/candidate-context.class';
import { ChainLinkEnum } from '../../@generic/enum/chain-link.enum';
import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { compareCells } from '../../@generic/util/compare-cells.util';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { getCanonicalTechniqueResults } from '../../@generic/util/get-canonical-technique-results.util';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util';
import { getSearchScope } from '../../@generic/util/get-search-scope.util';
import { getUniqueCells } from '../../@generic/util/get-unique-cells.util';
import { isSameCell } from '../../@generic/util/is-same-cell.util';
import { CHAIN_SEARCH_ROOT_PARENT_INDEX } from '../constant/chain-search-root-parent-index.constant';
import { collectChainResults } from '../util/collect-chain-results.util';
import { getChainEndpointEliminations } from '../util/get-chain-endpoint-eliminations.util';
import { getChainSearchPath } from '../util/get-chain-search-path.util';
import { getTargetEliminations } from '../util/get-target-eliminations.util';
import { isCellOnChainPath } from '../util/is-cell-on-chain-path.util';

import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';
import type { XChainNodeInterface } from '../interface/x-chain-node.interface';
import type { XChainScanStateInterface } from '../interface/x-chain-scan-state.interface';
import type { XChainSearchInterface } from '../interface/x-chain-search.interface';
import type { CellInterface } from '@suuudokuuu/generator';

const X_CHAIN_MIN_CELLS = 4;
const X_CHAIN_MAX_VISITS_PER_ROOT = 20_000;

const getNodeKey = (cell: CellInterface, requiresStrongLink: boolean): string =>
    `${CandidateContext.getCellKey(cell)}:${String(requiresStrongLink)}`;

const hasTargetResults = (scan: XChainScanStateInterface): boolean => isDefined(scan.target) && scan.results.length > scan.resultsAtStart;

export class XChainTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.XChain;

    find(context: CandidateContext, searchTarget?: TechniqueSearchTargetInterface): TechniqueResultInterface[] {
        const scope = getSearchScope(context, searchTarget);

        return collectChainResults(scope, (eliminationValue, results) => {
            const target = scope.directTarget;
            const scan = {
                context,
                strongNeighborsByCellKey: this.getStrongNeighborsByCellKey(context, eliminationValue),
                value: eliminationValue,
                results,
                target,
                linkVisits: 0,
                resultsAtStart: results.length
            };

            this.collectResults(this.getRoots(context, eliminationValue, target), scan);
        });
    }

    private getRoots(context: CandidateContext, value: number, target?: TechniqueSearchTargetInterface): CellInterface[] {
        const roots = context
            .getBlankCells()
            .filter(cell => context.getCandidates(cell).includes(value))
            .filter(cell => !target || (!isSameCell(cell, target.cell) && getTargetEliminations(cell, target, value).length > 0));

        roots.sort(compareCells);

        return roots;
    }

    private collectResults(roots: CellInterface[], scan: XChainScanStateInterface): void {
        for (const root of roots) {
            scan.linkVisits = 0;
            scan.resultsAtStart = scan.results.length;

            this.searchShortestChains(scan, root);

            if (hasTargetResults(scan)) {
                return;
            }

            if (scan.results.length > scan.resultsAtStart) {
                scan.results.splice(0, scan.results.length, ...getCanonicalTechniqueResults(scan.results));
            }
        }
    }

    private searchShortestChains(scan: XChainScanStateInterface, root: CellInterface): void {
        const search: XChainSearchInterface = {
            nodes: [{ cell: root, parentIndex: CHAIN_SEARCH_ROOT_PARENT_INDEX, pathLength: 1, requiresStrongLink: true }],
            visitedKeys: new Set([getNodeKey(root, true)])
        };
        let nodeIndex = 0;

        while (nodeIndex < search.nodes.length && scan.linkVisits < X_CHAIN_MAX_VISITS_PER_ROOT) {
            this.expandNode(scan, search, nodeIndex);

            if (hasTargetResults(scan)) {
                return;
            }

            nodeIndex += 1;
        }

        if (scan.linkVisits >= X_CHAIN_MAX_VISITS_PER_ROOT) {
            scan.context.markSearchCapped();
        }
    }

    private expandNode(scan: XChainScanStateInterface, search: XChainSearchInterface, nodeIndex: number): void {
        const node = search.nodes[nodeIndex];

        if (!node) {
            return;
        }

        for (const neighbor of this.getNeighbors(scan, node)) {
            if (!hasTargetResults(scan) && scan.linkVisits < X_CHAIN_MAX_VISITS_PER_ROOT) {
                this.visitNeighbor(scan, search, nodeIndex, neighbor);
            }
        }
    }

    private visitNeighbor(scan: XChainScanStateInterface, search: XChainSearchInterface, nodeIndex: number, neighbor: CellInterface): void {
        const node = search.nodes[nodeIndex];

        if (!node) {
            return;
        }

        const nextRequiresStrongLink = !node.requiresStrongLink;
        const neighborKey = getNodeKey(neighbor, nextRequiresStrongLink);

        if (!search.visitedKeys.has(neighborKey) && !isCellOnChainPath(search.nodes, nodeIndex, neighbor)) {
            scan.linkVisits += 1;
            search.visitedKeys.add(neighborKey);
            search.nodes.push({
                cell: neighbor,
                parentIndex: nodeIndex,
                pathLength: node.pathLength + 1,
                requiresStrongLink: nextRequiresStrongLink
            });
            this.addEndpointResults(scan, search, search.nodes.length - 1);
        }
    }

    private addEndpointResults(scan: XChainScanStateInterface, search: XChainSearchInterface, nodeIndex: number): void {
        const node = search.nodes[nodeIndex];

        if (!node || node.requiresStrongLink || node.pathLength < X_CHAIN_MIN_CELLS) {
            return;
        }

        const path = getChainSearchPath(search.nodes, nodeIndex).map(pathNode => pathNode.cell);
        const eliminations = getChainEndpointEliminations(scan.context, path, scan.value, scan.target);

        if (eliminations.length === 0) {
            return;
        }

        const chain = path.map((cell, pathIndex) => ({
            cell,
            value: scan.value,
            ...(pathIndex > 0 && { link: pathIndex % 2 === 1 ? ChainLinkEnum.STRONG : ChainLinkEnum.WEAK })
        }));

        scan.results.push(
            ...createEliminationResults(this.technique, eliminations, path, path.length).map(result => ({ ...result, chain }))
        );
    }

    private getNeighbors(scan: XChainScanStateInterface, node: XChainNodeInterface): CellInterface[] {
        if (node.requiresStrongLink) {
            return scan.strongNeighborsByCellKey[CandidateContext.getCellKey(node.cell)] ?? [];
        }

        const neighbors = scan.context.getPeers(node.cell).filter(cell => scan.context.getCandidates(cell).includes(scan.value));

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
