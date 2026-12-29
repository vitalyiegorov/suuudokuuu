import { isDefined } from "@rnw-community/shared";

import type { AccessibilityState } from "react-native";

export const getWebButtonStateProps = ({ checked, disabled, selected }: AccessibilityState) => {
  const pressed = checked ?? selected;

  return {
    ...(isDefined(pressed) && { "aria-pressed": pressed, role: "button" as const }),
    accessibilityDisabled: disabled === true,
  };
};
