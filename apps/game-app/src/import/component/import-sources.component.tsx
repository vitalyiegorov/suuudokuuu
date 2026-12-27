import { Trans, useLingui } from '@lingui/react/macro';
import LucideClipboardPaste from 'lucide-react-native/icons/clipboard-paste';
import LucideImage from 'lucide-react-native/icons/image';
import LucidePencil from 'lucide-react-native/icons/pencil';
import LucideScanLine from 'lucide-react-native/icons/scan-line';
import { use } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ImportScreenSelectorsEnum } from '../enum/import-screen-selectors.enum.ts';
import { ImportSourcesStyles as styles } from '../style/import-sources.style.ts';

import { ImportSourceChip } from './import-source-chip.component.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly onScan: () => void;
    readonly onPhotos: () => void;
    readonly onPaste: () => void;
    readonly onType: () => void;
}

export const ImportSources = ({ children, onScan, onPhotos, onPaste, onType }: Props) => {
    const { t } = useLingui();
    const { fontScale } = useWindowDimensions();
    const heroStyles = [styles.hero, fontScale >= 2 && styles.compactHero];
    const { theme } = use(ThemeContext);

    return (
        <View style={styles.sources} testID={ImportScreenSelectorsEnum.Sources}>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={t`Scan a puzzle`}
                onPress={onScan}
                style={heroStyles}
                testID={ImportScreenSelectorsEnum.ScanButton}
            >
                <LucideScanLine color={theme.colors.inkText} size={32} />
                <BlackText style={styles.title}>
                    <Trans>Scan a puzzle</Trans>
                </BlackText>
                <BlackText style={styles.subtitle}>
                    <Trans>Newspaper, book or screen</Trans>
                </BlackText>
            </Pressable>
            <View style={styles.chips}>
                <ImportSourceChip icon={LucideImage} onPress={onPhotos} testID={ImportScreenSelectorsEnum.PhotosButton} text={t`Photos`} />
                <ImportSourceChip
                    icon={LucideClipboardPaste}
                    onPress={onPaste}
                    testID={ImportScreenSelectorsEnum.PasteButton}
                    text={t`Paste`}
                />
                <ImportSourceChip icon={LucidePencil} onPress={onType} testID={ImportScreenSelectorsEnum.TypeButton} text={t`Type it in`} />
            </View>
            <View style={styles.footerSlot}>
                {children ?? (
                    <BlackText style={styles.footer}>
                        <Trans>Recognized on your device</Trans>
                    </BlackText>
                )}
            </View>
        </View>
    );
};
