import { AccessibilityInfo } from "react-native";

export const announce = (message: string): void => {
  AccessibilityInfo.announceForAccessibility(message);
};
