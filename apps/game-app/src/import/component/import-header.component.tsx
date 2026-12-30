import { useLingui } from "@lingui/react/macro";
import { AppIconButton } from "@suuudokuuu/ui";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { View } from "react-native";

import { i18nIsRightToLeftLocale } from "../../@generic/util/i18n-is-right-to-left-locale.util.ts";
import { SheetHeader } from "../../chrome/component/sheet-header.component.tsx";
import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { ImportHeaderStyles as styles } from "../style/import-header.style.ts";

interface Props {
  readonly isResetVisible: boolean;
  readonly onReset: () => void;
}

export const ImportHeader = ({ isResetVisible, onReset }: Props) => {
  const { i18n, t } = useLingui();

  const BackChevron = i18nIsRightToLeftLocale(i18n.locale) ? ChevronRight : ChevronLeft;
  const backButton = isResetVisible ? (
    <AppIconButton
      accessibilityLabel={t`Back`}
      icon={BackChevron}
      onPress={onReset}
      size="sm"
      testID={ImportScreenSelectorsEnum.ResetButton}
      variant="plain"
    />
  ) : null;

  return (
    <View collapsable={false} style={styles.container}>
      <SheetHeader
        leading={backButton}
        title={t`Import a puzzle`}
        titleTestID={ImportScreenSelectorsEnum.Title}
      />
    </View>
  );
};
