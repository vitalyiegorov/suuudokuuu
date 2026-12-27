import { useLingui } from '@lingui/react/macro';
import { ContentWidthConstant } from '@suuudokuuu/theme';
import { AppButton, AppSettingsDivider, AppSettingsSection } from '@suuudokuuu/ui';
import { router } from 'expo-router';
import { Fragment } from 'react';
import { useWindowDimensions } from 'react-native';

import { isNotEmptyArray } from '@rnw-community/shared';

import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { StickyFooterBand } from '../../chrome/component/sticky-footer-band.component.tsx';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { Themes } from '../../theme/constant/themes.constant.ts';
import { useCustomThemes } from '../../theme/hook/use-custom-themes.hook.ts';
import { ThemeListRow } from '../component/theme-list-row.component.tsx';
import { ThemesScreenSelectorsEnum } from '../enum/themes-screen-selectors.enum.ts';
import { useSettingsOptionDescriptions } from '../hook/use-settings-option-descriptions.hook.ts';
import { useSettingsOptionLabels } from '../hook/use-settings-option-labels.hook.ts';
import { ThemesScreenStyles as styles } from '../style/themes-screen.style.ts';

export const ThemesScreen = () => {
    const { t } = useLingui();
    const { width } = useWindowDimensions();
    const activeThemeId = useSettings().theme;
    const customThemes = useCustomThemes();
    const { getThemeLabel } = useSettingsOptionLabels();
    const { getThemeDescription } = useSettingsOptionDescriptions();

    const handleCreate = () => {
        router.push({ pathname: '/settings/themes/editor', params: { sourceThemeId: activeThemeId } });
    };

    const isFooterInline = width > ContentWidthConstant.standard;
    const createButton = (
        <AppButton onPress={handleCreate} size="large" testID={ThemesScreenSelectorsEnum.CreateButton} text={t`Create theme`} />
    );
    const footer = isFooterInline ? null : <StickyFooterBand contentStyle={styles.footer}>{createButton}</StickyFooterBand>;

    return (
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollContent}
            footer={footer}
            testID={ThemesScreenSelectorsEnum.Root}
            title={t`Theme`}
        >
            <AppSettingsSection title={t`Presets`}>
                {Themes.map((themeId, index) => (
                    <Fragment key={themeId}>
                        {index > 0 && <AppSettingsDivider />}
                        <ThemeListRow description={getThemeDescription(themeId)} themeId={themeId} title={getThemeLabel(themeId)} />
                    </Fragment>
                ))}
            </AppSettingsSection>

            {isNotEmptyArray(customThemes) && (
                <AppSettingsSection title={t`My themes`}>
                    {customThemes.map(({ id, name }, index) => (
                        <Fragment key={id}>
                            {index > 0 && <AppSettingsDivider />}
                            <ThemeListRow themeId={id} title={name} />
                        </Fragment>
                    ))}
                </AppSettingsSection>
            )}

            {isFooterInline ? createButton : null}
        </CollapsibleChromePage>
    );
};
