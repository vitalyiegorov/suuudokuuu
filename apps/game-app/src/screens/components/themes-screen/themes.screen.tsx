import { useLingui } from '@lingui/react/macro';
import { ContentWidthConstant } from '@suuudokuuu/theme';
import { AppButton, AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';
import { router } from 'expo-router';
import { Fragment, use } from 'react';
import { useWindowDimensions } from 'react-native';

import { isNotEmptyArray } from '@rnw-community/shared';

import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';
import { StickyFooterBand } from '../../../@generic/components/sticky-footer-band/sticky-footer-band.tsx';
import { ThemeListRowEditButton } from '../../../settings/component/theme-list-row-edit-button/theme-list-row-edit-button.tsx';
import { ThemeListRow } from '../../../settings/component/theme-list-row/theme-list-row.tsx';
import { useSettingsOptionDescriptions } from '../../../settings/hooks/use-settings-option-descriptions.hook.ts';
import { useSettingsOptionLabels } from '../../../settings/hooks/use-settings-option-labels.hook.ts';
import { useSettings } from '../../../settings/query/use-settings.query.ts';
import { Themes } from '../../../theme/constant/themes.constant.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { useCustomThemes } from '../../../theme/query/use-custom-themes.query.ts';

import { ThemesScreenSelectors } from './themes-screen.selectors.ts';
import { ThemesScreenStyles as styles } from './themes-screen.styles.ts';

export const ThemesScreen = () => {
    const { t } = useLingui();
    const { width } = useWindowDimensions();
    const { changeTheme } = use(ThemeContext);
    const activeThemeId = useSettings().theme;
    const customThemes = useCustomThemes();
    const { getThemeLabel } = useSettingsOptionLabels();
    const { getThemeDescription } = useSettingsOptionDescriptions();

    const handleCreate = () => {
        router.push({ pathname: '/settings/themes/editor', params: { sourceThemeId: activeThemeId } });
    };

    const isFooterInline = width > ContentWidthConstant.standard;
    const createButton = (
        <AppButton onPress={handleCreate} size="large" testID={ThemesScreenSelectors.CreateButton} text={t`Create theme`} />
    );
    const footer = isFooterInline ? null : <StickyFooterBand contentStyle={styles.footer}>{createButton}</StickyFooterBand>;

    return (
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollContent}
            footer={footer}
            testID={ThemesScreenSelectors.Root}
            title={t`Theme`}
        >
            <AppSettingsSection title={t`Presets`}>
                {Themes.map((presetTheme, index) => {
                    const handlePresetPress = () => changeTheme(presetTheme);
                    const handlePresetEdit = () =>
                        router.push({ pathname: '/settings/themes/editor', params: { sourceThemeId: presetTheme } });
                    const isPresetSelected = presetTheme === activeThemeId;

                    return (
                        <Fragment key={presetTheme}>
                            {index > 0 && <AppSettingsDivider />}
                            <ThemeListRow
                                description={getThemeDescription(presetTheme)}
                                isSelected={isPresetSelected}
                                onPress={handlePresetPress}
                                title={getThemeLabel(presetTheme)}
                            >
                                <ThemeListRowEditButton accessibilityLabel={t`Customize`} onPress={handlePresetEdit} />
                            </ThemeListRow>
                        </Fragment>
                    );
                })}
            </AppSettingsSection>

            {isNotEmptyArray(customThemes) && (
                <AppSettingsSection title={t`My themes`}>
                    {customThemes.map((customTheme, index) => {
                        const handleCustomThemePress = () => changeTheme(customTheme.id);
                        const handleCustomThemeEdit = () =>
                            router.push({ pathname: '/settings/themes/editor', params: { customThemeId: customTheme.id } });
                        const isCustomThemeSelected = customTheme.id === activeThemeId;

                        return (
                            <Fragment key={customTheme.id}>
                                {index > 0 && <AppSettingsDivider />}
                                <ThemeListRow isSelected={isCustomThemeSelected} onPress={handleCustomThemePress} title={customTheme.name}>
                                    <ThemeListRowEditButton accessibilityLabel={t`Edit`} onPress={handleCustomThemeEdit} />
                                </ThemeListRow>
                            </Fragment>
                        );
                    })}
                </AppSettingsSection>
            )}

            {isFooterInline ? createButton : null}
        </CollapsibleChromePage>
    );
};
