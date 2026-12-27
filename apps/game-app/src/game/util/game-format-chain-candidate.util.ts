import { ChainLinkEnum } from "@suuudokuuu/techniques";

import { isDefined } from "@rnw-community/shared";

import { gameGetCellName } from "./game-get-cell-name.util.ts";

import type { ChainCandidateInterface } from "@suuudokuuu/techniques";

export const gameFormatChainCandidate = ({
  cell,
  link,
  value,
}: ChainCandidateInterface): string => {
  const linkSymbol = link === ChainLinkEnum.WEAK ? " − " : " = ";

  return `${isDefined(link) ? linkSymbol : ""}(${value})${gameGetCellName(cell)}`;
};
