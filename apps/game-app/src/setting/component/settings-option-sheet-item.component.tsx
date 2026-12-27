import { use } from "react";
import { View } from "react-native";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { SettingsOptionSheetStyles as styles } from "../style/settings-option-sheet.style.ts";

import { SettingsOptionSheetRow } from "./settings-option-sheet-row.component.tsx";

interface Props {
  readonly description?: string | undefined;
  readonly hasDivider: boolean;
  readonly isSelected: boolean;
  readonly label: string;
  readonly onPress: () => void;
  readonly testID?: string | undefined;
}

export const SettingsOptionSheetItem = ({
  description,
  hasDivider,
  isSelected,
  label,
  onPress,
  testID,
}: Props) => {
  const { theme } = use(ThemeContext);

  const dividerStyles = [styles.divider, { backgroundColor: theme.colors.surface.border }];

  return (
    <View style={styles.item}>
      <SettingsOptionSheetRow
        description={description}
        isSelected={isSelected}
        label={label}
        onPress={onPress}
        testID={testID}
      />
      {hasDivider ? <View style={dividerStyles} /> : null}
    </View>
  );
};
