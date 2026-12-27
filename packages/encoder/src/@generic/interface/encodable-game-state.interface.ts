import type { DecodedGameStateInterface } from "./decoded-game-state.interface.ts";

export type EncodableGameStateInterface = Omit<
  DecodedGameStateInterface,
  "elapsedTime" | "techniques" | "hints"
> & {
  readonly techniques?: (number | null)[];
  readonly hints?: boolean[];
};
