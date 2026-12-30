import { useLingui } from "@lingui/react/macro";
import { AppPressable, AppRow, AppText } from "@suuudokuuu/ui";
import { Link } from "expo-router";
import { View } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { DisclosureChevron } from "../../chrome/component/disclosure-chevron.component.tsx";
import { SettingsOptionLinkStyles as styles } from "../style/settings-option-link.style.ts";

import type { ComponentProps } from "react";

interface Props {
  readonly description: string;
  readonly href: ComponentProps<typeof Link>["href"];
  readonly testID?: string;
  readonly title: string;
  readonly value: string;
}

export const SettingsOptionLink = ({ description, href, testID, title, value }: Props) => {
  const { t } = useLingui();

  const trailing = (
    <View style={styles.trailing}>
      <AppText numberOfLines={2} style={styles.value} tone="hint">
        {value}
      </AppText>
      <DisclosureChevron />
    </View>
  );
  const accessibilityLabel = isNotEmptyString(description) ? `${title}, ${description}` : title;
  const accessibilityHint = t`Opens a picker to change this setting`;
  const accessibilityValue = { text: value };

  return (
    <Link asChild href={href}>
      <AppPressable
        accessibilityHint={accessibilityHint}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityValue={accessibilityValue}
        focusRing="inside"
        testID={testID}
      >
        <AppRow description={description} title={title} trailing={trailing} />
      </AppPressable>
    </Link>
  );
};
