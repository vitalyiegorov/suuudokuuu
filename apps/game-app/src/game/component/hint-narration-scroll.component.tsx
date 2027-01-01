import { SpacingConstant } from "@suuudokuuu/theme";
import { useRef, useState } from "react";
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewInstance,
  View,
} from "react-native";

import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { HintStepNarrationStyles as styles } from "../style/hint-step-narration.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

const scrollEventThrottle = 16;

export const HintNarrationScroll = ({ children }: Props) => {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [scrollOffset, setScrollOffset] = useState(0);

  const hasHiddenText = contentHeight - viewportHeight - scrollOffset > SpacingConstant.sm;

  const handleLayout = (event: LayoutChangeEvent) => {
    setViewportHeight(event.nativeEvent.layout.height);
  };
  const handleContentSizeChange = (_width: number, height: number) => {
    setContentHeight(height);
    scrollRef.current?.flashScrollIndicators();
  };
  const handleScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollOffset(nativeEvent.contentOffset.y);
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
        <View style={styles.fade} testID={HintStepNarrationSelectorsEnum.NARRATION_FADE} />
      ) : null}
    </View>
  );
};
