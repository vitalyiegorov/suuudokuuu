import { isDefined } from '@rnw-community/shared';

import { canSee } from '../../@generic/util/can-see.util.ts';
import { compareCells } from '../../@generic/util/compare-cells.util.ts';
import { compareChainLengths } from '../../@generic/util/compare-chain-lengths.util.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getCanonicalTechniqueResults } from '../../@generic/util/get-canonical-technique-results.util.ts';
import { getSearchScope } from '../../@generic/util/get-search-scope.util.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface.ts';
import type { ChainCandidateInterface } from '../../@generic/interface/chain-candidate.interface.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { ChainNodeInterface } from '../interface/chain-node.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

interface ChainScanInterface<NodeType> {
    readonly context: CandidateContext;
    readonly value: number;
    readonly target: TechniqueSearchTargetInterface | undefined;
    readonly results: TechniqueResultInterface[];
    readonly getNextNodes: (node: NodeType) => NodeType[];
}

const getPath = <NodeType extends { readonly parent?: NodeType }>(endNode: NodeType): NodeType[] => {
    const path = [endNode];

    for (let node = endNode.parent; node; node = node.parent) {
        path.push(node);
    }

    path.reverse();

    return path;
};

const getEndpointEliminations = (
    { context, target, value }: Omit<ChainScanInterface<never>, 'getNextNodes'>,
    path: CellInterface[],
    lastCell: CellInterface
): CandidateEliminationInterface[] => {
    if (!isDefined(target)) {
        return context.getCommonPeerEliminations([path[0] ?? lastCell, lastCell], value, path);
    }

    return canSee(lastCell, target.cell) && !path.some(cell => isSameCell(cell, target.cell)) ? [{ cell: target.cell, value }] : [];
};

export abstract class AbstractShortestChainTechnique<
    NodeType extends ChainNodeInterface & { readonly parent?: NodeType }
> implements TechniqueStrategyInterface {
    abstract readonly technique: SolutionTechniqueEnum;

    find(context: CandidateContext, searchTarget?: TechniqueSearchTargetInterface): TechniqueResultInterface[] {
        const { directTarget: target, eliminationValues } = getSearchScope(context, searchTarget);
        const results: TechniqueResultInterface[] = [];

        for (const value of eliminationValues) {
            const scan = { context, value, target, results, getNextNodes: this.createNodeReader(context, value) };

            for (const root of this.getSortedRoots(scan)) {
                this.searchShortestChains(scan, root);

                if (isDefined(target) && results.length > 0) {
                    return results;
                }
            }
        }

        const canonicalResults = getCanonicalTechniqueResults(results);

        canonicalResults.sort(compareChainLengths);

        return canonicalResults;
    }

    private getSortedRoots({ context, target, value }: ChainScanInterface<NodeType>): NodeType[] {
        const roots = this.getRoots(context, value).filter(({ cell }) => !target || canSee(cell, target.cell));

        roots.sort((firstRoot, secondRoot) => compareCells(firstRoot.cell, secondRoot.cell));

        return roots;
    }

    private searchShortestChains(scan: ChainScanInterface<NodeType>, root: NodeType): void {
        const nodes = [root];
        const visitedKeys = new Set([this.getStateKey(root)]);

        for (const node of nodes) {
            const path = getPath(node);

            for (const nextNode of scan.getNextNodes(node)) {
                const stateKey = this.getStateKey(nextNode);

                if (!visitedKeys.has(stateKey) && !path.some(({ cell }) => isSameCell(cell, nextNode.cell))) {
                    visitedKeys.add(stateKey);
                    nodes.push(nextNode);
                    this.addEndpointResults(scan, nextNode);

                    if (isDefined(scan.target) && scan.results.length > 0) {
                        return;
                    }
                }
            }
        }
    }

    private addEndpointResults(scan: ChainScanInterface<NodeType>, node: NodeType): void {
        if (!this.isChainEnd(node, scan.value)) {
            return;
        }

        const nodes = getPath(node);
        const path = nodes.map(({ cell }) => cell);
        const eliminations = getEndpointEliminations(scan, path, node.cell);

        if (eliminations.length > 0) {
            const chain = this.getChain(nodes, scan.value);

            scan.results.push(
                ...createEliminationResults(this.technique, eliminations, path).map(result => ({
                    ...result,
                    chainLength: path.length,
                    chain
                }))
            );
        }
    }

    protected abstract getRoots(context: CandidateContext, value: number): NodeType[];

    protected abstract createNodeReader(context: CandidateContext, value: number): (node: NodeType) => NodeType[];

    protected abstract getStateKey(node: NodeType): string;

    protected abstract isChainEnd(node: NodeType, value: number): boolean;

    protected abstract getChain(path: NodeType[], value: number): ChainCandidateInterface[];
}
