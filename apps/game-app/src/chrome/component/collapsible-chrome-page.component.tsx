import { SpacingConstant } from "@suuudokuuu/theme";
import { useRoute } from "expo-router";
import { useNavigationState } from "expo-router/react-navigation";
import { use, useState } from "react";
import { Platform, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  CollapsibleHeader,
  CollapsibleHeaderBackdrop,
  CollapsibleHeaderSlot,
  CollapsibleHeaderTitleSlot,
  ScreenChromeFrame,
  ScreenChromeScrollView,
} from "@rnw-community/react-native-screen-chrome";
import { isDefined } from "@rnw-community/shared";

import { AppScreenChromeConfig } from "../constant/app-screen-chrome-config.constant.ts";
import { CollapsibleChromePageCapWidth } from "../constant/collapsible-chrome-page-cap-width.constant.ts";
import { TabBarHeightContext } from "../context/tab-bar-height.context.ts";
import { useBackdropRecompositeRef } from "../hook/use-backdrop-recomposite-ref.hook.ts";
import { CollapsibleChromePageStyles as styles } from "../style/collapsible-chrome-page.style.ts";

import { ChromeTitle } from "./chrome-title.component.tsx";
import { HeaderBackButton } from "./header-back-button.component.tsx";
import { ScreenChromeThemeProvider } from "./screen-chrome-theme-provider.component.tsx";
import { TabBarFade } from "./tab-bar-fade.component.tsx";

import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly children: ReactNode;
  readonly contentContainerStyle?: StyleProp<ViewStyle>;
  readonly footer?: ReactNode;
  readonly testID?: string;
  readonly title: string;
  readonly trailing?: ReactNode;
}

const FooterContentInset = 96;
const TabBarContentGap = 56;
const HeaderBackdropScrollAnimation = {
  opacityInputRange: [AppScreenChromeConfig.collapseStart, AppScreenChromeConfig.smallTitleStart],
} as const;
const ScreenChromeContentInsetTop = AppScreenChromeConfig.headerHeight + SpacingConstant.sm;

export const CollapsibleChromePage = (props: Props) => {
  const { children, contentContainerStyle, footer, testID, title, trailing } = props;

  const backdropRecompositeRef = useBackdropRecompositeRef();
  const tabBarHeight = use(TabBarHeightContext);
  const insets = useSafeAreaInsets();
  const { key } = useRoute();
  const isSelected = useNavigationState(({ index, routes }) => routes[index]?.key === key);
  const { height, width } = useWindowDimensions();
  const [contentHeight, setContentHeight] = useState(0);

  const isTabRoot = isDefined(tabBarHeight);
  const tabProps = Platform.OS === "web" && isTabRoot && !isSelected ? { inert: true } : {};
  const barInsetBottom =
    (isDefined(footer) ? FooterContentInset : 0) +
    (isTabRoot ? tabBarHeight + TabBarContentGap : 0);
  const scrollViewStyle = {
    ...styles.scrollView,
    ...(Platform.OS === "web" && {
      scrollPaddingTop: insets.top + ScreenChromeContentInsetTop,
      scrollPaddingBottom: barInsetBottom,
    }),
  };
  const overflow = contentHeight - height;
  const collapseRoom =
    overflow >= 0.5 && overflow < AppScreenChromeConfig.collapseEnd
      ? AppScreenChromeConfig.collapseEnd - overflow
      : 0;
  const contentInsetBottom = collapseRoom + barInsetBottom;
  const marginHorizontal = Math.max(0, (width - CollapsibleChromePageCapWidth) / 2);
  const contentColumnStyle = { marginHorizontal };
  const expandedTitleLayerStyles = [
    styles.expandedTitleLayer,
    isTabRoot && styles.tabRootExpandedTitleLayer,
    isDefined(trailing) && styles.expandedTitleLayerWithTrailing,
    contentColumnStyle,
  ];
  const columnStyles = [styles.column, contentContainerStyle];
  const handleContentSizeChange = (_width: number, newHeight: number) => {
    setContentHeight(newHeight - collapseRoom);
  };
  const persistentLayerStyles = [styles.persistentLayer, contentColumnStyle];

  return (
    <View ref={backdropRecompositeRef} style={styles.frame} {...tabProps}>
      <ScreenChromeThemeProvider>
        <ScreenChromeFrame>
          <View style={styles.content}>
            <ScreenChromeScrollView
              contentContainerStyle={styles.scrollContent}
              contentInsetBottom={contentInsetBottom}
              contentInsetMode="additive"
              contentInsetTop={ScreenChromeContentInsetTop}
              onContentSizeChange={handleContentSizeChange}
              showsVerticalScrollIndicator={false}
              style={scrollViewStyle}
              testID={testID}
            >
              <View style={columnStyles}>{children}</View>
            </ScreenChromeScrollView>
          </View>

          <CollapsibleHeaderBackdrop scrollAnimation={HeaderBackdropScrollAnimation} />

          <CollapsibleHeader
            collapsedContentContainerStyle={styles.titleLayer}
            expandedContentContainerStyle={expandedTitleLayerStyles}
            persistentContentContainerStyle={persistentLayerStyles}
          >
            <CollapsibleHeaderSlot>
              {isTabRoot ? null : <HeaderBackButton style={styles.backButton} />}
            </CollapsibleHeaderSlot>
            <CollapsibleHeaderTitleSlot>
              <ChromeTitle title={title} variant="title" />
              <ChromeTitle title={title} variant="label" />
            </CollapsibleHeaderTitleSlot>
            <CollapsibleHeaderSlot>{trailing}</CollapsibleHeaderSlot>
          </CollapsibleHeader>

          {footer}
        </ScreenChromeFrame>

        {isTabRoot ? <TabBarFade tabBarHeight={tabBarHeight} /> : null}
      </ScreenChromeThemeProvider>
    </View>
  );
};
