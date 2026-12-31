import { use } from "react";

import { emptyFn, isDefined } from "@rnw-community/shared";

import { GameContext } from "../context/game.context.ts";

import { useCanUseHint } from "./use-can-use-hint.hook.ts";
import { useGamePause } from "./use-game-pause.hook.ts";
import { useHintSearch } from "./use-hint-search.hook.ts";

import type { OnEventFn } from "@rnw-community/shared";

export const useCommandShortcuts = () => {
  const { engine } = use(GameContext);
  const canUseHint = useCanUseHint();
  const { searchHint } = useHintSearch();
  const handlePause = useGamePause();

  return (letter: string): OnEventFn<void> | null => {
    if (letter === "p") {
      return handlePause;
    }

    if (letter !== "h" || isDefined(engine.getSnapshot().stepScript)) {
      return null;
    }

    return canUseHint ? () => searchHint() : emptyFn;
  };
};
