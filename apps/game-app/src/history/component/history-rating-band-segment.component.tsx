import { AppText } from "@suuudokuuu/ui";
import { use } from "react";
import { View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HistoryRatingBandSegmentStyles as styles } from "../style/history-rating-band-segment.style.ts";

import type { SeRatingBandInterface } from "../interface/se-rating-band.interface.ts";

const MaxBarHeight = 48;
const ThinTrackHeight = 4;
const MinFilledHeight = 6;

interface Props {
  readonly band: SeRatingBandInterface;
  readonly count: number;
  readonly maxCount: number;
  readonly testID?: string;
}

export const HistoryRatingBandSegment = ({ band, count, maxCount, testID }: Props) => {
  const { theme } = use(ThemeContext);

  const hasCount = isPositiveNumber(count);
  const barHeight = hasCount
    ? Math.max((count / maxCount) * MaxBarHeight, MinFilledHeight)
    : ThinTrackHeight;
  const barStyles = [
    styles.bar,
    {
      backgroundColor: hasCount ? theme.colors.ink : theme.colors.surface.subtle,
      height: barHeight,
    },
  ];

  return (
    <View style={styles.segment} testID={testID}>
      <View style={styles.barBlock}>
        {hasCount ? (
          <AppText allowFontScaling={false} style={styles.count} variant="overline">
            {count}
          </AppText>
        ) : null}

        <View style={barStyles} />
      </View>

      <AppText
        adjustsFontSizeToFit
        numberOfLines={1}
        style={styles.label}
        tone="hint"
        variant="overline"
      >
        {band.label}
      </AppText>
    </View>
  );
};
