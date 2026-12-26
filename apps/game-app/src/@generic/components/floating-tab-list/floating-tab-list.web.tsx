import { type KeyDownEvent, type StyleProp, View, type ViewStyle } from 'react-native';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly style: StyleProp<ViewStyle>;
}

const mirroredKeys: Partial<Record<string, string>> = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' };

const getNextTabIndex = (key: string, currentIndex: number, tabCount: number): number | null => {
    switch (key) {
        case 'ArrowRight':
            return (currentIndex + 1) % tabCount;
        case 'ArrowLeft':
            return (currentIndex - 1 + tabCount) % tabCount;
        case 'Home':
            return 0;
        case 'End':
            return tabCount - 1;
        default:
            return null;
    }
};

const handleKeyDown = (event: KeyDownEvent) => {
    const currentTarget: unknown = event.currentTarget;
    const target: unknown = event.target;
    const { altKey, ctrlKey, key, metaKey, shiftKey } = event.nativeEvent;

    if (!(currentTarget instanceof HTMLElement) || !(target instanceof HTMLElement) || altKey || ctrlKey || metaKey || shiftKey) {
        return;
    }

    if (key === ' ') {
        event.preventDefault();
        target.click();

        return;
    }

    const tabs = Array.from(currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
    const isRightToLeft = window.getComputedStyle(currentTarget).direction === 'rtl';
    const nextTabIndex = getNextTabIndex(isRightToLeft ? (mirroredKeys[key] ?? key) : key, tabs.indexOf(target), tabs.length);

    if (nextTabIndex !== null) {
        event.preventDefault();
        tabs[nextTabIndex]?.focus();
    }
};

export const FloatingTabList = ({ children, style }: Props) => (
    <View onKeyDown={handleKeyDown} role="tablist" style={style}>
        {children}
    </View>
);
