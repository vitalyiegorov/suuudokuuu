import {
  AppCard,
  AppDivider,
  AppMetricStrip,
  AppMetricStripItem,
  AppMetricStripValueItem,
  AppPressable,
  AppRow,
  AppSection,
  AppSheetHeader,
  AppText,
  AppToggle,
} from "@suuudokuuu/ui";
import { View } from "react-native";

import { emptyFn } from "@rnw-community/shared";

import { DisclosureChevron } from "../../chrome/component/disclosure-chevron.component.tsx";
import { CatalogueSelectorsEnum } from "../enum/catalogue-selectors.enum.ts";
import { CatalogueStyles as styles } from "../style/catalogue.style.ts";

export const CatalogueLists = () => {
  const chevron = <DisclosureChevron />;
  const toggle = <AppToggle accessibilityLabel="Dark mode" onValueChange={emptyFn} value />;

  const columnLabels = (
    <AppMetricStrip style={styles.columns}>
      <AppMetricStripItem label="Best time" />
      <AppMetricStripItem label="Average" />
    </AppMetricStrip>
  );
  const values = (
    <AppMetricStrip style={styles.columns}>
      <AppMetricStripValueItem value="00:05" />
      <AppMetricStripValueItem value="00:17" />
    </AppMetricStrip>
  );

  return (
    <View style={styles.section} testID={CatalogueSelectorsEnum.Lists}>
      <AppSheetHeader description="Choose the language used for menus" title="Language" />
      <AppSection title="Display">
        <AppPressable focusRing="inside" onPress={emptyFn}>
          <AppRow description="Board colors" title="Theme" trailing={chevron} />
        </AppPressable>
        <AppDivider />
        <AppPressable disabled focusRing="inside" onPress={emptyFn}>
          <AppRow title="Disabled row" trailing={chevron} />
        </AppPressable>
        <AppDivider />
        <AppRow description="Use a dark color scheme" title="Dark mode" trailing={toggle} />
      </AppSection>
      <AppSection title="Difficulty" trailing={columnLabels}>
        <AppRow description="Won 4 of 4" title="Newbie" trailing={values} density="compact" />
        <AppDivider />
        <AppRow description="Won 1 of 1" title="Easy" trailing={values} density="compact" />
      </AppSection>
      <View>
        <AppRow title="Option" />
        <AppDivider inset="both" />
        <AppRow isSelected title="Selected option" />
      </View>
      <AppCard>
        <AppText>Card</AppText>
        <AppDivider inset="none" />
        <AppText>Second part</AppText>
      </AppCard>
    </View>
  );
};
