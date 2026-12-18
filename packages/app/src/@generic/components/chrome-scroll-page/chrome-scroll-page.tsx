import { useState } from 'react';
import { View } from 'react-native';

import { ScreenChromeScrollView } from '@rnw-community/react-native-screen-chrome';

import {
    AppScreenChromeConfig,
    AppScreenChromeLayoutConfig,
    AppScreenChromeTopFadeScrollAnimation
} from '../../constants/screen-chrome-config.constant';
import { ChromePage } from '../chrome-page/chrome-page';
import { StickyFooterBand } from '../sticky-footer-band/sticky-footer-band';

import { ChromeScrollPageStyles as styles } from './chrome-scroll-page.styles';

import type { ReactNode } from 'react';
import type { LayoutChangeEvent } from 'react-native';

interface Props {
    readonly children: ReactNode;
    readonly footer: ReactNode;
    readonly testID?: string;
}

const ChromeScrollPageContentInsetTop = AppScreenChromeLayoutConfig.headerTopInset + 40;
const ChromeScrollPageFooterMinReserve = 96;
const ChromeScrollPageFooterExtraReserve = 28;

export const ChromeScrollPage = ({ children, footer, testID }: Props) => {
    const [footerHeight, setFooterHeight] = useState(0);

    const handleFooterLayout = (event: LayoutChangeEvent) => {
        setFooterHeight(event.nativeEvent.layout.height);
    };

    const footerContentInset = Math.max(ChromeScrollPageFooterMinReserve, footerHeight + ChromeScrollPageFooterExtraReserve);
    const footerEdgeFadeProps = { height: footerContentInset };
    const topEdgeFadeProps = { height: AppScreenChromeConfig.topFadeHeight, scrollAnimation: AppScreenChromeTopFadeScrollAnimation };
    const footerBand = (
        <StickyFooterBand contentStyle={styles.footer} edgeFadeProps={footerEdgeFadeProps}>
            <View onLayout={handleFooterLayout}>{footer}</View>
        </StickyFooterBand>
    );

    return (
        <ChromePage contentStyle={styles.chromeContent} footer={footerBand} testID={testID} topEdgeFadeProps={topEdgeFadeProps}>
            <ScreenChromeScrollView
                contentContainerStyle={styles.scrollContent}
                contentInsetBottom={footerContentInset}
                contentInsetMode="additive"
                contentInsetTop={ChromeScrollPageContentInsetTop}
                showsVerticalScrollIndicator={false}
                style={styles.scrollView}
            >
                {children}
            </ScreenChromeScrollView>
        </ChromePage>
    );
};
