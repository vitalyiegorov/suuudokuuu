import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import { use } from "react";
import { View } from "react-native";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { TechniqueGlyphStyles as styles } from "../style/technique-glyph.style.ts";
import { getTechniqueTierColor } from "../util/get-technique-tier-color.util.ts";
import { getTechniqueTier } from "../util/get-technique-tier.util.ts";

import type { ViewStyle } from "react-native";

const GRID_ROWS = [0, 1, 2];
const GRID_COLUMNS = [0, 1, 2];
const GRID_SIZE = 3;
const DEFAULT_GAP = 2;
const AccentCellAlpha = 0.5;
const DimCellAlpha = 0.16;

const TechniqueGlyphCells: Record<
  SolutionTechniqueEnum,
  { readonly primary: readonly number[]; readonly accent: readonly number[] }
> = {
  [SolutionTechniqueEnum.Guess]: { primary: [], accent: [0, 2, 4, 6, 8] },
  [SolutionTechniqueEnum.FullHouse]: { primary: [0, 1, 2, 3, 4, 5, 6, 7, 8], accent: [] },
  [SolutionTechniqueEnum.NakedSingle]: { primary: [4], accent: [] },
  [SolutionTechniqueEnum.HiddenSingle]: { primary: [4], accent: [1, 7] },
  [SolutionTechniqueEnum.PointingPair]: { primary: [0, 3], accent: [6] },
  [SolutionTechniqueEnum.PointingTriple]: { primary: [0, 3, 6], accent: [] },
  [SolutionTechniqueEnum.BoxLineReduction]: { primary: [0, 1, 2], accent: [3, 6] },
  [SolutionTechniqueEnum.NakedPair]: { primary: [3, 4], accent: [] },
  [SolutionTechniqueEnum.NakedTriple]: { primary: [3, 4, 5], accent: [] },
  [SolutionTechniqueEnum.NakedQuad]: { primary: [3, 4, 6, 7], accent: [] },
  [SolutionTechniqueEnum.HiddenPair]: { primary: [1, 7], accent: [4] },
  [SolutionTechniqueEnum.HiddenTriple]: { primary: [1, 4, 7], accent: [] },
  [SolutionTechniqueEnum.HiddenQuad]: { primary: [1, 4, 7], accent: [3, 5] },
  [SolutionTechniqueEnum.XWing]: { primary: [0, 2, 6, 8], accent: [] },
  [SolutionTechniqueEnum.Swordfish]: { primary: [0, 2, 4, 6, 8], accent: [] },
  [SolutionTechniqueEnum.Jellyfish]: { primary: [0, 1, 2, 6, 7, 8], accent: [] },
  [SolutionTechniqueEnum.FinnedXWing]: { primary: [0, 2, 6, 8], accent: [5] },
  [SolutionTechniqueEnum.FinnedSwordfish]: { primary: [0, 2, 4, 6, 8], accent: [5] },
  [SolutionTechniqueEnum.SashimiXWing]: { primary: [0, 2, 6], accent: [7] },
  [SolutionTechniqueEnum.SashimiSwordfish]: { primary: [0, 2, 4, 6], accent: [7] },
  [SolutionTechniqueEnum.XYWing]: { primary: [4], accent: [0, 2] },
  [SolutionTechniqueEnum.XYZWing]: { primary: [4], accent: [0, 2, 6] },
  [SolutionTechniqueEnum.WWing]: { primary: [0, 8], accent: [4] },
  [SolutionTechniqueEnum.XChain]: { primary: [0, 4, 8], accent: [] },
  [SolutionTechniqueEnum.XYChain]: { primary: [0, 4, 8], accent: [2] },
  [SolutionTechniqueEnum.SimpleColoring]: { primary: [0, 2, 6, 8], accent: [4] },
  [SolutionTechniqueEnum.AIC]: { primary: [2, 4, 6], accent: [0, 8] },
  [SolutionTechniqueEnum.UniqueRectangle]: { primary: [0, 1, 3], accent: [4] },
  [SolutionTechniqueEnum.BivalueUniversalGrave]: { primary: [0, 1, 2, 3, 5, 6, 7, 8], accent: [4] },
  [SolutionTechniqueEnum.NishioForcingChain]: { primary: [4], accent: [0, 2, 6, 8] },
  [SolutionTechniqueEnum.CellForcingChain]: { primary: [4], accent: [1, 3, 5, 7] },
  [SolutionTechniqueEnum.RegionForcingChain]: { primary: [0, 1, 2], accent: [4, 7] },
  [SolutionTechniqueEnum.EmptyRectangle]: { primary: [0, 1, 2, 3, 6], accent: [8] },
  [SolutionTechniqueEnum.ALSXZ]: { primary: [0, 1, 7, 8], accent: [4] },
  [SolutionTechniqueEnum.SueDeCoq]: { primary: [0, 1], accent: [2, 3, 6] },
};

interface Props {
  readonly technique: SolutionTechniqueEnum;
  readonly size: number;
  readonly gap?: number;
}

export const TechniqueGlyph = ({ technique, size, gap = DEFAULT_GAP }: Props) => {
  const { theme } = use(ThemeContext);
  const { primary, accent } = TechniqueGlyphCells[technique];

  const litColor = getTechniqueTierColor(getTechniqueTier(technique), theme);
  const accentColor = applyColorAlpha(theme.colors.text.primary, AccentCellAlpha);
  const dimColor = applyColorAlpha(theme.colors.text.primary, DimCellAlpha);

  const containerStyle: ViewStyle = { gap, height: size, width: size };
  const rowStyles = [styles.row, { gap }];

  return (
    <View style={containerStyle}>
      {GRID_ROWS.map((row) => (
        <View key={row} style={rowStyles}>
          {GRID_COLUMNS.map((column) => {
            const index = row * GRID_SIZE + column;
            const baseColor = primary.includes(index) ? litColor : dimColor;
            const cellColor = accent.includes(index) ? accentColor : baseColor;
            const cellStyle = [styles.cell, { backgroundColor: cellColor }];

            return <View key={column} style={cellStyle} />;
          })}
        </View>
      ))}
    </View>
  );
};
