import { isDefined } from "@rnw-community/shared";

import { CandidateContext } from "../../@generic/class/candidate-context.class.ts";
import { ChainLinkEnum } from "../../@generic/enum/chain-link.enum.ts";
import { SolutionTechniqueEnum } from "../../@generic/enum/solution-technique.enum.ts";
import { compareCells } from "../../@generic/util/compare-cells.util.ts";
import { getBivalueCells } from "../../@generic/util/get-bivalue-cells.util.ts";
import { isBivalueCell } from "../../@generic/util/is-bivalue-cell.util.ts";
import { AbstractShortestChainTechnique } from "../class/abstract-shortest-chain-technique.class.ts";

import type { ChainCandidateInterface } from "../../@generic/interface/chain-candidate.interface.ts";
import type { XYChainNodeInterface } from "../interface/xy-chain-node.interface.ts";

const XY_CHAIN_MIN_CELLS = 3;

export class XYChainTechnique extends AbstractShortestChainTechnique<XYChainNodeInterface> {
  readonly technique = SolutionTechniqueEnum.XYChain;

  protected override getRoots(context: CandidateContext, value: number): XYChainNodeInterface[] {
    return getBivalueCells(context).flatMap((cell) => {
      const candidates = context.getCandidates(cell);
      const linkValue = candidates.find((candidate) => candidate !== value);

      return candidates.includes(value) && isDefined(linkValue)
        ? [{ cell, pathLength: 1, linkValue }]
        : [];
    });
  }

  protected override createNodeReader(
    context: CandidateContext,
  ): (node: XYChainNodeInterface) => XYChainNodeInterface[] {
    return (node) => {
      const nextCells = context
        .getPeers(node.cell)
        .filter(
          (cell) =>
            isBivalueCell(context, cell) && context.getCandidates(cell).includes(node.linkValue),
        );

      nextCells.sort(compareCells);

      return nextCells.flatMap((cell) => {
        const linkValue = context
          .getCandidates(cell)
          .find((candidate) => candidate !== node.linkValue);

        return isDefined(linkValue)
          ? [{ cell, parent: node, pathLength: node.pathLength + 1, linkValue }]
          : [];
      });
    };
  }

  protected override getStateKey({ cell, linkValue }: XYChainNodeInterface): string {
    return `${CandidateContext.getCellKey(cell)}:${linkValue}`;
  }

  protected override isChainEnd(
    { linkValue, pathLength }: XYChainNodeInterface,
    value: number,
  ): boolean {
    return linkValue === value && pathLength >= XY_CHAIN_MIN_CELLS;
  }

  protected override getChain(
    path: XYChainNodeInterface[],
    value: number,
  ): ChainCandidateInterface[] {
    return path.flatMap(({ cell, linkValue, parent }) => [
      {
        cell,
        value: parent?.linkValue ?? value,
        ...(isDefined(parent) && { link: ChainLinkEnum.WEAK }),
      },
      { cell, value: linkValue, link: ChainLinkEnum.STRONG },
    ]);
  }
}
