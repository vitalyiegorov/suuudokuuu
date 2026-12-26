import { use } from 'react';
import { ScrollView, View } from 'react-native';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { Header } from '../../chrome/component/header.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { SettingsOptionSheetSelectorsEnum } from '../enum/settings-option-sheet-selectors.enum.ts';
import { SettingsOptionSheetStyles as styles } from '../style/settings-option-sheet.style.ts';

import { SettingsOptionSheetItem } from './settings-option-sheet-item.component.tsx';

import type { SettingsOptionSheetItemInterface } from '../interface/settings-option-sheet-item.interface.ts';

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
                <Header style={styles.title} testID={SettingsOptionSheetSelectorsEnum.Title} text={title} />
                <BlackText style={descriptionStyles} testID={SettingsOptionSheetSelectorsEnum.Description}>
                    {description}
                </BlackText>
            </View>

            <ScrollView
                contentContainerStyle={styles.listContent}
                contentInsetAdjustmentBehavior="never"
                showsVerticalScrollIndicator={false}
                style={styles.list}
                testID={SettingsOptionSheetSelectorsEnum.Root}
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
