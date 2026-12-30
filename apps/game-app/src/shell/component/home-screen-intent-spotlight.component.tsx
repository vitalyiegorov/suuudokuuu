import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppCard, AppChip, AppIconButton, AppText } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import Flame from "lucide-react-native/icons/flame";
import Leaf from "lucide-react-native/icons/leaf";
import ScanSearch from "lucide-react-native/icons/scan-search";
import LucideX from "lucide-react-native/icons/x";
import { use } from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HomeScreenIntentSpotlightSelectorsEnum } from "../enum/home-screen-intent-spotlight-selectors.enum.ts";
import { StoreIntentEnum } from "../enum/store-intent.enum.ts";
import { HomeScreenIntentSpotlightStyles as styles } from "../style/home-screen-intent-spotlight.style.ts";

import { HomeScreenIntentRatingLink } from "./home-screen-intent-rating-link.component.tsx";

const IntentContent = {
  [StoreIntentEnum.EXPERT]: {
    title: msg`Ready for a real challenge`,
    body: msg`Nightmare is set. See every puzzle's SE rating; Hell and Infinity go further.`,
    icon: Flame,
  },
  [StoreIntentEnum.QUIET]: {
    title: msg`Take it slow`,
    body: msg`Relaxed mistakes are on, with no limit. Works offline.`,
    icon: Leaf,
  },
  [StoreIntentEnum.TECHNIQUES]: {
    title: msg`Practice harder logic`,
    body: msg`Hard is set. Replay finished puzzles move by move from History and see the techniques used.`,
    icon: ScanSearch,
  },
};

const EnterDurationMs = 180;
const ExitDurationMs = 140;

interface Props {
  readonly intent: StoreIntentEnum;
  readonly difficultyLabel: string;
  readonly mistakesTitle: string;
}

export const HomeScreenIntentSpotlight = ({ intent, difficultyLabel, mistakesTitle }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const { setParams } = useRouter();
  const isMotionReduced = useReduceMotion();
  const { title, body, icon: Icon } = IntentContent[intent];
  const animationProps = isMotionReduced
    ? {}
    : { entering: FadeIn.duration(EnterDurationMs), exiting: FadeOut.duration(ExitDurationMs) };
  const ratingLink = intent === StoreIntentEnum.TECHNIQUES ? <HomeScreenIntentRatingLink /> : null;
  const handleDismiss = () => {
    setParams({ intent: void 0 });
  };

  return (
    <Animated.View testID={HomeScreenIntentSpotlightSelectorsEnum.ROOT} {...animationProps}>
      <AppCard style={styles.card}>
        <View style={styles.header}>
          <View accessible={false} style={styles.glyph}>
            <Icon color={theme.colors.text.primary} size={18} />
          </View>
          <AppText
            accessibilityRole="header"
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            style={styles.title}
            variant="label"
          >
            {t(title)}
          </AppText>
          <AppIconButton
            accessibilityLabel={t`Dismiss setup spotlight`}
            icon={LucideX}
            onPress={handleDismiss}
            size="sm"
            style={styles.dismiss}
            testID={HomeScreenIntentSpotlightSelectorsEnum.DISMISS}
            variant="plain"
          />
        </View>
        <AppText
          maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
          tone="hint"
          variant="caption"
        >
          {t(body)}
        </AppText>
        <View style={styles.chips} testID={HomeScreenIntentSpotlightSelectorsEnum.SETUP}>
          <AppChip text={difficultyLabel} />
          <AppChip text={mistakesTitle} />
        </View>
        {ratingLink}
      </AppCard>
    </Animated.View>
  );
};
