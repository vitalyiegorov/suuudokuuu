import { useLingui } from "@lingui/react";
import { AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { TechniqueGlyph } from "../../challenge/component/technique-glyph.component.tsx";
import { HistoryTechniqueChipStyles as styles } from "../style/history-technique-chip.style.ts";

import type { TechniqueUsageInterface } from "../interface/technique-usage.interface.ts";

const GlyphSize = { list: 16, result: 20 } as const;
const GlyphGap = 2;
const LabelVariant = { list: "captionStrong", result: "label" } as const;

interface Props {
  readonly usage: TechniqueUsageInterface;
  readonly testID?: string;
  readonly variant?: "list" | "result";
}

export const HistoryTechniqueChip = ({ usage, testID, variant = "list" }: Props) => {
  const { _ } = useLingui();

  const techniqueLabel = _(techniqueLabelsConstant[usage.technique]);

  return (
    <View style={styles.chip} testID={testID}>
      <TechniqueGlyph gap={GlyphGap} size={GlyphSize[variant]} technique={usage.technique} />
      <AppText numberOfLines={1} variant={LabelVariant[variant]}>
        {techniqueLabel}
      </AppText>
      <AppText variant={LabelVariant[variant]}>{`×${usage.count}`}</AppText>
    </View>
  );
};
