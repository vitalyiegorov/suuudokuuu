import { AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';
import { Fragment, useState } from 'react';

import { isDefined } from '@rnw-community/shared';

import { ThemeEditorSections } from '../../theme/constant/theme-editor-sections.constant.ts';
import { useThemeTokenLabels } from '../hook/use-theme-token-labels.hook.ts';

import { ThemeEditorColorRow } from './theme-editor-color-row.component.tsx';
import { ThemeEditorColorSheet } from './theme-editor-color-sheet.component.tsx';

import type { ThemeEditorTokenInterface } from '../../theme/interface/theme-editor-token.interface.ts';
import type { OnEventFn } from '@rnw-community/shared';
import type { ThemeInterface } from '@suuudokuuu/theme';

interface Props {
    readonly colors: ThemeInterface['colors'];
    readonly onChange: OnEventFn<ThemeInterface['colors']>;
}

export const ThemeEditorColorSections = ({ colors, onChange }: Props) => {
    const { getSectionTitle, getTokenLabel } = useThemeTokenLabels();
    const [editedToken, setEditedToken] = useState<ThemeEditorTokenInterface | null>(null);

    const handleCancel = () => setEditedToken(null);
    const handleConfirm = (value: string) => {
        if (isDefined(editedToken)) {
            onChange(editedToken.setValue(colors, value));
        }
        setEditedToken(null);
    };

    return (
        <>
            {ThemeEditorSections.map(section => (
                <AppSettingsSection key={section.key} title={getSectionTitle(section.key)}>
                    {section.tokens.map((token, index) => {
                        const handleTokenPress = () => setEditedToken(token);

                        return (
                            <Fragment key={token.key}>
                                {index > 0 && <AppSettingsDivider />}
                                <ThemeEditorColorRow
                                    label={getTokenLabel(token.key)}
                                    onPress={handleTokenPress}
                                    value={token.getValue(colors)}
                                />
                            </Fragment>
                        );
                    })}
                </AppSettingsSection>
            ))}

            {isDefined(editedToken) && (
                <ThemeEditorColorSheet
                    initialValue={editedToken.getValue(colors)}
                    isVisible
                    label={getTokenLabel(editedToken.key)}
                    onCancel={handleCancel}
                    onConfirm={handleConfirm}
                />
            )}
        </>
    );
};
