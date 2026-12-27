import { useLingui } from "@lingui/react";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { ChallengeStatTile } from "../../challenge/component/challenge-stat-tile.component.tsx";
import { HistoryTechniqueTileStyles as styles } from "../style/history-technique-tile.style.ts";

import { HistoryTechniqueTierGlyph } from "./history-technique-tier-glyph.component.tsx";

import type { TechniqueUsageInterface } from "../interface/technique-usage.interface.ts";

const GlyphSize = 33;
const GlyphGap = 3;

interface Props {
  readonly usage: TechniqueUsageInterface;
  readonly testID: string;
}

export const HistoryTechniqueTile = ({ usage, testID }: Props) => {
  const { _ } = useLingui();

  return (
    <ChallengeStatTile
      count={usage.count}
      label={_(techniqueLabelsConstant[usage.technique])}
      testID={testID}
      tileStyle={styles.tile}
    >
      <HistoryTechniqueTierGlyph gap={GlyphGap} size={GlyphSize} technique={usage.technique} />
    </ChallengeStatTile>
  );
};
