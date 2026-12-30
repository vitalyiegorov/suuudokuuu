import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { View } from "react-native";

import { isDefined, isNotEmptyString } from "@rnw-community/shared";

import { AppText } from "../../text/component/app-text.component.tsx";
import { AppSheetHeaderStyles as styles } from "../style/app-sheet-header.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly description?: string;
  readonly descriptionTestID?: string;
  readonly leading?: ReactNode;
  readonly title: string;
  readonly titleTestID?: string;
  readonly trailing?: ReactNode;
}

export const AppSheetHeader = ({
  description,
  descriptionTestID,
  leading,
  title,
  titleTestID,
  trailing,
}: Props) => (
  <View collapsable={false} style={styles.header}>
    <View style={styles.bar}>
      {isDefined(leading) && <View style={styles.leading}>{leading}</View>}
      <AppText
        accessibilityRole="header"
        adjustsFontSizeToFit
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        numberOfLines={1}
        style={styles.title}
        testID={titleTestID}
        variant="heading"
      >
        {title}
      </AppText>
      {isDefined(trailing) && <View style={styles.trailing}>{trailing}</View>}
    </View>
    {isNotEmptyString(description) && (
      <AppText testID={descriptionTestID} tone="hint" variant="caption">
        {description}
      </AppText>
    )}
  </View>
);
