import { useLingui } from "@lingui/react/macro";
import { AppChip, AppPressable } from "@suuudokuuu/ui";
import { Link } from "expo-router";
import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

import {
  useScrollFadeStyle,
  useScrollInterpolation,
} from "@rnw-community/react-native-screen-chrome";

import { donationLinkConstant } from "../../@generic/constant/donation-link.constant.ts";
import { UkraineFlagIcon } from "../../chrome/component/ukraine-flag-icon.component.tsx";
import { AppScreenChromeConfig } from "../../chrome/constant/app-screen-chrome-config.constant.ts";
import { SupportUkraineButtonStyles as styles } from "../style/support-ukraine-button.style.ts";

const { collapseEnd, collapseStart, smallTitleStart } = AppScreenChromeConfig;

export const SupportUkraineButton = () => {
  const { t } = useLingui();
  const chipFadeStyle = useScrollFadeStyle([collapseStart, smallTitleStart], [1, 0]);
  const flagTravel = useScrollInterpolation([smallTitleStart, collapseEnd], [0, 100]);
  const flagTravelStyle = useAnimatedStyle(() => ({ maxWidth: `${flagTravel.get()}%` }));

  const flagSpacerStyle = [styles.flagSpacer, flagTravelStyle];
  const fadedChipShieldStyle = [styles.fadedChipShield, flagTravelStyle];

  return (
    <View>
      <Link asChild href={donationLinkConstant}>
        <AppPressable
          accessibilityLabel={t`Donate to Ukraine`}
          accessibilityRole="link"
          style={styles.pressable}
        >
          <Animated.View style={chipFadeStyle}>
            <AppChip style={styles.chip} text={t`Donate`} />
          </Animated.View>
          <View style={styles.flagTrack}>
            <Animated.View style={flagSpacerStyle} />
            <UkraineFlagIcon />
          </View>
        </AppPressable>
      </Link>
      <Animated.View style={fadedChipShieldStyle} />
    </View>
  );
};
