import { AppChip, AppChoice, AppChoiceItem, AppToggle } from "@suuudokuuu/ui";
import { View } from "react-native";

import { emptyFn } from "@rnw-community/shared";

import { CatalogueSelectorsEnum } from "../enum/catalogue-selectors.enum.ts";
import { CatalogueStyles as styles } from "../style/catalogue.style.ts";

export const CatalogueChoices = () => (
  <View style={styles.section} testID={CatalogueSelectorsEnum.Choices}>
    <AppChoice accessibilityLabel="Short choice">
      <AppChoiceItem isSelected onSelect={emptyFn} text="Light" />
      <AppChoiceItem isSelected={false} onSelect={emptyFn} text="Dark" />
    </AppChoice>
    <AppChoice accessibilityLabel="Choice with details">
      <AppChoiceItem detail="No limit" isSelected={false} onSelect={emptyFn} text="Relaxed" />
      <AppChoiceItem detail="3 mistakes" isSelected onSelect={emptyFn} text="Standard" />
      <AppChoiceItem detail="0 mistakes" isSelected={false} onSelect={emptyFn} text="Hardcore" />
    </AppChoice>
    <View style={styles.row}>
      <AppToggle accessibilityLabel="On" onValueChange={emptyFn} value />
      <AppToggle accessibilityLabel="Off" onValueChange={emptyFn} value={false} />
      <AppToggle accessibilityLabel="Disabled, on" disabled onValueChange={emptyFn} value />
      <AppToggle
        accessibilityLabel="Disabled, off"
        disabled
        onValueChange={emptyFn}
        value={false}
      />
    </View>
    <View style={styles.row}>
      <AppChip text="Medium · SE 2.6" />
      <AppChip text="Recorded" tone="hint" />
      <AppChip isSelected text="Challenge" />
    </View>
  </View>
);
