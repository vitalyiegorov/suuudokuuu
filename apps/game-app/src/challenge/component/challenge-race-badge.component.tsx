import { useLingui } from "@lingui/react";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { FitText } from "@suuudokuuu/ui";
import { use } from "react";
import { Text } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ChallengeRaceBadgeSelectorsEnum } from "../enum/challenge-race-badge-selectors.enum.ts";
import { ChallengeRaceBadgeStyles as styles } from "../style/challenge-race-badge.style.ts";

import { ChallengeRaceBadgeFrame } from "./challenge-race-badge-frame.component.tsx";
import { TechniqueGlyph } from "./technique-glyph.component.tsx";

import type { ChallengeTechniqueEventInterface } from "../interface/challenge-technique-event.interface.ts";

const GLYPH_SIZE = 15;
const GLYPH_GAP = 1.5;

interface Props {
  readonly events: ChallengeTechniqueEventInterface[];
  readonly elapsedTime: number;
}

export const ChallengeRaceBadge = ({ events, elapsedTime }: Props) => {
  const { _ } = useLingui();
  const { theme } = use(ThemeContext);

  const passedEvents = events.filter((event) => event.cumulativeTime < elapsedTime);
  const latestEvent = passedEvents.at(-1);

  if (!isDefined(latestEvent)) {
    return null;
  }

  const techniqueCount = passedEvents.filter(
    (event) => event.technique === latestEvent.technique,
  ).length;
  const techniqueLabel = _(techniqueLabelsConstant[latestEvent.technique]);

  const labelStyle = [styles.label, { color: theme.colors.text.primary }];
  const countStyle = [styles.count, { color: theme.colors.text.primary }];

  return (
    <ChallengeRaceBadgeFrame
      key={`${latestEvent.technique}-${techniqueCount}`}
      testID={ChallengeRaceBadgeSelectorsEnum.Root}
    >
      <TechniqueGlyph
        gap={GLYPH_GAP}
        litColor={theme.colors.text.primary}
        size={GLYPH_SIZE}
        technique={latestEvent.technique}
      />
      <FitText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        numberOfLines={1}
        style={labelStyle}
      >
        {techniqueLabel}
      </FitText>
      <Text
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        style={countStyle}
      >{`×${techniqueCount}`}</Text>
    </ChallengeRaceBadgeFrame>
  );
};
