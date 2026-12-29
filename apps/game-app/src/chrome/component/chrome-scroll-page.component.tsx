import { ContentWidthConstant } from "@suuudokuuu/theme";
import { useState } from "react";
import { View, useWindowDimensions } from "react-native";

import {
  EdgeFade,
  ScreenChromeFrame,
  ScreenChromeScrollView,
} from "@rnw-community/react-native-screen-chrome";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { AppScreenChromeConfig } from "../constant/app-screen-chrome-config.constant.ts";
import { AppScreenChromeLayoutConfig } from "../constant/app-screen-chrome-layout-config.constant.ts";
import { ScreenChromeWashAlphaContext } from "../context/screen-chrome-wash-alpha.context.ts";
import { useBackdropRecompositeRef } from "../hook/use-backdrop-recomposite-ref.hook.ts";
import { ChromeScrollPageStyles as styles } from "../style/chrome-scroll-page.style.ts";

import { ScreenChromeThemeProvider } from "./screen-chrome-theme-provider.component.tsx";
import { StickyFooterBand } from "./sticky-footer-band.component.tsx";

import type { ReactNode } from "react";
import type { LayoutChangeEvent } from "react-native";

interface Props {
  readonly backdrop?: ReactNode;
  readonly children: ReactNode;
  readonly footer: ReactNode;
  readonly testID?: string;
}

const ChromeScrollPageContentInsetTop = AppScreenChromeLayoutConfig.headerTopInset + 40;
const ChromeScrollPageShortContentInsetTop = AppScreenChromeLayoutConfig.headerTopInset;
const ChromeScrollPageFooterMinReserve = 96;
const ChromeScrollPageFooterExtraReserve = 16;
const TopFadeDistance = 24;
const TopFadeScrollAnimation = { opacityInputRange: [0, TopFadeDistance] } as const;

export const ChromeScrollPage = ({ backdrop, children, footer, testID }: Props) => {
  const backdropRecompositeRef = useBackdropRecompositeRef();
  const { height, width } = useWindowDimensions();
  const [footerHeight, setFooterHeight] = useState(0);

  const handleFooterLayout = (event: LayoutChangeEvent) => {
    setFooterHeight(event.nativeEvent.layout.height);
  };

  const stickyContentInset = Math.max(
    ChromeScrollPageFooterMinReserve,
    footerHeight + ChromeScrollPageFooterExtraReserve,
  );
  const footerEdgeFadeProps = { height: stickyContentInset };
  const contentInsetTop =
    height < ShortScreenHeightConstant
      ? ChromeScrollPageShortContentInsetTop
      : ChromeScrollPageContentInsetTop;
  const scrollContentStyles = [
    styles.scrollContent,
    width > ContentWidthConstant.standard && styles.wideScrollContent,
  ];

  return (
    <ScreenChromeWashAlphaContext value={1}>
      <View ref={backdropRecompositeRef} style={styles.frame} testID={testID}>
        <ScreenChromeThemeProvider>
          <ScreenChromeFrame>
            {backdrop}

            <View style={styles.content}>
              <ScreenChromeScrollView
                contentContainerStyle={scrollContentStyles}
                contentInsetBottom={stickyContentInset}
                contentInsetMode="additive"
                contentInsetTop={contentInsetTop}
                showsVerticalScrollIndicator={false}
                style={styles.scrollView}
              >
                {children}
              </ScreenChromeScrollView>
            </View>
            <EdgeFade
              height={AppScreenChromeConfig.topFadeHeight}
              position="top"
              scrollAnimation={TopFadeScrollAnimation}
            />
            <StickyFooterBand contentStyle={styles.footer} edgeFadeProps={footerEdgeFadeProps}>
              <View onLayout={handleFooterLayout}>{footer}</View>
            </StickyFooterBand>
          </ScreenChromeFrame>
        </ScreenChromeThemeProvider>
      </View>
    </ScreenChromeWashAlphaContext>
  );
};
