import { AppFitText, AppStatus, AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { CatalogueSelectorsEnum } from "../enum/catalogue-selectors.enum.ts";
import { CatalogueStyles as styles } from "../style/catalogue.style.ts";

const Variants = [
  "display",
  "title",
  "heading",
  "label",
  "body",
  "captionStrong",
  "caption",
  "overline",
] as const;
const Tones = ["primary", "hint", "danger"] as const;

export const CatalogueText = () => (
  <View style={styles.section} testID={CatalogueSelectorsEnum.Text}>
    {Variants.map((variant) => (
      <AppText key={variant} variant={variant}>
        {variant}
      </AppText>
    ))}
    {Tones.map((tone) => (
      <AppText key={tone} tone={tone}>
        {tone}
      </AppText>
    ))}
    <View style={styles.columns}>
      <AppFitText variant="label">Fits its box</AppFitText>
      <AppFitText variant="label">Shrinks until it fits</AppFitText>
    </View>
    <AppStatus description="Finish a puzzle and it will appear here." title="No stats yet" />
  </View>
);
