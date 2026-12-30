import { AppPressable, AppRow } from "@suuudokuuu/ui";
import { use } from "react";

import { DisclosureChevron } from "../../chrome/component/disclosure-chevron.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { LucideIcon } from "lucide-react-native";

const IconSize = 22;

interface Props {
  readonly icon: LucideIcon;
  readonly onPress: OnEventFn;
  readonly testID: string;
  readonly title: string;
}

export const ImportSourceRow = ({ icon: Icon, onPress, testID, title }: Props) => {
  const { theme } = use(ThemeContext);

  return (
    <AppPressable
      accessibilityLabel={title}
      accessibilityRole="button"
      focusRing="inside"
      onPress={onPress}
      testID={testID}
    >
      <AppRow
        leading={<Icon color={theme.colors.text.primary} size={IconSize} />}
        title={title}
        trailing={<DisclosureChevron />}
      />
    </AppPressable>
  );
};
