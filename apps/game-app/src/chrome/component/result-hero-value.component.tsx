import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ResultHeroValueStyles as styles } from "../style/result-hero-value.style.ts";

interface Props {
  readonly eyebrowText: string;
  readonly testID?: string;
  readonly valueText: string;
}

export const ResultHeroValue = ({ eyebrowText, testID, valueText }: Props) => (
  <View style={styles.root}>
    <AppText style={styles.text} tone="hint" variant="overline">
      {eyebrowText}
    </AppText>

    <AppText style={styles.text} testID={testID} variant="display">
      {valueText}
    </AppText>
  </View>
);
