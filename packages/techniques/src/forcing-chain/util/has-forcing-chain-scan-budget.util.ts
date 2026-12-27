import type { ForcingChainScanInterface } from "../interface/forcing-chain-scan.interface.ts";

const FORCING_CHAIN_MAX_HYPOTHESES_PER_SCAN = 320;

export const hasForcingChainScanBudget = (
  scan: ForcingChainScanInterface,
  hypothesisCount: number,
): boolean => scan.propagationKeys.size + hypothesisCount <= FORCING_CHAIN_MAX_HYPOTHESES_PER_SCAN;
