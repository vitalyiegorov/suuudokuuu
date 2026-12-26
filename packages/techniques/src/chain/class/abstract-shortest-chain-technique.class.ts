import { isDefined } from '@rnw-community/shared';

import { compareCells } from '../../@generic/util/compare-cells.util';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { getSearchScope } from '../../@generic/util/get-search-scope.util';
import { isSameCell } from '../../@generic/util/is-same-cell.util';
import { collectChainResults } from '../util/collect-chain-results.util';
import { getChainEndpointEliminations } from '../util/get-chain-endpoint-eliminations.util';
import { getChainPath } from '../util/get-chain-path.util';
import { getTargetEliminations } from '../util/get-target-eliminations.util';
import { isCellOnChainPath } from '../util/is-cell-on-chain-path.util';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import type { ChainCandidateInterface } from '../../@generic/interface/chain-candidate.interface';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';
import type { ChainNodeInterface } from '../interface/chain-node.interface';
import type { ChainScanInterface } from '../interface/chain-scan.interface';

export abstract class AbstractShortestChainTechnique<
    NodeType extends ChainNodeInterface & { readonly parent?: NodeType }
> implements TechniqueStrategyInterface {
    abstract readonly technique: SolutionTechniqueEnum;

    find(context: CandidateContext, searchTarget?: TechniqueSearchTargetInterface): TechniqueResultInterface[] {
        const scope = getSearchScope(context, searchTarget);
        const { directTarget: target } = scope;

        return collectChainResults(scope, (value, results) => {
            const scan = { context, value, target, results, getNextNodes: this.createNodeReader(context, value) };

            for (const root of this.getSortedRoots(scan)) {
                this.searchShortestChains(scan, root);

                if (isDefined(target) && results.length > 0) {
                    return;
                }
            }
        });
    }

    private getSortedRoots({ context, target, value }: ChainScanInterface<NodeType>): NodeType[] {
        const roots = this.getRoots(context, value).filter(
            ({ cell }) => !target || (!isSameCell(cell, target.cell) && getTargetEliminations(cell, target, value).length > 0)
        );

        roots.sort((firstRoot, secondRoot) => compareCells(firstRoot.cell, secondRoot.cell));

        return roots;
    }

    private searchShortestChains(scan: ChainScanInterface<NodeType>, root: NodeType): void {
        const nodes = [root];
        const visitedKeys = new Set([this.getStateKey(root)]);

        for (const node of nodes) {
            for (const nextNode of scan.getNextNodes(node)) {
                const stateKey = this.getStateKey(nextNode);

                if (!visitedKeys.has(stateKey) && !isCellOnChainPath(node, nextNode.cell)) {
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

    private addEndpointResults({ context, results, target, value }: ChainScanInterface<NodeType>, node: NodeType): void {
        if (!this.isChainEnd(node, value)) {
            return;
        }

        const nodes = getChainPath(node);
        const path = nodes.map(({ cell }) => cell);
        const eliminations = getChainEndpointEliminations(context, path, value, target);

        if (eliminations.length > 0) {
            const chain = this.getChain(nodes, value);

            results.push(
                ...createEliminationResults(this.technique, eliminations, path, path.length).map(result => ({ ...result, chain }))
            );
        }
    }

    protected abstract getRoots(context: CandidateContext, value: number): NodeType[];

    protected abstract createNodeReader(context: CandidateContext, value: number): (node: NodeType) => NodeType[];

    protected abstract getStateKey(node: NodeType): string;

    protected abstract isChainEnd(node: NodeType, value: number): boolean;

    protected abstract getChain(path: NodeType[], value: number): ChainCandidateInterface[];
}
