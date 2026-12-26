import { CompactMaxFontSizeMultiplierConstant, MetricMinimumFontScaleConstant } from '@suuudokuuu/theme';
import { use } from 'react';
import { View, useWindowDimensions } from 'react-native';

import {
    CollapsibleHeader,
    CollapsibleHeaderBackdrop,
    CollapsibleHeaderSlot,
    CollapsibleHeaderTitleSlot,
    ScreenChromeFrame,
    ScreenChromeHeader,
    ScreenChromeScrollView
} from '@rnw-community/react-native-screen-chrome';
import { isDefined } from '@rnw-community/shared';

import { AppScreenChromeConfig, AppScreenChromeHeaderBackdropScrollAnimation } from '../../constants/screen-chrome-config.constant.ts';
import { useBackdropRecompositeRef } from '../../hooks/use-backdrop-recomposite-ref.hook.ts';
import { HeaderBackButton } from '../header-back-button/header-back-button.tsx';
import { Header } from '../header/header.tsx';
import { TabBarInsetContext } from '../main-tab-layout/context/tab-bar-inset.context.ts';
import { ScreenChromeThemeProvider } from '../screen-chrome-theme-provider/screen-chrome-theme-provider.tsx';

import { CollapsibleChromePageCapWidth, CollapsibleChromePageStyles as styles } from './collapsible-chrome-page.styles.ts';

import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

interface Props {
    readonly children: ReactNode;
    readonly contentContainerStyle?: StyleProp<ViewStyle>;
    readonly footer?: ReactNode;
    readonly testID?: string;
    readonly title: string;
    readonly trailing?: ReactNode;
}

const CollapsibleChromePageFooterContentInset = 96;
const ScreenChromeContentInsetTop = AppScreenChromeConfig.headerHeight + 8;

export const CollapsibleChromePage = (props: Props) => {
    const { children, contentContainerStyle, footer, testID, title, trailing } = props;

    const backdropRecompositeRef = useBackdropRecompositeRef();
    const tabBarInset = use(TabBarInsetContext);
    const { width } = useWindowDimensions();

    const footerInset = isDefined(footer) ? CollapsibleChromePageFooterContentInset : 0;
    const contentInsetBottom = footerInset + tabBarInset;
    const isTabRoot = tabBarInset > 0;
    const backButton = isTabRoot ? null : <HeaderBackButton />;
    const contentColumnStyle = { marginHorizontal: Math.max(0, (width - CollapsibleChromePageCapWidth) / 2) };
    const expandedTitleLayerStyles = [styles.expandedTitleLayer, isTabRoot && styles.tabRootExpandedTitleLayer, contentColumnStyle];
    const columnStyles = [styles.column, contentContainerStyle];
    const persistentLayerStyles = [styles.persistentLayer, contentColumnStyle];
    const largeTitle = (
        <Header
            adjustsFontSizeToFit
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            minimumFontScale={MetricMinimumFontScaleConstant}
            numberOfLines={1}
            style={styles.largeTitle}
            text={title}
        />
    );
    const header = isDefined(trailing) ? (
        <ScreenChromeHeader rowStyle={styles.staticRow} style={contentColumnStyle}>
            {backButton}
            <View pointerEvents="none" style={styles.staticTitle}>
                {largeTitle}
            </View>
            {trailing}
        </ScreenChromeHeader>
    ) : (
        <CollapsibleHeader
            collapsedContentContainerStyle={styles.titleLayer}
            expandedContentContainerStyle={expandedTitleLayerStyles}
            persistentContentContainerStyle={persistentLayerStyles}
        >
            <CollapsibleHeaderSlot>{backButton}</CollapsibleHeaderSlot>
            <CollapsibleHeaderTitleSlot>
                {largeTitle}
                <Header
                    maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                    numberOfLines={1}
                    style={styles.smallTitle}
                    text={title}
                />
            </CollapsibleHeaderTitleSlot>
            <CollapsibleHeaderSlot />
        </CollapsibleHeader>
    );

    return (
        <View ref={backdropRecompositeRef} style={styles.frame}>
            <ScreenChromeThemeProvider>
                <ScreenChromeFrame>
                    <View style={styles.content}>
                        <ScreenChromeScrollView
                            contentContainerStyle={styles.scrollContent}
                            contentInsetBottom={contentInsetBottom}
                            contentInsetMode="additive"
                            contentInsetTop={ScreenChromeContentInsetTop}
                            showsVerticalScrollIndicator={false}
                            style={styles.scrollView}
                            testID={testID}
                        >
                            <View style={columnStyles}>{children}</View>
                        </ScreenChromeScrollView>
                    </View>

                    <CollapsibleHeaderBackdrop scrollAnimation={AppScreenChromeHeaderBackdropScrollAnimation} />

                    {header}

                    {footer}
                </ScreenChromeFrame>
            </ScreenChromeThemeProvider>
        </View>
    );
};
