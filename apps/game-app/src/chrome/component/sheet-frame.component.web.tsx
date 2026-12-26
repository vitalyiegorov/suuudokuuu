import { useLingui } from '@lingui/react/macro';
import { router } from 'expo-router';
import LucideX from 'lucide-react-native/icons/x';
import { use, useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';

import { HomeHrefConstant } from '../../@generic/constant/home-href.constant.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { SheetFrameSelectorsEnum } from '../enum/sheet-frame-selectors.enum.ts';
import { SheetFrameStyles as styles } from '../style/sheet-frame.style.ts';
import { getSheetBackgroundColor } from '../util/get-sheet-background-color.util.ts';

import type { KeyboardEvent, ReactNode, SyntheticEvent } from 'react';

interface Props {
    readonly accessibilityLabel: string;
    readonly children: ReactNode;
    readonly detents: readonly number[];
    readonly isContentSized?: boolean;
}

const dialogStyle = {
    backgroundColor: 'transparent',
    border: 0,
    height: '100%',
    margin: 0,
    outline: 'none',
    maxHeight: 'none',
    maxWidth: 'none',
    padding: 0,
    width: '100%'
};

const focusableSelector = 'button,[href],input,select,textarea,[tabindex]';

export const SheetFrame = ({ accessibilityLabel, children, detents, isContentSized = false }: Props) => {
    const { t } = useLingui();
    const { colorScheme, theme } = use(ThemeContext);
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        const previousFocus = document.activeElement;

        dialog?.showModal();
        dialog?.focus();

        return () => {
            dialog?.close();
            if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
                previousFocus.focus();
            }
        };
    }, []);

    const handleClose = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace(HomeHrefConstant);
        }
    };

    const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
        event.preventDefault();
        handleClose();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
        if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(focusableSelector)).filter(
            element =>
                element.tabIndex >= 0 &&
                !element.matches(':disabled,[aria-disabled="true"]') &&
                element.closest('[inert]') === null &&
                element.getClientRects().length > 0
        );
        const elements: readonly Element[] = controls;
        const { activeElement } = document;
        const currentIndex = activeElement === null ? -1 : elements.indexOf(activeElement);
        const nextIndex = event.shiftKey ? Math.max(currentIndex, 0) - 1 : currentIndex + 1;

        event.preventDefault();
        controls[(nextIndex + controls.length) % controls.length]?.focus();
    };

    const [initialDetent = 1] = detents;
    const [maximumDetent = 1] = detents.slice(-1);
    const panelStyles = [
        styles.panel,
        { backgroundColor: getSheetBackgroundColor(theme, colorScheme) },
        isContentSized ? { maxHeight: `${maximumDetent * 100}%` as const } : { height: `${initialDetent * 100}%` as const }
    ];

    return (
        <dialog
            aria-label={accessibilityLabel}
            aria-modal="true"
            onCancel={handleCancel}
            onKeyDown={handleKeyDown}
            ref={dialogRef}
            style={dialogStyle}
            tabIndex={-1}
        >
            <View style={styles.root}>
                <Pressable aria-hidden onPress={handleClose} style={styles.backdrop(colorScheme)} tabIndex={-1} />
                <View style={panelStyles}>
                    {children}
                    <Pressable
                        accessibilityLabel={t`Close`}
                        accessibilityRole="button"
                        onPress={handleClose}
                        style={styles.close}
                        testID={SheetFrameSelectorsEnum.CloseButton}
                    >
                        <LucideX color={theme.colors.text.primary} size={24} />
                    </Pressable>
                </View>
            </View>
        </dialog>
    );
};
