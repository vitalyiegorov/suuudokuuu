import { useLingui } from "@lingui/react/macro";
import { AppRow, AppText } from "@suuudokuuu/ui";

import { SelectedCheck } from "../../chrome/component/selected-check.component.tsx";
import { RatingExplainerStyles as styles } from "../style/rating-explainer.style.ts";

import type { SeRatingBandInterface } from "../interface/se-rating-band.interface.ts";

interface Props {
  readonly band: SeRatingBandInterface;
  readonly isCurrent: boolean;
}

export const RatingExplainerBand = ({ band, isCurrent }: Props) => {
  const { t } = useLingui();

  const rangeTone = isCurrent ? "primary" : "hint";
  const rangeVariant = isCurrent ? "captionStrong" : "caption";

  const range = (
    <>
      {isCurrent ? <SelectedCheck /> : null}
      <AppText style={styles.range} tone={rangeTone} variant={rangeVariant}>
        {band.label}
      </AppText>
    </>
  );

  return (
    <AppRow density="compact" isSelected={isCurrent} title={t(band.nameMessage)} trailing={range} />
  );
};
