import { View, type ViewProps } from "react-native";

import { isDefined, isNotEmptyString } from "@rnw-community/shared";

import { AppText } from "../../text/component/app-text.component.tsx";
import { AppRowStyles as styles } from "../style/app-row.style.ts";

import type { ReactNode } from "react";

interface Props extends Pick<ViewProps, "children" | "style" | "testID"> {
  readonly density?: "compact" | "regular";
  readonly description?: string | undefined;
  readonly isSelected?: boolean;
  readonly leading?: ReactNode;
  readonly title: string;
  readonly trailing?: ReactNode;
}

export const AppRow = ({
  children,
  density = "regular",
  description,
  isSelected = false,
  leading,
  style,
  testID,
  title,
  trailing,
}: Props) => {
  const rowStyles = [styles.row, density === "compact" && styles.compact, style];
  const trailingStyles = [styles.side, styles.trailing];
  const compactFitProps = density === "compact" && {
    adjustsFontSizeToFit: true,
    numberOfLines: 1,
  };
  const titleVariant = isSelected ? "label" : "body";

  return (
    <View style={rowStyles} testID={testID}>
      {isDefined(leading) && <View style={styles.side}>{leading}</View>}
      <View style={styles.content}>
        <AppText {...compactFitProps} variant={titleVariant}>
          {title}
        </AppText>
        {isNotEmptyString(description) && (
          <AppText {...compactFitProps} tone="hint" variant="caption">
            {description}
          </AppText>
        )}
        {children}
      </View>
      {isDefined(trailing) && <View style={trailingStyles}>{trailing}</View>}
    </View>
  );
};
