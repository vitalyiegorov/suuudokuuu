import { use } from 'react';
import { ScrollView, View } from 'react-native';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { Header } from '../../../@generic/components/header/header.tsx';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { SettingsOptionSheetItem } from '../settings-option-sheet-item/settings-option-sheet-item.tsx';

import { SettingsOptionSheetSelectors } from './settings-option-sheet.selectors.ts';
import { SettingsOptionSheetStyles as styles } from './settings-option-sheet.styles.ts';

import type { SettingsOptionSheetItemInterface } from '../../interface/settings-option-sheet-item.interface.ts';

interface Props {
    readonly description: string;
    readonly items: readonly SettingsOptionSheetItemInterface[];
    readonly title: string;
}

export const SettingsOptionSheet = ({ description, items, title }: Props) => {
    const { theme } = use(ThemeContext);

    const descriptionStyles = [styles.description, { color: theme.colors.text.hint }];

    return (
        <>
            <View collapsable={false} style={styles.header}>
                <Header style={styles.title} testID={SettingsOptionSheetSelectors.Title} text={title} />
                <BlackText style={descriptionStyles} testID={SettingsOptionSheetSelectors.Description}>
                    {description}
                </BlackText>
            </View>

            <ScrollView
                contentContainerStyle={styles.listContent}
                contentInsetAdjustmentBehavior="never"
                showsVerticalScrollIndicator={false}
                style={styles.list}
                testID={SettingsOptionSheetSelectors.Root}
            >
                <View style={styles.group}>
                    {items.map((item, index) => {
                        const hasDivider = index < items.length - 1;

                        return (
                            <SettingsOptionSheetItem
                                description={item.description}
                                hasDivider={hasDivider}
                                isSelected={item.isSelected}
                                key={item.label}
                                label={item.label}
                                onPress={item.onPress}
                                testID={item.testID}
                            />
                        );
                    })}
                </View>
            </ScrollView>
        </>
    );
};
