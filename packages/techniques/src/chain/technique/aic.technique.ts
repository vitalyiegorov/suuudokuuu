import { isDefined } from '@rnw-community/shared';

import { ChainLinkEnum } from '../../@generic/enum/chain-link.enum';
import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { compareOrdinal } from '../../@generic/util/compare-ordinal.util';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { getCanonicalTechniqueResults } from '../../@generic/util/get-canonical-technique-results.util';
import { getSearchScope } from '../../@generic/util/get-search-scope.util';
import { getUniqueCells } from '../../@generic/util/get-unique-cells.util';
import { isSameCell } from '../../@generic/util/is-same-cell.util';
import { getContextCandidateLinkGraph } from '../util/get-context-candidate-link-graph.util';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';
import type { AICScanInterface } from '../interface/aic-scan.interface';
import type { CandidateLinkGraphInterface } from '../interface/candidate-link-graph.interface';
import type { CandidateNodeInterface } from '../interface/candidate-node.interface';

type AICScanBaseType = Pick<
    AICScanInterface,
    | 'context'
    | 'endpointMarksByNodeIndex'
    | 'graph'
    | 'onPathByNodeIndex'
    | 'results'
    | 'sortedStrongNeighborsByIndex'
    | 'sortedWeakNeighborsByIndex'
    | 'target'
    | 'targetCellNodes'
>;

const AIC_MAX_LINK_VISITS = 20_000;
const AIC_MIN_NODES = 4;
const EMPTY_NODES: readonly CandidateNodeInterface[] = Object.freeze([]);

export class AICTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.AIC;

    find(context: CandidateContext, searchTarget?: TechniqueSearchTargetInterface): TechniqueResultInterface[] {
        const graph = getContextCandidateLinkGraph(context);
        const { directTarget: target } = getSearchScope(context, searchTarget);
        const startNodes = this.getStartNodes(graph, target);

        if (target) {
            return this.findTargetResults(context, graph, startNodes, target);
        }

        return this.findBroadResults(context, graph, startNodes);
    }

    private collectResults(scan: AICScanInterface, requiresStrongLink: boolean): void {
        const currentNode = scan.path[scan.path.length - 1];

        if (!isDefined(currentNode) || scan.hasTargetResult || scan.linkVisits >= AIC_MAX_LINK_VISITS) {
            return;
        }

        const neighborNodes = requiresStrongLink
            ? scan.sortedStrongNeighborsByIndex[currentNode.index]
            : scan.sortedWeakNeighborsByIndex[currentNode.index];
        const isTargetScan = isDefined(scan.target);

        if (neighborNodes) {
            const neighborCount = neighborNodes.length;

            for (let neighborPosition = 0; neighborPosition < neighborCount; neighborPosition += 1) {
                if (scan.linkVisits >= AIC_MAX_LINK_VISITS) {
                    return;
                }

                scan.linkVisits += 1;
                this.visitNeighbor(scan, requiresStrongLink, neighborNodes[neighborPosition]);

                if (isTargetScan && scan.results.length > 0) {
                    return;
                }
            }
        }
    }

    private findTargetResults(
        context: CandidateContext,
        graph: CandidateLinkGraphInterface,
        startNodes: CandidateNodeInterface[],
        target: TechniqueSearchTargetInterface
    ): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const scanBase = this.createScanBase(context, graph, results, target);

        for (const startNode of startNodes) {
            const scan = this.createScan(scanBase, startNode);

            this.collectStartNodeResults(scan, startNode);

            if (scan.hasTargetResult) {
                return results;
            }
        }

        return results;
    }

    private findBroadResults(
        context: CandidateContext,
        graph: CandidateLinkGraphInterface,
        startNodes: CandidateNodeInterface[]
    ): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const scanBase = this.createScanBase(context, graph, results);

        for (const startNode of startNodes) {
            const scan = this.createScan(scanBase, startNode);

            this.collectStartNodeResults(scan, startNode);
        }

        return getCanonicalTechniqueResults(results);
    }

    private createScanBase(
        context: CandidateContext,
        graph: CandidateLinkGraphInterface,
        results: TechniqueResultInterface[],
        target?: TechniqueSearchTargetInterface
    ): AICScanBaseType {
        const targetCellNodes = isDefined(target) ? this.getTargetCellNodes(graph, target) : EMPTY_NODES;

        return {
            context,
            graph,
            results,
            target,
            targetCellNodes,
            onPathByNodeIndex: new Uint8Array(graph.nodeCount),
            endpointMarksByNodeIndex: new Uint8Array(graph.nodeCount),
            sortedStrongNeighborsByIndex: graph.sortedStrongNeighborsByIndex,
            sortedWeakNeighborsByIndex: graph.sortedWeakNeighborsByIndex
        };
    }

    private createScan(scanBase: AICScanBaseType, startNode: CandidateNodeInterface): AICScanInterface {
        return {
            ...scanBase,
            path: [startNode],
            firstWeakNeighborNodes: scanBase.graph.weakNeighborNodesByIndex[startNode.index] ?? EMPTY_NODES,
            linkVisits: 0,
            hasTargetResult: false
        };
    }

    private getTargetCellNodes(
        graph: CandidateLinkGraphInterface,
        target: TechniqueSearchTargetInterface
    ): readonly CandidateNodeInterface[] {
        const targetCellNodes: CandidateNodeInterface[] = [];

        for (const node of graph.nodesByKey.values()) {
            if (isSameCell(node.cell, target.cell)) {
                targetCellNodes.push(node);
            }
        }

        return targetCellNodes;
    }

    private collectStartNodeResults(scan: AICScanInterface, startNode: CandidateNodeInterface): void {
        scan.onPathByNodeIndex[startNode.index] = 1;
        this.collectResults(scan, true);
        scan.onPathByNodeIndex[startNode.index] = 0;

        if (scan.linkVisits >= AIC_MAX_LINK_VISITS) {
            scan.context.markSearchCapped();
        }
    }

    private getStartNodes(graph: CandidateLinkGraphInterface, target?: TechniqueSearchTargetInterface): CandidateNodeInterface[] {
        if (!target) {
            return [...graph.nodesByKey.values()].sort((firstNode, secondNode) => compareOrdinal(firstNode.key, secondNode.key));
        }

        const startNodesByKey = new Map<string, CandidateNodeInterface>();

        for (const targetNode of graph.nodesByKey.values()) {
            if (isSameCell(targetNode.cell, target.cell) && targetNode.value !== target.value) {
                for (const neighborNode of graph.weakNeighborNodesByIndex[targetNode.index] ?? EMPTY_NODES) {
                    startNodesByKey.set(neighborNode.key, neighborNode);
                }
            }
        }

        return [...startNodesByKey.values()].sort((firstNode, secondNode) => compareOrdinal(firstNode.key, secondNode.key));
    }

    private visitNeighbor(scan: AICScanInterface, requiresStrongLink: boolean, neighborNode?: CandidateNodeInterface): void {
        const { onPathByNodeIndex, path } = scan;

        if (!neighborNode || onPathByNodeIndex[neighborNode.index] === 1) {
            return;
        }

        const neighborNodeIndex = neighborNode.index;

        path.push(neighborNode);
        onPathByNodeIndex[neighborNodeIndex] = 1;

        if (requiresStrongLink && path.length >= AIC_MIN_NODES) {
            this.addEndpointResults(scan, neighborNode);
        }

        this.collectResults(scan, !requiresStrongLink);

        path.pop();
        onPathByNodeIndex[neighborNodeIndex] = 0;
    }

    private addEndpointResults(scan: AICScanInterface, lastNode: CandidateNodeInterface): void {
        const { path } = scan;
        const eliminations = this.getEndpointEliminations(scan, lastNode);

        if (eliminations.length === 0) {
            return;
        }

        const { target } = scan;

        if (isDefined(target) && !this.doesJustifyTargetValue(scan, eliminations, target)) {
            return;
        }

        const chain = path.map((node, pathIndex) => ({
            cell: node.cell,
            value: node.value,
            ...(pathIndex > 0 && { link: pathIndex % 2 === 1 ? ChainLinkEnum.STRONG : ChainLinkEnum.WEAK })
        }));

        scan.results.push(
            ...createEliminationResults(this.technique, eliminations, getUniqueCells(path.map(node => node.cell))).map(result => ({
                ...result,
                chain
            }))
        );

        if (isDefined(target)) {
            scan.hasTargetResult = true;
        }
    }

    private doesJustifyTargetValue(
        scan: AICScanInterface,
        eliminations: CandidateEliminationInterface[],
        target: TechniqueSearchTargetInterface
    ): boolean {
        let remainingCount = 0;
        let remainingValue = 0;

        for (const node of scan.targetCellNodes) {
            const isEliminated = eliminations.some(
                elimination => elimination.value === node.value && isSameCell(elimination.cell, target.cell)
            );

            if (!isEliminated) {
                remainingCount += 1;
                remainingValue = node.value;
            }
        }

        return remainingCount === 1 && remainingValue === target.value;
    }

    private getEndpointEliminations(scan: AICScanInterface, lastNode: CandidateNodeInterface): CandidateEliminationInterface[] {
        const { endpointMarksByNodeIndex, firstWeakNeighborNodes, graph, onPathByNodeIndex } = scan;
        const eliminations: CandidateEliminationInterface[] = [];
        const lastWeakNeighborNodes = graph.weakNeighborNodesByIndex[lastNode.index] ?? EMPTY_NODES;

        for (const neighborNode of lastWeakNeighborNodes) {
            endpointMarksByNodeIndex[neighborNode.index] = 1;
        }

        for (const neighborNode of firstWeakNeighborNodes) {
            if (endpointMarksByNodeIndex[neighborNode.index] === 1 && onPathByNodeIndex[neighborNode.index] === 0) {
                eliminations.push({ cell: neighborNode.cell, value: neighborNode.value });
            }
        }

        for (const neighborNode of lastWeakNeighborNodes) {
            endpointMarksByNodeIndex[neighborNode.index] = 0;
        }

        return eliminations;
    }
}
