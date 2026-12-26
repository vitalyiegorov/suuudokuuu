import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import * as Effect from 'effect/Effect';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { isNotEmptyArray, isNotEmptyString } from '@rnw-community/shared';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { CompletedGameTechniqueSummarySelectorsEnum } from '../enum/completed-game-technique-summary-selectors.enum.ts';
import { CompletedGameTechniqueSummaryStyles as styles } from '../style/completed-game-technique-summary.style.ts';
import { getCompletedGameTechniqueSummary } from '../util/get-completed-game-technique-summary.util.ts';

import { HistoryTechniqueChip } from './history-technique-chip.component.tsx';

import type { CompletedGameSummaryInterface } from '../interface/completed-game-summary.interface.ts';

interface Props {
    readonly encodedState: string;
}

const emptySummary: CompletedGameSummaryInterface = { techniqueUsageList: [], hintCount: 0, revealCount: 0 };

export const CompletedGameTechniqueSummary = ({ encodedState }: Props) => {
    const { t } = useLingui();
    const [summary, setSummary] = useState<readonly [string, CompletedGameSummaryInterface]>(['', emptySummary]);
    const { techniqueUsageList, hintCount, revealCount } = summary[0] === encodedState ? summary[1] : emptySummary;

    useEffect(() => {
        const fiber = appRuntime.runFork(
            Effect.yieldNow.pipe(
                Effect.andThen(() => Effect.sync(() => setSummary([encodedState, getCompletedGameTechniqueSummary(encodedState)]))),
                Effect.tapCause(logErrorCause)
            )
        );

        return () => fiber.interruptUnsafe();
    }, [encodedState]);

    const hintSummaryText = [
        hintCount > 0 && t({ message: plural(hintCount, { one: '# hint', other: '# hints' }) }),
        revealCount > 0 && t({ message: plural(revealCount, { one: '# reveal', other: '# reveals' }) })
    ]
        .filter(isNotEmptyString)
        .join(' · ');

    return (
        <>
            {isNotEmptyArray(techniqueUsageList) ? (
                <View style={styles.row} testID={CompletedGameTechniqueSummarySelectorsEnum.Root}>
                    {techniqueUsageList.map(usage => (
                        <HistoryTechniqueChip
                            key={usage.technique}
                            testID={`${CompletedGameTechniqueSummarySelectorsEnum.Root}.Chip.${usage.technique}`}
                            usage={usage}
                        />
                    ))}
                </View>
            ) : null}
            {isNotEmptyString(hintSummaryText) ? (
                <BlackText style={styles.hintSummary} testID={CompletedGameTechniqueSummarySelectorsEnum.HintSummary}>
                    {hintSummaryText}
                </BlackText>
            ) : null}
        </>
    );
};
