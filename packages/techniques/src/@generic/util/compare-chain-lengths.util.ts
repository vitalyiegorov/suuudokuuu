import type { TechniqueResultInterface } from "../interface/technique-result.interface.ts";

export const compareChainLengths = (
  firstResult: TechniqueResultInterface,
  secondResult: TechniqueResultInterface,
): number => (firstResult.chainLength ?? 0) - (secondResult.chainLength ?? 0);
