import { useIsFocused } from "expo-router";
import { use, useState } from "react";

import { GameContext } from "../context/game.context.ts";

export const useShownRunValue = <Value extends boolean | number | object | string>(
  value: Value,
): Value => {
  const { isCreatingGame } = use(GameContext);
  const isFocused = useIsFocused();
  const [shownValue, setShownValue] = useState(value);
  const isGameOpening = isCreatingGame || !isFocused;

  if (!isGameOpening && shownValue !== value) {
    setShownValue(value);
  }

  return isGameOpening ? shownValue : value;
};
