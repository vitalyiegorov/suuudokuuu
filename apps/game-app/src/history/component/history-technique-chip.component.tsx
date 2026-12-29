import { useLingui } from "@lingui/react";
import { use } from "react";
import { View } from "react-native";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HistoryTechniqueChipStyles as styles } from "../style/history-technique-chip.style.ts";

import { HistoryTechniqueTierGlyph } from "./history-technique-tier-glyph.component.tsx";

import type { TechniqueUsageInterface } from "../interface/technique-usage.interface.ts";

const GlyphSize = { list: 16, result: 20 } as const;
const GlyphGap = 2;

interface Props {
  readonly usage: TechniqueUsageInterface;
  readonly testID?: string;
  readonly variant?: "list" | "result";
}

export const HistoryTechniqueChip = ({ usage, testID, variant = "list" }: Props) => {
  styles.useVariants({ variant });
  const { _ } = useLingui();
  const { theme } = use(ThemeContext);

  const labelStyles = [styles.label, { color: theme.colors.text.primary }];
  const techniqueLabel = _(techniqueLabelsConstant[usage.technique]);

  return (
    <View style={styles.chip} testID={testID}>
      <HistoryTechniqueTierGlyph
        gap={GlyphGap}
        size={GlyphSize[variant]}
        technique={usage.technique}
      />
      <BlackText numberOfLines={1} style={labelStyles}>
        {techniqueLabel}
      </BlackText>
      <BlackText style={labelStyles}>{`×${usage.count}`}</BlackText>
    </View>
  );
};
