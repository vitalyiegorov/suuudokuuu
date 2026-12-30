import { useLingui } from "@lingui/react/macro";
import { AppFitText } from "@suuudokuuu/ui";
import { Platform } from "react-native";

import { ChallengeRaceBadgeStyles as styles } from "../style/challenge-race-badge.style.ts";

import type { ReactNode } from "react";

const HighDrawnLocales: ReadonlySet<string> = new Set(["bn", "hi"]);

interface Props {
  readonly children: ReactNode;
}

export const ChallengeRaceBadgeLabel = ({ children }: Props) => {
  const {
    i18n: { locale },
  } = useLingui();

  const isDrawnHigh = Platform.OS === "android" && HighDrawnLocales.has(locale);
  const labelStyles = [styles.label, isDrawnHigh && styles.highDrawnLabel];

  return (
    <AppFitText style={labelStyles} variant="captionStrong">
      {children}
    </AppFitText>
  );
};
