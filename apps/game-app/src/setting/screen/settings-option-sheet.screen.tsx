import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { HomeHrefConstant } from '../../@generic/constant/home-href.constant.ts';
import { SheetFrame } from '../../chrome/component/sheet-frame.component.tsx';
import { SettingsOptionSheet } from '../component/settings-option-sheet.component.tsx';
import { useSettingsOptionSheetConfig } from '../hook/use-settings-option-sheet-config.hook.ts';
import { settingsOptionSheetGetAllowedDetents } from '../util/settings-option-sheet-get-allowed-detents.util.ts';

export const SettingsOptionSheetScreen = () => {
    const { height } = useWindowDimensions();
    const params = useLocalSearchParams<{ setting?: string | string[] }>();
    const setting = Array.isArray(params.setting) ? null : (params.setting ?? null);
    const config = useSettingsOptionSheetConfig(setting);

    const canGoBack = router.canGoBack();

    useEffect(() => {
        if (!isDefined(config) && canGoBack) {
            router.back();
        }
    }, [config, canGoBack]);

    if (!isDefined(config)) {
        return canGoBack ? null : <Redirect href={HomeHrefConstant} />;
    }

    return (
        <SheetFrame
            accessibilityLabel={config.title}
            detents={settingsOptionSheetGetAllowedDetents(config.items.length, height)}
            isContentSized
        >
            <SettingsOptionSheet description={config.description} items={config.items} title={config.title} />
        </SheetFrame>
    );
};
