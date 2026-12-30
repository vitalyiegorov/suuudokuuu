import { Trans } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppPressable, AppText } from "@suuudokuuu/ui";
import { Link } from "expo-router";

import { DisclosureChevron } from "../../chrome/component/disclosure-chevron.component.tsx";
import { HomeScreenIntentSpotlightSelectorsEnum } from "../enum/home-screen-intent-spotlight-selectors.enum.ts";
import { HomeScreenIntentSpotlightStyles as styles } from "../style/home-screen-intent-spotlight.style.ts";

export const HomeScreenIntentRatingLink = () => (
  <Link asChild href="/rating-explainer/0">
    <AppPressable
      accessibilityRole="link"
      style={styles.link}
      testID={HomeScreenIntentSpotlightSelectorsEnum.RATING_LINK}
    >
      <AppText maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} variant="captionStrong">
        <Trans>How difficulty is rated</Trans>
      </AppText>
      <DisclosureChevron />
    </AppPressable>
  </Link>
);
