import { useLingui } from '@lingui/react/macro';

import { isNotEmptyString } from '@rnw-community/shared';

import { Alert } from '../../@generic/util/alert.util.ts';

import { useCurrentRunValue } from './use-current-run-value.hook.ts';

export const useConfirmRunReplacement = () => {
    const { t } = useLingui();
    const isGameStarted = useCurrentRunValue(currentRun => isNotEmptyString(currentRun.sudokuString));

    return (startRun: () => void) => {
        if (!isGameStarted) {
            startRun();

            return;
        }

        Alert(t`Stop current run?`, t`All progress will be lost`, [
            { text: t`Cancel`, style: 'cancel' },
            { text: t`OK`, onPress: startRun }
        ]);
    };
};
