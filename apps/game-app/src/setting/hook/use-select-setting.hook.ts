import { useLingui } from '@lingui/react/macro';
import * as Effect from 'effect/Effect';
import { router, useNavigation } from 'expo-router';
import { useRef } from 'react';

import { isDefined } from '@rnw-community/shared';

import { Alert } from '../../@generic/util/alert.util.ts';
import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { updateSettings } from '../../preference/util/update-settings.util.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { i18nActivateLanguage } from '../../storage/util/i18n-activate-language.util.ts';

import type { SettingsType } from '@suuudokuuu/progress';

export const useSelectSetting = () => {
    const { t } = useLingui();
    const navigation = useNavigation();
    const isSaving = useRef(false);

    const handleError = () => {
        isSaving.current = false;
        Alert(t`Settings`, t`Your change could not be saved. Please try again.`);
    };

    return (patch: Partial<Pick<SettingsType, 'cellMargin' | 'fontSize' | 'motionPreference' | 'language'>>) => {
        if (isSaving.current) {
            return;
        }
        isSaving.current = true;
        void updateSettings(patch).then(() => {
            isSaving.current = false;
            if (isDefined(patch.language)) {
                appRuntime.runFork(i18nActivateLanguage(patch.language).pipe(Effect.tapCause(logErrorCause)));
            }

            if (navigation.isFocused()) {
                router.back();
            }
        }, handleError);
    };
};
