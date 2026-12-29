import { compositeColors } from "./composite-colors.util.ts";
import { getContrastRatio } from "./get-contrast-ratio.util.ts";
import { mixColors } from "./mix-colors.util.ts";
import { parseColor } from "./parse-color.util.ts";

import type { ParsedColorInterface } from "../interface/parsed-color.interface.ts";

const MinimumTextContrast = 5.5;
const MixStepCount = 10;
const MixSteps = Array.from({ length: MixStepCount }, (_unused, step) => step / MixStepCount);
const Black: ParsedColorInterface = { red: 0, green: 0, blue: 0, alpha: 1 };

export const getReadableColor = (
  textColor: string,
  strongestColor: string,
  backgroundColor: string,
): string => {
  const background = parseColor(backgroundColor) ?? Black;

  return (
    MixSteps.map((progress) => mixColors(textColor, strongestColor, progress)).find(
      (color) =>
        getContrastRatio(compositeColors(parseColor(color) ?? Black, background), background) >=
        MinimumTextContrast,
    ) ?? strongestColor
  );
};
