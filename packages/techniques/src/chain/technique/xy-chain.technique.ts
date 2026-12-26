import { isDefined } from '@rnw-community/shared';

import { CandidateContext } from '../../@generic/class/candidate-context.class';
import { ChainLinkEnum } from '../../@generic/enum/chain-link.enum';
import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { compareCells } from '../../@generic/util/compare-cells.util';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { getBivalueCells } from '../../@generic/util/get-bivalue-cells.util';
import { getCanonicalTechniqueResults } from '../../@generic/util/get-canonical-technique-results.util';
import { getSearchScope } from '../../@generic/util/get-search-scope.util';
import { isBivalueCell } from '../../@generic/util/is-bivalue-cell.util';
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
import type { XYChainNodeInterface } from '../interface/xy-chain-node.interface';
import type { XYChainScanInterface } from '../interface/xy-chain-scan.interface';
import type { XYChainSearchInterface } from '../interface/xy-chain-search.interface';
import type { CellInterface } from '@suuudokuuu/generator';

const XY_CHAIN_MIN_CELLS = 3;
const XY_CHAIN_MAX_VISITS_PER_ROOT = 20_000;

const getNodeKey = (cell: CellInterface, linkValue: number): string => `${CandidateContext.getCellKey(cell)}:${linkValue}`;

const hasTargetResults = (scan: XYChainScanInterface): boolean => isDefined(scan.target) && scan.results.length > scan.resultsAtStart;

export class XYChainTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.XYChain;

    find(context: CandidateContext, searchTarget?: TechniqueSearchTargetInterface): TechniqueResultInterface[] {
        const scope = getSearchScope(context, searchTarget);

        return collectChainResults(scope, (eliminationValue, results) => {
            const target = scope.directTarget;

            for (const root of this.getRoots(context, eliminationValue, target)) {
                const scan = { context, eliminationValue, results, target, linkVisits: 0, resultsAtStart: results.length };

                if (this.collectRootResults(scan, root)) {
                    return;
                }
            }
        });
    }

    private collectRootResults(scan: XYChainScanInterface, root: CellInterface): boolean {
        const linkValue = scan.context.getCandidates(root).find(candidate => candidate !== scan.eliminationValue);

        if (isDefined(linkValue)) {
            this.searchShortestChains(scan, root, linkValue);
        }

        if (hasTargetResults(scan)) {
            return true;
        }

        if (scan.results.length > scan.resultsAtStart) {
            scan.results.splice(0, scan.results.length, ...getCanonicalTechniqueResults(scan.results));
        }

        return false;
    }

    private getRoots(context: CandidateContext, eliminationValue: number, target?: TechniqueSearchTargetInterface): CellInterface[] {
        const roots = getBivalueCells(context)
            .filter(cell => context.getCandidates(cell).includes(eliminationValue))
            .filter(
                cell => !target || (!isSameCell(cell, target.cell) && getTargetEliminations(cell, target, eliminationValue).length > 0)
            );

        roots.sort(compareCells);

        return roots;
    }

    private searchShortestChains(scan: XYChainScanInterface, root: CellInterface, linkValue: number): void {
        const search: XYChainSearchInterface = {
            nodes: [{ cell: root, parentIndex: CHAIN_SEARCH_ROOT_PARENT_INDEX, pathLength: 1, linkValue }],
            visitedKeys: new Set([getNodeKey(root, linkValue)])
        };
        let nodeIndex = 0;

        while (nodeIndex < search.nodes.length && scan.linkVisits < XY_CHAIN_MAX_VISITS_PER_ROOT) {
            this.expandNode(scan, search, nodeIndex);

            if (hasTargetResults(scan)) {
                return;
            }

            nodeIndex += 1;
        }

        if (scan.linkVisits >= XY_CHAIN_MAX_VISITS_PER_ROOT) {
            scan.context.markSearchCapped();
        }
    }

    private expandNode(scan: XYChainScanInterface, search: XYChainSearchInterface, nodeIndex: number): void {
        const node = search.nodes[nodeIndex];

        if (!node) {
            return;
        }

        for (const nextCell of this.getNextXYChainCells(scan.context, node)) {
            if (!hasTargetResults(scan) && scan.linkVisits < XY_CHAIN_MAX_VISITS_PER_ROOT) {
                scan.linkVisits += 1;
                this.visitNextCell(scan, search, nodeIndex, nextCell);
            }
        }
    }

    private visitNextCell(scan: XYChainScanInterface, search: XYChainSearchInterface, nodeIndex: number, nextCell: CellInterface): void {
        const node = search.nodes[nodeIndex];

        if (!node) {
            return;
        }

        const nextLinkValue = scan.context.getCandidates(nextCell).find(candidate => candidate !== node.linkValue);
        const isVisitableCell =
            isDefined(nextLinkValue) &&
            !search.visitedKeys.has(getNodeKey(nextCell, nextLinkValue)) &&
            !isCellOnChainPath(search.nodes, nodeIndex, nextCell);

        if (isVisitableCell) {
            search.visitedKeys.add(getNodeKey(nextCell, nextLinkValue));
            search.nodes.push({ cell: nextCell, parentIndex: nodeIndex, pathLength: node.pathLength + 1, linkValue: nextLinkValue });
            this.addEndpointResults(scan, search, search.nodes.length - 1);
        }
    }

    private addEndpointResults(scan: XYChainScanInterface, search: XYChainSearchInterface, nodeIndex: number): void {
        const node = search.nodes[nodeIndex];

        if (!node || node.linkValue !== scan.eliminationValue || node.pathLength < XY_CHAIN_MIN_CELLS) {
            return;
        }

        const nodes = getChainSearchPath(search.nodes, nodeIndex);
        const path = nodes.map(pathNode => pathNode.cell);
        const eliminations = getChainEndpointEliminations(scan.context, path, scan.eliminationValue, scan.target);

        if (eliminations.length === 0) {
            return;
        }

        const chain = nodes.flatMap((pathNode, pathIndex) => [
            {
                cell: pathNode.cell,
                value: nodes[pathIndex - 1]?.linkValue ?? scan.eliminationValue,
                ...(pathIndex > 0 && { link: ChainLinkEnum.WEAK })
            },
            { cell: pathNode.cell, value: pathNode.linkValue, link: ChainLinkEnum.STRONG }
        ]);

        scan.results.push(
            ...createEliminationResults(this.technique, eliminations, path, path.length).map(result => ({ ...result, chain }))
        );
    }

    private getNextXYChainCells(context: CandidateContext, node: XYChainNodeInterface): CellInterface[] {
        const nextCells = context
            .getPeers(node.cell)
            .filter(cell => isBivalueCell(context, cell))
            .filter(cell => context.getCandidates(cell).includes(node.linkValue));

        nextCells.sort(compareCells);

        return nextCells;
    }
}
