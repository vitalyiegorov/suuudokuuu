import { compositeColors, parseColor, SpacingConstant } from "@suuudokuuu/theme";
import { use, useRef, useState } from "react";
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewInstance,
  View,
} from "react-native";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { HintStepNarrationStyles as styles } from "../style/hint-step-narration.style.ts";

import type { ThemeInterface } from "@suuudokuuu/theme";
import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

const scrollEventThrottle = 16;
const opaqueWhite = { red: 255, green: 255, blue: 255, alpha: 1 };

const getCardFade = ({ background, surface }: ThemeInterface["colors"]): string => {
  const page = parseColor(background) ?? opaqueWhite;
  const { red, green, blue } = compositeColors(parseColor(surface.group) ?? page, page);
  const channels = [red, green, blue].map(Math.round).join(", ");

  return `linear-gradient(to bottom, rgba(${channels}, 0), rgba(${channels}, 1))`;
};

export const HintNarrationScroll = ({ children }: Props) => {
  const { theme } = use(ThemeContext);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [isEndReached, setIsEndReached] = useState(false);

  const hasHiddenText = !isEndReached && contentHeight - viewportHeight > SpacingConstant.sm;

  const handleLayout = (event: LayoutChangeEvent) => {
    setViewportHeight(event.nativeEvent.layout.height);
  };
  const handleContentSizeChange = (_width: number, height: number) => {
    setContentHeight(height);
    scrollRef.current?.flashScrollIndicators();
  };
  const handleScroll = ({
    nativeEvent: { contentOffset, contentSize, layoutMeasurement },
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIsEndReached(
      contentSize.height - layoutMeasurement.height - contentOffset.y <= SpacingConstant.sm,
    );
  };

  return (
    <View style={styles.narrationArea}>
      <ScrollView
        contentContainerStyle={styles.narrationContent}
        onContentSizeChange={handleContentSizeChange}
        onLayout={handleLayout}
        onScroll={handleScroll}
        persistentScrollbar
        ref={scrollRef}
        scrollEventThrottle={scrollEventThrottle}
        style={styles.narrationScroll}
        testID={HintStepNarrationSelectorsEnum.NARRATION_SCROLL}
      >
        {children}
      </ScrollView>
      {hasHiddenText ? (
        <View
          style={styles.fade(getCardFade(theme.colors))}
          testID={HintStepNarrationSelectorsEnum.NARRATION_FADE}
        />
      ) : null}
    </View>
  );
};
