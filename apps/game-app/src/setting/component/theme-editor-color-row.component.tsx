import { useLingui } from "@lingui/react/macro";
import { AppPressable, AppRow } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ThemeEditorColorRowStyles as styles } from "../style/theme-editor-color-row.style.ts";

import type { OnEventFn } from "@rnw-community/shared";

interface Props {
  readonly label: string;
  readonly onPress: OnEventFn;
  readonly testID?: string;
  readonly value: string;
}

export const ThemeEditorColorRow = ({ label, onPress, testID, value }: Props) => {
  const { t } = useLingui();

  const swatchStyles = [styles.swatch, { backgroundColor: value }];
  const accessibilityValue = { text: value };
  const trailing = <View style={swatchStyles} />;

  return (
    <AppPressable
      accessibilityHint={t`Opens a color picker for this token`}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityValue={accessibilityValue}
      focusRing="inside"
      onPress={onPress}
      testID={testID}
    >
      <AppRow title={label} trailing={trailing} />
    </AppPressable>
  );
};
