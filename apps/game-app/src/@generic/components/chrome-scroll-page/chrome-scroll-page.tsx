import { ContentWidthConstant } from '@suuudokuuu/theme';
import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';

import { ScreenChromeScrollView } from '@rnw-community/react-native-screen-chrome';

import {
    AppScreenChromeConfig,
    AppScreenChromeLayoutConfig,
    AppScreenChromeTopFadeScrollAnimation
} from '../../constants/screen-chrome-config.constant.ts';
import { ShortScreenHeightConstant } from '../../constants/short-screen-height.constant.ts';
import { ChromePage } from '../chrome-page/chrome-page.tsx';
import { ScreenChromeWashAlphaContext } from '../screen-chrome-theme-provider/context/screen-chrome-wash-alpha.context.ts';
import { StickyFooterBand } from '../sticky-footer-band/sticky-footer-band.tsx';

import { ChromeScrollPageStyles as styles } from './chrome-scroll-page.styles.ts';

import type { ReactNode } from 'react';
import type { LayoutChangeEvent } from 'react-native';

interface Props {
    readonly children: ReactNode;
    readonly footer: ReactNode;
    readonly testID?: string;
}

const ChromeScrollPageContentInsetTop = AppScreenChromeLayoutConfig.headerTopInset + 40;
const ChromeScrollPageShortContentInsetTop = AppScreenChromeLayoutConfig.headerTopInset;
const ChromeScrollPageFooterMinReserve = 96;
const ChromeScrollPageFooterExtraReserve = 16;

export const ChromeScrollPage = ({ children, footer, testID }: Props) => {
    const { height, width } = useWindowDimensions();
    const [footerHeight, setFooterHeight] = useState(0);

    const handleFooterLayout = (event: LayoutChangeEvent) => {
        setFooterHeight(event.nativeEvent.layout.height);
    };

    const isFooterInline = width > ContentWidthConstant.standard;
    const stickyContentInset = Math.max(ChromeScrollPageFooterMinReserve, footerHeight + ChromeScrollPageFooterExtraReserve);
    const footerEdgeFadeProps = { height: stickyContentInset };
    const topEdgeFadeProps = { height: AppScreenChromeConfig.topFadeHeight, scrollAnimation: AppScreenChromeTopFadeScrollAnimation };
    const contentInsetTop = height < ShortScreenHeightConstant ? ChromeScrollPageShortContentInsetTop : ChromeScrollPageContentInsetTop;
    const contentInsetBottom = isFooterInline ? 0 : stickyContentInset;
    const chromeContentStyle = isFooterInline ? styles.inlineChromeContent : styles.chromeContent;
    const scrollViewStyle = isFooterInline ? styles.inlineScrollView : styles.scrollView;
    const footerBand = isFooterInline ? null : (
        <StickyFooterBand contentStyle={styles.footer} edgeFadeProps={footerEdgeFadeProps}>
            <View onLayout={handleFooterLayout}>{footer}</View>
        </StickyFooterBand>
    );

    return (
        <ScreenChromeWashAlphaContext value={1}>
            <ChromePage contentStyle={chromeContentStyle} footer={footerBand} testID={testID} topEdgeFadeProps={topEdgeFadeProps}>
                <ScreenChromeScrollView
                    contentContainerStyle={styles.scrollContent}
                    contentInsetBottom={contentInsetBottom}
                    contentInsetMode="additive"
                    contentInsetTop={contentInsetTop}
                    showsVerticalScrollIndicator={false}
                    style={scrollViewStyle}
                >
                    {children}
                </ScreenChromeScrollView>
                {isFooterInline ? <View style={styles.inlineFooter}>{footer}</View> : null}
            </ChromePage>
        </ScreenChromeWashAlphaContext>
    );
};
