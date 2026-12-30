import { AppPressable, AppRow } from "@suuudokuuu/ui";

import { isNotEmptyString } from "@rnw-community/shared";

import { SelectedCheck } from "../../chrome/component/selected-check.component.tsx";
import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { SettingsOptionSheetSelectorsEnum } from "../enum/settings-option-sheet-selectors.enum.ts";

interface Props {
  readonly accessibilityLabel?: string | undefined;
  readonly description?: string | undefined;
  readonly isSelected: boolean;
  readonly label: string;
  readonly onPress: () => void;
  readonly testID?: string | undefined;
}

export const SettingsOptionSheetRow = ({
  description = "",
  isSelected,
  label,
  accessibilityLabel = isNotEmptyString(description) ? `${label}, ${description}` : label,
  onPress,
  testID = SettingsOptionSheetSelectorsEnum.Option,
}: Props) => {
  const check = isSelected ? <SelectedCheck /> : null;
  const accessibilityState = { selected: isSelected };

  return (
    <AppPressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      {...getWebButtonStateProps(accessibilityState)}
      focusRing="inside"
      onPress={onPress}
      testID={testID}
    >
      <AppRow description={description} isSelected={isSelected} title={label} trailing={check} />
    </AppPressable>
  );
};
