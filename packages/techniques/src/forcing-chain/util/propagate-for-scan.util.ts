import { getPropagationKey } from "./get-propagation-key.util.ts";

import type { ForcingChainScanInterface } from "../interface/forcing-chain-scan.interface.ts";
import type { HypothesisPropagationInterface } from "../interface/hypothesis-propagation.interface.ts";

export const propagateForScan = (
  scan: ForcingChainScanInterface,
  cellIndex: number,
  value: number,
): HypothesisPropagationInterface => {
  scan.propagationKeys.add(getPropagationKey(scan.propagator.getBoard(), cellIndex, value));

  return scan.propagator.propagate(cellIndex, value);
};
