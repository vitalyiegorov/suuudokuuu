import { useAtomValue } from '@effect/atom-react/Hooks';
import { Trans, useLingui } from '@lingui/react/macro';
import * as Cause from 'effect/Cause';
import * as Effect from 'effect/Effect';
import * as Fiber from 'effect/Fiber';
import * as AsyncResult from 'effect/reactivity/AsyncResult';
import * as Schema from 'effect/Schema';
import { useEffect } from 'react';
import { Button, Text, View } from 'react-native';

import { emptyFn } from '@rnw-community/shared';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { settingsAtom } from '../../preference/store/settings-atom.store.ts';
import { DatabaseInUseError } from '../../storage/error/database-in-use.error.ts';
import { getDefaultSettings } from '../../storage/util/get-default-settings.util.ts';
import { i18nActivateLanguage } from '../../storage/util/i18n-activate-language.util.ts';
import { BootFailureStyles as styles } from '../style/boot-failure.style.ts';

export const BootFailure = () => {
    const { t } = useLingui();
    const reloadPage = window.location.reload.bind(window.location);
    const settingsResult = useAtomValue(settingsAtom);
    const isDatabaseInUse = AsyncResult.isFailure(settingsResult) && Schema.is(DatabaseInUseError)(Cause.squash(settingsResult.cause));

    useEffect(() => {
        if (!AsyncResult.isSuccess(settingsResult) && !AsyncResult.isFailure(settingsResult)) {
            return emptyFn;
        }

        const language = AsyncResult.isSuccess(settingsResult) ? settingsResult.value.language : getDefaultSettings().language;
        const fiber = Effect.runFork(i18nActivateLanguage(language).pipe(Effect.tapCause(logErrorCause)));

        return () => void Effect.runFork(Fiber.interrupt(fiber));
    }, [settingsResult]);

    return (
        <View style={styles.container}>
            <Text accessibilityRole="alert" style={styles.message}>
                {isDatabaseInUse ? (
                    <Trans>Suuudokuuu is open in another tab. Close that tab, then try again here. Your saved progress is safe.</Trans>
                ) : (
                    <Trans>Unable to load your game</Trans>
                )}
            </Text>
            <Button onPress={reloadPage} title={t`Try again`} />
        </View>
    );
};
