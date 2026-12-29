import type { ComponentRef, Ref } from "react";
import type { View } from "react-native";

export const gameGetTooltipRef =
  (text: string): Ref<ComponentRef<typeof View>> =>
  (element) => {
    if (element instanceof HTMLElement) {
      element.title = text;
    }
  };
