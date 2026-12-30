import {
  AppMetricStrip,
  AppMetricStripItem,
  AppMetricStripSeparator,
  AppMetricStripValue,
  AppMetricStripValueItem,
  AppProgressBar,
  AppTile,
  AppTileGrid,
} from "@suuudokuuu/ui";
import Pencil from "lucide-react-native/icons/pencil";
import { use } from "react";
import { View } from "react-native";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { CatalogueSelectorsEnum } from "../enum/catalogue-selectors.enum.ts";
import { CatalogueStyles as styles } from "../style/catalogue.style.ts";

const Labels = ["Stayed in app", "Pencil marks", "Screenshots", "Clean", "Next row"];
const IconSize = 28;
const Percents = [0, 40, 100];

export const CatalogueNumbers = () => {
  const { theme } = use(ThemeContext);
  const icon = <Pencil color={theme.colors.text.primary} size={IconSize} />;

  return (
    <View style={styles.section} testID={CatalogueSelectorsEnum.Numbers}>
      <AppMetricStrip>
        <AppMetricStripValueItem label="Mistakes" value="0/3" />
        <AppMetricStripSeparator />
        <AppMetricStripValueItem label="Time" value="02:41" />
        <AppMetricStripSeparator />
        <AppMetricStripValueItem label="Score" value="1,542" />
      </AppMetricStrip>
      <AppMetricStrip>
        <AppMetricStripValueItem label="You" size="md" value="02:41" />
        <AppMetricStripItem label="Rival">
          <AppMetricStripValue size="md" value="03:20" />
        </AppMetricStripItem>
      </AppMetricStrip>
      {Percents.map((percent) => (
        <AppProgressBar key={percent} percent={percent} />
      ))}
      <AppTileGrid>
        {Labels.map((label, index) => (
          <AppTile
            count={index}
            key={label}
            label={label}
            testID={`${CatalogueSelectorsEnum.Numbers}.${label}`}
          >
            {icon}
          </AppTile>
        ))}
      </AppTileGrid>
    </View>
  );
};
