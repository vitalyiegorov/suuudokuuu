import type { GameContextValueInterface } from "./game-context-value.interface.ts";
import type { useVibration } from "../../preference/hook/use-vibration.hook.ts";
import type { useLingui } from "@lingui/react/macro";
import type { useRouter } from "expo-router";

export interface GameEventStateInterface {
  readonly challengeTime: number;
  readonly elapsedTime: number;
  readonly hasRival: boolean;
  readonly haptics: ReturnType<typeof useVibration>;
  readonly maxMistakes: number;
  readonly openStoredGame: GameContextValueInterface["createFromState"];
  readonly router: ReturnType<typeof useRouter>;
  readonly t: ReturnType<typeof useLingui>["t"];
}
