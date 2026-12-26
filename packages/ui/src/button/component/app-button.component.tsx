import { MaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import {
    Pressable,
    type PressableProps,
    type HostInstance,
    type PressableStateCallbackType,
    Text,
    type TextProps,
    View,
    type ViewProps
} from 'react-native';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { AppButtonStyles as styles } from '../style/app-button.style';
import { appButtonGetTextColor } from '../util/app-button-get-text-color.util';

import { AppButtonIcon } from './app-button-icon.component';
import { AppButtonLoader } from './app-button-loader.component';

import type { AppButtonVariantType } from '../type/app-button-variant.type';
import type { UnistylesThemeInterface } from '@suuudokuuu/theme';
import type { LucideIcon } from 'lucide-react-native';
import type { RefAttributes } from 'react';

interface Props extends Omit<PressableProps, 'children' | 'style'>, Pick<ViewProps, 'children' | 'style'>, RefAttributes<HostInstance> {
    readonly text?: string;
    readonly icon?: LucideIcon;
    readonly textStyle?: TextProps['style'];
    readonly isLoading?: boolean;
    readonly size?: 'compact' | 'regular' | 'large';
    readonly variant?: AppButtonVariantType;
}

export const AppButton = ({
    text,
    style,
    textStyle,
    onPress,
    isLoading = false,
    disabled,
    icon: Icon,
    children,
    size = 'regular',
    variant = 'primary',
    accessibilityState: accessibilityStateProp,
    ...restProps
}: Props) => {
    styles.useVariants({ size, variant });
    const tintProps = (theme: UnistylesThemeInterface) => ({ color: appButtonGetTextColor(theme, variant) });
    const buttonStyles = [styles.button, style];
    const textStyles = [styles.text, textStyle];
    const shouldShowText = isNotEmptyString(text);
    const isDisabled = isLoading || disabled === true;
    const accessibilityState = { ...accessibilityStateProp, busy: isLoading, disabled: isDisabled };

    const contentStyles = [styles.content, isLoading && styles.contentHidden];
    const pressableStyles = ({ pressed }: PressableStateCallbackType) => [...buttonStyles, pressed && styles.pressed];

    return (
        <Pressable
            accessibilityRole="button"
            onPress={onPress}
            style={pressableStyles}
            {...restProps}
            accessibilityState={accessibilityState}
            disabled={isDisabled}
        >
            <View pointerEvents="none" style={contentStyles}>
                {isDefined(children) && children}

                {!isDefined(children) && (
                    <>
                        {isDefined(Icon) && <AppButtonIcon icon={Icon} uniProps={tintProps} />}
                        {shouldShowText && (
                            <Text
                                adjustsFontSizeToFit
                                maxFontSizeMultiplier={MaxFontSizeMultiplierConstant}
                                minimumFontScale={0.72}
                                numberOfLines={2}
                                style={textStyles}
                            >
                                {text}
                            </Text>
                        )}
                    </>
                )}
            </View>

            {isLoading && (
                <View pointerEvents="none" style={styles.loaderOverlay}>
                    <AppButtonLoader testID="AppButtonSelectors.Loader" uniProps={tintProps} />
                </View>
            )}
        </Pressable>
    );
};
