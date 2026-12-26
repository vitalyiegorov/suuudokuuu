import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { use } from 'react';
import { Platform, Pressable, Text } from 'react-native';

import { cs } from '@rnw-community/shared';

import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { applyColorAlpha } from '../../utils/apply-color-alpha.util.ts';
import {
    FloatingTabBarFocusedSegmentAlpha,
    FloatingTabBarLabelMinimumScale
} from '../floating-tab-bar/constant/floating-tab-bar.constant.ts';

import { FloatingTabBarItemStyles as styles } from './floating-tab-bar-item.styles.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly accessibilityLabel: string;
    readonly children: ReactNode;
    readonly isFocused: boolean;
    readonly label: string;
    readonly onPress: () => void;
    readonly testID?: string | undefined;
}

const RovingTabIndexProps = Platform.OS === 'web' ? { tabIndex: -1 as const } : {};

export const FloatingTabBarItem = (props: Props) => {
    const { accessibilityLabel, children, isFocused, label, onPress, testID } = props;

    const { theme } = use(ThemeContext);

    const focusedSegmentStyle = { backgroundColor: applyColorAlpha(theme.colors.text.primary, FloatingTabBarFocusedSegmentAlpha) };
    const segmentStyles = [styles.segment, cs(isFocused, focusedSegmentStyle)];
    const labelColor = isFocused ? theme.colors.text.primary : theme.colors.text.hint;
    const labelStyles = [styles.label, { color: labelColor }];

    return (
        <Pressable
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="tab"
            aria-selected={isFocused}
            onPress={onPress}
            style={segmentStyles}
            testID={testID}
            {...(!isFocused && RovingTabIndexProps)}
        >
            {children}
            <Text
                adjustsFontSizeToFit
                maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                minimumFontScale={FloatingTabBarLabelMinimumScale}
                numberOfLines={1}
                style={labelStyles}
            >
                {label}
            </Text>
        </Pressable>
    );
};
