import { AppPressable, AppText } from "@suuudokuuu/ui";
import { use } from "react";
import { Platform } from "react-native";

import { cs } from "@rnw-community/shared";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { FloatingTabBarItemStyles as styles } from "../style/floating-tab-bar-item.style.ts";

import type { ReactNode } from "react";

const FloatingTabBarFocusedSegmentAlpha = 0.12;
const FloatingTabBarLabelMinimumScale = 0.8;

interface Props {
  readonly accessibilityLabel: string;
  readonly children: ReactNode;
  readonly isFocused: boolean;
  readonly label: string;
  readonly onPress: () => void;
  readonly testID?: string | undefined;
}

const RovingTabIndexProps = Platform.OS === "web" ? { tabIndex: -1 as const } : {};

export const FloatingTabBarItem = (props: Props) => {
  const { accessibilityLabel, children, isFocused, label, onPress, testID } = props;

  const { theme } = use(ThemeContext);

  const focusedSegmentStyle = {
    backgroundColor: applyColorAlpha(theme.colors.text.primary, FloatingTabBarFocusedSegmentAlpha),
  };
  const segmentStyles = [styles.segment, cs(isFocused, focusedSegmentStyle)];
  const labelTone = isFocused ? "primary" : "hint";

  return (
    <AppPressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="tab"
      aria-selected={isFocused}
      focusRing="inside"
      onPress={onPress}
      style={segmentStyles}
      testID={testID}
      {...(!isFocused && RovingTabIndexProps)}
    >
      {children}
      <AppText
        adjustsFontSizeToFit
        minimumFontScale={FloatingTabBarLabelMinimumScale}
        numberOfLines={1}
        style={styles.label}
        tone={labelTone}
        variant="overline"
      >
        {label}
      </AppText>
    </AppPressable>
  );
};
